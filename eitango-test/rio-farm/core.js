/* リオのぼくじょう：単語を覚える部分。eitango-test/app.js（v12）の写しに、牧場へつなぐ所（「牧場:」と書いた行）を足したもの。
   出題ルール・判定・Googleの記録は app.js と同じ。 */
const LEVELS = [
  {id:'4', name:'4級レベル', hidden:true, words:[
  {en:'hot', ja:['あつい','暑い','熱い','厚い','暑','熱'], main:'あつい', emoji:'🔥', theme:'ようす・てんき', tc:'#FAEEDA', tt:'#633806',
   ex:["It's ", ' today.'], exJa:['きょうは ', 'あつい', ' ね。'], pair:{lbl:'はんたい', emoji:'🧊', en:'cold', ja:'さむい・つめたい'}},
  {en:'apple', ja:['りんご','林檎'], main:'りんご', emoji:'🍎', theme:'たべもの', tc:'#FBEAF0', tt:'#72243E',
   ex:['I eat an ', '.'], exJa:['わたしは ', 'りんご', ' を たべます。'], pair:{lbl:'なかま', emoji:'🍌', en:'banana', ja:'バナナ'}},
  {en:'dog', ja:['いぬ','犬','わんちゃん','わんこ'], main:'いぬ', emoji:'🐶', theme:'どうぶつ', tc:'#E1F5EE', tt:'#085041',
   ex:['I have a ', '.'], exJa:['わたしは ', 'いぬ', ' を かっています。'], pair:{lbl:'なかま', emoji:'🐱', en:'cat', ja:'ねこ'}},
  {en:'big', ja:['おおきい','大きい','大き','でかい'], main:'おおきい', emoji:'🐘', theme:'ようす・てんき', tc:'#FAEEDA', tt:'#633806',
   ex:['This box is ', '.'], exJa:['この はこは ', 'おおきい', ' です。'], pair:{lbl:'はんたい', emoji:'🐜', en:'small', ja:'ちいさい'}},
  {en:'borrow', ja:['かりる','借りる','借り','借'], main:'かりる', emoji:'📚', theme:'がっこう・ともだち', tc:'#E6F1FB', tt:'#0C447C',
   ex:['Can I ', ' your pen?'], exJa:['ペンを ', 'かりても', ' いい？'], pair:{lbl:'はんたい', emoji:'🤲', en:'lend', ja:'かす'}, illust:true}
]},
  {id:'3', name:'3級レベル', words:[
  {en:'forget', ja:['わすれる','忘れる','忘れ','わすれ'], main:'わすれる', emoji:'💭', theme:'きもち・あたま', tc:'#EEEDFE', tt:'#3C3489',
   ex:["Don't ", ' your bag.'], exJa:['かばんを ', 'わすれないで', 'ね。'], pair:{lbl:'はんたい', emoji:'🧠', en:'remember', ja:'おぼえている'}},
  {en:'quiet', ja:['しずか','静か'], main:'しずかな', emoji:'🤫', theme:'ようす・てんき', tc:'#FAEEDA', tt:'#633806',
   ex:['The library is ', '.'], exJa:['としょかんは ', 'しずか', ' です。'], pair:{lbl:'はんたい', emoji:'📢', en:'noisy', ja:'うるさい'}},
  {en:'village', ja:['むら','村'], main:'むら', emoji:'🏡', theme:'まち', tc:'#EAF3DE', tt:'#27500A',
   ex:['I live in a small ', '.'], exJa:['わたしは ちいさな ', 'むら', ' に すんでいます。'], pair:{lbl:'なかま', emoji:'🏙️', en:'town', ja:'まち'}},
  {en:'climb', ja:['のぼる','登る','上る','のぼ','登'], main:'のぼる', emoji:'🧗', theme:'うごき', tc:'#FAECE7', tt:'#712B13',
   ex:["Let's ", ' the mountain.'], exJa:['やまに ', 'のぼろう', '。'], pair:null},
  {en:'hospital', ja:['びょういん','病院'], main:'びょういん', emoji:'🏥', theme:'まち', tc:'#EAF3DE', tt:'#27500A',
   ex:['My mom works at a ', '.'], exJa:['ママは ', 'びょういん', ' で はたらいています。'], pair:{lbl:'なかま', emoji:'🏫', en:'school', ja:'がっこう'}}
]},
  {id:'p2', name:'準2級レベル', locked:true},
  {id:'2', name:'2級レベル', locked:true}
];
LEVELS.forEach(l => (l.words || []).forEach(w => { if (w.ex.length === 2) w.ex = [w.ex[0], w.en, w.ex[1]]; }));
const lvlOf = id => LEVELS.find(l => l.id === id);

/* ---------- Google（受け取り係）とのやりとり ---------- */
const GAS_KEY = 'eitango-gas', WCACHE_KEY = 'eitango-words-cache';
const THEMES = {'ようす・てんき':['#FAEEDA','#633806'], 'たべもの':['#FBEAF0','#72243E'], 'どうぶつ':['#E1F5EE','#085041'],
  'がっこう・ともだち':['#E6F1FB','#0C447C'], 'きもち・あたま':['#EEEDFE','#3C3489'], 'まち':['#EAF3DE','#27500A'], 'うごき':['#FAECE7','#712B13'],
  'いえ・かぞく':['#FBEAF0','#993556'], 'からだ':['#FAECE7','#993C1D'], 'じかん・かず':['#E6F1FB','#185FA5'], 'しぜん':['#EAF3DE','#3B6D11'],
  'スポーツ・あそび':['#E1F5EE','#0F6E56'], 'ことば':['#F1EFE8','#444441'], 'しごと・せかい':['#EEEDFE','#534AB7']};
