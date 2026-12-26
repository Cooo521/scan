// ================= ジムリーダー・チャンピオン・主人公（ぜんぶ オリジナル） =================
const person=o=>{const sk=o.skin||'#ffd9b0',h=o.hair||'#3a2a1c',lg=o.leg||'#3a3a4a';
 return shadow+(o.back||'')
 +`<rect x="45" y="93" width="12" height="17" rx="4" fill="${lg}" ${SK}/><rect x="63" y="93" width="12" height="17" rx="4" fill="${lg}" ${SK}/>`
 +`<path d="M40 66 Q60 58 80 66 L86 98 H34Z" fill="${o.top}" ${SK}/>`+(o.body||'')
 +limb('M42 70 Q30 78 32 90',o.sleeve||o.top,7)+limb('M78 70 Q90 78 88 90',o.sleeve||o.top,7)
 +`<circle cx="32" cy="91" r="5" fill="${sk}" ${SK}/><circle cx="88" cy="91" r="5" fill="${sk}" ${SK}/>`
 +(o.hairBack||'')+`<circle cx="60" cy="42" r="24" fill="${sk}" ${SK}/>`
 +(o.hairFront===undefined?`<path d="M36 43 Q32 16 60 16 Q88 16 84 43 Q79 29 60 28 Q41 29 36 43Z" fill="${h}" ${SK}/>`:o.hairFront)
 +eye(51,46,5.2,o.eye||'#4a2e14')+eye(69,46,5.2,o.eye||'#4a2e14')+cheek(43,54,4)+cheek(77,54,4)+(o.mouth||smile(60,56,5,3.5))
 +(o.hat||'')+(o.prop||'');};
