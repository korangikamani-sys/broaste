/* Broasté closing app — v6 (login + cloud sync + offline) */
{
const VER=23;
const STOCK=false; /* Stock wapas lana ho to true. Data server par mehfooz hai */ /* version.txt ke barabar rakho */
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROWS=[
 {k:'gross',t:'Gross Sales',s:'g'},
 {k:'fp',t:'Foodpanda Sales',s:'m'},
 {k:'online',t:'Online Transfers',s:'m'},
 {k:'dc',t:'Delivery Charges',s:'m'},
 {k:'exp',t:'Daily Expense',s:'m'},
 {k:'yest',t:'Add Yesterday Cash',s:'p'},
 {k:'other',t:'Add Other Cash',s:'p'}
];
const DEFSET={title:'BROASTÉ – DAILY CLOSING',branch:'',dayStart:6,showDesc:true,staffDays:0,staffEditDays:0,
 presets:{gross:[],fp:[],online:['Card','Easypaisa','JazzCash','Bank'],dc:['FoodGo'],exp:['Staff','Khana','Bun','Bijli bill','Gas','Rider'],yest:['Rider pending'],other:[]}};

/* ---------- storage ---------- */
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let SES=load('b6_ses',null);           // {token,user}
let C=load('b6_cache',{closings:{},settings:{}}); // closings: {date:{data,locked,updated_at,updated_by}}
let OUT=load('b6_out',{});             // pending saves {date:data}
const saveC=()=>store('b6_cache',C), saveOut=()=>store('b6_out',OUT);
const SET=()=>{const s=Object.assign({},DEFSET,C.settings||{});s.presets=Object.assign({},DEFSET.presets,(C.settings||{}).presets||{});return s};
const isAdmin=()=>SES&&SES.user&&SES.user.role==='admin';

/* ---------- helpers ---------- */
const pad2=x=>String(x).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today=()=>{const d=new Date();if(d.getHours()<(+SET().dayStart||0))d.setDate(d.getDate()-1);return ymd(d)};
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,k)=>{const d=pd(s);d.setDate(d.getDate()+k);return ymd(d)};
const fmtDate=s=>pd(s).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const wd=s=>pd(s).toLocaleDateString('en-GB',{weekday:'long'});
const n=x=>Math.round(x||0).toLocaleString('en-PK');
const num=s=>{s=String(s||'').replace(/,/g,'');let t=0;for(const m of s.matchAll(/([+-]?)(\d+(?:\.\d+)?)/g))t+=(m[1]==='-'?-1:1)*parseFloat(m[2]);return t};
const blank=()=>{const o={};for(const r of ROWS)o[r.k]=[];return o};
const clean=o=>{o=o||{};const x=blank();if(o.by)x.by=String(o.by).slice(0,40);if(Array.isArray(o.xd)&&o.xd.length)x.xd=o.xd.slice(-300);for(const r of ROWS){const v=o[r.k];if(Array.isArray(v))x[r.k]=v.filter(i=>i&&+i.a).map(i=>{const e={d:String(i.d||''),a:+i.a};if(i.id)e.id=String(i.id);if(i.t)e.t=+i.t;if(i.w)e.w=String(i.w).slice(0,40);return e});else if(v&&num(v))x[r.k]=[{d:'',a:num(v)}]}return x};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const mk=(d,a,live)=>{const e={id:uid(),d,a};if(live){e.t=Date.now();e.w=SES.user.name||SES.user.username}return e};
/* do phone ek sath likhein to dono ki entries rahen: id se milao, hatai hui (xd) wapas na aayen */
function merge(srv,mine){
 srv=clean(srv);mine=clean(mine);const xd=new Set([...(srv.xd||[]),...(mine.xd||[])]);
 for(const r of ROWS){const have=new Set(mine[r.k].map(i=>i.id).filter(Boolean));
  mine[r.k]=[...mine[r.k],...srv[r.k].filter(i=>i.id&&!have.has(i.id))].filter(i=>!i.id||!xd.has(i.id))}
 if(xd.size)mine.xd=[...xd].slice(-300);if(!mine.by&&srv.by)mine.by=srv.by;return mine}
/* report mein ek jaise kharche ek line mein (FoodGo ki 8 entries = 1 total) */
const FGN='FoodGo extra DC',isFg=d=>/^\s*food\s*go/i.test(d||'');
function grp(it){const m=new Map();for(const i of it){const f=isFg(i.d),k=f?'foodgo':(i.d||'').trim().toLowerCase();const g=m.get(k);if(g){g.a+=i.a;g.c++}else m.set(k,{d:f?FGN:i.d,a:i.a,c:1})}return[...m.values()].map(g=>({d:(g.d||'—')+(g.c>1?` (${g.c})`:''),a:g.a}))}
/* list mein FoodGo ki sab entries ek line: dabao to alag alag khulti hain */
let fgOpen=false;
function fgList(items,row){const f=items.filter(x=>isFg(x.i.d));if(f.length<2)return items.map(row).join('');let done=false;
 return items.map(x=>{if(!isFg(x.i.d))return row(x);if(done)return'';done=true;
  return `<details class="fg"${fgOpen?' open':''}><summary><span class="d"><b data-nt>${FGN}</b><small>${f.length} dafa · dabao to alag alag dekho</small></span><span class="a">${n(sum(f.map(y=>y.i)))}</span></summary>${f.map(row).join('')}</details>`}).join('')}
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('fg'))fgOpen=e.target.open},true);
const isEmpty=d=>ROWS.every(r=>!(d[r.k]||[]).length);
const sum=a=>(a||[]).reduce((t,i)=>t+(+i.a||0),0);
function calc(D){const v={};for(const r of ROWS)v[r.k]=sum(D[r.k]);v.net=v.gross-v.fp-v.online-v.dc-v.exp+v.yest+v.other;return v}
const dataOf=d=>OUT[d]||(C.closings[d]&&C.closings[d].data)||null;
const allDates=()=>[...new Set([...Object.keys(C.closings),...Object.keys(OUT)])].filter(d=>{const x=dataOf(d);return x&&!isEmpty(clean(x))}).sort().reverse();
function report(date,D){
 const s=SET(),v=calc(D),out=['*'+s.title+'*'];
 if(s.branch)out.push(s.branch);
 out.push('Date: '+fmtDate(date),'');
 for(const r of ROWS){
  if(r.k==='yest')out.push('');
  out.push(`${r.t}: ${r.s==='m'?'('+n(v[r.k])+')':n(v[r.k])}`);
  const it=D[r.k]||[];
  if(s.showDesc&&it.some(i=>i.d))for(const i of(r.k==='exp'?grp(it):it))out.push(`   • ${i.d||'—'}: ${n(i.a)}`);
 }
 out.push('','*Net Cash in Hand: Rs. '+n(v.net)+'*');
 if(D.by)out.push('Closed by: '+D.by);
 return out.join('\n');
}
function printSlip(date,D){
 const s=SET(),v=calc(D),row=(t,x,neg)=>`<tr><td>${esc(t)}</td><td>${neg?'('+n(x)+')':n(x)}</td></tr>`;
 let h=`<img src="logo.png" alt="" class="pl"><div class="pt">${esc(s.title)}</div>${s.branch?`<div class="pc">${esc(s.branch)}</div>`:''}<div class="pc">${fmtDate(date)} · ${wd(date)}</div><hr><table>`;
 for(const r of ROWS){if(r.k==='yest')h+='</table><hr><table>';h+=row(r.t,v[r.k],r.s==='m');
  const it=D[r.k]||[];if(s.showDesc&&it.some(i=>i.d))for(const i of(r.k==='exp'?grp(it):it))h+=`<tr class="sub"><td>&nbsp;&nbsp;${esc(i.d||'—')}</td><td>${n(i.a)}</td></tr>`}
 h+=`</table><hr><table class="net"><tr><td>NET CASH IN HAND</td><td>Rs. ${n(v.net)}</td></tr></table><hr>`;
 if(D.by)h+=`<div class="pc">Closed by: <b>${esc(D.by)}</b></div>`;
 h+=`<div class="pc sm">Printed ${new Date().toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</div><div class="pc sm">Signature: ____________</div>`;
 let el=$('printArea');if(!el){el=document.createElement('div');el.id='printArea';el.setAttribute('data-nt','');document.body.appendChild(el)}
 el.innerHTML=h;const im=el.querySelector('img');const go=()=>setTimeout(()=>window.print(),50);if(im&&!im.complete){im.onload=go;im.onerror=go}else go();
}
const waLink=(d,D)=>'https://wa.me/?text='+encodeURIComponent(report(d,D));
const CU=new WeakMap();
function countTo(el,v,pre){const from=CU.get(el)??v;CU.set(el,v);if(from===v||matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=pre+n(v);return}
 const t0=performance.now(),d=420;cancelAnimationFrame(el._r);const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=pre+n(from+(v-from)*e);if(k<1)el._r=requestAnimationFrame(step)};el._r=requestAnimationFrame(step)}
const flash=t=>{const m=$('msg');m.textContent=t;m.classList.add('on');clearTimeout(flash.t);flash.t=setTimeout(()=>m.classList.remove('on'),2000)};
const copy=async t=>{try{await navigator.clipboard.writeText(t);flash('Copy ho gaya ✓')}catch(e){flash('Copy nahi hua')}};
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
const ERR={NAME_REQUIRED:'Naam likhein',ITEM_MISSING:'Item nahi mila',BAD_QTY:'Quantity sahi likhein',WRONG_LOGIN:'Username ya password ghalat hai',TOO_MANY_TRIES:'Bohat ghalat koshishen. 10 minute baad try karein',USER_DISABLED:'Ye account band hai. Admin se baat karein',
 LOGIN_REQUIRED:'Dobara login karein',ADMIN_ONLY:'Sirf admin ye kar sakta hai',LOCKED:'Ye closing lock hai',TOO_OLD:'Itni purani closing staff nahi badal sakta',
 PASSWORD_SHORT:'Password kam se kam 6 huroof ka ho',WRONG_PASSWORD:'Purana password ghalat hai',ALREADY_SETUP:'Admin pehle se bana hua hai',SELF_DEMOTE:'Apna admin account band nahi kar sakte',
 DUP:'Ye username pehle se hai',NET:'Internet nahi hai',IMAGE_BAD:'Tasveer sahi nahi',IMAGE_LIMIT:'Is din ki 30 tasveerein ho chuki hain'};
const errText=e=>ERR[e]||String(e||'Kuch ghalat hua');

/* ---------- server ---------- */
async function rpc(fn,args){
 let r;
 try{r=await fetch(BR_CFG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:BR_CFG.key,Authorization:'Bearer '+BR_CFG.key},body:JSON.stringify(args||{})})}
 catch(e){throw 'NET'}
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){const m=(j&&(j.message||j.hint))||'';const code=Object.keys(ERR).find(k=>m.includes(k))||(j&&j.code==='23505'?'DUP':m||('HTTP '+r.status));throw code}
 return j;
}
const T=()=>SES&&SES.token;

