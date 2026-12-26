// ================= とっくん道場：問題を 道場に 分ける =================
const DJ_ERA=[['e_jomon','旧石器・縄文',-99999,-300],['e_yayoi','弥生',-300,300],['e_kofun','古墳',300,593],['e_asuka','飛鳥',593,710],['e_nara','奈良',710,794],['e_heian','平安',794,1185],['e_kamakura','鎌倉',1185,1333],['e_muromachi','室町',1333,1467],['e_sengoku','戦国',1467,1573],['e_azuchi','安土桃山',1573,1603],['e_edo','江戸',1603,1853],['e_bakumatsu','幕末',1853,1868],['e_meiji','明治',1868,1912],['e_taisho','大正',1912,1926],['e_showa','昭和（戦前・戦中）',1926,1945],['e_sengo','戦後・現代',1945,99999]];
const DJ_PRE={aj:'e_jomon',ay:'e_yayoi',ak:'e_kofun',aa:'e_asuka',an:'e_nara',ah:'e_heian',am:'e_kamakura',bm:'e_muromachi',bs:'e_sengoku',bn:'e_azuchi',be:'e_edo',bb:'e_bakumatsu',cm:'e_meiji',ct:'e_taisho',cs:'e_showa',cg:'e_sengo'};
const DJ_KW={
 e_jomon:/旧石器|縄文|土偶|貝塚|竪穴|打製石器|磨製石器|岩宿|三内丸山|野尻湖|ナウマン/,
 e_yayoi:/弥生|卑弥呼|邪馬台国|銅鐸|青銅器|高床|吉野ヶ里|登呂|奴国|金印|魏志|稲作.*伝/,
 e_kofun:/古墳|はにわ|埴輪|大和政権|大和朝廷|渡来人|大王|ワカタケル|前方後円|須恵器/,
 e_asuka:/聖徳太子|厩戸|蘇我|冠位十二階|十七条|遣隋使|小野妹子|法隆寺|飛鳥|大化の改新|中大兄|中臣鎌足|天智天皇|天武天皇|壬申の乱|白村江|大宝律令|公地公民|班田収授|藤原京|推古/,
 e_nara:/奈良時代|平城京|聖武|光明皇后|大仏|東大寺|国分寺|鑑真|唐招提寺|行基|墾田永年|三世一身|万葉集|古事記|日本書紀|風土記|正倉院|天平|防人|雑徭|和同開珎|紫香楽/,
 e_heian:/平安|桓武|長岡京|坂上田村麻呂|蝦夷|最澄|空海|天台宗|真言宗|菅原道真|藤原道長|藤原頼通|摂関|摂政.*関白|紫式部|清少納言|源氏物語|枕草子|古今和歌集|紀貫之|土佐日記|国風文化|かな文字|寝殿造|平等院|浄土信仰|平将門|藤原純友|院政|白河上皇|平清盛|保元|平治|日宋貿易|厳島|奥州藤原|中尊寺|源義家|荘園/,
 e_kamakura:/鎌倉|源頼朝|源義経|壇ノ浦|御家人|執権|北条|承久の乱|六波羅|御成敗式目|元寇|文永|弘安|防塁|フビライ|チンギス|御恩|奉公|守護|地頭|問注所|政所|侍所|親鸞|法然|日蓮|道元|栄西|一遍|浄土真宗|浄土宗|臨済宗|曹洞宗|運慶|快慶|金剛力士|平家物語|方丈記|徒然草|新古今|永仁の徳政令|二毛作.*始|定期市/,
 e_muromachi:/室町|足利|建武の新政|後醍醐|南北朝|南朝|北朝|金閣|銀閣|勘合|日明貿易|応仁の乱|観阿弥|世阿弥|狂言|雪舟|水墨画|書院造|土一揆|正長|山城の?国一揆|一向一揆|惣|馬借|土倉|酒屋|倭寇|管領|鎌倉府|御伽草子|琉球王国|コシャマイン|東山文化|北山文化/,
 e_sengoku:/戦国大名|小田原|戦国|下剋上|分国法|武田信玄|上杉謙信|川中島|今川|毛利元就|北条早雲|城下町|鉄砲.*伝|種子島|ザビエル|南蛮|キリスト教.*伝|甲州法度/,
 e_azuchi:/織田信長|豊臣秀吉|安土|桃山|楽市|太閤検地|検地|刀狩|長篠|桶狭間|本能寺|明智光秀|朝鮮出兵|文禄|慶長の役|千利休|わび茶|狩野永徳|出雲の阿国|かぶき踊り|バテレン|石見銀山|兵農分離|天正遣欧/,
 e_edo:/江戸|徳川家康|徳川秀忠|徳川家光|徳川綱吉|徳川吉宗|関ヶ原|大阪の陣|幕藩|参勤交代|武家諸法度|禁中並|鎖国|出島|島原|天草|絵踏|踏絵|寺請|享保|寛政|天保の改革|田沼|松平定信|水野忠邦|大塩平八郎|新井白石|生類憐み|元禄|化政|近松|井原西鶴|松尾芭蕉|歌川|葛飾|浮世絵|喜多川|東洲斎|菱川|蘭学|国学|杉田玄白|前野良沢|解体新書|本居宣長|伊能忠敬|シーボルト|寺子屋|藩校|五街道|東海道|蔵屋敷|天下の台所|株仲間|百姓一揆|打ちこわし|千歯こき|備中ぐわ|天領|幕領|朱印船|日本町|山田長政|シャクシャイン|朝鮮通信使|ラクスマン|レザノフ|林子平|異国船打払|間宮林蔵|十返舎|滝沢馬琴|小林一茶|与謝蕪村|川柳|狂歌|目安箱|公事方|上米|五人組|慶安|親藩|譜代|外様|老中|大老|飛脚|北前船|西廻り|東廻り|菱垣|樽廻|新田開発|工場制手工業|問屋制|ききん|二宮尊徳|三都|旗本|御三家|俵屋宗達|尾形光琳|歌舞伎|人形浄瑠璃|オランダ風説書|フェートン|蛮社の獄|渡辺崋山|高野長英/,
 e_bakumatsu:/ペリー|黒船|浦賀|日米和親|日米修好|ハリス|井伊直弼|安政の大獄|桜田門|尊王攘夷|薩長|坂本竜馬|坂本龍馬|大政奉還|王政復古|戊辰|鳥羽.?伏見|徳川慶喜|生麦|薩英|四国艦隊|下関砲撃|吉田松陰|松下村塾|高杉晋作|勝海舟|開国|五稜郭|世直し/,
 e_meiji:/明治|五箇条|五榜|版籍奉還|廃藩置県|地租改正|徴兵令|学制|文明開化|富岡製糸|殖産興業|富国強兵|自由民権|板垣退助|大隈重信|伊藤博文|大日本帝国憲法|欽定憲法|帝国議会|教育勅語|日清戦争|日露戦争|下関条約|ポーツマス|三国干渉|韓国併合|条約改正|陸奥宗光|小村寿太郎|ノルマントン|領事裁判権|関税自主権|八幡製鉄|足尾|田中正造|福沢諭吉|夏目漱石|樋口一葉|森鷗外|野口英世|北里柴三郎|志賀潔|西南戦争|西郷隆盛|大久保利通|木戸孝允|岩倉|津田梅子|屯田兵|樺太.?千島|日英同盟|与謝野晶子|東郷平八郎|立憲改進党|自由党|民撰議院|秩父事件|内閣制度|鹿鳴館|日比谷|義和団|解放令|せんい工業|渋沢栄一|新橋|太陽暦|岡倉天心|黒田清輝|滝廉太郎/,
 e_taisho:/大正|第一次世界大戦|二十一か条|米騒動|原敬|政党内閣|普通選挙法|治安維持法|関東大震災|平塚らいてう|全国水平社|国際連盟|ベルサイユ|パリ講和|ロシア革命|シベリア出兵|吉野作造|民本主義|護憲運動|五.?四運動|三.?一独立|サラエボ|新渡戸稲造|ワシントン会議|市川房枝|芥川|ラジオ放送.*始|満25才/,
 e_showa:/世界恐慌|金融恐慌|満州|五.?一五|二.?二六|犬養毅|日中戦争|盧溝橋|国家総動員|太平洋戦争|真珠湾|学童疎開|集団疎開|原子爆弾|原爆|ポツダム宣言|ヤルタ|日独伊|ニューディール|ブロック経済|ファシズム|ヒトラー|ナチス|沖縄戦|東京大空襲|大政翼賛|配給|勤労動員|学徒出陣|南京|リットン|国際連盟.*脱退|第二次世界大戦|ミッドウェー|玉音/,
 e_sengo:/GHQ|マッカーサー|農地改革|財閥解体|日本国憲法|サンフランシスコ平和|日米安全保障|国際連合|朝鮮戦争|特需|高度経済成長|東京オリンピック|東海道新幹線|公害|四大公害|石油危機|オイルショック|沖縄.*返還|日中共同声明|日中平和友好|日韓基本|日ソ共同宣言|バブル|冷戦|冷たい戦争|ベルリンの壁|マルタ会談|湾岸戦争|PKO|消費税|阪神.?淡路|東日本大震災|EU|ソビエト連邦|ソ連|キューバ危機|ベトナム戦争|非核三原則|佐藤栄作|吉田茂|田中角栄|アジア.?アフリカ会議|第五福竜丸|核拡散|核兵器|中華人民共和国|北方領土|三種の神器|所得倍増|池田勇人|万国博覧会|教育基本法|労働組合法|労働基準法|女性.*参政権.*認|20才以上|アフリカの年|イラク|同時多発|北大西洋|ワルシャワ|38度|拉致|京都議定書|インド.*独立|ガンジー|イラン革命|第四次中東|国民主権|平和主義|基本的人権/};
