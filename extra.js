/* Account doors + Report a problem (2 Dec 2026)  (c) alfirdows, all rights reserved.
   - "Sign in" button always visible at the top: one sheet with three clear doors
     (learn on your own: no account needed, progress stays on this device, with a backup file to move it;
      student: join my teacher's class; teacher: sign in or create a teacher account).
   - Report a problem: a flag button at the top, and a gentle shake of the phone. A picture of the screen is taken
     right away, a box opens to write the exact problem, an always-visible ✕ closes it (shaken by mistake).
     Reports go to the owner's existing free report inbox; if there is no internet they wait on the phone and send later.
   Free only: no new server storage. html2canvas-pro (MIT) in vendor/h2c.min.js, loaded only when needed.
   Works on the main page and on teacher/ (data-mode="portal": report only). */
(function(){'use strict';
if(window.ASMAX)return;window.ASMAX=1;
const ME=document.currentScript,MODE=(ME&&ME.dataset.mode)||'site',BASE=(ME&&ME.src||'').replace(/extra\.js.*$/,'');
const ar=()=>(document.documentElement.lang||'').startsWith('ar');
const X=(en,a)=>ar()?a:en;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const IC={
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
 flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5Z"/><path d="M12 6v14"/></svg>',
 users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/></svg>',
 board:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20l4-4 4 4"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
 up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19Z"/><path d="M14 7l3 3"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 go:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'};
/* ---------- a sheet with an always-visible ✕ ---------- */
let open=null;
function sheet(title,html,onMount){close(true);const ov=document.createElement('div');ov.className='ax-ov';
 ov.innerHTML=`<div class="ax-sh" role="dialog" aria-modal="true" aria-label="${esc(title)}" dir="${ar()?'rtl':'ltr'}"><div class="ax-hd"><h2>${esc(title)}</h2><button type="button" class="ax-x" aria-label="${X('Close','إغلاق')}">${IC.x}</button></div><div class="ax-bd">${html}</div></div>`;
 document.body.appendChild(ov);open=ov;requestAnimationFrame(()=>ov.classList.add('on'));
 ov.querySelector('.ax-x').onclick=()=>close();ov.addEventListener('click',e=>{if(e.target===ov)close()});
 document.addEventListener('keydown',escK);if(onMount)onMount(ov.querySelector('.ax-sh'));return ov}
function escK(e){if(e.key==='Escape')close()}
function close(now){const ov=open;if(!ov)return;open=null;document.removeEventListener('keydown',escK);if(now){ov.remove();return}ov.classList.remove('on');setTimeout(()=>ov.remove(),260)}
function toast(m){let t=document.querySelector('.ax-toast');if(!t){t=document.createElement('div');t.className='ax-toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),3200)}

window.ASMAX_UI={sheet,close,toast};
/* ---------- account doors ---------- */
const PORTAL=BASE+'teacher/';
function doors(){
 const n=Object.keys(localStorage).filter(k=>k.startsWith('asma1.')).length;
 sheet(X('Sign in or join','الدخول أو الانضمام'),`
 <a class="ax-door" href="${PORTAL}#join"><span class="ax-di">${IC.users}</span><span class="ax-dt"><b>${X('Student','طالب')}</b><small>${X("Join your teacher's class with the 4-digit class number. Create your account in one step.",'انضم إلى حلقة معلّمك برقم الحلقة (٤ أرقام)، وأنشئ حسابك بخطوة واحدة.')}</small><em>${X('Join a class','انضم إلى حلقة')}</em></span><i class="ax-go">${IC.go}</i></a>
 <a class="ax-door" href="${PORTAL}#teacher"><span class="ax-di">${IC.board}</span><span class="ax-dt"><b>${X('Teacher','معلّم')}</b><small>${X('Attendance, Hifz and Review for your classes. Sign in, or create a teacher account with your invite code.','الحضور والحفظ والمراجعة لحلقاتك. ادخل، أو أنشئ حساب معلّم برمز الدعوة.')}</small><em>${X('Teacher portal','بوابة المعلّم')}</em></span><i class="ax-go">${IC.go}</i></a>
 <div class="ax-door ax-solo"><span class="ax-di">${IC.book}</span><span class="ax-dt"><b>${X('Learning on your own?','تتعلّم وحدك؟')}</b><small>${X('No account needed. Your progress is saved on this phone, free and private. Save a backup file to keep it safe or move it to a new phone.','لا تحتاج إلى حساب. يُحفظ تقدّمك على هذا الجهاز مجانًا وبخصوصية. احفظ نسخة احتياطية لتحفظه أو تنقله إلى جهاز جديد.')}</small>
  <span class="ax-row"><button type="button" class="ax-btn" id="axSave">${IC.down}${X('Save backup','حفظ نسخة')}</button><label class="ax-btn">${IC.up}${X('Restore','استرجاع')}<input type="file" id="axLoad" accept="application/json,.json" hidden></label></span>
  ${window.ASMA_ACCT&&ASMA_ACCT.ready?`<button type="button" class="ax-btn ax-acct" id="axAcct">${IC.user}${(window.ASMA_ACCT&&ASMA_ACCT.signedIn())?esc(ASMA_ACCT.email())+' ✓':X('Save progress to an account (optional)','حفظ التقدّم في حساب (اختياري)')}</button>`:''}
  <small class="ax-warn">${X('Clearing Safari\'s website data erases progress kept on the phone. A backup file brings it back.','مسح بيانات المواقع في Safari يحذف التقدّم المحفوظ على الجهاز، والنسخة الاحتياطية تعيده.')}</small></span></div>`,sh=>{
  const ac=sh.querySelector('#axAcct');if(ac)ac.onclick=()=>{if(window.ASMA_ACCT)ASMA_ACCT.open()};
  sh.querySelector('#axSave').onclick=()=>{const o={site:'asma1',at:new Date().toISOString(),data:{}};Object.keys(localStorage).filter(k=>k.startsWith('asma1.')).forEach(k=>o.data[k]=localStorage.getItem(k));
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='names-of-allah-progress-'+o.at.slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast(X('Backup saved to your Files.','حُفظت النسخة في الملفات.'))};
  sh.querySelector('#axLoad').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!o||o.site!=='asma1'||typeof o.data!=='object')throw 0;
    Object.entries(o.data).forEach(([k,v])=>{if(k.startsWith('asma1.')&&typeof v==='string')localStorage.setItem(k,v)});toast(X('Progress restored.','استُرجع التقدّم.'));setTimeout(()=>location.reload(),900)}catch(_){toast(X('This file is not a backup from this site.','هذا الملف ليس نسخة من هذا الموقع.'))}};r.readAsText(f)}})}
function mountDoor(){if(MODE!=='site')return;const ctl=document.querySelector('.top .hctl');if(!ctl||document.getElementById('axAcc'))return;
 const b=document.createElement('button');b.type='button';b.className='hbtn ax-acc';b.id='axAcc';b.innerHTML=IC.user+'<span></span>';b.onclick=doors;
 const lg=document.getElementById('langSw');ctl.insertBefore(b,lg||ctl.firstChild);label()}
function label(){const b=document.getElementById('axAcc');if(b)b.querySelector('span').textContent=(window.ASMA_ACCT&&ASMA_ACCT.signedIn())?X('Account','حسابي'):X('Sign in','الدخول')}
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

/* ---------- report a problem ---------- */
const INBOX={url:'https://xnxqibdjjrgjqpszvdbe.supabase.co/rest/v1/fastaqim_feedback',key:'sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId'};
const OB='asma1.reportOutbox';
const obGet=()=>{try{return JSON.parse(localStorage.getItem(OB)||'[]')}catch(e){return []}};
const obSet=a=>{try{localStorage.setItem(OB,JSON.stringify(a.slice(-5)))}catch(e){try{localStorage.setItem(OB,JSON.stringify(a.map(r=>Object.assign({},r,{shot:undefined})).slice(-5)))}catch(_){}}};
async function post(row){const r=await fetch(INBOX.url,{method:'POST',headers:{apikey:INBOX.key,Authorization:'Bearer '+INBOX.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)});
 if(!r.ok){if(row.shot){const r2=Object.assign({},row);delete r2.shot;r2.body=(r2.body+' (screenshot too large)').slice(0,2000);const k=await fetch(INBOX.url,{method:'POST',headers:{apikey:INBOX.key,Authorization:'Bearer '+INBOX.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(r2)});if(k.ok)return}throw new Error('send '+r.status)}}
async function flush(){const a=obGet();if(!a.length||!navigator.onLine)return;const left=[];for(const r of a){try{await post(r)}catch(e){left.push(r)}}obSet(left);if(!left.length)toast(X('Your saved report was sent. Thank you!','أُرسل بلاغك المحفوظ. شكرًا لك!'))}
addEventListener('online',()=>setTimeout(flush,1500));setTimeout(flush,6000);
let h2c=null;function h2cLoad(){if(window.html2canvas)return Promise.resolve();if(h2c)return h2c;h2c=new Promise((ok,no)=>{const s=document.createElement('script');s.src=BASE+'vendor/h2c.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});return h2c}
async function snap(){try{await h2cLoad();const W=innerWidth,H=innerHeight,c=await Promise.race([html2canvas(document.body,{x:scrollX,y:scrollY,width:W,height:H,windowWidth:W,windowHeight:H,scale:1,useCORS:true,logging:false,backgroundColor:getComputedStyle(document.body).backgroundColor||'#fff',ignoreElements:e=>e.classList&&(e.classList.contains('ax-ov')||e.classList.contains('ax-toast'))}),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),9000))]);
 let q=.72,d=c.toDataURL('image/jpeg',q);while(d.length>280000&&q>.3){q-=.12;d=c.toDataURL('image/jpeg',q)}return d.length<=600000?d:null}catch(e){console.warn('snap',e);return null}}
function where(){return (MODE==='portal'?'portal':'site')+(location.hash||'#home').slice(0,40)}
async function report(){if(open&&open.classList.contains('ax-rp'))return;vib([12,40,12]);const pic=snap();let shot=null;const at=where();
 const ov=sheet(X('Report a problem','الإبلاغ عن مشكلة'),`<p class="ax-note">${X('Tell us exactly what happened. We read every message.','اكتب لنا ما حدث بالضبط. نقرأ كل رسالة.')}</p>
  <div class="ax-shot" id="axShot"><span class="ax-wait">${IC.cam}${X('Adding a picture of this screen…','جارٍ إضافة صورة الشاشة…')}</span></div>
  <textarea id="axT" rows="4" maxlength="1800" placeholder="${esc(X('What went wrong? For example: I tapped Start and nothing happened.','ما المشكلة؟ مثلًا: ضغطت «ابدأ» ولم يحدث شيء.'))}"></textarea>
  <label class="ax-chk"><input type="checkbox" id="axI" checked><span>${X('Include phone type and screen size','أرفق نوع الجهاز وحجم الشاشة')}</span></label>
  <button type="button" class="ax-send" id="axS">${X('Send','إرسال')}</button><p class="ax-m" id="axM"></p>`);
 ov.classList.add('ax-rp');const sh=ov.querySelector('.ax-sh');
 const draw=()=>{const b=sh.querySelector('#axShot');if(!b)return;b.innerHTML=shot?`<img src="${shot}" alt="" id="axImg"><span><b>${X('Picture of the screen added','أُضيفت صورة الشاشة')}</b><span class="ax-row"><button type="button" id="axMk" class="ax-mk">${IC.pen}${X('Mark the problem','حدِّد المشكلة')}</button><button type="button" id="axRm">${X('Remove','إزالة')}</button></span></span>`:`<span class="ax-wait">${X('No picture this time. Your words are enough.','لا صورة هذه المرة، وكلماتك تكفي.')}</span>`;const rm=sh.querySelector('#axRm');if(rm)rm.onclick=()=>{shot=null;draw()};
  const mk=()=>markup(shot).then(d=>{if(d){shot=d;draw()}});const m=sh.querySelector('#axMk');if(m)m.onclick=mk;const im=sh.querySelector('#axImg');if(im)im.onclick=mk};
 if(needAsk&&!lsG('asma1.shakeOk')&&!shk.got){const n=sh.querySelector('#axM');const a=document.createElement('button');a.type='button';a.className='ax-shk';a.textContent=X('Turn on shake to report','تشغيل الهزّ للإبلاغ');a.onclick=()=>{let p;try{p=DeviceMotionEvent.requestPermission()}catch(e){return}Promise.resolve(p).then(r=>{if(grant(r)){a.remove();toast(X('Shake to report is on.','تم تشغيل الهزّ للإبلاغ.'))}}).catch(()=>{})};n.insertAdjacentElement('afterend',a)}
 pic.then(s=>{shot=s;draw();if(s){const f=document.createElement('div');f.className='ax-flash';document.body.appendChild(f);setTimeout(()=>f.remove(),450)}});
 setTimeout(()=>{const t=sh.querySelector('#axT');if(t)t.focus({preventScroll:true})},350);
 sh.querySelector('#axS').onclick=async()=>{const body=sh.querySelector('#axT').value.trim(),M=sh.querySelector('#axM'),btn=sh.querySelector('#axS');if(body.length<3&&!shot){M.textContent=X('Please write a few words first.','اكتب بضع كلمات أولًا.');return}
  btn.disabled=true;M.textContent=X('Sending…','جارٍ الإرسال…');let txt='[99 Names] '+(body||X('(picture only)','(صورة فقط)'))+'\n\n[#'+at;
  if(sh.querySelector('#axI').checked)txt+=' · '+navigator.userAgent+' · '+innerWidth+'x'+innerHeight+((navigator.standalone||matchMedia('(display-mode: standalone)').matches)?' · Home Screen':'');txt+=']';
  const row={name:'visitor',kind:'problem',body:txt.slice(0,2000),lang:ar()?'ar':'en',area:'99names'};if(shot)row.shot=shot;
  try{await post(row);close();vib([10,30,10]);toast(X('Sent. Thank you!','أُرسل. شكرًا لك!'))}
  catch(e){obSet(obGet().concat([row]));close();vib([10,30,10]);toast(X('Saved on your phone. It will send by itself when the internet is back.','حُفظ على جهازك، وسيُرسل تلقائيًا عند عودة الإنترنت.'))}}}
/* 8 Dec: draw on the picture with a finger to circle the problem. Undo, Clear, Done; the marked picture replaces the plain one. */
function markup(src){return new Promise(done=>{const ov=document.createElement('div');ov.className='ax-mko';
 ov.innerHTML=`<div class="ax-mkbar"><button type="button" data-a="x" aria-label="${X('Cancel','إلغاء')}">${IC.x}</button><b>${X('Draw on the problem','ارسم على المشكلة')}</b><button type="button" data-a="u">${X('Undo','تراجع')}</button><button type="button" data-a="d" class="ax-mkok">${X('Done','تم')}</button></div><div class="ax-mkst"><canvas></canvas></div>`;
 document.body.appendChild(ov);const cv=ov.querySelector('canvas'),cx=cv.getContext('2d'),img=new Image();const strokes=[];let cur=null;
 const paint=()=>{cx.drawImage(img,0,0,cv.width,cv.height);cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle='#E0245E';cx.lineWidth=Math.max(4,cv.width/90);
  for(const s of strokes){cx.beginPath();s.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));if(s.length===1)cx.lineTo(s[0][0]+.1,s[0][1]);cx.stroke()}};
 img.onload=()=>{cv.width=img.naturalWidth;cv.height=img.naturalHeight;paint()};img.src=src;
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);cur=[pt(e)];strokes.push(cur);paint()});
 cv.addEventListener('pointermove',e=>{if(!cur)return;e.preventDefault();cur.push(pt(e));paint()});
 const up=()=>{cur=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 const end=v=>{ov.remove();done(v)};
 ov.querySelector('[data-a=x]').onclick=()=>end(null);
 ov.querySelector('[data-a=u]').onclick=()=>{strokes.pop();paint()};
 ov.querySelector('[data-a=d]').onclick=()=>{if(!strokes.length)return end(null);let q=.75,d=cv.toDataURL('image/jpeg',q);while(d.length>320000&&q>.3){q-=.12;d=cv.toDataURL('image/jpeg',q)}end(d)}})}
