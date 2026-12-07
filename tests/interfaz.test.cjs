const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

test('Dos personas comparten sala, vestidor, chat y decoración', { timeout: 90000 }, async (t) => {
  assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:19099');
  assert.equal(process.env.FIREBASE_DATABASE_EMULATOR_HOST, '127.0.0.1:19000');
  const pageFile = path.join(__dirname, '..', 'index.html');
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(pageFile).pipe(res);
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  t.after(() => browser.close());
  const contexts = await Promise.all([browser.newContext(), browser.newContext()]);
  const pages = await Promise.all(contexts.map((context) => context.newPage()));
  const room = `sala-${Date.now()}`;
  for (const [index, page] of pages.entries()) {
    page.on('dialog', (dialog) => dialog.accept(index === 0 ? 'Ana' : 'Luis'));
    await page.goto(`http://127.0.0.1:${server.address().port}/?emuladores=pruebas&sala=${room}`, { waitUntil: 'domcontentloaded' });
    await page.locator('#firebase-status-badge').getByText('Conectado en vivo').waitFor({ timeout: 30000 });
  }
  const [ana, luis] = pages;
  await ana.evaluate(async () => {
    const ref = db.ref('rooms').push();
    await ref.set({ owner: myUserId, name: 'Sala de prueba', members: { [myUserId]: true } });
    await db.ref(`userRooms/${myUserId}/${ref.key}`).set('Sala de prueba');
    window.testRoom = ref.key;
  });
  const roomId = await ana.evaluate(() => window.testRoom);
  const luisId = await luis.evaluate(() => myUserId);
  await ana.evaluate(async ({roomId, luisId}) => {
    await db.ref(`rooms/${roomId}/members/${luisId}`).set(true);
    await db.ref(`userRooms/${luisId}/${roomId}`).set('Sala de prueba');
  }, {roomId, luisId});
  for (const page of pages) {
    await page.locator('#room-name-input option').filter({ hasText: 'Sala de prueba' }).waitFor({ state: 'attached' });
    await page.selectOption('#room-name-input', roomId);
  }
  await ana.locator('#room-members-badge').getByText('2 en sala').waitFor({ timeout: 15000 });
  await luis.locator('#avatars-layer button').filter({ hasText: 'Ana' }).waitFor();
  assert.equal(await luis.locator('#avatars-layer button').filter({ hasText: 'Ana' }).isDisabled(), true);

  await ana.locator('#avatars-layer button').filter({ hasText: 'Ana' }).click();
  assert.equal(await ana.locator('#wardrobe-avatar-tabs button').count(), 1);
  await ana.locator('#wardrobe-name-input').fill('Anita');
  await luis.locator('#avatars-layer button').filter({ hasText: 'Anita' }).waitFor({ timeout: 15000 });
  await ana.locator('#chat-input').fill('Hola desde Ana');
  await ana.locator('#chat-input').press('Enter');
  await luis.locator('#chat-messages').getByText('Hola desde Ana').waitFor({ timeout: 15000 });
  await ana.evaluate(() => document.querySelector('#decor-catalog-grid button').click());
  await luis.locator('[id^="decor-item-"]').first().waitFor({ timeout: 15000 });
  await ana.evaluate(() => leaveCurrentRoom());
  await luis.evaluate(() => leaveCurrentRoom());
  await ana.waitForFunction(async id => !(await db.ref(`rooms/${id}/presence`).once('value')).exists(), roomId);
  await ana.selectOption('#room-name-input', roomId);
  await ana.waitForFunction(async id => !(await db.ref(`rooms/${id}/chat`).once('value')).exists(), roomId);
  assert.equal(await ana.locator('#chat-messages').getByText('Hola desde Ana').count(), 0);
});
