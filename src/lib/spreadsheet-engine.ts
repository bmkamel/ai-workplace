/** Embedded spreadsheet engine (original, dependency-free): grid cells, formulas
 * =SUM(A1:A4) =AVERAGE =MAX =MIN =COUNT, arithmetic + - * / %, cell refs, IF(cond,a,b),
 * =SUMIFS(sum,critRange,">90") =SUMIF =COUNTIFS, =XLOOKUP(key,keys,values), =VLOOKUP(key,range,col).
 * Powers in-platform Excel/Sheets training; AI tutor explains/corrects beside learner. */
export type Sheet = Record<string, string>;
const col = (s:string)=>s.split("").reduce((a,c)=>a*26+(c.charCodeAt(0)-64),0);
export function rangeRefs(r:string):string[]{const[a,b]=r.split(":");const m=a.match(/([A-Z]+)(\d+)/)!,n=b.match(/([A-Z]+)(\d+)/)!;const out:string[]=[];for(let c=col(m[1]);c<=col(n[1]);c++)for(let row=+m[2];row<=+n[2];row++)out.push(String.fromCharCode(64+c)+row);return out;}
export function cellValue(sheet:Sheet,ref:string,seen=new Set<string>()):number{
  const raw=(sheet[ref]??"").trim(); if(!raw) return 0; if(!raw.startsWith("=")) return Number(raw.replace(/%$/,""))/(raw.endsWith("%")?100:1)||0;
  if(seen.has(ref)) return NaN; seen.add(ref); let e=raw.slice(1).toUpperCase();
  const critOk=(cell:string,crit:string):boolean=>{const c=crit.trim().replace(/^"|"$/g,"");const m=c.match(/^(>=|<=|<>|>|<|=)(.+)$/);
    if(m&&!Number.isNaN(Number(m[2]))){const v=cellValue(sheet,cell,new Set(seen)),n=Number(m[2]);
      return m[1]===">"?v>n:m[1]==="<"?v<n:m[1]===">="?v>=n:m[1]==="<="?v<=n:m[1]==="<>"?v!==n:v===n;}
    const rawCell=(sheet[cell]??"").trim().toUpperCase();
    return rawCell===c||(!Number.isNaN(Number(c))&&cellValue(sheet,cell,new Set(seen))===Number(c));};
  e=e.replace(/SUMIFS\(([A-Z]+\d+:[A-Z]+\d+),([A-Z]+\d+:[A-Z]+\d+),("[^"]*"|[^)]+)\)/g,(_m,sumR,critR,crit)=>{
    const s=rangeRefs(sumR),c=rangeRefs(critR);
    return String(s.reduce((a,cell,i)=>a+(c[i]&&critOk(c[i],crit)?cellValue(sheet,cell,new Set(seen)):0),0));});
  e=e.replace(/SUMIF\(([A-Z]+\d+:[A-Z]+\d+),("[^"]*"|[^,]+),([A-Z]+\d+:[A-Z]+\d+)\)/g,(_m,critR,crit,sumR)=>{
    const s=rangeRefs(sumR),c=rangeRefs(critR);
    return String(s.reduce((a,cell,i)=>a+(c[i]&&critOk(c[i],crit)?cellValue(sheet,cell,new Set(seen)):0),0));});
  e=e.replace(/COUNTIFS\(([A-Z]+\d+:[A-Z]+\d+),("[^"]*"|[^)]+)\)/g,(_m,critR,crit)=>
    String(rangeRefs(critR).filter(cell=>critOk(cell,crit)).length));
  const lookupKey=(arg:string):string=>arg.trim().startsWith('"')?arg.trim().replace(/^"|"$/g,"")
    :(sheet[arg.trim()]??"").trim().toUpperCase();
  e=e.replace(/XLOOKUP\(("[^"]*"|[A-Z]+\d+),([A-Z]+\d+:[A-Z]+\d+),([A-Z]+\d+:[A-Z]+\d+)\)/g,(_m,key,keysR,valsR)=>{
    const keyVal=lookupKey(key),keys=rangeRefs(keysR),vals=rangeRefs(valsR);
    const i=keys.findIndex(cell=>(sheet[cell]??"").trim().toUpperCase()===keyVal);
    return String(i>=0&&vals[i]?cellValue(sheet,vals[i],new Set(seen)):NaN);});
  e=e.replace(/VLOOKUP\(("[^"]*"|[A-Z]+\d+),([A-Z]+\d+):([A-Z]+\d+),(\d+)\)/g,(_m,key,a,b,colIdx)=>{
    const keyVal=lookupKey(key),ma=a.match(/([A-Z]+)(\d+)/)!,mb=b.match(/([A-Z]+)(\d+)/)!;
    for(let row=+ma[2];row<=+mb[2];row++){
      if((sheet[ma[1]+row]??"").trim().toUpperCase()===keyVal)
        return String(cellValue(sheet,String.fromCharCode(ma[1].charCodeAt(0)+Number(colIdx)-1)+row,new Set(seen)));}
    return String(NaN);});
  e=e.replace(/(SUM|AVERAGE|MAX|MIN|COUNT)\(([A-Z]+\d+:[A-Z]+\d+)\)/g,(_m,f,r)=>{const v=rangeRefs(r).map(x=>cellValue(sheet,x,new Set(seen)));return String(f==="SUM"?v.reduce((a,b)=>a+b,0):f==="AVERAGE"?v.reduce((a,b)=>a+b,0)/v.length:f==="MAX"?Math.max(...v):f==="MIN"?Math.min(...v):v.length);});
  e=e.replace(/IF\(([^,]+),([^,]+),([^)]+)\)/g,(_m,c,a,b)=>{
    const cond=c.replace(/([A-Z]+\d+)/g,(x:string)=>String(cellValue(sheet,x,new Set(seen))));
    const m=cond.trim().match(/^([\d+\-*/().\s%]+?)(>=|<=|<>|>|<|=)([\d+\-*/().\s%]+)$/);
    if(!m) return "NaN";
    const l=safeArithmetic(m[1]),r=safeArithmetic(m[3]);
    const ok=m[2]===">"?l>r:m[2]==="<"?l<r:m[2]===">="?l>=r:m[2]==="<="?l<=r:m[2]==="<>"?l!==r:l===r;
    return ok?a:b;});
  e=e.replace(/([A-Z]+\d+)/g,(x:string)=>String(cellValue(sheet,x,new Set(seen))));
  return safeArithmetic(e);
}

