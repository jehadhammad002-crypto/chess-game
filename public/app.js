import { Chess } from '/vendor/chess.js';

const APP_VERSION = '1.6.4';
const AI_MOVE_DELAY_MS = 1100; // visible pacing between computer/AI moves

/* ============ i18n: العربية + English only ============ */
const STR = {
  ar: {
    appName:'شطرنج الملوك', appTag:'منصة شطرنج أونلاين', welcome:'مرحباً بك', settings:'الإعدادات',
    rules:'قوانين الشطرنج', howTo:'طريقة اللعب', support:'الدعم',
    heroTitle:'شطرنج الملوك: لعبة الملوك، بتجربة تليق بها',
    seoTitle:'شطرنج الملوك | لعبة شطرنج أونلاين مجانية مع صديق أو ضد الكمبيوتر', seoDescription:'العب شطرنج الملوك مجاناً أونلاين: ضد الكمبيوتر بمحرك Stockfish أو مع صديق برابط دعوة. أوضاع كلاسيكي ونرد وبطاقات حظ وملك التلة وثلاث كشات وشطرنج 960.',
    seoLandingTitle:'شطرنج أونلاين مجاني، ضد الكمبيوتر أو مع صديق', seoLandingText:'شطرنج الملوك لعبة شطرنج عربية مجانية تعمل مباشرة في المتصفح. تحدَّ محرك Stockfish بأربعة مستويات، أو أنشئ غرفة خاصة وادعُ صديقك برابط واحد للعب المباشر، مع حسابات وتصنيف Elo وتيجان ومتجر وغرفة بطولات للمشاهدة والشات.', seoModeClassic:'الكلاسيكي: شطرنج تقليدي كامل القوانين، حركة واحدة في كل دور.', seoModeDice:'النرد: ارمِ النرد والعب عدد الحركات الذي يظهر لك على التوالي.', seoModeCards:'بطاقات الحظ: 13 بطاقة مفاجئة مثل القنبلة وسرقة الدور ودرع الملك وضباب الحرب والبوابات.', seoModeVariants:'ملك التلة وثلاث كشات وشطرنج 960: أوضاع سريعة ومتنوعة تغيّر طريقة الفوز وبداية كل مباراة.',
    heroSub:'العب ضد محرك شطرنج حقيقي، أو أنشئ غرفة خاصة وادعُ صديقك برابط واحد. العب كضيف أو بحساب وتيجان وصدارة.',
    vsComputer:'العب ضد الكمبيوتر', vsComputerSub:'أربعة مستويات قوة حقيقية بمحرك Stockfish',
    vsFriend:'العب مع صديق', vsFriendSub:'غرفة خاصة ورابط دعوة ومزامنة مباشرة',
    back:'→ رجوع', chooseLevel:'اختر مستوى الكمبيوتر',
    beginner:'مبتدئ', intermediate:'متوسط', advanced:'متقدم', expert:'خبير', expertSub:'أقوى إعداد عملي',
    yourColor:'لونك', white:'الأبيض ♔︎', black:'الأسود ♚︎', random:'عشوائي', startGame:'ابدأ المباراة',
    createRoom:'إنشاء غرفة', joinRoom:'الدخول إلى غرفة', timeControl:'الوقت لكل لاعب',
    unlimited:'بدون حد', min:'دقائق', minute:'دقيقة', nicknameOpt:'الاسم المستعار (اختياري)',
    roomCode:'كود الغرفة', joinHint:'أو افتح رابط الدعوة الذي أرسله صديقك مباشرة.',
    joinModeHint:'وضع اللعب يحدده منشئ الغرفة، وستدخل الغرفة بنفس وضعها مباشرة.',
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
    modeBadgeClassic:'♟︎ وضع كلاسيكي', modeBadgeDice:'🎲 وضع النرد',
    diceTitle:'النرد', rollDice:'ارمِ النرد', rolling:'النرد يدور…',
    yourRoll:'دورك: ارمِ النرد', oppRoll:'بانتظار رمية الخصم…',
    diceRolledYou:'ظهر لك {n} — العب {n} من الحركات', diceRolledOpp:'ظهر للخصم {n}',
    movesLeftYou:'بقي لك {n} من الحركات', movesLeftOpp:'بقي للخصم {n} من الحركات',
    diceWaiting:'بانتظار بدء المباراة',
    cardsMode:'بطاقات الحظ', cardsModeSub:'اسحب بطاقة عشوائية في دورك من 13 بطاقة مجنونة: قنبلة، سرقة دور، عاصفة، درع ملك، ضباب حرب، بوابات وأكثر.',
    modeBadgeCards:'🃏 بطاقات الحظ', cardsTitle:'بطاقات الحظ', drawCard:'اسحب بطاقة', drawingCard:'البطاقة تنقلب…',
    yourDraw:'دورك: اسحب بطاقة', oppDraw:'بانتظار سحب الخصم لبطاقة…', cardsWaiting:'بانتظار بدء المباراة',
    card_extra:'حركة إضافية', card_shield:'درع', card_freeze:'تجميد', card_swap:'تبديل', card_revive:'إحياء جندي',
    card_bomb:'قنبلة', card_steal:'سرقة دور', card_promote:'ترقية فورية', card_storm:'عاصفة',
    card_kingShield:'درع الملك', card_swapOpp:'تبديل مع الخصم', card_fog:'ضباب الحرب', card_portals:'البوابات',
    cardDesc_extra:'العب حركتين في هذا الدور. الكش في الحركة الأولى ينهي الدور فوراً.',
    cardDesc_shield:'اختر قطعة من قطعك غير الملك لحمايتها؛ لا يمكن أخذها في دور الخصم التالي.',
    cardDesc_freeze:'اختر قطعة من قطع الخصم غير الملك؛ لا يمكنها التحرك في دوره التالي.',
    cardDesc_swap:'اختر قطعتين من قطعك غير الملك لتبديل مكانيهما، دون وضع أي ملك في كش.',
    cardDesc_revive:'اختر مربعاً فارغاً في صف بداية جنودك لإحياء جندي أُخذ منك.',
    cardDesc_bomb:'اختر قطعة من قطع الخصم غير الملك والوزير لتنفجر وتختفي.',
    cardDesc_steal:'خصمك يخسر دوره التالي وتلعب مرة ثانية. إذا عملت كش، يتأجل تخطي دوره لما بعد رده على الكش.',
    cardDesc_promote:'اختر جندياً من جنودك ليتحول إلى وزير في مكانه فوراً.',
    cardDesc_storm:'كل القطع ما عدا الملوك تتحرك مربعاً عشوائياً. لا أخذ، ولا ملك يبقى في كش.',
    cardDesc_kingShield:'درع محفوظ مع ملكك. عند الكش مات ينكسر الدرع ويهرب الملك لمربع آمن تختاره.',
    cardDesc_swapOpp:'اختر قطعة من قطعك ثم قطعة خصم من نفس النوع لتبديل مكانيهما، دون وضع أي ملك في كش.',
    cardDesc_fog:'في دور الخصم التالي لا يرى إلا المربعات القريبة من قطعه. باقي الرقعة ضباب عنده.',
    cardDesc_portals:'تظهر بوابتان على مربعين فارغين. القطعة التي تقف على بوابة تنتقل للثانية إذا كانت فارغة وآمنة.',
    cardConverted:'لم تكن بطاقة {from} قابلة للتنفيذ، فتحولت إلى حركة إضافية.',
    cardDrawnYou:'سحبت بطاقة: {card}', cardDrawnOpp:'سحب الخصم بطاقة: {card}',
    chooseShield:'اختر قطعة لحمايتها', chooseFreeze:'اختر قطعة لتجميدها',
    chooseSwapFirst:'اختر القطعة الأولى للتبديل', chooseSwapSecond:'اختر القطعة الثانية للتبديل',
    chooseRevive:'اختر مربعاً لإحياء الجندي', oppChoosingCard:'الخصم يختار هدف البطاقة…',
    chooseBomb:'اختر قطعة الخصم لتفجيرها', choosePromote:'اختر جندياً لترقيته لوزير',
    chooseSwapOppFirst:'اختر قطعتك أولاً', chooseSwapOppSecond:'اختر قطعة الخصم من نفس النوع',
    chooseKingEscape:'اختر مربعاً آمناً يهرب إليه الملك',
    lastChanceTitle:'ورقة الفرصة الأخيرة', lastChanceDrawYou:'كش مات! اسحب ورقة الفرصة الأخيرة',
    lastChanceDrawOpp:'كش مات على الخصم! بانتظار سحب ورقة الفرصة الأخيرة…',
    lastChanceResolvingYou:'اختر هدف بطاقة الإنقاذ', lastChanceResolvingOpp:'الخصم يحاول النجاة بورقة الفرصة الأخيرة…',
    kingEscapeYou:'انكسر درع الملك! اختر مربع الهرب', kingEscapeOpp:'انكسر درع ملك الخصم وهو يختار مربع الهرب…',
    rescuedYou:'نجوت! أكمل دورك واسحب بطاقة عادية', rescuedOpp:'نجا الخصم بورقة الفرصة الأخيرة!',
    lastChanceFailedYou:'ورقة الفرصة الأخيرة لم تنقذك', lastChanceFailedOpp:'ورقة الفرصة الأخيرة لم تنقذ الخصم',
    kingShieldStoredYou:'درع الملك محفوظ مع ملكك 🛡️', kingShieldStoredOpp:'الخصم خزّن درع ملك 🛡️',
    kingShieldBadge:'درع ملك محفوظ',
    stealYou:'سرقت دور الخصم 🧲 ستلعب مرة ثانية', stealOpp:'الخصم سرق دورك 🧲',
    stealSkipYou:'تخطينا دور الخصم، العب مرة ثانية', stealSkipOpp:'تم تخطي دورك بسرقة الدور',
    stormNotice:'العاصفة حرّكت {n} قطعة 🌀', stormNoop:'العاصفة لم تجد ترتيباً آمناً فلم يتحرك شيء',
    fogYou:'ضباب الحرب على الخصم في دوره التالي 🌫️', fogOpp:'ضباب الحرب عليك! ترى فقط قرب قطعك 🌫️',
    portalsNotice:'ظهرت بوابتان على {a} و{b} 🌀', portalTeleport:'انتقلت قطعة عبر البوابة من {from} إلى {to} 🌀',
    portalBlocked:'البوابة لم تنقل القطعة لأن الجهة الثانية مشغولة أو غير آمنة',
    cardMovesLeftYou:'بقي لك {n} من الحركات', cardMovesLeftOpp:'بقي للخصم {n} من الحركات',
    shieldBadge:'محمية بالدرع', freezeBadge:'مجمدة', cancelSelection:'إلغاء الاختيار',
    frozenPassYou:'قطعك المتاحة مجمدة، فانتقل الدور للخصم.', frozenPassOpp:'قطع الخصم المتاحة مجمدة، فانتقل الدور إليك.',
    err_CARD_NOT_DRAWN:'اسحب بطاقة أولاً قبل أن تتحرك.', err_CARD_NOT_RESOLVED:'اختر هدف البطاقة أولاً.',
    err_CARD_ALREADY_DRAWN:'لقد سحبت بطاقة في هذا الدور.', err_NOT_CARDS_MODE:'هذه الغرفة ليست بوضع بطاقات الحظ.',
    err_CARD_NOT_RESOLVING:'لا توجد بطاقة بانتظار اختيار هدف.', err_INVALID_CARD_TARGET:'هدف غير صالح لهذه البطاقة.',
    err_CHAT_EMPTY:'اكتب رسالة أولاً.', err_CHAT_TOO_LONG:'الرسالة طويلة، الحد 200 حرف.',
    chatTitle:'الشات', chatPlaceholder:'اكتب رسالة لصديقك…', chatSend:'إرسال',
    chatEmpty:'لا رسائل بعد. قل مرحباً 👋',
    quickPhrases:['حركة حلوة!','يا ساتر 😱','يلا دورك','GG','😂','🔥'], 
    kothMode:'ملك التلة', kothModeSub:'أوصل ملكك للمربعات الأربعة في نص الرقعة وافوز فوراً.',
    threecheckMode:'ثلاث كشات', threecheckModeSub:'اعمل كش على خصمك 3 مرات وافوز فوراً.',
    chess960Mode:'شطرنج 960', chess960ModeSub:'ترتيب قطع عشوائي كل مباراة، والتبييت بقواعده الخاصة.',
    modeBadgeKoth:'👑 ملك التلة', modeBadgeThreecheck:'⚔️ ثلاث كشات', modeBadgeChess960:'🎲 شطرنج 960',
    reason_koth:'بوصول الملك لنص الرقعة 👑', reason_threecheck:'بثلاث كشات ⚔️',
    checksCount:'الكشات: أنت {you}/3 · الخصم {opp}/3',
    account:'الحساب', login:'تسجيل الدخول', register:'إنشاء حساب', logout:'تسجيل الخروج',
    username:'الاسم', password:'الرمز السري', usernameHint:'الاسم لازم يكون ثلاثة أسماء، مثل: جاد موسى أحمد',
    passwordHint:'أي رمز بسيط ينفع، واكتبه نفس الشي من أي جهاز لتدخل حسابك.',
    chooseAvatar:'اختر صورتك', guestPlay:'العب كضيف بدون حساب',
    err_USERNAME_NOT_THREE_NAMES:'الاسم لازم يكون ثلاثة أسماء، مثل: جاد موسى أحمد (كل اسم حرفان على الأقل).',
    err_USERNAME_TAKEN:'هذا الاسم مأخوذ، جرّب ثلاثة أسماء ثانية.',
    err_BAD_CREDENTIALS:'الاسم أو الرمز السري غلط.',
    err_PASSWORD_INVALID:'اكتب رمزاً سرياً (أي شي بسيط).',
    changePassword:'غيّر الرمز السري', currentPassword:'الرمز الحالي', newPassword:'الرمز الجديد (8 أحرف أو أرقام على الأقل)', passwordChanged:'تم تغيير رمزك السري ✓', err_PASSWORD_TOO_SHORT:'الرمز الجديد لازم يكون 8 أحرف أو أرقام على الأقل.',
    welcomeBack:'أهلاً {name} 👋', accountCreated:'تم إنشاء حسابك 🎉',
    leaderboard:'جدول الصدارة', profile:'ملفي', rating:'تصنيف Elo', wins:'فوز', losses:'خسارة', draws:'تعادل',
    gamesPlayed:'مباريات', streak:'سلسلة', matchHistory:'آخر المباريات', noHistory:'لا مباريات مصنفة بعد.',
    noPlayers:'لا لاعبين بعد. كن أول واحد!', leaderboardSub:'تصنيف Elo يتغير بمباريات الأصدقاء المصنفة فقط، ومالك اللعبة خارج الترتيب.',
    ratedGame:'مباراة مصنفة 🏆 تصنيف Elo على المحك', unratedGame:'مباراة غير مصنفة (ضيف أو ذكاء مفعّل)',
    ratingChangeYou:'تصنيف Elo {delta} وصار {rating}', vsWord:'ضد',
    themeRoyal:'بنفسجي ملكي', themeDesert:'صحراوي', themeOcean:'محيطي',
    pieceSet:'شكل القطع', pieceClassic:'كلاسيكي', pieceRoyal:'ذهبي ملكي', pieceNeon:'نيون', pieceMinimal:'بسيط',
    versionLabel:'الإصدار',
    store:'المتجر الفخم', points:'تيجاني', ownerBadge:'👑 مالك اللعبة', buy:'شراء', equip:'لبّس', equipped:'ملبوس ✓', owned:'عندك', unequip:'اخلع',
    insufficient:'تيجانك ما بتكفي. العب وافوز لتجمع أكثر!', loginForStore:'سجّل دخولك أولاً لتجمع التيجان وتشتري من المتجر.',
    cat_p:'الجنود ♟', cat_n:'الحصان ♞', cat_b:'الفيل ♝', cat_r:'الرخ ♜', cat_q:'الوزير ♛', cat_k:'الملك ♚', cat_decor:'زينة الرقعة',
    ability_sideways:'مهارة: الجندي يتحرك مربعاً لليمين أو الشمال', ability_jumper:'مهارة: الجندي ينط فوق قطعة بوجهه',
    ability_backward:'مهارة: الجندي يأسر قطرياً للخلف', ability_cloak:'مهارة مرة بالمباراة: الملك يتحرك مربعين',
    ability_kingShieldOutfit:'مهارة مرة بالمباراة: الملك ينجو من كش مات ويهرب', ability_kingSwap:'مهارة مرة بالمباراة: الملك يبدل مكانه مع قطعة منه',
    pointsEarned:'كسبت +{n} تيجان ({detail})', pointsFriend:'صديق', pointsMode:'النمط', pointsDraw:'تعادل', pointsLoss:'مشاركة',
    pointsBadge:'+{n} تيجان', friendWinPoints:'الفوز على صديق +60 تاجاً، وتُضاف تيجان النمط المكتوبة على كل بطاقة.',
    pointsFormulaHint:'تيجان الفوز = تيجان الخصم + تيجان النمط المكتوبة على البطاقات.',
    pointsHowTitle:'كيف تكسب التيجان؟', pointsWinFormula:'تيجان الفوز = تيجان الخصم + تيجان النمط',
    pointsOpponentCol:'الخصم', pointsModeCol:'النمط', pointsComputerWord:'كمبيوتر',
    pointsDrawLoss:'التعادل: نصف تيجان الفوز · الخسارة: +5 تيجان مشاركة',
    pointsExample:'مثال: الفوز على صديق ببطاقات الحظ = 60 + 45 = 105 تيجان 🎉',
    pointsDailyNote:'بعد 10 مباريات رابحة للتيجان في اليوم تصبح الجوائز النصف لباقي اليوم.',
    tournament:'غرفة البطولات 🏆', tournamentSub:'انت بتتفرج واثنين من أصحابك بيلعبوا ضد بعض',
    createTournament:'أنشئ غرفة بطولة', spectator:'مشاهد', playerRole:'لاعب', spectators:'المشاهدون',
    spectating:'انت بتتفرج 👀 ما بتقدر تحرك القطع، بس بتقدر تكتب بالشات',
    waitingPlayers:'بانتظار دخول اللاعبين… ابعت الكود أو الرابط لاثنين من أصحابك',
    watchVideo:'شاهد شرح اللعبة 🎬', videoSoon:'فيديو الشرح قريباً 🎬',
    err_SPECTATOR_CANNOT_PLAY:'انت مشاهد في غرفة البطولات، ما بتقدر تحرك القطع.',
    err_KING_ESCAPE_FIRST:'ملكك نجا بالدرع! اختر مربعاً آمناً مضيئاً ليهرب إليه.',
    kingEscapeTitle:'🛡️ درع الملك أنقذك! اكبس مربعاً آمناً مضيئاً ليهرب ملكك',
    abilityBadge:'مهارة ملابس مفعّلة ✨', unratedAbility:'غير مصنفة Elo لوجود مهارة ملابس، لكن التيجان تنحسب',
    joinAsSpectator:'ادخل كمشاهد 👀',
    installApp:'ثبّت التطبيق', installDone:'تم تثبيت التطبيق ✓',
    updateAvailable:'يتوفر تحديث جديد للعبة. حدّث الصفحة حتى لا تعمل نسخة قديمة.', refreshNow:'حدّث الآن',
    installIos:'على آيفون أو آيباد: اكبس زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».',
    offlineNotice:'انقطع الاتصال بالإنترنت. اللعب مع صديق يحتاج إنترنت.',
    onlineNotice:'عاد الاتصال بالإنترنت ✓',
  },
  en: {
    appName:'Chess Kings', appTag:'Online chess platform', welcome:'Welcome', settings:'Settings',
    rules:'Chess rules', howTo:'How to play', support:'Support',
    heroTitle:'Chess Kings: the game of kings, as it deserves',
    seoTitle:'Chess Kings | Free Online Chess vs Computer or a Friend', seoDescription:'Play Chess Kings free online against the Stockfish computer engine or with a friend by invite link. Classic, Dice, Luck Cards, King of the Hill, Three-Check and Chess960 modes.',
    seoLandingTitle:'Free online chess, against the computer or a friend', seoLandingText:'Chess Kings is a free chess game that runs directly in your browser. Challenge the Stockfish engine at four levels, or create a private room and invite a friend with one link for live play, with accounts, Elo ratings, Crowns, a store and a tournament room for spectating and chat.', seoModeClassic:'Classic: full traditional chess rules, one move per turn.', seoModeDice:'Dice: roll the die and play that many moves in a row.', seoModeCards:'Luck Cards: 13 surprise cards such as Bomb, Steal Turn, King Shield, Fog of War and Portals.', seoModeVariants:'King of the Hill, Three-Check and Chess960: fast, varied modes that change how you win and how every game begins.',
    heroSub:'Play against a real chess engine, or create a private room and invite a friend with one link — no sign-up.',
    vsComputer:'Play vs Computer', vsComputerSub:'Four real strength levels with the Stockfish engine',
    vsFriend:'Play with a Friend', vsFriendSub:'Private room, invite link and live sync',
    back:'← Back', chooseLevel:'Choose the computer level',
    beginner:'Beginner', intermediate:'Intermediate', advanced:'Advanced', expert:'Expert', expertSub:'Strongest practical setting',
    yourColor:'Your colour', white:'White ♔︎', black:'Black ♚︎', random:'Random', startGame:'Start game',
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
    modeBadgeClassic:'♟︎ Classic mode', modeBadgeDice:'🎲 Dice mode',
    diceTitle:'Dice', rollDice:'Roll the die', rolling:'Rolling…',
    yourRoll:'Your turn: roll the die', oppRoll:'Waiting for opponent to roll…',
    diceRolledYou:'You rolled {n} — play {n} moves', diceRolledOpp:'Opponent rolled {n}',
    movesLeftYou:'{n} moves left for you', movesLeftOpp:'{n} moves left for opponent',
    diceWaiting:'Waiting for the game to start',
    cardsMode:'Luck Cards', cardsModeSub:'Draw a random card on your turn from 13 wild cards: Bomb, Steal Turn, Storm, King Shield, Fog of War, Portals and more.',
    modeBadgeCards:'🃏 Luck Cards', cardsTitle:'Luck Cards', drawCard:'Draw a card', drawingCard:'Flipping the card…',
    yourDraw:'Your turn: draw a card', oppDraw:'Waiting for opponent to draw…', cardsWaiting:'Waiting for the game to start',
    card_extra:'Extra Move', card_shield:'Shield', card_freeze:'Freeze', card_swap:'Swap', card_revive:'Revive Pawn',
    card_bomb:'Bomb', card_steal:'Steal Turn', card_promote:'Instant Promotion', card_storm:'Storm',
    card_kingShield:'King Shield', card_swapOpp:'Swap with Opponent', card_fog:'Fog of War', card_portals:'Portals',
    cardDesc_extra:'Play two moves this turn. Giving check with the first ends your turn at once.',
    cardDesc_shield:'Choose one of your pieces except the king to protect; it cannot be captured on your opponent’s next turn.',
    cardDesc_freeze:'Choose an opponent piece except the king; it cannot move on their next turn.',
    cardDesc_swap:'Choose two of your pieces except the king and swap their squares, without putting either king in check.',
    cardDesc_revive:'Choose an empty square on your pawn-start rank to revive a captured pawn.',
    cardDesc_bomb:'Choose an opponent piece except king and queen; it explodes and disappears.',
    cardDesc_steal:'Your opponent skips their next turn and you play again. If you give check, the skip waits until after they answer it.',
    cardDesc_promote:'Choose one of your pawns; it becomes a queen in place at once.',
    cardDesc_storm:'Every non-king piece shifts one random square. No captures, and neither king is left in check.',
    cardDesc_kingShield:'A stored shield on your king. On checkmate it breaks and your king escapes to a safe square you choose.',
    cardDesc_swapOpp:'Choose your piece, then an opponent piece of the same type, and swap their squares without checking either king.',
    cardDesc_fog:'On your opponent’s next turn they only see squares near their own pieces. The rest is fog for them.',
    cardDesc_portals:'Two portals appear on empty squares. A piece landing on one teleports to the other if it is empty and safe.',
    cardConverted:'The {from} card could not be used, so it became an Extra Move.',
    cardDrawnYou:'You drew: {card}', cardDrawnOpp:'Opponent drew: {card}',
    chooseShield:'Choose a piece to protect', chooseFreeze:'Choose a piece to freeze',
    chooseSwapFirst:'Choose the first piece to swap', chooseSwapSecond:'Choose the second piece to swap',
    chooseRevive:'Choose a square for the revived pawn', oppChoosingCard:'Opponent is choosing the card target…',
    chooseBomb:'Choose the opponent piece to blow up', choosePromote:'Choose a pawn to promote to queen',
    chooseSwapOppFirst:'Choose your piece first', chooseSwapOppSecond:'Choose an opponent piece of the same type',
    chooseKingEscape:'Choose a safe square for your king to escape to',
    lastChanceTitle:'Last-Chance Card', lastChanceDrawYou:'Checkmate! Draw your last-chance card',
    lastChanceDrawOpp:'Checkmate on your opponent! Waiting for their last-chance draw…',
    lastChanceResolvingYou:'Choose the rescue card target', lastChanceResolvingOpp:'Your opponent is trying to survive the last chance…',
    kingEscapeYou:'Your King Shield broke! Choose the escape square', kingEscapeOpp:'Your opponent’s King Shield broke; they are choosing an escape square…',
    rescuedYou:'You survived! Continue your turn and draw a normal card', rescuedOpp:'Your opponent survived the last chance!',
    lastChanceFailedYou:'The last-chance card did not save you', lastChanceFailedOpp:'The last-chance card did not save your opponent',
    kingShieldStoredYou:'King Shield stored on your king 🛡️', kingShieldStoredOpp:'Your opponent stored a King Shield 🛡️',
    kingShieldBadge:'Stored King Shield',
    stealYou:'You stole your opponent’s turn 🧲 Play again', stealOpp:'Your opponent stole your turn 🧲',
    stealSkipYou:'Opponent’s turn skipped — play again', stealSkipOpp:'Your turn was skipped by Steal Turn',
    stormNotice:'The storm moved {n} pieces 🌀', stormNoop:'The storm found no safe layout, so nothing moved',
    fogYou:'Fog of War on your opponent next turn 🌫️', fogOpp:'Fog of War on you! You only see near your pieces 🌫️',
    portalsNotice:'Portals appeared on {a} and {b} 🌀', portalTeleport:'A piece teleported through the portal from {from} to {to} 🌀',
    portalBlocked:'The portal did not teleport the piece: the other side is occupied or unsafe',
    cardMovesLeftYou:'{n} moves left for you', cardMovesLeftOpp:'{n} moves left for opponent',
    shieldBadge:'Shielded', freezeBadge:'Frozen', cancelSelection:'Cancel selection',
    frozenPassYou:'Your available pieces are frozen, so the turn passed to your opponent.',
    frozenPassOpp:'Your opponent’s available pieces are frozen, so the turn passed to you.',
    err_CARD_NOT_DRAWN:'Draw a card before moving.', err_CARD_NOT_RESOLVED:'Choose the card target first.',
    err_CARD_ALREADY_DRAWN:'You already drew a card this turn.', err_NOT_CARDS_MODE:'This room is not in Luck Cards mode.',
    err_CARD_NOT_RESOLVING:'No card is waiting for a target.', err_INVALID_CARD_TARGET:'Invalid target for this card.',
    err_CHAT_EMPTY:'Write a message first.', err_CHAT_TOO_LONG:'Message too long; the limit is 200 characters.',
    chatTitle:'Chat', chatPlaceholder:'Message your friend…', chatSend:'Send',
    chatEmpty:'No messages yet. Say hello 👋',
    quickPhrases:['Nice move!','Oh no 😱','Your turn','GG','😂','🔥'],
    kothMode:'King of the Hill', kothModeSub:'Bring your king to the four centre squares and win at once.',
    threecheckMode:'Three-Check', threecheckModeSub:'Give check three times and win at once.',
    chess960Mode:'Chess960', chess960ModeSub:'Random piece order every game, with its own castling rules.',
    modeBadgeKoth:'👑 King of the Hill', modeBadgeThreecheck:'⚔️ Three-Check', modeBadgeChess960:'🎲 Chess960',
    reason_koth:'by reaching the centre 👑', reason_threecheck:'by three checks ⚔️',
    checksCount:'Checks: you {you}/3 · opponent {opp}/3',
    account:'Account', login:'Log in', register:'Create account', logout:'Log out',
    username:'Name', password:'Secret code', usernameHint:'The name must be three names, e.g. Jad Mousa Ahmad',
    passwordHint:'Any simple code works; use the same name and code on any device to enter your account.',
    chooseAvatar:'Choose your avatar', guestPlay:'Play as guest without an account',
    err_USERNAME_NOT_THREE_NAMES:'The name must be three names, e.g. Jad Mousa Ahmad (each at least 2 letters).',
    err_USERNAME_TAKEN:'That name is taken; try another three-name combination.',
    err_BAD_CREDENTIALS:'Wrong name or secret code.',
    err_PASSWORD_INVALID:'Enter a secret code (anything simple).',
    changePassword:'Change secret code', currentPassword:'Current code', newPassword:'New code (at least 8 characters)', passwordChanged:'Your secret code was changed ✓', err_PASSWORD_TOO_SHORT:'The new code must be at least 8 characters.',
    welcomeBack:'Welcome {name} 👋', accountCreated:'Your account is ready 🎉',
    leaderboard:'Leaderboard', profile:'My profile', rating:'Elo rating', wins:'Wins', losses:'Losses', draws:'Draws',
    gamesPlayed:'Games', streak:'Streak', matchHistory:'Recent matches', noHistory:'No rated matches yet.',
    noPlayers:'No players yet. Be the first!', leaderboardSub:'Ratings change in rated friend games only.',
    ratedGame:'Rated game 🏆 Elo rating on the line', unratedGame:'Unrated game (guest or AI toggle used)',
    ratingChangeYou:'Your rating {delta}, now {rating}', vsWord:'vs',
    themeRoyal:'Royal purple', themeDesert:'Desert', themeOcean:'Ocean',
    pieceSet:'Piece style', pieceClassic:'Classic', pieceRoyal:'Royal gold', pieceNeon:'Neon', pieceMinimal:'Minimal',
    versionLabel:'Version',
    store:'Luxury Store', points:'My Crowns', ownerBadge:'👑 Game owner', buy:'Buy', equip:'Equip', equipped:'Equipped ✓', owned:'Owned', unequip:'Remove',
    insufficient:'Not enough Crowns. Play and win to earn more!', loginForStore:'Log in first to earn Crowns and shop.',
    cat_p:'Pawns ♟', cat_n:'Knights ♞', cat_b:'Bishops ♝', cat_r:'Rooks ♜', cat_q:'Queens ♛', cat_k:'Kings ♚', cat_decor:'Board decor',
    ability_sideways:'Ability: pawn moves one square sideways', ability_jumper:'Ability: pawn jumps over a piece ahead',
    ability_backward:'Ability: pawn captures diagonally backward', ability_cloak:'Once per game: king moves two squares',
    ability_kingShieldOutfit:'Once per game: king survives checkmate and escapes', ability_kingSwap:'Once per game: king swaps with own piece',
    pointsEarned:'You earned +{n} Crowns ({detail})', pointsFriend:'Friend', pointsMode:'Mode', pointsDraw:'Draw', pointsLoss:'Participation',
    pointsBadge:'+{n} Crowns', friendWinPoints:'Beating a friend earns +60 Crowns, plus the mode Crowns written on each card.',
    pointsFormulaHint:'Win Crowns = opponent Crowns + the mode Crowns written on the cards.',
    pointsHowTitle:'How do you earn Crowns?', pointsWinFormula:'Win Crowns = opponent Crowns + mode Crowns',
    pointsOpponentCol:'Opponent', pointsModeCol:'Mode', pointsComputerWord:'Computer',
    pointsDrawLoss:'Draw: half the win Crowns · Loss: +5 Crowns participation',
    pointsExample:'Example: beating a friend at Luck Cards = 60 + 45 = 105 Crowns 🎉',
    pointsDailyNote:'After 10 Crown-earning games in a day, awards are halved for the rest of the day.',
    tournament:'Tournament Room 🏆', tournamentSub:'You watch while two friends play each other',
    createTournament:'Create tournament room', spectator:'Spectator', playerRole:'Player', spectators:'Spectators',
    spectating:'You are spectating 👀 You cannot move pieces, but you can chat',
    waitingPlayers:'Waiting for the players… send the code or link to two friends',
    watchVideo:'Watch how to play 🎬', videoSoon:'How-to-play video coming soon 🎬',
    err_SPECTATOR_CANNOT_PLAY:'You are a spectator in the tournament room and cannot move pieces.',
    err_KING_ESCAPE_FIRST:'Your king survived by the shield! Pick a highlighted safe square.',
    kingEscapeTitle:'🛡️ The king shield saved you! Click a highlighted safe square',
    abilityBadge:'Outfit ability active ✨', unratedAbility:'Unrated for Elo (outfit ability), but Crowns still count',
    joinAsSpectator:'Join as spectator 👀',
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
    ar:['قوانين الشطرنج','<ul><li>تتحرك كل قطعة حسب قوانينها المعتادة، ولا يجوز أبداً ترك ملكك في كش.</li><li><b>التبييت:</b> يتحرك الملك مربعين باتجاه قلعة وتقفز القلعة بجانبه، فقط إذا لم يتحرك أي منهما ولم يمر الملك بكش.</li><li><b>الأخذ بالتجاوز:</b> البيدق الذي يتقدم مربعين بجانب بيدقك يمكن أخذه كأنه تقدم مربعاً واحداً، في الحركة التالية فقط.</li><li><b>الترقية:</b> البيدق الذي يصل للصف الأخير يصبح وزيراً أو قلعة أو فيلاً أو حصاناً.</li><li><b>التعادل:</b> جمود الملك، الاتفاق، تكرار الوضع ثلاث مرات، قاعدة الخمسين حركة، أو عدم كفاية القطع.</li><li>تنتهي المباراة بكش ملك أو الاستسلام أو انتهاء الوقت عند وجود ساعة.</li></ul><h3>وضع النرد 🎲</h3><ul><li>في بداية دورك تكبس حجر النرد بجانب الرقعة، فيظهر رقم عشوائي من 1 إلى 6، وتلعب هذا العدد من الحركات القانونية ورا بعضها قبل انتقال الدور.</li><li>قوانين حركة القطع لا تتغير، ولا يجوز ترك ملكك في كش بعد أي حركة.</li><li>إذا عملت <b>كش</b> في نص حركاتك ينتهي دورك فوراً وتسقط الحركات الباقية، ليرد خصمك على الكش. والكش مات ينهي المباراة فوراً.</li><li>الأخذ بالتجاوز متاح فقط كأول حركة في الدور الذي يلي تقدم البيدق مربعين.</li><li>رمية النرد عشوائية من الخادم ويراها الطرفان، ولا يمكن إعادتها أو تغييرها بتحديث الصفحة.</li></ul><h3>بطاقات الحظ 🃏</h3><ul><li>في بداية دورك تكبس رزمة البطاقات بجانب الرقعة فتسحب بطاقة عشوائية واحدة يراها الطرفان، ثم تنفذها وتلعب حركتك. لا حركة قبل السحب، ولا إعادة سحب.</li><li><b>حركة إضافية:</b> تلعب حركتين؛ الكش في الأولى ينهي الدور فوراً، والكش مات يفتح ورقة الفرصة الأخيرة.</li><li><b>درع:</b> تختار قطعة من قطعك غير الملك، فلا يمكن أخذها في دور الخصم التالي، ولو بالأخذ بالتجاوز. الدرع يتبع القطعة إذا تحركت وينتهي بعد دور الخصم.</li><li><b>تجميد:</b> تختار قطعة خصم غير الملك، فلا تتحرك في دوره التالي. إذا لم تبقَ له حركات مسموحة وهو في كش فهو كش مات يفتح الفرصة الأخيرة، وإن لم يكن في كش ينتقل الدور.</li><li><b>تبديل:</b> تبدل مكاني قطعتين من قطعك غير الملك، بشرط ألا يصبح أي ملك في كش؛ وتتحدث حقوق التبييت إذا شاركت قلعة.</li><li><b>إحياء جندي:</b> إذا أُخذ جندي منك تضع جندياً على مربع فارغ في صف بداية جنودك دون وضع ملك الخصم في كش. إذا تعذر ذلك تتحول البطاقة إلى حركة إضافية.</li><li>إذا بدأت دورك في كش تسحب البطاقة أولاً، ثم يجب أن تخرج حركتك من الكش. سحب البطاقة عشوائي من الخادم في غرفة الصديق ويُحفظ عند تحديث الصفحة.</li><li><b>قنبلة 💣:</b> تفجّر قطعة خصم غير الملك والوزير. القطعة المحمية بالدرع لا تنفجر، ولا يجوز أن يكشف الانفجار ملكك أو يعمل كش على ملك الخصم.</li><li><b>سرقة دور 🧲:</b> خصمك يخسر دوره التالي وتلعب مرة ثانية. إذا عملت كش في دور السرقة، يرد الخصم على الكش أولاً ويتخطى دوره الذي بعده.</li><li><b>ترقية فورية 👑:</b> جندي من جنودك يصبح وزيراً في مكانه، بشرط ألا يعمل كش على ملك الخصم.</li><li><b>عاصفة 🌀:</b> كل القطع ما عدا الملوك تتحرك مربعاً عشوائياً دون أخذ أي قطعة، والنتيجة لا تترك أي ملك في كش. إذا لم يوجد ترتيب آمن لا يتحرك شيء.</li><li><b>درع الملك 👑🛡️:</b> درع محفوظ يبقى مع ملكك (واحد كحد أقصى؛ سحبه مرة ثانية يتحول لحركة إضافية). عند الكش مات ينكسر الدرع ويهرب ملكك لمربع آمن تختاره، ثم تكمل دورك عادياً. إذا لم يوجد مربع آمن تسحب ورقة الفرصة الأخيرة.</li><li><b>تبديل مع الخصم 🔄:</b> تبدل قطعة من قطعك بقطعة خصم من نفس النوع غير الملك، دون وضع أي ملك في كش.</li><li><b>ضباب الحرب 🌫️:</b> في دور الخصم التالي يرى فقط المربعات على بعد مربع واحد من قطعه، وباقي قطعك مخفية عنه فعلياً من الخادم. ينتهي الضباب بعد دوره. ضد الكمبيوتر، الكمبيوتر المضبَّب يلعب حركة عشوائية.</li><li><b>البوابات 🌀:</b> تظهر بوابتان على مربعين فارغين يراهما الطرفان. القطعة التي تقف على بوابة تنتقل للثانية إذا كانت فارغة ولا يترك الانتقال ملكك في كش؛ عندها تختفي البوابتان. إذا كانت الثانية مشغولة أو غير آمنة لا انتقال وتبقى البوابتان.</li><li><b>ورقة الفرصة الأخيرة ⚡:</b> الكش مات لا ينهي مباراة البطاقات فوراً. درع الملك المحفوظ ينقذك أولاً إن وجد، وإلا تسحب ورقة أخيرة واحدة: القنبلة على القطعة المهاجمة (حتى الوزير)، التجميد للمهاجم فيرتفع الكش، التبديل أو إحياء جندي لحجب الكش، العاصفة، أو هرب الملك بالدرع/البوابة قد تنقذك. حركة إضافية ودرع قطعة وسرقة وترقية وضباب لا تنقذ. إذا نجوت تكمل دورك وتسحب بطاقة عادية؛ وإلا تنتهي المباراة كش مات. الساعة تتوقف أثناء الفرصة الأخيرة.</li><li>أي بطاقة بلا هدف صالح تتحول إلى حركة إضافية مع تنبيه واضح.</li><li><b>ملك التلة 👑:</b> أوصل ملكك لأي مربع من المربعات الأربعة في نص الرقعة (d4/e4/d5/e5) وافوز فوراً. الكش مات والجمود يعملان عادياً.</li><li><b>ثلاث كشات ⚔️:</b> أول من يعمل كش 3 مرات يفوز فوراً، والعداد ظاهر للطرفين. الكش المزدوج في حركة وحدة ينحسب مرة وحدة.</li><li><b>شطرنج 960 🎲:</b> ترتيب قطع الصف الأخير عشوائي (الفيلة على لونين مختلفين والملك بين الرخين) ونفس الترتيب للطرفين. التبييت: اكبس الملك ثم رخ التبييت، وينتهي الملك والرخ في مربعات التبييت الكلاسيكية (الملك g والرخ f، أو الملك c والرخ d)، بشرط ألا يكون الملك في كش ولا يمر بمربع مهدد وأن تكون المربعات بينهما فارغة.</li><li><b>الحساب وتصنيف Elo 🏆:</b> الاسم لازم يكون ثلاثة أسماء (مثل جاد موسى أحمد) والرمز السري أي شي بسيط، وبدون إيميل. نفس الاسم والرمز من أي جهاز يدخلانك حسابك. مباراة الصديق مصنفة فقط إذا الطرفان مسجلان دخولاً ولم يستخدم أي منهما زر الذكاء أثناء المباراة؛ تصنيف Elo يبدأ 1200 وتتغير بعد كل مباراة مصنفة، والضيف وضد الكمبيوتر غير مصنف.</li><li><b>التيجان والمتجر:</b> الفوز يعطيك تيجان الخصم + تيجان النمط (صديق 60، كمبيوتر 15-60 حسب المستوى؛ نرد 10، كلاسيكي 20، ملك التلة وثلاث كشات 25، 960 ثلاثون، بطاقات 45). التعادل نصفها والخسارة 5 تيجان مشاركة. بالتيجان تشتري ملابس فخمة لكل قطعة وزينة لنصف رقعتك من المتجر. مهارات الملابس للجندي والملك فقط (جناح، نطاط، متراجع، عباءة، درع عرش، مرآة) ومهارات الملك مرة واحدة بالمباراة. وجود مهارة يجعل المباراة غير مصنفة Elo لكن التيجان تنحسب.</li><li><b>غرفة البطولات 🏆:</b> المنشئ مشاهد فقط، واثنان يدخلان بالكود ويلعبان، والمشاهدون يرون الرقعة والشات ويكتبون فيه ولا يحركوا القطع. المشاهد يرى الرقعة كاملة حتى مع ضباب الحرب.</li></ul>'],
    en:['Chess rules','<ul><li>Each piece moves by its usual rules; you may never leave your king in check.</li><li><b>Castling:</b> the king moves two squares toward a rook and the rook jumps beside it, only if neither has moved and the king does not pass through check.</li><li><b>En passant:</b> a pawn that advances two squares beside yours may be captured as if it advanced one, only on the next move.</li><li><b>Promotion:</b> a pawn reaching the last rank becomes a queen, rook, bishop or knight.</li><li><b>Draws:</b> stalemate, agreement, threefold repetition, the fifty-move rule, or insufficient material.</li><li>The game ends by checkmate, resignation, or running out of time when a clock is used.</li></ul><h3>Dice mode 🎲</h3><ul><li>At the start of your turn, click the die beside the board. A random number from 1 to 6 appears, and you play that many legal moves in a row before the turn passes.</li><li>Piece movement rules are unchanged, and you may never leave your king in check after any move.</li><li>If you give <b>check</b> mid-sequence, your turn ends immediately and remaining moves are forfeited so your opponent can respond. Checkmate ends the game at once.</li><li>En passant is available only as the first move of the turn after a double pawn push.</li><li>The roll is generated randomly by the server, seen by both players, and cannot be re-rolled or changed by refreshing.</li></ul><h3>Luck Cards 🃏</h3><ul><li>At the start of your turn, click the deck beside the board to draw one random card seen by both players, resolve it, then move. No move before drawing and no re-draws.</li><li><b>Extra Move:</b> play two moves; check with the first ends the turn at once, and checkmate opens the last-chance card.</li><li><b>Shield:</b> choose one of your pieces except the king; it cannot be captured on your opponent’s next turn, including en passant. The shield follows it if it moves and expires after that turn.</li><li><b>Freeze:</b> choose an opponent piece except the king; it cannot move on their next turn. If they then have no allowed moves in check it is checkmate opening the last chance; if not in check, the turn passes.</li><li><b>Swap:</b> swap two of your pieces except the king, provided neither king ends in check; castling rights update if a rook is involved.</li><li><b>Revive Pawn:</b> if one of your pawns was captured, place a pawn on an empty square of your pawn-start rank without checking the opponent king. If impossible, the card becomes Extra Move.</li><li>If you start your turn in check you still draw first, then your move must get out of check. In a friend room the draw is server-random and survives refreshing.</li><li><b>Bomb 💣:</b> blow up an opponent piece except king and queen. A shielded piece cannot be bombed, and the blast may not expose your king or check theirs.</li><li><b>Steal Turn 🧲:</b> your opponent skips their next turn and you play again. If you give check on the steal turn, they answer the check first and skip the turn after.</li><li><b>Instant Promotion 👑:</b> one of your pawns becomes a queen in place, provided it does not check the opponent king.</li><li><b>Storm 🌀:</b> every non-king piece shifts one random square with no captures, and neither king is left in check. If no safe layout exists, nothing moves.</li><li><b>King Shield 👑🛡️:</b> a stored shield stays on your king (max one; drawing it again becomes Extra Move). On checkmate it breaks and your king escapes to a safe square you choose, then your normal turn continues. With no safe square you draw the last-chance card instead.</li><li><b>Swap with Opponent 🔄:</b> swap your piece with an opponent piece of the same type, kings excluded, without checking either king.</li><li><b>Fog of War 🌫️:</b> on your opponent’s next turn they only see squares within one square of their own pieces; your other pieces are hidden from them by the server itself. Fog ends after that turn. Vs the computer, a fogged computer plays a random move.</li><li><b>Portals 🌀:</b> two portals appear on empty squares, visible to both. A piece landing on one teleports to the other if it is empty and the teleport does not leave your king in check; the portals then disappear. If the other side is occupied or unsafe there is no teleport and the portals stay.</li><li><b>Last-Chance Card ⚡:</b> checkmate does not end a Luck Cards game at once. A stored King Shield saves you first if you have one; otherwise you draw one final card: Bomb on the mating piece (even a queen), Freeze the attacker to lift the check, Swap or Revive to block, Storm, or a King Shield/Portal escape may save you. Extra Move, piece Shield, Steal, Promotion and Fog cannot. If you survive you continue your turn and draw a normal card; otherwise the game ends in checkmate. The clock pauses during the last chance.</li><li>Any card with no valid target becomes an Extra Move with a clear notice.</li><li><b>King of the Hill 👑:</b> bring your king to any of the four centre squares (d4/e4/d5/e5) and win at once. Checkmate and stalemate work normally.</li><li><b>Three-Check ⚔️:</b> first to give check three times wins at once; the counter is visible to both. A double check in one move counts once.</li><li><b>Chess960 🎲:</b> the back-rank order is random (bishops on opposite colours, king between the rooks) and identical for both sides. To castle, click the king then the castling rook; king and rook finish on the classic squares (Kg/Rf or Kc/Rd), provided the king is not in check, does not pass through attack, and the squares between are empty.</li><li><b>Account and rating 🏆:</b> the name must be three names (e.g. Jad Mousa Ahmad) and the secret code can be anything simple, no email. The same name and code on any device enter your account. A friend game is rated only when both players are logged in and neither used the AI toggle during the game; Elo starts at 1200. Guest and computer games are unrated.</li><li><b>Crowns and store:</b> a win earns opponent Crowns + mode Crowns (friend 60, computer 15-60 by level; dice 10, classic 20, King of the Hill and Three-Check 25, Chess960 30, Luck Cards 45). Draws earn half, losses 5 Crowns. Spend Crowns on luxury outfits for every piece and half-board decorations. Outfit abilities exist only for pawns and kings (sideways, jumper, backward capture, cloak, throne shield, mirror); king abilities work once per game. An ability outfit makes the game unrated for Elo, but Crowns still count.</li><li><b>Tournament room 🏆:</b> the creator only spectates while two players join by code and play; spectators see the board and chat and can write, but cannot move pieces. Spectators see the full board even during Fog of War.</li></ul>'],
  },
  how: {
    ar:['طريقة اللعب','<ul><li><b>اختيار الوضع:</b> داخل اللعب ضد الكمبيوتر وداخل اللعب مع صديق تختار قبل البدء: <b>كلاسيكي</b> أو <b>بالنرد</b> أو <b>ببطاقات الحظ</b>. في غرفة الصديق يحدد المنشئ الوضع قبل الإنشاء، ومن يدخل برابط الدعوة يدخل الغرفة بنفس وضعها مباشرة.</li><li><b>ضد الكمبيوتر:</b> اختر الوضع والمستوى واللون وابدأ. زر التحليل المفتوح يظهر أفضل حركة بشفافية.</li><li><b>مع صديق:</b> أنشئ غرفة وأرسل رابط الدعوة أو شارك كود الغرفة، فيدخل صديقك المباراة مباشرة.</li><li><b>النرد:</b> لما يجي دورك اكبس حجر النرد في المربع أعلى الرقعة، والعب عدد الحركات الذي ظهر لك. العدّاد يبين الحركات الباقية للطرفين.</li><li><b>بطاقات الحظ:</b> اكبس رزمة البطاقات أعلى الرقعة في بداية دورك، واختر الهدف إذا طلبت البطاقة ذلك؛ الأهداف الصالحة مضيئة، والدرع والتجميد ظاهران بشارة للطرفين.</li><li><b>تثبيت التطبيق:</b> اكبس «ثبّت التطبيق» عندما يظهر الزر. على آيفون وآيباد: زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية». التطبيق يحتاج إنترنت للعب مع صديق.</li><li><b>الذكاء داخل المباراة:</b> فعّل الخيار قبل اللعب إن أردت، وداخل الرقعة زر «أنا ألعب / الذكاء الاصطناعي يلعب» يشغّله ويطفئه متى أردت، وخصمك يرى دائماً من يلعب من كل جهة. في وضع النرد يرمي الذكاء النرد ويلعب حركاته بنفسه، وفي بطاقات الحظ يسحب البطاقة وينفذها ويلعب بنفسه.</li><li>حرّك بالكبس على القطعة ثم المربع الهدف، أو بالسحب؛ واللمس يعمل على الهاتف.</li><li><b>الشات 💬:</b> في مباراة الصديق بكل الأوضاع يوجد شات صغير في اللوحة الجانبية؛ اكتب رسالة أو اكبس عبارة سريعة، وتصل صديقك فوراً وتبقى عند تحديث الصفحة وحتى بعد مباراة الإعادة.</li><li><b>الكش مات بالبطاقات:</b> لا تستسلم بسرعة! درع الملك المحفوظ أو ورقة الفرصة الأخيرة قد ينقذك، والساعة تتوقف أثناءها.</li><li>إذا انقطع الاتصال أو حدّثت الصفحة تعود تلقائياً لمكانك والوضعية الدقيقة، بما فيها رمية النرد والحركات الباقية.</li><li><b>المتجر 🛍️:</b> من الصفحة الرئيسية أو القائمة؛ اختر فئة القطعة، اشترِ بالتيجان، ثم لبّس. خصمك يرى ملابسك وزينة نصف رقعتك.</li><li><b>غرفة البطولات 🏆:</b> فعّل خيارها عند إنشاء الغرفة وابعت الكود لاثنين؛ انت تتفرج وتكتب بالشات وهم يلعبون.</li><li><b>فيديو الشرح 🎬:</b> زر «شاهد شرح اللعبة» بالصفحة الرئيسية.</li></ul>'],
    en:['How to play','<ul><li><b>Choosing the mode:</b> inside both Play vs Computer and Play with a Friend, choose before starting: <b>Classic</b>, <b>Dice</b>, <b>Luck Cards</b>, <b>King of the Hill</b>, <b>Three-Check</b> or <b>Chess960</b>. In a friend room the creator picks the mode before creating it, and anyone joining by invite link enters that room directly in its mode.</li><li><b>Vs the computer:</b> pick the mode, level and colour and start. The open-analysis button shows the best move transparently.</li><li><b>With a friend:</b> create a room and send the invite link or share the room code; your friend joins the game directly.</li><li><b>Dice:</b> on your turn, click the die in the square at the top corner of the board and play the number of moves shown. The counter shows remaining moves to both players.</li><li><b>Luck Cards:</b> click the deck at the top corner of the board at the start of your turn and choose a target if the card asks; valid targets are highlighted, and shield/freeze badges are visible to both players.</li><li><b>Install the app:</b> tap “Install app” when the button appears. On iPhone/iPad: Share in Safari, then “Add to Home Screen”. The app needs internet for friend games.</li><li><b>AI in the game:</b> enable the option before playing if you like; inside the board, the “I play / AI plays” switch turns it on and off whenever you want, and your opponent always sees who is playing each side. In Dice mode the AI rolls and plays its moves itself; in Luck Cards it draws, resolves the card and moves itself.</li><li>Move by clicking a piece then its destination, or by dragging; touch works on phones.</li><li><b>Chat 💬:</b> in a friend game in every mode there is a small chat in the side panel; type a message or tap a quick phrase and it reaches your friend instantly, surviving refresh and even a rematch.</li><li><b>Checkmate in Luck Cards:</b> do not give up fast! A stored King Shield or the last-chance card may save you, and the clock pauses during it.</li><li>If the connection drops or you refresh, you return automatically to your seat and the exact position, including the dice roll and remaining moves.</li><li><b>Store 🛍️:</b> from the home page or menu; pick a piece category, buy with Crowns, then equip. Your opponent sees your outfits and half-board decor.</li><li><b>Tournament room 🏆:</b> enable it when creating a room and send the code to two friends; you spectate and chat while they play.</li><li><b>Video 🎬:</b> the “Watch how to play” button on the home page.</li></ul>'],
  },
  support: {
    ar:['الدعم','<ul><li><b>صديقي لا يستطيع الدخول:</b> تأكد أن رابط الدعوة نُسخ كاملاً وأن الغرفة ليس فيها لاعبان أصلاً.</li><li><b>انقطع الاتصال:</b> أبقِ التبويب مفتوحاً؛ تعيد اللعبة الاتصال وتستعيد مباراتك. تحديث الصفحة آمن أيضاً.</li><li><b>رُفض الكود:</b> الأكواد 8 رموز دون مسافات.</li><li><b>لا أستطيع التحرك في وضع النرد:</b> اكبس حجر النرد أولاً في بداية دورك، ثم العب عدد الحركات الظاهر.</li><li><b>الذكاء يلعب مكاني وأريد العودة:</b> أطفئ زر «أنا ألعب / الذكاء الاصطناعي يلعب» في اللوحة الجانبية، فيعود التحكم إليك فوراً ولو في نص حركات النرد.</li><li><b>لا أستطيع التحرك في بطاقات الحظ:</b> اسحب بطاقة أولاً، وإذا طلبت هدفاً اختر مربعاً مضيئاً. القطعة المحمية بالدرع لا يمكن أخذها، والمجمدة لا يمكن تحريكها في ذلك الدور.</li><li><b>زر التثبيت لا يظهر:</b> قد يكون التطبيق مثبتاً أصلاً، أو المتصفح لا يدعم التثبيت؛ على آيفون استخدم المشاركة ثم «إضافة إلى الشاشة الرئيسية».</li><li><b>الرقعة مضببة وقطع الخصم مختفية:</b> هذا ضباب الحرب 🌫️ في دورك؛ ترى فقط قرب قطعك وينتهي بعد دورك.</li><li><b>عملت كش مات ولم تنتهِ المباراة:</b> ببطاقات الحظ يأتي درع الملك أو ورقة الفرصة الأخيرة أولاً؛ انتظر نتيجتها.</li><li><b>رسالة الشات لم تصل:</b> الحد 200 حرف، والإرسال السريع جداً يتوقف مؤقتاً؛ انتظر ثواني وحاول مجدداً.</li><li><b>نسيت الرمز السري:</b> الحساب بثلاثة أسماء ورمز بسيط بدون إيميل، فلا يوجد استرجاع؛ اعمل حساباً جديداً بثلاثة أسماء ثانية.</li><li><b>تصنيف Elo لم يتغير:</b> المباراة مصنفة فقط إذا الطرفان مسجلان دخولاً ولم يستخدم أي منهما زر الذكاء أثناء المباراة.</li><li><b>المحرك بطيء:</b> مستوى الخبير يفكر أكثر عمداً؛ جرّب مستوى أخف على الأجهزة الضعيفة.</li><li><b>ما بقدر أحرك بغرفة البطولات:</b> انت مشاهد؛ اللاعبان فقط يحركان، وانت تكتب بالشات.</li><li><b>تيجاني ما بتكفي للشراء:</b> افوز بمباريات أكثر؛ الفوز على صديق ببطاقات الحظ يعطي 105 تيجان.</li></ul>'],
    en:['Support','<ul><li><b>My friend cannot join:</b> check the invite link was copied in full and the room does not already have two players.</li><li><b>Connection dropped:</b> keep the tab open; the game reconnects and restores your match. Refreshing is safe too.</li><li><b>Code rejected:</b> codes are 8 characters with no spaces.</li><li><b>I cannot move in Dice mode:</b> click the die first at the start of your turn, then play the number of moves shown.</li><li><b>The AI is playing for me and I want back:</b> turn off the “I play / AI plays” switch in the side panel; control returns instantly, even mid-dice-sequence.</li><li><b>I cannot move in Luck Cards:</b> draw first, and if the card asks for a target choose a highlighted square. A shielded piece cannot be captured and a frozen piece cannot move that turn.</li><li><b>No install button:</b> the app may already be installed or the browser may not support installing; on iPhone use Share, then “Add to Home Screen”.</li><li><b>The board is foggy and enemy pieces vanished:</b> that is Fog of War 🌫️ on your turn; you only see near your pieces and it ends after your turn.</li><li><b>I checkmated but the game did not end:</b> in Luck Cards the King Shield or last-chance card comes first; wait for its result.</li><li><b>Chat message did not send:</b> the limit is 200 characters and very fast sending pauses briefly; wait a few seconds and retry.</li><li><b>Forgot your secret code:</b> accounts use a three-name username and simple code with no email, so there is no recovery; create a new account with another three names.</li><li><b>My rating did not change:</b> a game is rated only when both players are logged in and neither used the AI toggle during it.</li><li><b>Engine feels slow:</b> the Expert level thinks longer on purpose; try a lighter level on weak devices.</li><li><b>I cannot move in a tournament room:</b> you are a spectator; only the two players move, and you chat.</li><li><b>Not enough Crowns:</b> win more games; beating a friend at Luck Cards earns 105 Crowns.</li></ul>'],
  },
};


