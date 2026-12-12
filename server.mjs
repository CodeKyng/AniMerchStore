import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { products } from './src/lib/data/products.ts'
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const folder = join(homedir(), '.animerch')
export function openStore(file) {
  if (!file) mkdirSync(folder, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(file ?? join(folder, 'store.sqlite'))
  db.exec(`
    CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,name TEXT,hash TEXT,role TEXT DEFAULT 'buyer');
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT,expires INTEGER);
    CREATE TABLE IF NOT EXISTS listings(id TEXT PRIMARY KEY,data TEXT,stock INTEGER);
    CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,email TEXT,data TEXT);
  `)
  const seed = db.prepare('INSERT OR IGNORE INTO listings VALUES(?,?,?)')
  for (const p of products) seed.run(p.id, JSON.stringify(p), p.stock)
  return db
}

function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), {status})
}

export function api(db = openStore()) {
  const attempts = new Map()
  return async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next()
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    const send = value => res.end(JSON.stringify(value))
    try {
      const route = req.method + ' ' + req.url
      const token = req.headers.cookie?.match(/(?:^|; *)merch=([a-f0-9]+)/)?.[1] ?? ''
      const user = db.prepare('SELECT name,users.email,role FROM users JOIN sessions USING(email) WHERE token=? AND expires>?').get(token,Date.now())
      if (route === 'GET /api/session') return send(user ?? null)
      if (route === 'GET /api/products') {
        return send(db.prepare('SELECT * FROM listings ORDER BY rowid DESC').all().map(row => ({...JSON.parse(row.data),stock:row.stock})))
      }
      let body = {}
      if (req.method === 'POST') {
        check(req.headers['content-type'] === 'application/json' && (!req.headers.origin || new URL(req.headers.origin).host === req.headers.host),'Invalid request',403)
        let raw = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          raw += chunk
          check(raw.length < 64000,'Request too large')
        }
        body = JSON.parse(raw)
        check(body && typeof body === 'object','Invalid request')
      }
      function field(key, max=150) {
        const value = body[key]
        check(typeof value === 'string' && value.trim() && value.length <= max,'Check ' + key)
        return value.trim()
      }
      if (route === 'POST /api/logout') {
        db.prepare('DELETE FROM sessions WHERE token=?').run(token)
        res.setHeader('Set-Cookie','merch=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
        return send(null)
      }
      if (route === 'POST /api/login' || route === 'POST /api/signup') {
        const email = field('email',254).toLowerCase()
        check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'Enter a valid email')
        check(typeof body.password === 'string' && body.password.length >= 8 && body.password.length <= 256,'Use 8–256 characters for your password')
        const now = Date.now()
        for (const [key,value] of attempts) if (value.until < now) attempts.delete(key)
        const limit = attempts.get(email) ?? {count:0,until:now+60000}
        attempts.set(email,limit)
        check(++limit.count <= 10,'Try again in a minute',429)
        const account = db.prepare('SELECT * FROM users WHERE email=?').get(email)
        const salt = account?.hash.split(':')[0] ?? randomBytes(16).toString('hex')
        const hash = await promisify(scrypt)(body.password,salt,64)
        if (route.endsWith('signup')) {
          const result = db.prepare('INSERT OR IGNORE INTO users(email,name,hash) VALUES(?,?,?)').run(email,field('name'),salt+':'+hash.toString('hex'))
          check(result.changes,'Email already registered',409)
        } else {
          check(account && timingSafeEqual(hash,Buffer.from(account.hash.split(':')[1],'hex')),'Incorrect email or password',401)
        }
        const key = randomBytes(32).toString('hex')
        db.prepare('DELETE FROM sessions WHERE token=? OR expires<?').run(token,now)
        db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(key,email,now+604800000)
        res.setHeader('Set-Cookie','merch='+key+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800'+(req.socket.encrypted ? '; Secure':''))
        return send(db.prepare('SELECT name,email,role FROM users WHERE email=?').get(email))
      }
      check(user,'Please sign in again',401)
      if (route === 'POST /api/products') {
        check(user.role === 'admin','Admin access required',403)
        const price = Number(body.price)
        const stock = Number(body.stock)
        check(price >= 0.01 && price <= 1000000 && Number.isInteger(stock) && stock > 0 && stock <= 1000000,'Check price and stock')
        const image = field('image',2048)
        check(URL.canParse(image) && new URL(image).protocol === 'https:','Enter an HTTPS image URL')
        const category = field('category')
        const series = field('series')
        check(products.some(p=>p.category===category) && products.some(p=>p.series===series),'Invalid category or series')
        const product = {id:randomUUID(),name:field('name'),description:field('description',2000),price:Math.round(price*100)/100,stock,category,series,images:[image],rating:0,reviewCount:0,tags:[],specs:{},variants:[],reviews:[],isNew:true}
        db.prepare('INSERT INTO listings VALUES(?,?,?)').run(product.id,JSON.stringify(product),stock)
        return send(product)
      }
      if (route === 'GET /api/orders') {
        const rows = user.role === 'admin'
          ? db.prepare('SELECT data FROM orders ORDER BY rowid DESC').all()
          : db.prepare('SELECT data FROM orders WHERE email=? ORDER BY rowid DESC').all(user.email)
        return send(rows.map(row=>JSON.parse(row.data)))
      }
      check(route === 'POST /api/orders','Unknown route',404)
      check(Array.isArray(body.items) && body.items.length && body.items.length <= 100,'Check your cart')
      const address = Object.fromEntries(['First name','Last name','Email address','Phone number','Address','City','Postcode','Country'].map(key=>[key,field(key,254)]))
      const id = field('id')
      check(/^[a-f0-9-]{36}$/.test(id),'Invalid order number')
      db.exec('BEGIN IMMEDIATE')
      try {
        const existing = db.prepare('SELECT data FROM orders WHERE id=? AND email=?').get(id,user.email)
        if (existing) {
          db.exec('COMMIT')
          return send(JSON.parse(existing.data))
        }
        let cents = 0
        const items = body.items.map(item=>{
          const {quantity,productId} = item
          check(Number.isInteger(quantity) && quantity > 0 && typeof productId === 'string','Invalid item')
          const row = db.prepare('SELECT * FROM listings WHERE id=?').get(productId)
          check(row && row.stock >= quantity,'Stock changed. Review your cart.',409)
          const p = JSON.parse(row.data)
          check(p.price === item.price,'Price changed. Re-add the item.')
          const options = p.variants.map(v=>item[v.type]).filter(Boolean)
          check(options.every(option=>p.variants.some(v=>v.options.includes(option))),'Invalid option')
          db.prepare('UPDATE listings SET stock=stock-? WHERE id=?').run(quantity,productId)
          cents += Math.round(p.price*100)*quantity
          return {productId,name:p.name,image:p.images[0],price:p.price,quantity,options}
        })
        const order = {id,items,address,buyer:user.email,name:user.name,date:new Date().toISOString(),total:(cents+(cents>=7500?0:899))/100}
        db.prepare('INSERT INTO orders VALUES(?,?,?)').run(id,user.email,JSON.stringify(order))
        db.exec('COMMIT')
        return send(order)
      } catch(error) {
        db.exec('ROLLBACK')
        throw error
      }
    } catch(error) {
      res.statusCode = error.status ?? (error instanceof SyntaxError ? 400 : 500)
      send({error:error.status ? error.message : 'Could not process request'})
    }
  }
}

if (process.argv[2] === 'promote') {
  const db = openStore()
  const result = db.prepare("UPDATE users SET role='admin' WHERE email=?").run(process.argv[3]?.toLowerCase() ?? '')
  if (!result.changes) throw new Error('Register that account first')
  db.prepare('DELETE FROM sessions WHERE email=?').run(process.argv[3].toLowerCase())
  console.log('Admin access granted. Sign in again.')
}
