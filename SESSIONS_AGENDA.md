# Sessions & Agenda — Website Integration

This package provides a starting point for wiring the Sessions & Agenda page to the existing SB Mogpog website and Supabase project.

## Included
- `sessions.js` — ES module for session CRUD, agenda sections, agenda items, committee routing, reordering, carry-over, and actual session-action history.
- `sessions_schema.sql` — proposed Supabase schema.
- This README — integration steps and workflow rules.

## Important workflow distinctions
- Session/agenda status: `Draft`, `For Approval`, `Approved`, `Published`.
- Proposed action is what the item is expected to undergo (for example, For 2nd Reading or For Committee Referral).
- Actual session action is what happened in the session (Discussed, Referred, Deferred, Approved, Adopted, etc.).
- Approving an agenda does not mean every item on it is approved.
- Removing an agenda item removes only its entry from that session; it must not delete its original Legislative or Barangay Documents register record.
- Carry-over moves the agenda item to another session and keeps the source-document link.
- A signed resolution or municipal ordinance is processed in its own register after the applicable legislative action. Do not convert every approved agenda item automatically into an ordinance.

## 1. Database
Review `sessions_schema.sql` against the existing Supabase schema, then run the approved migration in Supabase SQL Editor.

The tables use an `sb_` prefix to reduce the chance of colliding with existing tables. `source_document_id` is intentionally not yet a foreign key: confirm the real source-register table names and ID types first. If source IDs are not UUIDs, adjust the column type.

RLS is enabled. The included policies (`"staff all"`) let every signed-in user read **and write** all Sessions & Agenda tables; they are not read-only. This matches the rest of the app (see README: every signed-in user can read and edit everything). Replace them with role-based write policies based on the actual Roles module (e.g. administrator, SB Secretary, authorized staff, read-only) before enabling production writes. Never expose the Supabase service-role key in browser code.

## 2. Import into the existing website
Use the existing Supabase client from your current `config.js` or app initialization. Do not initialize a duplicate client.

```js
import { createSessionModule } from "./sessions.js";
import { supabase } from "./config.js";

const sessions = createSessionModule(supabase);
```

If your current `config.js` does not export `supabase`, adapt the import to its actual export.

## 3. Create a session

```js
const session = await sessions.createSession({
  session_number: "46th Regular Session",
  session_type: "Regular",
  session_date: "2026-12-04",
  start_time: "09:00",
  venue: "SB Session Hall, 2nd Floor",
  presiding_officer: "Municipal Vice Mayor",
  status: "Draft"
});
```

## 4. Add agenda sections
Use the office's approved Order of Business. Example:

```js
const opening = await sessions.addSection(session.id, { title: "Opening Proceedings" });
const communications = await sessions.addSection(session.id, { title: "Communications" });
const referrals = await sessions.addSection(session.id, { title: "Referral of Proposed Measures" });
const reports = await sessions.addSection(session.id, { title: "Committee Reports" });
const unfinished = await sessions.addSection(session.id, { title: "Unfinished Business" });
const business = await sessions.addSection(session.id, { title: "Business for the Day" });
```

The UI can add, rename, deactivate, and reorder sections. A section with agenda items cannot be deleted until those items are moved or removed.

## 5. Add an item linked to an existing document

When a user selects a document from a register, populate its title, origin, received date, and record ID from the selected document.

```js
const item = await sessions.addAgendaItem(session.id, {
  section_id: referrals.id,
  source_document_id: selectedDocument.id,
  source_register: "legislative", // e.g. legislative, barangay, correspondence
  title: selectedDocument.title,
  originating_office: selectedDocument.originating_office,
  date_received: selectedDocument.date_received,
  proposed_action: "For committee referral",
  committees: [
    "Environmental Protection and Natural Resources",
    "Rules, Resolutions and Ordinances"
  ]
});
```

For a manual agenda entry, omit `source_document_id` and `source_register`, and enter the title and originating office manually.

## 6. Record what actually happened in session

```js
await sessions.recordSessionAction(item.id, "Referred", {
  action_date: "2026-12-04",
  minutes_reference: "46th Regular Session",
  remarks: "Referred for committee study.",
  next_step: "Committee review"
});
```

Supported actions in this module: Discussed, Referred, Deferred, Approved, Adopted, Disapproved, Tabled, Suspended, Returned for Reconsideration.

This writes to an action-history table. It does not automatically alter the source document's status. The document workflow should be updated through the document module using the office's rules.

## 7. Load a session for the page

```js
const data = await sessions.getSession(sessionId);
// data = session fields + data.sections + data.items
// each item includes its committee assignments and action history
```

Render the session information at the top, then the two-panel workspace:
- Left: Order of Business sections, item counts, add/rename/reorder controls.
- Right: agenda items for the selected section, with edit/remove/reorder controls.
- Footer: Save Draft, Preview/Print, and Finalize/Submit for Approval.

## 8. Main UI control mapping

| UI control | Method |
|---|---|
| Create Session | `createSession()` |
| Edit Session | `updateSession()` |
| Session list/filter | `listSessions()` |
| Open Session | `getSession()` |
| Add Section | `addSection()` |
| Rename Section | `updateSection()` |
| Delete Section | `deleteSection()` |
| Reorder Sections | `reorderSections()` |
| Add Agenda Item | `addAgendaItem()` |
| Edit Agenda Item | `updateAgendaItem()` |
| Committee assignments | `setItemCommittees()` |
| Reorder Items | `reorderAgendaItems()` |
| Remove from agenda | `removeAgendaItem()` |
| Carry over to next session | `carryOverItem()` |
| Record actual action | `recordSessionAction()` |
| Change agenda status | `setSessionStatus()` |

## 9. Finalize and publish
For example, after the authorized office review:

```js
await sessions.setSessionStatus(session.id, "For Approval");
```

Set `Approved` only after approval is actually given. Set `Published` only when the approved agenda has been released/circulated.

## 10. Before production
This is not a complete drop-in replacement for the existing website. Before deployment:
1. Match table names and fields with the live database.
2. Confirm the Supabase client export in `config.js`.
3. Link source documents using the actual register IDs and ID types.
4. Add role-based RLS write policies.
5. Add audit-trail logging for creates, edits, status changes, carry-overs, and actions.
6. Add loading, validation, error, and confirmation states to the UI.
7. Connect the preview/print action to the approved SB agenda print layout.
8. Test duplicate-document warnings and carry-over behavior.
