/* リオのぼくじょう：牧場の絵を動かす（ドット絵を canvas に描く）。
   牧場のデータは見るだけで、変えるのは farm-ui.js。場所の数字は「もとの大きさ（横144×縦176ドット）」での位置。 */
const FarmView = (() => {
  const W = 144, H = 176;
  const img = new Image(); let imgOk = false;
  img.onload = () => { imgOk = true; };
  img.src = 'img/atlas.png?v=' + (window.FARM_ASSET || '1');

  const PATH = [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [4, 0], [4, 1], [4, 2]];
  const WATER = [[6, 9], [7, 9], [8, 9], [6, 10], [7, 10], [8, 10]];
  const WEEDS = [[36, 142], [54, 154], [62, 132], [38, 160], [20, 118], [66, 160]];
  const YARD = {x0:104, x1:132, y0:54, y1:67};
  const MEADOW = {x:84, y:90, cols:8, rows:6, dx:6.6, dy:7.4};
  const SPOTS = MEADOW.cols * MEADOW.rows;
  const plotXY = i => { const c = i < 9 ? i % 3 : 3, r = i < 9 ? Math.floor(i / 3) : i - 9; return {x:4 + c * 16, y:70 + r * 16}; };
  /* 花が咲いていく順番（毎回同じ） */
  const ORDER = (() => { const a = []; for (let i = 0; i < SPOTS; i++) a.push(i); let s = 12345; for (let i = SPOTS - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  const jit = (n, m) => ((n * 2654435761 >>> 0) % 1000) / 1000 * m;

  let cv = null, ctx = null, buf = null, bx = null, ground = null, k = 2, raf = 0, last = 0, M = null, onTap = null, V = null, resizeH = null;

  function d(c, name, x, y, flip){
    const a = ATLAS[name]; if (!a) return;
    x = Math.round(x); y = Math.round(y);
    if (flip) { c.save(); c.translate(x + a[2], y); c.scale(-1, 1); c.drawImage(img, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); c.restore(); }
    else c.drawImage(img, a[0], a[1], a[2], a[3], x, y, a[2], a[3]);
  }
  const has = (list, x, y) => list.some(p => p[0] === x && p[1] === y);
  function buildGround(){
    ground = [0, 1].map(ph => {
      const g = document.createElement('canvas'); g.width = W; g.height = H; const c = g.getContext('2d');
      for (let ty = 0; ty < 11; ty++) for (let tx = 0; tx < 9; tx++) {
        const x = tx * 16, y = ty * 16, inMap = (a, b) => a >= 0 && a < 9 && b >= 0 && b < 11;
        const edges = list => [['n', 0, -1], ['s', 0, 1], ['w', -1, 0], ['e', 1, 0]].filter(e => inMap(tx + e[1], ty + e[2]) && !has(list, tx + e[1], ty + e[2])).map(e => e[0]);
        if (has(WATER, tx, ty)) { d(c, 'water' + ph, x, y); edges(WATER).forEach(s => d(c, 'shore_' + s, x, y)); }
        else if (has(PATH, tx, ty)) { d(c, 'path' + ((tx + ty) % 2), x, y); edges(PATH).forEach(s => d(c, 'fringe_' + s, x, y)); }
        else { const h = ((((tx + 3) * 73856093) ^ ((ty + 5) * 19349663)) >>> 0) % 11; d(c, 'grass' + (h < 5 ? 0 : h < 8 ? 1 : h < 10 ? 3 : 2), x, y); }
      }
      d(c, 'lily', 108, 156); d(c, 'lily', 128, 166);
      return g;
    });
  }

  function size(){
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1, cw = Math.min(cv.parentElement.clientWidth || 320, 576);
    k = Math.max(2, Math.floor(cw * dpr / W));
    cv.width = W * k; cv.height = H * k;
    cv.style.width = (W * k / dpr) + 'px'; cv.style.height = (H * k / dpr) + 'px';
  }

  function newHen(i){ return {x:YARD.x0 + 8 + i * 16, y:YARD.y0 + 6 + (i % 2) * 6, tx:0, ty:0, mv:false, wait:1 + i * .7, flip:false, peck:0}; }
  function refresh(){
    if (!V) return;
    const F = M.farm(), fl = M.flowers();
    V.fl = []; let i = 0;
    const n = FarmLogic.meadowFlowers(fl.grad, fl.total, SPOTS);
    for (; i < n; i++) V.fl.push({s:ORDER[i], kind:'fl_' + (ORDER[i] * 7 % 10)});
    for (let b = 0; b < Math.min(4, fl.hold) && i < SPOTS; b++, i++) V.fl.push({s:ORDER[i], kind:'fl_bud'});
    for (let b = 0; b < Math.min(4, fl.redo) && i < SPOTS; b++, i++) V.fl.push({s:ORDER[i], kind:'fl_sprout'});
    V.fl.sort((a, b) => a.s - b.s);
    V.weeds = M.weeds();
    while (V.hens.length < F.hens.length) V.hens.push(newHen(V.hens.length));
    V.hens.length = F.hens.length;
  }

  function mount(canvas, model, tapFn){
    stop();
    cv = canvas; ctx = cv.getContext('2d'); M = model; onTap = tapFn;
    buf = document.createElement('canvas'); buf.width = W; buf.height = H; bx = buf.getContext('2d');
    V = {t:0, rio:{x:76, y:132, dir:'f', flip:false, mv:false, tx:0, ty:0, cb:null, face:'f'},
      pet:{x:58, y:150, mv:false, tx:0, ty:0, idle:0, flip:false, next:2},
      hens:[], fx:[], texts:[], fl:[], weeds:0, q:[],
      bf:[{a:0, r:16, cx:112, cy:108, sp:.9}, {a:2, r:11, cx:124, cy:116, sp:-1.2}]};
    refresh(); size();
    cv.addEventListener('pointerdown', pointer);
    resizeH = () => size(); window.addEventListener('resize', resizeH);
    last = 0; raf = requestAnimationFrame(loop);
  }
  function stop(){
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (cv) cv.removeEventListener('pointerdown', pointer);
    if (resizeH) window.removeEventListener('resize', resizeH);
    cv = null; V = null; resizeH = null;
  }
  function loop(ts){
    if (!cv) return;
    raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(.08, (ts - last) / 1000) : 0; last = ts;
    if (!imgOk) return;
    if (!ground) buildGround();
    step(dt); frame();
  }

  /* ---------- うごき ---------- */
  function moveTo(e, sp, dt){
    const dx = e.tx - e.x, dy = e.ty - e.y, dist = Math.hypot(dx, dy), s = sp * dt;
    if (dist <= s || dist < .01) { e.x = e.tx; e.y = e.ty; return true; }
    e.x += dx / dist * s; e.y += dy / dist * s;
    if (Math.abs(dx) > .3) e.flip = dx < 0;
    return false;
  }
  function step(dt){
    V.t += dt;
    const F = M.farm(), r = V.rio;
    if (r.mv) {
      const dx = r.tx - r.x, dy = r.ty - r.y;
      if (Math.abs(dx) > Math.abs(dy) * 1.1) r.dir = 's'; else if (Math.abs(dy) > .5) r.dir = dy < 0 ? 'b' : 'f';
      if (moveTo(r, 110, dt)) { r.mv = false; if (r.face) { r.dir = r.face; if (r.faceFlip != null) r.flip = r.faceFlip; } const cb = r.cb; r.cb = null; if (cb) cb(); if (V && !r.mv && V.q.length) { const n = V.q.shift(); start(n.h, n.cb); } }
    }
    /* ペット：リオからはなれると ついてくる。ときどき近くをさんぽ */
    const p = V.pet;
    if (F.pet) {
      const far = Math.hypot(r.x - p.x, r.y - p.y);
      if (!p.mv && far > 30) { p.tx = r.x + (p.x < r.x ? -13 : 13); p.ty = Math.min(172, r.y + 3); p.mv = true; }
      if (!p.mv) {
        p.idle += dt; p.next -= dt;
        if (p.next <= 0) { p.next = 3 + Math.random() * 4; p.tx = Math.max(6, Math.min(138, r.x + (Math.random() * 44 - 22))); p.ty = Math.max(122, Math.min(172, r.y + (Math.random() * 24 - 8))); p.mv = true; }
      } else if (moveTo(p, far > 46 ? 70 : 34, dt)) { p.mv = false; p.idle = 0; }
    }
    V.hens.forEach((h, i) => {
      const adult = F.hens[i] && FarmLogic.isAdult(F.hens[i]);
      if (h.mv) { if (moveTo(h, adult ? 13 : 22, dt)) { h.mv = false; h.wait = .8 + Math.random() * 3; h.peck = adult && Math.random() < .6 ? 1 + Math.random() : 0; } }
      else { h.wait -= dt; if (h.peck > 0) h.peck -= dt; if (h.wait <= 0) { h.tx = YARD.x0 + Math.random() * (YARD.x1 - YARD.x0); h.ty = YARD.y0 + Math.random() * (YARD.y1 - YARD.y0); h.mv = true; } }
    });
    V.bf.forEach(b => { b.a += dt * b.sp; });
    V.fx = V.fx.filter(f => (f.age += dt) < f.dur);
    V.texts = V.texts.filter(f => (f.age += dt) < f.dur);
  }

  /* ---------- 描く ---------- */
  function cropSprite(pl){
    const s = FarmLogic.stageOf(pl);
    return s === 'seed' ? 'crop_seed' : s === 'sprout' ? 'crop_sprout' : pl.c + (s === 'ripe' ? '_ripe' : '_mid');
  }
  function frame(){
    const c = bx, F = M.farm(), t = V.t, walk = Math.floor(t / .14) % 2;
    c.drawImage(ground[Math.floor(t / .7) % 2], 0, 0);
    const wet = F.grown === M.today(), stepN = FarmLogic.nextPlotStep(F);
    for (let i = 0; i < FarmLogic.MAX_PLOTS; i++) {
      const p = plotXY(i);
      if (i < F.plotN) d(c, wet ? 'soil_wet' : 'soil', p.x, p.y);
      else if (stepN && i < stepN.n) d(c, 'plot_locked', p.x, p.y);
    }
    V.fl.forEach(f => {
      const col = f.s % MEADOW.cols, row = Math.floor(f.s / MEADOW.cols);
      d(c, f.kind, MEADOW.x + col * MEADOW.dx + jit(f.s + 3, 2), MEADOW.y + row * MEADOW.dy + jit(f.s + 77, 2) + (Math.sin(t * 1.6 + f.s) > .92 ? -1 : 0));
    });
    const ob = [];
    const put = (name, x, y, base, flip) => { const a = ATLAS[name]; if (a) ob.push({name, x, y, base:base == null ? y + a[3] : base, flip}); };
    put('house', 0, 0); put('coop', 96, 4); put('sign_shop', 48, 26); put('box', 82, 30); put('sign_flower', 70, 98);
    for (let x = 96; x < 144; x += 16) put('fence_h', x, 69);
    put('bush', 124, 134); put('bush', 2, 54);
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
    V.hens.forEach((h, i) => {
      const adult = F.hens[i] && FarmLogic.isAdult(F.hens[i]);
      d(c, 'shadow8', h.x - 4, h.y - 3);
      if (adult) put(h.mv ? 'hen' + walk : h.peck > 0 && Math.floor(t / .3) % 2 ? 'hen2' : 'hen0', h.x - 8, h.y - 16, h.y, h.flip);
      else put('chick' + (h.mv ? walk : 0), h.x - 4, h.y - 8, h.y, h.flip);
    });
    if (F.pet) {
      const p = V.pet, kd = F.pet.kind;
      d(c, 'shadow12', p.x - 6, p.y - 3);
      put(p.mv ? kd + walk : p.idle > 1.2 ? kd + '2' : kd + '0', p.x - 8, p.y - 16, p.y, p.flip);
    }
    const r = V.rio;
    d(c, 'shadow12', r.x - 6, r.y - 3);
    put(r.dir === 's' ? 'rio_s' + (r.mv ? walk : 1) : r.dir === 'b' ? 'rio_b' + (r.mv ? walk : 0) : 'rio_f' + (r.mv ? 1 + walk : 0), r.x - 8, r.y - 20, r.y, r.dir === 's' && r.flip);
    ob.sort((a, b) => a.base - b.base);
    ob.forEach(o => d(c, o.name, o.x, o.y, o.flip));
    V.bf.forEach(b => { if (V.fl.length >= 4) d(c, 'bfly' + (Math.floor(t / .18) % 2), b.cx + Math.cos(b.a) * b.r, b.cy + Math.sin(b.a * 1.7) * b.r * .6); });
    /* 目じるし */
    const bob = Math.sin(t * 4) > 0 ? -1 : 0;
    if (FarmLogic.nestCount(F) > 0) d(c, 'bubble_egg', 131, 1 - bob);
    if (FarmLogic.sellValue(F) > 0) d(c, 'bubble_ex', 71, 30 + bob);
    const today = M.today();
    V.hens.forEach((h, i) => { const fh = F.hens[i]; if (fh && FarmLogic.isAdult(fh) && fh.pet !== today && Math.floor(t / 1.1 + i) % 3 === 0) d(c, 'heart_s', h.x - 4, h.y - 25 + bob); });
    if (F.pet && F.pet.pet !== today && Math.floor(t / 1.3) % 3 === 0) d(c, 'heart_s', V.pet.x - 4, V.pet.y - 25 + bob);
    V.fx.forEach(f => {
      const q = f.age / f.dur;
      c.globalAlpha = q > .7 ? Math.max(0, (1 - q) / .3) : 1;
      const name = f.anim ? f.anim[Math.floor(f.age / .12) % f.anim.length] : f.name, a = ATLAS[name];
      if (a) d(c, name, f.x - a[2] / 2 + (f.vx || 0) * f.age, f.y - a[3] / 2 + (f.vy || 0) * f.age);
      c.globalAlpha = 1;
    });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, W * k, H * k);
    /* 文字は拡大したあとの画面に、なめらかに描く */
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const label = (s, x, y, px, col) => { ctx.font = `700 ${Math.round(px * k)}px 'M PLUS Rounded 1c', system-ui, sans-serif`; ctx.lineWidth = Math.max(2, k * .9); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.strokeText(s, x * k, y * k); ctx.fillStyle = col; ctx.fillText(s, x * k, y * k); };
    label('おみせ', 57, 24, 5.2, '#7a4826'); label('しゅっか', 90, 29, 4.6, '#7a4826'); label('はなばたけ', 78, 96, 4.6, '#b0406a');
    V.texts.forEach(f => { ctx.globalAlpha = f.age > f.dur - .3 ? Math.max(0, (f.dur - f.age) / .3) : 1; label(f.text, f.x, f.y - f.age * 12, f.px || 7, f.col || '#b7791f'); ctx.globalAlpha = 1; });
  }

  /* ---------- タップ ---------- */
  const inR = (x, y, a, b, c2, d2) => x >= a && x <= c2 && y >= b && y <= d2;
  function hit(x, y){
    const F = M.farm();
    for (let i = 0; i < F.plotN; i++) {   /* まける・収穫できる はたけは、上に動物がいても はたけを先に */
      const p = plotXY(i), st = FarmLogic.stageOf(F.plots[i]);
      if ((st === 'empty' || st === 'ripe') && inR(x, y, p.x, p.y, p.x + 16, p.y + 16)) return {type:'plot', i};
    }
    for (let i = 0; i < V.hens.length; i++) { const h = V.hens[i]; if (Math.abs(x - h.x) < 10 && y > h.y - 18 && y < h.y + 4) return {type:'hen', i}; }
    if (F.pet && Math.abs(x - V.pet.x) < 10 && y > V.pet.y - 18 && y < V.pet.y + 4) return {type:'pet'};
    for (let i = 0; i < V.weeds; i++) { const w = WEEDS[i]; if (inR(x, y, w[0], w[1] + 2, w[0] + 16, w[1] + 16)) return {type:'weed', i}; }
    const stepN = FarmLogic.nextPlotStep(F);
    for (let i = 0; i < FarmLogic.MAX_PLOTS; i++) {
      const p = plotXY(i);
      if (inR(x, y, p.x, p.y, p.x + 16, p.y + 16)) { if (i < F.plotN) return {type:'plot', i}; if (stepN && i < stepN.n) return {type:'locked', i}; }
    }
    if (inR(x, y, 80, 22, 100, 56)) return {type:'box'};
    if (inR(x, y, 98, 0, 144, 44)) return {type:'coop'};
    if (inR(x, y, 46, 0, 80, 44)) return {type:'shop'};
    if (inR(x, y, 68, 96, 86, 116) || inR(x, y, 86, 86, 144, 146)) return {type:'flowers'};
    if (inR(x, y, 0, 0, 46, 50)) return {type:'house'};
    if (Math.abs(x - V.rio.x) < 9 && y > V.rio.y - 22 && y < V.rio.y + 3) return {type:'rio'};
    return {type:'ground', x, y};
  }
  function pointer(e){
    if (!cv || !V) return;
    const rc = cv.getBoundingClientRect();
    const x = (e.clientX - rc.left) / rc.width * W, y = (e.clientY - rc.top) / rc.height * H;
    e.preventDefault();
    if (onTap) onTap(hit(x, y));
  }
  /* リオが そこまで歩いて、ついたら cb を呼ぶ。歩いている間のタップは順番待ちにして、1つずつ行う（地面のタップは順番待ちを取り消す） */
  function go(h, cb){
    if (!V) return;
    if (h.type === 'ground') { V.q = []; V.rio.cb = null; return start(h, cb); }
    if (V.rio.mv && V.rio.cb) { if (V.q.length < 12) V.q.push({h, cb}); return; }
    start(h, cb);
  }
  function start(h, cb){
    const r = V.rio; let x = r.x, y = r.y, face = 'f', ff = null;
    if (h.type === 'plot' || h.type === 'locked') { const p = plotXY(h.i); x = p.x + 8; y = p.y + 15; }
    else if (h.type === 'hen') { const e = V.hens[h.i]; e.mv = false; e.wait = 2.5; e.peck = 0; const left = r.x < e.x; x = e.x + (left ? -13 : 13); y = e.y + 1; face = 's'; ff = !left; }
    else if (h.type === 'pet') { const e = V.pet; e.mv = false; e.next = 3; const left = r.x < e.x; x = e.x + (left ? -13 : 13); y = e.y + 1; face = 's'; ff = !left; }
    else if (h.type === 'box') { x = 90; y = 52; face = 'b'; }
    else if (h.type === 'coop') { x = 120; y = 47; face = 'b'; }
    else if (h.type === 'shop') { x = 72; y = 30; face = 'b'; }
    else if (h.type === 'flowers') { x = 82; y = 122; face = 's'; ff = false; }
    else if (h.type === 'house') { x = 24; y = 56; face = 'b'; }
    else if (h.type === 'weed') { const w = WEEDS[h.i]; x = w[0] + 8; y = w[1] + 20; face = 'b'; }
    else if (h.type === 'ground') { x = Math.max(6, Math.min(138, h.x)); y = Math.max(50, Math.min(174, h.y + 4)); }
    r.tx = x; r.ty = y; r.cb = cb || null; r.face = face; r.faceFlip = ff; r.mv = true;
  }
  const at = h => {
    if (!V) return {x:72, y:88};
    if (h.type === 'plot' || h.type === 'locked') { const p = plotXY(h.i); return {x:p.x + 8, y:p.y + 6}; }
    if (h.type === 'hen') return {x:V.hens[h.i].x, y:V.hens[h.i].y - 14};
    if (h.type === 'pet') return {x:V.pet.x, y:V.pet.y - 14};
    if (h.type === 'box') return {x:90, y:34};
    if (h.type === 'coop') return {x:120, y:26};
    return {x:V.rio.x, y:V.rio.y - 22};
  };
  function fx(o){ if (V) V.fx.push(Object.assign({age:0, dur:.8}, o)); }
  function text(s, x, y, col, px){ if (V) V.texts.push({text:s, x, y, col, px, age:0, dur:1.3}); }
  function sparkle(x, y, n){ for (let i = 0; i < (n || 3); i++) fx({anim:['spark0', 'spark1'], x:x + (Math.random() * 14 - 7), y:y + (Math.random() * 10 - 5), vy:-6, dur:.5 + Math.random() * .4, age:-i * .08}); }
  return {mount, stop, refresh, go, at, fx, text, sparkle, plotXY, active:() => !!V};
})();
