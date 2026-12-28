const storageKey='store.jotita.inventory.v1'
const local=Boolean(embedded)
const cache=new Map(Object.entries(embedded?.photos||{}))

let db,filter='',query='',statusFilter='',busy=false,timer
function status(p){
  if(p.qty>0)return 'yes'
  return p.soon||p.arrival?'soon':'no'
}
function resetFilters(){
  filter=query=statusFilter=$('#search').value=$('#availability').value=''
}
async function load(change){
  if(local){
    const prev=JSON.parse(localStorage.getItem(storageKey)||'null')
    const saved=prev?mergeVariants(prev,embedded.stock):embedded.stock
    if(prev && saved!==prev){
      try{
        localStorage.setItem(storageKey+'.antes-recuento',JSON.stringify(prev))
        localStorage.setItem(storageKey,JSON.stringify(saved))
      }catch{say('No se pudo guardar el recuento en el navegador.')}
    }
    if(change)applyChange(change,saved)
    else db=saved
  }else{
    const res=await fetch('/api',{headers,method:change?'POST':'GET',body:change?JSON.stringify({...change,version:db.version}):undefined})
    if(!res.headers.get('content-type')?.includes('application/json')){
      throw Error('No se pudo leer el inventario. Abrí Abrir tienda.html para ver el catálogo local.')
    }
    const data=await res.json()
    if(!res.ok)throw Error(data)
    db=data
  }
  db.items=db.items.filter(p=>p.kind==='Vapeadores')
  $('#content').hidden=false
  draw()
}
function draw(){
  reconcile()
  const list=db.items
  const models=[...new Set(list.map(p=>p.model))]
  if(!models.includes(filter))filter=''
  $('#heroText').innerHTML='<div class="eyebrow"><i></i>'+subtitle+'</div><h1>'+title+'</h1>'+'<div class="stats"><span>'+icon('box')+'<b>'+list.reduce((s,p)=>s+p.qty,0)+'</b> unidades</span><span>'+icon('layers')+'<b>'+list.length+'</b> variantes</span><span>'+icon('grid')+'<b>'+new Set(list.map(p=>p.model)).size+'</b> modelos</span></div>'
  $('#chips').innerHTML=['',...models].map(m=>{
    const label=m?m.split(' ').filter(t=>!t.endsWith('K')||isNaN(Number(t.slice(0,-1)))).map(t=>t.charAt(0)+t.slice(1).toLowerCase()).join(' '):'Todos'
    return '<button class="'+(m===filter?'chosen':'')+'" data-filter="'+esc(m)+'">'+esc(label)+'</button>'
  }).join('')
  renderCards()
}
function renderCards(){
  const list=db.items.filter(p=>(!filter||filter===p.model)&&(p.model+' '+p.flavor).toLowerCase().includes(query)&&(!statusFilter||statusFilter===status(p)))
  list.sort((a,b)=>Number(!a.qty)-Number(!b.qty))
  $('#grid').innerHTML=list.map(p=>{
    const state=status(p)
    const label=state==='yes'?p.qty+' en stock':state==='soon'?'Próximamente':'Sin stock'
    const date=state==='soon'&&p.arrival&&p.arrival>=today()?'<p>Ingreso previsto · '+p.arrival.split('-').reverse().join('/')+'</p>':''
    const amount=(price(p)!==p.price?'<del>'+money(p.price)+'</del>':'')+(price(p)?money(price(p)):'A confirmar')
    return '<article class="card" data-id="'+p.id+'"><div class="pic">'+photo(p)+'<span class="badge '+state+'"><i></i>'+label+'</span>'+actions(p)+'</div>'+
      '<div class="details"><small>'+esc(p.model)+'</small><h3>'+esc(p.flavor)+'</h3>'+date+
      '<div class="bottom"><div class="price">'+amount+'</div>'+selection(p)+'</div></div></article>'
  }).join('')||'<div class="empty">No hay coincidencias. <button id="reset">Limpiar filtros</button></div>'
  images()
}
$('#search').oninput=e=>{query=e.target.value.trim().toLowerCase();renderCards()}
$('#availability').onchange=e=>{statusFilter=e.target.value;renderCards()}
document.onclick=e=>{
  const b=e.target.closest('button,a')
  if(!b)return
  if(b.matches('.logo,#reset')){e.preventDefault();resetFilters();draw();window.scrollTo(0,0)}
  if(b.hasAttribute('data-close'))$('#modal').close()
  if(b.hasAttribute('data-filter')){filter=b.dataset.filter;draw()}
  if(b.dataset.action){
    const id=b.closest('article').dataset.id
    const product=db.items.find(p=>p.id===id)
    if(product)clickAction(b,product)
  }
}
function refresh(){
  if(busy||$('#modal').open||document.hidden)return
  load().catch(e=>say(e.message))
}
window.addEventListener('storage',e=>{if(e.key===storageKey)refresh()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
if(!local)setInterval(refresh,30000)
resetFilters()
load().catch(e=>{$('#error').hidden=false;$('#error').textContent=e.message})
