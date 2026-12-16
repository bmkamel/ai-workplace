/** Embedded spreadsheet engine (original, dependency-free): grid cells, formulas
 * =SUM(A1:A4) =AVERAGE =MAX =MIN =COUNT, arithmetic + - * / %, cell refs, IF(cond,a,b).
 * Powers in-platform Excel/Sheets training; AI tutor explains/corrects beside learner. */
export type Sheet = Record<string, string>;
const col = (s:string)=>s.split("").reduce((a,c)=>a*26+(c.charCodeAt(0)-64),0);
export function rangeRefs(r:string):string[]{const[a,b]=r.split(":");const m=a.match(/([A-Z]+)(\d+)/)!,n=b.match(/([A-Z]+)(\d+)/)!;const out:string[]=[];for(let c=col(m[1]);c<=col(n[1]);c++)for(let row=+m[2];row<=+n[2];row++)out.push(String.fromCharCode(64+c)+row);return out;}
export function cellValue(sheet:Sheet,ref:string,seen=new Set<string>()):number{
  const raw=(sheet[ref]??"").trim(); if(!raw) return 0; if(!raw.startsWith("=")) return Number(raw.replace(/%$/,""))/(raw.endsWith("%")?100:1)||0;
  if(seen.has(ref)) return NaN; seen.add(ref); let e=raw.slice(1).toUpperCase();
  e=e.replace(/(SUM|AVERAGE|MAX|MIN|COUNT)\(([A-Z]+\d+:[A-Z]+\d+)\)/g,(_m,f,r)=>{const v=rangeRefs(r).map(x=>cellValue(sheet,x,new Set(seen)));return String(f==="SUM"?v.reduce((a,b)=>a+b,0):f==="AVERAGE"?v.reduce((a,b)=>a+b,0)/v.length:f==="MAX"?Math.max(...v):f==="MIN"?Math.min(...v):v.length);});
  e=e.replace(/IF\(([^,]+),([^,]+),([^)]+)\)/g,(_m,c,a,b)=>{const cond=c.replace(/([A-Z]+\d+)/g,(x:string)=>String(cellValue(sheet,x,new Set(seen))));return eval(cond)?a:b;});
  e=e.replace(/([A-Z]+\d+)/g,(x:string)=>String(cellValue(sheet,x,new Set(seen))));
  e=e.replace(/(\d+(?:\.\d+)?)%/g,"($1/100)");
  if(!/^[\d+\-*/().\s]+$/.test(e)) return NaN;
  return Function(`"use strict";return(${e})`)();
}
export type TutorFeedback={ok:boolean;ar:string;en:string;hintAr:string;hintEn:string};
export function tutorCheck(sheet:Sheet,ref:string,expected:number,formulaPattern:string):TutorFeedback{
  const v=cellValue(sheet,ref), raw=(sheet[ref]??"").toUpperCase();
  const valueOk=Math.abs(v-expected)<0.01, formulaOk=raw.startsWith("=")&&raw.includes(formulaPattern.toUpperCase());
  if(valueOk&&formulaOk) return {ok:true,ar:"ممتاز، صح وبصيغة سليمة. كمل للخطوة اللي بعدها.",en:"Excellent — correct value and formula. Next step.",hintAr:"",hintEn:""};
  if(valueOk) return {ok:false,ar:"النتيجة صح لكن كتبتها رقم ثابت. في الشغل الحقيقي لازم صيغة عشان تتحدث لو البيانات اتغيرت.",en:"Value is right but typed as a constant. Use a formula so it updates.",hintAr:`استخدم ${formulaPattern}`,hintEn:`Use ${formulaPattern}`};
  return {ok:false,ar:"قريب، بس النتيجة مش مظبوطة. راجع النطاق والمراجع خطوة خطوة.",en:"Close, but the result is off. Check range and references step by step.",hintAr:`جرّب ${formulaPattern} على النطاق الصح`,hintEn:`Try ${formulaPattern} on the correct range`};
}
