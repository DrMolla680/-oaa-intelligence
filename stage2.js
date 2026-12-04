/* OAA Stage 2 — visual behaviour only. Does not touch scoring, storage or assessment logic. */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let radSel=-1;
const MORE=['growth','archive','settings'];
function lastValid(){return db.assessments.find(a=>!a.legacy)}
function countTo(el,to){
  if(!el)return;if(to==null||isNaN(to)){el.textContent='—';el.dataset.v='';return}
  const from=+el.dataset.v||0;el.dataset.v=to;cancelAnimationFrame(el._raf);
  if(reduce||from===to){el.textContent=to;return}
  const t0=performance.now(),D=900;
  (function step(t){const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);el.textContent=Math.round(from+(to-from)*e);if(p<1)el._raf=requestAnimationFrame(step)})(t0)}
function radar(sc){
  const pt=(i,r)=>{const a=(-90+i*45)*Math.PI/180;return[+(r*Math.cos(a)).toFixed(1),+(r*Math.sin(a)).toFixed(1)]},R=92,P=(i,r)=>pt(i,r).join(',');
  let g='';[25,50,75,100].forEach(l=>g+=`<polygon class="rg" points="${labels.map((_,i)=>P(i,R*l/100)).join(' ')}"/>`);
  labels.forEach((_,i)=>g+=`<line class="ra" x1="0" y1="0" x2="${pt(i,R)[0]}" y2="${pt(i,R)[1]}"/>`);
  if(sc){g+=`<g class="rz"><polygon class="rp" points="${sc.map((s,i)=>P(i,R*s/100)).join(' ')}"/>${sc.map((s,i)=>{const[x,y]=pt(i,R*s/100);return`<circle class="rd" data-i="${i}" cx="${x}" cy="${y}" r="5"/><circle class="rh" data-i="${i}" cx="${x}" cy="${y}" r="24"/>`}).join('')}</g>`}
  labels.forEach((n,i)=>{const[x,y]=pt(i,R+22);g+=`<text class="rl" data-i="${i}" x="${x}" y="${y+4}" text-anchor="${Math.abs(x)<6?'middle':x>0?'start':'end'}">${n}</text>`});
  document.getElementById('radar').innerHTML=`<svg viewBox="-185 -150 370 300" role="img" aria-label="Radar chart of the eight capability domains">${g}</svg>`;
  pick(sc?(radSel>=0?radSel:sc.indexOf(Math.max(...sc))):-1,sc)}
function pick(i,sc){
  radSel=i;const rd=document.getElementById('radarRead');
  document.querySelectorAll('#radar [data-i]').forEach(e=>e.classList.toggle('on',+e.dataset.i===i));
  rd.innerHTML=sc&&i>=0?`<b>${domains[i][0]}</b><span class="big silver">${sc[i]}</span> / 100<div class="bar"><i style="width:${sc[i]}%"></i></div>`:'Complete your assessment to plot your profile. Tap a point or label to read a domain.'}
function enhance(){
  const a=lastValid(),sc=a?a.scores:null,avg=sc?Math.round(sc.reduce((x,y)=>x+y,0)/8):null,C=2*Math.PI*52;
  const fg=document.getElementById('ringFg');fg.style.strokeDashoffset=C*(1-(avg||0)/100);
  countTo(document.getElementById('ringNum'),avg);
  document.getElementById('pcTop').textContent=sc?labels[sc.indexOf(Math.max(...sc))]:'—';
  document.getElementById('pcLow').textContent=sc?labels[sc.indexOf(Math.min(...sc))]:'—';
  countTo(document.getElementById('pcDays'),db.daily.length);
  document.getElementById('pcBtn').textContent=sc?'Retake assessment →':'Establish baseline →';
  document.querySelectorAll('[data-count]').forEach(el=>countTo(el,+el.textContent));
  radar(sc)}
function syncNav(id){
  document.querySelectorAll('.bnav button').forEach(b=>b.classList.toggle('active',b.dataset.page===id||(b.dataset.page==='more'&&MORE.includes(id))));
  document.querySelectorAll('#sheet .pn button').forEach(b=>b.classList.toggle('active',b.dataset.page===id))}
window.toggleSheet=function(open){const s=document.getElementById('sheet');s.classList.toggle('open',open===undefined?!s.classList.contains('open'):open)};
const _go=window.go;window.go=function(id){_go(id);syncNav(id);toggleSheet(false)};
const _ra=window.renderAll;window.renderAll=function(){_ra.apply(this,arguments);try{enhance()}catch(e){console.error(e)}};
document.getElementById('radar').addEventListener('click',e=>{const t=e.target.closest('[data-i]');if(t){const a=lastValid();pick(+t.dataset.i,a&&a.scores)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleSheet(false)});
syncNav('dash');renderAll();
})();