const G = {url:'', status:'off', msg:''};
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
  const th = THEMES[r.theme] || ['#F1EFE8', '#444441'];
  return {en, ja:ja.length ? ja : [en], main:r.main || ja[0] || '', emoji:r.emoji || '⭐', theme:r.theme || 'たんご', tc:th[0], tt:th[1],
    ex:ex || [en, '', ''], exJa, pair:r.pairEn ? {lbl:r.pairLbl || 'なかま', emoji:r.pairEmoji || '', en:r.pairEn, ja:r.pairJa || ''} : null,
    illust:en.toLowerCase() === 'borrow'};
}
function applyWords(levels){
  let n = 0;
  LEVELS.forEach(l => {
    const rows = (levels || {})[l.id];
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
  const L4 = lvInfo(S.lvExp['4'] || 0), L3 = lvInfo(S.lvExp['3'] || 0);
  const k = id => `${knownCount(id)}/${(lvlOf(id).words || []).length}語`;
  return {exp:S.exp, lv4:L4.l, known4:k('4'), due4:dueList('4').length, lv3:L3.l, known3:k('3'), due3:dueList('3').length, stamps:S.stamps};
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
  if (!G.loaded && !practiced(saveData())) return Promise.resolve(false);   /* f17：Googleを 読めていない 空の端末からは 送らない */
  lsSet(SAVE_KEY + ':pending', '1');
  const log = pendingLog();
  const data = Object.assign(saveData(), {summary:summary()});
  return gasPost({a:'save', c:USER.id, name:USER.name, data, log, table:wordTable()})
    .then(j => {
      if (!j || !j.ok) throw new Error((j && j.error) || 'save');
      try { localStorage.removeItem(SAVE_KEY + ':pending'); } catch (e) {}
      const rest = pendingLog().slice(log.length); lsSet(LOG_KEY(), JSON.stringify(rest));
      G.status = 'ok'; G.sent = true; return true;
    })
    .catch(e => { G.status = 'err'; G.saveWhy = whyOf(e); return false; });
}
/* f17：練習した記録を、練習していない記録で 上書きしない。
   消した回数（farm.gen）→ 練習したことが あるか → 保存時刻 の順に くらべる。'mine' のときは Google へ 送りなおす */
function whyOf(e){ return String((e && e.message) || e || 'へんじなし').replace(/<[^>]*>/g, ' ').slice(0, 90); }
function practiced(d){ return !!d && ((d.exp || 0) > 0 || Object.values(d.wst || {}).some(x => Object.keys(x || {}).length > 0)); }
function pickRec(mine, rec){
  const gm = +((mine.farm || {}).gen) || 0, gr = +((rec.farm || {}).gen) || 0;
  if (gm !== gr) return gr > gm ? 'google' : 'mine';
  const pm = practiced(mine), pr = practiced(rec);
  if (pm !== pr) return pr ? 'google' : 'mine';
  return (rec.savedAt || 0) > (mine.savedAt || 0) ? 'google' : '';
}
async function syncStart(){
  try { const c = JSON.parse(lsGet(WCACHE_KEY) || 'null'); if (c) applyWords(c); } catch (e) {}
  G.url = lsGet(GAS_KEY) || '';
  if (!G.url) { G.status = 'off'; return; }
  G.status = 'wait';
  try {
    const [ws, rs] = await Promise.allSettled([gasGet({a:'words'}), gasGet({a:'load', c:USER.id, kid:USER.id})]);
    G.why = rs.status === 'rejected' ? whyOf(rs.reason) : (rs.value && rs.value.ok ? '' : whyOf((rs.value || {}).error));   /* f19 */
    const w = ws.status === 'fulfilled' ? ws.value : null, r = rs.status === 'fulfilled' ? rs.value : null;
    if (!w || !w.ok) throw new Error('words');
    G.count = applyWords(w.levels); lsSet(WCACHE_KEY, JSON.stringify(w.levels));
    const rec = r && r.ok && r.rec ? r.rec : null;
    G.loaded = !!(r && r.ok);
    if (rec) {
      const win = pickRec(saveData(), rec);
      if (win === 'google') { adoptSave(rec); save(true); }
      else if (win === 'mine') {   /* f18：受け取り係が 保存時刻の古い記録を ことわっても 届くように、いまの時刻に してから 送る */
        S.savedAt = Math.max(Date.now(), (rec.savedAt || 0) + 1); if (F) { F.savedAt = S.savedAt; lsSet(FARM_KEY, JSON.stringify(F)); }
        save(true); lsSet(SAVE_KEY + ':pending', '1');
      }
    }
    G.status = 'ok';
    /* f19：ふっきゅう用の入口（fukkyu.html）だけ：Googleの記録が 読めなくても、練習ずみの この端末の記録を 送る */
    if (window.FUKKYU && !G.loaded && practiced(saveData())) {
      S.savedAt = Date.now(); if (F) { F.savedAt = S.savedAt; lsSet(FARM_KEY, JSON.stringify(F)); }
      save(true); lsSet(SAVE_KEY + ':pending', '1');
    }
    if (lsGet(SAVE_KEY + ':pending')) { const ok = await pushSave(); if (!ok && window.FUKKYU) G.status = 'ok'; }
  } catch (e) { G.status = 'err'; }
}
function gasLine(){
  if (G.status === 'off') return 'Google：まだ つないでいません（アプリの中の単語で動きます）';
  if (G.status === 'wait') return 'Google：よみこみ中…';
  if (G.status === 'ok') return `Google：つながっています（単語 4級${(lvlOf('4').words || []).length}・3級${(lvlOf('3').words || []).length}）${G.loaded ? '' : `／きろくは よめませんでした（${esc(G.why || '')}）`}${G.sent ? '／きろくを おくりました' : G.saveWhy ? `／おくれませんでした（${esc(G.saveWhy)}）` : ''}`;
  return 'Google：つながりませんでした（端末の中の控えで動きます。記録はあとで送ります）';
}
function words(){ return lvlOf(S.level).words; }

const IN_FRAME = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const SR = IN_FRAME ? null : (window.SpeechRecognition || window.webkitSpeechRecognition);
const $app = document.getElementById('app');
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const USER = window.EITANGO_USER || {id:'rio', name:'リオ'};
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const NAME = esc(USER.name);
const SAVE_KEY = 'eitango-test-v1:' + USER.id;
const PRAISE = [`さすが ${NAME}！`, `${NAME}、すごい！`, `その ちょうし、${NAME}！`, `${NAME}、ばっちり！`];
let praiseN = 0;
const S = {exp:0, lvExp:{'4':0, '3':0}, wst:{'4':{}, '3':{}}, plans:{}, stampDate:'', stamps:0, level:'3', savedAt:0, tok:0, run:null, resetArm:false};
/* ---------- 牧場のデータ（牧場:） ----------
   端末では練習の記録と別の場所（FARM_KEY）にも置く。今の版（rio/）を開いても消えないようにするため。
   2つの牧場データがあるときは、進んでいるほうを残す（消した回数 → 牧場の日数 → かせいだコイン → 保存時刻 の順にくらべる）。 */
const FARM_KEY = 'eitango-farm-v1:' + USER.id;
let F = null;
const Farm = {
  rank(f){ return [f.gen || 0, f.day || 0, f.earned || 0, f.savedAt || 0]; },
  newer(a, b){ const x = Farm.rank(a), y = Farm.rank(b); for (let i = 0; i < x.length; i++) { if (x[i] !== y[i]) return x[i] > y[i]; } return false; },
  load(){ let d = null; try { d = JSON.parse(lsGet(FARM_KEY) || 'null'); } catch (e) {} if (d && typeof d === 'object' && (!F || Farm.newer(d, F))) F = FarmLogic.fix(d); },
  adopt(d){
    if (!d || typeof d !== 'object') return;
    let c; try { c = FarmLogic.fix(JSON.parse(JSON.stringify(d))); } catch (e) { return; }
    c.gen = +d.gen || 0;
    if (!F || Farm.newer(c, F)) { F = c; lsSet(FARM_KEY, JSON.stringify(F)); }
  },
  ensure(){ if (!F) F = FarmLogic.newFarm(S.exp); return F; },
  pushTimer:0,
  /* 牧場を変えたら呼ぶ。端末にすぐ保存し、Googleへは少し待ってからまとめて送る */
  touch(quiet){
    if (!F) return;
    F.savedAt = Date.now(); lsSet(FARM_KEY, JSON.stringify(F)); save();
    if (typeof FarmUI !== 'undefined' && FarmUI.changed) FarmUI.changed();   /* 「きょうの やること」を すぐ直す */
    if (quiet) return;
    clearTimeout(Farm.pushTimer); Farm.pushTimer = setTimeout(() => pushSave(), 6000);
  }
};
function loadSave(){
  try {
    let raw = localStorage.getItem(SAVE_KEY);
    if (!raw && USER.id === 'rio') raw = localStorage.getItem('eitango-test-v1');
    const d = JSON.parse(raw || 'null');
    if (d) adoptSave(d);
  } catch (e) {}
}
function adoptSave(d){
  S.exp = d.exp || 0; S.lvExp = Object.assign({'4':0, '3':0}, d.lvExp || {});
  S.wst = Object.assign({'4':{}, '3':{}}, d.wst || {});
  if (!d.wst && d.known) Object.keys(d.known).forEach(id => (d.known[id] || []).forEach(en => { S.wst[id] = S.wst[id] || {}; S.wst[id][en] = {st:'grad', due:'', ok:1, ng:0, last:''}; }));
  S.plans = d.plans || {}; S.stampDate = d.stampDate || '';
  S.stamps = d.stamps != null ? d.stamps : 0; S.level = d.level || '3'; S.savedAt = d.savedAt || 0;
  if ((d.v || 0) < 3) { S.stamps = 0; S.stampDate = ''; }
  if (lvlOf(S.level) && lvlOf(S.level).hidden) S.level = '3';
  Farm.adopt(d.farm); /* 牧場 */
}
function saveData(){ return {v:3, savedAt:S.savedAt, exp:S.exp, lvExp:S.lvExp, wst:S.wst, plans:S.plans, stampDate:S.stampDate, stamps:S.stamps, level:S.level, farm:F || undefined}; } /* 牧場: farm を足す */
function save(keepTime){
  if (!keepTime) S.savedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData())); } catch (e) {}
}
function addExp(n){ S.exp += n; S.lvExp[S.level] = (S.lvExp[S.level] || 0) + n; }
/* ---------- 1日の出し方とステータス ---------- */
/* 牧場 f8: 1回＝あたらしい10こ＋ふくしゅう10こ（上限20こ）。1日 3回まで（2回目・3回目は やっても やらなくても よい） */
const NEW_PER_DAY = 10, REV_PER_DAY = 10, DAY_CAP = 20, HOLD_DAYS = 14, ROUNDS_PER_DAY = 3;
const roundOf = p => (p && p.n > 1) ? p.n : 1;
/* 牧場の「1日」のしるし：1回目は日付そのまま（前の版と同じ）、2回目からは「日付#回」 */
const roundKey = p => p.date + (roundOf(p) > 1 ? '#' + roundOf(p) : '');
function farmDayKey(){ const p = S.plans[S.level]; return p && p.date === today() ? roundKey(p) : today(); }
const ST_LABEL = {new:'はじめて', redo:'やり直し', hold:'保留', grad:'卒業'};
const ymd = t => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
function today(){ return ymd(new Date()); }
function addDays(ds, n){ const p = ds.split('-').map(Number); return ymd(new Date(p[0], p[1] - 1, p[2] + n)); }
function wsOf(id){ return S.wst[id] || (S.wst[id] = {}); }
function byEnOf(id){ return new Map((lvlOf(id).words || []).map(w => [w.en, w])); }
/* 期限が来た復習（前日の×＝やり直しが先、つぎに保留の定着確認。それぞれ期限の古い順） */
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
    if (!(untouched && (items.length === 0 || items.length < p.rev.length + p.nw.length || newList(id).length > p.nw.length && p.nw.length < NEW_PER_DAY))) return p;
  }
  S.plans[id] = makePlan(id, p && p.date === t ? roundOf(p) : 1);
  save(true);
  return S.plans[id];
}
function makePlan(id, n){
  const nw = newList(id), newN = Math.min(NEW_PER_DAY, nw.length);
  const revN = nw.length < NEW_PER_DAY ? DAY_CAP - newN : REV_PER_DAY;
  const rv = dueList(id).slice(0, revN);
  const p = {date:today(), rev:rv.map(w => w.en), nw:nw.slice(0, newN).map(w => w.en), first:{}, finished:false};
  if (n > 1) p.n = n;
  return p;
}
/* きょうの つぎの回が できるか（きょうの回が おわっていて、3回までで、出す単語が ある） */
function canNextRound(id){
  const p = S.plans[id];
  return !!p && p.date === today() && !!p.finished && roundOf(p) < ROUNDS_PER_DAY && (newList(id).length > 0 || dueList(id).length > 0);
}
function nextRound(id){
  if (!canNextRound(id)) return false;
  S.plans[id] = makePlan(id, roundOf(S.plans[id]) + 1);
  save();
  return true;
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
function lvInfo(exp){ let l = 1, e = exp; while (e >= need(l)) { e -= need(l); l++; } return {l, cur:e, need:need(l)}; }
function pct(L){ return Math.round(L.cur / L.need * 100); }
function shuffle(a){ for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- sound ---------- */
let ac = null;
function audio(){
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, start, dur, type, vol){
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
  o.type = type || 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  tap(){ tone(660, 0, .06, 'sine', .06); },
  ok(){ tone(988, 0, .15, 'triangle', .2); tone(1319, .12, .32, 'triangle', .2); },
  ng(){ tone(392, 0, .22, 'sine', .14); tone(330, .18, .35, 'sine', .12); },
  stamp(){ tone(110, 0, .2, 'square', .12); tone(70, .02, .25, 'sine', .3); },
  lvup(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .28, 'triangle', .18)); },
  good(){ tone(784, 0, .12, 'triangle', .15); tone(1047, .1, .2, 'triangle', .15); },
  beep(){ tone(880, 0, .12, 'sine', .12); },
  /* 牧場 */
  coin(){ tone(1319, 0, .07, 'square', .05); tone(1760, .06, .16, 'square', .05); },
  plant(){ tone(330, 0, .08, 'triangle', .16); tone(262, .07, .12, 'triangle', .14); },
  pick(){ tone(659, 0, .07, 'triangle', .16); tone(880, .06, .1, 'triangle', .16); tone(1175, .12, .16, 'triangle', .14); },
  heart(){ tone(784, 0, .1, 'sine', .14); tone(988, .09, .1, 'sine', .14); tone(1319, .18, .22, 'sine', .12); },
  cluck(){ tone(520, 0, .05, 'square', .04); tone(700, .06, .05, 'square', .04); tone(520, .13, .07, 'square', .04); },
  no(){ tone(220, 0, .12, 'sine', .12); },
  hit(){ tone(180, 0, .06, 'square', .09); tone(120, .05, .09, 'triangle', .16); },
  till(){ tone(240, 0, .05, 'triangle', .14); tone(180, .05, .08, 'triangle', .12); }
};

