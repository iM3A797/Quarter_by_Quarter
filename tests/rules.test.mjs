// Firestore security rules test. Run inside the emulator:
//   npx firebase emulators:exec --project demo-qbq --only firestore "node tests/rules.test.mjs firestore.rules"
// (needs firebase-tools, @firebase/rules-unit-testing, firebase and Java)
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, collection, deleteDoc, updateDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

const env = await initializeTestEnvironment({ projectId: 'demo-qbq', firestore: { rules: readFileSync(process.argv[2], 'utf8'), host: '127.0.0.1', port: 8080 } });
let failed = 0;
const t = async (name, p) => { try { await p; console.log('ok  ', name); } catch (e) { failed++; console.log('FAIL', name, e.message.split('\n')[0]); } };
const sum = (o = {}) => ({ name: 'Sara', nameAr: 'سارة', from: 386, to: 405, wk: 1, weeks: 1, done: 3, total: 17, tasmee: false, streak: 2, mem: 4, week: '2026-11-30', t: 1, ...o });

for (const G of ['groups', 'staging_groups']) {
  await env.clearFirestore();
  const teacher = env.authenticatedContext('teacher').firestore();
  const sara = env.authenticatedContext('sara').firestore();
  const omar = env.authenticatedContext('omar').firestore();
  const anon = env.unauthenticatedContext().firestore();
  console.log(`--- ${G}`);
  await t('teacher creates a halaqa', assertSucceeds(setDoc(doc(teacher, G, 'abc123'), { owner: 'teacher', name: 'حلقة الفجر', t: 1 })));
  await t('cannot create a halaqa owned by someone else', assertFails(setDoc(doc(sara, G, 'x1'), { owner: 'teacher', name: 'x', t: 1 })));
  await t('cannot add extra fields to a halaqa', assertFails(setDoc(doc(teacher, G, 'x2'), { owner: 'teacher', name: 'x', t: 1, admin: true })));
  await t('signed-out people cannot read a halaqa', assertFails(getDoc(doc(anon, G, 'abc123'))));
  await t('a student with the code can read its name', assertSucceeds(getDoc(doc(sara, G, 'abc123'))));
  await t('a student cannot rename it', assertFails(updateDoc(doc(sara, G, 'abc123'), { name: 'mine' })));
  await t('a student joins (writes own summary)', assertSucceeds(setDoc(doc(sara, G, 'abc123', 'members', 'sara'), sum())));
  await t('a student cannot write for another student', assertFails(setDoc(doc(sara, G, 'abc123', 'members', 'omar'), sum())));
  await t('a summary with extra fields is refused', assertFails(setDoc(doc(sara, G, 'abc123', 'members', 'sara'), sum({ state: 'everything' }))));
  await t('cannot join a halaqa that does not exist', assertFails(setDoc(doc(sara, G, 'nope', 'members', 'sara'), sum())));
  await t('omar joins too', assertSucceeds(setDoc(doc(omar, G, 'abc123', 'members', 'omar'), sum({ name: 'Omar' }))));
  await t('the teacher lists all students', assertSucceeds(getDocs(collection(teacher, G, 'abc123', 'members'))));
  await t('a student cannot list the others', assertFails(getDocs(collection(sara, G, 'abc123', 'members'))));
  await t('a student cannot read another student', assertFails(getDoc(doc(sara, G, 'abc123', 'members', 'omar'))));
  await t('a student reads their own summary', assertSucceeds(getDoc(doc(sara, G, 'abc123', 'members', 'sara'))));
  await t('a student leaves (deletes own summary)', assertSucceeds(deleteDoc(doc(sara, G, 'abc123', 'members', 'sara'))));
  await t('the teacher removes a student', assertSucceeds(deleteDoc(doc(teacher, G, 'abc123', 'members', 'omar'))));
  await t('a student cannot delete the halaqa', assertFails(deleteDoc(doc(sara, G, 'abc123'))));
  await t('the teacher deletes the halaqa', assertSucceeds(deleteDoc(doc(teacher, G, 'abc123'))));
}
for (const U of ['users', 'staging_users']) {
  const sara = env.authenticatedContext('sara').firestore();
  console.log(`--- ${U}`);
  await t('own progress: write', assertSucceeds(setDoc(doc(sara, U, 'sara'), { state: '{}', t: 1, dev: 'x' })));
  await t('own progress: read', assertSucceeds(getDoc(doc(sara, U, 'sara'))));
  await t('someone else’s progress: denied', assertFails(getDoc(doc(sara, U, 'omar'))));
}
await env.cleanup();
if (failed) { console.log(failed, 'failed'); process.exit(1); }
console.log('all rules checks passed');
