// ---------- 絵の部品 ----------
const OL='#33231a';
const SK=`stroke="${OL}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const rg=(id,a,b,cx=35,cy=28)=>`<radialGradient id="ID_${id}" cx="${cx}%" cy="${cy}%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const U=id=>`url(#ID_${id})`;
const eye=(x,y,r=6,c='#4a2e14')=>`<g class="bl" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.15}" fill="#fff" stroke="${OL}" stroke-width="1.6"/><ellipse cx="${x+r*.1}" cy="${y+r*.15}" rx="${r*.64}" ry="${r*.78}" fill="${c}"/><circle cx="${x+r*.1}" cy="${y+r*.2}" r="${r*.34}" fill="#111"/><circle cx="${x-r*.22}" cy="${y-r*.38}" r="${r*.3}" fill="#fff"/></g>`;
const dot=(x,y,r=3.6)=>`<g class="bl" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#1a1a1a"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.36}" fill="#fff"/></g>`;
const cheek=(x,y,r=5)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.6}" fill="#ff7f8f" opacity=".55"/>`;
const smile=(x,y,w=6,d=4)=>`<path d="M${x-w} ${y} q${w} ${d} ${w*2} 0" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`;
const shadow=`<ellipse cx="60" cy="111" rx="32" ry="5" fill="#000" opacity=".2"/>`;
const shine=(x,y,w=10,h=5,rot=-30)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fff" opacity=".45" transform="rotate(${rot} ${x} ${y})"/>`;
const brow=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/>`;
const star=(x,y,s=5)=>`<path class="tw" d="M${x} ${y-s} l${s*.3} ${s*.7} ${s*.7} ${s*.3} -${s*.7} ${s*.3} -${s*.3} ${s*.7} -${s*.3} -${s*.7} -${s*.7} -${s*.3} ${s*.7} -${s*.3}Z" fill="#fff6a8" stroke="${OL}" stroke-width="1.2"/>`;
const limb=(d,c,w=8)=>`<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w+4.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function starter(f){
  const crown=["M28 50 L33 29 L44 43 L52 23 L60 43 L68 23 L76 43 L87 29 L92 50Z","M26 50 L27 22 L41 40 L47 10 L60 38 L73 10 L79 40 L93 22 L94 50Z","M24 50 L19 20 L36 38 L40 6 L52 34 L60 0 L68 34 L80 6 L84 38 L101 20 L96 50Z"][f];
  return rg('b','#eda86c','#964a1c')+rg('f','#ffe07a','#ef6a1a',50,85)+shadow
  +(f==2?limb('M30 62 Q8 56 11 76 Q14 90 31 86','#c9722f',5)+limb('M90 62 Q112 56 109 76 Q106 90 89 86','#c9722f',5):'')
  +`<ellipse cx="46" cy="108" rx="10" ry="5" fill="#8a4a20" ${SK}/><ellipse cx="74" cy="108" rx="10" ry="5" fill="#8a4a20" ${SK}/>`
  +`<path d="${crown}" fill="${U('f')}" ${SK}/>`
  +(f?`<path d="${crown}" fill="#fff3a6" transform="translate(60 50) scale(.55) translate(-60 -50)"/>`:'')
  +`<path d="M30 49 Q22 98 46 106 L74 106 Q98 98 90 49Z" fill="${U('b')}" ${SK}/>`
  +(f==2?`<path d="M30 57 Q60 65 90 57" fill="none" stroke="#f6c945" stroke-width="5"/>`:'')
  +`<path d="M34 ${f==2?66:62} q7 -7 14 0 t14 0 t14 0 t11 0M36 96 q6 -6 12 0 t12 0 t12 0 t10 0" fill="none" stroke="#6b3516" stroke-width="2.4" stroke-linecap="round"/>`
  +(f?`<ellipse cx="27" cy="82" rx="6" ry="9" fill="#c9722f" ${SK} transform="rotate(20 27 82)"/><ellipse cx="93" cy="82" rx="6" ry="9" fill="#c9722f" ${SK} transform="rotate(-20 93 82)"/>`:'')
  +shine(40,58,8,3.5)+eye(47,79,7,'#8a2d12')+eye(73,79,7,'#8a2d12')+cheek(36,88)+cheek(84,88)
  +(f==2?brow(38,68,54,72)+brow(82,68,66,72):'')
  +(f?`<path d="M53 89 q7 9 14 0Z" fill="#7a1f12" ${SK}/>`:smile(60,89,6,5));
}
function gojuto(){
  let s=rg('r','#8894b0','#353f58',50,0)+shadow+`<path d="M60 3 v12" stroke="#f6c945" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="4" r="3.5" fill="#f6c945" ${SK}/>`
   +`<ellipse cx="48" cy="109" rx="8" ry="4" fill="#8a2d20" ${SK}/><ellipse cx="72" cy="109" rx="8" ry="4" fill="#8a2d20" ${SK}/>`;
  for(let i=0;i<5;i++){const ry=84-17*i,w=44-6*i,h=i?9:23,ww=w-13;
    s+=`<rect x="${60-ww}" y="${ry}" width="${ww*2}" height="${h}" fill="#f8efd8" ${SK}/><path d="M${60-ww+3} ${ry}v${h}M${60+ww-3} ${ry}v${h}" stroke="#d8402c" stroke-width="3.2"/>`
      +`<path d="M${60-w} ${ry-2} Q${60-w+5} ${ry-3} ${60-w+11} ${ry-8} L${60+w-11} ${ry-8} Q${60+w-5} ${ry-3} ${60+w} ${ry-2} Q60 ${ry+5} ${60-w} ${ry-2}Z" fill="${U('r')}" ${SK}/>`;}
  return s+eye(50,95,5.5,'#353f58')+eye(70,95,5.5,'#353f58')+cheek(41,101,3.5)+cheek(79,101,3.5)+smile(60,102,4,3);
}

