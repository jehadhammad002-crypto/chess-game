import { Chess } from '/vendor/chess.js';

const APP_VERSION = '1.3.1';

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
    joinModeHint:'وضع اللعب (كلاسيكي أو بالنرد أو ببطاقات الحظ) يحدده منشئ الغرفة، وستدخل الغرفة بنفس وضعها مباشرة.',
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
    cardsMode:'بطاقات الحظ', cardsModeSub:'اسحب بطاقة عشوائية في دورك: حركة إضافية، درع، تجميد، تبديل، أو إحياء جندي.',
    modeBadgeCards:'🃏 بطاقات الحظ', cardsTitle:'بطاقات الحظ', drawCard:'اسحب بطاقة', drawingCard:'البطاقة تنقلب…',
    yourDraw:'دورك: اسحب بطاقة', oppDraw:'بانتظار سحب الخصم لبطاقة…', cardsWaiting:'بانتظار بدء المباراة',
    card_extra:'حركة إضافية', card_shield:'درع', card_freeze:'تجميد', card_swap:'تبديل', card_revive:'إحياء جندي',
    cardDesc_extra:'العب حركتين في هذا الدور. الكش في الحركة الأولى ينهي الدور فوراً.',
    cardDesc_shield:'اختر قطعة من قطعك غير الملك لحمايتها؛ لا يمكن أخذها في دور الخصم التالي.',
    cardDesc_freeze:'اختر قطعة من قطع الخصم غير الملك؛ لا يمكنها التحرك في دوره التالي.',
    cardDesc_swap:'اختر قطعتين من قطعك غير الملك لتبديل مكانيهما، دون وضع أي ملك في كش.',
    cardDesc_revive:'اختر مربعاً فارغاً في صف بداية جنودك لإحياء جندي أُخذ منك.',
    cardConverted:'لم تكن بطاقة {from} قابلة للتنفيذ، فتحولت إلى حركة إضافية.',
    cardDrawnYou:'سحبت بطاقة: {card}', cardDrawnOpp:'سحب الخصم بطاقة: {card}',
    chooseShield:'اختر قطعة لحمايتها', chooseFreeze:'اختر قطعة لتجميدها',
    chooseSwapFirst:'اختر القطعة الأولى للتبديل', chooseSwapSecond:'اختر القطعة الثانية للتبديل',
    chooseRevive:'اختر مربعاً لإحياء الجندي', oppChoosingCard:'الخصم يختار هدف البطاقة…',
    cardMovesLeftYou:'بقي لك {n} من الحركات', cardMovesLeftOpp:'بقي للخصم {n} من الحركات',
    shieldBadge:'محمية بالدرع', freezeBadge:'مجمدة', cancelSelection:'إلغاء الاختيار',
    frozenPassYou:'قطعك المتاحة مجمدة، فانتقل الدور للخصم.', frozenPassOpp:'قطع الخصم المتاحة مجمدة، فانتقل الدور إليك.',
    err_CARD_NOT_DRAWN:'اسحب بطاقة أولاً قبل أن تتحرك.', err_CARD_NOT_RESOLVED:'اختر هدف البطاقة أولاً.',
    err_CARD_ALREADY_DRAWN:'لقد سحبت بطاقة في هذا الدور.', err_NOT_CARDS_MODE:'هذه الغرفة ليست بوضع بطاقات الحظ.',
    err_CARD_NOT_RESOLVING:'لا توجد بطاقة بانتظار اختيار هدف.', err_INVALID_CARD_TARGET:'هدف غير صالح لهذه البطاقة.',
    installApp:'ثبّت التطبيق', installDone:'تم تثبيت التطبيق ✓',
    updateAvailable:'يتوفر تحديث جديد للعبة. حدّث الصفحة حتى لا تعمل نسخة قديمة.', refreshNow:'حدّث الآن',
    installIos:'على آيفون أو آيباد: اكبس زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».',
    offlineNotice:'انقطع الاتصال بالإنترنت. اللعب مع صديق يحتاج إنترنت.',
    onlineNotice:'عاد الاتصال بالإنترنت ✓',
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
    joinModeHint:'The game mode (Classic, Dice or Luck Cards) is set by the room creator; you will enter the room directly in its mode.',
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
    cardsMode:'Luck Cards', cardsModeSub:'Draw a random card on your turn: Extra Move, Shield, Freeze, Swap, or Revive Pawn.',
    modeBadgeCards:'🃏 Luck Cards', cardsTitle:'Luck Cards', drawCard:'Draw a card', drawingCard:'Flipping the card…',
    yourDraw:'Your turn: draw a card', oppDraw:'Waiting for opponent to draw…', cardsWaiting:'Waiting for the game to start',
    card_extra:'Extra Move', card_shield:'Shield', card_freeze:'Freeze', card_swap:'Swap', card_revive:'Revive Pawn',
    cardDesc_extra:'Play two moves this turn. Giving check with the first ends your turn at once.',
    cardDesc_shield:'Choose one of your pieces except the king to protect; it cannot be captured on your opponent’s next turn.',
    cardDesc_freeze:'Choose an opponent piece except the king; it cannot move on their next turn.',
    cardDesc_swap:'Choose two of your pieces except the king and swap their squares, without putting either king in check.',
    cardDesc_revive:'Choose an empty square on your pawn-start rank to revive a captured pawn.',
    cardConverted:'The {from} card could not be used, so it became an Extra Move.',
    cardDrawnYou:'You drew: {card}', cardDrawnOpp:'Opponent drew: {card}',
    chooseShield:'Choose a piece to protect', chooseFreeze:'Choose a piece to freeze',
    chooseSwapFirst:'Choose the first piece to swap', chooseSwapSecond:'Choose the second piece to swap',
    chooseRevive:'Choose a square for the revived pawn', oppChoosingCard:'Opponent is choosing the card target…',
    cardMovesLeftYou:'{n} moves left for you', cardMovesLeftOpp:'{n} moves left for opponent',
    shieldBadge:'Shielded', freezeBadge:'Frozen', cancelSelection:'Cancel selection',
    frozenPassYou:'Your available pieces are frozen, so the turn passed to your opponent.',
    frozenPassOpp:'Your opponent’s available pieces are frozen, so the turn passed to you.',
    err_CARD_NOT_DRAWN:'Draw a card before moving.', err_CARD_NOT_RESOLVED:'Choose the card target first.',
    err_CARD_ALREADY_DRAWN:'You already drew a card this turn.', err_NOT_CARDS_MODE:'This room is not in Luck Cards mode.',
    err_CARD_NOT_RESOLVING:'No card is waiting for a target.', err_INVALID_CARD_TARGET:'Invalid target for this card.',
    installApp:'Install app', installDone:'App installed ✓',
    updateAvailable:'A new game update is available. Refresh the page so an old version does not keep running.', refreshNow:'Refresh now',
    installIos:'On iPhone or iPad: tap Share in Safari, then “Add to Home Screen”.',
    offlineNotice:'Internet connection lost. Friend games need internet.',
    onlineNotice:'Internet connection is back ✓',
  },
};
const INFO = {
  welcome: {
    ar:['مرحباً بك في شطرنج الملوك','<p>منصة شطرنج فاخرة. العب ضد محرك Stockfish الحقيقي بأربعة مستويات، أو أنشئ غرفة خاصة وادعُ صديقك برابط واحد للعب مباشرة من جهازين، دون تسجيل.</p><p>قبل اللعب تختار وضع المباراة: <b>كلاسيكي</b> تقليدي، أو <b>بالنرد</b> حيث ترمي حجر النرد في دورك وتلعب عدد الحركات الذي يظهر لك، أو <b>ببطاقات الحظ</b> حيث تسحب بطاقة عشوائية قبل حركتك.</p><p>يمكنك أيضاً تثبيت اللعبة كتطبيق بأيقونة على جهازك من زر «ثبّت التطبيق» عندما يظهر.</p><p>تحليل المحرك شفاف بالكامل: متاح ضد الكمبيوتر وبعد انتهاء مباريات الصديق، وزر الذكاء داخل مباراة الصديق ظاهر للطرفين دائماً.</p>'],
    en:['Welcome to Chess Kings','<p>A premium chess platform. Play the real Stockfish engine at four levels, or create a private room and invite a friend with one link to play live from two devices, with no sign-up.</p><p>Before playing you choose the game mode: traditional <b>Classic</b>, or <b>Dice</b>, where you roll a die on your turn and play that many moves in a row, or <b>Luck Cards</b>, where you draw a random card before your move.</p><p>You can also install the game as an app with an icon on your device from the “Install app” button when it appears.</p><p>Engine analysis is fully transparent: available vs the computer and after friend games end, and the in-game AI switch in a friend match is always visible to both players.</p>'],
  },
  rules: {
    ar:['قوانين الشطرنج','<ul><li>تتحرك كل قطعة حسب قوانينها المعتادة، ولا يجوز أبداً ترك ملكك في كش.</li><li><b>التبييت:</b> يتحرك الملك مربعين باتجاه قلعة وتقفز القلعة بجانبه، فقط إذا لم يتحرك أي منهما ولم يمر الملك بكش.</li><li><b>الأخذ بالتجاوز:</b> البيدق الذي يتقدم مربعين بجانب بيدقك يمكن أخذه كأنه تقدم مربعاً واحداً، في الحركة التالية فقط.</li><li><b>الترقية:</b> البيدق الذي يصل للصف الأخير يصبح وزيراً أو قلعة أو فيلاً أو حصاناً.</li><li><b>التعادل:</b> جمود الملك، الاتفاق، تكرار الوضع ثلاث مرات، قاعدة الخمسين حركة، أو عدم كفاية القطع.</li><li>تنتهي المباراة بكش ملك أو الاستسلام أو انتهاء الوقت عند وجود ساعة.</li></ul><h3>وضع النرد 🎲</h3><ul><li>في بداية دورك تكبس حجر النرد بجانب الرقعة، فيظهر رقم عشوائي من 1 إلى 6، وتلعب هذا العدد من الحركات القانونية ورا بعضها قبل انتقال الدور.</li><li>قوانين حركة القطع لا تتغير، ولا يجوز ترك ملكك في كش بعد أي حركة.</li><li>إذا عملت <b>كش</b> في نص حركاتك ينتهي دورك فوراً وتسقط الحركات الباقية، ليرد خصمك على الكش. والكش مات ينهي المباراة فوراً.</li><li>الأخذ بالتجاوز متاح فقط كأول حركة في الدور الذي يلي تقدم البيدق مربعين.</li><li>رمية النرد عشوائية من الخادم ويراها الطرفان، ولا يمكن إعادتها أو تغييرها بتحديث الصفحة.</li></ul><h3>بطاقات الحظ 🃏</h3><ul><li>في بداية دورك تكبس رزمة البطاقات بجانب الرقعة فتسحب بطاقة عشوائية واحدة يراها الطرفان، ثم تنفذها وتلعب حركتك. لا حركة قبل السحب، ولا إعادة سحب.</li><li><b>حركة إضافية:</b> تلعب حركتين؛ الكش في الأولى ينهي الدور فوراً والكش مات ينهي المباراة.</li><li><b>درع:</b> تختار قطعة من قطعك غير الملك، فلا يمكن أخذها في دور الخصم التالي، ولو بالأخذ بالتجاوز. الدرع يتبع القطعة إذا تحركت وينتهي بعد دور الخصم.</li><li><b>تجميد:</b> تختار قطعة خصم غير الملك، فلا تتحرك في دوره التالي. إذا لم تبقَ له حركات مسموحة وهو في كش فهو كش ملك، وإن لم يكن في كش ينتقل الدور.</li><li><b>تبديل:</b> تبدل مكاني قطعتين من قطعك غير الملك، بشرط ألا يصبح أي ملك في كش؛ وتتحدث حقوق التبييت إذا شاركت قلعة.</li><li><b>إحياء جندي:</b> إذا أُخذ جندي منك تضع جندياً على مربع فارغ في صف بداية جنودك دون وضع ملك الخصم في كش. إذا تعذر ذلك تتحول البطاقة إلى حركة إضافية.</li><li>إذا بدأت دورك في كش تسحب البطاقة أولاً، ثم يجب أن تخرج حركتك من الكش. سحب البطاقة عشوائي من الخادم في غرفة الصديق ويُحفظ عند تحديث الصفحة.</li></ul>'],
    en:['Chess rules','<ul><li>Each piece moves by its usual rules; you may never leave your king in check.</li><li><b>Castling:</b> the king moves two squares toward a rook and the rook jumps beside it, only if neither has moved and the king does not pass through check.</li><li><b>En passant:</b> a pawn that advances two squares beside yours may be captured as if it advanced one, only on the next move.</li><li><b>Promotion:</b> a pawn reaching the last rank becomes a queen, rook, bishop or knight.</li><li><b>Draws:</b> stalemate, agreement, threefold repetition, the fifty-move rule, or insufficient material.</li><li>The game ends by checkmate, resignation, or running out of time when a clock is used.</li></ul><h3>Dice mode 🎲</h3><ul><li>At the start of your turn, click the die beside the board. A random number from 1 to 6 appears, and you play that many legal moves in a row before the turn passes.</li><li>Piece movement rules are unchanged, and you may never leave your king in check after any move.</li><li>If you give <b>check</b> mid-sequence, your turn ends immediately and remaining moves are forfeited so your opponent can respond. Checkmate ends the game at once.</li><li>En passant is available only as the first move of the turn after a double pawn push.</li><li>The roll is generated randomly by the server, seen by both players, and cannot be re-rolled or changed by refreshing.</li></ul><h3>Luck Cards 🃏</h3><ul><li>At the start of your turn, click the deck beside the board to draw one random card seen by both players, resolve it, then move. No move before drawing and no re-draws.</li><li><b>Extra Move:</b> play two moves; check with the first ends the turn at once and checkmate ends the game.</li><li><b>Shield:</b> choose one of your pieces except the king; it cannot be captured on your opponent’s next turn, including en passant. The shield follows it if it moves and expires after that turn.</li><li><b>Freeze:</b> choose an opponent piece except the king; it cannot move on their next turn. If they then have no allowed moves in check it is checkmate; if not in check, the turn passes.</li><li><b>Swap:</b> swap two of your pieces except the king, provided neither king ends in check; castling rights update if a rook is involved.</li><li><b>Revive Pawn:</b> if one of your pawns was captured, place a pawn on an empty square of your pawn-start rank without checking the opponent king. If impossible, the card becomes Extra Move.</li><li>If you start your turn in check you still draw first, then your move must get out of check. In a friend room the draw is server-random and survives refreshing.</li></ul>'],
  },
  how: {
    ar:['طريقة اللعب','<ul><li><b>اختيار الوضع:</b> داخل اللعب ضد الكمبيوتر وداخل اللعب مع صديق تختار قبل البدء: <b>كلاسيكي</b> أو <b>بالنرد</b> أو <b>ببطاقات الحظ</b>. في غرفة الصديق يحدد المنشئ الوضع قبل الإنشاء، ومن يدخل برابط الدعوة يدخل الغرفة بنفس وضعها مباشرة.</li><li><b>ضد الكمبيوتر:</b> اختر الوضع والمستوى واللون وابدأ. زر التحليل المفتوح يظهر أفضل حركة بشفافية.</li><li><b>مع صديق:</b> أنشئ غرفة وأرسل رابط الدعوة أو شارك كود الغرفة، فيدخل صديقك المباراة مباشرة.</li><li><b>النرد:</b> لما يجي دورك اكبس حجر النرد في المربع أعلى الرقعة، والعب عدد الحركات الذي ظهر لك. العدّاد يبين الحركات الباقية للطرفين.</li><li><b>بطاقات الحظ:</b> اكبس رزمة البطاقات أعلى الرقعة في بداية دورك، واختر الهدف إذا طلبت البطاقة ذلك؛ الأهداف الصالحة مضيئة، والدرع والتجميد ظاهران بشارة للطرفين.</li><li><b>تثبيت التطبيق:</b> اكبس «ثبّت التطبيق» عندما يظهر الزر. على آيفون وآيباد: زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية». التطبيق يحتاج إنترنت للعب مع صديق.</li><li><b>الذكاء داخل المباراة:</b> فعّل الخيار قبل اللعب إن أردت، وداخل الرقعة زر «أنا ألعب / الذكاء الاصطناعي يلعب» يشغّله ويطفئه متى أردت، وخصمك يرى دائماً من يلعب من كل جهة. في وضع النرد يرمي الذكاء النرد ويلعب حركاته بنفسه، وفي بطاقات الحظ يسحب البطاقة وينفذها ويلعب بنفسه.</li><li>حرّك بالكبس على القطعة ثم المربع الهدف، أو بالسحب؛ واللمس يعمل على الهاتف.</li><li>إذا انقطع الاتصال أو حدّثت الصفحة تعود تلقائياً لمكانك والوضعية الدقيقة، بما فيها رمية النرد والحركات الباقية.</li></ul>'],
    en:['How to play','<ul><li><b>Choosing the mode:</b> inside both Play vs Computer and Play with a Friend, choose before starting: <b>Classic</b>, <b>Dice</b> or <b>Luck Cards</b>. In a friend room the creator picks the mode before creating it, and anyone joining by invite link enters that room directly in its mode.</li><li><b>Vs the computer:</b> pick the mode, level and colour and start. The open-analysis button shows the best move transparently.</li><li><b>With a friend:</b> create a room and send the invite link or share the room code; your friend joins the game directly.</li><li><b>Dice:</b> on your turn, click the die in the square at the top corner of the board and play the number of moves shown. The counter shows remaining moves to both players.</li><li><b>Luck Cards:</b> click the deck at the top corner of the board at the start of your turn and choose a target if the card asks; valid targets are highlighted, and shield/freeze badges are visible to both players.</li><li><b>Install the app:</b> tap “Install app” when the button appears. On iPhone/iPad: Share in Safari, then “Add to Home Screen”. The app needs internet for friend games.</li><li><b>AI in the game:</b> enable the option before playing if you like; inside the board, the “I play / AI plays” switch turns it on and off whenever you want, and your opponent always sees who is playing each side. In Dice mode the AI rolls and plays its moves itself; in Luck Cards it draws, resolves the card and moves itself.</li><li>Move by clicking a piece then its destination, or by dragging; touch works on phones.</li><li>If the connection drops or you refresh, you return automatically to your seat and the exact position, including the dice roll and remaining moves.</li></ul>'],
  },
  support: {
    ar:['الدعم','<ul><li><b>صديقي لا يستطيع الدخول:</b> تأكد أن رابط الدعوة نُسخ كاملاً وأن الغرفة ليس فيها لاعبان أصلاً.</li><li><b>انقطع الاتصال:</b> أبقِ التبويب مفتوحاً؛ تعيد اللعبة الاتصال وتستعيد مباراتك. تحديث الصفحة آمن أيضاً.</li><li><b>رُفض الكود:</b> الأكواد 8 رموز دون مسافات.</li><li><b>لا أستطيع التحرك في وضع النرد:</b> اكبس حجر النرد أولاً في بداية دورك، ثم العب عدد الحركات الظاهر.</li><li><b>الذكاء يلعب مكاني وأريد العودة:</b> أطفئ زر «أنا ألعب / الذكاء الاصطناعي يلعب» في اللوحة الجانبية، فيعود التحكم إليك فوراً ولو في نص حركات النرد.</li><li><b>لا أستطيع التحرك في بطاقات الحظ:</b> اسحب بطاقة أولاً، وإذا طلبت هدفاً اختر مربعاً مضيئاً. القطعة المحمية بالدرع لا يمكن أخذها، والمجمدة لا يمكن تحريكها في ذلك الدور.</li><li><b>زر التثبيت لا يظهر:</b> قد يكون التطبيق مثبتاً أصلاً، أو المتصفح لا يدعم التثبيت؛ على آيفون استخدم المشاركة ثم «إضافة إلى الشاشة الرئيسية».</li><li><b>المحرك بطيء:</b> مستوى الخبير يفكر أكثر عمداً؛ جرّب مستوى أخف على الأجهزة الضعيفة.</li></ul>'],
    en:['Support','<ul><li><b>My friend cannot join:</b> check the invite link was copied in full and the room does not already have two players.</li><li><b>Connection dropped:</b> keep the tab open; the game reconnects and restores your match. Refreshing is safe too.</li><li><b>Code rejected:</b> codes are 8 characters with no spaces.</li><li><b>I cannot move in Dice mode:</b> click the die first at the start of your turn, then play the number of moves shown.</li><li><b>The AI is playing for me and I want back:</b> turn off the “I play / AI plays” switch in the side panel; control returns instantly, even mid-dice-sequence.</li><li><b>I cannot move in Luck Cards:</b> draw first, and if the card asks for a target choose a highlighted square. A shielded piece cannot be captured and a frozen piece cannot move that turn.</li><li><b>No install button:</b> the app may already be installed or the browser may not support installing; on iPhone use Share, then “Add to Home Screen”.</li><li><b>Engine feels slow:</b> the Expert level thinks longer on purpose; try a lighter level on weak devices.</li></ul>'],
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
let currentGameMode = 'classic'; // 'classic' | 'dice' | 'cards' for the active game
let chosenComputerMode = 'classic';
let chosenFriendMode = 'classic';
let diceState = null;        // {phase, turnColor, value, remaining, rollId}
let cardsState = null;       // Luck Cards state (local or mirrored)
let capturedLocal = { w:{p:0,n:0,b:0,r:0,q:0}, b:{p:0,n:0,b:0,r:0,q:0} };
let cardAnimating = false;
let lastAnimatedDrawId = 0;
let selectedCardTargets = [];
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

/* ============ app update / stale-client protection ============ */
let pendingUpdateVersion = null;
function isGameActive(){
  const gameVisible = !$('#view-game').classList.contains('hidden');
  if (!gameVisible || !mode) return false;
  if (mode === 'computer') return !computerOver;
  return !!(friend && friend.state && friend.state.status !== 'finished');
}
function refreshUpdateBanner(){
  const banner = $('#updateBanner');
  if (!banner || banner.classList.contains('hidden')) return;
  $('#updateBannerText').textContent = t('updateAvailable');
  $('#updateBannerBtn').textContent = t('refreshNow');
}
function showUpdateBanner(){
  const banner = $('#updateBanner');
  if (!banner) return;
  banner.classList.remove('hidden');
  refreshUpdateBanner();
}
function handleAppUpdate(serverVersion = 'new'){
  pendingUpdateVersion = String(serverVersion || 'new');
  if (isGameActive()) { showUpdateBanner(); return; }
  const key = 'chessKings.updateReload.' + pendingUpdateVersion;
  try {
    if (sessionStorage.getItem(key)) { showUpdateBanner(); return; }
    sessionStorage.setItem(key, '1');
  } catch { showUpdateBanner(); return; }
  location.reload();
}
function checkServerVersion(serverVersion){
  if (serverVersion && String(serverVersion) !== APP_VERSION) handleAppUpdate(serverVersion);
}
async function checkHealthVersion(){
  try {
    const r = await fetch('/healthz', { cache:'no-store' });
    if (!r.ok) return;
    const data = await r.json();
    checkServerVersion(data.appVersion || data.version);
  } catch {}
}
$('#updateBannerBtn').addEventListener('click', () => location.reload());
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
  if (currentGameMode !== 'classic') return null; // opening book assumes alternating turns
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

/** Engine move filtered by Luck Cards shield/freeze constraints. If
 *  Stockfish's best move is illegal under the constraints, fall back to
 *  the best-looking legal alternative (captures/checks first). */
async function chooseEngineMove(fen, cfg, effects = []){
  const probe = new Chess(fen);
  const legal = constrainedMoves(probe, effects);
  if (!legal.length) return null;
  const legalUci = new Set(legal.map((m) => m.from + m.to + (m.promotion || '')));
  let uci = bookMove();
  if (!uci || !legalUci.has(uci)) {
    const res = await engine.bestMove(fen, cfg);
    uci = res.best;
  }
  if (uci && legalUci.has(uci)) return uci;
  const values = { p:1, n:3, b:3, r:5, q:9, k:0 };
  const scored = legal.map((m) => {
    const trial = new Chess(fen);
    let score = Math.random() * 0.01;
    try {
      const played = trial.move({ from:m.from, to:m.to, promotion:m.promotion || undefined });
      if (played.captured) score += values[played.captured] * 10;
      if (trial.inCheck()) score += 5;
      if (played.promotion) score += values[played.promotion];
    } catch {}
    return { m, score };
  }).sort((a, b) => b.score - a.score);
  const m = scored[0].m;
  return m.from + m.to + (m.promotion || '');
}
function chooseCardTargetForAi(cards, fen){
  const validTargets = cards.validTargets || [];
  const validPairs = cards.validPairs || [];
  if (cards.card === 'swap') {
    if (!validPairs.length) return null;
    return validPairs[Math.floor(Math.random() * validPairs.length)];
  }
  if (!validTargets.length) return null;
  if (cards.card === 'shield' || cards.card === 'freeze') {
    const map = boardMapOf(fen);
    const values = { p:1, n:3, b:3, r:5, q:9, k:0 };
    const sorted = [...validTargets].sort((a, b) =>
      (values[map[b]?.type] || 0) - (values[map[a]?.type] || 0));
    // Mostly protect/freeze the most valuable piece, with some variety.
    return [sorted[Math.random() < 0.75 ? 0 : Math.floor(Math.random() * sorted.length)]];
  }
  return [validTargets[Math.floor(Math.random() * validTargets.length)]];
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
  refreshInstallButton();
  refreshUpdateBanner();
  if (mode) renderGame();
}

/* ============ board rendering ============ */
const FILES = 'abcdefgh';
function squareName(file, rank){ return FILES[file] + (rank + 1); }
function renderBoard(){
  const board = $('#board'); board.innerHTML = '';
  const pos = chess.board(); // [rank8..rank1][file a..h]
  const checkSq = chess.inCheck() ? findKing(chess.turn()) : null;
  const cards = currentGameMode === 'cards' ? currentCards() : null;
  const effectsBySquare = {};
  if (cards) for (const e of cards.effects || []) effectsBySquare[e.square] = e;
  const cardTargets = cards && cards.phase === 'resolving' ? (cards.validTargets || []) : [];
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
      if (cardTargets.includes(name)) sq.classList.add('card-target');
      if (selectedCardTargets.includes(name)) sq.classList.add('card-selected');
      if (effectsBySquare[name]) sq.classList.add(effectsBySquare[name].kind === 'shield' ? 'shielded' : 'frozen');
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
        const effect = effectsBySquare[name];
        if (effect) {
          const badge = document.createElement('span');
          badge.className = 'effect-badge ' + effect.kind;
          badge.textContent = effect.kind === 'shield' ? '🛡️' : '❄️';
          badge.title = t(effect.kind === 'shield' ? 'shieldBadge' : 'freezeBadge');
          badge.setAttribute('aria-label', badge.title);
          sq.appendChild(badge);
        }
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

/* ============ dice + luck cards (local mirror of the server rules) ============ */
const START_FEN = new Chess().fen();
const otherColor = (c) => (c === 'w' ? 'b' : 'w');
const CARD_TYPES = ['extra', 'shield', 'freeze', 'swap', 'revive'];
const CARD_ICONS = { extra:'➕', shield:'🛡️', freeze:'❄️', swap:'🔀', revive:'♟️' };
function freshDiceState(){ return { phase:'awaiting_roll', turnColor:'w', value:null, remaining:0, rollId:0 }; }
function freshCardsState(){
  return { phase:'awaiting_draw', turnColor:'w', card:null, originalCard:null, converted:false,
    remaining:0, drawId:0, target:null, targets:null, effects:[], lastEvent:null,
    validTargets:[], validPairs:[] };
}
function freshCaptured(){ return { w:{p:0,n:0,b:0,r:0,q:0}, b:{p:0,n:0,b:0,r:0,q:0} }; }
function positionKeyOf(fen, effects){
  const base = fen.split(' ').slice(0, 4).join(' ');
  if (!effects || !effects.length) return base;
  return base + '|' + effects.map((e) => `${e.kind}:${e.color}:${e.square}`).sort().join(',');
}
function flipFenTurn(fen, clearEnPassant, fullmoveDelta){
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  if (clearEnPassant) parts[3] = '-';
  if (fullmoveDelta) parts[5] = String(Math.max(1, Number(parts[5] || 1) + fullmoveDelta));
  return parts.join(' ');
}
function currentCards(){
  return mode === 'friend' ? friend?.state?.cards : cardsState;
}
function boardMapOf(fen){
  const map = {};
  fen.split(' ')[0].split('/').forEach((row, ri) => {
    let file = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) file += Number(ch);
      else { map[FILES[file] + (8 - ri)] = { type:ch.toLowerCase(), color:ch === ch.toUpperCase() ? 'w' : 'b' }; file++; }
    }
  });
  return map;
}
function fenFromBoardMap(map, templateFen, changes = {}){
  const parts = templateFen.split(' ');
  const rows = [];
  for (let rank = 8; rank >= 1; rank--) {
    let row = '', empty = 0;
    for (const file of FILES) {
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
function capturedSquareOf(move){
  return move.flags && move.flags.includes('e') ? move.to[0] + move.from[1] : move.to;
}
function constrainedMoves(chessObj, effects = []){
  return chessObj.moves({ verbose:true }).filter((m) => {
    if (effects.some((e) => e.kind === 'freeze' && e.color === m.color && e.square === m.from)) return false;
    if (m.captured) {
      const capSq = capturedSquareOf(m);
      if (effects.some((e) => e.kind === 'shield' && e.color !== m.color && e.square === capSq)) return false;
    }
    return true;
  });
}
function isCheckForFen(fen, color){
  const parts = fen.split(' '); parts[1] = color; parts[3] = '-';
  try { return new Chess(parts.join(' ')).inCheck(); } catch { return false; }
}
function localCardValidTargets(){
  if (!cardsState || !cardsState.card) return { targets:[], pairs:[] };
  const color = cardsState.turnColor, opp = otherColor(color);
  const map = boardMapOf(chess.fen());
  const frozenSq = new Set(cardsState.effects.filter((e) => e.kind === 'freeze').map((e) => e.square));
  const shieldSq = new Set(cardsState.effects.filter((e) => e.kind === 'shield').map((e) => e.square));
  const card = cardsState.card;
  if (card === 'shield') return { targets:Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !shieldSq.has(sq)).sort(), pairs:[] };
  if (card === 'freeze') return { targets:Object.keys(map).filter((sq) => map[sq].color === opp && map[sq].type !== 'k' && !frozenSq.has(sq)).sort(), pairs:[] };
  if (card === 'revive') {
    if (!capturedLocal[opp].p) return { targets:[], pairs:[] };
    const rank = color === 'w' ? '2' : '7', targets = [];
    for (const file of FILES) {
      const sq = file + rank;
      if (map[sq]) continue;
      const fen = fenFromBoardMap({ ...map, [sq]:{ type:'p', color } }, chess.fen(), { enPassant:'-' });
      if (!isCheckForFen(fen, opp)) targets.push(sq);
    }
    return { targets, pairs:[] };
  }
  if (card === 'swap') {
    const own = Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !frozenSq.has(sq)).sort();
    const pairs = [];
    for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) {
      const a = own[i], b = own[j];
      if ((map[a].type === 'p' && (b[1] === '1' || b[1] === '8')) ||
          (map[b].type === 'p' && (a[1] === '1' || a[1] === '8'))) continue;
      const fen = fenFromBoardMap({ ...map, [a]:map[b], [b]:map[a] }, chess.fen(), { enPassant:'-' });
      if (!isCheckForFen(fen, color) && !isCheckForFen(fen, opp)) pairs.push([a, b]);
    }
    return { targets:[...new Set(pairs.flat())].sort(), pairs };
  }
  return { targets:[], pairs:[] };
}
function refreshLocalCardTargets(){
  if (!cardsState) return;
  const valid = cardsState.phase === 'resolving' ? localCardValidTargets() : { targets:[], pairs:[] };
  cardsState.validTargets = valid.targets;
  cardsState.validPairs = valid.pairs;
}
function expireLocalCardEffects(endingTurnSeq){
  if (cardsState) cardsState.effects = cardsState.effects.filter((e) => e.expiresAfterTurnSeq > endingTurnSeq);
}
function finishLocalCardsPass(color){
  expireLocalCardEffects(localTurnSeq);
  localTurnSeq++;
  cardsState.phase = 'awaiting_draw'; cardsState.card = null; cardsState.originalCard = null;
  cardsState.converted = false; cardsState.remaining = 0; cardsState.target = null; cardsState.targets = null;
  cardsState.turnColor = otherColor(color);
  cardsState.lastEvent = { type:'frozenPass', color };
  const parts = chess.fen().split(' ');
  parts[1] = otherColor(color); parts[3] = '-';
  if (color === 'b') parts[5] = String(Number(parts[5] || 1) + 1);
  chess = new Chess(parts.join(' '));
  refreshLocalCardTargets();
}
function evaluateLocalCards(){
  if (currentGameMode !== 'cards' || !cardsState || cardsState.phase !== 'moving' || computerOver) return false;
  const color = cardsState.turnColor;
  if (chess.turn() !== color) return false;
  if (constrainedMoves(chess, cardsState.effects).length > 0) return false;
  if (chess.inCheck()) {
    computerOver = { winner:otherColor(color), reason:'checkmate' };
    cardsState.remaining = 0;
    return true;
  }
  if (chess.moves().length === 0) {
    computerOver = { winner:null, reason:'stalemate' };
    cardsState.remaining = 0;
    return true;
  }
  finishLocalCardsPass(color);
  return true;
}
function drawLocalCard(){
  const originalCard = CARD_TYPES[crypto.getRandomValues(new Uint8Array(1))[0] % CARD_TYPES.length];
  let card = originalCard, converted = false;
  cardsState.card = card; cardsState.originalCard = originalCard;
  cardsState.target = null; cardsState.targets = null;
  if (card !== 'extra' && !localCardValidTargets().targets.length) {
    card = 'extra'; converted = true; cardsState.card = card;
  }
  cardsState.converted = converted;
  cardsState.remaining = card === 'extra' ? 2 : 1;
  cardsState.phase = card === 'extra' ? 'moving' : 'resolving';
  cardsState.drawId++;
  cardsState.lastEvent = { type:'draw', color:cardsState.turnColor, card, originalCard, converted };
  localMoves.push({ kind:'card', color:cardsState.turnColor, from:null, to:null,
    san:`{card ${card}${converted ? ' (converted from ' + originalCard + ')' : ''}}`,
    card, originalCard, converted, targets:null, turnSeq:localTurnSeq, turnEnded:false });
  refreshLocalCardTargets();
  evaluateLocalCards();
  return cardsState;
}
function resolveLocalCard(targets){
  const color = cardsState.turnColor, card = cardsState.card;
  const valid = localCardValidTargets();
  const map = boardMapOf(chess.fen());
  if (card === 'swap') {
    if (!valid.pairs.some(([x, y]) => (x === targets[0] && y === targets[1]) || (x === targets[1] && y === targets[0]))) return null;
    const [a, b] = targets;
    let castling = chess.fen().split(' ')[2];
    const rookRights = { a1:'Q', h1:'K', a8:'q', h8:'k' };
    for (const sq of targets) if (rookRights[sq]) castling = (castling === '-' ? '' : castling).split(rookRights[sq]).join('') || '-';
    chess = new Chess(fenFromBoardMap({ ...map, [a]:map[b], [b]:map[a] }, chess.fen(), {
      castling, enPassant:'-', halfmove:Number(chess.fen().split(' ')[4] || 0) + 1,
    }));
    for (const e of cardsState.effects) {
      if (e.square === a) e.square = b;
      else if (e.square === b) e.square = a;
    }
  } else if (['shield', 'freeze', 'revive'].includes(card)) {
    const target = targets[0];
    if (!valid.targets.includes(target)) return null;
    if (card === 'revive') {
      chess = new Chess(fenFromBoardMap({ ...map, [target]:{ type:'p', color } }, chess.fen(), { enPassant:'-', halfmove:0 }));
      capturedLocal[otherColor(color)].p = Math.max(0, capturedLocal[otherColor(color)].p - 1);
    } else {
      const piece = map[target];
      cardsState.effects.push({ kind:card, color:piece.color, square:target, pieceType:piece.type,
        createdTurnSeq:localTurnSeq, expiresAfterTurnSeq:localTurnSeq + 1 });
      const parts = chess.fen().split(' '); parts[3] = '-';
      parts[4] = String(Number(parts[4] || 0) + 1);
      chess = new Chess(parts.join(' '));
    }
  } else return null;
  cardsState.target = targets[0]; cardsState.targets = targets;
  cardsState.phase = 'moving'; cardsState.remaining = 1;
  cardsState.lastEvent = { type:'resolved', color, card, targets };
  const entry = [...localMoves].reverse().find((m) => m.kind === 'card' && m.turnSeq === localTurnSeq && !m.targets);
  if (entry) { entry.targets = targets; entry.from = targets[0]; entry.to = targets[1] || targets[0]; entry.san = `{card ${card} ${targets.join('-')}}`; }
  const key = positionKeyOf(chess.fen(), cardsState.effects);
  localPositionCounts[key] = (localPositionCounts[key] || 0) + 1;
  if (localPositionCounts[key] >= 3) {
    computerOver = { winner:null, reason:'threefold' };
    cardsState.remaining = 0;
  } else evaluateLocalCards();
  refreshLocalCardTargets();
  return targets;
}
function resetLocalGame(gameMode){
  currentGameMode = ['dice', 'cards'].includes(gameMode) ? gameMode : 'classic';
  chess = new Chess();
  localMoves = []; localTurnSeq = 0;
  localPositionCounts = { [positionKeyOf(START_FEN)]: 1 };
  diceState = currentGameMode === 'dice' ? freshDiceState() : null;
  cardsState = currentGameMode === 'cards' ? freshCardsState() : null;
  capturedLocal = freshCaptured();
  diceFaceValue = null; diceAnimating = false; lastAnimatedRollId = 0;
  cardAnimating = false; lastAnimatedDrawId = 0; selectedCardTargets = [];
  undoSnapshots = [];
}
/** Apply one legal sub-move locally (computer mode). Mirrors server rules
 *  for Classic, Dice and Luck Cards (shield/freeze constraints included). */
function applyLocalSubmove(from, to, promotion){
  const color = chess.turn();
  const effects = currentGameMode === 'cards' && cardsState ? cardsState.effects : [];
  const wanted = constrainedMoves(chess, effects).find((m) => m.from === from && m.to === to &&
    (m.promotion || undefined) === (promotion || undefined));
  if (!wanted) return null;
  let move;
  try { move = chess.move({ from, to, promotion }); } catch { return null; }
  if (!move) return null;
  const isDice = currentGameMode === 'dice';
  const isCards = currentGameMode === 'cards';
  const isSequence = isDice || isCards;
  const diceValue = isDice && diceState ? diceState.value : null;
  let remainingAfter = isDice && diceState ? Math.max(0, diceState.remaining - 1)
    : isCards && cardsState ? Math.max(0, cardsState.remaining - 1) : 0;
  let turnEnded = true;
  let result = null;
  const opp = otherColor(color);
  const oppInCheck = chess.inCheck();
  const oppLegal = constrainedMoves(chess, effects).length;
  if (move.captured) capturedLocal[color][move.captured] = (capturedLocal[color][move.captured] || 0) + 1;
  if (isCards) {
    const capSq = capturedSquareOf(move);
    if (move.captured) cardsState.effects = cardsState.effects.filter((e) => e.square !== capSq);
    const rookMoves = { g1:['h1','f1'], c1:['a1','d1'], g8:['h8','f8'], c8:['a8','d8'] };
    for (const e of cardsState.effects) {
      if (e.square === move.from) { e.square = move.to; e.pieceType = move.promotion || move.piece; }
      else if (move.flags.includes('k') || move.flags.includes('q')) {
        const rm = rookMoves[move.to];
        if (rm && e.square === rm[0]) e.square = rm[1];
      }
    }
  }
  if (!isCards && oppInCheck && oppLegal === 0) result = { winner:color, reason:'checkmate' };
  else if (chess.isInsufficientMaterial()) result = { winner:null, reason:'insufficient' };
  else if (Number(chess.fen().split(' ')[4] || 0) >= 100) result = { winner:null, reason:'fifty' };

  if (!result && isSequence && !oppInCheck && remainingAfter > 0) {
    const continuedFen = flipFenTurn(chess.fen(), true, color === 'b' ? -1 : 0);
    const continued = new Chess(continuedFen);
    if (constrainedMoves(continued, isCards ? cardsState.effects : []).length > 0) {
      turnEnded = false;
      chess = continued;
      if (isDice) { diceState.phase = 'moving'; diceState.remaining = remainingAfter; diceState.turnColor = color; }
      else { cardsState.phase = 'moving'; cardsState.remaining = remainingAfter; cardsState.turnColor = color; }
    } else remainingAfter = 0;
  } else remainingAfter = 0;

  const key = positionKeyOf(chess.fen(), isCards ? cardsState.effects : null);
  localPositionCounts[key] = (localPositionCounts[key] || 0) + 1;
  if (!result && localPositionCounts[key] >= 3) result = { winner:null, reason:'threefold' };
  if (!result && !isCards && turnEnded && !oppInCheck && oppLegal === 0) result = { winner:null, reason:'stalemate' };

  localMoves.push({ kind:'move', color, from:move.from, to:move.to, san:move.san,
    promotion:move.promotion || null, captured:move.captured || null,
    diceValue, card:isCards ? cardsState.card : null, turnSeq:localTurnSeq, turnEnded });
  if (result) {
    computerOver = result;
    if (isDice && diceState) { diceState.remaining = 0; diceState.phase = 'awaiting_roll'; diceState.turnColor = opp; }
    if (isCards && cardsState) { cardsState.remaining = 0; cardsState.turnColor = opp; }
  } else if (turnEnded) {
    const endingTurnSeq = localTurnSeq;
    localTurnSeq++;
    if (isDice && diceState) {
      diceState.phase = 'awaiting_roll'; diceState.value = null; diceState.remaining = 0; diceState.turnColor = opp;
      diceFaceValue = null;
    }
    if (isCards && cardsState) {
      expireLocalCardEffects(endingTurnSeq);
      cardsState.phase = 'awaiting_draw'; cardsState.card = null; cardsState.originalCard = null;
      cardsState.converted = false; cardsState.remaining = 0; cardsState.target = null; cardsState.targets = null;
      cardsState.turnColor = opp;
      refreshLocalCardTargets();
    }
  }
  return move;
}
function localPgn(){
  const out = []; let moveNo = 1; let lastTurnSeq = -1;
  for (let i = 0; i < localMoves.length; i++) {
    const m = localMoves[i];
    if (m.kind === 'card') {
      if (m.color === 'w') out.push(moveNo + '.');
      else if (!out.length || /\.$/.test(out[out.length - 1])) out.push(moveNo + '...');
      out.push(m.san);
      continue;
    }
    const prev = localMoves[i - 1];
    if (m.color === 'w' && !(prev && prev.kind === 'card' && prev.turnSeq === m.turnSeq)) out.push(moveNo + '.');
    else if (m.color === 'b' && (!out.length || /\.$/.test(out[out.length - 1]))) out.push(moveNo + '...');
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
  if (inGame) badge.textContent = t(currentGameMode === 'dice' ? 'modeBadgeDice' : currentGameMode === 'cards' ? 'modeBadgeCards' : 'modeBadgeClassic');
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
function cardName(card){ return card ? t('card_' + card) : ''; }
function animateCard(done){
  cardAnimating = true;
  renderCardPanel();
  const face = $('#cardFace');
  if (face) {
    face.classList.remove('flipping');
    void face.offsetWidth;
    face.classList.add('flipping');
  }
  setTimeout(() => {
    cardAnimating = false;
    beep(660, .08, 'triangle');
    renderGame();
    if (done) done();
  }, settings.animations ? 850 : 60);
}
function renderCardPanel(){
  const panel = $('#cardPanel');
  if (!panel) return;
  const inGame = !!mode;
  if (!inGame || currentGameMode !== 'cards') { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  const c = currentCards();
  const active = mode === 'friend' ? friend?.state?.status === 'active' : !computerOver;
  const waiting = mode === 'friend' && friend?.state?.status === 'waiting';
  const turnColor = c ? c.turnColor : 'w';
  const aiTurn = mode === 'friend' && friend?.state?.seats[turnColor]?.aiActive;
  const myDrawTurn = active && c && c.phase === 'awaiting_draw' && turnColor === myColor &&
    !(mode === 'computer' && engineThinking) && !aiTurn;
  const btn = $('#cardBtn');
  btn.disabled = !myDrawTurn || cardAnimating;
  btn.classList.toggle('ready', !!myDrawTurn && !cardAnimating);
  btn.classList.toggle('flipping-wrap', cardAnimating);
  btn.setAttribute('aria-label', t('drawCard'));
  const face = $('#cardFace');
  if (cardAnimating || !c || !c.card) {
    face.innerHTML = '<span class="card-back">♞</span>';
    face.className = 'card-face back';
  } else {
    face.innerHTML = `<span class="card-icon">${CARD_ICONS[c.card] || '🃏'}</span><span class="card-name">${escapeHtml(cardName(c.card))}</span>`;
    face.className = 'card-face revealed ' + c.card;
  }
  $('#cardTitle').textContent = '🃏 ' + t('cardsTitle');
  let status;
  if (waiting) status = t('cardsWaiting');
  else if (cardAnimating) status = t('drawingCard');
  else if (!active) status = c && c.card ? cardName(c.card) : '';
  else if (c && c.phase === 'awaiting_draw') status = turnColor === myColor ? t('yourDraw') : t('oppDraw');
  else if (c && c.phase === 'resolving') {
    if (turnColor !== myColor || aiTurn) status = t('oppChoosingCard');
    else if (c.card === 'shield') status = t('chooseShield');
    else if (c.card === 'freeze') status = t('chooseFreeze');
    else if (c.card === 'revive') status = t('chooseRevive');
    else if (c.card === 'swap') status = selectedCardTargets.length ? t('chooseSwapSecond') : t('chooseSwapFirst');
    else status = cardName(c.card);
    if (c.converted) status = t('cardConverted').replace('{from}', cardName(c.originalCard));
  } else if (c) {
    status = (turnColor === myColor ? t('cardMovesLeftYou') : t('cardMovesLeftOpp')).replace('{n}', c.remaining);
    if (c.converted) status += ' · ' + t('cardConverted').replace('{from}', cardName(c.originalCard));
  } else status = '';
  $('#cardStatus').textContent = status;
  const cancel = $('#cardCancelBtn');
  cancel.classList.toggle('hidden', !(selectedCardTargets.length && c && c.phase === 'resolving' && turnColor === myColor && !aiTurn));
}
function announceCard(c, color){
  if (!c || !c.card) return;
  let msg = (color === myColor ? t('cardDrawnYou') : t('cardDrawnOpp')).replace('{card}', cardName(c.card));
  if (c.converted) msg += ' · ' + t('cardConverted').replace('{from}', cardName(c.originalCard));
  toast(msg);
}
function onCardClick(){
  if (cardAnimating || currentGameMode !== 'cards') return;
  if (mode === 'friend') {
    const s = friend?.state;
    if (!s || s.status !== 'active' || !s.cards || s.cards.phase !== 'awaiting_draw' || s.cards.turnColor !== myColor) return;
    if (s.seats[myColor]?.aiActive) return;
    friendEmit('drawCard', {});
  } else if (mode === 'computer') {
    if (computerOver || engineThinking || !cardsState || cardsState.phase !== 'awaiting_draw' || cardsState.turnColor !== myColor) return;
    pushUndoSnapshot();
    drawLocalCard();
    lastAnimatedDrawId = cardsState.drawId;
    animateCard(() => announceCard(cardsState, myColor));
    renderGame();
    if (!computerOver && cardsState.turnColor !== myColor) setTimeout(engineMove, 350);
  }
}
function handleCardTargetClick(name){
  const c = currentCards();
  if (currentGameMode !== 'cards' || !c || c.phase !== 'resolving' || c.turnColor !== myColor) return false;
  if (mode === 'friend' && friend?.state?.seats[myColor]?.aiActive) return false;
  if (mode === 'computer' && engineThinking) return false;
  if (!(c.validTargets || []).includes(name)) return true; // swallow clicks while choosing
  if (c.card === 'swap') {
    if (selectedCardTargets.includes(name)) {
      selectedCardTargets = [];
      renderGame();
      return true;
    }
    if (selectedCardTargets.length === 1) {
      const pair = [selectedCardTargets[0], name];
      const validPair = (c.validPairs || []).some(([x, y]) =>
        (x === pair[0] && y === pair[1]) || (x === pair[1] && y === pair[0]));
      if (!validPair) { toast(t('err_INVALID_CARD_TARGET')); return true; }
      selectedCardTargets = [];
      submitCardTargets(pair);
      return true;
    }
    selectedCardTargets = [name];
    renderGame();
    return true;
  }
  submitCardTargets([name]);
  return true;
}
function submitCardTargets(targets){
  selectedCardTargets = [];
  clearSelection();
  if (mode === 'friend') {
    friendEmit('applyCard', { targets, target:targets[0], target2:targets[1] });
  } else if (mode === 'computer') {
    const ok = resolveLocalCard(targets);
    if (!ok) { toast(t('err_INVALID_CARD_TARGET')); renderGame(); return; }
    sndMove();
    renderGame();
    if (!computerOver && cardsState.turnColor !== myColor) setTimeout(engineMove, 350);
  }
}
function pushUndoSnapshot(){
  undoSnapshots.push(JSON.stringify({
    fen: chess.fen(), localMoves, localTurnSeq, localPositionCounts,
    diceState, cardsState, capturedLocal, computerOver, lastMove,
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
    if (currentGameMode === 'cards') {
      const c = currentCards();
      if (!c) return '';
      if (c.phase === 'awaiting_draw') return ' · 🃏 ' + (c.turnColor === myColor ? t('yourDraw') : t('oppDraw'));
      if (c.phase === 'resolving') return ' · 🃏 ' + cardName(c.card);
      return ' · 🃏 ' + cardName(c.card) + ' — ' +
        (c.turnColor === myColor ? t('cardMovesLeftYou') : t('cardMovesLeftOpp')).replace('{n}', c.remaining);
    }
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
    const turnColor = s.dice ? s.dice.turnColor : s.cards ? s.cards.turnColor : s.turn;
    const turnSeat = s.seats[turnColor];
    const main = (turnSeat && turnSeat.aiActive
      ? t('aiThinking')
      : turnColor === myColor ? t('yourTurn') : t('oppTurn')) + (s.inCheck ? ' · ' + t('check') : '') + diceSuffix();
    return [main, opp.connected ? t('oppConnected') : t('oppDisconnected')];
  }
  if (computerOver) return [resultText(), ''];
  const turnColor = diceState ? diceState.turnColor : cardsState ? cardsState.turnColor : chess.turn();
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
  if (currentGameMode === 'dice' || currentGameMode === 'cards') {
    let group = null;
    const flush = () => {
      if (!group) return;
      html += `<li><span class="mv">${group.color === 'w' ? '♔' : '♚'} ${currentGameMode === 'cards' ? '🃏' : '🎲' + (group.diceValue || '?')}</span><span class="mv wide">${group.sans.join(' ')}</span></li>`;
    };
    for (const m of localMoves) {
      if (!group || group.turnSeq !== m.turnSeq) { flush(); group = { turnSeq:m.turnSeq, color:m.color, diceValue:m.diceValue, sans:[] }; }
      group.sans.push(m.kind === 'card' ? (CARD_ICONS[m.card] || '🃏') + ' ' + cardName(m.card) + (m.targets ? ' ' + m.targets.join('-') : '') : m.san);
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
  renderDicePanel(); renderCardPanel();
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
  const turnColor = s.dice ? s.dice.turnColor : s.cards ? s.cards.turnColor : s.turn;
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
  // Luck Cards: the AI draws first (server-side, visible to both), then
  // resolves any target card, then moves. Toggling off stops it at once.
  if (s.gameMode === 'cards' && s.cards && s.cards.phase === 'awaiting_draw') {
    const drawKey = 'draw|' + s.version + '|' + s.cards.drawId;
    if (aiComputingFor === drawKey) return;
    aiComputingFor = drawKey;
    await new Promise((r) => setTimeout(r, 700));
    if (aiComputingFor === drawKey) aiComputingFor = null;
    if (mode === 'friend' && friend?.state?.status === 'active' &&
        friend.state.cards?.phase === 'awaiting_draw' && friend.state.cards.turnColor === myColor &&
        friend.state.seats[myColor].aiActive) {
      friendEmit('drawCard', {});
    }
    return;
  }
  if (s.gameMode === 'cards' && s.cards && s.cards.phase === 'resolving') {
    if (cardAnimating) return;
    const resolveKey = 'resolve|' + s.version + '|' + s.cards.drawId;
    if (aiComputingFor === resolveKey) return;
    aiComputingFor = resolveKey;
    await new Promise((r) => setTimeout(r, 650));
    if (aiComputingFor === resolveKey) aiComputingFor = null;
    if (mode === 'friend' && friend?.state?.status === 'active' &&
        friend.state.cards?.phase === 'resolving' && friend.state.cards.turnColor === myColor &&
        friend.state.seats[myColor].aiActive) {
      const targets = chooseCardTargetForAi(friend.state.cards, friend.state.fen);
      if (targets) friendEmit('applyCard', { targets, target:targets[0], target2:targets[1] });
    }
    return;
  }
  if (s.gameMode === 'dice' && (!s.dice || s.dice.phase !== 'moving' || s.dice.remaining <= 0)) return;
  if (s.gameMode === 'cards' && (!s.cards || s.cards.phase !== 'moving' || s.cards.remaining <= 0)) return;
  if (diceAnimating || cardAnimating) return;
  const key = s.fen + '|' + s.version;
  if (aiComputingFor === key) return;
  aiComputingFor = key;
  const gen = aiGeneration;
  const fenAtStart = s.fen;
  await new Promise((r) => setTimeout(r, 650)); // natural pacing
  const stillValid = () => !diceAnimating && !cardAnimating && gen === aiGeneration && mode === 'friend' && friend && friend.state &&
    friend.state.status === 'active' &&
    (friend.state.dice ? friend.state.dice.turnColor : friend.state.cards ? friend.state.cards.turnColor : friend.state.turn) === myColor &&
    friend.state.fen === fenAtStart && friend.state.seats[myColor].aiActive &&
    (friend.state.gameMode !== 'dice' || (friend.state.dice.phase === 'moving' && friend.state.dice.remaining > 0)) &&
    (friend.state.gameMode !== 'cards' || (friend.state.cards.phase === 'moving' && friend.state.cards.remaining > 0));
  if (!stillValid()) { if (aiComputingFor === key) aiComputingFor = null; return; }
  const cfg = LEVELS[seat.aiLevel] || LEVELS.intermediate;
  const uci = await chooseEngineMove(fenAtStart, cfg,
    friend.state.gameMode === 'cards' ? friend.state.cards.effects : []);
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
    btn(t('hint'), analyse, '', engineThinking || diceAnimating || cardAnimating);
    btn(t('undo'), undoComputer, '', engineThinking || diceAnimating || cardAnimating || undoSnapshots.length === 0);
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
  if (diceAnimating || cardAnimating) return false;
  if (mode === 'computer') {
    if (computerOver || engineThinking) return false;
    if (currentGameMode === 'dice') {
      return !!diceState && diceState.phase === 'moving' && diceState.remaining > 0 && diceState.turnColor === myColor;
    }
    if (currentGameMode === 'cards') {
      return !!cardsState && cardsState.phase === 'moving' && cardsState.remaining > 0 && cardsState.turnColor === myColor;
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
    if (s.gameMode === 'cards') {
      return !!s.cards && s.cards.phase === 'moving' && s.cards.remaining > 0 && s.cards.turnColor === myColor;
    }
    return s.turn === myColor;
  }
  return false;
}
function selectSquare(name){
  selected = name;
  legalTargets = constrainedMoves(chess, currentGameMode === 'cards' ? (currentCards()?.effects || []) : []).filter((m) => m.from === name);
  renderBoard();
}
function clearSelection(){ selected = null; legalTargets = []; }
let pendingPromo = null;
function tryMove(from, to){
  const candidates = constrainedMoves(chess, currentGameMode === 'cards' ? (currentCards()?.effects || []) : []).filter((m) => m.from === from && m.to === to);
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
    const turnColor = diceState ? diceState.turnColor : cardsState ? cardsState.turnColor : chess.turn();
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
  const name = squareFromEvent(e);
  if (!name) return;
  if (handleCardTargetClick(name)) return;
  if (!myTurn()) return;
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
  const turnColor = diceState ? diceState.turnColor : cardsState ? cardsState.turnColor : chess.turn();
  if (turnColor === myColor) return;
  const gen = computerGeneration;
  engineThinking = true; renderGame();
  const alive = () => gen === computerGeneration && mode === 'computer' && !computerOver;
  const computerTurn = () => {
    const tc = diceState ? diceState.turnColor : cardsState ? cardsState.turnColor : chess.turn();
    return tc !== myColor;
  };
  let guard = 0;
  while (alive() && computerTurn() && guard++ < 12) {
    // Dice: computer rolls first (animated, visible), then plays N moves.
    if (currentGameMode === 'dice' && diceState.phase === 'awaiting_roll') {
      await new Promise((r) => setTimeout(r, 550));
      if (!alive()) break;
      const value = 1 + (crypto.getRandomValues(new Uint8Array(1))[0] % 6);
      await new Promise((resolve) => animateDice(value, resolve));
      if (!alive()) break;
      diceState.value = value; diceState.remaining = value; diceState.phase = 'moving'; diceState.rollId++;
      toast(t('diceRolledOpp').replace('{n}', value));
      renderGame();
      continue;
    }
    // Luck Cards: computer draws (animated, visible), resolves, then moves.
    if (currentGameMode === 'cards' && cardsState.phase === 'awaiting_draw') {
      await new Promise((r) => setTimeout(r, 550));
      if (!alive()) break;
      drawLocalCard();
      lastAnimatedDrawId = cardsState.drawId;
      await new Promise((resolve) => animateCard(resolve));
      if (!alive()) break;
      announceCard(cardsState, cardsState.turnColor === myColor ? otherColor(myColor) : cardsState.turnColor);
      if (cardsState.lastEvent?.type === 'frozenPass') {
        toast(t('frozenPassOpp'));
      }
      renderGame();
      continue;
    }
    if (currentGameMode === 'cards' && cardsState.phase === 'resolving') {
      await new Promise((r) => setTimeout(r, 650));
      if (!alive()) break;
      refreshLocalCardTargets();
      const targets = chooseCardTargetForAi(cardsState, chess.fen());
      if (!targets || !resolveLocalCard(targets)) break;
      sndMove();
      renderGame();
      continue;
    }
    if (currentGameMode === 'dice' && (!diceState || diceState.phase !== 'moving' || diceState.remaining <= 0)) break;
    if (currentGameMode === 'cards' && (!cardsState || cardsState.phase !== 'moving' || cardsState.remaining <= 0)) break;
    const fenAtStart = chess.fen();
    const uci = await chooseEngineMove(fenAtStart, LEVELS[level],
      currentGameMode === 'cards' ? cardsState.effects : []);
    if (!alive() || chess.fen() !== fenAtStart || !uci || uci === '(none)') break;
    const move = applyLocalSubmove(uci.slice(0,2), uci.slice(2,4), uci[4] || undefined);
    if (!move) break;
    afterLocalMove(move);
    if (computerOver) sndEnd();
    renderGame();
    if (currentGameMode === 'classic') break;
    await new Promise((r) => setTimeout(r, 520)); // pacing between sub-moves
  }
  engineThinking = false;
  if (gen === computerGeneration && mode === 'computer') renderGame();
}
function undoComputer(){
  if (engineThinking || diceAnimating || cardAnimating || !undoSnapshots.length) return;
  computerGeneration++;
  const snap = JSON.parse(undoSnapshots.pop());
  chess = new Chess(snap.fen);
  localMoves = snap.localMoves; localTurnSeq = snap.localTurnSeq;
  localPositionCounts = snap.localPositionCounts;
  diceState = snap.diceState; cardsState = snap.cardsState || null;
  capturedLocal = snap.capturedLocal || freshCaptured();
  computerOver = snap.computerOver; lastMove = snap.lastMove;
  selectedCardTargets = [];
  diceFaceValue = diceState && diceState.value ? diceState.value : null;
  clearSelection(); hintSquares = null;
  renderGame();
}
async function analyse(){
  const box = $('#analysisBox');
  box.classList.remove('hidden'); box.textContent = t('analysing');
  const fen = chess.fen();
  const effects = currentGameMode === 'cards' ? (currentCards()?.effects || []) : [];
  if (!constrainedMoves(new Chess(fen), effects).length) { box.classList.add('hidden'); return; }
  const { best: engineBest, info } = await engine.bestMove(fen, { skill:20, depth:15, movetime:1200 });
  const legalUci = new Set(constrainedMoves(new Chess(fen), effects).map((m) => m.from + m.to + (m.promotion || '')));
  const best = legalUci.has(engineBest) ? engineBest
    : await chooseEngineMove(fen, { skill:20, depth:15, movetime:1200 }, effects);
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
  socket.on('cardDraw', (ev) => {
    if (mode !== 'friend' || !friend || ev.code !== friend.code) return;
    if (ev.drawId > lastAnimatedDrawId) {
      lastAnimatedDrawId = ev.drawId;
      animateCard(() => {
        if (ev.card) {
          let msg = (ev.color === myColor ? t('cardDrawnYou') : t('cardDrawnOpp'))
            .replace('{card}', cardName(ev.card));
          if (ev.converted) msg += ' · ' + t('cardConverted').replace('{from}', cardName(ev.originalCard));
          toast(msg);
        } else {
          toast(ev.color === myColor ? t('frozenPassYou') : t('frozenPassOpp'));
        }
      });
    }
  });
  socket.on('cardResolved', (ev) => {
    if (mode !== 'friend' || !friend || ev.code !== friend.code) return;
    sndMove();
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
      if (state.gameMode === 'cards' && state.cards && state.cards.drawId > lastAnimatedDrawId &&
          state.cards.card) {
        lastAnimatedDrawId = state.cards.drawId;
        renderGame();
        animateCard(() => announceCard(state.cards, state.cards.turnColor));
        return;
      }
      renderGame();
    }
  });
  return socket;
}
function syncChessFromState(state){
  checkServerVersion(state.appVersion);
  currentGameMode = ['dice', 'cards'].includes(state.gameMode) ? state.gameMode : 'classic';
  diceState = state.dice ? { ...state.dice } : null;
  cardsState = state.cards ? { ...state.cards, effects:(state.cards.effects || []).map((e) => ({ ...e })) } : null;
  if (state.captured) capturedLocal = JSON.parse(JSON.stringify(state.captured));
  if (!cardsState || cardsState.phase !== 'resolving' || cardsState.turnColor !== myColor) selectedCardTargets = [];
  chess = new Chess(state.fen);
  localMoves = state.moves.map((m) => ({ ...m }));
  if (state.dice && state.dice.rollId > lastAnimatedRollId && state.dice.phase !== 'moving') {
    lastAnimatedRollId = state.dice.rollId;
  }
  if (!diceAnimating) diceFaceValue = state.dice && state.dice.value ? state.dice.value : null;
  if (state.cards && state.cards.drawId > lastAnimatedDrawId && state.cards.phase === 'awaiting_draw') {
    lastAnimatedDrawId = state.cards.drawId;
  }
  if (state.moves.length) {
    const m = state.moves[state.moves.length - 1];
    lastMove = { from:m.from, to:m.to };
  } else lastMove = null;
  clearSelection();
}
function applyFriendState(res){
  friend = { code:res.code, token:res.token, state:res.state, receivedAt:Date.now() };
  if (res.state.dice) lastAnimatedRollId = Math.max(lastAnimatedRollId, res.state.dice.rollId || 0);
  if (res.state.cards) lastAnimatedDrawId = Math.max(lastAnimatedDrawId, res.state.cards.drawId || 0);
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
$('#cardBtn').addEventListener('click', onCardClick);
$('#cardCancelBtn').addEventListener('click', () => { selectedCardTargets = []; renderGame(); });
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

/* ============ PWA install + offline ============ */
let deferredInstallPrompt = null;
function isStandaloneApp(){
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}
function refreshInstallButton(){
  const btn = $('#installBtn');
  if (!btn) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  btn.classList.toggle('hidden', isStandaloneApp() || (!deferredInstallPrompt && !ios));
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  refreshInstallButton();
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  refreshInstallButton();
  toast(t('installDone'));
});
$('#installBtn').addEventListener('click', async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    try { await deferredInstallPrompt.userChoice; } catch {}
    deferredInstallPrompt = null;
    refreshInstallButton();
  } else {
    toast(t('installIos'));
  }
});
window.addEventListener('offline', () => toast(t('offlineNotice')));
window.addEventListener('online', () => toast(t('onlineNotice')));
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache:'none' });
      const watchInstalling = (worker) => {
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          // Only an update to an already-controlled page needs action;
          // first install must not reload.
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            handleAppUpdate('service-worker');
          }
        });
      };
      registration.addEventListener('updatefound', () => watchInstalling(registration.installing));
      watchInstalling(registration.installing);
      if (registration.waiting && navigator.serviceWorker.controller) handleAppUpdate('service-worker');
      await registration.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registration.update().catch(() => {});
          checkHealthVersion();
        }
      });
    } catch {}
  });
}
checkHealthVersion();
refreshInstallButton();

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
