/* Progressive enhancement: native navigation, forms and content work without motion. */
const all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const scenePaths=[
 `<g class="plan-float"><path class="plan-stroke" d="M130 150H670V530H130Z M160 180H360V330H160Z M380 180H640V330H380Z M160 350H320V500H160Z M340 350H490V500H340Z M510 350H640V500H510Z M290 150V120H510V150 M180 530V565H620V530 M130 340H100V150H130 M670 360H710V520H670"/><path d="M360 260A65 65 0 0 1 295 325 M360 260V325H295 M510 430A65 65 0 0 1 575 365 M510 430V365H575 M340 350V500 M355 350V500 M370 350V500 M385 350V500 M400 350V500"/><g class="plan-measure"><path d="M130 90H670 M130 76V104 M670 76V104 M130 110V65 M670 110V65 M750 150V530 M735 150H765 M735 530H765 M80 580H720 M80 600V560 M720 600V560"/><circle cx="130" cy="150" r="9"/><circle cx="670" cy="530" r="9"/></g></g>`,
 `<g class="plan-float"><path class="plan-stroke" d="M80 540H760 M110 540V300H310V180H620V540 M140 540V330H280V540 M335 540V210H590V540 M350 320H575 M350 420H575 M370 240V300H430V240Z M460 240V300H560V240Z M370 350V400H430V350Z M460 350V400H560V350Z M370 450V520H430V450Z M460 450V520H560V450Z M110 300L185 230L310 300 M80 540V570H760V540"/><path d="M320 180V145H640V180 M105 555H660 M340 540V570 M440 540V570 M540 540V570 M640 540V570"/><g class="plan-measure"><path d="M60 180V540 M45 180H75 M45 540H75 M310 100H620 M310 85V115 M620 85V115 M660 180V540 M645 180H675 M645 540H675"/><circle cx="300" cy="185" r="14"/></g></g>`,
 `<g class="plan-float"><path class="plan-stroke" d="M150 420L425 560L710 390L435 250Z M150 290L425 430L710 260L435 120Z M150 160L425 300L710 130L435 -10Z M150 160V420 M425 300V560 M710 130V390 M435 -10V250 M285 230V490 M570 215V475 M150 290L435 120 M425 430L435 120 M285 230L570 215 M285 360L570 345"/><g class="plan-measure"><path d="M110 450L400 600 M100 435V465 M390 585L410 615 M450 600L750 420 M440 585L460 615 M740 405L760 435 M760 130V390 M745 130H775 M745 390H775"/><path d="M130 400L700 90 M100 300L650 0" stroke-dasharray="4 8"/></g></g>`
];
const sceneTypes=['plan','elevation','structure'];
const sections=all('main>section');
sections.forEach((section,i)=>{
 if(section.matches('.hero'))return;
 const idx=(i+({materials:0,packages:2,process:1}[document.body.dataset.page]||0))%3;
 const field=document.createElement('div');field.className='architecture-scene scene-'+sceneTypes[idx];field.setAttribute('aria-hidden','true');
 field.innerHTML=`<svg viewBox="0 0 840 640" preserveAspectRatio="xMidYMid slice">${scenePaths[idx]}<g class="dust"><circle cx="180" cy="120" r="1.3"/><circle cx="590" cy="80" r="1.6"/><circle cx="750" cy="420" r="1"/><circle cx="380" cy="550" r="1.2"/><circle cx="690" cy="590" r="1.5"/></g></svg>`;
 section.prepend(field);
});
// Only visible sections animate; hidden tabs spend no animation work.
if('IntersectionObserver' in window){
 const sceneObserver=new IntersectionObserver(entries=>entries.forEach(e=>{
  e.target.style.setProperty('content-visibility',e.isIntersecting?'visible':'auto');
  e.target.querySelectorAll('svg g,svg path').forEach(n=>n.style.animationPlayState=e.isIntersecting?'running':'paused');
 }),{rootMargin:'120px'});
 all('.architecture-scene').forEach(n=>sceneObserver.observe(n));
}
all('.hero-line').forEach(line=>{
 const em=line.querySelector('em'),target=em||line,text=target.textContent;
 target.textContent='';[...text].forEach((c,i)=>{const span=document.createElement('span');span.className='letter';span.style.setProperty('--letter-index',i);span.textContent=c===' '?'\u00a0':c;target.append(span)});
});
const revealTargets=all('.heading,.package-intro,.service,.philosophy-grid article,.experience-line article,.person,.material-category-grid article,.build-package,.contact form,.material-lead,.text-banner h1,.banner h1');
if(!reduced.matches&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-revealed');io.unobserve(e.target)}}),{threshold:.05});
 revealTargets.forEach((el,i)=>{el.classList.add('reveal-ready');el.style.setProperty('--reveal-delay',(el.matches('.service,.material-category-grid article')?(i%3)*.06:0)+'s');io.observe(el)});
 reduced.addEventListener('change',()=>{if(reduced.matches)revealTargets.forEach(el=>el.classList.add('is-revealed'))});
}
const ambientButton=document.querySelector('.ambient-toggle');
let paused=false;
try{paused=sessionStorage.getItem('anjana-motion')==='off'}catch{}
function setAmbient(value){
 paused=value;document.body.classList.toggle('motion-paused',paused);ambientButton.setAttribute('aria-pressed',String(paused));ambientButton.setAttribute('aria-label',paused?'Resume ambient animation':'Pause ambient animation');ambientButton.querySelector('span').textContent=paused?'off':'on';
 const model=document.querySelector('#motion');if(paused&&model&&model.dataset.paused!=='true')model.click();
 try{sessionStorage.setItem('anjana-motion',paused?'off':'on')}catch{}
}
ambientButton?.addEventListener('click',()=>{const wasPaused=paused;setAmbient(!paused);const model=document.querySelector('#motion');if(wasPaused&&model?.dataset.paused==='true'&&!reduced.matches)model.click()});
if(paused)window.addEventListener('load',()=>setAmbient(true),{once:true});
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('tab-inactive',document.hidden));
// A single pointer update per frame; native scrolling remains intact.
let pointerFrame=0;
if(fine.matches&&!reduced.matches){
 document.addEventListener('pointermove',e=>{
  if(paused||reduced.matches||pointerFrame)return;
  const x=e.clientX,y=e.clientY;
  pointerFrame=requestAnimationFrame(()=>{
   pointerFrame=0;
   const section=document.elementFromPoint(x,y)?.closest('section');
   const scene=section?.querySelector('.architecture-scene');
   if(scene){scene.style.setProperty('--plan-x',((x/innerWidth-.5)*18)+'px');scene.style.setProperty('--plan-y',((y/innerHeight-.5)*12)+'px')}
   const card=document.elementFromPoint(x,y)?.closest('.service,.material-category-grid article');
   if(card){const r=card.getBoundingClientRect();card.style.transform=`perspective(1200px) rotateX(${-(y-r.top-r.height/2)/r.height*1.5}deg) rotateY(${(x-r.left-r.width/2)/r.width*1.5}deg)`;card.onpointerleave=()=>card.style.transform=''}
  });
 },{passive:true});
}
const packageGrid=document.querySelector('.package-grid');
if(packageGrid){
 const cards=[...packageGrid.children];
 const controls=document.createElement('div');controls.className='package-compare';controls.setAttribute('role','group');controls.setAttribute('aria-label','Highlight a construction package');
 controls.innerHTML='<span>Find your level of finish</span>';
 ['All packages','₹1,500','₹2,300','₹2,500'].forEach((name,i)=>{const btn=document.createElement('button');btn.type='button';btn.textContent=name;btn.setAttribute('aria-pressed',String(i===0));btn.onclick=()=>{controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));packageGrid.classList.toggle('focus-mode',i>0);cards.forEach((c,j)=>c.classList.toggle('is-selected',j===i-1))};controls.append(btn)});
 packageGrid.before(controls);
}
const materialGrid=document.querySelector('.material-category-grid');
if(materialGrid){
 const cards=[...materialGrid.children];
 const tabs=document.createElement('div');tabs.className='material-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Filter material categories');
 ['All materials',...cards.map(c=>c.querySelector('h3').textContent)].forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(i===0));b.onclick=()=>{tabs.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));cards.forEach((card,j)=>{card.hidden=i!==0&&j!==i-1;card.classList.add('is-revealed')});status.textContent=i===0?'Showing all six material categories':'Showing '+label};tabs.append(b)});
 const status=document.createElement('p');status.className='fine';status.setAttribute('role','status');status.textContent='Showing all six material categories';
 materialGrid.before(tabs,status);

}
const contact=document.querySelector('.contact>div');
if(contact){const panel=document.createElement('div');panel.className='location-panel';panel.innerHTML='<span class="map-point" aria-hidden="true"></span><a href="https://www.google.com/maps/search/?api=1&query=D-34+Omicron+1A+Greater+Noida" target="_blank" rel="noopener noreferrer">D-34 Omicron 1A, Greater Noida<br>Open location in Google Maps</a>';contact.append(panel)}
