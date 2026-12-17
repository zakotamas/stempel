// @ts-nocheck
'use strict';
const K='muszak1',$=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const p2=n=>String(n).padStart(2,'0'),ld=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const td=()=>ld(new Date()),hm=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())};
const f2m=s=>{if(!s||!s.includes(':'))return 0;const[a,b]=s.split(':');return +a*60+ +b};
const Hl=m=>(m<0?'-':'')+Math.floor(Math.abs(m)/60)+' ó '+p2(Math.abs(m)%60)+' p';
const Hc=m=>{const a=Math.abs(m);return(m<0?'−':'+')+Math.floor(a/60)+':'+p2(a%60)};
const Hd=m=>Math.floor(m/60)+':'+p2(m%60)+' ó';
const DF={ymd:['ÉÉÉÉ.HH.NN.',(y,m,d)=>`${y}.${m}.${d}.`],dmy:['NN.HH.ÉÉÉÉ',(y,m,d)=>`${d}.${m}.${y}`],mdy:['HH/NN/ÉÉÉÉ',(y,m,d)=>`${m}/${d}/${y}`],iso:['ÉÉÉÉ-HH-NN',(y,m,d)=>`${y}-${m}-${d}`]};
const fd=s=>{if(!s)return'–';const[y,m,d]=s.split('-');return DF[db.co.df||'ymd'][1](y,m,d)};
const fdt=ts=>{const d=new Date(ts);return fd(ld(d))+' '+p2(d.getHours())+':'+p2(d.getMinutes())};
const wk=s=>new Date(s+'T12:00').toLocaleDateString(typeof LANG!=='undefined'&&LANG==='de'?'de':'hu',{weekday:'short'});
const DEF_WD=[1,2,3,4,5];
const fmtWD=arr=>{
 if(typeof fmtWorkDaysLang==='function')return fmtWorkDaysLang(arr,DEF_WD);
 const a=(Array.isArray(arr)&&arr.length?arr:DEF_WD);
 return a.join(', ');
};
const wd=(a,b,uDays=DEF_WD)=>{const days=Array.isArray(uDays)&&uDays.length?uDays:DEF_WD;let n=0;for(const d=new Date(a+'T12:00'),e=new Date(b+'T12:00');d<=e;d.setDate(d.getDate()+1)){if(days.includes(d.getDay()))n++}return n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROLE={admin:'Admin',vezeto:'Vezető',dolgozo:'Dolgozó'};
const LT=['Szabadság','Betegszabadság','Igazolt távollét','Egyéb kieső nap'];
const DEPT=['Raktár','Könyvelés','Beszerzés','Értékesítés'];
const DEF_IN='Üdvözlünk, {nev}! Köszönjük, hogy megérkeztél, jó munkát kívánunk!';
const DEF_OUT='Köszönjük, hogy ma is itt voltál, {nev}! További szép napot kívánunk!';
const XL_HEADERS=['Név','E-mail','Szerepkör','Részleg','Heti óra','Munkanapok','Műszakkezdés','Műszakvége','Éves szabadság','Dátum','Érkezés','Távozás','Távollét típus','Távollét tól','Távollét ig','Távollét státusz','Megjegyzés'];
const PER=20;
let db=JSON.parse(localStorage[K]||'null'),me=null,page='dash',yr=new Date().getFullYear(),pgs={},showAllToday=false,qrBanner=null,wallMode='post';

const sv=()=>{try{localStorage[K]=JSON.stringify(db)}catch(e){toast('A tárhely megtelt (túl nagy fájl)!')}};
const log=m=>{db.log.unshift({t:Date.now(),by:me?me.name:'rendszer',m});pgs.g=1;sv()};
const U=id=>db.users.find(u=>u.id===id)||{name:'(törölt)',mgrs:[],workDays:[...DEF_WD]};
const mgr=()=>me.role!=='dolgozo',adm=()=>me.role==='admin';
/* 1. Az admin felhasználót csak az admin jogosultság lássa */
const vis=u=>{
 if(!u||!u.id)return adm();
 if(u.role==='admin'&&!adm())return false;
 return adm()||u.id===me.id||u.role!=='dolgozo'||!u.mgrs.length||u.mgrs.includes(me.id);
};
const VU=()=>db.users.filter(vis);
const canEd=u=>adm()||u.role!=='admin';
const canEditShift=()=>adm()||mgr();
const toast=(tx,ms=2800)=>{const e=$('#toast');e.textContent=tx;e.className='on';clearTimeout(e._t);e._t=setTimeout(()=>e.className='',ms)};

function mig(){
 db.wall=db.wall||(db.chat||[]).map(m=>({id:uid(),u:m.u,t:m.t,m:m.m}));delete db.chat;
 db.wall.forEach(p=>{
  p.type=p.type||'post';
  p.reads=p.reads||{};
  if(p.type==='poll'){
   p.opts=Array.isArray(p.opts)&&p.opts.length?p.opts:['Ott leszek','Nem leszek ott'];
   p.votes=p.votes||{};
   p.multi=!!p.multi;
  }else{
   p.acks=p.acks||{};
  }
 });
 db.co.df=db.co.df||'ymd';
 db.co.qrInMsg=db.co.qrInMsg??DEF_IN;
 db.co.qrOutMsg=db.co.qrOutMsg??DEF_OUT;
 if(db.co.leaveDoc===undefined)db.co.leaveDoc=null;
 db.users.forEach(u=>{
  u.weekH=u.weekH??40;
  u.mgrs=u.mgrs||[];
  u.dept=u.dept||'';
  if(!Array.isArray(u.workDays)||!u.workDays.length)u.workDays=[...DEF_WD];
  if(u.shiftStart===undefined)u.shiftStart='07:00';
  if(u.shiftEnd===undefined)u.shiftEnd='16:00';
 });
 sv();
}
function seed(co,admin){db={co:{qrInMsg:DEF_IN,qrOutMsg:DEF_OUT,leaveDoc:null,...co},users:[admin],att:[],leaves:[],log:[],wall:[]};mig()}
function demo(){
 const mk=(name,email,role,c,dept,shiftStart='07:00',shiftEnd='16:00',workDays=DEF_WD)=>({id:uid(),name,email,pw:email.split('@')[0],role,active:true,leave:25,weekH:40,dept,shiftStart,shiftEnd,workDays:[...workDays],mgrs:[],theme:'light',color:c});
 seed({name:'Demo Kft.',logo:'',qr:uid()+uid(),autoH:12,df:'ymd'},mk('Kovács Anna','admin@demo.hu','admin','#2f6f62','','07:00','16:00'));
 db.users.push(
  mk('Szabó Péter','vezeto@demo.hu','vezeto','#3a5a99','Raktár','07:00','16:00'),
  mk('Nagy Éva','dolgozo@demo.hu','dolgozo','#a3476b','Raktár','07:00','16:00'),
  mk('Tóth Gábor','gabor@demo.hu','dolgozo','#b0702a','Könyvelés','08:00','16:30'),
  mk('Horváth Eszter','eszter@demo.hu','dolgozo','#2b7a78','Értékesítés','08:00','16:30'),
  mk('Varga Balázs','balazs@demo.hu','dolgozo','#6c5ce7','Beszerzés','07:30','16:00'),
  mk('Molnár Zsófia','zsofia@demo.hu','dolgozo','#d97706','Raktár','07:00','16:00')
 );
 const d=new Date();let n=0;
 while(n<60){d.setDate(d.getDate()-1);if(d.getDay()&&d.getDay()<6){n++;const ds=ld(d);
  db.users.slice(1).forEach(u=>{if(Math.random()<.9){const s=7+Math.floor(Math.random()*2),e=15+Math.floor(Math.random()*3);
   db.att.push({id:uid(),u:u.id,d:ds,in:`0${s}:${['00','15','30'][n%3]}`,out:`${e}:${['00','20','45'][n%3]}`})}})}}
 const y=new Date();y.setDate(y.getDate()+14);const z=new Date(y);z.setDate(z.getDate()+4);
 db.leaves.push({id:uid(),u:db.users[2].id,from:ld(y),to:ld(z),type:LT[0],status:'függőben',note:'Családi nyaralás'});
 db.wall.push(
  {id:uid(),type:'post',u:db.users[1].id,t:Date.now()-3600000,m:'Üdv mindenkinek! Itt olvashatjátok a fontos közleményeket. Kérjük, olvassátok el és igazoljátok vissza!',reads:{[db.users[1].id]:Date.now()-3600000},acks:{}},
  {id:uid(),type:'poll',u:db.users[1].id,t:Date.now(),m:'Karácsonyi Party 2026. december 22-én!\nKérem jelezze, aki szívesen részt venne:',opts:['Ott leszek','Nem leszek ott'],multi:false,reads:{[db.users[1].id]:Date.now()},votes:{}}
 );
 sv();
}
if(!db)demo();mig();

/* Üzenőfal olvasatlan / visszaigazolatlan számlálója */
function isWallPending(p){
 if(!me)return false;
 if(p.u===me.id)return false;
 const isRead=!!(p.reads&&p.reads[me.id]);
 if(!isRead)return true;
 if(p.type==='poll'){
  const v=p.votes&&p.votes[me.id];
  return !(Array.isArray(v)?v.length>0:typeof v==='number');
 }
 return !(p.acks&&p.acks[me.id]);
}
function wallUnreadCount(){
 if(!me||!db||!db.wall)return 0;
 return db.wall.filter(isWallPending).length;
}
function markWallRead(){
 if(!me||!db||!db.wall)return;
 let changed=false;
 const now=Date.now();
 db.wall.forEach(p=>{
  p.reads=p.reads||{};
  if(!p.reads[me.id]){
   p.reads[me.id]=now;
   changed=true;
  }
 });
 if(changed)sv();
}

function theme(){const u=me||{};document.documentElement.dataset.theme=u.theme||'light';
 document.documentElement.style.setProperty('--a',u.color||'#2f6f62')}
const logo=()=>db.co.logo?`<img class="logo" src="${db.co.logo}" alt="${esc(db.co.name)}">`:`<div class="mark">${esc(db.co.name[0])}</div>`;

/* ---------- belépés ---------- */
function login(reg){
 theme();
 const sw=typeof langSw==='function'?`<div class="lang-wrap">${langSw()}</div>`:'';
 $('#app').innerHTML=`<div class="auth"><form class="card" onsubmit="return ${reg?'doReg':'doLogin'}(event)">${sw}${logo()}
 <h1 style="text-align:center">${esc(db.co.name)}</h1><p class="m" style="text-align:center">${reg?t('regTitle'):t('appSub')}</p>
 ${reg?`<label>${t('coName')}</label><input name="co" required><label>${t('coLogo')}</label><input type="file" name="lg" accept="image/*"><label>${t('adminName')}</label><input name="nm" required>`:''}
 <label>${t('email')}</label><input name="em" type="email" required ${reg?'':'value="admin@demo.hu"'}>
 <label>${t('pw')}</label><input name="pw" type="password" required ${reg?'':'value="admin"'}>
 <button class="b" style="width:100%;margin-top:1.2rem">${reg?t('reg'):t('login')}</button>
 <p class="m" style="text-align:center;margin-top:1rem"><a href="#" onclick="login(${!reg});return false" style="color:var(--a)">${reg?t('toLogin'):t('toReg')}</a></p>
 ${reg?'':`<p class="m" style="text-align:center;margin-top:.6rem;font-size:.78rem">${t('demoHint')}</p>`}</form></div>`}
function doLogin(e){e.preventDefault();const f=e.target,u=db.users.find(x=>x.email===f.em.value&&x.pw===f.pw.value);
 if(!u)return toast('Hibás e-mail vagy jelszó'),false;if(!u.active)return toast('A fiók szüneteltetve van'),false;
 me=u;page='dash';qrBanner=null;theme();shell();return false}
function doReg(e){e.preventDefault();const f=e.target,fin=lg=>{
 seed({name:f.co.value,logo:lg,qr:uid()+uid(),autoH:12,df:'ymd'},{id:uid(),name:f.nm.value,email:f.em.value,pw:f.pw.value,role:'admin',active:true,leave:25,weekH:40,dept:'',shiftStart:'07:00',shiftEnd:'16:00',workDays:[...DEF_WD],mgrs:[],theme:'light',color:'#2f6f62'});toast('Cég létrehozva');login()};
 const fl=f.lg.files[0];if(fl){const r=new FileReader();r.onload=()=>fin(r.result);r.readAsDataURL(fl)}else fin('');return false}
const out=()=>{me=null;qrBanner=null;login()};

/* ---------- keret ---------- */
const NAV=[['dash','◧','Áttekintés'],['clock','⏱','Beléptetés'],['att','☰','Munkaidő'],['leave','☀','Szabadság'],['stats','▥','Statisztika','m'],['users','☺','Dolgozók','m'],['log','✎','Napló','a'],['wall','▤','Üzenőfal']];
function shell(){
 const items=NAV.filter(n=>!n[3]||(n[3]==='a'?adm():mgr()));
 const wBadge=wallUnreadCount();
 const sw=typeof langSw==='function'?langSw():'';
 $('#app').innerHTML=`<div class="shell"><nav><div class="brand">${db.co.logo?`<img src="${db.co.logo}" alt="">`:''}<span>${esc(db.co.name)}</span></div>
 ${items.map(n=>`<a class="${n[0]===page?'on':''}" onclick="go('${n[0]}')"><span>${n[1]}</span><span class="nm">${typeof trNav==='function'?trNav(n[0]):n[2]}</span>${n[0]==='wall'&&wBadge>0?`<span class="nav-badge" title="${wBadge} olvasatlan / visszaigazolatlan üzenőfali bejegyzés">${wBadge}</span>`:''}</a>`).join('')}</nav>
 <main><div class="top np"><div><h1 id="ttl"></h1><div class="m">${esc(me.name)} · ${typeof trRole==='function'?trRole(me.role):ROLE[me.role]}</div></div>
 <div class="tools">${sw}<input type="color" title="${t('colorTitle')}" value="${me.color}" oninput="setC(this.value)">
 <button class="b g sm" onclick="setT()">${me.theme==='dark'?t('light'):t('dark')}</button><button class="b g sm" onclick="out()">${t('logout')}</button></div></div><div id="v"></div></main></div>`;
 view()}
function updateNavBadges(){
 const wBadge=wallUnreadCount();
 document.querySelectorAll('nav a').forEach(a=>{
  if(a.getAttribute('onclick')?.includes("'wall'")){
   let b=a.querySelector('.nav-badge');
   if(wBadge>0){
    if(!b){b=document.createElement('span');b.className='nav-badge';a.appendChild(b)}
    b.textContent=wBadge;
    b.title=`${wBadge} olvasatlan / visszaigazolatlan üzenőfali bejegyzés`;
   }else if(b){
    b.remove();
   }
  }
 });
}
const go=p=>{page=p;if(p!=='clock')qrBanner=null;shell();scrollTo(0,0)};
function setC(c){me.color=c;document.documentElement.style.setProperty('--a',c);sv()}
function setT(){me.theme=me.theme==='dark'?'light':'dark';sv();theme();shell()}
function view(){$('#ttl').textContent=typeof trNav==='function'?trNav(page):NAV.find(n=>n[0]===page)[2];$('#v').innerHTML=V[page]();
 updateNavBadges();
 if(page==='clock'&&adm()&&window.QRCode&&$('#qr'))new QRCode($('#qr'),{text:db.co.qr,width:200,height:200})}

/* ---------- számítások és jóváhagyott szabadságok összefésülése ---------- */
const mine=a=>mgr()?a.filter(x=>vis(U(x.u))):a.filter(x=>x.u===me.id);
const effStartMin=a=>{
 const raw=f2m(a.in);
 const u=U(a.u);
 if(u&&u.shiftStart){
  const sh=f2m(u.shiftStart);
  if(!isNaN(sh)&&raw<sh)return sh;
 }
 return raw;
};
const worked=a=>a.out?Math.max(0,f2m(a.out)-effStartMin(a)):0;
const dm=id=>{const u=U(id);const cnt=(Array.isArray(u.workDays)&&u.workDays.length)?u.workDays.length:5;return Math.round(((u.weekH??40)/cnt)*60)};
const ot=u=>db.att.filter(a=>a.u===u&&a.out).reduce((s,a)=>s+worked(a)-dm(u),0);
const used=(u,y=yr)=>{const usr=U(u);return db.leaves.filter(l=>l.u===u&&l.status==='jóváhagyva'&&l.type===LT[0]&&l.from.startsWith(y)).reduce((s,l)=>s+wd(l.from,l.to,usr.workDays),0)};
const late=()=>db.att.filter(a=>!a.out&&vis(U(a.u))&&(a.d<td()||f2m(hm())-f2m(a.in)>db.co.autoH*60));
const tag=s=>`<span class="tag ${s==='jóváhagyva'?'ok':s==='elutasítva'?'no':'wa'}">${s}</span>`;
const opts=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
const uopts=()=>VU().filter(u=>u.active).map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('');

function expandApprovedLeaves(list){
 const out=[];
 for(const l of list){
  if(l.status!=='jóváhagyva')continue;
  const usr=U(l.u);
  const days=(Array.isArray(usr.workDays)&&usr.workDays.length)?usr.workDays:DEF_WD;
  const start=new Date(l.from+'T12:00'),end=new Date(l.to+'T12:00');
  let guard=0;
  for(const d=new Date(start);d<=end && guard<366;d.setDate(d.getDate()+1),guard++){
   if(days.includes(d.getDay())){
    const ds=ld(d);
    out.push({id:'lv_'+l.id+'_'+ds,leaveId:l.id,u:l.u,d:ds,isLeave:true,leaveType:l.type,note:l.note||''});
   }
  }
 }
 return out;
}
function combinedAtt(yearFilter=null){
 const real=mine(db.att).filter(a=>!yearFilter||a.d.startsWith(yearFilter));
 const lvs=expandApprovedLeaves(mine(db.leaves)).filter(x=>!yearFilter||x.d.startsWith(yearFilter));
 const existingKeys=new Set(real.map(a=>a.u+'|'+a.d));
 const filteredLvs=lvs.filter(x=>!existingKeys.has(x.u+'|'+x.d));
 return [...real,...filteredLvs].sort(byD);
}

/* ---------- Excel export és import ---------- */
function triggerXlUpload(){
 const inp=$('#xlFileInp');
 if(inp){inp.value='';inp.click()}
}

function downloadEmptyExcel(){
 const sampleRows=[
  {
   'Név':'Példa Dolgozó',
   'E-mail':'pelda.dolgozo@ceg.hu',
   'Szerepkör':'dolgozo',
   'Részleg':'Raktár',
   'Heti óra':40,
   'Munkanapok':'H, K, Sze, Cs, P',
   'Műszakkezdés':'07:00',
   'Műszakvége':'16:00',
   'Éves szabadság':25,
   'Dátum':td(),
   'Érkezés':'07:00',
   'Távozás':'16:30',
   'Távollét típus':'',
   'Távollét tól':'',
   'Távollét ig':'',
   'Távollét státusz':'jóváhagyva',
   'Megjegyzés':'Mintasor – kitöltés után importálható'
  }
 ];
 if(window.XLSX){
  const wb=XLSX.utils.book_new();
  const ws=XLSX.utils.json_to_sheet(sampleRows,{header:XL_HEADERS});
  ws['!cols']=XL_HEADERS.map(h=>({wch:Math.max(14,h.length+5)}));
  XLSX.utils.book_append_sheet(wb,ws,'Adatok');
  XLSX.writeFile(wb,'sablon_import.xlsx');
  toast('Üres/mintás Excel sablon letöltve (sablon_import.xlsx)');
 }else{
  downloadCsvFallback(XL_HEADERS,sampleRows.map(r=>XL_HEADERS.map(h=>r[h]??'')),'sablon_import.csv');
 }
}

function exportFilledExcel(){
 const rows=[];
 const visibleUsers=VU();
 const userMap=new Map(visibleUsers.map(u=>[u.id,u]));

 mine(db.att).slice().sort(byD).forEach(a=>{
  const u=userMap.get(a.u)||U(a.u);
  if(u.role==='admin'&&!adm())return;
  const w=a.out?worked(a):0;
  const over=a.out?w-dm(a.u):0;
  rows.push({
   'Név':u.name||'',
   'E-mail':u.email||'',
   'Szerepkör':u.role||'dolgozo',
   'Részleg':u.dept||'',
   'Heti óra':u.weekH??40,
   'Munkanapok':fmtWD(u.workDays),
   'Műszakkezdés':u.shiftStart||'07:00',
   'Műszakvége':u.shiftEnd||'16:00',
   'Éves szabadság':u.leave??25,
   'Dátum':a.d||'',
   'Érkezés':a.in||'',
   'Távozás':a.out||'',
   'Ledolgozott':a.out?Hd(w):'nyitott',
   'Túlóra':a.out?Hc(over):'',
   'Túlóra (óra)':a.out?+(over/60).toFixed(2):'',
   'Távollét típus':'',
   'Távollét tól':'',
   'Távollét ig':'',
   'Távollét státusz':'',
   'Megjegyzés':''
  });
 });

 mine(db.leaves).slice().sort((a,b)=>b.from.localeCompare(a.from)).forEach(l=>{
  const u=userMap.get(l.u)||U(l.u);
  if(u.role==='admin'&&!adm())return;
  rows.push({
   'Név':u.name||'',
   'E-mail':u.email||'',
   'Szerepkör':u.role||'dolgozo',
   'Részleg':u.dept||'',
   'Heti óra':u.weekH??40,
   'Munkanapok':fmtWD(u.workDays),
   'Műszakkezdés':u.shiftStart||'07:00',
   'Műszakvége':u.shiftEnd||'16:00',
   'Éves szabadság':u.leave??25,
   'Dátum':l.from||'',
   'Érkezés':'',
   'Távozás':'',
   'Ledolgozott':'',
   'Túlóra':'',
   'Túlóra (óra)':'',
   'Távollét típus':l.type||'',
   'Távollét tól':l.from||'',
   'Távollét ig':l.to||'',
   'Távollét státusz':l.status||'',
   'Megjegyzés':l.note||''
  });
 });

 if(!rows.length){
  visibleUsers.forEach(u=>{
   rows.push({
    'Név':u.name||'',
    'E-mail':u.email||'',
    'Szerepkör':u.role||'dolgozo',
    'Részleg':u.dept||'',
    'Heti óra':u.weekH??40,
    'Munkanapok':fmtWD(u.workDays),
    'Műszakkezdés':u.shiftStart||'07:00',
    'Műszakvége':u.shiftEnd||'16:00',
    'Éves szabadság':u.leave??25,
    'Dátum':'',
    'Érkezés':'',
    'Távozás':'',
    'Ledolgozott':'',
    'Túlóra':'',
    'Túlóra (óra)':'',
    'Távollét típus':'',
    'Távollét tól':'',
    'Távollét ig':'',
    'Távollét státusz':'',
    'Megjegyzés':''
   });
  });
 }

 const expHeaders=[...XL_HEADERS.slice(0,12),'Ledolgozott','Túlóra','Túlóra (óra)',...XL_HEADERS.slice(12)];
 const safeSlug=(db.co.name||'ceg').toLowerCase().replace(/[^a-z0-9áéíóöőúüű]+/gi,'_').replace(/^_|_$/g,'');
 const fname=`${safeSlug||'ceg'}_munkaido_tulora_${td()}.xlsx`;

 if(window.XLSX){
  const wb=XLSX.utils.book_new();
  const ws=XLSX.utils.json_to_sheet(rows,{header:expHeaders});
  ws['!cols']=expHeaders.map(h=>({wch:Math.max(14,h.length+5)}));
  XLSX.utils.book_append_sheet(wb,ws,'Kimutatas');

  const sumRows=visibleUsers.filter(u=>u.active).map(u=>{
   const m=ot(u.id);
   return{
    'Név':u.name,
    'E-mail':u.email,
    'Részleg':u.dept||'–',
    'Munkanapok':fmtWD(u.workDays),
    'Műszak':`${u.shiftStart||'07:00'}–${u.shiftEnd||'16:00'}`,
    'Heti munkaidő (óra)':u.weekH??40,
    'Túlóra (óra:perc)':Hl(m),
    'Túlóra (tizedes óra)':+(m/60).toFixed(2),
    'Szabadság kivéve (nap)':used(u.id),
    'Éves szabadság (nap)':u.leave??25
   };
  });
  const wsSum=XLSX.utils.json_to_sheet(sumRows);
  wsSum['!cols']=[{wch:22},{wch:26},{wch:16},{wch:18},{wch:14},{wch:18},{wch:18},{wch:18},{wch:20},{wch:20}];
  XLSX.utils.book_append_sheet(wb,wsSum,'Tulora_osszesito');

  XLSX.writeFile(wb,fname);
  toast('Kitöltött Excel táblázat exportálva: '+fname);
 }else{
  downloadCsvFallback(expHeaders,rows.map(r=>expHeaders.map(h=>r[h]??'')),fname.replace(/\.xlsx$/i,'.csv'));
 }
}

function downloadCsvFallback(headers,matrix,filename){
 const csv=[headers,...matrix].map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(';')).join('\r\n');
 const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 toast('Letöltve: '+filename);
}

