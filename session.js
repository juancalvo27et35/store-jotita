const embedded=null
const headers={}
async function connect(){
  if(location.protocol==='file:')return location.replace('Abrir tienda.html')
  const localPreview=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  if(!localPreview)throw Error('Para ver el catálogo local, abrí Abrir tienda.html en tu computadora.')
  const token=location.hash.slice(1)
  if(token && token!=='inicio'){
    sessionStorage.ownerKey=token
    history.replaceState(null,'',location.pathname)
  }
  if(sessionStorage.ownerKey)headers.Authorization='Bearer '+sessionStorage.ownerKey
  const res=await fetch('/session',{headers})
  if(res.status===404 || !res.headers.get('content-type')?.includes('application/json')){
    return location.replace('Abrir tienda.html')
  }
  if(!res.ok || await res.json()!==true)throw Error('Para entrar al panel, abrí el archivo de inicio privado.')
  document.querySelector('.tools').insertAdjacentHTML('beforeend','<button class="primary" id="add">'+icon('plus')+'Agregar producto</button>')
  for(const src of ['/panel','/catalog.js']){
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