/* ---------- sync ---------- */
let syncing=false,syncState='ok';
function setSync(s,txt){syncState=s;const b=$('sync');b.className='sync '+(s==='ok'?'':s);b.querySelector('span').textContent=txt}
function showSync(){
 const p=Object.keys(OUT).length;
 if(!navigator.onLine)setSync('off',p?`Offline · ${p} baqi`:'Offline');
 else if(syncing)setSync('busy','Sync…');
 else if(p)setSync('busy',p+' upload baqi');
 else if(syncState!=='err')setSync('ok','Synced');
}
async function sync(full){
 if(!T()||syncing)return;
 if(!navigator.onLine){showSync();return}
 syncing=true;showSync();
 try{
  for(const d of Object.keys(OUT)){
   try{const was=OUT[d],cur=(await rpc('get_closings',{p_token:T(),p_from:d,p_to:d})||[])[0];
    const snap=cur?merge(cur.data,was):was;
    const r=await rpc('save_closing',{p_token:T(),p_day:d,p_data:snap});
    const busy=OUT[d]!==was;if(busy)OUT[d]=merge(snap,OUT[d]);else delete OUT[d];
    C.closings[d]=Object.assign(C.closings[d]||{},{data:busy?OUT[d]:snap,updated_at:r.updated_at,updated_by:SES.user.name||SES.user.username});
    if(cur&&CUR===d&&TAB==='closing')renderClosing();
   }catch(e){if(e==='NET')throw e;if(e==='LOGIN_REQUIRED')throw e;flash(fmtDate(d)+': '+errText(e));delete OUT[d]}
  }
  saveOut();
  if(full!==false){
   const [list,set]=await Promise.all([rpc('get_closings',{p_token:T()}),rpc('get_settings',{p_token:T()})]);
   const m={};for(const x of list||[])m[x.date]={data:x.data,locked:x.locked,updated_at:x.updated_at,updated_by:x.updated_by};
   C.closings=m;C.settings=set||{};C.at=Date.now();
   try{const me=await rpc('me',{p_token:T()});SES.user=me;store('b6_ses',SES)}catch(e){}
  }
  saveC();syncState='ok';
 }catch(e){
  if(e==='LOGIN_REQUIRED'){syncing=false;logout(true);flash('Session khatam, dobara login karein');return}
  if(e!=='NET'){syncState='err';setSync('err','Sync error')}
 }
 syncing=false;showSync();
 if(full!==false)renderAll();shRender();
 if(syncState==='ok'&&navigator.onLine&&Object.keys(OUT).length){clearTimeout(tmr);tmr=setTimeout(()=>sync(false),900)}
}
let tmr;
function queueSave(d,data){
 OUT[d]=JSON.parse(JSON.stringify(data));saveOut();
 C.closings[d]=Object.assign(C.closings[d]||{},{data:OUT[d]});saveC();
 showSync();clearTimeout(tmr);tmr=setTimeout(()=>sync(false),700);
}
addEventListener('online',()=>sync());addEventListener('offline',showSync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&T()&&Date.now()-(C.at||0)>20000)sync()});

/* ---------- auth ---------- */
let mode='login';
async function boot(){
 if(SES&&SES.token){startApp();sync();return}
 showAuth('login');
 try{if(await rpc('needs_setup',{}))showAuth('setup')}catch(e){}
}
function showAuth(m){
 mode=m;document.querySelectorAll('.langTop button').forEach(b=>b.classList.toggle('on',b.dataset.lang===(window.BR_LANG||'ru')));$('auth').hidden=false;$('app').hidden=true;
 const st=m==='setup';
 $('setupFields').hidden=!st;$('fPass2').hidden=!st;
 $('authSub').textContent=st?'Pehli dafa · Admin account banayein':'Daily Closing · Staff login';
 $('authBtn').textContent=st?'Admin account banao':'Login';
 $('fPass').autocomplete=st?'new-password':'current-password';
 $('authFoot').textContent=st?'Ye account admin ka hoga. Password yaad rakhein, sirf aap ko pata hoga.':'Account admin banata hai. Password bhool gaye to admin se reset karwayein.';
 $('authErr').textContent='';
}
$('eye').addEventListener('click',()=>{const p=$('fPass');const sh=p.type==='password';p.type=sh?'text':'password';$('fPass2').type=p.type;$('eye').textContent=sh?'Chupao':'Dikhao'});
$('authForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const u=$('fUser').value.trim().toLowerCase(),p=$('fPass').value;
 $('authErr').textContent='';
 if(!/^[a-z0-9._-]{3,30}$/.test(u)){$('authErr').textContent='Username 3+ huroof: a-z, 0-9, . _ -';return}
 if(mode==='setup'){
  if(!$('fName').value.trim()){$('authErr').textContent='Apna naam likhein';return}
  if(p.length<6){$('authErr').textContent=ERR.PASSWORD_SHORT;return}
  if(p!==$('fPass2').value){$('authErr').textContent='Dono password match nahi karte';return}
 }
 $('authBtn').disabled=true;
 try{
  const r=mode==='setup'?await rpc('setup_admin',{p_username:u,p_name:$('fName').value.trim(),p_pass:p}):await rpc('login',{p_username:u,p_pass:p});
  if(r&&r.error)throw r.error;
  SES={token:r.token,user:r.user};store('b6_ses',SES);
  $('fPass').value='';$('fPass2').value='';
  startApp();await sync();
  if(mode==='setup'&&Object.keys(load('br4_db',{})||{}).length)flash('Purana phone data Admin → Data se upload karein');
 }catch(x){$('authErr').textContent=errText(x)}
 $('authBtn').disabled=false;
});
async function logout(silent){
 const t=T();
 if(Object.keys(OUT).length&&!silent&&navigator.onLine)await sync(false);
 if(t&&navigator.onLine)rpc('logout',{p_token:t}).catch(()=>{});
 SES=null;store('b6_ses',null);
 if(!Object.keys(OUT).length){C={closings:{},settings:C.settings||{}};saveC()}
 showAuth('login');
}

/* ---------- tabs ---------- */
const ICON={
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 closing:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 reports:'<path d="M4 6h16M4 12h16M4 18h10"/>',
 summary:'<path d="M5 20V11M12 20V5M19 20v-7"/>',
 stock:'<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
 admin:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
};
let TAB='home';
function buildTabs(){
 const t=[['home','Home'],['closing','Closing'],...(STOCK?[['stock','Stock']]:[]),['reports','Reports'],['summary','Summary'],['admin',isAdmin()?'Admin':'Account']];
 $('tabs').innerHTML=t.map(([k,l])=>`<button role="tab" data-tab="${k}" aria-selected="${k===TAB}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${l}</button>`).join('');
}
function fitBottom(){const tb=document.querySelector('.tabs'),br=document.querySelector('.bar');const h=(tb?tb.offsetHeight:0)+(TAB==='closing'&&br?br.offsetHeight:0);document.documentElement.style.setProperty('--bb',h+'px')}
addEventListener('resize',()=>fitBottom());
if(window.ResizeObserver)new ResizeObserver(()=>fitBottom()).observe(document.querySelector('.bar'));
/* keyboard khule to neeche wali bars chhupa do */
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('input:not([type=checkbox]):not([type=file]):not([type=date]),textarea,select')&&!e.target.closest('.auth'))document.body.classList.add('kb')});
document.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(!(a&&a.matches&&a.matches('input:not([type=checkbox]):not([type=file]):not([type=date]),textarea,select')))document.body.classList.remove('kb')},60));
function showTab(t){
 TAB=t;
 for(const x of['home','closing','stock','reports','summary','admin'])$('tab-'+x).hidden=x!==t;
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));
 renderTab();unlockPage(0);scrollTo(0,0);requestAnimationFrame(fitBottom);
}
function renderTab(){({home:renderHome,closing:renderClosing,stock:()=>{renderStock();loadInv()},reports:renderReports,summary:renderSummary,admin:()=>renderAdmin(true)})[TAB]()}
function renderAll(){buildTabs();renderChips();renderTab()}
function startApp(){setTimeout(()=>{renderK();loadK()},300);const lb=$('langBtn');if(lb)lb.textContent=(window.BR_LANG||'ru')==='en'?'Roman':'EN';$('auth').hidden=true;$('app').hidden=false;CUR=today();buildClosing();buildTabs();showTab('home');showSync()}

/* ---------- HOME ---------- */
const IC={cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',up:'<path d="M4 17l6-6 4 4 6-7"/><path d="M14 8h6v6"/>',cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',bag:'<path d="M6 7h12l1 13H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>'};
const ic=k=>`<svg viewBox="0 0 24 24">${IC[k]}</svg>`;
function renderHome(){
 const u=SES.user,h=new Date().getHours();
 const greet=h<12?'Subah bakhair':h<17?'Assalam o Alaikum':'Shaam bakhair';
 const td=today();
 $('hello').innerHTML=`${greet}, ${esc((u.name||u.username).split(' ')[0])}<small>${fmtDate(td)} · ${wd(td)}</small>`;
 const D=clean(dataOf(td)),v=calc(D),started=!isEmpty(D),lk=C.closings[td]&&C.closings[td].locked;
 $('todayCard').innerHTML=`<div class="glare"></div><div class="coin" aria-hidden="true"><i>B</i><i>Rs</i></div><div class="tl"><span>AAJ KI CLOSING</span><span class="st ${lk?'lk':started?'':'no'}"><i></i>${lk?'Locked':started?'Jaari hai':'Shuru nahi hui'}</span></div>
<div class="big" id="heroNet">Rs. 0</div><div class="sm">Gross ${n(v.gross)} · Kharcha ${n(v.exp)} · Foodpanda ${n(v.fp)}</div>${D.by?`<div class="sm" style="margin-top:4px">Closed by: <b data-nt>${esc(D.by)}</b></div>`:''}
<button data-go="${td}">${started?'Closing jaari rakho →':'Aaj ki closing shuru karo →'}</button>`;
 {const hn=$('heroNet');CU.set(hn,0);countTo(hn,v.net,'Rs. ')}
 const ds=allDates(),net=d=>calc(clean(dataOf(d))).net;
 const tot=f=>ds.filter(f).reduce((t,d)=>t+net(d),0),cnt=f=>ds.filter(f).length;
 const yd=addDays(td,-1),mo=td.slice(0,7),pm=(()=>{const d=pd(td);d.setDate(1);d.setMonth(d.getMonth()-1);return ymd(d).slice(0,7)})();
 const dayN=pd(td).getDate(),pmSame=tot(d=>d.startsWith(pm)&&+d.slice(8)<=dayN),cur=tot(d=>d.startsWith(mo));
 const chg=pmSame?Math.round((cur-pmSame)/Math.abs(pmSame)*100):null;
 const wk=tot(d=>d>=addDays(td,-6)&&d<=td),pwk=tot(d=>d>=addDays(td,-13)&&d<=addDays(td,-7));
 const wchg=pwk?Math.round((wk-pwk)/Math.abs(pwk)*100):null;
 const avg=cnt(d=>d.startsWith(mo))?cur/cnt(d=>d.startsWith(mo)):0;
 const pct=x=>x===null?'':`<em class="${x<0?'neg':'pos'}">${x<0?'▼':'▲'} ${Math.abs(x)}%</em>`;
 const dim=new Date(pd(td).getFullYear(),pd(td).getMonth()+1,0).getDate();
 $('homeKpi').className='wg';
 $('homeKpi').innerHTML=`<div><span>${ic('cal')}Kal</span><b>${ds.includes(yd)?n(net(yd)):'—'}</b></div>
<div><span>${ic('up')}7 din</span><b>${n(wk)}</b>${pct(wchg)}</div>
<div><span>${ic('cash')}Is mahine</span><b>${n(cur)}</b>${pct(chg)}<div class="pr"><i style="width:${Math.round(dayN/dim*100)}%"></i></div></div>
<div><span>${ic('bag')}Roz ka average</span><b>${n(avg)}</b><em style="color:var(--mute)">${cnt(d=>d.startsWith(mo))} din</em></div>`;
 const days=[];for(let i=6;i>=0;i--)days.push(addDays(td,-i));
 const vals=days.map(d=>dataOf(d)?net(d):0),mx=Math.max(...vals.map(Math.abs),1);
 $('homeBars').innerHTML=days.map((d,i)=>`<div class="br"><span>${pd(d).toLocaleDateString('en-GB',{weekday:'short'})} ${pd(d).getDate()}</span><span class="tr"><i style="width:${vals[i]?Math.max(2,Math.abs(vals[i])/mx*100):0}%${vals[i]<0?';background:var(--neg)':''}"></i></span><b>${vals[i]?n(vals[i]):'—'}</b></div>`).join('');
 renderHomeSh();renderHomeLow();renderK();loadInv();loadK();
 const last=ds.slice(0,5);
 $('homeList').innerHTML=last.length?last.map(rowHtml).join(''):'<div class="empty">Abhi koi closing nahi.</div>';
}
function rowHtml(d){const v=calc(clean(dataOf(d))),c=C.closings[d]||{};
 return `<button class="row day chev" data-open="${d}"><span class="t"><span class="dt">${fmtDate(d)}${c.locked?' 🔒':''}${OUT[d]?' <span class="tag">upload baqi</span>':''}</span><span class="s">${wd(d)} · Sale ${n(v.gross)}${(clean(dataOf(d)).by||c.updated_by)?' · '+esc(clean(dataOf(d)).by||c.updated_by):''}</span></span><b class="${v.net<0?'neg':''}">${n(v.net)}</b></button>`}

