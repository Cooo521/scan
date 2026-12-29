/* リオのぼくじょう：牧場のルール（画面なし）。tools/test-logic.js でテストする。
   ・牧場のものは全部、単語の○からしか手に入らない
   ・休んでも罰はない（日付ではなく「練習した日」で進む）
   ・1日に何回やっても、育つのは1回ぶん */
const FarmLogic = (() => {
  const CROPS = {
    turnip:  {ja:'かぶ',       en:'turnip',     seed:10, days:2, sell:25,  unlock:0},
    potato:  {ja:'じゃがいも', en:'potato',     seed:20, days:3, sell:55,  unlock:0},
    cabbage: {ja:'キャベツ',   en:'cabbage',    seed:40, days:5, sell:110, unlock:6},
    wheat:   {ja:'こむぎ',     en:'wheat',      seed:15, days:3, sell:40,  unlock:10},
    berry:   {ja:'いちご',     en:'strawberry', seed:60, days:4, sell:30,  unlock:15, regrow:2},
    carrot:  {ja:'にんじん',   en:'carrot',     seed:30, days:4, sell:80,  unlock:25}
  };
  const CROP_IDS = Object.keys(CROPS);
  const GOODS = {
    egg:    {ja:'たまご',           en:'egg',     sell:20},
    bigegg: {ja:'おおきい たまご', en:'big egg', sell:40},
    milk:   {ja:'ミルク',           en:'milk',    sell:45},
    wool:   {ja:'ひつじの け',     en:'wool',    sell:120},
    stone:  {ja:'いし',             en:'stone',   sell:6},
    wood:   {ja:'き',               en:'wood',    sell:6},
    /* f9：もり・うみの ひろいもの */
    mushroom: {ja:'きのこ',   en:'mushroom', sell:15},
    /* f14：あたらしい フィールドの ひろいもの */
    honey: {ja:'はちみつ', en:'honey', sell:50}, lotus: {ja:'はすの 花', en:'lotus', sell:35}, clover: {ja:'よつばの クローバー', en:'clover', sell:40}, pebble: {ja:'きれいな 石', en:'pebble', sell:30},   /* f16 */
    apple: {ja:'りんご', en:'apple', sell:30}, rasp: {ja:'きいちご', en:'raspberry', sell:25}, herb: {ja:'ハーブ', en:'herb', sell:40}, tulipb: {ja:'花たば', en:'bouquet', sell:35},
    nut:      {ja:'どんぐり', en:'acorn',    sell:10},
    shell:    {ja:'かいがら', en:'shell',    sell:12},
    starfish: {ja:'ひとで',   en:'starfish', sell:25},
    /* f11：ざっかやの プレゼント（しゅっかも できるが、あげるための物） */
    present:  {ja:'プレゼント', en:'present', sell:20},
    cookie:   {ja:'クッキー',   en:'cookie',  sell:10},
    /* f12：どうくつの いし・りょうり */
    copper: {ja:'どう', en:'copper', sell:20}, silver:{ja:'ぎん', en:'silver', sell:45}, gold:{ja:'きん', en:'gold', sell:90}, gem:{ja:'ほうせき', en:'jewel', sell:150},
    stew:   {ja:'シチュー', en:'stew', sell:260}, salad:{ja:'サラダ', en:'salad', sell:180}, omelet:{ja:'オムレツ', en:'omelet', sell:160}, jam:{ja:'いちごジャム', en:'jam', sell:140}
  };
  /* じゃまもの（はたけに出る。道具で取る）。hp＝たたく回数、tool＝つかう道具、gives＝もらえる物 */
  const JUNK = {
    weed:    {ja:'くさ',       en:'weed',   hp:1, tool:'sickle', gives:null},
    rock:    {ja:'いし',       en:'stone',  hp:1, tool:'hammer', gives:['stone', 1]},
    branch:  {ja:'えだ',       en:'branch', hp:1, tool:'axe',    gives:['wood', 1]},
    bigrock: {ja:'おおきな いし', en:'rock', hp:3, tool:'hammer', gives:['stone', 3]}
  };
  const JUNK_PER_DAY = 2, SCENE_ROCK_HP = 3, SCENE_ROCK_STONE = 2;
  const hash2 = (a, b) => { let h = (Math.imul(a + 11, 73856093) ^ Math.imul(b + 7, 19349663)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
  const junkKind = h => { const r = h % 10; return r < 4 ? 'weed' : r < 7 ? 'rock' : r < 9 ? 'branch' : 'bigrock'; };
  /* なやの どうぶつ。うしは毎日ミルク、ひつじは3日ごと（なかよしだと2日ごと）に け */
  const ANIMALS = {
    cow:   {ja:'うし',   en:'cow',   cost:1200, gives:'milk', names:['モーモ', 'ミルク', 'ハナ', 'ベル']},
    sheep: {ja:'ひつじ', en:'sheep', cost:900,  gives:'wool', names:['メリー', 'ふわ', 'モコ', 'ユキ']}
  };
  const MAX_BARN = 4, WOOL_DAYS = 3, WOOL_DAYS_FRIEND = 2;
  /* パンや：パン（どうぶつの おやつ。ハートが1つ ふえる）と、1日1つの おねがい */
  const BREAD_COST = 60, ORDER_BONUS = 1.5;
  const ORDERS = [
    {id:'turnip',  n:3, en:'I need three turnips.',      ja:'かぶを 3こ ください'},
    {id:'egg',     n:2, en:'I need two eggs.',           ja:'たまごを 2こ ください'},
    {id:'potato',  n:2, en:'I need two potatoes.',       ja:'じゃがいもを 2こ ください'},
    {id:'wheat',   n:3, en:'I need some wheat.',         ja:'こむぎを 3こ ください'},
    {id:'milk',    n:1, en:'I need some milk.',          ja:'ミルクを 1こ ください'},
    {id:'cabbage', n:1, en:'I need a cabbage.',          ja:'キャベツを 1こ ください'},
    {id:'berry',   n:3, en:'I need three strawberries.', ja:'いちごを 3こ ください'},
    {id:'egg',     n:3, en:'I need three eggs.',         ja:'たまごを 3こ ください'},
    {id:'carrot',  n:2, en:'I need two carrots.',        ja:'にんじんを 2こ ください'},
    {id:'wheat',   n:5, en:'I need a lot of wheat.',     ja:'こむぎを 5こ ください'}
  ];
  /* ほんや：えほん（farm-talk.js の BOOKS の順に1さつずつ買える） */
  const BOOK_COST = 150;
  /* さかな（やまの つりばで つれる）。運ではなく、つった数で出る順番が決まる */
  const FISH = {
    goldfish: {ja:'きんぎょ', en:'goldfish', sell:8},
    shrimp:   {ja:'えび',     en:'shrimp',   sell:10},
    carp:     {ja:'こい',     en:'carp',     sell:12},
    trout:    {ja:'ます',     en:'trout',    sell:15},
    crab:     {ja:'かに',     en:'crab',     sell:18},
    catfish:  {ja:'なまず',   en:'catfish',  sell:22},
    salmon:   {ja:'さけ',     en:'salmon',   sell:30},
    eel:      {ja:'うなぎ',   en:'eel',      sell:40},
    /* f9：うみの さかな */
    sardine:  {ja:'いわし',   en:'sardine',   sell:12},
    mackerel: {ja:'さば',     en:'mackerel',  sell:20},
    bream:    {ja:'たい',     en:'sea bream', sell:35},
    tuna:     {ja:'まぐろ',   en:'tuna',      sell:50}
  };
  const SEA_FISH = {sardine:1, mackerel:1, bream:1, tuna:1};
  const SEA_ORDER = ['sardine', 'mackerel', 'sardine', 'bream', 'mackerel', 'sardine', 'tuna', 'bream'];
  const FISH_IDS = Object.keys(FISH);
  const FISH_ORDER = ['goldfish', 'shrimp', 'carp', 'goldfish', 'trout', 'shrimp', 'crab', 'carp', 'trout', 'catfish', 'salmon', 'eel'];
  const BAIT_PER_DAY = 3, BAIT_MAX = 6;   /* 1日3回（牧場の時間を5分くらいに収めるため、5回から減らした） */
  /* ひろい はたけ（牧場の下の場所）。番号は 12〜35。1れつ6マス×4れつ */
  const FIELD_PLOTS = 24, FIELD_ROW = 6, FIELD_BASE = 12;
  const FIELD_STEPS = [{n:6, cost:500}, {n:12, cost:900}, {n:18, cost:1400}, {n:24, cost:2000}];
  const defOf = k => CROPS[k] || GOODS[k] || FISH[k];
  /* かざり（牧場に置く。見た目だけ） */
  const DECOR = {
    scarecrow: {ja:'かかし',           en:'scarecrow', cost:200},
    bench:     {ja:'ベンチ',           en:'bench',     cost:350},
    pethouse:  {ja:'ペットの おうち', en:'pet house', cost:500},
    windmill:  {ja:'ふうしゃ',         en:'windmill',  cost:1500}
  };
  const PLOT_STEPS = [{n:6, cost:0}, {n:9, cost:250}, {n:12, cost:600}];
  const MAX_PLOTS = 12, MAX_HENS = 3, CHICK_COST = 300, CHICK_DAYS = 3, HEART_MAX = 10, BIG_EGG_HEART = 5;
  const COIN = {o:3, d:2, x:0, retry:1, combo:2, daily:30, key:5};
  const HEN_NAMES = ['コッコ', 'ピヨ', 'たまこ'];

  function newFarm(exp){
    return {v:1, savedAt:0, intro:false, coins:Math.min(400, 100 + Math.floor((exp || 0) / 20)), day:0, grown:'',
      plotN:6, plots:new Array(MAX_PLOTS).fill(null), seeds:{turnip:6}, bag:{}, nest:{},
      hens:[{name:HEN_NAMES[0], heart:0, age:CHICK_DAYS, pet:''}],
      pet:null, decor:{}, friends:{}, field:new Array(FIELD_PLOTS).fill(null), fieldN:0, bait:BAIT_PER_DAY, fishN:0, fishDex:{},
      barn:[], stall:{}, bread:0, order:null, books:0, heard:{}, shipped:{}, hard:{}, junk:{}, broken:{}, rockHp:{}, weedCut:{date:'', n:0}, fert:0, fertDate:'', harvested:0, earned:0, lastSeed:'turnip', howto:0, keyN:0, keyOk:0, picked:{}, opened:{}, seaN:0, master:{key:'', n:0}, stars:0, story:{ch:0, st:'new', base:0}, unlock:{}, seasonBase:0, gift:{}, hev:{}, fest:{key:'', n:0, cup:0}, tools:{}, house:1, mined:{}, mineHp:{}, cooked:0, hold:{}, canOn:0, water:0, twig:{}, slept:'', diary:[], chest:{}, hint:{}, hintSaid:{}};
  }
  /* こわれた・古い保存を受け取っても動くように形をととのえる */
  function fix(f){
    const d = newFarm(0);
    if (!f || typeof f !== 'object') return d;
    Object.keys(d).forEach(k => { if (f[k] === undefined || f[k] === null && k !== 'pet') f[k] = d[k]; });
    ['coins', 'day', 'fert', 'harvested', 'earned', 'savedAt', 'bait', 'fishN', 'bread', 'books', 'keyN', 'keyOk', 'seaN', 'stars', 'seasonBase', 'cooked', 'water'].forEach(k => { f[k] = Math.max(0, Math.floor(+f[k] || 0)); });
    f.bait = Math.min(BAIT_MAX, f.bait);
    f.fieldN = Math.min(FIELD_PLOTS, Math.max(0, Math.floor((+f.fieldN || 0) / FIELD_ROW) * FIELD_ROW));
    if (!Array.isArray(f.field)) f.field = [];
    const fixPlot = p => { if (!(p && CROPS[p.c])) return null; const o = {c:p.c, g:Math.max(0, Math.floor(+p.g || 0))}; if (p.w) o.w = 1; return o; };   /* f13：水の しるしを のこす */
    f.field = f.field.slice(0, FIELD_PLOTS).map(fixPlot);
    while (f.field.length < FIELD_PLOTS) f.field.push(null);
    f.plotN = Math.min(MAX_PLOTS, Math.max(6, Math.floor(+f.plotN || 6)));
    if (!Array.isArray(f.plots)) f.plots = [];
    f.plots = f.plots.slice(0, MAX_PLOTS).map(fixPlot);
    while (f.plots.length < MAX_PLOTS) f.plots.push(null);
    ['seeds', 'bag', 'nest', 'decor', 'friends', 'fishDex', 'stall', 'heard', 'shipped', 'hard', 'junk', 'broken', 'rockHp', 'weedCut', 'picked', 'opened', 'master', 'story', 'unlock', 'gift', 'hev', 'fest', 'tools', 'mined', 'mineHp', 'hold', 'twig', 'chest', 'hint', 'hintSaid'].forEach(k => { if (!f[k] || typeof f[k] !== 'object' || Array.isArray(f[k])) f[k] = {}; });
    if (!Array.isArray(f.hens)) f.hens = d.hens;
    f.hens = f.hens.slice(0, MAX_HENS).map((h, i) => ({name:String((h && h.name) || HEN_NAMES[i] || 'コッコ').slice(0, 8),
      heart:Math.min(HEART_MAX, Math.max(0, Math.floor(+(h && h.heart) || 0))), age:Math.max(0, Math.floor(+(h && h.age) || 0)), pet:String((h && h.pet) || '')}));
    if (f.pet && typeof f.pet === 'object') f.pet = {kind:f.pet.kind === 'cat' ? 'cat' : 'dog', name:String(f.pet.name || '').slice(0, 8) || 'ポチ',
      heart:Math.min(HEART_MAX, Math.max(0, Math.floor(+f.pet.heart || 0))), pet:String(f.pet.pet || '')};
    else f.pet = null;
    Object.keys(f.junk).forEach(k => { const j = f.junk[k], i = +k; if (!j || !JUNK[j.k] || !(i >= 0 && i < FIELD_BASE + FIELD_PLOTS)) delete f.junk[k]; else f.junk[k] = {k:j.k, hp:Math.min(JUNK[j.k].hp, Math.max(1, Math.floor(+j.hp || 1)))}; });
    f.weedCut = {date:String(f.weedCut.date || ''), n:Math.max(0, Math.floor(+f.weedCut.n || 0))};
    f.master = {key:String(f.master.key || ''), n:Math.max(0, Math.floor(+f.master.n || 0))};
    f.house = f.house >= 2 ? 2 : 1; f.canOn = f.canOn ? 1 : 0; f.slept = String(f.slept || '');
    f.diary = (Array.isArray(f.diary) ? f.diary : []).filter(e => e && typeof e === 'object').slice(-DIARY_MAX);
    f.fest = {key:String(f.fest.key || ''), n:Math.max(0, Math.floor(+f.fest.n || 0)), cup:Math.max(0, Math.floor(+f.fest.cup || 0))};
    f.story = {ch:Math.max(0, Math.floor(+f.story.ch || 0)), st:['new', 'ask', 'run', 'end'].includes(f.story.st) ? f.story.st : 'new', base:Math.max(0, Math.floor(+f.story.base || 0))};
    if (!Array.isArray(f.barn)) f.barn = [];
    f.barn = f.barn.filter(a => a && ANIMALS[a.kind]).slice(0, MAX_BARN).map(a => ({kind:a.kind, name:String(a.name || ANIMALS[a.kind].ja).slice(0, 8),
      heart:Math.min(HEART_MAX, Math.max(0, Math.floor(+a.heart || 0))), days:Math.max(0, Math.floor(+a.days || 0)), pet:String(a.pet || ''),
      brush:String(a.brush || ''), baby:Math.max(0, Math.floor(+a.baby || 0)), love:Math.max(0, Math.floor(+a.love || 0)), kid:a.kid ? 1 : 0}));
    f.order = (f.order && typeof f.order === 'object' && defOf(f.order.id)) ? {date:String(f.order.date || ''), id:f.order.id, n:Math.max(1, Math.floor(+f.order.n || 1)), k:Math.max(0, Math.floor(+f.order.k || 0)), done:!!f.order.done} : null;
    if (!CROPS[f.lastSeed]) f.lastSeed = 'turnip';
    Object.keys(f.friends).forEach(k => { const v = f.friends[k]; f.friends[k] = {heart:Math.min(HEART_MAX, Math.max(0, Math.floor(+(v && v.heart) || 0))), last:String((v && v.last) || '')}; });
    return f;
  }

  const count = (o, k) => Math.max(0, Math.floor(+(o && o[k]) || 0));
  function add(o, k, n){ o[k] = count(o, k) + n; if (o[k] <= 0) delete o[k]; }

  /* 単語1まいの結果でもらえるコイン */
  function coinFor(out, phase, comboBonus){
    if (phase !== 'main') return out === 'x' ? 0 : COIN.retry;
    return (COIN[out] || 0) + (comboBonus ? COIN.combo : 0);
  }
  function earn(f, n){ f.coins = Math.max(0, f.coins + n); if (n > 0) f.earned += n; return f.coins; }

  function isUnlocked(f, crop){ return f.harvested >= CROPS[crop].unlock; }
  function stageOf(p){
    if (!p) return 'empty';
    const c = CROPS[p.c];
    if (p.g >= c.days) return 'ripe';
    if (p.g === 0) return 'seed';
    if (p.g === 1) return 'sprout';
    return 'mid';
  }
  function daysLeft(p){ return p ? Math.max(0, CROPS[p.c].days - p.g) : 0; }
  /* ---------- 土の ようす・じゃまもの・道具 ----------
     土：'junk' じゃまものが ある → 道具で取る ／ 'hard' かたい → くわで たがやす ／ 'ready' タネを まける ／ 'crop' さくもつ */
  function soilOf(f, i){
    if (!isOpen(f, i)) return 'locked';
    if (plotAt(f, i)) return 'crop';
    if (f.junk[i]) return 'junk';
    return f.hard[i] ? 'hard' : 'ready';
  }
  function till(f, i){
    if (soilOf(f, i) !== 'hard') return {ok:false};
    delete f.hard[i];
    return {ok:true};
  }
  /* じゃまものを1回 たたく・かる。hp が0になったら なくなって、いし・きが もらえる */
  function hitJunk(f, i){
    const j = f.junk[i]; if (!j || !isOpen(f, i)) return {ok:false};
    const d = JUNK[j.k]; j.hp -= (d.tool === 'hammer' || d.tool === 'axe') ? toolLv(f, d.tool) : 1;   /* f12：強い どうぐは 1回で たくさん こわす */
    if (j.hp > 0) return {ok:true, done:false, kind:j.k, tool:d.tool, left:j.hp};
    delete f.junk[i]; f.hard[i] = 1;
    const gn = d.gives ? d.gives[1] + (d.tool === 'axe' ? toolLv(f, 'axe') - 1 : 0) : 0;   /* f12：おのが 強いと きが 多く とれる */
    if (d.gives) add(f.bag, d.gives[0], gn);
    return {ok:true, done:true, kind:j.k, tool:d.tool, got:d.gives ? {id:d.gives[0], n:gn} : null};
  }
  /* あれた土地：広げたばかりの はたけ。かたい土で、5マスに3マスくらい じゃまものが ある */
  function rough(f, i){
    if (plotAt(f, i)) return;
    f.hard[i] = 1;
    const h = hash2(i, 977);
    if (h % 5 < 3) { const k = junkKind(h >>> 4); f.junk[i] = {k, hp:JUNK[k].hp}; }
  }
  /* 1日に2こまで、あいている はたけに じゃまものが 出る（ぜんぶ 植えてあれば 出ない）。どこに何が出るかは 日と場所で きまる */
  function spawnJunk(f){
    const free = openPlots(f).filter(i => !plotAt(f, i) && !f.junk[i]).sort((a, b) => hash2(a, f.day) - hash2(b, f.day));
    return free.slice(0, JUNK_PER_DAY).map(i => { const k = junkKind(hash2(i, f.day * 31 + 5)); f.junk[i] = {k, hp:JUNK[k].hp}; f.hard[i] = 1; return i; });
  }
  /* けしきの石（牧場・まきば・やま・はなのおか）：ハンマーで3回 → いし2こ。こわしたら もう出ない */
  function hitSceneRock(f, id){
    if (f.broken[id]) return {ok:false};
    const hp = (f.rockHp[id] === undefined ? SCENE_ROCK_HP : Math.max(1, Math.floor(+f.rockHp[id] || 1))) - toolLv(f, 'hammer');
    if (hp > 0) { f.rockHp[id] = hp; return {ok:true, done:false, left:hp}; }
    delete f.rockHp[id]; f.broken[id] = 1; add(f.bag, 'stone', SCENE_ROCK_STONE);
    return {ok:true, done:true, got:{id:'stone', n:SCENE_ROCK_STONE}};
  }
  /* ふくしゅうが たまると生える雑草：かまで かれる。たまっている間は、つぎの日に また生える */
  const weedsLeft = (f, total, today) => Math.max(0, total - (f.weedCut.date === today ? f.weedCut.n : 0));
  function cutWeed(f, total, today){
    if (weedsLeft(f, total, today) < 1) return {ok:false};
    f.weedCut = {date:today, n:(f.weedCut.date === today ? f.weedCut.n : 0) + 1};
    return {ok:true, left:weedsLeft(f, total, today)};
  }
  /* はたけの番号：0〜11＝いえの前、12〜35＝ひろい はたけ */
  const isOpen = (f, i) => i >= 0 && (i < FIELD_BASE ? i < f.plotN : i - FIELD_BASE < f.fieldN);
  const plotAt = (f, i) => i < FIELD_BASE ? f.plots[i] : f.field[i - FIELD_BASE];
  function setPlot(f, i, v){ if (i < FIELD_BASE) f.plots[i] = v; else f.field[i - FIELD_BASE] = v; }
  const openPlots = f => { const a = []; for (let i = 0; i < FIELD_BASE + FIELD_PLOTS; i++) if (isOpen(f, i)) a.push(i); return a; };

  function plant(f, i, crop){
    if (!isOpen(f, i)) return {ok:false, why:'locked'};
    if (plotAt(f, i)) return {ok:false, why:'used'};
    if (f.junk[i]) return {ok:false, why:'junk'};
    if (f.hard[i]) return {ok:false, why:'hard'};
    if (!CROPS[crop] || count(f.seeds, crop) < 1) return {ok:false, why:'noseed'};
    if (!inSeason(f, crop)) return {ok:false, why:'season'};   /* f11：きせつの 合わない タネは まけない */
    add(f.seeds, crop, -1); setPlot(f, i, f.canOn ? {c:crop, g:0, w:1} : {c:crop, g:0}); f.lastSeed = crop;   /* f13：まいた日は 水つき */
    return {ok:true};
  }
  function harvest(f, i){
    const p = isOpen(f, i) ? plotAt(f, i) : null;
    if (!p || stageOf(p) !== 'ripe') return {ok:false};
    const c = CROPS[p.c];
    add(f.bag, p.c, 1); f.harvested++;
    const before = CROP_IDS.filter(id => f.harvested - 1 >= CROPS[id].unlock);
    const after = CROP_IDS.filter(id => f.harvested >= CROPS[id].unlock);
    setPlot(f, i, c.regrow ? {c:p.c, g:c.days - c.regrow} : null);
    if (!c.regrow) f.hard[i] = 1;   /* 収穫したあとの土は かたくなる（もういちど たがやす） */
    return {ok:true, crop:p.c, newCrops:after.filter(id => !before.includes(id))};
  }
  function useFert(f, i){
    const p = isOpen(f, i) ? plotAt(f, i) : null;
    if (!p || stageOf(p) === 'ripe' || f.fert < 1) return {ok:false};
    f.fert--; p.g++;
    return {ok:true, ripe:stageOf(p) === 'ripe'};
  }
  /* f12：しゅっかしない物。プレゼント・こうせき・き・いし（どうぐ・いえ・お話で つかう）と、いまの お話で たのまれている分（farm.hold） */
  const NO_SHIP = {present:1, cookie:1, copper:1, silver:1, gold:1, wood:1, stone:1};
  const shipCount = (f, k) => (!defOf(k) || NO_SHIP[k]) ? 0 : Math.max(0, count(f.bag, k) - ((f.hold && f.hold[k]) || 0));
  function sellValue(f){
    let v = 0;
    Object.keys(f.bag).forEach(k => { v += shipCount(f, k) ? defOf(k).sell * shipCount(f, k) : 0; });
    return v;
  }
  function shipAll(f){
    const items = Object.keys(f.bag).filter(k => shipCount(f, k) > 0).map(k => ({id:k, n:shipCount(f, k)}));
    const coins = sellValue(f);
    items.forEach(it => { add(f.shipped, it.id, it.n); add(f.bag, it.id, -it.n); });
    earn(f, coins);
    return {coins, items};
  }
  function buySeed(f, crop, n){
    n = n || 1;
    const c = CROPS[crop];
    if (!c || !isUnlocked(f, crop)) return {ok:false, why:'locked'};
    if (f.coins < c.seed * n) return {ok:false, why:'coins'};
    f.coins -= c.seed * n; add(f.seeds, crop, n);
    return {ok:true};
  }
  function nextPlotStep(f){ return PLOT_STEPS.find(s => s.n > f.plotN) || null; }
  function buyPlots(f){
    const s = nextPlotStep(f);
    if (!s) return {ok:false, why:'max'};
    if (f.coins < s.cost) return {ok:false, why:'coins'};
    const from = f.plotN; f.coins -= s.cost; f.plotN = s.n;
    for (let i = from; i < s.n; i++) rough(f, i);
    return {ok:true, n:s.n};
  }
  function buyChick(f){
    if (f.hens.length >= MAX_HENS) return {ok:false, why:'max'};
    if (f.coins < CHICK_COST) return {ok:false, why:'coins'};
    f.coins -= CHICK_COST;
    f.hens.push({name:HEN_NAMES[f.hens.length] || 'ピヨ', heart:0, age:0, pet:''});
    return {ok:true};
  }
  function buyDecor(f, id){
    const d = DECOR[id];
    if (!d) return {ok:false, why:'none'};
    if (f.decor[id]) return {ok:false, why:'have'};
    if (f.coins < d.cost) return {ok:false, why:'coins'};
    f.coins -= d.cost; f.decor[id] = 1;
    return {ok:true};
  }
  /* ひろい はたけ：1れつ（6マス）ずつ ひろげる */
  function nextFieldStep(f){ return FIELD_STEPS.find(s => s.n > f.fieldN) || null; }
  function buyField(f){
    const s = nextFieldStep(f);
    if (!s) return {ok:false, why:'max'};
    if (f.coins < s.cost) return {ok:false, why:'coins'};
    const from = f.fieldN; f.coins -= s.cost; f.fieldN = s.n;
    for (let j = from; j < s.n; j++) rough(f, FIELD_BASE + j);
    return {ok:true, n:s.n};
  }
  const rowPlots = r => { const a = []; for (let c = 0; c < FIELD_ROW; c++) a.push(FIELD_BASE + r * FIELD_ROW + c); return a; };
  const rowOpen = (f, r) => r >= 0 && (r + 1) * FIELD_ROW <= f.fieldN;
  /* 1れつ まとめて しゅうかく／まく（作業が長くならないように） */
  /* まとめて しゅうかく／まく（番号のリストで。ひろい はたけの1れつ、いえの前の はたけ ぜんぶ） */
  function harvestList(f, list){
    const got = [], news = [];
    list.forEach(i => { const h = harvest(f, i); if (h.ok) { got.push({i, crop:h.crop}); h.newCrops.forEach(c => news.push(c)); } });
    return {got, newCrops:news};
  }
  function plantList(f, list, crop){
    const done = [];
    list.forEach(i => { if (plant(f, i, crop).ok) done.push(i); });
    return {done};
  }
  function listInfo(f, list){
    const open = list.filter(i => isOpen(f, i));
    return {ripe:open.filter(i => stageOf(plotAt(f, i)) === 'ripe').length, empty:open.filter(i => soilOf(f, i) === 'ready').length,
      hard:open.filter(i => soilOf(f, i) === 'hard').length, junk:open.filter(i => soilOf(f, i) === 'junk').length};
  }
  function tillList(f, list){ const done = []; list.forEach(i => { if (till(f, i).ok) done.push(i); }); return {done}; }
  const homePlots = f => { const a = []; for (let i = 0; i < f.plotN; i++) a.push(i); return a; };
  const harvestRow = (f, r) => harvestList(f, rowOpen(f, r) ? rowPlots(r) : []);
  const plantRow = (f, r, crop) => plantList(f, rowOpen(f, r) ? rowPlots(r) : [], crop);
  function rowInfo(f, r){ return Object.assign({open:rowOpen(f, r)}, listInfo(f, rowOpen(f, r) ? rowPlots(r) : [])); }
  /* つり：エサを1こ つかう → クイズに せいかいすると つれる。出る さかなは つった数で きまる */
  function useBait(f){ if (f.bait < 1) return false; f.bait--; return true; }
  function catchFish(f, sea){
    const id = sea ? SEA_ORDER[f.seaN % SEA_ORDER.length] : FISH_ORDER[f.fishN % FISH_ORDER.length], first = !count(f.fishDex, id);
    if (sea) f.seaN++; else f.fishN++;
    const bonus = toolLv(f, 'rod') >= 2 && (f.seaN + f.fishN) % (5 - toolLv(f, 'rod')) === 0 ? 1 : 0;   /* f12：いい つりざおは ときどき 2ひき */
    add(f.bag, id, 1 + bonus); add(f.fishDex, id, 1);
    return {id, first, bonus};
  }
  /* ---------- なや ---------- */
  function buyAnimal(f, kind){
    const a = ANIMALS[kind];
    if (!a) return {ok:false, why:'none'};
    if (f.barn.length >= MAX_BARN) return {ok:false, why:'max'};
    if (f.coins < a.cost) return {ok:false, why:'coins'};
    f.coins -= a.cost;
    const used = f.barn.map(x => x.name), name = a.names.find(n => !used.includes(n)) || a.ja;
    f.barn.push({kind, name, heart:0, days:0, pet:''});
    return {ok:true, name};
  }
  function petBarn(f, i, today){
    const a = f.barn[i]; if (!a) return {ok:false};
    if (a.pet === today) return {ok:true, up:false, heart:a.heart};
    a.pet = today; const up = a.heart < HEART_MAX; if (up) a.heart++;
    return {ok:true, up, heart:a.heart};
  }
  const stallCount = f => count(f.stall, 'milk') + count(f.stall, 'wool');
  function collectStall(f){
    const got = {milk:count(f.stall, 'milk'), wool:count(f.stall, 'wool')};
    add(f.bag, 'milk', got.milk); add(f.bag, 'wool', got.wool); f.stall = {};
    return got;
  }
  /* ---------- パンや ---------- */
  function canMake(f, id){
    if (CROPS[id]) return isUnlocked(f, id);
    if (id === 'egg') return f.hens.some(isAdult);
    if (id === 'milk') return f.barn.some(a => a.kind === 'cow');
    return false;
  }
  /* きょうの おねがい（1日1つ。日がかわると新しくなる。とどけなくても罰はない） */
  function orderFor(f, today, dayNum){
    if (f.order && f.order.date === today) return f.order;
    const can = ORDERS.map((o, k) => k).filter(k => canMake(f, ORDERS[k].id));
    if (!can.length) { f.order = null; return null; }
    const k = can[((dayNum % can.length) + can.length) % can.length], o = ORDERS[k];
    f.order = {date:today, id:o.id, n:o.n, k, done:false};
    return f.order;
  }
  const orderReward = o => Math.round(defOf(o.id).sell * o.n * ORDER_BONUS);
  function deliver(f, today){
    const o = f.order;
    if (!o || o.date !== today) return {ok:false, why:'none'};
    if (o.done) return {ok:false, why:'done'};
    if (count(f.bag, o.id) < o.n) return {ok:false, why:'short', need:o.n - count(f.bag, o.id)};
    add(f.bag, o.id, -o.n); o.done = true;
    const coins = orderReward(o); earn(f, coins); f.bread++;
    return {ok:true, coins, bread:1};
  }
  function buyBread(f){
    if (f.coins < BREAD_COST) return {ok:false, why:'coins'};
    f.coins -= BREAD_COST; f.bread++;
    return {ok:true};
  }
  /* パンを あげる：ハートが1つ ふえる。who＝{type:'pet'} / {type:'hen', i} / {type:'barn', i} */
  function treat(f, who){
    const t = who.type === 'pet' ? f.pet : who.type === 'hen' ? f.hens[who.i] : who.type === 'barn' ? f.barn[who.i] : null;
    if (!t) return {ok:false, why:'none'};
    if (f.bread < 1) return {ok:false, why:'bread'};
    if (t.heart >= HEART_MAX) return {ok:false, why:'full'};
    f.bread--; t.heart++;
    return {ok:true, heart:t.heart};
  }
  /* ---------- ほんや ---------- */
  function buyBook(f, total){
    if (f.books >= total) return {ok:false, why:'max'};
    if (f.coins < BOOK_COST) return {ok:false, why:'coins'};
    f.coins -= BOOK_COST; f.books++;
    return {ok:true, index:f.books - 1};
  }
  function markHeard(f, who, idx){
    const a = Array.isArray(f.heard[who]) ? f.heard[who] : (f.heard[who] = []);
    if (!a.includes(idx)) { a.push(idx); return true; }
    return false;
  }
  const isAdult = h => h.age >= CHICK_DAYS;
  function petHen(f, i, today){
    const h = f.hens[i]; if (!h) return {ok:false};
    if (h.pet === today) return {ok:true, up:false, heart:h.heart};
    h.pet = today; const up = h.heart < HEART_MAX; if (up) h.heart++;
    return {ok:true, up, heart:h.heart};
  }
  function petPet(f, today){
    const p = f.pet; if (!p) return {ok:false};
    if (p.pet === today) return {ok:true, up:false, heart:p.heart};
    p.pet = today; const up = p.heart < HEART_MAX; if (up) p.heart++;
    return {ok:true, up, heart:p.heart};
  }
  /* 町の人と話す：なかよし（ハート）は1日1つまで。コインは出ない */
  function talkTo(f, id, today){
    const fr = f.friends[id] || (f.friends[id] = {heart:0, last:''});
    if (fr.last === today) return {up:false, heart:fr.heart, first:false};
    fr.last = today; const up = fr.heart < HEART_MAX; if (up) fr.heart++;
    return {up, heart:fr.heart, first:true};
  }
  const talkedToday = (f, id, today) => !!(f.friends[id] && f.friends[id].last === today);
  function nestCount(f){ return count(f.nest, 'egg') + count(f.nest, 'bigegg'); }
  function collectEggs(f){
    const got = {egg:count(f.nest, 'egg'), bigegg:count(f.nest, 'bigegg')};
    add(f.bag, 'egg', got.egg); add(f.bag, 'bigegg', got.bigegg); f.nest = {};
    return got;
  }
  /* きょうの分がおわったとき（1日1回だけ）：牧場の1日が進む */
  function dayEnd(f, today){
    if (f.grown === today) return null;
    const wetAll0 = !!f.canOn && weatherOf(f) !== 'sun';
    f.grown = today; f.day++;
    const grew = [], ripe = []; let dry = 0;
    openPlots(f).forEach(i => {
      const p = plotAt(f, i); if (!p) return;
      const wet = !f.canOn || p.w || wetAll0; delete p.w;   /* f13：水を やった さくもつだけ そだつ */
      if (stageOf(p) === 'ripe') return;
      if (wet) { p.g++; grew.push(i); if (stageOf(p) === 'ripe') ripe.push(i); } else dry++;
    });
    const junk = spawnJunk(f);
    f.picked = {};   /* もり・うみの ひろいものが また 出る */
    f.gift = {};     /* プレゼントは また あげられる */
    f.mined = {}; f.mineHp = {};   /* どうくつの 岩が また 出る */
    f.twig = {};   /* えだが また おちる */
    const baitBefore = f.bait; f.bait = Math.min(BAIT_MAX, f.bait + BAIT_PER_DAY + (weatherOf(f) !== 'sun' ? 1 : 0));   /* f11：雨・雪の日は エサ +1 */
    let eggs = 0; const grownUp = [];
    f.hens.forEach((h, i) => {
      const was = isAdult(h);
      if (was) { add(f.nest, h.heart >= BIG_EGG_HEART ? 'bigegg' : 'egg', 1); eggs++; }
      h.age++;
      if (!was && isAdult(h)) grownUp.push(i);
    });
    let milk = 0, wool = 0;
    const born = [];
    f.barn.forEach(a => {
      a.days++;
      if (a.baby > 0) { a.baby--; return; }   /* f12：赤ちゃんは 大きく なるまで ミルク・けは 出ない */
      if (a.heart >= BABY_HEART && !a.kid) { a.love = (a.love || 0) + 1; if (a.love >= BABY_DAYS && f.barn.length + born.length < MAX_BARN) { a.kid = 1; born.push({kind:a.kind, name:('ちび' + a.name).slice(0, 8), heart:0, days:0, pet:'', baby:BABY_GROW}); } }
      if (a.kind === 'cow') { add(f.stall, 'milk', 1); milk++; }
      else if (a.days % (a.heart >= BIG_EGG_HEART ? WOOL_DAYS_FRIEND : WOOL_DAYS) === 0) { add(f.stall, 'wool', 1); wool++; }
    });
    born.forEach(b => f.barn.push(b));
    earn(f, COIN.daily);
    return {grew, ripe, eggs, grownUp, bonus:COIN.daily, bait:f.bait - baitBefore, milk, wool, junk, born, dry};
  }
  /* ---------- f9：ことばの とびら（おぼえた単語の数で ひらく場所）・ひろいもの・とうだいの クイズ ---------- */
  const GATES = {forest:170, beach:220, cape:280, orchard:360, deepwood:400, westtown:450, lake:500, ranch:560, flower:620, river:700};   /* f16：みずうみ〜川と はし */
  /* f14：にんじん。おぼえた数で ひらく じゅんばん。SOON＝まだ 作っていない つぎの 場所（名前だけ 見せる） */
  const GATE_JA = {forest:'もり', beach:'うみ', cape:'みさき', orchard:'かじゅえん', deepwood:'もりの おく', westtown:'むらの 西', lake:'みずうみ', ranch:'まきばの おく', flower:'花ばたけ', river:'川と はし'};
  const SOON = [{id:'peak', ja:'やまの 上', need:780}, {id:'eastsea', ja:'うみの 東', need:860}, {id:'snow', ja:'雪の 山', need:950}, {id:'beyond', ja:'おかの むこう', need:1050}, {id:'deepcave', ja:'どうくつの おく', need:1150}, {id:'treehill', ja:'ことばの木の 丘', need:1292}];
  const GATE_ORDER = Object.keys(GATES).sort((a, b) => GATES[a] - GATES[b]);
  /* つぎに ひらく 場所：{id, ja, need, left あと何こ, from 1つ前の 数, soon まだ 作っていない}。ぜんぶ ひらいたら null */
  function nextGate(known){
    known = Math.max(0, Math.floor(+known || 0));
    const all = GATE_ORDER.map(id => ({id, ja:GATE_JA[id], need:GATES[id]})).concat(SOON.map(s => Object.assign({soon:true}, s)));
    const i = all.findIndex(g => known < g.need); if (i < 0) return null;
    const g = all[i], from = i ? all[i - 1].need : 0;
    return Object.assign({}, g, {left:g.need - known, from, pct:Math.max(0, Math.min(100, Math.round((known - from) / (g.need - from) * 100)))});
  }
  /* ひらいたのに まだ 行っていない 場所（古い じゅん） */
  const newlyOpen = (f, known) => GATE_ORDER.filter(id => known >= GATES[id] && !f.opened[id]);
  const gateOpen = (known, area) => !(area in GATES) || known >= GATES[area];
  /* ひろいものの場所（絵の中の位置）。出る物は 牧場の日によって かわる */
  const FORAGE = {
    forest:[{id:'fo0', x:30, y:86, items:['mushroom', 'nut']}, {id:'fo1', x:130, y:80, items:['nut', 'mushroom']},
            {id:'fo2', x:44, y:140, items:['mushroom', 'mushroom', 'nut']}, {id:'fo3', x:122, y:134, items:['nut', 'nut', 'mushroom']}],
    beach:[{id:'be0', x:24, y:72, items:['shell']}, {id:'be1', x:104, y:60, items:['shell', 'shell', 'starfish']}, {id:'be2', x:46, y:98, items:['shell', 'starfish']}],
    /* f14：かじゅえん（りんごの木の 上に なる）・もりの おく・むらの 西 */
    orchard:[{id:'or0', x:40, y:62, items:['apple'], tree:1}, {id:'or1', x:104, y:62, items:['apple'], tree:1}, {id:'or2', x:168, y:62, items:['apple'], tree:1}, {id:'or3', x:232, y:62, items:['apple'], tree:1},
             {id:'or4', x:70, y:150, items:['rasp']}, {id:'or5', x:214, y:150, items:['rasp', 'rasp', 'apple']}],
    deepwood:[{id:'dw0', x:36, y:84, items:['mushroom', 'herb']}, {id:'dw1', x:90, y:150, items:['herb']}, {id:'dw2', x:180, y:90, items:['nut', 'mushroom']},
              {id:'dw3', x:206, y:140, items:['herb', 'mushroom']}, {id:'dw4', x:262, y:86, items:['mushroom']}],
    westtown:[{id:'wt0', x:60, y:150, items:['tulipb']}, {id:'wt1', x:120, y:150, items:['tulipb']}],
    /* f16 */
    lake:[{id:'lk0', x:40, y:102, items:['lotus']}, {id:'lk1', x:176, y:102, items:['lotus']}, {id:'lk2', x:92, y:156, items:['herb', 'mushroom']}, {id:'lk3', x:270, y:126, items:['mushroom']}],
    ranch:[{id:'rn0', x:130, y:92, items:['clover']}, {id:'rn1', x:96, y:162, items:['clover']}, {id:'rn2', x:252, y:162, items:['clover']}, {id:'rn3', x:204, y:124, items:['mushroom', 'clover']}],
    flower:[{id:'fw0', x:48, y:56, items:['honey']}, {id:'fw1', x:240, y:56, items:['honey']}, {id:'fw2', x:124, y:166, items:['tulipb']}, {id:'fw3', x:180, y:166, items:['tulipb']}],
    river:[{id:'rv0', x:36, y:98, items:['pebble']}, {id:'rv1', x:160, y:98, items:['pebble', 'pebble', 'herb']}, {id:'rv2', x:272, y:66, items:['mushroom']}]
  };
  /* f14：たからばこ（1回だけ）。ことばの カギで あける */
  const CHESTS = {
    orchard:[{id:'ch_or', x:262, y:150, coins:200, item:'apple', n:3}],
    deepwood:[{id:'ch_dw', x:254, y:150, coins:300, item:'silver', n:1}],
    westtown:[{id:'ch_wt', x:20, y:84, coins:400, item:'present', n:1}],
    lake:[{id:'ch_lk', x:20, y:160, coins:500, item:'gold', n:1}], ranch:[{id:'ch_rn', x:16, y:112, coins:500, item:'cookie', n:2}],
    flower:[{id:'ch_fw', x:112, y:44, coins:600, item:'present', n:1}], river:[{id:'ch_rv', x:274, y:100, coins:700, item:'gem', n:1}]
  };
  const chestsOf = area => CHESTS[area] || [];
  function openChest(f, area, id){
    const c = chestsOf(area).find(c => c.id === id);
    if (!c || f.chest[id]) return {ok:false};
    f.chest[id] = 1; earn(f, c.coins); if (c.item) add(f.bag, c.item, c.n || 1);
    return {ok:true, coins:c.coins, item:c.item, n:c.n || 1};
  }
  const forageItem = (f, s) => s.items[f.day % s.items.length];
  const forageLeft = (f, area) => (FORAGE[area] || []).filter(s => !f.picked[s.id]);
  function pickSpot(f, area, id){
    const s = (FORAGE[area] || []).find(s => s.id === id);
    if (!s || f.picked[id]) return {ok:false};
    const item = forageItem(f, s); f.picked[id] = 1; add(f.bag, item, 1);
    return {ok:true, item};
  }
  /* とうだいの クイズ 5もん（牧場の1日に 1回）：1回で せいかい 1もんに つき +5、ぜんぶ せいかいで +30 と ほし1こ */
  const MASTER_N = 5;
  function masterDone(f, key, ok){
    if (f.master.key === key) return null;
    ok = Math.max(0, Math.min(MASTER_N, Math.floor(+ok || 0)));
    f.master = {key, n:f.master.n + 1};
    const perfect = ok === MASTER_N, coin = ok * COIN.key + (perfect ? 30 : 0);
    earn(f, coin); if (perfect) f.stars++;
    return {coin, perfect, ok};
  }
  /* ことばの カギ（f8）：しゅっか・おかいもの・どうぐ の まえの 3たく。1回で せいかい なら コイン +5 */
  function keyDone(f, first){
    f.keyN = (f.keyN || 0) + 1;
    if (!first) return {coin:0};
    f.keyOk = (f.keyOk || 0) + 1; earn(f, COIN.key);
    return {coin:COIN.key};
  }
  /* 「ふくしゅうだけ」をやったごほうび：ひりょう1こ（1日1回） */
  function reviewBonus(f, today){
    if (f.fertDate === today) return false;
    f.fertDate = today; f.fert++;
    return true;
  }
  /* きょうの やること（上から順に やると むだが ない：まいてから えいたんご＝水やり）。
     c＝{studyDone きょうの練習が おわった, studyNone 出す単語が ない, npcNew きょう新しい話が ある人の数, canFish つりの問題が 作れる}
     もどり値：[{id, text, todo いま やることが ある, wait えいたんごの あとで出る, plot/area/bin/shop/study どこで やるか}] */
  function todoList(f, c){
    const open = openPlots(f), find = fn => open.find(fn);
    const ripeI = find(i => stageOf(plotAt(f, i)) === 'ripe'), junkI = find(i => soilOf(f, i) === 'junk');
    const hardI = find(i => soilOf(f, i) === 'hard'), readyI = find(i => soilOf(f, i) === 'ready');
    const seeds = seedsNow(f).length > 0, cheapest = Math.min.apply(null, CROP_IDS.filter(id => isUnlocked(f, id) && inSeason(f, id)).map(id => CROPS[id].seed));
    const after = !c.studyDone && !c.studyNone, list = [];
    const put = (id, text, todo, o) => list.push(Object.assign({id, text, todo:!!todo, wait:false}, o || {}));
    put('harvest', 'みのった さくもつを しゅうかく', ripeI !== undefined, {plot:ripeI, wait:after && ripeI === undefined && open.some(i => plotAt(f, i))});
    if (junkI !== undefined) put('junk', 'いし・くさを どうぐで とる', true, {plot:junkI});
    if (hardI !== undefined) put('sow', 'かたい 土を たがやす', true, {plot:hardI});
    else if (readyI !== undefined && seeds) put('sow', 'タネを まく', true, {plot:readyI});
    else if (readyI !== undefined) put('sow', 'おみせで タネを かう', f.coins >= cheapest, {shop:true});
    else put('sow', 'タネを まく', false);
    if (f.canOn) {   /* f13：水が まだの さくもつが あって、じょうろに 水が ある ときだけ「やること」。ぜんぶ やれたら「できた」 */
      const nd = needWater(f);
      if (nd.length ? f.water > 0 : open.some(i => { const p = plotAt(f, i); return p && p.w; })) put('water', 'じょうろで 水やり', nd.length > 0, {plot:nd[0]});
    }
    put('study', 'えいたんごを する', after, {study:true});
    if (f.hens.some(isAdult)) put('eggs', 'たまごを ひろう', nestCount(f) > 0, {area:'coop', wait:after && !nestCount(f)});
    if (f.barn.length) put('barn', 'ミルク・けを もらう', stallCount(f) > 0, {area:'barn', wait:after && !stallCount(f)});
    put('talk', '「！」の 人と はなす', c.npcNew > 0, {area:'village'});
    if (festivalOpen(f)) put('festival', 'きせつの おまつり', !!c.canFish, {area:'village', npcId:'mayor'});   /* f11 */
    if (c.story) put('story', c.story.text, !!c.story.todo, {area:c.story.area, npcId:c.story.npcId});   /* f10：お話 */
    /* f9：ひらいた場所だけ ならびに出す。c.open＝{forest, beach, cape}、c.dayKey＝牧場の きょうの しるし */
    const FA = ['forest', 'beach', 'orchard', 'deepwood', 'westtown', 'lake', 'ranch', 'flower', 'river'], op = c.open || {}, fa = FA.find(a => op[a] && forageLeft(f, a).length > 0), fo = FA.find(a => op[a]);   /* f14：あたらしい 場所も */
    if (fo) put('forage', 'もり・うみなどで ひろう', !!fa, {area:fa || fo, spot:fa ? forageLeft(f, fa)[0] : null});
    if (op.cape) put('master', 'とうだいの クイズ', f.master.key !== c.dayKey && !!c.canFish, {area:'cape'});
    put('fish', 'つりを する', f.bait > 0 && !!c.canFish, {area:'mountain', wait:after && f.bait < 1});
    /* しゅっかは さいご（f8）：つった さかなも いっしょに 1回で 出せる。山と しゅっかばこを 行ったり来たり しない */
    put('ship', 'しゅっか する', sellValue(f) > 0, {bin:true});
    if (f.canOn && c.studyDone) put('sleep', 'ベッドで ねる', f.slept !== c.dayKey, {area:'home'});   /* f13：1日の おわり */
    return list;
  }
  const todoDone = list => list.every(t => !t.todo && !t.wait);
  /* 復習まちの数 → 雑草の数（15こまでは生えない） */
  function weedCount(due, perDay){
    perDay = perDay || 15;
    return Math.min(6, Math.max(0, Math.ceil((due - perDay) / perDay)));
  }
  /* 花畑：覚えた単語の数 → 画面の花の数（はじめのうちは増え方が見えやすいように） */
  function meadowFlowers(grad, total, spots){
    if (!total || grad <= 0) return 0;
    return Math.max(1, Math.min(spots, Math.round(spots * Math.sqrt(Math.min(1, grad / total)))));
  }
  /* ---------- f11：四季・天気・プレゼント・おまつり・ざっかや ----------
     きせつは お話3章の あと（unlock.seasons）から めぐる。1きせつ 14日（牧場の日）。その前は ずっと「はる」のまま（きせつが 来ない） */
  const SEASONS = [{id:'spring', ja:'はる', en:'spring'}, {id:'summer', ja:'なつ', en:'summer'}, {id:'autumn', ja:'あき', en:'autumn'}, {id:'winter', ja:'ふゆ', en:'winter'}];
  const SEASON_LEN = 14, FESTIVAL_DAY = 7;
  const CROP_SEASON = {turnip:[0, 2], potato:[0, 3], cabbage:[0, 1], wheat:[1, 2], berry:[0, 1], carrot:[2, 3]};
  const seasonOn = f => !!(f.unlock && f.unlock.seasons);
  const seasonDays = f => Math.max(0, f.day - (f.seasonBase || 0));
  const seasonOf = f => seasonOn(f) ? Math.floor(seasonDays(f) / SEASON_LEN) % 4 : 0;
  const seasonDay = f => seasonOn(f) ? seasonDays(f) % SEASON_LEN + 1 : f.day + 1;
  const inSeason = (f, crop) => !seasonOn(f) || (CROP_SEASON[crop] || [0, 1, 2, 3]).includes(seasonOf(f));
  const seedsNow = f => CROP_IDS.filter(c => count(f.seeds, c) > 0 && inSeason(f, c));
  function seasonLabel(f){ const s = SEASONS[seasonOf(f)]; return {season:s.ja, day:seasonDay(f), id:s.id, en:s.en}; }
  /* 天気：牧場の日で きまる（5日に1回ほど 雨。ふゆは 雪）。雨・雪の日は エサが 1こ 多い */
  function weatherOf(f){
    if (!seasonOn(f)) return 'sun';
    const h = (((f.day + 11) * 2654435761) >>> 0) % 5;
    return h === 0 ? (seasonOf(f) === 3 ? 'snow' : 'rain') : 'sun';
  }
  /* プレゼント：1人に 牧場の1日 1回。すきな物は ♥+2、ほかは +1。物は なくなる */
  const LIKES = {book:['mushroom', 'nut', 'present'], bake:['egg', 'milk', 'wheat'], trav:['shell', 'starfish'], kid:['berry', 'cookie'],
    mayor:['turnip', 'cabbage', 'present'], zakka:['shell', 'berry'], smith:['stone', 'wood', 'potato'], fisher:['sardine', 'mackerel', 'bream', 'tuna', 'carp', 'trout']};
  function giveGift(f, id, item, dayKey){
    if (!LIKES[id]) return {ok:false, why:'who'};
    if (count(f.bag, item) < 1 || !defOf(item)) return {ok:false, why:'none'};
    if (f.gift[id] === dayKey) return {ok:false, why:'today'};
    const fr = f.friends[id] || (f.friends[id] = {heart:0, last:''});
    const like = LIKES[id].includes(item) || item === 'present' || !!RECIPES[item], up = Math.min(HEART_MAX - fr.heart, like ? 2 : 1);
    add(f.bag, item, -1); f.gift[id] = dayKey; fr.heart += up;
    return {ok:true, like, up, heart:fr.heart};
  }
  /* なかよしイベント（♥5で 1回）：ごほうび 100コイン */
  const HEART_EVENT = 5;
  const heartEventReady = (f, id) => !!(f.friends[id] && f.friends[id].heart >= HEART_EVENT && !f.hev[id]);
  function heartEventDone(f, id){ if (!heartEventReady(f, id)) return null; f.hev[id] = 1; earn(f, 100); return {coin:100}; }
  /* きせつの おまつり（unlock.festival から）：きせつの 7日め。ことばの クイズ 5もん。1回で せいかい 1もん +10、ぜんぶで +50 と トロフィー */
  const festivalToday = f => !!(f.unlock && f.unlock.festival) && seasonOn(f) && seasonDay(f) === FESTIVAL_DAY;
  const festivalKey = f => Math.floor(seasonDays(f) / SEASON_LEN) + ':' + seasonOf(f);
  const festivalOpen = f => festivalToday(f) && f.fest.key !== festivalKey(f);
  function festivalDone(f, ok){
    if (!festivalOpen(f)) return null;
    ok = Math.max(0, Math.min(MASTER_N, Math.floor(+ok || 0)));
    const perfect = ok === MASTER_N, coin = ok * 10 + (perfect ? 50 : 0);
    f.fest = {key:festivalKey(f), n:f.fest.n + 1, cup:f.fest.cup + (perfect ? 1 : 0)}; earn(f, coin);
    return {coin, perfect, ok, season:SEASONS[seasonOf(f)]};
  }
  /* ---------- f12：どうぐの レベル（かじや）・どうくつ・りょうり・いえ・どうぶつの 世話 ---------- */
  const TOOLS = {can:{ja:'じょうろ', en:'watering can', tip:'水が たくさん 入る'}, hammer:{ja:'ハンマー', en:'hammer', tip:'岩を こわす 回数が へる'}, axe:{ja:'おの', en:'ax', tip:'えだから きが 多く とれる'}, rod:{ja:'つりざお', en:'fishing rod', tip:'ときどき 2ひき つれる'}};
  const TOOL_STEPS = [null, {ore:'copper', n:3, coins:200}, {ore:'silver', n:3, coins:500}, {ore:'gold', n:3, coins:1000, need:'gold'}];
  const toolLv = (f, t) => Math.max(1, Math.min(4, Math.floor(+(f.tools && f.tools[t]) || 1)));
  const toolNext = (f, t) => TOOL_STEPS[toolLv(f, t)] || null;
  function upgradeTool(f, t){
    const st = toolNext(f, t);
    if (!TOOLS[t] || !st) return {ok:false, why:'max'};
    if (st.need && !f.unlock[st.need]) return {ok:false, why:'story'};
    if (count(f.bag, st.ore) < st.n) return {ok:false, why:'ore', need:st.n - count(f.bag, st.ore), ore:st.ore};
    if (f.coins < st.coins) return {ok:false, why:'coins', need:st.coins - f.coins};
    add(f.bag, st.ore, -st.n); f.coins -= st.coins; f.tools[t] = toolLv(f, t) + 1;
    return {ok:true, lv:f.tools[t]};
  }
  /* どうくつ：岩 6こ（牧場の1日ごとに もどる）。ハンマーで 2回（強いと 1回）。出る物は 日と 岩で きまる */
  const MINE = [{id:'m0', x:28, y:76}, {id:'m1', x:72, y:66}, {id:'m2', x:116, y:78}, {id:'m3', x:40, y:124}, {id:'m4', x:88, y:118}, {id:'m5', x:122, y:140}];
  const MINE_HP = 2;
  const mineLeft = f => MINE.filter(m => !f.mined[m.id]);
  function mineOre(f, id){
    const i = MINE.findIndex(m => m.id === id), r = ((((f.day + 3) * 73856093) ^ ((i + 7) * 19349663)) >>> 0) % 100;
    return r < 3 ? 'gem' : r < 11 ? (f.unlock.gold ? 'gold' : 'silver') : r < 32 ? 'silver' : r < 62 ? 'copper' : 'stone';
  }
  function hitMine(f, id){
    if (!MINE.some(m => m.id === id) || f.mined[id]) return {ok:false};
    const hp = (f.mineHp[id] === undefined ? MINE_HP : f.mineHp[id]) - toolLv(f, 'hammer');
    if (hp > 0) { f.mineHp[id] = hp; return {ok:true, done:false, left:hp}; }
    const ore = mineOre(f, id); delete f.mineHp[id]; f.mined[id] = 1; add(f.bag, ore, 1);
    return {ok:true, done:true, got:{id:ore, n:1}};
  }
  /* りょうり（いえを 大きくすると キッチンが できる） */
  const RECIPES = {stew:{milk:1, potato:1, carrot:1}, salad:{turnip:1, cabbage:1}, omelet:{egg:2, milk:1}, jam:{berry:3}};
  const canCook = (f, id) => f.house >= 2 && !!RECIPES[id] && Object.keys(RECIPES[id]).every(k => count(f.bag, k) >= RECIPES[id][k]);
  function cook(f, id){
    if (f.house < 2) return {ok:false, why:'house'};
    if (!canCook(f, id)) return {ok:false, why:'items'};
    Object.keys(RECIPES[id]).forEach(k => add(f.bag, k, -RECIPES[id][k])); add(f.bag, id, 1); f.cooked++;
    return {ok:true};
  }
  const HOUSE2 = {coins:800, wood:5, stone:5};
  function upgradeHouse(f){
    if (f.house >= 2) return {ok:false, why:'max'};
    if (count(f.bag, 'wood') < HOUSE2.wood || count(f.bag, 'stone') < HOUSE2.stone) return {ok:false, why:'items'};
    if (f.coins < HOUSE2.coins) return {ok:false, why:'coins', need:HOUSE2.coins - f.coins};
    add(f.bag, 'wood', -HOUSE2.wood); add(f.bag, 'stone', -HOUSE2.stone); f.coins -= HOUSE2.coins; f.house = 2;
    return {ok:true};
  }
  /* どうぶつ：ブラシ（牧場の1日 1回、♥+1）。♥5で 3日たつと 赤ちゃん（1ぴきに 1回。なやに 空きが いる）。赤ちゃんは 3日で 大きくなる */
  const BABY_HEART = 5, BABY_DAYS = 3, BABY_GROW = 3;
  function brushBarn(f, i, key){
    const a = f.barn[i]; if (!a) return {ok:false};
    if (a.brush === key) return {ok:true, up:false, heart:a.heart};
    a.brush = key; const up = a.heart < HEART_MAX; if (up) a.heart++;
    return {ok:true, up, heart:a.heart};
  }
  /* ---------- f13：じょうろ（水やり）・ベッドで ねる（日記）・えだ ----------
     canOn＝あたらしい 水やりの きまり。えいたんご 1回の ○の数だけ じょうろに 水が 入る。水を やった さくもつだけ、つぎの 牧場の日に そだつ。
     雨・雪の日は ぜんぶ ぬれる。まいた日は 水つき。みのった さくもつに 水は いらない */
  const CAN_CAP = [0, 20, 30, 40, 50], DIARY_MAX = 14, SLEEP_COIN = 10;
  const canCap = f => CAN_CAP[toolLv(f, 'can')];
  function enableCan(f){
    if (f.canOn) return false;
    f.canOn = 1; f.water = canCap(f);
    openPlots(f).forEach(i => { const p = plotAt(f, i); if (p) p.w = 1; });
    return true;
  }
  function addWater(f, n){ const b = f.water; f.water = Math.min(canCap(f), f.water + Math.max(0, Math.floor(+n || 0))); return f.water - b; }
  const rainy = f => weatherOf(f) !== 'sun';
  const isWet = (f, i) => { const p = plotAt(f, i); return !!p && (!!p.w || rainy(f)); };
  const needWater = f => (!f.canOn || rainy(f)) ? [] : openPlots(f).filter(i => { const p = plotAt(f, i); return p && !p.w && stageOf(p) !== 'ripe'; });
  function waterPlot(f, i){
    const p = isOpen(f, i) ? plotAt(f, i) : null;
    if (!p) return {ok:false, why:'empty'};
    if (stageOf(p) === 'ripe') return {ok:false, why:'ripe'};
    if (isWet(f, i)) return {ok:false, why:'wet'};
    if (f.water < 1) return {ok:false, why:'none'};
    p.w = 1; f.water--; return {ok:true, left:f.water};
  }
  /* まとめて 水やり：水が つづく かぎり。list＝マスの番号 */
  function waterMany(f, list){ const done = []; (list || []).forEach(i => { if (waterPlot(f, i).ok) done.push(i); }); return done; }
  /* ねる：牧場の1日に 1回。日記に のこる（さいごの 14日ぶん）。コイン +10 */
  function sleep(f, key, info){
    if (f.slept === key) return null;
    f.slept = key; earn(f, SLEEP_COIN);
    const s = seasonLabel(f), e = Object.assign({day:f.day, season:s.season, sday:s.day, coins:f.coins}, info || {});
    f.diary.push(e); if (f.diary.length > DIARY_MAX) f.diary = f.diary.slice(-DIARY_MAX);
    return e;
  }
  /* えだ（き）：ぼくじょうの 木の下に 1か所、もりに 2か所。牧場の1日ごとに おちる。おので きる */
  const TWIGS = {farm:[{id:'tw0', x:106, y:80}], forest:[{id:'tw1', x:30, y:152}, {id:'tw2', x:62, y:64}], deepwood:[{id:'tw3', x:60, y:112}, {id:'tw4', x:176, y:150}, {id:'tw5', x:206, y:24}], orchard:[{id:'tw6', x:182, y:122}],
    lake:[{id:'tw7', x:140, y:128}], ranch:[{id:'tw8', x:120, y:146}], river:[{id:'tw9', x:110, y:66}]};   /* x,y＝絵の 左上（16×16） */
  const twigLeft = (f, area) => (TWIGS[area] || []).filter(t => !f.twig[t.id]);
  function cutTwig(f, area, id){
    if (!(TWIGS[area] || []).some(t => t.id === id) || f.twig[id]) return {ok:false};
    const n = toolLv(f, 'axe'); f.twig[id] = 1; add(f.bag, 'wood', n);
    return {ok:true, got:{id:'wood', n}};
  }
  /* ---------- f15：町の 人の ヒント ----------
     今の ようすに 合う ヒントを、上から じゅんに さがす。who＝その ヒントを 言う 人。1人 牧場の1日に 1回、同じ ヒントは その日 1回だけ。
     c＝{dayKey, known おぼえた数, studyDone, studyNone, canFish, open:{場所:ひらいたか}, story:{items:[{id, have, need}], wordsLeft}}。
     文の 中の {…} は えいご（色が つく・読み上げる） */
  const SRC = {
    wood:'えだを おので きると 手に 入るよ。えだは ぼくじょうの さくの そばと もりに おちている', stone:'はたけや ぼくじょうの いしを、ハンマーで わると 手に 入るよ',
    turnip:'かぶの タネを まいて、水を やって そだてよう', potato:'じゃがいもの タネを まいて そだてよう', carrot:'にんじんの タネを まいて そだてよう', cabbage:'キャベツの タネを まいて そだてよう',
    egg:'とりごやの すを タップすると ひろえるよ', milk:'なやの うしから もらえるよ', mushroom:'もりで ひろえるよ', nut:'もりで ひろえるよ', shell:'うみの すなはまで ひろえるよ',
    copper:'やまの どうくつの 岩を ハンマーで わると 出るよ', silver:'やまの どうくつの 岩から 出るよ。出る 物は 日に よって かわる', gold:'やまの どうくつの おくの 岩から 出るよ',
    stew:'いえを 大きく すると、キッチンで 作れるよ（ミルク・じゃがいも・にんじん）', apple:'かじゅえんの りんごの 木を タップしよう', herb:'もりの おくで ひろえるよ'
  };
  const ALLP = ['book', 'bake', 'trav', 'kid', 'mayor', 'zakka', 'smith', 'fisher'];
  const opened = c => a => !!(c.open || {})[a];
  const HINTS = [
    {key:'gate_open', who:['trav', 'mayor', 'kid'], when:(f, c) => { const n = newlyOpen(f, c.known || 0); return n.length ? n[n.length - 1] : null; },
      text:a => `「${GATE_JA[a]}」への 道が ひらいたよ！ ちず（{map}）から 行ってごらん`},
    {key:'water_empty', who:['bake', 'mayor', 'zakka', 'book'], when:f => !!f.canOn && needWater(f).length > 0 && f.water < 1,
      text:() => 'じょうろ（{watering can}）が からっぽだね。えいたんごで ○を とると、○の数だけ 水が 入るよ'},
    {key:'water_dry', who:['bake', 'mayor', 'kid', 'zakka'], when:f => (f.canOn && f.water > 0 && needWater(f).length) || null,
      text:n => `はたけに、水（{water}）が まだの さくもつが ${n}マス あるね。どうぐばこで じょうろを えらんで、さくもつを タップしてごらん`},
    {key:'story_item', who:['mayor', 'smith', 'fisher', 'book'], when:(f, c) => ((c.story && c.story.items) || []).find(i => i.have < i.need && SRC[i.id] && defOf(i.id)) || null,
      text:i => `お話に いる「${defOf(i.id).ja}」（{${defOf(i.id).en}}）が、あと ${i.need - i.have}こ いるね。${SRC[i.id]}`},
    {key:'story_words', who:['mayor', 'book'], when:(f, c) => (c.story && c.story.wordsLeft > 0 && c.story.wordsLeft) || null,
      text:n => `お話を すすめるには、たんご（{word}）を あと ${n}こ おぼえよう。えいたんごで ○に すると ふえるよ`},
    {key:'gate_near', who:['trav', 'kid', 'book'], when:(f, c) => { const g = nextGate(c.known || 0); return g && !g.soon && g.left <= 20 ? g : null; },
      text:g => `あと ${g.left}こ おぼえたら、「${g.ja}」が ひらくよ。もう すこし！（{Almost there!}）`},
    {key:'chest', who:['trav', 'kid', 'fisher'], when:(f, c) => GATE_ORDER.find(a => opened(c)(a) && chestsOf(a).some(x => !f.chest[x.id])) || null,
      text:a => `「${GATE_JA[a]}」に、たからばこ（{treasure chest}）が あるらしいよ。えいごの クイズで あくんだって`},
    {key:'tool_up', who:['smith'], when:f => (f.unlock.smith && Object.keys(TOOLS).find(t => { const s = toolNext(f, t); return s && count(f.bag, s.ore) >= s.n && f.coins >= s.coins && (!s.need || f.unlock[s.need]); })) || null,
      text:t => `こうせきと コインが たまったな。かじやで ${TOOLS[t].ja}（{${TOOLS[t].en}}）を 強く できるぞ`},
    {key:'can_small', who:['smith', 'bake'], when:f => !!f.canOn && toolLv(f, 'can') < 2 && openPlots(f).filter(i => plotAt(f, i)).length > canCap(f),
      text:() => 'はたけが 広く なったね。かじやで じょうろ（{watering can}）を 強く すると、水が たくさん 入るよ'},
    {key:'ore', who:['smith'], when:f => !!f.unlock.smith && mineLeft(f).length > 0 && !count(f.bag, 'copper') && !count(f.bag, 'silver') && !count(f.bag, 'gold'),
      text:() => 'こうせき（{ore}）は、やまの どうくつで とれる。どうぐばこで ハンマーを えらんで、岩を わるんだ'},
    {key:'junk', who:['kid', 'smith', 'mayor'], when:f => openPlots(f).some(i => soilOf(f, i) === 'junk'),
      text:() => 'はたけの じゃまものは、どうぐばこで どうぐを えらんで とるんだよ。いしは ハンマー（{hammer}）、くさは かま、えだは おの'},
    {key:'twig', who:['smith', 'kid', 'book'], when:f => twigLeft(f, 'farm').length > 0 && count(f.bag, 'wood') < 5,
      text:() => 'えだ（{branch}）は、ぼくじょうの さくの そばと もりに おちているよ。おので きると「き」に なる'},
    {key:'sow', who:['bake', 'zakka', 'mayor'], when:f => seedsNow(f).length > 0 && openPlots(f).some(i => soilOf(f, i) === 'ready'),
      text:() => 'あいている はたけが あるね。どうぐばこで「て」を えらんで、タネ（{seed}）を まこう。まいた日は 水が いらないよ'},
    {key:'ship', who:['zakka', 'bake', 'fisher'], when:f => (sellValue(f) >= 100 && sellValue(f)) || null,
      text:v => `もちものを しゅっかばこに 入れると、${v}コイン（{coin}）に なるよ`},
    {key:'house', who:['mayor'], when:f => f.house < 2 && f.coins >= HOUSE2.coins && count(f.bag, 'wood') >= HOUSE2.wood && count(f.bag, 'stone') >= HOUSE2.stone,
      text:() => 'き・いし・コインが そろったね。やくばで いえ（{house}）を 大きく できるよ。キッチンが つくんじゃ'},
    {key:'cook', who:['bake', 'zakka'], when:f => f.house >= 2 && Object.keys(RECIPES).some(k => Object.keys(RECIPES[k]).every(i => count(f.bag, i) >= RECIPES[k][i])),
      text:() => 'ざいりょうが そろっているね。いえの キッチンで りょうり（{cooking}）が できるよ'},
    {key:'fish', who:['fisher', 'trav'], when:(f, c) => (c.canFish && f.bait > 0 && f.bait) || null,
      text:n => `エサ（{bait}）が ${n}こ あるね。やまの みずうみか うみを タップすると、つりが できるよ`},
    {key:'forage', who:['trav', 'fisher', 'book'], when:(f, c) => GATE_ORDER.find(a => opened(c)(a) && forageLeft(f, a).length > 0) || null,
      text:a => `「${GATE_JA[a]}」に、ひろえる ものが あるよ。まいにち また 出てくるんだ（{every day}）`},
    {key:'sleep', who:['mayor', 'bake', 'book', 'zakka'], when:(f, c) => !!f.canOn && !!c.studyDone && f.slept !== c.dayKey,
      text:() => 'えいたんごが おわったら、いえの ベッド（{bed}）で ねよう。きょうの ことが にっきに のこるよ'},
    {key:'rain', who:ALLP, when:f => !!f.canOn && weatherOf(f) !== 'sun',
      text:() => 'きょうは 雨や 雪の日（{rainy day}）。さくもつは かってに ぬれるから、水やりは いらないよ'},
    {key:'gate_far', who:['trav'], when:(f, c) => { const g = nextGate(c.known || 0); return g && !g.soon ? g : null; },
      text:g => `つぎは「${g.ja}」。たんごを あと ${g.left}こ おぼえると ひらくよ（{Good luck!}）`},
    {key:'study', who:ALLP, when:(f, c) => !c.studyDone && !c.studyNone,
      text:() => 'えいたんご（{English words}）を すると、じょうろに 水が 入って、ぼくじょうの 1日が すすむよ'}
  ];
  function hintFor(f, id, c){
    c = c || {};
    if (f.hint[id] === c.dayKey) return null;
    for (const h of HINTS) {
      if (!h.who.includes(id) || f.hintSaid[h.key] === c.dayKey) continue;
      const v = h.when(f, c);
      if (v) { const text = h.text(v, f, c), m = text.match(/\{([^}]+)\}/); return {key:h.key, text, en:m ? m[1] : ''}; }
    }
    return null;
  }
  function markHint(f, id, key, dayKey){ f.hint[id] = dayKey; f.hintSaid[key] = dayKey; }
  /* ざっかや */
  const ZAKKA = [{id:'present', cost:80}, {id:'cookie', cost:40}];
  function buyZakka(f, id){
    const z = ZAKKA.find(z => z.id === id); if (!z) return {ok:false, why:'none'};
    if (f.coins < z.cost) return {ok:false, why:'coins', need:z.cost - f.coins};
    f.coins -= z.cost; add(f.bag, id, 1); return {ok:true};
  }

  return {ANIMALS, MAX_BARN, BREAD_COST, ORDERS, BOOK_COST, buyAnimal, petBarn, stallCount, collectStall, canMake, orderFor, orderReward, deliver, buyBread, treat, buyBook, markHeard,
    CROPS, CROP_IDS, GOODS, FISH, FISH_IDS, FISH_ORDER, BAIT_PER_DAY, BAIT_MAX, FIELD_PLOTS, FIELD_ROW, FIELD_BASE, FIELD_STEPS, defOf,
    SEASONS, SEASON_LEN, FESTIVAL_DAY, CROP_SEASON, seasonOn, seasonOf, seasonDay, inSeason, seedsNow, weatherOf, LIKES, giveGift, HEART_EVENT, heartEventReady, heartEventDone,
    festivalToday, festivalOpen, festivalDone, ZAKKA, buyZakka,
    CAN_CAP, canCap, enableCan, addWater, isWet, needWater, waterPlot, waterMany, sleep, SLEEP_COIN, DIARY_MAX, TWIGS, twigLeft, cutTwig,
    NO_SHIP, shipCount, TOOLS, TOOL_STEPS, toolLv, toolNext, upgradeTool, MINE, MINE_HP, mineLeft, mineOre, hitMine, RECIPES, canCook, cook, HOUSE2, upgradeHouse, brushBarn, BABY_HEART,
    HINTS, hintFor, markHint, todoList, todoDone, keyDone, GATES, GATE_JA, GATE_ORDER, SOON, nextGate, newlyOpen, CHESTS, chestsOf, openChest, gateOpen, FORAGE, forageItem, forageLeft, pickSpot, masterDone, MASTER_N, SEA_FISH, JUNK, JUNK_PER_DAY, SCENE_ROCK_HP, soilOf, till, tillList, hitJunk, hitSceneRock, weedsLeft, cutWeed,
    isOpen, plotAt, openPlots, nextFieldStep, buyField, rowPlots, rowOpen, harvestRow, plantRow, rowInfo, harvestList, plantList, listInfo, homePlots, useBait, catchFish,
    DECOR, PLOT_STEPS, MAX_PLOTS, MAX_HENS, CHICK_COST, CHICK_DAYS, HEART_MAX, BIG_EGG_HEART, COIN,
    newFarm, fix, count, coinFor, earn, isUnlocked, stageOf, daysLeft, plant, harvest, useFert, sellValue, shipAll, buySeed,
    nextPlotStep, buyPlots, buyChick, buyDecor, talkTo, talkedToday, isAdult, petHen, petPet, nestCount, collectEggs, dayEnd, reviewBonus, weedCount, meadowFlowers, seasonLabel};
})();
if (typeof module !== 'undefined') module.exports = FarmLogic;
