/* リオのぼくじょう：絵を動かす（ドット絵を canvas に描く）。
   場所は5つ：farm（ぼくじょう）・village（むら）・hill（はなのおか）・pasture（まきば）・home（いえの中）。
   画面のはしや入口まで歩くと、となりの場所へ切りかわる。
   牧場のデータは見るだけで、変えるのは farm-ui.js。場所の数字は「もとの大きさ（横144×縦176ドット）」での位置。 */
const FarmView = (() => {
  const W = 144, H = 176;
  const img = new Image(); let imgOk = false;
  img.onload = () => { imgOk = true; };
  img.src = 'img/atlas.png?v=' + (window.FARM_ASSET || '1');

  let cv = null, ctx = null, buf = null, bx = null, k = 2, raf = 0, last = 0, M = null, onTap = null, V = null, resizeH = null;
  let keep = null;            /* 画面をはなれたときの場所（もどったとき同じ所から） */
  const grounds = {};

  const jit = (n, m) => ((n * 2654435761 >>> 0) % 1000) / 1000 * m;
  const inR = (x, y, a, b, c2, d2) => x >= a && x <= c2 && y >= b && y <= d2;
  function d(c, name, x, y, flip){
    const a = ATLAS[name]; if (!a) return;
    x = Math.round(x); y = Math.round(y);
    if (flip) { c.save(); c.translate(x + a[2], y); c.scale(-1, 1); c.drawImage(img, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); c.restore(); }
    else c.drawImage(img, a[0], a[1], a[2], a[3], x, y, a[2], a[3]);
  }

  /* ---------- 地面（文字の地図から作る） . 草  p 道  s 石だたみ  w 水  f ゆか  W かべ  B かべ（下）  y わら  t タイル  V 木のかべ  U 木のかべ（下） ---------- */
  function buildGround(map){
    return [0, 1].map(ph => {
      const cols = map[0].length, rows = map.length;   /* f10：画面より 広い場所も 作れる */
      const g = document.createElement('canvas'); g.width = cols * 16; g.height = rows * 16; const c = g.getContext('2d');
      const at = (tx, ty) => (tx < 0 || tx >= cols || ty < 0 || ty >= rows) ? null : map[ty][tx];
      for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
        const x = tx * 16, y = ty * 16, t = at(tx, ty), h = ((((tx + 3) * 73856093) ^ ((ty + 5) * 19349663)) >>> 0) % 11;
        const sides = test => [['n', 0, -1], ['s', 0, 1], ['w', -1, 0], ['e', 1, 0]].filter(e => { const n = at(tx + e[1], ty + e[2]); return n !== null && test(n); }).map(e => e[0]);
        if (t === 'w') { d(c, 'water' + ph, x, y); sides(n => n !== 'w').forEach(s => d(c, 'shore_' + s, x, y)); }
        else if (t === 'p') { d(c, 'path' + ((tx + ty) % 2), x, y); sides(n => n === '.').forEach(s => d(c, 'fringe_' + s, x, y)); }
        else if (t === 's') { d(c, 'stone' + ((tx + ty) % 2), x, y); sides(n => n === '.').forEach(s => d(c, 'fringe_' + s, x, y)); }
        else if (t === 'a') d(c, 'sand' + ((tx + ty) % 2), x, y);   /* f9：すなはま */
        else if (t === 'c') d(c, 'cave' + ((tx + ty) % 2), x, y);   /* f12：どうくつ */
        else if (t === 'C') d(c, 'cavewall', x, y);
        else if (t === 'f') d(c, 'floor' + ((tx + ty) % 2), x, y);
        else if (t === 'W') d(c, 'wall0', x, y);
        else if (t === 'B') d(c, 'wall1', x, y);
        else if (t === 'y') d(c, 'straw' + ((tx + ty) % 2), x, y);
        else if (t === 't') d(c, 'tile' + ((tx + ty) % 2), x, y);
        else if (t === 'V') d(c, 'wood0', x, y);
        else if (t === 'U') d(c, 'wood1', x, y);
        else d(c, 'grass' + (h < 5 ? 0 : h < 8 ? 1 : h < 10 ? 3 : 2), x, y);
      }
      return g;
    });
  }

  /* ---------- ぼくじょう ---------- */
  const WEEDS = [[36, 142], [54, 154], [62, 132], [38, 160], [20, 118], [66, 160]];
  const YARD = {x0:104, x1:132, y0:54, y1:67};
  /* はたけの場所。0〜11＝いえの前（ぼくじょう）、12〜35＝ひろい はたけ（1れつ6マス×4れつ、まん中は道） */
  const FB = FarmLogic.FIELD_BASE, FROW = FarmLogic.FIELD_ROW;
  const FOFF = 176;   /* f14：ぼくじょうの 地図の 中で、ひろい はたけが はじまる たての 位置（1画面ぶん 下） */
  const plotXY = i => {
    if (i >= FB) { const j = i - FB, c = j % FROW, r = Math.floor(j / FROW); return {x:(c < 3 ? 6 + c * 16 : 90 + (c - 3) * 16), y:FOFF + 38 + r * 31}; }   /* f14：ひろい はたけは ぼくじょうの 下（FOFF）に つながる */
    const c = i < 9 ? i % 3 : 3, r = i < 9 ? Math.floor(i / 3) : i - 9; return {x:4 + c * 16, y:70 + r * 16};
  };
  const rowSignXY = r => ({x:66, y:FOFF + 40 + r * 31});
  function cropSprite(pl){
    const s = FarmLogic.stageOf(pl);
    return s === 'seed' ? 'crop_seed' : s === 'sprout' ? 'crop_sprout' : pl.c + (s === 'ripe' ? '_ripe' : '_mid');
  }
  /* ---------- はなのおか：花の場所（まん中から外へ、だんだん広がる） ---------- */
  const HILL = (() => {
    const pts = [];
    for (let r = 0; r < 14; r++) for (let c = 0; c < 15; c++) {
      const x = 9 + c * 8.6 + jit(r * 31 + c * 7 + 1, 3), y = 42 + r * 9.4 + jit(r * 17 + c * 13 + 5, 3);
      if (x < 56 && y > 84 && y < 120) continue;        /* 道 */
      if (x > 92 && y < 52) continue;                    /* 木 */
      pts.push({x, y, d:Math.hypot(x - 76, (y - 104) * 1.15) + jit(r * 53 + c * 29, 22)});
    }
    pts.sort((a, b) => a.d - b.d);
    return pts;
  })();

  /* 建物の中：かべ2だん＋ゆか。出口は下のまん中 */
  const ROOM = (wall, base, floor) => [wall.repeat(9), base.repeat(9)].concat(new Array(9).fill(floor.repeat(9)));
  const DOOR = (to, spawn) => ({to, rect:[54, 160, 90, 176], at:{x:72, y:175}, spawn, arrow:['s', 67, 164]});
  const OUT_LABEL = ['そとへ', 72, 162, 4.2, '#7a4826'];
  const YARD_IN = {x0:20, x1:124, y0:82, y1:150}, BARN_BOX = {x0:22, x1:122, y0:84, y1:150};
  /* 土：じゃまものが あれば かたい土＋じゃまもの、かたい土、たがやした土（練習のあとは ぬれた色） */
  function drawSoil(c, F, i, p, wet){
    const j = F.junk[i], pl = FarmLogic.plotAt(F, i);
    if (!pl && (j || F.hard[i])) {
      d(c, 'soil_hard', p.x, p.y);
      if (j) d(c, j.k === 'weed' ? 'weed' + (i % 2) : j.k === 'bigrock' ? 'junk_bigrock' + (j.hp < FarmLogic.JUNK.bigrock.hp ? 1 : 0) : 'junk_' + j.k, p.x, p.y - (j.k === 'weed' ? 2 : 0));
    } else d(c, (F.canOn ? (pl ? FarmLogic.isWet(F, i) : FarmLogic.weatherOf(F) !== 'sun') : wet) ? 'soil_wet' : 'soil', p.x, p.y);   /* f13：水を やった マスだけ ぬれる */
  }
  /* けしきの石（ハンマーで こわせる。こわしたものは 出さない） */
  const ROCKS = {
    farm:[{id:'farm1', x:112, y:112}], hill:[{id:'hill1', x:62, y:28}],
    pasture:[{id:'pasture1', x:84, y:152}, {id:'pasture2', x:40, y:166}], mountain:[{id:'mountain1', x:14, y:150}, {id:'mountain2', x:118, y:112}]
  };
  /* ---------- f14：ひろい はたけ（ぼくじょうの 地図の 下の 画面。たての 位置は FOFF から） ---------- */
  function fieldUnder(c, F, wet){
    const stepN = FarmLogic.nextFieldStep(F);
    for (let j = 0; j < FarmLogic.FIELD_PLOTS; j++) {
      const p = plotXY(FB + j);
      if (j < F.fieldN) drawSoil(c, F, FB + j, p, wet);
      else if (stepN && j < stepN.n) d(c, 'plot_locked', p.x, p.y);
    }
  }
  function fieldObjects(put, F, t){
    put('well', 118, FOFF + 6); put('bush', 124, FOFF + 162); put('bucket', 106, FOFF + 20);
    put('fence_h', 16, FOFF + 18, FOFF + 30); put('fence_h', 32, FOFF + 18, FOFF + 30); put('bin', 46, FOFF + 16, FOFF + 30);
    for (let r = 0; r < 4; r++) { const sg = rowSignXY(r); if (FarmLogic.rowOpen(F, r)) put('sign_row', sg.x, sg.y); }
    for (let j = 0; j < F.fieldN; j++) {
      const pl = F.field[j]; if (!pl) continue;
      const p = plotXY(FB + j), ripe = FarmLogic.stageOf(pl) === 'ripe';
      put(cropSprite(pl), p.x, p.y - (ripe && Math.sin(t * 5 + j) > .6 ? 1 : 0), p.y + 13);
    }
  }
  function fieldHit(x, y, F){
    const stepN = FarmLogic.nextFieldStep(F);
    for (let j = 0; j < FarmLogic.FIELD_PLOTS; j++) {
      const p = plotXY(FB + j);
      if (inR(x, y, p.x, p.y, p.x + 16, p.y + 16)) {
        const h = {i:FB + j, to:{x:p.x + 8, y:p.y + 15}, fx:{x:p.x + 8, y:p.y + 6}};
        if (j < F.fieldN) return Object.assign(h, {type:'plot'});
        if (stepN && j < stepN.n) return Object.assign(h, {type:'locked'});
      }
    }
    for (let r = 0; r < 4; r++) { const sg = rowSignXY(r); if (FarmLogic.rowOpen(F, r) && inR(x, y, sg.x - 4, sg.y - 4, sg.x + 16, sg.y + 16)) return {type:'row', r, to:{x:72, y:sg.y + 20, face:'b'}}; }
    if (inR(x, y, 44, FOFF + 12, 64, FOFF + 32)) return {type:'box', to:{x:54, y:FOFF + 34, face:'b'}, fx:{x:54, y:FOFF + 22}};   /* そとの しゅっか箱 */
    const pet = petHit(x, y, F); if (pet) return pet;
    if (inR(x, y, 116, FOFF + 4, 138, FOFF + 32)) return {type:'thing', id:'well', to:{x:126, y:FOFF + 36, face:'b'}, fx:{x:126, y:FOFF + 18}};
    return null;
  }
  /* f14：たからばこ（あけたら あいた 絵の まま） */
  function chestDraw(put, F, area){ FarmLogic.chestsOf(area).forEach(c => put(F.chest[c.id] ? 'chest1' : 'chest0', c.x - 8, c.y - 13, c.y)); }
  function chestHit(x, y, F, area){
    for (const c of FarmLogic.chestsOf(area)) if (Math.abs(x - c.x) < 10 && y > c.y - 16 && y < c.y + 4) return {type:'chest', area, id:c.id, to:{x:c.x, y:c.y + 12, face:'b'}, fx:{x:c.x, y:c.y - 6}};
    return null;
  }
  /* f14：あたらしい フィールドの ひながた。o＝{title, walk, map, exits, labels, draw(put, F, t), things:[{id, r:[x0,y0,x1,y1], to, fx}]} */
  function wildArea(id, o){
    return {title:o.title, walk:o.walk, map:o.map, exits:o.exits, labels:o.labels || [], under(){},
      objects(put, F, t, walk){
        o.draw(put, F, t); forageDraw(put, F, id); twigDraw(put, F, id); chestDraw(put, F, id);
        V.npcs.forEach(n => { d(bx, 'shadow12', n.x - 6, n.y - 3); put(FarmTalk.PEOPLE[n.id].sprite + (n.mv ? 1 + walk : 0), n.x - 8, n.y - 20, n.y); });   /* f15：出かけてきた 人 */
      },
      over(c, F, t, bob){
        if (o.fish) fishingDraw(c, t, bob, V.fishX || V.rio.x, o.fish.bob);   /* f16：つりの うき */
        V.npcs.forEach(n => { if (M.npcNew && M.npcNew(n.id)) d(c, 'bubble_ex', n.x - 5, n.y - 32 + bob); });
      },
      hit(x, y, F){
        for (const n of V.npcs) if (Math.abs(x - n.x) < 10 && y > n.y - 22 && y < n.y + 4) return beside({type:'npc', id:n.id}, n, 20);
        const pet = petHit(x, y, F); if (pet) return pet;
        const fo = forageHit(x, y, F, id); if (fo) return fo;
        const tw = twigHit(x, y, F, id); if (tw) return tw;
        const ch = chestHit(x, y, F, id); if (ch) return ch;
        for (const g of (o.things || [])) if (inR(x, y, g.r[0], g.r[1], g.r[2], g.r[3])) return {type:'thing', id:g.id, to:g.to, fx:g.fx || {x:(g.r[0] + g.r[2]) / 2, y:(g.r[1] + g.r[3]) / 2}};
        if (o.fish && inR(x, y, o.fish.r[0], o.fish.r[1], o.fish.r[2], o.fish.r[3])) {   /* f16：水を タップ → きしに 立って つり（川・みずうみの さかな） */
          const fx = Math.max(o.fish.x0, Math.min(o.fish.x1, x)); V.fishX = fx;
          return {type:'fish', to:{x:fx, y:o.fish.stand, face:o.fish.face}, fx:{x:fx, y:o.fish.bob}};
        }
        return null;
      }};
  }
  /* f13：おちている えだ（おので きる） */
  function twigDraw(put, F, area){ FarmLogic.twigLeft(F, area).forEach(t => put('junk_branch', t.x, t.y)); }
  function twigHit(x, y, F, area){
    for (const t of FarmLogic.twigLeft(F, area)) if (inR(x, y, t.x - 2, t.y - 2, t.x + 18, t.y + 16)) return {type:'twig', area, id:t.id, to:{x:t.x + 8, y:t.y + 19, face:'b'}, fx:{x:t.x + 8, y:t.y + 6}};
    return null;
  }
  function sceneRocks(put, F, area){ (ROCKS[area] || []).forEach(r => { if (!F.broken[r.id]) put('rock', r.x, r.y); }); }
  function rockHit(x, y, F){
    for (const r of (ROCKS[V.area] || [])) if (!F.broken[r.id] && inR(x, y, r.x - 3, r.y - 4, r.x + 15, r.y + 11)) return {type:'rock', id:r.id, to:{x:r.x + 6, y:r.y + 16, face:'b'}, fx:{x:r.x + 6, y:r.y + 3}};
    return null;
  }
  function drawHens(put, F, t, walk){
    V.hens.forEach((h, i) => {
      const adult = F.hens[i] && FarmLogic.isAdult(F.hens[i]);
      d(bx, 'shadow8', h.x - 4, h.y - 3);
      if (adult) put(h.mv ? 'hen' + walk : h.peck > 0 && Math.floor(t / .3) % 2 ? 'hen2' : 'hen0', h.x - 8, h.y - 16, h.y, h.flip);
      else put('chick' + (h.mv ? walk : 0), h.x - 4, h.y - 8, h.y, h.flip);
    });
  }
  function henHearts(c, F, t, bob){
    const today = M.today();
    V.hens.forEach((h, i) => { const fh = F.hens[i]; if (fh && FarmLogic.isAdult(fh) && fh.pet !== today && Math.floor(t / 1.1 + i) % 3 === 0) d(c, 'heart_s', h.x - 4, h.y - 25 + bob); });
  }

  const AREAS = {
    farm: {
      title:'ぼくじょう', walk:{x0:6, x1:138, y0:50, y1:FOFF + 172}, pageY:FOFF,   /* f14：たて 2画面。上＝いえの まわり、下＝ひろい はたけ。カメラは 画面ごとに すべる */
      map:['....p....', '....p....', '....p....', 'ppppp....', '.........', '.........', '.........', '.........', '.........', '......www', '......www',
           '....p....', '....p....', '....p....', '....p....', '....p....', '....p....', '....p....', '....p....', '....p....', '....p....', '....p....'],
      exits:[
        {to:'village', rect:[60, 0, 84, 12], at:{x:72, y:3}, spawn:{x:72, y:168, dir:'b'}, arrow:['n', 67, 1]},
        {to:'village', rect:[46, 22, 64, 44], at:{x:72, y:3}, spawn:{x:72, y:168, dir:'b'}},
        {to:'hill', rect:[128, 90, 144, 124], at:{x:142, y:108}, spawn:{x:8, y:106, dir:'s', flip:false}, arrow:['e', 133, 100]},
        {to:'pasture', rect:[0, 48, 13, 68], at:{x:2, y:59}, spawn:{x:136, y:59, dir:'s', flip:true}, arrow:['w', 1, 52]},
        {to:'home', rect:[0, 0, 46, 50], at:{x:24, y:55, face:'b'}, spawn:{x:72, y:158, dir:'b'}},
        {to:'beach', rect:[56, FOFF + 164, 92, FOFF + 176], at:{x:72, y:FOFF + 175}, spawn:{x:72, y:26, dir:'f'}, arrow:['s', 67, FOFF + 165], lock:'beach', gate:[61, FOFF + 156]},
        {to:'orchard', rect:[0, FOFF + 146, 12, FOFF + 172], at:{x:2, y:FOFF + 160}, spawn:{x:278, y:106, dir:'s', flip:true}, arrow:['w', 1, FOFF + 154], lock:'orchard', gate:[2, FOFF + 150]},
        {to:'shed', rect:[78, 16, 100, 56], at:{x:89, y:50, face:'b'}, spawn:{x:72, y:158, dir:'b'}},
        {to:'coop', rect:[100, 0, 144, 44], at:{x:120, y:47, face:'b'}, spawn:{x:72, y:158, dir:'b'}}
      ],
      labels:[['むら', 57, 24, 5.2, '#7a4826'], ['しゅっか', 90, 17, 4.4, '#b0406a'], ['とりごや', 122, 50, 4.2, '#0c447c'], ['はなのおか', 120, 97, 4.4, '#b0406a'], ['まきば', 25, 63, 4.4, '#3b6d11'], ['はたけ', 72, 163, 4.4, '#7a4826'], ['まとめて', 77, 98, 3.8, '#27500a'], ['しゅっか', 94, 110, 3.8, '#b0406a'],
        ['いえの ほう', 100, FOFF + 9, 4.2, '#7a4826'], ['しゅっか', 54, FOFF + 14, 4, '#b0406a'], ['うみ', 100, FOFF + 172, 4.2, '#7a4826'], ['かじゅえん', 30, FOFF + 143, 4, '#993c1d']],
      under(c, F, t){
        const wet = F.grown === (M.fday ? M.fday() : M.today()), stepN = FarmLogic.nextPlotStep(F);
        for (let i = 0; i < FarmLogic.MAX_PLOTS; i++) {
          const p = plotXY(i);
          if (i < F.plotN) drawSoil(c, F, i, p, wet);
          else if (stepN && i < stepN.n) d(c, 'plot_locked', p.x, p.y);
        }
        d(c, 'lily', 108, 156); d(c, 'lily', 128, 166);
        fieldUnder(c, F, wet);
      },
      objects(put, F, t, walk){
        put('house', 0, 0); put('coop', 96, 4); put('sign_shop', 48, 26); put('shed', 80, 19);
        for (let x = 96; x < 144; x += 16) put('fence_h', x, 69);
        put('bush', 124, 134); put('bush', 100, 128); put('bush', 92, 92); put('sign_row', 71, 100); put('bin', 86, 112); sceneRocks(put, F, 'farm'); twigDraw(put, F, 'farm');
        if (F.decor.windmill) put('windmill' + (Math.floor(t / .35) % 2), 0, 124); else put('tree', 0, 132);
        if (F.decor.scarecrow) put('scarecrow', 70, 62);
        if (F.decor.bench) put('bench', 74, 146);
        if (F.decor.pethouse) put('pethouse', 40, 120);
        for (let i = 0; i < V.weeds; i++) put('weed' + (i % 2), WEEDS[i][0], WEEDS[i][1]);
        for (let i = 0; i < F.plotN; i++) {
          const pl = F.plots[i]; if (!pl) continue;
          const p = plotXY(i), ripe = FarmLogic.stageOf(pl) === 'ripe';
          put(cropSprite(pl), p.x, p.y - (ripe && Math.sin(t * 5 + i) > .6 ? 1 : 0), p.y + 13);
        }
        drawHens(put, F, t, walk);
        fieldObjects(put, F, t);
      },
      over(c, F, t, bob){
        d(c, 'arrow_s', 67, 165 + bob); d(c, 'arrow_n', 67, FOFF + 2 - bob);   /* f14：上と 下の 画面を 行き来する やじるし */
        if (FarmLogic.nestCount(F) > 0) d(c, 'bubble_egg', 131, 1 - bob);
        if (FarmLogic.sellValue(F) > 0) d(c, 'bubble_ex', 71, 30 + bob);
        henHearts(c, F, t, bob);
      },
      hit(x, y, F){
        if (y >= FOFF) return inR(x, y, 56, FOFF, 92, FOFF + 14) ? {type:'ground', to:{x:72, y:156}} : fieldHit(x, y, F);   /* f14：下の 画面（ひろい はたけ） */
        for (let i = 0; i < F.plotN; i++) {   /* まける・収穫できる はたけは、上に動物がいても はたけを先に */
          const p = plotXY(i), st = FarmLogic.stageOf(F.plots[i]);
          if ((st === 'empty' || st === 'ripe') && inR(x, y, p.x, p.y, p.x + 16, p.y + 16)) return {type:'plot', i, to:{x:p.x + 8, y:p.y + 15}, fx:{x:p.x + 8, y:p.y + 6}};   /* empty には かたい土・じゃまものも ふくむ */
        }
        for (let i = 0; i < V.hens.length && !skipAnimals; i++) { const h = V.hens[i]; if (Math.abs(x - h.x) < 10 && y > h.y - 18 && y < h.y + 4) return beside({type:'hen', i}, h); }
        const pet = petHit(x, y, F); if (pet) return pet;
        { const rk = rockHit(x, y, F); if (rk) return rk; }
        { const tw = twigHit(x, y, F, 'farm'); if (tw) return tw; }
        for (let i = 0; i < V.weeds; i++) { const w = WEEDS[i]; if (inR(x, y, w[0], w[1] + 2, w[0] + 16, w[1] + 16)) return {type:'weed', i, to:{x:w[0] + 8, y:w[1] + 20, face:'b'}}; }
        if (inR(x, y, 68, 96, 86, 116)) return {type:'row', r:'home', to:{x:77, y:122, face:'b'}};   /* まとめての かんばん */
        if (inR(x, y, 84, 108, 104, 128)) return {type:'box', to:{x:94, y:132, face:'b'}, fx:{x:94, y:116}};   /* そとの しゅっか箱 */
        const stepN = FarmLogic.nextPlotStep(F);
        for (let i = 0; i < FarmLogic.MAX_PLOTS; i++) {
          const p = plotXY(i);
          if (inR(x, y, p.x, p.y, p.x + 16, p.y + 16)) {
            const h = {i, to:{x:p.x + 8, y:p.y + 15}, fx:{x:p.x + 8, y:p.y + 6}};
            if (i < F.plotN) return Object.assign(h, {type:'plot'});
            if (stepN && i < stepN.n) return Object.assign(h, {type:'locked'});
          }
        }
        if (inR(x, y, 56, 162, 92, FOFF)) return {type:'ground', to:{x:72, y:FOFF + 26}};   /* f14：下の やじるし → ひろい はたけへ 歩く */
        return null;
      }
    },

    village: {
      title:'むら', walk:{x0:6, x1:282, y0:52, y1:174},
      /* f10：横2画面（東に やくば・ざっかや・かじや） */
      map:['..................', '..................', '..................', 'pppppppppppppppppp', '.sssssss.....p....', '.sssssss.....p....', '.sssssss.....p....', '....p........p....', '....p........ppp..', '....p.............', '....p.............'],
      exits:[{to:'farm', rect:[58, 162, 86, 176], at:{x:72, y:175}, spawn:{x:72, y:14, dir:'f'}, arrow:['s', 67, 165]},
        {to:'westtown', rect:[0, 52, 10, 74], at:{x:2, y:60}, spawn:{x:276, y:58, dir:'s', flip:true}, arrow:['w', 1, 58], lock:'westtown', gate:[0, 54]},   /* f14 */
        {to:'bakery', rect:[94, 0, 142, 50], at:{x:105, y:53, face:'b'}, spawn:{x:72, y:158, dir:'b'}},
        {to:'bookshop', rect:[0, 126, 48, 176], at:{x:50, y:173, face:'s', ff:true}, spawn:{x:72, y:158, dir:'b'}}],
      labels:[['タネやさん', 26, 60, 4.6, '#27500a'], ['パンや', 132, 60, 4.6, '#993c1d'], ['ほんや', 24, 126, 4.6, '#3c3489'], ['ぼくじょう', 72, 163, 4.2, '#7a4826'],
        ['やくば', 182, 60, 4.6, '#a32d2d'], ['ざっかや', 250, 60, 4.6, '#b0406a'], ['かじや', 262, 122, 4.6, '#444b59']],
      under(){},
      objects(put, F, t, walk){
        put('b_seed', 2, 0); put('b_bakery', 94, 0); put('tree', 56, -8); put('b_book', 0, 126, 174);
        put('fountain' + (Math.floor(t / .4) % 2), 56, 72); put('lamp', 16, 78); put('lamp', 120, 78);
        put('tree', 106, 118); put('bush', 92, 150); put('bench', 96, 104); put('bush', 52, 152);
        put('b_hall', 158, 0); put('b_zakka', 226, 0); put('b_smith', 238, 124, 174); put('tree', 150, 104); put('lamp', 176, 78); put('lamp', 268, 78); put('bush', 184, 150); put('bush', 276, 104); put('bench', 160, 150);
        V.npcs.forEach(n => {
          d(bx, 'shadow12', n.x - 6, n.y - 3);
          put(FarmTalk.PEOPLE[n.id].sprite + (n.mv ? 1 + walk : 0), n.x - 8, n.y - 20, n.y);
        });
      },
      over(c, F, t, bob){
        const today = M.today();
        V.npcs.forEach(n => { if (M.npcNew ? M.npcNew(n.id) : !FarmLogic.talkedToday(F, n.id, today)) d(c, 'bubble_ex', n.x - 5, n.y - 32 + bob); });
      },
      hit(x, y, F){
        for (const n of V.npcs) if (Math.abs(x - n.x) < 10 && y > n.y - 22 && y < n.y + 4) return beside({type:'npc', id:n.id}, n, 20);
        const pet = petHit(x, y, F); if (pet) return pet;
        if (inR(x, y, 2, 0, 50, 50)) return {type:'shop', to:{x:13, y:53, face:'b'}};
        if (inR(x, y, 158, 0, 206, 50)) return {type:'house2', id:'hall', to:{x:170, y:53, face:'b'}, fx:{x:182, y:30}};
        if (inR(x, y, 226, 0, 274, 50)) return {type:'house2', id:'zakka', to:{x:238, y:53, face:'b'}, fx:{x:250, y:30}};
        if (inR(x, y, 238, 124, 286, 174)) return {type:'house2', id:'smith', to:{x:232, y:170, face:'s', ff:false}, fx:{x:262, y:150}};
        if (inR(x, y, 56, 74, 88, 102)) return {type:'thing', id:'fountain', to:{x:72, y:108, face:'b'}, fx:{x:72, y:84}};
        return null;
      }
    },

    hill: {
      title:'はなのおか', walk:{x0:6, x1:282, y0:40, y1:174},
      /* f10：横2画面（東に ことばの木） */
      map:['..................', '..................', '..................', '..................', '..................', '..................', 'pppppppppppppppppp', '..................', '...........www....', '...........www....', '..................'],
      exits:[{to:'farm', rect:[0, 92, 12, 118], at:{x:2, y:106}, spawn:{x:134, y:108, dir:'s', flip:true}, arrow:['w', 1, 100]},
        {to:'forest', rect:[275, 92, 288, 118], at:{x:286, y:106}, spawn:{x:8, y:106, dir:'s', flip:false}, arrow:['e', 277, 100], lock:'forest', gate:[266, 96]},
        {to:'flower', rect:[136, 0, 160, 40], at:{x:148, y:3}, spawn:{x:152, y:160, dir:'b'}, arrow:['n', 143, 22], lock:'flower', gate:[137, 24]}],   /* f16 */
      labels:[['ぼくじょう', 19, 122, 4.2, '#7a4826'], ['もり', 272, 122, 4.2, '#7a4826'], ['ことばの木', 216, 88, 4.8, '#27500a'], ['花ばたけ', 148, 48, 4.2, '#993556']],
      under(c, F, t){
        V.fl.forEach(f => d(c, f.kind, f.x - 4, f.y - 4 + (Math.sin(t * 1.6 + f.n) > .92 ? -1 : 0)));
      },
      objects(put){
        put('tree', 104, 2); put('tree', 2, 0); put('bush', 40, 22); put('bush', 78, 18); sceneRocks(put, F, 'hill'); put('sign_flower', 46, 78); put('bench', 120, 46);
        for (let x = 0; x < 288; x += 16) put('fence_h', x, -4);
        put('wordtree' + (M.treeStage ? M.treeStage() : 0), 184, 2); put('tree', 250, 0); put('bush', 160, 30); put('bush', 256, 60); put('reed', 172, 138); put('reed', 226, 150);
      },
      over(c, F, t){
        V.bf.forEach(b => { if (V.fl.length >= 3) d(c, 'bfly' + (Math.floor(t / .18) % 2), b.cx + Math.cos(b.a) * b.r, b.cy + Math.sin(b.a * 1.7) * b.r * .6); });
      },
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        { const rk = rockHit(x, y, F); if (rk) return rk; }
        if (inR(x, y, 190, 6, 242, 82)) return {type:'thing', id:'wordtree', to:{x:216, y:90, face:'b'}, fx:{x:216, y:40}};
        if (inR(x, y, 44, 76, 64, 96)) return {type:'flowers', to:{x:54, y:104, face:'b'}};
        for (const f of V.fl) if (Math.abs(x - f.x) < 5 && Math.abs(y - f.y) < 5) return {type:'flowers', to:{x:Math.max(8, f.x - 10), y:f.y + 4, face:'s', ff:false}};
        return null;
      }
    },

    pasture: {
      title:'まきば', walk:{x0:6, x1:138, y0:50, y1:174},
      map:['.........', '.........', '.........', '.....pppp', '.........', '.........', '.wwwww...', '.wwwww...', '.wwwww...', '..www....', '.........'],
      exits:[{to:'farm', rect:[131, 48, 144, 68], at:{x:142, y:59}, spawn:{x:8, y:59, dir:'s', flip:false}, arrow:['e', 133, 52]},
        {to:'mountain', rect:[0, 62, 13, 92], at:{x:2, y:80}, spawn:{x:136, y:160, dir:'s', flip:true}, arrow:['w', 1, 72]},
        {to:'barn', rect:[2, 0, 50, 50], at:{x:26, y:54, face:'b'}, spawn:{x:72, y:158, dir:'b'}},
        {to:'ranch', rect:[100, 164, 136, 176], at:{x:118, y:175}, spawn:{x:276, y:58, dir:'f'}, arrow:['s', 113, 165], lock:'ranch', gate:[107, 156]}],   /* f16 */
      labels:[['なや', 26, 60, 4.6, '#791f1f'], ['ぼくじょう', 124, 72, 4.2, '#7a4826'], ['やま', 20, 80, 4.6, '#3c3489'], ['まきばの おく', 104, 160, 4, '#27500a']],
      under(c){ d(c, 'lily', 34, 118); d(c, 'lily', 70, 140); },
      objects(put, F, t){
        put('barn', 2, 0); put('tree', 62, 2); put('tree', 108, 90); put('bush', 100, 30); sceneRocks(put, F, 'pasture'); put('bush', 124, 126);
        put('reed', 14, 92, 106); put('reed', 92, 104, 118); put('reed', 28, 152, 166);
        for (let x = 96; x < 144; x += 16) put('fence_h', x, 36);
        V.ducks.forEach((u, i) => put('duck' + (Math.floor(t / .5 + i) % 2), u.x - 8, u.y - 8, u.y, u.flip));
      },
      over(){},
      hit(x, y, F){
        for (let i = 0; i < V.ducks.length; i++) { const u = V.ducks[i]; if (Math.abs(x - u.x) < 10 && Math.abs(y - u.y + 3) < 9) return {type:'duck', i, ent:u, to:{x:Math.min(104, u.x + 20), y:Math.min(170, Math.max(94, u.y + 24)), face:'b'}, fx:{x:u.x, y:u.y - 12}}; }
        const pet = petHit(x, y, F); if (pet) return pet;
        { const rk = rockHit(x, y, F); if (rk) return rk; }
        if (inR(x, y, 18, 98, 94, 158)) return {type:'thing', id:'lake', to:{x:Math.max(20, Math.min(92, x)), y:94, face:'f'}};
        return null;
      }
    },

    mountain: {
      title:'やま', walk:{x0:6, x1:138, y0:66, y1:172},
      map:['.........', '.........', '.........', '......w..', '......w..', '.wwwwwww.', '.wwwwwww.', '.wwwwwww.', '..wwwww..', '....ppppp', '.........'],
      exits:[{to:'pasture', rect:[131, 146, 144, 174], at:{x:142, y:160}, spawn:{x:8, y:80, dir:'s', flip:false}, arrow:['e', 133, 154]},
        {to:'cave', rect:[2, 40, 30, 72], at:{x:16, y:72, face:'b'}, spawn:{x:72, y:158, dir:'b'}}],   /* f12 */
      labels:[['つりば', 50, 147, 4.6, '#0c447c'], ['まきば', 124, 172, 4.2, '#7a4826'], ['どうくつ', 20, 80, 4.2, '#444b59']],
      under(c, F, t){
        d(c, 'mountains', 0, 0); d(c, 'pier', 64, 112);
        d(c, 'lily', 30, 96); d(c, 'lily', 104, 120);
      },
      objects(put, F, t){
        put('waterfall' + (Math.floor(t / .25) % 2), 91, 8);
        put('cave_door', 2, 44); put('pine', 28, 30); put('pine', 46, 40); put('pine', 66, 28); put('pine', 120, 34); put('pine', 0, 136);
        sceneRocks(put, F, 'mountain'); put('reed', 10, 120, 134); put('reed', 126, 96, 110); put('bush', 104, 162);
        put('sign_shop', 42, 150); put('bucket', 84, 150);
      },
      over(c, F, t, bob){
        const f = V.fishing; if (!f) return;
        const r = V.rio, bx2 = 72, by = 96 + (f.state === 'bite' ? (Math.floor(t / .12) % 2) * 2 : (Math.sin(t * 3) > 0 ? 1 : 0));
        c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.moveTo(r.x + 5.5, r.y - 14.5); c.lineTo(bx2 + .5, by + 1.5); c.stroke();
        c.strokeStyle = '#7a4826'; c.beginPath(); c.moveTo(r.x + 3.5, r.y - 8.5); c.lineTo(r.x + 5.5, r.y - 15.5); c.stroke();
        d(c, 'bobber', bx2 - 4, by - 2);
        if (f.state === 'bite') { d(c, 'bubble_ex', bx2 - 5, by - 16 + bob); d(c, 'spark' + (Math.floor(t / .12) % 2), bx2 - 12, by - 2); d(c, 'spark' + (Math.floor(t / .12 + 1) % 2), bx2 + 5, by - 1); }
      },
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        { const rk = rockHit(x, y, F); if (rk) return rk; }
        if (inR(x, y, 40, 146, 60, 168)) return {type:'thing', id:'fishsign', to:{x:52, y:172, face:'b'}};
        if (inR(x, y, 88, 6, 120, 54)) return {type:'thing', id:'waterfall', to:{x:120, y:70, face:'b'}, fx:{x:104, y:46}};
        if (inR(x, y, 16, 80, 128, 150)) return {type:'fish', to:{x:72, y:122, face:'b'}, fx:{x:72, y:92}};
        return null;
      }
    },

    /* ---------- f9：もり・うみ・みさき（おぼえた単語の数で とびらが ひらく） ---------- */
    forest: {
      title:'もり', walk:{x0:6, x1:138, y0:52, y1:172},
      map:['......p..', '......p..', '......p..', '......p..', '......p..', '......p..', 'ppppp.p..', '....p.p..', '....ppp..', '....p....', '....p....'],   /* f14：北へ のびる道（もりの おくへ）／f16：南へ（川へ） */
      exits:[{to:'hill', rect:[0, 92, 12, 118], at:{x:2, y:106}, spawn:{x:278, y:106, dir:'s', flip:true}, arrow:['w', 1, 100]},
        {to:'deepwood', rect:[92, 0, 116, 50], at:{x:104, y:3}, spawn:{x:104, y:160, dir:'b'}, arrow:['n', 99, 30], lock:'deepwood', gate:[93, 36]},
        {to:'river', rect:[58, 164, 90, 176], at:{x:72, y:175}, spawn:{x:72, y:58, dir:'f'}, arrow:['s', 67, 165], lock:'river', gate:[61, 156]}],   /* f16 */
      labels:[['はなのおか', 20, 122, 4.2, '#7a4826'], ['もりの おく', 104, 26, 4.2, '#27500a'], ['川', 100, 172, 4.4, '#0c447c']],
      under(){},
      objects(put, F, t){
        [[0, 6], [22, 0], [46, 8], [68, -2], [120, 0], [0, 118], [124, 96]].forEach(p => put('pine', p[0], p[1]));
        put('tree', 114, 34); put('tree', 8, 40); put('bush', 54, 44); put('bush', 104, 158); put('stump', 76, 96);
        forageDraw(put, F, 'forest'); twigDraw(put, F, 'forest');
      },
      over(){},
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        const fo = forageHit(x, y, F, 'forest'); if (fo) return fo;
        { const tw = twigHit(x, y, F, 'forest'); if (tw) return tw; }
        if (inR(x, y, 74, 92, 94, 110)) return {type:'thing', id:'stump', to:{x:84, y:116, face:'b'}, fx:{x:84, y:100}};
        return null;
      }
    },
    /* ---------- f14：おぼえた数で ひらく あたらしい フィールド（よこ 2画面ずつ） ---------- */
    orchard: wildArea('orchard', {
      title:'かじゅえん', walk:{x0:6, x1:282, y0:44, y1:172},
      map:['..................', '..................', '..................', '..................', '..................', '..................', 'pppppppppppppppppp', '..................', '.......www........', '.......www........', '..................'],
      exits:[{to:'farm', rect:[275, 92, 288, 118], at:{x:286, y:106}, spawn:{x:14, y:FOFF + 160, dir:'s', flip:false}, arrow:['e', 277, 100]}],
      labels:[['ぼくじょう', 266, 122, 4.2, '#7a4826']],
      draw(put, F, t){
        const left = {}; FarmLogic.forageLeft(F, 'orchard').forEach(s => { left[s.id] = 1; });
        [[24, 26, 'or0'], [88, 26, 'or1'], [152, 26, 'or2'], [216, 26, 'or3']].forEach(a => put(left[a[2]] ? 'appletree' : 'tree', a[0], a[1]));
        put('bush', 62, 133, 146); put('bush', 206, 133, 146); put('bench', 168, 146); put('scarecrow', 258, 50); put('stump', 8, 150);
        for (let x = 0; x < 288; x += 16) put('fence_h', x, 8, 20);
        [[14, 122, 0], [36, 160, 6], [98, 124, 3], [100, 162, 8], [186, 120, 1], [240, 164, 4], [274, 140, 7], [128, 70, 2], [190, 72, 5]].forEach(f => put('fl_' + f[2], f[0], f[1]));
        put('lily', 122, 136); put('lily', 142, 148);
      },
      things:[{id:'pond', r:[112, 128, 160, 160], to:{x:136, y:124, face:'f'}}, {id:'obench', r:[166, 142, 186, 158], to:{x:176, y:164, face:'b'}}]
    }),
    deepwood: wildArea('deepwood', {
      title:'もりの おく', walk:{x0:6, x1:282, y0:44, y1:172},
      map:['...............p..', '...............p..', '...............p..', '............wwwp..', '............wwwp..', '...............p..', '......pppppppppp..', '......p...........', '......p...........', '......p...........', '......p...........'],
      exits:[{to:'forest', rect:[92, 164, 116, 176], at:{x:104, y:175}, spawn:{x:104, y:60, dir:'f'}, arrow:['s', 99, 165]},
        {to:'lake', rect:[236, 0, 260, 50], at:{x:248, y:3}, spawn:{x:248, y:160, dir:'b'}, arrow:['n', 243, 30], lock:'lake', gate:[237, 36]}],   /* f16 */
      labels:[['もり', 126, 172, 4.2, '#7a4826'], ['みずうみ', 248, 26, 4.2, '#0c447c']],
      draw(put, F, t){
        [[0, 0], [24, -6], [50, 2], [78, -4], [176, -8], [268, 16], [0, 56], [264, 104], [0, 128], [150, 124]].forEach(p => put('pine', p[0], p[1]));
        put('bigtree', 112, 18); put('tree', 36, 26); put('tree', 214, 100); put('bush', 124, 150); put('bush', 20, 100);
        put('stump', 24, 124); put('owl', 26, 113 + (Math.sin(t * 2) > .9 ? -1 : 0), 137);
        put('lily', 200, 56); put('fl_2', 70, 86); put('fl_9', 190, 124); put('fl_4', 236, 148);
      },
      things:[{id:'owl', r:[20, 108, 42, 138], to:{x:32, y:144, face:'b'}}, {id:'bigtree', r:[122, 34, 150, 80], to:{x:136, y:86, face:'b'}}, {id:'spring', r:[192, 48, 240, 80], to:{x:216, y:88, face:'b'}}]
    }),
    westtown: wildArea('westtown', {
      title:'むらの 西', walk:{x0:6, x1:282, y0:50, y1:172},
      map:['..................', '..................', '..................', 'pppppppppppppppppp', '....p.............', '....p.............', '....p....ssssss...', '....p....ssssss...', '....pppppssssss...', '..................', '..................'],
      exits:[{to:'village', rect:[275, 46, 288, 70], at:{x:286, y:56}, spawn:{x:14, y:58, dir:'s', flip:false}, arrow:['e', 277, 52]}],
      labels:[['むら', 270, 76, 4.2, '#7a4826'], ['こうえん', 192, 92, 4.4, '#0c447c']],
      draw(put, F, t){
        put('house_b', 6, -2); put('house_g', 62, -2); put('house_b', 176, -2); put('windmill' + (Math.floor(t / .35) % 2), 236, 0); put('well', 126, 20);
        put('mailbox', 56, 34, 48); put('mailbox', 228, 34, 48); put('lamp', 100, 70); put('lamp', 250, 70);
        put('swing', 150, 98); put('slide', 198, 102); put('bench', 150, 132); put('tree', 250, 96); put('bush', 4, 150);
        put('flowerbed', 43, 140, 148); put('flowerbed', 103, 140, 148);
        put('fl_6', 20, 116); put('fl_7', 30, 124); put('fl_8', 262, 150); put('fl_1', 96, 100);
      },
      things:[{id:'swing', r:[150, 98, 176, 124], to:{x:163, y:130, face:'b'}}, {id:'slide', r:[198, 102, 226, 126], to:{x:212, y:132, face:'b'}}, {id:'mailbox', r:[54, 32, 68, 50], to:{x:61, y:56, face:'b'}},
        {id:'windmill', r:[236, 0, 270, 48], to:{x:253, y:56, face:'b'}}, {id:'wwell', r:[124, 18, 146, 46], to:{x:135, y:54, face:'b'}}, {id:'whouse', r:[6, 0, 110, 46], to:{x:40, y:54, face:'b'}}]
    }),
    /* ---------- f16：みずうみ・まきばの おく・花ばたけ・川と はし（どれも よこ 2画面。水の 上は 歩かない） ---------- */
    lake: wildArea('lake', {
      title:'みずうみ', walk:{x0:6, x1:282, y0:104, y1:172},
      map:['wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'aaaaaaaaaaaaaaaaaa', '..................', '..pppppppppppppp..', '...............p..', '...............p..'],
      exits:[{to:'deepwood', rect:[236, 164, 260, 176], at:{x:248, y:175}, spawn:{x:248, y:60, dir:'f'}, arrow:['s', 243, 165]}],
      labels:[['もりの おく', 222, 172, 4.2, '#27500a'], ['さんばし', 146, 98, 3.8, '#7a4826']],
      fish:{r:[0, 0, 288, 96], x0:14, x1:274, stand:106, bob:82, face:'b'},
      draw(put, F, t){
        put('pier', 112, 58, 60); put('boat', 36 + Math.round(Math.sin(t * .6) * 3), 40, 50);
        [[190, 28], [232, 54], [70, 70]].forEach((u, i) => put('duck' + (Math.floor(t / .5 + i) % 2), u[0] + Math.round(Math.sin(t * .4 + i * 2) * 5), u[1], u[1] + 8, i === 1));
        [[20, 20], [84, 14], [150, 44], [206, 12], [262, 34], [168, 74], [250, 78], [30, 66]].forEach(l => put('lily', l[0], l[1], 2));
        [[8, 90], [58, 92], [98, 90], [140, 92], [204, 90], [240, 92], [276, 90]].forEach(r => put('reed', r[0], r[1], 104));
        put('tree', 0, 112); put('tree', 196, 132); put('bush', 52, 150); put('bench', 150, 150); put('pine', 266, 80); put('stump', 226, 112);
        put('fl_3', 76, 118); put('fl_5', 120, 160); put('fl_0', 176, 122); put('fl_8', 236, 152); put('fl_1', 30, 126);
      },
      things:[{id:'pier', r:[108, 56, 134, 104], to:{x:121, y:106, face:'b'}}, {id:'boat', r:[30, 34, 72, 58], to:{x:52, y:106, face:'b'}}, {id:'lbench', r:[148, 146, 168, 162], to:{x:158, y:168, face:'b'}}]
    }),
    ranch: wildArea('ranch', {
      title:'まきばの おく', walk:{x0:6, x1:282, y0:44, y1:172},
      map:['.................p', '.................p', '.................p', '..pppppppppppppppp', '..................', '..................', '..................', '..................', '..www.............', '..www.............', '..................'],
      exits:[{to:'pasture', rect:[262, 0, 288, 46], at:{x:278, y:3}, spawn:{x:118, y:158, dir:'b'}, arrow:['n', 273, 24]}],
      labels:[['まきば', 252, 30, 4.2, '#7a4826']],
      draw(put, F, t){
        for (let x = 0; x < 256; x += 16) put('fence_h', x, 8, 20);
        put('windmill' + (Math.floor(t / .35) % 2), 4, -6); put('tree', 84, 6); put('tree', 200, 8); put('bush', 150, 30); put('scarecrow', 230, 56);
        [[40, 76], [62, 80], [150, 116], [236, 136], [256, 140]].forEach(h => put('hay', h[0], h[1]));
        [[104, 96, 0], [196, 88, 1]].forEach((a, i) => put('cow' + (Math.floor(t / .9 + i) % 2), a[0], a[1], a[1] + 16, !!a[2]));
        [[104, 130, 0], [168, 148, 1], [226, 98, 0]].forEach((a, i) => put('sheep' + (Math.floor(t / .7 + i) % 2), a[0], a[1], a[1] + 13, !!a[2]));
        put('lily', 40, 136); put('reed', 28, 124, 136); put('fl_4', 110, 70); put('fl_6', 180, 124); put('fl_2', 270, 110); put('fl_9', 20, 166); put('fl_7', 140, 160);
      },
      things:[{id:'cow', r:[102, 92, 130, 114], to:{x:116, y:120, face:'b'}}, {id:'cow', r:[194, 84, 222, 106], to:{x:208, y:112, face:'b'}}, {id:'sheep', r:[102, 126, 126, 146], to:{x:114, y:152, face:'b'}},
        {id:'sheep', r:[166, 144, 190, 164], to:{x:178, y:168, face:'b'}}, {id:'sheep', r:[224, 94, 248, 114], to:{x:236, y:120, face:'b'}}, {id:'hay', r:[38, 72, 84, 98], to:{x:60, y:104, face:'b'}},
        {id:'windmill', r:[4, 0, 38, 44], to:{x:21, y:52, face:'b'}}, {id:'pond', r:[32, 128, 80, 160], to:{x:56, y:124, face:'f'}}]
    }),
    flower: wildArea('flower', {
      title:'花ばたけ', walk:{x0:6, x1:282, y0:44, y1:172},
      map:['..................', '..................', '..................', '.......sssss......', '.......sssss......', '.......sssss......', '.........p........', '.........p........', '.........p........', '.........p........', '.........p........'],
      exits:[{to:'hill', rect:[140, 164, 164, 176], at:{x:152, y:175}, spawn:{x:148, y:52, dir:'f'}, arrow:['s', 147, 165]}],
      labels:[['はなのおか', 190, 172, 4.2, '#7a4826']],
      draw(put, F, t){
        put('fountain' + (Math.floor(t / .4) % 2), 136, 50); put('tree', 4, 2); put('tree', 250, 2); put('hive', 40, 30, 54); put('hive', 232, 30, 54); put('bench', 96, 60); put('bench', 190, 60);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { put('flowerbed', 8 + k * 38, 84 + r * 22, 84 + r * 22 + 6); put('flowerbed', 172 + k * 38, 84 + r * 22, 84 + r * 22 + 6); }
        [[70, 40, 0], [210, 44, 2], [100, 130, 4], [200, 110, 1]].forEach(b => put('bfly' + (Math.floor(t / .18) % 2), b[0] + Math.round(Math.cos(t * .9 + b[2]) * 10), b[1] + Math.round(Math.sin(t * 1.5 + b[2]) * 6), 400));
        put('fl_0', 128, 30); put('fl_6', 172, 30); put('fl_3', 150, 96);
      },
      things:[{id:'fountain', r:[136, 50, 168, 80], to:{x:152, y:88, face:'b'}}, {id:'fbench', r:[94, 58, 114, 74], to:{x:104, y:80, face:'b'}}, {id:'fbed', r:[8, 84, 118, 162], to:{x:124, y:120, face:'s'}}, {id:'fbed', r:[172, 84, 282, 162], to:{x:166, y:120, face:'s'}}]
    }),
    river: wildArea('river', {
      title:'川と はし', walk:{x0:6, x1:282, y0:44, y1:108},
      map:['....p.............', '....p.............', '....p.............', '....pppppppppppppp', '..................', '..................', '..................', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww'],
      exits:[{to:'forest', rect:[58, 0, 90, 46], at:{x:72, y:3}, spawn:{x:72, y:158, dir:'b'}, arrow:['n', 67, 24]}],
      labels:[['もり', 96, 30, 4.2, '#7a4826'], ['はし', 240, 100, 4.4, '#7a4826']],
      fish:{r:[0, 114, 288, 176], x0:14, x1:216, stand:106, bob:130, face:'f'},
      draw(put, F, t){
        put('bridge', 226, 104, 112);
        [[0, -4], [24, 2], [104, -6], [132, 0], [160, -4], [196, 2], [264, -6]].forEach(p => put('pine', p[0], p[1]));
        put('bush', 30, 60); put('stump', 190, 60); put('bucket', 128, 96); put('bush', 250, 70);
        [[14, 104], [66, 106], [102, 104], [146, 106], [196, 104], [262, 106]].forEach(r => put('reed', r[0], r[1], 112));
        [[50, 136], [120, 156], [180, 132], [20, 160]].forEach(k => put('rock', k[0], k[1], 114));
        put('lily', 90, 142); put('lily', 204, 158);
        put('fl_2', 60, 84); put('fl_5', 150, 76); put('fl_8', 210, 90); put('fl_1', 14, 80);
      },
      things:[{id:'bridge', r:[222, 100, 260, 176], to:{x:241, y:104, face:'f'}}, {id:'bucket', r:[124, 92, 142, 108], to:{x:133, y:108, face:'b'}}]
    }),
    beach: {
      title:'うみ', walk:{x0:6, x1:138, y0:24, y1:108},
      map:['....p....', '....p....', 'aaaaaaaaa', 'aaaaaaaaa', 'aaaaaaaaa', 'aaaaaaaaa', 'aaaaaaaaa', 'wwwwwwwww', 'wwwwwwwww', 'wwwwwwwww', 'wwwwwwwww'],
      exits:[{to:'farm', rect:[56, 0, 92, 14], at:{x:72, y:3}, spawn:{x:72, y:FOFF + 160, dir:'b'}, arrow:['n', 67, 1]},
        {to:'cape', rect:[131, 58, 144, 92], at:{x:142, y:76}, spawn:{x:8, y:76, dir:'s', flip:false}, arrow:['e', 133, 70], lock:'cape', gate:[122, 66]}],
      labels:[['はたけ', 100, 9, 4.2, '#7a4826'], ['つりば', 72, 134, 4.6, '#0c447c'], ['みさき', 126, 96, 4.2, '#7a4826']],
      under(){},
      objects(put, F, t, walk){
        put('palm', 4, 2); put('palm', 112, 0); put('bush', 28, 12); put('bucket', 88, 92);
        forageDraw(put, F, 'beach');
        V.npcs.forEach(n => { d(bx, 'shadow12', n.x - 6, n.y - 3); put(FarmTalk.PEOPLE[n.id].sprite + (n.mv ? 1 + walk : 0), n.x - 8, n.y - 20, n.y); });
      },
      over(c, F, t, bob){ fishingDraw(c, t, bob, 72, 132); V.npcs.forEach(n => { if (M.npcNew && M.npcNew(n.id)) d(c, 'bubble_ex', n.x - 5, n.y - 32 + bob); }); },
      hit(x, y, F){
        for (const n of V.npcs) if (Math.abs(x - n.x) < 10 && y > n.y - 22 && y < n.y + 4) return beside({type:'npc', id:n.id}, n, 20);
        const pet = petHit(x, y, F); if (pet) return pet;
        const fo = forageHit(x, y, F, 'beach'); if (fo) return fo;
        if (y > 114) return {type:'fish', sea:true, to:{x:72, y:108, face:'f'}, fx:{x:72, y:128}};
        return null;
      }
    },
    cape: {
      title:'みさき', walk:{x0:6, x1:104, y0:62, y1:138},
      map:['.......ww', '.......ww', '.......ww', '.......ww', 'ppppp..ww', '....p..ww', '....p..ww', '.......ww', 'aaaaaaaww', 'wwwwwwwww', 'wwwwwwwww'],
      exits:[{to:'beach', rect:[0, 58, 13, 92], at:{x:2, y:76}, spawn:{x:134, y:76, dir:'s', flip:true}, arrow:['w', 1, 70]}],
      labels:[['うみ', 14, 96, 4.2, '#7a4826'], ['とうだい', 85, 30, 4.4, '#4b1528']],
      under(){},
      objects(put, F, t){
        put('lighthouse', 70, 34); put('bush', 6, 44); put('bush', 30, 36); put('palm', 2, 104, 142);
        d(bx, 'shadow12', KEEPER.x - 6, KEEPER.y - 3); put('npc_keep0', KEEPER.x - 8, KEEPER.y - 20, KEEPER.y);
      },
      over(c, F, t, bob){
        if (M.masterNew && M.masterNew()) d(c, 'bubble_ex', KEEPER.x - 5, KEEPER.y - 32 + bob);
        if (Math.floor(t / .6) % 2) { d(c, 'spark0', 76, 36); d(c, 'spark1', 90, 38); }
      },
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        if (Math.abs(x - KEEPER.x) < 10 && y > KEEPER.y - 22 && y < KEEPER.y + 4) return beside({type:'keeper'}, KEEPER, 20);
        if (inR(x, y, 70, 34, 100, 96)) return {type:'thing', id:'lighthouse', to:{x:85, y:104, face:'b'}, fx:{x:85, y:60}};
        return null;
      }
    },
    /* ---------- f12：どうくつ（やまから）。岩を ハンマーで こわすと こうせきが 出る ---------- */
    cave: {
      title:'どうくつ', walk:{x0:8, x1:136, y0:56, y1:170}, indoor:true,
      map:['CCCCCCCCC', 'CCCCCCCCC', 'CCCCCCCCC', 'ccccccccc', 'ccccccccc', 'ccccccccc', 'ccccccccc', 'ccccccccc', 'ccccccccc', 'ccccccccc', 'ccccccccc'],
      exits:[{to:'mountain', rect:[56, 164, 88, 176], at:{x:72, y:174}, spawn:{x:18, y:80, dir:'f'}, arrow:['s', 67, 165]}],
      labels:[['やま', 72, 162, 4.2, '#e9e2d2']],
      under(){},
      objects(put, F, t){
        FarmLogic.mineLeft(F).forEach(m => put(F.mineHp[m.id] !== undefined ? 'junk_bigrock1' : 'junk_bigrock0', m.x - 8, m.y - 13, m.y));
        put('lamp', 22, 30); put('lamp', 114, 30);
      },
      over(c, F, t){ if (Math.floor(t / .5) % 2) FarmLogic.mineLeft(F).slice(0, 2).forEach(m => d(c, 'spark0', m.x + 2, m.y - 14)); },
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        for (const m of FarmLogic.mineLeft(F)) if (Math.abs(x - m.x) < 10 && y > m.y - 16 && y < m.y + 4) return {type:'mine', id:m.id, to:{x:m.x + (V.rio.x < m.x ? -13 : 13), y:m.y + 1, face:'s', ff:V.rio.x >= m.x}, fx:{x:m.x, y:m.y - 8}};
        return null;
      }
    },
    coop: {
      title:'とりごや', walk:{x0:8, x1:136, y0:50, y1:172}, indoor:true, map:ROOM('V', 'U', 'y'),
      exits:[DOOR('farm', {x:120, y:50, dir:'f'})], labels:[OUT_LABEL, ['ひよこを むかえる', 72, 24, 3.8, '#27500a']],
      under(c){ d(c, 'mat', 64, 170); },
      objects(put, F, t, walk){
        const n = FarmLogic.nestCount(F);
        [10, 59, 108].forEach((x, k) => put('nest' + Math.min(3, Math.floor(n / 3) + (k < n % 3 ? 1 : 0)), x, 26));
        put('board', 59, 3, 22); put('hay', 6, 140); put('sack', 120, 142); put('sack', 108, 148);
        drawHens(put, F, t, walk);
      },
      over(c, F, t, bob){ if (FarmLogic.nestCount(F) > 0) d(c, 'bubble_ex', 67, 14 + bob + 26); henHearts(c, F, t, bob); },
      hit(x, y, F){
        for (let i = 0; i < V.hens.length && !skipAnimals; i++) { const h = V.hens[i]; if (Math.abs(x - h.x) < 10 && y > h.y - 18 && y < h.y + 4) return beside({type:'hen', i}, h); }
        const pet = petHit(x, y, F); if (pet) return pet;
        if (inR(x, y, 8, 24, 136, 48)) return {type:'thing', id:'nest', to:{x:Math.max(20, Math.min(124, x)), y:54, face:'b'}, fx:{x:72, y:30}};
        if (inR(x, y, 56, 0, 88, 24)) return {type:'thing', id:'chickboard', to:{x:72, y:54, face:'b'}};
        return null;
      }
    },

    shed: {
      title:'しゅっかごや', walk:{x0:8, x1:136, y0:50, y1:172}, indoor:true, map:ROOM('W', 'B', 'f'),
      exits:[DOOR('farm', {x:89, y:54, dir:'f'})], labels:[OUT_LABEL, ['ねだん', 23, 30, 4.2, '#27500a'], ['きろく', 117, 60, 4.2, '#7a4826'], ['しゅっかばこ', 72, 68, 4.4, '#b0406a']],
      under(c){ d(c, 'mat', 64, 170); },
      objects(put){ put('board', 10, 3, 22); put('shipbox', 55, 32); put('desk', 104, 30); put('sack', 8, 136); put('sack', 22, 142); put('hay', 116, 138); },
      over(c, F, t, bob){ if (FarmLogic.sellValue(F) > 0) d(c, 'bubble_ex', 67, 18 + bob); },
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        if (inR(x, y, 52, 28, 92, 62)) return {type:'box', to:{x:72, y:72, face:'b'}, fx:{x:72, y:40}};
        if (inR(x, y, 6, 0, 40, 28)) return {type:'thing', id:'prices', to:{x:23, y:54, face:'b'}};
        if (inR(x, y, 100, 26, 134, 56)) return {type:'thing', id:'ledger', to:{x:117, y:62, face:'b'}};
        return null;
      }
    },

    barn: {
      title:'なや', walk:{x0:8, x1:136, y0:56, y1:172}, indoor:true, map:ROOM('V', 'U', 'y'),
      exits:[DOOR('pasture', {x:26, y:56, dir:'f'})], labels:[OUT_LABEL, ['どうぶつを むかえる', 72, 30, 4, '#27500a']],
      under(c){ d(c, 'mat', 64, 170); },
      objects(put, F, t, walk){
        put('board', 59, 3, 22); put('hay', 4, 30); put('hay', 120, 32); put('milkcan', 30, 32);
        put(FarmLogic.count(F.stall, 'wool') > 0 ? 'basket' : 'basket_e', 96, 38);
        V.barnA.forEach((a, i) => {
          const fa = F.barn[i]; if (!fa) return;
          d(bx, 'shadow12', a.x - 6, a.y - 3);
          if (fa.baby > 0) put(fa.kind + 'b' + (a.mv ? walk : 0), a.x - 8, a.y - 10, a.y, a.flip);   /* f12：赤ちゃん */
          else if (fa.kind === 'cow') put('cow' + (a.mv ? walk : 0), a.x - 12, a.y - 16, a.y, a.flip);
          else put('sheep' + (a.mv ? walk : 0), a.x - 10, a.y - 13, a.y, a.flip);
        });
      },
      over(c, F, t, bob){
        if (FarmLogic.count(F.stall, 'milk') > 0) d(c, 'bubble_ex', 31, 20 + bob);
        if (FarmLogic.count(F.stall, 'wool') > 0) d(c, 'bubble_ex', 99, 26 + bob);
        const today = M.today();
        V.barnA.forEach((a, i) => { const fa = F.barn[i]; if (fa && fa.pet !== today && Math.floor(t / 1.1 + i) % 3 === 0) d(c, 'heart_s', a.x - 4, a.y - 26 + bob); });
      },
      hit(x, y, F){
        for (let i = 0; i < V.barnA.length && !skipAnimals; i++) { const a = V.barnA[i]; if (Math.abs(x - a.x) < 13 && y > a.y - 18 && y < a.y + 4) { const h = beside({type:'barn', i}, a, 18); h.to.x = a.x + (V.rio.x < a.x ? -17 : 17); return h; } }
        const pet = petHit(x, y, F); if (pet) return pet;
        if (inR(x, y, 24, 28, 48, 52) || inR(x, y, 92, 32, 116, 54)) return {type:'thing', id:'stall', to:{x:72, y:60, face:'b'}, fx:{x:x < 72 ? 36 : 104, y:34}};
        if (inR(x, y, 52, 0, 92, 32)) return {type:'thing', id:'barnboard', to:{x:72, y:58, face:'b'}};
        return null;
      }
    },

    bakery: {
      title:'パンや', walk:{x0:8, x1:136, y0:76, y1:172}, indoor:true, map:ROOM('W', 'B', 't'),
      exits:[DOOR('village', {x:105, y:56, dir:'f'})], labels:[OUT_LABEL, ['ミミさん', 72, 80, 4, '#4b1528'], ['パン', 20, 54, 4.4, '#993c1d'], ['パン', 124, 54, 4.4, '#993c1d']],
      under(c){ d(c, 'mat', 64, 170); },
      objects(put){
        put('oven', 57, 0, 30); put('breadshelf', 4, 10); put('breadshelf', 108, 10);
        put('npc_bake0', 64, 30, 51); put('counter', 40, 50); put('table', 14, 116); put('table', 110, 116);
      },
      over(c, F, t, bob){ const o = F.order; if (!(o && o.date === M.today() && o.done)) d(c, 'bubble_ex', 67, 18 + bob); },
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        if (inR(x, y, 38, 26, 106, 74)) return {type:'thing', id:'baker', to:{x:72, y:80, face:'b'}, fx:{x:72, y:28}};
        if (inR(x, y, 2, 8, 38, 50) || inR(x, y, 106, 8, 142, 50)) return {type:'thing', id:'breadshelf', to:{x:x < 72 ? 22 : 122, y:78, face:'b'}};
        return null;
      }
    },

    bookshop: {
      title:'ほんや', walk:{x0:8, x1:136, y0:52, y1:172}, indoor:true, map:ROOM('W', 'B', 'f'),
      exits:[DOOR('village', {x:54, y:172, dir:'f'})], labels:[OUT_LABEL, ['モリじいさん', 72, 92, 4, '#4b1528'], ['えほん', 30, 50, 4.4, '#3c3489'], ['まめちしき ノート', 26, 142, 4, '#7a4826']],
      under(c){ d(c, 'rug', 82, 112); d(c, 'mat', 64, 170); },
      objects(put){
        [4, 30, 90, 116].forEach(x => put('bookshelf', x, 10));
        put('npc_book0', 64, 42, 63); put('counter', 40, 62); put('desk', 12, 112); put('lamp', 126, 104);
      },
      over(){},
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        if (inR(x, y, 38, 38, 106, 86)) return {type:'thing', id:'bookman', to:{x:72, y:92, face:'b'}, fx:{x:72, y:40}};
        if (inR(x, y, 2, 8, 56, 48) || inR(x, y, 88, 8, 142, 48)) return {type:'thing', id:'books', to:{x:x < 72 ? 30 : 114, y:54, face:'b'}};
        if (inR(x, y, 8, 108, 42, 136)) return {type:'thing', id:'notebook', to:{x:26, y:142, face:'b'}};
        return null;
      }
    },

    home: {
      title:'リオの へや', walk:{x0:8, x1:136, y0:46, y1:172}, indoor:true,
      map:['WWWWWWWWW', 'BBBBBBBBB', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff', 'fffffffff'],
      exits:[DOOR('farm', {x:24, y:57, dir:'f'})], labels:[OUT_LABEL],
      under(c){ d(c, 'rug', 49, 86); d(c, 'mat', 64, 170); },
      objects(put){
        put('window', 62, 5, 20); put('calendar', 98, 8, 20);
        put('bed', 6, 24); put('bookshelf', 114, 12); put('table', 62, 28); put('backpack', 118, 136); put('petbed', 12, 142);
        if (M.farm().house >= 2) put('stove', 34, 16);   /* f12：いえを 大きくすると キッチン */
      },
      over(){},
      hit(x, y, F){
        const pet = petHit(x, y, F); if (pet) return pet;
        if (F.house >= 2 && inR(x, y, 34, 14, 60, 50)) return {type:'thing', id:'kitchen', to:{x:47, y:54, face:'b'}, fx:{x:47, y:30}};
        if (inR(x, y, 6, 24, 30, 60)) return {type:'thing', id:'bed', to:{x:38, y:58, face:'s', ff:true}};
        if (inR(x, y, 112, 10, 140, 48)) return {type:'thing', id:'bookshelf', to:{x:126, y:52, face:'b'}};
        if (inR(x, y, 94, 4, 112, 26)) return {type:'thing', id:'calendar', to:{x:103, y:48, face:'b'}};
        if (inR(x, y, 114, 132, 136, 154)) return {type:'thing', id:'backpack', to:{x:108, y:150, face:'s', ff:false}};
        if (inR(x, y, 58, 2, 86, 24)) return {type:'thing', id:'window', to:{x:72, y:54, face:'b'}};
        if (inR(x, y, 60, 26, 84, 52)) return {type:'thing', id:'table', to:{x:72, y:56, face:'b'}};
        if (inR(x, y, 10, 138, 30, 154)) return {type:'thing', id:'petbed', to:{x:38, y:152, face:'s', ff:true}};
        return null;
      }
    }
  };

  function petHit(x, y, F){
    const p = V.pet;
    if (!skipAnimals && F.pet && Math.abs(x - p.x) < 10 && y > p.y - 18 && y < p.y + 4) return beside({type:'pet'}, p);
    return null;
  }
  /* 相手のとなりに立つ */
  function beside(h, e, up){
    const left = V.rio.x < e.x;
    h.ent = e; h.to = {x:e.x + (left ? -13 : 13), y:e.y + 1, face:'s', ff:!left}; h.fx = {x:e.x, y:e.y - (up || 14)};
    return h;
  }

  function size(){
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1, cw = Math.min(cv.parentElement.clientWidth || 320, 576);
    k = Math.max(2, Math.floor(cw * dpr / W));
    cv.width = W * k; cv.height = H * k;
    cv.style.width = (W * k / dpr) + 'px'; cv.style.height = (H * k / dpr) + 'px';
  }

  function newHen(i){ return {x:YARD.x0 + 4 + i * 12, y:YARD.y0 + 6 + (i % 2) * 6, tx:0, ty:0, mv:false, wait:1 + i * .7, flip:false, peck:0}; }
  const NPC_HOME = {
    bake:{x:112, y:60, x0:100, x1:118, y0:57, y1:62, sp:12},
    book:{x:56, y:150, x0:52, x1:60, y0:142, y1:156, sp:8},
    trav:{x:104, y:96, x0:94, x1:126, y0:84, y1:98, sp:14},
    kid:{x:32, y:92, x0:20, x1:50, y0:70, y1:108, sp:34},
    /* f10：あたらしい村の人（むらの東と、うみ） */
    mayor:{x:182, y:62, x0:170, x1:198, y0:57, y1:66, sp:8},
    zakka:{x:250, y:62, x0:238, x1:264, y0:57, y1:64, sp:10},
    smith:{x:222, y:152, x0:210, x1:230, y0:142, y1:160, sp:8},
    fisher:{area:'beach', x:116, y:98, x0:100, x1:130, y0:86, y1:104, sp:10}
  };
  /* f15：たびびと（trav）は 日に よって あたらしい フィールドに 立つ（M.travArea が 場所を きめる） */
  const TRAV_SPOT = {orchard:{x:226, y:122, x0:208, x1:246, y0:116, y1:126, sp:12}, deepwood:{x:176, y:118, x0:156, x1:200, y0:114, y1:124, sp:12}, westtown:{x:110, y:78, x0:92, x1:140, y0:70, y1:86, sp:12},
    lake:{x:200, y:118, x0:180, x1:226, y0:112, y1:124, sp:12}, ranch:{x:150, y:74, x0:130, x1:180, y0:66, y1:82, sp:12}, flower:{x:152, y:106, x0:146, x1:160, y0:96, y1:120, sp:10}, river:{x:160, y:76, x0:140, x1:184, y0:68, y1:86, sp:12}};
  const homeOf = id => { if (id === 'trav' && M && M.travArea) { const a = M.travArea(); if (TRAV_SPOT[a]) return Object.assign({area:a}, TRAV_SPOT[a]); } return NPC_HOME[id]; };
  function refresh(){
    if (!V) return;
    const F = M.farm(), fl = M.flowers();
    V.fl = [];
    if (V.area === 'hill') {
      const n = FarmLogic.meadowFlowers(fl.grad, fl.total, HILL.length);
      let i = 0;
      for (; i < n; i++) V.fl.push({x:HILL[i].x, y:HILL[i].y, n:i, kind:'fl_' + (Math.floor(jit(i * 7 + 3, 10)) % 10)});
      for (let b = 0; b < Math.min(12, fl.hold) && i < HILL.length; b++, i++) V.fl.push({x:HILL[i].x, y:HILL[i].y, n:i, kind:'fl_bud'});
      for (let b = 0; b < Math.min(12, fl.redo) && i < HILL.length; b++, i++) V.fl.push({x:HILL[i].x, y:HILL[i].y, n:i, kind:'fl_sprout'});
      V.fl.sort((a, b) => a.y - b.y);
    }
    V.weeds = M.weeds();
    while (V.hens.length < F.hens.length) V.hens.push(newHen(V.hens.length));
    V.hens.length = F.hens.length;
    if (V.area === 'barn') { while (V.barnA.length < F.barn.length) { const i = V.barnA.length; V.barnA.push({x:36 + i * 26, y:100 + (i % 2) * 28, tx:0, ty:0, mv:false, wait:1 + i * .8, flip:i % 2 === 1}); } V.barnA.length = F.barn.length; }
  }
  function enter(area, sp){
    V.area = AREAS[area] ? area : 'farm';
    const r = V.rio, wk = AREAS[V.area].walk;
    r.x = sp.x; r.y = sp.y; r.dir = sp.dir || 'f'; r.flip = !!sp.flip; r.mv = false; r.cb = null; V.q = [];
    V.pet.x = Math.max(wk.x0, Math.min(wk.x1, r.x + (r.x > 72 ? -14 : 14))); V.pet.y = Math.max(wk.y0 + 6, Math.min(wk.y1, r.y + 4)); V.pet.mv = false; V.pet.next = 2; V.pet.idle = 0;
    V.npcs = Object.keys(NPC_HOME).filter(id => (homeOf(id).area || 'village') === V.area).map((id, i) => ({id, x:homeOf(id).x, y:homeOf(id).y, tx:0, ty:0, mv:false, wait:1 + i, flip:false}));
    V.ducks = V.area === 'pasture' ? [{x:40, y:124, tx:0, ty:0, mv:false, wait:1, flip:false}, {x:70, y:136, tx:0, ty:0, mv:false, wait:2.4, flip:true}] : [];
    V.bf = V.area === 'hill' ? [{a:0, r:26, cx:70, cy:92, sp:.8}, {a:2, r:18, cx:98, cy:128, sp:-1.1}, {a:4, r:14, cx:44, cy:140, sp:1.3}] : [];
    V.fx = []; V.texts = []; V.fishing = null; V.title = {text:AREAS[V.area].title, age:0};
    V.barnA = []; V.hens = [];
    if (V.area === 'coop') { const F = M.farm(); F.hens.forEach((h, i) => V.hens.push({x:34 + i * 36, y:100 + (i % 2) * 24, tx:0, ty:0, mv:false, wait:1 + i * .7, flip:false, peck:0})); }
    refresh();
  }

  function mount(canvas, model, tapFn, opt){
    const from = (opt && opt.reset) ? null : keep;
    stop();
    cv = canvas; ctx = cv.getContext('2d'); M = model; onTap = tapFn;
    buf = document.createElement('canvas'); buf.width = W; buf.height = H; bx = buf.getContext('2d');
    V = {t:0, area:'farm', rio:{x:76, y:132, dir:'f', flip:false, mv:false, tx:0, ty:0, cb:null, face:'f'},
      pet:{x:58, y:150, mv:false, tx:0, ty:0, idle:0, flip:false, next:2},
      hens:[], npcs:[], ducks:[], barnA:[], fx:[], texts:[], fl:[], bf:[], weeds:0, q:[], fade:null, title:null, fishing:null, tool:null};
    enter(from ? from.area : 'farm', from ? {x:from.x, y:from.y, dir:'f'} : {x:76, y:132, dir:'f'});
    if (from) V.title = null;
    size();
    cv.addEventListener('pointerdown', pointer);
    resizeH = () => size(); window.addEventListener('resize', resizeH);
    last = 0; raf = requestAnimationFrame(loop);
  }
  function stop(){
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (cv) cv.removeEventListener('pointerdown', pointer);
    if (resizeH) window.removeEventListener('resize', resizeH);
    if (V && !V.placed) { const wk = AREAS[V.area].walk; keep = {area:V.area, x:Math.max(wk.x0, Math.min(wk.x1, V.rio.x)), y:Math.max(wk.y0, Math.min(wk.y1, V.rio.y))}; }
    cv = null; V = null; resizeH = null;
  }
  function loop(ts){
    if (!cv) return;
    raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(.08, (ts - last) / 1000) : 0; last = ts;
    if (!imgOk) return;
    step(dt); if (V) frame();
  }

  /* ---------- うごき ---------- */
  function moveTo(e, sp, dt){
    const dx = e.tx - e.x, dy = e.ty - e.y, dist = Math.hypot(dx, dy), s = sp * dt;
    if (dist <= s || dist < .01) { e.x = e.tx; e.y = e.ty; return true; }
    e.x += dx / dist * s; e.y += dy / dist * s;
    if (Math.abs(dx) > .3) e.flip = dx < 0;
    return false;
  }
  function wander(e, box, sp, dt, pause){
    if (e.mv) { if (moveTo(e, sp, dt)) { e.mv = false; e.wait = pause[0] + Math.random() * pause[1]; return true; } }
    else { e.wait -= dt; if (e.wait <= 0) { e.tx = box.x0 + Math.random() * (box.x1 - box.x0); e.ty = box.y0 + Math.random() * (box.y1 - box.y0); e.mv = true; } }
    return false;
  }
  function step(dt){
    V.t += dt;
    const F = M.farm(), r = V.rio;
    if (V.title) { V.title.age += dt; if (V.title.age > 2) V.title = null; }
    if (V.fade) {
      const f = V.fade; f.age += dt;
      if (!f.done && f.age >= f.dur / 2) { f.done = true; enter(f.to, f.spawn); if (M.onArea) M.onArea(V.area); }
      if (f.age >= f.dur) V.fade = null;
    }
    if (!V) return;
    if (r.mv) {
      const dx = r.tx - r.x, dy = r.ty - r.y;
      if (Math.abs(dx) > Math.abs(dy) * 1.1) r.dir = 's'; else if (Math.abs(dy) > .5) r.dir = dy < 0 ? 'b' : 'f';
      if (moveTo(r, 110, dt)) {
        r.mv = false; if (r.face) { r.dir = r.face; if (r.faceFlip != null) r.flip = r.faceFlip; }
        const cb = r.cb; r.cb = null; if (cb) cb();
        if (V && !r.mv && !V.fade && V.q.length) { const n = V.q.shift(); start(n.h, n.cb); }
      }
    }
    if (!V) return;
    /* ペット：リオからはなれると ついてくる。ときどき近くをさんぽ */
    const p = V.pet, wk = AREAS[V.area].walk;
    if (F.pet) {
      const far = Math.hypot(r.x - p.x, r.y - p.y);
      if (!p.mv && far > 30) { p.tx = Math.max(wk.x0, Math.min(wk.x1, r.x + (p.x < r.x ? -13 : 13))); p.ty = Math.max(wk.y0, Math.min(wk.y1, r.y + 3)); p.mv = true; }
      if (!p.mv) {
        p.idle += dt; p.next -= dt;
        if (p.next <= 0) { p.next = 3 + Math.random() * 4; p.tx = Math.max(wk.x0, Math.min(wk.x1, r.x + (Math.random() * 44 - 22))); p.ty = Math.max(wk.y0 + 6, Math.min(wk.y1, r.y + (Math.random() * 24 - 8))); p.mv = true; }
      } else if (moveTo(p, far > 46 ? 70 : 34, dt)) { p.mv = false; p.idle = 0; }
    }
    V.hens.forEach((h, i) => {
      const adult = F.hens[i] && FarmLogic.isAdult(F.hens[i]);
      if (h.peck > 0 && !h.mv) h.peck -= dt;
      if (wander(h, V.area === 'coop' ? YARD_IN : YARD, adult ? 13 : 22, dt, [.8, 3])) h.peck = adult && Math.random() < .6 ? 1 + Math.random() : 0;
    });
    V.npcs.forEach(n => { const hm = homeOf(n.id); wander(n, hm, hm.sp, dt, n.id === 'kid' ? [.4, 1.2] : [2.5, 4]); });
    V.ducks.forEach(u => wander(u, {x0:28, x1:86, y0:112, y1:146}, 9, dt, [1, 3]));
    V.barnA.forEach((a, i) => wander(a, BARN_BOX, F.barn[i] && F.barn[i].kind === 'cow' ? 9 : 12, dt, [2, 4]));
    V.bf.forEach(b => { b.a += dt * b.sp; });
    if (V.tool && (V.tool.age += dt) >= V.tool.dur) V.tool = null;
    V.fx = V.fx.filter(f => (f.age += dt) < f.dur);
    V.texts = V.texts.filter(f => (f.age += dt) < f.dur);
  }

  /* ---------- f9：ひろいもの（もり・うみ）・うみの つり・とびら ---------- */
  const KEEPER = {x:40, y:112};
  function forageDraw(put, F, area){
    FarmLogic.forageLeft(F, area).forEach(s => { if (!s.tree) put('i_' + FarmLogic.forageItem(F, s), s.x - 8, s.y - 13, s.y); });   /* tree＝木に なっている（木の 絵で 見せる） */
  }
  function forageHit(x, y, F, area){
    for (const s of FarmLogic.forageLeft(F, area)) if (Math.abs(x - s.x) < 10 && y > s.y - 16 && y < s.y + 4) return {type:'forage', area, id:s.id, to:{x:s.x, y:s.y + 12, face:'b'}, fx:{x:s.x, y:s.y - 6}};
    return null;
  }
  function fishingDraw(c, t, bob, bx2, by0){
    const f = V.fishing; if (!f) return;
    const r = V.rio, by = by0 + (f.state === 'bite' ? (Math.floor(t / .12) % 2) * 2 : (Math.sin(t * 3) > 0 ? 1 : 0));
    c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.moveTo(r.x + 5.5, r.y - 14.5); c.lineTo(bx2 + .5, by + 1.5); c.stroke();
    c.strokeStyle = '#7a4826'; c.beginPath(); c.moveTo(r.x + 3.5, r.y - 8.5); c.lineTo(r.x + 5.5, r.y - 15.5); c.stroke();
    d(c, 'bobber', bx2 - 4, by - 2);
    if (f.state === 'bite') { d(c, 'bubble_ex', bx2 - 5, by - 16 + bob); d(c, 'spark' + (Math.floor(t / .12) % 2), bx2 - 12, by - 2); d(c, 'spark' + (Math.floor(t / .12 + 1) % 2), bx2 + 5, by - 1); }
  }
  const locked = e => !!(e.lock && M.locked && M.locked(e.lock));   /* まだ ひらいていない とびら */

  /* ---------- ガイド（f7）：「つぎは これ！」の矢印。目あてが この場所に あれば その上に、べつの場所なら そこへ行く出口に出す ---------- */
  const routes = {};
  function exitToward(from, to){
    const key = from + '>' + to + '|' + (M.lockSig ? M.lockSig() : ''); if (key in routes) return routes[key];
    const seen = {[from]:1}, queue = []; let found = null;
    AREAS[from].exits.forEach(e => { if (!seen[e.to] && !locked(e)) { seen[e.to] = 1; queue.push({first:e, at:e.to}); } });
    while (queue.length && !found) {
      const n = queue.shift();
      if (n.at === to) found = n.first;
      else AREAS[n.at].exits.forEach(e => { if (!seen[e.to] && !locked(e)) { seen[e.to] = 1; queue.push({first:n.first, at:e.to}); } });
    }
    return routes[key] = found;
  }
  /* もどり値：{dir 矢印の向き, x, y 矢印の先, aim 目あての中の点／exit 出口} */
  let skipAnimals = false;   /* 矢印を タップしたときは、手前に どうぶつが いても 目あてを 先に */
  function guideMark(){
    const g = M.guide ? M.guide() : null; if (!g || !g.area || !AREAS[g.area] || V.fade) return null;
    if (g.area === V.area) {
      if (g.npcId) { const n = (V.npcs || []).find(n => n.id === g.npcId); return n ? {dir:'s', x:n.x, y:n.y - 33, aim:{x:n.x, y:n.y - 10}} : null; }
      if (g.npc) { const n = (V.npcs || []).find(n => M.npcNew && M.npcNew(n.id)); return n ? {dir:'s', x:n.x, y:n.y - 33, aim:{x:n.x, y:n.y - 10}} : null; }
      return {dir:'s', x:g.x, y:g.y, aim:{x:g.x, y:g.y + (g.dy || 7)}};
    }
    const e = exitToward(V.area, g.area); if (!e) return null;
    if (!e.arrow) return {dir:'s', x:e.at.x, y:e.at.y - 18, exit:e};
    const a = e.arrow, dir = a[0];
    return dir === 'n' ? {dir, x:a[1] + 5, y:a[2] + 11, exit:e} : dir === 's' ? {dir, x:a[1] + 5, y:a[2] - 1, exit:e} : dir === 'e' ? {dir, x:a[1] - 1, y:a[2] + 5, exit:e} : {dir, x:a[1] + 11, y:a[2] + 5, exit:e};
  }
  /* 矢印の絵を タップしたら、目あてを タップしたのと 同じに する（下に 何が あっても 目あてが先）。
     目あての上に どうぶつが いて、そこを タップしたときも 目あてが先。矢印は ほかの物の上に かぶらない場所に出すこと */
  function guideHit(x, y){
    const gm = guideMark(); if (!gm) return null;
    const on = gm.dir === 's' ? inR(x, y, gm.x - 7, gm.y - 15, gm.x + 8, gm.y + 2) : gm.dir === 'n' ? inR(x, y, gm.x - 7, gm.y - 1, gm.x + 8, gm.y + 16)
      : gm.dir === 'e' ? inR(x, y, gm.x - 15, gm.y - 7, gm.x + 2, gm.y + 8) : inR(x, y, gm.x - 1, gm.y - 7, gm.x + 16, gm.y + 8);
    if (on && gm.exit) return {type:'exit', exit:gm.exit, to:gm.exit.at};
    if (gm.exit) return null;
    if (!on && !(GUIDE_ANIMAL[hit(x, y).type] && Math.abs(x - gm.aim.x) < 10 && Math.abs(y - gm.aim.y) < 10)) return null;
    skipAnimals = true; const h = hit(gm.aim.x, gm.aim.y); skipAnimals = false;
    return h;
  }
  const GUIDE_ANIMAL = {pet:1, hen:1, barn:1, duck:1};

  /* ---------- 描く ---------- */
  function frame(){
    const c = bx, F = M.farm(), t = V.t, walk = Math.floor(t / .14) % 2, A = AREAS[V.area];
    const cam = camera();
    c.setTransform(1, 0, 0, 1, -cam.x, -cam.y);   /* ここから下は 場所の中の ざひょうで かく */
    if (!grounds[V.area]) grounds[V.area] = buildGround(A.map);
    c.drawImage(grounds[V.area][Math.floor(t / .7) % 2], 0, 0);
    const env = (M.env && OUTDOOR[V.area]) ? M.env() : null;   /* f11：きせつと 天気（外だけ） */
    if (env && env.season > 0) { c.fillStyle = ['', 'rgba(255,236,150,.10)', 'rgba(214,120,40,.17)', 'rgba(236,244,255,.48)'][env.season]; c.fillRect(cam.x, cam.y, W, H); }
    A.under(c, F, t);
    const ob = [];
    const put = (name, x, y, base, flip) => { const a = ATLAS[name]; if (a) ob.push({name, x, y, base:base == null ? y + a[3] : base, flip}); };
    A.objects(put, F, t, walk);
    if (F.pet) {
      const p = V.pet, kd = F.pet.kind;
      d(c, 'shadow12', p.x - 6, p.y - 3);
      put(p.mv ? kd + walk : p.idle > 1.2 ? kd + '2' : kd + '0', p.x - 8, p.y - 16, p.y, p.flip);
    }
    const r = V.rio;
    d(c, 'shadow12', r.x - 6, r.y - 3);
    put(r.dir === 's' ? 'rio_s' + (r.mv ? walk : 1) : r.dir === 'b' ? 'rio_b' + (r.mv ? walk : 0) : 'rio_f' + (r.mv ? 1 + walk : 0), r.x - 8, r.y - 20, r.y, r.dir === 's' && r.flip);
    if (V.tool) { const tl = V.tool, down = tl.age > tl.dur * .45; put('t_' + tl.name + (down ? 1 : 0), r.x + (down ? 3 : 1), r.y - (down ? 17 : 30), r.y + 1); }
    ob.sort((a, b) => a.base - b.base);
    ob.forEach(o => d(c, o.name, o.x, o.y, o.flip));
    const bob = Math.sin(t * 4) > 0 ? -1 : 0;
    A.over(c, F, t, bob);
    if (F.pet && F.pet.pet !== M.today() && Math.floor(t / 1.3) % 3 === 0) d(c, 'heart_s', V.pet.x - 4, V.pet.y - 25 + bob);
    /* となりの場所への矢印 */
    const slide = Math.floor(t / .35) % 2;
    A.exits.forEach(e => { if (locked(e)) { if (e.gate) d(c, 'gate', e.gate[0], e.gate[1]); return; } if (e.arrow) { const a = e.arrow; d(c, 'arrow_' + a[0], a[1] + (a[0] === 'e' ? slide : a[0] === 'w' ? -slide : 0), a[2] + (a[0] === 's' ? slide : a[0] === 'n' ? -slide : 0)); } });
    let gm = guideMark();
    if (gm && (gm.x < cam.x + 2 || gm.x > cam.x + W - 2)) {   /* 目あてが 画面の外：はしに 矢印を出す */
      const east = gm.x > cam.x + W - 2;
      gm = {dir:east ? 'e' : 'w', x:east ? cam.x + W - 2 : cam.x + 2, y:Math.max(cam.y + 40, Math.min(cam.y + H - 30, gm.y)), far:true};
    }
    else if (gm && (gm.y < cam.y + 2 || gm.y > cam.y + H + 8)) {   /* f14：目あてが 上・下の 画面：行き来の やじるしを さす */
      const south = gm.y > cam.y + H;
      gm = south ? {dir:'s', x:72, y:cam.y + H - 13, far:true} : {dir:'n', x:72, y:cam.y + 14, far:true};
    }
    if (gm) {
      const hop = Math.sin(t * 7) > 0 ? 0 : 2;
      if (gm.dir === 's') d(c, 'guide_s', gm.x - 6, gm.y - 12 - hop); else if (gm.dir === 'n') d(c, 'guide_n', gm.x - 6, gm.y + hop);
      else if (gm.dir === 'e') d(c, 'guide_e', gm.x - 12 - hop, gm.y - 6); else d(c, 'guide_w', gm.x + hop, gm.y - 6);
    }
    V.fx.forEach(f => {
      const q = f.age / f.dur;
      c.globalAlpha = q > .7 ? Math.max(0, (1 - q) / .3) : 1;
      const name = f.anim ? f.anim[Math.floor(f.age / .12) % f.anim.length] : f.name, a = ATLAS[name];
      if (a) d(c, name, f.x - a[2] / 2 + (f.vx || 0) * f.age, f.y - a[3] / 2 + (f.vy || 0) * f.age);
      c.globalAlpha = 1;
    });
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (env && env.season >= 0) weatherDraw(c, t, env);
    if (M.night && M.night()) { c.fillStyle = OUTDOOR[V.area] ? 'rgba(22,26,84,.42)' : 'rgba(22,26,84,.24)'; c.fillRect(0, 0, W, H); }   /* f13：ねた あとは よる */
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, W * k, H * k);
    /* 文字は拡大したあとの画面に、なめらかに描く */
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const label = (s, x, y, px, col) => { ctx.font = `700 ${Math.round(px * k)}px 'M PLUS Rounded 1c', system-ui, sans-serif`; ctx.lineWidth = Math.max(2, k * .9); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.strokeText(s, (x - cam.x) * k, (y - cam.y) * k); ctx.fillStyle = col; ctx.fillText(s, (x - cam.x) * k, (y - cam.y) * k); };
    A.labels.forEach(l => label(l[0], l[1], l[2], l[3], l[4]));
    if (V.area === 'hill') { const fl = M.flowers(); label(`さいた花 ${fl.grad}`, 55, 76, 4.4, '#b0406a'); }
    if (V.npcs.length) V.npcs.forEach(n => label(FarmTalk.PEOPLE[n.id].name, n.x, Math.min(173, n.y + 7), 3.8, '#4b1528'));
    if (V.area === 'barn') V.barnA.forEach((a, i) => { const fa = F.barn[i]; if (fa) label(`${fa.name} ♥${fa.heart}`, a.x, Math.min(173, a.y + 7), 3.8, '#4b1528'); });
    if (V.area === 'coop') V.hens.forEach((h, i) => { const fh = F.hens[i]; if (fh) label(`${fh.name} ♥${fh.heart}`, h.x, Math.min(173, h.y + 7), 3.8, '#4b1528'); });
    if (gm) {
      const gx = Math.max(cam.x + 22, Math.min(cam.x + 122, gm.dir === 'e' ? gm.x - 8 : gm.dir === 'w' ? gm.x + 8 : gm.x));
      const gy = gm.dir === 'n' ? gm.y + 21 : gm.dir === 's' ? (gm.y - 17 < 6 ? gm.y + 7 : gm.y - 17) : gm.y - 10;
      label('つぎは これ！', gx, gy, 4.6, '#993c1d');
    }
    V.texts.forEach(f => { ctx.globalAlpha = f.age > f.dur - .3 ? Math.max(0, (f.dur - f.age) / .3) : 1; label(f.text, f.x, f.y - f.age * 12, f.px || 7, f.col || '#b7791f'); ctx.globalAlpha = 1; });
    if (V.title) { ctx.globalAlpha = V.title.age > 1.5 ? Math.max(0, (2 - V.title.age) / .5) : Math.min(1, V.title.age / .2); label(V.title.text, 72 + cam.x, 20 + cam.y, 9, '#4b1528'); ctx.globalAlpha = 1; }
    if (V.fade) { const f = V.fade, q = f.age / f.dur; ctx.fillStyle = `rgba(255,253,246,${Math.max(0, 1 - Math.abs(q - .5) * 2)})`; ctx.fillRect(0, 0, W * k, H * k); }
  }

  /* ---------- f11：きせつの ふるもの（はる 花びら／あき おちば／ふゆ 雪）と 雨 ---------- */
  const OUTDOOR = {farm:1, village:1, hill:1, pasture:1, field:1, mountain:1, forest:1, beach:1, cape:1, orchard:1, deepwood:1, westtown:1, lake:1, ranch:1, flower:1, river:1};
  function weatherDraw(c, t, env){
    const kind = env.weather === 'rain' ? 'rain' : env.weather === 'snow' ? 'snow' : ['petal', '', 'leaf', 'lite'][env.season];
    if (kind === 'rain') { c.fillStyle = 'rgba(50,70,120,.16)'; c.fillRect(0, 0, W, H); }
    if (!kind) return;
    const n = kind === 'rain' ? 38 : kind === 'snow' ? 34 : 12;
    for (let i = 0; i < n; i++) {
      const sp = kind === 'rain' ? 170 + (i % 4) * 20 : 12 + (i % 5) * 4;
      const y = ((i * 37) % H + t * sp) % H, x = (((i * 53 + 17) % W) + (kind === 'rain' ? -y * .22 : Math.sin(t * 1.2 + i) * 6) + W * 2) % W;
      c.fillStyle = kind === 'rain' ? 'rgba(150,190,255,.8)' : kind === 'petal' ? '#ff9fc4' : kind === 'leaf' ? (i % 2 ? '#e07a2c' : '#d9a81c') : '#ffffff';
      if (kind === 'rain') c.fillRect(x | 0, y | 0, 1, 4); else c.fillRect(x | 0, y | 0, 2, kind === 'leaf' ? 1 : 2);
    }
  }

  /* ---------- f10：カメラ。画面より 広い場所（size:[よこマス, たてマス]）では リオを 追いかける ---------- */
  function areaSize(){ const m = AREAS[V.area].map; return [m[0].length * 16, m.length * 16]; }
  function camera(peek){
    const s = areaSize(), r = V.rio;
    const pg = AREAS[V.area].pageY, fresh = !V.cam || V.cam.area !== V.area;
    let ty = Math.max(0, Math.min(s[1] - H, r.y - 96));
    if (pg) {   /* f14：たてに 画面ごと すべる（上の 画面と 下の 画面。さかいめで 行ったり来たり しないように 幅を もたせる） */
      let p = fresh ? (r.y >= pg ? 1 : 0) : (V.cam.page || 0);
      if (!peek) { if (p === 0 && r.y >= pg + 2) p = 1; else if (p === 1 && r.y <= pg - 6) p = 0; }
      ty = p * pg; if (!fresh) V.cam.page = p; else V.camPage0 = p;
    }
    const tx = Math.max(0, Math.min(s[0] - W, r.x - 72));
    if (fresh) V.cam = {area:V.area, x:tx, y:ty, page:V.camPage0 || 0};
    else if (!peek) {
      V.cam.x += (tx - V.cam.x) * .16; V.cam.y += (ty - V.cam.y) * .16;
      if (Math.abs(tx - V.cam.x) < .6) V.cam.x = tx; if (Math.abs(ty - V.cam.y) < .6) V.cam.y = ty;
    }
    return {x:Math.round(V.cam.x), y:Math.round(V.cam.y)};
  }

  /* ---------- タップ ---------- */
  function hit(x, y){
    const F = M.farm(), A = AREAS[V.area];
    const h = A.hit(x, y, F), ex = A.exits.find(e => inR(x, y, e.rect[0], e.rect[1], e.rect[2], e.rect[3]));
    if (h && !(ex && h.type === 'pet')) return h;   /* 出口の上に ペットが いても、出口が先（f9） */
    if (ex) return {type:'exit', exit:ex, to:ex.at};
    if (Math.abs(x - V.rio.x) < 9 && y > V.rio.y - 22 && y < V.rio.y + 3) return {type:'rio'};
    const wk = A.walk;
    return {type:'ground', to:{x:Math.max(wk.x0, Math.min(wk.x1, x)), y:Math.max(wk.y0, Math.min(wk.y1, y + 4))}};
  }
  function pointer(e){
    if (!cv || !V || V.fade) return;
    const rc = cv.getBoundingClientRect();
    const cm = camera(true);
    const x = (e.clientX - rc.left) / rc.width * W + cm.x, y = (e.clientY - rc.top) / rc.height * H + cm.y;
    e.preventDefault();
    const h = guideHit(x, y) || hit(x, y);
    if (h.type === 'exit' && locked(h.exit)) { if (onTap) onTap({type:'gate', area:h.exit.lock, to:{x:Math.max(8, Math.min(areaSize()[0] - 8, h.exit.at.x)), y:Math.max(20, Math.min(areaSize()[1] - 8, h.exit.at.y)), face:'b'}}); return; }
    if (h.type === 'exit') { V.q = []; V.rio.cb = null; start(h, () => travel(h.exit.to, h.exit.spawn)); if (onTap) onTap({type:'leaving', to:h.exit.to}); return; }
    if (onTap) onTap(h);
  }
  function travel(to, spawn){ if (V && !V.fade) { V.fade = {age:0, dur:.36, to, spawn, done:false}; V.q = []; } }
  /* リオが そこまで歩いて、ついたら cb を呼ぶ。歩いている間のタップは順番待ちにして、1つずつ行う（地面のタップは順番待ちを取り消す） */
  function go(h, cb){
    if (!V || V.fade) return;
    if (h.type === 'ground') { V.q = []; V.rio.cb = null; return start(h, cb); }
    if (V.rio.mv && V.rio.cb) { if (V.q.length < 12) V.q.push({h, cb}); return; }
    start(h, cb);
  }
  function start(h, cb){
    const r = V.rio, to = h.to || {x:r.x, y:r.y};
    if (h.ent) { h.ent.mv = false; h.ent.wait = 3; if (h.ent.peck != null) h.ent.peck = 0; if (h.ent.next != null) h.ent.next = 3; }
    r.tx = to.x; r.ty = to.y; r.cb = cb || null; r.face = to.face || 'f'; r.faceFlip = to.ff == null ? null : to.ff; r.mv = true;
  }
  const at = h => (h && h.fx) ? h.fx : (V ? {x:V.rio.x, y:V.rio.y - 22} : {x:72, y:88});
  function fx(o){ if (V) V.fx.push(Object.assign({age:0, dur:.8}, o)); }
  function text(s, x, y, col, px){ if (V) V.texts.push({text:s, x, y, col, px, age:0, dur:1.3}); }
  function sparkle(x, y, n){ for (let i = 0; i < (n || 3); i++) fx({anim:['spark0', 'spark1'], x:x + (Math.random() * 14 - 7), y:y + (Math.random() * 10 - 5), vy:-6, dur:.5 + Math.random() * .4, age:-i * .08}); }
  return {mount, stop, refresh, go, at, fx, text, sparkle, plotXY, travel,
    area:() => V ? V.area : (keep ? keep.area : 'farm'), forget(){ keep = null; }, active:() => !!V,
    /* 道具を1回 ふる（'hoe' くわ／'hammer' ハンマー／'sickle' かま／'axe' おの／'can' じょうろ） */
    swing(name){ if (V) V.tool = {name, age:0, dur:.34}; },
    /* つりの ようす（'wait' まっている／'bite' かかった／null なし） */
    fishing(state){ if (V) V.fishing = state ? {state} : null; },
    /* テスト用：今の中身と、ガイドの矢印の場所をのぞく */
    peek:() => V, guideMark:() => V ? guideMark() : null,
    /* 家の中やお店の画面から、牧場の決まった場所へもどす */
    place(area, x, y){ if (area === 'field') { area = 'farm'; y += FOFF; } keep = {area, x, y}; if (V) V.placed = true; }};   /* f14：'field' は ぼくじょうの 下の 画面 */   /* 牧場の画面を出したまま呼んでも、つぎの mount で その場所から始まる */
})();