/* ---------- CLOSING ---------- */
let CUR=null,S=blank(),PREV={},PREVD=null;
function buildClosing(){
 $('list').innerHTML=ROWS.map(r=>`<section class="grp ${r.s}">
<div class="hd"><span class="sg">${r.s==='m'?'−':r.s==='p'?'+':'Rs'}</span><span class="t">${r.t}</span><span class="v" id="v_${r.k}">0</span></div>
<div id="l_${r.k}"></div>
<form class="add" data-k="${r.k}"><input class="ad" id="d_${r.k}" placeholder="Description" autocomplete="off" enterkeyhint="next"><input class="am" id="a_${r.k}" inputmode="decimal" placeholder="Amount" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Add ${r.t}">+</button></form>
<div class="chips" id="c_${r.k}"></div></section>`).join('');
 renderChips();
}
function renderChips(){const p=SET().presets;for(const r of ROWS){const el=$('c_'+r.k);if(!el)continue;const a=p[r.k]||[];el.innerHTML=a.map(x=>`<button data-nt data-chip="${r.k}">${esc(x)}</button>`).join('');el.hidden=!a.length}}
const lockedNow=()=>!isAdmin()&&C.closings[CUR]&&C.closings[CUR].locked;
function renderClosing(){
 S=clean(dataOf(CUR));
 const v=calc(S),c=C.closings[CUR]||{},lk=lockedNow();
 $('date').value=CUR;
 $('cBy').textContent=fmtDate(CUR)+' · '+wd(CUR)+(c.updated_by?' · aakhri badlav: '+c.updated_by:'');
 PREVD=CUR;
 $('lockNote').hidden=!lk;$('list').classList.toggle('locked',!!lk);$('scanBox').classList.toggle('off',!!lk);renderImgs();
 for(const r of ROWS){
  $('v_'+r.k).textContent=r.s==='m'?'('+n(v[r.k])+')':n(v[r.k]);
  const pc=PREVD===CUR?(PREV[r.k]??S[r.k].length):S[r.k].length;PREV[r.k]=S[r.k].length;
  const rw=({i,ix})=>`<div class="it${ix>=pc?' new':''}"><span class="d" data-nt>${esc(i.d||'—')}${i.t?`<small>${hm(i.t)} · ${esc(i.w||'')}</small>`:''}</span><span class="a">${n(i.a)}</span><button class="x" data-k="${r.k}" data-i="${ix}" aria-label="Hatao">×</button></div>`,al=S[r.k].map((i,ix)=>({i,ix}));$('l_'+r.k).innerHTML=r.k==='exp'?fgList(al,rw):al.map(rw).join('');
 }
 $('closeSh').hidden=CUR!==today();if(CUR===today())drawSh($('closeSh'),false);
 countTo($('net'),v.net,'Rs. ');$('net').className=v.net<0?'neg':'';
 $('wa').href=waLink(CUR,S);
 const cb=$('closedBy');if(document.activeElement!==cb)cb.value=S.by||'';cb.disabled=!!lk;
 const me=SES.user.name||SES.user.username;$('cbMe').textContent=me;$('cbMe').hidden=!!(S.by&&S.by===me)||!!lk;
}
function change(){if(lockedNow()){flash(ERR.LOCKED);return}queueSave(CUR,S);renderClosing()}
document.addEventListener('submit',e=>{
 const f=e.target.closest('.add');if(!f)return;e.preventDefault();
 const k=f.dataset.k,a=num($('a_'+k).value);
 if(!a){$('a_'+k).focus();return}
 S[k].push(mk($('d_'+k).value.trim(),a,k==='exp'));$('a_'+k).value='';$('d_'+k).value='';change();$('d_'+k).focus();
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('ad')){e.preventDefault();e.target.nextElementSibling.focus()}});
$('date').addEventListener('change',e=>{if(e.target.value){CUR=e.target.value;renderClosing()}});
$('copy').addEventListener('click',()=>{if(!needBy())copy(report(CUR,S))});
function needBy(){if(S.by&&S.by.trim())return false;flash('Pehle apna naam likhein (Closed by)');const c=$('closedBy');c.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>c.focus(),350);c.parentElement.classList.add('shake');setTimeout(()=>c.parentElement.classList.remove('shake'),600);return true}
$('wa').addEventListener('click',e=>{if(needBy())e.preventDefault()});
$('prt').addEventListener('click',()=>{if(!needBy())printSlip(CUR,S)});
let byT;$('closedBy').addEventListener('input',e=>{if(lockedNow())return;S.by=e.target.value.trim();clearTimeout(byT);byT=setTimeout(()=>{queueSave(CUR,S);$('wa').href=waLink(CUR,S)},500)});
$('cbMe').addEventListener('click',()=>{if(lockedNow())return;S.by=SES.user.name||SES.user.username;queueSave(CUR,S);renderClosing()});

/* ---------- DRAWER SE CASH (live) ---------- */
const hm=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
const SHC=['FoodGo extra DC','Staff khana','Saman','Rider','Chai','Customer short','Advance'],SHQ=[50,100,150,200,300,500,1000];
let shCat='',shDay='';
const shCats=()=>[...new Set([...SHC,...(SET().presets.exp||[]).filter(x=>!DEFSET.presets.exp.includes(x))])];
const shItems=d=>clean(dataOf(d)).exp;
const shLocked=d=>!isAdmin()&&C.closings[d]&&C.closings[d].locked;
const shRow=(i,x)=>`<div class="it sh"><span class="d" data-nt>${esc(i.d||'—')}${i.t?`<small>${hm(i.t)} · ${esc(i.w||'')}</small>`:''}</span><span class="a">${n(i.a)}</span>${x&&i.id&&!shLocked(shDay)?`<button class="x" data-shx="${esc(i.id)}" aria-label="Hatao">×</button>`:''}</div>`;
function renderHomeSh(){for(const id of['homeSh','closeSh'])drawSh($(id),id==='homeSh')}
function drawSh(el,rows){if(!el)return;const a=shItems(today()),l=rows?a.slice(-3).reverse():[];
 el.innerHTML=`<div class="grp shc"><button class="shb" data-shopen="1"><span class="sg">−</span><span class="t"><b>Drawer se cash nikla?</b><small>Dabao aur foran likh do</small></span><span class="v">${n(sum(a))}</span></button>${l.map(i=>shRow(i)).join('')}</div>`}
function shSheet(){shDay=today();shCat='';
 sheet('Cash nikla',`<form id="shForm" autocomplete="off">
<div class="shg">${shCats().map(c=>`<button type="button" data-shc="${esc(c)}" aria-pressed="false" data-nt>${esc(c)}</button>`).join('')}</div>
<input id="shAmt" class="shA" inputmode="numeric" placeholder="Kitne paise" aria-label="Kitne paise" enterkeyhint="next">
<div class="shq">${SHQ.map(q=>`<button type="button" data-shq="${q}" data-nt>${n(q)}</button>`).join('')}</div>
<input id="shDesc" class="shD" placeholder="Kis ko / kis liye (jaise Wasey dinner)" aria-label="Kis ko / kis liye (jaise Wasey dinner)" maxlength="60" enterkeyhint="done">
<button class="btnP" type="submit">Likh do</button></form><div id="shList"></div>`);
 shRender();sync()}
function shRender(){if(TAB==='home'||TAB==='closing')renderHomeSh();const el=$('shList');if(!el||$('sheet').hidden)return;const a=shItems(shDay);
 el.innerHTML=`<p class="lbl"><span>Aaj drawer se nikla</span> <b data-nt>Rs. ${n(sum(a))}</b></p><div class="grp">${a.length?fgList(a.slice().reverse().map(i=>({i})),x=>shRow(x.i,true)):'<div class="empty">Abhi kuch nahi likha.</div>'}</div><p class="note">Yeh sab closing ke Daily Expense mein khud aa jata hai. Raat ko dobara mat likhein.</p>`}
function shSave(D){queueSave(shDay,D);if(CUR===shDay){S=D;if(TAB==='closing')renderClosing()}shRender()}
document.addEventListener('submit',e=>{if(e.target.id!=='shForm')return;e.preventDefault();
 if(shLocked(shDay))return flash(ERR.LOCKED);
 const a=num($('shAmt').value),t=$('shDesc').value.trim();
 if(!(a>0)){$('shAmt').focus();return flash('Amount likhein')}
 if(!shCat&&!t){$('shDesc').focus();return flash('Kis liye? Button dabayein ya likhein')}
 const D=clean(dataOf(shDay));D.exp.push(mk(shCat?(t?shCat+' - '+t:shCat):t,a,true));shSave(D);
 $('shAmt').value='';$('shDesc').value='';shPick('');if(document.activeElement)document.activeElement.blur();flash('Likh diya ✓ Rs. '+n(a))});
function shPick(c){shCat=c;document.querySelectorAll('[data-shc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.shc===c))}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.shopen)return shSheet();
 if(D.shc!==undefined){shPick(shCat===D.shc?'':D.shc);if(shCat&&!$('shAmt').value)$('shAmt').focus();return}
 if(D.shq){$('shAmt').value=D.shq;return}
 if(D.shx){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='Pakka?';b.classList.add('arm');return}
  if(shLocked(shDay))return flash(ERR.LOCKED);
  const o=clean(dataOf(shDay));o.exp=o.exp.filter(i=>i.id!==D.shx);o.xd=[...(o.xd||[]),D.shx];shSave(o);flash('Hat gayi')}});

/* ---------- REPORTS ---------- */
const MN=d=>pd(d).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
function renderReports(){
 const q=$('q').value.trim().toLowerCase();
 let ds=allDates();
 if(q)ds=ds.filter(d=>fmtDate(d).toLowerCase().includes(q)||d.includes(q)||ROWS.some(r=>clean(dataOf(d))[r.k].some(i=>i.d.toLowerCase().includes(q))));
 if(!ds.length){$('repList').innerHTML=`<div class="empty">${q?'Kuch nahi mila.':'Abhi koi closing nahi.'}</div>`;return}
 let h='',cur='';
 for(const d of ds){const m=MN(d);
  if(m!==cur){if(cur)h+='</div>';const tot=ds.filter(x=>MN(x)===m).reduce((t,x)=>t+calc(clean(dataOf(x))).net,0);h+=`<div class="month"><b>${m}</b><span>Rs. ${n(tot)}</span></div><div class="grp">`;cur=m}
  h+=rowHtml(d)}
 $('repList').innerHTML=h+'</div>';
}
$('q').addEventListener('input',renderReports);
/* section khula ho to peeche ka page bilkul na hile (iPhone par bhi) */
let lockY=null,shT;
function lockPage(){if(lockY!==null)return;lockY=scrollY;const b=document.body;b.classList.add('noscroll');b.style.top=-lockY+'px'}
function unlockPage(y){if(lockY===null)return;const to=y??lockY;lockY=null;const b=document.body;b.classList.remove('noscroll');b.style.top='';scrollTo({top:to,behavior:'instant'})}
function sheet(t,html){clearTimeout(shT);const sh=$('sheet');lockPage();sh.classList.remove('closing');$('sheet').querySelector('.pn').scrollTop=0;$('shT').textContent=t;$('shBody').innerHTML=html;sh.hidden=false}
const closeSheet=()=>{const sh=$('sheet');if(sh.hidden)return;sh.classList.add('closing');unlockPage();if(sh.contains(document.activeElement))document.activeElement.blur();clearTimeout(shT);shT=setTimeout(()=>{sh.hidden=true;sh.classList.remove('closing')},230)};
$('shClose').addEventListener('click',closeSheet);
$('sheet').addEventListener('touchmove',e=>{const p=e.target.closest&&e.target.closest('.pn');if(e.target.closest&&e.target.closest('.shq'))return;if(!p||p.scrollHeight<=p.clientHeight+1)e.preventDefault()},{passive:false});
$('sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
function openReport(d){
 const D=clean(dataOf(d)),c=C.closings[d]||{};
 sheet(fmtDate(d),`<pre>${esc(report(d,D))}</pre>${c.updated_by?`<p class="note" style="margin:0 4px 12px">Aakhri badlav: ${esc(c.updated_by)}${c.updated_at?' · '+new Date(c.updated_at).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):''}</p>`:''}
<div class="acts"><a class="wa" href="${esc(waLink(d,D))}" target="_blank" rel="noopener">WhatsApp</a><button data-rc="${d}">Copy</button><button data-prt="${d}" style="grid-column:1/-1">🖨 Print slip</button>
<button data-go="${d}">${c.locked&&!isAdmin()?'Dekho':'Edit karo'}</button>
${isAdmin()?`<button data-lock="${d}" data-v="${c.locked?0:1}">${c.locked?'🔓 Unlock':'🔒 Lock karo'}</button><button class="del" data-del="${d}" style="grid-column:1/-1">Delete</button>`:''}</div>`);
}

