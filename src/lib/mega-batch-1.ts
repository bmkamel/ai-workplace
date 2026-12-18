// Mega batch 1 (owner order 2026-12-18: finish in two batches).
// Pure stated-rule engines for S01 platform, S02 security, S03 AI,
// S04-14/15 standards depth, S05-07, S06-01/03/05, S07-04, S08-09.
// Honest gates: nothing here proves live independence from Lovable,
// isolated production environments, a real restore, live AI providers,
// real voice calls or accredited certification; those stay named gaps.
const r2=(n:number)=>Math.round(n*100)/100;
const pct=(a:number,b:number)=>b>0?r2(a/b*100):null;

export function assessPlatform(input:{independentHost:boolean;envs:string[];backupAgeHours:number;restoreDrillPassed:boolean;healthChecks:{name:string;ok:boolean;latencyMs:number}[]}){
 const required=["development","testing","production"];
 const missingEnvs=required.filter(e=>!input.envs.includes(e));
 const failed=input.healthChecks.filter(h=>!h.ok).map(h=>h.name);
 const avgLatency=input.healthChecks.length?r2(input.healthChecks.reduce((s,h)=>s+h.latencyMs,0)/input.healthChecks.length):null;
 const gaps=[...(!input.independentHost?["independent-host"]:[]),...missingEnvs.map(e=>`env:${e}`),...(input.backupAgeHours>24?["backup-stale"]:[]),...(!input.restoreDrillPassed?["restore-drill"]:[]),...failed.map(f=>`health:${f}`)];
 return {missingEnvs,failedChecks:failed,avgLatencyMs:avgLatency,healthPct:pct(input.healthChecks.filter(h=>h.ok).length,input.healthChecks.length),gaps,ready:gaps.length===0};
}

export function assessSecurity(input:{codeObfuscated:boolean;secretsEncrypted:boolean;secretAgeDays:number;promptLeakBlocked:boolean;crossTenantAttempts:number;crossTenantBlocked:number;requestsPerMinute:number;rateLimit:number;attachments:{name:string;scanClean:boolean;sizeMb:number}[];auditEvents:{id:string;prev:string;hash:string}[]}){
 const oversized=input.attachments.filter(a=>a.sizeMb>25).map(a=>a.name);
 const unscanned=input.attachments.filter(a=>!a.scanClean).map(a=>a.name);
 let chainBrokenAt:string|null=null;
 for(let i=1;i<input.auditEvents.length;i++) if(input.auditEvents[i].prev!==input.auditEvents[i-1].hash){chainBrokenAt=input.auditEvents[i].id;break;}
 const gaps=[...(!input.codeObfuscated?["code-protection"]:[]),...(!input.secretsEncrypted?["secret-encryption"]:[]),...(input.secretAgeDays>90?["secret-rotation"]:[]),...(!input.promptLeakBlocked?["prompt-protection"]:[]),...(input.crossTenantBlocked<input.crossTenantAttempts?["tenant-isolation"]:[]),...(input.requestsPerMinute>input.rateLimit?["bulk-extraction"]:[]),...oversized.map(n=>`oversized:${n}`),...unscanned.map(n=>`unscanned:${n}`),...(chainBrokenAt?[`audit-chain:${chainBrokenAt}`]:[])];
 return {isolationPct:pct(input.crossTenantBlocked,input.crossTenantAttempts),oversized,unscanned,chainBrokenAt,gaps,ready:gaps.length===0};
}