const DJ_THEME=[
 ['t_bunka',/文化|発見した|ビタミン|オリンピック|万国博覧会|屈葬|ほうむ|書いた|著し|あらわした|えがいた|描いた|よんだ|寺を|寺は|寺の|寺$|院$|堂$|閣$|大仏|仏教|仏像|宗を|宗の|宗$|禅|念仏|神社|物語|随筆|歌集|和歌|俳句|俳人|絵師|絵巻|水墨画|浮世絵|屏風|像は|像$|芸能|能を|能の|能楽|狂言|歌舞伎|かぶき|浄瑠璃|茶の湯|わび茶|文学|学問|蘭学|国学|儒学|小説|作家|建築|教えを|キリスト教|作者|作品|土偶|はにわ|埴輪|銅鐸|土器|古墳|貝塚|遺跡|学校|寺子屋|藩校|新聞|雑誌|ラジオ|テレビ|医学|細菌|黄熱|破傷風|書院造|寝殿造|校倉造|かな文字|漢字|日記|紀行|歴史書|地図を|解体新書|学問のす|古事記|日本書紀|風土記|万葉集|正倉院|金閣|銀閣|法隆寺|東大寺|平等院|中尊寺|日光東照宮|姫路城|天守|庭園|祭り|年中行事|文明開化|洋服|太陽暦|ノーベル/],
 ['t_gaiko',/貿易|条約|遣隋|遣唐|使節|通信使|使いを|使いは|使いとして|外国|開国|来航|鎖国|同盟|元軍|元の|元が|元寇|明と|明の|宋と|宋の|唐の|唐と|隋|魏|漢の|百済|新羅|高句麗|朝鮮|中国|清と|清の|清から|ロシア|アメリカ|イギリス|フランス|ドイツ|オランダ|ポルトガル|スペイン|ソ連|韓国|満州|台湾|琉球|蝦夷地|アイヌ|戦争|の戦い|の乱|の変|の役|事件|講和|国際|占領|出兵|攻め|やぶれ|やぶっ|やぶった|ほろぼ|ほろん|たおし|合戦|空襲|原爆|原子爆弾|賠償|領土|返還|植民地|独立運動|連合国|大戦|会談|宣言を受け|ポツダム|冷戦|冷たい戦争|国連|連盟|渡来|伝来|南蛮|倭寇|反乱|暗殺|革命|出島|日本町|朱印船|勘合|防人|防塁|領事裁判|関税自主|不平等/],
 ['t_kurashi',/土倉|酒屋|高利貸|馬借|農民|農具|農村|百姓|商人|商業|工業|産業|くらし|生活|道具|石器|鉄器|住居|貨幣|銭|お金|小判|定期市|座を|座と|楽市|株仲間|問屋|交通|街道|鉄道|新幹線|工場|製糸|製鉄|ききん|経済|景気|恐慌|公害|米の|米を|稲作|作物|肥料|特産|鉱山|銀山|金山|銅山|漁|綿|絹|生糸|電気|家電|三種の神器|高度経済成長|バブル|石油危機|物価|配給|疎開|人口|城下町|宿場|港町|門前町|飛脚|廻船|航路|蔵屋敷|台所|輸出|輸入|一揆|打ちこわし|米騒動|年貢|二毛作|千歯|備中|新田|地租|小作|労働|財閥|水俣|イタイイタイ|四日市|身分|五人組|町人|武士の生活|むら|惣/]];