/* ---------- SUMMARY ---------- */
let MON=null;
function renderSummary(){
 MON=MON||today().slice(0,7);
 const[y,m]=MON.split('-').map(Number);
 $('mName').textContent=new Date(y,m-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
 const ds=allDates().filter(d=>d.startsWith(MON)).sort();
 if(!ds.length){$('sumBody').innerHTML='<div class="empty">Is mahine ki koi closing nahi.</div>';return}
 const Tt={};for(const r of ROWS)Tt[r.k]=0;Tt.net=0;
 const per=ds.map(d=>{const v=calc(clean(dataOf(d)));for(const k in Tt)Tt[k]+=v[k];return[d,v.net]});
 const best=per.reduce((a,b)=>b[1]>a[1]?b:a),mx=Math.max(...per.map(p=>Math.abs(p[1])),1);
 const ex={};for(const d of ds)for(const i of clean(dataOf(d)).exp){const k=(i.d||'Baghair detail').trim();ex[k]=(ex[k]||0)+i.a}
 const exs=Object.entries(ex).sort((a,b)=>b[1]-a[1]).slice(0,6),emx=exs.length?exs[0][1]:1;
 $('sumBody').innerHTML=`<div class="kpi2"><div><span>Net cash (total)</span><b>${n(Tt.net)}</b></div><div><span>Gross sales</span><b>${n(Tt.gross)}</b></div>
<div><span>Roz ka average net</span><b>${n(Tt.net/ds.length)}</b></div><div><span>Closings</span><b>${ds.length} din</b></div></div>
<p class="lbl">Mahine ka hisaab</p>
<div class="grp">${ROWS.map(r=>`<div class="row"><span class="t">${r.t}</span><b class="${r.s==='m'?'neg':r.s==='p'?'pos':''}">${r.s==='m'?'('+n(Tt[r.k])+')':n(Tt[r.k])}</b></div>`).join('')}
<div class="row"><span class="t"><b>Net Cash in Hand</b></span><b>${n(Tt.net)}</b></div></div>
<p class="lbl">Roz ka net · sab se zyada ${fmtDate(best[0])}</p>
<div class="grp bars">${per.map(([d,v])=>`<div class="br"><span>${pd(d).getDate()} ${pd(d).toLocaleDateString('en-GB',{month:'short'})}</span><span class="tr"><i style="width:${Math.max(2,Math.abs(v)/mx*100)}%${v<0?';background:var(--neg)':''}"></i></span><b>${n(v)}</b></div>`).join('')}</div>
${exs.length?`<p class="lbl">Sab se bare kharche</p><div class="grp bars">${exs.map(([k,v])=>`<div class="br" style="grid-template-columns:100px 1fr 78px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(k)}</span><span class="tr"><i style="width:${v/emx*100}%;background:var(--neg)"></i></span><b>${n(v)}</b></div>`).join('')}</div>`:''}
<div class="grp"><button class="row act" id="csvBtn">Is mahine ki Excel (CSV) file</button></div>`;
}
const shiftMon=k=>{const[y,m]=MON.split('-').map(Number);const d=new Date(y,m-1+k,1);MON=d.getFullYear()+'-'+pad2(d.getMonth()+1);renderSummary()};
$('mPrev').addEventListener('click',()=>shiftMon(-1));$('mNext').addEventListener('click',()=>shiftMon(1));
function csv(){
 const ds=allDates().filter(d=>d.startsWith(MON)).sort(),q=s=>'"'+String(s).replace(/"/g,'""')+'"';
 const L=[['Date',...ROWS.map(r=>r.t),'Net Cash in Hand','Closed by','Details'].map(q).join(',')];
 for(const d of ds){const D=clean(dataOf(d)),v=calc(D);L.push([d,...ROWS.map(r=>v[r.k]),v.net,D.by||'',ROWS.flatMap(r=>D[r.k].filter(i=>i.d).map(i=>r.t+': '+i.d+' '+i.a)).join('; ')].map(q).join(','))}
 download('broaste-'+MON+'.csv','\ufeff'+L.join('\n'),'text/csv');
}

/* ---------- ADMIN / ACCOUNT ---------- */
let ASEG='staff',USERS=[],LOG=[];
const ACT={inv_in:'Stock aaya',inv_out:'Stock istemal',inv_waste:'Wastage',inv_count:'Stock ginti',inv_delete:'Stock entry hatai',inv_item_new:'Naya stock item',inv_item_edit:'Stock item badla',image_add:'Slip/screenshot lagaya',image_delete:'Tasveer hatai',login:'Login kiya',login_fail:'Ghalat password',setup:'Admin bana',closing_new:'Nayi closing',closing_delete:'Closing delete',closing_lock:'Closing lock',closing_unlock:'Closing unlock',settings:'Settings badli',user_new:'Naya staff',user_edit:'Staff badla',password:'Password badla'};
function renderAdmin(fresh=true){
 if(!isAdmin()){$('admTitle').textContent='Account';$('admSeg').hidden=true;$('adminBody').innerHTML=accountHtml();return}
 $('admTitle').textContent='Admin';$('admSeg').hidden=false;
 const segs=[['staff','Staff'],['activity','Activity'],['settings','Settings'],['data','Data'],['account','Account']];
 $('admSeg').innerHTML=segs.map(([k,l])=>`<button data-seg="${k}" aria-selected="${k===ASEG}">${l}</button>`).join('');
 const B=$('adminBody');
 if(ASEG==='staff'){
  B.innerHTML=`<div class="grp">${USERS.length?USERS.map(u=>`<button class="row chev" data-user="${u.id}"><span class="av">${esc((u.name||u.username)[0].toUpperCase())}</span><span class="t">${esc(u.name||u.username)}${u.role==='admin'?'<span class="tag ad">ADMIN</span>':''}${u.active?'':'<span class="tag off">BAND</span>'}<span class="s">@${esc(u.username)} · ${u.last_login?'aakhri login '+new Date(u.last_login).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'kabhi login nahi'}</span></span></button>`).join(''):'<div class="empty ld">Load ho raha hai…</div>'}</div>
<div class="grp"><button class="row act" data-user="new">+ Naya staff account</button></div>
<p class="note">Staff sirf closing kar sakta hai. Delete, lock, settings aur staff sirf admin ke paas.</p>`;
  if(fresh)loadUsers();
 }else if(ASEG==='activity'){
  B.innerHTML=`<div class="grp">${LOG.length?LOG.map(a=>`<div class="row log"><span class="t"><span class="w">${esc(a.who)}</span> · ${esc(ACT[a.action]||a.action)}${a.detail&&a.action!=='login'?' · '+esc(/^\d{4}-\d\d-\d\d$/.test(a.detail)?fmtDate(a.detail):a.detail):''}<time>${new Date(a.at).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</time></span></div>`).join(''):'<div class="empty ld">Load ho raha hai…</div>'}</div>`;
  if(fresh)loadLog();
 }else if(ASEG==='settings'){
  const s=SET();
  B.innerHTML=`<p class="lbl">Report</p><div class="grp">
<div class="fld"><label for="sTitle">Title</label><input type="text" id="sTitle" value="${esc(s.title)}"></div>
<div class="fld"><label for="sBranch">Branch / note</label><input type="text" id="sBranch" value="${esc(s.branch)}" placeholder="Optional"></div>
<div class="fld"><label for="sDesc">Report mein description</label><input type="checkbox" class="tog" id="sDesc" ${s.showDesc?'checked':''}></div></div>
<p class="lbl">Din ka hisaab</p><div class="grp"><div class="fld"><label for="sDay">Subah kitne baje tak pichli date</label><input type="number" id="sDay" min="0" max="12" value="${+s.dayStart}" style="flex:.4"></div></div>
<p class="lbl">Staff ki hadd</p><div class="grp">
<div class="fld"><label for="sSD">Staff kitne din purani closings dekhe (0 = sab)</label><input type="number" id="sSD" min="0" max="365" value="${+s.staffDays||0}" style="flex:.4"></div>
<div class="fld"><label for="sSE">Staff kitne din purani closing badle (0 = koi hadd nahi)</label><input type="number" id="sSE" min="0" max="365" value="${+s.staffEditDays||0}" style="flex:.4"></div></div>
<p class="lbl">Jaldi wale buttons (comma se alag)</p><div class="grp">${ROWS.map(r=>`<div class="pre"><b>${r.t}</b><input type="text" data-pre="${r.k}" value="${esc((s.presets[r.k]||[]).join(', '))}" placeholder="jaise Staff, Bun"></div>`).join('')}</div>
<button class="btnP" id="sSave">Settings save karo</button><p class="note" style="margin-top:8px">Settings har phone par lag jayengi.</p>`;
 }else if(ASEG==='data'){
  const old=load('br4_db',{})||{},oc=Object.keys(old).filter(d=>!isEmpty(clean(old[d]))).length;
  B.innerHTML=`<div class="grp">
<div class="row"><span class="t">Cloud mein closings</span><b>${allDates().length}</b></div>
<div class="row"><span class="t">Upload baqi</span><b>${Object.keys(OUT).length}</b></div></div>
${oc?`<div class="grp"><button class="row act" id="upOld">Is phone ka purana data cloud mein daalo (${oc})</button></div>`:''}
<div class="grp"><button class="row act" id="syncNow">Abhi sync karo</button><button class="row act" id="bk">Backup download (JSON)</button>
<label class="row act" style="cursor:pointer">Backup se restore<input type="file" id="rs" accept=".json,application/json" hidden></label></div>
<p class="note">Data cloud mein mehfooz hai. Phone gum ho jaye ya app delete ho, login karte hi sab wapas aa jayega.</p>`;
 }else B.innerHTML=accountHtml();
}
function accountHtml(){const u=SES.user;
 const th=load('b6_theme','auto'),lg=window.BR_LANG||'ru';
 return `<p class="lbl" style="margin-top:0">Zabaan</p><div class="grp theme" style="grid-template-columns:1fr 1fr" data-nt>${[['ru','Roman Urdu'],['en','English']].map(([k,l])=>`<button data-lang="${k}" aria-pressed="${lg===k}">${l}</button>`).join('')}</div>
<p class="lbl" style="margin-top:0">Din / Raat mode</p><div class="grp theme">${[['auto','Auto','linear-gradient(90deg,#fff 50%,#000 50%)'],['light','Din','#fff'],['dark','Raat','#000']].map(([k,l,bg])=>`<button data-theme="${k}" aria-pressed="${th===k}"><i style="background:${bg}"></i>${l}</button>`).join('')}</div>
<div class="grp"><div class="row"><span class="av">${esc((u.name||u.username)[0].toUpperCase())}</span><span class="t"><b>${esc(u.name||u.username)}</b><span class="s">@${esc(u.username)} · ${u.role==='admin'?'Admin':'Staff'}</span></span></div></div>
<p class="lbl">Password badlo</p><div class="grp">
<div class="fld"><label for="pOld">Purana</label><input type="password" id="pOld" autocomplete="current-password"></div>
<div class="fld"><label for="pNew">Naya (6+)</label><input type="password" id="pNew" autocomplete="new-password"></div></div>
<button class="btnP" id="pSave">Password badlo</button>
<div class="grp" style="margin-top:20px"><button class="row act red" id="logoutBtn">Logout</button></div>
<p class="note" style="text-align:center">Broasté Closing · v18</p>`}
async function loadUsers(){try{USERS=await rpc('list_users',{p_token:T()})||[];if(TAB==='admin'&&ASEG==='staff')renderAdmin(false)}catch(e){if(e!=='NET')flash(errText(e))}}
async function loadLog(){try{LOG=await rpc('get_activity',{p_token:T(),p_limit:150})||[];if(TAB==='admin'&&ASEG==='activity')renderAdmin(false)}catch(e){if(e!=='NET')flash(errText(e))}}
function userSheet(id){
 const u=id==='new'?{username:'',name:'',role:'staff',active:true}:USERS.find(x=>x.id===id);if(!u)return;
 const me=u.id===SES.user.id;
 sheet(id==='new'?'Naya staff':'Staff badlo',`<div class="grp">
<div class="fld"><label for="uName">Naam</label><input type="text" id="uName" value="${esc(u.name)}"></div>
<div class="fld"><label for="uUser">Username</label><input type="text" id="uUser" value="${esc(u.username)}" autocapitalize="none" autocorrect="off"></div>
<div class="fld"><label for="uPass">${id==='new'?'Password (6+)':'Naya password'}</label><input type="text" id="uPass" placeholder="${id==='new'?'':'Khaali = wahi rahe'}" autocomplete="off"></div>
<div class="fld"><label for="uRole">Role</label><select id="uRole" ${me?'disabled':''}><option value="staff" ${u.role==='staff'?'selected':''}>Staff</option><option value="admin" ${u.role==='admin'?'selected':''}>Admin</option></select></div>
<div class="fld"><label for="uAct">Account chalu</label><input type="checkbox" class="tog" id="uAct" ${u.active?'checked':''} ${me?'disabled':''}></div></div>
<button class="btnP" data-usave="${id}">Save karo</button>
<p class="note" style="margin-top:8px">Password badalne ya account band karne se wo staff har phone se logout ho jayega.</p>`);
}
async function saveUser(id){
 const args={p_token:T(),p_id:id==='new'?null:id,p_username:$('uUser').value.trim().toLowerCase(),p_name:$('uName').value.trim(),p_pass:$('uPass').value,p_role:$('uRole').value,p_active:$('uAct').checked};
 if(!/^[a-z0-9._-]{3,30}$/.test(args.p_username))return flash('Username: 3+ huroof a-z 0-9 . _ -');
 if(id==='new'&&args.p_pass.length<6)return flash(ERR.PASSWORD_SHORT);
 try{await rpc('save_user',args);closeSheet();flash('Save ho gaya ✓');USERS=[];renderAdmin()}catch(e){flash(errText(e))}
}
async function saveSettings(){
 const s=SET();
 s.title=$('sTitle').value.trim()||DEFSET.title;s.branch=$('sBranch').value.trim();s.showDesc=$('sDesc').checked;
 s.dayStart=Math.max(0,Math.min(12,+$('sDay').value||0));s.staffDays=Math.max(0,+$('sSD').value||0);s.staffEditDays=Math.max(0,+$('sSE').value||0);
 document.querySelectorAll('[data-pre]').forEach(i=>s.presets[i.dataset.pre]=i.value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,15));
 try{await rpc('set_settings',{p_token:T(),p_value:s});C.settings=s;saveC();renderChips();flash('Settings save ✓')}catch(e){flash(errText(e))}
}
async function restore(t){
 const f=t.files[0];if(!f)return;
 try{const d=JSON.parse(await f.text());const arr=Array.isArray(d)?d:Array.isArray(d.closings)?d.closings:[];let c=0;
  for(const r of arr){const date=r.date,data=r.data||r;if(/^\d{4}-\d\d-\d\d$/.test(date||'')&&!isEmpty(clean(data))){OUT[date]=clean(data);c++}}
  saveOut();await sync();flash(c+' closings restore ✓');renderAdmin()}catch(x){flash('Ye file sahi nahi')}
 t.value='';
}

/* ---------- global clicks ---------- */
let armed=null;
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.tab)return showTab(D.tab);
 if(D.seg){ASEG=D.seg;return renderAdmin()}
 if(D.chip){$('d_'+D.chip).value=b.textContent;$('a_'+D.chip).focus();return}
 if(b.classList.contains('x')&&D.k){const g=S[D.k].splice(+D.i,1)[0];if(g&&g.id)S.xd=[...(S.xd||[]),g.id];return change()}
 if(D.open)return openReport(D.open);
 if(D.go){closeSheet();CUR=D.go;return showTab('closing')}
 if(D.rc)return copy(report(D.rc,clean(dataOf(D.rc))));
 if(D.prt)return printSlip(D.prt,clean(dataOf(D.prt)));
 if(D.lock){try{await rpc('lock_closing',{p_token:T(),p_day:D.lock,p_locked:D.v==='1'});C.closings[D.lock].locked=D.v==='1';saveC();closeSheet();flash(D.v==='1'?'Lock ho gayi 🔒':'Unlock ho gayi');renderTab()}catch(x){flash(errText(x))}return}
 if(D.del){if(armed!==b){armed=b;b.textContent='Pakka delete? Dobara dabao';return}
  try{await rpc('delete_closing',{p_token:T(),p_day:D.del});delete C.closings[D.del];delete OUT[D.del];saveC();saveOut();closeSheet();flash('Delete ho gaya');renderTab()}catch(x){flash(errText(x))}return}
 if(D.theme){store('b6_theme',D.theme);applyTheme();return renderAdmin(false)}
 if(D.lang){if(D.lang!==(window.BR_LANG||'ru'))window.BR_setLang(D.lang);return}
 if(D.img)return openImg(+D.img);
 if(D.imgdel)return delImg(+D.imgdel,b);
 if(D.ocradd!==undefined)return ocrAdd();
 if(D.user)return userSheet(D.user);
 if(D.usave)return saveUser(D.usave);
 switch(b.id){
  case'csvBtn':return csv();
  case'sSave':return saveSettings();
  case'syncNow':await sync();return renderAdmin();
  case'bk':return download('broaste-backup-'+today()+'.json',JSON.stringify({app:'broaste',v:6,closings:allDates().map(d=>({date:d,data:clean(dataOf(d))}))},null,1),'application/json');
  case'upOld':{const old=load('br4_db',{})||{};let c=0;for(const d in old){const x=clean(old[d]);if(!isEmpty(x)&&!C.closings[d]){OUT[d]=x;c++}}saveOut();await sync();flash(c+' closings upload ✓');try{localStorage.removeItem('br4_db')}catch(x){}return renderAdmin()}
  case'pSave':try{await rpc('change_password',{p_token:T(),p_old:$('pOld').value,p_new:$('pNew').value});$('pOld').value='';$('pNew').value='';flash('Password badal gaya ✓')}catch(x){flash(errText(x))}return;
  case'logoutBtn':if(armed!==b){armed=b;b.textContent='Pakka logout?';return}return logout();
  case'sync':return sync();
  case'langBtn':return window.BR_setLang((window.BR_LANG||'ru')==='en'?'ru':'en');
  case'themeBtn':{const o=['auto','light','dark'],c=load('b6_theme','auto');store('b6_theme',o[(o.indexOf(c)+1)%3]);applyTheme();flash({auto:'Auto',light:'Din',dark:'Raat'}[load('b6_theme','auto')]);if(TAB==='admin')renderAdmin(false);return}
  case'scanSlip':return $('fSlip').click();
  case'scanPay':return $('fPay').click();
 }
});
document.addEventListener('change',e=>{if(e.target.id==='rs')restore(e.target);if(e.target.id==='fSlip'||e.target.id==='fPay'){const fs=[...e.target.files];e.target.value='';if(fs.length)scanFiles(fs,e.target.id==='fSlip'?'slip':'payment')}});

