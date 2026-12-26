// ================= ものがたり：ワスレ団と わすれの きり =================
// S.st＝{intro, g:{道:1}（したっぱを たおした）, a1, a2（かんぶ）, boss, end, told}
const stN=()=>CKEY.filter(k=>S.st.g[k]).length;
// にがてな 問題を 先に えらぶ（k が あれば その道だけ）
function stPick(n,k){const bad=q=>{const r=S.rec[q.id];return r&&(r.lastOk===false||(r.n>=2&&r.ok/r.n<.6));};
  let qs=QS.filter(q=>(!k||q.set===k)&&bad(q)).sort(()=>Math.random()-.5).slice(0,n);
  for(let t=0;qs.length<n&&t<8;t++){const ex=pick2(S.mix,S.rec,null,k||CKEY[(Math.random()*CKEY.length)|0]).qs.filter(q=>!qs.includes(q));qs=qs.concat(ex.slice(0,n-qs.length));}return qs;}
async function stBattle(name,eid,qs,ck){W.busy=true;W.path=null;W.iris=.001;sfx.appear();await sleep(650);wPause();wSavePos();W.iris=0;
  const due=new Set(qs.filter(q=>S.rec[q.id]&&S.rec[q.id].lastOk===false).map(q=>q.id));
  const r=await battle(ck,stage(ck),{power:useSel.power&&S.items.power>0,flute:false,w:{eid,qs,due,last:false,free:true,tr:{name}}});useSel.power=false;wShow();wHud();W.busy=false;return r;}
function stGone(n){W.npcs=W.npcs.filter(x=>x!==n);}
async function wStory(n){const T=n.story;
  if(T==='hakase')return stHakase(n);
  if(wSetCap()||G.loading){await wSay(n.name,['……きょうは もう おそい。\nしょうぶは また あしただ。']);return;}
  if(T==='g'){const k=n.ck;
    if(!wOpenNow(k)){await wSay(n.name,['ふん、きょうの この道は もう クリアしたのか。','ほかの 道を まわって「きょうの旅」を おえてから 来い！']);return;}
    await wSay(n.name,['なんだ おまえは！ ここは ワスレ団の なわばりだ！','この「わすれの きり」で、みんなが おぼえた ことを\nぜんぶ 忘れさせて やるのさ！','じゃまを するなら、しょうぶだ！（5問）']);
    const qs=stPick(5,k),r=await stBattle('ワスレ団の したっぱ','moyamon',qs,k);const msg=r.rw.slice();wLapAdd(k,qs.length,msg);
    if(!r.win){wToast(msg);await wSay(n.name,['へっへっへ。出なおして こい！']);return;}
    S.st.g[k]=1;S.yen=(S.yen||0)+400;save();msg.push('💰 ワスレ団から 400円 とりかえした');wToast(msg);wHud();
    await wSay(n.name,['お、おぼえてろ〜！','……あれ？ 何を おぼえるんだっけ？']);stGone(n);sfx.win();
    await wSay('',['どうくつの きりが 晴れた！\n町の 人の きおくが もどった みたいだ。',stN()>=CKEY.length?'ワスレ団の したっぱを ぜんぶ おいはらった！\nハカタの町の ハカセに 知らせよう。':'ワスレ団の したっぱ：'+stN()+' / '+CKEY.length+'\nほかの 町の どうくつにも いる らしい。']);return;}
  if(T==='a1'||T==='a2'){const first=T==='a1';
    await wSay(n.name,first?['ここから 先は 通さないよ。','わたしの きりで、きみの にがてを ぜんぶ ぼんやり させて あげる！（5問）']:['モヤを たおしたって？ ふうん。','でも、ボスの ところへは 行かせない。にがてな 問題で しょうぶ！（5問）']);
    const qs=stPick(5),r=await stBattle(n.name,'moyamon',qs,qs[0].set);wToast(r.rw);
    if(!r.win){await wSay(n.name,['まだまだね。にがてを へらして、出なおして おいで。']);return;}
    S.st[T]=1;S.yen=(S.yen||0)+600;save();wHud();await wSay(n.name,[first?'そんな… わたしの きりが きかない なんて…！':'くっ…！ ボス、あとは たのみます…！']);stGone(n);wToast(['💰 600円 とりかえした']);return;}
  if(T==='boss'){
    if(S.st.boss){await wSay(n.name,['ワスレ団は かいさん した。','わたしも いまは、毎日 すこしずつ 思い出す れんしゅうを して いるよ。']);return;}
    await wSay(n.name,['よく ここまで 来たな。わたしが ワスレ団の ボス、レーテだ。','勉強なんて、忘れて しまえば らくに なれるぞ？','……ことわる、だと？\nならば、わたしの きりで すべて 忘れさせて やる！（10問）']);
    const qs=stPick(10),r=await stBattle('ワスレ団ボスの レーテ','wasureo',qs,qs[0].set);wToast(r.rw);
    if(!r.win){await wSay(n.name,['ふはは！ その ていどか。','にがてを へらして、また 来るが いい。']);return;}
    S.st.boss=1;S.st.end=today();S.yen=(S.yen||0)+2000;S.exp+=300;const nw=!S.caught.omoikane;S.caught.omoikane=(S.caught.omoikane||0)+1;S.seen.omoikane=1;S.mx.omoikane=S.mx.omoikane||{e:5400};if(S.team.length<6&&!S.team.includes('omoikane'))S.team.push('omoikane');save();wHud();
    await wSay(n.name,['ば、ばかな… 何度 きりを かけても、すぐに 思い出す だと…！','そうか… くりかえし 思い出すから、忘れないのか……。','わたしの まけだ。ワスレ団は、かいさん する。']);
    await wFade(1);[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.3,'triangle',i*.16,.1));await sleep(1100);await wFade(0);wImg('omoikane');
    await wSay('',['きりが 晴れて、まぶしい 光が さしこんだ……']);
    await wSay('？？？',['わたしは オモイカネ。知恵を つかさどる もの。','何度 忘れても、思い出そうと する その 心が、きりを はらったのです。','これからは、あなたと ともに 行きましょう。']);sfx.win();
    await wSay('',['でんせつの モンスター オモイカネが なかまに なった！'+(S.team.includes('omoikane')?'\n（てもちに くわわった）':'\n（メニューの「てもち」で つれて行けるよ）'),'💰 2,000円と けいけんち +300 を 手に入れた！','── ものがたり クリア！ ──\nでも、ぼうけんは まだまだ つづく。\n毎日 すこしずつ、思い出して いこう！']);return;}}
