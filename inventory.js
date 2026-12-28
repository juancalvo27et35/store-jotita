const initial = (read,randomUUID) => ({
  owner:randomUUID(), revision:3, version:1,
  items:read('stock.json').flatMap(([model,price,prefix,...variants]) =>
    variants.map(([flavor,qty,n],i)=>({
      id:randomUUID(),kind:'Vapeadores',model,flavor,qty,price,photo:typeof n==='string'?n:prefix+(n||i+1)+'.webp',
      offer:prefix==='ebcreate'?17000:0,until:prefix==='ebcreate'?'2026-12-31':'', arrival:''
    })))
})
function valid(p){
  return p.kind==='Vapeadores' &&
    ['model','flavor'].every(k=>typeof p[k]==='string' && p[k].trim() && p[k].length<=90) &&
    ['qty','price','offer'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0&&p[k]<=999999999) &&
    (!p.offer || (p.offer<p.price && p.until)) &&
    ['until','arrival'].every(k=>typeof p[k]==='string' && (!p[k] || /^\d{4}-\d\d-\d\d$/.test(p[k]))) &&
    typeof p.photo==='string' && (!p.photo || /^data:image\/jpeg;base64,[\w+/=]{1,1700000}$/.test(p.photo) || /^(iceking|vmix|prism|elfbarbc|ebcreate)\d\.webp$/.test(p.photo))
}
function update(body,db,save,randomUUID){
  if(body.version!==db.version) throw Error('El stock cambió. Volvé a abrir el producto para editarlo.')
  const old=db.items.find(i=>i.id===body.id)
  if(!old && body.id) throw Error('No se encontró el producto.')
  const item=body.remove ? old : {...body.item,id:old?.id||randomUUID()}
  if(!item || !valid(item)) throw Error('Revisá los campos y el importe de la oferta.')
  const next=db.items.filter(p=>p.id!==item.id)
  if(!body.remove && next.some(p=>[p.kind,p.model,p.flavor].join('|').toLowerCase()===[item.kind,item.model,item.flavor].join('|').toLowerCase())) throw Error('Ese sabor ya está cargado en el modelo.')
  const items=body.remove?next:old?db.items.map(p=>p.id===old.id?item:p):[item,...next]
   save({owner:db.owner,revision:db.revision,items,version:db.version+1})
}
if(typeof module!=="undefined")module.exports={initial,update}