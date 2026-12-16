(function(){
const {$,SB,fd,toast,T,nul,ask,audit,start}=window.SBC;
// Signed Resolutions, Municipal Ordinances, Audit Trail, Settings, Roles. Page chosen by <body data-page>.
const P=document.body.dataset.page,V=()=>$("sv");
const kp=a=>`<div class="kpis" style="margin-bottom:18px">${a.map(k=>`<div class="kpi"><b>${k[1]}</b><span>${k[0]}</span></div>`).join("")}</div>`;
const tb=(h,rows)=>`<div class="tw"><table style="min-width:0"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.join("")||`<tr><td colspan="${h.length}" class="empty">Nothing recorded yet.</td></tr>`}</tbody></table></div>`;
const fail=e=>V().innerHTML=`<div class="card"><p class="empty">${esc(e.message||e)}<br>If a table is missing, run <b>supabase/system_schema.sql</b> in the Supabase SQL Editor.</p></div>`;
// Client-side filter for the search box, select and date inside the same card.
window.fr=el=>{const c=el.closest(".card"),q=(c.querySelector("input[type=search]").value||"").toLowerCase(),s=(c.querySelector("select")||{}).value||"",d=(c.querySelector("input[type=date]")||{}).value||"";
c.querySelectorAll("tbody tr").forEach(tr=>{const t=tr.textContent.toLowerCase();tr.hidden=!(t.includes(q)&&(!s||t.includes(s.toLowerCase()))&&(!d||tr.dataset.d==d))})};
const bar=(ph,all,opts,date)=>`<div class="fbar" style="margin-bottom:12px"><input type="search" placeholder="${ph}" oninput="fr(this)" style="max-width:280px">${opts?`<select onchange="fr(this)" style="max-width:240px"><option value="">${all}</option>${opts.map(o=>`<option>${esc(o)}</option>`).join("")}</select>`:""}${date?'<input type="date" onchange="fr(this)" style="max-width:170px">':""}</div>`;
const pill=a=>`<span class="pill ${/Delet/.test(a)?"o":/Creat/.test(a)?"":"n"}">${esc(a)}</span>`;
const G=window.G={};let ROWS=[],DOCS=[];

// ---- Signed Resolutions / Municipal Ordinances (own registers; not auto-created from approved agenda items) ----
const SP=["Not applicable","For Submission to SP","Under SP Review","Approved by SP","Returned by SP"];
// Resolution order: highest number first. "Res. Blg. 06-2026" sorts by year, then number; a number without a year sorts by the number alone, after those with a year.
const nk=x=>{const t=String(x.number||""),m=/(\d+)\s*[-–]\s*(\d{4})(?!\d)/.exec(t),f=/\d+/.exec(t);return m?[+m[2],+m[1]]:[0,f?+f[0]:-1]};
const byNo=(a,b)=>{const p=nk(a),q=nk(b);return q[0]-p[0]||q[1]-p[1]||String(b.number).localeCompare(String(a.number),undefined,{numeric:true})};
async function iss(){const kind=P=="resolutions"?"resolution":"ordinance",R=kind=="resolution";
const{data,error}=await SB.from("sb_issuances").select("*").eq("kind",kind).order("date_approved",{ascending:false,nullsFirst:false});if(error)return fail(error);
if(R)data.sort(byNo);
const m=await SB.from("measures").select("id,no,title").order("filed",{ascending:false});DOCS=m.data||[];ROWS=data;
const dm=Object.fromEntries(DOCS.map(d=>[d.id,d])),yr=String(new Date().getFullYear()),n=(k,a)=>data.filter(x=>a.includes(x[k])).length;
// Signed and received by: one line per person, with the date received when given.
const sg=x=>(x.signers||[]).map(p=>`<div>${esc(p.name)}${p.date?` <span style="color:var(--mut)">· ${fd(p.date)}</span>`:""}</div>`).join("")||"–";
// Link: http(s) only; a bare address gets https://, any other scheme is shown as text.
const lk=x=>{const u=String(x.link||"").trim();if(!u)return"–";const h=/^https?:\/\//i.test(u)?u:/^[a-z][\w+.-]*:/i.test(u)?"":"https://"+u;return h?`<a href="${esc(h)}" target="_blank" rel="noopener">Open</a>`:esc(u)};
const rel=x=>{const d=dm[x.source_document_id];return d?esc((d.no?d.no+" · ":"")+String(d.title).slice(0,50)):"–"};
V().innerHTML=kp(R?[["Signed resolutions",data.length],["Current year",data.filter(x=>(x.date_approved||"").startsWith(yr)).length],["Not yet received",data.filter(x=>!(x.signers||[]).length).length],["No link",data.filter(x=>!String(x.link||"").trim()).length]]:[["Municipal ordinances",data.length],["SP review",n("sp_review_status",["For Submission to SP","Under SP Review"])],["Approved / effective",n("sp_review_status",["Approved by SP","Not applicable"])],["Returned for compliance",n("sp_review_status",["Returned by SP"])]])
+`<div class="card"><h2>${R?"Signed resolution register":"Municipal ordinance register"} <button class="pri" onclick="G.add()">＋ ${R?"Resolution":"Ordinance"}</button></h2>`+bar(R?"Search number or title…":"Search number or title…","All review statuses",R?null:SP)
+tb(R?["Resolution No.","Title","Date Approved","Signed and Received by","Link",""]:["Ordinance no.","Title","Date enacted","SP review status","Publication / posting","Related document",""],
data.map(x=>`<tr><td><b>${esc(x.number)}</b></td><td>${esc(x.title)}</td><td>${fd(x.date_approved)}</td>${R?`<td>${sg(x)}</td><td>${lk(x)}</td>`:`<td><span class="pill n">${esc(x.sp_review_status)}</span></td><td>${esc(x.publication)||"–"}</td><td>${rel(x)}</td>`}<td><div class="ac"><button onclick="G.edit('${x.id}')">Edit</button><button class="d" onclick="G.del('${x.id}')">Delete</button></div></td></tr>`))+"</div>"}
const iform=(R)=>R?[{k:"number",l:"Resolution No. (e.g. Res. Blg. 06-2026)"},{k:"title",l:"Title"},{k:"date_approved",l:"Date Approved",t:"date"},{k:"signers",l:"Signed and Received by (name and date received, one row per person)",t:"people"},{k:"link",l:"Link (URL of the file)"}]
:[{k:"number",l:"Ordinance no. (e.g. Ord. Blg. 01-2026)"},{k:"title",l:"Title / subject"},{k:"date_approved",l:"Date enacted",t:"date"},{k:"sp_review_status",l:"SP review status (only if SP review applies)",t:"select",o:SP},{k:"publication",l:"Publication / posting"},{k:"source_document_id",l:"Related register document (optional)",t:"select",o:[["","None"],...DOCS.map(d=>[d.id,(d.no?d.no+" · ":"")+String(d.title).slice(0,80)])]},{k:"remarks",l:"Remarks",t:"area"}];
const pay=(o,R)=>R?{number:o.number,title:o.title,date_approved:nul(o.date_approved),signers:o.signers,link:nul(o.link.trim())}
:{number:o.number,title:o.title,date_approved:nul(o.date_approved),source_document_id:o.source_document_id?+o.source_document_id:null,remarks:o.remarks,sp_review_status:o.sp_review_status,publication:o.publication};
// A missing column (signers, link) means supabase/system_schema.sql has not been run since they were added.
const miss=e=>/42703|PGRST204/.test(e.code||"")||/column/i.test(e.message||"")?new Error("The database is missing a column ("+e.message+"). Run supabase/system_schema.sql in the Supabase SQL Editor, then save again."):e;
G.add=T(async()=>{const R=P=="resolutions",o=await ask(R?"New signed resolution":"New municipal ordinance",iform(R),R?{}:{sp_review_status:SP[0]});if(!o)return;
if(!o.number.trim()||!o.title.trim())return toast("Number and title are required.",1);
const{error}=await SB.from("sb_issuances").insert({kind:R?"resolution":"ordinance",...pay(o,R)});if(error)throw miss(error);audit("Created",o.number,(R?"Resolution: ":"Ordinance: ")+o.title);await iss()});
G.edit=T(async id=>{const R=P=="resolutions",x=ROWS.find(r=>r.id==id),o=await ask("Edit "+(R?"resolution":"ordinance"),iform(R),x);if(!o)return;
if(!o.number.trim()||!o.title.trim())return toast("Number and title are required.",1);
const{error}=await SB.from("sb_issuances").update({...pay(o,R),updated_at:new Date().toISOString()}).eq("id",id);if(error)throw miss(error);audit("Updated",o.number,o.title);await iss()});
G.del=T(async id=>{const x=ROWS.find(r=>r.id==id);if(!confirm("Delete "+x.number+"? The related register document is not affected."))return;
const{error}=await SB.from("sb_issuances").delete().eq("id",id);if(error)throw error;audit("Deleted",x.number,x.title);await iss()});

// ---- Audit Trail ----
let LOGS=[];
async function aud(){const{data,error}=await SB.from("sb_audit_log").select("*").order("at",{ascending:false}).limit(500);if(error)return fail(error);
const day=v=>new Date(v).toLocaleDateString("en-CA");LOGS=data.map(x=>({...x,d:day(x.at)}));const t0=LOGS.filter(x=>x.d==day(new Date()));
V().innerHTML=kp([["Activities today",t0.length],["Records updated",t0.filter(x=>/Updated|Status/.test(x.action)).length],["New records",t0.filter(x=>x.action=="Created").length],["Users active",new Set(t0.map(x=>x.user_email)).size]])
+`<div class="card"><h2>Activity log <button class="ghost" onclick="G.csv()">↓ Export log</button></h2>`+bar("Search user, action or reference…","All activities",["Created","Updated","Status Changed","Deleted"],1)
+tb(["Date & time","User","Activity","Record reference","Details"],LOGS.map(x=>`<tr data-d="${x.d}"><td style="white-space:nowrap">${new Date(x.at).toLocaleString("en-PH")}</td><td>${esc(x.user_email)||"–"}</td><td>${pill(x.action)}</td><td>${esc(x.record_ref)||"–"}</td><td>${esc(x.details)}</td></tr>`))+`<p class="hl">Showing the latest 500 entries. Entries cannot be edited or deleted from the app.</p></div>`}
G.csv=()=>{const q=v=>'"'+String(v??"").replace(/"/g,'""')+'"',c=[["Date & time","User","Activity","Record reference","Details"],...LOGS.map(x=>[new Date(x.at).toLocaleString("en-PH"),x.user_email,x.action,x.record_ref,x.details])].map(r=>r.map(q).join(",")).join("\n"),a=document.createElement("a");
a.href=URL.createObjectURL(new Blob(["\ufeff"+c],{type:"text/csv"}));a.download="audit-log.csv";a.click()};

// ---- Settings: General, Roles and Customization tabs. settings.html#roles or #customization opens that tab directly. ----
const SF=[["office_name","Office name","Office of the Sangguniang Bayan"],["municipality","Municipality","Mogpog"],["province","Province","Marinduque"],["official_email","Official email",""]];
let SV={};
const STB=[["general","General"],["roles","Roles"],["customization","Customization"]];
async function set(){const{data,error}=await SB.from("sb_settings").select("*");if(error)return fail(error);SV=Object.fromEntries(data.map(x=>[x.key,x.value]));
const k=location.hash.slice(1);G.tab(STB.some(t=>t[0]==k)?k:"general")}
G.tab=k=>{V().innerHTML=`<div class="seg stabs" role="tablist" aria-label="Settings sections">${STB.map(t=>`<button type="button" role="tab" id="tab-${t[0]}" aria-selected="${t[0]==k}" class="${t[0]==k?"on":""}" onclick="G.tab('${t[0]}')">${t[1]}</button>`).join("")}</div><div class="stp2" role="tabpanel" aria-labelledby="tab-${k}">${k=="roles"?rolH():k=="customization"?'<div class="card"><h2>Customize appearance</h2><div id="tpb" style="display:grid;gap:12px"></div></div>':genH()}</div>`;
if(k=="customization")buildTP();history.replaceState(null,"","#"+k)};
const genH=()=>{const s=SV;return `<div class="card" style="margin-bottom:18px"><h2>Office information</h2><div class="g2" style="gap:12px">${SF.map(([k,l,d])=>`<div><label style="font-size:var(--fs-form);font-weight:var(--fw-semi);color:var(--mut)">${l}</label><input id="s_${k}" value="${esc(s[k]??d)}"></div>`).join("")}</div><div class="sb" style="margin-top:14px"><button class="pri" onclick="G.save()">Save settings</button></div></div>
<div class="card"><h2>System preferences</h2>`+tb(["Setting","Value"],[["Date format","Mon-D-YYYY (e.g. Dec-4-2026)"],["Time zone","Philippine Standard Time (UTC+8)"],["Reference numbering","Indorsements: MONTH YEAR-001, ordered by date and time received"]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`))+`</div>`};
G.save=T(async()=>{const{error}=await SB.from("sb_settings").upsert(SF.map(([k])=>({key:k,value:$("s_"+k).value.trim()})));if(error)throw error;audit("Updated","Settings","Office information");toast("Settings saved")});

// ---- Roles (reference only: access is not yet restricted by role) ----
const RL=[["System Administrator","Full system access: users, roles, settings, customization and all registers.","Full Access"],["SB Secretary","Manage records, sessions, agendas, resolutions, ordinances and reports.","Office Management"],["Staff / Encoder","Create records, update permitted fields, attach files, process assigned documents.","Encode & Update"],["Read-Only / Viewer","View registers, sessions and reports without modifying data.","View Only"]];
const PM=[["Document registers","Full","Full","Create / Edit","View"],["Sessions & Agenda","Full","Full","Assigned access","View"],["Signed Resolutions / Ordinances","Full","Full","Encode / View","View"],["Settings / Customization","Full","Limited","—","—"],["Roles / User access","Full","View","—","—"],["Audit Trail","Full","View","Own activity","—"]];
const rolH=()=>`<p class="mo" style="margin:0 0 14px;padding:10px 14px;border-left:3px solid var(--amb);background:var(--ambbg);color:var(--amb)">Reference only. Roles are not enforced yet: every signed-in user can currently read and edit everything. Enforcing them needs a roles table and role-based database policies.</p>
<div class="pipe" style="margin-bottom:18px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${RL.map(r=>`<div class="card"><h2 style="font-size:var(--fs-sub)">${esc(r[0])}</h2><p class="hl">${esc(r[1])}</p><span class="fl k">${esc(r[2])}</span></div>`).join("")}</div>
<div class="card"><h2>Role permission matrix</h2>`+tb(["Module","Administrator","SB Secretary","Staff / Encoder","Viewer"],PM.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`))+"</div>";
const rol=async()=>{V().innerHTML=rolH()};

start({resolutions:iss,ordinances:iss,audit:aud,settings:set,roles:rol}[P]);

})();
