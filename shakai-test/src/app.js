// ---------- 時代とモンスター ----------
const ERAS=[
 {id:'jomon',name:'縄文',place:'縄文の森',ks:['k01','k02','k03'],mons:['kaizukai','yajirisu','kurinoo'],col:'#3f9450'},
 {id:'yayoi',name:'弥生',place:'弥生の田んぼ',ks:['k04','k05','k06','k07'],mons:['inahon','magarin','yamatainu'],col:'#e0a52a'},
 {id:'kofun',name:'古墳',place:'古墳の丘',ks:['k08','k09','k10'],mons:['haniwan','kagamiru','kofungame'],col:'#2f8fe0'},
 {id:'asuka',name:'飛鳥',place:'飛鳥の里',ks:['k11','k12','k13','k14','k15'],mons:['imokobato','gojuto','toyomimizuku'],col:'#a05ac0'},
 {id:'nara',name:'奈良',place:'平城京',ks:['k16','k17','k18','k19','k20'],mons:['narajika','kaichin','azekura'],col:'#d8402c'},
 {id:'heian',name:'平安',place:'平安の都',ks:['k21','k22','k23','k24','k25','k26','k27','k28','k29','k30','k31'],mons:['miyabineko','genjibotaru','heikegani'],col:'#5a4ab0'},
 {id:'kamakura',name:'鎌倉',place:'鎌倉の浜',ks:['k32','k33','k34','k35','k36','k37','k38'],mons:['bushineko','genkurage','daibutsun'],col:'#2f8a72'},
];
const kr=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push('k'+i);return o;};
const STARTERS=['dokidon','homuradoki','kaenou'];
const MON={
 moyamon:['モヤモン','ワスレ団が つかう、きりの モンスター。ふれると、おぼえたことが ぼんやりする。'],
 wasureo:['ワスレオウ','わすれの きりの 王。くりかえし 思い出す 人には、かなわない。'],
 omoikane:['オモイカネ','知恵の 神さまの 名を もつ、でんせつの モンスター。思い出そうと する 人の みかた。'],
 dokidon:['ドキドン','縄文土器のモンスター。頭のほのおは、やる気のしるし。'],
 homuradoki:['ホムラドキ','ドキドンが進化したすがた。もようが深くなり、ほのおも大きい。'],
 kaenou:['カエンオウ','火焔型土器の王。縄文時代の中ごろの土器がモデル。'],
 kaizukai:['カイヅカイ','貝塚にすむ貝。縄文の人が食べた貝がらの山が貝塚だ。'],
 yajirisu:['ヤジリス','しっぽの先が黒曜石の矢じり。縄文の人は弓矢で狩りをした。'],
 kurinoo:['クリノオウ','三内丸山遺跡（青森県）ではクリを育てていた。'],
 inahon:['イナホン','稲の精。稲作は縄文の終わりごろ、九州北部に伝わった。'],
 magarin:['マガリン','ひすいのまが玉。弥生〜古墳時代の、かざりや宝物。'],
 yamatainu:['ヤマタイヌ','邪馬台国の女王・卑弥呼がモデル。魏から銅鏡100枚をもらった。'],
 haniwan:['ハニワン','おどるはにわ。はにわは古墳のまわりに並べられた。'],
 kagamiru:['カガミル','銅鏡のモンスター。古墳には鏡や剣がおさめられた。'],
 kofungame:['コフンガメ','こうらが前方後円墳。日本最大は大阪府の大仙古墳。'],
 imokobato:['イモコバト','手紙をはこぶ使い。607年、小野妹子は遣隋使として隋へわたった。'],
 gojuto:['ゴジュート','法隆寺の五重塔がモデル。現存する世界最古の木造建築。'],
 toyomimizuku:['トヨミミズク','一度に10人の話を聞いたという聖徳太子がモデル。'],
 narajika:['ナラジカ','奈良のシカ。710年、都は平城京にうつされた。'],
 kaichin:['カイチン','和同開珎。708年につくられたお金。'],
 azekura:['アゼクラー','東大寺の正倉院がモデル。校倉造で、聖武天皇の宝物をおさめた。'],
 miyabineko:['ミヤビネコ','平安貴族のネコ。かな文字や源氏物語など、国風文化がさかえた。'],
 genjibotaru:['ゲンジボタル','源氏の名をもつホタル。源氏と平氏は平安時代の終わりに争った。'],
 heikegani:['ヘイケガニ','1185年、壇ノ浦の戦いでほろんだ平氏のたましい。'],
 mikanbo:['ミカンボウ','みかんのモンスター。みかんは和歌山県・愛媛県・静岡県で多くとれる。'],
 byunsen:['ビュンセン','新幹線のモンスター。東海道新幹線は1964年に開業した。'],
 fujiyaman:['フジヤマン','富士山のモンスター。高さ3776mで日本一。静岡県と山梨県にまたがる。'],
 karuderagon:['カルデラゴン','火山のくぼ地「カルデラ」の竜。阿蘇山のカルデラは世界最大級。'],
 chagamaru:['チャガマル','茶がまのモンスター。千利休は安土桃山時代に、わび茶を大成した。'],
 kobanko:['コバンコ','小判のモンスター。江戸時代は金貨・銀貨・銭貨が使われた。'],
 kabukitsune:['カブキツネ','かぶきのくま取りをしたキツネ。かぶき踊りは出雲の阿国が始めた。'],
 tenshukaku:['テンシュカク','城の天守のモンスター。姫路城は世界文化遺産。'],
 akarito:['アカリトウ','ガス灯のモンスター。文明開化のころ、銀座にガス灯がともった。'],
 posuton:['ポストン','赤い丸ポスト。郵便制度は1871年に前島密がつくった。'],
 rajion:['ラジオン','ラジオのモンスター。ラジオ放送は1925年に始まった。'],
 kuroganego:['クロガネゴウ','蒸気機関車のモンスター。日本初の鉄道は1872年、新橋・横浜間。'],
 hyobako:['ヒョウバコ','投票箱のモンスター。選挙権は18歳以上の国民にある。'],
 kenpon:['ケンポン','日本国憲法の本。1946年11月3日に公布、1947年5月3日に施行。'],
 tenbinba:['テンビンバ','てんびんのモンスター。裁判所は司法権を担当する。'],
 gijidon:['ギジドン','国会議事堂のモンスター。国会は国権の最高機関で、唯一の立法機関。'],
 jagapote:['ジャガポテ','じゃがいものモンスター。じゃがいもの生産量は北海道が日本一。'],
 ringoro:['リンゴロウ','りんごのモンスター。りんごの生産量は青森県が日本一、2位は長野県。'],
 namahagen:['ナマハゲン','秋田県・男鹿半島の行事「なまはげ」がモデル。'],
 chabashira:['チャバシラ','茶のモンスター。茶の生産は静岡県と鹿児島県がさかん。静岡県の牧ノ原が有名。'],
 kurumakku:['クルマック','自動車のモンスター。愛知県豊田市を中心とする中京工業地帯は、工業生産額が日本一。'],
 raichoo:['ライチョウオー','高い山にすむライチョウがモデル。飛驒・木曽・赤石山脈をまとめて日本アルプスという。'],
 biwakoi:['ビワコイ','琵琶湖のコイ。琵琶湖は滋賀県にある、日本一大きい湖。'],
 toriinu:['トリイヌ','厳島神社の鳥居がモデル。広島県にあり、世界文化遺産。'],
 sakurajiman:['サクラジマン','鹿児島県の桜島がモデル。九州南部には火山灰が積もったシラス台地が広がる。'],
 bushineko:['ブシネコ','鎌倉武士のネコ。将軍と御家人は「御恩と奉公」の関係で結ばれた。'],
 genkurage:['ゲンコウクラゲ','元寇のモンスター。1274年（文永の役）と1281年（弘安の役）に元軍がせめてきた。'],
 daibutsun:['ダイブツン','鎌倉の大仏がモデル。1192年、源頼朝が征夷大将軍になった。'],
 kinkakujaku:['キンカクジャク','金閣のクジャク。金閣は足利義満が京都の北山に建てた。'],
 sumipanda:['スミパンダ','水墨画のパンダ。雪舟は室町時代に、日本の水墨画を大成した。'],
 oninoni:['オウニンオニ','1467年に始まった応仁の乱のオニ。乱のあと、戦国時代になった。'],
 teppouo:['テッポウオ','鉄砲のウオ。1543年、種子島に鉄砲が伝わった。'],
 kasutera:['カステラン','南蛮菓子カステラのモンスター。ポルトガルやスペインとの貿易を南蛮貿易という。'],
 tenkabuto:['テンカブト','天下統一のかぶと。豊臣秀吉は1590年に全国を統一した。'],
 kurodenwa:['クロデンワ','ダイヤル式の黒電話。1925年には普通選挙法ができ、25歳以上の男子が選挙権をもった。'],
 terebin:['テレビン','白黒テレビのモンスター。テレビ放送は1953年に始まった。白黒テレビ・洗濯機・冷蔵庫は「三種の神器」。'],
 tawan:['タワーン','東京タワーがモデル。1958年に完成した、高度経済成長のころのシンボル。'],
 sumahon:['スマホン','スマートフォンのモンスター。インターネットで、世界中の情報がすぐ手に入る情報社会。'],
 hayabusa:['ハヤブサット','小惑星探査機「はやぶさ」がモデル。2010年、小惑星イトカワのかけらを持ち帰った。'],
 sukaitsurin:['スカイツリン','東京スカイツリーがモデル。2012年に開業、高さ634m。'],
 naikakujira:['ナイカクジラ','内閣のクジラ。内閣は行政権を担当し、内閣総理大臣は国会が指名する。'],
 zeikin:['ゼイキン','税金の金魚。消費税は、税を負担する人と納める人がちがう間接税。'],
 saikousai:['サイコウサイ','最高裁判所のサイ。法律が憲法に合っているかを最終的に判断する「憲法の番人」。'],
 chikyun:['チキュウン','地球のモンスター。国際連合は1945年に発足した。本部はニューヨーク。'],
 esudin:['エスディーン','SDGs（持続可能な開発目標）のモンスター。2030年までの達成をめざす17の目標。'],
 hatopisu:['ハトピース','平和のハト。日本国憲法第9条は、戦争の放棄を定めている。'],
};
const monName=id=>MON[id][0];
// ---------- 進化したすがた（もとのid＋'2'）。ふつう：2回ゲット、★レア：1回ゲット、きりふだ：リーダーに もういちど勝つ（EVO_NEED） ----------
const EVO={
 mikanbo:['アリダボウ','ミカンボが進化したすがた。和歌山県の有田みかんがモデル。みかんの生産量は和歌山・愛媛・静岡が上位。'],
 byunsen:['リニアビュン','リニア中央新幹線がモデル。磁石の力で うき上がって走る。東京（品川）〜名古屋を結ぶ計画。'],
 fujiyaman:['アカフジヤマン','朝日で赤くそまった赤富士。富士山は静岡県と山梨県のさかいにあり、2013年に世界文化遺産になった。'],
 karuderagon:['アソドラゴン','阿蘇山（熊本県）がモデル。世界最大級のカルデラがあり、その中で米づくりや放牧をしている。'],
 jagapote:['トカチポテ','北海道の十勝平野がモデル。じゃがいも・てんさい・小麦・豆を順番に作る「輪作」をしている。'],
 ringoro:['ツガルゴロウ','青森県の津軽平野がモデル。りんごの生産量は青森県が1位、長野県が2位。'],
 namahagen:['カントウハゲン','秋田の竿燈まつりがモデル。青森ねぶた祭・仙台七夕まつりとあわせて東北三大祭り。'],
 chabashira:['マキノハシラ','静岡県の牧ノ原がモデル。水はけのよい台地で茶をつくる。茶の生産は静岡県と鹿児島県が上位。'],
 kurumakku:['チュウキョウオー','中京工業地帯の王。工業生産額は日本一。愛知県豊田市の自動車工業が中心。'],
 raichoo:['サンミャクオー','日本アルプスの王。北から飛驒山脈・木曽山脈・赤石山脈。「日本の屋根」とよばれる。'],
 biwakoi:['ヨドコイオー','琵琶湖から流れ出る川は、瀬田川→宇治川→淀川と名前を変えて、大阪湾に注ぐ。'],
 toriinu:['セトウチイヌ','瀬戸内海の犬。本州四国連絡橋は、児島―坂出、神戸―鳴門、尾道―今治の3ルート。'],
 sakurajiman:['シラスジマン','火山灰がつもったシラス台地がモデル。水もちが悪く、さつまいも・茶の畑作や畜産がさかん。'],
 kaizukai:['オオモリガイ','大森貝塚（東京都）がモデル。1877年に、アメリカ人のモースが発見した。'],
 yajirisu:['ユミヤジリス','弓矢の名人。縄文時代は気候があたたかくなり、すばやい小動物を弓矢で狩った。'],
 kurinoo:['サンナイオウ','三内丸山遺跡の王。大きな ほったて柱の建物がある。2021年に世界文化遺産になった。'],
 inahon:['タカユカン','高床倉庫がモデル。収穫した米をしまい、ねずみ返しで ねずみをふせいだ。'],
 magarin:['ドウタクン','銅鐸がモデル。弥生時代の青銅器で、祭りに使われた。'],
 yamatainu:['シンギワオー','卑弥呼は239年に魏に使いを送り、「親魏倭王」の称号と金印をさずかった。『魏志』倭人伝に書かれている。'],
 haniwan:['ハニブシン','よろいを着た武人のはにわ。はにわは古墳のまわりにならべられた。'],
 kagamiru:['サンカクガミル','三角縁神獣鏡がモデル。古墳から見つかる銅鏡で、ふちの断面が三角形。'],
 kofungame:['ダイセンガメ','大仙古墳（大阪府堺市）がモデル。日本最大の前方後円墳で、2019年に世界文化遺産になった。'],
 imokobato:['ケントウバト','遣唐使のハト。630年に始まり、894年に菅原道真の意見で停止された。'],
 gojuto:['ホウリュウオー','法隆寺の王。聖徳太子が建てた、現存する世界最古の木造建築。1993年に世界文化遺産になった。'],
 toyomimizuku:['カンイミミズク','冠位十二階（603年）がモデル。家がらではなく能力で役人をとり立て、冠の色で位をしめした。'],
 narajika:['ショウムジカ','聖武天皇がモデル。741年に国分寺、743年に大仏をつくるよう命じた。行基も協力した。'],
 kaichin:['ソヨウチン','律令の税「租・庸・調」がモデル。租は稲、庸は布（労役のかわり）、調は地方の特産物。'],
 azekura:['シルクラー','正倉院の宝物には、シルクロードを通って西アジアやインドから伝わったものもある。'],
 miyabineko:['シキブネコ','紫式部がモデル。かな文字で『源氏物語』を書いた。清少納言は『枕草子』。'],
 genjibotaru:['ヨシツネボタル','源義経がモデル。1185年、壇ノ浦の戦いで平氏をほろぼした。'],
 heikegani:['キヨモリガニ','平清盛がモデル。武士で初めて太政大臣になり、日宋貿易を進めた。厳島神社をうやまった。'],
 bushineko:['シッケンネコ','執権の北条氏がモデル。1221年の承久の乱に勝ち、京都に六波羅探題をおいた。'],
 genkurage:['ボウルイクラゲ','元寇の石るい（防塁）がモデル。文永の役（1274年）のあと、博多湾ぞいにきずいた。'],
 daibutsun:['シキモクブツ','御成敗式目（1232年）がモデル。執権の北条泰時がつくった、武士の最初の法律。'],
 kinkakujaku:['ギンカクジャク','銀閣がモデル。足利義政が京都の東山に建てた。書院造は今の和室のもと。'],
 sumipanda:['ノウメンパンダ','能がモデル。足利義満に守られた観阿弥・世阿弥の親子が大成した。'],
 oninoni:['ゲコクオニ','下剋上のオニ。応仁の乱（1467年）のあと、下の者が上の者をたおす戦国時代になった。'],
 teppouo:['ナガシノウオ','長篠の戦い（1575年）がモデル。織田信長・徳川家康が鉄砲を使い、武田軍をやぶった。'],
 kasutera:['ザビエラン','ザビエルがモデル。1549年に鹿児島に来て、キリスト教を伝えた。'],
 tenkabuto:['タイコウカブト','豊臣秀吉がモデル。太閤検地と刀狩で、武士と百姓の身分を分けた（兵農分離）。1590年に全国統一。'],
 chagamaru:['リキュウガマ','千利休がモデル。織田信長・豊臣秀吉につかえ、わび茶を大成した。'],
 kobanko:['オオバンコ','大判のモンスター。江戸幕府が貨幣をつくった。金貨はおもに江戸、銀貨はおもに大阪で使われた。'],
 kabukitsune:['ウキヨギツネ','浮世絵がモデル。葛飾北斎の『富嶽三十六景』、歌川広重の『東海道五十三次』（化政文化）。'],
 tenshukaku:['サンキンカク','参勤交代がモデル。1635年、徳川家光が武家諸法度に加えた。大名は1年おきに江戸と領地を行き来した。'],
 akarito:['レンガトウ','れんがづくりの建物。文明開化で洋風の建物がふえた。富岡製糸場（1872年・群馬県）も れんがづくり。'],
 posuton:['デンシンポスト','電信のポスト。1869年に東京―横浜で電信が始まり、1872年には新橋―横浜に鉄道が開通した。'],
 rajion:['ギョクオンラジオ','1945年8月15日、昭和天皇がラジオ放送（玉音放送）で、戦争が終わったことを国民に伝えた。'],
 kuroganego:['ヤハタゴウ','八幡製鉄所（福岡県）がモデル。日清戦争の賠償金の一部でつくられ、1901年に操業を始めた。'],
 kurodenwa:['サンシーデンワ','3Cがモデル。高度経済成長のころ、カー・クーラー・カラーテレビが広まった。その前は「三種の神器」。'],
 terebin:['カラーテレビン','カラーテレビ。1964年の東京オリンピックをきっかけに広まった。同じ年に東海道新幹線が開通した。'],
 tawan:['バンパクン','1970年の大阪万博がモデル。高度経済成長は、1973年の石油危機で終わった。'],
 sumahon:['エーアイホン','AI（人工知能）のスマホ。インターネットで世界中がつながる社会を、情報社会という。'],
 hayabusa:['ハヤブサツー','探査機「はやぶさ2」がモデル。小惑星リュウグウの砂を、2020年に地球にとどけた。'],
 sukaitsurin:['レイワツリン','令和のツリー。元号は2019年に平成から令和になった。「令和」は『万葉集』の梅の花の歌から。'],
 hyobako:['ヨンゲンバコ','選挙の4原則。普通選挙・平等選挙・直接選挙・秘密選挙。選挙権は18才から。'],
 kenpon:['サンゲンポン','日本国憲法の三大原則。国民主権・基本的人権の尊重・平和主義。'],
 tenbinba:['サイバンインバ','裁判員制度（2009年〜）。くじで選ばれた国民6人が、裁判官3人と、重い刑事裁判の第一審に参加する。'],
 gijidon:['ニインドン','二院制。衆議院は任期4年で解散あり、参議院は任期6年で3年ごとに半数を改選。衆議院の優越がある。'],
 naikakujira:['ソウリクジラ','内閣総理大臣のクジラ。国会が国会議員の中から指名し、天皇が任命する。'],
 zeikin:['ルイシンギョ','累進課税の金魚。所得税は、所得が多い人ほど税率が高くなる。'],
 saikousai:['イケンサイ','違憲審査権のサイ。裁判所は、法律などが憲法に違反していないかを審査する。'],
 chikyun:['アンポチキュウ','安全保障理事会がモデル。常任理事国はアメリカ・イギリス・フランス・ロシア・中国の5か国で、拒否権をもつ。'],
 esudin:['エコディーン','再生可能エネルギーのモンスター。太陽光・風力・地熱など。地球温暖化をふせぐため、2015年にパリ協定ができた。'],
 hatopisu:['ヒカクピース','非核三原則のハト。核兵器を「もたない・つくらない・もちこませない」。'],
};
for(const k in EVO)MON[k+'2']=EVO[k];
const evoOf=id=>MON[id+'2']?id+'2':null,baseOf=id=>id.slice(-1)==='2'&&MON[id.slice(0,-1)]?id.slice(0,-1):id,isEvo=id=>baseOf(id)!==id;
const EVO_NEED={c:2,r:1,b:2},REM=3;
// コース：その日のセットと同じ5つ。古代〜鎌倉の道は、縄文→…→平安の6つのステージを順に進む
const COURSES={
 g:{name:'日本列島の旅',col:'#2f9a72',stages:[
  {id:'chiri',name:'地理',place:'日本列島の旅',mons:['mikanbo','byunsen','fujiyaman','karuderagon']},
  {id:'yuki',name:'地理',place:'北の大地',mons:['jagapote','ringoro','namahagen']},
  {id:'alps',bg:'chiri',name:'地理',place:'日本アルプス',mons:['chabashira','kurumakku','raichoo']},
  {id:'nishi',bg:'kamakura',name:'地理',place:'西の海道',mons:['biwakoi','toriinu','sakurajiman']}]},
 h1:{name:'古代〜鎌倉の道',col:'#3f9450'},
 h2:{name:'室町〜江戸の道',col:'#e0a52a',stages:[
  {id:'muromachi',name:'室町',place:'室町の庭',ks:kr(39,43),mons:['kinkakujaku','sumipanda','oninoni']},
  {id:'sengoku',bg:'edo',name:'戦国',place:'戦国の城下',ks:kr(44,48),mons:['teppouo','kasutera','tenkabuto']},
  {id:'edo',name:'江戸',place:'江戸の町',ks:kr(49,66),mons:['chagamaru','kobanko','kabukitsune','tenshukaku']}]},
 h3:{name:'近代・現代の道',col:'#d8402c',stages:[
  {id:'kindai',name:'明治',place:'文明開化の町',ks:kr(67,80),mons:['akarito','posuton','rajion','kuroganego']},
  {id:'showa',name:'大正・昭和',place:'昭和の大通り',ks:kr(81,93),mons:['kurodenwa','terebin','tawan']},
  {id:'gendai',bg:'showa',name:'現代',place:'現代の街',ks:kr(92,99),mons:['sumahon','hayabusa','sukaitsurin']}]},
 p:{name:'国会への道',col:'#2f6fd8',stages:[
  {id:'kokkai',name:'公民',place:'国会への道',mons:['hyobako','kenpon','tenbinba','gijidon']},
  {id:'sanken',bg:'kokkai',name:'公民',place:'三権の広場',mons:['naikakujira','zeikin','saikousai']},
  {id:'sekai',name:'公民',place:'世界の広場',mons:['chikyun','esudin','hatopisu']}]}};
