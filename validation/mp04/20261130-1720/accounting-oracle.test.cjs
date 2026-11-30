// Independent synthetic fixture; not a test of the production engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const entries = [
 ['capital', [['cash',100000],['equity',-100000]]],
 ['purchase', [['inventory',20000],['vat_input',1000],['payable',-21000]]],
 ['sale', [['receivable',31500],['revenue',-30000],['vat_output',-1500]]],
 ['cost', [['cogs',12000],['inventory',-12000]]],
 ['collection', [['cash',31500],['receivable',-31500]]],
 ['supplier payment', [['payable',21000],['cash',-21000]]],
 ['payroll', [['salary',5000],['cash',-5000]]],
 ['asset', [['ppe',10000],['cash',-10000]]],
 ['depreciation', [['depreciation',1000],['accum_dep',-1000]]],
 ['reversal', [['depreciation',-1000],['accum_dep',1000]]],
 ['correct depreciation', [['depreciation',800],['accum_dep',-800]]]
];
function balances(rows) {
 const b = {};
 for (const [id,lines] of rows) {
  assert.ok(lines.every(([,n])=>Number.isSafeInteger(n)));
  assert.equal(lines.reduce((s,[,n])=>s+n,0),0,id);
  for(const [a,n] of lines) b[a]=(b[a]||0)+n;
 }
 return b;
}
test('independent expected trial balance and statements',()=>{
 const b=balances(entries);
 assert.deepEqual(b,{cash:95500,equity:-100000,inventory:8000,vat_input:1000,payable:0,receivable:0,revenue:-30000,vat_output:-1500,cogs:12000,salary:5000,ppe:10000,depreciation:800,accum_dep:-800});
 assert.equal(Object.values(b).reduce((a,n)=>a+n,0),0);
 const profit=-b.revenue-b.cogs-b.salary-b.depreciation;
 assert.equal(profit,12200);
 const assets=b.cash+b.inventory+b.vat_input+b.ppe+b.accum_dep;
 assert.equal(assets,113700);
 assert.equal(assets,-b.equity-b.vat_output+profit);
 const closing=[['close',[['revenue',30000],['cogs',-12000],['salary',-5000],['depreciation',-800],['retained',-12200]]]];
 const c=balances([...entries,...closing]);
 for(const a of ['revenue','cogs','salary','depreciation']) assert.equal(c[a],0);
 assert.equal(c.retained,-12200);
});
test('unbalanced fixture is rejected by oracle',()=>assert.throws(()=>balances([['bad',[['cash',1]]]])));
