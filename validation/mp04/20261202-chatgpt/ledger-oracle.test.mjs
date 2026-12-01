import test from 'node:test';
import assert from 'node:assert/strict';
import {cents, verifyJournal, trialBalance} from './ledger-oracle.mjs';
const scope = {owner:'u1',session:'s1',company:'c1'};
const accounts = new Map(['cash','sales'].map(id=>[id,{...scope,active:true}]));
const lines = [{account_id:'cash',debit:'0.30',credit:'0'},{account_id:'sales',debit:'0',credit:'0.30'}];
test('exact cents, including totals beyond safe JS integer',()=>{
 assert.equal(cents('0.1')+cents('0.2'),30n);
 assert.equal(cents('9007199254740993.01'),900719925474099301n);
});
test('reject invalid amounts',()=>{for(const v of ['-1','1.001','NaN','1e3','',null,1]) assert.throws(()=>cents(v));});
test('balanced journal and one-cent mismatch',()=>{
 assert.equal(verifyJournal(lines,accounts,scope),30n);
 assert.throws(()=>verifyJournal([lines[0],{...lines[1],credit:'0.29'}],accounts,scope),/unbalanced/);
});
test('reject cross-owner, session, company and inactive accounts',()=>{
 for(const change of [{owner:'u2'},{session:'s2'},{company:'c2'},{active:false}]){
 const altered=new Map(accounts); altered.set('cash',{...scope,active:true,...change});
 assert.throws(()=>verifyJournal(lines,altered,scope),/scope/);
 }
});
test('reject zero and double-sided lines',()=>{
 for(const change of [{debit:'0'},{credit:'0.30'}]) assert.throws(()=>verifyJournal([{...lines[0],...change},lines[1]],accounts,scope),/positive side/);
});
test('posted plus reversal nets to zero; draft excluded',()=>{
 const reverse=lines.map(l=>({...l,debit:l.credit,credit:l.debit}));
 const rows=trialBalance([{status:'posted',lines},{status:'posted',lines:reverse},{status:'draft',lines}]);
 for(const row of rows.values()) assert.equal(row.debit-row.credit,0n);
 assert.equal(rows.get('cash').debit,30n);
});
