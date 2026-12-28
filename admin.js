const title='Mi inventario'
const subtitle='GESTIÓN DE STOCK'
const reconcile=()=>{}
$('#identity').innerHTML=icon('lock')+' Panel privado<img src="'+$('link[rel=icon]').href+'" alt="">'
async function mutate(change){
  if(busy)return
  busy=true
  try{
    await load(change)
    $('#modal').close()
    say(change.remove?'Producto eliminado':'Cambios guardados')
  }catch(e){
    if($('#modal').open)$('#notice').textContent=e.message
    else say(e.message)
    await load().catch(()=>{})
  }finally{busy=false}
}
const modal=$('#modal')
function openEditor(p){
  const current=db.version
  const item=p||{model:'',flavor:'',qty:0,price:0,offer:0,until:'',arrival:'',photo:''}
  let picture=item.photo
  const field=(title,k,type='text')=>'<label>'+title+'<input name="'+k+'" type="'+type+'" value="'+esc(item[k])+'" '+(type==='number'?'min="0" max="999999999" step="1"':'maxlength="90"')+(['offer','until','arrival'].includes(k)?'':' required')+'></label>'
  $('#body').innerHTML='<form id="editor"><div class="line"><h2>'+(p?'Editar producto':'Agregar producto')+'</h2><button type="button" data-close aria-label="Cerrar">'+icon('close')+'</button></div>'+
    '<div class="fields">'+
    field('Marca y modelo','model')+field('Sabor','flavor')+field('Cantidad','qty','number')+field('Precio unitario (ARS)','price','number')+
    field('Precio de oferta (ARS)','offer','number')+field('Oferta hasta','until','date')+'<label>Disponibilidad<select name="status"><option value="yes" disabled>En stock</option><option value="no">Sin stock</option><option value="soon">Próximamente</option></select></label>'+field('Ingreso previsto (opcional)','arrival','date')+
    '<label>Foto del sabor<input type="file" accept="image/png,image/jpeg,image/webp" id="upload"></label></div><div class="line" id="preview"></div>'+
    '<p id="note"></p><p id="notice" role="alert"></p><div class="line">'+(p?'<button type="button" id="remove">Eliminar</button>':'')+'<button class="primary" id="save">Guardar cambios</button></div></form>'
  const form=$('#editor')
  form.elements.status.value=status(item)
  const qty=form.elements.qty,arrival=form.elements.arrival,mode=form.elements.status
  const sync=()=>{
    mode.disabled=Number(qty.value)>0
    if(mode.disabled)mode.value='yes'
    else if(mode.value==='yes')mode.value='no'
    arrival.disabled=mode.value!=='soon'
    $('#note').textContent=mode.disabled?'Disponible en el inventario.':'El sabor seguirá visible con cantidad cero.'
  }
  qty.oninput=mode.onchange=sync
  sync()
  $('#preview').innerHTML=picture?'<img alt="Vista previa" src="'+(cache.get(picture)||picture)+'"><button type="button" id="clear">Quitar foto</button>':''
  if($('#clear'))$('#clear').onclick=()=>{picture='';$('#preview').innerHTML='';$('#upload').value=''}
  $('#upload').onchange=async e=>{
    const file=e.target.files[0]
    if(!file)return
    $('#save').disabled=true
    try{
      const img=await createImageBitmap(file)
      const canvas=document.createElement('canvas')
      const scale=Math.min(1,950/Math.max(img.width,img.height))
      canvas.width=img.width*scale
      canvas.height=img.height*scale
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
      img.close()
      picture=canvas.toDataURL('image/jpeg',.86)
      $('#preview').innerHTML='<img alt="Vista previa" src="'+picture+'">'
      $('#notice').textContent=''
    }catch{$('#notice').textContent='Elegí una foto JPG, PNG o WebP válida.'}
    finally{$('#save').disabled=false}
  }
  if(p)$('#remove').onclick=()=>{
    if(confirm('¿Eliminar '+p.model+' · '+p.flavor+' del inventario?'))mutate({id:p.id,remove:true,version:current})
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const values=Object.fromEntries(new FormData(form))
    delete values.status
    values.soon=mode.value==='soon'
    values.arrival=values.soon?arrival.value:''
    if(values.arrival && values.arrival<today()){
      $('#notice').textContent='Elegí una fecha de ingreso futura o dejala vacía.'
      return
    }
    for(const k of ['qty','price','offer'])values[k]=Number(values[k])
    if(values.offer && (!values.until||values.offer>=values.price)){
      $('#notice').textContent='La oferta necesita una fecha y un monto menor al precio normal.'
      return
    }
    filter=query=statusFilter=$('#search').value=$('#availability').value=''
    mutate({id:p?.id,item:{...values,kind:'Vapeadores',model:values.model.trim(),flavor:values.flavor.trim(),photo:picture},version:current})
  }
  modal.showModal()
}

$('#add').onclick=()=>openEditor()
function actions(p){return '<button data-action="edit" aria-label="Editar '+esc(p.flavor)+'">'+icon('edit')+'</button>'}
function selection(){return ''}
function clickAction(b,p){openEditor(p)}
function applyChange(change,saved){
      const version=change.version??db.version
      db=saved
      update({...change,version},db,save,()=>crypto.randomUUID())
    }