/** Safe arithmetic evaluator: numbers, + - * / %, parentheses, unary minus.
 * No dynamic code execution — learner formulas can never execute code. */
export function safeArithmetic(expr:string):number{
  const src=expr.replace(/(\d+(?:\.\d+)?)%/g,"($1/100)");
  if(!/^[\d+\-*/().\s]+$/.test(src)) return NaN;
  let i=0;
  const peek=()=>src[i];
  const skip=()=>{while(src[i]===" ")i++;};
  function parseExpr():number{let v=parseTerm();for(;;){skip();if(peek()==="+"){i++;v+=parseTerm();}else if(peek()==="-"){i++;v-=parseTerm();}else return v;}}
  function parseTerm():number{let v=parseFactor();for(;;){skip();if(peek()==="*"){i++;v*=parseFactor();}else if(peek()==="/"){i++;v/=parseFactor();}else return v;}}
  function parseFactor():number{skip();if(peek()==="-"){i++;return -parseFactor();}if(peek()==="+"){i++;return parseFactor();}
    if(peek()==="("){i++;const v=parseExpr();skip();if(peek()!==")")return NaN;i++;return v;}
    const m=src.slice(i).match(/^\d+(?:\.\d+)?/);if(!m)return NaN;i+=m[0].length;return Number(m[0]);}
  const v=parseExpr();skip();return i===src.length?v:NaN;
}
export type TutorFeedback={ok:boolean;ar:string;en:string;hintAr:string;hintEn:string};
export function tutorCheck(sheet:Sheet,ref:string,expected:number,formulaPattern:string):TutorFeedback{
  const v=cellValue(sheet,ref), raw=(sheet[ref]??"").toUpperCase();
  const valueOk=Math.abs(v-expected)<0.01, formulaOk=raw.startsWith("=")&&raw.includes(formulaPattern.toUpperCase());
  if(valueOk&&formulaOk) return {ok:true,ar:"أحسنت، الإجابة صحيحة وبصيغة سليمة. تابع إلى الخطوة التالية.",en:"Excellent — correct value and formula. Next step.",hintAr:"",hintEn:""};
  if(valueOk) return {ok:false,ar:"النتيجة صحيحة، لكنها مدخلة كقيمة ثابتة. في العمل الفعلي يجب استخدام صيغة لكي تتحدث النتيجة عند تغيّر البيانات.",en:"Value is right but typed as a constant. Use a formula so it updates.",hintAr:`استخدم ${formulaPattern}`,hintEn:`Use ${formulaPattern}`};
  return {ok:false,ar:"الإجابة قريبة، لكن النتيجة غير صحيحة. راجع النطاق والمراجع خطوة بخطوة.",en:"Close, but the result is off. Check range and references step by step.",hintAr:`استخدم ${formulaPattern} على النطاق الصحيح`,hintEn:`Try ${formulaPattern} on the correct range`};
}
