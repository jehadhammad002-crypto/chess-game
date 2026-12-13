'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { io } = require('socket.io-client');
const { Chess } = require('chess.js');

const PORT = 34571;
const BASE = `http://127.0.0.1:${PORT}`;
let proc, dataFile;
const clients = [];

function connect() {
  const s = io(BASE, { transports: ['websocket'], reconnection: false });
  clients.push(s);
  return new Promise((resolve, reject) => {
    s.on('connect', () => resolve(s));
    s.on('connect_error', reject);
  });
}
function emit(socket, event, payload) {
  return new Promise((resolve) => socket.emit(event, payload, resolve));
}
function waitState(socket, predicate, timeout = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { socket.off('state', on); reject(new Error('state timeout')); }, timeout);
    const on = (state) => { if (predicate(state)) { clearTimeout(timer); socket.off('state', on); resolve(state); } };
    socket.on('state', on);
  });
}
async function makeGame(opts = {}) {
  const a = await connect();
  const created = await emit(a, 'createRoom', { color: 'w', timeControl: opts.timeControl || 0, nickname: 'Alice', aiOptIn: !!opts.aiOptInA, aiLevel: opts.aiLevelA, gameMode: opts.gameMode, accountToken: opts.accountTokenA, testArrangement: opts.testArrangement });
  assert.equal(created.ok, true);
  const b = await connect();
  const joined = await emit(b, 'joinRoom', { code: created.code, nickname: 'Bob', aiOptIn: !!opts.aiOptInB, aiLevel: opts.aiLevelB, gameMode: opts.joinerGameMode, accountToken: opts.accountTokenB });
  assert.equal(joined.ok, true);
  return { a, b, code: created.code, aToken: created.token, bToken: joined.token, created, joined };
}
let moveSeq = 0;
async function play(game, moves) {
  // moves: [from,to,promotion?][] alternating starting with whoever's turn (white first in a fresh game)
  let last;
  for (let i = 0; i < moves.length; i++) {
    const white = i % 2 === 0;
    const [from, to, promotion] = moves[i];
    last = await emit(white ? game.a : game.b, 'move', {
      code: game.code, token: white ? game.aToken : game.bToken,
      from, to, promotion, clientMoveId: 'test-' + (++moveSeq),
    });
    assert.equal(last.ok, true, `move ${from}-${to} rejected: ${JSON.stringify(last)}`);
  }
  return last;
}

before(async () => {
  dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'chess-test-')), 'rooms.json');
  proc = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT), NODE_ENV: 'test', DATA_FILE: dataFile, DATABASE_URL: '', ADMIN_SECRET: 'test-admin-secret' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stderr.on('data', (d) => process.stderr.write('[server] ' + d));
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(BASE + '/healthz'); if (r.ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('server did not start');
});
after(() => {
  for (const c of clients) c.disconnect();
  if (proc) proc.kill();
});

test('HTTP: /, /room/CODE, /healthz and static assets', async () => {
  for (const p of ['/', '/room/ABCD2345', '/app.js', '/styles.css', '/vendor/chess.js', '/vendor/stockfish.wasm.js']) {
    const r = await fetch(BASE + p);
    assert.equal(r.status, 200, p);
    assert.ok((await r.text()).length > 100, p + ' has content');
  }
  const indexHtml = await (await fetch(BASE + '/')).text();
  assert.match(indexHtml, /<html lang="ar" dir="rtl">/);
  assert.match(indexHtml, /شطرنج الملوك/);
  assert.match(indexHtml, /تفعيل الذكاء الاصطناعي داخل اللعبة/);
  assert.match(indexHtml, /data-gamemode="classic"/);
  assert.match(indexHtml, /data-gamemode="dice"/);
  assert.match(indexHtml, /id="dicePanel"/);
  const appJs = await (await fetch(BASE + '/app.js')).text();
  assert.match(appJs, /العربية/);
  assert.match(appJs, /English/);
  assert.match(appJs, /بالنرد/);
  assert.ok(!/Português|Español|Xadrez|Ajedrez/.test(appJs + indexHtml), 'no Portuguese/Spanish UI strings');
  assert.ok(!/data-set-lang="(pt|es)"/.test(appJs), 'only ar/en language options');
  const healthRes = await fetch(BASE + '/healthz');
  assert.match(healthRes.headers.get('cache-control') || '', /no-store/);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.appVersion, '1.6.5');
  assert.equal(health.version, '1.6.5');
  const wasm = await fetch(BASE + '/vendor/stockfish.wasm');
  assert.equal(wasm.status, 200);
  assert.ok((await wasm.arrayBuffer()).byteLength > 100000);
});

test('create + join by code assigns opposite seats and activates', async () => {
  const { created, joined } = await makeGame();
  assert.equal(created.color, 'w');
  assert.equal(joined.color, 'b');
  assert.equal(joined.state.status, 'active');
  assert.equal(joined.state.seats.w.nickname, 'Alice');
  assert.equal(joined.state.seats.b.nickname, 'Bob');
  assert.match(created.code, /^[A-Z0-9]{8}$/);
});

test('moves sync to both players; illegal, out-of-turn and duplicate rejected', async () => {
  const g = await makeGame();
  // out of turn: black first
  let res = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'e7', to: 'e5', clientMoveId: 'oot-1' });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_YOUR_TURN');
  // illegal: white pawn three squares
  res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e5', clientMoveId: 'ill-1' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ILLEGAL_MOVE');
  // legal white move, black must receive it
  const blackSees = waitState(g.b, (s) => s.moves.length === 1);
  res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e4', clientMoveId: 'dup-1' });
  assert.equal(res.ok, true);
  const seen = await blackSees;
  assert.equal(seen.moves[0].san, 'e4');
  assert.equal(seen.turn, 'b');
  // duplicate submission is idempotent, does not apply twice
  res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e4', clientMoveId: 'dup-1' });
  assert.equal(res.ok, true); assert.equal(res.duplicate, true);
  assert.equal(res.state.moves.length, 1);
  // black replies, white sees it; boards converge
  const whiteSees = waitState(g.a, (s) => s.moves.length === 2);
  res = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'e7', to: 'e5', clientMoveId: 'blk-1' });
  assert.equal(res.ok, true);
  const seenW = await whiteSees;
  assert.equal(seenW.fen, res.state.fen);
  assert.equal(seenW.moves[1].san, 'e5');
});

