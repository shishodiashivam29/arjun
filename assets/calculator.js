import {React,createRoot} from './runtime.js';
const h=React.createElement;
const currency=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
function Calculator(){
  const [area,setArea]=React.useState('2000');
  const [unit,setUnit]=React.useState('sqft');
  const [rate,setRate]=React.useState('');
  const total=Number(area)*(unit==='sqm'?10.7639:1)*Number(rate);
  const valid=area>0 && rate>0 && Number.isFinite(total);
  const field=(label,element)=>h('label',null,label,element);
  return h('div',{className:'cost'},field('Total built-up area',h('input',{type:'number',min:.01,step:'any',value:area,onChange:e=>setArea(e.target.value)})),
    field('Area unit',h('select',{value:unit,onChange:e=>setUnit(e.target.value)},h('option',{value:'sqft'},'Square feet'),h('option',{value:'sqm'},'Square metres'))),
    field('Agreed rate per sq. ft. (₹)',h('input',{type:'number',min:.01,step:'any',value:rate,onChange:e=>setRate(e.target.value)})),
    h('output',{'aria-live':'polite'},valid?currency.format(total):'Enter an area and rate'),h('small',null,'Indicative construction cost. Confirm your project-specific quotation with the team.'));
}
createRoot(document.getElementById('calculator')).render(h(Calculator));

