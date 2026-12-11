import { Chess } from '/vendor/chess.js';

/* ============ i18n ============ */
const STR = {
  ar: {
    appName:'شطرنج الملوك', appTag:'منصة الشطرنج العربية', welcome:'مرحباً', settings:'الإعدادات',
    rules:'قوانين الشطرنج', howTo:'كيف تلعب', support:'الدعم',
    heroTitle:'لعبة الملوك، بتجربة تليق بها',
    heroSub:'العب ضد محرك شطرنج حقيقي، أو أنشئ غرفة خاصة وادعُ صديقك برابط واحد — دون تسجيل.',
    vsComputer:'العب ضد الكمبيوتر', vsComputerSub:'أربعة مستويات قوة حقيقية بمحرك Stockfish',
    vsFriend:'العب مع صديق', vsFriendSub:'غرفة خاصة ورابط دعوة ومزامنة مباشرة',
    back:'→ رجوع', chooseLevel:'اختر مستوى الكمبيوتر',
    beginner:'مبتدئ', intermediate:'متوسط', advanced:'متقدم', expert:'خبير', expertSub:'أقوى إعداد عملي',
    yourColor:'لونك', white:'الأبيض ♔', black:'الأسود ♚', random:'عشوائي', startGame:'ابدأ المباراة',
    createRoom:'إنشاء غرفة', joinRoom:'الانضمام إلى غرفة', timeControl:'الوقت لكل لاعب',
    unlimited:'بلا حد', min:'دقائق', minute:'دقيقة', nicknameOpt:'اسم مستعار (اختياري)',
    roomCode:'رمز الغرفة', joinHint:'أو افتح رابط الدعوة الذي أرسله صديقك مباشرة.',
    inviteLink:'رابط الدعوة', copy:'نسخ', copied:'تم النسخ ✓', moves:'النقلات',
    footer:'شطرنج الملوك — محرك Stockfish مفتوح المصدر (GPL-3.0)', promoteTo:'رقِّ البيدق إلى',
    you:'أنت', friend:'صديقك', computer:'الكمبيوتر', waitingFriend:'بانتظار انضمام صديقك…',
    waitingSub:'أرسل له رابط الدعوة أو رمز الغرفة من اللوحة الجانبية.',
    yourTurn:'دورك', oppTurn:'دور الخصم', thinking:'الكمبيوتر يفكّر…', check:'كش!',
    connected:'متصل', reconnecting:'جارٍ إعادة الاتصال…', disconnected:'انقطع الاتصال',
    oppConnected:'الخصم متصل', oppDisconnected:'الخصم غير متصل حالياً — ستستمر المباراة عند عودته',
    flip:'قلب اللوحة', resign:'استسلام', draw:'عرض تعادل', rematch:'مباراة جديدة (إعادة)',
    newGame:'مباراة جديدة', undo:'تراجع', hint:'تحليل معلن (تلميح)', analysing:'جارٍ التحليل…',
    home:'القائمة الرئيسية', inspect:'معاينة اللوحة',
    drawOffered:'عرض عليك الخصم التعادل', accept:'قبول', decline:'رفض',
    drawWaiting:'أرسلت عرض تعادل — بانتظار رد الخصم',
    rematchOffered:'طلب الخصم مباراة إعادة (ستتبادل الألوان)', rematchWaiting:'طلبت مباراة إعادة — بانتظار الخصم',
    youWin:'فزت! 🎉', youLose:'خسرت المباراة', drawResult:'انتهت بالتعادل',
    reason_checkmate:'كش مات', reason_stalemate:'جمود (لا نقلات قانونية)', reason_resign:'بالاستسلام',
    reason_agreement:'باتفاق الطرفين', reason_timeout:'بانتهاء الوقت', reason_insufficient:'لعدم كفاية القطع للمات',
    reason_threefold:'بتكرار الوضع ثلاث مرات', reason_fifty:'بقاعدة الخمسين نقلة',
    whiteWins:'فاز الأبيض', blackWins:'فاز الأسود',
    err_ROOM_NOT_FOUND:'الغرفة غير موجودة. تحقق من الرمز.', err_ROOM_FULL:'هذه الغرفة ممتلئة (لاعبان بالفعل).',
    err_ILLEGAL_MOVE:'نقلة غير قانونية.', err_NOT_YOUR_TURN:'ليس دورك الآن.',
    err_GAME_NOT_ACTIVE:'المباراة غير نشطة.', err_RATE_LIMITED:'محاولات كثيرة — انتظر قليلاً.',
    err_SERVER_ERROR:'حدث خطأ في الخادم. حاول مجدداً.', err_TIMEOUT:'انتهى وقتك.',
    err_NOT_A_PLAYER:'أنت لست لاعباً في هذه الغرفة.', err_generic:'حدث خطأ. حاول مجدداً.',
    enterCode:'أدخل رمز الغرفة أولاً.', creating:'جارٍ إنشاء الغرفة…', joining:'جارٍ الانضمام…',
    analysisBest:'أفضل نقلة بحسب التحليل المعلن:', analysisNote:'هذا تحليل شفاف بمحرك Stockfish، متاح في وضع الكمبيوتر أو بعد انتهاء مباراة الصديق.',
    theme:'مظهر اللوحة', themeClassic:'كلاسيكي', themeEmerald:'زمردي', themeSlate:'رمادي',
    sound:'الصوت', highlights:'إبراز النقلات القانونية', animations:'الحركات والانتقالات', language:'اللغة',
    materialAdv:'+',
  },
  en: {
    appName:'Chess Kings', appTag:'Arabic-first chess platform', welcome:'Welcome', settings:'Settings',
    rules:'Chess Rules', howTo:'How to Play', support:'Support',
    heroTitle:'The game of kings, done properly',
    heroSub:'Play against a real chess engine, or create a private room and invite a friend with one link — no registration.',
    vsComputer:'Play vs Computer', vsComputerSub:'Four genuine strength levels powered by Stockfish',
    vsFriend:'Play with a Friend', vsFriendSub:'Private room, invite link, live synchronisation',
    back:'← Back', chooseLevel:'Choose computer level',
    beginner:'Beginner', intermediate:'Intermediate', advanced:'Advanced', expert:'Expert', expertSub:'Strongest practical setting',
    yourColor:'Your colour', white:'White ♔', black:'Black ♚', random:'Random', startGame:'Start game',
    createRoom:'Create a Room', joinRoom:'Join a Room', timeControl:'Time per player',
    unlimited:'Unlimited', min:'min', minute:'min', nicknameOpt:'Nickname (optional)',
    roomCode:'Room code', joinHint:'Or simply open the invite link your friend sent you.',
    inviteLink:'Invite link', copy:'Copy', copied:'Copied ✓', moves:'Moves',
    footer:'Chess Kings — open-source Stockfish engine (GPL-3.0)', promoteTo:'Promote pawn to',
    you:'You', friend:'Your friend', computer:'Computer', waitingFriend:'Waiting for your friend to join…',
    waitingSub:'Send them the invite link or room code from the side panel.',
    yourTurn:'Your turn', oppTurn:"Opponent's turn", thinking:'Computer is thinking…', check:'Check!',
    connected:'Connected', reconnecting:'Reconnecting…', disconnected:'Connection lost',
    oppConnected:'Opponent connected', oppDisconnected:'Opponent is offline — the game resumes when they return',
    flip:'Flip board', resign:'Resign', draw:'Offer draw', rematch:'Rematch',
    newGame:'New game', undo:'Undo', hint:'Open analysis (hint)', analysing:'Analysing…',
    home:'Main menu', inspect:'Inspect board',
    drawOffered:'Your opponent offers a draw', accept:'Accept', decline:'Decline',
    drawWaiting:'Draw offer sent — waiting for reply',
    rematchOffered:'Opponent wants a rematch (colours swap)', rematchWaiting:'Rematch requested — waiting for opponent',
    youWin:'You win! 🎉', youLose:'You lose', drawResult:'Draw',
    reason_checkmate:'by checkmate', reason_stalemate:'by stalemate', reason_resign:'by resignation',
    reason_agreement:'by agreement', reason_timeout:'on time', reason_insufficient:'insufficient material',
    reason_threefold:'by threefold repetition', reason_fifty:'by the fifty-move rule',
    whiteWins:'White wins', blackWins:'Black wins',
    err_ROOM_NOT_FOUND:'Room not found. Check the code.', err_ROOM_FULL:'This room is full (two players already).',
    err_ILLEGAL_MOVE:'Illegal move.', err_NOT_YOUR_TURN:'It is not your turn.',
    err_GAME_NOT_ACTIVE:'The game is not active.', err_RATE_LIMITED:'Too many attempts — wait a moment.',
    err_SERVER_ERROR:'Server error. Please retry.', err_TIMEOUT:'Your time ran out.',
    err_NOT_A_PLAYER:'You are not a player in this room.', err_generic:'Something went wrong. Please retry.',
    enterCode:'Enter the room code first.', creating:'Creating room…', joining:'Joining…',
    analysisBest:'Best move from open analysis:', analysisNote:'Transparent Stockfish analysis, available in computer mode or after a friend game ends.',
    theme:'Board theme', themeClassic:'Classic', themeEmerald:'Emerald', themeSlate:'Slate',
    sound:'Sound', highlights:'Highlight legal moves', animations:'Animations', language:'Language',
    materialAdv:'+',
  },
};
const INFO = {
  welcome: {
    ar:['مرحباً بك في شطرنج الملوك','<p>منصة شطرنج عربية فاخرة. العب ضد محرك Stockfish الحقيقي بأربعة مستويات، أو أنشئ غرفة خاصة وادعُ صديقك برابط واحد للعب المباشر من جهازين مختلفين — دون أي تسجيل.</p><p>التحليل بالمحرك متاح بشفافية كاملة في وضع الكمبيوتر وبعد انتهاء مباريات الأصدقاء.</p>'],
    en:['Welcome to Chess Kings','<p>A premium Arabic-first chess platform. Play the real Stockfish engine at four levels, or create a private room and invite a friend with one link to play live from two devices — no registration.</p><p>Engine analysis is fully transparent: available in computer mode and after friend games end.</p>'],
  },
  rules: {
    ar:['قوانين الشطرنج','<ul><li>يتحرك كل نوع قطعة بحسب قواعده المعروفة، ولا يجوز ترك ملكك في كش.</li><li><b>التبييت:</b> نقل الملك خانتين نحو الرخ ثم الرخ إلى جانبه، إذا لم يتحرك أيٌّ منهما ولم يمر الملك عبر خانة مهددة.</li><li><b>الأخذ بالتجاوز (en passant):</b> إذا تقدم بيدق الخصم خانتين بجانب بيدقك، يمكنك أخذه كما لو تقدم خانة واحدة، في النقلة التالية فقط.</li><li><b>الترقية:</b> البيدق الذي يصل إلى الصف الأخير يُرقّى إلى وزير أو رخ أو فيل أو حصان.</li><li><b>التعادل:</b> بالجمود، أو اتفاق الطرفين، أو تكرار الوضع ثلاث مرات، أو قاعدة الخمسين نقلة، أو عدم كفاية القطع.</li><li>تنتهي المباراة بكش مات أو الاستسلام أو انتهاء الوقت (إن فُعّلت الساعة).</li></ul>'],
    en:['Chess Rules','<ul><li>Each piece moves by its standard rules; you may never leave your king in check.</li><li><b>Castling:</b> king moves two squares toward a rook, rook hops beside it — only if neither has moved and the king does not pass through check.</li><li><b>En passant:</b> a pawn that advances two squares beside yours may be captured as if it moved one, on the next move only.</li><li><b>Promotion:</b> a pawn reaching the last rank promotes to queen, rook, bishop or knight.</li><li><b>Draws:</b> stalemate, agreement, threefold repetition, fifty-move rule, or insufficient material.</li><li>Games end by checkmate, resignation, or timeout when a clock is used.</li></ul>'],
  },
  how: {
    ar:['كيف تلعب','<ul><li><b>ضد الكمبيوتر:</b> اختر المستوى ولونك ثم ابدأ. زر «تحليل معلن» يعرض أفضل نقلة بشفافية.</li><li><b>مع صديق:</b> أنشئ غرفة وانسخ رابط الدعوة وأرسله لصديقك، أو شارك رمز الغرفة. يدخل صديقك مباشرة إلى المباراة.</li><li>حرّك القطع بالنقر عليها ثم على الخانة الهدف، أو بالسحب والإفلات، ويعمل اللمس على الجوال.</li><li>إذا انقطع اتصالك أو حدّثت الصفحة، تعود تلقائياً إلى مقعدك ووضع مباراتك نفسه.</li></ul>'],
    en:['How to Play','<ul><li><b>Vs computer:</b> pick a level and colour, then start. The open-analysis button transparently shows the best move.</li><li><b>With a friend:</b> create a room and send the invite link, or share the room code. Your friend lands straight in the game.</li><li>Move by clicking a piece then its destination, or drag and drop; touch works on mobile.</li><li>If you disconnect or refresh, you automatically return to your seat and exact position.</li></ul>'],
  },
  support: {
    ar:['الدعم','<ul><li><b>صديقي لا يستطيع الدخول:</b> تأكد من نسخ رابط الدعوة كاملاً، وأن الغرفة لم تمتلئ بلاعبين.</li><li><b>انقطع الاتصال:</b> لا تغلق الرابط؛ ستعيد اللعبة الاتصال تلقائياً وتستعيد مباراتك. تحديث الصفحة آمن أيضاً.</li><li><b>الرمز لا يعمل:</b> الرموز 8 أحرف وأرقام، وتُدخل دون مسافات.</li><li><b>المحرك بطيء:</b> مستوى الخبير يفكّر أطول عمداً؛ جرّب مستوى أخف على الأجهزة الضعيفة.</li></ul>'],
    en:['Support','<ul><li><b>My friend cannot join:</b> make sure the full invite link was copied and the room does not already have two players.</li><li><b>Connection dropped:</b> keep the tab open; the game reconnects and restores your match. Refreshing is safe too.</li><li><b>Code rejected:</b> codes are 8 characters with no spaces.</li><li><b>Engine feels slow:</b> Expert deliberately thinks longer; try a lighter level on weak devices.</li></ul>'],
  },
};