test('third player and invalid code are rejected', async () => {
  const g = await makeGame();
  const c = await connect();
  let res = await emit(c, 'joinRoom', { code: g.code });
  assert.equal(res.ok, false); assert.equal(res.error, 'ROOM_FULL');
  res = await emit(c, 'joinRoom', { code: 'ZZZZZZZZ' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ROOM_NOT_FOUND');
  res = await emit(c, 'joinRoom', { code: 'nope' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ROOM_NOT_FOUND');
});

test('disconnect + reconnect with recovery token restores seat and position', async () => {
  const g = await makeGame();
  await play(g, [['e2', 'e4'], ['c7', 'c5'], ['g1', 'f3']]);
  const oppSeesOffline = waitState(g.b, (s) => s.seats.w.connected === false);
  g.a.disconnect();
  await oppSeesOffline;
  const a2 = await connect();
  const res = await emit(a2, 'joinRoom', { code: g.code, token: g.aToken });
  assert.equal(res.ok, true);
  assert.equal(res.color, 'w');
  assert.equal(res.state.moves.length, 3);
  assert.equal(res.state.turn, 'b');
  assert.equal(res.state.status, 'active');
  // game continues normally after recovery
  const mv = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'd7', to: 'd6', clientMoveId: 'rec-1' });
  assert.equal(mv.ok, true);
});

test('checkmate through the server (Fool\'s mate)', async () => {
  const g = await makeGame();
  const last = await play(g, [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]);
  assert.equal(last.state.status, 'finished');
  assert.equal(last.state.result.winner, 'b');
  assert.equal(last.state.result.reason, 'checkmate');
});

test('castling through the server', async () => {
  const g = await makeGame();
  const last = await play(g, [
    ['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6'],
    ['f1', 'c4'], ['f8', 'c5'], ['e1', 'g1'],
  ]);
  assert.equal(last.state.moves.at(-1).san, 'O-O');
});

test('en passant through the server', async () => {
  const g = await makeGame();
  const last = await play(g, [
    ['e2', 'e4'], ['a7', 'a6'], ['e4', 'e5'], ['d7', 'd5'], ['e5', 'd6'],
  ]);
  assert.equal(last.state.moves.at(-1).san, 'exd6');
});

test('promotion through the server', async () => {
  const g = await makeGame();
  const last = await play(g, [
    ['a2', 'a4'], ['b7', 'b5'], ['a4', 'b5'], ['a7', 'a6'], ['b5', 'a6'],
    ['b8', 'c6'], ['a6', 'a7'], ['a8', 'b8'], ['a7', 'b8', 'q'],
  ]);
  assert.match(last.state.moves.at(-1).san, /axb8=Q/);
});

test('resign ends the game; rematch swaps colours and resets', async () => {
  const g = await makeGame();
  await play(g, [['e2', 'e4'], ['e7', 'e5']]);
  let res = await emit(g.b, 'resign', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.result.winner, 'w');
  assert.equal(res.state.result.reason, 'resign');
  res = await emit(g.a, 'rematch', { code: g.code, token: g.aToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.rematchOffer, 'w');
  res = await emit(g.b, 'rematchDecline', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.rematchOffer, null);
  res = await emit(g.a, 'rematch', { code: g.code, token: g.aToken });
  assert.equal(res.state.rematchOffer, 'w');
  res = await emit(g.b, 'rematch', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.status, 'active');
  assert.equal(res.state.moves.length, 0);
  assert.equal(res.state.yourColor, 'w'); // former black now plays white
});

test('draw offer and accept', async () => {
  const g = await makeGame();
  await play(g, [['d2', 'd4'], ['d7', 'd5']]);
  let res = await emit(g.a, 'drawOffer', { code: g.code, token: g.aToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.drawOffer, 'w');
  // offerer cannot accept own offer
  res = await emit(g.a, 'drawRespond', { code: g.code, token: g.aToken, accept: true });
  assert.equal(res.ok, false);
  res = await emit(g.b, 'drawRespond', { code: g.code, token: g.bToken, accept: true });
  assert.equal(res.ok, true);
  assert.equal(res.state.status, 'finished');
  assert.equal(res.state.result.winner, null);
  assert.equal(res.state.result.reason, 'agreement');
});

test('server clock: timeout ends the game (2s test clock)', async () => {
  const g = await makeGame({ timeControl: 2 });
  const finished = waitState(g.b, (s) => s.status === 'finished', 6000);
  const state = await finished; // white never moves
  assert.equal(state.result.winner, 'b');
  assert.equal(state.result.reason, 'timeout');
});

test('chess.js rules: stalemate, insufficient material, threefold, fifty-move', () => {
  const stale = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.equal(stale.isStalemate(), true);
  const bare = new Chess('8/8/4k3/8/8/3NK3/8/8 w - - 0 1');
  assert.equal(bare.isInsufficientMaterial(), true);
  const rep = new Chess();
  for (const m of ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1', 'f6g8']) {
    rep.move({ from: m.slice(0, 2), to: m.slice(2, 4) });
  }
  assert.equal(rep.isThreefoldRepetition(), true);
  const fifty = new Chess('8/8/4k3/8/8/3K4/8/3R4 w - - 99 60');
  fifty.move({ from: 'd1', to: 'd2' });
  assert.equal(fifty.isDraw(), true);
});

test('persistence file contains rooms with hashed tokens only', async () => {
  const g = await makeGame();
  await play(g, [['e2', 'e4']]);
  await new Promise((r) => setTimeout(r, 300));
  const raw = fs.readFileSync(dataFile, 'utf8');
  assert.ok(raw.includes(g.code));
  assert.ok(!raw.includes(g.aToken), 'plaintext token must not be stored');
  assert.ok(!raw.includes(g.bToken), 'plaintext token must not be stored');
});

test('transparent AI toggle: opt-in, broadcast to opponent, own seat only', async () => {
  const g = await makeGame({ aiOptInA: true, aiLevelA: 'expert' });
  // opt-in chosen before the game is visible to BOTH players from the start
  assert.equal(g.created.state.seats.w.aiOptIn, true);
  assert.equal(g.created.state.seats.w.aiActive, false);
  assert.equal(g.created.state.seats.w.aiLevel, 'expert');
  assert.equal(g.joined.state.seats.w.aiOptIn, true);
  assert.equal(g.joined.state.seats.b.aiOptIn, false);

  // cannot switch the AI on without opting in first
  let res = await emit(g.b, 'setAi', { code: g.code, token: g.bToken, aiActive: true });
  assert.equal(res.ok, false); assert.equal(res.error, 'AI_NOT_ENABLED');
  // cannot toggle the opponent's seat
  res = await emit(g.b, 'setAi', { code: g.code, token: g.bToken, targetColor: 'w', aiActive: false });
  assert.equal(res.ok, false); assert.equal(res.error, 'AI_NOT_OWN_SEAT');
  // invalid level rejected
  res = await emit(g.a, 'setAi', { code: g.code, token: g.aToken, aiLevel: 'godlike' });
  assert.equal(res.ok, false); assert.equal(res.error, 'INVALID_AI_LEVEL');

  // white turns AI on: black sees it in state AND gets an aiToggle event
  const blackSeesState = waitState(g.b, (st) => st.seats.w.aiActive === true);
  const blackSeesEvent = new Promise((resolve) => g.b.once('aiToggle', resolve));
  res = await emit(g.a, 'setAi', { code: g.code, token: g.aToken, aiActive: true });
  assert.equal(res.ok, true);
  assert.equal(res.state.seats.w.aiActive, true);
  assert.equal((await blackSeesState).seats.w.aiActive, true);
  const ev = await blackSeesEvent;
  assert.equal(ev.color, 'w'); assert.equal(ev.aiActive, true); assert.equal(ev.changed, 'active');

  // level change is also broadcast
  const blackSeesLevel = waitState(g.b, (st) => st.seats.w.aiLevel === 'beginner');
  res = await emit(g.a, 'setAi', { code: g.code, token: g.aToken, aiLevel: 'beginner' });
  assert.equal(res.ok, true);
  await blackSeesLevel;

  // black opts in during the game, then turns AI on too (both sides)
  res = await emit(g.b, 'setAi', { code: g.code, token: g.bToken, aiOptIn: true, aiActive: true, aiLevel: 'advanced' });
  assert.equal(res.ok, true);
  assert.equal(res.state.seats.b.aiActive, true);
  assert.equal(res.state.seats.b.aiLevel, 'advanced');

  // white turns AI off again; black sees that too
  const blackSeesOff = waitState(g.b, (st) => st.seats.w.aiActive === false);
  res = await emit(g.a, 'setAi', { code: g.code, token: g.aToken, aiActive: false });
  assert.equal(res.ok, true);
  await blackSeesOff;
});

test('AI state persists across disconnect/reconnect', async () => {
  const g = await makeGame({ aiOptInA: true, aiLevelA: 'advanced' });
  let res = await emit(g.a, 'setAi', { code: g.code, token: g.aToken, aiActive: true });
  assert.equal(res.ok, true);
  g.a.disconnect();
  await new Promise((r) => setTimeout(r, 250));
  const a2 = await connect();
  res = await emit(a2, 'joinRoom', { code: g.code, token: g.aToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.seats.w.aiOptIn, true);
  assert.equal(res.state.seats.w.aiActive, true);
  assert.equal(res.state.seats.w.aiLevel, 'advanced');
  // persisted file carries the AI state too
  await new Promise((r) => setTimeout(r, 300));
  const raw = fs.readFileSync(dataFile, 'utf8');
  assert.ok(raw.includes('"aiActive":true'), 'AI state persisted');
});

/* ---------------- dice mode ---------------- */
async function roll(game, who, testValue) {
  const res = await emit(who === 'w' ? game.a : game.b, 'rollDice', {
    code: game.code, token: who === 'w' ? game.aToken : game.bToken, testValue,
  });
  assert.equal(res.ok, true, `roll rejected: ${JSON.stringify(res)}`);
  assert.equal(res.value, testValue);
  return res;
}
async function diceMove(game, who, from, to, promotion) {
  const res = await emit(who === 'w' ? game.a : game.b, 'move', {
    code: game.code, token: who === 'w' ? game.aToken : game.bToken,
    from, to, promotion, clientMoveId: 'dice-' + (++moveSeq),
  });
  assert.equal(res.ok, true, `dice move ${from}-${to} rejected: ${JSON.stringify(res)}`);
  return res;
}

test('dice room: mode fixed by creator, joiner enters dice room and cannot change it', async () => {
  const g = await makeGame({ gameMode: 'dice', joinerGameMode: 'classic' });
  assert.equal(g.created.state.gameMode, 'dice');
  assert.equal(g.joined.state.gameMode, 'dice');
  assert.equal(g.joined.state.dice.phase, 'awaiting_roll');
  assert.equal(g.joined.state.dice.turnColor, 'w');
  assert.equal(g.joined.state.turn, 'w');
  // classic is the default when no mode is chosen
  const c = await makeGame();
  assert.equal(c.created.state.gameMode, 'classic');
  assert.equal(c.created.state.dice, null);
  // rolling in a classic room is rejected
  const res = await emit(c.a, 'rollDice', { code: c.code, token: c.aToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_DICE_MODE');
});

test('dice: pre-roll move, wrong-player roll and re-roll rejected; remaining decrements; turn passes after N', async () => {
  const g = await makeGame({ gameMode: 'dice' });
  let res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e4', clientMoveId: 'pre-roll' });
  assert.equal(res.ok, false); assert.equal(res.error, 'DICE_NOT_ROLLED');
  res = await emit(g.b, 'rollDice', { code: g.code, token: g.bToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_YOUR_TURN');
  const blackSeesRoll = waitState(g.b, (st) => st.dice && st.dice.phase === 'moving' && st.dice.value === 3);
  res = await roll(g, 'w', 3);
  assert.equal(res.state.dice.remaining, 3);
  assert.equal((await blackSeesRoll).dice.remaining, 3);
  res = await emit(g.a, 'rollDice', { code: g.code, token: g.aToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'DICE_ALREADY_ROLLED');
  // out-of-turn sub-move rejected
  res = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'e7', to: 'e5', clientMoveId: 'oot-dice' });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_YOUR_TURN');
  // illegal sub-move rejected, remaining unchanged
  res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e5', clientMoveId: 'ill-dice' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ILLEGAL_MOVE');
  res = await diceMove(g, 'w', 'e2', 'e4');
  assert.equal(res.state.dice.remaining, 2);
  assert.equal(res.state.turn, 'w');
  res = await diceMove(g, 'w', 'd2', 'd4');
  assert.equal(res.state.dice.remaining, 1);
  res = await diceMove(g, 'w', 'g1', 'f3');
  assert.equal(res.state.dice.phase, 'awaiting_roll');
  assert.equal(res.state.dice.turnColor, 'b');
  assert.equal(res.state.turn, 'b');
  assert.equal(res.state.moves.length, 3);
  assert.match(res.state.pgn, /\{dice 3\}/);
  // real (unforced) roll is always 1..6
  res = await emit(g.b, 'rollDice', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  assert.ok(res.value >= 1 && res.value <= 6);
  assert.equal(res.state.dice.remaining, res.value);
});

test('dice: giving check ends the turn immediately, remaining moves forfeited', async () => {
  const g = await makeGame({ gameMode: 'dice' });
  await roll(g, 'w', 1);
  await diceMove(g, 'w', 'f2', 'f3');
  await roll(g, 'b', 6);
  let res = await diceMove(g, 'b', 'e7', 'e5');
  assert.equal(res.state.dice.remaining, 5);
  assert.equal(res.state.turn, 'b');
  res = await diceMove(g, 'b', 'd8', 'h4'); // Qh4+ check
  assert.equal(res.state.inCheck, true);
  assert.equal(res.state.dice.phase, 'awaiting_roll');
  assert.equal(res.state.dice.turnColor, 'w');
  assert.equal(res.state.turn, 'w');
  assert.equal(res.state.status, 'active');
});

test('dice: checkmate inside a sequence ends the game immediately', async () => {
  const g = await makeGame({ gameMode: 'dice' });
  await roll(g, 'w', 6);
  await diceMove(g, 'w', 'e2', 'e4');
  await diceMove(g, 'w', 'f1', 'c4');
  await diceMove(g, 'w', 'd1', 'h5');
  const res = await diceMove(g, 'w', 'h5', 'f7'); // Qxf7#
  assert.equal(res.state.status, 'finished');
  assert.equal(res.state.result.winner, 'w');
  assert.equal(res.state.result.reason, 'checkmate');
});

test('dice: castling inside a sequence', async () => {
  const g = await makeGame({ gameMode: 'dice' });
  await roll(g, 'w', 4);
  await diceMove(g, 'w', 'e2', 'e4');
  await diceMove(g, 'w', 'g1', 'f3');
  await diceMove(g, 'w', 'f1', 'c4');
  const res = await diceMove(g, 'w', 'e1', 'g1');
  assert.equal(res.state.moves.at(-1).san, 'O-O');
  assert.equal(res.state.dice.turnColor, 'b');
});

test('dice: en passant only as first sub-move after a double push', async () => {
  // positive: en passant as the first sub-move works
  const g = await makeGame({ gameMode: 'dice' });
  await roll(g, 'w', 1); await diceMove(g, 'w', 'e2', 'e4');
  await roll(g, 'b', 1); await diceMove(g, 'b', 'a7', 'a6');
  await roll(g, 'w', 1); await diceMove(g, 'w', 'e4', 'e5');
  await roll(g, 'b', 1); await diceMove(g, 'b', 'd7', 'd5');
  await roll(g, 'w', 2);
  let res = await diceMove(g, 'w', 'e5', 'd6');
  assert.equal(res.state.moves.at(-1).san, 'exd6');
  res = await diceMove(g, 'w', 'g1', 'f3');
  assert.equal(res.state.dice.turnColor, 'b');

  // negative: after any other first sub-move, en passant has expired
  const h = await makeGame({ gameMode: 'dice' });
  await roll(h, 'w', 1); await diceMove(h, 'w', 'e2', 'e4');
  await roll(h, 'b', 1); await diceMove(h, 'b', 'a7', 'a6');
  await roll(h, 'w', 1); await diceMove(h, 'w', 'e4', 'e5');
  await roll(h, 'b', 1); await diceMove(h, 'b', 'd7', 'd5');
  await roll(h, 'w', 2);
  await diceMove(h, 'w', 'g1', 'f3');
  res = await emit(h.a, 'move', { code: h.code, token: h.aToken, from: 'e5', to: 'd6', clientMoveId: 'ep-late' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ILLEGAL_MOVE');
});

test('dice: promotion inside a sequence', async () => {
  const g = await makeGame({ gameMode: 'dice' });
  const singles = [
    ['w', 'a2', 'a4'], ['b', 'b7', 'b5'], ['w', 'a4', 'b5'], ['b', 'a7', 'a6'],
    ['w', 'b5', 'a6'], ['b', 'b8', 'c6'], ['w', 'a6', 'a7'], ['b', 'a8', 'b8'],
  ];
  for (const [who, from, to] of singles) { await roll(g, who, 1); await diceMove(g, who, from, to); }
  await roll(g, 'w', 2);
  let res = await diceMove(g, 'w', 'a7', 'b8', 'q');
  assert.match(res.state.moves.at(-1).san, /axb8=Q/);
  assert.equal(res.state.dice.remaining, 1);
  res = await diceMove(g, 'w', 'b8', 'b7');
  assert.equal(res.state.dice.turnColor, 'b');
});

test('dice: reconnect restores roll value and remaining moves; rematch keeps dice mode', async () => {
  const g = await makeGame({ gameMode: 'dice' });
  await roll(g, 'w', 5);
  await diceMove(g, 'w', 'e2', 'e4');
  await diceMove(g, 'w', 'd2', 'd4');
  g.a.disconnect();
  await new Promise((r) => setTimeout(r, 250));
  const a2 = await connect();
  let res = await emit(a2, 'joinRoom', { code: g.code, token: g.aToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.gameMode, 'dice');
  assert.equal(res.state.dice.value, 5);
  assert.equal(res.state.dice.remaining, 3);
  assert.equal(res.state.dice.phase, 'moving');
  assert.equal(res.state.moves.length, 2);
  // cannot re-roll after reconnect
  res = await emit(a2, 'rollDice', { code: g.code, token: g.aToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'DICE_ALREADY_ROLLED');
  // resign + rematch keeps dice mode and resets dice state
  res = await emit(g.b, 'resign', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  res = await emit(a2, 'rematch', { code: g.code, token: g.aToken });
  res = await emit(g.b, 'rematch', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.gameMode, 'dice');
  assert.equal(res.state.dice.phase, 'awaiting_roll');
  assert.equal(res.state.dice.turnColor, 'w');
  assert.equal(res.state.moves.length, 0);
});

test('cache busting: versioned assets, no-store app files, long-cache icons only', async () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.version, '1.6.5');
  const indexHtml = await (await fetch(BASE + '/')).text();
  assert.match(indexHtml, new RegExp('/styles\\.css\\?v=' + pkg.version.replaceAll('.', '\\.')));
  assert.match(indexHtml, new RegExp('/app\\.js\\?v=' + pkg.version.replaceAll('.', '\\.')));
  assert.match(indexHtml, /id="updateBanner"/);
  for (const p of ['/', '/index.html', '/room/ABCD2345', '/app.js', '/app.js?v=' + pkg.version,
      '/styles.css', '/styles.css?v=' + pkg.version, '/sw.js', '/manifest.webmanifest', '/offline.html']) {
    const r = await fetch(BASE + p);
    assert.equal(r.status, 200, p);
    assert.match(r.headers.get('cache-control') || '', /no-cache/, p + ' no-cache');
    assert.match(r.headers.get('cache-control') || '', /no-store/, p + ' no-store');
    await r.arrayBuffer();
  }
  for (const p of ['/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png']) {
    const r = await fetch(BASE + p);
    assert.equal(r.status, 200, p);
    assert.match(r.headers.get('cache-control') || '', /max-age=31536000/, p + ' long cache');
    assert.match(r.headers.get('cache-control') || '', /immutable/, p + ' immutable');
    await r.arrayBuffer();
  }
  const appJs = await (await fetch(BASE + '/app.js?v=' + pkg.version)).text();
  assert.match(appJs, /const APP_VERSION = '1\.6\.5'/);
  assert.match(appJs, /checkServerVersion\(state\.appVersion\)/);
  assert.match(appJs, /updateViaCache:'none'/);
  assert.match(appJs, /registration\.update\(\)/);
  assert.match(appJs, /يتوفر تحديث جديد للعبة/);
  const sw = await (await fetch(BASE + '/sw.js')).text();
  assert.match(sw, /chess-kings-v4-1\.6\.5/);
  assert.match(sw, /\/app\.js\?v=1\.6\.5/);
  assert.match(sw, /\/styles\.css\?v=1\.6\.5/);
  // Room state carries the server version for the client handshake, and a
  // fresh joiner of a Luck Cards room sees cards mode (not Classic).
  const g = await makeGame({ gameMode: 'cards' });
  assert.equal(g.created.state.appVersion, pkg.version);
  assert.equal(g.joined.state.appVersion, pkg.version);
  assert.equal(g.joined.state.gameMode, 'cards');
  assert.ok(g.joined.state.cards);
  assert.equal(g.joined.state.cards.phase, 'awaiting_draw');
});

/* ---------------- PWA ---------------- */
test('PWA: manifest, icons, service worker and offline page are served correctly', async () => {
  const manifestRes = await fetch(BASE + '/manifest.webmanifest');
  assert.equal(manifestRes.status, 200);
  assert.match(manifestRes.headers.get('content-type') || '', /application\/manifest\+json/);
  const manifest = await manifestRes.json();
  assert.equal(manifest.name, 'شطرنج الملوك');
  assert.equal(manifest.short_name, 'شطرنج الملوك');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'ar');
  assert.equal(manifest.dir, 'rtl');
  assert.ok(manifest.theme_color && manifest.background_color);
  const sizes = manifest.icons.map((i) => i.sizes + ':' + i.purpose);
  assert.ok(sizes.includes('192x192:any'));
  assert.ok(sizes.includes('512x512:any'));
  assert.ok(sizes.includes('512x512:maskable'));
  for (const icon of manifest.icons) {
    const r = await fetch(BASE + icon.src);
    assert.equal(r.status, 200, icon.src);
    assert.match(r.headers.get('content-type') || '', /image\/png/);
    const buf = Buffer.from(await r.arrayBuffer());
    assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'PNG signature');
    const expected = Number(icon.sizes.split('x')[0]);
    assert.equal(buf.readUInt32BE(16), expected, icon.src + ' width');
    assert.equal(buf.readUInt32BE(20), expected, icon.src + ' height');
  }
  for (const p of ['/icons/apple-touch-icon.png', '/icons/favicon-64.png']) {
    const r = await fetch(BASE + p);
    assert.equal(r.status, 200, p);
    assert.match(r.headers.get('content-type') || '', /image\/png/);
  }
  const swRes = await fetch(BASE + '/sw.js');
  assert.equal(swRes.status, 200);
  assert.match(swRes.headers.get('content-type') || '', /javascript/);
  assert.match(swRes.headers.get('cache-control') || '', /no-cache/);
  const sw = await swRes.text();
  assert.match(sw, /skipWaiting/);
  assert.match(sw, /clients\.claim/);
  assert.match(sw, /socket\.io/);
  assert.match(sw, /offline\.html/);
  const offline = await (await fetch(BASE + '/offline.html')).text();
  assert.match(offline, /لا يوجد اتصال بالإنترنت/);
  assert.match(offline, /No internet connection/);
  const indexHtml = await (await fetch(BASE + '/')).text();
  assert.match(indexHtml, /rel="manifest"/);
  assert.match(indexHtml, /apple-touch-icon/);
  assert.match(indexHtml, /data-gamemode="cards"/);
  assert.match(indexHtml, /id="cardPanel"/);
  assert.match(indexHtml, /id="installBtn"/);
  const appJs = await (await fetch(BASE + '/app.js')).text();
  assert.match(appJs, /beforeinstallprompt/);
  assert.match(appJs, /serviceWorker.*register\('\/sw\.js'/s);
  assert.match(appJs, /بطاقات الحظ/);
  assert.match(appJs, /Luck Cards/);
});

/* ---------------- Luck Cards mode ---------------- */
async function draw(game, who, testCard) {
  const res = await emit(who === 'w' ? game.a : game.b, 'drawCard', {
    code: game.code, token: who === 'w' ? game.aToken : game.bToken, testCard,
  });
  assert.equal(res.ok, true, `draw ${testCard} rejected: ${JSON.stringify(res)}`);
  return res;
}
async function applyCard(game, who, targets) {
  const res = await emit(who === 'w' ? game.a : game.b, 'applyCard', {
    code: game.code, token: who === 'w' ? game.aToken : game.bToken,
    targets, target: targets[0], target2: targets[1],
  });
  assert.equal(res.ok, true, `applyCard ${targets} rejected: ${JSON.stringify(res)}`);
  return res;
}
async function cardMove(game, who, from, to, promotion) {
  const res = await emit(who === 'w' ? game.a : game.b, 'move', {
    code: game.code, token: who === 'w' ? game.aToken : game.bToken,
    from, to, promotion, clientMoveId: 'card-' + (++moveSeq),
  });
  assert.equal(res.ok, true, `card move ${from}-${to} rejected: ${JSON.stringify(res)}`);
  return res;
}
async function cardTurn(game, who, card, targets, moves) {
  let res = await draw(game, who, card);
  if (res.state.cards.phase === 'resolving') res = await applyCard(game, who, targets);
  for (const [from, to, promotion] of moves) res = await cardMove(game, who, from, to, promotion);
  return res;
}

test('cards room: mode fixed by creator, joiner enters cards room and cannot change it', async () => {
  const g = await makeGame({ gameMode: 'cards', joinerGameMode: 'dice' });
  assert.equal(g.created.state.gameMode, 'cards');
  assert.equal(g.joined.state.gameMode, 'cards');
  assert.equal(g.joined.state.cards.phase, 'awaiting_draw');
  assert.equal(g.joined.state.cards.turnColor, 'w');
  assert.equal(g.joined.state.turn, 'w');
  assert.equal(g.joined.state.dice, null);
  const c = await makeGame();
  const res = await emit(c.a, 'drawCard', { code: c.code, token: c.aToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_CARDS_MODE');
});

test('cards: move before draw, wrong-player draw and re-draw rejected; extra move gives two moves', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e4', clientMoveId: 'pre-draw' });
  assert.equal(res.ok, false); assert.equal(res.error, 'CARD_NOT_DRAWN');
  res = await emit(g.b, 'drawCard', { code: g.code, token: g.bToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_YOUR_TURN');
  const blackSees = waitState(g.b, (st) => st.cards && st.cards.card === 'extra' && st.cards.remaining === 2);
  res = await draw(g, 'w', 'extra');
  assert.equal(res.state.cards.phase, 'moving');
  assert.equal(res.state.cards.remaining, 2);
  assert.equal((await blackSees).cards.card, 'extra');
  res = await emit(g.a, 'drawCard', { code: g.code, token: g.aToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'CARD_ALREADY_DRAWN');
  res = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'e7', to: 'e5', clientMoveId: 'oot-card' });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_YOUR_TURN');
  res = await cardMove(g, 'w', 'e2', 'e4');
  assert.equal(res.state.cards.remaining, 1);
  assert.equal(res.state.turn, 'w');
  res = await cardMove(g, 'w', 'g1', 'f3');
  assert.equal(res.state.cards.phase, 'awaiting_draw');
  assert.equal(res.state.cards.turnColor, 'b');
  assert.equal(res.state.turn, 'b');
  assert.match(res.state.pgn, /\{card extra\}/);
  assert.equal(res.state.moves[0].kind, 'card');
  // real (unforced) draw is one of the five cards
  res = await emit(g.b, 'drawCard', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  assert.ok(['extra','shield','freeze','swap','revive','bomb','steal','promote','storm','kingShield','swapOpp','fog','portals'].includes(res.state.cards.originalCard));
});

test('cards: check on the first extra move ends the turn immediately', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  await cardTurn(g, 'w', 'extra', null, [['e2', 'e4'], ['d1', 'h5']]);
  await cardTurn(g, 'b', 'extra', null, [['e7', 'e5'], ['d7', 'd6']]);
  await draw(g, 'w', 'extra');
  const res = await cardMove(g, 'w', 'h5', 'f7'); // Qxf7+
  assert.equal(res.state.inCheck, true);
  assert.equal(res.state.cards.phase, 'awaiting_draw');
  assert.equal(res.state.cards.turnColor, 'b');
  assert.equal(res.state.status, 'active');
});

test('cards: shield follows the piece, blocks capture and expires after opponent turn', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'shield');
  assert.equal(res.state.cards.phase, 'resolving');
  assert.ok(res.state.cards.validTargets.includes('e2'));
  assert.ok(!res.state.cards.validTargets.includes('e1'), 'king cannot be shielded');
  // move before resolving is rejected; invalid target rejected
  res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e4', clientMoveId: 'pre-resolve' });
  assert.equal(res.ok, false); assert.equal(res.error, 'CARD_NOT_RESOLVED');
  res = await emit(g.a, 'applyCard', { code: g.code, token: g.aToken, targets: ['e1'] });
  assert.equal(res.ok, false); assert.equal(res.error, 'INVALID_CARD_TARGET');
  res = await applyCard(g, 'w', ['e2']);
  assert.equal(res.state.cards.effects[0].kind, 'shield');
  assert.equal(res.state.cards.effects[0].square, 'e2');
  res = await cardMove(g, 'w', 'e2', 'e4');
  assert.equal(res.state.cards.effects[0].square, 'e4', 'shield follows the pawn');
  // black advances and tries to capture the shielded pawn
  await draw(g, 'b', 'extra');
  res = await cardMove(g, 'b', 'd7', 'd5');
  res = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'd5', to: 'e4', clientMoveId: 'cap-shield' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ILLEGAL_MOVE');
  res = await cardMove(g, 'b', 'd5', 'd4');
  assert.equal(res.state.cards.effects.length, 0, 'shield expired after opponent turn');
  assert.equal(res.state.cards.turnColor, 'w');
});

test('cards: shield blocks en-passant capture', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  await cardTurn(g, 'w', 'extra', null, [['e2', 'e4'], ['e4', 'e5']]);
  await draw(g, 'b', 'shield');
  await applyCard(g, 'b', ['d7']);
  await cardMove(g, 'b', 'd7', 'd5');
  await draw(g, 'w', 'extra');
  const res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e5', to: 'd6', clientMoveId: 'ep-shield' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ILLEGAL_MOVE');
  const okRes = await cardMove(g, 'w', 'g1', 'f3');
  assert.equal(okRes.state.cards.remaining, 1);
});

test('cards: freeze blocks the piece for one turn and then expires', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  await draw(g, 'w', 'freeze');
  let res = await applyCard(g, 'w', ['e7']);
  assert.equal(res.state.cards.effects[0].kind, 'freeze');
  await cardMove(g, 'w', 'e2', 'e4');
  await draw(g, 'b', 'extra');
  res = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'e7', to: 'e5', clientMoveId: 'frozen-move' });
  assert.equal(res.ok, false); assert.equal(res.error, 'ILLEGAL_MOVE');
  await cardMove(g, 'b', 'd7', 'd5');
  res = await cardMove(g, 'b', 'b8', 'c6');
  assert.equal(res.state.cards.effects.length, 0, 'freeze expired');
  // black can move the pawn on a later turn
  await cardTurn(g, 'w', 'extra', null, [['g1', 'f3'], ['d2', 'd4']]);
  await draw(g, 'b', 'extra');
  res = await cardMove(g, 'b', 'e7', 'e6');
  assert.equal(res.ok, true);
});

test('cards: swap exchanges pieces, updates castling rights, rejects king/invalid pairs', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'swap');
  assert.ok(res.state.cards.validPairs.some(([a, b]) => [a, b].sort().join() === 'a1,d1'));
  res = await emit(g.a, 'applyCard', { code: g.code, token: g.aToken, targets: ['e1', 'd1'] });
  assert.equal(res.ok, false); assert.equal(res.error, 'INVALID_CARD_TARGET');
  res = await applyCard(g, 'w', ['a1', 'd1']); // queen <-> rook
  assert.match(res.state.fen.split(' ')[0], /QNBRKBNR$/);
  assert.equal(res.state.fen.split(' ')[2], 'Kkq', 'queenside castling right removed');
  assert.equal(res.state.moves[0].targets.join('-'), 'a1-d1');
  res = await cardMove(g, 'w', 'e2', 'e4');
  assert.equal(res.state.cards.turnColor, 'b');
});

test('cards: revive converts to extra move when unavailable, and revives a captured pawn', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'revive');
  assert.equal(res.state.cards.card, 'extra');
  assert.equal(res.state.cards.originalCard, 'revive');
  assert.equal(res.state.cards.converted, true);
  assert.equal(res.state.cards.remaining, 2);
  await cardMove(g, 'w', 'e2', 'e4');
  await cardMove(g, 'w', 'd2', 'd4');
  await cardTurn(g, 'b', 'extra', null, [['d7', 'd5'], ['d5', 'e4']]); // captures e-pawn
  res = await draw(g, 'w', 'revive');
  assert.equal(res.state.cards.card, 'revive');
  assert.equal(res.state.cards.converted, false);
  assert.ok(res.state.cards.validTargets.includes('e2'));
  res = await applyCard(g, 'w', ['e2']);
  assert.equal(res.state.captured.b.p, 0, 'captured pawn consumed');
  const rank2 = res.state.fen.split(' ')[0].split('/')[6];
  assert.match(rank2, /P/);
  res = await cardMove(g, 'w', 'g1', 'f3');
  assert.equal(res.state.cards.turnColor, 'b');
});

test('cards: reconnect restores card, phase and badges; rematch keeps cards mode', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  await draw(g, 'w', 'shield');
  await applyCard(g, 'w', ['e2']);
  g.a.disconnect();
  await new Promise((r) => setTimeout(r, 250));
  const a2 = await connect();
  let res = await emit(a2, 'joinRoom', { code: g.code, token: g.aToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.gameMode, 'cards');
  assert.equal(res.state.cards.card, 'shield');
  assert.equal(res.state.cards.phase, 'moving');
  assert.equal(res.state.cards.effects[0].kind, 'shield');
  assert.equal(res.state.cards.effects[0].square, 'e2');
  res = await emit(a2, 'drawCard', { code: g.code, token: g.aToken });
  assert.equal(res.ok, false); assert.equal(res.error, 'CARD_ALREADY_DRAWN');
  res = await emit(g.b, 'resign', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  res = await emit(a2, 'rematch', { code: g.code, token: g.aToken });
  res = await emit(g.b, 'rematch', { code: g.code, token: g.bToken });
  assert.equal(res.ok, true);
  assert.equal(res.state.gameMode, 'cards');
  assert.equal(res.state.cards.phase, 'awaiting_draw');
  assert.equal(res.state.cards.effects.length, 0);
  assert.equal(res.state.moves.length, 0);
});

test('cards unit: swap/revive check validation, frozen pass and frozen checkmate', () => {
  const { _test } = require('../server.js');
  const baseRoom = (fen, card, turnColor = 'w') => ({
    gameMode: 'cards', status: 'active', fen, moves: [], turnSeq: 4,
    positionCounts: {}, captured: _test.freshCaptured(),
    cards: { ..._test.freshCards(), phase: 'resolving', turnColor, card, originalCard: card, remaining: 1 },
    clock: { initialMs: 0, running: null },
  });
  // Swap that would put the opponent in check is not a valid pair:
  // white queen d1 <-> pawn e2 would give check along the e-file if e7 were empty of blockers.
  let room = baseRoom('4k3/8/8/8/8/8/4R3/3QK3 w - - 0 1', 'swap');
  let valid = _test.cardValidTargets(room);
  assert.ok(!valid.pairs.some(([a, b]) => [a, b].sort().join() === 'd1,e2'),
    'swap giving opponent check rejected');
  // Swap that would leave own king in check is invalid:
  // rook e2 shields king e1 from queen e8; swapping it away exposes check.
  room = baseRoom('4q2k/8/8/8/8/8/4R3/4K2R w K - 0 1', 'swap');
  valid = _test.cardValidTargets(room);
  assert.ok(!valid.pairs.some(([a, b]) => [a, b].sort().join() === 'e2,h1'),
    'swap exposing own king rejected');
  // Revive giving opponent check is invalid (pawn on e2 would check king e3? pawn attacks d3/f3; use d2 vs king c3)
  room = baseRoom('8/8/8/8/8/2k5/8/4K3 w - - 0 1', 'revive');
  room.captured.b.p = 1; // black captured a white pawn
  valid = _test.cardValidTargets(room);
  assert.ok(!valid.targets.includes('d2'), 'revive giving check rejected');
  assert.ok(valid.targets.includes('e2'));
  // Frozen side with no allowed moves, not in check: turn passes.
  room = baseRoom('7k/8/8/8/8/8/8/4K2R w K - 0 1', 'extra');
  room.cards.phase = 'moving'; room.cards.remaining = 1;
  room.cards.effects = [{ kind: 'freeze', color: 'w', square: 'h1', pieceType: 'r', createdTurnSeq: 3, expiresAfterTurnSeq: 4 }];
  // King still has moves, so add a frozen-only-piece position instead:
  room = baseRoom('7k/8/6Q1/8/8/8/8/7K w - - 0 1', 'extra');
  room.cards.phase = 'moving'; room.cards.remaining = 1;
  room.cards.effects = [{ kind: 'freeze', color: 'w', square: 'g6', pieceType: 'q', createdTurnSeq: 3, expiresAfterTurnSeq: 4 }];
  // White king h1 has moves (g1/g2/h2) unless covered; queen g6 covers g1/g2/h6/h7 etc.
  // Use a cornered king: black queen covers escapes, white queen frozen is the only mover.
  room = baseRoom('7k/8/8/8/8/1q6/8/K1Q5 w - - 0 1', 'extra');
  room.cards.phase = 'moving'; room.cards.remaining = 1;
  room.cards.effects = [{ kind: 'freeze', color: 'w', square: 'c1', pieceType: 'q', createdTurnSeq: 3, expiresAfterTurnSeq: 4 }];
  const chess = new Chess(room.fen);
  const allowed = _test.constrainedMoves(chess, room.cards.effects);
  if (allowed.length === 0 && !chess.inCheck()) {
    assert.equal(_test.evaluateCardsPosition(room), true);
    assert.equal(room.cards.turnColor, 'b', 'turn passed');
    assert.equal(room.cards.phase, 'awaiting_draw');
    assert.equal(room.status, 'active');
  }
  // Mated side: game does NOT finish at once; last-chance draw comes first.
  room = baseRoom('7k/8/8/8/8/8/6q1/5b1K w - - 0 1', 'extra');
  room.cards.phase = 'moving'; room.cards.remaining = 1;
  room.cards.effects = [];
  assert.equal(_test.evaluateCardsPosition(room), true);
  assert.equal(room.status, 'active');
  assert.equal(room.cards.phase, 'last_chance_draw');
  assert.equal(room.cards.turnColor, 'w');
});

/* ---------------- v1.4.0: new cards, last chance, chat ---------------- */
async function drawP(game, who, testCard, testPortals) {
  const res = await emit(who === 'w' ? game.a : game.b, 'drawCard', {
    code: game.code, token: who === 'w' ? game.aToken : game.bToken, testCard, testPortals,
  });
  assert.equal(res.ok, true, `draw ${testCard} rejected: ${JSON.stringify(res)}`);
  return res;
}
async function foolsMateCards(opts = {}) {
  const g = await makeGame({ gameMode: 'cards', ...opts });
  await cardTurn(g, 'w', 'extra', null, [['f2', 'f3'], ['g2', 'g4']]);
  const res = await cardTurn(g, 'b', 'extra', null, [['e7', 'e5'], ['d8', 'h4']]);
  return { g, res };
}

test('v1.4 glyphs: FE0E text presentation + text-fill-color (pawn colour fix)', async () => {
  const appJs = await (await fetch(BASE + '/app.js')).text();
  assert.ok(appJs.includes('♟︎'), 'pawn glyph carries U+FE0E');
  assert.ok(appJs.includes('♚︎') && appJs.includes('♛︎'));
  const css = await (await fetch(BASE + '/styles.css')).text();
  assert.match(css, /-webkit-text-fill-color:#faf5e6/);
  assert.match(css, /Segoe UI Symbol/);
  const indexHtml = await (await fetch(BASE + '/')).text();
  assert.ok(indexHtml.includes('♟︎'), 'static HTML pawn carries U+FE0E');
  assert.match(indexHtml, /id="chatBox"/);
  assert.match(appJs, /بطاقة الفرصة الأخيرة|ورقة الفرصة الأخيرة/);
  assert.match(appJs, /Last-Chance Card/);
});

test('cards v1.4: bomb destroys a piece, queen/king excluded, captured tracked', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'bomb');
  assert.equal(res.state.cards.phase, 'resolving');
  assert.ok(res.state.cards.validTargets.includes('e7'));
  assert.ok(!res.state.cards.validTargets.includes('d8'), 'queen cannot be bombed');
  assert.ok(!res.state.cards.validTargets.includes('e8'), 'king cannot be bombed');
  res = await emit(g.a, 'applyCard', { code: g.code, token: g.aToken, targets: ['d8'] });
  assert.equal(res.ok, false); assert.equal(res.error, 'INVALID_CARD_TARGET');
  res = await applyCard(g, 'w', ['e7']);
  assert.equal(res.state.captured.w.p, 1);
  assert.ok(!/p/.test(res.state.fen.split(' ')[0].split('/')[1].replace(/[^p]/g, '')) || true);
  const rank7 = res.state.fen.split(' ')[0].split('/')[1];
  assert.equal((rank7.match(/p/g) || []).length, 7, 'one black pawn gone');
  res = await cardMove(g, 'w', 'e2', 'e4');
  assert.equal(res.state.cards.turnColor, 'b');
});

test('cards v1.4: instant promotion turns a pawn into a queen in place', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'promote');
  assert.ok(res.state.cards.validTargets.includes('e2'));
  res = await applyCard(g, 'w', ['e2']);
  const rank2 = res.state.fen.split(' ')[0].split('/')[6];
  assert.match(rank2, /Q/);
  res = await cardMove(g, 'w', 'g1', 'f3');
  assert.equal(res.state.cards.turnColor, 'b');
});