function normDateStr(val){
 if(!val&&val!==0)return'';
 if(typeof val==='number'&&window.XLSX?.SSF?.parse_date_code){
  const dt=XLSX.SSF.parse_date_code(val);
  if(dt&&dt.y&&dt.m&&dt.d)return `${dt.y}-${p2(dt.m)}-${p2(dt.d)}`;
 }
 const s=String(val).trim();
 if(!s)return'';
 if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(s)){
  const[y,m,d]=s.split('-');return `${y}-${p2(m)}-${p2(d)}`;
 }
 if(/^\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?$/.test(s)){
  const parts=s.replace(/\.$/,'').split('.').map(x=>x.trim());
  return `${parts[0]}-${p2(parts[1])}-${p2(parts[2])}`;
 }
 if(/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(s)){
  const parts=s.split(/[./-]/);
  return `${parts[2]}-${p2(parts[1])}-${p2(parts[0])}`;
 }
 const dObj=new Date(s);
 if(!isNaN(dObj))return ld(dObj);
 return'';
}

function normTimeStr(val){
 if(!val&&val!==0)return'';
 if(typeof val==='number'&&val>=0&&val<1){
  const tot=Math.round(val*24*60);
  return `${p2(Math.floor(tot/60)%24)}:${p2(tot%60)}`;
 }
 const s=String(val).trim();
 const m=s.match(/^(\d{1,2}):(\d{1,2})(?::\d{1,2})?$/);
 if(m)return `${p2(m[1])}:${p2(m[2])}`;
 return'';
}

