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
function showResults(){
  $('metrics').innerHTML='<div class="metric"><label>Av <small>变换结果</small></label><div class="value">('+result.v.join(', ')+')</div></div>'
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
  showResults();render()
}
function load(values){values.forEach((v,i)=>inputs[i].value=v);zoomFactor=1;update()}
$('reset').onclick=()=>{grid.checked=unit.checked=basis.checked=true;load(start)}
$('help').onclick=()=>$('guide').showModal()
for(const check of [grid,basis,unit])check.onchange=render
initMotion()
new ResizeObserver(render).observe(plot)
load(start)
