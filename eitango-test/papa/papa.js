/* パパの えいたんご クエスト（テスト版）
   しくみはリオ版（../app.js）と同じ。見た目・ことば・音だけRPG風にしたパパ専用の版です。
   単語と記録は「マイドライブ › パパアプリ › 英単語 › パパの英単語」（専用のApps Script）に置きます。 */
const SAMPLE = [
 {en:'facilitate', ja:'促進、そくしん、容易、ようい、楽にする、らくにする、手助け、てだすけ、円滑、えんかつ', main:'容易にする・促進する', theme:'経済・仕事', ex:'The new system 【facilitates】 communication.', exJa:'新しいシステムは意思疎通を【容易にする】。', pairLbl:'似た語', pairEn:'help', pairJa:'助ける'},
 {en:'pragmatic', ja:'実用的、じつようてき、現実的、げんじつてき、実際的、じっさいてき', main:'現実的な・実用的な', theme:'心・態度', ex:'We need a 【pragmatic】 approach.', exJa:'【現実的な】取り組み方が必要だ。', pairLbl:'似た語', pairEn:'practical', pairJa:'実際的な'},
 {en:'lenient', ja:'寛大、かんだい、甘い、あまい、厳しくない、きびしくない、寛容、かんよう', main:'寛大な・甘い', theme:'心・態度', ex:'The judge was 【lenient】 with him.', exJa:'裁判官は彼に【寛大】だった。', pairLbl:'反対語', pairEn:'strict', pairJa:'厳しい'},
 {en:'suppress', ja:'抑える、おさえる、抑圧、よくあつ、鎮圧、ちんあつ、隠す、かくす、こらえる', main:'抑える・鎮圧する', theme:'社会・法', ex:'The army 【suppressed】 the riot.', exJa:'軍は暴動を【鎮圧した】。', pairLbl:'似た語', pairEn:'crush', pairJa:'押しつぶす'},
 {en:'mock', ja:'からかう、あざける、嘲る、ばかにする、馬鹿にする、バカにする、模擬、もぎ', main:'からかう・ばかにする', theme:'人間関係', ex:'They 【mocked】 his accent.', exJa:'彼らは彼のなまりを【からかった】。', pairLbl:'似た語', pairEn:'tease', pairJa:'からかう'}
];
const LEVELS = [
  {id:'2', name:'2級', words:[]},
  {id:'p1', name:'準1級', words:[]},
  {id:'1', name:'1級', locked:true}
];
const lvlOf = id => LEVELS.find(l => l.id === id);

/* ---------- Google（パパ専用の受け取り係）とのやりとり ---------- */
const USER = window.EITANGO_USER || {id:'papa', name:'パパ'};
const GAS_KEY = 'eitango-gas:' + USER.id, WCACHE_KEY = 'eitango-words-cache:' + USER.id;
const G = {url:'', status:'off'};
function lsGet(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }
function splitMark(t){
  const m = /^(.*?)【(.*?)】(.*)$/.exec(t || '');
  return m ? [m[1], m[2], m[3]] : null;
}
function rowToWord(r){
  const en = String(r.en || '').trim(); if (!en) return null;
  const ja = String(r.ja || '').split(/[、,，\s]+/).map(x => x.trim()).filter(Boolean);
  let ex = splitMark(r.ex);
  if (!ex && r.ex) {
    const i = r.ex.toLowerCase().indexOf(en.toLowerCase());
    ex = i >= 0 ? [r.ex.slice(0, i), r.ex.slice(i, i + en.length), r.ex.slice(i + en.length)] : [r.ex, '', ''];
  }
  const exJa = splitMark(r.exJa) || [r.exJa || '', '', ''];
  const theme = String(r.theme || '').trim() || 'ことば';
  return {en, ja:ja.length ? ja : [en], main:r.main || ja[0] || '', theme, mon:THEME_MON[theme] || 'eye',
    ex:ex || [en, '', ''], exJa, pair:r.pairEn ? {lbl:r.pairLbl || '似た語', en:r.pairEn, ja:r.pairJa || ''} : null};
}
lvlOf('p1').words = SAMPLE.map(rowToWord);
function applyWords(levels){
  let n = 0;
  LEVELS.forEach(l => {
    const lv = levels || {}, rows = lv[l.id] || lv[l.name];
    if (l.locked || !rows || !rows.length) return;
    const ws = rows.map(rowToWord).filter(Boolean);
    if (ws.length) { l.words = ws; n += ws.length; }
  });
  return n;
}
function gasGet(params){
  const q = Object.keys(params).map(k => k + '=' + encodeURIComponent(params[k])).join('&');
  return fetch(G.url + (G.url.includes('?') ? '&' : '?') + q, {redirect:'follow'}).then(r => r.json());
}
function gasPost(body){
  return fetch(G.url, {method:'POST', body:JSON.stringify(body), redirect:'follow'}).then(r => r.json());
}
function summary(){
  const id = S.level, L = lvInfo(S.lvExp[id] || 0), ws = wsOf(id);
  let def = 0; Object.keys(ws).forEach(en => { def += ws[en].ok || 0; });
  return {exp:S.exp, lvName:lvlOf(id).name, lv:L.l, title:titleOf(L.l), known:`${knownCount(id)}/${(lvlOf(id).words || []).length}語`,
          due:dueList(id).length, medals:S.medalTotal, defeated:def};
}
const LOG_KEY = () => SAVE_KEY + ':log';
function pendingLog(){ try { return JSON.parse(lsGet(LOG_KEY()) || '[]'); } catch (e) { return []; } }
function queueLog(items){ if (items && items.length) lsSet(LOG_KEY(), JSON.stringify(pendingLog().concat(items))); }
function wordTable(){
  const rows = [], order = {redo:0, hold:1, grad:2};
  LEVELS.filter(l => !l.locked).forEach(l => {
    const ws = wsOf(l.id), byEn = byEnOf(l.id);
    Object.keys(ws).filter(en => byEn.has(en)).sort((a, b) => (order[ws[a].st] - order[ws[b].st]) || String(ws[a].due).localeCompare(String(ws[b].due)))
      .forEach(en => { const e = ws[en]; rows.push([l.name, en, byEn.get(en).main, ST_LABEL[e.st] || e.st, e.due || '', e.ok || 0, e.ng || 0, e.last || '']); });
  });
  return rows;
}
function pushSave(){
  if (!G.url) return Promise.resolve(false);
  lsSet(SAVE_KEY + ':pending', '1');
  const log = pendingLog();
  const data = Object.assign(saveData(), {summary:summary()});
  return gasPost({a:'save', c:USER.id, name:USER.name, data, log, table:wordTable()})
    .then(j => {
      if (!j || !j.ok) throw new Error((j && j.error) || 'save');
      try { localStorage.removeItem(SAVE_KEY + ':pending'); } catch (e) {}
      const rest = pendingLog().slice(log.length); lsSet(LOG_KEY(), JSON.stringify(rest));
      G.status = 'ok'; return true;
    })
    .catch(() => { G.status = 'err'; return false; });
}
async function syncStart(){
  try { const c = JSON.parse(lsGet(WCACHE_KEY) || 'null'); if (c) applyWords(c); } catch (e) {}
  G.url = lsGet(GAS_KEY) || '';
  if (!G.url) { G.status = 'off'; return; }
  G.status = 'wait';
  try {
    const [ws, rs] = await Promise.allSettled([gasGet({a:'words'}), gasGet({a:'load', kid:USER.id})]);
    const w = ws.status === 'fulfilled' ? ws.value : null, r = rs.status === 'fulfilled' ? rs.value : null;
    if (!w || !w.ok) throw new Error('words');
    G.count = applyWords(w.levels); lsSet(WCACHE_KEY, JSON.stringify(w.levels));
    if (r && r.ok && r.rec && (r.rec.savedAt || 0) > (S.savedAt || 0)) { adoptSave(r.rec); save(true); }
    G.status = 'ok';
    if (lsGet(SAVE_KEY + ':pending')) await pushSave();
  } catch (e) { G.status = 'err'; }
}
function gasLine(){
  if (G.status === 'off') return 'Google：まだ つないでいません（ためしの5語で動きます）';
  if (G.status === 'wait') return 'Google：よみこみ中…';
  if (G.status === 'ok') return `Google：つながっています（${LEVELS.filter(l => !l.locked).map(l => `${l.name} ${(l.words || []).length}語`).join('・')}）`;
  return 'Google：つながりませんでした（端末の中の控えで動きます。記録はあとで送ります）';
}

