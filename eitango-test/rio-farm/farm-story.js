/* リオのぼくじょう：お話「ことばの木」（f10）。絵も 名前も お話も オリジナル。
   章＝{giver たのむ人, words その章の中で あたらしく おぼえる単語の数, items わたす物, friends なかよし, reward}
   farm.story＝{ch いまの章（0はじまり）, st 'new' はじまりの話を まだ見ていない／'ask' たのむ人に 会いに行く／'run' とりくみ中／'end' ぜんぶ おわり, base 章を うけたときの おぼえた単語の数}
   会話は [だれ, せりふ]。{…} の中は えいご。 */
const FarmStory = (() => {
  const WHO = {
    pico:  {name:'ピコ', sprite:null},
    mayor: {name:'モモばあさん', sprite:'npc_mayor'}, smith:{name:'ガンさん', sprite:'npc_smith'},
    zakka: {name:'リリさん', sprite:'npc_zakka'}, fisher:{name:'カイくん', sprite:'npc_fisher'},
    book:{name:'モリじいさん', sprite:'npc_book'}, bake:{name:'ミミさん', sprite:'npc_bake'}, trav:{name:'ソラさん', sprite:'npc_trav'}, kid:{name:'ルカ', sprite:'npc_kid'},
    narr:  {name:'', sprite:null}
  };
  /* f11：なかよしイベント（♥5で 1回）。ごほうび 100コイン */
  const HEART = {
    book:[['book', 'リオ、いつも ありがとう。これは わしの たからものの しおり（{bookmark}）じゃ。'], ['book', '本は、とおくの せかいへ つれて いって くれる。リオと 本の 話が できて うれしいよ。']],
    bake:[['bake', 'リオ、あたらしい パンを やいたの。いちばんに 食べて ほしくて。'], ['bake', 'おいしい（{delicious}）って 言って もらえると、また がんばれるわ。']],
    trav:[['trav', 'リオ、たびの おみやげ（{souvenir}）を あげる。とおい 国の コインだよ。'], ['trav', 'ことばを おぼえたら、リオも いつか たびに 出られるね。']],
    kid:[['kid', 'リオ！ ひみつきち（{secret base}）を 見せて あげる！ だれにも ないしょだよ。'], ['kid', 'リオは もう しんゆう（{best friend}）だからね！']],
    mayor:[['mayor', 'リオ、わたしの わかい ころの しゃしん（{photo}）を 見せよう。ことばの木も まだ 小さかった。'], ['mayor', '木も 人も、ゆっくり そだつ。リオも 同じじゃよ。']],
    zakka:[['zakka', 'リオ、この リボンは とくべつ。うりものじゃ なくて、あげたかったの。'], ['zakka', 'これからも なかよく してね（{friends forever}）。']],
    smith:[['smith', 'リオ、これを やる。おれが はじめて 作った くぎ（{nail}）だ。まがってるだろ。'], ['smith', 'さいしょは だれでも へた。つづける やつが うまく なるんだ。']],
    fisher:[['fisher', 'リオ、朝の うみ、見た こと ある？ 日の出（{sunrise}）が すごく きれいなんだ。'], ['fisher', 'こんど いっしょに つりを しよう。やくそく（{promise}）！']]
  };
  const OPENING = [
    ['narr', 'むらの はずれ、はなのおかに、大きな「ことばの木」が 立っています。'],
    ['narr', 'ところが ある日、木は 葉を ぜんぶ おとして、かれて しまいました。それから むらには、きせつが 来なく なりました。'],
    ['pico', 'リオ、たいへん！ ことばの木（{word tree}）が かれちゃった！'],
    ['pico', 'あの木は、みんなが おぼえた「ことば」で そだつんだ。リオが えいたんごを おぼえたら、葉が もどるかも しれないよ。'],
    ['pico', 'むらの 東の やくばに、そんちょうの モモばあさんが いるよ。会いに いこう！']
  ];
  const CH = [
    {title:'かれた ことばの木', giver:'mayor', words:20, items:{turnip:3}, reward:{coins:100, unlock:'zakka'},
      intro:[['mayor', 'よく 来て くれたね、リオ。わたしは そんちょうの モモじゃ。'],
        ['mayor', 'ことばの木は、むらの たからもの（{treasure}）。葉が ないと、きせつ（{season}）が めぐらないんじゃ。'],
        ['mayor', 'まずは 木に 元気を あげたい。たんごを <b>20こ</b> おぼえて、かぶを <b>3こ</b> とどけて おくれ。かぶの スープを 木の ねもとに まくんじゃ。']],
      outro:[['mayor', 'ありがとう、リオ！ ほら、木に 小さな め（{bud}）が 出たよ。'],
        ['mayor', 'お礼に、ざっかやの リリに 店を あけるよう 言って おいた。のぞいて ごらん。']],
      hint:'かぶを そだてて しゅうかく しよう。たのまれた 3こは しゅっか されずに のこるよ'},
    {title:'かじやの 火', giver:'smith', words:30, items:{wood:3, stone:3}, reward:{coins:150, unlock:'smith'},
      intro:[['smith', 'おう、リオか。おれは かじや（{blacksmith}）の ガンだ。'],
        ['smith', 'ことばの木が かれてから、ろの 火（{fire}）が つかなく なっちまった。どうぐを なおせないんだ。'],
        ['smith', 'たんごを <b>30こ</b> おぼえて、き（{wood}）を <b>3こ</b>、いし（{stone}）を <b>3こ</b> もって きて くれ。あたらしい ろを つくる。']],
      outro:[['smith', 'ついた！ 火が ついたぞ！ ありがとよ、リオ。'],
        ['smith', 'これからは、どうぐを 強く したく なったら おれに 言いな。']],
      hint:'えだは ぼくじょうの さくの そばと もりに おちているよ。おので きると「き」に なる。いしは ハンマーで'},
    {title:'きせつが もどる', giver:'mayor', words:40, items:{egg:1, mushroom:1}, fish:1, reward:{coins:200, unlock:'seasons'},
      intro:[['mayor', 'リオ、木の わか葉を 見たかい？ もう 少しで きせつが もどりそうじゃ。'],
        ['mayor', 'はるの おまつり（{festival}）を ひらいて、木を よろこばせよう。'],
        ['mayor', 'たんごを <b>40こ</b> おぼえて、たまご・きのこ・さかなを <b>1つずつ</b> もって きて おくれ。ごちそうを つくるよ。']],
      outro:[['mayor', 'みんな、あつまれ！ はるの おまつりじゃ！'],
        ['pico', '見て、リオ！ 木が 葉で いっぱいだ！ かぜが あたたかい… はる（{spring}）が 来たんだ！'],
        ['mayor', 'これからは、はる・なつ・あき・ふゆが めぐるよ。きせつで そだつ さくもつも かわるから、気を つけるんじゃよ。']],
      hint:'たまごは とりごや、きのこは もり、さかなは やまか うみの つりで'},
    {title:'なつの うみまつり', giver:'fisher', words:40, items:{shell:3}, friends:{n:2, heart:3}, reward:{coins:250, unlock:'festival'},
      intro:[['fisher', 'やあ、リオ！ ぼくは りょうし（{fisherman}）の カイ。'],
        ['fisher', 'なつに なったら、うみで おまつりを したいんだ。みんなで かいがらの かざりを つくろうよ。'],
        ['fisher', 'たんごを <b>40こ</b> おぼえて、かいがら（{shell}）を <b>3こ</b>。それと、むらの 人 <b>2人</b>と なかよし（♥3）に なって、さそって きて！']],
      outro:[['fisher', 'わあ、にぎやかに なった！ うみまつり、だいせいこう！'],
        ['fisher', 'これからは、きせつごとに おまつりが あるよ。たのしみに してて。']],
      hint:'プレゼントを あげると なかよしに なれるよ。かいがらは うみで ひろえる'},
    {title:'どうくつの ひかり', giver:'smith', words:50, items:{silver:3}, reward:{coins:300, unlock:'gold'},
      intro:[['smith', 'リオ、やまの おくに どうくつ（{cave}）が あるのを 知ってるか？'],
        ['smith', 'ことばの木の ねっこは、あそこまで のびて いる。ねっこを てらす ランプを つくって やりたい。'],
        ['smith', 'たんごを <b>50こ</b> おぼえて、ぎん（{silver}）を <b>3こ</b> ほって きて くれ。']],
      outro:[['smith', 'できたぞ、ぎんの ランプだ。ねっこが ひかってる… きれいだな。'],
        ['smith', 'お礼に、きん（{gold}）の どうぐも 作れるように して おくぜ。']],
      hint:'どうくつは やまから。ハンマーで 岩を こわすと、ぎんが 出ることが あるよ'},
    {title:'ことばの木の 花', giver:'mayor', words:60, items:{stew:1}, reward:{coins:500, unlock:'bloom'},
      intro:[['mayor', 'リオ、ここまで よく がんばったね。木は あと 少しで 花（{flower}）を さかせるよ。'],
        ['mayor', 'さいごに、木の 下で みんなで ごはんを 食べよう。'],
        ['mayor', 'たんごを <b>60こ</b> おぼえて、シチュー（{stew}）を <b>1つ</b> 作って きて おくれ。']],
      outro:[['narr', 'その夜、ことばの木に、もも色の 花が いっせいに さきました。'],
        ['mayor', 'リオ、ありがとう。この花は、リオが おぼえた ことば ひとつひとつじゃ。'],
        ['pico', 'やったね、リオ！ でも ことばの たびは まだ つづくよ。これからも いっしょに そだてよう！']],
      hint:'シチューは いえの キッチンで（ミルク・じゃがいも・にんじん）'}
  ];
  const TREE = [0, 1, 2, 3, 3, 3, 4];   /* おわった章の数 → 木の すがた */
  const st = f => (f.story && f.story.st) || 'new';
  const cur = f => (f.story && CH[f.story.ch]) || null;
  const treeStage = f => TREE[Math.min(TREE.length - 1, (f.story && f.story.ch) || 0)];
  const count = (o, k) => (o && o[k]) || 0;
  /* はじまりの話を 見おわった */
  function begin(f){ if (st(f) === 'new') f.story.st = cur(f) ? 'ask' : 'end'; return f.story.st; }
  /* たのまれごとを うける。known＝いま おぼえている単語の数 */
  function accept(f, known){ if (st(f) !== 'ask' || !cur(f)) return false; f.story.st = 'run'; f.story.base = known; f.hold = Object.assign({}, cur(f).items || {}); return true; }   /* たのまれた物は しゅっか されない */
  /* すすみぐあい。x＝{fish つりで手に入る さかなの数（もちもの）, friends ♥が heart以上の 人の数を返す関数} */
  function progress(f, known, x){
    const c = cur(f); if (!c || st(f) !== 'run') return null;
    x = x || {};
    const words = {have:Math.max(0, Math.min(c.words, known - f.story.base)), need:c.words};
    const items = Object.keys(c.items || {}).map(id => ({id, have:Math.min(c.items[id], count(f.bag, id)), need:c.items[id]}));
    const fish = c.fish ? {have:Math.min(c.fish, x.fish || 0), need:c.fish} : null;
    const friends = c.friends ? {have:Math.min(c.friends.n, x.friends ? x.friends(c.friends.heart) : 0), need:c.friends.n, heart:c.friends.heart} : null;
    const ok = words.have >= words.need && items.every(i => i.have >= i.need) && (!fish || fish.have >= fish.need) && (!friends || friends.have >= friends.need);
    return {words, items, fish, friends, ok};
  }
  /* とどける。fishIds＝もちものの中の さかなの id（やすい順）。もどり値 {reward, ended} か null */
  function complete(f, known, x){
    const p = progress(f, known, x), c = cur(f); if (!p || !p.ok) return null;
    Object.keys(c.items || {}).forEach(id => { f.bag[id] -= c.items[id]; if (f.bag[id] <= 0) delete f.bag[id]; });
    if (c.fish) (x.fishIds || []).slice(0, c.fish).forEach(id => { f.bag[id]--; if (f.bag[id] <= 0) delete f.bag[id]; });
    f.coins += c.reward.coins; f.earned = (f.earned || 0) + c.reward.coins;
    if (c.reward.unlock) f.unlock[c.reward.unlock] = 1;
    if (c.reward.unlock === 'seasons') f.seasonBase = f.day;
    f.story.ch++; f.story.st = cur(f) ? 'ask' : 'end'; f.story.base = known; f.hold = {};
    return {reward:c.reward, ended:f.story.st === 'end', title:c.title, outro:c.outro};
  }
  return {WHO, OPENING, CH, HEART, st, cur, treeStage, begin, accept, progress, complete};
})();
if (typeof module !== 'undefined') module.exports = FarmStory;