/* ---------- 3D tilt (hero card) ---------- */
(()=>{const card=()=>$('todayCard');let raf;
 const mv=e=>{const c=card();if(!c||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{c.classList.add('tilting');c.style.transform=`rotateX(${(.5-y)*14}deg) rotateY(${(x-.5)*16}deg) translateZ(8px)`;c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')})};
 const out=()=>{const c=card();if(!c)return;c.classList.remove('tilting');c.style.transform='';c.style.setProperty('--gx','70%');c.style.setProperty('--gy','0%')};
 document.addEventListener('pointermove',e=>{if(e.target.closest&&e.target.closest('#todayCard'))mv(e)},{passive:true});
 document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#todayCard'))mv(e)},{passive:true});
 document.addEventListener('pointerup',out,{passive:true});document.addEventListener('pointercancel',out,{passive:true});
 document.addEventListener('pointerout',e=>{if(e.target.closest&&e.target.closest('#todayCard')&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('#todayCard')))out()},{passive:true});
})();

/* ---------- depth: reveal + tilt on every card ---------- */
(()=>{
 const RM=matchMedia('(prefers-reduced-motion:reduce)');
 const SEL='.grp,.wg>div,.kpi2>div,.scan button,.mp';
 const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>{let k=0;for(const e of es)if(e.isIntersecting){const t=e.target;t.style.setProperty('--d',(Math.min(k++,6)*0.05)+'s');t.classList.add('in');io.unobserve(t)}},{rootMargin:'0px 0px -6% 0px'}):null;
 const prep=root=>{if(!root||!root.querySelectorAll)return;const list=[...(root.matches&&root.matches(SEL)?[root]:[]),...root.querySelectorAll(SEL)];
  for(const c of list){if(c.dataset.c3)continue;c.dataset.c3=1;c.classList.add('c3');
   if(!c.querySelector(':scope>.gl')){const g=document.createElement('i');g.className='gl';g.setAttribute('aria-hidden','true');c.prepend(g)}
   if(io&&!RM.matches&&!c.closest('.sheet')){c.classList.add('rv');io.observe(c)}}};
 new MutationObserver(ms=>{for(const m of ms)for(const x of m.addedNodes)if(x.nodeType===1)prep(x)}).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',()=>prep(document.body));prep(document.body);
 /* re-play reveal on tab change */
 document.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))setTimeout(()=>{if(!io||RM.matches)return;document.querySelectorAll('main section:not([hidden]) .c3').forEach(c=>{c.classList.remove('in');c.classList.add('rv');io.observe(c)})},0)},true);
 let cur=null,raf;
 const tiltable=c=>c&&!c.querySelector('input,select,textarea')&&!c.closest('.sheet');
 const move=e=>{if(RM.matches)return;const c=e.target.closest&&e.target.closest('.c3');if(c!==cur&&cur)reset(cur);if(!tiltable(c))return;cur=c;
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,amp=Math.max(2,Math.min(7,320/r.width*3));
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{c.classList.add('tl');c.style.setProperty('--rx',((.5-y)*amp)+'deg');c.style.setProperty('--ry',((x-.5)*amp)+'deg');c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')})};
 const reset=c=>{if(!c)return;c.classList.remove('tl');c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')};
 document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerdown',move,{passive:true});
 const end=()=>{reset(cur);cur=null};document.addEventListener('pointerup',end,{passive:true});document.addEventListener('pointercancel',end,{passive:true});document.addEventListener('scroll',end,{passive:true});
})();

/* ---------- theme ---------- */
function applyTheme(){const t=load('b6_theme','auto');if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;
 const dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.querySelector('meta[name=theme-color]').content=dark?'#000000':'#f2f2f7';
 const ico=$('themeIco');if(ico)ico.innerHTML=t==='auto'?'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>':t==='light'?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>':'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'}
applyTheme();matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>{if(e.target.closest('button'))e.preventDefault()},{passive:false});

/* ---------- images (slips + screenshots) ---------- */
const IMGS={};
async function loadImgs(d,force){if(!T()||!navigator.onLine)return;if(IMGS[d]&&!force)return;try{IMGS[d]=await rpc('get_images',{p_token:T(),p_day:d})||[];if(TAB==='closing'&&CUR===d)renderImgs(true)}catch(e){}}
function renderImgs(noload){
 const a=IMGS[CUR];if(!noload)loadImgs(CUR);
 $('imgs').innerHTML=a&&a.length?`<div class="thumbs">${a.map(i=>`<button data-img="${i.id}"><img src="${esc(i.img)}" alt=""><span>${i.kind==='slip'?'Slip':'Payment'}</span></button>`).join('')}</div>`:'';
}
function openImg(id){const i=(IMGS[CUR]||[]).find(x=>x.id===id);if(!i)return;
 sheet(i.kind==='slip'?'POS slip':'Payment screenshot',`<img class="big-img" src="${esc(i.img)}" alt=""><p class="note" style="margin:0 4px 12px">${esc(i.who||'')} · ${new Date(i.created_at).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</p>
<div class="acts"><button data-done="1" onclick="document.getElementById('shClose').click()">Band karo</button><button class="del" data-imgdel="${i.id}">Delete</button></div>`)}
async function delImg(id,b){if(armed!==b){armed=b;b.textContent='Pakka?';return}
 try{await rpc('delete_image',{p_token:T(),p_id:id});IMGS[CUR]=(IMGS[CUR]||[]).filter(x=>x.id!==id);closeSheet();renderImgs(true);flash('Hat gayi')}catch(e){flash(errText(e))}}
function readImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{ok(im)};im.onerror=()=>no('IMAGE_BAD');im.src=u})}
function toCanvas(im,maxW,gray){const sc=Math.min(1,maxW/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
 if(gray){const d=x.getImageData(0,0,c.width,c.height),p=d.data;let mn=255,mx=0;for(let i=0;i<p.length;i+=4){const g=p[i]*.3+p[i+1]*.59+p[i+2]*.11;p[i]=g;if(g<mn)mn=g;if(g>mx)mx=g}
  const r=Math.max(1,mx-mn);for(let i=0;i<p.length;i+=4){let g=(p[i]-mn)/r*255;g=g<140?Math.max(0,g-40):Math.min(255,g+40);p[i]=p[i+1]=p[i+2]=g}x.putImageData(d,0,0)}
 return c}
let TESS=null;
function loadTess(){if(window.Tesseract)return Promise.resolve();return TESS||(TESS=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';sc.onload=ok;sc.onerror=()=>{TESS=null;no('NET')};document.head.appendChild(sc)}))}
let worker=null;
async function ocr(canvas,onp){await loadTess();if(!worker)worker=await Tesseract.createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text'&&onp)onp(m.progress)}});const r=await worker.recognize(canvas);return r.data.text||''}
const AMT=/(?:rs\.?|pkr)?\s*([0-9]{1,3}(?:,[0-9]{3})+|[0-9]{2,7})(?:\.[0-9]{1,2})?/gi;
const GUESS=[['fp',/panda/i],['dc',/deliver|\bd\s*\/?\s*c\b|food\s*go/i],['online',/card|credit|debit|online|bank|easy\s*paisa|jazz|transfer|raast|ibft|visa|master/i],['exp',/expense|kharch|petty/i],['gross',/gross|total\s*sale|net\s*sale|grand\s*total|total\s*amount|sale\s*total|total/i]];
function parseSlip(text){
 const out=[];
 for(let ln of text.split(/\n+/)){ln=ln.replace(/\s+/g,' ').trim();if(ln.length<3)continue;
  const m=[...ln.matchAll(AMT)].map(x=>+x[1].replace(/,/g,'')).filter(x=>x>=10);if(!m.length)continue;
  if(/\b(20\d\d|19\d\d)\b|\d{1,2}[:\/.-]\d{1,2}[:\/.-]\d{2,4}|phone|tel|ntn|strn|invoice\s*#|order\s*#|qty/i.test(ln)&&!GUESS.some(g=>g[1].test(ln)))continue;
  const label=ln.replace(AMT,' ').replace(/[^a-z ]/gi,' ').replace(/\s+/g,' ').trim();
  const g=GUESS.find(g=>g[1].test(ln));
  out.push({raw:ln,d:label.slice(0,30),a:m[m.length-1],k:g?g[0]:''});
 }
 /* sirf ek line Gross bane: 'gross/sale' wali pehle, warna pehli 'total' */
 const strong=out.find(o=>o.k==='gross'&&/gross|sale/i.test(o.raw));let got=false;
 for(const o of out)if(o.k==='gross'){if(strong?o!==strong:got)o.k='';else got=true}
 return out.slice(0,30);
}
const BANKS=/easy\s*paisa|jazz\s*cash|sada\s*pay|naya\s*pay|meezan|hbl|habib|ubl|united bank|mcb|allied|alfalah|faysal|askari|bank al|standard chartered|js bank|raast|ibft/i;
function parsePay(text){
 const cands=[];
 for(const m of text.matchAll(/(?:rs\.?|pkr|amount|paid|sent|transferred|received)[^0-9\n]{0,14}([0-9]{1,3}(?:,[0-9]{3})+|[0-9]{2,7})(?:\.[0-9]{1,2})?/gi))cands.push(+m[1].replace(/,/g,''));
 const a=cands.length?cands.sort((x,y)=>cands.filter(v=>v===y).length-cands.filter(v=>v===x).length||y-x)[0]:0;
 const b=(text.match(BANKS)||[''])[0].replace(/\s+/g,' ').trim();
 return{raw:(text.split('\n').find(l=>/[0-9]{3}/.test(l))||'').trim(),d:b?b.replace(/\b\w/g,c=>c.toUpperCase()):'Online',a,k:'online'};
}
let OCR=[];
async function scanFiles(files,kind){
 if(lockedNow())return flash(ERR.LOCKED);
 const day=CUR;
 sheet(kind==='slip'?'Slip scan ho rahi hai':'Screenshots parh raha hoon',`<p class="note" style="margin:0 4px" id="ocrSt">Tasveer tayyar ho rahi hai…</p><div class="prog"><i id="ocrP"></i></div><p class="note" style="margin:0 4px">Pehli dafa thora waqt lagta hai (scanner download hota hai).</p>`);
 OCR=[];let up=0;
 for(let fi=0;fi<files.length;fi++){
  let im;try{im=await readImg(files[fi])}catch(e){flash('Tasveer nahi khuli');continue}
  const store=toCanvas(im,1400,false).toDataURL('image/jpeg',.72);
  if(navigator.onLine&&T()){try{const r=await rpc('add_image',{p_token:T(),p_day:day,p_kind:kind,p_img:store});(IMGS[day]=IMGS[day]||[]).push({id:r.id,kind,img:store,created_at:r.created_at,who:SES.user.name||SES.user.username});up++}catch(e){flash(errText(e))}}
  const st=$('ocrSt');if(st)st.textContent=`Parh raha hoon… ${fi+1}/${files.length}`;
  try{const txt=await ocr(toCanvas(im,1800,true),p=>{const b=$('ocrP');if(b)b.style.width=Math.round((fi+p)/files.length*100)+'%'});
   if(kind==='slip')OCR.push(...parseSlip(txt));else{const r=parsePay(txt);OCR.push(r)}}
  catch(e){flash(e==='NET'?'Scanner ke liye internet chahiye (pehli dafa)':'Parh nahi saka')}
 }
 if(CUR===day)renderImgs(true);
 showOcr(kind,up,files.length);
}
function showOcr(kind,up,total){
 const opts=k=>`<option value="">— Chhor do —</option>`+ROWS.map(r=>`<option value="${r.k}" ${r.k===k?'selected':''}>${r.t}</option>`).join('');
 sheet(kind==='slip'?'Slip se mila':'Screenshots se mila',`${up?`<p class="note" style="margin:0 4px 10px">✓ ${up}/${total} tasveer closing ke saath save</p>`:''}
${OCR.length?`<p class="note" style="margin:0 4px 10px">Har line check karein: amount theek karein, jagah chunein. Jo nahi chahiye use "Chhor do" rehne dein.</p>
<div class="grp ocr">${OCR.map((o,i)=>`<div class="ln ${o.k?'on':''}" id="ol${i}"><span class="raw" data-nt>${esc(o.raw||'—')}</span><select data-oi="${i}" aria-label="Kahan daalein">${opts(o.k)}</select><input class="am" data-oa="${i}" inputmode="decimal" value="${o.a||''}" aria-label="Amount"><input data-od="${i}" value="${esc(o.d)}" placeholder="Description" style="grid-column:1/-1" aria-label="Description"></div>`).join('')}</div>
<button class="btnP" data-ocradd="1">Chuni hui lines closing mein daalo</button>`:`<div class="empty">Koi amount nahi mila. Tasveer saaf ho, slip seedhi ho, aur roshni achi ho. Figures neeche khud likh dein.</div>`}
<p class="note" style="margin-top:10px">Scan ghalat bhi ho sakta hai. Har amount khud check karein. Manual entry hamesha chalti hai.</p>`);
 document.querySelectorAll('[data-oi]').forEach(sel=>sel.addEventListener('change',()=>$('ol'+sel.dataset.oi).classList.toggle('on',!!sel.value)));
}
function ocrAdd(){
 if(CUR&&lockedNow())return flash(ERR.LOCKED);
 let c=0;S=clean(dataOf(CUR));
 document.querySelectorAll('[data-oi]').forEach(sel=>{const i=sel.dataset.oi,k=sel.value,a=num(document.querySelector(`[data-oa="${i}"]`).value),d=document.querySelector(`[data-od="${i}"]`).value.trim();
  if(k&&a){S[k].push(mk(d,a));c++}});
 if(!c)return flash('Koi line nahi chuni');
 queueSave(CUR,S);closeSheet();renderClosing();flash(c+' entries add ho gayin ✓');
}

/* ---------- STOCK / INVENTORY ---------- */
let INV=load('b6_inv',[])||[],INVM=load('b6_invm',[])||[],CATF='',invBusy=false;
const KIND={in:['Aaya','+','pos'],out:['Istemal','−','neg'],waste:['Wastage','−','neg'],count:['Ginti','=','']};
const q3=x=>{x=+x||0;return Math.round(x*100)/100===Math.round(x)?n(x):(Math.round(x*100)/100).toLocaleString('en-PK')};
const lowItems=()=>INV.filter(i=>i.active&&+i.min>0&&+i.stock<=+i.min);
async function loadInv(){if(!STOCK||!T()||!navigator.onLine||invBusy)return;invBusy=true;
 try{const [a,b]=await Promise.all([rpc('get_inventory',{p_token:T()}),rpc('inv_moves_list',{p_token:T(),p_from:addDays(today(),-1),p_limit:300})]);
  INV=a||[];INVM=b||[];store('b6_inv',INV);store('b6_invm',INVM);
  if(TAB==='stock')renderStock();if(TAB==='home')renderHomeLow()}catch(e){if(e!=='NET'&&e!=='LOGIN_REQUIRED')flash(errText(e))}
 invBusy=false}
function renderHomeLow(){const el=$('homeLow');if(!el)return;if(!STOCK){el.innerHTML='';return}if(SET().stockLock&&!isAdmin()){el.innerHTML='';return}const lo=lowItems();
 const pc=INV.filter(i=>i.active&&(i.category==='Chicken pieces'||i.category==='Burgers'));
 const pcH=pc.length?`<p class="lbl">Bacha hua maal</p><div class="grp"><button class="row chev" data-tab="stock"><span class="t pcs">${pc.map(i=>`<span class="pcc${+i.min>0&&+i.stock<=+i.min?' lo':''}"><small data-nt>${esc(i.name)}</small><b>${q3(i.stock)}</b></span>`).join('')}</span></button></div>`:'';
 el.innerHTML=pcH+(lo.length?`<p class="lbl">Kam stock</p><div class="grp lowc"><button class="row chev" data-tab="stock"><span class="t">${lo.slice(0,6).map(i=>`<span class="lowtag" data-nt>${esc(i.name)} · ${q3(i.stock)} ${esc(i.unit)}</span>`).join('')}${lo.length>6?`<span class="lowtag">+${lo.length-6}</span>`:''}</span></button></div>`:'')}
function renderStock(){
 const LK=!!SET().stockLock;$('tab-stock').classList.toggle('stLocked',LK&&!isAdmin());
 $('stLock').innerHTML=LK?(isAdmin()?`<div class="lockBan adm"><span>🔒 Staff ke liye lock hai · unhein "abhi ban raha hai" dikh raha hai</span><button id="stUnlock">Live karo</button></div>`:`<div class="uc"><div class="ucIc">🚧</div><b>Stock system abhi ban raha hai</b><p>Jald live hoga. Tab tak closing pehle ki tarah karte rahein.</p><div class="tick"><span>BROASTÉ · Inventory jald aa raha hai · Stock · Khareed · Istemal · Wastage · Ginti · </span><span>BROASTÉ · Inventory jald aa raha hai · Stock · Khareed · Istemal · Wastage · Ginti · </span></div></div>`):(isAdmin()?`<div class="lockBan"><span>🟢 Stock sab ke liye live hai</span><button id="stLockBtn">Lock karo</button></div>`:'');
 const act=INV.filter(i=>i.active),lo=lowItems(),td=today();
 const TILE=[['Chicken pieces','Chicken pieces · kitne bache'],['Burgers','Burgers · kitne bache']];
 $('stTiles').innerHTML=TILE.map(([c,t])=>{const it=act.filter(i=>i.category===c);if(!it.length)return'';
  return `<p class="lbl">${t}</p><div class="tiles">${it.map(i=>{const low=+i.min>0&&+i.stock<=+i.min;return `<div class="tile${low?' low':''}"><button class="tn" data-item="${i.id}" data-nt>${esc(i.name)}</button><b>${q3(i.stock)}</b><span class="tu">${low?'KAM':esc(i.unit)}</span><div class="tb"><button class="qm" data-qk="out" data-qi="${i.id}" aria-label="Minus">−</button><button class="qp" data-qk="in" data-qi="${i.id}" aria-label="Plus">+</button></div></div>`}).join('')}</div>`}).join('');
 const buy=INVM.filter(m=>m.kind==='in'&&m.day===td).reduce((t,m)=>t+(+m.cost||0),0);
 $('stKpi').innerHTML=`<div><span>Items</span><b>${act.length}</b></div><div><span>Kam stock</span><b class="${lo.length?'neg':''}">${lo.length}</b></div><div style="grid-column:1/-1"><span>Aaj ki khareed</span><b>Rs. ${n(buy)}</b></div>`;
 const cats=[...new Set(act.map(i=>i.category))].sort();
 $('stCats').innerHTML=cats.length>1?['',...cats].map(c=>`<button data-cat="${esc(c)}" aria-pressed="${CATF===c}" ${c?'data-nt':''}>${c?esc(c):'Sab'}</button>`).join(''):'';
 const q=$('sq').value.trim().toLowerCase();
 let list=(isAdmin()?INV:act).filter(i=>(CATF||!(['Chicken pieces','Burgers'].includes(i.category)&&i.active))&&(!CATF||i.category===CATF)&&(!q||i.name.toLowerCase().includes(q)||i.category.toLowerCase().includes(q)));
 if(!INV.length){$('stList').innerHTML=`<div class="grp"><div class="empty">${isAdmin()?'Abhi koi stock item nahi. Neeche se item banayein ya starter list daal dein.':'Abhi koi stock item nahi. Admin items banayega.'}</div></div>`}
 else if(!list.length)$('stList').innerHTML='<div class="grp"><div class="empty">Kuch nahi mila.</div></div>';
 else{let h='',cur=null;
  for(const i of list.sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name))){
   if(i.category!==cur){if(cur!==null)h+='</div>';h+=`<div class="month"><b data-nt>${esc(i.category)}</b></div><div class="grp">`;cur=i.category}
   const low=+i.min>0&&+i.stock<=+i.min,pc=+i.min>0?Math.max(3,Math.min(100,+i.stock/(+i.min*3)*100)):Math.min(100,+i.stock>0?60:0);
   h+=`<div class="row stk${i.active?'':' off'}"><button class="stIn" data-item="${i.id}"><span class="t"><span class="dt" data-nt>${esc(i.name)}</span>${i.active?'':'<span class="tag off">BAND</span>'}${low?'<span class="tag lowt">KAM</span>':''}<span class="s">${+i.min>0?'Kam se kam '+q3(i.min)+' '+esc(i.unit):'Hadd set nahi'}</span><span class="sb"><i style="width:${pc}%${low?';background:var(--neg)':''}"></i></span></span><b class="${low?'neg':''}">${q3(i.stock)} <small data-nt>${esc(i.unit)}</small></b></button><span class="qb"><button class="qm" data-qk="out" data-qi="${i.id}" aria-label="Minus">−</button><button class="qp" data-qk="in" data-qi="${i.id}" aria-label="Plus">+</button></span></div>`}
  $('stList').innerHTML=h+'</div>'}
 $('stAdmin').innerHTML=isAdmin()?`<div class="grp"><button class="row act" data-itemedit="new">+ Naya stock item</button>${INV.length?'':'<button class="row act" id="stStarter">Starter list daalo (baad mein badal sakte hain)</button>'}<button class="row act" id="stCsv">Stock report (CSV)</button></div>`:'';
 const tm=INVM.filter(m=>m.day===td);
 $('stToday').innerHTML=tm.length?tm.map(moveRow).join(''):'<div class="empty">Aaj koi stock entry nahi.</div>';
}
function moveRow(m){const k=KIND[m.kind]||['?','',''];
 return `<div class="row log"><span class="t"><span class="w" data-nt>${esc(m.item)}</span> · ${k[0]}${m.note?' · <span data-nt>'+esc(m.note)+'</span>':''}<time>${esc(m.who||'')} · ${new Date(m.at).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}${+m.cost?' · Rs. '+n(m.cost):''}</time></span><b class="${k[2]}">${k[1]}${q3(m.qty)} <small data-nt>${esc(m.unit)}</small></b>${isAdmin()||m.mine?`<button class="x" data-mvdel="${m.id}" aria-label="Hatao">×</button>`:''}</div>`}
let MVK='in';
function itemSheet(id,k){const i=INV.find(x=>x.id===id);if(!i)return;MVK=k||MVK||'in';
 sheet(i.name,`<div class="kpi2"><div><span>Abhi stock</span><b>${q3(i.stock)} <small data-nt>${esc(i.unit)}</small></b></div><div><span>Kam se kam</span><b>${+i.min>0?q3(i.min):'—'}</b></div></div>
<div class="seg" id="mvSeg">${Object.entries(KIND).map(([k,v])=>`<button data-mvk="${k}" aria-selected="${k===MVK}">${v[0]}</button>`).join('')}</div>
<div class="grp">
<div class="fld"><label for="mvQty" id="mvQl">Kitna</label><input type="text" inputmode="decimal" id="mvQty" placeholder="0"><span class="s" data-nt>${esc(i.unit)}</span></div>
<div class="fld" id="mvCostF"><label for="mvCost">Qeemat (Rs)</label><input type="text" inputmode="decimal" id="mvCost" placeholder="0"></div>
<div class="fld"><label for="mvNote">Note</label><input type="text" id="mvNote" placeholder="Optional" data-nt></div>
<div class="fld" id="mvExpF"><label for="mvExp">Aaj ke Daily Expense mein bhi daalo</label><input type="checkbox" class="tog" id="mvExp" checked></div>
</div>
<p class="note" id="mvHint" style="margin:-6px 4px 12px"></p>
<button class="btnP" data-mvsave="${i.id}">Save karo</button>
${isAdmin()?`<div class="grp" style="margin-top:14px"><button class="row act" data-itemedit="${i.id}">Item badlo</button></div>`:''}
<p class="lbl">Is item ki history</p><div class="grp" id="mvHist"><div class="empty ld">Load ho raha hai…</div></div>`);
 mvKind(MVK);if(k)setTimeout(()=>{const q=$('mvQty');if(q)q.focus()},380);
 rpc('inv_moves_list',{p_token:T(),p_item:id,p_limit:40}).then(r=>{const el=$('mvHist');if(el)el.innerHTML=(r&&r.length)?r.map(moveRow).join(''):'<div class="empty">Abhi koi entry nahi.</div>'}).catch(()=>{const el=$('mvHist');if(el)el.innerHTML='<div class="empty">Internet chahiye.</div>'});
}
function mvKind(k){MVK=k;document.querySelectorAll('[data-mvk]').forEach(b=>b.setAttribute('aria-selected',b.dataset.mvk===k));
 const cf=$('mvCostF'),ef=$('mvExpF');if(cf)cf.hidden=k!=='in';if(ef)ef.hidden=k!=='in';
 const h=$('mvHint');if(h)h.textContent={in:'Naya maal aaya: stock mein plus hoga.',out:'Kitchen mein istemal hua: stock se minus hoga.',waste:'Kharab / zaya hua: stock se minus hoga.',count:'Asal mein kitna para hai gin kar likhein: stock isi par set ho jayega.'}[k];
 const ql=$('mvQl');if(ql)ql.textContent=k==='count'?'Gin kar kitna hai':'Kitna'}
async function saveMove(id,btn){
 const i=INV.find(x=>x.id===id),qty=num($('mvQty').value),cost=MVK==='in'?num($('mvCost').value):0,note=$('mvNote').value.trim();
 if(!(qty>0)&&!(MVK==='count'&&$('mvQty').value.trim()!==''))return flash('Quantity sahi likhein');
 if(!navigator.onLine)return flash('Internet nahi hai');
 btn.disabled=true;
 try{await rpc('add_inv_move',{p_token:T(),p_item:id,p_day:today(),p_kind:MVK,p_qty:qty,p_cost:cost,p_note:note});
  if(MVK==='in'&&cost>0&&$('mvExp').checked){const td=today(),D=clean(dataOf(td));if(!(C.closings[td]&&C.closings[td].locked&&!isAdmin())){D.exp.push(mk(i.name+' (stock)',cost,true));queueSave(td,D);if(CUR===td)S=D}}
  closeSheet();flash('Save ho gaya ✓');await loadInv();
 }catch(e){flash(errText(e))}btn.disabled=false}
function itemEditSheet(id){const i=id==='new'?{name:'',unit:'pcs',category:'',min:0,active:true}:INV.find(x=>x.id===+id);if(!i)return;
 const cats=[...new Set(INV.map(x=>x.category))];
 sheet(id==='new'?'Naya stock item':'Item badlo',`<div class="grp">
<div class="fld"><label for="ieName">Naam</label><input type="text" id="ieName" value="${esc(i.name)}" placeholder="jaise Bun" data-nt></div>
<div class="fld"><label for="ieUnit">Unit</label><input type="text" id="ieUnit" value="${esc(i.unit)}" list="units" data-nt><datalist id="units">${['pcs','kg','ltr','gram','packet','box','dozen','cylinder','bottle','carton'].map(u=>`<option value="${u}">`).join('')}</datalist></div>
<div class="fld"><label for="ieCat">Category</label><input type="text" id="ieCat" value="${esc(i.category)}" list="cats" placeholder="jaise Bread" data-nt><datalist id="cats">${[...new Set([...cats,'Chicken','Bread','Sauces','Oil & Coating','Fries & Veg','Packaging','Drinks','Other'])].map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
<div class="fld"><label for="ieMin">Kam se kam (alert)</label><input type="text" inputmode="decimal" id="ieMin" value="${+i.min||''}" placeholder="0"></div>
<div class="fld"><label for="ieAct">Item chalu</label><input type="checkbox" class="tog" id="ieAct" ${i.active?'checked':''}></div></div>
<button class="btnP" data-iesave="${id}">Save karo</button><p class="note" style="margin-top:8px">Stock "Kam se kam" se neeche jaye to Home aur Stock par alert aata hai.</p>`)}
async function saveItem(id,btn){
 const p={p_token:T(),p_id:id==='new'?null:+id,p_name:$('ieName').value.trim(),p_unit:$('ieUnit').value.trim(),p_category:$('ieCat').value.trim(),p_min:num($('ieMin').value),p_active:$('ieAct').checked};
 if(!p.p_name)return flash('Naam likhein');btn.disabled=true;
 try{await rpc('save_inv_item',p);closeSheet();flash('Save ho gaya ✓');await loadInv()}catch(e){flash(errText(e))}btn.disabled=false}
const STARTER=[['Chicken','kg','Chicken',20],['Fillet','kg','Chicken',5],['Bun','pcs','Bread',50],['Pita bread','pcs','Bread',20],['Cooking oil','ltr','Oil & Coating',20],['Coating flour','kg','Oil & Coating',10],['Masala / marinade','kg','Oil & Coating',2],['Fries','kg','Fries & Veg',10],['Lettuce','kg','Fries & Veg',1],['Cheese slices','pcs','Sauces',50],['Garlic mayo','kg','Sauces',3],['Ketchup sachet','pcs','Sauces',100],['Broast box','pcs','Packaging',50],['Burger box','pcs','Packaging',50],['Fries box','pcs','Packaging',50],['Paper bag','pcs','Packaging',50],['Soft drink 500ml','pcs','Drinks',24],['Water bottle','pcs','Drinks',24],['Gas cylinder','cylinder','Other',1]];
async function addStarter(btn){if(btn.dataset.arm!=='1'){btn.dataset.arm='1';btn.textContent='Pakka? '+STARTER.length+' items ban jayenge';return}
 btn.disabled=true;try{for(const[nm,u,c,m]of STARTER)await rpc('save_inv_item',{p_token:T(),p_id:null,p_name:nm,p_unit:u,p_category:c,p_min:m,p_active:true});flash(STARTER.length+' items ban gaye ✓');await loadInv()}catch(e){flash(errText(e))}btn.disabled=false}
async function stockCsv(){try{const m=await rpc('inv_moves_list',{p_token:T(),p_from:addDays(today(),-60),p_limit:1000})||[];const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
 const L=[['Date','Time','Item','Type','Qty','Unit','Cost (Rs)','Note','By'].map(q).join(',')];for(const x of m)L.push([x.day,new Date(x.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),x.item,(KIND[x.kind]||[x.kind])[0],x.qty,x.unit,x.cost,x.note,x.who||''].map(q).join(','));
 L.push('','"Current stock"');L.push(['Item','Category','Stock','Unit','Min'].map(q).join(','));for(const i of INV)L.push([i.name,i.category,i.stock,i.unit,i.min].map(q).join(','));
 download('broaste-stock-'+today()+'.csv','\ufeff'+L.join('\n'),'text/csv')}catch(e){flash(errText(e))}}
$('sq').addEventListener('input',renderStock);
setInterval(()=>{if(TAB==='stock'&&!document.hidden&&$('sheet').hidden)loadInv()},20000);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.cat!==undefined){CATF=D.cat;return renderStock()}
 if(D.item)return itemSheet(+D.item);
 if(D.qk)return itemSheet(+D.qi,D.qk);
 if(b.id==='stUnlock'||b.id==='stLockBtn'){const v=b.id==='stLockBtn';const s=SET();s.stockLock=v;try{await rpc('set_settings',{p_token:T(),p_value:s});C.settings=s;saveC();renderStock();flash(v?'Stock lock ho gaya 🔒':'Stock sab ke liye live ✓')}catch(x){flash(errText(x))}return}
 if(D.mvk)return mvKind(D.mvk);
 if(D.mvsave)return saveMove(+D.mvsave,b);
 if(D.itemedit)return itemEditSheet(D.itemedit);
 if(D.iesave)return saveItem(D.iesave,b);
 if(D.mvdel){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='?';return}try{await rpc('delete_inv_move',{p_token:T(),p_id:+D.mvdel});flash('Hat gayi');closeSheet();await loadInv()}catch(x){flash(errText(x))}return}
 if(b.id==='stStarter')return addStarter(b);
 if(b.id==='stCsv')return stockCsv();
 if(b.id==='stRefresh'){INV=INV;await loadInv();return flash('Stock refresh ✓')}
});

