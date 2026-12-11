import { lungAtlas, bindLungAtlas } from './lung-atlas.js';
import { markerAtlas, bindMarkerAtlas } from './marker-atlas.js';

const organs = [
  { id:'breast', en:'Breast', zh:'乳腺', render: null, bind: null },
  { id:'lung', en:'Lung', zh:'肺', render: lungAtlas, bind: bindLungAtlas },
  { id:'markers', en:'Marker &amp; Antibody Atlas', zh:'标志物与抗体', render: markerAtlas, bind: bindMarkerAtlas }
];
let active='breast';
export function cancerAtlas(breastRender){
  const organ=organs.find(o=>o.id===active)||organs[0];
  return '<div class="organ-index" role="group" aria-label="Select atlas"><span>Atlas index</span>'+organs.map(o=>'<button type="button" data-organ-atlas="'+o.id+'" aria-pressed="'+(o.id===organ.id)+'" class="'+(o.id===organ.id?'active':'')+'">'+o.en+' <span lang="zh-Hans">'+o.zh+'</span></button>').join('')+'</div><div id="organ-atlas">'+(organ.render||breastRender)()+'</div>';
}
export function bindCancerAtlas(breastRender,breastBind){
  const root=document.querySelector('#organ-atlas');
  const buttons=[...document.querySelectorAll('[data-organ-atlas]')];
  function mount(id){
    const organ=organs.find(o=>o.id===id)||organs[0];
    active=organ.id;
    buttons.forEach(b=>{const yes=b.dataset.organAtlas===active;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes))});
    root.innerHTML=(organ.render||breastRender)();
    (organ.bind||breastBind)();
  }
  buttons.forEach(b=>b.onclick=()=>mount(b.dataset.organAtlas));
  const organ=organs.find(o=>o.id===active)||organs[0];
  (organ.bind||breastBind)();
}
