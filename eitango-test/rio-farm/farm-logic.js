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
    bigegg: {ja:'おおきい たまご', en:'big egg', sell:40}
  };
  /* さかな（やまの つりばで つれる）。運ではなく、つった数で出る順番が決まる */
  const FISH = {
    goldfish: {ja:'きんぎょ', en:'goldfish', sell:8},
    shrimp:   {ja:'えび',     en:'shrimp',   sell:10},
    carp:     {ja:'こい',     en:'carp',     sell:12},
    trout:    {ja:'ます',     en:'trout',    sell:15},
    crab:     {ja:'かに',     en:'crab',     sell:18},
    catfish:  {ja:'なまず',   en:'catfish',  sell:22},
    salmon:   {ja:'さけ',     en:'salmon',   sell:30},
    eel:      {ja:'うなぎ',   en:'eel',      sell:40}
  };
  const FISH_IDS = Object.keys(FISH);
  const FISH_ORDER = ['goldfish', 'shrimp', 'carp', 'goldfish', 'trout', 'shrimp', 'crab', 'carp', 'trout', 'catfish', 'salmon', 'eel'];
  const BAIT_PER_DAY = 5, BAIT_MAX = 10;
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
  const COIN = {o:3, d:2, x:0, retry:1, combo:2, daily:30};
  const HEN_NAMES = ['コッコ', 'ピヨ', 'たまこ'];

  function newFarm(exp){
    return {v:1, savedAt:0, intro:false, coins:Math.min(400, 100 + Math.floor((exp || 0) / 20)), day:0, grown:'',
      plotN:6, plots:new Array(MAX_PLOTS).fill(null), seeds:{turnip:6}, bag:{}, nest:{},
      hens:[{name:HEN_NAMES[0], heart:0, age:CHICK_DAYS, pet:''}],
      pet:null, decor:{}, friends:{}, field:new Array(FIELD_PLOTS).fill(null), fieldN:0, bait:BAIT_PER_DAY, fishN:0, fishDex:{}, fert:0, fertDate:'', harvested:0, earned:0, lastSeed:'turnip'};
  }
  /* こわれた・古い保存を受け取っても動くように形をととのえる */
  function fix(f){
    const d = newFarm(0);
    if (!f || typeof f !== 'object') return d;
    Object.keys(d).forEach(k => { if (f[k] === undefined || f[k] === null && k !== 'pet') f[k] = d[k]; });
    ['coins', 'day', 'fert', 'harvested', 'earned', 'savedAt', 'bait', 'fishN'].forEach(k => { f[k] = Math.max(0, Math.floor(+f[k] || 0)); });
    f.bait = Math.min(BAIT_MAX, f.bait);
    f.fieldN = Math.min(FIELD_PLOTS, Math.max(0, Math.floor((+f.fieldN || 0) / FIELD_ROW) * FIELD_ROW));
    if (!Array.isArray(f.field)) f.field = [];
    f.field = f.field.slice(0, FIELD_PLOTS).map(p => p && CROPS[p.c] ? {c:p.c, g:Math.max(0, Math.floor(+p.g || 0))} : null);
    while (f.field.length < FIELD_PLOTS) f.field.push(null);
    f.plotN = Math.min(MAX_PLOTS, Math.max(6, Math.floor(+f.plotN || 6)));
    if (!Array.isArray(f.plots)) f.plots = [];
    f.plots = f.plots.slice(0, MAX_PLOTS).map(p => p && CROPS[p.c] ? {c:p.c, g:Math.max(0, Math.floor(+p.g || 0))} : null);
    while (f.plots.length < MAX_PLOTS) f.plots.push(null);
    ['seeds', 'bag', 'nest', 'decor', 'friends', 'fishDex'].forEach(k => { if (!f[k] || typeof f[k] !== 'object' || Array.isArray(f[k])) f[k] = {}; });
    if (!Array.isArray(f.hens)) f.hens = d.hens;
    f.hens = f.hens.slice(0, MAX_HENS).map((h, i) => ({name:String((h && h.name) || HEN_NAMES[i] || 'コッコ').slice(0, 8),
      heart:Math.min(HEART_MAX, Math.max(0, Math.floor(+(h && h.heart) || 0))), age:Math.max(0, Math.floor(+(h && h.age) || 0)), pet:String((h && h.pet) || '')}));
    if (f.pet && typeof f.pet === 'object') f.pet = {kind:f.pet.kind === 'cat' ? 'cat' : 'dog', name:String(f.pet.name || '').slice(0, 8) || 'ポチ',
      heart:Math.min(HEART_MAX, Math.max(0, Math.floor(+f.pet.heart || 0))), pet:String(f.pet.pet || '')};
    else f.pet = null;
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
  /* はたけの番号：0〜11＝いえの前、12〜35＝ひろい はたけ */
  const isOpen = (f, i) => i >= 0 && (i < FIELD_BASE ? i < f.plotN : i - FIELD_BASE < f.fieldN);
  const plotAt = (f, i) => i < FIELD_BASE ? f.plots[i] : f.field[i - FIELD_BASE];
  function setPlot(f, i, v){ if (i < FIELD_BASE) f.plots[i] = v; else f.field[i - FIELD_BASE] = v; }
  const openPlots = f => { const a = []; for (let i = 0; i < FIELD_BASE + FIELD_PLOTS; i++) if (isOpen(f, i)) a.push(i); return a; };

  function plant(f, i, crop){
    if (!isOpen(f, i)) return {ok:false, why:'locked'};
    if (plotAt(f, i)) return {ok:false, why:'used'};
    if (!CROPS[crop] || count(f.seeds, crop) < 1) return {ok:false, why:'noseed'};
    add(f.seeds, crop, -1); setPlot(f, i, {c:crop, g:0}); f.lastSeed = crop;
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
    return {ok:true, crop:p.c, newCrops:after.filter(id => !before.includes(id))};
  }
  function useFert(f, i){
    const p = isOpen(f, i) ? plotAt(f, i) : null;
    if (!p || stageOf(p) === 'ripe' || f.fert < 1) return {ok:false};
    f.fert--; p.g++;
    return {ok:true, ripe:stageOf(p) === 'ripe'};
  }
  function sellValue(f){
    let v = 0;
    Object.keys(f.bag).forEach(k => { const d = defOf(k); if (d) v += d.sell * count(f.bag, k); });
    return v;
  }
  function shipAll(f){
    const items = Object.keys(f.bag).filter(k => defOf(k) && count(f.bag, k) > 0).map(k => ({id:k, n:count(f.bag, k)}));
    const coins = sellValue(f);
    f.bag = {}; earn(f, coins);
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
    f.coins -= s.cost; f.plotN = s.n;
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
    f.coins -= s.cost; f.fieldN = s.n;
    return {ok:true, n:s.n};
  }
  const rowPlots = r => { const a = []; for (let c = 0; c < FIELD_ROW; c++) a.push(FIELD_BASE + r * FIELD_ROW + c); return a; };
  const rowOpen = (f, r) => r >= 0 && (r + 1) * FIELD_ROW <= f.fieldN;
  /* 1れつ まとめて しゅうかく／まく（作業が長くならないように） */
  function harvestRow(f, r){
    const got = [], news = [];
    if (rowOpen(f, r)) rowPlots(r).forEach(i => { const h = harvest(f, i); if (h.ok) { got.push({i, crop:h.crop}); h.newCrops.forEach(c => news.push(c)); } });
    return {got, newCrops:news};
  }
  function plantRow(f, r, crop){
    const done = [];
    if (rowOpen(f, r)) rowPlots(r).forEach(i => { if (plant(f, i, crop).ok) done.push(i); });
    return {done};
  }
  function rowInfo(f, r){
    const ps = rowOpen(f, r) ? rowPlots(r).map(i => plotAt(f, i)) : [];
    return {open:rowOpen(f, r), ripe:ps.filter(p => stageOf(p) === 'ripe').length, empty:ps.filter(p => !p).length};
  }
  /* つり：エサを1こ つかう → クイズに せいかいすると つれる。出る さかなは つった数で きまる */
  function useBait(f){ if (f.bait < 1) return false; f.bait--; return true; }
  function catchFish(f){
    const id = FISH_ORDER[f.fishN % FISH_ORDER.length], first = !count(f.fishDex, id);
    f.fishN++; add(f.bag, id, 1); add(f.fishDex, id, 1);
    return {id, first};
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
    f.grown = today; f.day++;
    const grew = [], ripe = [];
    openPlots(f).forEach(i => {
      const p = plotAt(f, i); if (!p) return;
      if (stageOf(p) !== 'ripe') { p.g++; grew.push(i); if (stageOf(p) === 'ripe') ripe.push(i); }
    });
    const baitBefore = f.bait; f.bait = Math.min(BAIT_MAX, f.bait + BAIT_PER_DAY);
    let eggs = 0; const grownUp = [];
    f.hens.forEach((h, i) => {
      const was = isAdult(h);
      if (was) { add(f.nest, h.heart >= BIG_EGG_HEART ? 'bigegg' : 'egg', 1); eggs++; }
      h.age++;
      if (!was && isAdult(h)) grownUp.push(i);
    });
    earn(f, COIN.daily);
    return {grew, ripe, eggs, grownUp, bonus:COIN.daily, bait:f.bait - baitBefore};
  }
  /* 「ふくしゅうだけ」をやったごほうび：ひりょう1こ（1日1回） */
  function reviewBonus(f, today){
    if (f.fertDate === today) return false;
    f.fertDate = today; f.fert++;
    return true;
  }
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
  function seasonLabel(f){ return {season:'はる', day:f.day + 1}; }

  return {CROPS, CROP_IDS, GOODS, FISH, FISH_IDS, FISH_ORDER, BAIT_PER_DAY, BAIT_MAX, FIELD_PLOTS, FIELD_ROW, FIELD_BASE, FIELD_STEPS, defOf,
    isOpen, plotAt, openPlots, nextFieldStep, buyField, rowPlots, rowOpen, harvestRow, plantRow, rowInfo, useBait, catchFish,
    DECOR, PLOT_STEPS, MAX_PLOTS, MAX_HENS, CHICK_COST, CHICK_DAYS, HEART_MAX, BIG_EGG_HEART, COIN,
    newFarm, fix, count, coinFor, earn, isUnlocked, stageOf, daysLeft, plant, harvest, useFert, sellValue, shipAll, buySeed,
    nextPlotStep, buyPlots, buyChick, buyDecor, talkTo, talkedToday, isAdult, petHen, petPet, nestCount, collectEggs, dayEnd, reviewBonus, weedCount, meadowFlowers, seasonLabel};
})();
if (typeof module !== 'undefined') module.exports = FarmLogic;
