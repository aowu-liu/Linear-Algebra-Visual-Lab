const examples=[
  ['恒等','Identity',[1,0,0,1],'M4 4H16V16H4Z'],
  ['缩放','Scale',[2,0,0,3],'M3 9V17H11M3 17L17 3M9 3H17V11'],
  ['旋转','Rotate',[0,-1,1,0],'M4 9A7 7 0 1 1 7 16M3 3V9H9'],
  ['镜像','Reflect',[1,0,0,-1],'M10 2V18M7 5L2 15H7ZM13 5L18 15H13Z'],
  ['剪切','Shear',[1,1,0,1],'M2 16H13L18 4H7Z'],
  ['投影','Project',[1,0,0,0],'M2 16H18M10 2V13M6 9L10 13L14 9'],
  ['奇异','Singular',[1,2,2,4],'M3 17L17 3M4 4L8 8H4M16 16L12 12H16'],
  ['零矩阵','Zero',[0,0,0,0],'M3 3L8 8M17 3L12 8M3 17L8 12M17 17L12 12M9 10H11']
]
let t=1,frame=0,drag=null
function currentMatrix(){
  const [a,b,c,d,x,y]=state.map(Number)
  if(t===1)return [a,b,c,d,x,y]
  if(isRotation()){
    const s=Math.sin(t*Math.PI/2),r=Math.cos(t*Math.PI/2)
    return [r,-s,s,r,x,y]
  }
  return [1-t+t*a,t*b,t*c,1-t+t*d,x,y]
}
function isRotation(){return state.slice(0,4).join(',')==='0,-1,1,0'}
function stop(){
  cancelAnimationFrame(frame);frame=0
  $('play').textContent='▶';$('play').setAttribute('aria-label','播放 Play')
}
function seek(value){t=value;render()}
function play(){
  if(frame){stop();return}
  if(t>=1)t=0
  $('play').textContent='Ⅱ';$('play').setAttribute('aria-label','暂停 Pause')
  let last=performance.now()
  function advance(now){
    const dt=Math.max(0,now-last);last=now
    seek(Math.min(1,t+dt*Number($('speed').value)/3200))
    if(t<1)frame=requestAnimationFrame(advance)
    else stop()
  }
  frame=requestAnimationFrame(advance)
}
function initMotion(){
  examples.forEach(([cn,en,m,path])=>{
    const btn=document.createElement('button')
    btn.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+path+'"/></svg>'+cn+' <small>'+en+'</small>'
    btn.onclick=()=>{load([...m,...state.slice(4).map(String)]);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play()}
    $('presets').append(btn)
  })
  $('play').onclick=play
  $('restart').onclick=()=>{stop();seek(0);play()}
  $('time').oninput=e=>{stop();seek(e.target.value/1000)}
  $('plus').onclick=()=>{zoomFactor=Math.min(8,zoomFactor*1.25);render()}
  $('minus').onclick=()=>{zoomFactor=Math.max(.25,zoomFactor/1.25);render()}
  $('fit').onclick=()=>{zoomFactor=1;render()}
  plot.onpointerdown=e=>{
    if(e.target.id!=='handle'||!e.isPrimary)return
    e.preventDefault();stop()
    plot.setPointerCapture(e.pointerId)
    drag={scale,id:e.pointerId}
  }
  plot.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const r=plot.getBoundingClientRect()
    inputs[4].value=+( (e.clientX-r.left-r.width/2)/drag.scale).toFixed(1)
    inputs[5].value=+( (r.top+r.height/2-e.clientY)/drag.scale).toFixed(1)
    update(true)
  }
  plot.onlostpointercapture=()=>{drag=null;render()}
}