const CKEY=['g','h1','h2','h3','p'],NEED=5;
const STG=k=>k==='h1'?ERAS:COURSES[k].stages;
const courseMons=k=>STG(k).flatMap(e=>e.mons);
// ---------- 10のジムと チャンピオン ----------
// 5つの道に 2つずつ。st＝そのジムの区間に入る ステージの番号。区間のさいごの ステージの ぬしが、リーダーの きりふだ
const GYMS={
 g:[{name:'北の大地ジム',short:'北の大地',ld:'ld_yukino',ldn:'ユキノ',at:'hok',st:[0,1],hi:'北の大地へ ようこそ！\n地理の力、見せてね！',win:'すごい…！\n雪も とけそうな あつさ！\nバッジを あげるね',lose:'まだ 寒さに なれてないね。\nまた おいで！'},
    {name:'西の海道ジム',short:'西の海道',ld:'ld_nagisa',ldn:'ナギサ',at:'kago',st:[2,3],hi:'西の海は ひろいぞ〜！\nきみの 知識、とどくかな？',win:'まいった！ 黒潮みたいな\nいきおいだ！',lose:'しおの ながれを 読むんだ。\nまた こいよ！'}],
 h1:[{name:'飛鳥ジム',short:'飛鳥',ld:'ld_asuka',ldn:'アスカ',at:'asuka',st:[0,1,2,3],hi:'飛鳥の里へ ようこそ。\n古代の 知恵を ためします',win:'みごとです。古代の ことは\nもう あなたの ものですね',lose:'まだ 学ぶことが あります。\nまた いらっしゃい'},
    {name:'鎌倉ジム',short:'鎌倉',ld:'ld_goro',ldn:'ゴロウ',at:'kama',st:[4,5,6],hi:'いざ 鎌倉！\n武士の世、おぼえて きたか！',win:'あっぱれ！ ご恩と 奉公、\nバッジで むくいよう！',lose:'しゅぎょうが たりぬ！\n出なおして まいれ！'}],
 h2:[{name:'戦国ジム',short:'戦国',ld:'ld_nobu',ldn:'ノブ',at:'aichi',st:[0,1],hi:'天下を とるのは おれだ！\n戦国の 問題で しょうぶ！',win:'くっ…！\n天下は きみの ものだ！',lose:'それでは 天下は とれぬ！\nまた かかってこい！'},
    {name:'江戸ジム',short:'江戸',ld:'ld_hachi',ldn:'ハチベエ',at:'edo',st:[2],hi:'てやんでい！ 江戸は 260年\nつづいた 太平の世よ！',win:'こいつぁ おどろいた！\n江戸いちばんの ものしりだ！',lose:'まだまだ だねぇ。\nまた あした おいで！'}],
 h3:[{name:'文明開化ジム',short:'文明開化',ld:'ld_kiteki',ldn:'キテキ',at:'kita9',st:[0],hi:'出発 進行！\n明治の 問題、いくぞ！',win:'おみごと！ 時代は きみと\nいっしょに 進んでいる！',lose:'のりおくれたね。\nつぎの 列車で おいで！'},
    {name:'現代ジム',short:'現代',ld:'ld_mirai',ldn:'ミライ',at:'tohoku',st:[1,2],hi:'やっほー！ 大正から 今まで\n100年ぶん いっきに いくよ！',win:'すごっ！ きみなら 未来も\nまかせられるね！',lose:'おしい〜！ アップデートして\nまた きてね！'}],
 p:[{name:'国会ジム',short:'国会',ld:'ld_gicho',ldn:'ギチョウ',at:'kokkai',st:[0],hi:'せいしゅくに。これより\nしょうぶを はじめます',win:'さんせい 多数！ よって\nバッジを さずけます',lose:'ひけつ されました。\nまた 出なおして ください'},
    {name:'世界ジム',short:'世界',ld:'ld_peace',ldn:'ピース',at:'hiro',st:[1,2],hi:'ようこそ！ 世界は ひとつ。\n平和への 知識、見せてね！',win:'すてき！ きみの 知識は\n世界を 明るく するわ！',lose:'だいじょうぶ。\nまた ちょうせん してね！'}]};
const CHAMP={name:'チャンピオンリーグ',short:'リーグ',ld:'ld_champ',ldn:'レキ',at:'league',ace:'fujiyaman',mon:'キンフジヤマン',hi:'よく ここまで 来たね。\n地理・歴史・公民、\nぜんぶで しょうぶだ！',win:'みごとだ…！ きみこそ\nあたらしい チャンピオンだ！',lose:'あと 少しだ。\nまた いどんで おいで！'};
const GYMN=2,gymN=k=>Math.min(S.course[k].gym||0,GYMN);
const aceOf=(k,i)=>{const e=STG(k)[GYMS[k][i].st.slice(-1)[0]];return e.mons[e.mons.length-1];};
const ACES=new Set(CKEY.flatMap(k=>GYMS[k].map((g,i)=>aceOf(k,i))));
const bossCount=k=>GYMN;
// いま 歩いている ステージ：ジムの区間の中を、たたかうたびに じゅんばんに まわる
const stgNow=k=>{const st=S.course[k],g=GYMS[k][Math.min(st.gym||0,GYMN-1)];return STG(k)[g.st[(st.rot||0)%g.st.length]];};
function stage(k){const L=STG(k),st=S.course[k],done=(st.gym||0)>=GYMN,z0=done?(remWait(k)?remZ(k):Math.floor(Math.random()*GYMN)):st.gym||0,i=stgPick(k,st,done,z0),z=done&&!remWait(k)?Math.max(0,GYMS[k].findIndex(g=>g.st.includes(i))):z0,gy=GYMS[k][z],
    e=L[i],n=e.mons.length,ge=L[gy.st[gy.st.length-1]],zs=gy.st.map(j=>L[j]);
  return{i,z,gy,bg:e.bg||e.id,gbg:ge.bg||ge.id,place:e.place,type:e.name,commons:e.mons.slice(0,n-2),rares:e.mons.slice(n-2).filter(m=>!ACES.has(m)),boss:(a=>done&&S.caught[a+'2']?a+'2':a)(aceOf(k,z)),
    pref:zs[0].ks?(q=>zs.some(x=>x.ks.includes(q.k)||(k==='h1'&&q.k.startsWith('a'+x.id[0])))):null};}
const monStage=id0=>{const id=baseOf(id0);for(const k of CKEY)for(const e of STG(k))if(e.mons.includes(id))return e;return null;};
const MOVES={dokidon:['どきどきタックル','つちけむりダッシュ','ひばなアタック'],homuradoki:['もんようスピン','ほむらタックル','しゃくねつスピン'],kaenou:['かえんの まい','おうじゃの いちげき','かえんどきバースト']};
const moveOf=(id,t)=>{const m=MOVES[id]||['たいあたり',monName(id)+'アタック',monName(id)+'スペシャル'];return m[t<=2?2:t<=3.5?1:0];};
const monCourse=id=>CKEY.find(k=>courseMons(k).includes(baseOf(id)));
const kindOf=id0=>{const id=baseOf(id0),e=monStage(id);if(!e)return 's';if(ACES.has(id))return 'b';const i=e.mons.indexOf(id),n=e.mons.length;return i>=n-2?'r':'c';};
const typeOf=id=>{const e=monStage(id);return e?e.name:'';};
const LEGEND=['omoikane'];
const SHINY='hue-rotate(150deg) saturate(1.35)';
const shinyOn=id=>!!(S.shiny&&S.shiny[id]&&S.shOn&&S.shOn[id]);
const ALLMON=[...STARTERS,...CKEY.flatMap(courseMons),...CKEY.flatMap(k=>courseMons(k).map(m=>m+'2')),...LEGEND];
const evoLeft=id=>Math.max(0,EVO_NEED[kindOf(id)]-(S.caught[id]||0));
// さいせん：ジムを2つクリアした道では、きりふだが まだ進化していないジムのリーダーと、REM回かつごとに もういちど たたかう
const remZ=k=>GYMS[k].findIndex((g,i)=>!S.caught[aceOf(k,i)+'2']);
const remWait=k=>{const st=S.course[k];return (st.gym||0)>=GYMN&&remZ(k)>=0&&(st.since||0)>=REM;};
// やせいの あいて：まだ進化していない・つかまえた回数が少ないものを 出やすくする。進化ずみは、進化したすがたでも 出る
const unEvo=m=>!S.caught[m+'2'];
function wildPick(sg,flute){const all=flute?sg.rares:[...sg.commons,...sg.rares],un=all.filter(unEvo),W=m=>sg.rares.includes(m)?1:2;let m;
  if(un.length&&(flute||Math.random()<.85)){let r=Math.random()*un.reduce((a,x)=>a+W(x),0);m=un.find(x=>(r-=W(x))<0)||un[0];}
  else{const a=(flute||Math.random()<.25)?sg.rares:sg.commons;m=a[Math.floor(Math.random()*a.length)];}
  return S.caught[m+'2']&&Math.random()<.5?m+'2':m;}
// ステージえらび：まだ進化していない モンスターが のこっている ステージを ゆうせん
const stgLeft=e=>e.mons.filter(m=>!ACES.has(m)&&unEvo(m)).length;
function stgPick(k,st,done,z){const L=STG(k),gy=GYMS[k][z];
  if(done&&!remWait(k)){const w=L.map(e=>.3+stgLeft(e));let r=Math.random()*w.reduce((a,b)=>a+b,0);const i=w.findIndex(x=>(r-=x)<0);return i<0?0:i;}
  if(done)return gy.st[Math.floor(Math.random()*gy.st.length)];
  const n=gy.st.length,r0=(st.rot||0)%n;for(let d=0;d<n;d++){const i=gy.st[(r0+d)%n];if(stgLeft(L[i]))return i;}return gy.st[r0];}

