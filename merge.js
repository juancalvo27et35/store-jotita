// La revisión 3 aplica el recuento confirmado una sola vez por inventario.
function mergeVariants(saved, seed){
  if(saved.revision>=seed.revision)return saved
  const key=p=>[p.model,p.flavor].join('|').trim().toLowerCase()
  const counts=new Map(seed.items.map(p=>[key(p),p]))
  const items=saved.items.map(p=>{
    const reference=counts.get(key(p))
    if(!reference)return p
    counts.delete(key(p))
    if(!reference.qty && saved.revision>=2)return p
    return {...p,qty:reference.qty,soon:false,arrival:''}
  })
  for(const item of counts.values()){
    const index=items.findLastIndex(p=>p.model===item.model)
    items.splice(index<0?items.length:index+1,0,item)
  }
  return {...saved,items,revision:seed.revision,version:saved.version+1}
}
if(typeof module!=='undefined')module.exports=mergeVariants