/* ---------- KITCHEN MESSAGES ---------- */
let KM=load('b6_km',[])||[],kBusy=false,kMax=+load('b6_kmax',0)||0,AC=null;
document.addEventListener('pointerdown',()=>{try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}},{passive:true});
function beep(){try{if(!AC)return;const t=AC.currentTime;[0,.18].forEach((d,k)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=k?1175:880;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.25,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.16);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.18)})}catch(e){}}
const ago=at=>{const s=Math.max(0,(Date.now()-new Date(at))/1000);return s<60?'abhi':s<3600?Math.floor(s/60)+' min pehle':s<86400?Math.floor(s/3600)+' ghante pehle':Math.floor(s/86400)+' din pehle'};
async function loadK(){if(!T()||!navigator.onLine||kBusy)return;kBusy=true;
 try{KM=await rpc('get_kmsgs',{p_token:T(),p_limit:30})||[];store('b6_km',KM);
  const top=KM.length?KM[0].id:0;if(top>kMax){if(kMax&&KM.some(m=>m.id>kMax&&!m.mine)){beep();try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}kMax=top;store('b6_kmax',kMax)}
  renderK()}catch(e){}
 kBusy=false}
function renderK(){
 const un=KM.filter(m=>!m.seen&&!m.mine),b=$('kBan');
 if(b){const m=un[0];b.innerHTML=m?`<div class="kban"><div class="kbi">👨‍🍳</div><div class="kbt"><small>Kitchen · <span data-nt>${esc(m.who||'')}</span> · ${ago(m.at)}${un.length>1?` · +${un.length-1}`:''}</small><p data-nt>${esc(m.text)}</p></div><button data-kack="${m.id}">Theek hai ✓</button></div>`:''}
 const h=$('homeK');if(!h)return;
 const last=KM.slice(0,4);
 h.innerHTML=`<p class="lbl">Kitchen se paighaam</p><div class="grp kgrp">${last.length?last.map(m=>`<div class="row km${m.seen||m.mine?'':' new'}"><span class="t"><span class="kmt" data-nt>${esc(m.text)}</span><span class="s"><span data-nt>${esc(m.who||'')}</span> · ${ago(m.at)}${m.seenBy&&m.seenBy.length?` · ✓ <span data-nt>${esc(m.seenBy.join(', '))}</span>`:''}</span></span>${m.mine||isAdmin()?`<button class="x" data-kdel="${m.id}" aria-label="Hatao">×</button>`:''}</div>`).join(''):'<div class="empty">Abhi koi paighaam nahi.</div>'}<button class="row act" id="kNew">👨‍🍳 Kitchen se message bhejo</button></div>`;
}
function stockLine(){const pick=c=>INV.filter(i=>i.active&&i.category===c).map(i=>`${i.name} ${q3(i.stock)}`).join(' · ');
 return [pick('Chicken pieces'),pick('Burgers')].filter(Boolean).join('\n')}
