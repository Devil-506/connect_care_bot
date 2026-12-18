const {test} = require('node:test')
const assert = require('node:assert/strict')
const {once} = require('node:events')
const {io} = require('socket.io-client')
const {reply,createServer} = require('./server')

test('unknown input is never echoed or interpreted',()=>{
  assert.doesNotMatch(reply('secret'),/secret/)
  assert.match(reply(undefined),/500/)
  assert.match(reply('x'.repeat(501)),/500/)
})

test('local health and chat round trip',{timeout:5000},async t=>{
  const app=createServer()
  const server=app.httpServer.listen(0,'127.0.0.1')
  t.after(()=>app.close())
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port
  assert.equal((await (await fetch(url+'/api/health')).json()).mode,'scripted')
  const socket=io(url,{reconnection:false})
  t.after(()=>socket.close())
  const response=once(socket,'streaming_response')
  socket.emit('send_message',{message:'Que signifie ECG ?'})
  const [event]=await response
  assert.match(event.text,/électrocardiogramme/)
  assert.equal(event.partial,false)
})


test('rate limit is isolated between connections',{timeout:5000},async t=>{
  const app=createServer({burst:2,refillMs:60000})
  const server=app.httpServer.listen(0,'127.0.0.1')
  t.after(()=>app.close())
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port
  const a=io(url,{reconnection:false}),b=io(url,{reconnection:false})
  t.after(()=>{a.close();b.close()})
  await Promise.all([once(a,'connect'),once(b,'connect')])
  async function send(socket){const pending=once(socket,'streaming_response');socket.emit('send_message',{message:'Que signifie ECG ?'});return (await pending)[0]}
  assert.match((await send(a)).text,/électrocardiogramme/)
  assert.match((await send(a)).text,/électrocardiogramme/)
  assert.match((await send(a)).text,/Trop de messages/)
  assert.match((await send(b)).text,/électrocardiogramme/)
})
