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
const APP_VERSION = require('./package.json').version;
const NO_CACHE = 'no-cache, no-store, must-revalidate';
const ICON_CACHE = 'public, max-age=31536000, immutable';

/* ---------------- storage ---------------- */
class JsonStore {
  constructor(file) {
    this.file = file;
    this.rooms = new Map();
    this.users = new Map();
    try {
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const r of raw.rooms || []) this.rooms.set(r.code, r);
      for (const u of raw.users || []) if (u && u.username) this.users.set(u.username.toLowerCase(), u);
    } catch { /* fresh */ }
    this.queue = Promise.resolve();
  }
  async init() {}
  get(code) { return this.rooms.get(code) || null; }
  all() { return [...this.rooms.values()]; }
  persist() {
    const snapshot = JSON.stringify({ rooms: [...this.rooms.values()], users: [...this.users.values()] });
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
  getUser(name) { return this.users.get(String(name || '').toLowerCase()) || null; }
  allUsers() { return [...this.users.values()]; }
  async saveUser(user) { this.users.set(user.username.toLowerCase(), user); return this.persist(); }
}

class PgStore {
  constructor(url) {
    const { Pool } = require('pg');
    this.pool = new Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false } });
    this.rooms = new Map();
    this.users = new Map();
  }
  async init() {
    await this.pool.query(`CREATE TABLE IF NOT EXISTS rooms (
      code TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
    const { rows } = await this.pool.query('SELECT data FROM rooms');
    for (const row of rows) this.rooms.set(row.data.code, row.data);
    await this.pool.query(`CREATE TABLE IF NOT EXISTS users (
      username TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
    const urows = (await this.pool.query('SELECT data FROM users')).rows;
    for (const row of urows) if (row.data && row.data.username) this.users.set(row.data.username.toLowerCase(), row.data);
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
  getUser(name) { return this.users.get(String(name || '').toLowerCase()) || null; }
  allUsers() { return [...this.users.values()]; }
  async saveUser(user) {
    this.users.set(user.username.toLowerCase(), user);
    await this.pool.query(
      `INSERT INTO users(username,data,updated_at) VALUES($1,$2,now())
       ON CONFLICT(username) DO UPDATE SET data=EXCLUDED.data, updated_at=now()`,
      [user.username.toLowerCase(), JSON.stringify(user)]);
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

function ensureSeatFields(seat) {
  if (!seat) return seat;
  ensureAiFields(seat);
  if (!seat.cosmetics || typeof seat.cosmetics !== 'object') seat.cosmetics = {};
  if (typeof seat.kingAbilityUsed !== 'boolean') seat.kingAbilityUsed = false;
  return seat;
}
const START_FEN = new Chess().fen();
const GAME_MODES = ['classic', 'dice', 'cards', 'koth', 'threecheck', 'chess960'];
const VARIANT_MODES = ['koth', 'threecheck', 'chess960'];
const CENTER_SQUARES = ['d4', 'e4', 'd5', 'e5'];
const CARD_TYPES = ['extra', 'shield', 'freeze', 'swap', 'revive', 'bomb', 'steal',
  'promote', 'storm', 'kingShield', 'swapOpp', 'fog', 'portals'];
const CARD_PHASES = ['awaiting_draw', 'resolving', 'moving',
  'last_chance_draw', 'last_chance_resolving', 'king_escape'];

const cleanGameMode = (m) => (GAME_MODES.includes(m) ? m : 'classic');
/* ---- store catalog: wardrobe outfits + half-board decorations ---- */
const OUTFIT_THEMES = [
  ['الكلاسيكي الفاخر','Royal Classic','👑',45],['الزمردي','Emerald','💚',150],
  ['الياقوتي','Ruby','❤️',350],['المحيطي','Ocean','🌊',200],
  ['البنفسجي الملكي','Royal Purple','💜',275],['الناري','Inferno','🔥',15],
  ['الثلجي','Frost','❄️',190],['الظلال','Shadow','🌑',260],
];
const PIECE_PRICE_BASE = { p:150, n:400, b:450, r:700, q:1200, k:500 };
const PIECE_PRICE_STEP = { p:60, n:110, b:110, r:160, q:260, k:140 };
const STORE_CATALOG = [];
for (const piece of ['p','n','b','r','q','k']) {
  OUTFIT_THEMES.forEach(([ar,en,icon,hue],i)=>{
    STORE_CATALOG.push({ id:`${piece}-outfit-${i+1}`, kind:'outfit', piece,
      nameAr:ar, nameEn:en, icon, hue,
      price: PIECE_PRICE_BASE[piece] + i*PIECE_PRICE_STEP[piece], ability:null });
  });
}
STORE_CATALOG.push(
  {id:'p-ability-sideways',kind:'outfit',piece:'p',nameAr:'جناح الريح',nameEn:'Wind Wing',icon:'🪽',hue:95,price:3000,ability:'sideways'},
  {id:'p-ability-jumper',kind:'outfit',piece:'p',nameAr:'النطاط الأسطوري',nameEn:'Legendary Jumper',icon:'🦘',hue:35,price:4500,ability:'jumper'},
  {id:'p-ability-backward',kind:'outfit',piece:'p',nameAr:'المتراجع الغامض',nameEn:'Shadow Retreat',icon:'🌙',hue:280,price:6000,ability:'backward'},
  {id:'k-ability-cloak',kind:'outfit',piece:'k',nameAr:'عباءة الملوك',nameEn:'Royal Cloak',icon:'🧥',hue:265,price:2500,ability:'cloak'},
  {id:'k-ability-shield',kind:'outfit',piece:'k',nameAr:'درع العرش',nameEn:'Throne Shield',icon:'🛡️',hue:45,price:4000,ability:'kingShieldOutfit'},
  {id:'k-ability-swap',kind:'outfit',piece:'k',nameAr:'مرآة الملك',nameEn:'King Mirror',icon:'🪞',hue:185,price:5000,ability:'kingSwap'},
);
[['سجادة ملكية','Royal Carpet','🏵️',45,500],['نجوم الليل','Night Stars','✨',250,800],
 ['أمواج البحر','Sea Waves','🌊',200,1000],['لهب ذهبي','Golden Flame','🔥',25,1300],
 ['حديقة زمردية','Emerald Garden','🌿',140,1600],['تاج متوهج','Glowing Crown','👑',48,1900],
 ['مجرة بنفسجية','Purple Galaxy','🌌',275,2200],['عرش الأسطورة','Legend Throne','🏆',42,2500],
].forEach(([ar,en,icon,hue,price],i)=>STORE_CATALOG.push({
  id:`decor-${i+1}`,kind:'decor',piece:'decor',nameAr:ar,nameEn:en,icon,hue,price,ability:null}));
const storeItem = (id) => STORE_CATALOG.find((x)=>x.id===id) || null;
const MODE_POINTS = { dice:10, classic:20, koth:25, threecheck:25, chess960:30, cards:45 };
const OPPONENT_POINTS = { friend:60, beginner:15, intermediate:30, advanced:45, expert:60 };
function pointsFor(result, opponentKey, mode) {
  const opponent = OPPONENT_POINTS[opponentKey] ?? 60;
  const modePts = MODE_POINTS[cleanGameMode(mode)] ?? 20;
  const winTotal = opponent + modePts;
  const total = result==='win' ? winTotal : result==='draw' ? Math.round(winTotal/2) : 5;
  return { total, opponent, mode: modePts, opponentKey, gameMode: cleanGameMode(mode), result };
}

/* ---- variants: King of the Hill, Three-Check, Chess960 ---- */
function random960Arrangement() {
  // Bishops on opposite colours, queen, knights, then R-K-R in the gaps.
  const squares = new Array(8).fill(null);
  const dark = [0, 2, 4, 6], light = [1, 3, 5, 7];
  squares[dark[crypto.randomInt(dark.length)]] = 'b';
  squares[light[crypto.randomInt(light.length)]] = 'b';
  const empty = () => squares.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  let e = empty(); squares[e[crypto.randomInt(e.length)]] = 'q';
  for (let n = 0; n < 2; n++) { e = empty(); squares[e[crypto.randomInt(e.length)]] = 'n'; }
  e = empty(); // exactly 3 left: rook, king, rook in file order
  squares[e[0]] = 'r'; squares[e[1]] = 'k'; squares[e[2]] = 'r';
  return squares.join('');
}
function fen960(arrangement) {
  const back = arrangement.toUpperCase(), low = arrangement.toLowerCase();
  return `${low}/pppppppp/8/8/8/8/PPPPPPPP/${back} w - - 0 1`;
}
function castling960Of(arrangement) {
  const files = 'abcdefgh';
  const king = files[arrangement.indexOf('k')];
  const rooks = [...arrangement].map((c, i) => (c === 'r' ? files[i] : null)).filter(Boolean);
  return {
    w: { king: king + '1', qRook: rooks[0] + '1', kRook: rooks[1] + '1' },
    b: { king: king + '8', qRook: rooks[0] + '8', kRook: rooks[1] + '8' },
  };
}
function freshVariant(mode, arrangement) {
  if (!VARIANT_MODES.includes(mode)) return null;
  if (mode === 'chess960') {
    const arr = arrangement && /^[rnbqk]{8}$/.test(arrangement) ? arrangement : random960Arrangement();
    return { checks: { w: 0, b: 0 }, arrangement: arr, startFen: fen960(arr), castling: castling960Of(arr) };
  }
  return { checks: { w: 0, b: 0 }, arrangement: null, startFen: START_FEN, castling: null };
}
/** Legal Chess960 castling options for `color` in this room (manual:
 *  chess.js has no 960 castling). Canonical input: king square -> rook
 *  square (UCI960 style). Final squares are the classic ones. */
function castling960Moves(room, color) {
  if (room.gameMode !== 'chess960' || !room.variant || !room.variant.castling) return [];
  const rights = room.variant.castling[color];
  if (!rights || !rights.king) return [];
  const map = boardMap(room.fen);
  const rank = color === 'w' ? '1' : '8';
  const kingSq = kingSquareOf(map, color);
  if (!kingSq || kingSq !== rights.king) return [];
  if (isSquareAttacked(map, kingSq, other(color))) return [];
  const out = [];
  for (const side of ['k', 'q']) {
    const rookSq = side === 'k' ? rights.kRook : rights.qRook;
    if (!rookSq) continue;
    const rook = map[rookSq];
    if (!rook || rook.type !== 'r' || rook.color !== color) continue;
    const kingTo = (side === 'k' ? 'g' : 'c') + rank;
    const rookTo = (side === 'k' ? 'f' : 'd') + rank;
    const between = (a, b) => {
      const [x1] = sqXY(a), [x2] = sqXY(b), list = [];
      for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) list.push('abcdefgh'[x] + rank);
      return list;
    };
    const mustBeEmpty = new Set([...between(kingSq, kingTo), ...between(rookSq, rookTo)]);
    mustBeEmpty.delete(kingSq); mustBeEmpty.delete(rookSq);
    if ([...mustBeEmpty].some((sq) => map[sq])) continue;
    // King may not pass through an attacked square.
    if (between(kingSq, kingTo).some((sq) => isSquareAttacked(map, sq, other(color)))) continue;
    out.push({ from: kingSq, to: rookSq, kingTo, rookTo, side, color, piece: 'k', flags: side, san: side === 'k' ? 'O-O' : 'O-O-O' });
  }
  return out;
}
function strip960Rights(room, color, move, capturedSquare) {
  if (room.gameMode !== 'chess960' || !room.variant || !room.variant.castling) return;
  for (const c of ['w', 'b']) {
    const r = room.variant.castling[c];
    if (!r) continue;
    if (c === color && move.piece === 'k') { r.king = null; r.kRook = null; r.qRook = null; continue; }
    if (r.kRook && (move.from === r.kRook || capturedSquare === r.kRook)) r.kRook = null;
    if (r.qRook && (move.from === r.qRook || capturedSquare === r.qRook)) r.qRook = null;
  }
}
function freshDice() {
  return { phase: 'awaiting_roll', turnColor: 'w', value: null, remaining: 0, rollId: 0 };
}
function freshCards() {
  return {
    phase: 'awaiting_draw', turnColor: 'w', card: null, originalCard: null,
    converted: false, remaining: 0, drawId: 0, target: null, targets: null,
    effects: [], lastEvent: null,
    kingShield: { w: false, b: false }, // stored protection, max 1 per player
    pendingSteals: [], // [{skipColor, stealTurnSeq, byColor}]
    fog: null, // {forColor, createdTurnSeq, expiresAfterTurnSeq}
    portals: null, // {squares:[a,b], createdTurnSeq}
    lastChance: null, // {color, via:'shield'|'card', card}
  };
}
function freshCaptured() {
  return { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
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
  if (room.gameMode === 'cards') {
    if (!room.cards || typeof room.cards !== 'object') room.cards = freshCards();
    if (!CARD_PHASES.includes(room.cards.phase)) room.cards.phase = 'awaiting_draw';
    if (!['w', 'b'].includes(room.cards.turnColor)) room.cards.turnColor = room.fen.split(' ')[1] || 'w';
    room.cards.card = CARD_TYPES.includes(room.cards.card) ? room.cards.card : null;
    room.cards.originalCard = CARD_TYPES.includes(room.cards.originalCard) ? room.cards.originalCard : room.cards.card;
    room.cards.converted = room.cards.converted === true;
    room.cards.remaining = Math.max(0, Math.min(2, Number(room.cards.remaining) || 0));
    room.cards.drawId = Number(room.cards.drawId) || 0;
    if (!Array.isArray(room.cards.effects)) room.cards.effects = [];
    room.cards.effects = room.cards.effects.filter((e) => e && ['shield', 'freeze'].includes(e.kind) &&
      ['w', 'b'].includes(e.color) && /^[a-h][1-8]$/.test(e.square || ''));
    if (!['awaiting_draw', 'last_chance_draw'].includes(room.cards.phase) && !room.cards.card) room.cards.phase = 'awaiting_draw';
    if (room.cards.phase === 'moving' && room.cards.remaining === 0) room.cards.phase = 'awaiting_draw';
    const ks = room.cards.kingShield && typeof room.cards.kingShield === 'object' ? room.cards.kingShield : {};
    room.cards.kingShield = { w: ks.w === true, b: ks.b === true };
    room.cards.pendingSteals = (Array.isArray(room.cards.pendingSteals) ? room.cards.pendingSteals : [])
      .filter((x) => x && ['w', 'b'].includes(x.skipColor) && Number.isFinite(x.stealTurnSeq));
    const fog = room.cards.fog;
    room.cards.fog = fog && ['w', 'b'].includes(fog.forColor) && Number.isFinite(fog.expiresAfterTurnSeq)
      ? { forColor: fog.forColor, createdTurnSeq: Number(fog.createdTurnSeq) || 0, expiresAfterTurnSeq: fog.expiresAfterTurnSeq }
      : null;
    const portals = room.cards.portals;
    room.cards.portals = portals && Array.isArray(portals.squares) && portals.squares.length === 2 &&
      portals.squares.every((sq) => /^[a-h][1-8]$/.test(sq)) && portals.squares[0] !== portals.squares[1]
      ? { squares: [...portals.squares], createdTurnSeq: Number(portals.createdTurnSeq) || 0 }
      : null;
    const lc = room.cards.lastChance;
    room.cards.lastChance = lc && ['w', 'b'].includes(lc.color)
      ? { color: lc.color, via: ['shield','outfit'].includes(lc.via) ? lc.via : 'card', card: CARD_TYPES.includes(lc.card) ? lc.card : null }
      : null;
  } else {
    room.cards = null;
  }
  if (!room.captured || typeof room.captured !== 'object') {
    room.captured = freshCaptured();
    for (const m of room.moves || []) {
      if (m.captured && room.captured[m.color] && m.captured in room.captured[m.color]) {
        room.captured[m.color][m.captured]++;
      }
    }
  } else {
    const base = freshCaptured();
    for (const c of ['w', 'b']) for (const t of Object.keys(base[c])) {
      base[c][t] = Math.max(0, Number(room.captured[c]?.[t]) || 0);
    }
    room.captured = base;
  }
  if (!room.positionCounts || typeof room.positionCounts !== 'object') {
    room.positionCounts = { [positionKey(room.fen, room.cards?.effects)]: 1 };
  }
  if (VARIANT_MODES.includes(room.gameMode)) {
    if (!room.variant || typeof room.variant !== 'object') room.variant = freshVariant(room.gameMode);
    const chk = room.variant.checks && typeof room.variant.checks === 'object' ? room.variant.checks : {};
    room.variant.checks = { w: Math.max(0, Math.min(3, Number(chk.w) || 0)), b: Math.max(0, Math.min(3, Number(chk.b) || 0)) };
    if (room.gameMode === 'chess960') {
      if (!/^[rnbqk]{8}$/.test(room.variant.arrangement || '')) {
        // Recover arrangement from the back rank if possible.
        const back = (room.fen.split(' ')[0].split('/')[7] || '').toLowerCase();
        room.variant.arrangement = /^[rnbqk]{8}$/.test(back) ? back : random960Arrangement();
      }
      if (!room.variant.startFen) room.variant.startFen = fen960(room.variant.arrangement);
      if (!room.variant.castling || typeof room.variant.castling !== 'object') {
        room.variant.castling = castling960Of(room.variant.arrangement);
      }
    } else if (!room.variant.startFen) room.variant.startFen = START_FEN;
  } else {
    room.variant = null;
  }
  if (typeof room.ratedSettled !== 'boolean') room.ratedSettled = room.status === 'finished';
  if (!Number.isFinite(room.turnSeq)) room.turnSeq = 0;
  if (!Array.isArray(room.chat)) room.chat = [];
  room.chat = room.chat.filter((m) => m && (['w', 'b'].includes(m.color) || m.role === 'spectator') && typeof m.text === 'string').slice(-50);
  if (!['normal', 'tournament'].includes(room.kind)) room.kind = 'normal';
  if (!Array.isArray(room.spectators)) room.spectators = [];
  room.spectators = room.spectators.filter((x) => x && x.tokenHash).slice(-100);
  if (!room.pointsAward || typeof room.pointsAward !== 'object') room.pointsAward = null;
  if (!room.kingEscape || !['w','b'].includes(room.kingEscape.color)) room.kingEscape = null;
  for (const c of ['w','b']) if (room.seats && room.seats[c]) ensureSeatFields(room.seats[c]);
  return room;
}
function chessOf(room) {
  ensureRoomFields(room);
  return new Chess(room.fen);
}
/** Repetition key: board, side to move, castling, en-passant target. */
function positionKey(fen, effects) {
  const base = fen.split(' ').slice(0, 4).join(' ');
  if (!effects || !effects.length) return base;
  const fx = effects.map((e) => `${e.kind}:${e.color}:${e.square}`).sort().join(',');
  return `${base}|${fx}`;
}
function flipFenTurn(fen, { clearEnPassant = false, fullmoveDelta = 0 } = {}) {
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  if (clearEnPassant) parts[3] = '-';
  if (fullmoveDelta) parts[5] = String(Math.max(1, Number(parts[5] || 1) + fullmoveDelta));
  return parts.join(' ');
}

/* ---------------- Luck Cards helpers ---------------- */
function boardMap(fen) {
  const map = {};
  const rows = fen.split(' ')[0].split('/');
  rows.forEach((row, ri) => {
    let file = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) file += Number(ch);
      else {
        map['abcdefgh'[file] + (8 - ri)] = {
          type: ch.toLowerCase(), color: ch === ch.toUpperCase() ? 'w' : 'b',
        };
        file++;
      }
    }
  });
  return map;
}
function fenFromBoard(map, templateFen, changes = {}) {
  const parts = templateFen.split(' ');
  const rows = [];
  for (let rank = 8; rank >= 1; rank--) {
    let row = '', empty = 0;
    for (const file of 'abcdefgh') {
      const piece = map[file + rank];
      if (!piece) { empty++; continue; }
      if (empty) { row += empty; empty = 0; }
      row += piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  parts[0] = rows.join('/');
  if (changes.turn) parts[1] = changes.turn;
  if (changes.castling !== undefined) parts[2] = changes.castling || '-';
  if (changes.enPassant !== undefined) parts[3] = changes.enPassant;
  if (changes.halfmove !== undefined) parts[4] = String(changes.halfmove);
  if (changes.fullmove !== undefined) parts[5] = String(changes.fullmove);
  return parts.join(' ');
}
function capturedSquareOf(move) {
  return move.flags && move.flags.includes('e') ? move.to[0] + move.from[1] : move.to;
}
function constrainedMoves(chess, effects = []) {
  const filter = (moves, realMap) => moves.filter((m) => {
    if (m.captured === 'k') return false; // a king can never be captured
    if (effects.some((e) => e.kind === 'freeze' && e.color === m.color && e.square === m.from)) return false;
    const capSq = capturedSquareOf(m);
    const capturedType = m.captured || (realMap && realMap[capSq] && realMap[capSq].color !== m.color ? realMap[capSq].type : null);
    if (capturedType) {
      if (effects.some((e) => e.kind === 'shield' && e.color !== m.color && e.square === capSq)) return false;
    }
    return true;
  });
  // Freeze rescue: if every checking piece is frozen by a last-chance
  // freeze, the check is lifted for this turn. Legal moves are those that
  // would be legal with the frozen checker(s) removed from the board.
  if (chess.inCheck()) {
    const color = chess.turn();
    const attackers = attackerSquares(chess.fen(), color);
    const lift = new Set(effects.filter((e) => e.kind === 'freeze' && e.liftsCheck && e.color === other(color)).map((e) => e.square));
    if (attackers.length && attackers.every((sq) => lift.has(sq))) {
      const map = boardMap(chess.fen());
      const realMap = { ...map };
      for (const sq of attackers) delete map[sq];
      const fen2 = fenFromBoard(map, chess.fen(), { castling: '-', enPassant: '-' });
      try {
        const moves = new Chess(fen2).moves({ verbose: true }).map((m) => {
          const capSq = capturedSquareOf(m);
          const real = realMap[capSq];
          return real && real.color !== m.color && !m.captured ? { ...m, captured: real.type } : m;
        });
        return filter(moves, realMap);
      } catch { /* fall through to normal generation */ }
    }
  }
  return filter(chess.moves({ verbose: true }), null);
}
function isCheckFor(fen, color) {
  const parts = fen.split(' ');
  parts[1] = color; parts[3] = '-';
  try { return new Chess(parts.join(' ')).inCheck(); } catch { return false; }
}
const sqXY = (sq) => [sq.charCodeAt(0) - 97, Number(sq[1]) - 1];
const xySq = (x, y) => 'abcdefgh'[x] + (y + 1);
/** Is `square` attacked by any `byColor` piece on this board map?
 *  Manual attack detection (pinned pieces still attack, per FIDE). */
function isSquareAttacked(map, square, byColor) {
  const [x, y] = sqXY(square);
  const at = (dx, dy) => {
    const nx = x + dx, ny = y + dy;
    return nx >= 0 && nx < 8 && ny >= 0 && ny < 8 ? map[xySq(nx, ny)] : null;
  };
  // pawns: a white pawn attacks from one rank below the square, black from above
  const pawnDy = byColor === 'w' ? -1 : 1;
  for (const dx of [-1, 1]) {
    const pc = at(dx, pawnDy);
    if (pc && pc.color === byColor && pc.type === 'p') return true;
  }
  for (const [dx, dy] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]) {
    const pc = at(dx, dy);
    if (pc && pc.color === byColor && pc.type === 'n') return true;
  }
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    if (!dx && !dy) continue;
    const pc = at(dx, dy);
    if (pc && pc.color === byColor && pc.type === 'k') return true;
  }
  const rays = [
    { dirs: [[1,0],[-1,0],[0,1],[0,-1]], types: ['r', 'q'] },
    { dirs: [[1,1],[1,-1],[-1,1],[-1,-1]], types: ['b', 'q'] },
  ];
  for (const { dirs, types } of rays) {
    for (const [dx, dy] of dirs) {
      let nx = x + dx, ny = y + dy;
      while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
        const pc = map[xySq(nx, ny)];
        if (pc) {
          if (pc.color === byColor && types.includes(pc.type)) return true;
          break;
        }
        nx += dx; ny += dy;
      }
    }
  }
  return false;
}
function kingSquareOf(map, color) {
  return Object.keys(map).find((sq) => map[sq].type === 'k' && map[sq].color === color) || null;
}
/** Does the piece on `from` attack `to` given blockers on this map? */
function pieceAttacks(map, from, to) {
  const piece = map[from];
  if (!piece || from === to) return false;
  const [x1, y1] = sqXY(from);
  const [x2, y2] = sqXY(to);
  const dx = x2 - x1, dy = y2 - y1;
  if (piece.type === 'p') return Math.abs(dx) === 1 && dy === (piece.color === 'w' ? 1 : -1);
  if (piece.type === 'n') return (Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1);
  if (piece.type === 'k') return Math.max(Math.abs(dx), Math.abs(dy)) === 1;
  const straight = dx === 0 || dy === 0;
  const diagonal = Math.abs(dx) === Math.abs(dy);
  if (piece.type === 'r' && !straight) return false;
  if (piece.type === 'b' && !diagonal) return false;
  if (piece.type === 'q' && !straight && !diagonal) return false;
  const stepX = Math.sign(dx), stepY = Math.sign(dy);
  let nx = x1 + stepX, ny = y1 + stepY;
  while (nx !== x2 || ny !== y2) {
    if (map[xySq(nx, ny)]) return false;
    nx += stepX; ny += stepY;
  }
  return true;
}
/** Squares of opponent pieces currently checking `color`'s king. */
function attackerSquares(fen, color) {
  const map = boardMap(fen);
  const kingSq = kingSquareOf(map, color);
  if (!kingSq) return [];
  const opp = other(color);
  return Object.keys(map)
    .filter((sq) => map[sq].color === opp && pieceAttacks(map, sq, kingSq))
    .sort();
}
/** Empty squares a king may teleport to: not attacked, not next to the
 *  enemy king. Used by the stored King Shield and the Portals rescue. */
function safeKingSquares(fen, color) {
  const map = boardMap(fen);
  const kingSq = kingSquareOf(map, color);
  if (!kingSq) return [];
  const opp = other(color);
  const out = [];
  for (const file of 'abcdefgh') for (let rank = 1; rank <= 8; rank++) {
    const sq = file + rank;
    if (map[sq]) continue;
    const trial = { ...map };
    delete trial[kingSq];
    trial[sq] = { type: 'k', color };
    if (!isSquareAttacked(trial, sq, opp)) out.push(sq);
  }
  return out;
}
/** Squares visible through fog: every square within 1 (Chebyshev) of any
 *  of `color`'s own pieces, which includes their own pieces. */
function fogVisibleSquares(map, color) {
  const visible = new Set();
  for (const sq of Object.keys(map)) {
    if (map[sq].color !== color) continue;
    const [x, y] = sqXY(sq);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) visible.add(xySq(nx, ny));
    }
  }
  return visible;
}
function fogActiveFor(room, yourColor) {
  return room.gameMode === 'cards' && room.status === 'active' && !!room.cards.fog &&
    room.cards.fog.forColor === yourColor && room.cards.turnColor === yourColor &&
    !['last_chance_draw', 'last_chance_resolving', 'king_escape'].includes(room.cards.phase);
}
function removeCastlingRights(castling, rights) {
  let out = castling === '-' ? '' : castling;
  for (const r of rights) out = out.split(r).join('');
  return out || '-';
}
function cardValidTargets(room) {
  ensureRoomFields(room);
  if (room.gameMode !== 'cards' || !room.cards.card) return { targets: [], pairs: [] };
  const color = room.cards.turnColor;
  const opp = other(color);
  const map = boardMap(room.fen);
  const effects = room.cards.effects;
  const frozenSq = new Set(effects.filter((e) => e.kind === 'freeze').map((e) => e.square));
  const shieldSq = new Set(effects.filter((e) => e.kind === 'shield').map((e) => e.square));
  const card = room.cards.card;
  const phase = room.cards.phase;
  const noCheckAfter = (trial) => {
    const fen = fenFromBoard(trial, room.fen, { enPassant: '-' });
    return !isCheckFor(fen, color) && !isCheckFor(fen, opp);
  };

  if (phase === 'king_escape') {
    return { targets: safeKingSquares(room.fen, color), pairs: [] };
  }
  if (phase === 'last_chance_resolving') {
    // Only targets that can actually lift the checkmate are offered.
    if (card === 'bomb' || card === 'freeze') {
      return { targets: attackerSquares(room.fen, color), pairs: [] };
    }
    if (card === 'swap') {
      const own = Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !frozenSq.has(sq)).sort();
      const pairs = [];
      for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) {
        const a = own[i], b = own[j];
        if ((map[a].type === 'p' && (b[1] === '1' || b[1] === '8')) ||
            (map[b].type === 'p' && (a[1] === '1' || a[1] === '8'))) continue;
        if (noCheckAfter({ ...map, [a]: map[b], [b]: map[a] })) pairs.push([a, b]);
      }
      return { targets: [...new Set(pairs.flat())].sort(), pairs };
    }
    if (card === 'swapOpp') {
      const pairs = swapOppPairs(room, map, frozenSq, shieldSq, noCheckAfter);
      return { targets: [...new Set(pairs.flat())].sort(), pairs };
    }
    if (card === 'revive') {
      if (!room.captured[opp].p) return { targets: [], pairs: [] };
      const rank = color === 'w' ? '2' : '7';
      const targets = [];
      for (const file of 'abcdefgh') {
        const sq = file + rank;
        if (map[sq]) continue;
        if (noCheckAfter({ ...map, [sq]: { type: 'p', color } })) targets.push(sq);
      }
      return { targets, pairs: [] };
    }
    return { targets: [], pairs: [] };
  }

  if (card === 'shield') {
    return { targets: Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !shieldSq.has(sq)).sort(), pairs: [] };
  }
  if (card === 'freeze') {
    return { targets: Object.keys(map).filter((sq) => map[sq].color === opp && map[sq].type !== 'k' && !frozenSq.has(sq)).sort(), pairs: [] };
  }
  if (card === 'bomb') {
    // Destroy an opponent piece except king/queen; a shielded piece is
    // protected, and the blast may not expose your king or check theirs.
    const targets = Object.keys(map).filter((sq) => {
      if (map[sq].color !== opp || map[sq].type === 'k' || map[sq].type === 'q') return false;
      if (shieldSq.has(sq)) return false;
      const trial = { ...map };
      delete trial[sq];
      return noCheckAfter(trial);
    }).sort();
    return { targets, pairs: [] };
  }
  if (card === 'promote') {
    const targets = Object.keys(map).filter((sq) => {
      if (map[sq].color !== color || map[sq].type !== 'p') return false;
      const fen = fenFromBoard({ ...map, [sq]: { type: 'q', color } }, room.fen, { enPassant: '-' });
      return !isCheckFor(fen, opp);
    }).sort();
    return { targets, pairs: [] };
  }
  if (card === 'revive') {
    if (!room.captured[opp].p) return { targets: [], pairs: [] };
    const rank = color === 'w' ? '2' : '7';
    const targets = [];
    for (const file of 'abcdefgh') {
      const sq = file + rank;
      if (map[sq]) continue;
      const trial = { ...map, [sq]: { type: 'p', color } };
      const fen = fenFromBoard(trial, room.fen, { enPassant: '-' });
      if (!isCheckFor(fen, opp)) targets.push(sq);
    }
    return { targets, pairs: [] };
  }
  if (card === 'swap') {
    const own = Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !frozenSq.has(sq)).sort();
    const pairs = [];
    for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) {
      const a = own[i], b = own[j];
      if ((map[a].type === 'p' && (b[1] === '1' || b[1] === '8')) ||
          (map[b].type === 'p' && (a[1] === '1' || a[1] === '8'))) continue;
      if (noCheckAfter({ ...map, [a]: map[b], [b]: map[a] })) pairs.push([a, b]);
    }
    return { targets: [...new Set(pairs.flat())].sort(), pairs };
  }
  if (card === 'swapOpp') {
    const pairs = swapOppPairs(room, map, frozenSq, shieldSq, noCheckAfter);
    return { targets: [...new Set(pairs.flat())].sort(), pairs };
  }
  return { targets: [], pairs: [] };
}
function swapOppPairs(room, map, frozenSq, shieldSq, noCheckAfter) {
  const color = room.cards.turnColor;
  const opp = other(color);
  const own = Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !frozenSq.has(sq)).sort();
  const theirs = Object.keys(map).filter((sq) => map[sq].color === opp && map[sq].type !== 'k' && !frozenSq.has(sq) && !shieldSq.has(sq)).sort();
  const pairs = [];
  for (const a of own) for (const b of theirs) {
    if (map[a].type !== map[b].type) continue;
    if (map[a].type === 'p' && (a[1] === '1' || a[1] === '8' || b[1] === '1' || b[1] === '8')) continue;
    if (noCheckAfter({ ...map, [a]: map[b], [b]: map[a] })) pairs.push([a, b]);
  }
  return pairs;
}
/** Storm: every non-king piece shifts one random square (staying put only
 *  when boxed in). Nothing is captured, pawns never land on rank 1/8, and
 *  the result must leave NEITHER king in check. Retries shuffled layouts;
 *  falls back to a no-op (returns 0) if no safe layout is found. */
