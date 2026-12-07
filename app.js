// @ts-nocheck
'use strict';
const K='muszak1',$=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const p2=n=>String(n).padStart(2,'0'),ld=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const td=()=>ld(new Date()),hm=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())};
const f2m=s=>{const[a,b]=s.split(':');return a*60+ +b};
const Hl=m=>(m<0?'-':'')+Math.floor(Math.abs(m)/60)+' ó '+p2(Math.abs(m)%60)+' p';
const Hc=m=>{const a=Math.abs(m);return(m<0?'−':'+')+Math.floor(a/60)+':'+p2(a%60)};
const Hd=m=>Math.floor(m/60)+':'+p2(m%60)+' ó';
const DF={ymd:['ÉÉÉÉ.HH.NN.',(y,m,d)=>`${y}.${m}.${d}.`],dmy:['NN.HH.ÉÉÉÉ',(y,m,d)=>`${d}.${m}.${y}`],mdy:['HH/NN/ÉÉÉÉ',(y,m,d)=>`${m}/${d}/${y}`],iso:['ÉÉÉÉ-HH-NN',(y,m,d)=>`${y}-${m}-${d}`]};
const fd=s=>{if(!s)return'–';const[y,m,d]=s.split('-');return DF[db.co.df||'ymd'][1](y,m,d)};
const fdt=t=>{const d=new Date(t);return fd(ld(d))+' '+p2(d.getHours())+':'+p2(d.getMinutes())};
const wk=s=>new Date(s+'T12:00').toLocaleDateString('hu',{weekday:'short'});
const wd=(a,b)=>{let n=0;for(const d=new Date(a+'T12:00'),e=new Date(b+'T12:00');d<=e;d.setDate(d.getDate()+1)){const w=d.getDay();if(w&&w<6)n++}return n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROLE={admin:'Admin',vezeto:'Vezető',dolgozo:'Dolgozó'};
const LT=['Szabadság','Betegszabadság','Igazolt távollét','Egyéb kieső nap'];
const DEPT=['Raktár','Könyvelés','Beszerzés','Értékesítés'];
const PER=20;
let db=JSON.parse(localStorage[K]||'null'),me=null,page='dash',yr=new Date().getFullYear(),pgs={};
const sv=()=>localStorage[K]=JSON.stringify(db);
const log=m=>{db.log.unshift({t:Date.now(),by:me?me.name:'rendszer',m});sv()};
const U=id=>db.users.find(u=>u.id===id)||{name:'(törölt)',mgrs:[]};
const mgr=()=>me.role!=='dolgozo',adm=()=>me.role==='admin';
const vis=u=>!u.id?adm():adm()||u.id===me.id||u.role!=='dolgozo'||!u.mgrs.length||u.mgrs.includes(me.id);
const VU=()=>db.users.filter(vis);
const canEd=u=>adm()||u.role!=='admin';
const toast=t=>{const e=$('#toast');e.textContent=t;e.className='on';setTimeout(()=>e.className='',2200)};

function mig(){db.wall=db.wall||(db.chat||[]).map(m=>({id:uid(),u:m.u,t:m.t,m:m.m}));delete db.chat;db.co.df=db.co.df||'ymd';
 db.users.forEach(u=>{u.weekH=u.weekH??40;u.mgrs=u.mgrs||[];u.dept=u.dept||''});sv()}
function seed(co,admin){db={co,users:[admin],att:[],leaves:[],log:[],wall:[]};mig()}
function demo(){
 const mk=(name,email,role,c,dept)=>({id:uid(),name,email,pw:email.split('@')[0],role,active:true,leave:25,weekH:40,dept,mgrs:[],theme:'light',color:c});
 seed({name:'Demo Kft.',logo:'',qr:uid()+uid(),autoH:12,df:'ymd'},mk('Kovács Anna','admin@demo.hu','admin','#2f6f62',''));
 db.users.push(mk('Szabó Péter','vezeto@demo.hu','vezeto','#3a5a99','Raktár'),mk('Nagy Éva','dolgozo@demo.hu','dolgozo','#a3476b','Raktár'),mk('Tóth Gábor','gabor@demo.hu','dolgozo','#b0702a','Könyvelés'));
 const d=new Date();let n=0;
 while(n<60){d.setDate(d.getDate()-1);if(d.getDay()&&d.getDay()<6){n++;const ds=ld(d);
  db.users.slice(1).forEach(u=>{if(Math.random()<.9){const s=7+Math.floor(Math.random()*2),e=15+Math.floor(Math.random()*3);
   db.att.push({id:uid(),u:u.id,d:ds,in:`0${s}:${['00','15','30'][n%3]}`,out:`${e}:${['00','20','45'][n%3]}`})}})}}
 const y=new Date();y.setDate(y.getDate()+14);const z=new Date(y);z.setDate(z.getDate()+4);
 db.leaves.push({id:uid(),u:db.users[2].id,from:ld(y),to:ld(z),type:LT[0],status:'függőben',note:'Családi nyaralás'});
 db.wall.push({id:uid(),u:db.users[1].id,t:Date.now(),m:'Üdv mindenkinek! Itt olvashatjátok a fontos közleményeket.'});sv()}
if(!db)demo();mig();

function theme(){const u=me||{};document.documentElement.dataset.theme=u.theme||'light';
 document.documentElement.style.setProperty('--a',u.color||'#2f6f62')}
const logo=()=>db.co.logo?`<img class="logo" src="${db.co.logo}" alt="${esc(db.co.name)}">`:`<div class="mark">${esc(db.co.name[0])}</div>`;

/* ---------- belépés ---------- */
function login(reg){
 theme();
 $('#app').innerHTML=`<div class="auth"><form class="card" onsubmit="return ${reg?'doReg':'doLogin'}(event)">${logo()}
 <h1 style="text-align:center">${esc(db.co.name)}</h1><p class="m" style="text-align:center">${reg?'Új cég regisztrációja':'Munkaidő és szabadság'}</p>
 ${reg?`<label>Cég neve</label><input name="co" required><label>Céges logó</label><input type="file" name="lg" accept="image/*"><label>Admin neve</label><input name="nm" required>`:''}
 <label>E-mail</label><input name="em" type="email" required ${reg?'':'value="admin@demo.hu"'}>
 <label>Jelszó</label><input name="pw" type="password" required ${reg?'':'value="admin"'}>
 <button class="b" style="width:100%;margin-top:1.2rem">${reg?'Regisztráció':'Belépés'}</button>
 <p class="m" style="text-align:center;margin-top:1rem"><a href="#" onclick="login(${!reg});return false" style="color:var(--a)">${reg?'Vissza a belépéshez':'Új cég regisztrálása'}</a></p>
 ${reg?'':'<p class="m" style="text-align:center;margin-top:.6rem;font-size:.78rem">Demó: admin@demo.hu / admin · vezeto@demo.hu / vezeto · dolgozo@demo.hu / dolgozo</p>'}</form></div>`}
function doLogin(e){e.preventDefault();const f=e.target,u=db.users.find(x=>x.email===f.em.value&&x.pw===f.pw.value);
 if(!u)return toast('Hibás e-mail vagy jelszó'),false;if(!u.active)return toast('A fiók szüneteltetve van'),false;
 me=u;page='dash';theme();shell();return false}
function doReg(e){e.preventDefault();const f=e.target,fin=lg=>{
 seed({name:f.co.value,logo:lg,qr:uid()+uid(),autoH:12,df:'ymd'},{id:uid(),name:f.nm.value,email:f.em.value,pw:f.pw.value,role:'admin',active:true,leave:25,weekH:40,dept:'',mgrs:[],theme:'light',color:'#2f6f62'});toast('Cég létrehozva');login()};
 const fl=f.lg.files[0];if(fl){const r=new FileReader();r.onload=()=>fin(r.result);r.readAsDataURL(fl)}else fin('');return false}
const out=()=>{me=null;login()};

/* ---------- keret ---------- */
const NAV=[['dash','◧','Áttekintés'],['clock','⏱','Beléptetés'],['att','☰','Munkaidő'],['leave','☀','Szabadság'],['stats','▥','Statisztika','m'],['users','☺','Dolgozók','m'],['log','✎','Napló','a'],['wall','▤','Üzenőfal']];
function shell(){
 const items=NAV.filter(n=>!n[3]||(n[3]==='a'?adm():mgr()));
 $('#app').innerHTML=`<div class="shell"><nav><div class="brand">${db.co.logo?`<img src="${db.co.logo}" alt="">`:''}<span>${esc(db.co.name)}</span></div>
 ${items.map(n=>`<a class="${n[0]===page?'on':''}" onclick="go('${n[0]}')"><span>${n[1]}</span><span class="nm">${n[2]}</span></a>`).join('')}</nav>
 <main><div class="top np"><div><h1 id="ttl"></h1><div class="m">${esc(me.name)} · ${ROLE[me.role]}</div></div>
 <div class="tools"><input type="color" title="Egyedi szín" value="${me.color}" oninput="setC(this.value)">
 <button class="b g sm" onclick="setT()">${me.theme==='dark'?'☀ Világos':'☾ Sötét'}</button><button class="b g sm" onclick="out()">Kilépés</button></div></div><div id="v"></div></main></div>`;
 view()}
const go=p=>{page=p;shell();scrollTo(0,0)};
function setC(c){me.color=c;document.documentElement.style.setProperty('--a',c);sv()}
function setT(){me.theme=me.theme==='dark'?'light':'dark';sv();theme();shell()}
function view(){$('#ttl').textContent=NAV.find(n=>n[0]===page)[2];$('#v').innerHTML=V[page]();
 if(page==='clock'&&adm()&&window.QRCode&&$('#qr'))new QRCode($('#qr'),{text:db.co.qr,width:200,height:200})}

/* ---------- számítások ---------- */
const mine=a=>mgr()?a.filter(x=>vis(U(x.u))):a.filter(x=>x.u===me.id);
const worked=a=>a.out?f2m(a.out)-f2m(a.in):0;
const dm=id=>(U(id).weekH??40)*12;               // napi perc = heti óra / 5 * 60
const ot=u=>db.att.filter(a=>a.u===u&&a.out).reduce((s,a)=>s+worked(a)-dm(u),0);
const used=(u,y=yr)=>db.leaves.filter(l=>l.u===u&&l.status==='jóváhagyva'&&l.type===LT[0]&&l.from.startsWith(y)).reduce((s,l)=>s+wd(l.from,l.to),0);
const late=()=>db.att.filter(a=>!a.out&&vis(U(a.u))&&(a.d<td()||f2m(hm())-f2m(a.in)>db.co.autoH*60));
const tag=s=>`<span class="tag ${s==='jóváhagyva'?'ok':s==='elutasítva'?'no':'wa'}">${s}</span>`;
const opts=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
const uopts=()=>VU().filter(u=>u.active).map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('');

/* ---------- lapozó és lista ---------- */
const sp=(k,n)=>{pgs[k]=n;view()};
const slice=(k,a)=>{const pc=Math.max(1,Math.ceil(a.length/PER)),c=Math.min(pgs[k]||1,pc);return a.slice((c-1)*PER,c*PER)};
function pager(k,n){const pc=Math.ceil(n/PER);if(pc<2)return'';const c=Math.min(pgs[k]||1,pc),s=Math.max(1,Math.min(c-1,pc-2)),e=Math.min(pc,s+2);
 let h=`<div class="pg"><button class="pb" ${c<2?'disabled':''} onclick="sp('${k}',${c-1})" aria-label="Előző oldal">‹</button>`;
 for(let i=s;i<=e;i++)h+=`<button class="pb ${i===c?'on':''}" onclick="sp('${k}',${i})">${i}</button>`;
 return h+`<button class="pb" ${c>=pc?'disabled':''} onclick="sp('${k}',${c+1})" aria-label="Következő oldal">›</button></div><div class="m" style="text-align:center">${n} bejegyzés · ${c}/${pc}. oldal</div>`}
function lst(k,a,Hd_,f,nm,ed){const rows=slice(k,a);
 return `<div class="al ${nm?'':'nn'} ${ed?'ed':''}"><div class="ar ah"><span class="d">${Hd_[0]}</span>${nm?`<span class="n">${Hd_[1]}</span>`:''}<span class="t">${Hd_[2]}</span><span class="w">${Hd_[3]}</span><span class="o">${Hd_[4]}</span></div>
 ${rows.map(x=>{const c=f(x);return `<div class="ar"><span class="d">${c.d}</span>${nm?`<span class="n">${c.n}</span>`:''}<span class="t">${c.t}</span><span class="w">${c.w}</span><span class="o">${c.o}</span>${ed&&c.x?`<span class="x">${c.x}</span>`:''}</div>`}).join('')||'<p class="m" style="padding:1rem 0">Nincs adat.</p>'}</div>${pager(k,a.length)}`}
const AH=['Dátum','Dolgozó','Munkaidő','Ledolgozott','Túlóra'];
const af=x=>{const w=worked(x),o=w-dm(x.u);return{d:`<b>${fd(x.d)}</b><small>${wk(x.d)}</small>`,n:esc(U(x.u).name),
 t:`${x.in} <i>→</i> ${x.out||'<em class="tag wa">nyitott</em>'}`,w:x.out?Hd(w):'–',o:x.out?`<em class="ch ${o<0?'no':'ok'}">${Hc(o)}</em>`:'',
 x:`<button class="ib" aria-label="Szerkesztés" onclick="editA('${x.id}')">✎</button><button class="ib d" aria-label="Törlés" onclick="delA('${x.id}')">🗑</button>`}};
const byD=(a,b)=>b.d.localeCompare(a.d)||b.in.localeCompare(a.in);

/* ---------- nézetek ---------- */
const V={
dash(){const t=td(),act=db.att.filter(a=>a.d===t);
 if(!mgr()){const a=act.find(x=>x.u===me.id),n=db.att.filter(x=>x.u===me.id&&x.d.startsWith(yr)).sort(byD);
  return `<div class="grid"><button class="kpi tap" onclick="go('clock')"><span class="m">Ma</span><b>${a?(a.out?'Lezárva':'Bent vagy'):'Nem kezdted el'}</b><span class="m">${a?a.in+(a.out?' → '+a.out:''):'Koppints a kezdéshez'}</span></button>
  <div class="kpi"><span class="m">Szabadság hátra</span><b>${me.leave-used(me.id)} nap</b><span class="m">${used(me.id)} kivéve / ${me.leave}</span></div>
  <div class="kpi"><span class="m">Túlóra összesen</span><b>${Hl(ot(me.id))}</b><span class="m">${me.weekH} óra / hét</span></div></div>
  <div class="card"><h2>Utolsó napok</h2>${lst('l',n,AH,af,false,false)}</div>`}
 const emp=VU().filter(u=>u.active),inn=u=>act.find(a=>a.u===u.id),away=u=>db.leaves.find(l=>l.u===u.id&&l.status==='jóváhagyva'&&l.from<=t&&l.to>=t),al=late();
 return `${al.map(a=>`<div class="alert"><span>⚠ <b>${esc(U(a.u).name)}</b> nem zárta le a(z) ${fd(a.d)} napját (kezdés: ${a.in}).</span><button class="b sm np" onclick="editA('${a.id}')">Javítás</button></div>`).join('')}
 <div class="grid"><div class="kpi"><span class="m">Bent van</span><b>${emp.filter(u=>inn(u)&&!inn(u).out).length}</b></div>
 <div class="kpi"><span class="m">Még nem kezdte el</span><b>${emp.filter(u=>!inn(u)&&!away(u)).length}</b></div>
 <div class="kpi"><span class="m">Távol</span><b>${emp.filter(away).length}</b></div>
 <div class="kpi"><span class="m">Függő kérelem</span><b>${mine(db.leaves).filter(l=>l.status==='függőben').length}</b></div></div>
 <div class="card"><h2>Mai állapot</h2>${emp.map(u=>{const a=inn(u);return `<div class="pr"><div><b>${esc(u.name)}</b>${u.dept?`<div class="m">${esc(u.dept)}</div>`:''}</div>
 <span class="m">${a?a.in+' → '+(a.out||'–'):''}</span>${a?(a.out?'<span class="tag">Hazament</span>':'<span class="tag ok">Bent</span>'):away(u)?'<span class="tag wa">Távol</span>':'<span class="tag no">Nincs itt</span>'}</div>`}).join('')}</div>
 <div class="card"><h2>Érkezések visszanézése</h2><div class="row"><div><label>Év (3 évre visszamenőleg)</label><select onchange="yr=+this.value;pgs.h=1;view()">${[0,1,2].map(i=>{const y=new Date().getFullYear()-i;return `<option ${y===yr?'selected':''}>${y}</option>`}).join('')}</select></div></div>
 ${lst('h',mine(db.att).filter(a=>a.d.startsWith(yr)).sort(byD),AH,af,true,true)}</div>`},

clock(){const a=db.att.find(x=>x.u===me.id&&x.d===td()),st=a&&!a.out;
 return `<div class="card" style="text-align:center"><h2>${st?'Munka befejezése':'Munka kezdése'}</h2>
 <p class="m" style="margin-bottom:1rem">Olvasd be a faliújságon lévő QR kódot a telefonoddal.</p>
 <button class="b" onclick="scan()">QR kód beolvasása</button> <button class="b g" onclick="stamp('${db.co.qr}')">Szimulált beolvasás</button><br><video id="vd" hidden playsinline></video></div>
 ${adm()?`<div class="card np" style="text-align:center"><h2>A cég QR kódja</h2><div id="qr"></div><p class="m">Nyomtasd ki és tedd ki a bejáratnál.</p><button class="b" onclick="print()">Nyomtatás</button></div>`:''}`},

att(){return `${mgr()?`<div class="card np"><h2>Be- és kijelentkezés manuális rögzítése</h2><form class="row" onsubmit="return man(event)">
 <div><label>Dolgozó</label><select name="u">${uopts()}</select></div><div><label>Dátum</label><input type="date" name="d" value="${td()}" required></div>
 <div><label>Érkezés</label><input type="time" name="i" required></div><div><label>Távozás</label><input type="time" name="o"></div>
 <div><label>Indoklás</label><input name="r" required></div><button class="b">Mentés</button></form></div>`:''}
 <div class="card"><h2>Munkaidő-nyilvántartás${mgr()?'':' – '+esc(me.name)}</h2>${lst('a',mine(db.att).sort(byD),AH,af,mgr(),mgr())}</div>
 <div class="card"><h2>Túlóra összesen</h2>${(mgr()?VU():[me]).map(u=>`<div class="pr"><span>${esc(u.name)} <span class="m">· ${u.weekH} ó/hét</span></span><em class="ch ${ot(u.id)<0?'no':'ok'}">${Hl(ot(u.id))}</em></div>`).join('')}</div>`},

leave(){const ls=mine(db.leaves).sort((a,b)=>b.from.localeCompare(a.from));
 const lf=l=>({d:`<b>${fd(l.from)}</b><small>– ${fd(l.to)}</small>`,n:esc(U(l.u).name),t:l.type+(l.note?`<small>${esc(l.note)}</small>`:''),w:wd(l.from,l.to)+' nap',o:tag(l.status),
  x:mgr()&&l.status==='függőben'?`<button class="ib ok" aria-label="Jóváhagyás" onclick="dec('${l.id}','jóváhagyva')">✓</button><button class="ib d" aria-label="Elutasítás" onclick="dec('${l.id}','elutasítva')">✕</button>`:''});
 return `<div class="grid">${(mgr()?VU().filter(u=>u.active):[me]).map(u=>`<div class="kpi"><span class="m">${esc(u.name)}</span><b>${u.leave-used(u.id)} nap</b>
 <div class="bar"><i style="width:${Math.min(100,used(u.id)/u.leave*100)}%"></i></div><span class="m">${used(u.id)} kivéve / ${u.leave} (${yr})</span></div>`).join('')}</div>
 <div class="card np"><h2>${mgr()?'Távollét rögzítése':'Szabadságkérelem'}</h2><form class="row" onsubmit="return req(event)">
 ${mgr()?`<div><label>Dolgozó</label><select name="u">${uopts()}</select></div>`:''}
 <div><label>Típus</label><select name="t">${opts(LT)}</select></div><div><label>-tól</label><input type="date" name="f" required></div><div><label>-ig</label><input type="date" name="e" required></div>
 <div><label>Megjegyzés</label><input name="n"></div><button class="b">${mgr()?'Rögzítés':'Beküldés'}</button></form></div>
 <div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start"><h2>Szabadságok és távollétek</h2><button class="b g sm np" onclick="print()">Nyomtatás</button></div>
 ${lst('s',ls,['Időszak','Dolgozó','Típus','Napok','Állapot'],lf,mgr(),mgr())}</div>`},

stats(){const mo=['J','F','M','Á','M','J','J','A','Sz','O','N','D'],A=mine(db.att).filter(a=>a.out),
 per=mo.map((_,i)=>A.filter(a=>a.d.startsWith(yr+'-'+p2(i+1))).reduce((s,a)=>s+worked(a),0)),mx=Math.max(...per,1);
 return `<div class="card"><h2>Ledolgozott órák havonta (${yr})</h2><div class="bars">${per.map((p,i)=>`<div title="${Hl(p)}"><div style="height:${p/mx*130}px"></div><span>${mo[i]}</span></div>`).join('')}</div></div>
 <div class="card"><h2>Dolgozónként (${yr})</h2>${VU().map(u=>{const a=A.filter(x=>x.u===u.id&&x.d.startsWith(yr));return `<div class="pr"><div><b>${esc(u.name)}</b>
 <div class="m">${a.length} nap · átlag ${a.length?Hd(Math.round(a.reduce((s,x)=>s+worked(x),0)/a.length)):'–'} · szabadság ${used(u.id)}/${u.leave}</div></div><em class="ch ${ot(u.id)<0?'no':'ok'}">${Hc(ot(u.id))}</em></div>`}).join('')}</div>`},

users(){return `<div style="margin-bottom:1rem"><button class="b" onclick="openU()">+ Új dolgozó</button></div>
 <div class="card">${VU().map(u=>`<div class="pr"><div><b>${esc(u.name)}</b><div class="m">${esc(u.email)}</div>
 <div class="m">${ROLE[u.role]}${u.dept?' · '+esc(u.dept):''} · ${u.weekH} ó/hét · ${u.leave} nap szabadság</div>
 ${u.mgrs.length?`<div class="m">Látják: ${u.mgrs.map(i=>esc(U(i).name)).join(', ')}</div>`:''}</div>
 <div class="ua">${u.active?'<span class="tag ok">Aktív</span>':'<span class="tag wa">Szünetel</span>'}
 ${canEd(u)?`<button class="ib" aria-label="Szerkesztés" onclick="openU('${u.id}')">✎</button>${u.id!==me.id?`<button class="ib" aria-label="Szüneteltetés" onclick="togU('${u.id}')">${u.active?'⏸':'▶'}</button><button class="ib d" aria-label="Törlés" onclick="delU('${u.id}')">🗑</button>`:''}`:''}</div></div>`).join('')}</div>
 ${adm()?`<div class="card np"><h2>Cég beállításai</h2><div class="row"><div><label>Dátumformátum</label><select onchange="db.co.df=this.value;log('Dátumformátum módosítva: '+DF[this.value][0]);view()">${Object.entries(DF).map(([k,v])=>`<option value="${k}" ${k===db.co.df?'selected':''}>${v[0]} (${v[1](2026,'12','07')})</option>`).join('')}</select></div>
 <div><label>Lezáratlan nap jelzése (óra után)</label><input type="number" min="1" value="${db.co.autoH}" onchange="db.co.autoH=+this.value;sv()"></div>
 <div><label>Cég logó cseréje</label><input type="file" accept="image/*" onchange="newLogo(this)"></div></div></div>`:''}`},

log(){const L=slice('g',db.log);return `<div class="card"><h2>Módosítások naplója</h2>${L.map(l=>`<div class="pr"><div><b>${esc(l.by)}</b><div>${esc(l.m)}</div></div><span class="m">${typeof l.t==='number'?fdt(l.t):esc(l.t)}</span></div>`).join('')||'<p class="m">Még nincs módosítás.</p>'}${pager('g',db.log.length)}</div>`},

wall(){return `${mgr()?`<div class="card np"><h2>Új közlemény</h2><form onsubmit="return post(event)"><textarea name="m" rows="3" required placeholder="Írd ide az információt…"></textarea><button class="b" style="margin-top:.7rem">Közzététel</button></form></div>`:''}
 ${[...db.wall].sort((a,b)=>b.t-a.t).map(p=>`<div class="card post"><div class="ph"><div><b>${esc(U(p.u).name)}</b><div class="m">${fdt(p.t)}${p.ed?' · szerkesztve':''}</div></div>
 ${mgr()?`<div style="white-space:nowrap"><button class="ib" aria-label="Szerkesztés" onclick="editP('${p.id}')">✎</button><button class="ib d" aria-label="Törlés" onclick="delP('${p.id}')">🗑</button></div>`:''}</div>
 <p>${esc(p.m).replace(/\n/g,'<br>')}</p></div>`).join('')||'<div class="card m">Még nincs közlemény.</div>'}`}};

/* ---------- műveletek ---------- */
const closeD=()=>$('#dlg').close();
const acts=`<div class="acts"><button type="button" class="b g" onclick="closeD()">Mégse</button><button class="b">Mentés</button></div>`;
function stamp(code){if(code!==db.co.qr)return toast('Érvénytelen QR kód');
 const a=db.att.find(x=>x.u===me.id&&x.d===td());
 if(!a){db.att.push({id:uid(),u:me.id,d:td(),in:hm(),out:''});toast('Munkakezdés rögzítve: '+hm())}
 else if(!a.out){a.out=hm();toast('Munkavégzés lezárva: '+hm())}else toast('Mára már lezártad a munkaidőt');
 sv();view()}
async function scan(){if(!('BarcodeDetector'in window))return toast('A böngésző nem támogatja – használd a szimulált beolvasást');
 try{const v=$('#vd'),s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),d=new BarcodeDetector({formats:['qr_code']});v.hidden=false;v.srcObject=s;await v.play();
 const t=setInterval(async()=>{const r=await d.detect(v);if(r.length){clearInterval(t);s.getTracks().forEach(x=>x.stop());stamp(r[0].rawValue)}},400)}catch{toast('Nincs kamera-hozzáférés')}}
