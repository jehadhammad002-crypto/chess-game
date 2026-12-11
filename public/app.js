import { Chess } from '/vendor/chess.js';

/* ============ i18n: Português + Español (Argentina) only ============ */
const STR = {
  pt: {
    appName:'Xadrez dos Reis', appTag:'Plataforma de xadrez online', welcome:'Bem-vindo', settings:'Configurações',
    rules:'Regras do xadrez', howTo:'Como jogar', support:'Suporte',
    heroTitle:'O jogo dos reis, como ele merece',
    heroSub:'Jogue contra um motor de xadrez de verdade ou crie uma sala privada e convide um amigo com um único link — sem cadastro.',
    vsComputer:'Jogar contra o computador', vsComputerSub:'Quatro níveis reais de força com o motor Stockfish',
    vsFriend:'Jogar com um amigo', vsFriendSub:'Sala privada, link de convite e sincronização ao vivo',
    back:'← Voltar', chooseLevel:'Escolha o nível do computador',
    beginner:'Iniciante', intermediate:'Intermediário', advanced:'Avançado', expert:'Especialista', expertSub:'Configuração prática mais forte',
    yourColor:'Sua cor', white:'Brancas ♔', black:'Pretas ♚', random:'Aleatória', startGame:'Começar a partida',
    createRoom:'Criar sala', joinRoom:'Entrar numa sala', timeControl:'Tempo por jogador',
    unlimited:'Sem limite', min:'min', minute:'min', nicknameOpt:'Apelido (opcional)',
    roomCode:'Código da sala', joinHint:'Ou abra diretamente o link de convite que seu amigo enviou.',
    inviteLink:'Link de convite', copy:'Copiar', copied:'Copiado ✓', moves:'Lances',
    footer:'Xadrez dos Reis — motor Stockfish de código aberto (GPL-3.0)', promoteTo:'Promover o peão a',
    you:'Você', friend:'Seu amigo', computer:'Computador', waitingFriend:'Aguardando seu amigo entrar…',
    waitingSub:'Envie o link de convite ou o código da sala no painel ao lado.',
    yourTurn:'Sua vez', oppTurn:'Vez do adversário', thinking:'O computador está pensando…', check:'Xeque!',
    connected:'Conectado', reconnecting:'Reconectando…', disconnected:'Conexão perdida',
    oppConnected:'Adversário conectado', oppDisconnected:'Adversário offline — a partida continua quando ele voltar',
    flip:'Virar o tabuleiro', resign:'Desistir', draw:'Oferecer empate', rematch:'Revanche',
    newGame:'Nova partida', undo:'Desfazer', hint:'Análise aberta (dica)', analysing:'Analisando…',
    home:'Menu principal', inspect:'Ver o tabuleiro',
    drawOffered:'Seu adversário oferece empate', accept:'Aceitar', decline:'Recusar',
    drawWaiting:'Oferta de empate enviada — aguardando resposta',
    rematchOffered:'O adversário quer revanche (as cores trocam)', rematchWaiting:'Revanche pedida — aguardando o adversário',
    youWin:'Você venceu! 🎉', youLose:'Você perdeu', drawResult:'Empate',
    reason_checkmate:'por xeque-mate', reason_stalemate:'por rei afogado (sem lances legais)', reason_resign:'por desistência',
    reason_agreement:'por acordo', reason_timeout:'por tempo', reason_insufficient:'por material insuficiente',
    reason_threefold:'por tripla repetição', reason_fifty:'pela regra dos cinquenta lances',
    whiteWins:'As brancas vencem', blackWins:'As pretas vencem',
    err_ROOM_NOT_FOUND:'Sala não encontrada. Confira o código.', err_ROOM_FULL:'Esta sala está cheia (já há dois jogadores).',
    err_ILLEGAL_MOVE:'Lance ilegal.', err_NOT_YOUR_TURN:'Não é a sua vez.',
    err_GAME_NOT_ACTIVE:'A partida não está ativa.', err_RATE_LIMITED:'Tentativas demais — espere um pouco.',
    err_SERVER_ERROR:'Erro no servidor. Tente de novo.', err_TIMEOUT:'Seu tempo acabou.',
    err_NOT_A_PLAYER:'Você não é um jogador desta sala.', err_generic:'Algo deu errado. Tente de novo.',
    err_AI_NOT_OWN_SEAT:'Você só pode controlar a IA do seu próprio lado.',
    err_AI_NOT_ENABLED:'Ative primeiro a IA no jogo.', err_INVALID_AI_LEVEL:'Nível de IA inválido.',
    enterCode:'Digite primeiro o código da sala.', creating:'Criando a sala…', joining:'Entrando…',
    analysisBest:'Melhor lance segundo a análise aberta:',
    analysisNote:'Análise transparente do Stockfish, disponível no modo computador ou depois que a partida com um amigo termina.',
    theme:'Tema do tabuleiro', themeClassic:'Clássico', themeEmerald:'Esmeralda', themeSlate:'Ardósia',
    sound:'Som', highlights:'Destacar lances legais', animations:'Animações', language:'Idioma',
    mate:'mate',
    aiEnable:'Ativar IA no jogo',
    aiEnableSub:'Você ganha um botão no tabuleiro para alternar entre jogar você ou deixar a IA jogar por você. Seu adversário vê quando a IA está ativa.',
    aiPanelTitle:'IA nesta partida', iPlay:'Eu jogo', aiPlay:'A IA joga', aiLevelLabel:'Nível da IA',
    aiBadge:'IA jogando', humanBadge:'Humano jogando', aiThinking:'A IA está pensando…',
    aiOnNotice:'{name} ativou a IA — agora a IA joga por esse lado.',
    aiOffNotice:'{name} desativou a IA — voltou a jogar pessoalmente.',
    aiEnabledNotice:'{name} ativou a opção de IA nesta partida.',
    aiStatusOn:'A IA está jogando por você. Desligue quando quiser retomar.',
    aiStatusOff:'Você está jogando. Ligue para a IA jogar por você.',
  },
  es: {
    appName:'Ajedrez de los Reyes', appTag:'Plataforma de ajedrez en línea', welcome:'Bienvenido', settings:'Configuración',
    rules:'Reglas del ajedrez', howTo:'Cómo jugar', support:'Ayuda',
    heroTitle:'El juego de los reyes, como se merece',
    heroSub:'Jugá contra un motor de ajedrez de verdad o creá una sala privada e invitá a un amigo con un solo enlace, sin registrarte.',
    vsComputer:'Jugar contra la computadora', vsComputerSub:'Cuatro niveles reales de fuerza con el motor Stockfish',
    vsFriend:'Jugar con un amigo', vsFriendSub:'Sala privada, enlace de invitación y sincronización en vivo',
    back:'← Volver', chooseLevel:'Elegí el nivel de la computadora',
    beginner:'Principiante', intermediate:'Intermedio', advanced:'Avanzado', expert:'Experto', expertSub:'La configuración práctica más fuerte',
    yourColor:'Tu color', white:'Blancas ♔', black:'Negras ♚', random:'Aleatorio', startGame:'Empezar la partida',
    createRoom:'Crear sala', joinRoom:'Unirse a una sala', timeControl:'Tiempo por jugador',
    unlimited:'Sin límite', min:'min', minute:'min', nicknameOpt:'Apodo (opcional)',
    roomCode:'Código de la sala', joinHint:'O abrí directamente el enlace de invitación que te mandó tu amigo.',
    inviteLink:'Enlace de invitación', copy:'Copiar', copied:'Copiado ✓', moves:'Jugadas',
    footer:'Ajedrez de los Reyes — motor Stockfish de código abierto (GPL-3.0)', promoteTo:'Coronar el peón como',
    you:'Vos', friend:'Tu amigo', computer:'Computadora', waitingFriend:'Esperando a que se una tu amigo…',
    waitingSub:'Mandale el enlace de invitación o el código de la sala desde el panel lateral.',
    yourTurn:'Tu turno', oppTurn:'Turno del rival', thinking:'La computadora está pensando…', check:'¡Jaque!',
    connected:'Conectado', reconnecting:'Reconectando…', disconnected:'Se cortó la conexión',
    oppConnected:'Rival conectado', oppDisconnected:'Tu rival está desconectado: la partida sigue cuando vuelva',
    flip:'Dar vuelta el tablero', resign:'Abandonar', draw:'Ofrecer tablas', rematch:'Revancha',
    newGame:'Nueva partida', undo:'Deshacer', hint:'Análisis abierto (pista)', analysing:'Analizando…',
    home:'Menú principal', inspect:'Ver el tablero',
    drawOffered:'Tu rival te ofrece tablas', accept:'Aceptar', decline:'Rechazar',
    drawWaiting:'Oferta de tablas enviada: esperando respuesta',
    rematchOffered:'Tu rival quiere revancha (se cambian los colores)', rematchWaiting:'Revancha pedida: esperando a tu rival',
    youWin:'¡Ganaste! 🎉', youLose:'Perdiste', drawResult:'Tablas',
    reason_checkmate:'por jaque mate', reason_stalemate:'por rey ahogado (sin jugadas legales)', reason_resign:'por abandono',
    reason_agreement:'por acuerdo', reason_timeout:'por tiempo', reason_insufficient:'por material insuficiente',
    reason_threefold:'por triple repetición', reason_fifty:'por la regla de los cincuenta movimientos',
    whiteWins:'Ganan las blancas', blackWins:'Ganan las negras',
    err_ROOM_NOT_FOUND:'Sala no encontrada. Revisá el código.', err_ROOM_FULL:'Esta sala está llena (ya hay dos jugadores).',
    err_ILLEGAL_MOVE:'Jugada ilegal.', err_NOT_YOUR_TURN:'No es tu turno.',
    err_GAME_NOT_ACTIVE:'La partida no está activa.', err_RATE_LIMITED:'Demasiados intentos: esperá un poco.',
    err_SERVER_ERROR:'Error en el servidor. Probá de nuevo.', err_TIMEOUT:'Se te acabó el tiempo.',
    err_NOT_A_PLAYER:'No sos un jugador de esta sala.', err_generic:'Algo salió mal. Probá de nuevo.',
    err_AI_NOT_OWN_SEAT:'Solo podés controlar la IA de tu propio lado.',
    err_AI_NOT_ENABLED:'Primero activá la IA en la partida.', err_INVALID_AI_LEVEL:'Nivel de IA no válido.',
    enterCode:'Primero ingresá el código de la sala.', creating:'Creando la sala…', joining:'Uniéndote…',
    analysisBest:'Mejor jugada según el análisis abierto:',
    analysisNote:'Análisis transparente de Stockfish, disponible en el modo computadora o cuando termina una partida con un amigo.',
    theme:'Tema del tablero', themeClassic:'Clásico', themeEmerald:'Esmeralda', themeSlate:'Pizarra',
    sound:'Sonido', highlights:'Resaltar jugadas legales', animations:'Animaciones', language:'Idioma',
    mate:'mate',
    aiEnable:'Activar IA en la partida',
    aiEnableSub:'Vas a tener un botón en el tablero para alternar entre jugar vos o que la IA juegue por vos. Tu rival ve cuando la IA está activa.',
    aiPanelTitle:'IA en esta partida', iPlay:'Juego yo', aiPlay:'Juega la IA', aiLevelLabel:'Nivel de la IA',
    aiBadge:'IA jugando', humanBadge:'Humano jugando', aiThinking:'La IA está pensando…',
    aiOnNotice:'{name} activó la IA: ahora la IA juega de ese lado.',
    aiOffNotice:'{name} desactivó la IA y volvió a jugar en persona.',
    aiEnabledNotice:'{name} activó la opción de IA en esta partida.',
    aiStatusOn:'La IA está jugando por vos. Apagala cuando quieras retomar.',
    aiStatusOff:'Estás jugando vos. Encendela para que la IA juegue por vos.',
  },
};
const INFO = {
  welcome: {
    pt:['Bem-vindo ao Xadrez dos Reis','<p>Uma plataforma de xadrez premium. Jogue contra o motor Stockfish de verdade em quatro níveis ou crie uma sala privada e convide um amigo com um único link para jogar ao vivo de dois aparelhos, sem cadastro.</p><p>A análise do motor é totalmente transparente: fica disponível no modo computador e depois que as partidas com amigos terminam. Na partida com um amigo, quem ativar a IA joga com um botão visível para os dois lados.</p>'],
    es:['Bienvenido a Ajedrez de los Reyes','<p>Una plataforma de ajedrez premium. Jugá contra el motor Stockfish de verdad en cuatro niveles o creá una sala privada e invitá a un amigo con un solo enlace para jugar en vivo desde dos dispositivos, sin registrarte.</p><p>El análisis del motor es totalmente transparente: está disponible en el modo computadora y cuando terminan las partidas con amigos. En la partida con un amigo, quien active la IA juega con un botón visible para los dos lados.</p>'],
  },
  rules: {
    pt:['Regras do xadrez','<ul><li>Cada peça se move pelas suas regras habituais; você nunca pode deixar seu rei em xeque.</li><li><b>Roque:</b> o rei anda duas casas em direção a uma torre e a torre pula para o lado dele — só se nenhum dos dois tiver se movido e o rei não passar por xeque.</li><li><b>Captura en passant:</b> um peão que avança duas casas ao lado do seu pode ser capturado como se tivesse avançado uma, somente no lance seguinte.</li><li><b>Promoção:</b> o peão que chega à última fileira vira dama, torre, bispo ou cavalo.</li><li><b>Empates:</b> rei afogado, acordo, tripla repetição, regra dos cinquenta lances ou material insuficiente.</li><li>A partida termina por xeque-mate, desistência ou tempo esgotado quando há relógio.</li></ul>'],
    es:['Reglas del ajedrez','<ul><li>Cada pieza se mueve según sus reglas habituales; nunca podés dejar a tu rey en jaque.</li><li><b>Enroque:</b> el rey se mueve dos casillas hacia una torre y la torre salta a su lado, solo si ninguno de los dos se movió y el rey no pasa por jaque.</li><li><b>Captura al paso:</b> un peón que avanza dos casillas junto al tuyo puede capturarse como si hubiera avanzado una, solo en la jugada siguiente.</li><li><b>Coronación:</b> el peón que llega a la última fila se convierte en dama, torre, alfil o caballo.</li><li><b>Tablas:</b> rey ahogado, acuerdo, triple repetición, regla de los cincuenta movimientos o material insuficiente.</li><li>La partida termina por jaque mate, abandono o tiempo agotado cuando hay reloj.</li></ul>'],
  },
  how: {
    pt:['Como jogar','<ul><li><b>Contra o computador:</b> escolha o nível e a cor e comece. O botão de análise aberta mostra o melhor lance com transparência.</li><li><b>Com um amigo:</b> crie uma sala e envie o link de convite, ou compartilhe o código da sala. Seu amigo entra direto na partida.</li><li><b>IA na partida:</b> antes de jogar, ative a opção de IA se quiser. Dentro do tabuleiro, o botão «Eu jogo / A IA joga» liga e desliga a IA quando você quiser — e seu adversário sempre vê quem está jogando de cada lado.</li><li>Mova clicando numa peça e depois no destino, ou arrastando; o toque funciona no celular.</li><li>Se a conexão cair ou você atualizar a página, volta automaticamente ao seu lugar e à posição exata.</li></ul>'],
    es:['Cómo jugar','<ul><li><b>Contra la computadora:</b> elegí el nivel y el color y empezá. El botón de análisis abierto muestra la mejor jugada con transparencia.</li><li><b>Con un amigo:</b> creá una sala y mandá el enlace de invitación, o compartí el código de la sala. Tu amigo entra directo a la partida.</li><li><b>IA en la partida:</b> antes de jugar, activá la opción de IA si querés. Dentro del tablero, el botón «Juego yo / Juega la IA» enciende y apaga la IA cuando quieras, y tu rival siempre ve quién está jugando de cada lado.</li><li>Movés tocando una pieza y después el destino, o arrastrando; en el celular funciona con el dedo.</li><li>Si se corta la conexión o actualizás la página, volvés automáticamente a tu lugar y a la posición exacta.</li></ul>'],
  },
  support: {
    pt:['Suporte','<ul><li><b>Meu amigo não consegue entrar:</b> confira se o link de convite foi copiado inteiro e se a sala já não tem dois jogadores.</li><li><b>A conexão caiu:</b> mantenha a aba aberta; o jogo reconecta e restaura sua partida. Atualizar a página também é seguro.</li><li><b>O código foi recusado:</b> os códigos têm 8 caracteres, sem espaços.</li><li><b>A IA está jogando por mim e quero voltar:</b> desligue o botão «Eu jogo / A IA joga» no painel ao lado; o controle volta na hora.</li><li><b>O motor parece lento:</b> o nível Especialista pensa mais de propósito; tente um nível mais leve em aparelhos fracos.</li></ul>'],
    es:['Ayuda','<ul><li><b>Mi amigo no puede entrar:</b> fijate que el enlace de invitación se haya copiado completo y que la sala no tenga ya dos jugadores.</li><li><b>Se cortó la conexión:</b> dejá la pestaña abierta; el juego se reconecta y restaura tu partida. Actualizar la página también es seguro.</li><li><b>El código fue rechazado:</b> los códigos tienen 8 caracteres, sin espacios.</li><li><b>La IA está jugando por mí y quiero volver:</b> apagá el botón «Juego yo / Juega la IA» en el panel lateral; el control vuelve al instante.</li><li><b>El motor se siente lento:</b> el nivel Experto piensa más a propósito; probá un nivel más liviano en dispositivos débiles.</li></ul>'],
  },
};