async function stHakase(n){const g=stN(),all=CKEY.length;
  if(!S.st.intro){S.st.intro=1;save();await wSay(n.name,['おお、きみか！ たいへん なんじゃ。','さいきん、あちこちの 町で、人びとが 大事な ことを 忘れて おる。','「ワスレ団」という れんちゅうが、「わすれの きり」を まいて おるらしい。','やつらは、道の とちゅうの 町の どうくつに かくれて おる。','きみの 知恵で、ワスレ団を おいはらって くれんか！\n（町へは、その道の さいしょの ジムバッジが あると 行けるぞ）']);return;}
  if(S.st.boss){await wSay(n.name,['きみの おかげで、みんなの きおくが もどった！','くりかえし 思い出すこと。それが、いちばんの 力じゃな。','オモイカネにも よろしくな。']);return;}
  if(g<all){const left=CKEY.filter(k=>!S.st.g[k]).map(k=>shortSet(k));await wSay(n.name,['ワスレ団の したっぱは、いま '+g+' / '+all+' おいはらった。','のこりは '+left.join('・')+'の道の とちゅうの 町じゃ。','町の どうくつの いちばん おくを さがして みなさい。']);return;}
  if(!S.st.told){S.st.told=1;save();}
  await wSay(n.name,['したっぱを ぜんぶ おいはらったか！ ようやった！','やつらの アジトが 分かったぞ。\nこの町の 西がわ、「？？？」の ほらあなじゃ。','中には かんぶが 2人、そして ボスが おる。\nにがてな 問題を 出して くるから、気を つけるんじゃぞ！']);}
async function wAjito(){
  if(stN()<CKEY.length){await wSay('',['ほらあなの 入口に、こい きりが たちこめている……。\n中には 入れない。',S.st.intro?'（ワスレ団の したっぱ：'+stN()+' / '+CKEY.length+'）':'（町の ハカセに 話を 聞いて みよう）']);return;}
  if(!wTripDone()){await wSay('',['「きょうの旅」を おえてから、いどもう。']);return;}
  return wInto('ajito','',7,10)();}
function wStoryNow(){const g=stN(),all=CKEY.length;
  return wSay('ものがたり',!S.st.intro?['ハカタの町の れきしハカセが、きみを さがしている。\n（町の まん中あたり）']:S.st.boss?['ものがたり クリア！\nワスレ団は かいさんし、オモイカネが なかまに なった。']:g<all?['ワスレ団の したっぱを おいはらおう：'+g+' / '+all,'のこり：'+CKEY.filter(k=>!S.st.g[k]).map(k=>shortSet(k)).join('・')+'\n道の とちゅうの 町の、どうくつの いちばん おく。\n（町へは、その道の さいしょの バッジが いる）']:['ワスレ団の アジトへ：ハカタの町の「？？？」の ほらあな。','かんぶ：'+((S.st.a1?1:0)+(S.st.a2?1:0))+' / 2　ボス：まだ']);}
function wStoryHint(){if(!S.w.intro)return;if(!S.st.intro)setTimeout(()=>wToast(['📕 あたらしい ものがたり','ハカタの町の れきしハカセが、きみを さがしている']),2600);else if(stN()>=CKEY.length&&!S.st.told)setTimeout(()=>wToast(['📕 ハカセに 知らせに 行こう']),2600);}
Object.assign(WMAPS,{ajito:{name:'ワスレ団の アジト',sub:'きりの たちこめる ほらあな',inside:1,dark:1,bg:'#15121c',rows:[
 "KKKKKKKKKKKKKKK",
 "KKKKKKvvvKKKKKK",
 "KKKKKKvvvKKKKKK",
 "KKKKKKKvKKKKKKK",
 "KKKvvvvvvvvvKKK",
 "KKKvKKKvKKKvKKK",
 "KKKvvvvvvvvvKKK",
 "KKKKKKKvKKKKKKK",
 "KKKKKKKvKKKKKKK",
 "KKKKKvvvvvKKKKK",
 "KKKKKvvvvvKKKKK",
 "KKKKKKKeKKKKKKK",
 "KKKKKKKKKKKKKKK"],
 deco:[[5,9,'crystal',{col:'#c9a0ff'}],[9,9,'crystal',{col:'#c9a0ff'}],[3,4,'crystal'],[11,4,'crystal'],[6,1,'crystal',{col:'#9dffc8'}],[8,1,'crystal',{col:'#9dffc8'}]],
 npcs:()=>{const a=[];if(!S.st.a1)a.push([7,7,'kanbu',0,0,'かんぶの モヤ',[],{story:'a1'}]);if(!S.st.a2)a.push([7,3,'kanbu',0,0,'かんぶの カスミ',[],{story:'a2'}]);
   a.push([7,1,S.st.boss?'jiji':'boss',0,0,S.st.boss?'もと ボスの レーテ':'ボスの レーテ',[],{story:'boss'}]);return a;}}});