const DJ_HITO=/人物|誰|だれ|天皇は|将軍は|首相は|大名は|僧は|作者は|絵師は|思想家|学者は|大臣は|執権は|武将は|歌人は|作家は|医者|医学者|大統領|皇帝は|王は|女王は|総領事|使いは|上皇は|関白は|摂政は|老中は|大老は|浮世絵師|俳人|画家|作曲家|研究者|指導者|司令官|長官|豪族は|皇子|きさき|弟は|子は|人は？|のは誰|者は？|のはだれ/;
const DJ_NOTHITO=/[年世紀時代]$|[県市町村都府国島湾川山城寺宮京港]$|条約|戦争|の乱|の変|の役|法$|令$|制$|文化$|[一揆]$/;
const DJ_GEO=[
 ['g_kigo',q=>q.fig&&q.fig.t==='記号'||/^gk/.test(q.k)||/地図記号/.test(q.q)],
 ['g_map',q=>q.fig&&q.fig.t==='地図'||/^gm/.test(q.k)],
 ['g_ken',q=>/^gc/.test(q.k)||['g01','g02','g11','g12'].includes(q.k)],
 ['g_kiko',q=>['g03','g04'].includes(q.k)],['g_nou',q=>['g05','g06','g07'].includes(q.k)],['g_kou',q=>['g08','g09','g10'].includes(q.k)],
 ['g_sekai',q=>/大陸|首都|運河|砂漠|民族|宗教|[^仏]教|中国|インド|アメリカ|ヨーロッパ|アフリカ|アジア|オーストラリア|ブラジル|ロシア|EU|経線|緯線|経度|緯度|赤道|図法|子午線|時差|日付変更|熱帯|温帯|寒帯|乾燥帯|アルプス|ウラル|ロッキー|アンデス|ヒマラヤ|黄河|長江|ナイル|アマゾン|ミシシッピ|ガンジス|人口.*億|世界|国は|国を|国の|共和国|民国|王国|連邦|海峡|半島.*国|石油|イスラ|ヒンドゥ|カースト|アパルトヘイト|プランテーション|一人っ子|経済特区|グリニッジ|エルニーニョ|セルバ|ポルダー|イヌイット|モンゴル|タイ|台湾|韓国|朝鮮/.test(q.q+q.a)],
 ['g_kiko',q=>/気候|季節風|梅雨|台風|前線|雪|雨|気温|降水|海流|黒潮|親潮|やませ|フェーン|扇状地|三角州|リアス|カルデラ|火山|地震|津波|盆地|平野|山脈|川|湖|地形|干拓|輪中/.test(q.q+q.a)],
 ['g_nou',q=>/米|農|栽培|畑|果|野菜|茶|畜産|酪農|牧|漁|養殖|水あげ|林業|生産量|田植え|稲|特産/.test(q.q+q.a)],
 ['g_kou',q=>/工業|工場|発電|エネルギー|伝統|工芸|製|自動車|鉄鋼|石油化学|貿易|輸出|輸入|新幹線|道路|空港|港|交通|運|キャリアカー|橋/.test(q.q+q.a)],
 ['g_ken',q=>true]];
const DJ_MAPSUB=n=>/川$|湖$|ヶ浦$/.test(n)?'g_kawa':/山$|岳$|山脈$|山地$|高地$|平野$|盆地$|台地$|牧ノ原|^桜島$/.test(n)?'g_yama':/半島$|湾$|海$|海峡$|海岸$|島$|対馬/.test(n)?'g_umi':'g_toshi';
const DJ_CIV=[
 ['p_kenpo',['p01','p02','p03','p22'],/憲法|[^主政]権(?!分立)|自由|平等|義務|人権宣言|記念日|の日|象徴|公共の福祉|バリアフリー|ノーマライ|ユニバーサル|ワイマール|リンカーン|ルソー|ロック|第9条|国事行為|三大原則|国民主権|平和主義/],
 ['p_kokusai',['p15','p16','p17','p18','p20'],/国連|国際|難民|ODA|PKO|EU|環境|温暖化|ユネスコ|ユニセフ|赤十字|BRICS|OECD|湾岸|条約|協定|安全保障|自衛隊|WHO|NGO|サミット|青年海外|核|SDGs|持続可能|メディア|SNS|AI|情報|地震|災害/],
 ['p_naikaku',['p06','p07','p08','p09'],/裁判|内閣|総理|大臣|行政|省|庁|司法|弾劾|審査|三権|モンテスキュー|閣議|総辞職|控訴|上告|検察|弁護|番人/],
 ['p_kokkai',['p04','p05','p21'],/国会|議員|議院|衆議|参議|法律|予算|本会議|委員会|解散|立法|優越|両院|任期|定数|465|248|召集|特別会|臨時会|通常/],
 ['p_senkyo',['p10','p11'],/選挙|投票|知事|市長|地方|条例|住民|請求|リコール|被選挙|世論|政党|与党|野党|マニフェスト|民主主義|代表者|有権者|過半数|3分の|50分の/],
 ['p_zei',['p12','p13','p14','p19'],/税|保険|年金|財政|円|銀行|消費|価格|景気|保障|福祉|公衆衛生|生活保護|介護|少子|高齢|クーリング|製造物|国債|歳入|歳出|インフレ|デフレ|株|企業|労働|会計年度|4月1日|3月31日/]];
function djEraOf(q,KE){
  const k=q.k||'',p=k.replace(/\d+$/,'');
  if(DJ_PRE[p]&&/^[abc][a-z]\d*$/.test(k))return DJ_PRE[p];
  if(KE&&KE[k])return KE[k];
  const t=q.q+' '+q.a;let best=null,bs=0;
  for(const e in DJ_KW){const m=t.match(new RegExp(DJ_KW[e].source,'g'));const s=m?m.length:0;if(s>bs){bs=s;best=e;}}
  const ym=q.y||(/(?:^|[^0-9])(\d{3,4})年/.exec(t)||[])[1];
  if(ym){const y=+ym,e=DJ_ERA.find(e=>y>=e[2]&&y<e[3]),edge=DJ_ERA.some(e=>e[2]===y);if(e&&(!best||(bs<2&&!edge)))return e[0];}
  return best;}
function djThemes(q,names){const t=q.q+' '+q.a;
  if(q.auto||q.y||/何年|西暦|何世紀|何時代/.test(q.q)||/^\d{1,4}年$|世紀$/.test(q.a))return['t_nen'];
  const T=[(DJ_THEME.find(x=>x[1].test(t))||['t_seiji'])[0]];
  if(DJ_HITO.test(q.q)&&!DJ_NOTHITO.test(q.a)||names&&names.has(q.a))T.push('t_hito');
  return T;}
function djClassify(QS,KE){
  const names=new Set(QS.filter(q=>q.set[0]==='h'&&DJ_HITO.test(q.q)&&!DJ_NOTHITO.test(q.a)&&!q.y).map(q=>q.a));
  const M={},byId={};QS.forEach(q=>byId[q.id]=q);const add=(d,q)=>(M[d]||(M[d]=[])).push(q);
  for(const q of QS){
    if(q.set==='g'){let d=DJ_GEO.find(x=>x[1](q))[0];if(d==='g_map')d=DJ_MAPSUB(q.fig?q.fig.v:(q.k||'').slice(2));add(d,q);}
    else if(q.set==='p'){const t=q.q+' '+q.a;const c=DJ_CIV.find(x=>x[1].includes(q.k))||DJ_CIV.find(x=>x[2].test(t))||DJ_CIV[0];add(c[0],q);}
    else{const e=djEraOf(q,KE)||(q.auto&&byId[q.id.slice(0,-1)]?djEraOf(byId[q.id.slice(0,-1)],KE):null);if(e)add(e,q);let T=djThemes(q,names);if(!T.length)T=['t_seiji'];T.forEach(d=>add(d,q));}}
  return M;}