/* ---------- speech out ---------- */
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
  await sleep(500); if (tk !== S.tok) return;
  if (slow) { await say(w.en, 'en-US', 0.7); if (tk !== S.tok) return; await sleep(300); if (tk !== S.tok) return; }
  await say(exText(w), 'en-US', slow ? 0.7 : 0.9);
}

/* ---------- speech in ---------- */
let curRec = null;
const HARD = ['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'nosr', 'start', 'language-not-supported'];
function stopRec(){ if (curRec) { const r = curRec; curRec = null; try { r.abort(); } catch (e) {} } }
function earOn(on){ const e = $('#ear'); if (e) e.classList.toggle('on', on); }
function setCount(n){ const c = $('#count'); if (c) c.textContent = n; }
/* ピコの合図で自動で聞きはじめ、ms ミリ秒で止める */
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
    'not-allowed':'マイクが ゆるされていないよ（ブラウザの設定で マイクを「許可」にしてね）',
    'service-not-allowed':'マイクが ゆるされていないよ（ブラウザの設定で マイクを「許可」にしてね）',
    'no-speech':'きこえなかったよ。もう一度 おしてね',
    'audio-capture':'マイクが みつからないよ',
    'network':'ネットに つながっていないみたい',
    'nosr':'この ブラウザでは こえが つかえないよ。したの ボタンで こたえてね'
  })[e] || 'もう一度 おしてね';
}
function lev(a, b){
  const m = a.length, n = b.length, d = [];
  for (let i = 0; i <= m; i++) { d[i] = [i]; }
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[m][n];
}
function mimicOk(alts, target){
  const t = target.toLowerCase();
  return alts.some(a => {
    const ws = a.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
    return ws.join('') === t || ws.some(x => x === t || lev(x, t) <= (t.length > 4 ? 2 : 1));
  });
}
function toHira(s){ return s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)); }
function norm(s){ return toHira(s).replace(/[\s、。，．,.！？!?・「」『』ー〜~]/g, ''); }
function jaOk(alts, w){
  const ans = w.ja.map(norm);
  return alts.some(a => { const n = norm(a); return ans.some(x => x && (x.length <= 1 ? (n === x || n === x + 'です') : n.includes(x))); });
}