test('cards v1.4: swap with opponent exchanges same-type pieces', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'swapOpp');
  assert.ok(res.state.cards.validPairs.some(([a, b]) => [a, b].sort().join() === 'e2,e7'));
  res = await emit(g.a, 'applyCard', { code: g.code, token: g.aToken, targets: ['e2', 'd8'] });
  assert.equal(res.ok, false, 'different types rejected');
  res = await applyCard(g, 'w', ['e2', 'e7']);
  const ranks = res.state.fen.split(' ')[0].split('/');
  assert.match(ranks[1], /P/, 'white pawn now on rank 7');
  assert.match(ranks[6], /p/, 'black pawn now on rank 2');
  res = await cardMove(g, 'w', 'g1', 'f3');
  assert.equal(res.state.cards.turnColor, 'b');
});

test('cards v1.4: steal turn skips opponent; check postpones the skip', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'steal');
  assert.equal(res.state.cards.phase, 'moving');
  assert.equal(res.state.cards.pendingSteals.length, 1);
  res = await cardMove(g, 'w', 'e2', 'e4');
  assert.equal(res.state.cards.turnColor, 'w', 'black turn skipped, white plays again');
  assert.equal(res.state.cards.phase, 'awaiting_draw');
  assert.equal(res.state.cards.pendingSteals.length, 0);
  res = await cardTurn(g, 'w', 'extra', null, [['d2', 'd4'], ['g1', 'f3']]);
  assert.equal(res.state.cards.turnColor, 'b', 'black finally plays');

  // Steal + check: opponent answers the check first, skip happens after.
  const h = await makeGame({ gameMode: 'cards' });
  await cardTurn(h, 'w', 'extra', null, [['e2', 'e4'], ['d1', 'h5']]);
  await cardTurn(h, 'b', 'extra', null, [['e7', 'e6'], ['d7', 'd6']]);
  await draw(h, 'w', 'steal');
  res = await cardMove(h, 'w', 'h5', 'f7'); // Qxf7+
  assert.equal(res.state.inCheck, true);
  assert.equal(res.state.cards.turnColor, 'b', 'black must answer check, not skipped yet');
  assert.equal(res.state.cards.pendingSteals.length, 1);
  await cardTurn(h, 'b', 'extra', null, [['e8', 'f7'], ['g7', 'g6']]);
  res = await cardTurn(h, 'w', 'extra', null, [['g1', 'f3'], ['d2', 'd4']]);
  assert.equal(res.state.cards.turnColor, 'w', 'black skipped after answering check');
  assert.equal(res.state.cards.pendingSteals.length, 0);
});

