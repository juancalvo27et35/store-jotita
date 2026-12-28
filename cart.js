const title='Catálogo'
const subtitle='STORE.JOTITA'
const chatURL='https://wa.me/5491144383801'
const stockURL=new URL(chatURL)
stockURL.searchParams.set('text','Hola, quiero consultar la total disponibilidad de los productos')
const stockLink=$('#fullStock')
if(stockLink){
  stockLink.href=stockURL.href
  stockLink.innerHTML=icon('chat')+'Consultar stock completo'
}
const cart=new Map()
const modal=$('#modal')
$('#identity').innerHTML='<button class="primary" id="cart">'+icon('cart')+'Mi carrito <b aria-live="polite" id="count">0</b></button>'
$('#cart').onclick=()=>{summary();modal.setAttribute('aria-labelledby','cartHeading');modal.showModal()}
function actions(){return ''}
function selection(p){
  const n=cart.get(p.id)||0
  if(!p.qty)return '<button class="unavailable" disabled>'+ (status(p)==='soon'?'Próximamente':'Sin stock')+'</button>'
  if(!n)return '<button class="addOne" data-action="plus" aria-label="Agregar '+esc(p.flavor)+'">Agregar '+icon('plus')+'</button>'
  return '<div class="step" role="group" aria-label="Cantidad en el carrito de '+esc(p.flavor)+'"><button data-action="minus" aria-label="Restar uno de '+esc(p.flavor)+'" '+(!n?'disabled':'')+'>'+icon('minus')+'</button><b>'+n+'</b><button data-action="plus" aria-label="Sumar uno de '+esc(p.flavor)+'" '+(n>=p.qty?'disabled':'')+'>'+icon('plus')+'</button></div>'
}
function reconcile(){
  for(const [id,n] of cart){
    const available=db.items.find(p=>p.id===id)?.qty||0
    if(!available)cart.delete(id)
    else if(n>available)cart.set(id,available)
  }
  $('#count').textContent=[...cart.values()].reduce((a,n)=>a+n,0)
}
function summary(){
  const rows=db.items.filter(p=>cart.has(p.id))
  const total=rows.reduce((a,p)=>a+cart.get(p.id)*price(p),0)
  const orderURL=new URL(chatURL)
  if(rows.length){
    const listText=rows.map(p=>'- '+cart.get(p.id)+'x '+p.model+' ('+p.flavor+')').join('\n')
    orderURL.searchParams.set('text','Hola, quiero:\n'+listText+'\nTotal estimado: '+money(total))
  }else{
    orderURL.searchParams.set('text','Hola, quiero consultar por los productos')
  }
  $('#body').innerHTML='<div class="line"><h2 id="cartHeading">Mi carrito</h2><button data-close aria-label="Cerrar">'+icon('close')+'</button></div>'+
    (rows.length?rows.map(p=>'<article class="cartrow" data-id="'+p.id+'"><div><small>'+esc(p.model)+'</small><h3>'+esc(p.flavor)+'</h3></div>'+selection(p)+'<strong>'+money(cart.get(p.id)*price(p))+'</strong></article>').join('')+
      '<div class="line total"><b>Total estimado</b><b>'+money(total)+'</b></div><button id="clearCart">Vaciar carrito</button>':
      '<p class="nothing">El carrito está vacío.</p>')+
    '<a class="primary whatsapp" target="_blank" rel="noopener noreferrer" href="'+orderURL.href+'">'+icon('chat')+'Consultar por WhatsApp</a>'+
    '<button data-close class="backToGrid">Volver al catálogo</button>'
  if($('#clearCart'))$('#clearCart').onclick=()=>{cart.clear();draw();summary()}
}
function clickAction(b,p){
  const amount=(cart.get(p.id)||0)+(b.dataset.action==='plus'?1:-1)
  if(amount<0||amount>p.qty)return
  if(amount)cart.set(p.id,amount)
  else cart.delete(p.id)
  reconcile()
  const row=document.querySelector('#grid article[data-id="'+CSS.escape(p.id)+'"] .bottom')
  if(row){
    row.lastElementChild.remove()
    row.insertAdjacentHTML('beforeend',selection(p))
  }
  if(modal.open)summary()
}
modal.onclose=refresh

