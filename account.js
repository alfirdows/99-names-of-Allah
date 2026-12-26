/* Optional account: the screens and the progress sync (2 Dec 2026, moved to Firebase 26 Dec 2026)  (c) alfirdows, all rights reserved.
   Anyone may (optionally) create an account, with email or with Google, so their progress follows them to another phone.
   - Only the small progress data (the site's "asma1.*" settings) is copied. Recordings never leave the phone.
   - No account is needed to use the site. Signing out keeps everything on the phone.
   - If another phone changed the saved copy, the person chooses which progress to keep.
   - Delete my account erases the account and its copies on both sites completely.
   Talking to Firebase is all in cloud.js (free plan; the same project as Tuhfa: one login works on both sites, each site keeps its own progress). */
(function(){'use strict';
if(window.ASMA_ACCT)return;
const AK='asmaUser',MK='asmaUserSync',MAX=240000;
const ar=()=>(document.documentElement.lang||'').startsWith('ar');
const X=(en,a)=>ar()?a:en;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}};
const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const UI=()=>window.ASMAX_UI||{sheet:(t,h,m)=>{alert(t)},close(){},toast:m=>{}};
CLOUD.use('asma','asma_sync');
['asmaAcct','asmaAcctSync','asmaAcctG'].forEach(k=>put(k,null)); /* left over from the earlier account system */
const privacyLink=()=>`<a href="privacy.html${ar()?'':'#en'}" target="_blank" rel="noopener">${X('Privacy note','ملاحظة الخصوصية')}</a>`;
const synced=k=>k.startsWith('asma1.')&&!k.startsWith('asma1.teacher.');

/* ---------- local progress ---------- */
function collect(){const o={};Object.keys(localStorage).filter(synced).sort().forEach(k=>o[k]=localStorage.getItem(k));return o}
function hash(o){const s=JSON.stringify(o);let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+s.length}
function apply(o){Object.keys(localStorage).filter(synced).forEach(k=>localStorage.removeItem(k));for(const k in o)if(synced(k)&&typeof o[k]==='string')localStorage.setItem(k,o[k])}
const kb=o=>Math.max(1,Math.round(JSON.stringify(o).length/1024));

/* ---------- who is signed in on this phone ---------- */
function keep(u){put(AK,{email:u.email,uid:u.uid,g:u.google});put(MK,null);label()}
function forget(){put(AK,null);put(MK,null);label()}
const unreachable=()=>UI().toast(X('Couldn’t reach your account. Please try again.','تعذّر الوصول إلى حسابك. حاول مرة أخرى.'));

/* ---------- sync ---------- */
let busy=false;
async function upload(local,force){const m=get(MK),h=hash(local);
 if(JSON.stringify(local).length>MAX){UI().toast(X('Your progress is too large to copy to the account. It stays safe on this phone.','تقدّمك أكبر من أن يُنسخ إلى الحساب، وهو محفوظ على هذا الجهاز.'));return 'big'}
 const r=await CLOUD.write(local,!force&&m?m.rev:null);if(!r)return 'changed';
 put(MK,{hash:h,rev:r.rev,at:r.at});label();return 'ok'}
async function sync(manual){if(busy||!get(AK))return;busy=true;
 try{if(!await CLOUD.user()){forget();return}
  const local=collect(),m=get(MK),srv=await CLOUD.read(),lh=hash(local);
  /* the copy was removed, or the account deleted, from another phone: don't put it back */
  if(!srv&&m){CLOUD.signOut().catch(()=>{});forget();UI().toast(X('The saved copy was removed from this account, so this phone is signed out. Your progress is still on this phone.','حُذفت النسخة المحفوظة من هذا الحساب، فتم الخروج على هذا الجهاز. تقدّمك ما زال عليه.'));return}
  if(!srv){const r=await upload(local,true);if(manual&&r==='ok')UI().toast(X('Saved to your account.','حُفظ في حسابك.'));return}
  if(m&&srv.rev===m.rev){if(lh!==m.hash){const r=await upload(local);if(r==='changed'){busy=false;return sync(manual)}if(r==='big')return}if(manual)UI().toast(X('Up to date.','كل شيء محدَّث.'));return}
  const localEmpty=Object.keys(local).length<3;
  if(localEmpty||(m&&lh===m.hash)){apply(srv.data);put(MK,{hash:hash(collect()),rev:srv.rev,at:srv.at});UI().toast(X('Progress brought from your account.','جُلب تقدّمك من حسابك.'));setTimeout(()=>location.reload(),900);return}
  choose(local,srv)}
 catch(e){if(manual)UI().toast(X('Couldn’t reach your account. Your progress is safe on this phone; it will try again later.','تعذّر الوصول إلى حسابك. تقدّمك محفوظ على هذا الجهاز، وستُعاد المحاولة لاحقًا.'))}
 finally{busy=false}}
