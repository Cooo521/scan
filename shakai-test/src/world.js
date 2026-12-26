// ================= 歩ける世界：しくみ =================
// 操作：矢印キー／WASD で 歩く、スペース（Enter・Z）で 話す・しらべる、Shift で 走る、Esc（M）で メニュー。マウスは クリックした ところへ 歩く。
const W={on:false,ret:false,cur:null,id:'',maps:{},keys:{},path:null,after:null,busy:false,t:0,f:0,img:{},cache:new Map(),mons:[],npcs:[],parts:[],q:{},dlg:null,menuOn:false,Z:1,dpr:1,vw:0,vh:0,raf:0,last:0,train:null,bang:0,iris:0,setOk:{}};
const wKey=(x,y)=>x+','+y;
const W_GYMT={g:'gym',h1:'gym',h2:'castle',h3:'renga',p:'kokkai'};
// ---------- 地図を 組み立てる ----------
const W_CH={'#':'tree','T':'pine','U':'ume','b':'bamboo','R':'rock','F':'fenceH','L':'lantern','H':'haniwa','W':'well'};
function wFoot(t,x,y){const[w,h]=W_SIZE[t]||[1,1],x0=w%2?x-(w-1)/2:x-(w/2-1),o=[];if(t==='torii')return{x0,w,tiles:[[x-1,y],[x+1,y]],cx:(x+.5)*WT,doors:[]};
  for(let j=0;j<Math.max(h,1);j++)for(let i=0;i<w;i++)o.push([x0+i,y-j]);return{x0,w,tiles:o,cx:(w%2?x+.5:x+1)*WT,doors:w%2?[x]:[x,x+1]};}
function wBuild(id){const d=WMAPS[id],rows=d.rows,h=rows.length,w=rows[0].length,m={id,def:d,w,h,base:[],block:[],objs:[],door:{},sign:{},warp:{},tall:[],course:d.course||null};
  for(let y=0;y<h;y++){if(rows[y].length!==w)throw new Error(id+' の '+y+'行目の 長さが ちがう（'+rows[y].length+'）');m.base.push([]);m.block.push(new Array(w).fill(false));}
  const lg=d.lg||{};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=rows[y][x];let b=ch;
    if(W_CH[ch]){b=(x>0&&'p='.includes(rows[y][x-1]))?rows[y][x-1]:'.';m.objs.push({t:W_CH[ch],x,y,cx:(x+.5)*WT,by:(y+1)*WT-6});m.block[y][x]=true;}
    else if(lg[ch]){const o=Object.assign({x,y},lg[ch]);b=o.base||'.';if(o.gym)o.t=o.gt||W_GYMT[d.course];const f=wFoot(o.t,x,y);o.cx=f.cx;o.by=(y+1)*WT-4;
      f.tiles.forEach(([a,c])=>{if(c>=0&&a>=0&&a<w)m.block[c][a]=true;});if(o.t==='torii')o.by=(y+1)*WT-8;
      if(o.act||o.gym)f.doors.forEach(a=>{m.door[wKey(a,y)]=o;});if(o.t==='gate'||o.t==='torii'){/* まん中は 歩けない（とびらは ふれると うごく） */}
      if(o.t==='torii')m.block[y][x]=false;m.objs.push(o);}
    else if(ch==='c')b='c';
    m.base[y][x]=b;if(b===':'||b==='g')m.tall.push([x,y]);}
  (d.deco||[]).forEach(v=>{m.objs.push(Object.assign({t:v[2],x:v[0],y:v[1],cx:(v[0]+.5)*WT,by:(v[1]+1)*WT-6},v[3]||{}));m.block[v[1]][v[0]]=true;});
  (d.signs||[]).forEach(s=>{m.objs.push({t:'sign',x:s[0],y:s[1],cx:(s[0]+.5)*WT,by:(s[1]+1)*WT-6});m.block[s[1]][s[0]]=true;m.sign[wKey(s[0],s[1])]=s[2];});
  (d.warps||[]).forEach(v=>{m.warp[wKey(v[0],v[1])]={to:v[2],x:v[3],y:v[4],d:v[5],need:v[6]||0};});
  return m;}
const wBase=(m,x,y)=>y<0||x<0||y>=m.h||x>=m.w?'x':m.base[y][x];
const wWalkT=t=>W_WALK[t]||t==='c';
const wSame=(a,b)=>a===b||(W_PATHISH[a]&&W_PATHISH[b])||(a==='c'&&b==='=')||(a==='='&&b==='c')||(a==='c'&&b==='r')||(a==='r'&&b==='c')||(a==='~'&&b==='B')||(a==='B'&&b==='~');
function wNb(m,x,y){const t=wBase(m,x,y),s=(a,c)=>{const u=wBase(m,a,c);return u==='x'&&(a<0||c<0||a>=m.w||c>=m.h)?true:wSame(t,u);};return(s(x,y-1)?1:0)|(s(x+1,y)?2:0)|(s(x,y+1)?4:0)|(s(x-1,y)?8:0);}
// ---------- 絵の キャッシュ ----------
function wTileCv(t,v,f,nb){const S2=Math.ceil(WT*W.Z*W.dpr),key=t+'|'+v+'|'+f+'|'+nb+'|'+S2;let c=W.cache.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=S2;const x=c.getContext('2d');x.scale(S2/WT,S2/WT);
  if(t==='c'){wTile(x,'=',v,0,10,W_PAL.day);wRR(x,0,13,WT,4,0,'#6a6f7c');wRR(x,0,31,WT,4,0,'#6a6f7c');}else wTile(x,t,v,f,nb,W_PAL.day);W.cache.set(key,c);return c;}