/* ============ settings / state ============ */
const $ = (s) => document.querySelector(s);
const settings = Object.assign(
  { lang:'pt', theme:'classic', sound:true, highlights:true, animations:true },
  JSON.parse(localStorage.getItem('chessKings.settings') || '{}'));
// Only Português and Español (Argentina) exist; migrate any older preference.
if (settings.lang !== 'pt' && settings.lang !== 'es') settings.lang = 'pt';
const t = (k) => (STR[settings.lang] && STR[settings.lang][k]) || STR.pt[k] || k;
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
let aiComputingFor = null;   // fen+version the friend-mode AI is computing for
let aiGeneration = 0;        // bumped to discard in-flight AI results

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
  document.documentElement.lang = settings.lang === 'es' ? 'es-AR' : 'pt';
  document.documentElement.dir = 'ltr';
  document.title = t('appName');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', t('heroSub'));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $('#langBtn').textContent = settings.lang === 'pt' ? 'Español (Argentina)' : 'Português';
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
  let aiBadge = '';
  if (mode === 'friend' && friend && friend.state) {
    const seat = friend.state.seats[color];
    if (seat.occupied && seat.aiOptIn) {
      aiBadge = seat.aiActive
        ? `<span class="ai-badge on">🤖 ${escapeHtml(t('aiBadge'))}</span>`
        : `<span class="ai-badge">👤 ${escapeHtml(t('humanBadge'))}</span>`;
    }
  }
  const adv = (color === 'w' ? cap.diff : -cap.diff);
  const clocks = clockRemaining();
  el.innerHTML = `
    <div class="player-info">
      <span class="avatar" style="color:${color === 'w' ? '#faf5e6' : '#0d0a06'};text-shadow:0 0 3px rgba(243,234,216,.7)">${color === 'w' ? '♔' : '♚'}</span>
      <span><span class="player-name">${escapeHtml(name)}</span>${aiBadge}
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
    const turnSeat = s.seats[s.turn];
    const main = (turnSeat && turnSeat.aiActive
      ? t('aiThinking')
      : s.turn === myColor ? t('yourTurn') : t('oppTurn')) + (s.inCheck ? ' · ' + t('check') : '');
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
  renderInvite(); renderOffers(); renderAiPanel(); renderControls(); renderOverlay();
  maybeFriendAiMove();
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
function mySeat(){ return friend && friend.state ? friend.state.seats[myColor] : null; }
function renderAiPanel(){
  const box = $('#aiBox');
  if (mode !== 'friend' || !friend || !friend.state) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  const seat = mySeat();
  box.classList.remove('hidden');
  if (!seat || !seat.aiOptIn) {
    box.innerHTML = `<h3>🤖 ${escapeHtml(t('aiPanelTitle'))}</h3>
      <button class="ai-enable-btn" id="aiEnableBtn">${escapeHtml(t('aiEnable'))}</button>
      <p>${escapeHtml(t('aiEnableSub'))}</p>`;
    $('#aiEnableBtn').addEventListener('click', () => friendEmit('setAi', { aiOptIn:true }));
    return;
  }
  box.innerHTML = `<h3>🤖 ${escapeHtml(t('aiPanelTitle'))}</h3>
    <div class="ai-toggle-row">
      <span class="ai-toggle-labels"><span>${seat.aiActive ? '🤖 ' + escapeHtml(t('aiPlay')) : '👤 ' + escapeHtml(t('iPlay'))}</span>
      <small>${escapeHtml(seat.aiActive ? t('aiStatusOn') : t('aiStatusOff'))}</small></span>
      <label class="switch"><input type="checkbox" id="aiActiveToggle" ${seat.aiActive ? 'checked' : ''} aria-label="${escapeHtml(t('aiPlay'))}"><span></span></label>
    </div>
    <div class="ai-levels"><small>${escapeHtml(t('aiLevelLabel'))}</small>
      <div class="seg" id="aiLevelSeg">
        ${Object.keys(LEVELS).map((l) => `<button data-ai-level="${l}" class="${seat.aiLevel === l ? 'active' : ''}">${escapeHtml(t(l))}</button>`).join('')}
      </div></div>`;
  $('#aiActiveToggle').addEventListener('change', (e) => {
    if (!e.target.checked) { aiGeneration++; aiComputingFor = null; }
    friendEmit('setAi', { aiActive: e.target.checked });
  });
  box.querySelectorAll('[data-ai-level]').forEach((b) => b.addEventListener('click', () => {
    friendEmit('setAi', { aiLevel: b.dataset.aiLevel });
  }));
}
/** If my AI is on and it is my turn, compute with Stockfish and submit
 *  through the normal server-validated move path. Fully visible to both. */
async function maybeFriendAiMove(){
  if (mode !== 'friend' || !friend || !friend.state) return;
  const s = friend.state;
  const seat = s.seats[myColor];
  if (s.status !== 'active' || s.turn !== myColor || !seat || !seat.aiActive) return;
  const key = s.fen + '|' + s.version;
  if (aiComputingFor === key) return;
  aiComputingFor = key;
  const gen = aiGeneration;
  const fenAtStart = s.fen;
  await new Promise((r) => setTimeout(r, 650)); // natural pacing
  const stillValid = () => gen === aiGeneration && mode === 'friend' && friend && friend.state &&
    friend.state.status === 'active' && friend.state.turn === myColor &&
    friend.state.fen === fenAtStart && friend.state.seats[myColor].aiActive;
  if (!stillValid()) { if (aiComputingFor === key) aiComputingFor = null; return; }
  let uci = bookMove();
  if (!uci) {
    const cfg = LEVELS[seat.aiLevel] || LEVELS.intermediate;
    const res = await engine.bestMove(fenAtStart, cfg);
    uci = res.best;
  }
  if (aiComputingFor === key) aiComputingFor = null;
  if (!stillValid() || !uci || uci === '(none)') return;
  friendEmit('move', {
    from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined,
    clientMoveId: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),
    expectedVersion: friend.state.version,
  });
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
  if (mode === 'friend') return friend?.state?.status === 'active' && friend.state.turn === myColor &&
    !(friend.state.seats[myColor] && friend.state.seats[myColor].aiActive);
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
  const evalText = mate ? ` · ${t('mate')} ${mate[1]}` : cp ? ` · ${(cp[1] / 100).toFixed(2)}` : '';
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
  socket.on('aiToggle', (ev) => {
    if (mode !== 'friend' || !friend || ev.code !== friend.code) return;
    if (ev.color === myColor && !ev.aiActive) { aiGeneration++; aiComputingFor = null; }
    const seat = friend.state ? friend.state.seats[ev.color] : null;
    const name = (seat && seat.nickname) || (ev.color === myColor ? t('you') : t('friend'));
    const key = ev.changed === 'active' ? (ev.aiActive ? 'aiOnNotice' : 'aiOffNotice')
      : ev.changed === 'optIn' && ev.aiOptIn ? 'aiEnabledNotice' : null;
    if (key) toast(t(key).replace('{name}', name));
  });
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
    aiOptIn: $('#aiOptInCreate').checked,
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
  socket.emit('joinRoom', { code, token: saved ? saved.token : undefined, nickname: $('#nicknameInput').value.trim(), aiOptIn: $('#aiOptInJoin').checked }, (res) => {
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
        <button data-set-lang="pt" class="${settings.lang === 'pt' ? 'active' : ''}">Português</button>
        <button data-set-lang="es" class="${settings.lang === 'es' ? 'active' : ''}">Español (Argentina)</button>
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
  const [title, html] = INFO[key][settings.lang] || INFO[key].pt;
  openModal(title, html);
}));
$('#langBtn').addEventListener('click', () => {
  settings.lang = settings.lang === 'pt' ? 'es' : 'pt';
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
