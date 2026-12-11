import { Chess } from '/vendor/chess.js';

/* ============ i18n: العربية + English only ============ */
const STR = {
  ar: {
    appName:'شطرنج الملوك', appTag:'منصة شطرنج أونلاين', welcome:'مرحباً بك', settings:'الإعدادات',
    rules:'قوانين الشطرنج', howTo:'طريقة اللعب', support:'الدعم',
    heroTitle:'لعبة الملوك، بتجربة تليق بها',
    heroSub:'العب ضد محرك شطرنج حقيقي، أو أنشئ غرفة خاصة وادعُ صديقك برابط واحد — دون تسجيل.',
    vsComputer:'العب ضد الكمبيوتر', vsComputerSub:'أربعة مستويات قوة حقيقية بمحرك Stockfish',
    vsFriend:'العب مع صديق', vsFriendSub:'غرفة خاصة ورابط دعوة ومزامنة مباشرة',
    back:'→ رجوع', chooseLevel:'اختر مستوى الكمبيوتر',
    beginner:'مبتدئ', intermediate:'متوسط', advanced:'متقدم', expert:'خبير', expertSub:'أقوى إعداد عملي',
    yourColor:'لونك', white:'الأبيض ♔', black:'الأسود ♚', random:'عشوائي', startGame:'ابدأ المباراة',
    createRoom:'إنشاء غرفة', joinRoom:'الدخول إلى غرفة', timeControl:'الوقت لكل لاعب',
    unlimited:'بدون حد', min:'دقائق', minute:'دقيقة', nicknameOpt:'الاسم المستعار (اختياري)',
    roomCode:'كود الغرفة', joinHint:'أو افتح رابط الدعوة الذي أرسله صديقك مباشرة.',
    joinModeHint:'وضع اللعب (كلاسيكي أو بالنرد) يحدده منشئ الغرفة، وستدخل الغرفة بنفس وضعها مباشرة.',
    inviteLink:'رابط الدعوة', copy:'نسخ', copied:'تم النسخ ✓', moves:'الحركات',
    footer:'شطرنج الملوك — محرك Stockfish مفتوح المصدر (GPL-3.0)', promoteTo:'رقِّ البيدق إلى',
    you:'أنت', friend:'صديقك', computer:'الكمبيوتر', waitingFriend:'بانتظار دخول صديقك…',
    waitingSub:'أرسل رابط الدعوة أو كود الغرفة من اللوحة الجانبية.',
    yourTurn:'دورك', oppTurn:'دور الخصم', thinking:'الكمبيوتر يفكر…', check:'كش!',
    connected:'متصل', reconnecting:'جارٍ إعادة الاتصال…', disconnected:'انقطع الاتصال',
    oppConnected:'الخصم متصل', oppDisconnected:'الخصم غير متصل — تستمر المباراة عند عودته',
    flip:'اقلب الرقعة', resign:'استسلام', draw:'اعرض التعادل', rematch:'مباراة إعادة',
    newGame:'مباراة جديدة', undo:'تراجع', hint:'تحليل مفتوح (تلميح)', analysing:'جارٍ التحليل…',
    home:'القائمة الرئيسية', inspect:'عرض الرقعة',
    drawOffered:'يعرض عليك خصمك التعادل', accept:'قبول', decline:'رفض',
    drawWaiting:'أُرسل عرض التعادل — بانتظار الرد',
    rematchOffered:'يريد الخصم مباراة إعادة (تتبدل الألوان)', rematchWaiting:'طُلبت الإعادة — بانتظار الخصم',
    youWin:'فزت! 🎉', youLose:'خسرت', drawResult:'تعادل',
    reason_checkmate:'بكش ملك', reason_stalemate:'بجمود الملك (لا حركات قانونية)', reason_resign:'بالاستسلام',
    reason_agreement:'بالاتفاق', reason_timeout:'بانتهاء الوقت', reason_insufficient:'لعدم كفاية القطع',
    reason_threefold:'بتكرار الوضع ثلاث مرات', reason_fifty:'بقاعدة الخمسين حركة',
    whiteWins:'فاز الأبيض', blackWins:'فاز الأسود',
    err_ROOM_NOT_FOUND:'الغرفة غير موجودة. تحقق من الكود.', err_ROOM_FULL:'هذه الغرفة ممتلئة (فيها لاعبان).',
    err_ILLEGAL_MOVE:'حركة غير قانونية.', err_NOT_YOUR_TURN:'ليس دورك.',
    err_GAME_NOT_ACTIVE:'المباراة غير نشطة.', err_RATE_LIMITED:'محاولات كثيرة — انتظر قليلاً.',
    err_SERVER_ERROR:'خطأ في الخادم. حاول مجدداً.', err_TIMEOUT:'انتهى وقتك.',
    err_NOT_A_PLAYER:'أنت لست لاعباً في هذه الغرفة.', err_generic:'حدث خطأ. حاول مجدداً.',
    err_AI_NOT_OWN_SEAT:'يمكنك التحكم بذكاء جهتك فقط.',
    err_AI_NOT_ENABLED:'فعّل الذكاء الاصطناعي في اللعبة أولاً.', err_INVALID_AI_LEVEL:'مستوى ذكاء غير صالح.',
    err_DICE_NOT_ROLLED:'ارمِ النرد أولاً قبل أن تتحرك.', err_DICE_ALREADY_ROLLED:'لقد رميت النرد في هذا الدور.',
    err_NOT_DICE_MODE:'هذه الغرفة ليست بوضع النرد.', err_NO_DRAW_OFFER:'لا يوجد عرض تعادل.',
    err_GAME_NOT_FINISHED:'المباراة لم تنتهِ بعد.',
    enterCode:'أدخل كود الغرفة أولاً.', creating:'جارٍ إنشاء الغرفة…', joining:'جارٍ الدخول…',
    analysisBest:'أفضل حركة حسب التحليل المفتوح:',
    analysisNote:'تحليل شفاف من Stockfish، متاح ضد الكمبيوتر أو بعد انتهاء مباراة الصديق.',
    theme:'مظهر الرقعة', themeClassic:'كلاسيكي', themeEmerald:'زمردي', themeSlate:'رمادي',
    sound:'الصوت', highlights:'إبراز الحركات القانونية', animations:'الحركات البصرية', language:'اللغة',
    mate:'كش ملك في',
    aiEnable:'تفعيل الذكاء الاصطناعي داخل اللعبة',
    aiEnableSub:'تحصل على زر داخل الرقعة للتبديل بين أن تلعب أنت أو يلعب الذكاء مكانك. خصمك يرى دائماً متى يكون الذكاء شغالاً.',
    aiPanelTitle:'الذكاء الاصطناعي في هذه المباراة', iPlay:'أنا ألعب', aiPlay:'الذكاء الاصطناعي يلعب', aiLevelLabel:'مستوى الذكاء',
    aiBadge:'الذكاء يلعب', humanBadge:'إنسان يلعب', aiThinking:'الذكاء الاصطناعي يفكر…',
    aiOnNotice:'فعّل {name} الذكاء الاصطناعي — الآن الذكاء يلعب من جهته.',
    aiOffNotice:'أطفأ {name} الذكاء الاصطناعي — عاد يلعب بنفسه.',
    aiEnabledNotice:'فعّل {name} خيار الذكاء الاصطناعي في هذه المباراة.',
    aiStatusOn:'الذكاء الاصطناعي يلعب مكانك. أطفئه متى أردت استعادة اللعب.',
    aiStatusOff:'أنت من يلعب. شغّله ليلعب الذكاء مكانك.',
    chooseMode:'اختر وضع اللعب',
    classicMode:'كلاسيكي', classicModeSub:'شطرنج تقليدي: حركة واحدة في كل دور.',
    diceMode:'بالنرد', diceModeSub:'ارمِ النرد في دورك والعب عدد الحركات الذي يظهر لك ورا بعضها. الكش ينهي الدور فوراً.',
    modeBadgeClassic:'♟ وضع كلاسيكي', modeBadgeDice:'🎲 وضع النرد',
    diceTitle:'النرد', rollDice:'ارمِ النرد', rolling:'النرد يدور…',
    yourRoll:'دورك: ارمِ النرد', oppRoll:'بانتظار رمية الخصم…',
    diceRolledYou:'ظهر لك {n} — العب {n} من الحركات', diceRolledOpp:'ظهر للخصم {n}',
    movesLeftYou:'بقي لك {n} من الحركات', movesLeftOpp:'بقي للخصم {n} من الحركات',
    diceWaiting:'بانتظار بدء المباراة',
  },
  en: {
    appName:'Chess Kings', appTag:'Online chess platform', welcome:'Welcome', settings:'Settings',
    rules:'Chess rules', howTo:'How to play', support:'Support',
    heroTitle:'The game of kings, as it deserves',
    heroSub:'Play against a real chess engine, or create a private room and invite a friend with one link — no sign-up.',
    vsComputer:'Play vs Computer', vsComputerSub:'Four real strength levels with the Stockfish engine',
    vsFriend:'Play with a Friend', vsFriendSub:'Private room, invite link and live sync',
    back:'← Back', chooseLevel:'Choose the computer level',
    beginner:'Beginner', intermediate:'Intermediate', advanced:'Advanced', expert:'Expert', expertSub:'Strongest practical setting',
    yourColor:'Your colour', white:'White ♔', black:'Black ♚', random:'Random', startGame:'Start game',
    createRoom:'Create room', joinRoom:'Join a room', timeControl:'Time per player',
    unlimited:'Unlimited', min:'min', minute:'min', nicknameOpt:'Nickname (optional)',
    roomCode:'Room code', joinHint:'Or open the invite link your friend sent you directly.',
    joinModeHint:'The game mode (Classic or Dice) is set by the room creator; you will enter the room directly in its mode.',
    inviteLink:'Invite link', copy:'Copy', copied:'Copied ✓', moves:'Moves',
    footer:'Chess Kings — open-source Stockfish engine (GPL-3.0)', promoteTo:'Promote pawn to',
    you:'You', friend:'Your friend', computer:'Computer', waitingFriend:'Waiting for your friend to join…',
    waitingSub:'Send the invite link or room code from the side panel.',
    yourTurn:'Your turn', oppTurn:"Opponent's turn", thinking:'Computer is thinking…', check:'Check!',
    connected:'Connected', reconnecting:'Reconnecting…', disconnected:'Connection lost',
    oppConnected:'Opponent connected', oppDisconnected:'Opponent offline — the game continues when they return',
    flip:'Flip board', resign:'Resign', draw:'Offer draw', rematch:'Rematch',
    newGame:'New game', undo:'Undo', hint:'Open analysis (hint)', analysing:'Analysing…',
    home:'Main menu', inspect:'View board',
    drawOffered:'Your opponent offers a draw', accept:'Accept', decline:'Decline',
    drawWaiting:'Draw offer sent — waiting for a reply',
    rematchOffered:'Your opponent wants a rematch (colours swap)', rematchWaiting:'Rematch requested — waiting for opponent',
    youWin:'You won! 🎉', youLose:'You lost', drawResult:'Draw',
    reason_checkmate:'by checkmate', reason_stalemate:'by stalemate (no legal moves)', reason_resign:'by resignation',
    reason_agreement:'by agreement', reason_timeout:'on time', reason_insufficient:'by insufficient material',
    reason_threefold:'by threefold repetition', reason_fifty:'by the fifty-move rule',
    whiteWins:'White wins', blackWins:'Black wins',
    err_ROOM_NOT_FOUND:'Room not found. Check the code.', err_ROOM_FULL:'This room is full (two players already).',
    err_ILLEGAL_MOVE:'Illegal move.', err_NOT_YOUR_TURN:'It is not your turn.',
    err_GAME_NOT_ACTIVE:'The game is not active.', err_RATE_LIMITED:'Too many attempts — wait a moment.',
    err_SERVER_ERROR:'Server error. Try again.', err_TIMEOUT:'Your time is up.',
    err_NOT_A_PLAYER:'You are not a player in this room.', err_generic:'Something went wrong. Try again.',
    err_AI_NOT_OWN_SEAT:'You can only control the AI on your own side.',
    err_AI_NOT_ENABLED:'Enable the in-game AI first.', err_INVALID_AI_LEVEL:'Invalid AI level.',
    err_DICE_NOT_ROLLED:'Roll the die before moving.', err_DICE_ALREADY_ROLLED:'You already rolled this turn.',
    err_NOT_DICE_MODE:'This room is not in Dice mode.', err_NO_DRAW_OFFER:'There is no draw offer.',
    err_GAME_NOT_FINISHED:'The game is not finished yet.',
    enterCode:'Enter the room code first.', creating:'Creating room…', joining:'Joining…',
    analysisBest:'Best move according to the open analysis:',
    analysisNote:'Transparent Stockfish analysis, available vs the computer or after a friend game ends.',
    theme:'Board theme', themeClassic:'Classic', themeEmerald:'Emerald', themeSlate:'Slate',
    sound:'Sound', highlights:'Highlight legal moves', animations:'Animations', language:'Language',
    mate:'mate in',
    aiEnable:'Enable AI inside the game',
    aiEnableSub:'You get a switch on the board to toggle between playing yourself and letting the AI play for you. Your opponent always sees when the AI is on.',
    aiPanelTitle:'AI in this game', iPlay:'I play', aiPlay:'AI plays', aiLevelLabel:'AI level',
    aiBadge:'AI playing', humanBadge:'Human playing', aiThinking:'AI is thinking…',
    aiOnNotice:'{name} turned the AI on — the AI now plays for that side.',
    aiOffNotice:'{name} turned the AI off — playing in person again.',
    aiEnabledNotice:'{name} enabled the AI option in this game.',
    aiStatusOn:'The AI is playing for you. Turn it off whenever you want to take over.',
    aiStatusOff:'You are playing. Turn it on to let the AI play for you.',
    chooseMode:'Choose game mode',
    classicMode:'Classic', classicModeSub:'Traditional chess: one move per turn.',
    diceMode:'Dice', diceModeSub:'Roll the die on your turn and play that many moves in a row. Giving check ends your turn at once.',
    modeBadgeClassic:'♟ Classic mode', modeBadgeDice:'🎲 Dice mode',
    diceTitle:'Dice', rollDice:'Roll the die', rolling:'Rolling…',
    yourRoll:'Your turn: roll the die', oppRoll:'Waiting for opponent to roll…',
    diceRolledYou:'You rolled {n} — play {n} moves', diceRolledOpp:'Opponent rolled {n}',
    movesLeftYou:'{n} moves left for you', movesLeftOpp:'{n} moves left for opponent',
    diceWaiting:'Waiting for the game to start',
  },
};
const INFO = {
  welcome: {
    ar:['مرحباً بك في شطرنج الملوك','<p>منصة شطرنج فاخرة. العب ضد محرك Stockfish الحقيقي بأربعة مستويات، أو أنشئ غرفة خاصة وادعُ صديقك برابط واحد للعب مباشرة من جهازين، دون تسجيل.</p><p>قبل اللعب تختار وضع المباراة: <b>كلاسيكي</b> تقليدي، أو <b>بالنرد</b> حيث ترمي حجر النرد في دورك وتلعب عدد الحركات الذي يظهر لك.</p><p>تحليل المحرك شفاف بالكامل: متاح ضد الكمبيوتر وبعد انتهاء مباريات الصديق، وزر الذكاء داخل مباراة الصديق ظاهر للطرفين دائماً.</p>'],
    en:['Welcome to Chess Kings','<p>A premium chess platform. Play the real Stockfish engine at four levels, or create a private room and invite a friend with one link to play live from two devices, with no sign-up.</p><p>Before playing you choose the game mode: traditional <b>Classic</b>, or <b>Dice</b>, where you roll a die on your turn and play that many moves in a row.</p><p>Engine analysis is fully transparent: available vs the computer and after friend games end, and the in-game AI switch in a friend match is always visible to both players.</p>'],
  },
  rules: {
    ar:['قوانين الشطرنج','<ul><li>تتحرك كل قطعة حسب قوانينها المعتادة، ولا يجوز أبداً ترك ملكك في كش.</li><li><b>التبييت:</b> يتحرك الملك مربعين باتجاه قلعة وتقفز القلعة بجانبه، فقط إذا لم يتحرك أي منهما ولم يمر الملك بكش.</li><li><b>الأخذ بالتجاوز:</b> البيدق الذي يتقدم مربعين بجانب بيدقك يمكن أخذه كأنه تقدم مربعاً واحداً، في الحركة التالية فقط.</li><li><b>الترقية:</b> البيدق الذي يصل للصف الأخير يصبح وزيراً أو قلعة أو فيلاً أو حصاناً.</li><li><b>التعادل:</b> جمود الملك، الاتفاق، تكرار الوضع ثلاث مرات، قاعدة الخمسين حركة، أو عدم كفاية القطع.</li><li>تنتهي المباراة بكش ملك أو الاستسلام أو انتهاء الوقت عند وجود ساعة.</li></ul><h3>وضع النرد 🎲</h3><ul><li>في بداية دورك تكبس حجر النرد بجانب الرقعة، فيظهر رقم عشوائي من 1 إلى 6، وتلعب هذا العدد من الحركات القانونية ورا بعضها قبل انتقال الدور.</li><li>قوانين حركة القطع لا تتغير، ولا يجوز ترك ملكك في كش بعد أي حركة.</li><li>إذا عملت <b>كش</b> في نص حركاتك ينتهي دورك فوراً وتسقط الحركات الباقية، ليرد خصمك على الكش. والكش مات ينهي المباراة فوراً.</li><li>الأخذ بالتجاوز متاح فقط كأول حركة في الدور الذي يلي تقدم البيدق مربعين.</li><li>رمية النرد عشوائية من الخادم ويراها الطرفان، ولا يمكن إعادتها أو تغييرها بتحديث الصفحة.</li></ul>'],
    en:['Chess rules','<ul><li>Each piece moves by its usual rules; you may never leave your king in check.</li><li><b>Castling:</b> the king moves two squares toward a rook and the rook jumps beside it, only if neither has moved and the king does not pass through check.</li><li><b>En passant:</b> a pawn that advances two squares beside yours may be captured as if it advanced one, only on the next move.</li><li><b>Promotion:</b> a pawn reaching the last rank becomes a queen, rook, bishop or knight.</li><li><b>Draws:</b> stalemate, agreement, threefold repetition, the fifty-move rule, or insufficient material.</li><li>The game ends by checkmate, resignation, or running out of time when a clock is used.</li></ul><h3>Dice mode 🎲</h3><ul><li>At the start of your turn, click the die beside the board. A random number from 1 to 6 appears, and you play that many legal moves in a row before the turn passes.</li><li>Piece movement rules are unchanged, and you may never leave your king in check after any move.</li><li>If you give <b>check</b> mid-sequence, your turn ends immediately and remaining moves are forfeited so your opponent can respond. Checkmate ends the game at once.</li><li>En passant is available only as the first move of the turn after a double pawn push.</li><li>The roll is generated randomly by the server, seen by both players, and cannot be re-rolled or changed by refreshing.</li></ul>'],
  },
  how: {
    ar:['طريقة اللعب','<ul><li><b>اختيار الوضع:</b> داخل اللعب ضد الكمبيوتر وداخل اللعب مع صديق تختار قبل البدء: <b>كلاسيكي</b> أو <b>بالنرد</b>. في غرفة الصديق يحدد المنشئ الوضع قبل الإنشاء، ومن يدخل برابط الدعوة يدخل الغرفة بنفس وضعها مباشرة.</li><li><b>ضد الكمبيوتر:</b> اختر الوضع والمستوى واللون وابدأ. زر التحليل المفتوح يظهر أفضل حركة بشفافية.</li><li><b>مع صديق:</b> أنشئ غرفة وأرسل رابط الدعوة أو شارك كود الغرفة، فيدخل صديقك المباراة مباشرة.</li><li><b>النرد:</b> لما يجي دورك اكبس حجر النرد في المربع أعلى الرقعة، والعب عدد الحركات الذي ظهر لك. العدّاد يبين الحركات الباقية للطرفين.</li><li><b>الذكاء داخل المباراة:</b> فعّل الخيار قبل اللعب إن أردت، وداخل الرقعة زر «أنا ألعب / الذكاء الاصطناعي يلعب» يشغّله ويطفئه متى أردت، وخصمك يرى دائماً من يلعب من كل جهة. في وضع النرد يرمي الذكاء النرد ويلعب حركاته بنفسه.</li><li>حرّك بالكبس على القطعة ثم المربع الهدف، أو بالسحب؛ واللمس يعمل على الهاتف.</li><li>إذا انقطع الاتصال أو حدّثت الصفحة تعود تلقائياً لمكانك والوضعية الدقيقة، بما فيها رمية النرد والحركات الباقية.</li></ul>'],
    en:['How to play','<ul><li><b>Choosing the mode:</b> inside both Play vs Computer and Play with a Friend, choose before starting: <b>Classic</b> or <b>Dice</b>. In a friend room the creator picks the mode before creating it, and anyone joining by invite link enters that room directly in its mode.</li><li><b>Vs the computer:</b> pick the mode, level and colour and start. The open-analysis button shows the best move transparently.</li><li><b>With a friend:</b> create a room and send the invite link or share the room code; your friend joins the game directly.</li><li><b>Dice:</b> on your turn, click the die in the square at the top corner of the board and play the number of moves shown. The counter shows remaining moves to both players.</li><li><b>AI in the game:</b> enable the option before playing if you like; inside the board, the “I play / AI plays” switch turns it on and off whenever you want, and your opponent always sees who is playing each side. In Dice mode the AI rolls and plays its moves itself.</li><li>Move by clicking a piece then its destination, or by dragging; touch works on phones.</li><li>If the connection drops or you refresh, you return automatically to your seat and the exact position, including the dice roll and remaining moves.</li></ul>'],
  },
  support: {
    ar:['الدعم','<ul><li><b>صديقي لا يستطيع الدخول:</b> تأكد أن رابط الدعوة نُسخ كاملاً وأن الغرفة ليس فيها لاعبان أصلاً.</li><li><b>انقطع الاتصال:</b> أبقِ التبويب مفتوحاً؛ تعيد اللعبة الاتصال وتستعيد مباراتك. تحديث الصفحة آمن أيضاً.</li><li><b>رُفض الكود:</b> الأكواد 8 رموز دون مسافات.</li><li><b>لا أستطيع التحرك في وضع النرد:</b> اكبس حجر النرد أولاً في بداية دورك، ثم العب عدد الحركات الظاهر.</li><li><b>الذكاء يلعب مكاني وأريد العودة:</b> أطفئ زر «أنا ألعب / الذكاء الاصطناعي يلعب» في اللوحة الجانبية، فيعود التحكم إليك فوراً ولو في نص حركات النرد.</li><li><b>المحرك بطيء:</b> مستوى الخبير يفكر أكثر عمداً؛ جرّب مستوى أخف على الأجهزة الضعيفة.</li></ul>'],
    en:['Support','<ul><li><b>My friend cannot join:</b> check the invite link was copied in full and the room does not already have two players.</li><li><b>Connection dropped:</b> keep the tab open; the game reconnects and restores your match. Refreshing is safe too.</li><li><b>Code rejected:</b> codes are 8 characters with no spaces.</li><li><b>I cannot move in Dice mode:</b> click the die first at the start of your turn, then play the number of moves shown.</li><li><b>The AI is playing for me and I want back:</b> turn off the “I play / AI plays” switch in the side panel; control returns instantly, even mid-dice-sequence.</li><li><b>Engine feels slow:</b> the Expert level thinks longer on purpose; try a lighter level on weak devices.</li></ul>'],
  },
};


