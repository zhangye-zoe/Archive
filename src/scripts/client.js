import { breastAtlas, bindAtlas } from './breast-atlas.js';
import { cancerAtlas, bindCancerAtlas } from './cancer-atlas.js';
const app=document.querySelector('#app'),base=app.dataset.base.replace(/\/$/,'');
const modules={literature:['Literature','Papers, reading notes and research collections',['Computational Pathology','Computational Biology','Spatial Biology','Cancer Biology']],cancer:['Cancer Biology','Anatomy, pathology, molecular markers and spatial omics',['Cancer Fundamentals','Breast Cancer','Lung Cancer','Colorectal Cancer','Gastric Cancer','Liver Cancer','Kidney Cancer','Brain Tumors','Prostate Cancer','Pancreatic Cancer','Tumor Microenvironment','Molecular Mechanisms','Diagnostic Pathology']],knowledge:['Knowledge','Scientific foundations',['Cell Biology','Molecular Biology','Genetics','Immunology','Histology','Biotechnology','Mathematics','Statistics','Artificial Intelligence']],lexicon:['Lexicon','Scientific vocabulary and academic English',['Histopathology','Cancer Biology','Cell Biology','Molecular Biology','Immunology','Computational Biology','Statistics','AI','Academic English']],research:['Research','Scientific questions and ideas',['Research Ideas','Methodology','Experimental Design','Reading Synthesis','Open Questions']],insights:['Insights','Academic experience and knowledge sharing',['Academic Writing','Scientific Visualization','Peer Review','Academic Presentations','Learning & Productivity']],toolkit:['Toolkit','Technical notes and reusable workflows',['Python','R','PyTorch','Bioinformatics','Pathology Tools','Linux & HPC','Git','LaTeX']],gallery:['Gallery','Science and art',['Scientific Figures','Data Visualization','Photography','Calligraphy']],life:['Life','Everyday discoveries',['Cooking','Books','Travel','Moments']],collections:['Collections','Useful resources',['Databases','Public Datasets','Courses','Textbooks','Research Groups','Open Source','Fellowships']]};
const primary=['literature','cancer','lexicon','insights','life','toolkit'];
const alias={research:'knowledge',collections:'knowledge',gallery:'insights'};
const canonical=k=>alias[k]||k;
modules.knowledge[1]='Scientific foundations, research ideas and curated resources';
modules.insights[1]='Academic notes, scientific figures and reflections';
modules.life[1]='Everyday moments, photography, reading and creative pursuits';
modules.life[2]=['Moments','Cooking','Photography','Calligraphy','Books','Travel'];
for(const [a,b] of Object.entries(alias))modules[b][2]=[...new Set([...modules[b][2],...modules[a][2]])];
const icon=(name)=>'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="'+({folder:'M3 7h7l2 2h9v11H3z',file:'M6 3h8l4 4v14H6z M14 3v5h5 M9 12h6 M9 16h6',literature:'M3 5h8v15H3z M13 5h8v15h-8z',cancer:'M12 3v18 M3 12h18 M5 5l14 14 M19 5 5 19',knowledge:'M9 18h6 M10 21h4 M8 15a6 6 0 1 1 8 0l-1 3h-6z',lexicon:'M4 4h14v16H4z M8 8h6 M8 12h6',insights:'M4 4v16h16 M7 15l4-5 4 2 5-7',life:'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',toolkit:'M4 7h16v13H4z M8 7V4h8v3 M4 12h16'}[name]||'M3 7h7l2 2h9v11H3z')+'"/></svg>';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL=s=>{try{const u=new URL(s,location.href);return ['http:','https:'].includes(u.protocol)?esc(u.href):'#'}catch{return '#'}};
let papers=[],entries=[],filter=()=>true,filterName='All Papers',selected='',loadError='';
const nav=document.querySelector('#nav');nav.innerHTML=[['home','Home'],...primary.map(k=>[k,modules[k][0]])].map(([k,t])=>`<a href="#${k}">${t}</a>`).join('');
const theme=document.querySelector('#theme');function setTheme(t){document.documentElement.dataset.theme=t;theme.textContent=t==='dark'?'☀ Day':'☾ Night';localStorage.setItem('archive-theme',t)}setTheme(localStorage.getItem('archive-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));theme.onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
function home(){app.innerHTML='<section class="home-hero"><div class="intro"><div class="intro-main"><div class="eyebrow">Science · Curiosity · Life</div><h1>Archive</h1><p class="lead">An evolving collection of knowledge, thoughts, and discoveries.</p><p>Research notes on computational pathology, cancer biology, and spatial omics, with reflections on scientific practice.</p></div><div class="intro-footer"><div class="hero-links"><a class="primary-link" href="#literature">Explore literature ↗</a><a href="#cancer">Cancer Biology →</a></div><span class="research-motto">Science advances, day by day.</span></div></div><aside class="profile archive-profile" aria-label="About Ye Zhang"><div class="profile-main"><div class="profile-kicker">About me</div><div class="profile-identity"><img src="https://zhangye-zoe.com/images/profile.png" alt="Ye Zhang" width="76" height="76"><div class="profile-nameblock"><h2><span class="profile-name">Ye Zhang</span><span class="profile-name-cn" lang="zh-Hans">张野</span></h2><p class="profile-role">Postdoctoral Fellow · CUHK</p></div></div><p class="profile-focus">Computational Pathology <span aria-hidden="true">·</span> Computational Biology <span aria-hidden="true">·</span> AI for Science</p><div class="profile-links"><a href="https://zhangye-zoe.com/">Homepage ↗</a><a href="https://github.com/zhangye-zoe">GitHub ↗</a></div></div><div class="stats" aria-label="Archive statistics"><span><strong>'+papers.length+'</strong>Papers</span><span><strong>'+entries.length+'</strong>Notes</span><span><strong>'+primary.length+'</strong>Sections</span></div></aside></section><div class="section-head"><h2>Explore the Archive</h2><span class="muted">A living knowledge library</span></div><div class="grid home-grid">'+primary.map(k=>'<a class="card home-card" href="#'+k+'"><span class="module-icon">'+icon(k)+'</span><div><h3>'+modules[k][0]+'</h3><p>'+modules[k][1]+'</p></div><span class="go">→</span></a>').join('')+'</div><div class="section-head"><h2>Recent notes</h2><a href="#timeline">View all updates →</a></div><div class="pane feed">'+recentNotes.slice(0,5).map(e=>'<a class="feed-row" href="#'+canonical(e.module)+'"><span><strong>'+esc(e.title)+'</strong><small>'+esc(e.category)+' · '+esc(e.summary)+'</small></span><time>'+esc(e.updatedAt||e.date)+'</time></a>').join('')+'</div>'}
function tags(x){return (x.tags||[]).length?'<div class="entry-tags">'+x.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>':''}
function card(x){return '<article class="card entry-card"><div class="entry-meta"><span>'+esc(x.category)+'</span><time>'+esc(x.date)+'</time></div><h3>'+esc(x.title)+'</h3><p>'+esc(x.summary)+'</p><details><summary>Read note</summary><div class="entry-body">'+esc(x.body)+'</div>'+(x.refs?.length?'<h4>References</h4><div class="refs">'+x.refs.map(r=>'<a href="'+safeURL(r.url)+'" target="_blank" rel="noopener">'+esc(r.label)+' ↗</a>').join('')+'</div>':'')+'</details>'+tags(x)+'</article>'}
function lexicon(){const list=entries.filter(e=>e.module==='lexicon'),orgs=[...new Set(['General','Breast','Lung','Colorectal','Gastric','Liver','Kidney','Brain','Prostate','Pancreatic',...list.map(e=>e.organ).filter(Boolean)])];app.innerHTML='<div class="eyebrow">Archive / Lexicon</div><h1>Lexicon</h1><p class="muted">English–Chinese vocabulary · Organ and topic index</p><div class="toolbar"><input id="lex-q" aria-label="Search vocabulary" placeholder="Search English or Chinese…"><select id="lex-topic" aria-label="Topic"><option value="">All topics</option>'+[...new Set(list.map(e=>e.category))].map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></div><div class="lex-layout"><aside class="pane lex-orgs"><div class="panel-label">ORGAN INDEX</div>'+['',...orgs].map(o=>'<button data-organ="'+esc(o)+'" class="'+(!o?'active':'')+'">'+icon('folder')+'<span>'+esc(o||'All organs')+'</span><small>'+list.filter(e=>!o||(e.organ||'General')===o).length+'</small></button>').join('')+'</aside><section id="lex-results"></section></div>';let organ='';function render(){let q=document.querySelector('#lex-q').value.toLowerCase(),t=document.querySelector('#lex-topic').value;let found=list.filter(e=>(!organ||(e.organ||'General')===organ)&&(!t||e.category===t)&&JSON.stringify(e).toLowerCase().includes(q));document.querySelector('#lex-results').innerHTML=found.length?found.map(e=>'<article class="pane vocab"><div class="entry-meta"><span>'+esc(e.organ||'General')+' / '+esc(e.category)+'</span><time>'+esc(e.date)+'</time></div><h3>'+esc(e.title)+'</h3><table><thead><tr><th>English</th><th>中文</th></tr></thead><tbody>'+e.body.split('\n').filter(l=>l.trim()).map(l=>{let [a,...b]=l.split(' — ');return '<tr><td>'+esc(a)+'</td><td>'+esc(b.join(' — '))+'</td></tr>'}).join('')+'</tbody></table>'+tags(e)+'</article>').join(''):'<div class="pane empty">No terms in this selection yet.</div>'}document.querySelectorAll('[data-organ]').forEach(b=>b.onclick=()=>{organ=b.dataset.organ;document.querySelectorAll('[data-organ]').forEach(x=>x.classList.toggle('active',x===b));render()});document.querySelector('#lex-q').oninput=render;document.querySelector('#lex-topic').onchange=render;render()}
function route(){let page=canonical(location.hash.slice(1)||'home');if(!modules[page]&&!['home','timeline'].includes(page))page='home';nav.querySelectorAll('a').forEach(a=>{let active=a.hash==='#'+page;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(page==='literature')return library();if(page==='home')return home();if(page==='lexicon')return lexicon();if(page==='cancer'){const notes=entries.filter(e=>canonical(e.module)==='cancer').slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));app.innerHTML='<div class="eyebrow">Archive / Cancer Biology</div><h1>Cancer Biology</h1><p class="muted">Anatomy, pathology, molecular markers and spatial omics · 癌症生物学知识库</p>'+cancerAtlas(breastAtlas,notes,card);bindCancerAtlas(breastAtlas,bindAtlas,notes,card);return}const m=modules[page];app.innerHTML='<div class="eyebrow">Archive / '+esc(m?.[0]||'Timeline')+'</div><h1>'+esc(m?.[0]||'Timeline')+'</h1><p class="muted">'+esc(m?.[1]||'Updates across the Archive')+'</p>'+''+'<div class="section-head"><h2>'+(page==='life'?'Journal entries':'Entries')+'</h2></div><div class="toolbar"><input id="entry-search" aria-label="Search entries" placeholder="Search entries…"><select id="entry-cat" aria-label="Category"><option value="">All categories</option>'+(m?.[2]||[]).map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div><div id="entries" class="entry-grid"></div>';function render(){let q=document.querySelector('#entry-search').value.toLowerCase(),c=document.querySelector('#entry-cat').value;let e=(page==='timeline'?recentNotes:entries).filter(x=>(page==='timeline'||canonical(x.module)===page)&&(!c||x.category===c)&&JSON.stringify(x).toLowerCase().includes(q)).sort((a,b)=>String(b.updatedAt||b.date).localeCompare(String(a.updatedAt||a.date)));document.querySelector('#entries').innerHTML=e.length?e.map(card).join(''):'<div class="pane muted">'+(page==='life'?'A little space for everyday life. No journal entries yet.':'No published entries yet.')+'</div>'}document.querySelector('#entry-search').oninput=render;document.querySelector('#entry-cat').onchange=render;render();}
function library(){filter=()=>true;filterName='All Papers';selected='';app.innerHTML=`<div class="eyebrow">Archive / Library</div><h1>Literature</h1><p class="muted">Browse by publication, research field, topic and reading status.</p><div class="toolbar"><input id="q" placeholder="Search title, tags, venue, notes…"><select id="year"><option value="">All years</option>${[...new Set(papers.map(p=>p.year).filter(Boolean))].sort((a,b)=>b-a).map(y=>`<option>${y}</option>`).join('')}</select><select id="status" aria-label="Reading status"><option value="">All reading statuses</option><option value="To read">Unread</option><option value="Reading">Reading</option><option value="Completed">Read</option></select><select id="sort"><option value="year">Newest first</option><option value="title">Title A–Z</option></select></div><div class="library"><aside class="pane tree" id="tree"><div class="panel-label">LIBRARY COLLECTIONS</div></aside><section class="pane paper-list"><div id="count" class="list-count"></div><div class="paper-head"><span>Title / Status</span><span>Publication</span><span>Year</span></div><div id="rows"></div></section><aside class="pane detail" id="detail"></aside></div>`;
const tree=document.querySelector('#tree');
function folder(label,test,parent=tree){
  const b=document.createElement('button');
  b.className='tree-leaf';
  b.innerHTML=icon('file')+'<span>'+esc(label)+'</span><small>'+papers.filter(test).length+'</small>';
  b.title=label;
  b.setAttribute('aria-pressed',String(label==='All Papers'));
  if(label==='All Papers')b.classList.add('active','tree-all');
  b.onclick=()=>{
    filter=test;
    const path=[];let p=parent;
    while(p!==tree){if(p.dataset.label)path.unshift(p.dataset.label);p=p.parentElement}
    filterName=[...path,label].join(' / ');
    tree.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});
    render()
  };
  parent.append(b);return b
}
function group(label,parent=tree){
  const d=document.createElement('details'),s=document.createElement('summary');
  d.dataset.label=label;
  d.className='tree-group '+(parent===tree?'tree-root':parent.classList.contains('tree-root')?'tree-branch':'tree-subbranch');
  s.innerHTML=icon('folder')+'<span>'+esc(label)+'</span>';
  d.append(s);parent.append(d);return d
}
folder('All Papers',()=>true);
let pubs=group('1. Publications');pubs.open=true;let venues=[...new Set(papers.map(p=>p.venue.replace(/\s+\b(?:19|20)\d{2}\b.*$/,'')))].sort();let nature=group('1.1 Nature Portfolio',pubs);folder('All Nature Portfolio',p=>/^Nature\b/.test(p.venue),nature);let conf=group('1.2 CS Conference',pubs),other=group('1.3 Others',pubs);
const majorConferences=[['Machine Learning',[['NeurIPS',/\b(?:NeurIPS|NIPS)\b|Neural Information Processing Systems/i],['ICML',/\bICML\b|International Conference on Machine Learning/i],['ICLR',/\bICLR\b|International Conference on Learning Representations/i]]],['Computer Vision',[['CVPR',/\bCVPR\b|Computer Vision and Pattern Recognition/i],['ICCV',/\bICCV\b|International Conference on Computer Vision/i],['ECCV',/\bECCV\b|European Conference on Computer Vision/i]]]];
const isMajor=v=>majorConferences.some(([,list])=>list.some(([,test])=>test.test(v)));
conf.open=true;
for(const [index,[label,list]] of majorConferences.entries()){
  const section=group('1.2.'+(index+1)+' '+label,conf);section.open=true;
  for(const [name,test] of list)folder(name,p=>test.test(p.venue||''),section);
}
for(let v of venues){if(isMajor(v))continue;let g=/^Nature\b/.test(v)?nature:/\b(?:AAAI|MICCAI|MIDL|ICME)\b|ACM MM/i.test(v)?conf:other;folder(v,p=>p.venue.replace(/\s+\b(?:19|20)\d{2}\b.*$/,'')===v,g)}
const researchTaxonomy=[
  [
    "Computational Pathology",
    [
      "Cellular Morphology & Segmentation",
      "Histopathological Image Analysis",
      "Pathology Foundation Models",
      "Multimodal Learning & Visual Reasoning",
      "Virtual Staining & Image Generation",
      "Clinical Prediction & Prognosis",
      "Pathology–Omics Integration"
    ]
  ],
  [
    "Computational Biology",
    [
      "Single-cell Transcriptomics",
      "Single-cell Multi-omics",
      "Cellular Dynamics & Trajectory Inference",
      "Gene Regulatory Networks",
      "Single-cell Foundation Models",
      "Perturbation Prediction & Causal Inference",
      "Single-cell Agents"
    ]
  ],
  [
    "Spatial Biology",
    [
      "Spatial Transcriptomics",
      "Spatial Proteomics",
      "Spatial Multi-omics",
      "Histology–Omics Integration",
      "Spatial Niches & Cell–Cell Communication",
      "Spatial Foundation Models",
      "Spatial Dynamics",
      "3D Spatial Biology"
    ]
  ],
  [
    "Cancer Biology",
    [
      "Tumor Heterogeneity",
      "Tumor Microenvironment",
      "Cancer Immunology",
      "Cancer Development & Progression",
      "Precision Oncology"
    ]
  ]
];
let f=group('2. Research Collections');f.open=true;
for(const [index,[family,topics]] of researchTaxonomy.entries()){
  const number='2.'+(index+1),g=group(number+' '+family,f);
  folder('All '+family,p=>p.collections.some(c=>c[0]===family),g);
  for(const [topicIndex,topic] of topics.entries())folder(number+'.'+(topicIndex+1)+' '+topic,p=>p.collections.some(c=>c[0]===family&&c[1]===topic),g);
  // Include future subtopics without requiring edits to the navigation code.
  const extra=[...new Set(papers.flatMap(p=>p.collections.filter(c=>c[0]===family).map(c=>c[1])))].filter(t=>!topics.includes(t)).sort();
  for(const [i,topic] of extra.entries())folder(number+'.'+(topics.length+i+1)+' '+topic,p=>p.collections.some(c=>c[0]===family&&c[1]===topic),g);
}

function readingState(p){
  const status=p.status==='Completed'?'Completed':p.status==='Reading'?'Reading':'To read';
  return {status,label:status==='Completed'?'Read':status==='Reading'?'Reading':'Unread',style:status==='Completed'?'read':status==='Reading'?'reading':'unread'}
}
function statusTag(p){
  const s=readingState(p);
  return '<span class="reading-status '+s.style+'"><span class="status-dot" aria-hidden="true"></span>'+s.label+'</span>'
}
function paperNote(p){
  const fields=[['question','Research question'],['method','Method'],['value','Significance'],['caution','Limitations']];
  const content=fields.filter(([k])=>p.note?.[k]).map(([k,t])=>'<div class="note-field"><h4>'+t+'</h4><p>'+esc(p.note[k])+'</p></div>').join('');
  const read=readingState(p).status==='Completed';
  const pdf=p.note?.noteFile?'<a class="note-link" href="'+safeURL(base+'/'+p.note.noteFile)+'" target="_blank" rel="noopener">'+icon('file')+' Open PDF note ↗</a>':'';
  if(!read&&!content&&!pdf)return '';
  return '<section class="paper-note '+(read?'completed-note':'research-summary')+'"><div class="note-heading">'+icon(read?'literature':'file')+'<h4>'+(read?'Reading note':'Research summary')+'</h4></div>'+(read&&p.note?.completedDate?'<div class="note-date">Read on '+esc(p.note.completedDate)+'</div>':'')+pdf+content+(!content&&!pdf?'<p class="muted">No reading note has been added yet.</p>':'')+'</section>'
}
function render(){
  const q=document.querySelector('#q').value.toLowerCase(),y=document.querySelector('#year').value,s=document.querySelector('#status').value;
  const results=papers.filter(p=>filter(p)&&(!y||String(p.year)===y)&&(!s||readingState(p).status===s)&&JSON.stringify(p).toLowerCase().includes(q));
  results.sort((a,b)=>document.querySelector('#sort').value==='title'?a.title.localeCompare(b.title):(b.year||0)-(a.year||0));
  if(!results.some(p=>p.id===selected))selected=results[0]?.id||'';
  const count=document.querySelector('#count');
  count.innerHTML='<div class="library-breadcrumb">'+filterName.split(' / ').map(x=>'<span>'+esc(x)+'</span>').join('<span class="crumb-separator" aria-hidden="true">/</span>')+'</div><small>'+results.length+' '+(results.length===1?'paper':'papers')+'</small>';
  document.querySelector('#rows').innerHTML=results.length?results.map(p=>
    '<div class="paper '+(p.id===selected?'active':'')+'" role="button" tabindex="0" aria-pressed="'+(p.id===selected)+'" data-id="'+esc(p.id)+'"><div class="paper-title">'+icon('file')+'<div><b>'+esc(p.title)+'</b><div class="paper-meta">'+statusTag(p)+(readingState(p).status==='Completed'&&p.note?.noteFile?'<span class="note-indicator">'+icon('literature')+' Note</span>':'')+'</div></div></div><span>'+esc(p.venue)+'</span><span>'+esc(p.year)+'</span></div>'
  ).join(''):'<div class="empty">'+esc(loadError||'No matching papers in this collection yet.')+'</div>';
  document.querySelectorAll('.paper').forEach(el=>{
    el.onclick=()=>{selected=el.dataset.id;render()};
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick();[...document.querySelectorAll('.paper')].find(x=>x.dataset.id===selected)?.focus()}}
  });
  const p=results.find(p=>p.id===selected);
  document.querySelector('#detail').innerHTML=p?'<div class="eyebrow">Paper details</div><h3>'+esc(p.title)+'</h3><div class="detail-meta"><span>'+esc(p.venue)+'</span>'+statusTag(p)+'</div><p>'+esc(p.excerpt)+'</p><p><a class="original-paper" href="'+safeURL(p.url)+'" target="_blank" rel="noopener">Original paper ↗</a></p>'+paperNote(p)+'<div class="paper-tags"><div class="panel-label">TAGS</div>'+(p.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div><h4>Collections</h4>'+p.collections.map(c=>'<div class="muted">'+c.map(esc).join(' / ')+'</div>').join(''):'<p class="muted">Select a paper to view its details.</p>';
}
for(const id of ['q','year','status','sort'])document.querySelector('#'+id).addEventListener(id==='q'?'input':'change',render);
render()}
window.addEventListener('hashchange',route);
let recentNotes=[];
try {
  const data=JSON.parse(document.getElementById('archive-data').textContent);
  if(!Array.isArray(data.papers)||!Array.isArray(data.entries))throw Error('Invalid archive data');
  papers=data.papers;entries=data.entries;recentNotes=JSON.parse(document.getElementById('archive-recent').textContent);
} catch(e) {
  loadError='Archive data unavailable: '+e.message;
}
route();
