function explain(){
  const {v,det,area,inverse,rank}=result
  const [a,b,c,d,x,y]=state
  const col=a.n||c.n?[a,c]:[b,d]
  const pair=p=>'('+p.join(', ')+')ᵀ'
  const [cn,en]=[
    ['所有输入都映到原点。知道输出是零向量，无法还原输入。','Every input maps to the origin. The zero output cannot identify the original vector.'],
    ['两列只能张成一条直线，方向为 '+pair(col)+'。不同的输入会落到同一点，因此没有逆矩阵。','The columns span a line in the direction '+pair(col)+'. Different inputs share an output, so there is no inverse.'],
    ['两列线性无关，变换后仍能覆盖整个平面。每个输出都能唯一还原到原来的输入。','The columns are independent and span the plane. Each output has exactly one preimage.']
  ][rank]
  const direction=det.n<0n?'方向翻转 · Orientation reversed':rank===2?'方向保持 · Orientation preserved':'面积归零 · Area collapses'
  const product=(u,w)=>'('+u+') × ('+w+')'
  const combo=(u,w)=>product(u,x)+' + '+product(w,y)
  const inverseText=inverse?'A⁻¹ = (1 / det A) · [[d, −b], [−c, a]] = (1 / ('+det+')) · [['+[d,b.neg()].join(', ')+'], ['+[c.neg(),a].join(', ')+']] = [['+inverse.slice(0,2).join(', ')+'], ['+inverse.slice(2).join(', ')+']]':'det A = 0，不能除以零。 / Division by zero is undefined.'
  const open=$('lesson').querySelector('details')?.open?'open':''
  $('lesson').innerHTML='<div class="insight"><h2>'+['Point','Line','Plane'][rank]+' <small>'+['点','直线','平面'][rank]+' · Rank '+rank+'</small></h2><div class="area">面积倍数 · Area scale &nbsp; |det A| = '+area+'</div></div>'+
    '<p>'+cn+'<br><span lang="en">'+en+'</span></p><div class="direction">'+direction+'</div>'+
    '<details '+open+'><summary>计算步骤 · Show calculations</summary>'+
    '<p>矩阵的两列是标准基向量的像。向量的两个坐标决定每列的权重。<br>The columns are the images of the standard basis. The coordinates of v weight these columns.</p>'+
    '<div class="formula">Av = x a₁ + y a₂ = ('+combo(a,b)+', '+combo(c,d)+')ᵀ = '+pair(v)+'</div>'+
    '<p>行列式的绝对值是变换后单位方格的面积。<br>The absolute determinant gives the transformed unit square’s area.</p>'+
    '<div class="formula">det A = ad − bc = '+product(a,d)+' − '+product(b,c)+' = '+det+'</div>'+
    '<p>行列式非零时秩为 2。否则有非零列时秩为 1，两列均为零时秩为 0。<br>A nonzero determinant gives rank 2. Otherwise a nonzero column gives rank 1, and the zero matrix has rank 0.</p>'+
    '<div class="formula">'+inverseText+'</div>'+
    '<p>动画路径 · Animation path<br>'+(isRotation()?'绕原点逆时针旋转 · Counterclockwise rotation, θ = 90° × t':'Aₜ = (1 − t) I + t A。中间帧可能降维，即使终值可逆。 / Intermediate frames may collapse even when A is invertible.')+'</p></details>'
}
