// Uso: node tools/check.js entrada.json salida.json
// Valida calculadoras nuevas con el mismo motor que la web (build + 3 pruebas) y descarta repetidas.
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const h=fs.readFileSync(path.join(R,'src/index.html'),'utf8');
const seg=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i);if(i<0||j<0)throw Error('seg '+a);return h.slice(i,j)};
const code=`const document={querySelector(){return null},body:{dataset:{}}};const localStorage=null;\n${seg('const $=s=>','const BASE=[').replace(/let P=PAISES\.find[^\n]*\n/,'let P=PAISES[0];\n')}\n${seg('const BASE=[','let C=BASE.slice();')}\n${seg('const FN=','function cleanSeo(')}\n${seg('function cleanSeo(','/* ---------- datos')}\nreturn {BASE,TEMAS,build,test,norm:typeof norm!=='undefined'?norm:null};`;
const X=new Function(code)();
const norm=X.norm||(s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''));
const STOP=new Set('calculadora calcular calcula de la el los las en y para un una del por cuanto cuánto al tu mi que con o a se lo su como cómo online gratis'.split(' '));
const toks=s=>new Set(norm(String(s)).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w)).map(w=>w.replace(/(es|s)$/,'')));
const sim=(n,x)=>{const a=toks(n),b=toks(x);if(!a.size||!b.size)return false;let i=0;a.forEach(w=>{if(b.has(w))i++});return i/Math.min(a.size,b.size)>=0.75||i/(a.size+b.size-i)>=0.5};
const rd=f=>{try{const v=JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));return Array.isArray(v)?v.map(x=>x&&x.data&&!x.n?Object.assign({id:x.id},x.data):x):[]}catch(e){return []}};
const ex=X.BASE.concat(rd('gen.json'),rd('calcs.json'));
const names=ex.map(c=>c.n).filter(Boolean),ids=new Set(ex.map(c=>c.id));
const inp=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const ok=[],rep=[];let t=Date.now();
for(const d of inp){try{
  const c=X.build(d);
  const dp=names.find(x=>sim(c.n,x))||(c.seo&&c.seo.kw&&names.find(x=>sim(c.seo.kw,x)));if(dp)throw Error('repetida: se parece a «'+dp+'»');
  if(ids.has(c.id))c.id=c.id+'-'+(t).toString(36).slice(-4);
  const r=X.test(c);if(!r.ok)throw Error(r.out.join(' · '));
  if(!c.seo||!c.seo.title||!c.seo.desc||!c.seo.intro)throw Error('falta SEO');
  const base=Object.fromEntries(c.f.map(x=>[x[0],x[2]]));
  const doc={id:c.id,t:c.t,n:c.n,d:c.d,h:c.h,f:c.src.f,r:c.src.r,seo:c.seo,created:t++};
  ok.push(doc);names.push(c.n);ids.add(c.id);rep.push('OK '+c.id+' → '+c.c(base).r.map(([l,v])=>l+': '+v).join('; '));
}catch(e){rep.push('DESCARTADA '+(d&&d.id||'?')+': '+e.message)}}
fs.writeFileSync(process.argv[3],JSON.stringify(ok,null,1));console.log(rep.join('\n'));console.log('válidas',ok.length,'de',inp.length);