/* ============ settings / state ============ */
const $ = (s) => document.querySelector(s);
const settings = Object.assign(
  { lang:'ar', theme:'classic', sound:true, highlights:true, animations:true },
  JSON.parse(localStorage.getItem('chessKings.settings') || '{}'));
// Only العربية and English exist; migrate any older preference to Arabic.
if (settings.lang !== 'ar' && settings.lang !== 'en') settings.lang = 'ar';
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
let aiComputingFor = null;   // fen+version the friend-mode AI is computing for
let aiGeneration = 0;        // bumped to discard in-flight AI results
let currentGameMode = 'classic'; // 'classic' | 'dice' for the active game
let chosenComputerMode = 'classic';
let chosenFriendMode = 'classic';
let diceState = null;        // {phase, turnColor, value, remaining, rollId}
let diceFaceValue = null;    // face currently shown (animation)
let diceAnimating = false;
let lastAnimatedRollId = 0;
let localMoves = [];         // {color,from,to,san,promotion,diceValue,turnSeq,turnEnded}
let localTurnSeq = 0;
let localPositionCounts = {};
let undoSnapshots = [];
let computerGeneration = 0;  // bumped to discard in-flight computer turns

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
  if (currentGameMode === 'dice') return null; // opening book assumes alternating turns
  const played = localMoves.map((m) => m.from + m.to + (m.promotion || ''));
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
  document.documentElement.lang = settings.lang === 'en' ? 'en' : 'ar';
  document.documentElement.dir = settings.lang === 'en' ? 'ltr' : 'rtl';
  document.title = t('appName');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', t('heroSub'));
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

