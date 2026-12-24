// Quarter by Quarter · start-up
// The app's scripts are plain scripts loaded in order from index.html; they share one scope,
// so a later file can use what an earlier one defines.
'use strict';

// ---------------------------------------------------------------- go
if (!S.weekKey || !quarter()) { if (!S.weekKey) S.weekKey = WEEK; }
archiveOldWeeks();
save(false);
memSeed();
setupExtras();
setupKeep();
setupPlayer();
setupV2();
setupPages();
setupShare();
setupRecite();
renderStatic();
renderDynamic();
// new here: a short setup; people who already have a plan are not asked
if (!S.onboarded) { if (quarter() || (S.history || []).length) { S.onboarded = true; save(false); } else obOpen(); }
openSharedLink();