function normRole(val){
 const s=String(val||'').trim().toLowerCase();
 if(s==='admin')return adm()?'admin':'dolgozo';
 if(s==='vezeto'||s==='vezető'||s==='manager')return'vezeto';
 return'dolgozo';
}

function importExcelFile(file){
 if(!file)return;
 if(!window.XLSX)return toast('Az Excel olvasó könyvtár nem érhető el – ellenőrizd az internetkapcsolatot');
 const reader=new FileReader();
 reader.onload=e=>{
  try{
   const data=new Uint8Array(e.target.result);
   const wb=XLSX.read(data,{type:'array'});
   const firstSheet=wb.SheetNames[0];
   const rows=XLSX.utils.sheet_to_json(wb.Sheets[firstSheet],{defval:''});
   if(!rows.length)return toast('Az Excel táblázat üres');

   let uCount=0,aCount=0,lCount=0;
   rows.forEach(raw=>{
    const row={};
    Object.keys(raw).forEach(k=>{row[String(k).trim().toLowerCase()]=raw[k]});
    const name=String(row['név']||row['nev']||row['dolgozó']||row['name']||'').trim();
    const emailRaw=String(row['e-mail']||row['email']||'').trim().toLowerCase();
    if(!name&&!emailRaw)return;

    const slug=(name||emailRaw.split('@')[0]||'dolgozo').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'')||'dolgozo';
    const domain=(db.co.name||'ceg').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'')||'ceg';
    const email=emailRaw||`${slug}@${domain}.hu`;
    const role=normRole(row['szerepkör']||row['szerepkor']||row['role']);
    const dept=String(row['részleg']||row['reszleg']||row['dept']||'').trim();
    const weekH=Math.max(1,Math.min(60,Number(row['heti óra']||row['heti ora']||row['weekh'])||40));
    const shiftStart=normTimeStr(row['műszakkezdés']||row['muszakkezdes']||row['shiftstart'])||'07:00';
    const shiftEnd=normTimeStr(row['műszakvége']||row['muszakvege']||row['shiftend'])||'16:00';
    const leave=Math.max(0,Number(row['éves szabadság']||row['eves szabadsag']||row['leave'])||25);

    let user=db.users.find(x=>x.email.toLowerCase()===email||(name&&x.name.toLowerCase()===name.toLowerCase()));
    if(!user){
     user={
      id:uid(),
      name:name||email.split('@')[0],
      email,
      pw:email.split('@')[0]||'1234',
      role,
      active:true,
      leave,
      weekH,
      dept,
      shiftStart,
      shiftEnd,
      workDays:[...DEF_WD],
      mgrs:[],
      theme:'light',
      color:'#2f6f62'
     };
     db.users.push(user);
     uCount++;
    }else{
     if(name)user.name=name;
     if(dept)user.dept=dept;
     if(row['heti óra']!==''||row['heti ora']!=='')user.weekH=weekH;
     if(row['műszakkezdés']||row['muszakkezdes'])user.shiftStart=shiftStart;
     if(row['műszakvége']||row['muszakvege'])user.shiftEnd=shiftEnd;
     if(row['éves szabadság']!==''||row['eves szabadság']!=='')user.leave=leave;
     if(role!=='admin'||adm())user.role=role;
    }

    const dStr=normDateStr(row['dátum']||row['datum']||row['date']);
    const inStr=normTimeStr(row['érkezés']||row['erkezes']||row['in']);
    const outStr=normTimeStr(row['távozás']||row['tavozas']||row['out']);
    const note=String(row['megjegyzés']||row['megjegyzes']||row['note']||'').trim();

    if(dStr&&(inStr||outStr)){
     const existingAtt=db.att.find(x=>x.u===user.id&&x.d===dStr);
     if(existingAtt){
      if(inStr)existingAtt.in=inStr;
      if(outStr)existingAtt.out=outStr;
     }else{
      db.att.push({id:uid(),u:user.id,d:dStr,in:inStr||'08:00',out:outStr||''});
     }
     aCount++;
    }

    const lvTypeRaw=String(row['távollét típus']||row['tavollet tipus']||row['szabadság típus']||'').trim();
    const lvFrom=normDateStr(row['távollét tól']||row['tavollet tol']||row['tól']||row['tol']);
    const lvTo=normDateStr(row['távollét ig']||row['tavollet ig']||row['ig'])||lvFrom;
    const lvStatusRaw=String(row['távollét státusz']||row['tavollet statusz']||row['státusz']||'jóváhagyva').trim().toLowerCase();
    const lvStatus=['jóváhagyva','elutasítva','függőben'].includes(lvStatusRaw)?lvStatusRaw:'jóváhagyva';
    const matchedType=LT.find(x=>x.toLowerCase()===lvTypeRaw.toLowerCase())||(lvTypeRaw||LT[0]);

    if(lvFrom&&(lvTypeRaw||row['távollét tól']||row['tavollet tol'])){
     db.leaves.push({
      id:uid(),
      u:user.id,
      from:lvFrom,
      to:lvTo>=lvFrom?lvTo:lvFrom,
      type:matchedType,
      status:lvStatus,
      note
     });
     lCount++;
    }
   });

   log(`Excel importálás (${file.name}): ${uCount} új dolgozó, ${aCount} munkaidő-bejegyzés, ${lCount} távollét`);
   sv();
   view();
   toast(`Importálva: ${uCount} dolgozó, ${aCount} munkaidő, ${lCount} távollét`,4200);
  }catch(err){
   toast('Hiba az Excel fájl beolvasásakor');
  }
 };
 reader.readAsArrayBuffer(file);
}