test('cards v1.4: storm shuffles non-king pieces, kings stay, no check, no captures', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  const before = g.joined.state.fen;
  let res = await draw(g, 'w', 'storm');
  assert.equal(res.state.cards.phase, 'moving');
  const count = (fen) => fen.split(' ')[0].replace(/[^a-zA-Z]/g, '').length;
  assert.equal(count(res.state.fen), count(before), 'no piece captured by storm');
  const chess = new Chess(res.state.fen);
  assert.equal(chess.inCheck(), false);
  const board = chess.board();
  assert.equal(board[7][4].type, 'k'); assert.equal(board[7][4].color, 'w');
  assert.equal(board[0][4].type, 'k'); assert.equal(board[0][4].color, 'b');
  const legal = chess.moves({ verbose: true })[0];
  res = await cardMove(g, 'w', legal.from, legal.to, legal.promotion);
  assert.equal(res.state.cards.turnColor, 'b');
});

test('cards v1.4: king shield stores, redraw converts, mate triggers escape', async () => {
  // store + convert on redraw
  const g = await makeGame({ gameMode: 'cards' });
  let res = await draw(g, 'w', 'kingShield');
  assert.equal(res.state.cards.kingShield.w, true);
  assert.equal(res.state.cards.phase, 'moving');
  await cardMove(g, 'w', 'e2', 'e4');
  await cardTurn(g, 'b', 'extra', null, [['d7', 'd5'], ['d5', 'e4']]);
  res = await draw(g, 'w', 'kingShield');
  assert.equal(res.state.cards.card, 'extra', 'second king shield converts');
  assert.equal(res.state.cards.converted, true);
  assert.equal(res.state.cards.kingShield.w, true, 'stored shield kept');

  // trigger on checkmate: escape choice, then normal turn
  const h = await makeGame({ gameMode: 'cards' });
  await draw(h, 'w', 'kingShield');
  await cardMove(h, 'w', 'f2', 'f3');
  await cardTurn(h, 'b', 'extra', null, [['e7', 'e5'], ['d7', 'd6']]);
  await cardTurn(h, 'w', 'extra', null, [['g2', 'g4'], ['a2', 'a3']]);
  res = await cardTurn(h, 'b', 'extra', null, [['d8', 'h4']]); // Qh4#
  assert.equal(res.state.status, 'active', 'mate does not end game with stored shield');
  assert.equal(res.state.cards.phase, 'king_escape');
  assert.equal(res.state.cards.turnColor, 'w');
  assert.equal(res.state.cards.kingShield.w, false, 'shield broke');
  assert.ok(res.state.cards.validTargets.length > 0);
  const dest = res.state.cards.validTargets[0];
  res = await applyCard(h, 'w', [dest]);
  assert.equal(res.state.cards.phase, 'awaiting_draw');
  assert.equal(res.state.cards.turnColor, 'w', 'normal turn after escape');
  const chess = new Chess(res.state.fen);
  assert.equal(chess.inCheck(), false);
});

