/* TORNEAZO · lógica de la app.
   Los eventos se atienden aquí (data-click, data-change, data-input, data-focus) y no con código
   dentro del HTML, así la política de seguridad puede prohibir los scripts en línea. */
const OK_FN=new Set(["accountHome", "delCur", "delCurOk", "wizOpen", "wizClose", "wizGame", "wizSet", "wizBack", "wizGo", "wizNext", "wizFilter", "wizFinish", "guideOff", "guideGo", "pubOpen", "pubWhats", "pubMore", "setPorra", "porraName", "porraVote", "setTeamReg", "regTeamSubmit", "setLang", "pubPlayer", "pubPlayerShare", "arbOn", "arbOff", "arbCopy", "arbQR", "setArbCourt", "arbName", "arbSend", "setSeason", "seasonOpen", "oavOn", "oavOff", "dcSave", "dcOff", "dcTest", "drawGo", "dfxEnd", "strAdd", "strDel", "askAccount", "askGo", "guestLater", "guestKeep", "guestDrop", "goBack", "modalX", "adminOpen", "setPlySort", "setBrandC", "brandClear", "brandLogo", "setMe", "waOpen", "waSend", "setSelfCk", "ckApply", "ckReset", "ckSend", "ckOther", "tvOpen", "tvClose", "tvFull", "tvNext", "dupT", "dupOk", "exportPdf", "openCode", "avisosOn", "avisosOff", "orgInvite", "orgUnlink", "orgRemove", "orgLeave", "orgCopy", "tLeave", "setLvl", "refreshLvq", "setCal", "setCalDay", "qrOpen", "qrDownload", "playersOpen", "playerShow", "playersFilter", "playersRender", "setFmt", "planSet", "planAdd", "planDel", "nextPhase", "phaseShow", "goHome", "homeStart", "homeStartOk", "homeResume", "homeSet", "homeFilter", "listaForm", "listaTog", "listaAll", "setDE", "setThird", "setK3", "copyEmbed", "setSelfRep", "resOk", "resNo", "resSend", "spLogo", "shareImg", "myTorneos", "tOpen", "tNew", "tDel", "tDelOk", "newsAdd", "newsDel", "spAdd", "spDel", "applyUpdate", "askDelete", "authSwitch", "autoForm", "autoRun", "autoSet", "buyPremium", "clearPreset", "clickEl", "closeModal", "closeNews", "copyLink", "delAccount", "delPrize", "dirMore", "dirSet", "doAuth", "draw", "exportData", "exportIcs", "genNext", "genRound", "ligaToKO", "loadRegs", "logout", "lvAll", "lvlForm", "mailForm", "modForm", "modSet", "moveTeam", "openAuth", "openPortal", "openPub", "pTpl", "paywall", "pfAdd", "pfSet", "pfTitle", "pickAv", "pickLogo", "pickMode", "pickModeVal", "profForm", "publishLink", "pwForm", "regDel", "regImport", "regSet", "regSubmit", "reportOpen", "reportSend", "reset", "resetPw", "rmAv", "runAsk", "saveDemoName", "saveLvl", "saveMail", "saveProf", "savePw", "saveTeam", "selectEl", "set", "setCalF", "setDrawMode", "setGame", "setInfo", "setKO", "setLiga", "setListed", "setName", "setNext", "setPremium", "setPrize", "setPv", "setReg", "setRule", "setScore", "setText", "share", "showNews", "swissToKO", "teamForm", "tfColor", "tfLogoClear", "tfPrev", "tutoOpen", "unpublishLink", "whenClear", "whenForm", "whenSave", "welcomeGo"]);
function splitTop(t,sep){
  const out=[];let d=0,q=null,cur='';
  for(let k=0;k<t.length;k++){const c=t[k];
    if(q){cur+=c;if(c==='\\'&&k+1<t.length){cur+=t[++k]}else if(c===q)q=null}
    else if(c==="'"||c==='"'){q=c;cur+=c}
    else if(c==='('||c==='['||c==='{'){d++;cur+=c}
    else if(c===')'||c===']'||c==='}'){d--;cur+=c}
    else if(c===sep&&d===0){out.push(cur);cur=''}
    else cur+=c}
  out.push(cur);return out;
}
function evalTerm(t,el){
  t=t.trim();
  if(t==='this.value')return el.value;
  if(t==='this')return el;
  if(t==='true')return true;if(t==='false')return false;if(t==='null')return null;
  if(/^-?\d+(\.\d+)?$/.test(t))return Number(t);
  if(/^'.*'$/s.test(t)||/^".*"$/s.test(t))return t.slice(1,-1).replace(/\\(.)/g,'$1');
  return undefined;
}
function evalArg(a,el){
  const parts=splitTop(a,'+');
  if(parts[0].trim()===''&&parts.length===2)return Number(evalTerm(parts[1],el));
  if(parts.length===1)return evalTerm(parts[0],el);
  return parts.map(p=>evalTerm(p,el)).reduce((x,y)=>(typeof x==='string'||typeof y==='string')?String(x)+String(y):x+y);
}
function runHandler(src,el,ev){
  for(const st of splitTop(src,';')){
    const t=st.trim();if(!t)continue;
    if(t==='return false'){ev.preventDefault();continue}
    const m=t.match(/^([A-Za-z_$][\w$]*)\(([\s\S]*)\)$/);
    if(!m||!OK_FN.has(m[1])||typeof window[m[1]]!=='function')continue;
    const args=splitTop(m[2],',').map(x=>x.trim()).filter(x=>x!=='').map(x=>evalArg(x,el));
    window[m[1]].apply(null,args);
  }
}
['click','change','input'].forEach(n=>document.addEventListener(n,e=>{
  const el=e.target.closest&&e.target.closest('[data-'+n+']');
  if(!el||el.disabled)return;runHandler(el.getAttribute('data-'+n),el,e);
}));
document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-focus]');if(el)runHandler(el.getAttribute('data-focus'),el,e)});

const MODES={1:'Individual',2:'Dúo',3:'Trío',4:'Escuadrón (4)',5:'Equipos de 5'};
const FREE={maxPlayers:32,modes:[1,2]};
const FORMATS={grupos:'Grupos + eliminatoria',liguilla:'Liguilla (todos contra todos)',suizo:'Sistema suizo (por rondas)',eliminacion:'Eliminación directa',doble:'Doble eliminación',fases:'Por fases'};
const def=()=>({premium:false,step:0,name:typeof LANG!='undefined'&&LANG==='en'?'Friday tournament':'Torneo del viernes',game:'FIFA',size:1,format:'grupos',groups:2,
  players:'',teams:[],groupsList:[],matches:[],ko:null,pairing:'dentro',rivals:2,nextN:2,nextExtra:0,nextKind:'ko',liga:null,koTop:2,prizes:[],info:{desc:'',rules:'',start:'',end:'',org:'',contact:'',discord:'',web:''},pub:null,reg:{open:false,deadline:'',max:0,contact:false,level:false,auto:false,msg:''},swissRounds:0,swissCut:0,swiss:null,manual:false,balance:false,preset:null,lvScheme:null,unit:null,lvl:{},rules:{win:3,draw:1,ida:false,pen:true,noDraw:false}});
const ROCODE=(()=>{try{const c=new URLSearchParams(location.search).get('t')||'';return /^[a-z0-9]{10,16}$/.test(c)?c:''}catch(e){return ''}})();
// En la página de un torneo, el icono de la pantalla de inicio abre ese torneo (manifiesto sin start_url).
if(ROCODE)try{const l=document.querySelector('link[rel=manifest]');if(l)l.href='manifest-torneo.webmanifest'}catch(e){}
const DIR=!ROCODE&&(()=>{try{return new URLSearchParams(location.search).has('directorio')}catch(e){return false}})();
let RO=!!ROCODE,roStamp=null,roState='load';
/* ===== Idioma: español o inglés =====
   La app se escribe en español y la capa de traducción cambia al inglés lo que se ve en pantalla
   (textos, botones, ventanas, avisos y atributos) con el diccionario de en.js. */
const LANG=(()=>{try{const s=localStorage.getItem('torneazo_lang');if(s==='es'||s==='en')return s}catch(e){}
  const l=String(navigator.language||'es').toLowerCase();return /^(es|ca|gl|eu)/.test(l)?'es':'en'})();
try{document.documentElement.lang=LANG}catch(e){}
const EN=(window.TZ_EN&&typeof window.TZ_EN=='object')?window.TZ_EN:{},ENRX=Array.isArray(window.TZ_ENRX)?window.TZ_ENRX:[];
const ENV=new Set(Object.values(EN));
const I18N_SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','CODE','svg','text']);
const i18nKey=s=>s.replace(/\d+(?:[.,]\d+)?/g,'#');
function trS(s){
  if(LANG!=='en'||s==null)return s;s=String(s);
  const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2];
  if(!core||!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(core)||ENV.has(core))return s;
  let e=EN[core];if(e!=null)return m[1]+e+m[3];
  const k=i18nKey(core);e=EN[k];
  if(e!=null){const nums=core.match(/\d+(?:[.,]\d+)?/g)||[];let i=0;return m[1]+e.replace(/#/g,()=>nums[i++]??'')+m[3]}
  for(const [re,f] of ENRX){if(re.test(core))return m[1]+core.replace(re,f)+m[3]}
  if(core.startsWith('· ')&&core.length>2){const r=trS(core.slice(2));if(r!==core.slice(2))return m[1]+'· '+r+m[3]}
  if(core.includes(' · ')){const P=core.split(' · '),T=P.map(x=>trS(x));if(T.some((x,i)=>x!==P[i]))return m[1]+T.join(' · ')+m[3]}
  if(window.__i18nMiss)window.__i18nMiss.add(core);
  return s;
}
function trTree(root){
  if(LANG!=='en'||!root)return;
  if(root.nodeType===3){const p=root.parentNode;if(p&&!I18N_SKIP.has(p.nodeName)&&!(p.closest&&p.closest('[data-notr]'))){const v=root.nodeValue,t=trS(v);if(t!==v)root.nodeValue=t}return}
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;return p&&!I18N_SKIP.has(p.nodeName)&&!(p.closest&&p.closest('[data-notr]'))?1:2}});
  let n;while((n=w.nextNode())){const v=n.nodeValue,t=trS(v);if(t!==v)n.nodeValue=t}
  const els=[root,...root.querySelectorAll('[placeholder],[aria-label],[title],[alt]')];
  for(const el of els)for(const a of ['placeholder','aria-label','title','alt']){const v=el.getAttribute&&el.getAttribute(a);if(v){const t=trS(v);if(t!==v)el.setAttribute(a,t)}}
}
if(LANG==='en'){
  const _c=window.confirm.bind(window),_a=window.alert.bind(window),_p=window.prompt.bind(window);
  window.confirm=m=>_c(trS(m));window.alert=m=>_a(trS(m));window.prompt=(m,d)=>_p(trS(m),d);
  const obs=new MutationObserver(L=>{for(const r of L){if(r.type==='characterData')trTree(r.target);else r.addedNodes.forEach(trTree)}});
  const start=()=>{trTree(document.body);obs.observe(document.body,{childList:true,subtree:true,characterData:true});try{document.title=trS(document.title)}catch(e){}};
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
}
const LEGAL=LANG==='en'?{priv:'privacy.html',terms:'terms.html'}:{priv:'privacidad.html',terms:'condiciones.html'};
function setLang(l){lsSet('torneazo_lang',l==='en'?'en':'es');location.reload()}
const langLink=()=>`<a href="#" style="color:var(--mut)" data-click="setLang('${LANG==='en'?'es':'en'}');return false" data-notr>${LANG==='en'?'Español':'English'}</a>`;

let S=def(),demoBackup=null,demoBase=null;
try{const s=JSON.parse(localStorage.getItem('torneazo')||'null');if(s)S=Object.assign(def(),s)}catch(e){}
const save=()=>{if(demoBackup||RO||DIR)return;try{localStorage.setItem('torneazo',JSON.stringify(S));if(!user&&CFG.url&&window.__authReady)localStorage.setItem('torneazo_guest','1')}catch(e){}if(typeof cloudSave=='function')cloudSave()};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rawNames=()=>S.players.split(/\n|,/).map(x=>x.trim()).filter(Boolean);
const names=()=>plist().map(p=>p.n);
const seedNames=()=>new Set(rawNames().filter(x=>/\*$/.test(x)).map(x=>x.replace(/\*+$/,'').trim().toLowerCase()));
const rl=()=>Object.assign({win:3,draw:1,ida:false,pen:true,noDraw:false},S.rules||{});
const PAL=['#9BEA1C','#4FC3F7','#FF8A65','#BA68C8','#FFD54F','#F06292','#4DB6AC','#A1887F','#E0E0E0','#EF5350'];
const okCol=c=>typeof c=='string'&&/^#[0-9a-fA-F]{6}$/.test(c);

/* ===== Juegos y deportes, niveles de experiencia ===== */
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const LV={
 gen:['Principiante','Aficionado','Intermedio','Avanzado','Experto'],
 dep:['Iniciación','Recreativo','Intermedio','Avanzado','Competición'],
 fifa:['División 10-8','División 7-5','División 4-3','División 2-1','Élite'],
 lol:['Hierro','Bronce','Plata','Oro','Platino','Esmeralda','Diamante','Maestro o más'],
 val:['Hierro','Bronce','Plata','Oro','Platino','Diamante','Ascendente','Inmortal o más'],
 cs:['Silver','Gold Nova','Master Guardian','Legendary Eagle','Supreme','Global Elite'],
 rl:['Bronce','Plata','Oro','Platino','Diamante','Campeón','Gran campeón o más'],
 fps:['Casual','Intermedio','Avanzado','Competitivo','Pro'],
 aje:['Menos de 1000','1000-1400','1400-1800','1800-2200','Más de 2200'],
 luc:['Novato','Aficionado','Intermedio','Avanzado','Élite']};
const UN={goles:['DG','goles'],puntos:['DP','puntos'],sets:['DS','sets'],rondas:['DR','rondas'],partidas:['DP','partidas']};
// k: clave · n: nombre · al: palabras que lo identifican · cat: tipo · size: jugadores por equipo · win/draw: puntos · nd: sin empates · u: unidad del marcador · lv: niveles
const G=[
 {k:'fifa',n:'EA FC / FIFA',al:['ea sports fc','ea fc','eafc','fifa','fc 24','fc 25','fc 26','pes','efootball'],cat:'Videojuego de fútbol',size:1,win:3,draw:1,u:'goles',lv:'fifa'},
 {k:'nba2k',n:'NBA 2K',al:['nba 2k','2k'],cat:'Videojuego de baloncesto',size:1,win:2,draw:0,nd:1,u:'puntos',lv:'gen'},
 {k:'fortnite',n:'Fortnite',al:['fortnite'],cat:'Videojuego battle royale',size:2,win:2,draw:0,nd:1,u:'puntos',lv:'fps'},
 {k:'warzone',n:'Call of Duty / Warzone',al:['call of duty','warzone','cod','modern warfare','black ops'],cat:'Videojuego de disparos',size:4,win:2,draw:0,nd:1,u:'puntos',lv:'fps'},
 {k:'apex',n:'Apex Legends',al:['apex'],cat:'Videojuego battle royale',size:3,win:2,draw:0,nd:1,u:'puntos',lv:'fps'},
 {k:'pubg',n:'PUBG',al:['pubg'],cat:'Videojuego battle royale',size:4,win:2,draw:0,nd:1,u:'puntos',lv:'fps'},
 {k:'valorant',n:'Valorant',al:['valorant'],cat:'Videojuego de disparos',size:5,win:3,draw:0,nd:1,u:'rondas',lv:'val'},
 {k:'cs',n:'Counter-Strike',al:['counter strike','counterstrike','cs2','csgo','cs go','cs'],cat:'Videojuego de disparos',size:5,win:3,draw:0,nd:1,u:'rondas',lv:'cs'},
 {k:'r6',n:'Rainbow Six Siege',al:['rainbow six','r6','siege'],cat:'Videojuego de disparos',size:5,win:3,draw:0,nd:1,u:'rondas',lv:'fps'},
 {k:'overwatch',n:'Overwatch',al:['overwatch'],cat:'Videojuego de equipos',size:5,win:3,draw:0,nd:1,u:'rondas',lv:'fps'},
 {k:'lol',n:'League of Legends',al:['league of legends','lol','wild rift'],cat:'Videojuego MOBA',size:5,win:3,draw:0,nd:1,u:'partidas',lv:'lol'},
 {k:'dota',n:'Dota 2',al:['dota'],cat:'Videojuego MOBA',size:5,win:3,draw:0,nd:1,u:'partidas',lv:'gen'},
 {k:'rl',n:'Rocket League',al:['rocket league'],cat:'Videojuego de coches y fútbol',size:3,win:3,draw:0,nd:1,u:'goles',lv:'rl'},
 {k:'mariokart',n:'Mario Kart',al:['mario kart','mariokart'],cat:'Videojuego de carreras',size:1,win:2,draw:0,nd:1,u:'puntos',lv:'gen'},
 {k:'smash',n:'Super Smash Bros',al:['smash'],cat:'Videojuego de lucha',size:1,win:2,draw:0,nd:1,u:'partidas',lv:'luc'},
 {k:'lucha',n:'Juego de lucha',al:['street fighter','tekken','mortal kombat','brawlhalla','king of fighters'],cat:'Videojuego de lucha',size:1,win:2,draw:0,nd:1,u:'rondas',lv:'luc'},
 {k:'cr',n:'Clash Royale / Brawl Stars',al:['clash royale','brawl stars','clash'],cat:'Videojuego de móvil',size:1,win:2,draw:0,nd:1,u:'partidas',lv:'gen'},
 {k:'pokemon',n:'Pokémon',al:['pokemon','pokémon'],cat:'Videojuego',size:1,win:2,draw:0,nd:1,u:'partidas',lv:'gen'},
 {k:'ajedrez',n:'Ajedrez',al:['ajedrez','chess'],cat:'Juego de mesa',size:1,win:2,draw:1,u:'partidas',lv:'aje',hint:'Anota 1-0, 0-1 o 0-0 si hay tablas.'},
 {k:'mesa',n:'Juego de mesa o cartas',al:['domino','parchis','damas','mus','truco','uno','poker','cartas','monopoly','catan'],cat:'Juego de mesa',size:1,win:2,draw:0,nd:1,u:'puntos',lv:'gen'},
 {k:'futsal',n:'Fútbol sala',al:['futbol sala','futsal','futbito','sala'],cat:'Deporte de equipo',size:5,win:3,draw:1,u:'goles',lv:'dep'},
 {k:'f7',n:'Fútbol 7',al:['futbol 7','futbol7','f7'],cat:'Deporte de equipo',size:7,win:3,draw:1,u:'goles',lv:'dep'},
 {k:'f11',n:'Fútbol',al:['futbol','football','soccer','f11','futbol 11'],cat:'Deporte de equipo',size:11,win:3,draw:1,u:'goles',lv:'dep'},
 {k:'basket',n:'Baloncesto',al:['baloncesto','basket','basketball','3x3','nba'],cat:'Deporte de equipo',size:5,win:2,draw:0,nd:1,u:'puntos',lv:'dep'},
 {k:'balonmano',n:'Balonmano',al:['balonmano','handball'],cat:'Deporte de equipo',size:7,win:2,draw:1,u:'goles',lv:'dep'},
 {k:'voley',n:'Voleibol',al:['voleibol','voley','volley','volleyball','voley playa'],cat:'Deporte de equipo',size:6,win:2,draw:0,nd:1,u:'sets',lv:'dep'},
 {k:'rugby',n:'Rugby',al:['rugby'],cat:'Deporte de equipo',size:15,win:3,draw:1,u:'puntos',lv:'dep'},
 {k:'hockey',n:'Hockey',al:['hockey'],cat:'Deporte de equipo',size:6,win:3,draw:1,u:'goles',lv:'dep'},
 {k:'waterpolo',n:'Waterpolo',al:['waterpolo'],cat:'Deporte de equipo',size:7,win:2,draw:1,u:'goles',lv:'dep'},
 {k:'beisbol',n:'Béisbol / Sófbol',al:['beisbol','baseball','softbol','sofbol'],cat:'Deporte de equipo',size:9,win:2,draw:0,nd:1,u:'puntos',lv:'dep'},
 {k:'americano',n:'Fútbol americano',al:['futbol americano'],cat:'Deporte de equipo',size:11,win:2,draw:1,u:'puntos',lv:'dep'},
 {k:'balon',n:'Balón prisionero',al:['balon prisionero','dodgeball','quemados'],cat:'Deporte de equipo',size:6,win:2,draw:0,nd:1,u:'puntos',lv:'dep'},
 {k:'padel',n:'Pádel',al:['padel'],cat:'Deporte de raqueta (parejas)',size:2,win:2,draw:0,nd:1,u:'sets',lv:'dep'},
 {k:'tenis',n:'Tenis',al:['tenis'],cat:'Deporte de raqueta',size:1,win:2,draw:0,nd:1,u:'sets',lv:'dep'},
 {k:'pingpong',n:'Tenis de mesa',al:['tenis de mesa','ping pong','pingpong'],cat:'Deporte de raqueta',size:1,win:2,draw:0,nd:1,u:'sets',lv:'dep'},
 {k:'badminton',n:'Bádminton',al:['badminton'],cat:'Deporte de raqueta',size:1,win:2,draw:0,nd:1,u:'sets',lv:'dep'},
 {k:'pickleball',n:'Pickleball / Squash',al:['pickleball','squash'],cat:'Deporte de raqueta',size:1,win:2,draw:0,nd:1,u:'sets',lv:'dep'},
 {k:'petanca',n:'Petanca',al:['petanca','bochas','bolos'],cat:'Deporte de precisión',size:2,win:2,draw:0,nd:1,u:'puntos',lv:'dep'},
 {k:'dardos',n:'Dardos / Billar',al:['dardos','billar','pool','futbolin'],cat:'Deporte de precisión',size:1,win:2,draw:0,nd:1,u:'partidas',lv:'dep'}];
const lvList=()=>LV[S.lvScheme||'gen']||LV.gen;
const lvN=()=>lvList().length;
const lvBadge=v=>{if(!v)return '';const N=lvN(),p=N>1?(Math.round(v)-1)/(N-1):1,c=p>=.85?'#9BEA1C':p>=.6?'#F2CF5B':p>=.3?'#4FD1C5':'#9AA595';return `<b class="lvb" style="--lc:${c}" title="Nivel">${esc(lvLabel(v))}</b>`};
const lvLabel=v=>{const L=lvList(),i=Math.min(L.length,Math.max(1,Math.round(v)));return L[i-1]+(v%1?` (${v.toFixed(1)})`:'')};
const uAbbr=()=>(UN[S.unit]||UN.goles)[0];
const modeName=n=>MODES[n]||`Equipos de ${n}`;
function findGame(t){
  const x=norm(t);if(!x.trim())return null;let best=null,bl=0;
  G.forEach(g=>g.al.forEach(a=>{const n=norm(a);
    if(n.length>bl&&new RegExp('(^|[^a-z0-9])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z0-9]|$)').test(x)){best=g;bl=n.length}}));
  return best;
}
function detectGame(){
  const g=findGame(S.game);
  if(g&&g.k!==S.preset)return applyPreset(g);
  if(!g&&S.preset){S.preset=null;S.lvScheme=null;S.unit=null}
  save();render();
}
function applyPreset(g){
  S.preset=g.k;S.lvScheme=g.lv;S.unit=g.u;S.presetNote='';
  S.rules=Object.assign(rl(),{win:g.win,draw:g.draw,pen:true,noDraw:!!g.nd});
  if(g.size<=2||S.premium){S.size=g.size;S.ent='jug'}else S.presetNote=`Se juega por equipos de ${g.size}: es un modo Premium.`;
  save();render();
}
function clearPreset(){S.preset=null;S.lvScheme=null;S.unit=null;S.presetNote='';S.rules=Object.assign(rl(),{win:3,draw:1,noDraw:false});save();render()}
function gameBanner(){
  const g=G.find(x=>x.k==S.preset);
  if(!g)return `<p class="small" id="tt-juego">Escribe el juego o deporte y la app lo reconoce y se ajusta sola: Fortnite, FIFA, baloncesto, pádel, ajedrez… Si no lo conozco, uso niveles generales.</p>`;
  const r=rl();
  return `<div class="detect" id="tt-juego"><b>${esc(g.n)}</b> · ${esc(g.cat)}
    <div class="small">${S.size==1?'Individual':esc(modeName(S.size))} · victoria ${r.win} pt${r.win>1?'s':''} · ${r.noDraw?'sin empates':`empate ${r.draw} pt${r.draw==1?'':'s'}`} · marcador en ${esc((UN[g.u]||UN.goles)[1])}${g.hint?` · ${esc(g.hint)}`:''}</div>
    ${S.presetNote?`<div class="small" style="color:var(--ac)">${esc(S.presetNote)}</div>`:''}
    <div class="small">Niveles: ${lvList().map(esc).join(' · ')}</div>
    <button class="sec sm" data-click="clearPreset()">Quitar ajustes</button></div>`;
}
const absSet=()=>new Set((Array.isArray(S.absent)?S.absent:[]).map(x=>String(x).toLowerCase()));
function plist(){const A=absSet();return allP().filter(p=>!A.has(p.n.toLowerCase()))}
function allP(){
  return rawNames().map(r=>{
    const seed=/\*$/.test(r);let t=r.replace(/\*+$/,'').trim(),lv=0;
    const m=t.match(/^(.*?)[:=]\s*([^:=]+)$/);
    if(m){const q=m[2].trim();let idx=parseInt(q,10);
      if(!(idx>=1&&idx<=lvN()))idx=lvList().findIndex(x=>norm(x).startsWith(norm(q)))+1;
      if(idx>=1&&norm(q)){lv=idx;t=m[1].trim()}}
    const ov=(S.lvl||{})[t.toLowerCase()];if(ov)lv=ov;
    return {n:t,seed,lv}}).filter(p=>p.n);
}
function lvlForm(){
  const ps=allP(),L=lvList();
  $('modalBody').innerHTML=`<h2>Niveles de los participantes</h2>
  <p class="small">Nivel según ${esc(S.game||'el juego')}. Sirve para equilibrar los equipos y repartir a los mejores. Quien no tiene nivel cuenta como nivel medio.</p>
  <label for="lv-all">Poner el mismo nivel a todos</label><select id="lv-all" data-change="lvAll(this.value)"><option value="">Elegir…</option>${L.map((x,i)=>`<option value="${i+1}">${esc(x)}</option>`).join('')}</select>
  <div class="lvlist">${ps.length?ps.map(p=>`<div class="trow"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(p.n)}</span>
    <select class="mini lvsel" data-n="${esc(p.n.toLowerCase())}" aria-label="Nivel de ${esc(p.n)}"><option value="0">Sin nivel</option>${L.map((x,i)=>`<option value="${i+1}" ${p.lv==i+1?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`).join(''):'<p class="small">Primero escribe a los participantes.</p>'}</div>
  <div class="row" style="margin-top:12px"><button data-click="saveLvl()">Guardar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  $('modal').classList.add('on');
}
function lvAll(v){document.querySelectorAll('.lvsel').forEach(x=>{x.value=v||'0'})}
function saveLvl(){
  S.lvl=S.lvl||{};document.querySelectorAll('.lvsel').forEach(x=>{const n=x.dataset.n,v=+x.value;if(v>0)S.lvl[n]=v;else delete S.lvl[n]});
  save();closeModal();render();
}
function setDrawMode(k){S.manual=k=='m';S.balance=k=='b';save();render()}
function notice(msg){$('modalBody').innerHTML=`<p>${esc(msg)}</p><button data-click="closeModal()">Vale</button>`;$('modal').classList.add('on')}
let askFn=null;
function confirmAct(msg,fn){askFn=fn;$('modalBody').innerHTML=`<p>${esc(msg)}</p><div class="row"><button data-click="runAsk()">Continuar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;$('modal').classList.add('on')}
function runAsk(){const f=askFn;askFn=null;closeModal();if(f)f()}
const teamAvatar=(t,sz)=>okAv(t.logo)?`<img src="${t.logo}" alt="" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;animation:none;filter:none">`:`<span style="display:inline-flex;width:${sz}px;height:${sz}px;border-radius:50%;background:${okCol(t.color)?t.color:PAL[0]};color:#0A0B0A;align-items:center;justify-content:center;font:800 ${sz*.45|0}px 'Exo 2',Inter,sans-serif">${esc((String(t.name||'?')[0]||'?').toUpperCase())}</span>`;
const tag=id=>{const t=team(id);if(!t)return '';
  const dot=okAv(t.logo)?`<img src="${t.logo}" alt="" class="tl">`:`<i class="td" style="background:${okCol(t.color)?t.color:PAL[0]}"></i>`;
  return `<span class="tg">${dot}<span>${esc(t.name)}</span>${t.seed?'<b class="cs" title="Cabeza de serie">CS</b>':''}</span>`};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const team=id=>S.teams[id];

function paywall(msg){
  $('modalBody').innerHTML=`<h2>Premium</h2><p>${msg}</p>
  <ul><li>Sin anuncios</li><li>Hasta 256 participantes y torneos ilimitados</li><li>Patrocinadores con logo e imagen para compartir</li><li>Todos los modos: trío, escuadrón, equipos de 5</li><li>Compartir resultados con un toque</li></ul>
  <p><b>2,99 €/mes</b> · <b>19,99 €/año</b></p><p class="small">${CFG.url?(CFG.pro?'Pago seguro con Stripe.':'El pago online se activará en breve.'):'Demostración: no se cobra nada.'}</p>
  <div class="row">${CFG.url?(CFG.pro?'<button class="gold" data-click="buyPremium(\'m\')">Mensual 2,99 €</button>'+(CFG.proAnual?'<button class="gold" data-click="buyPremium(\'a\')">Anual 19,99 €</button>':''):''):'<button class="gold" data-click="setPremium(true)">Activar Premium (demo)</button>'}<button class="sec" data-click="closeModal()">Ahora no</button></div>`;
  $('modal').classList.add('on');
}
const $=s=>document.getElementById(s);
function closeModal(){$('modal').classList.remove('on')}
function buyPremium(k){
  if(!user){authMode='register';authForm();return}
  const base=k=='a'&&CFG.proAnual?CFG.proAnual:CFG.pro;
  const u=base+(base.indexOf('?')<0?'?':'&')+'client_reference_id='+encodeURIComponent(user.id)+'&prefilled_email='+encodeURIComponent(user.email);
  window.open(u,'_blank','noopener');
}
function setPremium(v){if(CFG.url)return;S.premium=v;closeModal();save();render()}
function set(k,v){S[k]=v;save();render()}
function setText(v){S.players=v;save();$('count').textContent=countText()}
const countText=()=>{const t=allP().length,p=names().length;return t===p?p+' participantes':`${p} presentes de ${t} · ${t-p} no ${t-p==1?'ha':'han'} venido`};
function pickMode(n){if(!S.premium&&!FREE.modes.includes(n))return paywall('Este modo de juego es de la versión Premium.');set('size',n)}

function mkTeam(id,m,size,seed,lvs,old){
  const o=size==1&&old?old[m[0].toLowerCase()]:null,ls=(lvs||[]).filter(x=>x>0);
  return {id,members:m,seed:!!seed,lv:ls.length?Math.round(ls.reduce((x,y)=>x+y,0)/ls.length*10)/10:undefined,
    name:o?o.name:S.tnames&&S.tnames[String(m[0]).toLowerCase()]?S.tnames[String(m[0]).toLowerCase()]:size==1?m[0]:size==2?m.join(' & '):'Equipo '+(id+1),
    color:o&&o.color?o.color:PAL[id%PAL.length],logo:o&&o.logo?o.logo:undefined};
}
function formTeams(list,size,old){
  const mid=Math.ceil(lvN()/2),L=p=>p.lv||mid;
  const mk=(id,ps)=>mkTeam(id,ps.map(p=>p.n),size,ps.some(p=>p.seed),ps.map(p=>p.lv),old);
  if(S.manual){const teams=[];for(let i=0;i<list.length;i+=size)teams.push(mk(teams.length,list.slice(i,i+size)));return teams}
  if(S.teamReg&&size>1){const ch=[];for(let i=0;i<list.length;i+=size)ch.push(list.slice(i,i+size));return shuffle(ch).map((ps,i)=>mk(i,ps))}
  if(S.balance){
    const sorted=shuffle(list).sort((x,y)=>(+y.seed)-(+x.seed)||L(y)-L(x));
    if(size==1)return sorted.map((p,i)=>mk(i,[p]));
    const nT=list.length/size,bk=Array.from({length:nT},()=>[]);
    sorted.forEach((p,i)=>{const r=Math.floor(i/nT),pos=i%nT;bk[r%2?nT-1-pos:pos].push(p)});
    const st=ps=>ps.reduce((x,p)=>x+L(p),0);
    bk.sort((x,y)=>st(y)-st(x));
    return bk.map((ps,i)=>mk(i,ps));
  }
  const sd=shuffle(list.filter(p=>p.seed)),rest=shuffle(list.filter(p=>!p.seed));
  if(size==1)return sd.concat(rest).map((p,i)=>mk(i,[p]));
  const nT=list.length/size,bk=Array.from({length:nT},()=>[]);
  sd.forEach((p,i)=>bk[i%nT].push(p));
  bk.forEach(b=>{while(b.length<size)b.push(rest.shift())});
  return bk.map((ps,i)=>mk(i,ps));
}
// Liga por jornadas (método del círculo): en cada jornada cada uno juega una vez; con impares, uno descansa.
function rrRounds(ids){
  const L=ids.slice();if(L.length%2)L.push(null);const n=L.length,R=[];let arr=L;
  for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++){const a=arr[i],b=arr[n-1-i];if(a!=null&&b!=null)pr.push(r%2&&i==0?[b,a]:[a,b])}R.push(pr);arr=[arr[0],arr[n-1],...arr.slice(1,n-1)]}
  return R;
}
function buildMatches(){
  S.matches=[];const g=S.groupsList.length,ida=rl().ida,M=[];
  if(S.pairing=='cruzado'&&g>1){
    const raw=[];
    for(let x=0;x<g;x++)for(let y=x+1;y<g;y++){const A=S.groupsList[x],B=S.groupsList[y],k=Math.min(+S.rivals,B.length);
      A.forEach((a,i)=>{for(let t=0;t<k;t++)raw.push({g:x,h:y,a,b:B[(i+t)%B.length]})})}
    const J=[];raw.forEach(m=>{let j=0;while(J[j]&&(J[j].has(m.a)||J[j].has(m.b)))j++;(J[j]=J[j]||new Set()).add(m.a);J[j].add(m.b);m.j=j});
    const nj=J.length;raw.forEach(m=>{M.push({...m,sa:null,sb:null,v:0});if(ida)M.push({g:m.g,h:m.h,a:m.b,b:m.a,j:m.j+nj,sa:null,sb:null,v:1})});
  }else S.groupsList.forEach((ids,gi)=>{const R=rrRounds(ids),n=R.length;
    R.forEach((pr,j)=>pr.forEach(([a,b])=>{M.push({g:gi,h:gi,a,b,j,sa:null,sb:null,v:0});if(ida)M.push({g:gi,h:gi,a:b,b:a,j:j+n,sa:null,sb:null,v:1})}))});
  S.matches=M.sort((x,y)=>x.j-y.j||x.g-y.g);
}
function draw(){
  if(S.multi){S.multi.ph=0;S.multi.hist=[];syncPhase0();const e=planCheck(names().length/(+S.size||1));if(e)return notice(e)}
  const list=names(),size=+S.size;
  if(!S.premium&&list.length>FREE.maxPlayers)return paywall(`La versión gratuita permite hasta ${FREE.maxPlayers} participantes.`);
  if(list.length>256)return notice('Máximo 256 participantes.');
  if(list.length%size)return notice(`Con modo "${modeName(size)}" necesitas un número de jugadores múltiplo de ${size}. Ahora hay ${list.length}.`);
  const old={};(S.teams||[]).forEach(t=>{if(t.members&&t.members.length==1)old[t.members[0].toLowerCase()]=t});
  const teams=formTeams(plist(),size,old);
  if(teams.length<2)return notice('Hacen falta al menos 2 participantes o equipos.');
  if(S.format=='doble'&&teams.length<3)return notice('La doble eliminación necesita al menos 3 participantes.');
  S.teams=teams;S.drawn=(S.drawn||0)+1;S.matches=[];S.ko=null;S.de=null;S.groupsList=[];
  if(S.format=='eliminacion'){S.ko=buildKO(teams.map(t=>t.id));S.step=3}
  else if(S.format=='doble'){S.de=buildDE(teams.map(t=>t.id));S.step=3}
  else{
    const g=S.format=='liguilla'||S.format=='suizo'?1:Math.max(1,Math.min(+S.groups,Math.floor(teams.length/2)));
    S.groupsList=Array.from({length:g},()=>[]);
    teams.forEach((t,i)=>{const r=Math.floor(i/g),pos=i%g,k=S.balance&&r%2?g-1-pos:pos;S.groupsList[k].push(t.id)});
    S.liga=null;
    if(S.format=='suizo'){
      const ids=teams.map(t=>t.id),odd=ids.length%2,bye=odd?ids[ids.length-1]:null,pool=odd?ids.slice(0,-1):ids,half=pool.length/2;
      S.groupsList=[ids];S.swiss={bye:[bye]};
      for(let i=0;i<half;i++){const a=S.balance?pool[i]:pool[2*i],b=S.balance?pool[i+half]:pool[2*i+1];S.matches.push({g:0,h:0,a,b,sa:null,sb:null,v:0,r:0})}
    }else buildMatches();
    S.step=1;
  }
  autoMaybe(true);save();render();
}
function moveTeam(id,to){
  to=+to;const from=S.groupsList.findIndex(g=>g.includes(id));if(from<0||from===to)return render();
  if(S.groupsList[from].length<=2){render();return notice('Cada grupo necesita al menos 2 equipos.')}
  const doIt=()=>{S.groupsList[from]=S.groupsList[from].filter(x=>x!==id);S.groupsList[to].push(id);buildMatches();S.ko=null;S.de=null;S.liga=null;autoMaybe(true);save();render()};
  if(S.matches.some(m=>m.sa!=null||m.sb!=null)){render();confirmAct('Al cambiar un equipo de grupo se vuelven a crear los partidos y se pierden los resultados anotados.',doIt)}else doIt();
}
let tmpLogo,tmpColor;
function teamForm(id){
  const t=team(id);tfId=id;tmpLogo=undefined;tmpColor=okCol(t.color)?t.color:PAL[id%PAL.length];
  $('modalBody').innerHTML=`<h2>Editar equipo</h2>
  <div style="display:flex;gap:12px;align-items:center"><span id="tf-pv">${teamAvatar({logo:t.logo,color:tmpColor,name:t.name},56)}</span>
    <div><input id="tf-f" type="file" accept="image/jpeg,image/png,image/webp" style="display:none" data-change="pickLogo(this)">
    <button class="sec" data-click="clickEl('tf-f')">Escudo</button> <button class="sec" data-click="tfLogoClear()">Quitar</button></div></div>
  <label for="tf-n">Nombre</label><input id="tf-n" maxlength="30" value="${esc(t.name)}" data-input="tfPrev()">
  <label>Color</label><div class="chips">${PAL.map(c=>`<button class="sw" aria-label="Color ${c}" style="background:${c}" data-click="tfColor('${c}')"></button>`).join('')}</div>
  <label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input id="tf-s" type="checkbox" style="width:auto" ${t.seed?'checked':''}> Cabeza de serie</label>
  ${t.members&&t.members.length>1?`<p class="small">Integrantes: ${t.members.map(esc).join(', ')}</p><p class="small">Si repites el sorteo, el nombre y el escudo de un equipo se pierden (los de un jugador solo se conservan).</p>`:''}
  <div class="err" id="tf-m" role="alert"></div>
  <div class="row"><button data-click="saveTeam(${id})">Guardar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  $('modal').classList.add('on');
}
let tfId=0;
function tfPrev(){const t=team(tfId)||{};$('tf-pv').innerHTML=teamAvatar({logo:tmpLogo===undefined?t.logo:tmpLogo,color:tmpColor,name:$('tf-n').value||'?'},56)}
function pickLogo(inp){
  const f=inp.files&&inp.files[0],m=$('tf-m');if(!f)return;
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6){m.textContent='Elige una imagen JPG, PNG o WebP de menos de 8 MB.';return}
  const r=new FileReader();
  r.onload=()=>{const img=new Image();
    img.onload=()=>{const z=64,c=document.createElement('canvas');c.width=c.height=z;const k=Math.min(img.width,img.height);
      c.getContext('2d').drawImage(img,(img.width-k)/2,(img.height-k)/2,k,k,0,0,z,z);
      let q=.7,d=c.toDataURL('image/jpeg',q);while(d.length>6000&&q>.3){q-=.15;d=c.toDataURL('image/jpeg',q)}
      tmpLogo=d;tfPrev();m.textContent=''};
    img.onerror=()=>{m.textContent='No se pudo leer la imagen.'};img.src=r.result};
  r.readAsDataURL(f);
}
function saveTeam(id){
  const t=team(id),n=$('tf-n').value.trim(),m=$('tf-m');
  if(n.length<1||n.length>30){m.textContent='El nombre debe tener entre 1 y 30 caracteres.';return}
  t.name=n;t.color=tmpColor;t.seed=$('tf-s').checked;
  if(tmpLogo!==undefined){if(tmpLogo&&okAv(tmpLogo))t.logo=tmpLogo;else delete t.logo}
  save();closeModal();render();
}
function setName(v){S.name=String(v).slice(0,80);save()}
function setGame(v){S.game=String(v).slice(0,60);detectGame()}
function setNext(k,v){if(k=='nextN'||k=='nextExtra'||k=='koTop'){S[k]=+v;save();render()}}
function pfTitle(v){pf.title=String(v).slice(0,40)}
function tfLogoClear(){tmpLogo='';tfPrev()}
function tfColor(c){if(okCol(c)){tmpColor=c;tfPrev()}}
function authSwitch(m){authMode=m=='register'?'register':'login';authForm()}
function saveDemoName(){S.demoName=($('dn').value||'').trim().slice(0,24);save();closeModal();render()}
function clickEl(id){const e=$(id);if(e)e.click()}
function pickModeVal(v){if(v)pickMode(+v)}
function selectEl(e){if(e&&e.select)e.select()}
function openPub(){if(S.pub&&S.pub.code)window.open(pubUrl(S.pub.code),'_blank','noopener')}
function openPortal(){if(CFG.portal)window.open(CFG.portal,'_blank','noopener')}
function setRule(k,v){S.rules=Object.assign(rl(),{[k]:v});save();render()}

function calc(ids,matches){
  const rows=ids.map(id=>({id,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0}));
  const by=Object.fromEntries(rows.map(r=>[r.id,r]));
  matches.filter(mOk).forEach(m=>{
    const A=by[m.a],B=by[m.b],w=A&&B?0:1;
    const up=(X,gf,gc)=>{if(!X)return;X.pj++;X.gf+=gf;X.gc+=gc;const R=rl();if(gf>gc){X.g++;X.pts+=R.win}else if(gf<gc)X.p++;else{X.e++;X.pts+=R.draw}};
    up(A,m.sa,m.sb);up(B,m.sb,m.sa)});
  const ord=TB[rl().tb]||TB.dg;
  if(ord.includes('h2h')){const ms=matches.filter(mOk),grp={};rows.forEach(r=>{r.hp=0;r.hd=0;(grp[r.pts]=grp[r.pts]||[]).push(r)});
    Object.values(grp).forEach(G=>{if(G.length<2)return;const B=Object.fromEntries(G.map(r=>[r.id,r])),R=rl();
      ms.forEach(m=>{const A=B[m.a],C=B[m.b];if(!A||!C)return;A.hd+=m.sa-m.sb;C.hd+=m.sb-m.sa;if(m.sa>m.sb)A.hp+=R.win;else if(m.sa<m.sb)C.hp+=R.win;else{A.hp+=R.draw;C.hp+=R.draw}})})}
  const K={dg:(x,y)=>(y.gf-y.gc)-(x.gf-x.gc),gf:(x,y)=>y.gf-x.gf,w:(x,y)=>y.g-x.g,h2h:(x,y)=>(y.hp-x.hp)||(y.hd-x.hd)};
  return rows.sort((x,y)=>{if(y.pts!==x.pts)return y.pts-x.pts;for(const k of ord){const d=K[k](x,y);if(d)return d}return 0});
}
const TB={dg:['dg','gf'],h2h:['h2h','dg','gf'],gf:['gf','dg'],w:['w','dg','gf']};
const TBN={dg:'Diferencia y luego a favor',h2h:'Enfrentamiento directo',gf:'Más a favor',w:'Más victorias'};
const standings=gi=>S.format=='suizo'?swissRows():calc(S.groupsList[gi],S.matches);
/* ===== Sistema suizo ===== */
const swissRounded=()=>S.swiss&&S.swiss.bye?S.swiss.bye.length:0;
const swissTotal=()=>{const n=((S.groupsList&&S.groupsList[0])||S.teams||[]).length||2;const auto=Math.max(1,Math.ceil(Math.log2(Math.max(2,n))));return Math.max(1,Math.min(+S.swissRounds>0?+S.swissRounds:auto,n-1))};
function swissRows(){
  const ids=(S.groupsList&&S.groupsList[0])||[],rows=calc(ids,S.matches),by=Object.fromEntries(rows.map(r=>[r.id,r]));
  ((S.swiss&&S.swiss.bye)||[]).forEach(b=>{if(b!=null&&by[b]){by[b].pts+=rl().win;by[b].g++;by[b].pj++}});
  const pts={};rows.forEach(r=>{pts[r.id]=r.pts;r.bh=0});
  S.matches.filter(mOk).forEach(m=>{if(by[m.a])by[m.a].bh+=pts[m.b]||0;if(by[m.b])by[m.b].bh+=pts[m.a]||0});
  return rows.sort((x,y)=>y.pts-x.pts||y.bh-x.bh||(y.gf-y.gc)-(x.gf-x.gc)||y.gf-x.gf);
}
function swissPair(){
  const rows=swissRows(),played=new Set();
  S.matches.forEach(m=>{played.add(m.a+'-'+m.b);played.add(m.b+'-'+m.a)});
  let pool=rows.map(r=>r.id),bye=null;
  if(pool.length%2){
    const had=new Set((S.swiss.bye||[]).filter(x=>x!=null));
    for(let i=pool.length-1;i>=0;i--)if(!had.has(pool[i])){bye=pool[i];break}
    if(bye==null)bye=pool[pool.length-1];
    pool=pool.filter(x=>x!==bye);
  }
  const pairs=[],rec=rest=>{
    if(!rest.length)return true;const a=rest[0];
    for(let i=1;i<rest.length;i++){const b=rest[i];if(played.has(a+'-'+b))continue;
      pairs.push([a,b]);if(rec(rest.filter((_,k)=>k!=0&&k!=i)))return true;pairs.pop()}
    return false};
  if(!rec(pool)){pairs.length=0;for(let i=0;i+1<pool.length;i+=2)pairs.push([pool[i],pool[i+1]])}
  return {pairs,bye};
}
function swissLastDone(){const R=swissRounded();return R>0&&S.matches.filter(m=>m.r===R-1).every(mOk)}
function genRound(){
  if(!S.swiss||!swissLastDone()||swissRounded()>=swissTotal())return;
  const r=swissRounded(),{pairs,bye}=swissPair();
  pairs.forEach(([a,b])=>S.matches.push({g:0,h:0,a,b,sa:null,sb:null,v:0,r}));
  S.swiss.bye.push(bye);S.step=2;autoMaybe(false);save();render();
}
function swissToKO(){
  const n=+S.swissCut;if(!(n>=2)||!swissLastDone()||swissRounded()<swissTotal())return;
  S.ko=buildKO(swissRows().slice(0,n).map(r=>r.id));S.step=3;autoMaybe(false);save();render();
}
function viewSwiss(){
  const rows=swissRows(),R=swissRounded(),T=swissTotal(),cut=+S.swissCut||0,fin=R>=T&&swissLastDone();
  let h=`<div class="card" id="tt-clasif"><h2>Clasificación · ronda ${R} de ${T}</h2>${table(rows,S.multi&&!multiLast()?(+S.multi.plan[S.multi.ph].pass||0):fin&&cut?cut:0,true)}<p class="small">Si hay empate a puntos, desempata el BH: la suma de los puntos de tus rivales.</p></div>`;
  if(fin){
    h+=`<div class="champ">${cut||(S.multi&&!multiLast())?'Líder tras las rondas':'Campeón'}: <b>${tag(rows[0].id)}</b></div>`;
    if(cut)h+=S.ko?'':`<div class="card noro" id="tt-ronda"><h2>Eliminatoria final</h2><p class="small">Pasan los ${cut} mejores de la clasificación.</p><button data-click="swissToKO()">Generar eliminatoria →</button></div>`;
  }else h+=`<div class="card noro" id="tt-ronda"><h2>Siguiente ronda</h2><p class="small">${swissLastDone()?'Ya puedes sortear la ronda '+(R+1)+': enfrenta a los que van parejos, sin repetir rivales.':'Anota todos los resultados de la ronda '+R+' para generar la siguiente.'}</p>
    <button ${swissLastDone()?'':'disabled style="opacity:.4"'} data-click="genRound()">Generar ronda ${R+1} →</button></div>`;
  for(let r=R-1;r>=0;r--){
    const ms=S.matches.map((m,i)=>[m,i]).filter(([m])=>m.r===r),b=S.swiss.bye[r];
    h+=`<div class="card"><h2>Ronda ${r+1}</h2>${ms.map(([m,i])=>matchRow(m,'setScore',i)).join('')}${b!=null?`<div class="small" style="margin-top:8px">Descansa y suma la victoria: ${tag(b)}</div>`:''}</div>`;
  }
  return h+`${shareBtns()}`;
}
function setScore(i,side,v){const m=S.matches[i];m[side]=v===''?null:Math.max(0,parseInt(v)||0);save();render()}
const mOk=m=>m.sa!=null&&m.sb!=null&&!(rl().noDraw&&m.sa===m.sb);
const groupsDone=()=>S.matches.length&&S.matches.every(mOk);

function buildKO(seeds){
  let size=2;while(size<seeds.length)size*=2;
  let order=[1];while(order.length<size){const n=order.length*2;order=order.flatMap(s=>[s,n+1-s])}
  const rounds=[];
  rounds.push(Array.from({length:size/2},(_,i)=>{
    const a=seeds[order[2*i]-1],b=seeds[order[2*i+1]-1];
    return {a:a??null,b:b??null,sa:null,sb:null,bye:a==null||b==null}}));
  for(let n=size/4;n>=1;n/=2)rounds.push(Array.from({length:n},()=>({a:null,b:null,sa:null,sb:null,bye:false})));
  return rounds;
}
function winner(m){
  if(m.bye)return m.a??m.b;
  if(m.a==null||m.b==null||m.sa==null||m.sb==null)return null;
  if(m.sa!==m.sb)return m.sa>m.sb?m.a:m.b;
  if(rl().pen&&m.pa!=null&&m.pb!=null&&m.pa!==m.pb)return m.pa>m.pb?m.a:m.b;
  return null;
}
function resolveKO(){
  S.ko.forEach((r,ri)=>{if(ri>0)r.forEach((m,i)=>{const na=winner(S.ko[ri-1][2*i]),nb=winner(S.ko[ri-1][2*i+1]);
    if(m.a!==na||m.b!==nb){m.a=na;m.b=nb;m.sa=m.sb=m.pa=m.pb=null}})});
  const N=S.ko.length;
  if(!S.third||N<2){S.k3=null;return}
  const lo=m=>{if(m.bye)return null;const w=winner(m);return w==null?null:(w===m.a?m.b:m.a)};
  const k=S.k3||(S.k3={a:null,b:null,sa:null,sb:null,pa:null,pb:null}),na=lo(S.ko[N-2][0]),nb=lo(S.ko[N-2][1]);
  if(k.a!==na||k.b!==nb){k.a=na;k.b=nb;k.sa=k.sb=k.pa=k.pb=null}
}
function setThird(v){S.third=!!v&&!!S.ko&&S.ko.length>=2;if(S.ko)resolveKO();save();render()}
function setK3(side,v){if(!S.k3)return;S.k3[side]=v===''?null:Math.max(0,parseInt(v)||0);save();render()}
function qualifiers(){
  const q=[],rest=[];
  S.groupsList.forEach((_,gi)=>standings(gi).forEach((r,pos)=>{const o={id:r.id,pos,pts:r.pts,d:r.gf-r.gc,gf:r.gf};(pos<S.nextN?q:rest).push(o)}));
  const cmp=(x,y)=>x.pts-y.pts||x.d-y.d||x.gf-y.gf;
  q.sort((x,y)=>x.pos-y.pos||cmp(y,x));rest.sort((x,y)=>cmp(y,x));
  return q.concat(rest.slice(0,+S.nextExtra)).map(x=>x.id);
}
function genNext(){
  const ids=qualifiers();
  if(ids.length<2)return notice('Tienen que pasar al menos 2 equipos.');
  S.ko=null;S.de=null;S.liga=null;
  if(S.nextKind=='doble'&&ids.length<3)return notice('La doble eliminación necesita al menos 3 equipos.');
  if(S.nextKind=='ko')S.ko=buildKO(ids);
  else if(S.nextKind=='doble')S.de=buildDE(ids);
  else{const ms=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){ms.push({a:ids[i],b:ids[j],sa:null,sb:null});if(rl().ida)ms.push({a:ids[j],b:ids[i],sa:null,sb:null})}S.liga={ids,matches:ms}}
  S.step=3;autoMaybe(false);save();render();
}
function ligaToKO(){const r=calc(S.liga.ids,S.liga.matches).slice(0,+S.koTop).map(x=>x.id);if(r.length<2)return notice('Hacen falta al menos 2 equipos.');S.ko=buildKO(r);autoMaybe(false);save();render()}
function setLiga(i,side,v){const m=S.liga.matches[i];m[side]=v===''?null:Math.max(0,parseInt(v)||0);save();render()}
function setKO(r,i,side,v){const m=S.ko[r][i];m[side]=v===''?null:Math.max(0,parseInt(v)||0);save();render()}
function roundName(ri,total){const left=total-ri;return left==1?'Final':left==2?'Semifinales':left==3?'Cuartos de final':'Ronda '+(ri+1)}



/* ===== Información del torneo y estado ===== */
const okUrl=u=>/^https?:\/\/[^\s<>"']{3,200}$/i.test(u||'');
const inf=()=>Object.assign({desc:'',rules:'',start:'',end:'',org:'',contact:'',discord:'',web:'',stream:''},S.info||{});
function setInfo(k,v){S.info=Object.assign(inf(),{[k]:String(v).slice(0,k=='rules'?800:k=='desc'?400:200)});save();render()}
const fmtDate=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return '';const [y,m,dd]=d.split('-');return `${+dd}/${+m}/${y}`};
function estado(){
  if(tournamentDone())return {t:'Finalizado',c:'done'};
  const started=(S.matches||[]).some(m=>m.sa!=null||m.sb!=null)||(S.ko&&S.ko.some(r=>r.some(m=>m.sa!=null)))||(S.liga&&S.liga.matches.some(m=>m.sa!=null))||(S.de&&S.de.m.some(m=>m.sa!=null));
  if(started)return {t:'En curso',c:'live'};
  if(S.teams&&S.teams.length)return {t:'Sorteo hecho',c:'next'};
  return {t:'En preparación',c:'next'};
}
function statusBar(){
  const e=estado(),i=inf(),f=fmtDate(i.start),g=fmtDate(i.end);
  const gm=findGame(S.game)||{k:'x',n:S.game||'',cat:'',al:[]},L=allMatches().filter(x=>x.m.a!=null&&x.m.b!=null&&x.m.a!==-1&&x.m.b!==-1),pj=L.filter(x=>played(x.m)).length,tot=L.length,pc=tot?Math.round(pj*100/tot):0;
  return `<div class="sbar"><div class="sbar-art">${gArt(gm,'s')}</div><div class="sbar-tx"><span class="kicker">${esc(S.game||'')}${f?` · ${esc(f)}${g&&g!==f?' – '+esc(g):''}`:''}</span><b class="sbar-n">${esc(S.name)}</b>
  ${tot?`<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${tot}" aria-valuenow="${pj}" aria-label="Partidos jugados"><i style="width:${pc}%"></i></div><span class="small">${pj} de ${tot} partidos jugados</span>`:`<span class="small">${(S.teams||[]).length} participantes</span>`}</div><div class="sbar-side"><span class="st ${e.c}">${e.t}</span>${pubBtn()}${delBtn()}</div></div>`;
}
function statusBarOld(){
  const e=estado(),i=inf(),f=fmtDate(i.start),g=fmtDate(i.end);
  return `<div class="statusbar"><div style="min-width:0"><b>${esc(S.name)}</b> <span class="small">· ${esc(S.game)}${f?` · ${esc(f)}${g&&g!==f?' – '+esc(g):''}`:''}</span></div><span class="st ${e.c}">${e.t}</span></div>`;
}
function infoCard(){
  const i=inf();
  return `<div class="card" id="tt-info"><h2>Información</h2>
  <p class="small">Opcional. Se muestra en la página pública del torneo.</p>
  <label for="i-d">Descripción</label><textarea id="i-d" maxlength="400" style="min-height:70px" data-change="setInfo('desc',this.value)">${esc(i.desc)}</textarea>
  <div class="row"><div><label for="i-s">Empieza</label><input id="i-s" type="date" value="${esc(i.start)}" data-change="setInfo('start',this.value)"></div>
  <div><label for="i-e">Termina</label><input id="i-e" type="date" value="${esc(i.end)}" data-change="setInfo('end',this.value)"></div></div>
  <div class="row"><div><label for="i-o">Organiza</label><input id="i-o" maxlength="60" value="${esc(i.org)}" data-change="setInfo('org',this.value)"></div>
  <div><label for="i-c">Contacto</label><input id="i-c" maxlength="80" value="${esc(i.contact)}" data-change="setInfo('contact',this.value)"></div></div>
  <div class="row"><div><label for="i-dc">Discord (enlace)</label><input id="i-dc" maxlength="120" placeholder="https://discord.gg/…" value="${esc(i.discord)}" data-change="setInfo('discord',this.value)"></div>
  <div><label for="i-w">Web (enlace)</label><input id="i-w" maxlength="120" placeholder="https://…" value="${esc(i.web)}" data-change="setInfo('web',this.value)"></div></div>
  <label for="i-st">Directo (Twitch, YouTube, Kick…)</label><input id="i-st" maxlength="160" placeholder="https://twitch.tv/…" value="${esc(i.stream)}" data-change="setInfo('stream',this.value)">
  ${i.stream&&!okUrl(i.stream)?'<p class="small bad">El enlace tiene que empezar por https://</p>':''}
  ${strEditor()}
  <label for="i-r">Reglas del torneo</label><textarea id="i-r" maxlength="800" style="min-height:90px" placeholder="Ej.: partidos de 10 minutos, sin trampas, el resultado lo anota el organizador…" data-change="setInfo('rules',this.value)">${esc(i.rules)}</textarea></div>`;
}
/* ===== Premios ===== */
const OBJ=()=>({gf:`Más ${(UN[S.unit]||UN.goles)[1]} a favor`,gc:`Mejor defensa (menos ${(UN[S.unit]||UN.goles)[1]} en contra)`,w:'Más victorias',big:'Mayor goleada'});
const prz=()=>S.prizes||(S.prizes=[]);
const uidp=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const koLike=()=>((S.format!='liguilla'&&S.format!='suizo')||!!S.ko)&&!S.de&&S.format!='doble';
const placeLabel=n=>(S.de||S.format=='doble')?({1:'Campeón (1.º)',2:'Subcampeón (2.º)',3:'Tercer puesto (3.º)',4:'Cuarto puesto (4.º)'}[n]||n+'.º'):koLike()?({1:'Campeón (1.º)',2:'Subcampeón (2.º)',3:S.third?'Tercer puesto (3.º)':'Semifinalistas (3.º y 4.º)',4:'Cuarto puesto (4.º)',5:'Cuartos de final (5.º a 8.º)',9:'Octavos de final (9.º a 16.º)'}[n]||n+'.º'):n+'.º puesto';
const placeOpts=()=>(S.de||S.format=='doble')?[1,2,3,4]:koLike()?(S.third?[1,2,3,4,5,9]:[1,2,3,5,9]):[1,2,3,4,5,6,7,8];
function tournamentDone(){
  if(S.multi&&!multiLast())return false;
  if(S.de)return deChamp()!=null;
  if(S.ko)return winner(S.ko[S.ko.length-1][0])!=null;
  if(S.liga)return S.liga.matches.length>0&&S.liga.matches.every(mOk);
  if(S.format=='suizo')return swissRounded()>=swissTotal()&&swissLastDone()&&!(+S.swissCut>=2);
  if(S.format=='liguilla')return !!groupsDone();
  return false;
}
function placeIds(n){
  if(S.de)return dePlace(n);
  if(S.ko){
    const R=S.ko,N=R.length,fin=R[N-1][0],w=winner(fin);
    if(n==1)return {ids:w!=null?[w]:[],done:w!=null};
    if(n==2){const l=w!=null?(fin.a===w?fin.b:fin.a):null;return {ids:l!=null?[l]:[],done:l!=null}}
    if(S.third&&S.k3&&(n==3||n==4)){const w3=winner(S.k3),r3=w3==null?null:(n==3?w3:(w3===S.k3.a?S.k3.b:S.k3.a));return {ids:r3!=null?[r3]:[],done:r3!=null}}
    const r=N-1-Math.round(Math.log2(n-1));if(r<0||r>N-2)return {ids:[],done:false};
    const ids=[];let all=true;
    R[r].forEach(m=>{if(m.bye)return;const w2=winner(m);if(w2==null){all=false;return}const l=w2===m.a?m.b:m.a;if(l!=null)ids.push(l)});
    return {ids,done:all&&ids.length>0};
  }
  if(S.liga){const rows=calc(S.liga.ids,S.liga.matches);return {ids:rows[n-1]?[rows[n-1].id]:[],done:tournamentDone()}}
  if((S.format=='liguilla'||S.format=='suizo')&&S.groupsList&&S.groupsList.length){const rows=standings(0);return {ids:rows[n-1]?[rows[n-1].id]:[],done:tournamentDone()}}
  return {ids:[],done:false};
}
function tstats(){
  const st={},ms=[].concat(S.matches||[],S.liga?S.liga.matches:[],...(S.ko||[]).map(r=>r.filter(m=>!m.bye)),S.ko&&S.third&&S.k3?[S.k3]:[],S.de?S.de.m.filter(deReal):[]);
  const add=(id,gf,gc)=>{const t=st[id]||(st[id]={id,w:0,gf:0,gc:0});t.gf+=gf;t.gc+=gc;if(gf>gc)t.w++};
  const ok=ms.filter(m=>m.a!=null&&m.b!=null&&m.sa!=null&&m.sb!=null);
  ok.forEach(m=>{add(m.a,m.sa,m.sb);add(m.b,m.sb,m.sa)});
  return {st,ms:ok};
}
function objWin(k){
  const {st,ms}=tstats(),arr=Object.values(st),done=tournamentDone();
  if(!arr.length)return {ids:[],done:false};
  let ids=[];
  if(k=='gf'||k=='w'){const key=k=='gf'?'gf':'w',mx=Math.max(...arr.map(t=>t[key]));ids=mx>0?arr.filter(t=>t[key]==mx).map(t=>t.id):[]}
  else if(k=='gc'){const mn=Math.min(...arr.map(t=>t.gc));ids=arr.filter(t=>t.gc==mn).map(t=>t.id)}
  else{let bd=0,bi=null;ms.forEach(m=>{const d=Math.abs(m.sa-m.sb);if(d>bd){bd=d;bi=m.sa>m.sb?m.a:m.b}});ids=bi!=null?[bi]:[]}
  return {ids,done};
}
function prizeWho(p){
  if(p.kind=='pos')return placeIds(p.n);
  if(p.kind=='obj')return objWin(p.obj);
  const w=p.who||'';
  if(w.indexOf('t:')==0){const id=+w.slice(2);return {ids:team(id)?[id]:[],done:true}}
  if(w.indexOf('p:')==0||w.indexOf('x:')==0)return {text:w.slice(2),done:true};
  return {ids:[],done:false};
}
const prizeTitle=p=>p.kind=='pos'?placeLabel(p.n):p.kind=='obj'?(OBJ()[p.obj]||'Objetivo'):(p.title||'Premio especial');
function whoHtml(p){
  const r=prizeWho(p);
  if(r.text)return `<b>${esc(r.text)}</b>`;
  if(!r.ids||!r.ids.length)return '<span class="small">Pendiente: se asigna con los resultados.</span>';
  return `${r.done?'Ganador':'Va ganando'}: ${r.ids.map(id=>tag(id)).join(' ')}${r.ids.length>1?' <span class="small">(empate)</span>':''}`;
}
function addPrize(p){if(prz().length>=12)return notice('Máximo 12 premios.');prz().push(Object.assign({id:uidp(),text:''},p));save();render()}
function delPrize(id){S.prizes=prz().filter(p=>p.id!==id);save();render()}
function setPrize(id,k,v){const p=prz().find(x=>x.id===id);if(!p)return;p[k]=String(v).slice(0,k=='text'?80:k=='title'?40:60);save();render()}
let pf={kind:'pos',n:1,obj:'gf',title:''};
function pfSet(k,v){pf[k]=v;render()}
function pfAdd(){
  if(pf.kind=='pos')addPrize({kind:'pos',n:+pf.n});
  else if(pf.kind=='obj')addPrize({kind:'obj',obj:pf.obj});
  else{const t=(pf.title||'').trim();if(!t)return notice('Escribe el nombre del premio, por ejemplo «Mejor jugador».');addPrize({kind:'libre',title:t.slice(0,40),who:''});pf.title=''}
}
function pTpl(k){
  const base=[{kind:'pos',n:1},{kind:'pos',n:2},{kind:'pos',n:3}];
  const extra=k=='full'?[{kind:'obj',obj:'gf'},{kind:'obj',obj:'gc'}]:[];
  base.concat(extra).forEach(p=>{if(prz().length<12&&!prz().some(q=>q.kind==p.kind&&q.n===p.n&&q.obj===p.obj))prz().push(Object.assign({id:uidp(),text:''},p))});
  save();render();
}
function prizeCard(p,k){
  const libre=p.kind=='libre';
  const opts=libre&&S.teams.length?`<label for="pw-${p.id}">¿Quién lo gana?</label><select id="pw-${p.id}" data-change="setPrize('${p.id}','who',this.value)"><option value="">Elegir…</option>
    <optgroup label="${koLike()&&+S.size>1?'Equipos':'Participantes'}">${S.teams.map(t=>`<option value="t:${t.id}" ${p.who=='t:'+t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</optgroup>
    ${+S.size>1?`<optgroup label="Jugadores">${S.teams.flatMap(t=>t.members).map(m=>`<option value="p:${esc(m)}" ${p.who=='p:'+m?'selected':''}>${esc(m)}</option>`).join('')}</optgroup>`:''}</select>
    <label for="px-${p.id}">…o escribe otro ganador</label><input id="px-${p.id}" maxlength="40" value="${p.who&&p.who.indexOf('x:')==0?esc(p.who.slice(2)):''}" data-change="setPrize('${p.id}','who','x:'+this.value)">`
    :(libre?'<p class="small">Después del sorteo podrás elegir quién lo gana.</p>':'');
  return `<div class="pz card${p.kind=='pos'&&p.n<=3?' pz'+p.n:''}"${k==0?' id="tt-premios"':''}><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3 style="margin:0;color:var(--ac)">${esc(prizeTitle(p))}</h3>
    <button class="sec sm" aria-label="Quitar premio" data-click="delPrize('${p.id}')">Quitar</button></div>
    <label for="pt-${p.id}">Premio</label><input id="pt-${p.id}" maxlength="80" placeholder="Ej.: trofeo y 50 €" value="${esc(p.text||'')}" data-change="setPrize('${p.id}','text',this.value)">
    ${opts}<div style="margin-top:10px">${p.kind=='libre'?(prizeWho(p).done?whoHtml(p):''):whoHtml(p)}</div></div>`;
}
function viewPrizes(){
  const L=prz();
  return (L.length?L.map(prizeCard).join(''):`<div class="card" id="tt-premios"><h2>Premios</h2><p class="small">Aquí pones lo que se lleva cada uno. Puedes dar premio por <b>posición</b> (campeón, subcampeón…), por <b>objetivos</b> (más goles, mejor defensa…) o <b>lo que tú quieras</b> (mejor jugador, fair play…). Los de posición y objetivos se asignan solos con los resultados.</p>
    <div class="row"><button data-click="pTpl('podio')">Podio (1.º, 2.º y 3.º)</button><button class="sec" data-click="pTpl('full')">Podio + goleador + defensa</button></div></div>`)
  +`<div class="card"><h2>Añadir premio</h2>
    <div class="chips"><div class="chip ${pf.kind=='pos'?'on':''}" data-click="pfSet('kind','pos')">Por posición</div><div class="chip ${pf.kind=='obj'?'on':''}" data-click="pfSet('kind','obj')">Por objetivo</div><div class="chip ${pf.kind=='libre'?'on':''}" data-click="pfSet('kind','libre')">A mi manera</div></div>
    ${pf.kind=='pos'?`<label for="pf-n">Posición</label><select id="pf-n" data-change="pfSet('n',+this.value)">${placeOpts().map(n=>`<option value="${n}" ${pf.n==n?'selected':''}>${esc(placeLabel(n))}</option>`).join('')}</select>`
     :pf.kind=='obj'?`<label for="pf-o">Objetivo</label><select id="pf-o" data-change="pfSet('obj',this.value)">${Object.entries(OBJ()).map(([k,l])=>`<option value="${k}" ${pf.obj==k?'selected':''}>${esc(l)}</option>`).join('')}</select>`
     :`<label for="pf-t">Nombre del premio</label><input id="pf-t" maxlength="40" placeholder="Ej.: Mejor jugador, Fair play…" value="${esc(pf.title)}" data-input="pfTitle(this.value)">`}
    <div class="row" style="margin-top:12px"><button data-click="pfAdd()">Añadir premio</button>${L.length?`<button class="sec" data-click="pTpl('podio')">Añadir podio</button>`:''}</div></div>`;
}
function prizesText(){
  const L=prz();if(!L.length)return '';
  return '\n\nPremios\n'+L.map(p=>{const r=prizeWho(p),w=r.text||(r.ids||[]).map(id=>team(id).name).join(', ')||'pendiente';return `${prizeTitle(p)}: ${p.text||'—'} → ${w}`}).join('\n');
}
function share(){
  if(!S.premium)return paywall('Compartir resultados es una función Premium.');
  let t=` ${S.name} (${S.game})\n`;
  S.groupsList.forEach((_,gi)=>{t+=S.format=='suizo'||S.format=='liguilla'?`\nClasificación\n`:`\nGrupo ${String.fromCharCode(65+gi)}\n`;standings(gi).forEach((r,i)=>t+=`${i+1}. ${team(r.id).name} - ${r.pts} pts\n`)});
  if(S.ko){const f=S.ko[S.ko.length-1][0],w=winner(f);if(w!=null)t+=`\nCampeón: ${team(w).name}`}
  if(S.de){const w=deChamp();if(w!=null)t+=`\nCampeón: ${team(w).name}`}
  t+=prizesText();
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>alert('Resultados copiados. ¡Pégalos en WhatsApp!'),()=>prompt('Copia los resultados:',t));
}
function reset(){
  if(user&&curId&&!curOwn){curId=null;curOwn=true;curRev=null;curBase=null;const p=S.premium;S=def();S.premium=p;save();render();return}
  if(user&&S.premium&&curId)return tNew();
  if(confirm('¿Empezar un torneo nuevo? Se borra el actual.')){const p=S.premium;S=def();S.premium=p;save();render()}}

let lastKey=null,firstRender=true;
function render(){
  try{document.body.classList.toggle('is-home',!!(HOME&&!RO&&!DIR))}catch(e){}
  const tabs=RO?['Resumen','Participantes','Partidos','Fase final','Premios']:['1. Configurar','2. Sorteo','3. Partidos','4. Fase final','5. Premios'];
  const steps=RO?[10,11,2,3,4]:[0,1,2,3,4];
  const has=RO?[true,(S.teams||[]).length>0,(S.matches||[]).length>0||!!S.ko||!!S.de,!!S.ko||!!S.liga||!!S.de,true]:[true,S.teams.length>0&&S.format!='eliminacion'&&S.format!='doble',S.matches.length>0||!!S.ko||!!S.de,!!S.ko||!!S.liga||!!S.de,true];
  let h=`<header><div class="brand"${RO||DIR?'':' data-click="goHome()" role="button" tabindex="0" aria-label="Inicio" style="cursor:pointer"'}><img src="data:image/png;base64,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" alt="JAVI AI"><div><h1>TORNE<b>AZO</b></h1><small>by JAVI AI${RO||DIR?'':` <span class="badge ${S.premium?'pro':''}">${S.premium?'Premium':'Gratis'}</span>`}</small></div></div>${DIR?'<div class="hdr-r"><span class="st live">Torneos públicos</span></div>':RO?'<div class="hdr-r"><span class="st live">En directo</span></div>':`<div class="hdr-r"><button class="acct" id="tt-help" aria-label="Ayuda y tutorial" data-click="tutoOpen(0)">?</button><button class="acct" id="tt-acct" data-click="openAuth()">${acctLabel()}</button></div>`}</header>
  ${DIR||(HOME&&!RO)?'':`<nav class="tabs" aria-label="Fases del torneo">${tabs.map((t,i)=>`<div class="tab ${S.step==steps[i]?'on':''} ${has[i]?'':'off'}"${i==4?' id="tt-tab-premios"':''} data-click="${has[i]?`set('step',${steps[i]})`:''}">${t}</div>`).join('')}</nav>`}`;
  h+=backBtn();
  if(!DIR&&!(HOME&&!RO)&&!(!RO&&S.step==0)&&(!RO||(roState=='ok'&&S.step!=10)))h+=statusBar();
  if(!RO&&!DIR&&!HOME)h+=guideCard();
  let body='';
  try{body=DIR?viewDir():RO?viewRO():HOME?viewHome():S.step==0?viewSetup():S.step==1?viewDraw():S.step==2?viewMatches():S.step==4?viewPrizes():viewKO()}catch(e){body='<div class="card"><p class="small">No se pudo mostrar esta pantalla.</p></div>'}
  h+=`<div class="view ${DIR?'vDir':HOME&&!RO?'vHome':'v'+S.step}">${body}</div>`;
  if(DIR)h+=`<p class="small" style="text-align:center;margin-bottom:4px"><a href="${esc(location.pathname)}" style="color:var(--ac)">Crea tu propio torneo con TORNEAZO</a> · v${APP_VERSION} · ${langLink()}</p>`;
  else if(RO)h+=`<p class="small" style="text-align:center;margin-bottom:4px"><a href="${esc(location.pathname)}" style="color:var(--ac)">Crea tu propio torneo con TORNEAZO</a> · <a href="${esc(location.pathname)}?directorio" style="color:var(--mut)">Torneos públicos</a> · <a href="#" style="color:var(--mut)" data-click="reportOpen();return false">Denunciar</a> · v${APP_VERSION} · ${langLink()}</p>`;
  else h+=`<p class="small" style="text-align:center;margin-bottom:4px"><a href="#" style="color:var(--mut)" data-click="showNews(true);return false">Novedades</a> · <a href="#" style="color:var(--mut)" data-click="tutoOpen(0);return false">Tutorial</a> · <a href="#" style="color:var(--mut)" data-click="playersOpen();return false">Jugadores</a> · <a href="${esc(location.pathname)}?directorio" style="color:var(--mut)">Torneos públicos</a> · v${APP_VERSION} · ${langLink()}</p>`;
  if(!RO&&!DIR)h+=`<p class="small" style="text-align:center">${S.premium?(CFG.url?'':'<a href="#" style="color:var(--mut)" data-click="setPremium(false);return false">Volver a versión gratuita (demo)</a>'):'<a href="#" style="color:var(--ac)" data-click="paywall(\'Quita los anuncios y desbloquea todo.\');return false">Probar Premium</a>'}</p>`;
  const ap=document.getElementById('app'),key=S.step+':'+(S.drawn||0);
  ap.classList.toggle('anim',key!==lastKey);ap.classList.toggle('ro',RO);lastKey=key;ap.innerHTML=h;afterRender();
  applyBrand();if(TV)tvRender();navSync();
  if(!RO&&!DIR&&S.season&&user&&tournamentDone()&&S._szDone!==S.drawn){S._szDone=S.drawn;setTimeout(()=>seasonAuto(),500)}
  let ad=document.getElementById('ad');
  if(!S.premium){if(!ad){ad=document.createElement('div');ad.id='ad';ad.className='ad';document.body.appendChild(ad)}
    houseAd(ad)}
  else if(ad)ad.remove();
}
function viewSetup(){
  const datos=`<div class="card" id="tt-datos"><h2><span class="stepn">1</span>Juego y formato</h2>
  <div class="row"><div><label for="tt-nombre">Nombre</label><input id="tt-nombre" value="${esc(S.name)}" data-change="setName(this.value)"></div>
  <div><label for="g-in">Juego o deporte</label><input id="g-in" list="juegos" value="${esc(S.game)}" data-change="setGame(this.value)"><datalist id="juegos">${G.map(g=>`<option value="${esc(g.n)}">`).join('')}</datalist></div></div>
  ${seasonField()}
  ${gameBanner()}
  <label>Modo de juego</label><div class="chips" id="tt-modo">${Object.entries(MODES).map(([n,l])=>`<div class="chip ${S.size==n?'on':''}" data-click="pickMode(${n})">${l}${!S.premium&&!FREE.modes.includes(+n)?LOCK:''}</div>`).join('')}
  <select class="mini" aria-label="Otro tamaño de equipo" data-change="pickModeVal(this.value)"><option value="">Otro tamaño…</option>${[6,7,8,9,10,11,12,13,14,15].map(n=>`<option value="${n}" ${S.size==n?'selected':''}>Equipos de ${n}</option>`).join('')}</select></div>
  <label>Formato</label><div class="fmts" id="tt-formato" role="radiogroup" aria-label="Formato">${Object.entries(FORMATS).map(([k,l])=>`<div class="fmt ${(k=='fases'?!!S.multi:!S.multi&&S.format==k)?'on':''}" role="radio" tabindex="0" aria-checked="${k=='fases'?!!S.multi:!S.multi&&S.format==k}" data-click="setFmt('${k}')">${fmtIcon(k)}<b>${l.replace(/ \(.*\)$/,'')}</b><span>${FMT_D[k]}</span></div>`).join('')}</div>
  ${S.multi?planCard():''}
  ${!S.multi&&S.format=='suizo'?`<div class="row"><div><label for="sw-r">Rondas</label><select id="sw-r" data-change="set('swissRounds',+this.value)"><option value="0" ${!S.swissRounds?'selected':''}>Automático</option>${[2,3,4,5,6,7,8,9].map(n=>`<option ${S.swissRounds==n?'selected':''}>${n}</option>`).join('')}</select></div>
  <div><label for="sw-c">Eliminatoria final</label><select id="sw-c" data-change="set('swissCut',+this.value)"><option value="0" ${!S.swissCut?'selected':''}>Sin eliminatoria</option>${[2,4,8].map(n=>`<option value="${n}" ${S.swissCut==n?'selected':''}>Pasan los ${n} mejores</option>`).join('')}</select></div></div>
  <p class="small">En cada ronda juegan todos, pero se enfrentan los que van parejos en puntos y sin repetir rival. Nadie queda eliminado. Con número impar, uno descansa y suma la victoria.</p>`:''}
  ${!S.multi&&S.format=='grupos'?`<label for="tt-ngrupos">Número de grupos</label><select id="tt-ngrupos" data-change="set('groups',+this.value)">${[2,3,4,5,6,8].map(n=>`<option ${S.groups==n?'selected':''}>${n}</option>`).join('')}</select>
  <label>¿Contra quién juega cada uno en la fase de grupos?</label><div class="chips" id="tt-cruzado">
  <div class="chip ${S.pairing=='dentro'?'on':''}" data-click="set('pairing','dentro')">Contra los de su grupo</div>
  <div class="chip ${S.pairing=='cruzado'?'on':''}" data-click="set('pairing','cruzado')">Contra otros grupos (cruzado)</div></div>
  ${S.pairing=='cruzado'?`<label>Rivales de cada grupo (por jugador)</label><select data-change="set('rivals',+this.value)">${[1,2,3,4].map(n=>`<option ${S.rivals==n?'selected':''}>${n}</option>`).join('')}</select><p class="small">Cada jugador se enfrenta a ${S.rivals} rival(es) de cada uno de los otros grupos, nunca a los de su propio grupo.</p>`:''}`:''}</div>
`;
  const reglas=`  <div class="card" id="tt-reglas"><h2><span class="stepn">3</span>Reglas</h2>
  <div class="row"><div><label for="r-w">Puntos por victoria</label><select id="r-w" data-change="setRule('win',+this.value)">${[1,2,3,4,5].map(n=>`<option ${rl().win==n?'selected':''}>${n}</option>`).join('')}</select></div>
  <div><label for="r-d">Puntos por empate</label><select id="r-d" data-change="setRule('draw',+this.value)">${[0,1,2,3].map(n=>`<option ${rl().draw==n?'selected':''}>${n}</option>`).join('')}</select></div></div>
  <label>Empates en los partidos de grupo</label><div class="chips"><div class="chip ${!rl().noDraw?'on':''}" data-click="setRule('noDraw',false)">Se permiten</div><div class="chip ${rl().noDraw?'on':''}" data-click="setRule('noDraw',true)">No se permiten</div></div>
  <label>Partidos de grupo</label><div class="chips"><div class="chip ${!rl().ida?'on':''}" data-click="setRule('ida',false)">Solo ida</div><div class="chip ${rl().ida?'on':''}" data-click="setRule('ida',true)">Ida y vuelta</div></div>
  <label>Si empatan a puntos en la clasificación</label><div class="chips">${Object.keys(TBN).map(k=>`<div class="chip ${(rl().tb||'dg')==k?'on':''}" data-click="setRule('tb','${k}')">${TBN[k]}</div>`).join('')}</div>
  <label>Si hay empate en la eliminatoria</label><div class="chips"><div class="chip ${rl().pen?'on':''}" data-click="setRule('pen',true)">Se decide por penaltis</div><div class="chip ${!rl().pen?'on':''}" data-click="setRule('pen',false)">No se permite empate</div></div></div>
`;
  const part=`  <div class="card" id="tt-part"><h2><span class="stepn">2</span>Participantes</h2>
  <label>Sorteo</label><div class="chips"><div class="chip ${!S.manual&&!S.balance?'on':''}" data-click="setDrawMode('r')">Al azar</div><div class="chip ${S.balance?'on':''}" data-click="setDrawMode('b')">Equilibrado por nivel</div><div class="chip ${S.manual?'on':''}" data-click="setDrawMode('m')">Lo armo yo</div></div>
  <p class="small">${S.manual?'Los equipos se forman siguiendo el orden de tu lista y los grupos se reparten en orden. Después puedes mover cada equipo de grupo.':S.balance?'Reparte a los mejores y a los menos expertos para que todos los equipos y grupos queden parejos. Asigna los niveles abajo.':'Pon un * al final de un nombre para marcarlo como cabeza de serie: el sorteo no los junta en el mismo grupo ni equipo.'}</p>
  <div class="row" style="margin-bottom:6px"><button class="sec" id="tt-niveles" data-click="lvlForm()">Asignar niveles (${plist().filter(p=>p.lv).length} de ${names().length})</button></div><p class="small">Uno por línea (o separados por comas). ${S.premium?'Hasta 256.':`Gratis: hasta ${FREE.maxPlayers}.`} ${S.size>1?`Con ${modeName(S.size)} se forman equipos de ${S.size}.`:''}</p>
  <textarea data-input="setText(this.value)" data-change="refreshLvq()" placeholder="Baruc&#10;Javi&#10;Willy&#10;...">${esc(S.players)}</textarea>
  <p class="small" id="count">${countText()}</p>
  ${S.teamReg&&+S.size>1?`<p class="small teamreg">Equipos inscritos: cada ${+S.size} nombres seguidos de la lista forman un equipo y el sorteo solo los reparte en grupos. <a href="#" data-click="setTeamReg(false);return false">Formar los equipos al azar</a></p>`:''}
  <div id="tt-lvq">${lvQuick()}</div>
  <div class="row" style="margin-bottom:6px"><button class="sec" id="tt-lista" data-click="listaForm()">Pasar lista${allP().length?` (${names().length} de ${allP().length})`:''}${S.selfCk&&cks.length?` · ${ckSet().size} por QR`:''}</button></div>
  <div class="row" id="tt-sorteo"><button data-click="drawGo()">Hacer sorteo</button><button class="sec" data-click="reset()">Nuevo torneo</button></div>
  <div class="row" style="margin-top:8px"><button class="sec" data-click="dupT()">Duplicar torneo</button></div></div>`;
  return `${setupHero()}<div class="setup"><div class="scol smain">${datos}${reglas}${horarioCard()}<div class="duo">${pubCard()}${regCard()}</div>${orgCard()}${alertsCard()}${infoCard()}<div class="duo">${newsCard()}${sponsCard()}</div></div><div class="scol sside">${part}</div></div>`;
}
function viewDraw(){
  const g=S.groupsList.length;
  return guestCard()+phasesCard()+`<div class="card" id="tt-sort"><h2>${RO?'Participantes':'Resultado del sorteo'}</h2>${RO?'':`<p class="small">Toca «Editar» para cambiar el nombre, el color y el escudo, o marcar un cabeza de serie.${g>1?' Con el selector de la derecha cambias un equipo de grupo.':''}</p>`}<div class="gwrap">`+S.groupsList.map((ids,gi)=>`<div class="gbox"><h3>${S.format=='liguilla'?'Liguilla':S.format=='suizo'?'Participantes':'Grupo '+String.fromCharCode(65+gi)}</h3>
  ${ids.map((id,k)=>`<div class="trow"${gi==0&&k==0?' id="tt-equipo"':''}><div style="min-width:0;flex:1">${tag(id)}${S.size>1?`<div class="small">${team(id).members.map(esc).join(', ')}</div>`:''}${team(id).lv?`<div>${lvBadge(team(id).lv)}</div>`:''}</div>
    ${g>1?`<select class="mini" aria-label="Grupo de ${esc(team(id).name)}" data-change="moveTeam(${id},this.value)">${S.groupsList.map((_,x)=>`<option value="${x}" ${x==gi?'selected':''}>${String.fromCharCode(65+x)}</option>`).join('')}</select>`:''}
    <button class="sec sm" data-click="teamForm(${id})">Editar</button></div>`).join('')}</div>`).join('')+'</div>'+
  `<div class="row" style="margin-top:12px"><button class="sec" data-click="drawGo()">Repetir sorteo</button><button data-click="set('step',2)">Ver partidos →</button></div></div>`+croquis();
}
const gl=gi=>String.fromCharCode(65+gi);
function matchList(ms,noTitle,ids){
  const row=([m,i])=>matchRow(m,'setScore',i);
  if(ms.length&&ms.every(([m])=>m.j!=null)){
    const js=[...new Set(ms.map(([m])=>m.j))].sort((x,y)=>x-y);
    return js.map(j=>{const L=ms.filter(([m])=>m.j==j),inJ=new Set(L.flatMap(([m])=>[m.a,m.b])),rest=(ids||[]).filter(id=>!inJ.has(id));
      return `<h3 class="jor">Jornada ${j+1}${L[0]&&L[0][0].v?' (vuelta)':''}</h3>`+L.map(row).join('')+(rest.length?`<div class="small descansa">Descansa: ${rest.map(id=>esc(tnm(id))).join(', ')}</div>`:'')}).join('');
  }
  if(!rl().ida)return (noTitle?'':'<h3>Partidos</h3>')+ms.map(row).join('');
  return '<h3>Ida</h3>'+ms.filter(([m])=>!m.v).map(row).join('')+'<h3>Vuelta</h3>'+ms.filter(([m])=>m.v).map(row).join('');
}
const tnm=id=>id==null||!team(id)?'por definir':team(id).name;
function matchRow(m,fn,ix){return (rl().noDraw&&m.sa!=null&&m.sa===m.sb?'<div class="small bad">No hay empates en este juego: cambia el marcador.</div>':'')+`<div class="match"><span class="a">${tag(m.a)}</span>
  <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.a))}" value="${m.sa??''}" data-change="${fn}(${ix},'sa',this.value)"><span>-</span>
  <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.b))}" value="${m.sb??''}" data-change="${fn}(${ix},'sb',this.value)"><span>${tag(m.b)}</span></div>${whenLine(m)}`}
function table(rows,nq,bh){return `<table><tr><th>#</th><th>Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th title="Diferencia de ${(UN[S.unit]||UN.goles)[1]}">${uAbbr()}</th>${bh?'<th title="Buchholz: puntos de tus rivales">BH</th>':''}<th>Pts</th></tr>
  ${rows.map((r,i)=>`<tr class="${i<nq?'q':''}"><td>${i+1}</td><td>${tag(r.id)}</td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.gf-r.gc}</td>${bh?`<td>${r.bh||0}</td>`:''}<td><b>${r.pts}</b></td></tr>`).join('')}</table>`}
function nowCard(){
  const L=allMatches().filter(x=>x.m.o&&!played(x.m)&&x.m.a!=null&&x.m.b!=null).sort((x,y)=>x.m.o-y.m.o);if(!L.length)return '';
  const t0=L[0].m.o,cur=L.filter(x=>x.m.o==t0),nx=L.filter(x=>x.m.o>t0),t1=nx.length?nx[0].m.o:null,nxt=nx.filter(x=>x.m.o==t1);
  const row=x=>`<div class="nwrow">${tag(x.m.a)}<i>vs</i>${tag(x.m.b)}${x.m.c?`<span class="small">${esc(x.m.c)}</span>`:''}</div>`;
  return `<div class="card nowcard" id="tt-ahora"><h2>Ahora se juega · Turno ${+t0}</h2>${cur.map(row).join('')}${nxt.length?`<p class="small" style="margin:10px 0 4px">Después · Turno ${+t1}</p>${nxt.map(row).join('')}`:''}</div>`;
}
function viewMatches(){
  const hasRes=(S.matches||[]).length>0||!!S.liga;
  if(!hasRes)return guestCard()+phasesCard()+(RO?resSendCard():resPendCard())+viewCal();
  const seg=`<div class="chips seg"><div class="chip ${pv!='cal'?'on':''}" data-click="setPv('res')">Resultados</div><div class="chip ${pv=='cal'?'on':''}" data-click="setPv('cal')">Calendario</div></div>`;
  return guestCard()+phasesCard()+nowCard()+(RO?avisosCard():'')+(RO?resSendCard():resPendCard())+(RO?'':porraCard())+seg+(pv=='cal'?viewCal():viewMatchesBody()+statsCard());
}
function viewMatchesBody(){
  if(S.format=='suizo')return viewSwiss();
  let h='';const cross=S.matches.some(m=>m.g!==m.h),nq=S.multi&&!multiLast()?(S.format=='liguilla'?(+S.multi.plan[S.multi.ph].pass||0):Math.ceil((+S.multi.plan[S.multi.ph].pass||0)/Math.max(1,S.groupsList.length))):S.format=='grupos'?+S.nextN:0;
  S.groupsList.forEach((_,gi)=>{
    h+=`<div class="card"${gi==0?' id="tt-tabla"':''}><h2>${S.format=='liguilla'?'Clasificación':'Grupo '+gl(gi)}</h2>${table(standings(gi),nq)}`;
    if(!cross)h+=matchList(S.matches.map((m,i)=>[m,i]).filter(([m])=>m.g==gi),false,S.groupsList[gi]);
    h+=`</div>`});
  if(cross){
    for(let x=0;x<S.groupsList.length;x++)for(let y=x+1;y<S.groupsList.length;y++){
      const ms=S.matches.map((m,i)=>[m,i]).filter(([m])=>m.g==x&&m.h==y);
      h+=`<div class="card"${x==0&&y==1?' id="tt-cruces"':''}><h2>Grupo ${gl(x)} vs Grupo ${gl(y)}</h2>`+matchList(ms,true)+`</div>`}
  }
  if(S.format=='grupos'&&!S.multi){
    const mx=Math.min(...S.groupsList.map(g=>g.length));
    h+=`<div class="card noro" id="tt-sigfase"><h2>Siguiente fase</h2>
    <div class="row"><div><label for="tt-nextn">Pasan los mejores de cada grupo</label><select id="tt-nextn" data-change="setNext('nextN',+this.value)">${Array.from({length:mx},(_,i)=>i+1).map(n=>`<option ${S.nextN==n?'selected':''}>${n}</option>`).join('')}</select></div>
    <div><label for="tt-nextx">+ mejores del resto</label><select id="tt-nextx" data-change="setNext('nextExtra',+this.value)">${[0,1,2,3,4,5,6].map(n=>`<option ${S.nextExtra==n?'selected':''}>${n}</option>`).join('')}</select></div></div>
    <label>Formato de la siguiente fase</label><div class="chips">
    <div class="chip ${S.nextKind=='ko'?'on':''}" data-click="set('nextKind','ko')">Eliminatoria</div>
    <div class="chip ${S.nextKind=='doble'?'on':''}" data-click="set('nextKind','doble')">Doble eliminación</div>
    <div class="chip ${S.nextKind=='liga'?'on':''}" data-click="set('nextKind','liga')">Nuevo grupo (liguilla)</div></div>
    <p class="small">Se clasifican ${qualifiers().length} equipos (en verde, los mejores de cada grupo).</p>
    <button ${groupsDone()?'':'disabled style="opacity:.4"'} data-click="genNext()">Generar siguiente fase →</button></div>`;
  }else{const t=standings(0)[0];h+=groupsDone()?`<div class="champ">Campeón: <b>${tag(t.id)}</b></div>`:''}
  return h+`${shareBtns()}`;
}
function viewLiga(){
  const L=S.liga,rows=calc(L.ids,L.matches),done=L.matches.every(mOk);
  return `<div class="card"><h2>Nuevo grupo (liguilla)</h2>${table(rows,S.ko?+S.koTop:0)}<h3>Partidos</h3>${L.matches.map((m,i)=>matchRow(m,'setLiga',i)).join('')}</div>
  <div class="card"><label for="tt-kotop">Pasan a la eliminatoria los mejores</label><select id="tt-kotop" data-change="setNext('koTop',+this.value)">${[2,4,8,16].filter(n=>n<=L.ids.length).map(n=>`<option ${S.koTop==n?'selected':''}>${n}</option>`).join('')}</select><br><br>
  <button ${done?'':'disabled style="opacity:.4"'} data-click="ligaToKO()">Generar eliminatoria →</button></div>`;
}
function viewKO(){
  if(S.de)return phasesCard()+viewDE();
  const pre=S.liga?viewLiga():'';
  if(!S.ko)return phasesCard()+pre;
  resolveKO();save();
  const R=S.ko,n=R.length,nm=id=>id==null?'<span class="small">Por definir</span>':tag(id);
  const ph=phasesCard();
  const fin=winner(R[n-1][0]);
  const p1=prz().find(p=>p.kind=='pos'&&p.n==1&&p.text);
  let h=ph+(fin!=null?`<div class="champ">Campeón: <b>${tag(fin)}</b>${p1?`<div class="small" style="font-style:normal;margin-top:6px">Premio: ${esc(p1.text)}</div>`:''}</div><br>`:'');
  h+='<div class="bracket">';
  R.forEach((r,ri)=>{h+=`<div class="card round"${ri==0?' id="tt-ko"':''}><h2>${roundName(ri,n)}</h2><div class="rms">`+r.map((m,i)=>m.bye?`<div class="ko">${nm(m.a??m.b)} <span class="small">· pasa directo</span></div>`:
    `<div class="ko">${whenLine(m)}<div class="match"><span class="a">${nm(m.a)}</span>
    <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.a))}" ${m.a==null||m.b==null?'disabled':''} value="${m.sa??''}" data-change="setKO(${ri},${i},'sa',this.value)"><span>-</span>
    <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.b))}" ${m.a==null||m.b==null?'disabled':''} value="${m.sb??''}" data-change="setKO(${ri},${i},'sb',this.value)"><span>${nm(m.b)}</span></div>
    ${m.sa!=null&&m.sa===m.sb?(rl().pen?`<div class="match pen"><span class="a small">Penaltis</span>
      <input type="number" min="0" aria-label="Penaltis ${esc(team(m.a).name)}" value="${m.pa??''}" data-change="setKO(${ri},${i},'pa',this.value)"><span>-</span>
      <input type="number" min="0" aria-label="Penaltis ${esc(team(m.b).name)}" value="${m.pb??''}" data-change="setKO(${ri},${i},'pb',this.value)"><span></span></div>${m.pa!=null&&m.pa===m.pb?'<div class="small" style="color:var(--ac)">Los penaltis no pueden acabar en empate.</div>':''}`:'<div class="small" style="color:var(--ac)">Empate: en esta eliminatoria no se permite. Cambia el marcador.</div>'):''}</div>`).join('')+`</div></div>`});
  h+='</div>';
  if(n>=2){
    h+=`<div class="card noro"><label>Partido por el tercer puesto</label><div class="chips"><div class="chip ${S.third?'on':''}" data-click="setThird(true)">Sí</div><div class="chip ${!S.third?'on':''}" data-click="setThird(false)">No</div></div><p class="small">Lo juegan los dos que pierden las semifinales.</p></div>`;
    if(S.third&&S.k3){const m=S.k3,dis=m.a==null||m.b==null?'disabled':'';
      h+=`<div class="card round" id="tt-k3"><h2>Tercer puesto</h2><div class="ko">${whenLine(m)}<div class="match"><span class="a">${nm(m.a)}</span>
      <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.a))}" ${dis} value="${m.sa??''}" data-change="setK3('sa',this.value)"><span>-</span>
      <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.b))}" ${dis} value="${m.sb??''}" data-change="setK3('sb',this.value)"><span>${nm(m.b)}</span></div>
      ${m.sa!=null&&m.sa===m.sb&&rl().pen&&!dis?`<div class="match pen"><span class="a small">Penaltis</span>
      <input type="number" min="0" aria-label="Penaltis ${esc(tnm(m.a))}" value="${m.pa??''}" data-change="setK3('pa',this.value)"><span>-</span>
      <input type="number" min="0" aria-label="Penaltis ${esc(tnm(m.b))}" value="${m.pb??''}" data-change="setK3('pb',this.value)"><span></span></div>`:''}
      ${winner(m)!=null?`<div class="small" style="margin-top:6px">Tercero: <b>${tag(winner(m))}</b></div>`:''}</div></div>`}
  }
  return pre+h+`${shareBtns()}`;
}


/* ===== Vista pública (solo lectura) ===== */
function viewResumenRO(){
  const i=inf(),e=estado(),f=fmtDate(i.start),g=fmtDate(i.end),r=rl(),n=(S.teams||[]).length;
  const row=(k,v)=>v?`<div class="irow"><span class="small">${k}</span><span>${v}</span></div>`:'';
  const link=(u)=>okUrl(u)?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="color:var(--ac);overflow-wrap:anywhere">${esc(u)}</a>`:'';
  const fm=({grupos:'Grupos + eliminatoria',liguilla:'Liguilla',suizo:'Sistema suizo',eliminacion:'Eliminación directa',doble:'Doble eliminación'})[S.format]||'';
  const fmx=S.multi?'Por fases: '+S.multi.plan.map(p=>PH_N[p.f]).join(' → '):fm;
  const cd=countdown(),rr=rg(),dl=/^\d{4}-\d{2}-\d{2}$/.test(rr.deadline||'')&&rr.open?'Inscripciones hasta el '+fmtDate(rr.deadline):'';
  return `<div class="card" id="tt-resumen" style="background:linear-gradient(135deg,#0F130E,#1d3008);border-color:var(--ac)">${brand().i?`<img class="brandlogo" src="${brand().i}" alt="Logo del organizador">`:''}<div class="small" style="text-transform:uppercase;letter-spacing:1px">${esc(S.game)}</div><h2 style="font-size:26px;margin:4px 0 8px">${esc(S.name)}</h2><span class="st ${e.c}">${e.t}</span>
    ${cd||dl?`<p style="margin:10px 0 0;color:var(--ac);font-weight:700">${esc([cd,dl].filter(Boolean).join(' · '))}</p>`:''}
    ${i.desc?`<p style="margin:12px 0 0;white-space:pre-line">${esc(i.desc)}</p>`:''}
    <div style="margin-top:12px">${row('Juego o deporte',esc(S.game))}${row('Fechas',f?esc(f)+(g&&g!==f?' – '+esc(g):''):'')}${row('Participantes',n?String(n)+(+S.size>1?' equipos':''):'')}${row('Formato',esc(fmx))}
    ${row('Puntos',`${+r.win||0} por victoria${r.noDraw?', sin empates':`, ${+r.draw||0} por empate`}`)}${row('Organiza',esc(i.org))}${row('Contacto',esc(i.contact))}${row('Directo',link(i.stream))}${row('Discord',link(i.discord))}${row('Web',link(i.web))}</div></div>
  ${liveBanner()}
  ${okUrl(i.stream)&&e.c!='done'?`<a class="card livecard" href="${esc(i.stream)}" target="_blank" rel="noopener noreferrer"><span class="dot"></span><b>Ver el directo</b><span class="small">${esc(i.stream.replace(/^https?:\/\/(www\.)?/,'').slice(0,40))}</span></a>`:''}
  ${newsPublic()}
  ${selfCkCard()}
  ${seasonCard()}
  ${streamersCard()}
  ${myCard()}
  ${porraCard()}
  ${avisosCard()}
  <div class="card tvcta keepro"><div><b>Compártelo</b><p class="small" style="margin:2px 0 0">Manda los resultados al grupo o ponlo en grande en una tele o un proyector.</p></div><div class="row" style="width:auto;flex-wrap:nowrap"><button class="sec" data-click="waOpen()">Mandar por WhatsApp</button><button class="sec" data-click="tvOpen()">Ver en modo TV</button></div></div>
  ${phasesCard()}
  ${nextCard()}
  ${regPublicCard()}
  ${i.rules?`<div class="card"><h2>Reglas</h2><p style="margin:0;white-space:pre-line">${esc(i.rules)}</p></div>`:''}
  ${sponsPublic()}`;
}
function nextCard(){
  const N=nextMatches(4);if(!N.length)return '';
  return `<div class="card"><h2>Próximos partidos</h2>${N.map(x=>`<div class="crow"><div class="ctime"><b>${esc(x.m.t.slice(11))}</b><small>${esc(fmtDay(x.m.t))}</small></div><div class="cmatch"><div class="tgs">${nm2(x.m.a)} <span class="small">vs</span> ${nm2(x.m.b)}</div>${x.lab?`<div class="small">${esc(x.lab)}</div>`:''}</div></div>`).join('')}<p class="small">Mira todos en la pestaña Partidos › Calendario.${S.tz?' Horas de '+esc(S.tz)+'.':''}</p></div>`;
}
function viewTeamsRO(){
  const T=S.teams||[],g=(S.groupsList||[]).length;
  return `<div class="card"><h2>Participantes (${T.length})</h2>${T.map(t=>{const gi=g>1?S.groupsList.findIndex(x=>x.includes(t.id)):-1;
    return `<div class="trow plyrow" role="button" tabindex="0" data-click="pubPlayer(${t.id})" aria-label="Ver perfil de ${esc(t.name)}"><div style="min-width:0;flex:1">${tag(t.id)}${+S.size>1?`<div class="small">${(t.members||[]).map(esc).join(', ')}</div>`:''}${t.lv?`<div>${lvBadge(t.lv)}</div>`:''}</div>${gi>=0?`<span class="small">Grupo ${String.fromCharCode(65+gi)}</span>`:''}</div>`}).join('')}</div>`;
}
function viewPrizesRO(){
  const L=prz();
  return L.length?L.map(p=>`<div class="pz card${p.kind=='pos'&&p.n<=3?' pz'+p.n:''}"><h3 style="margin:0 0 6px;color:var(--ac)">${esc(prizeTitle(p))}</h3>${p.text?`<div style="margin-bottom:8px"><b>${esc(p.text)}</b></div>`:''}${p.kind=='libre'?(prizeWho(p).done?whoHtml(p):'<span class="small">Pendiente.</span>'):whoHtml(p)}</div>`).join(''):'<div class="card"><p class="small">Este torneo no tiene premios.</p></div>';
}
function viewRO(){
  if(roState=='load')return '<div class="card"><p>Cargando el torneo…</p></div>';
  if(roState=='missing')return '<div class="card"><h2>Torneo no disponible</h2><p class="small">El enlace no es válido o el organizador ha dejado de compartirlo.</p><a href="'+esc(location.pathname)+'"><button>Crear mi torneo</button></a></div>';
  const st=S.step;
  return arbView()+(st==10?viewResumenRO():st==11?viewTeamsRO():st==2?viewMatches():st==3?(S.ko||S.liga||S.de?viewKO():'<div class="card"><p class="small">La fase final aún no ha empezado.</p></div>'):viewPrizesRO());
}
async function loadRO(){
  try{
    const r=await sb.rpc('ver_torneo',{p_code:ROCODE});
    if(r.error||!r.data){roState='missing';render();return}
    const cambioInsc=await loadRegInfo();
    if(roStamp===r.data.updated_at&&roState=='ok'){if(cambioInsc&&S.step==10)render();return}
    roStamp=r.data.updated_at;const keep=S.step>=2||S.step==10||S.step==11?S.step:10;const prevDrawn=roState=='ok'?(S.drawn||0):null;
    S=Object.assign(def(),r.data.data||{});S.name=S.name||r.data.name;S.size=+S.size||1;S.nextN=+S.nextN||2;S.premium=false;S.step=roState=='ok'?keep:10;roState='ok';
    document.title=String(S.name).slice(0,60)+' · TORNEAZO';render();
    if(TV&&prevDrawn!=null&&(S.drawn||0)>prevDrawn&&(S.teams||[]).length)drawAnim();
    if(PJ!=null&&!pjShown&&(S.teams||[]).length&&!TV){pjShown=true;setTimeout(()=>pubPlayer(PJ),300)}
  }catch(e){roState='missing';render()}
}
async function initRO(){
  if(!CFG.url||!window.supabase){roState='missing';return render()}
  sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  await loadRO();liveLoad();setInterval(loadRO,TVQ?15000:30000);if(TVQ&&roState=='ok')tvOpen();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadRO()});
}



/* ===== Varios torneos por cuenta (Premium) ===== */
async function flushT(){clearTimeout(saveT);if(sb&&user&&!RO&&!DIR)await cloudPush().catch(()=>{})}
async function myTorneos(noFlush){
  if(!sb||!user)return;if(noFlush!==true)await flushT();await listT();
  $('modalBody').innerHTML=`<h2>Mis torneos</h2><p class="small">${S.premium?'Con Premium puedes tener todos los torneos que quieras.':'La versión gratuita guarda 1 torneo. Con Premium, todos los que quieras.'}</p>
  ${myT.map(t=>`<div class="trow"><div style="min-width:0;flex:1"><b>${esc(t.name)}</b>${t.id==curId?' <span class="small">· abierto</span>':''}${t.own?'':' <span class="st live">Compartido</span>'}<div class="small">${esc(fmtDate(String(t.updated_at).slice(0,10)))}</div></div>
  ${t.id==curId?'':`<button class="sec sm" data-click="tOpen('${esc(t.id)}')">Abrir</button>`}${t.own?`<button class="sec sm" aria-label="Borrar torneo" data-click="tDel('${esc(t.id)}')">Borrar</button>`:`<button class="sec sm" aria-label="Dejar de organizar" data-click="tLeave('${esc(t.id)}')">Salir</button>`}</div>`).join('')||'<p class="small">Aún no tienes torneos guardados.</p>'}
  <div class="row" style="margin-top:12px"><button data-click="tNew()">Torneo nuevo${S.premium?'':' (Premium)'}</button><button class="sec" data-click="accountHome()">Volver</button></div>`;
  $('modal').classList.add('on');
}
async function tOpen(id){
  if(!okUuid(id))return;await flushT();
  if(!(await loadT(id)))return notice('No se pudo abrir el torneo.');
  S.step=0;closeModal();render();scrollTo(0,0);
}
async function tNew(){
  if(!user)return;
  if(!S.premium&&myT.length>=1)return paywall('La versión gratuita guarda 1 torneo. Con Premium puedes tener todos los que quieras.');
  await flushT();const p=S.premium;S=def();S.premium=p;curId=null;
  try{localStorage.setItem('torneazo',JSON.stringify(S))}catch(e){}
  await cloudPush(true).catch(()=>{});await listT();closeModal();render();scrollTo(0,0);
}
function tDel(id){
  if(!okUuid(id))return;const t=myT.find(x=>x.id==id);if(!t)return;
  $('modalBody').innerHTML=`<h2>Borrar torneo</h2><p>Se borra para siempre «${esc(t.name)}», con sus inscripciones y su enlace público.</p>
  <div class="row"><button data-click="tDelOk('${esc(id)}')">Borrar</button><button class="sec" data-click="myTorneos()">Cancelar</button></div>`;
}
async function tDelOk(id){
  if(!okUuid(id))return;const r=await sb.from('tournaments').delete().eq('id',id);
  if(r.error)return notice('No se pudo borrar. Inténtalo de nuevo.');
  await listT();
  if(id==curId){clearTimeout(saveT);curId=null;const n=myT[0];if(n)await loadT(n.id);else{const p=S.premium;S=def();S.premium=p;HOME=true;try{localStorage.setItem('torneazo',JSON.stringify(S))}catch(e){}}render()}
  myTorneos(true);
}
/* ===== Borrar el torneo abierto (botón siempre a mano) ===== */
const TRASH='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function delBtn(){
  if(RO||DIR)return '';
  const shared=user&&curId&&!curOwn;
  return `<button class="delbtn" data-click="delCur()" aria-label="${shared?'Dejar de organizar este torneo':'Borrar este torneo'}" title="${shared?'Dejar de organizar este torneo':'Borrar este torneo'}">${TRASH}<span>${shared?'Salir':'Borrar'}</span></button>`;
}
function delCur(){
  if(user&&curId&&!curOwn){
    $('modalBody').innerHTML=`<h2>Dejar este torneo</h2><p>Lo organiza otra persona, así que no lo puedes borrar. Puedes dejar de organizarlo y desaparecerá de tus torneos.</p>
    <div class="row"><button class="danger" data-click="tLeave('${esc(curId)}')">Dejar de organizarlo</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  }else{
    const pub=!!(S.pub&&S.pub.code),n=names().length;
    $('modalBody').innerHTML=`<h2>¿Borrar este torneo?</h2><p>Se borra para siempre «${esc(S.name||'Mi torneo')}»${n?` con sus ${n} participantes`:''}, los partidos y los resultados${pub?', y su página pública deja de funcionar':''}. No se puede deshacer.</p>
    <div class="row"><button class="danger" data-click="delCurOk()">Sí, borrar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  }
  $('modal').classList.add('on');
}
async function delCurOk(){
  if(user&&curId&&curOwn&&sb){
    clearTimeout(saveT);saveT=null;
    const r=await sb.from('tournaments').delete().eq('id',curId);
    if(r&&r.error)return notice('No se pudo borrar. Inténtalo de nuevo.');
    await listT().catch(()=>{});
  }
  const p=S.premium;curId=null;curRev=null;curBase=null;curOwn=true;S=def();S.premium=p;HOME=true;
  try{localStorage.setItem('torneazo',JSON.stringify(S));localStorage.removeItem('torneazo_guest')}catch(e){}
  closeModal();render();scrollTo(0,0);
}
/* ===== Noticias y patrocinadores ===== */
const nws=()=>Array.isArray(S.news)?S.news:[];
const spn=()=>Array.isArray(S.spons)?S.spons:[];
const nowLocal=()=>fmtLocal(new Date());
function newsAdd(){
  const el=$('nw-t'),x=(el.value||'').trim().slice(0,300);if(!x)return;
  S.news=[{id:uidp(),t:nowLocal(),x},...nws()].slice(0,30);save();render();
}
function newsDel(id){S.news=nws().filter(n=>n.id!=id);save();render()}
function spAdd(){
  if(!S.premium)return paywall('Los patrocinadores son una función Premium.');
  const n=($('sp-n').value||'').trim().slice(0,40),u=($('sp-u').value||'').trim().slice(0,200),l=($('sp-l').value||'').trim().slice(0,60),m=$('sp-m');
  if(!n){m.textContent='Escribe el nombre del patrocinador.';return}
  if(u&&!okUrl(u)){m.textContent='El enlace debe empezar por https://';return}
  if(spn().length>=8){m.textContent='Máximo 8 patrocinadores.';return}
  S.spons=[...spn(),{id:uidp(),n,u,l,i:/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(tmpSp)?tmpSp:''}];tmpSp='';save();render();
}
function spDel(id){S.spons=spn().filter(n=>n.id!=id);save();render()}
function newsCard(){
  return `<div class="card" id="tt-noticias"><h2>Noticias del torneo</h2>
  <p class="small">Avisos para los participantes: cambios de hora, resultados, premios… Se ven en la página pública.</p>
  <textarea id="nw-t" maxlength="300" style="min-height:60px" aria-label="Nueva noticia" placeholder="Ej.: La final se juega el sábado a las 20:00."></textarea>
  <div class="row" style="margin-top:8px"><button data-click="newsAdd()">Publicar noticia</button></div>
  ${nws().map(n=>`<div class="irow"><span style="white-space:pre-line;text-align:left">${esc(n.x)}<span class="small" style="display:block">${esc(fmtDate(n.t.slice(0,10)))} ${esc(n.t.slice(11))}</span></span><button class="sec sm" aria-label="Borrar noticia" data-click="newsDel('${esc(n.id)}')">Borrar</button></div>`).join('')}</div>`;
}
function sponsCard(){
  return `<div class="card" id="tt-patroc"><h2>Patrocinadores${S.premium?'':' <span class="small">· Premium</span>'}</h2>
  <p class="small">Un espacio en la página pública para las marcas que apoyan tu torneo.</p>
  <div class="row"><div><label for="sp-n">Nombre</label><input id="sp-n" maxlength="40"></div><div><label for="sp-l">Frase corta (opcional)</label><input id="sp-l" maxlength="60"></div></div>
  <label for="sp-u">Enlace (opcional)</label><input id="sp-u" maxlength="200" placeholder="https://…">
  <label for="sp-f">Logo (opcional)</label><input id="sp-f" type="file" accept="image/jpeg,image/png,image/webp" data-change="spLogo(this)">
  <div class="err" id="sp-m" role="alert"></div>
  <div class="row" style="margin-top:8px"><button data-click="spAdd()">Añadir patrocinador</button></div>
  ${spn().map(s=>`<div class="irow"><span style="text-align:left">${s.i&&/^data:image\//.test(s.i)?`<img src="${esc(s.i)}" alt="" style="max-height:40px;max-width:120px;display:block;margin-bottom:4px">`:''}<b>${esc(s.n)}</b>${s.l?`<span class="small" style="display:block">${esc(s.l)}</span>`:''}</span><button class="sec sm" aria-label="Quitar patrocinador" data-click="spDel('${esc(s.id)}')">Quitar</button></div>`).join('')}</div>`;
}
function newsPublic(){
  const L=nws().slice(0,5);if(!L.length)return '';
  return `<div class="card" id="tt-noti-pub"><h2>Noticias</h2>${L.map(n=>`<div class="irow" style="display:block"><div class="small">${esc(fmtDate(n.t.slice(0,10)))} · ${esc(n.t.slice(11))}</div><div style="white-space:pre-line">${esc(n.x)}</div></div>`).join('')}</div>`;
}
function sponsPublic(){
  const L=spn();if(!L.length)return '';
  return `<div class="card" id="tt-patroc-pub"><h2>Patrocinadores</h2>${L.map(s=>`<div class="irow"><span style="text-align:left">${s.i&&/^data:image\//.test(s.i)?`<img src="${esc(s.i)}" alt="Logo de ${esc(s.n)}" style="max-height:56px;max-width:160px;display:block;margin-bottom:6px">`:''}${okUrl(s.u)?`<a href="${esc(s.u)}" target="_blank" rel="sponsored noopener noreferrer" style="color:var(--ac);font-weight:700">${esc(s.n)}</a>`:`<b>${esc(s.n)}</b>`}${s.l?`<span class="small" style="display:block">${esc(s.l)}</span>`:''}</span></div>`).join('')}</div>`;
}
function countdown(){
  const s=inf().start;if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return '';
  if(estado().c!='next')return '';
  const [y,m,d]=s.split('-').map(Number),t=new Date();t.setHours(0,0,0,0);
  const n=Math.round((new Date(y,m-1,d)-t)/864e5);
  return n>1?`Empieza en ${n} días`:n==1?'Empieza mañana':n==0?'Empieza hoy':'';
}


/* ===== Compartir como imagen, estadísticas y logos de patrocinadores ===== */
function shareBtns(){return `<div class="card noro sharecard">${!RO&&CFG.url?`<div class="row" style="margin-bottom:8px"><button data-click="pubOpen()">${S.pub&&S.pub.code?'Enlace del torneo (copiar, QR, WhatsApp)':'Publicar el torneo con un enlace'}</button></div>`:''}<div class="row"><button class="gold" data-click="share()">Copiar resultados${S.premium?'':' (Premium)'}</button><button class="gold" data-click="shareImg()">Descargar imagen${S.premium?'':' (Premium)'}</button><button class="gold" data-click="exportPdf()">Exportar a PDF${S.premium?'':' (Premium)'}</button></div><div class="row" style="margin-top:8px"><button class="sec" data-click="waOpen()">Mandar por WhatsApp</button><button class="sec" data-click="tvOpen()">Modo TV (tele o proyector)</button></div>${RO?'':'<div class="row" style="margin-top:8px"><button class="sec" data-click="dupT()">Duplicar torneo (para la próxima vez)</button></div>'}</div>`}
async function shareImg(){
  if(!S.premium)return paywall('Compartir resultados es una función Premium.');
  const B=brand(),AC=B.c||'#9BEA1C',O=inf().org;
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#070807';x.fillRect(0,0,W,H);x.fillStyle=AC;x.fillRect(0,0,W,14);
  const fit=(t,mx)=>{t=String(t);while(x.measureText(t).width>mx&&t.length>1)t=t.slice(0,-1);return t};
  x.fillStyle=AC;x.font='italic 800 44px "Exo 2",Inter,sans-serif';x.fillText(B.i||B.c?String(O||'TORNEAZO').slice(0,28):'TORNEAZO',60,100);
  x.fillStyle='#F2F5EF';x.font='italic 800 68px "Exo 2",Inter,sans-serif';x.fillText(fit(S.name,W-120),60,200);
  x.fillStyle='#9AA595';x.font='500 34px Inter,sans-serif';x.fillText(fit(S.game+' · '+estado().t,W-120),60,252);
  let y=330;
  const row=(txt,right,hl)=>{x.fillStyle=hl?AC:'#F2F5EF';x.font=(hl?'800':'600')+' 38px Inter,sans-serif';x.fillText(fit(txt,W-420),60,y);x.textAlign='right';x.fillText(right,W-60,y);x.textAlign='left';y+=74};
  {const w=S.de?deChamp():null;if(w!=null&&w!==-1){x.fillStyle='#9AA595';x.font='600 30px Inter,sans-serif';x.fillText('CAMPEÓN',60,y-20);y+=30;row(team(w).name,'',true)}}
  if(S.ko){const f=S.ko[S.ko.length-1][0],w=winner(f);if(w!=null){x.fillStyle='#9AA595';x.font='600 30px Inter,sans-serif';x.fillText('CAMPEÓN',60,y-20);y+=30;row(team(w).name,'',true)}}
  const gs=S.groupsList||[];
  for(let gi=0;gi<gs.length&&y<H-160;gi++){
    const rows=standings(gi).slice(0,gs.length>1?4:10);
    if(gs.length>1){x.fillStyle='#9AA595';x.font='600 30px Inter,sans-serif';x.fillText('GRUPO '+String.fromCharCode(65+gi),60,y-20);y+=24}
    rows.forEach((r,i)=>{if(y<H-140)row((i+1)+'. '+team(r.id).name,r.pts+' pts',i==0)});y+=10;
  }
  if(B.i){try{const im=new Image();await new Promise((ok,ko)=>{im.onload=ok;im.onerror=ko;im.src=B.i});const k=Math.min(220/im.width,110/im.height,1);x.drawImage(im,W-60-im.width*k,40,im.width*k,im.height*k)}catch(e){}}
  x.fillStyle='#9AA595';x.font='500 28px Inter,sans-serif';x.fillText(B.i||B.c?(O?String(O).slice(0,40):''):'Hecho con TORNEAZO · by JAVI AI',60,H-50);
  c.toBlob(b=>{if(!b)return notice('No se pudo crear la imagen.');const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='torneo.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},'image/png');
}
function statsCard(){
  const {st,ms}=tstats();if(!ms.length)return '';
  const u=(UN[S.unit]||UN.goles)[1],arr=Object.values(st),tot=ms.reduce((s,m)=>s+m.sa+m.sb,0);
  const best=(k,dir)=>{const v=dir>0?Math.max(...arr.map(t=>t[k])):Math.min(...arr.map(t=>t[k]));return {v,n:arr.filter(t=>t[k]==v).map(t=>esc(team(t.id).name)).join(', ')}};
  const at=best('gf',1),df=best('gc',-1),wn=best('w',1);
  const big=ms.reduce((b,m)=>Math.abs(m.sa-m.sb)>Math.abs(b.sa-b.sb)?m:b,ms[0]);
  const most=ms.reduce((b,m)=>m.sa+m.sb>b.sa+b.sb?m:b,ms[0]);
  const ord=allMatches().map(x=>x.m).filter(played).sort((x,y)=>okDT(x.t)&&okDT(y.t)?String(x.t).localeCompare(String(y.t)):0),run={},bestRun={};
  ord.forEach(m=>[[m.a,m.sa,m.sb],[m.b,m.sb,m.sa]].forEach(([id,f,c])=>{if(id==null||id===-1)return;run[id]=f>c?(run[id]||0)+1:0;bestRun[id]=Math.max(bestRun[id]||0,run[id])}));
  const rk=Object.keys(bestRun),rmax=rk.length?Math.max(...rk.map(k=>bestRun[k])):0,rwho=rk.filter(k=>bestRun[k]===rmax).map(k=>esc(team(+k).name)).join(', ');
  const row=(k,v)=>v===''||v==null?'':`<div class="stile${String(v).length>10?' txt':''}"><b>${v}</b><span>${k}</span></div>`;
  return `<div class="card" id="tt-stats"><h2>Estadísticas</h2><div class="stiles">${row('Partidos jugados',ms.length)}${row('Total de '+esc(u),tot)}${row('Media por partido',(tot/ms.length).toFixed(1))}
  ${row('Mejor ataque',at.v>0?`${at.n} (${at.v})`:'')}${row('Mejor defensa',`${df.n} (${df.v})`)}${row('Más victorias',wn.v>0?`${wn.n} (${wn.v})`:'')}
  ${row('Mejor racha',rmax>1?`${rwho} (${rmax} seguidas)`:'')}${row('Partido con más '+esc(u),most.sa+most.sb>0?`${esc(team(most.a).name)} ${most.sa}-${most.sb} ${esc(team(most.b).name)}`:'')}
  ${row('Mayor goleada',big.sa==big.sb?'':`${esc(team(big.a).name)} ${big.sa}-${big.sb} ${esc(team(big.b).name)}`)}</div></div>`;
}
let tmpSp='';
function spLogo(inp){
  const f=inp.files&&inp.files[0],m=$('sp-m');if(!f)return;
  if(!S.premium){inp.value='';return paywall('Los patrocinadores son una función Premium.')}
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6){m.textContent='Elige una imagen JPG, PNG o WebP de menos de 8 MB.';return}
  const r=new FileReader();
  r.onload=()=>{const img=new Image();
    img.onload=()=>{const c=document.createElement('canvas');let w=240,h=120;const k=Math.min(w/img.width,h/img.height,1);w=Math.round(img.width*k)||1;h=Math.round(img.height*k)||1;c.width=w;c.height=h;
      c.getContext('2d').drawImage(img,0,0,w,h);
      let q=.8,d=c.toDataURL('image/webp',q);if(d.indexOf('data:image/webp')!=0)d=c.toDataURL('image/png');
      while(d.length>30000&&q>.3&&d.indexOf('data:image/webp')==0){q-=.15;d=c.toDataURL('image/webp',q)}
      if(d.length>30000){m.textContent='La imagen es demasiado pesada. Prueba con otra más simple.';return}
      tmpSp=d;m.textContent='Logo listo. Pulsa «Añadir patrocinador».'};
    img.onerror=()=>{m.textContent='No se pudo leer la imagen.'};img.src=r.result};
  r.readAsDataURL(f);
}


/* ===== Resultados enviados por los jugadores ===== */
let rres=[],rresAt=0,rresBusy=false,resLock=0;
function setSelfRep(v){S.selfRep=!!v;save();if(v){rresAt=0;loadRes()}render()}
async function loadRes(){
  if(!sb||!user||!S.pub||!S.pub.id||!(S.selfRep||S.arbOn)||rresBusy)return;rresBusy=true;
  try{
    const r=await sb.from('result_reports').select('id,match_key,team_a,team_b,score_a,score_b,name,created_at,trusted').eq('tournament_id',S.pub.id).eq('status','pending').order('created_at',{ascending:true}).limit(100);
    rresAt=Date.now();
    if(!r.error){let nuevo=r.data||[];
      const tr=nuevo.filter(x=>x.trusted);
      if(tr.length){const ok=[],no=[];tr.forEach(x=>{if(resValid(x)){applyScore(x.match_key,x.score_a,x.score_b);ok.push(x.id)}else no.push(x.id)});
        if(ok.length)await sb.from('result_reports').update({status:'accepted'}).in('id',ok);if(no.length)await sb.from('result_reports').update({status:'rejected'}).in('id',no);
        nuevo=nuevo.filter(x=>!x.trusted)}
      const cambio=JSON.stringify(nuevo)!==JSON.stringify(rres)||tr.length>0;rres=nuevo;
      const a=document.activeElement;if(cambio&&!RO&&S.step==2&&!(a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()}
  }catch(e){}finally{rresBusy=false}
}
const resValid=x=>{const m=matchByKey(x.match_key);return !!m&&m.a===x.team_a&&m.b===x.team_b};
function applyScore(key,sa,sb2){
  const p=String(key).split(':');
  if(p[0]=='m'){setScore(+p[1],'sa',String(sa));setScore(+p[1],'sb',String(sb2))}
  else if(p[0]=='l'){setLiga(+p[1],'sa',String(sa));setLiga(+p[1],'sb',String(sb2))}
  else if(p[0]=='k3'){setK3('sa',String(sa));setK3('sb',String(sb2))}
  else if(p[0]=='d'){setDE(+p[1],'sa',String(sa));setDE(+p[1],'sb',String(sb2))}
  else if(p[0]=='k'){setKO(+p[1],+p[2],'sa',String(sa));setKO(+p[1],+p[2],'sb',String(sb2))}
}
async function resOk(id){
  if(!okUuid(id))return;const x=rres.find(r=>r.id==id);if(!x)return;
  if(!resValid(x))return notice('Ese partido ha cambiado desde que se envió el resultado. Recházalo.');
  applyScore(x.match_key,x.score_a,x.score_b);
  const otros=rres.filter(r=>r.id!=id&&r.match_key==x.match_key).map(r=>r.id);
  await sb.from('result_reports').update({status:'accepted'}).eq('id',id);
  if(otros.length)await sb.from('result_reports').update({status:'rejected'}).in('id',otros);
  rres=rres.filter(r=>r.id!=id&&!otros.includes(r.id));render();
}
async function resNo(id){
  if(!okUuid(id))return;
  await sb.from('result_reports').update({status:'rejected'}).eq('id',id);
  rres=rres.filter(r=>r.id!=id);render();
}
function resPendCard(){
  if(RO||!S.selfRep||!rres.length)return '';
  return `<div class="card" id="tt-resenv"><h2>Resultados enviados (${rres.length})</h2>
  <p class="small">Los han enviado los jugadores desde la página pública. Acepta los correctos y se apuntan solos.</p>
  ${rres.map(x=>{const m=matchByKey(x.match_key),ok=resValid(x),ya=ok&&played(m)?` · ahora ${+m.sa}-${+m.sb}`:'';
    return `<div class="trow"><div style="min-width:0;flex:1"><b>${esc(tnm(x.team_a))} ${+x.score_a}-${+x.score_b} ${esc(tnm(x.team_b))}</b>
    <div class="small">Lo envía ${esc(x.name)}${ya}${ok?'':' · <span class="bad">el partido ha cambiado</span>'}</div></div>
    ${ok?`<button class="sm" data-click="resOk('${esc(x.id)}')">Aceptar</button>`:''}<button class="sec sm" data-click="resNo('${esc(x.id)}')">Rechazar</button></div>`}).join('')}</div>`;
}
function resSendCard(){
  if(!RO||!S.selfRep)return '';
  const L=allMatches().filter(x=>x.m.a!=null&&x.m.b!=null&&!x.m.bye&&!played(x.m));
  if(!L.length)return '';
  return `<div class="card regform" id="tt-resform"><h2>¿Has jugado? Envía el resultado</h2>
  <p class="small">El organizador lo revisará antes de que cuente.</p>
  <label for="rs-k">Partido</label><select id="rs-k">${L.map(x=>`<option value="${esc(x.key)}">${esc(tnm(x.m.a))} vs ${esc(tnm(x.m.b))}${x.lab?' · '+esc(x.lab):''}</option>`).join('')}</select>
  <div class="row"><div><label for="rs-a">Primero</label><input id="rs-a" type="number" min="0" max="999" inputmode="numeric"></div><div><label for="rs-b">Segundo</label><input id="rs-b" type="number" min="0" max="999" inputmode="numeric"></div></div>
  <label for="rs-n">Tu nombre</label><input id="rs-n" maxlength="40" autocomplete="nickname" value="${esc(lsGet('torneazo_rsn')||'')}">
  <div class="err" id="rs-m" role="alert"></div>
  <div class="row" style="margin-top:8px"><button data-click="resSend()">Enviar resultado</button></div></div>`;
}
async function resSend(){
  const g=id=>($(id)||{}).value||'',k=g('rs-k'),sa=g('rs-a'),sb2=g('rs-b'),n=g('rs-n').trim(),msg=$('rs-m');
  const m=matchByKey(k);
  if(!m||m.a==null||m.b==null){msg.textContent='Elige un partido.';return}
  if(!/^\d{1,3}$/.test(sa)||!/^\d{1,3}$/.test(sb2)){msg.textContent='Escribe los dos marcadores (números).';return}
  if(!n){msg.textContent='Escribe tu nombre.';return}
  if(rl().noDraw&&sa===sb2){msg.textContent='En este juego no hay empates.';return}
  if(Date.now()<resLock)return;resLock=Date.now()+3000;
  const r=await sb.rpc('enviar_resultado',{p_code:ROCODE,p_key:k,p_a:m.a,p_b:m.b,p_sa:+sa,p_sb:+sb2,p_name:n}),d=r.data||{};
  const E={codigo:'Este enlace ya no es válido.',cerrado:'El organizador no acepta resultados enviados.',partido:'Ese partido no es válido.',marcador:'El marcador no es válido.',nombre:'Escribe un nombre de entre 1 y 40 caracteres.',limite:'Has enviado demasiados resultados. Espera un rato.'};
  if(r.error||!d.ok){msg.textContent=E[d.error]||'No se pudo enviar. Inténtalo de nuevo.';return}
  lsSet('torneazo_rsn',n);
  $('rs-a').value='';$('rs-b').value='';
  notice('Resultado enviado. El organizador lo revisará.');
}


/* ===== Doble eliminación =====
   Cada partido tiene dos huecos que salen de: un participante (p), el ganador (w) o el perdedor (l) de otro partido,
   o la gran final de desempate (r). -1 significa "nadie" (descanso): el otro pasa directo. */
function buildDE(seeds){
  let P=2,k=1;while(P<seeds.length){P*=2;k++}
  let order=[1];while(order.length<P){const n=order.length*2;order=order.flatMap(s=>[s,n+1-s])}
  const M=[],add=(s,sec,r)=>{M.push({s,sec,r,a:null,b:null,sa:null,sb:null,pa:null,pb:null});return M.length-1};
  const seed=i=>{const v=seeds[order[i]-1];return {p:v==null?-1:v}};
  const wb=[],lb=[];
  wb.push(Array.from({length:P/2},(_,i)=>add([seed(2*i),seed(2*i+1)],'w',0)));
  for(let r=1;r<k;r++)wb.push(Array.from({length:wb[r-1].length/2},(_,i)=>add([{w:wb[r-1][2*i]},{w:wb[r-1][2*i+1]}],'w',r)));
  lb.push(Array.from({length:P/4},(_,i)=>add([{l:wb[0][2*i]},{l:wb[0][2*i+1]}],'l',0)));
  for(let j=1;j<k;j++){
    const prev=lb[lb.length-1],W=wb[j],n=W.length,rev=j%2==1;
    lb.push(Array.from({length:n},(_,i)=>add([{w:prev[i]},{l:W[rev?n-1-i:i]}],'l',lb.length)));
    if(j<k-1){const p2=lb[lb.length-1];lb.push(Array.from({length:p2.length/2},(_,i)=>add([{w:p2[2*i]},{w:p2[2*i+1]}],'l',lb.length)))}
  }
  const gf=add([{w:wb[k-1][0]},{w:lb[lb.length-1][0]}],'g',0),gf2=add([{r:gf},{r:gf}],'g',1);
  const de={m:M,wb,lb,gf,gf2};resolveDE(de);return de;
}
const deW=m=>{if(m.a===-1&&m.b===-1)return -1;if(m.a===-1)return m.b;if(m.b===-1)return m.a;if(m.a==null||m.b==null)return null;return winner(m)};
const deL=m=>{if(m.a===-1||m.b===-1)return -1;if(m.a==null||m.b==null)return null;const w=winner(m);return w==null?null:(w===m.a?m.b:m.a)};
const deReal=m=>m.a!=null&&m.b!=null&&m.a!==-1&&m.b!==-1;
function resolveDE(de){
  de=de||S.de;if(!de)return;const M=de.m;
  M.forEach((m,i)=>{
    let na,nb;
    if(m.s[0].r!=null){const g=M[m.s[0].r],w=deW(g);
      if(w==null){na=nb=null}else if(w===g.b&&g.a!==-1&&g.b!==-1){na=g.a;nb=g.b}else{na=nb=-1}}
    else{const v=s=>s.p!=null?s.p:s.w!=null?deW(M[s.w]):deL(M[s.l]);na=v(m.s[0]);nb=v(m.s[1])}
    if(m.a!==na||m.b!==nb){m.a=na;m.b=nb;m.sa=m.sb=m.pa=m.pb=null}
  });
}
function deChamp(){
  if(!S.de)return null;const g=S.de.m[S.de.gf],g2=S.de.m[S.de.gf2];
  if(g2.a!=null&&g2.a!==-1)return deW(g2);
  if(g2.a===-1)return deW(g);
  return null;
}
function dePlace(n){
  const de=S.de,M=de.m,c=deChamp();
  if(n==1)return {ids:c!=null&&c!==-1?[c]:[],done:c!=null};
  if(n==2){if(c==null)return {ids:[],done:false};const g2=M[de.gf2],f=g2.a!==-1?g2:M[de.gf];const r=f.a===c?f.b:f.a;return {ids:r!=null&&r!==-1?[r]:[],done:true}}
  const idx=de.lb.length-(n-2);if(idx<0)return {ids:[],done:false};
  const ids=[];let all=true;
  de.lb[idx].forEach(i=>{const l=deL(M[i]);if(l==null){all=false;return}if(l!==-1)ids.push(l)});
  return {ids,done:all&&ids.length>0};
}
function setDE(i,side,v){const m=S.de&&S.de.m[i];if(!m)return;m[side]=v===''?null:Math.max(0,parseInt(v)||0);resolveDE();save();render()}
function deName(m){
  const de=S.de;
  if(m.sec=='g')return m.r?'Gran final (desempate)':'Gran final';
  if(m.sec=='w'){const n=de.wb.length,left=n-m.r;return left==1?'Final de ganadores':left==2?'Semifinal de ganadores':'Ganadores · ronda '+(m.r+1)}
  return m.r==de.lb.length-1?'Final de perdedores':'Perdedores · ronda '+(m.r+1);
}
function viewDE(){
  resolveDE();save();
  const de=S.de,M=de.m,c=deChamp(),nm=id=>id==null?'<span class="small">Por definir</span>':tag(id);
  const p1=prz().find(p=>p.kind=='pos'&&p.n==1&&p.text);
  let h=c!=null&&c!==-1?`<div class="champ">Campeón: <b>${tag(c)}</b>${p1?`<div class="small" style="font-style:normal;margin-top:6px">Premio: ${esc(p1.text)}</div>`:''}</div><br>`:'';
  const row=i=>{const m=M[i];
    if(m.a===-1&&m.b===-1)return '';
    if(m.a===-1||m.b===-1){const x=m.a===-1?m.b:m.a;return x==null?'':`<div class="ko">${nm(x)} <span class="small">· pasa directo</span></div>`}
    const dis=m.a==null||m.b==null?'disabled':'';
    return `<div class="ko">${whenLine(m)}<div class="match"><span class="a">${nm(m.a)}</span>
    <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.a))}" ${dis} value="${m.sa??''}" data-change="setDE(${i},'sa',this.value)"><span>-</span>
    <input type="number" min="0" aria-label="Resultado de ${esc(tnm(m.b))}" ${dis} value="${m.sb??''}" data-change="setDE(${i},'sb',this.value)"><span>${nm(m.b)}</span></div>
    ${m.sa!=null&&m.sa===m.sb&&!dis?(rl().pen?`<div class="match pen"><span class="a small">Penaltis</span>
      <input type="number" min="0" aria-label="Penaltis ${esc(tnm(m.a))}" value="${m.pa??''}" data-change="setDE(${i},'pa',this.value)"><span>-</span>
      <input type="number" min="0" aria-label="Penaltis ${esc(tnm(m.b))}" value="${m.pb??''}" data-change="setDE(${i},'pb',this.value)"><span></span></div>`:'<div class="small bad">En eliminatoria no puede haber empate: cambia el marcador.</div>'):''}</div>`};
  const block=(title,ids,first)=>{const body=ids.map(row).join('');return body?`<div class="card round"${first?' id="tt-ko"':''}><h2>${title}</h2><div class="rms">${body}</div></div>`:''};
  h+=`<div class="card dehead"><h2 style="margin:0">Cuadro de ganadores</h2><p class="small" style="margin:6px 0 0">Quien pierde aquí baja al cuadro de perdedores. Quien pierde dos veces, queda eliminado.</p></div>`;
  h+='<div class="bracket">';de.wb.forEach((r,ri)=>{h+=block(deName(M[r[0]]),r,ri==0)});h+='</div>';
  h+=`<div class="card dehead"><h2 style="margin:0">Cuadro de perdedores</h2><p class="small" style="margin:6px 0 0">Segunda oportunidad: el ganador llega a la gran final.</p></div>`;
  h+='<div class="bracket">';de.lb.forEach(r=>{h+=block(deName(M[r[0]]),r,false)});h+='</div>';
  h+=block('Gran final',[de.gf],false);
  const g2=M[de.gf2];
  if(g2.a!=null&&g2.a!==-1)h+=`<div class="card"><p class="small" style="margin:0">El que venía del cuadro de perdedores ha ganado la gran final: los dos tienen una derrota y se juega un desempate.</p></div>`+block('Gran final (desempate)',[de.gf2],false);
  return h+shareBtns();
}


/* ===== Pasar lista el día del torneo ===== */
function listaForm(){
  if(S.selfCk&&Date.now()-ckAt>8000)setTimeout(ckLoad,0);
  const ps=allP(),A=absSet(),pres=ps.filter(p=>!A.has(p.n.toLowerCase())).length;
  $('modalBody').innerHTML=`<h2>Pasar lista</h2>
  <p class="small">Toca a quien no ha venido y no entrará en el sorteo. No se borra de la lista: si llega tarde, vuelve a tocarlo.</p>
  <p><b>${pres} presentes</b> de ${ps.length}</p>
  ${CFG.url&&user?`<div class="ckbox"><label>Que confirmen ellos desde el QR</label><div class="chips"><div class="chip ${S.selfCk?'on':''}" data-click="setSelfCk(true)">Sí</div><div class="chip ${!S.selfCk?'on':''}" data-click="setSelfCk(false)">No</div></div>
  ${S.selfCk?`<p class="small">Cada jugador abre el enlace del torneo o escanea el QR, elige su nombre y pulsa «Estoy aquí». <b>${cks.length?ckSet().size+' han confirmado':'Nadie ha confirmado todavía'}</b>.</p>
  <div class="row"><button class="sec" data-click="qrOpen()">Enseñar el QR</button><button class="sec" ${cks.length?'':'disabled style="opacity:.4"'} data-click="ckApply()">Dejar fuera a quien no ha confirmado</button></div>${cks.length?'<p class="small"><a href="#" style="color:var(--mut)" data-click="ckReset();return false">Borrar confirmaciones</a></p>':''}`:'<p class="small">Si lo activas, cada jugador confirma desde su móvil y tú ves quién ha llegado sin ir uno por uno.</p>'}</div>`:''}
  <div class="lvlist">${ps.length?ps.map((p,i)=>{const no=A.has(p.n.toLowerCase());return `<div class="trow"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis${no?';text-decoration:line-through;opacity:.55':''}">${esc(p.n)}${S.selfCk&&ckSet().has(p.n.toLowerCase())?' <span class="st live">QR</span>':''}</span>
    <div class="chips" style="margin:0"><div class="chip ${no?'':'on'}" data-click="listaTog(${i},true)">Está</div><div class="chip ${no?'on':''}" data-click="listaTog(${i},false)">No ha venido</div></div></div>`}).join(''):'<p class="small">Primero escribe los participantes.</p>'}</div>
  <div class="row" style="margin-top:12px"><button data-click="closeModal()">Listo</button><button class="sec" data-click="listaAll()">Todos presentes</button></div>`;
  $('modal').classList.add('on');
}
function listaTog(i,here){
  const p=allP()[+i];if(!p)return;const k=p.n.toLowerCase(),A=absSet();
  if(here)A.delete(k);else A.add(k);
  S.absent=[...A].slice(0,300);save();render();listaForm();
}
function listaAll(){S.absent=[];save();render();listaForm()}


/* ===== Confirmar asistencia por QR ===== */
let cks=[],ckAt=0,ckBusy=false,ckLock=0;
const ckSet=()=>new Set(cks.map(x=>String(x).toLowerCase()));
function setSelfCk(v){
  if(v&&!(S.pub&&S.pub.code))return notice('Primero crea el enlace público en «Página pública». Los jugadores confirmarán desde ese enlace o desde su código QR.');
  S.selfCk=!!v;save();if(v){ckAt=0;ckLoad()}render();if($('modal').classList.contains('on')&&$('modalBody').querySelector('.lvlist'))listaForm();
}
async function ckLoad(){
  if(!sb||!user||!S.pub||!S.pub.id||!S.selfCk||ckBusy)return;ckBusy=true;
  try{const r=await sb.from('checkins').select('name').eq('tournament_id',S.pub.id).limit(600);ckAt=Date.now();
    if(!r.error){const n=(r.data||[]).map(x=>x.name),cambio=JSON.stringify(n)!==JSON.stringify(cks);cks=n;
      if(cambio){const a=document.activeElement;if(!(a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render();if($('modal').classList.contains('on')&&$('modalBody').querySelector('.lvlist'))listaForm()}}
  }catch(e){}finally{ckBusy=false}
}
function ckApply(){
  const C=ckSet(),ps=allP();if(!C.size)return notice('Todavía no ha confirmado nadie desde el QR.');
  S.absent=ps.filter(p=>!C.has(p.n.toLowerCase())).map(p=>p.n.toLowerCase()).slice(0,300);save();render();listaForm();
}
async function ckReset(){
  if(!confirm('¿Borrar todas las confirmaciones del QR? Los jugadores tendrán que volver a confirmar.'))return;
  if(sb&&user&&S.pub&&S.pub.id)await sb.from('checkins').delete().eq('tournament_id',S.pub.id);cks=[];render();listaForm();
}
function selfCkCard(){
  if(!RO||!S.selfCk||(S.teams||[]).length)return '';
  const ps=allP(),mine=lsGet('torneazo_ck_'+ROCODE);
  if(mine)return `<div class="card ckcard keepro"><h2>Asistencia</h2><p style="margin:0"><b class="ok">Confirmado:</b> ${esc(mine)}. El organizador ya sabe que estás aquí.</p><p class="small" style="margin:8px 0 0">¿No eres tú? <a href="#" data-click="ckOther();return false" style="color:var(--ac)">Elegir otro nombre</a></p></div>`;
  if(!ps.length)return '';
  return `<div class="card ckcard keepro"><h2>¿Ya has llegado?</h2><p class="small">Elige tu nombre y confirma que estás aquí. Así el organizador sabe quién entra en el sorteo.</p>
  <label for="ck-n">Tu nombre</label><select id="ck-n"><option value="">Elige tu nombre…</option>${ps.map(p=>`<option value="${esc(p.n)}">${esc(p.n)}</option>`).join('')}</select>
  <button style="margin-top:10px" data-click="ckSend()">Estoy aquí</button></div>`;
}
function ckOther(){try{localStorage.removeItem('torneazo_ck_'+ROCODE)}catch(e){}render()}
async function ckSend(){
  const n=($('ck-n')||{}).value||'';if(!n)return notice('Elige tu nombre de la lista.');
  if(!sb||Date.now()-ckLock<3000)return;ckLock=Date.now();
  try{const r=await sb.rpc('confirmar_asistencia',{p_code:ROCODE,p_name:n}),d=r.data||{};
    if(r.error||d.error)return notice(({cerrado:'El organizador ya no admite confirmaciones desde aquí.',nombre:'Ese nombre no está en la lista. Habla con el organizador.',limite:'Demasiados intentos. Espera un poco y vuelve a probar.'})[d.error]||'No se pudo confirmar. Revisa la conexión y vuelve a probar.');
    lsSet('torneazo_ck_'+ROCODE,n);render();
  }catch(e){notice('No se pudo confirmar. Revisa la conexión y vuelve a probar.')}
}
setInterval(()=>{if(!RO&&!DIR&&S.selfCk&&S.step<=1&&!document.hidden)ckLoad()},20000);
setInterval(()=>{if(!RO&&!DIR&&S.arbOn&&!document.hidden&&Date.now()-rresAt>15000)loadRes()},20000);


/* ===== Volver atrás: botón «Atrás», X en las ventanas y el gesto o botón de volver del móvil ===== */
const STEP_N={0:'Configurar',1:'Sorteo',2:'Partidos',3:'Fase final',4:'Premios'};
const modalOn=()=>{const m=$('modal');return !!m&&m.classList.contains('on')};
function prevStep(){
  const s=S.step,ko=!!(S.ko||S.liga),pl=(S.matches||[]).length>0||!!S.de,dr=(S.teams||[]).length>0&&S.format!='eliminacion'&&S.format!='doble';
  if(s==4)return ko?3:pl?2:dr?1:0;if(s==3)return pl?2:dr?1:0;if(s==2)return dr?1:0;return 0;
}
function backLabel(){
  if(DIR)return 'Inicio';
  if(RO)return S.step!==10?'Resumen':'';
  if(HOME)return '';
  return S.step==0?'Inicio':STEP_N[prevStep()]||'Inicio';
}
function backBtn(){const l=backLabel();return l?`<button class="backbtn" data-click="goBack()" aria-label="Volver a ${esc(l)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Atrás<span>· ${esc(l)}</span></button>`:''}
function modalX(){if($('modalBody').querySelector('[data-click^="closeNews"]'))return closeNews();closeModal()}
function goBack(){
  if($('dfx')){dfxEnd();return true}
  if(W){wizBack();return true}
  if(tutI>=0){tutoEnd();return true}
  if(TV){tvClose();return true}
  if(modalOn()){
    const v=$('modalBody').querySelector('button[data-click="accountHome()"],button[data-click="playersRender()"]');
    if(v){v.click();return true}
    modalX();return true}
  if(DIR){location.href=location.pathname;return true}
  if(RO){if(S.step!==10){S.step=10;render();scrollTo(0,0);return true}return false}
  if(HOME)return false;
  if(S.step==0){goHome();return true}
  S.step=prevStep();save();render();scrollTo(0,0);return true;
}
const atRoot=()=>!TV&&tutI<0&&!modalOn()&&(RO?S.step===10:DIR||HOME);
function navSync(){try{if(!atRoot()&&!(history.state&&history.state.tz))history.pushState({tz:1},'')}catch(e){}}
addEventListener('popstate',()=>{if(goBack())navSync()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&tutI<0&&(modalOn()||TV)){e.preventDefault();goBack()}});
try{new MutationObserver(()=>{const b=$('modalBody');if(modalOn()&&b&&!b.querySelector(':scope>.mx')){const x=document.createElement('button');x.className='mx';x.type='button';x.setAttribute('aria-label','Cerrar');x.dataset.click='modalX()';x.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';b.prepend(x)}navSync()}).observe(document.getElementById('modal'),{attributes:true,attributeFilter:['class'],childList:true,subtree:true})}catch(e){}


/* ===== Pantalla de inicio: elegir juego o deporte ===== */
let HOME=false,homeTouched=false,tutPending=false,homeCat='all',homeFeat=null,homeFeatBusy=false;
const homeKind=g=>/^Deporte/.test(g.cat)?'dep':'vid';
const HUES={futbolv:96,disparos:8,royale:280,moba:215,lucha:330,carreras:45,movil:190,equipo:110,raqueta:175,precision:32,mesa:160,otro:250};
const HUEK={fifa:96,fortnite:275,warzone:95,apex:8,pubg:42,valorant:352,cs:30,r6:200,overwatch:22,lol:210,dota:0,rl:225,mariokart:55,nba2k:24,f11:110,futsal:140,f7:84,basket:24,balonmano:205,voley:48,rugby:0,hockey:190,waterpolo:220,beisbol:350,americano:15,balon:285,padel:170,tenis:72,pingpong:350,badminton:200,pickleball:265,petanca:32,dardos:5,ajedrez:40,mesa:160,smash:330,lucha:300,cr:220,pokemon:50};
function gHue(g){if(HUEK[g.k]!=null)return HUEK[g.k];const c=g.cat;
  if(/fútbol/.test(c)&&/Videojuego/.test(c))return HUES.futbolv;if(/disparos/.test(c))return HUES.disparos;if(/battle/.test(c))return HUES.royale;
  if(/MOBA|equipos/.test(c))return HUES.moba;if(/lucha/.test(c))return HUES.lucha;if(/carreras|coches/.test(c))return HUES.carreras;
  if(/móvil|baloncesto/.test(c))return HUES.movil;if(/mesa/.test(c))return HUES.mesa;if(/raqueta/.test(c))return HUES.raqueta;
  if(/precisión/.test(c))return HUES.precision;if(/equipo/.test(c))return HUES.equipo;return HUES.otro}
function gGlyph(g){const c=g.cat,s='fill="none" stroke="rgba(255,255,255,.22)" stroke-width="6" stroke-linecap="round"';
  if(/disparos|battle/.test(c))return `<g ${s}><circle cx="118" cy="146" r="38"/><circle cx="118" cy="146" r="12"/><path d="M118 92v26M118 174v26M64 146h26M146 146h26"/></g>`;
  if(/raqueta/.test(c))return `<g ${s}><ellipse cx="112" cy="128" rx="30" ry="38" transform="rotate(-30 112 128)"/><path d="M128 158l26 40"/><path d="M96 112l32 32M90 130l26 26M108 100l28 28"/></g>`;
  if(/precisión/.test(c))return `<g ${s}><circle cx="118" cy="146" r="42"/><circle cx="118" cy="146" r="26"/><circle cx="118" cy="146" r="9"/></g>`;
  if(/mesa/.test(c))return `<g ${s}><rect x="76" y="104" width="84" height="84" rx="6"/><path d="M76 132h84M76 160h84M104 104v84M132 104v84"/></g>`;
  if(/baloncesto/i.test(c)||g.k=='basket'||g.k=='nba2k')return `<g ${s}><circle cx="118" cy="146" r="42"/><path d="M76 146h84M118 104v84"/><path d="M88 116c14 14 14 46 0 60M148 116c-14 14-14 46 0 60"/></g>`;
  if(/fútbol|Deporte de equipo|baloncesto/.test(c))return `<g ${s}><circle cx="118" cy="146" r="42"/><path d="M118 126l18 13-7 21h-22l-7-21z"/><path d="M118 104v22M136 139l22-8M129 160l13 18M107 160l-13 18M100 139l-22-8"/></g>`;
  return `<g ${s}><rect x="68" y="120" width="100" height="56" rx="26"/><path d="M92 136v24M80 148h24"/><circle cx="142" cy="140" r="5"/><circle cx="154" cy="154" r="5"/></g>`}
function gArtOld(g,i){const h=gHue(g),id='ga'+i;
  return `<svg viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,38%)"/><stop offset="1" stop-color="hsl(${(h+40)%360},65%,14%)"/></linearGradient></defs>
  <rect width="160" height="200" fill="url(#${id})"/><path d="M-20 150L90 -10h30L10 150z" fill="rgba(255,255,255,.07)"/><path d="M40 210L160 40v30L70 210z" fill="rgba(0,0,0,.18)"/>${gGlyph(g)}
  <path d="M0 0h22L0 22zM160 0h-22l22 22zM0 200h22L0 178zM160 200h-22l22-22z" fill="#070807"/></svg>`}
/* ===== Ilustraciones propias de cada juego y deporte (sin logos ni personajes oficiales) ===== */
const AW='#fff',aw=a=>`rgba(255,255,255,${a})`,ak=a=>`rgba(0,0,0,${a})`;
const sBall=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="#f4f6f2" stroke="#111" stroke-width="${r/9}"/><path d="M0 ${-r*.38}l${r*.36} ${r*.26}-${r*.14} ${r*.42}h-${r*.44}l-${r*.14}-${r*.42}z" fill="#111"/><path d="M0 ${-r*.38}V${-r}M${r*.36} ${-r*.12}L${r*.95} ${-r*.3}M${r*.22} ${r*.3}L${r*.58} ${r*.8}M${-r*.22} ${r*.3}L${-r*.58} ${r*.8}M${-r*.36} ${-r*.12}L${-r*.95} ${-r*.3}" stroke="#111" stroke-width="${r/10}"/></g>`;
const bBall=(x,y,r,c='#e8742a')=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}"/><g fill="none" stroke="#2a1306" stroke-width="${r/12}"><circle r="${r}"/><path d="M${-r} 0H${r}M0 ${-r}V${r}"/><path d="M${-r*.7} ${-r*.7}c${r*.5} ${r*.4} ${r*.5} ${r} 0 ${r*1.4}M${r*.7} ${-r*.7}c${-r*.5} ${r*.4}-${r*.5} ${r} 0 ${r*1.4}"/></g><ellipse cx="${-r*.35}" cy="${-r*.45}" rx="${r*.25}" ry="${r*.14}" fill="${aw(.3)}" transform="rotate(-35)"/></g>`;
const tBall=(x,y,r,c='#d7f23b')=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}"/><path d="M${-r*.9} ${-r*.4}c${r*.7} ${r*.2} ${r*.7} ${r} 0 ${r*1.3}M${r*.9} ${-r*.9}c${-r*.7} ${r*.4}-${r*.7} ${r*1.3} 0 ${r*1.7}" fill="none" stroke="${aw(.9)}" stroke-width="${r/6}"/></g>`;
const pitch=(c1,c2,t=60)=>{const h=(200-t)/6,m=t+(200-t)/2,x=y=>30*(200-y)/(200-t);return `<path d="M30 ${t}h100l30 ${200-t}H0z" fill="${c1}"/>${[0,1,2,3,4,5].map(i=>`<path d="M${x(t+i*h)} ${t+i*h}H${160-x(t+i*h)}L${160-x(t+(i+1)*h)} ${t+(i+1)*h}H${x(t+(i+1)*h)}z" fill="${i%2?c2:c1}"/>`).join('')}<path d="M30 ${t}h100l30 ${200-t}H0z" fill="none" stroke="${aw(.75)}" stroke-width="2.5"/><path d="M${x(m)} ${m}H${160-x(m)}" stroke="${aw(.75)}" stroke-width="2.5"/><ellipse cx="80" cy="${m}" rx="26" ry="9" fill="none" stroke="${aw(.75)}" stroke-width="2.5"/>`};
const goal=(x,y,wd,h)=>`<g><rect x="${x}" y="${y}" width="${wd}" height="${h}" fill="${aw(.08)}"/><path d="${Array.from({length:Math.floor(wd/6)},(_,i)=>`M${x+i*6} ${y}v${h}`).join('')}${Array.from({length:Math.floor(h/6)},(_,i)=>`M${x} ${y+i*6}h${wd}`).join('')}" stroke="${aw(.25)}" stroke-width="1"/><path d="M${x} ${y+h}V${y}h${wd}v${h}" fill="none" stroke="${AW}" stroke-width="3.5"/></g>`;
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".35" filter="url(#gblur)"/>`;
const paddle=(x,y,a,c,h='#2b1a0e')=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-6" y="18" width="12" height="34" rx="5" fill="${h}"/><ellipse rx="26" ry="30" fill="${c}"/><ellipse rx="26" ry="30" fill="none" stroke="${ak(.35)}" stroke-width="3"/></g>`;
const ART={
 fifa:{b:['#0f7a2b','#03210c'],s:()=>`${pitch('#1f9a3c','#178a33')}${goal(56,30,48,26)}${glow(80,150,30,'#fff')}${sBall(80,148,17)}`},
 nba2k:{b:['#1d2b64','#0a0f26'],s:()=>`<path d="M0 150h160v50H0z" fill="#b8763b"/><path d="M0 150h160" stroke="#e7b07a" stroke-width="2"/><path d="M20 200c10-30 110-30 120 0" fill="none" stroke="${aw(.6)}" stroke-width="2.5"/><rect x="52" y="20" width="56" height="40" rx="3" fill="${aw(.92)}"/><rect x="70" y="36" width="20" height="16" fill="none" stroke="#e14b2e" stroke-width="3"/><path d="M62 62h36" stroke="#e14b2e" stroke-width="4"/><path d="M64 64l6 26h20l6-26M70 64l4 26M90 64l-4 26M80 64v26M66 74h28M68 84h24" fill="none" stroke="${aw(.85)}" stroke-width="1.6"/>${glow(112,112,26,'#ff9a3c')}${bBall(112,112,20)}<path d="M98 132q-30 30-60 10" fill="none" stroke="${aw(.25)}" stroke-width="3" stroke-dasharray="4 6"/>`},
 fortnite:{b:['#5b2bd1','#120a3a'],s:()=>`<circle cx="80" cy="96" r="78" fill="none" stroke="#b46bff" stroke-width="10" opacity=".55"/><circle cx="80" cy="96" r="78" fill="none" stroke="#e3c1ff" stroke-width="2" stroke-dasharray="3 7"/><path d="M0 150c30-14 50-6 80-14s50-12 80 0v64H0z" fill="#1f6e3a"/><path d="M0 160c40-8 60 4 90-2s50-8 70 0v42H0z" fill="#195a30"/><path d="M28 150l10-24 10 24zM118 146l8-20 8 20z" fill="#0f3d20"/><g transform="translate(86 58) rotate(-12)"><path d="M-44 0q44-26 88 0l-8 6q-36-16-72 0z" fill="#ffd23f"/><path d="M-36 6l36 34 36-34" fill="none" stroke="${aw(.8)}" stroke-width="1.5"/><circle cy="44" r="7" fill="#1b1b1b"/><path d="M-5 50h10l3 14h-16z" fill="#1b1b1b"/></g><path d="M130 20l3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z" fill="#ffd23f"/>`},
 warzone:{b:['#3d4a2e','#0d110a'],s:()=>`${glow(80,82,46,'#a3ff4f')}<path d="M34 96q0-56 46-56t46 56z" fill="#4b5a35"/><path d="M28 96h104l-6 12H34z" fill="#3a4729"/><path d="M50 60h60" stroke="${ak(.3)}" stroke-width="3"/><rect x="62" y="52" width="36" height="16" rx="4" fill="#1b1f17"/><circle cx="72" cy="60" r="7" fill="#3cff6a"/><circle cx="88" cy="60" r="7" fill="#3cff6a"/><circle cx="72" cy="60" r="3" fill="#d7ffe0"/><circle cx="88" cy="60" r="3" fill="#d7ffe0"/><path d="M80 52V40" stroke="#1b1f17" stroke-width="4"/><g fill="none" stroke="#c9cfc0" stroke-width="2"><path d="M52 108q28 38 56 0"/></g><rect x="66" y="128" width="28" height="18" rx="4" fill="#c9cfc0"/><path d="M71 134h18M71 140h12" stroke="#5b6152" stroke-width="2"/><g fill="none" stroke="${aw(.35)}" stroke-width="1.5"><circle cx="128" cy="34" r="14"/><path d="M128 16v36M110 34h36"/></g>`},
 apex:{b:['#b3261e','#2a0606'],s:()=>`<circle cx="80" cy="92" r="70" fill="none" stroke="#ff6a2b" stroke-width="6" opacity=".8"/><circle cx="80" cy="92" r="58" fill="${ak(.2)}"/><path d="M0 168l40-56 22 26 26-48 30 44 18-20 24 54z" fill="#3a0d0b"/><path d="M88 90v-46" stroke="#e6e6e6" stroke-width="5"/><path d="M76 44h24l-4-10H80z" fill="#e6e6e6"/><path d="M88 46c-8 16-30 30-48 32" fill="none" stroke="#ff9d3c" stroke-width="2" stroke-dasharray="3 5"/><g transform="translate(118 36) rotate(18)"><path d="M-22 0h44l-10 8h-24z" fill="#d9d9d9"/><path d="M-6 8h12l-6 10z" fill="#ff6a2b"/></g><path d="M18 30l8 3-8 3zM132 120l10 4-10 4z" fill="#ff9d3c"/>`},
 pubg:{b:['#c79a3a','#3a2a0c'],s:()=>`<path d="M0 158c40-10 120-10 160 0v42H0z" fill="#8a6a2c"/><path d="M0 172c50-6 110-6 160 0v28H0z" fill="#6b5222"/><path d="M42 40q38-34 76 0q-10 6-20 0q-9 6-18 0q-9 6-18 0q-10 6-20 0z" fill="#e14b2e"/><path d="M42 40q38-34 76 0" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/><g stroke="#f1e2c0" stroke-width="1.4"><path d="M44 42l24 52M62 42l12 52M98 42l-12 52M116 42l-24 52"/></g><rect x="60" y="94" width="40" height="34" rx="3" fill="#2c4c8c"/><path d="M60 104h40M60 118h40" stroke="#1d335e" stroke-width="3"/><rect x="74" y="100" width="12" height="8" fill="#ffd23f"/><path d="M82 128v6" stroke="#ff4c3b" stroke-width="2"/><path d="M78 132q4-14 8 0" fill="#ff4c3b" opacity=".8"/><g transform="translate(124 140) rotate(-30)"><circle r="13" fill="#3b3b3b"/><circle r="9" fill="#4a4a4a"/><rect x="11" y="-3" width="22" height="6" rx="3" fill="#2b1a0e"/></g>`},
 valorant:{b:['#ff4655','#2a0a10'],s:()=>`<path d="M0 0l70 0-40 120z" fill="${ak(.18)}"/><path d="M160 30l-50 0 30 90z" fill="${aw(.08)}"/><path d="M14 40l20-14 6 22zM130 128l18-6-4 18zM120 22l10 4-6 8z" fill="#ffe1e4" opacity=".75"/>${glow(80,92,34,'#ff8a96')}<path d="M80 46l30 46-30 46-30-46z" fill="#1a1b22"/><path d="M80 56l22 36-22 36-22-36z" fill="none" stroke="#ff4655" stroke-width="3"/><path d="M80 74l10 18-10 18-10-18z" fill="#ff4655"/><path d="M80 82l5 10-5 10-5-10z" fill="#ffe1e4"/><path d="M40 140h80" stroke="#ece8e1" stroke-width="2" opacity=".6"/>`},
 cs:{b:['#c7863a','#2a1a08'],s:()=>`<path d="M0 120h160v80H0z" fill="#a8702e"/><rect x="8" y="76" width="44" height="44" fill="#7a5226"/><path d="M8 76l44 44M52 76l-44 44" stroke="#5c3b19" stroke-width="3"/><rect x="8" y="76" width="44" height="44" fill="none" stroke="#5c3b19" stroke-width="3"/><rect x="112" y="92" width="34" height="28" fill="#7a5226" stroke="#5c3b19" stroke-width="3"/>${glow(84,128,26,'#ff3b3b')}<g transform="translate(84 126) rotate(-8)"><rect x="-30" y="-16" width="60" height="32" rx="3" fill="#3b3a2e"/><rect x="-24" y="-10" width="30" height="13" rx="2" fill="#0d1a0d"/><text x="-9" y="0" font-family="monospace" font-size="10" font-weight="700" fill="#ff3b3b" text-anchor="middle">0:40</text><g fill="#c9c3a8"><rect x="10" y="-10" width="6" height="5"/><rect x="18" y="-10" width="6" height="5"/><rect x="10" y="-2" width="6" height="5"/><rect x="18" y="-2" width="6" height="5"/></g><path d="M-30 8h60" stroke="#c22" stroke-width="2"/><path d="M-30 12h60" stroke="#2a64c8" stroke-width="2"/></g><circle cx="120" cy="40" r="3" fill="#ff3b3b"/>`},
 r6:{b:['#23436b','#070f1c'],s:()=>`<g stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"><path d="M14 40l130 30M16 80l128 -18M14 118l130 22"/></g><g stroke="#6b4320" stroke-width="2"><path d="M14 40l130 30M16 80l128-18M14 118l130 22"/></g>${glow(80,108,36,'#7fb6ff')}<path d="M48 62h64v64q-32 34-64 0z" fill="#1d2a3a"/><path d="M48 62h64v64q-32 34-64 0z" fill="none" stroke="#9cb8d6" stroke-width="3"/><rect x="62" y="76" width="36" height="10" rx="2" fill="#7fb6ff" opacity=".8"/><path d="M80 92v40" stroke="#9cb8d6" stroke-width="2" opacity=".5"/>`},
 overwatch:{b:['#f2861f','#2a1300'],s:()=>`<path d="M0 120l20-40h14l6 20 10-46h12l8 36 14-24h12l10 30 12-50h12l12 74 18-10v30z" fill="${ak(.28)}"/><path d="M0 162l160-16" stroke="#3a2a1a" stroke-width="6"/><path d="M0 170l160-16" stroke="#3a2a1a" stroke-width="3"/><g transform="translate(76 128) rotate(-6)"><rect x="-40" y="-26" width="80" height="34" rx="10" fill="#eaeef3"/><rect x="-40" y="-26" width="80" height="34" rx="10" fill="none" stroke="#9aa6b5" stroke-width="2"/><rect x="-14" y="-38" width="28" height="14" rx="4" fill="#3fb8ff"/><circle cx="-26" cy="12" r="8" fill="#2a2f36"/><circle cx="26" cy="12" r="8" fill="#2a2f36"/><path d="M-30 -10h60" stroke="#f2861f" stroke-width="4"/></g><path d="M118 94l20-10-4 10 14-2" fill="none" stroke="#3fb8ff" stroke-width="3"/>`},
 lol:{b:['#0a2a4a','#02060f'],s:()=>`<path d="M80 18l62 62-62 62-62-62z" fill="#0f3a2a"/><path d="M80 18l62 62-62 62-62-62z" fill="none" stroke="#c8a24a" stroke-width="2.5"/><path d="M26 80L80 26M80 134l54-54" stroke="#3a6a52" stroke-width="7"/><path d="M38 122l84-84" stroke="#2a6fb0" stroke-width="7"/><path d="M38 122l84-84" stroke="#5fb0ff" stroke-width="2" opacity=".6"/><g fill="#c8a24a"><circle cx="34" cy="126" r="9"/><circle cx="126" cy="34" r="9"/></g><circle cx="34" cy="126" r="4" fill="#5fd7ff"/><circle cx="126" cy="34" r="4" fill="#ff5f5f"/><g fill="#e8d7a5"><path d="M56 102l4-8 4 8zM98 60l4-8 4 8zM28 64l4-8 4 8zM124 104l4-8 4 8z"/></g>${glow(80,80,14,'#c8a24a')}`},
 dota:{b:['#7a1414','#120303'],s:()=>`<rect x="18" y="20" width="124" height="124" rx="8" fill="#20301c"/><path d="M18 144L142 20" stroke="#2d6d9a" stroke-width="10"/><path d="M18 144h124V20" fill="none" stroke="#5b4630" stroke-width="5"/><path d="M18 144V20h124" fill="none" stroke="#5b4630" stroke-width="5"/><path d="M18 144L142 20" stroke="#8fd0ff" stroke-width="2" opacity=".5"/><path d="M20 142L142 20" stroke="#5b4630" stroke-width="5" opacity=".35"/><rect x="16" y="118" width="28" height="28" rx="4" fill="#3db04a"/><rect x="116" y="18" width="28" height="28" rx="4" fill="#d23a2a"/><circle cx="30" cy="132" r="6" fill="#bff7c4"/><circle cx="130" cy="32" r="6" fill="#ffd0c4"/>`},
 rl:{b:['#1b4fd8','#0a0f2a'],s:()=>`<path d="M80 0h80v200H80z" fill="#ff7a1a" opacity=".22"/><path d="M0 150h160v50H0z" fill="#1d6b3a"/><path d="M0 150h160" stroke="${aw(.6)}" stroke-width="2"/>${glow(108,68,34,'#cfe3ff')}<g transform="translate(108 66)"><circle r="30" fill="#d8dde6"/><g fill="none" stroke="#9aa3b2" stroke-width="2"><circle r="30"/><path d="M-30 0h60M0-30v60M-21-21l42 42M21-21l-42 42"/></g><circle r="30" fill="url(#rlg)" opacity=".5"/></g><g transform="translate(52 132)"><path d="M-30 6l6-16h30l12 10h16l2 10z" fill="#2a63ff"/><path d="M-22-10l8-10h18l8 10z" fill="#9fc0ff"/><circle cx="-18" cy="10" r="8" fill="#14161c"/><circle cx="16" cy="10" r="8" fill="#14161c"/><path d="M-30 0l-18-4 4 8-12 2 14 4" fill="#ffb21a"/><path d="M-32 2l-10-2 4 4" fill="#fff3b0"/></g>`},
 mariokart:{b:['#e3262c','#2a0505'],s:()=>`<path d="M0 132l160-20v88H0z" fill="#3a3a44"/><path d="M0 132l160-20" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/>${Array.from({length:8},(_,i)=>`<rect x="${100+(i%4)*12}" y="${22+Math.floor(i/4)*12}" width="12" height="12" fill="${(i+Math.floor(i/4))%2?'#111':'#fff'}"/>`).join('')}<path d="M100 22v60" stroke="#ddd" stroke-width="3"/><g transform="translate(66 118)"><path d="M-34 8l8-18h44l16 12v8z" fill="#ffd23f"/><path d="M-6-10l4-14h14l2 14z" fill="#1d6ef2"/><circle cx="4" cy="-28" r="8" fill="#ffd9b0"/><path d="M-4-32q8-10 16 0z" fill="#e3262c"/><circle cx="-24" cy="12" r="10" fill="#1b1b1b"/><circle cx="20" cy="12" r="10" fill="#1b1b1b"/><circle cx="-24" cy="12" r="4" fill="#bbb"/><circle cx="20" cy="12" r="4" fill="#bbb"/><path d="M-40 0h-20M-40 8h-14" stroke="${aw(.6)}" stroke-width="3"/></g><path d="M126 148q10-18 18-4q-8 2-12 10z" fill="#ffd23f" stroke="#a88a10" stroke-width="1.5"/><path d="M28 40l6 2-4 4 2 6-6-3-6 3 2-6-4-4 6-2 2-6z" fill="#ffd23f"/>`},
 smash:{b:['#5a1fa8','#12052a'],s:()=>`${glow(80,70,50,'#ffb84d')}<path d="M80 22l10 30 32-6-24 22 26 18-32 2 4 32-20-24-20 24 4-32-32-2 26-18-24-22 32 6z" fill="#ffcf4d"/><path d="M80 40l6 18 20-4-15 13 16 11-20 1 3 20-12-15-12 15 3-20-20-1 16-11-15-13 20 4z" fill="#fff3c4"/><path d="M14 150h132l-14 14H28z" fill="#cfd6e6"/><path d="M28 164h104l-18 22H46z" fill="#5a6278"/><path d="M14 150h132" stroke="#fff" stroke-width="2"/><text x="122" y="40" text-anchor="middle" font-family="'Exo 2',sans-serif" font-style="italic" font-weight="900" font-size="18" fill="#fff" stroke="#e3262c" stroke-width="2" paint-order="stroke">120%</text>`},
 lucha:{b:['#c4122f','#1a0207'],s:()=>`${glow(80,84,44,'#ffd23f')}<path d="M80 40l8 28 26-12-14 24 26 8-26 8 14 24-26-12-8 28-8-28-26 12 14-24-26-8 26-8-14-24 26 12z" fill="#ffd23f" opacity=".9"/><g transform="translate(46 90) rotate(20)"><rect x="-22" y="-16" width="38" height="32" rx="10" fill="#f0c9a0"/><path d="M-10-16v32M2-16v32" stroke="#c99a70" stroke-width="2"/><rect x="-40" y="-8" width="20" height="16" rx="4" fill="#2a64c8"/></g><g transform="translate(114 90) rotate(-20)"><rect x="-16" y="-16" width="38" height="32" rx="10" fill="#8a5a3a"/><path d="M-4-16v32M8-16v32" stroke="#6a4028" stroke-width="2"/><rect x="20" y="-8" width="20" height="16" rx="4" fill="#e3262c"/></g><text x="80" y="128" text-anchor="middle" font-family="'Exo 2',sans-serif" font-style="italic" font-weight="900" font-size="26" fill="#fff" stroke="#1a0207" stroke-width="3" paint-order="stroke">VS</text>`},
 cr:{b:['#2a6fd8','#0b1a3a'],s:()=>`<path d="M0 140h160v60H0z" fill="#4c8a3c"/><path d="M80 140v60" stroke="#6ab2ff" stroke-width="10"/><g transform="translate(40 120)"><rect x="-18" y="-30" width="36" height="40" fill="#8aa0b8"/><path d="M-22-30h44l-4-10h-36z" fill="#2a6fd8"/><path d="M-18-40v-6h8v6M-4-40v-6h8v6M10-40v-6h8v6" fill="#2a6fd8"/></g><g transform="translate(120 120)"><rect x="-18" y="-30" width="36" height="40" fill="#b88a8a"/><path d="M-22-30h44l-4-10h-36z" fill="#e3262c"/><path d="M-18-40v-6h8v6M-4-40v-6h8v6M10-40v-6h8v6" fill="#e3262c"/></g>${glow(80,50,26,'#ffd23f')}<path d="M54 64l6-30 12 16 8-22 8 22 12-16 6 30z" fill="#ffcf2e" stroke="#a8780a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="80" cy="56" r="4" fill="#e3262c"/><circle cx="64" cy="58" r="3" fill="#2a6fd8"/><circle cx="96" cy="58" r="3" fill="#2a6fd8"/>`},
 pokemon:{b:['#2e8bd8','#0a1f3a'],s:()=>`${glow(80,80,44,'#fff6a8')}<path d="M86 22l-24 54h18l-10 46 34-62H84l12-38z" fill="#ffd23f" stroke="#a8780a" stroke-width="2"/><g transform="translate(36 118)"><circle r="16" fill="#ff6a2b"/><path d="M0-12q10 10 0 22q-10-12 0-22z" fill="#ffd23f"/></g><g transform="translate(124 118)"><circle r="16" fill="#3cb0ff"/><path d="M0-10q10 12 0 20q-10-8 0-20z" fill="#e8f6ff"/></g><g transform="translate(80 146)"><circle r="16" fill="#3cc46a"/><path d="M-8 6q0-16 16-14q2 16-16 14z" fill="#d8ffe0"/></g>`},
 ajedrez:{b:['#3a3a46','#0c0c10'],s:()=>`<g transform="translate(80 150) scale(1 .42) rotate(45)">${Array.from({length:36},(_,i)=>`<rect x="${(i%6)*14-42}" y="${Math.floor(i/6)*14-42}" width="14" height="14" fill="${(i%6+Math.floor(i/6))%2?'#2a2a2e':'#e8e2d0'}"/>`).join('')}</g>${glow(84,80,30,'#fff')}<path d="M70 130h40l-4-10H74zM76 120l2-18c-10-2-14-12-6-18l14-14q-6-10 4-14q8 2 10 10q14 8 12 28h-10q0-8-6-10l-6 18z" fill="#f4efe2" stroke="#2a2a2e" stroke-width="2.5" stroke-linejoin="round"/><circle cx="94" cy="64" r="2.5" fill="#2a2a2e"/>`},
 mesa:{b:['#0f6a5a','#031a16'],s:()=>`<g transform="translate(80 96)"><g transform="rotate(-24)"><rect x="-22" y="-52" width="44" height="62" rx="5" fill="#fff" stroke="#ccc"/><text x="-14" y="-36" font-family="serif" font-weight="700" font-size="14" fill="#c22">A</text><path d="M0-26l8 10-8 10-8-10z" fill="#c22"/></g><g transform="rotate(0)"><rect x="-22" y="-56" width="44" height="62" rx="5" fill="#fff" stroke="#ccc"/><text x="-14" y="-40" font-family="serif" font-weight="700" font-size="14" fill="#111">K</text><path d="M0-34c-10 6-10 14 0 20c10-6 10-14 0-20z" fill="#111"/></g><g transform="rotate(24)"><rect x="-22" y="-52" width="44" height="62" rx="5" fill="#fff" stroke="#ccc"/><text x="-14" y="-36" font-family="serif" font-weight="700" font-size="14" fill="#c22">Q</text><path d="M0-30q-10-8-10 2t10 14q10-6 10-14t-10-2z" fill="#c22"/></g></g><g transform="translate(40 140) rotate(-14)"><rect x="-14" y="-14" width="28" height="28" rx="6" fill="#f4f4f4"/><g fill="#111"><circle cx="-6" cy="-6" r="2.6"/><circle r="2.6"/><circle cx="6" cy="6" r="2.6"/></g></g><g transform="translate(122 146) rotate(18)"><rect x="-12" y="-12" width="24" height="24" rx="5" fill="#e3262c"/><g fill="#fff"><circle cx="-5" cy="-5" r="2.3"/><circle cx="5" cy="-5" r="2.3"/><circle cx="-5" cy="5" r="2.3"/><circle cx="5" cy="5" r="2.3"/></g></g>`},
 futsal:{b:['#1f5fbf','#06142e'],s:()=>`<path d="M20 50h120l20 150H0z" fill="#2f7ad8"/><path d="M20 50h120l20 150H0z" fill="none" stroke="#ffb21a" stroke-width="2.5"/><path d="M10 124h140" stroke="#ffb21a" stroke-width="2.5"/><circle cx="80" cy="124" r="16" fill="none" stroke="#ffb21a" stroke-width="2.5"/><path d="M58 50q22 26 44 0" fill="none" stroke="#ffb21a" stroke-width="2.5"/>${goal(64,30,32,20)}${glow(80,158,22,'#fff')}${sBall(80,156,14)}`},
 f7:{b:['#2f9a2f','#0a2a0a'],s:()=>`${pitch('#3bb04a','#33a042')}${goal(62,34,36,22)}<path d="M50 60q30 22 60 0" fill="none" stroke="${aw(.75)}" stroke-width="2.5"/>${sBall(112,150,14)}<path d="M100 150q-30-6-46 6" fill="none" stroke="${aw(.3)}" stroke-width="3" stroke-dasharray="4 5"/>`},
 f11:{b:['#0d5a28','#021308'],s:()=>`<g fill="#e8eef0"><rect x="14" y="10" width="6" height="56"/><rect x="140" y="10" width="6" height="56"/><rect x="6" y="6" width="22" height="12" rx="2"/><rect x="132" y="6" width="22" height="12" rx="2"/></g><path d="M0 18l60 70M160 18l-60 70" stroke="#fff8c8" stroke-width="20" opacity=".08"/><path d="M0 66h160v20H0z" fill="#1d2b22"/><path d="M0 66h160" stroke="${aw(.2)}" stroke-dasharray="2 3" stroke-width="10"/>${pitch('#1f8a3c','#1a7a34',86)}${goal(62,74,36,14)}${sBall(80,154,13)}`},
 basket:{b:['#e0782a','#2a1003'],s:()=>`<path d="M0 120h160v80H0z" fill="#c9884a"/><path d="M0 120h160" stroke="#fff" stroke-width="2.5"/><path d="M40 200l10-80h60l10 80" fill="#b4622a" stroke="#fff" stroke-width="2.5"/><ellipse cx="80" cy="142" rx="18" ry="6" fill="none" stroke="#fff" stroke-width="2.5"/><rect x="58" y="18" width="44" height="30" rx="2" fill="${aw(.92)}"/><rect x="72" y="30" width="16" height="12" fill="none" stroke="#e3262c" stroke-width="2.5"/><path d="M66 50h28" stroke="#e3262c" stroke-width="3.5"/><path d="M68 52l5 22h14l5-22M74 52l3 22M86 52l-3 22" fill="none" stroke="${aw(.85)}" stroke-width="1.5"/>${bBall(80,100,18)}`},
 balonmano:{b:['#1d6ad8','#061430'],s:()=>`<path d="M0 120h160v80H0z" fill="#2b8ad8"/><path d="M14 200q66-90 132 0" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M26 200q54-62 108 0" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/><g>${goal(40,62,80,52)}</g><g fill="none" stroke="#e3262c" stroke-width="3.5" stroke-dasharray="8 8"><path d="M40 114V62h80v52"/></g>${glow(106,146,18,'#fff')}<g transform="translate(106 146)"><circle r="14" fill="#f4f4f4"/><path d="M-14 0q14-8 28 0M0-14q-8 14 0 28" fill="none" stroke="#1d6ad8" stroke-width="3"/><path d="M-10-10q10 10 20 0" fill="none" stroke="#ffd23f" stroke-width="3"/></g>`},
 voley:{b:['#ffb21a','#3a2203'],s:()=>`<circle cx="124" cy="36" r="18" fill="#fff2b3"/><path d="M0 140c40-6 120-6 160 0v60H0z" fill="#e8c27a"/><path d="M14 74h132" stroke="#fff" stroke-width="3"/><path d="M14 74h132v24H14z" fill="${aw(.15)}"/><path d="${Array.from({length:22},(_,i)=>`M${14+i*6} 74v24`).join('')}M14 86h132" stroke="${aw(.5)}" stroke-width="1"/><path d="M14 98h132" stroke="#fff" stroke-width="2"/><path d="M14 72v76M146 72v76" stroke="#5a5a5a" stroke-width="4"/>${glow(64,46,18,'#fff')}<g transform="translate(64 46)"><circle r="16" fill="#f4f4f4"/><path d="M-16 0q16-6 16-16M0 0q14 4 14 12M0 0q-4 14-12 12" fill="none" stroke="#2a6fd8" stroke-width="3"/><path d="M0 0q-14-4-14-10" fill="none" stroke="#ffd23f" stroke-width="3"/><circle r="16" fill="none" stroke="#999" stroke-width="1"/></g>`},
 rugby:{b:['#2b6a2b','#071a07'],s:()=>`${pitch('#2f8a3a','#2a7c34')}<path d="M54 24v62M106 24v62M54 58h52" stroke="#fff" stroke-width="4"/><g transform="translate(104 112) rotate(-30)"><ellipse rx="26" ry="16" fill="#8a4a22"/><ellipse rx="26" ry="16" fill="none" stroke="#5a2a10" stroke-width="2"/><path d="M-12 0h24M-8-4v8M-2-4v8M4-4v8M10-4v8" stroke="#fff" stroke-width="2"/></g>`},
 hockey:{b:['#4ab0e0','#06202e'],s:()=>`<path d="M0 100h160v100H0z" fill="#d8f0fa"/><path d="M0 140h160" stroke="#e3262c" stroke-width="3"/><circle cx="80" cy="140" r="22" fill="none" stroke="#2a6fd8" stroke-width="2.5"/><path d="M0 116h160M0 168h160" stroke="#2a6fd8" stroke-width="2" opacity=".6"/><g stroke-linecap="round"><path d="M30 34l70 84" stroke="#2b2b2b" stroke-width="7"/><path d="M100 118l22 2" stroke="#2b2b2b" stroke-width="9"/><path d="M130 34l-70 84" stroke="#8a5a2b" stroke-width="7"/><path d="M60 118l-22 2" stroke="#8a5a2b" stroke-width="9"/></g><ellipse cx="80" cy="150" rx="12" ry="5" fill="#111"/><ellipse cx="80" cy="147" rx="12" ry="5" fill="#2b2b2b"/>`},
 waterpolo:{b:['#0b7fb8','#021a2a'],s:()=>`<path d="M0 110q20-8 40 0t40 0 40 0 40 0v90H0z" fill="#1597d8"/><path d="M0 128q20-8 40 0t40 0 40 0 40 0" fill="none" stroke="${aw(.4)}" stroke-width="3"/><path d="M0 150q20-8 40 0t40 0 40 0 40 0" fill="none" stroke="${aw(.3)}" stroke-width="3"/>${goal(36,58,88,48)}${glow(80,94,20,'#fff')}<g transform="translate(80 92)"><circle r="16" fill="#ffd23f"/><path d="M-16 0q16-8 32 0M0-16q-8 16 0 32" fill="none" stroke="#2a6fd8" stroke-width="3"/></g>`},
 beisbol:{b:['#b8323a','#2a0609'],s:()=>`<path d="M0 120h160v80H0z" fill="#2d8a3a"/><path d="M80 126l40 34-40 34-40-34z" fill="#c98a4a"/><path d="M80 136l28 24-28 24-28-24z" fill="#3a9a46"/><g fill="#fff"><rect x="76" y="122" width="8" height="8"/><rect x="116" y="156" width="8" height="8"/><rect x="36" y="156" width="8" height="8"/></g><path d="M34 22l84 70" stroke="#c9884a" stroke-width="10" stroke-linecap="round"/><path d="M34 22l30 25" stroke="#e7b07a" stroke-width="10" stroke-linecap="round"/><path d="M110 85l12 10" stroke="#2b2b2b" stroke-width="10" stroke-linecap="round"/>${glow(112,44,16,'#fff')}<g transform="translate(112 44)"><circle r="13" fill="#f6f4ec"/><path d="M-9-8q6 8 0 16M9-8q-6 8 0 16" fill="none" stroke="#e3262c" stroke-width="2" stroke-dasharray="2 2"/></g>`},
 americano:{b:['#14365e','#030b16'],s:()=>`<path d="M0 110h160v90H0z" fill="#2a7a3a"/>${[0,1,2,3].map(i=>`<path d="M0 ${124+i*20}h160" stroke="${aw(.7)}" stroke-width="2"/>`).join('')}<path d="M70 20v34h20V20M80 54v52" fill="none" stroke="#ffd23f" stroke-width="4"/><path d="M60 20v34M100 20v34M60 54h40" stroke="#ffd23f" stroke-width="4"/><g transform="translate(118 104) rotate(-28) scale(.8)"><path d="M-34 0q34-28 68 0q-34 28-68 0z" fill="#7a3a1a"/><path d="M-26 0q-4-4-2-8M26 0q4-4 2-8" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M-12 0h24M-8-4v8M-2-4v8M4-4v8M10-4v8" stroke="#fff" stroke-width="2"/></g>`},
 balon:{b:['#d8263a','#2a050a'],s:()=>`<path d="M0 110h160v90H0z" fill="#3a4a8a"/><path d="M80 110v90" stroke="#fff" stroke-width="3"/><path d="M0 130h160M0 180h160" stroke="${aw(.3)}" stroke-width="2"/>${[[44,64,20,'#e3262c'],[110,44,15,'#ffd23f'],[96,98,13,'#2a6fd8']].map(([x,y,r,c])=>`${glow(x,y,r,c)}<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><ellipse cx="${x-r*.35}" cy="${y-r*.4}" rx="${r*.3}" ry="${r*.18}" fill="${aw(.45)}"/>`).join('')}<path d="M18 84l-12 10M22 92l-14 6M30 98l-10 12" stroke="${aw(.5)}" stroke-width="2.5"/>`},
 padel:{b:['#1a6fd8','#04122e'],s:()=>`<path d="M20 40h120l20 160H0z" fill="#2a7ad8"/><path d="M20 40h120l20 160H0z" fill="none" stroke="#fff" stroke-width="2"/><path d="M0 200V40h20M160 200V40h-20" fill="${aw(.12)}" stroke="${aw(.5)}" stroke-width="2"/><path d="M80 40v160" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M8 116h144" stroke="#e8e8e8" stroke-width="3"/><path d="M8 116h144v10H8z" fill="${ak(.35)}"/><g transform="translate(58 92) rotate(-24)"><rect x="-6" y="24" width="12" height="30" rx="5" fill="#1b1b1b"/><path d="M-26 0q0-30 26-30t26 30q0 26-26 28q-26-2-26-28z" fill="#111"/><path d="M-22 0q0-24 22-24t22 24q0 20-22 22q-22-2-22-22z" fill="#ff7a1a"/><g fill="#111">${[[-10,-12],[0,-14],[10,-12],[-12,0],[0,0],[12,0],[-8,12],[8,12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2"/>`).join('')}</g></g>${glow(112,78,12,'#fff')}${tBall(112,78,9)}`},
 tenis:{b:['#c8562a','#2a0e04'],s:()=>`<path d="M20 70h120l20 130H0z" fill="#d06a34"/><path d="M20 70h120l20 130H0zM32 70l-10 130M128 70l10 130M26 128h108M80 128v72" fill="none" stroke="#fff" stroke-width="2"/><path d="M6 124h148v10H6z" fill="${ak(.35)}"/><path d="M6 124h148" stroke="#fff" stroke-width="2.5"/><g transform="translate(62 58) rotate(-30)"><rect x="-4" y="30" width="8" height="34" rx="3" fill="#2a2a2a"/><ellipse rx="22" ry="30" fill="none" stroke="#1d3fa0" stroke-width="6"/><path d="M-16-18h32M-20-6h40M-20 6h40M-16 18h32M-12-26v52M0-30v60M12-26v52" stroke="${aw(.75)}" stroke-width="1.2"/></g>${glow(116,40,14,'#e8ff6a')}${tBall(116,40,11)}`},
 pingpong:{b:['#1f8a5a','#04190f'],s:()=>`<path d="M14 110h132l14 40H0z" fill="#1d4f9a"/><path d="M14 110h132l14 40H0z" fill="none" stroke="#fff" stroke-width="2"/><path d="M80 110v40" stroke="#fff" stroke-width="1.5"/><path d="M8 128h144" stroke="#e8e8e8" stroke-width="3"/><path d="M8 118h144v10H8z" fill="${aw(.25)}"/><path d="M20 150v30M140 150v30" stroke="#2a2a2a" stroke-width="5"/>${paddle(52,64,-30,'#e3262c')}${paddle(118,72,30,'#1b1b1b')}${glow(86,40,10,'#fff')}<circle cx="86" cy="40" r="7" fill="#fff"/>`},
 badminton:{b:['#5a2fc4','#120838'],s:()=>`<path d="M0 140h160v60H0z" fill="#2b8a5a"/><path d="M10 112h140" stroke="#fff" stroke-width="2"/><path d="M10 112h140v20H10z" fill="${aw(.12)}"/><path d="${Array.from({length:24},(_,i)=>`M${10+i*6} 112v20`).join('')}" stroke="${aw(.35)}" stroke-width="1"/><g transform="translate(54 64) rotate(-35)"><rect x="-2.5" y="24" width="5" height="44" fill="#ccc"/><rect x="-4" y="60" width="8" height="18" rx="3" fill="#2a2a2a"/><ellipse rx="18" ry="24" fill="none" stroke="#ffd23f" stroke-width="4"/><path d="M-12-14h24M-16-4h32M-16 6h32M-12 16h24M-8-20v40M0-24v48M8-20v40" stroke="${aw(.7)}" stroke-width="1"/></g>${glow(114,58,22,'#fff')}<g transform="translate(114 60) rotate(30)"><path d="M-14-28l14 26 14-26q-14-8-28 0z" fill="#f4f4f4" stroke="#bbb" stroke-width="1.5"/><path d="M-7-31l7 29M7-31L0-2M0-33v31" stroke="#ccc" stroke-width="1"/><circle cy="2" r="7" fill="#e8e8e8"/><path d="M-7 0h14" stroke="#e3262c" stroke-width="2.5"/></g>`},
 pickleball:{b:['#0f8f8f','#022424'],s:()=>`<path d="M20 80h120l20 120H0z" fill="#2a6fb0"/><path d="M40 80l-10 120M120 80l10 120M26 136h108" fill="none" stroke="#fff" stroke-width="2"/><path d="M30 130h100v-20H30z" fill="#7ab6e6"/><path d="M6 128h148" stroke="#fff" stroke-width="2.5"/><g transform="translate(60 66) rotate(-25)"><rect x="-6" y="24" width="12" height="30" rx="4" fill="#2a2a2a"/><rect x="-24" y="-34" width="48" height="60" rx="18" fill="#ffd23f"/><rect x="-24" y="-34" width="48" height="60" rx="18" fill="none" stroke="#b88a10" stroke-width="3"/></g>${glow(116,52,14,'#fff')}<g transform="translate(116 52)"><circle r="12" fill="#c8f03a"/><g fill="#7a9a14">${[[-5,-5],[5,-5],[0,0],[-5,5],[5,5],[0,-9],[0,9]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.9"/>`).join('')}</g></g>`},
 petanca:{b:['#b8862a','#2a1d06'],s:()=>`<path d="M0 100h160v100H0z" fill="#d9b06a"/>${[[50,134,18],[108,128,17],[86,160,18]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y+r*.9}" rx="${r}" ry="${r*.3}" fill="${ak(.25)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#9aa3ad"/><path d="M${x-r} ${y}q${r} ${-r*.4} ${r*2} 0M${x-r*.9} ${y+r*.4}q${r*.9} ${-r*.3} ${r*1.8} 0" stroke="#6b737c" stroke-width="1.5" fill="none"/><ellipse cx="${x-r*.35}" cy="${y-r*.4}" rx="${r*.3}" ry="${r*.18}" fill="${aw(.6)}"/>`).join('')}<circle cx="80" cy="120" r="6" fill="#e3262c"/><circle cx="78" cy="118" r="2" fill="${aw(.6)}"/><path d="M14 30q30-16 60 0" stroke="${aw(.2)}" stroke-width="10" fill="none"/>`},
 otro:{b:['#2a3a1a','#070807'],s:()=>`${glow(80,80,44,'#9BEA1C')}<path d="M52 40h56v22q0 30-28 34q-28-4-28-34z" fill="#9BEA1C"/><path d="M52 48H36q0 26 20 28M108 48h16q0 26-20 28" fill="none" stroke="#9BEA1C" stroke-width="6"/><path d="M74 96h12v16H74z" fill="#7ac014"/><path d="M60 112h40v10H60z" fill="#7ac014"/><text x="80" y="80" text-anchor="middle" font-family="'Exo 2',sans-serif" font-style="italic" font-weight="900" font-size="34" fill="#070807">?</text>${[[24,30],[136,46],[30,104],[132,112]].map(([x,y])=>`<path d="M${x} ${y-6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#d8ff9a"/>`).join('')}`},
 dardos:{b:['#14141a','#000'],s:()=>`<g transform="translate(78 92)">${Array.from({length:20},(_,i)=>{const a1=(i*18-9)*Math.PI/180,a2=((i+1)*18-9)*Math.PI/180,R=58,r=34,p=(rr,a)=>`${(rr*Math.cos(a)).toFixed(1)} ${(rr*Math.sin(a)).toFixed(1)}`;return `<path d="M0 0L${p(R,a1)}A${R} ${R} 0 0 1 ${p(R,a2)}z" fill="${i%2?'#efe5c8':'#1b1b1b'}"/><path d="M${p(R,a1)}A${R} ${R} 0 0 1 ${p(R,a2)}L${p(R-6,a2)}A${R-6} ${R-6} 0 0 0 ${p(R-6,a1)}z" fill="${i%2?'#2a8a3a':'#d8263a'}"/><path d="M${p(r,a1)}A${r} ${r} 0 0 1 ${p(r,a2)}L${p(r-5,a2)}A${r-5} ${r-5} 0 0 0 ${p(r-5,a1)}z" fill="${i%2?'#2a8a3a':'#d8263a'}"/>`}).join('')}<circle r="58" fill="none" stroke="#2a2a2a" stroke-width="4"/><circle r="8" fill="#2a8a3a"/><circle r="4" fill="#d8263a"/></g><g transform="translate(86 86) rotate(-38)"><path d="M0 0l40 0" stroke="#c9c9c9" stroke-width="3"/><path d="M0 0l6-2v4z" fill="#999"/><rect x="40" y="-3" width="20" height="6" rx="2" fill="#3a3a3a"/><path d="M58 0l14-10h6l-8 10 8 10h-6z" fill="#ffd23f"/></g>`}
};
function gArt(g,i){
  const A=ART[g&&g.k];if(!A)return gArtOld(g,i);
  const id='ga'+i;
  return `<svg viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${A.b[0]}"/><stop offset="1" stop-color="${A.b[1]}"/></linearGradient>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient>
  <filter id="gblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter><radialGradient id="rlg" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="160" height="200" fill="url(#${id})"/><g transform="translate(0 -24)">${A.s()}</g><rect width="160" height="200" fill="url(#${id}s)"/>
  <path d="M0 0h18L0 18zM160 0h-18l18 18zM0 200h18L0 182zM160 200h-18l18-18z" fill="#070807"/></svg>`;
}

const shortName=g=>g.n.split(' / ')[0];
function goHome(){if(RO||DIR)return;HOME=true;homeTouched=true;render();scrollTo(0,0)}
function homeSet(k,v){if(k=='cat'&&['all','vid','dep'].includes(v))homeCat=v;render()}
function homeFilter(v){const q=norm(String(v||''));document.querySelectorAll('.gtile[data-n]').forEach(e=>{e.style.display=!q||e.dataset.n.indexOf(q)>=0?'':'none'})}
const busyT=()=>(S.teams||[]).length>0||names().length>0;
function homeStart(k){
  const g=k?G.find(x=>x.k==k):null;if(k&&!g)return;
  if(!busyT()||(user&&S.premium))return wizOpen(k);
  $('modalBody').innerHTML=`<h2>Empezar un torneo nuevo</h2><p>Ya tienes un torneo en marcha («${esc(S.name)}»). Si empiezas otro, se borra el actual.${user&&!S.premium?' Con Premium puedes guardar todos los que quieras.':''}</p>
  <div class="row"><button data-click="wizOpen('${esc(k||'')}')">Empezar uno nuevo</button><button class="sec" data-click="homeResume()">Seguir con el actual</button></div>`;
  $('modal').classList.add('on');
}
function homeStartOk(k){
  const g=k?G.find(x=>x.k==k):null;
  if(busyT()&&!(user&&S.premium)){const p=S.premium;S=def();S.premium=p}
  if(g){S.game=g.n;S.name=LANG==='en'?trS(shortName(g))+(homeKind(g)=='dep'?' tournament':' cup'):(homeKind(g)=='dep'?'Torneo de ':'Copa de ')+shortName(g);applyPreset(g)}
  HOME=false;homeTouched=true;S.step=0;closeModal();save();render();scrollTo(0,0);
  if(tutPending){tutPending=false;setTimeout(()=>tutoOpen(0),400)}
}
function homeResume(){HOME=false;homeTouched=true;closeModal();render();scrollTo(0,0);if(tutPending){tutPending=false;setTimeout(()=>tutoOpen(0),400)}}
async function homeFeatLoad(){
  if(homeFeat||homeFeatBusy||!sb)return;homeFeatBusy=true;
  try{const r=await sb.rpc('directorio',{p_q:'',p_estado:'all',p_game:'',p_limit:6,p_offset:0});homeFeat=Array.isArray(r.data)?r.data.filter(i=>i&&okCode(i.code)):[]}catch(e){homeFeat=[]}
  homeFeatBusy=false;if(HOME)render();
}
const PROMOS=[{k:'fifa',t:'Liga de EA FC entre amigos',s:'Grupos, eliminatoria y premio para el campeón'},{k:'padel',t:'Torneo de pádel del barrio',s:'Parejas, cuadro y calendario de pistas'},{k:'valorant',t:'Copa de Valorant en Discord',s:'Equipos de 5, doble eliminación y página en directo'}];
function featCard(i){
  const g=findGame(i.game)||{cat:'Videojuego',n:i.game},h=gHue(g),est=DIR_S[i.estado]?i.estado:'next',n=+i.n||0;
  return `<a class="feat" href="${esc(location.pathname)}?t=${i.code}" style="--h:${h}"><span class="ftag">${i.reg_open&&est!='done'?'Inscripciones abiertas':DIR_S[est]}</span>
  <b>${esc(i.name)}</b><span class="small">${esc(i.game)}${n?` · ${n} participantes`:''}</span><span class="fgo">Ver torneo</span></a>`;
}
function promoCard(p){const g=G.find(x=>x.k==p.k);
  return `<div class="feat" style="--h:${gHue(g)}" role="button" tabindex="0" data-click="homeStart('${p.k}')"><span class="ftag">Crea el tuyo</span><b>${esc(p.t)}</b><span class="small">${esc(p.s)}</span><span class="fgo">Empezar</span></div>`}
function viewHome(){
  if(homeFeat==null)homeFeatLoad();
  const list=G.filter(g=>homeCat=='all'||homeKind(g)==homeCat),cur=busyT();
  const feat=(homeFeat&&homeFeat.length?homeFeat.slice(0,6).map(featCard):PROMOS.map(promoCard)).join('');
  const ico=p=>`<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `${cur?guestCard():''}<section class="hero hero2"><h2>${LANG==='en'?'Your tournament, <span>ready in a minute</span>':'Tu torneo, <span>listo en un minuto</span>'}</h2>
  <p>Videojuegos y deportes. TORNEAZO hace el sorteo, los partidos y la clasificación, y te da un enlace para que todos lo sigan en directo.</p>
  <div class="acts">
   <button class="act main" data-click="homeStart('')">${ico('M12 5v14M5 12h14')}<b>Crear un torneo</b><span>Paso a paso, en un minuto</span></button>
   <div class="act">${ico('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1')}<b>Seguir un torneo</b><span>Pega el enlace o el código que te han pasado</span>
     <div class="row act-in"><input id="oc-i" placeholder="Enlace o código" autocomplete="off" aria-label="Enlace o código del torneo"><button class="sec" data-click="openCode()">Abrir</button></div><div class="err" id="oc-m" role="alert"></div></div>
   ${user&&sb?`<button class="act" data-click="myTorneos()">${ico('M4 6h16M4 12h16M4 18h10')}<b>Mis torneos</b><span>Los que tienes guardados en tu cuenta</span></button>`:`<a class="act" href="${esc(location.pathname)}?directorio">${ico('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3')}<b>Torneos públicos</b><span>Mira los que se están jugando y apúntate</span></a>`}
  </div>
  ${cur?`<div class="resume-row"><button class="resume" data-click="homeResume()"><span>Seguir con</span><b>${esc(String(S.name).slice(0,40))}</b><i aria-hidden="true">→</i></button>${delBtn()}</div>`:''}</section>
  <section class="how"><h3 class="hsec">Cómo funciona</h3><ol>
   <li><b>1</b><span><strong>Elige el juego</strong>Videojuego o deporte: la app ajusta los puntos y los equipos.</span></li>
   <li><b>2</b><span><strong>Apunta a los jugadores</strong>Escribe los nombres o que se apunten ellos con un enlace.</span></li>
   <li><b>3</b><span><strong>Haz el sorteo</strong>Grupos, cruces y horarios salen solos.</span></li>
   <li><b>4</b><span><strong>Comparte y juega</strong>Manda el enlace por WhatsApp y apunta los resultados.</span></li></ol></section>
  <section><div class="hbar"><h3 class="hsec">O empieza eligiendo el juego</h3><input type="search" aria-label="Busca un juego o deporte" placeholder="Busca un juego o deporte" data-input="homeFilter(this.value)"></div>
  <div class="chips">${[['all','Todo'],['vid','Videojuegos'],['dep','Deportes']].map(([k,l])=>`<div class="chip ${homeCat==k?'on':''}" data-click="homeSet('cat','${k}')">${l}</div>`).join('')}</div>
  <div class="gtiles">${list.map((g,i)=>`<div class="gtile" role="button" tabindex="0" data-n="${esc(norm(g.n+' '+g.al.join(' ')+' '+g.cat))}" data-click="homeStart('${g.k}')" aria-label="${esc(g.n)}">${gArt(g,i)}<span class="gname">${esc(shortName(g))}</span><span class="gcat">${esc(g.cat.replace(/^Videojuego( de)?\s*/,'').replace(/^Deporte de /,'') || 'Videojuego')}</span></div>`).join('')}
  <div class="gtile gother" role="button" tabindex="0" data-n="otro" data-click="homeStart('')">${gArt({k:'otro'},'o')}<span class="gname">Otro</span><span class="gcat">Cualquier juego o deporte</span></div></div></section>
  <section><h3 class="hsec">${homeFeat&&homeFeat.length?'Torneos destacados':'Ideas para empezar'}</h3><div class="feats">${feat}</div></section>`;
}
if(!RO&&!DIR&&!(S.teams||[]).length)HOME=true;


/* ===== Diseño de la pantalla de configuración ===== */
const LOCK='<svg class="ico lock" viewBox="0 0 24 24" aria-label="Premium" role="img"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const FMT_D={fases:'Encadena varias fases: suizo, grupos, liguilla, eliminatoria…',grupos:'Grupos y luego eliminatoria',liguilla:'Todos contra todos',suizo:'Rondas por puntos, nadie queda fuera',eliminacion:'Quien pierde, fuera',doble:'Dos vidas: cuadro de perdedores'};
function fmtIcon(k){
  const p={grupos:'<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M10 7.5h4v5h3M10 17.5h4v-5"/><circle cx="20" cy="12.5" r="1.6"/>',
    liguilla:'<circle cx="12" cy="4.5" r="2"/><circle cx="4.5" cy="12" r="2"/><circle cx="19.5" cy="12" r="2"/><circle cx="12" cy="19.5" r="2"/><path d="M10.5 6l-4.5 4.5M13.5 6l4.5 4.5M6 13.5l4.5 4.5M18 13.5l-4.5 4.5M12 6.5v11M6.5 12h11"/>',
    suizo:'<path d="M3 6h7M3 12h7M3 18h7M14 6h7M14 12h7M14 18h7"/><path d="M10 6l4 6M10 12l4-6M10 18l4 0"/>',
    eliminacion:'<path d="M3 4h5v5H3M3 15h5v5H3M8 6.5h3v11H8M11 12h4M15 9h6v6h-6z"/>',
    fases:'<rect x="3" y="4" width="5" height="5" rx="1"/><rect x="10" y="10" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/><path d="M8 6.5h4.5V10M15 12.5h3.5V16"/>',
    doble:'<path d="M3 3.5h4v4H3M3 10h4M7 5.5h3v4.5H7M10 7.5h4"/><path d="M3 16h4v4H3M7 18h4v-5.5h3"/><path d="M14 7.5v5M14 10h3M17 7h4v6h-4z"/>'}[k]||'';
  return `<svg class="ico fmti" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
}
function setupHero(){
  const g=findGame(S.game)||{k:'x',n:S.game||'Tu torneo',cat:'',al:[]},n=names().length,t=allP().length;
  const fm=S.multi?'Por fases ('+S.multi.plan.length+')':(FORMATS[S.format]||'').replace(/ \(.*\)$/,''),md=(MODES[S.size]||('Equipos de '+S.size));
  const stat=(v,l)=>`<div class="hstat"><b>${v}</b><span>${l}</span></div>`;
  return `<section class="shero"><div class="shero-art">${gArt(g,'h')}</div><div class="shero-tx">
  <span class="kicker">${esc(g.n||'Juego o deporte sin elegir')}</span><h2>${esc(S.name)}</h2>
  <div class="hstats">${stat(n,t!==n?`presentes de ${t}`:'participantes')}${stat(esc(fm),'formato')}${stat(esc(md),'modo')}${S.format=='grupos'?stat(+S.groups,'grupos'):''}</div>
  <div class="shero-act">${pubBtn()}${delBtn()}</div></div>
  <span class="st next">En preparación</span></section>`;
}


/* ===== Torneo por fases (constructor libre) ===== */
const PH_N={grupos:'Grupos',liguilla:'Liguilla',suizo:'Sistema suizo',eliminacion:'Eliminatoria',doble:'Doble eliminación'};
const PH_MID=['grupos','liguilla','suizo'],PH_LAST=['liguilla','suizo','eliminacion','doble'];
const multiLast=()=>!S.multi||S.multi.ph>=S.multi.plan.length-1;
function syncPhase0(){const p=S.multi.plan[0];S.format=p.f;S.pairing='dentro';S.swissCut=0;if(p.f=='grupos')S.groups=+p.g||2;if(p.f=='suizo')S.swissRounds=+p.r||0}
function setFmt(k){
  if(k=='fases'){if(!S.multi)S.multi={plan:[{f:'grupos',g:4,pass:8},{f:'eliminacion'}],ph:0,hist:[]};syncPhase0()}
  else{if(!FORMATS[k])return;S.multi=null;S.format=k}
  save();render();
}
function planCheck(n){
  const P=S.multi.plan;let cur=n;
  for(let i=0;i<P.length;i++){const p=P[i],last=i==P.length-1;
    if(p.f=='grupos'&&cur<4)return `La fase ${i+1} (grupos) necesita al menos 4 participantes y llegan ${cur}.`;
    if(p.f=='doble'&&cur<3)return `La fase ${i+1} (doble eliminación) necesita al menos 3 participantes y llegan ${cur}.`;
    if(cur<2)return `A la fase ${i+1} llegan menos de 2 participantes.`;
    if(!last){const ps=+p.pass||2;if(ps>=cur)return `En la fase ${i+1} pasan ${ps}, pero solo hay ${cur}. Tienen que pasar menos.`;cur=ps}
  }
  return '';
}
function planSet(i,k,v){
  const P=S.multi&&S.multi.plan;if(!P||!P[i])return;if(S.teams.length&&i<=S.multi.ph)return;
  if(k=='f'){if(!(i==P.length-1?PH_LAST:PH_MID).includes(v))return;P[i].f=v;if(v=='grupos'&&!P[i].g)P[i].g=2}
  else if(k=='g')P[i].g=Math.max(2,Math.min(16,+v||2));
  else if(k=='r')P[i].r=Math.max(0,Math.min(12,+v||0));
  else if(k=='pass')P[i].pass=Math.max(2,Math.min(256,+v||2));
  if(i==0&&!S.teams.length)syncPhase0();save();render();
}
function planAdd(){
  const P=S.multi.plan;if(P.length>=6)return notice('Como máximo 6 fases.');
  const prev=P[P.length-2],ps=prev&&prev.pass?Math.max(2,Math.floor(prev.pass/2)):8;
  P.splice(P.length-1,0,{f:'liguilla',pass:ps});save();render();
}
function planDel(i){const P=S.multi.plan;if(P.length<=2||!P[i]||(S.teams.length&&i<=S.multi.ph))return;P.splice(i,1);
  const L=P[P.length-1];if(!PH_LAST.includes(L.f))L.f='eliminacion';if(i==0)syncPhase0();save();render()}
const optsN=(arr,v)=>arr.map(n=>`<option value="${n}" ${+v==n?'selected':''}>${n}</option>`).join('');
function planCard(){
  const P=S.multi.plan,drawn=(S.teams||[]).length>0,err=planCheck(names().length/(+S.size||1)||0);
  return `<div class="plan" id="tt-fases"><label>Fases del torneo</label>${P.map((p,i)=>{const last=i==P.length-1,lock=drawn&&i<=S.multi.ph,dis=lock?'disabled':'';
    return `<div class="prow${lock?' lock':''}"><span class="stepn">${i+1}</span>
    <select aria-label="Formato de la fase ${i+1}" ${dis} data-change="planSet(${i},'f',this.value)">${(last?PH_LAST:PH_MID).map(f=>`<option value="${f}" ${p.f==f?'selected':''}>${PH_N[f]}</option>`).join('')}</select>
    ${p.f=='grupos'?`<label class="pl">grupos<select aria-label="Grupos de la fase ${i+1}" ${dis} data-change="planSet(${i},'g',this.value)">${optsN([2,3,4,5,6,8],p.g)}</select></label>`:''}
    ${p.f=='suizo'?`<label class="pl">rondas<select aria-label="Rondas de la fase ${i+1}" ${dis} data-change="planSet(${i},'r',this.value)"><option value="0" ${!p.r?'selected':''}>Auto</option>${optsN([2,3,4,5,6,7,8,9],p.r)}</select></label>`:''}
    ${last?'<span class="small">Final</span>':`<label class="pl">pasan<select aria-label="Clasificados de la fase ${i+1}" ${dis} data-change="planSet(${i},'pass',this.value)">${optsN([2,3,4,6,8,10,12,16,20,24,32,48,64,96,128],p.pass)}</select></label>`}
    ${P.length>2&&!lock?`<button class="sec sm" aria-label="Quitar fase ${i+1}" data-click="planDel(${i})">Quitar</button>`:''}</div>`}).join('<div class="parr" aria-hidden="true"></div>')}
  <div class="row" style="margin-top:8px"><button class="sec" data-click="planAdd()">Añadir fase</button></div>
  ${err&&names().length?`<p class="small bad">${esc(err)}</p>`:'<p class="small">En grupos pasan los mejores de cada grupo y, si hace falta, los mejores segundos. Cada fase empieza de cero con los clasificados.</p>'}</div>`;
}
function phaseDone(){const f=S.format;if(f=='suizo')return swissRounded()>=swissTotal()&&swissLastDone();if(f=='grupos'||f=='liguilla')return !!groupsDone();return false}
function rankPhase(){
  if(S.format=='suizo')return swissRows().map(r=>r.id);
  if(S.format=='liguilla')return standings(0).map(r=>r.id);
  const all=[];S.groupsList.forEach((_,gi)=>standings(gi).forEach((r,pos)=>all.push({id:r.id,pos,pts:r.pts,d:r.gf-r.gc,gf:r.gf})));
  return all.sort((x,y)=>x.pos-y.pos||y.pts-x.pts||y.d-x.d||y.gf-x.gf).map(x=>x.id);
}
function nextPhase(){
  const M=S.multi;if(!M||multiLast()||!phaseDone())return;
  const p=M.plan[M.ph],nx=M.plan[M.ph+1],rank=rankPhase(),n=Math.min(+p.pass||2,rank.length),q=rank.slice(0,n);
  if(nx.f=='doble'&&n<3)return notice('La doble eliminación necesita al menos 3 clasificados.');
  if(nx.f=='grupos'&&n<4)return notice('Una fase de grupos necesita al menos 4 clasificados.');
  M.hist.push({f:S.format,rank,q,snap:JSON.parse(JSON.stringify({groupsList:S.groupsList,matches:S.matches,swiss:S.swiss}))});
  S.matches=[];S.groupsList=[];S.swiss=null;S.liga=null;S.ko=null;S.de=null;S.k3=null;S.third=false;S.swissCut=0;
  M.ph++;S.format=nx.f;
  if(nx.f=='eliminacion'){S.ko=buildKO(q);S.step=3}
  else if(nx.f=='doble'){S.de=buildDE(q);S.step=3}
  else if(nx.f=='suizo'){
    S.swissRounds=+nx.r||0;const odd=q.length%2,bye=odd?q[q.length-1]:null,pool=odd?q.slice(0,-1):q,half=pool.length/2;
    S.groupsList=[q];S.swiss={bye:[bye]};for(let i=0;i<half;i++)S.matches.push({g:0,h:0,a:pool[i],b:pool[i+half],sa:null,sb:null,v:0,r:0});S.step=2;
  }else{
    const g=nx.f=='liguilla'?1:Math.max(1,Math.min(+nx.g||2,Math.floor(q.length/2)));
    S.groupsList=Array.from({length:g},()=>[]);q.forEach((id,i)=>{const r=Math.floor(i/g),pos=i%g;S.groupsList[r%2?g-1-pos:pos].push(id)});
    S.pairing='dentro';buildMatches();S.step=g>1?1:2;
  }
  autoMaybe(false);save();render();scrollTo(0,0);
}
function phaseShow(i){
  const h=S.multi&&S.multi.hist[+i];if(!h)return;const Q=new Set(h.q);
  $('modalBody').innerHTML=`<h2>Fase ${+i+1}: ${esc(PH_N[h.f]||h.f)}</h2><p class="small">Clasificación final. Pasaron ${h.q.length}.</p>
  <div class="lvlist">${h.rank.map((id,k)=>`<div class="trow"><span style="width:28px" class="small">${k+1}.</span><div style="flex:1;min-width:0">${tag(id)}</div>${Q.has(id)?'<span class="st live">Pasa</span>':''}</div>`).join('')}</div>
  <div class="row" style="margin-top:12px"><button data-click="closeModal()">Cerrar</button></div>`;
  $('modal').classList.add('on');
}
function phasesCard(){
  const M=S.multi;if(!M||!(S.teams||[]).length)return '';
  const done=phaseDone(),cur=M.plan[M.ph],nx=M.plan[M.ph+1];
  return `<div class="card keepro phcard" id="tt-fasesv"><h2>Fases del torneo</h2><div class="phline">${M.plan.map((p,i)=>`<div class="phs ${i<M.ph?'ok':i==M.ph?'on':''}"><span class="stepn">${i+1}</span><div><b>${esc(PH_N[p.f])}</b><span class="small">${i==M.plan.length-1?'Final':'pasan '+(+p.pass||2)}</span></div>${i<M.ph?`<button class="sec sm" data-click="phaseShow(${i})">Ver</button>`:''}</div>`).join('')}</div>
  ${multiLast()?'':done?`<button class="noro" style="margin-top:12px" data-click="nextPhase()">Pasar a la fase ${M.ph+2}: ${esc(PH_N[nx.f])} (pasan ${Math.min(+cur.pass||2,rankPhase().length)}) →</button>`:`<p class="small" style="margin:10px 0 0">Cuando termine esta fase, pasan los ${+cur.pass||2} mejores a la fase ${M.ph+2} (${esc(PH_N[nx.f])}).</p>`}</div>`;
}


/* ===== Anuncio propio de JAVI AI (mientras no haya AdSense) ===== */
const HOUSE=[{t:'¿Organizas torneos o tienes un club?',s:'Te hacemos tu propia app, con tu marca.'},{t:'Automatiza tu negocio con IA',s:'Menos tareas repetitivas y más clientes.'},{t:'Webs y apps que trabajan por ti',s:'Diseño a medida y asistentes de IA las 24 horas.'}];
const HOUSE_URL='https://wa.me/34670495859?text='+encodeURIComponent('Hola Javi, vengo de TORNEAZO y me interesa lo que hace JAVI AI.');
let houseI=0,houseT=null;
function houseAd(ad){
  if(ad.dataset.house)return;ad.dataset.house='1';
  const logo=(document.querySelector('.brand img')||{}).src||'';
  ad.innerHTML=`<div class="adh"><img class="adlogo" src="${logo}" alt="JAVI AI"><div class="adtx"><span class="adk">Publicidad · JAVI AI</span><b id="ad-t">${esc(HOUSE[0].t)}</b><span id="ad-s">${esc(HOUSE[0].s)}</span></div>
  <a class="adcta" href="${HOUSE_URL}" target="_blank" rel="noopener noreferrer">Hablemos</a>${RO||DIR?'':'<span class="adx" role="button" tabindex="0" data-click="paywall(\'Quita los anuncios con Premium.\')">Quitar anuncios</span>'}</div>`;
  const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  clearInterval(houseT);
  houseT=setInterval(()=>{const t=$('ad-t'),s=$('ad-s'),box=document.querySelector('.adtx');if(!t||!s)return;houseI=(houseI+1)%HOUSE.length;
    const put=()=>{t.textContent=HOUSE[houseI].t;s.textContent=HOUSE[houseI].s};
    if(still||!box)return put();box.classList.add('out');setTimeout(()=>{put();box.classList.remove('out')},350)},9000);
}


/* ===== Código QR del torneo ===== */
let qrLoad=null;
function loadQR(){
  if(window.qrcode)return Promise.resolve();
  if(!qrLoad)qrLoad=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='qrcode.js';s.onload=ok;s.onerror=()=>{qrLoad=null;ko()};document.head.appendChild(s)});
  return qrLoad;
}
function qrCanvas(url,title){
  const q=qrcode(0,'M');q.addData(url);q.make();
  const n=q.getModuleCount(),W=1080,H=1350,pad=120,cell=Math.floor((W-pad*2)/n),sz=cell*n,ox=(W-sz)/2,oy=230;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#070807';x.fillRect(0,0,W,H);x.fillStyle='#9BEA1C';x.fillRect(0,0,W,12);
  x.textAlign='center';x.fillStyle='#9BEA1C';x.font='italic 800 52px "Exo 2",Inter,sans-serif';x.fillText('TORNEAZO',W/2,110);
  x.fillStyle='#F2F5EF';x.font='600 40px Inter,sans-serif';let t=String(title||'');while(x.measureText(t).width>W-120&&t.length>1)t=t.slice(0,-1);x.fillText(t,W/2,180);
  x.fillStyle='#ffffff';const r=28;x.beginPath();x.roundRect?x.roundRect(ox-40,oy-40,sz+80,sz+80,r):x.rect(ox-40,oy-40,sz+80,sz+80);x.fill();
  x.fillStyle='#070807';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))x.fillRect(ox+j*cell,oy+i*cell,cell,cell);
  x.fillStyle='#F2F5EF';x.font='italic 800 46px "Exo 2",Inter,sans-serif';x.fillText('Escanea y sigue el torneo',W/2,oy+sz+130);
  x.fillStyle='#9AA595';x.font='500 30px Inter,sans-serif';x.fillText('Clasificación, partidos e inscripciones en directo',W/2,oy+sz+185);
  x.fillStyle='#9AA595';x.font='500 26px Inter,sans-serif';x.fillText('by JAVI AI',W/2,H-50);
  return c;
}
async function qrOpen(){
  if(!S.pub||!S.pub.code)return;
  try{await loadQR()}catch(e){return notice('No se pudo cargar el código QR. Revisa la conexión.')}
  const url=pubUrl(S.pub.code),c=qrCanvas(url,S.name);
  $('modalBody').innerHTML=`<h2>Código QR del torneo</h2><p class="small">Imprímelo o ponlo en una pantalla: al escanearlo se abre la página del torneo, donde se ve todo en directo y se apuntan los jugadores.</p>
  <img class="qrimg" src="${c.toDataURL('image/png')}" alt="Código QR de ${esc(S.name)}">
  <div class="row" style="margin-top:12px"><button data-click="qrDownload()">Descargar imagen</button><button class="sec" data-click="closeModal()">Cerrar</button></div>`;
  $('modal').classList.add('on');
}
function qrDownload(){
  if(!window.qrcode||!S.pub)return;
  qrCanvas(pubUrl(S.pub.code),S.name).toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='qr-'+(String(S.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'torneo')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},'image/png');
}

/* ===== Perfil y ranking de jugadores (todos tus torneos) ===== */
let PLY=null,plyQ='';
function withS(d,fn){const keep=S;try{S=Object.assign(def(),d);return fn()}catch(e){return null}finally{S=keep}}
function tourStats(d,tname,when){
  return withS(d,()=>{
    const T=S.teams||[];if(!T.length)return null;
    const st={};T.forEach(t=>st[t.id]={pj:0,g:0,e:0,p:0,gf:0,gc:0});
    const ms=[].concat(S.matches||[],S.liga?S.liga.matches:[],...(S.ko||[]).map(r=>r.filter(m=>!m.bye)),S.ko&&S.third&&S.k3?[S.k3]:[],S.de?S.de.m.filter(deReal):[],...((S.multi&&S.multi.hist)||[]).map(h=>(h.snap&&h.snap.matches)||[]));
    ms.forEach(m=>{if(m.a==null||m.b==null||m.a===-1||m.b===-1||m.sa==null||m.sb==null||!st[m.a]||!st[m.b])return;
      const A=st[m.a],B=st[m.b];A.pj++;B.pj++;A.gf+=m.sa;A.gc+=m.sb;B.gf+=m.sb;B.gc+=m.sa;
      let w=m.sa>m.sb?'a':m.sb>m.sa?'b':null;if(!w&&m.pa!=null&&m.pb!=null&&m.pa!==m.pb)w=m.pa>m.pb?'a':'b';
      if(w=='a'){A.g++;B.p++}else if(w=='b'){B.g++;A.p++}else{A.e++;B.e++}});
    const done=tournamentDone(),p1=done?placeIds(1).ids:[],p2=done?placeIds(2).ids:[];
    return T.map(t=>({name:String(t.name||'').trim(),tn:tname,when,done,pos:p1.includes(t.id)?1:p2.includes(t.id)?2:0,...st[t.id]})).filter(x=>x.name);
  });
}
/* Puntos ELO entre torneos: todos empiezan con 1000; ganar a alguien con más puntos da más. */
function tourMatchesN(d){
  return withS(d,()=>{const T=S.teams||[];if(!T.length)return [];
    const ms=[].concat(...((S.multi&&S.multi.hist)||[]).map(h=>(h.snap&&h.snap.matches)||[]),S.matches||[],S.liga?S.liga.matches:[],...(S.ko||[]).map(r=>r.filter(m=>!m.bye)),S.ko&&S.third&&S.k3?[S.k3]:[],S.de?S.de.m.filter(deReal):[]);
    const nm=id=>{const t=T.find(x=>x.id===id)||T[id];return t?String(t.name||'').trim().toLowerCase():''};
    return ms.filter(m=>m&&m.a!=null&&m.b!=null&&m.a!==-1&&m.b!==-1&&m.sa!=null&&m.sb!=null).map(m=>{let r=m.sa>m.sb?1:m.sb>m.sa?0:.5;if(r===.5&&m.pa!=null&&m.pb!=null&&m.pa!==m.pb)r=m.pa>m.pb?1:0;return {a:nm(m.a),b:nm(m.b),r}}).filter(x=>x.a&&x.b&&x.a!==x.b)});
}
function eloCalc(list){
  const E={},K=32;
  list.slice().reverse().forEach(t=>(tourMatchesN(t.d)||[]).forEach(x=>{const ra=E[x.a]??1000,rb=E[x.b]??1000,ea=1/(1+Math.pow(10,(rb-ra)/400));E[x.a]=ra+K*(x.r-ea);E[x.b]=rb+K*((1-x.r)-(1-ea))}));
  Object.keys(E).forEach(k=>E[k]=Math.round(E[k]));return E;
}
let plySort='tit';
function setPlySort(v){plySort=v=='elo'?'elo':'tit';PLY.sort(plyCmp);playersRender()}
const plyCmp=(a,b)=>plySort=='elo'?(b.elo-a.elo||b.tit-a.tit||a.name.localeCompare(b.name)):(b.tit-a.tit||b.g-a.g||(b.pj?b.g/b.pj:0)-(a.pj?a.g/a.pj:0)||a.name.localeCompare(b.name));
async function playersOpen(){
  $('modalBody').innerHTML='<h2>Jugadores</h2><p class="small">Cargando tus torneos…</p>';$('modal').classList.add('on');
  let list=[];
  if(sb&&user){await flushT();const r=await sb.from('tournaments').select('id,name,data,updated_at').order('updated_at',{ascending:false});list=(r.data||[]).map(x=>({d:x.data,n:x.name,w:String(x.updated_at).slice(0,10)}))}
  else list=[{d:JSON.parse(JSON.stringify(S)),n:S.name,w:''}];
  const by={};
  list.forEach(t=>(tourStats(t.d,t.n,t.w)||[]).forEach(r=>{const k=r.name.toLowerCase();const P=by[k]||(by[k]={name:r.name,t:0,pj:0,g:0,e:0,p:0,gf:0,gc:0,tit:0,sub:0,hist:[]});
    P.t++;P.pj+=r.pj;P.g+=r.g;P.e+=r.e;P.p+=r.p;P.gf+=r.gf;P.gc+=r.gc;if(r.pos==1)P.tit++;if(r.pos==2)P.sub++;P.hist.push(r)}));
  let E={};try{E=eloCalc(list)}catch(e){}
  Object.values(by).forEach(p=>p.elo=E[p.name.toLowerCase()]??1000);
  PLY=Object.values(by).sort(plyCmp);plyQ='';
  playersRender();
}
function playersFilter(v){plyQ=String(v||'').toLowerCase();const L=document.getElementById('ply-list');if(L)L.innerHTML=playersRows()}
function playersRows(){
  const L=PLY.map((p,i)=>[p,i]).filter(([p])=>!plyQ||p.name.toLowerCase().includes(plyQ)).slice(0,100);
  return L.length?L.map(([p,i],k)=>`<div class="trow plyrow" role="button" tabindex="0" data-click="playerShow(${i})"><span class="small" style="width:26px">${i+1}.</span><div style="flex:1;min-width:0"><b>${esc(p.name)}</b><div class="small">${p.t} torneo${p.t==1?'':'s'} · ${p.g}V ${p.e}E ${p.p}D</div></div>${plySort=='elo'?`<b class="elo">${p.elo}</b>`:''}${p.tit?`<span class="st live">${p.tit} título${p.tit==1?'':'s'}</span>`:''}</div>`).join(''):'<p class="small">No hay jugadores con ese nombre.</p>';
}
function playersRender(){
  if(!PLY)return;
  $('modalBody').innerHTML=`<h2>Jugadores</h2><p class="small">${user?'Ranking con todos tus torneos: títulos primero, luego victorias.':'Entra en tu cuenta para juntar los datos de todos tus torneos. Ahora ves solo este.'} Se junta por nombre, así que escríbelo siempre igual.</p>
  ${PLY.length?`<div class="chips" style="margin-bottom:8px"><div class="chip ${plySort=='tit'?'on':''}" data-click="setPlySort('tit')">Por títulos</div><div class="chip ${plySort=='elo'?'on':''}" data-click="setPlySort('elo')">Por puntos (ELO)</div></div>${plySort=='elo'?'<p class="small">Todos empiezan con 1000 puntos. Ganar a alguien con más puntos suma más, y perder con alguien con menos resta más.</p>':''}<input type="search" aria-label="Buscar jugador" placeholder="Buscar jugador" data-input="playersFilter(this.value)" value="${esc(plyQ)}"><div class="lvlist" id="ply-list" style="margin-top:8px">${playersRows()}</div>`:'<p>Aún no hay partidos jugados.</p>'}
  <div class="row" style="margin-top:12px"><button class="sec" data-click="closeModal()">Cerrar</button></div>`;
}
function playerShow(i){
  const p=PLY&&PLY[+i];if(!p)return;const pc=p.pj?Math.round(p.g*100/p.pj):0;
  const tile=(v,l)=>`<div class="stile"><b>${v}</b><span>${l}</span></div>`;
  $('modalBody').innerHTML=`<h2>${esc(p.name)}</h2>
  <div class="stiles">${tile(p.elo,'puntos ELO')}${tile(p.t,'torneos')}${tile(p.tit,'títulos')}${tile(p.sub,'subcampeón')}${tile(p.pj,'partidos')}${tile(pc+'%','victorias')}${tile(p.gf+'-'+p.gc,'a favor y en contra')}</div>
  <h3 style="margin:16px 0 6px">Historial</h3><div class="lvlist">${p.hist.map(h=>`<div class="trow"><div style="flex:1;min-width:0"><b>${esc(h.tn)}</b><div class="small">${h.when?esc(fmtDate(h.when))+' · ':''}${h.pj} partidos · ${h.g}V ${h.e}E ${h.p}D</div></div>${h.pos==1?'<span class="st live">Campeón</span>':h.pos==2?'<span class="st">Subcampeón</span>':h.done?'':'<span class="small">En juego</span>'}</div>`).join('')}</div>
  <div class="row" style="margin-top:12px"><button data-click="playersRender()">Volver</button><button class="sec" data-click="closeModal()">Cerrar</button></div>`;
}


/* ===== Esquema del sorteo: quién juega contra quién ===== */
function croquis(){
  const M=S.matches||[];if(!M.length||M.some(m=>m.j==null))return '';
  const cross=M.some(m=>m.g!==m.h),blocks=cross?[{t:'Partidos entre grupos',ms:M,ids:null}]:S.groupsList.map((ids,gi)=>({t:(S.groupsList.length>1?'Grupo '+gl(gi):'Todos contra todos'),ms:M.filter(m=>m.g==gi),ids}));
  const short=(t,m)=>{const s=fmtWhen(t);return s?`<span class="cqt">${esc(s)}</span>`:m&&m.o?`<span class="cqt">Turno ${+m.o}</span>`:''};
  const ts=M.filter(m=>okDT(m.t)).map(m=>m.t).sort(),dur=calDef().dur;
  let fin='';if(ts.length){const l=ts[ts.length-1],d=new Date(l.replace('T',' ')+':00');d.setMinutes(d.getMinutes()+dur);fin=`<div class="cqfin"><span>Primer partido <b>${esc(fmtWhen(ts[0]))}</b></span><span>Termina hacia <b>${esc(fmtWhen(fmtLocal(d)))}</b></span></div>`}
  return `<div class="card" id="tt-croquis"><h2>Quién juega contra quién</h2><p class="small">Así queda el sorteo, jornada a jornada. En cada jornada cada uno juega una vez${S.cal&&S.cal.auto?' y ya tiene hora asignada':''}.</p>${fin}
  <div class="cqwrap">${blocks.map(b=>{const js=[...new Set(b.ms.map(m=>m.j))].sort((x,y)=>x-y);
    return `<div class="cqb"><h3>${esc(b.t)}</h3>${js.map(j=>{const L=b.ms.filter(m=>m.j==j),inJ=new Set(L.flatMap(m=>[m.a,m.b])),rest=(b.ids||[]).filter(id=>!inJ.has(id));
      return `<div class="cqj"><b>J${j+1}</b><div class="cqm">${L.map(m=>`<span class="cqp">${tag(m.a)}<i>vs</i>${tag(m.b)}${short(m.t,m)}</span>`).join('')}${rest.length?`<span class="small">Descansa: ${rest.map(id=>esc(tnm(id))).join(', ')}</span>`:''}</div></div>`}).join('')}</div>`}).join('')}</div></div>`;
}

/* ===== Horario automático del torneo ===== */
const DOW=['D','L','M','X','J','V','S'];
function calDef(){return Object.assign({hora:true,auto:false,mode:S.cal&&!S.cal.mode?'dias':'hoy',date:fmtLocal(new Date()).slice(0,10),time:'10:00',until:'22:00',courts:1,dur:30,gap:10,days:[0,1,2,3,4,5,6]},S.cal||{})}
function setCal(k,v){
  const c=calDef();
  if(k=='auto')c.auto=!!v;
  else if(k=='mode'&&(v=='hoy'||v=='dias'))c.mode=v;
  else if(k=='plan'){if(v=='no')c.auto=false;else if(v=='hoy'||v=='dias'){c.auto=true;c.mode=v}}
  else if(k=='hora')c.hora=!!v;
  else if(k=='date'&&/^\d{4}-\d{2}-\d{2}$/.test(v))c.date=v;
  else if((k=='time'||k=='until')&&/^\d{2}:\d{2}$/.test(v))c[k]=v;
  else if(k=='courts')c.courts=Math.max(1,Math.min(16,+v||1));
  else if(k=='dur')c.dur=Math.max(5,Math.min(240,+v||30));
  else if(k=='gap')c.gap=Math.max(0,Math.min(120,+v||0));
  S.cal=c;save();render();
}
function setCalDay(d){const c=calDef();d=+d;const s=new Set(c.days);if(s.has(d)){if(s.size>1)s.delete(d)}else s.add(d);c.days=[...s].sort();S.cal=c;save();render()}
const nowSlot=()=>{const d=new Date(Date.now()+5*60000);d.setSeconds(0,0);d.setMinutes(Math.ceil(d.getMinutes()/5)*5);return fmtLocal(d)};
const calOpts=all=>{const c=calDef();if(c.mode=='hoy'){const t=nowSlot();return {date:t.slice(0,10),time:t.slice(11),until:'23:59',courts:c.courts,dur:c.dur,rest:c.gap,gap:c.gap,days:null,all}}
  return {date:c.date,time:c.time,until:c.until,courts:c.courts,dur:c.dur,rest:c.gap,gap:c.gap,days:c.days,all}};
function calCheck(){const c=calDef();if(c.mode=='hoy')return '';if(c.until<=c.time)return 'La hora de fin debe ser posterior a la de inicio.';const mins=(+c.until.slice(0,2))*60+(+c.until.slice(3))-((+c.time.slice(0,2))*60+(+c.time.slice(3)));if(c.dur>mins)return 'Un partido no cabe en el horario de un día.';return ''}
function autoMaybe(all){if(!S.cal||!S.cal.auto||calCheck())return;const c=calDef();if(c.mode=='hoy'&&!c.hora)return orderSchedule(!!all);autoSchedule(calOpts(!!all));S.tz=S.tz||tzName()}
// Solo orden de juego: turnos numerados; nadie repite turno y, si se puede, nadie juega dos turnos seguidos.
function orderSchedule(all){
  const L=allMatches();if(all)L.forEach(x=>{delete x.m.o;delete x.m.t;delete x.m.c});
  const base=Math.max(0,...L.map(x=>+x.m.o||0)),C=calDef().courts;
  const keep=L.map(x=>[x,x.m.t,x.m.c]);L.filter(x=>!x.m.o).forEach(x=>{delete x.m.t;delete x.m.c});
  autoSchedule({date:'2000-01-03',time:'00:00',until:'23:59',courts:C,dur:10,gap:0,rest:10,days:null,all:false});
  const fresh=L.filter(x=>!x.m.o&&okDT(x.m.t)),slots=[...new Set(fresh.map(x=>x.m.t))].sort();
  fresh.forEach(x=>{x.m.o=base+slots.indexOf(x.m.t)+1;if(C>1&&x.m.c)x.m.c=x.m.c.replace('Campo','Consola');delete x.m.t;if(C<=1)delete x.m.c});
}
function horarioCard(){
  const c=calDef(),err=c.auto?calCheck():'';
  const sel=(id,k,arr,v,suf)=>`<select id="${id}" data-change="setCal('${k}',this.value)">${arr.map(n=>`<option value="${n}" ${+v==n?'selected':''}>${n}${suf||''}</option>`).join('')}</select>`;
  return `<div class="card" id="tt-horario"><h2>Horario de los partidos</h2>
  <p class="small">Al hacer el sorteo, los partidos se ordenan solos: nadie juega dos a la vez y hay descanso entre partido y partido. Las horas se pueden cambiar después en Partidos → Calendario.</p>
  <label>Cuándo se juega</label><div class="chips"><div class="chip ${c.auto&&c.mode=='hoy'?'on':''}" data-click="setCal('plan','hoy')">Torneo de hoy</div><div class="chip ${c.auto&&c.mode=='dias'?'on':''}" data-click="setCal('plan','dias')">Elegir días y horas</div><div class="chip ${!c.auto?'on':''}" data-click="setCal('plan','no')">Sin horario</div></div>
  ${c.auto?`
  ${c.mode=='hoy'?`<div class="chips" style="margin-top:8px"><div class="chip ${c.hora?'on':''}" data-click="setCal('hora',true)">Con hora de cada partido</div><div class="chip ${!c.hora?'on':''}" data-click="setCal('hora',false)">Solo el orden de juego</div></div>
  <p class="small">${c.hora?'El primer partido empieza unos minutos después de hacer el sorteo y el resto van seguidos, con su descanso.':'Sin horas: los partidos se numeran por turnos (Turno 1, 2, 3…) y se juegan uno detrás de otro, intentando que nadie juegue dos turnos seguidos. Ideal con una sola consola.'}</p>`:`<div class="row"><div><label for="hc-d">Primer día</label><input id="hc-d" type="date" value="${esc(c.date)}" data-change="setCal('date',this.value)"></div>
  <div><label for="hc-h">Empieza a las</label><input id="hc-h" type="time" value="${esc(c.time)}" data-change="setCal('time',this.value)"></div></div>
  <div class="row"><div><label for="hc-u">Termina a las</label><input id="hc-u" type="time" value="${esc(c.until)}" data-change="setCal('until',this.value)"></div><div></div></div>`}
  <div class="row"><div><label for="hc-c">Campos, pistas o consolas a la vez</label>${sel('hc-c','courts',[1,2,3,4,5,6,8,10,12],c.courts)}</div><div></div></div>
  ${c.mode=='hoy'&&!c.hora?'':`<div class="row"><div><label for="hc-m">Duración de cada partido</label>${sel('hc-m','dur',[10,15,20,25,30,40,45,50,60,70,80,90,120],c.dur,' min')}</div>
  <div><label for="hc-g">Descanso entre partidos</label>${sel('hc-g','gap',[0,5,10,15,20,30],c.gap,' min')}</div></div>`}
  ${c.mode=='hoy'?'':`<label>Días en que se juega</label><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<div class="chip ${c.days.includes(d)?'on':''}" role="checkbox" aria-checked="${c.days.includes(d)}" aria-label="${['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][d]}" data-click="setCalDay(${d})">${DOW[d]}</div>`).join('')}</div>`}
  ${err?`<p class="small bad">${esc(err)}</p>`:(c.mode=='hoy'?'':`<p class="small">Si no caben en un día, siguen el siguiente día de juego a la misma hora.</p>`)}`:''}</div>`;
}


/* ===== Nivel junto a cada jugador ===== */
function lvQuick(){
  const ps=allP();if(!ps.length)return '';const L=lvList();
  return `<details class="lvq" ${S.balance||ps.some(p=>p.lv)?'open':''}><summary>Nivel de cada jugador <span class="small">(opcional · ${ps.filter(p=>p.lv).length} de ${ps.length})</span></summary>
  <div class="lvqlist">${ps.map((p,i)=>`<div class="lvqrow"><span class="lvqn">${esc(p.n)}</span>${lvBadge(p.lv)}<select class="mini" aria-label="Nivel de ${esc(p.n)}" data-change="setLvl(${i},this.value)"><option value="0">Sin nivel</option>${L.map((x,k)=>`<option value="${k+1}" ${Math.round(p.lv)==k+1?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`).join('')}</div>
  <p class="small" style="margin:6px 0 0">Elige «Equilibrado por nivel» en Sorteo para que los grupos queden parejos.</p></details>`;
}
function refreshLvq(){const b=$('tt-lvq');if(b)b.innerHTML=lvQuick()}
function setLvl(i,v){const p=allP()[+i];if(!p)return;S.lvl=S.lvl||{};const k=p.n.toLowerCase();if(+v>0)S.lvl[k]=+v;else delete S.lvl[k];save();render()}


/* ===== Varios organizadores ===== */
let curRev=null,curBase=null,curOwn=true,curEdit=null,pushing=false,orgList=[],orgAt=0,orgBusy=false;
const sigT=x=>JSON.stringify([x&&x.drawn,(x&&x.teams||[]).length,(x&&x.matches||[]).length,x&&x.ko?x.ko.length:0,x&&x.de?x.de.m.length:0,x&&x.liga?x.liga.matches.length:0,x&&x.multi?x.multi.ph:0,x&&x.format]);
// Fusión a tres bandas: lo que cambió cada uno respecto a la última versión común. Si uno rehízo el sorteo, gana ese.
function merge3(base,local,remote){
  if(sigT(local)!==sigT(remote))return sigT(local)===sigT(base)?remote:local;
  const J=JSON.stringify,go=(b,l,r)=>{
    if(J(l)===J(r))return l;if(J(l)===J(b))return r;if(J(r)===J(b))return l;
    if(Array.isArray(l)&&Array.isArray(r)){if(l.length!==r.length)return Array.isArray(b)&&r.length!==b.length&&l.length===b.length?r:l;return l.map((x,i)=>go(Array.isArray(b)?b[i]:undefined,x,r[i]))}
    if(l&&r&&typeof l=='object'&&typeof r=='object'){const o={};new Set([...Object.keys(l),...Object.keys(r)]).forEach(k=>{const v=go(b&&typeof b=='object'?b[k]:undefined,l[k],r[k]);if(v!==undefined)o[k]=v});return o}
    return l};
  return go(base,local,remote);
}
function applyRemote(d){const keep={premium:S.premium,step:S.step};S=Object.assign(def(),d,keep);try{localStorage.setItem('torneazo',JSON.stringify(S))}catch(e){}}
async function syncShared(){
  if(!sb||!user||RO||DIR||!curId||pushing||saveT||document.hidden)return;
  if(curOwn&&!orgList.length)return;
  const r=await sb.from('tournaments').select('updated_at').eq('id',curId).maybeSingle();
  if(!r.data||r.data.updated_at===curRev||pushing||saveT)return;
  const t=await sb.from('tournaments').select('data,updated_at').eq('id',curId).maybeSingle();if(!t.data)return;
  const local=Object.assign({},S);delete local.premium;
  applyRemote(merge3(JSON.parse(curBase||'{}'),local,t.data.data));curRev=t.data.updated_at;curBase=JSON.stringify(t.data.data);
  const a=document.activeElement;if(!(a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render();
}
setInterval(()=>{syncShared().catch(()=>{})},15000);
async function orgLoad(force){
  if(!sb||!user||!curId||orgBusy||(!force&&Date.now()-orgAt<30000))return;orgBusy=true;
  try{const r=await sb.from('tournament_editors').select('user_id,name,created_at').eq('tournament_id',curId).order('created_at');orgAt=Date.now();
    if(!r.error){const n=JSON.stringify(r.data||[]);if(n!==JSON.stringify(orgList)){orgList=r.data||[];if(!RO&&S.step==0)render()}}}catch(e){}finally{orgBusy=false}
}
const orgUrl=c=>location.origin+location.pathname+'?coorg='+c;
function orgCard(){
  if(!CFG.url)return '';
  if(!user)return `<div class="card" id="tt-orgs"><h2>Organizadores</h2><p class="small">Invita a otra persona para que apunte resultados contigo desde su móvil. Necesitas una cuenta gratis.</p><div class="row"><button data-click="askAccount('coorg')">Crear cuenta o entrar</button></div></div>`;
  if(!curId)return `<div class="card" id="tt-orgs"><h2>Organizadores</h2><p class="small">Escribe los participantes para guardar el torneo y podrás invitar a otros organizadores.</p></div>`;
  if(!curOwn)return `<div class="card" id="tt-orgs"><h2>Organizadores</h2><p class="small">Organizas este torneo junto a su creador: puedes apuntar resultados, horarios y todo lo demás. El enlace público y la invitación los gestiona el creador.</p><div class="row"><button class="sec" data-click="orgLeave()">Dejar de organizar</button></div></div>`;
  return `<div class="card" id="tt-orgs"><h2>Organizadores</h2><p class="small">Invita hasta 5 personas para que apunten resultados contigo desde su móvil. Necesitan una cuenta de TORNEAZO (gratis). Los cambios de todos se juntan solos.</p>
  ${curEdit?`<label for="org-u">Enlace de invitación</label><input id="org-u" readonly value="${esc(orgUrl(curEdit))}" data-focus="selectEl(this)">
  <div class="row" style="margin-top:6px"><button data-click="orgCopy()">Copiar enlace</button><button class="sec" data-click="orgUnlink()">Desactivar enlace</button></div>`:`<div class="row"><button data-click="orgInvite()">Crear enlace de invitación</button></div>`}
  ${orgList.length?`<label>Co-organizadores</label>${orgList.map(o=>`<div class="trow"><div style="flex:1;min-width:0">${esc(o.name||'Organizador')}</div><button class="sec sm" data-click="orgRemove('${esc(o.user_id)}')">Quitar</button></div>`).join('')}`:''}</div>`;
}
async function orgInvite(){
  if(!curOwn)return;await flushT();if(!curId)return notice('Guarda primero el torneo.');
  const a=new Uint8Array(20);crypto.getRandomValues(a);const code=Array.from(a,x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');
  const r=await sb.from('tournaments').update({edit_code:code}).eq('id',curId).select('updated_at').maybeSingle();
  if(r.error||!r.data)return notice('No se pudo crear la invitación. Inténtalo de nuevo.');
  curEdit=code;curRev=r.data.updated_at;render();
}
async function orgUnlink(){
  if(!curOwn||!curId)return;const r=await sb.from('tournaments').update({edit_code:null}).eq('id',curId).select('updated_at').maybeSingle();
  if(r.data){curEdit=null;curRev=r.data.updated_at}render();
}
function orgCopy(){const u=orgUrl(curEdit);(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>notice('Enlace copiado. Envíaselo solo a quien vaya a organizar contigo.'),()=>{const i=$('org-u');if(i){i.focus();i.select()}})}
async function orgRemove(uid){if(!okUuid(uid)||!curOwn)return;await sb.from('tournament_editors').delete().eq('tournament_id',curId).eq('user_id',uid);await orgLoad(true);render()}
async function orgLeave(){if(curOwn||!curId)return;await tLeave(curId)}
async function tLeave(id){
  if(!okUuid(id)||!user)return;await sb.from('tournament_editors').delete().eq('tournament_id',id).eq('user_id',user.id);await listT();
  if(id==curId){clearTimeout(saveT);saveT=null;curId=null;curOwn=true;const n=myT.find(x=>x.own)||myT[0];if(n)await loadT(n.id);else{const p=S.premium;S=def();S.premium=p;HOME=true}}
  closeModal();render();
}
const COORG=(()=>{try{const c=new URLSearchParams(location.search).get('coorg')||'';return /^[a-z0-9]{16,24}$/.test(c)?c:''}catch(e){return ''}})();
async function coorgJoin(){
  const code=COORG||lsGet('torneazo_coorg');if(!code||!sb)return;
  if(!user){lsSet('torneazo_coorg',code);authMode='login';$('modal').classList.add('on');authForm('Entra o crea tu cuenta para organizar este torneo.');return}
  try{localStorage.removeItem('torneazo_coorg')}catch(e){}
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  await flushT();
  const r=await sb.rpc('unirse_coorganizador',{p_code:code}),d=r.data||{};
  if(r.error||!d.ok)return notice(d.error=='lleno'?'Este torneo ya tiene 5 co-organizadores.':'La invitación no es válida o el creador la ha desactivado.');
  await listT();await loadT(d.id);HOME=false;S.step=Math.max(0,S.step||0);render();
  notice(d.dueno?'Este torneo ya es tuyo.':`Ya organizas «${d.name}». Puedes apuntar resultados desde aquí y los cambios se juntan con los del resto.`);
}


/* ===== Avisos al móvil (push) ===== */
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const b64uBytes=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o};
function avisosCard(){
  if(!RO||!CFG.vapid||!(S.teams||[]).length)return '';
  const mine=lsGet('torneazo_av_'+ROCODE),T=S.teams,me=mine!=null&&T[+mine]?T[+mine]:null;
  let body;
  if(me)body=`<p>Avisos activados para <b>${esc(me.name)}</b>. Te avisaremos cuando te toque jugar${(S.matches||[]).some(m=>m.t)?' y 15 minutos antes de cada partido':''}.</p><div class="row"><button class="sec" data-click="avisosOff()">Desactivar avisos</button></div>`;
  else if(!pushOk()&&isIOS()&&!isStandalone())body=`<p class="small">En iPhone los avisos funcionan desde la app: toca <b>Compartir</b> (el cuadrado con la flecha) y luego <b>Añadir a pantalla de inicio</b>. Abre TORNEAZO desde el nuevo icono: se abrirá este torneo y aquí podrás activar los avisos.</p>`;
  else if(!pushOk())body='<p class="small">Este navegador no admite avisos. Prueba con Chrome, Edge, Firefox o Safari actualizados.</p>';
  else body=`<p class="small">Elige quién eres y te avisaremos en el móvil cuando te toque jugar, aunque tengas la app cerrada.</p>
  <label for="av-t">Soy</label><select id="av-t">${T.map((t,i)=>`<option value="${i}">${esc(t.name)}</option>`).join('')}</select>
  <div class="err" id="av-m" role="alert"></div><div class="row" style="margin-top:8px"><button data-click="avisosOn()">Activar avisos</button></div>`;
  return `<div class="card regform" id="tt-avisos"><h2>Avisos en tu móvil</h2>${body}</div>`;
}
async function avisosOn(){
  const m=$('av-m'),team=+(($('av-t')||{}).value||0);
  try{
    if(!pushOk())throw new Error('nosoporta');
    const perm=await Notification.requestPermission();
    if(perm!=='granted'){if(m)m.textContent='Has bloqueado los avisos. Actívalos en los ajustes del navegador para esta web.';return}
    const reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uBytes(CFG.vapid)});
    const j=sub.toJSON(),r=await sb.rpc('avisos_alta',{p_code:ROCODE,p_team:team,p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth}),d=r.data||{};
    if(r.error||!d.ok)throw new Error(d.error||'rpc');
    lsSet('torneazo_av_'+ROCODE,String(team));render();
    try{reg.showNotification('Avisos activados',{body:'Te avisaremos cuando te toque jugar.',icon:'icon-192.png'})}catch(e){}
  }catch(e){if(m)m.textContent='No se pudieron activar los avisos. Inténtalo de nuevo.'}
}
async function avisosOff(){
  try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await sb.rpc('avisos_baja',{p_code:ROCODE,p_endpoint:sub.endpoint})}catch(e){}
  try{localStorage.removeItem('torneazo_av_'+ROCODE)}catch(e){}render();
}
// Organizador: cuando cambia el turno actual, pide a la función que avise a los jugadores.
let lastTurnKey=null;
async function notifyTurn(){
  if(!sb||!user||!curId||!S.pub||!S.pub.code||!CFG.vapid)return;
  const L=allMatches().filter(x=>x.m.o&&!played(x.m)&&x.m.a!=null&&x.m.b!=null&&x.m.a!==-1&&x.m.b!==-1);if(!L.length)return;
  const k=curId+':'+Math.min(...L.map(x=>x.m.o));if(k===lastTurnKey)return;lastTurnKey=k;
  try{const s=await sb.auth.getSession(),tok=s.data&&s.data.session&&s.data.session.access_token;if(!tok)return;
    await fetch(CFG.url+'/functions/v1/avisos',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+tok},body:JSON.stringify({mode:'turno',tid:curId})})}catch(e){lastTurnKey=null}
}


function openCode(){
  const v=String(($('oc-i')||{}).value||'').trim(),m=v.match(/[?&]t=([a-z0-9]{10,16})/i)||v.match(/^([a-z0-9]{10,16})$/i),c=m?m[1].toLowerCase():'';
  if(!c){const e=$('oc-m');if(e)e.textContent='No reconozco ese enlace. Pega el enlace completo del torneo o su código.';return}
  location.href=location.pathname+'?t='+c;
}


/* ===== Duplicar torneo ===== */
const DUP_KEYS=['game','preset','lvScheme','unit','rules','size','ent','format','groups','pairing','rivals','nextN','nextExtra','nextKind','koTop','swissRounds','swissCut','third','players','lvl','balance','manual','info','prizes','spons','cal','tz','selfRep','brand','streams','season','tnames','teamReg','porra'];
function dupData(src){
  const d=def(),J=x=>x==null?x:JSON.parse(JSON.stringify(x));
  DUP_KEYS.forEach(k=>{if(src[k]!==undefined)d[k]=J(src[k])});
  d.prizes=(d.prizes||[]).map(p=>{const q=Object.assign({},p);delete q.who;return q});
  if(src.multi)d.multi={plan:J(src.multi.plan),ph:0,hist:[]};
  if(src.reg)d.reg=Object.assign({},J(src.reg),{open:false});
  const base=String(src.name||'Torneo').replace(/\s*\(\d+\)$/,''),n=(String(src.name||'').match(/\((\d+)\)$/)||[0,1])[1];
  d.name=(base+' ('+(+n+1)+')').slice(0,80);d.absent=[];d.step=0;
  return d;
}
function dupT(){
  $('modalBody').innerHTML=`<h2>Duplicar torneo</h2><p>Se crea un torneo nuevo con la misma configuración: jugadores, niveles, formato, reglas, horario, premios, patrocinadores e información. Sin sorteo ni resultados.</p>
  ${user&&curId&&!S.premium&&myT.filter(t=>t.own).length>=1?'<p class="small">Con la versión gratuita solo se guarda 1 torneo: el nuevo sustituirá al actual. Con Premium se guardan los dos.</p>':!user?'<p class="small">El nuevo sustituirá al actual en este dispositivo. Con una cuenta Premium puedes guardar los dos.</p>':''}
  <div class="row"><button data-click="dupOk()">Duplicar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  $('modal').classList.add('on');
}
async function dupOk(){
  const src=JSON.parse(JSON.stringify(S)),p=S.premium,keepNew=user&&(S.premium||!curId||!curOwn);
  if(user){await flushT();if(keepNew||!curOwn){curId=null;curOwn=true;curRev=null;curBase=null;curEdit=null}}
  S=dupData(src);S.premium=p;HOME=false;
  try{localStorage.setItem('torneazo',JSON.stringify(S))}catch(e){}
  if(user)await cloudPush(true).catch(()=>{});if(user)await listT();
  closeModal();render();scrollTo(0,0);
  notice(`Listo: «${S.name}». Revisa los jugadores y haz el sorteo cuando quieras.`);
}

/* ===== Exportar a PDF (versión para imprimir) ===== */
async function exportPdf(){
  if(!S.premium)return paywall('Exportar a PDF es una función Premium.');
  let qr='';
  if(S.pub&&S.pub.code){try{await loadQR();const q=qrcode(0,'M');q.addData(pubUrl(S.pub.code));q.make();qr=q.createDataURL(4,2)}catch(e){}}
  const nm=id=>esc(tnm(id)),sc=m=>m.sa!=null&&m.sb!=null?`${+m.sa} - ${+m.sb}${m.pa!=null&&m.pb!=null?` (${+m.pa}-${+m.pb} pen.)`:''}`:'–',when=m=>okDT(m.t)?esc(fmtWhen(m.t))+(m.c?' · '+esc(m.c):''):m.o?'Turno '+(+m.o)+(m.c?' · '+esc(m.c):''):'';
  const i=inf(),e=estado(),fm=S.multi?'Por fases: '+S.multi.plan.map(p=>PH_N[p.f]).join(' → '):(FORMATS[S.format]||'');
  let h=`<header class="pp-h"><div><div class="pp-k">TORNEAZO · ${esc(S.game||'')}</div><h1>${esc(S.name)}</h1>
    <div class="pp-s">${esc(fm)} · ${(S.teams||[]).length||names().length} participantes · ${esc(e.t)}${i.start?' · '+esc(fmtDate(i.start))+(i.end&&i.end!==i.start?' – '+esc(fmtDate(i.end)):''):''}${i.org?' · Organiza '+esc(i.org):''}</div></div>
    ${qr?`<div class="pp-qr"><img src="${qr}" alt="QR"><span>Sigue el torneo en directo</span></div>`:''}</header>`;
  const champ=placeIds(1);if(champ.done&&champ.ids.length)h+=`<div class="pp-champ">Campeón: <b>${champ.ids.map(nm).join(', ')}</b></div>`;
  const tbl=(rows,bh)=>`<table><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th>${bh?'<th>BH</th>':''}<th>Pts</th></tr>${rows.map((r,k)=>`<tr><td>${k+1}</td><td class="l">${nm(r.id)}</td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.gf-r.gc}</td>${bh?`<td>${r.bh||0}</td>`:''}<td><b>${r.pts}</b></td></tr>`).join('')}</table>`;
  const mrow=m=>`<tr><td class="l">${nm(m.a)}</td><td class="c">${sc(m)}</td><td class="l">${nm(m.b)}</td><td class="w">${when(m)}</td></tr>`;
  const mt=ms=>`<table class="pp-m"><colgroup><col style="width:31%"><col style="width:12%"><col style="width:31%"><col style="width:26%"></colgroup>${ms.map(mrow).join('')}</table>`;
  if(S.format=='suizo'&&(S.matches||[]).length){h+=`<section><h2>Clasificación</h2>${tbl(swissRows(),true)}</section>`;
    const R=[...new Set(S.matches.map(m=>m.r))].sort((x,y)=>x-y);h+=`<section><h2>Partidos</h2>${R.map(r=>`<h3>Ronda ${r+1}</h3>`+mt(S.matches.filter(m=>m.r===r))).join('')}</section>`}
  else if((S.groupsList||[]).length&&(S.matches||[]).length){
    S.groupsList.forEach((ids,gi)=>{h+=`<section><h2>${S.groupsList.length>1?'Grupo '+gl(gi):'Clasificación'}</h2>${tbl(standings(gi))}`;
      const ms=S.matches.filter(m=>m.g==gi&&m.h==gi);
      if(ms.length){const js=[...new Set(ms.map(m=>m.j))].sort((x,y)=>(x??0)-(y??0));h+=js.map(j=>(j!=null?`<h3>Jornada ${j+1}</h3>`:'')+mt(ms.filter(m=>m.j===j))).join('')}
      h+='</section>'});
    const cross=S.matches.filter(m=>m.g!==m.h);if(cross.length)h+=`<section><h2>Partidos entre grupos</h2>${mt(cross)}</section>`;
  }
  if(S.liga){h+=`<section><h2>Nuevo grupo</h2>${tbl(calc(S.liga.ids,S.liga.matches))}${mt(S.liga.matches)}</section>`}
  if(S.ko){h+=`<section><h2>Fase final</h2>${S.ko.map((r,ri)=>`<h3>${roundName(ri,S.ko.length)}</h3>`+mt(r.filter(m=>!m.bye))).join('')}${S.third&&S.k3?'<h3>Tercer puesto</h3>'+mt([S.k3]):''}</section>`}
  if(S.de){const M=S.de.m,blk=ids=>mt(ids.map(i=>M[i]).filter(deReal));
    h+=`<section><h2>Doble eliminación</h2><h3>Cuadro de ganadores</h3>${S.de.wb.map(r=>blk(r)).join('')}<h3>Cuadro de perdedores</h3>${S.de.lb.map(r=>blk(r)).join('')}<h3>Gran final</h3>${blk([S.de.gf,S.de.gf2])}</section>`}
  const P=prz();if(P.length)h+=`<section><h2>Premios</h2><table class="pp-m">${P.map(p=>{const w=prizeWho(p);return `<tr><td class="l"><b>${esc(prizeTitle(p))}</b></td><td class="l">${esc(p.text||'')}</td><td class="l">${w.text?esc(w.text):(w.ids||[]).map(nm).join(', ')||'Pendiente'}</td></tr>`}).join('')}</table></section>`;
  if(i.rules)h+=`<section><h2>Reglas</h2><p style="white-space:pre-line">${esc(i.rules)}</p></section>`;
  h+=`<footer class="pp-f">Hecho con TORNEAZO · by JAVI AI · ${esc(fmtDate(fmtLocal(new Date()).slice(0,10)))}</footer>`;
  let el=$('printout');if(!el){el=document.createElement('div');el.id='printout';document.body.appendChild(el)}
  el.innerHTML=h;
  setTimeout(()=>{try{window.print()}catch(e){notice('Tu navegador no deja imprimir desde aquí. Prueba desde Chrome o Safari.')}},150);
}

/* ===== Resultados por WhatsApp (texto por jornada o ronda) ===== */
function waRounds(){
  const out=[],G=(S.groupsList||[]).length,push=(lab,ms)=>{ms=ms.filter(m=>m&&m.a!=null&&m.b!=null&&m.a!==-1&&m.b!==-1&&!m.bye);if(ms.length)out.push({lab,ms})};
  const M=S.matches||[];
  if(S.format=='suizo'){[...new Set(M.map(m=>+m.r||0))].sort((x,y)=>x-y).forEach(r=>push('Ronda '+(r+1),M.filter(m=>(+m.r||0)===r)))}
  else if(M.length){const js=[...new Set(M.map(m=>m.j))].sort((x,y)=>(x??0)-(y??0));
    js.forEach(j=>push(j!=null?'Jornada '+(j+1):G>1?'Fase de grupos':'Partidos',M.filter(m=>m.j===j)))}
  if(S.liga)push('Nuevo grupo',S.liga.matches);
  if(S.ko)S.ko.forEach((r,ri)=>push(roundName(ri,S.ko.length),r));
  if(S.ko&&S.third&&S.k3)push('Tercer puesto',[S.k3]);
  if(S.de){const L=allMatches().filter(x=>x.key[0]=='d'),by={};L.forEach(x=>{(by[x.lab]=by[x.lab]||[]).push(x.m)});Object.keys(by).forEach(k=>push(k,by[k]))}
  return out;
}
function waOpen(){
  const R=waRounds();if(!R.length)return notice('Todavía no hay partidos.');
  let def=R.length-1;for(let k=R.length-1;k>=0;k--){if(R[k].ms.some(played)){def=k;break}}
  $('modalBody').innerHTML=`<h2>Mandar por WhatsApp</h2><p class="small">Elige qué quieres mandar. Se prepara un texto con los resultados, la clasificación y el enlace del torneo.</p>
  <label for="wa-r">Jornada o ronda</label><select id="wa-r">${R.map((r,k)=>`<option value="${k}" ${k==def?'selected':''}>${esc(r.lab)} (${r.ms.filter(played).length} de ${r.ms.length} jugados)</option>`).join('')}<option value="all">Todo el torneo</option></select>
  <div class="row" style="margin-top:12px"><button data-click="waSend()">Mandar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  $('modal').classList.add('on');
}
function waText(sel){
  const R=waRounds(),pick=sel==='all'?R:[R[+sel]].filter(Boolean),u=(UN[S.unit]||UN.goles)[1];
  const nm=id=>(team(id)||{}).name||'?';
  let t=`*${S.name}* · ${S.game}\n`;
  pick.forEach(r=>{t+=`\n*${r.lab}*\n`+r.ms.map(m=>played(m)?`${nm(m.a)} ${m.sa}-${m.sb} ${nm(m.b)}`:`${nm(m.a)} vs ${nm(m.b)}${okDT(m.t)?' · '+fmtWhen(m.t):m.o?' · Turno '+(+m.o):''}`).join('\n')+'\n'});
  if((S.matches||[]).length&&S.format!='eliminacion'&&S.format!='doble'){
    (S.groupsList||[]).forEach((_,gi)=>{const rows=standings(gi);if(!rows.length)return;t+=`\n*${S.format=='suizo'||S.groupsList.length==1?'Clasificación':'Grupo '+gl(gi)}*\n`+rows.map((r,i)=>`${i+1}. ${nm(r.id)} · ${r.pts} pts`).join('\n')+'\n'})}
  const c=placeIds(1);if(c.done&&c.ids.length)t+=`\nCampeón: *${c.ids.map(nm).join(', ')}*\n`;
  const link=RO?pubUrl(ROCODE):S.pub&&S.pub.code?pubUrl(S.pub.code):'';
  t+=link?`\nSíguelo en directo: ${link}`:'\nHecho con TORNEAZO';
  return t.slice(0,3500);
}
async function waSend(){
  const v=($('wa-r')||{}).value||'all',t=waText(v);closeModal();
  try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e&&e.name=='AbortError')return}
  const w='https://wa.me/?text='+encodeURIComponent(t);
  try{await navigator.clipboard.writeText(t)}catch(e){}
  const a=document.createElement('a');a.href=w;a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();
}


/* ===== Mis partidos (página pública) ===== */
function myId(){const v=lsGet('torneazo_yo_'+ROCODE)??lsGet('torneazo_av_'+ROCODE);return v!=null&&v!==''&&(S.teams||[])[+v]?+v:null}
function setMe(v){lsSet('torneazo_yo_'+ROCODE,String(v));render()}
function myCard(){
  if(!RO||!(S.teams||[]).length)return '';
  const me=myId(),T=S.teams;
  const pick=`<label for="me-t">Soy</label><select id="me-t" data-change="setMe(this.value)"><option value="">Elige tu nombre…</option>${T.map((t,i)=>`<option value="${i}" ${me===i?'selected':''}>${esc(t.name)}</option>`).join('')}</select>`;
  if(me==null)return `<div class="card keepro" id="tt-mios"><h2>Mis partidos</h2><p class="small">Elige tu nombre y verás solo tus partidos, con hora y rival.</p>${pick}</div>`;
  const L=allMatches().filter(x=>x.m.a===me||x.m.b===me),pend=L.filter(x=>!played(x.m)).sort((x,y)=>okDT(x.m.t)&&okDT(y.m.t)?byTime(x,y):(+x.m.o||0)-(+y.m.o||0)),done=L.filter(x=>played(x.m));
  const rv=x=>{const o=x.m.a===me?x.m.b:x.m.a;return o==null||o===-1?'Por decidir':esc((team(o)||{}).name||'?')};
  const res=x=>{const mine=x.m.a===me?x.m.sa:x.m.sb,oth=x.m.a===me?x.m.sb:x.m.sa;return `<span class="st ${mine>oth?'live':mine<oth?'':'next'}">${mine>oth?'Ganado':mine<oth?'Perdido':'Empate'}</span> ${mine}-${oth}`};
  const timed=pend.some(x=>okDT(x.m.t));
  return `<div class="card keepro" id="tt-mios"><h2>Mis partidos</h2>${pick}
  ${pend.length?`<h3 style="margin-top:12px">Próximos</h3>${pend.slice(0,6).map(x=>`<div class="irow"><span>contra <b>${rv(x)}</b>${x.lab?`<span class="small"> · ${esc(x.lab)}</span>`:''}</span><span class="small">${okDT(x.m.t)?esc(fmtWhen(x.m.t)):x.m.o?'Turno '+(+x.m.o):''}${x.m.c?' · '+esc(String(x.m.c).slice(0,20)):''}</span></div>`).join('')}`:'<p class="small" style="margin-top:10px">No te quedan partidos pendientes.</p>'}
  ${done.length?`<h3 style="margin-top:12px">Jugados</h3>${done.slice(-6).reverse().map(x=>`<div class="irow"><span>contra <b>${rv(x)}</b></span><span>${res(x)}</span></div>`).join('')}`:''}
  ${timed?`<h3 style="margin-top:12px">Mis partidos en el calendario</h3>${calSubBtns(me)}<p class="small" style="margin:6px 0 0"><a href="#" style="color:var(--mut)" data-click="exportIcs(${me});return false">O descarga el archivo (no se actualiza)</a></p>`:''}
  <div class="row" style="margin-top:10px"><button class="sec" data-click="pubPlayer(${me})">Ver mi perfil</button></div></div>`;
}


/* ===== Tu marca en la página pública (Premium) ===== */
const BRAND_C=['#9BEA1C','#FFB020','#FF5A4E','#3DA5FF','#22D3EE','#FF5FA2','#FFE14D','#A78BFA'];
const brand=()=>{const b=S.brand||{};return {c:BRAND_C.includes(b.c)?b.c:'',i:typeof b.i=='string'&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(b.i)&&b.i.length<=40000?b.i:''}};
function setBrandC(c){if(!S.premium)return paywall('Poner tu marca en la página pública es una función Premium.');S.brand=Object.assign({},S.brand||{},{c:BRAND_C.includes(c)?c:''});save();render()}
function brandClear(){S.brand=null;save();render()}
function brandLogo(inp){
  const f=inp.files&&inp.files[0],m=$('br-m');if(!f)return;
  if(!S.premium){inp.value='';return paywall('Poner tu marca en la página pública es una función Premium.')}
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6){m.textContent='Elige una imagen JPG, PNG o WebP de menos de 8 MB.';return}
  const r=new FileReader();
  r.onload=()=>{const img=new Image();
    img.onload=()=>{const c=document.createElement('canvas');let w=320,h=160;const k=Math.min(w/img.width,h/img.height,1);w=Math.round(img.width*k)||1;h=Math.round(img.height*k)||1;c.width=w;c.height=h;
      c.getContext('2d').drawImage(img,0,0,w,h);
      let q=.85,d=c.toDataURL('image/webp',q);if(d.indexOf('data:image/webp')!=0)d=c.toDataURL('image/png');
      while(d.length>38000&&q>.3&&d.indexOf('data:image/webp')==0){q-=.15;d=c.toDataURL('image/webp',q)}
      if(d.length>38000){m.textContent='La imagen es demasiado pesada. Prueba con otra más simple.';return}
      S.brand=Object.assign({},S.brand||{},{i:d});save();render()};
    img.onerror=()=>{m.textContent='No se pudo leer la imagen.'};img.src=r.result};
  r.readAsDataURL(f);
}
function brandCard(){
  const b=brand();
  return `<div class="brandbox"><label>Tu marca en la página pública${S.premium?'':LOCK}</label>
  <p class="small">Tu logo y tu color en la página del torneo y en el modo TV.</p>
  <div class="chips" role="radiogroup" aria-label="Color">${BRAND_C.map((c,k)=>`<div class="chip swatch ${(b.c||BRAND_C[0])==c?'on':''}" role="radio" aria-checked="${(b.c||BRAND_C[0])==c}" aria-label="Color ${k+1}" data-click="setBrandC('${c}')"><i style="background:${c}"></i></div>`).join('')}</div>
  <div class="row" style="align-items:center">${b.i?`<img src="${b.i}" alt="Tu logo" class="brandprev">`:''}<input id="br-f" type="file" accept="image/png,image/jpeg,image/webp" style="display:none" data-change="brandLogo(this)"><button class="sec" data-click="clickEl('br-f')">${b.i?'Cambiar logo':'Subir logo'}</button>${b.i||b.c?'<button class="sec" data-click="brandClear()">Quitar</button>':''}</div>
  <div class="small" id="br-m" role="status"></div></div>`;
}
function applyBrand(){
  const b=RO||TV?brand():{c:'',i:''},r=document.documentElement.style;
  if(b.c&&b.c!==BRAND_C[0]){r.setProperty('--ac',b.c);r.setProperty('--ok',b.c)}else{r.removeProperty('--ac');r.removeProperty('--ok')}
}


/* ===== Panel de administración (solo administradores; solo cifras, sin datos personales) ===== */
async function adminOpen(){
  $('modalBody').innerHTML='<h2>Panel de administración</h2><p class="small">Cargando…</p>';$('modal').classList.add('on');
  let d=null;try{const r=await sb.rpc('admin_resumen');d=r.data}catch(e){}
  if(!d||d.error){$('modalBody').innerHTML=`<h2>Panel de administración</h2><p class="small">${d&&d.error=='permiso'?'Tu cuenta no es de administrador.':'No se pudo cargar. Si acabas de actualizar, falta ejecutar el último cambio de la base de datos.'}</p><div class="row"><button class="sec" data-click="closeModal()">Cerrar</button></div>`;return}
  const n=v=>(+v||0).toLocaleString('es-ES'),tile=(v,l)=>`<div class="stile"><b>${n(v)}</b><span>${l}</span></div>`;
  const D=Array.isArray(d.dias)?d.dias:[],mx=Math.max(1,...D.map(x=>Math.max(+x.torneos||0,+x.usuarios||0)));
  const J=Array.isArray(d.juegos)?d.juegos:[],mj=Math.max(1,...J.map(x=>+x.n||0));
  $('modalBody').innerHTML=`<h2>Panel de administración</h2>
  <div class="stiles">${tile(d.usuarios,'usuarios')}${tile(d.usuarios_7d,'nuevos en 7 días')}${tile(d.premium,'Premium')}${tile(d.torneos,'torneos')}${tile(d.activos_7d,'activos en 7 días')}${tile(d.publicos,'con enlace público')}</div>
  <h3 style="margin:16px 0 6px">Últimos 14 días</h3>
  <div class="adbars" role="img" aria-label="Torneos y usuarios nuevos por día">${D.map(x=>`<div class="adday" title="${esc(fmtDate(x.dia))}: ${+x.torneos||0} torneos, ${+x.usuarios||0} usuarios"><i style="height:${Math.round((+x.torneos||0)*100/mx)}%"></i><i class="u" style="height:${Math.round((+x.usuarios||0)*100/mx)}%"></i><span>${esc(String(x.dia).slice(8))}</span></div>`).join('')}</div>
  <p class="small"><span class="adleg"></span> Torneos nuevos <span class="adleg u"></span> Usuarios nuevos</p>
  <h3 style="margin:16px 0 6px">Juegos más usados</h3>${J.map(x=>`<div class="adbar"><span>${esc(x.juego)}</span><i style="width:${Math.max(4,Math.round((+x.n||0)*100/mj))}%"></i><b>${n(x.n)}</b></div>`).join('')||'<p class="small">Sin datos.</p>'}
  <h3 style="margin:16px 0 6px">Uso de funciones</h3><div class="stiles">${tile(d.inscripciones,'inscripciones')}${tile(d.resultados_jugadores,'resultados enviados')}${tile(d.avisos,'móviles con avisos')}${tile(d.coorganizadores,'co-organizadores')}${tile(d.asistencias,'asistencias por QR')}${tile(d.directorio,'en el directorio')}${tile(d.ocultos,'ocultos por denuncias')}${tile(d.usuarios_30d,'usuarios en 30 días')}${tile(d.torneos_7d,'torneos nuevos en 7 días')}</div>
  <div class="row" style="margin-top:12px"><button class="sec" data-click="modForm()">Moderación</button><button class="sec" data-click="closeModal()">Cerrar</button></div>`;
}

/* ===== Streamers oficiales: quién está en directo ===== */
const strs=()=>Array.isArray(S.streams)?S.streams.filter(s=>s&&okUrl(s.u)).slice(0,8):[];
function plat(u){const h=String(u).toLowerCase();return /twitch\.tv\//.test(h)?'Twitch':/youtube\.com\/|youtu\.be\//.test(h)?'YouTube':/kick\.com\//.test(h)?'Kick':'Directo'}
const twLogin=u=>{const m=/^https?:\/\/(?:www\.|m\.)?twitch\.tv\/([A-Za-z0-9_]{3,25})(?:[/?#].*)?$/i.exec(String(u||'').trim());return m?m[1].toLowerCase():null};
let liveS={},liveAt=0,liveBusy=false,liveOk=false;
const liveOf=s=>{const l=twLogin(s.u);return l&&liveS[l]?liveS[l]:null};
function strAdd(){
  const n=(($('st-n')||{}).value||'').trim().slice(0,30),u=(($('st-u')||{}).value||'').trim().slice(0,160),m=$('st-m');
  if(!n||!okUrl(u)){if(m)m.textContent='Pon el nombre y el enlace del canal (empieza por https://).';return}
  if(strs().length>=8){if(m)m.textContent='Como máximo 8 streamers.';return}
  S.streams=strs().concat([{n,u}]);save();liveAt=0;render();liveLoad();
}
function strDel(i){S.streams=strs().filter((_,k)=>k!==+i);save();render()}
function strEditor(){
  const L=strs();
  return `<label>Streamers oficiales</label><p class="small" style="margin-top:0">Quien retransmita el torneo. En la página pública y en el modo TV saldrá «En directo» cuando esté emitiendo en Twitch.</p>
  ${L.map((s,i)=>`<div class="trow"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis"><b>${esc(s.n)}</b> <span class="small">· ${plat(s.u)}</span>${liveOf(s)?' <span class="lvtag">En directo</span>':''}</span><button class="sec sm" aria-label="Quitar a ${esc(s.n)}" data-click="strDel(${i})">Quitar</button></div>`).join('')}
  ${L.length<8?`<div class="row"><div><label for="st-n" class="small">Nombre</label><input id="st-n" maxlength="30" placeholder="Ej.: Baruc"></div><div><label for="st-u" class="small">Enlace del canal</label><input id="st-u" maxlength="160" placeholder="https://twitch.tv/…"></div></div>
  <div class="row" style="margin-top:6px"><button class="sec" data-click="strAdd()">Añadir streamer</button></div><div class="small" id="st-m" role="status"></div>`:''}`;
}
async function liveLoad(){
  const code=RO?ROCODE:(S.pub&&S.pub.code);
  if(!CFG.url||!code||liveBusy||!strs().some(s=>twLogin(s.u))||Date.now()-liveAt<45000)return;liveBusy=true;
  try{const r=await fetch(CFG.url+'/functions/v1/directos',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key},body:JSON.stringify({code})});
    liveAt=Date.now();const j=await r.json().catch(()=>({}));const n=j&&j.live&&typeof j.live=='object'?j.live:{};liveOk=!!(j&&j.ok);
    if(JSON.stringify(n)!==JSON.stringify(liveS)){liveS=n;const a=document.activeElement;if(!(a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render();else if(TV)tvRender()}
  }catch(e){}finally{liveBusy=false}
}
setInterval(()=>{if(!document.hidden&&(RO||TV||(!DIR&&S.step==0)))liveLoad()},15000);
function strSorted(){return strs().map(s=>({s,l:liveOf(s)})).sort((a,b)=>(b.l?1:0)-(a.l?1:0)||((b.l&&b.l.v)||0)-((a.l&&a.l.v)||0))}
function streamersCard(){
  const L=strSorted();if(!L.length)return '';
  const on=L.filter(x=>x.l).length;
  return `<div class="card" id="tt-streamers"><h2>Streamers oficiales${on?` <span class="lvtag">${on} en directo</span>`:''}</h2>
  ${L.map(({s,l})=>`<a class="strow${l?' on':''}" href="${esc(s.u)}" target="_blank" rel="noopener noreferrer"><span class="sdot" aria-hidden="true"></span>
  <span class="sname"><b>${esc(s.n)}</b><span class="small">${l?esc(l.t||'En directo'):plat(s.u)}</span></span>
  <span class="sstate">${l?`En directo<small>${(+l.v||0).toLocaleString('es-ES')} viendo</small>`:plat(s.u)=='Twitch'&&liveOk?'Desconectado':'Ver canal'}</span></a>`).join('')}</div>`;
}
function liveBanner(){
  const L=strSorted().filter(x=>x.l);if(!L.length)return '';
  const t=L[0];return `<a class="card livecard" href="${esc(t.s.u)}" target="_blank" rel="noopener noreferrer"><span class="dot"></span><b>${esc(t.s.n)} está en directo</b><span class="small">${L.length>1?`y ${L.length-1} más`:esc(plat(t.s.u))}</span></a>`;
}

/* ===== Sorteo animado (también en el modo TV) ===== */
let dfxT=null,dfxSeen=null;
function drawGo(){const before=S.drawn||0;draw();if((S.drawn||0)!==before)drawAnim()}
function dfxPlan(){
  const T=S.teams||[],nm=id=>id==null||id===-1?'Pasa directo':((T.find(t=>t.id===id)||T[id]||{}).name||'?');
  if(S.ko||S.de||S.format=='suizo'){
    let pairs=[];
    if(S.ko)pairs=(S.ko[0]||[]).map(m=>[m.a,m.b]);
    else if(S.de)pairs=S.de.m.filter(m=>m.sec=='w'&&m.r===0).map(m=>[m.a,m.b]);
    else pairs=(S.matches||[]).filter(m=>(+m.r||0)===0).map(m=>[m.a,m.b]);
    return {mode:'pairs',cols:[{t:S.format=='suizo'?'Ronda 1':'Cruces',n:pairs.length}],steps:pairs.map((p,i)=>({c:0,i,txt:[nm(p[0]),nm(p[1])]}))};
  }
  const G=S.groupsList||[],where={};G.forEach((g,gi)=>g.forEach((id,pos)=>where[id]=[gi,pos]));
  return {mode:'groups',cols:G.map((g,gi)=>({t:G.length>1?'Grupo '+gl(gi):'Participantes',n:g.length})),steps:T.filter(t=>where[t.id]).map(t=>({c:where[t.id][0],i:where[t.id][1],txt:[t.name]}))};
}
function drawAnim(){
  const P=dfxPlan();if(!P.steps.length)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  clearTimeout(dfxT);let el=$('dfx');if(el)el.remove();
  el=document.createElement('div');el.id='dfx';el.setAttribute('role','dialog');el.setAttribute('aria-label','Sorteo');
  const pool=P.steps.flatMap(s=>s.txt).filter(x=>x!='Pasa directo');
  el.innerHTML=`<div class="dfx-top"><span class="dfx-k">Sorteo en directo</span><h2>${esc(S.name)}</h2></div>
  <div class="dfx-drum"><div class="dfx-ring"></div><div class="dfx-name" id="dfx-n">?</div></div>
  <div class="dfx-cols ${P.mode}">${P.cols.map((c,ci)=>`<div class="dfx-col"><h3>${esc(c.t)}</h3>${Array.from({length:c.n},(_,i)=>`<div class="dfx-slot" id="dfx-${ci}-${i}"></div>`).join('')}</div>`).join('')}</div>
  <div class="dfx-btns"><button class="sec" data-click="dfxEnd()" id="dfx-b">Saltar</button></div>`;
  document.body.appendChild(el);document.body.classList.add('dfx-on');
  const per=Math.max(140,Math.min(650,7000/P.steps.length));let k=0;
  const nameEl=$('dfx-n');
  const next=()=>{
    if(!$('dfx'))return;
    if(k>=P.steps.length){nameEl.textContent='¡Sorteo hecho!';nameEl.classList.add('done');const b=$('dfx-b');if(b){b.textContent='Ver el sorteo';b.className=''}if(TV)dfxT=setTimeout(dfxEnd,4000);return}
    const s=P.steps[k++];let spins=Math.max(3,Math.round(per/45)),j=0;
    const spin=()=>{if(!$('dfx'))return;
      if(j++<spins){nameEl.textContent=pool[Math.floor(Math.random()*pool.length)]||'?';nameEl.classList.remove('hit');dfxT=setTimeout(spin,40);return}
      nameEl.textContent=s.txt.join(' vs ');nameEl.classList.add('hit');
      const slot=$('dfx-'+s.c+'-'+s.i);if(slot){slot.innerHTML=s.txt.length>1?`<b>${esc(s.txt[0])}</b><i>vs</i><b>${esc(s.txt[1])}</b>`:`<b>${esc(s.txt[0])}</b>`;slot.classList.add('in');slot.scrollIntoView({block:'nearest'})}
      dfxT=setTimeout(next,Math.max(80,per*.35))};
    spin();
  };
  dfxT=setTimeout(next,500);
}
function dfxEnd(){clearTimeout(dfxT);const el=$('dfx');if(el){el.classList.add('out');setTimeout(()=>el.remove(),250)}document.body.classList.remove('dfx-on')}

/* ===== Avisos al móvil del organizador ===== */
let oav={on:null,busy:false};
async function oavCheck(){
  if(oav.busy||oav.on!==null||!sb||!user||!pushOk())return;oav.busy=true;
  try{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();
    if(!sub){oav.on=false}else{const r=await sb.rpc('org_avisos_estado',{p_endpoint:sub.endpoint});oav.on=!!(r.data&&r.data.on)}}catch(e){oav.on=false}finally{oav.busy=false}
  render();
}
async function oavOn(){
  const m=$('oav-m');
  try{
    if(!pushOk())throw new Error('nosoporta');
    const perm=await Notification.requestPermission();
    if(perm!=='granted'){if(m)m.textContent='Has bloqueado los avisos. Actívalos en los ajustes del navegador para esta web.';return}
    const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uBytes(CFG.vapid)});
    const j=sub.toJSON(),r=await sb.rpc('org_avisos_alta',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth}),d=r.data||{};
    if(r.error||!d.ok)throw new Error(d.error||'rpc');
    oav.on=true;render();
    try{reg.showNotification('Avisos activados',{body:'Te avisaremos de inscripciones, resultados enviados y asistencias.',icon:'icon-192.png'})}catch(e){}
  }catch(e){if(m)m.textContent='No se pudieron activar los avisos. Inténtalo de nuevo.'}
}
async function oavOff(){
  try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await sb.rpc('org_avisos_baja',{p_endpoint:sub.endpoint})}catch(e){}
  oav.on=false;render();
}
/* ===== Discord: resultados automáticos en el canal ===== */
let dc={tid:null,on:null,busy:false,t:null};
const dcKey=()=>'torneazo_dc_'+curId;
async function dcCheck(){
  if(!sb||!user||!curId||dc.busy||(dc.tid===curId&&dc.on!==null))return;dc.busy=true;const id=curId;
  try{const r=await sb.rpc('discord_estado',{p_tid:id});dc.tid=id;dc.on=!!(r.data&&r.data.on)}catch(e){}finally{dc.busy=false}
  render();
}
function dcSnap(){const m={};allMatches().forEach(x=>{if(played(x.m)&&x.m.a!=null&&x.m.b!=null)m[x.key]=`${x.m.a}-${x.m.b}:${x.m.sa}-${x.m.sb}`});const c=placeIds(1);return {m,d:S.drawn||0,c:c.done?c.ids.join(','):''}}
async function dcSave(){
  const u=(($('dc-u')||{}).value||'').trim(),m=$('dc-m');
  if(!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d{5,30}\/[\w-]{20,100}$/.test(u)){if(m)m.textContent='Ese enlace no es de Discord. Cópialo en Discord: Editar canal → Integraciones → Webhooks → Copiar URL del webhook.';return}
  if(!curId){await flushT();if(!curId){if(m)m.textContent='Primero guarda el torneo en tu cuenta.';return}}
  const r=await sb.rpc('discord_guardar',{p_tid:curId,p_url:u}),d=r.data||{};
  if(r.error||!d.ok){if(m)m.textContent=d.error=='permiso'?'Solo el organizador puede conectar Discord.':'No se pudo guardar. Revisa el enlace.';return}
  dc.tid=curId;dc.on=true;lsSet(dcKey(),JSON.stringify(dcSnap()));render();
  dcSend([{title:`TORNEAZO conectado a «${S.name}»`,desc:'A partir de ahora publicaré aquí el sorteo, los resultados y el campeón.',color:0x9BEA1C}],true);
}
function dcTest(){dcSend([{title:'Prueba de TORNEAZO',desc:`Todo funciona. Aquí saldrán los resultados de «${S.name}».`}],true)}
async function dcOff(){if(!confirm('¿Dejar de publicar en Discord?'))return;await sb.rpc('discord_guardar',{p_tid:curId,p_url:''});dc.on=false;render()}
async function dcSend(embeds,notify){
  if(!sb||!user||!curId||!embeds.length)return false;
  try{const {data}=await sb.auth.getSession();const tok=data&&data.session&&data.session.access_token;
    const r=await fetch(CFG.url+'/functions/v1/discord',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+tok},body:JSON.stringify({tid:curId,embeds})});
    if(r.status==404||r.status==410){dc.on=false;render()}
    if(notify)notice(r.ok?'Listo: mira tu canal de Discord, te he dejado un mensaje de prueba.':'No se pudo publicar en Discord. Revisa que el webhook siga existiendo.');
    return r.ok;
  }catch(e){if(notify)notice('No se pudo publicar en Discord.');return false}
}
function dcSync(){
  if(!dc.on||dc.tid!==curId)return;clearTimeout(dc.t);
  dc.t=setTimeout(async()=>{
    let old={};try{old=JSON.parse(localStorage.getItem(dcKey())||'{}')}catch(e){}
    const now=dcSnap(),E=[],T=S.teams||[],nm=id=>((T.find(t=>t.id===id)||T[id]||{}).name||'?'),link=S.pub&&S.pub.code?pubUrl(S.pub.code):undefined;
    if(now.d&&now.d!==old.d&&T.length){
      const G=S.groupsList||[];
      E.push({title:`Sorteo hecho · ${S.name}`,url:link,color:0x3DA5FF,desc:G.length&&!S.ko&&!S.de?'':(S.ko?(S.ko[0]||[]).map(m=>`${m.a==null||m.a===-1?'Pasa directo':nm(m.a)} vs ${m.b==null||m.b===-1?'Pasa directo':nm(m.b)}`).join('\n'):'Ya está el cuadro.'),
        fields:G.length&&!S.ko&&!S.de?G.slice(0,9).map((g,i)=>({name:G.length>1?'Grupo '+gl(i):'Participantes',value:g.map(nm).join('\n').slice(0,1000),inline:true})):[]});
    }
    {
      const L=allMatches().filter(x=>now.m[x.key]&&now.m[x.key]!==(old.m||{})[x.key]);
      if(L.length)E.push({title:L.length==1?'Nuevo resultado':`${L.length} resultados nuevos`,url:link,color:0x9BEA1C,desc:L.slice(0,25).map(x=>`**${nm(x.m.a)}** ${x.m.sa} - ${x.m.sb} **${nm(x.m.b)}**${x.lab?` · ${x.lab}`:''}`).join('\n')});
      if(L.length&&(S.groupsList||[]).length&&(S.matches||[]).length&&!S.ko&&!S.de){const G=S.groupsList;E.push({title:'Clasificación',color:0x22D3EE,fields:G.slice(0,6).map((_,gi)=>({name:G.length>1?'Grupo '+gl(gi):'General',value:standings(gi).slice(0,8).map((r,i)=>`${i+1}. ${nm(r.id)} · ${r.pts} pts`).join('\n'),inline:G.length>1}))})}
    }
    if(now.c&&now.c!==old.c)E.push({title:`Campeón: ${now.c.split(',').map(x=>nm(+x)).join(', ')}`,url:link,color:0xFFB020,desc:`¡Enhorabuena! Así ha terminado «${S.name}».`});
    if(!E.length){lsSet(dcKey(),JSON.stringify(now));return}
    if(await dcSend(E,false))lsSet(dcKey(),JSON.stringify(now));
  },15000);
}
function alertsCard(){
  if(!CFG.url)return '';
  if(!user)return '';
  if(oav.on===null)setTimeout(oavCheck,0);
  if(curId&&(dc.tid!==curId))setTimeout(dcCheck,0);
  let av;
  if(!CFG.vapid)av='';
  else if(!pushOk()&&isIOS()&&!isStandalone())av='<p class="small">En iPhone los avisos funcionan desde la app: <b>Compartir</b> → <b>Añadir a pantalla de inicio</b>, y ábrela desde el icono.</p>';
  else if(!pushOk())av='<p class="small">Este navegador no admite avisos.</p>';
  else av=oav.on?'<p class="small"><b class="ok">Activados en este móvil.</b> Te avisamos de cada inscripción, de los resultados que envíen los jugadores y de quién confirma por QR.</p><div class="row"><button class="sec" data-click="oavOff()">Desactivar</button></div>':'<p class="small">Recibe un aviso cuando alguien se inscriba, envíe un resultado o confirme por QR, aunque tengas la app cerrada.</p><div class="row"><button data-click="oavOn()">Activar avisos en este móvil</button></div><div class="small" id="oav-m" role="status"></div>';
  const dcb=!curId?'<p class="small">Guarda el torneo en tu cuenta para conectarlo con Discord.</p>':dc.on?`<p class="small"><b class="ok">Conectado.</b> Publico en tu canal el sorteo, cada resultado, la clasificación y el campeón.</p><div class="row"><button class="sec" data-click="dcTest()">Enviar prueba</button><button class="sec" data-click="dcOff()">Desconectar</button></div>`:`<p class="small">Pega el enlace del webhook de tu canal (en Discord: Editar canal → Integraciones → Webhooks → Nuevo webhook → Copiar URL). Es secreto: solo lo guardamos en el servidor.</p>
    <input id="dc-u" type="url" inputmode="url" autocomplete="off" placeholder="https://discord.com/api/webhooks/…" aria-label="Webhook de Discord"><div class="row" style="margin-top:8px"><button data-click="dcSave()">Conectar Discord</button></div><div class="small" id="dc-m" role="status"></div>`;
  return `<div class="card" id="tt-alertas"><h2>Avisos y Discord</h2>${av?`<h3 style="margin:0 0 6px">Avisos para ti</h3>${av}`:''}<h3 style="margin:14px 0 6px">Resultados en Discord</h3>${dcb}</div>`;
}

/* ===== Ligas por temporadas: puntos acumulados de varios torneos ===== */
const SEASON_PTS=[10,7,5,3];
function setSeason(v){S.season=String(v||'').trim().slice(0,40);if(S.season){let L=[];try{L=JSON.parse(lsGet('torneazo_seasons')||'[]')}catch(e){}L=[S.season].concat(L.filter(x=>x!==S.season)).slice(0,10);lsSet('torneazo_seasons',JSON.stringify(L))}else S.seasonTable=null;save();render()}
function seasonField(){let L=[];try{L=JSON.parse(lsGet('torneazo_seasons')||'[]')}catch(e){}
  return `<label for="tt-season">Temporada o liga (opcional)</label><input id="tt-season" maxlength="40" list="seasons" placeholder="Ej.: Liga de los viernes · Otoño" value="${esc(S.season||'')}" data-change="setSeason(this.value)"><datalist id="seasons">${L.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
  ${S.season?`<p class="small" style="margin:4px 0 0">Los torneos con la misma temporada suman puntos para una clasificación conjunta. <a href="#" style="color:var(--ac)" data-click="seasonOpen();return false">Ver clasificación</a></p>`:''}`}
function seasonRows(d){
  return withS(d,()=>{const T=S.teams||[];if(!T.length)return null;const done=tournamentDone(),pos={};
    if(done)for(let n=1;n<=4;n++){const p=placeIds(n);(p.ids||[]).forEach(id=>{if(pos[id]==null)pos[id]=n})}
    return T.map(t=>({name:String(t.name||'').trim(),pos:pos[t.id]||0,done})).filter(x=>x.name)});
}
async function seasonCompute(){
  let list=[];
  if(sb&&user){await flushT();const r=await sb.from('tournaments').select('id,name,data,updated_at').order('updated_at',{ascending:true});list=(r.data||[]).filter(x=>x.data&&x.data.season===S.season).map(x=>({d:x.data,n:x.name}))}
  else list=[{d:JSON.parse(JSON.stringify(S)),n:S.name}];
  const by={};let nt=0;
  list.forEach(t=>{const R=seasonRows(t.d);if(!R)return;nt++;R.forEach(r=>{const k=r.name.toLowerCase(),P=by[k]||(by[k]={n:r.name,p:0,t:0,w:0});P.t++;P.p+=r.pos?SEASON_PTS[r.pos-1]:1;if(r.pos==1)P.w++})});
  const rows=Object.values(by).sort((a,b)=>b.p-a.p||b.w-a.w||b.t-a.t||a.n.localeCompare(b.n));
  S.seasonTable=rows.slice(0,40);S.seasonN=nt;save();return {rows,nt};
}
async function seasonOpen(){
  if(!S.season)return;
  $('modalBody').innerHTML=`<h2>${esc(S.season)}</h2><p class="small">Calculando…</p>`;$('modal').classList.add('on');
  const {rows,nt}=await seasonCompute();
  $('modalBody').innerHTML=`<h2>${esc(S.season)}</h2><p class="small">${nt} torneo${nt==1?'':'s'} en esta temporada. Puntos: 1.º ${SEASON_PTS[0]}, 2.º ${SEASON_PTS[1]}, 3.º ${SEASON_PTS[2]}, 4.º ${SEASON_PTS[3]} y 1 por jugar.${user?'':' Entra en tu cuenta para sumar todos tus torneos.'}</p>
  ${rows.length?seasonTableHtml(rows):'<p>Todavía no hay participantes.</p>'}
  <p class="small">La clasificación sale también en la página pública del torneo y en el modo TV.</p><div class="row"><button class="sec" data-click="closeModal()">Cerrar</button></div>`;
}
async function seasonAuto(){try{await seasonCompute();render()}catch(e){}}
function seasonTableHtml(rows){return `<table class="sztab"><tr><th>#</th><th class="l">Jugador</th><th>Torneos</th><th>Títulos</th><th>Puntos</th></tr>${rows.slice(0,40).map((r,i)=>`<tr class="${i<3?'q':''}"><td>${i+1}</td><td class="l">${esc(r.n)}</td><td>${+r.t||0}</td><td>${+r.w||0}</td><td><b>${+r.p||0}</b></td></tr>`).join('')}</table>`}
function seasonCard(){
  if(!S.season||!Array.isArray(S.seasonTable)||!S.seasonTable.length)return '';
  return `<div class="card" id="tt-temporada"><h2>${esc(S.season)}</h2><p class="small">Clasificación de la temporada${S.seasonN?` · ${+S.seasonN} torneos`:''}</p>${seasonTableHtml(S.seasonTable.slice(0,15))}</div>`;
}

/* ===== Árbitros: enlace secreto para apuntar resultados sin cuenta ===== */
const ARB=(()=>{try{const c=new URLSearchParams(location.search).get('arb')||'';return ROCODE&&/^[a-z0-9]{16}$/.test(c)?c:''}catch(e){return ''}})();
let arbS={tid:null,token:null,busy:false},arbList=[],arbSent={},arbCourt='';
async function arbCheck(){
  if(!sb||!user||!curId||arbS.busy||arbS.tid===curId)return;arbS.busy=true;const id=curId;
  try{const r=await sb.rpc('arbitro_estado',{p_tid:id});arbS.tid=id;arbS.token=r.data&&r.data.token||null}catch(e){}finally{arbS.busy=false}
  render();
}
const arbUrl=()=>S.pub&&S.pub.code&&arbS.token?pubUrl(S.pub.code)+'&arb='+arbS.token:'';
async function arbOn(){
  if(!(S.pub&&S.pub.code))return notice('Primero crea el enlace público del torneo.');
  if(!curId)await flushT();
  const r=await sb.rpc('arbitro_enlace',{p_tid:curId,p_on:true}),d=r.data||{};
  if(r.error||!d.ok)return notice(d.error=='permiso'?'Solo el organizador puede crear el enlace de árbitro.':'No se pudo crear el enlace. Inténtalo de nuevo.');
  arbS={tid:curId,token:d.token,busy:false};S.arbOn=true;save();render();
}
async function arbOff(){
  if(!confirm('¿Quitar el enlace de árbitro? Quien lo tenga ya no podrá apuntar resultados.'))return;
  await sb.rpc('arbitro_enlace',{p_tid:curId,p_on:false});arbS.token=null;S.arbOn=false;save();render();
}
function arbCopy(){const u=arbUrl();if(!u)return;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>notice('Enlace de árbitro copiado. Pásaselo solo a quien vaya a apuntar resultados.'),()=>prompt('Copia el enlace:',u))}
async function arbQR(){
  const u=arbUrl();if(!u)return;try{await loadQR()}catch(e){return}
  const c=qrCanvas(u,'Árbitro · '+S.name);
  $('modalBody').innerHTML=`<h2>QR del árbitro</h2><p class="small">Quien lo escanee podrá apuntar resultados de este torneo. No lo enseñes en público.</p><img class="qrimg" src="${c.toDataURL('image/png')}" alt="Código QR del árbitro"><div class="row" style="margin-top:12px"><button class="sec" data-click="closeModal()">Cerrar</button></div>`;
  $('modal').classList.add('on');
}
function arbCard(){
  if(!CFG.url||!user)return '';
  if(S.arbOn&&arbS.tid!==curId)setTimeout(arbCheck,0);
  const u=arbUrl();
  return `<div class="arbbox"><label>Árbitros</label>${u?`<p class="small" style="margin-top:0">Con este enlace, quien lo tenga apunta resultados sin cuenta (puede elegir su pista o consola) y se aplican solos. No puede cambiar nada más.</p>
  <div class="row"><button class="sec" data-click="arbCopy()">Copiar enlace de árbitro</button><button class="sec" data-click="arbQR()">QR</button><button class="sec" data-click="arbOff()">Quitar</button></div>`:`<p class="small" style="margin-top:0">Crea un enlace para que otra persona apunte los resultados de su pista o consola desde su móvil, sin cuenta.</p><div class="row"><button class="sec" data-click="arbOn()">Crear enlace de árbitro</button></div>`}</div>`;
}
/* Pantalla del árbitro (página pública con &arb=) */
function setArbCourt(v){arbCourt=String(v||'');render()}
function arbView(){
  if(!ARB||roState!='ok')return '';
  const L=allMatches().filter(x=>x.m.a!=null&&x.m.b!=null&&x.m.a!==-1&&x.m.b!==-1&&!played(x.m));
  const courts=[...new Set(L.map(x=>x.m.c).filter(Boolean))];
  const list=L.filter(x=>!arbCourt||x.m.c===arbCourt).sort((a,b)=>okDT(a.m.t)&&okDT(b.m.t)?byTime(a,b):(+a.m.o||0)-(+b.m.o||0)).slice(0,30);
  arbList=list.map(x=>({key:x.key,a:x.m.a,b:x.m.b}));
  return `<div class="card regform arbcard" id="tt-arbitro"><h2>Modo árbitro</h2><p class="small">Apunta el resultado de cada partido al terminar. Se aplica solo en el torneo.</p>
  <label for="arb-n">Tu nombre</label><input id="arb-n" maxlength="30" value="${esc(lsGet('torneazo_arbn')||'')}" data-change="arbName(this.value)" placeholder="Ej.: Mesa 1">
  ${courts.length>1?`<label>Mi pista o consola</label><div class="chips"><div class="chip ${!arbCourt?'on':''}" data-click="setArbCourt('')">Todas</div>${courts.map(c=>`<div class="chip ${arbCourt===c?'on':''}" data-click="setArbCourt('${esc(c).replace(/'/g,'')}')">${esc(c)}</div>`).join('')}</div>`:''}
  ${list.length?list.map((x,i)=>{const s=arbSent[x.key];return `<div class="arbrow"><div class="small">${[x.lab,okDT(x.m.t)?fmtWhen(x.m.t):x.m.o?'Turno '+(+x.m.o):'',x.m.c].filter(Boolean).map(esc).join(' · ')}</div>
    <div class="arbm"><span>${esc(tnm(x.m.a))}</span><input type="number" min="0" max="999" inputmode="numeric" id="arb-a-${i}" aria-label="Resultado de ${esc(tnm(x.m.a))}" value="${s?s[0]:''}"><i>-</i><input type="number" min="0" max="999" inputmode="numeric" id="arb-b-${i}" aria-label="Resultado de ${esc(tnm(x.m.b))}" value="${s?s[1]:''}"><span>${esc(tnm(x.m.b))}</span></div>
    ${s?'<p class="small ok" style="margin:4px 0 0">Enviado. Se verá en el torneo en unos segundos.</p>':`<button class="sm" style="margin-top:6px" data-click="arbSend(${i})">Guardar resultado</button>`}</div>`}).join(''):'<p>No quedan partidos por jugar'+(arbCourt?' en esta pista':'')+'.</p>'}
  <p class="small" style="margin-top:10px">Te has equivocado: avisa al organizador para que lo corrija.</p></div>`;
}
function arbName(v){lsSet('torneazo_arbn',String(v||'').trim().slice(0,30))}
async function arbSend(i){
  const x=arbList[+i];if(!x||!sb)return;const a=$('arb-a-'+i),b=$('arb-b-'+i);
  const sa=a&&a.value!==''?+a.value:NaN,sb2=b&&b.value!==''?+b.value:NaN;
  if(!(sa>=0&&sa<=999&&sb2>=0&&sb2<=999)||sa%1||sb2%1)return notice('Pon los dos resultados (números enteros).');
  const r=await sb.rpc('arbitro_resultado',{p_code:ROCODE,p_token:ARB,p_key:x.key,p_a:x.a,p_b:x.b,p_sa:sa,p_sb:sb2,p_name:lsGet('torneazo_arbn')||'Árbitro'}),d=r.data||{};
  if(r.error||!d.ok)return notice(({enlace:'Este enlace de árbitro ya no vale. Pide uno nuevo al organizador.',partido:'Ese partido ha cambiado. Recarga la página.',limite:'Demasiados resultados seguidos. Espera un poco.'})[d.error]||'No se pudo guardar. Revisa la conexión.');
  arbSent[x.key]=[sa,sb2];render();setTimeout(()=>{roStamp=null;loadRO()},5000);
}

/* ===== Calendario que se actualiza solo (suscripción) ===== */
const calFeed=(j)=>CFG.url&&ROCODE?CFG.url.replace(/^https:/,'webcal:')+'/functions/v1/calendario?t='+ROCODE+(j!=null?'&j='+j:''):'';
function calSubBtns(j){const f=calFeed(j);if(!f)return '';
  return `<div class="row" style="margin-top:8px"><a class="btnlink" href="${esc(f)}">Suscribirme (iPhone y Mac)</a><a class="btnlink" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(f)}" target="_blank" rel="noopener noreferrer">Google Calendar</a></div>
  <p class="small" style="margin:6px 0 0">Si el organizador cambia una hora, se actualiza sola en tu calendario.</p>`}
/* ===== Perfil público de jugador ===== */
const PJ=(()=>{try{const v=new URLSearchParams(location.search).get('j');return v!=null&&/^\d{1,4}$/.test(v)?+v:null}catch(e){return null}})();
let pjShown=false;
function pubPlayer(id){
  const T=S.teams||[],t=T.find(x=>x.id===+id)||T[+id];if(!t)return;id=t.id;
  const L=allMatches().filter(x=>x.m.a===id||x.m.b===id),done=L.filter(x=>played(x.m)),pend=L.filter(x=>!played(x.m)&&x.m.a!=null&&x.m.b!=null&&x.m.a!==-1&&x.m.b!==-1);
  let g=0,e=0,p=0,gf=0,gc=0;done.forEach(x=>{const me=x.m.a===id,f=me?x.m.sa:x.m.sb,c=me?x.m.sb:x.m.sa;gf+=f;gc+=c;if(f>c)g++;else if(f<c)p++;else e++});
  let pos='';(S.groupsList||[]).forEach((G,gi)=>{if(G.includes(id)&&(S.matches||[]).length){const k=standings(gi).findIndex(r=>r.id===id);if(k>=0)pos=`${k+1}.º ${S.groupsList.length>1?'del grupo '+gl(gi):'en la clasificación'}`}});
  const pl=[1,2,3].find(n=>{const r=placeIds(n);return r.done&&(r.ids||[]).includes(id)});
  const sz=S.season&&Array.isArray(S.seasonTable)?S.seasonTable.findIndex(r=>String(r.n).toLowerCase()==String(t.name).toLowerCase()):-1;
  const rv=x=>{const o=x.m.a===id?x.m.b:x.m.a;return esc(tnm(o))};
  const tile=(v,l)=>`<div class="stile"><b>${v}</b><span>${l}</span></div>`;
  $('modalBody').innerHTML=`<h2>${esc(t.name)}</h2>${t.lv?`<div style="margin:-4px 0 8px">${lvBadge(t.lv)}</div>`:''}
  ${pl?`<p class="pjmedal">${pl==1?'Campeón':pl==2?'Subcampeón':'Tercer puesto'} de ${esc(S.name)}</p>`:''}
  <div class="stiles">${tile(done.length,'partidos')}${tile(g,'victorias')}${tile(e,'empates')}${tile(p,'derrotas')}${tile(gf+'-'+gc,'a favor y en contra')}${pos?tile(esc(pos),'posición'):''}${sz>=0?tile(+S.seasonTable[sz].p||0,'puntos de '+esc(S.season)):''}</div>
  ${pend.length?`<h3 style="margin:14px 0 6px">Próximos</h3>${pend.slice(0,6).map(x=>`<div class="irow"><span>contra <b>${rv(x)}</b></span><span class="small">${okDT(x.m.t)?esc(fmtWhen(x.m.t)):x.m.o?'Turno '+(+x.m.o):esc(x.lab||'')}</span></div>`).join('')}`:''}
  ${done.length?`<h3 style="margin:14px 0 6px">Resultados</h3>${done.slice(-10).reverse().map(x=>{const me=x.m.a===id,f=me?x.m.sa:x.m.sb,c=me?x.m.sb:x.m.sa;return `<div class="irow"><span>contra <b>${rv(x)}</b>${x.lab?`<span class="small"> · ${esc(x.lab)}</span>`:''}</span><span><span class="st ${f>c?'live':f<c?'':'next'}">${f>c?'Ganado':f<c?'Perdido':'Empate'}</span> ${f}-${c}</span></div>`}).join('')}`:''}
  <div class="row" style="margin-top:12px"><button data-click="pubPlayerShare(${id})">Compartir perfil</button><button class="sec" data-click="closeModal()">Cerrar</button></div>`;
  $('modal').classList.add('on');
}
async function pubPlayerShare(id){
  const T=S.teams||[],t=T.find(x=>x.id===+id)||T[+id];if(!t)return;
  const u=pubUrl(RO?ROCODE:(S.pub&&S.pub.code)||'')+'&j='+t.id,txt=`${t.name} en ${S.name}`;
  try{if(navigator.share){await navigator.share({title:txt,text:txt,url:u});return}}catch(e){if(e&&e.name=='AbortError')return}
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>notice('Enlace del perfil copiado.'),()=>prompt('Copia el enlace:',u));
}

/* ===== Porra del público: apuestas sin dinero sobre quién gana cada partido ===== */
let porra={votes:[],at:0,busy:false,me:'',sending:false};
function setPorra(v){S.porra=!!v;save();render();if(v)porraLoad(true)}
function porraVoter(){let v=lsGet('torneazo_voter');if(!/^[a-z0-9]{20}$/.test(v||'')){const a=new Uint8Array(20);crypto.getRandomValues(a);v=Array.from(a,x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');lsSet('torneazo_voter',v)}return v}
async function porraMe(){if(porra.me)return porra.me;try{const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(porraVoter()));porra.me=Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,'0')).join('').slice(0,12)}catch(e){}return porra.me}
const porraCode=()=>RO?ROCODE:(S.pub&&S.pub.code)||'';
async function porraLoad(force){
  const code=porraCode();if(!sb||!code||!S.porra||porra.busy||(!force&&Date.now()-porra.at<25000))return;porra.busy=true;
  try{await porraMe();const r=await sb.rpc('porra_datos',{p_code:code});porra.at=Date.now();
    if(!r.error&&Array.isArray(r.data)){const ch=JSON.stringify(r.data)!==JSON.stringify(porra.votes);porra.votes=r.data;if(ch){const a=document.activeElement;if(!(a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render();else if(TV)tvRender()}}}
  catch(e){}finally{porra.busy=false}
}
setInterval(()=>{if(S.porra&&!document.hidden&&(RO||TV||(!DIR&&S.step>=2)))porraLoad()},15000);
const porraOut=m=>{if(!played(m))return null;if(m.sa>m.sb)return 0;if(m.sb>m.sa)return 1;if(m.pa!=null&&m.pb!=null&&m.pa!==m.pb)return m.pa>m.pb?0:1;return 2};
function porraTable(){
  const M={};allMatches().forEach(x=>M[x.key]=x.m);const P={};
  porra.votes.forEach(v=>{const m=M[v.k];const R=P[v.v]||(P[v.v]={v:v.v,n:v.n,pts:0,tot:0,done:0});R.n=v.n;R.tot++;const o=m?porraOut(m):null;if(o!=null){R.done++;if(o===+v.p)R.pts++}});
  return Object.values(P).sort((a,b)=>b.pts-a.pts||b.done-a.done||a.n.localeCompare(b.n));
}
const porraDraw=x=>!rl().noDraw&&(x.key[0]=='m'||x.key[0]=='l')&&S.format!='eliminacion'&&S.format!='doble';
function porraCard(){
  if(!S.porra||!porraCode()||!allMatches().some(x=>x.m.a!=null&&x.m.b!=null&&x.m.a!==-1&&x.m.b!==-1))return '';
  if(!porra.at)setTimeout(()=>porraLoad(true),0);
  const L=allMatches().filter(x=>x.m.a!=null&&x.m.b!=null&&x.m.a!==-1&&x.m.b!==-1&&!played(x.m)).sort((a,b)=>okDT(a.m.t)&&okDT(b.m.t)?byTime(a,b):(+a.m.o||0)-(+b.m.o||0)).slice(0,8);
  const mine={};porra.votes.filter(v=>v.v===porra.me).forEach(v=>mine[v.k]=+v.p);
  const T=porraTable(),pos=T.findIndex(r=>r.v===porra.me);
  const nm=lsGet('torneazo_porra_n')||'';
  const opt=(x,p,lab)=>{const c=porra.votes.filter(v=>v.k===x.key),n=c.length,pc=n?Math.round(c.filter(v=>+v.p===p).length*100/n):0,on=mine[x.key]===p;
    return `<button class="pq${on?' on':''}" aria-pressed="${on}" ${RO?`data-click="porraVote('${x.key}',${x.m.a},${x.m.b},${p})"`:'disabled'}><span>${lab}</span>${n&&(RO?x.key in mine:true)?`<i style="width:${pc}%"></i><b>${pc}%</b>`:''}</button>`};
  return `<div class="card ${RO?'keepro':''} porracard" id="tt-porra"><h2>Porra</h2>
  <p class="small">${RO?'¿Quién gana cada partido? Acierta y suma un punto. Es solo por diversión: sin dinero.':'El público apuesta desde la página del torneo quién gana cada partido. Sin dinero, solo puntos.'}</p>
  ${RO?`<label for="pq-n">Tu nombre en la porra</label><input id="pq-n" maxlength="30" value="${esc(nm)}" data-change="porraName(this.value)" placeholder="Ej.: Fan de Baruc">`:''}
  ${L.length?L.map(x=>`<div class="pqrow"><div class="small">${[x.lab,okDT(x.m.t)?fmtWhen(x.m.t):x.m.o?'Turno '+(+x.m.o):''].filter(Boolean).map(esc).join(' · ')}</div><div class="pqopts">${opt(x,0,esc(tnm(x.m.a)))}${porraDraw(x)?opt(x,2,'Empate'):''}${opt(x,1,esc(tnm(x.m.b)))}</div></div>`).join(''):'<p class="small">No quedan partidos por jugar.</p>'}
  <h3 style="margin-top:14px">Clasificación de la porra</h3>
  ${T.length?`<table class="sztab"><tr><th>#</th><th class="l">Nombre</th><th>Aciertos</th><th>Jugados</th></tr>${T.slice(0,10).map((r,i)=>`<tr class="${i<3?'q':''}${r.v===porra.me?' me':''}"><td>${i+1}</td><td class="l">${esc(r.n)}</td><td><b>${r.pts}</b></td><td>${r.done}</td></tr>`).join('')}</table>
  ${RO&&pos>=10?`<p class="small">Tú vas ${pos+1}.º con ${T[pos].pts} aciertos.</p>`:''}`:'<p class="small">Todavía no ha apostado nadie.</p>'}</div>`;
}
function porraName(v){lsSet('torneazo_porra_n',String(v||'').trim().slice(0,30))}
async function porraVote(key,a,b,p){
  if(porra.sending||!sb)return;const n=(lsGet('torneazo_porra_n')||'').trim()||((($('pq-n')||{}).value||'').trim());
  if(!n){const i=$('pq-n');if(i){i.focus();i.scrollIntoView({block:'center'})}return notice('Escribe tu nombre en la porra para apostar.')}
  porraName(n);porra.sending=true;
  try{const r=await sb.rpc('porra_votar',{p_code:ROCODE,p_voter:porraVoter(),p_name:n,p_key:key,p_a:+a,p_b:+b,p_pick:+p}),d=r.data||{};
    if(r.error||!d.ok){notice(({cerrada:'El organizador ha cerrado la porra.',jugado:'Ese partido ya se ha jugado.',partido:'Ese partido ha cambiado. Recarga la página.',nombre:'Escribe un nombre de entre 1 y 30 caracteres.',limite:'Demasiadas apuestas seguidas. Espera un poco.'})[d.error]||'No se pudo guardar tu apuesta. Revisa la conexión.');return}
    const me=await porraMe(),i=porra.votes.findIndex(v=>v.v===me&&v.k===key);if(i>=0)porra.votes[i].p=+p;else porra.votes.push({v:me,n,k:key,p:+p});render();porraLoad(true);
  }catch(e){notice('No se pudo guardar tu apuesta. Revisa la conexión.')}finally{porra.sending=false}
}

/* ===== Publicar el torneo: botón visible en todas las pestañas ===== */
function pubBtn(){
  if(RO||DIR||!CFG.url||(user&&curId&&!curOwn&&!(S.pub&&S.pub.code)))return '';
  const on=S.pub&&S.pub.code;
  return `<button class="pubbtn${on?' on':''}" data-click="pubOpen()" aria-label="${on?'Compartir el torneo':'Publicar el torneo con un enlace'}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="${on?'M15 5l4 4-4 4M19 9H9a5 5 0 0 0-5 5v1':'M12 3v12M7 8l5-5 5 5M5 15v4h14v-4'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${on?'Compartir':'Publicar'}</button>`;
}
async function pubOpen(){
  if(!CFG.url)return notice('Para publicar el torneo hace falta la versión con servidor.');
  if(!sb||!user)return askAccount('share');
  if(!(S.pub&&S.pub.code)){
    if(user&&curId&&!curOwn)return notice('El enlace público lo crea quien organizó el torneo.');
    $('modalBody').innerHTML='<h2>Publicando…</h2><p class="small">Creando el enlace de tu torneo.</p>';$('modal').classList.add('on');
    await publishLink();if(!(S.pub&&S.pub.code))return;
  }
  const u=pubUrl(S.pub.code);let qr='';
  try{await loadQR();const q=qrcode(0,'M');q.addData(u);q.make();qr=q.createDataURL(5,2)}catch(e){}
  $('modalBody').innerHTML=`<h2>Tu torneo está publicado</h2>
  <p class="small">Cualquiera con este enlace ve la clasificación, los partidos y los resultados en directo, sin crear cuenta.</p>
  <label for="pub-u2">Enlace del torneo</label><input id="pub-u2" readonly value="${esc(u)}" data-focus="selectEl(this)">
  <div class="row" style="margin-top:8px"><button data-click="copyLink()">Copiar enlace</button><button class="sec" data-click="pubWhats()">Mandar por WhatsApp</button></div>
  ${qr?`<img class="qrimg" src="${qr}" alt="Código QR del torneo" style="max-width:220px;margin:12px auto 0;display:block">`:''}
  <div class="row" style="margin-top:12px"><button class="sec" data-click="openPub()">Ver la página</button><button class="sec" data-click="pubMore()">Más opciones</button></div>`;
  $('modal').classList.add('on');
}
function pubWhats(){
  const u=pubUrl(S.pub.code),t=`${S.name} · ${S.game}\nSigue el torneo en directo: ${u}`;
  if(navigator.share){navigator.share({text:t}).catch(()=>{});return}
  const a=document.createElement('a');a.href='https://wa.me/?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();
}
function pubMore(){closeModal();HOME=false;S.step=0;render();setTimeout(()=>{const c=$('tt-publico');if(c)c.scrollIntoView({block:'start',behavior:'smooth'})},60)}

/* ===== Asistente para crear un torneo paso a paso ===== */
const WZ_STEPS=['Juego','Nombre','Participantes','Formato','Cuándo','Listo'];
let W=null;
const wzCount=()=>String(W.players||'').split(/[\n,]/).map(x=>x.trim()).filter(Boolean).length;
const wzTeams=()=>Math.floor(wzCount()/(+W.size||1));
function wzRec(){const t=wzTeams();if(W.join)return 'grupos';if(t<=2)return 'eliminacion';if(t<=6)return 'liguilla';if(t<=16)return 'grupos';return 'eliminacion'}
function wizOpen(k){
  const g=k?G.find(x=>x.k==k):null;
  W={step:g?1:0,game:g?g.k:'',gameName:g?g.n:'',name:'',size:g?(+g.size||1):1,join:false,players:'',format:'',when:'turnos',date:fmtLocal(new Date()).slice(0,10),time:'18:00',courts:2,q:''};
  if(g)W.name=wzDefName(g);
  HOME=true;wizRender();
}
function wzDefName(g){return LANG==='en'?trS(shortName(g))+(homeKind(g)=='dep'?' tournament':' cup'):(homeKind(g)=='dep'?'Torneo de ':'Copa de ')+shortName(g)}
function wizClose(){W=null;const d=$('wiz');if(d)d.remove();document.body.classList.remove('wz-on')}
function wizGame(k){const g=G.find(x=>x.k==k);if(!g){W.game='';W.gameName=(($('wz-other')||{}).value||'').trim().slice(0,40);if(!W.gameName)return wzErr('Escribe a qué se juega.');W.name=W.name||((LANG==='en'?'':'Torneo de ')+W.gameName);W.size=1}else{W.game=g.k;W.gameName=g.n;W.size=+g.size||1;W.name=wzDefName(g)}W.step=1;wizRender()}
function wizSet(k,v){if(!W)return;if(k=='size'){const n=+v;if(!S.premium&&!FREE.modes.includes(n))return paywall('Este modo de juego es de la versión Premium.');W.size=n;wizRender();return}
  if(k=='join'||k=='format'||k=='when'){W[k]=k=='join'?v===true||v==='true':v;wizRender();return}
  if(k=='courts'){W.courts=Math.max(1,Math.min(12,+v||1));return}
  W[k]=String(v).slice(0,k=='players'?6000:80);if(k=='players'){const c=$('wz-count');if(c)c.textContent=wzCountText()}}
function wzCountText(){const n=wzCount(),t=wzTeams(),s=+W.size||1;return n?(s>1?`${n} jugadores · ${t} equipo${t==1?'':'s'} de ${s}${n%s?` (sobran ${n%s})`:''}`:`${n} participante${n==1?'':'s'}`):'Todavía no hay nadie'}
function wzErr(t){const e=$('wz-err');if(e)e.textContent=t;else notice(t)}
function wizBack(){if(!W)return;if(W.step==0)return wizClose();W.step--;wizRender()}
function wizGo(i){W.step=+i;wizRender()}
function wizNext(){
  if(!W)return;const s=W.step;
  if(s==0&&!W.gameName)return wzErr('Elige un juego o deporte.');
  if(s==1&&!String(W.name).trim())return wzErr('Ponle un nombre al torneo.');
  if(s==2&&!W.join){const n=wzCount(),sz=+W.size||1;
    if(wzTeams()<2)return wzErr(sz>1?`Hacen falta al menos ${2*sz} jugadores para formar 2 equipos.`:'Escribe al menos 2 participantes, uno por línea.');
    if(n%sz)return wzErr(`Con equipos de ${sz} necesitas un número de jugadores múltiplo de ${sz}. Ahora hay ${n}.`);
    if(!S.premium&&n>FREE.maxPlayers)return paywall(`La versión gratuita permite hasta ${FREE.maxPlayers} participantes.`);
    if(n>256)return wzErr('Máximo 256 participantes.')}
  if(s==2&&!W.format)W.format=wzRec();
  if(s==3&&W.format=='doble'&&!W.join&&wzTeams()<3)return wzErr('La doble eliminación necesita al menos 3 participantes o equipos.');
  W.step=Math.min(WZ_STEPS.length-1,s+1);wizRender();
}
function wzFmtInfo(k){const t=wzTeams(),j=W.join;
  const d={liguilla:['Todos contra todos','Cada uno juega contra todos los demás. Gana quien más puntos sume. Ideal para pocos jugadores.',j||!t?'':`${t*(t-1)/2} partidos`],
    grupos:['Grupos y eliminatoria','Como un mundial: primero grupos y los mejores pasan a una eliminatoria hasta la final.',''],
    eliminacion:['Eliminatoria directa','Cruces a un partido: quien pierde, queda fuera. El más rápido.',j||!t?'':`${Math.max(1,t-1)} partidos`],
    doble:['Doble eliminación','Hay que perder dos veces para quedar fuera: los que pierden pasan a un cuadro de segunda oportunidad.',j||!t?'':`unos ${Math.max(1,2*t-1)} partidos`],
    suizo:['Sistema suizo','Varias rondas contra rivales con los mismos puntos. Nadie queda eliminado. Bueno para muchos jugadores.',j||!t?'':`${Math.max(1,Math.ceil(Math.log2(Math.max(2,t))))} rondas`]};
  return d[k]}
function wizRender(){
  if(!W)return;let el=$('wiz');
  if(!el){el=document.createElement('div');el.id='wiz';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','wz-t');document.body.appendChild(el);document.body.classList.add('wz-on')}
  const s=W.step,n=WZ_STEPS.length;let body='',next='Siguiente';
  if(s==0){
    const q=norm(W.q||''),L=G.filter(g=>!q||norm(g.n+' '+g.al.join(' ')+' '+g.cat).includes(q));
    body=`<h2 id="wz-t">¿A qué se juega?</h2><p class="wz-sub">Elige el videojuego o el deporte. La app ajusta sola los puntos, los equipos y los niveles.</p>
    <input type="search" id="wz-q" placeholder="Busca: EA FC, pádel, Valorant…" value="${esc(W.q||'')}" data-input="wizFilter(this.value)" aria-label="Buscar juego o deporte">
    <div class="wz-games" id="wz-games">${L.map((g,i)=>`<button class="wz-g${W.game==g.k?' on':''}" data-click="wizGame('${g.k}')">${gArt(g,'w'+i)}<span>${esc(shortName(g))}</span></button>`).join('')}</div>
    <details class="wz-other"><summary>¿No está en la lista?</summary><div class="row"><input id="wz-other" maxlength="40" placeholder="Escribe el juego o deporte"><button class="sec" data-click="wizGame('')">Usar este</button></div></details>`;
    next='';
  }else if(s==1){
    body=`<h2 id="wz-t">¿Cómo se llama el torneo?</h2><p class="wz-sub">Es lo que verán todos en la página del torneo.</p>
    <label for="wz-name">Nombre</label><input id="wz-name" maxlength="80" value="${esc(W.name)}" data-input="wizSet('name',this.value)">
    <p class="wz-tip">Ejemplos: «Liga de los viernes», «Copa del barrio», «Torneo de Navidad».</p>`;
  }else if(s==2){
    const sz=+W.size||1;
    body=`<h2 id="wz-t">¿Quién juega?</h2>
    <label>Se juega</label><div class="chips">${Object.entries(MODES).map(([k,l])=>`<div class="chip ${sz==k?'on':''}" data-click="wizSet('size',${k})">${esc(l)}${!S.premium&&!FREE.modes.includes(+k)?LOCK:''}</div>`).join('')}</div>
    <div class="wz-two">
      <button class="wz-opt${!W.join?' on':''}" data-click="wizSet('join',false)"><b>Los escribo yo</b><span>Ya sé quién juega: escribo los nombres.</span></button>
      <button class="wz-opt${W.join?' on':''}" data-click="wizSet('join',true)"><b>Que se apunten con un enlace</b><span>Te damos un enlace para mandar por WhatsApp y cada uno se apunta solo.</span></button>
    </div>
    ${W.join?`<p class="wz-tip">Al terminar publicamos el torneo y abrimos las inscripciones${sz>1?' por equipos: el capitán apunta a su equipo':''}. Cuando estén todos, haces el sorteo. Necesitas una cuenta gratis.</p>`
      :`<label for="wz-players">${sz>1?'Jugadores (uno por línea; los equipos se forman al azar)':'Participantes (uno por línea)'}</label>
      <textarea id="wz-players" rows="8" placeholder="Baruc&#10;Javi&#10;Willy&#10;Nico" data-input="wizSet('players',this.value)">${esc(W.players)}</textarea>
      <p class="wz-count" id="wz-count">${wzCountText()}</p>`}`;
  }else if(s==3){
    const rec=wzRec(),F=W.format||rec;
    body=`<h2 id="wz-t">¿Cómo se juega el torneo?</h2><p class="wz-sub">${W.join?'Te recomendamos grupos y eliminatoria: funciona bien sea cual sea el número de inscritos.':`Con ${wzTeams()} ${+W.size>1?'equipos':'participantes'}, te recomendamos el marcado.`}</p>
    <div class="wz-fmts">${['liguilla','grupos','eliminacion','doble','suizo'].map(k=>{const [t,d,m]=wzFmtInfo(k);return `<button class="wz-opt wz-fmt${F==k?' on':''}" data-click="wizSet('format','${k}')">${fmtIcon(k)}<div><b>${esc(t)}${k==rec?' <i class="wz-rec">Recomendado</i>':''}</b><span>${esc(d)}</span>${m?`<small>${esc(m)}</small>`:''}</div></button>`}).join('')}</div>`;
    if(!W.format)W.format=rec;
  }else if(s==4){
    const o=(k,t,d)=>`<button class="wz-opt${W.when==k?' on':''}" data-click="wizSet('when','${k}')"><b>${t}</b><span>${d}</span></button>`;
    body=`<h2 id="wz-t">¿Cuándo se juega?</h2><p class="wz-sub">Con esto la app ordena los partidos sola.</p>
    <div class="wz-list">${o('turnos','Hoy, uno detrás de otro','Por turnos, sin horas. Ideal con una sola consola o pista.')}${o('hoy','Hoy, con horario','Cada partido con su hora, en una o varias pistas a la vez.')}${o('dias','Otro día','Elige el día y la hora de inicio.')}${o('nada','Sin horario','Los partidos salen en orden y tú decides cuándo se juegan.')}</div>
    ${W.when=='hoy'||W.when=='dias'?`<div class="row" style="margin-top:10px">${W.when=='dias'?`<div><label for="wz-date">Día</label><input id="wz-date" type="date" value="${esc(W.date)}" data-change="wizSet('date',this.value)"></div>`:''}
      <div><label for="wz-time">Hora de inicio</label><input id="wz-time" type="time" value="${esc(W.time)}" data-change="wizSet('time',this.value)"></div>
      <div><label for="wz-courts">Pistas o consolas a la vez</label><select id="wz-courts" data-change="wizSet('courts',this.value)">${[1,2,3,4,5,6,8,10,12].map(c=>`<option ${+W.courts==c?'selected':''}>${c}</option>`).join('')}</select></div></div>`:''}`;
  }else{
    const [ft]=wzFmtInfo(W.format||wzRec()),wn={turnos:'Hoy, por turnos',hoy:`Hoy desde las ${W.time}`,dias:`${fmtDate(W.date)} a las ${W.time}`,nada:'Sin horario'}[W.when];
    const r=(i,k,v)=>`<div class="wz-sum"><span>${k}</span><b>${esc(v)}</b><a href="#" data-click="wizGo(${i});return false">Cambiar</a></div>`;
    body=`<h2 id="wz-t">¡Listo! Repasa tu torneo</h2>
    ${r(0,'Juego',W.gameName)}${r(1,'Nombre',W.name)}${r(2,'Participantes',W.join?'Se apuntan con un enlace':wzCountText())}${r(3,'Formato',ft)}${r(4,'Cuándo',wn)}
    <div class="wz-final">${W.join?`<button data-click="wizFinish('link')">Publicar y abrir inscripciones</button>`:`<button data-click="wizFinish('draw')">Hacer el sorteo</button>`}
    <button class="sec" data-click="wizFinish('config')">Ver todas las opciones antes</button></div>
    <p class="wz-tip">Después podrás cambiar todo: reglas, horario, premios, patrocinadores…</p>`;
    next='';
  }
  el.innerHTML=`<div class="wz-box"><div class="wz-top">${s?`<button class="wz-x" data-click="wizBack()" aria-label="Atrás"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:''}
    <div class="wz-steps" aria-label="Paso ${s+1} de ${n}">${WZ_STEPS.map((t,i)=>`<i class="${i<s?'ok':i==s?'on':''}" title="${t}"></i>`).join('')}</div><span class="wz-n">${s+1} / ${n}</span>
    <button class="wz-x" data-click="wizClose()" aria-label="Cerrar el asistente"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>
    <div class="wz-body">${body}<div class="err" id="wz-err" role="alert"></div></div>
    ${next?`<div class="wz-nav"><button class="sec" data-click="wizBack()">Atrás</button><button data-click="wizNext()">${next}</button></div>`:''}</div>`;
  const f=el.querySelector('#wz-name,#wz-players');if(f&&!f.value)setTimeout(()=>{try{f.focus()}catch(e){}},50);
}
function wizFilter(v){W.q=String(v||'');const q=norm(W.q),box=$('wz-games');if(!box)return;
  box.querySelectorAll('.wz-g').forEach((b,i)=>{const g=G.find(x=>b.getAttribute('data-click').includes("'"+x.k+"'"));b.style.display=!q||(g&&norm(g.n+' '+g.al.join(' ')+' '+g.cat).includes(q))?'':'none'})}
function wizFinish(how){
  if(!W)return;const w=W,g=w.game?G.find(x=>x.k==w.game):null,p=S.premium;
  S=def();S.premium=p;
  if(g){S.game=g.n;applyPreset(g)}else{S.game=w.gameName}
  S.name=String(w.name).trim().slice(0,80)||S.name;S.size=+w.size||1;
  setFmtQuiet(w.format||wzRec());
  if(!w.join)S.players=String(w.players).split(/[\n,]/).map(x=>x.trim()).filter(Boolean).join('\n');
  if(w.when=='turnos')S.cal=Object.assign(calDef(),{auto:true,mode:'hoy',hora:false});
  else if(w.when=='hoy')S.cal=Object.assign(calDef(),{auto:true,mode:'hoy',hora:true,date:fmtLocal(new Date()).slice(0,10),time:w.time||'18:00',courts:+w.courts||1});
  else if(w.when=='dias')S.cal=Object.assign(calDef(),{auto:true,mode:'dias',hora:true,date:w.date,time:w.time||'18:00',courts:+w.courts||1});
  if(w.format=='grupos'&&!w.join){const t=wzTeams();S.groups=t>=24?4:t>=12?3:2}
  if(w.join)S.reg=Object.assign(rg(),{open:true,team:S.size>1,auto:true});
  if(w.when=='dias')S.info=Object.assign(inf(),{start:w.date});
  if(!curOwn||(user&&S.premium)){curId=null;curRev=null;curBase=null;curOwn=true}
  wizClose();HOME=false;homeTouched=true;tutPending=false;S.step=0;save();render();scrollTo(0,0);
  if(how=='draw')setTimeout(()=>drawGo(),250);
  else if(how=='link')setTimeout(()=>pubOpen(),250);
}
function setFmtQuiet(k){if(k=='fases')return;if(!FORMATS[k])return;S.multi=null;S.format=k}
/* ===== Guía «Siguiente paso» para el organizador ===== */
function guideSteps(){
  const hasP=names().length>=2||(S.teams||[]).length>0,drawn=(S.teams||[]).length>0,pub=!!(S.pub&&S.pub.code),done=tournamentDone();
  const L=[{k:'jug',t:'Participantes',done:hasP},{k:'sorteo',t:'Sorteo',done:drawn}];
  if(CFG.url)L.push({k:'pub',t:'Enlace',done:pub});
  L.push({k:'res',t:'Resultados',done:done});
  return L;
}
function guideCard(){
  if(RO||DIR||HOME||S.guideOff)return '';
  const L=guideSteps(),nx=L.find(x=>!x.done);
  const T={jug:['Apunta a los participantes','Escribe los nombres, uno por línea, o abre las inscripciones para que se apunten con un enlace.','Escribir participantes'],
    sorteo:['Haz el sorteo','La app reparte a todos en grupos o cruces y crea los partidos.','Hacer el sorteo'],
    pub:['Publica el enlace del torneo','Mándalo por WhatsApp: todos verán la clasificación y los resultados en directo, sin descargar nada.','Publicar y compartir'],
    res:['Apunta los resultados','Escribe el marcador de cada partido al terminar. La clasificación y los cruces se actualizan solos.','Ir a los partidos']};
  const steps=`<ol class="gd-steps">${L.map(x=>`<li class="${x.done?'ok':x===nx?'on':''}"><i aria-hidden="true">${x.done?'<svg viewBox="0 0 24 24" width="12" height="12"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</i><span>${x.t}</span></li>`).join('')}</ol>`;
  if(!nx)return `<div class="card guide done" id="tt-guide">${steps}<div class="gd-main"><div><b>¡Torneo terminado!</b><p class="small">Comparte el resultado o prepara el de la semana que viene.</p></div><div class="row"><button data-click="shareImg()">Imagen del campeón</button><button class="sec" data-click="dupT()">Duplicar torneo</button></div></div><a href="#" class="gd-off" data-click="guideOff();return false">Ocultar guía</a></div>`;
  const [t,d,b]=T[nx.k];
  return `<div class="card guide" id="tt-guide">${steps}<div class="gd-main"><div><span class="gd-k">Siguiente paso</span><b>${t}</b><p class="small">${d}</p></div><button data-click="guideGo('${nx.k}')">${b}</button></div><a href="#" class="gd-off" data-click="guideOff();return false">Ocultar guía</a></div>`;
}
function guideOff(){S.guideOff=true;save();render()}
function guideGo(k){
  if(k=='jug'){S.step=0;render();setTimeout(()=>{const t=document.querySelector('#tt-part textarea');if(t){t.scrollIntoView({block:'center',behavior:'smooth'});try{t.focus()}catch(e){}}},80);return}
  if(k=='sorteo'){if(S.step!==0){S.step=0;render()}const n=names().length,sz=+S.size||1;if(n<2*sz||n%sz)return guideGo('jug');drawGo();return}
  if(k=='pub')return pubOpen();
  if(k=='res'){const st=(S.matches||[]).length&&!(S.matches||[]).every(played)?2:(S.ko||S.de||S.liga)?3:2;S.step=st;render();setTimeout(()=>{const i=document.querySelector('.view input[type=number]:placeholder-shown, .view input[type=number]');const e=[...document.querySelectorAll('.view input[type=number]')].find(x=>x.value==='');if(e){e.scrollIntoView({block:'center',behavior:'smooth'})}},80)}
}

/* ===== Modo TV: pantalla grande para la tele o el proyector ===== */
const TVQ=(()=>{try{return new URLSearchParams(location.search).get('tv')==='1'}catch(e){return false}})();
let TV=false,tvPage=0,tvRot=null,tvClk=null,tvQR='';
function tvUrl(){const c=RO?ROCODE:(S.pub&&S.pub.code);return c?pubUrl(c):''}
async function tvOpen(){
  closeModal();TV=true;tvPage=0;
  const u=tvUrl();tvQR='';if(u){try{await loadQR();const q=qrcode(0,'M');q.addData(u);q.make();tvQR=q.createDataURL(6,2)}catch(e){tvQR=''}}
  clearInterval(tvRot);tvRot=setInterval(()=>{tvPage++;tvRender()},12000);
  clearInterval(tvClk);tvClk=setInterval(()=>{const c=$('tv-clk');if(c)c.textContent=tvTime()},1000);
  document.body.classList.add('tv-on');applyBrand();tvRender();navSync();liveLoad();
}
function tvClose(){TV=false;setTimeout(applyBrand,0);clearInterval(tvRot);clearInterval(tvClk);const t=$('tv');if(t)t.remove();document.body.classList.remove('tv-on');try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}}
function tvFull(){try{const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen)d.requestFullscreen()}catch(e){}}
function tvNext(){tvPage++;clearInterval(tvRot);tvRot=setInterval(()=>{tvPage++;tvRender()},12000);tvRender()}
const tvTime=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const tvN=id=>{const t=id==null||id===-1?null:team(id);return t?esc(t.name):'Por decidir'};
function tvTable(title,rows,nq,bh){
  return `<div class="tvbox"><h3>${esc(title)}</h3><table class="tvt"><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>${uAbbr()}</th>${bh?'<th>BH</th>':''}<th>Pts</th></tr>
  ${rows.slice(0,12).map((r,i)=>`<tr class="${i<nq?'q':''}"><td>${i+1}</td><td class="l">${tvN(r.id)}</td><td>${r.pj}</td><td>${r.gf-r.gc>0?'+':''}${r.gf-r.gc}</td>${bh?`<td>${r.bh||0}</td>`:''}<td><b>${r.pts}</b></td></tr>`).join('')}</table></div>`;
}
function tvMatch(m,lab){
  const p=played(m),wa=p&&m.sa>m.sb,wb=p&&m.sb>m.sa;
  return `<div class="tvm${p?' done':''}">${lab?`<span class="tvl">${esc(lab)}</span>`:''}<span class="n${wa?' w':''}">${tvN(m.a)}</span><b>${p?`${m.sa} - ${m.sb}`:'vs'}</b><span class="n${wb?' w':''}">${tvN(m.b)}</span></div>`;
}
function tvPages(){
  const P=[],G=(S.groupsList||[]).length,nq=S.format=='grupos'?+S.nextN||0:0;
  const champ=placeIds(1);
  if(champ.done&&champ.ids.length){const p2=placeIds(2),p3=placeIds(3);
    P.push(`<div class="tvchamp"><span>Campeón</span><h1>${champ.ids.map(tvN).join(', ')}</h1>${p2.ids&&p2.ids.length?`<p>Subcampeón: <b>${p2.ids.map(tvN).join(', ')}</b>${p3.ids&&p3.ids.length?` · Tercero: <b>${p3.ids.map(tvN).join(', ')}</b>`:''}</p>`:''}</div>`)}
  if(G&&(S.matches||[]).length){
    const T=S.groupsList.map((_,gi)=>tvTable(S.format=='suizo'?'Clasificación · suizo':S.format=='liguilla'||G==1?'Clasificación':'Grupo '+gl(gi),standings(gi),nq,S.format=='suizo'));
    for(let k=0;k<T.length;k+=2)P.push(`<div class="tvgrid${T.length-k>1?' two':''}">${T.slice(k,k+2).join('')}</div>`)}
  if(S.liga)P.push(`<div class="tvgrid">${tvTable('Nuevo grupo',calc(S.liga.ids,S.liga.matches),S.ko?+S.koTop:0)}</div>`);
  if(S.ko){const R=S.ko,N=R.length,from=Math.max(0,N-4);
    P.push(`<div class="tvbr">${R.slice(from).map((r,k)=>`<div class="tvcol"><h3>${esc(roundName(from+k,N))}</h3>${r.filter(m=>!m.bye).map(m=>tvMatch(m)).join('')}</div>`).join('')}</div>`)}
  if(S.de){const L=allMatches().filter(x=>x.key[0]=='d'),pend=L.filter(x=>!played(x.m)&&x.m.a!=null&&x.m.b!=null),last=L.filter(x=>played(x.m)).slice(-6).reverse();
    P.push(`<div class="tvgrid two"><div class="tvbox"><h3>Próximos · doble eliminación</h3>${pend.slice(0,6).map(x=>tvMatch(x.m,x.lab)).join('')||'<p class="tvmut">Sin partidos pendientes</p>'}</div><div class="tvbox"><h3>Últimos resultados</h3>${last.map(x=>tvMatch(x.m,x.lab)).join('')||'<p class="tvmut">Aún no hay resultados</p>'}</div></div>`)}
  if(S.season&&Array.isArray(S.seasonTable)&&S.seasonTable.length)P.push(`<div class="tvbox"><h3>${esc(S.season)} · temporada</h3><table class="tvt"><tr><th>#</th><th class="l">Jugador</th><th>Torneos</th><th>Títulos</th><th>Pts</th></tr>${S.seasonTable.slice(0,10).map((r,i)=>`<tr class="${i<3?'q':''}"><td>${i+1}</td><td class="l">${esc(r.n)}</td><td>${+r.t||0}</td><td>${+r.w||0}</td><td><b>${+r.p||0}</b></td></tr>`).join('')}</table></div>`);
  if(S.porra&&porra.votes.length){const PT=porraTable().slice(0,10);if(PT.length)P.push(`<div class="tvbox"><h3>Porra · los que más aciertan</h3><table class="tvt"><tr><th>#</th><th class="l">Nombre</th><th>Aciertos</th><th>Jugados</th></tr>${PT.map((r,i)=>`<tr class="${i<3?'q':''}"><td>${i+1}</td><td class="l">${esc(r.n)}</td><td><b>${r.pts}</b></td><td>${r.done}</td></tr>`).join('')}</table></div>`)}
  const pr=prz();if(pr.length)P.push(`<div class="tvbox tvprz"><h3>Premios</h3>${pr.slice(0,8).map(p=>{const w=prizeWho(p),who=w.text?esc(w.text):(w.ids||[]).map(tvN).join(', ');return `<div class="tvp"><b>${esc(prizeTitle(p))}</b><span>${esc(p.text||'')}</span><i>${who||''}</i></div>`}).join('')}</div>`);
  const sp=spn();if(sp.length)P.push(`<div class="tvbox tvsp"><h3>Patrocinadores</h3><div class="tvspl">${sp.slice(0,8).map(s=>`<div>${s.i&&/^data:image\//.test(s.i)?`<img src="${esc(s.i)}" alt="">`:''}<span>${esc(s.n)}</span></div>`).join('')}</div></div>`);
  if(!P.length)P.push(`<div class="tvchamp"><span>${esc(estado().t)}</span><h1>${esc(S.name)}</h1><p>${(S.teams||[]).length||names().length} participantes · Escanea el QR para seguirlo en el móvil</p></div>`);
  return P;
}
function tvSide(){
  const L=allMatches().filter(x=>x.m.a!=null&&x.m.b!=null&&x.m.a!==-1&&x.m.b!==-1);
  const pend=L.filter(x=>!played(x.m)),done=L.filter(x=>played(x.m));
  let now='',title='Próximos partidos';
  const tr=pend.filter(x=>x.m.o).sort((x,y)=>x.m.o-y.m.o);
  if(tr.length){const t0=tr[0].m.o;title='Ahora se juega · Turno '+(+t0);now=tr.filter(x=>x.m.o==t0).map(x=>tvMatch(x.m,x.m.c||x.lab)).join('');
    const nx=tr.find(x=>x.m.o>t0);if(nx)now+=`<p class="tvmut">Después · Turno ${+nx.m.o}</p>`+tr.filter(x=>x.m.o==nx.m.o).slice(0,tvQR?2:3).map(x=>tvMatch(x.m,x.m.c||x.lab)).join('')}
  else{const sc=pend.filter(x=>okDT(x.m.t)).sort(byTime),list=(sc.length?sc:pend).slice(0,tvQR?3:5);now=list.map(x=>tvMatch(x.m,okDT(x.m.t)?x.m.t.slice(11)+(x.m.c?' · '+x.m.c:''):x.lab)).join('')}
  const rec=done.slice().sort((x,y)=>(okDT(y.m.t)&&okDT(x.m.t)?(y.m.t>x.m.t?1:y.m.t<x.m.t?-1:0):0)||((+y.m.o||0)-(+x.m.o||0))||0);
  const last=(rec.some(x=>okDT(x.m.t)||x.m.o)?rec:done.slice().reverse()).slice(0,tvQR?3:5);
  const lv=strSorted().filter(x=>x.l).slice(0,2);
  return `${lv.length?`<div class="tvbox tvlive"><h3>En directo</h3>${lv.map(x=>`<div class="tvls"><span class="sdot"></span><b>${esc(x.s.n)}</b><span>${(+x.l.v||0).toLocaleString('es-ES')} viendo · ${esc(plat(x.s.u).toLowerCase()=='twitch'?x.s.u.replace(/^https?:\/\/(www\.)?/,''):plat(x.s.u))}</span></div>`).join('')}</div>`:''}<div class="tvbox"><h3>${esc(title)}</h3>${now||'<p class="tvmut">No quedan partidos pendientes</p>'}</div>
  <div class="tvbox"><h3>Últimos resultados</h3>${last.map(x=>tvMatch(x.m,x.lab)).join('')||'<p class="tvmut">Aún no hay resultados</p>'}</div>`;
}
function tvRender(){
  if(!TV)return;
  let el=$('tv');if(!el){el=document.createElement('div');el.id='tv';el.setAttribute('role','dialog');el.setAttribute('aria-label','Modo TV');document.body.appendChild(el)}
  let P;try{P=tvPages()}catch(e){P=[`<div class="tvchamp"><h1>${esc(S.name)}</h1></div>`]}
  const k=tvPage%P.length,u=tvUrl(),sp=spn(),i=inf();
  el.innerHTML=`<div class="tvtop">${brand().i?`<img class="tvlogo" src="${brand().i}" alt="">`:''}<div class="tvbrand"><span>TORNEAZO</span><small>${esc(S.game||'')}${i.org?' · '+esc(i.org):''}</small></div><h1>${esc(S.name)}</h1><div class="tvclk" id="tv-clk">${tvTime()}</div>
    <div class="tvbtn"><button class="sec" data-click="tvNext()" aria-label="Siguiente pantalla">Siguiente</button><button class="sec" data-click="tvFull()">Pantalla completa</button>${TVQ?'':'<button class="sec" data-click="tvClose()">Salir</button>'}</div></div>
  <div class="tvmain"><div class="tvpage" key="${k}">${P[k]}</div><aside class="tvside">${tvSide()}${tvQR?`<div class="tvqr"><img src="${tvQR}" alt="Código QR del torneo"><span>Síguelo en tu móvil${S.selfCk&&!(S.teams||[]).length?' y confirma que has venido':''}</span></div>`:''}</aside></div>
  <div class="tvfoot"><div class="tvdots">${P.map((_,j)=>`<i class="${j==k?'on':''}"></i>`).join('')}</div><span>${sp.length?'Patrocinan: '+sp.slice(0,6).map(s=>esc(s.n)).join(' · '):u?esc(u.replace(/^https?:\/\//,'')):'Hecho con TORNEAZO · by JAVI AI'}</span></div>`;
}

/* ===== Calendario de partidos ===== */
let pv='res',calF='all';
const DAYS=LANG==='en'?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['dom','lun','mar','mié','jue','vie','sáb'],MONTHS=LANG==='en'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const okDT=v=>/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v||'');
const p2=n=>String(n).padStart(2,'0');
const fmtLocal=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
function fmtDay(t){const [y,m,d]=t.slice(0,10).split('-').map(Number);return `${DAYS[new Date(y,m-1,d).getDay()]} ${d} ${MONTHS[m-1]}`}
const fmtWhen=t=>okDT(t)?`${fmtDay(t)} · ${t.slice(11)}`:'';
const liveLink=m=>okUrl(m.v)?` <a class="vlink" href="${esc(m.v)}" target="_blank" rel="noopener noreferrer">Directo</a>`:'';
const whenLine=m=>whenLine0(m).replace(/<\/div>$/,liveLink(m)+'</div>')||(okUrl(m.v)?`<div class="small when">${liveLink(m)}</div>`:'');
const whenLine0=m=>okDT(m.t)?`<div class="small when">${esc(fmtWhen(m.t))}${m.c?' · '+esc(String(m.c).slice(0,20)):''}</div>`:m.o?`<div class="small when${m===nextTurnMatch()?' ahora':''}">${m===nextTurnMatch()?'Ahora · ':''}Turno ${+m.o}${m.c?' · '+esc(String(m.c).slice(0,20)):''}</div>`:'';
function nextTurnMatch(){const L=allMatches().filter(x=>x.m.o&&!played(x.m)&&x.m.a!=null&&x.m.b!=null).sort((x,y)=>x.m.o-y.m.o);return L.length?L[0].m:null}
function allMatches(){
  const L=[],G=(S.groupsList||[]).length;
  (S.matches||[]).forEach((m,i)=>L.push({key:'m:'+i,m,ph:S.format=='suizo'?(+m.r||0):0,
    lab:S.format=='suizo'?'Ronda '+((+m.r||0)+1):G>1?(m.g==m.h?'Grupo '+gl(m.g):'Grupo '+gl(m.g)+' vs '+gl(m.h)):''}));
  if(S.liga)S.liga.matches.forEach((m,i)=>L.push({key:'l:'+i,m,ph:100,lab:'Nuevo grupo'}));
  if(S.ko)S.ko.forEach((r,ri)=>r.forEach((m,i)=>{if(!m.bye)L.push({key:`k:${ri}:${i}`,m,ph:200+ri,lab:roundName(ri,S.ko.length)})}));
  if(S.ko&&S.third&&S.k3)L.push({key:'k3',m:S.k3,ph:200+S.ko.length-1,lab:'Tercer puesto'});
  if(S.de)S.de.m.forEach((m,i)=>{if(deReal(m)||(m.a==null||m.b==null)&&m.a!==-1&&m.b!==-1&&!(m.sec=='g'&&m.r))L.push({key:'d:'+i,m,ph:m.sec=='w'?200+m.r:m.sec=='l'?200+m.r+0.5:400+m.r,lab:deName(m)})});
  return L;
}
function matchByKey(k){
  const p=String(k).split(':');
  if(p[0]=='m')return (S.matches||[])[+p[1]];
  if(p[0]=='l')return S.liga&&S.liga.matches[+p[1]];
  if(p[0]=='k3')return S.ko&&S.third?S.k3:null;
  if(p[0]=='d')return S.de&&S.de.m[+p[1]];
  if(p[0]=='k')return S.ko&&S.ko[+p[1]]&&S.ko[+p[1]][+p[2]];
}
const played=m=>m.sa!=null&&m.sb!=null;
const nm2=id=>id==null?'<span class="small">Por definir</span>':tag(id);
const byTime=(a,b)=>String(a.m.t).localeCompare(String(b.m.t))||String(a.m.c||'').localeCompare(String(b.m.c||''));
function nextMatches(n){return allMatches().filter(x=>okDT(x.m.t)&&!played(x.m)).sort(byTime).slice(0,n)}
function setPv(v){pv=v=='cal'?'cal':'res';render()}
function setCalF(v){calF=['all','pend','play'].includes(v)?v:'all';render()}
function viewCal(){
  const L=allMatches(),sch=L.filter(x=>okDT(x.m.t)).sort(byTime),uns=L.filter(x=>!okDT(x.m.t));
  const show=x=>calF=='all'||(calF=='pend'&&!played(x.m))||(calF=='play'&&played(x.m));
  const list=sch.filter(show);
  const row=x=>`<div class="crow"><div class="ctime"><b>${esc(x.m.t.slice(11))}</b>${x.m.c?`<small>${esc(String(x.m.c).slice(0,20))}</small>`:''}</div>
    <div class="cmatch"><div class="tgs">${nm2(x.m.a)} <span class="small">vs</span> ${nm2(x.m.b)}</div>${x.lab?`<div class="small">${esc(x.lab)}</div>`:''}</div>
    <div class="cres">${played(x.m)?`<b>${+x.m.sa}-${+x.m.sb}</b>`:''}</div>
    <button class="sec sm noro" aria-label="Cambiar fecha" data-click="whenForm('${x.key}')">Fecha</button></div>`;
  let h=`<div class="card keepro" id="tt-cal"><h2>Calendario</h2>
    <p class="small">${sch.length} programados · ${uns.length} sin fecha${S.tz?` · Horas de ${esc(S.tz)}`:''}</p>
    <div class="chips"><div class="chip ${calF=='all'?'on':''}" data-click="setCalF('all')">Todos</div><div class="chip ${calF=='pend'?'on':''}" data-click="setCalF('pend')">Por jugar</div><div class="chip ${calF=='play'?'on':''}" data-click="setCalF('play')">Jugados</div></div>
    <div class="row" style="margin-top:12px"><button class="noro" data-click="autoForm()">Programar automáticamente</button><button class="sec" data-click="exportIcs()"${sch.length?'':' disabled style="opacity:.5"'}>Añadir a mi calendario</button></div></div>`;
  if(!list.length)h+=`<div class="card"><p class="small">${sch.length?'No hay partidos con este filtro.':'Todavía no hay partidos con fecha. Usa «Programar automáticamente» o pon la fecha a cada partido.'}</p></div>`;
  let day='';
  list.forEach(x=>{const d=x.m.t.slice(0,10);if(d!==day){if(day)h+='</div>';day=d;h+=`<div class="card cday"><h3>${esc(fmtDay(x.m.t))}</h3>`}h+=row(x)});
  if(day)h+='</div>';
  if(uns.length&&calF!='play')h+=`<div class="card noro"><h3>Sin fecha (${uns.length})</h3>${uns.slice(0,30).map(x=>`<div class="crow"><div class="cmatch"><div class="tgs">${nm2(x.m.a)} <span class="small">vs</span> ${nm2(x.m.b)}</div>${x.lab?`<div class="small">${esc(x.lab)}</div>`:''}</div><button class="sec sm" data-click="whenForm('${x.key}')">Fecha</button></div>`).join('')}${uns.length>30?`<p class="small">…y ${uns.length-30} más. Usa «Programar automáticamente».</p>`:''}</div>`;
  return h;
}
function whenForm(key){
  const m=matchByKey(key);if(!m)return;
  $('modalBody').innerHTML=`<h2>Fecha y directo</h2><p class="small">${m.a==null?'Por definir':esc(team(m.a).name)} vs ${m.b==null?'Por definir':esc(team(m.b).name)}</p>
  <label for="wf-t">Fecha y hora</label><input id="wf-t" type="datetime-local" value="${okDT(m.t)?esc(m.t):''}">
  <label for="wf-c">Campo, pista o sala (opcional)</label><input id="wf-c" maxlength="20" value="${esc(m.c||'')}">
  <label for="wf-v">Enlace del directo de este partido (opcional)</label><input id="wf-v" maxlength="160" placeholder="https://…" value="${esc(m.v||'')}">
  <div class="row" style="margin-top:12px"><button data-click="whenSave('${key}')">Guardar</button>${okDT(m.t)?`<button class="sec" data-click="whenClear('${key}')">Quitar fecha</button>`:''}<button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  $('modal').classList.add('on');
}
function whenSave(key){
  const m=matchByKey(key);if(!m)return;const t=($('wf-t')||{}).value||'',c=(($('wf-c')||{}).value||'').trim().slice(0,20);
  if(t&&!okDT(t))return;
  if(t){m.t=t;S.tz=S.tz||tzName()}else delete m.t;
  if(c)m.c=c;else delete m.c;
  const v=(($('wf-v')||{}).value||'').trim().slice(0,160);if(v&&!okUrl(v))return notice('El enlace del directo tiene que empezar por https://');if(v)m.v=v;else delete m.v;
  save();closeModal();render();
}
function whenClear(key){const m=matchByKey(key);if(m){delete m.t;delete m.c}save();closeModal();render()}
const tzName=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}};
function autoForm(){
  const today=fmtLocal(new Date()).slice(0,10),c=S.cal||{};
  $('modalBody').innerHTML=`<h2>Programar automáticamente</h2>
  <p class="small">Reparte los partidos en el tiempo: nadie juega dos partidos a la vez, cada equipo descansa entre partidos y la eliminatoria va después de los grupos.</p>
  <div class="row"><div><label for="af-d">Primer día</label><input id="af-d" type="date" value="${esc(c.date||today)}"></div>
  <div><label for="af-h">Primera hora</label><input id="af-h" type="time" value="${esc(c.time||'10:00')}"></div></div>
  <div class="row"><div><label for="af-u">Última hora de cada día</label><input id="af-u" type="time" value="${esc(c.until||'22:00')}"></div>
  <div><label for="af-c">Partidos a la vez (campos)</label><select id="af-c">${[1,2,3,4,5,6,7,8].map(n=>`<option ${(c.courts||1)==n?'selected':''}>${n}</option>`).join('')}</select></div></div>
  <div class="row"><div><label for="af-m">Duración (minutos)</label><select id="af-m">${[10,15,20,30,40,45,60,75,90,120].map(n=>`<option ${(c.dur||30)==n?'selected':''}>${n}</option>`).join('')}</select></div>
  <div><label for="af-r">Descanso entre partidos (min)</label><select id="af-r">${[0,5,10,15,20,30,45,60].map(n=>`<option ${(c.gap??c.rest??10)==n?'selected':''}>${n}</option>`).join('')}</select></div></div>
  <label>Qué programar</label><div class="chips"><div class="chip ${c.all?'':'on'}" data-click="autoSet(false)">Solo los que no tienen fecha</div><div class="chip ${c.all?'on':''}" data-click="autoSet(true)">Todos (cambia las fechas)</div></div>
  <div class="err" id="af-m2" role="alert"></div>
  <div class="row" style="margin-top:12px"><button data-click="autoRun()">Programar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  $('modal').classList.add('on');
}
function autoSet(v){S.cal=Object.assign({},S.cal||{},{all:!!v});autoForm()}
function autoRun(){
  const g=id=>($(id)||{}).value||'',o={date:g('af-d'),time:g('af-h'),until:g('af-u'),courts:+g('af-c')||1,dur:+g('af-m')||30,rest:+g('af-r')||0,gap:+g('af-r')||0,days:calDef().days,all:!!(S.cal&&S.cal.all)};
  const e=$('af-m2');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||!/^\d{2}:\d{2}$/.test(o.time)||!/^\d{2}:\d{2}$/.test(o.until)){if(e)e.textContent='Pon el primer día y las horas.';return}
  if(o.until<=o.time){if(e)e.textContent='La última hora debe ser posterior a la primera.';return}
  if(o.dur>((+o.until.slice(0,2))*60+(+o.until.slice(3)))-((+o.time.slice(0,2))*60+(+o.time.slice(3)))){if(e)e.textContent='Un partido no cabe en el horario de un día.';return}
  S.cal=Object.assign(calDef(),{date:o.date,time:o.time,until:o.until,courts:o.courts,dur:o.dur,gap:o.gap,rest:o.rest,all:o.all});
  const n=autoSchedule(o);S.tz=S.tz||tzName();save();closeModal();render();
  if(!n)notice('No hay partidos que programar.');
}
function autoSchedule(o){
  const items=allMatches().filter(x=>o.all||!okDT(x.m.t));if(!items.length)return 0;
  const phases=[...new Set(items.map(x=>x.ph))].sort((a,b)=>a-b),[uh,um]=o.until.split(':').map(Number),[sh,sm]=o.time.split(':').map(Number);
  const dayStart=ms=>{const d=new Date(ms);d.setHours(sh,sm,0,0);return d.getTime()};
  const nextDay=ms=>{const d=new Date(ms);d.setDate(d.getDate()+1);d.setHours(sh,sm,0,0);return d.getTime()};
  const over=ms=>{const lim=new Date(ms);lim.setHours(uh,um,0,0);return ms+o.dur*60000>lim.getTime()};
  const dayOk=ms=>!o.days||o.days.includes(new Date(ms).getDay()),step=(o.dur+(+o.gap||0))*60000;
  const [y,mo,d]=o.date.split('-').map(Number);let slot=new Date(y,mo-1,d,sh,sm,0,0).getTime(),phaseEnd=slot,count=0;
  const lastEnd={},tsOf=t=>new Date(t.replace('T',' ')+':00').getTime();
  allMatches().filter(x=>okDT(x.m.t)&&!items.includes(x)).forEach(x=>{
    const e=tsOf(x.m.t)+o.dur*60000;[x.m.a,x.m.b].forEach(id=>{if(id!=null)lastEnd[id]=Math.max(lastEnd[id]||0,e)});phaseEnd=Math.max(phaseEnd,e)});
  phases.forEach(ph=>{
    const pend=items.filter(x=>x.ph==ph);slot=Math.max(slot,phaseEnd);let guard=0;
    while(pend.length&&guard++<20000){
      if(slot<dayStart(slot)&&new Date(slot).getHours()*60+new Date(slot).getMinutes()<sh*60+sm)slot=dayStart(slot);
      if(over(slot)||!dayOk(slot)){slot=nextDay(slot);continue}
      const busy=new Set();let used=0;
      for(let i=0;i<pend.length&&used<o.courts;i++){
        const m=pend[i].m,a=m.a,b=m.b;
        if((a!=null&&(busy.has(a)||(lastEnd[a]||0)+o.rest*60000>slot))||(b!=null&&(busy.has(b)||(lastEnd[b]||0)+o.rest*60000>slot)))continue;
        m.t=fmtLocal(new Date(slot));m.c=o.courts>1?'Campo '+(used+1):undefined;if(m.c===undefined)delete m.c;
        if(a!=null){busy.add(a);lastEnd[a]=slot+o.dur*60000}if(b!=null){busy.add(b);lastEnd[b]=slot+o.dur*60000}
        phaseEnd=Math.max(phaseEnd,slot+o.dur*60000);used++;count++;pend.splice(i,1);i--;
      }
      slot+=step;
    }
  });
  return count;
}
function icsEsc(t){return String(t).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')}
function icsText(tid){
  const dur=+((S.cal||{}).dur)||30,L=allMatches().filter(x=>okDT(x.m.t)&&(tid==null||x.m.a===tid||x.m.b===tid)).sort(byTime),nmT=id=>id==null?'Por definir':String((team(id)||{}).name||'?');
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const loc=t=>t.replace(/[-:]/g,'')+'00';
  const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TORNEAZO//JAVI AI//ES','CALSCALE:GREGORIAN','X-WR-CALNAME:'+icsEsc(S.name||'Torneo')];
  L.forEach(x=>{const st=new Date(x.m.t.replace('T',' ')+':00'),en=new Date(st.getTime()+dur*60000);
    out.push('BEGIN:VEVENT','UID:'+x.key.replace(/:/g,'-')+'-'+(ROCODE||'local')+'@torneazo','DTSTAMP:'+stamp,'DTSTART:'+loc(x.m.t),'DTEND:'+loc(fmtLocal(en)),
      'SUMMARY:'+icsEsc(`${nmT(x.m.a)} vs ${nmT(x.m.b)} · ${S.name||'Torneo'}`));
    if(x.m.c)out.push('LOCATION:'+icsEsc(x.m.c));
    if(x.lab)out.push('DESCRIPTION:'+icsEsc(x.lab));
    out.push('END:VEVENT')});
  out.push('END:VCALENDAR');return out.join('\r\n')+'\r\n';
}
function exportIcs(tid){
  tid=tid==null||tid===''?null:+tid;
  if(!allMatches().some(x=>okDT(x.m.t)&&(tid==null||x.m.a===tid||x.m.b===tid)))return notice('Todavía no hay partidos con fecha.');
  const blob=new Blob([icsText(tid)],{type:'text/calendar;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=(String(S.name||'torneo').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'torneo')+'.ics';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
/* ===== Inscripciones con enlace ===== */
let regs=[],regAt=0,regBusy=false,regInfo=null,regLock=0;
const rg=()=>Object.assign({open:false,deadline:'',max:0,contact:false,level:false,auto:false,team:false,msg:''},S.reg||{});
const okUuid=x=>/^[0-9a-f-]{36}$/i.test(String(x));
function setReg(k,v){
  const r=rg();if(!(k in r))return;
  r[k]=k=='max'?Math.max(0,Math.min(500,Math.floor(+v)||0)):(k=='open'||k=='contact'||k=='level'||k=='auto'||k=='team')?!!v:String(v).slice(0,k=='msg'?200:10);
  S.reg=r;save();render();
}
async function loadRegs(){
  if(!sb||!user||!S.pub||!S.pub.id||regBusy)return;regBusy=true;
  try{
    const r=await sb.from('registrations').select('id,name,contact,level,status,imported,created_at,members').eq('tournament_id',S.pub.id).order('created_at',{ascending:true});
    regAt=Date.now();
    if(!r.error){const nuevo=r.data||[],cambio=JSON.stringify(nuevo)!==JSON.stringify(regs);regs=nuevo;
      const a=document.activeElement;if(cambio&&!RO&&S.step==0&&!(a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()}
  }catch(e){}finally{regBusy=false}
}
async function regSet(id,st){
  if(!okUuid(id)||!['pending','approved','rejected'].includes(st))return;
  await sb.from('registrations').update({status:st}).eq('id',id);regAt=0;await loadRegs();render();
}
async function regDel(id){if(!okUuid(id))return;await sb.from('registrations').delete().eq('id',id);regAt=0;await loadRegs();render()}
async function regImport(){
  const todo=regs.filter(r=>r.status=='approved'&&!r.imported);
  if(!todo.length)return notice('No hay inscripciones aprobadas nuevas.');
  const have=new Set(allP().map(p=>p.n.toLowerCase())),lines=rawNames();let add=0;
  const marcados=[];
  const size=+S.size||1,bad=[];
  if(todo.some(r=>Array.isArray(r.members))&&lines.length%size)return notice(`Para añadir equipos inscritos, la lista de participantes tiene que tener un número de jugadores múltiplo de ${size}. Ahora hay ${lines.length}.`);
  todo.forEach(r=>{if(!Array.isArray(r.members))return;const M=r.members.map(x=>String(x).replace(/[:=*,]/g,'').trim()).filter(Boolean);
    if(M.length!==size||M.some(x=>have.has(x.toLowerCase()))){bad.push(r.name);return}
    M.forEach(x=>{lines.push(x);have.add(x.toLowerCase())});add+=M.length;S.tnames=S.tnames||{};S.tnames[M[0].toLowerCase()]=String(r.name).slice(0,30);S.teamReg=true;marcados.push(r.id)});
  todo.forEach(r=>{if(Array.isArray(r.members))return;const n=String(r.name).replace(/[:=*]/g,'').trim();if(!n)return;
    if(!have.has(n.toLowerCase())){lines.push(n);have.add(n.toLowerCase());add++}
    if(r.level&&r.level<=lvN()){S.lvl=S.lvl||{};S.lvl[n.toLowerCase()]=r.level}
    marcados.push(r.id)});
  S.players=lines.join('\n');
  if(marcados.length)await sb.from('registrations').update({imported:true}).in('id',marcados);
  save();regAt=0;await loadRegs();render();
  notice(`Añadidos ${add} participante${add==1?'':'s'} a la lista. Ya puedes hacer el sorteo.`+(bad.length?` No se han añadido ${bad.length} equipo${bad.length==1?'':'s'} (${bad.join(', ')}): no tienen ${size} jugadores o alguno ya estaba en la lista.`:''));
}
const regSt={pending:['Pendiente',''],approved:['Aprobada','live'],rejected:['Rechazada','']};
function regCard(){
  if(!CFG.url)return '';
  if(!(S.pub&&S.pub.code))return `<div class="card" id="tt-inscr"><h2>Inscripciones</h2><p class="small">Los jugadores se apuntan desde la página pública del torneo, sin crear cuenta. Primero crea el enlace público.</p><div class="row"><button data-click="pubOpen()">${user?'Publicar el torneo':'Entrar para publicar'}</button></div></div>`;
  const r=rg(),ap=regs.filter(x=>x.status=='approved').length,pe=regs.filter(x=>x.status=='pending').length,nuevos=regs.filter(x=>x.status=='approved'&&!x.imported).length;
  const chips=(k,a,b)=>`<div class="chips"><div class="chip ${r[k]?'on':''}" data-click="setReg('${k}',true)">${a}</div><div class="chip ${!r[k]?'on':''}" data-click="setReg('${k}',false)">${b}</div></div>`;
  return `<div class="card" id="tt-inscr"><h2>Inscripciones</h2>
  <p class="small">Cada jugador se apunta desde el enlace público, sin cuenta. Tú ves la lista, apruebas y la pasas a los participantes.</p>
  <label>Inscripciones</label>${chips('open','Abiertas','Cerradas')}
  <div class="row"><div><label for="rg-d">Fecha límite</label><input id="rg-d" type="date" value="${esc(r.deadline)}" data-change="setReg('deadline',this.value)"></div>
  <div><label for="rg-m">Máximo (0 = sin límite)</label><input id="rg-m" type="number" min="0" max="500" value="${+r.max||0}" data-change="setReg('max',this.value)"></div></div>
  ${+S.size>1?`<label>Se inscriben</label>${chips('team','Por equipos','Jugador a jugador')}<p class="small" style="margin-top:0">${r.team?`El capitán apunta el nombre del equipo y a sus ${+S.size} jugadores. Al pasarlos a participantes, cada equipo se queda junto.`:'Cada jugador se apunta solo y el sorteo forma los equipos.'}</p>`:''}
  <label>Pedir contacto (email, Discord…)</label>${chips('contact','Sí','No')}
  <label>Pedir nivel en ${esc(S.game||'el juego')}</label>${chips('level','Sí','No')}
  <label>Aprobación</label>${chips('auto','Automática','La reviso yo')}
  <label for="rg-g">Mensaje para los jugadores</label><input id="rg-g" maxlength="200" placeholder="Ej.: Trae tu mando. Entrada 3 €." value="${esc(r.msg)}" data-change="setReg('msg',this.value)">
  <h3>Lista de inscritos</h3>
  <p class="small">${regs.length} en total · ${ap} aprobados · ${pe} pendientes</p>
  ${regs.length?regs.filter(x=>okUuid(x.id)).map(x=>`<div class="trow"><div style="min-width:0;flex:1"><b>${esc(x.name)}</b> <span class="st ${regSt[x.status]?regSt[x.status][1]:''}">${esc((regSt[x.status]||['?'])[0])}</span>${x.imported?' <span class="small">· ya en la lista</span>':''}
    ${Array.isArray(x.members)&&x.members.length?`<div class="small">${x.members.map(esc).join(' · ')}</div>`:''}<div class="small" style="overflow-wrap:anywhere">${x.contact?esc(x.contact):''}${x.level?`${x.contact?' · ':''}Nivel: ${esc(lvLabel(x.level))}`:''}</div></div>
    ${x.status!='approved'?`<button class="sm" data-click="regSet('${x.id}','approved')">Aprobar</button>`:''}${x.status!='rejected'?`<button class="sec sm" data-click="regSet('${x.id}','rejected')">Rechazar</button>`:''}<button class="sec sm" aria-label="Quitar a ${esc(x.name)}" data-click="regDel('${x.id}')">Quitar</button></div>`).join(''):'<p class="small">Todavía no hay nadie apuntado.</p>'}
  <div class="row" style="margin-top:12px"><button ${nuevos?'':'disabled style="opacity:.5"'} data-click="regImport()">Añadir aprobados a los participantes${nuevos?' ('+nuevos+')':''}</button><button class="sec" data-click="loadRegs()">Actualizar lista</button></div></div>`;
}
function regPublicCard(){
  const r=rg(),done=lsGet('torneazo_reg_'+ROCODE);
  if(!r.open&&!done)return '';
  const dl=/^\d{4}-\d{2}-\d{2}$/.test(r.deadline||'')?r.deadline:'',cnt=regInfo&&regInfo.count!=null?+regInfo.count:null;
  const late=dl&&new Date().toISOString().slice(0,10)>dl,full=+r.max>0&&cnt!=null&&cnt>=+r.max;
  const head=`<div class="card regform" id="tt-inscripcion"><h2>Inscripción</h2>${r.msg?`<p style="white-space:pre-line">${esc(r.msg)}</p>`:''}
    <p class="small">${cnt!=null?`Inscritos: ${cnt}${+r.max>0?' de '+(+r.max):''}`:''}${dl?`${cnt!=null?' · ':''}Hasta el ${esc(fmtDate(dl))}`:''}</p>`;
  if(done)return head+`<p><b>Ya te has apuntado.</b> ${esc(done)}</p></div>`;
  if(!r.open||late)return head+'<p class="small">Las inscripciones están cerradas.</p></div>';
  if(full)return head+'<p class="small">El torneo está completo.</p></div>';
  if(r.team&&+S.size>1)return head+`<label for="rg-n">Nombre del equipo</label><input id="rg-n" maxlength="40">
    ${Array.from({length:+S.size},(_,i)=>`<label for="rg-p${i}">${i?'Jugador '+(i+1):'Jugador 1 (capitán)'}</label><input id="rg-p${i}" maxlength="40">`).join('')}
    ${r.contact?'<label for="rg-c">Contacto del capitán (email, Discord o teléfono)</label><input id="rg-c" maxlength="80">':''}
    <div class="err" id="rg-m" role="alert"></div><button data-click="regTeamSubmit()">Apuntar al equipo</button>
    <p class="small">El organizador verá estos datos para organizar el torneo.</p></div>`;
  return head+`<label for="rg-n">Tu nombre o apodo</label><input id="rg-n" maxlength="40" autocomplete="nickname">
    ${r.contact?'<label for="rg-c">Contacto (email, Discord o teléfono)</label><input id="rg-c" maxlength="80">':''}
    ${r.level?`<label for="rg-l">Tu nivel en ${esc(S.game)}</label><select id="rg-l"><option value="0">No lo sé</option>${lvList().map((x,i)=>`<option value="${i+1}">${esc(x)}</option>`).join('')}</select>`:''}
    <div class="err" id="rg-m" role="alert"></div><button data-click="regSubmit()">Apuntarme</button>
    <p class="small">El organizador verá estos datos para organizar el torneo.</p></div>`;
}
async function loadRegInfo(){
  try{const r=await sb.rpc('inscripcion_info',{p_code:ROCODE});const antes=regInfo&&regInfo.count;regInfo=r.data||null;return (regInfo&&regInfo.count)!==antes}catch(e){return false}
}
async function regSubmit(){
  const g=id=>($(id)||{}).value||'',n=g('rg-n').trim(),c=g('rg-c').trim(),l=+(g('rg-l')||0),m=$('rg-m');
  if(!n){if(m)m.textContent='Escribe tu nombre o apodo.';return}
  if(Date.now()<regLock)return;regLock=Date.now()+3000;
  const r=await sb.rpc('inscribirse',{p_code:ROCODE,p_name:n,p_contact:c||null,p_level:l>0?l:null}),d=r.data||{};
  const E={codigo:'Este enlace ya no es válido.',cerrado:'Las inscripciones están cerradas.',plazo:'El plazo de inscripción ha terminado.',nombre:'Escribe un nombre de entre 1 y 40 caracteres.',lleno:'El torneo está completo.',duplicado:'Ese nombre ya está inscrito. Usa otro.',limite:'Demasiados intentos. Prueba más tarde.'};
  if(r.error||!d.ok){const m2=$('rg-m');if(m2)m2.textContent=E[d.error]||'No se pudo completar. Inténtalo de nuevo.';return}
  lsSet('torneazo_reg_'+ROCODE,d.status=='approved'?'Tu plaza está confirmada.':'El organizador la revisará y te confirmará.');
  await loadRegInfo();render();
}

function setTeamReg(v){S.teamReg=!!v;save();render()}
async function regTeamSubmit(){
  const g=id=>(($(id)||{}).value||'').trim(),n=g('rg-n'),c=g('rg-c'),m=$('rg-m'),size=+S.size||1;
  const M=Array.from({length:size},(_,i)=>g('rg-p'+i));
  if(!n){if(m)m.textContent='Escribe el nombre del equipo.';return}
  if(M.some(x=>!x)){if(m)m.textContent=`Escribe los ${size} jugadores.`;return}
  if(M.some(x=>/[:=*,]/.test(x))){if(m)m.textContent='Los nombres no pueden llevar «:», «=», «*» ni comas.';return}
  if(new Set(M.map(x=>x.toLowerCase())).size!==M.length){if(m)m.textContent='Hay un jugador repetido.';return}
  if(Date.now()<regLock)return;regLock=Date.now()+3000;
  const r=await sb.rpc('inscribir_equipo',{p_code:ROCODE,p_team:n,p_members:M,p_contact:c||null}),d=r.data||{};
  const E={codigo:'Este enlace ya no es válido.',cerrado:'Las inscripciones están cerradas.',plazo:'El plazo de inscripción ha terminado.',nombre:'Escribe un nombre de equipo de entre 1 y 40 caracteres.',jugadores:'Revisa los nombres de los jugadores.',lleno:'El torneo está completo.',duplicado:'Ya hay un equipo con ese nombre. Usa otro.',limite:'Demasiados intentos. Espera un poco y vuelve a probar.'};
  if(r.error||!d.ok){if(m)m.textContent=E[d.error]||'No se pudo completar. Inténtalo de nuevo.';return}
  lsSet('torneazo_reg_'+ROCODE,d.status=='approved'?'La plaza de tu equipo está confirmada.':'El organizador revisará la inscripción de tu equipo y os confirmará.');
  await loadRegInfo();render();
}

/* ===== Directorio de torneos públicos, denuncias y moderación ===== */
let dir={items:[],q:'',estado:'all',game:'',loading:false,end:false,err:false,started:false};
const DIR_E={all:'Todos',open:'Inscripciones abiertas',live:'En curso',next:'Próximos',done:'Finalizados'};
const DIR_S={next:'Próximo',live:'En curso',done:'Finalizado'};
const okCode=c=>/^[a-z0-9]{10,16}$/.test(String(c||''));
function viewDir(){
  const games=[['','Todos los juegos']].concat(G.map(g=>[g.k,g.n])).concat([['otros','Otros']]);
  let h=`<div class="card" id="tt-dir"><h2>Torneos públicos</h2>
    <p class="small">Encuentra torneos abiertos, mira cómo van y apúntate. Solo salen los que sus organizadores han querido mostrar.</p>
    <label for="d-q">Buscar</label><input id="d-q" type="search" maxlength="60" placeholder="Nombre, juego u organizador" value="${esc(dir.q)}" data-change="dirSet('q',this.value)">
    <label for="d-g">Juego</label><select id="d-g" data-change="dirSet('game',this.value)">${games.map(([k,n])=>`<option value="${esc(k)}" ${dir.game==k?'selected':''}>${esc(n)}</option>`).join('')}</select>
    <div class="chips" style="margin-top:10px">${Object.entries(DIR_E).map(([k,l])=>`<div class="chip ${dir.estado==k?'on':''}" data-click="dirSet('estado','${k}')">${l}</div>`).join('')}</div></div>`;
  h+=dir.items.map(i=>{
    const est=DIR_S[i.estado]?i.estado:'next',abiertas=i.reg_open&&est!='done',f=fmtDate(i.start),n=+i.n||0;
    return `<div class="card dcard"><div class="dtop"><h3>${esc(i.name)}</h3><span class="st ${est=='live'?'live':est=='done'?'done':''}">${DIR_S[est]}</span></div>
      <div class="small">${esc(i.game)}${i.org?' · '+esc(i.org):''}${f?' · '+esc(f):''}${n?` · ${n} participantes`:''}</div>
      ${i.descr?`<p style="margin:8px 0">${esc(i.descr)}</p>`:''}
      ${abiertas?`<div style="margin:6px 0"><span class="st live">Inscripciones abiertas</span> <span class="small">${+i.reg_count||0}${+i.reg_max>0?' de '+(+i.reg_max):''} inscritos</span></div>`:''}
      <a class="btnlink" href="${esc(location.pathname)}?t=${i.code}">Ver torneo</a></div>`}).join('');
  if(dir.loading)h+='<div class="card"><p class="small">Cargando…</p></div>';
  else if(dir.err)h+='<div class="card"><p class="small bad">No se pudo cargar el directorio. Inténtalo de nuevo más tarde.</p></div>';
  else if(!dir.items.length&&dir.started)h+='<div class="card"><p class="small">No hay torneos con estos filtros. Prueba con otra búsqueda o crea el tuyo.</p></div>';
  if(!dir.loading&&!dir.end&&dir.items.length)h+='<div class="row"><button class="sec" data-click="dirMore()">Ver más torneos</button></div>';
  return h;
}
async function dirLoad(reset){
  if(dir.loading||!sb)return;dir.loading=true;dir.started=true;if(reset){dir.items=[];dir.end=false}dir.err=false;render();
  try{
    const r=await sb.rpc('directorio',{p_q:dir.q,p_estado:dir.estado,p_game:dir.game,p_limit:20,p_offset:dir.items.length});
    if(r.error||!Array.isArray(r.data))dir.err=true;
    else{dir.items=dir.items.concat(r.data.filter(i=>i&&okCode(i.code)));if(r.data.length<20)dir.end=true}
  }catch(e){dir.err=true}
  dir.loading=false;render();
}
function dirSet(k,v){if(!['q','estado','game'].includes(k))return;dir[k]=String(v).slice(0,60);dirLoad(true)}
function dirMore(){if(!dir.end)dirLoad(false)}
async function initDir(){
  document.title='Torneos públicos · TORNEAZO';
  if(!CFG.url||!window.supabase){dir.err=true;dir.started=true;return render()}
  sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  await dirLoad(true);
}
function reportOpen(){
  $('modalBody').innerHTML=`<h2>Denunciar este torneo</h2><p class="small">Si el torneo tiene contenido inapropiado, es spam o suplanta a alguien, cuéntanoslo. Si varias personas lo denuncian, se oculta hasta que lo revisemos.</p>
  <label for="rp-m">Motivo</label><select id="rp-m"><option value="inapropiado">Contenido inapropiado</option><option value="spam">Spam o publicidad</option><option value="suplantacion">Suplanta a alguien</option><option value="otro">Otro</option></select>
  <label for="rp-d">Detalles (opcional)</label><textarea id="rp-d" maxlength="200" style="min-height:70px"></textarea>
  <div class="err" id="rp-e" role="alert"></div>
  <div class="row"><button data-click="reportSend()">Enviar denuncia</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  $('modal').classList.add('on');
}
async function reportSend(){
  const g=id=>($(id)||{}).value||'',e=$('rp-e');
  const r=await sb.rpc('reportar_torneo',{p_code:ROCODE,p_motivo:g('rp-m'),p_detalle:g('rp-d').trim().slice(0,200)||null}),d=r.data||{};
  if(r.error||!d.ok){if(e)e.textContent=d.error=='limite'?'Demasiados intentos. Prueba más tarde.':'No se pudo enviar. Inténtalo de nuevo.';return}
  $('modalBody').innerHTML='<h2>Gracias</h2><p>Hemos recibido tu denuncia y la revisaremos.</p><button data-click="closeModal()">Cerrar</button>';
}
async function modForm(msg){
  const r=await sb.rpc('moderacion_lista');
  if(r.error||!Array.isArray(r.data))return notice('No tienes permiso o no se pudo cargar.');
  $('modalBody').innerHTML=`<h2>Moderación</h2><p class="small">Torneos denunciados u ocultos. Con 3 denuncias de personas distintas se ocultan solos.</p>${msg?`<p class="small">${esc(msg)}</p>`:''}
  <div class="lvlist">${r.data.length?r.data.filter(x=>okCode(x.code)).map(x=>`<div class="pz card"><b>${esc(x.name)}</b> <span class="st ${x.hidden?'':'live'}">${x.hidden?'Oculto':'Visible'}</span>
    <div class="small">${esc(x.game||'')} · ${+x.report_count||0} denuncias${x.motivos?' · '+esc(x.motivos):''}</div>${x.detalles?`<div class="small">${esc(x.detalles)}</div>`:''}
    <div class="row" style="margin-top:8px"><a class="btnlink" target="_blank" rel="noopener" href="${esc(location.pathname)}?t=${x.code}">Ver</a>${x.hidden?`<button data-click="modSet('${x.code}',false)">Mostrar</button>`:`<button class="sec" data-click="modSet('${x.code}',true)">Ocultar</button>`}</div></div>`).join(''):'<p class="small">No hay denuncias.</p>'}</div>
  <div class="row" style="margin-top:12px"><button class="sec" data-click="accountHome()">Volver</button></div>`;
  $('modal').classList.add('on');
}
async function modSet(code,hide){
  if(!okCode(code))return;
  const r=await sb.rpc('moderar',{p_code:code,p_hidden:!!hide});
  modForm(r.error?'No se pudo cambiar.':'');
}
/* ===== Cuentas de usuario, nube y seguridad ===== */
// Se rellena con los datos PÚBLICOS del proyecto Supabase (la clave "anon" es pública por diseño;
// la seguridad real está en las reglas RLS de supabase/migrations). NUNCA pongas aquí la service_role.
const _c=window.APP_CONFIG||{};
const CFG={url:_c.supabaseUrl||'',key:_c.supabaseAnonKey||'',pro:_c.proUrl||'',proAnual:_c.proUrlAnual||'',portal:_c.portalUrl||'',captcha:_c.turnstileSiteKey||'',vapid:_c.vapidPublicKey||''};
const TERMS='2026-11-11';
if(window.APP_CONFIG&&'serviceWorker' in navigator&&location.protocol.indexOf('http')==0)navigator.serviceWorker.register('sw.js').catch(()=>{});
let sb=null,user=null,profile=null,authMode='login',authLock=0,saveT=null;
const okAv=a=>typeof a=='string'&&a.length<40000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(a);
const avImg=(a,sz)=>okAv(a)?`<img src="${a}" alt="" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;vertical-align:middle;animation:none;filter:none">`:`<span style="display:inline-flex;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--line);align-items:center;justify-content:center;font-weight:800;color:var(--ac);font-size:${sz*.5|0}px;vertical-align:middle">${esc((((profile&&profile.display_name)||(user&&user.email)||'?')[0]||'?').toUpperCase())}</span>`;
const acctLabel=()=>user?avImg(profile&&profile.avatar,22)+' '+esc((profile&&profile.display_name)||user.email.split('@')[0]):(S.demoName?esc(S.demoName):'Entrar');
async function initAuth(){
  if(!CFG.url||!window.supabase)return;
  sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const {data}=await sb.auth.getSession();user=data.session?data.session.user:null;
  sb.auth.onAuthStateChange((ev,ses)=>{user=ses?ses.user:null;profile=null;if(ev=='PASSWORD_RECOVERY'){afterLogin().then(()=>{$('modal').classList.add('on');pwForm()});return}afterLogin()});
  await afterLogin();window.__authReady=true;if(!user&&hasWork())lsSet('torneazo_guest','1');
}
async function afterLogin(){
  if(sb&&user){
    const p=await sb.from('profiles').select('display_name,is_premium,avatar,is_admin').eq('id',user.id).maybeSingle();
    profile=p.data;S.premium=!!(profile&&profile.is_premium);
    await listT();
    if(!demoBackup&&!curId&&lsGet('torneazo_guest')=='1'&&hasWork()){await guestMerge();render();if(sb&&(COORG||lsGet('torneazo_coorg')))coorgJoin();return}
    const want=lsGet('torneazo_cur_'+user.id),pick=myT.find(x=>x.id==want)||myT[0];
    if(!demoBackup&&pick)await loadT(pick.id);else if(!pick)curId=null;
    if(HOME&&!homeTouched&&(S.teams||[]).length)HOME=false;
  }else if(sb){S.premium=false;curId=null;myT=[]}
  render();
  if(sb&&(COORG||lsGet('torneazo_coorg')))coorgJoin();
}
let curId=null,myT=[];
async function listT(){const l=await sb.from('tournaments').select('id,name,updated_at,owner_id').order('updated_at',{ascending:false});myT=(l.data||[]).map(x=>({...x,own:!user||x.owner_id===user.id}))}
async function loadT(id){
  const t=await sb.from('tournaments').select('id,data,public_code,listed,hidden,updated_at,owner_id,edit_code').eq('id',id).maybeSingle();
  if(!t.data||!t.data.data)return false;
  curRev=t.data.updated_at;curBase=JSON.stringify(t.data.data);curOwn=!user||t.data.owner_id===user.id;curEdit=t.data.edit_code||null;orgAt=0;orgList=[];
  const premium=S.premium;S=Object.assign(def(),t.data.data);S.premium=premium;S.pub=t.data.public_code?{code:t.data.public_code,id:t.data.id,listed:!!t.data.listed,hidden:!!t.data.hidden}:null;
  curId=t.data.id;if(user)lsSet('torneazo_cur_'+user.id,curId);try{localStorage.setItem('torneazo',JSON.stringify(S))}catch(e){}return true;
}
async function cloudPush(force){
  if(!sb||!user||RO||DIR)return;const d=Object.assign({},S);delete d.premium;
  try{d.dir={estado:estado().c,n:(S.teams||[]).length}}catch(e){}
  if(!curId&&!force&&!(S.teams||[]).length&&!names().length)return null;
  const cur=curId?await sb.from('tournaments').select('id,public_code').eq('id',curId).maybeSingle():{};
  const row={name:String(S.name).slice(0,80),data:d};
  if(cur.data){
    pushing=true;
    try{
      let r=curRev?await sb.from('tournaments').update(row).eq('id',cur.data.id).eq('updated_at',curRev).select('updated_at').maybeSingle():await sb.from('tournaments').update(row).eq('id',cur.data.id).select('updated_at').maybeSingle();
      if(!r.error&&!r.data){
        const rem=await sb.from('tournaments').select('data,updated_at').eq('id',cur.data.id).maybeSingle();
        if(rem.data){const m=merge3(JSON.parse(curBase||'{}'),d,rem.data.data);applyRemote(m);row.data=m;
          r=await sb.from('tournaments').update(row).eq('id',cur.data.id).eq('updated_at',rem.data.updated_at).select('updated_at').maybeSingle()}
      }
      if(r.data){curRev=r.data.updated_at;curBase=JSON.stringify(row.data);notifyTurn();dcSync()}
    }finally{pushing=false}
    return cur.data}
  const ins=await sb.from('tournaments').insert(row).select('id,public_code,updated_at').maybeSingle();
  if(ins.data){curId=ins.data.id;curRev=ins.data.updated_at;curBase=JSON.stringify(d);curOwn=true;curEdit=null;lsSet('torneazo_cur_'+user.id,curId)}return ins.data;
}
function cloudSave(){
  if(!sb||!user||RO||DIR)return;clearTimeout(saveT);
  saveT=setTimeout(()=>{saveT=null;cloudPush().catch(()=>{})},1200);
}
/* ===== Página pública ===== */
const pubUrl=c=>location.origin+location.pathname+'?t='+c;
const newCode=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);return Array.from(a,x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('')};
async function publishLink(){
  if(!sb||!user)return askAccount('share');
  const row=await cloudPush(true).catch(()=>null);if(!row)return notice('No se pudo guardar el torneo. Inténtalo de nuevo.');
  const code=row.public_code||newCode();
  const r=await sb.from('tournaments').update({public_code:code}).eq('id',row.id);
  if(r.error)return notice('No se pudo crear el enlace. Inténtalo de nuevo.');
  S.pub={code,id:row.id,listed:false};save();render();
}
async function unpublishLink(){
  if(curId)await sb.from('tournaments').update({public_code:null,listed:false}).eq('id',curId);
  S.pub=null;save();render();
}
async function setListed(v){
  if(!sb||!user||!S.pub||!S.pub.id)return;
  await cloudPush().catch(()=>{});
  const r=await sb.from('tournaments').update({listed:!!v}).eq('id',S.pub.id);
  if(r.error)return notice('No se pudo cambiar. Inténtalo de nuevo.');
  S.pub.listed=!!v;save();render();
}
const embedCode=()=>`<iframe src="${pubUrl(S.pub.code)}" title="${String(S.name).replace(/[<>"&]/g,'')}" style="width:100%;max-width:720px;height:820px;border:0;border-radius:12px" loading="lazy"></iframe>`;
function copyEmbed(){
  const t=embedCode();
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>notice('Código copiado. Pégalo en tu web.'),()=>{const i=$('pub-emb');if(i){i.focus();i.select()}});
}
function copyLink(){
  const u=pubUrl(S.pub.code);
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>notice('Enlace copiado. ¡Pégalo en WhatsApp o en tu Discord!'),()=>{const i=$('pub-u');if(i){i.focus();i.select()}});
}
function pubCard(){
  if(!CFG.url)return '';
  if(user&&curId&&!curOwn)return `<div class="card" id="tt-publico"><h2><span class="stepn">4</span>Página pública</h2>${S.pub&&S.pub.code?`<label for="pub-u">Enlace del torneo</label><input id="pub-u" readonly value="${esc(pubUrl(S.pub.code))}" data-focus="selectEl(this)">
    <div class="row" style="margin-top:6px"><button data-click="copyLink()">Copiar enlace</button><button class="sec" data-click="qrOpen()">Código QR</button><button class="sec" data-click="openPub()">Ver página</button></div>`:'<p class="small">El creador del torneo todavía no lo ha compartido.</p>'}</div>`;
  const on=S.pub&&S.pub.code;
  return `<div class="card" id="tt-publico"><h2><span class="stepn">4</span>Página pública</h2>
  <p class="small">Comparte un enlace para que cualquiera siga el torneo en directo (clasificación, partidos, eliminatoria y premios) sin crear cuenta. Se actualiza solo cuando tú anotas resultados.</p>
  ${on?`<label for="pub-u">Enlace del torneo</label><input id="pub-u" readonly value="${esc(pubUrl(S.pub.code))}" data-focus="selectEl(this)">
    <p class="small">Cualquiera que tenga este enlace verá los nombres, los resultados y los premios.</p>
    <p class="small">Para la tele del local o un proyector, abre en su navegador: <b style="overflow-wrap:anywhere">${esc(pubUrl(S.pub.code))}&amp;tv=1</b> (se actualiza solo).</p>
    <label>Directorio de torneos públicos</label><div class="chips"><div class="chip ${S.pub.listed?'on':''}" data-click="setListed(true)">Mostrar mi torneo</div><div class="chip ${!S.pub.listed?'on':''}" data-click="setListed(false)">No mostrar</div></div>
    <p class="small">Si lo muestras, cualquiera podrá encontrarlo en «Torneos públicos» y abrirlo. Si recibe denuncias, se oculta hasta que se revise.</p>
    ${brandCard()}
    <label>Resultados de los jugadores</label><div class="chips"><div class="chip ${S.selfRep?'on':''}" data-click="setSelfRep(true)">Pueden enviarlos</div><div class="chip ${!S.selfRep?'on':''}" data-click="setSelfRep(false)">Solo yo</div></div>
    <p class="small">Si lo activas, desde la página pública cualquiera puede enviar el resultado de un partido. No cuenta hasta que tú lo aceptes en «Partidos».</p>
    <label>Porra del público</label><div class="chips"><div class="chip ${S.porra?'on':''}" data-click="setPorra(true)">Sí</div><div class="chip ${!S.porra?'on':''}" data-click="setPorra(false)">No</div></div>
    <p class="small">Si la activas, en la página del torneo el público apuesta quién gana cada partido (sin dinero) y hay una clasificación de acertantes.</p>
    ${arbCard()}
    ${S.pub.hidden?`<p class="small bad">Tu torneo está oculto porque ha recibido denuncias y está en revisión. Escribe a ${esc((window.APP_CONFIG||{}).contactEmail||'soporte')}.</p>`:''}
    <details style="margin:10px 0"><summary class="small" style="cursor:pointer">Insertar en tu web</summary>
    <p class="small">Pega este código en tu web o blog y el torneo se verá dentro, actualizado solo.</p>
    <textarea id="pub-emb" readonly style="min-height:70px" data-focus="selectEl(this)">${esc(embedCode())}</textarea>
    <div class="row" style="margin-top:6px"><button class="sec" data-click="copyEmbed()">Copiar código</button></div></details>
    <div class="row"><button data-click="copyLink()">Copiar enlace</button><button class="sec" data-click="qrOpen()">Código QR</button><button class="sec" data-click="openPub()">Ver página</button><button class="sec" data-click="unpublishLink()">Dejar de compartir</button></div>`
  :`<div class="row"><button data-click="pubOpen()">${user?'Publicar el torneo':'Entrar para publicar'}</button></div>`}</div>`;
}
function openAuth(){
  if(user){accountHome();
  }else if(!CFG.url){
    $('modalBody').innerHTML=`<h2>Cuenta (demostración)</h2><p class="small">En esta demo no hay servidor: no se guardan contraseñas ni datos fuera de este dispositivo. En la versión real, el registro verifica el email y los torneos se guardan en tu cuenta.</p>
    <label for="dn">Tu apodo</label><input id="dn" maxlength="24" value="${esc(S.demoName||'')}" autocomplete="nickname">
    <div class="row" style="margin-top:12px"><button data-click="saveDemoName()">Guardar</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
  }else authForm();
  $('modal').classList.add('on');
}
function authForm(msg=''){
  const reg=authMode=='register';
  $('modalBody').innerHTML=`<h2>${reg?'Crear cuenta':'Entrar'}</h2>
  ${reg?'<label for="au-n">Apodo</label><input id="au-n" maxlength="24" autocomplete="nickname">':''}
  <label for="au-e">Email</label><input id="au-e" type="email" maxlength="254" autocomplete="email">
  <label for="au-p">Contraseña ${reg?'(mínimo 10 caracteres)':''}</label><input id="au-p" type="password" maxlength="72" autocomplete="${reg?'new-password':'current-password'}">
  ${reg?'<label style="display:flex;gap:8px;align-items:flex-start;color:var(--tx)"><input id="au-t" type="checkbox" style="width:auto;margin-top:3px"><span>Tengo 14 años o más y acepto las <a href="'+LEGAL.terms+'" target="_blank" rel="noopener" style="color:var(--ac)">condiciones de uso</a> y la <a href="'+LEGAL.priv+'" target="_blank" rel="noopener" style="color:var(--ac)">política de privacidad</a></span></label>':''}
  <div id="au-c" style="margin-top:8px"></div>
  <div class="err" id="au-m" role="alert">${msg}</div>
  <div class="row"><button data-click="doAuth()">${reg?'Registrarme':'Entrar'}</button><button class="sec" data-click="closeModal()">Cancelar</button></div>
  <p class="small" style="margin-top:12px"><a href="#" style="color:var(--ac)" data-click="authSwitch('${reg?'login':'register'}');return false">${reg?'Ya tengo cuenta':'Crear una cuenta'}</a>
  ${reg?'':' · <a href="#" style="color:var(--mut)" data-click="resetPw();return false">Olvidé mi contraseña</a>'}</p>`;
  capInit();
}
let capId=null,capToken='';
function capOpt(){const t=capToken;capToken='';if(capId!==null&&window.turnstile)try{window.turnstile.reset(capId)}catch(e){}return t?{captchaToken:t}:{}}
function capInit(){
  const box=$('au-c');if(!CFG.captcha||!box)return;capId=null;
  const go=()=>{capId=window.turnstile.render(box,{sitekey:CFG.captcha,theme:'dark',callback:t=>{capToken=t},'expired-callback':()=>{capToken=''}})};
  if(window.turnstile)return go();
  const sc=document.createElement('script');sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';sc.async=true;sc.onload=go;document.head.appendChild(sc);
}
async function exportData(){
  const t=await sb.from('tournaments').select('*');
  const blob=new Blob([JSON.stringify({email:user.email,perfil:profile,torneos:t.data||[]},null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mis-datos-torneazo.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function askDelete(){
  $('modalBody').innerHTML=`<h2>Borrar mi cuenta</h2><p>Se borran para siempre tu cuenta y todos tus torneos. Si pagas Premium, cancela antes la suscripción.</p>
  <label for="del">Escribe BORRAR para confirmar</label><input id="del" autocomplete="off">
  <div class="err" id="del-m" role="alert"></div>
  <div class="row"><button data-click="delAccount()">Borrar definitivamente</button><button class="sec" data-click="closeModal()">Cancelar</button></div>`;
}
async function delAccount(){
  if($('del').value.trim()!=='BORRAR'){$('del-m').textContent='Escribe BORRAR en mayúsculas.';return}
  const r=await sb.rpc('borrar_mi_cuenta');
  if(r.error){$('del-m').textContent='No se pudo borrar. Inténtalo de nuevo.';return}
  try{localStorage.removeItem('torneazo')}catch(e){}
  await sb.auth.signOut();S=def();closeModal();render();
}
const okEmail=e=>/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(e)&&e.length<=254;
const okPw=p=>p.length>=10&&p.length<=72&&/[a-z]/i.test(p)&&/\d/.test(p);
async function pwned(p){
  try{
    const b=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(p));
    const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
    const c=new AbortController();setTimeout(()=>c.abort(),4000);
    const r=await fetch('https://api.pwnedpasswords.com/range/'+h.slice(0,5),{signal:c.signal,headers:{'Add-Padding':'true'}});
    if(!r.ok)return false;
    const t=await r.text(),s=h.slice(5);
    return t.split('\n').some(l=>{const[x,n]=l.trim().split(':');return x===s&&+n>0});
  }catch(_){return false}
}
const PW_LEAK='Esa contraseña aparece en filtraciones de datos conocidas. Elige otra distinta.';
async function doAuth(){
  const m=$('au-m'),e=$('au-e').value.trim().toLowerCase(),p=$('au-p').value,reg=authMode=='register';
  if(Date.now()<authLock){m.textContent='Espera unos segundos antes de reintentar.';return}
  if(!okEmail(e)){m.textContent='Escribe un email válido.';return}
  if(reg&&!okPw(p)){m.textContent='La contraseña necesita 10 o más caracteres, con letras y números.';return}
  if(reg&&!$('au-t').checked){m.textContent='Para crear la cuenta debes tener 14 años o más y aceptar las condiciones de uso y la política de privacidad.';return}
  if(reg&&await pwned(p)){m.textContent=PW_LEAK;return}
  authLock=Date.now()+3000;
  try{
    if(reg){const n=($('au-n').value||'').trim().slice(0,24)||e.split('@')[0];
      const r=await sb.auth.signUp({email:e,password:p,options:{data:{display_name:n,accepted_terms_at:new Date().toISOString(),terms_version:TERMS},emailRedirectTo:location.origin+location.pathname,...capOpt()}});
      if(r.error)throw r.error;
      $('modalBody').innerHTML='<h2>Revisa tu email</h2><p>Te hemos enviado un enlace para confirmar la cuenta.</p><button data-click="closeModal()">Vale</button>';
    }else{const r=await sb.auth.signInWithPassword({email:e,password:p,options:capOpt()});
      if(r.error)throw r.error;closeModal()}
  }catch(x){m.textContent=reg?'No se pudo crear la cuenta. Revisa los datos o prueba a entrar.':'Email o contraseña incorrectos.'}
}
async function resetPw(){
  const e=($('au-e').value||'').trim().toLowerCase();
  if(!okEmail(e)){$('au-m').textContent='Escribe tu email arriba.';return}
  await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname,...capOpt()});
  $('au-m').innerHTML='<span class="ok">Si el email existe, recibirás un enlace.</span>';
}
async function logout(all){await sb.auth.signOut({scope:all?'global':'local'});try{localStorage.removeItem('torneazo_guest')}catch(e){}closeModal()}

/* ===== Perfil de usuario ===== */
let pendAv;
const done=m=>{$('modalBody').innerHTML=`<h2>Listo</h2><p>${m}</p><button data-click="accountHome()">Vale</button>`};
function accountHome(){
  const nm=esc((profile&&profile.display_name)||user.email.split('@')[0]);
  $('modalBody').innerHTML=`<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">${avImg(profile&&profile.avatar,56)}
    <div style="min-width:0"><h2 style="margin:0">${nm}</h2><div class="small" style="overflow-wrap:anywhere">${esc(user.email)}</div></div></div>
  <p class="small">${S.premium?'Plan Premium activo.':'Plan gratuito.'} Tus torneos se guardan en tu cuenta.</p>
  <div class="row" style="margin-bottom:8px"><button data-click="myTorneos()">Mis torneos (${myT.length})</button><button class="sec" data-click="playersOpen()">Jugadores</button></div>
  <div class="row" style="margin-bottom:8px"><button class="sec" data-click="profForm()">Editar perfil</button><button class="sec" data-click="pwForm()">Contraseña</button></div>
  <div class="row" style="margin-bottom:8px"><button class="sec" data-click="mailForm()">Cambiar email</button><button class="sec" data-click="exportData()">Descargar mis datos</button></div>
  ${S.premium&&CFG.portal?'<div class="row" style="margin-bottom:8px"><button class="sec" data-click="openPortal()">Gestionar suscripción</button></div>':''}
  <div class="row"><button class="sec" data-click="logout()">Cerrar sesión</button><button class="sec" data-click="logout(true)">Salir en todos los dispositivos</button></div>
  ${profile&&profile.is_admin?'<div class="row" style="margin-top:8px"><button class="sec" data-click="adminOpen()">Panel de administración</button><button class="sec" data-click="modForm()">Moderación</button></div>':''}
  <div class="row" style="margin-top:10px"><button data-click="closeModal()">Cerrar</button></div>
  <p class="small" style="margin-top:14px"><a href="#" style="color:#ff8a80" data-click="askDelete();return false">Borrar mi cuenta y mis datos</a> · <a href="${LEGAL.priv}" target="_blank" rel="noopener" style="color:var(--mut)">Privacidad</a> · <a href="${LEGAL.terms}" target="_blank" rel="noopener" style="color:var(--mut)">Condiciones</a> · <a href="#" style="color:var(--mut)" data-click="tutoOpen(0);return false">Tutorial</a> · <a href="#" style="color:var(--mut)" data-click="showNews(true);return false">Novedades</a></p>`;
}
function profForm(){
  pendAv=undefined;
  $('modalBody').innerHTML=`<h2>Editar perfil</h2>
  <div style="display:flex;gap:12px;align-items:center"><span id="pv">${avImg(profile&&profile.avatar,72)}</span>
    <div><input id="pf-f" type="file" accept="image/jpeg,image/png,image/webp" style="display:none" data-change="pickAv(this)">
    <button class="sec" data-click="clickEl('pf-f')">Cambiar foto</button> <button class="sec" data-click="rmAv()">Quitar</button></div></div>
  <label for="pf-n">Apodo</label><input id="pf-n" maxlength="24" autocomplete="nickname" value="${esc((profile&&profile.display_name)||'')}">
  <div class="err" id="pf-m" role="alert"></div>
  <div class="row"><button data-click="saveProf()">Guardar</button><button class="sec" data-click="accountHome()">Volver</button></div>`;
}
function pickAv(inp){
  const f=inp.files&&inp.files[0],m=$('pf-m');if(!f)return;
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6){m.textContent='Elige una imagen JPG, PNG o WebP de menos de 8 MB.';return}
  const r=new FileReader();
  r.onload=()=>{const img=new Image();
    img.onload=()=>{const z=160,c=document.createElement('canvas');c.width=c.height=z;const k=Math.min(img.width,img.height);
      c.getContext('2d').drawImage(img,(img.width-k)/2,(img.height-k)/2,k,k,0,0,z,z);
      pendAv=c.toDataURL('image/jpeg',.82);$('pv').innerHTML=avImg(pendAv,72);m.textContent=''};
    img.onerror=()=>{m.textContent='No se pudo leer la imagen.'};img.src=r.result};
  r.readAsDataURL(f);
}
function rmAv(){pendAv='';$('pv').innerHTML=avImg('',72)}
async function saveProf(){
  const n=$('pf-n').value.trim(),m=$('pf-m');
  if(n.length<1||n.length>24){m.textContent='El apodo debe tener entre 1 y 24 caracteres.';return}
  const row={display_name:n};if(pendAv!==undefined)row.avatar=pendAv===''?null:pendAv;
  const r=await sb.from('profiles').update(row).eq('id',user.id);
  if(r.error){m.textContent='No se pudo guardar. Inténtalo de nuevo.';return}
  profile=Object.assign({},profile,row);render();accountHome();
}
function pwForm(){
  $('modalBody').innerHTML=`<h2>Cambiar contraseña</h2>
  <label for="pw1">Nueva contraseña (10 o más caracteres, con letras y números)</label><input id="pw1" type="password" maxlength="72" autocomplete="new-password">
  <label for="pw2">Repítela</label><input id="pw2" type="password" maxlength="72" autocomplete="new-password">
  <div class="err" id="pw-m" role="alert"></div>
  <div class="row"><button data-click="savePw()">Cambiar</button><button class="sec" data-click="${user?'accountHome()':'closeModal()'}">Cancelar</button></div>`;
}
async function savePw(){
  const a=$('pw1').value,b=$('pw2').value,m=$('pw-m');
  if(!okPw(a)){m.textContent='La contraseña necesita 10 o más caracteres, con letras y números.';return}
  if(a!==b){m.textContent='Las dos contraseñas no coinciden.';return}
  if(await pwned(a)){m.textContent=PW_LEAK;return}
  const r=await sb.auth.updateUser({password:a});
  if(r.error){m.textContent='No se pudo cambiar. Si hace tiempo que entraste, cierra sesión, vuelve a entrar e inténtalo otra vez.';return}
  done('Tu contraseña se ha cambiado.');
}
function mailForm(){
  $('modalBody').innerHTML=`<h2>Cambiar email</h2><p class="small">Ahora: ${esc(user.email)}. Te enviaremos un enlace de confirmación.</p>
  <label for="nm-e">Nuevo email</label><input id="nm-e" type="email" maxlength="254" autocomplete="email">
  <div class="err" id="nm-m" role="alert"></div>
  <div class="row"><button data-click="saveMail()">Cambiar</button><button class="sec" data-click="accountHome()">Cancelar</button></div>`;
}
async function saveMail(){
  const e=$('nm-e').value.trim().toLowerCase(),m=$('nm-m');
  if(!okEmail(e)){m.textContent='Escribe un email válido.';return}
  const r=await sb.auth.updateUser({email:e},{emailRedirectTo:location.origin+location.pathname});
  if(r.error){m.textContent='No se pudo cambiar el email. Inténtalo de nuevo.';return}
  done('Revisa tu correo: te hemos enviado un enlace para confirmar el cambio (puede que también al email anterior).');
}

/* ===== Celebración ===== */
function afterRender(){
  const c=document.querySelector('.champ');
  if(c){const k=c.textContent;if(window._cel!==k){window._cel=k;if(!firstRender&&!demoBackup&&multiLast())confetti()}}
  firstRender=false;
  if(RO)document.querySelectorAll('#app input,#app select,#app textarea,#app button').forEach(e=>{if(!e.classList.contains('backbtn')&&!e.closest('.regform')&&(!e.closest('.keepro')||e.classList.contains('noro')))e.disabled=true});
  if(!RO&&S.step==0&&sb&&user&&S.pub&&S.pub.id&&Date.now()-regAt>20000)loadRegs();
  if(!RO&&!DIR&&sb&&user&&curId&&curOwn&&Date.now()-orgAt>30000)orgLoad();
  if(!RO&&(S.step==2||S.step==3)&&sb&&user&&S.pub&&S.pub.id&&(S.selfRep||S.arbOn)&&Date.now()-rresAt>20000)loadRes();
}
function confetti(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:20';
  cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);const g=cv.getContext('2d'),cols=['#9BEA1C','#F2F5EF','#6BB300','#C8FF5A'];
  const P=Array.from({length:140},()=>({x:innerWidth/2,y:innerHeight*.35,vx:(Math.random()-.5)*16,vy:-Math.random()*15-3,s:5+Math.random()*7,c:cols[Math.random()*4|0],r:Math.random()*6}));
  let f=0;(function t(){g.clearRect(0,0,cv.width,cv.height);
    P.forEach(p=>{p.vy+=.36;p.x+=p.vx;p.y+=p.vy;p.r+=.2;g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);g.restore()});
    if(++f<120)requestAnimationFrame(t);else cv.remove()})();
}

/* ===== Versiones, novedades y tutorial ===== */
const APP_VERSION='1.43.1';
const vcmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let remote=null,lastCheck=0;
async function loadVersions(){
  try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return null;
    const v=await r.json();if(!v||!/^\d+\.\d+\.\d+$/.test(String(v.version))||!Array.isArray(v.historial))return null;remote=v;return v}catch(e){return null}
}
async function checkUpdate(force){
  if(!window.APP_CONFIG)return;
  if(!force&&Date.now()-lastCheck<3e5)return;lastCheck=Date.now();
  const v=await loadVersions();if(v&&vcmp(v.version,APP_VERSION)>0)showUpdateBar(v);
}
function showUpdateBar(v){
  if($('upd'))return;const d=document.createElement('div');d.id='upd';d.className='upd';d.setAttribute('role','status');
  d.innerHTML=`<span>Hay una versión nueva de TORNEAZO (${esc(v.version)}).</span><button data-click="showNews(false,true)">Ver cambios</button><button class="sec" data-click="applyUpdate()">Actualizar</button>`;
  document.body.appendChild(d);
}
async function applyUpdate(){
  /* Espera a que la versión nueva esté instalada del todo antes de recargar: si se recarga mientras se instala,
     en iPhone se cortan las descargas y la app se queda en negro. */
  const b=$('upd');if(b)b.innerHTML='<span>Actualizando TORNEAZO…</span>';
  let done=false;const go=()=>{if(done)return;done=true;location.reload()};
  try{
    const reg='serviceWorker' in navigator?await navigator.serviceWorker.getRegistration():null;
    if(reg){
      navigator.serviceWorker.addEventListener('controllerchange',()=>setTimeout(go,300),{once:true});
      await reg.update().catch(()=>{});
      if(reg.waiting)reg.waiting.postMessage('skip');
      if(reg.installing||reg.waiting){setTimeout(go,12000);return}
    }
  }catch(e){}
  go();
}
function newsHtml(list){return list.map(e=>`<h3>Versión ${esc(e.version)} · ${esc(e.fecha||'')}</h3><ul>${(e.cambios||[]).map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`).join('')}
function showNews(all,pending){
  const h=(remote&&remote.historial)||[];
  if(!h.length){$('modalBody').innerHTML='<h2>Novedades</h2><p class="small">No se pudieron cargar. Comprueba tu conexión.</p><button data-click="closeModal()">Cerrar</button>';$('modal').classList.add('on');return}
  const seen=lsGet('torneazo_seen')||'0.0.0';
  let list=all?h.slice(0,5):pending?h.filter(e=>vcmp(e.version,APP_VERSION)>0):h.filter(e=>vcmp(e.version,seen)>0&&vcmp(e.version,APP_VERSION)<=0);
  if(!list.length)list=h.slice(0,1);
  $('modalBody').innerHTML=`<h2>${pending?'Qué cambia en la nueva versión':'Novedades'}</h2><div class="news">${newsHtml(list)}</div>
    <div class="row">${pending?'<button data-click="applyUpdate()">Actualizar ahora</button><button class="sec" data-click="closeModal()">Más tarde</button>':'<button data-click="closeNews()">Entendido</button>'}</div>`;
  $('modal').classList.add('on');
}
function closeNews(){lsSet('torneazo_seen',APP_VERSION);closeModal()}
const TOUR=[
 {t:'Bienvenido a TORNEAZO',p:'Organiza sorteos y torneos de videojuegos en un momento: grupos al azar, partidos cruzados y una eliminatoria final. Te enseño la app paso a paso, con un torneo de ejemplo que no se guarda.'},
 {el:'#tt-datos',t:'Nombre y juego',p:'Ponle nombre a tu torneo y escribe a qué juego se juega.'},
 {el:'#tt-juego',t:'Juego o deporte',p:'Escribe el juego o deporte (Fortnite, FIFA, LoL, fútbol, baloncesto, pádel, ajedrez…) y la app lo reconoce: ajusta sola el tamaño de los equipos, los puntos, los empates y los niveles de experiencia propios de ese juego.'},
 {el:'#tt-modo',t:'Modo de juego',p:'Individual, dúo, trío, escuadrón o equipos de 5. Si juegas en equipos, TORNEAZO los forma al azar. Los modos con candado son Premium.'},
 {el:'#tt-formato',t:'Formato del torneo',p:'Grupos + eliminatoria (como un mundial), liguilla (todos contra todos), sistema suizo (por rondas, sin eliminar a nadie) o eliminación directa.'},
 {el:'#tt-cruzado',t:'Partidos cruzados',p:'Con «Contra otros grupos (cruzado)» nadie juega contra los de su propio grupo: cada jugador se enfrenta a rivales de los demás grupos. Elige cuántos. Solo sale con el formato «grupos + eliminatoria».'},
 {el:'#tt-reglas',t:'Reglas del torneo',p:'Cambia los puntos por victoria y por empate, elige si los partidos de grupo son solo de ida o de ida y vuelta, y cómo se decide un empate en la eliminatoria (por penaltis o no se permite).'},
 {el:'#tt-part',t:'Participantes y sorteo',p:'Escribe un nombre por línea, o separados por comas. Pon un * al final para marcar un cabeza de serie. Con «Lo armo yo» no hay sorteo al azar: los equipos salen del orden de tu lista. En gratis caben hasta 32.'},
 {el:'#tt-niveles',t:'Niveles de experiencia',p:'Dale a cada participante su nivel según el juego (por ejemplo Oro en LoL o Avanzado en pádel). Con «Equilibrado por nivel» el sorteo reparte los mejores y los que empiezan para que los equipos queden parejos.'},
 {el:'#tt-sorteo',t:'Haz el sorteo',p:'Pulsa «Hacer sorteo» y TORNEAZO reparte a todos al azar en grupos o equipos. Ahora verás cómo queda con 8 jugadores de ejemplo.'},
 {stage:'sorteo',el:'#tt-sort',t:'El resultado del sorteo',p:'Aquí ves cómo han quedado los grupos. Si no te convence, pulsa «Repetir sorteo». Cuando te guste, pulsa «Ver partidos».'},
 {stage:'sorteo',el:'#tt-equipo',t:'Personaliza tus equipos',p:'«Editar» te deja cambiar el nombre, el color y el escudo de cada equipo y marcarlo como cabeza de serie (CS). Con el selector de la derecha lo pasas a otro grupo.'},
 {stage:'partidos',el:'#tt-cruces',t:'Anota los resultados',p:'Cada cruce entre grupos tiene sus partidos. Escribe el marcador de cada uno; con cada resultado se actualiza todo solo. Aquí quedan algunos sin jugar.'},
 {stage:'calendario',el:'#tt-cal',t:'Calendario de partidos',p:'En «Partidos › Calendario» ves todos los partidos ordenados por día y hora. Pulsa «Programar automáticamente» y la app reparte los partidos en el tiempo, sin que nadie juegue dos a la vez y con descanso entre partidos. También puedes poner la fecha de cada partido a mano, o añadirlos a tu calendario del móvil.'},
 {stage:'partidos',el:'#tt-tabla',t:'La clasificación',p:'La tabla de cada grupo se calcula sola con los puntos (3 por victoria, 1 por empate). Los jugadores que pasan de fase salen en verde.'},
 {stage:'fase',el:'#tt-sigfase',t:'Siguiente fase',p:'Cuando acaban todos los partidos, elige cuántos pasan por grupo, cuántos «mejores del resto» añades, y si la siguiente fase es una eliminatoria o un nuevo grupo. Luego pulsa «Generar siguiente fase».'},
 {stage:'ko',el:'#tt-ko',t:'La eliminatoria',p:'Se arma el cuadro con los clasificados. Anota cada marcador y el ganador pasa solo a la ronda siguiente. En eliminatoria no puede haber empate.'},
 {stage:'champ',el:'.champ',t:'¡El campeón!',p:'Al terminar la final sale el campeón. Puedes compartir los resultados con Premium.'},
 {stage:'premios',el:'#tt-premios',t:'Premios',p:'En la pestaña «Premios» pones lo que se lleva cada uno: por posición (campeón, subcampeón…), por objetivos (más goles, mejor defensa…) o lo que tú quieras, como «mejor jugador». Los de posición y objetivos se asignan solos con los resultados.'},
 {el:'#tt-acct',t:'Tu cuenta',p:'Con una cuenta guardas tus torneos y los recuperas desde otro móvil. Aquí cambias tu foto, tu apodo y tu contraseña.'},
 {el:'#tt-help',t:'Ayuda cuando quieras',p:'Este botón «?» repite el tutorial. Abajo, en «Novedades», verás qué cambia en cada versión.'},
 {t:'¡Listo para empezar!',p:'Escribe tus participantes y pulsa «Hacer sorteo». ¡Que gane el mejor!'}];
function demoStage(stage){
  if(!demoBackup){
    demoBackup=S;
    S=Object.assign(def(),{premium:demoBackup.premium,name:'Torneo de ejemplo',game:'FIFA',size:1,format:'grupos',groups:2,pairing:'cruzado',rivals:2,nextN:2,nextExtra:0,nextKind:'ko',players:'Ana\nBruno\nCarla\nDavid\nElena\nFede\nGema\nHugo'});
    draw();demoBase=JSON.stringify(S);
  }
  S=Object.assign(def(),JSON.parse(demoBase),{premium:demoBackup.premium});
  const score=n=>S.matches.forEach((m,i)=>{if(i<n){m.sa=(i*7+3)%4;m.sb=(i*5+1)%3}});
  pv=stage=='calendario'?'cal':'res';
  if(stage=='sorteo')S.step=1;
  else if(stage=='calendario'){score(5);S.step=2;const d=new Date();d.setDate(d.getDate()+1);autoSchedule({date:fmtLocal(d).slice(0,10),time:'10:00',until:'20:00',courts:2,dur:30,rest:15,all:true});S.tz=tzName()}
  else if(stage=='partidos'){score(S.matches.length-3);S.step=2}
  else{score(S.matches.length);S.step=2;
    if(stage=='ko'||stage=='champ'||stage=='premios'){genNext();
      if(stage=='champ'||stage=='premios')for(let k=0;k<4;k++){S.ko.forEach(rd=>rd.forEach(m=>{if(m.a!=null&&m.b!=null&&!m.bye&&m.sa==null){m.sa=2;m.sb=1}}));resolveKO()}
      if(stage=='premios'){S.prizes=[{id:'d1',kind:'pos',n:1,text:'Trofeo y 50 €'},{id:'d2',kind:'pos',n:2,text:'Medalla'},{id:'d3',kind:'obj',obj:'gf',text:'Camiseta del torneo'},{id:'d4',kind:'libre',title:'Mejor jugador',text:'Auriculares',who:'t:0'}];S.step=4}}}
  render();
}
function demoExit(){if(!demoBackup)return;pv='res';S=demoBackup;demoBackup=null;demoBase=null;render()}
let tutI=-1;
function tutoOpen(i){
  closeModal();if(S.step!==0){S.step=0;render()}
  tutI=Math.max(0,Math.min(TOUR.length-1,+i||0));tutShow();navSync();
}
function tutShow(){
  if(tutI<0)return;const s=TOUR[tutI],last=tutI==TOUR.length-1;let box=$('tut');
  if(s.stage)demoStage(s.stage);else if(demoBackup)demoExit();
  if(!box){box=document.createElement('div');box.id='tut';box.className='tut';
    box.innerHTML='<div class="tut-hole"></div><div class="tut-card" role="dialog" aria-modal="true" aria-labelledby="tutT"></div>';document.body.appendChild(box)}
  const hole=box.querySelector('.tut-hole'),card=box.querySelector('.tut-card'),el=s.el?document.querySelector(s.el):null;
  card.classList.remove('top');
  if(el){
    el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect(),pad=6;
    hole.style.cssText=`display:block;top:${r.top-pad}px;left:${r.left-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px`;
    box.classList.add('on-el');if(r.top+r.height/2>innerHeight/2)card.classList.add('top');
  }else{hole.style.display='none';box.classList.remove('on-el')}
  card.innerHTML=`<button class="tut-x" data-tut="skip" aria-label="Cerrar el tutorial"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><div class="kicker">Paso ${tutI+1} de ${TOUR.length}</div><h2 id="tutT">${esc(s.t)}</h2><p>${esc(s.p)}</p>
    <div class="tut-dots" aria-hidden="true">${TOUR.map((_,k)=>`<i class="${k==tutI?'on':''}"></i>`).join('')}</div>
    <div class="tut-btns">${tutI?'<button class="sec" data-tut="prev">Atrás</button>':'<button class="sec" data-tut="skip">Saltar</button>'}<span></span><button data-tut="next">${last?'Empezar':'Siguiente'}</button></div>`;
  card.querySelector('[data-tut="next"]').focus({preventScroll:true});
}
function tutoEnd(){
  tutI=-1;demoExit();const b=$('tut');if(b)b.remove();lsSet('torneazo_tuto','1');lsSet('torneazo_seen',APP_VERSION);
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-tut]');if(!b||tutI<0)return;
  const k=b.dataset.tut;if(k=='skip')return tutoEnd();
  if(k=='prev')tutI=Math.max(0,tutI-1);else if(tutI==TOUR.length-1)return tutoEnd();else tutI++;
  tutShow();
});
document.addEventListener('keydown',e=>{
  if(tutI<0)return;
  if(e.key=='Escape')tutoEnd();
  else if(e.key=='ArrowRight'&&tutI<TOUR.length-1){tutI++;tutShow()}
  else if(e.key=='ArrowLeft'&&tutI>0){tutI--;tutShow()}
});
addEventListener('resize',()=>{if(tutI>=0)tutShow()});
async function startup(){
  const v=await loadVersions(),seen=lsGet('torneazo_seen');
  if(!lsGet('torneazo_tuto')&&!seen){if(HOME){tutPending=true;return}tutoOpen(0);return}
  if(v&&seen&&vcmp(APP_VERSION,seen)>0)showNews(false);
  else if(!seen)lsSet('torneazo_seen',APP_VERSION);
  if(v&&vcmp(v.version,APP_VERSION)>0)showUpdateBar(v);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
  setInterval(()=>checkUpdate(),18e5);
}

/* ===== Animación de inicio y pantalla de bienvenida ===== */
const PLAIN=!RO&&!DIR&&!location.search;
function splashShow(){
  let skip=false;try{skip=sessionStorage.getItem('torneazo_splash')=='1';sessionStorage.setItem('torneazo_splash','1')}catch(e){}
  if(skip||!PLAIN)return Promise.resolve();
  const logo=(document.querySelector('header .brand img')||{}).src||'';
  const d=document.createElement('div');d.id='splash';d.setAttribute('aria-hidden','true');
  d.innerHTML=`<div class="sp-flash"></div><div class="sp-ring"></div><div class="sp-ring r2"></div><div class="sp-sparks">${Array.from({length:18},(_,i)=>`<i style="--a:${i*20}deg;--d:${(i%3)*40}ms"></i>`).join('')}</div>
  <div class="sp-core">${logo?`<img src="${logo}" alt="">`:''}<div class="sp-t"><b>TORNE</b><em>AZO</em></div><div class="sp-by">by JAVI AI</div></div>`;
  document.body.appendChild(d);
  return new Promise(res=>{let done=false;const end=()=>{if(done)return;done=true;d.classList.add('out');setTimeout(()=>{d.remove();res()},360)};
    d.addEventListener('click',end);setTimeout(end,matchMedia('(prefers-reduced-motion:reduce)').matches?700:1750)});
}
function welcomeShow(){
  if(!PLAIN||lsGet('torneazo_welcome')||lsGet('torneazo_seen')||lsGet('torneazo_tuto')||user||!CFG.url)return;
  const logo=(document.querySelector('header .brand img')||{}).src||'';
  const ck='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const d=document.createElement('div');d.id='welcome';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','wl-t');
  d.innerHTML=`<div class="wl-card">${logo?`<img class="wl-logo" src="${logo}" alt="">`:''}
  <h1 id="wl-t"><b>TORNE</b><em>AZO</em></h1><p class="wl-sub">Organiza torneos de videojuegos y deportes en un minuto, desde el móvil.</p>
  <ul class="wl-list"><li>${ck}Sorteo, partidos y clasificación automáticos</li><li>${ck}Página en directo para que todos lo sigan</li><li>${ck}Horarios, avisos al móvil y modo TV</li></ul>
  <button data-click="welcomeGo('reg')">Crear cuenta gratis</button>
  <button class="sec" data-click="welcomeGo('login')">Ya tengo cuenta · Entrar</button>
  <button class="wl-guest" data-click="welcomeGo('guest')">Seguir como invitado</button>
  <p class="wl-note" style="margin-bottom:4px">${langLink()}</p>
  <p class="wl-note">Como invitado puedes hacer tu torneo igual, pero se guarda solo en este móvil. Con cuenta lo tienes en todos tus dispositivos y puedes compartirlo con un enlace.</p></div>`;
  document.body.appendChild(d);document.body.classList.add('wl-on');
  setTimeout(()=>{const b=d.querySelector('button');if(b)b.focus()},50);
}
function welcomeGo(k){
  lsSet('torneazo_welcome','1');const d=$('welcome');document.body.classList.remove('wl-on');
  if(d){d.classList.add('out');setTimeout(()=>d.remove(),300)}
  if(k=='reg'||k=='login'){authMode=k=='reg'?'register':'login';authForm();$('modal').classList.add('on')}
}

/* ===== Invitados: pedir la cuenta en el momento justo y no perder su torneo al entrar ===== */
const hasWork=()=>(S.teams||[]).length>0||names().length>0;
const todayK=()=>fmtLocal(new Date()).slice(0,10);
function askAccount(k){
  const why={share:'Para compartir el torneo con un enlace o un código QR necesitas una cuenta gratis.',coorg:'Para organizar con otra persona necesitas una cuenta gratis.',save:'Ahora tu torneo solo está en este móvil. Si se borra el navegador o cambias de móvil, lo pierdes.',reg:'Para abrir inscripciones por enlace necesitas una cuenta gratis.'}[k]||'Crea tu cuenta gratis para sacarle todo el partido a TORNEAZO.';
  const ck='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $('modalBody').innerHTML=`<h2>Crea tu cuenta gratis</h2><p>${why}</p>
  <ul class="wl-list"><li>${ck}Tu torneo guardado y en todos tus dispositivos</li><li>${ck}Enlace y QR para que todos lo sigan en directo</li><li>${ck}Inscripciones, avisos al móvil y co-organizadores</li></ul>
  <p class="small">${hasWork()?'El torneo que ya tienes hecho se guarda en tu cuenta tal cual. ':''}Es gratis y tardas 20 segundos.</p>
  <div class="row" style="margin-top:8px"><button data-click="askGo('register')">Crear cuenta</button><button class="sec" data-click="askGo('login')">Ya tengo cuenta</button></div>
  <p style="text-align:center;margin:10px 0 0"><a href="#" style="color:var(--mut)" data-click="closeModal();return false">Ahora no</a></p>`;
  $('modal').classList.add('on');
}
function askGo(m){authMode=m=='login'?'login':'register';authForm();$('modal').classList.add('on')}
function guestCard(){
  if(!CFG.url||user||RO||DIR||!hasWork()||lsGet('torneazo_nudge')==todayK())return '';
  return `<div class="card guestcard" id="tt-guest"><div><b>Tu torneo solo está en este móvil</b><p class="small" style="margin:2px 0 0">Crea tu cuenta gratis para no perderlo y compartirlo con un enlace. Se guarda tal cual.</p></div>
  <div class="row"><button data-click="askGo('register')">Crear cuenta</button><button class="sec" data-click="guestLater()">Ahora no</button></div></div>`;
}
function guestLater(){lsSet('torneazo_nudge',todayK());render()}
let guestBusy=false;
async function guestMerge(){
  if(guestBusy||!sb||!user||lsGet('torneazo_guest')!='1')return false;
  if(!hasWork()){try{localStorage.removeItem('torneazo_guest')}catch(e){}return false}
  guestBusy=true;
  try{
    const premium=S.premium,mine=myT.filter(t=>t.own);
    if(premium||!mine.length){curId=null;curRev=null;curBase=null;curOwn=true;const r=await cloudPush(true).catch(()=>null);
      if(r){try{localStorage.removeItem('torneazo_guest')}catch(e){}await listT();notice('Hemos guardado en tu cuenta el torneo que hiciste como invitado.')}
      return true}
    $('modalBody').innerHTML=`<h2>Tienes dos torneos</h2><p>Has hecho «${esc(S.name)}» como invitado y en tu cuenta ya tienes «${esc(mine[0].name)}». La versión gratuita guarda uno.</p>
    <div class="row" style="flex-direction:column;gap:8px"><button data-click="guestKeep('${esc(mine[0].id)}')">Guardar el que acabo de hacer</button><button class="sec" data-click="guestDrop('${esc(mine[0].id)}')">Abrir el de mi cuenta</button><button class="gold" data-click="buyPremium('m')">Hazte Premium y guarda los dos</button></div>
    <p class="small">Si guardas el nuevo, sustituye al de tu cuenta (y su enlace público mostrará el nuevo).</p>`;
    $('modal').classList.add('on');return true;
  }finally{guestBusy=false}
}
async function guestKeep(id){
  if(!okUuid(id))return;closeModal();curId=id;curRev=null;curBase=null;curOwn=true;
  const r=await cloudPush().catch(()=>null);
  if(r){try{localStorage.removeItem('torneazo_guest')}catch(e){}await listT();lsSet('torneazo_cur_'+user.id,id);const t=await sb.from('tournaments').select('public_code,listed,hidden').eq('id',id).maybeSingle();
    S.pub=t.data&&t.data.public_code?{code:t.data.public_code,id,listed:!!t.data.listed,hidden:!!t.data.hidden}:null;save();render();notice('Listo: tu torneo ya está guardado en tu cuenta.')}
  else notice('No se pudo guardar. Inténtalo de nuevo.');
}
async function guestDrop(id){if(!okUuid(id))return;closeModal();try{localStorage.removeItem('torneazo_guest')}catch(e){}if(await loadT(id))render()}

async function pagoOk(){
  if(!/[?&]pago=ok/.test(location.search))return;
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  $('modalBody').innerHTML='<h2>¡Gracias!</h2><p id="pg-m">Estamos activando tu Premium…</p>';$('modal').classList.add('on');
  for(let i=0;i<15;i++){
    await new Promise(r=>setTimeout(r,3000));
    if(!sb||!user)continue;
    const p=await sb.from('profiles').select('is_premium').eq('id',user.id).maybeSingle();
    if(p.data&&p.data.is_premium){S.premium=true;render();
      $('modalBody').innerHTML='<h2>Premium activado</h2><p>Ya no verás anuncios y puedes usar todos los modos, hasta 256 participantes y todos los torneos que quieras.</p><button data-click="closeModal()">Genial</button>';return}
  }
  const m=$('pg-m');if(m)m.textContent='El pago se está procesando. Tu Premium se activará en unos minutos; si no es así, escribe a '+esc((window.APP_CONFIG||{}).contactEmail||'')+'.';
}
render();if(DIR)initDir();else if(RO)initRO();else{initAuth();startup();pagoOk();splashShow().then(welcomeShow)}
