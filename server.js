'use strict';
/**
 * Chess Platform server — server-authoritative multiplayer.
 * Storage: PostgreSQL when DATABASE_URL is set, otherwise atomic JSON file.
 * Engine help is transparent only: computer mode, post-game analysis, and a
 * clearly visible in-game AI toggle in friend mode that BOTH players see.
 * There is deliberately no hidden assistance of any kind.
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const http = require('http');
const { Server } = require('socket.io');
const { Chess } = require('chess.js');

const PORT = process.env.PORT || 3000;
const IS_TEST = process.env.NODE_ENV === 'test';
const ALLOWED_CLOCKS = IS_TEST ? [0, 2, 60, 180, 300, 600] : [0, 60, 180, 300, 600];
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/* ---------------- storage ---------------- */
class JsonStore {
  constructor(file) {
    this.file = file;
    this.rooms = new Map();
    try {
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const r of raw.rooms || []) this.rooms.set(r.code, r);
    } catch { /* fresh */ }
    this.queue = Promise.resolve();
  }
  async init() {}
  get(code) { return this.rooms.get(code) || null; }
  all() { return [...this.rooms.values()]; }
  persist() {
    const snapshot = JSON.stringify({ rooms: [...this.rooms.values()] });
    this.queue = this.queue.then(async () => {
      await fs.promises.mkdir(path.dirname(this.file), { recursive: true });
      const tmp = this.file + '.tmp';
      await fs.promises.writeFile(tmp, snapshot);
      await fs.promises.rename(tmp, this.file);
    });
    return this.queue;
  }
  async save(room) { this.rooms.set(room.code, room); return this.persist(); }
  async remove(code) { this.rooms.delete(code); return this.persist(); }
}