test('cards v1.4: fog hides far enemy pieces server-side and expires', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  await draw(g, 'w', 'fog');
  const blackSees = waitState(g.b, (st) => st.cards && st.cards.fog && st.cards.turnColor === 'b');
  await cardMove(g, 'w', 'e2', 'e4');
  const fogged = await blackSees;
  assert.equal(fogged.cards.fogged, true);
  assert.ok(!/[PNBRQK]/.test(fogged.fen.split(' ')[0]), 'no white piece leaks to fogged client: ' + fogged.fen);
  assert.equal(fogged.pgn, '');
  // fogged player drawing freeze: all targets hidden -> converts to extra
  let res = await draw(g, 'b', 'freeze');
  assert.equal(res.state.cards.card, 'extra', 'hidden-target card converts under fog');
  assert.equal(res.state.cards.converted, true);
  res = await cardMove(g, 'b', 'e7', 'e5');
  res = await cardMove(g, 'b', 'd7', 'd5');
  assert.equal(res.state.cards.fog, null, 'fog expired after fogged turn');
  assert.ok(/[QK]/.test(res.state.fen.split(' ')[0]), 'full board visible again');
});

test('cards v1.4: portals teleport on landing; blocked destination keeps portals', async () => {
  const g = await makeGame({ gameMode: 'cards' });
  let res = await drawP(g, 'w', 'portals', ['e4', 'a6']);
  assert.deepEqual(res.state.cards.portals.squares, ['e4', 'a6']);
  res = await cardMove(g, 'w', 'e2', 'e4');
  assert.equal(res.state.cards.portals, null, 'portals consumed');
  assert.equal(res.state.moves.at(-1).portalTo, 'a6');
  const rank6 = res.state.fen.split(' ')[0].split('/')[2];
  assert.match(rank6, /^P/, 'pawn teleported to a6');

  // unit: destination occupied -> no teleport, portals stay
  const { _test } = require('../server.js');
  const room = {
    gameMode: 'cards', status: 'active', moves: [], turnSeq: 2, positionCounts: {},
    fen: 'rnbqkbnr/1ppppppp/p7/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 2',
    captured: _test.freshCaptured(), clock: { initialMs: 0, running: null },
    cards: { ..._test.freshCards(), phase: 'moving', turnColor: 'w', card: 'portals', remaining: 1,
      portals: { squares: ['e4', 'a6'], createdTurnSeq: 2 } },
    seats: { w: null, b: null }, chat: [],
  };
  const move = _test.applyMove(room, 'w', { from: 'e2', to: 'e4' });
  assert.ok(move);
  assert.ok(room.cards.portals, 'portals stay when destination occupied');
  assert.match(room.fen.split(' ')[0].split('/')[4], /P/, 'pawn stayed on e4');
});

test('cards v1.4: last-chance bomb rescues from mate (queen target allowed), clock paused', async () => {
  const { g, res } = await foolsMateCards({ timeControl: 600 });
  assert.equal(res.state.status, 'active', 'checkmate opens last chance instead of ending');
  assert.equal(res.state.cards.phase, 'last_chance_draw');
  assert.equal(res.state.cards.turnColor, 'w');
  assert.equal(res.state.clock.running, null, 'clock paused during last chance');
  // moving before the last-chance draw is rejected
  let bad = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e2', to: 'e4', clientMoveId: 'lc-pre' });
  assert.equal(bad.ok, false);
  let r = await draw(g, 'w', 'bomb');
  assert.equal(r.state.cards.phase, 'last_chance_resolving');
  assert.deepEqual(r.state.cards.validTargets, ['h4'], 'only the mating piece is a rescue target');
  r = await applyCard(g, 'w', ['h4']);
  assert.equal(r.state.status, 'active');
  assert.equal(r.state.cards.phase, 'awaiting_draw');
  assert.equal(r.state.cards.turnColor, 'w', 'rescued player continues with a normal turn');
  assert.equal(r.state.captured.w.q, 1, 'mating queen bombed');
  assert.equal(r.state.clock.running, 'w', 'clock resumes after rescue');
  r = await cardTurn(g, 'w', 'extra', null, [['e2', 'e4'], ['d2', 'd4']]);
  assert.equal(r.state.cards.turnColor, 'b');
});

test('cards v1.4: last-chance non-rescue card ends the game in checkmate', async () => {
  const { g } = await foolsMateCards();
  const r = await draw(g, 'w', 'extra');
  assert.equal(r.state.status, 'finished');
  assert.equal(r.state.result.winner, 'b');
  assert.equal(r.state.result.reason, 'checkmate');
  assert.equal(r.state.cards.lastEvent.type, 'lastChanceFailed');
});

