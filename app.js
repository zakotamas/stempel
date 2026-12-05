'use strict';
const K='muszak1',$=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const td=()=>new Date().toISOString().slice(0,10),hm=()=>new Date().toTimeString().slice(0,5);
const f2m=s=>{const[a,b]=s.split(':');return a*60+ +b};
const H=m=>(m<0?'-':'')+Math.floor(Math.abs(m)/60)+' ó '+String(Math.abs(m)%60).padStart(2,'0')+' p';
const wd=(a,b)=>{let n=0;for(const d=new Date(a);d<=new Date(b);d.setDate(d.getDate()+1)){const w=d.getDay();if(w&&w<6)n++}return n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROLE={admin:'Admin',vezeto:'Vezető',dolgozo:'Dolgozó'};
const LT=['Szabadság','Betegszabadság','Igazolt távollét','Egyéb kieső nap'];
let db=JSON.parse(localStorage[K]||'null'),me=null,page='dash',yr=new Date().getFullYear();
const sv=()=>localStorage[K]=JSON.stringify(db);
const log=m=>{db.log.unshift({t:new Date().toLocaleString('hu'),by:me?me.name:'rendszer',m});sv()};
const U=id=>db.users.find(u=>u.id===id)||{name:'(törölt)'};
const mgr=()=>me.role!=='dolgozo',adm=()=>me.role==='admin';
const toast=t=>{const e=$('#toast');e.textContent=t;e.className='on';setTimeout(()=>e.className='',2200)};

function seed(co,admin){
 db={co,users:[admin],att:[],leaves:[],log:[],chat:[],notes:{}};sv()}
function demo(){
 const mk=(name,email,role,c)=>({id:uid(),name,email,pw:email.split('@')[0],role,active:true,leave:25,theme:'light',color:c});
 seed({name:'Demo Kft.',logo:'',hours:8,qr:uid()+uid(),autoH:12},mk('Kovács Anna','admin@demo.hu','admin','#2f6f62'));
 db.users.push(mk('Szabó Péter','vezeto@demo.hu','vezeto','#3a5a99'),mk('Nagy Éva','dolgozo@demo.hu','dolgozo','#a3476b'),mk('Tóth Gábor','gabor@demo.hu','dolgozo','#b0702a'));
 const d=new Date();let n=0;
 while(n<40){d.setDate(d.getDate()-1);if(d.getDay()&&d.getDay()<6){n++;const ds=d.toISOString().slice(0,10);
  db.users.slice(1).forEach(u=>{if(Math.random()<.9){const s=7+Math.floor(Math.random()*2),e=15+Math.floor(Math.random()*4);
   db.att.push({id:uid(),u:u.id,d:ds,in:`0${s}:${['00','15','30'][n%3]}`,out:`${e}:${['00','20','45'][n%3]}`})}})}}
 const y=new Date();y.setDate(y.getDate()+14);const z=new Date(y);z.setDate(z.getDate()+4);
 db.leaves.push({id:uid(),u:db.users[2].id,from:y.toISOString().slice(0,10),to:z.toISOString().slice(0,10),type:LT[0],status:'függőben',note:'Családi nyaralás'});
 db.chat.push({u:db.users[1].id,t:Date.now(),m:'Üdv mindenkinek! Ide írhattok gyorsan.'});sv()}
if(!db)demo();

function theme(){const u=me||{};document.documentElement.dataset.theme=u.theme||localStorage.th||'light';
 document.documentElement.style.setProperty('--a',u.color||localStorage.ac||db.co.color||'#2f6f62')}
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
function doReg(e){e.preventDefault();const f=e.target,go=lg=>{
 seed({name:f.co.value,logo:lg,hours:8,qr:uid()+uid(),autoH:12},{id:uid(),name:f.nm.value,email:f.em.value,pw:f.pw.value,role:'admin',active:true,leave:25,theme:'light',color:'#2f6f62'});toast('Cég létrehozva');login()};
 const fl=f.lg.files[0];if(fl){const r=new FileReader();r.onload=()=>go(r.result);r.readAsDataURL(fl)}else go('');return false}
const out=()=>{me=null;login()};

/* ---------- keret ---------- */
const NAV=[['dash','◧','Áttekintés'],['clock','⏱','Beléptetés'],['att','☰','Munkaidő'],['leave','☀','Szabadság'],['stats','▥','Statisztika','m'],['users','☺','Dolgozók','a'],['log','✎','Napló','a'],['chat','✉','Chat']];
function shell(){
 const items=NAV.filter(n=>!n[3]||(n[3]==='a'?adm():mgr()));
 $('#app').innerHTML=`<div class="shell"><nav><div class="brand">${db.co.logo?`<img src="${db.co.logo}" alt="">`:''}<span>${esc(db.co.name)}</span></div>
 ${items.map(n=>`<a class="${n[0]===page?'on':''}" onclick="go('${n[0]}')"><span>${n[1]}</span><span class="nm">${n[2]}</span></a>`).join('')}</nav>
 <main><div class="top np"><div><h1 id="ttl"></h1><div class="m">${esc(me.name)} · ${ROLE[me.role]}</div></div>
 <div class="tools"><input type="color" title="Egyedi szín" value="${me.color}" oninput="setC(this.value)" style="width:48px">
 <button class="b g sm" onclick="setT()">${me.theme==='dark'?'☀ Világos':'☾ Sötét'}</button><button class="b g sm" onclick="out()">Kilépés</button></div></div><div id="v"></div></main></div>`;
 view()}
const go=p=>{page=p;shell()};
function setC(c){me.color=c;document.documentElement.style.setProperty('--a',c);sv()}
function setT(){me.theme=me.theme==='dark'?'light':'dark';sv();theme();shell()}
function view(){const t=NAV.find(n=>n[0]===page)[2];$('#ttl').textContent=t;$('#v').innerHTML=V[page]()}

/* ---------- számítások ---------- */
const mine=a=>mgr()?a:a.filter(x=>x.u===me.id);
const worked=a=>a.out?f2m(a.out)-f2m(a.in):0;
const ot=u=>db.att.filter(a=>a.u===u&&a.out).reduce((s,a)=>s+worked(a)-db.co.hours*60,0);
const used=(u,y=yr)=>db.leaves.filter(l=>l.u===u&&l.status==='jóváhagyva'&&l.type===LT[0]&&l.from.startsWith(y)).reduce((s,l)=>s+wd(l.from,l.to),0);
const open=()=>db.att.filter(a=>!a.out);
const late=()=>open().filter(a=>a.d<td()||f2m(hm())-f2m(a.in)>db.co.autoH*60);
const tag=s=>`<span class="tag ${s==='jóváhagyva'?'ok':s==='elutasítva'?'no':'wa'}">${s}</span>`;
const opts=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
const uopts=()=>db.users.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('');

/* ---------- nézetek ---------- */
const V={
dash(){
 const emp=db.users.filter(u=>u.active&&u.role!=='vezeto'||u.role==='vezeto'&&u.active),t=td(),act=db.att.filter(a=>a.d===t);
 const inn=u=>act.find(a=>a.u===u.id),away=u=>db.leaves.find(l=>l.u===u.id&&l.status==='jóváhagyva'&&l.from<=t&&l.to>=t);
 if(!mgr()){const a=act.find(x=>x.u===me.id),n=db.att.filter(x=>x.u===me.id&&x.d.startsWith(yr));
  return `<div class="grid"><div class="kpi"><span class="m">Ma</span><b>${a?(a.out?'Lezárva':'Bent vagy'):'Nem kezdted el'}</b><span class="m">${a?a.in+(a.out?' – '+a.out:''):''}</span></div>
  <div class="kpi"><span class="m">Szabadság hátra</span><b>${me.leave-used(me.id)} nap</b><span class="m">${used(me.id)} kivéve / ${me.leave}</span></div>
  <div class="kpi"><span class="m">Túlóra összesen</span><b>${H(ot(me.id))}</b></div></div>
  <div class="card"><h2>Utolsó napok</h2>${attTable(n.slice(-8).reverse())}</div>`}
 const pre=emp.filter(inn),al=late();
 return `${al.map(a=>`<div class="alert">⚠ <b>${esc(U(a.u).name)}</b> nem zárta le a(z) ${a.d} napját (kezdés: ${a.in}).
  <button class="b sm np" onclick="fix('${a.id}')">Javítás</button></div>`).join('')}
 <div class="grid"><div class="kpi"><span class="m">Bent van</span><b>${pre.filter(u=>!inn(u).out).length}</b></div>
 <div class="kpi"><span class="m">Még nem kezdte el</span><b>${emp.filter(u=>!inn(u)&&!away(u)).length}</b></div>
 <div class="kpi"><span class="m">Távol (szabadság)</span><b>${emp.filter(away).length}</b></div>
 <div class="kpi"><span class="m">Függő kérelem</span><b>${db.leaves.filter(l=>l.status==='függőben').length}</b></div></div>
 <div class="card"><h2>Mai állapot</h2><div class="tw"><table><tr><th>Név</th><th>Állapot</th><th>Érkezés</th><th>Távozás</th></tr>
 ${emp.map(u=>{const a=inn(u);return `<tr><td>${esc(u.name)}</td><td>${a?(a.out?'<span class="tag">Hazament</span>':'<span class="tag ok">Bent</span>'):away(u)?'<span class="tag wa">Távol</span>':'<span class="tag no">Nincs itt</span>'}</td><td>${a?.in||'–'}</td><td>${a?.out||'–'}</td></tr>`}).join('')}</table></div></div>
 <div class="card"><h2>Érkezések visszanézése</h2><div class="row"><div><label>Év (3 évre visszamenőleg)</label><select onchange="yr=+this.value;view()">${[0,1,2].map(i=>`<option ${new Date().getFullYear()-i===yr?'selected':''}>${new Date().getFullYear()-i}</option>`).join('')}</select></div></div>
 ${attTable(db.att.filter(a=>a.d.startsWith(yr)).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,15),1)}<p class="m">Az utolsó 15 bejegyzés; teljes lista: Munkaidő menü.</p></div>`},

clock(){const a=db.att.find(x=>x.u===me.id&&x.d===td()),st=a&&!a.out;
 return `<div class="card" style="text-align:center"><h2>${st?'Munka befejezése':'Munka kezdése'}</h2>
 <p class="m">Olvasd be a faliújságon lévő QR kódot a telefonoddal.</p>
 <button class="b" onclick="scan()">QR kód beolvasása</button> <button class="b g" onclick="stamp('${db.co.qr}')">Szimulált beolvasás</button><br><video id="vd" hidden playsinline></video></div>
 ${adm()?`<div class="card np" style="text-align:center"><h2>A cég QR kódja</h2><div id="qr"></div><p class="m">Nyomtasd ki és tedd ki a bejáratnál.</p><button class="b" onclick="print()">Nyomtatás</button></div>`:''}`},

att(){const l=mine(db.att).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,60);
 return `${mgr()?`<div class="card np"><h2>Be- és kijelentkezés manuális rögzítése</h2><form class="row" onsubmit="return man(event)">
 <div><label>Dolgozó</label><select name="u">${uopts()}</select></div><div><label>Dátum</label><input type="date" name="d" value="${td()}" required></div>
 <div><label>Érkezés</label><input type="time" name="i" required></div><div><label>Távozás</label><input type="time" name="o"></div>
 <div><label>Indoklás</label><input name="r" required></div><button class="b">Mentés</button></form></div>`:''}
 <div class="card"><h2>Munkaidő-nyilvántartás ${mgr()?'':'– saját'}</h2>${attTable(l,mgr())}
 <p><b>Túlóra összesen:</b> ${mgr()?db.users.filter(u=>u.role!=='admin'||1).map(u=>`${esc(u.name)}: ${H(ot(u.id))}`).join(' · '):H(ot(me.id))}</p></div>`},

leave(){const ls=mine(db.leaves).sort((a,b)=>b.from.localeCompare(a.from));
 return `<div class="grid">${(mgr()?db.users.filter(u=>u.active):[me]).map(u=>`<div class="kpi"><span class="m">${esc(u.name)}</span><b>${u.leave-used(u.id)} nap</b>
 <div class="bar"><i style="width:${Math.min(100,used(u.id)/u.leave*100)}%"></i></div><span class="m">${used(u.id)} kivéve / ${u.leave} (${yr})</span></div>`).join('')}</div>
 <div class="card np"><h2>${mgr()?'Távollét rögzítése / kérvény':'Szabadságkérelem'}</h2><form class="row" onsubmit="return req(event)">
 ${mgr()?`<div><label>Dolgozó</label><select name="u">${uopts()}</select></div>`:''}
 <div><label>Típus</label><select name="t">${opts(LT)}</select></div><div><label>-tól</label><input type="date" name="f" required></div><div><label>-ig</label><input type="date" name="e" required></div>
 <div><label>Megjegyzés</label><input name="n"></div><button class="b">${mgr()?'Rögzítés':'Beküldés'}</button></form></div>
 <div class="card"><div style="display:flex;justify-content:space-between"><h2>Szabadságok és távollétek</h2><button class="b g sm np" onclick="print()">Nyomtatás</button></div>
 <div class="tw"><table><tr><th>Dolgozó</th><th>Típus</th><th>Időszak</th><th>Nap</th><th>Állapot</th><th class="np"></th></tr>
 ${ls.map(l=>`<tr><td>${esc(U(l.u).name)}</td><td>${l.type}</td><td>${l.from} – ${l.to}</td><td>${wd(l.from,l.to)}</td><td>${tag(l.status)}</td>
 <td class="np">${mgr()&&l.status==='függőben'?`<button class="b sm" onclick="dec('${l.id}','jóváhagyva')">✓</button> <button class="b sm d" onclick="dec('${l.id}','elutasítva')">✕</button>`:''}</td></tr>`).join('')||'<tr><td colspan=6 class="m">Még nincs bejegyzés.</td></tr>'}</table></div></div>`},

stats(){const mo=['Jan','Feb','Már','Ápr','Máj','Jún','Júl','Aug','Szep','Okt','Nov','Dec'],
 per=mo.map((_,i)=>db.att.filter(a=>a.out&&a.d.startsWith(yr+'-'+String(i+1).padStart(2,'0'))).reduce((s,a)=>s+worked(a),0)),mx=Math.max(...per,1);
 return `<div class="card"><h2>Ledolgozott órák havonta (${yr})</h2><div style="display:flex;gap:6px;align-items:flex-end;height:160px">${per.map((p,i)=>`<div style="flex:1;text-align:center" title="${H(p)}"><div style="background:var(--a);height:${p/mx*130}px;border-radius:6px 6px 0 0"></div><span class="m" style="font-size:.7rem">${mo[i]}</span></div>`).join('')}</div></div>
 <div class="card"><h2>Dolgozónként</h2><div class="tw"><table><tr><th>Név</th><th>Napok</th><th>Átl. napi idő</th><th>Túlóra</th><th>Szabadság</th></tr>
 ${db.users.map(u=>{const a=db.att.filter(x=>x.u===u.id&&x.out&&x.d.startsWith(yr));return `<tr><td>${esc(u.name)}</td><td>${a.length}</td><td>${a.length?H(Math.round(a.reduce((s,x)=>s+worked(x),0)/a.length)):'–'}</td><td>${H(ot(u.id))}</td><td>${used(u.id)}/${u.leave}</td></tr>`}).join('')}</table></div></div>`},

users(){return `<div class="card np"><h2>Új dolgozó</h2><form class="row" onsubmit="return addU(event)"><div><label>Név</label><input name="n" required></div><div><label>E-mail</label><input name="e" type="email" required></div>
 <div><label>Jelszó</label><input name="p" required></div><div><label>Szerepkör</label><select name="r"><option value="dolgozo">Dolgozó</option><option value="vezeto">Vezető</option><option value="admin">Admin</option></select></div>
 <div><label>Éves szabadság</label><input name="l" type="number" value="25"></div><button class="b">Hozzáadás</button></form></div>
 <div class="card"><div class="tw"><table><tr><th>Név</th><th>Szerep</th><th>Szabadság</th><th>Állapot</th><th></th></tr>
 ${db.users.map(u=>`<tr><td>${esc(u.name)}<div class="m">${esc(u.email)}</div></td><td><select onchange="upU('${u.id}','role',this.value)">${['dolgozo','vezeto','admin'].map(r=>`<option value="${r}" ${r===u.role?'selected':''}>${ROLE[r]}</option>`).join('')}</select></td>
 <td><input type="number" style="width:80px" value="${u.leave}" onchange="upU('${u.id}','leave',+this.value)"></td><td>${u.active?'<span class="tag ok">Aktív</span>':'<span class="tag wa">Szüneteltetve</span>'}</td>
 <td><button class="b g sm" onclick="upU('${u.id}','active',${!u.active},1)">${u.active?'Szüneteltet':'Aktivál'}</button> ${u.id!==me.id?`<button class="b d sm" onclick="delU('${u.id}')">Törlés</button>`:''}</td></tr>`).join('')}</table></div></div>
 <div class="card np"><h2>Cég beállításai</h2><div class="row"><div><label>Napi munkaidő (óra)</label><input type="number" value="${db.co.hours}" onchange="db.co.hours=+this.value;sv()"></div>
 <div><label>Lezáratlan nap jelzése (óra után)</label><input type="number" value="${db.co.autoH}" onchange="db.co.autoH=+this.value;sv()"></div>
 <div><label>Cég logó cseréje</label><input type="file" accept="image/*" onchange="newLogo(this)"></div></div></div>`},

log(){return `<div class="card"><h2>Módosítások naplója</h2><div class="tw"><table><tr><th>Időpont</th><th>Ki</th><th>Mit</th></tr>
 ${db.log.map(l=>`<tr><td>${l.t}</td><td>${esc(l.by)}</td><td>${esc(l.m)}</td></tr>`).join('')||'<tr><td colspan=3 class="m">Még nincs módosítás.</td></tr>'}</table></div></div>`},

chat(){setTimeout(()=>{const c=$('#ch');if(c)c.scrollTop=1e9});
 return `<div class="card"><div class="chat" id="ch">${db.chat.map(m=>`<div class="msg ${m.u===me.id?'me':''}"><small>${esc(U(m.u).name)} · ${new Date(m.t).toLocaleTimeString('hu',{hour:'2-digit',minute:'2-digit'})}</small>${esc(m.m)}</div>`).join('')}</div>
 <form style="display:flex;gap:.5rem;margin-top:.8rem" onsubmit="return say(event)"><input name="m" placeholder="Írj üzenetet…" required autocomplete="off"><button class="b">Küldés</button></form>
 <p class="m">Demó: az üzenetek ugyanebben a böngészőben tárolódnak.</p></div>`}};

