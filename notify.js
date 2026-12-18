// Top-bar search across all registers and the notification bell (Overdue / Due soon), on every page.
// Pages with app.js hand over their records with SBN.use(); every other page loads the records itself once signed in.
(function(){
const R=window.SBR,$=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const RGN={legislative:"Legislative Documents",correspondence:"Correspondence",barangay:"Barangay Documents"};
let rows=[],get=()=>rows,host=false,loaded=false;
// Default for pages without the register form: open the record on its own register page.
let open=id=>{const r=get().find(x=>x.id==id);if(r)location.href=R.regOf(r)+".html?open="+id};
function goRec(id){["gsr","nbp"].forEach(k=>{const e=$(k);if(e)e.hidden=true});open(id)}
// On a register page the typed words also filter that page's list: here = records the list can show, typed = redraw the list.
let here=null,typed=null;
function gs(){const i=$("gq"),p=$("gsr");if(!i||!p)return;const q=i.value.trim().toLowerCase();if(typed)typed();if(!q){p.hidden=true;return}
if(!host&&!loaded){p.innerHTML='<p class="gsn">Loading records…</p>';p.hidden=false;return}
// The list below already shows this register's matches, so the dropdown lists only the other registers.
const m=get().filter(r=>!here||!here(r)).filter(r=>((r.no||"")+" "+(r.title||"")+" "+(r.author||"")+" "+(r.type||"")+" "+(r.status||"")+" "+R.cms(r).join(" ")).toLowerCase().includes(q));
if(here&&!m.length){p.hidden=true;return}
p.innerHTML=(here?'<p class="gsh">In other registers</p>':"")+(m.length?m.slice(0,8).map(r=>`<button type="button" class="gso" onclick="goRec(${r.id})"><span><b>${esc(r.no||"–")}</b> ${esc(r.title)}</span><small>${RGN[R.regOf(r)]} · ${esc(r.status)}</small></button>`).join("")+(m.length>8?`<p class="gsn">${m.length-8} more – refine the search.</p>`:""):'<p class="gsn">No matching records.</p>');p.hidden=false}
// "Read" is remembered per record and alert in this browser, so a record that turns from Due soon to Overdue shows again.
const key=r=>r.id+":"+(R.al(r)==R.AL.od?"o":"t");
const seenSet=()=>{try{return new Set(JSON.parse(localStorage.getItem("sbseen")||"[]"))}catch(e){return new Set()}};
// Newest received first (then newest record), so the latest alerts sit at the top.
const list=()=>get().filter(r=>R.al(r)==R.AL.od||R.due(r)).sort((x,y)=>(y.filed||"").localeCompare(x.filed||"")||y.id-x.id);
function draw(){const w=$("nbw");if(!w)return;const L=list(),seen=seenSet(),u=L.filter(r=>!seen.has(key(r))).length;
w.hidden=false;$("nbc").textContent=u>99?"99+":u;$("nbc").hidden=!u;$("nb").setAttribute("aria-label",u?"Notifications, "+u+" unread":"Notifications");
$("nbp").innerHTML=`<div class="nbh"><b>Notifications</b>${u?'<button type="button" onclick="nbRead()">Mark all read</button>':""}</div>`+(L.slice(0,15).map(r=>{const o=R.al(r)==R.AL.od;return `<button type="button" class="nbi${seen.has(key(r))?"":" un"}" onclick="goRec(${r.id})"><i class="${o?"nb-o":"nb-t"}" aria-hidden="true"></i><span><b>${o?"Overdue":"Due soon"}: ${esc(r.no||r.title)}</b><small>${esc(r.title)} · ${R.alw(r)} days</small></span></button>`}).join("")||'<p class="gsn">Nothing needs attention.</p>')}
function nbRead(){try{localStorage.setItem("sbseen",JSON.stringify(list().map(key)))}catch(e){}draw()}
window.gs=gs;window.goRec=goRec;window.nbRead=nbRead;
window.SBN={use(g,o,opt){host=true;get=g;open=o;if(opt){here=opt.here;typed=opt.typed}},get local(){return !!here},draw,search(q){const i=$("gq");if(i){i.value=q;gs();i.focus()}}};
// Pages without app.js: once signed in, load the agenda records with the page's own Supabase client.
addEventListener("load",()=>{const SB=window.SB;if(host||!SB||!SB.auth)return;
const fetchAll=async()=>{if(loaded)return;const{data,error}=await SB.from("measures").select("*");if(error)return;
rows=data.map(R.fromRow);loaded=true;draw();if($("gq")&&$("gq").value.trim())gs()};
SB.auth.getSession().then(({data:{session}})=>{if(session)fetchAll()});
SB.auth.onAuthStateChange((ev,s)=>{if(s&&ev==="SIGNED_IN")fetchAll()})});
})();
