require('./register.cjs');
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { learnerResponse } = require('../cloudflare/learners.ts');
const { updateCloudLearner } = require('../src/lib/learnerProfiles.ts');
const { saveSessionProfile, readSessionProfile } = require('../src/lib/sessionProfile.ts');
const { PROFILE_DIRECTORY_KEY } = require('../src/lib/learnerStorage.ts');

function fixture() {
  const sql = new DatabaseSync(':memory:');
  for (const file of fs.readdirSync('migrations').filter(f => f.endsWith('.sql')).sort()) sql.exec(fs.readFileSync('migrations/' + file, 'utf8'));
  function prepare(query) { let values = []; return { bind(...v) { values = v; return this; }, async first() { return sql.prepare(query).get(...values) || null; }, async run() { return { meta: { changes: Number(sql.prepare(query).run(...values).changes) } }; } }; }
  const db = { prepare, async batch(operations) { sql.exec('BEGIN'); try { const results = []; for (const op of operations) results.push(await op.run()); sql.exec('COMMIT'); return results; } catch (e) { sql.exec('ROLLBACK'); throw e; } } };
  const origin = 'https://camp.test';
  async function call(path, method = 'POST', body = {}, auth = {}, ip = '203.0.113.7') {
    const response = await learnerResponse(new Request(origin + '/api/learners/' + path, { method, headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip, ...auth }, ...(method !== 'GET' ? { body: JSON.stringify(body) } : {}) }), { LEARNERS_DB: db });
    return { response, status: response.status, data: await response.json() };
  }
  async function create(name = 'Sara') {
    const r = await call('create', 'POST', { name, fruit: 'pear' }, {}, `198.51.100.${Math.floor(Math.random() * 200)}`);
    assert.equal(r.status, 201);
    return { auth: { Cookie: r.response.headers.get('set-cookie').split(';')[0], 'X-EnglishCamp-Learner': r.data.account.id }, account: r.data.account, recoveryCode: r.data.recoveryCode };
  }
  return { sql, call, create };
}

test('a learner can change name and avatar; restore then needs the new name', async () => {
  const f = fixture(); try {
    const sara = await f.create('Sara');
    const changed = await f.call('profile', 'PATCH', { name: '  Sara   Benali ', fruit: 'cherry' }, sara.auth);
    assert.equal(changed.status, 200);
    assert.equal(changed.data.account.name, 'Sara Benali'); assert.equal(changed.data.account.fruit, 'cherry'); assert.equal(changed.data.account.number, sara.account.number);
    assert.deepEqual({ ...f.sql.prepare('SELECT name,fruit FROM cloud_learners WHERE id=?').get(sara.account.id) }, { name: 'Sara Benali', fruit: 'cherry' });
    assert.equal((await f.call('restore', 'POST', { name: 'Sara', code: sara.recoveryCode })).status, 401, 'the old name no longer restores');
    assert.equal((await f.call('restore', 'POST', { name: 'sara benali', code: sara.recoveryCode })).status, 200, 'the new name restores');
    const audit = f.sql.prepare("SELECT action,learner_id,detail FROM cloud_admin_audit WHERE action='learner-profile'").all();
    assert.equal(audit.length, 1); assert.equal(audit[0].learner_id, sara.account.id); assert.equal(audit[0].detail, 'Name: Sara → Sara Benali');
    const avatarOnly = await f.call('profile', 'PATCH', { fruit: 'lemon' }, sara.auth);
    assert.equal(avatarOnly.status, 200); assert.equal(f.sql.prepare("SELECT count(*) n FROM cloud_admin_audit WHERE action='learner-profile'").get().n, 1, 'an avatar change is not a rename');
  } finally { f.sql.close(); }
});

test('invalid names and avatars are refused with the field that failed', async () => {
  const f = fixture(); try {
    const sara = await f.create();
    const empty = await f.call('profile', 'PATCH', { name: '   ' }, sara.auth);
    assert.equal(empty.status, 400); assert.equal(empty.data.field, 'name');
    assert.equal((await f.call('profile', 'PATCH', { name: 'x'.repeat(41) }, sara.auth)).data.field, 'name');
    const fruit = await f.call('profile', 'PATCH', { fruit: 'banana' }, sara.auth);
    assert.equal(fruit.status, 400); assert.equal(fruit.data.field, 'fruit');
    assert.equal((await f.call('profile', 'PATCH', {}, sara.auth)).status, 400);
    assert.equal((await f.call('profile', 'PATCH', { name: 'Other' })).status, 401, 'signed-in learners only');
    const other = await f.create('Omar');
    assert.equal((await f.call('profile', 'PATCH', { name: 'Hijack' }, { ...sara.auth, 'X-EnglishCamp-Learner': other.account.id })).status, 409, 'cannot edit another learner');
    assert.equal(f.sql.prepare('SELECT name FROM cloud_learners WHERE id=?').get(other.account.id).name, 'Omar');
  } finally { f.sql.close(); }
});

test('the eleventh change in an hour is refused; saving without a change does not count', async () => {
  const f = fixture(); try {
    const sara = await f.create();
    for (let i = 0; i < 3; i++) assert.equal((await f.call('profile', 'PATCH', { name: 'Sara' }, sara.auth)).status, 200);
    for (let i = 1; i <= 10; i++) assert.equal((await f.call('profile', 'PATCH', { name: `Sara ${i}` }, sara.auth)).status, 200, `change ${i}`);
    const blocked = await f.call('profile', 'PATCH', { name: 'Sara 11' }, sara.auth);
    assert.equal(blocked.status, 429); assert.match(blocked.data.error, /10 times/);
    assert.equal(f.sql.prepare('SELECT name FROM cloud_learners WHERE id=?').get(sara.account.id).name, 'Sara 10');
  } finally { f.sql.close(); }
});

test('the signed-in device updates its session profile and directory, and ignores other learners', () => {
  const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), get length() { return m.size; }, key: i => [...m.keys()][i] ?? null }; };
  const session = store(), profile = { version: 1, name: 'Sara', fruit: 'pear', number: 3, cloudId: '11111111-2222-4333-8444-555555555555', cloudNumber: 12 };
  saveSessionProfile(session, profile);
  session.setItem(PROFILE_DIRECTORY_KEY, JSON.stringify({ version: 1, inheritedGuest: true, profiles: [profile, { version: 1, name: 'Guest', fruit: 'apple', number: 1 }] }));
  assert.equal(updateCloudLearner(session, { id: 'someone-else', name: 'X', number: 1, fruit: 'apple' }), null);
  const next = updateCloudLearner(session, { id: '11111111-2222-4333-8444-555555555555', name: 'Sara Benali', number: 12, fruit: 'cherry' });
  assert.equal(next.name, 'Sara Benali'); assert.equal(next.number, 3, 'the device number and stored records stay the same');
  assert.equal(readSessionProfile(session).name, 'Sara Benali');
  const directory = JSON.parse(session.getItem(PROFILE_DIRECTORY_KEY));
  assert.deepEqual(directory.profiles.map(p => `${p.name}:${p.fruit}`), ['Sara Benali:cherry', 'Guest:apple']);
});

test('the session panel offers profile editing without an email field', () => {
  const editor = fs.readFileSync('src/components/session/ProfileEditor.tsx', 'utf8'), dialog = fs.readFileSync('src/components/session/SessionDialog.tsx', 'utf8');
  assert.match(dialog, /<ProfileEditor /);
  assert.doesNotMatch(editor, /type="email"|Email/);
  assert.match(editor, /restore your profile with/i);
  assert.match(editor, /updatedAt is kept on purpose/);
});