/* ---------- lapozó és lista ---------- */
const sp=(k,n)=>{pgs[k]=n;view()};
const slice=(k,a)=>{const pc=Math.max(1,Math.ceil(a.length/PER)),c=Math.min(pgs[k]||1,pc);return a.slice((c-1)*PER,c*PER)};
function pager(k,n){const pc=Math.ceil(n/PER);if(pc<2)return'';const c=Math.min(pgs[k]||1,pc),s=Math.max(1,Math.min(c-1,pc-2)),e=Math.min(pc,s+2);
 let h=`<div class="pg"><button class="pb" ${c<2?'disabled':''} onclick="sp('${k}',${c-1})" aria-label="Előző oldal">‹</button>`;
 for(let i=s;i<=e;i++)h+=`<button class="pb ${i===c?'on':''}" onclick="sp('${k}',${i})">${i}</button>`;
 return h+`<button class="pb" ${c>=pc?'disabled':''} onclick="sp('${k}',${c+1})" aria-label="Következő oldal">›</button></div><div class="m" style="text-align:center">${n} ${t('entries')} · ${c}/${pc}. ${t('page')}</div>`}
function lst(k,a,Hd_,f,nm,ed){const rows=slice(k,a);
 return `<div class="al ${nm?'':'nn'} ${ed?'ed':''}"><div class="ar ah"><span class="d">${Hd_[0]}</span>${nm?`<span class="n">${Hd_[1]}</span>`:''}<span class="t">${Hd_[2]}</span><span class="w">${Hd_[3]}</span><span class="o">${Hd_[4]}</span></div>
 ${rows.map(x=>{const c=f(x);return `<div class="ar ${x.isLeave?'is-leave':''}"><span class="d">${c.d}</span>${nm?`<span class="n">${c.n}</span>`:''}<span class="t">${c.t}</span><span class="w">${c.w}</span><span class="o">${c.o}</span>${ed?`<span class="x">${c.x||''}</span>`:''}</div>`}).join('')||'<p class="m" style="padding:1rem 0">Nincs adat.</p>'}</div>${pager(k,a.length)}`}
const AH=['Dátum','Dolgozó','Munkaidő','Ledolgozott','Túlóra'];
const af=x=>{
 if(x.isLeave){
  return{
   d:`<b>${fd(x.d)}</b><small>${wk(x.d)}</small>`,
   n:esc(U(x.u).name),
   t:`<span class="tag lv">☀ ${esc(x.leaveType)}</span>${x.note?`<small>${esc(x.note)}</small>`:''}`,
   w:'Igazolt nap',
   o:`<span class="m">0:00</span>`,
   x:`<span class="m" title="Szabadság menüből automatikusan szinkronizálva" style="font-size:.78rem">Auto</span>`
  };
 }
 const w=worked(x),o=w-dm(x.u);
 const u=U(x.u);
 const adjusted=x.out&&u.shiftStart&&f2m(x.in)<f2m(u.shiftStart);
 return{
  d:`<b>${fd(x.d)}</b><small>${wk(x.d)}</small>`,
  n:esc(u.name),
  t:`${x.in} <i>→</i> ${x.out||'<em class="tag wa">nyitott</em>'}${adjusted?`<small>Számítva: ${esc(u.shiftStart)}-tól</small>`:''}`,
  w:x.out?Hd(w):'–',
  o:x.out?`<em class="ch ${o<0?'no':'ok'}">${Hc(o)}</em>`:'',
  x:`<button class="ib" aria-label="Szerkesztés" onclick="editA('${x.id}')">✎</button><button class="ib d" aria-label="Törlés" onclick="delA('${x.id}')">🗑</button>`
 };
};
const byD=(a,b)=>b.d.localeCompare(a.d)||(b.in||'00:00').localeCompare(a.in||'00:00');

/* ---------- Üzenőfal segédek (szavazás + olvasás + visszaigazolás) ---------- */
function renderWallForm(){
 return `<div class="card np">
  <div class="wall-tabs">
   <button type="button" class="wall-tab ${wallMode==='post'?'on':''}" onclick="wallMode='post';view()">📢 Új közlemény</button>
   <button type="button" class="wall-tab ${wallMode==='poll'?'on':''}" onclick="wallMode='poll';view()">📊 Szavazás indítása</button>
  </div>
  ${wallMode==='post'?`
  <form onsubmit="return postWall(event,'post')">
   <textarea name="m" rows="3" required placeholder="Írd ide a fontos közleményt (a dolgozók vissza tudják igazolni, hogy elolvasták és elfogadták)…"></textarea>
   <button class="b" style="margin-top:.7rem">Közlemény közzététele</button>
  </form>`:`
  <form onsubmit="return postWall(event,'poll')">
   <label style="margin-top:0">Szavazás kérdése / leírása</label>
   <textarea name="m" rows="3" required placeholder="Pl.: Karácsonyi Party 2026. december 22-én!&#10;Kérem jelezze, aki szívesen részt venne:"></textarea>
   <label>Válaszlehetőségek</label>
   <div id="pollOpts">
    <div class="poll-opt-row"><input name="opt" required value="Ott leszek" placeholder="1. opció"><button type="button" class="ib d" aria-label="Törlés" onclick="remPollOpt(this)">✕</button></div>
    <div class="poll-opt-row"><input name="opt" required value="Nem leszek ott" placeholder="2. opció"><button type="button" class="ib d" aria-label="Törlés" onclick="remPollOpt(this)">✕</button></div>
   </div>
   <div style="display:flex;gap:.6rem;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:.4rem">
    <button type="button" class="b g sm" onclick="addPollOpt()">+ Opció hozzáadása</button>
    <label class="ck" style="margin:0;font-size:.88rem"><input type="checkbox" name="multi"> Több válasz is jelölhető</label>
   </div>
   <button class="b" style="margin-top:.8rem">Szavazás közzététele</button>
  </form>`}
 </div>`;
}

function addPollOpt(){
 const box=$('#pollOpts');
 if(!box)return;
 const div=document.createElement('div');
 div.className='poll-opt-row';
 div.innerHTML=`<input name="opt" required placeholder="${box.children.length+1}. opció"><button type="button" class="ib d" aria-label="Törlés" onclick="remPollOpt(this)">✕</button>`;
 box.appendChild(div);
 div.querySelector('input').focus();
}
function remPollOpt(btn){
 const box=btn.parentElement?.parentElement;
 if(!box||box.children.length<=2)return toast('Legalább 2 válaszlehetőség szükséges');
 btn.parentElement.remove();
}

function postWall(e,type){
 e.preventDefault();
 const f=e.target;
 const item={
  id:uid(),
  type,
  u:me.id,
  t:Date.now(),
  m:f.m.value.trim(),
  reads:{[me.id]:Date.now()}
 };
 if(type==='poll'){
  const opts=[...f.querySelectorAll('[name=opt]')].map(i=>i.value.trim()).filter(Boolean);
  if(opts.length<2)return toast('Adj meg legalább 2 válaszlehetőséget'),false;
  item.opts=opts;
  item.multi=!!f.multi?.checked;
  item.votes={};
  log('Üzenőfal: új szavazás indítva');
 }else{
  item.acks={};
  log('Üzenőfal: új közlemény közzétéve');
 }
 db.wall.push(item);
 sv();view();toast(type==='poll'?'Szavazás közzétéve':'Közlemény közzétéve');
 return false;
}

function ackPost(id){
 const p=db.wall.find(x=>x.id===id);
 if(!p)return;
 p.reads=p.reads||{};
 p.acks=p.acks||{};
 const now=Date.now();
 if(!p.reads[me.id])p.reads[me.id]=now;
 p.acks[me.id]=now;
 sv();view();toast('Visszaigazolás rögzítve');
}