/* ============ settings / state ============ */
const $ = (s) => document.querySelector(s);
const settings = Object.assign(
  { lang:'ar', theme:'classic', sound:true, highlights:true, animations:true },
  JSON.parse(localStorage.getItem('chessKings.settings') || '{}'));
const t = (k) => (STR[settings.lang] && STR[settings.lang][k]) || STR.ar[k] || k;
function saveSettings(){ localStorage.setItem('chessKings.settings', JSON.stringify(settings)); }

const GLYPH = { k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟' };
const LEVELS = {
  beginner:     { skill:0,  depth:1,  movetime:150 },
  intermediate: { skill:6,  depth:6,  movetime:500 },
  advanced:     { skill:13, depth:11, movetime:900 },
  expert:       { skill:20, depth:18, movetime:1800 },
};
let mode = null;               // 'computer' | 'friend'
let chess = new Chess();
let orientation = 'w';
let myColor = 'w';
let level = 'intermediate';
let selected = null;
let legalTargets = [];
let lastMove = null;
let hintSquares = null;
let engineThinking = false;
let computerOver = false;
let socket = null;
let friend = null;             // {code, token, state, receivedAt}
let overlayDismissedFor = null;

/* ============ sound ============ */
let audioCtx = null;
function beep(freq, dur = 0.07, type = 'sine', gain = 0.05){
  if (!settings.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch {}
}
const sndMove = () => beep(520, .06, 'triangle');
const sndCapture = () => beep(240, .1, 'square', .04);
const sndCheck = () => { beep(880, .09); setTimeout(() => beep(880, .09), 110); };
const sndEnd = () => { beep(660, .12); setTimeout(() => beep(880, .16), 140); };

function toast(msg){
  const el = $('#toast'); el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toast._h); toast._h = setTimeout(() => el.classList.add('hidden'), 3200);
}
async function copyText(text){
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); ta.remove();
  }
  toast(t('copied'));
}

