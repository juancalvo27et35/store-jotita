const embedded=null
const headers={}
async function connect(){
  if(location.protocol==='file:')return location.replace('Abrir tienda.html')
  // Cargamos directamente catalog.js en público sin pedir /session ni bloquear por localhost
  for(const src of ['./catalog.js']){
    await new Promise((resolve,reject)=>{
      const el=document.createElement('script')
      el.onload=resolve
      el.onerror=()=>reject(Error('No se pudo abrir el inventario.'))
      el.src=src
      document.head.append(el)
    })
  }
}
connect().catch(e=>{$('#error').hidden=false;$('#error').textContent=e.message})
