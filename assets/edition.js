const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const prefersTouch = matchMedia('(hover:none), (pointer:coarse)');
const controls = document.querySelector('.utilities');
const header = document.querySelector('.top');
const serviceMenu = document.querySelector('#service-menu');
const disclose = document.querySelector('.nav-disclose');
function discloseServices(open) {
  disclose.setAttribute('aria-expanded', String(open));
  serviceMenu.hidden = !open;
}
disclose.addEventListener('click', () => discloseServices(serviceMenu.hidden));
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.nav-group')) discloseServices(false);
});
header.addEventListener('focusout', e => {
  if (!e.relatedTarget?.closest('.nav-group')) discloseServices(false);
});
header.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !serviceMenu.hidden) {discloseServices(false); disclose.focus();}
});
const range = document.querySelector('#phase');

const phases = [...document.querySelectorAll('[data-phase]')];
const phaseNames = ['Blueprint','Foundations','Framework','Enclosure','Completion'];
let previousPhase = -1;
let manualAt = null;
function applyPhase(percent) {
  const rounded = Math.round(Math.max(0, Math.min(100,percent)));
  if (previousPhase === rounded) return;
  previousPhase = rounded;
  range.value = rounded;
  const index = Math.round(rounded / 25);
  document.querySelector('#phase-name').textContent = phaseNames[index];
  range.setAttribute('aria-valuetext', phaseNames[index]+' · '+rounded+' percent');
  const model=document.querySelector('#study-canvas');
  model.dataset.phase = rounded/100;
  model.dispatchEvent(new CustomEvent('studyphase',{detail:rounded/100}));
  phases.forEach((item,i)=>{
    item.classList.toggle('current',i===index);
    item.querySelector('button').setAttribute('aria-pressed',String(i===index));
  });
}
if (range) {
  range.addEventListener('input',()=>{manualAt=scrollY;applyPhase(Number(range.value));});
  phases.forEach((item,i)=>item.querySelector('button').addEventListener('click',()=>{manualAt=scrollY;applyPhase(i*25);}));
  applyPhase(0);
}
const stageList = document.querySelector('.stages');
stageList?.querySelectorAll('details').forEach((item,index)=>item.addEventListener('toggle',()=>{
  if(item.open) stageList.style.setProperty('--stage',index);
}));
let queued = false;
function readPosition() {
  queued=false;
  const max = document.documentElement.scrollHeight - innerHeight;
  header.style.setProperty('--read', max>0?Math.min(1,scrollY/max):0);
  controls.hidden = scrollY < Math.min(innerHeight*.65,500);
  if (range && innerWidth>740 && !motionPreference.matches && (manualAt===null || Math.abs(scrollY-manualAt)>140)) {
    const bounds=document.querySelector('.study-layout').getBoundingClientRect();
    if(bounds.top<innerHeight*.55 && bounds.bottom>90) applyPhase((125-bounds.top)/Math.max(1,bounds.height-document.querySelector('.study-view').offsetHeight)*100);
  }
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(readPosition)}},{passive:true});
readPosition();
const rail=document.querySelector('.gallery');
if(rail) {
  const [prev,next]=document.querySelectorAll('.gallery-controls button');
  const visible=()=>[...rail.querySelectorAll('article:not([hidden])')];
  function sync(){
    prev.disabled=rail.scrollLeft<2;
    next.disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2;
  }
  function advance(direction){
    const edge=rail.getBoundingClientRect().left;
    const cards=visible();
    const nearest=cards.reduce((best,item,i)=>Math.abs(item.getBoundingClientRect().left-edge)<Math.abs(cards[best].getBoundingClientRect().left-edge)?i:best,0);
    const dest=cards[Math.min(cards.length-1,Math.max(0,nearest+direction))];
    if(dest)rail.scrollBy({left:dest.getBoundingClientRect().left-edge,behavior:motionPreference.matches?'instant':'smooth'});
  }
  prev.onclick=()=>advance(-1);next.onclick=()=>advance(1);
  rail.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(rail);
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{rail.scrollLeft=0;requestAnimationFrame(sync)}));
  sync();
}
const activeSections = {'about':'about','services':'services','inspiration':'projects','process':'process'};
if (document.body.dataset.page==='home' && window.IntersectionObserver) {
  const watcher=new IntersectionObserver(entries=>{
    for(const entry of entries.filter(e=>e.isIntersecting)) {
      for(const a of document.querySelectorAll('.navlink')) a.classList.toggle('tracking',a.href.includes('/'+activeSections[entry.target.id]+'/'));
    }
  },{rootMargin:'-15% 0px -60%'});
  for(const id of ['home','assembly',...Object.keys(activeSections)]) {const el=document.getElementById(id);if(el)watcher.observe(el);}
}
if (!prefersTouch.matches && !motionPreference.matches) {
  const ring=document.createElement('div');ring.className='cursor-ring';ring.setAttribute('aria-hidden','true');document.body.append(ring);
  let x=0,y=0,frame=0,hot=null;
  function reset(){if(hot)hot.style.translate='';hot=null;}
  function paint(){
    frame=0;ring.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    if(hot){const box=hot.getBoundingClientRect();hot.style.translate=(x-box.left-box.width/2)*.045+'px '+(y-box.top-box.height/2)*.08+'px';}
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||motionPreference.matches){ring.style.opacity='0';reset();return;}
    x=e.clientX;y=e.clientY;
    const el=e.target.closest('a,button,summary');
    const button=el?.closest('.button,.navcta');
    if(button!==hot){reset();hot=button;}
    ring.style.opacity=el?'.85':'0';ring.classList.toggle('over',Boolean(el));
    if(!frame)frame=requestAnimationFrame(paint);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{ring.style.opacity='0';reset()});
  document.addEventListener('keydown',()=>{ring.style.opacity='0';reset()});
}

