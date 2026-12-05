const types=new Set(['color','dimension','number','fontFamily']);
const name=/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const varName=id=>'--'+id.replaceAll('.','-');
function literal(type,v){
 if(type==='color')return typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v.toLowerCase():null;
 if(type==='number')return typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e6?v:null;
 if(type==='dimension')return typeof v==='string'&&/^(?:0|[0-9]+(?:\.[0-9]+)?)(?:px|rem|em|%)$/.test(v)&&parseFloat(v)<=10000?v:null;
 if(type==='fontFamily')return typeof v==='string'&&v.length<=80&&/^[a-zA-Z][a-zA-Z0-9 -]*(?:, [a-zA-Z][a-zA-Z0-9 -]*)*$/.test(v)?v:null;
 return null;
}
function lum(hex){const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return a[0]*.2126+a[1]*.7152+a[2]*.0722;}
export function contrast(a,b){let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
export function evaluate(input){
 if(!input||!Array.isArray(input.tokens)||input.tokens.length<1||input.tokens.length>200)throw Error('Provide 1–200 tokens');
 const tokens=new Map(),cssNames=new Set();
 for(const t of input.tokens){if(!t||typeof t.id!=='string'||!name.test(t.id)||!types.has(t.type))throw Error('Each token needs a safe id and supported type');if(tokens.has(t.id)||cssNames.has(varName(t.id)))throw Error('Duplicate token or colliding CSS name: '+t.id);tokens.set(t.id,t);cssNames.add(varName(t.id));}
 const themes=input.themes??{default:{}};
 if(!themes||typeof themes!=='object'||Array.isArray(themes)||Object.keys(themes).length<1||Object.keys(themes).length>8)throw Error('Provide 1–8 themes');
 const checks=input.contrastChecks??[];if(!Array.isArray(checks)||checks.length>100)throw Error('At most 100 contrast checks');
 for(const c of checks)if(!c||!tokens.has(c.foreground)||!tokens.has(c.background)||tokens.get(c.foreground).type!=='color'||tokens.get(c.background).type!=='color'||!Number.isFinite(c.minimum)||c.minimum<1||c.minimum>21)throw Error('Contrast checks require two color tokens and a minimum from 1 to 21');
 let compiled=[],all=[];
 for(const theme of Object.keys(themes).sort()){
 if(!name.test(theme))throw Error('Invalid theme name');const overrides=themes[theme];if(!overrides||typeof overrides!=='object'||Array.isArray(overrides))throw Error('Theme overrides must be objects');
 for(const k of Object.keys(overrides))if(!tokens.has(k))throw Error('Unknown override: '+k);
 const values=new Map(),states=new Map(),diagnostics=[],edges=[];
 function resolve(id,path=[]){if(states.get(id)===2)return values.get(id);if(states.get(id)===1){diagnostics.push({code:'cycle',token:id,path:[...path,id],message:'Reference cycle: '+[...path,id].join(' → ')});return undefined;}
 states.set(id,1);const t=tokens.get(id);const raw=Object.hasOwn(overrides,id)?overrides[id]:t.value;let value;
 if(raw&&typeof raw==='object'&&!Array.isArray(raw)&&Object.keys(raw).length===1&&typeof raw.$ref==='string'){
 edges.push({from:id,to:raw.$ref});const dep=tokens.get(raw.$ref);
 if(!dep)diagnostics.push({code:'missing_reference',token:id,message:'Unknown reference '+raw.$ref});
 else if(dep.type!==t.type)diagnostics.push({code:'type_mismatch',token:id,message:`${t.type} cannot reference ${dep.type} token ${dep.id}`});
 else value=resolve(dep.id,[...path,id]);
 }else{value=literal(t.type,raw);if(value===null){value=undefined;diagnostics.push({code:'invalid_literal',token:id,message:'Invalid '+t.type+' literal'});}}
 states.set(id,2);values.set(id,value);return value;}
 for(const id of [...tokens.keys()].sort())resolve(id);
 const results=checks.map(c=>{const a=values.get(c.foreground),b=values.get(c.background);const ratio=a&&b?contrast(a,b):null;return {...c,ratio:ratio===null?null:Math.round(ratio*1000)/1000,passes:ratio===null?null:ratio>=c.minimum};});
 const resolved=[...tokens.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(t=>({id:t.id,type:t.type,value:values.get(t.id)??null,cssVariable:varName(t.id)}));
 const valid=diagnostics.length===0;const css=valid?`[data-theme="${theme}"] {\n`+resolved.map(t=>`  ${t.cssVariable}: ${t.value};`).join('\n')+'\n}\n':null;
 const colors=resolved.filter(t=>t.type==='color'&&t.value);const svg=valid?`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="${Math.max(80,colors.length*54+20)}" viewBox="0 0 600 ${Math.max(80,colors.length*54+20)}"><rect width="100%" height="100%" fill="#f6f7f2"/>`+colors.map((t,i)=>`<rect x="16" y="${16+i*54}" width="36" height="36" rx="6" fill="${t.value}"/><text x="66" y="${39+i*54}" fill="#24352f" font-family="sans-serif" font-size="14">${escape(t.id)} · ${t.value}</text>`).join('')+'</svg>':null;
 compiled.push({theme,valid,resolved,edges,diagnostics,contrast:results,css,svg});all.push(...diagnostics.map(d=>({...d,theme})));
 }
 return {model:'brandcompiler-v1',valid:all.length===0,tokenCount:tokens.size,themeCount:compiled.length,themes:compiled,diagnostics:all,css:all.length?null:compiled.map(t=>t.css).join('\n'),limitations:['Static token subset only; no typography measurement or browser layout validation.','Contrast ratios compare opaque solid colors only.']};
}
