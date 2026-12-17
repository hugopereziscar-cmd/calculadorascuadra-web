// Uso: node tools/merge.js nuevas.json [--keep-last]  -> añade/actualiza calculadoras en calcs.json, guarda el último "created" en sync.json y regenera out/
const fs=require('fs'),path=require('path'),cp=require('child_process');
const R=path.join(__dirname,'..');
const norm=x=>x&&x.data&&!x.n?Object.assign({id:x.id},x.data):x;
const inp=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const add=(Array.isArray(inp)?inp:[inp]).map(norm).filter(d=>d&&d.id&&d.n&&Array.isArray(d.f)&&Array.isArray(d.r));
const cur=JSON.parse(fs.readFileSync(path.join(R,'calcs.json'),'utf8')).map(norm);
const m=new Map(cur.map(d=>[d.id,d]));let n=0;for(const d of add){if(!m.has(d.id))n++;m.set(d.id,d)}
const all=[...m.values()].sort((a,b)=>a.id<b.id?-1:1);
fs.writeFileSync(path.join(R,'calcs.json'),JSON.stringify(all));
let prev=0;try{prev=JSON.parse(fs.readFileSync(path.join(R,'sync.json'),'utf8')).lastCreated||0}catch(e){}
const last=process.argv.includes('--keep-last')?prev:Math.max(0,...all.map(d=>d.created||0));
fs.writeFileSync(path.join(R,'sync.json'),JSON.stringify({lastCreated:last,total:all.length,updated:new Date().toISOString()},null,1));
console.log('nuevas',n,'total',all.length,'lastCreated',last);
cp.execSync('node gen.js https://calculadorascuadra.com',{cwd:R,stdio:'inherit'});
