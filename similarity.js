/* similarity.js - similar-document detection for EVERY register (Legislation, Barangay, Municipal Ordinances, Signed Resolutions).
   Ported from commit d8d040c ("added new section") and widened from Barangay-only to all documents.
   Load it AFTER app.js. It wraps save(), sync(), render(), load()-time merging, del() and delSel(); app.js is not edited.
   With Supabase, run supabase/similarity.sql once (adds a "meta" column that stores reference no., links and the audit trail). */
(()=>{
const SW=new Set("the of a an and for to in on by with at from series s no nos number ng sa na mga at ang ay para upang ni nang kay sina ito nito".split(" "));
const AB={brgy:"barangay",res:"resolution",reso:"resolution",ord:"ordinance",cert:"certification",eo:"executive order",resolusyon:"resolution",ordinansa:"ordinance",sb:"sangguniang bayan",mun:"municipal"};
const nz=t=>String(t||"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(Boolean).flatMap(w=>(AB[w]||w).split(" ")).map(w=>w.replace(/^0+(?=\d)/,"")).filter(w=>!SW.has(w));
const lev=(a,b)=>{const m=a.length,n=b.length;if(!m||!n)return 0;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=c}return 1-p[n]/Math.max(m,n)};
const bgm=s=>{const x=[];for(let i=0;i<s.length-1;i++)x.push(s.slice(i,i+2));return x};
function tsim(a,b){const A=nz(a),B=nz(b);if(!A.length||!B.length)return 0;const used=new Set();let m=0;for(const w of A){let best=0,bi=-1;B.forEach((v,i)=>{if(used.has(i))return;const s=w==v?1:lev(w,v);if(s>best){best=s;bi=i}});if(best>=.8){m+=best;used.add(bi)}}
const d1=2*m/(A.length+B.length),x=bgm([...A].sort().join(" ")),y=bgm([...B].sort().join(" ")),cn={};y.forEach(g=>cn[g]=(cn[g]||0)+1);let h=0;x.forEach(g=>{if(cn[g]>0){h++;cn[g]--}});const d2=x.length+y.length?2*h/(x.length+y.length):0;return .6*d1+.4*d2}
function pno(t){t=String(t||"").toLowerCase();const n=t.match(/\b(?:no|blg|bilang)\.?\s*0*(\d+)/);if(!n)return null;const y=t.match(/(?:\bs\.?\s*|series\s+of\s+|series\s+)(\d{4})/)||t.match(/\b(?:no|blg|bilang)\.?\s*0*\d+\s*[-\/]\s*(\d{4})/);return y?n[1]+"-"+y[1]:null}
const nbz=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"");
function simScore(a,b){const t=tsim(a.title,b.title)*100,sb=a.author&&b.author?(nbz(a.author)==nbz(b.author)?1:0):.5,st=a.type==b.type?1:0,na=pno(a.title+" "+(a.no||"")),nb2=pno(b.title+" "+(b.no||"")),sn=na&&nb2?(na==nb2?1:0):(!na&&!nb2?1:.5);
return{score:Math.min(100,Math.round(t*.84+sb*5+st*5+sn*6)),num:!!(na&&nb2&&na==nb2&&sb==1&&st)}}
let ME="";const openG=new Set();
const rootOf=r=>{let c=r,n=0;while(c&&c.meta&&c.meta.parent&&n++<20){const p=data.find(x=>x.id==c.meta.parent);if(!p)break;c=p}return c};
const tsn=r=>(r.meta&&r.meta.at?Date.parse(r.meta.at):0)||(r.id>1e12?r.id:Date.parse(r.filed)||0);
const relOf=r=>r.meta&&r.meta.rel;
const headOf=r=>{const R=rootOf(r),v=data.filter(x=>rootOf(x).id==R.id&&["revision","resubmission","replacement"].includes(relOf(x))).sort((a,b)=>tsn(b)-tsn(a));return v.length?v[0]:R};
function lbl(r,root,g){const m=r.meta||{};if(m.verify)return"PENDING VERIFICATION";if(m.replacedBy!=null)return"REPLACED ENTRY";if(r.id==root.id)return g.length>1?"ORIGINAL DOCUMENT":"";
if(m.rel=="replacement")return"REPLACEMENT";
if(m.rel=="revision"){const v=g.filter(x=>relOf(x)=="revision").sort((a,b)=>tsn(b)-tsn(a));return v[0].id==r.id?"LATEST VERSION":"PREVIOUS VERSION"}
if(m.rel=="resubmission"){const v=g.filter(x=>relOf(x)=="resubmission").sort((a,b)=>tsn(b)-tsn(a));return v[0].id==r.id?"LATEST RESUBMISSION":"PREVIOUS VERSION"}
if(m.rel=="supplemental")return"RELATED DOCUMENT";return""}
const grpOf=root=>data.filter(x=>rootOf(x).id==root.id);
const REL={revision:"REVISED VERSION",resubmission:"RESUBMISSION",supplemental:"RELATED DOCUMENT",replacement:"REPLACEMENT"};
const lk=(t,id)=>`<button type="button" class="sim-lb sim-lk" onclick="simPick(event,${id})">${t} \u25BE</button>`;
function simTg(id){openG.has(id)?openG.delete(id):openG.add(id);render()}
function gpanel(root,hid){const g0=grpOf(root),g=g0.filter(x=>x.id!=hid).sort((a,b)=>tsn(b)-tsn(a));
return `<div style="display:grid;gap:6px"><b>Original and linked documents (newest first)</b>`+g.map(x=>{const L=lbl(x,root,g0),m=x.meta||{},p=m.parent?data.find(y=>y.id==m.parent):null;
return `<div class="sim-gi"><div>${L?`<span class="sim-lb">${L}</span> `:""}<b>${esc(x.title)}</b></div><small>Registered ${esc((m.at||"").slice(0,10)||fmtDate(x.filed)||"\u2013")} \u00B7 Status: ${esc(x.status)}${m.by?" \u00B7 By "+esc(m.by):""}</small>${m.rel=="supplemental"&&p?`<small>Related to ${esc(p.title)}</small>`:""}<div>${rep(x)} <button type="button" class="ghost" style="padding:2px 10px" onclick="openForm(${x.id})">Edit</button></div></div>`}).join("")+"</div>"}
// Soft check: documents that cite the same EO / ordinance / resolution number
const KD={ordinansa:"Ordinance",resolusyon:"Resolution",eo:"EO","executive order":"EO",ordinance:"Ordinance",ord:"Ordinance",resolution:"Resolution",reso:"Resolution",res:"Resolution","republic act":"RA",ra:"RA","memorandum circular":"MC",mc:"MC"};
function refs(t){const o=new Set(),re=/\b(executive order|republic act|memorandum circular|ordinansa|resolusyon|ordinance|resolution|reso|ord|res|eo|ra|mc)\b\.?\s*(?:nos?\.?|number|blg\.?|bilang)?\s*0*(\d{1,5})\b/gi;let m;while((m=re.exec(String(t||""))))o.add(KD[m[1].toLowerCase()]+" No. "+m[2]);return[...o]}
function pairSim(a,b){const sc=simScore(a,b),ra=refs(a.title),sh=ra.length?refs(b.title).filter(k=>ra.includes(k)):[],strong=sc.score>=75||sc.num,soft=!strong&&sh.length>0&&tsim(a.title,b.title)>=.5;return(strong||soft)?{d:b,...sc,shared:sh,soft}:null}
function findSim(r){return data.filter(d=>d.id!==r.id).map(d=>pairSim(r,d)).filter(Boolean).sort((a,b)=>(a.soft-b.soft)||b.score-a.score)}
const lv=x=>x.soft?"Possibly Related":x.score>=95?"Very Likely Duplicate":x.score>=85?"Highly Similar":x.score>=75?"Potentially Similar":"Number/year match";
const smCard=x=>{const d=x.d,s=x.score;return `<div class="sim-sm"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(d.title)}</b><span class="sim-pcs ${s>=85&&!x.soft?"h":""}">${x.soft?"Possibly related":s+"% \u00B7 "+lv(x)}</span></div><small>${esc(d.type)} \u00B7 From: ${esc(d.author)||"\u2013"} \u00B7 Received ${esc(fmtDate(d.filed))||"\u2013"} \u00B7 Status: ${esc(d.status)}${(d.sessions||[]).length?" \u00B7 Sessions: "+d.sessions.map(fmtDate).join(", "):""}</small>${x.soft?`<small style="color:var(--amb)">Both cite ${esc(x.shared.join(", "))}.</small>`:""}${x.num?'<small style="color:var(--warn)">Same sender, type, number and year.</small>':""}<div><button type="button" class="ghost" style="padding:3px 10px" onclick="const n=this.parentNode.nextElementSibling;n.hidden=!n.hidden">View</button></div><div hidden class="sim-gi"><small>Committees: ${esc(cms(d).join("; "))||"\u2013"}</small><small>${d.remarks?esc(d.remarks):"No remarks"}</small><div>${rep(d)}</div></div></div>`};
function askSim(r,mm,v){return new Promise(res=>{const soft=mm.every(x=>x.soft);
$("sim-mbx").innerHTML=`<h3>${v==2?"Review Similar Documents":v?"Verify Flagged Document":soft?"Possibly Related Documents Found":"Similar Documents Detected"}</h3><div class="sim-mc"><div class="sim-sm"><small>${v==2?"This saved document looks similar to older ones. Choose how they are related. Choosing \u201cnot a duplicate\u201d keeps them separate and stops flagging them.":v?"This document was flagged for manual verification. Choose how it should be classified. Choosing \u201cnew document\u201d simply clears the flag.":soft?"This document may be related to existing ones because they cite the same EO, ordinance or resolution number. Please check before registering.":"A document with the same or very similar details is already in the system. Please check before registering."}</small></div><div class="sim-sm"><b>${v==2?"Saved document under review":v?"Flagged document":"Newly registered document"}</b><div>${esc(r.title)}</div><small>Type: ${esc(r.type)} \u00B7 From: ${esc(r.author)||"\u2013"} \u00B7 Received: ${esc(fmtDate(r.filed))||"\u2013"}</small></div>
${v&&!mm.length?"<small>No similar documents were found automatically. You can still link it to any existing document below.</small>":`<b>Existing ${soft?"related":"similar"} documents (${mm.length})</b>${mm.map(smCard).join("")}`}
<b>How should this newly submitted document be classified?</b><div class="sim-rd">${[["A",v==2?"Not a duplicate \u2013 keep as a separate document":"This is a new document"],["B","This is a revised version of an existing document"],["C","This replaces an existing document"],["D","This is a supplemental or related document"]].map(o=>`<label><input type="radio" name="scl" value="${o[0]}">${o[1]}</label>`).join("")}</div>
<div id="smp" hidden><label>Select the corresponding existing document</label><select id="smps"><option value="">\u2014 Select \u2014</option>${(mm.length?mm:data.filter(d=>d.id!==r.id).map(d=>({d,soft:1}))).map(x=>`<option value="${x.d.id}">${esc(x.d.title)}${x.soft?"":" ("+x.score+"%)"}</option>`).join("")}</select></div></div>
<div class="sim-mf"><button type="button" class="ghost" id="smx">Cancel</button>${v?"":`<button type="button" class="ghost" id="smb">Return to Registration</button>`}<button type="button" class="pri" id="smo">${v?"Save Decision":"Confirm &amp; Register"}</button></div>`;
$("sim-md").classList.add("on");const done=v=>{$("sim-md").classList.remove("on");res(v)};
document.querySelectorAll("input[name=scl]").forEach(i=>i.onchange=()=>{$("smp").hidden=!"BCD".includes(i.value)});
$("smx").onclick=()=>done({cancel:1});if($("smb"))$("smb").onclick=()=>done({back:1});
$("smo").onclick=()=>{const c=(document.querySelector("input[name=scl]:checked")||{}).value,p=$("smps").value;
if(!c)return alert("Please select a classification.");if("BCD".includes(c)&&!p)return alert("Please select the corresponding existing document.");done({cls:c,parent:p?+p:null})}})}
function stampMeta(r,c){const m=r.meta={at:new Date().toISOString(),by:ME};
if(!c)return;const p=c.parent?data.find(x=>x.id==c.parent):null;
if(c.cls=="B")Object.assign(m,{rel:"revision",parent:p.id});else if(c.cls=="C"){Object.assign(m,{rel:"replacement",parent:p.id});p.meta=Object.assign({},p.meta,{replacedBy:r.id});PENDP=p}else if(c.cls=="D")Object.assign(m,{rel:"supplemental",parent:p.id});
m.audit=[{t:m.at,by:ME,cls:{A:"New document",B:"Revised version",C:"Replacement",D:"Supplemental / related document"}[c.cls],parent:p?p.title:""}]}
function auditView(){const L=data.flatMap(r=>((r.meta&&r.meta.audit)||[]).map(a=>({...a,title:r.title}))).sort((a,b)=>(b.t||"").localeCompare(a.t||"")),W={"Revised version":"Revision of","Replacement":"Replaces","Supplemental / related document":"Related to"};
$("sim-mbx").innerHTML=`<h3>Duplicate Detection Audit Trail</h3><div class="sim-mc">${L.length?L.map(a=>`<div class="sim-sm"><b>${esc(a.cls)}</b>${a.v?`<small>${esc(a.v===1?"Resolved from Pending Verification":a.v)}</small>`:""}<small>${esc(new Date(a.t).toLocaleString())} \u00B7 By ${esc(a.by)||"\u2013"} \u00B7 New document: ${esc(a.title)}</small>${a.parent&&!/^SB-\d/.test(a.parent)?`<small>${W[a.cls]||"Linked to"}: ${esc(a.parent)}</small>`:""}</div>`).join(""):"<small>No similarity decisions recorded yet.</small>"}</div><div class="sim-mf"><button type="button" class="pri" onclick="$('sim-md').classList.remove('on')">Close</button></div>`;$("sim-md").classList.add("on")}

/* ---------- wiring into app.js ---------- */
document.head.insertAdjacentHTML("beforeend","<style>"+`
.sim-mdl{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:60;padding:16px}.sim-mdl.on{display:flex}
.sim-mb{background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:12px;width:min(780px,100%);max-height:90vh;display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.3)}.sim-mb h3{margin:0;padding:16px 20px;border-bottom:1px solid var(--bd);font-size:var(--fs-section);font-weight:var(--fw-semi);line-height:var(--lh-head)}
.sim-mc{padding:16px 20px;overflow:auto;display:grid;gap:12px}.sim-mc label{display:block;font-size:var(--fs-form);font-weight:var(--fw-semi);color:var(--mut);margin-bottom:6px}.sim-mf{padding:12px 20px;border-top:1px solid var(--bd);display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.sim-sm{border:1px solid var(--bd);border-radius:8px;padding:10px;display:grid;gap:4px}.sim-sm small,.sim-gi small{color:var(--mut);font-size:var(--fs-meta)}
.sim-pcs{font-weight:var(--fw-bold);padding:2px 8px;border-radius:99px;background:var(--ambbg);color:var(--amb);font-size:var(--fs-badge);white-space:nowrap}.sim-pcs.h{background:var(--warnbg);color:var(--warn)}
.sim-lb{display:inline-block;font-size:var(--fs-badge);font-weight:var(--fw-bold);letter-spacing:.02em;padding:2px 8px;border-radius:6px;border:1px solid var(--bd);background:var(--pri2);color:var(--lnk);white-space:nowrap}
.sim-gp{display:grid;gap:6px;padding:10px 12px;margin:0 0 10px;background:var(--sec);border-radius:8px}tr.sim-gprow td{background:var(--sec)}
.sim-gi{border-left:4px solid var(--acc);padding:8px 12px;background:var(--card);border-radius:6px;display:grid;gap:3px}
.sim-rd label{display:flex;gap:8px;align-items:flex-start;font-weight:400;color:var(--tx);font-size:var(--fs-form);padding:6px 0}.sim-rd input{width:16px;height:16px;padding:0;margin-top:3px}
.sim-lk{cursor:pointer;font-family:inherit}.sim-lk:hover{background:var(--sub)}
.sim-pop{position:fixed;z-index:70;background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.25);padding:10px 12px;display:grid;gap:6px;width:min(340px,calc(100vw - 24px))}.sim-pop[hidden]{display:none}.sim-pop small{color:var(--mut);font-size:var(--fs-meta)}.sim-flash{outline:3px solid var(--acc);outline-offset:2px}
.sim-ln{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0;font-size:var(--fs-meta);color:var(--mut)}
`+"</style>");
document.body.insertAdjacentHTML("beforeend",'<div class="sim-mdl" id="sim-md" role="alertdialog" aria-modal="true" aria-label="Similar documents detected"><div class="sim-mb" id="sim-mbx"></div></div>');
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("sim-md").classList.contains("on")){const x=$("smx");x?x.click():$("sim-md").classList.remove("on")}});
document.body.insertAdjacentHTML("beforeend",'<div class="sim-pop" id="sim-pop" hidden></div>');
function simPick(e,id){e.stopPropagation();const d=data.find(x=>x.id==id),pop=$("sim-pop");if(!d)return;const u=d.fileLink&&/^https?:\/\//i.test(d.fileLink)?d.fileLink:"",b=e.currentTarget.getBoundingClientRect();
pop.innerHTML=`<b>${esc(d.title)}</b><small>${esc(d.type)} \u00B7 Status: ${esc(d.status)}</small><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">Open file</a>`:"<small>No file link</small>"}<button type="button" class="ghost" style="padding:2px 10px" onclick="simShow(${id})">Show in register</button></div>`;
pop.hidden=false;pop.style.left=Math.max(8,Math.min(b.left,innerWidth-pop.offsetWidth-8))+"px";const t=b.bottom+4;pop.style.top=(t+pop.offsetHeight>innerHeight?Math.max(8,b.top-pop.offsetHeight-4):t)+"px"}
function simShow(id){$("sim-pop").hidden=true;const c=[...document.querySelectorAll('#dk article input[type=checkbox],#tb tr input[type=checkbox]')].find(x=>(x.getAttribute("onchange")||"").includes("selOne("+id+","));const el=c&&(c.closest("article")||c.closest("tr"));if(!el){if(typeof toast=="function")toast("That document is not shown with the current filters");return}el.scrollIntoView({behavior:"smooth",block:"center"});el.classList.add("sim-flash");setTimeout(()=>el.classList.remove("sim-flash"),2500)}
document.addEventListener("click",e=>{const p=$("sim-pop");if(p&&!p.hidden&&!p.contains(e.target))p.hidden=true});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const p=$("sim-pop");if(p)p.hidden=true}});
async function commitDecision(r,c,mm,mode){const p=c.parent?data.find(x=>x.id==c.parent):null;if(p&&rootOf(p).id==r.id){alert("That document is already linked under this one. Please choose a different document.");return}
const m=Object.assign({},r.meta);delete m.verify;delete m.note;
if(c.cls=="A"){const d=(m.dismiss||[]).slice();mm.forEach(x=>{if(!d.includes(x.d.id))d.push(x.d.id)});m.dismiss=d}
else if(c.cls=="B")Object.assign(m,{rel:"revision",parent:p.id});else if(c.cls=="C")Object.assign(m,{rel:"replacement",parent:p.id});else if(c.cls=="D")Object.assign(m,{rel:"supplemental",parent:p.id});
m.audit=(m.audit||[]).concat({t:new Date().toISOString(),by:ME,cls:{A:mode==2?"Not a duplicate":"New document",B:"Revised version",C:"Replacement",D:"Supplemental / related document"}[c.cls],parent:p?p.title:"",v:mode==2?"Reviewed saved document":1});
r.meta=m;if(c.cls=="C")p.meta=Object.assign({},p.meta,{replacedBy:r.id});
const ok=await sync(r);if(ok&&c.cls=="C")await sync(p);if(!ok){load();return}
render();if(typeof toast=="function")toast(mode==2?"Review saved":"Verification saved")}
async function simVerify(id){if(askBusy)return;const r=data.find(x=>x.id==id);if(!r||!(r.meta&&r.meta.verify))return;askBusy=true;
try{const mm=findSim(r),c=await askSim(r,mm,1);if(!c||c.cancel||c.back)return;await commitDecision(r,c,mm,1)}finally{askBusy=false}}
async function simFlag(id){if(askBusy)return;const r=data.find(x=>x.id==id),mm=FL.get(id);if(!r||!mm||!mm.length)return;askBusy=true;
try{const c=await askSim(r,mm,2);if(!c||c.cancel||c.back)return;await commitDecision(r,c,mm,2)}finally{askBusy=false}}
// Background scan of documents that are already saved: flags the newer one of each similar pair
const isNewer=(b,a)=>tsn(b)>tsn(a)||(tsn(b)==tsn(a)&&b.id>a.id),dis=(a,b)=>!!(a.meta&&a.meta.dismiss&&a.meta.dismiss.some(i=>i==b.id));
const scanKey=()=>data.length+"|"+data.map(r=>r.id+":"+String(r.title||"").length+":"+String(r.author||"").length+":"+((r.meta&&r.meta.parent)||"")+":"+((r.meta&&r.meta.dismiss)||[]).length).join(",");
async function scanFlags(){if(scanning||scanKey()===scanSig)return;scanning=true;const sig=scanKey(),list=data.slice();
try{const M=new Map();for(let i=0;i<list.length;i++){const b=list[i];for(let j=0;j<list.length;j++){const a=list[j];if(i===j||!isNewer(b,a)||rootOf(a).id===rootOf(b).id||dis(a,b)||dis(b,a))continue;const x=pairSim(b,a);if(x){if(!M.has(b.id))M.set(b.id,[]);M.get(b.id).push(x)}}if(i%6==5)await new Promise(r=>setTimeout(r))}
M.forEach(v=>v.sort((a,b)=>(a.soft-b.soft)||b.score-a.score));FL=M;scanSig=sig;updFL();render()}finally{scanning=false}
if(scanKey()!==scanSig)scanFlags()}
function flagList(){const L=[...FL.entries()].map(([id,v])=>({r:data.find(x=>x.id==id),v})).filter(x=>x.r).sort((a,b)=>(a.v[0].soft-b.v[0].soft)||b.v[0].score-a.v[0].score);
$("sim-mbx").innerHTML=`<h3>Possible Duplicates Among Saved Documents</h3><div class="sim-mc">${L.length?L.map(x=>`<div class="sim-sm"><b>${esc(x.r.title)}</b><small>${esc(x.r.type)} \u00B7 Received ${esc(fmtDate(x.r.filed))||"\u2013"} \u00B7 ${x.v.some(m=>!m.soft)?"Possible duplicate":"Possibly related"} of ${x.v.length} older document${x.v.length>1?"s":""}</small><small>Most similar: ${esc(x.v[0].d.title)}</small><div><button type="button" class="ghost" style="padding:3px 10px" onclick="simFlag(${x.r.id})">Review</button></div></div>`).join(""):"<small>No similar saved documents found.</small>"}</div><div class="sim-mf"><button type="button" class="pri" onclick="$('sim-md').classList.remove('on')">Close</button></div>`;$("sim-md").classList.add("on")}
async function who(){try{const{data:{session}}=await SB.auth.getSession();return(session&&session.user&&session.user.email)||""}catch(e){return""}}
const formDoc=()=>{const d={};for(const k in M)d[M[k]]=$(k).value.trim();return d};
let PEND=null,PENDP=null,askBusy=false,FL=new Map(),scanSig="",scanning=false,updFL=()=>{},lastData=null,metaBusy=false,warned=false;const saved=new WeakMap();
const warnMeta=()=>{if(warned)return;warned=true;alert("The document was saved, but its similar-document history could not be stored. Ask the administrator to run supabase/similarity.sql in Supabase (one time).")};
// New documents only: check for similar documents before saving
const _save=save;
save=async function(){
 if(saving||editId||askBusy)return _save();
 const r=formDoc();if(!r.title)return _save();
 askBusy=true;
 try{const mm=findSim(r);let c=null;
  if(mm.length){c=await askSim(r,mm);if(c.cancel)closeForm();if(c.cancel||c.back)return}
  ME=await who();PEND={c,mm};
  try{await _save()}finally{PEND=null}
 }finally{askBusy=false}};
// Stamp reference no./classification onto the new record right before it is synced, then store it
const _sync=sync;
sync=async function(r){
 if(PEND&&data[0]===r&&!r.meta){stampMeta(r,PEND.c);PEND=null}
 const ok=await _sync(r);
 if(ok&&PENDP){const o=PENDP;PENDP=null;await sync(o)}
 if(ok&&col&&r.meta){const s=JSON.stringify(r.meta);if(saved.get(r)!==s){const{error}=await SB.from("measures").update({meta:r.meta}).eq("id",r.id);if(error)warnMeta();else saved.set(r,s)}}
 return ok};
// Merge stored meta into freshly loaded data, then decorate rows
async function mergeMeta(){if(metaBusy)return;metaBusy=true;try{const{data:d,error}=await SB.from("measures").select("id,meta");if(error)return;const m=new Map(d.map(x=>[x.id,x.meta]));let ch=false;data.forEach(r=>{const v=m.get(r.id);if(v&&JSON.stringify(v)!==JSON.stringify(r.meta||null)){r.meta=v;saved.set(r,JSON.stringify(v));ch=true}});if(ch)render()}finally{metaBusy=false}}
function simInfo(r){const g=grpOf(rootOf(r)),m=r.meta||{};if(!r.meta&&g.length<2&&!FL.has(r.id))return"";
 const p=m.parent?data.find(x=>x.id==m.parent):null,by=m.replacedBy!=null?data.find(x=>x.id==m.replacedBy):null,P=[];
 if(m.verify)P.push(`<button type="button" class="sim-lb sim-lk" title="Click to review and resolve" onclick="simVerify(${r.id})">PENDING VERIFICATION \u25BE</button>`);
 if(FL.has(r.id))P.push(`<button type="button" class="sim-lb sim-lk" title="Click to review similar saved documents" onclick="simFlag(${r.id})">${FL.get(r.id).some(x=>!x.soft)?"POSSIBLE DUPLICATE":"POSSIBLY RELATED"} \u25BE</button>`);
 if(p&&REL[m.rel])P.push(lk(REL[m.rel],p.id));
 if(by)P.push(lk("REPLACED ENTRY",by.id));
 if(g.length>1){const R=rootOf(r),H=headOf(r);if(R.id==r.id&&!by)P.push('<span class="sim-lb">ORIGINAL DOCUMENT</span>');if(R.id==r.id&&H.id!=r.id&&!by)P.push(lk("LATEST VERSION",H.id));if(H.id==r.id)P.push(`<button type="button" class="ghost" style="padding:2px 10px" onclick="simTg(${r.id})">${openG.has(r.id)?"\u25BE":"\u25B8"} ${g.length-1} linked document${g.length>2?"s":""}</button>`)}
 return P.length?`<div class="sim-ln">${P.join(" ")}</div>`:""}
function decorate(){
 const rid=el=>{const c=el.querySelector('input[type=checkbox][onchange*="selOne("]'),m=c&&c.getAttribute("onchange").match(/selOne\((\d+)/);return m?+m[1]:null};
 document.querySelectorAll("#dk article").forEach(a=>{const r=data.find(x=>x.id==rid(a));if(!r)return;const h=simInfo(r);if(!h)return;(a.querySelector("h3")||a.firstElementChild).insertAdjacentHTML("afterend",h);if(openG.has(r.id)&&headOf(r).id==r.id&&grpOf(rootOf(r)).length>1)a.insertAdjacentHTML("afterend",`<div class="sim-gp">${gpanel(rootOf(r),r.id)}</div>`)});
 document.querySelectorAll("#tb tr").forEach(tr=>{const r=data.find(x=>x.id==rid(tr));if(!r)return;const h=simInfo(r),td=tr.querySelector("td.t");if(!h||!td)return;td.insertAdjacentHTML("beforeend",h);if(openG.has(r.id)&&headOf(r).id==r.id&&grpOf(rootOf(r)).length>1)tr.insertAdjacentHTML("afterend",`<tr class="sim-gprow"><td colspan="13">${gpanel(rootOf(r),r.id)}</td></tr>`)});
 // Hide the original (and earlier versions) from the register when the newest version is listed; they stay under it
 const els=[...document.querySelectorAll("#dk article,#tb tr")].map(el=>({el,id:rid(el)})).filter(x=>x.id!=null),have=new Set(els.map(x=>x.id)),inChain=r=>r.id==rootOf(r).id||["revision","resubmission","replacement"].includes(relOf(r));
 let hid=0;const useCards=document.querySelectorAll("#dk article").length>0;
 els.forEach(({el,id})=>{const r=data.find(x=>x.id==id);if(!r||!r.meta&&!data.some(x=>x.meta&&x.meta.parent==r.id))return;const H=headOf(r);if(H.id!=r.id&&inChain(r)&&have.has(H.id)){el.style.display="none";if(useCards===el.matches("article"))hid++}});
 const cn=$("cnt");if(cn&&hid&&cn.dataset.simFor!==cn.textContent){const t=cn.textContent.replace(/^(\d[\d,]*)(\s+of\b)/,(m,n,o)=>Math.max(0,+n.replace(/,/g,"")-hid)+o);cn.textContent=t;cn.dataset.simFor=t}}
const _render=render;
render=function(){_render();if(typeof col!=="undefined"&&col&&data!==lastData){lastData=data;mergeMeta()}decorate();scanFlags()};
// Keep history intact: block deleting a document that other documents are linked to
const _del=del;del=function(id){if(data.some(x=>x.meta&&x.meta.parent==id)){alert("This document has linked versions, resubmissions or related documents. Remove those first so no history is lost.");return}return _del(id)};
const _delSel=delSel;delSel=function(){if(data.some(x=>x.meta&&x.meta.parent!=null&&sel.has(x.meta.parent)&&!sel.has(x.id))){alert("A selected document has linked versions, resubmissions or related documents. Remove those first so no history is lost.");return}return _delSel()};
// Audit Trail link in the nav bar (staff only when Supabase is on)
const sp=document.querySelector(".bar .sp");
if(sp){sp.insertAdjacentHTML("afterbegin",'<a href="#" id="sim-fl" hidden onclick="flagList();return false">Possible Duplicates</a><a href="#" id="sim-au" hidden onclick="auditView();return false">Audit Trail</a>');
 const so=document.getElementById("so"),au=document.getElementById("sim-au"),upd=()=>{au.hidden=typeof SB!=="undefined"&&!!SB&&!!so&&so.hidden};upd();updFL=()=>{const f=document.getElementById("sim-fl");if(!f)return;f.textContent="Possible Duplicates ("+FL.size+")";f.hidden=!FL.size||(typeof SB!=="undefined"&&!!SB&&!!so&&so.hidden)};if(so)new MutationObserver(()=>{upd();updFL()}).observe(so,{attributes:true,attributeFilter:["hidden"]})}
window.auditView=auditView;window.simTg=simTg;window.simPick=simPick;window.simVerify=simVerify;window.simFlag=simFlag;window.flagList=flagList;window.simShow=simShow;
render();
})();
