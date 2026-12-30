import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';
import { openDatabase, validateRsvp } from '../server/database.js';

test('validates RSVP fields', () => {
  const valid = {guestName:'Guest', phone:'+1 202 555 0140', attending:'yes', guests:2, message:''};
  assert.ok(validateRsvp(valid).value);
  assert.ok(validateRsvp({...valid, guests:0}).error);
  assert.ok(validateRsvp({...valid, phone:'invalid'}).error);
  assert.ok(validateRsvp({...valid, attending:'no', guests:0}).value);
  assert.ok(validateRsvp({...valid, message:'x'.repeat(1001)}).error);
});

test('serves invitation, stores responses and protects CSV export', async t => {
  const server = createApp({db:openDatabase(':memory:'), adminToken:'test-secret'});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Theja and Santhu Wedding Invitation/);
  const payload = {guestName:'=Example', phone:'+1 202 555 0140', attending:'yes', guests:2, message:'Hello'};
  const post = (body, extra = {}) => fetch(base + '/api/rsvps', {method:'POST', headers:{'Content-Type':'application/json', ...extra}, body:JSON.stringify(body)});
  assert.equal((await post(payload, {Origin:'https://example.com'})).status, 403);
  assert.equal((await post({...payload, guests:21})).status, 400);
  assert.equal((await post(payload)).status, 201);
  assert.equal((await fetch(base + '/api/admin/rsvps.csv')).status, 401);
  const csv = await fetch(base + '/api/admin/rsvps.csv', {headers:{Authorization:'Bearer test-secret'}});
  assert.equal(csv.status, 200);
  assert.match(await csv.text(), /'=Example/);
  assert.equal((await fetch(base + '/missing')).status, 404);
});

test('responses survive closing and reopening the database', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { saveRsvp, exportCsv } = await import('../server/database.js');
  const directory = mkdtempSync(join(tmpdir(), 'sakura-rsvp-test-'));
  const path = join(directory, 'responses.sqlite');
  try {
    const first = openDatabase(path);
    saveRsvp(first, {guestName:'Test guest', phone:'1234567890', attending:'no', guests:0, message:''});
    first.close();
    const reopened = openDatabase(path);
    try { assert.match(exportCsv(reopened), /Test guest/); }
    finally { reopened.close(); }
  } finally { rmSync(directory, {recursive:true, force:true}); }
});

test('discovers only named photo slots and prefers the first supported extension', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { findPhotos } = await import('../server/photos.js');
  const directory = mkdtempSync(join(tmpdir(), 'wedding-photos-test-'));
  try {
    for (const file of ['groom-portrait.jpg', 'groom-portrait.png', 'gallery-02.webp', 'unrelated.jpg'])
      writeFileSync(join(directory, file), '');
    assert.deepEqual(findPhotos(directory), {
      'groom-portrait':'/photos/groom-portrait.jpg', 'gallery-02':'/photos/gallery-02.webp'
    });
  } finally { rmSync(directory, {recursive:true, force:true}); }
});
