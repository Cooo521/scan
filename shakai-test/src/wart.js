// ================= 歩ける世界：絵（タイル・たてもの・人） =================
// すべて キャンバスに プログラムで えがく。1タイル＝48（論理ピクセル）。
const WT=48,WO='#33231a';
const wRnd=s=>{let a=(s*2654435761)>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
const wFill=(c,f,s,lw)=>{if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=lw||2.2;c.lineJoin='round';c.lineCap='round';c.stroke();}};
const wEl=(c,x,y,rx,ry,f,s,lw)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);wFill(c,f,s,lw);};
const wRR=(c,x,y,w,h,r,f,s,lw)=>{c.beginPath();c.roundRect(x,y,w,h,r);wFill(c,f,s,lw);};
const wPoly=(c,p,f,s,lw)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();wFill(c,f,s,lw);};
const wLine=(c,p,s,lw)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=s;c.lineWidth=lw||2;c.lineCap='round';c.lineJoin='round';c.stroke();};
// ---------- 地面のタイル ----------
// 種類：. 草 / , 花のある草 / : 草むら / = 道 / p 石だたみ / s すな / ~ 水 / B はし / f 花だん / d 土（田んぼ・はたけ） / r 線路 / x 見えない かべ
const W_WALK={'.':1,',':1,':':1,'=':1,'p':1,'s':1,'B':1,'f':1,'o':1,'m':1,'t':1,'v':1,'g':1,'e':1};
const W_ANIM={'~':4,':':2,'f':2};
const W_PATHISH={'=':1,'p':1,'B':1,'r':1};
function wGrass(c,v,pal){const r=wRnd(v);c.fillStyle=pal.g;c.fillRect(0,0,WT,WT);
  for(let i=0;i<2;i++)wEl(c,r()*WT,r()*WT,7+r()*6,4+r()*3,pal.g2);
  for(let i=0;i<3;i++){const x=4+r()*40,y=10+r()*34;wLine(c,[x,y,x+1.5,y-5],pal.g3,1.6);wLine(c,[x+3.5,y,x+4.5,y-4],pal.g3,1.6);}}
function wFlowers(c,v,f,n,big){const r=wRnd(v+7),cols=['#ff8fb0','#fff6c8','#ffd95a','#c9a8ff','#ffffff'];
  for(let i=0;i<n;i++){const x=6+r()*36,y=8+r()*34,col=cols[(r()*cols.length)|0],s=(big?3.4:2.4),sw=(f?1:-1)*((i%2)?.8:-.8);
    wLine(c,[x,y+5,x+sw,y],'#4f9a4a',1.4);for(let k=0;k<5;k++){const a=k*1.2566;wEl(c,x+sw+Math.cos(a)*s,y+Math.sin(a)*s,s*.62,s*.62,col);}wEl(c,x+sw,y,s*.5,s*.5,'#ffb52e');}}
function wTallRow(c,y,f,pal,r){for(let i=0;i<5;i++){const x=1+i*10+(r()*3),sw=(f?1.6:-1.6)*(i%2?1:-.6);
    wPoly(c,[x-4,y,x-1+sw,y-13,x+1,y-3,x+4+sw,y-15,x+6,y-2,x+9+sw,y-11,x+11,y],pal.t2,pal.t3,1.1);wLine(c,[x-1+sw,y-11,x+.5,y-3],pal.t4,1);}}
