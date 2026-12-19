/* リオのぼくじょう：町の人の話（英単語の豆知識など）。日によって内容が変わる。
   {…} でかこんだ所は英語として表示する。2つめは読み上げる英語。
   同じ人は1日1つ。40日で一回りする（くり返しは覚えるのに役立つ）。 */
const FarmTalk = (() => {
  const PEOPLE = {
    book: {name:'モリじいさん', job:'ほんや',   sprite:'npc_book', hello:'ことばの ひみつを おしえよう。'},
    bake: {name:'ミミさん',     job:'パンや',   sprite:'npc_bake', hello:'おみせで つかう えいごだよ。'},
    trav: {name:'ソラさん',     job:'たびびと', sprite:'npc_trav', hello:'たびで しった ことを はなすね。'},
    kid:  {name:'ルカ',         job:'むらの子', sprite:'npc_kid',  hello:'クイズ だすよ！'},
    /* f10：あたらしい村の人。lines＝ふだんの ひとこと（日がわり） */
    mayor: {name:'モモばあさん', job:'そんちょう', sprite:'npc_mayor', lines:[
      ['{Good morning}、リオ。きょうも ことばの木を 見て きたよ。', 'Good morning'], ['むら（{village}）の みんなは、リオの がんばりを 見て いるよ。', 'village'],
      ['ことばは たね（{seed}）と 同じ。まい日 少しずつが いちばん そだつんじゃ。', 'seed'], ['こまった ときは、いつでも おいで。{Take care}（気を つけて）。', 'Take care']]},
    zakka: {name:'リリさん', job:'ざっかや', sprite:'npc_zakka', lines:[
      ['いらっしゃい（{Welcome}）！ きょうも いい 天気ね。', 'Welcome'], ['プレゼント（{present}）を もらうと、だれでも うれしいものよ。', 'present'],
      ['この リボン（{ribbon}）、かわいいでしょう？', 'ribbon'], ['また 来てね。{See you}！', 'See you']]},
    smith: {name:'ガンさん', job:'かじや', sprite:'npc_smith', lines:[
      ['どうぐ（{tool}）は だいじに つかえよ。', 'tool'], ['てつ（{iron}）は あつい うちに うて、って 言うだろ。', 'iron'],
      ['ハンマー（{hammer}）の 音は いいもんだ。', 'hammer'], ['つよい（{strong}）どうぐが ほしく なったら 言いな。', 'strong']]},
    fisher: {name:'カイくん', job:'りょうし', sprite:'npc_fisher', lines:[
      ['うみ（{sea}）は ひろいなあ！', 'sea'], ['あさ（{morning}）は さかなが よく つれるんだ。', 'morning'],
      ['なみ（{wave}）の 音を きくと、おちつくよ。', 'wave'], ['大きな さかなは、ふかい（{deep}）ところに いるよ。', 'deep']]}
  };
  const TALK = {
    /* ほんやの モリじいさん：ことばの なりたち・つづり */
    book: [
      ['{breakfast}（あさごはん）は {break}（やぶる）と {fast}（なにも たべない こと）。ねている あいだ たべなかった じかんを やぶる ごはん、という いみじゃ。', 'breakfast'],
      ['{birthday} は {birth}（うまれる）と {day}（日）。うまれた 日、そのままじゃな。', 'birthday'],
      ['{Sunday} は {sun}（たいよう）の 日。{Monday} は {moon}（月）の 日じゃよ。', 'Sunday. Monday.'],
      ['{football} は {foot}（あし）と {ball}（ボール）。あしで ける ボールじゃ。', 'football'],
      ['{homework}（しゅくだい）は {home}（いえ）と {work}（しごと）。いえで する しごとじゃ。', 'homework'],
      ['{afternoon}（ごご）は {after}（あと）と {noon}（おひる）。おひるの あと、という いみじゃ。', 'afternoon'],
      ['{grandmother} は {mother} に {grand} が ついた ことば。{grandfather} も おなじ つくりじゃ。', 'grandmother. grandfather.'],
      ['{bedroom} は {bed} と {room}。{bathroom} は {bath} と {room}。へやの なまえは くっつけて つくるんじゃ。', 'bedroom. bathroom.'],
      ['{sunflower}（ひまわり）は {sun}（たいよう）と {flower}（花）。たいようの 花じゃ。', 'sunflower'],
      ['{rainbow}（にじ）は {rain}（あめ）と {bow}（ゆみ）。あめの ゆみ、きれいな なまえじゃろう。', 'rainbow'],
      ['{strawberry}（いちご）は {straw}（わら）と {berry}（み）が くっついた ことばじゃ。', 'strawberry'],
      ['{pineapple} は {pine}（まつ）と {apple}（りんご）。まつぼっくりに にているから、と いわれておる。', 'pineapple'],
      ['{butterfly}（ちょうちょ）は {butter}（バター）と {fly}（とぶ）。ふしぎな くみあわせじゃな。', 'butterfly'],
      ['{goodbye} は むかしの {God be with you}（かみさまが いっしょに いますように）が みじかく なった ことばじゃ。', 'goodbye'],
      ['{Wednesday}（すいようび）は まん中の {d} を よまない。つづりに 気を つけるんじゃよ。', 'Wednesday'],
      ['{knife} や {know} の さいしょの {k} は よまない。むかしは よんで おったそうじゃ。', 'knife. know.'],
      ['{hour}（1じかん）の {h} は よまない。だから {an hour} と いうんじゃ。', 'an hour'],
      ['{island}（しま）の {s} は よまない。「アイランド」じゃ。', 'island'],
      ['{o\'clock} は {of the clock}（とけいの）が みじかく なった ことばじゃ。', 'o\'clock'],
      ['{alphabet} は、ギリシャの 文字の さいしょの 2つ「アルファ」と「ベータ」から できた ことばじゃ。', 'alphabet'],
      ['{September} から {December} は、むかし 7ばんめ から 10ばんめの 月じゃった。むかしの こよみは 3月から はじまったんじゃ。', 'September. October. November. December.'],
      ['{January}（1月）は、ローマの かみさま「ヤヌス」の なまえから きておる。', 'January'],
      ['{tsunami}、{karaoke}、{emoji} は、日本語が そのまま えいごに なった ことばじゃ。', 'tsunami. karaoke. emoji.'],
      ['{sandwich} は、イギリスの「サンドイッチはくしゃく」という 人の なまえから ついたんじゃ。', 'sandwich'],
      ['{hamburger} は、ドイツの まち「ハンブルク」から きた なまえじゃ。', 'hamburger'],
      ['{cupboard}（しょっきだな）は {cup} と {board}。でも よみかたは「カバード」で、{p} は よまないんじゃ。', 'cupboard'],
      ['{newspaper}（しんぶん）は {news}（ニュース）と {paper}（かみ）じゃ。', 'newspaper'],
      ['{everyone} は {every} と {one}。{something} は {some} と {thing}。2つの ことばで できておる。', 'everyone. something.'],
      ['あたまに {un} を つけると はんたいの いみに なる。{happy} → {unhappy}、{lucky} → {unlucky} じゃ。', 'happy, unhappy. lucky, unlucky.'],
      ['うしろに {er} を つけると「〜する 人」。{teach} → {teacher}、{sing} → {singer}、{play} → {player} じゃ。', 'teacher. singer. player.'],
      ['うしろの {ful} は「いっぱい」の いみ。{colorful}（いろが いっぱい）、{useful}（やくに たつ）じゃ。', 'colorful. useful.'],
      ['うしろに {ly} を つけると「〜に」。{slow} → {slowly}（ゆっくりと）、{quick} → {quickly}（すばやく）じゃ。', 'slowly. quickly.'],
      ['{weekend}（しゅうまつ）は {week}（しゅう）と {end}（おわり）じゃ。', 'weekend'],
      ['{tooth}（は）が 2本 いじょうだと {teeth}。{foot}（あし）は {feet} に なるんじゃ。', 'tooth, teeth. foot, feet.'],
      ['{child}（子ども）が 2人 いじょうだと {children}。{mouse}（ねずみ）は {mice} じゃ。', 'child, children. mouse, mice.'],
      ['「わたし」の {I} は、ぶんの どこに あっても 大文字で かくんじゃ。', 'I'],
      ['月の なまえと ようびの なまえは、いつも 大文字で はじめる。{April}、{Friday} のようにな。', 'April. Friday.'],
      ['{sheep}（ひつじ）と {fish}（さかな）は、たくさん いても かたちが かわらないんじゃ。', 'sheep. fish.'],
      ['えいごの 文字は 26こ。いちばん よく つかわれる 文字は {e} じゃよ。', 'e'],
      ['{library}（としょかん）は、むかしの ことばで「本」を あらわす ことばから できたんじゃ。', 'library']
    ],
    /* パンやの ミミさん：おみせ・たべもの・かいわ */
    bake: [
      ['ものを わたす ときは {Here you are.}（はい、どうぞ）って いうのよ。', 'Here you are.'],
      ['ねだんを きく ときは {How much is it?}（いくらですか）よ。', 'How much is it?'],
      ['ちゅうもんは {Can I have a donut, please?}（ドーナツを ください）。さいごの {please} が だいじよ。', 'Can I have a donut, please?'],
      ['おみせの 人は {Anything else?}（ほかに なにか いりますか）って きくわ。', 'Anything else?'],
      ['もう いらない ときは {That\'s all.}（それで ぜんぶです）よ。', 'That\'s all.'],
      ['アメリカの おみせでは {For here or to go?}（ここで たべる？ もちかえる？）って きかれるの。', 'For here or to go?'],
      ['おなかが すいたら {I\'m hungry.}、いっぱいに なったら {I\'m full.} よ。', 'I\'m hungry. I\'m full.'],
      ['やきたての パンには {It smells good!}（いい におい！）って いってね。', 'It smells good!'],
      ['おいしい ときは {It\'s delicious!} よ。{It\'s yummy!} でも いいわ。', 'It\'s delicious!'],
      ['すすめられたら、ほしい ときは {Yes, please.}、いらない ときは {No, thank you.} よ。', 'Yes, please. No, thank you.'],
      ['{Help yourself.} は「じゆうに とって たべてね」という いみよ。', 'Help yourself.'],
      ['まって ほしい ときは {Just a moment, please.}（すこし おまちください）よ。', 'Just a moment, please.'],
      ['おつりは {change}。{Here\'s your change.}（おつりです）って わたすの。', 'Here\'s your change.'],
      ['{Thank you.} と いわれたら {You\'re welcome.}（どういたしまして）よ。', 'You\'re welcome.'],
      ['人に はなしかける ときは {Excuse me.}（すみません）から はじめるの。', 'Excuse me.'],
      ['おみせの「いらっしゃいませ」は {May I help you?} よ。', 'May I help you?'],
      ['ほしい ものを えらぶ ときは {I\'d like this one.}（これを ください）よ。', 'I\'d like this one.'],
      ['おすすめを きく ときは {What do you recommend?} よ。', 'What do you recommend?'],
      ['やすく なっている ものは {on sale}。{It\'s on sale.}（セールちゅうです）よ。', 'It\'s on sale.'],
      ['おきゃくさんを みおくる ときは {Have a nice day!}（よい 1日を！）って いうの。', 'Have a nice day!'],
      ['あした また あう 人には {See you tomorrow!} よ。', 'See you tomorrow!'],
      ['あさは {Good morning.}、ひるは {Good afternoon.}、よるは {Good evening.} ねる まえは {Good night.} よ。', 'Good morning. Good afternoon. Good evening. Good night.'],
      ['{How are you?}（げんき？）と きかれたら {I\'m good, thank you.} って こたえてね。', 'How are you? I\'m good, thank you.'],
      ['はじめて あう 人には {Nice to meet you.} また あえた 人には {Nice to see you.} よ。', 'Nice to meet you. Nice to see you.'],
      ['{bread}（パン）は 1こ 2こと かぞえないの。1まいは {a slice of bread} って いうのよ。', 'a slice of bread'],
      ['のみものは {a cup of tea}（こうちゃ 1ぱい）、{a glass of milk}（ぎゅうにゅう 1ぱい）って いうの。', 'a cup of tea. a glass of milk.'],
      ['フライドポテトは、アメリカでは {French fries} って いうのよ。', 'French fries'],
      ['シュークリームは えいごで {cream puff}。「シュー」は えいごだと {shoe}（くつ）に きこえちゃうの。', 'cream puff'],
      ['ホットケーキは、えいごでは {pancake} が ふつうよ。', 'pancake'],
      ['ピーマンは えいごで {green pepper} よ。', 'green pepper'],
      ['あじの ことばよ。{sweet}（あまい）、{salty}（しょっぱい）、{sour}（すっぱい）、{bitter}（にがい）。', 'sweet. salty. sour. bitter.'],
      ['{bake}（やく）する 人が {baker}（パンやさん）、その おみせが {bakery}（パンや）よ。', 'bake. baker. bakery.'],
      ['ごはんは あさが {breakfast}、ひるが {lunch}、よるが {dinner} よ。', 'breakfast. lunch. dinner.'],
      ['のどが かわいたら {I\'m thirsty.} よ。', 'I\'m thirsty.'],
      ['「いただきます」に ぴったりの えいごは ないの。みんなで {Let\'s eat!} って いうわ。', 'Let\'s eat!'],
      ['{What\'s this?}（これは なに？）{It\'s a croissant.} クロワッサンは フランスから きた ことばよ。', 'What\'s this? It\'s a croissant.'],
      ['すきな ものは {I like it.}、だいすきなら {I love it!} よ。', 'I like it. I love it!'],
      ['「わたしも！」は {Me, too.} よ。', 'Me, too.'],
      ['おみせが あいている ときは {We\'re open.}、しまっている ときは {We\'re closed.} よ。', 'We\'re open. We\'re closed.'],
      ['わかれる ときの {Take care!} は「気を つけてね」という やさしい ことばよ。', 'Take care!']
    ],
    /* たびびとの ソラさん：カタカナ えいごの ちがい・せかいの くらし */
    trav: [
      ['コンセントは、アメリカでは {outlet} って いうんだ。', 'outlet'],
      ['ノートパソコンは えいごで {laptop}。ひざ（{lap}）の うえに のせるからだよ。', 'laptop'],
      ['マンションは えいごで {apartment}。{mansion} は ものすごく 大きな おやしきの ことなんだ。', 'apartment'],
      ['ガソリンスタンドは、アメリカでは {gas station} だよ。', 'gas station'],
      ['シャープペンシルは えいごで {mechanical pencil} って いうんだ。', 'mechanical pencil'],
      ['ホッチキスは えいごで {stapler}。ホッチキスは つくった 会社の なまえなんだ。', 'stapler'],
      ['ランドセルは 日本だけの かばん。えいごでは {school backpack} って せつめいするよ。', 'school backpack'],
      ['もちかえりは、アメリカでは {to go}、イギリスでは {takeaway} って いうんだ。', 'to go. takeaway.'],
      ['エレベーターは、アメリカでは {elevator}、イギリスでは {lift} だよ。', 'elevator. lift.'],
      ['サッカーは、アメリカでは {soccer}、イギリスでは {football} って よぶんだ。', 'soccer. football.'],
      ['あきは、アメリカでは {fall}、イギリスでは {autumn}。はっぱが おちる（{fall}）からだね。', 'fall. autumn.'],
      ['クッキーは、アメリカでは {cookie}、イギリスでは {biscuit} だよ。', 'cookie. biscuit.'],
      ['たてものの 1かいは、アメリカでは {first floor}、イギリスでは {ground floor} なんだ。', 'first floor. ground floor.'],
      ['アメリカでは、いえの 中でも くつを はいたままの 人が おおいんだよ。', 'shoes'],
      ['アメリカの {school bus} は きいろ。とおくからでも すぐ わかるんだ。', 'school bus'],
      ['イギリスでは、くるまは 日本と おなじ ひだりがわを はしるよ。アメリカは みぎがわだ。', 'left. right.'],
      ['オーストラリアは 12月が なつ。{Christmas} は あつい きせつなんだ。', 'Christmas'],
      ['えいごを つかう 人は、せかいに 15おく人 くらい いると いわれているよ。', 'English'],
      ['アメリカの がっこうは、8月か 9月に あたらしい がくねんが はじまるんだ。', 'September'],
      ['くしゃみを した 人には {Bless you!} って いうんだ。いわれたら {Thank you.} だよ。', 'Bless you!'],
      ['人の まえを とおる ときは {Excuse me.} ぶつかったら {I\'m sorry.} だよ。', 'Excuse me. I\'m sorry.'],
      ['アメリカの おかねは {dollar}（ドル）と {cent}（セント）。100セントで 1ドルだよ。', 'dollar. cent.'],
      ['イギリスの おかねは {pound}（ポンド）って いうんだ。', 'pound'],
      ['12月5日は、アメリカでは {December 5}、イギリスでは {5 December} の じゅんで かくよ。', 'December fifth'],
      ['アメリカでは ながさを {mile}（マイル）や {inch}（インチ）で はかるんだ。', 'mile. inch.'],
      ['ハロウィンの 日、子どもたちは {Trick or treat!}（おかしを くれないと いたずらするぞ）って いうんだ。', 'Trick or treat!'],
      ['ふゆの あいさつは {Merry Christmas!} と {Happy New Year!} だよ。', 'Merry Christmas! Happy New Year!'],
      ['しゃしんを とる ときは {Say cheese!} {cheese} と いうと、えがおの 口に なるんだ。', 'Say cheese!'],
      ['でんわでは {This is Rio.}（リオです）って いうよ。{I am Rio.} とは いわないんだ。', 'Hello? This is Rio.'],
      ['えいごでは、なまえを さきに、みょうじを あとに いうことが おおいよ。', 'first name. last name.'],
      ['えいごの いぬは {woof}、ねこは {meow}、にわとりは {cock-a-doodle-doo} って なくんだ。', 'woof. meow. cock-a-doodle-doo.'],
      ['えいごの {juice} は、くだものを しぼった ものの こと。あまい たんさんは {soda} だよ。', 'juice. soda.'],
      ['トイレは、アメリカでは {bathroom} や {restroom} って いうことが おおいんだ。', 'bathroom. restroom.'],
      ['「パン」は ポルトガルから きた ことば。えいごでは {bread} だよ。', 'bread'],
      ['アルバイトは ドイツから きた ことば。えいごでは {part-time job} って いうんだ。', 'part-time job'],
      ['リモコンは {remote control}、エアコンは {air conditioner}。日本で みじかく した ことばなんだ。', 'remote control. air conditioner.'],
      ['でんしレンジは えいごで {microwave} だよ。', 'microwave'],
      ['サラリーマンは 日本で できた ことば。えいごでは {office worker} って いうよ。', 'office worker'],
      ['アメリカでは、きおんを 日本と ちがう はかりかたで あらわすんだ。30どは「さむい」んだよ。', 'temperature'],
      ['{Thank you.} は 1日に なんども つかう ことば。おみせでも バスでも、みんな よく いうよ。', 'Thank you.']
    ]
  };
  /* ほんやの えほん（3級レベルの みじかい おはなし。すべて このアプリ用の オリジナル）。[えいご, にほんご] */
  const BOOKS = [
    {title:'My Farm', ja:'わたしの ぼくじょう', lines:[
      ['I have a small farm.', 'わたしは 小さな ぼくじょうを もっています。'],
      ['I get up early every morning.', 'まいあさ はやく おきます。'],
      ['I water the vegetables.', 'やさいに 水を やります。'],
      ['My dog helps me.', 'いぬが てつだって くれます。'],
      ['I love my farm.', 'わたしは じぶんの ぼくじょうが 大すきです。']]},
    {title:'The Little Chick', ja:'ちいさな ひよこ', lines:[
      ['A little chick was born today.', 'きょう、小さな ひよこが うまれました。'],
      ['It is yellow and very small.', 'きいろくて、とても 小さいです。'],
      ['It follows its mother everywhere.', 'どこへでも おかあさんの あとを ついていきます。'],
      ['I want to be its friend.', 'わたしは その子の ともだちに なりたいです。']]},
    {title:'A Rainy Day', ja:'あめの 日', lines:[
      ['It is raining today.', 'きょうは あめが ふっています。'],
      ['I cannot work in the field.', 'はたけで はたらくことが できません。'],
      ['I read a book by the window.', 'まどの そばで 本を よみます。'],
      ['My cat is sleeping on my bed.', 'ねこは わたしの ベッドで ねています。'],
      ['Rainy days are quiet and nice.', 'あめの 日は しずかで いいものです。']]},
    {title:'At the Bakery', ja:'パンやさんで', lines:[
      ['I went to the bakery this morning.', 'けさ、パンやさんに いきました。'],
      ['The bread smelled very good.', 'パンは とても いい においが しました。'],
      ['I bought two donuts and a sandwich.', 'ドーナツを 2つと サンドイッチを 1つ かいました。'],
      ['The baker gave me a cookie.', 'パンやさんが クッキーを 1まい くれました。'],
      ['I said, "Thank you very much!"', 'わたしは「どうも ありがとう！」と いいました。']]},
    {title:'Fishing in the Mountains', ja:'やまで つり', lines:[
      ['Yesterday I went fishing in the mountains.', 'きのう、やまへ つりに いきました。'],
      ['The water was cold and clear.', '水は つめたくて すんでいました。'],
      ['I waited for a long time.', 'ながい あいだ まちました。'],
      ['Finally, I caught a big fish.', 'ついに、大きな さかなを つりました。'],
      ['It was the best day of the summer.', 'その なつで いちばんの 日でした。']]},
    {title:'The Lost Sheep', ja:'まいごの ひつじ', lines:[
      ['One evening, a sheep was not in the barn.', 'ある ゆうがた、ひつじが 1ぴき なやに いませんでした。'],
      ['I looked for it everywhere.', 'わたしは あちこち さがしました。'],
      ['Then I heard a small voice by the lake.', 'すると、みずうみの そばで 小さな こえが きこえました。'],
      ['The sheep was drinking water there.', 'ひつじは そこで 水を のんでいました。'],
      ['We walked home together.', 'わたしたちは いっしょに あるいて かえりました。']]},
    {title:'My Grandfather\'s Bookstore', ja:'おじいさんの ほんや', lines:[
      ['My grandfather has a small bookstore.', 'おじいさんは 小さな ほんやを もっています。'],
      ['He knows a lot about words.', 'おじいさんは ことばの ことを たくさん しっています。'],
      ['Children come to listen to his stories.', '子どもたちが おはなしを ききに きます。'],
      ['He always says, "Books are good friends."', 'おじいさんは いつも「本は いい ともだちだ」と いいます。'],
      ['I think so, too.', 'わたしも そう おもいます。']]},
    {title:'The Flower Hill', ja:'はなの おか', lines:[
      ['There is a hill near my house.', 'いえの ちかくに おかが あります。'],
      ['In spring, many flowers open there.', 'はるには、そこで たくさんの 花が さきます。'],
      ['Butterflies fly from flower to flower.', 'ちょうちょが 花から 花へ とびます。'],
      ['I sometimes eat lunch under the big tree.', 'わたしは ときどき 大きな 木の 下で ひるごはんを たべます。'],
      ['It is my favorite place.', 'そこは わたしの おきにいりの ばしょです。']]},
    {title:'A Letter from a Friend', ja:'ともだちからの てがみ', lines:[
      ['I got a letter from my friend in Canada.', 'カナダの ともだちから てがみが とどきました。'],
      ['She wrote about her school and her family.', 'かのじょは がっこうと かぞくの ことを かいていました。'],
      ['It is snowing a lot there now.', 'むこうでは いま、ゆきが たくさん ふっています。'],
      ['She wants to visit Japan someday.', 'かのじょは いつか 日本に きたいと おもっています。'],
      ['I will write back tonight.', 'こんや、へんじを かきます。']]},
    {title:'The Hungry Rabbit', ja:'おなかを すかせた うさぎ', lines:[
      ['A rabbit came to my field last night.', 'きのうの よる、うさぎが はたけに きました。'],
      ['It ate three carrots.', 'うさぎは にんじんを 3本 たべました。'],
      ['I was a little angry at first.', 'さいしょは すこし おこりました。'],
      ['But the rabbit looked very hungry.', 'でも、うさぎは とても おなかが すいているようでした。'],
      ['Now I leave one carrot for it every day.', 'いまは まいにち、うさぎの ために にんじんを 1本 おいておきます。']]},
    {title:'Market Day', ja:'いちばの 日', lines:[
      ['Saturday is market day in the village.', 'どようびは、むらの いちばの 日です。'],
      ['I carry eggs, milk, and vegetables there.', 'わたしは たまごと ミルクと やさいを はこびます。'],
      ['Many people come to buy fresh food.', 'たくさんの 人が しんせんな たべものを かいに きます。'],
      ['I talk with my neighbors and laugh a lot.', 'きんじょの 人と はなして、たくさん わらいます。'],
      ['I am tired but happy in the evening.', 'ゆうがたには つかれていますが、しあわせです。']]},
    {title:'Stars over the Farm', ja:'ぼくじょうの ほしぞら', lines:[
      ['After dinner, I went outside with my dog.', 'ゆうごはんの あと、いぬと そとに でました。'],
      ['The sky was full of stars.', 'そらは ほしで いっぱいでした。'],
      ['I could see the moon over the mountains.', 'やまの うえに 月が みえました。'],
      ['I made a wish for tomorrow.', 'あしたの ために ねがいごとを しました。'],
      ['Then I said good night to the animals.', 'それから、どうぶつたちに おやすみを いいました。']]}
  ];
  /* 日付（YYYY-MM-DD）→ 通し番号。日によって話が変わる */
  function dayNum(ymd){ const p = String(ymd).split('-').map(Number); return Math.floor(Date.UTC(p[0] || 2026, (p[1] || 1) - 1, p[2] || 1) / 86400000); }
  const OFFSET = {book:0, bake:13, trav:27};
  /* 新しい話は1日2人だけ（牧場の時間を5分くらいに収めるため）。モリじいさんとルカ／ミミさんとソラさん が1日おきに交代。
     自分の番でない日は、前の日と同じ話をする */
  const TURN = {book:0, kid:0, bake:1, trav:1};
  const isTurn = (id, ymd) => TURN[id] !== undefined && ((dayNum(ymd) % 2) + 2) % 2 === TURN[id];
  const talkNum = (id, ymd) => Math.floor((dayNum(ymd) - (TURN[id] || 0)) / 2);
  function pick(id, ymd){
    const list = TALK[id]; if (!list) return null;
    const i = ((talkNum(id, ymd) + (OFFSET[id] || 0)) % list.length + list.length) % list.length;
    return {text:list[i][0], say:list[i][1], index:i, total:list.length};
  }
  /* {…} を英語の見た目にする（HTMLとして出す前に & < > を直す） */
  function html(text){
    const e = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return e.replace(/\{([^}]*)\}/g, '<span class="en">$1</span>');
  }
  /* ルカのクイズ：リオが練習した単語から、日がわりで1問。words＝[{en, main}]（練習したことがあるもの） */
  function quiz(words, ymd){
    const pool = (words || []).filter(w => w && w.en && w.main);
    if (pool.length < 3) return null;
    let s = (talkNum('kid', ymd) * 2654435761) >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const a = pool[Math.floor(rnd() * pool.length)];
    const others = pool.filter(w => w.en !== a.en && w.main !== a.main);
    if (others.length < 2) return null;
    const pickOne = arr => arr.splice(Math.floor(rnd() * arr.length), 1)[0];
    const opts = [a, pickOne(others), pickOne(others)];
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return {ja:a.main, answer:a.en, options:opts.map(o => o.en)};
  }
  /* つりのクイズ：n かいめの なげこみ。にがてな単語（やり直し中・保留）を3回に2回 出す。words＝[{en, main, st}] */
  function fishQuiz(words, ymd, n){
    const pool = (words || []).filter(w => w && w.en && w.main);
    if (pool.length < 3) return null;
    let s = ((dayNum(ymd) * 2654435761) ^ ((n + 1) * 40503)) >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const weak = pool.filter(w => w.st === 'redo' || w.st === 'hold');
    const from = (n % 3 !== 2 && weak.length) ? weak : pool;
    const a = from[Math.floor(rnd() * from.length)];
    const others = pool.filter(w => w.en !== a.en && w.main !== a.main);
    if (others.length < 2) return null;
    const pickOne = arr => arr.splice(Math.floor(rnd() * arr.length), 1)[0];
    const opts = [a, pickOne(others), pickOne(others)];
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return {ja:a.main, answer:a.en, options:opts.map(o => o.en), weak:from === weak};
  }
  /* ことばの カギ（f8）：えいご→いみ の3たく。×だった単語・保留の単語が 3回に2回。n＝これまでに出した数（出るたびに かわる） */
  function keyQuiz(words, n){
    const pool = (words || []).filter(w => w && w.en && w.main);
    if (pool.length < 3) return null;
    let s = (((n + 7) * 2654435761) ^ (pool.length * 40503)) >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const weak = pool.filter(w => w.st === 'redo' || w.st === 'hold');
    const from = (n % 3 !== 2 && weak.length) ? weak : pool;
    const a = from[Math.floor(rnd() * from.length)];
    const others = pool.filter(w => w.en !== a.en && w.main !== a.main);
    if (others.length < 2) return null;
    const pickOne = arr => arr.splice(Math.floor(rnd() * arr.length), 1)[0];
    const opts = [a, pickOne(others), pickOne(others)];
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return {en:a.en, answer:a.main, options:opts.map(o => o.main), weak:from === weak};
  }
  return {PEOPLE, TALK, BOOKS, TURN, isTurn, talkNum, dayNum, pick, html, quiz, fishQuiz, keyQuiz};
})();
if (typeof module !== 'undefined') module.exports = FarmTalk;
