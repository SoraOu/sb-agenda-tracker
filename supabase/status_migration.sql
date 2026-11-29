-- Run once in the Supabase SQL Editor. Renames the one status whose wording changed in the new status hierarchy.
-- (All other previous statuses keep their exact names.)
update measures set status = 'Received – No Follow-Up Needed' where status = 'Received. No Follow-Up Needed';