// 1日のセット：地理 → 歴史3セット（古代〜鎌倉／室町〜江戸／近代・現代）→ 公民。地理と公民の回数は「せってい」で変えられる
const SETS={g:{name:'地理',sub:'地理'},h1:{name:'歴史：古代〜鎌倉',sub:'歴史'},h2:{name:'歴史：室町〜江戸',sub:'歴史'},h3:{name:'歴史：近代・現代',sub:'歴史'},p:{name:'公民',sub:'公民'}};
const seq=()=>{const r=S.ratio||{g:1,p:1};return [...Array(r.g).fill('g'),'h1','h2','h3',...Array(r.p).fill('p')];};
const setOf=q=>q.set;
const dayN=()=>S.days[today()]||0;
const setNow=()=>{const q=seq();return q[dayN()%q.length];};
const dayNum=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);};
const isDue=r=>!!r&&r.lastOk===false&&(r.due||0)<=dayNum();
const dueList=rec=>QS.filter(q=>isDue(rec[q.id])).sort((a,b)=>rec[a.id].last-rec[b.id].last);
// じゅくリベンジ：塾のプリント・テストで まちがえて、復習台帳から うつしてきた問題（ID が T- で始まる）。
// 各セットで いちばん先に出す。別の日に 2回 正解したら、ふつうの問題に まざる。×なら 今までどおり 翌日リベンジ
// じゅくテキスト：塾のプリント（テキスト）から作った問題（ID が K- で始まる）。復習台帳には入れない。
// じゅくリベンジと 半分ずつ わくを使う。足りない分は もう一方で うめる。2回○・×のあつかいは じゅくリベンジと同じ
// 10問の うちわけ：×のリベンジは ぜんぶ先に（翌日かならず出す）。リベンジ＋じゅくは 合わせて P_MAX問まで。のこりは ふつうの問題（まだ出ていない問題が先）
const T_NEED=2,P_MAX=6,isT=q=>/^T-/.test(q.id),isK=q=>/^K-/.test(q.id),isP=q=>isT(q)||isK(q),tOpen=r=>!r||(r.td||0)<T_NEED,tWait=q=>isT(q)&&tOpen(S.rec[q.id]),kWait=q=>isK(q)&&tOpen(S.rec[q.id]);
const tReady=(q,rec)=>{const r=rec[q.id];return isP(q)&&tOpen(r)&&!(r&&(r.tl===dayNum()||(r.lastOk===false&&(r.due||0)>dayNum())));};
const tOrder=rec=>(a,b)=>{const x=rec[a.id],y=rec[b.id];return ((x?1+(x.td||0):0)-(y?1+(y.td||0):0))||((x?x.last:0)-(y?y.last:0));};
const tLeft=()=>QS.filter(tWait).length,kLeft=()=>QS.filter(kWait).length;
// ×だった問題は翌日、同じセットで「リベンジ」。レベルの配合より先に入れる
function pick2(mixArr,rec,pref,si,rnd=Math.random){
  const pool=QS.filter(q=>setOf(q)===si),due=dueList(rec).filter(q=>setOf(q)===si),quota=Math.min(10,due.length);
  const used=new Set(),ids=new Set(),out=[];
  for(const q of due)if(out.length<quota&&!used.has(q.k)){used.add(q.k);ids.add(q.id);out.push(q);}
  for(const q of due)if(out.length<quota&&!ids.has(q.id)){ids.add(q.id);out.push(q);}
  const dueIds=new Set(ids);
  const pr=pool.filter(q=>!ids.has(q.id)&&tReady(q,rec)).sort(tOrder(rec)),room=Math.max(0,P_MAX-out.length);let left=room;
  const takeP=(f,n)=>{let c=0;for(const q of pr){if(c>=n||left<=0||out.length>=10)break;if(!f(q)||ids.has(q.id)||used.has(q.k))continue;used.add(q.k);ids.add(q.id);out.push(q);c++;left--;}};
  takeP(isT,Math.ceil(room/2));takeP(isK,Math.floor(room/2));takeP(isT,10);takeP(isK,10);
  const norm=pool.filter(q=>!(isP(q)&&tOpen(rec[q.id])));   // ふつうの問題（卒業した じゅく問題も ここに入る）
  const m=10-out.length;
  const want=[0,1,2].map(l=>Math.max(0,mixArr[l]-out.filter(q=>q.lv===l+1).length));
  while(want[0]+want[1]+want[2]>m)want[want.indexOf(Math.max(...want))]--;
  const pri=q=>{const r=rec[q.id];const tier=!r?1:r.lastOk===false?3:2;return ((pref&&!pref(q)?10:0)+tier)*1e15+(r?r.last:0)+rnd();};
  const take=(src,n,anyK)=>{src.filter(q=>!ids.has(q.id)).sort((a,b)=>pri(a)-pri(b)).forEach(q=>{if(n>0&&(anyK||!used.has(q.k))){used.add(q.k);ids.add(q.id);out.push(q);n--;}});return n;};
  let lack=m-want[0]-want[1]-want[2];for(let l=0;l<3;l++)lack+=take(norm.filter(q=>q.lv===l+1),want[l]);
  if(lack)lack=take(norm,lack);if(lack){left=lack;takeP(isP,lack);lack=10-out.length;}if(lack)lack=take(pool,lack);if(lack)take(pool,lack,true);
  for(let i=out.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return {qs:out,due:dueIds};}

// ---------- 保存 ----------
const KEY='shakai_test_v1';
// ---------- この問題を除外（最初に作った問題だけ。じゅくリベンジ・じゅくテキストは 対象外） ----------
// S.ex={問題ID:除外した日}。QSALL＝シートの問題ぜんぶ、QS＝除外をのぞいた 出題用（何世紀・何時代の 自動問題は 親といっしょに 除外）
let QSALL=QS;
const canEx=q=>!isP(q);
function exApply(){const ex=(typeof S!=='undefined'&&S.ex)||{};QS=QSALL.filter(q=>!ex[q.id]&&!(q.auto&&ex[q.id.slice(0,-1)]));}
function exAdd(id){S.ex=S.ex||{};S.ex[id]=today();exApply();save();}
function exDel(id){if(S.ex)delete S.ex[id];exApply();save();pushSave();}
// まちがえたあとの えらび：'ok'（いまのは正解）／'ng'（つぎへ）／'ex'（除外した）
async function missChoice(q,r,msg){for(;;){$('msg').textContent=msg;const opts=[['つぎへ','ng','']];if(r.heard&&r.why!=='pass')opts.unshift(['いまのは正解','ok','ok small']);if(canEx(q))opts.push(['この問題を除外','ex','small exq']);
    const v=await choose(opts);if(v!=='ex')return v;
    $('msg').textContent='この問題を 除外する？\n（もう 出なくなる。\n「せってい」で もどせる）';
    if(await choose([['除外する',true,'small exq'],['やめる',false,'']])){exAdd(q.id);return 'ex';}}}
function exAsk(id,b){const q=QSALL.find(x=>x.id===id);if(!q||!canEx(q))return;
  if(!confirm('この問題を 除外しますか？\n\n'+q.q+'\n→ '+q.a+'\n\n（もう 出なくなります。「せってい」で もどせます）'))return;
  exAdd(id);pushSave();b.outerHTML='<span class="note">（除外した）</span>';}
const exCell=w=>w.ex?' <span class="note">（除外した）</span>':canEx(w.q)&&!(S.ex||{})[w.q.id]?` <button class="exb" onclick="exAsk('${w.q.id}',this)">除外</button>`:'';
function exList(){const ids=Object.keys(S.ex||{}),by={};QSALL.forEach(q=>by[q.id]=q);
  $('shIn').innerHTML=`<h1 style="padding-top:2px">除外した 問題（${ids.length}問）</h1><div class="note" style="text-align:center">「もどす」を おすと、また 出るように なる</div>`
   +(ids.length?ids.sort((a,b)=>String(S.ex[b]).localeCompare(String(S.ex[a]))).map(id=>{const q=by[id];return `<div class="card" style="text-align:left;font-size:14px"><div>${q?q.q:'（シートに ない問題：'+id+'）'}</div><b>${q?q.a:''}</b>
       <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px"><span class="note">${q?SETS[q.set].name+'・L'+q.lv+'　':''}${S.ex[id]===1?'':S.ex[id]} に 除外</span><button class="exb" onclick="exDel('${id}');exList();drawSet()">もどす</button></div></div>`;}).join(''):'<div class="card note">まだ ありません</div>')
   +`<button class="btn small" onclick="$('sheet').classList.remove('on')">とじる</button>`;$('sheet').classList.add('on');}
let S={rec:{},log:[],days:{},caught:{dokidon:1},seen:{},partner:'dokidon',items:{power:0,flute:0},era:{},day:{},streak:{d:'',n:0},mix:[5,3,2],manual:false,bgm:true};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
normS();
function save(){S.savedAt=Date.now();if(S.log.length>3000)S.log=S.log.slice(-3000);try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function normS(){tNorm();if(S.yen==null)S.yen=500;S.shiny=S.shiny||{};S.shOn=S.shOn||{};S.own=S.own||{};S.wear=S.wear||{};S.st=S.st||{};S.st.g=S.st.g||{};if(S.exp==null)S.exp=(S.wins||0)*100;S.items=S.items||{power:0,flute:0};S.seen=S.seen||{};S.day=S.day||{};S.streak=S.streak||{d:'',n:0};S.era=S.era||{};S.rec=S.rec||{};S.log=S.log||[];S.days=S.days||{};S.caught=S.caught||{dokidon:1};S.dojo=S.dojo||{};S.ex=S.ex||{};exApply();
  ERAS.forEach(e=>{S.era[e.id]=S.era[e.id]||{wins:0,badge:false};});
  if(!S.mig2){S.mig2=1;if(S.course&&S.course.h2&&S.course.h2.nushi>=1){S.course.h2.nushi=0;S.course.h2.since=0;}}
  if(!S.course){S.course={};let n=0;while(n<ERAS.length&&S.era[ERAS[n].id].badge)n++;
    S.course.h1={wins:ERAS.reduce((a,e)=>a+S.era[e.id].wins,0),since:n<ERAS.length?Math.min(NEED,S.era[ERAS[n].id].wins):0,nushi:n};}
  CKEY.forEach(k=>{const c=S.course[k]=S.course[k]||{wins:0,since:0,nushi:0};
    if(c.gym==null){c.gym=GYMS[k].filter(g=>(c.nushi||0)>g.st[g.st.length-1]).length;c.rot=0;if(c.gym>=GYMN)c.since=0;}});
  if(!MAPN[S.pos])S.pos='fuji';
  if(!ALLMON.includes(S.partner)||!S.caught[S.partner])S.partner='dokidon';
  if(!S.mix||S.mix[0]+S.mix[1]+S.mix[2]!==10)S.mix=[5,3,2];
  if(!S.ratio||!(S.ratio.g>=0&&S.ratio.g<=3&&S.ratio.p>=0&&S.ratio.p<=3))S.ratio={g:1,p:1};}
// ---------- Google（スプレッドシート）とつなぐ：問題を読みこみ、記録を書きこむ ----------
const USER={id:'yuri',name:'佑莉'},GAS_KEY='shakai-gas',QCACHE='shakai-q-cache',LOGQ='shakai-logq',PEND='shakai-pending';
const G={url:'',status:'',loading:false};
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
(()=>{const m=/[#&]gas=([^&]+)/.exec(location.hash);if(m){lsSet(GAS_KEY,decodeURIComponent(m[1]));history.replaceState(null,'',location.pathname+location.search);}G.url=lsGet(GAS_KEY)||'';})();
const setKey=x=>{x=String(x).trim();return x==='地理'?'g':x==='公民'?'p':/^[123]$/.test(x)?'h'+x:/^歴史\s*[123]$/.test(x)?'h'+x.slice(-1):'';};
const sheetRows=v=>v.map((r,i)=>{const sp=x=>String(x||'').split(/[、,，]/).map(t=>t.trim()).filter(Boolean),q=String(r[4]).trim();
  let h=0;for(const c of q)h=(h*31+c.charCodeAt(0))>>>0;const id=String(r[0]).trim()||'n'+h.toString(36);
  return{id,set:setKey(r[1]),k:String(r[2]).trim()||id,lv:parseInt(r[3])||1,q,a:String(r[5]).trim().replace(/%/g,'％'),acc:sp(r[6]).concat(ALIAS[id]||[]),ng:sp(r[7])};});
function useRows(v){try{const q=buildQS(sheetRows(v));if(q.length>=30){QSALL=q;exApply();return true;}}catch(e){}return false;}
(()=>{try{const c=JSON.parse(lsGet(QCACHE)||'null');if(G.url&&c)useRows(c);}catch(e){}})();
function gasGet(params){const q=Object.keys(params).map(k=>k+'='+encodeURIComponent(params[k])).join('&');
  return fetch(G.url+(G.url.includes('?')?'&':'?')+q,{redirect:'follow'}).then(r=>r.json());}
function gasPost(body){return fetch(G.url,{method:'POST',body:JSON.stringify(body),redirect:'follow'}).then(r=>r.json());}
const pendingLog=()=>{try{return JSON.parse(lsGet(LOGQ)||'[]');}catch(e){return [];}};
function queueLog(it){if(!G.url)return;const a=pendingLog();a.push(it);lsSet(LOGQ,JSON.stringify(a.slice(-2000)));}
const dayStr=n=>{const d=new Date(n*864e5);return d.getUTCFullYear()+'/'+(d.getUTCMonth()+1)+'/'+d.getUTCDate();};
// 「◯◯の問題」シート：出たことのある問題を 1問1行で（保存のたびに まるごと書きかえ）。列の数は 10こ のまま
// セット｜しゅるい｜レベル｜問題｜答え｜いまの状態｜出た回数｜○｜×｜出た日と○×（本番）
function tableRows(){const H={};for(const l of S.log){const dd=String(l.d).split('-'),k=dd[1]+'/'+dd[2],h=H[l.q]||(H[l.q]=[]),e=h[h.length-1];if(e&&e[0]===k)e[1]+=l.ok?'○':'×';else h.push([k,l.ok?'○':'×']);}
  const ord=Object.keys(SETS);
  return QS.filter(q=>S.rec[q.id]).map(q=>{const r=S.rec[q.id],bad=r.lastOk===false,n=r.n||0,ok=r.ok||0,td=r.td||0;
    return[SETS[q.set].name,isT(q)?'じゅくリベンジ':isK(q)?'じゅくテキスト':'ふつう',q.lv,(q.fig?'【'+q.fig.t+':'+q.fig.v+'】':'')+q.q,q.a,
      isP(q)?(td>=T_NEED?'卒業（ふつうの問題に まざる）':(bad?'×：つぎの日に リベンジ／':'')+'あと '+(T_NEED-td)+'日 ○で 卒業'):bad?'×：つぎの日に リベンジ':'○',
      n,ok,n-ok,(H[q.id]||[]).map(e=>e[0]+e[1]).join('　'),ord.indexOf(q.set)];})
   .sort((a,b)=>a[10]-b[10]||b[6]-a[6]||b[8]-a[8]).map(r=>r.slice(0,10));}
function summary(){const L=lvInfo(S.exp),o=S.log.filter(x=>x.ok).length;
  return{exp:S.exp,lv:L.l,caught:ALLMON.filter(m=>S.caught[m]).length+'/'+ALLMON.length,badges:badgeGot()+(S.champ?'＋👑':''),due:QS.filter(q=>S.rec[q.id]&&S.rec[q.id].lastOk===false).length,
    right:o+'/'+S.log.length,streak:S.streak.n||0};}
// 記録を 二重に 書かない しくみ：送りはじめに しるし（SENT）を つけ、返事が 来たら 消す。返事の前に 閉じた ときは、
// つぎに 送る前に Google の S.logSent[この端末]（書きこみずみの さいごの 時刻）を 見て、もう 入っている分は 送らない
const DEV=(()=>{let d=lsGet('memory-dev');if(!d){d=Math.random().toString(36).slice(2,9);lsSet('memory-dev',d);}return d;})(),SENT=LOGQ+'-sent',lsDel=k=>{try{localStorage.removeItem(k);}catch(e){}};
let PQ=Promise.resolve();
function pushSave(){if(!G.url)return Promise.resolve(false);lsSet(PEND,'1');return PQ=PQ.then(doPush,doPush);}   // 1つずつ 順番に 送る
async function checkSent(){const at=+lsGet(SENT)||0;if(!at)return;
  for(;;){const r=await gasGet({a:'load',kid:USER.id});if(!r||!r.ok)throw new Error('load');const t=((r.rec||{}).logSent||{})[DEV]||0,q=pendingLog(),rest=q.filter(x=>!(x.t<=t));
    if(rest.length<q.length||!q.length){lsSet(LOGQ,JSON.stringify(rest));break;}
    if(Date.now()-at>40000)break;await new Promise(ok=>setTimeout(ok,5000));}   // まだ 書きこみの とちゅうかも しれない間は 待つ
  lsDel(SENT);}
async function doPush(){try{await checkSent();const log=pendingLog(),ls=Object.assign({},S.logSent);if(log.length){ls[DEV]=Math.max(ls[DEV]||0,log[log.length-1].t||0);lsSet(SENT,String(Date.now()));}
    const j=await gasPost({a:'save',c:USER.id,name:USER.name,data:Object.assign({},S,{summary:summary(),logSent:ls}),log,table:tableRows()});
    lsDel(SENT);if(!j||!j.ok)throw new Error('save');S.logSent=ls;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}lsSet(LOGQ,JSON.stringify(pendingLog().slice(log.length)));if(!pendingLog().length)lsDel(PEND);G.status='ok';return true;
  }catch(e){G.status='err';return false;}}
async function syncStart(){if(!G.url)return;G.loading=true;
  try{const [w,r]=await Promise.all([gasGet({a:'words'}),gasGet({a:'load',kid:USER.id})]);
    if(w&&w.ok&&w.rows&&useRows(w.rows))lsSet(QCACHE,JSON.stringify(w.rows));
    if(r&&r.ok&&r.rec&&((r.rec.savedAt||0)>(S.savedAt||0)||!S.log.length)){const keep={manual:S.manual,bgm:S.bgm};S=Object.assign(S,r.rec,keep);delete S.summary;normS();try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
    if(r&&r.ok&&r.rec&&r.rec.logSent){const m=Object.assign({},r.rec.logSent);for(const k in S.logSent||{})m[k]=Math.max(m[k]||0,S.logSent[k]);S.logSent=m;}
    G.status='ok';
  }catch(e){G.status='err';}
  G.loading=false;}
async function gasConnect(){const u=$('gasurl').value.trim(),m=$('gasmsg');
  if(!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)){m.textContent='URLが ちがうようです（https://script.google.com/… を はりつけてください）';return;}
  G.url=u;m.textContent='たしかめています…';
  try{const j=await gasGet({});if(!j||!j.ok)throw 0;}catch(e){m.textContent='つながりませんでした。URLと「アクセスできるユーザー：全員」を たしかめてください';G.url=lsGet(GAS_KEY)||'';return;}
  lsSet(GAS_KEY,u);await syncStart();await pushSave();drawSet();}
const dstr=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today=()=>dstr(new Date());
const yesterday=()=>dstr(new Date(Date.now()-864e5));
const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function lvInfo(exp){let l=1,need=80;while(exp>=need&&l<50){exp-=need;l++;need=60+20*l;}return{l,cur:exp,need};}
const formOf=l=>l>=18?2:l>=8?1:0;
function ensureDay(){if(S.day.d!==today())S.day={d:today(),crit:0,best:0,combo:0,battles:0,wins:0,ok:0,done:[]};}

// ---------- ミッション ----------
const MISS=[
 {id:'crit',t:'2秒以内に 5回 こたえる',n:5},
 {id:'best',t:'1回のたたかいで 8問 せいかい',n:8},
 {id:'combo',t:'5コンボを だす',n:5},
 {id:'battles',t:'3セット たたかう',n:3},
 {id:'wins',t:'モンスターを 1ぴき ゲット',n:1},
 {id:'ok',t:'あわせて 20問 せいかい',n:20},
];
function todayMiss(){let h=0;for(const c of today())h=(h*31+c.charCodeAt(0))>>>0;const a=MISS.slice(),o=[];
  while(o.length<3){h=(h*1103515245+12345)>>>0;o.push(a.splice(h%a.length,1)[0]);}return o;}
const ITEM={power:'ちからのまが玉',flute:'レアよびのふえ',heal:'げんきの おにぎり'};

// ---------- 音 ----------
let AC=null;
const NT={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
const hz=(n,tr=0)=>{const m=n.match(/^([A-G]#?)(\d)$/);return 440*Math.pow(2,(NT[m[1]]-9+tr)/12+(m[2]-4));};
const SONGS={
 battle:{bpm:150,wave:'square',drum:1,tr:0,lead:'A4 C5 E5 A5 G5 E5 C5 E5 F4 A4 C5 F5 E5 C5 A4 C5 G4 B4 D5 G5 F5 D5 B4 D5 E5 E5 G#4 B4 E5 D5 C5 B4 A4 C5 E5 A5 B5 A5 G5 E5 F5 E5 D5 C5 D5 C5 A4 F4 G4 A4 B4 D5 G5 B5 A5 G5 A5 - E5 - A4 - - -'.split(' '),bass:'A2 F2 G2 E2 A2 F2 G2 A2'.split(' ')},
 boss:{bpm:168,wave:'sawtooth',drum:1,tr:-5,lead:'A4 A4 C5 A4 E5 A4 C5 A4 G#4 G#4 B4 G#4 E5 G#4 B4 G#4 G4 G4 B4 G4 D5 G4 B4 D5 F5 E5 D5 C5 B4 C5 D5 E5 A4 A4 C5 A4 E5 A4 A5 E5 F5 F5 A5 F5 D5 F5 A5 F5 E5 D5 C5 B4 C5 D5 E5 G#5 A5 - A5 - A5 - E5 -'.split(' '),bass:'A2 E2 G2 F2 A2 D2 E2 A2'.split(' ')},
 walk:{bpm:120,wave:'square',drum:0,tr:0,lead:'G4 C5 E5 G5 E5 C5 D5 E5 F5 A5 G5 F5 E5 - C5 - A4 D5 F5 A5 F5 D5 E5 F5 G5 B5 A5 G5 F5 - D5 - G4 C5 E5 G5 C6 G5 E5 G5 A5 C6 B5 A5 G5 - E5 - F5 E5 D5 F5 E5 D5 C5 E5 D5 - G4 - C5 - - -'.split(' '),bass:'C3 F2 D3 G2 C3 F2 F2 G2'.split(' ')},
 map:{bpm:104,wave:'triangle',drum:0,tr:0,lead:'C5 E5 G5 E5 C5 E5 G5 - A4 C5 E5 C5 A4 C5 E5 - F4 A4 C5 A4 F4 A4 C5 D5 G4 B4 D5 B4 G4 - D5 - E5 G5 C6 G5 E5 G5 C6 - D5 F5 A5 F5 D5 F5 A5 - C5 E5 G5 E5 F5 E5 D5 C5 B4 D5 G5 D5 C5 - - -'.split(' '),bass:'C3 A2 F2 G2 C3 D3 F2 G2'.split(' ')},
};
const music={cur:null,timer:0,step:0,next:0,gain:null,noise:null,
  init(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();this.gain=AC.createGain();this.gain.gain.value=.5;this.gain.connect(AC.destination);
    const b=AC.createBuffer(1,AC.sampleRate*.1,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=b;}catch(e){AC=null;}},
  note(f,t,d,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.gain);o.start(t);o.stop(t+d+.02);},
  play(name){if(this.cur===name)return;this.stop();this.cur=name;if(!S.bgm||!AC)return;this.step=0;this.next=AC.currentTime+.06;this.timer=setInterval(()=>this.tick(),80);},
  stop(){clearInterval(this.timer);this.timer=0;this.cur=null;},
  tick(){const s=SONGS[this.cur];if(!s||!AC)return;const dt=30/s.bpm;
    while(this.next<AC.currentTime+.25){const i=this.step%s.lead.length,n=s.lead[i],t=this.next;
      if(n!=='-')this.note(hz(n,s.tr),t,dt*1.6,s.wave,s.wave==='triangle'?.16:.07);
      const b=s.bass[Math.floor(i/8)%s.bass.length];this.note(hz(b,s.tr)*(i%2?2:1),t,dt*.9,'triangle',.17);
      if(s.drum){const src=AC.createBufferSource(),g=AC.createGain();src.buffer=this.noise;g.gain.setValueAtTime(i%2?.03:.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);src.connect(g).connect(this.gain);src.start(t);
        if(i%4===0){const o=AC.createOscillator(),k=AC.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);k.gain.setValueAtTime(.3,t);k.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(k).connect(this.gain);o.start(t);o.stop(t+.16);}}
      this.step++;this.next+=dt;}},
  duck(on){if(AC&&this.gain)this.gain.gain.setTargetAtTime(on?.03:.5,AC.currentTime,.04);}};
function tone(f,d,type='square',at=0,vol=.12){music.init();if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,AC.currentTime+at);
  g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+at+d);o.connect(g).connect(AC.destination);o.start(AC.currentTime+at);o.stop(AC.currentTime+at+d+.02);}catch(e){}}
const sfx={pico(){tone(880,.07);tone(1320,.1,'square',.07);},
  hit(){tone(180,.12,'sawtooth');tone(90,.18,'sawtooth',.06);},
  crit(){tone(240,.1,'sawtooth',0,.16);tone(520,.1,'square',.08);tone(780,.12,'square',.16);tone(120,.3,'sawtooth',.16,.16);},
  miss(){tone(140,.3,'triangle');tone(100,.35,'triangle',.15);},
  win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.18,'square',i*.13));},
  lose(){[392,330,262].forEach((f,i)=>tone(f,.25,'triangle',i*.2));},
  lvup(){[659,784,988,1319].forEach((f,i)=>tone(f,.14,'square',i*.09));},
  evo(){for(let i=0;i<12;i++)tone(400+i*70,.1,'triangle',i*.07);},
  appear(){tone(300,.1,'sawtooth');tone(450,.1,'sawtooth',.1);tone(600,.2,'sawtooth',.2);}};
