const http = require('node:http')
const {Server} = require('socket.io')
const {performance} = require('node:perf_hooks')

const origins = ['http://localhost:5173', 'http://127.0.0.1:5173',
                 'http://localhost:4173', 'http://127.0.0.1:4173']

function reply(message) {
  if (typeof message !== 'string' || !message.trim() || message.length > 500)
    return 'Saisissez un exemple fictif de 1 à 500 caractères.'
  if (/^que signifie ecg\s*\??$/i.test(message.trim()))
    return 'ECG signifie électrocardiogramme. Cet examen enregistre l’activité électrique du cœur.'
  if (/^comment préparer un rendez-vous\s*\??$/i.test(message.trim()))
    return 'Exemple fictif · Préparez votre liste de questions et vérifiez la date et le lieu.'
  return 'Démonstration locale. Essayez « Que signifie ECG ? ». Ne saisissez aucune donnée personnelle.'
}

function createServer({burst=12, refillMs=1000} = {}) {
  if (!Number.isSafeInteger(burst) || burst < 1 || !Number.isFinite(refillMs) || refillMs <= 0) throw new TypeError('Invalid message limit')
  const server = http.createServer((req, res) => {
    if (origins.includes(req.headers.origin)) res.setHeader('Access-Control-Allow-Origin', req.headers.origin)
    if (req.method !== 'GET' || req.url !== '/api/health') return res.writeHead(404).end()
    res.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify({mode:'scripted', status:'ok'}))
  })
  const io = new Server(server, {
    cors:{origin:origins}, maxHttpBufferSize:4096,
    allowRequest:(req,cb)=>cb(null,!req.headers.origin || origins.includes(req.headers.origin))
  })
  io.on('connection', socket => {
    let tokens = burst, last = performance.now()
    socket.on('send_message', data => {
      const now = performance.now()
      tokens = Math.min(burst, tokens + (now-last)/refillMs)
      last = now
      if (tokens < 1) {
        socket.emit('streaming_response',{text:'Trop de messages. Réessayez dans un instant.',partial:false})
        return
      }
      tokens -= 1
      const text = reply(data?.message)
      socket.emit('streaming_response',{text,partial:false})
    })
  })
  return io
}

if (require.main === module) createServer().httpServer.listen(3100,'127.0.0.1')
module.exports = {reply, createServer}
