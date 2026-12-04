/* OAA Stage 3A — profile, theme and language. Stored in its own key (oaaEliteV2.profile); never touches records. */
(function(){
const PK='oaaEliteV2.profile',META={crystal:'#07111f',eclipse:'#07080a'};
const T={en:{n_dash:'Command',n_assess:'Assess',n_lab:'Lab',n_daily:'Daily',n_more:'More',n_growth:'Development',n_archive:'Archive',n_settings:'Settings',n_assess_l:'Assessment',n_lab_l:'Intelligence Lab',n_daily_l:'Daily Record',
o_tag:'Know your position. Engineer your development.',o_safe:'Your existing records are safe and will not be changed.',begin:'Begin',skip_anim:'Skip animation',restore:'Restore from a backup',next:'Continue',back:'Back',
o_lang_h:'Choose your language',o_lang_s:'You can change this anytime in Settings.',o_id_h:'Who is entering?',o_id_s:'Only a name and age. Stored on this device only, never uploaded or shared.',name:'Display name',age:'Age (completed years)',err_name:'Enter a name of 1–40 characters (no < or >).',err_age:'Enter a whole number from 5 to 110.',
o_th_h:'Choose your visual identity',o_th_s:'It switches instantly. Change it anytime in Settings.',th_crystal:'Crystal Intelligence',th_crystal_d:'Frosted glass, ice blue and silver',th_eclipse:'OAA Eclipse',th_eclipse_d:'Obsidian black, crimson and silver',
o_en_h:'Welcome, {name}',o_en_s:'Your profile is ready. Everything stays on this device.',enter:'Enter OAA',
s_k:'Profile & appearance',s_h:'Your identity',language:'Language',theme:'Theme',save:'Save profile',saved:'Profile saved.',reset_onb:'Reset onboarding',reset_c:'Onboarding will be shown again. Your records will not be erased. Continue?',save_fail:'Could not save your profile (storage blocked). It lasts only for this session.',pc_default:'OAA operative profile',privacy:'Name and age stay on this device. They are included in your JSON backup so you can restore them.'},
bn:{n_dash:'ড্যাশবোর্ড',n_assess:'মূল্যায়ন',n_lab:'ল্যাব',n_daily:'দৈনিক',n_more:'আরও',n_growth:'উন্নয়ন',n_archive:'আর্কাইভ',n_settings:'সেটিংস',n_assess_l:'মূল্যায়ন',n_lab_l:'বুদ্ধিমত্তা ল্যাব',n_daily_l:'দৈনিক রেকর্ড',
o_tag:'নিজের অবস্থান জানুন। নিজের উন্নতি গড়ে তুলুন।',o_safe:'আপনার আগের সব রেকর্ড নিরাপদ আছে, কিছুই বদলাবে না।',begin:'শুরু করুন',skip_anim:'অ্যানিমেশন বাদ দিন',restore:'ব্যাকআপ থেকে ফিরিয়ে আনুন',next:'এগিয়ে যান',back:'পিছনে',
o_lang_h:'আপনার ভাষা বেছে নিন',o_lang_s:'পরে সেটিংস থেকে যেকোনো সময় বদলাতে পারবেন।',o_id_h:'আপনার পরিচয়',o_id_s:'শুধু নাম ও বয়স লাগবে। তথ্য কেবল এই ডিভাইসেই থাকে, কোথাও আপলোড বা শেয়ার হয় না।',name:'প্রদর্শিত নাম',age:'বয়স (পূর্ণ বছরে)',err_name:'১ থেকে ৪০ অক্ষরের একটি নাম লিখুন (< বা > ছাড়া)।',err_age:'৫ থেকে ১১০ এর মধ্যে একটি পূর্ণ সংখ্যা লিখুন।',
o_th_h:'আপনার ভিজ্যুয়াল স্টাইল বেছে নিন',o_th_s:'সঙ্গে সঙ্গে বদলে যাবে। পরে সেটিংস থেকেও বদলানো যাবে।',th_crystal:'ক্রিস্টাল ইন্টেলিজেন্স',th_crystal_d:'স্বচ্ছ কাচ, বরফ-নীল ও রুপালি',th_eclipse:'OAA একলিপ্স',th_eclipse_d:'গাঢ় কালো, রক্তলাল ও রুপালি',
o_en_h:'স্বাগতম, {name}',o_en_s:'আপনার প্রোফাইল তৈরি। সবকিছু এই ডিভাইসেই থাকবে।',enter:'OAA-তে প্রবেশ করুন',
s_k:'প্রোফাইল ও চেহারা',s_h:'আপনার পরিচয়',language:'ভাষা',theme:'থিম',save:'প্রোফাইল সংরক্ষণ করুন',saved:'প্রোফাইল সংরক্ষিত হয়েছে।',reset_onb:'অনবোর্ডিং আবার চালু করুন',reset_c:'অনবোর্ডিং আবার দেখানো হবে। আপনার রেকর্ড মুছবে না। চালিয়ে যাবেন?',save_fail:'প্রোফাইল সংরক্ষণ করা যায়নি (স্টোরেজ বন্ধ)। শুধু এই সেশনে থাকবে।',pc_default:'OAA অপারেটিভ প্রোফাইল',privacy:'নাম ও বয়স এই ডিভাইসেই থাকে। এগুলো আপনার JSON ব্যাকআপে থাকে, যাতে ফিরিয়ে আনতে পারেন।'}};
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LAT=s=>String(s==null?'':s).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
function validName(n){n=String(n==null?'':n).replace(/\s+/g,' ').trim();return n.length>=1&&n.length<=40&&/[\p{L}\p{N}]/u.test(n)&&!/[<>]/.test(n)?n:null}
function validAge(a){a=LAT(a).trim();if(!/^\d{1,3}$/.test(a))return null;const n=+a;return n>=5&&n<=110?n:null}
function clean(p){if(!p||typeof p!=='object')return null;return{v:1,name:validName(p.name)||'',age:Number.isInteger(p.age)?p.age:null,lang:p.lang==='bn'?'bn':'en',theme:(p.theme==='eclipse'||p.theme==='elite')?'eclipse':'crystal',onboarded:p.onboarded===true,createdAt:typeof p.createdAt==='string'?p.createdAt:new Date().toISOString()}}
let P=null;try{P=clean(JSON.parse(localStorage.getItem(PK)))}catch(e){}
const cur={lang:P?P.lang:'en',theme:P?P.theme:'crystal'};
try{const d=JSON.parse(localStorage.getItem('oaaEliteV2.onbDraft'));if(d&&!(P&&P.onboarded)){if(d.lang==='bn')cur.lang='bn';if(d.theme==='eclipse')cur.theme='eclipse'}}catch(e){}
function tr(k,v){let s=(T[cur.lang]&&T[cur.lang][k])||T.en[k]||k;if(v)for(const a in v)s=s.replace('{'+a+'}',v[a]);return s}
function persist(){try{localStorage.setItem(PK,JSON.stringify(P));return true}catch(e){return false}}
function setProfile(p){P=clean(p);return persist()}
function applyTheme(th){document.documentElement.dataset.theme=th;const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=META[th];document.querySelectorAll('[data-theme-opt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeOpt===th)))}
function applyLang(l){document.documentElement.lang=l;document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=tr(e.dataset.i18n));document.querySelectorAll('[data-lang-opt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.langOpt===l)));updateName()}
function updateName(){const e=$('pcName');if(e)e.textContent=P&&P.name?P.name:tr('pc_default')}
function chooseTheme(th,silent){if(!T.en||(th!=='crystal'&&th!=='eclipse'))return;cur.theme=th;applyTheme(th);if(P&&P.onboarded){P.theme=th;persist()}if(!silent&&O.onDraft)O.onDraft()}
function chooseLang(l,silent){if(l!=='en'&&l!=='bn')return;cur.lang=l;applyLang(l);if(P&&P.onboarded){P.lang=l;persist()}if(!silent){renderSettings();if(O.rerenderOnb)O.rerenderOnb();if(O.onDraft)O.onDraft()}}
function themeCards(){return'<div class="tcards">'+['crystal','eclipse'].map(k=>`<button type="button" class="tcard" data-theme-opt="${k}" aria-pressed="${cur.theme===k}" onclick="OAA3.chooseTheme('${k}')"><span class="tp tp-${k}"><i></i></span><b>${tr('th_'+k)}</b><small>${tr('th_'+k+'_d')}</small></button>`).join('')+'</div>'}
function langBtns(){return'<div class="seg">'+[['en','English'],['bn','বাংলা']].map(([k,n])=>`<button type="button" class="btn" data-lang-opt="${k}" aria-pressed="${cur.lang===k}" onclick="OAA3.chooseLang('${k}')">${n}</button>`).join('')+'</div>'}
function renderSettings(){const el=$('profileCard');if(!el)return;const nm=$('pfName')?$('pfName').value:(P?P.name:''),ag=$('pfAge')?$('pfAge').value:(P&&P.age!=null?P.age:'');
  el.innerHTML=`<div class="kicker">${tr('s_k')}</div><h3>${tr('s_h')}</h3><div class="field"><label for="pfName">${tr('name')}</label><input id="pfName" maxlength="40" autocomplete="off" value="${esc(nm)}"></div><div class="field"><label for="pfAge">${tr('age')}</label><input id="pfAge" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(ag)}"><div class="err" id="pfErr" role="alert"></div></div><div class="field"><label>${tr('language')}</label>${langBtns()}</div><div class="field"><label>${tr('theme')}</label>${themeCards()}</div><div class="actions"><button class="btn primary" onclick="OAA3.saveForm()">${tr('save')}</button><button class="btn" onclick="OAA3.resetOnboarding()">${tr('reset_onb')}</button></div><p class="small" style="margin-top:12px">${tr('privacy')}</p>`}
function saveForm(){const nm=validName($('pfName').value),ag=validAge($('pfAge').value),er=$('pfErr');if(!nm||ag===null){er.textContent=!nm?tr('err_name'):tr('err_age');return}er.textContent='';
  const ok=setProfile({...(P||{createdAt:new Date().toISOString()}),name:nm,age:ag,lang:cur.lang,theme:cur.theme,onboarded:true});updateName();if(window.toast)toast(ok?tr('saved'):tr('save_fail'))}
function resetOnboarding(){if(!confirm(tr('reset_c')))return;if(P){P.onboarded=false;persist()}if(window.startOnboarding)startOnboarding({step:1,name:P?P.name:'',age:P&&P.age!=null?P.age:'',lang:cur.lang,theme:cur.theme})}
function adoptProfile(p){if(P&&P.onboarded)return;const c=clean(p);if(!c||!c.name||c.age===null)return;c.onboarded=true;setProfile(c);cur.lang=c.lang;cur.theme=c.theme;applyTheme(c.theme);applyLang(c.lang);renderSettings();if(O.onAdopted)O.onAdopted()}
function getProfileForExport(){return P&&P.onboarded?{name:P.name,age:P.age,lang:P.lang,theme:P.theme}:undefined}
const O=window.OAA3={get P(){return P},cur,tr,esc,validName,validAge,setProfile,chooseTheme,chooseLang,themeCards,langBtns,saveForm,resetOnboarding,adoptProfile};
window.getProfileForExport=getProfileForExport;window.adoptProfile=adoptProfile;
window.addEventListener('storage',e=>{if(e.key===PK){try{P=clean(JSON.parse(e.newValue))}catch(x){}if(P&&P.onboarded){cur.lang=P.lang;cur.theme=P.theme;applyTheme(P.theme);applyLang(P.lang)}}});
applyTheme(cur.theme);renderSettings();applyLang(cur.lang);
})();