const ART={
moyamon:()=>rg('a','#a99ad6','#4a3d78')+shadow
 +`<path d="M28 84 Q10 78 18 58 Q12 34 38 34 Q46 14 68 24 Q92 18 94 42 Q110 54 98 74 Q102 92 80 92 H44 Q28 94 28 84Z" fill="${U('a')}" ${SK}/>`
 +`<path d="M24 60 Q14 62 12 54 M100 60 Q110 62 112 52" fill="none" ${SK}/>`+shine(44,44,11,5)
 +eye(47,60,7,'#5a3a8a')+eye(75,60,7,'#5a3a8a')+brow(38,49,54,53)+brow(84,49,68,53)+cheek(36,70)+cheek(86,70)
 +`<path d="M53 78 q8 -6 16 0" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><text x="61" y="42" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" opacity=".9">？</text>`,
wasureo:()=>rg('a','#7d6bb8','#2a2148')+rg('c','#ffe680','#e0a020')+shadow
 +`<path d="M18 90 Q2 80 12 58 Q4 28 34 30 Q40 8 64 18 Q92 8 98 36 Q118 48 106 74 Q112 98 86 98 H38 Q18 100 18 90Z" fill="${U('a')}" ${SK}/>`
 +`<path d="M38 24 L42 6 L52 18 L61 2 L70 18 L80 6 L84 24Z" fill="${U('c')}" ${SK}/><circle cx="61" cy="14" r="3" fill="#d8402c" stroke="${OL}" stroke-width="1.4"/>`
 +`<path d="M14 62 Q2 66 0 54 M108 62 Q118 66 120 54" fill="none" ${SK}/>`+shine(40,42,13,6)
 +eye(45,58,8.5,'#8a2a4a')+eye(77,58,8.5,'#8a2a4a')+brow(33,44,54,50)+brow(89,44,68,50)
 +`<path d="M46 80 Q61 70 76 80 Q61 86 46 80Z" fill="#40222e" ${SK}/><text x="36" y="86" font-size="11" font-weight="900" fill="#fff" opacity=".7">？</text><text x="82" y="34" font-size="11" font-weight="900" fill="#fff" opacity=".7">？</text>`,
omoikane:()=>rg('a','#ffffff','#e9e2c8')+rg('c','#fff3a8','#f0b830')+rg('m','#e8fbff','#8fd0f0')+shadow
 +`<circle cx="60" cy="56" r="50" fill="#fff6c0" opacity=".45"/>`
 +`<path d="M22 60 Q8 44 14 24 Q26 36 34 40 M98 60 Q112 44 106 24 Q94 36 86 40" fill="${U('c')}" ${SK}/>`
 +`<path d="M26 70 Q22 34 60 30 Q98 34 94 70 Q94 104 60 104 Q26 104 26 70Z" fill="${U('a')}" ${SK}/>`
 +`<path d="M40 34 L46 14 L54 28 L60 8 L66 28 L74 14 L80 34Z" fill="${U('c')}" ${SK}/>`
 +`<circle cx="60" cy="84" r="13" fill="${U('m')}" ${SK}/><circle cx="60" cy="84" r="8" fill="#fff" opacity=".6"/>`+shine(54,79,4,2)
 +eye(46,58,7.5,'#3a6ab8')+eye(74,58,7.5,'#3a6ab8')+cheek(35,67)+cheek(85,67)
 +`<path d="M56 66 L60 71 L64 66Z" fill="#f0a030" ${SK}/><path d="M30 78 Q20 84 24 96 M90 78 Q100 84 96 96" fill="none" ${SK}/>`,
dokidon:()=>starter(0),homuradoki:()=>starter(1),kaenou:()=>starter(2),
kaizukai:()=>rg('b','#fff6e2','#d79f72')+shadow
 +`<path d="M20 80 Q60 116 100 80 Q60 96 20 80Z" fill="#e7b98c" ${SK}/><path d="M22 82 Q60 98 98 82 L96 72 Q60 60 24 72Z" fill="#40222e"/>`
 +`<path d="M20 78 Q22 28 60 24 Q98 28 100 78 Q60 58 20 78Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M60 62 L60 27M51 63 L42 30M69 63 L78 30M43 66 L28 41M77 66 L92 41" stroke="#c98f66" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
 +shine(40,42,10,4)+eye(48,78,6.5,'#2b6a8a')+eye(72,78,6.5,'#2b6a8a')+`<ellipse cx="60" cy="91" rx="7" ry="4" fill="#ff8fa0" stroke="${OL}" stroke-width="1.6"/><circle cx="89" cy="89" r="4.5" fill="#fff" stroke="${OL}" stroke-width="1.5"/>`,
yajirisu:()=>rg('b','#eab274','#9c5f28')+shadow
 +limb('M70 98 Q106 100 101 62 Q99 50 92 46','#c98744',13)
 +`<path d="M92 52 L80 20 L110 34Z" fill="#3d4a5c" ${SK}/><path d="M86 30 L98 36" stroke="#9fb3c8" stroke-width="2.5" stroke-linecap="round"/>`
 +`<ellipse cx="46" cy="107" rx="8" ry="4" fill="#9c5f28" ${SK}/><ellipse cx="66" cy="107" rx="8" ry="4" fill="#9c5f28" ${SK}/>`
 +`<ellipse cx="56" cy="84" rx="20" ry="23" fill="${U('b')}" ${SK}/><ellipse cx="54" cy="90" rx="11" ry="14" fill="#fbe9c9"/>`
 +`<path d="M38 36 L36 17 L49 29Z M62 30 L72 17 L71 38Z" fill="#c98744" ${SK}/><circle cx="53" cy="50" r="20" fill="${U('b')}" ${SK}/>`
 +shine(44,38,7,3)+eye(45,50,6)+eye(62,50,6)+`<ellipse cx="53" cy="57" rx="2.5" ry="2" fill="${OL}"/>`+smile(53,60,4,3)+cheek(37,58,4)+cheek(70,58,4)
 +`<ellipse cx="50" cy="86" rx="6" ry="7" fill="#b5651d" ${SK}/><path d="M43 83 Q50 75 57 83Z" fill="#6b3d14" ${SK}/>`,
kurinoo:()=>rg('b','#cf8040','#592a0e')+shadow
 +`<ellipse cx="44" cy="109" rx="10" ry="4.5" fill="#5e2c10" ${SK}/><ellipse cx="76" cy="109" rx="10" ry="4.5" fill="#5e2c10" ${SK}/>`
 +`<path d="M60 16 Q44 0 32 10 Q46 24 60 16Z M60 16 Q76 0 88 10 Q74 24 60 16Z" fill="#5fae4a" ${SK}/>`
 +`<path d="M60 12 Q64 30 88 44 Q108 62 98 88 Q88 108 60 108 Q32 108 22 88 Q12 62 32 44 Q56 30 60 12Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M24 88 Q60 100 96 88 Q88 108 60 108 Q32 108 24 88Z" fill="#ecd3a4" stroke="${OL}" stroke-width="2"/>`
 +`<path d="M47 44 L49 31 L55 39 L60 28 L65 39 L71 31 L73 44Z" fill="#f6c945" ${SK}/>`
 +shine(36,62,11,4.5)+eye(47,68,7.5,'#3a5a1a')+eye(73,68,7.5,'#3a5a1a')+brow(36,56,54,61)+brow(84,56,66,61)+`<path d="M52 83 q8 -5 16 0" fill="none" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/>`,
inahon:()=>rg('b','#fff3b0','#dc9c26')+shadow
 +`<path d="M58 50 Q40 30 30 8 Q54 20 62 48Z" fill="#6cbb4c" ${SK}/><path d="M62 50 Q70 26 84 14 Q80 36 66 52Z" fill="#4fa23a" ${SK}/>`
 +`<path d="M62 48 Q92 30 105 60" fill="none" stroke="#b78a1e" stroke-width="2.5"/>`
 +[[78,38,-60],[88,38,-80],[96,44,-110],[102,52,-140],[105,62,-170]].map(g=>`<ellipse cx="${g[0]}" cy="${g[1]}" rx="4" ry="6.5" fill="#f4cf52" stroke="${OL}" stroke-width="1.5" transform="rotate(${g[2]} ${g[0]} ${g[1]})"/>`).join('')
 +`<ellipse cx="48" cy="108" rx="8" ry="4" fill="#e8842c" ${SK}/><ellipse cx="68" cy="108" rx="8" ry="4" fill="#e8842c" ${SK}/>`
 +limb('M36 82 q-10 2 -12 10','#5aae42',4)+limb('M80 82 q10 2 12 10','#5aae42',4)
 +`<ellipse cx="58" cy="79" rx="24" ry="29" fill="${U('b')}" ${SK}/>`
 +shine(45,62,9,4)+eye(49,78,7,'#6a430a')+eye(68,78,7,'#6a430a')+cheek(39,88)+cheek(78,88)+`<path d="M53 89 q6 8 12 0Z" fill="#c4452c" stroke="${OL}" stroke-width="2"/>`,
magarin:()=>rg('b','#c2f7de','#2a936b')+shadow
 +`<path d="M82 32 Q98 12 107 21 M82 32 Q102 24 110 34" fill="none" stroke="#d8402c" stroke-width="3.2" stroke-linecap="round"/>`
 +`<path d="M38 62 Q22 104 66 108 Q44 92 62 76Z" fill="${U('b')}" ${SK}/><circle cx="66" cy="48" r="31" fill="${U('b')}" ${SK}/>`
 +`<circle cx="82" cy="32" r="7" fill="#12392c" stroke="${OL}" stroke-width="2"/>`
 +shine(50,30,12,5)+eye(54,53,7,'#0e5a44')+eye(74,57,7,'#0e5a44')+cheek(45,64)+smile(63,68,5,4)+star(20,40,6)+star(102,86,5),
yamatainu:()=>rg('b','#ffffff','#d6d0c6')+rg('m','#fff6c0','#c9972e',40,35)+shadow
 +`<path d="M84 94 Q114 92 104 62 Q98 76 86 78Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M34 108 Q30 70 60 68 Q90 70 86 108Z" fill="${U('b')}" ${SK}/><path d="M34 108 Q33 96 36 90 Q60 99 84 90 Q87 96 86 108Z" fill="#d8402c" ${SK}/>`
 +`<path d="M36 34 L32 7 L52 24Z M84 34 L88 7 L68 24Z" fill="${U('b')}" ${SK}/><path d="M38 28 L36 15 L46 23Z M82 28 L84 15 L74 23Z" fill="#f29b9b"/>`
 +`<circle cx="60" cy="46" r="27" fill="${U('b')}" ${SK}/><path d="M35 37 Q60 26 85 37" fill="none" stroke="#d8402c" stroke-width="5"/><circle cx="60" cy="30" r="6.5" fill="#f6c945" ${SK}/>`
 +eye(49,49,6.5,'#8a1f12')+eye(71,49,6.5,'#8a1f12')+`<path d="M40 57 l6 3M80 57 l-6 3" stroke="#d8402c" stroke-width="3" stroke-linecap="round"/>`
 +`<ellipse cx="60" cy="60" rx="9" ry="7" fill="#fff"/><ellipse cx="60" cy="57" rx="3.6" ry="2.7" fill="${OL}"/><path d="M60 60 v3 M54 64 q3 3 6 0 q3 3 6 0" fill="none" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>`
 +[44,52,68,76].map((x,i)=>`<circle cx="${x}" cy="${[75,78,78,75][i]}" r="3.2" fill="#3fae8a" stroke="${OL}" stroke-width="1.2"/>`).join('')
 +`<circle cx="60" cy="88" r="12" fill="${U('m')}" ${SK}/><circle cx="60" cy="88" r="7" fill="none" stroke="#8a6a22" stroke-width="1.5"/>`+shine(56,84,4,2),
haniwan:()=>rg('b','#f6cc96','#b3733a')+shadow
 +limb('M76 64 Q98 60 93 34','#dba466',8)+limb('M44 66 Q24 72 33 90','#dba466',8)
 +`<path d="M38 108 L41 56 Q41 24 60 24 Q79 24 79 56 L82 108Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M39 93 Q60 99 81 93M40 79 Q60 85 80 79" fill="none" stroke="#a5662e" stroke-width="2.2"/>`
 +`<g class="bl" style="transform-origin:60px 48px"><ellipse cx="51" cy="48" rx="4.8" ry="6.5" fill="#3a2010"/><ellipse cx="69" cy="48" rx="4.8" ry="6.5" fill="#3a2010"/></g><ellipse cx="60" cy="63" rx="5" ry="4" fill="#3a2010"/>`
 +shine(50,34,7,3)+cheek(44,58,4)+cheek(76,58,4),
kagamiru:()=>rg('b','#c8f0d4','#2a6e52')+rg('m','#fffef0','#d6b85a',40,35)+shadow
 +`<path d="M54 16 Q40 4 33 20 M66 16 Q80 4 87 20" fill="none" stroke="#d8402c" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="16" r="6" fill="#d8402c" ${SK}/>`
 +`<circle cx="21" cy="68" r="6" fill="#5fae8e" ${SK}/><circle cx="99" cy="68" r="6" fill="#5fae8e" ${SK}/>`
 +`<circle cx="60" cy="62" r="37" fill="${U('b')}" ${SK}/><circle cx="60" cy="62" r="30.5" fill="none" stroke="#1f5a44" stroke-width="5" stroke-dasharray="4 5"/>`
 +`<circle cx="60" cy="62" r="24" fill="${U('m')}" stroke="${OL}" stroke-width="2"/>`
 +shine(50,48,9,4)+eye(51,60,6,'#2a6e52')+eye(69,60,6,'#2a6e52')+cheek(43,68,4)+cheek(77,68,4)+smile(60,70,5,4)+star(104,30,6)+star(14,34,4),
kofungame:()=>rg('b','#a4e092','#3b863b')+rg('h','#f6eabb','#c4a960')+shadow
 +`<ellipse cx="44" cy="100" rx="10" ry="7" fill="${U('h')}" ${SK}/><ellipse cx="90" cy="100" rx="10" ry="7" fill="${U('h')}" ${SK}/><path d="M108 68 l10 6 -10 5Z" fill="${U('h')}" ${SK}/>`
 +`<ellipse cx="20" cy="62" rx="16" ry="14" fill="${U('h')}" ${SK}/>`+eye(15,59,5.5,'#3f6a2a')+brow(7,50,21,54)+`<path d="M7 69 q6 3 11 0" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`
 +`<path d="M30 64 a30 30 0 0 1 52 -19 L110 36 L110 94 L82 84 a30 30 0 0 1 -52 -20Z" fill="#6fb7e6" ${SK}/>`
 +`<path d="M37 64 a23 23 0 0 1 42 -12 L103 45 L103 85 L79 77 a23 23 0 0 1 -42 -13Z" fill="${U('b')}" stroke="#2f6a2f" stroke-width="2.4"/>`
 +`<circle cx="58" cy="64" r="12" fill="#c2efae" stroke="#2f6a2f" stroke-width="2"/><path d="M82 58 L96 55 L96 76 L82 72Z" fill="#c2efae" stroke="#2f6a2f" stroke-width="2"/>`
 +`<rect x="54" y="57" width="5" height="9" rx="2" fill="#dba466" stroke="${OL}" stroke-width="1.2"/><rect x="86" y="60" width="5" height="9" rx="2" fill="#dba466" stroke="${OL}" stroke-width="1.2"/>`+shine(50,52,8,3),
imokobato:()=>rg('b','#e6eefa','#7c90b4')+shadow
 +`<path d="M82 78 L108 70 L105 82 L110 92 L84 90Z" fill="#6f84a8" ${SK}/>`
 +`<path d="M52 98 v9 m-5 0 h10 M68 98 v9 m-5 0 h10" stroke="#e8842c" stroke-width="3.5" stroke-linecap="round" fill="none"/>`
 +`<ellipse cx="62" cy="74" rx="27" ry="25" fill="${U('b')}" ${SK}/>`
 +`<path d="M58 66 Q84 60 92 82 Q74 92 60 82Z" fill="#7d92b6" ${SK}/><path d="M66 74 q10 0 16 6M64 80 q8 2 12 5" stroke="#5a6f94" stroke-width="2" fill="none"/>`
 +`<circle cx="44" cy="46" r="18" fill="${U('b')}" ${SK}/><path d="M28 44 L13 49 L28 54Z" fill="#f2a23c" ${SK}/>`
 +`<path d="M33 33 Q44 21 57 33 L55 37 Q44 29 35 37Z" fill="#222" ${SK}/><path d="M50 28 L58 11 L63 13 L56 30Z" fill="#222" ${SK}/>`
 +eye(39,46,6,'#b0402c')+cheek(48,55,4)+`<path d="M33 60 Q46 69 59 58" stroke="#7fc9a8" stroke-width="4" fill="none" stroke-linecap="round"/>`
 +`<rect x="30" y="67" width="21" height="15" rx="2" fill="#fff" ${SK} transform="rotate(-10 40 74)"/><circle cx="40" cy="74" r="3.2" fill="#d8402c"/>`+shine(56,58,8,3),
gojuto:gojuto,
toyomimizuku:()=>rg('b','#bb9069','#553626')+rg('e','#fff09a','#e09a1e',50,50)+shadow
 +`<rect x="93" y="48" width="7" height="42" rx="3" fill="#ecd6a4" ${SK} transform="rotate(8 96 70)"/>`
 +`<path d="M34 34 L21 3 L50 24Z M86 34 L99 3 L70 24Z" fill="#7a5238" ${SK}/>`
 +`<ellipse cx="60" cy="68" rx="32" ry="38" fill="${U('b')}" ${SK}/><ellipse cx="60" cy="85" rx="20" ry="20" fill="#f1dfc0"/>`
 +`<path d="M48 79 q4 4 8 0 q4 4 8 0 q4 4 8 0M50 89 q5 4 10 0 q5 4 10 0M54 98 q6 4 12 0" fill="none" stroke="#b48a66" stroke-width="2"/>`
 +`<path d="M30 60 Q17 82 32 99 Q38 80 36 62Z" fill="#7a5238" ${SK}/><path d="M90 60 Q103 82 88 99 Q82 80 84 62Z" fill="#7a5238" ${SK}/>`
 +`<circle cx="46" cy="50" r="13.5" fill="#f1dfc0" stroke="${OL}" stroke-width="2"/><circle cx="74" cy="50" r="13.5" fill="#f1dfc0" stroke="${OL}" stroke-width="2"/>`
 +`<g class="bl" style="transform-origin:60px 50px"><circle cx="46" cy="50" r="9.5" fill="${U('e')}" stroke="${OL}" stroke-width="2"/><circle cx="46" cy="50" r="4.8" fill="#111"/><circle cx="43" cy="47" r="2.2" fill="#fff"/><circle cx="74" cy="50" r="9.5" fill="${U('e')}" stroke="${OL}" stroke-width="2"/><circle cx="74" cy="50" r="4.8" fill="#111"/><circle cx="71" cy="47" r="2.2" fill="#fff"/></g>`
 +brow(33,35,54,42)+brow(87,35,66,42)+`<path d="M55 57 L60 68 L65 57Z" fill="#f2a23c" ${SK}/>`
 +`<path d="M44 25 Q60 12 76 25 L74 31 Q60 22 46 31Z" fill="#222" ${SK}/><rect x="56" y="1" width="8" height="19" rx="3" fill="#222" ${SK}/>`
 +`<path d="M46 104 v5 m6 -5 v5 M68 104 v5 m6 -5 v5" stroke="#f2a23c" stroke-width="3.5" stroke-linecap="round"/>`,
narajika:()=>rg('b','#f0c084','#aa6e34')+shadow
 +limb('M48 84 v19','#c98f52',4.5)+limb('M58 86 v19','#c98f52',4.5)+limb('M78 86 v19','#c98f52',4.5)+limb('M88 84 v19','#c98f52',4.5)
 +`<path d="M48 104v2M58 106v2M78 106v2M88 104v2" stroke="#3a2412" stroke-width="6" stroke-linecap="round"/>`
 +`<ellipse cx="96" cy="68" rx="6" ry="8" fill="#fff" ${SK}/><ellipse cx="68" cy="76" rx="28" ry="17" fill="${U('b')}" ${SK}/>`
 +[[62,68],[74,66],[85,72],[72,77],[60,79]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#fff" opacity=".9"/>`).join('')
 +`<path d="M46 82 Q35 62 37 46 L57 46 Q55 64 64 72Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M40 28 Q33 16 38 5 M36 16 L27 12 M55 28 Q61 16 57 5 M58 16 L67 12" fill="none" stroke="#8a6a3a" stroke-width="3.6" stroke-linecap="round"/>`
 +`<ellipse cx="25" cy="33" rx="5" ry="9" fill="#c98f52" ${SK} transform="rotate(-55 25 33)"/><ellipse cx="67" cy="34" rx="5" ry="9" fill="#c98f52" ${SK} transform="rotate(55 67 34)"/>`
 +`<ellipse cx="45" cy="42" rx="18" ry="16" fill="${U('b')}" ${SK}/><ellipse cx="34" cy="50" rx="10" ry="8" fill="#fbe9c9" ${SK}/><ellipse cx="27" cy="47" rx="3.6" ry="2.8" fill="${OL}"/>`
 +eye(47,38,6.5)+cheek(54,48,4)+`<circle cx="24" cy="60" r="8.5" fill="#e6c078" ${SK}/><circle cx="21" cy="58" r="1.2" fill="#a5802e"/><circle cx="26" cy="62" r="1.2" fill="#a5802e"/><circle cx="26" cy="56" r="1.2" fill="#a5802e"/>`,
