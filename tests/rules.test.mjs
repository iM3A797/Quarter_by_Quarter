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
  await t('nobody can list the halaqas (codes stay secret)', assertFails(getDocs(collection(sara, G))));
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
for (const PR of ['pairs', 'staging_pairs']) {
  await env.clearFirestore();
  const mo = env.authenticatedContext('mo').firestore();
  const ali = env.authenticatedContext('ali').firestore();
  const eve = env.authenticatedContext('eve').firestore();
  console.log(`--- ${PR}`);
  await t('invite a buddy', assertSucceeds(setDoc(doc(mo, PR, 'p1'), { a: 'mo', b: null, aName: 'Mo', t: 1 })));
  await t('nobody can list open invitations', assertFails(getDocs(collection(eve, PR))));
  await t('an invitation opens by its code', assertSucceeds(getDoc(doc(ali, PR, 'p1'))));
  await t('cannot invite as someone else', assertFails(setDoc(doc(ali, PR, 'p2'), { a: 'mo', b: null, aName: 'x', t: 1 })));
  await t('cannot create an already-accepted pair', assertFails(setDoc(doc(ali, PR, 'p3'), { a: 'ali', b: 'eve', aName: 'x', t: 1 })));
  await t('cannot accept your own invite', assertFails(updateDoc(doc(mo, PR, 'p1'), { b: 'mo', t: 2 })));
  await t('cannot accept for someone else', assertFails(updateDoc(doc(ali, PR, 'p1'), { b: 'eve', t: 2 })));
  await t('a stranger cannot see summaries before joining', assertFails(getDoc(doc(ali, PR, 'p1', 'members', 'mo'))));
  await t('mo writes own summary', assertSucceeds(setDoc(doc(mo, PR, 'p1', 'members', 'mo'), sum({ cheer: 5 }))));
  await t('the friend accepts', assertSucceeds(updateDoc(doc(ali, PR, 'p1'), { b: 'ali', t: 2 })));
  await t('a third person cannot take the place', assertFails(updateDoc(doc(eve, PR, 'p1'), { b: 'eve', t: 3 })));
  await t('ali writes own summary', assertSucceeds(setDoc(doc(ali, PR, 'p1', 'members', 'ali'), sum({ name: 'Ali' }))));
  await t('ali cannot write mo’s summary', assertFails(setDoc(doc(ali, PR, 'p1', 'members', 'mo'), sum())));
  await t('ali reads mo', assertSucceeds(getDoc(doc(ali, PR, 'p1', 'members', 'mo'))));
  await t('mo reads ali', assertSucceeds(getDoc(doc(mo, PR, 'p1', 'members', 'ali'))));
  await t('eve cannot read either', assertFails(getDoc(doc(eve, PR, 'p1', 'members', 'ali'))));
  await t('eve cannot write into the pair', assertFails(setDoc(doc(eve, PR, 'p1', 'members', 'eve'), sum())));
  await t('eve cannot end the pair', assertFails(deleteDoc(doc(eve, PR, 'p1'))));
  await t('ali ends the pair', assertSucceeds(deleteDoc(doc(ali, PR, 'p1'))));
}
for (const F of ['feedback', 'staging_feedback']) {
  const mo = env.authenticatedContext('mo').firestore(), anon = env.unauthenticatedContext().firestore(), op = (o = {}) => ({ uid: 'mo', about: 'recite', good: true, text: 'جيد', info: 'v2', t: 1, ...o });
  console.log(`--- ${F}`);
  await t('a signed-in user sends an opinion', assertSucceeds(setDoc(doc(mo, F, 'mo_202612251030'), op())));
  await t('but cannot change it', assertFails(setDoc(doc(mo, F, 'mo_202612251030'), op({ text: 'other' }))));
  await t('or read it back', assertFails(getDoc(doc(mo, F, 'mo_202612251030'))));
  await t('or list opinions', assertFails(getDocs(collection(mo, F))));
  await t('or delete it', assertFails(deleteDoc(doc(mo, F, 'mo_202612251030'))));
  await t('signed out: refused', assertFails(setDoc(doc(anon, F, 'mo_202612251031'), op())));
  await t('in someone else’s name: refused', assertFails(setDoc(doc(mo, F, 'ali_202612251031'), op({ uid: 'ali' }))));
  await t('under any other name: refused', assertFails(setDoc(doc(mo, F, 'mo_x'), op())));
  await t('too long: refused', assertFails(setDoc(doc(mo, F, 'mo_202612251032'), op({ text: 'x'.repeat(601) }))));
  await t('details up to 400 letters', assertSucceeds(setDoc(doc(mo, F, 'mo_202612251034'), op({ info: 'x'.repeat(400) }))));
  await t('longer details: refused', assertFails(setDoc(doc(mo, F, 'mo_202612251035'), op({ info: 'x'.repeat(401) }))));
  await t('extra fields: refused', assertFails(setDoc(doc(mo, F, 'mo_202612251033'), op({ audio: 'x' }))));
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