/* ============ engine (Stockfish WASM in a worker) ============ */
const engine = {
  worker:null, ready:null, chain:Promise.resolve(), pending:null,
  init(){
    if (this.worker) return this.ready;
    const wasmOk = typeof WebAssembly === 'object' &&
      WebAssembly.validate(Uint8Array.of(0x0,0x61,0x73,0x6d,0x01,0x00,0x00,0x00));
    this.worker = new Worker(wasmOk ? '/vendor/stockfish.wasm.js' : '/vendor/stockfish.js');
    this.ready = new Promise((resolve) => {
      const onMsg = (e) => {
        const line = String(e.data);
        if (line === 'uciok') { this.worker.postMessage('isready'); }
        if (line === 'readyok') { this.worker.removeEventListener('message', onMsg); resolve(); }
      };
      this.worker.addEventListener('message', onMsg);
      this.worker.postMessage('uci');
    });
    this.worker.addEventListener('message', (e) => {
      const line = String(e.data);
      if (this.pending) {
        if (line.startsWith('info') && line.includes(' score ')) this.pending.info = line;
        if (line.startsWith('bestmove')) {
          const p = this.pending; this.pending = null;
          p.resolve({ best: line.split(/\s+/)[1], info: p.info || '' });
        }
      }
    });
    return this.ready;
  },
  bestMove(fen, cfg){
    const run = async () => {
      await this.init();
      return new Promise((resolve) => {
        this.pending = { resolve, info:'' };
        this.worker.postMessage('ucinewgame');
        this.worker.postMessage(`setoption name Skill Level value ${cfg.skill}`);
        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${cfg.depth} movetime ${cfg.movetime}`);
        setTimeout(() => { if (this.pending) this.worker.postMessage('stop'); }, cfg.movetime + 4000);
      });
    };
    const result = this.chain.then(run, run);
    this.chain = result.catch(() => {});
    return result;
  },
};
/* small opening book for variety (UCI lines) */
const BOOK = [
  'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6',           // Ruy Lopez
  'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6',           // Italian
  'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6',           // Sicilian
  'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6',                     // French
  'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4',                 // Caro-Kann
  'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6',                     // Queen's Gambit
  'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4',                     // Nimzo-Indian
  'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6',            // King's Indian
  'c2c4 e7e5 b1c3 g8f6 g2g3 d7d5',                     // English
  'd2d4 d7d5 c2c4 c7c6 g1f3 g8f6',                     // Slav
  'e2e4 d7d5 e4d5 d8d5 b1c3 d5a5',                     // Scandinavian
  'd2d4 g8f6 c1f4 e7e6 e2e3 c7c5',                     // London
  'e2e4 d7d6 d2d4 g8f6 b1c3 g7g6',                     // Pirc
].map((s) => s.split(' '));
function bookMove(){
  const played = chess.history({ verbose:true }).map((m) => m.from + m.to + (m.promotion || ''));
  if (played.length >= 8) return null;
  const candidates = [];
  for (const line of BOOK) {
    if (line.length > played.length && played.every((m, i) => line[i] === m)) candidates.push(line[played.length]);
  }
  if (!candidates.length) return null;
  const uniq = [...new Set(candidates)];
  return uniq[Math.floor(Math.random() * uniq.length)];
}

/* ============ views ============ */
function show(view){
  for (const v of ['home','computer','friend','game']) $('#view-' + v).classList.toggle('hidden', v !== view);
  window.scrollTo({ top:0 });
}
function applyLanguage(){
  document.documentElement.lang = settings.lang;
  document.documentElement.dir = settings.lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $('#langBtn').textContent = settings.lang === 'ar' ? 'English' : 'العربية';
  document.body.dataset.theme = settings.theme;
  document.body.classList.toggle('no-anim', !settings.animations);
  if (mode) renderGame();
}

/* ============ board rendering ============ */
const FILES = 'abcdefgh';
function squareName(file, rank){ return FILES[file] + (rank + 1); }
function renderBoard(){
  const board = $('#board'); board.innerHTML = '';
  const pos = chess.board(); // [rank8..rank1][file a..h]
  const checkSq = chess.inCheck() ? findKing(chess.turn()) : null;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const rank = orientation === 'w' ? 7 - r : r;
      const file = orientation === 'w' ? f : 7 - f;
      const name = squareName(file, rank);
      const piece = pos[7 - rank][file];
      const sq = document.createElement('div');
      sq.className = 'sq ' + ((file + rank) % 2 ? 'light' : 'dark');
      sq.dataset.square = name;
      if (lastMove && (lastMove.from === name || lastMove.to === name)) sq.classList.add('last');
      if (selected === name) sq.classList.add('selected');
      if (checkSq === name) sq.classList.add('check');
      if (hintSquares && hintSquares.from === name) sq.classList.add('hint-from');
      if (hintSquares && hintSquares.to === name) sq.classList.add('hint-to');
      if (settings.highlights) {
        const target = legalTargets.find((m) => m.to === name);
        if (target) {
          const mark = document.createElement('span');
          mark.className = target.captured || target.flags.includes('e') ? 'ring-capture' : 'dot-move';
          sq.appendChild(mark);
        }
      }
      if (f === 0) { const c = document.createElement('span'); c.className = 'coord rank'; c.textContent = rank + 1; sq.appendChild(c); }
      if (r === 7) { const c = document.createElement('span'); c.className = 'coord file'; c.textContent = FILES[file]; sq.appendChild(c); }
      if (piece) {
        const p = document.createElement('span');
        p.className = 'piece ' + piece.color;
        p.textContent = GLYPH[piece.type];
        p.dataset.square = name;
        sq.appendChild(p);
      }
      board.appendChild(sq);
    }
  }
}
function findKing(color){
  const pos = chess.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const p = pos[r][f];
    if (p && p.type === 'k' && p.color === color) return squareName(f, 7 - r);
  }
  return null;
}
function capturedInfo(){
  const start = { p:8, n:2, b:2, r:2, q:1 };
  const now = { w:{p:0,n:0,b:0,r:0,q:0}, b:{p:0,n:0,b:0,r:0,q:0} };
  const values = { p:1, n:3, b:3, r:5, q:9 };
  let scoreW = 0, scoreB = 0;
  for (const row of chess.board()) for (const p of row) {
    if (!p || p.type === 'k') continue;
    now[p.color][p.type]++;
    if (p.color === 'w') scoreW += values[p.type]; else scoreB += values[p.type];
  }
  const takenBy = (color) => {
    const enemy = color === 'w' ? 'b' : 'w';
    let html = '';
    for (const type of ['q','r','b','n','p']) {
      const missing = start[type] - now[enemy][type];
      for (let i = 0; i < missing; i++) html += `<span class="cap-${enemy}">${GLYPH[type]}</span>`;
    }
    return html;
  };
  return { takenBy, diff: scoreW - scoreB };
}
function fmtClock(ms){
  if (ms == null) return '';
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function clockRemaining(){
  if (!friend || !friend.state || !friend.state.clock.initialMs) return null;
  const c = friend.state.clock;
  let { whiteMs, blackMs } = c;
  if (c.running && friend.state.status === 'active') {
    const elapsed = Date.now() - friend.receivedAt;
    if (c.running === 'w') whiteMs -= elapsed; else blackMs -= elapsed;
  }
  return { w: Math.max(0, whiteMs), b: Math.max(0, blackMs), running: c.running };
}
function playerBar(el, color){
  const cap = capturedInfo();
  let name, sub = '';
  if (mode === 'computer') {
    name = color === myColor ? t('you') : `${t('computer')} · ${t(level)}`;
  } else if (friend && friend.state) {
    const seat = friend.state.seats[color];
    name = seat.nickname || (color === myColor ? t('you') : t('friend'));
    sub = !seat.occupied ? t('waitingFriend') : seat.connected ? '● ' + t('connected') : '○ ' + t('disconnected');
  }
  const adv = (color === 'w' ? cap.diff : -cap.diff);
  const clocks = clockRemaining();
  el.innerHTML = `
    <div class="player-info">
      <span class="avatar" style="color:${color === 'w' ? '#faf5e6' : '#0d0a06'};text-shadow:0 0 3px rgba(243,234,216,.7)">${color === 'w' ? '♔' : '♚'}</span>
      <span><span class="player-name">${escapeHtml(name)}</span>
      ${sub ? `<div class="player-sub">${escapeHtml(sub)}</div>` : ''}</span>
      <span class="captured">${cap.takenBy(color)}${adv > 0 ? `<small> +${adv}</small>` : ''}</span>
    </div>
    ${clocks ? `<span class="clock ${clocks.running === color && friend.state.status === 'active' ? 'active' : ''} ${clocks[color] < 20000 ? 'low' : ''}" data-clock="${color}">${fmtClock(clocks[color])}</span>` : ''}`;
}
function escapeHtml(s){ return String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function resultText(){
  let result = null;
  if (mode === 'friend' && friend && friend.state) result = friend.state.result;
  else if (computerOver) result = computerOver;
  if (!result) return null;
  const reason = t('reason_' + result.reason);
  if (!result.winner) return `${t('drawResult')} — ${reason}`;
  if (mode === 'computer' || friend) {
    return (result.winner === myColor ? t('youWin') : t('youLose')) + ` — ${reason}`;
  }
  return (result.winner === 'w' ? t('whiteWins') : t('blackWins')) + ` — ${reason}`;
}
function statusText(){
  if (mode === 'friend' && friend && friend.state) {
    const s = friend.state;
    if (s.status === 'waiting') return [t('waitingFriend'), t('waitingSub')];
    if (s.status === 'finished') return [resultText(), ''];
    const opp = s.seats[myColor === 'w' ? 'b' : 'w'];
    const main = (s.turn === myColor ? t('yourTurn') : t('oppTurn')) + (s.inCheck ? ' · ' + t('check') : '');
    return [main, opp.connected ? t('oppConnected') : t('oppDisconnected')];
  }
  if (computerOver) return [resultText(), ''];
  if (engineThinking) return [t('thinking'), ''];
  return [(chess.turn() === myColor ? t('yourTurn') : t('oppTurn')) + (chess.inCheck() ? ' · ' + t('check') : ''), ''];
}

function renderGame(){
  renderBoard();
  playerBar($('#topBar'), orientation === 'w' ? 'b' : 'w');
  playerBar($('#bottomBar'), orientation);
  const [main, sub] = statusText();
  $('#statusBox').innerHTML = escapeHtml(main) + (sub ? `<small>${escapeHtml(sub)}</small>` : '');
  // moves
  const hist = chess.history();
  let html = '';
  for (let i = 0; i < hist.length; i += 2) {
    html += `<li><span class="mv">${hist[i]}</span>${hist[i + 1] ? `<span class="mv">${hist[i + 1]}</span>` : ''}</li>`;
  }
  const ml = $('#moveList'); ml.innerHTML = html; ml.scrollTop = ml.scrollHeight;
  $('#fenInput').value = chess.fen();
  $('#pgnInput').value = chess.pgn();
  renderInvite(); renderOffers(); renderControls(); renderOverlay();
}
function renderInvite(){
  const showInvite = mode === 'friend' && friend;
  $('#inviteBox').classList.toggle('hidden', !showInvite);
  if (showInvite) {
    $('#inviteInput').value = location.origin + '/room/' + friend.code;
    $('#codeInput').value = friend.code;
  }
}
function renderOffers(){
  const box = $('#offerBox');
  box.classList.add('hidden'); box.innerHTML = '';
  if (mode !== 'friend' || !friend || !friend.state) return;
  const s = friend.state;
  const offer = (text, kind) => {
    box.classList.remove('hidden');
    box.innerHTML = `${escapeHtml(text)}<div class="row">
      <button class="chip-btn" data-offer="${kind}" data-accept="1">${t('accept')}</button>
      <button class="chip-btn" data-offer="${kind}" data-accept="0">${t('decline')}</button></div>`;
  };
  if (s.status === 'active' && s.drawOffer && s.drawOffer !== myColor) offer(t('drawOffered'), 'draw');
  else if (s.status === 'active' && s.drawOffer === myColor) { box.classList.remove('hidden'); box.textContent = t('drawWaiting'); }
  else if (s.status === 'finished' && s.rematchOffer && s.rematchOffer !== myColor) offer(t('rematchOffered'), 'rematch');
  else if (s.status === 'finished' && s.rematchOffer === myColor) { box.classList.remove('hidden'); box.textContent = t('rematchWaiting'); }
  box.querySelectorAll('[data-offer]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.offer === 'draw') friendEmit('drawRespond', { accept: b.dataset.accept === '1' });
    else if (b.dataset.accept === '1') friendEmit('rematch', {});
    else friendEmit('rematchDecline', {});
  }));
}
function renderControls(){
  const c = $('#controls'); c.innerHTML = '';
  const btn = (label, fn, cls = '', disabled = false) => {
    const b = document.createElement('button');
    b.textContent = label; b.className = cls; b.disabled = disabled;
    b.addEventListener('click', fn); c.appendChild(b); return b;
  };
  const finished = mode === 'friend' ? friend?.state?.status === 'finished' : !!computerOver;
  const active = mode === 'friend' ? friend?.state?.status === 'active' : !computerOver;
  btn('⇅ ' + t('flip'), () => { orientation = orientation === 'w' ? 'b' : 'w'; renderGame(); });
  if (mode === 'computer') {
    btn(t('hint'), analyse, '', engineThinking || chess.turn() !== myColor && !finished);
    btn(t('undo'), undoComputer, '', engineThinking || chess.history().length === 0);
    if (active) btn(t('resign'), () => { computerOver = { winner: myColor === 'w' ? 'b' : 'w', reason:'resign' }; sndEnd(); renderGame(); }, 'danger');
    btn(t('newGame'), () => startComputerGame(myColor));
  } else {
    if (finished) btn(t('hint'), analyse);
    if (active) {
      btn(t('draw'), () => friendEmit('drawOffer', {}));
      btn(t('resign'), () => friendEmit('resign', {}), 'danger');
    }
    if (finished) btn(t('rematch'), () => friendEmit('rematch', {}));
  }
  btn(t('home'), goHome);
}
function renderOverlay(){
  const ov = $('#boardOverlay');
  ov.classList.add('hidden'); ov.innerHTML = '';
  if (mode === 'friend' && friend?.state?.status === 'waiting') {
    ov.classList.remove('hidden');
    ov.innerHTML = `<div><div class="spinner"></div><div class="big">${t('waitingFriend')}</div><p>${t('waitingSub')}</p></div>`;
    return;
  }
  const finished = mode === 'friend' ? friend?.state?.status === 'finished' : !!computerOver;
  const key = finished ? chess.fen() + JSON.stringify(mode === 'friend' ? friend.state.result : computerOver) : null;
  if (finished && overlayDismissedFor !== key) {
    ov.classList.remove('hidden');
    ov.innerHTML = `<div><div class="big">${escapeHtml(resultText() || '')}</div>
      <p><button class="chip-btn" id="inspectBtn">${t('inspect')}</button></p></div>`;
    $('#inspectBtn').addEventListener('click', () => { overlayDismissedFor = key; renderOverlay(); });
  }
}
function goHome(){
  mode = null; selected = null; legalTargets = []; hintSquares = null;
  $('#connStatus').classList.add('hidden');
  history.replaceState(null, '', '/');
  show('home');
}

/* ============ move input ============ */
function myTurn(){
  if (mode === 'computer') return !computerOver && !engineThinking && chess.turn() === myColor;
  if (mode === 'friend') return friend?.state?.status === 'active' && friend.state.turn === myColor;
  return false;
}
function selectSquare(name){
  selected = name;
  legalTargets = chess.moves({ square:name, verbose:true });
  renderBoard();
}
function clearSelection(){ selected = null; legalTargets = []; }
let pendingPromo = null;
function tryMove(from, to){
  const candidates = chess.moves({ square:from, verbose:true }).filter((m) => m.to === to);
  if (!candidates.length) return false;
  if (candidates.some((m) => m.promotion)) {
    pendingPromo = { from, to };
    const grid = $('#promoGrid'); grid.innerHTML = '';
    for (const p of ['q','r','b','n']) {
      const b = document.createElement('button');
      b.innerHTML = `<span class="${myColor === 'w' ? 'pw' : 'pb'}">${GLYPH[p]}</span>`;
      b.addEventListener('click', () => {
        $('#promoBackdrop').classList.add('hidden');
        executeMove(pendingPromo.from, pendingPromo.to, p);
        pendingPromo = null;
      });
      grid.appendChild(b);
    }
    $('#promoBackdrop').classList.remove('hidden');
    return true;
  }
  executeMove(from, to, undefined);
  return true;
}
function afterLocalMove(move){
  lastMove = { from:move.from, to:move.to };
  clearSelection(); hintSquares = null;
  if (chess.inCheck()) sndCheck(); else if (move.captured) sndCapture(); else sndMove();
}
function executeMove(from, to, promotion){
  if (mode === 'computer') {
    let move;
    try { move = chess.move({ from, to, promotion }); } catch { return; }
    afterLocalMove(move);
    checkComputerEnd();
    renderGame();
    if (!computerOver) setTimeout(engineMove, 250);
  } else if (mode === 'friend') {
    clearSelection(); renderBoard();
    friendEmit('move', {
      from, to, promotion: promotion || undefined,
      clientMoveId: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),
      expectedVersion: friend.state.version,
    });
  }
}
function squareFromEvent(e){
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const sq = el && el.closest ? el.closest('.sq') : null;
  return sq ? sq.dataset.square : null;
}
let drag = null;
$('#board').addEventListener('pointerdown', (e) => {
  if (!myTurn()) return;
  const name = squareFromEvent(e);
  if (!name) return;
  const piece = chess.get(name);
  if (selected && name !== selected && legalTargets.some((m) => m.to === name)) {
    tryMove(selected, name);
    return;
  }
  if (piece && piece.color === myColor && chess.turn() === myColor) {
    selectSquare(name);
    drag = { from:name, x:e.clientX, y:e.clientY, ghost:null };
  } else {
    clearSelection(); renderBoard();
  }
});
window.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
    const piece = chess.get(drag.from);
    drag.ghost = document.createElement('span');
    drag.ghost.className = 'piece dragging ' + piece.color;
    drag.ghost.textContent = GLYPH[piece.type];
    document.body.appendChild(drag.ghost);
  }
  if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; }
});
window.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const wasDragging = !!drag.ghost;
  if (drag.ghost) drag.ghost.remove();
  const from = drag.from; drag = null;
  if (wasDragging) {
    const target = squareFromEvent(e);
    if (target && target !== from) tryMove(from, target);
  }
});

/* ============ computer mode ============ */
function startComputerGame(color){
  mode = 'computer'; friend = null;
  myColor = color; orientation = color;
  chess = new Chess(); computerOver = false; engineThinking = false;
  lastMove = null; clearSelection(); hintSquares = null; overlayDismissedFor = null;
  $('#analysisBox').classList.add('hidden');
  $('#connStatus').classList.add('hidden');
  history.replaceState(null, '', '/');
  show('game'); renderGame();
  if (myColor === 'b') setTimeout(engineMove, 400);
}
function checkComputerEnd(){
  if (chess.isCheckmate()) computerOver = { winner: chess.turn() === 'w' ? 'b' : 'w', reason:'checkmate' };
  else if (chess.isStalemate()) computerOver = { winner:null, reason:'stalemate' };
  else if (chess.isInsufficientMaterial()) computerOver = { winner:null, reason:'insufficient' };
  else if (chess.isThreefoldRepetition()) computerOver = { winner:null, reason:'threefold' };
  else if (chess.isDraw()) computerOver = { winner:null, reason:'fifty' };
  if (computerOver) sndEnd();
}
async function engineMove(){
  if (mode !== 'computer' || computerOver || chess.turn() === myColor) return;
  engineThinking = true; renderGame();
  const fenAtStart = chess.fen();
  let uci = bookMove();
  if (!uci) {
    const { best } = await engine.bestMove(fenAtStart, LEVELS[level]);
    uci = best;
  }
  engineThinking = false;
  if (mode !== 'computer' || chess.fen() !== fenAtStart || !uci || uci === '(none)') { renderGame(); return; }
  let move;
  try { move = chess.move({ from:uci.slice(0,2), to:uci.slice(2,4), promotion:uci[4] || undefined }); }
  catch { renderGame(); return; }
  afterLocalMove(move);
  checkComputerEnd();
  renderGame();
}
function undoComputer(){
  if (engineThinking) return;
  chess.undo();
  if (chess.turn() !== myColor) chess.undo();
  computerOver = false; lastMove = null; clearSelection(); hintSquares = null;
  renderGame();
}
async function analyse(){
  const box = $('#analysisBox');
  box.classList.remove('hidden'); box.textContent = t('analysing');
  const fen = chess.fen();
  const { best, info } = await engine.bestMove(fen, { skill:20, depth:15, movetime:1200 });
  if (chess.fen() !== fen || !best || best === '(none)') { box.classList.add('hidden'); return; }
  const probe = new Chess(fen);
  let san = best;
  try { san = probe.move({ from:best.slice(0,2), to:best.slice(2,4), promotion:best[4] || undefined }).san; } catch {}
  hintSquares = { from:best.slice(0,2), to:best.slice(2,4) };
  const mate = /score mate (-?\d+)/.exec(info);
  const cp = /score cp (-?\d+)/.exec(info);
  const evalText = mate ? ` · mate ${mate[1]}` : cp ? ` · ${(cp[1] / 100).toFixed(2)}` : '';
  box.innerHTML = `${t('analysisBest')} <b dir="ltr">${escapeHtml(san)}</b>${evalText}<br><small>${t('analysisNote')}</small>`;
  renderBoard();
}

/* ============ friend mode ============ */
function setConn(state){
  const el = $('#connStatus');
  el.classList.remove('hidden','bad','mid');
  if (state === 'bad') el.classList.add('bad');
  if (state === 'mid') el.classList.add('mid');
  $('#connText').textContent = state === 'ok' ? t('connected') : state === 'mid' ? t('reconnecting') : t('disconnected');
}
function ensureSocket(){
  if (socket) return socket;
  socket = io({ reconnection:true, reconnectionAttempts:Infinity, reconnectionDelay:800, reconnectionDelayMax:5000 });
  socket.on('connect', () => {
    setConn('ok');
    if (mode === 'friend' && friend && friend.code) {
      socket.emit('joinRoom', { code:friend.code, token:friend.token }, (res) => {
        if (res && res.ok) applyFriendState(res);
      });
    }
  });
  socket.on('disconnect', () => setConn('bad'));
  socket.on('connect_error', () => setConn('mid'));
  socket.io.on('reconnect_attempt', () => setConn('mid'));
  socket.on('state', (state) => {
    if (mode === 'friend' && friend && state.code === friend.code) {
      const prevMoves = friend.state ? friend.state.moves.length : 0;
      friend.state = state; friend.receivedAt = Date.now();
      if (state.yourColor && state.yourColor !== myColor) { myColor = state.yourColor; orientation = state.yourColor; }
      syncChessFromState(state);
      if (state.moves.length > prevMoves) {
        const m = state.moves[state.moves.length - 1];
        if (state.inCheck) sndCheck(); else sndMove();
        lastMove = { from:m.from, to:m.to };
      }
      if (state.status === 'finished') sndEnd();
      renderGame();
    }
  });
  return socket;
}
function syncChessFromState(state){
  chess = new Chess();
  for (const m of state.moves) {
    try { chess.move({ from:m.from, to:m.to, promotion:m.promotion || undefined }); } catch {}
  }
  if (state.moves.length) {
    const m = state.moves[state.moves.length - 1];
    lastMove = { from:m.from, to:m.to };
  } else lastMove = null;
  clearSelection();
}
function applyFriendState(res){
  friend = { code:res.code, token:res.token, state:res.state, receivedAt:Date.now() };
  myColor = res.color; orientation = res.color;
  localStorage.setItem('chessKings.session.' + res.code, JSON.stringify({ token:res.token, color:res.color }));
  syncChessFromState(res.state);
  show('game'); renderGame();
}
function friendEmit(event, payload){
  ensureSocket().emit(event, { code:friend.code, token:friend.token, ...payload }, (res) => {
    if (!res) return;
    if (!res.ok) { toast(t('err_' + res.error) !== 'err_' + res.error ? t('err_' + res.error) : t('err_generic')); renderGame(); return; }
    if (res.state) {
      friend.state = res.state; friend.receivedAt = Date.now();
      if (res.state.yourColor && res.state.yourColor !== myColor) { myColor = res.state.yourColor; orientation = res.state.yourColor; }
      syncChessFromState(res.state);
      renderGame();
    }
  });
}
function enterFriendGame(res){
  mode = 'friend'; computerOver = false; hintSquares = null; overlayDismissedFor = null;
  $('#analysisBox').classList.add('hidden');
  history.replaceState(null, '', '/room/' + res.code);
  setConn(socket && socket.connected ? 'ok' : 'mid');
  applyFriendState(res);
}
function createRoom(){
  ensureSocket();
  const btn = $('#createRoomBtn'); btn.disabled = true; btn.textContent = t('creating');
  socket.emit('createRoom', {
    timeControl: Number(document.querySelector('#clockSeg .active').dataset.clock),
    color: document.querySelector('#friendSideSeg .active').dataset.side,
    nickname: $('#nicknameInput').value.trim(),
  }, (res) => {
    btn.disabled = false; btn.textContent = t('createRoom');
    if (!res || !res.ok) return toast(t('err_' + (res && res.error)) || t('err_generic'));
    enterFriendGame(res);
  });
}
function joinRoom(code){
  code = String(code || '').trim().toUpperCase();
  if (!code) return toast(t('enterCode'));
  ensureSocket();
  const saved = JSON.parse(localStorage.getItem('chessKings.session.' + code) || 'null');
  socket.emit('joinRoom', { code, token: saved ? saved.token : undefined, nickname: $('#nicknameInput').value.trim() }, (res) => {
    if (!res || !res.ok) {
      toast(t('err_' + (res && res.error)) || t('err_generic'));
      if (location.pathname.startsWith('/room/')) { history.replaceState(null, '', '/'); show('friend'); }
      return;
    }
    enterFriendGame(res);
  });
}
setInterval(() => {
  if (mode !== 'friend' || !friend?.state?.clock?.initialMs || friend.state.status !== 'active') return;
  const clocks = clockRemaining();
  document.querySelectorAll('[data-clock]').forEach((el) => {
    el.textContent = fmtClock(clocks[el.dataset.clock]);
    el.classList.toggle('low', clocks[el.dataset.clock] < 20000);
  });
}, 250);

/* ============ modals / menu / settings ============ */
function openModal(title, html){
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  $('#modalBackdrop').classList.remove('hidden');
}
function closeModal(){ $('#modalBackdrop').classList.add('hidden'); }
$('#modalClose').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeModal(); });

function openSettings(){
  openModal(t('settings'), `
    <div class="setting-row"><span>${t('language')}</span>
      <span class="seg">
        <button data-set-lang="ar" class="${settings.lang === 'ar' ? 'active' : ''}">العربية</button>
        <button data-set-lang="en" class="${settings.lang === 'en' ? 'active' : ''}">English</button>
      </span></div>
    <div class="setting-row"><span>${t('theme')}</span>
      <span class="seg">
        <button data-set-theme="classic" class="${settings.theme === 'classic' ? 'active' : ''}">${t('themeClassic')}</button>
        <button data-set-theme="emerald" class="${settings.theme === 'emerald' ? 'active' : ''}">${t('themeEmerald')}</button>
        <button data-set-theme="slate" class="${settings.theme === 'slate' ? 'active' : ''}">${t('themeSlate')}</button>
      </span></div>
    ${[['sound', t('sound')], ['highlights', t('highlights')], ['animations', t('animations')]].map(([key, label]) => `
    <div class="setting-row"><span>${label}</span>
      <label class="switch"><input type="checkbox" data-set-toggle="${key}" ${settings[key] ? 'checked' : ''}><span></span></label></div>`).join('')}
  `);
  document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => {
    settings.lang = b.dataset.setLang; saveSettings(); applyLanguage(); openSettings();
  }));
  document.querySelectorAll('[data-set-theme]').forEach((b) => b.addEventListener('click', () => {
    settings.theme = b.dataset.setTheme; saveSettings(); applyLanguage(); openSettings();
  }));
  document.querySelectorAll('[data-set-toggle]').forEach((input) => input.addEventListener('change', () => {
    settings[input.dataset.setToggle] = input.checked; saveSettings(); applyLanguage();
  }));
}
$('#menuBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  const menu = $('#menu');
  menu.classList.toggle('hidden');
  $('#menuBtn').setAttribute('aria-expanded', String(!menu.classList.contains('hidden')));
});
document.addEventListener('click', () => $('#menu').classList.add('hidden'));
document.querySelectorAll('[data-menu]').forEach((b) => b.addEventListener('click', () => {
  $('#menu').classList.add('hidden');
  const key = b.dataset.menu;
  if (key === 'settings') return openSettings();
  const [title, html] = INFO[key][settings.lang] || INFO[key].ar;
  openModal(title, html);
}));
$('#langBtn').addEventListener('click', () => {
  settings.lang = settings.lang === 'ar' ? 'en' : 'ar';
  saveSettings(); applyLanguage();
});
$('#brandBtn').addEventListener('click', goHome);

/* ============ setup wiring ============ */
$('#modeComputer').addEventListener('click', () => show('computer'));
$('#modeFriend').addEventListener('click', () => show('friend'));
document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => show('home')));
function segWire(id, attr, onPick){
  document.querySelectorAll('#' + id + ' button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('#' + id + ' button').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    if (onPick) onPick(b.dataset[attr]);
  }));
}
document.querySelectorAll('#levelGrid .level-card').forEach((b) => {
  if (b.dataset.level === level) b.classList.add('active');
  b.addEventListener('click', () => {
    document.querySelectorAll('#levelGrid .level-card').forEach((x) => x.classList.remove('active'));
    b.classList.add('active'); level = b.dataset.level;
  });
});
let chosenSide = 'w';
segWire('sideSeg', 'side', (v) => { chosenSide = v; });
segWire('clockSeg', 'clock');
segWire('friendSideSeg', 'side');
$('#startComputer').addEventListener('click', () => {
  const color = chosenSide === 'random' ? (Math.random() < .5 ? 'w' : 'b') : chosenSide;
  startComputerGame(color);
});
$('#createRoomBtn').addEventListener('click', createRoom);
$('#joinRoomBtn').addEventListener('click', () => joinRoom($('#joinCodeInput').value));
$('#joinCodeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') joinRoom(e.target.value); });
$('#promoBackdrop').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) { $('#promoBackdrop').classList.add('hidden'); pendingPromo = null; clearSelection(); renderBoard(); }
});
$('#copyInviteBtn').addEventListener('click', () => copyText($('#inviteInput').value));
$('#copyCodeBtn').addEventListener('click', () => copyText($('#codeInput').value));
$('#copyFenBtn').addEventListener('click', () => copyText($('#fenInput').value));
$('#copyPgnBtn').addEventListener('click', () => copyText($('#pgnInput').value));

/* ============ init ============ */
applyLanguage();
const roomMatch = location.pathname.match(/^\/room\/([A-Za-z0-9]{8})\/?$/);
if (roomMatch) {
  mode = 'friend';
  show('game');
  $('#statusBox').textContent = t('joining');
  joinRoom(roomMatch[1]);
} else {
  show('home');
}