function wImg(id){let im=W.img[id];if(im)return im;im=new Image();im.ok=false;im.onload=()=>{im.ok=true;};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(artSvg(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" '));W.img[id]=im;return im;}
// ---------- 入る・出る ----------
function wEnter(){if(G.loading){alert('Googleから 読みこみ中です。少し待って もう一度 おしてください。');return;}
  if(!wFirstDone()){W.on=false;W.ret=false;go();return;}
  music.init();S.w=S.w||{m:'town',x:5,y:11,d:0};if(!WMAPS[S.w.m])S.w={m:'town',x:5,y:11,d:0};W.on=true;wLoad(S.w.m,S.w.x,S.w.y,S.w.d);wShow();
  if(S.w.intro&&!S.tTold&&S.team.length<2&&ALLMON.some(id=>S.caught[id]&&!STARTERS.includes(id))){S.tTold=1;save();setTimeout(()=>wToast(['🎒 あたらしい きのう：てもち','メニュー（Esc）の「てもち」で、つかまえた モンスターを 6ぴきまで つれて行けるよ']),1800);}
  const LP=wLapS();if(S.w.intro&&!wTripDone()&&!LP.told){LP.told=1;save();setTimeout(()=>wSay('きょうの旅',['きょうの旅：'+CKEY.length+'つの道で 10問ずつ、モンスターや トレーナーと たたかおう。','おわった 道には、きょうは もう モンスターが 出ないよ。\nぜんぶ まわったら、あとは どこでも 自由！','左上の しるしで、のこりの 道が わかるよ。']),500);}
  wStoryHint();
  if(!S.w.intro){S.w.intro=1;LP.told=1;save();setTimeout(()=>wSay('おかあさん',['いってらっしゃい！','この町から、地理・歴史・公民の 世界へ 行けるよ。','矢印キーで 歩く。スペースで 話す・しらべる。\nマウスで クリックした ところへも 歩けるよ。','草むらの モンスターに ふれると、クイズバトル！','きょうの '+seq().length+'セットは もう おわったね。\nあとは 自由に ぼうけん しよう！']),500);}}
function wShow(){W.ret=false;W.on=true;$('wBanner').classList.remove('on');show('world');wResize();wHud();if(W.lapMsg&&W.lapMsg.length){wToast(W.lapMsg);if(W.cur.course&&!wOpenNow(W.cur.course))W.mons=[];}W.lapMsg=null;if(!W.shown){W.shown=1;setTimeout(wBanner,300);}music.play(W.cur.def.town?'map':'walk');W.keys={};W.last=0;cancelAnimationFrame(W.raf);W.raf=requestAnimationFrame(wLoop);}
function wPause(){cancelAnimationFrame(W.raf);W.keys={};W.path=null;}
function wLeave(fn){wPause();wSavePos();W.ret=true;fn();}          // ほかの画面へ（もどる で 世界に かえる）
function wRoom(){wPause();wSavePos();W.on=false;W.ret=false;goHome();}
function wSavePos(){const p=W.p;S.w=Object.assign(S.w||{},{m:W.id,x:p.x,y:p.y,d:p.dir});save();}
function wLoad(id,x,y,d){const m=W.cur=W.maps[id]||(W.maps[id]=wBuild(id));W.id=id;W.p={x,y,fx:x,fy:y,dir:d||0,mv:null,fr:0,st:0};W.fo={x,y:y,fx:x,fy:y,dir:d||0,mv:null,show:false};
  W.npcs=(typeof m.def.npcs==='function'?m.def.npcs():m.def.npcs||[]).map(n=>Object.assign({x:n[0],y:n[1],fx:n[0],fy:n[1],hx:n[0],hy:n[1],look:W_LOOK[n[2]],dir:n[3]||0,d0:n[3]||0,walk:n[4]||0,name:n[5],talk:n[6],mv:null,wait:1+Math.random()*3,fr:0,bang:0},n[7]||{}));
  if(m.def.home&&S.team&&tHeal())setTimeout(()=>{[659,784,988,1319].forEach((f,i)=>tone(f,.14,'triangle',i*.11,.08));wToast(['💖 町に もどって、みんな げんきに なった！']);},700);
  W.mons=[];W.parts=[];W.path=null;W.train=m.def.train?{x:-8,t:6+Math.random()*6,on:false}:null;wSpawn();wParts();}
// ---------- モンスター（草むらを 歩いている） ----------
const wSetCap=()=>dayN()>=LAPS*seq().length;
// ---------- きょうの旅：毎日 まず、道ごとに 10問ずつ（1しゅう）。おわるまで、すんだ道には モンスターが 出ない ----------
function wLapS(){S.w=S.w||{};let L=S.w.lap;if(!L||L.d!==today()){L=S.w.lap={d:today(),c:{},done:0};seq().slice(0,dayN()).forEach(k=>{L.c[k]=(L.c[k]||0)+10;});if(dayN()>=seq().length)L.done=1;}return L;}
const wNeed=k=>seq().filter(x=>x===k).length*10;
const wLapLeft=k=>Math.max(0,wNeed(k)-(wLapS().c[k]||0));
// 毎日 まず、歩かない 10問バトルで 1しゅう（5セット）。それが おわってから 世界へ 出られる
const wFirstDone=()=>dayN()>=seq().length;
const wTripDone=()=>wFirstDone()||CKEY.every(k=>wLapLeft(k)<=0);
const wTripN=()=>CKEY.filter(k=>wLapLeft(k)<=0).length;
const wOpenNow=k=>wTripDone()||wLapLeft(k)>0;
function wLapAdd(k,n,msg){const L=wLapS(),was=wTripDone(),left0=wLapLeft(k);L.c[k]=(L.c[k]||0)+n;
  if(!was&&left0>0&&wLapLeft(k)<=0){if(wTripDone()){L.done=1;const it=Math.random()<.5?'power':'flute';S.items[it]++;S.exp+=100;msg.push('🎉 きょうの旅 クリア！ ここからは どこでも 自由！');msg.push('🎁 ごほうび：けいけんち +100、'+ITEM[it]);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',.3+i*.12,.1));}
    else{const nx=CKEY.find(x=>wLapLeft(x)>0);msg.push('📘 きょうの '+shortSet(k)+'は クリア！ つぎは '+shortSet(nx)+'の道へ（'+wTripN()+'/'+CKEY.length+'）');W.mons=[];}}
  save();}
const wSec=()=>W.cur.def.sec||0;
const wLive=()=>{const m=W.cur,gn=S.course[m.course].gym||0;return gn>=GYMN||wSec()===gn;};
function wGymState(k,sec){const st=S.course[k],gn=st.gym||0;if(gn<GYMN)return sec<gn?'done':sec>gn?'lock':st.since>=NEED?'go':'wait';const z=remZ(k);if(z<0||z!==sec)return'done';return(st.since||0)>=REM?'go':'wait';}
function wSpawn(){const m=W.cur;if(!m.course||!m.tall.length||!wLive()||!wOpenNow(m.course))return;const sg=stage(m.course),n=Math.min(5,Math.max(3,Math.round(m.tall.length/22)));
  while(W.mons.length<n){const[x,y]=m.tall[(Math.random()*m.tall.length)|0];if(W.mons.some(o=>o.x===x&&o.y===y)||(Math.abs(x-W.p.x)+Math.abs(y-W.p.y)<3))continue;
    const id=wildPick(sg,!!m.def.cave&&Math.random()<.35);W.mons.push({id,x,y,fx:x,fy:y,mv:null,wait:.5+Math.random()*2,shiny:Math.random()<(window.__shiny||1/16),rare:kindOf(id)==='r',flip:Math.random()<.5,ph:Math.random()*6});wImg(id);}}
function wQueue(k){let Q=W.q[k];if(!Q||!Q.qs.length){const pk=pick2(S.mix,S.rec,null,k);Q=W.q[k]={qs:pk.qs.slice(),due:pk.due};W.setOk[k]=0;}return Q;}
async function wWild(mon){if(W.busy)return;if(G.loading){wToast(['Googleから 読みこみ中… 少し 待ってね']);mon.wait=3;return;}W.busy=true;W.path=null;const k=W.cur.course,p=W.p;
  if(wSetCap()){await wSay('',['きょうは もう たくさん がんばった！','つづきは また あした。モンスターも おやすみ中…']);mon.wait=4;W.busy=false;return;}
  W.bang=.6;sfx.appear();await sleep(520);if(mon.shiny){[1047,1319,1568,2093].forEach((f,i)=>tone(f,.12,'triangle',i*.07,.08));await wSay('',['🌈 色ちがいの モンスターだ！ めずらしい！']);}W.iris=.001;await sleep(620);
  const Q=wQueue(k),big=!wTripDone(),n=big?(Q.qs.length<=6?Q.qs.length:5):(Q.qs.length<=4?Q.qs.length:3),qs=Q.qs.splice(0,n),last=!Q.qs.length,sg=stage(k),use={power:useSel.power&&S.items.power>0,flute:false,w:{eid:mon.id,qs,due:Q.due,last,shiny:!!mon.shiny}};useSel.power=false;
  wPause();wSavePos();W.iris=0;const r=await battle(k,sg,use);
  W.mons=W.mons.filter(o=>o!==mon);W.setOk[k]=(W.setOk[k]||0)+r.okN;if(last){S.day.best=Math.max(S.day.best,W.setOk[k]);save();}
  wShow();W.busy=false;setTimeout(wSpawn,2500);
  const msg=[];if(r.win)msg.push('✨ '+r.enm+'を つかまえた！');else msg.push('💨 '+r.enm+'は にげてしまった…');r.rw.forEach(t=>msg.push(t));wLapAdd(k,qs.length,msg);wToast(msg);wHud();}
async function wGym(){const k=W.cur.course,sec=wSec(),st=S.course[k],gn=st.gym||0,gy=GYMS[k][sec],state=wGymState(k,sec);
  if(wSetCap()){await wSay(gy.ldn,['きょうは もう おそい。\nまた あした おいで！']);return;}
  if(state==='done'){await wSay(gy.ldn,gn>=GYMN&&remZ(k)<0?['この道の ジムは、もう せいは ずみ！','いつでも 草むらで うでを みがいて いってね。']:['きみには もう バッジを わたしたよ。','この先の 道へ すすんで、つぎの ジムを めざそう！']);return;}
  if(state!=='go'||stage(k).z!==sec){await wSay(gy.ldn,['ここは '+gy.name+'。','いどむには、この道で あと '+Math.max(1,(gn>=GYMN?REM:NEED)-(st.since||0))+'回、\n10問を クリアして くること！','草むらの モンスターや、道の トレーナーで しゅぎょうだ！']);return;}
  if(!await wAsk(gy.ldn,gy.hi+'\n\nいどみますか？（10問）',['いどむ！','あとで']))return;
  W.busy=true;W.iris=.001;sfx.appear();await sleep(650);wPause();wSavePos();W.iris=0;W.ret=true;const r=await battle(k,stage(k),{power:useSel.power&&S.items.power>0,flute:false});useSel.power=false;const lm=[];wLapAdd(k,10,lm);W.lapMsg=lm;W.busy=false;showResult([r]);W.ret=true;}
// ---------- 道の トレーナー・ライバル ----------
const wOpen=(x,y)=>{const m=W.cur;return x>=0&&y>=0&&x<m.w&&y<m.h&&wWalkT(m.base[y][x])&&!m.block[y][x];};
function wSight(){const p=W.p;if(W.busy||W.dlg||!W.cur.course||wSetCap()||G.loading||!wOpenNow(W.cur.course))return null;const f=(S.w||{}).tr||{};
  for(const n of W.npcs){if(!n.tr||f[n.tr]===today()||n.mv)continue;const[dx,dy]=W_D[n.dir];for(let i=1;i<=3;i++){const x=n.x+dx*i,y=n.y+dy*i;if(x===p.x&&y===p.y)return n;if(!wOpen(x,y))break;}}return null;}
async function wTrainer(n,talk){if(W.busy)return;W.busy=true;W.path=null;W.chase=null;const p=W.p,k=W.cur.course;
  if(!talk){n.bang=.8;sfx.appear();await sleep(650);const[dx,dy]=W_D[n.dir];let g=0;while(!(n.x+dx===p.x&&n.y+dy===p.y)&&g++<4){n.mv={sx:n.x,sy:n.y,tx:n.x+dx,ty:n.y+dy,t:0,dur:.2};while(n.mv)await sleep(30);}p.dir=3-n.dir;}
  await wSay(n.name,[n.pre||'目が あったら しょうぶ！\nいくよ！']);W.iris=.001;sfx.appear();await sleep(620);
  const Q=wQueue(k),nq=!wTripDone()?(Q.qs.length<=6?Q.qs.length:5):(Q.qs.length<=5?Q.qs.length:4),qs=Q.qs.splice(0,nq),last=!Q.qs.length,sg=stage(k),base=sg.rares[0]||sg.commons[0],eid=MON[base+'2']?base+'2':base;
  wPause();wSavePos();W.iris=0;const r=await battle(k,sg,{power:useSel.power&&S.items.power>0,flute:false,w:{eid,qs,due:Q.due,last,tr:{name:n.name}}});useSel.power=false;
  S.w.tr=S.w.tr||{};S.w.tr[n.tr]=today();W.setOk[k]=(W.setOk[k]||0)+r.okN;if(last)S.day.best=Math.max(S.day.best,W.setOk[k]);save();
  n.x=n.hx;n.y=n.hy;n.fx=n.x;n.fy=n.y;n.dir=n.d0;wShow();const msg=r.rw.slice();wLapAdd(k,qs.length,msg);wToast(msg);wHud();
  await wSay(n.name,[r.win?(n.win||'まいった！ つよいね！'):(n.lose||'やった！ また しょうぶ しよう！')]);W.busy=false;}
async function wRival(n){const td=today();S.w.tr=S.w.tr||{};
  if(S.w.tr.rival===td){await wSay(n.name,['きょうの しょうぶは おわり！','あしたは まけないからな！']);return;}
  if(wSetCap()||G.loading){await wSay(n.name,['きょうは もう おそい。\nしょうぶは また あしただ！']);return;}
  await wSay(n.name,['おれは カイ。きみの ライバルだ！','バッジは いま '+badgeGot()+'こ か。おれも まけないぞ！']);
  if(!await wAsk(n.name,'しょうぶだ！\nきみの にがてな 問題を 5問 出すぞ。うける？',['うける！','あとで']))return;
  let qs=QS.filter(q=>{const r=S.rec[q.id];return r&&(r.lastOk===false||(r.n>=2&&r.ok/r.n<.6));}).sort(()=>Math.random()-.5).slice(0,5);
  if(qs.length<5){const ex=pick2(S.mix,S.rec,null,CKEY[(Math.random()*CKEY.length)|0]).qs.filter(q=>!qs.includes(q));qs=qs.concat(ex.slice(0,5-qs.length));}
  const due=new Set(qs.filter(q=>S.rec[q.id]&&S.rec[q.id].lastOk===false).map(q=>q.id)),A=[...ACES],b=A[badgeGot()%A.length],eid=MON[b+'2']?b+'2':b;
  W.busy=true;W.iris=.001;sfx.appear();await sleep(650);wPause();wSavePos();W.iris=0;
  const r=await battle('g',stage('g'),{power:false,flute:false,w:{eid,qs,due,last:false,free:true,tr:{name:'ライバルの カイ'}}});
  S.w.tr.rival=td;let it='';if(r.win){it=Math.random()<.5?'power':'flute';S.items[it]++;}save();wShow();wHud();
  await wSay(n.name,r.win?['くっ… つよいな！','これを やるよ。'+ITEM[it]+'だ！\nあしたも しょうぶだぞ！']:['へへっ、おれの かちだ！','にがてを へらして、また こいよ！']);W.busy=false;}
async function wLeague(n){const got=badgeGot(),all=badgeAll();
  if(got<all){await wSay(n.name,['わたしは チャンピオンリーグの 案内人。','バッジを '+all+'こ あつめたら、富士山の リーグへ 案内しますよ。\n（いま '+got+'こ）']);return;}
  if(wSetCap()){await wSay(n.name,['きょうは もう おそい。\nリーグへは また あした。']);return;}
  if(!await wAsk(n.name,'バッジが '+all+'こ そろっていますね！\n富士山の チャンピオンリーグへ 行きますか？',['行く！','あとで']))return;
  wPause();wSavePos();W.ret=true;champRun();}
// ---------- 当たり判定・歩く ----------
const wNpcAt=(x,y)=>W.npcs.find(n=>(n.x===x&&n.y===y)||(n.mv&&n.mv.tx===x&&n.mv.ty===y));
const wMonAt=(x,y)=>W.mons.find(n=>n.x===x&&n.y===y);
function wFree(x,y,who){const m=W.cur;if(x<0||y<0||x>=m.w||y>=m.h)return false;if(!wWalkT(m.base[y][x])||m.block[y][x])return false;if(m.base[y][x]==='c'&&W.train&&W.train.on)return false;
  if(wNpcAt(x,y))return false;if(who!=='p'&&((W.p.x===x&&W.p.y===y)||(W.p.mv&&W.p.mv.tx===x&&W.p.mv.ty===y)))return false;return true;}
const W_D=[[0,1],[-1,0],[1,0],[0,-1]];
function wStep(dir,fromPath){const p=W.p;if(p.mv||W.busy)return false;p.dir=dir;const tx=p.x+W_D[dir][0],ty=p.y+W_D[dir][1],m=W.cur;
  const mon=wMonAt(tx,ty);if(mon){wWild(mon);return false;}
  if(!wFree(tx,ty,'p')){if(dir===3&&m.door[wKey(tx,ty)]&&!fromPath){wAct();}else if(!fromPath&&p.bump!==W.f){p.bump=W.f;tone(150,.05,'square',0,.04);}return false;}
  const run=W.keys.Shift||fromPath==='run',dur=run?.115:.17;W.fo.mv={sx:W.fo.x,sy:W.fo.y,tx:p.x,ty:p.y,t:0,dur};W.fo.dir=p.x>W.fo.x?2:p.x<W.fo.x?1:p.y<W.fo.y?3:p.y>W.fo.y?0:W.fo.dir;W.fo.show=true;
  p.px=p.x;p.py=p.y;p.mv={sx:p.x,sy:p.y,tx,ty,t:0,dur};p.st++;return true;}
function wArrive(){const p=W.p,m=W.cur,t=m.base[p.y][p.x];
  tone(t===':'?520+Math.random()*90:150+Math.random()*30,.035,t===':'?'sawtooth':'triangle',0,t===':'?.018:.035);
  if(p.st%10===0)wSavePos();const v=m.warp[wKey(p.x,p.y)];
  if(v){if(v.need&&(S.course[m.course].gym||0)<v.need){W.path=null;const g=GYMS[m.course][v.need-1];p.x=p.px;p.y=p.py;p.fx=p.x;p.fy=p.y;p.dir=3-p.dir;wSay('',['この先は、'+g.name+'の バッジが ないと 通れない。','リーダーの '+g.ldn+'に かって、バッジを もらおう！']);return;}wWarp(v.to,v.x,v.y,v.d);return;}
  if((t==='m'||t==='e')&&m.def.inside){const b=S.w.back||{m:'town',x:14,y:9};W.path=null;wWarp(WMAPS[b.m]?b.m:'town',b.x,b.y,0);return;}
  const mon=wMonAt(p.x,p.y);if(mon){wWild(mon);return;}
  const tn=wSight();if(tn){wTrainer(tn);return;}
  if(W.path){if(!W.path.length){const a=W.after,ch=W.chase;W.path=null;W.after=null;if(a){p.dir=a.dir;wAct();}else if(ch&&W.mons.includes(ch.mon)&&ch.n++<8)wClick(ch.mon.x,ch.mon.y,ch.run,true);}else{const n=W.path.shift(),d=n[0]>p.x?2:n[0]<p.x?1:n[1]<p.y?3:0;if(!wStep(d,W.path.run?'run':true)){W.path=null;const a=W.after;W.after=null;if(a&&!W.path){/* じゃまが 入った */}}}}}
async function wWarp(to,x,y,d){W.busy=true;W.path=null;await wFade(1);wLoad(to,x,y,d);wHud();music.play(W.cur.def.town?'map':'walk');wSavePos();await wFade(0);W.busy=false;wBanner();}
function wBanner(){const b=$('wBanner'),m=W.cur;b.innerHTML='<b>'+wPlace()+'</b>'+(m.course?'<small>'+COURSES[m.course].name+'（'+shortSet(m.course)+'）</small>':'<small>'+(m.def.sub||'')+'</small>');b.classList.remove('on');void b.offsetWidth;b.classList.add('on');}
// たからばこ：1日に 1回、どうぐが 入っている
const wChest=id=>async o=>{S.w.ch=S.w.ch||{};if(S.w.ch[id]===today()){await wSay('',['たからばこは からっぽだ。\nあした また 見てみよう。']);return;}const it=Math.random()<.5?'power':'flute';S.items[it]++;S.w.ch[id]=today();o.open=true;save();sfx.win();await wSay('',['たからばこを あけた！',ITEM[it]+'を 手に入れた！\n（メニューの「どうぐ」で つかえる）']);};
function wFade(v){$('wFade').style.opacity=v;return sleep(330);}
// クリックした タイルまでの 道（はばゆうせん たんさく）
function wPathTo(tx,ty){const m=W.cur,p=W.p,q=[[p.x,p.y]],from={[wKey(p.x,p.y)]:null};
  while(q.length){const[cx,cy]=q.shift();if(cx===tx&&cy===ty){const out=[];let k=wKey(cx,cy),c=[cx,cy];while(from[k]){out.unshift(c);c=from[k];k=wKey(c[0],c[1]);}return out;}
    for(const[dx,dy]of W_D){const nx=cx+dx,ny=cy+dy,k=wKey(nx,ny);if(k in from)continue;if(!wFree(nx,ny,'p')&&!(nx===tx&&ny===ty&&wMonAt(nx,ny)))continue;if(wMonAt(nx,ny)&&!(nx===tx&&ny===ty))continue;from[k]=[cx,cy];q.push([nx,ny]);}}
  return null;}
function wClick(tx,ty,run,keep){if(W.busy||W.dlg||W.menuOn)return;const m=W.cur,p=W.p;if(tx<0||ty<0||tx>=m.w||ty>=m.h)return;if(!keep){const cm=wMonAt(tx,ty);W.chase=cm?{mon:cm,n:0,run}:null;}
  const tgt=wNpcAt(tx,ty)||m.sign[wKey(tx,ty)]||m.door[wKey(tx,ty)]||(m.block[ty][tx]&&m.objs.find(o=>(o.act||o.gym)&&wFoot(o.t,o.x,o.y).tiles.some(([a,b])=>a===tx&&b===ty)));
  if(tgt){ // となりまで 歩いて、そちらを 向いて しらべる
    let best=null;const door=m.door[wKey(tx,ty)]||(tgt.act||tgt.gym?tgt:null);
    const cand=door&&door.t&&!door.any?wFoot(door.t,door.x,door.y).doors.map(a=>[a,door.y+1,3]):[[tx,ty+1,3],[tx-1,ty,2],[tx+1,ty,1],[tx,ty-1,0]];
    for(const[ax,ay,d]of cand){if(ax===p.x&&ay===p.y){p.dir=d;wAct();return;}if(!wFree(ax,ay,'p'))continue;const pa=wPathTo(ax,ay);if(pa&&(!best||pa.length<best.pa.length))best={pa,d};}
    if(best){W.path=best.pa;W.path.run=run;W.after={dir:best.d};wArrive0();}return;}
  if(!wFree(tx,ty,'p')&&!wMonAt(tx,ty))return;const pa=wPathTo(tx,ty);if(pa&&pa.length){W.path=pa;W.path.run=run;W.after=null;W.mark={x:tx,y:ty,t:1};wArrive0();}}
function wArrive0(){if(!W.p.mv&&W.path&&W.path.length){const p=W.p,n=W.path.shift(),d=n[0]>p.x?2:n[0]<p.x?1:n[1]<p.y?3:0;if(!wStep(d,W.path&&W.path.run?'run':true))W.path=null;}}
// ---------- 話す・しらべる ----------
async function wAct(){if(W.busy||W.dlg)return;const p=W.p,m=W.cur,x=p.x+W_D[p.dir][0],y=p.y+W_D[p.dir][1],k=wKey(x,y);
  const n=W.npcs.find(o=>o.x===x&&o.y===y&&!o.mv);if(n){n.dir=3-p.dir;sfx.pico();if(n.rival)await wRival(n);else if(n.champ)await wLeague(n);
    else if(n.shop)await wShop();
    else if(n.story){await wStory(n);return;}
    else if(n.tr&&((S.w||{}).tr||{})[n.tr]!==today()&&!wOpenNow(W.cur.course)){await wSay(n.name,['きょうの この道は もう クリアしたんだね。','ほかの 道を まわって「きょうの旅」が おわったら、また しょうぶ しよう！']);}
    else if(n.tr&&((S.w||{}).tr||{})[n.tr]!==today()&&!wSetCap()&&!G.loading){await wTrainer(n,true);return;}
    else await wSay(n.name,n.tr?[n.after||'いい しょうぶ だったね。また あした！']:typeof n.talk==='function'?n.talk():n.talk);if(n.tr)n.dir=n.d0;return;}
  if(m.sign[k]){sfx.pico();await wSay('かんばん',[typeof m.sign[k]==='function'?m.sign[k]():m.sign[k]]);return;}
  const o=m.door[k];if(o&&(p.dir===3||o.any)){sfx.pico();if(o.gym)return wGym();return o.act(o);}
  const mon=wMonAt(x,y);if(mon)wWild(mon);}
function wSay(name,lines){return new Promise(res=>{const L=(Array.isArray(lines)?lines:[lines]).slice();let i=0,typing=false,full='';const box=$('wDlg'),tx=$('wText');$('wName').textContent=name||'';$('wName').style.display=name?'':'none';$('wChoice').innerHTML='';box.classList.add('on');
  const next=()=>{if(typing){typing=false;tx.textContent=full;$('wNext').style.visibility='visible';return;}if(i>=L.length){box.classList.remove('on');W.dlg=null;res();return;}
    full=L[i++];tx.textContent='';typing=true;$('wNext').style.visibility='hidden';let j=0;const tick=()=>{if(!typing||W.dlg!==dl)return;tx.textContent=full.slice(0,++j);if(j%3===0)tone(660,.015,'square',0,.02);if(j>=full.length){typing=false;$('wNext').style.visibility='visible';}else setTimeout(tick,22);};tick();};
  const dl=W.dlg={next};next();});}
const wAsk=(name,text,opts)=>wAskN(name,text,opts).then(i=>i===0);
function wAskN(name,text,opts){return new Promise(res=>{const box=$('wDlg');$('wName').textContent=name||'';$('wName').style.display=name?'':'none';$('wText').textContent=text;$('wNext').style.visibility='hidden';box.classList.add('on');let sel=0;
  const ch=$('wChoice'),draw=()=>{ch.innerHTML='';opts.forEach((t,i)=>{const b=document.createElement('button');b.className='wopt'+(i===sel?' on':'');b.textContent=(i===sel?'▶ ':'　')+t;b.onclick=()=>done(i);ch.appendChild(b);});},
    done=i=>{box.classList.remove('on');ch.innerHTML='';W.dlg=null;sfx.pico();res(i);};
  W.dlg={next:()=>done(sel),move:d=>{sel=(sel+d+opts.length)%opts.length;tone(700,.03);draw();}};draw();});}
function wToast(lines){const t=$('wToast');lines.forEach((s,i)=>setTimeout(()=>{const d=document.createElement('div');d.textContent=s;t.appendChild(d);setTimeout(()=>d.classList.add('out'),3600);setTimeout(()=>d.remove(),4200);},i*650));}
const wPlace=()=>{const m=W.cur;return m.def.cave?m.def.name:m.course?(wLive()?stage(m.course).place:m.def.name):m.def.name;};
function wHud(){if(!W.cur)return;const m=W.cur,L=lvInfo(S.exp);$('wPlace').textContent=wPlace()+(m.course?'（'+shortSet(m.course)+'）':'');
  let s='バッジ '+badgeGot()+'/'+badgeAll()+'　Lv '+L.l;if(m.course){const k=m.course,st=S.course[k],gn=st.gym||0,g=wGymState(k,wSec());s=(g==='go'?'🏟 リーダーが まっている！':g==='lock'?'':g==='done'?(wLive()?'✔ ジム せいは':'✔ この道は クリア！ 先へ すすもう →'):'ジムまで あと '+Math.max(0,(gn>=GYMN?REM:NEED)-(st.since||0))+'回')+'　'+s;}
  if(m.course&&!wOpenNow(m.course))s='✔ きょうの この道は クリア！ ほかの道へ　バッジ '+badgeGot()+'/'+badgeAll()+'　Lv '+L.l;
  s+='　💰'+yen(S.yen);
  $('wInfo').textContent=s;const T=$('wTrip'),td=wTripDone();T.style.display=wFirstDone()?'none':'';T.classList.toggle('done',td);
  T.innerHTML=td?'<b>きょうの旅 クリア！</b>':'<b>きょうの旅 '+wTripN()+'/'+CKEY.length+'</b>'+CKEY.map(k=>{const l=wLapLeft(k);return '<span class="'+(l<=0?'ok':k===m.course?'now':'')+'">'+(l<=0?'✔':'')+shortSet(k)+(l>0&&l<wNeed(k)?' あと'+l:'')+'</span>';}).join('');}
// ---------- たてものの 中・お金・お店 ----------
const wInto=(to,slot,x,y)=>()=>{const p=W.p;S.w.back={m:W.id,x:p.x,y:p.y,slot:slot||''};tone(330,.08,'square',0,.05);tone(262,.1,'square',.08,.05);wWarp(to,x||5,y||5,3);};
// どうくつの たからばこ：1日に 1回、お金（ときどき どうぐも）
const wChestY=id=>async o=>{S.w.ch=S.w.ch||{};if(S.w.ch[id]===today()){await wSay('',['たからばこは からっぽだ。\nあした また 見てみよう。']);return;}const y=300,it=Math.random()<.4?(Math.random()<.5?'power':'flute'):'';S.yen=(S.yen||0)+y;if(it)S.items[it]++;S.w.ch[id]=today();o.open=true;save();sfx.win();await wSay('',['たからばこを あけた！',yen(y)+'を 手に入れた！'+(it?'\n'+ITEM[it]+'も 入っていた！':'')]);wHud();};
const wOrigin=()=>(S.w.back||{}).m||'town';
const yen=n=>(n||0).toLocaleString('ja-JP')+'円';
const W_GOODS=[['heal',120,'手持ち ぜんいんの HPを かいふく'],['power',250,'つぎの バトルの ダメージ ×1.2'],['flute',300,'めずらしい モンスターを よぶ']];
async function wShop(){await wSay('みせの人',['いらっしゃい！ 何に する？']);
  const kind=await wAskN('おみせ','もっている お金：'+yen(S.yen),['どうぐを 買う','ふく・ぼうしを 買う','やめる']);
  if(kind===1){for(;;){const L=W_WEAR.filter(w=>w[2]>0),i=await wAskN('おみせ','もっている お金：'+yen(S.yen)+'\nどれを 買う？',L.map(w=>w[1]+'　'+(S.own[w[0]]?'（もっている）':yen(w[2]))).concat(['やめる']));
      if(i>=L.length)break;const w=L[i];if(S.own[w[0]]){await wSay('みせの人',['それは もう もっているよ。\nメニューの「きせかえ」で きがえられるよ。']);continue;}
      if((S.yen||0)<w[2]){await wSay('みせの人',['お金が たりないよ。\nバトルに かつと お金が もらえるよ。']);continue;}
      S.yen-=w[2];S.own[w[0]]=1;S.wear[w[3]]=w[0];save();sfx.win();wHud();await wSay('みせの人',[w[1]+'だね。まいど あり！\nさっそく きがえて みたよ。にあってる！']);}}
  else if(kind===0)for(;;){const i=await wAskN('おみせ','もっている お金：'+yen(S.yen)+'\nどれを 買う？',W_GOODS.map(g=>ITEM[g[0]]+'　'+yen(g[1])+'（いま '+(S.items[g[0]]||0)+'こ）').concat(['やめる']));
    if(i>=W_GOODS.length)break;const g=W_GOODS[i];
    if((S.yen||0)<g[1]){await wSay('みせの人',['お金が たりないよ。\nバトルに かつと お金が もらえるよ。']);continue;}
    S.yen-=g[1];S.items[g[0]]=(S.items[g[0]]||0)+1;save();sfx.win();await wSay('みせの人',[ITEM[g[0]]+'だね。まいど あり！\n（'+g[2]+'）']);wHud();}
  await wSay('みせの人',['また きてね！']);}
async function wRest(){await wSay('おかみさん',['おつかれさま。ゆっくり やすんで いきなさい。']);await wFade(1);tHeal();[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',i*.16,.09));await sleep(900);await wFade(0);save();await wSay('おかみさん',['みんな げんきに なったよ！\nいってらっしゃい。']);}
// ---------- きせかえ ----------
// [id, 名前, ねだん（0＝はじめから）, 場所（shirt／hat）, 見た目]
const W_WEAR=[['s0','いつもの オレンジの ふく',0,'shirt',{}],['s_blue','みずいろの ふく',300,'shirt',{shirt:'#4aa8e8'}],['s_pink','ピンクの ふく',300,'shirt',{shirt:'#ff8ab0'}],['s_green','みどりの ふく',300,'shirt',{shirt:'#4ab870'}],['s_purple','むらさきの ふく',300,'shirt',{shirt:'#9a6ad8'}],['s_white','しろい ふく',300,'shirt',{shirt:'#fffdf4',leg:'#3a78d8'}],
  ['h0','いつもの カチューシャ',0,'hat',{}],['h_straw','むぎわらぼうし',500,'hat',{hat:'straw'}],['h_cap','あかい キャップ',500,'hat',{hat:'cap',hatc:'#d8402c'}],['h_capb','あおい キャップ',500,'hat',{hat:'cap',hatc:'#3a78d8'}]];
function wHero(){const key=(S.wear.shirt||'')+'|'+(S.wear.hat||'');if(W.heroKey===key)return W.hero;let L=Object.assign({},W_LOOK.hero);for(const w of W_WEAR)if(w[2]>0&&S.own[w[0]]&&S.wear[w[3]]===w[0])L=Object.assign(L,w[4]);W.heroKey=key;return W.hero=L;}
async function wDress(){for(;;){const L=W_WEAR.filter(w=>!w[2]||S.own[w[0]]),on=w=>w[2]?S.wear[w[3]]===w[0]:!W_WEAR.some(x=>x[2]>0&&x[3]===w[3]&&S.own[x[0]]&&S.wear[x[3]]===x[0]);
    if(L.length<=2){await wSay('きせかえ',['きがえは まだ 持っていない。\n町の「おみせ」で、ふくや ぼうしを 買えるよ。']);return;}
    const i=await wAskN('きせかえ','どれに きがえる？',L.map(w=>(on(w)?'✔ ':'')+w[1]).concat(['おわる']));if(i>=L.length)return;const w=L[i];S.wear[w[3]]=w[2]?w[0]:'';save();tone(880,.08,'triangle',0,.08);tone(1175,.1,'triangle',.08,.08);}}
// ---------- メニュー ----------
const W_MENU=[['🎒','てもち',()=>wLeave(teamOpen)],['📖','ずかん',()=>wLeave(()=>show('zukan'))],['🏅','バッジ',()=>openBadges()],['🗾','ジムマップ',()=>openMap()],['🥋','とっくん道場',()=>wLeave(openDojo)],['📜','ミッション',()=>wLeave(()=>show('mis'))],['🧪','どうぐ',()=>wItems()],['📊','きろく',()=>wLeave(()=>show('rec'))],['⚙️','せってい',()=>wLeave(()=>show('set'))],['🏠','自分の へやへ',()=>wRoom()],['📕','ものがたり',()=>wStoryNow()],['👗','きせかえ',()=>wDress()],['✖','とじる',()=>{}]];
function wMenu(on){if(W.busy||W.dlg)return;W.menuOn=on;W.msel=0;const m=$('wMenu');m.classList.toggle('on',on);if(!on)return;sfx.pico();wMenuDraw();}
function wMenuDraw(){$('wMenuIn').innerHTML=W_MENU.map((x,i)=>`<button class="wmi${i===W.msel?' on':''}" onclick="wMenuGo(${i})"><span>${x[0]}</span>${x[1]}</button>`).join('');}
function wMenuGo(i){W.menuOn=false;$('wMenu').classList.remove('on');sfx.pico();W_MENU[i][2]();}
async function wItems(){const k=W.cur.course;
  if((S.items.heal||0)>0&&S.team.some(x=>tHp(x)<tMax(x))&&await wAsk('どうぐ',ITEM.heal+'（のこり '+S.items.heal+'こ）を つかう？\n手持ち ぜんいんの HPが かいふくする。',['つかう','やめる'])){S.items.heal--;tHeal();save();[659,784,988].forEach((f,i)=>tone(f,.14,'triangle',i*.11,.08));wToast(['🍙 みんなの HPが かいふくした！']);return;}
  if(!S.items.power&&!S.items.flute){await wSay('',['どうぐは まだ 持っていない。\nミッションや れんぞく日数で もらえるよ。']);return;}
  if(S.items.flute>0&&k&&W.cur.tall.length&&await wAsk('どうぐ',ITEM.flute+'（のこり '+S.items.flute+'こ）を ふく？\nめずらしい モンスターが 出てくる。',['ふく','やめる'])){const sg=stage(k),m=W.cur,un=sg.rares.length?sg.rares:sg.commons;S.items.flute--;save();
    for(let t=0;t<60;t++){const[x,y]=m.tall[(Math.random()*m.tall.length)|0];if(wMonAt(x,y)||wNpcAt(x,y))continue;const id=wildPick(sg,true);W.mons.push({id,x,y,fx:x,fy:y,mv:null,wait:2,rare:true,shiny:Math.random()<.25,flip:false,ph:0});wImg(id);break;}
    [523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',i*.14,.1));wToast(['🎵 めずらしい モンスターの けはいが する…']);return;}
  if(S.items.power>0&&await wAsk('どうぐ',ITEM.power+'（のこり '+S.items.power+'こ）を つぎの バトルで つかう？\nダメージが 1.2ばいに なる。',['つかう','やめる'])){useSel.power=true;wToast(['💪 つぎの バトルで '+ITEM.power+'を つかう']);}}
// ---------- えがく ----------
function wResize(){const cv=$('wcv');if(!cv)return;const r=cv.getBoundingClientRect();W.dpr=Math.min(2,window.devicePixelRatio||1);W.vw=r.width;W.vh=r.height;cv.width=Math.round(r.width*W.dpr);cv.height=Math.round(r.height*W.dpr);
  const z=Math.min(r.width/(10*WT),r.height/(9.5*WT));const nz=Math.max(.6,Math.round(z*20)/20);if(nz!==W.Z){W.Z=nz;W.cache.clear();}}
function wParts(){const d=W.cur.def;W.parts=[];if(d.fx)for(let i=0;i<26;i++)W.parts.push({x:Math.random()*W.cur.w*WT,y:Math.random()*W.cur.h*WT,v:14+Math.random()*16,a:Math.random()*6,k:d.fx});
  for(let i=0;i<(d.bfly||0);i++)W.parts.push({x:Math.random()*W.cur.w*WT,y:Math.random()*W.cur.h*WT,k:'b',a:Math.random()*6,tx:0,ty:0,c:['#fff6a8','#ffb7cf','#bfe6ff'][i%3]});}
function wMoveEnt(e,dt){if(!e.mv)return false;e.mv.t+=dt/e.mv.dur;const q=Math.min(1,e.mv.t);e.fx=e.mv.sx+(e.mv.tx-e.mv.sx)*q;e.fy=e.mv.sy+(e.mv.ty-e.mv.sy)*q;if(q>=1){e.x=e.mv.tx;e.y=e.mv.ty;e.fx=e.x;e.fy=e.y;e.mv=null;return true;}return false;}
function wUpdate(dt){const p=W.p,m=W.cur;W.t+=dt;W.f=Math.floor(W.t*4);
  if(W.f!==W.gf){W.gf=W.f;if(!W.busy&&!W.dlg&&!W.menuOn&&!p.mv&&!W.gate&&!wFirstDone()){W.gate=1;W.path=null;W.keys={};wSay('',['あたらしい 1日が はじまった！','まずは へやに もどって、きょうの '+seq().length+'セットを やろう。']).then(()=>{W.gate=0;wRoom();});return;}}
  if(W.bang>0)W.bang-=dt;if(W.iris>0)W.iris=Math.min(1,W.iris+dt*1.7);if(W.mark&&W.mark.t>0)W.mark.t-=dt*1.4;
  if(wMoveEnt(W.fo,dt)){}
  if(wMoveEnt(p,dt))wArrive();
  if(!p.mv&&!W.busy&&!W.dlg&&!W.menuOn){const K=W.keys,d=K.ArrowDown||K.s?0:K.ArrowLeft||K.a?1:K.ArrowRight||K.d?2:K.ArrowUp||K.w?3:-1;if(d>=0){W.path=null;W.after=null;W.chase=null;wStep(d);}}
  p.fr=p.mv?Math.floor(p.mv.t*2+p.st*2)%4:0;
  const idle=!W.busy&&!W.dlg;
  for(const n of W.npcs){if(n.bang>0)n.bang-=dt;if(wMoveEnt(n,dt))n.wait=1.2+Math.random()*3.5;n.fr=n.mv?(Math.floor(n.mv.t*2)+1)%4:0;
    if(idle&&n.walk&&!n.mv){n.wait-=dt;if(n.wait<=0){const d=(Math.random()*4)|0,tx=n.x+W_D[d][0],ty=n.y+W_D[d][1];n.dir=d;if(Math.abs(tx-n.hx)<=n.walk&&Math.abs(ty-n.hy)<=n.walk&&wFree(tx,ty,'n')&&!wMonAt(tx,ty)&&m.base[ty][tx]!==':'&&!(W.fo.show&&W.fo.x===tx&&W.fo.y===ty))n.mv={sx:n.x,sy:n.y,tx,ty,t:0,dur:.34};else n.wait=.8+Math.random()*2;}}}
  for(const o of W.mons){o.ph+=dt*6;if(wMoveEnt(o,dt)){o.wait=.7+Math.random()*2.2;if(o.x===p.x&&o.y===p.y&&!p.mv&&idle){wWild(o);break;}}
    if(idle&&!o.mv){o.wait-=dt;if(o.wait<=0){const d=(Math.random()*4)|0,tx=o.x+W_D[d][0],ty=o.y+W_D[d][1];if(tx>=0&&ty>=0&&tx<m.w&&ty<m.h&&m.base[ty][tx]===':'&&!m.block[ty][tx]&&!wMonAt(tx,ty)&&!wNpcAt(tx,ty)&&!(p.mv&&p.mv.tx===tx&&p.mv.ty===ty)){o.mv={sx:o.x,sy:o.y,tx,ty,t:0,dur:.42};if(W_D[d][0])o.flip=W_D[d][0]>0;}else o.wait=.5+Math.random();}}}
  if(W.train){const T=W.train;if(!T.on){T.t-=dt;if(T.t<=0&&!(m.base[p.y][p.x]==='c'||(p.mv&&m.base[p.mv.ty][p.mv.tx]==='c'))){T.on=true;T.x=-7;T.bell=0;}}else{T.x+=dt*(T.x<-5?1.2:9);T.bell-=dt;if(T.bell<=0&&T.x<m.w){T.bell=.32;tone(T.f?880:740,.12,'square',0,.05);T.f=!T.f;}if(T.x>m.w+8){T.on=false;T.t=22+Math.random()*16;}}}
  for(const q of W.parts){if(q.k==='b'){q.a+=dt*14;if(Math.hypot(q.tx-q.x,q.ty-q.y)<8||!q.tx){q.tx=Math.random()*m.w*WT;q.ty=Math.random()*m.h*WT;}const an=Math.atan2(q.ty-q.y,q.tx-q.x);q.x+=Math.cos(an)*22*dt+Math.sin(q.a*.3)*.5;q.y+=Math.sin(an)*22*dt+Math.cos(q.a*.4)*.5;}
    else{q.a+=dt*2.4;q.y+=q.v*dt;q.x+=(Math.sin(q.a)*14-9)*dt;if(q.y>m.h*WT){q.y=-8;q.x=Math.random()*m.w*WT;}if(q.x<-8)q.x=m.w*WT;}}}
function wDraw(){const cv=$('wcv'),c=cv.getContext('2d'),m=W.cur,p=W.p,Z=W.Z,dpr=W.dpr,vw=W.vw/Z,vh=W.vh/Z,mw=m.w*WT,mh=m.h*WT;
  let cx=p.fx*WT+WT/2-vw/2,cy=p.fy*WT+WT/2-vh/2;cx=mw<=vw?(mw-vw)/2:Math.max(0,Math.min(mw-vw,cx));cy=mh<=vh?(mh-vh)/2:Math.max(0,Math.min(mh-vh,cy));W.cx=cx;W.cy=cy;
  c.setTransform(1,0,0,1,0,0);c.fillStyle=m.def.bg||'#2f6f4a';c.fillRect(0,0,cv.width,cv.height);const s=Z*dpr,ts=Math.ceil(WT*s);
  const x0=Math.max(0,Math.floor(cx/WT)),x1=Math.min(m.w-1,Math.floor((cx+vw)/WT)),y0=Math.max(0,Math.floor(cy/WT)),y1=Math.min(m.h-1,Math.floor((cy+vh)/WT));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=m.base[y][x],an=W_ANIM[t]||1,f=an>1?(W.f+((x+y)%2))%an:0,nb=(W_PATHISH[t]||t==='~'||t==='c'||t==='d'||t==='k'||t==='K')?wNb(m,x,y):15;
    c.drawImage(wTileCv(t,(x*7+y*13)%6,f,nb),Math.round((x*WT-cx)*s),Math.round((y*WT-cy)*s),ts,ts);}
  c.setTransform(s,0,0,s,-cx*s,-cy*s);
  if(W.mark&&W.mark.t>0){c.globalAlpha=W.mark.t;wEl(c,(W.mark.x+.5)*WT,(W.mark.y+.62)*WT,13*(1.4-W.mark.t*.4),6*(1.4-W.mark.t*.4),null,'#fff',2.5);c.globalAlpha=1;}
  // 手前・おくを 足もとの 高さで ならべて えがく
  const E=[];for(const o of m.objs){if(o.cx<cx-240||o.cx>cx+vw+240||o.by<cy-20||o.by>cy+vh+260)continue;E.push({y:o.by,o});}
  for(const n of W.npcs)E.push({y:(n.fy+1)*WT-7,n});for(const o of W.mons)E.push({y:(o.fy+1)*WT-7,mon:o});
  if(W.fo.show&&!(W.fo.fx===p.fx&&W.fo.fy===p.fy))E.push({y:(W.fo.fy+1)*WT-8,fo:1});E.push({y:(p.fy+1)*WT-6,pl:1});
  if(W.train&&W.train.on)E.push({y:(m.def.train+1)*WT-2,tr:1});
  const gy=m.course?GYMS[m.course][wSec()]:null,gst=m.course?wGymState(m.course,wSec()):'';
  E.sort((a,b)=>a.y-b.y);
  const tallOver=(fx,fy)=>{const tx=Math.round(fx),ty=Math.round(fy);if(wBase(m,tx,ty)===':'){c.save();c.translate(tx*WT,ty*WT);wTallFront(c,(W.f+((tx+ty)%2))%2,W_PAL.day);c.restore();}};
  for(const e of E){c.save();
    if(e.o){const o=e.o;c.translate(o.cx,o.by);if(o.t==='chest'){o.f=W.f;if(o.cid)o.open=((S.w||{}).ch||{})[o.cid]===today();}let oo=o;if(o.gym&&gy)oo=Object.assign({},o,{mark:gy.name,col:COURSES[m.course].col});(W_OBJ[o.t]||W_OBJ.rock)(c,oo,W.f);
      if(o.gym&&gy&&gst==='go'){const im=wImg(gy.ld);if(im.ok){c.drawImage(im,34,-64+Math.sin(W.t*3)*2,62,62);}c.restore();c.save();c.translate(o.cx+66,o.by-78+Math.sin(W.t*5)*3);wBang(c);}}
    else if(e.n){const n=e.n;c.translate((n.fx+.5)*WT,(n.fy+1)*WT-7);wChar(c,n.look,n.dir,n.fr,!!n.mv);if(n.bang>0){c.translate(0,-62);wBang(c);}else if(n.tr&&((S.w||{}).tr||{})[n.tr]!==today()&&wOpenNow(m.course)){c.translate(0,-58+Math.sin(W.t*4)*1.5);wEl(c,0,0,5,5,'#ffd95a',WO,1.4);c.fillStyle=WO;c.font='700 8px sans-serif';c.textAlign='center';c.fillText('！',0,3);}c.restore();tallOver(n.fx,n.fy);continue;}
    else if(e.mon){const o=e.mon,im=wImg(o.id),hop=o.mv?-Math.abs(Math.sin(o.mv.t*Math.PI))*9:-Math.abs(Math.sin(o.ph*.5))*2.5;c.translate((o.fx+.5)*WT,(o.fy+1)*WT-7);wShadow(c,13,4.5);
      if(im.ok){c.save();if(o.flip)c.scale(-1,1);if(o.shiny)c.filter=SHINY;c.drawImage(im,-23,-44+hop,46,46);c.restore();}if(o.shiny){for(let i=0;i<4;i++){const a=W.t*4+i*1.57;wEl(c,Math.cos(a)*21,-24+Math.sin(a)*16,2.4,2.4,['#ff8ab0','#7fd6ff','#ffe04a','#9dffc8'][i]);}}else if(o.rare){for(let i=0;i<3;i++){const a=W.t*3+i*2.1;wEl(c,Math.cos(a)*19,-24+Math.sin(a)*14,2.2,2.2,i%2?'#fff':'#ffe04a');}}
      c.restore();tallOver(o.fx,o.fy);continue;}
    else if(e.fo){const f=W.fo,im=wImg(tId(S.team[0])),hop=f.mv?-Math.abs(Math.sin(f.mv.t*Math.PI))*6:0;c.translate((f.fx+.5)*WT,(f.fy+1)*WT-8);wShadow(c,12,4.2);if(im.ok){c.save();if(f.dir===2)c.scale(-1,1);if(shinyOn(tId(S.team[0])))c.filter=SHINY;c.drawImage(im,-21,-40+hop,42,42);c.restore();}c.restore();tallOver(f.fx,f.fy);continue;}
    else if(e.pl){c.translate((p.fx+.5)*WT,(p.fy+1)*WT-6);wChar(c,wHero(),p.dir,p.fr,!!p.mv);if(W.bang>0){c.translate(0,-62);wBang(c);}c.restore();tallOver(p.fx,p.fy);continue;}
    else if(e.tr){c.translate(W.train.x*WT,(m.def.train+1)*WT-4);c.scale(1.25,1.25);W_OBJ.train(c,{},Math.floor(W.t*10));}
    c.restore();}
  if(W.train&&W.train.on){ // ふみきり
    for(let x=0;x<m.w;x++)if(m.base[m.def.train][x]==='c'){for(const dy of[0,1]){const yy=(m.def.train+dy)*WT+(dy?2:-2);wRR(c,x*WT+3,yy-3,WT-6,6,3,(x+dy)%2?'#ffd95a':'#2b2533',WO,1.2);}}}
  for(const q of W.parts){if(q.x<cx-10||q.x>cx+vw+10||q.y<cy-10||q.y>cy+vh+10)continue;
    if(q.k==='b'){const fl=Math.abs(Math.sin(q.a))*5+1.5;wPoly(c,[q.x,q.y,q.x-fl,q.y-5,q.x-fl,q.y+4],q.c,WO,.8);wPoly(c,[q.x,q.y,q.x+fl,q.y-5,q.x+fl,q.y+4],q.c,WO,.8);}
    else{c.save();c.translate(q.x,q.y);c.rotate(q.a);wEl(c,0,0,3.6,2.2,q.k==='petal'?'#ffd0e0':q.k==='leaf'?'#e8a13c':'#fff');c.restore();}}
  // 時間で 色あい（夕方・夜）
  c.setTransform(1,0,0,1,0,0);const hr=new Date().getHours()+new Date().getMinutes()/60;let tint=null;if(m.def.inside){}else if(hr>=19||hr<5)tint='rgba(20,30,90,.22)';else if(hr>=17)tint='rgba(255,140,60,.14)';else if(hr<7)tint='rgba(255,200,150,.10)';
  if(tint){c.fillStyle=tint;c.fillRect(0,0,cv.width,cv.height);
    if(hr>=19||hr<5){c.globalCompositeOperation='lighter';for(const o of m.objs)if(o.t==='lantern'||o.act){const gx=(o.cx-cx)*s,gyy=(o.by-cy-(o.t==='lantern'?28:26))*s,r=(o.t==='lantern'?70:60)*s;if(gx<-r||gx>cv.width+r)continue;const g=c.createRadialGradient(gx,gyy,0,gx,gyy,r);g.addColorStop(0,'rgba(255,210,120,.42)');g.addColorStop(1,'rgba(255,210,120,0)');c.fillStyle=g;c.fillRect(gx-r,gyy-r,r*2,r*2);}c.globalCompositeOperation='source-over';}}
  if(m.def.dark){const px=(p.fx*WT+WT/2-cx)*s,py=(p.fy*WT+WT/2-10-cy)*s,g=c.createRadialGradient(px,py,120*s,px,py,400*s);g.addColorStop(0,'rgba(10,8,20,0)');g.addColorStop(1,'rgba(10,8,20,.7)');c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);
    c.globalCompositeOperation='lighter';for(const o of m.objs)if(o.t==='crystal'){const gx=(o.cx-cx)*s,gy2=(o.by-18-cy)*s,r=(58+Math.sin(W.t*2+o.x)*6)*s,g2=c.createRadialGradient(gx,gy2,0,gx,gy2,r);g2.addColorStop(0,'rgba(120,205,255,.38)');g2.addColorStop(1,'rgba(120,205,255,0)');c.fillStyle=g2;c.fillRect(gx-r,gy2-r,r*2,r*2);}c.globalCompositeOperation='source-over';}
  if(W.iris>0){const R=Math.hypot(cv.width,cv.height)/2*(1-W.iris),px=(p.fx*WT+WT/2-cx)*s,py=(p.fy*WT+WT/2-cy)*s;c.fillStyle='#141826';c.beginPath();c.rect(0,0,cv.width,cv.height);c.arc(px,py,Math.max(0,R),0,7,true);c.fill('evenodd');}}
function wBang(c){wRR(c,-11,-24,22,24,7,'#ff5a4a',WO);wPoly(c,[-5,-2,5,-2,0,6],'#ff5a4a',WO);wRR(c,-2.2,-20,4.4,11,2,'#fff');wEl(c,0,-5.5,2.4,2.4,'#fff');}
function wLoop(ts){if(!$('s-world').classList.contains('on'))return;const dt=Math.min(.05,W.last?(ts-W.last)/1000:.016);W.last=ts;wUpdate(dt);wDraw();W.raf=requestAnimationFrame(wLoop);}
// ---------- キーボード・マウス ----------
const wActive=()=>W.on&&$('s-world').classList.contains('on')&&!$('sheet').classList.contains('on');
addEventListener('keydown',e=>{if(!wActive())return;const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  if(W.menuOn){const n=W_MENU.length;if(k==='ArrowDown'||k==='s')W.msel=(W.msel+2)%n;else if(k==='ArrowUp'||k==='w')W.msel=(W.msel-2+n)%n;else if(k==='ArrowRight'||k==='d')W.msel=(W.msel+1)%n;else if(k==='ArrowLeft'||k==='a')W.msel=(W.msel-1+n)%n;
    else if(k==='Enter'||k===' '||k==='z'){wMenuGo(W.msel);return;}else if(k==='Escape'||k==='m'||k==='x'){wMenu(false);return;}else return;tone(700,.03);wMenuDraw();return;}
  if(W.dlg){if(e.repeat)return;if(k==='Enter'||k===' '||k==='z')W.dlg.next();else if(W.dlg.move&&(k==='ArrowDown'||k==='s'||k==='ArrowRight'))W.dlg.move(1);else if(W.dlg.move&&(k==='ArrowUp'||k==='w'||k==='ArrowLeft'))W.dlg.move(-1);return;}
  if(k==='Escape'||k==='m'||k==='x'){wMenu(true);return;}
  if((k==='Enter'||k===' '||k==='z')&&!e.repeat){wAct();return;}
  W.keys[k]=true;});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;delete W.keys[k];});
addEventListener('blur',()=>{W.keys={};});
addEventListener('resize',()=>{if(wActive()){wResize();}});
function wPointer(e){if(!wActive())return;if(W.dlg){W.dlg.next&&!W.dlg.move&&W.dlg.next();return;}const cv=$('wcv'),r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/W.Z+W.cx,y=(e.clientY-r.top)/W.Z+W.cy;music.init();wClick(Math.floor(x/WT),Math.floor(y/WT),e.detail>1);}
// ほかの画面から「もどる」で 世界に かえる
function wBack(){if(W.on&&W.ret){wShow();return true;}return false;}
