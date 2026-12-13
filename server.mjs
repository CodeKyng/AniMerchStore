import { createHash } from 'node:crypto'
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

async function uploadImage(req, env) {
  const cloud = env.VITE_CLOUDINARY_CLOUD_NAME
  const key = env.CLOUDINARY_API_KEY
  const secret = env.CLOUDINARY_API_SECRET
  check(cloud && key && secret, 'Cloudinary is not configured', 503)
  const type = req.headers['content-type']
  check(['image/jpeg','image/png','image/webp'].includes(type), 'Choose a JPEG, PNG or WebP image')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    check(size <= 8 * 1024 * 1024, 'Images must be 8 MB or smaller', 413)
    chunks.push(chunk)
  }
  const bytes = Buffer.concat(chunks)
  const valid = (type === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216) ||
    (type === 'image/png' && bytes.subarray(0,8).toString('hex') === '89504e470d0a1a0a') ||
    (type === 'image/webp' && bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP')
  check(valid, 'Invalid image file')
  const publicId = 'animerch/products/' + createHash('sha256').update(bytes).digest('hex')
  const timestamp = String(Math.floor(Date.now() / 1000))
  const params = { overwrite:'false', public_id:publicId, timestamp }
  const signed = new URLSearchParams(params).toString().replaceAll('%2F','/')
  const signature = createHash('sha256').update(signed + secret).digest('hex')
  const form = new FormData()
  for (const [name,value] of Object.entries({ ...params, api_key:key, signature })) form.append(name,value)
  form.append('file', new Blob([bytes], { type }), 'product.' + type.split('/')[1])
  const response = await fetch('https://api.cloudinary.com/v1_1/' + cloud + '/image/upload', {
    method:'POST', body:form, signal:AbortSignal.timeout(60000),
  })
  const result = await response.json()
  check(response.ok && result.secure_url && result.public_id === publicId, 'Cloudinary upload failed. Please retry.', 502)
  return { url:result.secure_url, publicId }
}

export function api(projectId, env = process.env) {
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
      const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
      check(token,'Please sign in again',401)
      const user = await getAuth(app).verifyIdToken(token, route !== 'POST /api/images').catch(() => null)
      check(user?.email,'Please sign in again',401)
      const isAdmin = user.uid === 'bFJOw4pXCwY8Olu4rukDdF4j4H62' &&
        user.email.toLowerCase() === 'animerchadmin@animerch.com'
      if (route === 'POST /api/images') {
        check(isAdmin, 'Admin access required', 403)
        return send(await uploadImage(req, env))
      }
      await app.options.credential.getAccessToken()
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
