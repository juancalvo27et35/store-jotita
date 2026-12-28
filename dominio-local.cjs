const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const {execFile} = require('node:child_process')

const host = 'store-jotita.localhost:4188'
const url = 'http://' + host + '/'
const catalog = path.join(__dirname, 'Abrir tienda.html')
const preview = http.createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  if (req.headers.host !== host || req.headers['sec-fetch-site'] === 'cross-site' && req.headers['sec-fetch-mode'] !== 'navigate') {
    res.writeHead(403).end()
    return
  }
  if (!['GET','HEAD'].includes(req.method) || req.url !== '/') {
    res.writeHead(404).end()
    return
  }
  fs.readFile(catalog, (error, html) => {
    if (error) {
      res.writeHead(500).end('Falta Abrir tienda.html en la carpeta.')
      return
    }
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8', 'Content-Length':html.length})
    res.end(html)
  })
})
function openPreview(){
  console.log('Vista local: '+url)
  if (!process.env.STORE_TEST) execFile('explorer.exe',[url])
}
preview.on('error', e=>{
  if (e.code !== 'EADDRINUSE') throw e
  console.log('El puerto 4188 ya se está usando. Si ya abriste la vista previa, volvé a esa ventana.')
  process.exitCode=1
})
preview.listen(4188, '127.0.0.1', ()=>{
  console.log('Para cerrar la vista previa, cerrá esta ventana.')
  openPreview()
})
module.exports=preview