function attTable(l,ed){return `<div class="tw"><table><tr><th>Dolgozó</th><th>Dátum</th><th>Érkezés</th><th>Távozás</th><th>Idő</th><th>Túlóra</th>${ed?'<th class="np"></th>':''}</tr>
 ${l.map(a=>`<tr><td>${esc(U(a.u).name)}</td><td>${a.d}</td><td>${a.in}</td><td>${a.out||'<span class="tag wa">nyitott</span>'}</td><td>${a.out?H(worked(a)):'–'}</td><td>${a.out?H(worked(a)-db.co.hours*60):'–'}</td>
 ${ed?`<td class="np"><button class="b g sm" onclick="fix('${a.id}')">Szerk.</button> <button class="b d sm" onclick="delA('${a.id}')">✕</button></td>`:''}</tr>`).join('')||'<tr><td colspan=7 class="m">Nincs adat.</td></tr>'}</table></div>`}

/* ---------- műveletek ---------- */
function stamp(code){if(code!==db.co.qr)return toast('Érvénytelen QR kód');
 let a=db.att.find(x=>x.u===me.id&&x.d===td());
 if(!a){db.att.push({id:uid(),u:me.id,d:td(),in:hm()});toast('Munkakezdés rögzítve: '+hm())}
 else if(!a.out){a.out=hm();toast('Munkavégzés lezárva: '+hm())}else toast('Mára már lezártad a munkaidőt');
 sv();view()}
