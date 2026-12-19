import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {GoogleAuthProvider,getAuth,onAuthStateChanged,signInWithEmailAndPassword as si,createUserWithEmailAndPassword as cu,signInWithPopup,signOut as so,sendPasswordResetEmail as pr,updateProfile} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,enableIndexedDbPersistence,doc,getDoc,setDoc,updateDoc,addDoc,collection,query,where,onSnapshot,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getStorage,ref,uploadBytes,getDownloadURL} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
const cfg={apiKey:"AIzaSyD_LkxYUvfPOxYZ39Bww5QonFwvCGfrblI",authDomain:"cixv1-c6794.firebaseapp.com",projectId:"cixv1-c6794",storageBucket:"cixv1-c6794.firebasestorage.app",messagingSenderId:"1053178334658",appId:"1:1053178334658:web:d44e260cfbe4fddafc5a5b",measurementId:"G-2YX4GEVRP0"};
const bootstrapAdminUid='kXlYpQ9E72PX8E7PTrtRaDcxLmA2';
const app=initializeApp(cfg),auth=getAuth(app),db=getFirestore(app),st=getStorage(app);
enableIndexedDbPersistence(db).catch(()=>{});
const {S,render,go,toast}=window.CIX,googleProvider=new GoogleAuthProvider();
const j=o=>JSON.parse(JSON.stringify(o)),C=n=>collection(db,'cix_'+n),D=(n,i)=>doc(db,'cix_'+n,String(i));
const rr=()=>{if(document.querySelector('.mod')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;render()};
const watchError=label=>e=>toast(label+' unavailable: '+(e.code||e.message));
let un=[],uid=null,pend=null,ready=false,lastP='',lastU='',writingP=null,talentUn=null;
function syncTalentWatch(){const allowed=['National admin','Organization','Student'].includes(S.role);if(allowed&&!talentUn){talentUn=onSnapshot(C('talent'),s=>{S.talent=s.docs.map(d=>({...d.data(),id:d.id}));rr()},watchError('Opt-in talent directory'));un.push(()=>{if(talentUn){talentUn();talentUn=null}})}else if(!allowed&&talentUn){talentUn();talentUn=null;S.talent=[]}}
const pj=()=>JSON.stringify({tasks:S.tasks,mil:S.mil,files:S.files||null});
const profileData=()=>({onb:!!S.onb,skills:S.skills||[],saved:S.saved||[],github:S.github||'',profileLinks:S.profileLinks||[],portfolio:S.portfolio||[],profileVisibility:!!S.profileVisible});
const profileKey=()=>JSON.stringify([S.onb,S.skills||[],S.saved||[],S.github||'',S.profileLinks||[],S.portfolio||[],!!S.profileVisible]);
const me=()=>({uid:auth.currentUser.uid,n:S.user.n,at:Date.now()});
window.FB={
 signIn:(e,p)=>si(auth,e,p),
 async signUp(n,e,p,role,org,tutor,details){pend={name:n,role,org,tutor,details};try{const c=await cu(auth,e,p);try{await updateProfile(c.user,{displayName:n})}catch(e){toast('Account created, but the display name could not be saved ('+(e.code||e.message)+').')}}catch(e){pend=null;throw e}},
 async google(role,org,tutor,details){pend={role,org,tutor,details};try{await signInWithPopup(auth,googleProvider)}catch(e){pend=null;throw e}},
 reset:e=>pr(auth,e),out:()=>so(auth),
 putCh:c=>setDoc(D('challenges',c.id),j(c)),updateChallenge:(id,changes)=>updateDoc(D('challenges',id),changes),
 addApp:a=>setDoc(D('apps',a.id),j(a)),upApp:(id,s)=>updateDoc(D('apps',id),{st:s}),updateApp:(id,changes)=>updateDoc(D('apps',id),changes),
 addImpactUpdate:u=>setDoc(D('impact_updates',u.id),j(u)),
 async recordProgress(applicationId,changes,impact){const batch=writeBatch(db);batch.update(D('apps',applicationId),changes);batch.set(D('impact_updates',impact.id),j(impact));await batch.commit()},
 msg:(room,text)=>{if(S.role!='National admin')return Promise.reject(new Error('Messaging is temporarily available to National administrators only.'));return addDoc(C('messages'),{room,text,...me()})},
 req:(type,d)=>addDoc(C('requests'),{type,d:j(d),...me()}),
 log:m=>addDoc(C('audit'),{m,...me()}),
 suspend:(id,v)=>updateDoc(D('users',id),{sus:v}),
 resolveRequest:(id,status,details={})=>updateDoc(D('requests',id),{status,...details}),
 async reviewAccountVerification(request,status,note=''){
  if(S.role!='National admin')throw new Error('Only National administrators can review student verification.');
  if(!request||request.type!='account_verification'||!request.id||!request.uid||!['verified','rejected'].includes(status))throw new Error('The verification request is invalid.');
  const reviewedAt=Date.now(),decision=status=='verified'?'approved':'rejected',batch=writeBatch(db);
  batch.update(D('users',request.uid),{verificationStatus:status,verificationDetails:j(request.d||{}),verificationReviewedAt:reviewedAt,verificationNote:String(note).slice(0,500)});
  batch.update(D('requests',request.id),{status:decision});
  batch.set(doc(C('audit')),{m:`Account verification ${status} for ${request.n||request.uid}`,targetUid:request.uid,...me()});
  await batch.commit();
 },
 async publishFundingRequest(id,data){const batch=writeBatch(db);batch.set(D('funding','request-'+id),j({...data,status:'published'}));batch.update(D('requests',id),{status:'approved'});await batch.commit()},
 async upload(f){const r=ref(st,`cix_files/${auth.currentUser.uid}/${Date.now()}_${f.name.replace(/[^\w.-]/g,'_')}`);await uploadBytes(r,f);return getDownloadURL(r)},
 async saveProfile(){if(!auth.currentUser)throw new Error('You must be signed in.');const batch=writeBatch(db),user=D('users',auth.currentUser.uid);batch.update(user,profileData());if(S.role=='Student'){const talent=D('talent',auth.currentUser.uid);if(S.profileVisible)batch.set(talent,{uid:auth.currentUser.uid,n:String(S.user.n||'').slice(0,120),skills:S.skills||[],portfolio:S.portfolio||[],github:S.github||'',profileLinks:S.profileLinks||[],updatedAt:Date.now()});else batch.delete(talent)}await batch.commit();lastU=profileKey()},
 async saveTutorProfile(profile){if(!auth.currentUser||S.role!='Lecturer')throw new Error('Only signed-in tutors can publish a tutor profile.');const value={uid:auth.currentUser.uid,name:String(S.user.n||'').slice(0,120),specialty:String(profile.specialty||'').trim().slice(0,120),courses:String(profile.courses||'').trim().slice(0,500),institution:String(profile.institution||'').trim().slice(0,120),status:'published',updatedAt:Date.now()};if(value.specialty.length<3)throw new Error('Add an area of specialization.');await setDoc(D('tutors',auth.currentUser.uid),value)},
 async req(type,d){if(!auth.currentUser)throw new Error('You must be signed in.');const item={type,d:j(d),...me()};if(d&&d.to)item.to=d.to;return addDoc(C('requests'),item)},
 sync(){if(!auth.currentUser||!ready||S.role!='National admin')return;const p=pj();if(p!==lastP&&!writingP){writingP=p;let saved=false;setDoc(D('shared','project'),{json:p}).then(()=>{saved=true;lastP=p}).catch(e=>toast('Not saved: '+(e.code||e.message))).finally(()=>{if(writingP===p)writingP=null;if(saved&&pj()!==lastP)window.FB.sync()})}
  const u=profileKey();if(u!==lastU)window.FB.saveProfile().catch(e=>toast('Profile not saved: '+(e.code||e.message)))}};
onAuthStateChanged(auth,async u=>{un.forEach(f=>f());un=[];talentUn=null;S.mentorRequests=[];ready=false;window.FBWAIT=false;window.FB_ERROR=false;
 if(!u){uid=null;S.user=null;S.role='Student';S.onb=0;S.skills=[];S.saved=[];S.github='';S.profileLinks=[];S.portfolio=[];S.profileVisible=false;S.verificationStatus='unverified';S.verificationDetails={};S.verificationNote='';S.orgName='';S.orgSector='';S.orgRequests=[];S.myRequests=[];S.mentorRequests=[];S.ownedChallenges=[];S.talent=[];S.tutors=[];S.impactUpdates=[];S.challenges=[];S.review=[];S.tasks=[];S.mil=[];S.files=[];S.team=[];S.teams=[];S.mentors=[];S.fund=[];S.competitions=[];S.shows=[];S.labs=[];S.apps=[];S.applied=[];S.chat=[];S.disc=[];S.users=[];S.reqs=[];S.audit=[];render();return}
 const adminLoginAttempt=location.hash=='#adminLogin',bootstrapAdmin=u.uid===bootstrapAdminUid;S.authNotice='';
 try{const ud=D('users',u.uid);let s=await getDoc(ud);
  if(!s.exists()){
   if(adminLoginAttempt&&!bootstrapAdmin){S.authNotice='This account is not provisioned as a CIX administrator. Contact the CIX system owner.';await so(auth);render();return}
   const p=pend||{},name=p.name||u.displayName||(u.email||'').split('@')[0]||'CIX member';
   const profile={name,email:u.email||'',role:bootstrapAdmin?'National admin':p.role||'Student',onb:bootstrapAdmin,skills:[],saved:[],github:'',portfolio:[],profileVisibility:false,verificationStatus:'unverified',verificationDetails:{},sus:false,at:Date.now()};
   if(bootstrapAdmin)profile.admin=true;
   if(!bootstrapAdmin&&p.role=='Organization'){
    profile.orgName=p.org&&p.org.name||'';profile.orgSector=p.org&&p.org.sector||'';
    profile.verificationDetails={registration:p.org&&p.org.registration||'',website:p.org&&p.org.website||''};
    if(p.details&&p.details.organization)profile.verificationDetails={...profile.verificationDetails,...p.details.organization};
   }
   if(!bootstrapAdmin&&p.role=='Student'&&p.details&&p.details.student)profile.verificationDetails={institution:p.details.student.institution||''};
   await setDoc(ud,profile);
   if(p.role=='Lecturer'&&p.tutor){
    try{
     const t={uid:u.uid,name,specialty:String(p.tutor.specialty||'').trim().slice(0,120),courses:String(p.tutor.courses||'').trim().slice(0,500),institution:String(p.tutor.institution||'').trim().slice(0,120),status:'published',updatedAt:Date.now()};
     await setDoc(D('tutors',u.uid),t);
    }catch(e){toast('Account created, but tutor profile could not be published ('+(e.code||e.message||'unknown')+').')}
   }
   s=await getDoc(ud);pend=null;
  }
  let d=s.data();if(d.sus){await so(auth);toast('This account is suspended. Contact an administrator.');return}
  if(bootstrapAdmin&&d.admin!==true){await updateDoc(ud,{admin:true,role:'National admin',onb:true});s=await getDoc(ud);d=s.data()}
  const admin=bootstrapAdmin||d.admin===true;if(adminLoginAttempt&&!admin){S.authNotice='This account does not have National administrator access. Use a provisioned CIX admin account.';await so(auth);render();return}
  uid=u.uid;S.user={n:d.name,uid,email:u.email};S.role=admin?'National admin':d.role;S.onb=d.onb;S.skills=d.skills||[];S.saved=d.saved||[];S.github=d.github||'';S.profileLinks=Array.isArray(d.profileLinks)?d.profileLinks:[];S.portfolio=Array.isArray(d.portfolio)?d.portfolio:[];S.profileVisible=d.profileVisibility===true;S.verificationStatus=d.verificationStatus||'unverified';S.verificationDetails=d.verificationDetails&&typeof d.verificationDetails=='object'?d.verificationDetails:{};S.verificationNote=d.verificationNote||'';S.orgName=d.orgName||'';S.orgSector=d.orgSector||'';lastU=profileKey();syncTalentWatch();
  un.push(onSnapshot(ud,snap=>{if(!snap.exists())return;const p=snap.data();if(p.sus){so(auth);toast('This account is suspended. Contact an administrator.');return}S.user={n:p.name,uid,email:auth.currentUser&&auth.currentUser.email};S.role=p.admin===true?'National admin':p.role;S.onb=p.onb;S.skills=p.skills||[];S.saved=p.saved||[];S.github=p.github||'';S.profileLinks=Array.isArray(p.profileLinks)?p.profileLinks:[];S.portfolio=Array.isArray(p.portfolio)?p.portfolio:[];S.profileVisible=p.profileVisibility===true;S.verificationStatus=p.verificationStatus||'unverified';S.verificationDetails=p.verificationDetails&&typeof p.verificationDetails=='object'?p.verificationDetails:{};S.verificationNote=p.verificationNote||'';S.orgName=p.orgName||'';S.orgSector=p.orgSector||'';lastU=profileKey();syncTalentWatch();rr()},watchError('Account profile')));
  const rows={},ap=s=>{s.docChanges().forEach(c=>c.type=='removed'?delete rows[c.doc.id]:rows[c.doc.id]={...c.doc.data(),id:c.doc.id});const v=Object.values(rows);S.challenges=v.filter(c=>c.status=='published');S.ownedChallenges=v.filter(c=>c.ow==uid);S.review=v.filter(c=>c.status=='review'||c.status=='changes').map(c=>({...c,st:c.status=='changes'?'Changes requested':undefined}));rr()},CH=C('challenges');
  un.push(...(admin?[onSnapshot(CH,ap,watchError('Challenges'))]:[onSnapshot(query(CH,where('status','==','published')),ap,watchError('Challenges')),onSnapshot(query(CH,where('ow','==',uid)),ap,watchError('Challenges'))]));
  for(const [col,key] of [['teams','teams'],['mentors','mentors'],['tutors','tutors'],['funding','fund'],['competitions','competitions'],['labs','labs'],['showcase','shows']])un.push(onSnapshot(query(C(col),where('status','==','published')),s=>{S[key]=s.docs.map(d=>({...d.data(),id:d.id}));rr()},watchError(col)));
  const AP=C('apps'),q=admin?AP:S.role=='Student'?query(AP,where('uid','==',uid)):S.role=='Organization'?query(AP,where('cow','==',uid)):null;
  q&&un.push(onSnapshot(q,s=>{S.apps=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.at||0)-(a.at||0));S.applied=S.apps.filter(a=>a.uid==uid).map(a=>a.ch);rr()},watchError('Applications')));
  const IMP=C('impact_updates'),impactQuery=admin?IMP:S.role=='Student'?query(IMP,where('studentUid','==',uid)):S.role=='Organization'?query(IMP,where('ownerUid','==',uid)):null;
  impactQuery&&un.push(onSnapshot(impactQuery,s=>{S.impactUpdates=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.at||0)-(a.at||0));rr()},watchError('Project impact updates')));
  if(admin){
   for(const r of ['inbox','project'])un.push(onSnapshot(query(C('messages'),where('room','==',r)),s=>{const a=s.docs.map(d=>d.data()).sort((x,y)=>x.at-y.at).slice(-60),nm=m=>m.uid==uid?'You':m.n;if(r=='inbox')S.chat=a.map(m=>[nm(m),m.text]);else S.disc=a.map(m=>nm(m)+': '+m.text);rr()},watchError('Messages')));
   un.push(onSnapshot(D('shared','project'),s=>{if(s.exists()&&!s.metadata.hasPendingWrites){const remote=s.data().json;if(!writingP||remote===pj()){const d=JSON.parse(remote);if(d.tasks)S.tasks=d.tasks;if(d.mil)S.mil=d.mil;if(d.files)S.files=d.files}lastP=remote}else if(!s.exists()&&!writingP)lastP=pj();ready=true;rr()},watchError('Project workspace')));
  }else ready=true;
  if(admin)un.push(onSnapshot(C('users'),s=>{S.users=s.docs.map(d=>{const x=d.data();return [x.name,x.admin===true?'National admin':x.role,x.email,!!x.sus,d.id,x.orgName||'',x.orgSector||'',x.verificationStatus||'unverified']});rr()},watchError('Users')),onSnapshot(C('requests'),s=>{S.reqs=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.at-a.at);rr()},watchError('Requests')),onSnapshot(C('audit'),s=>{S.audit=s.docs.map(d=>d.data()).sort((a,b)=>b.at-a.at).slice(0,40).map(a=>[new Date(a.at).toLocaleTimeString(),a.n,a.m]);rr()},watchError('Audit log')));
  else un.push(onSnapshot(query(C('requests'),where('uid','==',uid)),s=>{S.myRequests=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.at-a.at);if(S.role=='Organization')S.orgRequests=S.myRequests;rr()},watchError(S.role=='Organization'?'Organization submissions':'My requests')));
  if(S.role=='Mentor')un.push(onSnapshot(query(C('requests'),where('type','==','mentor'),where('d.mentorId','==',uid)),s=>{S.mentorRequests=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.at-a.at);rr()},watchError('Assigned mentor sessions')));
  if(adminLoginAttempt)go('admin');else if(location.hash=='#login')go(S.role=='National admin'?'admin':S.onb?'dashboard':'onboarding');else render()}
 catch(e){const code=e.code||'unknown';S.user=null;S.authNotice=code=='permission-denied'?'Authentication succeeded, but Firebase denied access to your CIX profile. Confirm the deployed CIX rules in cixv1-c6794, then sign in again. Your Authentication account may already have been created; do not register it again.':'Authentication succeeded, but CIX could not load your profile ('+code+'). Check the Firestore database and deployed CIX rules in cixv1-c6794, then sign in again.';toast(S.authNotice);if(auth.currentUser){try{await so(auth)}catch(signOutError){S.authNotice+=' Sign-out also failed ('+(signOutError.code||signOutError.message)+'); reload after restoring your connection.'}}render()}});