function stormShuffle(room, color) {
  const map = boardMap(room.fen);
  const kings = {};
  const pieces = [];
  for (const sq of Object.keys(map)) {
    if (map[sq].type === 'k') kings[sq] = map[sq];
    else pieces.push({ from: sq, piece: map[sq] });
  }
  for (let attempt = 0; attempt < 300; attempt++) {
    const order = [...pieces];
    for (let i = order.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    const next = { ...kings };
    const assignment = new Map();
    let failed = false;
    for (const { from, piece } of order) {
      const [x, y] = sqXY(from);
      const candidates = [];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx > 7 || ny < 0 || ny > 7) continue;
        const sq = xySq(nx, ny);
        if (next[sq]) continue;
        if (piece.type === 'p' && (ny === 0 || ny === 7)) continue;
        candidates.push(sq);
      }
      let dest = null;
      if (candidates.length) dest = candidates[crypto.randomInt(0, candidates.length)];
      else if (!next[from]) dest = from;
      else { failed = true; break; }
      next[dest] = piece;
      assignment.set(from, dest);
    }
    if (failed) continue;
    const fen = fenFromBoard(next, room.fen, { castling: '-', enPassant: '-' });
    if (isCheckFor(fen, 'w') || isCheckFor(fen, 'b')) continue;
    // Success: apply, effects follow their pieces.
    let moved = 0;
    for (const [from, dest] of assignment) if (from !== dest) moved++;
    for (const e of room.cards.effects) {
      if (assignment.has(e.square)) e.square = assignment.get(e.square);
    }
    room.fen = fenFromBoard(next, room.fen, {
      castling: '-', enPassant: '-',
      halfmove: Number(room.fen.split(' ')[4] || 0) + 1,
    });
    return moved;
  }
  return 0;
}
function expireCardEffects(room, endingTurnSeq) {
  if (room.gameMode === 'cards' && room.cards) {
    room.cards.effects = room.cards.effects.filter((e) => e.expiresAfterTurnSeq > endingTurnSeq);
    if (room.cards.fog && room.cards.fog.expiresAfterTurnSeq <= endingTurnSeq) room.cards.fog = null;
  }
}
/** Shared cards turn transition, including Steal Turn skips. Returns the
 *  colour whose turn is next. A steal never skips a player who must answer
 *  check: if the steal turn itself gave check, the skip is postponed until
 *  the next time the turn would pass to the victim. Effects and fog are
 *  extended over a skipped turn so they still apply when play resumes. */
