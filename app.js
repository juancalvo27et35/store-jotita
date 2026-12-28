const $=selector=>document.querySelector(selector)
const icons={
chat:'M21.5 11.6a9.4 9.4 0 0 1-14 8.2L2 21.4l1.6-5.3a9.5 9.5 0 1 1 17.9-4.5ZM8 7.3q.6-.6 1.3 0l1.2 2.4-1 1.3q.8 2 3.6 3.3l1.3-1.2 2.5 1.1q.3 2.7-2.7 2.6-5.4-1.1-7.1-6.7-.2-1.5.9-2.8Z',
cart:'M1 3h3l3 13h12l3-10H6M10 21a1 1 0 1 1 0-2 1 1 0 1 1 0 2M18 21a1 1 0 1 1 0-2 1 1 0 1 1 0 2M9 10h8',
grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
history:'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v6l4 2',
shop:'M4 11v10h16V11M4 3h16l2 6a3.35 3.35 0 0 1-6.67 0 3.35 3.35 0 0 1-6.66 0A3.35 3.35 0 0 1 2 9zM10 21v-6h4v6',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 15v2',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
sliders:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',
down:'M6 9l6 6 6-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19L19 5',
box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
edit:'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zM14 6l4 4',
ig:'M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17.5 6.5h.1',
photo:'M2 5h20v14H2zM2 16l6-6 5 5 3-3 6 6M16 8h.3',
calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
}
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>'$ '+n.toLocaleString('es-AR')
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Asuncion'})
const price=p=>p.offer && p.until>=today()?p.offer:p.price
function say(s){
  clearTimeout(timer)
  $('#toast').textContent=s
  $('#toast').hidden=false
  timer=setTimeout(()=>$('#toast').hidden=true,3000)
}
function photo(p){
  if(!p.photo)return '<div class="placeholder">'+icon('photo')+'Foto pendiente</div>'
  const generated=p.photo.endsWith('.webp')
  return '<img data-id="'+p.id+'" alt="'+esc(p.model+' · '+p.flavor)+'" '+(!generated?'src="'+p.photo+'"':typeof cache.get(p.photo)==='string'?'src="'+cache.get(p.photo)+'"':'')+'>'+(generated?'<span class="hint">Ilustrativa</span>':'')
}
async function images(){
  if(embedded)return
  for(const img of document.querySelectorAll('img[data-id]:not([src])')){
    const path=db.items.find(p=>p.id===img.dataset.id)?.photo
    if(!path)continue
    if(!cache.has(path))cache.set(path,fetch('/'+path,{headers}).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>URL.createObjectURL(b)))
    try{
      const url=await cache.get(path)
      cache.set(path,url)
      img.src=url
    }catch{cache.delete(path);img.alt='Foto pendiente'}
  }
}