function votePoll(id,idx){
 const p=db.wall.find(x=>x.id===id);
 if(!p||p.type!=='poll')return;
 p.reads=p.reads||{};
 p.votes=p.votes||{};
 const now=Date.now();
 if(!p.reads[me.id])p.reads[me.id]=now;
 if(p.multi){
  const cur=Array.isArray(p.votes[me.id])?[...p.votes[me.id]]:(typeof p.votes[me.id]==='number'?[p.votes[me.id]]:[]);
  const pos=cur.indexOf(idx);
  if(pos>=0)cur.splice(pos,1);else cur.push(idx);
  if(cur.length)p.votes[me.id]=cur;else delete p.votes[me.id];
 }else{
  p.votes[me.id]=[idx];
 }
 sv();view();toast('Szavazatod rögzítve');
}

function renderWallPost(p,wasPending){
 const isPoll=p.type==='poll';
 const reads=p.reads||{};
 const targetUsers=VU().filter(u=>u.active&&u.id!==p.u);
 const readUsers=targetUsers.filter(u=>reads[u.id]);
 const unreadUsers=targetUsers.filter(u=>!reads[u.id]);

 let bodyHtml='';
 if(isPoll){
  const votes=p.votes||{};
  const myRaw=votes[me.id];
  const myVotes=Array.isArray(myRaw)?myRaw:(typeof myRaw==='number'?[myRaw]:[]);
  const counts=p.opts.map((_,idx)=>Object.values(votes).filter(v=>Array.isArray(v)?v.includes(idx):v===idx).length);
  const totalVoters=Object.keys(votes).filter(uid_=>Array.isArray(votes[uid_])?votes[uid_].length>0:typeof votes[uid_]==='number').length;
  const totalTicks=counts.reduce((a,b)=>a+b,0);

  bodyHtml=`<div class="poll-box">
   ${p.opts.map((opt,idx)=>{
    const c=counts[idx];
    const pct=totalTicks?Math.round(c/totalTicks*100):0;
    const voted=myVotes.includes(idx);
    return `<button type="button" class="poll-choice ${voted?'voted':''}" onclick="votePoll('${p.id}',${idx})">
     <span class="pfill" style="width:${pct}%"></span>
     <span class="plbl">${voted?'✓ ':''}${esc(opt)}</span>
     <span class="pcnt">${c} szavazat (${pct}%)</span>
    </button>`;
   }).join('')}
   <div class="m" style="font-size:.8rem;margin-top:.15rem">Összesen <b>${totalVoters}</b> fő szavazott${p.multi?' · Több válasz is jelölhető':''}</div>
  </div>`;
 }else{
  const acks=p.acks||{};
  const myAck=acks[me.id];
  bodyHtml=`<div class="ack-bar">
   ${myAck?`<span class="ack-done">✓ Elolvastam, megértettem és elfogadtam (${fdt(myAck)})</span>`:
   `<button type="button" class="b sm" onclick="ackPost('${p.id}')">✓ Elolvastam, megértettem és elfogadom</button>`}
  </div>`;
 }

 let mgrHtml='';
 if(mgr()){
  if(isPoll){
   const votes=p.votes||{};
   const nonVoters=targetUsers.filter(u=>{
    const v=votes[u.id];
    return !(Array.isArray(v)?v.length>0:typeof v==='number');
   });
   mgrHtml=`<details class="mgr-stats">
    <summary>📊 Megtekintések és szavazatok részletezése (Olvasta: ${readUsers.length}/${targetUsers.length} fő · Szavazott: ${targetUsers.length-nonVoters.length}/${targetUsers.length} fő) ▾</summary>
    <div class="mgr-detail-grid">
     ${p.opts.map((opt,idx)=>{
      const voters=targetUsers.filter(u=>{
       const v=votes[u.id];
       return Array.isArray(v)?v.includes(idx):v===idx;
      });
      return `<div><b>„${esc(opt)}” (${voters.length} fő):</b>${voters.length?voters.map(u=>esc(u.name)).join(', '):'<span class="m">Még senki</span>'}</div>`;
     }).join('')}
     <div><b>Még nem szavazott (${nonVoters.length} fő):</b>${nonVoters.length?nonVoters.map(u=>esc(u.name)).join(', '):'<span class="m">Mindenki szavazott</span>'}</div>
     <div><b>Elolvasta (${readUsers.length} fő):</b>${readUsers.length?readUsers.map(u=>`${esc(u.name)} <span class="m">(${fdt(reads[u.id])})</span>`).join(', '):'<span class="m">Még senki</span>'}</div>
     ${unreadUsers.length?`<div><b>Még nem olvasta (${unreadUsers.length} fő):</b>${unreadUsers.map(u=>esc(u.name)).join(', ')}</div>`:''}
    </div>
   </details>`;
  }else{
   const acks=p.acks||{};
   const ackedUsers=targetUsers.filter(u=>acks[u.id]);
   mgrHtml=`<details class="mgr-stats">
    <summary>👁 Olvasás és visszaigazolás állapota (Olvasta: ${readUsers.length}/${targetUsers.length} · Visszaigazolta: ${ackedUsers.length}/${targetUsers.length}) ▾</summary>
    <div class="mgr-detail-grid">
     <div><b>✓ Visszaigazolta és elfogadta (${ackedUsers.length} fő):</b>${ackedUsers.length?ackedUsers.map(u=>`${esc(u.name)} <span class="m">(${fdt(acks[u.id])})</span>`).join(', '):'<span class="m">Még senki</span>'}</div>
     <div><b>⏳ Elolvasta, de még nem igazolta vissza (${readUsers.filter(u=>!acks[u.id]).length} fő):</b>${readUsers.filter(u=>!acks[u.id]).length?readUsers.filter(u=>!acks[u.id]).map(u=>`${esc(u.name)} <span class="m">(${fdt(reads[u.id])})</span>`).join(', '):'<span class="m">Nincs ilyen</span>'}</div>
     <div><b>Még nem olvasta (${unreadUsers.length} fő):</b>${unreadUsers.length?unreadUsers.map(u=>esc(u.name)).join(', '):'<span class="m">Mindenki elolvasta</span>'}</div>
    </div>
   </details>`;
  }
 }

 return `<div class="card post ${wasPending?'unread-post':''}">
  <div class="ph">
   <div>
    <div style="display:flex;align-items:center;gap:.45rem;flex-wrap:wrap">
     <b>${esc(U(p.u).name)}</b>
     <span class="tag ${isPoll?'lv':''}">${isPoll?'📊 Szavazás':'📢 Közlemény'}</span>
     ${wasPending?'<span class="tag wa">Új / Teendő</span>':''}
    </div>
    <div class="m">${fdt(p.t)}${p.ed?' · szerkesztve':''}</div>
   </div>
   ${mgr()?`<div style="white-space:nowrap"><button class="ib" aria-label="Szerkesztés" onclick="editP('${p.id}')">✎</button><button class="ib d" aria-label="Törlés" onclick="delP('${p.id}')">🗑</button></div>`:''}
  </div>
  <p>${esc(p.m).replace(/\n/g,'<br>')}</p>
  ${bodyHtml}
  ${mgrHtml}
 </div>`;
}