function wTile(c,t,v,f,nb,pal){ // nb：上右下左が 同じ仲間か（ビット 1,2,4,8）
  const r=wRnd(v);
  if(t==='.'||t===','||t==='x'||t==='#'){wGrass(c,v,pal);if(t===',')wFlowers(c,v,0,3);return;}
  if(t==='f'){wGrass(c,v,pal);wFlowers(c,v,f,9,1);return;}
  if(t===':'){c.fillStyle=pal.t1;c.fillRect(0,0,WT,WT);for(const y of[17,33,49])wTallRow(c,y,f,pal,r);return;}
  if(t==='v'||t==='g'||t==='e'){c.fillStyle=t==='e'?'#8d8697':'#5d566b';c.fillRect(0,0,WT,WT);const r=wRnd(v*31+7);for(let i=0;i<5;i++)wEl(c,4+r()*40,4+r()*40,2+r()*3,1.4+r()*2,'#4c4659');for(let i=0;i<3;i++)wEl(c,4+r()*40,4+r()*40,1.6,1.1,'#7a7389');
    if(t==='g'){for(let i=0;i<7;i++){const x=5+r()*38,y=6+r()*36;wPoly(c,[x-3,y+2,x,y-3-r()*2,x+3,y+2],i%3?'#8f88a0':'#b9b2c8','#3a3446',.8);}}
    if(t==='e'){const g=c.createRadialGradient(24,40,2,24,40,34);g.addColorStop(0,'rgba(255,246,200,.95)');g.addColorStop(1,'rgba(255,246,200,0)');c.fillStyle=g;c.fillRect(0,0,WT,WT);}return;}
  if(t==='K'){c.fillStyle='#2c2738';c.fillRect(0,0,WT,WT);const r=wRnd(v*17+3);if(!(nb&4)){c.fillStyle='#463f57';c.fillRect(0,0,WT,WT);for(let i=0;i<4;i++){const x=r()*36,w=10+r()*12;wRR(c,x,6+r()*8,w,WT-10,4,'#554d69','#2c2738',1.5);}c.fillStyle='#1d1926';c.fillRect(0,WT-5,WT,5);}else{for(let i=0;i<3;i++)wEl(c,6+r()*36,6+r()*36,5+r()*5,3+r()*3,'#352f43');}return;}
  if(t==='o'){c.fillStyle='#d9b07a';c.fillRect(0,0,WT,WT);for(let y=0;y<WT;y+=12){wLine(c,[0,y+.5,WT,y+.5],'#b98a54',1.2);const o=(y/12%2)*20+((v*7)%11);wLine(c,[o,y,o,y+12],'#b98a54',1.2);}return;}
  if(t==='t'){c.fillStyle='#cfd79a';c.fillRect(0,0,WT,WT);for(let x=3;x<WT;x+=5)wLine(c,[x,2,x,WT-2],'#b6c07e',1);wRR(c,1,1,WT-2,WT-2,0,null,'#5a6a3a',2.2);return;}
  if(t==='m'){c.fillStyle='#d9b07a';c.fillRect(0,0,WT,WT);wRR(c,5,10,38,32,5,'#d8402c','#33231a',2);wRR(c,10,15,28,22,3,'#ffd95a');return;}
  if(t==='k'){c.fillStyle='#f3e9d2';c.fillRect(0,0,WT,WT);if(nb&4){for(let x=0;x<WT;x+=16)wLine(c,[x+.5,0,x+.5,WT],'#e2d5b6',1.2);}else{c.fillStyle='#8a5a34';c.fillRect(0,WT-10,WT,10);c.fillStyle='#6b4226';c.fillRect(0,WT-12,WT,3);}return;}
  if(t==='s'){c.fillStyle='#f3e6b8';c.fillRect(0,0,WT,WT);for(let i=0;i<5;i++)wEl(c,r()*WT,r()*WT,1.3,1,'#dcc88c');if(r()<.25){const x=8+r()*30,y=8+r()*30;wEl(c,x,y,3,2.2,'#fff',WO,1);}return;}
  if(t==='d'){c.fillStyle='#93cdbd';c.fillRect(0,0,WT,WT);for(let i=0;i<2;i++)wLine(c,[4+r()*30,6+r()*36,12+r()*30,6+r()*36],'#c2ebe0',1.4);
    for(let y=9;y<WT;y+=12)for(let x=6;x<WT;x+=12){wLine(c,[x,y+4,x-2.5,y-3],'#3f9350',1.7);wLine(c,[x,y+4,x+2.5,y-4],'#63b060',1.7);wLine(c,[x,y+4,x,y-5],'#4fa456',1.5);}
    const e=(x,y,w,h)=>{wRR(c,x,y,w,h,0,'#b98a5a');};if(!(nb&1))e(0,0,WT,5);if(!(nb&4))e(0,WT-5,WT,5);if(!(nb&8))e(0,0,5,WT);if(!(nb&2))e(WT-5,0,5,WT);return;}
  if(t==='~'){c.fillStyle='#5fb4ea';c.fillRect(0,0,WT,WT);c.fillStyle='#74c2f0';c.fillRect(0,0,WT,WT/2);
    for(let i=0;i<3;i++){const x=(r()*40+f*6)%44,y=8+i*14+r()*4;wLine(c,[x,y,x+5,y-1.5,x+10,y],'#c9ecff',1.6);}
    const bank=(a,b,cx,d)=>{c.fillStyle='#e7d6a0';c.fillRect(a,b,cx,d);};
    if(!(nb&1)){bank(0,0,WT,7);wLine(c,[0,8,12,9.5+(f%2),24,8,36,9.5-(f%2),48,8],'#eafaff',2.2);}
    if(!(nb&4)){bank(0,WT-5,WT,5);wLine(c,[0,WT-6,48,WT-6],'#3f93cf',1.6);}
    if(!(nb&8)){bank(0,0,5,WT);wLine(c,[6,0,6,48],'#eafaff',1.6);}
    if(!(nb&2)){bank(WT-5,0,5,WT);wLine(c,[WT-6,0,WT-6,48],'#eafaff',1.6);}return;}
  if(t==='B'){c.fillStyle='#5fb4ea';c.fillRect(0,0,WT,WT);for(let x=0;x<WT;x+=12)wRR(c,x+.5,5,11,38,2,'#cf9a62','#8a5a30',1.2);wRR(c,-2,3,52,5,2,'#a56f3c',WO,1.4);wRR(c,-2,40,52,5,2,'#a56f3c',WO,1.4);return;}
  if(t==='p'){c.fillStyle='#ddd6c6';c.fillRect(0,0,WT,WT);c.strokeStyle='#c2b9a4';c.lineWidth=1.4;for(let y=0;y<WT;y+=16){c.beginPath();c.moveTo(0,y+.5);c.lineTo(WT,y+.5);c.stroke();const o=(y/16%2)*12;for(let x=o;x<WT;x+=24){c.beginPath();c.moveTo(x+.5,y);c.lineTo(x+.5,y+16);c.stroke();}}
    for(let i=0;i<2;i++)wEl(c,r()*WT,r()*WT,2,1.2,'#cfc6b2');}
  if(t==='='||t==='r'){c.fillStyle='#ecd9a6';c.fillRect(0,0,WT,WT);for(let i=0;i<4;i++)wEl(c,4+r()*40,4+r()*40,2+r()*1.5,1.4,'#d9c388');
    if(t==='r'){for(let x=4;x<WT;x+=11)wRR(c,x,8,6,32,1,'#8a5a30');wRR(c,0,13,WT,4,0,'#6a6f7c');wRR(c,0,31,WT,4,0,'#6a6f7c');wRR(c,0,13,WT,1.5,0,'#c9ced8');wRR(c,0,31,WT,1.5,0,'#c9ced8');}}
  if(W_PATHISH[t]&&t!=='B'){const g=pal.g,e=(x,y,w,h)=>{c.fillStyle=g;c.fillRect(x,y,w,h);};const sc=(x,y,hz)=>{for(let i=0;i<4;i++){const o=i*13+2+r()*4;hz?wEl(c,x+o,y,5+r()*3,3.2,g):wEl(c,x,y+o,3.2,5+r()*3,g);}};
    if(!(nb&1)){e(0,0,WT,3);sc(0,3,1);}if(!(nb&4)){e(0,WT-3,WT,3);sc(0,WT-3,1);}if(!(nb&8)){e(0,0,3,WT);sc(3,0,0);}if(!(nb&2)){e(WT-3,0,3,WT);sc(WT-3,0,0);}
    const cr=(x,y)=>{wEl(c,x,y,9,9,g);};if(!(nb&1)&&!(nb&8))cr(0,0);if(!(nb&1)&&!(nb&2))cr(WT,0);if(!(nb&4)&&!(nb&8))cr(0,WT);if(!(nb&4)&&!(nb&2))cr(WT,WT);}
}
function wTallFront(c,f,pal){wTallRow(c,49,f,pal,wRnd(5));}
const W_PAL={day:{g:'#8fd16e',g2:'#9bd97a',g3:'#63b057',t1:'#63b060',t2:'#3f9350',t3:'#2f7a44',t4:'#8fd88a'}};
function wPlate(c,t,cy,fs,bg,tc){c.font='700 '+fs+'px sans-serif';const w=c.measureText(t).width+16;wRR(c,-w/2,cy-fs*.5-5,w,fs+10,5,bg||'#fffdf4',WO,1.8);c.fillStyle=tc||WO;c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,cy+.5);c.textBaseline='alphabetic';}
// ---------- 地図の上の もの（木・かんばん・たてもの）。原点＝足もとの まん中 ----------
function wShadow(c,rx,ry){wEl(c,0,0,rx,ry||rx*.36,'rgba(30,40,30,.22)');}
const W_OBJ={
 tree(c,o,f){wShadow(c,19,7);wRR(c,-5,-22,10,22,3,'#9a6a3e',WO);const s=Math.sin(f*.9+o.x)*.8;
   wEl(c,s,-44,23,25,'#3f9a52',WO);wEl(c,-4+s,-49,15,15,'#58b964');wEl(c,-8+s,-54,7,6,'#84d684');wEl(c,9+s,-38,6,5,'#58b964');},
 pine(c,o,f){wShadow(c,15,6);wRR(c,-4,-14,8,14,2,'#9a6a3e',WO);for(const[w,y,col]of[[21,-12,'#2f7f52'],[17,-30,'#3b9360'],[12,-46,'#4aa66c']])wPoly(c,[-w,y,0,y-24,w,y],col,WO);},
 ume(c,o,f){wShadow(c,18,7);wLine(c,[0,0,-2,-18,4,-30],'#6b4a32',6);wLine(c,[-2,-18,-12,-30],'#6b4a32',4);const r=wRnd(o.x*7+o.y);
   for(const[x,y,q]of[[-12,-36,13],[6,-42,15],[14,-30,11],[-2,-50,12]])wEl(c,x,y,q,q*.9,o.col||'#ffb7cf',WO);for(let i=0;i<9;i++)wEl(c,-18+r()*38,-56+r()*30,2.2,2.2,'#fff3f7');},
 bamboo(c){wShadow(c,12,5);for(const x of[-8,0,8]){wLine(c,[x,0,x+1,-58],'#58a24c',5);for(let y=-12;y>-56;y-=13)wLine(c,[x-2.5,y,x+3.5,y],'#3d7f3a',1.4);wPoly(c,[x,-50,x+16,-58,x+5,-46],'#7cc86a',WO,1.2);wPoly(c,[x,-40,x-15,-49,x-4,-36],'#7cc86a',WO,1.2);}},
 rock(c){wShadow(c,17,6);wPoly(c,[-17,0,-13,-16,-2,-23,12,-18,18,-4,14,0],'#a9a8b4',WO);wPoly(c,[-9,-14,-2,-20,6,-15,-1,-11],'#c9c8d4');},
 sign(c){wShadow(c,10,4);wRR(c,-2.5,-16,5,16,1,'#9a6a3e',WO,1.6);wRR(c,-15,-32,30,19,3,'#f1dcae',WO);wLine(c,[-9,-26,9,-26],'#8a6a44',1.6);wLine(c,[-9,-20,5,-20],'#8a6a44',1.6);},
 lantern(c,o,f){wShadow(c,9,4);wRR(c,-3,-20,6,20,1,'#b9b6c4',WO,1.6);wRR(c,-8,-34,16,14,2,'#d6d3e0',WO,1.6);wRR(c,-4,-30,8,7,1,f%2?'#ffe9a0':'#ffd95a');wPoly(c,[-11,-34,0,-43,11,-34],'#8f8ca0',WO,1.6);wRR(c,-7,-3,14,4,1,'#8f8ca0',WO,1.4);},
 fenceH(c){for(const x of[-18,0,18])wRR(c,x-2.5,-22,5,22,2,'#e9d3a2',WO,1.5);wRR(c,-25,-18,50,4.5,2,'#e9d3a2',WO,1.5);wRR(c,-25,-9,50,4.5,2,'#e9d3a2',WO,1.5);},
 well(c){wShadow(c,18,7);wRR(c,-15,-18,30,18,3,'#b9b6c4',WO);wEl(c,0,-18,15,5,'#3a6a9a',WO);wRR(c,-17,-46,3.5,30,1,'#9a6a3e',WO,1.4);wRR(c,13.5,-46,3.5,30,1,'#9a6a3e',WO,1.4);wPoly(c,[-22,-44,0,-58,22,-44],'#c85a44',WO);},
 haniwa(c){wShadow(c,10,4);wRR(c,-8,-26,16,26,5,'#d59a62',WO);wEl(c,0,-32,9,9,'#d59a62',WO);wEl(c,-3.2,-33,1.6,2.2,WO);wEl(c,3.2,-33,1.6,2.2,WO);wEl(c,0,-28.5,1.8,1.4,WO);wLine(c,[-8,-18,-13,-26],'#d59a62',4);wLine(c,[8,-18,13,-10],'#d59a62',4);},
 torii(c){wShadow(c,60,8);for(const x of[-48,48]){wRR(c,x-5,-74,10,74,2,'#d84a34',WO);wRR(c,x-7,-6,14,6,2,'#4a4250',WO,1.6);}
   wRR(c,-58,-60,116,8,2,'#d84a34',WO);wPoly(c,[-70,-76,-64,-88,64,-88,70,-76],'#c13c2a',WO);wRR(c,-66,-92,132,6,3,'#3a3340',WO,1.6);wRR(c,-7,-76,14,17,2,'#f1dcae',WO,1.6);},
 gate(c,o,f){ // 時代のとびら（石の門＋ひかる うずまき）
   wShadow(c,60,9);wRR(c,-62,-10,124,10,3,'#8f8ca0',WO);for(const x of[-52,34])wRR(c,x,-92,18,84,4,'#b9b6c4',WO);wPoly(c,[-66,-90,-52,-110,52,-110,66,-90],'#9c99ae',WO);wRR(c,-34,-86,68,78,[30,30,2,2],'#2b2350',WO);
   const col=o.col||'#7a5ad8';c.save();c.beginPath();c.roundRect(-33,-85,66,76,[29,29,1,1]);c.clip();for(let i=0;i<5;i++){const a=f*.5+i*1.25,q=30-i*5.5;c.beginPath();c.ellipse(0,-46,q,q*1.18,a,0,5.2);c.strokeStyle=i%2?'#fff':col;c.globalAlpha=.55+.08*i;c.lineWidth=3.2;c.stroke();}c.globalAlpha=1;wEl(c,0,-46,5,6,'#fff');c.restore();
   for(const[x,y]of[[-43,-70],[43,-70],[-43,-40],[43,-40]])wEl(c,x,y,2.6,2.6,(f+x)%2?'#ffe04a':'#fff6a8');
   if(o.mark)wPlate(c,o.mark,-122,12.5);},
 kofun(c){wEl(c,0,-20,80,30,'#74c2f0',WO);wEl(c,0,-20,72,24,'#63b060');wEl(c,22,-26,36,22,'#7cc86a',WO);wPoly(c,[-60,-10,-52,-38,4,-44,4,-6],'#7cc86a',WO);wEl(c,22,-30,22,12,'#93d880');wPoly(c,[-50,-15,-45,-33,-4,-37,-4,-12],'#93d880');
   for(const[x,y]of[[-30,-22],[-14,-26],[20,-28],[34,-24]]){wEl(c,x,y,4.5,4.5,'#3f9a52',WO,1.2);}},
 pagoda(c){wShadow(c,22,8);wRR(c,-12,-18,24,18,1,'#d84a34',WO);for(let i=0;i<5;i++){const y=-18-i*19,w=26-i*3;wRR(c,-w*.52,y-13,w*1.04,13,1,'#fbf3dc',WO,1.6);wPoly(c,[-w-7,y+2,-w+3,y-7,w-3,y-7,w+7,y+2],'#4f5878',WO,1.8);wLine(c,[-w-7,y+2,-w-10,y-1],WO,1.8);wLine(c,[w+7,y+2,w+10,y-1],WO,1.8);}wLine(c,[0,-110,0,-128],'#c9972e',3);wEl(c,0,-130,3,3,'#ffd95a',WO,1.3);wRR(c,-5,-14,10,14,[4,4,0,0],'#5a3a2a',WO,1.5);},
 biru(c,o,f){const w=62,col=o.col||'#8fa8c0';wShadow(c,w+4,9);wRR(c,-w,-128,w*2,128,3,col,WO);wRR(c,-w,-14,w*2,14,0,'rgba(0,0,0,.15)');for(let y=-116;y<-30;y+=22)for(let x=-48;x<=28;x+=25)wRR(c,x,y,18,13,2,((x+y+(o.x||0)*7)%3===0&&f%8<6)?'#ffe9a0':'#dff1ff',WO,1.4);
   wRR(c,-14,-26,28,26,[3,3,0,0],'#3a4a5a',WO);wLine(c,[0,-26,0,0],WO,1.5);wRR(c,-w-3,-134,w*2+6,8,2,'#6a7f96',WO);if(o.mark)wPlate(c,o.mark,-44,13);},
 tower(c,o,f){wShadow(c,20,7);wPoly(c,[-20,0,-5,-96,5,-96,20,0],'#f6efe0',WO);for(const[y,q]of[[-20,17],[-44,13],[-68,9]]){wLine(c,[-q,y,q,y],'#d8402c',3);wLine(c,[-q,y,q*.7,y-24],'#d8402c',1.6);wLine(c,[q,y,-q*.7,y-24],'#d8402c',1.6);}wPoly(c,[-20,0,-5,-96,5,-96,20,0],null,'#d8402c',2.6);wRR(c,-9,-58,18,9,2,'#fffdf4',WO,1.5);wLine(c,[0,-96,0,-132],'#d8402c',3);wEl(c,0,-134,2.6,2.6,f%4<2?'#ff5a4a':'#ffd0c8',WO,1.2);},
 fountain(c,o,f){wShadow(c,22,8);wEl(c,0,-8,22,10,'#b9b6c4',WO);wEl(c,0,-10,17,7,'#74c2f0',WO,1.6);wRR(c,-3,-26,6,18,2,'#d6d3e0',WO,1.5);wEl(c,0,-27,8,3.4,'#d6d3e0',WO,1.5);const s=(f%4)*1.6;for(const dx of[-1,1]){c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(dx*(9+s),-48-s,dx*(13+s),-12);c.strokeStyle='#c9ecff';c.lineWidth=2.4;c.lineCap='round';c.stroke();}wEl(c,0,-34-s*.6,2.6,3,'#eafaff');},
 flagpole(c,o,f){wShadow(c,8,3.5);wRR(c,-5,-5,10,5,1,'#8f8ca0',WO,1.4);wLine(c,[0,-4,0,-84],'#6a6f7c',3.4);wEl(c,0,-86,2.6,2.6,'#ffd95a',WO,1.2);const s=Math.sin(f*.8+(o.x||0))*2.5;wPoly(c,[1.5,-82,30,-80+s,30,-62+s,1.5,-64],'#fffdf4',WO,1.6);wEl(c,15,-72+s*.6,6,6,o.col||'#d8402c');},
 cave(c,o,f){wShadow(c,62,10);wPoly(c,[-70,0,-62,-44,-40,-70,-8,-84,26,-78,54,-56,70,-22,70,0],'#8a8496',WO);wPoly(c,[-52,-40,-36,-62,-10,-72,-22,-50],'#a59fb1');wPoly(c,[30,-66,50,-48,40,-40],'#a59fb1');
  c.beginPath();c.moveTo(-22,0);c.lineTo(-22,-30);c.quadraticCurveTo(0,-58,22,-30);c.lineTo(22,0);c.closePath();c.fillStyle='#15121c';c.fill();c.strokeStyle=WO;c.lineWidth=2.4;c.stroke();
  for(const[x,y]of[[-56,-6],[58,-8],[-34,-4]])wEl(c,x,y,7,5,'#6f6880',WO,1.5);if(o.mark)wPlate(c,o.mark,-96,12);},
 crystal(c,o,f){wShadow(c,12,4);const k=o.col||'#7fd6ff';wPoly(c,[-10,0,-7,-20,-2,-26,2,-8,4,0],k,WO,1.6);wPoly(c,[0,0,3,-30,9,-34,13,-10,12,0],k,WO,1.6);wPoly(c,[3,-30,9,-34,7,-14],'#e6f8ff');if(f%2)wEl(c,-5,-28,1.6,1.6,'#fff');else wEl(c,12,-36,1.6,1.6,'#fff');},
 counter(c){wRR(c,-24,-30,48,30,2,'#c08a54',WO);wRR(c,-25,-34,50,8,2,'#e2b47a',WO);wLine(c,[-12,-22,-12,-4],'#8a5a30',1.4);wLine(c,[12,-22,12,-4],'#8a5a30',1.4);},
 shelf(c,o){wRR(c,-21,-58,42,58,2,'#a56f3c',WO);for(const y of[-52,-34,-16]){wRR(c,-17,y,34,13,1,'#6b4226');const r=wRnd((o.x||1)*9+y);for(let i=0;i<5;i++)wRR(c,-15+i*6.4,y+2+r()*3,5,11-r()*3,1,['#d8402c','#3a78d8','#ffd95a','#3f9450','#f6f1e2'][(r()*5)|0],WO,.8);}},
 bed(c){wShadow(c,20,6);wRR(c,-19,-40,38,40,5,'#f6f1e2',WO);wRR(c,-19,-26,38,26,[0,0,5,5],'#7aa8e0',WO);wRR(c,-12,-37,24,10,4,'#fff',WO,1.5);},
 table(c){wShadow(c,20,6);wRR(c,-21,-26,42,14,3,'#c08a54',WO);wRR(c,-17,-13,5,13,1,'#8a5a30',WO,1.4);wRR(c,12,-13,5,13,1,'#8a5a30',WO,1.4);wEl(c,-6,-28,5,3,'#fff',WO,1.2);wEl(c,8,-28,4,2.6,'#fff',WO,1.2);},
 pot(c,o,f){wShadow(c,11,4);wPoly(c,[-9,-16,9,-16,6,0,-6,0],'#c8674a',WO);for(const[x,y]of[[-7,-30],[0,-36],[7,-30]])wEl(c,x,y,6,9,'#58b964',WO,1.5);},
 chest(c,o){wShadow(c,14,5);const op=o.open;wRR(c,-13,-16,26,16,2,'#c08a54',WO);wRR(c,-13,-11,26,4,0,'#ffd95a',WO,1.3);
   if(op){wPoly(c,[-13,-16,-10,-30,10,-30,13,-16],'#a56f3c',WO);wRR(c,-9,-17,18,4,1,'#3a2a20');}else{wRR(c,-14,-26,28,12,[7,7,1,1],'#d9a066',WO);wRR(c,-3,-17,6,8,2,'#ffd95a',WO,1.3);const tw=(o.f||0)%4;if(tw<2)wEl(c,11,-28,2,2,'#fff');}},
 takayuka(c){wShadow(c,44,8);for(const x of[-34,-12,12,34])wRR(c,x-3,-34,6,34,1,'#9a6a3e',WO,1.6);wRR(c,-42,-40,84,8,2,'#c08a54',WO);wRR(c,-36,-70,72,32,2,'#d9b27a',WO);for(let x=-28;x<36;x+=11)wLine(c,[x,-68,x,-42],'#b08850',1.4);
   wPoly(c,[-52,-66,-30,-104,30,-104,52,-66],'#b98a4a',WO);for(let x=-40;x<=40;x+=10)wLine(c,[x,-68,x*.6,-102],'#8a6430',1.4);wLine(c,[20,0,34,-40],'#9a6a3e',4);for(let i=1;i<5;i++)wLine(c,[17+i*2.8,-i*8,25+i*2.8,-i*8],'#6b4a32',2);},
 tateana(c){wShadow(c,40,8);wPoly(c,[-44,0,-16,-52,16,-52,44,0],'#c9a45e',WO);for(let x=-34;x<=34;x+=9)wLine(c,[x,-2,x*.4,-50],'#a37e3e',1.4);wRR(c,-10,-26,20,26,[9,9,0,0],'#3a2a20',WO);wLine(c,[-20,-56,10,-44],'#8a6430',3);wLine(c,[20,-56,-10,-44],'#8a6430',3);},
 house(c,o){const R=o.col||'#d85a44',w=62;wShadow(c,w+4,9);wRR(c,-w,-66,w*2,66,3,'#fbf3dc',WO);wRR(c,-w,-12,w*2,12,[0,0,3,3],'#e9dcbb');
   wPoly(c,[-w-12,-60,-w+10,-112,w-10,-112,w+12,-60],R,WO);for(let y=-70;y>-110;y-=13)wLine(c,[-w-6+(-(y+60))*.42,y,w+6-(-(y+60))*.42,y],'rgba(0,0,0,.16)',1.6);
   wRR(c,-11,-40,22,40,[5,5,0,0],'#9a6a3e',WO);wEl(c,6,-19,1.8,1.8,'#ffd95a');for(const x of[-42,42]){wRR(c,x-12,-44,24,22,3,'#bfe6ff',WO);wLine(c,[x,-44,x,-22],WO,1.6);wLine(c,[x-12,-33,x+12,-33],WO,1.6);wRR(c,x-13,-21,26,5,2,'#f08a8a',WO,1.4);}
   if(o.mark)wPlate(c,o.mark,-52,12);
   wRR(c,22,-126,12,20,1,'#b9705a',WO);},
 dojo(c,o){const w=86;wShadow(c,w+4,10);wRR(c,-w,-62,w*2,62,2,'#f3e2b8',WO);for(let x=-w+18;x<w;x+=24)wLine(c,[x,-60,x,-2],'#a8804a',2.4);wRR(c,-w,-8,w*2,8,0,'#8a6430',WO,1.6);
   wPoly(c,[-w-16,-56,-w+6,-92,w-6,-92,w+16,-56],'#4f5878',WO);for(let x=-w;x<=w;x+=12)wLine(c,[x-4,-58,x*.9,-90],'#3a4160',1.6);wPoly(c,[-w+18,-90,0,-120,w-18,-90],'#5f6a8e',WO);wEl(c,0,-102,5,5,'#ffd95a',WO,1.5);
   wRR(c,-16,-44,32,44,2,'#7a4a2a',WO);wLine(c,[0,-44,0,0],WO,1.6);wPlate(c,o.mark||'道場',-56,13);},
 gym(c,o,f){const w=108,col=o.col||'#d8402c';wShadow(c,w+6,12);wRR(c,-w,-92,w*2,92,4,'#f6efe0',WO);wRR(c,-w,-16,w*2,16,[0,0,4,4],'#d9cfb8');
   wPoly(c,[-w-14,-88,-w+16,-132,w-16,-132,w+14,-88],col,WO);wPoly(c,[-40,-130,0,-160,40,-130],col,WO);wEl(c,0,-140,9,9,'#ffd95a',WO,1.8);
   for(const x of[-74,-38,38,74]){wRR(c,x-11,-70,22,30,[10,10,2,2],'#bfe6ff',WO);wLine(c,[x,-70,x,-40],WO,1.5);}
   wRR(c,-20,-54,40,54,[18,18,0,0],'#6b4a32',WO);wLine(c,[0,-54,0,0],WO,1.6);wEl(c,-6,-24,2,2,'#ffd95a');wEl(c,6,-24,2,2,'#ffd95a');
   wPlate(c,o.mark||'ジム',-80,15);
   for(const x of[-w+10,w-10]){wLine(c,[x,-132,x,-176],WO,3);const s=Math.sin(f*.8+x)*3;wPoly(c,[x,-176,x+24,-170+s,x,-162],col,WO,1.8);}},
 shop(c,o){const w=62;wShadow(c,w+4,9);wRR(c,-w,-60,w*2,60,3,'#fbf3dc',WO);wPoly(c,[-w-8,-58,-w+8,-96,w-8,-96,w+8,-58],'#4a8ad8',WO);
   for(let i=0;i<6;i++)wPoly(c,[-w+i*20.7,-58,-w+i*20.7+20.7,-58,-w+i*20.7+20.7,-44,-w+i*20.7,-44],i%2?'#fffdf4':'#ff8f6a',WO,1.4);
   wRR(c,-12,-38,24,38,[4,4,0,0],'#9a6a3e',WO);wRR(c,20,-36,32,20,3,'#bfe6ff',WO);wRR(c,-52,-36,32,20,3,'#bfe6ff',WO);
   wPlate(c,o.mark||'みせ',-80,12.5);},
 station(c,o,f){const w=132;wShadow(c,w+6,12);wRR(c,-w,-78,w*2,78,3,'#e9d3b0',WO);wRR(c,-w,-14,w*2,14,0,'#b9705a',WO,1.6);wPoly(c,[-w-12,-74,-w+10,-108,w-10,-108,w+12,-74],'#7a4a3a',WO);
   wRR(c,-30,-140,60,36,4,'#e9d3b0',WO);wPoly(c,[-38,-138,0,-164,38,-138],'#7a4a3a',WO);wEl(c,0,-122,12,12,'#fffdf4',WO);const a=f*.26;wLine(c,[0,-122,Math.sin(a)*8,-122-Math.cos(a)*8],WO,1.8);wLine(c,[0,-122,4,-122],WO,1.8);
   for(const x of[-100,-66,66,100]){wRR(c,x-12,-58,24,30,[11,11,2,2],'#bfe6ff',WO);}wRR(c,-24,-52,48,52,[20,20,0,0],'#5a3a2a',WO);wLine(c,[0,-52,0,0],WO,1.6);
   wPlate(c,o.mark||'えき',-68,14,'#2f5fa8','#fff');},
 castle(c,o){wShadow(c,84,12);wPoly(c,[-88,0,-70,-46,70,-46,88,0],'#b9b6c4',WO);for(let i=0;i<5;i++)wLine(c,[-74+i*8,-8-i*8,74-i*8,-8-i*8],'#8f8ca0',1.4);
   for(const[w,y,h]of[[64,-46,34],[46,-92,30],[30,-134,26]]){wRR(c,-w,y-h,w*2,h,2,'#fbf3dc',WO);wPoly(c,[-w-14,y-h+4,-w+4,y-h-14,w-4,y-h-14,w+14,y-h+4],'#4f5878',WO);for(let x=-w+12;x<w;x+=18)wRR(c,x-3,y-h+12,6,10,1,'#3a4160');}
   wPoly(c,[-22,-170,0,-196,22,-170],'#4f5878',WO);wEl(c,-22,-174,4,3,'#ffd95a',WO,1.4);wEl(c,22,-174,4,3,'#ffd95a',WO,1.4);wRR(c,-13,-28,26,28,[11,11,0,0],'#5a3a2a',WO);if(o.mark)wPlate(c,o.mark,-60,13);},
 renga(c,o,f){const w=86;wShadow(c,w+4,10);wRR(c,-w,-104,w*2,104,3,'#c8674a',WO);for(let y=-96;y<0;y+=10){wLine(c,[-w+2,y,w-2,y],'#a84f36',1);}
   wRR(c,-w-4,-112,w*2+8,12,2,'#e9dcc4',WO);for(const x of[-58,-20,20,58]){wRR(c,x-11,-88,22,28,[10,10,1,1],'#bfe6ff',WO);if(Math.abs(x)>30)wRR(c,x-11,-46,22,26,[10,10,1,1],'#bfe6ff',WO);}
   wRR(c,-16,-46,32,46,[14,14,0,0],'#5a3a2a',WO);wRR(c,44,-150,16,40,1,'#8f4a36',WO);const s=(f%8)/8;wEl(c,52+s*10,-158-s*22,6+s*8,5+s*6,`rgba(240,240,240,${.8-s*.7})`);
   if(o.mark)wPlate(c,o.mark,-100,13);},
 kokkai(c,o){const w=150;wShadow(c,w+6,13);wRR(c,-w,-84,w*2,84,3,'#e4dfd2',WO);wRR(c,-w,-12,w*2,12,0,'#c2b9a4',WO,1.5);for(let x=-w+16;x<w;x+=22)if(Math.abs(x)>36)wRR(c,x-6,-70,12,34,[5,5,1,1],'#8fa8c0',WO,1.5);
   wRR(c,-44,-128,88,128,2,'#eee9dc',WO);wPoly(c,[-50,-126,-30,-150,-20,-150,-12,-174,12,-174,20,-150,30,-150,50,-126],'#d6d0c0',WO);wPoly(c,[-12,-174,0,-190,12,-174],'#c2b9a4',WO);
   for(const x of[-28,-10,10,28])wRR(c,x-4,-108,8,62,2,'#fffdf4',WO,1.4);wRR(c,-18,-40,36,40,[4,4,0,0],'#5a4a3a',WO);wLine(c,[0,-40,0,0],WO,1.6);if(o.mark)wPlate(c,o.mark,-56,13);},
 train(c,o,f){wShadow(c,92,8);wRR(c,-88,-52,116,44,6,'#2b3350',WO);wRR(c,28,-70,56,62,5,'#d8402c',WO);wRR(c,38,-60,34,22,3,'#bfe6ff',WO);wRR(c,-70,-78,16,28,2,'#2b3350',WO);wRR(c,-74,-84,24,8,2,'#3a4160',WO);
   wRR(c,-96,-30,10,22,2,'#8f8ca0',WO);for(const x of[-62,-22,18,60]){wEl(c,x,-8,13,13,'#4a4250',WO);wEl(c,x,-8,5,5,'#d8402c',WO,1.5);const a=f*.9;wLine(c,[x,-8,x+Math.cos(a)*9,-8+Math.sin(a)*9],'#c9ced8',2);}
   const s=(f%6)/6;for(let i=0;i<3;i++){const q=(s+i/3)%1;wEl(c,-62-q*26,-92-q*36,7+q*12,6+q*9,`rgba(245,245,245,${.85-q*.8})`);}wRR(c,-88,-56,116,6,2,'#ffd95a',WO,1.4);},
};
// たてものの 大きさ（タイル数）と 入口の 位置。footprint は 下のはしが y、まん中が x
const W_SIZE={cave:[3,2],pagoda:[1,1],biru:[3,2],tower:[1,1],fountain:[1,1],flagpole:[1,1],chest:[1,1],house:[3,2],dojo:[4,2],gym:[5,2],shop:[3,2],station:[6,2],castle:[4,2],renga:[4,2],kokkai:[7,2],gate:[3,1],torii:[3,0],kofun:[3,1],takayuka:[2,1],tateana:[2,1],tree:[1,1],pine:[1,1],ume:[1,1],bamboo:[1,1],rock:[1,1],sign:[1,1],lantern:[1,1],fenceH:[1,1],well:[1,1],haniwa:[1,1],train:[4,1]};
// ---------- 人（ちびキャラ）。原点＝足もと。dir：0下 1左 2右 3上、fr：0〜3（1・3が 足を出した 絵） ----------
function wChar(c,L,dir,fr,moving){
  const st=moving?(fr===1?1:fr===3?-1:0):0,bob=moving?((fr%2)?-1.5:0):(typeof W!=='undefined'&&W.t?Math.sin(W.t*2.4+(L.ph||0))*.55:0),skin=L.skin||'#ffe0c2',side=dir===1||dir===2,sx=dir===1?-1:1;
  wShadow(c,12,4.5);c.save();if(dir===1)c.scale(-1,1);
  const legc=L.leg||'#4a5a8a',shoe=L.shoe||'#6b4a32';
  if(L.robe){wPoly(c,[-10,-20+bob,10,-20+bob,12,-1,-12,-1],L.robe,WO);wRR(c,-10,-15+bob,20,4.5,1,L.obi||'#d8402c',WO,1.3);wEl(c,-5+st*2,-.5,4,2.4,shoe,WO,1.3);wEl(c,5-st*2,-.5,4,2.4,shoe,WO,1.3);}
  else{if(side){wRR(c,-3+st*4,-10,6.5,9,2,legc,WO,1.6);wRR(c,-3-st*4,-10,6.5,9,2,legc,WO,1.6);wEl(c,1+st*5,-.6,5,2.6,shoe,WO,1.3);wEl(c,1-st*5,-.6,5,2.6,shoe,WO,1.3);}
    else{wRR(c,-8,-10+(st>0?-2:0),7,9+(st>0?0:0),2,legc,WO,1.6);wRR(c,1,-10+(st<0?-2:0),7,9,2,legc,WO,1.6);wEl(c,-4.5,-.6+(st>0?-2.5:0),4.6,2.6,shoe,WO,1.3);wEl(c,4.5,-.6+(st<0?-2.5:0),4.6,2.6,shoe,WO,1.3);}
    if(L.skirt)wPoly(c,[-9,-14+bob,9,-14+bob,11.5,-6+bob,-11.5,-6+bob],L.skirt,WO,1.6);}
  // からだ・うで
  const by=-23+bob;if(!L.robe){wRR(c,side?-7:-9,by,side?14:18,14,5,L.shirt||'#5ac0b0',WO);if(L.bag&&dir!==0)wRR(c,side?-11:-7,by+1,side?7:14,11,3,L.bag,WO,1.6);}
  const arm=(x,sw)=>wRR(c,x-2.6,by+2+sw,5.2,10,2.6,L.robe||L.shirt||'#5ac0b0',WO,1.5),hand=(x,sw)=>wEl(c,x,by+12.5+sw,2.6,2.6,skin,WO,1.2);
  if(side){arm(0,st*2.5);hand(0,st*2.5);}else{arm(-11,st*2);hand(-11,st*2);arm(11,-st*2);hand(11,-st*2);}
  // あたま
  const hy=-35+bob,hair=L.hair||'#6b4226',hs=L.hs||'short';
  if(hs==='pony'){if(dir===0)wEl(c,13,hy+4,5,8,hair,WO);else if(dir===3)wEl(c,0,hy+9,5.5,9,hair,WO);else wEl(c,-13,hy+3,6,8,hair,WO);}
  if(hs==='twin'){if(side)wEl(c,-12,hy+6,6,9,hair,WO);else{wEl(c,-14.5,hy+6,5.5,9,hair,WO);wEl(c,14.5,hy+6,5.5,9,hair,WO);}}
  if(hs==='long'&&dir!==3)wRR(c,-13,hy-4,26,22,8,hair,WO);
  wEl(c,0,hy,13,12.5,skin,WO);
  if(dir===3){wEl(c,0,hy-1,13,12.5,hair,WO);if(hs==='long')wRR(c,-13,hy-4,26,24,8,hair,WO);if(hs==='bun')wEl(c,0,hy-14,6,5.5,hair,WO);if(hs==='bald'){wEl(c,0,hy,13,12.5,skin,WO);wPoly(c,[-13,hy+2,-12,hy+9,12,hy+9,13,hy+2,9,hy+5,-9,hy+5],'#dcdce4',WO,1.4);}}
  else{ // 前がみ
    c.save();c.beginPath();c.ellipse(0,hy,13,12.5,0,0,7);c.clip();c.fillStyle=hair;
    if(hs==='bald'){c.fillStyle='#dcdce4';c.fillRect(-14,hy-2,5,10);if(!side)c.fillRect(9,hy-2,5,10);}
    else if(side){c.beginPath();c.moveTo(-14,hy+12);c.lineTo(-14,hy-14);c.lineTo(14,hy-14);c.lineTo(13,hy-5);c.quadraticCurveTo(4,hy-9,1,hy-3);c.lineTo(-2,hy+12);c.fill();}
    else{c.beginPath();c.moveTo(-14,hy+1);c.lineTo(-14,hy-14);c.lineTo(14,hy-14);c.lineTo(14,hy+1);c.quadraticCurveTo(10,hy-6,4,hy-6.5);c.quadraticCurveTo(0,hy-3.5,-4,hy-6.5);c.quadraticCurveTo(-10,hy-6,-14,hy+1);c.fill();}
    c.restore();wEl(c,0,hy,13,12.5,null,WO);
    if(hs==='bun')wEl(c,0,hy-14,6,5.5,hair,WO);if(hs==='spiky')wPoly(c,[-10,hy-9,-7,hy-18,-3,hy-11,1,hy-19,5,hy-11,9,hy-17,11,hy-8],hair,WO,1.6);
    // かお：まるくて 光の入った目、ほっぺ、にっこり
    const eye=(x)=>{wEl(c,x,hy+2.2,2.5,3,'#3a2a22');wEl(c,x-.8,hy+1,1,1.1,'#fff');wEl(c,x+.9,hy+3.4,.5,.5,'#fff');};
    if(side){eye(7);wEl(c,5,hy+7,2.6,1.7,'rgba(255,120,130,.55)');wLine(c,[9.5,hy+7,11.5,hy+6.6],'#8a4a3a',1.2);}
    else{eye(-5.2);eye(5.2);wEl(c,-8.6,hy+6.6,2.7,1.8,'rgba(255,120,130,.55)');wEl(c,8.6,hy+6.6,2.7,1.8,'rgba(255,120,130,.55)');c.beginPath();c.arc(0,hy+6,2.6,.25,2.9);c.strokeStyle='#8a4a3a';c.lineWidth=1.3;c.lineCap='round';c.stroke();
      if(L.beard){wPoly(c,[-6,hy+8,0,hy+16,6,hy+8,0,hy+10],'#f4f4f8',WO,1.2);}if(L.glass){wEl(c,-5.2,hy+2.2,4.2,4.2,null,WO,1.3);wEl(c,5.2,hy+2.2,4.2,4.2,null,WO,1.3);wLine(c,[-1,hy+2,1,hy+2],WO,1.3);}}}
  // ぼうし
  if(L.hat==='straw'){wEl(c,0,hy-6.5,19,6,L.hatc||'#ffd86a',WO);wRR(c,-10,hy-17,20,11,[8,8,2,2],L.hatc||'#ffd86a',WO);wRR(c,-10,hy-10,20,3.4,0,L.band||'#ff7a8a');}
  else if(L.hat==='cap'){wRR(c,-12,hy-16,24,11,[10,10,2,2],L.hatc||'#3a78d8',WO);if(dir===0)wEl(c,0,hy-6,11,3.4,L.hatc||'#3a78d8',WO);else if(side)wRR(c,4,hy-8,14,4,2,L.hatc||'#3a78d8',WO);}
  else if(L.hat==='eboshi'){wPoly(c,[-8,hy-9,-6,hy-25,3,hy-28,8,hy-9],'#2b2533',WO);}
  else if(L.hat==='kanmuri'){wRR(c,-8,hy-18,16,9,3,'#2b2533',WO);wRR(c,-2,hy-27,4,10,1,'#2b2533',WO,1.4);}
  else if(L.hat==='band'){if(dir!==3){wRR(c,-12.5,hy-9.5,25,3.6,1.5,'#ffd95a',WO,1.2);if(!side)wEl(c,0,hy-8,2.4,2.4,'#ff7a8a',WO,1);}else wRR(c,-12.5,hy-9.5,25,3.6,1.5,'#ffd95a',WO,1.2);}
  else if(L.hat==='hachi'){wRR(c,-13,hy-8,26,4,1,'#fffdf4',WO,1.3);}
  else if(L.hat==='ekiin'){wRR(c,-12,hy-17,24,10,[6,6,1,1],'#2b3350',WO);wRR(c,-13,hy-8.5,26,3.4,1,'#ffd95a',WO,1.2);if(dir===0)wEl(c,0,hy-5.5,10,2.8,'#1c2238',WO,1.3);}
  c.restore();}
