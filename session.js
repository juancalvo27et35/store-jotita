const embedded=null
const headers={}
async function connect(){
  if(location.protocol==='file:')return location.replace('Abrir tienda.html')
  // Cargamos cart.js primero (que define reconcile y el carrito) y después catalog.js
  for(const src of ['./cart.js','./catalog.js']){
    await new Promise((resolve,reject)=>{
      const el=document.createElement('script')
      el.onload=resolve
      el.onerror=()=>reject(Error('No se pudo cargar '+src))
      el.src=src
      document.head.append(el)
    })
  }
}
connect().catch(e=>{$('#error').hidden=false;$('#error').textContent=e.message})