Object.assign(ART,{
// 主人公
trainer:()=>person({top:'#f08a2a',sleeve:'#fffdf4',leg:'#2f6a5a',hair:'#5a3a22',
 hairBack:`<path d="M36 36 Q16 40 20 62 Q28 56 40 52Z M84 36 Q104 40 100 62 Q92 56 80 52Z" fill="#5a3a22" ${SK}/>`,
 body:`<path d="M52 62 L60 74 L68 62" fill="#fffdf4" stroke="${OL}" stroke-width="2"/><path d="M36 70 L54 96" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/><rect x="62" y="80" width="12" height="10" rx="2" fill="#ffd95a" ${SK}/>`,
 hat:`<path d="M36 30 Q60 20 84 30 L84 36 Q60 26 36 36Z" fill="#ffd95a" ${SK}/>`+star(60,24,5)}),
// 1 北の大地ジム
ld_yukino:()=>person({top:'#7ec8f0',sleeve:'#7ec8f0',leg:'#5a6a8a',hair:'#6a4a3a',
 hairBack:`<path d="M37 44 Q28 70 40 76 L46 52Z M83 44 Q92 70 80 76 L74 52Z" fill="#6a4a3a" ${SK}/>`,
 body:`<path d="M38 64 Q60 76 82 64 L82 72 Q60 84 38 72Z" fill="#fff" ${SK}/><path d="M72 72 L76 96" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M72 72 L76 96" stroke="#e8452c" stroke-width="2" stroke-dasharray="3 4"/>`,
 hat:`<path d="M34 36 Q34 10 60 10 Q86 10 86 36Z" fill="#fff" ${SK}/><path d="M32 30 H88 V40 H32Z" fill="#e8f4ff" ${SK}/><circle cx="60" cy="8" r="6" fill="#fff" ${SK}/><circle cx="32" cy="46" r="8" fill="#fff" ${SK}/><circle cx="88" cy="46" r="8" fill="#fff" ${SK}/>`,
 prop:star(100,22,6)+star(18,30,4)}),
// 2 西の海道ジム
ld_nagisa:()=>person({skin:'#e8b078',top:'#ffd95a',sleeve:'#e8b078',leg:'#2f8fe0',hair:'#2a1c14',
 body:`<path d="M46 76 q6 -6 12 0 t12 0" fill="none" stroke="#e8452c" stroke-width="3"/><path d="M48 88 q5 -5 10 0 t10 0" fill="none" stroke="#2f8fe0" stroke-width="3"/>`,
 hat:`<ellipse cx="60" cy="26" rx="38" ry="9" fill="#f0d890" ${SK}/><path d="M40 26 Q42 6 60 6 Q78 6 80 26Z" fill="#f6e2a0" ${SK}/><path d="M40 23 Q60 29 80 23" fill="none" stroke="#e8452c" stroke-width="4"/>`,
 prop:`<path d="M98 60 V104" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/><path d="M98 60 q10 4 4 14" fill="none" stroke="${OL}" stroke-width="1.6"/>`,mouth:`<path d="M53 54 q7 8 14 0Z" fill="#fff" ${SK}/>`}),
// 3 飛鳥ジム
ld_asuka:()=>person({top:'#a05ac0',sleeve:'#c890e0',leg:'#e8452c',hair:'#1c1420',
 hairBack:`<path d="M38 40 Q30 76 44 84 L48 50Z M82 40 Q90 76 76 84 L72 50Z" fill="#1c1420" ${SK}/>`,
 body:`<path d="M50 62 L60 76 L70 62" fill="#fff" stroke="${OL}" stroke-width="2"/><path d="M36 84 H84" stroke="#f6c945" stroke-width="5"/>`,
 hat:`<path d="M44 20 Q44 2 60 2 Q76 2 76 20Z" fill="#5a2a8a" ${SK}/><path d="M40 18 H80 V26 H40Z" fill="#f6c945" ${SK}/><circle cx="60" cy="12" r="4" fill="#f6c945" ${SK}/>`,
 prop:`<path d="M88 92 L92 60 Q96 56 100 60 L96 92Z" fill="#f3e2b0" ${SK}/>`}),
// 4 鎌倉ジム
ld_goro:()=>person({top:'#8a1c1c',sleeve:'#3a3a4a',leg:'#3a3a4a',hair:'#1c1410',
 body:`<path d="M40 70 H80M38 80 H82M36 90 H84" stroke="#f6c945" stroke-width="3"/><path d="M60 62 V98" stroke="#14141e" stroke-width="2"/>`,
 hat:`<path d="M32 36 Q32 10 60 10 Q88 10 88 36Z" fill="#2a2a34" ${SK}/><path d="M28 34 H92 L98 44 H22Z" fill="#8a1c1c" ${SK}/><path d="M60 14 L46 -2 Q54 8 56 16Z M60 14 L74 -2 Q66 8 64 16Z" fill="#f6c945" ${SK}/><circle cx="60" cy="18" r="5" fill="#f6c945" ${SK}/>`,
 prop:`<path d="M100 104 Q88 70 100 34" fill="none" stroke="#6b4426" stroke-width="4" stroke-linecap="round"/><path d="M100 104 L100 34" stroke="#ddd" stroke-width="1.2"/>`,mouth:`<path d="M54 57 h12" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`+brow(44,36,56,40)+brow(76,36,64,40)}),
// 5 戦国ジム
ld_nobu:()=>person({top:'#14141e',sleeve:'#e8452c',leg:'#5a4a3a',hair:'#1c1410',
 back:`<path d="M28 60 Q60 50 92 60 L98 104 H22Z" fill="#e8452c" ${SK}/>`,
 body:`<path d="M48 62 L60 80 L72 62" fill="#f6c945" stroke="${OL}" stroke-width="2"/><circle cx="60" cy="88" r="5" fill="#f6c945" ${SK}/>`,
 hairFront:`<path d="M36 43 Q32 16 60 16 Q88 16 84 43 Q79 30 60 34 Q41 30 36 43Z" fill="#1c1410" ${SK}/><path d="M56 16 Q60 0 66 6 Q62 10 64 16Z" fill="#1c1410" ${SK}/>`,
 prop:`<path d="M96 100 L100 40" stroke="#6b4426" stroke-width="4" stroke-linecap="round"/><path d="M88 22 Q100 10 112 22 Q112 40 100 42 Q88 40 88 22Z" fill="#f6c945" ${SK}/><path d="M100 18 V38M92 28 H108" stroke="#e8452c" stroke-width="2.4"/>`,mouth:smile(60,56,6,4)+brow(44,37,56,40)+brow(76,37,64,40)}),
// 6 江戸ジム
ld_hachi:()=>person({top:'#2f6fd8',sleeve:'#2f6fd8',leg:'#e8dcc0',hair:'#1c1410',
 body:`<path d="M48 62 L60 78 L72 62" fill="#fff" stroke="${OL}" stroke-width="2"/><circle cx="48" cy="86" r="6" fill="#fff" ${SK}/><path d="M45 86 h6M48 83 v6" stroke="#e8452c" stroke-width="1.6"/><path d="M36 92 H84" stroke="#14141e" stroke-width="4"/>`,
 hairFront:`<path d="M37 40 Q36 22 46 20 L44 32Z M83 40 Q84 22 74 20 L76 32Z" fill="#1c1410" ${SK}/><path d="M54 18 Q60 2 66 18 L64 24 H56Z" fill="#1c1410" ${SK}/>`,
 hat:`<path d="M36 34 Q60 24 84 34 Q60 30 36 34Z" fill="#fff" stroke="${OL}" stroke-width="2"/><path d="M38 32 Q60 24 82 32" fill="none" stroke="#e8452c" stroke-width="4"/>`,
 prop:`<path d="M90 60 Q110 54 108 76 Q100 70 90 78Z" fill="#fff" ${SK}/><path d="M94 64 q6 0 10 6" fill="none" stroke="#e8452c" stroke-width="2"/>`,mouth:`<path d="M53 54 q7 8 14 0Z" fill="#fff" ${SK}/>`}),
// 7 文明開化ジム
ld_kiteki:()=>person({top:'#2a3a5a',sleeve:'#2a3a5a',leg:'#2a3a5a',hair:'#4a3020',
 body:`<circle cx="60" cy="72" r="2.6" fill="#f6c945"/><circle cx="60" cy="82" r="2.6" fill="#f6c945"/><circle cx="60" cy="92" r="2.6" fill="#f6c945"/><path d="M42 66 L56 70M78 66 L64 70" stroke="#f6c945" stroke-width="2.4"/>`,
 hat:`<path d="M36 30 Q38 10 60 10 Q82 10 84 30Z" fill="#2a3a5a" ${SK}/><path d="M34 28 H86 V36 H34Z" fill="#14141e" ${SK}/><path d="M36 36 Q60 44 84 36 L80 40 Q60 48 40 40Z" fill="#14141e" ${SK}/><circle cx="60" cy="21" r="5" fill="#f6c945" ${SK}/>`,
 prop:`<path d="M92 86 L104 70" stroke="#8a8a94" stroke-width="5" stroke-linecap="round"/><ellipse cx="14" cy="24" rx="9" ry="6" fill="#fff" opacity=".9"/><ellipse cx="24" cy="14" rx="7" ry="5" fill="#fff" opacity=".8"/>`,mouth:smile(60,56,5,3)+`<path d="M52 59 Q60 63 68 59" fill="none" stroke="#4a3020" stroke-width="3" stroke-linecap="round"/>`}),
// 8 現代ジム
ld_mirai:()=>person({top:'#3fd0c0',sleeve:'#3fd0c0',leg:'#3a3a4a',hair:'#e88ab0',
 hairBack:`<path d="M80 30 Q104 36 98 64 Q92 50 82 48Z" fill="#e88ab0" ${SK}/>`,
 body:`<path d="M48 62 Q60 74 72 62" fill="none" stroke="#fff" stroke-width="4"/><rect x="50" y="78" width="20" height="14" rx="3" fill="#fff" ${SK}/><path d="M54 85 h12" stroke="#3fd0c0" stroke-width="2.4"/>`,
 hat:`<path d="M34 42 Q32 10 60 10 Q88 10 86 42" fill="none" stroke="#3a3a4a" stroke-width="5" stroke-linecap="round"/><rect x="27" y="36" width="12" height="18" rx="5" fill="#ffd95a" ${SK}/><rect x="81" y="36" width="12" height="18" rx="5" fill="#ffd95a" ${SK}/>`,
 prop:`<rect x="92" y="72" width="14" height="22" rx="3" fill="#2a2a34" ${SK}/><rect x="94.5" y="75" width="9" height="14" fill="#9ae6ff"/>`,eye:'#2f8fe0'}),
// 9 国会ジム
ld_gicho:()=>person({top:'#3a3a4a',sleeve:'#3a3a4a',leg:'#3a3a4a',hair:'#b8b8c0',
 body:`<path d="M48 62 L60 78 L72 62" fill="#fff" stroke="${OL}" stroke-width="2"/><path d="M57 70 h6 l2 20 l-5 6 l-5 -6Z" fill="#2f6fd8" ${SK}/><circle cx="74" cy="76" r="4" fill="#f6c945" ${SK}/>`,
 hairFront:`<path d="M36 43 Q32 16 60 16 Q88 16 84 43 Q82 30 70 26 Q50 24 40 30 Q37 36 36 43Z" fill="#b8b8c0" ${SK}/>`,
 hat:`<circle cx="51" cy="46" r="8" fill="none" stroke="${OL}" stroke-width="2"/><circle cx="69" cy="46" r="8" fill="none" stroke="${OL}" stroke-width="2"/><path d="M59 46 h2" stroke="${OL}" stroke-width="2"/>`,
 prop:`<path d="M94 86 L102 62" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/><rect x="94" y="50" width="18" height="12" rx="3" fill="#8a5a2a" ${SK} transform="rotate(18 103 56)"/>`,mouth:`<path d="M50 57 Q60 52 70 57" fill="#b8b8c0" stroke="${OL}" stroke-width="2"/>`}),
// 10 世界ジム
ld_peace:()=>person({skin:'#c88a5a',top:'#f4f4f4',sleeve:'#f4f4f4',leg:'#2f6fd8',hair:'#1c1410',
 hairBack:`<path d="M36 40 Q24 58 36 72 Q30 86 42 90 L48 52Z M84 40 Q96 58 84 72 Q90 86 78 90 L72 52Z" fill="#1c1410" ${SK}/>`,
 body:`<circle cx="60" cy="80" r="11" fill="#5ab0f0" ${SK}/><path d="M53 76 q4 -4 7 0 q3 4 7 -1M54 85 q6 3 12 -1" fill="none" stroke="#3fae5a" stroke-width="3" stroke-linecap="round"/>`,
 hat:`<path d="M32 30 Q40 8 66 10 Q92 14 86 32 Q60 22 32 30Z" fill="#5ab0f0" ${SK}/><circle cx="62" cy="9" r="3.5" fill="#5ab0f0" ${SK}/>`,
 prop:`<path d="M96 60 q-10 -6 -4 -14 q6 -4 8 4 q8 -6 12 2 q2 8 -10 10Z" fill="#fff" ${SK}/><circle cx="94" cy="50" r="1.4" fill="#111"/><path d="M90 53 l-5 1" stroke="#f0a020" stroke-width="2.4" stroke-linecap="round"/>`}),
// チャンピオン
ld_champ:()=>person({top:'#f4f4f4',sleeve:'#f4f4f4',leg:'#14141e',hair:'#f6c945',
 back:`<path d="M26 62 Q60 50 94 62 L104 108 Q60 96 16 108Z" fill="#b01c2a" ${SK}/><path d="M26 62 Q60 50 94 62 L96 70 Q60 58 24 70Z" fill="#f6c945" ${SK}/>`,
 hairBack:`<path d="M36 40 Q28 64 38 76 L46 52Z M84 40 Q92 64 82 76 L74 52Z" fill="#f6c945" ${SK}/>`,
 body:`<path d="M48 62 L60 76 L72 62" fill="#f6c945" stroke="${OL}" stroke-width="2"/><path d="M36 86 H84" stroke="#f6c945" stroke-width="5"/>`+star(60,86,6),
 hat:crownS(60,20,40),prop:star(102,30,7)+star(16,26,5)+star(100,96,4),eye:'#b01c2a',mouth:smile(60,56,6,4)+brow(44,37,56,39)+brow(76,37,64,39)}),
});