function man(e){e.preventDefault();const f=e.target,a=db.att.find(x=>x.u===f.u.value&&x.d===f.d.value);
 if(f.o.value&&f.o.value<=f.i.value)return toast('A távozás legyen az érkezés után'),false;
 if(a){a.in=f.i.value;a.out=f.o.value||''}else db.att.push({id:uid(),u:f.u.value,d:f.d.value,in:f.i.value,out:f.o.value||''});
 log(`Munkaidő: ${U(f.u.value).name}, ${fd(f.d.value)}, ${f.i.value}–${f.o.value||'nyitott'} (${f.r.value})`);view();toast('Mentve');return false}
function editA(id){const a=db.att.find(x=>x.id===id);
 $('#dlg').innerHTML=`<form onsubmit="return saveA(event,'${id}')"><h2>Bejegyzés szerkesztése</h2><p class="m">${esc(U(a.u).name)} · ${fd(a.d)}</p>
 <div class="row2"><div><label>Érkezés</label><input type="time" name="i" required value="${a.in}"></div><div><label>Távozás</label><input type="time" name="o" value="${a.out||''}"></div></div>
 <label>Indoklás</label><input name="r" required>${acts}</form>`;$('#dlg').showModal()}
function saveA(e,id){e.preventDefault();const f=e.target,a=db.att.find(x=>x.id===id);
 if(f.o.value&&f.o.value<=f.i.value)return toast('A távozás legyen az érkezés után'),false;
 log(`Módosítás: ${U(a.u).name}, ${fd(a.d)}: ${a.in}–${a.out||'–'} → ${f.i.value}–${f.o.value||'–'} (${f.r.value})`);a.in=f.i.value;a.out=f.o.value;sv();closeD();view();toast('Mentve');return false}