document.addEventListener('pointerdown',()=>{music.init();if(AC&&AC.state==='suspended')AC.resume();if(S.bgm&&AC&&!music.timer){const c=music.cur||'map';music.cur=null;music.play(c);}});
function setBgm(v){S.bgm=v;save();const c=music.cur||'map';music.stop();if(v)music.play(c);}

// ---------- 画面 ----------
function show(n){$('app').classList.toggle('wide',(n==='world'||n==='battle')&&innerWidth>=760);document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));$('s-'+n).classList.add('on');
  if(n==='zukan')drawZukan();if(n==='rec')drawRec();if(n==='set')drawSet();if(n==='mis')drawMis();}
const badgeSvg=(e,ch)=>`<svg viewBox="0 0 44 44"><path d="M14 2h16l-3 14h-10z" fill="${e.col}" stroke="#33231a" stroke-width="2"/><circle cx="22" cy="27" r="14" fill="#ffd95a" stroke="#33231a" stroke-width="2.5"/><circle cx="22" cy="27" r="10" fill="none" stroke="#c9972e" stroke-width="1.5"/><text x="22" y="32" font-size="13" font-weight="700" text-anchor="middle" fill="#7a2d12">${ch||e.name[0]}</text></svg>`;
function slot(id,cls=''){const c=S.caught[id],s=S.seen[id];return `<div class="in ${c?'':'sil'} ${cls}">${c||s?artSvg(id):'<svg viewBox="0 0 120 120"><text x="60" y="78" font-size="50" text-anchor="middle" fill="#33231a" opacity=".3">？</text></svg>'}</div>`;}
// ---------- さいしょの画面：あいぼうの へや ----------
let useSel={power:false,flute:false},talkI=0,talkL=[];
function roomSvg(o){const O='#33231a',K=`stroke="${O}" stroke-width="3" stroke-linejoin="round"`;let s='';
  s+=`<rect width="400" height="400" fill="#f9ecd0"/>`;for(let x=0;x<400;x+=40)s+=`<rect x="${x}" width="20" height="400" fill="#f5e3bd"/>`;
  s+=`<rect y="400" width="400" height="240" fill="#d39a5c"/>`;
  for(let i=0;i<5;i++){const y=400+i*48;s+=`<path d="M0 ${y} H400" stroke="#a9733c" stroke-width="2"/>`;for(let x=(i%2?60:0);x<400;x+=120)s+=`<path d="M${x+40} ${y} v48" stroke="#a9733c" stroke-width="2"/>`;}
  s+=`<rect x="-4" y="390" width="408" height="12" fill="#8a5a34" stroke="${O}" stroke-width="2"/>`;
  s+=`<ellipse cx="200" cy="548" rx="138" ry="48" fill="#e8452c" ${K}/><ellipse cx="200" cy="548" rx="112" ry="37" fill="#ffd95a" stroke="${O}" stroke-width="2"/><ellipse cx="200" cy="548" rx="84" ry="26" fill="#f6b84a"/>`;
  // けいじばん（ミッション）
  s+=`<rect x="20" y="108" width="100" height="80" rx="5" fill="#b9793f" ${K}/><rect x="27" y="115" width="86" height="66" fill="#e6c58d"/>`;
  [[31,121,'#fffdf4'],[58,127,'#fff1b8'],[85,120,'#dff0ff']].forEach((n,i)=>{s+=`<rect x="${n[0]}" y="${n[1]}" width="24" height="30" fill="${n[2]}" stroke="${O}" stroke-width="1.5"/><circle cx="${n[0]+12}" cy="${n[1]+2}" r="3" fill="#e8452c" stroke="${O}" stroke-width="1"/><path d="M${n[0]+5} ${n[1]+12} h14M${n[0]+5} ${n[1]+18} h10" stroke="#b8a888" stroke-width="2"/>`
    +(i<o.mis?`<path d="M${n[0]+4} ${n[1]+16} l6 7 l11 -15" fill="none" stroke="#1a9a3a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`:'');});
  // バッジの がく
  s+=`<rect x="280" y="108" width="100" height="80" rx="5" fill="#8a5a34" ${K}/><rect x="288" y="116" width="84" height="64" fill="#2f4a6a" stroke="${O}" stroke-width="1.5"/>`;
  for(let i=0;i<8;i++){const cx=300+i%4*20,cy=134+Math.floor(i/4)*26,on=i<o.badge;s+=`<path d="M${cx-4} ${cy-12} h8 l-2 8 h-4z" fill="${on?'#e8452c':'#445a74'}"/><circle cx="${cx}" cy="${cy}" r="7.5" fill="${on?'#ffd95a':'#51667f'}" stroke="${on?O:'#3a4c62'}" stroke-width="1.5"/>`;}
  // 本だな（ずかん）
  s+=`<rect x="14" y="246" width="96" height="156" rx="4" fill="#a9733c" ${K}/>`;
  const bc=['#e8452c','#2f8fe0','#3f9450','#ffd95a','#a05ac0','#ff9a3a','#5ab8c8'];
  for(let r=0;r<3;r++){const y0=255+r*48;s+=`<rect x="21" y="${y0}" width="82" height="41" fill="#6b4426"/>`;let x=24,k=r*3;
    while(x<96){const w=8+((k*7)%5),hh=28+((k*5)%10);if(x+w>100)break;if(r===1&&k%7===3){s+=`<circle cx="${x+8}" cy="${y0+31}" r="9" fill="#ffd95a" stroke="${O}" stroke-width="1.5"/><circle cx="${x+5}" cy="${y0+29}" r="1.5" fill="${O}"/><circle cx="${x+11}" cy="${y0+29}" r="1.5" fill="${O}"/>`;x+=20;}
      else{s+=`<rect x="${x}" y="${y0+41-hh}" width="${w}" height="${hh}" fill="${bc[k%7]}" stroke="${O}" stroke-width="1.5"/>`;x+=w+1;}k++;}}
  // とびら（ぼうけん）
  s+=`<rect x="298" y="236" width="84" height="22" rx="5" fill="${O}"/><text x="340" y="252" text-anchor="middle" font-size="13" font-weight="700" fill="#ffd95a">ぼうけん</text>`;
  s+=`<rect x="296" y="262" width="88" height="140" rx="6" fill="#8a5a34" ${K}/>`;
  if(o.open)s+=`<path d="M304 402 L250 462 H420 L376 402Z" fill="#fff6c8" opacity=".5"/><rect x="304" y="270" width="72" height="132" fill="#fff6c8" ${K}/><path d="M304 362 Q330 338 352 354 Q366 346 376 352 V402 H304Z" fill="#9ad86a"/><circle cx="356" cy="298" r="11" fill="#ffe04a"/><path d="M376 270 L396 280 V414 L376 402Z" fill="#b9793f" ${K}/><circle cx="390" cy="346" r="3.5" fill="#ffd95a" stroke="${O}" stroke-width="1.5"/>`;
  else s+=`<rect x="304" y="270" width="72" height="132" rx="3" fill="#b9793f" ${K}/><rect x="312" y="278" width="56" height="50" rx="3" fill="#a5672f" stroke="${O}" stroke-width="1.5"/><rect x="312" y="338" width="56" height="54" rx="3" fill="#a5672f" stroke="${O}" stroke-width="1.5"/><circle cx="366" cy="334" r="4" fill="#ffd95a" stroke="${O}" stroke-width="1.5"/>`;
  // ノート（きろく）
  s+=`<g transform="translate(0 122)"><path d="M28 422 L66 412 L106 422 V458 L66 448 L28 458Z" fill="#fffdf4" ${K}/><path d="M66 412 V448" stroke="${O}" stroke-width="2"/><path d="M36 430 l5 6 l9 -11" fill="none" stroke="#1a9a3a" stroke-width="3" stroke-linecap="round"/><path d="M36 444 l10 -3" stroke="#b8a888" stroke-width="2"/><path d="M76 424 l9 9 M85 424 l-9 9" stroke="#e8452c" stroke-width="3" stroke-linecap="round"/><path d="M76 440 l20 5" stroke="#b8a888" stroke-width="2"/>`
   +`<path d="M88 398 l20 10 l-4 7 l-20 -10z" fill="#ffd21a" ${K}/><path d="M84 405 l-8 -1 l4 -6z" fill="#f6d8b0" stroke="${O}" stroke-width="1.5"/>`
  // たからばこ（どうぐ）
   +`<rect x="296" y="422" width="80" height="40" rx="4" fill="#b9793f" ${K}/><path d="M296 424 Q296 396 336 396 Q376 396 376 424Z" fill="#d39a5c" ${K}/><path d="M312 398 V462M360 398 V462" stroke="#8a5a34" stroke-width="5"/><rect x="329" y="414" width="14" height="19" rx="3" fill="#ffd95a" ${K}/><circle cx="336" cy="424" r="2.5" fill="${O}"/>`
   +(o.items?`<path d="M384 396 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5Z M292 404 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2 -4.5 -4.5 -2 4.5 -2Z" fill="#fff6a0" stroke="${O}" stroke-width="1"/>`:'')+`</g>`;
  return `<svg viewBox="0 0 400 640" preserveAspectRatio="none">${s}</svg>`;}
