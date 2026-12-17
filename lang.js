// @ts-nocheck
'use strict';
const LANG_STORAGE_KEY='muszak_lang';
let LANG=localStorage[LANG_STORAGE_KEY]||'hu';

const I18N={
 hu:{
  nav:{
   dash:'Áttekintés',
   clock:'Beléptetés',
   att:'Munkaidő',
   leave:'Szabadság',
   stats:'Statisztika',
   users:'Dolgozók',
   log:'Napló',
   wall:'Üzenőfal'
  },
  role:{
   admin:'Admin',
   vezeto:'Vezető',
   dolgozo:'Dolgozó'
  },
  wdays:[[1,'H'],[2,'K'],[3,'Sze'],[4,'Cs'],[5,'P'],[6,'Szo'],[0,'V']],
  appSub:'Munkaidő és szabadság',
  regTitle:'Új cég regisztrációja',
  coName:'Cég neve',
  coLogo:'Céges logó',
  adminName:'Admin neve',
  email:'E-mail',
  pw:'Jelszó',
  login:'Belépés',
  reg:'Regisztráció',
  toLogin:'Vissza a belépéshez',
  toReg:'Új cég regisztrálása',
  demoHint:'Demó: admin@demo.hu / admin · vezeto@demo.hu / vezeto · dolgozo@demo.hu / dolgozo',
  light:'☀ Világos',
  dark:'☾ Sötét',
  logout:'Kilépés',
  colorTitle:'Egyedi szín',
  workDaysLbl:'Munkanapok (mely napokon dolgozik?)',
  needWorkDay:'Válassz ki legalább 1 munkanapot!',
  logTitle:'Módosítások naplója',
  entries:'bejegyzés',
  noLogs:'Még nincs módosítás.',
  page:'oldal'
 },
 de:{
  nav:{
   dash:'Übersicht',
   clock:'Stempeln',
   att:'Arbeitszeit',
   leave:'Urlaub',
   stats:'Statistik',
   users:'Mitarbeiter',
   log:'Protokoll',
   wall:'Pinnwand'
  },
  
  role:{
   admin:'Admin',
   vezeto:'Leiter',
   dolgozo:'Mitarbeiter'
  },

  wdays:[[1,'Mo'],[2,'Di'],[3,'Mi'],[4,'Do'],[5,'Fr'],[6,'Sa'],[0,'So']],
  appSub:'Arbeitszeit & Urlaub',
  regTitle:'Neue Firma registrieren',
  coName:'Firmenname',
  coLogo:'Firmenlogo',
  adminName:'Admin-Name',
  email:'E-Mail',
  pw:'Passwort',
  login:'Anmelden',
  reg:'Registrieren',
  toLogin:'Zurück zur Anmeldung',
  toReg:'Neue Firma registrieren',
  demoHint:'Demo: admin@demo.hu / admin · vezeto@demo.hu / vezeto · dolgozo@demo.hu / dolgozo',
  light:'☀ Hell',
  dark:'☾ Dunkel',
  logout:'Abmelden',
  colorTitle:'Eigene Farbe',
  workDaysLbl:'Arbeitstage (an welchen Tagen?)',
  needWorkDay:'Mindestens 1 Arbeitstag wählen!',
  logTitle:'Änderungsprotokoll',
  entries:'Einträge',
  noLogs:'Noch keine Änderungen.',
  page:'Seite'
 }
};

function t(key){
 return (I18N[LANG]&&Object.prototype.hasOwnProperty.call(I18N[LANG],key))?I18N[LANG][key]:I18N.hu[key];
}

function trNav(key){
 return (I18N[LANG]&&I18N[LANG].nav&&I18N[LANG].nav[key])||I18N.hu.nav[key]||key;
}

function trRole(role){
 return (I18N[LANG]&&I18N[LANG].role&&I18N[LANG].role[role])||I18N.hu.role[role]||role;
}

function getWorkDaysMeta(){
 return (I18N[LANG]&&I18N[LANG].wdays)||I18N.hu.wdays;
}

function fmtWorkDaysLang(arr,defDays){
 const a=(Array.isArray(arr)&&arr.length)?arr:defDays;
 return getWorkDaysMeta().filter(w=>a.includes(w[0])).map(w=>w[1]).join(', ');
}

function setLang(lang){
 if(!I18N[lang])return;
 LANG=lang;
 localStorage[LANG_STORAGE_KEY]=lang;
 document.documentElement.lang=lang;
 if(typeof me!=='undefined'&&me){
  if(typeof shell==='function')shell();
 }else{
  if(typeof login==='function')login(false);
 }
}

function langSw(){
 return `<div class="lang-sw np" role="group" aria-label="Language / Nyelv"><button type="button" class="${LANG==='hu'?'on':''}" onclick="setLang('hu')">HU</button><button type="button" class="${LANG==='de'?'on':''}" onclick="setLang('de')">DE</button></div>`;
}

document.documentElement.lang=LANG;