function mountFlag(){if(document.getElementById('axRp'))return;const b=document.createElement('button');b.type='button';b.id='axRp';b.className='ax-rpb';b.setAttribute('aria-label',X('Report a problem','الإبلاغ عن مشكلة'));b.title=b.getAttribute('aria-label');b.innerHTML=IC.flag;b.onclick=e=>{e.preventDefault();report()};
 const ctl=document.querySelector(MODE==='site'?'.top .hctl':'header .lsw, .top .lsw');if(ctl&&MODE==='site')ctl.appendChild(b);else if(ctl)ctl.insertAdjacentElement('beforebegin',b);else{b.classList.add('ax-float');document.body.appendChild(b)}}
/* shake: two quick moves within about a second. iPhone asks permission from the first tap of a visit. */
const needAsk=typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function';
const shk={t:0,n:0,last:0,got:false};
function onMotion(e){shk.got=true;const now=Date.now();let f=0;const l=e.acceleration;
 if(l&&(l.x!=null||l.y!=null))f=Math.hypot(l.x||0,l.y||0,l.z||0);else{const a=e.accelerationIncludingGravity;if(!a)return;f=Math.abs(Math.hypot(a.x||0,a.y||0,a.z||0)-9.81)}
 if(f>6&&now-shk.t>110){if(now-shk.t>1100)shk.n=0;shk.n++;shk.t=now;if(shk.n>=2&&now-shk.last>4000){shk.last=now;shk.n=0;report()}}}