kaichin:()=>rg('b','#f7df94','#8a651a')+shadow
 +`<path d="M28 72 q-10 4 -12 14M92 72 q10 4 12 14M48 96 v11M72 96 v11" stroke="${OL}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`
 +`<circle cx="60" cy="62" r="36" fill="${U('b')}" ${SK}/><circle cx="60" cy="62" r="30" fill="none" stroke="#8a651a" stroke-width="2"/>`
 +`<rect x="50" y="54" width="20" height="20" rx="2" fill="#3a2a10" ${SK}/><path d="M53 74 q7 -9 14 0Z" fill="#e8667a"/>`
 +`<g font-size="10" font-weight="700" fill="#6a4a10" text-anchor="middle" font-family="serif"><text x="60" y="49">和</text><text x="82" y="68">同</text><text x="60" y="87">開</text><text x="38" y="68">珎</text></g>`
 +shine(40,38,9,4)+dot(43,48,3.6)+dot(77,48,3.6)+star(102,26,5),
azekura:()=>rg('b','#946238','#3a2110',50,20)+rg('r','#98a2b4','#40485a',50,0)+shadow
 +limb('M36 82 v24','#6b4426',6)+limb('M52 84 v24','#6b4426',6)+limb('M68 84 v24','#6b4426',6)+limb('M84 82 v24','#6b4426',6)
 +`<rect x="24" y="38" width="72" height="47" rx="4" fill="${U('b')}" ${SK}/><path d="M25 47H95M25 55H95M25 63H95M25 71H95M25 79H95" stroke="#2a170a" stroke-width="1.6"/>`
 +`<path d="M11 41 Q16 34 30 17 L90 17 Q104 34 109 41 Q60 47 11 41Z" fill="${U('r')}" ${SK}/><path d="M31 17 H89" stroke="#f6c945" stroke-width="3.5" stroke-linecap="round"/>`
 +`<g class="bl" style="transform-origin:60px 57px"><path d="M33 50 L51 55 L49 63 L33 61Z" fill="#ffe46a" stroke="${OL}" stroke-width="2"/><path d="M87 50 L69 55 L71 63 L87 61Z" fill="#ffe46a" stroke="${OL}" stroke-width="2"/><circle cx="43" cy="58" r="2.8" fill="#111"/><circle cx="77" cy="58" r="2.8" fill="#111"/></g>`
 +`<rect x="50" y="66" width="20" height="19" fill="#2a160a" ${SK}/><path d="M60 66 v19" stroke="#6b4426" stroke-width="2"/><rect x="56" y="72" width="8" height="6" rx="1" fill="#f6c945" stroke="${OL}" stroke-width="1.5"/>`,
miyabineko:()=>rg('b','#ffffff','#dcd6e8')+rg('k','#a078d6','#4f2c82')+shadow
 +limb('M84 98 Q108 96 102 72','#fff',6.5)
 +`<path d="M30 108 Q36 62 60 62 Q84 62 90 108Z" fill="${U('k')}" ${SK}/>`
 +`<path d="M44 68 L60 92 L76 68" fill="none" stroke="#f29bb8" stroke-width="6"/><path d="M47 66 L60 86 L73 66" fill="none" stroke="#fff3a6" stroke-width="4"/><path d="M50 65 L60 80 L70 65Z" fill="#fff" stroke="${OL}" stroke-width="1.5"/>`
 +`<path d="M40 34 L40 15 L54 26Z M80 34 L80 15 L66 26Z" fill="${U('b')}" ${SK}/><path d="M43 29 L43 21 L50 26Z M77 29 L77 21 L70 26Z" fill="#f29bb8"/>`
 +`<circle cx="60" cy="46" r="23" fill="${U('b')}" ${SK}/>`
 +`<path d="M47 28 Q48 -1 64 1 Q78 4 73 28 Q60 22 47 28Z" fill="#26222e" ${SK}/><path d="M53 21 Q55 8 62 7" stroke="#5a5570" stroke-width="2" fill="none" stroke-linecap="round"/>`
 +`<ellipse cx="50" cy="37" rx="3" ry="2" fill="#666"/><ellipse cx="70" cy="37" rx="3" ry="2" fill="#666"/>`+eye(51,48,6,'#7b4fb0')+eye(69,48,6,'#7b4fb0')+cheek(43,56,4)+cheek(77,56,4)
 +`<path d="M57 55 l3 3 3 -3Z" fill="#e8667a" stroke="#c44" stroke-width="1.2"/><path d="M60 58 v2 M55 62 q2.5 2 5 0 q2.5 2 5 0" fill="none" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/><path d="M40 52 h-11M40 56 l-10 4M80 52 h11M80 56 l10 4" stroke="#999" stroke-width="1.4"/>`
 +`<path d="M84 92 L106 76 A26 26 0 0 1 104 104Z" fill="#f6d04a" ${SK}/><path d="M84 92 L104 84M84 92 L106 92M84 92 L105 99" stroke="#c9972e" stroke-width="1.5"/>`,
genjibotaru:()=>`<radialGradient id="ID_g"><stop offset="0" stop-color="#f6ff8a" stop-opacity=".95"/><stop offset="1" stop-color="#d8ff5a" stop-opacity="0"/></radialGradient>`+rg('b','#55556a','#14141c')+shadow
 +`<circle class="glow" cx="76" cy="88" r="32" fill="${U('g')}"/>`
 +`<ellipse cx="38" cy="58" rx="22" ry="10" fill="#dff3ff" opacity=".75" stroke="${OL}" stroke-width="1.5" transform="rotate(-30 38 58)"/><ellipse cx="90" cy="50" rx="22" ry="10" fill="#dff3ff" opacity=".75" stroke="${OL}" stroke-width="1.5" transform="rotate(25 90 50)"/>`
 +`<ellipse cx="74" cy="87" rx="13" ry="15" fill="#f1ff7a" ${SK}/><path d="M63 83 q11 5 22 0M64 91 q10 5 20 0" stroke="#b9c93a" stroke-width="2" fill="none"/>`
 +`<ellipse cx="62" cy="64" rx="18" ry="22" fill="${U('b')}" ${SK} transform="rotate(-20 62 64)"/><path d="M56 46 L70 84" stroke="#000" stroke-width="1.5"/>`
 +`<path d="M40 26 Q30 9 21 14M55 24 Q59 7 69 8" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`
 +`<circle cx="48" cy="40" r="17" fill="#f2738a" ${SK}/><path d="M48 25 v9 M43 30 h10" stroke="#14141c" stroke-width="3.2" stroke-linecap="round"/>`
 +eye(41,44,6,'#14141c')+eye(56,44,6,'#14141c')+smile(48,53,4,3)+cheek(33,50,3.5)+shine(56,54,7,3),
heikegani:()=>rg('b','#f47a62','#93200f')+shadow
 +limb('M30 74 L10 84 L8 100','#c8402c',3.5)+limb('M34 82 L18 96 L20 108','#c8402c',3.5)+limb('M90 74 L110 84 L112 100','#c8402c',3.5)+limb('M86 82 L102 96 L100 108','#c8402c',3.5)
 +limb('M30 60 Q12 52 16 34','#d8503a',5)+limb('M90 60 Q108 52 104 34','#d8503a',5)
 +`<path d="M16 36 Q1 30 5 13 L16 24 L22 9 Q31 26 16 36Z" fill="${U('b')}" ${SK}/><path d="M104 36 Q119 30 115 13 L104 24 L98 9 Q89 26 104 36Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M24 67 Q24 40 60 40 Q96 40 96 67 Q96 95 60 97 Q24 95 24 67Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M48 36 Q40 14 29 11 Q38 22 44 40Z M72 36 Q80 14 91 11 Q82 22 76 40Z" fill="#f6c945" ${SK}/><path d="M37 47 Q60 21 83 47 Q60 40 37 47Z" fill="#2a2a3a" ${SK}/>`
 +eye(46,63,7,'#111')+eye(74,63,7,'#111')+brow(35,52,55,59)+brow(85,52,65,59)
 +`<path d="M48 84 q12 -8 24 0" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M33 73 q6 4 4 12M87 73 q-6 4 -4 12" stroke="#7a1a10" stroke-width="2" fill="none" stroke-linecap="round"/>`+shine(38,52,7,3),
};
let uid=0;
const artSvg=id=>`<svg viewBox="0 0 120 120">${ART[id]().replace(/ID_/g,'u'+(uid++)+'_')}</svg>`;

