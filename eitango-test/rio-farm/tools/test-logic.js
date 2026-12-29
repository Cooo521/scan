/* 牧場のルールのテスト。 node tools/test-logic.js */
const assert = require('assert');
const L = require('../farm-logic.js');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

t('ひっこし：コインは 100＋経験値÷20（上限400）、かぶのタネ6こ、にわとり1わ', () => {
  assert.strictEqual(L.newFarm(0).coins, 100);
  assert.strictEqual(L.newFarm(2400).coins, 220);
  assert.strictEqual(L.newFarm(999999).coins, 400);
  const f = L.newFarm(0);
  assert.strictEqual(f.seeds.turnip, 6); assert.strictEqual(f.hens.length, 1); assert.strictEqual(f.plotN, 6);
});
t('コイン：○3 △2 ×0、3コンボで＋2、もう1回タイムの○は1', () => {
  assert.strictEqual(L.coinFor('o', 'main', false), 3);
  assert.strictEqual(L.coinFor('o', 'main', true), 5);
  assert.strictEqual(L.coinFor('d', 'main', false), 2);
  assert.strictEqual(L.coinFor('x', 'main', false), 0);
  assert.strictEqual(L.coinFor('o', 'retry', false), 1);
  assert.strictEqual(L.coinFor('x', 'retry', false), 0);
});
t('かぶ：まいて2日で収穫、タネが減る', () => {
  const f = L.newFarm(0);
  assert.ok(L.plant(f, 0, 'turnip').ok);
  assert.strictEqual(f.seeds.turnip, 5);
  assert.strictEqual(L.stageOf(f.plots[0]), 'seed');
  assert.ok(!L.harvest(f, 0).ok);
  L.dayEnd(f, '2026-12-05'); assert.strictEqual(L.stageOf(f.plots[0]), 'sprout');
  const r = L.dayEnd(f, '2026-12-06'); assert.deepStrictEqual(r.ripe, [0]);
  assert.ok(L.harvest(f, 0).ok);
  assert.strictEqual(f.bag.turnip, 1); assert.strictEqual(f.plots[0], null); assert.strictEqual(f.harvested, 1);
});
t('同じ日に2回おわっても、育つのは1回ぶん', () => {
  const f = L.newFarm(0); L.plant(f, 0, 'turnip');
  assert.ok(L.dayEnd(f, '2026-12-05'));
  assert.strictEqual(L.dayEnd(f, '2026-12-05'), null);
  assert.strictEqual(f.plots[0].g, 1); assert.strictEqual(f.day, 1);
});
t('休んでも枯れない（日付があいても1日ぶん進むだけ）', () => {
  const f = L.newFarm(0); f.seeds.potato = 1; assert.ok(L.plant(f, 0, 'potato').ok);
  L.dayEnd(f, '2026-12-05'); L.dayEnd(f, '2026-12-20');
  assert.strictEqual(f.plots[0].g, 2); assert.strictEqual(f.day, 2);
});
t('まけない場所：ロック中・使用中・タネなし', () => {
  const f = L.newFarm(0);
  assert.strictEqual(L.plant(f, 6, 'turnip').why, 'locked');
  L.plant(f, 0, 'turnip'); assert.strictEqual(L.plant(f, 0, 'turnip').why, 'used');
  assert.strictEqual(L.plant(f, 1, 'potato').why, 'noseed');
});
t('出荷：もちもの全部がコインになる', () => {
  const f = L.newFarm(0); f.bag = {turnip:2, egg:1, bigegg:1};
  assert.strictEqual(L.sellValue(f), 110);
  const r = L.shipAll(f);
  assert.strictEqual(r.coins, 110); assert.strictEqual(f.coins, 210); assert.deepStrictEqual(f.bag, {});
});
t('お店：コインが足りないと買えない／収穫6こでキャベツ・15こでいちごが出る', () => {
  const f = L.newFarm(0);
  assert.strictEqual(L.buySeed(f, 'cabbage').why, 'locked');
  f.harvested = 6; assert.ok(L.buySeed(f, 'cabbage').ok); assert.strictEqual(f.coins, 60);
  assert.strictEqual(L.buySeed(f, 'cabbage', 5).why, 'coins');
  assert.ok(!L.isUnlocked(f, 'berry')); f.harvested = 15; assert.ok(L.isUnlocked(f, 'berry'));
});
t('収穫したとき、新しく出たタネがわかる', () => {
  const f = L.newFarm(0); f.harvested = 5; f.plots[0] = {c:'turnip', g:2};
  assert.deepStrictEqual(L.harvest(f, 0).newCrops, ['cabbage']);
});
t('いちご：収穫しても株が残り、2日でまた実る', () => {
  const f = L.newFarm(0); f.plots[0] = {c:'berry', g:4};
  L.harvest(f, 0);
  assert.strictEqual(L.stageOf(f.plots[0]), 'mid');
  L.dayEnd(f, 'a'); L.dayEnd(f, 'b');
  assert.strictEqual(L.stageOf(f.plots[0]), 'ripe');
});
t('畑をひろげる：6→9（250）→12（600）', () => {
  const f = L.newFarm(0); f.coins = 900;
  assert.strictEqual(L.buyPlots(f).n, 9); assert.strictEqual(f.coins, 650);
  assert.strictEqual(L.buyPlots(f).n, 12); assert.strictEqual(f.coins, 50);
  assert.strictEqual(L.buyPlots(f).why, 'max');
});
t('にわとり：1日1こ たまご、ハート5で大きいたまご、なでるのは1日1回', () => {
  const f = L.newFarm(0);
  assert.strictEqual(L.dayEnd(f, 'd1').eggs, 1);
  assert.strictEqual(f.nest.egg, 1);
  assert.ok(L.petHen(f, 0, 'd1').up); assert.ok(!L.petHen(f, 0, 'd1').up);
  f.hens[0].heart = 5; L.dayEnd(f, 'd2');
  assert.strictEqual(f.nest.bigegg, 1);
  const got = L.collectEggs(f);
  assert.deepStrictEqual(got, {egg:1, bigegg:1}); assert.strictEqual(L.nestCount(f), 0); assert.strictEqual(f.bag.egg, 1);
});
t('ひよこ：300コイン、3日で大人、3わまで', () => {
  const f = L.newFarm(0); f.coins = 1000;
  assert.ok(L.buyChick(f).ok); assert.ok(!L.isAdult(f.hens[1]));
  L.dayEnd(f, 'a'); L.dayEnd(f, 'b');
  assert.strictEqual(L.dayEnd(f, 'c').grownUp[0], 1);
  assert.strictEqual(L.dayEnd(f, 'd').eggs, 2);
  assert.ok(L.buyChick(f).ok); assert.strictEqual(L.buyChick(f).why, 'max');
});
t('ひりょう：ふくしゅうだけで1日1こ、使うと1段階すすむ', () => {
  const f = L.newFarm(0);
  assert.ok(L.reviewBonus(f, 'd1')); assert.ok(!L.reviewBonus(f, 'd1')); assert.strictEqual(f.fert, 1);
  L.plant(f, 0, 'turnip');
  assert.ok(L.useFert(f, 0).ok); assert.strictEqual(f.plots[0].g, 1); assert.strictEqual(f.fert, 0);
  assert.ok(!L.useFert(f, 0).ok);
});
t('雑草：復習まち15こまでは0、そのあと15こごとに1つ（最大6）', () => {
  assert.strictEqual(L.weedCount(0), 0); assert.strictEqual(L.weedCount(15), 0);
  assert.strictEqual(L.weedCount(16), 1); assert.strictEqual(L.weedCount(45), 2); assert.strictEqual(L.weedCount(999), 6);
});
t('花畑：0語は0本、1語でも1本、全部で満開', () => {
  assert.strictEqual(L.meadowFlowers(0, 2100, 48), 0);
  assert.strictEqual(L.meadowFlowers(1, 2100, 48), 1);
  assert.strictEqual(L.meadowFlowers(2100, 2100, 48), 48);
  assert.ok(L.meadowFlowers(90, 2100, 48) >= 8);
});
t('かざり：1つずつ買える。同じものは2回買えない', () => {
  const f = L.newFarm(0); f.coins = 450;
  assert.ok(L.buyDecor(f, 'scarecrow').ok); assert.strictEqual(f.coins, 250);
  assert.strictEqual(L.buyDecor(f, 'scarecrow').why, 'have');
  assert.strictEqual(L.buyDecor(f, 'bench').why, 'coins');
});
t('こわれた保存を受け取っても動く', () => {
  const bad = [null, 5, 'x', {}, {plots:'no', hens:7, coins:-50, seeds:[], pet:'dog'}, {plots:[{c:'dragon', g:1}, {c:'turnip', g:-3}], plotN:99, lastSeed:'zzz'}];
  bad.forEach(b => {
    const f = L.fix(b);
    assert.strictEqual(f.plots.length, 12); assert.ok(f.coins >= 0); assert.ok(f.plotN >= 6 && f.plotN <= 12);
    assert.ok(Array.isArray(f.hens)); assert.ok(L.dayEnd(f, 'z')); L.shipAll(f);
  });
  const f = L.fix({plots:[{c:'dragon', g:1}, {c:'turnip', g:-3}]});
  assert.strictEqual(f.plots[0], null); assert.strictEqual(f.plots[1].g, 0);
});
t('28日ぶんのお金の流れ：2週間は買うものが残っている', () => {
  const f = L.newFarm(2400); let spentOut = 0;
  for (let d = 0; d < 28; d++) {
    for (let i = 0; i < 22; i++) L.earn(f, L.coinFor('o', 'main', i % 3 === 2));
    for (let i = 0; i < 4; i++) L.earn(f, L.coinFor('d', 'main', false));
    for (let i = 0; i < 8; i++) L.earn(f, L.coinFor('o', 'retry', false));
    L.dayEnd(f, 'day' + d); L.collectEggs(f);
    for (let i = 0; i < f.plotN; i++) if (L.stageOf(f.plots[i]) === 'ripe') L.harvest(f, i);
    L.shipAll(f);
    if (L.nextPlotStep(f) && f.coins >= L.nextPlotStep(f).cost + 100) L.buyPlots(f);
    else if (f.hens.length < 3 && f.coins >= 400) L.buyChick(f);
    else { const want = Object.keys(L.DECOR).find(k => !f.decor[k]); if (want && f.coins >= L.DECOR[want].cost + 100) L.buyDecor(f, want); }
    for (let i = 0; i < f.plotN; i++) {
      if (f.plots[i]) continue;
      while (f.junk[i]) L.hitJunk(f, i);
      L.till(f, i);
      const pick = ['berry', 'cabbage', 'potato', 'turnip'].find(c => L.isUnlocked(f, c) && (f.seeds[c] > 0 || L.buySeed(f, c).ok));
      if (pick) L.plant(f, i, pick);
    }
    if (d === 6) console.log('    7日め: コイン', f.coins, '畑', f.plotN, 'とり', f.hens.length, '収穫', f.harvested);
    if (d === 13) { console.log('   14日め: コイン', f.coins, '畑', f.plotN, 'とり', f.hens.length, 'かざり', Object.keys(f.decor).length, '収穫', f.harvested); assert.ok(Object.keys(f.decor).length < 4, '14日めにまだ買うものがある'); }
  }
  console.log('   28日め: コイン', f.coins, '畑', f.plotN, 'とり', f.hens.length, '収穫', f.harvested);
  assert.strictEqual(f.plotN, 12); assert.strictEqual(f.hens.length, 3);
});
const T = require('../farm-talk.js');
t('町の人：なかよしは1日1つ。コインは増えない', () => {
  const f = L.newFarm(0), c = f.coins;
  assert.deepStrictEqual(L.talkTo(f, 'book', 'd1'), {up:true, heart:1, first:true});
  assert.strictEqual(L.talkTo(f, 'book', 'd1').up, false);
  assert.ok(L.talkedToday(f, 'book', 'd1')); assert.ok(!L.talkedToday(f, 'bake', 'd1'));
  assert.strictEqual(L.talkTo(f, 'book', 'd2').heart, 2); assert.strictEqual(f.coins, c);
  const g = L.fix({friends:{book:{heart:99, last:5}, x:null}});
  assert.strictEqual(g.friends.book.heart, 10); assert.strictEqual(g.friends.x.heart, 0);
});
t('豆知識：3人×40こ。新しい話は1日2人（1日おきに交代）で、80日で一回り', () => {
  const days = []; for (let d = 1; d <= 28; d++) days.push('2027-02-' + String(d).padStart(2, '0'));
  days.forEach(ymd => {
    const on = ['book', 'bake', 'trav', 'kid'].filter(id => T.isTurn(id, ymd));
    assert.strictEqual(on.length, 2); assert.ok(on.join() === 'book,kid' || on.join() === 'bake,trav');
  });
  assert.notStrictEqual(T.isTurn('book', days[0]), T.isTurn('book', days[1]));
  ['book', 'bake', 'trav'].forEach(id => {
    assert.strictEqual(T.TALK[id].length, 40);
    const on = days.filter(ymd => T.isTurn(id, ymd)), seen = new Set(on.map(ymd => T.pick(id, ymd).index));
    assert.strictEqual(seen.size, on.length, '自分の番の日は毎回ちがう話');
    days.forEach((ymd, k) => { if (k > 0 && !T.isTurn(id, ymd)) assert.strictEqual(T.pick(id, ymd).index, T.pick(id, days[k - 1]).index, '番でない日は前の日と同じ話'); });
    assert.strictEqual(T.pick(id, '2026-12-05').index, T.pick(id, '2027-02-23').index, '80日で一回り');
    T.TALK[id].forEach(x => { assert.ok(x[0] && x[1]); assert.strictEqual((x[0].match(/\{/g) || []).length, (x[0].match(/\}/g) || []).length); });
  });
  assert.strictEqual(T.pick('nobody', '2026-12-05'), null); assert.ok(!T.isTurn('nobody', '2026-12-05'));
});
t('豆知識の表示：{…} が英語の見た目になり、記号はそのまま文字として出る', () => {
  assert.strictEqual(T.html('{I\'m full.} <b>&'), '<span class="en">I\'m full.</span> &lt;b&gt;&amp;');
});
t('クイズ：答えが選択肢に1つだけ入る。日がわり。単語が少ないと出さない', () => {
  const ws = []; for (let i = 0; i < 30; i++) ws.push({en:'w' + i, main:'い' + i});
  const q = T.quiz(ws, '2026-12-05');
  assert.strictEqual(q.options.length, 3); assert.strictEqual(q.options.filter(o => o === q.answer).length, 1); assert.strictEqual(new Set(q.options).size, 3);
  assert.deepStrictEqual(T.quiz(ws, '2026-12-05'), q);
  const days = new Set(); for (let d = 1; d <= 28; d++) days.add(T.quiz(ws, '2027-02-' + String(d).padStart(2, '0')).answer);
  assert.ok(days.size >= 8, '2日ごとに問題がかわる');
  const kd = ['2027-02-01', '2027-02-02', '2027-02-03'].map(y => [T.isTurn('kid', y), T.quiz(ws, y).answer]);
  kd.forEach((x, k) => { if (k > 0 && !x[0]) assert.strictEqual(x[1], kd[k - 1][1], 'ルカの番でない日は前の日と同じ問題'); });
  assert.strictEqual(T.quiz(ws.slice(0, 2), '2026-12-05'), null); assert.strictEqual(T.quiz(null, '2026-12-05'), null);
  assert.strictEqual(T.quiz([{en:'a', main:'x'}, {en:'b', main:'x'}, {en:'c', main:'x'}], '2026-12-05'), null);
});
t('ひろい はたけ：1れつ（6マス）ずつ 500→900→1400→2000 で ひろがる', () => {
  const f = L.newFarm(0); f.coins = 5000;
  assert.ok(!L.isOpen(f, 12)); assert.strictEqual(L.plant(f, 12, 'turnip').why, 'locked');
  assert.strictEqual(L.buyField(f).n, 6); assert.strictEqual(f.coins, 4500);
  assert.ok(L.isOpen(f, 12)); assert.ok(L.isOpen(f, 17)); assert.ok(!L.isOpen(f, 18));
  L.buyField(f); L.buyField(f); assert.strictEqual(L.buyField(f).n, 24); assert.strictEqual(f.coins, 200);
  assert.strictEqual(L.buyField(f).why, 'max'); assert.ok(L.isOpen(f, 35)); assert.ok(!L.isOpen(f, 36));
  const g = L.newFarm(0); assert.strictEqual(L.buyField(g).why, 'coins');
});
t('ひろい はたけ：まいて育てて収穫できる。いえの前の はたけとは べつに かぞえる', () => {
  const f = L.newFarm(0); f.fieldN = 6;
  assert.ok(L.plant(f, 12, 'turnip').ok); assert.strictEqual(f.plots[0], null); assert.strictEqual(f.field[0].c, 'turnip');
  const a = L.dayEnd(f, 'a'); assert.deepStrictEqual(a.grew, [12]);
  assert.deepStrictEqual(L.dayEnd(f, 'b').ripe, [12]);
  assert.ok(L.harvest(f, 12).ok); assert.strictEqual(f.field[0], null); assert.strictEqual(f.bag.turnip, 1);
  f.fert = 1; f.junk = {}; f.hard = {}; L.plant(f, 13, 'turnip'); assert.ok(L.useFert(f, 13).ok); assert.strictEqual(f.field[1].g, 1);
});
t('1れつ まとめて：しゅうかくと タネまき（タネの数だけ）', () => {
  const f = L.newFarm(0); f.fieldN = 12; f.seeds = {turnip:4};
  assert.deepStrictEqual(L.plantRow(f, 0, 'turnip').done, [12, 13, 14, 15]);
  assert.deepStrictEqual(L.rowInfo(f, 0), {open:true, ripe:0, empty:2, hard:0, junk:0});
  L.dayEnd(f, 'a'); L.dayEnd(f, 'b');
  assert.strictEqual(L.rowInfo(f, 0).ripe, 4);
  assert.strictEqual(L.harvestRow(f, 0).got.length, 4); assert.strictEqual(f.bag.turnip, 4);
  assert.strictEqual(L.harvestRow(f, 0).got.length, 0);
  assert.strictEqual(L.plantRow(f, 3, 'turnip').done.length, 0); assert.ok(!L.rowInfo(f, 3).open);
});
t('新しい作物：こむぎは10こ、にんじんは25こ 収穫で登場', () => {
  const f = L.newFarm(0); f.harvested = 9; assert.ok(!L.isUnlocked(f, 'wheat'));
  f.harvested = 10; assert.ok(L.isUnlocked(f, 'wheat')); assert.ok(!L.isUnlocked(f, 'carrot'));
  f.harvested = 25; assert.ok(L.isUnlocked(f, 'carrot'));
});
t('エサ：はじめに3こ。きょうの分がおわると＋3（6こまで）。1日1回だけ', () => {
  const f = L.newFarm(0); assert.strictEqual(f.bait, 3);
  for (let i = 0; i < 3; i++) assert.ok(L.useBait(f));
  assert.ok(!L.useBait(f));
  assert.strictEqual(L.dayEnd(f, 'a').bait, 3); assert.strictEqual(f.bait, 3);
  assert.strictEqual(L.dayEnd(f, 'a'), null); assert.strictEqual(f.bait, 3);
  L.dayEnd(f, 'b'); L.dayEnd(f, 'c'); assert.strictEqual(f.bait, 6);
  assert.strictEqual(L.fix({bait:10}).bait, 6, '前の版で7こ以上持っていたら6こに');
});
t('さかな：つった数で出る順番が決まる（運ではない）。12ひきめが うなぎ', () => {
  const f = L.newFarm(0), g = L.newFarm(0), seq = [];
  for (let i = 0; i < 12; i++) { const r = L.catchFish(f); seq.push(r.id); assert.strictEqual(L.catchFish(g).id, r.id); }
  assert.strictEqual(seq[0], 'goldfish'); assert.strictEqual(seq[11], 'eel'); assert.strictEqual(new Set(seq).size, 8);
  assert.strictEqual(L.catchFish(f).first, false); assert.strictEqual(f.fishN, 13);
  assert.strictEqual(f.fishDex.goldfish, 3);
  const v = L.sellValue(f); assert.ok(v > 0); assert.strictEqual(L.shipAll(f).coins, v);
  seq.forEach(id => assert.ok(L.FISH[id]));
});
t('第1.5弾までのデータを受け取っても、はたけ・エサが足されて動く', () => {
  const old = {v:1, intro:true, coins:512, day:6, plotN:9, plots:[{c:'turnip', g:2}], seeds:{turnip:3}, bag:{egg:1}, hens:[{name:'コッコ', heart:3, age:9}], pet:{kind:'cat', name:'モカ'}, friends:{book:{heart:2, last:'x'}}};
  const f = L.fix(JSON.parse(JSON.stringify(old)));
  assert.strictEqual(f.coins, 512); assert.strictEqual(f.field.length, 24); assert.strictEqual(f.fieldN, 0); assert.strictEqual(f.bait, 3); assert.strictEqual(f.fishN, 0);
  assert.strictEqual(L.fix({fieldN:7, field:[{c:'zzz'}, {c:'wheat', g:1}], bait:99}).fieldN, 6);
  assert.strictEqual(L.fix({bait:99}).bait, 6); assert.strictEqual(L.fix({field:[{c:'zzz'}, {c:'wheat', g:1}]}).field[1].c, 'wheat');
});
t('つりクイズ：答えは選択肢に1つ。にがてな単語を3回に2回。回ごとに問題がかわる', () => {
  const ws = []; for (let i = 0; i < 40; i++) ws.push({en:'w' + i, main:'い' + i, st:i < 6 ? 'redo' : i < 10 ? 'hold' : 'grad'});
  const weakSet = new Set(ws.filter(w => w.st !== 'grad').map(w => w.en)); const ans = new Set();
  for (let n = 0; n < 9; n++) {
    const q = T.fishQuiz(ws, '2026-12-06', n);
    assert.strictEqual(q.options.filter(o => o === q.answer).length, 1); assert.strictEqual(new Set(q.options).size, 3);
    if (n % 3 !== 2) assert.ok(weakSet.has(q.answer), 'にがてな単語から出す');
    ans.add(q.answer);
  }
  assert.ok(ans.size >= 5);
  assert.deepStrictEqual(T.fishQuiz(ws, '2026-12-06', 1), T.fishQuiz(ws, '2026-12-06', 1));
  assert.strictEqual(T.fishQuiz(ws.slice(0, 2), '2026-12-06', 0), null);
  assert.ok(T.fishQuiz(ws.filter(w => w.st === 'grad'), '2026-12-06', 0));
});
t('なや：うし1200・ひつじ900、4とうまで。うしは毎日ミルク、ひつじは3日ごと（なかよしだと2日ごと）に け', () => {
  const f = L.newFarm(0); f.coins = 6000;
  assert.strictEqual(L.buyAnimal(f, 'cow').name, 'モーモ'); assert.ok(L.buyAnimal(f, 'sheep').ok); assert.strictEqual(f.coins, 3900);
  assert.strictEqual(L.buyAnimal(f, 'dragon').why, 'none');
  let r = L.dayEnd(f, 'd1'); assert.strictEqual(r.milk, 1); assert.strictEqual(r.wool, 0);
  L.dayEnd(f, 'd2'); r = L.dayEnd(f, 'd3'); assert.strictEqual(r.wool, 1);
  assert.strictEqual(L.stallCount(f), 4);
  assert.deepStrictEqual(L.collectStall(f), {milk:3, wool:1}); assert.strictEqual(f.bag.milk, 3); assert.strictEqual(L.stallCount(f), 0);
  assert.ok(L.petBarn(f, 0, 'd3').up); assert.ok(!L.petBarn(f, 0, 'd3').up);
  f.barn[1].heart = 5; L.dayEnd(f, 'd4'); assert.strictEqual(f.stall.wool, 1);
  L.buyAnimal(f, 'cow'); assert.strictEqual(f.barn[2].name, 'ミルク'); L.buyAnimal(f, 'sheep'); assert.strictEqual(L.buyAnimal(f, 'cow').why, 'max');
  const g = L.newFarm(0); assert.strictEqual(L.buyAnimal(g, 'cow').why, 'coins');
  assert.strictEqual(L.sellValue({bag:{milk:1, wool:1}}), 165);
});
t('パンやの おねがい：1日1つ。作れる物からだけ出る。とどけると 1.5ばいのコインと パン1こ', () => {
  const f = L.newFarm(0), c = f.coins;
  for (let d = 0; d < 30; d++) { const o = L.orderFor(L.newFarm(0), 'day' + d, d); assert.ok(['turnip', 'egg', 'potato'].includes(o.id), 'はじめは かぶ・たまご・じゃがいも だけ'); }
  const o = L.orderFor(f, 'd1', 0); assert.strictEqual(o.id, 'turnip'); assert.strictEqual(L.orderFor(f, 'd1', 5), o);
  assert.strictEqual(L.deliver(f, 'd1').why, 'short');
  f.bag.turnip = 4; const r = L.deliver(f, 'd1');
  assert.deepStrictEqual(r, {ok:true, coins:113, bread:1}); assert.strictEqual(f.coins, c + 113); assert.strictEqual(f.bag.turnip, 1); assert.strictEqual(f.bread, 1);
  assert.strictEqual(L.deliver(f, 'd1').why, 'done'); assert.strictEqual(L.deliver(f, 'd2').why, 'none');
  assert.notStrictEqual(L.orderFor(f, 'd2', 1).date, 'd1'); assert.ok(!f.order.done);
  const g = L.newFarm(0); g.harvested = 30; g.barn = [{kind:'cow', name:'x', heart:0, days:0, pet:''}];
  const ids = new Set(); for (let d = 0; d < 10; d++) ids.add(L.orderFor(g, 'x' + d, d).id);
  assert.ok(ids.has('milk')); assert.ok(ids.has('wheat')); assert.ok(ids.has('carrot'));
  const h = L.newFarm(0); h.hens = []; h.harvested = 0; assert.ok(L.orderFor(h, 'd', 1));
});
t('パン：60コイン。あげると ハートが1つ ふえる（10まで）', () => {
  const f = L.newFarm(0); f.pet = {kind:'dog', name:'ポチ', heart:9, pet:''}; f.coins = 200;
  assert.strictEqual(L.treat(f, {type:'pet'}).why, 'bread');
  assert.ok(L.buyBread(f).ok); assert.ok(L.buyBread(f).ok); assert.ok(L.buyBread(f).ok); assert.strictEqual(L.buyBread(f).why, 'coins'); assert.strictEqual(f.coins, 20);
  assert.strictEqual(L.treat(f, {type:'pet'}).heart, 10); assert.strictEqual(L.treat(f, {type:'pet'}).why, 'full'); assert.strictEqual(f.bread, 2);
  assert.strictEqual(L.treat(f, {type:'hen', i:0}).heart, 1); assert.strictEqual(L.treat(f, {type:'barn', i:0}).why, 'none');
});
t('えほん：150コインで じゅんばんに 1さつずつ', () => {
  const f = L.newFarm(0); f.coins = 320;
  assert.strictEqual(L.buyBook(f, 12).index, 0); assert.strictEqual(L.buyBook(f, 12).index, 1); assert.strictEqual(L.buyBook(f, 12).why, 'coins');
  f.coins = 9999; f.books = 12; assert.strictEqual(L.buyBook(f, 12).why, 'max');
  assert.strictEqual(T.BOOKS.length, 12);
  T.BOOKS.forEach(b => { assert.ok(b.title && b.ja); assert.ok(b.lines.length >= 4 && b.lines.length <= 6); b.lines.forEach(l => { assert.ok(l[0] && l[1]); assert.ok(l[0].split(' ').length <= 14, 'みじかい文: ' + l[0]); }); });
});
t('まめちしきノート：きいた話を 1回ずつ 記録する', () => {
  const f = L.newFarm(0);
  assert.ok(L.markHeard(f, 'book', 3)); assert.ok(!L.markHeard(f, 'book', 3)); assert.ok(L.markHeard(f, 'bake', 3));
  assert.deepStrictEqual(f.heard, {book:[3], bake:[3]});
});
t('しゅっかの きろく：出荷した数が たまる', () => {
  const f = L.newFarm(0); f.bag = {turnip:2, egg:1}; L.shipAll(f); f.bag = {turnip:1}; L.shipAll(f);
  assert.deepStrictEqual(f.shipped, {turnip:3, egg:1});
});
t('第2弾の1回目までのデータを受け取っても、なや・パン・本が足されて動く', () => {
  const f = L.fix({coins:100, fieldN:6, bait:3, barn:[{kind:'cow'}, {kind:'zzz'}, null], order:{id:'zzz'}, books:'x'});
  assert.strictEqual(f.barn.length, 1); assert.strictEqual(f.barn[0].name, 'うし'); assert.strictEqual(f.order, null); assert.strictEqual(f.books, 0); assert.strictEqual(f.bread, 0);
  assert.ok(L.dayEnd(f, 'z').milk === 1);
});
t('いえの前の はたけも まとめて しゅうかく・まく', () => {
  const f = L.newFarm(0); f.seeds = {turnip:4};
  assert.deepStrictEqual(L.homePlots(f), [0, 1, 2, 3, 4, 5]);
  assert.deepStrictEqual(L.plantList(f, L.homePlots(f), 'turnip').done, [0, 1, 2, 3]);
  assert.deepStrictEqual(L.listInfo(f, L.homePlots(f)), {ripe:0, empty:2, hard:0, junk:0});
  L.dayEnd(f, 'a'); L.dayEnd(f, 'b');
  assert.strictEqual(L.listInfo(f, L.homePlots(f)).ripe, 4);
  assert.strictEqual(L.harvestList(f, L.homePlots(f)).got.length, 4); assert.strictEqual(f.bag.turnip, 4);
  f.plotN = 9; assert.strictEqual(L.homePlots(f).length, 9);
});
t('土：収穫すると かたくなる。たがやすと タネを まける（いちごは 株が残るので そのまま）', () => {
  const f = L.newFarm(0); f.seeds = {turnip:3, berry:1};
  assert.strictEqual(L.soilOf(f, 0), 'ready'); assert.strictEqual(L.soilOf(f, 6), 'locked');
  L.plant(f, 0, 'turnip'); assert.strictEqual(L.soilOf(f, 0), 'crop');
  L.dayEnd(f, 'a'); L.dayEnd(f, 'b'); f.junk = {}; L.harvest(f, 0);
  assert.strictEqual(L.soilOf(f, 0), 'hard'); assert.strictEqual(L.plant(f, 0, 'turnip').why, 'hard');
  assert.ok(L.till(f, 0).ok); assert.ok(!L.till(f, 0).ok); assert.strictEqual(L.soilOf(f, 0), 'ready'); assert.ok(L.plant(f, 0, 'turnip').ok);
  f.plots[1] = {c:'berry', g:4}; L.harvest(f, 1); assert.strictEqual(L.soilOf(f, 1), 'crop');
});
t('じゃまもの：1日2こまで、あいている はたけに出る。ぜんぶ 植えてあれば 出ない。同じ日なら 同じ場所', () => {
  const f = L.newFarm(0), g = L.newFarm(0);
  const a = L.dayEnd(f, 'a').junk, b = L.dayEnd(g, 'a').junk;
  assert.strictEqual(a.length, 2); assert.deepStrictEqual(a, b);
  a.forEach(i => { assert.ok(L.JUNK[f.junk[i].k]); assert.strictEqual(L.soilOf(f, i), 'junk'); assert.strictEqual(L.plant(f, i, 'turnip').why, 'junk'); });
  const h = L.newFarm(0); h.seeds = {turnip:6}; for (let i = 0; i < 6; i++) L.plant(h, i, 'turnip');
  assert.deepStrictEqual(L.dayEnd(h, 'a').junk, []);
  const m = L.newFarm(0); for (let d = 0; d < 10; d++) L.dayEnd(m, 'd' + d);
  assert.strictEqual(Object.keys(m.junk).length, 6, 'あいているマスより多くは出ない');
});
t('道具：石はハンマー、草はかま、えだはおの。大きな石は3回。取ると いし・きが もらえて、土は かたい', () => {
  const f = L.newFarm(0);
  f.junk = {0:{k:'rock', hp:1}, 1:{k:'weed', hp:1}, 2:{k:'branch', hp:1}, 3:{k:'bigrock', hp:3}};
  let r = L.hitJunk(f, 0); assert.deepStrictEqual([r.done, r.tool, r.got], [true, 'hammer', {id:'stone', n:1}]);
  r = L.hitJunk(f, 1); assert.deepStrictEqual([r.done, r.tool, r.got], [true, 'sickle', null]);
  r = L.hitJunk(f, 2); assert.deepStrictEqual([r.done, r.tool, r.got], [true, 'axe', {id:'wood', n:1}]);
  r = L.hitJunk(f, 3); assert.deepStrictEqual([r.done, r.left], [false, 2]); L.hitJunk(f, 3); r = L.hitJunk(f, 3);
  assert.deepStrictEqual([r.done, r.got], [true, {id:'stone', n:3}]);
  assert.deepStrictEqual(f.bag, {stone:4, wood:1}); assert.deepStrictEqual(f.junk, {});
  [0, 1, 2, 3].forEach(i => assert.strictEqual(L.soilOf(f, i), 'hard'));
  assert.ok(!L.hitJunk(f, 0).ok); assert.ok(!L.hitJunk(f, 30).ok);
  assert.strictEqual(L.sellValue(f), 0);   // f12：いし・きは しゅっか しない（どうぐ・いえ・お話で つかう）
});
t('広げた はたけは あれた土地（かたい土＋じゃまもの）から はじまる', () => {
  const f = L.newFarm(0); f.coins = 9999;
  L.buyPlots(f); [6, 7, 8].forEach(i => assert.ok(['hard', 'junk'].includes(L.soilOf(f, i))));
  L.buyField(f); const st = [12, 13, 14, 15, 16, 17].map(i => L.soilOf(f, i));
  assert.ok(st.every(x => x === 'hard' || x === 'junk')); assert.ok(st.includes('junk'));
  assert.strictEqual(L.soilOf(f, 0), 'ready', '前からある はたけは そのまま');
});
t('まとめて：たがやす。まくのは たがやしてある所だけ', () => {
  const f = L.newFarm(0); f.seeds = {turnip:9}; f.hard = {0:1, 1:1}; f.junk = {2:{k:'rock', hp:1}};
  assert.deepStrictEqual(L.listInfo(f, L.homePlots(f)), {ripe:0, empty:3, hard:2, junk:1});
  assert.deepStrictEqual(L.plantList(f, L.homePlots(f), 'turnip').done, [3, 4, 5]);
  assert.deepStrictEqual(L.tillList(f, L.homePlots(f)).done, [0, 1]);
  assert.deepStrictEqual(L.listInfo(f, L.homePlots(f)), {ripe:0, empty:2, hard:0, junk:1});
});
t('けしきの石：ハンマー3回で こわれて いし2こ。こわしたら もう出ない', () => {
  const f = L.newFarm(0);
  assert.deepStrictEqual(L.hitSceneRock(f, 'farm1'), {ok:true, done:false, left:2}); L.hitSceneRock(f, 'farm1');
  assert.deepStrictEqual(L.hitSceneRock(f, 'farm1'), {ok:true, done:true, got:{id:'stone', n:2}});
  assert.ok(!L.hitSceneRock(f, 'farm1').ok); assert.strictEqual(f.bag.stone, 2); assert.strictEqual(f.broken.farm1, 1);
});
t('ふくしゅうの雑草：かまで かれる。つぎの日は また生える', () => {
  const f = L.newFarm(0);
  assert.strictEqual(L.weedsLeft(f, 3, 'd1'), 3);
  assert.strictEqual(L.cutWeed(f, 3, 'd1').left, 2); L.cutWeed(f, 3, 'd1'); L.cutWeed(f, 3, 'd1');
  assert.ok(!L.cutWeed(f, 3, 'd1').ok); assert.strictEqual(L.weedsLeft(f, 3, 'd1'), 0);
  assert.strictEqual(L.weedsLeft(f, 3, 'd2'), 3); assert.strictEqual(L.weedsLeft(f, 0, 'd2'), 0);
});
t('f5までのデータ：今の はたけは たがやしてある状態で引き継ぐ。こわれた値も直す', () => {
  const f = L.fix({plotN:9, plots:[{c:'turnip', g:1}, null, null], fieldN:6, coins:10});
  assert.strictEqual(L.soilOf(f, 0), 'crop'); assert.strictEqual(L.soilOf(f, 1), 'ready'); assert.strictEqual(L.soilOf(f, 12), 'ready');
  const g = L.fix({junk:{0:{k:'zzz'}, 1:{k:'bigrock', hp:99}, 99:{k:'rock'}, x:null}, hard:'no', weedCut:5});
  assert.deepStrictEqual(g.junk, {1:{k:'bigrock', hp:3}}); assert.deepStrictEqual(g.hard, {}); assert.strictEqual(g.weedCut.n, 0);
});
t('きょうの やること：まく → えいたんご → たまご → しゅっか の順。やることが ある所だけ「いま」', () => {
  const f = L.newFarm(0), c = {studyDone:false, studyNone:false, npcNew:2, canFish:true};
  let list = L.todoList(f, c), ids = list.map(t => t.id);
  assert.deepStrictEqual(ids, ['harvest', 'sow', 'study', 'eggs', 'talk', 'fish', 'ship']);
  assert.strictEqual(list.find(t => t.todo).id, 'sow', 'はじめは タネまき');
  assert.strictEqual(list.find(t => t.id === 'sow').text, 'タネを まく'); assert.strictEqual(list.find(t => t.id === 'sow').plot, 0);
  assert.ok(list.find(t => t.id === 'eggs').wait, 'たまごは えいたんごの あとで');
  for (let i = 0; i < 6; i++) L.plant(f, i, 'turnip');
  list = L.todoList(f, c); assert.strictEqual(list.find(t => t.todo).id, 'study'); assert.ok(list.find(t => t.id === 'harvest').wait);
  L.dayEnd(f, 'd1'); c.studyDone = true;
  list = L.todoList(f, c); assert.strictEqual(list.find(t => t.todo).id, 'eggs'); assert.strictEqual(list.find(t => t.id === 'eggs').area, 'coop');
  L.collectEggs(f); assert.strictEqual(L.todoList(f, c).find(t => t.todo).id, 'talk');
  c.npcNew = 0; assert.strictEqual(L.todoList(f, c).find(t => t.todo).id, 'fish');
  f.bait = 0; assert.strictEqual(L.todoList(f, c).find(t => t.todo).id, 'ship', 'しゅっかは さいご');
  L.shipAll(f); assert.ok(L.todoDone(L.todoList(f, c)), 'ぜんぶ おわり');
});
t('きょうの やること：じゃまもの・かたい土・タネなし・なやの どうぶつ', () => {
  const f = L.newFarm(0), c = {studyDone:true, studyNone:false, npcNew:0, canFish:false};
  f.junk = {2:{k:'rock', hp:1}}; f.hard = {2:1, 3:1}; f.bait = 0; f.nest = {};
  let list = L.todoList(f, c); assert.deepStrictEqual(list.filter(t => t.todo).map(t => [t.id, t.plot, t.text]), [['junk', 2, 'いし・くさを どうぐで とる'], ['sow', 3, 'かたい 土を たがやす']]);
  f.junk = {}; f.hard = {}; f.seeds = {}; f.coins = 50;
  list = L.todoList(f, c); assert.deepStrictEqual([list.find(t => t.id === 'sow').text, list.find(t => t.id === 'sow').shop, list.find(t => t.id === 'sow').todo], ['おみせで タネを かう', true, true]);
  f.coins = 3; assert.ok(!L.todoList(f, c).find(t => t.id === 'sow').todo, 'コインが足りないときは やることに しない');
  assert.ok(!L.todoList(f, c).some(t => t.id === 'barn')); f.barn = [{kind:'cow', name:'x', heart:0, days:0, pet:''}]; f.stall = {milk:1};
  assert.strictEqual(L.todoList(f, c).find(t => t.id === 'barn').todo, true);
  f.hens = []; assert.ok(!L.todoList(f, c).some(t => t.id === 'eggs'));
  const g = L.newFarm(0); g.seeds = {}; for (let i = 0; i < 6; i++) g.plots[i] = {c:'turnip', g:2};
  assert.strictEqual(L.todoList(g, {studyDone:false, studyNone:false, npcNew:0, canFish:true}).find(t => t.todo).id, 'harvest', '前の日に みのった分は 先に しゅうかく');
});
t('ことばの カギ：1回で せいかい なら +5コイン、やり直しは 0。回数を数える', () => {
  const f = L.newFarm(0), c = f.coins;
  assert.deepStrictEqual(L.keyDone(f, true), {coin:5}); assert.strictEqual(f.coins, c + 5);
  assert.deepStrictEqual(L.keyDone(f, false), {coin:0}); assert.strictEqual(f.coins, c + 5);
  assert.deepStrictEqual([f.keyN, f.keyOk], [2, 1]);
  const old = L.fix({coins:10, plots:[]}); assert.deepStrictEqual([old.keyN, old.keyOk], [0, 0]);
});
t('牧場の1日は「回」ごと：同じ日でも しるしが ちがえば もう1日 すすむ', () => {
  const f = L.newFarm(0); L.plant(f, 0, 'turnip');
  assert.ok(L.dayEnd(f, '2026-12-13')); assert.strictEqual(L.dayEnd(f, '2026-12-13'), null);
  const r2 = L.dayEnd(f, '2026-12-13#2'); assert.ok(r2); assert.strictEqual(f.day, 2); assert.strictEqual(L.stageOf(f.plots[0]), 'ripe');
  assert.strictEqual(L.dayEnd(f, '2026-12-13#2'), null); assert.ok(L.dayEnd(f, '2026-12-13#3')); assert.strictEqual(f.day, 3);
});
t('f9 ことばの とびら：おぼえた単語の数で ひらく', () => {
  assert.deepStrictEqual([L.GATES.forest, L.GATES.beach, L.GATES.cape], [170, 220, 280]);
  assert.ok(!L.gateOpen(169, 'forest')); assert.ok(L.gateOpen(170, 'forest')); assert.ok(!L.gateOpen(219, 'beach')); assert.ok(L.gateOpen(280, 'cape')); assert.ok(L.gateOpen(0, 'farm'));
});
t('f9 ひろいもの：1か所1こ。牧場の1日が すすむと また出る。しゅっか できる', () => {
  const f = L.newFarm(0); f.bag = {};
  assert.strictEqual(L.forageLeft(f, 'forest').length, 4); assert.strictEqual(L.forageLeft(f, 'beach').length, 3);
  const r = L.pickSpot(f, 'forest', 'fo0'); assert.deepStrictEqual(r, {ok:true, item:'mushroom'}); assert.deepStrictEqual(f.bag, {mushroom:1});
  assert.strictEqual(L.pickSpot(f, 'forest', 'fo0').ok, false); assert.strictEqual(L.pickSpot(f, 'forest', 'nope').ok, false);
  assert.strictEqual(L.forageLeft(f, 'forest').length, 3); assert.strictEqual(L.sellValue(f), 15);
  L.dayEnd(f, 'd1'); assert.strictEqual(L.forageLeft(f, 'forest').length, 4); assert.strictEqual(L.pickSpot(f, 'forest', 'fo0').item, 'nut', '日によって かわる');
  L.pickSpot(f, 'beach', 'be1'); assert.ok(f.bag.shell || f.bag.starfish);
});
t('f9 うみの つり：うみの さかなだけ。ずかんに のる', () => {
  const f = L.newFarm(0); f.bag = {};
  const a = L.catchFish(f, true), b = L.catchFish(f, true), c = L.catchFish(f);
  assert.deepStrictEqual([a.id, b.id, c.id], ['sardine', 'mackerel', 'goldfish']); assert.ok(a.first);
  assert.deepStrictEqual([f.seaN, f.fishN], [2, 1]); assert.ok(L.FISH.tuna && L.SEA_FISH.tuna && !L.SEA_FISH.carp);
});
t('f9 とうだいの クイズ：牧場の1日に1回。5もん ぜんぶで +55 と ほし', () => {
  const f = L.newFarm(0), c = f.coins;
  assert.deepStrictEqual(L.masterDone(f, 'd1', 3), {coin:15, perfect:false, ok:3}); assert.strictEqual(L.masterDone(f, 'd1', 5), null);
  assert.deepStrictEqual(L.masterDone(f, 'd1#2', 5), {coin:55, perfect:true, ok:5}); assert.deepStrictEqual([f.coins - c, f.stars, f.master.n], [70, 1, 2]);
  const old = L.fix({coins:1, plots:[], master:'x'}); assert.deepStrictEqual([old.master, old.picked, old.opened, old.seaN, old.stars], [{key:'', n:0}, {}, {}, 0, 0]);
});
t('f9 きょうの やること：ひらいた場所の分だけ ふえる', () => {
  const f = L.newFarm(0), c = {studyDone:true, studyNone:false, npcNew:0, canFish:true, dayKey:'d1'};
  assert.ok(!L.todoList(f, c).some(t => t.id === 'forage' || t.id === 'master'));
  c.open = {forest:true, beach:false, cape:false};
  let fo = L.todoList(f, c).find(t => t.id === 'forage'); assert.deepStrictEqual([fo.todo, fo.area, fo.spot.id], [true, 'forest', 'fo0']);
  L.FORAGE.forest.forEach(s => L.pickSpot(f, 'forest', s.id)); assert.strictEqual(L.todoList(f, c).find(t => t.id === 'forage').todo, false);
  c.open = {forest:true, beach:true, cape:true};
  fo = L.todoList(f, c).find(t => t.id === 'forage'); assert.deepStrictEqual([fo.todo, fo.area], [true, 'beach']);
  assert.strictEqual(L.todoList(f, c).find(t => t.id === 'master').todo, true); L.masterDone(f, 'd1', 2); assert.strictEqual(L.todoList(f, c).find(t => t.id === 'master').todo, false);
  assert.deepStrictEqual(L.todoList(f, c).map(t => t.id).slice(-4), ['forage', 'master', 'fish', 'ship']);
});
const ST = require('../farm-story.js');
t('f10 お話：はじまり → たのまれる → 単語と物が そろうと とどけられる → つぎの章', () => {
  const f = L.newFarm(0); f.bag = {};
  assert.deepStrictEqual(f.story, {ch:0, st:'new', base:0}); assert.strictEqual(ST.treeStage(f), 0);
  assert.strictEqual(ST.progress(f, 100), null); assert.strictEqual(ST.accept(f, 100), false);
  assert.strictEqual(ST.begin(f), 'ask'); assert.ok(ST.accept(f, 100)); assert.deepStrictEqual([f.story.st, f.story.base], ['run', 100]);
  let p = ST.progress(f, 110); assert.deepStrictEqual([p.words, p.items, p.ok], [{have:10, need:20}, [{id:'turnip', have:0, need:3}], false]);
  f.bag.turnip = 5; assert.strictEqual(ST.progress(f, 119).ok, false); assert.strictEqual(ST.complete(f, 119), null);
  const c0 = f.coins, r = ST.complete(f, 125);
  assert.deepStrictEqual([r.reward.unlock, r.ended, f.bag.turnip, f.coins - c0, f.unlock.zakka], ['zakka', false, 2, 100, 1]);
  assert.deepStrictEqual(f.story, {ch:1, st:'ask', base:125}); assert.strictEqual(ST.treeStage(f), 1); assert.strictEqual(ST.cur(f).giver, 'smith');
});
t('f10 お話：さかな・なかよしの じょうけん、きせつの はじまり、さいごまで', () => {
  const f = L.newFarm(0); f.story = {ch:2, st:'ask', base:0}; f.bag = {egg:2, mushroom:1, carp:1}; f.day = 9;
  ST.accept(f, 200); assert.strictEqual(ST.progress(f, 240, {fish:0}).ok, false);
  const r = ST.complete(f, 240, {fish:1, fishIds:['carp']}); assert.ok(r); assert.deepStrictEqual(f.bag, {egg:1}); assert.deepStrictEqual([f.unlock.seasons, f.seasonBase], [1, 9]);
  ST.accept(f, 240); f.bag.shell = 3;
  assert.strictEqual(ST.progress(f, 280, {friends:h => 1}).ok, false); assert.deepStrictEqual(ST.progress(f, 280, {friends:h => h === 3 ? 2 : 0}).friends, {have:2, need:2, heart:3});
  assert.ok(ST.complete(f, 280, {friends:() => 2}));
  f.story = {ch:5, st:'run', base:0}; f.bag = {stew:1}; const e = ST.complete(f, 60); assert.ok(e.ended); assert.deepStrictEqual([f.story.st, ST.treeStage(f), ST.cur(f)], ['end', 4, null]);
  const old = L.fix({coins:1, plots:[], story:{ch:'x', st:'zzz'}}); assert.deepStrictEqual([old.story, old.unlock], [{ch:0, st:'new', base:0}, {}]);
  ST.CH.forEach(c => { assert.ok(ST.WHO[c.giver] && c.intro.length && c.outro.length && c.words > 0); Object.keys(c.items || {}).forEach(id => assert.ok(['stew', 'silver'].includes(id) || L.defOf(id), id)); });
});
t('f11 きせつ：お話の 前は ずっと はる。ひらくと 14日ごとに めぐり、タネは きせつで まける物が かわる', () => {
  const f = L.newFarm(0); f.day = 40;
  assert.deepStrictEqual([L.seasonOf(f), L.seasonLabel(f).season, L.seasonLabel(f).day, L.weatherOf(f)], [0, 'はる', 41, 'sun']);
  assert.ok(L.inSeason(f, 'carrot'));
  f.unlock.seasons = 1; f.seasonBase = 40;
  assert.deepStrictEqual([L.seasonLabel(f).season, L.seasonLabel(f).day], ['はる', 1]);
  f.day = 40 + 14; assert.deepStrictEqual([L.seasonLabel(f).season, L.seasonLabel(f).day], ['なつ', 1]);
  f.day = 40 + 14 * 3 + 6; assert.deepStrictEqual([L.seasonLabel(f).season, L.seasonLabel(f).day], ['ふゆ', 7]);
  f.day = 40 + 14 * 4; assert.strictEqual(L.seasonLabel(f).season, 'はる');
  f.day = 40 + 14; f.seeds = {turnip:2, wheat:1, berry:1};
  assert.deepStrictEqual(L.seedsNow(f), ['wheat', 'berry']); assert.deepStrictEqual(L.plant(f, 0, 'turnip'), {ok:false, why:'season'}); assert.ok(L.plant(f, 0, 'wheat').ok);
  L.CROP_IDS.forEach(c => assert.ok(L.CROP_SEASON[c].length >= 2, c)); [0, 1, 2, 3].forEach(s => assert.ok(L.CROP_IDS.filter(c => L.CROP_SEASON[c].includes(s)).length >= 2, 'season ' + s));
  const w = {}; for (let d = 40; d < 40 + 56; d++) { f.day = d; w[L.weatherOf(f)] = (w[L.weatherOf(f)] || 0) + 1; }
  assert.ok(w.rain >= 4 && w.snow >= 1 && w.sun >= 36, JSON.stringify(w));
});
t('f11 プレゼント：1人 1日 1回。すきな物は ♥+2。♥5で なかよしイベント（1回）', () => {
  const f = L.newFarm(0); f.bag = {mushroom:2, stone:1, present:1};
  assert.deepStrictEqual(L.giveGift(f, 'book', 'mushroom', 'd1'), {ok:true, like:true, up:2, heart:2}); assert.strictEqual(f.bag.mushroom, 1);
  assert.strictEqual(L.giveGift(f, 'book', 'mushroom', 'd1').why, 'today'); assert.strictEqual(L.giveGift(f, 'book', 'egg', 'd2').why, 'none');
  assert.deepStrictEqual(L.giveGift(f, 'kid', 'stone', 'd1'), {ok:true, like:false, up:1, heart:1});
  assert.ok(L.giveGift(f, 'smith', 'present', 'd1').like);
  L.dayEnd(f, 'd1'); f.bag.mushroom = 5; assert.ok(L.giveGift(f, 'book', 'mushroom', 'd2').ok);
  assert.ok(!L.heartEventReady(f, 'book')); f.gift = {}; L.giveGift(f, 'book', 'mushroom', 'd3'); assert.strictEqual(f.friends.book.heart, 6); assert.ok(L.heartEventReady(f, 'book'));
  const c = f.coins; assert.deepStrictEqual(L.heartEventDone(f, 'book'), {coin:100}); assert.strictEqual(L.heartEventDone(f, 'book'), null); assert.strictEqual(f.coins, c + 100);
  f.friends.book.heart = 10; f.gift = {}; assert.strictEqual(L.giveGift(f, 'book', 'mushroom', 'd4').up, 0);
  Object.keys(L.LIKES).forEach(id => { assert.ok(T.PEOPLE[id], id); L.LIKES[id].forEach(it => assert.ok(L.defOf(it), it)); });
});
t('f11 おまつり：きせつの 7日め だけ。1きせつに 1回。ざっかやで プレゼントが かえる', () => {
  const f = L.newFarm(0); f.unlock = {seasons:1}; f.seasonBase = 0; f.day = 6;
  assert.ok(!L.festivalToday(f)); f.unlock.festival = 1; assert.ok(L.festivalOpen(f));
  const c = f.coins; assert.deepStrictEqual([L.festivalDone(f, 5).coin, f.fest.cup, f.coins - c], [100, 1, 100]); assert.strictEqual(L.festivalDone(f, 5), null); assert.ok(!L.festivalOpen(f));
  f.day = 7; assert.ok(!L.festivalToday(f)); f.day = 20; assert.ok(L.festivalOpen(f)); assert.deepStrictEqual(L.festivalDone(f, 2).season.id, 'summer'); assert.strictEqual(f.fest.cup, 1);
  assert.ok(L.todoList(Object.assign(L.newFarm(0), {unlock:{seasons:1, festival:1}, day:6}), {studyDone:true, canFish:true}).some(t => t.id === 'festival'));
  const g = L.newFarm(0); g.coins = 100; g.bag = {}; assert.ok(L.buyZakka(g, 'present').ok); assert.deepStrictEqual([g.coins, g.bag.present], [20, 1]); assert.deepStrictEqual(L.buyZakka(g, 'cookie'), {ok:false, why:'coins', need:20});
});
t('f12 どうぐの レベル：かじやで（お話2章の あと）。こうせきと コイン。ハンマーは 岩を はやく、おのは きが 多く', () => {
  const f = L.newFarm(0); f.bag = {copper:3, silver:3, gold:3}; f.coins = 2000;
  assert.strictEqual(L.toolLv(f, 'hammer'), 1); assert.deepStrictEqual(L.toolNext(f, 'hammer'), {ore:'copper', n:3, coins:200});
  assert.deepStrictEqual(L.upgradeTool(f, 'hammer'), {ok:true, lv:2}); assert.deepStrictEqual([f.bag.copper || 0, f.coins], [0, 1800]);
  assert.deepStrictEqual(L.upgradeTool(f, 'axe'), {ok:false, why:'ore', need:3, ore:'copper'});
  assert.ok(L.upgradeTool(f, 'hammer').ok); assert.strictEqual(L.upgradeTool(f, 'hammer').why, 'story'); f.unlock.gold = 1; assert.strictEqual(L.upgradeTool(f, 'hammer').lv, 4); assert.strictEqual(L.upgradeTool(f, 'hammer').why, 'max');
  const g = L.newFarm(0); g.junk = {0:{k:'bigrock', hp:3}, 1:{k:'branch', hp:1}}; g.bag = {};
  assert.strictEqual(L.hitJunk(g, 0).left, 2); g.tools = {hammer:2, axe:2}; assert.ok(L.hitJunk(g, 0).done); assert.deepStrictEqual(L.hitJunk(g, 1).got, {id:'wood', n:2});
  assert.strictEqual(L.hitSceneRock(g, 'farm1').left, 1); assert.ok(L.hitSceneRock(g, 'farm1').done);
  const h = L.newFarm(0); h.tools = {rod:2}; h.bag = {}; L.catchFish(h); L.catchFish(h); const r3 = L.catchFish(h); assert.strictEqual(r3.bonus, 1);
});
t('f12 どうくつ：岩6こ、ハンマー2回（強いと1回）。牧場の1日で もどる。きんは お話5章の あとだけ', () => {
  const f = L.newFarm(0); f.bag = {};
  assert.strictEqual(L.mineLeft(f).length, 6); assert.deepStrictEqual(L.hitMine(f, 'm0'), {ok:true, done:false, left:1});
  const r = L.hitMine(f, 'm0'); assert.ok(r.done && L.defOf(r.got.id)); assert.strictEqual(L.hitMine(f, 'm0').ok, false); assert.strictEqual(L.mineLeft(f).length, 5);
  f.tools = {hammer:2}; assert.ok(L.hitMine(f, 'm1').done);
  L.dayEnd(f, 'd1'); assert.strictEqual(L.mineLeft(f).length, 6);
  const seen = {}; for (let d = 0; d < 60; d++) { f.day = d; L.MINE.forEach(m => { seen[L.mineOre(f, m.id)] = (seen[L.mineOre(f, m.id)] || 0) + 1; }); }
  assert.ok(seen.stone && seen.copper && seen.silver && seen.gem && !seen.gold, JSON.stringify(seen)); assert.ok(seen.silver >= 60, 'ぎんは 3こ あつまる 数が 出る');
  f.unlock.gold = 1; let gold = 0; for (let d = 0; d < 60; d++) { f.day = d; L.MINE.forEach(m => { if (L.mineOre(f, m.id) === 'gold') gold++; }); } assert.ok(gold > 5);
});
t('f12 いえを 大きく → キッチンで りょうり。りょうりは だれに あげても すき', () => {
  const f = L.newFarm(0); f.bag = {milk:1, potato:1, carrot:1, wood:5, stone:5}; f.coins = 900;
  assert.strictEqual(L.cook(f, 'stew').why, 'house'); assert.ok(L.upgradeHouse(f).ok); assert.deepStrictEqual([f.house, f.coins, f.bag.wood || 0], [2, 100, 0]); assert.strictEqual(L.upgradeHouse(f).why, 'max');
  assert.ok(L.canCook(f, 'stew')); assert.ok(L.cook(f, 'stew').ok); assert.deepStrictEqual([f.bag.stew, f.bag.milk || 0, f.cooked], [1, 0, 1]); assert.strictEqual(L.cook(f, 'stew').why, 'items');
  assert.ok(L.giveGift(f, 'kid', 'stew', 'd1').like); assert.strictEqual(L.fix({coins:1, plots:[], house:7}).house, 2);
  Object.keys(L.RECIPES).forEach(id => { assert.ok(L.defOf(id)); Object.keys(L.RECIPES[id]).forEach(k => assert.ok(L.defOf(k), k)); });
});
t('f12 どうぶつ：ブラシは 1日1回 ♥+1。♥5で 3日たつと 赤ちゃん（1回だけ）。赤ちゃんは 3日 ミルクなし', () => {
  const f = L.newFarm(0); f.barn = [{kind:'cow', name:'モーモ', heart:4, days:0, pet:''}]; f.stall = {};
  assert.deepStrictEqual(L.brushBarn(f, 0, 'd1'), {ok:true, up:true, heart:5}); assert.strictEqual(L.brushBarn(f, 0, 'd1').up, false);
  let born = []; ['a', 'b', 'c'].forEach(k => { born = L.dayEnd(f, k).born; });
  assert.strictEqual(born.length, 1); assert.deepStrictEqual([f.barn.length, f.barn[1].name, f.barn[1].baby, f.barn[0].kid], [2, 'ちびモーモ', 3, 1]);
  const milk0 = f.stall.milk; L.dayEnd(f, 'd'); assert.strictEqual(f.stall.milk, milk0 + 1, '赤ちゃんは まだ 出さない');
  L.dayEnd(f, 'e'); L.dayEnd(f, 'f'); const m1 = f.stall.milk; L.dayEnd(f, 'g'); assert.strictEqual(f.stall.milk, m1 + 2, '大きく なった');
  ['h', 'i', 'j', 'k'].forEach(k => L.dayEnd(f, k)); assert.strictEqual(f.barn.length, 2, '同じ 親からは 1回だけ');
  const g = L.fix(JSON.parse(JSON.stringify(f))); assert.deepStrictEqual([g.barn[0].kid, g.barn[1].baby, g.barn[0].brush], [1, 0, 'd1']);
});
t('f12 しゅっか：プレゼント・こうせき・き・いし と、お話で たのまれた分は のこる', () => {
  const f = L.newFarm(0); f.bag = {turnip:5, stone:4, wood:2, present:1, silver:3, egg:2}; f.shipped = {};
  ST.begin(f); ST.accept(f, 0); assert.deepStrictEqual(f.hold, {turnip:3});
  assert.strictEqual(L.sellValue(f), 2 * 25 + 2 * 20);
  const r = L.shipAll(f); assert.strictEqual(r.coins, 90); assert.deepStrictEqual(f.bag, {turnip:3, stone:4, wood:2, present:1, silver:3});
  assert.strictEqual(L.sellValue(f), 0); assert.ok(ST.complete(f, 20)); assert.deepStrictEqual(f.hold, {}); assert.strictEqual(f.bag.turnip, undefined);
});
t('f13 水やり：水を やった さくもつだけ そだつ。まいた日は 水つき。○の数だけ 水が 入る', () => {
  const f = L.newFarm(0); f.seeds = {turnip:5}; f.bag = {};
  L.plant(f, 0, 'turnip'); assert.strictEqual(f.plots[0].w, undefined, '古い きまりでは 水の しるしは ない');
  assert.ok(L.enableCan(f)); assert.ok(!L.enableCan(f)); assert.deepStrictEqual([f.canOn, f.water, f.plots[0].w], [1, 20, 1]);
  L.plant(f, 1, 'turnip'); assert.strictEqual(f.plots[1].w, 1); assert.deepStrictEqual(L.needWater(f), []);
  L.dayEnd(f, 'd1'); assert.deepStrictEqual([f.plots[0].g, f.plots[1].g, f.plots[0].w], [1, 1, undefined]); assert.deepStrictEqual(L.needWater(f), [0, 1]);
  assert.deepStrictEqual(L.waterPlot(f, 0), {ok:true, left:19}); assert.strictEqual(L.waterPlot(f, 0).why, 'wet'); assert.strictEqual(L.waterPlot(f, 5).why, 'empty');
  L.dayEnd(f, 'd2'); assert.deepStrictEqual([f.plots[0].g, f.plots[1].g], [2, 1], '水を やらなかった ほうは そだたない');
  assert.strictEqual(L.stageOf(f.plots[0]), 'ripe'); assert.strictEqual(L.waterPlot(f, 0).why, 'ripe'); assert.deepStrictEqual(L.needWater(f), [1]);
  f.water = 0; assert.strictEqual(L.waterPlot(f, 1).why, 'none'); assert.strictEqual(L.addWater(f, 15), 15); assert.strictEqual(L.addWater(f, 15), 5, 'じょうろの 上限 20');
  f.tools = {can:2}; assert.strictEqual(L.canCap(f), 30); f.junk = {}; f.hard = {}; assert.ok(L.plant(f, 2, 'turnip').ok); delete f.plots[2].w; assert.deepStrictEqual(L.waterMany(f, [1, 2, 0, 9]), [1, 2]);
  const tl = L.todoList(f, {studyDone:true, dayKey:'d2'}), t1 = tl.map(t => t.id); assert.strictEqual(tl.find(t => t.id === 'water').todo, false, 'ぜんぶ やれたら できた'); assert.strictEqual(t1[t1.length - 1], 'sleep');
  L.dayEnd(f, 'd3'); assert.ok(L.todoList(f, {studyDone:true, dayKey:'d3'}).find(t => t.id === 'water').todo);
  f.water = 0; assert.ok(!L.todoList(f, {studyDone:true, dayKey:'d3'}).some(t => t.id === 'water'), '水が ないときは 出さない');
});
t('f13 雨の日は 水が いらない。ねると 日記に のこる。えだは 木の下と もりに', () => {
  const f = L.newFarm(0); f.unlock = {seasons:1}; f.seasonBase = 0; L.enableCan(f); f.seeds = {turnip:3, cabbage:3};
  while (L.weatherOf(f) === 'sun') f.day++;
  assert.ok(L.plant(f, 0, L.seedsNow(f)[0]).ok); delete f.plots[0].w; assert.ok(L.isWet(f, 0)); assert.deepStrictEqual(L.needWater(f), []); assert.strictEqual(L.waterPlot(f, 0).why, 'wet');
  L.dayEnd(f, 'r1'); assert.strictEqual(f.plots[0].g, 1, '雨で そだつ');
  const c = f.coins, e = L.sleep(f, 'r1', {n:20, ok:15, known:300}); assert.deepStrictEqual([e.n, e.ok, e.known, e.day, f.coins - c], [20, 15, 300, f.day, 10]); assert.strictEqual(L.sleep(f, 'r1', {}), null);
  for (let i = 0; i < 20; i++) L.sleep(f, 'k' + i, {n:i}); assert.strictEqual(f.diary.length, 14); assert.strictEqual(f.diary[13].n, 19);
  const g = L.newFarm(0); g.bag = {};
  assert.deepStrictEqual([L.twigLeft(g, 'farm').length, L.twigLeft(g, 'forest').length], [1, 2]); assert.deepStrictEqual(L.cutTwig(g, 'farm', 'tw0'), {ok:true, got:{id:'wood', n:1}}); assert.strictEqual(L.cutTwig(g, 'farm', 'tw0').ok, false);
  g.tools = {axe:2}; assert.strictEqual(L.cutTwig(g, 'forest', 'tw1').got.n, 2); L.dayEnd(g, 'x'); assert.strictEqual(L.twigLeft(g, 'farm').length, 1); assert.strictEqual(g.bag.wood, 3);
  const old = L.fix({coins:1, plots:[{c:'turnip', g:1, w:1}], diary:'x', canOn:5}); assert.deepStrictEqual([old.diary, old.canOn, old.water, old.slept, old.twig, old.plots[0].w], [[], 1, 0, '', {}, 1]);
});
t('f14 にんじん：つぎに ひらく 場所と あと何こ。たからばこは 1回だけ', () => {
  assert.deepStrictEqual(L.GATE_ORDER, ['forest', 'beach', 'cape', 'orchard', 'deepwood', 'westtown', 'lake', 'ranch', 'flower', 'river']);
  let g = L.nextGate(0); assert.deepStrictEqual([g.id, g.left, g.from, g.pct], ['forest', 170, 0, 0]);
  g = L.nextGate(354); assert.deepStrictEqual([g.id, g.ja, g.need, g.left, g.from, g.pct], ['orchard', 'かじゅえん', 360, 6, 280, 93]);
  g = L.nextGate(360); assert.deepStrictEqual([g.id, g.left], ['deepwood', 40]);
  g = L.nextGate(470); assert.deepStrictEqual([g.id, g.soon, g.left], ['lake', undefined, 30]); g = L.nextGate(500); assert.deepStrictEqual([g.id, g.left, g.from], ['ranch', 60, 500]);
  g = L.nextGate(700); assert.deepStrictEqual([g.id, g.ja, g.soon, g.left], ['peak', 'やまの 上', true, 80]); g = L.nextGate(1291); assert.deepStrictEqual([g.id, g.left], ['treehill', 1]); assert.strictEqual(L.nextGate(1292), null);
  assert.ok(L.gateOpen(360, 'orchard')); assert.ok(!L.gateOpen(359, 'orchard')); assert.ok(L.gateOpen(0, 'farm'));
  const f = L.newFarm(0); f.bag = {}; assert.deepStrictEqual(L.newlyOpen(f, 365), ['forest', 'beach', 'cape', 'orchard']); f.opened = {forest:1, beach:1, cape:1}; assert.deepStrictEqual(L.newlyOpen(f, 365), ['orchard']);
  const c0 = f.coins, r = L.openChest(f, 'orchard', 'ch_or'); assert.deepStrictEqual([r.ok, r.coins, f.coins - c0, f.bag.apple], [true, 200, 200, 3]); assert.strictEqual(L.openChest(f, 'orchard', 'ch_or').ok, false); assert.strictEqual(L.openChest(f, 'forest', 'ch_or').ok, false);
  assert.deepStrictEqual(L.pickSpot(f, 'orchard', 'or0'), {ok:true, item:'apple'}); assert.strictEqual(L.forageLeft(f, 'orchard').length, 5); L.dayEnd(f, 'z'); assert.strictEqual(L.forageLeft(f, 'orchard').length, 6); assert.strictEqual(f.chest.ch_or, 1, 'たからばこは もどらない');
  const tl = L.todoList(f, {studyDone:true, dayKey:'z', open:{orchard:true}}).find(t => t.id === 'forage'); assert.deepStrictEqual([tl.todo, tl.area, tl.spot.id], [true, 'orchard', 'or0']);
  Object.keys(L.FORAGE).forEach(a => L.FORAGE[a].forEach(s => s.items.forEach(i => assert.ok(L.defOf(i), i))));
  ['apple', 'rasp', 'herb', 'tulipb', 'honey', 'lotus', 'clover', 'pebble'].forEach(i => { assert.ok(L.GOODS[i] && !L.CROPS[i] && !L.FISH[i], i + ' は さくもつ・さかなと 名前が かぶらない'); });
  assert.strictEqual(L.defOf('rasp').ja, 'きいちご'); assert.strictEqual(L.pickSpot(f, 'orchard', 'or4').item, 'rasp'); assert.strictEqual(f.bag.berry, undefined);
  assert.strictEqual(L.sellValue(Object.assign(L.newFarm(0), {bag:{apple:2, herb:1}})), 100);
});
t('f15 町の 人の ヒント：今の ようすに 合う ものを 1人 1日 1回', () => {
  const f = L.newFarm(0); L.enableCan(f); f.seeds = {turnip:3}; f.bag = {}; f.junk = {}; f.hard = {}; f.opened = {forest:1, beach:1, cape:1}; f.twig = {tw0:1};
  const c = {dayKey:'d1', known:354, studyDone:true, canFish:false, open:{forest:true, beach:true, cape:true}, story:null};
  assert.ok(L.plant(f, 0, 'turnip').ok); delete f.plots[0].w; f.water = 0;
  let h = L.hintFor(f, 'bake', c); assert.strictEqual(h.key, 'water_empty'); assert.strictEqual(h.en, 'watering can');
  f.water = 5; h = L.hintFor(f, 'bake', c); assert.strictEqual(h.key, 'water_dry'); assert.ok(h.text.includes('1マス'));
  L.markHint(f, 'bake', h.key, 'd1'); assert.strictEqual(L.hintFor(f, 'bake', c), null, '同じ人は 1日 1回'); assert.notStrictEqual(L.hintFor(f, 'mayor', c).key, 'water_dry', '同じ ヒントは その日 1回');
  assert.strictEqual(L.hintFor(f, 'bake', Object.assign({}, c, {dayKey:'d2'})).key, 'water_dry', 'つぎの日は また 言う');
  h = L.hintFor(f, 'trav', c); assert.strictEqual(h.key, 'gate_near'); assert.ok(h.text.includes('あと 6こ') && h.text.includes('かじゅえん'));
  h = L.hintFor(f, 'trav', Object.assign({}, c, {known:360})); assert.strictEqual(h.key, 'gate_open'); assert.ok(h.text.includes('かじゅえん'));
  f.opened.orchard = 1; h = L.hintFor(f, 'trav', Object.assign({}, c, {known:360, open:{orchard:true}})); assert.strictEqual(h.key, 'chest');
  f.chest.ch_or = 1; f.picked = {or0:1, or1:1, or2:1, or3:1, or4:1, or5:1}; assert.strictEqual(L.hintFor(f, 'trav', Object.assign({}, c, {known:360, open:{orchard:true}})).key, 'gate_far');
  h = L.hintFor(f, 'smith', Object.assign({}, c, {story:{items:[{id:'wood', have:1, need:3}], wordsLeft:4}})); assert.strictEqual(h.key, 'story_item'); assert.ok(h.text.includes('あと 2こ') && h.text.includes('おの')); assert.strictEqual(h.en, 'wood');
  assert.strictEqual(L.hintFor(f, 'book', Object.assign({}, c, {story:{items:[], wordsLeft:4}})).key, 'story_words');
  f.unlock.smith = 1; f.bag = {copper:3}; f.coins = 500; h = L.hintFor(f, 'smith', c); assert.strictEqual(h.key, 'tool_up'); assert.ok(h.text.includes('じょうろ'));
  f.plots[0].w = 1; assert.strictEqual(L.hintFor(f, 'zakka', c).key, 'sow'); f.seeds = {}; assert.strictEqual(L.hintFor(f, 'zakka', c).key, 'sleep'); f.slept = 'd1'; assert.strictEqual(L.hintFor(f, 'zakka', c), null, '言う ことが なければ 言わない');
  assert.strictEqual(L.hintFor(f, 'zakka', Object.assign({}, c, {studyDone:false})).key, 'study');
  L.HINTS.forEach(x => { assert.ok(x.key && x.who.length && typeof x.when === 'function' && typeof x.text === 'function', x.key); x.who.forEach(w => assert.ok(['book', 'bake', 'trav', 'kid', 'mayor', 'zakka', 'smith', 'fisher'].includes(w))); });
  assert.strictEqual(new Set(L.HINTS.map(x => x.key)).size, L.HINTS.length);
  const g = L.fix({coins:1, hint:'x'}); assert.deepStrictEqual([g.hint, g.hintSaid], [{}, {}]);
});
t('f16 みずうみ〜川と はし：ひろいもの・たからばこ・えだが そろっている', () => {
  ['lake', 'ranch', 'flower', 'river'].forEach(a => {
    assert.ok(L.GATES[a] && L.GATE_JA[a], a); assert.ok(L.FORAGE[a].length >= 3, a + ' forage'); assert.strictEqual(L.chestsOf(a).length, 1, a + ' chest');
    L.chestsOf(a).forEach(c => assert.ok(L.defOf(c.item), c.item));
  });
  const ids = [].concat(...Object.keys(L.FORAGE).map(a => L.FORAGE[a].map(s => s.id)), ...Object.keys(L.CHESTS).map(a => L.CHESTS[a].map(c => c.id)), ...Object.keys(L.TWIGS).map(a => L.TWIGS[a].map(t => t.id)));
  assert.strictEqual(new Set(ids).size, ids.length, 'id は ぜんぶ ちがう');
  const f = L.newFarm(0); f.bag = {}; const r = L.openChest(f, 'river', 'ch_rv'); assert.deepStrictEqual([r.coins, f.bag.gem], [700, 1]);
  assert.strictEqual(L.pickSpot(f, 'flower', 'fw0').item, 'honey'); assert.strictEqual(L.cutTwig(f, 'lake', 'tw7').ok, true);
  L.GATE_ORDER.forEach(a => { f.opened[a] = 1; });
  const h = L.hintFor(f, 'trav', {dayKey:'d', known:495, open:{}}); assert.ok(h.text.includes('あと 5こ') && h.text.includes('みずうみ'));
});
console.log(n + ' tests passed');