/* ============ settings / state ============ */
const $ = (s) => document.querySelector(s);
const settings = Object.assign(
  { lang:'ar', theme:'classic', pieceSet:'classic', sound:true, highlights:true, animations:true },
  JSON.parse(localStorage.getItem('chessKings.settings') || '{}'));
// Only العربية and English exist; migrate any older preference to Arabic.
if (settings.lang !== 'ar' && settings.lang !== 'en') settings.lang = 'ar';
const urlLang = new URLSearchParams(location.search).get('lang');
if (urlLang === 'ar' || urlLang === 'en') settings.lang = urlLang;
if (!['classic','emerald','slate','royal','desert','ocean'].includes(settings.theme)) settings.theme = 'classic';
if (!['classic','royal','neon','minimal'].includes(settings.pieceSet)) settings.pieceSet = 'classic';
const t = (k) => (STR[settings.lang] && STR[settings.lang][k]) || STR.ar[k] || k;
function saveSettings(){ localStorage.setItem('chessKings.settings', JSON.stringify(settings)); }

const GLYPH = { k:'♚︎', q:'♛︎', r:'♜︎', b:'♝︎', n:'♞︎', p:'♟︎' }; // U+FE0E: text presentation, never emoji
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
let currentGameMode = 'classic'; // classic|dice|cards|koth|threecheck|chess960
let variantState = null; // {checks, arrangement, startFen, castling}
let account = null; // {token, user}
let storeCatalog = [];
let myRole = 'player';
let localKingAbilityUsed = false;
let localKingEscape = null;
let computerGameId = null;
let computerPointsClaimed = false;
let computerAward = null;
let storeTab = 'p';
try { account = JSON.parse(localStorage.getItem('chessKings.account') || 'null'); } catch { account = null; }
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
let chatCollapsed = false;
let chatSeenCount = 0;
let chatRenderedCount = -1;
let chatRenderedLang = '';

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
const sndCapture = () => { beep(240, .1, 'square', .05); setTimeout(() => beep(160, .12, 'square', .04), 60); };
const sndCheck = () => { beep(880, .09); setTimeout(() => beep(1174, .12), 110); };
const sndCard = () => { beep(740, .07, 'sine', .05); setTimeout(() => beep(988, .09, 'sine', .05), 80); };
const sndWin = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .18, 'triangle', .06), i * 130));
const sndLose = () => [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, .2, 'sine', .05), i * 160));
const sndEnd = () => { beep(660, .12); setTimeout(() => beep(880, .16), 140); };
let celebratedFor = null;
function celebrateWin(key){
  if (!key || celebratedFor === key) return;
  celebratedFor = key;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!settings.animations) return;
  const wrap = document.createElement('div');
  wrap.className = 'confetti-wrap'; wrap.setAttribute('aria-hidden', 'true');
  const colors = ['#e6c887', '#57c785', '#60a5fa', '#e0655f', '#c084fc'];
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = (Math.random() * 0.6) + 's';
    piece.style.animationDuration = (2 + Math.random() * 1.6) + 's';
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    wrap.appendChild(piece);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 4200);
}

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
        this.worker.postMessage(`setoption name UCI_Chess960 value ${cfg.chess960 ? 'true' : 'false'}`);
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
  const is960 = currentGameMode === 'chess960';
  if (is960) for (const m of castling960MovesLocal(probe.turn())) legal.push(m);
  if (!legal.length) return null;
  const legalUci = new Set(legal.map((m) => m.from + m.to + (m.promotion || '')));
  let uci = bookMove();
  if (!uci || !legalUci.has(uci)) {
    const res = await engine.bestMove(is960 ? engineFen() : fen, { ...cfg, chess960:is960 });
    uci = res.best;
  }
  if (uci && legalUci.has(uci)) return uci;
  const values = { p:1, n:3, b:3, r:5, q:9, k:0 };
  const scored = legal.map((m) => {
    const trial = new Chess(fen);
    let score = Math.random() * 0.01;
    try {
      if (m.kingTo) { score += 3; } // castling is usually good
      else {
        const played = trial.move({ from:m.from, to:m.to, promotion:m.promotion || undefined });
        if (played.captured) score += values[played.captured] * 10;
        if (trial.inCheck()) score += 5;
        if (played.promotion) score += values[played.promotion];
      }
    } catch {}
    return { m, score };
  }).sort((a, b) => b.score - a.score);
  const m = scored[0].m;
  return m.from + m.to + (m.promotion || '');
}
function chooseCardTargetForAi(cards, fen){
  const validTargets = cards.validTargets || [];
  const validPairs = cards.validPairs || [];
  if (cards.card === 'swap' || cards.card === 'swapOpp') {
    if (!validPairs.length) return null;
    return validPairs[Math.floor(Math.random() * validPairs.length)];
  }
  if (!validTargets.length) return null;
  if (cards.phase === 'king_escape') {
    return [validTargets[Math.floor(Math.random() * validTargets.length)]];
  }
  if (cards.card === 'bomb' || cards.card === 'shield' || cards.card === 'freeze') {
    const map = boardMapOf(fen);
    const values = { p:1, n:3, b:3, r:5, q:9, k:0 };
    const sorted = [...validTargets].sort((a, b) =>
      (values[map[b]?.type] || 0) - (values[map[a]?.type] || 0));
    // Mostly protect/freeze the most valuable piece, with some variety.
    return [sorted[Math.random() < 0.75 ? 0 : Math.floor(Math.random() * sorted.length)]];
  }
  if (cards.card === 'promote') {
    // Promote the most advanced pawn.
    const sorted = [...validTargets].sort((a, b) =>
      Math.abs(Number(b[1]) - 4.5) - Math.abs(Number(a[1]) - 4.5));
    return [sorted[0]];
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
  document.title = t('seoTitle');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', t('seoDescription'));
  if (location.pathname === '/' || location.pathname === '/index.html') {
    const url = new URL(location.href);
    if (settings.lang === 'en') url.searchParams.set('lang', 'en'); else url.searchParams.delete('lang');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = 'https://chess-platform-qrvk.onrender.com/' + (settings.lang === 'en' ? '?lang=en' : '');
  }
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('.pts-badge[data-pts]').forEach((el) => { el.innerHTML = crownCoin('small') + ' ' + escapeHtml(t('pointsBadge').replace('{n}', el.dataset.pts)); });
  $('#langBtn').textContent = settings.lang === 'ar' ? 'English' : 'العربية';
  document.body.dataset.theme = settings.theme;
  document.body.dataset.pieces = settings.pieceSet;
  const versionEl = $('#versionLabel');
  if (versionEl) versionEl.textContent = t('versionLabel') + ' ' + APP_VERSION;
  refreshAccountButton();
  document.body.classList.toggle('no-anim', !settings.animations);
  refreshInstallButton();
  refreshUpdateBanner();
  if (mode) renderGame();
}

/* ============ cosmetics / abilities ============ */
const storeItemById = (id) => storeCatalog.find((x) => x.id === id) || null;
async function loadStoreCatalog(){
  if (storeCatalog.length) return storeCatalog;
  try {
    const r = await fetch('/api/store/catalog', { cache:'no-store' });
    const data = await r.json();
    if (data.ok) storeCatalog = data.items || [];
  } catch {}
  return storeCatalog;
}
function cosmeticsFor(color){
  if (mode === 'friend' && friend?.state?.seats?.[color]) return friend.state.seats[color].cosmetics || {};
  if (mode === 'computer' && color === myColor) return account?.user?.cosmetics || {};
  return {};
}
function abilityFor(color, piece){
  const item = storeItemById(cosmeticsFor(color)[piece]);
  return item && item.piece === piece ? item.ability : null;
}
function kingAbilityUsedFor(color){
  if (mode === 'friend') return !!friend?.state?.seats?.[color]?.kingAbilityUsed;
  return color === myColor ? localKingAbilityUsed : false;
}
function abilityMovesLocal(color){
  if (color !== myColor || myRole === 'spectator') return [];
  const pawnAbility = abilityFor(color, 'p');
  const kingAbility = abilityFor(color, 'k');
  if (!pawnAbility && !kingAbility) return [];
  const effects = currentGameMode === 'cards' ? (currentCards()?.effects || []) : [];
  const map = boardMapOf(chess.fen());
  const dir = color === 'w' ? 1 : -1;
  const out = [];
  const tryAdd = (from, to, piece, ability, captured) => {
    const trial = { ...map };
    if (ability === 'kingSwap') { trial[from] = map[to]; trial[to] = map[from]; }
    else { delete trial[from]; trial[to] = map[from]; }
    const fen = fenFromBoardMap(trial, chess.fen(), { turn:otherColor(color), enPassant:'-' });
    if (!isCheckForFen(fen, color)) {
      out.push({ color, piece, from, to, san:`${from}-${to}✨`, flags:'ability', captured:captured || null, promotion:null, ability });
    }
  };
  for (const [sq, piece] of Object.entries(map)) {
    if (piece.color !== color) continue;
    if (effects.some((e) => e.kind === 'freeze' && e.square === sq)) continue;
    const [x, y] = sqXY(sq);
    if (piece.type === 'p' && pawnAbility) {
      if (pawnAbility === 'sideways') for (const dx of [-1,1]) {
        const to = x+dx >= 0 && x+dx < 8 ? xySq(x+dx, y) : null;
        if (to && !map[to]) tryAdd(sq, to, 'p', 'sideways');
      }
      if (pawnAbility === 'jumper') {
        const mid = xySq(x, y+dir), to = y+2*dir >= 0 && y+2*dir < 8 ? xySq(x, y+2*dir) : null;
        if (to && map[mid] && !map[to]) tryAdd(sq, to, 'p', 'jumper');
      }
      if (pawnAbility === 'backward') for (const dx of [-1,1]) {
        const to = x+dx >= 0 && x+dx < 8 && y-dir >= 0 && y-dir < 8 ? xySq(x+dx, y-dir) : null;
        const dest = to && map[to];
        if (dest && dest.color !== color && dest.type !== 'k' &&
            !effects.some((e) => e.kind === 'shield' && e.square === to)) {
          tryAdd(sq, to, 'p', 'backward', dest.type);
        }
      }
    }
    if (piece.type === 'k' && kingAbility && !kingAbilityUsedFor(color)) {
      if (kingAbility === 'cloak') {
        for (let dx=-2; dx<=2; dx++) for (let dy=-2; dy<=2; dy++) {
          if (Math.max(Math.abs(dx),Math.abs(dy)) !== 2) continue;
          const to = x+dx>=0 && x+dx<8 && y+dy>=0 && y+dy<8 ? xySq(x+dx,y+dy) : null;
          if (to && !map[to]) tryAdd(sq, to, 'k', 'cloak');
        }
      }
      if (kingAbility === 'kingSwap') {
        for (const [to, dest] of Object.entries(map)) {
          if (dest.color === color && dest.type !== 'k') tryAdd(sq, to, 'k', 'kingSwap');
        }
      }
    }
  }
  return out;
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
  const cardTargets = cards && ['resolving','last_chance_resolving','king_escape'].includes(cards.phase)
    ? (cards.validTargets || []) : [];
  const portalSquares = cards && cards.portals ? cards.portals.squares : [];
  const fogged = iAmFogged();
  const fogVisible = fogged ? fogVisibleSquaresOf(boardMapOf(chess.fen()), myColor) : null;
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
      if (portalSquares.includes(name)) sq.classList.add('portal');
      if (currentGameMode === 'koth' && CENTER_SQUARES.includes(name)) sq.classList.add('center-sq');
      const escapeState = mode === 'friend' ? friend?.state?.kingEscape : localKingEscape;
      if (escapeState && escapeState.color === myColor && (escapeState.targets || []).includes(name)) sq.classList.add('card-target');
      // half-board decoration: ranks 1-4 belong to White, 5-8 to Black
      const decorOwner = rank < 4 ? 'w' : 'b';
      const decorItem = storeItemById(cosmeticsFor(decorOwner).decor);
      if (decorItem) {
        sq.classList.add('decor-half');
        sq.style.setProperty('--decor-hue', decorItem.hue);
        if ((decorOwner === 'w' && rank === 0 && file === 0) || (decorOwner === 'b' && rank === 7 && file === 7)) {
          const dm = document.createElement('span');
          dm.className = 'decor-mark'; dm.textContent = decorItem.icon;
          sq.appendChild(dm);
        }
      }
      if (fogged && !fogVisible.has(name)) sq.classList.add('fogged');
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
      if (portalSquares.includes(name)) {
        const portalMark = document.createElement('span');
        portalMark.className = 'portal-mark';
        portalMark.textContent = '🌀';
        sq.appendChild(portalMark);
      }
      const hiddenByFog = fogged && piece && piece.color !== myColor && !fogVisible.has(name);
      if (piece && !hiddenByFog) {
        const p = document.createElement('span');
        p.className = 'piece ' + piece.color;
        p.textContent = GLYPH[piece.type];
        p.dataset.square = name;
        const outfit = storeItemById(cosmeticsFor(piece.color)[piece.type]);
        if (outfit) {
          p.classList.add('outfit');
          p.style.setProperty('--outfit-hue', outfit.hue);
          p.title = settings.lang === 'ar' ? outfit.nameAr : outfit.nameEn;
          const ob = document.createElement('span');
          ob.className = 'outfit-badge'; ob.textContent = outfit.icon;
          sq.appendChild(ob);
        }
        sq.appendChild(p);
        if (piece.type === 'k' && cards && cards.kingShield && cards.kingShield[piece.color]) {
          const badge = document.createElement('span');
          badge.className = 'effect-badge king-shield';
          badge.textContent = '🛡️';
          badge.title = t('kingShieldBadge');
          badge.setAttribute('aria-label', badge.title);
          sq.appendChild(badge);
        }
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
const CARD_TYPES = ['extra','shield','freeze','swap','revive','bomb','steal','promote','storm','kingShield','swapOpp','fog','portals'];
const CARD_ICONS = { extra:'➕', shield:'🛡️', freeze:'❄️', swap:'🔀', revive:'♟︎', bomb:'💣', steal:'🧲',
  promote:'👑', storm:'🌀', kingShield:'👑🛡️', swapOpp:'🔄', fog:'🌫️', portals:'🌀' };
const INSTANT_CARDS = ['extra','steal','storm','kingShield','fog','portals'];
const RESCUE_TARGET_CARDS = ['bomb','freeze','swap','swapOpp','revive'];
function freshDiceState(){ return { phase:'awaiting_roll', turnColor:'w', value:null, remaining:0, rollId:0 }; }
function freshCardsState(){
  return { phase:'awaiting_draw', turnColor:'w', card:null, originalCard:null, converted:false,
    remaining:0, drawId:0, target:null, targets:null, effects:[], lastEvent:null,
    kingShield:{ w:false, b:false }, pendingSteals:[], fog:null, portals:null, lastChance:null,
    validTargets:[], validPairs:[] };
}
function freshCaptured(){ return { w:{p:0,n:0,b:0,r:0,q:0}, b:{p:0,n:0,b:0,r:0,q:0} }; }
const VARIANT_MODES = ['koth','threecheck','chess960'];
const CENTER_SQUARES = ['d4','e4','d5','e5'];
function random960Arrangement(){
  const squares = new Array(8).fill(null);
  const dark = [0,2,4,6], light = [1,3,5,7];
  squares[dark[Math.floor(Math.random() * 4)]] = 'b';
  squares[light[Math.floor(Math.random() * 4)]] = 'b';
  const empty = () => squares.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  let e = empty(); squares[e[Math.floor(Math.random() * e.length)]] = 'q';
  for (let n = 0; n < 2; n++) { e = empty(); squares[e[Math.floor(Math.random() * e.length)]] = 'n'; }
  e = empty(); squares[e[0]] = 'r'; squares[e[1]] = 'k'; squares[e[2]] = 'r';
  return squares.join('');
}
function fen960(arr){ return `${arr}/pppppppp/8/8/8/8/PPPPPPPP/${arr.toUpperCase()} w - - 0 1`; }
function castling960Of(arr){
  const files = 'abcdefgh';
  const king = files[arr.indexOf('k')];
  const rooks = [...arr].map((c, i) => (c === 'r' ? files[i] : null)).filter(Boolean);
  return { w:{ king:king + '1', qRook:rooks[0] + '1', kRook:rooks[1] + '1' },
           b:{ king:king + '8', qRook:rooks[0] + '8', kRook:rooks[1] + '8' } };
}
function freshVariantState(modeName){
  if (!VARIANT_MODES.includes(modeName)) return null;
  if (modeName === 'chess960') {
    const arr = random960Arrangement();
    return { checks:{ w:0, b:0 }, arrangement:arr, startFen:fen960(arr), castling:castling960Of(arr) };
  }
  return { checks:{ w:0, b:0 }, arrangement:null, startFen:START_FEN, castling:null };
}
/** Legal 960 castling options (canonical: king -> rook square). */
function castling960MovesLocal(color){
  if (currentGameMode !== 'chess960' || !variantState || !variantState.castling) return [];
  const rights = variantState.castling[color];
  if (!rights || !rights.king) return [];
  const map = boardMapOf(chess.fen());
  const rank = color === 'w' ? '1' : '8';
  const kingSq = kingSquareOfMap(map, color);
  if (!kingSq || kingSq !== rights.king) return [];
  if (isSquareAttackedBy(map, kingSq, otherColor(color))) return [];
  const out = [];
  for (const side of ['k','q']) {
    const rookSq = side === 'k' ? rights.kRook : rights.qRook;
    if (!rookSq) continue;
    const rook = map[rookSq];
    if (!rook || rook.type !== 'r' || rook.color !== color) continue;
    const kingTo = (side === 'k' ? 'g' : 'c') + rank;
    const rookTo = (side === 'k' ? 'f' : 'd') + rank;
    const between = (a, b) => {
      const x1 = a.charCodeAt(0) - 97, x2 = b.charCodeAt(0) - 97, list = [];
      for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) list.push('abcdefgh'[x] + rank);
      return list;
    };
    const mustEmpty = new Set([...between(kingSq, kingTo), ...between(rookSq, rookTo)]);
    mustEmpty.delete(kingSq); mustEmpty.delete(rookSq);
    if ([...mustEmpty].some((sq) => map[sq])) continue;
    if (between(kingSq, kingTo).some((sq) => isSquareAttackedBy(map, sq, otherColor(color)))) continue;
    out.push({ from:kingSq, to:rookSq, kingTo, rookTo, side, color, piece:'k', flags:side, san:side === 'k' ? 'O-O' : 'O-O-O', captured:null });
  }
  return out;
}
function strip960RightsLocal(color, move){
  if (currentGameMode !== 'chess960' || !variantState || !variantState.castling) return;
  for (const c of ['w','b']) {
    const r = variantState.castling[c];
    if (!r) continue;
    if (c === color && move.piece === 'k') { r.king = null; r.kRook = null; r.qRook = null; continue; }
    const capSq = capturedSquareOf(move);
    if (r.kRook && (move.from === r.kRook || capSq === r.kRook)) r.kRook = null;
    if (r.qRook && (move.from === r.qRook || capSq === r.qRook)) r.qRook = null;
  }
}
/** FEN for Stockfish: 960 castling rights as rook files (Shredder-FEN). */
function engineFen(){
  if (currentGameMode !== 'chess960' || !variantState || !variantState.castling) return chess.fen();
  const parts = chess.fen().split(' ');
  let rights = '';
  const w = variantState.castling.w, b = variantState.castling.b;
  if (w.king && w.kRook) rights += w.kRook[0].toUpperCase();
  if (w.king && w.qRook) rights += w.qRook[0].toUpperCase();
  if (b.king && b.kRook) rights += b.kRook[0];
  if (b.king && b.qRook) rights += b.qRook[0];
  parts[2] = rights || '-';
  return parts.join(' ');
}
function allLegalMovesLocal(){
  const escape = mode === 'friend' ? friend?.state?.kingEscape : localKingEscape;
  if (escape && escape.color === myColor) {
    const kingSq = findKing(myColor);
    return (escape.targets || safeKingSquaresOf(chess.fen(), myColor))
      .map((to) => ({ color:myColor, piece:'k', from:kingSq, to, san:`♚${kingSq}-${to}🛡️`, flags:'ability', captured:null, promotion:null, ability:'kingShieldOutfit' }));
  }
  const effects = currentGameMode === 'cards' ? (currentCards()?.effects || []) : [];
  const moves = constrainedMoves(chess, effects);
  if (chess.turn() === myColor) moves.push(...abilityMovesLocal(myColor));
  if (currentGameMode === 'chess960' && chess.turn()) {
    for (const m of castling960MovesLocal(chess.turn())) moves.push(m);
  }
  return moves;
}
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
  const filter = (moves, realMap) => moves.filter((m) => {
    if (m.captured === 'k') return false;
    if (effects.some((e) => e.kind === 'freeze' && e.color === m.color && e.square === m.from)) return false;
    const capSq = capturedSquareOf(m);
    const capturedType = m.captured || (realMap && realMap[capSq] && realMap[capSq].color !== m.color ? realMap[capSq].type : null);
    if (capturedType && effects.some((e) => e.kind === 'shield' && e.color !== m.color && e.square === capSq)) return false;
    return true;
  });
  if (chessObj.inCheck()) {
    const color = chessObj.turn();
    const attackers = attackerSquaresOf(chessObj.fen(), color);
    const lift = new Set(effects.filter((e) => e.kind === 'freeze' && e.liftsCheck && e.color === otherColor(color)).map((e) => e.square));
    if (attackers.length && attackers.every((sq) => lift.has(sq))) {
      const map = boardMapOf(chessObj.fen());
      const realMap = { ...map };
      for (const sq of attackers) delete map[sq];
      try {
        const moves = new Chess(fenFromBoardMap(map, chessObj.fen(), { castling:'-', enPassant:'-' }))
          .moves({ verbose:true }).map((m) => {
            const capSq = capturedSquareOf(m);
            const real = realMap[capSq];
            return real && real.color !== m.color && !m.captured ? { ...m, captured:real.type } : m;
          });
        return filter(moves, realMap);
      } catch {}
    }
  }
  return filter(chessObj.moves({ verbose:true }), null);
}
function isCheckForFen(fen, color){
  const parts = fen.split(' '); parts[1] = color; parts[3] = '-';
  try { return new Chess(parts.join(' ')).inCheck(); } catch { return false; }
}
const sqXY = (sq) => [sq.charCodeAt(0) - 97, Number(sq[1]) - 1];
const xySq = (x, y) => FILES[x] + (y + 1);
function isSquareAttackedBy(map, square, byColor){
  const [x, y] = sqXY(square);
  const at = (dx, dy) => {
    const nx = x + dx, ny = y + dy;
    return nx >= 0 && nx < 8 && ny >= 0 && ny < 8 ? map[xySq(nx, ny)] : null;
  };
  const pawnDy = byColor === 'w' ? -1 : 1;
  for (const dx of [-1, 1]) { const pc = at(dx, pawnDy); if (pc && pc.color === byColor && pc.type === 'p') return true; }
  for (const [dx, dy] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]) {
    const pc = at(dx, dy); if (pc && pc.color === byColor && pc.type === 'n') return true;
  }
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    if (!dx && !dy) continue;
    const pc = at(dx, dy); if (pc && pc.color === byColor && pc.type === 'k') return true;
  }
  for (const { dirs, types } of [
    { dirs:[[1,0],[-1,0],[0,1],[0,-1]], types:['r','q'] },
    { dirs:[[1,1],[1,-1],[-1,1],[-1,-1]], types:['b','q'] },
  ]) {
    for (const [dx, dy] of dirs) {
      let nx = x + dx, ny = y + dy;
      while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
        const pc = map[xySq(nx, ny)];
        if (pc) { if (pc.color === byColor && types.includes(pc.type)) return true; break; }
        nx += dx; ny += dy;
      }
    }
  }
  return false;
}
function kingSquareOfMap(map, color){
  return Object.keys(map).find((sq) => map[sq].type === 'k' && map[sq].color === color) || null;
}
function pieceAttacksSquare(map, from, to){
  const piece = map[from];
  if (!piece || from === to) return false;
  const [x1, y1] = sqXY(from), [x2, y2] = sqXY(to);
  const dx = x2 - x1, dy = y2 - y1;
  if (piece.type === 'p') return Math.abs(dx) === 1 && dy === (piece.color === 'w' ? 1 : -1);
  if (piece.type === 'n') return (Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1);
  if (piece.type === 'k') return Math.max(Math.abs(dx), Math.abs(dy)) === 1;
  const straight = dx === 0 || dy === 0, diagonal = Math.abs(dx) === Math.abs(dy);
  if (piece.type === 'r' && !straight) return false;
  if (piece.type === 'b' && !diagonal) return false;
  if (piece.type === 'q' && !straight && !diagonal) return false;
  const stepX = Math.sign(dx), stepY = Math.sign(dy);
  let nx = x1 + stepX, ny = y1 + stepY;
  while (nx !== x2 || ny !== y2) { if (map[xySq(nx, ny)]) return false; nx += stepX; ny += stepY; }
  return true;
}
function attackerSquaresOf(fen, color){
  const map = boardMapOf(fen);
  const kingSq = kingSquareOfMap(map, color);
  if (!kingSq) return [];
  return Object.keys(map).filter((sq) => map[sq].color === otherColor(color) && pieceAttacksSquare(map, sq, kingSq)).sort();
}
function safeKingSquaresOf(fen, color){
  const map = boardMapOf(fen);
  const kingSq = kingSquareOfMap(map, color);
  if (!kingSq) return [];
  const out = [];
  for (const file of FILES) for (let rank = 1; rank <= 8; rank++) {
    const sq = file + rank;
    if (map[sq]) continue;
    const trial = { ...map };
    delete trial[kingSq];
    trial[sq] = { type:'k', color };
    if (!isSquareAttackedBy(trial, sq, otherColor(color))) out.push(sq);
  }
  return out;
}
function fogVisibleSquaresOf(map, color){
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
/** Am I the fogged player right now? Friend mode: server already filters
 *  the FEN; local computer mode: hide in the UI. Fog lifts for rescue. */
function iAmFogged(){
  const c = currentCards();
  if (currentGameMode !== 'cards' || !c || !c.fog) return false;
  if (c.fog.forColor !== myColor || c.turnColor !== myColor) return false;
  return !['last_chance_draw','last_chance_resolving','king_escape'].includes(c.phase);
}
function swapOppPairsLocal(map, frozenSq, shieldSq, noCheckAfter){
  const color = cardsState.turnColor, opp = otherColor(color);
  const own = Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !frozenSq.has(sq)).sort();
  const theirs = Object.keys(map).filter((sq) => map[sq].color === opp && map[sq].type !== 'k' && !frozenSq.has(sq) && !shieldSq.has(sq)).sort();
  const pairs = [];
  for (const a of own) for (const b of theirs) {
    if (map[a].type !== map[b].type) continue;
    if (map[a].type === 'p' && (a[1] === '1' || a[1] === '8' || b[1] === '1' || b[1] === '8')) continue;
    if (noCheckAfter({ ...map, [a]:map[b], [b]:map[a] })) pairs.push([a, b]);
  }
  return pairs;
}
function localCardValidTargets(){
  if (!cardsState || !cardsState.card) return { targets:[], pairs:[] };
  const color = cardsState.turnColor, opp = otherColor(color);
  const map = boardMapOf(chess.fen());
  const frozenSq = new Set(cardsState.effects.filter((e) => e.kind === 'freeze').map((e) => e.square));
  const shieldSq = new Set(cardsState.effects.filter((e) => e.kind === 'shield').map((e) => e.square));
  const card = cardsState.card, phase = cardsState.phase;
  const noCheckAfter = (trial) => {
    const fen = fenFromBoardMap(trial, chess.fen(), { enPassant:'-' });
    return !isCheckForFen(fen, color) && !isCheckForFen(fen, opp);
  };
  if (phase === 'king_escape') return { targets:safeKingSquaresOf(chess.fen(), color), pairs:[] };
  if (phase === 'last_chance_resolving') {
    if (card === 'bomb' || card === 'freeze') return { targets:attackerSquaresOf(chess.fen(), color), pairs:[] };
    if (card === 'swap') {
      const own = Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !frozenSq.has(sq)).sort();
      const pairs = [];
      for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) {
        const a = own[i], b = own[j];
        if ((map[a].type === 'p' && (b[1] === '1' || b[1] === '8')) ||
            (map[b].type === 'p' && (a[1] === '1' || a[1] === '8'))) continue;
        if (noCheckAfter({ ...map, [a]:map[b], [b]:map[a] })) pairs.push([a, b]);
      }
      return { targets:[...new Set(pairs.flat())].sort(), pairs };
    }
    if (card === 'swapOpp') {
      const pairs = swapOppPairsLocal(map, frozenSq, shieldSq, noCheckAfter);
      return { targets:[...new Set(pairs.flat())].sort(), pairs };
    }
    if (card === 'revive') {
      if (!capturedLocal[opp].p) return { targets:[], pairs:[] };
      const rank = color === 'w' ? '2' : '7', targets = [];
      for (const file of FILES) {
        const sq = file + rank;
        if (map[sq]) continue;
        if (noCheckAfter({ ...map, [sq]:{ type:'p', color } })) targets.push(sq);
      }
      return { targets, pairs:[] };
    }
    return { targets:[], pairs:[] };
  }
  if (card === 'shield') return { targets:Object.keys(map).filter((sq) => map[sq].color === color && map[sq].type !== 'k' && !shieldSq.has(sq)).sort(), pairs:[] };
  if (card === 'freeze') return { targets:Object.keys(map).filter((sq) => map[sq].color === opp && map[sq].type !== 'k' && !frozenSq.has(sq)).sort(), pairs:[] };
  if (card === 'bomb') {
    return { targets:Object.keys(map).filter((sq) => {
      if (map[sq].color !== opp || map[sq].type === 'k' || map[sq].type === 'q' || shieldSq.has(sq)) return false;
      const trial = { ...map }; delete trial[sq];
      return noCheckAfter(trial);
    }).sort(), pairs:[] };
  }
  if (card === 'promote') {
    return { targets:Object.keys(map).filter((sq) => {
      if (map[sq].color !== color || map[sq].type !== 'p') return false;
      return !isCheckForFen(fenFromBoardMap({ ...map, [sq]:{ type:'q', color } }, chess.fen(), { enPassant:'-' }), opp);
    }).sort(), pairs:[] };
  }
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
      if (noCheckAfter({ ...map, [a]:map[b], [b]:map[a] })) pairs.push([a, b]);
    }
    return { targets:[...new Set(pairs.flat())].sort(), pairs };
  }
  if (card === 'swapOpp') {
    const pairs = swapOppPairsLocal(map, frozenSq, shieldSq, noCheckAfter);
    return { targets:[...new Set(pairs.flat())].sort(), pairs };
  }
  return { targets:[], pairs:[] };
}
function refreshLocalCardTargets(){
  if (!cardsState) return;
  const valid = ['resolving','last_chance_resolving','king_escape'].includes(cardsState.phase)
    ? localCardValidTargets() : { targets:[], pairs:[] };
  if (iAmFogged()) {
    const map = boardMapOf(chess.fen());
    const visible = fogVisibleSquaresOf(map, myColor);
    const keep = (sq) => visible.has(sq) || !map[sq];
    cardsState.validTargets = valid.targets.filter(keep);
    cardsState.validPairs = valid.pairs.filter(([a, b]) => keep(a) && keep(b));
  } else {
    cardsState.validTargets = valid.targets;
    cardsState.validPairs = valid.pairs;
  }
}
function expireLocalCardEffects(endingTurnSeq){
  if (!cardsState) return;
  cardsState.effects = cardsState.effects.filter((e) => e.expiresAfterTurnSeq > endingTurnSeq);
  if (cardsState.fog && cardsState.fog.expiresAfterTurnSeq <= endingTurnSeq) cardsState.fog = null;
}
function stormShuffleLocal(){
  const map = boardMapOf(chess.fen());
  const kings = {}, pieces = [];
  for (const sq of Object.keys(map)) {
    if (map[sq].type === 'k') kings[sq] = map[sq];
    else pieces.push({ from:sq, piece:map[sq] });
  }
  const rand = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  for (let attempt = 0; attempt < 300; attempt++) {
    const order = [...pieces];
    for (let i = order.length - 1; i > 0; i--) {
      const j = rand(i + 1);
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
      if (candidates.length) dest = candidates[rand(candidates.length)];
      else if (!next[from]) dest = from;
      else { failed = true; break; }
      next[dest] = piece;
      assignment.set(from, dest);
    }
    if (failed) continue;
    const fen = fenFromBoardMap(next, chess.fen(), { castling:'-', enPassant:'-' });
    if (isCheckForFen(fen, 'w') || isCheckForFen(fen, 'b')) continue;
    let moved = 0;
    for (const [from, dest] of assignment) if (from !== dest) moved++;
    for (const e of cardsState.effects) if (assignment.has(e.square)) e.square = assignment.get(e.square);
    chess = new Chess(fenFromBoardMap(next, chess.fen(), {
      castling:'-', enPassant:'-', halfmove:Number(chess.fen().split(' ')[4] || 0) + 1,
    }));
    return moved;
  }
  return 0;
}
function advanceLocalCardsTurn(color, oppInCheck){
  const endingTurnSeq = localTurnSeq;
  expireLocalCardEffects(endingTurnSeq);
  localTurnSeq++;
  let nextColor = otherColor(color);
  const stealIdx = cardsState.pendingSteals.findIndex((st) =>
    st.skipColor === nextColor && !(st.stealTurnSeq === endingTurnSeq && oppInCheck));
  if (stealIdx >= 0) {
    cardsState.pendingSteals.splice(stealIdx, 1);
    nextColor = color;
    for (const e of cardsState.effects) e.expiresAfterTurnSeq++;
    if (cardsState.fog) cardsState.fog.expiresAfterTurnSeq++;
    cardsState.lastEvent = { type:'stealSkip', color, skipped:otherColor(color) };
    chess = new Chess(flipFenTurn(chess.fen(), true, color === 'b' ? -1 : 0));
  }
  cardsState.phase = 'awaiting_draw'; cardsState.card = null; cardsState.originalCard = null;
  cardsState.converted = false; cardsState.remaining = 0; cardsState.target = null; cardsState.targets = null;
  cardsState.turnColor = nextColor;
  cardsState.lastChance = null;
  refreshLocalCardTargets();
  maybeEnterLocalMateFlow();
  return nextColor;
}
function finishLocalCardsPass(color){
  cardsState.lastEvent = { type:'frozenPass', color };
  const parts = chess.fen().split(' ');
  parts[1] = otherColor(color); parts[3] = '-';
  if (color === 'b') parts[5] = String(Number(parts[5] || 1) + 1);
  chess = new Chess(parts.join(' '));
  advanceLocalCardsTurn(color, false);
  if (cardsState.phase === 'awaiting_draw') cardsState.lastEvent = { type:'frozenPass', color };
}
function isLocalMated(color){
  return chess.turn() === color && chess.inCheck() &&
    constrainedMoves(chess, cardsState.effects).length === 0;
}
function enterLocalMateFlow(color){
  cardsState.pendingSteals = [];
  cardsState.turnColor = color;
  cardsState.remaining = 0;
  if (color === myColor && abilityFor(myColor, 'k') === 'kingShieldOutfit' &&
      !localKingAbilityUsed && safeKingSquaresOf(chess.fen(), color).length) {
    localKingAbilityUsed = true;
    cardsState.phase = 'king_escape';
    cardsState.card = 'kingShield'; cardsState.originalCard = 'kingShield';
    cardsState.converted = false; cardsState.target = null; cardsState.targets = null;
    cardsState.lastChance = { color, via:'outfit', card:'kingShield' };
    cardsState.lastEvent = { type:'kingShieldTrigger', color, outfit:true };
    refreshLocalCardTargets();
    return true;
  }
  if (cardsState.kingShield[color]) {
    cardsState.kingShield[color] = false;
    if (safeKingSquaresOf(chess.fen(), color).length) {
      cardsState.phase = 'king_escape';
      cardsState.card = 'kingShield'; cardsState.originalCard = 'kingShield';
      cardsState.converted = false; cardsState.target = null; cardsState.targets = null;
      cardsState.lastChance = { color, via:'shield', card:'kingShield' };
      cardsState.lastEvent = { type:'kingShieldTrigger', color };
      refreshLocalCardTargets();
      return true;
    }
    cardsState.lastEvent = { type:'kingShieldFailed', color };
  }
  cardsState.phase = 'last_chance_draw';
  cardsState.card = null; cardsState.originalCard = null; cardsState.converted = false;
  cardsState.target = null; cardsState.targets = null;
  cardsState.lastChance = { color, via:'card', card:null };
  if (!cardsState.lastEvent || cardsState.lastEvent.type !== 'kingShieldFailed') {
    cardsState.lastEvent = { type:'lastChance', color };
  }
  refreshLocalCardTargets();
  return true;
}
function maybeEnterLocalMateFlow(){
  if (currentGameMode !== 'cards' || !cardsState || computerOver) return false;
  if (cardsState.phase !== 'awaiting_draw') return false;
  if (!isLocalMated(cardsState.turnColor)) return false;
  return enterLocalMateFlow(cardsState.turnColor);
}
function evaluateLocalRescue(color){
  if (chess.inCheck() && constrainedMoves(chess, cardsState.effects).length === 0) {
    cardsState.lastEvent = { type:'lastChanceFailed', color, card:cardsState.card };
    computerOver = { winner:otherColor(color), reason:'checkmate' };
    cardsState.remaining = 0;
    refreshLocalCardTargets();
    return false;
  }
  if (!chess.inCheck() && chess.moves().length === 0) {
    computerOver = { winner:null, reason:'stalemate' };
    cardsState.remaining = 0;
    refreshLocalCardTargets();
    return false;
  }
  cardsState.phase = 'awaiting_draw'; cardsState.card = null; cardsState.originalCard = null;
  cardsState.converted = false; cardsState.remaining = 0; cardsState.target = null; cardsState.targets = null;
  cardsState.turnColor = color;
  cardsState.lastChance = null;
  cardsState.lastEvent = { type:'rescued', color };
  refreshLocalCardTargets();
  return true;
}
function evaluateLocalCards(){
  if (currentGameMode !== 'cards' || !cardsState || cardsState.phase !== 'moving' || computerOver) return false;
  const color = cardsState.turnColor;
  if (chess.turn() !== color) return false;
  if (constrainedMoves(chess, cardsState.effects).length > 0) return false;
  if (chess.inCheck()) return enterLocalMateFlow(color);
  if (chess.moves().length === 0) {
    computerOver = { winner:null, reason:'stalemate' };
    cardsState.remaining = 0;
    return true;
  }
  finishLocalCardsPass(color);
  return true;
}
function drawLocalCard(){
  const color = cardsState.turnColor, opp = otherColor(color);
  const originalCard = CARD_TYPES[crypto.getRandomValues(new Uint32Array(1))[0] % CARD_TYPES.length];
  let card = originalCard, converted = false;
  if (cardsState.phase === 'last_chance_draw') {
    cardsState.card = card; cardsState.originalCard = originalCard; cardsState.converted = false;
    cardsState.target = null; cardsState.targets = null; cardsState.remaining = 0;
    cardsState.drawId++;
    cardsState.lastChance = { color, via:'card', card };
    localMoves.push({ kind:'card', color, from:null, to:null, san:`{last-chance card ${card}}`,
      card, originalCard, converted:false, targets:null, turnSeq:localTurnSeq, turnEnded:false });
    if (card === 'storm') {
      const moved = stormShuffleLocal();
      cardsState.lastEvent = { type:'storm', color, moved, lastChance:true };
      evaluateLocalRescue(color);
    } else if (card === 'kingShield' || card === 'portals') {
      if (safeKingSquaresOf(chess.fen(), color).length) {
        cardsState.phase = 'king_escape';
        cardsState.lastEvent = { type:'lastChanceEscape', color, card };
      } else {
        cardsState.lastEvent = { type:'lastChanceFailed', color, card };
        computerOver = { winner:opp, reason:'checkmate' };
      }
    } else if (RESCUE_TARGET_CARDS.includes(card)) {
      refreshLocalCardTargetsForPhase('last_chance_resolving');
      if (cardsState.validTargets.length) {
        cardsState.phase = 'last_chance_resolving';
        cardsState.lastEvent = { type:'lastChanceResolving', color, card };
      } else {
        cardsState.lastEvent = { type:'lastChanceFailed', color, card };
        computerOver = { winner:opp, reason:'checkmate' };
      }
    } else {
      cardsState.lastEvent = { type:'lastChanceFailed', color, card };
      computerOver = { winner:opp, reason:'checkmate' };
    }
    refreshLocalCardTargets();
    return cardsState;
  }
  cardsState.card = card; cardsState.originalCard = originalCard;
  cardsState.target = null; cardsState.targets = null;
  if (card === 'kingShield' && cardsState.kingShield[color]) {
    card = 'extra'; converted = true; cardsState.card = card;
  } else if (card === 'portals') {
    const map = boardMapOf(chess.fen());
    let empty = 0;
    for (const file of FILES) for (let rank = 1; rank <= 8; rank++) if (!map[file + rank]) empty++;
    if (empty < 2) { card = 'extra'; converted = true; cardsState.card = card; }
  } else if (!INSTANT_CARDS.includes(card)) {
    const valid = localCardValidTargets();
    let targets = valid.targets;
    if (iAmFogged()) {
      const map = boardMapOf(chess.fen());
      const visible = fogVisibleSquaresOf(map, color);
      targets = targets.filter((sq) => visible.has(sq) || !map[sq]);
      if (valid.pairs.length &&
          !valid.pairs.some(([a, b]) => (visible.has(a) || !map[a]) && (visible.has(b) || !map[b]))) {
        targets = [];
      }
    }
    if (!targets.length) { card = 'extra'; converted = true; cardsState.card = card; }
  }
  cardsState.converted = converted;
  cardsState.remaining = card === 'extra' ? 2 : 1;
  cardsState.phase = INSTANT_CARDS.includes(card) ? 'moving' : 'resolving';
  cardsState.drawId++;
  cardsState.lastEvent = { type:'draw', color, card, originalCard, converted };
  localMoves.push({ kind:'card', color, from:null, to:null,
    san:`{card ${card}${converted ? ' (converted from ' + originalCard + ')' : ''}}`,
    card, originalCard, converted, targets:null, turnSeq:localTurnSeq, turnEnded:false });
  if (card === 'steal') {
    cardsState.pendingSteals.push({ skipColor:opp, stealTurnSeq:localTurnSeq, byColor:color });
    cardsState.lastEvent = { type:'steal', color, card, originalCard, converted };
  } else if (card === 'storm') {
    const moved = stormShuffleLocal();
    cardsState.lastEvent = { type:'storm', color, card, originalCard, converted, moved };
  } else if (card === 'kingShield') {
    cardsState.kingShield[color] = true;
    cardsState.lastEvent = { type:'kingShieldStored', color, card, originalCard, converted };
  } else if (card === 'fog') {
    cardsState.fog = { forColor:opp, createdTurnSeq:localTurnSeq, expiresAfterTurnSeq:localTurnSeq + 1 };
    cardsState.lastEvent = { type:'fog', color, card, originalCard, converted, forColor:opp };
  } else if (card === 'portals') {
    const map = boardMapOf(chess.fen());
    const empty = [];
    for (const file of FILES) for (let rank = 1; rank <= 8; rank++) if (!map[file + rank]) empty.push(file + rank);
    const rand = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
    const i = rand(empty.length);
    let j = rand(empty.length - 1);
    if (j >= i) j++;
    const squares = [empty[i], empty[j]];
    cardsState.portals = { squares, createdTurnSeq:localTurnSeq };
    cardsState.lastEvent = { type:'portals', color, card, originalCard, converted, squares };
  }
  refreshLocalCardTargets();
  evaluateLocalCards();
  return cardsState;
}
function refreshLocalCardTargetsForPhase(phase){
  const prev = cardsState.phase;
  cardsState.phase = phase;
  const valid = localCardValidTargets();
  cardsState.validTargets = valid.targets;
  cardsState.validPairs = valid.pairs;
  cardsState.phase = prev;
}
function resolveLocalCard(targets){
  const color = cardsState.turnColor, opp = otherColor(color), card = cardsState.card, phase = cardsState.phase;
  const valid = localCardValidTargets();
  const map = boardMapOf(chess.fen());
  const rookRights = { a1:'Q', h1:'K', a8:'q', h8:'k' };
  const stripRights = (castling, rights) => {
    let out = castling === '-' ? '' : castling;
    for (const r of rights) out = out.split(r).join('');
    return out || '-';
  };
  if (phase === 'king_escape') {
    const target = targets[0];
    if (!valid.targets.includes(target)) return null;
    const kingSq = kingSquareOfMap(map, color);
    const trial = { ...map };
    delete trial[kingSq];
    trial[target] = { type:'k', color };
    const castling = stripRights(chess.fen().split(' ')[2], color === 'w' ? 'KQ' : 'kq');
    chess = new Chess(fenFromBoardMap(trial, chess.fen(), {
      castling, enPassant:'-', halfmove:Number(chess.fen().split(' ')[4] || 0) + 1,
    }));
    cardsState.target = target; cardsState.targets = targets;
    cardsState.lastEvent = { type:'kingEscaped', color, card, targets };
    const entry = [...localMoves].reverse().find((m) => m.kind === 'card' && m.turnSeq === localTurnSeq && !m.targets);
    if (entry) { entry.targets = targets; entry.from = kingSq; entry.to = target; entry.san = `{king escape ${kingSq}-${target}}`; }
    evaluateLocalRescue(color);
    return targets;
  }
  if (card === 'swap' || card === 'swapOpp') {
    if (!valid.pairs.some(([x, y]) => (x === targets[0] && y === targets[1]) || (x === targets[1] && y === targets[0]))) return null;
    const [a, b] = targets;
    let castling = chess.fen().split(' ')[2];
    for (const sq of targets) if (rookRights[sq]) castling = stripRights(castling, rookRights[sq]);
    chess = new Chess(fenFromBoardMap({ ...map, [a]:map[b], [b]:map[a] }, chess.fen(), {
      castling, enPassant:'-', halfmove:Number(chess.fen().split(' ')[4] || 0) + 1,
    }));
    for (const e of cardsState.effects) {
      if (e.square === a) e.square = b;
      else if (e.square === b) e.square = a;
    }
  } else if (['shield','freeze','revive','bomb','promote'].includes(card)) {
    const target = targets[0];
    if (!valid.targets.includes(target)) return null;
    if (card === 'revive') {
      chess = new Chess(fenFromBoardMap({ ...map, [target]:{ type:'p', color } }, chess.fen(), { enPassant:'-', halfmove:0 }));
      capturedLocal[opp].p = Math.max(0, capturedLocal[opp].p - 1);
    } else if (card === 'bomb') {
      const piece = map[target];
      const trial = { ...map };
      delete trial[target];
      let castling = chess.fen().split(' ')[2];
      if (rookRights[target]) castling = stripRights(castling, rookRights[target]);
      chess = new Chess(fenFromBoardMap(trial, chess.fen(), { castling, enPassant:'-', halfmove:0 }));
      if (piece && capturedLocal[color][piece.type] !== undefined) capturedLocal[color][piece.type]++;
      cardsState.effects = cardsState.effects.filter((e) => e.square !== target);
    } else if (card === 'promote') {
      chess = new Chess(fenFromBoardMap({ ...map, [target]:{ type:'q', color } }, chess.fen(), { enPassant:'-', halfmove:0 }));
      for (const e of cardsState.effects) if (e.square === target) e.pieceType = 'q';
    } else {
      const piece = map[target];
      const rescueFreeze = card === 'freeze' && phase === 'last_chance_resolving';
      cardsState.effects.push({ kind:card, color:piece.color, square:target, pieceType:piece.type,
        createdTurnSeq:localTurnSeq, expiresAfterTurnSeq:localTurnSeq + 1,
        ...(rescueFreeze ? { liftsCheck:true } : {}) });
      const parts = chess.fen().split(' '); parts[3] = '-';
      parts[4] = String(Number(parts[4] || 0) + 1);
      chess = new Chess(parts.join(' '));
    }
  } else return null;
  cardsState.target = targets[0]; cardsState.targets = targets;
  const entry = [...localMoves].reverse().find((m) => m.kind === 'card' && m.turnSeq === localTurnSeq && !m.targets);
  if (entry) { entry.targets = targets; entry.from = targets[0]; entry.to = targets[1] || targets[0]; entry.san = `{card ${card} ${targets.join('-')}}`; }
  if (phase === 'last_chance_resolving') {
    cardsState.lastEvent = { type:'lastChanceResolved', color, card, targets };
    evaluateLocalRescue(color);
    return targets;
  }
  cardsState.phase = 'moving'; cardsState.remaining = 1;
  cardsState.lastEvent = { type:'resolved', color, card, targets };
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
  currentGameMode = ['dice','cards','koth','threecheck','chess960'].includes(gameMode) ? gameMode : 'classic';
  variantState = freshVariantState(currentGameMode);
  chess = new Chess(variantState ? variantState.startFen : START_FEN);
  celebratedFor = null;
  localMoves = []; localTurnSeq = 0;
  localPositionCounts = { [positionKeyOf(chess.fen())]: 1 };
  diceState = currentGameMode === 'dice' ? freshDiceState() : null;
  cardsState = currentGameMode === 'cards' ? freshCardsState() : null;
  capturedLocal = freshCaptured();
  diceFaceValue = null; diceAnimating = false; lastAnimatedRollId = 0;
  cardAnimating = false; lastAnimatedDrawId = 0; selectedCardTargets = [];
  undoSnapshots = [];
  localKingAbilityUsed = false; localKingEscape = null;
  computerGameId = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
  computerPointsClaimed = false; computerAward = null;
}
/** Apply one legal sub-move locally (computer mode). Mirrors server rules
 *  for Classic, Dice and Luck Cards (shield/freeze constraints included). */