// ================= とっくん道場：道場・師範・しくみ =================
const DJ_KE={"k01":"e_jomon","k02":"e_jomon","k03":"e_jomon","k04":"e_yayoi","k05":"e_yayoi","k06":"e_yayoi","k07":"e_yayoi","k08":"e_kofun","k09":"e_kofun","k10":"e_asuka","k11":"e_asuka","k12":"e_asuka","k13":"e_asuka","k14":"e_asuka","k15":"e_asuka","k16":"e_nara","k17":"e_nara","k18":"e_nara","k19":"e_nara","k20":"e_nara","k21":"e_heian","k22":"e_heian","k23":"e_heian","k24":"e_heian","k25":"e_heian","k26":"e_heian","k27":"e_heian","k28":"e_heian","k29":"e_heian","k30":"e_kamakura","k31":"e_heian","k32":"e_kamakura","k33":"e_kamakura","k34":"e_kamakura","k35":"e_kamakura","k36":"e_kamakura","k37":"e_kamakura","k38":"e_muromachi","k39":"e_muromachi","k40":"e_muromachi","k41":"e_muromachi","k42":"e_muromachi","k43":"e_muromachi","k44":"e_sengoku","k46":"e_azuchi","k47":"e_azuchi","k48":"e_azuchi","k49":"e_edo","k52":"e_edo","k53":"e_edo","k54":"e_edo","k55":"e_edo","k56":"e_edo","k57":"e_edo","k58":"e_edo","k59":"e_edo","k60":"e_edo","k61":"e_edo","k62":"e_bakumatsu","k63":"e_bakumatsu","k67":"e_meiji","k68":"e_meiji","k69":"e_meiji","k70":"e_meiji","k71":"e_meiji","k72":"e_meiji","k73":"e_meiji","k74":"e_meiji","k75":"e_meiji","k76":"e_meiji","k81":"e_taisho","k82":"e_taisho","k83":"e_taisho","k84":"e_taisho","k86":"e_showa","k87":"e_showa","k88":"e_showa","k89":"e_showa","k92":"e_sengo","k93":"e_sengo","k94":"e_sengo","k95":"e_sengo","k96":"e_sengo","k97":"e_sengo"};
const DJ_GRP=[['g','地理'],['he','歴史・時代'],['ht','歴史・テーマ'],['p','公民']];
const DOJOS=[
 {id:'g_kawa',g:'g',nm:'川・湖',pl:'新潟県',ms:'ナガレ',hi:'川の ながれを\n読めるかな？'},
 {id:'g_yama',g:'g',nm:'山・平野',pl:'長野県',ms:'ミネ',hi:'山も 平野も\nぜんぶ のぼるぞ！'},
 {id:'g_umi',g:'g',nm:'半島・湾・島',pl:'長崎県',ms:'ミサキ',hi:'海の かたちを\nおぼえよう！'},
 {id:'g_toshi',g:'g',nm:'都市・工業地帯',pl:'愛知県',ms:'タクミ',hi:'ものづくりの 町を\nあんないするぞ！'},
 {id:'g_ken',g:'g',nm:'都道府県',pl:'東京都',ms:'ハヤテ',hi:'47都道府県、\nひとっとびだ！'},
 {id:'g_kiko',g:'g',nm:'気候・地形',pl:'沖縄県',ms:'ソラ',hi:'きょうの 天気は\nとっくん日和！'},
 {id:'g_nou',g:'g',nm:'農業・水産',pl:'北海道',ms:'ミノリ',hi:'とれたての 問題、\nめしあがれ！'},
 {id:'g_kou',g:'g',nm:'工業・エネルギー',pl:'福岡県',ms:'テツ',hi:'鉄は 熱いうちに\n打て！'},
 {id:'g_kigo',g:'g',nm:'地図記号',pl:'茨城県',ms:'ハカル',hi:'この記号、\nなんだか わかる？'},
 {id:'g_sekai',g:'g',nm:'世界',pl:'神奈川県',ms:'ワタル',hi:'世界一周の\n旅に 出よう！'},
 {id:'e_jomon',g:'he',nm:'旧石器・縄文',pl:'青森県',ms:'モリ',hi:'森の めぐみに\nかんしゃ だ！'},
 {id:'e_yayoi',g:'he',nm:'弥生',pl:'佐賀県',ms:'イナ',hi:'米づくりの ムラへ\nようこそ！'},
 {id:'e_kofun',g:'he',nm:'古墳',pl:'大阪府',ms:'タケル',hi:'大王の 力を\n見せてやろう！'},
 {id:'e_asuka',g:'he',nm:'飛鳥',pl:'奈良県',ms:'ミコト',hi:'和を もって\nとうとしと なす。'},
 {id:'e_nara',g:'he',nm:'奈良',pl:'奈良県',ms:'テンピョウ',hi:'あおによし\n奈良の 都へ！'},
 {id:'e_heian',g:'he',nm:'平安',pl:'京都府',ms:'ミヤビ',hi:'みやびな 世界へ\nようこそ。'},
 {id:'e_kamakura',g:'he',nm:'鎌倉',pl:'神奈川県',ms:'ヤブサメ',hi:'いざ 鎌倉！\nかくごは よいか！'},
 {id:'e_muromachi',g:'he',nm:'室町',pl:'京都府',ms:'ボクサイ',hi:'心を しずめて\n答えなさい。'},
 {id:'e_sengoku',g:'he',nm:'戦国',pl:'山梨県',ms:'ライゾウ',hi:'下剋上じゃ！\nかかって まいれ！'},
 {id:'e_azuchi',g:'he',nm:'安土桃山',pl:'滋賀県',ms:'カブキ',hi:'天下統一の\n夢を 見ようぞ！'},
 {id:'e_edo',g:'he',nm:'江戸',pl:'東京都',ms:'オハナ',hi:'お江戸の ことなら\nおまかせ！'},
 {id:'e_bakumatsu',g:'he',nm:'幕末',pl:'山口県',ms:'リョウ',hi:'日本の 夜明けは\n近いぜよ！'},
 {id:'e_meiji',g:'he',nm:'明治',pl:'神奈川県',ms:'ハイカラ',hi:'文明開化の\n音が するね。'},
 {id:'e_taisho',g:'he',nm:'大正',pl:'東京都',ms:'モガ',hi:'モダンに\nいきましょ！'},
 {id:'e_showa',g:'he',nm:'昭和（〜終戦）',pl:'東京都',ms:'マモル',hi:'この時代を\nわすれないで。'},
 {id:'e_sengo',g:'he',nm:'戦後・現代',pl:'東京都',ms:'ヒカリ',hi:'出発進行！\n未来へ むかうよ！'},
 {id:'t_hito',g:'ht',nm:'人物',pl:'島根県',ms:'カタリ',hi:'むかし むかしの\n人の 話じゃ。'},
 {id:'t_nen',g:'ht',nm:'年号',pl:'兵庫県',ms:'トキ',hi:'時間は\nまってくれないよ！'},
 {id:'t_bunka',g:'ht',nm:'文化',pl:'石川県',ms:'イロハ',hi:'美しいものを\nたくさん 見よう。'},
 {id:'t_gaiko',g:'ht',nm:'貿易・外交・戦い',pl:'長崎県',ms:'カイ',hi:'海の むこうへ\n船を 出すぞ！'},
 {id:'t_seiji',g:'ht',nm:'政治・しくみ',pl:'静岡県',ms:'オブギョウ',hi:'しずまれ！\nおさばきの 時間だ。'},
 {id:'t_kurashi',g:'ht',nm:'くらし・産業',pl:'大阪府',ms:'アキンド',hi:'もうかりまっか？\n問題 いきまっせ！'},
 {id:'p_kenpo',g:'p',nm:'憲法・人権',pl:'東京都',ms:'ノリ',hi:'みんなの 権利を\n学びましょう。'},
 {id:'p_kokkai',g:'p',nm:'国会',pl:'東京都',ms:'ギイン',hi:'これより\n会議を はじめます。'},
 {id:'p_naikaku',g:'p',nm:'内閣・裁判所',pl:'東京都',ms:'サバキ',hi:'静粛に。\n開廷します。'},
 {id:'p_senkyo',g:'p',nm:'選挙・地方自治',pl:'高知県',ms:'イッピョウ',hi:'きよき 一票を\nおねがいします！'},
 {id:'p_zei',g:'p',nm:'税・くらしの経済',pl:'大阪府',ms:'カンジョウ',hi:'お金の ながれ、\n計算できる？'},
 {id:'p_kokusai',g:'p',nm:'国際・環境',pl:'京都府',ms:'アース',hi:'地球の 未来を\nいっしょに 考えよう。'}];
