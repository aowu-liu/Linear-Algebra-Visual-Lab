// Canonical rational arithmetic. Only the renderer uses floating point.
const MathLab = (() => {
  function gcd(a,b){ return b ? gcd(b,a%b) : (a<0n?-a:a) }
  class Q {
    constructor(n,d=1n){
      if(!d) throw Error('分母不能为零 · Zero denominator')
      const g=gcd(n,d)*(d<0n?-1n:1n)
      this.n=n/g; this.d=d/g
    }
    add(q){return new Q(this.n*q.d+q.n*this.d,this.d*q.d)}
    neg(){return new Q(-this.n,this.d)}
    mul(q){return new Q(this.n*q.n,this.d*q.d)}
    div(q){return new Q(this.n*q.d,this.d*q.n)}
    valueOf(){return Number(this.n)/Number(this.d)}
    toString(){return String(this.n)+(this.d===1n?'':'/'+this.d)}
  }
  function parse(raw){
    const s=String(raw).trim().replace(/−/g,'-').replace(/\s*\/\s*/g,'/')
    if(s.length>36) throw Error('最多 36 个字符 · Max 36 characters')
    if(/^[+-]?\d+\/[+-]?\d+$/.test(s)) return new Q(...s.split('/').map(BigInt))
    if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)) throw Error('请输入整数、小数或分数 · Use 2, 0.5 or 1/2')
    const [i,f='']=s.split('.')
    return new Q(BigInt(i+f),10n**BigInt(f.length))
  }
  // Row-major matrix entries followed by the input column vector.
  function solve(values,rows=2,cols=2){
    if(!Number.isSafeInteger(rows)||!Number.isSafeInteger(cols)||rows<1||cols<1||
       values.length!==rows*cols+cols)throw RangeError('Matrix shape mismatch')
    const square=rows===cols,zero=parse(0),one=parse(1)
    const x=values.slice(rows*cols)
    const A=Array.from({length:rows},(_,i)=>values.slice(i*cols,(i+1)*cols))
    const v=A.map(row=>row.reduce((sum,q,j)=>sum.add(q.mul(x[j])),zero))
    // Reduce [A | I] for square matrices. Track signed pivot products before normalizing.
    if(square)A.forEach((row,i)=>row.push(...row.map((_,j)=>i===j?one:zero)))
    let rank=0,det=square?one:null
    for(let j=0;j<cols&&rank<rows;j++){
      let i=rank
      while(i<rows&&!A[i][j].n)i++
      if(i===rows)continue
      if(i!==rank){
        const tmp=A[i];A[i]=A[rank];A[rank]=tmp
        if(square)det=det.neg()
      }
      const pivot=A[rank][j]
      if(square)det=det.mul(pivot)
      const basis=A[rank]=A[rank].map(q=>q.div(pivot))
      for(let r=0;r<rows;r++){
        if(r===rank||!A[r][j].n)continue
        const factor=A[r][j].neg()
        for(let k=j;k<basis.length;k++){
          if(basis[k].n)A[r][k]=A[r][k].add(factor.mul(basis[k]))
        }
      }
      rank++
    }
    if(square&&rank<rows)det=zero
    const inverse=square&&rank===rows?A.flatMap(row=>row.slice(cols)):null
    const area=square&&rows===2?(det.n<0n?det.neg():det):null
    return {v,det,rank,inverse,area,rref:A.flatMap(row=>row.slice(0,cols))}
  }
  return {parse,solve}
})()
if(typeof module!=='undefined') module.exports=MathLab
