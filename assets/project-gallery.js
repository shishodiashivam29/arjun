for(const section of document.querySelectorAll('.project-transformations')){
 const cards=[...section.querySelectorAll('.transformation-project')],filters=[...section.querySelectorAll('[data-project-filter]')],more=section.querySelector('[data-load-projects]'),progress=section.querySelector('[data-project-progress]');let category='All projects',limit=6;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const observer='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('project-arrived');observer.unobserve(e.target)}}),{threshold:.06}):null;
 function paint(){const selected=cards.filter(c=>category==='All projects'||c.dataset.projectCategory===category);cards.forEach(c=>{const visible=selected.indexOf(c)>=0&&selected.indexOf(c)<limit;c.hidden=!visible;if(visible){if(observer)observer.observe(c);else c.classList.add('project-arrived')}});section.querySelector('.project-count').textContent=selected.length+' project'+(selected.length===1?'':'s');progress.textContent='Showing '+Math.min(limit,selected.length)+' of '+selected.length;more.hidden=limit>=selected.length;section.querySelector('.project-empty').hidden=selected.length>0}
 filters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.projectFilter;limit=6;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));paint()}));more.addEventListener('click',()=>{limit+=6;paint()});paint();
 for(const frame of section.querySelectorAll('[data-comparison]')){
  const range=frame.querySelector('input');
  function update(){const v=Number(range.value);frame.style.setProperty('--reveal',v+'%');range.setAttribute('aria-valuetext',v+'% elevation study, '+(100-v)+'% '+range.dataset.realLabel);frame.classList.toggle('mostly-before',v>85);frame.classList.toggle('mostly-after',v<15)}
  range.addEventListener('input',update);range.addEventListener('keydown',e=>{if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();range.value=String(Math.max(0,Math.min(100,Number(range.value)+(e.key==='PageUp'?10:-10))));update()}});
  let drag=null;
  const position=e=>{const r=frame.getBoundingClientRect();range.value=String(Math.round(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))));update()};
  range.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();range.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY};range.setPointerCapture(e.pointerId);frame.classList.add('is-dragging');position(e)});
  range.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)position(e)});
  const stop=()=>{drag=null;frame.classList.remove('is-dragging')};range.addEventListener('pointerup',stop);range.addEventListener('pointercancel',stop);range.addEventListener('lostpointercapture',stop);
  frame.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{frame.classList.add('comparison-unavailable');frame.querySelector('.comparison-error').hidden=false;range.disabled=true},{once:true}));update();
 }
}