/* ---------- pictures ---------- */
/* 牧場: ドット絵を画面の部品として出す（k は拡大の倍率） */
const FARM_VER = 'f20';
function spr(name, k, cls){
  const a = ATLAS[name]; if (!a) return '';
  k = k || 2;
  return `<i class="spr ${cls || ''}" style="width:${a[2] * k}px;height:${a[3] * k}px;background-position:-${a[0] * k}px -${a[1] * k}px;background-size:${ATLAS_SIZE[0] * k}px ${ATLAS_SIZE[1] * k}px"></i>`;
}
function pico(type, size, cls){
  const wingsN = '<ellipse cx="13" cy="60" rx="8" ry="13" fill="#EF9F27"/><ellipse cx="87" cy="60" rx="8" ry="13" fill="#EF9F27"/>';
  const wingsH = '<ellipse cx="11" cy="46" rx="8" ry="13" fill="#EF9F27" transform="rotate(-35 11 46)"/><ellipse cx="89" cy="46" rx="8" ry="13" fill="#EF9F27" transform="rotate(35 89 46)"/>';
  const body = '<ellipse cx="50" cy="56" rx="34" ry="32" fill="#FAC775" stroke="#BA7517" stroke-width="2"/><polygon points="66,24 52,13 54,33" fill="#ED93B1"/><polygon points="66,24 80,13 78,33" fill="#ED93B1"/><circle cx="66" cy="24" r="4.5" fill="#D4537E"/>';
  const eyesN = '<circle cx="38" cy="51" r="7" fill="#FFFFFF"/><circle cx="39" cy="52" r="4.2" fill="#2C2C2A"/><circle cx="41" cy="50" r="1.6" fill="#FFFFFF"/><circle cx="62" cy="51" r="7" fill="#FFFFFF"/><circle cx="61" cy="52" r="4.2" fill="#2C2C2A"/><circle cx="63" cy="50" r="1.6" fill="#FFFFFF"/><polygon points="44,61 56,61 50,69" fill="#D85A30"/>';
  const eyesH = '<path d="M31 53 Q38 44 45 53" stroke="#2C2C2A" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M55 53 Q62 44 69 53" stroke="#2C2C2A" stroke-width="3.2" fill="none" stroke-linecap="round"/><polygon points="43,60 57,60 50,72" fill="#D85A30"/>';
  const cheeks = '<ellipse cx="27" cy="65" rx="6.5" ry="3.8" fill="#ED93B1"/><ellipse cx="73" cy="65" rx="6.5" ry="3.8" fill="#ED93B1"/>';
  const h = type === 'h';
  return `<svg class="pico ${cls || ''}" viewBox="0 0 100 95" width="${size}" height="${Math.round(size * .95)}" aria-hidden="true">${h ? wingsH : wingsN}${body}${h ? eyesH : eyesN}${cheeks}</svg>`;
}
function borrowSvg(width){
  return `<svg viewBox="0 0 200 104" width="${width}" aria-hidden="true">
<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#BA7517"/></marker></defs>
<circle cx="36" cy="26" r="13" fill="#9FE1CB" stroke="#0F6E56" stroke-width="1.5"/>
<rect x="22" y="42" width="28" height="36" rx="10" fill="#9FE1CB" stroke="#0F6E56" stroke-width="1.5"/>
<circle cx="164" cy="26" r="13" fill="#F4C0D1" stroke="#993556" stroke-width="1.5"/>
<rect x="150" y="42" width="28" height="36" rx="10" fill="#F4C0D1" stroke="#993556" stroke-width="1.5"/>
<rect x="88" y="38" width="24" height="18" rx="2" fill="#FAC775" stroke="#BA7517" stroke-width="1.5"/>
<path d="M60 66 L140 66" stroke="#BA7517" stroke-width="3" fill="none" marker-end="url(#ah)"/>
<text x="100" y="84" text-anchor="middle" font-size="11" fill="#4B1528">わたしの ところへ</text>
<text x="36" y="98" text-anchor="middle" font-size="11" fill="#4B1528">ともだち</text>
<text x="164" y="98" text-anchor="middle" font-size="11" fill="#4B1528">わたし</text></svg>`;
}
function hintPic(w){ return w.illust ? borrowSvg(170) : `<span class="hintem">${esc(w.emoji)}</span>`; }
function confetti(){
  const cols = ['#ED93B1', '#5DCAA5', '#EF9F27', '#AFA9EC', '#F4C0D1', '#FAC775'];
  for (let i = 0; i < 26; i++) {
    const c = document.createElement('span');
    c.className = 'cf';
    c.style.left = (Math.random() * 100) + '%';
    c.style.background = cols[i % cols.length];
    c.style.animationDuration = (1.5 + Math.random() * 1.2) + 's';
    c.style.animationDelay = (Math.random() * .4) + 's';
    if (i % 3 === 0) c.style.borderRadius = '50%';
    $app.appendChild(c);
    setTimeout(() => c.remove(), 3200);
  }
}
function stampCard(n, anim){
  let s = '';
  for (let i = 0; i < 7; i++) {
    if (i < n) s += `<div class="slot"><div class="st ${i === anim ? 'drop' : ''}" ${i === anim ? 'id="newst"' : ''}><span class="sf">🌸</span><span>よく</span><span>できました</span></div></div>`;
    else s += '<div class="slot empty"></div>';
  }
  return `<p class="lbl">${NAME}の スタンプカード</p><div class="slots">${s}</div>`;
}