// ---------- 背景 ----------
// ================= ついかの モンスター =================
const crownS=(x,y,w=34)=>`<path d="M${x-w/2} ${y} L${x-w/2+3} ${y-10} L${x-w/4} ${y-3} L${x} ${y-13} L${x+w/4} ${y-3} L${x+w/2-3} ${y-10} L${x+w/2} ${y}Z" fill="#f6c945" ${SK}/>`;
Object.assign(ART,{
jagapote:()=>rg('b','#f0d8a0','#b88a48')+shadow
 +`<path d="M60 22 Q98 24 100 62 Q102 102 60 106 Q20 104 20 62 Q22 22 60 22Z" fill="${U('b')}" ${SK}/><circle cx="34" cy="50" r="3" fill="#8a6230"/><circle cx="88" cy="84" r="3" fill="#8a6230"/><circle cx="80" cy="40" r="2.5" fill="#8a6230"/><path d="M56 22 Q52 8 62 6 Q60 14 66 22" fill="#8fd45a" ${SK}/>`
 +eye(47,60,7,'#5a3a14')+eye(73,60,7,'#5a3a14')+cheek(38,72)+cheek(82,72)+smile(60,74,6,5)+shine(40,38,9,4)+limb('M44 104 v6','#b88a48',5)+limb('M76 104 v6','#b88a48',5),
ringoro:()=>rg('b','#ff7a6a','#c8201c')+shadow
 +`<path d="M60 26 Q58 12 66 6" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M64 14 Q84 4 92 18 Q76 26 64 14Z" fill="#6fbe52" ${SK}/>`
 +`<path d="M60 30 Q78 18 94 34 Q110 60 92 92 Q78 110 60 102 Q42 110 28 92 Q10 60 26 34 Q42 18 60 30Z" fill="${U('b')}" ${SK}/>`
 +eye(46,60,7.5,'#7a1010')+eye(74,60,7.5,'#7a1010')+brow(36,48,52,52)+brow(84,48,68,52)+smile(60,76,6,4)+shine(38,42,10,5),
namahagen:()=>rg('b','#e8483a','#9a1c14')+rg('m','#e8d08a','#b89a48')+shadow
 +`<path d="M22 70 Q10 96 18 112 H102 Q110 96 98 70Z" fill="${U('m')}" ${SK}/><path d="M26 80 v28M38 78 v32M50 78 v32M62 78 v32M74 78 v32M86 78 v32" stroke="#8a7030" stroke-width="2"/>`
 +`<path d="M36 22 L28 2 L46 16Z M84 22 L92 2 L74 16Z" fill="#fff6c8" ${SK}/><path d="M24 50 Q22 16 60 14 Q98 16 96 50 Q96 80 60 82 Q24 80 24 50Z" fill="${U('b')}" ${SK}/><path d="M24 40 Q8 44 10 64 Q20 56 26 60Z M96 40 Q112 44 110 64 Q100 56 94 60Z" fill="#33231a"/>`
 +eye(46,44,8,'#ffd84a')+eye(74,44,8,'#ffd84a')+brow(34,30,54,38)+brow(86,30,66,38)+`<path d="M42 62 Q60 54 78 62 Q60 76 42 62Z" fill="#40222e" ${SK}/><path d="M46 62 l3 7 3 -6M68 62 l3 7 3 -6" fill="#fff" stroke="${OL}" stroke-width="1.5"/>`+crownS(60,16,26),
chabashira:()=>rg('b','#b8e87a','#5a9a2a')+shadow
 +`<path d="M38 40 q-6 -12 2 -20M56 36 q-6 -12 2 -22M74 40 q-6 -12 2 -20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`
 +`<path d="M22 50 H98 Q98 100 60 104 Q22 100 22 50Z" fill="#f4ead2" ${SK}/><ellipse cx="60" cy="52" rx="38" ry="9" fill="${U('b')}" ${SK}/><rect x="56" y="38" width="6" height="20" rx="2" fill="#6b4a1a" ${SK}/><path d="M98 60 Q116 62 112 78 Q108 88 94 84" fill="none" ${SK}/>`
 +eye(48,76,6.5,'#3a5a14')+eye(72,76,6.5,'#3a5a14')+cheek(40,86)+cheek(80,86)+smile(60,88,5,4),
kurumakku:()=>rg('b','#6ab8ff','#2a6ad8')+shadow
 +`<path d="M10 78 Q10 60 28 58 L40 36 H84 L98 58 Q112 60 112 78 V92 H10Z" fill="${U('b')}" ${SK}/><path d="M44 42 H60 V58 H36Z M66 42 H80 L90 58 H66Z" fill="#dff3ff" ${SK}/><circle cx="34" cy="94" r="13" fill="#33333a" ${SK}/><circle cx="34" cy="94" r="5" fill="#c8ccd6"/><circle cx="88" cy="94" r="13" fill="#33333a" ${SK}/><circle cx="88" cy="94" r="5" fill="#c8ccd6"/>`
 +eye(22,70,5.5,'#123')+eye(40,70,5.5,'#123')+`<path d="M24 80 q7 4 14 0" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M112 70 h6M112 80 h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`+star(96,30,6),
raichoo:()=>rg('b','#ffffff','#d8e4f0')+shadow
 +`<path d="M30 70 Q20 30 52 22 Q64 10 78 20 Q96 28 92 60 Q108 78 96 96 Q80 108 54 104 Q30 100 30 70Z" fill="${U('b')}" ${SK}/><path d="M84 60 Q112 60 114 84 Q98 82 86 92Z" fill="${U('b')}" ${SK}/><path d="M56 24 Q62 12 70 20" fill="#e8342a" ${SK}/><path d="M30 50 L12 54 L30 60Z" fill="#33333a" ${SK}/>`
 +eye(46,42,6.5,'#222')+`<path d="M38 34 L54 36" stroke="#e8342a" stroke-width="4" stroke-linecap="round"/>`+limb('M52 104 v8','#c8a060',4)+limb('M70 104 v8','#c8a060',4)+crownS(62,18,24)+star(100,30,6)+star(18,24,5),
biwakoi:()=>rg('b','#ffb07a','#e85a2a')+shadow
 +`<path d="M90 60 L114 38 Q108 60 114 84Z" fill="#fff" ${SK}/><path d="M52 36 L60 18 L80 30Z" fill="#fff" ${SK}/>`
 +`<path d="M8 60 Q30 28 66 34 Q92 40 98 60 Q92 82 66 88 Q30 94 8 60Z" fill="#fff" ${SK}/><path d="M30 42 Q50 30 70 38 Q60 56 36 58Z M56 78 Q74 70 90 66 Q84 84 62 86Z" fill="${U('b')}"/>`
 +eye(28,54,8,'#222')+`<path d="M10 62 q5 4 10 2" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M12 66 q-4 6 -8 4M16 68 q-2 8 -6 8" fill="none" stroke="${OL}" stroke-width="2"/><circle cx="20" cy="26" r="4" fill="#bfe3f5" stroke="${OL}" stroke-width="1.5"/><circle cx="32" cy="14" r="3" fill="#bfe3f5" stroke="${OL}" stroke-width="1.5"/>`,
toriinu:()=>rg('b','#ffe0b0','#d8a060')+shadow
 +`<path d="M14 16 Q60 4 106 16 L102 26 Q60 16 18 26Z" fill="#e8342a" ${SK}/><rect x="22" y="30" width="76" height="8" fill="#e8342a" ${SK}/><rect x="26" y="26" width="10" height="84" fill="#e8342a" ${SK}/><rect x="84" y="26" width="10" height="84" fill="#e8342a" ${SK}/>`
 +`<path d="M40 70 Q38 46 60 44 Q82 46 80 70 Q84 98 60 102 Q36 98 40 70Z" fill="${U('b')}" ${SK}/><path d="M42 54 L36 40 L50 48Z M78 54 L84 40 L70 48Z" fill="${U('b')}" ${SK}/><ellipse cx="60" cy="78" rx="10" ry="7" fill="#fff"/><circle cx="60" cy="74" r="3.5" fill="#33231a"/>`
 +eye(50,64,5.5,'#5a3a14')+eye(70,64,5.5,'#5a3a14')+smile(60,82,4,3)+`<path d="M4 108 q8 -5 16 0 q8 5 16 0M84 108 q8 -5 16 0 q8 5 16 0" fill="none" stroke="#6ab8ff" stroke-width="3"/>`,
sakurajiman:()=>rg('b','#8a8a96','#3a3a46',50,20)+rg('g','#fff2a0','#ff4a1a',50,60)+shadow
 +`<path d="M44 22 Q30 8 42 0 Q46 8 56 4 Q60 -4 70 2 Q80 6 74 16 Q86 12 84 24Z" fill="#b8b8c4" opacity=".85" ${SK}/>`
 +`<path d="M4 110 Q28 92 42 32 H78 Q92 92 116 110Z" fill="${U('b')}" ${SK}/><path d="M40 36 Q46 22 52 32 Q58 16 64 32 Q72 18 76 32 Q82 26 80 38 Q72 54 62 44 Q54 58 46 44 Q40 46 40 36Z" fill="${U('g')}" ${SK}/>`
 +`<path d="M34 68 L52 76 L48 86 L34 80Z M86 68 L68 76 L72 86 L86 80Z" fill="#ffe04a" stroke="${OL}" stroke-width="2"/><path d="M48 100 q12 -8 24 0" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/><path d="M14 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z M100 40 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#ffb0c8"/>`+crownS(60,32,24),
bushineko:()=>rg('b','#e8e0d0','#a89a84')+shadow
 +`<path d="M30 40 L22 14 L46 28Z M90 40 L98 14 L74 28Z" fill="${U('b')}" ${SK}/><circle cx="60" cy="50" r="30" fill="${U('b')}" ${SK}/><path d="M34 34 Q60 10 86 34 Q60 26 34 34Z" fill="#2a3a6a" ${SK}/><path d="M60 14 V2M54 6 H66" stroke="#f6c945" stroke-width="4"/>`
 +`<path d="M34 78 Q32 108 60 108 Q88 108 86 78Z" fill="#2a3a6a" ${SK}/><path d="M40 84 H80M40 94 H80" stroke="#f6c945" stroke-width="2.5"/>`+limb('M88 84 L108 60','#c8ccd6',3)+`<path d="M104 62 L112 44" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M104 62 L112 44" stroke="#eef" stroke-width="3" stroke-linecap="round"/>`
 +eye(48,50,6.5,'#3a2a14')+eye(72,50,6.5,'#3a2a14')+brow(40,40,54,44)+brow(80,40,66,44)+`<path d="M56 60 l4 4 l4 -4" fill="none" stroke="${OL}" stroke-width="2.4"/><path d="M34 58 h-12M34 64 h-10M86 58 h12M86 64 h10" stroke="${OL}" stroke-width="1.6"/>`,
genkurage:()=>rg('b','#b0e0ff','#3a7ad8')+shadow
 +[30,45,60,75,90].map((x,i)=>`<path d="M${x} 64 q${i%2?8:-8} 14 0 24 q${i%2?-8:8} 10 0 22" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M${x} 64 q${i%2?8:-8} 14 0 24 q${i%2?-8:8} 10 0 22" fill="none" stroke="#8ac8ff" stroke-width="3" stroke-linecap="round"/>`).join('')
 +`<path d="M14 62 Q14 14 60 12 Q106 14 106 62 Q84 70 60 66 Q36 70 14 62Z" fill="${U('b')}" ${SK} opacity=".95"/><path d="M40 20 L60 6 L80 20 Q60 14 40 20Z" fill="#e8342a" ${SK}/><circle cx="60" cy="6" r="4" fill="#f6c945" ${SK}/>`
 +eye(46,42,7.5,'#12306a')+eye(74,42,7.5,'#12306a')+brow(36,30,52,36)+brow(84,30,68,36)+`<path d="M52 56 q8 -5 16 0" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>`+shine(34,30,9,4),
daibutsun:()=>rg('b','#a8d0b8','#4a8a72')+shadow
 +`<path d="M10 110 Q8 84 30 80 H90 Q112 84 110 110Z" fill="${U('b')}" ${SK}/><path d="M30 80 Q26 56 40 52 H80 Q94 56 90 80 Q100 96 60 98 Q20 96 30 80Z" fill="${U('b')}" ${SK}/><ellipse cx="60" cy="92" rx="20" ry="7" fill="#7ab8a0" ${SK}/>`
 +`<path d="M38 36 Q36 8 60 8 Q84 8 82 36 Q82 56 60 58 Q38 56 38 36Z" fill="${U('b')}" ${SK}/><path d="M40 22 Q60 2 80 22 Q60 14 40 22Z" fill="#33524a" ${SK}/><circle cx="60" cy="6" r="6" fill="#33524a" ${SK}/><circle cx="60" cy="26" r="2.4" fill="#f6c945"/>`
 +`<path d="M46 36 q5 -3 10 0M64 36 q5 -3 10 0" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M54 48 q6 3 12 0" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/><path d="M36 34 q-6 8 -2 18M84 34 q6 8 2 18" fill="none" stroke="${OL}" stroke-width="3"/>`+crownS(60,10,22),
kinkakujaku:()=>rg('b','#fff0a0','#e8a81a')+shadow
 +[-60,-36,-12,12,36,60].map(a=>`<g transform="rotate(${a} 60 80)"><path d="M60 80 Q52 40 60 10 Q68 40 60 80Z" fill="#3aa87a" ${SK}/><circle cx="60" cy="24" r="6" fill="#2a6ad8" stroke="#f6c945" stroke-width="2.5"/></g>`).join('')
 +`<path d="M44 108 Q36 76 50 62 Q48 40 60 38 Q72 40 70 62 Q84 76 76 108Z" fill="${U('b')}" ${SK}/><path d="M56 40 l-2 -10M60 38 v-12M64 40 l2 -10" stroke="${OL}" stroke-width="2"/><circle cx="54" cy="29" r="2.5" fill="#f6c945"/><circle cx="60" cy="25" r="2.5" fill="#f6c945"/><circle cx="66" cy="29" r="2.5" fill="#f6c945"/>`
 +eye(54,52,5,'#5a3a00')+eye(66,52,5,'#5a3a00')+`<path d="M57 60 L60 68 L63 60Z" fill="#e87a1a" ${SK}/>`,
sumipanda:()=>rg('b','#ffffff','#d8d8d8')+shadow
 +`<circle cx="32" cy="26" r="13" fill="#2a2a30" ${SK}/><circle cx="88" cy="26" r="13" fill="#2a2a30" ${SK}/><path d="M24 96 Q16 70 30 62 H90 Q104 70 96 96 Q90 110 60 110 Q30 110 24 96Z" fill="${U('b')}" ${SK}/><path d="M26 74 Q14 84 20 100M94 74 Q106 84 100 100" stroke="#2a2a30" stroke-width="12" stroke-linecap="round" fill="none"/>`
 +`<circle cx="60" cy="48" r="32" fill="${U('b')}" ${SK}/><ellipse cx="46" cy="46" rx="9" ry="11" fill="#2a2a30" transform="rotate(18 46 46)"/><ellipse cx="74" cy="46" rx="9" ry="11" fill="#2a2a30" transform="rotate(-18 74 46)"/><circle cx="47" cy="45" r="3" fill="#fff"/><circle cx="73" cy="45" r="3" fill="#fff"/><ellipse cx="60" cy="58" rx="4" ry="3" fill="#2a2a30"/>`+smile(60,64,4,3)
 +`<path d="M96 84 L112 52" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M96 84 L112 52" stroke="#c89a5a" stroke-width="2.5" stroke-linecap="round"/><path d="M112 52 q6 -10 2 -16 q-8 4 -6 14Z" fill="#2a2a30"/>`,
oninoni:()=>rg('b','#7a8ae8','#2a3a9a')+rg('f','#fff2a0','#ff5a1a',50,80)+shadow
 +`<path d="M14 96 Q4 70 22 60 Q14 40 34 40 Q30 60 44 70Z M106 96 Q116 70 98 60 Q106 40 86 40 Q90 60 76 70Z" fill="${U('f')}" ${SK}/>`
 +`<path d="M40 26 L34 4 L52 18Z M80 26 L86 4 L68 18Z" fill="#fff6c8" ${SK}/><path d="M24 62 Q22 20 60 18 Q98 20 96 62 Q98 106 60 108 Q22 106 24 62Z" fill="${U('b')}" ${SK}/><path d="M36 22 Q46 32 44 14 Q54 26 60 12 Q66 26 76 14 Q74 32 84 22" fill="#33231a" ${SK}/>`
 +eye(46,54,8,'#ffd84a')+eye(74,54,8,'#ffd84a')+brow(34,40,54,48)+brow(86,40,66,48)+`<path d="M42 78 Q60 68 78 78 Q60 94 42 78Z" fill="#40222e" ${SK}/><path d="M46 77 l3 -8 3 7M68 77 l3 -8 3 7" fill="#fff" stroke="${OL}" stroke-width="1.5"/>`+crownS(60,18,24),
teppouo:()=>rg('b','#c8d4e0','#6a7a8e')+shadow
 +`<path d="M92 58 L114 40 Q108 58 114 78Z" fill="#8a9ab0" ${SK}/><path d="M52 44 L58 28 L76 38Z" fill="#8a9ab0" ${SK}/>`
 +`<path d="M26 60 Q40 34 70 38 Q92 42 96 60 Q92 78 70 82 Q40 86 26 60Z" fill="${U('b')}" ${SK}/><rect x="2" y="52" width="30" height="12" rx="3" fill="#4a3424" ${SK}/><rect x="0" y="54" width="8" height="8" fill="#2a2a30" ${SK}/><path d="M44 62 q10 8 22 2" fill="none" stroke="#4a5a6e" stroke-width="2"/>`
 +eye(46,52,7,'#222')+brow(38,42,54,46)+`<circle cx="-2" cy="58" r="0"/><path d="M4 40 l-4 -8M12 38 l0 -9M-2 46 l-8 -4" stroke="#ffb02a" stroke-width="3" stroke-linecap="round"/>`,
kasutera:()=>rg('b','#ffe890','#f0b830')+shadow
 +`<path d="M16 50 L60 34 L104 50 V90 L60 108 L16 90Z" fill="${U('b')}" ${SK}/><path d="M16 50 L60 66 L104 50 L60 34Z" fill="#8a5220" ${SK}/><path d="M16 84 L60 102 L104 84 V90 L60 108 L16 90Z" fill="#8a5220" ${SK}/><path d="M60 66 V102" stroke="${OL}" stroke-width="2"/>`
 +eye(34,72,6,'#5a3a10')+eye(48,78,6,'#5a3a10')+cheek(28,82)+smile(41,88,3,3)+`<path d="M60 34 V16" stroke="${OL}" stroke-width="3"/><path d="M60 16 L84 22 L60 28Z" fill="#e8342a" ${SK}/>`+star(98,28,6),
tenkabuto:()=>rg('b','#3a3a4a','#14141e')+shadow
 +`<path d="M60 44 L26 4 Q34 30 44 42Z M60 44 L94 4 Q86 30 76 42Z" fill="#f6c945" ${SK}/><path d="M24 70 Q22 30 60 28 Q98 30 96 70Z" fill="${U('b')}" ${SK}/><path d="M60 28 V70M40 34 Q36 52 36 70M80 34 Q84 52 84 70" stroke="#f6c945" stroke-width="2.5" fill="none"/><circle cx="60" cy="40" r="8" fill="#f6c945" ${SK}/>`
 +`<path d="M14 70 H106 L112 86 H8Z" fill="#8a1c1c" ${SK}/><path d="M30 86 Q30 110 60 110 Q90 110 90 86Z" fill="#2a2a34" ${SK}/><path d="M38 90 L54 94 L52 100 L38 98Z M82 90 L66 94 L68 100 L82 98Z" fill="#ff3a2a" stroke="#fff" stroke-width="1.2"/>`,
kurodenwa:()=>rg('b','#4a4a56','#18181e')+shadow
 +`<path d="M22 40 Q22 22 40 22 H80 Q98 22 98 40 V46 H84 V38 H36 V46 H22Z" fill="${U('b')}" ${SK}/><path d="M22 106 Q20 56 44 50 H76 Q100 56 98 106Z" fill="${U('b')}" ${SK}/><circle cx="60" cy="78" r="20" fill="#e8e8ee" ${SK}/><circle cx="60" cy="78" r="8" fill="${U('b')}" ${SK}/>`
 +[...Array(8)].map((_,i)=>`<circle cx="${(60+Math.cos(i*.7-2)*14).toFixed(1)}" cy="${(78+Math.sin(i*.7-2)*14).toFixed(1)}" r="2.6" fill="#333"/>`).join('')
 +eye(52,32,4.5,'#fff')+eye(68,32,4.5,'#fff')+`<path d="M100 44 q10 6 4 16 q-6 8 2 16" fill="none" stroke="${OL}" stroke-width="2.6"/>`,
terebin:()=>rg('b','#c8a070','#8a6238')+shadow
 +`<path d="M44 20 L30 2M76 20 L90 2" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><rect x="14" y="20" width="92" height="74" rx="8" fill="${U('b')}" ${SK}/><rect x="22" y="28" width="60" height="52" rx="8" fill="#dfe6e0" ${SK}/><circle cx="94" cy="40" r="6" fill="#33231a" ${SK}/><circle cx="94" cy="60" r="6" fill="#33231a" ${SK}/><path d="M88 76 h12M88 82 h12" stroke="${OL}" stroke-width="2"/>`
 +`<path d="M24 50 H80M24 62 H80" stroke="#b8c0b8" stroke-width="2"/>`+eye(42,48,6.5,'#333')+eye(62,48,6.5,'#333')+smile(52,64,6,5)+limb('M36 94 v14','#5a4028',5)+limb('M84 94 v14','#5a4028',5),
tawan:()=>rg('b','#ff6a4a','#d8301c')+shadow
 +`<path d="M60 4 V26" stroke="${OL}" stroke-width="4"/><path d="M54 26 H66 L74 62 H46Z" fill="${U('b')}" ${SK}/><rect x="42" y="56" width="36" height="12" fill="#fff" ${SK}/><path d="M46 68 H74 L96 110 H78 L60 86 L42 110 H24Z" fill="${U('b')}" ${SK}/><path d="M50 40 H70M38 84 H82" stroke="#fff" stroke-width="4"/><path d="M48 74 L72 74M52 68 L60 86 L68 68" stroke="${OL}" stroke-width="1.6" fill="none"/>`
 +eye(54,46,4.5,'#333')+eye(66,46,4.5,'#333')+brow(48,38,57,41)+brow(72,38,63,41)+crownS(60,22,20)+star(96,30,6)+star(20,40,5),
sumahon:()=>rg('b','#3a4a6a','#14182a')+rg('s','#bff0ff','#5ab8f0')+shadow
 +`<rect x="30" y="8" width="60" height="100" rx="10" fill="${U('b')}" ${SK}/><rect x="35" y="16" width="50" height="78" rx="4" fill="${U('s')}" ${SK}/><circle cx="60" cy="101" r="3.5" fill="#8a9ab8"/>`
 +eye(50,44,7,'#12306a')+eye(70,44,7,'#12306a')+cheek(42,56)+cheek(78,56)+smile(60,58,6,5)+`<rect x="40" y="70" width="10" height="10" rx="2" fill="#ff8ab0"/><rect x="55" y="70" width="10" height="10" rx="2" fill="#ffe04a"/><rect x="70" y="70" width="10" height="10" rx="2" fill="#8ae88a"/>`
 +limb('M30 60 Q14 56 12 42','#3a4a6a',5)+limb('M90 60 Q106 56 108 42','#3a4a6a',5)+`<path d="M98 20 q8 0 8 8M98 12 q16 0 16 16" fill="none" stroke="#5ab8f0" stroke-width="3" stroke-linecap="round"/>`,
hayabusa:()=>rg('b','#f6e8b0','#c8a848')+shadow
 +`<rect x="2" y="44" width="34" height="30" fill="#2a4a9a" ${SK}/><rect x="84" y="44" width="34" height="30" fill="#2a4a9a" ${SK}/><path d="M13 44 V74M24 44 V74M95 44 V74M106 44 V74M2 59 H36M84 59 H118" stroke="#8ab0ff" stroke-width="1.5"/>`
 +`<rect x="36" y="34" width="48" height="50" rx="5" fill="${U('b')}" ${SK}/><ellipse cx="60" cy="28" rx="20" ry="8" fill="#eef2f8" ${SK}/><path d="M60 28 V12" stroke="${OL}" stroke-width="3"/><circle cx="60" cy="10" r="4" fill="#e8342a" ${SK}/><path d="M54 84 L50 104 H70 L66 84Z" fill="#8a94a8" ${SK}/>`
 +eye(50,54,6.5,'#5a4a10')+eye(70,54,6.5,'#5a4a10')+smile(60,68,5,4)+star(18,20,6)+star(104,22,5)+`<circle cx="100" cy="98" r="9" fill="#9a8a7a" ${SK}/><circle cx="97" cy="96" r="2.4" fill="#6a5a4a"/>`,
sukaitsurin:()=>rg('b','#e8f4ff','#8ab4d8')+shadow
 +`<path d="M60 0 V20" stroke="${OL}" stroke-width="3"/><path d="M56 18 H64 L68 44 H52Z" fill="${U('b')}" ${SK}/><rect x="46" y="42" width="28" height="10" rx="3" fill="#5a8ad8" ${SK}/><rect x="48" y="54" width="24" height="8" rx="3" fill="#5a8ad8" ${SK}/><path d="M50 62 H70 L84 110 H36Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M52 66 L78 106M68 66 L42 106M47 80 L73 80M43 94 L77 94" stroke="#7a9ac0" stroke-width="1.6"/>`+eye(55,30,3.6,'#12306a')+eye(65,30,3.6,'#12306a')+crownS(60,16,18)
 +`<path d="M20 30 q10 -8 20 0 q-10 4 -20 0Z M84 50 q10 -8 20 0 q-10 4 -20 0Z" fill="#fff" stroke="#9ab8d8" stroke-width="1.5"/>`+star(98,20,6),
naikakujira:()=>rg('b','#7ab8f0','#2a5aa8')+shadow
 +`<path d="M56 30 q-10 -14 -16 -8M60 30 q0 -18 10 -18M64 30 q12 -12 18 -4" fill="none" stroke="#bfe3f5" stroke-width="4" stroke-linecap="round"/>`
 +`<path d="M96 66 Q112 54 116 34 Q104 44 96 44 Q104 56 96 66Z" fill="${U('b')}" ${SK}/><path d="M8 70 Q8 34 52 34 Q96 34 100 62 Q100 96 52 98 Q8 98 8 70Z" fill="${U('b')}" ${SK}/><path d="M10 78 Q50 96 96 74 Q90 96 52 98 Q16 98 10 78Z" fill="#eaf6ff"/>`
 +eye(34,60,7,'#12306a')+`<path d="M14 76 q10 6 22 2" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M58 50 H82 V62 H58Z" fill="#fff" ${SK}/><path d="M62 54 h16M62 58 h10" stroke="${OL}" stroke-width="1.4"/>`,
zeikin:()=>rg('b','#ffd84a','#e89a1a')+shadow
 +`<path d="M86 62 Q110 40 116 52 Q104 62 116 76 Q108 86 86 62Z" fill="#ffe890" ${SK}/><path d="M50 36 Q56 18 74 28Z" fill="#ffe890" ${SK}/>`
 +`<path d="M10 62 Q24 34 58 36 Q88 40 92 62 Q88 86 58 88 Q24 90 10 62Z" fill="${U('b')}" ${SK}/><circle cx="62" cy="62" r="14" fill="#fff6c8" ${SK}/><text x="62" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#b87a00">税</text>`
 +eye(30,56,7.5,'#5a3a00')+`<path d="M12 66 q6 4 12 0" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`+shine(40,44,9,3,-10)+star(100,24,6),
saikousai:()=>rg('b','#b8b8c4','#6a6a7a')+shadow
 +`<path d="M26 60 Q24 32 52 28 Q84 22 100 44 Q112 62 104 84 V108 H88 V94 H50 V108 H34 V88 Q26 78 26 60Z" fill="${U('b')}" ${SK}/><path d="M30 44 L18 14 L42 34Z" fill="#fff6e0" ${SK}/><path d="M44 30 L48 16 L58 28Z" fill="#fff6e0" ${SK}/><path d="M92 36 Q104 26 110 34 Q104 40 98 44Z" fill="${U('b')}" ${SK}/>`
 +eye(44,56,6.5,'#2a2a34')+brow(34,46,52,50)+`<path d="M30 72 q8 5 16 2" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M62 52 H96M79 52 V44M66 52 l-5 14 h10Z M92 52 l-5 14 h10Z" fill="#f6c945" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`+crownS(70,26,22),
chikyun:()=>rg('b','#6ab8ff','#1a5ac8')+shadow
 +`<circle cx="60" cy="60" r="44" fill="${U('b')}" ${SK}/><path d="M34 34 Q48 26 56 36 Q52 50 40 52 Q30 48 34 34Z M70 30 Q88 30 94 46 Q84 52 76 44Z M64 66 Q84 60 96 72 Q90 92 74 96 Q62 84 64 66Z M26 68 Q38 66 42 80 Q36 92 28 86Z" fill="#6fd06a" stroke="#2f7a3f" stroke-width="1.6"/>`
 +eye(48,60,7,'#12306a')+eye(70,58,7,'#12306a')+cheek(40,72)+cheek(78,70)+smile(59,72,5,4)+`<path d="M22 104 Q30 112 42 108M98 104 Q90 112 78 108" fill="none" stroke="#8ad0ff" stroke-width="5" stroke-linecap="round"/>`+shine(40,30,9,4),
esudin:()=>shadow+[...Array(17)].map((_,i)=>{const a=i/17*Math.PI*2-Math.PI/2,b=a+Math.PI*2/17,c=['#e5243b','#dda63a','#4c9f38','#c5192d','#ff3a21','#26bde2','#fcc30b','#a21942','#fd6925','#dd1367','#fd9d24','#bf8b2e','#3f7e44','#0a97d9','#56c02b','#00689d','#19486a'][i];
   const p=(r,t)=>`${(60+Math.cos(t)*r).toFixed(1)} ${(60+Math.sin(t)*r).toFixed(1)}`;return `<path d="M${p(46,a)} A46 46 0 0 1 ${p(46,b)} L${p(26,b)} A26 26 0 0 0 ${p(26,a)}Z" fill="${c}" stroke="${OL}" stroke-width="1.2"/>`}).join('')
 +`<circle cx="60" cy="60" r="26" fill="#fffdf4" ${SK}/><circle cx="60" cy="60" r="46" fill="none" ${SK}/>`+eye(51,56,6,'#333')+eye(69,56,6,'#333')+cheek(44,66,4)+cheek(76,66,4)+smile(60,68,5,4),
hatopisu:()=>rg('b','#ffffff','#dfe8f4')+shadow
 +`<path d="M52 56 Q20 20 6 34 Q14 44 10 56 Q22 54 24 66 Q36 60 48 72Z" fill="${U('b')}" ${SK}/><path d="M74 60 Q96 26 114 36 Q106 46 110 58 Q98 56 96 68 Q86 64 78 74Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M34 70 Q36 40 60 38 Q84 40 86 70 Q88 100 60 104 Q32 100 34 70Z" fill="${U('b')}" ${SK}/><path d="M56 104 L50 114 M64 104 L70 114" stroke="#e87a4a" stroke-width="3.5" stroke-linecap="round"/>`
 +eye(50,60,6,'#333')+eye(70,60,6,'#333')+`<path d="M56 68 L60 76 L64 68Z" fill="#f6b84a" ${SK}/><path d="M60 74 Q76 78 84 90" fill="none" stroke="#3f9450" stroke-width="3"/><path d="M70 78 q6 -6 12 -2 q-6 4 -12 2Z M76 86 q8 -4 12 2 q-8 2 -12 -2Z" fill="#6fbe52" stroke="${OL}" stroke-width="1.4"/>`+cheek(42,72)+cheek(78,72)+crownS(60,40,22),
});
function bgSvg(era){
  const lg=(id,a,b)=>`<linearGradient id="ID_${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const base=(s1,s2,g1,g2)=>lg('s',s1,s2)+lg('g',g1,g2)+`<rect width="400" height="140" fill="${U('s')}"/>`;
  const ground=`<rect y="134" width="400" height="126" fill="${U('g')}"/>`;
  const cloud=(x,y,s=1)=>`<g fill="#fff" opacity=".85"><ellipse cx="${x}" cy="${y}" rx="${26*s}" ry="${9*s}"/><ellipse cx="${x+14*s}" cy="${y-6*s}" rx="${16*s}" ry="${9*s}"/></g>`;
  let s='';
  if(era==='jomon'){s=base('#9fd8ee','#e8f7e2','#86cc62','#4b9638')+`<path d="M0 134 L60 70 L120 118 L190 60 L270 122 L330 84 L400 134Z" fill="#8fbfae"/>`+cloud(70,36)+cloud(300,26,.8);
    for(let x=-10;x<420;x+=26)s+=`<circle cx="${x}" cy="${118+(x%3)*4}" r="${22+(x%5)*2}" fill="${x%52?'#2f7a3f':'#3f9450'}"/>`;
    s+=ground+`<path d="M52 142 Q90 84 128 142Z" fill="#a57a44" stroke="#5a3a1a" stroke-width="2"/><path d="M82 142 Q90 118 98 142Z" fill="#3a2412"/><path d="M60 132 L120 132M70 118 L110 118" stroke="#8a6234" stroke-width="2"/>`;}
  else if(era==='yayoi'){s=base('#ffe2a6','#fff8e2','#edd066','#c49a34')+`<path d="M0 134 Q80 96 170 126 Q260 92 400 128 V134Z" fill="#b5cc84"/>`+cloud(90,40)+ground;
    for(let y=150;y<260;y+=18)s+=`<path d="M0 ${y} H400" stroke="#b08a2a" stroke-width="2" opacity=".5"/>`;
    s+=`<path d="M286 138 v-26M334 138 v-26" stroke="#6b4426" stroke-width="5"/><rect x="278" y="92" width="64" height="22" fill="#b98a52" stroke="#5a3a1a" stroke-width="2"/><path d="M268 94 L310 60 L352 94Z" fill="#d8b46a" stroke="#5a3a1a" stroke-width="2"/><path d="M296 138 L304 114" stroke="#6b4426" stroke-width="3"/>`;}
  else if(era==='kofun'){s=base('#93cdf4','#e6f5fd','#93d36c','#56a244')+cloud(60,40)+cloud(250,28,1.2)+`<path d="M0 134 Q120 110 400 128 V134Z" fill="#7fb8a0"/>`+ground
    +`<ellipse cx="190" cy="140" rx="150" ry="22" fill="#6fb7e6" stroke="#3f7fb0" stroke-width="2"/><path d="M196 118 L318 104 L318 142 L196 142Z" fill="#4f9a4a"/><ellipse cx="140" cy="126" rx="76" ry="30" fill="#4f9a4a"/><ellipse cx="140" cy="118" rx="50" ry="18" fill="#62b05a"/>`;}
  else if(era==='asuka'){s=base('#ff9f78','#ffe9c4','#a3cf80','#659c50')+`<circle cx="110" cy="96" r="30" fill="#fff4c8" opacity=".9"/><path d="M0 134 Q70 84 160 122 Q240 78 320 118 Q360 100 400 116 V134Z" fill="#a98ab0"/><path d="M0 134 Q120 108 220 128 Q320 110 400 130 V134Z" fill="#84699a"/>`;
    for(let i=0;i<5;i++){const y=128-i*18,w=34-i*5;s+=`<rect x="${310-w+9}" y="${y-10}" width="${(w-9)*2}" height="12" fill="#5a476a"/><path d="M${310-w} ${y-9} Q310 ${y-20} ${310+w} ${y-9} L${310+w-6} ${y-14} L${310-w+6} ${y-14}Z" fill="#3a2c4a"/>`;}
    s+=`<path d="M310 30 v-18" stroke="#3a2c4a" stroke-width="3"/>`+ground;}
  else if(era==='nara'){s=base('#86caf4','#eef9ff','#eedcaa','#cfb87c')+cloud(80,30)+cloud(320,44,.9)+`<path d="M0 134 Q200 112 400 134Z" fill="#9cc48a"/>`+ground
    +`<path d="M150 260 L186 134 L214 134 L250 260Z" fill="#f6ecc8" opacity=".8"/><rect x="70" y="100" width="260" height="38" fill="#fbf6ea" stroke="#5a3a1a" stroke-width="2"/>`;
    for(let x=78;x<330;x+=28)s+=`<rect x="${x}" y="100" width="6" height="38" fill="#d8402c"/>`;
    s+=`<path d="M52 102 Q66 92 90 74 L310 74 Q334 92 348 102Z" fill="#6f7a90" stroke="#2f3646" stroke-width="2"/><circle cx="92" cy="72" r="4" fill="#f6c945"/><circle cx="308" cy="72" r="4" fill="#f6c945"/>`;}
  else if(era==='chiri'){s=base('#8fd0f5','#eaf7ff','#9ad86a','#5aa646')+cloud(70,34)+cloud(300,50,.9)
    +`<path d="M120 134 Q170 60 196 34 Q204 28 212 34 Q240 62 290 134Z" fill="#6f84c8"/><path d="M196 34 Q204 28 212 34 L224 52 L214 46 L206 56 L198 46 L184 54Z" fill="#fff"/><path d="M0 134 Q60 108 140 128 Q260 112 400 130 V134Z" fill="#7fb8a0"/>`+ground
    +`<path d="M0 200 Q200 170 400 205 V260 H0Z" fill="#6fb7e6" opacity=".9"/><path d="M40 160 h60M150 150 h70M260 162 h60M330 150 h50" stroke="#e9c85a" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;}
  else if(era==='yuki'){s=base('#bfe0f8','#f4fbff','#ffffff','#d8e8f4')+cloud(80,30)+`<path d="M0 134 L70 60 L130 120 L200 44 L280 122 L340 70 L400 134Z" fill="#9ab8d8"/><path d="M200 44 L224 72 L210 66 L200 78 L188 66 L176 72Z M70 60 L88 80 L72 76 L58 82Z M340 70 L358 90 L342 84 L326 92Z" fill="#fff"/>`+ground;
    for(let i=0;i<7;i++)s+=`<path d="M${30+i*56} 150 l-14 26 h28Z M${30+i*56} 138 l-10 18 h20Z" fill="#3f8a5a"/><path d="M${30+i*56} 138 l-6 10 h12Z" fill="#fff"/>`;
    for(let i=0;i<24;i++)s+=`<circle cx="${(i*67)%400}" cy="${(i*41)%130}" r="2" fill="#fff"/>`;}
  else if(era==='kamakura'){s=base('#8fd0f5','#eaf7ff','#e8d8a8','#c8b47c')+cloud(70,30)+cloud(320,44,.9)+`<path d="M0 134 Q80 96 170 120 Q280 90 400 126 V134Z" fill="#5a9a6a"/>`+ground
    +`<path d="M0 196 Q100 180 200 196 Q300 212 400 192 V260 H0Z" fill="#6fb7e6"/><path d="M0 204 q25 -8 50 0 q25 8 50 0 q25 -8 50 0" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>`
    +`<path d="M250 136 Q246 112 262 108 H318 Q334 112 330 136Z" fill="#6aa890" stroke="#33524a" stroke-width="2"/><path d="M270 96 Q268 70 290 70 Q312 70 310 96 Q310 110 290 110 Q270 110 270 96Z" fill="#6aa890" stroke="#33524a" stroke-width="2"/><circle cx="290" cy="68" r="5" fill="#33524a"/>`
    +`<path d="M60 136 v-30M110 136 v-30" stroke="#d8402c" stroke-width="6"/><path d="M48 106 Q85 96 122 106" fill="none" stroke="#d8402c" stroke-width="7"/><path d="M58 116 H112" stroke="#d8402c" stroke-width="5"/>`;}
  else if(era==='muromachi'){s=base('#ffc890','#fff0d8','#8fc86a','#5a9a46')+`<circle cx="330" cy="50" r="24" fill="#fff6c8"/><path d="M0 134 Q100 100 200 124 Q300 96 400 128 V134Z" fill="#6aa870"/>`+ground
    +`<ellipse cx="200" cy="200" rx="190" ry="44" fill="#6fb7e6"/><rect x="150" y="96" width="100" height="40" fill="#f6c945" stroke="#8a6a10" stroke-width="2"/><path d="M136 98 Q200 84 264 98 L250 88 H150Z" fill="#5a4a3a"/><rect x="164" y="62" width="72" height="28" fill="#f6c945" stroke="#8a6a10" stroke-width="2"/><path d="M152 64 Q200 50 248 64 L236 54 H164Z" fill="#5a4a3a"/><path d="M200 54 v-14" stroke="#8a6a10" stroke-width="3"/><circle cx="200" cy="38" r="4" fill="#f6c945"/>`
    +`<rect x="160" y="176" width="80" height="26" fill="#f6c945" opacity=".35"/><path d="M40 136 v-34" stroke="#6b4426" stroke-width="6"/><ellipse cx="40" cy="92" rx="26" ry="16" fill="#2f7a3f"/><ellipse cx="60" cy="104" rx="18" ry="10" fill="#3f9450"/>`;}
  else if(era==='showa'){s=base('#7ab8f0','#e8f4ff','#b8b8b0','#8a8a84')+cloud(70,34)+cloud(300,28,.9);
    for(let x=0;x<400;x+=40)s+=`<rect x="${x}" y="${84+(x%3)*10}" width="34" height="${52-(x%3)*10}" fill="${['#c8c0b0','#a8b0c0','#d8c8a8'][x%3]}"/>`+[0,1,2].map(r=>`<rect x="${x+6}" y="${92+(x%3)*10+r*12}" width="8" height="7" fill="#fff6c8"/><rect x="${x+20}" y="${92+(x%3)*10+r*12}" width="8" height="7" fill="#fff6c8"/>`).join('');
    s+=`<path d="M200 6 V30" stroke="#d8301c" stroke-width="3"/><path d="M196 30 H204 L210 70 H190Z" fill="#e8483a"/><rect x="186" y="66" width="28" height="9" fill="#fff"/><path d="M190 75 H210 L232 136 H216 L200 104 L184 136 H168Z" fill="#e8483a"/>`+ground+`<path d="M0 190 H400" stroke="#fff" stroke-width="4" stroke-dasharray="26 18"/>`;}
  else if(era==='sekai'){s=base('#12204a','#3a5aa0','#5aa66a','#2f7a4a');for(let i=0;i<26;i++)s+=`<circle cx="${(i*83)%400}" cy="${(i*37)%110}" r="${1+i%2*.6}" fill="#fff" opacity=".8"/>`;
    s+=`<circle cx="200" cy="96" r="54" fill="#4a9ae8"/><path d="M168 70 Q186 60 196 74 Q190 92 176 94 Q162 88 168 70Z M212 64 Q236 64 244 86 Q230 92 220 82Z M204 104 Q228 98 240 112 Q232 136 214 140 Q200 124 204 104Z" fill="#6fd06a"/>`+ground
    +[40,90,310,360].map((x,i)=>`<path d="M${x} 140 V96" stroke="#e8e8ee" stroke-width="3"/><rect x="${x}" y="96" width="24" height="15" fill="${['#e8483a','#f6c945','#4a9ae8','#6fd06a'][i]}"/>`).join('');}
  else if(era==='edo'){s=base('#ffd9a0','#fff5e0','#c8b88a','#9a8a5c')+cloud(80,36)+`<path d="M0 134 Q120 110 260 126 Q340 116 400 128 V134Z" fill="#a9b88a"/>`
    +`<path d="M270 134 L282 96 H338 L350 134Z" fill="#8c867a"/><rect x="288" y="74" width="44" height="24" fill="#fbf8f0"/><path d="M278 78 Q290 70 300 62 H320 Q330 70 342 78Z" fill="#3a4050"/><rect x="298" y="50" width="24" height="14" fill="#fbf8f0"/><path d="M290 54 Q300 48 306 40 H314 Q320 48 330 54Z" fill="#3a4050"/>`;
    for(let x=10;x<250;x+=46)s+=`<rect x="${x}" y="112" width="38" height="24" fill="#f4ead2"/><path d="M${x-5} 114 L${x+19} 98 L${x+43} 114Z" fill="#4a5060"/>`;
    s+=ground+`<path d="M160 260 L186 134 H214 L240 260Z" fill="#e6d8a8" opacity=".8"/>`;}
  else if(era==='kindai'){s=base('#a8c8e8','#f2f0e8','#b8b0a4','#8a8478')+cloud(60,30)+`<path d="M330 60 q-6 -14 4 -22 q-2 12 8 14" fill="#d8d8e0" opacity=".8"/>`
    +`<rect x="322" y="62" width="14" height="74" fill="#8a4a3a"/><rect x="20" y="78" width="120" height="58" fill="#a8523a"/><path d="M14 80 H146 L130 62 H30Z" fill="#5a4038"/><rect x="170" y="90" width="130" height="46" fill="#b8644a"/><path d="M164 92 H306 L292 76 H178Z" fill="#5a4038"/>`;
    for(let x=30;x<130;x+=24)s+=`<rect x="${x}" y="92" width="12" height="20" fill="#ffe9a8"/>`;for(let x=182;x<290;x+=24)s+=`<rect x="${x}" y="102" width="12" height="18" fill="#ffe9a8"/>`;
    s+=ground+`<path d="M0 190 H400M0 200 H400" stroke="#5a5450" stroke-width="3"/>`;for(let x=0;x<400;x+=22)s+=`<path d="M${x} 186 v18" stroke="#6b4426" stroke-width="5"/>`;
    s+=`<path d="M356 136 V96" stroke="#26324a" stroke-width="4"/><path d="M348 96 h16 l-3 -14 h-10Z" fill="#fff6a0" stroke="#26324a" stroke-width="2"/>`;}
  else if(era==='kokkai'){s=base('#86c0f4','#f0f8ff','#a8d08a','#6aa456')+cloud(70,30)+cloud(320,40,.9)
    +`<rect x="60" y="96" width="280" height="42" fill="#e6dcc6" stroke="#8c806a" stroke-width="2"/><rect x="160" y="62" width="80" height="76" fill="#e6dcc6" stroke="#8c806a" stroke-width="2"/><path d="M166 62 L174 46 H226 L234 62Z M178 46 L184 32 H216 L222 46Z M188 32 L200 12 L212 32Z" fill="#d6cab0" stroke="#8c806a" stroke-width="2"/>`;
    for(let x=72;x<335;x+=18)if(x<156||x>244)s+=`<rect x="${x}" y="104" width="6" height="30" fill="#b8ac94"/>`;
    s+=ground+`<path d="M150 260 L186 134 H214 L250 260Z" fill="#f2ecd8" opacity=".85"/>`+[[30,120],[370,118]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="22" fill="#e9c85a"/><rect x="${c[0]-3}" y="${c[1]+18}" width="6" height="20" fill="#6b4426"/>`).join('');}
  else{s=base('#191642','#5d4290','#3f6c56','#23443a')+`<circle cx="318" cy="46" r="40" fill="#fff6c8" opacity=".18"/><circle cx="318" cy="46" r="26" fill="#fff6c8"/>`;
    for(let i=0;i<22;i++)s+=`<circle cx="${(i*83)%400}" cy="${(i*37)%100}" r="${1+i%2*.6}" fill="#fff" opacity=".8"/>`;
    s+=`<path d="M0 134 Q100 110 200 126 Q300 108 400 128 V134Z" fill="#2c2458"/><rect x="150" y="104" width="150" height="32" fill="#120f2a"/><path d="M134 106 Q150 96 172 84 L278 84 Q300 96 316 106Z" fill="#0c0a1e"/>`;
    for(let x=160;x<290;x+=22)s+=`<rect x="${x}" y="112" width="12" height="16" fill="#ffd86a" opacity=".9"/>`;
    s+=ground+`<ellipse cx="250" cy="190" rx="130" ry="26" fill="#39479a" opacity=".8"/><ellipse cx="290" cy="188" rx="16" ry="5" fill="#fff6c8" opacity=".6"/><path d="M40 150 Q44 110 36 80" stroke="#3a2412" stroke-width="8" fill="none"/>`
      +[[30,70,26],[58,78,20],[14,88,18],[44,56,18]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#f7b3cf" opacity=".95"/>`).join('');}
  return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">${s.replace(/ID_/g,'u'+(uid++)+'_')}</svg>`;
}