class PgStore {
  constructor(url) {
    const { Pool } = require('pg');
    this.pool = new Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false } });
    this.rooms = new Map();
  }
  async init() {
    await this.pool.query(`CREATE TABLE IF NOT EXISTS rooms (
      code TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
    const { rows } = await this.pool.query('SELECT data FROM rooms');
    for (const row of rows) this.rooms.set(row.data.code, row.data);
  }
  get(code) { return this.rooms.get(code) || null; }
  all() { return [...this.rooms.values()]; }
  async save(room) {
    this.rooms.set(room.code, room);
    await this.pool.query(
      `INSERT INTO rooms(code,data,updated_at) VALUES($1,$2,now())
       ON CONFLICT(code) DO UPDATE SET data=EXCLUDED.data, updated_at=now()`,
      [room.code, JSON.stringify(room)]);
  }
  async remove(code) {
    this.rooms.delete(code);
    await this.pool.query('DELETE FROM rooms WHERE code=$1', [code]);
  }
}

const store = process.env.DATABASE_URL
  ? new PgStore(process.env.DATABASE_URL)
  : new JsonStore(process.env.DATA_FILE || path.join(__dirname, 'data', 'rooms.json'));

/* ---------------- helpers ---------------- */
const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
const newToken = () => crypto.randomBytes(32).toString('base64url');
function newCode() {
  let code;
  do {
    code = Array.from(crypto.randomBytes(8), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
  } while (store.get(code));
  return code;
}
const cleanNickname = (n) => (typeof n === 'string' ? n.trim().slice(0, 24) : '');
const other = (c) => (c === 'w' ? 'b' : 'w');
const AI_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];
const cleanAiLevel = (l) => (AI_LEVELS.includes(l) ? l : 'intermediate');
/** Transparent in-game AI state for a seat (visible to BOTH players). */
function aiFields(payload = {}) {
  return {
    aiOptIn: payload.aiOptIn === true,
    aiActive: false,
    aiLevel: cleanAiLevel(payload.aiLevel),
  };
}
function ensureAiFields(seat) {
  if (!seat) return seat;
  if (typeof seat.aiOptIn !== 'boolean') seat.aiOptIn = false;
  if (typeof seat.aiActive !== 'boolean') seat.aiActive = false;
  seat.aiLevel = cleanAiLevel(seat.aiLevel);
  if (!seat.aiOptIn) seat.aiActive = false;
  return seat;
}

function chessOf(room) {
  const chess = new Chess();
  for (const m of room.moves) chess.move({ from: m.from, to: m.to, promotion: m.promotion || undefined });
  return chess;
}

/** Remaining clock ms for both sides at `now` (server-authoritative). */
function clockSnapshot(room, now = Date.now()) {
  const c = room.clock;
  if (!c || !c.initialMs) return { initialMs: 0, whiteMs: null, blackMs: null, running: null, serverNow: now };
  let { whiteMs, blackMs } = c;
  if (c.running && room.status === 'active' && c.lastTickAt) {
    const elapsed = Math.max(0, now - c.lastTickAt);
    if (c.running === 'w') whiteMs -= elapsed; else blackMs -= elapsed;
  }
  return { initialMs: c.initialMs, whiteMs: Math.max(0, whiteMs), blackMs: Math.max(0, blackMs), running: room.status === 'active' ? c.running : null, serverNow: now };
}

function settleClock(room, now = Date.now()) {
  const snap = clockSnapshot(room, now);
  if (room.clock && room.clock.initialMs) {
    room.clock.whiteMs = snap.whiteMs;
    room.clock.blackMs = snap.blackMs;
    room.clock.lastTickAt = now;
  }
  return snap;
}

function publicState(room, yourColor) {
  const chess = chessOf(room);
  return {
    code: room.code,
    status: room.status,
    fen: chess.fen(),
    pgn: chess.pgn(),
    moves: room.moves.map((m) => ({ color: m.color, from: m.from, to: m.to, san: m.san, promotion: m.promotion || null })),
    turn: chess.turn(),
    inCheck: chess.inCheck(),
    version: room.version,
    yourColor: yourColor || null,
    seats: {
      w: seatView(room.seats.w),
      b: seatView(room.seats.b),
    },
    result: room.result,
    drawOffer: room.drawOffer,
    rematchOffer: room.rematchOffer,
    clock: clockSnapshot(room),
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
  };
}
function seatView(seat) {
  if (!seat) return { occupied: false, connected: false, nickname: '', aiOptIn: false, aiActive: false, aiLevel: 'intermediate' };
  ensureAiFields(seat);
  return {
    occupied: true, connected: !!seat.connected, nickname: seat.nickname || '',
    aiOptIn: seat.aiOptIn, aiActive: seat.aiActive, aiLevel: seat.aiLevel,
  };
}

function finishIfEnded(room, chess) {
  if (chess.isCheckmate()) {
    room.status = 'finished';
    room.result = { winner: other(chess.turn()), reason: 'checkmate' };
  } else if (chess.isStalemate()) {
    room.status = 'finished'; room.result = { winner: null, reason: 'stalemate' };
  } else if (chess.isInsufficientMaterial()) {
    room.status = 'finished'; room.result = { winner: null, reason: 'insufficient' };
  } else if (chess.isThreefoldRepetition()) {
    room.status = 'finished'; room.result = { winner: null, reason: 'threefold' };
  } else if (chess.isDraw()) {
    room.status = 'finished'; room.result = { winner: null, reason: 'fifty' };
  }
  if (room.status === 'finished' && room.clock) room.clock.running = null;
}

/* ---------------- app ---------------- */
const app = express();
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'wasm-unsafe-eval'"],
      workerSrc: ["'self'", 'blob:'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'ws:', 'wss:'],
    },
  },
}));
app.use(express.json({ limit: '32kb' }));

const vendor = (rel) => path.join(__dirname, 'node_modules', rel);
app.get('/vendor/chess.js', (req, res) => res.sendFile(vendor('chess.js/dist/esm/chess.js')));
app.get('/vendor/stockfish.wasm.js', (req, res) => res.sendFile(vendor('stockfish.js/stockfish.wasm.js')));
app.get('/vendor/stockfish.wasm', (req, res) => res.type('application/wasm').sendFile(vendor('stockfish.js/stockfish.wasm')));
app.get('/vendor/stockfish.js', (req, res) => res.sendFile(vendor('stockfish.js/stockfish.js')));

app.get('/healthz', (req, res) => res.json({ ok: true, rooms: store.all().length, storage: process.env.DATABASE_URL ? 'postgres' : 'json' }));
app.get('/api/rooms/:code', (req, res) => {
  const room = store.get(String(req.params.code || '').toUpperCase());
  if (!room) return res.status(404).json({ ok: false, error: 'ROOM_NOT_FOUND' });
  res.json({ ok: true, code: room.code, status: room.status, players: [room.seats.w, room.seats.b].filter(Boolean).length });
});
app.use(express.static(path.join(__dirname, 'public'), { maxAge: IS_TEST ? 0 : '1h' }));
app.get('/room/:code', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get(/.*/, (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const server = http.createServer(app);
const io = new Server(server, { pingInterval: 10000, pingTimeout: 20000 });

/* rate limiting (per IP, in-memory) */
const buckets = new Map();
function rateLimited(ip, key, limit, windowMs = 60000) {
  const id = ip + ':' + key;
  const now = Date.now();
  const arr = (buckets.get(id) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) { buckets.set(id, arr); return true; }
  arr.push(now); buckets.set(id, arr); return false;
}

/* per-room serialisation so simultaneous moves cannot corrupt state */
const roomLocks = new Map();
function withRoom(code, fn) {
  const prev = roomLocks.get(code) || Promise.resolve();
  const run = prev.then(fn, fn);
  roomLocks.set(code, run.catch(() => {}));
  return run;
}

async function broadcast(room) {
  const sockets = await io.in(room.code).fetchSockets();
  for (const s of sockets) s.emit('state', publicState(room, s.data.color));
}
async function persistAndBroadcast(room) {
  room.updatedAt = Date.now();
  await store.save(room);
  await broadcast(room);
}

function seatOfToken(room, token) {
  if (!token) return null;
  const h = hashToken(token);
  if (room.seats.w && room.seats.w.tokenHash === h) return 'w';
  if (room.seats.b && room.seats.b.tokenHash === h) return 'b';
  return null;
}
const err = (ack, error) => { if (typeof ack === 'function') ack({ ok: false, error }); };
const ok = (ack, data) => { if (typeof ack === 'function') ack({ ok: true, ...data }); };

io.on('connection', (socket) => {
  const ip = socket.handshake.address || 'unknown';

  socket.on('createRoom', async (payload = {}, ack) => {
    try {
      if (rateLimited(ip, 'create', 20)) return err(ack, 'RATE_LIMITED');
      const clockSec = ALLOWED_CLOCKS.includes(Number(payload.timeControl)) ? Number(payload.timeControl) : 0;
      let color = payload.color === 'b' ? 'b' : payload.color === 'random' ? (crypto.randomBytes(1)[0] % 2 ? 'b' : 'w') : 'w';
      const code = newCode();
      const token = newToken();
      const room = {
        code, createdAt: Date.now(), updatedAt: Date.now(),
        status: 'waiting', moves: [], version: 0,
        seats: { w: null, b: null },
        result: null, drawOffer: null, rematchOffer: null,
        processedMoveIds: [],
        clock: { initialMs: clockSec * 1000, whiteMs: clockSec * 1000, blackMs: clockSec * 1000, running: null, lastTickAt: null },
      };
      room.seats[color] = { tokenHash: hashToken(token), nickname: cleanNickname(payload.nickname), connected: true, socketId: socket.id, ...aiFields(payload) };
      await store.save(room);
      socket.join(code); socket.data.code = code; socket.data.color = color;
      ok(ack, { code, token, color, state: publicState(room, color) });
    } catch (e) { console.error(e); err(ack, 'SERVER_ERROR'); }
  });

  socket.on('joinRoom', async (payload = {}, ack) => {
    try {
      const code = String(payload.code || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{8}$/.test(code)) return err(ack, 'ROOM_NOT_FOUND');
      await withRoom(code, async () => {
        const room = store.get(code);
        if (!room) return err(ack, 'ROOM_NOT_FOUND');
        let color = seatOfToken(room, payload.token);
        let token = payload.token;
        if (!color) {
          if (rateLimited(ip, 'join', 40)) return err(ack, 'RATE_LIMITED');
          color = !room.seats.w ? 'w' : !room.seats.b ? 'b' : null;
          if (!color) return err(ack, 'ROOM_FULL');
          token = newToken();
          room.seats[color] = { tokenHash: hashToken(token), nickname: cleanNickname(payload.nickname), connected: true, socketId: socket.id, ...aiFields(payload) };
        } else {
          room.seats[color].connected = true;
          room.seats[color].socketId = socket.id;
          ensureAiFields(room.seats[color]);
          if (payload.nickname) room.seats[color].nickname = cleanNickname(payload.nickname);
          // Opting in from the join screen also applies when reclaiming a seat.
          if (payload.aiOptIn === true) room.seats[color].aiOptIn = true;
          if (payload.aiLevel !== undefined) room.seats[color].aiLevel = cleanAiLevel(payload.aiLevel);
        }
        if (room.seats.w && room.seats.b && room.status === 'waiting') {
          room.status = 'active';
          if (room.clock.initialMs) { room.clock.running = 'w'; room.clock.lastTickAt = Date.now(); }
        }
        socket.join(code); socket.data.code = code; socket.data.color = color;
        await persistAndBroadcast(room);
        ok(ack, { code, token, color, state: publicState(room, color) });
      });
    } catch (e) { console.error(e); err(ack, 'SERVER_ERROR'); }
  });

  async function authed(payload, ack, fn) {
    const code = String(payload.code || socket.data.code || '').toUpperCase();
    await withRoom(code, async () => {
      const room = store.get(code);
      if (!room) return err(ack, 'ROOM_NOT_FOUND');
      const color = seatOfToken(room, payload.token);
      if (!color) return err(ack, 'NOT_A_PLAYER');
      await fn(room, color);
    }).catch((e) => { console.error(e); err(ack, 'SERVER_ERROR'); });
  }

  socket.on('move', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    const clientMoveId = String(payload.clientMoveId || '').slice(0, 64);
    if (clientMoveId && room.processedMoveIds.includes(clientMoveId)) {
      return ok(ack, { duplicate: true, state: publicState(room, color) });
    }
    if (room.status !== 'active') return err(ack, 'GAME_NOT_ACTIVE');
    const chess = chessOf(room);
    if (chess.turn() !== color) return err(ack, 'NOT_YOUR_TURN');
    // clock timeout check before accepting the move
    const snap = settleClock(room);
    if (room.clock.initialMs && ((color === 'w' && snap.whiteMs <= 0) || (color === 'b' && snap.blackMs <= 0))) {
      room.status = 'finished';
      room.result = { winner: other(color), reason: 'timeout' };
      room.clock.running = null; room.version++;
      await persistAndBroadcast(room);
      return err(ack, 'TIMEOUT');
    }
    let move;
    try {
      move = chess.move({ from: payload.from, to: payload.to, promotion: payload.promotion || undefined });
    } catch { move = null; }
    if (!move) return err(ack, 'ILLEGAL_MOVE');
    room.moves.push({ color, from: move.from, to: move.to, san: move.san, promotion: move.promotion || null });
    if (clientMoveId) {
      room.processedMoveIds.push(clientMoveId);
      if (room.processedMoveIds.length > 200) room.processedMoveIds = room.processedMoveIds.slice(-200);
    }
    room.drawOffer = null;
    room.version++;
    if (room.clock.initialMs) { room.clock.running = chess.turn(); room.clock.lastTickAt = Date.now(); }
    finishIfEnded(room, chess);
    await persistAndBroadcast(room);
    ok(ack, { state: publicState(room, color) });
  }));

  socket.on('resign', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    if (room.status !== 'active' && room.status !== 'waiting') return err(ack, 'GAME_NOT_ACTIVE');
    settleClock(room);
    room.status = 'finished';
    room.result = { winner: other(color), reason: 'resign' };
    if (room.clock) room.clock.running = null;
    room.version++;
    await persistAndBroadcast(room);
    ok(ack, { state: publicState(room, color) });
  }));

  socket.on('drawOffer', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    if (room.status !== 'active') return err(ack, 'GAME_NOT_ACTIVE');
    room.drawOffer = color; room.version++;
    await persistAndBroadcast(room);
    ok(ack, { state: publicState(room, color) });
  }));

  socket.on('drawRespond', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    if (room.status !== 'active' || !room.drawOffer || room.drawOffer === color) return err(ack, 'NO_DRAW_OFFER');
    if (payload.accept) {
      settleClock(room);
      room.status = 'finished';
      room.result = { winner: null, reason: 'agreement' };
      if (room.clock) room.clock.running = null;
    }
    room.drawOffer = null; room.version++;
    await persistAndBroadcast(room);
    ok(ack, { state: publicState(room, color) });
  }));

  socket.on('rematch', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    if (room.status !== 'finished') return err(ack, 'GAME_NOT_FINISHED');
    if (!room.rematchOffer) {
      room.rematchOffer = color; room.version++;
      await persistAndBroadcast(room);
      return ok(ack, { state: publicState(room, color) });
    }
    if (room.rematchOffer === color) return ok(ack, { state: publicState(room, color) });
    // both agreed: reset, swap colours (seats keep their tokens)
    const tmp = room.seats.w; room.seats.w = room.seats.b; room.seats.b = tmp;
    for (const c of ['w', 'b']) if (room.seats[c]) { ensureAiFields(room.seats[c]); room.seats[c].aiActive = false; }
    room.moves = []; room.result = null; room.drawOffer = null; room.rematchOffer = null;
    room.processedMoveIds = [];
    room.status = room.seats.w && room.seats.b ? 'active' : 'waiting';
    const init = room.clock ? room.clock.initialMs : 0;
    room.clock = { initialMs: init, whiteMs: init, blackMs: init, running: init && room.status === 'active' ? 'w' : null, lastTickAt: Date.now() };
    room.version++;
    // update socket colour mapping for everyone in the room
    const sockets = await io.in(room.code).fetchSockets();
    for (const s of sockets) if (s.data.color) s.data.color = other(s.data.color);
    await persistAndBroadcast(room);
    ok(ack, { state: publicState(room, other(color)) });
  }));

  socket.on('rematchDecline', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    if (room.rematchOffer && room.rematchOffer !== color) {
      room.rematchOffer = null; room.version++;
      await persistAndBroadcast(room);
    }
    ok(ack, { state: publicState(room, color) });
  }));

  // Transparent in-game AI toggle: a player may only control their OWN seat,
  // and the resulting state is broadcast to both players (never hidden).
  socket.on('setAi', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    const target = payload.targetColor || payload.color;
    if (target && target !== color) return err(ack, 'AI_NOT_OWN_SEAT');
    const seat = ensureAiFields(room.seats[color]);
    if (payload.aiLevel !== undefined && !AI_LEVELS.includes(payload.aiLevel)) return err(ack, 'INVALID_AI_LEVEL');
    const wasOptIn = seat.aiOptIn;
    const wasActive = seat.aiActive;
    if (payload.aiOptIn !== undefined) seat.aiOptIn = payload.aiOptIn === true;
    if (payload.aiLevel !== undefined) seat.aiLevel = payload.aiLevel;
    if (payload.aiActive !== undefined) {
      if (payload.aiActive === true && !seat.aiOptIn) return err(ack, 'AI_NOT_ENABLED');
      seat.aiActive = payload.aiActive === true;
    }
    if (!seat.aiOptIn) seat.aiActive = false;
    room.version++;
    await persistAndBroadcast(room);
    io.in(room.code).emit('aiToggle', {
      code: room.code, color,
      aiOptIn: seat.aiOptIn, aiActive: seat.aiActive, aiLevel: seat.aiLevel,
      changed: wasActive !== seat.aiActive ? 'active' : wasOptIn !== seat.aiOptIn ? 'optIn' : 'level',
    });
    ok(ack, { state: publicState(room, color) });
  }));

  socket.on('setNickname', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    room.seats[color].nickname = cleanNickname(payload.nickname);
    await persistAndBroadcast(room);
    ok(ack, { state: publicState(room, color) });
  }));

  socket.on('disconnect', async () => {
    const { code, color } = socket.data;
    if (!code || !color) return;
    await withRoom(code, async () => {
      const room = store.get(code);
      if (!room || !room.seats[color]) return;
      if (room.seats[color].socketId === socket.id) {
        room.seats[color].connected = false;
        await persistAndBroadcast(room);
      }
    }).catch(() => {});
  });
});

/* clock timeout watcher + stale room cleanup */
setInterval(async () => {
  const now = Date.now();
  for (const room of store.all()) {
    if (room.status === 'active' && room.clock && room.clock.initialMs && room.clock.running) {
      const snap = clockSnapshot(room, now);
      const remaining = room.clock.running === 'w' ? snap.whiteMs : snap.blackMs;
      if (remaining <= 0) {
        await withRoom(room.code, async () => {
          const r = store.get(room.code);
          if (!r || r.status !== 'active') return;
          settleClock(r, now);
          r.status = 'finished';
          r.result = { winner: other(r.clock.running), reason: 'timeout' };
          r.clock.running = null; r.version++;
          await persistAndBroadcast(r);
        }).catch(() => {});
      }
    }
    if (room.status !== 'active' && now - room.updatedAt > 7 * 24 * 3600 * 1000) {
      store.remove(room.code).catch(() => {});
    }
  }
}, 1000).unref();

async function start() {
  await store.init();
  // seats restored from disk are not connected until their socket returns
  for (const room of store.all()) {
    for (const c of ['w', 'b']) if (room.seats[c]) room.seats[c].connected = false;
  }
  server.listen(PORT, () => console.log(`Chess platform listening on :${PORT} (storage: ${process.env.DATABASE_URL ? 'postgres' : 'json file'})`));
}
if (require.main === module) start().catch((e) => { console.error(e); process.exit(1); });

module.exports = { app, server, io, store, start };