/* ============ dice mode (local mirror of the server rules) ============ */
const START_FEN = new Chess().fen();
const otherColor = (c) => (c === 'w' ? 'b' : 'w');
function freshDiceState(){ return { phase:'awaiting_roll', turnColor:'w', value:null, remaining:0, rollId:0 }; }
function positionKeyOf(fen){ return fen.split(' ').slice(0, 4).join(' '); }
function flipFenTurn(fen, clearEnPassant, fullmoveDelta){
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  if (clearEnPassant) parts[3] = '-';
  if (fullmoveDelta) parts[5] = String(Math.max(1, Number(parts[5] || 1) + fullmoveDelta));
  return parts.join(' ');
}
function resetLocalGame(gameMode){
  currentGameMode = gameMode === 'dice' ? 'dice' : 'classic';
  chess = new Chess();
  localMoves = []; localTurnSeq = 0;
  localPositionCounts = { [positionKeyOf(START_FEN)]: 1 };
  diceState = currentGameMode === 'dice' ? freshDiceState() : null;
  diceFaceValue = null; diceAnimating = false; lastAnimatedRollId = 0;
  undoSnapshots = [];
}
/** Apply one legal sub-move locally (computer mode). Mirrors server rules:
 *  check ends the turn at once, checkmate/draw ends the game, en passant
 *  only as the first sub-move, no-legal-sub-move forfeits the rest. */