function delA(id){const a=db.att.find(x=>x.id===id);if(!confirm('Biztosan törlöd?'))return;log(`Törölt bejegyzés: ${U(a.u).name}, ${fd(a.d)}`);db.att=db.att.filter(x=>x!==a);sv();view()}
function req(e){e.preventDefault();const f=e.target,u=f.u?f.u.value:me.id;if(f.e.value<f.f.value)return toast('A vég nem lehet a kezdet előtt'),false;
 const l={id:uid(),u,from:f.f.value,to:f.e.value,type:f.t.value,status:mgr()?'jóváhagyva':'függőben',note:f.n.value};db.leaves.push(l);
 if(mgr())log(`Távollét rögzítve: ${U(u).name}, ${l.type}, ${fd(l.from)} – ${fd(l.to)}`);sv();view();toast(mgr()?'Rögzítve':'Kérelem elküldve');return false}
function dec(id,s){const l=db.leaves.find(x=>x.id===id);l.status=s;log(`${s}: ${U(l.u).name}, ${fd(l.from)} – ${fd(l.to)}`);view()}

function openU(id){const u=id?U(id):{role:'dolgozo',weekH:40,leave:25,dept:'',mgrs:[]},cust=u.dept&&!DEPT.includes(u.dept);
 $('#dlg').innerHTML=`<form onsubmit="return saveU(event,'${id||''}')"><h2>${id?'Dolgozó szerkesztése':'Új dolgozó'}</h2>
 <label>Név</label><input name="n" required value="${esc(u.name||'')}">
 <label>E-mail</label><input name="e" type="email" required value="${esc(u.email||'')}">
 <label>Jelszó${id?' (üresen hagyva nem változik)':''}</label><input name="p" ${id?'':'required'}>
 <div class="row2"><div><label>Szerepkör</label><select name="r">${['dolgozo','vezeto',...(adm()?['admin']:[])].map(r=>`<option value="${r}" ${r===u.role?'selected':''}>${ROLE[r]}</option>`).join('')}</select></div>
 <div><label>Heti munkaidő (óra)</label><input name="w" type="number" min="1" max="60" step="0.5" required value="${u.weekH}"></div>
 <div><label>Éves szabadság (nap)</label><input name="l" type="number" min="0" required value="${u.leave}"></div>
 <div><label>Részleg</label><select name="d" onchange="this.form.dc.hidden=this.value!=='*'">${DEPT.map(d=>`<option ${d===u.dept?'selected':''}>${d}</option>`).join('')}<option value="" ${!u.dept?'selected':''}>– nincs –</option><option value="*" ${cust?'selected':''}>Egyéb (kézi megadás)</option></select>
 <input name="dc" placeholder="Részleg neve" value="${cust?esc(u.dept):''}" ${cust?'':'hidden'} style="margin-top:.4rem"></div></div>
 <label>Ki láthatja ezt a dolgozót? <span class="m">(üresen: minden vezető)</span></label>
 <div class="chk">${db.users.filter(x=>x.role==='vezeto'&&x.id!==id).map(x=>`<label class="ck"><input type="checkbox" name="m" value="${x.id}" ${u.mgrs.includes(x.id)?'checked':''}> ${esc(x.name)}</label>`).join('')||'<span class="m">Még nincs vezető.</span>'}</div>
 ${acts}</form>`;$('#dlg').showModal()}
