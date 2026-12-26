/* Optional account: the part that talks to Google Firebase (26 Dec 2026)  (c) alfirdows, all rights reserved.
   This file is IDENTICAL on Tuhfa and 99 Names (like run.js): change it in both. The screens are in account.js.
   - Nothing here contacts Google until someone chooses to create an account or sign in. The Firebase library loads only then.
   - Email is the only personal detail. Google is asked for the email only (scope "openid email"), so it never sends a name or photo.
   - Each site keeps its own sign-in and its own progress copy, even though one account works on both.
   - Who may read what is decided by the rules in firestore.rules (each person: only their own copy).
   Google sign-in goes to Google's page and comes back to this site (no pop-up window: iPhone Safari blocks those, and
   Firebase's own redirect does not work in Safari for sites outside Firebase Hosting).
   Library: vendor/firebase-13.5.1.js = the official firebase npm package, only the parts in this list, joined with esbuild:
   app (initializeApp), auth (initializeAuth, browserLocalPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword,
   signInWithCredential, reauthenticateWithCredential, EmailAuthProvider, OAuthProvider, getAdditionalUserInfo, signOut, deleteUser),
   firestore/lite (getFirestore, doc, getDoc, deleteDoc, runTransaction, serverTimestamp). */
(function(){'use strict';
if(window.CLOUD)return;
/* From the Firebase console. These three values are public by design (they only name the project). Empty = the account screens stay hidden. */
const CFG={apiKey:'',projectId:'',googleClientId:''};
const TABLES=['tuhfa_sync','asma_sync'];
const LIB='vendor/firebase-13.5.1.js',PEND='acctGoogle',BACK='acctReturn';
const fail=code=>Object.assign(new Error(code),{code});
let NAME='',TABLE='',boot=null;

/* ---------- load the library once, only when needed ---------- */
function start(){return boot||(boot=new Promise((ok,no)=>{if(window.FBSDK)return ok();
  const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>{s.remove();no(fail('offline'))};document.head.appendChild(s)})
 .then(async()=>{const F=window.FBSDK,app=F.initializeApp({apiKey:CFG.apiKey,projectId:CFG.projectId},NAME);
  const auth=F.initializeAuth(app,{persistence:F.browserLocalPersistence});await auth.authStateReady();
  return {F,auth,db:F.getFirestore(app)}}).catch(e=>{boot=null;throw e}))}
const who=u=>u?{uid:u.uid,email:u.email||'',google:!u.providerData.some(p=>p.providerId==='password')}:null;
async function signed(){const c=await start();if(!c.auth.currentUser)throw fail('signed_out');return {...c,user:c.auth.currentUser}}

/* ---------- Google: to Google's page and back ---------- */
const rnd=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');
const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const claims=t=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
async function google(mode,email){const state=rnd(),nonce=rnd();
 localStorage.setItem(PEND,JSON.stringify({state,nonce,mode,site:NAME,t:Date.now()}));
 const q={client_id:CFG.googleClientId,redirect_uri:new URL('./',location.href).href.split(/[?#]/)[0],response_type:'id_token',scope:'openid email',state,nonce:await sha(nonce),prompt:'select_account'};
 if(email)q.login_hint=email;
 location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams(q)}
/* index.html keeps the answer that came back in the address; here it is checked and used once */
async function returned(){let h='',p=null;
 try{h=sessionStorage.getItem(BACK)||'';sessionStorage.removeItem(BACK);if(!h)return null;p=JSON.parse(localStorage.getItem(PEND)||'null');localStorage.removeItem(PEND)}catch(_){}
 if(!h)return null;
 const r=new URLSearchParams(h);
 if(!p||p.site!==NAME||r.get('state')!==p.state||Date.now()-p.t>6e5||!r.get('id_token'))throw fail('google_cancelled');
 const idToken=r.get('id_token');if(claims(idToken).nonce!==await sha(p.nonce))throw fail('google_cancelled');
 const {F,auth}=await start(),cred=new F.OAuthProvider('google.com').credential({idToken,rawNonce:p.nonce});
 if(p.mode==='delete'){if(!auth.currentUser)throw fail('signed_out');await F.reauthenticateWithCredential(auth.currentUser,cred);await erase();return {mode:'delete'}}
 const res=await F.signInWithCredential(auth,cred),info=F.getAdditionalUserInfo(res);
 /* "Sign in" with a Google account that has no account here: don't create one without the age box */
 if(p.mode!=='up'&&info&&info.isNewUser){await F.deleteUser(res.user);throw fail('no_account')}
 return {mode:p.mode,user:who(res.user)}}

/* ---------- the saved copy: one small document per person per site ---------- */
const ref=(c,t)=>c.F.doc(c.db,t||TABLE,c.user.uid);
async function read(){const c=await signed(),s=await c.F.getDoc(ref(c));if(!s.exists())return null;
 const d=s.data();return {data:JSON.parse(d.data),rev:d.rev,at:d.at.toDate().toISOString()}}
/* rev = the version this phone last saw. If another phone saved since then, nothing is written and null comes back. */
async function write(data,rev){const c=await signed(),next=rnd();
 const ok=await c.F.runTransaction(c.db,async tx=>{const s=await tx.get(ref(c));
  if(rev&&(!s.exists()||s.data().rev!==rev))return false;
  tx.set(ref(c),{data:JSON.stringify(data),rev:next,at:c.F.serverTimestamp()});return true});
 return ok?{rev:next,at:new Date().toISOString()}:null}
async function wipe(){const c=await signed();await c.F.deleteDoc(ref(c))}
async function erase(){const c=await signed();for(const t of TABLES)await c.F.deleteDoc(ref(c,t));await c.F.deleteUser(c.user)}

window.CLOUD={ready:!!(CFG.apiKey&&CFG.projectId),google:!!(CFG.apiKey&&CFG.projectId&&CFG.googleClientId),
 use(name,table){NAME=name;TABLE=table},
 async user(){return who((await start()).auth.currentUser)},
 async signUp(email,pw){const {F,auth}=await start();return who((await F.createUserWithEmailAndPassword(auth,email,pw)).user)},
 async signIn(email,pw){const {F,auth}=await start();return who((await F.signInWithEmailAndPassword(auth,email,pw)).user)},
 async signOut(){const {F,auth}=await start();await F.signOut(auth)},
 /* Deleting always asks for the password again (or for Google again), so nobody else holding the phone can do it */
 async deleteWithPassword(pw){const c=await signed();await c.F.reauthenticateWithCredential(c.user,c.F.EmailAuthProvider.credential(c.user.email,pw));await erase()},
 goGoogle:google,returned,read,write,wipe};
})();
