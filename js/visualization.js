const plot=document.getElementById('plot')
let scale=50,zoomFactor=1
function draw([a,b,c,d,x,y],t=1){
  const w=plot.clientWidth,h=plot.clientHeight
  if(!w||!h)return
  const X=w/2,Y=h/2
  const map=(i,j)=>[a*i+b*j,c*i+d*j], image=t===1?result.v.map(Number):map(x,y)
  const [fa,fb,fc,fd]=state.map(Number), [fx,fy]=result.v.map(Number)
  const radius=isRotation()?Math.hypot(x,y):0
  scale=drag?drag.scale:Math.min(w/(2*Math.max(4,Math.abs(x)+1,radius+1,Math.abs(fx)+1,Math.abs(fa)+Math.abs(fb)+1)),
                 h/(2*Math.max(4,Math.abs(y)+1,radius+1,Math.abs(fy)+1,Math.abs(fc)+Math.abs(fd)+1)))*zoomFactor
  const pos=([u,v])=>[X+scale*u,Y-scale*v]
  let content=''
  const line=(p,q,color,width=1,extra='')=>{
    content+='<path d="M'+pos(p)+'L'+pos(q)+'" stroke="'+color+'" stroke-width="'+width+'" '+extra+'/>'
  }
  function label(p,str,color,dx,dy,size=14){
    const [u,v]=pos(p)
    content+='<text x="'+(u+dx)+'" y="'+(v+dy)+'" fill="'+color+'" font-size="'+size+'" font-family="Georgia,serif" style="paint-order:stroke;stroke:#fffef9;stroke-width:3px">'+str+'</text>'
  }
  // Coarsen both grids by the same 1, 2, 5 sequence when zoomed out.
  const base=Math.max(1,10**Math.floor(Math.log10(14/scale)))
  const step=base*[1,2,5,10].find(k=>base*k*scale>=13.99)
  const n=Math.min(45,Math.ceil(Math.max(w,h)/scale/step)+3)
  if(grid.checked)for(let i=-n;i<=n;i++){
    line([i*step,-n*step],[i*step,n*step],'#dedfd9')
    line([-n*step,i*step],[n*step,i*step],'#dedfd9')
  }
  if(unit.checked){
    content+='<polygon points="'+[[0,0],[1,0],[1,1],[0,1]].map(pos).join(' ')+'" fill="#b59a6215" stroke="#b59a62" stroke-dasharray="4 4"/>'
    content+='<polygon points="'+[[0,0],map(1,0),map(1,1),map(0,1)].map(pos).join(' ')+'" fill="#5aaf8645" stroke="#388566" stroke-width="2"/>'
  }
  const m=Math.max(9,n)*step
  for(let i=-n;i<=n;i++){
    line(map(i*step,-m),map(i*step,m),'#21775670',1.25)
    line(map(-m,i*step),map(m,i*step),'#21775670',1.25)
  }
  const axes='#556d63'
  line([-X/scale,0],[X/scale,0],axes,1.4)
  line([0,-Y/scale],[0,Y/scale],axes,1.4)
  // Draw the image subspace on top of the axes, including axis-aligned projections.
  const collapsed=t===1?result.rank<2:a*d-b*c===0
  const point=collapsed&&!a&&!b&&!c&&!d
  if(collapsed&&!point){
    const [u,v]=a||c?[a,c]:[b,d]
    const k=Math.hypot(w,h)/Math.hypot(u,v)/scale
    line([-k*u,-k*v],[k*u,k*v],'#19805d',5,'opacity=".75"')
  }
  const info=document.getElementById('frameInfo')
  const extreme=scale<3||[a,b,c,d,x,y,...image].some(n=>n&&Math.abs(n)*scale<.5)
  info.textContent=[t<1?'当前帧 · Aₜ':'',collapsed?(point?'原点 · Origin':'直线 · Line'):'',extreme?'图形精度有限 · Limited scale':''].filter(Boolean).join('  /  ')
  const tick=step*Math.max(1,Math.ceil((step>1?70:32)/(step*scale)))
  for(let i=-n;i<=n;i++)if(i){
    const k=i*tick,txt=String(+k.toPrecision(4))
    if(Math.abs(k*scale)<X-30)label([k,0],txt,axes,-txt.length*3.5,18,13)
    if(Math.abs(k*scale)<Y-28)label([0,k],txt,axes,-txt.length*7-7,4,13)
  }
  label([0,0],'0',axes,-13,17,13)
  label([0,0],'x',axes,X-17,-9,18);label([0,0],'y',axes,9,20-Y,18)
  function arrow(p,color,width,name,side){
    const [u,v]=pos(p),L=Math.hypot(u-X,v-Y)
    if(L<1)return
    const angle=Math.atan2(v-Y,u-X)*180/Math.PI
    content+='<g transform="translate('+X+' '+Y+') rotate('+angle+')" fill="'+color+'"><path d="M0 0H'+Math.max(0,L-width*2)+'" stroke="'+color+'" stroke-width="'+width+'"/><path transform="translate('+L+' 0) scale('+Math.min(width,L/4)+')" d="M0 0L-4 -1.6L-3 0L-4 1.6Z"/></g>'
    label(p,name,color,u>w-35?-30:u>X+5?6:-22,v<29?22:v>h-24?-12:side, width>3?20:15)
  }
  if(basis.checked){
    arrow(map(1,0),'#398267',2.5,'a₁',-9)
    arrow(map(0,1),'#398267',2.5,'a₂',-9)
  }
  arrow(image,'#083e30',4.2,t===1?'Av':'Aₜv',-10)
  arrow([x,y],'#ad6c1d',3.3,'v',20)
  content+='<circle cx="'+X+'" cy="'+Y+'" r="4" fill="#143d32"/><circle id="handle" cx="'+pos([x,y])[0]+'" cy="'+pos([x,y])[1]+'" r="17" fill="transparent" style="cursor:grab;touch-action:none"/>'
  if(point||(!image[0]&&!image[1]))content+='<circle cx="'+X+'" cy="'+Y+'" r="8" fill="#1c7655" stroke="#fffefa" stroke-width="2"/>'
  plot.innerHTML=content
}
