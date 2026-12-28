const http = require('node:http')
const fs = require('node:fs')
const {randomUUID} = require('node:crypto')
const {execFile} = require('node:child_process')
process.chdir(__dirname)
const port = Number(process.env.STORE_PORT || 4173)
const base = 'http://127.0.0.1:' + port
const dir = process.env.STORE_DIR || '.datos'
fs.mkdirSync(dir,{recursive:true})
const file = dir+'/inventario.json'
const read = path => JSON.parse(fs.readFileSync(path,'utf8'))
const {initial,update}=require('./inventory.js')
const seed=initial(read,randomUUID)
const stored=fs.existsSync(file)?read(file):null
let db=stored?require('./merge.js')(stored,seed):seed
function save(next){
  fs.writeFileSync(file+'.tmp',JSON.stringify(next,null,2))
  fs.renameSync(file+'.tmp',file)
  db=next
}
const files={'/':'text/html; charset=utf-8','/style.css':'text/css','/app.js':'text/javascript','/catalog.js':'text/javascript','/cart.js':'text/javascript','/session.js':'text/javascript','/banner.webp':'image/webp','/avatar.webp':'image/webp'}
const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  const reply=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  if(req.headers.host!=='127.0.0.1:'+port && req.headers.host!=='localhost:'+port) return reply(403,'Acceso restringido')
  if(Object.hasOwn(files,req.url)){
    res.writeHead(200,{'Content-Type':files[req.url]})
    return fs.createReadStream(req.url==='/'?'index.html':req.url.slice(1)).pipe(res)
  }
  const admin=req.headers.authorization==='Bearer '+db.owner
  if(admin && req.url==='/session'){
    res.setHeader('Set-Cookie','inventory='+db.owner+'; Path=/panel; SameSite=Strict; HttpOnly')
    return reply(200,true)
  }
  if(!admin && !(req.url==='/panel' && req.headers.cookie?.split('; ').includes('inventory='+db.owner)))return reply(401,'Se necesita el enlace privado.')
  if(req.url==='/panel'){
    res.writeHead(200,{'Content-Type':'text/javascript'})
    return res.end(fs.readFileSync('admin.js','utf8'))
  }
  if(admin && /^\/(iceking|vmix|prism|elfbarbc|ebcreate)\d\.webp$/.test(req.url) && fs.existsSync('img'+req.url)) {
    res.writeHead(200,{'Content-Type':'image/webp'})
    return fs.createReadStream('img'+req.url).pipe(res)
  }
  if(req.url!=='/api') return reply(404,'Sin resultados')
  if(req.method==='POST'){
    if(!admin || req.headers.origin!==base) return reply(403,'Acceso restringido')
    try{
      let body=''
      for await (const piece of req){body+=piece;if(body.length>2000000) return reply(413,'Imagen demasiado grande')}
      update(JSON.parse(body),db,save,randomUUID)
    }catch(e){return reply(400,e.code?'No se pudo guardar':e.message)}
  }
  reply(200,{items:db.items.filter(p=>p.kind==='Vapeadores'),version:db.version,revision:db.revision})
})
server.on('error',e=>{
  if(e.code==='EADDRINUSE' && fs.existsSync(file) && !process.env.STORE_TEST){
    execFile('explorer.exe',[base+'/#'+read(file).owner])
  }else throw e
})
server.listen(port,'127.0.0.1',()=>{
  if(db!==stored){
    if(stored)fs.copyFileSync(file,file+'.antes-recuento-'+Date.now())
    save(db)
  }
  console.log('Store Jotita en '+base)
  if(!process.env.STORE_TEST) execFile('explorer.exe',[base+'/#'+db.owner])
})



