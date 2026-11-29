/* パパの えいたんご クエスト：オリジナルの音楽（ファミコン風の音源で鳴らす小さなシーケンサー）
   ・曲はすべてこのアプリ用に作ったオリジナル
   ・英語の読み上げ中と、答えを聞き取る3秒の間は BGM.duck(true) で音を消す */
const BGM = (() => {
  const SONGS = {
    /* タイトル：ゆったりした行進曲（ハ長調） */
    title: {bpm:108, loop:true, tracks:{
      p1:'G4/2 C5/2 E5/4 D5/2 C5/2 E5/4 | F5/6 E5/2 D5/4 C5/4 | D5/2 E5/2 F5/4 E5/2 D5/2 B4/4 | C5/12 R/4 | E5/2 E5/2 A5/4 G5/2 F5/2 E5/4 | F5/2 E5/2 D5/4 A4/4 C5/4 | B4/2 C5/2 D5/4 G5/4 F5/4 | E5/4 D5/4 C5/8',
      p2:'E4/8 G4/8 | A4/8 F4/8 | B4/8 G4/8 | G4/16 | C5/8 A4/8 | A4/8 F4/8 | G4/8 B4/8 | G4/8 E4/8',
      tri:'C3/4 G3/4 C3/4 G3/4 | F2/4 C3/4 F2/4 C3/4 | G2/4 D3/4 G2/4 D3/4 | C3/4 G2/4 C3/8 | A2/4 E3/4 A2/4 E3/4 | F2/4 C3/4 F2/4 C3/4 | G2/4 D3/4 G2/4 B2/4 | C3/4 G2/4 C3/8',
      noi:'K/4 S/4 K/4 S/4 | K/4 S/4 K/4 S/4 | K/4 S/4 K/4 S/4 | K/4 S/4 K/4 S/2 S/2 | K/4 S/4 K/4 S/4 | K/4 S/4 K/4 S/4 | K/4 S/4 K/4 S/4 | K/4 S/2 S/2 S/2 S/2 S/4'}},
    /* ホーム：明るい冒険の曲（ト長調） */
    field: {bpm:126, loop:true, tracks:{
      p1:'B4/2 D5/2 G5/4 F#5/2 E5/2 D5/4 | A4/2 D5/2 F#5/4 E5/2 D5/2 C#5/4 | B4/2 E5/2 G5/4 F#5/2 E5/2 B4/4 | C5/4 E5/4 G5/4 E5/4 | D5/2 G5/2 B5/4 A5/2 G5/2 D5/4 | F#5/2 A5/2 D6/4 C6/2 A5/2 F#5/4 | E5/2 G5/2 C6/4 D5/2 F#5/2 A5/4 | G5/8 R/4 D5/2 B4/2',
      p2:'D4/8 B4/8 | F#4/8 A4/8 | G4/8 E4/8 | E4/8 G4/8 | B4/8 D5/8 | A4/8 F#4/8 | G4/8 A4/8 | B4/8 D4/8',
      tri:'G2/2 D3/2 G2/2 D3/2 G2/2 D3/2 G2/2 D3/2 | D2/2 A2/2 D2/2 A2/2 D2/2 A2/2 D2/2 A2/2 | E2/2 B2/2 E2/2 B2/2 E2/2 B2/2 E2/2 B2/2 | C3/2 G2/2 C3/2 G2/2 C3/2 G2/2 C3/2 G2/2 | G2/2 D3/2 G2/2 D3/2 G2/2 D3/2 G2/2 D3/2 | D2/2 A2/2 D2/2 A2/2 D2/2 A2/2 D2/2 A2/2 | C3/2 G2/2 C3/2 G2/2 D3/2 A2/2 D3/2 A2/2 | G2/4 D3/4 G2/8',
      noi:'K/4 H/2 H/2 S/4 H/2 H/2 | K/4 H/2 H/2 S/4 H/2 H/2 | K/4 H/2 H/2 S/4 H/2 H/2 | K/4 H/2 H/2 S/4 H/2 H/2 | K/4 H/2 H/2 S/4 H/2 H/2 | K/4 H/2 H/2 S/4 H/2 H/2 | K/4 H/2 H/2 S/4 H/2 H/2 | K/4 H/2 H/2 S/2 S/2 S/2 S/2'}},
    /* 戦闘：速くて緊張感のある曲（イ短調） */
    battle: {bpm:158, loop:true, tracks:{
      p1:'A4/1 C5/1 E5/1 A5/1 G5/2 E5/2 A5/2 G5/2 E5/2 C5/2 | D5/2 E5/2 C5/4 B4/2 C5/2 A4/4 | F5/2 F5/2 E5/2 F5/2 A5/4 G5/2 F5/2 | G5/2 G5/2 F5/2 G5/2 B5/4 A5/2 G5/2 | A5/4 E5/4 C6/4 B5/2 A5/2 | F5/4 A5/4 D6/4 C6/2 A5/2 | G#5/2 B5/2 E6/4 D6/2 B5/2 G#5/2 E5/2 | E5/2 F5/2 G#5/2 B5/2 E6/8',
      p2:'R/2 C5/2 R/2 E5/2 R/2 C5/2 R/2 E5/2 | R/2 C5/2 R/2 E5/2 R/2 C5/2 R/2 E5/2 | R/2 A4/2 R/2 C5/2 R/2 A4/2 R/2 C5/2 | R/2 B4/2 R/2 D5/2 R/2 B4/2 R/2 D5/2 | R/2 C5/2 R/2 E5/2 R/2 C5/2 R/2 E5/2 | R/2 D5/2 R/2 F5/2 R/2 D5/2 R/2 F5/2 | R/2 B4/2 R/2 E5/2 R/2 B4/2 R/2 E5/2 | R/2 B4/2 R/2 D5/2 R/2 G#4/2 R/2 B4/2',
      tri:'A2/2 A3/2 A2/2 A3/2 A2/2 A3/2 A2/2 A3/2 | A2/2 A3/2 A2/2 A3/2 A2/2 A3/2 G2/2 G3/2 | F2/2 F3/2 F2/2 F3/2 F2/2 F3/2 F2/2 F3/2 | G2/2 G3/2 G2/2 G3/2 G2/2 G3/2 G2/2 G3/2 | A2/2 A3/2 A2/2 A3/2 A2/2 A3/2 A2/2 A3/2 | D2/2 D3/2 D2/2 D3/2 D2/2 D3/2 D2/2 D3/2 | E2/2 E3/2 E2/2 E3/2 E2/2 E3/2 E2/2 E3/2 | E2/2 E3/2 E2/2 E3/2 E2/2 E3/2 E2/2 E3/2',
      noi:'K/2 H/2 S/2 H/2 K/2 K/2 S/2 H/2 | K/2 H/2 S/2 H/2 K/2 K/2 S/2 H/2 | K/2 H/2 S/2 H/2 K/2 K/2 S/2 H/2 | K/2 H/2 S/2 H/2 K/2 K/2 S/2 S/2 | K/2 H/2 S/2 H/2 K/2 K/2 S/2 H/2 | K/2 H/2 S/2 H/2 K/2 K/2 S/2 H/2 | K/2 H/2 S/2 H/2 K/2 K/2 S/2 H/2 | K/2 S/1 S/1 S/2 S/1 S/1 S/2 S/2 S/2 S/2'}},
    /* クエストクリア（1回だけ） */
    victory: {bpm:138, loop:false, tracks:{
      p1:'G4/2 C5/2 E5/2 G5/6 E5/2 G5/2 C6/12',
      p2:'E4/2 G4/2 C5/2 E5/6 C5/2 E5/2 E5/12',
      tri:'C3/6 G2/2 C3/4 E3/4 C3/12',
      noi:'S/1 S/1 S/2 K/6 S/2 S/2 K/12'}},
    /* レベルアップ（1回だけ） */
    levelup: {bpm:150, loop:false, tracks:{
      p1:'C5/1 F5/1 A5/1 C6/3 A5/2 C6/2 F6/8',
      p2:'A4/1 C5/1 F5/1 A5/3 F5/2 A5/2 C6/8',
      tri:'F2/6 C3/4 F3/8',
      noi:'R/6 S/2 S/2 K/8'}},
    /* 仲間が加わる（1回だけ） */
    join: {bpm:118, loop:false, tracks:{
      p1:'A4/2 D5/2 F#5/2 A5/4 G5/2 F#5/2 E5/2 D5/8',
      p2:'F#4/2 A4/2 D5/2 F#5/4 E5/2 D5/2 C#5/2 A4/8',
      tri:'D3/8 A2/8 D3/8',
      noi:'R/16 S/2 S/2 K/4'}},
    /* 道具を手に入れた（1回だけ） */
    item: {bpm:160, loop:false, tracks:{
      p1:'C5/1 E5/1 G5/1 C6/1 E6/2 R/1 C6/1 G6/6',
      p2:'E4/1 G4/1 C5/1 E5/1 G5/2 R/1 E5/1 C6/6',
      tri:'C3/4 G2/2 R/2 C3/6',
      noi:'R/8 K/6'}}
  };
  const VOL = {p1:.075, p2:.045, tri:.16, noi:.12};
  let ctx = null, master = null, timer = null, cur = null, ducked = false;
  let on = (() => { try { return localStorage.getItem('papa-bgm') !== 'off'; } catch (e) { return true; } })();
  const waves = {};
  function note2f(n){
    const m = /^([A-G])(#?)(\d)$/.exec(n); if (!m) return 0;
    const idx = {C:0, D:2, E:4, F:5, G:7, A:9, B:11}[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, ((+m[3] + 1) * 12 + idx - 69) / 12);
  }
  function pulse(d){
    if (waves[d]) return waves[d];
    const N = 32, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) { re[n] = Math.sin(2 * n * Math.PI * d) / (n * Math.PI); im[n] = 2 * Math.pow(Math.sin(n * Math.PI * d), 2) / (n * Math.PI); }
    return (waves[d] = ctx.createPeriodicWave(re, im));
  }
  let noiseBuf = null;
  function noise(){
    if (noiseBuf) return noiseBuf;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  function parse(song){
    const step = 60 / song.bpm / 4, ev = {}; let len = 0;
    Object.keys(song.tracks).forEach(k => {
      let t = 0; const list = [];
      song.tracks[k].replace(/\|/g, ' ').trim().split(/\s+/).forEach(tok => {
        const [n, l] = tok.split('/'); const d = (+l || 1) * step;
        if (n !== 'R') list.push({t, d, n});
        t += d;
      });
      ev[k] = list; len = Math.max(len, t);
    });
    return {ev, len};
  }
  function play(k, e, at){
    if (k === 'noi') {
      const src = ctx.createBufferSource(); src.buffer = noise();
      const g = ctx.createGain(), f = ctx.createBiquadFilter();
      if (e.n === 'K') {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(45, at + .12);
        og.gain.setValueAtTime(VOL.noi * 1.6, at); og.gain.exponentialRampToValueAtTime(.0001, at + .16);
        o.connect(og); og.connect(cur.bus); o.start(at); o.stop(at + .2);
        return;
      }
      f.type = 'highpass'; f.frequency.value = e.n === 'H' ? 7000 : 1500;
      const dur = e.n === 'H' ? .04 : .11;
      g.gain.setValueAtTime(VOL.noi * (e.n === 'H' ? .45 : .9), at); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
      src.connect(f); f.connect(g); g.connect(cur.bus); src.start(at, Math.random() * .5); src.stop(at + dur + .02);
      return;
    }
    const f = note2f(e.n); if (!f) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (k === 'tri') o.type = 'triangle'; else o.setPeriodicWave(pulse(k === 'p1' ? .25 : .125));
    o.frequency.value = f;
    const v = VOL[k], d = Math.max(.05, e.d * (k === 'tri' ? .92 : .86));
    g.gain.setValueAtTime(.0001, at);
    g.gain.linearRampToValueAtTime(v, at + .008);
    g.gain.linearRampToValueAtTime(v * .7, at + Math.min(.08, d * .5));
    g.gain.setValueAtTime(v * .7, at + d - .02);
    g.gain.linearRampToValueAtTime(.0001, at + d);
    o.connect(g); g.connect(cur.bus); o.start(at); o.stop(at + d + .02);
  }
  function tick(){
    if (!cur) return;
    const ahead = ctx.currentTime + .25;
    Object.keys(cur.p.ev).forEach(k => {
      const list = cur.p.ev[k];
      if (!list.length) return;
      while (true) {
        const e = list[cur.idx[k]];
        if (!e) {
          if (!cur.song.loop) break;
          cur.idx[k] = 0; cur.loops[k] = (cur.loops[k] || 0) + 1; continue;
        }
        const at = cur.start + (cur.loops[k] || 0) * cur.p.len + e.t;
        if (at > ahead) break;
        if (at >= ctx.currentTime - .05) play(k, e, at);
        cur.idx[k]++;
      }
    });
    if (!cur.song.loop && ctx.currentTime > cur.start + cur.p.len + .3) { const done = cur.after; stopNow(); if (done) done(); }
  }
  function ensure(){
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
      master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function stopNow(){
    if (!cur) return;
    const c = cur; cur = null;
    try { c.bus.gain.setTargetAtTime(.0001, ctx.currentTime, .05); setTimeout(() => { try { c.bus.disconnect(); } catch (e) {} }, 400); } catch (e) {}
  }
  function start(name, after){
    const song = SONGS[name]; if (!song) return;
    if (!on && song.loop) { cur = null; return; }
    if (!on) { if (after) after(); return; }
    if (!ensure()) return;
    if (cur && cur.name === name && song.loop) return;
    stopNow();
    const bus = ctx.createGain(); bus.gain.value = ducked ? .0001 : 1; bus.connect(master);
    cur = {name, song, p:parse(song), start:ctx.currentTime + .08, idx:{}, loops:{}, bus, after};
    Object.keys(cur.p.ev).forEach(k => { cur.idx[k] = 0; cur.loops[k] = 0; });
    if (!timer) timer = setInterval(tick, 40);
    tick();
  }
  let wanted = null;
  return {
    /* 画面ごとのBGM（同じ曲ならそのまま続ける） */
    bgm(name){ wanted = name; start(name); },
    /* ファンファーレなど1回だけの曲。終わったらそのBGMに戻る */
    jingle(name, back){ const b = back || wanted; start(name, () => { if (b) { wanted = b; start(b); } }); },
    stop(){ wanted = null; stopNow(); },
    duck(d){
      ducked = d;
      if (cur && ctx) { try { cur.bus.gain.setTargetAtTime(d ? .0001 : 1, ctx.currentTime, d ? .03 : .25); } catch (e) {} }
    },
    isOn(){ return on; },
    toggle(){
      on = !on; try { localStorage.setItem('papa-bgm', on ? 'on' : 'off'); } catch (e) {}
      if (!on) stopNow(); else if (wanted) start(wanted);
      return on;
    },
    unlock(){ ensure(); if (on && wanted && !cur) start(wanted); }
  };
})();