const IN_FRAME = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const SR = IN_FRAME ? null : (window.SpeechRecognition || window.webkitSpeechRecognition);
const $app = document.getElementById('app');
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const NAME = esc(USER.name);
const SAVE_KEY = 'eitango-quest-v1:' + USER.id;
const S = {exp:0, lvExp:{'2':0, p1:0}, wst:{'2':{}, p1:{}}, plans:{}, stampDate:'', stamps:0, medalTotal:0, level:'2', savedAt:0, tok:0, run:null, resetArm:false};
/* ぼうけんの中身（道具・仲間・図鑑）。学習のしくみには影響しない */
function freshGame(){ return {items:['club', 'ar_cloth'], equip:{w:'club', a:'ar_cloth', s:'', h:''}, seeds:{atk:0, def:0}, party:[], comps:{}, mons:{}, pity:{}, chests:0}; }
S.game = freshGame();
function loadSave(){
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d) adoptSave(d); } catch (e) {}
}
function adoptSave(d){
  S.exp = d.exp || 0; S.lvExp = Object.assign({'2':0, p1:0}, d.lvExp || {});
  S.wst = Object.assign({'2':{}, p1:{}}, d.wst || {});
  S.plans = d.plans || {}; S.stampDate = d.stampDate || '';
  S.stamps = d.stamps || 0; S.medalTotal = d.medalTotal || 0; S.level = (d.v >= 3 && d.level) || '2'; S.savedAt = d.savedAt || 0;
  const g = freshGame(), dg = d.game || {};
  S.game = {items:Array.isArray(dg.items) && dg.items.length ? dg.items : g.items, equip:Object.assign(g.equip, dg.equip || {}),
            seeds:Object.assign(g.seeds, dg.seeds || {}), party:Array.isArray(dg.party) ? dg.party : [], comps:dg.comps || {},
            mons:dg.mons || {}, pity:dg.pity || {}, chests:dg.chests || 0};
  if (!lvlOf(S.level) || lvlOf(S.level).locked) S.level = '2';
}
function saveData(){ return {v:3, savedAt:S.savedAt, exp:S.exp, lvExp:S.lvExp, wst:S.wst, plans:S.plans, stampDate:S.stampDate, stamps:S.stamps, medalTotal:S.medalTotal, level:S.level, game:S.game}; }
function save(keepTime){
  if (!keepTime) S.savedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData())); } catch (e) {}
}
function addExp(n){ S.exp += n; S.lvExp[S.level] = (S.lvExp[S.level] || 0) + n; }

/* ---------- 1日の出し方とステータス（リオ版と同じ） ---------- */
const NEW_PER_DAY = 5, REV_PER_DAY = 5, DAY_CAP = 10, HOLD_DAYS = 14, RUNS_PER_DAY = 3;
const ST_LABEL = {new:'はじめて', redo:'やり直し', hold:'保留', grad:'卒業'};
const ymd = t => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
function today(){ return ymd(new Date()); }
function addDays(ds, n){ const p = ds.split('-').map(Number); return ymd(new Date(p[0], p[1] - 1, p[2] + n)); }
function wsOf(id){ return S.wst[id] || (S.wst[id] = {}); }
function byEnOf(id){ return new Map((lvlOf(id).words || []).map(w => [w.en, w])); }
function dueList(id, excl){
  const ws = wsOf(id), t = today(), byEn = byEnOf(id);
  return Object.keys(ws).filter(en => byEn.has(en) && ws[en].st !== 'grad' && ws[en].due && ws[en].due <= t && !(excl && excl.has(en)))
    .sort((a, b) => ((ws[a].st === 'redo' ? 0 : 1) - (ws[b].st === 'redo' ? 0 : 1)) || (ws[a].due < ws[b].due ? -1 : ws[a].due > ws[b].due ? 1 : 0))
    .map(en => byEn.get(en));
}
function newList(id){ const ws = wsOf(id); return (lvlOf(id).words || []).filter(w => !ws[w.en]); }
function planFor(id){
  const t = today(), p = S.plans[id], byEn = byEnOf(id);
  if (p && p.date === t) {
    const items = p.rev.concat(p.nw).filter(en => byEn.has(en));
    const untouched = Object.keys(p.first).length === 0 && !p.finished;
    if (!(untouched && (items.length === 0 || items.length < p.rev.length + p.nw.length || p.nw.length > NEW_PER_DAY || items.length > DAY_CAP || newList(id).length > p.nw.length && p.nw.length < NEW_PER_DAY))) return p;
  }
  return makePlan(id, p && p.date === t ? (p.n || 1) : 1);
}
/* 1回ぶんのクエストを作る。n は きょう何回目か（1日 RUNS_PER_DAY 回まで） */
function makePlan(id, n){
  const nw = newList(id), newN = Math.min(NEW_PER_DAY, nw.length);
  const revN = nw.length < NEW_PER_DAY ? DAY_CAP - newN : REV_PER_DAY;
  const rv = dueList(id).slice(0, revN);
  S.plans[id] = {date:today(), n, rev:rv.map(w => w.en), nw:nw.slice(0, newN).map(w => w.en), first:{}, finished:false};
  save(true);
  return S.plans[id];
}
function runNo(id){ const p = S.plans[id]; return p && p.date === today() ? (p.n || 1) : 1; }
function canMore(id){
  const p = S.plans[id];
  return !!p && p.date === today() && p.finished && (p.n || 1) < RUNS_PER_DAY && newList(id).length + dueList(id).length > 0;
}
function planLeft(p){ return p.rev.concat(p.nw).filter(en => !(en in p.first)); }
function backlog(id){
  const p = S.plans[id], excl = new Set(p && p.date === today() && !p.finished ? planLeft(p) : []);
  return dueList(id, excl);
}
function updateStatus(w, out){
  const ws = wsOf(S.level), t = today(), prev = ws[w.en] ? Object.assign({}, ws[w.en]) : null;
  const before = prev ? prev.st : 'new';
  const n = Object.assign({ok:0, ng:0}, prev || {});
  if (out === 'o') n.ok++; else n.ng++;
  n.last = t;
  if (out !== 'o') { n.st = 'redo'; n.due = addDays(t, 1); }
  else if (before === 'redo') { n.st = 'hold'; n.due = addDays(t, HOLD_DAYS); }
  else { n.st = 'grad'; n.due = ''; }
  ws[w.en] = n;
  return {prev, before, after:n.st};
}
function knownCount(id){ const ws = wsOf(id); return (lvlOf(id).words || []).filter(w => ws[w.en] && ws[w.en].st === 'grad').length; }
function knownPct(id){ const l = lvlOf(id); return l.words && l.words.length ? Math.round(knownCount(id) / l.words.length * 100) : 0; }

