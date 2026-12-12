import { randomUUID } from 'node:crypto'
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { products } from './src/lib/data/products.ts'

function firebase(projectId) {
  if (!projectId) throw new Error('Missing Firebase project ID')
  return getApps().find(app => app.name === projectId) ?? initializeApp({projectId, credential:applicationDefault()}, projectId)
}

function check(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), {status})
}

export function api(projectId) {
  const app = firebase(projectId)
  const db = getFirestore(app)
  const listings = db.collection('listings')
  const orders = db.collection('orders')
  return async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next()
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    const send = value => res.end(JSON.stringify(value))
    try {
      const route = req.method + ' ' + req.url
      // Resolve credentials before Firestore starts its asynchronous gRPC client.
      await app.options.credential.getAccessToken()
      if (route === 'GET /api/products') {
        const snapshot = await listings.get()
        const catalog = new Map(products.map(p => [p.id,p]))
        for (const doc of snapshot.docs) catalog.set(doc.id,doc.data())
        return send([...catalog.values()].sort((a,b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)))
      }
      const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
      check(token,'Please sign in again',401)
      const user = await getAuth(app).verifyIdToken(token, true).catch(() => null)
      check(user?.email,'Please sign in again',401)
      const isAdmin = user.uid === 'bFJOw4pXCwY8Olu4rukDdF4j4H62' &&
        user.email.toLowerCase() === 'animerchadmin@animerch.com'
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
      if (route === 'POST /api/products') {
        check(isAdmin,'Admin access required',403)
        const price = Number(body.price)
        const stock = Number(body.stock)
        check(price >= 0.01 && price <= 1000000 && Number.isInteger(stock) && stock > 0 && stock <= 1000000,'Check price and stock')
        const image = field('image',2048)
        check(URL.canParse(image) && new URL(image).protocol === 'https:','Enter an HTTPS image URL')
        const category = field('category')
        const series = field('series')
        check(products.some(p=>p.category===category) && products.some(p=>p.series===series),'Invalid category or series')
        const product = {id:randomUUID(),name:field('name'),description:field('description',2000),price:Math.round(price*100)/100,stock,category,series,images:[image],rating:0,reviewCount:0,tags:[],specs:{},variants:[],reviews:[],isNew:true}
        await listings.doc(product.id).create({...product, createdAt:Date.now()})
        return send(product)
      }
      if (route === 'GET /api/orders') {
        const query = isAdmin ? orders : orders.where('uid','==',user.uid)
        const snapshot = await query.get()
        return send(snapshot.docs.map(doc => doc.data()).sort((a,b) => b.date.localeCompare(a.date)))
      }
      check(route === 'POST /api/orders','Unknown route',404)
      check(Array.isArray(body.items) && body.items.length && body.items.length <= 100,'Check your cart')
      const address = Object.fromEntries(['First name','Last name','Email address','Phone number','Address','City','Postcode','Country'].map(key=>[key,field(key,254)]))
      const id = field('id')
      check(/^[a-f0-9-]{36}$/.test(id),'Invalid order number')
      const orderRef = orders.doc(id)
      const result = await db.runTransaction(async transaction => {
        const existing = await transaction.get(orderRef)
        if (existing.exists) {
          check(existing.get('uid') === user.uid,'Order number in use',409)
          return existing.data()
        }
        const ids = [...new Set(body.items.map(item => item?.productId))]
        check(ids.every(key => typeof key === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(key)), 'Invalid product')
        const snapshots = await transaction.getAll(...ids.map(key => listings.doc(key)))
        const inventory = new Map(snapshots.map(doc => {
          const product = doc.data() ?? products.find(p => p.id === doc.id)
          check(product,'Unknown item')
          return [doc.id,{...product}]
        }))
        let cents = 0
        const items = body.items.map(item => {
          const {quantity,productId} = item
          const p = inventory.get(productId)
          check(Number.isInteger(quantity) && quantity > 0 && quantity <= p.stock,'Stock changed. Review your cart.',409)
          check(p.price === item.price,'Price changed. Re-add the item.')
          const options = []
          for (const variant of p.variants) {
            const option = item[variant.type]
            if (option) {
              check(variant.options.includes(option),'Invalid option')
              options.push(option)
            }
          }
          p.stock -= quantity
          cents += Math.round(p.price*100)*quantity
          return {productId,name:p.name,image:p.images[0],price:p.price,quantity,options}
        })
        for (const [key,product] of inventory) transaction.set(listings.doc(key),product)
        const order = {
          id, items, address, uid:user.uid, buyer:user.email, name:user.name || user.email,
          date:new Date().toISOString(), total:(cents+(cents>=7500?0:899))/100,
        }
        transaction.create(orderRef,order)
        return order
      })
      return send(result)
    } catch(error) {
      res.statusCode = error.status ?? (error instanceof SyntaxError ? 400 : 500)
      if (res.statusCode === 500) console.error('Firebase request failed',error.code ?? error.name)
      send({error:error.status ? error.message : 'Could not process request'})
    }
  }
}