/* ---------- screens ---------- */
function render(html, bg, opt){
  stopRec();
  FarmView.stop(); if (opt && opt.bgm) BGM.bgm(window.FARM_SONG ? window.FARM_SONG() : 'farm'); else BGM.stop(); /* 牧場 */
  S.screen = S.nextScreen || ''; S.nextScreen = '';
  S.tok++;
  document.body.style.background = bg;
  $app.innerHTML = `<div class="scr">${html}</div>`;
  window.scrollTo(0, 0);
}

function dueTone(n){
  if (n <= REV_PER_DAY) return {bg:'#EAF3DE', fg:'#27500A', seg:'#97C459', msg:'ふくしゅう OK'};
  if (n <= REV_PER_DAY * 3) return {bg:'#FAEEDA', fg:'#633806', seg:'#EF9F27', msg:'たまってるよ'};
  return {bg:'#FAECE7', fg:'#712B13', seg:'#F0997B', msg:'いっぱい たまってるよ'};
}
function backlogCard(){
  const due = dueList(S.level).length, extra = backlog(S.level).length, tone = dueTone(due);
  const days = Math.ceil(due / REV_PER_DAY), filled = Math.min(5, days);
  const segs = [0, 1, 2, 3, 4].map(i => `<div style="flex:1;height:14px;border-radius:4px;background:${i < filled ? tone.seg : '#F1EFE8'};"></div>`).join('');
  return `<div class="panel" style="text-align:left;">
<div style="display:flex;justify-content:space-between;align-items:baseline;"><span style="font-size:15px;font-weight:700;">🔁 ふくしゅう まち</span><span style="font-size:24px;font-weight:700;color:${tone.fg};">${due}<span style="font-size:13px;">こ</span></span></div>
<div style="display:flex;gap:4px;margin:8px 0 4px;">${segs}</div>
<p style="font-size:13px;margin:0;color:${tone.fg};">${due <= REV_PER_DAY ? 'ふくしゅう OK！ きょうの ぶんで ぜんぶ できるよ' : `あと ${days}日分 ${tone.msg}（1日 ${REV_PER_DAY}こ ずつ）`}</p>
${extra > 0 ? `<button class="btn" data-a="review" style="background:#FAC775;border-color:#BA7517;color:#633806;font-size:18px;">🔁 ふくしゅうだけ やる（${Math.min(REV_PER_DAY, extra)}こ）</button>` : ''}</div>`;
}
function home(){ FarmUI.home(); } /* 牧場: ホームは牧場の画面（farm-ui.js） */

function select(){
  S.nextScreen = 'select';
  S.resetArm = false;
  const rows = LEVELS.filter(l => !l.hidden).map(l => {
    if (l.locked) return `<button class="lvbtn locked" data-a="locked"><span class="lvname">${l.name}</span><span class="lvside">🔒 じゅんびちゅう</span></button>`;
    const L = lvInfo(S.lvExp[l.id] || 0), p = knownPct(l.id);
    return `<button class="lvbtn ${l.id === S.level ? 'sel' : ''}" data-a="pick" data-l="${l.id}">
<span><span class="lvname">${p >= 100 ? '👑 ' : ''}${l.name}</span><br>${(() => { const n = dueList(l.id).length, tn = dueTone(n); return `<span class="pill" style="background:${tn.bg};color:${tn.fg};font-size:12px;font-weight:500;margin-top:4px;">🔁 ${n > REV_PER_DAY ? `ふくしゅう まち ${n}こ` : 'ふくしゅう OK'}</span>`; })()}</span>
<span class="lvside"><span class="lvnum">Lv ${L.l}</span><span class="minibar"><i style="width:${p}%"></i></span><span class="lvpct">おぼえた ${p}%</span></span></button>`;
  }).join('');
  render(`
<div class="top"><span class="ttl">${NAME}の ぼくじょう <small>テスト版 ${FARM_VER}</small></span><span class="pill lvp">けいけんち ${S.exp}</span></div>
${F && F.intro ? '<button class="sbtn" data-a="home" style="margin-top:8px;">← ぼくじょうへ もどる</button>' : ''}
<div class="center" style="margin-top:10px;"><div class="bub" id="bub">${NAME}、どの レベルを やる？</div>${pico('n', 110)}</div>
<div style="margin-top:10px;">${rows}</div>
<div class="note">【おうちの人へ】牧場のテスト版です（${NAME}用のリンク）。ここでやった練習も、今までと同じ記録（この端末と、つないだGoogleの「きろく」）に入ります。1回に あたらしい単語${NEW_PER_DAY}こ＋ふくしゅう${REV_PER_DAY}こ（上限${DAY_CAP}こ）で、1日${ROUNDS_PER_DAY}回まで できます（2回目からは やらなくても だいじょうぶ）。最初に○の単語は卒業、×と△は翌日やり直し→○で保留→${HOLD_DAYS}日後に定着確認→○で卒業です。牧場は、1回おわるごとに1日ぶん育ちます。マイクの許可を聞かれたら「許可」を押してください。<br>この級の単語 ${(lvlOf(S.level).words || []).length}語・まだ出していない単語 ${newList(S.level).length}語<br><span id="gasline">${gasLine()}</span>
<div id="gasbox" style="display:none;margin-top:8px;"><input id="gasurl" type="url" placeholder="https://script.google.com/macros/s/…/exec" style="width:100%;font-size:16px;padding:8px;border-radius:10px;border:1px solid #ED93B1;box-sizing:border-box;"><button class="sbtn" data-a="gasok" style="margin-top:6px;">つなぐ</button> <span id="gasmsg"></span></div>
<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;"><button class="sbtn" data-a="gasopen" style="font-size:12px;padding:4px 10px;">Googleと つなぐ</button><button class="sbtn" data-a="reset" id="resetb" style="font-size:12px;padding:4px 10px;">きろくを けす</button></div></div>`, '#FBEAF0');
}