// 人の 見た目
const W_LOOK={
 hero:{hs:'twin',hair:'#6b4226',hat:'band',shirt:'#f08a2a',leg:'#2f6a5a',shoe:'#fffdf4',bag:'#ffd95a'},
 mama:{hs:'bun',hair:'#5a3a22',shirt:'#ff9aa8',skirt:'#8a6ab8',leg:'#ffe0c2',shoe:'#8a5a3a'},
 jiji:{hs:'bald',robe:'#6a8a6a',obi:'#3a4a3a',beard:1},
 boy:{hs:'spiky',hair:'#2b2533',shirt:'#3a78d8',leg:'#6b5a3a',shoe:'#fff'},
 girl:{hs:'long',hair:'#3a2a3a',shirt:'#ffd86a',skirt:'#d8402c',leg:'#ffe0c2',shoe:'#6b4a32'},
 kid:{hs:'short',hair:'#6b4226',hat:'cap',hatc:'#d8402c',shirt:'#fffdf4',leg:'#3a78d8',shoe:'#3a2a22'},
 obasan:{hs:'bun',hair:'#8a8a96',robe:'#b06a8a',obi:'#ffd86a'},
 sensei:{hs:'short',hair:'#2b2533',robe:'#2f4a7a',obi:'#fffdf4',glass:1},
 ekiin:{hs:'short',hair:'#2b2533',hat:'ekiin',shirt:'#2b3350',leg:'#2b3350',shoe:'#1c1c22'},
 yayoi:{hs:'bun',hair:'#2b2533',robe:'#f3e9d0',obi:'#b98a4a'},
 kizoku:{hs:'short',hair:'#2b2533',hat:'kanmuri',robe:'#8a5ac0',obi:'#ffd86a'},
 bushi:{hs:'short',hair:'#2b2533',hat:'eboshi',robe:'#3a6a5a',obi:'#2b2533'},
 chonin:{hs:'bun',hair:'#2b2533',robe:'#4a78a8',obi:'#fffdf4'},
 shinshi:{hs:'short',hair:'#3a2a22',hat:'cap',hatc:'#2b2533',shirt:'#3a3a48',leg:'#3a3a48',shoe:'#1c1c22',glass:1},
 giin:{hs:'short',hair:'#5a5a66',shirt:'#2b3350',leg:'#2b3350',shoe:'#1c1c22',glass:1},
 ryoshi:{hs:'short',hair:'#2b2533',hat:'hachi',shirt:'#fffdf4',leg:'#3a5a8a',shoe:'#3a2a22'},
 dan:{hs:'short',hair:'#5a4a7a',hat:'cap',hatc:'#4a3d78',shirt:'#3a3350',leg:'#2b2540',shoe:'#1c1c22',glass:1},
 kanbu:{hs:'long',hair:'#7a6ab8',robe:'#4a3d78',obi:'#ffd95a'},
 boss:{hs:'short',hair:'#dcdce4',hat:'kanmuri',robe:'#2a2148',obi:'#c9a0ff',beard:1},
 hakase:{hs:'bald',shirt:'#fffdf4',leg:'#6b5a3a',shoe:'#3a2a22',glass:1,beard:1},
};