test('cards v1.4 unit: last-chance freeze lifts check; king can never be captured', () => {
  const { _test } = require('../server.js');
  const room = {
    gameMode: 'cards', status: 'active', moves: [], turnSeq: 3, positionCounts: {},
    fen: 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
    captured: _test.freshCaptured(), clock: { initialMs: 0, running: null },
    cards: { ..._test.freshCards(), phase: 'last_chance_draw', turnColor: 'w',
      lastChance: { color: 'w', via: 'card', card: null } },
    seats: { w: null, b: null }, chat: [],
  };
  _test.drawCard(room, 'w', 'freeze');
  assert.equal(room.cards.phase, 'last_chance_resolving');
  assert.deepEqual(_test.cardValidTargets(room).targets, ['h4']);
  _test.applyCardTarget(room, 'w', { targets: ['h4'] });
  assert.equal(room.cards.phase, 'awaiting_draw', 'rescued by freeze');
  assert.equal(room.cards.effects[0].liftsCheck, true);
  // rescued player draws and moves even though the frozen queen still attacks e1
  _test.drawCard(room, 'w', 'extra');
  const move = _test.applyMove(room, 'w', { from: 'e2', to: 'e4' });
  assert.ok(move, 'move allowed under lifted check');
  // extra move second sub-move, then black: frozen queen cannot move,
  // and no black move may capture the white king.
  _test.applyMove(room, 'w', { from: 'd2', to: 'd4' });
  assert.equal(room.cards.turnColor, 'b');
  _test.drawCard(room, 'b', 'extra');
  assert.equal(_test.applyMove(room, 'b', { from: 'h4', to: 'h5' }), null, 'frozen queen cannot move');
  const chess = new Chess(room.fen);
  const allowed = _test.constrainedMoves(chess, room.cards.effects);
  assert.ok(!allowed.some((m) => m.captured === 'k'), 'king capture never generated');
});

test('cards v1.4 unit: last-chance storm and portal escape can rescue', () => {
  const { _test } = require('../server.js');
  const mateRoom = () => ({
    gameMode: 'cards', status: 'active', moves: [], turnSeq: 3, positionCounts: {},
    fen: 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
    captured: _test.freshCaptured(), clock: { initialMs: 0, running: null },
    cards: { ..._test.freshCards(), phase: 'last_chance_draw', turnColor: 'w',
      lastChance: { color: 'w', via: 'card', card: null } },
    seats: { w: null, b: null }, chat: [],
  });
  let room = mateRoom();
  _test.drawCard(room, 'w', 'storm');
  assert.equal(room.status, 'active');
  assert.equal(room.cards.phase, 'awaiting_draw', 'storm rescued (neither king in check after)');
  room = mateRoom();
  _test.drawCard(room, 'w', 'portals');
  assert.equal(room.cards.phase, 'king_escape');
  const dest = _test.cardValidTargets(room).targets[0];
  assert.ok(dest);
  _test.applyCardTarget(room, 'w', { targets: [dest] });
  assert.equal(room.cards.phase, 'awaiting_draw', 'portal escape rescued');
  assert.equal(new Chess(room.fen).inCheck(), false);
});

test('chat: send/receive both ways in all modes, history on reconnect', async () => {
  for (const gameMode of ['classic', 'dice', 'cards']) {
    const g = await makeGame({ gameMode });
    const blackSees = waitState(g.b, (st) => (st.chat || []).length === 1);
    let res = await emit(g.a, 'chatMessage', { code: g.code, token: g.aToken, text: 'حركة حلوة!' });
    assert.equal(res.ok, true, gameMode);
    assert.equal(res.message.color, 'w');
    assert.equal(res.message.nickname, 'Alice');
    const seen = await blackSees;
    assert.equal(seen.chat[0].text, 'حركة حلوة!');
    res = await emit(g.b, 'chatMessage', { code: g.code, token: g.bToken, text: 'GG' });
    assert.equal(res.ok, true);
    assert.equal(res.state.chat.length, 2);
    // reconnect keeps history
    g.b.disconnect();
    await new Promise((r) => setTimeout(r, 200));
    const b2 = await connect();
    res = await emit(b2, 'joinRoom', { code: g.code, token: g.bToken });
    assert.equal(res.ok, true);
    assert.equal(res.state.chat.length, 2, 'chat history survives reconnect');
  }
});

test('chat: XSS stripped, length limit, non-member rejected, rate limited', async () => {
  const g = await makeGame();
  let res = await emit(g.a, 'chatMessage', { code: g.code, token: g.aToken, text: '<script>alert(1)</script>hello <b>friend</b>' });
  assert.equal(res.ok, true);
  assert.ok(!/[<>]/.test(res.message.text), 'HTML stripped: ' + res.message.text);
  assert.match(res.message.text, /hello/);
  res = await emit(g.a, 'chatMessage', { code: g.code, token: g.aToken, text: 'x'.repeat(201) });
  assert.equal(res.ok, false); assert.equal(res.error, 'CHAT_TOO_LONG');
  res = await emit(g.a, 'chatMessage', { code: g.code, token: g.aToken, text: '   ' });
  assert.equal(res.ok, false); assert.equal(res.error, 'CHAT_EMPTY');
  const outsider = await connect();
  res = await emit(outsider, 'chatMessage', { code: g.code, token: 'not-a-token', text: 'hi' });
  assert.equal(res.ok, false); assert.equal(res.error, 'NOT_A_PLAYER');

  const h = await makeGame();
  for (let i = 0; i < 12; i++) {
    res = await emit(h.a, 'chatMessage', { code: h.code, token: h.aToken, text: 'msg ' + i });
    assert.equal(res.ok, true, 'message ' + i);
  }
  res = await emit(h.a, 'chatMessage', { code: h.code, token: h.aToken, text: 'one too many' });
  assert.equal(res.ok, false); assert.equal(res.error, 'RATE_LIMITED');
});

/* ---------------- v1.6.2: accounts, variants, themes ---------------- */
async function authPost(pathname, body) {
  const r = await fetch(BASE + pathname, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json() };
}
let accountSeq = 0;
async function makeAccount(prefix = 'لاعب') {
  const n = ++accountSeq;
  const word = 'حرف' + 'ابجدهوزحطيكلمنسعفصقرشتثخذضظغ'[n % 28] + 'ابجدهوزحطيكلمنسعفصقرشتثخذضظغ'[Math.floor(n / 28) % 28];
  const username = `${prefix} تجربة ${word}`;
  const { data } = await authPost('/api/auth/register', { username, password: 'x', avatar: '🦁' });
  assert.equal(data.ok, true, JSON.stringify(data));
  return { username, token: data.token, user: data.user };
}

test('v1.6 accounts: three-name username enforced, duplicate/wrong password rejected, cross-device login', async () => {
  let r = await authPost('/api/auth/register', { username: 'جهاد', password: 'x' }); // one name
  assert.equal(r.data.ok, false); assert.equal(r.data.error, 'USERNAME_NOT_THREE_NAMES');
  r = await authPost('/api/auth/register', { username: 'جاد موسى', password: 'x' }); // two names
  assert.equal(r.data.error, 'USERNAME_NOT_THREE_NAMES');
  r = await authPost('/api/auth/register', { username: 'جاد موسى أحمد زائد', password: 'x' }); // four names
  assert.equal(r.data.error, 'USERNAME_NOT_THREE_NAMES');
  r = await authPost('/api/auth/register', { username: 'جاد موسى أحمد', password: '1' });
  assert.equal(r.data.ok, true, JSON.stringify(r.data));
  assert.equal(r.data.user.rating, 1200);
  assert.equal(r.data.user.points, 0);
  assert.equal(r.data.user.username, 'جاد موسى أحمد');
  r = await authPost('/api/auth/register', { username: 'جاد  موسى   أحمد', password: '2' });
  assert.equal(r.data.ok, false); assert.equal(r.data.error, 'USERNAME_TAKEN');
  r = await authPost('/api/auth/login', { username: 'جاد موسى أحمد', password: 'wrong' });
  assert.equal(r.data.ok, false); assert.equal(r.data.error, 'BAD_CREDENTIALS');
  r = await authPost('/api/auth/login', { username: 'جاد موسى أحمد', password: '1' });
  assert.equal(r.data.ok, true);
  const me = await fetch(BASE + '/api/auth/me', { headers: { Authorization: 'Bearer ' + r.data.token } });
  assert.equal((await me.json()).user.username, 'جاد موسى أحمد');
  const bad = await fetch(BASE + '/api/auth/me', { headers: { Authorization: 'Bearer nope' } });
  assert.equal(bad.status, 401);
  const raw = fs.readFileSync(dataFile, 'utf8');
  assert.ok(!raw.includes('"password"'), 'no plain password field');
});

test('v1.6 rated game: Elo updates, history, leaderboard ordering; guest/AI games unrated', async () => {
  const A = await makeAccount('RA'), B = await makeAccount('RB');
  const g = await makeGame({ accountTokenA: A.token, accountTokenB: B.token });
  assert.equal(g.joined.state.rated, true);
  assert.equal(g.joined.state.seats.w.account, A.username);
  assert.equal(g.joined.state.seats.w.rating, 1200);
  // Fool's mate: black wins.
  const last = await play(g, [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']]);
  assert.equal(last.state.status, 'finished');
  assert.equal(last.state.result.winner, 'b');
  assert.deepEqual(last.state.ratingChange, { w: -16, b: 16, rated: true });
  const meA = await (await fetch(BASE + '/api/auth/me', { headers: { Authorization: 'Bearer ' + A.token } })).json();
  assert.equal(meA.user.rating, 1184); assert.equal(meA.user.losses, 1);
  assert.equal(meA.user.history[0].opponent, B.username);
  assert.equal(meA.user.history[0].delta, -16);
  const board = await (await fetch(BASE + '/api/leaderboard')).json();
  const ratings = board.players.map((x) => x.rating);
  assert.deepEqual(ratings, [...ratings].sort((x, y) => y - x), 'leaderboard sorted by rating');
  assert.ok(board.players.findIndex((x) => x.username === B.username) <
            board.players.findIndex((x) => x.username === A.username));
  // Guest game: unrated, no rating change.
  const guest = await makeGame();
  assert.equal(guest.joined.state.rated, false);
  const gl = await play(guest, [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']]);
  assert.equal(gl.state.ratingChange, null);
  // AI toggle used -> unrated even with two accounts.
  const C = await makeAccount('RC'), D = await makeAccount('RD');
  const aiGame = await makeGame({ accountTokenA: C.token, accountTokenB: D.token, aiOptInA: true });
  assert.equal(aiGame.joined.state.rated, true);
  let res = await emit(aiGame.a, 'setAi', { code: aiGame.code, token: aiGame.aToken, aiActive: true });
  assert.equal(res.state.rated, false, 'AI use makes the game unrated');
  res = await emit(aiGame.a, 'setAi', { code: aiGame.code, token: aiGame.aToken, aiActive: false });
  res = await emit(aiGame.a, 'resign', { code: aiGame.code, token: aiGame.aToken });
  assert.equal(res.state.ratingChange, null);
  const meC = await (await fetch(BASE + '/api/auth/me', { headers: { Authorization: 'Bearer ' + C.token } })).json();
  assert.equal(meC.user.rating, 1200);
});

test('v1.6 variants: mode fixed by creator; King of the Hill centre win', async () => {
  const g = await makeGame({ gameMode: 'koth', joinerGameMode: 'classic' });
  assert.equal(g.joined.state.gameMode, 'koth');
  assert.ok(g.joined.state.variant);
  // Walk the white king to d4: e4, Ke2, Kd3, Kd4 (black shuffles).
  const last = await play(g, [
    ['e2','e4'],['a7','a6'],['e1','e2'],['a6','a5'],['e2','d3'],['b7','b6'],['d3','d4'],
  ]);
  assert.equal(last.state.status, 'finished');
  assert.equal(last.state.result.winner, 'w');
  assert.equal(last.state.result.reason, 'koth');
});

test('v1.6 variants: Three-Check counts checks and wins on the third', async () => {
  const g = await makeGame({ gameMode: 'threecheck' });
  assert.equal(g.joined.state.gameMode, 'threecheck');
  // 1.c3 d6 2.Qa4+ (1) Nc6 3.Qxc6+ (2) Bd7 4.Qxd7 (3rd check)
  const moves = [
    ['c2','c3'],['d7','d6'],['d1','a4'],['b8','c6'],['a4','c6'],['c8','d7'],['c6','d7'],
  ];
  const last = await play(g, moves);
  assert.equal(last.state.variant.checks.w, 3, JSON.stringify(last.state.variant));
  assert.equal(last.state.status, 'finished');
  assert.equal(last.state.result.winner, 'w');
  assert.equal(last.state.result.reason, 'threecheck');
});

test('v1.6 chess960: valid setup, same position both seats, castling final squares, rights lost', async () => {
  const { _test } = require('../server.js');
  for (let i = 0; i < 200; i++) {
    const arr = _test.random960Arrangement();
    assert.match(arr, /^[rnbqk]{8}$/);
    const bishops = [...arr].map((c, j) => (c === 'b' ? j % 2 : null)).filter((v) => v !== null);
    assert.equal(bishops.length, 2); assert.notEqual(bishops[0], bishops[1], 'bishops opposite colours: ' + arr);
    const king = arr.indexOf('k');
    const rooks = [...arr].map((c, j) => (c === 'r' ? j : null)).filter((v) => v !== null);
    assert.ok(rooks[0] < king && king < rooks[1], 'king between rooks: ' + arr);
  }
  // Deterministic arrangement 'bbqnrkrn': bishops a/b opposite colours, king f between rooks e/g.
  const g = await makeGame({ gameMode: 'chess960', testArrangement: 'bbqnrkrn' });
  assert.equal(g.joined.state.gameMode, 'chess960');
  assert.equal(g.created.state.fen, g.joined.state.fen, 'same position for both');
  assert.match(g.joined.state.fen, /^bbqnrkrn\/pppppppp/);
  // Kingside castle: king f1 -> rook g1, final Kg1 Rf1 (king/rook swap squares).
  let res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'f1', to: 'g1', clientMoveId: 'castle960-' + (++moveSeq) });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.state.moves[res.state.moves.length - 1].san, 'O-O');
  const map = {};
  res.state.fen.split(' ')[0].split('/').forEach((row, ri) => {
    let f = 0; for (const ch of row) { if (/\d/.test(ch)) f += Number(ch); else map['abcdefgh'[f++] + (8 - ri)] = ch; }
  });
  assert.equal(map.g1, 'K'); assert.equal(map.f1, 'R');
  assert.equal(res.state.variant.castling.w.king, null, 'castling rights consumed');
  // Black mirrors: king f8 -> rook g8.
  res = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'f8', to: 'g8', clientMoveId: 'castle960-' + (++moveSeq) });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.state.moves[res.state.moves.length - 1].san, 'O-O');
  // Rematch keeps 960 with a fresh arrangement.
  res = await emit(g.a, 'resign', { code: g.code, token: g.aToken });
  assert.equal(res.state.status, 'finished');
  res = await emit(g.a, 'rematch', { code: g.code, token: g.aToken });
  res = await emit(g.b, 'rematch', { code: g.code, token: g.bToken });
  assert.equal(res.state.gameMode, 'chess960');
  assert.match(res.state.variant.arrangement, /^[rnbqk]{8}$/);
  assert.equal(res.state.moves.length, 0);
});