function newRun(mode, all, queue, first){
  S.run = {mode, phase:'main', round:0, all, queue, idx:0, first:first || {}, retryFailed:[], recovered:0, log:[],
           combo:0, maxCombo:0, gains:{o:0, d:0, x:0, combo:0, retry:0, stamp:0, full:0, coin:0}, cnt:{o:0, d:0, x:0}, expStart:S.lvExp[S.level]};
}
function startRun(){
  audio();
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
  audio();
  const q = backlog(S.level).slice(0, REV_PER_DAY);
  if (!q.length) { home(); return; }
  newRun('review', q.slice(), shuffle(q.slice()), {});
  showCard();
}
function cur(){ const R = S.run; return R.queue[R.idx]; }
function progressHtml(){
  const R = S.run;
  if (R.phase === 'main') {
    const n = R.queue.length;
    if (n <= 30) {   /* 牧場: ○のたびに、畑の列に芽が1つ出る */
      const cells = R.queue.map((w, i) => i < R.idx ? (R.first[w.en] === 'o' ? '<i class="rw ok"></i>' : '<i class="rw ng"></i>') : i === R.idx ? '<i class="rw now"></i>' : '<i class="rw"></i>').join('');
      return `<span class="rowf">${R.mode === 'review' ? '🔁 ' : ''}${cells}</span>`;
    }
    if (n > 15) return `<span style="font-size:15px;font-weight:700;">${R.mode === 'review' ? '🔁 ' : ''}${R.idx + 1} / ${n}</span><span class="minibar" style="width:120px;display:inline-block;margin-left:8px;"><i style="width:${Math.round(R.idx / n * 100)}%"></i></span>`;
    return `<span class="stars">${R.mode === 'review' ? '🔁 ' : ''}${'★'.repeat(R.idx)}<span class="rest">${'☆'.repeat(n - R.idx)}</span></span>`;
  }
  return `<span style="font-size:14px;font-weight:700;">もう1回タイム ${R.round}しゅうめ（${R.idx + 1}/${R.queue.length}）</span>`;
}

function showCard(){
  const R = S.run, w = cur();
  R.step = 0; R.hint = (R.phase === 'retry' && R.round >= 3);
  R.heard = ''; R.heardAll = ''; R.byVoice = false;
  render(`
<div class="top">${progressHtml()}${R.phase === 'main' && R.combo >= 2 ? `<span class="pill cmb">🔥 ${R.combo}コンボ</span>` : ''}<span class="pill coinp">${spr('coin_s', 2)} ${Farm.ensure().coins}</span></div>
<div class="card"><div class="tape"></div>
<span class="pill" style="background:${w.tc};color:${w.tt};font-size:12px;font-weight:500;">${esc(w.theme)}</span>
<div class="word">${esc(w.en)}</div>
<div id="hintbox" class="hintbox ${R.hint ? 'show' : ''}">${hintPic(w)}</div>
<button class="round" data-a="again" aria-label="もう一度きく">🔊</button>
</div>
<div class="center" style="margin-top:16px;"><div class="bub" id="bub">よく きいてね♪</div></div>
<div class="microw">${pico('n', 64)}<div class="ear" id="ear"><span class="earic">🎤</span><span class="count" id="count"></span></div><div style="width:64px"></div></div>
<p class="heard" id="heard"></p>
<div class="center"><button class="sbtn hintb" id="hintbtn" data-a="hint" ${R.hint ? 'style="display:none"' : ''}>💡 ヒント</button></div>
<div class="fb"><span>こえが うまく いかないとき：</span><button class="sbtn" data-a="selfok">○ いえた</button><button class="sbtn" data-a="selfng">× わからない</button></div>`, '#E1F5EE');
  runCard();
}
function setBub(t){ const b = $('#bub'); if (b) b.textContent = t; }
function setHeard(t){ const h = $('#heard'); if (h) h.textContent = t; }

/* 1ページで自動：発音2回 → すぐ日本語で答える(3秒) */
async function runCard(){
  const R = S.run, w = cur(), tk = S.tok;
  const alive = () => tk === S.tok && S.run === R;
  setBub('よく きいてね♪');
  await speakWord(w); if (!alive()) return;
  if (!SR) { setBub('こたえを いったら したの ボタンを おしてね'); return; }
  R.step = 2;
  await answerPhase(tk, 0);
}
async function answerPhase(tk, attempt){
  const R = S.run, w = cur();
  const alive = () => tk === S.tok && S.run === R;
  setBub(attempt ? 'もう1回 いくよ！ にほんごで いうと？' : 'にほんごで いうと？ せーの！');
  await sleep(500); if (!alive()) return;
  setHeard('');
  const a = await listenFor('ja-JP', 3000); if (!alive()) return;
  if (a.alts) { R.heard = a.alts[0]; R.heardAll = a.alts.join(' / '); judge(jaOk(a.alts, w), true); return; }
  if (HARD.includes(a.err)) { setHeard(errMsg(a.err)); setBub('したの ボタンで こたえてね'); return; }
  if (attempt === 0) { setBub('きこえなかったよ'); await sleep(900); if (!alive()) return; return answerPhase(tk, 1); }
  judge(false, true);
}

function judge(ok, byVoice){
  const R = S.run;
  R.byVoice = byVoice;
  applyResult(ok ? (R.hint ? 'd' : 'o') : 'x');
  showAnswer();
}
function applyResult(out){
  const R = S.run, w = cur();
  const rec = {out, comboBefore:R.combo, add:0, comboBonus:false};
  if (R.phase === 'main') {
    R.first[w.en] = out; R.cnt[out]++;
    const su = updateStatus(w, out);
    rec.prevWs = su.prev; rec.stBefore = su.before;
    if (R.mode === 'daily') { const p = S.plans[S.level]; if (p) p.first[w.en] = out; }
    R.log.push({t:new Date().toISOString(), lv:lvlOf(S.level).name, en:w.en, ja:w.main, res:{o:'○', d:'△', x:'×'}[out], retry:'',
                kind:su.before === 'new' ? 'あたらしい' : 'ふくしゅう', st:ST_LABEL[su.before] + '→' + ST_LABEL[su.after], heard:R.byVoice ? (R.heardAll || R.heard || '') : ''});
    save();
    if (out === 'o') {
      rec.add = 10; R.gains.o += 10; R.combo++; R.maxCombo = Math.max(R.maxCombo, R.combo);
      if (R.combo % 3 === 0) { rec.add += 5; R.gains.combo += 5; rec.comboBonus = true; }
    } else if (out === 'd') { rec.add = 5; R.gains.d += 5; R.combo = 0; }
    else { rec.add = 2; R.gains.x += 2; R.combo = 0; }
  } else {
    if (out === 'x') R.retryFailed.push(w);
    else { rec.add = 5; R.gains.retry += 5; R.recovered++; const lg = R.log.find(x => x.en === w.en); if (lg) lg.retry = `○（${R.round}しゅうめ）`; }
  }
  addExp(rec.add);
  rec.coin = FarmLogic.coinFor(out, R.phase, rec.comboBonus); /* 牧場: コイン */
  if (rec.coin) { FarmLogic.earn(Farm.ensure(), rec.coin); R.gains.coin += rec.coin; Farm.touch(true); }
  R.last = rec;
}
function revertResult(){
  const R = S.run, w = cur(), rec = R.last;
  addExp(-rec.add); R.combo = rec.comboBefore;
  if (rec.coin && F) { F.coins = Math.max(0, F.coins - rec.coin); F.earned = Math.max(0, F.earned - rec.coin); R.gains.coin -= rec.coin; Farm.touch(true); } /* 牧場 */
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
}

