/* Smulweek — weekmenu en boodschappenlijst voor het gezin.
   Gegevens staan lokaal (werkt offline) en worden via Supabase gedeeld.
   Elke wijziging is een kleine "bewerking" die in een wachtrij komt; bij synchroniseren
   wordt die bovenop de nieuwste gedeelde versie gezet, zodat jullie elkaars werk niet overschrijven. */
(() => {
'use strict';
const CFG = window.SMULWEEK_CONFIG || {};
const TABLE = 'smulweek', HID = CFG.householdId || 'gezin';

// ---------- Startlijst gerechten (hoeveelheden voor 2 volwassenen + 2 kleine kinderen) ----------
// Formaat: naam, tijd (s=snel ≤20 min, n=normaal, l=lang), soort, kindvriendelijk, ingrediënten ("aantal eenheid naam|winkel"; winkel b=bakker, s=slager, v=voorraadkast, anders warenhuis)
const RAW=[
["Spaghetti bolognese","n","vlees",1,"400 g spaghetti;500 g gehakt (half-om-half)|s;700 g tomatenpassata;1 st ui;2 st wortel;1 teen look|v;100 g geraspte kaas"],
["Stoofvlees met frietjes","l","vlees",1,"800 g stoofvlees|s;2 st ui;33 cl bruin bier;1 sn peperkoek;1 el mosterd|v;1 kg diepvriesfrietjes;1 pot appelmoes"],
["Vol-au-vent met frietjes","l","vlees",1,"600 g kippenfilet|s;250 g soepballetjes|s;250 g champignons;1 l kippenbouillon|v;50 g boter;50 g bloem|v;1 st citroen;4 st bladerdeegkoekjes|b;1 kg diepvriesfrietjes"],
["Balletjes in tomatensaus met puree","n","vlees",1,"500 g gehakt (half-om-half)|s;700 g tomatenpassata;1 st ui;1 kg aardappelen;200 ml melk;30 g boter"],
["Witloof met hesp en kaas","n","vlees",1,"8 st witloof;8 sn gekookte hesp|s;150 g geraspte kaas;50 g boter;50 g bloem|v;500 ml melk;1 kg aardappelen"],
["Wortelstoemp met worst","n","vlees",1,"1 kg aardappelen;6 st wortel;4 st braadworst|s;1 st ui;30 g boter"],
["Kip met appelmoes en kroketten","s","vlees",1,"600 g kippenfilet|s;1 pot appelmoes;1 zak diepvrieskroketten;30 g boter"],
["Kippenbillen uit de oven met krieltjes","n","vlees",1,"4 st kippenbil|s;800 g krieltjes;1 st paprika;1 st courgette;2 el olijfolie|v"],
["Wok met kip en noedels","s","vlees",1,"400 g kippenreepjes|s;250 g mie-noedels;1 zak wokgroenten;2 el sojasaus (zoutarm)|v"],
["Croque monsieur met tomatensoep","s","vlees",1,"1 st casinobrood|b;8 sn gekookte hesp|s;8 sn jonge kaas;1 l tomatensoep"],
["Pannenkoeken met appel","n","veggie",1,"250 g bloem|v;500 ml melk;3 st eieren;2 st appel;suiker|v"],
["Lasagne","l","vlees",1,"1 pak lasagnevellen;500 g gehakt (half-om-half)|s;700 g tomatenpassata;1 st ui;2 st wortel;50 g boter;50 g bloem|v;750 ml melk;150 g geraspte kaas"],
["Macaroni met hesp en kaas","n","vlees",1,"400 g macaroni;200 g hespenblokjes|s;50 g boter;50 g bloem|v;750 ml melk;200 g geraspte kaas"],
["Hutsepot","l","vlees",1,"4 st braadworst|s;4 st wortel;2 st prei;1 st savooikool;1 kg aardappelen;1 l kippenbouillon|v"],
["Chili con carne met rijst","n","vlees",0,"500 g gehakt (rund)|s;1 bus rode bonen;1 bus maïs;400 g tomatenblokjes;1 st paprika;1 st ui;300 g rijst"],
["Wraps met kip en groenten","s","vlees",1,"1 pak tortillawraps;400 g kippenreepjes|s;1 st paprika;1 st komkommer;1 st kropsla;100 g geraspte kaas;150 g griekse yoghurt"],
["Omelet met spek, sla en brood","s","vlees",1,"8 st eieren;150 g spekblokjes|s;1 st kropsla;2 st tomaat;1 st stokbrood|b"],
["Groentesoep met balletjes en brood","n","vlees",1,"300 g soepballetjes|s;1 pak soepgroenten;1,5 l kippenbouillon|v;1 st stokbrood|b"],
["Gehaktbrood met erwtjes en wortelen","l","vlees",1,"750 g gehakt (half-om-half)|s;1 st eieren;50 g paneermeel|v;1 bus erwtjes en wortelen;1 kg aardappelen"],
["Spinaziestoemp met vissticks","s","vis",1,"1 kg aardappelen;450 g diepvriesspinazie;1 doos vissticks;200 ml melk"],
["Zalm uit de oven met broccoli en puree","n","vis",1,"500 g zalmfilet;1 st broccoli;1 kg aardappelen;200 ml melk;1 st citroen"],
["Kabeljauw in mosterdsaus met prei en puree","n","vis",1,"500 g kabeljauwfilet;1 el mosterd|v;200 ml kookroom;1 kg aardappelen;2 st prei"],
["Pasta met zalm en spinazie","s","vis",1,"400 g penne;300 g zalmfilet;200 g verse spinazie;200 ml kookroom"],
["Tonijnpasta met tomaat en maïs","s","vis",1,"400 g penne;2 bus tonijn (in water);700 g tomatenpassata;1 bus maïs;1 st ui"],
["Vispannetje met prei en puree","n","vis",1,"500 g witte vis (koolvis);2 st prei;200 ml kookroom;1 kg aardappelen;100 g geraspte kaas"],
["Gentse waterzooi van vis","l","vis",1,"600 g witte vis (koolvis);2 st prei;4 st wortel;1 pak soepgroenten;1 l visbouillon|v;200 ml kookroom;800 g krieltjes"],
["Pladijs met wortelpuree","n","vis",1,"500 g pladijsfilet;6 st wortel;1 kg aardappelen;30 g boter"],
["Varkenshaasje met champignonsaus en kroketten","n","vlees",1,"600 g varkenshaasje|s;250 g champignons;200 ml kookroom;1 zak diepvrieskroketten;300 g boontjes"],
["Cordon bleu met spinazie en puree","s","vlees",1,"4 st cordon bleu|s;450 g diepvriesspinazie;1 kg aardappelen;200 ml melk"],
["Hamburgers met ovenfrietjes","n","vlees",1,"4 st hamburger|s;4 st hamburgerbroodje|b;1 kg diepvriesfrietjes;2 st tomaat;1 st kropsla"],
["Pasta pesto met kip en tomaatjes","s","vlees",1,"400 g penne;1 pot groene pesto;300 g kippenfilet|s;250 g kerstomaatjes"],
["Bloemkool in kaassaus met hesp","n","vlees",1,"1 st bloemkool;8 sn gekookte hesp|s;50 g boter;50 g bloem|v;500 ml melk;100 g geraspte kaas;1 kg aardappelen"],
["Kippenwaterzooi","l","vlees",1,"4 st kippenbil|s;1 pak soepgroenten;2 st prei;4 st wortel;1 l kippenbouillon|v;200 ml kookroom;800 g krieltjes"],
["Risotto met erwtjes en hesp","n","vlees",1,"300 g risottorijst;300 g diepvrieserwtjes;200 g hespenblokjes|s;1 st ui;1 l kippenbouillon|v;50 g parmezaan"],
["Couscous met kip en groenten","s","vlees",1,"300 g couscous;400 g kippenfilet|s;1 st courgette;1 st paprika;1 st ui"],
["Zelfgemaakte pizza","n","vlees",1,"2 st pizzadeeg (vers);400 g tomatenblokjes;2 bol mozzarella;150 g hespenblokjes|s;250 g champignons"],
["Quiche lorraine met sla","n","vlees",1,"1 rol kruimeldeeg;200 g spekblokjes|s;4 st eieren;200 ml kookroom;100 g geraspte kaas;1 st kropsla"],
["Ovenschotel met gehakt en puree","n","vlees",1,"500 g gehakt (half-om-half)|s;4 st wortel;1 st ui;1 kg aardappelen;200 ml melk;100 g geraspte kaas"],
["Kalkoenfilet met boontjes en krieltjes","s","vlees",1,"500 g kalkoenfilet|s;400 g boontjes;800 g krieltjes;30 g boter"],
["Pasta met verstopte-groentesaus","s","veggie",1,"400 g penne;700 g tomatenpassata;1 st courgette;2 st wortel;1 st paprika;100 g geraspte kaas"],
["Konijn met pruimen en kroketten","l","vlees",1,"1 st konijn (in stukken)|s;200 g gedroogde pruimen;33 cl bruin bier;2 st ui;1 zak diepvrieskroketten"],
["Veggie curry met kikkererwten en rijst","n","veggie",1,"2 bus kikkererwten;400 ml kokosmelk;1 st bloemkool;2 st wortel;1 el milde currypasta|v;300 g rijst"]
];
const STAPLES=['3 st brood (gesneden)|b','4 l melk','1 pak yoghurt','2 kg fruit'];

// ---------- Vaste waarden ----------
const TYPES=[{k:'druk',l:'Druk'},{k:'normaal',l:'Normaal'},{k:'tijd',l:'Veel tijd'},{k:'takeaway',l:'Takeaway'},{k:'weg',l:'Niet thuis'}];
const ST={b:'Bakker',s:'Slager',w:'Warenhuis',v:'Voorraadkast'},STL={w:'warenhuis',b:'bakker',s:'slager',v:'kast'};
const SK={w:'w',warenhuis:'w',super:'w',supermarkt:'w',b:'b',bakker:'b',s:'s',slager:'s',v:'v',kast:'v',voorraad:'v'};
const TL={s:'Snel',n:'Normaal',l:'Lang'},KL={vis:'Vis',vlees:'Vlees',veggie:'Veggie'};
const DL=['Ma','Di','Wo','Do','Vr','Za','Zo'],DLL=['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag'];
const MON=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const PACK=new Set(['pak','zak','bus','pot','doos','rol','bol','fles','sn']);
const I={shuf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7z"/></svg>',
cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h11L21 8H6.2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h7"/></svg>'};

// ---------- Hulpjes ----------
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nl=n=>String(+(+n).toFixed(2)).replace('.',',');
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-5);
const clone=o=>JSON.parse(JSON.stringify(o));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
function parseIng(line){line=String(line??'').trim();if(!line)return null;let st='w';const p=line.split('|');if(p.length>1){st=SK[p.pop().trim().toLowerCase()]||'w';line=p.join('|').trim()}
 const m=line.match(/^(\d+(?:[.,]\d+)?)\s+(\S+)\s+(.+)$/);return m?{q:parseFloat(m[1].replace(',','.')),u:m[2],name:m[3].trim(),st}:{q:null,u:'',name:line,st}}
const ingText=g=>(g.q!=null?nl(g.q)+' '+g.u+' ':'')+g.name+(g.st!=='w'?' | '+STL[g.st]:'');
const pad=n=>String(n).padStart(2,'0');
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromKey=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return addDays(x,-((x.getDay()+6)%7))};
const isCook=t=>t==='druk'||t==='normaal'||t==='tijd';
const fits=(x,type)=>type==='druk'?x.t==='s':type==='normaal'?x.t!=='l':true;
const rnd=a=>a[Math.floor(Math.random()*a.length)];

function fresh(){return{v:1,
 dishes:RAW.map((r,i)=>({id:'d'+i,n:r[0],t:r[1],k:r[2],kid:r[3],ing:r[4].split(';').map(parseIng).filter(Boolean)})),
 weeks:{},staples:STAPLES.map((s,i)=>({id:'s'+i,...parseIng(s)})),settings:{fish:CFG.fishPerWeek??2}}}
const newWeek=()=>({days:DL.map((_,i)=>({type:i>=5?'tijd':'normaal',kid:true,dish:null,lock:false})),checks:{},extra:[]});
const wkOf=(s,k)=>s.weeks[k]||(s.weeks[k]=newWeek());

// ---------- Bewerkingen ----------
function applyOp(s,op){const w=op.wk?wkOf(s,op.wk):null,d=w&&op.i!=null?w.days[op.i]:null;
 switch(op.o){
  case'type':d.type=op.v;break;
  case'kid':d.kid=op.v;break;
  case'dish':d.dish=op.id;d.lock=!!op.lock;break;
  case'lock':d.lock=op.v;break;
  case'chk':if(op.v)w.checks[op.id]=true;else delete w.checks[op.id];break;
  case'clr':w.checks={};break;
  case'addx':if(!w.extra.some(x=>x.id===op.x.id))w.extra.push(op.x);break;
  case'delx':w.extra=w.extra.filter(x=>x.id!==op.id);break;
  case'adds':if(!s.staples.some(x=>x.id===op.x.id))s.staples.push(op.x);break;
  case'dels':s.staples=s.staples.filter(x=>x.id!==op.id);break;
  case'fish':s.settings.fish=op.v;break;
  case'dsave':{const j=s.dishes.findIndex(x=>x.id===op.x.id);if(j>=0)s.dishes[j]=op.x;else s.dishes.push(op.x);break}
  case'ddel':s.dishes=s.dishes.filter(x=>x.id!==op.id);break;
 }}

// ---------- Lokale toestand ----------
let S=LS.get('sw-state',null);if(!S||!S.v)S=fresh();
let ver=LS.get('sw-ver',null),pending=LS.get('sw-pending',[]);
const persist=()=>{LS.set('sw-state',S);LS.set('sw-ver',ver);LS.set('sw-pending',pending)};
let tab=['week','lijst','gerechten'].includes(location.hash.slice(1))?location.hash.slice(1):'week';
let sheet=null,filt='alle',dq='',delArm=false,deferred=false;
function defaultWeek(){const t=new Date();const m=monday(t);return key((t.getDay()+6)%7>=4?addDays(m,7):m)}
let wk=defaultWeek();
const byId=id=>S.dishes.find(d=>d.id===id);
const getWeek=k=>wkOf(S,k);

function act(...ops){ops.forEach(op=>{applyOp(S,op);pending.push(op)});persist();render();queueSync(400)}

// ---------- Planner ----------
function recentSet(k){const r=new Set();for(let i=1;i<=2;i++){const w=S.weeks[key(addDays(fromKey(k),-7*i))];w&&w.days.forEach(d=>d.dish&&r.add(d.dish))}return r}
function pickFor(day,o){
 let pool=S.dishes.filter(x=>fits(x,day.type)&&!o.used.has(x.id)&&x.id!==o.exclude);
 if(o.fish===true)pool=pool.filter(x=>x.k==='vis');else if(o.fish===false)pool=pool.filter(x=>x.k!=='vis');
 const kidOk=x=>!day.kid||x.kid;
 const tiers=[p=>p.filter(x=>kidOk(x)&&!o.recent.has(x.id)&&(day.type!=='tijd'||x.t!=='s')),p=>p.filter(x=>kidOk(x)&&!o.recent.has(x.id)),p=>p.filter(kidOk),p=>p];
 for(const t of tiers){const c=t(pool);if(c.length)return rnd(c).id}
 return o.fish!=null?pickFor(day,{...o,fish:null}):null}
function planOps(k,only){
 const w=getWeek(k),recent=recentSet(k),ops=[];
 if(only!=null){const d=w.days[only],cur=d.dish&&byId(d.dish);
  const used=new Set(w.days.filter((x,j)=>j!==only&&x.dish&&isCook(x.type)).map(x=>x.dish));
  const id=pickFor(d,{fish:cur?cur.k==='vis':null,used,recent,exclude:d.dish})||d.dish;
  return [{o:'dish',wk:k,i:only,id,lock:false}]}
 const targets=[],used=new Set();let have=0;
 w.days.forEach((d,j)=>{if(!isCook(d.type))return;if(d.lock&&d.dish&&byId(d.dish)){used.add(d.dish);if(byId(d.dish).k==='vis')have++}else targets.push(j)});
 const need=Math.max(0,S.settings.fish-have),sh=[...targets].sort(()=>Math.random()-.5),fd=new Set();
 for(const j of sh){if(fd.size>=need)break;if([...fd].some(f=>Math.abs(f-j)<2))continue;fd.add(j)}
 for(const j of sh){if(fd.size>=need)break;fd.add(j)}
 for(const j of targets){const id=pickFor(w.days[j],{fish:fd.has(j),used,recent});if(id)used.add(id);ops.push({o:'dish',wk:k,i:j,id,lock:false})}
 return ops}

// ---------- Boodschappenlijst ----------
function fmtQ(q,u){if(q==null)return'';let v=q;
 if(u==='g'||u==='ml'){v=v>=200?Math.round(v/50)*50:Math.max(25,Math.round(v/25)*25);return v>=1000?nl(v/1000)+(u==='g'?' kg':' l'):v+' '+u}
 if(u==='st'||u==='kg'||u==='l')v=Math.ceil(v*2-.01)/2;else if(PACK.has(u))v=Math.ceil(v-.01);else v=Math.round(v*10)/10;
 return nl(v)+' '+u}
function shop(k){
 const w=getWeek(k),map=new Map();
 const put=(g,f,from)=>{const id=('m|'+g.name+'|'+g.u+'|'+g.st).toLowerCase();const e=map.get(id)||{id,name:g.name,u:g.u,st:g.st,q:null,from:[]};
  if(g.q!=null)e.q=(e.q||0)+g.q*f;if(from&&!e.from.includes(from))e.from.push(from);map.set(id,e)};
 w.days.forEach((d,i)=>{if(!isCook(d.type)||!d.dish)return;const x=byId(d.dish);if(!x)return;x.ing.forEach(g=>put(g,d.kid?1:.85,DL[i]))});
 S.staples.forEach(g=>put(g,1,'vast'));
 w.extra.forEach(x=>map.set('x|'+x.id,{id:'x|'+x.id,xid:x.id,name:x.name,u:'',st:x.st,q:null,from:[]}));
 return[...map.values()]}
function listText(){const w=getWeek(wk),items=shop(wk).filter(e=>e.st!=='v'&&!w.checks[e.id]);
 return ['b','s','w'].map(st=>{const l=items.filter(e=>e.st===st);return l.length?ST[st].toUpperCase()+'\n'+l.map(e=>'- '+(e.q!=null?fmtQ(e.q,e.u)+' ':'')+e.name).join('\n'):''}).filter(Boolean).join('\n\n')}

// ---------- Synchronisatie met Supabase ----------
let sb=null,session=null,syncing=false,again=false,syncTimer=null,lastErr='',mode='boot',loginErr='',busy=false;
const configured=()=>CFG.supabaseUrl&&CFG.supabaseAnonKey&&!/JOUW/.test(CFG.supabaseUrl+CFG.supabaseAnonKey);
function queueSync(ms){clearTimeout(syncTimer);syncTimer=setTimeout(sync,ms)}
async function sync(){
 if(!sb||!session||!navigator.onLine){setStatus();return}
 if(syncing){again=true;return}
 syncing=true;setStatus();
 try{
  for(let n=0;n<6;n++){
   const {data,error}=await sb.from(TABLE).select('state,version').eq('id',HID).maybeSingle();
   if(error)throw error;
   const base=data&&data.state&&data.state.v?data.state:fresh(),rv=data?data.version:0;
   const ops=pending.slice();
   if(!ops.length&&data){if(rv!==ver||!(data.state&&data.state.v)){S=base;ver=rv;persist();softRender()}break}
   const next=clone(base);ops.forEach(op=>{try{applyOp(next,op)}catch(e){}});
   const res=data
    ?await sb.from(TABLE).update({state:next,version:rv+1,updated_at:new Date().toISOString()}).eq('id',HID).eq('version',rv).select('version')
    :await sb.from(TABLE).insert({id:HID,state:next,version:1}).select('version');
   if(res.error){if(res.error.code==='23505')continue;throw res.error}
   if(!res.data||!res.data.length)continue; // iemand anders was sneller: opnieuw ophalen en samenvoegen
   pending=pending.slice(ops.length);S=next;pending.forEach(op=>applyOp(S,op));ver=res.data[0].version;persist();softRender();break;
  }
  lastErr='';
 }catch(e){lastErr=(e&&e.message)||String(e);if(/JWT|auth|401/i.test(lastErr))session=null}
 syncing=false;setStatus();
 if(again){again=false;queueSync(50)}
}
function statusInfo(){
 const n=pending.length;
 if(mode==='boot')return{t:'…'};
 if(mode==='local')return{t:'Niet gedeeld',w:true};
 if(!navigator.onLine)return{t:n?`Offline · ${n} wacht`:'Offline',w:!!n};
 if(!session)return{t:'Opnieuw aanmelden',w:true,login:true};
 if(syncing)return{t:'Synchroniseren…'};
 if(lastErr)return{t:'Sync mislukt',w:true};
 if(n)return{t:`${n} wacht`};
 return{t:'Gesynct'}}
function setStatus(){const el=document.getElementById('st');if(!el)return;const s=statusInfo();el.textContent=s.t;el.classList.toggle('warn',!!s.w);el.dataset.login=s.login?'1':''}

// ---------- Weergave ----------
function header(){
 const m=fromKey(wk),e=addDays(m,6);
 const lbl=m.getMonth()===e.getMonth()?`${m.getDate()} – ${e.getDate()} ${MON[e.getMonth()]}`:`${m.getDate()} ${MON[m.getMonth()]} – ${e.getDate()} ${MON[e.getMonth()]}`;
 return `<header class="band"><div class="in"><div class="brand"><img src="icons/icon-192.png" alt=""><h1>Smulweek</h1><button class="st" id="st" data-act="status"></button></div>
 ${tab!=='gerechten'?`<div class="wknav"><button data-act="prev" aria-label="Vorige week">‹</button><b>${lbl}</b><button data-act="next" aria-label="Volgende week">›</button></div>`:''}</div></header>`}
function viewWeek(){
 const w=getWeek(wk);const ds=w.days.map(d=>isCook(d.type)&&d.dish?byId(d.dish):null);
 const fish=ds.filter(x=>x&&x.k==='vis').length,ta=w.days.filter(d=>d.type==='takeaway').length,cook=w.days.filter(d=>isCook(d.type)).length;
 return `<div class="sum"><span class="chip ${fish<S.settings.fish?'warn':''}">${fish}× vis</span><span class="chip ${ta!==1?'warn':''}">${ta===0?'Nog geen takeaway':ta+'× takeaway'}</span><span class="chip">${cook} kookdagen</span></div>
 <button class="big" data-act="plan">${I.spark} Stel weekmenu voor</button>
 <p class="tip">Duid eerst per dag aan hoe druk het is. Vastgezette gerechten blijven staan. De jongste: neem een portie apart vóór je zout of pikant toevoegt en snij of plet fijn.</p>
 ${w.days.map((d,i)=>dayCard(d,i)).join('')}`}
function dayCard(d,i){
 const date=addDays(fromKey(wk),i),cook=isCook(d.type),x=d.dish&&byId(d.dish),today=key(date)===key(new Date());
 let body='';
 if(cook)body=x?`<div class="dish"><h3>${esc(x.n)}</h3><div class="tags"><span class="${x.k==='vis'?'vis':''}">${KL[x.k]||''}</span>·<span>${TL[x.t]||''}</span>${x.kid?'':'·<span>minder voor kids</span>'}</div>
  <div class="acts"><button data-act="swap" data-i="${i}">${I.shuf}Wissel</button><button data-act="pick" data-i="${i}">${I.list}Kies</button><button class="${d.lock?'on':''}" data-act="lock" data-i="${i}" aria-pressed="${d.lock}">${I.lock}${d.lock?'Vast':'Zet vast'}</button></div>
  ${d.kid?'':'<p class="small">Kleuter eet apart, porties op de lijst iets kleiner.</p>'}</div>`
  :`<div class="dish"><div class="acts"><button data-act="swap" data-i="${i}">${I.shuf}Voorstel</button><button data-act="pick" data-i="${i}">${I.list}Kies zelf</button></div></div>`;
 else body=`<p class="note">${d.type==='takeaway'?'Takeaway: vandaag niet koken.':'Geen avondeten thuis.'}</p>`;
 return `<article class="day ${d.type}${today?' today':''}"><div class="dh"><div><b>${DL[i]}</b> <span>${date.getDate()} ${MON[date.getMonth()]}${today?' · vandaag':''}</span></div>
 ${cook?`<button class="kid ${d.kid?'on':''}" data-act="kid" data-i="${i}" aria-pressed="${d.kid}">Kleuter eet mee</button>`:''}</div>
 <div class="types">${TYPES.map(t=>`<button class="ty ${d.type===t.k?'on':''}" data-act="type" data-i="${i}" data-v="${t.k}">${t.l}</button>`).join('')}</div>${body}</article>`}
let cur=[];
function itemLi(e){const w=getWeek(wk),n=cur.push(e)-1,done=!!w.checks[e.id],from=e.from.join(', ');
 return `<li class="it ${done?'done':''}"><label><input type="checkbox" data-chk="${n}" ${done?'checked':''}><span class="q">${esc(fmtQ(e.q,e.u))}</span><span class="nm">${esc(e.name)}${from?`<small>${esc(from)}</small>`:''}</span></label>${e.xid?`<button class="x" data-act="delx" data-n="${n}" aria-label="Verwijder">×</button>`:''}</li>`}
function viewList(){
 cur=[];const w=getWeek(wk),items=shop(wk),main=items.filter(e=>e.st!=='v'),pan=items.filter(e=>e.st==='v');
 const done=main.filter(e=>w.checks[e.id]).length;
 const grp=st=>{const l=main.filter(e=>e.st===st).sort((a,b)=>a.name.localeCompare(b.name,'nl'));return l.length?`<section class="store"><h2>${ST[st]} <span>${l.filter(e=>!w.checks[e.id]).length}</span></h2><ul>${l.map(itemLi).join('')}</ul></section>`:''};
 return `<div class="bar"><button data-act="share">${navigator.share?'Deel lijst':'Kopieer lijst'}</button><button data-act="clr">Vinkjes wissen</button></div>
 <div class="prog" role="progressbar" aria-valuenow="${done}" aria-valuemax="${main.length}"><i style="width:${main.length?done/main.length*100:0}%"></i></div>
 <form class="add" data-form="extra"><input name="n" placeholder="Iets extra toevoegen" autocomplete="off" enterkeyhint="done"><select name="s" aria-label="Winkel"><option value="w">Warenhuis</option><option value="b">Bakker</option><option value="s">Slager</option></select><button aria-label="Toevoegen">+</button></form>
 ${['b','s','w'].map(grp).join('')||'<p class="empty">Nog niets op de lijst. Stel eerst een weekmenu op.</p>'}
 ${pan.length?`<details><summary>Even checken in de kast <span>${pan.length}</span></summary><ul>${pan.sort((a,b)=>a.name.localeCompare(b.name,'nl')).map(itemLi).join('')}</ul></details>`:''}
 <details id="staples"${sheet==='staples-open'?' open':''}><summary>Vaste items elke week <span>${S.staples.length}</span></summary><ul>${S.staples.map(g=>`<li class="it"><label><span class="q">${esc(fmtQ(g.q,g.u))}</span><span class="nm">${esc(g.name)}<small>${ST[g.st]}</small></span></label><button class="x" data-act="dels" data-id="${esc(g.id)}" aria-label="Verwijder">×</button></li>`).join('')}</ul>
 <form class="add" data-form="staple"><input name="n" placeholder="bv. 2 st choco | warenhuis" autocomplete="off"><button aria-label="Toevoegen">+</button></form></details>`}
function dishList(){
 const q=dq.toLowerCase();
 const l=S.dishes.filter(x=>(filt==='alle'||(filt==='snel'?x.t==='s':x.k===filt))&&x.n.toLowerCase().includes(q)).sort((a,b)=>a.n.localeCompare(b.n,'nl'));
 return l.length?`<div class="dl">${l.map(x=>`<button data-act="edit" data-id="${esc(x.id)}"><b>${esc(x.n)}</b><div class="tags"><span class="${x.k==='vis'?'vis':''}">${KL[x.k]||''}</span>·<span>${TL[x.t]||''}</span>·<span>${x.ing.length} ingrediënten</span></div></button>`).join('')}</div>`:'<p class="empty">Geen gerechten gevonden.</p>'}
function viewDishes(){
 return `${mode==='local'?'<div class="banner">Smulweek is nog niet gekoppeld aan Supabase en bewaart alles enkel op dit toestel. Vul <b>config.js</b> in om te delen.</div>':''}
 <div class="set"><span>Vis per week</span><div class="step"><button data-act="fish" data-v="-1" aria-label="Minder">−</button><b>${S.settings.fish}</b><button data-act="fish" data-v="1" aria-label="Meer">+</button></div></div>
 <button class="big" data-act="new">+ Nieuw gerecht</button><div style="height:12px"></div>
 <input class="search" id="dq" type="search" placeholder="Zoek in ${S.dishes.length} gerechten" value="${esc(dq)}">
 <div class="filt">${['alle','vis','vlees','veggie','snel'].map(f=>`<button class="ty ${filt===f?'on':''}" data-act="filt" data-v="${f}">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div>
 <div id="dlist">${dishList()}</div>
 ${session?`<button class="link" data-act="logout">Afmelden${session.user&&session.user.email?' ('+esc(session.user.email)+')':''}</button>`:''}`}
function pickList(){const d=getWeek(wk).days[sheet.i],q=sheet.q.toLowerCase();
 const l=S.dishes.filter(x=>x.n.toLowerCase().includes(q)).sort((a,b)=>(fits(b,d.type)-fits(a,d.type))||a.n.localeCompare(b.n,'nl'));
 return `<div class="dl">${l.map(x=>`<button data-act="choose" data-id="${esc(x.id)}"><b>${esc(x.n)}</b><div class="tags"><span class="${x.k==='vis'?'vis':''}">${KL[x.k]||''}</span>·<span>${TL[x.t]||''}</span>${fits(x,d.type)?'':'·<span>duurt langer dan gepland</span>'}</div></button>`).join('')}</div>`}
function sheetHtml(){
 if(!sheet||typeof sheet!=='object')return'';
 if(sheet.type==='pick')return `<div class="ov" data-act="close"><div class="sheet" role="dialog" aria-label="Gerecht kiezen"><div class="sh-h"><h3>Kies voor ${DLL[sheet.i]}</h3><button data-act="close">Sluit</button></div>
  <input class="search" id="pq" type="search" placeholder="Zoek gerecht" value="${esc(sheet.q)}"><div id="plist">${pickList()}</div>
  ${getWeek(wk).days[sheet.i].dish?'<div class="btns"><button data-act="choose" data-id="">Leeg laten</button></div>':''}</div></div>`;
 const x=sheet.id?byId(sheet.id):{n:'',t:'n',k:'vlees',kid:1,ing:[]};if(!x){sheet=null;return''}
 return `<div class="ov" data-act="close"><form class="sheet" data-form="dish" role="dialog" aria-label="Gerecht"><div class="sh-h"><h3>${sheet.id?'Gerecht aanpassen':'Nieuw gerecht'}</h3><button type="button" data-act="close">Sluit</button></div>
 <label class="f">Naam<input name="n" required value="${esc(x.n)}"></label>
 <div class="row2"><label class="f">Bereidingstijd<select name="t">${Object.entries({s:'Snel (≤ 20 min)',n:'Normaal (30–45 min)',l:'Lang (1 u of meer)'}).map(([k,v])=>`<option value="${k}" ${x.t===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="f">Soort<select name="k">${Object.entries(KL).map(([k,v])=>`<option value="${k}" ${x.k===k?'selected':''}>${v}</option>`).join('')}</select></label></div>
 <label class="ck"><input type="checkbox" name="kid" ${x.kid?'checked':''}> Kleuter eet dit graag mee</label>
 <label class="f">Ingrediënten voor het hele gezin, één per lijn<textarea name="ing" placeholder="500 g gehakt | slager&#10;1 st brood | bakker&#10;400 g penne">${esc(x.ing.map(ingText).join('\n'))}</textarea></label>
 <p class="small" style="margin:-4px 0 14px">Zonder winkel komt het in het warenhuis. Gebruik | kast voor voorraad zoals olie en kruiden.</p>
 <div class="btns">${sheet.id?`<button type="button" class="del" data-act="del">${delArm?'Zeker verwijderen?':'Verwijderen'}</button>`:''}<button class="pri">Opslaan</button></div></form></div>`}
function viewLogin(){
 return `<div class="login"><div class="in"><img src="icons/icon-512.png" alt=""><h1>Smulweek</h1><p>Meld je aan om het weekmenu en de boodschappenlijst te delen.</p>
 ${loginErr?`<div class="err">${esc(loginErr)}</div>`:''}
 <form data-form="login"><input name="e" type="email" autocomplete="username" placeholder="E-mailadres" required><input name="p" type="password" autocomplete="current-password" placeholder="Wachtwoord" required>
 <button ${busy?'disabled':''}>${busy?'Even geduld…':'Aanmelden'}</button></form></div></div>`}
function nav(){return `<nav>${[['week','Week',I.cal],['lijst','Boodschappen',I.cart],['gerechten','Gerechten',I.book]].map(([k,l,ic])=>`<a href="#${k}" class="${tab===k?'on':''}">${ic}${l}</a>`).join('')}</nav>`}
const root=document.getElementById('root');
function render(){
 deferred=false;
 if(mode==='login'){root.innerHTML=viewLogin();return}
 root.innerHTML=header()+`<main>${tab==='week'?viewWeek():tab==='lijst'?viewList():viewDishes()}</main>`+nav()+sheetHtml();setStatus()}
// Niet hertekenen terwijl iemand aan het typen is of een gerecht bewerkt.
function softRender(){const a=document.activeElement;
 if((a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox')||(sheet&&sheet.type==='edit')){deferred=true;setStatus();return}
 render()}

// ---------- Interactie ----------
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,i=+b.dataset.i,w=getWeek(wk);
 if(a==='close'){if(b.classList.contains('ov')&&e.target!==b)return;sheet=null;delArm=false;render();return}
 if(a==='status'){if(b.dataset.login){mode='login';render()}else queueSync(10);return}
 if(a==='prev'||a==='next'){wk=key(addDays(fromKey(wk),a==='prev'?-7:7));render();scrollTo(0,0);return}
 if(a==='type'){const d=w.days[i],v=b.dataset.v;const ops=[{o:'type',wk,i,v}];
  if(isCook(v)&&!d.dish){d.type=v;ops.push(...planOps(wk,i))}act(...ops);return}
 if(a==='kid'){act({o:'kid',wk,i,v:!w.days[i].kid});return}
 if(a==='plan'){act(...planOps(wk));return}
 if(a==='swap'){act(...planOps(wk,i));return}
 if(a==='lock'){act({o:'lock',wk,i,v:!w.days[i].lock});return}
 if(a==='pick'){sheet={type:'pick',i,q:''};render();return}
 if(a==='choose'){const j=sheet.i,id=b.dataset.id||null;sheet=null;act({o:'dish',wk,i:j,id,lock:!!id});return}
 if(a==='share'){shareList(b);return}
 if(a==='clr'){act({o:'clr',wk});return}
 if(a==='delx'){const it=cur[+b.dataset.n];if(it)act({o:'delx',wk,id:it.xid});return}
 if(a==='dels'){sheet='staples-open';act({o:'dels',id:b.dataset.id});return}
 if(a==='fish'){act({o:'fish',v:Math.max(0,Math.min(7,S.settings.fish+ +b.dataset.v))});return}
 if(a==='filt'){filt=b.dataset.v;render();return}
 if(a==='new'){sheet={type:'edit',id:null};delArm=false;render();return}
 if(a==='edit'){sheet={type:'edit',id:b.dataset.id};delArm=false;render();return}
 if(a==='del'){if(!delArm){delArm=true;render();return}const id=sheet.id;sheet=null;delArm=false;act({o:'ddel',id});return}
 if(a==='logout'){if(pending.length&&!navigator.onLine)return;sb&&sb.auth.signOut();session=null;LS.del('sw-user');mode='login';render();return}
});
async function shareList(b){const t=listText();if(!t)return;
 if(navigator.share){try{await navigator.share({title:'Boodschappen',text:t})}catch(e){}return}
 try{await navigator.clipboard.writeText(t);b.textContent='Gekopieerd';setTimeout(()=>{b.textContent='Kopieer lijst'},1600)}
 catch(e){const ta=document.createElement('textarea');ta.value=t;ta.className='search';ta.style.minHeight='200px';document.querySelector('.bar').after(ta);ta.select()}}
root.addEventListener('change',e=>{const c=e.target.closest('[data-chk]');if(!c)return;const it=cur[+c.dataset.chk];if(it)act({o:'chk',wk,id:it.id,v:c.checked})});
root.addEventListener('input',e=>{
 if(e.target.id==='dq'){dq=e.target.value;document.getElementById('dlist').innerHTML=dishList()}
 if(e.target.id==='pq'){sheet.q=e.target.value;document.getElementById('plist').innerHTML=pickList()}});
root.addEventListener('focusout',()=>setTimeout(()=>{if(deferred)softRender()},50));
root.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,fd=new FormData(f),k=f.dataset.form;
 if(k==='login'){busy=true;loginErr='';render();
  const {data,error}=await sb.auth.signInWithPassword({email:String(fd.get('e')).trim(),password:String(fd.get('p'))});
  busy=false;if(error){loginErr=/invalid/i.test(error.message)?'E-mailadres of wachtwoord klopt niet.':(navigator.onLine?error.message:'Geen internet. Probeer opnieuw met bereik.');render();return}
  session=data.session;LS.set('sw-user',session.user.email);mode='app';render();startLive();queueSync(10);return}
 if(k==='extra'){const n=String(fd.get('n')||'').trim();if(!n)return;act({o:'addx',wk,x:{id:uid(),name:n,st:SK[fd.get('s')]||'w'}});
  setTimeout(()=>{const i=document.querySelector('[data-form=extra] input');i&&i.focus()},0);return}
 if(k==='staple'){const g=parseIng(fd.get('n'));if(!g)return;sheet='staples-open';act({o:'adds',x:{id:uid(),...g}});return}
 if(k==='dish'){const n=String(fd.get('n')||'').trim();if(!n)return;
  const x={id:sheet.id||'u'+uid(),n,t:fd.get('t'),k:fd.get('k'),kid:fd.get('kid')?1:0,ing:String(fd.get('ing')||'').split('\n').map(parseIng).filter(Boolean)};
  sheet=null;act({o:'dsave',x})}});
addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(['week','lijst','gerechten'].includes(t)){tab=t;if(typeof sheet==='object')sheet=null;render();scrollTo(0,0)}});
addEventListener('online',()=>{setStatus();queueSync(50)});
addEventListener('offline',setStatus);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)queueSync(50)});
setInterval(()=>{if(!document.hidden)sync()},30000);

// ---------- Opstarten ----------
let live=null;
function startLive(){if(live||!sb)return;
 try{live=sb.channel('smulweek').on('postgres_changes',{event:'*',schema:'public',table:TABLE,filter:'id=eq.'+HID},()=>queueSync(150)).subscribe()}catch(e){}}
async function boot(){
 if(!configured()||!window.supabase){mode='local';render();return}
 sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'sw-auth'}});
 sb.auth.onAuthStateChange((_ev,s)=>{session=s;setStatus()});
 try{const {data}=await sb.auth.getSession();session=data.session}catch(e){}
 // Al eens aangemeld op dit toestel? Dan meteen de app tonen, ook offline.
 mode=(session||LS.get('sw-user',null))?'app':'login';
 render();
 if(session){startLive();queueSync(10)}}
render();
boot();
})();
