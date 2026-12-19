/* リオのぼくじょう：オリジナルの音楽（ファミコン風の音源で鳴らす小さなシーケンサー。しくみはパパ版と同じ）
   ・曲はすべてこのアプリ用に作ったオリジナル
   ・単語カードの画面では鳴らさない。英語を読み上げる間は BGM.duck(true) で音を消す */
const BGM = (() => {
  const SONGS = {
    /* 牧場（はる）：のんびりした曲（ハ長調） */
    farm: {bpm:104, loop:true, tracks:{
      p1:'E5/2 G5/2 C6/4 A5/2 G5/2 E5/4 | F5/2 A5/2 G5/4 E5/4 D5/4 | E5/2 G5/2 C6/4 D6/2 C6/2 A5/4 | G5/6 E5/2 G5/8 | A5/2 C6/2 A5/4 G5/2 E5/2 G5/4 | F5/2 E5/2 D5/4 E5/2 G5/2 E5/4 | D5/2 E5/2 F5/4 A5/2 G5/2 D5/4 | C5/8 R/8 | G5/4 E5/2 G5/2 C6/4 B5/4 | A5/4 F5/2 A5/2 C6/8 | G5/4 E5/2 G5/2 A5/2 G5/2 E5/4 | D5/6 E5/2 D5/8 | E5/2 G5/2 C6/4 A5/2 G5/2 E5/4 | F5/2 A5/2 G5/4 E5/4 D5/4 | E5/2 F5/2 G5/4 A5/2 B5/2 D6/4 | C6/8 R/8',
      p2:'C4/8 E4/8 | F4/8 G4/8 | C4/8 E4/8 | E4/8 D4/8 | F4/8 E4/8 | D4/8 C4/8 | F4/8 G4/8 | E4/16 | E4/8 G4/8 | F4/8 A4/8 | E4/8 C4/8 | B3/8 D4/8 | C4/8 E4/8 | F4/8 G4/8 | C4/8 F4/8 | E4/16',
      tri:'C3/4 G3/4 C3/4 G3/4 | F2/4 C3/4 G2/4 D3/4 | C3/4 G3/4 A2/4 E3/4 | C3/4 G3/4 C3/4 G2/4 | F2/4 C3/4 C3/4 G3/4 | D3/4 A2/4 C3/4 G3/4 | F2/4 C3/4 G2/4 D3/4 | C3/4 G2/4 C3/8 | C3/4 G3/4 E3/4 G3/4 | F2/4 C3/4 F3/4 C3/4 | C3/4 G3/4 A2/4 E3/4 | G2/4 D3/4 G2/4 B2/4 | C3/4 G3/4 C3/4 G3/4 | F2/4 C3/4 G2/4 D3/4 | C3/4 G3/4 G2/4 D3/4 | C3/4 G2/4 C3/8',
      noi:'H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/2 H/2 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/8 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/2 H/2 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/4 H/4 | H/4 H/4 S/8'}},
    /* f11：なつ（ト長調・はずむ） */
    summer: {bpm:122, loop:true, tracks:{
      p1:'G5/2 B5/2 D6/4 B5/2 G5/2 A5/4 | B5/2 D6/2 E6/4 D6/4 B5/4 | G5/2 B5/2 D6/4 E6/2 D6/2 B5/4 | A5/8 R/8 | C6/2 B5/2 A5/4 B5/2 D6/2 G5/4 | A5/2 B5/2 A5/4 G5/2 E5/2 D5/4 | E5/2 G5/2 A5/4 B5/2 A5/2 G5/4 | G5/8 R/8',
      p2:'B4/8 D5/8 | G4/8 B4/8 | B4/8 D5/8 | D5/16 | E5/8 D5/8 | C5/8 B4/8 | C5/8 D5/8 | B4/16',
      tri:'G2/4 D3/4 G2/4 D3/4 | E2/4 B2/4 G2/4 D3/4 | G2/4 D3/4 C3/4 G3/4 | D3/4 A2/4 D3/8 | C3/4 G3/4 G2/4 D3/4 | A2/4 E3/4 D3/4 A2/4 | C3/4 G3/4 D3/4 A2/4 | G2/4 D3/4 G2/8',
      noi:'H/2 H/2 S/4 H/2 H/2 S/4 | H/2 H/2 S/4 H/2 H/2 S/4 | H/2 H/2 S/4 H/2 H/2 S/4 | H/4 S/4 H/4 S/4 | H/2 H/2 S/4 H/2 H/2 S/4 | H/2 H/2 S/4 H/2 H/2 S/4 | H/2 H/2 S/4 H/2 H/2 S/4 | H/4 S/4 S/8'}},
    /* f11：あき（イ短調・しっとり） */
    autumn: {bpm:92, loop:true, tracks:{
      p1:'A5/4 C6/4 E6/4 C6/4 | B5/4 A5/4 G5/8 | A5/4 C6/4 D6/4 E6/4 | E6/8 R/8 | F5/4 A5/4 C6/4 A5/4 | G5/4 B5/4 D6/8 | E6/4 D6/4 C6/4 B5/4 | A5/8 R/8',
      p2:'E5/8 A5/8 | G5/8 E5/8 | E5/8 A5/8 | B5/16 | C5/8 F5/8 | D5/8 G5/8 | C6/8 G5/8 | E5/16',
      tri:'A2/4 E3/4 A2/4 E3/4 | E2/4 B2/4 E3/4 B2/4 | A2/4 E3/4 D3/4 A3/4 | E3/4 B2/4 E3/8 | F2/4 C3/4 F3/4 C3/4 | G2/4 D3/4 G3/4 D3/4 | A2/4 E3/4 E2/4 B2/4 | A2/4 E3/4 A2/8'}},
    /* f11：ふゆ（ヘ長調・しずか） */
    winter: {bpm:84, loop:true, tracks:{
      p1:'C6/4 A5/4 F5/8 | D6/4 C6/4 A5/8 | G5/4 A5/4 C6/4 D6/4 | C6/8 R/8 | F6/4 E6/4 D6/8 | C6/4 A5/4 G5/8 | A5/4 C6/4 G5/4 E5/4 | F5/8 R/8',
      p2:'A5/8 C5/8 | F5/8 F5/8 | E5/8 F5/8 | E5/16 | A5/8 F5/8 | F5/8 E5/8 | F5/8 C5/8 | A4/16',
      tri:'F2/8 C3/8 | D3/8 A2/8 | C3/8 F2/8 | C3/8 C3/8 | D3/8 A2/8 | F2/8 C3/8 | F2/8 C3/8 | F2/16'}},
    /* 作物が育った（1回だけ） */
    grow: {bpm:132, loop:false, tracks:{
      p1:'C5/2 E5/2 G5/2 C6/2 E6/2 G5/2 C6/2 E6/2 | G6/8',
      p2:'E4/4 G4/4 C5/4 E5/4 | E5/8',
      tri:'C3/4 E3/4 G3/4 C4/4 | C3/8'}}
  };
  const VOL = {p1:.06, p2:.032, tri:.13, noi:.035};
  let ctx = null, master = null, timer = null, cur = null, ducked = false;
  let on = (() => { try { return localStorage.getItem('rio-farm-bgm') !== 'off'; } catch (e) { return true; } })();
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
      on = !on; try { localStorage.setItem('rio-farm-bgm', on ? 'on' : 'off'); } catch (e) {}
      if (!on) stopNow(); else if (wanted) start(wanted);
      return on;
    },
    unlock(){ ensure(); if (on && wanted && !cur) start(wanted); }
  };
})();
