const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

// The tests refuse to run unless the CLI started the local emulators.
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const dbHost = process.env.FIREBASE_DATABASE_EMULATOR_HOST;
if (authHost !== '127.0.0.1:19099' || dbHost !== '127.0.0.1:19000') {
  throw new Error('Ejecuta npm.cmd test: las pruebas necesitan los emuladores locales de test.');
}
const room = `test-${randomUUID()}`;
const database = `http://${dbHost}/rooms/${room}`;
let ana, luis;

async function createUser() {
  const response = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ returnSecureToken: true })
  });
  assert.equal(response.status, 200, await response.clone().text());
  return response.json();
}

async function request(method, path, user, value) {
  const url = new URL(`${database}${path}.json`);
  url.searchParams.set('ns', 'demo-cozyroom-default-rtdb');
  if (user) url.searchParams.set('auth', user.idToken);
  const options = { method };
  if (value !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(value);
  }
  const response = await fetch(url, options);
  return { status: response.status, body: await response.json() };
}
const allowed = (result) => assert.equal(result.status, 200, JSON.stringify(result.body));
const denied = (result) => assert.ok([401, 403].includes(result.status), `Se esperaba rechazo y se recibió ${result.status}`);

before(async () => { [ana, luis] = await Promise.all([createUser(), createUser()]); allowed(await request('PUT', '', ana, { owner: ana.localId, name: 'Sala de prueba', members: { [ana.localId]: true } })); });

test('La lectura de la sala exige autenticación', async () => {
  denied(await request('GET', '', null));
  allowed(await request('GET', '', ana));
  denied(await request('GET', '', luis));
  denied(await request('PUT', `/members/${luis.localId}`, luis, true));
  allowed(await request('PUT', `/members/${luis.localId}`, ana, true));
  allowed(await request('GET', '', luis));
});

test('Cada identidad solo puede escribir y borrar su propio muñeco', async () => {
  const path = `/avatars/${ana.localId}`;
  allowed(await request('PUT', path, ana, { id: ana.localId, name: 'Ana' }));
  denied(await request('PUT', path, luis, { id: ana.localId, name: 'Luis' }));
  denied(await request('DELETE', path, luis));
  denied(await request('PUT', path, ana, { id: luis.localId }));
  const result = await request('GET', path, ana);
  allowed(result);
  assert.equal(result.body.name, 'Ana');
  allowed(await request('DELETE', path, ana));
});

test('La presencia pertenece a cada identidad y puede eliminarse', async () => {
  const path = `/presence/${ana.localId}`;
  allowed(await request('PUT', path, ana, { id: ana.localId, lastSeen: 1 }));
  denied(await request('PUT', path, luis, { id: ana.localId }));
  denied(await request('PUT', path, ana, { id: luis.localId }));
  allowed(await request('DELETE', path, ana));
});

test('El chat admite mensajes propios válidos y protege los existentes', async () => {
  const message = { senderId: ana.localId, sender: 'Ana', text: 'Hola', timestamp: 1 };
  allowed(await request('PUT', '/chat/uno', ana, message));
  denied(await request('PUT', '/chat/uno', luis, { ...message, senderId: luis.localId }));
  allowed(await request('PUT', `/presence/${ana.localId}`, ana, { id: ana.localId }));
  denied(await request('DELETE', '/chat/uno', ana));
  allowed(await request('DELETE', `/presence/${ana.localId}`, ana));
  denied(await request('PUT', '/chat/falso', luis, message));
  denied(await request('PUT', '/chat/largo', ana, { ...message, text: 'a'.repeat(2001) }));
  denied(await request('PUT', '/chat/incompleto', ana, { senderId: ana.localId, text: 'Hola' }));
  const read = await request('GET', '/chat/uno', luis);
  allowed(read);
  assert.equal(read.body.text, 'Hola');
});

test('La decoración, el fondo y el vídeo son compartidos entre personas autenticadas', async () => {
  for (const [path, data] of [
    ['/decor/objeto', { id: 'objeto', type: 'painting' }],
    ['/theme', { preset: 'forest', updatedAt: 1 }],
    ['/video', { videoId: 'abc', title: 'Vídeo', updatedAt: 1 }]
  ]) {
    denied(await request('PUT', path, null, data));
    allowed(await request('PUT', path, ana, data));
    const read = await request('GET', path, luis);
    allowed(read);
    assert.deepEqual(read.body, data);
    allowed(await request('DELETE', path, luis));
  }
});

test('Se deniegan rutas y escrituras al nivel de sala no previstas', async () => {
  denied(await request('PUT', '/desconocido', ana, { value: true }));
  denied(await request('PUT', '', ana, { theme: { preset: 'forest' } }));
  denied(await request('PUT', `/avatars/${ana.localId}`, null, { id: ana.localId }));
});

test('El chat solo se limpia cuando la sala esta vacia', async () => {
  const message = { senderId: ana.localId, sender: 'Ana', text: 'Conversacion anterior', timestamp: 2 };
  allowed(await request('PUT', '/chat/anterior', ana, message));
  allowed(await request('PUT', `/presence/${ana.localId}`, ana, { id: ana.localId }));
  denied(await request('DELETE', '/chat', luis));
  assert.equal((await request('GET', '/chat/anterior', ana)).body.text, message.text);
  allowed(await request('DELETE', `/presence/${ana.localId}`, ana));
  denied(await request('DELETE', '/chat', null));
  allowed(await request('DELETE', '/chat', luis));
  assert.equal((await request('GET', '/chat', ana)).body, null);
});

test('Retirar una invitación impide leer y escribir', async () => {
  allowed(await request('DELETE', `/members/${luis.localId}`, ana));
  denied(await request('GET', '', luis));
  denied(await request('PUT', '/theme', luis, { preset: 'forest' }));
  denied(await request('PUT', `/members/${luis.localId}`, luis, true));
});
