// Mega batch 2 of 2 (owner order 2026-12-18, zero Lovable credits).
// Pure stated-rule engines for S10-09/10/11, S11 growth, S12 advanced.
// Honest gates: subscriptions/payment stay OFF, no real sale, licence,
// referral payout, SEO ranking, tournament prize or job is claimed.
const r2=(n:number)=>Math.round(n*100)/100;
const pct=(a:number,b:number)=>b>0?r2(a/b*100):null;
const clamp=(n:number)=>Math.max(0,Math.min(100,n));

export function assessDemoAndYouth(input:{demoDataIsolated:boolean;demoResettable:boolean;youth:{id:string;age:number;mastery:number}[];officialPack:{sections:string[];evidenceLinks:number;legalReviewed:boolean}}){
 const eligible=input.youth.filter(y=>y.age>=18&&y.age<=30);
 const required=["vision","evidence","pricing","security","roadmap"];
 const missingSections=required.filter(s=>!input.officialPack.sections.includes(s));
 const gaps=[...(!input.demoDataIsolated?["demo-isolation"]:[]),...(!input.demoResettable?["demo-reset"]:[]),...missingSections.map(s=>`pack:${s}`),...(input.officialPack.evidenceLinks<3?["evidence-links"]:[]),...(!input.officialPack.legalReviewed?["legal-review"]:[])];
 return {eligibleIds:eligible.map(y=>y.id),avgMastery:eligible.length?r2(eligible.reduce((s,y)=>s+y.mastery,0)/eligible.length):null,missingSections,gaps,ready:gaps.length===0};
}

export function assessGrowth(input:{freeFeatures:number;totalFeatures:number;plans:{name:string;price:number}[];paymentEnabled:boolean;legalEntity:boolean;seo:{title:boolean;description:boolean;canonical:boolean;hreflang:boolean};referrals:{id:string;selfReferral:boolean;verified:boolean}[];funnel:{visits:number;signups:number;activated:number};mobile:{tapTargetPx:number;horizontalScroll:boolean};i18n:{arKeys:number;enKeys:number};brandAssets:string[];notifications:{sent:number;opened:number}}){
 const seoChecks=Object.values(input.seo);
 const validReferrals=input.referrals.filter(r=>r.verified&&!r.selfReferral);
 const gaps=[...(input.paymentEnabled&&!input.legalEntity?["payment-without-entity"]:[]),...(!input.seo.title||!input.seo.description||!input.seo.canonical||!input.seo.hreflang?["seo-basics"]:[]),...(input.mobile.tapTargetPx<44||input.mobile.horizontalScroll?["mobile-ux"]:[]),...(input.i18n.arKeys!==input.i18n.enKeys?["i18n-parity"]:[]),...(!input.brandAssets.includes("logo")?["brand-logo"]:[])];
 return {freeSharePct:pct(input.freeFeatures,input.totalFeatures),planCount:input.plans.length,paymentEnabled:input.paymentEnabled,seoScorePct:pct(seoChecks.filter(Boolean).length,seoChecks.length),validReferralIds:validReferrals.map(r=>r.id),signupPct:pct(input.funnel.signups,input.funnel.visits),activationPct:pct(input.funnel.activated,input.funnel.signups),notificationOpenPct:pct(input.notifications.opened,input.notifications.sent),gaps};
}

export function assessCommandCenter(input:{modules:{name:string;health:number;alerts:number}[]}){
 const sorted=[...input.modules].sort((a,b)=>a.health-b.health);
 return {avgHealth:input.modules.length?r2(input.modules.reduce((s,m)=>s+m.health,0)/input.modules.length):null,weakest:sorted[0]?.name??null,totalAlerts:input.modules.reduce((s,m)=>s+m.alerts,0),criticalModules:input.modules.filter(m=>m.health<60).map(m=>m.name)};
}