function when(iso){try{return new Date(iso).toLocaleString(ar()?'ar':'en',{dateStyle:'medium',timeStyle:'short'})}catch(_){return iso}}
function choose(local,srv){UI().sheet(X('Which progress should we keep?','أي تقدّم نحتفظ به؟'),`
 <p class="ac-p">${X('This phone and your account have different progress. Pick one; the other is replaced. Recordings on this phone are not affected.','على هذا الجهاز تقدّم مختلف عمّا في حسابك. اختر واحدًا ويُستبدل الآخر. التسجيلات على هذا الجهاز لا تتأثّر.')}</p>
 <button type="button" class="ac-opt" data-k="srv"><b>${X('Use my account’s progress','استخدام تقدّم الحساب')}</b><small>${X('Saved','حُفظ')} ${esc(when(srv.at))} · ${kb(srv.data)} KB</small></button>
 <button type="button" class="ac-opt" data-k="loc"><b>${X('Keep this phone’s progress','الاحتفاظ بتقدّم هذا الجهاز')}</b><small>${X('Copies it to your account','يُنسخ إلى حسابك')} · ${kb(local)} KB</small></button>`,sh=>{
  sh.querySelector('[data-k=srv]').onclick=()=>{apply(srv.data);put(MK,{hash:hash(collect()),rev:srv.rev,at:srv.at});UI().close();UI().toast(X('Progress brought from your account.','جُلب تقدّمك من حسابك.'));setTimeout(()=>location.reload(),900)};
  sh.querySelector('[data-k=loc]').onclick=async()=>{UI().close();try{await upload(collect(),true);UI().toast(X('Saved to your account.','حُفظ في حسابك.'))}catch(_){unreachable()}}})}
/* quiet background saves: every minute if something changed, and when the page is hidden */
function quiet(){const a=get(AK),m=get(MK);if(!a||!m||busy)return;const local=collect();if(hash(local)===m.hash)return;
 sync(false)}
