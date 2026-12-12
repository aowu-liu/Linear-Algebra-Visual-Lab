const $=id=>document.getElementById(id)
const grid=$('grid'),unit=$('unit'),basis=$('basis')
const start=[2,1,0,1,1,2]
const inputs=['a','b','c','d','x','y'].map((name,i)=>{
  const el=document.createElement('input')
  el.setAttribute('aria-label',(i<4?'A ':'v ')+name)
  el.spellcheck=false
  el.autocomplete='off'
  $(i<4?'A':'V').append(el)
  el.addEventListener('input',()=>update())
  el.addEventListener('focus',()=>el.select())
  return el
})
let state,result
function render(){
  $('time').value=Math.round(t*1000)
  $('percent').textContent=Math.floor(t*100)+'%'
  $('target').textContent=t===1?'Av':'Aₜv'
  draw(currentMatrix(),t)
}
let decimal=false
function fmt(q){
  if(!decimal||q.d===1n)return String(q)
  const str=String(+Number(q).toPrecision(6))
  return (str.includes('e')||String(MathLab.parse(str))!==String(q)?'≈':'')+str
}
function matrix(arr){
  const items=arr.map(fmt)
  const size=items.some(s=>s.length>5)?' compact':''
  return '<div class="bracket output'+size+(items.length===2?' column':'')+'">'+items.map(s=>'<span>'+s+'</span>').join('')+'</div>'
}
function showResults(){
  const {det,rank,inverse,v,area}=result
  function metric(en,cn,body){
    return '<div class="metric"><label>'+en+' <small>'+cn+'</small></label><div class="value">'+body+'</div></div>'
  }
  $('metrics').innerHTML=
    metric('Determinant','行列式',fmt(det)+' <span class="badge '+(inverse?'':'warn')+'">'+(inverse?'可逆 · Invertible':'不可逆 · Singular')+'</span>')+
    metric('Rank','秩',rank+' <small>'+['点 · Point','直线 · Line','平面 · Plane'][rank]+'</small>')+
    metric('Inverse <i>A⁻¹</i>','逆矩阵',inverse?matrix(inverse):'<small>不存在 · No inverse</small>')+
    metric('<i>Av</i>','变换向量',matrix(v))
}
$('format').onclick=()=>{
  decimal=!decimal
  $('format').textContent=decimal?'0.5 ⇄':'1/2 ⇄'
  $('format').setAttribute('aria-pressed',decimal)
  showResults()
}
function update(keepTime=false){
  stop()
  let error=''
  const next=inputs.map(el=>{
    try{const q=MathLab.parse(el.value);el.removeAttribute('aria-invalid');return q}
    catch(e){el.setAttribute('aria-invalid','true');error=e.message}
  })
  $('hint').className=error?'error':''
  $('hint').textContent=error?error+' · 保留上次结果 / Last valid plot':'支持 / Try  −2, 0.5, 1/3'
  if(error)return
  state=next;result=MathLab.solve(state)
  if(!keepTime)t=1
  Array.from($('presets').children).forEach((b,i)=>b.setAttribute('aria-pressed',state.slice(0,4).join(',')===examples[i][2].join(',')))
  showResults();explain();render()
}
function load(values){values.forEach((v,i)=>inputs[i].value=v);zoomFactor=1;update()}
$('reset').onclick=()=>{grid.checked=unit.checked=basis.checked=true;load(start)}
$('help').onclick=()=>$('guide').showModal()
for(const check of [grid,basis,unit])check.onchange=render
initMotion()
new ResizeObserver(render).observe(plot)
load(start)