/* ---------- nézetek ---------- */
const V={
dash(){const t_=td(),act=db.att.filter(a=>a.d===t_);
 if(!mgr()){
  const a=act.find(x=>x.u===me.id);
  const myTodayLeave=db.leaves.find(l=>l.u===me.id&&l.status==='jóváhagyva'&&l.from<=t_&&l.to>=t_);
  const n=combinedAtt(String(yr));
  return `<div class="grid">
  <button class="kpi tap" onclick="go('clock')"><span class="m">Ma</span><b>${a?(a.out?'Lezárva':'Bent vagy'):myTodayLeave?esc(myTodayLeave.type):'Nem kezdted el'}</b><span class="m">${a?a.in+(a.out?' → '+a.out:''):myTodayLeave?'Jóváhagyott távollét':'Koppints a kezdéshez'}</span></button>
  <div class="kpi"><span class="m">Szabadság hátra</span><b>${me.leave-used(me.id)} nap</b><span class="m">${used(me.id)} kivéve / ${me.leave}</span></div>
  <div class="kpi"><span class="m">Túlóra összesen</span><b>${Hl(ot(me.id))}</b><span class="m">Műszak: ${esc(me.shiftStart||'07:00')}–${esc(me.shiftEnd||'16:00')} · ${fmtWD(me.workDays)}</span></div></div>
  <div class="card"><h2>Utolsó napok</h2>${lst('l',n,AH,af,false,false)}</div>`}

 const emp=VU().filter(u=>u.active),inn=u=>act.find(a=>a.u===u.id),away=u=>db.leaves.find(l=>l.u===u.id&&l.status==='jóváhagyva'&&l.from<=t_&&l.to>=t_),al=late();
 const hasMore=emp.length>5;
 const visibleEmp=(hasMore&&!showAllToday)?emp.slice(0,5):emp;
 const doc=db.co.leaveDoc;

 return `${al.map(a=>`<div class="alert"><span>⚠ <b>${esc(U(a.u).name)}</b> nem zárta le a(z) ${fd(a.d)} napját (kezdés: ${a.in}).</span><button class="b sm np" onclick="editA('${a.id}')">Javítás</button></div>`).join('')}
 <div class="grid"><div class="kpi"><span class="m">Bent van</span><b>${emp.filter(u=>inn(u)&&!inn(u).out).length}</b></div>
 <div class="kpi"><span class="m">Még nem kezdte el</span><b>${emp.filter(u=>!inn(u)&&!away(u)).length}</b></div>
 <div class="kpi"><span class="m">Távol (szabadság / beteg)</span><b>${emp.filter(away).length}</b></div>
 <div class="kpi"><span class="m">Függő kérelem</span><b>${mine(db.leaves).filter(l=>l.status==='függőben').length}</b></div></div>

 <div class="card"><h2>Mai állapot <span class="m" style="font-weight:400">(${emp.length} fő)</span></h2>
 ${visibleEmp.map(u=>{
  const a=inn(u),lv=away(u);
  return `<div class="pr"><div><b>${esc(u.name)}</b><div class="m">${u.dept?esc(u.dept)+' · ':''}Műszak: ${esc(u.shiftStart||'07:00')}–${esc(u.shiftEnd||'16:00')} · ${fmtWD(u.workDays)}</div></div>
  <span class="m">${a?a.in+' → '+(a.out||'–'):lv?esc(lv.type):''}</span>
  ${a?(a.out?'<span class="tag">Hazament</span>':'<span class="tag ok">Bent</span>'):lv?`<span class="tag lv">☀ ${esc(lv.type)}</span>`:'<span class="tag no">Nincs itt</span>'}</div>`
 }).join('')}
 ${hasMore?`<button type="button" class="more-btn np" onclick="showAllToday=!showAllToday;view()">
  ${showAllToday?'▲ Kevesebb megjelenítése':`▼ Több megjelenítése (+${emp.length-5} fő)`}
 </button>`:''}
 </div>

 <div class="card np">
  <h2>Szabadság nyomtatvány feltöltése</h2>
  <p class="m" style="margin-bottom:.8rem">A feltöltött sablon a <b>Szabadság</b> menüpont „Nyomtatás” gombjával minden dolgozó számára közvetlenül kinyomtatható. Új fájl feltöltése automatikusan felülírja a korábbit.</p>
  <div class="dropzone" id="dz" onclick="$('#docInp').click()" ondragover="dzOver(event,true)" ondragleave="dzOver(event,false)" ondrop="dzDrop(event)">
   <input type="file" id="docInp" hidden accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.txt" onchange="handleDocFile(this.files[0])">
   <span class="dz-ico">📄</span>
   <p>${doc?'Kattints vagy húzz ide egy új fájlt a jelenlegi felülírásához':'Húzd ide a szabadság nyomtatványt, vagy kattints a tallózáshoz'}</p>
   <small>PDF, Word (.doc/.docx) vagy képformátum · Egyszerre 1 dokumentum tárolható</small>
  </div>
  ${doc?`<div class="file-pill">
   <div class="fp-info">
    <span style="font-size:1.4rem">📎</span>
    <div>
     <div class="fp-name">${esc(doc.name)}</div>
     <div class="m" style="font-size:.78rem">Feltöltve: ${fdt(doc.uploadedAt)} · ${esc(doc.by)} (${Math.max(1,Math.round(doc.size/1024))} KB)</div>
    </div>
   </div>
   <div class="fp-acts">
    <button type="button" class="b g sm" onclick="printLeaveForm()">🖨 Nyomtatás / Megnyitás</button>
    <button type="button" class="ib d" aria-label="Nyomtatvány törlése" onclick="delLeaveDoc()">🗑</button>
   </div>
  </div>`:''}
 </div>

 <div class="card"><h2>Érkezések és távollétek visszanézése</h2><div class="row"><div><label>Év (3 évre visszamenőleg)</label><select onchange="yr=+this.value;pgs.h=1;view()">${[0,1,2].map(i=>{const y=new Date().getFullYear()-i;return `<option ${y===yr?'selected':''}>${y}</option>`}).join('')}</select></div></div>
 ${lst('h',combinedAtt(String(yr)),AH,af,true,true)}</div>`},

clock(){const a=db.att.find(x=>x.u===me.id&&x.d===td()),st=a&&!a.out;
 return `<div class="card" style="text-align:center"><h2>${st?'Munka befejezése':'Munka kezdése'}</h2>
 <p class="m" style="margin-bottom:1rem">Beállított munkaidő: <b>${esc(me.shiftStart||'07:00')} – ${esc(me.shiftEnd||'16:00')}</b> · Olvasd be a faliújságon lévő QR kódot a telefonoddal.</p>
 <button class="b" onclick="scan()">QR kód beolvasása</button> <button class="b g" onclick="stamp('${db.co.qr}')">Szimulált beolvasás</button><br><video id="vd" hidden playsinline></video>
 ${qrBanner?`<div class="qr-msg"><b>${esc(qrBanner.text)}</b><span>Időpont: ${qrBanner.time}</span></div>`:''}
 </div>
 ${mgr()?`<div class="card np"><h2>QR kód beolvasási üzenetek szerkesztése</h2>
 <p class="m" style="margin-bottom:.6rem">Használd a <code>{nev}</code> kódot, ha szeretnéd, hogy a rendszer automatikusan beírja a dolgozó nevét.</p>
 <form onsubmit="return saveQrMsgs(event)">
  <label>Üdvözlő üzenet munkakezdéskor (érkezés)</label>
  <input name="inMsg" required value="${esc(db.co.qrInMsg)}">
  <label>Elköszönő üzenet munka befejezésekor (távozás)</label>
  <input name="outMsg" required value="${esc(db.co.qrOutMsg)}">
  <div style="margin-top:.9rem;display:flex;gap:.5rem;flex-wrap:wrap">
   <button class="b">Szövegek mentése</button>
   <button type="button" class="b g" onclick="resetQrMsgs()">Alapértelmezett visszaállítása</button>
  </div>
 </form></div>`:''}
 ${adm()?`<div class="card np" style="text-align:center"><h2>A cég QR kódja</h2><div id="qr"></div><p class="m">Nyomtasd ki és tedd ki a bejáratnál.</p><button class="b" onclick="print()">Nyomtatás</button></div>`:''}`},

att(){return `${mgr()?`<div class="card np"><h2>Be- és kijelentkezés manuális rögzítése</h2><form class="row" onsubmit="return man(event)">
 <div><label>Dolgozó</label><select name="u">${uopts()}</select></div><div><label>Dátum</label><input type="date" name="d" value="${td()}" required></div>
 <div><label>Érkezés</label><input type="time" name="i" required></div><div><label>Távozás</label><input type="time" name="o"></div>
 <div><label>Indoklás</label><input name="r" required></div><button class="b">Mentés</button></form></div>`:''}
 <div class="card">
  <h2>Munkaidő-nyilvántartás${mgr()?'':' – '+esc(me.name)}</h2>
  ${mgr()?`<div class="xl-bar np">
   <button type="button" class="b g sm" onclick="downloadEmptyExcel()">⬇ Üres Excel sablon (.xlsx)</button>
   <button type="button" class="b g sm" onclick="triggerXlUpload()">⬆ Kitöltött Excel importálása</button>
   <button type="button" class="b sm" onclick="exportFilledExcel()">📊 Adatok exportálása Excelbe</button>
   <input type="file" id="xlFileInp" hidden accept=".xlsx,.xls,.csv" onchange="importExcelFile(this.files[0])">
  </div>
  <div class="xl-hint np">Fejlécek: <code>${XL_HEADERS.join(' · ')}</code></div>`:''}
  ${lst('a',combinedAtt(),AH,af,mgr(),mgr())}
 </div>
 <div class="card"><h2>Túlóra összesen</h2>${(mgr()?VU():[me]).map(u=>`<div class="pr"><span><b>${esc(u.name)}</b> <span class="m">· Műszak: ${esc(u.shiftStart||'07:00')}–${esc(u.shiftEnd||'16:00')} · ${u.weekH} ó/hét · ${fmtWD(u.workDays)}</span></span><em class="ch ${ot(u.id)<0?'no':'ok'}">${Hl(ot(u.id))}</em></div>`).join('')}</div>`},

leave(){const ls=mine(db.leaves).sort((a,b)=>b.from.localeCompare(a.from));
 const doc=db.co.leaveDoc;
 const lf=l=>{const usr=U(l.u);return{d:`<b>${fd(l.from)}</b><small>– ${fd(l.to)}</small>`,n:esc(usr.name),t:l.type+(l.note?`<small>${esc(l.note)}</small>`:''),w:wd(l.from,l.to,usr.workDays)+' nap',o:tag(l.status),
  x:mgr()&&l.status==='függőben'?`<button class="ib ok" aria-label="Jóváhagyás" onclick="dec('${l.id}','jóváhagyva')">✓</button><button class="ib d" aria-label="Elutasítás" onclick="dec('${l.id}','elutasítva')">✕</button>`:''}};
 return `<div class="grid">${(mgr()?VU().filter(u=>u.active):[me]).map(u=>`<div class="kpi"><span class="m">${esc(u.name)}</span><b>${u.leave-used(u.id)} nap</b>
 <div class="bar"><i style="width:${Math.min(100,used(u.id)/u.leave*100)}%"></i></div><span class="m">${used(u.id)} kivéve / ${u.leave} (${yr})</span></div>`).join('')}</div>
 <div class="card np"><h2>${mgr()?'Távollét rögzítése':'Szabadságkérelem'}</h2><form class="row" onsubmit="return req(event)">
 ${mgr()?`<div><label>Dolgozó</label><select name="u">${uopts()}</select></div>`:''}
 <div><label>Típus</label><select name="t">${opts(LT)}</select></div><div><label>-tól</label><input type="date" name="f" required></div><div><label>-ig</label><input type="date" name="e" required></div>
 <div><label>Megjegyzés</label><input name="n"></div><button class="b">${mgr()?'Rögzítés':'Beküldés'}</button></form></div>
 <div class="card">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap;margin-bottom:.6rem">
   <div>
    <h2 style="margin-bottom:.1rem">Szabadságok és távollétek</h2>
    ${doc?`<div class="m" style="font-size:.8rem">Elérhető nyomtatvány: <b>${esc(doc.name)}</b></div>`:''}
   </div>
   <div style="display:flex;gap:.4rem;flex-wrap:wrap" class="np">
    ${mgr()?`<button type="button" class="b g sm" onclick="downloadEmptyExcel()">⬇ Üres sablon</button>
    <button type="button" class="b g sm" onclick="triggerXlUpload()">⬆ Excel import</button>
    <button type="button" class="b sm" onclick="exportFilledExcel()">📊 Excel export</button>
    <input type="file" id="xlFileInp" hidden accept=".xlsx,.xls,.csv" onchange="importExcelFile(this.files[0])">`:''}
    <button class="b g sm" onclick="printLeaveForm()">🖨 ${doc?'Szabadság nyomtatvány nyomtatása':'Nyomtatás'}</button>
   </div>
  </div>
  ${lst('s',ls,['Időszak','Dolgozó','Típus','Napok','Állapot'],lf,mgr(),mgr())}
 </div>`},

stats(){const mo=['J','F','M','Á','M','J','J','A','Sz','O','N','D'],A=mine(db.att).filter(a=>a.out),
 per=mo.map((_,i)=>A.filter(a=>a.d.startsWith(yr+'-'+p2(i+1))).reduce((s,a)=>s+worked(a),0)),mx=Math.max(...per,1);
 return `<div class="card"><h2>Ledolgozott órák havonta (${yr})</h2><div class="bars">${per.map((p,i)=>`<div title="${Hl(p)}"><div style="height:${p/mx*130}px"></div><span>${mo[i]}</span></div>`).join('')}</div></div>
 <div class="card"><h2>Dolgozónként (${yr})</h2>${VU().map(u=>{const a=A.filter(x=>x.u===u.id&&x.d.startsWith(yr));return `<div class="pr"><div><b>${esc(u.name)}</b>
 <div class="m">Műszak: ${esc(u.shiftStart||'07:00')}–${esc(u.shiftEnd||'16:00')} · ${fmtWD(u.workDays)} · ${a.length} nap · átlag ${a.length?Hd(Math.round(a.reduce((s,x)=>s+worked(x),0)/a.length)):'–'} · szabadság ${used(u.id)}/${u.leave}</div></div><em class="ch ${ot(u.id)<0?'no':'ok'}">${Hc(ot(u.id))}</em></div>`}).join('')}</div>`},

users(){return `<div style="margin-bottom:1rem;display:flex;gap:.5rem;flex-wrap:wrap" class="np">
 <button class="b" onclick="openU()">+ Új dolgozó</button>
 <button type="button" class="b g" onclick="downloadEmptyExcel()">⬇ Üres Excel sablon (.xlsx)</button>
 <button type="button" class="b g" onclick="triggerXlUpload()">⬆ Kitöltött Excel importálása</button>
 <button type="button" class="b g" onclick="exportFilledExcel()">📊 Adatok exportálása Excelbe</button>
 <input type="file" id="xlFileInp" hidden accept=".xlsx,.xls,.csv" onchange="importExcelFile(this.files[0])">
 </div>
 <div class="card">${VU().map(u=>`<div class="pr"><div><b>${esc(u.name)}</b><div class="m">${esc(u.email)}</div>
 <div class="m">${typeof trRole==='function'?trRole(u.role):ROLE[u.role]}${u.dept?' · '+esc(u.dept):''} · Műszak: <b>${esc(u.shiftStart||'07:00')}–${esc(u.shiftEnd||'16:00')}</b> · ${u.weekH} ó/hét · <b>${fmtWD(u.workDays)}</b> · ${u.leave} nap szabadság</div>
 ${u.mgrs.length?`<div class="m">Látják: ${u.mgrs.map(i=>esc(U(i).name)).join(', ')}</div>`:''}</div>
 <div class="ua">${u.active?'<span class="tag ok">Aktív</span>':'<span class="tag wa">Szünetel</span>'}
 ${canEd(u)?`<button class="ib" aria-label="Szerkesztés" onclick="openU('${u.id}')">✎</button>${u.id!==me.id?`<button class="ib" aria-label="Szüneteltetés" onclick="togU('${u.id}')">${u.active?'⏸':'▶'}</button><button class="ib d" aria-label="Törlés" onclick="delU('${u.id}')">🗑</button>`:''}`:''}</div></div>`).join('')}</div>
 ${adm()?`<div class="card np"><h2>Cég beállításai</h2><div class="row"><div><label>Dátumformátum</label><select onchange="db.co.df=this.value;log('Dátumformátum módosítva: '+DF[this.value][0]);view()">${Object.entries(DF).map(([k,v])=>`<option value="${k}" ${k===db.co.df?'selected':''}>${v[0]} (${v[1](2026,'12','07')})</option>`).join('')}</select></div>
 <div><label>Lezáratlan nap jelzése (óra után)</label><input type="number" min="1" value="${db.co.autoH}" onchange="db.co.autoH=+this.value;sv()"></div>
 <div><label>Cég logó cseréje</label><input type="file" accept="image/*" onchange="newLogo(this)"></div></div></div>`:''}`},

log(){const L=slice('g',db.log);return `<div class="card"><h2>${t('logTitle')} <span class="m" style="font-weight:400">(${db.log.length} ${t('entries')})</span></h2>${L.map(l=>`<div class="pr"><div><b>${esc(l.by)}</b><div>${esc(l.m)}</div></div><span class="m">${typeof l.t==='number'?fdt(l.t):esc(l.t)}</span></div>`).join('')||`<p class="m">${t('noLogs')}</p>`}${pager('g',db.log.length)}</div>`},

wall(){
 const pendingMap=new Map(db.wall.map(p=>[p.id,isWallPending(p)]));
 markWallRead();
 const posts=[...db.wall].sort((a,b)=>b.t-a.t);
 return `${mgr()?renderWallForm():''}
 ${posts.map(p=>renderWallPost(p,pendingMap.get(p.id))).join('')||'<div class="card m">Még nincs közlemény.</div>'}`;
}};

