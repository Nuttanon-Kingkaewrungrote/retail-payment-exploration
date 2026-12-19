// Serve only the built demo and its JS/CSS on one private IPv4 interface.
import {createServer} from 'node:http'
import {networkInterfaces} from 'node:os'
import {readFileSync} from 'node:fs'
const addresses=Object.values(networkInterfaces()).flat()
  .filter(a=>!a.internal && a.family==='IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
  .map(a=>a.address)
const host=process.argv[2] || addresses[0]
if(!addresses.includes(host))throw Error('Connect to trusted private Wi-Fi first.')
const page=readFileSync('dist/index.html','utf8')
const files=new Map([['/', ['text/html; charset=utf-8',page]]])
for(const [path] of page.matchAll(/\/assets\/[a-zA-Z0-9_-]+\.(?:js|css)/g)){
  files.set(path,[path.endsWith('.css')?'text/css':'text/javascript',readFileSync('dist'+path)])
}
const port=4188
createServer((req,res)=>{
  const found=files.get(req.url)
  if(!found || req.headers.host!==host+':'+port || req.method!=='GET'){
    res.writeHead(404).end()
    return
  }
  res.writeHead(200,{'Content-Type':found[0],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'none'"})
  res.end(found[1])
}).listen(port,host,()=>{
  console.log('Open on desktop, then scan the demo QR on the same trusted Wi-Fi: http://'+host+':'+port+'/')
  console.log('Stop sharing with Ctrl+C. Other available interfaces:',addresses.filter(a=>a!==host))
})