function advanceCardsTurn(room, color, oppInCheck) {
  const endingTurnSeq = room.turnSeq;
  expireCardEffects(room, endingTurnSeq);
  room.turnSeq++;
  let nextColor = other(color);
  const stealIdx = room.cards.pendingSteals.findIndex((st) =>
    st.skipColor === nextColor && !(st.stealTurnSeq === endingTurnSeq && oppInCheck));
  if (stealIdx >= 0) {
    room.cards.pendingSteals.splice(stealIdx, 1);
    nextColor = color;
    for (const e of room.cards.effects) e.expiresAfterTurnSeq++;
    if (room.cards.fog) room.cards.fog.expiresAfterTurnSeq++;
    room.cards.lastEvent = { type: 'stealSkip', color, skipped: other(color) };
    // Flip the FEN turn back to the player who plays again.
    room.fen = flipFenTurn(room.fen, {
      clearEnPassant: true,
      fullmoveDelta: color === 'b' ? -1 : 0,
    });
  }
  room.cards.phase = 'awaiting_draw';
  room.cards.card = null; room.cards.originalCard = null; room.cards.converted = false;
  room.cards.remaining = 0; room.cards.target = null; room.cards.targets = null;
  room.cards.turnColor = nextColor;
  room.cards.lastChance = null;
  if (room.clock && room.clock.initialMs) {
    room.clock.running = nextColor;
    room.clock.lastTickAt = Date.now();
  }
  maybeEnterMateFlow(room);
  return nextColor;
}
function finishCardsTurnPass(room, color, reason) {
  // Used when freeze constraints leave no allowed move: the turn passes
  // (not stalemate) and play continues with the opponent drawing a card.
  room.cards.lastEvent = { type: reason, color };
  const parts = room.fen.split(' ');
  parts[1] = other(color); parts[3] = '-';
  if (color === 'b') parts[5] = String(Number(parts[5] || 1) + 1);
  room.fen = parts.join(' ');
  advanceCardsTurn(room, color, false);
  if (!room.cards.lastEvent || room.cards.lastEvent.type === 'stealSkip') {
    // keep the pass notice unless a steal skip replaced it
    if (room.cards.phase === 'awaiting_draw') room.cards.lastEvent = { type: reason, color };
  }
}
function isMated(room, color) {
  const chess = chessOf(room);
  return chess.turn() === color && chess.inCheck() &&
    constrainedMoves(chess, room.cards.effects).length === 0;
}
function finishCheckmate(room, winner) {
  room.status = 'finished';
  room.result = { winner, reason: 'checkmate' };
  if (room.clock) room.clock.running = null;
  room.cards.remaining = 0;
}
/** Checkmate in Cards mode does not end the game at once. A stored King
 *  Shield breaks first (king teleports to a safe square the owner picks);
 *  otherwise the mated player draws one last-chance card. The clock is
 *  paused for the whole resolution. */
function enterMateFlow(room, color) {
  room.cards.pendingSteals = [];
  room.cards.turnColor = color;
  room.cards.remaining = 0;
  if (room.clock) room.clock.running = null;
  if (kingShieldOutfitAvailable(room, color) && safeKingSquares(room.fen, color).length) {
    room.seats[color].kingAbilityUsed = true;
    room.cards.phase = 'king_escape';
    room.cards.card = 'kingShield'; room.cards.originalCard = 'kingShield';
    room.cards.converted = false; room.cards.target = null; room.cards.targets = null;
    room.cards.lastChance = { color, via: 'outfit', card: 'kingShield' };
    room.cards.lastEvent = { type: 'kingShieldTrigger', color, outfit: true };
    return true;
  }
  if (room.cards.kingShield[color]) {
    room.cards.kingShield[color] = false;
    if (safeKingSquares(room.fen, color).length) {
      room.cards.phase = 'king_escape';
      room.cards.card = 'kingShield'; room.cards.originalCard = 'kingShield';
      room.cards.converted = false; room.cards.target = null; room.cards.targets = null;
      room.cards.lastChance = { color, via: 'shield', card: 'kingShield' };
      room.cards.lastEvent = { type: 'kingShieldTrigger', color };
      return true;
    }
    room.cards.lastEvent = { type: 'kingShieldFailed', color };
  }
  room.cards.phase = 'last_chance_draw';
  room.cards.card = null; room.cards.originalCard = null; room.cards.converted = false;
  room.cards.target = null; room.cards.targets = null;
  room.cards.lastChance = { color, via: 'card', card: null };
  if (!room.cards.lastEvent || room.cards.lastEvent.type !== 'kingShieldFailed') {
    room.cards.lastEvent = { type: 'lastChance', color };
  }
  return true;
}
function maybeEnterMateFlow(room) {
  if (room.gameMode !== 'cards' || room.status !== 'active') return false;
  if (room.cards.phase !== 'awaiting_draw') return false;
  if (!isMated(room, room.cards.turnColor)) return false;
  return enterMateFlow(room, room.cards.turnColor);
}
/** After a rescue card / king escape resolves: rescued players start a
 *  normal turn (draw a card, then move); still-mated players lose. */