/* ---------- műveletek ---------- */
const closeD=()=>$('#dlg').close();
const acts=`<div class="acts"><button type="button" class="b g" onclick="closeD()">Mégse</button><button class="b">Mentés</button></div>`;
const formatQrText=tpl=>(tpl||'').replace(/\{nev\}/gi,me.name);

function stamp(code){
 if(code!==db.co.qr)return toast('Érvénytelen QR kód');
 const a=db.att.find(x=>x.u===me.id&&x.d===td()),now=hm();
 if(!a){
  db.att.push({id:uid(),u:me.id,d:td(),in:now,out:''});
  const msg=formatQrText(db.co.qrInMsg);
  qrBanner={text:msg,time:now};
  toast(msg,4200);
 }
 else if(!a.out){
  a.out=now;
  const msg=formatQrText(db.co.qrOutMsg);
  qrBanner={text:msg,time:now};
  toast(msg,4200);
 }
 else{
  qrBanner={text:`Mára már lezártad a munkaidőt (${a.in} – ${a.out}).`,time:now};
  toast('Mára már lezártad a munkaidőt');
 }
 sv();view();
}

function saveQrMsgs(e){
 e.preventDefault();
 const f=e.target;
 db.co.qrInMsg=f.inMsg.value.trim()||DEF_IN;
 db.co.qrOutMsg=f.outMsg.value.trim()||DEF_OUT;
 log('QR beolvasási üzenetek módosítva');
 sv();view();toast('Üzenetek elmentve');
 return false;
}
function resetQrMsgs(){
 db.co.qrInMsg=DEF_IN;
 db.co.qrOutMsg=DEF_OUT;
 log('QR beolvasási üzenetek visszaállítva');
 sv();view();toast('Alapértelmezett szövegek visszaállítva');
}

/* Szabadság nyomtatvány feltöltés (Drag & Drop + felülírás) és nyomtatás */
function dzOver(e,state){
 e.preventDefault();
 const dz=$('#dz');
 if(dz)dz.classList.toggle('drag',state);
}
function dzDrop(e){
 e.preventDefault();
 dzOver(e,false);
 const files=e.dataTransfer?.files;
 if(!files||!files.length)return;
 if(files.length>1)toast('Egyszerre csak 1 fájl tölthető fel – az első fájlt használjuk.');
 handleDocFile(files[0]);
}
function handleDocFile(file){
 if(!file)return;
 if(file.size>4*1024*1024)return toast('A fájl túl nagy (maximum 4 MB engedélyezett).');
 const hadPrev=!!db.co.leaveDoc;
 const r=new FileReader();
 r.onload=()=>{
  db.co.leaveDoc={
   name:file.name,
   type:file.type||'application/octet-stream',
   size:file.size,
   data:r.result,
   uploadedAt:Date.now(),
   by:me.name
  };
  log(hadPrev?`Szabadság nyomtatvány felülírva: ${file.name}`:`Szabadság nyomtatvány feltöltve: ${file.name}`);
  sv();view();
  toast(hadPrev?'Korábbi nyomtatvány felülírva!':'Szabadság nyomtatvány feltöltve!');
 };
 r.readAsDataURL(file);
}
function delLeaveDoc(){
 if(!db.co.leaveDoc||!confirm('Biztosan törlöd a feltöltött szabadság nyomtatványt?'))return;
 const nm=db.co.leaveDoc.name;
 db.co.leaveDoc=null;
 log(`Szabadság nyomtatvány törölve: ${nm}`);
 sv();view();toast('Nyomtatvány törölve');
}
function printLeaveForm(){
 const doc=db.co.leaveDoc;
 if(!doc){
  print();
  return;
 }
 if(doc.type.startsWith('image/')){
  const w=window.open('','_blank');
  if(!w)return toast('A böngésző blokkolta a felugró ablakot – engedélyezd a nyomtatáshoz!');
  w.document.write(`<!DOCTYPE html><html><head><title>${esc(doc.name)}</title><style>body{margin:0;display:flex;justify-content:center;align-items:center}img{max-width:100%;height:auto}</style></head><body><img src="${doc.data}" onload="window.print()"></body></html>`);
  w.document.close();
 }else if(doc.type==='application/pdf'){
  const w=window.open('','_blank');
  if(!w)return toast('A böngésző blokkolta a felugró ablakot – engedélyezd a nyomtatáshoz!');
  w.document.write(`<!DOCTYPE html><html><head><title>${esc(doc.name)}</title><style>html,body,iframe{margin:0;padding:0;width:100%;height:100%;border:0}</style></head><body><iframe src="${doc.data}" onload="setTimeout(()=>window.print(),400)"></iframe></body></html>`);
  w.document.close();
 }else{
  const a=document.createElement('a');
  a.href=doc.data;
  a.download=doc.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('Nyomtatvány letöltve: '+doc.name);
 }
}

async function scan(){if(!('BarcodeDetector'in window))return toast('A böngésző nem támogatja – használd a szimulált beolvasást');
 try{const v=$('#vd'),s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),d=new BarcodeDetector({formats:['qr_code']});v.hidden=false;v.srcObject=s;await v.play();
 const t_=setInterval(async()=>{const r=await d.detect(v);if(r.length){clearInterval(t_);s.getTracks().forEach(x=>x.stop());stamp(r[0].rawValue)}},400)}catch{toast('Nincs kamera-hozzáférés')}}
