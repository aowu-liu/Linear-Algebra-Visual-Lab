const $=id=>document.getElementById(id)
const grid=$('grid'),unit=$('unit'),basis=$('basis')
const start=[2,1,0,1,1,2]
const maxSize=20
let rows=2,cols=2,inputs=[],state,result,decimal=false
const isPlane=()=>rows===2&&cols===2
const entries=new Map()
function choices(el,n,selected){
  el.replaceChildren(...Array.from({length:n},(_,i)=>new Option(i+1,i+1)))
  el.value=selected
}
function resize(){
  stop()
  // Remember hidden cells so changing one dimension never destroys the other.
  for(const el of inputs)entries.set(el.name,el.value)
  rows=Number($('rows').value);cols=Number($('cols').value)
  document.body.classList.toggle('general',!isPlane())
  $('mapping').innerHTML=rows+' × '+cols+' &nbsp; · &nbsp; ℝ<sup>'+cols+'</sup> → ℝ<sup>'+rows+'</sup>'
  $('work').hidden=isPlane()
  $('A').style.setProperty('--cols',cols)
  $('A').replaceChildren();$('V').replaceChildren()
  choices($('focusRow'),rows,1)
  inputs=[]
  function field(parent,name,label,fallback,row){
    const el=document.createElement('input')
    el.name=name;el.setAttribute('aria-label',label)
    el.spellcheck=false;el.autocomplete='off'
    el.value=entries.get(name)??fallback
    el.addEventListener('input',()=>update())
    el.addEventListener('focus',()=>{
      el.select()
      if(!isPlane()&&row!==undefined){$('focusRow').value=row+1;highlight()}
    })
    $(parent).append(el);inputs.push(el)
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)
    field('A','a'+i+'_'+j,'A '+(i+1)+','+(j+1),i===j?1:0,i)
  for(let j=0;j<cols;j++)field('V','v'+j,'v '+(j+1),0)
  zoomFactor=1
  update()
}
function render(){
  if(!isPlane()||!state)return
  $('time').value=Math.round(t*1000)
  $('percent').textContent=Math.floor(t*100)+'%'
  $('target').textContent=t===1?'Av':'Aₜv'
  draw(currentMatrix(),t)
}
function fmt(q){
  if(!decimal||q.d===1n)return String(q)
  const num=Number(q)
  // Keep the exact fraction when a huge rational exceeds floating point range.
  if(!Number.isFinite(num)||num===0)return String(q)
  const str=String(+num.toPrecision(6))
  return (str.includes('e')||String(MathLab.parse(str))!==String(q)?'≈':'')+str
}
function matrix(arr,width){
  const items=arr.map(fmt)
  const size=items.some(s=>s.length>5)?' compact':''
  return '<div class="scroll"><div style="--cols:'+width+'" class="bracket output'+size+(width===1?' column':'')+'">'+items.map(s=>'<span>'+s+'</span>').join('')+'</div></div>'
}
function showResults(){
  const {det,rank,inverse,v,rref}=result
  function metric(en,cn,body){
    return '<div class="metric"><label>'+en+' <small>'+cn+'</small></label><div class="value">'+body+'</div></div>'
  }
  const na='<small>仅方阵适用 · Square only</small>'
  const badge='<span class="badge '+(inverse?'':'warn')+'">'+(inverse?'可逆 · Invertible':'不可逆 · Singular')+'</span>'
  const rankText=isPlane()?['点 · Point','直线 · Line','平面 · Plane'][rank]:'零空间维数 · Nullity '+(cols-rank)
  $('metrics').innerHTML=
    metric('Determinant','行列式',det===null?na:fmt(det)+' '+badge)+
    metric('Rank','秩',rank+' <small>'+rankText+'</small>')+
    metric('Inverse <i>A⁻¹</i>','逆矩阵',inverse?matrix(inverse,cols):det===null?na:'<small>不存在 · No inverse</small>')+
    metric('<i>Av</i>','变换向量',matrix(v,1))+
    (isPlane()?'':metric('RREF','行最简形',matrix(rref,cols)))
  highlight()
}
function highlight(){
  if(isPlane()||!result)return
  const i=Number($('focusRow').value)-1
  inputs.forEach((el,k)=>el.classList.toggle('activeRow',Math.floor(k/cols)===i))
  document.querySelectorAll('#metrics .metric:nth-child(4) span').forEach((el,k)=>el.classList.toggle('activeRow',i===k))
  const x=state.slice(rows*cols)
  const terms=x.map((q,j)=>`(${state[i*cols+j]}) × (${q})`)
  $('dot').textContent='(Av)['+(i+1)+'] = '+terms.join(' + ')+' = '+result.v[i].toString()
  const selected=document.querySelector('#metrics .activeRow')
  if(selected){
    const box=selected.closest('.scroll')
    box.scrollTop=selected.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-box.clientHeight/2+selected.offsetHeight/2
  }
}
$('focusRow').onchange=()=>{
  highlight()
  $('A').querySelector('.activeRow')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
$('nextRow').onclick=()=>{
  $('focusRow').value=Number($('focusRow').value)%rows+1
  $('focusRow').onchange()
}
$('format').onclick=()=>{
  decimal=!decimal
  $('format').textContent=decimal?'0.5 ⇄':'1/2 ⇄'
  $('format').setAttribute('aria-pressed',decimal)
  if(result)showResults()
}
function update(keepTime=false){
  stop()
  let error=''
  const next=inputs.map(el=>{
    try{const q=MathLab.parse(el.value);el.removeAttribute('aria-invalid');return q}
    catch(e){el.setAttribute('aria-invalid','true');error=e.message}
  })
  $('hint').className=error?'error':''
  $('hint').textContent=error?error+' · 保留上次结果 / Last valid result':'支持 / Try  −2, 0.5, 1/3'
  if(error)return
  state=next;result=MathLab.solve(state,rows,cols)
  if(!keepTime)t=1
  Array.from($('presets').children).forEach((b,i)=>b.setAttribute('aria-pressed',isPlane()&&state.slice(0,4).join(',')===examples[i][2].join(',')))
  showResults()
  if(isPlane()){explain();render()}
  else explainShape()
}
function load(values){values.forEach((v,i)=>inputs[i].value=v);zoomFactor=1;update()}
$('reset').onclick=()=>{
  grid.checked=unit.checked=basis.checked=true
  load(isPlane()?start:inputs.map((_,k)=>k<rows*cols?Number(Math.floor(k/cols)===k%cols):1))
}
$('help').onclick=()=>$('guide').showModal()
for(const check of [grid,basis,unit])check.onchange=render
function changeShape(){
  if(inputs.some(el=>el.hasAttribute('aria-invalid'))){
    $('rows').value=rows;$('cols').value=cols
    inputs.find(el=>el.hasAttribute('aria-invalid')).focus()
    return
  }
  resize()
}
for(const id of ['rows','cols']){
  choices($(id),maxSize,2)
  $(id).onchange=changeShape
}
$('plane').onclick=()=>{$('rows').value=$('cols').value=2;changeShape()}
initMotion()
new ResizeObserver(render).observe(plot)
resize()
load(start)