const WINF=`<svg viewBox="0 0 128 120" preserveAspectRatio="none"><path d="M8 8 H120 V104 H8Z M64 8 V104 M8 56 H120" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linejoin="round"/><path d="M8 8 H120 V104 H8Z" fill="none" stroke="#33231a" stroke-width="2"/><path d="M4 4 H124" stroke="#33231a" stroke-width="5" stroke-linecap="round"/><path d="M6 6 Q8 60 28 78 Q10 84 6 104Z M122 6 Q120 60 100 78 Q118 84 122 104Z" fill="#e8452c" stroke="#33231a" stroke-width="2" stroke-linejoin="round"/><rect x="0" y="104" width="128" height="10" rx="3" fill="#a9733c" stroke="#33231a" stroke-width="2"/></svg>`;
function homeState(){const nAll=S.days[today()]||0,sq=seq(),NQ=sq.length,allDone=nAll>=LAPS*NQ,lap=Math.min(Math.floor(nAll/NQ),LAPS-1),n=allDone?NQ:nAll-lap*NQ,si=setNow();
  return{nAll,sq,NQ,allDone,lap,n,si,sg:stgNow(si),st:S.course[si],dn:dueList(S.rec)};}
const shortSet=k=>SETS[k].sub==='歴史'?SETS[k].name.replace('歴史：','').replace('・現代','').replace(/〜.*/,'〜'):SETS[k].sub;
function homeLines(h){const L=[],hr=new Date().getHours(),hi=hr<10?'おはよう！':hr<18?'やあ！':'こんばんは！';
  if(h.allDone)L.push(LAPS+'しゅう クリア！\nゆっくり 休もう','また あした、\nいっしょに がんばろう！');
  else{L.push(h.nAll===0?hi+'\n'+shortSet(h.sq[0])+'から いこう！':h.n===0?(h.lap+1)+'しゅう目も いく？\nとびらを おしてね':'つぎは '+h.sg.place+'！\nあと '+(h.NQ-h.n)+'セットだよ');
    if(h.st.since>=NEED&&(h.st.gym||0)<GYMN)L.push('🏟 '+GYMS[h.si][h.st.gym||0].name+'で\nリーダーが まっている！');
    else if(remWait(h.si))L.push('🏟 '+GYMS[h.si][remZ(h.si)].name+'で\nリーダーと さいせん！');
    if(badgeGot()>=badgeAll()&&!S.champ)L.push('👑 バッジが そろった！\nまどの 地図から リーグへ！');
    if(h.dn.length)L.push('まえの ×が '+h.dn.length+'問 あるよ。\nリベンジしよう！');
    if(tLeft())L.push('じゅくリベンジが\nあと '+tLeft()+'問。さきに 出るよ！');
    if(kLeft())L.push('じゅくテキストが\nあと '+kLeft()+'問。さきに 出るよ！');
    if(djLetters())L.push('✉ 挑戦状が '+djLetters()+'通\nとどいているよ！');
    if(S.items.power||S.items.flute)L.push('たからばこに\nどうぐが あるよ');
    if(S.day.done.length<3)L.push('けいじばんの ミッションも\n見てみてね');}
  L.push('ずかんは '+ALLMON.filter(m=>S.caught[m]).length+' / '+ALLMON.length+'。\nなかまを ふやそう！');
  if(S.streak.n>=2&&(S.streak.d===today()||S.streak.d===yesterday()))L.push('🔥 '+S.streak.n+'日れんぞく！\nすごいぞ！');
  return L;}
function hop(el){if(!el)return;el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');setTimeout(()=>el.classList.remove('hop'),1200);}
function talk(){music.init();talkI=(talkI+1)%talkL.length;$('rBub').textContent=talkL[talkI];hop($('rPm'));sfx.pico();}
function goHome(){mic.close();if(wBack())return;W.on=false;ensureDay();const L=lvInfo(S.exp),h=homeState();
  $('hSp').innerHTML=artSvg(S.partner);$('hName').textContent=monName(S.partner);$('hLv').textContent=L.l;$('hExp').style.width=(L.cur/L.need*100)+'%';
  $('hStreak').textContent=S.streak.n>0&&(S.streak.d===today()||S.streak.d===yesterday())?'🔥 '+S.streak.n+'日れんぞく':'';
  const got=badgeGot(),all=badgeAll(),zk=ALLMON.filter(m=>S.caught[m]).length,items=S.items.power+S.items.flute;
  if(!S.items.power)useSel.power=false;if(!S.items.flute)useSel.flute=false;
  $('rBg').innerHTML=roomSvg({mis:S.day.done.length,badge:Math.min(8,Math.ceil(got/all*8)),open:!h.allDone,items});
  $('rWin').innerHTML=bgSvg(h.sg.bg||h.sg.id);$('rWinF').innerHTML=WINF;
  $('rProg').innerHTML=`<b>${h.allDone?LAPS+'しゅう クリア！':'きょう '+(h.lap+1)+'しゅう目'}</b>`+h.sq.map((k,i)=>`<i class="${i<h.n?'dn':i===h.n&&!h.allDone?'nw':''}">${i<h.n?'✔':''}${shortSet(k)}</i>`).join('');
  const hs=(cls,x,y,w,hh,fn,label)=>`<button class="hs ${cls}" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%" onclick="${fn}"><span class="hl">${label}</span></button>`;
  $('rHot').innerHTML=hs('',5,16.9,25,14,"show('mis')",`ミッション<small>${S.day.done.length}/3</small>`)
   +hs('',34,15,32,20.3,'openMap()','まどの そと<small>ジムマップ</small>')
   +hs('',70,16.9,25,14,'openBadges()',`バッジ<small>${got}/${all}</small>`)
   +hs('',3.5,38.4,24,25.3,"show('zukan')",`ずかん<small>${zk}/${ALLMON.length}</small>`)
   +hs('go',72,36.9,26.5,26.9,'wEnter()',wFirstDone()?`そとへ ▶<small>歩いて ぼうけん</small>`:`はじめる ▶<small>きょう ${dayN()}/${seq().length}</small>`)
   +hs(h.dn.length?'rv':'',5,80.5,23,12,"show('rec')",`きろく<small>${h.dn.length?'×'+h.dn.length+'問':''}</small>`)
   +hs(useSel.power||useSel.flute?'rv':'',72,79.7,24,13,'openItems()',useSel.power||useSel.flute?'つかう ✔':`どうぐ<small>×${items}</small>`);
  const vis=ALLMON.filter(m=>S.caught[m]&&m!==S.partner&&!STARTERS.includes(m)).sort(()=>Math.random()-.5).slice(0,2);
  $('rVis').innerHTML=vis.map((m,i)=>`<button class="rvis" style="left:${i?61:23}%" onclick="hop(this)"><span>${monName(m)}</span><div class="in">${artSvg(m)}</div></button>`).join('');
  djHome();talkL=homeLines(h);talkI=0;$('rBub').textContent=talkL[0];
  show('home');music.play('map');if(!S.gymIntro)setTimeout(()=>{if($('s-home').classList.contains('on')&&!$('sheet').classList.contains('on'))openIntro();},400);}
function openItems(){const row=(k,d)=>`<label class="irow"><input type="checkbox" ${useSel[k]?'checked':''} ${S.items[k]?'':'disabled'} onchange="useSel.${k}=this.checked"><span>${ITEM[k]} × ${S.items[k]}<small>${d}</small></span></label>`;
  $('shIn').innerHTML=`<h1 style="padding-top:2px">たからばこ</h1><div class="note" style="text-align:center">チェックを入れると、つぎの ぼうけんの さいしょのセットで つかう</div>
   <div class="card">${row('power','こうげきが 1.2ばいに なる')}${row('flute','レアモンスターが かならず 出る（ジムリーダーの ときは 出ない）')}</div>
   <div class="note">どうぐは ミッションを クリアすると もらえる。</div><button class="btn small" onclick="$('sheet').classList.remove('on');goHome()">とじる</button>`;
  $('sheet').classList.add('on');}
// ---------- ジムマップ ----------
const curPos=()=>MAPN[S.pos]?S.pos:'fuji';
const mapData=(dest,click)=>({dest,legend:CKEY.map(k=>[SETS[k].name.replace('歴史：',''),GCOL[k]]),
  gyms:CKEY.flatMap(k=>GYMS[k].map((g,i)=>{const st=S.course[k],n=st.gym||0,state=n>i?'done':n===i?'open':'lock';
    return{at:g.at,col:GCOL[k],label:g.short,state,dots:state==='open'?'●'.repeat(st.since)+'○'.repeat(NEED-st.since):'',wait:(state==='open'&&st.since>=NEED)||(remWait(k)&&remZ(k)===i),click:click?`gymInfo('${k}',${i})`:''};})),
  league:{open:badgeGot()>=badgeAll(),won:!!S.champ,click:click?'leagueInfo()':''}});
const walker=()=>`<div class="tr">${artSvg('trainer')}</div><div class="pt">${artSvg(S.partner)}</div>`;
const mapHtml=(dest,from,click)=>{const [x,y]=MAPN[from];return `<div class="jmap">${gymMapSvg(mapData(dest,click))}<div class="mw" id="mw" style="left:${x/3}%;top:${y/4}%">${walker()}</div></div>`;};
function openMap(){const got=badgeGot(),all=badgeAll();
  $('shIn').innerHTML=`<h1 style="padding-top:2px">ジムマップ</h1><div class="note" style="text-align:center">ジムを おすと、リーダーが 見られる（バッジ ${got} / ${all}）</div>${mapHtml(null,curPos(),true)}<div id="gInfo"></div>`
   +(got>=all?`<button class="btn gold" onclick="champRun()">👑 チャンピオンリーグに いどむ</button>`:'')+`<button class="btn small" onclick="$('sheet').classList.remove('on')">とじる</button>`;
  $('sheet').classList.add('on');const h=homeState();if(got>=all&&!S.champ)leagueInfo();else if(!h.allDone)gymInfo(h.si,Math.min(S.course[h.si].gym||0,GYMN-1));}
const openCourses=openMap;
function gymInfo(k,i){const g=GYMS[k][i],st=S.course[k],n=st.gym||0,ace=aceOf(k,i),know=n>i||(n===i&&S.seen[ace]);
  $('gInfo').innerHTML=`<div class="gcard"><div class="gl ${n>=i?'':'un'}">${artSvg(g.ld)}</div><div class="gt"><b>${g.name}</b><span class="gc" style="background:${GCOL[k]}">${SETS[k].name.replace('歴史：','')}</span><br>リーダー：${n>=i?g.ldn:'？？？'}　きりふだ：${know?monName(ace):'？？？'}<br>
    ${n>i?'🏅 バッジを もらった<br>'+(S.caught[ace+'2']?'✨ きりふだが '+monName(ace+'2')+'に しんかした':n<GYMN?'（この道の ジムを 2つ クリアすると、さいせん できる）':remZ(k)!==i?'（さいせんは '+GYMS[k][remZ(k)].name+'の あと）':st.since>=REM?'🏟 つぎの「'+SETS[k].name+'」で さいせん！ かつと きりふだが しんか':'さいせんまで あと '+(REM-(st.since||0))+'回 かつ（かつと きりふだが しんか）'):n<i?'🔒 さきに '+GYMS[k][0].name+'を クリアしよう':st.since>=NEED?'🏟 つぎの「'+SETS[k].name+'」で リーダーと しょうぶ！':'あと '+(NEED-st.since)+'回 かつと いどめる　'+'●'.repeat(st.since)+'○'.repeat(NEED-st.since)}
    <br><button class="btn small" style="width:auto;padding:5px 12px;margin-top:5px" onclick="openCourse('${k}')">出てくる モンスターを 見る</button></div></div>`;}
function leagueInfo(){const ok=badgeGot()>=badgeAll();
  $('gInfo').innerHTML=`<div class="gcard"><div class="gl ${ok?'':'un'}">${artSvg(CHAMP.ld)}</div><div class="gt"><b>チャンピオンリーグ</b><span class="gc" style="background:#b01c2a">ぜんぶ</span><br>チャンピオン：${ok?CHAMP.ldn:'？？？'}<br>
    ${S.champ?'👑 でんどう入り！ なんどでも いどめる':ok?'地理・歴史・公民から 2問ずつ、10問で しょうぶ！':'🔒 バッジを 10こ あつめると いどめる（いま '+badgeGot()+'こ）'}</div></div>`;}
const badgeAll=()=>CKEY.length*GYMN,badgeGot=()=>CKEY.reduce((a,k)=>a+gymN(k),0);
function openBadges(){const all=badgeAll(),got=badgeGot();
  $('shIn').innerHTML=`<h1 style="padding-top:2px">バッジケース</h1><div class="note" style="text-align:center">ジムリーダーに かつと バッジが もらえる（${got} / ${all}）</div>`
   +(S.champ?'<div class="card" style="text-align:center;background:#fff1b8;font-size:17px">👑 でんどう入り！ チャンピオンに かった！</div>':got>=all?'<div class="card" style="text-align:center;background:#fff1b8;font-size:15px">バッジが そろった！ まどの 地図から チャンピオンリーグへ</div>':'')
   +`<div class="bcase" style="grid-template-columns:repeat(5,1fr)">`+[0,1].map(i=>CKEY.map(k=>{const g=GYMS[k][i],ok=gymN(k)>i;return `<div class="${ok?'':'off'}">${badgeSvg({col:GCOL[k],name:g.short},g.short[0])}<span>${ok?g.short:'？？？'}</span></div>`;}).join('')).join('')+`</div>`
   +`<button class="btn small" onclick="openMap()">ジムマップを 見る</button><button class="btn small" onclick="$('sheet').classList.remove('on')">とじる</button>`;
  $('sheet').classList.add('on');}
function openCourse(k){const c=COURSES[k],st=S.course[k],n=st.gym||0,lab={c:'ふつう',r:'★レア',b:'きりふだ'};
  $('shIn').innerHTML=`<h1 style="padding-top:2px">${c.name}</h1><div class="note" style="text-align:center">${SETS[k].name}の セットで ここを進むよ</div>`
   +GYMS[k].map((g,i)=>`<div class="zh">${g.name}の まわり${n>i?'　🏅':''}</div>`+g.st.map(j=>{const e=STG(k)[j],ms=e.mons;return `${g.st.length>1?`<div class="note">${e.place}</div>`:''}<div class="slots" style="flex-wrap:wrap">${ms.map(m=>`<div style="width:${ms.length>3?'23%':'31%'}">${slot(m)}${S.caught[m]?monName(m):S.seen[m]?'？？？':'？'}<div class="note">${lab[kindOf(m)]}${S.caught[m+'2']?' ✨':''}</div></div>`).join('')}</div>`;}).join('')).join('')
   +`<div class="card" style="font-size:14px">${n>=GYMN?'🏅 この道の ジムを 2つとも クリア！':st.since>=NEED?'つぎに この道を通ると、'+GYMS[k][n].name+'の リーダーと しょうぶ！':'この道で あと '+(NEED-st.since)+'回 かつと、'+GYMS[k][n].name+'に いどめる'}<br>これまでの かち：${st.wins}回${n?'／バッジ '+n+'こ':''}</div>
   <button class="btn small" onclick="openMap()">ジムマップに もどる</button><button class="btn small" onclick="$('sheet').classList.remove('on')">とじる</button>`;
  $('sheet').classList.add('on');}
// はじめに 1回だけ：ものがたりの せつめい
function openIntro(){$('shIn').innerHTML=`<h1 style="padding-top:2px">10のジムと チャンピオン</h1><div class="gcard"><div class="gl">${artSvg('trainer')}</div><div class="gt" style="font-size:14px;line-height:1.75">日本じゅうに、<b>10の ジム</b>が ある。<br>ジムの まわりで <b>5回 かつ</b>と、<br><b>ジムリーダー</b>に いどめるぞ。</div></div>
   <div class="gcard"><div class="gl">${artSvg(CHAMP.ld)}</div><div class="gt" style="font-size:14px;line-height:1.75"><b>バッジを 10こ</b> あつめたら、<br>富士山の <b>チャンピオンリーグ</b>へ！<br>あいぼうと チャンピオンを めざそう。</div></div>
   <button class="btn gold" onclick="S.gymIntro=1;save();openMap()">ジムマップを 見る</button>`;$('sheet').classList.add('on');}
function openEnding(){$('shIn').innerHTML=`<h1 style="padding-top:2px">👑 でんどう入り 👑</h1><div class="endc"><div class="e1">${artSvg('trainer')}</div><div class="e2">${artSvg(S.partner)}</div></div>
   <div class="card" style="font-size:16px;line-height:1.8;text-align:center;background:#fff1b8">10の ジムを めぐり、チャンピオンに かった！<br><b>${monName(S.partner)}</b>と いっしょに 学んだ ことは、<br>ぜんぶ きみの 力に なっている。<br>じしんを もって、本番へ！<div class="note">${S.champD||today()}　でんどう入り</div></div>
   <button class="btn gold" onclick="$('sheet').classList.remove('on')">とじる</button>`;$('sheet').classList.add('on');sfx.lvup();}
function go(){if(G.loading){alert('Googleから 読みこみ中です。少し待って もう一度 おしてください。');return;}const n=S.days[today()]||0;
  if(n>=LAPS*seq().length){alert('きょうの '+LAPS+'しゅうは おわりました。おつかれさま！ また あした。');return;}
  const use={power:useSel.power&&S.items.power>0,flute:useSel.flute&&S.items.flute>0};useSel={power:false,flute:false};
  run(use);}
// セットを続けて進める。セットの前に、地図の上を つぎの場所まで 歩く
async function run(use){const res=[];
  for(;;){const first=!res.length,k=setNow(),sg=stage(k),st=S.course[k],bossNext=(st.since>=NEED&&(st.gym||0)<GYMN)||remWait(k);
    if(!await travel(sg.gy.at,bossNext?sg.gy.name+'へ！\nリーダーの '+sg.gy.ldn+'が まっている':sg.gy.name+'を めざして\n'+sg.place+'を すすむ',!first))break;
    res.push(await battle(k,sg,first?use:{power:false,flute:false}));
    if(dayN()%seq().length===0)break;}
  showResult(res);}
async function champRun(){if(G.loading){alert('Googleから 読みこみ中です。少し待って もう一度 おしてください。');return;}if(badgeGot()<badgeAll())return;$('sheet').classList.remove('on');
  const sg={i:0,z:0,gy:CHAMP,bg:'chiri',gbg:'chiri',place:CHAMP.name,type:'ぜんぶ',commons:[],rares:[],boss:CHAMP.ace,pref:null};
  if(!await travel('league','チャンピオンリーグへ！\nチャンピオンの '+CHAMP.ldn+'が まっている',true,'やめて もどる'))return goHome();
  const first=!S.champ,r=await battle('L',sg,{power:false,flute:false});showResult([r]);if(r.win&&first)openEnding();}
async function travel(dest,msg,canQuit,quitLabel){music.init();const from=curPos(),rt=mapRoute(from,dest),pts=rt.map(n=>MAPN[n]);let quit=false;
  show('map');music.play('walk');$('mapIn').innerHTML=mapHtml(dest,from,false);$('mapMsg').textContent=msg;
  const b=$('mapBtns');b.innerHTML='';if(canQuit){const x=document.createElement('button');x.className='btn small ng';x.textContent=quitLabel||'きょうは ここまで';x.onclick=()=>{quit=true;};b.appendChild(x);}
  const mw=$('mw');let len=0;const cum=[0];for(let i=1;i<pts.length;i++){len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);cum.push(len);}
  const dur=len?Math.min(2600,1100+len*9):900;await sleep(350);mw.classList.add('walk');
  if(len&&mw.animate)mw.animate(pts.map((p,i)=>({left:p[0]/3+'%',top:p[1]/4+'%',offset:cum[i]/len})),{duration:dur*(window.__fast||1),easing:'linear',fill:'forwards'});
  for(let t=0;t<dur&&!quit;t+=100){await sleep(100);if(t%300===0)tone(190+(t/300%2)*45,.04,'triangle',0,.05);}
  b.innerHTML='';if(quit)return false;
  mw.classList.remove('walk');S.pos=dest;save();$('mapBang').className='on';sfx.appear();await sleep(700);$('mapBang').className='';return true;}

