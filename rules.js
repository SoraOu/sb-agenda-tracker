// Record rules shared by every page: status tree, document types, clocks and alerts. No page code here.
// app.js reads these back under the same names; notify.js uses them for the top-bar search and bell on every page.
window.SBR=(()=>{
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
const BT=TYG.find(g=>/^4\./.test(g[0]))[1],isB=r=>BT.includes(r.type),CT=TYG.find(g=>/^2\./.test(g[0]))[1],isC=r=>CT.includes(r.type),isInd=r=>!isB(r)&&!isC(r),regOf=r=>isB(r)?"barangay":isC(r)?"correspondence":"legislative";
// Clock rules. FINAL = no clock. POSTSET = approved and still being processed: the pipeline clock stops at approval and the
// post-approval clock (days since approval) runs until the record reaches a FINAL status.
const FINAL=["Received – No Follow-Up Needed","Withdrawn by Originating Office","Returned to Originating Office","Disapproved","Tabled","Vetoed","Disapproved by SP","Implemented / Released","Completed / Filed","Archived","Repealed","Superseded by New Issuance"];
const APPRFAM=["Approved",...descT("Approved")],APPR=[...APPRFAM,"Adopted","Overridden"];
const POSTSET=[...APPR,"For Publication / Posting","For Compliance","Compliance Submitted"].filter(s=>!FINAL.includes(s));
// Approvals dated before this day count as complete (no post-approval clock), so old Approved records do not all turn overdue at once.
const POST_FROM="2026-11-29";
const LEG={"Received. No Follow-Up Needed":"Received – No Follow-Up Needed","1st Read (Session)":"1st Reading (Session)","2nd Read (Session)":"2nd Reading / Deliberated","2nd Read / Deliberated":"2nd Reading / Deliberated","Deliberated":"2nd Reading / Deliberated","Pending / For Revision":"Pending","Revised":"For Revision","Pending Approval":"For Approval","Implemented":"Implemented / Released","Released":"Implemented / Released","Table Out":"Tabled","Deferred / Tabled / Suspended":"Deferred","Filed / First Reading":"Received","Referred to Committee":"Pending","Under Committee Review":"Pending","Committee Report Ready":"For Approval","Second Reading / Debate":"2nd Reading / Deliberated","Third & Final Reading":"2nd Reading / Deliberated","Transmitted to Mayor":"For Approval","Approved / Enacted":"Approved","Vetoed / Deferred":"Deferred"};
const norm=r=>{if(LEG[r.status])r.status=LEG[r.status];return r};
const cms=r=>r.committees&&r.committees.length?r.committees:(r.committee?String(r.committee).split(/\s*;\s*/).filter(Boolean):[]);
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>iso(new Date());
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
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
// Due soon: still "Approaching Deadline", but the counter that drives the alert reaches 31 (Overdue) within the next 7 days.
const alw=r=>isPost(r)?dpa(r):Math.max(dp(r)??0,dls(r)??0);
const due=r=>al(r)==AL.warn&&alw(r)>=24;
const fromRow=x=>norm({id:x.id,no:x.no,title:x.title,type:x.type,author:x.author,status:x.status,committee:x.committee,filed:x.filed||"",stageDate:x.stage_date||"",mayor:x.mayor||"",report:x.report||"",reportLink:x.report_link||"",reports:x.reports||[],fileLink:x.file_link||"",timeReceived:(x.time_received||"").slice(0,5),reportFile:x.report_file,remarks:x.remarks||"",sessions:x.sessions||[]});
return{TREE,ST,GOF,KIDS,descT,CM,TYG,TY,BT,isB,CT,isC,isInd,regOf,FINAL,APPRFAM,APPR,POSTSET,POST_FROM,LEG,norm,cms,iso,today,diff,apd,isFinal,isPost,legDone,dpa,dp,ds,AL,lastSess,dls,lvl,LN,alx,al,alw,due,fromRow}})();
