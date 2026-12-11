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

const START_FEN = new Chess().fen();
const GAME_MODES = ['classic', 'dice'];
const cleanGameMode = (m) => (GAME_MODES.includes(m) ? m : 'classic');
function freshDice() {
  return { phase: 'awaiting_roll', turnColor: 'w', value: null, remaining: 0, rollId: 0 };
}
/** Normalise rooms created before dice mode existed (they default to classic). */
function ensureRoomFields(room) {
  room.gameMode = cleanGameMode(room.gameMode);
  if (!room.fen) {
    const chess = new Chess();
    for (const m of room.moves || []) {
      try { chess.move({ from: m.from, to: m.to, promotion: m.promotion || undefined }); } catch { break; }
    }
    room.fen = chess.fen();
  }
  if (room.gameMode === 'dice') {
    if (!room.dice || typeof room.dice !== 'object') room.dice = freshDice();
    if (!['awaiting_roll', 'moving'].includes(room.dice.phase)) room.dice.phase = 'awaiting_roll';
    if (!['w', 'b'].includes(room.dice.turnColor)) room.dice.turnColor = room.fen.split(' ')[1] || 'w';
    room.dice.remaining = Math.max(0, Math.min(6, Number(room.dice.remaining) || 0));
    if (room.dice.phase === 'moving' && room.dice.remaining === 0) room.dice.phase = 'awaiting_roll';
    room.dice.value = room.dice.value >= 1 && room.dice.value <= 6 ? room.dice.value : null;
    room.dice.rollId = Number(room.dice.rollId) || 0;
  } else {
    room.dice = null;
  }
  if (!room.positionCounts || typeof room.positionCounts !== 'object') {
    room.positionCounts = { [positionKey(room.fen)]: 1 };
  }
  if (!Number.isFinite(room.turnSeq)) room.turnSeq = 0;
  return room;
}
function chessOf(room) {
  ensureRoomFields(room);
  return new Chess(room.fen);
}
/** Repetition key: board, side to move, castling, en-passant target. */
function positionKey(fen) {
  return fen.split(' ').slice(0, 4).join(' ');
}
function flipFenTurn(fen, { clearEnPassant = false, fullmoveDelta = 0 } = {}) {
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  if (clearEnPassant) parts[3] = '-';
  if (fullmoveDelta) parts[5] = String(Math.max(1, Number(parts[5] || 1) + fullmoveDelta));
  return parts.join(' ');
}
function pgnOf(room) {
  ensureRoomFields(room);
  const out = [];
  let moveNo = 1;
  let lastTurnSeq = -1;
  for (const m of room.moves) {
    if (m.color === 'w') out.push(`${moveNo}.`);
    else if (out.length === 0 || /\.$/.test(out[out.length - 1])) out.push(`${moveNo}...`);
    if (room.gameMode === 'dice' && m.diceValue && m.turnSeq !== lastTurnSeq) {
      out.push(`{dice ${m.diceValue}}`);
      lastTurnSeq = m.turnSeq;
    }
    out.push(m.san);
    if (m.color === 'b' && (room.gameMode !== 'dice' || m.turnEnded)) moveNo++;
    else if (room.gameMode === 'classic' && m.color === 'b') moveNo++;
  }
  return out.join(' ');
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
  ensureRoomFields(room);
  const chess = chessOf(room);
  return {
    code: room.code,
    status: room.status,
    gameMode: room.gameMode,
    dice: room.gameMode === 'dice' ? { ...room.dice } : null,
    fen: chess.fen(),
    pgn: pgnOf(room),
    moves: room.moves.map((m) => ({ color: m.color, from: m.from, to: m.to, san: m.san, promotion: m.promotion || null, diceValue: m.diceValue || null, turnSeq: m.turnSeq ?? null, turnEnded: !!m.turnEnded })),
    turn: room.gameMode === 'dice' && room.status === 'active' ? room.dice.turnColor : chess.turn(),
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

/** Apply one validated sub-move and advance classic/dice state.
 *  Returns the chess.js move object, or null if illegal.
 *  Dice rules: consecutive legal sub-moves; giving check ends the turn
 *  immediately (remaining forfeited); checkmate/draw ends the game;
 *  en passant only as the first sub-move after a double push (the target
 *  is cleared when the same side moves again); if the mover has no legal
 *  sub-move left in a non-terminal position, remaining moves are forfeited
 *  and the turn passes, so the game can never soft-lock. The king can
 *  never be captured because every sub-move is chess.js-legal. */
function applyMove(room, color, input) {
  ensureRoomFields(room);
  const chess = chessOf(room);
  if (chess.turn() !== color) return null;
  let move;
  try {
    move = chess.move({ from: input.from, to: input.to, promotion: input.promotion || undefined });
  } catch { return null; }
  if (!move) return null;

  const isDice = room.gameMode === 'dice';
  const diceValue = isDice ? room.dice.value : null;
  let remainingAfter = isDice ? Math.max(0, room.dice.remaining - 1) : 0;
  let turnEnded = true;
  let result = null;

  const opp = other(color);
  const oppInCheck = chess.inCheck(); // side to move in `chess` is now the opponent
  const oppLegal = chess.moves().length;

  if (oppInCheck && oppLegal === 0) {
    result = { winner: color, reason: 'checkmate' };
  } else if (chess.isInsufficientMaterial()) {
    result = { winner: null, reason: 'insufficient' };
  } else if (Number(chess.fen().split(' ')[4] || 0) >= 100) {
    result = { winner: null, reason: 'fifty' };
  }

  if (!result && isDice && !oppInCheck && remainingAfter > 0) {
    // Same side moves again: flip the turn back to the mover, expire the
    // en-passant target, and undo chess.js's fullmove increment for Black
    // so the counter advances once per full turn, not per sub-move.
    const continuedFen = flipFenTurn(chess.fen(), {
      clearEnPassant: true,
      fullmoveDelta: color === 'b' ? -1 : 0,
    });
    const continued = new Chess(continuedFen);
    if (continued.moves().length > 0) {
      turnEnded = false;
      room.fen = continuedFen;
      room.dice.phase = 'moving';
      room.dice.remaining = remainingAfter;
      room.dice.turnColor = color;
    } else {
      // No legal sub-move in a non-terminal position: forfeit the rest.
      remainingAfter = 0;
      room.fen = chess.fen();
    }
  } else {
    room.fen = chess.fen();
    remainingAfter = 0;
  }

  // Repetition counting on the position with the actual next side to move.
  const key = positionKey(room.fen);
  room.positionCounts[key] = (room.positionCounts[key] || 0) + 1;
  if (!result && room.positionCounts[key] >= 3) {
    result = { winner: null, reason: 'threefold' };
  }
  // Stalemate only counts when the turn actually passes to a side with
  // no legal move and not in check.
  if (!result && turnEnded && !oppInCheck && oppLegal === 0) {
    result = { winner: null, reason: 'stalemate' };
  }

  room.moves.push({
    color, from: move.from, to: move.to, san: move.san,
    promotion: move.promotion || null,
    diceValue, turnSeq: room.turnSeq, turnEnded,
  });

  if (result) {
    room.status = 'finished';
    room.result = result;
    if (room.clock) room.clock.running = null;
    if (isDice) { room.dice.remaining = 0; room.dice.phase = 'awaiting_roll'; room.dice.turnColor = opp; }
  } else if (turnEnded) {
    room.turnSeq++;
    if (isDice) {
      room.dice.phase = 'awaiting_roll';
      room.dice.value = null;
      room.dice.remaining = 0;
      room.dice.turnColor = opp;
    }
    if (room.clock && room.clock.initialMs) {
      room.clock.running = opp;
      room.clock.lastTickAt = Date.now();
    }
  } else if (room.clock && room.clock.initialMs) {
    room.clock.running = color;
    room.clock.lastTickAt = Date.now();
  }
  return move;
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
  ensureRoomFields(room);
  res.json({ ok: true, code: room.code, status: room.status, gameMode: room.gameMode, players: [room.seats.w, room.seats.b].filter(Boolean).length });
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
      if (rateLimited(ip, 'create', IS_TEST ? 500 : 20)) return err(ack, 'RATE_LIMITED');
      const clockSec = ALLOWED_CLOCKS.includes(Number(payload.timeControl)) ? Number(payload.timeControl) : 0;
      let color = payload.color === 'b' ? 'b' : payload.color === 'random' ? (crypto.randomBytes(1)[0] % 2 ? 'b' : 'w') : 'w';
      const code = newCode();
      const token = newToken();
      const gameMode = cleanGameMode(payload.gameMode);
      const room = {
        code, createdAt: Date.now(), updatedAt: Date.now(),
        status: 'waiting', moves: [], version: 0,
        gameMode, fen: START_FEN, dice: gameMode === 'dice' ? freshDice() : null,
        turnSeq: 0, positionCounts: { [positionKey(START_FEN)]: 1 },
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
        ensureRoomFields(room); // gameMode was fixed by the creator; joiners cannot change it
        let color = seatOfToken(room, payload.token);
        let token = payload.token;
        if (!color) {
          if (rateLimited(ip, 'join', IS_TEST ? 500 : 40)) return err(ack, 'RATE_LIMITED');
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
    ensureRoomFields(room);
    const turnColor = room.gameMode === 'dice' ? room.dice.turnColor : chessOf(room).turn();
    if (turnColor !== color) return err(ack, 'NOT_YOUR_TURN');
    if (room.gameMode === 'dice' && (room.dice.phase !== 'moving' || room.dice.remaining <= 0)) {
      return err(ack, 'DICE_NOT_ROLLED');
    }
    // clock timeout check before accepting the move
    const snap = settleClock(room);
    if (room.clock.initialMs && ((color === 'w' && snap.whiteMs <= 0) || (color === 'b' && snap.blackMs <= 0))) {
      room.status = 'finished';
      room.result = { winner: other(color), reason: 'timeout' };
      room.clock.running = null; room.version++;
      await persistAndBroadcast(room);
      return err(ack, 'TIMEOUT');
    }
    const move = applyMove(room, color, payload);
    if (!move) return err(ack, 'ILLEGAL_MOVE');
    if (clientMoveId) {
      room.processedMoveIds.push(clientMoveId);
      if (room.processedMoveIds.length > 400) room.processedMoveIds = room.processedMoveIds.slice(-400);
    }
    room.drawOffer = null;
    room.version++;
    await persistAndBroadcast(room);
    ok(ack, { state: publicState(room, color) });
  }));

  // Dice roll: server-side crypto randomness, only by the player whose
  // turn it is and only in the awaiting-roll phase. No re-rolls; the
  // result is persisted and broadcast so both players see the same roll
  // and a refresh/reconnect cannot change it.
  socket.on('rollDice', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    ensureRoomFields(room);
    if (room.gameMode !== 'dice') return err(ack, 'NOT_DICE_MODE');
    if (room.status !== 'active') return err(ack, 'GAME_NOT_ACTIVE');
    if (room.dice.turnColor !== color) return err(ack, 'NOT_YOUR_TURN');
    if (room.dice.phase !== 'awaiting_roll') return err(ack, 'DICE_ALREADY_ROLLED');
    const snap = settleClock(room);
    if (room.clock.initialMs && ((color === 'w' && snap.whiteMs <= 0) || (color === 'b' && snap.blackMs <= 0))) {
      room.status = 'finished';
      room.result = { winner: other(color), reason: 'timeout' };
      room.clock.running = null; room.version++;
      await persistAndBroadcast(room);
      return err(ack, 'TIMEOUT');
    }
    // testValue is honoured ONLY under NODE_ENV=test so automated tests can
    // force deterministic rolls; production always uses crypto randomness.
    const forced = IS_TEST && Number.isInteger(payload.testValue) && payload.testValue >= 1 && payload.testValue <= 6
      ? payload.testValue : null;
    const value = forced || crypto.randomInt(1, 7);
    room.dice.value = value;
    room.dice.remaining = value;
    room.dice.phase = 'moving';
    room.dice.rollId++;
    room.version++;
    if (room.clock.initialMs) { room.clock.running = color; room.clock.lastTickAt = Date.now(); }
    await persistAndBroadcast(room);
    io.in(room.code).emit('diceRoll', { code: room.code, color, value, rollId: room.dice.rollId });
    ok(ack, { value, state: publicState(room, color) });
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
    ensureRoomFields(room); // rematch keeps the same gameMode (classic/dice)
    room.moves = []; room.result = null; room.drawOffer = null; room.rematchOffer = null;
    room.processedMoveIds = [];
    room.fen = START_FEN; room.turnSeq = 0;
    room.positionCounts = { [positionKey(START_FEN)]: 1 };
    room.dice = room.gameMode === 'dice' ? freshDice() : null;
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