// ---------- 地理・室町〜江戸・近代現代・公民のモンスター ----------
Object.assign(ART,{
mikanbo:()=>rg('b','#ffc24a','#e8741a')+shadow
 +`<ellipse cx="46" cy="108" rx="9" ry="4.5" fill="#c85e12" ${SK}/><ellipse cx="74" cy="108" rx="9" ry="4.5" fill="#c85e12" ${SK}/>`
 +`<ellipse cx="60" cy="68" rx="38" ry="36" fill="${U('b')}" ${SK}/>`
 +`<path d="M60 34 Q44 14 28 24 Q42 38 60 34Z" fill="#5fae4a" ${SK}/><path d="M60 34 V24" stroke="#5a3a1a" stroke-width="4" stroke-linecap="round"/>`
 +[[38,52],[80,50],[86,74],[34,78],[60,96]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.6" fill="#c85e12" opacity=".6"/>`).join('')
 +shine(42,50,11,5)+eye(48,66,7.5,'#7a3a0a')+eye(72,66,7.5,'#7a3a0a')+cheek(38,78)+cheek(82,78)+`<path d="M53 80 q7 8 14 0Z" fill="#c4452c" stroke="${OL}" stroke-width="2"/>`,
byunsen:()=>rg('b','#ffffff','#cfd8e6')+shadow
 +`<path d="M104 60 h10M104 70 h14M104 80 h8" stroke="#9fb3c8" stroke-width="3" stroke-linecap="round"/>`
 +`<path d="M8 74 Q14 46 50 42 H102 Q106 42 106 48 V84 Q106 90 100 90 H22 Q6 88 8 74Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M9 76 Q40 70 106 72 V80 Q40 78 10 82Z" fill="#2f6fd8"/><path d="M24 58 Q34 48 52 48 L52 62 Q36 62 22 66Z" fill="#26324a" ${SK}/>`
 +`<rect x="62" y="50" width="12" height="12" rx="3" fill="#bfe3f5" stroke="${OL}" stroke-width="1.8"/><rect x="80" y="50" width="12" height="12" rx="3" fill="#bfe3f5" stroke="${OL}" stroke-width="1.8"/>`
 +`<circle cx="40" cy="55" r="5" fill="#fff"/><circle cx="39" cy="56" r="2.6" fill="#111"/>`+smile(22,80,4,3)+cheek(34,74,4)
 +`<circle cx="36" cy="94" r="8" fill="#55607a" ${SK}/><circle cx="62" cy="94" r="8" fill="#55607a" ${SK}/><circle cx="88" cy="94" r="8" fill="#55607a" ${SK}/>`+shine(60,46,22,2.5,0),
fujiyaman:()=>rg('b','#8fa8f0','#3f4fa8',50,20)+shadow
 +`<ellipse cx="24" cy="92" rx="16" ry="8" fill="#fff" stroke="${OL}" stroke-width="2"/><ellipse cx="98" cy="88" rx="14" ry="7" fill="#fff" stroke="${OL}" stroke-width="2"/>`
 +`<path d="M10 106 Q34 70 48 24 Q60 16 72 24 Q86 70 110 106Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M48 24 Q60 16 72 24 L80 48 L70 40 L62 52 L54 40 L42 50Z" fill="#fff" ${SK}/>`
 +eye(49,72,7,'#26306a')+eye(71,72,7,'#26306a')+cheek(40,84)+cheek(80,84)+smile(60,84,6,5)+star(100,30,6)+star(16,42,4),
karuderagon:()=>rg('b','#b07a4a','#4a2a16',50,20)+rg('f','#fff09a','#e8341a',50,40)+shadow
 +limb('M92 92 Q116 96 108 70','#6b3d1e',8)+`<path d="M108 70 l-9 -2 5 -8Z" fill="#e8341a" ${SK}/>`
 +`<path d="M24 56 Q8 40 14 22 Q22 36 32 44Z M96 56 Q112 40 106 22 Q98 36 88 44Z" fill="#7a4a26" ${SK}/>`
 +`<path d="M8 108 Q26 70 38 40 H82 Q94 70 112 108Z" fill="${U('b')}" ${SK}/>`
 +`<ellipse cx="60" cy="40" rx="24" ry="9" fill="${U('f')}" ${SK}/><path d="M46 40 Q44 60 50 66 Q52 50 54 42Z M70 42 Q74 58 68 72 Q64 54 64 42Z" fill="#f0751e"/>`
 +`<path d="M50 30 Q44 16 54 8 Q52 20 60 22 Q58 10 68 6 Q64 20 72 30Z" fill="#b8b0a8" opacity=".85" stroke="${OL}" stroke-width="1.6"/>`
 +eye(46,78,7.5,'#e8341a')+eye(74,78,7.5,'#e8341a')+brow(34,66,54,72)+brow(86,66,66,72)
 +`<path d="M46 94 h28 l-4 6 -5 -5 -5 5 -5 -5 -5 5Z" fill="#fff" ${SK}/>`,
chagamaru:()=>rg('b','#5a5a66','#16161e')+shadow
 +`<path d="M36 22 Q32 10 40 6M52 20 Q48 8 56 4" fill="none" stroke="#cfd8e6" stroke-width="3" stroke-linecap="round" opacity=".8"/>`
 +`<path d="M26 50 Q60 0 94 50" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M26 50 Q60 0 94 50" fill="none" stroke="#8a8a96" stroke-width="3.5" stroke-linecap="round"/>`
 +`<path d="M22 66 Q4 60 8 46 L18 50 Q18 58 26 60Z" fill="#3a3a46" ${SK}/>`
 +`<ellipse cx="46" cy="108" rx="9" ry="4.5" fill="#16161e" ${SK}/><ellipse cx="76" cy="108" rx="9" ry="4.5" fill="#16161e" ${SK}/>`
 +`<ellipse cx="60" cy="74" rx="40" ry="32" fill="${U('b')}" ${SK}/><ellipse cx="60" cy="46" rx="24" ry="7" fill="#3a3a46" ${SK}/><circle cx="60" cy="39" r="5" fill="#c9972e" ${SK}/>`
 +`<path d="M24 76 Q60 86 96 76" fill="none" stroke="#000" stroke-width="2" opacity=".5"/>`
 +shine(40,62,10,4)+eye(48,72,7,'#c9972e')+eye(72,72,7,'#c9972e')+cheek(38,84)+cheek(82,84)+smile(60,86,6,5),
kobanko:()=>rg('b','#fff0a0','#d8a020')+shadow
 +limb('M34 72 q-12 2 -14 12','#d8a020',4)+limb('M86 72 q12 2 14 12','#d8a020',4)+limb('M48 98 v10','#d8a020',4)+limb('M72 98 v10','#d8a020',4)
 +`<ellipse cx="60" cy="60" rx="30" ry="44" fill="${U('b')}" ${SK}/><ellipse cx="60" cy="60" rx="24" ry="38" fill="none" stroke="#b8860b" stroke-width="1.6"/>`
 +[30,38,84,92].map(y=>`<path d="M${44+Math.abs(61-y)/4} ${y} H${76-Math.abs(61-y)/4}" stroke="#b8860b" stroke-width="2" stroke-linecap="round"/>`).join('')
 +shine(46,34,8,4)+eye(50,56,6.5,'#7a5a0a')+eye(70,56,6.5,'#7a5a0a')+cheek(42,66,4)+cheek(78,66,4)+smile(60,68,5,4)+star(98,28,6),
kabukitsune:()=>rg('b','#ffffff','#e2dccf')+rg('k','#7a4ab8','#3a1f6a')+shadow
 +`<path d="M82 98 Q114 100 108 62 Q98 70 92 84Z" fill="${U('b')}" ${SK}/><path d="M108 62 Q104 70 100 74 L110 76Z" fill="#d8402c"/>`
 +`<path d="M32 108 Q36 64 60 64 Q84 64 88 108Z" fill="${U('k')}" ${SK}/><path d="M46 70 L60 90 L74 70" fill="none" stroke="#f6c945" stroke-width="5"/>`
 +`<path d="M34 36 L26 4 L52 22Z M86 36 L94 4 L68 22Z" fill="${U('b')}" ${SK}/><path d="M35 28 L31 13 L45 22Z M85 28 L89 13 L75 22Z" fill="#d8402c"/>`
 +`<path d="M32 40 Q34 22 60 22 Q86 22 88 40 Q84 62 60 70 Q36 62 32 40Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M36 38 Q46 34 52 44M84 38 Q74 34 68 44M40 52 Q46 50 50 54M80 52 Q74 50 70 54M56 26 Q60 34 64 26" fill="none" stroke="#d8402c" stroke-width="3.2" stroke-linecap="round"/>`
 +eye(48,46,5.5,'#3a1f6a')+eye(72,46,5.5,'#3a1f6a')+`<ellipse cx="60" cy="58" rx="3.4" ry="2.6" fill="${OL}"/><path d="M54 63 q3 3 6 0 q3 3 6 0" fill="none" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>`,
tenshukaku:()=>rg('b','#b8b0a2','#5e574c',50,10)+rg('r','#6a7488','#2a3040',50,0)+shadow
 +limb('M40 96 v12','#5e574c',7)+limb('M80 96 v12','#5e574c',7)
 +`<path d="M14 100 L26 70 H94 L106 100Z" fill="${U('b')}" ${SK}/><path d="M22 84 H98M30 76 v8M46 84 v16M62 76 v8M78 84 v16M92 76 v8" stroke="#4a443a" stroke-width="1.6"/>`
 +`<rect x="30" y="50" width="60" height="22" fill="#fbf8f0" ${SK}/><path d="M18 54 Q24 50 34 42 H86 Q96 50 102 54 Q60 60 18 54Z" fill="${U('r')}" ${SK}/>`
 +`<rect x="40" y="26" width="40" height="18" fill="#fbf8f0" ${SK}/><path d="M30 30 Q36 26 46 16 H74 Q84 26 90 30 Q60 36 30 30Z" fill="${U('r')}" ${SK}/>`
 +`<path d="M46 16 Q42 6 50 6 Q48 12 52 16Z M74 16 Q78 6 70 6 Q72 12 68 16Z" fill="#f6c945" ${SK}/>`
 +`<g class="bl" style="transform-origin:60px 62px"><path d="M38 58 L54 61 L52 68 L38 66Z" fill="#ffe46a" stroke="${OL}" stroke-width="2"/><path d="M82 58 L66 61 L68 68 L82 66Z" fill="#ffe46a" stroke="${OL}" stroke-width="2"/><circle cx="46" cy="63" r="2.6" fill="#111"/><circle cx="74" cy="63" r="2.6" fill="#111"/></g>`
 +`<rect x="52" y="84" width="16" height="16" fill="#2a160a" ${SK}/>`,
akarito:()=>rg('b','#fff6b0','#f0b020',50,50)+shadow
 +`<circle class="glow" cx="60" cy="40" r="34" fill="#fff6a0" opacity=".45"/>`
 +`<path d="M44 108 H76 L70 98 H50Z" fill="#26324a" ${SK}/><rect x="55" y="62" width="10" height="38" fill="#3a4a66" ${SK}/><path d="M48 70 H72" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`
 +`<path d="M38 22 L44 62 H76 L82 22Z" fill="${U('b')}" ${SK}/><path d="M32 22 H88 L78 10 H42Z" fill="#26324a" ${SK}/><circle cx="60" cy="7" r="4" fill="#26324a" ${SK}/><path d="M60 22 V62" stroke="${OL}" stroke-width="1.5" opacity=".4"/>`
 +eye(51,38,6,'#b86a00')+eye(69,38,6,'#b86a00')+cheek(45,48,4)+cheek(75,48,4)+smile(60,50,5,4),
posuton:()=>rg('b','#f0503a','#a81c10')+shadow
 +`<ellipse cx="48" cy="108" rx="9" ry="4.5" fill="#7a1408" ${SK}/><ellipse cx="72" cy="108" rx="9" ry="4.5" fill="#7a1408" ${SK}/>`
 +`<rect x="30" y="34" width="60" height="70" rx="8" fill="${U('b')}" ${SK}/><path d="M26 38 Q60 2 94 38Z" fill="#c8301c" ${SK}/><rect x="24" y="36" width="72" height="8" rx="4" fill="#a81c10" ${SK}/>`
 +`<rect x="40" y="50" width="40" height="7" rx="3" fill="#2a0a06" ${SK}/><path d="M30 88 H90" stroke="#7a1408" stroke-width="2.5"/>`
 +`<path d="M52 92 H68M54 97 H66M60 97 V104" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`
 +shine(42,46,5,2.5,0)+eye(48,70,6.5,'#3a0a04')+eye(72,70,6.5,'#3a0a04')+cheek(40,80,4)+cheek(80,80,4)+smile(60,80,5,4),
rajion:()=>rg('b','#c48a52','#6a3c18')+shadow
 +`<path d="M78 24 L98 4" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/><circle cx="98" cy="4" r="3.5" fill="#d8402c" stroke="${OL}" stroke-width="1.5"/>`
 +`<ellipse cx="40" cy="108" rx="9" ry="4" fill="#4a2a10" ${SK}/><ellipse cx="80" cy="108" rx="9" ry="4" fill="#4a2a10" ${SK}/>`
 +`<path d="M18 104 V52 Q18 22 60 22 Q102 22 102 52 V104Z" fill="${U('b')}" ${SK}/>`
 +`<circle cx="60" cy="54" r="22" fill="#f1dfc0" ${SK}/><path d="M42 46 H78M40 54 H80M42 62 H78M50 38 H70M50 70 H70" stroke="#b48a52" stroke-width="2.2" stroke-linecap="round"/>`
 +`<circle cx="38" cy="90" r="8" fill="#f6c945" ${SK}/><circle cx="82" cy="90" r="8" fill="#f6c945" ${SK}/><circle cx="38" cy="90" r="3" fill="#111"/><circle cx="82" cy="90" r="3" fill="#111"/>`
 +smile(60,92,6,5)+`<path d="M8 30 q4 -8 8 0 v10 M10 40 a3 3 0 1 1 -1 -1" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`+shine(34,36,8,3),
kuroganego:()=>rg('b','#5a5a66','#101016')+shadow
 +`<path d="M44 20 Q36 6 48 2 Q46 10 56 8 Q52 16 60 16" fill="#d8d8e0" stroke="${OL}" stroke-width="1.8" opacity=".9"/>`
 +`<rect x="48" y="14" width="24" height="18" rx="3" fill="#26262e" ${SK}/><rect x="44" y="10" width="32" height="7" rx="3" fill="#16161e" ${SK}/>`
 +`<circle cx="22" cy="96" r="13" fill="#3a3a46" ${SK}/><circle cx="98" cy="96" r="13" fill="#3a3a46" ${SK}/><circle cx="22" cy="96" r="5" fill="#d8402c"/><circle cx="98" cy="96" r="5" fill="#d8402c"/>`
 +`<circle cx="60" cy="62" r="38" fill="${U('b')}" ${SK}/><circle cx="60" cy="62" r="30" fill="none" stroke="#8a8a96" stroke-width="2"/>`
 +`<circle cx="60" cy="30" r="7" fill="#fff6a0" ${SK}/><path d="M24 102 H96 L104 112 H16Z" fill="#d8402c" ${SK}/><path d="M34 102 L30 112M48 102 L46 112M60 102 V112M72 102 L74 112M86 102 L90 112" stroke="${OL}" stroke-width="1.6"/>`
 +`<rect x="50" y="84" width="20" height="9" rx="2" fill="#f6c945" ${SK}/>`
 +eye(46,58,8,'#e8341a')+eye(74,58,8,'#e8341a')+brow(34,46,54,52)+brow(86,46,66,52)+`<path d="M50 74 q10 -6 20 0" fill="none" stroke="#d8d8e0" stroke-width="3" stroke-linecap="round"/>`+shine(38,42,8,3),
hyobako:()=>rg('b','#e8eef6','#8f9db4')+shadow
 +limb('M40 96 v12','#6a7890',6)+limb('M80 96 v12','#6a7890',6)
 +`<rect x="48" y="10" width="26" height="30" rx="2" fill="#fff" ${SK} transform="rotate(8 60 26)"/><path d="M54 18 h14M54 25 h14" stroke="#9fb3c8" stroke-width="2" transform="rotate(8 60 26)"/>`
 +`<rect x="20" y="40" width="80" height="60" rx="6" fill="${U('b')}" ${SK}/><path d="M16 44 H104 V36 Q104 32 100 32 H20 Q16 32 16 36Z" fill="#6a7890" ${SK}/><rect x="42" y="35" width="36" height="5" rx="2" fill="#1a2030"/>`
 +`<rect x="52" y="78" width="16" height="14" rx="3" fill="#f6c945" ${SK}/><path d="M56 78 v-4 a4 4 0 0 1 8 0 v4" fill="none" stroke="${OL}" stroke-width="2.4"/>`
 +shine(34,52,8,3,0)+eye(44,60,7,'#2a4a8a')+eye(76,60,7,'#2a4a8a')+cheek(34,72,4)+cheek(86,72,4)+smile(60,70,5,4),
kenpon:()=>rg('b','#4a78d8','#1c3a8a')+shadow
 +`<ellipse cx="46" cy="108" rx="9" ry="4.5" fill="#12265a" ${SK}/><ellipse cx="76" cy="108" rx="9" ry="4.5" fill="#12265a" ${SK}/>`
 +`<path d="M28 20 H88 Q94 20 94 26 V104 H34 Q28 104 28 98Z" fill="#fbf8f0" ${SK}/><path d="M26 16 H84 Q90 16 90 22 V100 H32 Q26 100 26 94Z" fill="${U('b')}" ${SK}/>`
 +`<path d="M36 16 V100" stroke="#12265a" stroke-width="2.4"/><path d="M70 100 V116 L76 110 L82 116 V100" fill="#d8402c" ${SK}/>`
 +`<circle cx="63" cy="36" r="9" fill="#f6c945" ${SK}/><path d="M63 30 v12M57 36 h12" stroke="#b8860b" stroke-width="2"/>`
 +shine(48,26,7,2.5,0)+eye(53,62,7,'#12265a')+eye(74,62,7,'#12265a')+cheek(45,74,4)+cheek(82,74,4)+smile(63,76,6,5),
tenbinba:()=>rg('b','#fff0a0','#c9972e')+shadow
 +`<path d="M36 108 H84 L78 98 H42Z" fill="#b8860b" ${SK}/><rect x="54" y="40" width="12" height="60" rx="5" fill="${U('b')}" ${SK}/>`
 +`<path d="M14 34 H106" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><path d="M14 34 H106" stroke="#f6c945" stroke-width="4" stroke-linecap="round"/>`
 +`<path d="M20 36 L10 62M20 36 L30 62M100 36 L90 62M100 36 L110 62" stroke="${OL}" stroke-width="2" fill="none"/>`
 +`<path d="M6 62 H34 Q32 76 20 76 Q8 76 6 62Z" fill="${U('b')}" ${SK}/><path d="M86 62 H114 Q112 76 100 76 Q88 76 86 62Z" fill="${U('b')}" ${SK}/>`
 +`<circle cx="60" cy="34" r="16" fill="${U('b')}" ${SK}/>`+shine(54,26,5,2.5)+eye(54,33,5,'#7a5a0a')+eye(67,33,5,'#7a5a0a')+smile(60,41,4,3)+star(60,10,6),
gijidon:()=>rg('b','#e6dcc6','#8c806a',50,10)+shadow
 +limb('M34 98 v10','#8c806a',7)+limb('M86 98 v10','#8c806a',7)
 +`<rect x="6" y="64" width="108" height="36" rx="3" fill="${U('b')}" ${SK}/><path d="M6 72 H114" stroke="#6a604e" stroke-width="2"/>`
 +[14,24,34,86,96,106].map(x=>`<path d="M${x} 76 V96" stroke="#6a604e" stroke-width="3" stroke-linecap="round"/>`).join('')
 +`<rect x="40" y="40" width="40" height="60" fill="${U('b')}" ${SK}/><path d="M44 40 L48 30 H72 L76 40Z M50 30 L53 21 H67 L70 30Z M55 21 L60 8 L65 21Z" fill="#d6cab0" ${SK}/>`
 +`<g class="bl" style="transform-origin:60px 58px"><path d="M44 52 L57 56 L55 64 L44 62Z" fill="#ffe46a" stroke="${OL}" stroke-width="2"/><path d="M76 52 L63 56 L65 64 L76 62Z" fill="#ffe46a" stroke="${OL}" stroke-width="2"/><circle cx="51" cy="58.5" r="2.4" fill="#111"/><circle cx="69" cy="58.5" r="2.4" fill="#111"/></g>`
 +`<path d="M50 100 V82 Q60 72 70 82 V100Z" fill="#2a160a" ${SK}/><path d="M60 78 V100" stroke="#6a604e" stroke-width="2"/>`,
});