setInterval(quiet,60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')quiet();else if(get(AK))sync(false)});

/* ---------- screens ---------- */
const CSS=`.ac-p{margin:0;color:var(--muted,#5b6470);font-size:.92rem;line-height:1.6}
.ac-f{display:flex;flex-direction:column;gap:10px}.ac-f label{font-size:.85rem;font-weight:650}
.ac-in{width:100%;box-sizing:border-box;min-height:48px;border:1px solid var(--line,#e4e7eb);border-radius:14px;padding:0 14px;font:inherit;font-size:1rem;background:var(--surface,#fff);color:var(--ink,#111418)}
.ac-in:focus{outline:2px solid #2f6b45;outline-offset:1px}
.ac-chk{display:flex;gap:10px;align-items:flex-start;font-size:.88rem;line-height:1.55}.ac-chk input{margin-top:4px;width:20px;height:20px;accent-color:#2f6b45;flex:none}
.ac-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:var(--surface-2,#f4f5f7);border:1px solid var(--line,#e4e7eb)}
.ac-seg button{min-height:40px;border:0;border-radius:999px;background:none;font:inherit;font-weight:650;color:var(--muted,#5b6470);cursor:pointer}.ac-seg button[aria-pressed=true]{background:var(--surface,#fff);color:var(--ink,#111418);box-shadow:0 1px 3px rgba(0,0,0,.1)}
.ac-err{color:#b3261e;font-size:.88rem;margin:0}
.ac-opt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:start;padding:14px 16px;border:1px solid var(--line,#e4e7eb);border-radius:16px;background:var(--surface,#fff);color:inherit;font:inherit;cursor:pointer}.ac-opt small{color:var(--muted,#5b6470)}.ac-opt:active{transform:scale(.985)}
.ac-card{padding:14px 16px;border-radius:16px;background:var(--surface-2,#f4f5f7);border:1px solid var(--line,#e4e7eb);display:flex;flex-direction:column;gap:4px}.ac-card b{direction:ltr;text-align:start;overflow-wrap:anywhere}.ac-card small{color:var(--muted,#5b6470)}
.ac-ok{display:inline-flex;align-items:center;gap:6px;color:#2f6b45;font-weight:650;font-size:.85rem}.ac-ok i{width:8px;height:8px;border-radius:50%;background:#2f6b45;display:inline-block}
/* Google's own sign-in button rules: standard G on white, its grey outline and text colour, in light and dark */
.ac-g{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;width:100%;padding:0 12px;border:1px solid #747775;border-radius:999px;background:#fff;color:#1f1f1f;font:inherit;font-weight:500;font-size:1rem;cursor:pointer}.ac-or{text-align:center;font-size:.82rem;color:var(--muted,#5b6470)}
.ac-link{background:none;border:0;padding:6px 0;font:inherit;font-size:.85rem;color:var(--muted,#5b6470);text-decoration:underline;cursor:pointer;align-self:flex-start}`;
function css(){if(document.getElementById('acCss'))return;const s=document.createElement('style');s.id='acCss';s.textContent=CSS;document.head.appendChild(s)}
function open(mode){css();const a=get(AK);if(a)return signedIn(a);
 mode=mode||'up';
 UI().sheet(X('Your progress on every phone','تقدّمك على كل أجهزتك'),`
 <p class="ac-p">${X('Optional. With an account, your study progress follows you to another phone. Recordings stay on this phone only. Without an account, everything keeps working on this phone.','اختياري. مع الحساب ينتقل تقدّمك في الحفظ معك إلى جهاز آخر. التسجيلات الصوتية تبقى على هذا الجهاز فقط. وبدون حساب يعمل كل شيء على هذا الجهاز كما هو.')}</p>
 <div class="ac-seg" role="group"><button type="button" data-m="up" aria-pressed="${mode==='up'}">${X('Create account','إنشاء حساب')}</button><button type="button" data-m="in" aria-pressed="${mode==='in'}">${X('Sign in','تسجيل الدخول')}</button></div>
 ${CLOUD.google?`<button type="button" class="ac-g" id="acG"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>${mode==='up'?X('Sign up with Google','إنشاء حساب عبر Google'):X('Sign in with Google','الدخول عبر Google')}</button><div class="ac-or">${X('or with email','أو بالبريد')}</div>`:''}
 <form class="ac-f" id="acF" novalidate>
  <label for="acE">${X('Email','البريد الإلكتروني')}</label><input class="ac-in" id="acE" type="email" dir="ltr" autocomplete="email" inputmode="email" required>
  <label for="acP">${X('Password (8 or more characters)','كلمة المرور (٨ أحرف أو أكثر)')}</label><input class="ac-in" id="acP" type="password" dir="ltr" autocomplete="${mode==='up'?'new-password':'current-password'}" minlength="8" required>
  ${mode==='up'?`<label class="ac-chk"><input type="checkbox" id="acA"><span>${X('I am 13 or older. (Under 13: a parent creates the account.)','عمري ١٣ سنة أو أكثر. (دون ١٣: يُنشئ وليّ الأمر الحساب.)')}</span></label>
  <p class="ac-p" style="font-size:.8rem">${X('We keep only your email and a small copy of your progress. Never shared or sold. You can delete your account at any time.','نحفظ بريدك ونسخة صغيرة من تقدّمك فقط. لا نشاركها ولا نبيعها، ويمكنك حذف حسابك في أي وقت.')} ${privacyLink()}</p>`:''}
  <p class="ac-err" id="acErr" role="alert"></p>
  <button class="ax-send" type="submit">${mode==='up'?X('Create account','إنشاء الحساب'):X('Sign in','دخول')}</button>
 </form>`,sh=>{
  sh.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const e=sh.querySelector('#acE').value;open(b.dataset.m);const n=document.getElementById('acE');if(n)n.value=e});
  const g=sh.querySelector('#acG');if(g)g.onclick=()=>{if(mode==='up'){const ok=sh.querySelector('#acA');if(ok&&!ok.checked){sh.querySelector('#acErr').textContent=X('Please tick the age box first.','ضع علامة على مربّع العمر أولًا.');return}}CLOUD.goGoogle(mode)};
  const f=sh.querySelector('#acF'),err=sh.querySelector('#acErr');
  f.onsubmit=async ev=>{ev.preventDefault();err.textContent='';const em=sh.querySelector('#acE').value.trim().toLowerCase(),pw=sh.querySelector('#acP').value;
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){err.textContent=X('Please check the email address.','تحقّق من كتابة البريد الإلكتروني.');return}
   if(pw.length<8){err.textContent=X('The password needs 8 or more characters.','كلمة المرور تحتاج ٨ أحرف أو أكثر.');return}
   if(mode==='up'&&!sh.querySelector('#acA').checked){err.textContent=X('Please tick the age box.','ضع علامة على مربّع العمر.');return}
   const btn=f.querySelector('button[type=submit]');btn.disabled=true;
   try{keep(await(mode==='up'?CLOUD.signUp(em,pw):CLOUD.signIn(em,pw)));UI().close();
    UI().toast(X('Signed in. Your progress will follow you.','تم الدخول. سيتبعك تقدّمك.'));setTimeout(()=>sync(true),400)}
   catch(e){err.textContent=problem(e);btn.disabled=false}}})}