function evaluateRescue(room, color) {
  const chess = chessOf(room);
  if (chess.inCheck() && constrainedMoves(chess, room.cards.effects).length === 0) {
    room.cards.lastEvent = { type: 'lastChanceFailed', color, card: room.cards.card };
    finishCheckmate(room, other(color));
    return false;
  }
  if (!chess.inCheck() && chess.moves().length === 0) {
    room.status = 'finished';
    room.result = { winner: null, reason: 'stalemate' };
    if (room.clock) room.clock.running = null;
    room.cards.remaining = 0;
    return false;
  }
  room.cards.phase = 'awaiting_draw';
  room.cards.card = null; room.cards.originalCard = null; room.cards.converted = false;
  room.cards.remaining = 0; room.cards.target = null; room.cards.targets = null;
  room.cards.turnColor = color;
  room.cards.lastChance = null;
  room.cards.lastEvent = { type: 'rescued', color };
  if (room.clock && room.clock.initialMs) {
    room.clock.running = color;
    room.clock.lastTickAt = Date.now();
  }
  return true;
}
/** After a draw/resolution, detect checkmate, stalemate, or a freeze-pass. */
function evaluateCardsPosition(room) {
  if (room.gameMode !== 'cards' || room.status !== 'active' || room.cards.phase !== 'moving') return false;
  const color = room.cards.turnColor;
  const chess = chessOf(room);
  if (chess.turn() !== color) return false;
  const allowed = constrainedMoves(chess, room.cards.effects);
  if (allowed.length > 0) return false;
  if (chess.inCheck()) {
    return enterMateFlow(room, color);
  }
  if (chess.moves().length === 0) {
    room.status = 'finished';
    room.result = { winner: null, reason: 'stalemate' };
    if (room.clock) room.clock.running = null;
    room.cards.remaining = 0;
    return true;
  }
  finishCardsTurnPass(room, color, 'frozenPass');
  return true;
}
const INSTANT_CARDS = ['extra', 'steal', 'storm', 'kingShield', 'fog', 'portals'];
const RESCUE_TARGET_CARDS = ['bomb', 'freeze', 'swap', 'swapOpp', 'revive'];
function drawCard(room, color, forcedCard, testPortals) {
  const opp = other(color);
  const originalCard = forcedCard || CARD_TYPES[crypto.randomInt(0, CARD_TYPES.length)];
  let card = originalCard;
  let converted = false;

  if (room.cards.phase === 'last_chance_draw') {
    room.cards.card = card;
    room.cards.originalCard = originalCard;
    room.cards.converted = false;
    room.cards.target = null; room.cards.targets = null;
    room.cards.remaining = 0;
    room.cards.drawId++;
    room.cards.lastChance = { color, via: 'card', card };
    room.moves.push({
      kind: 'card', color, from: null, to: null,
      san: `{last-chance card ${card}}`,
      promotion: null, card, originalCard, converted: false, targets: null,
      turnSeq: room.turnSeq, turnEnded: false,
    });
    if (card === 'storm') {
      const moved = stormShuffle(room, color);
      room.cards.lastEvent = { type: 'storm', color, moved, lastChance: true };
      evaluateRescue(room, color);
    } else if (card === 'kingShield' || card === 'portals') {
      // Teleport rescue: the king escapes through the shield/portal to a
      // safe square the mated player chooses.
      if (safeKingSquares(room.fen, color).length) {
        room.cards.phase = 'king_escape';
        room.cards.lastEvent = { type: 'lastChanceEscape', color, card };
      } else {
        room.cards.lastEvent = { type: 'lastChanceFailed', color, card };
        finishCheckmate(room, opp);
      }
    } else if (RESCUE_TARGET_CARDS.includes(card)) {
      room.cards.phase = 'last_chance_resolving';
      if (cardValidTargets(room).targets.length) {
        room.cards.lastEvent = { type: 'lastChanceResolving', color, card };
      } else {
        room.cards.lastEvent = { type: 'lastChanceFailed', color, card };
        finishCheckmate(room, opp);
      }
    } else {
      // extra / shield / steal / promote / fog cannot lift a checkmate.
      room.cards.lastEvent = { type: 'lastChanceFailed', color, card };
      finishCheckmate(room, opp);
    }
    return room.cards;
  }

  room.cards.card = card;
  room.cards.originalCard = originalCard;
  room.cards.target = null; room.cards.targets = null;
  if (card === 'kingShield' && room.cards.kingShield[color]) {
    card = 'extra'; converted = true; room.cards.card = card;
  } else if (card === 'portals') {
    const map = boardMap(room.fen);
    const empty = [];
    for (const file of 'abcdefgh') for (let rank = 1; rank <= 8; rank++) {
      if (!map[file + rank]) empty.push(file + rank);
    }
    if (empty.length < 2) { card = 'extra'; converted = true; room.cards.card = card; }
  } else if (!INSTANT_CARDS.includes(card)) {
    const valid = cardValidTargets(room);
    let targets = valid.targets;
    // A fogged player can only target what they can see; if every target
    // is hidden in fog the card converts instead of soft-locking the turn.
    if (fogActiveFor(room, color)) {
      const map = boardMap(room.fen);
      const visible = fogVisibleSquares(map, color);
      targets = targets.filter((sq) => visible.has(sq) || !map[sq]);
      if (valid.pairs.length) {
        const pairs = valid.pairs.filter(([a, b]) =>
          (visible.has(a) || !map[a]) && (visible.has(b) || !map[b]));
        if (!pairs.length) targets = [];
      }
    }
    if (!targets.length) { card = 'extra'; converted = true; room.cards.card = card; }
  }
  room.cards.converted = converted;
  room.cards.remaining = card === 'extra' ? 2 : 1;
  room.cards.phase = INSTANT_CARDS.includes(card) ? 'moving' : 'resolving';
  room.cards.drawId++;
  room.cards.lastEvent = { type: 'draw', color, card, originalCard, converted };
  room.moves.push({
    kind: 'card', color, from: null, to: null,
    san: `{card ${card}${converted ? ' (converted from ' + originalCard + ')' : ''}}`,
    promotion: null, card, originalCard, converted, targets: null,
    turnSeq: room.turnSeq, turnEnded: false,
  });
  // Instant cards resolve immediately on the draw.
  if (card === 'steal') {
    room.cards.pendingSteals.push({ skipColor: opp, stealTurnSeq: room.turnSeq, byColor: color });
    room.cards.lastEvent = { type: 'steal', color, card, originalCard, converted };
  } else if (card === 'storm') {
    const moved = stormShuffle(room, color);
    room.cards.lastEvent = { type: 'storm', color, card, originalCard, converted, moved };
  } else if (card === 'kingShield') {
    room.cards.kingShield[color] = true;
    room.cards.lastEvent = { type: 'kingShieldStored', color, card, originalCard, converted };
  } else if (card === 'fog') {
    room.cards.fog = { forColor: opp, createdTurnSeq: room.turnSeq, expiresAfterTurnSeq: room.turnSeq + 1 };
    room.cards.lastEvent = { type: 'fog', color, card, originalCard, converted, forColor: opp };
  } else if (card === 'portals') {
    const map = boardMap(room.fen);
    const empty = [];
    for (const file of 'abcdefgh') for (let rank = 1; rank <= 8; rank++) {
      if (!map[file + rank]) empty.push(file + rank);
    }
    let squares;
    if (testPortals && testPortals.length === 2 && testPortals.every((sq) => empty.includes(sq))) {
      squares = [...testPortals];
    } else {
      const i = crypto.randomInt(0, empty.length);
      let j = crypto.randomInt(0, empty.length - 1);
      if (j >= i) j++;
      squares = [empty[i], empty[j]];
    }
    room.cards.portals = { squares, createdTurnSeq: room.turnSeq };
    room.cards.lastEvent = { type: 'portals', color, card, originalCard, converted, squares };
  }
  evaluateCardsPosition(room);
  return room.cards;
}
function applyCardTarget(room, color, payload = {}) {
  const opp = other(color);
  const card = room.cards.card;
  const phase = room.cards.phase;
  const valid = cardValidTargets(room);
  const map = boardMap(room.fen);
  let targets = null;
  const rookRights = { a1: 'Q', h1: 'K', a8: 'q', h8: 'k' };
  const bumpHalfmove = (fen, value) => {
    const parts = fen.split(' ');
    parts[3] = '-';
    parts[4] = String(value !== undefined ? value : Number(parts[4] || 0) + 1);
    return parts.join(' ');
  };

  if (phase === 'king_escape') {
    const target = String(payload.target || (Array.isArray(payload.targets) ? payload.targets[0] : ''));
    if (!valid.targets.includes(target)) return null;
    targets = [target];
    const kingSq = kingSquareOf(map, color);
    const trial = { ...map };
    delete trial[kingSq];
    trial[target] = { type: 'k', color };
    let castling = room.fen.split(' ')[2];
    castling = removeCastlingRights(castling, color === 'w' ? 'KQ' : 'kq');
    room.fen = bumpHalfmove(fenFromBoard(trial, room.fen, { castling, enPassant: '-' }));
    room.cards.target = target; room.cards.targets = targets;
    room.cards.lastEvent = { type: 'kingEscaped', color, card, targets };
    const entry = [...room.moves].reverse().find((m) => m.kind === 'card' && m.turnSeq === room.turnSeq && !m.targets);
    if (entry) { entry.targets = targets; entry.from = kingSq; entry.to = target; entry.san = `{king escape ${kingSq}-${target}}`; }
    evaluateRescue(room, color);
    return targets;
  }

  if (card === 'swap' || card === 'swapOpp') {
    const a = String(payload.target || payload.from || '');
    const b = String(payload.target2 || payload.to || (Array.isArray(payload.targets) ? payload.targets[1] : ''));
    const first = Array.isArray(payload.targets) ? String(payload.targets[0] || '') : a;
    targets = [first, b];
    if (!valid.pairs.some(([x, y]) => (x === targets[0] && y === targets[1]) || (x === targets[1] && y === targets[0]))) return null;
    const [sqA, sqB] = targets;
    const trial = { ...map, [sqA]: map[sqB], [sqB]: map[sqA] };
    let castling = room.fen.split(' ')[2];
    for (const sq of targets) if (rookRights[sq]) castling = removeCastlingRights(castling, rookRights[sq]);
    room.fen = fenFromBoard(trial, room.fen, {
      castling, enPassant: '-',
      halfmove: Number(room.fen.split(' ')[4] || 0) + 1,
    });
    for (const e of room.cards.effects) {
      if (e.square === sqA) e.square = sqB;
      else if (e.square === sqB) e.square = sqA;
    }
  } else if (['shield', 'freeze', 'revive', 'bomb', 'promote'].includes(card)) {
    const target = String(payload.target || (Array.isArray(payload.targets) ? payload.targets[0] : ''));
    if (!valid.targets.includes(target)) return null;
    targets = [target];
    if (card === 'revive') {
      const trial = { ...map, [target]: { type: 'p', color } };
      room.fen = fenFromBoard(trial, room.fen, { enPassant: '-', halfmove: 0 });
      room.captured[opp].p = Math.max(0, room.captured[opp].p - 1);
    } else if (card === 'bomb') {
      const piece = map[target];
      const trial = { ...map };
      delete trial[target];
      let castling = room.fen.split(' ')[2];
      if (rookRights[target]) castling = removeCastlingRights(castling, rookRights[target]);
      room.fen = fenFromBoard(trial, room.fen, { castling, enPassant: '-', halfmove: 0 });
      if (piece && room.captured[color][piece.type] !== undefined) room.captured[color][piece.type]++;
      room.cards.effects = room.cards.effects.filter((e) => e.square !== target);
    } else if (card === 'promote') {
      const trial = { ...map, [target]: { type: 'q', color } };
      room.fen = fenFromBoard(trial, room.fen, { enPassant: '-', halfmove: 0 });
      for (const e of room.cards.effects) if (e.square === target) e.pieceType = 'q';
    } else {
      const piece = map[target];
      const rescueFreeze = card === 'freeze' && phase === 'last_chance_resolving';
      room.cards.effects.push({
        kind: card, color: piece.color, square: target, pieceType: piece.type,
        createdTurnSeq: room.turnSeq, expiresAfterTurnSeq: room.turnSeq + 1,
        ...(rescueFreeze ? { liftsCheck: true } : {}),
      });
      room.fen = bumpHalfmove(room.fen);
    }
  } else return null;

  room.cards.target = targets[0];
  room.cards.targets = targets;
  const entry = [...room.moves].reverse().find((m) => m.kind === 'card' && m.turnSeq === room.turnSeq && !m.targets);
  if (entry) {
    entry.targets = targets;
    entry.from = targets[0]; entry.to = targets[1] || targets[0];
    entry.san = `{card ${card} ${targets.join('-')}}`;
  }
  if (phase === 'last_chance_resolving') {
    room.cards.lastEvent = { type: 'lastChanceResolved', color, card, targets };
    evaluateRescue(room, color);
    return targets;
  }
  room.cards.phase = 'moving';
  room.cards.remaining = 1;
  room.cards.lastEvent = { type: 'resolved', color, card, targets };
  const key = positionKey(room.fen, room.cards.effects);
  room.positionCounts[key] = (room.positionCounts[key] || 0) + 1;
  if (room.positionCounts[key] >= 3) {
    room.status = 'finished';
    room.result = { winner: null, reason: 'threefold' };
    if (room.clock) room.clock.running = null;
    room.cards.remaining = 0;
  } else {
    evaluateCardsPosition(room);
  }
  return targets;
}

