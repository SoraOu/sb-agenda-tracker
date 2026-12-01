(function(){
const createSessionModule=window.createSessionModule;
// Sessions & Agenda page. Uses sessions.js (supplied module) and the same Supabase project/login as the registers.
const $=id=>document.getElementById(id),CFG=window.SB_CONFIG;
// Same committee list as app.js
const CM=["En Banc","Finance, Budget and Appropriations","Housing and Land Use","Barangay Affairs & Boundary Disputes","Good Government, Public Ethics and Accountability","Rules, Resolutions and Ordinances","Health, Sanitation and Nutrition","Transportation","Infrastructure and Public Works","Peace and Order, Security and Human Rights","Education, Culture and Arts","Agriculture, Trade and Industry","Cooperatives","Ways and Means","Women, Family and Social Services","Youth and Sports Development","Environmental Protection and Natural Resources","Tourism","Local Economic Enterprises (Waterworks, Market, Slaughterhouse & Cemetery)","Project Monitoring & Oversight","Games and Amusement","Communication and Information Technology","Disaster Preparedness and Resiliency","MTFRB"];
const OB=["Opening Proceedings","Communications","Referral of Proposed Measures","Committee Reports","Unfinished Business","Business for the Day"];
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fd=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");return m?MO[+m[2]-1]+"-"+(+m[3])+"-"+m[1]:(v||"–")};
const SB=window.SB=CFG&&CFG.url&&CFG.key&&typeof supabase!=="undefined"?supabase.createClient(CFG.url,CFG.key):null;
const M=SB&&createSessionModule(SB);
const audit=(a,r,d)=>{(async()=>{try{const{data:{session}}=await SB.auth.getSession();await SB.from("sb_audit_log").insert({user_email:session&&session.user?session.user.email:"",action:a,record_ref:r||"",details:d||""})}catch(e){}})()};
let SES=[],CNT={},CUR=null,SEC=null,DOCS=[],tt;
const toast=(m,bad)=>{const t=$("ts");t.textContent=m;t.className="ts on"+(bad?" bad":"");clearTimeout(tt);tt=setTimeout(()=>t.className="ts",3500)};
const T=f=>async(...a)=>{try{return await f(...a)}catch(e){toast(e.message||String(e),1)}};
const nul=v=>v===""?null:v,splitCm=s=>String(s||"").split(/\s*;\s*/).filter(Boolean);

function ask(title,fields,v={}){return new Promise(res=>{const d=$("fm"),f=$("ff2");
f.innerHTML=`<h3 style="margin:0 0 10px;font:var(--fw-semi) var(--fs-sub)/var(--lh-head) var(--fb)">${esc(title)}</h3>`+fields.map(x=>`<div style="margin-bottom:8px"><label>${esc(x.l)}</label>`+(
x.t=="select"?`<select name="${x.k}">${x.o.map(o=>{const[a,b]=Array.isArray(o)?o:[o,o];return `<option value="${esc(a)}"${String(a)==String(v[x.k]??"")?" selected":""}>${esc(b)}</option>`}).join("")}</select>`
:x.t=="multi"?`<div style="max-height:180px;overflow:auto;border:1px solid var(--bd);border-radius:6px;padding:6px">${x.o.map(o=>`<label style="display:flex;gap:6px;font-weight:400"><input type="checkbox" name="${x.k}" value="${esc(o)}"${(v[x.k]||[]).includes(o)?" checked":""}>${esc(o)}</label>`).join("")}</div>`
:x.t=="area"?`<textarea name="${x.k}" rows="3">${esc(v[x.k]||"")}</textarea>`
:`<input name="${x.k}" type="${x.t||"text"}" value="${esc(v[x.k]||"")}">`)+"</div>").join("")+`<div class="cfb"><button type="button" class="ghost" id="fx">Cancel</button><button class="pri">Save</button></div>`;
const done=r=>{d.close();res(r)};$("fx").onclick=()=>done(null);d.oncancel=e=>{e.preventDefault();done(null)};
f.onsubmit=e=>{e.preventDefault();const o={};fields.forEach(x=>{o[x.k]=x.t=="multi"?[...f.querySelectorAll(`[name="${x.k}"]:checked`)].map(i=>i.value):f.elements[x.k].value});done(o)};
d.showModal()})}

async function boot(){document.body.classList.remove("lock");$("so").hidden=false;
const{data}=await SB.from("measures").select("id,no,title,author,filed,type,committee").order("filed",{ascending:false});DOCS=data||[];await list()}
const list=T(async()=>{CUR=null;SES=await M.listSessions();const{data}=await SB.from("sb_session_agenda_items").select("session_id");
CNT={};(data||[]).forEach(x=>CNT[x.session_id]=(CNT[x.session_id]||0)+1);draw()});
const reload=async()=>{CUR=await M.getSession(CUR.id);if(!CUR.sections.some(x=>x.id==SEC))SEC=CUR.sections[0]&&CUR.sections[0].id;draw()};
const pc=s=>s=="Draft"?"t":s=="For Approval"?"n":"";

function draw(){$("sv").innerHTML=CUR?sesH():listH()}
function listH(){const n=a=>SES.filter(x=>a.includes(x.status)).length;
return `<div class="kpis" style="margin-bottom:18px">${[["Sessions",SES.length],["Draft / for approval",n(["Draft","For Approval"])],["Approved / published",n(["Approved","Published"])],["Agenda items",Object.values(CNT).reduce((a,b)=>a+b,0)]].map(k=>`<div class="kpi"><b>${k[1]}</b><span>${k[0]}</span></div>`).join("")}</div>
<div class="card"><h2>Session register <button class="pri" onclick="G.newS()">＋ Session</button></h2><div class="tw"><table style="min-width:0"><thead><tr><th>Session no.</th><th>Type</th><th>Date</th><th>Venue</th><th>Agenda status</th><th>Items</th></tr></thead><tbody>${SES.map(s=>`<tr class="clk" onclick="G.open('${s.id}')"><td><b>${esc(s.session_number)}</b></td><td>${s.session_type}</td><td>${fd(s.session_date)}</td><td>${esc(s.venue)||"–"}</td><td><span class="pill ${pc(s.status)}">${s.status}</span></td><td>${CNT[s.id]||0}</td></tr>`).join("")||'<tr><td colspan="6" class="empty">No sessions yet. Click ＋ Session.</td></tr>'}</tbody></table></div></div>`}
function itH(i){const d=DOCS.find(x=>x.id==i.source_document_id),a=[...i.actions].sort((p,q)=>(q.action_date+q.created_at).localeCompare(p.action_date+p.created_at))[0];
return `<div class="si2"><div><b>${d&&d.no?esc(d.no)+" · ":""}${esc(i.title)}</b>${i.item_status=="Carry-Over"?' <span class="pill t">Carry-over</span>':""}
<div class="hl">${esc(i.originating_office)||"–"} · Received ${fd(i.date_received)} · ${i.source_register?esc(i.source_register)+" register":"manual entry"}</div>
<div class="hl">Proposed action: ${esc(i.proposed_action)||"–"} · Committees: ${i.committees.map(c=>esc(c.committee_name)).join("; ")||"–"}</div>
${a?`<div class="hl">Session action: <b>${esc(a.action)}</b> (${fd(a.action_date)})${a.next_step?" · Next: "+esc(a.next_step):""}</div>`:""}${i.remarks?`<div class="hl">Remarks: ${esc(i.remarks)}</div>`:""}</div>
<div class="ac" style="flex-wrap:wrap;align-content:flex-start"><button onclick="G.moveItem('${i.id}',-1)">↑</button><button onclick="G.moveItem('${i.id}',1)">↓</button><button onclick="G.editItem('${i.id}')">Edit</button><button onclick="G.act('${i.id}')">Record action</button><button onclick="G.carry('${i.id}')">Carry over</button><button class="d" onclick="G.rm('${i.id}')">Remove</button></div></div>`}
function sesH(){const s=CUR,sc=s.sections.find(x=>x.id==SEC),its=s.items.filter(i=>i.section_id==SEC);
return `<div class="card" style="margin-bottom:18px"><h2><span>${esc(s.session_number)} <span class="pill ${pc(s.status)}">${s.status}</span></span><span class="ac"><button class="ghost" onclick="G.back()">← All sessions</button><button class="ghost" onclick="G.editS()">Edit session</button></span></h2>
<p class="mo" style="margin:0">${s.session_type} · ${fd(s.session_date)}${s.start_time?" · "+s.start_time.slice(0,5):""} · ${esc(s.venue)||"No venue"} · Presiding: ${esc(s.presiding_officer)||"–"}</p>${s.notes?`<p class="hl">${esc(s.notes)}</p>`:""}</div>
<div class="sg"><div class="card"><h2>Order of Business <button class="ghost" onclick="G.addSec()">＋</button></h2>${s.sections.map(x=>`<div class="si${x.id==SEC?" on":""}" onclick="G.sel('${x.id}')"><span>${esc(x.title)}</span><b>${s.items.filter(t=>t.section_id==x.id).length}</b></div>`).join("")||'<p class="mo">No sections yet.</p>'}
${sc?`<div class="ac" style="margin-top:10px"><button onclick="G.moveSec('${sc.id}',-1)">↑</button><button onclick="G.moveSec('${sc.id}',1)">↓</button><button onclick="G.renSec('${sc.id}')">Rename</button><button class="d" onclick="G.delSec('${sc.id}')">Delete</button></div>`:""}</div>
<div class="card"><h2><span>${sc?esc(sc.title):"Agenda items"}</span>${sc?'<button class="pri" onclick="G.addItem()">＋ Agenda item</button>':""}</h2>${its.map(itH).join("")||'<p class="empty">No agenda items in this section.</p>'}</div></div>
<div class="card"><div class="ac" style="justify-content:flex-start;align-items:center;gap:10px;flex-wrap:wrap"><b>Agenda status</b><select style="width:200px" onchange="G.status(this.value)">${M.sessionStatuses.map(x=>`<option${x==s.status?" selected":""}>${x}</option>`).join("")}</select><button class="ghost" onclick="print()">Preview / Print</button></div>
<p class="hl">Approving an agenda does not approve its items. Removing an item deletes only its agenda entry, never the register record.</p></div>`}

const sf=[{k:"session_number",l:"Session number (e.g. 46th Regular Session)"},{k:"session_type",l:"Type",t:"select",o:["Regular","Special"]},{k:"session_date",l:"Date",t:"date"},{k:"start_time",l:"Start time",t:"time"},{k:"venue",l:"Venue"},{k:"presiding_officer",l:"Presiding officer"},{k:"notes",l:"Notes",t:"area"}];
const itf=[{k:"title",l:"Title / subject"},{k:"originating_office",l:"Originating office"},{k:"date_received",l:"Date received",t:"date"},{k:"proposed_action",l:"Proposed action (e.g. For 2nd Reading)"},{k:"committees",l:"Committee(s)",t:"multi",o:CM},{k:"remarks",l:"Remarks",t:"area"}];
const G=window.G={
back:list,
open:T(async id=>{CUR=await M.getSession(id);SEC=CUR.sections[0]&&CUR.sections[0].id;draw()}),
sel:id=>{SEC=id;draw()},
newS:T(async()=>{const o=await ask("New session",sf);if(!o)return;const s=await M.createSession({...o,start_time:nul(o.start_time)});
for(const t of OB)await M.addSection(s.id,{title:t});audit("Created",s.session_number,"Created session");await list();await G.open(s.id)}),
editS:T(async()=>{const o=await ask("Edit session",sf,CUR);if(!o)return;await M.updateSession(CUR.id,{...o,start_time:nul(o.start_time)});await reload()}),
status:T(async v=>{await M.setSessionStatus(CUR.id,v);audit("Status Changed",CUR.session_number,"Agenda status → "+v);await reload();toast("Agenda status: "+v)}),
addSec:T(async()=>{const o=await ask("Add section",[{k:"title",l:"Section title"}]);if(!o)return;const s=await M.addSection(CUR.id,o);SEC=s.id;await reload()}),
renSec:T(async id=>{const x=CUR.sections.find(y=>y.id==id),o=await ask("Rename section",[{k:"title",l:"Section title"}],x);if(!o)return;await M.updateSection(id,{title:o.title});await reload()}),
delSec:T(async id=>{if(!confirm("Delete this section? Sections that still have agenda items cannot be deleted."))return;await M.deleteSection(id);await reload()}),
moveSec:T(async(id,d)=>{const a=CUR.sections.map(x=>x.id),i=a.indexOf(id),j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];await M.reorderSections(CUR.id,a);await reload()}),
addItem:T(async()=>{const n=CUR.items.filter(i=>i.section_id==SEC).length,
o=await ask("Add agenda item",[{k:"doc",l:"Link a register document (optional)",t:"select",o:[["","Manual entry (no register record)"],...DOCS.map(d=>[d.id,(d.no?d.no+" · ":"")+String(d.title).slice(0,80)])]},...itf]);if(!o)return;
const d=DOCS.find(x=>String(x.id)==o.doc);
await M.addAgendaItem(CUR.id,{section_id:SEC,source_document_id:d?d.id:null,source_register:d?(/^Barangay/.test(d.type)?"barangay":"legislative"):null,title:o.title||(d?d.title:""),originating_office:o.originating_office||(d?d.author:""),date_received:o.date_received||(d?d.filed:null)||null,proposed_action:o.proposed_action,remarks:o.remarks,committees:o.committees.length?o.committees:(d?splitCm(d.committee):[]),sort_order:n+1});audit("Created",CUR.session_number,"Added agenda item: "+(o.title||(d?d.title:"")));await reload()}),
editItem:T(async id=>{const i=CUR.items.find(x=>x.id==id),o=await ask("Edit agenda item",itf,{...i,committees:i.committees.map(c=>c.committee_name)});if(!o)return;
await M.updateAgendaItem(id,{...o,date_received:nul(o.date_received)});await reload()}),
act:T(async id=>{const o=await ask("Record what happened in session",[{k:"action",l:"Session action",t:"select",o:M.sessionActions},{k:"action_date",l:"Date",t:"date"},{k:"minutes_reference",l:"Minutes reference"},{k:"remarks",l:"Remarks",t:"area"},{k:"next_step",l:"Next step"}],{action_date:CUR.session_date});if(!o)return;
await M.recordSessionAction(id,o.action,{...o,action_date:o.action_date||undefined});toast("Action recorded. The register status is not changed automatically.");await reload()}),
carry:T(async id=>{const o=SES.filter(x=>x.id!=CUR.id);if(!o.length)return toast("Create another session first.",1);
const a=await ask("Carry over to session",[{k:"s",l:"Target session",t:"select",o:o.map(x=>[x.id,x.session_number+" · "+fd(x.session_date)])}]);if(!a)return;
const t=await M.getSession(a.s);if(!t.sections.length)return toast("The target session has no sections yet.",1);
const b=await ask("Target section",[{k:"c",l:"Section",t:"select",o:t.sections.map(x=>[x.id,x.title])}]);if(!b)return;
await M.carryOverItem(id,a.s,b.c);toast("Carried over");await reload()}),
rm:T(async id=>{if(!confirm("Remove this item from the agenda? The original register record is kept."))return;await M.removeAgendaItem(id);audit("Deleted",CUR.session_number,"Removed an agenda item");await reload()}),
moveItem:T(async(id,d)=>{const a=CUR.items.filter(i=>i.section_id==SEC).map(i=>i.id),i=a.indexOf(id),j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];await M.reorderAgendaItems(SEC,a);await reload()})};

window.login=async()=>{const{error}=await SB.auth.signInWithPassword({email:$("le").value.trim(),password:$("lp").value});if(error){alert(error.message);return}$("lg").classList.remove("on");T(boot)()};
addEventListener("keydown",e=>{if(e.key==="Escape")closeTP()});
if(!SB){document.body.classList.remove("lock");$("sv").innerHTML='<p class="empty">Supabase is not configured. Edit config.js.</p>'}
else{SB.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT")location.reload()});SB.auth.getSession().then(({data:{session}})=>session?T(boot)():$("lg").classList.add("on"))}

})();