const DJ_BY=Object.fromEntries(DOJOS.map(d=>[d.id,d]));
let djC=null,djTab='g',djBack=null;
function djMap(){if(!djC||djC.qs!==QS){const M=djClassify(QS,DJ_KE),of={};for(const d in M)for(const q of M[d])(of[q.id]||(of[q.id]=[])).push(d);djC={qs:QS,M,of};}return djC;}
const djQ=id=>djMap().M[id]||[];
const djR=id=>{S.dojo=S.dojo||{};return S.dojo[id]||(S.dojo[id]={s:0});};
// 道場ごとの せいせき（ぼうけん・とっくん ぜんぶの記録から）
function djStat(id){let n=0,ok=0,seen=0,weak=0;const qs=djQ(id);for(const q of qs){const r=S.rec[q.id];if(r&&r.n){n+=r.n;ok+=r.ok||0;seen++;if(r.lastOk===false)weak++;}}
  const rate=n?ok/n:null;return{all:qs.length,n,ok,seen,weak,rate,lv:n<10?'':rate<.7?'bad':rate>=.85?'good':'mid'};}
// 挑戦状：★をとった道場に、新しい問題が入った／10日たった とき（まちがえたときは djMiss）
function djScan(){if(!QS.some(isP))return djLetters();for(const d of DOJOS){const r=djR(d.id),tk=djQ(d.id).filter(isP).length;
    if(r.tk==null)r.tk=tk;
    if(r.s>=1&&!r.ch){if(tk>r.tk){r.ch=1;r.cw='new';}else if(r.cd&&dayNum()-r.cd>=10){r.ch=1;r.cw='old';}}
    r.tk=tk;}
  return djLetters();}
const djLetters=()=>DOJOS.filter(d=>S.dojo&&S.dojo[d.id]&&S.dojo[d.id].ch).length;
function djMiss(q,except){const a=djMap().of[q.id]||[];for(const d of a){if(d===except)continue;const r=djR(d);if(r.s>=1&&!r.ch){r.ch=1;r.cw='miss';}}}
const djStars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const djCertOf=g=>{const ds=DOJOS.filter(d=>d.g===g);return ds.every(d=>djR(d.id).s>=3)?(ds.some(d=>djR(d.id).ch)?'silver':'gold'):'';};
const DJ_WHY={new:'新しい 問題が 入ったぞ。',miss:'この道場の 問題を\nまちがえたそうだな。',old:'10日 たった。\nわすれて おらぬか？'};
function djHome(){const b=$('hDojo');if(!b)return;const n=djScan();b.innerHTML='<span class="dji">🥋</span> とっくん道場'+(n?'<span class="djn">✉ 挑戦状 '+n+'通</span>':'<small>にがてを きたえる</small>');b.className='djbtn'+(n?' ch':'');}
// ---------- 道場えらび ----------
function openDojo(tab){mic.close();if(tab)djTab=tab;djScan();drawDojo();show('dojo');music.play('map');}
function djCard(d){const r=djR(d.id),st=djStat(d.id),pc=st.rate==null?'':Math.round(st.rate*100)+'%';
  return `<button class="djc${r.ch?' ch':''}" onclick="djOpen('${d.id}')"><div class="djp">${artSvg('dj_'+d.id)}</div><div class="djt"><b>${d.nm}</b><div class="djs s${r.s||0}">${djStars(r.s||0)}${r.ch?`<span class="djm ch">✉ ${r.lost?'ちょうせん中':'挑戦状'}</span>`:st.lv==='bad'?'<span class="djm bad">にがて</span>':st.lv==='good'?'<span class="djm good">とくい</span>':''}</div>
    <div class="djbar"><i class="${st.lv}" style="width:${st.rate==null?0:Math.max(4,st.rate*100)}%"></i></div><small>${st.n?pc+'（'+st.seen+'/'+st.all+'問）':'まだ（'+st.all+'問）'}</small></div></button>`;}
function drawDojo(){const tabs=[...DJ_GRP,['sc','せいせき']];
  $('djTabs').innerHTML=tabs.map(([k,n])=>{const c=k!=='sc'&&DOJOS.filter(d=>d.g===k&&djR(d.id).ch).length;return `<button class="${djTab===k?'on':''}" onclick="djTab='${k}';drawDojo()">${n}${c?'<i>'+c+'</i>':''}</button>`;}).join('');
  if(djTab==='sc'){drawDjScore();return;}
  const ds=DOJOS.filter(d=>d.g===djTab),gn=DJ_GRP.find(x=>x[0]===djTab)[1],cert=djCertOf(djTab),s3=ds.filter(d=>djR(d.id).s>=3).length,tot=ds.reduce((a,d)=>a+(djR(d.id).s||0),0);
  $('djBody').innerHTML=`<div class="djhead ${cert}">${cert?`<b onclick="djCert('${djTab}')">📜 免許皆伝（${cert==='gold'?'金':'銀：挑戦状が とどいている'}）</b>`:`<b>${gn}の 道場</b>　★ ${tot} / ${ds.length*3}<br><small>ぜんぶ ★3で 免許皆伝（いま ${s3}/${ds.length}）</small>`}</div>
    <div class="djgrid">${ds.map(djCard).join('')}</div>
    <button class="btn small" onclick="djRun('${djTab}','weak')">🎯 ${gn}の にがてだけ 10問</button>`;}