function applyLocalSubmove(from, to, promotion){
  const color = chess.turn();
  const opp = otherColor(color);
  const isDice = currentGameMode === 'dice';
  const isCards = currentGameMode === 'cards';
  const isSequence = isDice || isCards;
  const effects = isCards && cardsState ? cardsState.effects : [];
  const wanted = constrainedMoves(chess, effects).find((m) => m.from === from && m.to === to &&
    (m.promotion || undefined) === (promotion || undefined));
  if (!wanted && currentGameMode === 'chess960') {
    const castle = castling960MovesLocal(color).find((m) => m.from === from && (m.to === to || m.kingTo === to));
    if (!castle) return null;
    const map = boardMapOf(chess.fen());
    delete map[castle.from]; delete map[castle.to];
    map[castle.kingTo] = { type:'k', color };
    map[castle.rookTo] = { type:'r', color };
    const half = Number(chess.fen().split(' ')[4] || 0) + 1;
    const full = Number(chess.fen().split(' ')[5] || 1) + (color === 'b' ? 1 : 0);
    chess = new Chess(fenFromBoardMap(map, chess.fen(), { turn:opp, castling:'-', enPassant:'-', halfmove:half, fullmove:full }));
    const oppInCheck = chess.inCheck();
    const oppLegal = chess.moves().length;
    const san = castle.san + (oppInCheck ? (oppLegal === 0 ? '#' : '+') : '');
    const move = { color, piece:'k', from:castle.from, to:castle.kingTo, san, flags:castle.side, captured:null, promotion:null };
    strip960RightsLocal(color, move);
    const key = positionKeyOf(chess.fen());
    localPositionCounts[key] = (localPositionCounts[key] || 0) + 1;
    let result = null;
    if (oppInCheck && oppLegal === 0) result = { winner:color, reason:'checkmate' };
    else if (chess.isInsufficientMaterial()) result = { winner:null, reason:'insufficient' };
    else if (localPositionCounts[key] >= 3) result = { winner:null, reason:'threefold' };
    else if (!oppInCheck && oppLegal === 0) result = { winner:null, reason:'stalemate' };
    localMoves.push({ kind:'move', color, from:move.from, to:move.to, san, promotion:null, captured:null, diceValue:null, card:null, turnSeq:localTurnSeq, turnEnded:true });
    if (result) computerOver = result; else localTurnSeq++;
    return move;
  }
  const abilityWanted = !wanted && color === myColor
    ? abilityMovesLocal(color).find((m) => m.from === from && m.to === to) : null;
  if (!wanted && !abilityWanted) return null;
  const liftAttackers = isCards && chess.inCheck()
    ? attackerSquaresOf(chess.fen(), color).filter((sq) =>
        effects.some((e) => e.kind === 'freeze' && e.liftsCheck && e.square === sq))
    : [];
  const liftActive = liftAttackers.length > 0 &&
    liftAttackers.length === attackerSquaresOf(chess.fen(), color).length;
  let move;
  if (abilityWanted) {
    const map = boardMapOf(chess.fen());
    const piece = map[from];
    const trial = { ...map };
    if (abilityWanted.ability === 'kingSwap') { trial[from] = map[to]; trial[to] = piece; }
    else { delete trial[from]; trial[to] = piece; }
    const stripRights = (castling, rights) => {
      let out = castling === '-' ? '' : castling;
      for (const r of rights) out = out.split(r).join('');
      return out || '-';
    };
    let castling = chess.fen().split(' ')[2];
    if (piece.type === 'k') castling = stripRights(castling, color === 'w' ? 'KQ' : 'kq');
    const rookRights = { a1:'Q', h1:'K', a8:'q', h8:'k' };
    for (const sq of [from, to]) if (rookRights[sq]) castling = stripRights(castling, rookRights[sq]);
    chess = new Chess(fenFromBoardMap(trial, chess.fen(), {
      turn:opp, castling, enPassant:'-',
      halfmove: piece.type === 'p' || abilityWanted.captured ? 0 : Number(chess.fen().split(' ')[4] || 0) + 1,
      fullmove: Number(chess.fen().split(' ')[5] || 1) + (color === 'b' ? 1 : 0),
    }));
    if (abilityWanted.ability === 'cloak' || abilityWanted.ability === 'kingSwap') localKingAbilityUsed = true;
    move = { ...abilityWanted };
  } else if (liftActive) {
    const map = boardMapOf(chess.fen());
    const lifted = {};
    for (const sq of liftAttackers) { lifted[sq] = map[sq]; delete map[sq]; }
    const chess2 = new Chess(fenFromBoardMap(map, chess.fen(), { castling:'-', enPassant:'-' }));
    try { move = chess2.move({ from, to, promotion }); } catch { return null; }
    if (!move) return null;
    if (wanted.captured && !move.captured) move = { ...move, captured:wanted.captured };
    const afterMap = boardMapOf(chess2.fen());
    for (const sq of liftAttackers) {
      if (move.to !== sq && capturedSquareOf(move) !== sq) afterMap[sq] = lifted[sq];
    }
    const stripRights = (castling, rights) => {
      let out = castling === '-' ? '' : castling;
      for (const r of rights) out = out.split(r).join('');
      return out || '-';
    };
    let castling = chess.fen().split(' ')[2];
    if (move.piece === 'k') castling = stripRights(castling, color === 'w' ? 'KQ' : 'kq');
    const rookRights = { a1:'Q', h1:'K', a8:'q', h8:'k' };
    if (rookRights[move.from]) castling = stripRights(castling, rookRights[move.from]);
    if (rookRights[capturedSquareOf(move)]) castling = stripRights(castling, rookRights[capturedSquareOf(move)]);
    chess = new Chess(fenFromBoardMap(afterMap, chess2.fen(), { castling, enPassant:'-' }));
    move = { ...move, san:move.san.replace(/[+#]$/, '') };
  } else {
    try { move = chess.move({ from, to, promotion }); } catch { return null; }
    if (!move) return null;
  }
  const diceValue = isDice && diceState ? diceState.value : null;
  let remainingAfter = isDice && diceState ? Math.max(0, diceState.remaining - 1)
    : isCards && cardsState ? Math.max(0, cardsState.remaining - 1) : 0;
  let turnEnded = true;
  let result = null;
  let portalTo = null;
  if (isCards && cardsState.portals && cardsState.portals.squares.includes(move.to)) {
    const dest = cardsState.portals.squares.find((sq) => sq !== move.to);
    const map = boardMapOf(chess.fen());
    const piece = map[move.to];
    if (piece && !map[dest] && !(piece.type === 'p' && (dest[1] === '1' || dest[1] === '8'))) {
      const trial = { ...map };
      delete trial[move.to];
      trial[dest] = piece;
      const trialFen = fenFromBoardMap(trial, chess.fen(), { enPassant:'-' });
      if (!isCheckForFen(trialFen, color)) {
        const stripRights = (castling, rights) => {
          let out = castling === '-' ? '' : castling;
          for (const r of rights) out = out.split(r).join('');
          return out || '-';
        };
        let castling = chess.fen().split(' ')[2];
        const rookRights = { a1:'Q', h1:'K', a8:'q', h8:'k' };
        if (piece.type === 'k') castling = stripRights(castling, color === 'w' ? 'KQ' : 'kq');
        if (rookRights[move.to]) castling = stripRights(castling, rookRights[move.to]);
        chess = new Chess(fenFromBoardMap(trial, chess.fen(), { castling, enPassant:'-' }));
        portalTo = dest;
        cardsState.portals = null;
        cardsState.lastEvent = { type:'portalTeleport', color, from:move.to, to:dest };
      } else {
        cardsState.lastEvent = { type:'portalBlocked', color, from:move.to, to:dest };
      }
    } else {
      cardsState.lastEvent = { type:'portalBlocked', color, from:move.to, to:dest };
    }
  }
  const landedSquare = portalTo || move.to;
  const oppInCheck = chess.inCheck();
  const oppLegal = constrainedMoves(chess, effects).length;
  if (liftActive || portalTo) {
    move = { ...move, san:move.san.replace(/[+#]$/, '') + (oppInCheck ? '+' : '') };
  }
  if (move.captured && capturedLocal[color][move.captured] !== undefined) capturedLocal[color][move.captured]++;
  if (isCards) {
    const capSq = capturedSquareOf(move);
    if (move.captured) cardsState.effects = cardsState.effects.filter((e) => e.square !== capSq);
    const rookMoves = { g1:['h1','f1'], c1:['a1','d1'], g8:['h8','f8'], c8:['a8','d8'] };
    for (const e of cardsState.effects) {
      if (e.square === move.from) { e.square = landedSquare; e.pieceType = move.promotion || move.piece; }
      else if (move.flags.includes('k') || move.flags.includes('q')) {
        const rm = rookMoves[move.to];
        if (rm && e.square === rm[0]) e.square = rm[1];
      }
    }
  }
  if (!isCards && oppInCheck && oppLegal === 0) result = { winner:color, reason:'checkmate' };
  if (!isCards && result && result.reason === 'checkmate' && opp === myColor &&
      abilityFor(myColor, 'k') === 'kingShieldOutfit' && !localKingAbilityUsed &&
      safeKingSquaresOf(chess.fen(), myColor).length) {
    localKingAbilityUsed = true;
    localKingEscape = { color:myColor, via:'outfit', targets:safeKingSquaresOf(chess.fen(), myColor) };
    result = null;
  }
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
  if (currentGameMode === 'koth' && move.piece === 'k' && CENTER_SQUARES.includes(landedSquare)) {
    result = { winner:color, reason:'koth' };
  }
  if (currentGameMode === 'threecheck' && oppInCheck && variantState) {
    variantState.checks[color] = Math.min(3, (variantState.checks[color] || 0) + 1);
    if (variantState.checks[color] >= 3) result = { winner:color, reason:'threecheck' };
  }
  strip960RightsLocal(color, move);

  localMoves.push({ kind:'move', color, from:move.from, to:move.to, san:move.san,
    promotion:move.promotion || null, captured:move.captured || null,
    diceValue, card:isCards ? cardsState.card : null, turnSeq:localTurnSeq, turnEnded,
    ...(portalTo ? { portalTo } : {}) });
  if (result) {
    computerOver = result;
    if (isDice && diceState) { diceState.remaining = 0; diceState.phase = 'awaiting_roll'; diceState.turnColor = opp; }
    if (isCards && cardsState) { cardsState.remaining = 0; cardsState.turnColor = opp; }
  } else if (turnEnded) {
    if (isDice && diceState) {
      localTurnSeq++;
      diceState.phase = 'awaiting_roll'; diceState.value = null; diceState.remaining = 0; diceState.turnColor = opp;
      diceFaceValue = null;
    } else if (isCards && cardsState) {
      advanceLocalCardsTurn(color, oppInCheck);
    } else {
      localTurnSeq++;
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
  if (inGame) badge.textContent = t({ dice:'modeBadgeDice', cards:'modeBadgeCards', koth:'modeBadgeKoth', threecheck:'modeBadgeThreecheck', chess960:'modeBadgeChess960' }[currentGameMode] || 'modeBadgeClassic');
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
function animateCard(done){ sndCard();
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
  const lastChance = c && ['last_chance_draw','last_chance_resolving','king_escape'].includes(c.phase);
  panel.classList.toggle('last-chance', !!lastChance);
  const myDrawTurn = active && c && ['awaiting_draw','last_chance_draw'].includes(c.phase) && turnColor === myColor &&
    !(mode === 'computer' && engineThinking) && !aiTurn;
  const btn = $('#cardBtn');
  btn.disabled = !myDrawTurn || cardAnimating;
  btn.classList.toggle('ready', !!myDrawTurn && !cardAnimating);
  btn.classList.toggle('flipping-wrap', cardAnimating);
  btn.setAttribute('aria-label', t(lastChance ? 'lastChanceTitle' : 'drawCard'));
  const face = $('#cardFace');
  if (cardAnimating || !c || !c.card) {
    face.innerHTML = '<span class="card-back">♞︎</span>';
    face.className = 'card-face back';
  } else {
    face.innerHTML = `<span class="card-icon">${CARD_ICONS[c.card] || '🃏'}</span><span class="card-name">${escapeHtml(cardName(c.card))}</span>`;
    face.className = 'card-face revealed ' + c.card;
  }
  $('#cardTitle').textContent = (lastChance ? '⚡ ' + t('lastChanceTitle') : '🃏 ' + t('cardsTitle'));
  let status;
  if (waiting) status = t('cardsWaiting');
  else if (cardAnimating) status = t('drawingCard');
  else if (!active) status = c && c.card ? cardName(c.card) : '';
  else if (c && c.phase === 'last_chance_draw') status = turnColor === myColor ? t('lastChanceDrawYou') : t('lastChanceDrawOpp');
  else if (c && c.phase === 'king_escape') {
    status = turnColor === myColor && !aiTurn ? t('kingEscapeYou') : t('kingEscapeOpp');
  } else if (c && c.phase === 'last_chance_resolving') {
    status = turnColor === myColor && !aiTurn
      ? t('lastChanceResolvingYou') + ': ' + cardName(c.card)
      : t('lastChanceResolvingOpp');
  } else if (c && c.phase === 'awaiting_draw') status = turnColor === myColor ? t('yourDraw') : t('oppDraw');
  else if (c && c.phase === 'resolving') {
    if (turnColor !== myColor || aiTurn) status = t('oppChoosingCard');
    else if (c.card === 'shield') status = t('chooseShield');
    else if (c.card === 'freeze') status = t('chooseFreeze');
    else if (c.card === 'revive') status = t('chooseRevive');
    else if (c.card === 'bomb') status = t('chooseBomb');
    else if (c.card === 'promote') status = t('choosePromote');
    else if (c.card === 'swap') status = selectedCardTargets.length ? t('chooseSwapSecond') : t('chooseSwapFirst');
    else if (c.card === 'swapOpp') status = selectedCardTargets.length ? t('chooseSwapOppSecond') : t('chooseSwapOppFirst');
    else status = cardName(c.card);
    if (c.converted) status = t('cardConverted').replace('{from}', cardName(c.originalCard));
  } else if (c) {
    status = (turnColor === myColor ? t('cardMovesLeftYou') : t('cardMovesLeftOpp')).replace('{n}', c.remaining);
    if (c.converted) status += ' · ' + t('cardConverted').replace('{from}', cardName(c.originalCard));
    else if (c.card && t('cardDesc_' + c.card) !== 'cardDesc_' + c.card && turnColor === myColor) {
      status += ' · ' + t('cardDesc_' + c.card);
    }
  } else status = '';
  $('#cardStatus').textContent = status;
  const cancel = $('#cardCancelBtn');
  cancel.classList.toggle('hidden', !(selectedCardTargets.length && c &&
    ['resolving','last_chance_resolving'].includes(c.phase) && turnColor === myColor && !aiTurn));
}
function announceCard(c, color){
  if (!c || !c.card) return;
  let msg = (color === myColor ? t('cardDrawnYou') : t('cardDrawnOpp')).replace('{card}', cardName(c.card));
  if (c.converted) msg += ' · ' + t('cardConverted').replace('{from}', cardName(c.originalCard));
  toast(msg);
}
/** Toast for notable card events (steal, storm, fog, portals, rescue…). */
let lastAnnouncedEvent = '';
function announceCardEvent(c){
  if (!c || !c.lastEvent) return;
  const ev = c.lastEvent;
  const key = JSON.stringify(ev) + '|' + (c.drawId || 0);
  if (key === lastAnnouncedEvent) return;
  lastAnnouncedEvent = key;
  const mine = ev.color === myColor;
  let msg = null;
  if (ev.type === 'steal') msg = mine ? t('stealYou') : t('stealOpp');
  else if (ev.type === 'stealSkip') msg = mine ? t('stealSkipYou') : t('stealSkipOpp');
  else if (ev.type === 'storm') msg = ev.moved ? t('stormNotice').replace('{n}', ev.moved) : t('stormNoop');
  else if (ev.type === 'fog') msg = mine ? t('fogYou') : t('fogOpp');
  else if (ev.type === 'portals' && ev.squares) msg = t('portalsNotice').replace('{a}', ev.squares[0]).replace('{b}', ev.squares[1]);
  else if (ev.type === 'portalTeleport') msg = t('portalTeleport').replace('{from}', ev.from).replace('{to}', ev.to);
  else if (ev.type === 'portalBlocked') msg = t('portalBlocked');
  else if (ev.type === 'kingShieldStored') msg = mine ? t('kingShieldStoredYou') : t('kingShieldStoredOpp');
  else if (ev.type === 'kingShieldTrigger') msg = mine ? t('kingEscapeYou') : t('kingEscapeOpp');
  else if (ev.type === 'lastChance') msg = mine ? t('lastChanceDrawYou') : t('lastChanceDrawOpp');
  else if (ev.type === 'rescued') msg = mine ? t('rescuedYou') : t('rescuedOpp');
  else if (ev.type === 'lastChanceFailed') msg = mine ? t('lastChanceFailedYou') : t('lastChanceFailedOpp');
  if (msg) toast(msg);
}
function onCardClick(){
  if (cardAnimating || currentGameMode !== 'cards') return;
  if (mode === 'friend') {
    const s = friend?.state;
    if (!s || s.status !== 'active' || !s.cards ||
        !['awaiting_draw','last_chance_draw'].includes(s.cards.phase) || s.cards.turnColor !== myColor) return;
    if (s.seats[myColor]?.aiActive) return;
    friendEmit('drawCard', {});
  } else if (mode === 'computer') {
    if (computerOver || engineThinking || !cardsState ||
        !['awaiting_draw','last_chance_draw'].includes(cardsState.phase) || cardsState.turnColor !== myColor) return;
    pushUndoSnapshot();
    drawLocalCard();
    lastAnimatedDrawId = cardsState.drawId;
    animateCard(() => { announceCard(cardsState, myColor); announceCardEvent(cardsState); });
    renderGame();
    if (!computerOver && cardsState.turnColor !== myColor) setTimeout(engineMove, AI_MOVE_DELAY_MS);
  }
}
function handleCardTargetClick(name){
  const c = currentCards();
  if (currentGameMode !== 'cards' || !c ||
      !['resolving','last_chance_resolving','king_escape'].includes(c.phase) || c.turnColor !== myColor) return false;
  if (mode === 'friend' && friend?.state?.seats[myColor]?.aiActive) return false;
  if (mode === 'computer' && engineThinking) return false;
  if (!(c.validTargets || []).includes(name)) return true; // swallow clicks while choosing
  if (c.card === 'swap' || c.card === 'swapOpp') {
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
    announceCardEvent(cardsState);
    renderGame();
    if (!computerOver && cardsState.turnColor !== myColor) setTimeout(engineMove, AI_MOVE_DELAY_MS);
  }
}
function pushUndoSnapshot(){
  undoSnapshots.push(JSON.stringify({
    fen: chess.fen(), localMoves, localTurnSeq, localPositionCounts,
    diceState, cardsState, capturedLocal, computerOver, lastMove, variantState,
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
    if (seat.account && seat.rating != null) sub += ' · 🏆 ' + seat.rating;
    if (seat.owner) sub += ' · ' + t('ownerBadge');
  }
  if (mode === 'computer' && color === myColor && account?.user) {
    name = account.user.username;
    sub = '🏆 ' + account.user.rating + (account.user.owner ? ' · ' + t('ownerBadge') : '');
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
  const abilities = [abilityFor(color, 'p'), abilityFor(color, 'k')].filter(Boolean);
  if (abilities.length) sub += ' · ✨ ' + abilities.map((a) => t('ability_' + a)).join(' · ');
  const adv = (color === 'w' ? cap.diff : -cap.diff);
  const clocks = clockRemaining();
  el.innerHTML = `
    <div class="player-info">
      <span class="avatar" style="color:${color === 'w' ? '#faf5e6' : '#0d0a06'};text-shadow:0 0 3px rgba(243,234,216,.7)">${escapeHtml((mode === 'friend' && friend?.state?.seats[color]?.avatar) || (mode === 'computer' && color === myColor && account?.user?.avatar) || (color === 'w' ? '♔︎' : '♚︎'))}</span>
      <span><span class="player-name">${escapeHtml(name)}</span>${aiBadge}
      ${sub ? `<div class="player-sub">${escapeHtml(sub)}</div>` : ''}</span>
      <span class="captured">${cap.takenBy(color)}${adv > 0 ? `<small> +${adv}</small>` : ''}</span>
    </div>
    ${clocks ? `<span class="clock ${clocks.running === color && friend.state.status === 'active' ? 'active' : ''} ${clocks[color] < 20000 ? 'low' : ''}" data-clock="${color}">${fmtClock(clocks[color])}</span>` : ''}`;
}
function escapeHtml(s){ return String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function crownCoin(cls = ''){
  return `<span class="crown-coin ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M3 18h18l-1.6-9.2-4.7 3.6L12 5.6l-2.7 6.8-4.7-3.6L3 18Zm0 2h18v2H3v-2Z"/></svg></span>`;
}
const ownerBadgeHtml = (owner) => owner ? ` <span class="owner-badge">${escapeHtml(t('ownerBadge'))}</span>` : '';

function resultText(){
  let result = null;
  if (mode === 'friend' && friend && friend.state) result = friend.state.result;
  else if (computerOver) result = computerOver;
  if (!result) return null;
  const reason = t('reason_' + result.reason);
  if (!result.winner) return `${t('drawResult')} — ${reason}`;
  if (myRole === 'spectator') {
    const seat = friend?.state?.seats?.[result.winner];
    return ((seat && seat.nickname) || (result.winner === 'w' ? t('whiteWins') : t('blackWins'))) + ` — ${reason}`;
  }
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
      if (c.phase === 'last_chance_draw') return ' · ⚡ ' + t('lastChanceTitle');
      if (c.phase === 'king_escape') return ' · 🛡️ ' + cardName('kingShield');
      if (c.phase === 'last_chance_resolving') return ' · ⚡ ' + cardName(c.card);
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
    if (s.status === 'waiting') {
      return s.kind === 'tournament'
        ? [t('tournament'), t('waitingPlayers') + ' · 👁 ' + (s.spectators || []).length]
        : [t('waitingFriend'), t('waitingSub')];
    }
    if (s.kingEscape) {
      return [s.kingEscape.color === myColor ? t('kingEscapeTitle') : '🛡️ ' + t('spectator'),
        myRole === 'spectator' ? t('spectating') : ''];
    }
    if (s.status === 'finished') return [resultText(), ''];
    const opp = s.seats[myColor === 'w' ? 'b' : 'w'];
    const turnColor = s.dice ? s.dice.turnColor : s.cards ? s.cards.turnColor : s.turn;
    const turnSeat = s.seats[turnColor];
    const main = (turnSeat && turnSeat.aiActive
      ? t('aiThinking')
      : turnColor === myColor ? t('yourTurn') : t('oppTurn')) + (s.inCheck ? ' · ' + t('check') : '') + diceSuffix();
    let sub = opp.connected ? t('oppConnected') : t('oppDisconnected');
    if (s.gameMode === 'threecheck' && s.variant) {
      sub += ' · ' + t('checksCount').replace('{you}', s.variant.checks[myColor]).replace('{opp}', s.variant.checks[otherColor(myColor)]);
    }
    sub += ' · ' + (s.rated ? t('ratedGame') : t('unratedGame'));
    if ((s.spectators || []).length) {
      sub += ' · 👁 ' + t('spectators') + ': ' +
        s.spectators.map((x) => x.name + (x.owner ? ' ' + t('ownerBadge') : '') + (x.connected ? '' : ' ○')).join('، ');
    }
    if (myRole === 'spectator') return [main, t('spectating') + ' · ' + sub];
    return [main, sub];
  }
  if (computerOver) return [resultText(), ''];
  const turnColor = diceState ? diceState.turnColor : cardsState ? cardsState.turnColor : chess.turn();
  if (currentGameMode === 'threecheck' && variantState) {
    const sub = t('checksCount').replace('{you}', variantState.checks[myColor]).replace('{opp}', variantState.checks[otherColor(myColor)]);
    if (engineThinking && turnColor !== myColor) return [t('thinking'), sub];
    return [(turnColor === myColor ? t('yourTurn') : t('oppTurn')) + (chess.inCheck() ? ' · ' + t('check') : ''), sub];
  }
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
      html += `<li><span class="mv">${group.color === 'w' ? '♔︎' : '♚︎'} ${currentGameMode === 'cards' ? '🃏' : '🎲' + (group.diceValue || '?')}</span><span class="mv wide">${group.sans.join(' ')}</span></li>`;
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
  if (currentGameMode === 'cards') announceCardEvent(currentCards());
  renderInvite(); renderOffers(); renderAiPanel(); renderControls(); renderOverlay(); renderChat();
  maybeFriendAiMove();
}
/* ============ in-game chat (friend mode, all game modes) ============ */
function renderChat(){
  const box = $('#chatBox');
  if (!box) return;
  const showChat = mode === 'friend' && !!friend;
  box.classList.toggle('hidden', !showChat);
  if (!showChat) return;
  const messages = (friend.state && friend.state.chat) || [];
  if (!chatCollapsed) chatSeenCount = messages.length;
  const unread = Math.max(0, messages.length - chatSeenCount);
  const badge = $('#chatUnread');
  badge.textContent = unread > 9 ? '9+' : String(unread);
  badge.classList.toggle('hidden', unread === 0);
  $('#chatBody').classList.toggle('hidden', chatCollapsed);
  $('#chatChevron').textContent = chatCollapsed ? '▸' : '▾';
  const input = $('#chatInput');
  if (document.activeElement !== input) input.placeholder = t('chatPlaceholder');
  if (chatRenderedCount !== messages.length || chatRenderedLang !== settings.lang) {
    chatRenderedCount = messages.length;
    chatRenderedLang = settings.lang;
    const list = $('#chatMessages');
    if (!messages.length) {
      list.innerHTML = `<div class="chat-empty">${escapeHtml(t('chatEmpty'))}</div>`;
    } else {
      list.innerHTML = messages.map((m) => {
        const mine = m.role === 'spectator'
          ? (myRole === 'spectator' && account?.user && m.nickname === account.user.username)
          : m.color === myColor;
        const roleLabel = m.role === 'spectator' ? '👁 ' + t('spectator') : '♞ ' + t('playerRole');
        const name = (m.nickname || (mine ? t('you') : t('friend'))) + (m.owner ? ' · ' + t('ownerBadge') : '') + ' · ' + roleLabel;
        const time = m.ts ? new Date(m.ts).toLocaleTimeString(settings.lang === 'ar' ? 'ar' : 'en',
          { hour:'2-digit', minute:'2-digit' }) : '';
        return `<div class="chat-msg ${mine ? 'mine' : 'theirs'}">
          <div class="chat-meta"><span class="chat-name">${escapeHtml(name)}</span>
          <span class="chat-time">${escapeHtml(time)}</span></div>
          <div class="chat-text">${escapeHtml(m.text)}</div></div>`;
      }).join('');
    }
    list.scrollTop = list.scrollHeight;
    const quick = $('#chatQuick');
    quick.innerHTML = '';
    for (const phrase of t('quickPhrases')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chat-quick-btn';
      b.textContent = phrase;
      b.addEventListener('click', () => sendChat(phrase));
      quick.appendChild(b);
    }
  }
}
function sendChat(text){
  const clean = String(text || '').trim().slice(0, 200);
  if (!clean || mode !== 'friend' || !friend) return;
  friendEmit('chatMessage', { text:clean });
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
  if (mode !== 'friend' || !friend || !friend.state || myRole === 'spectator') return;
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
  if (mode !== 'friend' || !friend || !friend.state || myRole === 'spectator') { box.classList.add('hidden'); box.innerHTML = ''; return; }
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
    await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS));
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
  if (s.gameMode === 'cards' && s.cards && ['awaiting_draw','last_chance_draw'].includes(s.cards.phase)) {
    const drawKey = 'draw|' + s.version + '|' + s.cards.drawId;
    if (aiComputingFor === drawKey) return;
    aiComputingFor = drawKey;
    await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS));
    if (aiComputingFor === drawKey) aiComputingFor = null;
    if (mode === 'friend' && friend?.state?.status === 'active' &&
        ['awaiting_draw','last_chance_draw'].includes(friend.state.cards?.phase) &&
        friend.state.cards.turnColor === myColor &&
        friend.state.seats[myColor].aiActive) {
      friendEmit('drawCard', {});
    }
    return;
  }
  if (s.gameMode === 'cards' && s.cards && ['resolving','last_chance_resolving','king_escape'].includes(s.cards.phase)) {
    if (cardAnimating) return;
    const resolveKey = 'resolve|' + s.version + '|' + s.cards.drawId;
    if (aiComputingFor === resolveKey) return;
    aiComputingFor = resolveKey;
    await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS));
    if (aiComputingFor === resolveKey) aiComputingFor = null;
    if (mode === 'friend' && friend?.state?.status === 'active' &&
        ['resolving','last_chance_resolving','king_escape'].includes(friend.state.cards?.phase) &&
        friend.state.cards.turnColor === myColor &&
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
  await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS)); // natural pacing
  const stillValid = () => !diceAnimating && !cardAnimating && gen === aiGeneration && mode === 'friend' && friend && friend.state &&
    friend.state.status === 'active' &&
    (friend.state.dice ? friend.state.dice.turnColor : friend.state.cards ? friend.state.cards.turnColor : friend.state.turn) === myColor &&
    friend.state.fen === fenAtStart && friend.state.seats[myColor].aiActive &&
    (friend.state.gameMode !== 'dice' || (friend.state.dice.phase === 'moving' && friend.state.dice.remaining > 0)) &&
    (friend.state.gameMode !== 'cards' || (friend.state.cards.phase === 'moving' && friend.state.cards.remaining > 0));
  if (!stillValid()) { if (aiComputingFor === key) aiComputingFor = null; return; }
  const cfg = LEVELS[seat.aiLevel] || LEVELS.intermediate;
  let uci;
  if (friend.state.gameMode === 'cards' && friend.state.cards.fogged) {
    // Fogged AI sees the filtered board and guesses a legal-looking move;
    // the server validates it against the real board.
    const legal = constrainedMoves(new Chess(fenAtStart), friend.state.cards.effects);
    if (!legal.length) { if (aiComputingFor === key) aiComputingFor = null; return; }
    const m = legal[Math.floor(Math.random() * legal.length)];
    uci = m.from + m.to + (m.promotion || '');
  } else {
    uci = await chooseEngineMove(fenAtStart, cfg,
      friend.state.gameMode === 'cards' ? friend.state.cards.effects : []);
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
    btn(t('hint'), analyse, '', engineThinking || diceAnimating || cardAnimating);
    btn(t('undo'), undoComputer, '', engineThinking || diceAnimating || cardAnimating || undoSnapshots.length === 0);
    if (active) btn(t('resign'), () => { computerGeneration++; computerOver = { winner: myColor === 'w' ? 'b' : 'w', reason:'resign' }; sndEnd(); renderGame(); }, 'danger');
    btn(t('newGame'), () => startComputerGame(myColor, currentGameMode));
  } else if (myRole !== 'spectator') {
    if (finished) btn(t('hint'), analyse);
    if (active) {
      btn(t('draw'), () => friendEmit('drawOffer', {}));
      btn(t('resign'), () => friendEmit('resign', {}), 'danger');
    }
    if (finished) btn(t('rematch'), () => friendEmit('rematch', {}));
  }
  btn(t('home'), goHome);
}
function pointsDetail(award, opponentLabel){
  if (award.result === 'loss') return t('pointsLoss');
  const base = `${opponentLabel} ${award.opponent} + ${t('pointsMode')} ${award.mode}`;
  return award.result === 'draw' ? `${t('pointsDraw')}: (${base}) ÷ 2` : base;
}
async function claimComputerPoints(){
  if (mode !== 'computer' || !computerOver || computerPointsClaimed || !account?.token) return;
  computerPointsClaimed = true;
  const result = !computerOver.winner ? 'draw' : computerOver.winner === myColor ? 'win' : 'loss';
  try {
    const r = await fetch('/api/points/computer', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + account.token },
      body: JSON.stringify({ gameId:computerGameId, result, level, mode:currentGameMode }),
    });
    const data = await r.json();
    if (data.ok && data.award) {
      account.user = data.user;
      localStorage.setItem('chessKings.account', JSON.stringify(account));
      refreshAccountButton();
      computerAward = data.award;
      toast(t('pointsEarned').replace('{n}', data.award.awarded)
        .replace('{detail}', pointsDetail(data.award, t(level))));
      renderOverlay();
    }
  } catch {}
}
function renderOverlay(){
  if (mode === 'computer' && computerOver) claimComputerPoints();
  const ov = $('#boardOverlay');
  ov.classList.add('hidden'); ov.innerHTML = '';
  if (mode === 'friend' && friend?.state?.status === 'waiting') {
    ov.classList.remove('hidden');
    const tourney = friend.state.kind === 'tournament';
    ov.innerHTML = `<div><div class="spinner"></div><div class="big">${tourney ? t('tournament') : t('waitingFriend')}</div><p>${tourney ? t('waitingPlayers') : t('waitingSub')}</p></div>`;
    return;
  }
  const finished = mode === 'friend' ? friend?.state?.status === 'finished' : !!computerOver;
  const key = finished ? chess.fen() + JSON.stringify(mode === 'friend' ? friend.state.result : computerOver) : null;
  if (finished && overlayDismissedFor !== key) {
    ov.classList.remove('hidden');
    const result = mode === 'friend' ? friend.state.result : computerOver;
    const iWon = result && result.winner === myColor;
    if (iWon) { celebrateWin(key); }
    let ratingLine = '';
    if (mode === 'friend' && friend.state.ratingChange && friend.state.seats[myColor]?.account) {
      const delta = friend.state.ratingChange[myColor];
      const rating = friend.state.seats[myColor].rating;
      ratingLine = `<p class="rating-line">🏆 ${escapeHtml(t('ratingChangeYou')
        .replace('{delta}', (delta >= 0 ? '+' : '') + delta).replace('{rating}', rating))}</p>`;
      refreshAccount();
    }
    let pointsLine = '';
    if (mode === 'friend' && friend.state.pointsAward && friend.state.pointsAward[myColor]) {
      const award = friend.state.pointsAward[myColor];
      pointsLine = `<p class="rating-line">${crownCoin()} ${escapeHtml(t('pointsEarned')
        .replace('{n}', award.awarded)
        .replace('{detail}', pointsDetail(award, t('pointsFriend'))))}</p>`;
      refreshAccount();
    }
    if (mode === 'computer' && computerAward) {
      pointsLine = `<p class="rating-line">${crownCoin()} ${escapeHtml(t('pointsEarned')
        .replace('{n}', computerAward.awarded)
        .replace('{detail}', pointsDetail(computerAward, t(level))))}</p>`;
    }
    ov.innerHTML = `<div>${iWon ? '<div class="trophy">🏆</div>' : ''}<div class="big">${escapeHtml(resultText() || '')}</div>
      ${ratingLine}${pointsLine}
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
  if (myRole === 'spectator') return false;
  if (diceAnimating || cardAnimating) return false;
  if (mode === 'computer' && localKingEscape?.color === myColor) return true;
  if (mode === 'friend' && friend?.state?.kingEscape?.color === myColor) return true;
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
function fogMoveAllowed(m){
  if (!iAmFogged() || mode !== 'computer') return true;
  const map = boardMapOf(chess.fen());
  const visible = fogVisibleSquaresOf(map, myColor);
  return visible.has(m.to) || !map[m.to];
}
function selectSquare(name){
  selected = name;
  legalTargets = allLegalMovesLocal().filter((m) => m.from === name && fogMoveAllowed(m));
  // Castling also highlights the king's final square.
  for (const m of [...legalTargets]) {
    if (m.kingTo && m.kingTo !== m.to) legalTargets.push({ ...m, to:m.kingTo });
  }
  renderBoard();
}
function clearSelection(){ selected = null; legalTargets = []; }
let pendingPromo = null;
function tryMove(from, to){
  const candidates = allLegalMovesLocal()
    .filter((m) => m.from === from && (m.to === to || m.kingTo === to) && fogMoveAllowed(m));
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
    if (localKingEscape && localKingEscape.color === myColor) {
      if (!localKingEscape.targets.includes(to)) return;
      const map = boardMapOf(chess.fen());
      const kingSq = findKing(myColor);
      const trial = { ...map }; delete trial[kingSq]; trial[to] = { type:'k', color:myColor };
      chess = new Chess(fenFromBoardMap(trial, chess.fen(), { turn:myColor, enPassant:'-' }));
      localMoves.push({ kind:'move', color:myColor, from:kingSq, to, san:`♚${kingSq}-${to}🛡️`, promotion:null, captured:null, diceValue:null, card:null, turnSeq:localTurnSeq, turnEnded:false });
      localKingEscape = null;
      if (currentGameMode === 'dice' && diceState) { diceState.phase = 'awaiting_roll'; diceState.turnColor = myColor; diceState.remaining = 0; diceState.value = null; }
      lastMove = { from:kingSq, to }; clearSelection(); sndMove(); renderGame();
      return;
    }
    if (!['dice','cards'].includes(currentGameMode)) pushUndoSnapshot();
    const move = applyLocalSubmove(from, to, promotion);
    if (!move) { if (!['dice','cards'].includes(currentGameMode)) undoSnapshots.pop(); return; }
    afterLocalMove(move);
    if (computerOver) { if (computerOver.winner === myColor) sndWin(); else if (computerOver.winner) sndLose(); else sndEnd(); }
    announceCardEvent(cardsState);
    renderGame();
    const turnColor = diceState ? diceState.turnColor : cardsState ? cardsState.turnColor : chess.turn();
    if (!computerOver && turnColor !== myColor) setTimeout(engineMove, AI_MOVE_DELAY_MS);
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
  mode = 'computer'; friend = null; myRole = 'player';
  computerGeneration++;
  myColor = color; orientation = color;
  resetLocalGame(gameMode || chosenComputerMode);
  computerOver = false; engineThinking = false;
  lastMove = null; clearSelection(); hintSquares = null; overlayDismissedFor = null;
  $('#analysisBox').classList.add('hidden');
  $('#connStatus').classList.add('hidden');
  history.replaceState(null, '', '/');
  show('game'); renderGame();
  if (myColor === 'b') setTimeout(engineMove, AI_MOVE_DELAY_MS);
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
  while (alive() && computerTurn() && guard++ < 40) {
    // Dice: computer rolls first (animated, visible), then plays N moves.
    if (currentGameMode === 'dice' && diceState.phase === 'awaiting_roll') {
      await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS));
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
    // This also covers the last-chance draw when the computer is mated.
    if (currentGameMode === 'cards' && ['awaiting_draw','last_chance_draw'].includes(cardsState.phase)) {
      await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS));
      if (!alive()) break;
      drawLocalCard();
      lastAnimatedDrawId = cardsState.drawId;
      await new Promise((resolve) => animateCard(resolve));
      if (!alive()) break;
      announceCard(cardsState, cardsState.turnColor === myColor ? otherColor(myColor) : cardsState.turnColor);
      announceCardEvent(cardsState);
      if (cardsState.lastEvent?.type === 'frozenPass') {
        toast(t('frozenPassOpp'));
      }
      renderGame();
      continue;
    }
    if (currentGameMode === 'cards' && ['resolving','last_chance_resolving','king_escape'].includes(cardsState.phase)) {
      await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS));
      if (!alive()) break;
      refreshLocalCardTargets();
      refreshLocalCardTargets();
      const targets = chooseCardTargetForAi(cardsState, chess.fen());
      if (!targets || !resolveLocalCard(targets)) break;
      sndMove();
      announceCardEvent(cardsState);
      renderGame();
      continue;
    }
    if (currentGameMode === 'dice' && (!diceState || diceState.phase !== 'moving' || diceState.remaining <= 0)) break;
    if (currentGameMode === 'cards' && (!cardsState || cardsState.phase !== 'moving' || cardsState.remaining <= 0)) break;
    const fenAtStart = chess.fen();
    // Fog of War vs the computer: a fogged computer cannot see the board,
    // so it plays a random legal move for that turn.
    const computerFogged = currentGameMode === 'cards' && cardsState.fog &&
      cardsState.fog.forColor !== myColor && cardsState.turnColor !== myColor;
    let uci;
    if (computerFogged) {
      const legal = constrainedMoves(chess, cardsState.effects);
      if (!legal.length) break;
      const m = legal[Math.floor(Math.random() * legal.length)];
      uci = m.from + m.to + (m.promotion || '');
      await new Promise((r) => setTimeout(r, 450));
    } else {
      uci = await chooseEngineMove(fenAtStart, LEVELS[level],
        currentGameMode === 'cards' ? cardsState.effects : []);
    }
    if (!alive() || chess.fen() !== fenAtStart || !uci || uci === '(none)') break;
    const move = applyLocalSubmove(uci.slice(0,2), uci.slice(2,4), uci[4] || undefined);
    if (!move) break;
    afterLocalMove(move);
    if (computerOver) { if (computerOver.winner === myColor) sndWin(); else if (computerOver.winner) sndLose(); else sndEnd(); }
    announceCardEvent(cardsState);
    renderGame();
    if (!['dice','cards'].includes(currentGameMode)) break;
    await new Promise((r) => setTimeout(r, AI_MOVE_DELAY_MS)); // pacing between sub-moves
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
  variantState = snap.variantState || variantState;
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
  const is960 = currentGameMode === 'chess960';
  const { best: engineBest, info } = await engine.bestMove(is960 ? engineFen() : fen, { skill:20, depth:15, movetime:1200, chess960:is960 });
  const legalUci = new Set(allLegalMovesLocal().map((m) => m.from + m.to + (m.promotion || '')));
  const best = legalUci.has(engineBest) ? engineBest
    : await chooseEngineMove(fen, { skill:20, depth:15, movetime:1200 }, effects);
  if (chess.fen() !== fen || !best || best === '(none)') { box.classList.add('hidden'); return; }
  const probe = new Chess(fen);
  let san = best;
  const castleHint = castling960MovesLocal(probe.turn()).find((m) => m.from + m.to === best.slice(0, 4));
  if (castleHint) san = castleHint.san;
  else try { san = probe.move({ from:best.slice(0,2), to:best.slice(2,4), promotion:best[4] || undefined }).san; } catch {}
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
      socket.emit('joinRoom', { code:friend.code, token:friend.token, accountToken:account?.token }, (res) => {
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
      if (state.status === 'finished' && state.result) {
        if (state.result.winner === myColor) sndWin();
        else if (state.result.winner) sndLose(); else sndEnd();
      }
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
  currentGameMode = ['dice','cards','koth','threecheck','chess960'].includes(state.gameMode) ? state.gameMode : 'classic';
  variantState = state.variant ? JSON.parse(JSON.stringify(state.variant)) : null;
  diceState = state.dice ? { ...state.dice } : null;
  cardsState = state.cards ? { ...state.cards, effects:(state.cards.effects || []).map((e) => ({ ...e })) } : null;
  if (state.captured) capturedLocal = JSON.parse(JSON.stringify(state.captured));
  if (!cardsState || !['resolving','last_chance_resolving'].includes(cardsState.phase) || cardsState.turnColor !== myColor) selectedCardTargets = [];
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
  chatRenderedCount = -1;
  chatSeenCount = (res.state.chat || []).length;
  if (res.state.dice) lastAnimatedRollId = Math.max(lastAnimatedRollId, res.state.dice.rollId || 0);
  if (res.state.cards) lastAnimatedDrawId = Math.max(lastAnimatedDrawId, res.state.cards.drawId || 0);
  myRole = res.role || res.state.yourRole || 'player';
  myColor = res.color || 'w'; orientation = res.color || 'w';
  localStorage.setItem('chessKings.session.' + res.code, JSON.stringify({ token:res.token, color:res.color, role:myRole }));
  syncChessFromState(res.state);
  show('game'); renderGame();
}
function friendEmit(event, payload){
  ensureSocket().emit(event, { code:friend.code, token:friend.token, ...payload }, (res) => {
    if (!res) return;
    if (!res.ok) {
      aiComputingFor = null;
      if (!(event === 'move' && friend?.state?.seats[myColor]?.aiActive)) {
        toast(t('err_' + res.error) !== 'err_' + res.error ? t('err_' + res.error) : t('err_generic'));
      }
      renderGame(); return;
    }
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
    accountToken: account?.token,
    aiOptIn: $('#aiOptInCreate').checked,
    tournament: $('#tournamentCreate').checked,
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
  socket.emit('joinRoom', { code, token: saved ? saved.token : undefined, nickname: $('#nicknameInput').value.trim(), accountToken: account?.token, aiOptIn: $('#aiOptInJoin').checked, spectate: $('#spectateJoin')?.checked === true }, (res) => {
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

/* ============ account / leaderboard ============ */
const AVATARS = ['♞','♜','♝','♛','♚','🦁','🦅','🐺','🔥','⭐','👑','🎩'];
function refreshAccountButton(){
  const btn = $('#accountBtn');
  if (!btn) return;
  btn.textContent = account?.user ? `${account.user.avatar} ${account.user.username}${account.user.owner ? ' ' + t('ownerBadge') : ''} · ${account.user.rating}` : '👤 ' + t('login');
}
async function authFetch(path, body){
  const r = await fetch(path, {
    method:'POST', headers:{ 'Content-Type':'application/json' },
    body: JSON.stringify(body || {}),
  });
  return r.json().catch(() => ({ ok:false, error:'SERVER_ERROR' }));
}
async function refreshAccount(){
  if (!account?.token) return;
  try {
    const r = await fetch('/api/auth/me', { headers:{ Authorization:'Bearer ' + account.token } });
    const data = await r.json();
    if (data.ok) {
      account.user = data.user;
      localStorage.setItem('chessKings.account', JSON.stringify(account));
      refreshAccountButton();
    }
  } catch {}
}
function syncPrefs(){
  if (!account?.token) return;
  fetch('/api/auth/prefs', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + account.token },
    body: JSON.stringify({ theme:settings.theme, pieceSet:settings.pieceSet, sound:settings.sound }),
  }).catch(() => {});
}
function applyAccountPrefs(user){
  const prefs = user?.prefs || {};
  let changed = false;
  if (['classic','emerald','slate','royal','desert','ocean'].includes(prefs.theme)) { settings.theme = prefs.theme; changed = true; }
  if (['classic','royal','neon','minimal'].includes(prefs.pieceSet)) { settings.pieceSet = prefs.pieceSet; changed = true; }
  if (typeof prefs.sound === 'boolean') { settings.sound = prefs.sound; changed = true; }
  if (changed) { saveSettings(); applyLanguage(); }
}
function openAccount(){
  if (account?.user) return openProfile();
  let chosenAvatar = '♞';
  openModal(t('account'), `
    <p class="hint">${t('usernameHint')} · ${t('passwordHint')}</p>
    <label class="auth-label">${t('username')}</label>
    <input id="authName" class="auth-input" maxlength="60" autocomplete="username" placeholder="جاد موسى أحمد">
    <label class="auth-label">${t('password')}</label>
    <input id="authPass" class="auth-input" type="password" maxlength="64" autocomplete="current-password">
    <label class="auth-label">${t('chooseAvatar')}</label>
    <div class="avatar-grid">${AVATARS.map((a) => `<button type="button" data-avatar="${a}" class="${a === chosenAvatar ? 'active' : ''}">${a}</button>`).join('')}</div>
    <div class="auth-actions">
      <button class="primary-btn" id="authLoginBtn">${t('login')}</button>
      <button class="chip-btn" id="authRegisterBtn">${t('register')}</button>
    </div>
    <p class="hint">${t('guestPlay')}</p>`);
  document.querySelectorAll('[data-avatar]').forEach((b) => b.addEventListener('click', () => {
    chosenAvatar = b.dataset.avatar;
    document.querySelectorAll('[data-avatar]').forEach((x) => x.classList.toggle('active', x === b));
  }));
  const submit = async (path, successKey) => {
    const username = $('#authName').value.trim().replace(/\s+/g, ' ');
    const password = $('#authPass').value;
    const parts = username.split(' ');
    if (path.endsWith('register') && !(parts.length === 3 && parts.every((w) => /^[\p{L}]{2,}$/u.test(w)))) {
      return toast(t('err_USERNAME_NOT_THREE_NAMES'));
    }
    if (!password) return toast(t('err_PASSWORD_INVALID'));
    const data = await authFetch(path, { username, password, avatar:chosenAvatar });
    if (!data.ok) return toast(t('err_' + data.error) !== 'err_' + data.error ? t('err_' + data.error) : t('err_generic'));
    account = { token:data.token, user:data.user };
    localStorage.setItem('chessKings.account', JSON.stringify(account));
    applyAccountPrefs(data.user);
    refreshAccountButton();
    closeModal();
    toast(t(successKey).replace('{name}', data.user.username));
    if (mode) renderGame();
  };
  $('#authLoginBtn').addEventListener('click', () => submit('/api/auth/login', 'welcomeBack'));
  $('#authRegisterBtn').addEventListener('click', () => submit('/api/auth/register', 'accountCreated'));
  $('#authPass').addEventListener('keydown', (e) => { if (e.key === 'Enter') submit('/api/auth/login', 'welcomeBack'); });
}
async function openProfile(){
  await refreshAccount();
  const u = account.user;
  const history = (u.history || []).map((h) => `
    <div class="history-row">
      <span>${escapeHtml(h.opponentAvatar || '♞')} ${escapeHtml(h.opponent)}</span>
      <span>${escapeHtml(t({ classic:'classicMode', dice:'diceMode', cards:'cardsMode', koth:'kothMode', threecheck:'threecheckMode', chess960:'chess960Mode' }[h.mode] || 'classicMode'))}</span>
      <strong class="${h.result}">${h.result === 'win' ? '✅' : h.result === 'loss' ? '❌' : '🤝'} ${h.delta >= 0 ? '+' : ''}${h.delta}${h.points ? ' · +' + h.points + ' ' + t('points') : ''}</strong>
    </div>`).join('');
  openModal(t('profile'), `
    <div class="profile-head"><span class="profile-avatar">${escapeHtml(u.avatar)}</span>
      <div><strong>${escapeHtml(u.username)}</strong>${ownerBadgeHtml(u.owner)}<div>🏆 ${t('rating')}: ${u.rating} · ${crownCoin()} ${t('points')}: ${(u.points || 0).toLocaleString(settings.lang === 'ar' ? 'ar' : 'en')}</div></div></div>
    <div class="stat-grid">
      <div><strong>${u.wins}</strong><small>${t('wins')}</small></div>
      <div><strong>${u.losses}</strong><small>${t('losses')}</small></div>
      <div><strong>${u.draws}</strong><small>${t('draws')}</small></div>
      <div><strong>${u.games}</strong><small>${t('gamesPlayed')}</small></div>
      <div><strong>${u.streak > 0 ? '🔥' + u.streak : u.streak}</strong><small>${t('streak')}</small></div>
    </div>
    <h3>${t('matchHistory')}</h3>
    ${history || `<p class="hint">${t('noHistory')}</p>`}
    <h3>🔐 ${t('changePassword')}</h3>
    <input id="curPass" class="auth-input" type="password" maxlength="64" autocomplete="current-password" placeholder="${t('currentPassword')}">
    <input id="newPass" class="auth-input" type="password" maxlength="64" autocomplete="new-password" placeholder="${t('newPassword')}">
    <div class="auth-actions"><button class="chip-btn" id="changePassBtn">${t('changePassword')}</button></div>
    <div class="auth-actions">
      <button class="chip-btn" id="profileLeaderboardBtn">🏆 ${t('leaderboard')}</button>
      <button class="chip-btn" id="profileStoreBtn">🛍️ ${t('store')}</button>
      <button class="chip-btn danger-text" id="logoutBtn">${t('logout')}</button>
    </div>`);
  $('#changePassBtn').addEventListener('click', async () => {
    const currentPassword = $('#curPass').value;
    const newPassword = $('#newPass').value;
    if (newPassword.length < 8) return toast(t('err_PASSWORD_TOO_SHORT'));
    try {
      const r = await fetch('/api/auth/change-password', {
        method:'POST',
        headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + account.token },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await r.json();
      if (!data.ok) return toast(t('err_' + data.error) !== 'err_' + data.error ? t('err_' + data.error) : t('err_generic'));
      $('#curPass').value = ''; $('#newPass').value = '';
      toast(t('passwordChanged'));
    } catch { toast(t('err_generic')); }
  });
  $('#profileLeaderboardBtn').addEventListener('click', openLeaderboard);
  $('#profileStoreBtn').addEventListener('click', openStore);
  $('#logoutBtn').addEventListener('click', async () => {
    try {
      await fetch('/api/auth/logout', { method:'POST', headers:{ Authorization:'Bearer ' + account.token } });
    } catch {}
    account = null;
    localStorage.removeItem('chessKings.account');
    refreshAccountButton();
    closeModal();
    if (mode) renderGame();
  });
}
async function openLeaderboard(){
  openModal(t('leaderboard'), `<p class="hint">${t('leaderboardSub')}</p><div id="leaderboardBody">…</div>`);
  try {
    const r = await fetch('/api/leaderboard', { cache:'no-store' });
    const data = await r.json();
    const players = data.players || [];
    $('#leaderboardBody').innerHTML = players.length ? `
      <table class="leaderboard-table"><thead><tr><th>#</th><th></th><th>${t('rating')}</th><th>${t('wins')}/${t('losses')}/${t('draws')}</th></tr></thead>
      <tbody>${players.map((pl, i) => `
        <tr class="${account?.user?.username === pl.username ? 'me' : ''}">
          <td>${i + 1}</td><td>${escapeHtml(pl.avatar)} ${escapeHtml(pl.username)}</td>
          <td><strong>${pl.rating}</strong><br><small>${crownCoin('small')} ${(pl.points || 0).toLocaleString(settings.lang === 'ar' ? 'ar' : 'en')}</small></td><td dir="ltr">${pl.wins}/${pl.losses}/${pl.draws}</td>
        </tr>`).join('')}</tbody></table>`
      : `<p class="hint">${t('noPlayers')}</p>`;
  } catch {
    $('#leaderboardBody').innerHTML = `<p class="hint">${t('err_generic')}</p>`;
  }
}


/* ============ luxury store / wardrobe ============ */
async function openStore(){
  await loadStoreCatalog();
  if (account?.token) await refreshAccount();
  const u = account?.user;
  const tabs = ['p','n','b','r','q','k','decor'];
  const items = storeCatalog.filter((x) => x.piece === storeTab);
  const glyphFor = (item) => item.kind === 'decor' ? item.icon : GLYPH[item.piece];
  const ptsRow = (label, n) => `<div class="pts-row"><span>${label}</span><strong>${crownCoin('small')} +${n}</strong></div>`;
  const pointsPanel = `<div class="points-panel">
      <h3>${crownCoin('big')} ${t('pointsHowTitle')}</h3>
      <p class="pts-formula">${t('pointsWinFormula')}</p>
      <div class="pts-cols">
        <div><h4>${t('pointsOpponentCol')}</h4>
          ${ptsRow('👥 ' + t('pointsFriend'), 60)}
          ${ptsRow('🤖 ' + t('pointsComputerWord') + ' · ' + t('beginner'), 15)}
          ${ptsRow('🤖 ' + t('pointsComputerWord') + ' · ' + t('intermediate'), 30)}
          ${ptsRow('🤖 ' + t('pointsComputerWord') + ' · ' + t('advanced'), 45)}
          ${ptsRow('🤖 ' + t('pointsComputerWord') + ' · ' + t('expert'), 60)}
        </div>
        <div><h4>${t('pointsModeCol')}</h4>
          ${ptsRow('🎲 ' + t('diceMode'), 10)}
          ${ptsRow('♟ ' + t('classicMode'), 20)}
          ${ptsRow('👑 ' + t('kothMode'), 25)}
          ${ptsRow('⚔️ ' + t('threecheckMode'), 25)}
          ${ptsRow('🎲 ' + t('chess960Mode'), 30)}
          ${ptsRow('🃏 ' + t('cardsMode'), 45)}
        </div>
      </div>
      <p class="pts-note-line">${t('pointsDrawLoss')}</p>
      <p class="pts-example">${t('pointsExample')}</p>
      <p class="pts-note-line">${t('pointsDailyNote')}</p>
    </div>`;
  openModal('🛍️ ' + t('store'), `
    <div class="store-balance">${crownCoin('big')} ${t('points')}: <strong>${(u ? u.points : 0).toLocaleString(settings.lang === 'ar' ? 'ar' : 'en')}</strong>${ownerBadgeHtml(u?.owner)}</div>
    ${pointsPanel}
    ${u ? '' : `<p class="hint">${t('loginForStore')}</p>`}
    <div class="store-tabs">${tabs.map((tab) =>
      `<button data-store-tab="${tab}" class="${tab === storeTab ? 'active' : ''}">${t('cat_' + tab)}</button>`).join('')}</div>
    <div class="store-grid">
      ${items.map((item) => {
        const owned = u && (u.owned || []).includes(item.id);
        const equipped = u && u.cosmetics && u.cosmetics[item.piece] === item.id;
        return `<div class="store-item ${item.ability ? 'ability-item' : ''}" style="--outfit-hue:${item.hue}">
          <div class="store-preview"><span class="piece w outfit" style="--outfit-hue:${item.hue}">${glyphFor(item)}</span>
            <span class="outfit-badge big">${item.icon}</span></div>
          <strong>${escapeHtml(settings.lang === 'ar' ? item.nameAr : item.nameEn)}</strong>
          ${item.ability ? `<small class="ability-desc">✨ ${escapeHtml(t('ability_' + item.ability))}</small>` : ''}
          <div class="store-price">${crownCoin()} ${item.price.toLocaleString(settings.lang === 'ar' ? 'ar' : 'en')}</div>
          ${equipped
            ? `<button class="chip-btn" data-unequip="${item.piece}">${t('equipped')} · ${t('unequip')}</button>`
            : owned
              ? `<button class="chip-btn" data-equip="${item.id}">${t('equip')}</button>`
              : `<button class="primary-btn store-buy" data-buy="${item.id}" ${u ? '' : 'disabled'}>${t('buy')}</button>`}
        </div>`;
      }).join('')}
    </div>`);
  document.querySelectorAll('[data-store-tab]').forEach((b) => b.addEventListener('click', () => {
    storeTab = b.dataset.storeTab; openStore();
  }));
  const storeFetch = async (path, body) => {
    const r = await fetch(path, { method:'POST',
      headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + account.token },
      body: JSON.stringify(body) });
    return r.json().catch(() => ({ ok:false }));
  };
  document.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
    const item = storeItemById(b.dataset.buy);
    if (!confirm(`${t('buy')}: ${settings.lang === 'ar' ? item.nameAr : item.nameEn} — ${item.price} ${t('points')}`)) return;
    const data = await storeFetch('/api/store/buy', { itemId:item.id });
    if (!data.ok) return toast(data.error === 'INSUFFICIENT_POINTS' ? t('insufficient') : t('err_generic'));
    account.user = data.user;
    localStorage.setItem('chessKings.account', JSON.stringify(account));
    refreshAccountButton(); openStore(); if (mode) renderGame();
  }));
  document.querySelectorAll('[data-equip]').forEach((b) => b.addEventListener('click', async () => {
    const item = storeItemById(b.dataset.equip);
    const data = await storeFetch('/api/store/equip', { slot:item.piece, itemId:item.id });
    if (!data.ok) return toast(t('err_generic'));
    account.user = data.user;
    localStorage.setItem('chessKings.account', JSON.stringify(account));
    openStore(); if (mode) renderGame();
  }));
  document.querySelectorAll('[data-unequip]').forEach((b) => b.addEventListener('click', async () => {
    const data = await storeFetch('/api/store/equip', { slot:b.dataset.unequip, itemId:null });
    if (!data.ok) return toast(t('err_generic'));
    account.user = data.user;
    localStorage.setItem('chessKings.account', JSON.stringify(account));
    openStore(); if (mode) renderGame();
  }));
}
async function openVideo(){
  let available = false;
  try {
    const r = await fetch('/api/video-status', { cache:'no-store' });
    available = (await r.json()).available === true;
  } catch {}
  if (!available) return toast(t('videoSoon'));
  openModal(t('watchVideo'), `
    <video class="howto-video" controls playsinline preload="metadata" src="/video/how-to-play.mp4"></video>`);
}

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
      <span class="seg wrap">
        ${[['classic','themeClassic'],['emerald','themeEmerald'],['slate','themeSlate'],['royal','themeRoyal'],['desert','themeDesert'],['ocean','themeOcean']]
          .map(([v, k]) => `<button data-set-theme="${v}" class="${settings.theme === v ? 'active' : ''}">${t(k)}</button>`).join('')}
      </span></div>
    <div class="setting-row"><span>${t('pieceSet')}</span>
      <span class="seg wrap">
        ${[['classic','pieceClassic'],['royal','pieceRoyal'],['neon','pieceNeon'],['minimal','pieceMinimal']]
          .map(([v, k]) => `<button data-set-pieces="${v}" class="${settings.pieceSet === v ? 'active' : ''}"><span class="piece-preview pieces-${v}"><span class="pw">♞︎</span><span class="pb">♞︎</span></span> ${t(k)}</button>`).join('')}
      </span></div>
    <div class="setting-row"><span>${t('versionLabel')}</span><strong dir="ltr">${APP_VERSION}</strong></div>
    ${[['sound', t('sound')], ['highlights', t('highlights')], ['animations', t('animations')]].map(([key, label]) => `
    <div class="setting-row"><span>${label}</span>
      <label class="switch"><input type="checkbox" data-set-toggle="${key}" ${settings[key] ? 'checked' : ''}><span></span></label></div>`).join('')}
  `);
  document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => {
    settings.lang = b.dataset.setLang; saveSettings(); applyLanguage(); openSettings();
  }));
  document.querySelectorAll('[data-set-theme]').forEach((b) => b.addEventListener('click', () => {
    settings.theme = b.dataset.setTheme; saveSettings(); applyLanguage(); syncPrefs(); openSettings();
  }));
  document.querySelectorAll('[data-set-pieces]').forEach((b) => b.addEventListener('click', () => {
    settings.pieceSet = b.dataset.setPieces; saveSettings(); applyLanguage(); syncPrefs(); openSettings();
  }));
  document.querySelectorAll('[data-set-toggle]').forEach((input) => input.addEventListener('change', () => {
    settings[input.dataset.setToggle] = input.checked; saveSettings(); applyLanguage(); syncPrefs();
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
  if (key === 'account') return openAccount();
  if (key === 'leaderboard') return openLeaderboard();
  if (key === 'store') return openStore();
  const [title, html] = INFO[key][settings.lang] || INFO[key].ar;
  openModal(title, html);
}));
$('#langBtn').addEventListener('click', () => {
  settings.lang = settings.lang === 'ar' ? 'en' : 'ar';
  saveSettings(); applyLanguage();
});
$('#brandBtn').addEventListener('click', goHome);
$('#accountBtn').addEventListener('click', openAccount);

/* ============ setup wiring ============ */
$('#modeComputer').addEventListener('click', () => show('computer'));
$('#modeFriend').addEventListener('click', () => show('friend'));
$('#modeTournament').addEventListener('click', () => { show('friend'); $('#tournamentCreate').checked = true; });
$('#modeStore').addEventListener('click', openStore);
$('#watchVideoBtn').addEventListener('click', openVideo);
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
$('#chatToggle').addEventListener('click', () => {
  chatCollapsed = !chatCollapsed;
  if (!chatCollapsed) chatSeenCount = (friend?.state?.chat || []).length;
  renderChat();
});
$('#chatSendBtn').addEventListener('click', () => {
  const input = $('#chatInput');
  sendChat(input.value);
  input.value = '';
  input.focus();
});
$('#chatInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    sendChat(e.target.value);
    e.target.value = '';
  }
});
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
refreshAccount();
loadStoreCatalog();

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
