(function(){
/**
 * SB Mogpog Sessions & Agenda data module.
 * Usage:
 * import { createSessionModule } from "./sessions.js";
 * const sessions = createSessionModule(supabase); // use existing Supabase client
 */
const T = {
  sessions: "sb_sessions",
  sections: "sb_agenda_sections",
  items: "sb_session_agenda_items",
  committees: "sb_agenda_item_committees",
  actions: "sb_agenda_item_actions"
};
const SESSION_STATUSES = ["Draft", "For Approval", "Approved", "Published"];
const SESSION_TYPES = ["Regular", "Special"];
const ACTIONS = ["Discussed", "Referred", "Deferred", "Approved", "Adopted",
  "Disapproved", "Tabled", "Suspended", "Returned for Reconsideration"];

const need = (v, label) => {
  if (v === undefined || v === null || String(v).trim() === "") throw new Error(`${label} is required.`);
};
const clean = v => typeof v === "string" ? v.trim() : v;
const unique = xs => [...new Set((xs || []).map(clean).filter(Boolean))];
async function data(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

function createSessionModule(supabase) {
  if (!supabase) throw new Error("Pass the existing initialized Supabase client.");

  async function createSession(x) {
    need(x?.session_number, "Session number"); need(x?.session_date, "Session date");
    const type = x.session_type || "Regular", status = x.status || "Draft";
    if (!SESSION_TYPES.includes(type)) throw new Error("Invalid session type.");
    if (!SESSION_STATUSES.includes(status)) throw new Error("Invalid session status.");
    return data(supabase.from(T.sessions).insert({
      session_number: clean(x.session_number), session_type: type,
      session_date: x.session_date, start_time: x.start_time || null,
      venue: clean(x.venue || ""), presiding_officer: clean(x.presiding_officer || ""),
      notes: clean(x.notes || ""), status
    }).select().single());
  }

  async function updateSession(id, changes) {
    need(id, "Session ID");
    const allowed = ["session_number","session_type","session_date","start_time","venue","presiding_officer","notes","status"];
    const patch = Object.fromEntries(Object.entries(changes || {}).filter(([k,v]) => allowed.includes(k) && v !== undefined));
    if (patch.status && !SESSION_STATUSES.includes(patch.status)) throw new Error("Invalid session status.");
    if (patch.session_type && !SESSION_TYPES.includes(patch.session_type)) throw new Error("Invalid session type.");
    return data(supabase.from(T.sessions).update(patch).eq("id", id).select().single());
  }

  async function listSessions({fromDate,toDate,status,limit=50}={}) {
    let q = supabase.from(T.sessions).select("*").order("session_date",{ascending:false}).limit(limit);
    if (fromDate) q=q.gte("session_date",fromDate);
    if (toDate) q=q.lte("session_date",toDate);
    if (status) q=q.eq("status",status);
    return data(q);
  }

  async function getSession(id) {
    need(id,"Session ID");
    const session = await data(supabase.from(T.sessions).select("*").eq("id",id).single());
    const sections = await data(supabase.from(T.sections).select("*").eq("session_id",id).order("sort_order"));
    const items = await data(supabase.from(T.items)
      .select("*, committees:sb_agenda_item_committees(*), actions:sb_agenda_item_actions(*)")
      .eq("session_id",id).order("sort_order"));
    return {...session, sections, items};
  }

  async function addSection(sessionId,x) {
    need(sessionId,"Session ID"); need(x?.title,"Section title");
    const last = await data(supabase.from(T.sections).select("sort_order")
      .eq("session_id",sessionId).order("sort_order",{ascending:false}).limit(1));
    return data(supabase.from(T.sections).insert({
      session_id:sessionId, title:clean(x.title), description:clean(x.description || ""),
      sort_order:x.sort_order ?? (last.length ? last[0].sort_order+1 : 1),
      is_active:x.is_active ?? true
    }).select().single());
  }

  async function updateSection(id, changes) {
    need(id,"Section ID");
    const patch = Object.fromEntries(Object.entries(changes || {})
      .filter(([k,v]) => ["title","description","sort_order","is_active"].includes(k) && v !== undefined));
    if (patch.title !== undefined) { need(patch.title,"Section title"); patch.title=clean(patch.title); }
    return data(supabase.from(T.sections).update(patch).eq("id",id).select().single());
  }

  async function deleteSection(id) {
    need(id,"Section ID");
    // Fails safely if items still reference this section (FK restrict).
    return data(supabase.from(T.sections).delete().eq("id",id).select().single());
  }

  async function setItemCommittees(itemId, names) {
    need(itemId,"Agenda item ID");
    const list=unique(names);
    await data(supabase.from(T.committees).delete().eq("agenda_item_id",itemId));
    if (!list.length) return [];
    return data(supabase.from(T.committees).insert(
      list.map(committee_name=>({agenda_item_id:itemId,committee_name}))).select());
  }

  async function addAgendaItem(sessionId,x) {
    need(sessionId,"Session ID"); need(x?.section_id,"Agenda section"); need(x?.title,"Agenda item title");
    const item=await data(supabase.from(T.items).insert({
      session_id:sessionId, section_id:x.section_id,
      source_document_id:x.source_document_id || null, source_register:x.source_register || null,
      title:clean(x.title), description:clean(x.description || ""),
      originating_office:clean(x.originating_office || ""), date_received:x.date_received || null,
      proposed_action:clean(x.proposed_action || ""), remarks:clean(x.remarks || ""),
      item_status:x.item_status || "Listed", sort_order:x.sort_order ?? 1
    }).select().single());
    await setItemCommittees(item.id,x.committees || []);
    return getAgendaItem(item.id);
  }

  async function getAgendaItem(id) {
    return data(supabase.from(T.items)
      .select("*, committees:sb_agenda_item_committees(*), actions:sb_agenda_item_actions(*)")
      .eq("id",id).single());
  }

  async function updateAgendaItem(id, changes) {
    need(id,"Agenda item ID");
    const allowed=["section_id","source_document_id","source_register","title","description",
      "originating_office","date_received","proposed_action","remarks","item_status","sort_order"];
    const patch=Object.fromEntries(Object.entries(changes || {}).filter(([k,v])=>allowed.includes(k)&&v!==undefined));
    if (patch.title !== undefined) { need(patch.title,"Agenda item title"); patch.title=clean(patch.title); }
    const item=await data(supabase.from(T.items).update(patch).eq("id",id).select().single());
    if (changes.committees) await setItemCommittees(id,changes.committees);
    return getAgendaItem(item.id);
  }

  async function removeAgendaItem(id) {
    need(id,"Agenda item ID");
    // Deletes only the agenda entry, never the original register document.
    return data(supabase.from(T.items).delete().eq("id",id).select().single());
  }

  async function reorderSections(sessionId, ids) {
    need(sessionId,"Session ID");
    for (let i=0;i<ids.length;i++) await data(supabase.from(T.sections).update({sort_order:i+1})
      .eq("id",ids[i]).eq("session_id",sessionId));
    return getSession(sessionId);
  }

  async function reorderAgendaItems(sectionId, ids) {
    need(sectionId,"Section ID");
    for (let i=0;i<ids.length;i++) await data(supabase.from(T.items).update({sort_order:i+1})
      .eq("id",ids[i]).eq("section_id",sectionId));
    return data(supabase.from(T.items).select("*").eq("section_id",sectionId).order("sort_order"));
  }

  async function carryOverItem(itemId,targetSessionId,targetSectionId) {
    need(itemId,"Agenda item ID"); need(targetSessionId,"Target session"); need(targetSectionId,"Target section");
    return data(supabase.from(T.items).update({
      session_id:targetSessionId, section_id:targetSectionId, item_status:"Carry-Over"
    }).eq("id",itemId).select().single());
  }

  async function recordSessionAction(itemId, action, details={}) {
    need(itemId,"Agenda item ID"); need(action,"Session action");
    if (!ACTIONS.includes(action)) throw new Error(`Unsupported session action: ${action}`);
    return data(supabase.from(T.actions).insert({
      agenda_item_id:itemId, action,
      action_date:details.action_date || new Date().toISOString().slice(0,10),
      minutes_reference:clean(details.minutes_reference || ""),
      remarks:clean(details.remarks || ""), next_step:clean(details.next_step || "")
    }).select().single());
  }

  async function setSessionStatus(id,status) {
    if (!SESSION_STATUSES.includes(status)) throw new Error("Invalid session status.");
    return updateSession(id,{status});
  }

  return {createSession,updateSession,listSessions,getSession,addSection,updateSection,deleteSection,
    addAgendaItem,getAgendaItem,updateAgendaItem,removeAgendaItem,setItemCommittees,
    reorderSections,reorderAgendaItems,carryOverItem,recordSessionAction,setSessionStatus,
    sessionStatuses:SESSION_STATUSES,sessionTypes:SESSION_TYPES,sessionActions:ACTIONS};
}

window.createSessionModule=createSessionModule;
})();