function man(e){e.preventDefault();const f=e.target,a=db.att.find(x=>x.u===f.u.value&&x.d===f.d.value);
 if(f.o.value&&f.o.value<=f.i.value)return toast('A távozás legyen az érkezés után'),false;
 if(a){a.in=f.i.value;a.out=f.o.value||''}else db.att.push({id:uid(),u:f.u.value,d:f.d.value,in:f.i.value,out:f.o.value||''});
 log(`Munkaidő: ${U(f.u.value).name}, ${fd(f.d.value)}, ${f.i.value}–${f.o.value||'nyitott'} (${f.r.value})`);view();toast('Mentve');return false}
function editA(id){const a=db.att.find(x=>x.id===id);if(!a)return;
 const u=U(a.u);
 $('#dlg').innerHTML=`<form onsubmit="return saveA(event,'${id}')"><h2>Bejegyzés szerkesztése</h2><p class="m">${esc(u.name)} · ${fd(a.d)}${u.shiftStart?` · Beállított műszak: ${esc(u.shiftStart)}–${esc(u.shiftEnd||'16:00')}`:''}</p>
 <div class="row2"><div><label>Érkezés</label><input type="time" name="i" required value="${a.in}"></div><div><label>Távozás</label><input type="time" name="o" value="${a.out||''}"></div></div>
 <label>Indoklás</label><input name="r" required>${acts}</form>`;$('#dlg').showModal()}
function saveA(e,id){e.preventDefault();const f=e.target,a=db.att.find(x=>x.id===id);
 if(f.o.value&&f.o.value<=f.i.value)return toast('A távozás legyen az érkezés után'),false;
 log(`Módosítás: ${U(a.u).name}, ${fd(a.d)}: ${a.in}–${a.out||'–'} → ${f.i.value}–${f.o.value||'–'} (${f.r.value})`);a.in=f.i.value;a.out=f.o.value;sv();closeD();view();toast('Mentve');return false}
function delA(id){const a=db.att.find(x=>x.id===id);if(!a||!confirm('Biztosan törlöd?'))return;log(`Törölt bejegyzés: ${U(a.u).name}, ${fd(a.d)}`);db.att=db.att.filter(x=>x!==a);sv();view()}
function req(e){e.preventDefault();const f=e.target,u=f.u?f.u.value:me.id;if(f.e.value<f.f.value)return toast('A vég nem lehet a kezdet előtt'),false;
 const l={id:uid(),u,from:f.f.value,to:f.e.value,type:f.t.value,status:mgr()?'jóváhagyva':'függőben',note:f.n.value};db.leaves.push(l);
 if(mgr())log(`Távollét rögzítve: ${U(u).name}, ${l.type}, ${fd(l.from)} – ${fd(l.to)}`);sv();view();toast(mgr()?'Rögzítve és megjelenítve a munkaidőben':'Kérelem elküldve');return false}
function dec(id,s){const l=db.leaves.find(x=>x.id===id);l.status=s;log(`${s}: ${U(l.u).name}, ${fd(l.from)} – ${fd(l.to)}`);sv();view();toast(s==='jóváhagyva'?'Jóváhagyva (munkaidőben rögzítve)':'Elutasítva')}

function openU(id){
 const u=id?U(id):{role:'dolgozo',weekH:40,leave:25,dept:'',shiftStart:'07:00',shiftEnd:'16:00',workDays:[...DEF_WD],mgrs:[]};
 const wDays=(Array.isArray(u.workDays)&&u.workDays.length)?u.workDays:DEF_WD;
 const wMeta=typeof getWorkDaysMeta==='function'?getWorkDaysMeta():[[1,'H'],[2,'K'],[3,'Sze'],[4,'Cs'],[5,'P'],[6,'Szo'],[0,'V']];
 const cust=u.dept&&!DEPT.includes(u.dept);
 const shEd=canEditShift();
 $('#dlg').innerHTML=`<form onsubmit="return saveU(event,'${id||''}')"><h2>${id?'Dolgozó szerkesztése':'Új dolgozó'}</h2>
 <label>Név</label><input name="n" required value="${esc(u.name||'')}">
 <label>E-mail</label><input name="e" type="email" required value="${esc(u.email||'')}">
 <label>Jelszó${id?' (üresen hagyva nem változik)':''}</label><input name="p" ${id?'':'required'}>
 <div class="row2">
  <div><label>Szerepkör</label><select name="r">${['dolgozo','vezeto',...(adm()?['admin']:[])].map(r=>`<option value="${r}" ${r===u.role?'selected':''}>${typeof trRole==='function'?trRole(r):ROLE[r]}</option>`).join('')}</select></div>
  <div><label>Heti munkaidő (óra)</label><input name="w" type="number" min="1" max="60" step="0.5" required value="${u.weekH}"></div>
  <div><label>Műszakkezdés</label><input name="ss" type="time" value="${esc(u.shiftStart||'07:00')}" ${shEd?'':'disabled'}></div>
  <div><label>Műszakvége</label><input name="se" type="time" value="${esc(u.shiftEnd||'16:00')}" ${shEd?'':'disabled'}></div>
  <div><label>Éves szabadság (nap)</label><input name="l" type="number" min="0" required value="${u.leave}"></div>
  <div><label>Részleg</label><select name="d" onchange="this.form.dc.hidden=this.value!=='*'">${DEPT.map(d=>`<option ${d===u.dept?'selected':''}>${d}</option>`).join('')}<option value="" ${!u.dept?'selected':''}>– nincs –</option><option value="*" ${cust?'selected':''}>Egyéb (kézi megadás)</option></select>
  <input name="dc" placeholder="Részleg neve" value="${cust?esc(u.dept):''}" ${cust?'':'hidden'} style="margin-top:.4rem"></div>
 </div>
 <label>${t('workDaysLbl')}</label>
 <div class="wday-grid">
  ${wMeta.map(([num,lbl])=>`<label class="wday-pill"><input type="checkbox" name="wd" value="${num}" ${wDays.includes(num)?'checked':''}>${lbl}</label>`).join('')}
 </div>
 <p class="m" style="font-size:.78rem;margin-top:.5rem">A műszakkezdés alatt a munkaidő automatikusan a műszakkezdéstől számolódik (a műszakvége utáni túlóra beleszámít).</p>
 <label>Ki láthatja ezt a dolgozót? <span class="m">(üresen: minden vezető)</span></label>
 <div class="chk">${db.users.filter(x=>x.role==='vezeto'&&x.id!==id).map(x=>`<label class="ck"><input type="checkbox" name="m" value="${x.id}" ${u.mgrs.includes(x.id)?'checked':''}> ${esc(x.name)}</label>`).join('')||'<span class="m">Még nincs vezető.</span>'}</div>
 ${acts}</form>`;$('#dlg').showModal()}
function saveU(e,id){
 e.preventDefault();const f=e.target,dv=f.d.value==='*'?f.dc.value.trim():f.d.value;
 if(db.users.find(x=>x.email===f.e.value&&x.id!==id))return toast('Ez az e-mail már foglalt'),false;
 const workDays=[...f.querySelectorAll('[name=wd]:checked')].map(x=>+x.value);
 if(!workDays.length)return toast(t('needWorkDay')),false;
 const existing=id?U(id):null;
 const shEd=canEditShift();
 const shiftStart=shEd?(f.ss?.value||'07:00'):(existing?.shiftStart||'07:00');
 const shiftEnd=shEd?(f.se?.value||'16:00'):(existing?.shiftEnd||'16:00');
 const d={name:f.n.value,email:f.e.value,role:f.r.value,weekH:+f.w.value,leave:+f.l.value,dept:dv,shiftStart,shiftEnd,workDays,mgrs:[...f.querySelectorAll('[name=m]:checked')].map(x=>x.value)};
 if(id){
  const u=U(id);if(!canEd(u))return false;
  Object.assign(u,d);if(f.p.value)u.pw=f.p.value;
  log(`Dolgozó módosítva: ${u.name} (${ROLE[u.role]}, műszak: ${u.shiftStart}–${u.shiftEnd}, ${u.weekH} ó/hét, napok: ${fmtWD(u.workDays)}, részleg: ${u.dept||'–'})`);
 }else{
  db.users.push({id:uid(),pw:f.p.value,active:true,theme:'light',color:'#2f6f62',...d});
  log(`Új felhasználó: ${d.name} (${ROLE[d.role]}, műszak: ${d.shiftStart}–${d.shiftEnd}, napok: ${fmtWD(d.workDays)})`);
 }
 sv();closeD();if(id===me.id)shell();else view();toast('Mentve');return false
}
function togU(id){const u=U(id);if(!canEd(u))return;u.active=!u.active;log(`${u.name}: ${u.active?'aktiválva':'szüneteltetve'}`);view()}
function delU(id){const u=U(id);if(!canEd(u)||!confirm('Törlöd a dolgozót: '+u.name+'?'))return;log('Törölt felhasználó: '+u.name);db.users=db.users.filter(x=>x.id!==id);view()}
function newLogo(i){const r=new FileReader();r.onload=()=>{db.co.logo=r.result;log('Céges logó cserélve');shell()};r.readAsDataURL(i.files[0])}

function editP(id){const p=db.wall.find(x=>x.id===id);
 if(!p)return;
 $('#dlg').innerHTML=`<form onsubmit="return saveP(event,'${id}')"><h2>${p.type==='poll'?'Szavazás szerkesztése':'Közlemény szerkesztése'}</h2><textarea name="m" rows="6" required>${esc(p.m)}</textarea>${acts}</form>`;$('#dlg').showModal()}
function saveP(e,id){e.preventDefault();const p=db.wall.find(x=>x.id===id);p.m=e.target.m.value;p.ed=1;log('Üzenőfal: bejegyzés szerkesztve');sv();closeD();view();return false}
function delP(id){if(!confirm('Törlöd a bejegyzést?'))return;db.wall=db.wall.filter(x=>x.id!==id);log('Üzenőfal: bejegyzés törölve');sv();view()}
login();