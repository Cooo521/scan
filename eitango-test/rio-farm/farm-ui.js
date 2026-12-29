/* リオのぼくじょう：牧場・お店・花畑・もちもの・ひっこし の画面。
   単語を覚える部分（core.js）の S・F・render などを使う。牧場のルールは farm-logic.js。 */
const FarmUI = (() => {
  const L = FarmLogic;
  const PET_DEFAULT = {dog:'ポチ', cat:'ミケ'};
  const enName = () => (window.EITANGO_USER && window.EITANGO_USER.en) || 'Rio';
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const itemDef = id => L.defOf(id);
  const itemIcon = id => ATLAS['i_' + id] ? 'i_' + id : 'i_egg';
  const seedTotal = () => L.CROP_IDS.reduce((a, c) => a + L.count(F.seeds, c), 0);

  /* ふきだし。who を渡すと、話している人の絵に変える（なければピコ） */
  function setMsg(html, who){
    if (S.keyNote && !S.wkey) { html += S.keyNote; S.keyNote = null; }   /* ことばの カギの こたえを ひとこと そえる */
    const b = $('#fbub'); if (b) b.innerHTML = html;
    const w = $('#fwho'); if (w) w.innerHTML = who || pico('n', 54);
  }
  const fday = () => farmDayKey();   /* 牧場の「きょう」（f8：1日3回まで。回ごとに 牧場の1日） */
  function setAct(html){ const a = $('#fact'); if (a) a.innerHTML = html || ''; }
  function coins(){ const c = $('#fcoin b'); if (c) c.textContent = F.coins; }
  function speakEn(text){
    try { speechSynthesis.cancel(); } catch (e) {}
    BGM.duck(true);
    return say(text, 'en-US', 0.9).then(() => BGM.duck(false));
  }

  /* ---------- 花畑・雑草の数 ---------- */
  function flowerCounts(){
    const ws = wsOf(S.level), words = lvlOf(S.level).words || [], c = {grad:0, hold:0, redo:0, total:words.length};
    words.forEach(w => { const e = ws[w.en]; if (e && c[e.st] !== undefined) c[e.st]++; });
    return c;
  }
  const weedTotal = () => L.weedCount(dueList(S.level).length, REV_PER_DAY);
  const weeds = () => L.weedsLeft(F, weedTotal(), today());
  const TOOL_JA = {hand:'て', can:'じょうろ', hoe:'くわ', hammer:'ハンマー', sickle:'かま', axe:'おの'}, TOOL_EN = {hand:'hand', can:'watering can', hoe:'hoe', hammer:'hammer', sickle:'sickle', axe:'ax'};

  /* ---------- f13：どうぐばこ（どうぐを 自分で えらぶ。「おまかせ」は 自動で 持ちかえる） ---------- */
  const TOOLBOX = ['hand', 'can', 'hoe', 'sickle', 'axe', 'hammer'], AUTO_KEY = 'eitango-farm-autotool:rio';
  let autoTool = (() => { try { return localStorage.getItem(AUTO_KEY) === '1'; } catch (e) { return false; } })();
  const curTool = () => TOOLBOX.includes(S.tool) ? S.tool : 'hand';
  function toolbar(shake){
    const el = $('#tools'); if (!el) return;
    const cur = curTool();
    el.innerHTML = TOOLBOX.map(t => `<button class="toolb${cur === t ? ' on' : ''}${shake === t ? ' shake' : ''}" data-a="usetool" data-t="${t}" aria-label="${TOOL_JA[t]}">${t === 'hand' ? '<i class="hand">✋</i>' : spr('t_' + t + '0', 2)}<span>${TOOL_JA[t]}</span>${t === 'can' ? `<b class="canw${F.water ? '' : ' zero'}">💧${F.water}</b>` : ''}</button>`).join('')
      + `<button class="toolb auto${autoTool ? ' on' : ''}" data-a="autotool" aria-label="おまかせ"><i class="hand">${autoTool ? '🤖' : '🙋'}</i><span>おまかせ</span><b class="canw">${autoTool ? 'ON' : 'OFF'}</b></button>`;
  }
  /* その しごとに 合う どうぐを 持っているか。ちがえば ピコが 教えて、その ボタンが ゆれる */
  function useTool(need, what){
    if (autoTool) { if (curTool() !== need) { S.tool = need; toolbar(); } return true; }
    if (curTool() === need) return true;
    sfx.no(); toolbar(need); setAct(''); speakEn(TOOL_EN[need]);
    setMsg(`${what}は <b>${TOOL_JA[need]}</b>（<span class="en">${TOOL_EN[need]}</span>）を つかうよ。<br><small>下の どうぐばこで 「${TOOL_JA[need]}」を えらんでね</small>`);
    return false;
  }
  function pickTool(t){
    if (!TOOLBOX.includes(t)) return;
    S.tool = t; sfx.tap(); toolbar(); speakEn(TOOL_EN[t]);
    const tip = {hand:'タネを まく・しゅうかく・ひろう ときに', can:`さくもつに 水を やるよ。<small>のこり 💧${F.water}（えいたんごの ○で ふえる）</small>`, hoe:'かたい 土を たがやすよ', sickle:'くさを かるよ', axe:'えだを きるよ', hammer:'いしや 岩を わるよ'}[t];
    setAct(''); setMsg(`<b>${TOOL_JA[t]}</b>（<span class="en">${TOOL_EN[t]}</span>）を もったよ。<br>${tip}`);
  }
  function toggleAuto(){
    autoTool = !autoTool; try { localStorage.setItem(AUTO_KEY, autoTool ? '1' : '0'); } catch (e) {}
    sfx.tap(); toolbar(); setAct('');
    setMsg(autoTool ? '<b>おまかせ ON</b>：どうぐは ピコが えらぶよ。<br><small>タップするだけで OK</small>' : '<b>おまかせ OFF</b>：どうぐは 自分で えらぼう。<br><small>まちがえても ピコが 教えるよ</small>');
  }
  /* じょうろで 水やり（1マス） */
  function waterAt(h){
    const pl = L.plotAt(F, h.i); if (!pl) return;
    const c = L.CROPS[pl.c];
    if (L.isWet(F, h.i)) { FarmView.go(h); setMsg(L.weatherOf(F) !== 'sun' ? `きょうは ${L.weatherOf(F) === 'snow' ? '雪' : '雨'}。水やりは いらないよ` : `${c.ja}は もう 水を もらっているよ。<br><small>つぎの えいたんごの あとに そだつよ</small>`); return; }
    if (F.water < 1) { sfx.no(); FarmView.go(h); setMsg(`じょうろ（<span class="en">watering can</span>）が からっぽ！<br><small>えいたんごで ○を とると、○の数だけ 水が 入るよ</small>`); return; }
    FarmView.go(h, () => {
      FarmView.swing('can');
      setTimeout(() => {
        const r = L.waterPlot(F, h.i); if (!r.ok) return;
        sfx.till(); const p = FarmView.at(h); FarmView.fx({name:'drop', x:p.x, y:p.y - 10, vy:14, dur:.45}); FarmView.sparkle(p.x, p.y, 2); Farm.touch(true); toolbar(); todoCache = null; strip();
        const left = L.needWater(F).length;
        setMsg(`${c.ja}に 水を やったよ。<small>のこり 💧${r.left}</small>${left ? `<br><small>水が まだの さくもつ：あと ${left}マス</small>` : '<br><b>ぜんぶに 水を やれたね！</b>'}`);
      }, 170);
    });
  }
  function rowWater(r){
    const done = L.waterMany(F, rowList(r)); if (!done.length) { sfx.no(); return; }
    FarmView.swing('can'); sfx.till(); Farm.touch(true); toolbar(); todoCache = null; strip();
    done.forEach(i => { const p = FarmView.plotXY(i); FarmView.fx({name:'drop', x:p.x + 8, y:p.y - 4, vy:14, dur:.45}); FarmView.sparkle(p.x + 8, p.y + 8, 2); });
    rowMenu(r); setMsg(`じょうろで <b>${done.length}マス</b>に 水を やったよ。<small>のこり 💧${F.water}</small>`);
  }

  /* ---------- f13：ベッドで ねる → にっき ---------- */
  function dayInfo(){ const p = planFor(S.level), res = Object.keys(p.first || {}).map(k => p.first[k]); return {n:res.length, ok:res.filter(x => x === 'o').length, known:flowerCounts().grad}; }
  const canSleep = () => !!planFor(S.level).finished && F.slept !== fday();
  const isNight = () => F.slept === fday();
  const diaryLine = e => `<div class="dline"><b>${esc(String(e.season || ''))} ${+e.sday || 0}日め</b><span>えいたんご ${+e.n || 0}まい・○ ${+e.ok || 0}こ</span><span>おぼえた ${+e.known || 0}こ ／ コイン ${+e.coins || 0}</span></div>`;
  function goSleep(){
    if (!canSleep()) { sfx.no(); return; }
    const e = L.sleep(F, fday(), dayInfo()); if (!e) return;
    Farm.touch(); BGM.jingle('grow'); diary(e);
  }
  function diary(just){
    S.nextScreen = 'home'; FarmView.stop();
    const list = F.diary.slice().reverse();
    render(`
<div class="center" style="margin-top:14px;">${just ? `<div class="bub">おやすみ、${NAME}。<br>きょうも よく がんばったね！<br><small>にっきを つけて、コインを ${L.SLEEP_COIN} もらったよ</small></div>` : `<div class="bub">${NAME}の にっきだよ</div>`}${pico('h', 90)}</div>
<div class="panel diary"><p class="lbl">📖 ${NAME}の にっき <small>（さいごの ${L.DIARY_MAX}日ぶん）</small></p>${list.length ? list.map(diaryLine).join('') : '<p class="note">まだ ないよ。えいたんごの あと、ベッドで ねると つくよ</p>'}</div>
<button class="btn mintb" data-a="home">${just ? '🌙 ぼくじょうへ もどる' : 'もどる'}</button>`, just ? '#C9CEEA' : '#E6F1FB', {bgm:true});
  }

  /* ---------- 牧場（ホーム） ---------- */
  function planInfo(){
    const p = planFor(S.level), byEn = byEnOf(S.level);
    const left = p.rev.concat(p.nw).filter(en => !(en in p.first) && byEn.has(en)).length;
    return {p, left, started:Object.keys(p.first).length > 0, empty:p.rev.length + p.nw.length === 0};
  }
  /* ---------- ガイド（f7）：つぎに やることを、いつも1つ はっきり見せる ----------
     ①きいろい矢印「つぎは これ！」（FarmView が かく） ②ピコの ふきだし ③「きょうの やること」の ならび（✓つき） */
  window.FARM_SONG = () => (typeof F !== 'undefined' && F && L.seasonOn(F)) ? ['farm', 'summer', 'autumn', 'winter'][L.seasonOf(F)] : 'farm';   /* f11：きせつの曲 */
  const TODO_ICON = {harvest:'i_turnip', junk:'t_hammer0', sow:'seed_turnip', study:'i_card', eggs:'i_egg', barn:'i_milk', ship:'bin', talk:'bubble_ex', fish:'i_trout', forage:'i_mushroom', master:'i_book', story:'i_leaf', festival:'i_present'};
  /* f9：ことばの とびら。おぼえた単語（卒業）の数は ぜんぶの級の ごうけい */
  const knownAll = () => Object.keys(S.wst || {}).reduce((n, id) => n + Object.keys(S.wst[id] || {}).filter(en => S.wst[id][en].st === 'grad').length, 0);
  let knownAt = 0, knownN = 0;
  const known = () => { const now = Date.now(); if (now - knownAt > 1000) { knownN = knownAll(); knownAt = now; } return knownN; };
  const isLocked = a => !L.gateOpen(known(), a);
  const openAreas = () => { const o = {}; L.GATE_ORDER.forEach(a => { o[a] = !isLocked(a); }); return o; };
  /* ---------- f14：にんじん（あと 何こで つぎの フィールド） ---------- */
  let carrotBoth = false;   /* ちずでは 「ひらいた」と「あと 何こ」を 両方 出す */
  function carrotHtml(big){
    const n = knownAll(), fresh = L.newlyOpen(F, n), g = L.nextGate(n);
    const open = fresh.length ? `<button class="carrot open" data-a="goto" data-k="${fresh[fresh.length - 1]}">🔑 <b>${L.GATE_JA[fresh[fresh.length - 1]]}</b>が ひらいた！ <u>行ってみよう →</u></button>` : '';
    if (!g) return open || (big ? '' : `<div class="carrot done">🌟 おぼえた たんご <b>${n}こ</b>。つぎの フィールドを つくっているよ</div>`);
    const bar = `<i class="cbar"><i style="width:${Math.max(4, g.pct)}%"></i></i>`;
    const next = `<button class="carrot${big ? ' big' : ''}" data-a="${big ? 'home' : 'map'}">🥕 あと <b>${g.left}こ</b>で「<b>${g.ja}</b>」${bar}<small class="cn">${g.soon ? 'じゅんび中・' : 'おぼえた '}${n}／${g.need}</small></button>`;
    return big === false && open && !carrotBoth ? open : open + next;
  }
  function carrot(){ const el = $('#carrot'); if (el) el.innerHTML = carrotHtml(false); }
  const masterNew = () => !isLocked('cape') && F.master.key !== fday() && fishWords().length >= 3;
  let todoCache = null, todoAt = 0;
  function todos(){
    const now = Date.now();
    if (!todoCache || now - todoAt > 250) {
      const {p, empty} = planInfo();
      todoCache = L.todoList(F, {studyDone:!!p.finished, studyNone:empty && !p.finished, npcNew:Object.keys(FarmTalk.TURN).filter(npcNew).length, canFish:fishWords().length >= 3, open:openAreas(), dayKey:fday(), story:storyTodo()});
      todoAt = now;
    }
    return todoCache;
  }
  /* 5分の おしらせの あとは、えいたんご（まだなら）だけを すすめる。牧場の ことは「つづきは あした」 */
  const nextTodo = () => todos().find(t => t.todo && (t.study || !timeUp())) || null;
  /* どこで やるか：{area, x, y}（矢印の先。dy＝そこから目あての中までの きょり）／{area, npc}（「！」の人）／{dom}（下のボタン）。
     矢印の絵（13×12、先の上）が ほかの タップできる物に かぶらない場所にする */
  function target(t){
    if (!t) return null;
    if (t.plot !== undefined) { const p = FarmView.plotXY(t.plot); return {area:'farm', x:p.x + 8, y:p.y + 6};   /* f14：ひろい はたけも ぼくじょうの 地図の 中 */ }
    if (t.shop) return {dom:'shop'};
    if (t.study) return {dom:'start'};
    if (t.bin) { const a = FarmView.area(), low = a === 'farm' && FarmView.active() && FarmView.peek().rio.y >= 176; return a === 'shed' ? {area:'shed', x:72, y:30} : low ? {area:'farm', x:54, y:176 + 13} : {area:'farm', x:94, y:103}; }   /* f14：下の 画面に いるときは、はたけの しゅっかばこ */
    if (t.id === 'eggs') return {area:'coop', x:18, y:30};
    if (t.id === 'barn') return L.count(F.stall, 'milk') || !L.count(F.stall, 'wool') ? {area:'barn', x:38, y:19, dy:16} : {area:'barn', x:104, y:25, dy:14};
    if (t.id === 'talk') return {area:'village', npc:true};
    if (t.id === 'story' || t.id === 'festival') return {area:t.area, npcId:t.npcId};
    if (t.id === 'forage') return t.spot ? {area:t.area, x:t.spot.x, y:t.spot.y - 15, dy:9} : null;
    if (t.id === 'master') return {area:'cape', x:40, y:78, dy:24};
    if (t.id === 'fish') return {area:'mountain', x:72, y:96};
    if (t.id === 'sleep') return {area:'home', x:18, y:26, dy:14};   /* f13：ベッド */
    return null;
  }
  const guideMark = () => { if (S.fishing) return null; const g = target(nextTodo()); return g && g.area ? g : null; };
  function guideText(t){
    const {left} = planInfo();
    const m = {
      harvest:'みのった さくもつを タップして、しゅうかく しよう',
      junk:autoTool ? 'はたけの いしや くさを タップして、どうぐで とろう' : 'いしは ハンマー、くさは かま、えだは おの。どうぐを えらんで タップ',
      sow:t.shop ? '下の「おみせ」で、タネを かおう' : t.text.includes('たがやす') ? 'かたい 土を タップして、くわで たがやそう' : 'あいている はたけを タップして、タネを まこう',
      study:left ? 'えいたんごを しよう！<br><small>○の数だけ じょうろに 水が 入って、さくもつが そだつよ</small>' : 'もう1回タイムの つづきを しよう！',
      eggs:'とりごやで、すを タップして たまごを ひろおう',
      barn:'なやで、ミルクや けを もらおう',
      ship:'しゅっかばこを タップして、コインに かえよう',
      talk:'むらの「！」の 人と はなして みよう',
      story:`${t.text}。<small>むらの 東だよ</small>`,
      festival:'きょうは おまつり！ むらの モモばあさんに 話しかけよう',
      forage:t.area === 'beach' ? 'うみで かいがらを ひろおう' : 'もりで きのこや どんぐりを ひろおう',
      master:'みさきの とうだいで、クイズ 5もんに ちょうせん！',
      fish:`やまの みずうみで つりを しよう <small>（エサ ${F.bait}こ）</small>`,
      water:autoTool ? '水が まだの さくもつを タップして、水を やろう' : '下の どうぐばこで「じょうろ」を えらんで、さくもつを タップ',
      sleep:'いえの ベッドで ねよう。きょうの にっきが つくよ'
    };
    return `<b class="nx">つぎは これ！</b> ${m[t.id] || t.text}`;
  }
  function defaultMsg(){
    const {p, empty} = planInfo();
    if (empty && !p.finished && G.status === 'wait') return 'たんごを よみこみ中… ちょっと まってね';
    const t = nextTodo();
    if (t) return guideText(t);
    if (timeUp() && !L.todoDone(todos())) return canSleep() ? `${NAME}、そろそろ ねる じかんだよ。<br>下の「ベッドで ねる」を おして、にっきを つけよう` : `${NAME}、ぼくじょうは ここまでに しよう。<br>${laterMsg()} おつかれさま♪`;
    if (canNextRound(S.level)) return `<b class="nx">ぜんぶ おわり！</b> ${NAME}、おつかれさま♪<br><small>もう1回 えいたんごを すると、ぼくじょうが また 1日 すすむよ</small>`;
    return `<b class="nx">きょうは ぜんぶ おわり！</b><br>${NAME}、おつかれさま。また あしたね♪`;
  }
  const laterMsg = () => { const p = S.plans[S.level]; return (p && p.date === today() && !p.finished) || canNextRound(S.level) ? 'つづきは つぎの えいたんごの あとで！' : 'つづきは あした！'; };
  /* つぎの場所が ここでは ないとき：「○○へ いく」ボタン */
  function nextBtn(){
    const t = nextTodo(), g = target(t);
    if (!g || !g.area || g.area === FarmView.area() || !PLACES[g.area]) return '';
    return `<button class="actb nxb" data-a="todogo" data-id="${t.id}">▶ ${PLACES[g.area].ja}へ いく</button>`;
  }
  /* 「きょうの やること」の ならび（✓＝おわり、ピンク＝つぎ、うすい＝えいたんごの あとで）と、下のボタンの「つぎ」じるし */
  let stripHtml = '';
  function strip(){
    const el = $('#todo'); if (!el || !F) return;
    const list = todos(), nx = nextTodo();
    const h = list.map(t => `<i class="td ${t === nx ? 'now' : t.todo ? 'yet' : t.wait ? 'wait' : 'done'}">${spr(TODO_ICON[t.id], 2)}</i>`).join('') + '<i class="tdgo">›</i>';
    if (h !== stripHtml || !el.firstChild) { stripHtml = h; el.innerHTML = h; }
    const g = target(nx), sb = $('.btn.start'), ob = $('.navb[data-a="shop"]');
    if (sb) sb.classList.toggle('next', !!g && g.dom === 'start');
    if (ob) ob.classList.toggle('next', !!g && g.dom === 'shop');
  }
  function changed(){ todoCache = null; strip(); }
  function todoScreen(){
    S.nextScreen = 'todo'; todoCache = null;
    const list = todos(), nx = nextTodo();
    const row = (t, n) => {
      const st = t === nx ? 'now' : t.todo ? 'yet' : t.wait ? 'wait' : 'done';
      return `<button class="tdrow ${st}" data-a="todogo" data-id="${t.id}" ${t.todo ? '' : 'disabled'}><i class="tdn">${st === 'done' ? '✓' : n + 1}</i>${spr(TODO_ICON[t.id], 2)}<span>${t.text}${st === 'now' ? '<small>つぎは これ！</small>' : st === 'wait' ? '<small>えいたんごの あとで</small>' : ''}</span>${t.todo ? '<b>いく ›</b>' : ''}</button>`;
    };
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← もどる</button><span class="fgap"></span><span class="pill coinp">${spr('coin_s', 2)} <b>${F.coins}</b></span></div>
<p class="big-t" style="margin:10px 0 4px;">きょうの やること</p>
<p class="small">${nx ? '上から じゅんばんに やると、むだが ないよ。タップすると そこへ いけるよ' : 'きょうは ぜんぶ おわり！ おつかれさま♪'}</p>
<div class="tdlist">${list.map(row).join('')}</div>
<button class="btn mintb" data-a="home">もどる</button>`, '#CFEFB4', {bgm:true});
  }
  function todoGo(id){
    todoCache = null;
    const t = todos().find(x => x.id === id), g = target(t);
    if (!t || !g) return home();
    if (g.dom === 'shop') return shop();
    if (g.dom === 'start' || !PLACES[g.area]) return home();
    go(g.area);
  }

  /* ---------- あそびかた（えほん）：はじめて開いたときに1回。右上の「？」で いつでも ---------- */
  const flow = (...names) => names.map(n => n === '>' ? '<b class="hwa">→</b>' : spr(n, 3)).join('');
  const HOWTO = [
    {t:'まいにち やることは 3つ！', pic:() => flow('seed_turnip', '>', 'i_card', '>', 'turnip_ripe', '>', 'i_coin'),
      lines:['<b>①</b> はたけに タネを まく', '<b>②</b> えいたんごを して、じょうろで 水やり', '<b>③</b> みのったら しゅうかくして、しゅっか'], foot:'さいごに ベッドで ねると、にっきが つくよ'},
    {t:'① はたけの じゅんび', pic:() => flow('soil_hard', '>', 't_hoe0', '>', 'soil', '>', 'seed_turnip'),
      lines:['絵の 下の <b>どうぐばこ</b>で、どうぐを えらぶ', 'かたい 土は <b>くわ</b>。タネまきと しゅうかくは <b>て</b>', 'いしは <b>ハンマー</b>、くさは <b>かま</b>、えだは <b>おの</b>'], foot:'まちがえても だいじょうぶ。ピコが 教えるよ。「おまかせ」を ONに すると、タップだけで OK'},
    {t:'② えいたんごで 水やり', pic:() => flow('i_card', '>', 't_can0', '>', 'crop_sprout', '>', 'turnip_ripe'),
      lines:['えいたんごで ○を とると、<b>○の数だけ</b> じょうろに 水が 入る', '<b>じょうろ</b>を えらんで、さくもつを タップ → 水やり', '水を やった さくもつが、つぎの 日に <b>そだつ</b>（雨の日は いらない）'], foot:'えいたんごは 1日 3回まで。1回 おわるごとに、ぼくじょうの 1日が すすむよ'},
    {t:'③ しゅうかくして しゅっか', pic:() => flow('turnip_ripe', '>', 'i_turnip', '>', 'bin', '>', 'i_coin'),
      lines:['みのった さくもつを タップ → <b>しゅうかく</b>', 'しゅっかばこを タップ → <b>コイン</b>に なる', 'たまごや ミルクも しゅっか できる'], foot:'コインで、タネや どうぶつ、かざりが かえるよ'},
    {t:'🔑 ことばの カギ', pic:() => flow('i_card', '>', 'bin', '>', 'i_coin'),
      lines:['しゅっか・おかいもの・どうぐの まえに <b>えいごの クイズ</b>', 'えいごの いみを 3つから えらぶ', '1回で せいかい すると <b>コイン +5</b>', 'たんごを おぼえるほど、<b>あたらしい フィールド</b>が ひらく（上の 🥕 に「あと 何こ」）'], foot:'まちがえても だいじょうぶ。もういちど えらべるよ'},
    {t:'まよったら…', pic:() => `${spr('guide_s', 3)}<span class="hwtag">つぎは これ！</span>`,
      lines:['<b>きいろい やじるし</b>の ところを タップ', '「きょうの やること」に <b>✓</b>が ぜんぶ ついたら おわり', '下の「あそびかた」で、いつでも これを 見られる'], foot:'むらの 人との おはなしや つりは、おまけの おたのしみ♪'}
  ];
  function howto(i){
    S.nextScreen = 'howto';
    i = Math.max(0, Math.min(HOWTO.length - 1, Math.floor(+i || 0)));
    const pg = HOWTO[i], last = i === HOWTO.length - 1;
    render(`
<div class="fbar"><span class="pill fday">あそびかた ${i + 1}／${HOWTO.length}</span><span class="fgap"></span>${F && F.howto >= 2 ? '<button class="sbtn" data-a="home">とじる ✕</button>' : ''}</div>
<div class="howp"><p class="howt">${pg.t}</p><div class="howpic">${pg.pic()}</div>
${pg.lines.map(l => `<p class="howl">${l}</p>`).join('')}</div>
<div class="fmsg">${pico(last ? 'h' : 'n', 54)}<div class="fbub">${pg.foot}</div></div>
<div class="hownav">${i ? `<button class="btn mintb" data-a="howto" data-i="${i - 1}">← まえへ</button>` : ''}<button class="btn pink" data-a="${last ? 'howtodone' : 'howto'}" data-i="${i + 1}">${last ? (F && F.howto ? 'とじる' : 'はじめる！') : 'つぎへ →'}</button></div>`, '#CFEFB4', {bgm:true});
  }
  function chips(){
    const el = $('#chips'); if (!el) return;
    const have = L.seedsNow(F);   /* f11：いまの きせつに まける タネだけ */
    if (have.length && !have.includes(F.lastSeed)) F.lastSeed = have[0];
    let h = have.map(c => `<button class="chip ${c === F.lastSeed ? 'sel' : ''}" data-a="seed" data-c="${c}">${spr('seed_' + c, 2)}<span>${L.CROPS[c].ja}</span><b>×${L.count(F.seeds, c)}</b></button>`).join('');
    if (!have.length) h = '<span class="chipnote">タネが ないよ。おみせで かえるよ</span>';
    if (F.fert > 0) h += `<span class="chip stat">${spr('i_fert', 2)}<span>ひりょう</span><b>×${F.fert}</b></span>`;
    h += `<span class="chip stat">${spr('i_bait', 2)}<span>エサ</span><b>×${F.bait}</b></span>`;
    el.innerHTML = `<span class="chiplbl">まく タネ</span>${h}`;
  }
  function home(){
    S.nextScreen = 'home'; S.fishing = null;
    if (!F || !F.intro) {
      if (G.status === 'wait' && !S.bootWaited) return loading();
      return intro(1);
    }
    if ((F.howto || 0) < 2) return howto(0);   /* あそびかたを まだ見ていない */
    if (FarmStory.st(F) === 'new') return scene(FarmStory.OPENING, () => { FarmStory.begin(F); Farm.touch(); home(); });   /* f10：お話の はじまり */
    const t = today(), {p, left, started, empty} = planInfo();
    /* 今の版（rio/）で きょうの分をおわらせていたときも、ここで牧場の1日を進める */
    if (!F.canOn) { L.enableCan(F); Farm.touch(true); S.news13 = F.day > 1; }   /* f13：水やりの きまりを はじめる（今の さくもつは 水つき・じょうろ まんたん） */
    if (p.finished && F.grown !== roundKey(p)) { const nw = farmDayEnd(F, p, t); if (nw) { S.farmNews = nw; Farm.touch(); } }
    const rn = roundOf(p), more = canNextRound(S.level);
    const Lv = lvInfo(S.lvExp[S.level] || 0), sl = L.seasonLabel(F), extra = backlog(S.level).length;
    const startBtn = p.finished || empty
      ? (p.finished ? (more
          ? `<button class="btn pink start again" data-a="nextround">▶ ${rn + 1}かいめを はじめる<small>ぼくじょうが もう1日 すすむよ</small></button>`
          : `<div class="donep fin">✅ きょうの えいたんごは ${rn > 1 ? rn + 'かい ' : ''}おわり！</div>`) : '')
      : `<button class="btn pink start" data-a="start">▶ ${started ? 'つづきから' : (rn > 1 ? rn + 'かいめの ' : '') + 'えいたんごを はじめる'}${left ? `<small>あと ${left}まい</small>` : ''}</button>`;
    const revBtn = extra > 0 ? `<button class="btn rev" data-a="review">🔁 ふくしゅうだけ やる（${Math.min(REV_PER_DAY, extra)}こ）${F.fertDate !== t ? '<small>ひりょうが 1こ もらえるよ</small>' : ''}</button>` : '';
    render(`
<div class="fbar"><span class="pill fday">${{spring:'🌸', summer:'🌻', autumn:'🍁', winter:'⛄'}[sl.id]} ${sl.season} ${sl.day}日め${{sun:'', rain:' ☔', snow:' ❄️'}[L.weatherOf(F)]}</span><span class="pill lvp">Lv ${Lv.l}</span><span class="pill coinp" id="fcoin">${spr('coin_s', 2)} <b>${F.coins}</b></span><span class="fgap"></span><button class="fic" data-a="howto" data-i="0" aria-label="あそびかた">？</button><button class="fic" data-a="bgm" id="bgmb" aria-label="おんがく">${BGM.isOn() ? '♪' : '<s>♪</s>'}</button><button class="fic" data-a="select" aria-label="せってい">⚙</button></div>
<div id="carrot">${carrotHtml(false)}</div>
<div class="fwrap"><canvas id="farm"></canvas></div>
<div class="tools" id="tools"></div>
<div class="fmsg"><div id="fwho">${pico(p.finished ? 'h' : 'n', 54)}</div><div class="fbub" id="fbub">${defaultMsg()}</div></div>
<div id="fact">${nextBtn()}</div>
${startBtn}
${timeUp() ? `<div class="donep night">🌙 ${canSleep() ? 'そろそろ ねる じかん。' : 'ぼくじょうは ここまで。'}${more || !p.finished ? 'つづきは つぎの えいたんごの あとで！' : 'つづきは あした！'}</div>${canSleep() ? '<button class="btn sleepb" data-a="sleep">🛏 ベッドで ねる<small>にっきが つくよ</small></button>' : ''}` : ''}
<button class="todo" id="todo" data-a="todo" aria-label="きょうの やること"></button>
<div class="fnav"><button class="navb" data-a="map">${spr('i_map', 2)}<span>ちず</span></button><button class="navb" data-a="shop">${spr('seed_turnip', 2)}<span>おみせ</span></button><button class="navb" data-a="flowers">${spr('fl_0', 3)}<span>はなばたけ</span></button><button class="navb" data-a="bag">${spr('i_turnip', 2)}<span>もちもの</span></button><button class="navb" data-a="howto" data-i="0">${spr('i_book', 2)}<span>あそびかた</span></button></div>
<div class="chips" id="chips"></div>
${revBtn}
<p class="note" style="font-size:11px;color:#5d7a45;">テスト版 ${FARM_VER} ／ ${gasLine()}</p>`, '#CFEFB4', {bgm:true});
    chips(); toolbar(); stripHtml = ''; todoCache = null; strip();
    FarmView.mount($('#farm'), {farm:() => F, today, fday, flowers:flowerCounts, weeds, onArea, npcNew, guide:guideMark, locked:isLocked, lockSig:() => L.GATE_ORDER.map(a => isLocked(a) ? 1 : 0).join(''), masterNew, treeStage:() => FarmStory.treeStage(F), env:() => ({season:L.seasonOn(F) ? L.seasonOf(F) : -1, weather:L.weatherOf(F)}), night:isNight, travArea}, onTap, {reset:!!S.farmNews || !!S.welcome});
    if (S.farmNews) { const nw = S.farmNews; S.farmNews = null; const tk = S.tok; setTimeout(() => { if (tk === S.tok) celebrate(nw); }, 600); }
    else if (S.news13) { S.news13 = false; setMsg(`<b>あたらしく なったよ！</b><br>① 絵の 下の <b>どうぐばこ</b>で どうぐを えらぶ<br>② <b>じょうろ</b>で 水やり（えいたんごの ○で 水が ふえる）<br>③ おわったら <b>ベッド</b>で ねよう<br><small>くわしくは 上の「？」あそびかた</small>`); }
    else if (S.welcome) { S.welcome = false; setMsg(`ようこそ、${NAME}の ぼくじょうへ！<br>きいろい やじるしの はたけを タップして、かぶの タネを まいてみよう`); }
  }
  function loading(){
    S.bootWaited = true;
    render(`<div class="center" style="margin-top:80px;"><div class="bub">ぼくじょうを よみこみ中…<br>ちょっと まってね</div>${pico('n', 130)}</div>`, '#CFEFB4');
    S.screen = 'home';
    const tk = S.tok; setTimeout(() => { if (tk === S.tok) home(); }, 7000);
  }
  function celebrate(nw){
    BGM.jingle('grow');
    nw.grew.filter(i => i < L.FIELD_BASE).forEach((i, n) => { const p = FarmView.plotXY(i); FarmView.fx({name:'drop', x:p.x + 8, y:p.y - 4, vy:14, dur:.5, age:-n * .06}); setTimeout(() => FarmView.sparkle(p.x + 8, p.y + 6, 3), 350 + n * 60); });
    if (nw.eggs) FarmView.sparkle(120, 20, 4);
    FarmView.text('+' + nw.bonus, 72, 60, '#b7791f', 9);
    const bits = ['あたらしい 1日が はじまったよ！'];
    if (nw.water) bits.push(`○が ${nw.ok}こ → じょうろに 水が <b>💧${nw.water}</b> 入ったよ`);
    if (nw.grew.length) bits.push(nw.ripe.length ? `さくもつが そだって、<b>${nw.ripe.length}こ</b> みのったよ` : 'さくもつが そだったよ');
    if (nw.eggs) bits.push('たまごも うまれたよ');
    if (nw.grownUp.length) bits.push('ひよこが おとなに なったよ');
    if (nw.milk || nw.wool) bits.push(`なやで ${nw.milk ? 'ミルク' : ''}${nw.milk && nw.wool ? 'と ' : ''}${nw.wool ? 'ひつじの け' : ''}が とれたよ`);
    if (nw.dry) bits.push(`水が なかった さくもつ ${nw.dry}マスは、そだたなかったよ`);
    if (nw.junk && nw.junk.length) bits.push('あいている はたけに、いしや くさが でてきたよ');
    if (nw.bait) bits.push(`つりの エサを <b>${nw.bait}こ</b> もらったよ`);
    setMsg(bits.join('<br>'));
  }

  /* ---------- 牧場でのタップ ---------- */
  function talk(who){
    const ws = wsOf(S.level), pool = (lvlOf(S.level).words || []).filter(w => ws[w.en] && ws[w.en].st === 'grad' && w.ex && w.ex.join('').trim());
    if (!pool.length) { setMsg(`<b>${esc(who)}</b>「<span class="en">Hello, ${esc(enName())}!</span>」<br><small>こんにちは、${NAME}！</small>`); speakEn('Hello, ' + enName() + '!'); return; }
    const w = pool[Math.floor(Math.random() * pool.length)], en = w.ex.join('');
    setMsg(`<b>${esc(who)}</b>「<span class="en">${esc(w.ex[0])}<u>${esc(w.ex[1])}</u>${esc(w.ex[2])}</span>」<br><small>${esc(w.exJa.join(''))}</small>`);
    speakEn(en);
  }
  function onTap(h){
    BGM.unlock(); audio(); setAct(''); S.wkey = null;
    const t = today();
    if (h.type === 'plot') {
      const pl = L.plotAt(F, h.i), st = L.stageOf(pl), soil = L.soilOf(F, h.i);
      if (soil === 'junk') {
        if (!useTool(L.JUNK[F.junk[h.i].k].tool, L.JUNK[F.junk[h.i].k].ja)) return;
        FarmView.go(h, () => {
          const jk = F.junk[h.i]; if (!jk) return;
          const d = L.JUNK[jk.k], p = FarmView.at(h);
          const hit = () => { FarmView.swing(d.tool);
          setTimeout(() => {
            const r = L.hitJunk(F, h.i); if (!r.ok) return;
            Farm.touch(true); sfx.hit(); FarmView.sparkle(p.x, p.y, r.done ? 4 : 2);
            if (!r.done) { setMsg(`${d.ja}を ${TOOL_JA[d.tool]}（<span class="en">${TOOL_EN[d.tool]}</span>）で たたいたよ。<br>あと <b>${r.left}かい</b>！`); return; }
            if (r.got) FarmView.fx({name:'i_' + r.got.id, x:p.x, y:p.y, vy:-22, dur:.9});
            Farm.touch();
            setMsg(`${TOOL_JA[d.tool]}（<span class="en">${TOOL_EN[d.tool]}</span>）で ${d.ja}を とったよ！${r.got ? `<br><b>${L.defOf(r.got.id).ja}</b>（<span class="en">${L.defOf(r.got.id).en}</span>）を ${r.got.n}こ もらった` : ''}<br><small>つぎは たがやそう</small>`);
          }, 170); };
          if (jk.hp >= d.hp) wordKey(`${TOOL_JA[d.tool]}が つかえるよ`, hit); else hit();
        });
      } else if (soil === 'hard') {
        if (!useTool('hoe', 'かたい 土')) return;
        FarmView.go(h, () => {
          FarmView.swing('hoe');
          setTimeout(() => {
            if (!L.till(F, h.i).ok) return;
            sfx.till(); Farm.touch(true); const p = FarmView.at(h); FarmView.sparkle(p.x, p.y + 2, 2);
            setMsg(`くわ（<span class="en">hoe</span>）で たがやしたよ。<br><small>もういちど タップすると、タネを まけるよ</small>`);
          }, 170);
        });
      } else if (st === 'empty') {
        const have = L.seedsNow(F);
        if (!have.length) { sfx.no(); setMsg(L.CROP_IDS.some(c => L.count(F.seeds, c) > 0) ? `いまの きせつ（${L.seasonLabel(F).season}）に まける タネが ないよ。<br>おみせで きせつの タネを かおう` : 'タネが ないよ。<br>おみせで かおう'); setAct('<button class="actb" data-a="shop">おみせへ いく</button>'); return; }
        const crop = have.includes(F.lastSeed) ? F.lastSeed : have[0];
        if (!useTool('hand', 'タネまき')) return;
        FarmView.go(h, () => {
          if (!L.plant(F, h.i, crop).ok) return;
          sfx.plant(); const p = FarmView.at(h); FarmView.fx({name:'seed_' + crop, x:p.x, y:p.y - 12, vy:14, dur:.45}); FarmView.sparkle(p.x, p.y, 2); Farm.touch(); chips();
          const c = L.CROPS[crop];
          setMsg(`${c.ja}の タネを まいたよ。<br><small>${c.days}日 れんしゅうすると しゅうかく できるよ</small>`);
        });
      } else if (st === 'ripe') {
        if (!useTool('hand', 'しゅうかく')) return;
        FarmView.go(h, () => {
          const r = L.harvest(F, h.i); if (!r.ok) return;
          sfx.pick(); const p = FarmView.at(h); FarmView.fx({name:'i_' + r.crop, x:p.x, y:p.y, vy:-22, dur:.9}); FarmView.sparkle(p.x, p.y, 3); Farm.touch();
          const c = L.CROPS[r.crop];
          if (r.newCrops.length) { sfx.lvup(); setMsg(`あたらしい タネが おみせに とうじょう！<br><b>${r.newCrops.map(id => L.CROPS[id].ja).join('・')}</b>`); }
          else setMsg(`${c.ja}（<span class="en">${c.en}</span>）を しゅうかく！<br><small>しゅっかばこに いれると コインに なるよ</small>`);
        });
      } else {
        const c = L.CROPS[pl.c], dry = !!F.canOn && !L.isWet(F, h.i);
        if (curTool() === 'can' && !autoTool) return waterAt(h);
        if (autoTool && dry && F.water > 0) { S.tool = 'can'; toolbar(); return waterAt(h); }
        FarmView.go(h);
        setMsg(`${c.ja}（<span class="en">${c.en}</span>）<br>あと <b>${L.daysLeft(pl)}日</b> れんしゅうすると しゅうかく${dry ? `<br><small>💧 水が まだだよ。${F.water > 0 ? 'じょうろを えらんで タップ' : 'えいたんごで ○を とると 水が 入るよ'}</small>` : ''}`);
        if (dry && F.water > 0) toolbar('can');
        if (F.fert > 0) setAct(`<button class="actb" data-a="fert" data-i="${h.i}">${spr('i_fert', 2)} ひりょうを つかう（のこり ${F.fert}）</button>`);
      }
    } else if (h.type === 'locked' && h.i >= L.FIELD_BASE) {
      const s = L.nextFieldStep(F); FarmView.go(h);
      if (F.coins >= s.cost) { setMsg(`はたけを 1れつ（6マス）ひろげる？`); setAct(`<button class="actb" data-a="buyfield">${spr('coin_s', 2)} ${s.cost} で ひろげる</button>`); }
      else setMsg(`この れつを ひろげるには<br>コインが あと <b>${s.cost - F.coins}</b> いるよ`);
    } else if (h.type === 'row') { FarmView.go(h, () => rowMenu(h.r)); }
    else if (h.type === 'fish') { FarmView.go(h, () => cast(!!h.sea)); }
    else if (h.type === 'gate') { FarmView.go(h, () => gateMsg(h.area)); }
    else if (h.type === 'forage') {
      FarmView.go(h, () => {
        const pick = () => {
          const r = L.pickSpot(F, h.area, h.id); if (!r.ok) return;
          const df = L.defOf(r.item), p = FarmView.at(h); sfx.pick(); Farm.touch(); FarmView.fx({name:'i_' + r.item, x:p.x, y:p.y, vy:-22, dur:.9}); FarmView.refresh();
          setMsg(`<b>${df.ja}</b>（<span class="en">${df.en}</span>）を ひろったよ！<br><small>しゅっかすると ${df.sell}コイン。${L.forageLeft(F, h.area).length ? 'まだ あるよ' : 'ここは ぜんぶ ひろったね'}</small>`);
          speakEn(df.en);
        };
        /* ひろいものの カギは、1回の えいたんごに つき 1問 */
        if (S.forageKey !== fday()) wordKey('ひろえるよ', () => { S.forageKey = fday(); pick(); }); else pick();
      });
    }
    else if (h.type === 'keeper') { FarmView.go(h, () => masterTalk()); }
    else if (h.type === 'locked') {
      const s = L.nextPlotStep(F); FarmView.go(h);
      if (F.coins >= s.cost) { setMsg(`はたけを ${s.n}マスに ひろげる？`); setAct(`<button class="actb" data-a="buyplot">${spr('coin_s', 2)} ${s.cost} で ひろげる</button>`); }
      else setMsg(`はたけを ${s.n}マスに ひろげるには<br>コインが あと <b>${s.cost - F.coins}</b> いるよ`);
    } else if (h.type === 'box') {
      FarmView.go(h, () => {
        if (!L.sellValue(F)) { setMsg('ここは しゅっかばこ。<br>しゅうかく した ものを いれると コインに なるよ'); return; }
        wordKey('しゅっか できるよ', () => {
        const r = L.shipAll(F); sfx.coin(); const p = FarmView.at(h);
        r.items.forEach((it, n) => FarmView.fx({name:itemIcon(it.id), x:p.x + n * 6 - 6, y:p.y - 12, vy:16, dur:.5, age:-n * .08}));
        FarmView.text('+' + r.coins, p.x, p.y - 4, '#b7791f', 9); Farm.touch(); coins();
        setMsg(`しゅっか したよ！ ${r.items.map(it => `${itemDef(it.id).ja}×${it.n}`).join('、')}<br><b>+${r.coins} コイン</b>`);
        });
      });
    } else if (h.type === 'hen') {
      FarmView.go(h, () => {
        const fh = F.hens[h.i]; if (!fh) return;
        if (!L.isAdult(fh)) { sfx.cluck(); setMsg(`${esc(fh.name)}は まだ ひよこ（<span class="en">chick</span>）。<br>あと <b>${L.CHICK_DAYS - fh.age}日</b>で おとなに なるよ`); return; }
        const r = L.petHen(F, h.i, t), p = FarmView.at(h);
        if (r.up) { sfx.heart(); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); Farm.touch(); } else sfx.cluck();
        talk(`${fh.name} ♥${fh.heart}`); treatBtn('hen', h.i, fh);
      });
    } else if (h.type === 'pet') {
      FarmView.go(h, () => {
        const r = L.petPet(F, t), p = FarmView.at(h);
        if (r.up) { sfx.heart(); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); Farm.touch(); } else sfx.good();
        talk(`${F.pet.name} ♥${F.pet.heart}`); treatBtn('pet', 0, F.pet);
      });
    } else if (h.type === 'barn') {
      FarmView.go(h, () => {
        const fa = F.barn[h.i]; if (!fa) return;
        const r = L.petBarn(F, h.i, t), p = FarmView.at(h);
        if (r.up) { sfx.heart(); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); Farm.touch(); } else sfx.good();
        talk(`${fa.name} ♥${fa.heart}${fa.baby > 0 ? `<br><small>赤ちゃん（<span class="en">baby</span>）。あと ${fa.baby}日で 大きく なるよ</small>` : ''}`); treatBtn('barn', h.i, fa);
        if (fa.brush !== fday()) { const a = $('#fact'); if (a) a.insertAdjacentHTML('beforeend', `<button class="actb" data-a="brush" data-i="${h.i}">${spr('i_brush', 2)} ブラシを かける</button>`); }
      });
    } else if (h.type === 'shop') FarmView.go(h, () => shop());
    else if (h.type === 'flowers') FarmView.go(h, () => flowers());
    else if (h.type === 'npc') FarmView.go(h, () => { if (storyTalk(h.id) || heartEvent(h.id) || festivalTalk(h.id) || npcHint(h)) return; npcTalk(h); giftOffer(h.id); });
    else if (h.type === 'house2') FarmView.go(h, () => house2(h));
    else if (h.type === 'chest') {
      FarmView.go(h, () => {
        if (F.chest[h.id]) { setMsg(`<span class="en">treasure chest</span>（たからばこ）。もう あけたよ`); speakEn('treasure chest'); return; }
        wordKey('たからばこが あくよ', () => {
          const r = L.openChest(F, h.area, h.id); if (!r.ok) return;
          const p = FarmView.at(h), df = r.item ? L.defOf(r.item) : null; sfx.lvup(); Farm.touch(); coins(); FarmView.sparkle(p.x, p.y, 8); FarmView.text('+' + r.coins, p.x, p.y - 14, '#b7791f', 9); FarmView.refresh(); todoCache = null; strip();
          if (df) FarmView.fx({name:'i_' + r.item, x:p.x, y:p.y, vy:-22, dur:1});
          setMsg(`<b class="nx key">🎁 たからばこ（<span class="en">treasure chest</span>）</b><br>コイン <b>${r.coins}</b>${df ? ` と <b>${df.ja}</b>（<span class="en">${df.en}</span>）${r.n > 1 ? r.n + 'こ' : ''}` : ''}を みつけた！`);
          speakEn('treasure chest');
        });
      });
    }
    else if (h.type === 'twig') {
      if (!useTool('axe', 'えだ')) return;
      FarmView.go(h, () => {
        const p = FarmView.at(h);
        const cut = () => { FarmView.swing('axe'); setTimeout(() => {
          const r = L.cutTwig(F, h.area, h.id); if (!r.ok) return;
          sfx.hit(); sfx.pick(); FarmView.sparkle(p.x, p.y, 4); FarmView.fx({name:'i_wood', x:p.x, y:p.y, vy:-22, dur:.9}); Farm.touch(); FarmView.refresh();
          setMsg(`おの（<span class="en">ax</span>）で えだを きったよ！<br><b>き</b>（<span class="en">wood</span>）を ${r.got.n}こ もらった。<small>もってる：${L.count(F.bag, 'wood')}こ</small>`);
        }, 170); };
        wordKey('おのが つかえるよ', cut);
      });
    }
    else if (h.type === 'mine') {
      if (!useTool('hammer', '岩')) return;
      FarmView.go(h, () => {
        const p = FarmView.at(h);
        const hit = () => { FarmView.swing('hammer'); setTimeout(() => {
          const r = L.hitMine(F, h.id); if (!r.ok) return;
          sfx.hit(); FarmView.sparkle(p.x, p.y, r.done ? 6 : 3); Farm.touch(true); FarmView.refresh();
          if (!r.done) { setMsg(`ハンマー（<span class="en">hammer</span>）で カン！<br><small>あと ${r.left}かい</small>`); return; }
          const df = L.defOf(r.got.id); sfx.pick(); FarmView.fx({name:'i_' + r.got.id, x:p.x, y:p.y, vy:-22, dur:.9});
          setMsg(`岩が われた！ <b>${df.ja}</b>（<span class="en">${df.en}</span>）が 出たよ<br><small>${r.got.id === 'stone' ? 'ざんねん、ただの いしだ' : 'かじやで どうぐを 強く できるよ'}。のこり ${L.mineLeft(F).length}こ</small>`); speakEn(df.en);
        }, 170); };
        if (S.mineKey !== fday()) wordKey('ハンマーが つかえるよ', () => { S.mineKey = fday(); hit(); }); else hit();
      });
    }
    else if (h.type === 'duck') FarmView.go(h, () => { sfx.cluck(); FarmView.fx({name:'note', x:FarmView.at(h).x, y:FarmView.at(h).y, vy:-12, dur:.9}); talk('あひる（duck）'); });
    else if (h.type === 'thing') FarmView.go(h, () => thing(h));
    else if (h.type === 'leaving') { /* となりの場所へ歩いている */ }
    else if (h.type === 'rock') {
      if (!useTool('hammer', 'いし')) return;
      FarmView.go(h, () => {
        const p = FarmView.at(h);
        const hit = () => { FarmView.swing('hammer');
        setTimeout(() => {
          const r = L.hitSceneRock(F, h.id); if (!r.ok) return;
          sfx.hit(); FarmView.sparkle(p.x, p.y, r.done ? 5 : 2); Farm.touch(!r.done);
          if (!r.done) { setMsg(`ハンマー（<span class="en">hammer</span>）で いしを たたいたよ。<br>あと <b>${r.left}かい</b>！`); return; }
          FarmView.fx({name:'i_stone', x:p.x, y:p.y, vy:-22, dur:.9});
          setMsg(`いし（<span class="en">stone</span>）が こわれたよ！<br><b>いし</b>を ${r.got.n}こ もらった。<small>いしは、いえや お話で つかうよ</small>`);
        }, 170); };
        if (!F.rockHp[h.id]) wordKey('ハンマーが つかえるよ', hit); else hit();
      });
    }
    else if (h.type === 'weed') {
      if (!useTool('sickle', 'くさ')) return;
      FarmView.go(h, () => {
        FarmView.swing('sickle'); const p = {x:h.to.x, y:h.to.y - 12};
        setTimeout(() => {
          const r = L.cutWeed(F, weedTotal(), today()); if (!r.ok) return;
          sfx.till(); FarmView.sparkle(p.x, p.y, 3); Farm.touch(true); FarmView.refresh();
          const extra = backlog(S.level).length;
          setMsg(`かま（<span class="en">sickle</span>）で くさを かったよ。<br><small>ふくしゅうが たまっていると、あした また はえるよ</small>`);
          if (extra > 0) setAct(`<button class="actb" data-a="review">🔁 ふくしゅうだけ やる（${Math.min(REV_PER_DAY, extra)}こ）</button>`);
        }, 170);
      });
    } else if (h.type === 'rio') { sfx.good(); setMsg(defaultMsg()); }
    else FarmView.go(h);
  }

  /* パンを あげる ボタン（パンを もっていて、ハートが まだ ふえるとき） */
  function treatBtn(type, i, who){
    if (F.bread > 0 && who.heart < L.HEART_MAX) setAct(`<button class="actb" data-a="treat" data-t="${type}" data-i="${i}">${spr('i_bread', 2)} パンを あげる（のこり ${F.bread}）</button>`);
  }
  /* ---------- ちず：行きたい場所へ すぐ行く（やることが ある所に「！」） ---------- */
  const npcNew = id => (FarmTalk.isTurn(id, today()) && !L.talkedToday(F, id, today())) || storyNew(id) || L.heartEventReady(F, id) || (id === 'mayor' && L.festivalOpen(F));
  const PLACES = {
    farm:{ja:'ぼくじょう', icon:'i_turnip', at:[76, 132]}, village:{ja:'むら', icon:'npc_trav0', at:[72, 150]}, hill:{ja:'はなのおか', icon:'fl_0', k:4, at:[30, 106]},
    pasture:{ja:'まきば', icon:'duck0', at:[110, 62]}, mountain:{ja:'やま（つり）', icon:'i_trout', at:[100, 160]}, field:{ja:'ひろい はたけ', icon:'i_carrot', at:[72, 24]},
    home:{ja:'リオの へや', icon:'backpack', at:[72, 150]}, coop:{ja:'とりごや', icon:'hen0', at:[72, 150]}, shed:{ja:'しゅっかごや', icon:'i_coin', at:[72, 150]},
    barn:{ja:'なや', icon:'i_milk', at:[72, 150]}, bakery:{ja:'パンや', icon:'i_bread', at:[72, 150]}, bookshop:{ja:'ほんや', icon:'i_book', at:[72, 150]},
    cave:{ja:'どうくつ', icon:'i_silver', at:[72, 150]},
    forest:{ja:'もり', icon:'i_mushroom', at:[40, 110]}, beach:{ja:'うみ', icon:'i_shell', at:[72, 60]}, cape:{ja:'みさき', icon:'i_starfish', at:[60, 104]},
    orchard:{ja:'かじゅえん', icon:'i_apple', at:[266, 106]}, deepwood:{ja:'もりの おく', icon:'i_herb', at:[104, 150]}, westtown:{ja:'むらの 西', icon:'i_tulipb', at:[266, 58]},   /* f14 */
    lake:{ja:'みずうみ', icon:'i_lotus', at:[248, 150]}, ranch:{ja:'まきばの おく', icon:'i_clover', at:[270, 60]}, flower:{ja:'花ばたけ', icon:'i_honey', at:[152, 150]}, river:{ja:'川と はし', icon:'i_pebble', at:[72, 60]}   /* f16 */
  };
  function todo(k){
    const t = today(), ripe = list => list.some(i => L.stageOf(L.plotAt(F, i)) === 'ripe');
    if (k === 'farm') return ripe(L.homePlots(F));
    if (k === 'field') return ripe(L.openPlots(F).filter(i => i >= L.FIELD_BASE));
    if (k === 'coop') return L.nestCount(F) > 0;
    if (k === 'shed') return L.sellValue(F) > 0;
    if (k === 'barn') return L.stallCount(F) > 0;
    if (k === 'village') return Object.keys(FarmTalk.TURN).some(npcNew);
    if (k === 'bakery') { const o = F.order; return !(o && o.date === t && o.done) && L.ORDERS.some(x => L.canMake(F, x.id)); }
    if (k === 'mountain') return F.bait > 0;
    if (L.FORAGE[k]) return !isLocked(k) && (L.forageLeft(F, k).length > 0 || L.chestsOf(k).some(c => !F.chest[c.id]));
    if (k === 'cape') return masterNew();
    if (k === 'cave') return L.mineLeft(F).length > 0;
    return false;
  }
  function map(){
    S.nextScreen = 'map';
    const here = FarmView.area();
    const soon = id => { const g = L.SOON.find(x => x.id === id); return g ? `<span class="mapb soon"><b>？</b><span>${g.ja}<br><small>${g.need}こで</small></span></span>` : '<i></i>'; };   /* f16：まだ 作っていない 場所（名前と 数だけ） */
    const cell = k => { const p = PLACES[k], lk = isLocked(k); return `<button class="mapb ${k === here ? 'here' : ''} ${lk ? 'lock' : ''}" data-a="goto" data-k="${k}">${todo(k) ? '<i class="mapx">！</i>' : ''}${spr(p.icon, p.k || 2, lk ? 'dim' : '')}<span>${lk ? `🔑 あと ${L.GATES[k] - known()}語` : p.ja}</span></button>`; };
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← もどる</button><span class="fgap"></span><span class="pill coinp">${spr('coin_s', 2)} <b>${F.coins}</b></span></div>
<p class="big-t" style="margin:10px 0 4px;">ちず</p>
<p class="small">いきたい ところを タップしてね。「！」は、やることが ある ところ</p>
<div id="carrot">${(() => { carrotBoth = true; const h = carrotHtml(false); carrotBoth = false; return h; })()}</div>
<div class="mapg w5">${soon('snow')}<i></i><i></i>${soon('treehill')}${cell('lake')}${soon('peak')}${cell('westtown')}${cell('village')}${cell('flower')}${cell('deepwood')}${cell('mountain')}${cell('pasture')}${cell('farm')}${cell('hill')}${cell('forest')}${cell('ranch')}${cell('orchard')}${cell('field')}${soon('beyond')}${cell('river')}<i></i><i></i>${cell('beach')}${cell('cape')}${soon('eastsea')}</div>
${(() => { const g = L.nextGate(knownAll()); return g && g.soon ? `<p class="small">そのつぎは「${g.ja}」（${g.need}こ）。いま つくっているよ</p>` : ''; })()}
<p class="lbl2">たてもの</p>
<div class="mapg b">${cell('home')}${cell('coop')}${cell('shed')}${cell('barn')}${cell('bakery')}${cell('bookshop')}${cell('cave')}</div>
<button class="btn mintb" data-a="home">もどる</button>`, '#CFEFB4', {bgm:true});
  }
  function go(k){ const p = PLACES[k]; if (!p) return; if (isLocked(k)) { home(); gateMsg(k); return; } FarmView.place(k, p.at[0], p.at[1]); home(); onArea(k); }

  /* ---------- 5分の おしらせ：牧場の画面を その日 ぜんぶで5分 開いたら、ピコが知らせる（止めはしない） ---------- */
  const TIME_KEY = 'eitango-farm-time:' + ((window.EITANGO_USER && window.EITANGO_USER.id) || 'user'), TIME_LIMIT = 600;   /* f10：世界が 広くなったので 5分→10分（回ごと） */
  const TIMED = {home:1, shop:1, flowers:1, bag:1, fishdex:1, notebook:1, prices:1, ledger:1, map:1, todo:1};   /* えほんを読む時間と、単語の練習は数えない */
  let timeNow = null;   /* きょうの記録（1秒ごとに数え、5秒ごとに端末へ書く） */
  function timeRec(){
    const t = fday();   /* 5分は 回ごと */
    if (timeNow && timeNow.date === t) return timeNow;
    let d = null; try { d = JSON.parse(lsGet(TIME_KEY) || 'null'); } catch (e) {}
    timeNow = d && d.date === t ? {date:t, sec:Math.max(0, Math.floor(+d.sec || 0)), told:!!d.told} : {date:t, sec:0, told:false};
    return timeNow;
  }
  const timeUp = () => timeRec().told;
  function tick(){
    if (S.screen === 'home') strip();
    if (document.hidden || !F || !F.intro || !TIMED[S.screen]) return;
    const d = timeRec(); d.sec++;
    let told = false;
    if (d.sec >= TIME_LIMIT && !d.told && S.screen === 'home' && !S.fishing && $('#fbub') && !($('#fact') && $('#fact').querySelector('.actb:not(.nxb)'))) {
      d.told = told = true; sfx.good(); setAct(''); todoCache = null;
      setMsg(canSleep() ? `${NAME}、そろそろ ねる じかんだよ。<br>ベッドで ねて、にっきを つけよう` : `${NAME}、ぼくじょうは ここまでに しよう。<br>${laterMsg()} おつかれさま♪`);
      if (canSleep()) setAct('<button class="actb" data-a="sleep">🛏 ベッドで ねる</button>');
    }
    if (d.sec % 5 === 0 || told) lsSet(TIME_KEY, JSON.stringify(d));
  }

  /* ---------- 場所の切りかえ ---------- */
  const AREA_MSG = {
    farm: () => defaultMsg(),
    village: () => `ここは むら（<span class="en">village</span>）。<br>「！」の 人が、きょう あたらしい はなしを して くれるよ`,
    hill: () => { const c = flowerCounts(); return `はなのおか（<span class="en">hill</span>）だよ。<br>${c.grad ? `おぼえた たんごの 花が <b>${c.grad}ぼん</b> さいているよ` : 'たんごを おぼえると、ここに 花が さくよ'}`; },
    pasture: () => `まきば（<span class="en">pasture</span>）だよ。<br>みずうみに あひるが いるね`,
    home: () => `${NAME}の へや（<span class="en">room</span>）だよ。<br><small>ベッド・ほんだな・カレンダー・リュックを タップしてね</small>`,
    field: () => F.fieldN ? `ひろい はたけ（<span class="en">field</span>）だよ。<br><small>まん中の かんばんで 1れつ まとめて。しゅうかくは 上の はこで しゅっか できるよ</small>`
      : `ひろい はたけ（<span class="en">field</span>）だよ。<br>？の ところを タップすると、はたけを ひろげられるよ`,
    coop: () => L.nestCount(F) ? `とりごや（<span class="en">chicken house</span>）だよ。<br>すを タップして、たまごを ひろおう` : `とりごや（<span class="en">chicken house</span>）だよ。<br><small>たまごは、きょうの えいたんごが おわると うまれるよ</small>`,
    shed: () => `しゅっかごや だよ。<br>はこを タップすると、しゅうかく した ものが コインに なるよ`,
    barn: () => F.barn.length ? `なや（<span class="en">barn</span>）だよ。<br><small>うしは まいにち ミルク、ひつじは 3日ごとに けを くれるよ</small>` : `なや（<span class="en">barn</span>）だよ。<br>うえの かんばんを タップすると、うしや ひつじを むかえられるよ`,
    bakery: () => `パンや（<span class="en">bakery</span>）だよ。<br>ミミさんの「おねがい」を きいて みよう`,
    bookshop: () => `ほんや（<span class="en">bookstore</span>）だよ。<br>モリじいさんから えいごの えほんが かえるよ`,
    cave: () => `どうくつ（<span class="en">cave</span>）だよ。<br>岩を タップして ハンマーで こわすと、こうせきが 出るよ。<small>のこり ${L.mineLeft(F).length}こ</small>`,
    forest: () => `もり（<span class="en">forest</span>）だよ。<br>きのこや どんぐりを タップして ひろおう`,
    beach: () => `うみ（<span class="en">sea</span>）だよ。<br>かいがらを ひろったり、うみを タップして つりが できるよ。<small>エサ のこり ${F.bait}こ</small>`,
    cape: () => `みさき（<span class="en">cape</span>）だよ。<br>とうだいの トトじいさんが、えいごの クイズを だして くれるよ`,
    orchard: () => `かじゅえん（<span class="en">orchard</span>）だよ。<br>りんごの 木や きいちごを タップして ひろおう。まいにち また なるよ`,
    deepwood: () => `もりの おく（<span class="en">deep forest</span>）だよ。<br>ハーブや きのこが あるよ。ふくろうにも 会えるかな`,
    lake: () => `みずうみ（<span class="en">lake</span>）だよ。<br>水を タップすると つりが できるよ。はすの 花も さいているね`,
    ranch: () => `まきばの おく（<span class="en">ranch</span>）だよ。<br>うしや ひつじが のんびり しているね。よつばの クローバーを さがそう`,
    flower: () => `花ばたけ（<span class="en">flower field</span>）だよ。<br>はちの すから はちみつ（<span class="en">honey</span>）が とれるよ`,
    river: () => `川（<span class="en">river</span>）と はし（<span class="en">bridge</span>）だよ。<br>川を タップすると つりが できるよ。きれいな 石も おちているね`,
    westtown: () => `むらの 西（<span class="en">west town</span>）だよ。<br>こうえんや 花だんが あるよ。たからばこも さがしてみよう`,
    mountain: () => `やま（<span class="en">mountain</span>）の つりばだよ。<br>みずうみを タップすると つりが できるよ。<small>エサ のこり ${F.bait}こ</small>`
  };
  function onArea(area){
    S.fishing = null; todoCache = null;
    if (L.GATES[area] && !F.opened[area]) {   /* はじめて とびらを とおった */
      F.opened[area] = 1; Farm.touch(); sfx.lvup(); FarmView.sparkle(72, 90, 8); strip();
      setMsg(`<b class="nx key">🔑 ことばの とびらが ひらいた！</b><br>${PLACES[area].ja}に これたよ。たんごを <b>${L.GATES[area]}こ</b> おぼえた ごほうび！`); setAct(''); return;
    }
    const t = nextTodo(), g = target(t);
    setMsg(g && g.area === area ? guideText(t) : (AREA_MSG[area] || AREA_MSG.farm)());
    setAct(area === 'farm' || !(g && g.area === area) ? nextBtn() : '');
    strip();
  }

  /* ---------- ひろい はたけ：1れつ まとめて ---------- */
  const rowList = r => r === 'home' ? L.homePlots(F) : (L.rowOpen(F, r) ? L.rowPlots(r) : []);
  function rowMenu(r){
    const info = L.listInfo(F, rowList(r)), seed = L.CROPS[F.lastSeed] && L.count(F.seeds, F.lastSeed) > 0 ? F.lastSeed : null;
    setMsg(`${r === 'home' ? 'いえの まえの はたけ' : (r + 1) + 'れつめ'}：みのった <b>${info.ripe}</b>・まける <b>${info.empty}</b>・かたい土 <b>${info.hard}</b>${info.junk ? `・じゃまもの <b>${info.junk}</b>` : ''}`);
    let b = '';
    if (info.hard) b += `<button class="actb" data-a="rowtill" data-r="${r}">まとめて たがやす（${info.hard}マス）</button>`;
    if (info.ripe) b += `<button class="actb" data-a="rowharvest" data-r="${r}">まとめて しゅうかく（${info.ripe}こ）</button>`;
    if (info.empty && seed) b += `<button class="actb" data-a="rowplant" data-r="${r}">${spr('seed_' + seed, 2)} まとめて まく（${Math.min(info.empty, L.count(F.seeds, seed))}こ）</button>`;
    if (info.empty && !seed) b += '<button class="actb" data-a="shop">おみせで タネを かう</button>';
    { const nw = L.needWater(F).filter(i => rowList(r).includes(i)).length; if (nw) b += F.water > 0 ? `<button class="actb" data-a="rowwater" data-r="${r}">💧 まとめて 水やり（${Math.min(nw, F.water)}マス）</button>` : '<button class="actb" disabled>💧 じょうろが からっぽ</button>'; }
    setAct(b);
  }
  function rowHarvest(r){
    const res = L.harvestList(F, rowList(r)); if (!res.got.length) return;
    sfx.pick(); Farm.touch();
    res.got.forEach((g, n) => { const p = FarmView.plotXY(g.i); FarmView.fx({name:'i_' + g.crop, x:p.x + 8, y:p.y + 6, vy:-22, dur:.9, age:-n * .06}); });
    if (res.newCrops.length) { sfx.lvup(); setMsg(`<b>${res.got.length}こ</b> しゅうかく！<br>あたらしい タネが おみせに とうじょう：<b>${res.newCrops.map(id => L.CROPS[id].ja).join('・')}</b>`); setAct(''); }
    else { rowMenu(r); setMsg(`<b>${res.got.length}こ</b> まとめて しゅうかく したよ！<br><small>しゅっかの はこに いれると コインに なるよ</small>`); }
  }
  function rowTill(r){
    const res = L.tillList(F, rowList(r)); if (!res.done.length) return;
    FarmView.swing('hoe'); sfx.till(); Farm.touch(true);
    res.done.forEach(i => { const p = FarmView.plotXY(i); FarmView.sparkle(p.x + 8, p.y + 8, 2); });
    rowMenu(r); setMsg(`くわで <b>${res.done.length}マス</b> たがやしたよ`);
  }
  function rowPlant(r){
    const crop = F.lastSeed, res = L.plantList(F, rowList(r), crop); if (!res.done.length) return;
    sfx.plant(); Farm.touch(); chips();
    res.done.forEach(i => { const p = FarmView.plotXY(i); FarmView.sparkle(p.x + 8, p.y + 6, 2); });
    rowMenu(r); setMsg(`${L.CROPS[crop].ja}の タネを <b>${res.done.length}こ</b> まいたよ`);
  }

  /* ---------- ことばの カギ（f8）：しゅっか・おかいもの・どうぐ の まえに、えいご→いみ の3たく。
     せいかいするまで すすめない（まちがえた ボタンは きえる）。1回で せいかい なら コイン+5。
     問題は リオが ×だった単語・保留の単語が 中心。学習の記録（○×・ステータス）は かえない ---------- */
  function wordKey(label, then, inShop){
    const q = FarmTalk.keyQuiz(fishWords(), F.keyN || 0);
    if (!q) { then(null); return; }   /* まだ 単語が 3こ ないときは そのまま */
    S.wkey = {q, then, miss:0, wrong:{}, label, inShop:!!inShop};
    showKey(); speakEn(q.en);
  }
  function showKey(head){
    const k = S.wkey, q = k.q;
    const msg = `<b class="nx key">${head || '🔑 ことばの カギ'}</b> <span class="en kw">${esc(q.en)}</span> は どれ？<br><small>せいかいすると ${k.label}</small>`;
    const btns = q.options.map(o => `<button class="actb qz${k.wrong[o] ? ' off' : ''}" data-a="wkey" data-o="${esc(o)}"${k.wrong[o] ? ' disabled' : ''}>${esc(o)}</button>`).join('');
    if (k.inShop) { const b = $('#sbub'); if (b) { b.innerHTML = msg + `<div class="qzrow">${btns}</div>`; window.scrollTo(0, 0); } }
    else { setMsg(msg); setAct(btns); }
  }
  function keyAnswer(d){
    const k = S.wkey; if (!k) return;
    if (d.o !== k.q.answer) { k.miss++; k.wrong[d.o] = 1; sfx.ng(); showKey('おしい！ もういちど'); speakEn(k.q.en); return; }
    S.wkey = null;
    const r = L.keyDone(F, k.miss === 0); sfx.ok(); Farm.touch(true); coins(); setAct('');
    S.keyNote = `<br><small class="keyn">🔑 <span class="en">${esc(k.q.en)}</span>＝${esc(k.q.answer)}${r.coin ? `　1回で せいかい <b>+${r.coin}コイン</b>` : ''}</small>`;
    k.then({first:k.miss === 0, coin:r.coin});
  }

  /* ---------- f10：お話「ことばの木」。会話の場面・たのまれごと・ことばの木 ---------- */
  const storyHtml = t => String(t).replace(/\{([^}]*)\}/g, '<span class="en">$1</span>');
  function scene(lines, done, i){
    i = i || 0; S.scene = lines; S.sceneDone = done; S.nextScreen = 'scene';
    const who = lines[i][0], W = FarmStory.WHO[who] || FarmStory.WHO.narr;
    const face = who === 'pico' ? pico('n', 110) : W.sprite ? spr(W.sprite + '0', 6) : spr('wordtree' + FarmStory.treeStage(F), 2);
    render(`<div class="scn"><div class="scnpic">${face}</div>${W.name ? `<div class="scnname">${W.name}</div>` : ''}
<div class="scntext">${storyHtml(lines[i][1])}</div>
<button class="btn pink" data-a="scene" data-i="${i + 1}">${i + 1 < lines.length ? 'つぎへ ▶' : 'とじる'}</button><p class="small">${i + 1} / ${lines.length}</p></div>`, '#FFF7E6', {bgm:true});
    const m = lines[i][1].match(/\{([^}]+)\}/); if (m) speakEn(m[1]);
  }
  function sceneNext(i){
    if (S.scene && i < S.scene.length) return scene(S.scene, S.sceneDone, i);
    const fn = S.sceneDone; S.scene = null; S.sceneDone = null; if (fn) fn(); else home();
  }
  const fishBag = () => Object.keys(F.bag).filter(id => L.FISH[id] && F.bag[id] > 0).sort((a, b) => L.FISH[a].sell - L.FISH[b].sell);
  const storyX = () => ({fish:fishBag().reduce((n, id) => n + F.bag[id], 0), fishIds:fishBag().reduce((a, id) => a.concat(Array(F.bag[id]).fill(id)), []),
    friends:h => Object.keys(F.friends).filter(k => (F.friends[k].heart || 0) >= h).length});
  const storyProg = () => FarmStory.progress(F, knownAll(), storyX());
  const giverArea = id => id === 'fisher' ? 'beach' : 'village';
  function storyNew(id){ const c = FarmStory.cur(F), st = FarmStory.st(F); if (!c || c.giver !== id) return false; return st === 'ask' || (st === 'run' && storyProg().ok); }
  function storyTodo(){
    const c = FarmStory.cur(F), st = FarmStory.st(F); if (!c || st === 'new' || st === 'end') return null;
    const nm = FarmStory.WHO[c.giver].name, base = {area:giverArea(c.giver), npcId:c.giver};
    if (st === 'ask') return Object.assign(base, {text:`おはなし：${nm}に 会う`, todo:!isLocked(base.area)});
    const ok = storyProg().ok;
    return Object.assign(base, {text:ok ? `おはなし：${nm}に とどける` : `おはなし：${c.title}`, todo:ok});
  }
  function storyLines(c, p){
    const row = (label, o) => `${o.have >= o.need ? '✅' : '▫️'} ${label} <b>${o.have}／${o.need}</b>`;
    const a = [row('おぼえた たんご', p.words)].concat(p.items.map(i => row((L.defOf(i.id) || {ja:i.id === 'silver' ? 'ぎん' : i.id === 'stew' ? 'シチュー' : i.id}).ja, i)));
    if (p.fish) a.push(row('さかな', p.fish)); if (p.friends) a.push(row(`なかよし（♥${p.friends.heart}）`, p.friends));
    return a.join('<br>');
  }
  /* たのむ人に 話しかけた。お話が すすめば true */
  function storyTalk(id){
    const c = FarmStory.cur(F), st = FarmStory.st(F); if (!c || c.giver !== id || (st !== 'ask' && st !== 'run')) return false;
    const W = FarmStory.WHO[id], who = spr(W.sprite + '0', 3), head = `<b class="nx">おはなし ${F.story.ch + 1}しょう</b> ${c.title}<br>`;
    if (st === 'ask') { scene(c.intro, () => { FarmStory.accept(F, knownAll()); Farm.touch(); home(); storyTalk(id); }); return true; }
    const p = storyProg();
    setMsg(head + storyLines(c, p) + (p.ok ? '' : `<br><small>${c.hint}</small>`), who);
    setAct(p.ok ? `<button class="actb nxb" data-a="storygive">${W.name}に とどける</button>` : '');
    return true;
  }
  function storyGive(){
    const r = FarmStory.complete(F, knownAll(), storyX()); if (!r) return;
    Farm.touch(); sfx.lvup();
    scene(r.outro, () => {
      home(); coins();
      setMsg(`<b class="nx">おはなし「${r.title}」 おしまい！</b><br>ごほうび <b>+${r.reward.coins}コイン</b>${r.ended ? '<br>ことばの木に 花が さいたよ。はなのおかへ 見に いこう！' : '<br>ことばの木が そだったよ。つぎの おはなしが まって いるよ'}`);
    });
  }
  function treeTalk(h){
    const st = FarmStory.treeStage(F), c = FarmStory.cur(F), p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 4 + st * 2);
    const look = ['葉が ぜんぶ おちて、かれて いる…', '小さな めが 出て いるよ', 'わか葉が ひろがって きたよ', '葉が しげって、げんき いっぱい！', 'もも色の 花が まんかい！'][st];
    setMsg(`<span class="en">word tree</span>（ことばの木）だよ。${look}<br><small>リオが おぼえた たんご：<b>${knownAll()}こ</b>${c ? `　いまの おはなし：${F.story.ch + 1}しょう「${c.title}」` : '　おはなしは ぜんぶ おわったよ'}</small>`); speakEn('word tree');
  }
  /* むらの東の たてもの：やくば（お話の きろく）・ざっかや・かじや */
  function house2(h){
    if (h.id === 'hall') {
      const done = F.story.ch, c = FarmStory.cur(F);
      setMsg(`<b>やくば</b>（<span class="en">town hall</span>）<br>${FarmStory.CH.map((x, i) => `${i < done ? '✅' : i === done ? '▶' : '・'} ${i + 1}しょう ${i <= done ? x.title : '？？？'}`).join('<br>')}${c ? '' : '<br><b>ぜんぶ おわり！</b>'}`); speakEn('town hall');
      setAct(F.house < 2 ? `<button class="actb" data-a="house">いえを 大きく する <small>き${L.HOUSE2.wood}・いし${L.HOUSE2.stone}・${L.HOUSE2.coins}コイン</small></button>` : ''); return;
    }
    if (h.id === 'zakka') return F.unlock.zakka ? zakka() : setMsg('<b>ざっかや</b>（<span class="en">shop</span>）<br>まだ しまって いるよ。<small>おはなしが すすむと ひらくよ</small>');
    if (h.id === 'smith') return F.unlock.smith ? smithy() : setMsg('<b>かじや</b>（<span class="en">blacksmith</span>）<br>ろの 火が きえて いて、しまって いるよ。<small>おはなしが すすむと ひらくよ</small>');
  }
  /* 第2弾・第3弾で 中身が 入る */
  /* ---------- f11：ざっかや・プレゼント・なかよしイベント・おまつり ---------- */
  function zakka(note){
    setMsg(`<b>リリさん</b> <small>ざっかや</small><br>${note || '<span class="en">Welcome!</span> プレゼントは いかが？'}<br><small>プレゼントは だれに あげても よろこばれるよ（♥+2）</small>`, spr('npc_zakka0', 3));
    setAct(L.ZAKKA.map(z => `<button class="actb" data-a="zbuy" data-k="${z.id}">${spr('i_' + z.id, 2)} ${L.defOf(z.id).ja} ${z.cost}コイン <small>（もってる ${L.count(F.bag, z.id)}）</small></button>`).join(''));
  }
  function zakkaBuy(id){
    const r = L.buyZakka(F, id);
    if (!r.ok) { sfx.no(); return zakka(`コインが あと <b>${r.need}</b> たりないよ`); }
    sfx.coin(); Farm.touch(); coins(); speakEn(L.defOf(id).en); zakka(`<span class="en">Thank you!</span> ${L.defOf(id).ja}（<span class="en">${L.defOf(id).en}</span>）を かったよ`);
  }
  /* 話した あとに「プレゼントを あげる」ボタンを足す（クイズや ほかの ボタンが 出ている ときは 足さない） */
  function giftOffer(id){
    if (!L.LIKES[id] || F.gift[id] === fday() || S.quiz && id === 'kid') return;
    if (!Object.keys(F.bag).some(k => F.bag[k] > 0 && L.defOf(k))) return;
    const a = $('#fact'); if (a) a.insertAdjacentHTML('beforeend', `<button class="actb" data-a="gift" data-id="${id}">🎁 プレゼントを あげる</button>`);
  }
  function giftList(id){
    const P = FarmTalk.PEOPLE[id], likes = L.LIKES[id] || [];
    const items = Object.keys(F.bag).filter(k => F.bag[k] > 0 && L.defOf(k)).sort((a, b) => (likes.includes(b) || b === 'present') - (likes.includes(a) || a === 'present') || L.defOf(a).sell - L.defOf(b).sell).slice(0, 6);
    setMsg(`<b>${P.name}</b>に なにを あげる？<br><small>すきな 物だと ♥が 2つ ふえるよ。あげた 物は なくなるよ</small>`, spr(P.sprite + '0', 3));
    setAct(items.map(k => `<button class="actb" data-a="giftgive" data-id="${id}" data-item="${k}">${spr(itemIcon(k), 2)} ${L.defOf(k).ja} ×${F.bag[k]}</button>`).join(''));
  }
  function giftGive(id, item){
    const P = FarmTalk.PEOPLE[id], df = L.defOf(item), r = L.giveGift(F, id, item, fday());
    if (!r.ok) { sfx.no(); setAct(''); return; }
    Farm.touch(); sfx.heart(); FarmView.fx({name:'heart_s', x:FarmView.peek().rio.x + 12, y:FarmView.peek().rio.y - 30, vy:-14, dur:1});
    setMsg(`<b>${P.name}</b> <span class="hearts">♥${r.heart}</span><br>${r.like ? `わあ、${df.ja}！ <span class="en">I love it!</span> だいすき！` : `${df.ja}だね。<span class="en">Thank you!</span> ありがとう`}<br><small>${df.ja}（<span class="en">${df.en}</span>）を あげたよ。♥+${r.up}</small>`, spr(P.sprite + '0', 3));
    setAct(''); speakEn(r.like ? 'I love it!' : 'Thank you!');
  }
  function heartEvent(id){
    if (!L.heartEventReady(F, id) || !FarmStory.HEART[id]) return false;
    scene(FarmStory.HEART[id], () => { const r = L.heartEventDone(F, id); Farm.touch(); sfx.lvup(); home(); coins(); setMsg(`<b class="nx">なかよしイベント</b> ${FarmTalk.PEOPLE[id].name}と もっと なかよく なったよ！<br>ごほうび <b>+${r ? r.coin : 0}コイン</b>`); });
    return true;
  }
  function festivalTalk(id){
    if (id !== 'mayor' || !L.festivalOpen(F)) return false;
    const s = L.seasonLabel(F);
    if (fishWords().length < 3) return false;
    setMsg(`<b>モモばあさん</b><br>きょうは <b>${s.season}の おまつり</b>（<span class="en">${s.en} festival</span>）じゃ！<br>「ことば大会」に 出て みないかい？ <small>えいごの クイズ ${L.MASTER_N}もん</small>`, spr('npc_mayor0', 3));
    setAct('<button class="actb nxb" data-a="festival">ことば大会に 出る！</button>'); speakEn(s.en + ' festival');
    return true;
  }
  function festivalEnd(ok){
    const r = L.festivalDone(F, ok); if (!r) return;
    Farm.touch(); coins(); if (r.perfect) { sfx.lvup(); FarmView.sparkle(FarmView.peek().rio.x, FarmView.peek().rio.y - 20, 10); } else sfx.good();
    S.keyNote = null;
    setMsg(`<b>${r.season.ja}の おまつり</b><br>${L.MASTER_N}もん中 <b>${r.ok}もん</b> 1回で せいかい！ ${r.perfect ? `<b>ゆうしょう！ トロフィーを もらったよ</b>（${F.fest.cup}こ）` : 'つぎの きせつも 出て みよう'}<br><small>ごほうび +${r.coin}コイン</small>`, spr('npc_mayor0', 3));
    setAct('');
  }
  /* ことばの カギを 5もん つづける（とうだい・おまつり） */
  function quizRun(i, ok, done){
    if (i >= L.MASTER_N) return done(ok);
    wordKey(`つぎへ（${i + 1}／${L.MASTER_N}もんめ）`, r => { if (!r) return; quizRun(i + 1, ok + (r.first ? 1 : 0), done); });
  }
  /* ---------- f12：かじや（どうぐの レベル）・キッチン・いえを 大きく ---------- */
  function smithy(note){
    setMsg(`<b>ガンさん</b> <small>かじや</small><br>${note || 'どの どうぐを 強く する？'}<br><small>こうせきは やまの どうくつで。もってる：どう ${L.count(F.bag, 'copper')}・ぎん ${L.count(F.bag, 'silver')}・きん ${L.count(F.bag, 'gold')}</small>`, spr('npc_smith0', 3));
    setAct(Object.keys(L.TOOLS).map(t => {
      const T = L.TOOLS[t], lv = L.toolLv(F, t), st = L.toolNext(F, t);
      return st ? `<button class="actb" data-a="tool" data-t="${t}">${T.ja} Lv${lv}→${lv + 1} <small>${L.defOf(st.ore).ja}${st.n}こ＋${st.coins}コイン</small></button>` : `<button class="actb" disabled>${T.ja} Lv${lv}（さいこう）</button>`;
    }).join(''));
  }
  function toolUp(t){
    const T = L.TOOLS[t], r = L.upgradeTool(F, t);
    if (!r.ok) { sfx.no(); return smithy(r.why === 'ore' ? `${L.defOf(r.ore).ja}が あと <b>${r.need}こ</b> いるぞ` : r.why === 'coins' ? `コインが あと <b>${r.need}</b> たりないな` : r.why === 'story' ? 'きんの どうぐは、おはなしが もう少し すすんでからだ' : 'それは もう さいこうの できだ'); }
    Farm.touch(); coins(); sfx.lvup(); speakEn(T.en);
    smithy(`カン、カン、カン… できたぞ！ <b>${T.ja}</b>（<span class="en">${T.en}</span>）が <b>Lv${r.lv}</b>に なった。<small>${T.tip}</small>`);
  }
  function kitchen(note){
    const row = id => { const R = L.RECIPES[id], ok = L.canCook(F, id); return `<button class="actb${ok ? '' : ' off'}" data-a="cook" data-k="${id}">${spr('i_' + id, 2)} ${L.defOf(id).ja} <small>${Object.keys(R).map(k => `${L.defOf(k).ja}${R[k]}`).join('・')}</small></button>`; };
    setMsg(`${note || '<span class="en">kitchen</span>（キッチン）だよ。なにを つくる？'}<br><small>りょうりは 高く うれるし、プレゼントに すると みんな よろこぶよ</small>`);
    setAct(Object.keys(L.RECIPES).map(row).join(''));
  }
  function cookDo(id){
    const r = L.cook(F, id), df = L.defOf(id);
    if (!r.ok) { sfx.no(); const R = L.RECIPES[id]; return kitchen(`ざいりょうが たりないよ。<b>${df.ja}</b>には ${Object.keys(R).map(k => `${L.defOf(k).ja}${R[k]}こ`).join('・')}が いるよ`); }
    Farm.touch(); sfx.good(); speakEn(df.en); kitchen(`ジュー… <b>${df.ja}</b>（<span class="en">${df.en}</span>）が できた！ <small>もちものに 入れたよ</small>`);
  }
  function houseUp(){
    const r = L.upgradeHouse(F), H = L.HOUSE2;
    if (!r.ok) { sfx.no(); setMsg(`<b>モモばあさん</b><br>いえを 大きく するには、き ${H.wood}こ・いし ${H.stone}こ・${H.coins}コインが いるよ。<br><small>もってる：き ${L.count(F.bag, 'wood')}・いし ${L.count(F.bag, 'stone')}・コイン ${F.coins}</small>`, spr('npc_mayor0', 3)); setAct(''); return; }
    Farm.touch(); coins(); sfx.lvup(); setAct('');
    setMsg('<b>モモばあさん</b><br>だいくさんに たのんで おいたよ。リオの いえに <b>キッチン</b>（<span class="en">kitchen</span>）が できた！<br><small>いえの 中で りょうりが できるよ</small>', spr('npc_mayor0', 3)); speakEn('kitchen');
  }

  /* ---------- f9：ことばの とびら と、とうだいの クイズ ---------- */
  function gateMsg(area){
    const need = L.GATES[area], n = known(); sfx.no();
    setMsg(`<b class="nx key">🔑 ことばの とびら</b> ${PLACES[area].ja}は、おぼえた たんごが <b>${need}こ</b>で ひらくよ。<br>いま <b>${n}こ</b>（あと <b>${Math.max(0, need - n)}こ</b>）。<small>えいたんごで ○に すると ふえるよ</small>`);
    setAct('');
  }
  const KEEPER_WHO = () => spr('npc_keep0', 3);
  function masterTalk(){
    const head = '<b>トトじいさん</b> <small>とうだいもり</small><br>';
    if (fishWords().length < 3) { setMsg(head + 'えいたんごを もっと れんしゅう したら、クイズを だそう', KEEPER_WHO()); return; }
    if (F.master.key === fday()) { setMsg(head + `きょうの クイズは おわりじゃ。<br>つぎの えいたんごの あとで また おいで。<small>ほし ${F.stars}こ</small>`, KEEPER_WHO()); return; }
    setMsg(head + `えいごの クイズ <b>${L.MASTER_N}もん</b>に ちょうせん するかい？<br><small>ぜんぶ 1回で せいかい すると、ほしを 1こ あげよう</small>`, KEEPER_WHO());
    setAct('<button class="actb" data-a="master">ちょうせん する！</button>');
  }
  function masterRun(i, ok){
    if (i >= L.MASTER_N) {
      const r = L.masterDone(F, fday(), ok); if (!r) return;
      Farm.touch(); coins(); if (r.perfect) { sfx.lvup(); FarmView.sparkle(40, 96, 8); } else sfx.good();
      S.keyNote = null;
      setMsg(`<b>トトじいさん</b><br>${L.MASTER_N}もん中 <b>${r.ok}もん</b> 1回で せいかい！ ${r.perfect ? `<b>ぜんぶ せいかい！ ほしを 1こ どうぞ</b>（ほし ${F.stars}こ）` : 'また ちょうせん しておくれ'}<br><small>ごほうび +${r.coin}コイン</small>`, KEEPER_WHO());
      setAct(''); return;
    }
    wordKey(`つぎへ（${i + 1}／${L.MASTER_N}もんめ）`, r => { if (!r) return; masterRun(i + 1, ok + (r.first ? 1 : 0)); });
  }

  /* ---------- つり（英単語クイズ）：エサ1こで1回。せいかいすると つれる ---------- */
  function fishWords(){
    const ws = wsOf(S.level);
    return (lvlOf(S.level).words || []).filter(w => ws[w.en]).map(w => ({en:w.en, main:w.main, st:ws[w.en].st}));
  }
  function cast(sea){
    if (S.fishing) return;
    const t = today();
    if (F.bait < 1) { sfx.no(); setMsg(F.grown === fday() ? 'エサは つかいきったよ。<br>つぎの えいたんごが おわると また もらえるよ' : `エサが ないよ。<br>きょうの えいたんごが おわると ${L.BAIT_PER_DAY}こ もらえるよ`); setAct(''); return; }
    F.casts = (F.casts || 0) + 1;
    const q = FarmTalk.fishQuiz(fishWords(), t, F.casts);
    if (!q) { setMsg('えいたんごを もっと れんしゅう すると、つりが できるよ'); setAct(''); return; }
    L.useBait(F); Farm.touch(true); chips();
    S.fishing = {q, sea:!!sea}; FarmView.fishing('wait'); sfx.plant(); setAct('');
    setMsg('ウキを なげたよ。<br>…… かかるまで まってね');
    const tk = S.tok, me = S.fishing;
    setTimeout(() => {
      if (tk !== S.tok || S.fishing !== me) return;
      FarmView.fishing('bite'); sfx.beep();
      setMsg(`かかった！ 「<b>${esc(q.ja)}</b>」は えいごで どれ？`);
      setAct(q.options.map(o => `<button class="actb qz" data-a="fishans" data-o="${esc(o)}">${esc(o)}</button>`).join(''));
    }, 1100 + Math.random() * 1300);
  }
  function fishAnswer(d){
    const st = S.fishing; if (!st) return;
    const q = st.q; S.fishing = null; FarmView.fishing(null);
    const again = F.bait > 0 ? `<button class="actb" data-a="cast"${st.sea ? ' data-sea="1"' : ''}>もういちど なげる（エサ のこり ${F.bait}）</button>` : '';
    if (d.o === q.answer) {
      const r = L.catchFish(F, st.sea), fs = L.FISH[r.id]; sfx.ok(); Farm.touch();
      FarmView.fx({name:'i_' + r.id, x:72, y:st.sea ? 128 : 92, vy:-20, dur:1.1}); FarmView.sparkle(72, st.sea ? 132 : 96, 4);
      setMsg(`つれた！ <b>${fs.ja}</b>（<span class="en">${fs.en}</span>）${r.first ? ' <b>はじめての さかな！</b>' : ''}<br>「${esc(q.ja)}」は <span class="en">${esc(q.answer)}</span>`);
    } else {
      sfx.ng(); Farm.touch();
      setMsg(`にげられちゃった…<br>「${esc(q.ja)}」は <span class="en">${esc(q.answer)}</span> だよ`);
    }
    setAct(again); speakEn(q.answer);
  }
  function fishdex(){
    S.nextScreen = 'fishdex';
    const rows = L.FISH_IDS.map(id => {
      const fs = L.FISH[id], n = L.count(F.fishDex, id);
      return n ? `<div class="srow">${spr('i_' + id, 3)}<div class="sinfo"><b>${fs.ja}</b><button class="enb" data-a="sayen" data-t="${fs.en}">🔊 ${fs.en}</button><small>1ぴき ${fs.sell}コイン</small></div><div class="sbuy"><b class="cnt">${n}ひき</b></div></div>`
        : `<div class="srow lock">${spr('i_' + id, 3, 'dim')}<div class="sinfo"><b>？？？</b><small>まだ つれていないよ</small></div></div>`;
    }).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← もどる</button><span class="fgap"></span><span class="pill fday">${spr('i_bait', 2)} エサ ${F.bait}</span></div>
<p class="big-t" style="margin:10px 0 4px;">さかな ずかん</p>
<p class="small">つった さかな ぜんぶで <b>${F.fishN}ひき</b>・${L.FISH_IDS.filter(id => L.count(F.fishDex, id)).length} / ${L.FISH_IDS.length} しゅるい</p>
${rows}
<p class="note">エサは、きょうの えいたんごが おわると ${L.BAIT_PER_DAY}こ もらえるよ（${L.BAIT_MAX}こまで ためられる）。つりの クイズに せいかいすると つれるよ。たくさん つると、めずらしい さかなが でるよ。</p>
<button class="btn mintb" data-a="home">もどる</button>`, '#E6F1FB', {bgm:true});
  }

  /* ---------- 町の人と話す（日によって内容がちがう） ---------- */
  /* ---------- f15：町の 人の ヒント（今の ようすに 合う ひとこと。そのあと「はなしを きく」で いつもの 話） ---------- */
  function hintCtx(){
    const {p, empty} = planInfo(), sp = storyProg();
    return {dayKey:fday(), known:knownAll(), studyDone:!!p.finished, studyNone:empty && !p.finished, canFish:fishWords().length >= 3, open:openAreas(),
      story:sp ? {items:sp.items, wordsLeft:sp.words.need - sp.words.have} : null};
  }
  function npcHint(h){
    const P = FarmTalk.PEOPLE[h.id]; if (!P) return false;
    const hint = L.hintFor(F, h.id, hintCtx()); if (!hint) return false;
    L.markHint(F, h.id, hint.key, fday()); Farm.touch(true); S.npcH = h; sfx.good();
    setMsg(`<b>${P.name}</b> <small>${P.job}</small><br><b class="nx hint">💡 ヒント</b> ${FarmTalk.html(hint.text)}`, spr(P.sprite + '0', 3));
    if (hint.en) speakEn(hint.en);
    setAct(`<button class="actb" data-a="npcmore">▶ はなしを きく</button>`);
    return true;
  }
  /* たびびとの ソラさんは、あたらしい はなしが ない日は ひらいた フィールドに 出かける（牧場の日で かわる） */
  function travArea(){
    if (FarmTalk.isTurn('trav', today()) || L.heartEventReady(F, 'trav')) return 'village';
    const o = ['orchard', 'deepwood', 'westtown', 'lake', 'ranch', 'flower', 'river'].filter(a => !isLocked(a)); if (!o.length) return 'village';
    const i = F.day % (o.length + 1); return i < o.length ? o[i] : 'village';
  }
  function npcTalk(h){
    const id = h.id, P = FarmTalk.PEOPLE[id]; if (!P) return;
    const t = today(), turn = FarmTalk.isTurn(id, t), who = spr(P.sprite + '0', 3);
    const r = turn ? L.talkTo(F, id, t) : {first:false, up:false, heart:(F.friends[id] || {heart:0}).heart};
    const later = turn ? '' : '<br><small>あたらしい はなしは、また あした</small>';
    if (r.first) { Farm.touch(); if (r.up) { sfx.heart(); const p = FarmView.at(h); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); } }
    const head = `<b>${P.name}</b> <small>${P.job}</small> <span class="hearts">♥${r.heart}</span><br>`;
    if (id === 'kid') {
      const ws = wsOf(S.level), q = FarmTalk.quiz((lvlOf(S.level).words || []).filter(w => ws[w.en]).map(w => ({en:w.en, main:w.main})), t);
      if (!q) { setMsg(head + 'えいたんごを もっと れんしゅう したら、クイズを だすね！', who); return; }
      S.quiz = q; S.quizWho = who;
      setMsg(head + `クイズ！ 「<b>${esc(q.ja)}</b>」は えいごで どれ？` + later, who);
      setAct(q.options.map(o => `<button class="actb qz" data-a="quiz" data-o="${esc(o)}">${esc(o)}</button>`).join(''));
      return;
    }
    if (P.lines) {   /* f10：あたらしい村の人の ひとこと（日がわり） */
      const r2 = L.talkTo(F, id, t), ln = P.lines[FarmTalk.dayNum(t) % P.lines.length];
      if (r2.first) { Farm.touch(); if (r2.up) { sfx.heart(); const p = FarmView.at(h); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); } }
      setMsg(`<b>${P.name}</b> <small>${P.job}</small> <span class="hearts">♥${r2.heart}</span><br>` + FarmTalk.html(ln[0]), who); speakEn(ln[1]); return;
    }
    const tk = FarmTalk.pick(id, t);
    setMsg(head + FarmTalk.html(tk.text) + later, who);
    if (L.markHeard(F, id, tk.index)) Farm.touch(true);
    setAct(`<button class="actb" data-a="sayen" data-t="${esc(tk.say)}">🔊 もういちど きく</button>`);
    speakEn(tk.say);
  }
  function quizAnswer(d){
    const q = S.quiz; if (!q) return;
    const P = FarmTalk.PEOPLE.kid, ok = d.o === q.answer;
    if (ok) sfx.ok(); else sfx.ng();
    setMsg(`<b>${P.name}</b><br>${ok ? 'せいかい！ すごい！' : 'おしい！'} 「${esc(q.ja)}」は <span class="en">${esc(q.answer)}</span> だよ。<br><small>クイズは 日によって かわるよ</small>`, S.quizWho);
    setAct(''); S.quiz = null; speakEn(q.answer);
  }
  /* ---------- むら・まきば・家の中の物 ---------- */
  function thing(h){
    const en = (w, ja) => `<span class="en">${w}</span>（${ja}）`;
    const say = (html, word) => { setMsg(html); if (word) speakEn(word); };
    const id = h.id;
    const WILD = {   /* f14：あたらしい フィールドの もの（えいご・にほんご・ひとこと） */
      pond:['pond', 'いけ', 'はすの 葉が ういているね'], obench:['bench', 'ベンチ', 'りんごの 木を 見ながら ひとやすみ'],
      owl:['owl', 'ふくろう', 'ホー、ホー。「もりの ことばは wood（き）、leaf（は）、root（ね）だよ」'], bigtree:['big tree', '大きな 木', 'もりで いちばん 大きいよ。なん年 ここに いるのかな'],
      spring:['spring', 'いずみ', 'つめたくて きれいな 水が わいているよ'], swing:['swing', 'ぶらんこ', 'ゆーら、ゆーら。たのしいね！'], slide:['slide', 'すべりだい', 'シューッ！ もう 1回！'],
      mailbox:['mailbox', 'ゆうびんうけ', 'だれかに てがみが きているよ'], windmill:['windmill', 'ふうしゃ', '風で くるくる まわるよ'], wwell:['well', 'いど', 'むらの 人が 水を くむ ところ'],
      whouse:['house', 'いえ', 'むらの 人の いえだよ。「Hello!」'],
      /* f16 */
      pier:['pier', 'さんばし', 'ここから 水を タップすると、つりが できるよ'], boat:['boat', 'ボート', 'ゆら ゆら ゆれているね。だれの ボートかな'], lbench:['bench', 'ベンチ', 'みずうみを 見ながら ひとやすみ'],
      cow:['cow', 'うし', 'モー。のんびり 草を 食べているよ'], sheep:['sheep', 'ひつじ', 'メェー。ふわふわだね'], hay:['hay', 'ほし草', 'うしや ひつじの ごはんだよ'],
      fbench:['bench', 'ベンチ', '花の いい におい！'], fbed:['flower bed', '花だん', 'いろんな 色の 花が さいているね。red, yellow, pink, purple…'], bucket:['bucket', 'バケツ', 'つった さかなを 入れる バケツだよ']
    };
    if (id === 'bridge') { const g = L.nextGate(knownAll()), p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 3); say(`${en('bridge', 'はし')}だよ。<br>はしの むこうは、いま つくっているよ。${g && g.soon ? `<br><small>つぎは「${g.ja}」（おぼえた たんご ${g.need}こ）</small>` : ''}`, 'bridge'); return; }
    if (WILD[id]) { const w = WILD[id], p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 3); if (id === 'swing' || id === 'slide') sfx.good(); say(`${en(w[0], w[1])}だよ。<br>${w[2]}`, w[0]); }
    else if (id === 'fountain') { const p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 5); sfx.good(); say(`${en('fountain', 'ふんすい')}だよ。<br>みずが きらきら！`, 'fountain'); }
    else if (id === 'lake') say(`${en('lake', 'みずうみ')}だよ。<br>あひるを タップして みよう`, 'lake');
    else if (id === 'window') say(`${en('window', 'まど')}の そとは、いい てんき！`, 'window');
    else if (id === 'table') say(`${en('table', 'テーブル')}に ${en('flower', '花')}を かざったよ`, 'table');
    else if (id === 'petbed') say(F.pet ? `${esc(F.pet.name)}の ${en('bed', 'ベッド')}だよ` : `${en('bed', 'ベッド')}だよ`, 'bed');
    else if (id === 'backpack') bag();
    else if (id === 'fishsign') fishdex();
    else if (id === 'wordtree') treeTalk(h);
    else if (id === 'kitchen') kitchen();
    else if (id === 'stump') say(`${en('stump', 'きりかぶ')}だよ。<br>もり（<span class="en">forest</span>）には きのこ（<span class="en">mushroom</span>）や どんぐり（<span class="en">acorn</span>）が おちているよ`, 'stump');
    else if (id === 'lighthouse') { const p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 5); say(`${en('lighthouse', 'とうだい')}だよ。<br>よる、ふねに ひかりで みちを おしえるんだ`, 'lighthouse'); }
    else if (id === 'well') { const p = FarmView.at(h); FarmView.fx({name:'drop', x:p.x, y:p.y, vy:-10, dur:.7}); sfx.good(); say(`${en('well', 'いど')}だよ。<br>つめたい みずが でるよ`, 'well'); }
    else if (id === 'waterfall') { const p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 5); say(`${en('waterfall', 'たき')}だよ。<br>ザーッと ながれているね`, 'waterfall'); }
    else if (id === 'bookshelf') { setMsg(`${en('bookshelf', 'ほんだな')}だよ。<br>どれを みる？`); setAct(`<button class="actb" data-a="flowers">たんご ずかん</button><button class="actb" data-a="books">えほん（${F.books}さつ）</button><button class="actb" data-a="notebook">まめちしき ノート</button>`); }
    else if (id === 'nest') {
      const n = L.nestCount(F);
      if (!n) { setMsg(F.grown === fday() ? 'たまごは もう ひろったよ。<br>つぎの えいたんごが おわると また うむよ' : 'たまごは、きょうの えいたんごが おわると うまれるよ'); return; }
      const got = L.collectEggs(F), p = FarmView.at(h); sfx.pick(); Farm.touch();
      for (let i = 0; i < n; i++) FarmView.fx({name:i < got.bigegg ? 'i_bigegg' : 'i_egg', x:p.x + i * 10 - 10, y:p.y + 8, vy:-18, dur:.9, age:-i * .1});
      setMsg(`たまごを <b>${n}こ</b> ひろったよ！${got.bigegg ? '<br>なかよしだから おおきい たまごだよ' : ''}<br><small>しゅっかの はこに いれると コインに なるよ</small>`);
    }
    else if (id === 'chickboard') {
      if (F.hens.length >= L.MAX_HENS) { setMsg(`とりごやは いっぱいだよ（${L.MAX_HENS}わ）`); return; }
      setMsg(`ひよこ（<span class="en">chick</span>）を むかえる？<br><small>${L.CHICK_DAYS}日で おとなに なって、たまごを うむよ</small>`);
      setAct(`<button class="actb" data-a="buychick">${spr('coin_s', 2)} ${L.CHICK_COST} で むかえる</button>`);
    }
    else if (id === 'stall') {
      const n = L.stallCount(F);
      if (!n) { setMsg(F.barn.length ? 'いまは からっぽ。<br>きょうの えいたんごが おわると、ミルクが でるよ' : 'ミルクの かんと けの かごだよ。<br>どうぶつを むかえると つかえるよ'); return; }
      const got = L.collectStall(F), p = FarmView.at(h); sfx.pick(); Farm.touch();
      for (let i = 0; i < Math.min(6, n); i++) FarmView.fx({name:i < got.milk ? 'i_milk' : 'i_wool', x:40 + i * 14, y:p.y + 6, vy:-18, dur:.9, age:-i * .1});
      setMsg(`${got.milk ? `ミルク（<span class="en">milk</span>）<b>${got.milk}こ</b> ` : ''}${got.wool ? `ひつじの け（<span class="en">wool</span>）<b>${got.wool}こ</b> ` : ''}を もらったよ！<br><small>しゅっかの はこに いれると コインに なるよ</small>`);
    }
    else if (id === 'barnboard') {
      if (F.barn.length >= L.MAX_BARN) { setMsg(`なやは いっぱいだよ（${L.MAX_BARN}とう）`); return; }
      const c = L.ANIMALS.cow, sh = L.ANIMALS.sheep;
      setMsg(`どの どうぶつを むかえる？<br><small>うし（<span class="en">cow</span>）は まいにち ミルク。ひつじ（<span class="en">sheep</span>）は 3日ごとに け</small>`);
      setAct(`<button class="actb" data-a="buyanimal" data-k="cow">${spr('cow0', 1)} うし ${spr('coin_s', 2)} ${c.cost}</button><button class="actb" data-a="buyanimal" data-k="sheep">${spr('sheep0', 1)} ひつじ ${spr('coin_s', 2)} ${sh.cost}</button>`);
    }
    else if (id === 'prices') prices();
    else if (id === 'ledger') ledger();
    else if (id === 'baker') bakerTalk(h);
    else if (id === 'breadshelf') {
      say(`${en('bread', 'パン')}だよ。どうぶつに あげると、ハートが 1つ ふえるよ。<br><small>いま もっている パン：${F.bread}こ</small>`, 'bread');
      setAct(`<button class="actb" data-a="buybread">${spr('i_bread', 2)} パンを かう ${spr('coin_s', 2)} ${L.BREAD_COST}</button>`);
    }
    else if (id === 'bookman') bookTalk();
    else if (id === 'books') books();
    else if (id === 'notebook') notebook();
    else if (id === 'calendar') {
      say(`${en('calendar', 'カレンダー')}だよ。<br>ぼくじょうは <b>${F.day}日</b> つづいているよ。スタンプは <b>${S.stamps}こ</b>`, 'calendar');
      setAct(stampCard(S.stamps, false));
    } else if (id === 'bed') {
      const p = planFor(S.level), res = Object.keys(p.first).map(k => p.first[k]), o = res.filter(x => x === 'o').length, c = flowerCounts();
      say(canSleep() ? `${en('bed', 'ベッド')}だよ。<br>きょうは <b>${res.length}まい</b> やって、○が <b>${o}こ</b>。<br>ねると、きょうの ことが にっきに のこるよ`
        : isNight() ? `${en('bed', 'ベッド')}。きょうは もう ねたよ。<br>つぎの えいたんごで 朝に なるよ`
        : res.length ? `${en('bed', 'ベッド')}で ひとやすみ。<br>きょうは <b>${res.length}まい</b> やって、○が <b>${o}こ</b>。<br>おぼえた たんごは ぜんぶで <b>${c.grad}こ</b>だよ`
        : `${en('bed', 'ベッド')}だよ。<br>きょうの えいたんごが おわったら、ここで ねよう`, 'bed');
      setAct(`${canSleep() ? '<button class="actb" data-a="sleep">🛏 ねる（にっきを つける）</button>' : ''}<button class="actb" data-a="diary">📖 にっきを 見る</button>`);
    }
  }

  /* ---------- パンや：きょうの おねがい ---------- */
  function bakerTalk(){
    const t = today(), who = spr('npc_bake0', 3), o = L.orderFor(F, t, FarmTalk.dayNum(t));
    Farm.touch(true);
    if (!o) { setMsg('<b>ミミさん</b><br>いまは おねがいは ないの。また きてね', who); return; }
    const od = L.ORDERS[o.k], def = L.defOf(o.id), have = L.count(F.bag, o.id);
    if (o.done) { setMsg(`<b>ミミさん</b><br><span class="en">Thank you!</span> きょうの おねがいは もう とどけて もらったわ。<br><small>また あした きてね</small>`, who); speakEn('Thank you!'); return; }
    setMsg(`<b>ミミさん</b> <small>きょうの おねがい</small><br><span class="en">${od.en}</span><br>${od.ja}<br><small>おれい：コイン ${L.orderReward(o)} と パン 1こ ／ もっている ${def.ja}：${have}こ</small>`, who);
    setAct(have >= o.n ? `<button class="actb" data-a="deliver">${spr(itemIcon(o.id), 2)} とどける</button>` : `<button class="actb" data-a="sayen" data-t="${esc(od.en)}">🔊 もういちど きく</button>`);
    speakEn(od.en);
  }
  /* ---------- ほんや：えほん ---------- */
  function bookTalk(){
    const who = spr('npc_book0', 3), next = FarmTalk.BOOKS[F.books];
    if (!next) { setMsg(`<b>モリじいさん</b><br>えほんは ぜんぶ かって くれたんじゃな。ありがとう。<br><small>ほんだなで なんどでも よめるよ</small>`, who); setAct('<button class="actb" data-a="books">えほんを よむ</button>'); return; }
    setMsg(`<b>モリじいさん</b><br>つぎの えほんは <span class="en">${esc(next.title)}</span>（${esc(next.ja)}）じゃ。<br><small>${F.books + 1}さつめ ／ ぜんぶで ${FarmTalk.BOOKS.length}さつ</small>`, who);
    setAct(`<button class="actb" data-a="buybook">${spr('i_book', 2)} かう ${spr('coin_s', 2)} ${L.BOOK_COST}</button>${F.books ? '<button class="actb" data-a="books">もっている えほんを よむ</button>' : ''}`);
  }
  function books(){
    S.nextScreen = 'books';
    const list = FarmTalk.BOOKS.map((b, i) => i < F.books
      ? `<div class="srow">${spr('i_book', 3)}<div class="sinfo"><b class="en">${esc(b.title)}</b><small>${esc(b.ja)}</small></div><div class="sbuy"><button class="buyb" data-a="readbook" data-i="${i}">よむ</button></div></div>`
      : `<div class="srow lock">${spr('i_book', 3, 'dim')}<div class="sinfo"><b>？？？</b><small>${i === F.books ? 'ほんやで かえるよ' : 'まだ かえないよ'}</small></div></div>`).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← もどる</button><span class="fgap"></span><span class="pill fday">${F.books} / ${FarmTalk.BOOKS.length} さつ</span></div>
<p class="big-t" style="margin:10px 0 4px;">${NAME}の えほん</p>
${list}
<p class="note">えほんは むらの ほんやで 1さつずつ かえるよ。よみあげを きいて、まねして よんで みよう。</p>
<button class="btn mintb" data-a="home">もどる</button>`, '#EEEDFE', {bgm:true});
  }
  function readBook(i){
    const b = FarmTalk.BOOKS[i]; if (!b || i >= F.books) return;
    S.nextScreen = 'book'; S.bookI = i;
    const lines = b.lines.map((l, n) => `<div class="bline"><button class="bsay" data-a="sayen" data-t="${esc(l[0])}">🔊</button><div><p class="ben">${esc(l[0])}</p>${S.bookJa ? `<p class="bja">${esc(l[1])}</p>` : ''}</div></div>`).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="books">← えほんの たな</button></div>
<div class="panel bookp"><p class="btitle en">${esc(b.title)}</p><p class="small">${esc(b.ja)}</p>${lines}</div>
<button class="btn pink" data-a="readall">🔊 ぜんぶ よんで もらう</button>
<button class="btn mintb" data-a="bookja">${S.bookJa ? 'にほんごを かくす' : 'にほんごを みる'}</button>
<div class="row2"><button class="sbtn" data-a="readbook" data-i="${Math.max(0, i - 1)}" ${i === 0 ? 'disabled' : ''}>← まえの えほん</button><button class="sbtn" data-a="readbook" data-i="${i + 1}" ${i + 1 >= F.books ? 'disabled' : ''}>つぎの えほん →</button></div>`, '#EEEDFE');
  }
  function notebook(){
    S.nextScreen = 'notebook';
    let n = 0;
    const secs = ['book', 'bake', 'trav'].map(id => {
      const heard = (Array.isArray(F.heard[id]) ? F.heard[id] : []).filter(k => FarmTalk.TALK[id][k]); n += heard.length;
      const P = FarmTalk.PEOPLE[id];
      return `<p class="lbl2">${P.name}（${P.job}）から きいた はなし ${heard.length} / ${FarmTalk.TALK[id].length}</p>` + (heard.length
        ? heard.map(k => { const x = FarmTalk.TALK[id][k]; return `<div class="srow"><div class="sinfo"><span class="ntext">${FarmTalk.html(x[0])}</span></div><div class="sbuy"><button class="bsay" data-a="sayen" data-t="${esc(x[1])}">🔊</button></div></div>`; }).join('')
        : '<p class="small">まだ ないよ。むらで はなしかけて みよう</p>');
    }).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← もどる</button><span class="fgap"></span><span class="pill fday">${n} / 120</span></div>
<p class="big-t" style="margin:10px 0 4px;">まめちしき ノート</p>
${secs}
<button class="btn mintb" data-a="home">もどる</button>`, '#FFF1CF', {bgm:true});
  }
  /* ---------- しゅっかごや：ねだん・きろく ---------- */
  function knownItems(){
    return L.CROP_IDS.filter(id => L.isUnlocked(F, id)).concat(['egg', 'bigegg', 'stone', 'wood'], F.barn.length ? ['milk', 'wool'] : [], L.FISH_IDS.filter(id => L.count(F.fishDex, id)));
  }
  function prices(){
    S.nextScreen = 'prices';
    const rows = knownItems().map(id => { const d = itemDef(id); return `<div class="srow">${spr(itemIcon(id), 3)}<div class="sinfo"><b>${d.ja}</b><button class="enb" data-a="sayen" data-t="${d.en}">🔊 ${d.en}</button></div><div class="sbuy"><b class="cnt">${spr('coin_s', 2)} ${d.sell}</b></div></div>`; }).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← もどる</button><span class="fgap"></span><span class="pill coinp">${spr('coin_s', 2)} <b>${F.coins}</b></span></div>
<p class="big-t" style="margin:10px 0 4px;">ねだんの ひょう</p>
<p class="small">1こ しゅっか すると もらえる コイン</p>${rows}
<button class="btn mintb" data-a="home">もどる</button>`, '#FFF1CF', {bgm:true});
  }
  function ledger(){
    S.nextScreen = 'ledger';
    const ids = Object.keys(F.shipped).filter(id => itemDef(id) && L.count(F.shipped, id) > 0), total = ids.reduce((a, id) => a + L.count(F.shipped, id), 0);
    const rows = ids.map(id => { const d = itemDef(id); return `<div class="srow">${spr(itemIcon(id), 3)}<div class="sinfo"><b>${d.ja}</b><small>${d.en}</small></div><div class="sbuy"><b class="cnt">${L.count(F.shipped, id)}こ</b></div></div>`; }).join('') || '<p class="small">まだ きろくが ないよ。はこに いれて しゅっか して みよう</p>';
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← もどる</button><span class="fgap"></span><span class="pill fday">ぼくじょう ${F.day}日め</span></div>
<p class="big-t" style="margin:10px 0 4px;">しゅっかの きろく</p>
<p class="small">これまでに しゅっか した かず：ぜんぶで <b>${total}こ</b></p>${rows}
<p class="note">きろくは、12月6日の版（f4）から つけはじめたよ。</p>
<button class="btn mintb" data-a="home">もどる</button>`, '#FFF1CF', {bgm:true});
  }

  /* ---------- お店 ---------- */
  function srow(icon, ja, en, desc, cost, have, kind, id, k){
    return `<div class="srow">${spr(icon, k || 3)}<div class="sinfo"><b>${ja}</b><button class="enb" data-a="sayen" data-t="${esc(en)}">🔊 ${esc(en)}</button><small>${desc}</small></div>
<div class="sbuy">${have ? `<small>${have}</small>` : ''}<button class="buyb ${F.coins < cost ? 'poor' : ''}" data-a="buy" data-k="${kind}" data-id="${id}">${spr('coin_s', 2)} ${cost}</button></div></div>`;
  }
  function shop(msg){
    S.nextScreen = 'shop';
    const seeds = L.CROP_IDS.map(id => {
      const c = L.CROPS[id];
      if (!L.isUnlocked(F, id)) return `<div class="srow lock">${spr('seed_' + id, 3, 'dim')}<div class="sinfo"><b>？？？</b><small>あと ${c.unlock - F.harvested}こ しゅうかく すると とうじょう</small></div></div>`;
      return srow('seed_' + id, `${c.ja}の タネ`, c.en, `${c.days}日で しゅうかく${c.regrow ? '・なんども とれる' : ''}／1こ ${c.sell}コインで うれる${L.seasonOn(F) ? `<br>${L.CROP_SEASON[id].map(s => L.SEASONS[s].ja).join('・')}に まける${L.inSeason(F, id) ? '' : '（<b>いまは まけない</b>）'}` : ''}`, c.seed, `もってる ${L.count(F.seeds, id)}`, 'seed', id);
    }).join('');
    const step = L.nextPlotStep(F);
    const farm = (F.hens.length < L.MAX_HENS ? srow('i_chick', 'ひよこ', 'chick', `${L.CHICK_DAYS}日で おとなに なって、たまごを うむよ`, L.CHICK_COST, `いま ${F.hens.length}わ`, 'chick', '') : `<div class="srow lock">${spr('i_chick', 3)}<div class="sinfo"><b>ひよこ</b><small>とりごやが いっぱいだよ（${L.MAX_HENS}わ）</small></div></div>`)
      + (step ? srow('soil', `はたけを ${step.n}マスに`, 'field', 'はたけが ひろく なるよ', step.cost, `いま ${F.plotN}マス`, 'plot', '') : `<div class="srow lock">${spr('soil', 3)}<div class="sinfo"><b>はたけ</b><small>いまは ${F.plotN}マスが いちばん ひろいよ</small></div></div>`);
    const decor = Object.keys(L.DECOR).map(id => {
      const dd = L.DECOR[id], icon = id === 'windmill' ? 'windmill0' : id;
      if (F.decor[id]) return `<div class="srow lock">${spr(icon, id === 'windmill' ? 1 : 2)}<div class="sinfo"><b>${dd.ja}</b><small>ぼくじょうに おいたよ ✓</small></div></div>`;
      return srow(icon, dd.ja, dd.en, 'ぼくじょうに かざれるよ', dd.cost, '', 'decor', id, id === 'windmill' ? 2 : 3);
    }).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← ぼくじょうへ</button><span class="fgap"></span><span class="pill coinp" id="fcoin">${spr('coin_s', 2)} <b>${F.coins}</b></span></div>
<div class="shophead">${spr('shop_lady', 3)}<div class="fbub" id="sbub">${msg || `<span class="en">Hello, ${esc(enName())}! Welcome!</span><br><small>いらっしゃい、${NAME}！ なにに する？</small>`}</div></div>
<p class="lbl2">タネ</p>${seeds}
<p class="lbl2">どうぶつ・はたけ</p>${farm}
<p class="lbl2">かざり</p>${decor}
<button class="btn mintb" data-a="home">ぼくじょうへ もどる</button>`, '#FFF1CF', {bgm:true});
  }
  function buy(d){
    /* f8：おかいものの まえに ことばの カギ（1回の えいたんごに つき 1問） */
    if (S.shopKey !== fday()) { wordKey('おかいものが できるよ', () => { S.shopKey = fday(); buy(d); }, true); return; }
    const note = S.keyNote || ''; S.keyNote = null;
    let r, what = '';
    if (d.k === 'seed') { r = L.buySeed(F, d.id, 1); what = L.CROPS[d.id] ? L.CROPS[d.id].ja + 'の タネ' : ''; if (r.ok) F.lastSeed = d.id; }
    else if (d.k === 'chick') { r = L.buyChick(F); what = 'ひよこ'; }
    else if (d.k === 'plot') { r = L.buyPlots(F); what = 'はたけ'; }
    else if (d.k === 'decor') { r = L.buyDecor(F, d.id); what = L.DECOR[d.id] ? L.DECOR[d.id].ja : ''; }
    else return;
    const y = window.scrollY;
    if (r.ok) {
      sfx.coin(); Farm.touch();
      shop(`<span class="en">Thank you!</span><br><small>${what}を かったよ。ありがとう！</small>${note}`);
    } else {
      sfx.no();
      const cost = d.k === 'seed' ? L.CROPS[d.id].seed : d.k === 'chick' ? L.CHICK_COST : d.k === 'plot' ? (L.nextPlotStep(F) || {cost:0}).cost : (L.DECOR[d.id] || {cost:0}).cost;
      shop(r.why === 'coins' ? `コインが あと <b>${cost - F.coins}</b> たりないよ。<br><small>えいたんごを がんばると ふえるよ</small>` : 'それは いま かえないよ');
    }
    window.scrollTo(0, y);
  }

  /* ---------- 花畑（単語1つ＝花1本） ---------- */
  const ST_FLOWER = {grad:'さいたよ！（おぼえた たんご）', hold:'つぼみ（しばらくして もう1回 でるよ）', redo:'め（つぎの 日に もう1回 でるよ）'};
  function flowers(){
    S.nextScreen = 'flowers';
    const ws = wsOf(S.level), list = (lvlOf(S.level).words || []).filter(w => ws[w.en] && ST_FLOWER[ws[w.en].st]), c = flowerCounts();
    S.flList = list;
    const cells = list.map((w, i) => {
      const st = ws[w.en].st;
      return `<button class="flc ${st}" data-a="fl" data-i="${i}" aria-label="${esc(w.en)}">${spr(st === 'grad' ? 'fl_' + (hash(w.en) % 10) : st === 'hold' ? 'fl_bud' : 'fl_sprout', 4)}</button>`;
    }).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← ぼくじょうへ</button><span class="fgap"></span><span class="pill fday">${lvlOf(S.level).name}</span></div>
<p class="big-t" style="margin:10px 0 4px;">${NAME}の はなばたけ</p>
<div class="flstat"><span>${spr('fl_0', 3)} さいた <b>${c.grad}</b></span><span>${spr('fl_bud', 3)} つぼみ <b>${c.hold}</b></span><span>${spr('fl_sprout', 3)} め <b>${c.redo}</b></span></div>
<div class="panel fldetail" id="fld"><p class="small">${list.length ? '花を タップすると、たんごが みられるよ' : 'えいたんごを すると、ここに 花が さくよ'}</p></div>
<div class="flgrid">${cells}</div>
<p class="note">たんご 1つが 花 1ぽん。まちがえた たんごは「め」、もう1回 ○に なると「つぼみ」、おぼえたら 花が さくよ。ぜんぶで ${c.total}語。</p>
<button class="btn mintb" data-a="home">ぼくじょうへ もどる</button><div class="flpad"></div>`, '#FDE9F1', {bgm:true});
  }
  function flowerTap(d, btn){
    const w = (S.flList || [])[+d.i]; if (!w) return;
    const e = wsOf(S.level)[w.en] || {};
    document.querySelectorAll('.flc.on').forEach(x => x.classList.remove('on')); if (btn) btn.classList.add('on');
    const box = $('#fld');
    if (box) box.innerHTML = `<div class="answ"><span class="em">${esc(w.emoji)}</span> ${esc(w.en)} ＝ ${esc(w.main)}</div><p class="small">${ST_FLOWER[e.st] || ''}</p>
<p class="exen" style="text-align:center;margin-top:6px;">${esc(w.ex[0])}<span class="hw">${esc(w.ex[1])}</span>${esc(w.ex[2])}</p><p class="exja">${esc(w.exJa.join(''))}</p>`;
    speakEn(w.en);
  }

  /* ---------- もちもの ---------- */
  function bag(){
    S.nextScreen = 'bag';
    const line = (icon, ja, en, n, extra) => `<div class="srow">${spr(icon, 3)}<div class="sinfo"><b>${ja}</b>${en ? `<button class="enb" data-a="sayen" data-t="${esc(en)}">🔊 ${esc(en)}</button>` : ''}${extra ? `<small>${extra}</small>` : ''}</div><div class="sbuy"><b class="cnt">${n}</b></div></div>`;
    const seeds = L.CROP_IDS.filter(c => L.count(F.seeds, c) > 0).map(c => line('seed_' + c, `${L.CROPS[c].ja}の タネ`, L.CROPS[c].en, '×' + L.count(F.seeds, c))).join('') || '<p class="small">タネは ないよ</p>';
    const goods = Object.keys(F.bag).filter(k => itemDef(k) && L.count(F.bag, k) > 0).map(k => line(itemIcon(k), itemDef(k).ja, itemDef(k).en, '×' + L.count(F.bag, k), `1こ ${itemDef(k).sell}コイン`)).join('') || '<p class="small">しゅうかく した ものは ないよ</p>';
    const hearts = n => '♥'.repeat(n) + '<span class="h0">' + '♡'.repeat(L.HEART_MAX - n) + '</span>';
    const barnAnimals = F.barn.map(a => line(a.kind + '0', esc(a.name), L.ANIMALS[a.kind].en, '', `<span class="hearts">${hearts(a.heart)}</span>`).replace('class="spr "', 'class="spr sm"')).join('');
    const animals = (F.pet ? line(F.pet.kind + '2', esc(F.pet.name), F.pet.kind === 'cat' ? 'cat' : 'dog', '', `<span class="hearts">${hearts(F.pet.heart)}</span>`) : '')
      + F.hens.map(h => line(L.isAdult(h) ? 'hen0' : 'i_chick', esc(h.name), L.isAdult(h) ? 'hen' : 'chick', '', L.isAdult(h) ? `<span class="hearts">${hearts(h.heart)}</span>${h.heart >= L.BIG_EGG_HEART ? ' おおきい たまごを うむよ' : ''}` : `あと ${L.CHICK_DAYS - h.age}日で おとな`)).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← ぼくじょうへ</button><span class="fgap"></span><span class="pill coinp" id="fcoin">${spr('coin_s', 2)} <b>${F.coins}</b></span></div>
<p class="big-t" style="margin:10px 0 4px;">${NAME}の もちもの</p>
<p class="lbl2">しゅうかく した もの${L.sellValue(F) ? `（ぜんぶで ${L.sellValue(F)}コイン）` : ''}</p>${goods}
<p class="lbl2">タネ・ひりょう</p>${seeds}${F.fert > 0 ? line('i_fert', 'ひりょう', 'fertilizer', '×' + F.fert, 'さくもつが 1日ぶん はやく そだつ') : ''}
${F.bread > 0 ? line('i_bread', 'パン', 'bread', '×' + F.bread, 'どうぶつに あげると ハートが 1つ ふえる') : ''}
<p class="lbl2">どうぶつ</p>${animals}${barnAnimals}
<p class="note">なでると ハートが ふえるよ（1日1回）。にわとりは ハートが ${L.BIG_EGG_HEART}こに なると、おおきい たまごを うむよ。</p>
<button class="btn mintb" data-a="home">ぼくじょうへ もどる</button>`, '#E6F1FB', {bgm:true});
  }

  /* ---------- ひっこし（はじめての とき） ---------- */
  function intro(step){
    S.nextScreen = 'home';
    Farm.ensure();
    if (step === 1) {
      const c = flowerCounts();
      render(`
<div class="center" style="margin-top:18px;"><div class="bub">${NAME}、きょうから ここが<br><b>${NAME}の ぼくじょう</b>だよ！</div>${pico('h', 110, 'bounce')}</div>
<p class="small" style="font-size:15px;margin-top:10px;">えいたんごを がんばると、<br>さくもつや どうぶつが そだつよ。</p>
<div class="panel"><p class="lbl">これまで がんばった ごほうび</p>
<div class="gift">${spr('i_coin', 3)}<span>コイン</span><b>${F.coins}</b></div>
<div class="gift">${spr('seed_turnip', 3)}<span>かぶの タネ</span><b>×${L.count(F.seeds, 'turnip')}</b></div>
<div class="gift">${spr('hen0', 3)}<span>にわとり</span><b>1わ</b></div>
${c.grad ? `<div class="gift">${spr('fl_0', 4)}<span>おぼえた たんごの 花</span><b>${c.grad}ぼん</b></div>` : ''}</div>
<button class="btn pink" data-a="intro2">つぎへ →</button>`, '#CFEFB4', {bgm:true});
      confetti();
    } else {
      const kind = S.introPet || 'dog';
      render(`
<div class="center" style="margin-top:18px;"><div class="bub">いっしょに くらす<br>ペットを えらぼう！</div>${pico('n', 80)}</div>
<div class="petpick"><button class="petc ${kind === 'dog' ? 'sel' : ''}" data-a="petpick" data-k="dog">${spr('dog2', 5)}<span>いぬ <small class="en">dog</small></span></button>
<button class="petc ${kind === 'cat' ? 'sel' : ''}" data-a="petpick" data-k="cat">${spr('cat2', 5)}<span>ねこ <small class="en">cat</small></span></button></div>
<div class="panel"><p class="lbl">なまえを つけてね（8もじまで）</p>
<input id="petname" maxlength="8" placeholder="${PET_DEFAULT[kind]}" value="${esc(S.introName || '')}" autocomplete="off"></div>
<button class="btn pink" data-a="introdone">この子に きめた！</button>`, '#CFEFB4', {bgm:true});
    }
  }

  const actions = {
    shop(){ shop(); }, flowers(){ flowers(); }, bag(){ bag(); },
    bgm(){ const on = BGM.toggle(); const b = $('#bgmb'); if (b) b.innerHTML = on ? '♪' : '<s>♪</s>'; },
    seed(d){ if (L.CROPS[d.c]) { F.lastSeed = d.c; chips(); const c = L.CROPS[d.c]; setMsg(`${c.ja}（<span class="en">${c.en}</span>）の タネを えらんだよ。<br><small>あいている はたけを タップしてね</small>`); } },
    fert(d){
      const i = +d.i, r = L.useFert(F, i); if (!r.ok) return;
      sfx.pick(); const p = FarmView.plotXY(i); FarmView.sparkle(p.x + 8, p.y + 6, 4); Farm.touch(); chips(); setAct('');
      setMsg(r.ripe ? 'ひりょうで ぐんと そだって、みのったよ！' : 'ひりょうで 1日ぶん そだったよ！');
    },
    buyplot(){
      const r = L.buyPlots(F); if (!r.ok) { sfx.no(); return; }
      sfx.lvup(); Farm.touch(); coins(); setAct(''); setMsg(`はたけが <b>${r.n}マス</b>に ひろがったよ！`);
    },
    buy(d){ buy(d); },
    sayen(d){ speakEn(d.t || ''); },
    fl(d, btn){ flowerTap(d, btn); },
    quiz(d){ quizAnswer(d); },
    rowharvest(d){ rowHarvest(d.r === 'home' ? 'home' : +d.r); }, rowplant(d){ rowPlant(d.r === 'home' ? 'home' : +d.r); },
    map(){ map(); }, goto(d){ go(d.k); }, rowtill(d){ rowTill(d.r === 'home' ? 'home' : +d.r); }, rowwater(d){ rowWater(d.r === 'home' ? 'home' : +d.r); },
    npcmore(){ const h = S.npcH; S.npcH = null; if (h) { npcTalk(h); giftOffer(h.id); } },
    usetool(d){ pickTool(d.t); }, autotool(){ toggleAuto(); }, sleep(){ goSleep(); }, diary(){ diary(null); },
    buyfield(){ const r = L.buyField(F); if (!r.ok) { sfx.no(); return; } sfx.lvup(); Farm.touch(); coins(); setAct(''); setMsg(`はたけが <b>${r.n}マス</b>に ひろがったよ！<br><small>まん中の かんばんで、1れつ まとめて できるよ</small>`); },
    cast(d){ cast(!!(d && d.sea)); }, fishans(d){ fishAnswer(d); }, fishdex(){ fishdex(); },
    treat(d){
      const who = d.t === 'pet' ? {type:'pet'} : {type:d.t, i:+d.i}, r = L.treat(F, who); if (!r.ok) { sfx.no(); return; }
      sfx.heart(); Farm.touch(); setAct('');
      setMsg(`パン（<span class="en">bread</span>）を あげたよ。うれしそう！<br>ハートが <b>${r.heart}</b>に なったよ`);
    },
    buychick(){ const r = L.buyChick(F); if (!r.ok) { sfx.no(); setMsg(r.why === 'coins' ? `コインが あと <b>${L.CHICK_COST - F.coins}</b> たりないよ` : 'とりごやは いっぱいだよ'); return; } sfx.lvup(); Farm.touch(); coins(); FarmView.refresh(); setAct(''); setMsg('ひよこが やってきたよ！ なかよく してね'); },
    buyanimal(d){
      const a = L.ANIMALS[d.k], r = L.buyAnimal(F, d.k);
      if (!r.ok) { sfx.no(); setMsg(r.why === 'coins' ? `コインが あと <b>${a.cost - F.coins}</b> たりないよ。<br><small>えいたんごを がんばると ふえるよ</small>` : 'なやは いっぱいだよ'); return; }
      sfx.lvup(); Farm.touch(); coins(); FarmView.refresh(); setAct('');
      setMsg(`${a.ja}（<span class="en">${a.en}</span>）の <b>${esc(r.name)}</b>が やってきたよ！<br><small>なでると ハートが ふえるよ</small>`); speakEn(a.en);
    },
    deliver(){
      const r = L.deliver(F, today()); if (!r.ok) { sfx.no(); return; }
      sfx.coin(); Farm.touch(); coins(); setAct('');
      setMsg(`<b>ミミさん</b><br><span class="en">Thank you so much!</span><br>おれいに コイン <b>+${r.coins}</b> と パンを 1こ どうぞ`, spr('npc_bake0', 3)); speakEn('Thank you so much!');
      FarmView.text('+' + r.coins, 72, 40, '#b7791f', 9); FarmView.fx({name:'i_bread', x:72, y:44, vy:-14, dur:1});
    },
    buybread(){ const r = L.buyBread(F); if (!r.ok) { sfx.no(); setMsg(`コインが あと <b>${L.BREAD_COST - F.coins}</b> たりないよ`); return; } sfx.coin(); Farm.touch(); coins(); setMsg(`パンを かったよ。いま <b>${F.bread}こ</b><br><small>どうぶつを タップして あげてね</small>`); },
    buybook(){
      const r = L.buyBook(F, FarmTalk.BOOKS.length); if (!r.ok) { sfx.no(); setMsg(`<b>モリじいさん</b><br>コインが あと <b>${L.BOOK_COST - F.coins}</b> たりないようじゃ`, spr('npc_book0', 3)); return; }
      sfx.lvup(); Farm.touch(); readBook(r.index);
    },
    books(){ books(); }, readbook(d){ readBook(+d.i); }, notebook(){ notebook(); },
    bookja(){ S.bookJa = !S.bookJa; readBook(S.bookI || 0); },
    readall(){ const b = FarmTalk.BOOKS[S.bookI || 0]; if (b) speakEn(b.lines.map(l => l[0]).join(' ')); },
    intro2(){ intro(2); },
    todo(){ todoScreen(); }, todogo(d){ todoGo(d.id); },
    wkey(d){ keyAnswer(d); }, tool(d){ toolUp(d.t); }, cook(d){ cookDo(d.k); }, house(){ houseUp(); },
    brush(d){ const r = L.brushBarn(F, +d.i, fday()), fa = F.barn[+d.i]; if (!r.ok) return; Farm.touch(); sfx.heart(); setAct(''); setMsg(`${fa.name}に ブラシ（<span class="en">brush</span>）を かけたよ。きもち よさそう！<br>♥${r.heart}${fa.heart >= L.BABY_HEART && !fa.kid && !(fa.baby > 0) ? '<br><small>♥5で なかよく していると、赤ちゃんが うまれるかも</small>' : ''}`); speakEn('brush'); }, gift(d){ giftList(d.id); }, giftgive(d){ giftGive(d.id, d.item); }, festival(){ quizRun(0, 0, festivalEnd); }, zbuy(d){ zakkaBuy(d.k); }, scene(d){ sceneNext(+d.i); }, storygive(){ storyGive(); }, master(){ masterRun(0, 0); },
    howto(d){ howto(d.i); }, howtodone(){ if ((F.howto || 0) < 2) { F.howto = 2; Farm.touch(); } home(); },   /* 2＝f8の あそびかた（1日3回・ことばの カギ）を 見た */
    petpick(d){ const i = $('#petname'); S.introName = i ? i.value : ''; S.introPet = d.k === 'cat' ? 'cat' : 'dog'; intro(2); },
    introdone(){
      const kind = S.introPet || 'dog', i = $('#petname'), name = ((i ? i.value : '') || '').trim().slice(0, 8) || PET_DEFAULT[kind];
      F.pet = {kind, name, heart:0, pet:''}; F.intro = true; Farm.touch(); S.welcome = true; sfx.lvup(); home();
    }
  };
  function boot(){
    Object.assign(ACT, actions);
    setInterval(tick, 1000);
    const pr = syncStart();
    home();
    pr.then(() => { if (S.screen === 'select') select(); else if (S.screen === 'home') home(); });
  }
  return {boot, home, shop, flowers, bag, fishdex, books, notebook, map, changed, todos, carrotHtml};
})();
