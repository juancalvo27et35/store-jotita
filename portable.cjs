const fs=require('node:fs')
const {initial}=require('./inventory.js')
const read=name=>fs.readFileSync(name,'utf8')
const uri=name=>'data:image/webp;base64,'+fs.readFileSync(name).toString('base64')
const prev=fs.existsSync('.datos/inventario.json')?JSON.parse(read('.datos/inventario.json')):null
const seed=initial(path=>JSON.parse(read(path)),require('node:crypto').randomUUID)
const stock=prev?require('./merge.js')(prev,seed):seed
const photos=Object.fromEntries(fs.readdirSync('img').filter(s=>s.endsWith('.webp')).map(s=>[s,uri('img/'+s)]))
const data=JSON.stringify({photos,stock:{revision:stock.revision,version:stock.version,items:stock.items.filter(p=>p.kind==='Vapeadores')}}).replaceAll('<','\\u003c')
const NL=String.fromCharCode(10)
const page=read('index.html').replaceAll('avatar.webp',uri('avatar.webp'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace('banner.webp',uri('banner.webp'))+'</style>')
  .replace(/<script>[\s\S]*?<\/head>/,'</head>')
for(const admin of [true,false]){
  const name=admin?'Administrar stock.html':'Abrir tienda.html'
  const tools=admin?'<button class="primary" id="add"><span data-icon="plus"></span>Agregar producto</button>':'<a target="_blank" rel="noopener noreferrer" class="primary" id="fullStock">Consultar stock completo</a>'
  const logic=admin?read('inventory.js')+NL+read('admin.js'):read('cart.js')
  const save=admin?"function save(next){localStorage.setItem(storageKey,JSON.stringify(next));db=next}":""
  const shared=read('catalog.js')
  const code=[read('app.js'),"const headers={};const embedded=JSON.parse($('#stock').textContent)",save,logic,read('merge.js'),shared].join(NL)
  const html=page.replace('<!-- tools -->',tools).replace('· Catálogo',admin?'· Administración':'· Catálogo')
    .replace('</body>',()=>'<script type="application/json" id="stock">'+data+'</script><script>'+code+'</script></body>')
  fs.writeFileSync(name,html)
}

