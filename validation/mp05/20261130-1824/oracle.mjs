function apply(state, e, actor) {
  if (!actor || actor.company !== state.company || actor.session !== state.session || e.company !== state.company || e.session !== state.session) throw Error("scope");
  if (!["employee","manager","clock"].includes(actor.role) || !actor.id || !e.id) throw Error("identity");
  const fingerprint=JSON.stringify([e.kind,e.seq,e.day,e.target??null,e.amount??null,actor.id,actor.role]);
  const old=state.history.find(x=>x.id===e.id);
  if(old){if(old.fingerprint!==fingerprint)throw Error("collision");return state;}
  if(!Number.isSafeInteger(e.seq)||e.seq!==state.seq+1||!Number.isSafeInteger(e.day)||e.day<state.day)throw Error("order");
  const s=JSON.parse(JSON.stringify(state));
  const task=s.tasks.find(t=>t.id===e.target);
  switch(e.kind){
    case "tick": if(actor.role!=="clock"||e.day<=s.day)throw Error("clock");break;
    case "crisis": if(actor.role!=="clock"||!Number.isSafeInteger(e.amount)||e.amount<=0)throw Error("crisis");s.tasks.push({id:e.id,amount:e.amount,status:"open"});break;
    case "request": if(actor.role!=="employee"||!task||task.status!=="open")throw Error("request");task.status="pending";task.requester=actor.id;break;
    case "approve": if(actor.role!=="manager"||!task||task.status!=="pending"||task.requester===actor.id)throw Error("approval");task.status="approved";break;
    case "reject": if(actor.role!=="manager"||!task||task.status!=="pending"||task.requester===actor.id)throw Error("approval");task.status="rejected";break;
    case "execute": if(actor.role!=="employee"||!task||task.status!=="approved"||task.requester!==actor.id||s.cash<task.amount)throw Error("execute");task.status="executed";s.cash-=task.amount;s.outbox.push({id:e.id,company:s.company,session:s.session,kind:"accounting.request",amount:task.amount});break;
    default: throw Error("kind");
  }
  s.seq=e.seq;s.day=e.day;s.history.push({id:e.id,fingerprint});s.outbox.push({id:e.id,company:s.company,session:s.session,kind:"ai.context",event:e.kind});return s;
}
function run(){
 const initial={company:"A",session:"1",seq:0,day:0,cash:1000,tasks:[],history:[],outbox:[]};
 const actor=(role,id)=>({company:"A",session:"1",role,id});
 const clock=actor("clock","system"),employee=actor("employee","u"),manager=actor("manager","m");
 const ev=(id,kind,seq,extra={})=>({company:"A",session:"1",id,kind,seq,day:1,...extra});
 const events=[[ev("c","crisis",1,{amount:300}),clock],[ev("r","request",2,{target:"c"}),employee],[ev("a","approve",3,{target:"c"}),manager],[ev("x","execute",4,{target:"c"}),employee]];
 const states=[initial];for(const [e,a] of events)states.push(apply(states.at(-1),e,a));
 let count=0;const check=(v)=>{if(!v)throw Error("assert "+count);count++};const reject=(f)=>{let failed=false;try{f()}catch{failed=true}check(failed)};
 const end=states[4];check(end.cash===700);check(initial.cash===1000);check(end.tasks[0].status==="executed");check(end.outbox.filter(x=>x.kind==="accounting.request").length===1);check(end.outbox.filter(x=>x.kind==="ai.context").length===4);check(apply(end,...events[3])===end);
 reject(()=>apply(end,{...events[3][0],target:"other"},employee));reject(()=>apply(states[0],events[0][0],{...clock,company:"B"}));reject(()=>apply(states[0],{...events[0][0],session:"2"},clock));reject(()=>apply(states[2],events[2][0],actor("manager","u")));reject(()=>apply(states[2],events[2][0],employee));reject(()=>apply(states[2],events[3][0],employee));reject(()=>apply(end,ev("again","execute",5,{target:"c"}),employee));reject(()=>apply(states[0],ev("gap","tick",2),clock));reject(()=>apply(end,ev("past","tick",5,{day:0}),clock));reject(()=>apply(states[3],events[3][0],actor("employee","other")));reject(()=>apply({...states[3],cash:299},...events[3]));const resumed=events.slice(2).reduce((s,[e,a])=>apply(s,e,a),JSON.parse(JSON.stringify(states[2])));check(JSON.stringify(resumed)===JSON.stringify(end));const denied=apply(states[2],ev("no","reject",3,{target:"c"}),manager);check(denied.cash===1000);reject(()=>apply(denied,events[3][0],employee));return count;
}
console.log('MP05 independent assertions passed: '+run());
