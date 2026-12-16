(function(){
// Shared helpers for the module pages (Signed Resolutions, Municipal Ordinances, Audit Trail, Settings, Roles).
const CFG=window.SB_CONFIG;
const $=id=>document.getElementById(id);
const SB=window.SB=CFG&&CFG.url&&CFG.key&&typeof supabase!=="undefined"?supabase.createClient(CFG.url,CFG.key):null;
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fd=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");return m?MO[+m[2]-1]+"-"+(+m[3])+"-"+m[1]:(v||"–")};
let tt;const toast=(m,bad)=>{const t=$("ts");t.textContent=m;t.className="ts on"+(bad?" bad":"");clearTimeout(tt);tt=setTimeout(()=>t.className="ts",3500)};
const T=f=>async(...a)=>{try{return await f(...a)}catch(e){toast(e.message||String(e),1)}};
const nul=v=>v===""||v===undefined?null:v;
// Fire-and-forget audit entry (Audit Trail page). Never blocks or breaks the action it records.
const audit=(a,r,d)=>{(async()=>{try{const{data:{session}}=await SB.auth.getSession();await SB.from("sb_audit_log").insert({user_email:session&&session.user?session.user.email:"",action:a,record_ref:r||"",details:d||""})}catch(e){}})()};
// One row per person (name + date received) for a "people" field in ask().
const pr=p=>`<div class="pr" style="display:flex;gap:6px;margin-bottom:6px"><input placeholder="Name" aria-label="Name" value="${esc(p.name||"")}" style="flex:1"><input type="date" aria-label="Date received" title="Date received" value="${esc(p.date||"")}" style="width:150px"><button type="button" class="ghost" aria-label="Remove person" onclick="this.parentNode.remove()" style="padding:4px 10px">&#10005;</button></div>`;
window.pplAdd=b=>b.previousElementSibling.insertAdjacentHTML("beforeend",pr({}));
function ask(title,fields,v={}){return new Promise(res=>{const d=$("fm"),f=$("ff2");
f.innerHTML=`<h3 style="margin:0 0 10px;font:var(--fw-semi) var(--fs-sub)/var(--lh-head) var(--fb)">${esc(title)}</h3>`+fields.map(x=>`<div style="margin-bottom:8px"><label>${esc(x.l)}</label>`+(
x.t=="people"?`<div class="ppl" data-k="${x.k}">${((v[x.k]||[]).length?v[x.k]:[{}]).map(pr).join("")}</div><button type="button" class="ghost" onclick="pplAdd(this)" style="padding:4px 10px">＋ Add person</button>`
:x.t=="select"?`<select name="${x.k}">${x.o.map(o=>{const[a,b]=Array.isArray(o)?o:[o,o];return `<option value="${esc(a)}"${String(a)==String(v[x.k]??"")?" selected":""}>${esc(b)}</option>`}).join("")}</select>`
:x.t=="area"?`<textarea name="${x.k}" rows="3">${esc(v[x.k]||"")}</textarea>`
:`<input name="${x.k}" type="${x.t||"text"}" value="${esc(v[x.k]||"")}">`)+"</div>").join("")+`<div class="cfb"><button type="button" class="ghost" id="fx">Cancel</button><button class="pri">Save</button></div>`;
const done=r=>{d.close();res(r)};$("fx").onclick=()=>done(null);d.oncancel=e=>{e.preventDefault();done(null)};
f.onsubmit=e=>{e.preventDefault();const o={};fields.forEach(x=>o[x.k]=x.t=="people"?[...f.querySelectorAll(`.ppl[data-k="${x.k}"] .pr`)].map(r=>{const i=r.querySelectorAll("input");return{name:i[0].value.trim(),date:i[1].value}}).filter(p=>p.name):f.elements[x.k].value);done(o)};d.showModal()})}
function start(boot){
addEventListener("keydown",e=>{if(e.key==="Escape"&&window.closeTP)closeTP()});
if(!SB){document.body.classList.remove("lock");$("sv").innerHTML='<p class="empty">Supabase is not configured. Edit config.js.</p>';return}
const go=()=>{document.body.classList.remove("lock");$("so").hidden=false;T(boot)()};
window.login=async()=>{const{error}=await SB.auth.signInWithPassword({email:$("le").value.trim(),password:$("lp").value});if(error){alert(error.message);return}$("lg").classList.remove("on");go()};
SB.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT")location.reload()});
SB.auth.getSession().then(({data:{session}})=>session?go():$("lg").classList.add("on"))}

window.SBC={$,SB,fd,toast,T,nul,ask,audit,start};
})();
