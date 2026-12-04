/* OAA Stage 3A — first-launch onboarding. Writes only the profile key; never touches records. */
(function(){
const O=window.OAA3,tr=O.tr,esc=O.esc,DK='oaaEliteV2.onbDraft',$=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let st=null,root=null;
const MARK='<svg class="onb-mark" viewBox="0 0 120 120" aria-hidden="true"><circle class="ring2" cx="60" cy="60" r="56"/><circle class="ring" cx="60" cy="60" r="52"/><text x="60" y="80" text-anchor="middle">O</text></svg>';
function draft(){try{localStorage.setItem(DK,JSON.stringify({step:st.step,name:st.name,age:st.age,lang:O.cur.lang,theme:O.cur.theme}))}catch(e){}}
function render(){
  if(!root)return;const s=st.step;
  const dots=s?'<div class="dots">'+[0,1,2,3,4].map(i=>`<i class="${i===s?'on':''}"></i>`).join('')+'</div>':'';
  const nav=(next)=>`<div class="actions"><button class="btn" onclick="OAAO.back()">${tr('back')}</button><button class="btn primary" onclick="OAAO.next()">${next||tr('next')}</button></div>`;
  let h='';
  if(s===0)h=`${MARK}<h1 class="silver">OAA</h1><p class="onb-tag">${tr('o_tag')}</p>${typeof hasData==='function'&&hasData(db)?`<p class="onb-note">${tr('o_safe')}</p>`:''}<div class="actions col"><button class="btn primary" onclick="OAAO.next()">${tr('begin')}</button><button class="onb-link" onclick="OAAO.skipAnim()">${tr('skip_anim')}</button><button class="onb-link" onclick="OAAO.restore()">${tr('restore')}</button></div>`;
  else if(s===1)h=`<h2>${tr('o_lang_h')}</h2><p>${tr('o_lang_s')}</p>${O.langBtns().replace('class="seg"','class="seg big"')}${nav()}`;
  else if(s===2)h=`<div class="card"><h2>${tr('o_id_h')}</h2><p>${tr('o_id_s')}</p><div class="field"><label for="obName">${tr('name')}</label><input id="obName" maxlength="40" autocomplete="off" value="${esc(st.name)}"><div class="err" id="obNameErr" role="alert"></div></div><div class="field"><label for="obAge">${tr('age')}</label><input id="obAge" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(st.age)}"><div class="err" id="obAgeErr" role="alert"></div></div></div>${nav()}`;
  else if(s===3)h=`<h2>${tr('o_th_h')}</h2><p>${tr('o_th_s')}</p>${O.themeCards()}${nav()}`;
  else h=`${MARK}<h2 class="center">${tr('o_en_h',{name:esc(st.name)})}</h2><p class="center">${tr('o_en_s')}</p><div class="actions col"><button class="btn primary" onclick="OAAO.finish()">${tr('enter')}</button><button class="onb-link" onclick="OAAO.back()">${tr('back')}</button></div>`;
  root.className='onb'+(st.noanim||reduced?' noanim':'');
  root.innerHTML=`<div class="onb-in">${dots}<section class="onb-step">${h}</section></div>`;
  const i=root.querySelector('#obName');if(i){i.addEventListener('input',()=>{st.name=i.value;draft()});$('obAge').addEventListener('input',e=>{st.age=e.target.value;draft()})}
}
function checkIdentity(){const n=O.validName(st.name),a=O.validAge(st.age);$('obNameErr').textContent=n?'':tr('err_name');$('obAgeErr').textContent=a!==null?'':tr('err_age');if(n&&a!==null){st.name=n;st.age=String(a);return true}return false}
function go(d){if(d>0&&st.step===2&&!checkIdentity())return;st.step=Math.max(0,Math.min(4,st.step+d));draft();render();window.scrollTo(0,0)}
function finish(){
  const ok=O.setProfile({name:st.name,age:+st.age,lang:O.cur.lang,theme:O.cur.theme,onboarded:true,createdAt:O.P&&O.P.createdAt});
  if(!ok&&window.toast)toast(tr('save_fail'));
  try{localStorage.removeItem(DK)}catch(e){}
  document.documentElement.removeAttribute('data-onb');window.OAA3.cur.theme=O.cur.theme;
  const el=document.getElementById('pcName');if(el)el.textContent=st.name;
  if(window.go)window.go('dash');
  const r=root;root=null;r.classList.add('leaving');setTimeout(()=>r.remove(),reduced?0:700)}
window.OAAO={next:()=>go(1),back:()=>go(-1),finish,skipAnim(){st.noanim=true;render()},restore(){const f=$('importFile');if(f)f.click()}};
window.startOnboarding=function(pre){
  let d={};try{d=JSON.parse(localStorage.getItem(DK))||{}}catch(e){}
  const b=pre||d;st={step:Math.max(0,Math.min(3,+b.step||0)),name:b.name||'',age:b.age==null?'':String(b.age),noanim:false};
  if(b.lang)O.chooseLang(b.lang,true);if(b.theme)O.chooseTheme(b.theme,true);
  document.documentElement.dataset.onb='1';if(root)root.remove();
  root=document.createElement('div');root.id='onb';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');document.body.appendChild(root);render()};
O.onDraft=()=>{if(root)draft()};O.rerenderOnb=()=>{if(root)render()};
O.onAdopted=()=>{if(root){root.remove();root=null}document.documentElement.removeAttribute('data-onb');try{localStorage.removeItem(DK)}catch(e){}};
if(!(O.P&&O.P.onboarded))startOnboarding();else document.documentElement.removeAttribute('data-onb');
})();