function exHtml(w){
  return `<div class="exbox"><span class="pill exl">れいぶん</span>
<div class="exrow"><p class="exen">${esc(w.ex[0])}<span class="hw">${esc(w.ex[1])}</span>${esc(w.ex[2])}</p><button class="round sm" data-a="sayex" aria-label="れいぶんをきく">🔊</button></div>
<p class="exja">${esc(w.exJa[0])}<span class="hw">${esc(w.exJa[1])}</span>${esc(w.exJa[2])}</p></div>
${w.pair ? `<p class="pair">${esc(w.pair.lbl)}　${esc(w.pair.emoji)} ${esc(w.pair.en)} ＝ ${esc(w.pair.ja)}</p>` : ''}`;
}
function illuHtml(w){
  return w.illust ? `<div class="illu">${borrowSvg(190)}<p>（苦手単語になると、こんな絵がつきます）</p></div>` : '';
}

function showAnswer(){
  const R = S.run, w = cur(), out = R.last.out;
  const heardLine = R.byVoice && R.heard ? `<p class="heard">きこえた：${R.heardAll || R.heard}</p>` : '';
  if (out === 'o' || out === 'd') {
    const title = R.phase === 'retry' ? 'とりかえした！' : (out === 'd' ? 'ヒントで せいかい！' : 'せいかい！');
    const pills = [`<span class="pill xp">+${R.last.add} けいけんち</span>`];
    if (R.phase === 'main' && out === 'o' && R.combo >= 2) pills.push(`<span class="pill cmb">${R.combo}コンボ！</span>`);
    if (R.last.coin) pills.push(`<span class="pill coinp">${spr('coin_s', 2)} +${R.last.coin} コイン</span>`); /* 牧場 */
    render(`
<p class="res-t" style="color:#D4537E;">${title}</p>
<p class="small" style="font-size:16px;font-weight:700;margin-top:2px;">${PRAISE[praiseN++ % PRAISE.length]}</p>
${pico('h', 120, 'bounce')}
<div class="panel"><div class="answ"><span class="em">${esc(w.emoji)}</span> ${esc(w.en)} ＝ ${esc(w.main)}</div>${illuHtml(w)}</div>
${exHtml(w)}
<div class="pills">${pills.join('')}</div>
${R.phase === 'main' && out === 'd' ? '<p class="small">もう1回タイムで もう一度 でるよ</p>' : ''}
${heardLine}
<button class="btn lav" data-a="next">つぎへ →</button>`, '#EEEDFE');
    sfx.ok(); confetti(); speakEx(w, false);
  } else {
    render(`
<p class="res-t" style="color:#854F0B;">おしい！</p>
<div class="center" style="margin-top:8px;"><div class="bub">だいじょうぶ、${NAME}！<br>あとで もう1回 でるよ</div>${pico('n', 90)}</div>
<div class="panel"><div class="bigem">${esc(w.emoji)}</div><div class="answ">${esc(w.en)} ＝ ${esc(w.main)}</div>${illuHtml(w)}</div>
${exHtml(w)}
${R.phase === 'main' ? '<div class="pills"><span class="pill xp">+2 チャレンジ</span></div>' : ''}
${heardLine}
${R.byVoice ? '<div class="center"><button class="sbtn" data-a="override">いまのは あってた（○にする）</button></div>' : ''}
<button class="btn mintb" data-a="next">つぎへ →</button>`, '#FAEEDA');
    sfx.ng(); speakEx(w, true);
  }
}

function nextCard(){
  const R = S.run;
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
  const msg = R.round === 1 ? `${NAME}、さいごに もう1回タイム！<br>${n}まい とりかえそう` : `${R.round}しゅうめ！ あと ${n}まい<br>ぜんぶ ○に しよう`;
  render(`
<div class="center" style="margin-top:60px;"><div class="bub">${msg}</div>${pico('h', 150, 'bounce')}</div>
${R.round >= 3 ? '<p class="small">こんどは ヒントの え が はじめから でるよ</p>' : ''}
<button class="btn pink" data-a="go" style="margin-top:24px;">いくよ！</button>`, '#FBEAF0');
  sfx.good();
}