function problem(e){const c=e&&e.code;
 if(c==='auth/email-already-in-use')return X('This email already has an account. Tap “Sign in”.','هذا البريد له حساب بالفعل. اضغط «تسجيل الدخول».');
 if(c==='auth/invalid-email')return X('Please check the email address.','تحقّق من كتابة البريد الإلكتروني.');
 if(c==='auth/too-many-requests')return X('Too many tries. Please wait a few minutes and try again.','محاولات كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.');
 if(['auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(c))return X('Email or password is not right. If you made the account with Google, use the Google button.','البريد أو كلمة المرور غير صحيحة. إن أنشأت الحساب بـ Google فاستخدم زر Google.');
 return X('Couldn’t connect. Please check the internet and try again.','تعذّر الاتصال. تحقّق من الإنترنت وحاول مرة أخرى.')}
function deleted(){forget();UI().close();UI().toast(X('Your account is deleted. Your progress is still on this phone.','حُذف حسابك. تقدّمك ما زال على هذا الجهاز.'))}
function signedIn(a){const m=get(MK);
 UI().sheet(X('Your account','حسابك'),`
 <div class="ac-card"><b>${esc(a.email)}</b>${m&&m.at?`<span class="ac-ok"><i></i>${X('Progress saved','التقدّم محفوظ')} · ${esc(when(m.at))}</span>`:`<small>${X('Not synced yet','لم تتم المزامنة بعد')}</small>`}</div>
 <p class="ac-p">${X('Sign in the same way on another phone and your progress comes with you. Recordings stay on each phone.','ادخل بالطريقة نفسها على جهاز آخر وينتقل تقدّمك معك. التسجيلات تبقى على كل جهاز.')}</p>
 <span class="ax-row"><button type="button" class="ax-btn" data-a="sync">${X('Sync now','مزامنة الآن')}</button><button type="button" class="ax-btn" data-a="out">${X('Sign out','تسجيل الخروج')}</button></span>
 <button type="button" class="ac-link" data-a="wipe">${X('Remove my saved copy from the account','حذف النسخة المحفوظة من الحساب')}</button>
 <button type="button" class="ac-link" data-a="del" style="color:#b3261e">${X('Delete my account','حذف حسابي')}</button>
 <p class="ac-p" style="font-size:.82rem">${privacyLink()}</p>`,sh=>{
  sh.querySelector('[data-a=del]').onclick=()=>UI().sheet(X('Delete your account?','حذف حسابك؟'),`<p class="ac-p">${X('Your email and every saved copy (on this site and on Tuhfat al-Atfal) are erased for good. This can’t be undone. Your progress on this phone stays.','يُمحى بريدك وكل نسخة محفوظة (في هذا الموقع وفي موقع تحفة الأطفال) نهائيًا، ولا يمكن التراجع. تقدّمك على هذا الجهاز يبقى.')}</p>${a.g?`<p class="ac-p">${X('To confirm it is you, Google will ask you to choose your account again.','للتأكد من هويتك، سيطلب منك Google اختيار حسابك مرة أخرى.')}</p>`:`<div class="ac-f"><label for="acDP">${X('Type your password to confirm','اكتب كلمة المرور للتأكيد')}</label><input class="ac-in" id="acDP" type="password" dir="ltr" autocomplete="current-password"></div>`}<p class="ac-err" id="acDE" role="alert"></p><button class="ax-send" type="button" id="acD" style="background:#b3261e">${X('Delete my account','حذف حسابي')}</button>`,s2=>{
   s2.querySelector('#acD').onclick=async e=>{const b=e.target,er=s2.querySelector('#acDE');er.textContent='';
    if(a.g){CLOUD.goGoogle('delete',a.email);return}
    const pw=s2.querySelector('#acDP').value;if(!pw){er.textContent=X('Please type your password.','اكتب كلمة المرور.');return}
    b.disabled=true;try{await CLOUD.deleteWithPassword(pw);deleted()}
    catch(x){b.disabled=false;er.textContent=['auth/invalid-credential','auth/wrong-password'].includes(x&&x.code)?X('The password is not right.','كلمة المرور غير صحيحة.'):problem(x)}}});
  sh.querySelector('[data-a=sync]').onclick=async()=>{await sync(true);if(get(AK)&&!document.querySelector('.ax-sh .ac-opt'))signedIn(get(AK))};
  sh.querySelector('[data-a=out]').onclick=()=>{CLOUD.signOut().catch(()=>{});forget();UI().close();UI().toast(X('Signed out. Your progress is still on this phone.','تم الخروج. تقدّمك ما زال على هذا الجهاز.'))};
  sh.querySelector('[data-a=wipe]').onclick=()=>UI().sheet(X('Remove the saved copy?','حذف النسخة المحفوظة؟'),`<p class="ac-p">${X('Your progress is removed from the account and you are signed out. Everything on this phone stays.','يُحذف تقدّمك من الحساب ويتم الخروج. كل ما على هذا الجهاز يبقى.')}</p><button class="ax-send" type="button" id="acW">${X('Remove','حذف')}</button>`,s2=>{
   s2.querySelector('#acW').onclick=async()=>{try{await CLOUD.wipe();CLOUD.signOut().catch(()=>{});forget();UI().close();UI().toast(X('Removed from the account.','حُذفت من الحساب.'))}catch(_){unreachable()}}})})}
function label(){const b=document.getElementById('axAcc');const a=get(AK);if(b){b.classList.toggle('ac-in-acct',!!a);const s=b.querySelector('span');if(s)s.textContent=a?X('Account','حسابي'):X('Sign in','الدخول')}}
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.ASMA_ACCT={open,ready:CLOUD.ready,signedIn:()=>!!get(AK),email:()=>(get(AK)||{}).email||'',sync};
/* back from Google */
if(CLOUD.ready)setTimeout(async()=>{
 try{const r=await CLOUD.returned();
  if(r&&r.mode==='delete'){deleted();return}
  if(r){keep(r.user);UI().toast(X('Signed in with Google. Your progress will follow you.','تم الدخول بحساب Google. سيتبعك تقدّمك.'));setTimeout(()=>sync(true),400);return}}
 catch(e){if(e&&e.code==='no_account'){open('up');UI().toast(X('No account yet for this Google account. Tick the age box, then sign up.','لا يوجد حساب بعد لحساب Google هذا. ضع علامة على مربّع العمر ثم أنشئ الحساب.'))}
  else UI().toast(X('Google sign-in was not completed.','لم يكتمل الدخول بحساب Google.'))}
 label();if(get(AK))sync(false)},1200);
})();