async function say(t,wait=600){$('qbox').style.display='none';$('mbox').style.display='flex';const m=$('msg');m.textContent='';
  for(const c of t){m.textContent+=c;await sleep(20);}await sleep(wait);}
function setHp(el,r){el.style.width=Math.max(0,r*100)+'%';el.style.background=r>.5?'#35c24b':r>.2?'#e8b923':'#e0452c';}
function anim(el,c,ms=380){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);return sleep(ms).then(()=>el.classList.remove(c));}
function choose(list){return new Promise(res=>{const b=$('btns');b.innerHTML='';list.forEach(([label,val,cls])=>{
  const x=document.createElement('button');x.className='btn '+(cls||'');x.textContent=label;x.onclick=()=>{b.innerHTML='';res(val);};b.appendChild(x);});});}
function sparks(xp,yp,n=14){const f=$('field');for(let i=0;i<n;i++){const s=document.createElement('div');s.className='spark';const a=Math.PI*2*i/n,d=60+Math.random()*50;
  s.style.left=xp+'%';s.style.top=yp+'%';s.style.setProperty('--x',Math.cos(a)*d+'px');s.style.setProperty('--y',Math.sin(a)*d+'px');s.style.background=['#ffe04a','#fff','#ff9f4a'][i%3];f.appendChild(s);setTimeout(()=>s.remove(),820);}}

// ---------- 1問：声で答える ----------
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);   // iPad の Safari は「Macintosh」と 名のるので、指の数で 見分ける
const LIMIT=IOS?8:5;   // iPad は 声が 文字に なるのが おそいので 8秒
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const LAPS=3;
// ---------- マイク：セットの間ずっと聞いておく（問題が出た瞬間から聞きとれるように） ----------
const mic={rec:null,live:false,want:false,h:null,onlive:null,denied:null,fin:0,last:'',base:0,pre:'',
  open(){this.want=true;if(this.rec||noMic())return;let r;try{r=new SR();}catch(e){return;}
    r.lang='ja-JP';r.interimResults=true;r.continuous=true;r.maxAlternatives=5;this.rec=r;this.fin=0;this.last='';this.base=0;this.pre='';
    r.onstart=()=>{if(this.rec!==r)return;this.live=true;const f=this.onlive;this.onlive=null;f&&f();};
    r.onresult=ev=>{if(this.rec!==r)return;let f=0;while(f<ev.results.length&&ev.results[f].isFinal)f++;this.fin=f;this.last=f<ev.results.length?ev.results[f][0].transcript:'';this.h&&this.h(ev);};
    r.onerror=ev=>{if(this.rec!==r)return;if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){this.want=false;const f=this.denied;f&&f(ev.error);}else if(this.onerr)this.onerr(ev.error);};
    r.onend=()=>{if(this.rec!==r)return;this.rec=null;this.live=false;if(this.want)setTimeout(()=>this.open(),60);};
    try{r.start();}catch(e){this.rec=null;}},
  mark(){this.base=this.rec?this.fin:0;this.pre=this.rec?this.last:'';},   // ここより前に聞こえた言葉は使わない
  drop(){const r=this.rec;this.rec=null;this.live=false;this.h=null;this.onlive=null;this.denied=null;this.onerr=null;try{r&&r.abort();}catch(e){}},
  fresh(){this.drop();if(this.want)setTimeout(()=>this.open(),120);},     // 1問おわるごとに新しくしておく
  close(){this.want=false;this.drop();}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)mic.close();});
// マイクが 使えない わけ。MICOFF は この ページを 開いている 間だけ（「せってい」は 書きかえない。開きなおすか「マイクのテスト」が 通れば もう一度 声で 答えられる）
let MICOFF='';
const noMic=()=>!SR||S.manual||!!MICOFF,micErrT=er=>({'not-allowed':'マイクの 許可が ありません','service-not-allowed':'声の 聞きとりが 使えません'+(IOS?'。iPadの「設定」→「プライバシーとセキュリティ」→「音声認識」で Safariを オンに':''),'audio-capture':'マイクが 見つかりません','network':'ネットに つながっていません'})[er]||er;
function ask(q,no,revenge,label){return new Promise(async resolve=>{window.__q=q;
  $('mbox').style.display='none';$('qbox').style.display='flex';
  $('qno').innerHTML='<span>'+(label||'問 '+no+' / 10')+'　レベル'+q.lv+'</span>'+(revenge?'<span class="rv">リベンジ！</span>':tWait(q)?'<span class="rv tj">じゅくリベンジ</span>':kWait(q)?'<span class="rv tk">じゅくテキスト</span>':'');
  $('qtext').textContent=q.q;$('figbox').innerHTML=figSvg(q.fig);$('figbox').className=q.fig?'on '+(q.fig.t==='記号'?'kigo':''):'';$('heard').textContent='';$('sec').textContent='';
  const g=$('gauge');g.style.width='100%';g.style.background='#35c24b';
  let done=false,t0=0,raf=0,heard='',stopping=false,lastH=-9;
  const el=()=>(performance.now()-t0)/1000;
  const finish=(ok,t,why)=>{if(done)return;done=true;cancelAnimationFrame(raf);mic.fresh();
    music.duck(false);$('btns').innerHTML='';$('figbox').className='';resolve({ok,t:Math.min(t,LIMIT),heard,why});};
  const tick=()=>{if(done)return;const e=el();g.style.width=Math.max(0,100-e/LIMIT*100)+'%';
    g.style.background=e<2?'#35c24b':e<3.5?'#e8b923':'#e0452c';$('sec').textContent=Math.min(e,LIMIT).toFixed(1)+'秒';
    if(e>=LIMIT&&!stopping&&(e-lastH>1.1||e>=LIMIT+3)){stopping=true;if(mic.rec){try{mic.rec.stop();}catch(e){}setTimeout(()=>finish(false,LIMIT,'time'),1200);}else finish(false,LIMIT,'time');}
    raf=requestAnimationFrame(tick);};
  const begin=()=>{if(t0)return;t0=performance.now();sfx.pico();tick();};
  music.duck(true);
  if(noMic()){begin();if(MICOFF&&!S.manual)$('heard').textContent='🎤 使えません（'+MICOFF+'）';const b=$('btns');b.innerHTML='';const x=document.createElement('button');x.className='btn';x.textContent='こたえを見る';
    x.onclick=async()=>{const t=el();cancelAnimationFrame(raf);$('qtext').textContent='こたえ：'+q.a;
      const v=await choose([['○ あってた',true,'ok'],['× ちがった',false,'ng']]);done=true;music.duck(false);$('figbox').className='';resolve({ok:v&&t<=LIMIT,t:Math.min(t,LIMIT),heard:'',why:t>LIMIT?'time':'self'});};
    b.appendChild(x);return;}
  const onres=ev=>{if(done)return;let all='',ok=false;
    for(let i=mic.base;i<ev.results.length;i++){const r=ev.results[i];let t=r[0].transcript;if(i===mic.base&&mic.pre&&t.startsWith(mic.pre))t=t.slice(mic.pre.length);all+=t;
      if(isMatch(q,t))ok=true;for(let j=1;j<r.length;j++)if(isMatch(q,r[j].transcript))ok=true;}
    if(isMatch(q,all))ok=true;
    if(all){if(all!==heard)lastH=el();heard=all;$('heard').textContent='🎤 '+all;}
    if(ok)finish(true,el());};
  mic.mark();mic.h=onres;mic.onerr=er=>{if(!done&&!heard&&er!=='no-speech'&&er!=='aborted')$('heard').textContent='🎤 エラー：'+micErrT(er);};
  // 断られたら：この問題は ×に せず、同じ問題を「自分で ○×」で 出しなおす
  mic.denied=er=>{if(done)return;done=true;cancelAnimationFrame(raf);MICOFF=micErrT(er);mic.drop();music.duck(false);$('btns').innerHTML='';$('figbox').className='';alert('マイクが 使えません（'+MICOFF+'）。\nいまは 自分で ○×を つけます。\nページを 開きなおすか、「せってい」の「マイクのテスト」が うまくいくと、声に もどります。');ask(q,no,revenge,label).then(resolve);};
  mic.open();if(mic.live)begin();else{mic.onlive=begin;setTimeout(begin,900);}
  $('btns').innerHTML='';const p=document.createElement('button');p.className='btn small ng';p.textContent='わからない';p.onclick=()=>finish(false,t0?el():0,'pass');$('btns').appendChild(p);});}

// ---------- 進化 ----------
async function evolve(from,to){if(S.caught[to]){if(S.partner===from)S.partner=to;return;}const o=$('ovl');o.classList.add('on');music.stop();
  $('ovSp').className='';$('ovSp').innerHTML='<div class="in">'+artSvg(from)+'</div>';$('ovMsg').textContent=monName(from)+'の からだが\nひかりだした！';await sleep(1600);sfx.evo();
  for(let i=0;i<11;i++){$('ovSp').className='white';$('ovSp').innerHTML='<div class="in">'+artSvg(i%2?to:from)+'</div>';await sleep(260-i*18);}
  $('ovSp').className='';$('ovSp').innerHTML='<div class="in">'+artSvg(to)+'</div>';sfx.win();
  $('ovMsg').textContent='おめでとう！\n'+monName(from)+'は\n'+monName(to)+'に\nしんかした！';
  S.caught[to]=1;S.seen[to]=1;if(S.partner===from)S.partner=to;save();await sleep(3200);o.classList.remove('on');}