// ================= ジムの地図（日本列島を もとにした え） =================
const MAPN={hok:[236,52],hako:[214,88],aomori:[232,110],tohoku:[238,140],fuku:[240,172],kanto:[232,202],edo:[254,208],kokkai:[212,194],kama:[232,236],fuji:[196,222],league:[196,246],aichi:[150,230],kinki:[122,252],asuka:[124,278],hiro:[66,264],shimo:[44,282],kita9:[42,302],kago:[44,356]};
const MAPE=[['hok','hako'],['hako','aomori'],['aomori','tohoku'],['tohoku','fuku'],['fuku','kanto'],['kanto','edo'],['kanto','kokkai'],['kanto','kama'],['kanto','fuji'],['fuji','league'],['fuji','aichi'],['aichi','kinki'],['kinki','asuka'],['kinki','hiro'],['hiro','shimo'],['shimo','kita9'],['kita9','kago']];
function mapRoute(a,b){const prev={[a]:null},q=[a];while(q.length){const n=q.shift();if(n===b)break;for(const [x,y] of MAPE){const m=x===n?y:y===n?x:null;if(m&&!(m in prev)){prev[m]=n;q.push(m);}}}
  const out=[];for(let n=b;n;n=prev[n])out.unshift(n);return out[0]===a?out:[b];}
