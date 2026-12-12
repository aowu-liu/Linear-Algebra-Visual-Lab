"""Construct known row spaces, then scramble rows without changing RREF."""
from fractions import Fraction as F
from pathlib import Path
from random import Random
import json
import subprocess

rng = Random(1212)
cases = []
expected = []
for m in range(1, 21):
    for n in range(1, 21):
        for rank in sorted({min(m,n), rng.randrange(min(m,n)), 0 if m==n else 1}):
            pivots = sorted(rng.sample(range(n), rank))
            R = [[F(0)] * n for _ in range(m)]
            for i,p in enumerate(pivots):
                R[i][p] = F(1)
                for j in range(p+1,n):
                    if j not in pivots:
                        R[i][j] = F(rng.randint(-5,5),rng.randint(1,7))
            A = [r[:] for r in R]
            det = F(1 if rank==n else 0)
            for _ in range(m*2):
                i,j = rng.randrange(m),rng.randrange(m)
                factor=F(rng.choice([-3,-1,1,2]),rng.randint(1,3))
                if i==j:
                    A[i] = [x*factor for x in A[i]]
                    det *= factor
                else:
                    A[i],A[j] = A[j],A[i]
                    det *= -1
                    A[i] = [x+y*factor for x,y in zip(A[i],A[j])]
            v = [F(rng.randint(-8,8),rng.randint(1,8)) for _ in range(n)]
            cases.append([m,n,list(map(str,sum(A,[])+v))])
            expected.append((rank,A,R,v,str(det) if m==n else None))
runner = """
const {solve,parse}=require('./js/math.js')
const cases=JSON.parse(require('fs').readFileSync(0,'utf8'))
console.log(JSON.stringify(cases.map(([m,n,arr])=>{
 const {rank,det,v,inverse,rref}=solve(arr.map(parse),m,n)
 return [rank,det?.toString()??null,v.map(String),inverse?.map(String)??null,rref.map(String)]
})))
"""
data = subprocess.run(['node','-e',runner],cwd=Path(__file__).resolve().parents[1],
                      input=json.dumps(cases),text=True,capture_output=True,check=True)
answers=json.loads(data.stdout)
assert len(answers)==len(expected)
for (m,n,_),(rank,A,R,v,det),(r,d,out,inv,form) in zip(cases,expected,answers):
    assert (r,d)==(rank,det),(m,n,r,d,rank,det)
    assert form==list(map(str,sum(R,[]))), (m,n,'rref')
    assert out==[str(sum(x*y for x,y in zip(row,v))) for row in A]
    assert (inv is not None)==(m==n==rank)
    if inv:
        B=[list(map(F,inv[i*n:(i+1)*n])) for i in range(n)]
        for left,right in [(A,B),(B,A)]:
            for i,row in enumerate(left):
                for j,col in enumerate(zip(*right)):
                    assert sum(x*y for x,y in zip(row,col))==int(i==j)
print(f'PASS: {len(cases)} cases across all 400 dimensions, ranks, RREFs, determinants, inverses and products')