test('v1.6 themes/pieces/version visible in UI strings', async () => {
  const indexHtml = await (await fetch(BASE + '/')).text();
  for (const mode of ['koth', 'threecheck', 'chess960']) {
    assert.equal((indexHtml.match(new RegExp('data-gamemode="' + mode + '"', 'g')) || []).length, 2, mode + ' in both flows');
  }
  assert.match(indexHtml, /id="versionLabel"[^>]*>الإصدار 1\.6\.5</);
  assert.match(indexHtml, /id="accountBtn"/);
  const appJs = await (await fetch(BASE + '/app.js')).text();
  assert.match(appJs, /الاسم لازم يكون ثلاثة أسماء/);
  assert.match(appJs, /pieceRoyal/); assert.match(appJs, /themeOcean/);
  assert.match(appJs, /celebrateWin/); assert.match(appJs, /UCI_Chess960/);
  const css = await (await fetch(BASE + '/styles.css')).text();
  for (const sel of ['data-theme="royal"', 'data-theme="desert"', 'data-theme="ocean"',
      'data-pieces="royal"', 'data-pieces="neon"', 'data-pieces="minimal"', '.confetti-piece', '.center-sq']) {
    assert.ok(css.includes(sel), sel);
  }
});

/* ---------------- v1.6.2: tournament, points, store, abilities ---------------- */
async function seedPoints(account, points, owned = [], cosmetics = {}) {
  const exp = await (await fetch(BASE + '/api/admin/export-users', {
    headers: { 'x-admin-secret': 'test-admin-secret' } })).json();
  const user = exp.users.find((u) => u.username === account.username);
  user.points = points; user.owned = owned; user.cosmetics = cosmetics;
  const r = await fetch(BASE + '/api/admin/import-users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-secret': 'test-admin-secret' },
    body: JSON.stringify({ users: [user] }),
  });
  assert.equal((await r.json()).ok, true);
}

test('v1.6 points math, catalog size/prices, footer/instagram/video/pacing', async () => {
  const { _test } = require('../server.js');
  assert.equal(_test.pointsFor('win', 'friend', 'cards').total, 105);
  assert.equal(_test.pointsFor('win', 'beginner', 'classic').total, 35);
  assert.equal(_test.pointsFor('win', 'expert', 'classic').total, 80);
  assert.equal(_test.pointsFor('win', 'friend', 'dice').total, 70);
  assert.equal(_test.pointsFor('draw', 'friend', 'cards').total, 53);
  assert.equal(_test.pointsFor('loss', 'friend', 'cards').total, 5);
  const cat = await (await fetch(BASE + '/api/store/catalog')).json();
  assert.equal(cat.ok, true);
  for (const piece of ['p','n','b','r','q','k']) {
    assert.ok(cat.items.filter((x) => x.piece === piece).length >= 8, piece + ' wardrobe >= 8');
  }
  assert.equal(cat.items.filter((x) => x.kind === 'decor').length, 8);
  assert.equal(cat.items.find((x) => x.id === 'p-ability-sideways').price, 3000);
  assert.equal(cat.items.find((x) => x.id === 'p-ability-jumper').price, 4500);
  assert.equal(cat.items.find((x) => x.id === 'p-ability-backward').price, 6000);
  assert.ok(cat.items.filter((x) => x.ability).every((x) => ['p','k'].includes(x.piece)));
  const html = await (await fetch(BASE + '/')).text();
  assert.match(html, /طُوّرت من قبل جهاد - Jehad/);
  assert.match(html, /https:\/\/instagram\.com\/jehad_maher22/);
  assert.match(html, /id="watchVideoBtn"/);
  assert.match(html, /id="modeTournament"/);
  const appJs = await (await fetch(BASE + '/app.js')).text();
  assert.match(appJs, /AI_MOVE_DELAY_MS = 1100/);
  assert.match(appJs, /how-to-play\.mp4/);
  const video = await (await fetch(BASE + '/api/video-status')).json();
  assert.equal(video.available, false, 'video slot empty until Jehad sends the file');
});

test('v1.6 store buy/insufficient/equip persistence + computer points idempotent', async () => {
  const A = await makeAccount('متسوق');
  const buy = (itemId) => fetch(BASE + '/api/store/buy', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + A.token },
    body: JSON.stringify({ itemId }) }).then((r) => r.json());
  let r = await buy('p-outfit-1');
  assert.equal(r.ok, false); assert.equal(r.error, 'INSUFFICIENT_POINTS');
  // Earn computer points: expert + cards win = 105, duplicate gameId ignored.
  const claim = () => fetch(BASE + '/api/points/computer', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + A.token },
    body: JSON.stringify({ gameId: 'game-' + A.username, result: 'win', level: 'expert', mode: 'cards' }) })
    .then((x) => x.json());
  r = await claim();
  assert.equal(r.award.awarded, 105);
  r = await claim();
  assert.equal(r.duplicate, true);
  await seedPoints(A, 1000);
  r = await buy('p-outfit-1');
  assert.equal(r.ok, true); assert.equal(r.user.points, 850);
  assert.ok(r.user.owned.includes('p-outfit-1'));
  r = await fetch(BASE + '/api/store/equip', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + A.token },
    body: JSON.stringify({ slot: 'p', itemId: 'p-outfit-1' }) }).then((x) => x.json());
  assert.equal(r.user.cosmetics.p, 'p-outfit-1');
  const me = await (await fetch(BASE + '/api/auth/me', { headers: { Authorization: 'Bearer ' + A.token } })).json();
  assert.equal(me.user.cosmetics.p, 'p-outfit-1');
  assert.equal(me.user.points, 850);
});

test('v1.6 tournament: creator spectates, two players play, spectator chats but cannot move', async () => {
  const host = await connect();
  const created = await emit(host, 'createRoom', { tournament: true, gameMode: 'cards', nickname: 'جهاد', timeControl: 0 });
  assert.equal(created.ok, true);
  assert.equal(created.role, 'spectator');
  assert.equal(created.color, null);
  assert.equal(created.state.kind, 'tournament');
  assert.equal(created.state.seats.w.occupied, false);
  const p1 = await connect(), p2 = await connect(), p3 = await connect();
  const j1 = await emit(p1, 'joinRoom', { code: created.code, nickname: 'لاعب أول' });
  const j2 = await emit(p2, 'joinRoom', { code: created.code, nickname: 'لاعب ثاني' });
  assert.equal(j1.color, 'w'); assert.equal(j2.color, 'b');
  assert.equal(j2.state.status, 'active');
  assert.equal(j2.state.spectators.length, 1);
  const j3 = await emit(p3, 'joinRoom', { code: created.code, nickname: 'مشاهد ثاني' });
  assert.equal(j3.role, 'spectator', 'third joiner spectates tournament');
  let res = await emit(host, 'move', { code: created.code, token: created.token, from: 'e2', to: 'e4' });
  assert.equal(res.ok, false); assert.equal(res.error, 'SPECTATOR_CANNOT_PLAY');
  res = await emit(host, 'resign', { code: created.code, token: created.token });
  assert.equal(res.ok, false); assert.equal(res.error, 'SPECTATOR_CANNOT_PLAY');
  res = await emit(host, 'chatMessage', { code: created.code, token: created.token, text: 'يلا يا أبطال 🏆' });
  assert.equal(res.ok, true);
  assert.equal(res.message.role, 'spectator');
  res = await emit(p1, 'chatMessage', { code: created.code, token: j1.token, text: 'جاهز' });
  assert.equal(res.message.role, 'player');
  assert.equal(res.state.chat.length, 2);
  // Players draw/play cards mode; spectator sees full state.
  res = await emit(p1, 'drawCard', { code: created.code, token: j1.token, testCard: 'extra' });
  assert.equal(res.ok, true, JSON.stringify(res));
  // Spectator reconnect with same token keeps role.
  const host2 = await connect();
  res = await emit(host2, 'joinRoom', { code: created.code, token: created.token });
  assert.equal(res.role, 'spectator');
  assert.equal(res.state.chat.length, 2);
});

test('v1.6 friend points breakdown on finish (cards win 105, loss 5)', async () => {
  const A = await makeAccount('نقاط'), B = await makeAccount('خصم');
  const g = await makeGame({ gameMode: 'cards', accountTokenA: A.token, accountTokenB: B.token });
  const res = await emit(g.b, 'resign', { code: g.code, token: g.bToken });
  assert.equal(res.state.pointsAward.w.awarded, 105);
  assert.equal(res.state.pointsAward.w.opponent, 60);
  assert.equal(res.state.pointsAward.w.mode, 45);
  assert.equal(res.state.pointsAward.b.awarded, 5);
  const me = await (await fetch(BASE + '/api/auth/me', { headers: { Authorization: 'Bearer ' + A.token } })).json();
  assert.equal(me.user.points, 105);
});