const blobPath=pts=>{const n=pts.length,P=i=>pts[(i+n)%n];let d=`M${P(0)[0]} ${P(0)[1]}`;
  for(let i=0;i<n;i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0]} ${p2[1]}`;}return d+'Z';};
const MAPLAND=[
 [[196,42],[208,22],[232,24],[250,12],[268,28],[288,36],[280,54],[266,62],[260,82],[242,90],[228,78],[216,86],[206,98],[194,92],[198,74],[190,58]],
 [[224,102],[248,106],[258,140],[256,170],[272,196],[266,224],[246,234],[232,248],[214,238],[198,254],[176,248],[160,246],[150,238],[142,264],[130,294],[112,288],[104,264],[86,270],[64,278],[46,288],[36,280],[44,266],[70,251],[98,246],[120,234],[138,216],[146,196],[154,212],[170,206],[192,190],[206,160],[214,130],[216,108]],
 [[90,296],[110,289],[130,299],[122,315],[102,311],[90,316]],
 [[28,292],[46,287],[62,300],[58,324],[62,350],[50,374],[32,368],[26,342],[17,318],[20,300]],
 [[172,172],[180,168],[183,176],[176,181]],[[108,278],[114,276],[114,284]],[[14,388],[22,384],[26,392],[18,396]]];
const MAPMT=[[254,42,9],[218,46,8],[222,124,8],[226,160,8],[174,204,9],[162,212,8],[186,200,8],[148,208,6],[92,256,7],[78,262,6],[108,252,6],[38,326,8],[50,338,6],[106,302,6],[132,272,6]];
const MAPTR=[[268,40],[210,60],[244,96],[246,124],[220,144],[246,186],[262,214],[222,222],[204,208],[172,232],[140,236],[134,250],[110,262],[118,292],[56,270],[50,310],[34,350],[52,360],[100,298],[214,34],[274,50]];
const GYMLBL={hok:[0,16,'middle'],kago:[14,3,'start'],asuka:[14,3,'start'],kama:[0,16,'middle'],aichi:[0,16,'middle'],edo:[2,16,'middle'],kita9:[14,3,'start'],tohoku:[0,16,'middle'],kokkai:[0,-17,'middle'],hiro:[0,-17,'middle'],league:[0,17,'middle']};
const mapTxt=(x,y,t,an='middle',sz=8.5,col='#33231a')=>`<text x="${x}" y="${y}" font-size="${sz}" font-weight="700" text-anchor="${an}" fill="${col}" stroke="#fffdf4" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
function gymIcon(x,y,col,state){const O=`stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"`;
  return `<g transform="translate(${x} ${y})" class="gy ${state}"><ellipse cy="7" rx="12" ry="3" fill="#000" opacity=".22"/>`
   +(state==='done'?`<path d="M9 -8 V-24" stroke="${OL}" stroke-width="1.6"/><path d="M9 -24 L20 -20 L9 -16Z" fill="${col}" ${O}/>`:'')
   +`<rect x="-9" y="-6" width="18" height="13" rx="2" fill="#fffdf4" ${O}/><path d="M-12 -5 Q0 -22 12 -5Z" fill="${col}" ${O}/><path d="M-3 7 V0 Q0 -3 3 0 V7Z" fill="#7a4a22" ${O}/>`
   +`<circle cy="-11" r="3.4" fill="#ffd95a" ${O}/>`+(state==='lock'?`<rect x="-5" y="-4" width="10" height="8" rx="1.5" fill="#8a8478" ${O}/><path d="M-3 -4 V-7 Q0 -11 3 -7 V-4" fill="none" stroke="${OL}" stroke-width="1.6"/>`:'')+`</g>`;}