function kSheet(){
 const st=STOCK?stockLine():"";
 sheet('Kitchen message',`<div class="grp" style="padding:10px"><textarea id="kTxt" rows="4" maxlength="600" placeholder="Jaise: Thigh sirf 5 bachi hain, Zing X ka order abhi mat lo" data-nt></textarea></div>
<div class="kchips">${st?'<button data-kins="__stock">📦 Abhi ka stock daalo</button>':''}${['khatam hai, order mat lo','sirf thore bache hain','10 minute wait hai','naya maal tayyar hai','pehle purana maal nikalo'].map(x=>`<button data-kins="${esc(x)}">${esc(x)}</button>`).join('')}</div>
<button class="btnP" id="kSend">Counter ko bhejo</button><p class="note" style="margin-top:8px">Message sab phones par upar patti mein aayega, awaaz ke saath. Counter wale "Theek hai ✓" dabayenge to aap ko pata chal jayega kis ne dekha.</p>`);
}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.kack){try{await rpc('ack_kmsg',{p_token:T(),p_id:+D.kack});const m=KM.find(x=>x.id===+D.kack);if(m)m.seen=true;renderK()}catch(x){flash(errText(x))}return}
 if(D.kdel){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='?';return}try{await rpc('delete_kmsg',{p_token:T(),p_id:+D.kdel});KM=KM.filter(x=>x.id!==+D.kdel);renderK()}catch(x){flash(errText(x))}return}
 if(D.kins){const t=$('kTxt');if(!t)return;const add=D.kins==='__stock'?stockLine():D.kins;t.value=(t.value.trim()?t.value.trim()+(D.kins==='__stock'?'\n':' '):'')+add;t.focus();return}
 if(b.id==='kNew')return kSheet();
 if(b.id==='kSend'){const t=$('kTxt').value.trim();if(!t)return flash('Message likhein');if(!navigator.onLine)return flash('Internet nahi hai');b.disabled=true;
  try{await rpc('post_kmsg',{p_token:T(),p_text:t});closeSheet();flash('Counter ko bhej diya ✓');await loadK()}catch(x){flash(errText(x))}b.disabled=false;return}
});
setInterval(()=>{if(T()&&!document.hidden)loadK()},10000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&T())loadK()});
setInterval(()=>{if(TAB==='home'&&!document.hidden)renderK()},60000);

