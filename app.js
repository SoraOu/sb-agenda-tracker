// Shared app logic: data, Supabase sync, alerts, rendering, forms. Used by every page.
// Add/Edit, Customize and Sign-in drawers are shared by every page.
const IC={doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',route:'<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2v4.3M12 11.5H5v5.3M12 11.5h7v5.3"/>',cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17.5" cy="9" r="2.4"/><path d="M17 14.2c2.4.3 4 2.2 4 4.8"/>',rep:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>',note:'<path d="M12 20h8"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',plus:'<path d="M12 5v14M5 12h14"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',save:'<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[n]}</svg>`;
document.body.insertAdjacentHTML("beforeend",`<div id="drb"></div><div class="dr" id="dr" role="dialog" aria-modal="true" aria-labelledby="mt">
<div class="dh"><b id="mt" class="mdt">Add agenda</b><button type="button" class="xb" onclick="closeForm()" aria-label="Close">&#10005;</button></div>
<div class="mb"><div class="fgrid">
<section class="fsec" aria-labelledby="h1"><h3 class="fh" id="h1">${ic("doc")}<span>1. Document Details</span></h3><div class="fb">
<div class="fld"><span class="lbl" id="lcls">Document Classification</span><div class="rd" id="cls" role="radiogroup" aria-labelledby="lcls"></div></div>
<div class="fld tdw"><label for="fys">Type of Document</label>
<div class="tdr"><input type="hidden" id="fy"><input id="fys" class="tds" type="text" placeholder="Search document type..." autocomplete="off" aria-label="Search document type" oninput="tdType()" onkeydown="tdKey(event)"><button type="button" class="tdb" id="tdb" aria-label="Browse document types" aria-expanded="false" aria-controls="tdp" onclick="tdToggle()"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></button></div>
<div class="tdp" id="tdp" hidden></div>
<input id="fo" placeholder="Specify other document type" hidden style="margin-top:8px"></div>
<div class="fld"><label for="ft">Title / Subject</label><textarea id="ft" rows="2" placeholder="Enter the document title or agenda subject\u2026" aria-describedby="fte"></textarea><small class="er" id="fte" role="alert" hidden>Enter a title before saving.</small></div>
<div class="fld"><label for="ffl">File Link <span class="opt">Optional</span></label><div class="ifld"><input id="ffl" type="url" placeholder="Paste Google Drive, OneDrive, or other file link">${ic("link")}</div></div>
</div></section>
<section class="fsec" aria-labelledby="h2"><h3 class="fh" id="h2">${ic("route")}<span>2. Routing</span></h3><div class="fb">
<div class="fld"><label id="lfa" for="fa">From</label><input id="fa" placeholder="Originating office / person" autocomplete="off"></div>
<div class="fld stw"><label id="lst" for="stb">Status</label><input type="hidden" id="fst"><button type="button" id="stb" class="stb" onclick="togSP()" aria-haspopup="listbox" aria-expanded="false" aria-controls="stp"></button><div id="stp" class="stp" hidden></div><p class="hl">Pick a stage, then a status. Use the arrow to open sub-steps.</p></div>
<div class="fld"><span class="lbl" id="lcm">Committee(s)</span><div id="cl" class="stk" role="group" aria-labelledby="lcm"></div></div>
<div><button type="button" class="ghost bic" onclick="addCom()">${ic("plus")}Add Committee</button></div>
<div class="refbox">Reference no.: <b id="fref">\u2013</b><p class="hl">Legislative register only (Indorsement and Others). Format MONTH YEAR-001, ordered by date and time received; later numbers shift if an earlier-received record is added.</p></div>
</div></section>
<section class="fsec" aria-labelledby="h3"><h3 class="fh" id="h3">${ic("cal")}<span>3. Dates</span></h3><div class="fb">
<div class="two2"><div class="fld"><label for="fd">Date Received</label><input type="date" id="fd"></div><div class="fld"><label for="ftr">Time Received</label><input type="time" id="ftr"></div></div>
<div class="fld"><label for="fm">Approval Date <span class="opt">Optional until approved</span></label><input type="date" id="fm"></div>
</div></section>
<section class="fsec" aria-labelledby="h4"><h3 class="fh" id="h4">${ic("users")}<span>4. Meeting Dates</span></h3><div class="fb">
<div id="ss" class="stk" aria-live="polite"></div>
<div><button type="button" class="ghost bic" onclick="addSess()">${ic("plus")}Add Meeting Date</button></div>
</div></section>
<section class="fsec" aria-labelledby="h5"><h3 class="fh" id="h5">${ic("rep")}<span>5. Committee Report</span></h3><div class="fb">
<div id="rl" class="stk"></div>
<div><button type="button" class="ghost bic" onclick="addRep()">${ic("plus")}Add Another Report</button></div>
<div id="fup" class="fld"><label for="ff">Report File <span class="opt">Optional</span></label><input type="file" id="ff" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"><div id="fcur" class="hl"></div></div>
</div></section>
<section class="fsec" aria-labelledby="h6"><h3 class="fh" id="h6">${ic("note")}<span>6. Notes</span></h3><div class="fb">
<div class="fld grow"><label for="fk">Remarks / Next Steps <span class="opt">Optional</span></label><textarea id="fk" rows="3" placeholder="Enter additional remarks or relevant information\u2026"></textarea></div>
</div></section>
</div></div>
<div class="sb"><button class="ghost" onclick="closeForm()">Cancel</button><button class="pri bic" onclick="save()">${ic("save")}Save Agenda</button></div>
</div>
<div class="dr" id="tp"><div class="dh"><b class="mdt">Customize appearance</b><button type="button" class="xb" onclick="closeTP()" aria-label="Close">&#10005;</button></div>
<div id="tpb" style="display:grid;gap:12px"></div><button class="ghost" onclick="closeTP()">Close</button></div>
<div class="dr" id="lg"><b class="mdt">Staff sign in</b>
<div><label>Email</label><input id="le" type="email" autocomplete="username"></div>
<div><label>Password</label><input id="lp" type="password" autocomplete="current-password" onkeydown="if(event.key=='Enter')login()"></div>
<button class="pri" onclick="login()">Sign in</button></div>
<div id="ts" class="ts" role="status" aria-live="polite"></div><dialog id="cf"><p id="cfm" style="white-space:pre-line"></p><div class="cfb"><button class="ghost" id="cfn">Cancel</button><button class="pri dg" id="cfy">Delete</button></div></dialog>`);
let tt;function toast(m,bad){const t=$("ts");t.textContent=m;t.className="ts on"+(bad?" bad":"");clearTimeout(tt);tt=setTimeout(()=>t.className="ts",3500)}
function ask(m,ok){return new Promise(res=>{const d=$("cf");$("cfm").textContent=m;$("cfy").textContent=ok||"Delete";const f=v=>{d.close();res(v)};$("cfy").onclick=()=>f(true);$("cfn").onclick=()=>f(false);d.oncancel=e=>{e.preventDefault();f(false)};d.showModal()})}
const GN=["1. Receipt and Initial Processing","2. Legislative Proceedings","3. Action and Decision","4. Compliance and Completion"];
// Status hierarchy. A string is a status; {s,h,k} is a status with a sub-flow headed h.
const TREE=[["Receipt and Initial Processing",["Received","Received – No Follow-Up Needed","For Follow-Up","Awaiting Supporting Documents","Incomplete Submission","Pending Verification","Returned to Originating Office","Withdrawn by Originating Office"]],
["Legislative Proceedings",["For 1st Reading","1st Reading (Session)","For 2nd Reading","2nd Reading / Deliberated","For Further Discussion","Pending Deliberation","For Final Reading","Final Reading (Session)","For Voting"]],
["Action and Decision",["Pending","For Revision","Revised / Resubmitted","For Approval",
 {s:"Approved",h:"Preparation of Resolution and Signing",k:["For Preparation of Resolution","Resolution Prepared","For Signature",
  {s:"Signed",h:"Provincial Review of Municipal Ordinances",k:["For Submission to SP","Submitted to SP","Under SP Review","Returned by SP","For Compliance with SP Recommendations","Compliance Submitted to SP","Approved by SP","Disapproved by SP"]},
  "For Release / Transmittal","Implemented / Released"]},
 "Adopted","Disapproved","Deferred","Unfinished","Tabled","Suspended","Vetoed","Overridden","Returned for Reconsideration"]],
["Compliance and Completion",["For Publication / Posting","For Compliance","Compliance Submitted","Completed / Filed","Archived","Repealed","Superseded by New Issuance"]]];
const ST=[],GOF={},KIDS={};
function walkT(items,g,d,path){items.forEach(it=>{const s=typeof it=="string"?it:it.s;ST.push(s);GOF[s]={g,d,path};if(typeof it!="string"){KIDS[s]={h:it.h,items:it.k.map(x=>typeof x=="string"?x:x.s)};walkT(it.k,g,d+1,[...path,s])}})}
TREE.forEach((t,g)=>walkT(t[1],g,0,[]));
const descT=s=>KIDS[s]?KIDS[s].items.flatMap(x=>[x,...descT(x)]):[];
const CM=["En Banc","Finance, Budget and Appropriations","Housing and Land Use","Barangay Affairs & Boundary Disputes","Good Government, Public Ethics and Accountability","Rules, Resolutions and Ordinances","Health, Sanitation and Nutrition","Transportation","Infrastructure and Public Works","Peace and Order, Security and Human Rights","Education, Culture and Arts","Agriculture, Trade and Industry","Cooperatives","Ways and Means","Women, Family and Social Services","Youth and Sports Development","Environmental Protection and Natural Resources","Tourism","Local Economic Enterprises (Waterworks, Market, Slaughterhouse & Cemetery)","Project Monitoring & Oversight","Games and Amusement","Communication and Information Technology","Disaster Preparedness and Resiliency","MTFRB"];
const TYG=[["1. Legislative Documents",["Proposed Ordinance","Proposed Resolution","Appropriation Ordinance","Supplemental Appropriation Ordinance","Committee Report","Legislative Proposal"]],
["2. Correspondence and Communications",["Letter","Request Letter","Endorsement Letter","Invitation","Memorandum","Notice","Complaint or Petition"]],
["3. Budget and Financial Documents",["Annual Budget","Supplemental Budget","Annual Investment Program (AIP)","Supplemental Investment Program (SIP)","Budgetary Appropriation Request","Financial or Funding Request"]],
["4. Barangay Documents",["Barangay Ordinance","Barangay Resolution","Barangay Executive Order","Barangay Annual Budget","Barangay Development Plan","Barangay Certification or Endorsement"]],
["5. Agreements and Legal Documents",["Memorandum of Agreement (MOA)","Memorandum of Understanding (MOU)","Contract or Deed","Deed of Donation","Usufruct Agreement","Legal Opinion or Legal Memorandum"]],
["6. Reports and Plans",["Accomplishment Report","Project Proposal","Feasibility Study","Development Plan","Monitoring and Evaluation Report","Minutes of Meeting"]],
["7. Case Documents",["Administrative Complaint","Answer or Counter-Affidavit","Motion or Manifestation","Notice of Hearing","Summons or Subpoena","Evidence or Supporting Documents"]],
["8. Other Documents",["Endorsement for Appropriate Action","Application","Certification","Clearance","Manifestation of Support","Other Supporting Documents"]],
["9. Administrative Documents",["Administrative Request","Request for Administrative Action","Request for Administrative Approval","Request for Authority or Authorization","Request for Temporary Use of Municipal Property","Request for Lease of Municipal Property","Request for Use or Occupancy of Municipal Land","Request for Easement or Right-of-Way","Request for Issuance of Certification","Request for Accreditation or Recognition","Request for Permit Issuance, Renewal or Amendment","Request for Inspection or Assessment","Request for Extension of Deadline","Request for Reconsideration","Request for Clarification or Legal Opinion","Request for Personnel Action","Administrative Memorandum","Administrative Office Order","Administrative Notice","Administrative Report"]]];
const TY=TYG.flatMap(g=>g[1]);
const BT=TYG.find(g=>/^4\./.test(g[0]))[1],isB=r=>BT.includes(r.type),sc=()=>PAGE=="barangay",CT=TYG.find(g=>/^2\./.test(g[0]))[1],isC=r=>CT.includes(r.type),isInd=r=>!isB(r)&&!isC(r),PF=r=>PAGE=="barangay"?isB(r):PAGE=="correspondence"?isC(r):isInd(r),regOf=r=>isB(r)?"barangay":isC(r)?"correspondence":"legislative";
// Clock rules. FINAL = no clock. POSTSET = approved and still being processed: the pipeline clock stops at approval and the
// post-approval clock (days since approval) runs until the record reaches a FINAL status.
const FINAL=["Received – No Follow-Up Needed","Withdrawn by Originating Office","Returned to Originating Office","Disapproved","Tabled","Vetoed","Disapproved by SP","Implemented / Released","Completed / Filed","Archived","Repealed","Superseded by New Issuance"];
const APPRFAM=["Approved",...descT("Approved")],APPR=[...APPRFAM,"Adopted","Overridden"];
const POSTSET=[...APPR,"For Publication / Posting","For Compliance","Compliance Submitted"].filter(s=>!FINAL.includes(s));
// Approvals dated before this day count as complete (no post-approval clock), so old Approved records do not all turn overdue at once.
const POST_FROM="2026-11-29";
const SPSET=KIDS["Signed"].items,PREPSET=["For Preparation of Resolution","Resolution Prepared"];
// Types that go through Provincial (SP) review. Edit this list if your office routes other types to the SP.
const SPT=["Proposed Ordinance","Appropriation Ordinance","Supplemental Appropriation Ordinance","Annual Budget","Supplemental Budget"];
const PREPCLS=["Indorsement","Communication"];
const canUse=(s,t)=>SPSET.includes(s)?SPT.includes(t):PREPSET.includes(s)?(/Resolution/.test(t||"")||(!!t&&PREPCLS.includes(clsOfType(t)))):true;
const LEG={"Received. No Follow-Up Needed":"Received – No Follow-Up Needed","1st Read (Session)":"1st Reading (Session)","2nd Read (Session)":"2nd Reading / Deliberated","2nd Read / Deliberated":"2nd Reading / Deliberated","Deliberated":"2nd Reading / Deliberated","Pending / For Revision":"Pending","Revised":"For Revision","Pending Approval":"For Approval","Implemented":"Implemented / Released","Released":"Implemented / Released","Table Out":"Tabled","Deferred / Tabled / Suspended":"Deferred","Filed / First Reading":"Received","Referred to Committee":"Pending","Under Committee Review":"Pending","Committee Report Ready":"For Approval","Second Reading / Debate":"2nd Reading / Deliberated","Third & Final Reading":"2nd Reading / Deliberated","Transmitted to Mayor":"For Approval","Approved / Enacted":"Approved","Vetoed / Deferred":"Deferred"};
const norm=r=>{if(LEG[r.status])r.status=LEG[r.status];return r};
const cms=r=>r.committees&&r.committees.length?r.committees:(r.committee?String(r.committee).split(/\s*;\s*/).filter(Boolean):[]);
const $=id=>document.getElementById(id);
const jq=s=>JSON.stringify(s).replace(/&/g,"&amp;").replace(/'/g,"&#39;");
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>iso(new Date());
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtDate=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");return m?MO[+m[2]-1]+"-"+(+m[3])+"-"+m[1]:(v||"")};
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
let sel=new Set(),curRows=[],AS=null,sess=[],coms=[],reps=[],col=null,local=true,data=[],editId=null,F={st:"",g:"",cm:"",od:new URLSearchParams(location.search).get("od")=="1"},sort={k:"no",d:-1};
if(!HOME){const c0=new URLSearchParams(location.search).get("cm");if(c0)F.cm=c0}
try{data=JSON.parse(localStorage.getItem("sbtracker")||"[]");data.forEach(norm)}catch(e){}
const persist=()=>{if(local)try{localStorage.setItem("sbtracker",JSON.stringify(data))}catch(e){}};
const opt=(s,a)=>s.innerHTML=a.map(x=>`<option>${esc(x)}</option>`).join("");
// Days in Pipeline = calendar days since the ORIGINAL Received date. Status changes never reset it.
// Finalized documents stop counting on their end date (approval date, else the date the final status was set).
const apd=r=>r.mayor||r.stageDate||"";
const isFinal=r=>FINAL.includes(r.status)||(POSTSET.includes(r.status)&&apd(r)<POST_FROM);
const isPost=r=>POSTSET.includes(r.status)&&!isFinal(r);
const legDone=r=>FINAL.includes(r.status)||POSTSET.includes(r.status);
// Second clock: calendar days since approval, for approved records still being processed (signing, SP review, release, compliance).
const dpa=r=>isPost(r)?Math.max(0,diff(apd(r),today())):null;
const dp=r=>{if(!r.filed)return null;const end=legDone(r)?(r.mayor||r.stageDate||today()):today();return Math.max(0,diff(r.filed,end))};
// Days in Current Stage = separate monitoring metric (resets on every status change). Not used for alerts.
const ds=r=>isFinal(r)?null:Math.max(0,diff(r.stageDate||r.filed||today(),today()));
const AL={ok:"On Track",warn:"Approaching Deadline",od:"Overdue",done:"Completed",none:"No Received Date",na:"No Action Taken"};
// Days Since Last Meeting = calendar days since the LATEST recorded meeting date. Independent of Days in Pipeline:
// adding/editing a session only moves this counter; it never touches Days in Pipeline. No sessions recorded = not applicable.
const lastSess=r=>(r.sessions||[]).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort().pop()||null;
const dls=r=>{const l=lastSess(r);return l?Math.max(0,diff(l,today())):null};
// Thresholds, applied separately to each counter: 0-15 On Track | 16-30 Approaching Deadline | 31+ Overdue
const lvl=d=>d>30?2:d>15?1:0;
const LN=[AL.ok,AL.warn,AL.od];
// Combined alert: Overdue if EITHER counter >30; Approaching if neither is overdue but either is 16-30; On Track only if both 0-15.
// Finalized statuses are excluded from active monitoring (Completed, no alert).
// Agendas with a blank Meeting field (no valid session date) are "No Action Taken": no alert, Overdue never applies.
function alx(r){if(isFinal(r))return{a:AL.done,why:[],tags:[]};
if(isPost(r)){const p=dpa(r),l=lvl(p);return{a:LN[l],why:[LN[l]+" \u2013 Post-approval: "+p+" days since approval."],tags:["Post-approval"]}}
const d=dp(r),s=dls(r);if(d===null&&s===null)return{a:AL.none,why:[],tags:[]};
if(s===null)return{a:AL.na,why:["No meeting recorded, so no action has been taken yet. Overdue does not apply."],tags:[]};
const C=[["Pipeline",d,d+" days since original receipt"],["Meeting",s,s+" days since the most recent meeting"]].filter(x=>x[1]!==null).map(x=>({n:x[0],l:lvl(x[1]),t:x[2]}));
const m=Math.max(...C.map(x=>x.l)),hit=m>0?C.filter(x=>x.l==m):[],rest=C.filter(x=>!hit.includes(x));
const why=[];if(hit.length)why.push(LN[m]+" \u2013 "+hit.map(x=>x.n).join(" and ")+": "+hit.map(x=>x.t).join(" and ")+".");
rest.forEach(x=>why.push(LN[x.l]+" \u2013 "+x.n+": "+x.t+"."));
return{a:LN[m],why,tags:hit.map(x=>x.n)}}
const al=r=>alx(r).a;
const alCls=a=>a==AL.od?"o":a==AL.warn?"t":a==AL.ok?"":"n";
const cols=[["title","Title"],["type","Type"],["author","From"],["committee","Committee"],["status","Status"],["filed","Received"],["","Meetings"],["mayor","Approved"],["","Committee Report"],["dp","In pipeline (days)"],["ls","Since meeting (days)"],["pa","Since approval (days)"],["al","Alert"]];
if($("th"))$("th").innerHTML='<th><input type="checkbox" id="sa" onchange="selAll(this.checked)"></th>'+cols.map(c=>`<th onclick="${c[0]?`srt('${c[0]}')`:""}">${c[1]}</th>`).join("");
const MONI={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,NOV:11,DEC:12};
// Reference no. like "NOV 2026-014" -> sortable "2026-11-014" (year, month, running number). Blank/other formats sort last when newest-first.
const refKey=r=>{const m=/^([A-Za-z]{3})\s+(\d{4})-(\d+)/.exec((r.no||"").trim());return m&&MONI[m[1].toUpperCase()]?m[2]+"-"+String(MONI[m[1].toUpperCase()]).padStart(2,"0")+"-"+m[3].padStart(6,"0"):""};
const val=(r,k)=>k=="no"?refKey(r):k=="dp"?(dp(r)??-1):k=="ls"?(dls(r)??-1):k=="pa"?(dpa(r)??-1):k=="ds"?(ds(r)??-1):k=="al"?al(r):(r[k]||"");
let VW="docket";try{VW=localStorage.getItem("sbview")||"docket"}catch(e){}
function setV(v){VW=v;try{localStorage.setItem("sbview",v)}catch(e){}render()}
function srtSel(v){const[k,d]=v.split(":");sort={k,d:+d};render()}
function srt(k){sort=sort.k==k?{k,d:-sort.d}:{k,d:1};render()}
function setF(t,v){F[t]=F[t]==v?"":v;render()}
function setG(g){F.g=F.g===g?"":g;F.st="";render()}
function clearF(){F.g="";F.st="";render()}
function setCm(v){F.cm=v;render()}
function openCm(m){location.href="legislative.html?cm="+encodeURIComponent(m)}
const alH=(X,a,cl,tip)=>`<span class="al" tabindex="0" role="button" aria-label="${esc(a+". "+tip)}" onclick="this.classList.toggle('open')" onkeydown="if(event.key=='Enter'||event.key==' '){event.preventDefault();this.classList.toggle('open')}" onblur="this.classList.remove('open')"><span class="pill ${cl}">${a}</span>${X.tags.length?`<small class="at">${X.tags.join(" + ")}</small>`:""}<span class="tip" role="tooltip">${X.why.length?X.why.map(w=>`<div>${esc(w)}</div>`).join(""):esc(a)}</span></span>`;
const brh=(l,d,off)=>d===null?"":`<div class="br l${off?0:lvl(d)}" title="${l}: ${d} days"><span>${l}</span><i style="--w:${Math.min(100,Math.round(d/45*100))}%"></i><b>${d}d</b></div>`;
// Preview layout: KPI strip, status summary, needs-attention list. Shared by Home and the three registers.
const CLSK=r=>isC(r)?"c":isB(r)?"b":(TYG[7][1].includes(r.type)||/^Other:/.test(r.type||""))?"o":"l";
// Due soon: still "Approaching Deadline", but the counter that drives the alert reaches 31 (Overdue) within the next 7 days.
const alw=r=>isPost(r)?dpa(r):Math.max(dp(r)??0,dls(r)??0);
const due=r=>al(r)==AL.warn&&alw(r)>=24;
// Needs attention cards (Home and the three registers): which list is open, "o" = Overdue, "t" = Due soon.
let NAX=null;
function natTog(k){NAX=NAX==k?null:k;render()}
// Open a record from search or a notification: in place when this page can show it, else on its own register page.
const RGN={legislative:"Legislative Documents",correspondence:"Correspondence",barangay:"Barangay Documents"};
function goRec(id){const r=data.find(x=>x.id==id);if(!r)return;const p=regOf(r);
["gsr","nbp"].forEach(k=>{const e=$(k);if(e)e.hidden=true});
if(HOME||p==PAGE)openForm(id);else location.href=p+".html?open="+id}
// Top-bar search across every register.
function gs(){const i=$("gq"),p=$("gsr");if(!i||!p)return;const q=i.value.trim().toLowerCase();if(!q){p.hidden=true;return}
const m=data.filter(r=>((r.no||"")+" "+(r.title||"")+" "+(r.author||"")+" "+(r.type||"")+" "+(r.status||"")+" "+cms(r).join(" ")).toLowerCase().includes(q));
p.innerHTML=(m.length?m.slice(0,8).map(r=>`<button type="button" class="gso" onclick="goRec(${r.id})"><span><b>${esc(r.no||"\u2013")}</b> ${esc(r.title)}</span><small>${RGN[regOf(r)]} \u00B7 ${esc(r.status)}</small></button>`).join("")+(m.length>8?`<p class="gsn">${m.length-8} more \u2013 refine the search.</p>`:""):'<p class="gsn">No matching records.</p>');p.hidden=false}
// Notification bell: Overdue and Due soon records. "Read" is remembered per record and alert in this browser.
const nbKey=r=>r.id+":"+(al(r)==AL.od?"o":"t");
const nbSeen=()=>{try{return new Set(JSON.parse(localStorage.getItem("sbseen")||"[]"))}catch(e){return new Set()}};
const nbList=()=>data.filter(r=>al(r)==AL.od||due(r)).sort((x,y)=>(al(y)==AL.od)-(al(x)==AL.od)||alw(y)-alw(x));
function nbDraw(){const w=$("nbw");if(!w||document.body.classList.contains("lock"))return;const L=nbList(),seen=nbSeen(),u=L.filter(r=>!seen.has(nbKey(r))).length;
w.hidden=false;$("nbc").textContent=u>99?"99+":u;$("nbc").hidden=!u;$("nb").setAttribute("aria-label",u?"Notifications, "+u+" unread":"Notifications");
$("nbp").innerHTML=`<div class="nbh"><b>Notifications</b>${u?'<button type="button" onclick="nbRead()">Mark all read</button>':""}</div>`+(L.slice(0,15).map(r=>{const o=al(r)==AL.od;return `<button type="button" class="nbi${seen.has(nbKey(r))?"":" un"}" onclick="goRec(${r.id})"><i class="${o?"nb-o":"nb-t"}" aria-hidden="true"></i><span><b>${o?"Overdue":"Due soon"}: ${esc(r.no||r.title)}</b><small>${esc(r.title)} \u00B7 ${alw(r)} days</small></span></button>`}).join("")||'<p class="gsn">Nothing needs attention.</p>')}
function nbRead(){try{localStorage.setItem("sbseen",JSON.stringify(nbList().map(nbKey)))}catch(e){}nbDraw()}
// Links from other pages: ?open=<id> opens that record, ?gq=<words> runs the top-bar search.
function deepLink(){if(deepLink.done)return;deepLink.done=1;const u=new URLSearchParams(location.search),o=u.get("open"),q=u.get("gq");
if(o&&data.some(r=>r.id==o))openForm(+o);if(q&&$("gq")){$("gq").value=q;gs();$("gq").focus()}}
function dash(L,all){const od=L.filter(r=>al(r)==AL.od),na=L.filter(r=>al(r)==AL.na),w=r=>isPost(r)?dpa(r):Math.max(dp(r)??0,dls(r)??0);
$("kpis").innerHTML=[["Total documents",L.length],["Active",L.filter(r=>!isFinal(r)).length],["Approved",L.filter(r=>APPRFAM.includes(r.status)).length],["Overdue",od.length],["No action taken",na.length]].map(k=>`<div class="kpi"><b>${k[1]}</b>${k[0]}</div>`).join("");
const cs=[["Legislative","l"],["Correspondence","c"],["Barangay","b"],["Others","o"]];
$("sh").innerHTML="<tr><th style='text-align:left'>Status</th>"+(all?cs.map(c=>`<th>${c[0]}</th>`).join(""):"<th>Total</th><th>Overdue</th>")+"</tr>";
const cnt=f=>all?cs.map(c=>L.filter(r=>f(r)&&CLSK(r)==c[1]).length):[L.filter(f).length,L.filter(r=>f(r)&&al(r)==AL.od).length],cell=n=>`<td class="${n?"":"z"}">${n}</td>`;
let sh="";TREE.forEach((t,g)=>{sh+=`<tr class="gh gn"><td>${esc(GN[g])}</td>${cnt(r=>GOF[r.status]&&GOF[r.status].g==g).map(cell).join("")}</tr>`;
ST.filter(s=>GOF[s].g==g).forEach(s=>{const c=cnt(r=>r.status==s);if(!c.some(x=>x))return;sh+=`<tr><td style="text-align:left;padding-left:${8+GOF[s].d*16}px">${esc(s)}</td>${c.map(cell).join("")}</tr>`})});
const oth=cnt(r=>!GOF[r.status]);if(oth.some(x=>x))sh+=`<tr class="gh gn"><td>Other / previous statuses</td>${oth.map(cell).join("")}</tr>`;
$("ss1").innerHTML=sh;
$("nc").textContent="";
const dsn=L.filter(due),tile=(k,n,l,h)=>`<button type="button" class="nat nat-${k}${NAX==k?" on":""}" aria-expanded="${NAX==k}" onclick="natTog('${k}')"><span>${l}</span><b>${n}</b><small>${h}</small></button>`;
const item=r=>{const o=al(r)==AL.od;return `<div style="padding:8px 0;border-top:1px solid var(--bd);cursor:pointer" onclick="openForm(${r.id})"><b>${esc(r.title)}</b> <span class="fl ${o?"o":"n"}">${o?"Overdue":"Due soon"}</span><div class="hl">${r.no?esc(r.no)+" · ":""}${esc(r.status)} · ${isPost(r)?dpa(r)+" days since approval (post-approval)":(dp(r)??0)+" days in pipeline"+(dls(r)!==null?" · last meeting "+dls(r)+" days ago":"")}</div></div>`};
const nl=NAX=="o"?od:NAX=="t"?dsn:[];
$("na").innerHTML=`<div class="nag">${tile("o",od.length,"Overdue","More than 30 days in pipeline or since the last meeting")}${tile("t",dsn.length,"Due soon","Becomes overdue within the next 7 days")}</div>`+(NAX?`<div class="nal">${nl.slice().sort((x,y)=>w(y)-w(x)).map(item).join("")||`<p class="hl" style="padding:12px 0">${NAX=="o"?"Nothing overdue.":"Nothing due soon."}</p>`}</div>`:"")}
// Dashboard sections: register summary, attention, overall status, latest records.
function dashx(){const G=[["Legislative Documents",data.filter(isInd),"legislative"],["Correspondence",data.filter(isC),"correspondence"],["Barangay Documents",data.filter(isB),"barangay"]],odc=l=>l.filter(r=>al(r)==AL.od).length;
const is=k=>ISS&&ISS.filter(x=>x.kind==k),IR=[["Signed Resolutions",is("resolution"),x=>["For Signature","Signed"].includes(x.release_status)],["Municipal Ordinances",is("ordinance"),x=>["For Submission to SP","Under SP Review","Returned by SP"].includes(x.sp_review_status)]];
$("x1").innerHTML=G.map(([n,l])=>`<tr><td>${esc(n)}</td><td><b>${l.length}</b></td><td>${l.filter(r=>!isFinal(r)).length}</td><td>${l.filter(isFinal).length}</td><td>${odc(l)}</td></tr>`).join("")+IR.map(([n,l,f])=>{const p=l?l.filter(f).length:"\u2013";return `<tr><td>${n}</td><td><b>${l?l.length:"\u2013"}</b></td><td>${p}</td><td>${l?l.length-p:"\u2013"}</td><td>\u2013</td></tr>`}).join("");
const A=[["Overdue legislative",odc(G[0][1]),"legislative.html?od=1"],["Overdue barangay",odc(G[2][1]),"barangay.html?od=1"],["Overdue correspondence",odc(G[1][1]),"correspondence.html?od=1"],["Missing file link",data.filter(r=>!isFinal(r)&&!r.fileLink).length,"legislative.html"]];
$("x2n").textContent="("+A.reduce((s,a)=>s+a[1],0)+" flagged)";
$("x2").innerHTML=A.map(a=>`<a class="kpi" href="${a[2]}" style="border:1px solid var(--bd);border-radius:8px;color:inherit;text-decoration:none"><b>${a[1]}</b>${esc(a[0])}</a>`).join("");
const SG=TREE.map((t,g)=>[GN[g].replace(/^\d+\.\s*/,""),ST.filter(s=>GOF[s].g==g)]);
$("x3").innerHTML=SG.map(([n,s])=>{const c=G.map(g=>g[1].filter(r=>s.includes(r.status)).length);return `<tr><td>${esc(n)}</td>${c.map(v=>`<td class="${v?"":"z"}">${v}</td>`).join("")}<td><b>${c.reduce((a,b)=>a+b,0)}</b></td></tr>`}).join("");
const RN={l:"Legislative",c:"Correspondence",b:"Barangay",o:"Others"};
$("x4").innerHTML=data.filter(r=>[AL.od,AL.na].includes(al(r))).sort((x,y)=>(isPost(y)?dpa(y):dp(y)??0)-(isPost(x)?dpa(x):dp(x)??0)).map(r=>{const o=al(r)==AL.od;return `<tr onclick="openForm(${r.id})"><td class="ref">${esc(r.no)||"–"}</td><td>${esc(r.title)}</td><td>${RN[CLSK(r)]}</td><td>${esc(r.status)}</td><td>${isPost(r)?dpa(r):dp(r)??"–"}</td><td><span class="fl ${o?"o":"n"}">${o?"Overdue":"No Action Taken"}</span></td></tr>`}).join("")||'<tr><td colspan="6" class="empty">No overdue or untouched records.</td></tr>'}
function render(){persist();nbDraw();const base=HOME?data:data.filter(PF),c=f=>base.filter(f).length;
dash(base,HOME);
const CS=[0,1,2,3];
const CMS=[...CM,...[...new Set(data.flatMap(r=>cms(r)))].filter(m=>!CM.includes(m))];
if(HOME){
$("cc").innerHTML=CMS.map(m=>{const l=data.filter(r=>cms(r).includes(m));return `<tr class="clk" title="Show agenda under this committee" onclick='openCm(${jq(m)})'><td>${esc(m)}</td>${CS.map(s=>{const n=l.filter(r=>GOF[r.status]&&GOF[r.status].g==s).length;return `<td class="${n?"":"z"}">${n}</td>`}).join("")}</tr>`}).join("");
const TYX=[...new Set(data.map(r=>r.type).filter(t=>t&&!TY.includes(t)))];
const tyRow=t=>{const l=data.filter(r=>r.type==t);return `<tr><td>${esc(t)}</td><td><b>${l.length}</b></td>${CS.map(s=>{const n=l.filter(r=>GOF[r.status]&&GOF[r.status].g==s).length;return `<td class="${n?"":"z"}">${n}</td>`}).join("")}</tr>`};
$("tyb").innerHTML=TYG.map((g,i)=>`<tr class="gh"><td colspan="6">${[0,2,4,5,8].includes(i)?"Indorsement – ":""}${esc(g[0].replace(/^\d+\.\s*/,""))}</td></tr>`+g[1].map(tyRow).join("")).join("")+(TYX.length?`<tr class="gh"><td colspan="6">Other / previous types</td></tr>`+TYX.map(tyRow).join(""):"");
dashx();return}
const dS=data.filter(PF),dd=dS.filter(r=>!F.cm||cms(r).includes(F.cm)),cd=f=>dd.filter(f).length;
const od=s=>cd(r=>r.status==s&&al(r)==AL.od);
const chip=s=>{const n=cd(r=>r.status==s),o=od(s);return `<button type="button" class="pl ${F.st==s?"on":""}" aria-pressed="${F.st==s}" onclick='setF("st",${jq(s)})'><span>${esc(s)}</span><b>${n}</b>${o?`<em title="${o} overdue">\u2691 ${o}</em>`:""}</button>`};
const gcnt=g=>cd(r=>GOF[r.status]&&GOF[r.status].g==g),god=g=>cd(r=>GOF[r.status]&&GOF[r.status].g==g&&al(r)==AL.od);
const gchip=g=>{const n=gcnt(g),o=god(g);return `<button type="button" class="pl ${F.g===g?"on":""}" aria-pressed="${F.g===g}" onclick="setG(${g})"><span>${esc(GN[g].replace(/^\d+\.\s*/,""))}</span><b>${n}</b>${o?`<em title="${o} overdue">\u2691 ${o}</em>`:""}</button>`};
$("cs").innerHTML=`<div class="gr"><h3>Stage</h3><div class="gc">${[0,1,2,3].map(gchip).join("")}</div></div>`+(F.g!==""?`<div class="gr"><h3>${esc(GN[F.g])}</h3><div class="gc">${ST.filter(s=>GOF[s].g==F.g&&cd(r=>r.status==s)>0).map(chip).join("")||'<span class="hl">No records in this stage.</span>'}</div></div>`:"");
$("fcm").innerHTML='<option value="">All committees</option>'+CMS.map(m=>`<option ${m==F.cm?"selected":""}>${esc(m)}</option>`).join("");
$("fod").checked=F.od;$("tbw").hidden=VW=="docket";$("dk").hidden=VW!="docket";$("vd").classList.toggle("on",VW=="docket");$("vt").classList.toggle("on",VW!="docket");
const q=($("q")||{value:""}).value.toLowerCase();
const rows=dS.filter(r=>(F.g===""||(GOF[r.status]&&GOF[r.status].g===F.g))&&(!F.st||r.status==F.st)&&(!F.cm||cms(r).includes(F.cm))&&(!F.od||al(r)==AL.od)&&(!q||((r.no||"")+" "+(r.title||"")+" "+(r.author||"")+" "+(r.type||"")+" "+(r.status||"")+" "+cms(r).join(" ")+" "+(r.remarks||"")).toLowerCase().includes(q)))
.sort((x,y)=>{const a=val(x,sort.k),b=val(y,sort.k);return (a>b?1:a<b?-1:0)*sort.d});
curRows=rows;for(const id of [...sel])if(!data.some(d=>d.id==id))sel.delete(id);
$("bd").hidden=!sel.size;$("bd").textContent="Delete selected ("+sel.size+")";$("sa").checked=!!rows.length&&rows.every(r=>sel.has(r.id));
$("chips").innerHTML=(F.g!==""?`<span class="chip" onclick="setG(${F.g})">${esc(GN[F.g].replace(/^\d+\.\s*/,""))} ✕</span>`:"")+(F.st?`<span class="chip" onclick="setF('st','')">${esc(F.st)} ✕</span>`:"")+(F.cm?`<span class="chip" onclick="setCm('')">${esc(F.cm)} ✕</span>`:"");
$("cnt").textContent=rows.length+" of "+dS.length+" shown";
$("tb").innerHTML=rows.length?rows.map(r=>{const X=alx(r),a=X.a,cl=alCls(a),tip=X.why.length?X.why.join(" "):a;
return `<tr><td style="white-space:nowrap"><div style="display:flex;align-items:center;gap:2px"><input type="checkbox" ${sel.has(r.id)?"checked":""} onchange="selOne(${r.id},this.checked)"><button onclick="openForm(${r.id})">Edit</button><button class="d" onclick="del(${r.id})">Delete</button></div></td><td class="t">${refH(r)}${esc(r.title)}${r.remarks?`<br><small>${esc(r.remarks)}</small>`:""}</td><td>${esc(r.type)}</td><td>${esc(r.author)||"–"}</td><td>${cms(r).map(m=>`<div>${esc(m)}</div>`).join("")||"–"}</td>
<td><select onchange="setStatus(${r.id},this.value)">${stOpts(r)}</select></td>
<td style="white-space:nowrap">${fmtDate(r.filed)||"–"}</td><td>${(r.sessions||[]).map(d=>`<div style="white-space:nowrap">${esc(fmtDate(d))}</div>`).join("")||"–"}</td><td style="white-space:nowrap">${esc(fmtDate(r.mayor))||"–"}</td><td>${rep(r)}</td><td>${dp(r)??"–"}</td><td>${dls(r)??"–"}</td><td>${dpa(r)??"–"}</td><td>${alH(X,a,cl,tip)}</td>
</tr>`}).join(""):`<tr><td colspan="14" class="empty">No measures found.</td></tr>`;
$("dk").innerHTML=rows.length?rows.map(r=>{const X=alx(r),a=X.a,cl=alCls(a),tip=X.why.length?X.why.join(" "):a,ss=(r.sessions||[]).map(fmtDate).join(", ");
return `<article class="dk ${cl?"k"+cl:""}"><input type="checkbox" aria-label="Select" ${sel.has(r.id)?"checked":""} onchange="selOne(${r.id},this.checked)"><div class="dm"><h3>${refH(r)}${esc(r.title)}</h3>${dmCols([[["Received",esc(fmtDate(r.filed))],["From",esc(r.author)],["Committee",cms(r).map(x=>esc(x)).join("; ")],["Meetings",esc(ss)],["Committee Reports",repI(r)]],[["Approved",esc(fmtDate(r.mayor))],["Type",esc(r.type)],["Remarks",esc(r.remarks)]]])}</div><div class="ds"><select aria-label="Status" onchange="setStatus(${r.id},this.value)">${stOpts(r)}</select>${brh("In pipeline",dp(r),dls(r)===null||isPost(r))}${isPost(r)?brh("Since approval",dpa(r)):brh("Since meeting",dls(r))}${alH(X,a,cl,tip)}<div class="ac"><button onclick="openForm(${r.id})">Edit</button><button class="d" onclick="del(${r.id})">Delete</button></div></div></article>`}).join(""):`<p class="empty">No agenda items match these filters.</p>`}
// Docket details in two columns: label in muted text, value in bold, "–" when empty. Values arrive already escaped.
function dmCols(cols){return `<div class="dmg">${cols.map(c=>`<div>${c.map(([k,v])=>`<p><span class="lb">${k}:</span> <b>${v||"–"}</b></p>`).join("")}</div>`).join("")}</div>`}
function refH(r){if(!r.no)return"";const u=r.fileLink&&/^https?:\/\//i.test(r.fileLink)?r.fileLink:"";return u?`<b><a class="refl" href="${esc(u)}" target="_blank" rel="noopener" title="Open file"><u>${esc(r.no)}</u></a></b>: `:`<b><u>${esc(r.no)}</u></b>: `}
function stOpts(r){const cur=r.status,t=r.type;let h=cur&&!GOF[cur]?`<option value="${esc(cur)}" selected>${esc(cur)}</option>`:"";
TREE.forEach((tr,g)=>{const o=ST.filter(s=>GOF[s].g==g&&(s==cur||canUse(s,t)));if(o.length)h+=`<optgroup label="${esc(GN[g])}">${o.map(s=>`<option value="${esc(s)}"${s==cur?" selected":""}>${"\u00A0\u00A0".repeat(GOF[s].d)}${GOF[s].d?"\u203A ":""}${esc(s)}</option>`).join("")}</optgroup>`});return h}
function setStatus(id,s){const r=data.find(x=>x.id==id);if(!r)return;const was=r.status;r.status=s;r.stageDate=today();
if(APPR.includes(s)){if(!r.mayor)r.mayor=today()}else if(APPR.includes(was))r.mayor="";
audit("Status Changed",r.no||"",r.title+" → "+s);render();sync(r).then(ok=>{if(!ok)load()})}
function selOne(id,on){on?sel.add(id):sel.delete(id);render()}
function selAll(on){curRows.forEach(r=>on?sel.add(r.id):sel.delete(r.id));render()}
// Warn when records about to be deleted are still referenced by Sessions & Agenda items or Resolutions/Ordinances.
// source_document_id has no foreign key, so without this the links silently show as blank afterwards.
// Fails quietly (no warning) when offline or when a table has not been created yet.
async function linkWarn(ids){if(!col||!SB||!ids.length)return"";
const n=async t=>{try{const{count,error}=await SB.from(t).select("*",{count:"exact",head:true}).in("source_document_id",ids);return error?0:count||0}catch(e){return 0}};
const[a,i]=await Promise.all([n("sb_session_agenda_items"),n("sb_issuances")]),p=[];
if(a)p.push(a+" session agenda item"+(a>1?"s":""));if(i)p.push(i+" resolution/ordinance record"+(i>1?"s":""));
return p.length?"\n\nWarning: linked to "+p.join(" and ")+". Those links will show as blank after deleting.":""}
async function delSel(){const n=sel.size;if(!n)return;const ids=[...sel];if(!await ask("Delete "+n+" selected agenda item"+(n>1?"s":"")+"? This cannot be undone."+await linkWarn(ids)))return;
const rs=data.filter(x=>sel.has(x.id));rs.forEach(r=>audit("Deleted",r.no||"",r.title));data=data.filter(x=>!sel.has(x.id));sel.clear();const ch=renum();render();toast("Deleted"+(ch.length?" · "+ch.length+" reference no. renumbered":""));if(!col)return;
SB.from("measures").delete().in("id",ids).select().then(async({data:d,error})=>{
if(error||!d||!d.length){werr(error||{message:"Delete was not permitted."});load();return}
if(d.length<ids.length)load();else for(const x of ch)await sync(x);
const gone=new Set(d.map(x=>x.id));
for(const r of rs)if(gone.has(r.id)){if(r.reportFile)await SB.storage.from("reports").remove([r.reportFile.id]);await wipeFiles(r.id)}})}
async function del(id){if(!await ask("Delete this agenda item? This cannot be undone."+await linkWarn([id])))return;const r=data.find(x=>x.id==id);if(!r)return;audit("Deleted",r.no||"",r.title);
data=data.filter(x=>x.id!=id);const ch=renum();render();toast("Deleted"+(ch.length?" · "+ch.length+" reference no. renumbered":""));if(!col)return;
SB.from("measures").delete().eq("id",id).select().then(async({data:d,error})=>{
if(error||!d||!d.length){werr(error||{message:"Delete was not permitted."});load();return}
for(const x of ch)await sync(x);
if(r.reportFile)await SB.storage.from("reports").remove([r.reportFile.id]);
await wipeFiles(id)})}
const M={ft:"title",fy:"type",fa:"author",fst:"status",fd:"filed",ftr:"timeReceived",ffl:"fileLink",fm:"mayor",fk:"remarks"};
const CLS=[["Indorsement",[0,8,2,4,5]],["Communication",[1]],["Barangay Documents",[3]],["Others",[6,7]]];
const CATN=["Legislative Documents","Communications","Budget Documents","Barangay Documents","Legal Documents","Reports and Plans","Case Documents","Other Documents","Administrative Documents"];
const OTHV="Other: Specify",OTHL="Other (Specify)";
const clsOfType=t=>{if(/^Other:/.test(t||""))return"Others";const i=TYG.findIndex(g=>g[1].includes(t));const c=CLS.find(x=>x[1].includes(i));return c?c[0]:"Indorsement"};
const curCls=()=>{const c=document.querySelector('input[name=dc]:checked');return c?c.value:"Indorsement"};
// ---- Document type picker: search box + arrow. Level 1 = categories of the chosen classification, level 2 = the types inside one category.
// #fy (hidden) holds the saved type. Classification and category are worked out from the type, so the saved data format is unchanged.
let TDQ=false,TDX=null;
const tdShow=v=>v==OTHV?OTHL:v,tdVal=t=>t==OTHL?OTHV:t;
function tdCats(){const c=curCls(),a=CLS.find(x=>x[0]==c)[1].map(i=>({n:CATN[i],t:TYG[i][1].slice()}));if(c=="Others")a[a.length-1].t.push(OTHL);return a}
function tdDraw(){const p=$("tdp"),cur=$("fy").value,cats=tdCats(),q=TDQ?$("fys").value.trim().toLowerCase():"";
const opt=(t,n)=>{const v=tdVal(t);return `<button type="button" class="tdo${v==cur?" sel":""}" aria-pressed="${v==cur}" data-v="${esc(v)}" onclick="tdPick(this.dataset.v)">${esc(t)}${n?`<small>${esc(n)}</small>`:""}</button>`};
if(q){const r=[];cats.forEach(c=>c.t.forEach(t=>{if(t.toLowerCase().includes(q))r.push(opt(t,c.n))}));p.innerHTML=r.join("")||'<div class="tdn">No matching document type</div>'}
else p.innerHTML=cats.map((c,i)=>{const on=TDX==c.n;return `<div class="tdc"><button type="button" class="tdh${on?" on":""}" aria-expanded="${on}" onclick="tdCat(${i})"><span>${esc(c.n)}</span><i aria-hidden="true"></i></button>${on?`<div class="tdl">${c.t.map(t=>opt(t)).join("")}</div>`:""}</div>`}).join("")}
function tdOpen(){$("tdp").hidden=false;$("tdb").setAttribute("aria-expanded","true")}
function tdClose(){$("tdp").hidden=true;$("tdb").setAttribute("aria-expanded","false");TDQ=false;TDX=null;$("fys").value=tdShow($("fy").value)}
function tdToggle(){if($("tdp").hidden){TDQ=false;TDX=null;$("fys").value=tdShow($("fy").value);tdDraw();tdOpen()}else tdClose()}
function tdType(){TDQ=true;tdDraw();tdOpen()}
function tdCat(i){const n=tdCats()[i].n;TDX=TDX==n?null:n;tdDraw()}
function tdPick(v){$("fy").value=v;tdClose();oth();pr();if(v==OTHV)$("fo").focus()}
function tdKey(e){if(e.key=="Enter"){e.preventDefault();const o=TDQ&&!$("tdp").hidden&&$("tdp").querySelector(".tdo");if(o)o.click()}else if(e.key=="ArrowDown"&&$("tdp").hidden){e.preventDefault();tdToggle()}}
function tdLoad(t){$("fy").value=t||"";$("fo").value="";tdClose();oth()}
// Classification changed: clear the chosen type, the search box, any open dropdown and expanded category.
function fillTypes(){tdLoad("");pr()}
addEventListener("pointerdown",e=>{if(!$("tdp").hidden&&!e.target.closest(".tdw"))tdClose()});
function pr(){const f=$("fd").value,c=curCls(),ed=editId&&data.find(x=>x.id==editId);
if(ed&&ed.no&&!AUTO.test(ed.no)){$("fref").textContent=ed.no+" (manual)";return}
if(!(c=="Indorsement"||c=="Others")||!/^\d{4}-\d{2}-\d{2}$/.test(f||"")){$("fref").textContent="Not applicable";return}
const k=MON[+f.slice(5,7)-1]+" "+f.slice(0,4),key=f+($("ftr").value||"00:00");
const n=data.filter(r=>isInd(r)&&r.id!=editId&&(!r.no||AUTO.test(r.no))&&/^\d{4}-\d{2}-\d{2}$/.test(r.filed||"")&&r.filed.slice(0,7)==f.slice(0,7)&&(r.filed+(r.timeReceived||"00:00"))<=key).length+1;
$("fref").textContent=k+"-"+String(n).padStart(3,"0")+" (provisional)"}
function openForm(id){editId=id||null;const r=id?data.find(x=>x.id==id):{filed:today(),type:PAGE=="barangay"?BT[0]:PAGE=="correspondence"?CT[0]:TY[0],status:ST[0],committee:CM[0]};if(id&&!r)return;
$("cls").innerHTML=CLS.map(c=>`<label><input type="radio" name="dc" value="${c[0]}"${c[0]==clsOfType(r.type)?" checked":""} onchange="fillTypes()"><span>${c[0]}</span></label>`).join("");$("fte").hidden=true;$("mt").textContent=id?"Edit agenda":"Add agenda";for(const k in M)$(k).value=r[M[k]]||"";tdLoad(id?r.type:"");sess=(r.sessions||[]).slice();drawSess();coms=cms(r).length?cms(r).slice():[CM[0]];drawCom();reps=repList(r).map(x=>({no:x.no,link:x.link}));if(!reps.length)reps=[{no:"",link:""}];drawRep();$("fd").oninput=$("ftr").oninput=pr;pr();$("fup").hidden=!AS;$("ff").value="";$("fcur").textContent=r.reportFile?"Current file: "+r.reportFile.name:"";$("dr").classList.add("on");$("drb").classList.add("on");$("dr").querySelector(".mb").scrollTop=0;drawStb();$("stp").hidden=true;$("stb").setAttribute("aria-expanded","false")}
function oth(){$("fo").hidden=$("fy").value!="Other: Specify";if(!$("stp").hidden)drawSP()}
function closeForm(){$("dr").classList.remove("on");$("drb").classList.remove("on")}
addEventListener("keydown",e=>{if(e.key!=="Escape"||!$("dr").classList.contains("on"))return;if(!$("tdp").hidden){tdClose();return}if(!$("stp").hidden){$("stp").hidden=true;$("stb").setAttribute("aria-expanded","false")}else closeForm()});
// ---- Status picker: stage > status > sub-flow columns. Click selects; the arrow (or hover on desktop) opens a sub-flow.
let SPATH=[];
const stLabel=s=>{if(!s)return"Select a status";const o=GOF[s];return o?GN[o.g].replace(/^\d+\.\s*/,"")+" › "+[...o.path,s].join(" › "):s};
function drawStb(){const v=$("fst").value;$("stb").textContent=stLabel(v);$("stb").classList.toggle("ph",!v)}
function togSP(){const p=$("stp");if(p.hidden){const o=GOF[$("fst").value];SPATH=o?[o.g,...o.path]:[];drawSP();posSP();p.hidden=false;p.scrollIntoView({block:"nearest"})}else p.hidden=true;$("stb").setAttribute("aria-expanded",String(!p.hidden))}
function posSP(){const b=$("stb"),mb=b.closest(".mb");$("stp").style.top=(b.getBoundingClientRect().bottom-mb.getBoundingClientRect().top+mb.scrollTop+6)+"px"}
addEventListener("mousedown",e=>{const p=$("stp");if(p&&!p.hidden&&!p.contains(e.target)&&!$("stb").contains(e.target)){p.hidden=true;$("stb").setAttribute("aria-expanded","false")}});
function drawSP(){const cur=$("fst").value,type=$("fy").value;
const row=s=>{const ok=canUse(s,type)||s==cur,k=!!KIDS[s];return `<div class="spr${s==cur?" sel":""}${SPATH.includes(s)?" on":""}"><button type="button" class="spn" ${ok?"":'disabled title="Not available for this document type"'} onclick='pickS(${jq(s)})' onmouseenter='hovS(${jq(s)})'>${esc(s)}</button>${k?`<button type="button" class="spk" aria-label="Show ${esc(s)} sub-steps" onclick='openK(${jq(s)})'>›</button>`:""}</div>`};
const col=(h,b)=>`<div class="spc"><div class="sph">${esc(h)}</div>${b}</div>`;
let h=col("Stage",GN.map((n,g)=>`<div class="spr${SPATH[0]===g?" on":""}"><button type="button" class="spn" onclick="selG(${g})" onmouseenter="selG(${g})">${esc(n)}</button><span class="spk">›</span></div>`).join(""));
if(SPATH[0]!==undefined){h+=col(GN[SPATH[0]],TREE[SPATH[0]][1].map(x=>row(typeof x=="string"?x:x.s)).join(""));
for(let i=1;i<SPATH.length;i++)if(KIDS[SPATH[i]])h+=col(KIDS[SPATH[i]].h,KIDS[SPATH[i]].items.map(row).join(""))}
$("stp").innerHTML=h}
function selG(g){if(SPATH.length==1&&SPATH[0]===g)return;SPATH=[g];drawSP()}
function setPath(s,open){const o=GOF[s],p=[o.g,...o.path];if(open&&KIDS[s])p.push(s);if(p.join("|")===SPATH.join("|"))return;SPATH=p;drawSP()}
function hovS(s){if(matchMedia("(hover:hover)").matches)setPath(s,true)}
function openK(s){setPath(s,true)}
function pickS(s){$("fst").value=s;if(APPR.includes(s)&&!$("fm").value)$("fm").value=today();$("stp").hidden=true;$("stb").setAttribute("aria-expanded","false");drawStb()}
let saving=false;
async function save(){if(saving)return;if(!$("ft").value.trim()){$("fte").hidden=false;$("ft").focus();return}
if(!$("fy").value.trim()){alert("Choose a document type.");$("fys").focus();return}
if($("fy").value=="Other: Specify"&&!$("fo").value.trim()){alert("Specify the other document type.");$("fo").focus();return}
if(!$("fst").value){alert("Choose a status.");return}
if(!canUse($("fst").value,$("fy").value)){alert("\u201c"+$("fst").value+"\u201d is not available for this document type.");return}
saving=true;try{
const isNew=!editId,r=isNew?{id:Date.now(),stageDate:today()}:data.find(x=>x.id==editId);
if(!r){alert("This item no longer exists.");closeForm();return}
const old=r.status,prev=r.reportFile;let up=null;
for(const k in M)r[M[k]]=$(k).value.trim();if(r.type=="Other: Specify")r.type="Other: "+$("fo").value.trim();
r.sessions=sess.filter(Boolean).sort();r.committees=[...new Set(coms)];r.committee=r.committees.join("; ");delete r.target;
r.reports=reps.map(x=>({no:(x.no||"").trim(),link:(x.link||"").trim()})).filter(x=>x.no||x.link);r.report=r.reports.length?r.reports[0].no:"";r.reportLink=r.reports.length?r.reports[0].link:"";
const fl=$("ff").files[0];
if(fl&&AS){try{const u=await AS.upload(fl,r.id);up={id:u.id,name:fl.name};r.reportFile=up}catch(e){alert("File upload failed: "+((e&&e.message)||"not permitted"))}}
if(old!==r.status)r.stageDate=today();
if(isNew)data.unshift(r);
const ch=renum();const ok=await sync(r);if(ok)for(const x of ch)if(x!==r)await sync(x);audit(isNew?"Created":"Updated",r.no||"",r.title);closeForm();render();if(ok)toast("Saved");
if(ok){if(up&&prev&&prev.id!==up.id&&SB)SB.storage.from("reports").remove([prev.id])}
else{if(up&&SB)SB.storage.from("reports").remove([up.id]);load()}
}finally{saving=false}}
function drawCom(){$("cl").innerHTML=coms.map((c,i)=>`<div class="crow"><select aria-label="Committee ${i+1}" onchange="coms[${i}]=this.value">${(CM.includes(c)?CM:[c,...CM]).map(m=>`<option ${m==c?"selected":""}>${esc(m)}</option>`).join("")}</select>${coms.length>1?`<button type="button" class="ghost ix" onclick="coms.splice(${i},1);drawCom()" aria-label="Remove committee ${i+1}" title="Remove">\u2715</button>`:""}</div>`).join("")}
function addCom(){const n=CM.find(m=>!coms.includes(m));if(n){coms.push(n);drawCom()}}
function repList(r){return r.reports&&r.reports.length?r.reports:(r.report||r.reportLink?[{no:r.report||"",link:r.reportLink||""}]:[])}
function repLine(x,w){const u=x.link&&/^https?:\/\//i.test(x.link)?x.link:"";if(!u)return x.no?esc(x.no):"";return `<a href="${esc(u)}" target="_blank" rel="noopener" title="Open committee report">${x.no?esc(x.no):(w?"link":"Link")}</a>`}
function rep(r){const a=repList(r).map(x=>repLine(x)).filter(Boolean);return a.join("<br>")||"–"}
function repI(r){const a=repList(r).map(x=>repLine(x,1)).filter(Boolean);return a.join(", ")}
function drawRep(){$("rl").innerHTML=reps.map((x,i)=>`<div class="rrow"><div class="two2"><div class="fld"><label for="rn${i}">Committee Report No.</label><input id="rn${i}" value="${esc(x.no)}" placeholder="CR-2026-04" oninput="reps[${i}].no=this.value"></div><div class="fld"><label for="rk${i}">Committee Report Link</label><input id="rk${i}" type="url" value="${esc(x.link)}" placeholder="Paste file link" oninput="reps[${i}].link=this.value"></div></div>${reps.length>1?`<button type="button" class="ghost sm rm" onclick="reps.splice(${i},1);drawRep()" aria-label="Remove committee report ${i+1}">Remove report ${i+1}</button>`:""}</div>`).join("")}
function addRep(){reps.push({no:"",link:""});drawRep()}
function drawSess(){$("ss").innerHTML=sess.map((d,i)=>`<div class="crow"><input type="date" aria-label="Meeting date ${i+1}" value="${esc(d)}" onchange="sess[${i}]=this.value"><button type="button" class="ghost ix" onclick="sess.splice(${i},1);drawSess()" aria-label="Remove meeting date ${i+1}" title="Remove">\u2715</button></div>`).join("")||`<div class="einfo">${ic("info")}<span>No meeting dates added yet.</span></div>`}
function addSess(){sess.push(today());drawSess()}
function werr(e){toast("Could not save: "+((e&&e.message)||"you do not have permission to edit."),1)}
const CFG=typeof SB_CONFIG!=="undefined"?SB_CONFIG:null;
const SB=CFG&&CFG.url&&CFG.key&&!/YOUR-/.test(CFG.url+CFG.key)&&typeof supabase!=="undefined"?supabase.createClient(CFG.url,CFG.key):null;
// Audit Trail entry (fire-and-forget; never blocks saving).
const audit=(a,ref,d)=>{if(!SB||!col)return;(async()=>{try{const{data:{session}}=await SB.auth.getSession();await SB.from("sb_audit_log").insert({user_email:session&&session.user?session.user.email:"",action:a,record_ref:ref||"",details:d||""})}catch(e){}})()};
// Indorsement reference numbers: MONTH YEAR-001, ordered by date + time received. Only blank or already-automatic numbers are touched; other numbers are left as entered.
const AUTO=/^[A-Z]{3} \d{4}-\d{3}$/,MON=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
function renum(){const n={},ch=[];data.filter(r=>isInd(r)&&/^\d{4}-\d{2}-\d{2}$/.test(r.filed||"")&&(!r.no||AUTO.test(r.no))).sort((a,b)=>(a.filed+(a.timeReceived||"00:00")).localeCompare(b.filed+(b.timeReceived||"00:00"))||a.id-b.id).forEach(r=>{const k=MON[+r.filed.slice(5,7)-1]+" "+r.filed.slice(0,4);n[k]=(n[k]||0)+1;const v=k+"-"+String(n[k]).padStart(3,"0");if(r.no!==v){r.no=v;ch.push(r)}});return ch}
let ISS=null;async function loadIss(){try{const{data:d,error}=await SB.from("sb_issuances").select("kind,release_status,sp_review_status");ISS=error?null:d}catch(e){}render()}
const toRow=r=>({id:r.id,no:r.no||"",title:r.title,type:r.type||"",author:r.author||"",status:r.status,committee:r.committee||"",filed:r.filed||null,stage_date:r.stageDate||null,mayor:r.mayor||null,report:r.report||null,report_link:r.reportLink||null,reports:r.reports||[],file_link:r.fileLink||null,time_received:r.timeReceived||null,report_file:r.reportFile||null,remarks:r.remarks||null,sessions:r.sessions||[],updated_at:new Date().toISOString()});
const fromRow=x=>norm({id:x.id,no:x.no,title:x.title,type:x.type,author:x.author,status:x.status,committee:x.committee,filed:x.filed||"",stageDate:x.stage_date||"",mayor:x.mayor||"",report:x.report||"",reportLink:x.report_link||"",reports:x.reports||[],fileLink:x.file_link||"",timeReceived:(x.time_received||"").slice(0,5),reportFile:x.report_file,remarks:x.remarks||"",sessions:x.sessions||[]});
function sync(r){if(!col)return Promise.resolve(true);return SB.from("measures").upsert(toRow(r)).then(({error})=>{if(error){werr(error);return false}return true})}
async function load(){const{data:d,error}=await SB.from("measures").select("*");if(error){werr(error);return}data=d.map(fromRow);render()}
async function openFile(p){const{data:d,error}=await SB.storage.from("reports").createSignedUrl(p,300);if(error)return werr(error);window.open(d.signedUrl,"_blank","noopener")}
async function wipeFiles(id){const{data:l}=await SB.storage.from("reports").list(String(id));if(l&&l.length)await SB.storage.from("reports").remove(l.map(f=>id+"/"+f.name))}
function showLogin(){$("lg").classList.add("on")}
async function login(){const{error}=await SB.auth.signInWithPassword({email:$("le").value.trim(),password:$("lp").value});if(error){alert(error.message);return}$("lg").classList.remove("on");boot()}
async function boot(){col=true;local=false;document.body.classList.remove("lock");$("so").hidden=false;
AS={upload:async(f,id)=>{const p=id+"/"+Date.now()+"_"+f.name.replace(/[^\w.\-]/g,"_");const{error}=await SB.storage.from("reports").upload(p,f);if(error)throw error;return{id:p}}};
await load();deepLink();if(HOME)loadIss();
try{const l=JSON.parse(localStorage.getItem("sbtracker")||"[]");if(l.length&&!data.length&&confirm("Import "+l.length+" entries saved in this browser to the cloud?")){const{error}=await SB.from("measures").upsert(l.map(x=>toRow(norm({...x,reportFile:null}))));if(error)werr(error);else await load()}}catch(e){}
if(!boot.sub){boot.sub=1;SB.channel("measures-live").on("postgres_changes",{event:"*",schema:"public",table:"measures"},load).subscribe()}}
addEventListener("keydown",e=>{if(e.key==="Escape"){closeForm();closeTP()}});
if(SB)document.body.classList.add("lock");
render();if(!SB)deepLink();
// Re-evaluate Days in Pipeline and alerts when the calendar day rolls over (midnight, or tab wakes up on a new day).
let lastDay=today();const dayCheck=()=>{if(today()!==lastDay){lastDay=today();render()}};
setInterval(dayCheck,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)dayCheck()});addEventListener("focus",dayCheck);
if(!SB)alert("Cloud sync is not set up, so this runs in local-only mode. Edit config.js and add your Supabase project URL and anon key.");
else{SB.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT"&&col)location.reload()});
SB.auth.getSession().then(({data:{session}})=>session?boot():showLogin()).catch(showLogin)}