/* f13：牧場の1日を すすめる。その回の ○の数だけ、じょうろに 水が 入る */
function farmDayEnd(farm, p, t){
  if (!farm.canOn) FarmLogic.enableCan(farm);
  const nw = FarmLogic.dayEnd(farm, p ? roundKey(p) : t);
  if (nw) { const ok = p ? Object.keys(p.first || {}).filter(k => p.first[k] === 'o').length : 0; nw.ok = ok; nw.water = FarmLogic.addWater(farm, ok); }
  return nw;
}
function finish(){
  const R = S.run, t = today();
  const stampNow = R.mode === 'daily' && S.stampDate !== t;
  if (R.mode === 'daily') { const p = S.plans[S.level]; if (p) p.finished = true; }
  let full = false;
  if (stampNow) {
    S.stampDate = t; S.stamps++;
    R.gains.stamp = 50; addExp(50);
    full = S.stamps >= 7;
    if (full) { R.gains.full = 200; addExp(200); }
  }
  /* 牧場: きょうの分がおわったら牧場の1日が進む（1日1回）。ふくしゅうだけ のときは ひりょう1こ（1日1回） */
  const farm = Farm.ensure(); let farmDay = null, fertGot = false;
  if (R.mode === 'daily') { farmDay = farmDayEnd(farm, S.plans[S.level], t); if (farmDay) { S.farmNews = farmDay; R.gains.coin += farmDay.bonus; } }
  if (R.mode === 'review') fertGot = FarmLogic.reviewBonus(farm, t);
  Farm.touch(true);
  queueLog(R.log); R.log = [];
  save();
  pushSave().then(ok => { const g = $('#savemsg'); if (g) g.textContent = ok ? 'きろくを Googleに ほぞんしました' : (G.url ? 'Googleには あとで ほぞんします' : ''); });
  const g = R.gains, from = lvInfo(R.expStart);
  const rows = [
    ['○ せいかい', g.o, true], ['△ ヒントで せいかい', g.d], ['× チャレンジ', g.x], ['コンボ ボーナス', g.combo],
    ['もう1回タイム', g.retry], ['きょうの スタンプ', g.stamp, stampNow], ['カード いっぱい ボーナス', g.full]
  ].filter(r => r[2] || r[1] > 0).map(r => `<div class="gr"><span>${r[0]}</span><span>+${r[1]}</span></div>`).join('');
  const total = S.lvExp[S.level] - R.expStart;
  render(`
<div class="center"><p class="big-t">${NAME}、ぜんぶ ○に なったね！</p>
${R.recovered ? `<p class="small">もう1回タイムで ${R.recovered}こ とりかえしたよ</p>` : ''}
${pico('h', 110, 'bounce')}</div>
<div class="panel"><p class="lbl">さいしょの こたえ</p><div class="cnts">
<div class="c o">○<b>${R.cnt.o}</b></div><div class="c d">△ ヒント<b>${R.cnt.d}</b></div><div class="c x">×<b>${R.cnt.x}</b></div></div>
${R.maxCombo >= 2 ? `<p class="small">さいこう ${R.maxCombo}コンボ</p>` : ''}</div>
${stampNow ? `<div class="panel">${stampCard(S.stamps, S.stamps - 1)}<p class="pon" id="pon">ポンッ！</p>
<p class="small">${full ? 'スタンプカード いっぱい！ ボーナス +200' : `あと ${7 - S.stamps}こで いっぱい！ ボーナス +200`}</p></div>` : ''}
<div class="panel"><p class="lbl">${lvlOf(S.level).name} の レベル</p><div class="lvrow"><span>Lv <b id="lvn">${from.l}</b></span><span class="pill lvup" id="lvup">⬆ レベルアップ！</span></div>
<div class="bar big"><i id="xbar" style="width:${pct(from)}%"></i></div>
<p class="small" id="xnext" style="text-align:right;">&nbsp;</p>
<div class="gains">${rows}<div class="gr tot"><span>ごうけい</span><span>+${total}</span></div></div></div>
<div class="panel farmgain"><div class="fgrow">${spr('i_coin', 3)}<span>もらった コイン</span><b>+${g.coin}</b></div>
${farmDay ? `<p class="small">きょうの ぶん おわり ボーナス +${farmDay.bonus} も はいっているよ</p><p class="fgnews">🌱 ぼくじょうの さくもつが そだったよ！${farmDay.eggs ? ' 🥚 たまごも うまれたよ！' : ''}</p>` : ''}
${fertGot ? `<div class="fgrow">${spr('i_fert', 3)}<span>ふくしゅうの ごほうび</span><b>ひりょう 1こ</b></div>` : ''}</div>
${typeof FarmUI !== 'undefined' && FarmUI.carrotHtml ? `<div class="panel carrotp">${FarmUI.carrotHtml(true)}</div>` : ''}
<p class="small" id="savemsg" style="font-size:12px;color:#5F5E5A;"></p>
<button class="btn pink" data-a="home">ぼくじょうへ →</button>`, '#FBEAF0');
  confetti();
  const tk = S.tok;
  setTimeout(() => {
    if (tk !== S.tok) return;
    if (!stampNow) return;
    const e = $('#newst'); if (e) e.classList.add('on');
    const p = $('#pon'); if (p) p.classList.add('on');
    sfx.stamp();
  }, 700);
  setTimeout(() => { if (tk === S.tok) animateExp(R.expStart, S.lvExp[S.level], tk); }, 1500);
}
async function animateExp(fromExp, toExp, tk){
  let a = lvInfo(fromExp);
  const b = lvInfo(toExp);
  const bar = $('#xbar'), lvn = $('#lvn'), up = $('#lvup'), nx = $('#xnext');
  if (!bar) return;
  while (a.l < b.l) {
    bar.style.transition = 'width .7s ease-out'; bar.style.width = '100%';
    await sleep(750); if (tk !== S.tok) return;
    bar.style.transition = 'none'; bar.style.width = '0%';
    a = {l:a.l + 1}; lvn.textContent = a.l; up.classList.add('on'); sfx.lvup();
    await sleep(200); if (tk !== S.tok) return;
  }
  void bar.offsetWidth;
  bar.style.transition = 'width .7s ease-out'; bar.style.width = pct(b) + '%';
  nx.textContent = `つぎの レベルまで あと ${b.need - b.cur}`;
}

/* ---------- actions ---------- */
const ACT = {
  start: startRun,
  review: startReview,
  nextround(){ if (nextRound(S.level)) startRun(); else home(); },   /* 牧場 f8: きょうの 2回目・3回目 */
  select: select,
  pick(d){ S.level = d.l; save(); pushSave(); home(); },
  gasopen(){ const b = $('#gasbox'); if (b) b.style.display = 'block'; const i = $('#gasurl'); if (i) i.value = G.url || ''; },
  async gasok(){
    const i = $('#gasurl'), m = $('#gasmsg'); const u = (i ? i.value : '').trim();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)) { if (m) m.textContent = 'URLが ちがうみたい（https://script.google.com/… を はりつけてね）'; return; }
    if (m) m.textContent = 'たしかめています…';
    G.url = u;
    try { const j = await gasGet({a:'words'}); if (!j || !j.ok) throw new Error('ng'); }
    catch (e) { if (m) m.textContent = 'つながりませんでした。URLと「アクセスできるユーザー：全員」を たしかめてね'; G.url = lsGet(GAS_KEY) || ''; return; }
    lsSet(GAS_KEY, u); await syncStart(); await pushSave(); select();
  },
  locked(){ setBub('もうすぐ できるよ！ まっててね'); },
  reset(){
    const b = $('#resetb');
    if (!S.resetArm) { S.resetArm = true; if (b) b.textContent = 'もう一度 おすと けします'; return; }
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    S.exp = 0; S.lvExp = {'4':0, '3':0}; S.wst = {'4':{}, '3':{}}; S.plans = {}; S.stampDate = ''; S.stamps = 0; S.level = '3';
    try { localStorage.removeItem(LOG_KEY()); } catch (e) {}
    F = FarmLogic.newFarm(0); F.gen = Date.now(); Farm.touch(true); /* 牧場 */
    save(); pushSave();
    select();
  },
  again(){ showCard(); },
  hint(){ const R = S.run; R.hint = true; const h = $('#hintbox'); if (h) h.classList.add('show'); const b = $('#hintbtn'); if (b) b.style.display = 'none'; },
  selfok(){ stopRec(); judge(true, false); },
  selfng(){ stopRec(); judge(false, false); },
  override(){ const R = S.run; revertResult(); applyResult(R.hint ? 'd' : 'o'); R.byVoice = false; showAnswer(); },
  sayex(){ speakEx(cur(), false); },
  next: nextCard,
  go: showCard,
  home(){ if (S.stamps >= 7) { S.stamps = 0; save(); } S.run = null; home(); }
};
$app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  sfx.tap(); BGM.unlock();
  const f = ACT[b.dataset.a]; if (f) f(b.dataset, b);
});

(function setupFromHash(){
  const m = /[#&]gas=([^&]+)/.exec(location.hash || '');
  if (m) { lsSet(GAS_KEY, decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname + location.search); }
})();
Farm.load(); loadSave(); Farm.load();
FarmUI.boot();
