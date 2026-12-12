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
  function solve([a,b,c,d,x,y]){
    const v=[a.mul(x).add(b.mul(y)),c.mul(x).add(d.mul(y))]
    const det=a.mul(d).add(b.mul(c).neg())
    const rank=det.n?2:[a,b,c,d].some(q=>q.n)?1:0
    const inverse=rank===2?[d,b.neg(),c.neg(),a].map(q=>q.div(det)):null
    const area=det.n<0n?det.neg():det
    return {v,det,rank,inverse,area}
  }
  return {parse,solve}
})()
if(typeof module!=='undefined') module.exports=MathLab