export function simulateDigitalTwin(input:{cash:number;monthlyRevenue:number;monthlyCost:number;revenueShockPct:number;months:number}){
 const shockedRevenue=r2(input.monthlyRevenue*(1-input.revenueShockPct/100));
 const monthlyNet=r2(shockedRevenue-input.monthlyCost);
 const endCash=r2(input.cash+monthlyNet*input.months);
 return {shockedRevenue,monthlyNet,endCash,runwayMonths:monthlyNet<0?r2(input.cash/Math.abs(monthlyNet)):null,survives:endCash>=0};
}

export function assessTournament(input:{entrants:{id:string;score:number;minutes:number}[]}){
 const ranked=[...input.entrants].sort((a,b)=>b.score-a.score||a.minutes-b.minutes);
 return {podiumIds:ranked.slice(0,3).map(e=>e.id),winnerId:ranked[0]?.id??null,avgScore:input.entrants.length?r2(input.entrants.reduce((s,e)=>s+e.score,0)/input.entrants.length):null};
}

export function assessFreelance(input:{ratePerHour:number;billableHours:number;expenses:number;taxPct:number;clientConcentrationPct:number}){
 const gross=r2(input.ratePerHour*input.billableHours);
 const net=r2((gross-input.expenses)*(1-input.taxPct/100));
 return {gross,net,concentrationRisk:input.clientConcentrationPct>50};
}

export function assessNegotiation(input:{ourFloor:number;theirCeiling:number;ourAsk:number;theirOffer:number;walkAway:boolean}){
 const zoneLow=Math.max(input.ourFloor,input.theirOffer), zoneHigh=Math.min(input.theirCeiling,input.ourAsk);
 return {hasZone:zoneLow<=zoneHigh,zoneLow,zoneHigh,midpoint:zoneLow<=zoneHigh?r2((zoneLow+zoneHigh)/2):null,walkAway:input.walkAway};
}

export function assessAuditInvestigation(input:{entries:{id:string;amount:number;approved:boolean;weekend:boolean}[];materiality:number}){
 const flags=input.entries.filter(e=>Math.abs(e.amount)>=input.materiality&&(!e.approved||e.weekend));
 return {flaggedIds:flags.map(e=>e.id),flaggedTotal:r2(flags.reduce((s,e)=>s+Math.abs(e.amount),0)),cleanCount:input.entries.length-flags.length};
}

export function assessDecisionLab(input:{options:{name:string;upside:number;downside:number;probability:number}[]}){
 const scored=input.options.map(o=>({name:o.name,expected:r2(o.upside*o.probability-o.downside*(1-o.probability))})).sort((a,b)=>b.expected-a.expected);
 return {ranking:scored,best:scored[0]?.name??null};
}

export function assessPersonalAssistant(input:{tasks:{id:string;priority:number;minutes:number}[];availableMinutes:number;scenarioStore:{id:string;price:number;published:boolean}[];skills:{name:string;current:number;target:number;weight:number}[];contentDrafts:{id:string;reviewed:boolean;sources:number}[]}){
 const sorted=[...input.tasks].sort((a,b)=>b.priority-a.priority);
 let used=0; const planned:string[]=[];
 for(const t of sorted){ if(used+t.minutes<=input.availableMinutes){planned.push(t.id);used+=t.minutes;} }
 const totalWeight=input.skills.reduce((s,x)=>s+x.weight,0);
 const readiness=totalWeight?r2(input.skills.reduce((s,x)=>s+clamp(x.target>0?x.current/x.target*100:100)*x.weight,0)/totalWeight):null;
 const gaps=input.skills.filter(x=>x.current<x.target).map(x=>({name:x.name,gap:x.target-x.current,priority:r2((x.target-x.current)*x.weight)})).sort((a,b)=>b.priority-a.priority);
 return {plannedIds:planned,usedMinutes:used,publishedScenarios:input.scenarioStore.filter(s=>s.published).length,readinessIndex:readiness,skillGaps:gaps,publishableContentIds:input.contentDrafts.filter(d=>d.reviewed&&d.sources>=2).map(d=>d.id)};
}
