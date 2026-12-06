const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = $('.top');
const menu = $('#menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
  document.body.style.overflow = open ? 'hidden' : '';
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
header.addEventListener('keydown', e => {
  if(menu.getAttribute('aria-expanded') !== 'true') return;
  const first = header.querySelector('.brand');
  if(e.key === 'Escape') {setMenu(false); menu.focus();}
  if(e.key === 'Tab' && e.shiftKey && document.activeElement === first) {e.preventDefault(); menu.focus();}
  if(e.key === 'Tab' && !e.shiftKey && document.activeElement === menu) {e.preventDefault(); first.focus();}
});
matchMedia('(min-width:901px)').addEventListener('change', () => setMenu(false));
window.addEventListener('pageshow', () => setMenu(false));
const updateHeader = () => header.classList.toggle('solid', scrollY > 18);
updateHeader(); addEventListener('scroll',updateHeader,{passive:true});
for(const a of all('nav a')) {
  if(a.pathname.replace(/index\.html$/,'') === location.pathname.replace(/index\.html$/,'')) a.setAttribute('aria-current','page');
}
if('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if(!e.isIntersecting) return;
    e.target.classList.add('arrived'); io.unobserve(e.target);
    const number=e.target.querySelector('[data-counter]');
    if(number && !reduced.matches) {
      const start=performance.now();
      function count(now) {const t=Math.min(1,(now-start)/900);number.textContent=Math.round(20*t);if(t<1)requestAnimationFrame(count);}
      requestAnimationFrame(count);
    }
  }),{threshold:.08});
  all('.heading,.intro>div,.service,.stages,.gallery article').forEach(el=>io.observe(el));
}
const filters=all('[data-filter]');
filters.forEach(btn=>btn.addEventListener('click',()=>{
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  all('[data-category]').forEach(card=>card.hidden=btn.dataset.filter!=='All' && card.dataset.category!==btn.dataset.filter);
}));
const photos=all('[data-photo]');
if(photos.length){
  const dialog=document.createElement('dialog');
  dialog.className='lightbox';dialog.setAttribute('aria-label','Design inspiration photograph');
  dialog.innerHTML='<img alt=""><div class="light-controls"><button type="button">Previous</button><button type="button">Next</button><button type="button">Close</button></div><p aria-live="polite"></p>';
  document.body.append(dialog);
  let current=0;
  const visible=()=>photos.filter(p=>!p.closest('article').hidden);
  function show(i){const group=visible();current=(i+group.length)%group.length;const img=group[current].parentElement.querySelector('img');dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=img.alt;dialog.querySelector('p').textContent=img.alt+' · Design inspiration';}
  photos.forEach(p=>p.onclick=()=>{show(visible().indexOf(p));dialog.showModal()});
  const [prev,next,close]=dialog.querySelectorAll('button');
  prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);close.onclick=()=>dialog.close();
  dialog.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click();};
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
}
const form=$('#enquiry');
if(form){
  const topic=new URLSearchParams(location.search).get('service');
  if([...form.elements.service.options].some(o=>o.value===topic))form.elements.service.value=topic;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const data=new FormData(form);
    const rows=[['Name','name'],['Email','email'],['Phone','phone'],['Plot location','location'],['Company','company'],['Budget','budget'],['Service','service'],['Message','message']];
    const draft='Hello Anjana Civiltech, I would like to discuss a project.\n'+rows.filter(([,key])=>data.get(key)).map(([label,key])=>label+': '+data.get(key)).join('\n');
    const dest='https://wa.me/919911150798?text='+encodeURIComponent(draft);
    const again=document.createElement('a');again.href=dest;again.textContent='Open your WhatsApp draft';again.target='_blank';again.rel='noopener noreferrer';
    $('#feedback').replaceChildren('Your draft is ready. ',again);
    window.open(dest,'_blank','noopener,noreferrer');
  });
}
if($('#calculator')) import('./calculator.js');
const alias={packages:'packages',estimate:'packages',contact:'contact',materials:'materials'};
const hash=location.hash.slice(1);
if(alias[hash]&&!document.getElementById(hash))location.replace(document.body.dataset.base+alias[hash]+'/index.html#'+(hash==='contact'?'enquiry':hash));

import './edition.js';