// ---------- たたかい ----------
async function battle(ck,sg,use){
  music.init();ensureDay();
  let streakMsg='';
  if(S.streak.d!==today()){S.streak.n=S.streak.d===yesterday()?S.streak.n+1:1;S.streak.d=today();
    if(S.streak.n%7===0){S.items.flute+=2;streakMsg=`🔥 ${S.streak.n}日れんぞく！ ${ITEM.flute}を 2こ もらった`;}
    else if(S.streak.n%3===0){S.items.flute+=1;streakMsg=`🔥 ${S.streak.n}日れんぞく！ ${ITEM.flute}を もらった`;}}
  const wq=use.w||null,champ=ck==='L',st=champ?{wins:0,since:0,gym:0}:S.course[ck],gn=st.gym||0,gy=sg.gy,boss=champ||(!wq&&((st.since>=NEED&&gn<GYMN)||(gn>=GYMN&&(remZ(ck)>=0?(st.since||0)>=REM:Math.random()<.08))));if(boss)use.flute=false;
  const eid=boss?sg.boss:wq?wq.eid:wildPick(sg,use.flute),kind=boss?'b':kindOf(eid);
  if(use.power)S.items.power--;if(use.flute)S.items.flute--;
  const lvl=Math.min(gn,GYMN),maxHp0=champ?640:(kind==='b'?600+20*sg.z:kind==='r'?560+20*lvl:450+25*lvl)+(isEvo(eid)?40:0),maxHp=wq?Math.round(maxHp0*wq.qs.length/10*.8):maxHp0;
  tNorm();if(S.hpD!==today()){S.hp={};S.hpD=today();}
  let cur=tLead(),pid=tId(cur),weak=!tAlive().length,swReq=false,itReq=false;const lv0={};S.team.forEach(x=>lv0[x]=tLv(x));
  const si=ck,no=champ?0:dayN()%seq().length+1;let qs,revSet;
  if(champ){qs=[];revSet=new Set();for(const k of CKEY){const pk=pick2(S.mix,S.rec,null,k);pk.qs.slice(0,2).forEach(q=>{qs.push(q);if(pk.due.has(q.id))revSet.add(q.id);});}}
  else if(wq){qs=wq.qs;revSet=wq.due;}
  else{const pk=pick2(S.mix,S.rec,boss?sg.pref:null,si);qs=pk.qs;revSet=pk.due;}
  const enm=champ?CHAMP.mon:MON[eid][0],setNm=champ?CHAMP.name:SETS[si].name;
  let eHp=maxHp,total=0,combo=0,maxCombo=0,revOk=0;const rows=[],L0=lvInfo(S.exp);
  if(!champ)S.seen[eid]=1;save();
  // 画面の準備
  show('battle');const app=$('app'),iv=document.createElement('div');iv.className='intro';app.appendChild(iv);setTimeout(()=>iv.remove(),950);sfx.appear();
  SONGS.battle.tr={g:0,h1:-2,h2:2,h3:-4,p:3}[ck]||0;music.play(boss?'boss':'battle');
  const eSp=$('eSp'),pSp=$('pSp');
  $('bg').innerHTML=bgSvg(boss?sg.gbg:sg.bg);$('btns').innerHTML='';$('msg').textContent='';$('qbox').style.display='none';$('mbox').style.display='flex';
  eSp.querySelector('.in').innerHTML=artSvg(eid);eSp.querySelector('.in').style.filter=wq&&wq.shiny?SHINY:'';pSp.querySelector('.in').innerHTML=artSvg(pid);
  eSp.className='sprite enemy off'+(boss?' boss':'')+(champ?' gold':'');pSp.className='sprite player off';eSp.style.opacity=1;eSp.style.transform='';$('scroll').className='';$('combo').className='';
  $('eName').textContent=boss?gy.ldn:enm;$('eType').textContent=boss?'':sg.type+'タイプ';$('eTag').textContent=champ?'チャンピオン':kind==='b'?'ジムリーダー':kind==='r'?'★レア':'';$('eTag').style.display=kind==='c'?'none':'';if(wq&&wq.tr){$('eTag').textContent='トレーナー';$('eTag').style.display='';if(wq.free)$('eType').textContent='';}
  setHp($('eHp'),1);
  const dots=()=>{$('pDots').innerHTML=S.team.length>1?S.team.map(x=>`<i class="${tHp(x)<=0?'d':x===cur?'c':''}"></i>`).join(''):'';},
    showMine=()=>{pid=tId(cur);pSp.querySelector('.in').innerHTML=artSvg(pid);pSp.querySelector('.in').style.filter=shinyOn(pid)?SHINY:'';$('pName').textContent=monName(pid);$('pLv').textContent=tLv(cur);setHp($('pHp'),tHp(cur)/tMax(cur));dots();
      $('swBtn').style.display=S.team.filter(x=>x!==cur&&tHp(x)>0).length?'':'none';$('itBtn').style.display=(S.items.power>0&&!use.power)||(S.items.heal||0)>0?'':'none';},
    good=()=>!champ&&tCourse(cur)===ck,
    sendOut=async x=>{pSp.classList.add('off');await sleep(300);cur=x;showMine();pSp.classList.remove('off');cry(pid);await say('ゆけっ！ '+monName(pid)+'！'+(good()?'\nこの道が とくいだ！（ダメージ ×1.2）':''),350);},
    switchMenu=async()=>{$('qbox').style.display='none';$('mbox').style.display='flex';$('msg').textContent='だれに いれかえる？';
      const x=await choose(S.team.filter(y=>y!==cur&&tHp(y)>0).map(y=>[monName(tId(y))+' Lv'+tLv(y)+(tCourse(y)===ck?' ★':''),y,'small']).concat([['やめる',null,'small']]));
      if(x){await say('もどれ！ '+monName(pid)+'！',200);await sendOut(x);}};
  showMine();$('cmd').style.display='flex';$('swBtn').onclick=()=>{swReq=true;$('swBtn').classList.add('on');sfx.pico();};$('itBtn').onclick=()=>{itReq=true;$('itBtn').classList.add('on');sfx.pico();};
  const eIn=eSp.querySelector('.in'),ldShow=()=>{$('eName').textContent=gy.ldn;eIn.innerHTML=artSvg(gy.ld);eSp.classList.remove('dizzy','gold');eSp.style.transform='';eSp.style.opacity=1;};
  if(!wq)await say(champ?CHAMP.name+'\n地理・歴史・公民\nぜんぶの 問題だ！':no+'セット目\n'+SETS[si].name+'の 問題だ！',500);
  if(boss){eIn.innerHTML=artSvg(gy.ld);eSp.classList.remove('gold','off');await sleep(450);
    await say(champ?'チャンピオンの '+gy.ldn+'が\nしょうぶを しかけてきた！':gn>=GYMN?gy.name+'の '+gy.ldn+'が\nもういちど しょうぶだ！':gy.name+'の リーダー\n'+gy.ldn+'が\nしょうぶを しかけてきた！');
    await say(gy.ldn+'\n「'+gy.hi+'」',1100);
    eSp.classList.add('off');await sleep(380);eIn.innerHTML=artSvg(eid);$('eName').textContent=enm;if(champ)eSp.classList.add('gold');eSp.classList.remove('off');await sleep(450);
    await say(gy.ldn+'は '+enm+'を\nくりだした！');}
  else if(wq&&wq.tr){await say(wq.tr.name+'が\nしょうぶを しかけてきた！',500);eSp.classList.remove('off');await sleep(450);await say(wq.tr.name+'は '+enm+'を\nくりだした！');}
  else{eSp.classList.remove('off');await sleep(450);if(kind==='r')sparks(72,26,18);
    await say(kind==='r'?'めずらしい '+enm+'が\nとびだしてきた！':'やせいの '+enm+'が\nとびだしてきた！');}
  cry(eid,boss);pSp.classList.remove('off');cry(pid);await say('たのむぞ！ '+monName(pid)+'！'+(good()?'\nこの道が とくいだ！（ダメージ ×1.2）':'')+(use.power?'\n'+ITEM.power+'が ひかった！':''),350);
  if(!good()&&!champ&&!S.tHint){const g=S.team.find(x=>x!==cur&&tHp(x)>0&&tCourse(x)===ck);if(g){S.tHint=1;await say(monName(tId(g))+'は この道が とくい！\n下の「いれかえ」で 交代できるよ',900);}}
  for(let i=0;i<qs.length;i++){
    if(swReq){swReq=false;$('swBtn').classList.remove('on');await switchMenu();}
    if(itReq){itReq=false;$('itBtn').classList.remove('on');$('qbox').style.display='none';$('mbox').style.display='flex';$('msg').textContent='どの どうぐを つかう？';const io=[];
      if(S.items.power>0&&!use.power)io.push([ITEM.power+' ×'+S.items.power,'power','small']);if((S.items.heal||0)>0)io.push([ITEM.heal+' ×'+S.items.heal,'heal','small']);io.push(['やめる',null,'small']);const it=await choose(io);
      if(it==='power'){S.items.power--;use.power=true;showMine();sparks(28,70,12);await say(ITEM.power+'を つかった！\nこの バトルの ダメージが ×1.2',500);}
      else if(it==='heal'){S.items.heal--;S.hp={};weak=false;showMine();sparks(28,70,12);await say(ITEM.heal+'を たべた！\nみんなの HPが かいふくした！',500);}}
    const q=qs[i],isRev=revSet.has(q.id),lab=wq?'問 '+(i+1)+' / '+qs.length:undefined;let r=await ask(q,i+1,isRev,lab);
    if(!r.ok&&r.why==='time'&&r.heard&&!noMic()){const h1=r.heard;await say('うまく 聞きとれなかったかも。\nもういちど 言ってみよう！',250);r=await ask(q,i+1,isRev,'もういちど！');if(r.ok)r.t=LIMIT;else r.heard=h1+(r.heard?' ／ '+r.heard:'');}
    let ok=r.ok,t=r.t;
    if(!ok){sfx.miss();await anim(eSp,'lunge-e',300);await anim(pSp,'shake');const h0=tHp(cur);S.hp[cur]=Math.max(0,h0-1);setHp($('pHp'),tHp(cur)/tMax(cur));
      $('qbox').style.display='none';$('mbox').style.display='flex';
      const mc=await missChoice(q,r,(r.why==='time'?'時間切れ！':'ざんねん！')+'\nこたえ：'+q.a+(r.heard?'\n（きこえた：'+r.heard+'）':''));
      if(mc==='ok'){ok=true;t=3.5;S.hp[cur]=h0;setHp($('pHp'),tHp(cur)/tMax(cur));}
      else if(mc==='ex'){S.hp[cur]=h0;setHp($('pHp'),tHp(cur)/tMax(cur));combo=0;$('combo').className='';rows.push({q,ok:false,t,ex:true});
        queueLog({t:Date.now(),set:SETS[q.set].name,lv:q.lv,q:q.q,a:q.a,res:'（除外した）',sec:'',kind:'除外',heard:r.heard||''});await say('この問題は\nもう 出ないよ',300);continue;}
      if(!ok&&h0>0&&tHp(cur)<=0){dots();cry(pid,1);pSp.classList.add('off');await say(monName(pid)+'は たおれた！',500);const nx=tAlive()[0];
        if(nx)await sendOut(nx);else{weak=true;pSp.classList.remove('off');await say('たたかえる モンスターが いない…\nでも '+monName(pid)+'は ふんばった！\n（町に もどると げんきに なる）',700);}}}
    if(ok){combo=t<=3.5?combo+1:0;maxCombo=Math.max(maxCombo,combo);
      const mult=(combo>=5?1.5:combo>=3?1.2:1)*(use.power?1.2:1)*(.9+tLv(cur)/100)*(good()?1.2:1)*(weak?.7:1),d=Math.round(damage(t)*mult),crit=t<=2,was=eHp;tAddExp(cur,crit?15:10);
      total+=d;eHp=Math.max(0,eHp-d);if(isRev)revOk++;if(crit)S.day.crit++;
      await anim(pSp,'lunge-p',300);crit?sfx.crit():sfx.hit();
      anim($('burst'),'go',450);if(crit){anim($('flash'),'go',350);anim($('field'),'fshake',400);sparks(72,26,10);}
      const dm=$('dmg');dm.textContent=d;anim(dm,'go',1000);
      const cb=$('combo');if(combo>=2){cb.textContent=combo+'コンボ！'+(combo>=5?' ×1.5':combo>=3?' ×1.2':'');cb.className='on';anim(cb,'pop',400);}else cb.className='';
      setHp($('eHp'),eHp/maxHp);await anim(eSp,crit?'flashS':'shake',400);
      await say(q.a+'\n\n'+monName(pid)+(MOVES[pid]?'の ':'の\n')+moveOf(pid,t)+'！\n'+t.toFixed(1)+'秒！ '+d+'ダメージ！'+(crit?' きゅうしょに あたった！':'')+(isRev?'\nリベンジ せいこう！':''),crit||isRev?900:700);
      if(was>0&&eHp===0){eSp.classList.add('dizzy');await say(enm+'は ふらふらだ！\nのこりも きめろ！',250);}}
    else{combo=0;$('combo').className='';}
    rows.push({q,ok,t});
    queueLog({t:Date.now(),set:SETS[q.set].name,lv:q.lv,q:q.q,a:q.a,res:r.ok?'○':ok?'○（いまのは正解）':r.why==='time'?'×（時間切れ）':r.why==='pass'?'×（わからない）':'×',sec:ok?+t.toFixed(1):'',kind:isRev?'リベンジ':tWait(q)?'じゅくリベンジ':kWait(q)?'じゅくテキスト':'ふつう',heard:r.heard||''});
    const rc=S.rec[q.id]||(S.rec[q.id]={n:0,ok:0});rc.n++;if(ok)rc.ok++;rc.last=Date.now();rc.lastOk=ok;rc.t=ok?+t.toFixed(2):null;if(!ok){rc.due=dayNum()+((rc.n-rc.ok)>=3?3:1);djMiss(q);}
    if(ok&&isP(q)&&rc.tl!==dayNum()){rc.td=(rc.td||0)+1;rc.tl=dayNum();}
    S.log.push({d:today(),q:q.id,ok:ok?1:0,t:+t.toFixed(2)});save();
  }
  $('combo').className='';
  // やりなおしタイム：×だった問題を、ぜんぶ○になるまで
  const retry=rows.filter(r=>!r.ok&&!r.ex).map(r=>r.q),retryN=retry.length;
  if(retryN){await say(wq?'もういちど ちょうせん！\n×だった '+retryN+'問':'やりなおしタイム！\n×だった '+retryN+'問を ぜんぶ ○にしよう！',500);
    while(retry.length){const q=retry.shift(),r=await ask(q,0,false,'やりなおし（のこり'+(retry.length+1)+'問）');let ok=r.ok;
      if(!ok){sfx.miss();$('qbox').style.display='none';$('mbox').style.display='flex';
        $('msg').textContent=(r.why==='time'?'時間切れ！':'ざんねん！')+'\nこたえ：'+q.a+(r.heard?'\n（きこえた：'+r.heard+'）':'')+'\nあとで もういちど 出るよ';
        const opts=[['つぎへ',false,'']];if(r.heard&&r.why!=='pass')opts.unshift(['いまのは正解',true,'ok small']);
        ok=await choose(opts);}
      queueLog({t:Date.now(),set:SETS[q.set].name,lv:q.lv,q:q.q,a:q.a,res:r.ok?'○':ok?'○（いまのは正解）':'×',sec:r.ok?+r.t.toFixed(1):'',kind:'やりなおし',heard:r.heard||''});
      if(ok){const was=eHp;total+=50;eHp=Math.max(0,eHp-50);await anim(pSp,'lunge-p',300);sfx.hit();anim($('burst'),'go',450);
        const dm=$('dmg');dm.textContent=50;anim(dm,'go',1000);setHp($('eHp'),eHp/maxHp);await anim(eSp,'shake',400);
        await say(q.a+'\n\nとどめ！ 50ダメージ！',700);
        if(was>0&&eHp===0){eSp.classList.add('dizzy');await say(enm+'は ふらふらだ！',250);}}
      else if(!wq)retry.push(q);}
    if(!wq)await say('ぜんぶ ○に なった！',400);}
  if(!champ&&(!wq||wq.last))S.days[today()]=(S.days[today()]||0)+1;
  const win=eHp===0,okN=rows.filter(r=>r.ok).length,rw=[];
  S.day.battles++;S.day.ok+=okN;S.day.best=Math.max(S.day.best,okN);S.day.combo=Math.max(S.day.combo,maxCombo);
  if(win&&boss){S.day.wins++;eSp.style.transform='scale(0)';eSp.style.opacity=0;sfx.win();await say(enm+'は たおれた！\n'+gy.ldn+'に かった！',500);
    ldShow();sparks(72,30,20);await sleep(350);await say(gy.ldn+'\n「'+gy.win+'」',1100);
    if(champ){S.champ=(S.champ||0)+1;S.champD=S.champD||today();rw.push('👑 でんどう入り！ チャンピオンの '+gy.ldn+'に かった！');await say('でんどう入り！\nあたらしい チャンピオンの\nたんじょうだ！',1000);}
    else{st.wins++;const first=!S.caught[eid];S.caught[eid]=(S.caught[eid]||0)+1;
      if(gn<GYMN){st.gym=gn+1;st.since=0;st.rot=0;rw.push('🏅 '+gy.name+'の バッジを 手に入れた！');
        await say(gy.name+'の バッジを\n手に入れた！'+(first?'\n'+enm+'が ずかんに\nとうろくされた！':''),900);
        if(badgeGot()>=badgeAll()){rw.push('👑 バッジが 10こ そろった！ へやの まどの 地図から、チャンピオンリーグに いどめる');await say('バッジが 10こ そろった！\nチャンピオンリーグへの\n道が ひらいた！',900);}
        else await say(st.gym<GYMN?'つぎは\n'+GYMS[ck][st.gym].name+'を めざそう！':COURSES[ck].name+'の\nジムを せいは した！',700);}
      else{st.since=0;await say(gy.ldn+'に また かった！',600);}}}
  else if(win&&wq&&wq.tr){S.day.wins++;eSp.style.transform='scale(0)';eSp.style.opacity=0;sparks(72,30,20);sfx.win();await say(enm+'は たおれた！\n'+wq.tr.name+'との しょうぶに かった！',700);
    if(!wq.free){st.wins++;if(wq.last){if(gn<GYMN)st.since=Math.min(NEED,st.since+1);else if(remZ(ck)>=0)st.since=Math.min(REM,(st.since||0)+1);}}}
  else if(win){S.day.wins++;await say('いまだ！ まきものを なげた！',150);$('scroll').className='fly';await sleep(700);
    eSp.style.transform='scale(0)';eSp.style.opacity=0;$('scroll').className='wob';await sleep(1900);sparks(72,30,20);sfx.win();
    const first=!S.caught[eid];S.caught[eid]=(S.caught[eid]||0)+1;
    await say('やった！ '+enm+'を\nまきものに ふうじこめた！'+(first?'\nずかんに とうろくされた！':''),800);
    if(wq&&wq.shiny){const f1=!S.shiny[eid];S.shiny[eid]=(S.shiny[eid]||0)+1;if(f1)S.shOn[eid]=1;S.yen=(S.yen||0)+300;rw.push('🌈 色ちがいの '+enm+'を つかまえた！（+300円）');await say('🌈 色ちがいの '+enm+'だ！\nずかんに しるしが ついた！',700);}
    if(first&&S.team.length<6&&!S.team.includes(eid)){S.team.push(eid);dots();rw.push('🎒 '+enm+'が てもちに くわわった！');await say(enm+'が\nてもちに くわわった！',500);}
    st.wins++;if(wq&&!wq.last){}else if(gn<GYMN){st.since=Math.min(NEED,st.since+1);if(st.since===NEED)rw.push('🏟 '+GYMS[ck][gn].name+'に いどめる！ つぎは リーダーの '+GYMS[ck][gn].ldn+'と しょうぶ');}
      else if(remZ(ck)>=0){st.since=Math.min(REM,(st.since||0)+1);if(st.since===REM)rw.push('🏟 つぎは '+GYMS[ck][remZ(ck)].name+'の '+GYMS[ck][remZ(ck)].ldn+'と さいせん！ かつと きりふだが しんか');}}
  else if(boss){sfx.lose();await say(enm+'は まだ たおせない…\n（のこりHP '+eHp+'）もっと速く！',700);eSp.classList.add('off');await sleep(380);ldShow();eSp.classList.remove('off');await sleep(400);await say(gy.ldn+'\n「'+gy.lose+'」',1000);}
  else{sfx.lose();await say(wq&&wq.tr?wq.tr.name+'に まけてしまった…\n（あいての のこりHP '+eHp+'）':enm+'は にげてしまった…\n（のこりHP '+eHp+'）'+(wq?'':'もっと速く！'),800);
    if(wq&&wq.last&&!wq.free){if(gn<GYMN)st.since=Math.min(NEED,st.since+1);else if(remZ(ck)>=0)st.since=Math.min(REM,(st.since||0)+1);}}
  if(!boss&&(!wq||wq.last))st.rot=(st.rot||0)+1;
  // お金
  if(!champ){const y=win?(boss?500:wq&&wq.tr?200:30+okN*10):okN*5;if(y){S.yen=(S.yen||0)+y;rw.push('💰 '+y+'円 もらった');}}
  // けいけんち
  let gain=Math.round(total/10)+revOk*20+(win?30:0)+(boss&&win?100:0)+(champ&&win?200:0)+(wq&&wq.tr&&win?40:0);
  for(const m of todayMiss())if(!S.day.done.includes(m.id)&&S.day[m.id]>=m.n){S.day.done.push(m.id);const it=Math.random()<.5?'power':'flute';S.items[it]++;gain+=40;
    rw.push('📜 ミッションたっせい「'+m.t+'」 '+ITEM[it]+'を もらった');}
  if(streakMsg)rw.push(streakMsg);
  $('cmd').style.display='none';S.exp+=gain;save();const L1=lvInfo(S.exp),pn=monName(S.partner);
  await say('けいけんちを\n'+gain+' もらった！',400);
  if(L1.l>L0.l){sfx.lvup();if(cur===TP)$('pLv').textContent=L1.l;await say(pn+'は\nレベル'+L1.l+'に あがった！',800);rw.push('⬆ '+pn+'が レベル'+L1.l+'に あがった');}
  for(const x of S.team)if(x!==TP&&tLv(x)>lv0[x]){sfx.lvup();if(x===cur)$('pLv').textContent=tLv(x);await say(monName(x)+'は\nレベル'+tLv(x)+'に あがった！',700);rw.push('⬆ '+monName(x)+'が レベル'+tLv(x)+'に あがった');}
  if(formOf(L1.l)>formOf(L0.l)){for(let f=formOf(L0.l);f<formOf(L1.l);f++)await evolve(STARTERS[f],STARTERS[f+1]);rw.push('✨ '+monName(STARTERS[formOf(L1.l)])+'に しんかした！');}
  // つかまえた あいての しんか
  if(win&&!champ&&!(wq&&wq.tr)&&!isEvo(eid)&&!S.caught[eid+'2']){const left=evoLeft(eid);
    if(left<=0){await evolve(eid,eid+'2');rw.push('✨ '+monName(eid)+'が '+monName(eid+'2')+'に しんかした！ ずかんを 見てみよう');}
    else rw.push(boss?'🌱 '+monName(eid)+'：この道の ジムを 2つ クリアして、リーダーに もういちど かつと しんか':'🌱 '+monName(eid)+'：あと '+left+'回 つかまえると しんか');}
  pushSave();
  const ts=rows.filter(r=>r.ok).map(r=>r.t),avg=ts.length?(ts.reduce((a,b)=>a+b,0)/ts.length).toFixed(1):'-';
  return {si,no,eid,enm,boss,champ,ldn:boss?gy.ldn:'',setNm,win,okN,avg,maxCombo,total,maxHp,gain,retryN,rw,rows};
}
function showResult(res){mic.close();if(!res.length){goHome();return;}
  const one=res.length===1,wins=res.filter(r=>r.win).length,ch=res[0].champ;
  const out=r=>r.boss?r.ldn+'に '+(r.win?'かった！':'まけた…'):r.win?r.enm+' ゲット！':'にげられた…',hd=r=>r.champ?r.setNm:r.no+'セット目（'+r.setNm+'）';
  const dn=dayN(),NQ=seq().length,lapMsg=!ch&&dn&&dn%NQ===0?(dn/NQ)+'しゅう目 クリア！'+(dn>=LAPS*NQ?' きょうは ここまで':'')+'　':'';
  $('rTitle').textContent=lapMsg+(one?(res[0].champ?'チャンピオンの ':res[0].boss?'ジムリーダーの ':'')+out(res[0]):res.length+'セット おつかれさま！ '+wins+'しょう');
  $('rSum').innerHTML=res.map(r=>`<div style="margin:4px 0"><b>${hd(r)}</b>：${out(r)}<br>
    <span class="note">正解 ${r.okN}/10　平均 ${r.avg}秒　さいだい ${r.maxCombo}コンボ　ダメージ ${r.total}（相手のHP ${r.maxHp}）　けいけんち +${r.gain}${r.retryN?'　やりなおし '+r.retryN+'問→ぜんぶ○':''}</span></div>`).join('');
  $('rRw').innerHTML=res.flatMap(r=>r.rw).map(x=>`<div class="rw">${x}</div>`).join('');
  $('rTable').innerHTML=res.map(r=>`<tr><th colspan="4">${hd(r)}</th></tr>`+r.rows.map(w=>`<tr><td class="${w.ok?'o':'x'}">${w.ex?'—':w.ok?'○':'×→○'}</td><td>${w.q.q}<br><b>${w.q.a}</b>${exCell(w)}</td><td>${w.ok?w.t.toFixed(1)+'秒':''}</td><td>L${w.q.lv}</td></tr>`).join('')).join('');
  $('rBack').textContent='マップへ';$('rBack').onclick=goHome;show('result');music.play('map');}