function saveU(e,id){e.preventDefault();const f=e.target,dv=f.d.value==='*'?f.dc.value.trim():f.d.value;
 if(db.users.find(x=>x.email===f.e.value&&x.id!==id))return toast('Ez az e-mail már foglalt'),false;
 const d={name:f.n.value,email:f.e.value,role:f.r.value,weekH:+f.w.value,leave:+f.l.value,dept:dv,mgrs:[...f.querySelectorAll('[name=m]:checked')].map(x=>x.value)};
 if(id){const u=U(id);if(!canEd(u))return false;Object.assign(u,d);if(f.p.value)u.pw=f.p.value;log(`Dolgozó módosítva: ${u.name} (${ROLE[u.role]}, ${u.weekH} ó/hét, részleg: ${u.dept||'–'}, látja: ${u.mgrs.map(i=>U(i).name).join(', ')||'minden vezető'})`)}
 else{db.users.push({id:uid(),pw:f.p.value,active:true,theme:'light',color:'#2f6f62',...d});log('Új felhasználó: '+d.name+' ('+ROLE[d.role]+')')}
 sv();closeD();if(id===me.id)shell();else view();toast('Mentve');return false}
function togU(id){const u=U(id);if(!canEd(u))return;u.active=!u.active;log(`${u.name}: ${u.active?'aktiválva':'szüneteltetve'}`);view()}
function delU(id){const u=U(id);if(!canEd(u)||!confirm('Törlöd a dolgozót: '+u.name+'?'))return;log('Törölt felhasználó: '+u.name);db.users=db.users.filter(x=>x.id!==id);view()}
function newLogo(i){const r=new FileReader();r.onload=()=>{db.co.logo=r.result;log('Céges logó cserélve');shell()};r.readAsDataURL(i.files[0])}

function post(e){e.preventDefault();db.wall.push({id:uid(),u:me.id,t:Date.now(),m:e.target.m.value});log('Üzenőfal: új közlemény');view();toast('Közzétéve');return false}
function editP(id){const p=db.wall.find(x=>x.id===id);
 $('#dlg').innerHTML=`<form onsubmit="return saveP(event,'${id}')"><h2>Közlemény szerkesztése</h2><textarea name="m" rows="6" required>${esc(p.m)}</textarea>${acts}</form>`;$('#dlg').showModal()}
function saveP(e,id){e.preventDefault();const p=db.wall.find(x=>x.id===id);p.m=e.target.m.value;p.ed=1;log('Üzenőfal: közlemény szerkesztve');closeD();view();return false}
function delP(id){if(!confirm('Törlöd a közleményt?'))return;db.wall=db.wall.filter(x=>x.id!==id);log('Üzenőfal: közlemény törölve');view()}
login();