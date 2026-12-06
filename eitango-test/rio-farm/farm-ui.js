/* リオのぼくじょう：牧場・お店・花畑・もちもの・ひっこし の画面。
   単語を覚える部分（core.js）の S・F・render などを使う。牧場のルールは farm-logic.js。 */
const FarmUI = (() => {
  const L = FarmLogic;
  const PET_DEFAULT = {dog:'ポチ', cat:'ミケ'};
  const enName = () => (window.EITANGO_USER && window.EITANGO_USER.en) || 'Rio';
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const itemDef = id => L.defOf(id);
  const itemIcon = id => (L.CROPS[id] || L.FISH[id]) ? 'i_' + id : id === 'bigegg' ? 'i_bigegg' : 'i_egg';
  const seedTotal = () => L.CROP_IDS.reduce((a, c) => a + L.count(F.seeds, c), 0);

  /* ふきだし。who を渡すと、話している人の絵に変える（なければピコ） */
  function setMsg(html, who){
    const b = $('#fbub'); if (b) b.innerHTML = html;
    const w = $('#fwho'); if (w) w.innerHTML = who || pico('n', 54);
  }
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
  const weeds = () => L.weedCount(dueList(S.level).length, REV_PER_DAY);

  /* ---------- 牧場（ホーム） ---------- */
  function planInfo(){
    const p = planFor(S.level), byEn = byEnOf(S.level);
    const left = p.rev.concat(p.nw).filter(en => !(en in p.first) && byEn.has(en)).length;
    return {p, left, started:Object.keys(p.first).length > 0, empty:p.rev.length + p.nw.length === 0};
  }
  function defaultMsg(){
    const {p, left, empty} = planInfo();
    const open = L.openPlots(F), ripe = open.filter(i => L.stageOf(L.plotAt(F, i)) === 'ripe').length;
    const free = open.filter(i => !L.plotAt(F, i)).length;
    if (!p.finished && !empty) {
      const n = left || '';
      return left ? `${NAME}、きょうの えいたんごは <b>${n}まい</b>！<br><small>おわると さくもつが そだつよ${ripe ? '。みのった さくもつも あるよ' : ''}</small>`
        : `${NAME}、もう1回タイムの つづきだよ！`;
    }
    if (ripe) return 'さくもつが みのったよ！<br>タップして しゅうかく しよう';
    if (L.nestCount(F)) return 'とりごやに たまごが あるよ。<br>タップして ひろおう';
    if (L.sellValue(F)) return 'しゅっかばこを タップすると、<br>コインに なるよ';
    if (free && seedTotal()) return 'あいている はたけを タップして、<br>タネを まこう';
    if (free) return 'おみせで タネを かって、<br>はたけに まこう';
    if (empty && !p.finished) return G.status === 'wait' ? 'たんごを よみこみ中… ちょっと まってね' : `${NAME}、この レベルの たんごは ぜんぶ おぼえたよ！`;
    return `${NAME}、きょうも おつかれさま！<br>また あしたね♪`;
  }
  function chips(){
    const el = $('#chips'); if (!el) return;
    const have = L.CROP_IDS.filter(c => L.count(F.seeds, c) > 0);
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
    const t = today(), {p, left, started, empty} = planInfo();
    /* 今の版（rio/）で きょうの分をおわらせていたときも、ここで牧場の1日を進める */
    if (p.finished && F.grown !== t) { const nw = L.dayEnd(F, t); if (nw) { S.farmNews = nw; Farm.touch(); } }
    const Lv = lvInfo(S.lvExp[S.level] || 0), sl = L.seasonLabel(F), extra = backlog(S.level).length;
    const startBtn = p.finished || empty
      ? (p.finished ? '<div class="donep">✅ きょうの えいたんごは おわり！</div>' : '')
      : `<button class="btn pink start" data-a="start">▶ ${started ? 'つづきから' : 'えいたんごを はじめる'}${left ? `<small>きょうは あと ${left}まい</small>` : ''}</button>`;
    const revBtn = extra > 0 ? `<button class="btn rev" data-a="review">🔁 ふくしゅうだけ やる（${Math.min(REV_PER_DAY, extra)}こ）${F.fertDate !== t ? '<small>ひりょうが 1こ もらえるよ</small>' : ''}</button>` : '';
    render(`
<div class="fbar"><span class="pill fday">🌸 ${sl.season} ${sl.day}日め</span><span class="pill lvp">Lv ${Lv.l}</span><span class="pill coinp" id="fcoin">${spr('coin_s', 2)} <b>${F.coins}</b></span><span class="fgap"></span><button class="fic" data-a="bgm" id="bgmb" aria-label="おんがく">${BGM.isOn() ? '♪' : '<s>♪</s>'}</button><button class="fic" data-a="select" aria-label="せってい">⚙</button></div>
<div class="fwrap"><canvas id="farm"></canvas></div>
<div class="fmsg"><div id="fwho">${pico(p.finished ? 'h' : 'n', 54)}</div><div class="fbub" id="fbub">${defaultMsg()}</div></div>
<div id="fact"></div>
${startBtn}
<div class="chips" id="chips"></div>
<div class="fnav"><button class="navb" data-a="shop">${spr('seed_turnip', 2)}<span>おみせ</span></button><button class="navb" data-a="flowers">${spr('fl_0', 3)}<span>はなばたけ</span></button><button class="navb" data-a="bag">${spr('i_turnip', 2)}<span>もちもの</span></button></div>
${revBtn}
<p class="note" style="font-size:11px;color:#5d7a45;">テスト版 ${FARM_VER} ／ ${gasLine()}</p>`, '#CFEFB4', {bgm:true});
    chips();
    FarmView.mount($('#farm'), {farm:() => F, today, flowers:flowerCounts, weeds, onArea}, onTap, {reset:!!S.farmNews || !!S.welcome});
    if (S.farmNews) { const nw = S.farmNews; S.farmNews = null; const tk = S.tok; setTimeout(() => { if (tk === S.tok) celebrate(nw); }, 600); }
    else if (S.welcome) { S.welcome = false; setMsg(`ようこそ、${NAME}の ぼくじょうへ！<br>まずは はたけを タップして、かぶの タネを まいてみよう`); }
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
    const bits = ['みずやり かんりょう！'];
    if (nw.grew.length) bits.push(nw.ripe.length ? `さくもつが そだって、<b>${nw.ripe.length}こ</b> みのったよ` : 'さくもつが そだったよ');
    if (nw.eggs) bits.push('たまごも うまれたよ');
    if (nw.grownUp.length) bits.push('ひよこが おとなに なったよ');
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
    BGM.unlock(); audio(); setAct('');
    const t = today();
    if (h.type === 'plot') {
      const pl = L.plotAt(F, h.i), st = L.stageOf(pl);
      if (st === 'empty') {
        const have = L.CROP_IDS.filter(c => L.count(F.seeds, c) > 0);
        if (!have.length) { sfx.no(); setMsg('タネが ないよ。<br>おみせで かおう'); setAct('<button class="actb" data-a="shop">おみせへ いく</button>'); return; }
        const crop = have.includes(F.lastSeed) ? F.lastSeed : have[0];
        FarmView.go(h, () => {
          if (!L.plant(F, h.i, crop).ok) return;
          sfx.plant(); const p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 2); Farm.touch(); chips();
          const c = L.CROPS[crop];
          setMsg(`${c.ja}の タネを まいたよ。<br><small>${c.days}日 れんしゅうすると しゅうかく できるよ</small>`);
        });
      } else if (st === 'ripe') {
        FarmView.go(h, () => {
          const r = L.harvest(F, h.i); if (!r.ok) return;
          sfx.pick(); const p = FarmView.at(h); FarmView.fx({name:'i_' + r.crop, x:p.x, y:p.y, vy:-22, dur:.9}); FarmView.sparkle(p.x, p.y, 3); Farm.touch();
          const c = L.CROPS[r.crop];
          if (r.newCrops.length) { sfx.lvup(); setMsg(`あたらしい タネが おみせに とうじょう！<br><b>${r.newCrops.map(id => L.CROPS[id].ja).join('・')}</b>`); }
          else setMsg(`${c.ja}（<span class="en">${c.en}</span>）を しゅうかく！<br><small>しゅっかばこに いれると コインに なるよ</small>`);
        });
      } else {
        const c = L.CROPS[pl.c];
        FarmView.go(h);
        setMsg(`${c.ja}（<span class="en">${c.en}</span>）<br>あと <b>${L.daysLeft(pl)}日</b> れんしゅうすると しゅうかく`);
        if (F.fert > 0) setAct(`<button class="actb" data-a="fert" data-i="${h.i}">${spr('i_fert', 2)} ひりょうを つかう（のこり ${F.fert}）</button>`);
      }
    } else if (h.type === 'locked' && h.i >= L.FIELD_BASE) {
      const s = L.nextFieldStep(F); FarmView.go(h);
      if (F.coins >= s.cost) { setMsg(`はたけを 1れつ（6マス）ひろげる？`); setAct(`<button class="actb" data-a="buyfield">${spr('coin_s', 2)} ${s.cost} で ひろげる</button>`); }
      else setMsg(`この れつを ひろげるには<br>コインが あと <b>${s.cost - F.coins}</b> いるよ`);
    } else if (h.type === 'row') { FarmView.go(h, () => rowMenu(h.r)); }
    else if (h.type === 'fish') { FarmView.go(h, () => cast()); }
    else if (h.type === 'locked') {
      const s = L.nextPlotStep(F); FarmView.go(h);
      if (F.coins >= s.cost) { setMsg(`はたけを ${s.n}マスに ひろげる？`); setAct(`<button class="actb" data-a="buyplot">${spr('coin_s', 2)} ${s.cost} で ひろげる</button>`); }
      else setMsg(`はたけを ${s.n}マスに ひろげるには<br>コインが あと <b>${s.cost - F.coins}</b> いるよ`);
    } else if (h.type === 'box') {
      FarmView.go(h, () => {
        if (!L.sellValue(F)) { setMsg('ここは しゅっかばこ。<br>しゅうかく した ものを いれると コインに なるよ'); return; }
        const r = L.shipAll(F); sfx.coin(); const p = FarmView.at(h);
        r.items.forEach((it, n) => FarmView.fx({name:itemIcon(it.id), x:p.x + n * 6 - 6, y:p.y - 12, vy:16, dur:.5, age:-n * .08}));
        FarmView.text('+' + r.coins, p.x, p.y - 4, '#b7791f', 9); Farm.touch(); coins();
        setMsg(`しゅっか したよ！ ${r.items.map(it => `${itemDef(it.id).ja}×${it.n}`).join('、')}<br><b>+${r.coins} コイン</b>`);
      });
    } else if (h.type === 'coop') {
      FarmView.go(h, () => {
        const n = L.nestCount(F);
        if (!n) { setMsg(F.grown === t ? 'きょうの たまごは もう ひろったよ。<br>また あした！' : 'ここは とりごや。<br>たまごは きょうの えいたんごが おわると うまれるよ'); return; }
        const got = L.collectEggs(F); sfx.pick(); const p = FarmView.at(h);
        for (let i = 0; i < n; i++) FarmView.fx({name:i < got.bigegg ? 'i_bigegg' : 'i_egg', x:p.x + i * 8 - 8, y:p.y + 8, vy:-18, dur:.9, age:-i * .1});
        Farm.touch();
        setMsg(`たまごを <b>${n}こ</b> ひろったよ！${got.bigegg ? '<br>なかよしだから おおきい たまごだよ' : ''}<br><small>しゅっかばこに いれると コインに なるよ</small>`);
      });
    } else if (h.type === 'hen') {
      FarmView.go(h, () => {
        const fh = F.hens[h.i]; if (!fh) return;
        if (!L.isAdult(fh)) { sfx.cluck(); setMsg(`${esc(fh.name)}は まだ ひよこ（<span class="en">chick</span>）。<br>あと <b>${L.CHICK_DAYS - fh.age}日</b>で おとなに なるよ`); return; }
        const r = L.petHen(F, h.i, t), p = FarmView.at(h);
        if (r.up) { sfx.heart(); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); Farm.touch(); } else sfx.cluck();
        talk(`${fh.name} ♥${fh.heart}`);
      });
    } else if (h.type === 'pet') {
      FarmView.go(h, () => {
        const r = L.petPet(F, t), p = FarmView.at(h);
        if (r.up) { sfx.heart(); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); Farm.touch(); } else sfx.good();
        talk(`${F.pet.name} ♥${F.pet.heart}`);
      });
    } else if (h.type === 'shop') FarmView.go(h, () => shop());
    else if (h.type === 'flowers') FarmView.go(h, () => flowers());
    else if (h.type === 'npc') FarmView.go(h, () => npcTalk(h));
    else if (h.type === 'duck') FarmView.go(h, () => { sfx.cluck(); FarmView.fx({name:'note', x:FarmView.at(h).x, y:FarmView.at(h).y, vy:-12, dur:.9}); talk('あひる（duck）'); });
    else if (h.type === 'thing') FarmView.go(h, () => thing(h));
    else if (h.type === 'leaving') { /* となりの場所へ歩いている */ }
    else if (h.type === 'weed') {
      FarmView.go(h);
      const extra = backlog(S.level).length;
      setMsg('ざっそうは、ふくしゅうが たまると はえるよ。<br>ふくしゅうを すると ぬけるよ');
      if (extra > 0) setAct(`<button class="actb" data-a="review">🔁 ふくしゅうだけ やる（${Math.min(REV_PER_DAY, extra)}こ）</button>`);
    } else if (h.type === 'rio') { sfx.good(); setMsg(defaultMsg()); }
    else FarmView.go(h);
  }

  /* ---------- 場所の切りかえ ---------- */
  const AREA_MSG = {
    farm: () => defaultMsg(),
    village: () => `ここは むら（<span class="en">village</span>）。<br>むらの 人に はなしかけて みよう。<small>タネやさんにも はいれるよ</small>`,
    hill: () => { const c = flowerCounts(); return `はなのおか（<span class="en">hill</span>）だよ。<br>${c.grad ? `おぼえた たんごの 花が <b>${c.grad}ぼん</b> さいているよ` : 'たんごを おぼえると、ここに 花が さくよ'}`; },
    pasture: () => `まきば（<span class="en">pasture</span>）だよ。<br>みずうみに あひるが いるね`,
    home: () => `${NAME}の へや（<span class="en">room</span>）だよ。<br><small>ベッド・ほんだな・カレンダー・リュックを タップしてね</small>`,
    field: () => F.fieldN ? `ひろい はたけ（<span class="en">field</span>）だよ。<br><small>まん中の かんばんを タップすると、1れつ まとめて できるよ</small>`
      : `ひろい はたけ（<span class="en">field</span>）だよ。<br>？の ところを タップすると、はたけを ひろげられるよ`,
    mountain: () => `やま（<span class="en">mountain</span>）の つりばだよ。<br>みずうみを タップすると つりが できるよ。<small>エサ のこり ${F.bait}こ</small>`
  };
  function onArea(area){ S.fishing = null; setAct(''); setMsg((AREA_MSG[area] || AREA_MSG.farm)()); }

  /* ---------- ひろい はたけ：1れつ まとめて ---------- */
  function rowMenu(r){
    const info = L.rowInfo(F, r), seed = L.CROPS[F.lastSeed] && L.count(F.seeds, F.lastSeed) > 0 ? F.lastSeed : null;
    setMsg(`${r + 1}れつめ：みのった さくもつ <b>${info.ripe}こ</b>・あいている マス <b>${info.empty}</b>`);
    let b = '';
    if (info.ripe) b += `<button class="actb" data-a="rowharvest" data-r="${r}">まとめて しゅうかく（${info.ripe}こ）</button>`;
    if (info.empty && seed) b += `<button class="actb" data-a="rowplant" data-r="${r}">${spr('seed_' + seed, 2)} まとめて まく（${Math.min(info.empty, L.count(F.seeds, seed))}こ）</button>`;
    if (info.empty && !seed) b += '<button class="actb" data-a="shop">おみせで タネを かう</button>';
    setAct(b);
  }
  function rowHarvest(r){
    const res = L.harvestRow(F, r); if (!res.got.length) return;
    sfx.pick(); Farm.touch();
    res.got.forEach((g, n) => { const p = FarmView.plotXY(g.i); FarmView.fx({name:'i_' + g.crop, x:p.x + 8, y:p.y + 6, vy:-22, dur:.9, age:-n * .06}); });
    if (res.newCrops.length) { sfx.lvup(); setMsg(`<b>${res.got.length}こ</b> しゅうかく！<br>あたらしい タネが おみせに とうじょう：<b>${res.newCrops.map(id => L.CROPS[id].ja).join('・')}</b>`); setAct(''); }
    else { rowMenu(r); setMsg(`<b>${res.got.length}こ</b> まとめて しゅうかく したよ！<br><small>しゅっかばこに いれると コインに なるよ</small>`); }
  }
  function rowPlant(r){
    const crop = F.lastSeed, res = L.plantRow(F, r, crop); if (!res.done.length) return;
    sfx.plant(); Farm.touch(); chips();
    res.done.forEach(i => { const p = FarmView.plotXY(i); FarmView.sparkle(p.x + 8, p.y + 6, 2); });
    rowMenu(r); setMsg(`${L.CROPS[crop].ja}の タネを <b>${res.done.length}こ</b> まいたよ`);
  }

  /* ---------- つり（英単語クイズ）：エサ1こで1回。せいかいすると つれる ---------- */
  function fishWords(){
    const ws = wsOf(S.level);
    return (lvlOf(S.level).words || []).filter(w => ws[w.en]).map(w => ({en:w.en, main:w.main, st:ws[w.en].st}));
  }
  function cast(){
    if (S.fishing) return;
    const t = today();
    if (F.bait < 1) { sfx.no(); setMsg(F.grown === t ? 'きょうの エサは つかいきったよ。<br>また あした！' : 'エサが ないよ。<br>きょうの えいたんごが おわると 5こ もらえるよ'); setAct(''); return; }
    F.casts = (F.casts || 0) + 1;
    const q = FarmTalk.fishQuiz(fishWords(), t, F.casts);
    if (!q) { setMsg('えいたんごを もっと れんしゅう すると、つりが できるよ'); setAct(''); return; }
    L.useBait(F); Farm.touch(true); chips();
    S.fishing = {q}; FarmView.fishing('wait'); sfx.plant(); setAct('');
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
    const again = F.bait > 0 ? `<button class="actb" data-a="cast">もういちど なげる（エサ のこり ${F.bait}）</button>` : '';
    if (d.o === q.answer) {
      const r = L.catchFish(F), fs = L.FISH[r.id]; sfx.ok(); Farm.touch();
      FarmView.fx({name:'i_' + r.id, x:72, y:92, vy:-20, dur:1.1}); FarmView.sparkle(72, 96, 4);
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
  function npcTalk(h){
    const id = h.id, P = FarmTalk.PEOPLE[id]; if (!P) return;
    const t = today(), r = L.talkTo(F, id, t), who = spr(P.sprite + '0', 3);
    if (r.first) { Farm.touch(); if (r.up) { sfx.heart(); const p = FarmView.at(h); FarmView.fx({name:'heart_s', x:p.x, y:p.y, vy:-14, dur:1}); } }
    const head = `<b>${P.name}</b> <small>${P.job}</small> <span class="hearts">♥${r.heart}</span><br>`;
    if (id === 'kid') {
      const ws = wsOf(S.level), q = FarmTalk.quiz((lvlOf(S.level).words || []).filter(w => ws[w.en]).map(w => ({en:w.en, main:w.main})), t);
      if (!q) { setMsg(head + 'えいたんごを もっと れんしゅう したら、クイズを だすね！', who); return; }
      S.quiz = q; S.quizWho = who;
      setMsg(head + `クイズ！ 「<b>${esc(q.ja)}</b>」は えいごで どれ？`, who);
      setAct(q.options.map(o => `<button class="actb qz" data-a="quiz" data-o="${esc(o)}">${esc(o)}</button>`).join(''));
      return;
    }
    const tk = FarmTalk.pick(id, t);
    setMsg(head + FarmTalk.html(tk.text), who);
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
    if (id === 'bakery') say(`${en('bakery', 'パンや')}は じゅんびちゅう。<br>ミミさんに はなしかけて みよう`, 'bakery');
    else if (id === 'bookshop') say(`${en('bookstore', 'ほんや')}は じゅんびちゅう。<br>モリじいさんに はなしかけて みよう`, 'bookstore');
    else if (id === 'fountain') { const p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 5); sfx.good(); say(`${en('fountain', 'ふんすい')}だよ。<br>みずが きらきら！`, 'fountain'); }
    else if (id === 'barn') say(`${en('barn', 'なや')}だよ。<br>うしや ひつじは、こんど やってくるよ`, 'barn');
    else if (id === 'lake') say(`${en('lake', 'みずうみ')}だよ。<br>あひるを タップして みよう`, 'lake');
    else if (id === 'window') say(`${en('window', 'まど')}の そとは、いい てんき！`, 'window');
    else if (id === 'table') say(`${en('table', 'テーブル')}に ${en('flower', '花')}を かざったよ`, 'table');
    else if (id === 'petbed') say(F.pet ? `${esc(F.pet.name)}の ${en('bed', 'ベッド')}だよ` : `${en('bed', 'ベッド')}だよ`, 'bed');
    else if (id === 'backpack') bag();
    else if (id === 'fishsign') fishdex();
    else if (id === 'well') { const p = FarmView.at(h); FarmView.fx({name:'drop', x:p.x, y:p.y, vy:-10, dur:.7}); sfx.good(); say(`${en('well', 'いど')}だよ。<br>つめたい みずが でるよ`, 'well'); }
    else if (id === 'waterfall') { const p = FarmView.at(h); FarmView.sparkle(p.x, p.y, 5); say(`${en('waterfall', 'たき')}だよ。<br>ザーッと ながれているね`, 'waterfall'); }
    else if (id === 'bookshelf') flowers();
    else if (id === 'calendar') {
      say(`${en('calendar', 'カレンダー')}だよ。<br>ぼくじょうは <b>${F.day}日</b> つづいているよ。スタンプは <b>${S.stamps}こ</b>`, 'calendar');
      setAct(stampCard(S.stamps, false));
    } else if (id === 'bed') {
      const p = planFor(S.level), res = Object.keys(p.first).map(k => p.first[k]), o = res.filter(x => x === 'o').length, c = flowerCounts();
      say(res.length ? `${en('bed', 'ベッド')}で ひとやすみ。<br>きょうは <b>${res.length}まい</b> やって、○が <b>${o}こ</b>。<br>おぼえた たんごは ぜんぶで <b>${c.grad}こ</b>だよ`
        : `${en('bed', 'ベッド')}だよ。<br>きょうの えいたんごが おわったら、また きてね`, 'bed');
    }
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
      return srow('seed_' + id, `${c.ja}の タネ`, c.en, `${c.days}日で しゅうかく${c.regrow ? '・なんども とれる' : ''}／1こ ${c.sell}コインで うれる`, c.seed, `もってる ${L.count(F.seeds, id)}`, 'seed', id);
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
    let r, what = '';
    if (d.k === 'seed') { r = L.buySeed(F, d.id, 1); what = L.CROPS[d.id] ? L.CROPS[d.id].ja + 'の タネ' : ''; if (r.ok) F.lastSeed = d.id; }
    else if (d.k === 'chick') { r = L.buyChick(F); what = 'ひよこ'; }
    else if (d.k === 'plot') { r = L.buyPlots(F); what = 'はたけ'; }
    else if (d.k === 'decor') { r = L.buyDecor(F, d.id); what = L.DECOR[d.id] ? L.DECOR[d.id].ja : ''; }
    else return;
    const y = window.scrollY;
    if (r.ok) {
      sfx.coin(); Farm.touch();
      shop(`<span class="en">Thank you!</span><br><small>${what}を かったよ。ありがとう！</small>`);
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
    const animals = (F.pet ? line(F.pet.kind + '2', esc(F.pet.name), F.pet.kind === 'cat' ? 'cat' : 'dog', '', `<span class="hearts">${hearts(F.pet.heart)}</span>`) : '')
      + F.hens.map(h => line(L.isAdult(h) ? 'hen0' : 'i_chick', esc(h.name), L.isAdult(h) ? 'hen' : 'chick', '', L.isAdult(h) ? `<span class="hearts">${hearts(h.heart)}</span>${h.heart >= L.BIG_EGG_HEART ? ' おおきい たまごを うむよ' : ''}` : `あと ${L.CHICK_DAYS - h.age}日で おとな`)).join('');
    render(`
<div class="fbar"><button class="sbtn" data-a="home">← ぼくじょうへ</button><span class="fgap"></span><span class="pill coinp" id="fcoin">${spr('coin_s', 2)} <b>${F.coins}</b></span></div>
<p class="big-t" style="margin:10px 0 4px;">${NAME}の もちもの</p>
<p class="lbl2">しゅうかく した もの${L.sellValue(F) ? `（ぜんぶで ${L.sellValue(F)}コイン）` : ''}</p>${goods}
<p class="lbl2">タネ・ひりょう</p>${seeds}${F.fert > 0 ? line('i_fert', 'ひりょう', 'fertilizer', '×' + F.fert, 'さくもつが 1日ぶん はやく そだつ') : ''}
<p class="lbl2">どうぶつ</p>${animals}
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
    rowharvest(d){ rowHarvest(+d.r); }, rowplant(d){ rowPlant(+d.r); },
    buyfield(){ const r = L.buyField(F); if (!r.ok) { sfx.no(); return; } sfx.lvup(); Farm.touch(); coins(); setAct(''); setMsg(`はたけが <b>${r.n}マス</b>に ひろがったよ！<br><small>まん中の かんばんで、1れつ まとめて できるよ</small>`); },
    cast(){ cast(); }, fishans(d){ fishAnswer(d); }, fishdex(){ fishdex(); },
    intro2(){ intro(2); },
    petpick(d){ const i = $('#petname'); S.introName = i ? i.value : ''; S.introPet = d.k === 'cat' ? 'cat' : 'dog'; intro(2); },
    introdone(){
      const kind = S.introPet || 'dog', i = $('#petname'), name = ((i ? i.value : '') || '').trim().slice(0, 8) || PET_DEFAULT[kind];
      F.pet = {kind, name, heart:0, pet:''}; F.intro = true; Farm.touch(); S.welcome = true; sfx.lvup(); home();
    }
  };
  function boot(){
    Object.assign(ACT, actions);
    const pr = syncStart();
    home();
    pr.then(() => { if (S.screen === 'select') select(); else if (S.screen === 'home') home(); });
  }
  return {boot, home, shop, flowers, bag, fishdex};
})();