export interface AiStep{id:string;dependsOn:string[];costCredits:number}
export function assessAiSystem(input:{providers:{name:string;healthy:boolean;costPerCall:number}[];steps:AiStep[];budgetCredits:number;userMemoryItems:number;institutionMemoryItems:number;institutionId:string;memoryInstitutionId:string;citations:{source:string;official:boolean}[];proactiveTriggers:string[];voiceLanguages:string[]}){
 const provider=input.providers.filter(p=>p.healthy).sort((a,b)=>a.costPerCall-b.costPerCall)[0]??null;
 const ids=new Set(input.steps.map(s=>s.id));
 const missingDeps=input.steps.flatMap(s=>s.dependsOn.filter(d=>!ids.has(d)).map(d=>`${s.id}->${d}`));
 const totalCost=input.steps.reduce((s,x)=>s+x.costCredits,0);
 const memoryIsolated=input.institutionId===input.memoryInstitutionId;
 const officialPct=pct(input.citations.filter(c=>c.official).length,input.citations.length);
 const gaps=[...(!provider?["no-live-provider"]:[]),...missingDeps.map(d=>`dependency:${d}`),...(totalCost>input.budgetCredits?["cost-budget"]:[]),...(!memoryIsolated?["institution-memory"]:[]),...((officialPct??0)<100?["unofficial-citation"]:[]),...(!input.voiceLanguages.includes("ar")||!input.voiceLanguages.includes("en")?["voice-languages"]:[])];
 return {selectedProvider:provider?.name??null,totalCostCredits:totalCost,missingDeps,memoryIsolated,totalMemoryItems:input.userMemoryItems+input.institutionMemoryItems,officialCitationPct:officialPct,proactiveCount:input.proactiveTriggers.length,gaps,ready:gaps.length===0};
}

export function gradeStandardsCase(input:{framework:"IPSAS"|"IFRS";cashRevenue:number;receivables:number;payables:number;depreciation:number;answers:number[];key:number[];criticalIndex:number}){
 const accrualSurplus=r2(input.cashRevenue+input.receivables-input.payables-input.depreciation);
 const correct=input.answers.filter((a,i)=>a===input.key[i]).length;
 const scorePct=pct(correct,input.key.length)??0;
 const criticalPassed=input.answers[input.criticalIndex]===input.key[input.criticalIndex];
 return {framework:input.framework,accrualSurplus,scorePct,criticalPassed,passed:scorePct>=70&&criticalPassed};
}

export function assessProactiveAssignments(input:{tasks:{id:string;dueDay:number;done:boolean;escalated:boolean}[];today:number}){
 const overdue=input.tasks.filter(t=>!t.done&&t.dueDay<input.today);
 return {overdueIds:overdue.map(t=>t.id),escalationNeededIds:overdue.filter(t=>!t.escalated).map(t=>t.id),completionPct:pct(input.tasks.filter(t=>t.done).length,input.tasks.length)};
}

export function assessEmailOps(input:{messages:{id:string;direction:"in"|"out";replied:boolean;spam:boolean}[]}){
 const legit=input.messages.filter(m=>!m.spam);
 return {inbound:legit.filter(m=>m.direction==="in").length,outbound:legit.filter(m=>m.direction==="out").length,unrepliedIds:legit.filter(m=>m.direction==="in"&&!m.replied).map(m=>m.id),spamIds:input.messages.filter(m=>m.spam).map(m=>m.id)};
}

export function assessVoiceCall(input:{telephonyProvider:boolean;consent:boolean;recordingNotice:boolean;languages:string[]}){
 const gaps=[...(!input.telephonyProvider?["telephony-provider"]:[]),...(!input.consent?["consent"]:[]),...(!input.recordingNotice?["recording-notice"]:[]),...(!input.languages.includes("ar")||!input.languages.includes("en")?["languages"]:[])];
 return {gaps,ready:gaps.length===0,liveCallClaimed:false};
}

export function assessWorkshop(input:{capacity:number;participants:{id:string;contributions:number}[];agentRoles:string[]}){
 const admitted=input.participants.slice(0,input.capacity);
 return {admittedIds:admitted.map(p=>p.id),waitlistIds:input.participants.slice(input.capacity).map(p=>p.id),silentIds:admitted.filter(p=>p.contributions===0).map(p=>p.id),avgContributions:admitted.length?r2(admitted.reduce((s,p)=>s+p.contributions,0)/admitted.length):null,agentRoles:input.agentRoles};
}

export function verifyCertificate(input:{code:string;expectedCode:string;holder:string;expiresDay:number;today:number;revoked:boolean;competencies:{name:string;score:number}[]}){
 const valid=input.code===input.expectedCode&&!input.revoked&&input.today<=input.expiresDay;
 return {valid,holder:valid?input.holder:null,expired:input.today>input.expiresDay,avgCompetency:input.competencies.length?r2(input.competencies.reduce((s,c)=>s+c.score,0)/input.competencies.length):null,weakCompetencies:input.competencies.filter(c=>c.score<60).map(c=>c.name)};
}