function applyLocalSubmove(from, to, promotion){
  const color = chess.turn();
  let move;
  try { move = chess.move({ from, to, promotion }); } catch { return null; }
  if (!move) return null;
  const isDice = currentGameMode === 'dice';
  const diceValue = isDice && diceState ? diceState.value : null;
  let remainingAfter = isDice && diceState ? Math.max(0, diceState.remaining - 1) : 0;
  let turnEnded = true;
  let result = null;
  const opp = otherColor(color);
  const oppInCheck = chess.inCheck();
  const oppLegal = chess.moves().length;
  if (oppInCheck && oppLegal === 0) result = { winner: color, reason:'checkmate' };
  else if (chess.isInsufficientMaterial()) result = { winner:null, reason:'insufficient' };
  else if (Number(chess.fen().split(' ')[4] || 0) >= 100) result = { winner:null, reason:'fifty' };

  if (!result && isDice && !oppInCheck && remainingAfter > 0) {
    const continuedFen = flipFenTurn(chess.fen(), true, color === 'b' ? -1 : 0);
    const continued = new Chess(continuedFen);
    if (continued.moves().length > 0) {
      turnEnded = false;
      chess = continued;
      diceState.phase = 'moving'; diceState.remaining = remainingAfter; diceState.turnColor = color;
    } else {
      remainingAfter = 0;
    }
  } else {
    remainingAfter = 0;
  }
  const key = positionKeyOf(chess.fen());
  localPositionCounts[key] = (localPositionCounts[key] || 0) + 1;
  if (!result && localPositionCounts[key] >= 3) result = { winner:null, reason:'threefold' };
  if (!result && turnEnded && !oppInCheck && oppLegal === 0) result = { winner:null, reason:'stalemate' };

  localMoves.push({ color, from:move.from, to:move.to, san:move.san, promotion:move.promotion || null,
    diceValue, turnSeq: localTurnSeq, turnEnded });
  if (result) {
    computerOver = result;
    if (isDice && diceState) { diceState.remaining = 0; diceState.phase = 'awaiting_roll'; diceState.turnColor = opp; }
  } else if (turnEnded) {
    localTurnSeq++;
    if (isDice && diceState) {
      diceState.phase = 'awaiting_roll'; diceState.value = null; diceState.remaining = 0; diceState.turnColor = opp;
      diceFaceValue = null;
    }
  }
  return move;
}
function localPgn(){
  const out = []; let moveNo = 1; let lastTurnSeq = -1;
  for (const m of localMoves) {
    if (m.color === 'w') out.push(moveNo + '.');
    else if (!out.length || /\.$/.test(out[out.length - 1])) out.push(moveNo + '...');
    if (currentGameMode === 'dice' && m.diceValue && m.turnSeq !== lastTurnSeq) {
      out.push('{dice ' + m.diceValue + '}'); lastTurnSeq = m.turnSeq;
    }
    out.push(m.san);
    if (m.color === 'b' && m.turnEnded) moveNo++;
  }
  return out.join(' ');
}
const PIPS = { 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8] };
function diceFaceHtml(value){
  if (!value) return '<span class="dice-q">🎲</span>';
  let html = '';
  for (let i = 0; i < 9; i++) html += `<span class="pip ${PIPS[value].includes(i) ? 'on' : ''}"></span>`;
  return html;
}
function animateDice(finalValue, done){
  diceAnimating = true;
  renderDicePanel();
  const started = Date.now();
  const iv = setInterval(() => {
    diceFaceValue = 1 + Math.floor(Math.random() * 6);
    const face = $('#diceFace');
    if (face) face.innerHTML = diceFaceHtml(diceFaceValue);
    if (Date.now() - started >= 900) {
      clearInterval(iv);
      diceFaceValue = finalValue;
      diceAnimating = false;
      beep(740, .09, 'triangle');
      renderGame();
      if (done) done();
    }
  }, 90);
}
function diceTurnColor(){
  if (mode === 'friend' && friend?.state) return friend.state.dice ? friend.state.dice.turnColor : friend.state.turn;
  if (diceState) return diceState.turnColor;
  return chess.turn();
}
function renderDicePanel(){
  const panel = $('#dicePanel');
  const badge = $('#modeBadge');
  const inGame = !!mode;
  badge.classList.toggle('hidden', !inGame);
  if (inGame) badge.textContent = t(currentGameMode === 'dice' ? 'modeBadgeDice' : 'modeBadgeClassic');
  if (!inGame || currentGameMode !== 'dice') { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  const d = mode === 'friend' ? friend?.state?.dice : diceState;
  const active = mode === 'friend' ? friend?.state?.status === 'active' : !computerOver;
  const waiting = mode === 'friend' && friend?.state?.status === 'waiting';
  const turnColor = d ? d.turnColor : 'w';
  const myRollTurn = active && d && d.phase === 'awaiting_roll' && turnColor === myColor &&
    !(mode === 'computer' && engineThinking) &&
    !(mode === 'friend' && friend.state.seats[myColor]?.aiActive);
  const btn = $('#diceBtn');
  btn.disabled = !myRollTurn || diceAnimating;
  btn.classList.toggle('rolling', diceAnimating);
  btn.classList.toggle('ready', !!myRollTurn && !diceAnimating);
  btn.setAttribute('aria-label', t('rollDice'));
  const shown = diceAnimating ? diceFaceValue : (d && d.value ? d.value : diceFaceValue);
  $('#diceFace').innerHTML = diceFaceHtml(shown);
  $('#diceTitle').textContent = '🎲 ' + t('diceTitle');
  let status;
  if (waiting) status = t('diceWaiting');
  else if (diceAnimating) status = t('rolling');
  else if (!active) status = d && d.value ? String(d.value) : '';
  else if (d && d.phase === 'awaiting_roll') status = turnColor === myColor ? t('yourRoll') : t('oppRoll');
  else if (d) status = (turnColor === myColor ? t('movesLeftYou') : t('movesLeftOpp')).replace('{n}', d.remaining);
  else status = '';
  $('#diceStatus').textContent = status;
}
function onDiceClick(){
  if (diceAnimating || currentGameMode !== 'dice') return;
  if (mode === 'friend') {
    const s = friend?.state;
    if (!s || s.status !== 'active' || !s.dice || s.dice.phase !== 'awaiting_roll' || s.dice.turnColor !== myColor) return;
    if (s.seats[myColor]?.aiActive) return;
    friendEmit('rollDice', {});
  } else if (mode === 'computer') {
    if (computerOver || engineThinking || !diceState || diceState.phase !== 'awaiting_roll' || diceState.turnColor !== myColor) return;
    pushUndoSnapshot();
    const value = 1 + (crypto.getRandomValues(new Uint8Array(1))[0] % 6);
    animateDice(value, () => {
      if (mode !== 'computer' || computerOver) return;
      diceState.value = value; diceState.remaining = value; diceState.phase = 'moving'; diceState.rollId++;
      toast(t('diceRolledYou').replaceAll('{n}', value));
      renderGame();
    });
  }
}
function pushUndoSnapshot(){
  undoSnapshots.push(JSON.stringify({
    fen: chess.fen(), localMoves, localTurnSeq, localPositionCounts,
    diceState, computerOver, lastMove,
  }));
  if (undoSnapshots.length > 100) undoSnapshots.shift();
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
  const diceSuffix = () => {
    if (currentGameMode !== 'dice') return '';
    const d = mode === 'friend' ? friend?.state?.dice : diceState;
    if (!d) return '';
    if (d.phase === 'awaiting_roll') return ' · 🎲 ' + (d.turnColor === myColor ? t('yourRoll') : t('oppRoll'));
    return ' · 🎲 ' + d.value + ' — ' + (d.turnColor === myColor ? t('movesLeftYou') : t('movesLeftOpp')).replace('{n}', d.remaining);
  };
  if (mode === 'friend' && friend && friend.state) {
    const s = friend.state;
    if (s.status === 'waiting') return [t('waitingFriend'), t('waitingSub')];
    if (s.status === 'finished') return [resultText(), ''];
    const opp = s.seats[myColor === 'w' ? 'b' : 'w'];
    const turnColor = s.dice ? s.dice.turnColor : s.turn;
    const turnSeat = s.seats[turnColor];
    const main = (turnSeat && turnSeat.aiActive
      ? t('aiThinking')
      : turnColor === myColor ? t('yourTurn') : t('oppTurn')) + (s.inCheck ? ' · ' + t('check') : '') + diceSuffix();
    return [main, opp.connected ? t('oppConnected') : t('oppDisconnected')];
  }
  if (computerOver) return [resultText(), ''];
  const turnColor = diceState ? diceState.turnColor : chess.turn();
  if (engineThinking && turnColor !== myColor) return [t('thinking') + diceSuffix(), ''];
  return [(turnColor === myColor ? t('yourTurn') : t('oppTurn')) + (chess.inCheck() ? ' · ' + t('check') : '') + diceSuffix(), ''];
}

function renderGame(){
  renderBoard();
  playerBar($('#topBar'), orientation === 'w' ? 'b' : 'w');
  playerBar($('#bottomBar'), orientation);
  const [main, sub] = statusText();
  $('#statusBox').innerHTML = escapeHtml(main) + (sub ? `<small>${escapeHtml(sub)}</small>` : '');
  // moves (grouped by turn; dice turns show the roll)
  let html = '';
  if (currentGameMode === 'dice') {
    let group = null;
    const flush = () => {
      if (!group) return;
      html += `<li><span class="mv">${group.color === 'w' ? '♔' : '♚'} 🎲${group.diceValue || '?'}</span><span class="mv wide">${group.sans.join(' ')}</span></li>`;
    };
    for (const m of localMoves) {
      if (!group || group.turnSeq !== m.turnSeq) { flush(); group = { turnSeq:m.turnSeq, color:m.color, diceValue:m.diceValue, sans:[] }; }
      group.sans.push(m.san);
    }
    flush();
  } else {
    for (let i = 0; i < localMoves.length; i += 2) {
      html += `<li><span class="mv">${localMoves[i].san}</span>${localMoves[i + 1] ? `<span class="mv">${localMoves[i + 1].san}</span>` : ''}</li>`;
    }
  }
  const ml = $('#moveList'); ml.innerHTML = html; ml.scrollTop = ml.scrollHeight;
  $('#fenInput').value = chess.fen();
  $('#pgnInput').value = mode === 'friend' && friend?.state ? friend.state.pgn : localPgn();
  renderDicePanel();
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
  if (s.status !== 'active' || !seat || !seat.aiActive) return;
  const turnColor = s.dice ? s.dice.turnColor : s.turn;
  if (turnColor !== myColor) return;
  // Dice mode: the AI rolls first (server-side roll, visible to both).
  if (s.gameMode === 'dice' && s.dice && s.dice.phase === 'awaiting_roll') {
    const rollKey = 'roll|' + s.version + '|' + s.dice.rollId;
    if (aiComputingFor === rollKey) return;
    aiComputingFor = rollKey;
    await new Promise((r) => setTimeout(r, 700));
    if (aiComputingFor === rollKey) aiComputingFor = null;
    if (mode === 'friend' && friend?.state?.status === 'active' &&
        friend.state.dice?.phase === 'awaiting_roll' && friend.state.dice.turnColor === myColor &&
        friend.state.seats[myColor].aiActive) {
      friendEmit('rollDice', {});
    }
    return;
  }
  if (s.gameMode === 'dice' && (!s.dice || s.dice.phase !== 'moving' || s.dice.remaining <= 0)) return;
  if (diceAnimating) return;
  const key = s.fen + '|' + s.version;
  if (aiComputingFor === key) return;
  aiComputingFor = key;
  const gen = aiGeneration;
  const fenAtStart = s.fen;
  await new Promise((r) => setTimeout(r, 650)); // natural pacing
  const stillValid = () => !diceAnimating && gen === aiGeneration && mode === 'friend' && friend && friend.state &&
    friend.state.status === 'active' &&
    (friend.state.dice ? friend.state.dice.turnColor : friend.state.turn) === myColor &&
    friend.state.fen === fenAtStart && friend.state.seats[myColor].aiActive &&
    (friend.state.gameMode !== 'dice' || (friend.state.dice.phase === 'moving' && friend.state.dice.remaining > 0));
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
    btn(t('hint'), analyse, '', engineThinking || diceAnimating);
    btn(t('undo'), undoComputer, '', engineThinking || diceAnimating || undoSnapshots.length === 0);
    if (active) btn(t('resign'), () => { computerGeneration++; computerOver = { winner: myColor === 'w' ? 'b' : 'w', reason:'resign' }; sndEnd(); renderGame(); }, 'danger');
    btn(t('newGame'), () => startComputerGame(myColor, currentGameMode));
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
  mode = null; computerGeneration++; aiGeneration++;
  selected = null; legalTargets = []; hintSquares = null;
  $('#connStatus').classList.add('hidden');
  history.replaceState(null, '', '/');
  show('home');
}

/* ============ move input ============ */
function myTurn(){
  if (diceAnimating) return false;
  if (mode === 'computer') {
    if (computerOver || engineThinking) return false;
    if (currentGameMode === 'dice') {
      return !!diceState && diceState.phase === 'moving' && diceState.remaining > 0 && diceState.turnColor === myColor;
    }
    return chess.turn() === myColor;
  }
  if (mode === 'friend') {
    const s = friend?.state;
    if (!s || s.status !== 'active') return false;
    if (s.seats[myColor]?.aiActive) return false;
    if (s.gameMode === 'dice') {
      return !!s.dice && s.dice.phase === 'moving' && s.dice.remaining > 0 && s.dice.turnColor === myColor;
    }
    return s.turn === myColor;
  }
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
    if (currentGameMode === 'classic') pushUndoSnapshot();
    const move = applyLocalSubmove(from, to, promotion);
    if (!move) { if (currentGameMode === 'classic') undoSnapshots.pop(); return; }
    afterLocalMove(move);
    if (computerOver) sndEnd();
    renderGame();
    const turnColor = diceState ? diceState.turnColor : chess.turn();
    if (!computerOver && turnColor !== myColor) setTimeout(engineMove, 300);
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
function startComputerGame(color, gameMode){
  mode = 'computer'; friend = null;
  computerGeneration++;
  myColor = color; orientation = color;
  resetLocalGame(gameMode || chosenComputerMode);
  computerOver = false; engineThinking = false;
  lastMove = null; clearSelection(); hintSquares = null; overlayDismissedFor = null;
  $('#analysisBox').classList.add('hidden');
  $('#connStatus').classList.add('hidden');
  history.replaceState(null, '', '/');
  show('game'); renderGame();
  if (myColor === 'b') setTimeout(engineMove, 450);
}
async function engineMove(){
  if (mode !== 'computer' || computerOver) return;
  const turnColor = diceState ? diceState.turnColor : chess.turn();
  if (turnColor === myColor) return;
  const gen = computerGeneration;
  engineThinking = true; renderGame();
  const alive = () => gen === computerGeneration && mode === 'computer' && !computerOver;
  // Dice: computer rolls first (animated, visible), then plays N moves.
  if (currentGameMode === 'dice' && diceState.phase === 'awaiting_roll') {
    await new Promise((r) => setTimeout(r, 550));
    if (!alive()) { engineThinking = false; return; }
    const value = 1 + (crypto.getRandomValues(new Uint8Array(1))[0] % 6);
    await new Promise((resolve) => animateDice(value, resolve));
    if (!alive()) { engineThinking = false; renderGame(); return; }
    diceState.value = value; diceState.remaining = value; diceState.phase = 'moving'; diceState.rollId++;
    toast(t('diceRolledOpp').replace('{n}', value));
    renderGame();
  }
  while (alive()) {
    const tc = diceState ? diceState.turnColor : chess.turn();
    if (tc === myColor) break;
    if (currentGameMode === 'dice' && (!diceState || diceState.phase !== 'moving' || diceState.remaining <= 0)) break;
    const fenAtStart = chess.fen();
    let uci = bookMove();
    if (!uci) {
      const { best } = await engine.bestMove(fenAtStart, LEVELS[level]);
      uci = best;
    }
    if (!alive() || chess.fen() !== fenAtStart || !uci || uci === '(none)') break;
    const move = applyLocalSubmove(uci.slice(0,2), uci.slice(2,4), uci[4] || undefined);
    if (!move) break;
    afterLocalMove(move);
    if (computerOver) sndEnd();
    renderGame();
    if (currentGameMode !== 'dice') break;
    await new Promise((r) => setTimeout(r, 520)); // pacing between sub-moves
  }
  engineThinking = false;
  if (gen === computerGeneration && mode === 'computer') renderGame();
}
function undoComputer(){
  if (engineThinking || diceAnimating || !undoSnapshots.length) return;
  computerGeneration++;
  const snap = JSON.parse(undoSnapshots.pop());
  chess = new Chess(snap.fen);
  localMoves = snap.localMoves; localTurnSeq = snap.localTurnSeq;
  localPositionCounts = snap.localPositionCounts;
  diceState = snap.diceState; computerOver = snap.computerOver; lastMove = snap.lastMove;
  diceFaceValue = diceState && diceState.value ? diceState.value : null;
  clearSelection(); hintSquares = null;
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
  socket.on('diceRoll', (ev) => {
    if (mode !== 'friend' || !friend || ev.code !== friend.code) return;
    if (ev.rollId > lastAnimatedRollId) {
      lastAnimatedRollId = ev.rollId;
      animateDice(ev.value);
      toast((ev.color === myColor ? t('diceRolledYou') : t('diceRolledOpp')).replaceAll('{n}', ev.value));
    }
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
      if (state.gameMode === 'dice' && state.dice && state.dice.rollId > lastAnimatedRollId &&
          state.dice.phase === 'moving' && state.dice.value) {
        lastAnimatedRollId = state.dice.rollId;
        renderGame();
        animateDice(state.dice.value);
        return;
      }
      renderGame();
    }
  });
  return socket;
}
function syncChessFromState(state){
  currentGameMode = state.gameMode === 'dice' ? 'dice' : 'classic';
  diceState = state.dice ? { ...state.dice } : null;
  chess = new Chess(state.fen);
  localMoves = state.moves.map((m) => ({ ...m }));
  if (state.dice && state.dice.rollId > lastAnimatedRollId && state.dice.phase !== 'moving') {
    lastAnimatedRollId = state.dice.rollId;
  }
  if (!diceAnimating) diceFaceValue = state.dice && state.dice.value ? state.dice.value : null;
  if (state.moves.length) {
    const m = state.moves[state.moves.length - 1];
    lastMove = { from:m.from, to:m.to };
  } else lastMove = null;
  clearSelection();
}
function applyFriendState(res){
  friend = { code:res.code, token:res.token, state:res.state, receivedAt:Date.now() };
  if (res.state.dice) lastAnimatedRollId = Math.max(lastAnimatedRollId, res.state.dice.rollId || 0);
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
    gameMode: chosenFriendMode,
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
function gameModeWire(id, onPick){
  document.querySelectorAll('#' + id + ' .game-mode-card').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('#' + id + ' .game-mode-card').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    onPick(b.dataset.gamemode);
  }));
}
gameModeWire('computerModeSeg', (v) => { chosenComputerMode = v; });
gameModeWire('friendModeSeg', (v) => { chosenFriendMode = v; });
$('#diceBtn').addEventListener('click', onDiceClick);
segWire('sideSeg', 'side', (v) => { chosenSide = v; });
segWire('clockSeg', 'clock');
segWire('friendSideSeg', 'side');
$('#startComputer').addEventListener('click', () => {
  const color = chosenSide === 'random' ? (Math.random() < .5 ? 'w' : 'b') : chosenSide;
  startComputerGame(color, chosenComputerMode);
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