function need(l){ return 40 + l * 20; }
function lvInfo(exp){ let l = 1, e = exp; while (e >= need(l) && l < 99) { e -= need(l); l++; } return {l, cur:l >= 99 ? need(l) : e, need:need(l)}; }
function pct(L){ return Math.min(100, Math.round(L.cur / L.need * 100)); }
const TITLES = [[99, 'でんせつの勇者'], [70, '勇者'], [50, '英雄'], [40, '賢者'], [30, '魔導士'], [20, '騎士'], [10, '剣士'], [5, '旅人'], [1, '見習い']];
function titleOf(l){ return (TITLES.find(t => l >= t[0]) || TITLES[TITLES.length - 1])[1]; }
function shuffle(a){ for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- 音（オリジナルの短い効果音） ---------- */
let ac = null;
function audio(){
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, start, dur, type, vol){
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
  o.type = type || 'square'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function seq(notes, type, vol){ let t = 0; notes.forEach(([f, d]) => { if (f) tone(f, t, d * 0.95, type, vol); t += d; }); }
const sfx = {
  tap(){ tone(1200, 0, .03, 'square', .03); },
  encounter(){ seq([[196, .06], [262, .06], [330, .06], [196, .06], [262, .06], [392, .14]], 'square', .06); },
  hit(){ tone(1400, 0, .04, 'square', .09); tone(700, .04, .05, 'square', .09); tone(300, .09, .14, 'sawtooth', .07); },
  defeat(){ seq([[784, .07], [659, .07], [523, .07], [392, .16]], 'square', .06); },
  ng(){ tone(110, 0, .25, 'sawtooth', .09); seq([[0, .12], [233, .12], [175, .3]], 'square', .06); },
  flee(){ seq([[523, .05], [440, .05], [349, .05], [262, .05], [196, .12]], 'square', .05); },
  lvup(){ seq([[392, .1], [523, .1], [659, .1], [784, .2], [0, .04], [659, .1], [784, .45]], 'square', .07); seq([[196, .3], [262, .3], [330, .55]], 'triangle', .08); },
  chest(){ seq([[1047, .06], [1319, .06], [1568, .06], [2093, .2]], 'square', .05); },
  clear(){ seq([[523, .12], [659, .12], [784, .12], [1047, .3], [988, .12], [1047, .4]], 'square', .06); },
  beep(){ tone(988, 0, .1, 'square', .06); }
};

/* ---------- 発音（英語の読み上げ） ---------- */
let voices = [];
function loadVoices(){ try { voices = speechSynthesis.getVoices(); } catch (e) { voices = []; } }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice(lang){
  const norm = v => v.lang.replace('_', '-');
  return voices.find(v => norm(v) === lang && /Google/.test(v.name)) || voices.find(v => norm(v) === lang) || voices.find(v => norm(v).startsWith(lang.slice(0, 2)));
}
function say(text, lang, rate){
  return new Promise(res => {
    if (!('speechSynthesis' in window)) { res(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang || 'en-US'; u.rate = rate || 0.9;
    const v = pickVoice(u.lang); if (v) u.voice = v;
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    u.onend = fin; u.onerror = fin;
    speechSynthesis.speak(u);
    setTimeout(fin, 1500 + text.length * 150);
  });
}
async function speakWord(w){
  const tk = S.tok;
  try { speechSynthesis.cancel(); } catch (e) {}
  await sleep(250); if (tk !== S.tok) return;
  await say(w.en, 'en-US', 0.7); if (tk !== S.tok) return;
  await sleep(350); if (tk !== S.tok) return;
  await say(w.en, 'en-US', 0.95);
}
function exText(w){ return w.ex.join(''); }
async function speakEx(w, slow){
  const tk = S.tok;
  try { speechSynthesis.cancel(); } catch (e) {}
  await sleep(1200); if (tk !== S.tok) return;
  BGM.duck(true);
  if (slow) { await say(w.en, 'en-US', 0.7); if (tk !== S.tok) return; await sleep(300); if (tk !== S.tok) return; }
  await say(exText(w), 'en-US', slow ? 0.75 : 0.9);
  if (tk === S.tok) BGM.duck(false);
}

/* ---------- 聞き取り（日本語で答える3秒） ---------- */
let curRec = null;
const HARD = ['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'nosr', 'start', 'language-not-supported'];
function stopRec(){ if (curRec) { const r = curRec; curRec = null; try { r.abort(); } catch (e) {} } }
function earOn(on){ const e = $('#ear'); if (e) e.classList.toggle('on', on); }
function setCount(n){ const c = $('#count'); if (c) c.textContent = n; }
function listenFor(lang, ms){
  return new Promise(resolve => {
    if (!SR) { resolve({err:'nosr'}); return; }
    stopRec();
    try { speechSynthesis.cancel(); } catch (e) {}
    const r = new SR(); curRec = r;
    r.lang = lang; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let done = false, started = false, timer = null, cd = null, fallbackStart = null, hard = null;
    const fin = res => {
      if (done) return; done = true;
      clearTimeout(timer); clearInterval(cd); clearTimeout(fallbackStart); clearTimeout(hard);
      if (curRec === r) curRec = null;
      earOn(false); setCount('');
      resolve(res);
    };
    const begin = () => {
      if (started || done) return; started = true;
      sfx.beep(); earOn(true);
      let n = Math.round(ms / 1000); setCount(n);
      cd = setInterval(() => { n--; setCount(n > 0 ? n : ''); }, 1000);
      timer = setTimeout(() => { try { r.stop(); } catch (e) {} }, ms);
      hard = setTimeout(() => fin({err:'no-speech'}), ms + 4000);
    };
    r.onaudiostart = begin;
    r.onresult = e => {
      const res = e.results[0], alts = [];
      for (let i = 0; i < res.length; i++) alts.push(res[i].transcript.trim());
      fin({alts});
    };
    r.onerror = e => fin({err:e.error});
    r.onend = () => fin({err:'no-speech'});
    fallbackStart = setTimeout(begin, 1500);
    try { r.start(); } catch (err) { fin({err:'start'}); }
  });
}
function errMsg(e){
  return ({
    'not-allowed':'マイクが 使えません（ブラウザの設定で マイクを「許可」にしてください）',
    'service-not-allowed':'マイクが 使えません（ブラウザの設定で マイクを「許可」にしてください）',
    'audio-capture':'マイクが 見つかりません',
    'network':'ネットに つながっていないようです',
    'nosr':'このブラウザでは 声が使えません。下のボタンで 答えてください'
  })[e] || 'もう一度 ためしてください';
}
function toHira(s){ return s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)); }
function norm(s){ return toHira(s).replace(/[\s、。，．,.！？!?・「」『』ー〜~（）()]/g, ''); }
/* 答えの言い方のどれかが聞こえたら正解。動詞は「〜た」「〜て」でも通るよう語尾1字を落とした形も見る */
/* 2文字の「守る」「怖い」のような言い方は、漢字のあとに ひらがなが続けば通す（守って・守った・怖がる など） */
function jaOk(alts, w){
  const ans = [], stems = [];
  w.ja.forEach(a => {
    const n = norm(a); if (!n) return; ans.push(n);
    if (n.length >= 3 && /[うくすつぬふむるぐぶい]$/.test(n)) ans.push(n.slice(0, -1));
    else if (n.length === 2 && /^[\u4e00-\u9fff]/.test(n) && /[うくすつぬふむるぐぶい]$/.test(n)) stems.push(new RegExp(n[0] + '[ぁ-ん]'));
  });
  return alts.some(a => { const n = norm(a); return ans.some(x => x && (x.length <= 1 ? (n === x || n === x + 'です') : n.includes(x))) || stems.some(r => r.test(n)); });
}

/* ---------- ぼうけんのデータ（道具・強さ・仲間） ---------- */
const ITEMS = {
  club:{slot:'w', name:'きのぼう', v:2}, sw_bronze:{slot:'w', name:'ブロンズソード', v:5}, sw_iron:{slot:'w', name:'アイアンソード', v:9},
  sw_steel:{slot:'w', name:'はがねのけん', v:14}, sw_mithril:{slot:'w', name:'ミスリルソード', v:20}, sw_fire:{slot:'w', name:'ほのおのけん', v:27},
  sw_light:{slot:'w', name:'ひかりのけん', v:35}, sw_legend:{slot:'w', name:'でんせつのけん', v:45},
  ar_cloth:{slot:'a', name:'たびびとのふく', v:2}, ar_leather:{slot:'a', name:'かわのよろい', v:5}, ar_chain:{slot:'a', name:'くさりのよろい', v:9},
  ar_iron:{slot:'a', name:'てつのよろい', v:14}, ar_mithril:{slot:'a', name:'ミスリルのよろい', v:20}, ar_light:{slot:'a', name:'ひかりのよろい', v:28},
  sh_wood:{slot:'s', name:'きのたて', v:2}, sh_leather:{slot:'s', name:'かわのたて', v:4}, sh_iron:{slot:'s', name:'てつのたて', v:8},
  sh_mithril:{slot:'s', name:'ミスリルのたて', v:13}, sh_light:{slot:'s', name:'ひかりのたて', v:19},
  hm_cap:{slot:'h', name:'かわのぼうし', v:1}, hm_iron:{slot:'h', name:'てつのかぶと', v:4}, hm_mithril:{slot:'h', name:'ミスリルのかぶと', v:8},
  hm_light:{slot:'h', name:'ひかりのかぶと', v:12}
};
const ITEM_ORDER = ['hm_cap', 'sh_wood', 'sw_bronze', 'ar_leather', 'sh_leather', 'sw_iron', 'hm_iron', 'ar_chain', 'sh_iron', 'sw_steel', 'ar_iron',
  'hm_mithril', 'sw_mithril', 'sh_mithril', 'ar_mithril', 'sw_fire', 'hm_light', 'sh_light', 'ar_light', 'sw_light', 'sw_legend'];
const SLOT_NAME = {w:'ぶき', a:'よろい', s:'たて', h:'かぶと'};
const SEED = {atk:{name:'ちからのみ', icon:'i_fruit_atk', stat:'ちから'}, def:{name:'まもりのみ', icon:'i_fruit_def', stat:'まもり'}};
function curLv(){ return lvInfo(S.lvExp[S.level] || 0).l; }
function stats(){
  const g = S.game, L = curLv(), it = k => (ITEMS[g.equip[k]] || {v:0}).v;
  return {lv:L, hpMax:30 + L * 5, atk:4 + L * 2 + it('w') + g.seeds.atk, def:2 + Math.floor(L * 1.5) + it('a') + it('s') + it('h') + g.seeds.def};
}
function heroId(){ const a = ITEMS[S.game.equip.a]; const v = a ? a.v : 0; return v >= 20 ? 'hero3' : v >= 5 ? 'hero2' : 'hero1'; }
/* 主人公の絵：よろいで体（3段階）が、そうびした武器で手に持つ武器がきまる。体の絵に武器の絵を重ねて1枚にする */
function heroSpr(){
  const body = heroId(), wk = WPN[S.game.equip.w] ? S.game.equip.w : 'club', id = body + '+' + wk;
  if (!SPR[id]) {
    const b = SPR[body], w = WPN[wk], rows = b.rows.map(r => r.split('')), pal = Object.assign({}, b.pal), key = {};
    Object.keys(w.pal).forEach((c, i) => { key[c] = '0123456789'[i]; pal[key[c]] = w.pal[c]; });
    w.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.' && rows[WPN_Y + y] && WPN_X + x < rows[WPN_Y + y].length) rows[WPN_Y + y][WPN_X + x] = key[r[x]]; });
    SPR[id] = {rows:rows.map(r => r.join('')), pal};
  }
  return id;
}
function bgOf(){ const L = curLv(); return L >= 35 ? 'img/bg_castle.png' : L >= 15 ? 'img/bg_cave.png' : 'img/bg_field.png'; }
function compKey(mon, strong){ return mon + (strong ? '_s' : ''); }
function compName(key){ const [m, s] = key.split('_'); const sp = SPR[m] || SPR.eye; return s ? sp.alt : sp.name; }
function compInfo(key){ const c = S.game.comps[key] || {exp:0}; return lvInfo(c.exp || 0); }
function compAtk(key){ return Math.round((3 + compInfo(key).l * 2) * (key.endsWith('_s') ? 1.5 : 1)); }
/* 道具を1つもらう（まだ持っていない順に）。強ければ自動でそうびする */
function giveItem(){
  const g = S.game, id = ITEM_ORDER.find(k => !g.items.includes(k));
  if (!id) return giveSeed();
  g.items.push(id);
  const it = ITEMS[id], cur = ITEMS[g.equip[it.slot]];
  const equipped = !cur || it.v > cur.v; if (equipped) g.equip[it.slot] = id;
  return {kind:'item', id, name:it.name, icon:'i_' + id, equipped};
}
function giveSeed(kind){
  const g = S.game; kind = kind || (g.seeds.atk <= g.seeds.def ? 'atk' : 'def');
  g.seeds[kind]++;
  return {kind:'seed', id:kind, name:SEED[kind].name, icon:SEED[kind].icon, stat:SEED[kind].stat};
}
function gotLine(r){
  if (!r) return '';
  return r.kind === 'item' ? `${r.name}を てにいれた！${r.equipped ? '（そうびした）' : ''}` : `${r.name}を たべた！ ${r.stat}が 1 あがった！`;
}

/* ---------- 画面の部品 ---------- */
function typeIn(sel, text, speed){
  const el = typeof sel === 'string' ? $(sel) : sel; if (!el) return Promise.resolve();
  const tk = S.tok;
  el.textContent = '';
  return new Promise(res => {
    let i = 0;
    const step = () => {
      if (tk !== S.tok || !el.isConnected) { res(); return; }
      i++; el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(step, speed || 26); else res();
    };
    step();
  });
}
function setMsg(t){ return typeIn('#msg', t); }
function setHeard(t){ const h = $('#heard'); if (h) h.textContent = t; }
function flash(){ const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 600); }
function shake(){ const s = $app.querySelector('.scr'); if (s) { s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); } }
function isStrong(w){ const e = wsOf(S.level)[w.en]; return !!(e && (e.ng || 0) >= 2); }
function monName(w, strong){ const s = SPR[w.mon] || SPR.eye; return strong ? s.alt : s.name; }
function musicBtn(){ return `<button class="sbtn mus" data-a="music">${BGM.isOn() ? '♪ オン' : '♪ オフ'}</button>`; }
function hpBar(hp, max){ return `<span class="hpbar"><i style="width:${Math.max(0, Math.round(hp / max * 100))}%;background:${hp / max < .3 ? '#ff5a5a' : hp / max < .6 ? '#ffb13b' : '#3fd16a'}"></i></span>`; }
function statusWin(L){
  const st = stats();
  return `<div class="win stat"><div class="row"><b>${NAME}</b><span>Lv ${L.l}</span><span class="ttl">${titleOf(L.l)}</span></div>
<div class="row3"><span>HP ${st.hpMax}</span><span>ちから ${st.atk}</span><span>まもり ${st.def}</span></div>
<div class="xbar"><i style="width:${pct(L)}%"></i></div>
<p class="small r">${L.l >= 99 ? 'さいこうレベル！' : `つぎの レベルまで ${L.need - L.cur}`}</p></div>`;
}
function partyScene(size){
  const g = S.game;
  const mates = g.party.map(k => `<div class="mate">${pix(k.split('_')[0], size * .8, k.endsWith('_s'), 'idle')}</div>`).join('');
  return `<div class="field scene" style="background-image:url(${bgOf()})"><div class="mate">${pix(heroSpr(), size, false, 'idle')}</div>${mates}</div>`;
}
function medalRow(n, pend){
  let s = '';
  for (let i = 0; i < 7; i++) s += i === pend ? '<span class="slot" id="lastslot"></span>' : (i < n ? `<span class="slot on">${pix('medal', 26)}</span>` : '<span class="slot"></span>');
  return `<div class="medals">${s}</div>`;
}
function medalWin(){
  return `<div class="win"><p class="lbl">メダル（7まい そろうと ボーナス）</p>${medalRow(S.stamps, -1)}<p class="small center">これまでに あつめた メダル：${S.medalTotal}まい</p></div>`;
}
function dueTone(n){
  if (n <= REV_PER_DAY) return {col:'#3fd16a', msg:'へいわ'};
  if (n <= REV_PER_DAY * 3) return {col:'#ffb13b', msg:'まものが ふえてきた'};
  return {col:'#ff5a5a', msg:'まものが あふれている'};
}
function backlogWin(){
  const due = dueList(S.level).length, extra = backlog(S.level).length, tn = dueTone(due);
  const days = Math.ceil(due / REV_PER_DAY), filled = Math.min(5, days);
  const segs = [0, 1, 2, 3, 4].map(i => `<i style="background:${i < filled ? tn.col : '#111'}"></i>`).join('');
  return `<div class="win">
<div class="row2"><span>まものの むれ（ふくしゅう まち）</span><b style="color:${tn.col}">${due}ひき</b></div>
<div class="segs">${segs}</div>
<p class="small">${due <= REV_PER_DAY ? 'へいわ。きょうの たたかいで ぜんぶ たおせる' : `あと ${days}日分 ${tn.msg}（1日 ${REV_PER_DAY}ひき ずつ）`}</p>
${extra > 0 ? `<button class="cmd" data-a="review">ふくしゅうだけ たたかう（${Math.min(REV_PER_DAY, extra)}ひき）</button>` : ''}</div>`;
}
function hintHtml(w){
  const head = String(w.main).replace(/（.*?）/g, '').charAt(0);
  return `<p class="small">ヒント：「${esc(head)}…」で はじまる ことば</p>
<p class="exen">${esc(w.ex[0])}<span class="hw">${esc(w.ex[1])}</span>${esc(w.ex[2])}</p>`;
}
function exHtml(w){
  return `<div class="exrow"><p class="exen">${esc(w.ex[0])}<span class="hw">${esc(w.ex[1])}</span>${esc(w.ex[2])}</p><button class="round sm" data-a="sayex" aria-label="例文をきく">🔊</button></div>
<p class="exja">${esc(w.exJa[0])}<span class="hw">${esc(w.exJa[1])}</span>${esc(w.exJa[2])}</p>
${w.pair ? `<p class="pair">${w.pair.lbl === '反対語' ? '⇔ 反対語' : '≒ 似た語'}　${esc(w.pair.en)}（${esc(w.pair.ja)}）</p>` : ''}`;
}
function battleTop(){
  const R = S.run, st = stats();
  const mates = S.game.party.map(k => `<span class="mini">${pix(k.split('_')[0], 26, k.endsWith('_s'))}</span>`).join('');
  return `<div class="win btop"><div class="row2"><span><b>${NAME}</b> Lv ${st.lv}</span><span>HP ${R.hp}/${st.hpMax}</span></div>${hpBar(R.hp, st.hpMax)}
<div class="row2" style="margin-top:4px">${progressHtml()}<span class="minis">${mates}</span></div></div>`;
}

/* ---------- 画面 ---------- */
function render(html, mode){
  stopRec();
  BGM.duck(false);
  S.screen = S.nextScreen || ''; S.nextScreen = '';
  S.tok++;
  document.body.className = mode || '';
  $app.innerHTML = `<div class="scr">${html}</div>`;
  window.scrollTo(0, 0);
}

function select(){
  S.nextScreen = 'select';
  S.resetArm = false;
  const rows = LEVELS.map(l => {
    if (l.locked) return `<button class="cmd dim" data-a="locked">${l.name}の ぼうけん<span class="side">じゅんびちゅう</span></button>`;
    const L = lvInfo(S.lvExp[l.id] || 0), p = knownPct(l.id), n = dueList(l.id).length;
    return `<button class="cmd" data-a="pick" data-l="${l.id}">${l.name}の ぼうけん<span class="side">Lv ${L.l}・おぼえた ${p}%${n > REV_PER_DAY ? `・まもの ${n}` : ''}</span></button>`;
  }).join('');
  render(`
<div class="top"><span></span>${musicBtn()}</div>
<div class="logo"><p class="sub">${NAME}の</p><h1>えいたんご<br>クエスト</h1><p class="ver">テスト版 v4</p></div>
<div class="center stage">${pix(heroSpr(), 112, false, 'idle')}</div>
<div class="win msg" id="msg"></div>
<div class="win menu">${rows}</div>
<div class="win note">
<p>【テスト版】${NAME}専用のリンクです。記録はこの端末と、つないだGoogle（パパアプリ › 英単語 › パパの英単語）に保存されます。</p>
<p id="gasline">${gasLine()}</p>
<p><a href="setup.html" target="_blank">Googleと つなぐ手順（最初の1回だけ）</a></p>
<div id="gasbox" style="display:none;margin-top:8px;"><input id="gasurl" type="url" placeholder="https://script.google.com/macros/s/…/exec"><button class="sbtn" data-a="gasok" style="margin-top:6px;">つなぐ</button> <span id="gasmsg"></span></div>
<div class="btnrow"><button class="sbtn" data-a="gasopen">Googleと つなぐ</button><button class="sbtn" data-a="reset" id="resetb">きろくを けす</button></div></div>`);
  BGM.bgm('title');
  setMsg(`${USER.name}よ、どの ぼうけんに でかける？`);
}

function home(){
  S.nextScreen = 'home';
  const lv = lvlOf(S.level), L = lvInfo(S.lvExp[S.level] || 0), p = planFor(S.level), byEn = byEnOf(S.level);
  const leftRev = p.rev.filter(en => !(en in p.first) && byEn.has(en)).length, leftNew = p.nw.filter(en => !(en in p.first) && byEn.has(en)).length;
  const started = Object.keys(p.first).length > 0;
  const empty = p.rev.length + p.nw.length === 0;
  const more = canMore(S.level), no = runNo(S.level);
  const msg = more ? `きょうの クエストを クリアした！（${no}かいめ）\nまだ ぼうけんに でられるぞ。`
    : p.finished ? 'きょうの クエストは クリアした！\nまた あした ぼうけんに でよう。'
    : empty ? (G.status === 'wait' ? 'モンスターを よびだしている…' : G.status === 'ok' && !(lv.words || []).length ? `${lv.name}の 単語が まだ とどいていない…\n（Apps Script の 貼りかえが ひつようです）` : G.status === 'ok' ? `${lv.name}の モンスターは ぜんぶ たおした！` : 'モンスターを よびだせなかった…\n（ネットを たしかめてください）')
    : (leftRev + leftNew === 0 ? 'にげた モンスターが まだ のこっている！' : `きょうの クエスト：${leftRev + leftNew}ひき\nあたらしい ${leftNew}・ふくしゅう ${leftRev}`);
  const g = S.game;
  render(`
<div class="top"><button class="sbtn" data-a="select">◀ もどる</button>${musicBtn()}<span class="tag">${lv.name}の ぼうけん</span></div>
${statusWin(L)}
${partyScene(76)}
<div class="win msg" id="msg"></div>
${more ? `<button class="btn" data-a="more">▶ もう1回 ぼうけんに でる<small class="bsub">きょう ${no + 1}かいめ（1日${RUNS_PER_DAY}かいまで）</small></button>`
  : p.finished || empty ? '' : `<button class="btn" data-a="start">▶ ${started ? 'たたかいの つづき' : 'たたかう'}</button>`}
<div class="win menu grid3">
<button class="cmd" data-a="equip">そうび</button><button class="cmd" data-a="party">なかま<span class="side">${Object.keys(g.comps).length}</span></button><button class="cmd" data-a="zukan">ずかん<span class="side">${zukanCount()}/20</span></button></div>
${backlogWin()}
${medalWin()}
<p class="foot">v4 ／ ${gasLine()} ／ この級 ${(lv.words || []).length}語・まだ出ていない ${newList(S.level).length}語</p>
<div class="win note"><p>【あそびかた】1回の クエストは あたらしい単語${NEW_PER_DAY}＋ふくしゅう${REV_PER_DAY}（上限${DAY_CAP}）。1日${RUNS_PER_DAY}回まで できます（たからばこと メダルは 1日1回）。英語が2回 読まれたら、合図の音のあと3秒で 日本語の意味を言います（読み上げと聞き取りの間は音楽が止まります）。最初に○の単語は卒業、×と△は翌日やり直し→○で保留→${HOLD_DAYS}日後に定着確認→○で卒業。2回以上まちがえた単語は「強敵」（色ちがい）で出てきて、たおすと たからばこを おとすことがあります。たおした モンスターが なかまに なりたがることもあります（つれていけるのは3匹）。${SR ? '' : (IN_FRAME ? '<br><b>この画面（Claudeの中）では声の聞き取りが使えません。画面のボタンで答えてください。</b>' : '<br><b>この端末・ブラウザでは声の聞き取りが使えません。Chromeで開いてください（それまでは画面のボタンで答えられます）。</b>')}</p></div>`);
  BGM.bgm('field');
  setMsg(msg);
}

/* そうび画面 */
function equipScreen(slot){
  S.nextScreen = 'equip';
  const g = S.game, st = stats();
  const rows = ['w', 'a', 's', 'h'].map(k => {
    const it = ITEMS[g.equip[k]];
    return `<button class="cmd eq ${slot === k ? 'on' : ''}" data-a="eqslot" data-s="${k}"><span class="eqn"><span class="ic">${it ? pix('i_' + g.equip[k], 28) : ''}</span><span>${SLOT_NAME[k]}：${it ? it.name : 'なし'}</span></span><span class="side">${it ? `+${it.v}` : ''}</span></button>`;
  }).join('');
  let pick = '';
  if (slot) {
    const own = g.items.filter(id => ITEMS[id] && ITEMS[id].slot === slot).sort((a, b) => ITEMS[b].v - ITEMS[a].v);
    pick = `<div class="win menu"><p class="lbl">${SLOT_NAME[slot]}を えらぶ</p>${own.map(id => `<button class="cmd eq" data-a="eqset" data-s="${slot}" data-i="${id}"><span class="eqn"><span class="ic">${pix('i_' + id, 28)}</span><span>${ITEMS[id].name}${g.equip[slot] === id ? '（そうびちゅう）' : ''}</span></span><span class="side">${slot === 'w' ? 'ちから' : 'まもり'} +${ITEMS[id].v}</span></button>`).join('')}
${slot !== 'w' && g.equip[slot] ? `<button class="cmd" data-a="eqset" data-s="${slot}" data-i="">はずす</button>` : ''}</div>`;
  }
  const got = g.items.length, all = Object.keys(ITEMS).length;
  render(`
<div class="top"><button class="sbtn" data-a="home">◀ もどる</button><span class="tag">そうび</span></div>
<div class="win stat"><div class="row"><b>${NAME}</b><span>Lv ${st.lv}</span><span class="ttl">${titleOf(st.lv)}</span></div>
<div class="row3"><span>HP ${st.hpMax}</span><span>ちから ${st.atk}</span><span>まもり ${st.def}</span></div>
<p class="small">ちからのみ ${g.seeds.atk}こ・まもりのみ ${g.seeds.def}こ たべた／道具 ${got}/${all}こ</p></div>
<div class="field scene short" style="background-image:url(${bgOf()})"><div class="mate">${pix(heroSpr(), 92, false, 'idle')}</div></div>
<div class="win menu">${rows}</div>
${pick}
<p class="small center">道具は、たからばこ（1日のクエストをクリア）・強敵・レベル5ごとに 手に入ります</p>`);
  BGM.bgm('field');
}

/* なかま画面 */
function partyScreen(){
  S.nextScreen = 'party';
  const g = S.game, keys = Object.keys(g.comps);
  const rows = keys.length ? keys.map(k => {
    const inP = g.party.includes(k), L = compInfo(k);
    return `<button class="cmd mrow ${inP ? 'on' : ''}" data-a="ptoggle" data-k="${k}"><span class="eqn"><span class="ic">${pix(k.split('_')[0], 44, k.endsWith('_s'))}</span><span>${compName(k)}<br><small>Lv ${L.l}・こうげき ${compAtk(k)}</small></span></span><span class="side">${inP ? 'つれている' : 'まっている'}</span></button>`;
  }).join('') : '<p class="small">まだ なかまは いない。たおした モンスターが ついて きたがることがある。</p>';
  render(`
<div class="top"><button class="sbtn" data-a="home">◀ もどる</button><span class="tag">なかま</span></div>
${partyScene(70)}
<div class="win msg" id="msg"></div>
<div class="win menu">${rows}</div>
<p class="small center">つれていけるのは 3匹まで。つれている なかまも いっしょに こうげきして、けいけんちを もらって 強くなる。</p>`);
  BGM.bgm('field');
  setMsg(keys.length ? 'だれを つれていく？（さわると いれかわる）' : 'なかまは まだ いない。');
}

/* ずかん */
function zukanCount(){ const m = S.game.mons; return Object.keys(m).filter(k => (m[k].seen || 0) > 0).length; }
function zukanScreen(){
  S.nextScreen = 'zukan';
  const m = S.game.mons;
  const cell = (id, s) => {
    const k = compKey(id, s), e = m[k] || {}, seen = (e.seen || 0) > 0, sp = SPR[id];
    return `<div class="zc">${pix(id, 54, s, '', seen ? null : '#20203a')}<p>${seen ? (s ? sp.alt : sp.name) : '？？？'}</p><p class="small">${seen ? `たおした ${e.def || 0}${S.game.comps[k] ? '・なかま' : ''}` : ''}</p></div>`;
  };
  render(`
<div class="top"><button class="sbtn" data-a="home">◀ もどる</button><span class="tag">ずかん ${zukanCount()}/20</span></div>
<div class="win"><p class="lbl">モンスター</p><div class="zgrid">${MON_IDS.map(id => cell(id, false)).join('')}</div></div>
<div class="win"><p class="lbl">強敵（色ちがい）</p><div class="zgrid">${MON_IDS.map(id => cell(id, true)).join('')}</div></div>`);
  BGM.bgm('field');
}

function newRun(mode, all, queue, first){
  S.run = {mode, phase:'main', round:0, all, queue, idx:0, first:first || {}, retryFailed:[], recovered:0, log:[], hp:stats().hpMax,
           combo:0, maxCombo:0, gains:{o:0, d:0, x:0, combo:0, retry:0, stamp:0, full:0}, cnt:{o:0, d:0, x:0}, expStart:S.lvExp[S.level] || 0, got:[]};
}
function startRun(){
  audio(); BGM.unlock();
  const p = planFor(S.level), byEn = byEnOf(S.level);
  const all = p.rev.concat(p.nw).map(en => byEn.get(en)).filter(Boolean);
  if (!all.length) { home(); return; }
  const leftRev = p.rev.filter(en => !(en in p.first)).map(en => byEn.get(en)).filter(Boolean);
  const leftNew = p.nw.filter(en => !(en in p.first)).map(en => byEn.get(en)).filter(Boolean);
  newRun('daily', all, shuffle(leftRev).concat(shuffle(leftNew)), Object.assign({}, p.first));
  if (!S.run.queue.length) { S.run.idx = 0; endRound(); return; }
  showCard();
}
function startReview(){
  audio(); BGM.unlock();
  const q = backlog(S.level).slice(0, REV_PER_DAY);
  if (!q.length) { home(); return; }
  newRun('review', q.slice(), shuffle(q.slice()), {});
  showCard();
}
function cur(){ const R = S.run; return R.queue[R.idx]; }
function progressHtml(){
  const R = S.run, n = R.queue.length;
  if (R.phase === 'main') return `<span class="prog">${R.mode === 'review' ? 'ふくしゅう ' : ''}${R.idx + 1} / ${n}<span class="minibar"><i style="width:${Math.round(R.idx / n * 100)}%"></i></span></span>`;
  return `<span class="prog">もう1回の たたかい ${R.round}（${R.idx + 1}/${n}）</span>`;
}

function showCard(){
  const R = S.run, w = cur();
  R.step = 0; R.hint = (R.phase === 'retry' && R.round >= 3);
  R.heard = ''; R.heardAll = ''; R.byVoice = false;
  R.strong = isStrong(w); R.mon = monName(w, R.strong); R.joinKey = R.joinKey || null;
  const mk = compKey(w.mon, R.strong), mons = S.game.mons; mons[mk] = mons[mk] || {seen:0, def:0}; mons[mk].seen++;
  render(`
${battleTop()}
<div class="field" style="background-image:url(${bgOf()})">${R.strong ? '<span class="strong">強敵</span>' : ''}<div id="mon">${pix(w.mon, 150, R.strong, 'appear')}</div></div>
<div class="win word"><span class="theme">${esc(w.theme)}</span><div class="en">${esc(w.en)}</div><button class="round" data-a="again" aria-label="もう一度きく">🔊</button></div>
<div id="hintbox" class="win hint ${R.hint ? 'show' : ''}">${hintHtml(w)}</div>
<div class="win msg" id="msg"></div>
<div class="microw"><div class="ear" id="ear"><span>🎤</span><span class="count" id="count"></span></div></div>
<p class="heard" id="heard"></p>
<div class="center"><button class="sbtn" id="hintbtn" data-a="hint" ${R.hint ? 'style="display:none"' : ''}>ヒントを みる</button></div>
<div class="fb"><span>声が うまく いかないとき：</span><button class="sbtn" data-a="selfok">○ わかった</button><button class="sbtn" data-a="selfng">× わからない</button></div>`, 'battle');
  BGM.bgm('battle');
  sfx.encounter();
  runCard();
}
/* 1ページで自動：発音2回 → すぐ日本語で答える(3秒)。この間は音楽を止める */
async function runCard(){
  const R = S.run, w = cur(), tk = S.tok;
  const alive = () => tk === S.tok && S.run === R;
  setMsg(`${R.mon}が あらわれた！`);
  await sleep(700); if (!alive()) return;
  BGM.duck(true);
  await speakWord(w); if (!alive()) return;
  if (!SR) { BGM.duck(false); setMsg('意味が わかったら\n下の ボタンで こたえよう'); return; }
  R.step = 2;
  await answerPhase(tk, 0);
}
async function answerPhase(tk, attempt){
  const R = S.run, w = cur();
  const alive = () => tk === S.tok && S.run === R;
  setMsg(attempt ? 'もう いちど！ 日本語で いうと？' : `${USER.name}は どうする？\n日本語で 意味を となえよ！`);
  await sleep(500); if (!alive()) return;
  setHeard('');
  const a = await listenFor('ja-JP', 3000); if (!alive()) return;
  if (a.alts) { R.heard = a.alts[0]; R.heardAll = a.alts.join(' / '); judge(jaOk(a.alts, w), true); return; }
  if (HARD.includes(a.err)) { BGM.duck(false); setHeard(errMsg(a.err)); setMsg('下の ボタンで こたえよう'); return; }
  if (attempt === 0) { setMsg('……きこえなかった。'); await sleep(900); if (!alive()) return; return answerPhase(tk, 1); }
  judge(false, true);
}

function judge(ok, byVoice){
  const R = S.run;
  R.byVoice = byVoice;
  applyResult(ok ? (R.hint ? 'd' : 'o') : 'x');
  showAnswer();
}
function applyResult(out){
  const R = S.run, w = cur(), st = stats();
  const rec = {out, comboBefore:R.combo, add:0, comboBonus:false, hpBefore:R.hp};
  if (R.phase === 'main') {
    R.first[w.en] = out; R.cnt[out]++;
    const su = updateStatus(w, out);
    rec.prevWs = su.prev; rec.stBefore = su.before;
    if (R.mode === 'daily') { const p = S.plans[S.level]; if (p) p.first[w.en] = out; }
    R.log.push({t:new Date().toISOString(), lv:lvlOf(S.level).name, en:w.en, ja:w.main, res:{o:'○', d:'△', x:'×'}[out], retry:'',
                kind:su.before === 'new' ? 'あたらしい' : 'ふくしゅう', st:ST_LABEL[su.before] + '→' + ST_LABEL[su.after], heard:R.byVoice ? (R.heardAll || R.heard || '') : ''});
    if (out === 'o') {
      rec.add = 10; R.gains.o += 10; R.combo++; R.maxCombo = Math.max(R.maxCombo, R.combo);
      if (R.combo % 3 === 0) { rec.add += 5; R.gains.combo += 5; rec.comboBonus = true; }
    } else if (out === 'd') { rec.add = 5; R.gains.d += 5; R.combo = 0; }
    else { rec.add = 2; R.gains.x += 2; R.combo = 0; }
  } else {
    if (out === 'x') R.retryFailed.push(w);
    else { rec.add = 5; R.gains.retry += 5; R.recovered++; const lg = R.log.find(x => x.en === w.en); if (lg) lg.retry = `○（${R.round}かいめ）`; }
  }
  addExp(rec.add);
  /* ここから下は ぼうけんの演出（学習の記録には影響しない） */
  const mk = compKey(w.mon, R.strong), g = S.game;
  if (out === 'x') {
    const monAtk = (6 + st.lv * 1.4) * (R.strong ? 1.5 : 1);
    rec.taken = Math.max(1, Math.round(monAtk - st.def * 0.4 + Math.random() * 3));
    rec.held = R.hp - rec.taken < 1;
    R.hp = Math.max(1, R.hp - rec.taken);
  } else {
    rec.crit = Math.random() < 1 / 12;
    rec.dmg = Math.round(st.atk * (0.85 + Math.random() * 0.3) * (rec.crit ? 2 : 1));
    rec.mates = g.party.map(k => ({k, d:Math.round(compAtk(k) * (0.85 + Math.random() * 0.3))}));
    g.mons[mk] = g.mons[mk] || {seen:1, def:0}; g.mons[mk].def++;
    g.party.forEach(k => { g.comps[k].exp = (g.comps[k].exp || 0) + rec.add; });
    rec.mateExp = rec.add;
    if (R.phase === 'main' && out === 'o') {
      if (R.strong && Math.random() < 0.4) { rec.drop = giveItem(); R.got.push(rec.drop); }
      if (!g.comps[mk] && !R.joinKey) {
        g.pity[mk] = (g.pity[mk] || 0) + 1;
        if (Math.random() < (R.strong ? 0.2 : 0.08) || g.pity[mk] >= 10) { R.joinKey = mk; rec.join = true; }
      }
    }
  }
  save();
  R.last = rec;
}
function revertResult(){
  const R = S.run, w = cur(), rec = R.last, g = S.game;
  addExp(-rec.add); R.combo = rec.comboBefore;
  if (rec.out === 'x') { R.hp = rec.hpBefore; }
  if (R.phase === 'main') {
    R.cnt[rec.out]--; delete R.first[w.en];
    const ws = wsOf(S.level); if (rec.prevWs) ws[w.en] = rec.prevWs; else delete ws[w.en];
    if (R.mode === 'daily') { const p = S.plans[S.level]; if (p) delete p.first[w.en]; }
    const i = R.log.map(x => x.en).lastIndexOf(w.en); if (i >= 0) R.log.splice(i, 1);
    if (rec.out === 'o') { R.gains.o -= 10; if (rec.comboBonus) R.gains.combo -= 5; }
    else if (rec.out === 'd') R.gains.d -= 5;
    else R.gains.x -= 2;
  } else {
    if (rec.out === 'x') R.retryFailed.pop();
    else { R.recovered--; R.gains.retry -= 5; const lg = R.log.find(x => x.en === w.en); if (lg) lg.retry = ''; }
  }
  if (rec.join) R.joinKey = null;
  if (rec.mateExp) g.party.forEach(k => { g.comps[k].exp = Math.max(0, (g.comps[k].exp || 0) - rec.mateExp); });
}

function showAnswer(){
  const R = S.run, w = cur(), rec = R.last, out = rec.out;
  const heardLine = R.byVoice && R.heard ? `<p class="heard">きこえた：${esc(R.heardAll || R.heard)}</p>` : '';
  const ans = `<div class="win ans"><div class="en">${esc(w.en)}</div><div class="ja">${esc(w.main)}</div>${exHtml(w)}</div>`;
  const bg = `background-image:url(${bgOf()})`;
  if (out === 'o' || out === 'd') {
    const lines = [`${USER.name}の こうげき！${rec.crit ? ' ひっさつの いちげき！' : ''}`, `${R.mon}に ${rec.dmg}の ダメージ！`];
    if (rec.mates.length) lines.push(`なかまも こうげき！（${rec.mates.map(m => `${compName(m.k)} ${m.d}`).join('・')}）`);
    lines.push(`${R.mon}を ${R.phase === 'retry' ? 'こんどこそ ' : ''}たおした！ けいけんち ${rec.add}${rec.comboBonus ? '（れんげき！）' : ''}`);
    if (rec.drop) lines.push(`${R.mon}は たからばこを おとした！ ${gotLine(rec.drop)}`);
    render(`
${battleTop()}
<div class="field short" style="${bg}">${pix(w.mon, 110, R.strong, 'vanish')}<span class="dmg ${rec.crit ? 'crit' : ''}">${rec.dmg}</span>${rec.mates.map((m, i) => `<span class="dmg mate${i}">${m.d}</span>`).join('')}</div>
<div class="win msg" id="msg"></div>
${rec.drop ? `<div class="win got"><span class="ic">${pix(rec.drop.icon, 34)}</span><span>${esc(gotLine(rec.drop))}</span></div>` : ''}
${ans}
${R.phase === 'main' && out === 'd' ? '<p class="small center">このあと もう1回の たたかいで また でてくる</p>' : ''}
${heardLine}
<button class="btn" data-a="next">つぎへ ▶</button>`, 'battle');
    sfx.hit(); setTimeout(() => sfx.defeat(), 250);
    if (rec.drop) setTimeout(() => BGM.jingle('item', 'battle'), 900);
    setMsg(lines.join('\n')); speakEx(w, false);
  } else {
    const st = stats();
    const lines = [`${R.mon}の こうげき！`, rec.held ? `${USER.name}は なんとか もちこたえた！` : `${USER.name}は ${rec.taken}の ダメージを うけた！`,
      `${R.mon}は にげだした……`, R.phase === 'main' ? 'このあと もう いちど あらわれるぞ！' : 'まだ あきらめるな！'];
    render(`
${battleTop()}
<div class="field short" style="${bg}">${pix(w.mon, 110, R.strong, 'flee')}<span class="dmg hurt">-${rec.taken}</span></div>
<div class="win msg" id="msg"></div>
${ans}
${R.phase === 'main' ? '<p class="small center">けいけんち 2（チャレンジ）</p>' : ''}
${heardLine}
<div class="two">${R.byVoice ? '<button class="btn ok" data-a="override">あっていた<small>○にする</small></button>' : ''}<button class="btn" data-a="next">つぎへ ▶</button></div>`, 'battle');
    shake(); sfx.ng(); setTimeout(() => sfx.flee(), 450);
    setMsg(lines.join('\n')); speakEx(w, true);
    void st;
  }
}

/* 仲間になりたがる場面 */
function showJoin(){
  const R = S.run, k = R.joinKey, nm = compName(k), g = S.game;
  R.joinShown = true;
  render(`
<div class="field" style="background-image:url(${bgOf()})"><div>${pix(k.split('_')[0], 150, k.endsWith('_s'), 'idle')}</div></div>
<div class="win msg" id="msg"></div>
<div class="win menu"><button class="cmd" data-a="joinyes">はい</button><button class="cmd" data-a="joinno">いいえ</button></div>
<p class="small center">${g.party.length >= 3 ? 'いまの パーティーは いっぱい。なかまにすると「まっている」に はいる' : 'なかまにすると いっしょに たたかう'}</p>`, 'battle');
  BGM.jingle('join', 'battle');
  setMsg(`${nm}が ${USER.name}を じっと みている……\nついて きたそうに している！\nなかまに しますか？`);
}
function afterJoin(yes){
  const R = S.run, k = R.joinKey, g = S.game;
  R.joinKey = null; R.joinShown = false;
  if (yes) {
    g.comps[k] = {exp:0, joined:today()}; g.pity[k] = 0;
    if (g.party.length < 3) g.party.push(k);
    save();
    render(`
<div class="field" style="background-image:url(${bgOf()})"><div class="mate">${pix(heroSpr(), 100, false, 'idle')}</div><div class="mate">${pix(k.split('_')[0], 100, k.endsWith('_s'), 'idle')}</div></div>
<div class="win msg" id="msg"></div>
<button class="btn" data-a="next2">つぎへ ▶</button>`, 'battle');
    setMsg(`${compName(k)}が なかまに なった！${g.party.includes(k) ? '' : '\n（パーティーが いっぱいなので まっている）'}`);
  } else { g.pity[k] = 0; save(); nextCard(true); }
}

function nextCard(skipJoin){
  const R = S.run;
  if (!skipJoin && R.joinKey && !R.joinShown) { showJoin(); return; }
  R.idx++;
  if (R.idx < R.queue.length) showCard(); else endRound();
}
function endRound(){
  const R = S.run;
  if (R.phase === 'main') {
    const rem = R.all.filter(w => R.first[w.en] !== 'o');
    if (!rem.length) { finish(); return; }
    R.phase = 'retry'; R.round = 1; R.queue = shuffle(rem.slice());
  } else {
    if (!R.retryFailed.length) { finish(); return; }
    R.round++; R.queue = shuffle(R.retryFailed.slice());
  }
  R.retryFailed = []; R.idx = 0;
  retryIntro();
}
function retryIntro(){
  const R = S.run, n = R.queue.length;
  const msg = R.round === 1 ? `にげた モンスターが もどってきた！\nのこり ${n}ひき。ぜんぶ たおそう！` : `${R.round}かいめの たたかい！\nのこり ${n}ひき`;
  const group = R.queue.slice(0, 3).map(w => pix(w.mon, 84, isStrong(w), 'idle')).join('');
  render(`
<div class="field group" style="background-image:url(${bgOf()})">${group}</div>
<div class="win msg" id="msg"></div>
${R.round >= 3 ? '<p class="small center">こんどは さいしょから ヒントが でる</p>' : ''}
<button class="btn" data-a="go">たたかう ▶</button>`, 'battle');
  BGM.bgm('battle');
  sfx.encounter(); setMsg(msg);
}

function finish(){
  const R = S.run, t = today(), g = S.game;
  const stampNow = R.mode === 'daily' && S.stampDate !== t;
  if (R.mode === 'daily') { const p = S.plans[S.level]; if (p) p.finished = true; }
  let full = false, chestGot = null;
  if (stampNow) {
    S.stampDate = t; S.stamps++; S.medalTotal++;
    R.gains.stamp = 50; addExp(50);
    full = S.stamps >= 7;
    if (full) { R.gains.full = 200; addExp(200); }
    g.chests++;
    chestGot = g.chests % 2 === 1 ? giveItem() : giveSeed();
  }
  /* レベル5ごとの ごほうび */
  const fromL = lvInfo(R.expStart).l, toL = lvInfo(S.lvExp[S.level] || 0).l, bonus = [];
  for (let l = fromL + 1; l <= toL; l++) if (l % 5 === 0) bonus.push({l, got:giveItem()});
  queueLog(R.log); R.log = [];
  save();
  pushSave().then(ok => { const s = $('#savemsg'); if (s) s.textContent = ok ? 'ぼうけんの きろくを Googleに かきこみました' : (G.url ? 'Googleには あとで かきこみます' : ''); });
  const gn = R.gains, from = lvInfo(R.expStart);
  const rows = [
    ['○ たおした', gn.o, true], ['△ ヒントで たおした', gn.d], ['× チャレンジ', gn.x], ['れんげき ボーナス', gn.combo],
    ['もう1回の たたかい', gn.retry], ['たからばこ', gn.stamp, stampNow], ['メダル7まい ボーナス', gn.full]
  ].filter(r => r[2] || r[1] > 0).map(r => `<div class="gr"><span>${r[0]}</span><span>+${r[1]}</span></div>`).join('');
  const total = (S.lvExp[S.level] || 0) - R.expStart;
  const gotList = R.got.concat(chestGot ? [chestGot] : [], bonus.map(b => b.got));
  render(`
<div class="win msg big" id="msg"></div>
${partyScene(64)}
<div class="win"><p class="lbl">さいしょの こたえ</p><div class="cnts">
<div>たおした<b>${R.cnt.o}</b></div><div>ヒント<b>${R.cnt.d}</b></div><div>にげられた<b>${R.cnt.x}</b></div></div>
${R.maxCombo >= 2 ? `<p class="small center">さいこう ${R.maxCombo}れんげき</p>` : ''}</div>
${stampNow ? `<div class="win center"><div id="chest">${pix('chest', 96)}</div><p class="small" id="chestmsg">たからばこが ある！</p>${medalRow(S.stamps - 1, S.stamps - 1)}</div>` : ''}
<div class="win"><p class="lbl">${NAME}の レベル</p><div class="lvrow"><span>Lv <b id="lvn">${from.l}</b>　<span id="ttl">${titleOf(from.l)}</span></span><span class="lvup" id="lvup">レベルが あがった！</span></div>
<div class="xbar big"><i id="xbar" style="width:${pct(from)}%"></i></div>
<p class="small r" id="xnext">&nbsp;</p>
<p class="small" id="lvmsg"></p>
<div class="gains">${rows}<div class="gr tot"><span>ごうけい</span><span>+${total}</span></div></div></div>
${gotList.length ? `<div class="win"><p class="lbl">きょう てにいれた もの</p>${gotList.map(r => `<div class="got"><span class="ic">${pix(r.icon, 28)}</span><span>${esc(r.name)}${r.kind === 'item' && r.equipped ? '（そうびした）' : ''}</span></div>`).join('')}</div>` : ''}
<p class="small center" id="savemsg"></p>
<button class="btn" data-a="home">ホームへ ▶</button>`, '');
  BGM.jingle('victory', 'field');
  setMsg(`クエスト クリア！\n${R.recovered ? `にげた モンスター ${R.recovered}ひきも たおした。` : 'すべての モンスターを たおした！'}`);
  const tk = S.tok;
  if (stampNow) setTimeout(() => {
    if (tk !== S.tok) return;
    const c = $('#chest'); if (c) c.innerHTML = pix('chestOpen', 96, false, 'pop');
    const m = $('#chestmsg'); if (m) m.textContent = `たからばこを あけた！ ${gotLine(chestGot)}　メダルも 1まい てにいれた！${full ? ' メダルが 7まい そろった！ ボーナス +200' : `（あと ${7 - S.stamps}まいで ボーナス）`}`;
    const s = $('#lastslot'); if (s) { s.className = 'slot on drop'; s.innerHTML = pix('medal', 26); }
    BGM.jingle('item', 'field'); sfx.chest();
  }, 3300);
  setTimeout(() => { if (tk === S.tok) animateExp(R.expStart, S.lvExp[S.level] || 0, tk, bonus); }, stampNow ? 5000 : 3300);
}
async function animateExp(fromExp, toExp, tk, bonus){
  let a = lvInfo(fromExp);
  const b = lvInfo(toExp);
  const bar = $('#xbar'), lvn = $('#lvn'), up = $('#lvup'), nx = $('#xnext'), ttl = $('#ttl'), lm = $('#lvmsg');
  if (!bar) return;
  const t0 = titleOf(a.l), notes = [];
  while (a.l < b.l) {
    bar.style.transition = 'width .7s steps(10)'; bar.style.width = '100%';
    await sleep(750); if (tk !== S.tok) return;
    bar.style.transition = 'none'; bar.style.width = '0%';
    a = {l:a.l + 1}; lvn.textContent = a.l; up.classList.add('on'); flash(); BGM.jingle('levelup', 'field');
    ttl.textContent = titleOf(a.l);
    const bz = (bonus || []).find(x => x.l === a.l);
    if (lm) lm.textContent = `${USER.name}は レベル ${a.l}に あがった！${bz ? ` ごほうびに ${bz.got.name}を てにいれた！` : ''}`;
    if (bz) notes.push(`Lv${bz.l}の ごほうび：${bz.got.name}`);
    await sleep(2000); if (tk !== S.tok) return;
  }
  if (lm && b.l > lvInfo(fromExp).l) lm.textContent = `${USER.name}は レベル ${b.l}に あがった！${titleOf(b.l) !== t0 ? ` しょうごう「${titleOf(b.l)}」を てにいれた！` : ''}${notes.length ? '\n' + notes.join('・') : ''}`;
  void bar.offsetWidth;
  bar.style.transition = 'width .7s steps(10)'; bar.style.width = pct(b) + '%';
  nx.textContent = b.l >= 99 ? 'さいこうレベル！' : `つぎの レベルまで あと ${b.need - b.cur}`;
}

/* ---------- ボタン ---------- */
const ACT = {
  start: startRun,
  review: startReview,
  select: select,
  pick(d){ S.level = d.l; save(); pushSave(); home(); },
  equip(){ equipScreen(''); },
  eqslot(d){ equipScreen(d.s); },
  eqset(d){ const g = S.game; if (d.s === 'w' && !d.i) return; g.equip[d.s] = d.i || ''; save(); sfx.chest(); equipScreen(''); },
  party: partyScreen,
  ptoggle(d){
    const g = S.game, k = d.k, i = g.party.indexOf(k);
    if (i >= 0) g.party.splice(i, 1);
    else if (g.party.length < 3) g.party.push(k);
    else { setMsg('つれていけるのは 3匹まで。だれかを まっているに してね。'); return; }
    save(); partyScreen();
  },
  zukan: zukanScreen,
  music(){ BGM.toggle(); const b = $app.querySelector('[data-a=music]'); if (b) b.textContent = BGM.isOn() ? '♪ オン' : '♪ オフ'; },
  gasopen(){ const b = $('#gasbox'); if (b) b.style.display = 'block'; const i = $('#gasurl'); if (i) i.value = G.url || ''; },
  async gasok(){
    const i = $('#gasurl'), m = $('#gasmsg'); const u = (i ? i.value : '').trim();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)) { if (m) m.textContent = 'URLが ちがうようです（https://script.google.com/… を はりつけてください）'; return; }
    if (m) m.textContent = 'たしかめています…';
    G.url = u;
    try { const j = await gasGet({a:'words'}); if (!j || !j.ok) throw new Error('ng'); }
    catch (e) { if (m) m.textContent = 'つながりませんでした。URLと「アクセスできるユーザー：全員」を たしかめてください'; G.url = lsGet(GAS_KEY) || ''; return; }
    lsSet(GAS_KEY, u); await syncStart(); await pushSave(); select();
  },
  locked(){ setMsg('1級の ぼうけんは まだ じゅんびちゅうだ。'); },
  reset(){
    const b = $('#resetb');
    if (!S.resetArm) { S.resetArm = true; if (b) b.textContent = 'もう一度 おすと けします'; return; }
    try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(LOG_KEY()); } catch (e) {}
    S.exp = 0; S.lvExp = {'2':0, p1:0}; S.wst = {'2':{}, p1:{}}; S.plans = {}; S.stampDate = ''; S.stamps = 0; S.medalTotal = 0; S.level = '2'; S.game = freshGame();
    save(); pushSave();
    select();
  },
  again(){ showCard(); },
  hint(){ const R = S.run; R.hint = true; const h = $('#hintbox'); if (h) h.classList.add('show'); const b = $('#hintbtn'); if (b) b.style.display = 'none'; },
  selfok(){ stopRec(); judge(true, false); },
  selfng(){ stopRec(); judge(false, false); },
  override(){ const R = S.run; revertResult(); applyResult(R.hint ? 'd' : 'o'); R.byVoice = false; showAnswer(); },
  sayex(){ speakEx(cur(), false); },
  next(){ nextCard(false); },
  next2(){ nextCard(true); },
  joinyes(){ afterJoin(true); },
  joinno(){ afterJoin(false); },
  more(){ if (!canMore(S.level)) { home(); return; } makePlan(S.level, runNo(S.level) + 1); startRun(); },
  go: showCard,
  home(){ if (S.stamps >= 7) { S.stamps = 0; save(); } S.run = null; home(); }
};
$app.addEventListener('click', e => {
  BGM.unlock();
  const b = e.target.closest('[data-a]'); if (!b) return;
  sfx.tap();
  const f = ACT[b.dataset.a]; if (f) f(b.dataset);
});

(function setupFromHash(){
  const m = /[#&]gas=([^&]+)/.exec(location.hash || '');
  if (m) { lsSet(GAS_KEY, decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname + location.search); }
})();
loadSave();
select();
syncStart().then(() => { if (S.screen === 'select') select(); else if (S.screen === 'home') home(); });