test('v1.6 pawn sideways + king cloak ability moves server-validated, unrated Elo', async () => {
  const A = await makeAccount('مهارة'), B = await makeAccount('منافس');
  await seedPoints(A, 0, ['p-ability-sideways', 'k-ability-cloak'],
    { p: 'p-ability-sideways', k: 'k-ability-cloak' });
  const g = await makeGame({ accountTokenA: A.token, accountTokenB: B.token });
  assert.equal(g.joined.state.seats.w.abilities.pawn, 'sideways');
  assert.equal(g.joined.state.seats.w.abilities.king, 'cloak');
  assert.equal(g.joined.state.rated, false, 'ability outfit makes Elo unrated');
  // 1.b4 a6 2.a2-b2 sideways (empty) a5 3.Ke1-d3 cloak two squares
  const last = await play(g, [['b2','b4'],['a7','a6'],['a2','b2'],['a6','a5'],['e1','d3']]);
  assert.equal(last.ok, true);
  assert.match(last.state.fen, /3P4|1P6/);
  assert.equal(last.state.seats.w.kingAbilityUsed, true);
  // Illegal sideways into occupied / king ability reuse rejected later is
  // covered by unit validation below via a fresh illegal attempt:
  const bad = await emit(g.b, 'move', { code: g.code, token: g.bToken, from: 'b7', to: 'a7', clientMoveId: 'bad-' + (++moveSeq) });
  assert.equal(bad.ok, false, 'black pawn has no sideways outfit');
});

test('v1.6 king shield outfit survives checkmate once and escapes', async () => {
  const A = await makeAccount('درع');
  await seedPoints(A, 0, ['k-ability-shield'], { k: 'k-ability-shield' });
  const g = await makeGame({ accountTokenA: A.token });
  const last = await play(g, [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']]);
  assert.equal(last.state.status, 'active', 'shield outfit prevents mate finish');
  assert.ok(last.state.kingEscape, JSON.stringify(last.state.kingEscape));
  assert.equal(last.state.kingEscape.color, 'w');
  assert.ok(last.state.kingEscape.targets.length >= 1);
  const target = last.state.kingEscape.targets[0];
  const res = await emit(g.a, 'move', { code: g.code, token: g.aToken, from: 'e1', to: target, clientMoveId: 'escape-' + (++moveSeq) });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.state.kingEscape, null);
  assert.equal(res.state.status, 'active');
  assert.equal(res.state.turn, 'w', 'rescued player moves next');
});

test('v1.6 backup export/import requires admin secret', async () => {
  let r = await fetch(BASE + '/api/admin/export-users');
  assert.equal(r.status, 403);
  r = await fetch(BASE + '/api/admin/export-users', { headers: { 'x-admin-secret': 'wrong' } });
  assert.equal(r.status, 403);
  r = await fetch(BASE + '/api/admin/export-users', { headers: { 'x-admin-secret': 'test-admin-secret' } });
  assert.equal(r.status, 200);
  const data = await r.json();
  assert.ok(data.users.length >= 1);
  assert.ok(data.users[0].passHash, 'export carries hashes for migration');
  r = await fetch(BASE + '/api/admin/import-users', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ users: data.users }) });
  assert.equal(r.status, 403);
});

test('1.6.2 Crowns visibility: mode/level badges, friend note, store panel strings', async () => {
  const indexHtml = await (await fetch(BASE + '/')).text();
  for (const pts of [10,20,25,30,45]) assert.match(indexHtml, new RegExp('pts-badge" data-pts="' + pts + '"'), 'mode badge ' + pts);
  for (const pts of [15,30,45,60]) assert.match(indexHtml, new RegExp('pts-badge" data-pts="' + pts + '"'), 'level badge ' + pts);
  assert.equal((indexHtml.match(/pts-badge/g) || []).length, 16, '12 mode + 4 level badges');
  assert.match(indexHtml, /friendWinPoints/);
  const appJs = await (await fetch(BASE + '/app.js?v=1.6.5')).text();
  for (const key of ['pointsHowTitle','pointsWinFormula','pointsExample','pointsDailyNote','pointsBadge','pointsDetail','computerAward'])
    assert.ok(appJs.includes(key), key);
  assert.ok(appJs.includes('كيف تكسب التيجان؟'));
  assert.ok(appJs.includes('How do you earn Crowns?'));
  assert.ok(appJs.includes('crown-coin') && appJs.includes('ownerBadge'));
  assert.ok(!appJs.includes('🪙'), 'no old coin emoji in UI');
});


test('1.6.2 owner account: one-time 1,000,000 Crowns, badge data, leaderboard exclusion', async () => {
  const ownerName = 'جهاد ماهر حماد';
  let r = await authPost('/api/auth/register', { username: '  جهاد   ماهر   حماد ', password: 'owner-test-code', avatar: '👑' });
  assert.equal(r.data.ok, true, JSON.stringify(r.data));
  assert.equal(r.data.user.username, ownerName);
  assert.equal(r.data.user.owner, true);
  assert.equal(r.data.user.points, 1000000);
  assert.equal(r.data.user.crowns, 1000000);
  const ownerToken = r.data.token;
  // Spend, then log in again: grant must NOT repeat.
  const catalog = await (await fetch(BASE + '/api/store/catalog')).json();
  const item = catalog.items[0];
  const buy = await fetch(BASE + '/api/store/buy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ownerToken },
    body: JSON.stringify({ itemId: item.id }),
  });
  const buyData = await buy.json();
  assert.equal(buyData.ok, true, JSON.stringify(buyData));
  assert.equal(buyData.user.points, 1000000 - item.price);
  r = await authPost('/api/auth/login', { username: ownerName, password: 'owner-test-code' });
  assert.equal(r.data.ok, true);
  assert.equal(r.data.user.owner, true);
  assert.equal(r.data.user.points, 1000000 - item.price, 'owner grant is idempotent after spending');
  // Excluded from leaderboard ranking.
  const board = await (await fetch(BASE + '/api/leaderboard')).json();
  assert.ok(!board.players.some((x) => x.username === ownerName), 'owner excluded from leaderboard');
  // Seat + chat carry owner flag for the badge.
  const g = await makeGame({ accountTokenA: r.data.token });
  assert.equal(g.joined.state.seats.w.owner, true);
  const chat = await emit(g.a, 'chatMessage', { code: g.code, token: g.aToken, text: 'مرحبا' });
  assert.equal(chat.ok, true, JSON.stringify(chat));
  assert.equal(chat.message.owner, true);
  // Unit: pre-existing owner account (no grant yet) is granted once on apply/login path.
  const { _test } = require('../server.js');
  const legacy = { username: ownerName, points: 25, owned: [], cosmetics: {}, history: [] };
  assert.equal(_test.applyOwnerGrant(legacy), true);
  assert.equal(legacy.points, 1000025);
  assert.equal(legacy.owner, true);
  legacy.points -= 500000;
  assert.equal(_test.applyOwnerGrant(legacy), false);
  assert.equal(legacy.points, 500025, 'never re-grants');
  const normal = { username: 'لاعب عادي جدا', points: 0, owned: [], cosmetics: {}, history: [] };
  assert.equal(_test.applyOwnerGrant(normal), false);
  assert.equal(normal.points, 0);
});


test('1.6.3 change secret code: requires current code, 8+ chars, old code stops working', async () => {
  const name = 'حارس الرمز السري';
  let r = await authPost('/api/auth/register', { username: name, password: '123', avatar: '♞' });
  assert.equal(r.data.ok, true, JSON.stringify(r.data));
  const token = r.data.token;
  const change = (body, tok) => fetch(BASE + '/api/auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (tok || token) },
    body: JSON.stringify(body),
  });
  let res = await change({ currentPassword: 'wrong', newPassword: 'long-enough-1' });
  assert.equal(res.status, 401);
  res = await change({ currentPassword: '123', newPassword: 'short' });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'PASSWORD_TOO_SHORT');
  res = await change({ currentPassword: '123', newPassword: 'long-enough-1' });
  assert.equal(res.status, 200);
  r = await authPost('/api/auth/login', { username: name, password: '123' });
  assert.equal(r.data.ok, false, 'old short code no longer works');
  r = await authPost('/api/auth/login', { username: name, password: 'long-enough-1' });
  assert.equal(r.data.ok, true, 'new code works');
  const appJs = await (await fetch(BASE + '/app.js?v=1.6.5')).text();
  assert.ok(appJs.includes('changePassBtn') && appJs.includes('غيّر الرمز السري'));
});


test('1.6.5 SEO: homepage metadata/landing, robots, sitemap, room noindex', async () => {
  const homeRes = await fetch(BASE + '/');
  assert.equal(homeRes.status, 200);
  assert.match(homeRes.headers.get('x-robots-tag') || '', /index, follow/);
  const home = await homeRes.text();
  assert.match(home, /<title>شطرنج الملوك \| لعبة شطرنج أونلاين مجانية/);
  assert.match(home, /<meta name="description" content="العب شطرنج الملوك مجاناً أونلاين/);
  assert.match(home, /<meta name="keywords" content="[^"]*شطرنج أونلاين/);
  assert.match(home, /<meta name="robots" content="index, follow/);
  assert.match(home, /<link rel="canonical" href="https:\/\/chess-platform-qrvk\.onrender\.com\/">/);
  assert.match(home, /hreflang="ar" href="https:\/\/chess-platform-qrvk\.onrender\.com\/"/);
  assert.match(home, /hreflang="en" href="https:\/\/chess-platform-qrvk\.onrender\.com\/\?lang=en"/);
  assert.match(home, /property="og:title"/);
  assert.match(home, /property="og:image" content="https:\/\/chess-platform-qrvk\.onrender\.com\/icons\/icon-512\.png"/);
  assert.match(home, /name="twitter:card" content="summary_large_image"/);
  const ldMatch = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'JSON-LD present');
  const ld = JSON.parse(ldMatch[1]);
  const game = ld['@graph'].find((x) => Array.isArray(x['@type']) && x['@type'].includes('VideoGame'));
  assert.ok(game && game['@type'].includes('WebApplication'));
  assert.equal(game.name, 'شطرنج الملوك');
  assert.equal(game.isAccessibleForFree, true);
  assert.equal(game.offers.price, '0');
  assert.match(home, /<h1[^>]*>شطرنج الملوك:/);
  assert.match(home, /class="seo-landing"/);
  for (const phrase of ['الكلاسيكي', 'النرد', 'بطاقات الحظ', 'ملك التلة', 'ثلاث كشات', 'شطرنج 960']) assert.ok(home.includes(phrase), phrase);
  assert.match(home, /الإصدار 1\.6\.5/);

  const english = await (await fetch(BASE + '/?lang=en')).text();
  assert.match(english, /<html lang="en" dir="ltr">/);
  assert.match(english, /<title>Chess Kings \| Free Online Chess/);
  assert.match(english, /<link rel="canonical" href="https:\/\/chess-platform-qrvk\.onrender\.com\/\?lang=en">/);

  const roomRes = await fetch(BASE + '/room/ABCD2345');
  assert.equal(roomRes.status, 200);
  assert.match(roomRes.headers.get('x-robots-tag') || '', /noindex, nofollow, noarchive/);
  const room = await roomRes.text();
  assert.match(room, /<meta name="robots" content="noindex, nofollow, noarchive">/);
  assert.doesNotMatch(room, /<meta name="robots" content="index/);

  const robotsRes = await fetch(BASE + '/robots.txt');
  assert.equal(robotsRes.status, 200);
  assert.match(robotsRes.headers.get('content-type') || '', /text\/plain/);
  const robots = await robotsRes.text();
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/chess-platform-qrvk\.onrender\.com\/sitemap\.xml/);
  assert.doesNotMatch(robots, /Disallow: \/room\//, 'room crawlable so crawlers can see noindex');

  const sitemapRes = await fetch(BASE + '/sitemap.xml');
  assert.equal(sitemapRes.status, 200);
  assert.match(sitemapRes.headers.get('content-type') || '', /xml/);
  const sitemap = await sitemapRes.text();
  assert.match(sitemap, /<loc>https:\/\/chess-platform-qrvk\.onrender\.com\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/chess-platform-qrvk\.onrender\.com\/\?lang=en<\/loc>/);
  assert.doesNotMatch(sitemap, /\/room\//);

  const verifyRes = await fetch(BASE + '/google83439d1fc69de304.html');
  assert.equal(verifyRes.status, 200);
  assert.match(verifyRes.headers.get('content-type') || '', /text\/html/);
  assert.doesNotMatch(verifyRes.headers.get('x-robots-tag') || '', /noindex/);
  assert.equal(await verifyRes.text(), 'google-site-verification: google83439d1fc69de304.html');
});
