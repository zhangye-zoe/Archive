import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const source=process.argv[2];
if(!source) throw Error('Usage: npm run migrate -- ../PathOmics-Literature');
const code=fs.readFileSync(path.join(source,'script.js'),'utf8');
const start=code.indexOf('const paper =');
const end=code.indexOf('const topicKeys =');
if(start<0||end<start) throw Error('Unexpected source structure; no changes made.');
const sandbox=Object.create(null);
// Only run the data-definition portion of your own, trusted legacy repository.
const topics=vm.runInNewContext(code.slice(start,end)+'\n;topics',sandbox,{timeout:5000,contextCodeGeneration:{strings:false,wasm:false}});
const records=new Map();
for(const [key,t] of Object.entries(topics)) for(const p of t.papers||[]){
  const id=p.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const n=p.note||{}; const venue=p.venue||'';
  const existing=records.get(id);
  const collection=[t.family||'Unclassified',t.title||key];
  if(existing){if(!existing.collections.some(c=>JSON.stringify(c)===JSON.stringify(collection)))existing.collections.push(collection);existing.tags=[...new Set([...existing.tags,...(p.tags||[])])];if(n.completed||n.noteFile){existing.note={...existing.note,...n};existing.status=n.completed?'Completed':existing.status;}continue;}
  records.set(id,{id,title:p.title,venue,year:Number(venue.match(/\b(?:19|20)\d{2}\b/)?.[0])||null,tags:p.tags||[],excerpt:p.excerpt||'',url:p.url||'',collections:[collection],note:n,status:n.completed?'Completed':'To read'});
}
const output=[...records.values()];
fs.mkdirSync('public/data',{recursive:true});
fs.mkdirSync('public/notes',{recursive:true});
if(fs.existsSync(path.join(source,'notes')))fs.cpSync(path.join(source,'notes'),'public/notes',{recursive:true});
fs.writeFileSync('public/data/papers.json',JSON.stringify(output,null,2));
fs.writeFileSync('public/data/legacy-topics.json',JSON.stringify(topics,null,2));
console.log(`Imported ${output.length} unique title records. Review metadata and classifications before publishing.`);
