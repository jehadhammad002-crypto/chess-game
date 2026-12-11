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
const GAME_MODES = ['classic', 'dice', 'cards'];
const CARD_TYPES = ['extra', 'shield', 'freeze', 'swap', 'revive'];
const cleanGameMode = (m) => (GAME_MODES.includes(m) ? m : 'classic');
function freshDice() {
  return { phase: 'awaiting_roll', turnColor: 'w', value: null, remaining: 0, rollId: 0 };
}
function freshCards() {
  return {
    phase: 'awaiting_draw', turnColor: 'w', card: null, originalCard: null,
    converted: false, remaining: 0, drawId: 0, target: null, targets: null,
    effects: [], lastEvent: null,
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
    if (!['awaiting_draw', 'resolving', 'moving'].includes(room.cards.phase)) room.cards.phase = 'awaiting_draw';
    if (!['w', 'b'].includes(room.cards.turnColor)) room.cards.turnColor = room.fen.split(' ')[1] || 'w';
    room.cards.card = CARD_TYPES.includes(room.cards.card) ? room.cards.card : null;
    room.cards.originalCard = CARD_TYPES.includes(room.cards.originalCard) ? room.cards.originalCard : room.cards.card;
    room.cards.converted = room.cards.converted === true;
    room.cards.remaining = Math.max(0, Math.min(2, Number(room.cards.remaining) || 0));
    room.cards.drawId = Number(room.cards.drawId) || 0;
    if (!Array.isArray(room.cards.effects)) room.cards.effects = [];
    room.cards.effects = room.cards.effects.filter((e) => e && ['shield', 'freeze'].includes(e.kind) &&
      ['w', 'b'].includes(e.color) && /^[a-h][1-8]$/.test(e.square || ''));
    if (room.cards.phase !== 'awaiting_draw' && !room.cards.card) room.cards.phase = 'awaiting_draw';
    if (room.cards.phase === 'moving' && room.cards.remaining === 0) room.cards.phase = 'awaiting_draw';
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
  if (!Number.isFinite(room.turnSeq)) room.turnSeq = 0;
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
  return chess.moves({ verbose: true }).filter((m) => {
    if (effects.some((e) => e.kind === 'freeze' && e.color === m.color && e.square === m.from)) return false;
    if (m.captured) {
      const capSq = capturedSquareOf(m);
      if (effects.some((e) => e.kind === 'shield' && e.color !== m.color && e.square === capSq)) return false;
    }
    return true;
  });
}
function isCheckFor(fen, color) {
  const parts = fen.split(' ');
  parts[1] = color; parts[3] = '-';
  try { return new Chess(parts.join(' ')).inCheck(); } catch { return false; }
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
  if (card === 'shield') {
    return { targets: Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !shieldSq.has(sq)).sort(), pairs: [] };
  }
  if (card === 'freeze') {
    return { targets: Object.keys(map).filter((sq) => map[sq].color === opp && map[sq].type !== 'k' && !frozenSq.has(sq)).sort(), pairs: [] };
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
      const trial = { ...map, [a]: map[b], [b]: map[a] };
      const fen = fenFromBoard(trial, room.fen, { enPassant: '-' });
      if (!isCheckFor(fen, color) && !isCheckFor(fen, opp)) pairs.push([a, b]);
    }
    return { targets: [...new Set(pairs.flat())].sort(), pairs };
  }
  return { targets: [], pairs: [] };
}
function expireCardEffects(room, endingTurnSeq) {
  if (room.gameMode === 'cards' && room.cards) {
    room.cards.effects = room.cards.effects.filter((e) => e.expiresAfterTurnSeq > endingTurnSeq);
  }
}
function finishCardsTurnPass(room, color, reason) {
  // Used when freeze constraints leave no allowed move: the turn passes
  // (not stalemate) and play continues with the opponent drawing a card.
  expireCardEffects(room, room.turnSeq);
  room.turnSeq++;
  room.cards.phase = 'awaiting_draw';
  room.cards.card = null; room.cards.originalCard = null; room.cards.converted = false;
  room.cards.remaining = 0; room.cards.target = null; room.cards.targets = null;
  room.cards.turnColor = other(color);
  room.cards.lastEvent = { type: reason, color };
  const parts = room.fen.split(' ');
  parts[1] = other(color); parts[3] = '-';
  if (color === 'b') parts[5] = String(Number(parts[5] || 1) + 1);
  room.fen = parts.join(' ');
  if (room.clock && room.clock.initialMs) {
    room.clock.running = other(color);
    room.clock.lastTickAt = Date.now();
  }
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
    room.status = 'finished';
    room.result = { winner: other(color), reason: 'checkmate' };
    if (room.clock) room.clock.running = null;
    room.cards.remaining = 0;
    return true;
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
function drawCard(room, color, forcedCard) {
  const originalCard = forcedCard || CARD_TYPES[crypto.randomInt(0, CARD_TYPES.length)];
  let card = originalCard;
  let converted = false;
  room.cards.card = card;
  room.cards.originalCard = originalCard;
  room.cards.target = null; room.cards.targets = null;
  if (card !== 'extra') {
    const valid = cardValidTargets(room);
    if (!valid.targets.length) { card = 'extra'; converted = true; room.cards.card = card; }
  }
  room.cards.converted = converted;
  room.cards.remaining = card === 'extra' ? 2 : 1;
  room.cards.phase = card === 'extra' ? 'moving' : 'resolving';
  room.cards.drawId++;
  room.cards.lastEvent = { type: 'draw', color, card, originalCard, converted };
  room.moves.push({
    kind: 'card', color, from: null, to: null,
    san: `{card ${card}${converted ? ' (converted from ' + originalCard + ')' : ''}}`,
    promotion: null, card, originalCard, converted, targets: null,
    turnSeq: room.turnSeq, turnEnded: false,
  });
  evaluateCardsPosition(room);
  return room.cards;
}
function applyCardTarget(room, color, payload = {}) {
  const opp = other(color);
  const card = room.cards.card;
  const valid = cardValidTargets(room);
  const map = boardMap(room.fen);
  let targets = null;
  if (card === 'swap') {
    const a = String(payload.target || payload.from || '');
    const b = String(payload.target2 || payload.to || (Array.isArray(payload.targets) ? payload.targets[1] : ''));
    const first = Array.isArray(payload.targets) ? String(payload.targets[0] || '') : a;
    targets = [first, b];
    if (!valid.pairs.some(([x, y]) => (x === targets[0] && y === targets[1]) || (x === targets[1] && y === targets[0]))) return null;
    const [sqA, sqB] = targets;
    const trial = { ...map, [sqA]: map[sqB], [sqB]: map[sqA] };
    let castling = room.fen.split(' ')[2];
    const rookRights = { a1: 'Q', h1: 'K', a8: 'q', h8: 'k' };
    for (const sq of targets) if (rookRights[sq]) castling = removeCastlingRights(castling, rookRights[sq]);
    room.fen = fenFromBoard(trial, room.fen, {
      castling, enPassant: '-',
      halfmove: Number(room.fen.split(' ')[4] || 0) + 1,
    });
    for (const e of room.cards.effects) {
      if (e.square === sqA) e.square = sqB;
      else if (e.square === sqB) e.square = sqA;
    }
  } else if (['shield', 'freeze', 'revive'].includes(card)) {
    const target = String(payload.target || (Array.isArray(payload.targets) ? payload.targets[0] : ''));
    if (!valid.targets.includes(target)) return null;
    targets = [target];
    if (card === 'revive') {
      const trial = { ...map, [target]: { type: 'p', color } };
      room.fen = fenFromBoard(trial, room.fen, { enPassant: '-', halfmove: 0 });
      room.captured[opp].p = Math.max(0, room.captured[opp].p - 1);
    } else {
      const piece = map[target];
      room.cards.effects.push({
        kind: card, color: piece.color, square: target, pieceType: piece.type,
        createdTurnSeq: room.turnSeq, expiresAfterTurnSeq: room.turnSeq + 1,
      });
      const parts = room.fen.split(' ');
      parts[3] = '-';
      parts[4] = String(Number(parts[4] || 0) + 1);
      room.fen = parts.join(' ');
    }
  } else return null;

  room.cards.target = targets[0];
  room.cards.targets = targets;
  room.cards.phase = 'moving';
  room.cards.remaining = 1;
  room.cards.lastEvent = { type: 'resolved', color, card, targets };
  const entry = [...room.moves].reverse().find((m) => m.kind === 'card' && m.turnSeq === room.turnSeq && !m.targets);
  if (entry) {
    entry.targets = targets;
    entry.from = targets[0]; entry.to = targets[1] || targets[0];
    entry.san = `{card ${card} ${targets.join('-')}}`;
  }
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

function publicState(room, yourColor) {
  ensureRoomFields(room);
  const chess = chessOf(room);
  return {
    code: room.code,
    appVersion: APP_VERSION,
    status: room.status,
    gameMode: room.gameMode,
    dice: room.gameMode === 'dice' ? { ...room.dice } : null,
    cards: room.gameMode === 'cards' ? {
      ...room.cards,
      effects: room.cards.effects.map((e) => ({ ...e })),
      validTargets: room.cards.phase === 'resolving' ? cardValidTargets(room).targets : [],
      validPairs: room.cards.phase === 'resolving' ? cardValidTargets(room).pairs : [],
    } : null,
    captured: JSON.parse(JSON.stringify(room.captured)),
    fen: chess.fen(),
    pgn: pgnOf(room),
    moves: room.moves.map((m) => ({ kind: m.kind || 'move', color: m.color, from: m.from, to: m.to, san: m.san, promotion: m.promotion || null, captured: m.captured || null, diceValue: m.diceValue || null, card: m.card || null, originalCard: m.originalCard || null, converted: !!m.converted, targets: m.targets || null, turnSeq: m.turnSeq ?? null, turnEnded: !!m.turnEnded })),
    turn: room.status === 'active' && room.gameMode === 'dice' ? room.dice.turnColor : room.status === 'active' && room.gameMode === 'cards' ? room.cards.turnColor : chess.turn(),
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

/** Apply one validated sub-move and advance classic/dice/cards state.
 *  Sequence rules (dice + Extra Move card): consecutive legal sub-moves;
 *  giving check ends the turn immediately; checkmate/draw ends the game;
 *  en passant only as the first sub-move after a double push. In Cards
 *  mode shield/freeze constraints filter legal moves, effects follow
 *  pieces (including castling rook and promotion), and checkmate /
 *  stalemate for the next player is judged after they draw and resolve
 *  their card, because Swap/Revive may save them. The king can never be
 *  captured because every sub-move is chess.js-legal and constraint-checked. */
function applyMove(room, color, input) {
  ensureRoomFields(room);
  const chess = chessOf(room);
  if (chess.turn() !== color) return null;
  const effects = room.gameMode === 'cards' ? room.cards.effects : [];
  const allowed = constrainedMoves(chess, effects);
  const wanted = allowed.find((m) => m.from === input.from && m.to === input.to &&
    (m.promotion || undefined) === (input.promotion || undefined));
  if (!wanted) return null;
  let move;
  try {
    move = chess.move({ from: input.from, to: input.to, promotion: input.promotion || undefined });
  } catch { return null; }
  if (!move) return null;

  const isDice = room.gameMode === 'dice';
  const isCards = room.gameMode === 'cards';
  const isSequence = isDice || isCards;
  const diceValue = isDice ? room.dice.value : null;
  let remainingAfter = isDice ? Math.max(0, room.dice.remaining - 1)
    : isCards ? Math.max(0, room.cards.remaining - 1) : 0;
  let turnEnded = true;
  let result = null;
  const opp = other(color);
  const oppInCheck = chess.inCheck();
  const oppLegal = constrainedMoves(chess, effects).length;
  const oppLegalUnconstrained = chess.moves().length;

  // Track captures (for Revive Pawn) and move/remove card effects.
  if (move.captured) {
    room.captured[color][move.captured] = (room.captured[color][move.captured] || 0) + 1;
  }
  if (isCards) {
    const capSq = capturedSquareOf(move);
    if (move.captured) room.cards.effects = room.cards.effects.filter((e) => e.square !== capSq);
    const rookMoves = { g1: ['h1', 'f1'], c1: ['a1', 'd1'], g8: ['h8', 'f8'], c8: ['a8', 'd8'] };
    for (const e of room.cards.effects) {
      if (e.square === move.from) {
        e.square = move.to;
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

  room.moves.push({
    kind: 'move', color, from: move.from, to: move.to, san: move.san,
    promotion: move.promotion || null, captured: move.captured || null,
    diceValue,
    card: isCards ? room.cards.card : null,
    turnSeq: room.turnSeq, turnEnded,
  });

  if (result) {
    room.status = 'finished';
    room.result = result;
    if (room.clock) room.clock.running = null;
    if (isDice) { room.dice.remaining = 0; room.dice.phase = 'awaiting_roll'; room.dice.turnColor = opp; }
    if (isCards) { room.cards.remaining = 0; room.cards.turnColor = opp; }
  } else if (turnEnded) {
    const endingTurnSeq = room.turnSeq;
    room.turnSeq++;
    if (isDice) {
      room.dice.phase = 'awaiting_roll';
      room.dice.value = null;
      room.dice.remaining = 0;
      room.dice.turnColor = opp;
    }
    if (isCards) {
      expireCardEffects(room, endingTurnSeq);
      room.cards.phase = 'awaiting_draw';
      room.cards.card = null; room.cards.originalCard = null; room.cards.converted = false;
      room.cards.remaining = 0; room.cards.target = null; room.cards.targets = null;
      room.cards.turnColor = opp;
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
      manifestSrc: ["'self'"],
    },
  },
}));
app.use(express.json({ limit: '32kb' }));

const vendor = (rel) => path.join(__dirname, 'node_modules', rel);
app.get('/vendor/chess.js', (req, res) => res.set('Cache-Control', NO_CACHE).sendFile(vendor('chess.js/dist/esm/chess.js')));
app.get('/vendor/stockfish.wasm.js', (req, res) => res.set('Cache-Control', NO_CACHE).sendFile(vendor('stockfish.js/stockfish.wasm.js')));
app.get('/vendor/stockfish.wasm', (req, res) => res.type('application/wasm').set('Cache-Control', NO_CACHE).sendFile(vendor('stockfish.js/stockfish.wasm')));
app.get('/vendor/stockfish.js', (req, res) => res.set('Cache-Control', NO_CACHE).sendFile(vendor('stockfish.js/stockfish.js')));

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
const sendIndex = (req, res) => res.set('Cache-Control', NO_CACHE)
  .sendFile(path.join(__dirname, 'public', 'index.html'));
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
        cards: gameMode === 'cards' ? freshCards() : null, captured: freshCaptured(),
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
    const turnColor = room.gameMode === 'dice' ? room.dice.turnColor : room.gameMode === 'cards' ? room.cards.turnColor : chessOf(room).turn();
    if (turnColor !== color) return err(ack, 'NOT_YOUR_TURN');
    if (room.gameMode === 'dice' && (room.dice.phase !== 'moving' || room.dice.remaining <= 0)) {
      return err(ack, 'DICE_NOT_ROLLED');
    }
    if (room.gameMode === 'cards' && room.cards.phase === 'awaiting_draw') return err(ack, 'CARD_NOT_DRAWN');
    if (room.gameMode === 'cards' && room.cards.phase === 'resolving') return err(ack, 'CARD_NOT_RESOLVED');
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
    if (room.cards.phase !== 'awaiting_draw') return err(ack, 'CARD_ALREADY_DRAWN');
    const snap = settleClock(room);
    if (room.clock.initialMs && ((color === 'w' && snap.whiteMs <= 0) || (color === 'b' && snap.blackMs <= 0))) {
      room.status = 'finished';
      room.result = { winner: other(color), reason: 'timeout' };
      room.clock.running = null; room.version++;
      await persistAndBroadcast(room);
      return err(ack, 'TIMEOUT');
    }
    // testCard is honoured ONLY under NODE_ENV=test for deterministic tests.
    const forced = IS_TEST && CARD_TYPES.includes(payload.testCard) ? payload.testCard : null;
    drawCard(room, color, forced);
    room.version++;
    if (room.clock.initialMs && room.status === 'active') {
      room.clock.running = room.cards.turnColor;
      room.clock.lastTickAt = Date.now();
    }
    await persistAndBroadcast(room);
    io.in(room.code).emit('cardDraw', {
      code: room.code, color, card: room.cards.card, originalCard: room.cards.originalCard,
      converted: room.cards.converted, drawId: room.cards.drawId,
    });
    ok(ack, { card: room.cards.card, state: publicState(room, color) });
  }));

  socket.on('applyCard', (payload = {}, ack) => authed(payload, ack, async (room, color) => {
    ensureRoomFields(room);
    if (room.gameMode !== 'cards') return err(ack, 'NOT_CARDS_MODE');
    if (room.status !== 'active') return err(ack, 'GAME_NOT_ACTIVE');
    if (room.cards.turnColor !== color) return err(ack, 'NOT_YOUR_TURN');
    if (room.cards.phase !== 'resolving') return err(ack, 'CARD_NOT_RESOLVING');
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
      room.clock.running = room.cards.turnColor;
      room.clock.lastTickAt = Date.now();
    }
    await persistAndBroadcast(room);
    io.in(room.code).emit('cardResolved', {
      code: room.code, color, card: room.cards.card, targets, drawId: room.cards.drawId,
    });
    ok(ack, { targets, state: publicState(room, color) });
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
    ensureRoomFields(room); // rematch keeps the same gameMode (classic/dice/cards)
    room.moves = []; room.result = null; room.drawOffer = null; room.rematchOffer = null;
    room.processedMoveIds = [];
    room.fen = START_FEN; room.turnSeq = 0;
    room.positionCounts = { [positionKey(START_FEN)]: 1 };
    room.dice = room.gameMode === 'dice' ? freshDice() : null;
    room.cards = room.gameMode === 'cards' ? freshCards() : null;
    room.captured = freshCaptured();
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

module.exports = { app, server, io, store, start, _test: { constrainedMoves, cardValidTargets, drawCard, applyCardTarget, evaluateCardsPosition, freshCards, freshCaptured, positionKey } };