async function scan(){if(!('BarcodeDetector'in window))return toast('A böngésző nem támogatja – használd a szimulált beolvasást');
 try{const v=$('#vd'),s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),d=new BarcodeDetector({formats:['qr_code']});v.hidden=false;v.srcObject=s;await v.play();
 const t=setInterval(async()=>{const r=await d.detect(v);if(r.length){clearInterval(t);s.getTracks().forEach(x=>x.stop());stamp(r[0].rawValue)}},400)}catch{toast('Nincs kamera-hozzáférés')}}
function man(e){e.preventDefault();const f=e.target,a=db.att.find(x=>x.u===f.u.value&&x.d===f.d.value);
 if(f.o.value&&f.o.value<=f.i.value)return toast('A távozás legyen az érkezés után'),false;
 if(a){a.in=f.i.value;a.out=f.o.value||''}else db.att.push({id:uid(),u:f.u.value,d:f.d.value,in:f.i.value,out:f.o.value||''});
 log(`Munkaidő: ${U(f.u.value).name}, ${f.d.value}, ${f.i.value}–${f.o.value||'nyitott'} (${f.r.value})`);view();toast('Mentve');return false}
function fix(id){const a=db.att.find(x=>x.id===id),i=prompt('Érkezés (ÓÓ:PP)',a.in);if(!i)return;const o=prompt('Távozás (ÓÓ:PP, üres = nyitott)',a.out||'');
 log(`Módosítás: ${U(a.u).name}, ${a.d}: ${a.in}–${a.out||'–'} → ${i}–${o||'–'}`);a.in=i;a.out=o||'';sv();view()}