// o={gyms:[{at,col,state,label,dots,wait,click}],league:{open,won},dest}
function gymMapSvg(o){const K=`stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"`,N=MAPN;
  let s=`<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="msea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4f6"/><stop offset="1" stop-color="#4fa6e0"/></linearGradient><linearGradient id="mland" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6e08a"/><stop offset="1" stop-color="#7cc46a"/></linearGradient></defs><rect width="300" height="400" fill="url(#msea)"/>`;
  for(let i=0;i<26;i++){const x=(i*73)%290+4,y=(i*127)%392+4;s+=`<path d="M${x} ${y} q4 -3 8 0 t8 0" fill="none" stroke="#fff" stroke-width="1.3" opacity=".5" stroke-linecap="round"/>`;}
  MAPLAND.forEach(l=>{const d=blobPath(l);s+=`<path d="${d}" fill="none" stroke="#f6e7b0" stroke-width="9" stroke-linejoin="round" opacity=".9"/>`;});
  MAPLAND.forEach(l=>{s+=`<path d="${blobPath(l)}" fill="url(#mland)" ${K}/>`;});
  MAPTR.forEach(([x,y])=>{s+=`<circle cx="${x}" cy="${y}" r="4.2" fill="#3f9450" stroke="${OL}" stroke-width="1.1"/><circle cx="${x+5}" cy="${y+2}" r="3.4" fill="#4fae5e" stroke="${OL}" stroke-width="1.1"/>`;});
  MAPMT.forEach(([x,y,h])=>{s+=`<path d="M${x-h} ${y+h*.7} L${x} ${y-h} L${x+h} ${y+h*.7}Z" fill="#9a8a6a" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${x-h*.38} ${y-h*.36} L${x} ${y-h} L${x+h*.38} ${y-h*.36} L${x+h*.12} ${y-h*.18} L${x-h*.1} ${y-h*.3}Z" fill="#fff"/>`;});
  // 街道
  const rd=MAPE.map(([a,b])=>`M${N[a][0]} ${N[a][1]}L${N[b][0]} ${N[b][1]}`).join('');
  s+=`<path d="${rd}" fill="none" stroke="${OL}" stroke-width="6.4" stroke-linecap="round"/><path d="${rd}" fill="none" stroke="#f3dca0" stroke-width="4" stroke-linecap="round"/><path d="${rd}" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="3 4" opacity=".9"/>`;
  ['hako','aomori','fuku','kanto','fuji','kinki','shimo'].forEach(n=>{s+=`<circle cx="${N[n][0]}" cy="${N[n][1]}" r="3" fill="#fffdf4" stroke="${OL}" stroke-width="1.4"/>`;});
  // 富士山と チャンピオンリーグ
  const [fx,fy]=N.league,L=o.league||{};
  s+=`<path d="M${fx-22} ${fy+6} Q${fx-8} ${fy-8} ${fx-5} ${fy-30} H${fx+5} Q${fx+8} ${fy-8} ${fx+22} ${fy+6}Z" fill="#5a7ad0" ${K}/><path d="M${fx-8.5} ${fy-15} Q${fx-6} ${fy-24} ${fx-5} ${fy-30} H${fx+5} Q${fx+6} ${fy-24} ${fx+8.5} ${fy-15} L${fx+4} ${fy-19} L${fx} ${fy-14} L${fx-4} ${fy-19}Z" fill="#fff" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`;
  s+=`<g ${L.open?`onclick="${L.click||''}"`:''} class="gy ${L.open?'':'lock'}" transform="translate(${fx} ${fy})"><rect x="-11" y="-5" width="22" height="11" rx="2" fill="#fffdf4" stroke="${OL}" stroke-width="1.6"/><path d="M-13 -5 H13 L9 -11 H-9Z" fill="#f6c945" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-3 6 V0 Q0 -3 3 0 V6Z" fill="#b01c2a" stroke="${OL}" stroke-width="1.4"/>`
   +(L.open?`<path d="M-7 -11 L-6 -18 L-3 -14 L0 -20 L3 -14 L6 -18 L7 -11Z" fill="#f6c945" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`:`<rect x="-5" y="-4" width="10" height="8" rx="1.5" fill="#8a8478" stroke="${OL}" stroke-width="1.6"/><path d="M-3 -4 V-7 Q0 -11 3 -7 V-4" fill="none" stroke="${OL}" stroke-width="1.6"/>`)+`</g>`
   +mapTxt(fx,fy+GYMLBL.league[1],L.won?'👑 でんどう入り':'リーグ','middle',8,'#b01c2a');
  if(L.open&&!L.won)s+=`<circle cx="${fx}" cy="${fy-2}" r="15" fill="none" stroke="#f6c945" stroke-width="2.2" class="mpulse"/>`;
  // ジム
  (o.gyms||[]).forEach(g=>{const [x,y]=N[g.at],lb=GYMLBL[g.at];
    if(o.dest===g.at)s+=`<circle cx="${x}" cy="${y-2}" r="15" fill="none" stroke="#e8452c" stroke-width="2.4" class="mpulse"/>`;
    s+=`<g ${g.click?`onclick="${g.click}"`:''} style="cursor:pointer"><circle cx="${x}" cy="${y-3}" r="16" fill="transparent"/>${gymIcon(x,y,g.col,g.state)}`+mapTxt(x+lb[0],y+lb[1],g.label,lb[2],8.5,g.state==='lock'?'#7a6a58':'#33231a')
     +(g.dots?mapTxt(x+lb[0],y+lb[1]+(lb[1]<0?-9:8.5),g.dots,lb[2],6,'#b01c2a'):'')+`</g>`
     +(g.wait?`<g class="mbang"><circle cx="${x+12}" cy="${y-20}" r="7" fill="#e8452c" stroke="#fff" stroke-width="1.6"/><text x="${x+12}" y="${y-16.6}" font-size="10" font-weight="700" text-anchor="middle" fill="#fff">！</text></g>`:'');});
  if(o.dest==='league')s+=`<circle cx="${fx}" cy="${fy-2}" r="17" fill="none" stroke="#e8452c" stroke-width="2.4" class="mpulse"/>`;
  // 方位と タイトル
  s+=`<g transform="translate(34 40)"><circle r="15" fill="#fffdf4" opacity=".85" stroke="${OL}" stroke-width="1.6"/><path d="M0 -12 L4 0 L0 12 L-4 0Z" fill="#e8452c" stroke="${OL}" stroke-width="1.2"/><path d="M0 0 L4 0 L0 12 L-4 0Z" fill="#fffdf4" stroke="${OL}" stroke-width="1.2"/><text y="-17" font-size="8" font-weight="700" text-anchor="middle" fill="${OL}">北</text></g>`
   +mapTxt(96,24,'日本列島 ジムマップ','middle',11,'#7a2d12');
  if(o.legend)s+=`<g transform="translate(212 300)"><rect x="-6" y="-12" width="90" height="70" rx="6" fill="#fffdf4" opacity=".9" stroke="${OL}" stroke-width="1.4"/>`+o.legend.map((l,i)=>`<circle cx="2" cy="${i*12-3}" r="4" fill="${l[1]}" stroke="${OL}" stroke-width="1.2"/><text x="10" y="${i*12}" font-size="7.5" font-weight="700" fill="${OL}">${l[0]}</text>`).join('')+`</g>`;
  return s+`</svg>`;}
const GCOL={g:'#2f9a72',h1:'#8a5ac0',h2:'#e0a52a',h3:'#d8402c',p:'#2f6fd8'};
