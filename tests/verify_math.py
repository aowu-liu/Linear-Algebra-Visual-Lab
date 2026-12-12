"""Independent oracle using exact Gauss-Jordan elimination and oriented areas."""
from fractions import Fraction as F
from pathlib import Path
from random import Random
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
rng = Random(630)
identity = [[F(1), F(0)], [F(0), F(1)]]

def eliminate(A):
    rows = [row + extra for row, extra in zip(A, identity)]
    pivots, determinant = 0, F(1)
    for col in range(2):
        pivot = next((i for i in range(pivots, 2) if rows[i][col]), None)
        if pivot is None:
            continue
        if pivot != pivots:
            rows[pivot], rows[pivots] = rows[pivots], rows[pivot]
            determinant *= -1
        factor = rows[pivots][col]
        determinant *= factor
        rows[pivots] = [entry/factor for entry in rows[pivots]]
        other = 1-pivots
        multiple = rows[other][col]
        rows[other] = [u-multiple*v for u,v in zip(rows[other],rows[pivots])]
        pivots += 1
    if pivots < 2:
        return pivots, F(0), None
    return pivots, determinant, [r[2:] for r in rows]

def multiply(A, B):
    return [[sum(x*y for x,y in zip(row,col)) for col in zip(*B)] for row in A]

def area(A):
    corners = [[0,1,1,0],[0,0,1,1]]
    x,y = multiply(A,corners)
    return abs(sum(x[i-1]*y[i]-y[i-1]*x[i] for i in range(4)))/2

cases = [[*m,1,2] for m in [[1,0,0,1],[2,0,0,3],[0,-1,1,0],[1,0,0,-1],
         [1,1,0,1],[1,0,0,0],[1,2,2,4],[0,0,0,0],[0,2,0,4],[2,1,0,1]]]
cases += [['0.1','0.2','0.3','0.6','-.5','1/3'],
          ['1/7','-.125','-1/9','1.','0','0'],
          ['1','1','1','1.00000000000000000000001','-2','1']]
for i in range(1500):
    a,b,c,d,x,y = [F(rng.randint(-150,150),rng.randint(1,50)) for _ in range(6)]
    if i%5==0:
        c,d = x*a,x*b
    cases.append([a,b,c,d,x,y])
cases = [list(map(str,row)) for row in cases]
runner = """
const {solve,parse}=require('./js/math.js')
const assert=require('node:assert/strict')
for(const s of ['','-','1/0','1//2','π','2x','NaN','Infinity','1e8','9'.repeat(37)])
  assert.throws(()=>parse(s))
assert.equal(String(parse('−2 / -4')),'1/2')
const cases=JSON.parse(require('fs').readFileSync(0,'utf8'))
console.log(JSON.stringify(cases.map(row=>{
 const {v,inverse,rank,area,det}=solve(row.map(parse))
 return [rank,String(det),inverse?.map(String)??null,v.map(String),String(area)]
})))
"""
actual = json.loads(subprocess.run(['node','-e',runner],input=json.dumps(cases),
                   cwd=ROOT,capture_output=True,text=True,check=True).stdout)
assert len(actual)==len(cases)
counts=[0,0,0]
for row,out in zip(cases,actual):
    a,b,c,d,x,y = map(F,row)
    A = [[a,b],[c,d]]
    rank,det,inv = eliminate(A)
    counts[rank]+=1
    expected = [rank,str(det),[str(z) for r in inv for z in r] if inv else None,
                [str(r[0]) for r in multiply(A,[[x],[y]])],str(area(A))]
    assert out==expected,(row,out,expected)
    if inv:
        p,q,r,s = map(F,out[2])
        B = [[p,q],[r,s]]
        assert multiply(A,B)==identity==multiply(B,A),row
print(f'PASS: {len(cases)} exact cases, rank 0/1/2 = {counts}, invalid inputs rejected')