function delA(id){const a=db.att.find(x=>x.id===id);if(!confirm('Biztosan törlöd?'))return;log(`Törölt bejegyzés: ${U(a.u).name}, ${a.d}`);db.att=db.att.filter(x=>x!==a);sv();view()}
function req(e){e.preventDefault();const f=e.target,u=f.u?f.u.value:me.id;if(f.e.value<f.f.value)return toast('A vég nem lehet a kezdet előtt'),false;
 const l={id:uid(),u,from:f.f.value,to:f.e.value,type:f.t.value,status:mgr()?'jóváhagyva':'függőben',note:f.n.value};db.leaves.push(l);
 if(mgr())log(`Távollét rögzítve: ${U(u).name}, ${l.type}, ${l.from}–${l.to}`);sv();view();toast(mgr()?'Rögzítve':'Kérelem elküldve');return false}
function dec(id,s){const l=db.leaves.find(x=>x.id===id);l.status=s;log(`${s}: ${U(l.u).name}, ${l.from}–${l.to}`);view()}
function addU(e){e.preventDefault();const f=e.target;db.users.push({id:uid(),name:f.n.value,email:f.e.value,pw:f.p.value,role:f.r.value,active:true,leave:+f.l.value,theme:'light',color:'#2f6f62'});log('Új felhasználó: '+f.n.value);view();return false}
function upU(id,k,v,r){const u=U(id);u[k]=v;log(`${u.name}: ${k} → ${v}`);if(r)view();else sv()}
function delU(id){if(!confirm('Törlöd a dolgozót?'))return;log('Törölt felhasználó: '+U(id).name);db.users=db.users.filter(u=>u.id!==id);view()}
function newLogo(i){const r=new FileReader();r.onload=()=>{db.co.logo=r.result;log('Céges logó cserélve');shell()};r.readAsDataURL(i.files[0])}
function say(e){e.preventDefault();db.chat.push({u:me.id,t:Date.now(),m:e.target.m.value});sv();view();return false}
const _v=view;view=function(){_v();if(page==='clock'&&adm()&&window.QRCode&&$('#qr'))new QRCode($('#qr'),{text:db.co.qr,width:200,height:200})};
login();