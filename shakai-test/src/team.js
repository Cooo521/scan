// ================= 手持ち（6ぴきまで）と 育成 =================
// S.team＝手持ち（'P' は あいぼう＝S.partner）。S.mx[id].e＝モンスターごとの けいけんち。S.hp[id]＝のこりの たいりょく（まちがい 1回で 1へる）
const TP='P';
const tId=x=>x===TP?S.partner:x;
function tNorm(){S.team=Array.isArray(S.team)?S.team.filter((x,i,a)=>(x===TP||(MON[x]&&S.caught[x]))&&a.indexOf(x)===i).slice(0,6):[TP];if(!S.team.includes(TP))S.team.length>=6?S.team[5]=TP:S.team.push(TP);S.mx=S.mx||{};S.hp=S.hp||{};}
const tExp=x=>(S.mx[x]||{}).e||0;
const tLv=x=>x===TP?lvInfo(S.exp).l:Math.min(50,1+Math.floor(Math.sqrt(tExp(x)/6)));
const tNext=x=>{const l=tLv(x);return x===TP||l>=50?0:l*l*6-tExp(x);};
const tMax=x=>3+Math.floor(tLv(x)/8);
const tHp=x=>{const m=tMax(x),h=S.hp[x];return h==null?m:Math.max(0,Math.min(m,h));};
const tCourse=x=>x===TP?'':CKEY.find(k=>courseMons(k).includes(baseOf(x)))||'';
const tAlive=()=>S.team.filter(x=>tHp(x)>0);
const tLead=()=>tAlive()[0]||S.team[0];
function tHeal(){let n=0;for(const x of S.team)if(tHp(x)<tMax(x))n++;S.hp={};S.hpD=today();return n;}
function tAddExp(x,n){if(x===TP)return;(S.mx[x]||(S.mx[x]={e:0})).e+=n;}
// 鳴き声（名前から きまる 3〜4つの 音）
function cry(id,low){let h=7;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;const base=(low?180:320)+h%420,n=3+h%2,ty=['square','triangle','sawtooth'][h%3];
  for(let i=0;i<n;i++){h=(h*1103515245+12345)>>>0;tone(base*[1,1.26,.84,1.5,.67][h%5],.07+(h%3)*.03,ty,i*.09,.07);}}
// ---------- 手持ちの 画面 ----------
let tSel=null;
function teamOpen(){tNorm();tSel=null;show('team');tDraw();}
function tCard(x,i){const id=tId(x),hp=tHp(x),mx=tMax(x),k=tCourse(x),nx=tNext(x);
  return `<div class="tcard${i===0?' lead':''}${hp<=0?' down':''}"><div class="tart">${artSvg(id)}</div><div class="tinfo"><b>${monName(id)}</b><small>Lv ${tLv(x)}${x===TP?'　あいぼう':k?'　とくい：'+shortSet(k):''}</small>
    <div class="hp">HP<div class="hpbar"><i style="width:${hp/mx*100}%;background:${hp/mx>.5?'#35c24b':hp/mx>.2?'#e8b923':'#e0452c'}"></i></div><small>${hp}/${mx}</small></div>
    <small>${x===TP?'主人公と いっしょに 育つ':nx?'つぎの レベルまで あと '+nx:'さいこう レベル！'}</small></div>
    <div class="tbtn">${i===0?'<span class="tlead">せんとう</span>':`<button class="btn small" onclick="tFront(${i})">せんとうに</button>`}${x===TP?'':`<button class="btn small" onclick="tDrop(${i})">はずす</button>`}</div></div>`;}
function tDraw(){const box=ALLMON.filter(id=>S.caught[id]&&!STARTERS.includes(id)&&!S.team.includes(id));
  $('tList').innerHTML=S.team.map(tCard).join('')+(S.team.length<6?`<div class="tcard empty">あと ${6-S.team.length}ひき 入れられる<br><small>下の ボックスから えらぼう</small></div>`:'');
  $('tBoxT').textContent='ボックス（つかまえた モンスター '+box.length+'ひき）'+(S.team.length>=6?'　※てもちが いっぱい。だれかを はずすと 入れられる':'');
  $('tBox').innerHTML=box.length?box.map(id=>`<button class="tbx" onclick="tAdd('${id}')"><span>${artSvg(id)}</span><b>${monName(id)}</b><small>Lv ${tLv(id)}　${shortSet(tCourse(id))}</small></button>`).join(''):'<div class="note">草むらで モンスターを つかまえると、ここに ならぶよ</div>';}
function tFront(i){const x=S.team.splice(i,1)[0];S.team.unshift(x);sfx.pico();save();tDraw();}
function tDrop(i){if(S.team.length<=1)return;S.team.splice(i,1);sfx.pico();save();tDraw();}
function tAdd(id){if(S.team.length>=6){$('tBoxT').textContent='てもちが いっぱい！ さきに だれかを「はずす」で ボックスに もどそう';return;}S.team.push(id);cry(id);save();tDraw();}