addEventListener('devicemotion',onMotion);
/* 2 Dec fix: a first touch that is a scroll is not a "tap" for iPhone, so the ask failed silently and was never tried again.
   Now: after it was allowed once, ask on each real tap until iPhone answers. The first time, a short sheet explains it
   and asks from its own Turn on button, so the iPhone question is never a surprise. */
const lsG=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const grant=r=>r==='granted'?(lsS('asma1.shakeOk','1'),true):false;
if(needAsk&&lsG('asma1.shakeOk')){let busy=false;const off=()=>{removeEventListener('touchend',once,true);removeEventListener('click',once,true)};
 const once=e=>{if(e&&e.isTrusted===false||busy)return;if(shk.got){off();return}let p;try{p=DeviceMotionEvent.requestPermission()}catch(err){return}busy=true;
  Promise.resolve(p).then(r=>{off();grant(r)}).catch(()=>{}).then(()=>{busy=false})};
 addEventListener('touchend',once,true);addEventListener('click',once,true)}
function shakeIntro(){if(!needAsk||lsG('asma1.shakeOk')||lsG('asma1.shakeIntro')||shk.got)return;if(open){setTimeout(shakeIntro,8000);return}lsS('asma1.shakeIntro','1');
 sheet(X('Shake to report','هزّ للإبلاغ'),`<p class="ax-note">${X('If something looks wrong, gently shake your phone. A picture of the screen is added for you. Your iPhone will ask once to allow motion.','إذا رأيت خطأً فهزّ جهازك برفق، وتُضاف صورة الشاشة تلقائيًا. سيطلب منك iPhone مرة واحدة السماح بالحركة.')}</p><button type="button" class="ax-send" id="axShOn">${X('Turn on','تشغيل')}</button>`,
  el=>{el.querySelector('#axShOn').onclick=()=>{let p;try{p=DeviceMotionEvent.requestPermission()}catch(e){p=Promise.reject(e)}
   Promise.resolve(p).then(r=>{close();if(grant(r)){vib([10,30,10]);toast(X('Shake to report is on.','تم تشغيل الهزّ للإبلاغ.'))}else toast(X('Motion was not allowed. Close the app fully and open it again to try once more.','لم يُسمح بالحركة. أغلق التطبيق تمامًا وافتحه مجددًا للمحاولة مرة أخرى.'))}).catch(()=>close())}})}
if(MODE==='site')setTimeout(shakeIntro,6000);
setTimeout(()=>h2cLoad().catch(()=>{}),5000);
// phones: the header flag moves into the ☰ menu so the page title keeps its room
function mountMenuRow(){const pn=document.querySelector('.hdov .hdpanel');if(!pn||pn.querySelector('#axMRp'))return;const a=document.createElement('button');a.type='button';a.id='axMRp';a.className='hdi';a.innerHTML=IC.flag+'<span>'+X('Report a problem','الإبلاغ عن مشكلة')+'</span>';a.onclick=e=>{e.preventDefault();const x=pn.parentElement.querySelector('.hdx');x&&x.click();setTimeout(report,260)};pn.appendChild(a)}
try{new MutationObserver(mountMenuRow).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}
function boot(){mountDoor();mountFlag()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setTimeout(boot,1200);
window.ASMAX={doors,report,onMotion,close};
})();