function pgnOf(room) {
  ensureRoomFields(room);
  const out = [];
  let moveNo = 1;
  let lastTurnSeq = -1;
  for (const m of room.moves) {
    if (m.kind === 'card') {
      if (m.color === 'w') out.push(`${moveNo}.`);
      else if (out.length === 0 || /\.$/.test(out[out.length - 1])) out.push(`${moveNo}...`);
      out.push(m.san);
      continue;
    }
    if (m.color === 'w' && !(room.gameMode === 'cards' && room.moves[room.moves.indexOf(m)-1]?.kind === 'card' && room.moves[room.moves.indexOf(m)-1]?.turnSeq === m.turnSeq)) out.push(`${moveNo}.`);
    else if (m.color === 'b' && (out.length === 0 || /\.$/.test(out[out.length - 1]))) out.push(`${moveNo}...`);
    if (room.gameMode === 'dice' && m.diceValue && m.turnSeq !== lastTurnSeq) {
      out.push(`{dice ${m.diceValue}}`);
      lastTurnSeq = m.turnSeq;
    }
    out.push(m.san);
    if (m.color === 'b' && m.turnEnded) moveNo++;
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

/* ---------------- accounts / Elo / leaderboard ----------------
 * Simple in-game account: three-name username + any simple password,
 * no email. Passwords scrypt-hashed with salt,
 * session tokens hashed at rest, login works from any device. */
const AVATARS = ['♞', '♜', '♝', '♛', '♚', '🦁', '🦅', '🐺', '🔥', '⭐', '👑', '🎩'];
const cleanAvatar = (a) => (AVATARS.includes(a) ? a : '♞');
const normalizeUsername = (u) => typeof u === 'string' ? u.trim().replace(/\s+/g, ' ') : '';
const OWNER_USERNAME = 'جهاد ماهر حماد';
const OWNER_CROWNS_GRANT = 1000000;
const isOwnerUsername = (u) => normalizeUsername(u).toLowerCase() === OWNER_USERNAME.toLowerCase();
function applyOwnerGrant(user) {
  if (!user || !isOwnerUsername(user.username)) return false;
  ensureUserFields(user);
  user.owner = true;
  if (user.ownerGranted) return false;
  user.ownerGranted = true;
  user.points += OWNER_CROWNS_GRANT;
  return true;
}
const validUsername = (u) => {
  const parts = normalizeUsername(u).split(' ');
  return parts.length === 3 && parts.every((w) => /^[\p{L}]{2,}$/u.test(w));
};
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return salt + ':' + hash;
}
function verifyPassword(password, stored) {
  try {
    const [salt, hash] = String(stored || '').split(':');
    if (!salt || !hash) return false;
    const calc = crypto.scryptSync(String(password), salt, 64);
    return crypto.timingSafeEqual(calc, Buffer.from(hash, 'hex'));
  } catch { return false; }
}
function ensureUserFields(user) {
  if (!user) return user;
  if (!Number.isFinite(user.points)) user.points = 0;
  if (!Array.isArray(user.owned)) user.owned = [];
  if (!user.cosmetics || typeof user.cosmetics !== 'object') user.cosmetics = {};
  if (!user.pointsDay || typeof user.pointsDay !== 'object') user.pointsDay = { date: '', count: 0 };
  if (!Array.isArray(user.pointGames)) user.pointGames = [];
  if (!Array.isArray(user.history)) user.history = [];
  user.owner = !!user.owner || isOwnerUsername(user.username);
  user.ownerGranted = !!user.ownerGranted;
  return user;
}
function publicUser(user) {
  if (!user) return null;
  ensureUserFields(user);
  return {
    username: user.username, avatar: user.avatar, rating: user.rating,
    wins: user.wins, losses: user.losses, draws: user.draws,
    games: user.wins + user.losses + user.draws, streak: user.streak || 0,
    history: (user.history || []).slice(0, 20),
    prefs: user.prefs || {},
    points: user.points, crowns: user.points, owner: !!user.owner,
    owned: [...user.owned], cosmetics: { ...user.cosmetics },
  };
}
function cosmeticsOfUser(user) {
  if (!user) return {};
  ensureUserFields(user);
  const out = {};
  for (const [slot, id] of Object.entries(user.cosmetics)) {
    const item = storeItem(id);
    if (item && user.owned.includes(id) && (item.piece === slot)) out[slot] = id;
  }
  return out;
}
function abilityOfCosmetics(cosmetics, piece) {
  const item = cosmetics ? storeItem(cosmetics[piece]) : null;
  return item && item.piece === piece ? item.ability : null;
}
function seatHasAbility(seat) {
  if (!seat) return false;
  return !!(abilityOfCosmetics(seat.cosmetics, 'p') || abilityOfCosmetics(seat.cosmetics, 'k'));
}
function awardPoints(user, breakdown) {
  ensureUserFields(user);
  const today = new Date().toISOString().slice(0, 10);
  if (user.pointsDay.date !== today) user.pointsDay = { date: today, count: 0 };
  const diminished = user.pointsDay.count >= 10;
  const awarded = diminished ? Math.ceil(breakdown.total / 2) : breakdown.total;
  user.pointsDay.count++;
  user.points += awarded;
  return { ...breakdown, awarded, diminished, balance: user.points };
}
function userOfToken(token) {
  if (!token || typeof token !== 'string') return null;
  const h = hashToken(token);
  return store.allUsers().find((u) => (u.sessions || []).includes(h)) || null;
}
async function newSession(user) {
  const token = newToken();
  user.sessions = [...(user.sessions || []), hashToken(token)].slice(-10);
  await store.saveUser(user);
  return token;
}
function eloDelta(ratingA, ratingB, scoreA) {
  const expected = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  return Math.round(32 * (scoreA - expected));
}
/** Settle rewards exactly once when a friend game finishes.
 *  Elo: both logged in (different accounts), neither used AI toggle,
 *  neither has an ability outfit equipped. Points (store currency):
 *  every logged-in player earns win/draw/loss points by opponent+mode. */
async function maybeSettleRating(room) {
  if (room.status !== 'finished' || room.ratedSettled) return;
  room.ratedSettled = true;
  const sw = room.seats.w, sb = room.seats.b;
  room.ratingChange = null;
  room.pointsAward = null;
  if (!sw || !sb || !room.result) return;
  const uw = sw.account ? store.getUser(sw.account) : null;
  const ub = sb.account ? store.getUser(sb.account) : null;
  const scoreW = room.result.winner === 'w' ? 1 : room.result.winner === 'b' ? 0 : 0.5;
  const sameAccount = sw.account && sb.account &&
    sw.account.toLowerCase() === sb.account.toLowerCase();
  const rated = !!(uw && ub && !sameAccount && !sw.aiUsed && !sb.aiUsed &&
    !seatHasAbility(sw) && !seatHasAbility(sb));
  let dw = 0, db = 0;
  if (rated) {
    dw = eloDelta(uw.rating, ub.rating, scoreW);
    db = eloDelta(ub.rating, uw.rating, 1 - scoreW);
    room.ratingChange = { w: dw, b: db, rated: true };
  }
  const awards = {};
  const settleOne = (user, seat, oppSeat, oppUser, score, delta) => {
    if (!user || sameAccount) return null;
    ensureUserFields(user);
    const oppKey = (seat.aiUsed || oppSeat.aiUsed)
      ? cleanAiLevel(seat.aiUsed ? seat.aiLevel : oppSeat.aiLevel) : 'friend';
    const breakdown = pointsFor(score === 1 ? 'win' : score === 0 ? 'loss' : 'draw', oppKey, room.gameMode);
    const award = awardPoints(user, breakdown);
    if (rated) {
      user.rating = Math.max(100, user.rating + delta);
      if (score === 1) { user.wins++; user.streak = (user.streak || 0) > 0 ? user.streak + 1 : 1; }
      else if (score === 0) { user.losses++; user.streak = (user.streak || 0) < 0 ? user.streak - 1 : -1; }
      else { user.draws++; user.streak = 0; }
    }
    user.history = [{
      opponent: oppUser ? oppUser.username : (oppSeat.nickname || 'صديق'),
      opponentAvatar: oppUser ? oppUser.avatar : (oppSeat.avatar || '♞'),
      mode: room.gameMode,
      result: score === 1 ? 'win' : score === 0 ? 'loss' : 'draw',
      reason: room.result.reason, delta: rated ? delta : 0, rating: user.rating,
      points: award.awarded, ts: Date.now(),
    }, ...(user.history || [])].slice(0, 50);
    return award;
  };
  awards.w = settleOne(uw, sw, sb, ub, scoreW, dw);
  awards.b = settleOne(ub, sb, sw, uw, 1 - scoreW, db);
  if (awards.w || awards.b) room.pointsAward = awards;
  if (uw && awards.w) await store.saveUser(uw);
  if (ub && awards.b) await store.saveUser(ub);
}

function publicState(room, yourColor, yourRole) {
  ensureRoomFields(room);
  const chess = chessOf(room);
  // Fog of War card: the fogged player's state is filtered SERVER-side.
  // Enemy pieces farther than 1 square from any of their own pieces are
  // removed from the FEN they receive, card targets pointing at hidden
  // pieces are dropped, and opponent move details are redacted, so the
  // hidden position never reaches their client.
  const fogged = yourRole !== 'spectator' && fogActiveFor(room, yourColor);
  let fen = chess.fen();
  let validTargets = [];
  let validPairs = [];
  if (room.gameMode === 'cards' && ['resolving', 'last_chance_resolving', 'king_escape'].includes(room.cards.phase)) {
    const valid = cardValidTargets(room);
    validTargets = valid.targets;
    validPairs = valid.pairs;
    if (fogged) {
      const map = boardMap(room.fen);
      const visible = fogVisibleSquares(map, yourColor);
      const keep = (sq) => visible.has(sq) || !map[sq];
      validTargets = validTargets.filter(keep);
      validPairs = validPairs.filter(([a, b]) => keep(a) && keep(b));
    }
  }
  if (fogged) {
    const map = boardMap(room.fen);
    const visible = fogVisibleSquares(map, yourColor);
    for (const sq of Object.keys(map)) {
      if (map[sq].color !== yourColor && !visible.has(sq)) delete map[sq];
    }
    fen = fenFromBoard(map, room.fen, { enPassant: '-' });
  }
  return {
    code: room.code,
    appVersion: APP_VERSION,
    status: room.status,
    gameMode: room.gameMode,
    dice: room.gameMode === 'dice' ? { ...room.dice } : null,
    cards: room.gameMode === 'cards' ? {
      ...room.cards,
      effects: room.cards.effects.map((e) => ({ ...e })),
      kingShield: { ...room.cards.kingShield },
      pendingSteals: room.cards.pendingSteals.map((x) => ({ ...x })),
      fog: room.cards.fog ? { ...room.cards.fog } : null,
      fogged,
      portals: room.cards.portals ? { squares: [...room.cards.portals.squares], createdTurnSeq: room.cards.portals.createdTurnSeq } : null,
      lastChance: room.cards.lastChance ? { ...room.cards.lastChance } : null,
      validTargets,
      validPairs,
    } : null,
    captured: JSON.parse(JSON.stringify(room.captured)),
    variant: room.variant ? JSON.parse(JSON.stringify(room.variant)) : null,
    ratingChange: room.ratingChange || null,
    pointsAward: room.pointsAward || null,
    kind: room.kind || 'normal',
    yourRole: yourRole || (yourColor ? 'player' : null),
    spectators: (room.spectators || []).map((x) => ({
      name: x.name || '', avatar: x.avatar || '👀', connected: !!x.connected,
      account: x.account || null, host: !!x.host, owner: isOwnerUsername(x.account || ''),
    })),
    kingEscape: room.kingEscape ? { ...room.kingEscape, targets: safeKingSquares(room.fen, room.kingEscape.color) } : null,
    rated: !!(room.seats.w && room.seats.b && room.seats.w.account && room.seats.b.account &&
      room.seats.w.account.toLowerCase() !== room.seats.b.account.toLowerCase() &&
      !room.seats.w.aiUsed && !room.seats.b.aiUsed &&
      !seatHasAbility(room.seats.w) && !seatHasAbility(room.seats.b)),
    fen,
    pgn: fogged ? '' : pgnOf(room),
    moves: room.moves.map((m) => {
      const redact = fogged && m.kind !== 'card' && m.color !== yourColor;
      return { kind: m.kind || 'move', color: m.color, from: redact ? null : m.from, to: redact ? null : m.to, san: redact ? '…' : m.san, promotion: redact ? null : (m.promotion || null), captured: redact ? null : (m.captured || null), diceValue: m.diceValue || null, card: m.card || null, originalCard: m.originalCard || null, converted: !!m.converted, targets: m.targets || null, turnSeq: m.turnSeq ?? null, turnEnded: !!m.turnEnded, portalTo: redact ? null : (m.portalTo || null) };
    }),
    chat: (room.chat || []).map((m) => ({ ...m })),
    turn: room.status === 'active' && room.gameMode === 'dice' ? room.dice.turnColor : room.gameMode === 'cards' ? room.cards.turnColor : chess.turn(),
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
  if (!seat) return { occupied: false, connected: false, nickname: '', aiOptIn: false, aiActive: false, aiLevel: 'intermediate', account: null, avatar: null, rating: null, owner: false, cosmetics: {}, abilities: {}, kingAbilityUsed: false };
  ensureSeatFields(seat);
  const user = seat.account ? store.getUser(seat.account) : null;
  return {
    occupied: true, connected: !!seat.connected,
    nickname: seat.account || seat.nickname || '',
    account: seat.account || null,
    avatar: user ? user.avatar : (seat.avatar || null),
    rating: user ? user.rating : null,
    owner: !!(user && (user.owner || isOwnerUsername(user.username))),
    aiOptIn: seat.aiOptIn, aiActive: seat.aiActive, aiLevel: seat.aiLevel,
    cosmetics: { ...(seat.cosmetics || {}) },
    abilities: {
      pawn: abilityOfCosmetics(seat.cosmetics, 'p'),
      king: abilityOfCosmetics(seat.cosmetics, 'k'),
    },
    kingAbilityUsed: !!seat.kingAbilityUsed,
  };
}

/** Apply one validated sub-move and advance classic/dice/cards state.
 *  Sequence rules (dice + Extra Move card): consecutive legal sub-moves;
 *  giving check ends the turn immediately; checkmate/draw ends the game;
 *  en passant only as the first sub-move after a double push. In Cards
 *  mode shield/freeze constraints filter legal moves, effects follow
 *  pieces (including castling rook and promotion), and checkmate /
 *  stalemate for the next player is judged after they draw and resolve
 *  their card, because Swap/Revive may save them. The king can never be
 *  captured because every sub-move is chess.js-legal and constraint-checked. */

/** Outfit ability moves (pawn + king only), server-validated. Returns
 *  {chessAfter, move} or null. King abilities are once per game. */
function abilityMove(room, color, input) {
  const seat = room.seats && room.seats[color];
  if (!seat || !/^[a-h][1-8]$/.test(input.from || '') || !/^[a-h][1-8]$/.test(input.to || '')) return null;
  const pawnAbility = abilityOfCosmetics(seat.cosmetics, 'p');
  const kingAbility = abilityOfCosmetics(seat.cosmetics, 'k');
  if (!pawnAbility && !kingAbility) return null;
  const map = boardMap(room.fen);
  const piece = map[input.from];
  if (!piece || piece.color !== color) return null;
  const effects = room.gameMode === 'cards' && room.cards ? room.cards.effects : [];
  if (effects.some((e) => e.kind === 'freeze' && e.square === input.from)) return null;
  const [fx, fy] = sqXY(input.from), [tx, ty] = sqXY(input.to);
  const dx = tx - fx, dy = ty - fy;
  const dest = map[input.to];
  const dir = color === 'w' ? 1 : -1;
  let ability = null, captured = null;
  if (piece.type === 'p' && pawnAbility) {
    if (pawnAbility === 'sideways' && dy === 0 && Math.abs(dx) === 1 && !dest) ability = 'sideways';
    else if (pawnAbility === 'jumper' && dx === 0 && dy === 2 * dir && !dest &&
      map[xySq(fx, fy + dir)]) ability = 'jumper';
    else if (pawnAbility === 'backward' && Math.abs(dx) === 1 && dy === -dir &&
      dest && dest.color !== color && dest.type !== 'k' &&
      !effects.some((e) => e.kind === 'shield' && e.square === input.to)) {
      ability = 'backward'; captured = dest.type;
    }
  } else if (piece.type === 'k' && kingAbility && !seat.kingAbilityUsed) {
    if (kingAbility === 'cloak' && Math.max(Math.abs(dx), Math.abs(dy)) === 2 && !dest) ability = 'cloak';
    else if (kingAbility === 'kingSwap' && dest && dest.color === color && dest.type !== 'k') ability = 'kingSwap';
  }
  if (!ability) return null;
  const trial = { ...map };
  if (ability === 'kingSwap') { trial[input.from] = dest; trial[input.to] = piece; }
  else { delete trial[input.from]; trial[input.to] = piece; }
  let castling = room.fen.split(' ')[2];
  const rookRights = { a1: 'Q', h1: 'K', a8: 'q', h8: 'k' };
  if (piece.type === 'k') castling = removeCastlingRights(castling, color === 'w' ? 'KQ' : 'kq');
  for (const sq of [input.from, input.to]) if (rookRights[sq]) castling = removeCastlingRights(castling, rookRights[sq]);
  const fenAfter = fenFromBoard(trial, room.fen, {
    turn: other(color), castling, enPassant: '-',
    halfmove: piece.type === 'p' || captured ? 0 : Number(room.fen.split(' ')[4] || 0) + 1,
    fullmove: Number(room.fen.split(' ')[5] || 1) + (color === 'b' ? 1 : 0),
  });
  if (isCheckFor(fenAfter, color)) return null;
  if (ability === 'cloak' || ability === 'kingSwap') seat.kingAbilityUsed = true;
  const glyph = { p: '♟', k: '♚' }[piece.type];
  return {
    chessAfter: new Chess(fenAfter),
    move: { color, piece: piece.type, from: input.from, to: input.to,
      san: `${glyph}${input.from}-${input.to}✨`, flags: 'ability',
      captured, promotion: null, ability },
  };
}
function kingShieldOutfitAvailable(room, color) {
  const seat = room.seats && room.seats[color];
  return !!(seat && !seat.kingAbilityUsed &&
    abilityOfCosmetics(seat.cosmetics, 'k') === 'kingShieldOutfit');
}

function applyMove(room, color, input) {
  ensureRoomFields(room);
  let chess = chessOf(room);
  if (chess.turn() !== color) return null;
  const isDice = room.gameMode === 'dice';
  const isCards = room.gameMode === 'cards';
  const isSequence = isDice || isCards;
  const opp = other(color);
  const effects = isCards ? room.cards.effects : [];
  const allowed = constrainedMoves(chess, effects);
  const wanted = allowed.find((m) => m.from === input.from && m.to === input.to &&
    (m.promotion || undefined) === (input.promotion || undefined));
  // Chess960 castling: king -> own rook square (or king -> g/c file).
  if (!wanted && room.gameMode === 'chess960') {
    const castle = castling960Moves(room, color).find((m) =>
      m.from === input.from && (m.to === input.to || m.kingTo === input.to));
    if (!castle) return null;
    const map = boardMap(room.fen);
    const rank = color === 'w' ? '1' : '8';
    delete map[castle.from]; delete map[castle.to];
    map[castle.kingTo] = { type: 'k', color };
    map[castle.rookTo] = { type: 'r', color };
    const half = Number(room.fen.split(' ')[4] || 0) + 1;
    const full = Number(room.fen.split(' ')[5] || 1) + (color === 'b' ? 1 : 0);
    const fenAfter = fenFromBoard(map, room.fen, {
      turn: opp, castling: '-', enPassant: '-', halfmove: half, fullmove: full,
    });
    const chessAfter = new Chess(fenAfter);
    const oppInCheck = chessAfter.inCheck();
    const oppLegal = chessAfter.moves().length;
    const san = castle.san + (oppInCheck ? (oppLegal === 0 ? '#' : '+') : '');
    const move = { color, piece: 'k', from: castle.from, to: castle.kingTo, san, flags: castle.side, captured: null, promotion: null, castle960: castle.side };
    room.fen = fenAfter;
    strip960Rights(room, color, move, null);
    const key = positionKey(room.fen, null);
    room.positionCounts[key] = (room.positionCounts[key] || 0) + 1;
    let result = null;
    if (oppInCheck && oppLegal === 0) result = { winner: color, reason: 'checkmate' };
    else if (chessAfter.isInsufficientMaterial()) result = { winner: null, reason: 'insufficient' };
    else if (room.positionCounts[key] >= 3) result = { winner: null, reason: 'threefold' };
    else if (!oppInCheck && oppLegal === 0) result = { winner: null, reason: 'stalemate' };
    room.moves.push({ kind: 'move', color, from: move.from, to: move.to, san, promotion: null, captured: null, diceValue: null, card: null, turnSeq: room.turnSeq, turnEnded: true, castle960: castle.side });
    if (result) {
      room.status = 'finished'; room.result = result;
      if (room.clock) room.clock.running = null;
    } else if (room.clock && room.clock.initialMs) {
      room.clock.running = opp; room.clock.lastTickAt = Date.now();
    }
    return move;
  }
  const abilityResult = !wanted ? abilityMove(room, color, input) : null;
  if (!wanted && !abilityResult) return null;

  // Freeze-rescue lift: the checking piece is frozen, so this turn's moves
  // are generated/applied on a board without it, then it is put back.
  const liftAttackers = isCards && chess.inCheck()
    ? attackerSquares(chess.fen(), color).filter((sq) =>
        effects.some((e) => e.kind === 'freeze' && e.liftsCheck && e.square === sq))
    : [];
  const liftActive = liftAttackers.length > 0 &&
    liftAttackers.length === attackerSquares(chess.fen(), color).length;
  let move;
  if (abilityResult) {
    chess = abilityResult.chessAfter;
    move = abilityResult.move;
  } else if (liftActive) {
    const map = boardMap(chess.fen());
    const lifted = {};
    for (const sq of liftAttackers) { lifted[sq] = map[sq]; delete map[sq]; }
    const fen2 = fenFromBoard(map, chess.fen(), { castling: '-', enPassant: '-' });
    const chess2 = new Chess(fen2);
    try {
      move = chess2.move({ from: input.from, to: input.to, promotion: input.promotion || undefined });
    } catch { return null; }
    if (!move) return null;
    if (wanted.captured && !move.captured) move = { ...move, captured: wanted.captured };
    const afterMap = boardMap(chess2.fen());
    for (const sq of liftAttackers) {
      if (move.to !== sq && capturedSquareOf(move) !== sq) afterMap[sq] = lifted[sq];
    }
    let castling = room.fen.split(' ')[2];
    if (move.piece === 'k') castling = removeCastlingRights(castling, color === 'w' ? 'KQ' : 'kq');
    const rookRights = { a1: 'Q', h1: 'K', a8: 'q', h8: 'k' };
    if (rookRights[move.from]) castling = removeCastlingRights(castling, rookRights[move.from]);
    if (rookRights[capturedSquareOf(move)]) castling = removeCastlingRights(castling, rookRights[capturedSquareOf(move)]);
    const fenAfter = fenFromBoard(afterMap, chess2.fen(), { castling, enPassant: '-' });
    chess = new Chess(fenAfter);
    move = { ...move, san: move.san.replace(/[+#]$/, '') };
  } else {
    try {
      move = chess.move({ from: input.from, to: input.to, promotion: input.promotion || undefined });
    } catch { return null; }
    if (!move) return null;
  }

  const diceValue = isDice ? room.dice.value : null;
  let remainingAfter = isDice ? Math.max(0, room.dice.remaining - 1)
    : isCards ? Math.max(0, room.cards.remaining - 1) : 0;
  let turnEnded = true;
  let result = null;

  // Portals card: landing on a portal square teleports the piece to the
  // other portal square when it is empty and the teleport does not leave
  // your king in check (for the king itself: destination must be safe).
  // Pawns never teleport onto rank 1/8. Portals disappear once used; if
  // the destination is occupied or unsafe, no teleport and they stay.
  let portalTo = null;
  if (isCards && room.cards.portals && room.cards.portals.squares.includes(move.to)) {
    const dest = room.cards.portals.squares.find((sq) => sq !== move.to);
    const map = boardMap(chess.fen());
    const piece = map[move.to];
    if (piece && !map[dest] && !(piece.type === 'p' && (dest[1] === '1' || dest[1] === '8'))) {
      const trial = { ...map };
      delete trial[move.to];
      trial[dest] = piece;
      const trialFen = fenFromBoard(trial, chess.fen(), { enPassant: '-' });
      if (!isCheckFor(trialFen, color)) {
        let castling = chess.fen().split(' ')[2];
        const rookRights = { a1: 'Q', h1: 'K', a8: 'q', h8: 'k' };
        if (piece.type === 'k') castling = removeCastlingRights(castling, color === 'w' ? 'KQ' : 'kq');
        if (rookRights[move.to]) castling = removeCastlingRights(castling, rookRights[move.to]);
        chess = new Chess(fenFromBoard(trial, chess.fen(), { castling, enPassant: '-' }));
        portalTo = dest;
        room.cards.portals = null;
        room.cards.lastEvent = { type: 'portalTeleport', color, from: move.to, to: dest };
      } else {
        room.cards.lastEvent = { type: 'portalBlocked', color, from: move.to, to: dest };
      }
    } else {
      room.cards.lastEvent = { type: 'portalBlocked', color, from: move.to, to: dest };
    }
  }
  const landedSquare = portalTo || move.to;
  const oppInCheck = chess.inCheck();
  const oppLegal = constrainedMoves(chess, isCards ? room.cards.effects : []).length;
  if (liftActive || portalTo) {
    move = { ...move, san: move.san.replace(/[+#]$/, '') + (oppInCheck ? (oppLegal === 0 && !isCards ? '#' : '+') : '') };
  }

  // Track captures (for Revive Pawn) and move/remove card effects.
  if (move.captured && room.captured[color][move.captured] !== undefined) {
    room.captured[color][move.captured]++;
  }
  if (isCards) {
    const capSq = capturedSquareOf(move);
    if (move.captured) room.cards.effects = room.cards.effects.filter((e) => e.square !== capSq);
    const rookMoves = { g1: ['h1', 'f1'], c1: ['a1', 'd1'], g8: ['h8', 'f8'], c8: ['a8', 'd8'] };
    for (const e of room.cards.effects) {
      if (e.square === move.from) {
        e.square = landedSquare;
        e.pieceType = move.promotion || move.piece;
      } else if (move.flags.includes('k') || move.flags.includes('q')) {
        const rm = rookMoves[move.to];
        if (rm && e.square === rm[0]) e.square = rm[1];
      }
    }
  }

  if (!isCards && oppInCheck && oppLegal === 0) {
    result = { winner: color, reason: 'checkmate' };
  } else if (chess.isInsufficientMaterial()) {
    result = { winner: null, reason: 'insufficient' };
  } else if (Number(chess.fen().split(' ')[4] || 0) >= 100) {
    result = { winner: null, reason: 'fifty' };
  }

  if (!result && isSequence && !oppInCheck && remainingAfter > 0) {
    const continuedFen = flipFenTurn(chess.fen(), {
      clearEnPassant: true,
      fullmoveDelta: color === 'b' ? -1 : 0,
    });
    const continued = new Chess(continuedFen);
    const continuedAllowed = constrainedMoves(continued, isCards ? room.cards.effects : []);
    if (continuedAllowed.length > 0) {
      turnEnded = false;
      room.fen = continuedFen;
      if (isDice) {
        room.dice.phase = 'moving'; room.dice.remaining = remainingAfter; room.dice.turnColor = color;
      } else {
        room.cards.phase = 'moving'; room.cards.remaining = remainingAfter; room.cards.turnColor = color;
      }
    } else {
      remainingAfter = 0;
      room.fen = chess.fen();
    }
  } else {
    room.fen = chess.fen();
    remainingAfter = 0;
  }

  const key = positionKey(room.fen, isCards ? room.cards.effects : null);
  room.positionCounts[key] = (room.positionCounts[key] || 0) + 1;
  if (!result && room.positionCounts[key] >= 3) {
    result = { winner: null, reason: 'threefold' };
  }
  if (!result && !isCards && turnEnded && !oppInCheck && oppLegal === 0) {
    result = { winner: null, reason: 'stalemate' };
  }
  // Variants: King of the Hill / Three-Check win conditions.
  if (room.gameMode === 'koth' && move.piece === 'k' && CENTER_SQUARES.includes(landedSquare)) {
    result = { winner: color, reason: 'koth' };
  }
  if (room.gameMode === 'threecheck' && oppInCheck && room.variant) {
    room.variant.checks[color] = Math.min(3, (room.variant.checks[color] || 0) + 1);
    if (room.variant.checks[color] >= 3) result = { winner: color, reason: 'threecheck' };
  }
  if (room.gameMode === 'chess960') strip960Rights(room, color, move, capturedSquareOf(move));

  if (!isCards && result && result.reason === 'checkmate' &&
      kingShieldOutfitAvailable(room, opp) && safeKingSquares(chess.fen(), opp).length) {
    room.seats[opp].kingAbilityUsed = true;
    room.kingEscape = { color: opp, via: 'outfit' };
    result = null;
    turnEnded = true;
    remainingAfter = 0;
  }
  room.moves.push({
    kind: 'move', color, from: move.from, to: move.to, san: move.san,
    promotion: move.promotion || null, captured: move.captured || null,
    diceValue,
    card: isCards ? room.cards.card : null,
    turnSeq: room.turnSeq, turnEnded,
    ...(portalTo ? { portalTo } : {}), ...(move.ability ? { ability: move.ability } : {}),
  });

  if (result) {
    room.status = 'finished';
    room.result = result;
    if (room.clock) room.clock.running = null;
    if (isDice) { room.dice.remaining = 0; room.dice.phase = 'awaiting_roll'; room.dice.turnColor = opp; }
    if (isCards) { room.cards.remaining = 0; room.cards.turnColor = opp; }
  } else if (turnEnded) {
    if (isDice) {
      room.turnSeq++;
      room.dice.phase = 'awaiting_roll';
      room.dice.value = null;
      room.dice.remaining = 0;
      room.dice.turnColor = opp;
      if (room.clock && room.clock.initialMs) {
        room.clock.running = room.kingEscape ? null : opp;
        room.clock.lastTickAt = Date.now();
      }
    } else if (isCards) {
      // Handles effect/fog expiry, Steal Turn skips, clock and entering
      // the King Shield / last-chance flow if the next player is mated.
      advanceCardsTurn(room, color, oppInCheck);
    } else if (room.clock && room.clock.initialMs) {
      room.clock.running = room.kingEscape ? null : opp;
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
      scriptSrc: ["'self'", "'wasm-unsafe-eval'", "'sha256-mo8odo93bKJDCf9SnPWq/wYhmp3kN+Zfk3FqmHnbBA4='"],
      workerSrc: ["'self'", 'blob:'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      manifestSrc: ["'self'"],
    },
  },
}));
app.use(express.json({ limit: '2mb' }));

const vendor = (rel) => path.join(__dirname, 'node_modules', rel);
app.get('/vendor/chess.js', (req, res) => res.set('Cache-Control', NO_CACHE).sendFile(vendor('chess.js/dist/esm/chess.js')));
app.get('/vendor/stockfish.wasm.js', (req, res) => res.set('Cache-Control', NO_CACHE).sendFile(vendor('stockfish.js/stockfish.wasm.js')));
app.get('/vendor/stockfish.wasm', (req, res) => res.type('application/wasm').set('Cache-Control', NO_CACHE).sendFile(vendor('stockfish.js/stockfish.wasm')));
app.get('/vendor/stockfish.js', (req, res) => res.set('Cache-Control', NO_CACHE).sendFile(vendor('stockfish.js/stockfish.js')));


/* ---- SEO: indexable homepage, noindex rooms/unknown routes ---- */
const SITE_URL = 'https://chess-platform-qrvk.onrender.com';
const INDEX_TEMPLATE = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
function sendIndex(req, res) {
  const isHome = req.path === '/' || req.path === '/index.html';
  const isEnglish = isHome && req.query && req.query.lang === 'en';
  let html = INDEX_TEMPLATE;
  if (isEnglish) {
    html = html
      .replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">')
      .replaceAll('شطرنج الملوك | لعبة شطرنج أونلاين مجانية مع صديق أو ضد الكمبيوتر', 'Chess Kings | Free Online Chess vs Computer or a Friend')
      .replaceAll('العب شطرنج الملوك مجاناً أونلاين: ضد الكمبيوتر بمحرك Stockfish أو مع صديق برابط دعوة. أوضاع كلاسيكي ونرد وبطاقات حظ وملك التلة وثلاث كشات وشطرنج 960.', 'Play Chess Kings free online against the Stockfish computer engine or with a friend by invite link. Classic, Dice, Luck Cards, King of the Hill, Three-Check and Chess960 modes.')
      .replace('<meta property="og:locale" content="ar_AR">', '<meta property="og:locale" content="en_US">')
      .replace('<meta property="og:locale:alternate" content="en_US">', '<meta property="og:locale:alternate" content="ar_AR">')
      .replace(`<link rel="canonical" href="${SITE_URL}/">`, `<link rel="canonical" href="${SITE_URL}/?lang=en">`)
      .replace(`<meta property="og:url" content="${SITE_URL}/">`, `<meta property="og:url" content="${SITE_URL}/?lang=en">`);
  }
  if (!isHome) {
    // Private room/invite and unknown SPA routes must never be indexed.
    html = html
      .replace('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">', '<meta name="robots" content="noindex, nofollow, noarchive">')
      .replace('<meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">', '<meta name="googlebot" content="noindex, nofollow, noarchive">');
  }
  res.set('Cache-Control', NO_CACHE)
    .set('X-Robots-Tag', isHome ? 'index, follow' : 'noindex, nofollow, noarchive')
    .type('html')
    .send(html);
}
app.get(['/', '/index.html'], sendIndex);
app.get('/robots.txt', (req, res) => res.type('text/plain').set('Cache-Control', NO_CACHE)
  .sendFile(path.join(__dirname, 'public', 'robots.txt')));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').set('Cache-Control', NO_CACHE)
  .sendFile(path.join(__dirname, 'public', 'sitemap.xml')));
// Google Search Console ownership verification: exact file, served before
// static/SPA catch-all so it is never wrapped in index.html or noindex.
app.get('/google83439d1fc69de304.html', (req, res) => res.type('text/html').set('Cache-Control', NO_CACHE)
  .sendFile(path.join(__dirname, 'public', 'google83439d1fc69de304.html')));

app.get('/healthz', (req, res) => res.set('Cache-Control', NO_CACHE).json({ ok: true, appVersion: APP_VERSION, version: APP_VERSION, rooms: store.all().length, storage: process.env.DATABASE_URL ? 'postgres' : 'json' }));
app.get('/api/rooms/:code', (req, res) => {
  const room = store.get(String(req.params.code || '').toUpperCase());
  res.set('Cache-Control', NO_CACHE);
  if (!room) return res.status(404).json({ ok: false, error: 'ROOM_NOT_FOUND', appVersion: APP_VERSION });
  ensureRoomFields(room);
  res.json({ ok: true, appVersion: APP_VERSION, code: room.code, status: room.status, gameMode: room.gameMode, players: [room.seats.w, room.seats.b].filter(Boolean).length });
});
app.get('/manifest.webmanifest', (req, res) => {
  res.type('application/manifest+json').set('Cache-Control', NO_CACHE)
    .sendFile(path.join(__dirname, 'public', 'manifest.webmanifest'));
});
app.get('/sw.js', (req, res) => {
  res.type('application/javascript').set('Cache-Control', NO_CACHE)
    .sendFile(path.join(__dirname, 'public', 'sw.js'));
});
/* ---- account API (three-name username + simple password) ---- */
app.post('/api/auth/register', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  if (rateLimited(req.ip || 'unknown', 'register', IS_TEST ? 500 : 20)) return res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
  const username = normalizeUsername(req.body?.username);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!validUsername(username)) return res.status(400).json({ ok: false, error: 'USERNAME_NOT_THREE_NAMES' });
  if (!password || password.length > 64) return res.status(400).json({ ok: false, error: 'PASSWORD_INVALID' });
  if (store.getUser(username)) return res.status(409).json({ ok: false, error: 'USERNAME_TAKEN' });
  const user = {
    username, passHash: hashPassword(password), avatar: cleanAvatar(req.body?.avatar),
    rating: 1200, wins: 0, losses: 0, draws: 0, streak: 0, history: [], sessions: [], prefs: {},
    points: 0, owned: [], cosmetics: {}, pointsDay: { date: '', count: 0 }, pointGames: [],
    createdAt: Date.now(),
  };
  applyOwnerGrant(user);
  await store.saveUser(user);
  const token = await newSession(user);
  res.json({ ok: true, token, user: publicUser(user) });
});
app.post('/api/auth/login', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  if (rateLimited(req.ip || 'unknown', 'login', IS_TEST ? 500 : 30)) return res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
  const username = normalizeUsername(req.body?.username);
  // Per-account brake too, so a short code cannot be guessed quickly from many IPs.
  if (!IS_TEST && rateLimited(username.toLowerCase() || 'unknown', 'login-user', 10, 5 * 60000)) return res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = store.getUser(username);
  if (!user || !verifyPassword(password, user.passHash)) {
    return res.status(401).json({ ok: false, error: 'BAD_CREDENTIALS' });
  }
  applyOwnerGrant(user);
  const token = await newSession(user);
  res.json({ ok: true, token, user: publicUser(user) });
});
const bearerUser = (req) => userOfToken(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
app.get('/api/auth/me', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const user = bearerUser(req);
  if (!user) return res.status(401).json({ ok: false, error: 'NOT_LOGGED_IN' });
  // A session opened before an update must still receive a pending owner grant,
  // without forcing a log-out/log-in cycle.
  if (applyOwnerGrant(user)) await store.saveUser(user);
  res.json({ ok: true, user: publicUser(user) });
});
app.post('/api/auth/change-password', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const user = bearerUser(req);
  if (!user) return res.status(401).json({ ok: false, error: 'NOT_LOGGED_IN' });
  if (rateLimited(req.ip || 'unknown', 'change-password', IS_TEST ? 500 : 10)) return res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
  const current = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const next = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  if (!verifyPassword(current, user.passHash)) return res.status(401).json({ ok: false, error: 'BAD_CREDENTIALS' });
  if (next.length < 8 || next.length > 64) return res.status(400).json({ ok: false, error: 'PASSWORD_TOO_SHORT' });
  user.passHash = hashPassword(next);
  // Keep only the session that made the change; every other device must log in again.
  const h = hashToken(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  user.sessions = [h];
  await store.saveUser(user);
  res.json({ ok: true, user: publicUser(user) });
});
app.post('/api/auth/logout', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const user = bearerUser(req);
  if (user) {
    const h = hashToken(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
    user.sessions = (user.sessions || []).filter((x) => x !== h);
    await store.saveUser(user);
  }
  res.json({ ok: true });
});
app.post('/api/auth/prefs', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const user = bearerUser(req);
  if (!user) return res.status(401).json({ ok: false, error: 'NOT_LOGGED_IN' });
  const prefs = {};
  for (const k of ['theme', 'pieceSet', 'sound']) {
    if (typeof req.body?.[k] === 'string' || typeof req.body?.[k] === 'boolean') prefs[k] = req.body[k];
  }
  if (req.body?.avatar !== undefined) user.avatar = cleanAvatar(req.body.avatar);
  user.prefs = { ...(user.prefs || {}), ...prefs };
  await store.saveUser(user);
  res.json({ ok: true, user: publicUser(user) });
});
app.get('/api/leaderboard', (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const players = store.allUsers()
    .filter((u) => !isOwnerUsername(u.username) && !u.owner)
    .map((u) => ({ username: u.username, avatar: u.avatar, rating: u.rating, points: ensureUserFields(u).points, crowns: u.points, owner: false, wins: u.wins, losses: u.losses, draws: u.draws, games: u.wins + u.losses + u.draws }))
    .sort((a, b) => b.rating - a.rating || b.wins - a.wins || a.username.localeCompare(b.username))
    .slice(0, 50);
  res.json({ ok: true, appVersion: APP_VERSION, players });
});

/* ---- store / points / backup / video slot ---- */
app.get('/api/store/catalog', (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  res.json({ ok: true, appVersion: APP_VERSION, items: STORE_CATALOG,
    modePoints: MODE_POINTS, opponentPoints: OPPONENT_POINTS });
});
app.post('/api/store/buy', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const user = bearerUser(req);
  if (!user) return res.status(401).json({ ok: false, error: 'NOT_LOGGED_IN' });
  ensureUserFields(user);
  const item = storeItem(String(req.body?.itemId || ''));
  if (!item) return res.status(404).json({ ok: false, error: 'ITEM_NOT_FOUND' });
  if (user.owned.includes(item.id)) return res.json({ ok: true, alreadyOwned: true, user: publicUser(user) });
  if (user.points < item.price) return res.status(400).json({ ok: false, error: 'INSUFFICIENT_POINTS', points: user.points, price: item.price });
  user.points -= item.price;
  user.owned.push(item.id);
  await store.saveUser(user);
  res.json({ ok: true, item, user: publicUser(user) });
});
app.post('/api/store/equip', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const user = bearerUser(req);
  if (!user) return res.status(401).json({ ok: false, error: 'NOT_LOGGED_IN' });
  ensureUserFields(user);
  const slot = String(req.body?.slot || '');
  const itemId = req.body?.itemId ? String(req.body.itemId) : null;
  if (!['p','n','b','r','q','k','decor'].includes(slot)) return res.status(400).json({ ok: false, error: 'BAD_SLOT' });
  if (!itemId) { delete user.cosmetics[slot]; await store.saveUser(user); return res.json({ ok: true, user: publicUser(user) }); }
  const item = storeItem(itemId);
  if (!item || item.piece !== slot) return res.status(404).json({ ok: false, error: 'ITEM_NOT_FOUND' });
  if (!user.owned.includes(itemId)) return res.status(403).json({ ok: false, error: 'NOT_OWNED' });
  user.cosmetics[slot] = itemId;
  await store.saveUser(user);
  res.json({ ok: true, user: publicUser(user) });
});
app.post('/api/points/computer', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const user = bearerUser(req);
  if (!user) return res.status(401).json({ ok: false, error: 'NOT_LOGGED_IN' });
  ensureUserFields(user);
  const gameId = String(req.body?.gameId || '').slice(0, 80);
  if (!gameId) return res.status(400).json({ ok: false, error: 'BAD_GAME' });
  if (user.pointGames.includes(gameId)) return res.json({ ok: true, duplicate: true, user: publicUser(user) });
  const result = ['win','draw','loss'].includes(req.body?.result) ? req.body.result : null;
  if (!result) return res.status(400).json({ ok: false, error: 'BAD_RESULT' });
  const level = cleanAiLevel(req.body?.level);
  const award = awardPoints(user, pointsFor(result, level, req.body?.mode));
  user.pointGames = [...user.pointGames, gameId].slice(-200);
  user.history = [{ opponent: 'الكمبيوتر', opponentAvatar: '🤖', mode: cleanGameMode(req.body?.mode),
    result, reason: 'computer', delta: 0, rating: user.rating, points: award.awarded, ts: Date.now() },
    ...(user.history || [])].slice(0, 50);
  await store.saveUser(user);
  res.json({ ok: true, award, user: publicUser(user) });
});
function adminAuthorized(req) {
  const secret = process.env.ADMIN_SECRET || '';
  if (!secret) return false;
  const given = String(req.headers['x-admin-secret'] || '');
  const a = Buffer.from(given), b = Buffer.from(secret);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
app.get('/api/admin/export-users', (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  if (!process.env.ADMIN_SECRET) return res.status(404).json({ ok: false, error: 'NOT_FOUND' });
  if (rateLimited(req.ip || 'unknown', 'admin', 10)) return res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
  if (!adminAuthorized(req)) return res.status(403).json({ ok: false, error: 'FORBIDDEN' });
  res.json({ ok: true, exportedAt: new Date().toISOString(), appVersion: APP_VERSION,
    users: store.allUsers().map((u) => ensureUserFields({ ...u })) });
});
app.post('/api/admin/import-users', async (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  if (!process.env.ADMIN_SECRET) return res.status(404).json({ ok: false, error: 'NOT_FOUND' });
  if (rateLimited(req.ip || 'unknown', 'admin', 10)) return res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
  if (!adminAuthorized(req)) return res.status(403).json({ ok: false, error: 'FORBIDDEN' });
  const users = Array.isArray(req.body?.users) ? req.body.users : null;
  if (!users || users.length > 5000) return res.status(400).json({ ok: false, error: 'BAD_BACKUP' });
  let imported = 0;
  for (const raw of users) {
    if (!raw || typeof raw.username !== 'string' || typeof raw.passHash !== 'string') continue;
    const user = ensureUserFields({ ...raw, username: normalizeUsername(raw.username) || raw.username,
      rating: Number(raw.rating) || 1200, wins: Number(raw.wins) || 0,
      losses: Number(raw.losses) || 0, draws: Number(raw.draws) || 0,
      sessions: Array.isArray(raw.sessions) ? raw.sessions : [] });
    await store.saveUser(user);
    imported++;
  }
  res.json({ ok: true, imported });
});
app.get('/api/video-status', (req, res) => {
  res.set('Cache-Control', NO_CACHE);
  const file = path.join(__dirname, 'public', 'video', 'how-to-play.mp4');
  res.json({ ok: true, available: fs.existsSync(file), url: '/video/how-to-play.mp4' });
});
app.use(express.static(path.join(__dirname, 'public'), {
  // HTML/JS/CSS/SW/manifest must never be served stale: an old app.js
  // does not understand newer game modes (e.g. Luck Cards) and would
  // silently show Classic against a newer server. Only icons cache long.
  maxAge: 0,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.webmanifest')) res.type('application/manifest+json');
    const normalized = filePath.split(path.sep).join('/');
    res.set('Cache-Control', normalized.includes('/public/icons/') ? ICON_CACHE : NO_CACHE);
  },
}));
app.get('/room/:code', sendIndex);
app.get(/.*/, sendIndex);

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
  for (const s of sockets) s.emit('state', publicState(room, s.data.color, s.data.role));
}
async function persistAndBroadcast(room) {
  room.updatedAt = Date.now();
  await maybeSettleRating(room);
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
function actorOfToken(room, token) {
  const color = seatOfToken(room, token);
  if (color) return { role: 'player', color };
  if (!token) return null;
  const h = hashToken(token);
  const spec = (room.spectators || []).find((x) => x.tokenHash === h);
  return spec ? { role: 'spectator', color: null, spectator: spec } : null;
}
function makeSeat(token, payload, socketId) {
  const accountUser = userOfToken(payload.accountToken);
  return { tokenHash: hashToken(token),
    nickname: accountUser ? accountUser.username : cleanNickname(payload.nickname),
    account: accountUser ? accountUser.username : null,
    avatar: accountUser ? accountUser.avatar : null,
    cosmetics: cosmeticsOfUser(accountUser),
    kingAbilityUsed: false,
    aiUsed: false, connected: true, socketId, ...aiFields(payload) };
}
function makeSpectator(token, payload, socketId, host) {
  const accountUser = userOfToken(payload.accountToken);
  return { tokenHash: hashToken(token),
    name: accountUser ? accountUser.username : (cleanNickname(payload.nickname) || 'مشاهد'),
    account: accountUser ? accountUser.username : null,
    avatar: accountUser ? accountUser.avatar : '👀',
    host: !!host, connected: true, socketId };
}
const err = (ack, error) => { if (typeof ack === 'function') ack({ ok: false, error }); };
const ok = (ack, data) => { if (typeof ack === 'function') ack({ ok: true, ...data }); };

io.on('connection', (socket) => {
  const ip = socket.handshake.address || 'unknown';

  socket.on('createRoom', async (payload = {}, ack) => {
    try {
      if (rateLimited(ip, 'create', IS_TEST ? 500 : 20)) return err(ack, 'RATE_LIMITED');
      const clockSec = ALLOWED_CLOCKS.includes(Number(payload.timeControl)) ? Number(payload.timeControl) : 0;
      const tournament = payload.tournament === true;
      let color = payload.color === 'b' ? 'b' : payload.color === 'random' ? (crypto.randomBytes(1)[0] % 2 ? 'b' : 'w') : 'w';
      const code = newCode();
      const token = newToken();
      const gameMode = cleanGameMode(payload.gameMode);
      const variant = freshVariant(gameMode, IS_TEST ? payload.testArrangement : null);
      const startFen = variant ? variant.startFen : START_FEN;
      const room = {
        code, createdAt: Date.now(), updatedAt: Date.now(),
        kind: tournament ? 'tournament' : 'normal', spectators: [],
        status: 'waiting', moves: [], version: 0,
        gameMode, fen: startFen, variant, ratedSettled: false, ratingChange: null, pointsAward: null,
        dice: gameMode === 'dice' ? freshDice() : null,
        cards: gameMode === 'cards' ? freshCards() : null, captured: freshCaptured(),
        turnSeq: 0, positionCounts: { [positionKey(startFen)]: 1 },
        seats: { w: null, b: null }, chat: [],
        result: null, drawOffer: null, rematchOffer: null,
        processedMoveIds: [], kingEscape: null,
        clock: { initialMs: clockSec * 1000, whiteMs: clockSec * 1000, blackMs: clockSec * 1000, running: null, lastTickAt: null },
      };
      let role = 'player';
      if (tournament) {
        role = 'spectator'; color = null;
        room.spectators.push(makeSpectator(token, payload, socket.id, true));
      } else {
        room.seats[color] = makeSeat(token, payload, socket.id);
      }
      await store.save(room);
      socket.join(code); socket.data.code = code; socket.data.color = color; socket.data.role = role;
      ok(ack, { code, token, color, role, state: publicState(room, color, role) });
    } catch (e) { console.error(e); err(ack, 'SERVER_ERROR'); }
  });

  socket.on('joinRoom', async (payload = {}, ack) => {
    try {
      const code = String(payload.code || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{8}$/.test(code)) return err(ack, 'ROOM_NOT_FOUND');
      await withRoom(code, async () => {
        const room = store.get(code);
        if (!room) return err(ack, 'ROOM_NOT_FOUND');
        ensureRoomFields(room);
        const actor = actorOfToken(room, payload.token);
        let color = actor ? actor.color : null;
        let role = actor ? actor.role : null;
        let token = payload.token;
        if (!actor) {
          if (rateLimited(ip, 'join', IS_TEST ? 500 : 40)) return err(ack, 'RATE_LIMITED');
          token = newToken();
          const wantSpectate = payload.spectate === true;
          color = !wantSpectate ? (!room.seats.w ? 'w' : !room.seats.b ? 'b' : null) : null;
          if (color) {
            role = 'player';
            room.seats[color] = makeSeat(token, payload, socket.id);
          } else if (wantSpectate || room.kind === 'tournament') {
            role = 'spectator'; color = null;
            room.spectators.push(makeSpectator(token, payload, socket.id, false));
          } else return err(ack, 'ROOM_FULL');
        } else if (role === 'spectator') {
          actor.spectator.connected = true;
          actor.spectator.socketId = socket.id;
          const accountUser = userOfToken(payload.accountToken);
          if (accountUser) { actor.spectator.account = accountUser.username; actor.spectator.name = accountUser.username; actor.spectator.avatar = accountUser.avatar; }
        } else {
          room.seats[color].connected = true;
          room.seats[color].socketId = socket.id;
          ensureSeatFields(room.seats[color]);
          if (payload.nickname) room.seats[color].nickname = cleanNickname(payload.nickname);
          if (payload.aiOptIn === true) room.seats[color].aiOptIn = true;
          if (payload.aiLevel !== undefined) room.seats[color].aiLevel = cleanAiLevel(payload.aiLevel);
          const accountUser = userOfToken(payload.accountToken);
          if (accountUser) {
            room.seats[color].account = accountUser.username;
            room.seats[color].avatar = accountUser.avatar;
            room.seats[color].nickname = accountUser.username;
            room.seats[color].cosmetics = cosmeticsOfUser(accountUser);
          }
        }
        if (room.seats.w && room.seats.b && room.status === 'waiting') {
          room.status = 'active';
          if (room.clock.initialMs) { room.clock.running = 'w'; room.clock.lastTickAt = Date.now(); }
        }
        socket.join(code); socket.data.code = code; socket.data.color = color; socket.data.role = role;
        room.version++;
        await persistAndBroadcast(room);
        ok(ack, { code, token, color, role, state: publicState(room, color, role) });
      });
    } catch (e) { console.error(e); err(ack, 'SERVER_ERROR'); }
  });

  async function authed(payload, ack, fn, opts = {}) {
    const code = String(payload.code || socket.data.code || '').toUpperCase();
    await withRoom(code, async () => {
      const room = store.get(code);
      if (!room) return err(ack, 'ROOM_NOT_FOUND');
      ensureRoomFields(room);
      const actor = actorOfToken(room, payload.token);
      if (!actor) return err(ack, 'NOT_A_PLAYER');
      if (actor.role === 'spectator' && !opts.spectator) return err(ack, 'SPECTATOR_CANNOT_PLAY');
      await fn(room, actor.color, actor);
    }).catch((e) => { console.error(e); err(ack, 'SERVER_ERROR'); });
  }

  socket.on('move', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    const clientMoveId = String(payload.clientMoveId || '').slice(0, 64);
    if (clientMoveId && room.processedMoveIds.includes(clientMoveId)) {
      return ok(ack, { duplicate: true, state: publicState(room, color) });
    }
    if (room.status !== 'active') return err(ack, 'GAME_NOT_ACTIVE');
    ensureRoomFields(room);
    if (room.kingEscape) {
      if (room.kingEscape.color !== color) return err(ack, 'NOT_YOUR_TURN');
      const target = String(payload.to || '');
      if (!safeKingSquares(room.fen, color).includes(target)) return err(ack, 'ILLEGAL_MOVE');
      const map = boardMap(room.fen);
      const kingSq = kingSquareOf(map, color);
      const trial = { ...map }; delete trial[kingSq]; trial[target] = { type: 'k', color };
      let castling = removeCastlingRights(room.fen.split(' ')[2], color === 'w' ? 'KQ' : 'kq');
      room.fen = fenFromBoard(trial, room.fen, { turn: color, castling, enPassant: '-' });
      room.moves.push({ kind: 'move', color, from: kingSq, to: target, san: `♚${kingSq}-${target}🛡️`, promotion: null, captured: null, diceValue: null, card: null, turnSeq: room.turnSeq, turnEnded: false, ability: 'kingShieldOutfit' });
      room.kingEscape = null;
      if (room.gameMode === 'dice') { room.dice.phase = 'awaiting_roll'; room.dice.turnColor = color; room.dice.remaining = 0; room.dice.value = null; }
      if (room.clock && room.clock.initialMs) { room.clock.running = color; room.clock.lastTickAt = Date.now(); }
      room.version++;
      await persistAndBroadcast(room);
      return ok(ack, { state: publicState(room, color) });
    }
    const turnColor = room.gameMode === 'dice' ? room.dice.turnColor : room.gameMode === 'cards' ? room.cards.turnColor : chessOf(room).turn();
    if (turnColor !== color) return err(ack, 'NOT_YOUR_TURN');
    if (room.gameMode === 'dice' && (room.dice.phase !== 'moving' || room.dice.remaining <= 0)) {
      return err(ack, 'DICE_NOT_ROLLED');
    }
    if (room.gameMode === 'cards' && ['awaiting_draw', 'last_chance_draw'].includes(room.cards.phase)) return err(ack, 'CARD_NOT_DRAWN');
    if (room.gameMode === 'cards' && ['resolving', 'last_chance_resolving', 'king_escape'].includes(room.cards.phase)) return err(ack, 'CARD_NOT_RESOLVED');
    if (room.gameMode === 'cards' && (room.cards.phase !== 'moving' || room.cards.remaining <= 0)) {
      return err(ack, 'CARD_NOT_DRAWN');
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
    if (room.kingEscape) return err(ack, 'KING_ESCAPE_FIRST');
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


  // Luck Cards draw: server-side crypto randomness, only by the player
  // whose turn it is and only in the awaiting-draw phase. No re-draws;
  // the card is persisted and broadcast so both players see the same card
  // and a refresh/reconnect cannot change it.
  socket.on('drawCard', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    ensureRoomFields(room);
    if (room.gameMode !== 'cards') return err(ack, 'NOT_CARDS_MODE');
    if (room.status !== 'active') return err(ack, 'GAME_NOT_ACTIVE');
    if (room.cards.turnColor !== color) return err(ack, 'NOT_YOUR_TURN');
    if (!['awaiting_draw', 'last_chance_draw'].includes(room.cards.phase)) return err(ack, 'CARD_ALREADY_DRAWN');
    const snap = settleClock(room);
    if (room.clock.initialMs && ((color === 'w' && snap.whiteMs <= 0) || (color === 'b' && snap.blackMs <= 0))) {
      room.status = 'finished';
      room.result = { winner: other(color), reason: 'timeout' };
      room.clock.running = null; room.version++;
      await persistAndBroadcast(room);
      return err(ack, 'TIMEOUT');
    }
    // testCard/testPortals are honoured ONLY under NODE_ENV=test.
    const forced = IS_TEST && CARD_TYPES.includes(payload.testCard) ? payload.testCard : null;
    const testPortals = IS_TEST && Array.isArray(payload.testPortals) ? payload.testPortals : null;
    drawCard(room, color, forced, testPortals);
    room.version++;
    if (room.clock.initialMs && room.status === 'active') {
      // Clock stays paused through last-chance / king-escape resolution.
      const paused = ['last_chance_draw', 'last_chance_resolving', 'king_escape'].includes(room.cards.phase);
      room.clock.running = paused ? null : room.cards.turnColor;
      room.clock.lastTickAt = Date.now();
    }
    await persistAndBroadcast(room);
    io.in(room.code).emit('cardDraw', {
      code: room.code, color, card: room.cards.card, originalCard: room.cards.originalCard,
      converted: room.cards.converted, drawId: room.cards.drawId,
      lastChance: !!room.cards.lastChance || room.status === 'finished',
    });
    ok(ack, { card: room.cards.card, state: publicState(room, color) });
  }));

  socket.on('applyCard', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    ensureRoomFields(room);
    if (room.gameMode !== 'cards') return err(ack, 'NOT_CARDS_MODE');
    if (room.status !== 'active') return err(ack, 'GAME_NOT_ACTIVE');
    if (room.cards.turnColor !== color) return err(ack, 'NOT_YOUR_TURN');
    if (!['resolving', 'last_chance_resolving', 'king_escape'].includes(room.cards.phase)) return err(ack, 'CARD_NOT_RESOLVING');
    const snap = settleClock(room);
    if (room.clock.initialMs && ((color === 'w' && snap.whiteMs <= 0) || (color === 'b' && snap.blackMs <= 0))) {
      room.status = 'finished';
      room.result = { winner: other(color), reason: 'timeout' };
      room.clock.running = null; room.version++;
      await persistAndBroadcast(room);
      return err(ack, 'TIMEOUT');
    }
    const targets = applyCardTarget(room, color, payload);
    if (!targets) return err(ack, 'INVALID_CARD_TARGET');
    room.version++;
    if (room.clock.initialMs && room.status === 'active') {
      const paused = ['last_chance_draw', 'last_chance_resolving', 'king_escape'].includes(room.cards.phase);
      room.clock.running = paused ? null : room.cards.turnColor;
      room.clock.lastTickAt = Date.now();
    }
    await persistAndBroadcast(room);
    io.in(room.code).emit('cardResolved', {
      code: room.code, color, card: room.cards.card, targets, drawId: room.cards.drawId,
    });
    ok(ack, { targets, state: publicState(room, color) });
  }));

  // In-game chat for friend rooms in ALL modes. Members only (authed),
  // length-limited, HTML stripped server-side (client also escapes),
  // rate-limited per seat, history kept in the room (last 50, survives
  // reconnect and rematch).
  socket.on('chatMessage', (payload = {}, ack) => authed(payload, ack, async (room, color, actor) => {
    ensureRoomFields(room);
    const raw = typeof payload.text === 'string' ? payload.text : '';
    const text = raw.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!text) return err(ack, 'CHAT_EMPTY');
    if (raw.trim().length > 200) return err(ack, 'CHAT_TOO_LONG');
    if (rateLimited(ip + ':' + room.code + ':' + (color || actor.spectator.name), 'chat', IS_TEST ? 12 : 8, 10000)) {
      return err(ack, 'RATE_LIMITED');
    }
    const msg = {
      id: crypto.randomBytes(6).toString('base64url'),
      color: color || null,
      role: actor.role,
      nickname: actor.role === 'spectator'
        ? (actor.spectator.account || actor.spectator.name || 'مشاهد')
        : (room.seats[color].account || room.seats[color].nickname || ''),
      owner: isOwnerUsername(actor.role === 'spectator'
        ? (actor.spectator.account || '')
        : (room.seats[color].account || '')),
      text,
      ts: Date.now(),
    };
    room.chat.push(msg);
    if (room.chat.length > 50) room.chat = room.chat.slice(-50);
    room.version++;
    await persistAndBroadcast(room);
    io.in(room.code).emit('chatMessage', { code: room.code, message: msg });
    ok(ack, { message: msg, state: publicState(room, color, actor.role) });
  }, { spectator: true }));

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
    for (const c of ['w', 'b']) if (room.seats[c]) { ensureSeatFields(room.seats[c]); room.seats[c].aiActive = false; room.seats[c].aiUsed = false; room.seats[c].kingAbilityUsed = false; }
    ensureRoomFields(room); // rematch keeps the same gameMode
    room.moves = []; room.result = null; room.drawOffer = null; room.rematchOffer = null;
    room.ratedSettled = false; room.ratingChange = null; room.pointsAward = null; room.kingEscape = null;
    // chat history is intentionally kept across a rematch
    room.processedMoveIds = [];
    room.variant = freshVariant(room.gameMode); // 960: new random position
    room.fen = room.variant ? room.variant.startFen : START_FEN; room.turnSeq = 0;
    room.positionCounts = { [positionKey(room.fen)]: 1 };
    room.dice = room.gameMode === 'dice' ? freshDice() : null;
    room.cards = room.gameMode === 'cards' ? freshCards() : null;
    room.captured = freshCaptured();
    room.status = room.seats.w && room.seats.b ? 'active' : 'waiting';
    const init = room.clock ? room.clock.initialMs : 0;
    room.clock = { initialMs: init, whiteMs: init, blackMs: init, running: init && room.status === 'active' ? 'w' : null, lastTickAt: Date.now() };
    room.version++;
    // update socket colour mapping for everyone in the room
    const sockets = await io.in(room.code).fetchSockets();
    for (const s of sockets) if (s.data.role === 'player' && s.data.color) s.data.color = other(s.data.color);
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
    if (seat.aiActive) seat.aiUsed = true; // rated games exclude AI-toggle use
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
    const { code, color, role } = socket.data;
    if (!code) return;
    await withRoom(code, async () => {
      const room = store.get(code);
      if (!room) return;
      ensureRoomFields(room);
      if (role === 'spectator') {
        const spec = room.spectators.find((x) => x.socketId === socket.id);
        if (spec) { spec.connected = false; await persistAndBroadcast(room); }
        return;
      }
      if (!color || !room.seats[color]) return;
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
    for (const spec of room.spectators || []) spec.connected = false;
  }
  server.listen(PORT, () => console.log(`Chess platform listening on :${PORT} (storage: ${process.env.DATABASE_URL ? 'postgres' : 'json file'})`));
}
if (require.main === module) start().catch((e) => { console.error(e); process.exit(1); });

module.exports = { app, server, io, store, start, _test: { validUsername, normalizeUsername, pointsFor, STORE_CATALOG, storeItem, abilityMove, awardPoints, ensureUserFields, eloDelta, random960Arrangement, fen960, castling960Of, castling960Moves, freshVariant, publicUser, applyOwnerGrant, isOwnerUsername, OWNER_USERNAME, OWNER_CROWNS_GRANT, maybeSettleRating, hashPassword, verifyPassword,  constrainedMoves, cardValidTargets, drawCard, applyCardTarget, evaluateCardsPosition, freshCards, freshCaptured, positionKey, applyMove, enterMateFlow, maybeEnterMateFlow, evaluateRescue, safeKingSquares, attackerSquares, stormShuffle, publicState, fogVisibleSquares, advanceCardsTurn, isMated } };