// ---------- ずかん・ミッション・きろく・せってい ----------
function drawZukan(){const cell=id=>{const c=S.caught[id],s=S.seen[id];
    const b=baseOf(id),hint=!c&&b!==id&&S.caught[b]?`<div class="note" style="font-size:10px;margin:0">${kindOf(b)==='b'?'さいせんで かつ':evoLeft(b)?'あと '+evoLeft(b)+'回':'つぎで しんか'}</div>`:'';
    return `<div class="card ${S.partner===id?'sel':''}" ${c?`onclick="zDetail('${id}')"`:''}>${slot(id)}<div>${c?monName(id)+(S.shiny[id]?' 🌈':''):s?'？？？':'？'}</div>${hint}</div>`;};
  $('zkN').textContent='（'+ALLMON.filter(m=>S.caught[m]).length+' / '+ALLMON.length+'）';
  $('zk').innerHTML=`<div class="zh">あいぼう</div><div class="zk">${STARTERS.map(cell).join('')}</div><div class="zh">でんせつ</div><div class="zk">${LEGEND.map(cell).join('')}</div>`
    +CKEY.map(k=>`<div class="zh">${COURSES[k].name}</div>`+STG(k).map(e=>`<div class="note" style="margin:4px 2px 0">${e.place}</div><div class="zk">${e.mons.map(cell).join('')}</div><div class="note" style="margin:3px 2px 0;font-size:11px">▼ しんかした すがた</div><div class="zk">${e.mons.map(m=>cell(m+'2')).join('')}</div>`).join('')).join('');}
function zDetail(id){const e=monCourse(id),kd={c:'ふつう',r:'★レア',b:'ジムの きりふだ'}[kindOf(id)];$('zdIn').innerHTML=`<div class="in" style="width:190px;height:190px;margin:0 auto">${artSvg(id)}</div>
  <h1 style="padding:4px">${monName(id)}</h1><div class="note" style="text-align:center">${e?typeOf(id)+'タイプ ／ '+kd:LEGEND.includes(id)?'でんせつの モンスター':'あいぼう'}${S.caught[id]>1?' ／ '+S.caught[id]+'回ゲット':''}</div>
  ${e?`<div class="note" style="text-align:center">${isEvo(id)?monName(baseOf(id))+'が しんかした すがた':S.caught[id+'2']?'✨ '+monName(id+'2')+'に しんかした':kindOf(id)==='b'?'🌱 ジムリーダーに もういちど かつと しんか':evoLeft(id)?'🌱 あと '+evoLeft(id)+'回 つかまえると しんか':'🌱 つぎに つかまえると しんか'}</div>`:''}
  <div class="card" style="font-size:15px;line-height:1.7">${MON[id][1]}</div>
  ${S.shiny[id]?`<div class="card" style="display:flex;align-items:center;gap:10px"><div class="in" style="width:74px;height:74px;flex:none;filter:${SHINY}">${artSvg(id)}</div><div style="flex:1;font-size:14px">🌈 色ちがい（${S.shiny[id]}回ゲット）<br><button class="btn small" style="margin-top:6px" onclick="S.shOn['${id}']=S.shOn['${id}']?0:1;save();zDetail('${id}')">${S.shOn[id]?'✔ 色ちがいの すがたで つれて行く':'ふつうの すがたで つれて行く'}</button></div></div>`:''}
  ${S.partner===id?'<div class="note" style="text-align:center">いまの あいぼう</div>':`<button class="btn main" onclick="S.partner='${id}';save();$('zd').classList.remove('on');drawZukan()">あいぼうにする</button>`}
  <button class="btn small" onclick="$('zd').classList.remove('on')">とじる</button>`;$('zd').classList.add('on');}
function drawMis(){ensureDay();$('misList').innerHTML=todayMiss().map(m=>{const v=Math.min(S.day[m.id]||0,m.n),d=S.day.done.includes(m.id);
    return `<div class="mrow ${d?'done':''}">${d?'✔ ':''}${m.t}<span style="float:right">${v} / ${m.n}</span><div class="bar"><i style="width:${v/m.n*100}%"></i></div></div>`;}).join('')
    +'<div class="note">たっせいすると、どうぐと けいけんち+40。たたかいが終わったときに もらえるよ。</div>';
  $('misItems').innerHTML=`もっている どうぐ<br><span class="note">${ITEM.power} × ${S.items.power}（こうげきが1.2ばい）<br>${ITEM.flute} × ${S.items.flute}（レアが かならず出る）<br>へやの たからばこで つかえるよ。</span>`
    +`<div style="margin-top:6px">🔥 れんぞく ${S.streak.d===today()||S.streak.d===yesterday()?S.streak.n:0}日<span class="note">　3日ごとに ふえ、7日ごとに ふえ2こ</span></div>`;}
function drawRec(){const L=S.log,td=L.filter(x=>x.d===today());
  const st=a=>{const o=a.filter(x=>x.ok);return a.length?`${o.length}/${a.length}問（${Math.round(o.length/a.length*100)}%）平均${o.length?(o.reduce((s,x)=>s+x.t,0)/o.length).toFixed(1):'-'}秒`:'まだなし';};
  const by=f=>L.filter(x=>{const q=QS.find(q=>q.id===x.q);return q&&f(q);});
  $('recSum').innerHTML=`きょう：${st(td)}<br>ぜんぶ：${st(L)}<br><span class="note">レベル1：${st(by(q=>q.lv===1))}<br>レベル2：${st(by(q=>q.lv===2))}<br>レベル3：${st(by(q=>q.lv===3))}<br>`
    +GKEY.map(k=>SETS[k].name+'：'+st(by(q=>q.set===k))).join('<br>')+`<br>出した問題 ${Object.keys(S.rec).length} / ${QS.length}種類</span>`;
  const weak=QS.filter(q=>S.rec[q.id]&&S.rec[q.id].lastOk===false);
  $('recWeak').innerHTML=weak.length?weak.map(q=>`<tr><td>${q.q}<br><b>${q.a}</b></td><td>L${q.lv}</td></tr>`).join(''):'<tr><td>いまはなし</td></tr>';}
function ratio(k,d){const v=S.ratio[k]+d;if(v<0||v>3)return;S.ratio[k]=v;save();drawSet();}
function drawSet(){{const n=Object.keys(S.ex||{}).length;$('exNote').textContent=n?n+'問を 除外中（もう 出ない）':'はんいを こえている問題は、答えの画面の「この問題を 除外」で 出なくできる';}$('rg').textContent=S.ratio.g;$('rp').textContent=S.ratio.p;$('rNote').textContent='1日 '+seq().length+'セット（'+seq().map(k=>SETS[k].sub).join('→')+'）';for(let i=0;i<3;i++)$('m'+i).textContent=S.mix[i];const s=S.mix[0]+S.mix[1]+S.mix[2];
  $('mixNote').textContent=s===10?'合計10問 OK':'合計が'+s+'問です。10問になるようにしてください。';$('mixNote').style.color=s===10?'#1a9a3a':'#d22';$('manual').checked=!!S.manual;$('bgmC').checked=!!S.bgm;
  $('gasst').textContent=G.url?(G.status==='err'?'つながっていますが、いま 読み書きできませんでした（あとで自動でやり直します）':'つながっています（問題 '+QS.filter(q=>!q.auto).length+'問＋自動 '+QS.filter(q=>q.auto).length+'問）'):'まだ つながっていません（記録はこの端末の中だけ）';}
let mixTmp=null;
function mix(i,d){mixTmp=mixTmp||S.mix.slice();const v=mixTmp[i]+d;if(v<0||v>10)return;mixTmp[i]=v;
  const s=mixTmp[0]+mixTmp[1]+mixTmp[2];for(let j=0;j<3;j++)$('m'+j).textContent=mixTmp[j];
  $('mixNote').textContent=s===10?'合計10問 OK':'合計が'+s+'問です。10問になるようにしてください。';$('mixNote').style.color=s===10?'#1a9a3a':'#d22';
  if(s===10){S.mix=mixTmp.slice();save();}}
function micTest(){if(!SR){$('micOut').textContent='このブラウザは声の聞き取りに対応していません（Chromeを使ってください）';return;}
  const r=new SR();r.lang='ja-JP';r.interimResults=true;$('micOut').textContent='なにか話してください…';
  r.onresult=e=>{MICOFF='';$('micOut').textContent='きこえた：'+Array.from(e.results).map(x=>x[0].transcript).join('');};
  r.onerror=e=>{$('micOut').textContent='エラー：'+micErrT(e.error)+'（'+e.error+(e.message?'：'+e.message:'')+'）';};try{r.start();}catch(e){}}
syncStart().then(()=>{if(G.url&&G.status==='ok')pushSave();if($('s-home').classList.contains('on'))goHome();});
// 進化ずみなのに前のすがたのままの場合をそろえる
(()=>{const f=formOf(lvInfo(S.exp).l);for(let i=1;i<=f;i++){S.caught[STARTERS[i]]=S.caught[STARTERS[i]]||1;}})();
goHome();