function drawDjScore(){const all=DOJOS.map(d=>({d,st:djStat(d.id),r:djR(d.id)})),worst=all.filter(x=>x.st.n>=10).sort((a,b)=>a.st.rate-b.st.rate).slice(0,3);
  const row=x=>`<button class="djrow" onclick="djOpen('${x.d.id}')"><span class="nm">${x.d.nm}</span><span class="djbar"><i class="${x.st.lv}" style="width:${x.st.rate==null?0:Math.max(3,x.st.rate*100)}%"></i></span><span class="pc">${x.st.rate==null||x.st.n<10?'—':Math.round(x.st.rate*100)+'%'}</span><span class="st s${x.r.s||0}">${djStars(x.r.s||0)}${x.r.ch?'✉':''}</span></button>`;
  $('djBody').innerHTML=`<div class="card"><b>にがて ベスト3</b>${worst.length?worst.map((x,i)=>`<button class="djw" onclick="djOpen('${x.d.id}')">${i+1}　${x.d.nm}道場　<b>${Math.round(x.st.rate*100)}%</b>　いま× ${x.st.weak}問　▶</button>`).join(''):'<div class="note">まだ 記録が 少ないよ（10回 答えると 出る）</div>'}</div>
    <div class="note" style="margin:6px 2px">正解率は ぼうけん＋とっくんの 記録ぜんぶ。<span class="djk good">■</span>とくい 85%〜　<span class="djk mid">■</span>ふつう　<span class="djk bad">■</span>にがて 〜70%　—は 10回みまん</div>`
   +DJ_GRP.map(([g,n])=>{const a=all.filter(x=>x.d.g===g).sort((x,y)=>(x.st.n>=10?x.st.rate:2)-(y.st.n>=10?y.st.rate:2)),N=a.reduce((s,x)=>s+x.st.n,0),O=a.reduce((s,x)=>s+x.st.ok,0);
     return `<div class="zh">${n}${N?'　ぜんたい '+Math.round(O/N*100)+'%':''}</div><div class="card djsc">${a.map(row).join('')}</div>`;}).join('');}
function djOpen(id){const d=DJ_BY[id],r=djR(id),st=djStat(id),n=Math.min(10,st.all);
  $('shIn').innerHTML=`<h1 style="padding-top:2px">${d.nm}道場</h1><div class="note" style="text-align:center">ところ：${d.pl}　／　師範：${d.ms}</div>
   <div class="djbig">${artSvg('dj_'+id)}</div>
   <div class="card djsay">${r.ch?(r.lost?'まだ まだ！\nもういちど かかってこい！':'✉ 挑戦状\n'+(DJ_WHY[r.cw]||DJ_WHY.old)+'\nうでを 見せてみよ！'):d.hi}</div>
   <div class="card" style="font-size:14px;text-align:left"><b class="djs s${r.s||0}" style="font-size:20px">${djStars(r.s||0)}</b>　${r.df?'ぼうえい '+r.df+'回　':''}${r.bo!=null?'ベスト '+r.bo+'問・'+(r.bt||0).toFixed(1)+'秒':''}<br>
     問題 ${st.all}問（出た ${st.seen}問・いま× ${st.weak}問）${st.n?'　正解率 '+Math.round(st.rate*100)+'%':''}<br>
     <span class="note">★1：${Math.ceil(n*.7)}問 せいかい　★2：${Math.ceil(n*.9)}問　★3：ぜんぶ せいかい＋平均3秒以内${r.ch?'<br>挑戦状は '+Math.ceil(n*.7)+'問 せいかいで ぼうえい成功':''}</span></div>
   <button class="btn main" onclick="djRun('${id}','${r.ch?'letter':'keiko'}')">${r.ch?'✉ 挑戦状を うける':'けいこを はじめる'}（10問）</button>
   <button class="btn small" onclick="$('sheet').classList.remove('on')">とじる</button>`;$('sheet').classList.add('on');}
function djCert(g){const gn=DJ_GRP.find(x=>x[0]===g)[1],c=djCertOf(g);if(!c)return;
  $('shIn').innerHTML=`<div class="djcert ${c}"><small>めんきょ かいでん</small><h2>免許皆伝</h2><p>${(typeof USER!=='undefined'&&USER.name)||'あなた'} どの</p><p>${gn}の 道場 ${DOJOS.filter(d=>d.g===g).length}こ ぜんぶで<br>★3を とったことを しょうします</p><small>${(S.djCert||{})[g]||''}　とっくん道場</small></div>
   ${c==='silver'?'<div class="note" style="text-align:center">挑戦状に ぜんぶ かつと、金色に もどるよ</div>':''}<button class="btn small" onclick="$('sheet').classList.remove('on')">とじる</button>`;$('sheet').classList.add('on');}
// ---------- 出題：×だった問題 → まだ出ていない問題 → むかし出た問題 ----------
function djPick(id,mode){let pool=mode==='weak'?DOJOS.filter(d=>d.g===id).flatMap(d=>djQ(d.id)):djQ(id);pool=[...new Map(pool.map(q=>[q.id,q])).values()];
  const rnd=a=>a.map(q=>[Math.random(),q]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),R=q=>S.rec[q.id];
  const A=rnd(pool.filter(q=>R(q)&&R(q).lastOk===false)),B=rnd(pool.filter(q=>!R(q))),C=pool.filter(q=>R(q)&&R(q).lastOk!==false).sort((a,b)=>(R(a).last||0)-(R(b).last||0));
  const order=mode==='weak'?[...A,...rnd(C.filter(q=>R(q).n>=2&&R(q).ok/R(q).n<.6)),...B,...C]
    :mode==='letter'?[...A,...B.filter(isP),...B.filter(q=>!isP(q)),...C]
    :[...A.slice(0,4),...B.slice(0,4),...rnd(C.slice(0,30)),...A.slice(4),...B.slice(4),...C.slice(30)];
  const out=[],ans=new Set(),ks={};
  for(const q of order){if(out.length>=10)break;const a=norm(q.a);if(ans.has(a)||(ks[q.k]||0)>=2||out.includes(q))continue;ans.add(a);ks[q.k]=(ks[q.k]||0)+1;out.push(q);}
  for(const q of order){if(out.length>=10)break;if(!out.includes(q))out.push(q);}
  return rnd(out);}
