const express = require('express')
const crypto = require('crypto')
const QRCode = require('qrcode')
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas')

// Vercel tidak punya font sistem, jadi font dimuat dari paket
GlobalFonts.registerFromPath(
  require.resolve('@fontsource/poppins/files/poppins-latin-700-normal.woff2'),
  'Poppins'
)

const app = express()

app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*')
  // Opsional: isi env API_KEY di Vercel untuk mengunci API
  const key = process.env.API_KEY
  if (key && req.path !== '/' && req.query.apikey !== key)
    return res.status(401).json({ status: false, message: 'apikey salah' })
  next()
})

const ok = (res, result) => res.json({ status: true, creator: 'ZENFRIX', result })
const fail = (res, message, code = 400) => res.status(code).json({ status: false, message })

// Ambil parameter teks, wajib diisi dan dibatasi panjangnya
const need = (name, max = 2000) => (req, res, next) => {
  const v = req.query[name]
  if (typeof v !== 'string' || !v.trim()) return fail(res, `parameter "${name}" wajib diisi`)
  if (v.length > max) return fail(res, `"${name}" maksimal ${max} karakter`)
  next()
}

const endpoints = []
const get = (path, example, ...handlers) => {
  endpoints.push({ path, example: path + example })
  app.get(path, ...handlers)
}

app.get('/', (req, res) => ok(res, { name: 'ZENFRIX REST API', total: endpoints.length, endpoints }))

// ===== TOOLS =====
get('/api/tools/qr', '?text=halo', need('text', 1000), async (req, res, next) => {
  try { res.type('png').send(await QRCode.toBuffer(req.query.text, { width: 512 })) }
  catch (e) { next(e) }
})
get('/api/tools/base64/encode', '?text=halo', need('text'), (req, res) =>
  ok(res, Buffer.from(req.query.text).toString('base64')))
get('/api/tools/base64/decode', '?text=aGFsbw==', need('text'), (req, res) =>
  ok(res, Buffer.from(req.query.text, 'base64').toString('utf8')))
get('/api/tools/hash', '?text=halo', need('text'), (req, res) => {
  const h = (a) => crypto.createHash(a).update(req.query.text).digest('hex')
  ok(res, { sha1: h('sha1'), sha256: h('sha256'), sha512: h('sha512') })
})
get('/api/tools/password', '?length=16', (req, res) => {
  const n = Math.min(Math.max(parseInt(req.query.length) || 16, 8), 64)
  const set = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*'
  ok(res, Array.from({ length: n }, () => set[crypto.randomInt(set.length)]).join(''))
})
get('/api/tools/uuid', '', (req, res) => ok(res, crypto.randomUUID()))
get('/api/tools/count', '?text=halo+dunia', need('text'), (req, res) => {
  const t = req.query.text
  ok(res, { karakter: [...t].length, kata: t.trim().split(/\s+/).length, baris: t.split('\n').length })
})
get('/api/tools/slug', '?text=Halo+Dunia', need('text', 200), (req, res) =>
  ok(res, req.query.text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')))
get('/api/tools/color', '', (req, res) =>
  ok(res, '#' + crypto.randomBytes(3).toString('hex')))

// ===== CANVAS =====
const card = (res, title, subtitle) => {
  const c = createCanvas(1000, 500)
  const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 1000, 500)
  g.addColorStop(0, '#4f46e5')
  g.addColorStop(1, '#0f172a')
  x.fillStyle = g
  x.fillRect(0, 0, 1000, 500)
  x.fillStyle = '#fff'
  x.textAlign = 'center'
  x.font = '64px Poppins'
  x.fillText(title, 500, 240, 900)
  x.font = '32px Poppins'
  x.fillText(subtitle, 500, 320, 900)
  res.type('png').send(c.toBuffer('image/png'))
}
get('/api/canvas/text', '?text=ZENFRIX', need('text', 80), (req, res) =>
  card(res, req.query.text, 'ZENFRIX'))
get('/api/canvas/welcome', '?name=Budi&group=ZENFRIX', need('name', 40), (req, res) =>
  card(res, `Selamat datang, ${req.query.name}`, String(req.query.group || 'ZENFRIX').slice(0, 60)))

// ===== DOWNLOADER =====
get('/api/download/tiktok', '?url=LINK_TIKTOK', need('url', 500), async (req, res) => {
  try {
    const u = new URL(req.query.url)
    if (u.hostname !== 'tiktok.com' && !u.hostname.endsWith('.tiktok.com'))
      return fail(res, 'bukan link TikTok')
    const r = await fetch('https://www.tikwm.com/api/?url=' + encodeURIComponent(u.href), {
      signal: AbortSignal.timeout(8000)
    })
    const j = await r.json()
    if (j.code !== 0) return fail(res, 'video tidak ditemukan', 404)
    const d = j.data
    const abs = (p) => p && new URL(p, 'https://www.tikwm.com').href
    ok(res, { judul: d.title, cover: abs(d.cover), video: abs(d.play), audio: abs(d.music) })
  } catch {
    fail(res, 'gagal mengambil data TikTok', 502)
  }
})
get('/api/download/ytthumb', '?url=https://youtu.be/dQw4w9WgXcQ', need('url', 500), (req, res) => {
  const m = req.query.url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)
  if (!m) return fail(res, 'link YouTube tidak valid')
  const base = `https://i.ytimg.com/vi/${m[1]}`
  ok(res, { hd: `${base}/maxresdefault.jpg`, sd: `${base}/hqdefault.jpg` })
})

app.use((req, res) => fail(res, 'endpoint tidak ditemukan', 404))
app.use((err, req, res, next) => fail(res, 'terjadi kesalahan server', 500))

module.exports = app
if (require.main === module) app.listen(3000, () => console.log('http://localhost:3000'))