/* ---------- start ---------- */
boot();
/* ---------- update + hard refresh ---------- */
const typing=()=>document.body.classList.contains('kb')||!$('sheet').hidden;
async function wipeAndReload(){ /* sirf app ki files hatao: login aur likhi hui entries (localStorage) bilkul nahi */
 try{if(window.caches)for(const k of await caches.keys())if(k.startsWith('br-'))await caches.delete(k)}catch(e){}
 try{if(navigator.serviceWorker)for(const g of await navigator.serviceWorker.getRegistrations())await g.unregister()}catch(e){}
 location.replace(location.pathname+'?r='+Date.now())}
const liveVer=async()=>{const x=await fetch('version.txt?t='+Date.now(),{cache:'no-store'});if(!x.ok)throw 0;return (await x.text()).trim()};
let refing=false;
async function hardRefresh(){
 if(refing)return;refing=true;$('refBtn').classList.add('spin');flash('App refresh ho rahi hai…');
 try{await liveVer()}catch(e){refing=false;$('refBtn').classList.remove('spin');return flash('Internet nahi hai')}
 try{if(T()&&Object.keys(OUT).length)await Promise.race([sync(false),new Promise(k=>setTimeout(k,6000))])}catch(e){}
 try{sessionStorage.setItem('brRef','1')}catch(e){}
 wipeAndReload()}
let chkAt=0;
async function checkUpdate(){
 if(!navigator.onLine||document.hidden||refing||Date.now()-chkAt<20000)return;chkAt=Date.now();
 try{const v=await liveVer();if(!/^\d+$/.test(v)||+v<=VER)return;
  const last=JSON.parse(sessionStorage.getItem('brTry')||'null');if(last&&last.v===v&&Date.now()-last.t<120000)return;
  if(typing()){chkAt=0;return} /* likhte waqt kabhi reload nahi */
  sessionStorage.setItem('brTry',JSON.stringify({v,t:Date.now()}));wipeAndReload()}catch(e){}}
checkUpdate();setInterval(checkUpdate,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});addEventListener('pageshow',checkUpdate);addEventListener('online',checkUpdate);
$('refBtn').addEventListener('click',hardRefresh);$('verBtn').addEventListener('click',hardRefresh);$('verNo').textContent='Version '+VER;
try{if(sessionStorage.getItem('brRef')){sessionStorage.removeItem('brRef');setTimeout(()=>flash('App taza hai ✓ Version '+VER),900)}}catch(e){}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!sessionStorage.getItem('brUpd6')){sessionStorage.setItem('brUpd6',1);location.reload()}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{try{r.update()}catch(e){}}).catch(()=>{});}
}