function djBg(d){const ch=d?d.nm[0]:'特';return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice"><rect width="400" height="150" fill="#f4e6c4"/><rect y="150" width="400" height="110" fill="#c8935a"/>
  ${[0,1,2,3,4,5].map(i=>`<path d="M0 ${168+i*18} H400" stroke="#a8763a" stroke-width="1.6"/>`).join('')}${[40,130,220,310].map((x,i)=>`<path d="M${x+(i%2)*30} 150 V260" stroke="#a8763a" stroke-width="1.2" opacity=".6"/>`).join('')}
  <rect y="142" width="400" height="10" fill="#7a4a22"/><rect width="400" height="14" fill="#7a4a22"/>
  ${[14,306].map(x=>`<g><rect x="${x}" y="30" width="80" height="104" fill="#fffdf4" stroke="#7a4a22" stroke-width="4"/><path d="M${x+27} 30 V134 M${x+54} 30 V134 M${x} 64 H${x+80} M${x} 98 H${x+80}" stroke="#7a4a22" stroke-width="2"/></g>`).join('')}
  <rect x="140" y="30" width="60" height="104" fill="#fffdf4" stroke="#33231a" stroke-width="3"/><rect x="134" y="26" width="72" height="8" rx="3" fill="#7a4a22"/><rect x="134" y="130" width="72" height="8" rx="3" fill="#7a4a22"/>
  <text x="170" y="100" font-size="52" font-weight="700" text-anchor="middle" fill="#33231a" font-family="serif">${ch}</text></svg>`;}
// ---------- とっくん（10問） ----------
async function djRun(id,mode){if(G.loading){alert('Googleから 読みこみ中です。少し待って もう一度 おしてください。');return;}
  const weak=mode==='weak',letter=mode==='letter',d=weak?null:DJ_BY[id],gn=weak?DJ_GRP.find(x=>x[0]===id)[1]:'',qs=djPick(id,mode);let n=qs.length;if(!n)return;
  $('sheet').classList.remove('on');music.init();ensureDay();
  const pid=S.partner,L0=lvInfo(S.exp),ms=weak?'にがて 10問':d.ms,title=weak?gn+'の にがて':d.nm+'道場',aid=weak?'trainer':'dj_'+id;
  let eHp=n,pHp=10,total=0,combo=0,maxCombo=0;const rows=[];
  show('battle');const app=$('app'),iv=document.createElement('div');iv.className='intro';app.appendChild(iv);setTimeout(()=>iv.remove(),950);sfx.appear();music.play(letter?'boss':'battle');
  const eSp=$('eSp'),pSp=$('pSp');$('bg').innerHTML=djBg(d);$('btns').innerHTML='';$('msg').textContent='';$('qbox').style.display='none';$('mbox').style.display='flex';
  eSp.querySelector('.in').innerHTML=weak?artSvg(pid):artSvg(aid);pSp.querySelector('.in').innerHTML=artSvg(pid);
  eSp.className='sprite enemy off';pSp.className='sprite player off';eSp.style.opacity=weak?0:1;eSp.style.transform='';$('scroll').className='';$('combo').className='';
  $('eName').textContent=weak?'にがて':d.ms;$('eType').textContent='';$('eTag').textContent=weak?'とっくん':letter?'挑戦状':'師範';$('eTag').style.display='';
  $('pName').textContent=monName(pid);$('pLv').textContent=L0.l;setHp($('eHp'),1);setHp($('pHp'),1);
  await say(title+'\n'+(weak?'×だった 問題を\nやっつけよう！':letter?'挑戦状の しょうぶ！':'けいこ はじめ！'),500);
  if(!weak){eSp.classList.remove('off');await sleep(450);await say('師範の '+d.ms+'\n「'+(letter?(DJ_WHY[djR(id).cw]||DJ_WHY.old)+'\nうでを 見せてみよ！':d.hi)+'」',1000);}
  pSp.classList.remove('off');await say('たのむぞ！ '+monName(pid)+'！',350);
  const kind=weak?'とっくん（にがて）':letter?'とっくん（挑戦状）':'とっくん';
  for(let i=0;i<n;i++){const q=qs[i],isRev=!!(S.rec[q.id]&&S.rec[q.id].lastOk===false);const r=await ask(q,0,isRev,title+'　'+(i+1)+' / '+n);let ok=r.ok,t=r.t;
    if(!ok){sfx.miss();if(!weak)await anim(eSp,'lunge-e',300);await anim(pSp,'shake');pHp--;setHp($('pHp'),pHp/10);
      $('qbox').style.display='none';$('mbox').style.display='flex';
      const mc=await missChoice(q,r,(r.why==='time'?'時間切れ！':'ざんねん！')+'\nこたえ：'+q.a+(r.heard?'\n（きこえた：'+r.heard+'）':''));
      if(mc==='ok'){ok=true;t=3.5;pHp++;setHp($('pHp'),pHp/10);}
      else if(mc==='ex'){pHp++;setHp($('pHp'),pHp/10);combo=0;$('combo').className='';rows.push({q,ok:false,t,ex:true});
        queueLog({t:Date.now(),set:SETS[q.set].name,lv:q.lv,q:q.q,a:q.a,res:'（除外した）',sec:'',kind:'除外',heard:r.heard||''});await say('この問題は\nもう 出ないよ',300);continue;}}
    if(ok){combo=t<=3.5?combo+1:0;maxCombo=Math.max(maxCombo,combo);const mult=combo>=5?1.5:combo>=3?1.2:1,sc=Math.round(damage(t)*mult),crit=t<=2;
      total+=sc;eHp--;await anim(pSp,'lunge-p',300);crit?sfx.crit():sfx.hit();anim($('burst'),'go',450);if(crit){anim($('flash'),'go',350);sparks(72,26,10);}
      const dm=$('dmg');dm.textContent=sc;anim(dm,'go',1000);
      const cb=$('combo');if(combo>=2){cb.textContent=combo+'コンボ！'+(combo>=5?' ×1.5':combo>=3?' ×1.2':'');cb.className='on';anim(cb,'pop',400);}else cb.className='';
      setHp($('eHp'),eHp/n);if(!weak)await anim(eSp,crit?'flashS':'shake',400);
      await say(q.a+'\n\n'+(crit?'一本！ ':'せいかい！ ')+t.toFixed(1)+'秒\n'+sc+'てん！'+(isRev?' リベンジ せいこう！':''),crit||isRev?800:600);}
    else{combo=0;$('combo').className='';}
    rows.push({q,ok,t});
    queueLog({t:Date.now(),set:SETS[q.set].name,lv:q.lv,q:q.q,a:q.a,res:r.ok?'○':ok?'○（いまのは正解）':r.why==='time'?'×（時間切れ）':r.why==='pass'?'×（わからない）':'×',sec:ok?+t.toFixed(1):'',kind,heard:r.heard||''});
    const rc=S.rec[q.id]||(S.rec[q.id]={n:0,ok:0});rc.n++;if(ok)rc.ok++;rc.last=Date.now();rc.lastOk=ok;rc.t=ok?+t.toFixed(2):null;if(!ok){rc.due=dayNum()+1;djMiss(q,weak?null:id);}
    if(ok&&isP(q)&&rc.tl!==dayNum()){rc.td=(rc.td||0)+1;rc.tl=dayNum();}
    S.log.push({d:today(),q:q.id,ok:ok?1:0,t:+t.toFixed(2)});save();}
  $('combo').className='';
  // やりなおしタイム：×だった問題を、ぜんぶ○になるまで
  const retry=rows.filter(r=>!r.ok&&!r.ex).map(r=>r.q),retryN=retry.length;
  if(retryN){await say('やりなおしタイム！\n×だった '+retryN+'問を ぜんぶ ○にしよう！',500);
    while(retry.length){const q=retry.shift(),r=await ask(q,0,false,'やりなおし（のこり'+(retry.length+1)+'問）');let ok=r.ok;
      if(!ok){sfx.miss();$('qbox').style.display='none';$('mbox').style.display='flex';
        $('msg').textContent=(r.why==='time'?'時間切れ！':'ざんねん！')+'\nこたえ：'+q.a+(r.heard?'\n（きこえた：'+r.heard+'）':'')+'\nあとで もういちど 出るよ';
        const opts=[['つぎへ',false,'']];if(r.heard&&r.why!=='pass')opts.unshift(['いまのは正解',true,'ok small']);ok=await choose(opts);}
      queueLog({t:Date.now(),set:SETS[q.set].name,lv:q.lv,q:q.q,a:q.a,res:r.ok?'○':ok?'○（いまのは正解）':'×',sec:r.ok?+r.t.toFixed(1):'',kind:'やりなおし',heard:r.heard||''});
      if(ok){sfx.hit();await say(q.a+'\n\nよし！ おぼえた！',500);}else retry.push(q);}
    await say('ぜんぶ ○に なった！',400);}
  // けっか：ほし・挑戦状・ごほうび
  const exN=rows.filter(r=>r.ex).length;n-=exN;if(n<1)n=1;
  const okN=rows.filter(r=>r.ok).length,ts=rows.filter(r=>r.ok).map(r=>r.t),avgN=ts.length?ts.reduce((a,b)=>a+b,0)/ts.length:9,avg=ts.length?avgN.toFixed(1):'-';
  const p1=Math.ceil(n*.7),p2=Math.ceil(n*.9),star=weak?0:okN>=n&&avgN<=3?3:okN>=p2?2:okN>=p1?1:0,pass=star>=1,rw=[];let gain=okN*6,old=0,up=0,defOk=false;
  if(!weak){const r=djR(id);old=r.s||0;r.n=(r.n||0)+1;if(r.bo==null||okN>r.bo||(okN===r.bo&&avgN<(r.bt||9))){r.bo=okN;r.bt=+avgN.toFixed(1);}r.bc=Math.max(r.bc||0,maxCombo);r.hs=Math.max(r.hs||0,total);
    if(pass){gain+=20;r.cd=dayNum();if(star>old){up=star-old;r.s=star;gain+=up*40;rw.push('⭐ '+d.nm+'道場で '+djStars(star)+' を とった！');
        if(star>=2){const it=Math.random()<.5?'power':'flute';S.items[it]++;rw.push('🎁 '+ITEM[it]+'を もらった');}}
      if(letter){defOk=true;r.ch=0;r.lost=0;r.df=(r.df||0)+1;gain+=60;const it=Math.random()<.5?'power':'flute';S.items[it]++;rw.push('✉ 挑戦状に かった！ ぼうえい '+r.df+'回目　'+ITEM[it]+'を もらった');}}
    else if(letter){r.lost=1;rw.push('✉ 挑戦状は まだ のこっている。もういちど いどもう（'+p1+'問 せいかいで ぼうえい成功）');}
    else if(old>=1&&!r.ch){r.ch=1;r.cw='miss';rw.push('✉ '+d.ms+'から 挑戦状が とどいた！');}
    if(pass){sfx.win();sparks(72,30,20);eSp.classList.add('dizzy');await say((letter?'ぼうえい せいこう！':star>old?'一本！ ほしを とった！':'一本！')+'\n'+okN+'問 せいかい　'+djStars(star),700);
      await say(d.ms+'\n「'+(star>=3?'みごと！\nもう おしえることは ない。':star>=2?'うむ、なかなか やるな！':'よし。\nつぎは もっと 上を めざせ！')+'」',900);}
    else{sfx.lose();await say(okN+'問 せいかい…\nあと '+(p1-okN)+'問で ★1だった！',700);await say(d.ms+'\n「まだ まだ！\nまた おいで。」',800);}
    S.djCert=S.djCert||{};if(!S.djCert[d.g]&&DOJOS.filter(x=>x.g===d.g).every(x=>djR(x.id).s>=3)){S.djCert[d.g]=today();gain+=300;rw.push('📜 '+DJ_GRP.find(x=>x[0]===d.g)[1]+'の 免許皆伝！ ぜんぶの 道場で ★3');await say('免許皆伝！\n'+DJ_GRP.find(x=>x[0]===d.g)[1]+'の 道場を\nぜんぶ きわめた！',1200);}}
  else{sfx.win();await say('おつかれさま！\n'+okN+'問 せいかい！',600);}
  S.exp+=gain;save();const L1=lvInfo(S.exp);
  await say(monName(pid)+'は けいけんちを\n'+gain+' もらった！',400);
  if(L1.l>L0.l){sfx.lvup();$('pLv').textContent=L1.l;await say(monName(pid)+'は\nレベル'+L1.l+'に あがった！',800);rw.push('⬆ レベル'+L1.l+'に あがった');}
  if(formOf(L1.l)>formOf(L0.l)){for(let f=formOf(L0.l);f<formOf(L1.l);f++)await evolve(STARTERS[f],STARTERS[f+1]);rw.push('✨ '+monName(STARTERS[formOf(L1.l)])+'に しんかした！');}
  pushSave();
  djResult({title,weak,letter,d,okN,n,avg,star,old,maxCombo,total,gain,retryN,rw,rows,defOk,pass,p1,tab:weak?id:d.g});}
function djResult(x){mic.close();
  $('rTitle').textContent=x.title+'：'+x.okN+' / '+x.n+'問 せいかい'+(x.weak?'':x.letter?(x.defOk?'　ぼうえい せいこう！':'　ざんねん…'):'　'+djStars(x.star));
  $('rSum').innerHTML=`<div style="margin:4px 0">${x.weak?'':`<b class="djs s${Math.max(x.star,x.old)}" style="font-size:22px">${djStars(Math.max(x.star,x.old))}</b>${x.star>x.old?'　ほしが ふえた！':x.pass?'':'　★1まで あと '+(x.p1-x.okN)+'問'}<br>`}
    <span class="note">正解 ${x.okN}/${x.n}　平均 ${x.avg}秒　さいだい ${x.maxCombo}コンボ　とくてん ${x.total}　けいけんち +${x.gain}${x.retryN?'　やりなおし '+x.retryN+'問→ぜんぶ○':''}</span></div>`;
  $('rRw').innerHTML=x.rw.map(s=>`<div class="rw">${s}</div>`).join('');
  $('rTable').innerHTML=x.rows.map(w=>`<tr><td class="${w.ok?'o':'x'}">${w.ex?'—':w.ok?'○':'×→○'}</td><td>${w.q.q}<br><b>${w.q.a}</b>${exCell(w)}</td><td>${w.ok?w.t.toFixed(1)+'秒':''}</td><td>L${w.q.lv}</td></tr>`).join('');
  const b=$('rBack');b.textContent='道場に もどる';b.onclick=()=>openDojo(x.tab);show('result');music.play('map');}
