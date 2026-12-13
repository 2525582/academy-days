/* ACADEMY DAYS ― 薔薇色の放課後
   西園寺詩織 × 華園棘薔薇 学園生活シミュレーション（作者：ぱんだ） */
'use strict';

/* ============ 定数 ============ */
var SAVE_KEY = 'academyDaysSaveV1';
var META_KEY = 'academyDaysMetaV1';
var TOTAL_DAYS = 45;
var EVENT_DAYS = {1:'出会いの日',7:'放課後の口喧嘩',14:'中間試験',21:'学園祭の準備',28:'人気投票・中間発表',35:'期末試験',42:'創立祭前夜',45:'創立祭'};
var STAT_DEFS = [
  {key:'knowledge', label:'知識'},
  {key:'thinking',  label:'思考'},
  {key:'art',       label:'芸術'},
  {key:'popularity',label:'人気'}
];
var EFFECT_LABELS = {
  knowledge:'知識', thinking:'思考', art:'芸術', popularity:'人気',
  fatigue:'疲労', coin:'薔薇コイン', affS:'詩織の好感度', affI:'棘薔薇の好感度', bond:'2人の絆',
  study:'テスト対策'
};
var CHAR_IMAGES = {
  shiori:{normal:'images/shiori_normal.webp',angry:'images/shiori_angry.webp',
          surprise:'images/shiori_surprise.webp',sad:'images/shiori_sad.webp',smile:'images/shiori_smile.webp'},
  ibara:{normal:'images/ibara_normal.webp',kime:'images/ibara_kime.webp',
         surprise:'images/ibara_surprise.webp',serious:'images/ibara_serious.webp',sad:'images/ibara_sad.webp'}
};

/* ============ 新キャラクター6人（v10・正式採用） ============
   画像は images/characters/<id>.webp（立ち絵）と <id>_mini.webp（ミニ）を
   置くだけで自動的に差し替わる。存在しない間はテーマカラーの仮表示。 */
var NEW_CHARACTERS = [
  {id:'yukino', name:'氷室雪乃', short:'雪乃', reading:'ひむろ ゆきの', grade:'2年生', role:'生徒会副会長・記録係',
   color:'#7fb2c9', initial:'雪', home:'council', salt:401,
   locations:[['council',.62],['library',.26],['baito',.12]],
   favorites:['pen','letter','tea','sweets'], effectStat:'thinking', effectLabel:'思考',
   profile:'静かで正確な記録係。甘いものに弱い。',
   giftLine:'記録に残らない贈り物も、悪くありませんね。ありがとうございます、{name}さん。',
   giftFavLine:'私の好みを覚えていてくださったのですね。……嬉しいです。記録ではなく、心に残しておきます。',
   encounters:[
     ['生徒会室の隅で、雪乃が書類を一枚ずつ丁寧に綴じている。','この記録、創立祭の歴史になります。{name}さんも、手伝ってくださいますか。','正確な記録は、未来への手紙です。'],
     ['雪乃が眼鏡を直しながら、こちらのノートを見ている。','字の癖で、集中できているか分かります。今日は、よく書けていますね。','詩織さんの無理も、字に出るのです。'],
     ['雪乃が小さな飴を口に含み、慌てて書類で隠した。','……見ましたか。今のは、集中力を保つための糖分です。決して、甘いものが好きなわけでは……。','内緒にしてくださいね。']
   ],
   events:[
     ['記録に残らない甘さ','council','放課後の生徒会室。雪乃の机の端に、購買部のお菓子の包み紙が小さく畳まれていた。','……記録には残しません。けれど、{name}さんと分け合った甘さは、覚えています。'],
     ['眼鏡の向こう側','library','図書室の窓際。雪乃が眼鏡を外し、疲れた目をそっと押さえていた。','弱いところを見せるのは苦手です。でも、{name}さんの前なら……少しだけ、力を抜けます。'],
     ['雪解けの放課後','courtyard','中庭の薔薇が夕日に染まる。雪乃は記録帳を閉じ、珍しく空を見上げた。','今日のことは、記録しなくても忘れません。{name}さんと過ごした放課後ですから。']
   ],
   joint:['詩織と雪乃の記録','council','shiori','生徒会室。詩織と雪乃が、創立祭の記録帳を前に静かに向かい合っている。','雪乃の記録は完璧よ。私が無理をした日まで、全部書いてあるの。','詩織さんの努力を、誰かが覚えていなければいけませんから。'],
   questions:[
     ['好きなものは？','整った記録と、静かな図書室。……あと、甘いものも。内緒ですよ。'],
     ['得意なことは？','記録と整理です。人の小さな変化にも、割と気づきます。'],
     ['苦手なものは？','感情を言葉にすることです。記録なら正確に書けるのに、自分の気持ちは難しいですね。'],
     ['詩織のことはどう思ってる？','尊敬しています。けれど、無理をしすぎる方です。{name}さん、どうか支えてあげてください。'],
     ['将来の夢は？','人の努力を正しく残す仕事がしたいです。記録は、誰かの生きた証ですから。'],
     ['秘密を教えて','机の引き出しに、お菓子を常備しています。詩織さんにも内緒です。{name}さんだけですよ。']]
  },
  {id:'rin', name:'朱雀院燐', short:'燐', reading:'すざくいん りん', grade:'3年生', role:'演劇部部長',
   color:'#c93b2e', initial:'燐', home:'theatre', salt:409,
   locations:[['theatre',.64],['broadcast',.18],['courtyard',.18]],
   favorites:['rose','perfume','score','giftbox'], effectStat:'art', effectLabel:'芸術',
   profile:'芝居がかった先輩。努力する者を笑わない。',
   giftLine:'ふふ、贈り物とは粋だね。君の心遣い、舞台の照明みたいに温かいよ。',
   giftFavLine:'私の好みを射抜くとは、さすが{name}。この贈り物、卒業しても忘れないよ。',
   encounters:[
     ['演劇部の稽古場。燐先輩が後輩の台詞に、大きく頷いている。','いい声だ。その一言に心が乗っている。{name}も聞いたかい？','舞台は一人では作れない。みんなの光が集まる場所だよ。'],
     ['燐先輩が黒ケープを翻し、廊下を舞台のように歩いてきた。','おや、{name}。今日の君は、主役の顔をしているね。','自信は、努力の上に咲く花だよ。'],
     ['燐先輩が台本の余白に、細かく演出メモを書き込んでいる。','棘薔薇の王子は、今日も輝いている。でも、もっと輝ける。','先輩の仕事は、後輩の背中を押すことさ。']
   ],
   events:[
     ['主役の条件','theatre','稽古終わりの舞台。燐先輩が客席を眺めながら、静かに語り始めた。','主役の条件は、目立つことじゃない。誰かの心に残ることだよ、{name}。'],
     ['緞帳の裏側','theatre','緞帳の裏側。燐先輩は卒業後の演劇部を思い、少しだけ寂しそうに笑った。','私がいなくなっても、この舞台は続く。君たちがいるからね。'],
     ['最後のカーテンコール','theatre','夕日の稽古場。燐先輩が深く一礼し、こちらに手を差し伸べた。','最後のカーテンコールは、君と一緒に迎えたい。{name}、付き合ってくれるかい？']
   ],
   joint:['王子と部長','theatre','ibara','演劇部の舞台。燐先輩と棘薔薇が、台詞の間を巡って真剣に話し合っている。','燐先輩の演出は厳しいけど、ボクを一番輝かせてくれるんだ。','王子はまだ伸びる。{name}、その証人になっておくれ。'],
   questions:[
     ['好きなものは？','舞台の照明、緞帳が上がる瞬間、そして努力する人の横顔だね。'],
     ['得意なことは？','人の長所を見つけること。君の長所も、もう見つけているよ。'],
     ['苦手なものは？','別れの挨拶かな。卒業が近づくと、少し胸が痛むんだ。'],
     ['棘薔薇のことはどう思ってる？','自慢の王子だよ。美しさだけじゃない、努力の人だ。'],
     ['将来の夢は？','いつか自分の劇団を持ちたい。誰もが主役になれる舞台を作るんだ。'],
     ['秘密を教えて','稽古前は緊張で手が震えるんだ。部長の威厳で隠しているけどね。']]
  },
  {id:'kohaku', name:'小鳥遊琥珀', short:'琥珀', reading:'たかなし こはく', grade:'2年生', role:'購買部の看板娘',
   color:'#d99a3d', initial:'琥', home:'baito', salt:419,
   locations:[['baito',.72],['courtyard',.28]],
   favorites:['sweets','plush','giftbox','letter'], effectStat:'popularity', effectLabel:'人気',
   profile:'明るい世話焼き。常連の好みを全部覚えている。',
   giftLine:'わあ、ありがとう！ {name}の気持ち、しっかり受け取ったよ。お返しに新作パンを味見してね。',
   giftFavLine:'これ、私の大好きなやつ！ {name}、私のことよく分かってるね。嬉しくて頬が緩んじゃうよ。',
   encounters:[
     ['購買部の棚の前。琥珀が焼きたてパンの香りを、幸せそうに吸い込んでいる。','{name}、今日のおすすめは蜂蜜パンだよ。疲れてる顔してるから、甘いもの食べなきゃ。','お腹が空いたまま頑張る人は、放っておけないの。'],
     ['琥珀が常連の注文を、聞く前から袋に詰めている。','常連さんの好みは全部覚えてるよ。{name}の好みも、もうバッチリ。','覚えてもらえるって、嬉しいでしょ？'],
     ['閉店前の購買部。琥珀が値札を眺めて、真剣に計算している。','原価と値段のバランスが大事なの。安くて美味しいが一番だよ。','商人の顔も、たまには見せちゃうね。']
   ],
   events:[
     ['焼きたての理由','baito','朝の購買部。琥珀が焼きたてパンを並べながら、眠そうに笑った。','早起きは大変だけど、焼きたての香りで笑顔になる人がいるから頑張れるの。'],
     ['常連さんの秘密','baito','放課後の購買部。琥珀は常連一人ひとりの好みを、宝物みたいに語ってくれた。','{name}の好みも、私の秘密ノートに書いてあるよ。特別に教えてあげる。'],
     ['閉店後の蜂蜜色','courtyard','閉店後の中庭。夕日に染まる琥珀の髪が、蜂蜜色に輝いていた。','今日も一日お疲れさま、{name}。明日も美味しいもので、元気を届けるね。']
   ],
   joint:['甘いもの同盟','baito','ibara','購買部の前。琥珀と棘薔薇が、新作スイーツを前に真剣な顔をしている。','棘薔薇くんは私の試食係なの。甘いものへの情熱がすごいんだよ。','琥珀の新作は外れがないんだ。{name}も一緒に味見しよう！'],
   questions:[
     ['好きなものは？','焼きたてパン、蜂蜜色の夕日、それから常連さんの笑顔だよ。'],
     ['得意なことは？','人の好みを覚えることと、値段の計算。商人の血が騒ぐの。'],
     ['苦手なものは？','早起きかな。でも焼きたての香りで、だいたい目が覚めるよ。'],
     ['棘薔薇のことはどう思ってる？','甘いもの仲間だよ。新作の感想がいつも大げさで、作りがいがあるの。'],
     ['将来の夢は？','いつか自分のお店を持ちたいな。誰もがほっとできる、温かいお店。'],
     ['秘密を教えて','常連さんの好みノートがあるの。{name}のページは、ちょっと特別に飾ってあるよ。']]
  },
  {id:'tsubasa', name:'響野つばさ', short:'つばさ', reading:'ひびきの つばさ', grade:'2年生', role:'放送部・新聞部',
   color:'#2e9e8f', initial:'翼', home:'broadcast', salt:431,
   locations:[['broadcast',.58],['courtyard',.24],['baito',.18]],
   favorites:['poster','giftbox','sweets','perfume'], effectStat:'popularity', effectLabel:'人気',
   profile:'元気で早口。噂に詳しいが秘密は守る。',
   giftLine:'おっ、プレゼント！ ありがとう{name}。これは記事にはしないけど、心には刻んでおくね。',
   giftFavLine:'これ、私の好みドンピシャじゃん！ 情報屋の私が言うんだから間違いない、{name}は分かってるね。',
   encounters:[
     ['放送室。つばさがヘッドホンを首に掛け、原稿を早口で読み上げている。','{name}、ちょうどいいところに来たね。今日の学園ニュース、聞いていく？','本当の声を届けるのが、私の仕事だよ。'],
     ['つばさがメモ帳を手に、廊下を駆け抜けていく。','創立祭の取材で大忙しなの。でも、人の秘密は記事にしないのが私のルール。','噂と事実は、ちゃんと分けるんだ。'],
     ['中庭でつばさが空を見上げ、風の音を聞いている。','放送の声が遠くまで届く日は、なんだか嬉しいんだ。','{name}の頑張りも、埋もれさせないからね。']
   ],
   events:[
     ['昼の放送ジャック','broadcast','昼の放送。つばさが原稿を差し替え、学園中を笑顔にする放送を始めた。','規則も大事だけど、届けたい声があるときは一歩踏み出すんだ。'],
     ['記事にしない話','courtyard','中庭のベンチ。つばさはメモ帳を閉じ、静かに本音を話してくれた。','記事にしない話を聞いてくれる人って、貴重なんだ。ありがとう、{name}。'],
     ['翼の届く場所','rooftop','屋上の風。つばさは空へ手を伸ばし、大きな声で笑った。','私の声が届く場所まで、翼を広げていくよ。{name}、見ていてね。']
   ],
   joint:['実況席の二人','broadcast','ibara','放送室。つばさが棘薔薇の舞台宣伝原稿を読み上げ、棘薔薇が満足そうに頷いている。','棘薔薇くんの舞台は、実況しがいがあるんだよね。','つばさの声は、ボクの舞台を学園中に届けてくれる。感謝しているよ。'],
   questions:[
     ['好きなものは？','風の音、放送室のマイク、それから誰かの本当の声だよ。'],
     ['得意なことは？','取材と実況。学園の噂ならだいたい知ってるけど、秘密は守るよ。'],
     ['苦手なものは？','じっとしていることかな。翼があるのに、止まれないんだ。'],
     ['詩織と棘薔薇のことはどう思ってる？','喧嘩ばかりだけど、本当は互いを認めてる。実況してるとよく分かるよ。'],
     ['将来の夢は？','いつか大きな放送局で、誰かの頑張りを全国に届けたいな。'],
     ['秘密を教えて','取材ノートに、記事にしない話専用のページがあるの。{name}のことも書いてあるよ。']]
  },
  {id:'hotaru', name:'月城蛍', short:'蛍', reading:'つきしろ ほたる', grade:'1年生', role:'図書委員',
   color:'#7a6fb0', initial:'蛍', home:'library', salt:443,
   locations:[['library',.76],['rooftop',.24]],
   favorites:['reference','letter','pen','tea'], effectStat:'knowledge', effectLabel:'知識',
   profile:'眠そうな読書家。本の話になると饒舌。',
   giftLine:'……ありがとう、大切にします。{name}先輩の気持ち、栞みたいに挟んでおきますね。',
   giftFavLine:'これ、欲しかったものです。……嬉しいです。今日は眠気が吹き飛びました。',
   encounters:[
     ['図書室の奥。蛍が古い本を抱え、眠そうにページをめくっている。','……{name}先輩、この本の続きが気になって、昨夜は眠れませんでした。','物語の続きを守るのが、図書委員の仕事です。'],
     ['蛍が書架の間で、静かに本を並べ直している。','本は、置く場所で表情が変わるんです。……ほら、ここが一番落ち着きます。','静かな場所は、心の充電場所です。'],
     ['屋上の隅。蛍が風にページを押さえながら読書している。','空の下で読むと、物語が少し近くなる気がします。','{name}先輩も、隣でどうぞ。']
   ],
   events:[
     ['貸出カードの名前','library','図書室。蛍が古い貸出カードを見つめ、懐かしそうに微笑んだ。','この名前の先輩、どんな物語を読んだんでしょう。……{name}先輩の名前も、残しておきたいです。'],
     ['蛍のいる書架','library','閉館間際の図書室。夕日の書架の間で、蛍の瞳が小さく光って見えた。','暗い場所でも、本の明かりがあれば大丈夫です。{name}先輩がいるから、なおさら。'],
     ['物語の続きは君と','rooftop','屋上の夕空。蛍が読みかけの本を閉じ、こちらを見た。','物語の続きは、{name}先輩と一緒に読みたいです。……だめですか。']
   ],
   joint:['読書の好み','library','shiori','図書室。詩織と蛍が、同じ本を前に静かに感想を交わしている。','蛍くんの選書は的確よ。私の好みをよく分かっているわ。','詩織先輩の読解は深いです。……{name}先輩も、ぜひこの本を。'],
   questions:[
     ['好きなものは？','古い本、静かな図書室、夕方の書架の匂いです。'],
     ['得意なことは？','本の推薦です。その人に合う物語、だいたい分かります。'],
     ['苦手なものは？','朝と、騒がしい場所です。……あと、物語の結末を読むのが少し怖いです。'],
     ['詩織のことはどう思ってる？','読書の好みが合う先輩です。感想を話す時間が、楽しみなんです。'],
     ['将来の夢は？','いつか小さな本屋か図書館で、物語を守る仕事がしたいです。'],
     ['秘密を教えて','読みかけの本の結末を、先に読んでしまうことがあります。……内緒ですよ。']]
  },
  {id:'shizuka', name:'楠木静', short:'静', reading:'くすのき しずか', grade:'先生', role:'保健室の先生',
   color:'#3f7d5a', initial:'静', home:'rest', salt:449,
   locations:[['rest',.78],['courtyard',.22]],
   favorites:['tea','perfume','letter','rose'], effectStat:'fatigue', effectLabel:'疲労回復',
   profile:'穏やかな保健室の先生。無理を見抜く。',
   giftLine:'まあ、ありがとう。先生への贈り物なんて、嬉しいわ。{name}さんの優しさ、受け取りますね。',
   giftFavLine:'私の好みを覚えていてくれたのね。……ふふ、先生冥利に尽きるわ。ありがとう、{name}さん。',
   encounters:[
     ['保健室。静先生がカルテを閉じ、穏やかに微笑んだ。','{name}さん、顔色は悪くないわね。でも、無理は禁物よ。','休むことは、逃げじゃないのよ。'],
     ['静先生が窓辺でハーブティーを淹れている。','一杯どうぞ。心と体の声を聞く時間も、大切なの。','詩織さんも棘薔薇くんも、少し休めればいいのだけれど。'],
     ['中庭で静先生が、薔薇の香りに目を細めている。','外の空気は一番の薬ね。{name}さんも、深呼吸してみて。','頑張る人ほど、休み方が大事なのよ。']
   ],
   events:[
     ['保健室のカーテン','rest','保健室の白いカーテン。静先生は、誰にも言えない悩みも静かに聞いてくれた。','ここでは、弱音を吐いていいのよ。先生は味方だからね。'],
     ['休む勇気','rest','疲れた顔の生徒を送り出した後、静先生が静かに語った。','休む勇気を持てる人は、長く頑張れるの。{name}さんも覚えておいてね。'],
     ['静かな約束','courtyard','中庭の木陰。静先生と、卒業までの小さな約束を交わした。','無理をしたら、保健室に来ること。先生との約束よ、{name}さん。']
   ],
   joint:['無理をする二人','rest','shiori','保健室。静先生が詩織の顔色を見て、優しく首を振った。','詩織さん、今日は少し休みましょう。{name}さんも心配していますよ。','……先生に言われると、反論できないわね。分かったわ、少し休む。'],
   questions:[
     ['好きなものは？','ハーブティー、窓辺の光、それから生徒たちの元気な声かしら。'],
     ['得意なことは？','人の無理を見抜くこと。顔色と声で、だいたい分かるの。'],
     ['苦手なものは？','自分の休みを後回しにすることかしら。先生も人間だからね。'],
     ['詩織と棘薔薇のことはどう思ってる？','二人とも頑張り屋さんで、心配になるの。{name}さんが支えてくれて、助かっているわ。'],
     ['将来の夢は？','この保健室が、誰にとっても安心できる場所であり続けることね。'],
     ['秘密を教えて','保健室の棚に、生徒へのご褒美のお菓子を隠してあるの。内緒よ。']]
  }
];
var NEW_CHARACTER_MAP = {};
NEW_CHARACTERS.forEach(function(c){
  c.image = 'images/characters/' + c.id + '.webp?v=12';
  c.miniImage = 'images/characters/' + c.id + '_mini.webp?v=12';
  NEW_CHARACTER_MAP[c.id] = c;
  EFFECT_LABELS['aff_' + c.id] = c.short + 'の好感度';
});
var NPC_IMAGE_OK = {};
function npcById(id){ return NEW_CHARACTER_MAP[id] || null; }
function npcAff(id){ return (S && S.npcAff && typeof S.npcAff[id] === 'number') ? S.npcAff[id] : 0; }
function npcStageTier(id){ var v = npcAff(id); return v >= 75 ? 3 : v >= 45 ? 2 : v >= 20 ? 1 : 0; }
function npcPortraitHtml(c, cls){
  if(NPC_IMAGE_OK[c.id]) return '<img class="'+(cls||'')+'" src="'+c.image+'" alt="'+c.name+'">';
  return '<span class="npc-placeholder '+(cls||'')+'" style="--npc-color:'+c.color+'" role="img" aria-label="'+c.name+'">'
    + '<span class="npc-placeholder-initial">'+c.initial+'</span>'
    + '<span class="npc-placeholder-role">'+c.role+'</span></span>';
}
function npcMiniHtml(c){
  if(NPC_IMAGE_OK[c.id+'_mini']) return '<img src="'+c.miniImage+'" alt="'+c.name+'">';
  if(NPC_IMAGE_OK[c.id]) return '<img src="'+c.image+'" alt="'+c.name+'">';
  return '<span class="mini-placeholder" style="--npc-color:'+c.color+'">'+c.initial+'</span>';
}
function probeNpcImages(){
  if(typeof Image === 'undefined') return;
  NEW_CHARACTERS.forEach(function(c){
    [[c.id,c.image],[c.id+'_mini',c.miniImage]].forEach(function(pair){
      var img = new Image();
      img.onload = function(){
        NPC_IMAGE_OK[pair[0]] = true;
        if(S && document.querySelector('#screen-home.active')){ renderMap(); renderNpcAffection(); }
      };
      img.src = pair[1];
    });
  });
}
function npcLocations(day){
  var out = {};
  NEW_CHARACTERS.forEach(function(c){
    out[c.id] = pickWeighted(c.locations, seededRand(day, c.salt + ((S && S.loop) ? S.loop * 17 : 0)));
  });
  return out;
}
function npcPresenceAt(actionId){
  var locs = npcLocations(S.day);
  return NEW_CHARACTERS.filter(function(c){ return locs[c.id] === actionId; });
}
function npcEffectFor(c){
  var tier = npcStageTier(c.id);
  if(tier === 0) return {};
  var amount = tier >= 3 ? 2 : 1;
  var eff = {};
  if(c.id === 'yukino'){ eff.thinking = amount; eff.study = 1; }
  else if(c.id === 'rin'){ eff.art = amount; eff.popularity = amount; }
  else if(c.id === 'kohaku'){ eff.popularity = amount; eff.fatigue = -4 * amount; }
  else if(c.id === 'tsubasa'){ eff.popularity = amount + 1; }
  else if(c.id === 'hotaru'){ eff.knowledge = amount + 1; }
  else if(c.id === 'shizuka'){ eff.fatigue = -6 * amount; }
  return eff;
}
function LC(id, text, sExpr, iExpr){
  return {who:id, npc:id, s:sExpr||null, i:iExpr||null, text:text};
}
function npcChoiceLine(c, text, options){
  return {who:'narr', npc:c.id, s:null, i:null, text:text, choice:options};
}
function npcEncounterLines(c){
  var pat = c.encounters[Math.floor(seededRand(S.day, c.salt + 7) * c.encounters.length) % c.encounters.length];
  var affKey = 'aff_' + c.id;
  var e1 = {}; e1[affKey] = 3;
  var e2 = {}; e2[affKey] = 2;
  var e3 = {}; e3[affKey] = 1;
  if(c.effectStat !== 'fatigue') e1[c.effectStat] = 2; else e1.fatigue = -8;
  var lines = [LN(pat[0]), LC(c.id, pat[1])];
  if(c.id === 'tsubasa' && npcAff(c.id) >= 45 && S.day < TOTAL_DAYS){
    var tomorrow = charLocations(S.day + 1);
    lines.push(LC(c.id, '情報屋からの特別便だよ。明日、詩織は「' + MAP_SPOTS[tomorrow.shiori].label
      + '」、棘薔薇は「' + MAP_SPOTS[tomorrow.ibara].label + '」にいるみたい。内緒だよ、{name}。'));
  }
  if(c.id === 'hotaru' && npcAff(c.id) >= 45){
    lines.push(LC(c.id, '今日のおすすめは、この本です。{name}先輩の心に、きっと残ります。'));
  }
  lines.push(npcChoiceLine(c, c.short + 'と話している。どう返す？', [
    {label:'「' + pat[2] + '」に頷く', effects:e1, lines:[LC(c.id, '……ふふ、ありがとう、{name}。話せてよかった。')]},
    {label:'今日の予定を話す', effects:e2, lines:[LC(c.id, 'そうなんだ。{name}の学園生活、応援しているよ。')]},
    {label:'また会おうと約束する', effects:e3, lines:[LC(c.id, 'うん、またここで会おうね、{name}。')]}
  ]));
  return lines;
}
function buildNpcAffectionEvents(){
  var stages = ['acquaintance','friend','best'];
  NEW_CHARACTERS.forEach(function(c){
    AFFECTION_EVENTS[c.id] = c.events.map(function(ev, idx){
      return {id:c.id + '_' + stages[idx], stage:stages[idx], title:ev[0], bg:ev[1],
        build:function(){
          var affKey = 'aff_' + c.id;
          var e1 = {}; e1[affKey] = 3;
          var e2 = {}; e2[affKey] = 2;
          var e3 = {}; e3[affKey] = 1;
          if(c.effectStat !== 'fatigue') e1[c.effectStat] = 2; else e1.fatigue = -10;
          var first = LN(ev[2]); first.icon = 'affection'; first.iconAlt = '好感度イベント';
          return [first, LC(c.id, ev[3]),
            npcChoiceLine(c, c.short + 'がこちらを見ている。どう返す？', [
              {label:'「ありがとう。僕も同じ気持ちだよ」', effects:e1,
               lines:[LC(c.id, '……{name}。その言葉、大切にしますね。')]},
              {label:'「これからもよろしくね」', effects:e2,
               lines:[LC(c.id, 'うん、こちらこそ。これからも一緒に過ごそうね、{name}。')]},
              {label:'照れて目を逸らす', effects:e3,
               lines:[LC(c.id, 'ふふ、照れてる？ ……可愛いところもあるんだね、{name}。')]}
            ])];
        }};
    });
    AFFECTION_EVENTS[c.id].push({
      id:c.id + '_joint', stage:'friend', title:c.joint[0], bg:c.joint[1], joint:true,
      build:function(){
        var affKey = 'aff_' + c.id;
        var partner = c.joint[2];
        var e1 = {}; e1[affKey] = 3; e1.bond = 3;
        var e2 = {}; e2[affKey] = 2; e2[partner === 'shiori' ? 'affS' : 'affI'] = 2;
        var first = LN(c.joint[3],
          partner === 'shiori' ? 'normal' : null,
          partner === 'ibara' ? 'normal' : null);
        first.icon = 'affection'; first.iconAlt = '合同イベント';
        return [first,
          partner === 'shiori' ? LS('normal', c.joint[4]) : LI('normal', c.joint[4]),
          LC(c.id, c.joint[5],
            partner === 'shiori' ? 'normal' : null,
            partner === 'ibara' ? 'normal' : null),
          npcChoiceLine(c, '2人の間に、温かい空気が流れている。どう声をかける？', [
            {label:'「2人とも、いいコンビだね」', effects:e1,
             lines:[LC(c.id, 'ふふ、{name}にそう言われると嬉しいな。')]},
            {label:'「創立祭も一緒に頑張ろう」', effects:e2,
             lines:[partner === 'shiori'
               ? LS('smile','ええ、約束よ、{name}。みんなで最高の創立祭にしましょう。')
               : LI('kime','Oh Beautiful!!!! 約束だよ、{name}。最高の創立祭にしようね！')]}
          ])];
      }});
  });
}

var ACTIONS = [
  {id:'council', place:'生徒会室', who:'詩織と書類処理', effectText:'知識+6 ／ 思考+8 ／ 詩織の好感度+5 ／ 疲労+14',
   effects:{knowledge:6,thinking:8,affS:5,fatigue:14}},
  {id:'library', place:'図書室', who:'ひとりで自習', effectText:'知識+10 ／ 思考+5 ／ 疲労+12（たまに詩織と遭遇）',
   effects:{knowledge:10,thinking:5,fatigue:12}},
  {id:'theatre', place:'演劇部', who:'棘薔薇と舞台練習', effectText:'芸術+8 ／ 人気+6 ／ 棘薔薇の好感度+6 ／ 疲労+14',
   effects:{art:8,popularity:6,affI:6,fatigue:14}},
  {id:'courtyard', place:'中庭', who:'棘薔薇とお茶会', effectText:'人気+5 ／ 棘薔薇の好感度+7 ／ 疲労-12',
   effects:{popularity:5,affI:7,fatigue:-12}},
  {id:'baito', place:'購買部バイト', who:'放課後のお手伝い', effectText:'薔薇コイン+180 ／ 人気+3 ／ 疲労+22',
   effects:{coin:180,popularity:3,fatigue:22}},
  {id:'broadcast', place:'校内放送', who:'創立祭の宣伝放送', effectText:'人気+11 ／ 疲労+12 ／ 薔薇コイン-30',
   effects:{popularity:11,fatigue:12,coin:-30}, cost:30},
  {id:'rooftop', place:'屋上', who:'2人と過ごす', effectText:'2人の絆+7 ／ 両方の好感度+3 ／ 疲労-8', wide:true,
   effects:{bond:7,affS:3,affI:3,fatigue:-8}},
  {id:'rest', place:'休む', who:'寮の自室でゆっくり', effectText:'疲労-50', wide:true,
   effects:{fatigue:-50}}
];

/* 学園マップ上の場所（x,y はマップ内の％座標） */
var MAP_SPOTS = {
  council:  {x:50, y:16, label:'生徒会室'},
  library:  {x:80, y:15, label:'図書室'},
  theatre:  {x:87, y:42, label:'演劇部'},
  courtyard:{x:50, y:46, label:'中庭'},
  baito:    {x:14, y:62, label:'購買部'},
  broadcast:{x:12, y:30, label:'放送室'},
  rooftop:  {x:27, y:13.5, label:'屋上'},
  rest:     {x:36, y:20, label:'保健室'}
};
/* 日付シードで決定的に「今日いる場所」を決める */
function seededRand(day, salt){
  var x = Math.sin(day * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function pickWeighted(pairs, r){
  var acc = 0;
  for(var i=0;i<pairs.length;i++){
    acc += pairs[i][1];
    if(r < acc) return pairs[i][0];
  }
  return pairs[pairs.length-1][0];
}
function charLocations(day){
  var loc = {
    shiori: pickWeighted([['council',.35],['library',.35],['rooftop',.10],['baito',.10],['broadcast',.10]], seededRand(day,1)),
    ibara:  pickWeighted([['theatre',.35],['courtyard',.35],['rooftop',.10],['baito',.10],['broadcast',.10]], seededRand(day,5))
  };
  var npcLoc = npcLocations(day);
  NEW_CHARACTERS.forEach(function(c){ loc[c.id] = npcLoc[c.id]; });
  return loc;
}
var selectedPlace = null;

var ROUTES = {
  council:{name:'生徒会ルート', short:'生徒会',
    recStats:['knowledge','thinking'], recAff:['shiori'], recBond:false, recFatigue:false,
    recText:'知識・思考 ＋ 詩織の好感度',
    goalText:'知識と思考を中心に伸ばし、詩織の好感度を高めていくのがおすすめ。生徒会室や図書室、毎朝の授業を大切にしよう。',
    endingHint:'目指せる結末のヒント：「学界の権威者」や「寄り添いエンド：詩織と歩く道」。学力と詩織との距離が鍵になる。'},
  theatre:{name:'演劇部ルート', short:'演劇部',
    recStats:['art','popularity'], recAff:['ibara'], recBond:false, recFatigue:false,
    recText:'芸術・人気 ＋ 棘薔薇の好感度',
    goalText:'芸術と人気を中心に伸ばし、棘薔薇の好感度を高めていくのがおすすめ。演劇部の練習や校内放送で、学園中の視線を集めよう。',
    endingHint:'目指せる結末のヒント：「隠しエンド：学園のアイドル」や「寄り添いエンド：棘薔薇と自由な旅路」。輝きと棘薔薇との距離が鍵になる。'},
  both:{name:'両立ルート（難易度：高）', short:'両立',
    recStats:['knowledge','thinking','art','popularity'], recAff:['shiori','ibara'], recBond:true, recFatigue:true,
    recText:'知識・思考・芸術・人気をバランスよく ＋ 2人の好感度と絆（疲労管理も大事）',
    goalText:'知識・思考・芸術・人気をバランスよく伸ばし、2人の好感度と絆をどちらも高めるのがおすすめ。疲労が溜まりやすいので、休む日や回復アイテムで上手に管理しよう。',
    endingHint:'目指せる結末のヒント：真エンディング「2人と一緒に、明日へ」はこのルートだけの道。2人どちらとも、深く仲良くなることが鍵になる。'}
};
function routeName(){ return (S && S.route && ROUTES[S.route]) ? ROUTES[S.route].name : '未所属'; }
function routeInfo(){ return (S && S.route && ROUTES[S.route]) ? ROUTES[S.route] : null; }
/* ルートのおすすめ表示（バッジ・アイコン付きテキスト） */
function recBadgeHtml(text){
  return '<span class="rec-badge">☆'+(text||'おすすめ')+'</span>';
}
function statLabelOf(key){
  for(var i=0;i<STAT_DEFS.length;i++) if(STAT_DEFS[i].key === key) return STAT_DEFS[i].label;
  return key;
}
function routeRecHtml(routeKey){
  var r = ROUTES[routeKey];
  if(!r) return '';
  var parts = r.recStats.map(function(k){
    return '<img class="icon icon-rec" src="images/icons/'+k+'.webp" alt="'+statLabelOf(k)+'">'+statLabelOf(k);
  });
  var text = 'おすすめステータス：' + parts.join('・');
  if(routeKey === 'both'){
    text += 'をバランスよく ＋ <img class="icon icon-rec" src="images/icons/affection.webp" alt="好感度">2人の好感度と'
          + '<img class="icon icon-rec" src="images/icons/bond.webp" alt="絆">絆（疲労管理も大事）';
  }else{
    var who = (r.recAff[0] === 'shiori') ? '詩織' : '棘薔薇';
    text += ' ＋ <img class="icon icon-rec" src="images/icons/affection.webp" alt="好感度">'+who+'の好感度';
  }
  return text;
}
/* ルートによる行動効果の補正 */
function modifiedEffects(action){
  var eff = {};
  for(var k in action.effects) eff[k] = action.effects[k];
  if(!S || !S.route) return eff;
  if(S.route === 'council'){
    if(action.id === 'council'){ eff.knowledge+=3; eff.thinking+=4; eff.affS+=2; }
    if(action.id === 'theatre'){ eff.art-=2; eff.popularity-=2; eff.affI-=2; }
  }else if(S.route === 'theatre'){
    if(action.id === 'theatre'){ eff.art+=4; eff.popularity+=3; eff.affI+=2; }
    if(action.id === 'council'){ eff.knowledge-=2; eff.thinking-=3; eff.affS-=2; }
  }else if(S.route === 'both'){
    if(eff.fatigue && eff.fatigue > 0) eff.fatigue += 12;
  }
  /* 天気の影響（小さめ） */
  var w = weatherForDay(S.day).id;
  if(w === 'rain'){
    if(action.id === 'courtyard'){ eff.popularity = Math.max(0,(eff.popularity||0)-2); eff.fatigue = -6; }
    if(action.id === 'library'){ eff.knowledge = (eff.knowledge||0)+2; }
    if(action.id === 'rooftop'){ eff.fatigue = -2; }
  }else if(w === 'wind'){
    if(action.id === 'broadcast'){ eff.popularity = (eff.popularity||0)+2; }
    if(action.id === 'rooftop'){ eff.bond = (eff.bond||0)+2; }
  }else if(w === 'sunny'){
    if(action.id === 'courtyard'){ eff.affI = (eff.affI||0)+1; }
    if(action.id === 'rooftop'){ eff.fatigue = (eff.fatigue||0)-4; }
  }
  /* 新キャラとの仲良しボーナス（小さめ） */
  if(npcAff('yukino') >= 45 && (action.id === 'council' || action.id === 'library')){
    eff.thinking = (eff.thinking||0) + (npcAff('yukino') >= 75 ? 2 : 1);
  }
  if(npcAff('rin') >= 45 && action.id === 'theatre'){
    eff.art = (eff.art||0) + (npcAff('rin') >= 75 ? 2 : 1);
  }
  if(npcAff('kohaku') >= 45 && action.id === 'baito'){
    eff.coin = (eff.coin||0) + (npcAff('kohaku') >= 75 ? 60 : 30);
  }
  if(npcAff('tsubasa') >= 45 && action.id === 'broadcast'){
    eff.popularity = (eff.popularity||0) + (npcAff('tsubasa') >= 75 ? 3 : 2);
  }
  if(npcAff('hotaru') >= 45 && action.id === 'library'){
    eff.knowledge = (eff.knowledge||0) + (npcAff('hotaru') >= 75 ? 3 : 2);
  }
  if(npcAff('shizuka') >= 45 && action.id === 'rest'){
    eff.fatigue = (eff.fatigue||0) - (npcAff('shizuka') >= 75 ? 20 : 10);
  }
  return eff;
}
function effectTextFor(action){
  var eff = modifiedEffects(action);
  var order = ['knowledge','thinking','art','popularity','affS','affI','bond','coin','fatigue'];
  var parts = [];
  order.forEach(function(k){
    if(eff[k]) parts.push(EFFECT_LABELS[k] + (eff[k]>0?'+':'') + eff[k]);
  });
  var text = parts.join(' ／ ');
  if(action.id === 'library') text += '（たまに詩織と遭遇）';
  return text;
}

var ITEMS = [
  {id:'sweets', icon:'item_sweets', name:'甘いお菓子詰め合わせ', price:120, desc:'甘いもの好きへのプレゼントに。好みだと好感度が大きく上がる',
   type:'gift', target:'either', effects:{}, giftAmounts:{shiori:7, ibara:9}},
  {id:'tea', icon:'item_tea', name:'高級紅茶', price:120, desc:'紅茶好きへのプレゼントに。好みだと好感度が大きく上がる',
   type:'gift', target:'either', effects:{}, giftAmounts:{shiori:9, ibara:7}},
  {id:'rose', icon:'item_bouquet', name:'薔薇の花束', price:500, desc:'どちらかへプレゼント。好感度+14 ／ 絆+4',
   type:'gift', target:'either', effects:{bond:4}, giftAmount:14},
  {id:'drink', icon:'item_drink', name:'疲労回復ドリンク', price:150, desc:'飲むと疲労-45',
   type:'use', effects:{fatigue:-45}},
  {id:'reference', icon:'item_book', name:'難関参考書', price:300, desc:'読むと知識+16 ／ 思考+10',
   type:'use', effects:{knowledge:16,thinking:10}},
  {id:'score', icon:'item_score', name:'舞台の楽譜', price:300, desc:'読むと芸術+16 ／ 人気+10',
   type:'use', effects:{art:16,popularity:10}},
  {id:'poster', icon:'item_poster', name:'宣伝ポスター一式', price:250, desc:'貼ると人気+22',
   type:'use', effects:{popularity:22}},
  {id:'giftbox', icon:'item_giftbox', name:'プレゼントボックス', price:250,
   desc:'中身は秘密の贈り物。詩織の好感度+8／棘薔薇の好感度+13 ／ 絆+2',
   type:'gift', target:'either', effects:{bond:2}, giftAmounts:{shiori:8, ibara:13}},
  {id:'letter', icon:'item_letter', name:'手紙セット', price:180,
   desc:'封蝋付きの上質な便箋。詩織の好感度+11／棘薔薇の好感度+7',
   type:'gift', target:'either', effects:{}, giftAmounts:{shiori:11, ibara:7}},
  {id:'perfume', icon:'item_perfume', name:'薔薇の香水', price:350,
   desc:'薔薇園の香りを閉じ込めた香水。詩織の好感度+13／棘薔薇の好感度+9 ／ 絆+2',
   type:'gift', target:'either', effects:{bond:2}, giftAmounts:{shiori:13, ibara:9}},
  {id:'plush', icon:'item_plush', name:'白うさぎのぬいぐるみ', price:280,
   desc:'ふわふわの白うさぎ。詩織の好感度+7／棘薔薇の好感度+13',
   type:'gift', target:'either', effects:{}, giftAmounts:{shiori:7, ibara:13}},
  {id:'pen', icon:'item_pen', name:'万年筆', price:320,
   desc:'深紅の軸の上質な万年筆。詩織の好感度+14／棘薔薇の好感度+6',
   type:'gift', target:'either', effects:{}, giftAmounts:{shiori:14, ibara:6}}
];

/* ============ 状態 ============ */
var S = null;   // 現在の周回の状態
var M = loadMeta(); // コレクション・周回・思い出ポイント
var dialogQueue = [];
var dialogOnDone = null;
var dialogOpen = false;
var collectionReturnTo = 'title';

function defaultMeta(){ return {collection:{}, loops:0, memoryPoints:0, affEventsSeen:{},
  memories:[], achievements:{}, questionsSeen:{}, soundOn:true,
  counters:{gifts:0, sleepLessons:0, dates:0, randomEvents:0, quizWins:0, npcGifts:0, npcEncounters:0}}; }
function normalizeMeta(m){
  if(!m || typeof m !== 'object') return defaultMeta();
  if(!m.collection) m.collection = {};
  if(!m.affEventsSeen) m.affEventsSeen = {};
  if(typeof m.loops !== 'number') m.loops = 0;
  if(typeof m.memoryPoints !== 'number') m.memoryPoints = 0;
  if(!Array.isArray(m.memories)) m.memories = [];
  if(!m.achievements) m.achievements = {};
  if(!m.questionsSeen) m.questionsSeen = {};
  if(typeof m.soundOn !== 'boolean') m.soundOn = true;
  if(!m.counters) m.counters = {};
  ['gifts','sleepLessons','dates','randomEvents','quizWins','npcGifts','npcEncounters'].forEach(function(k){
    if(typeof m.counters[k] !== 'number') m.counters[k] = 0;
  });
  return m;
}
function loadMeta(){
  try{
    var raw = localStorage.getItem(META_KEY);
    if(raw){ var m = JSON.parse(raw); if(m && m.collection) return normalizeMeta(m); }
  }catch(e){}
  return defaultMeta();
}
/* 旧セーブ互換：新フィールドはデフォルト値で補完する */
function normalizeState(s){
  if(!s || typeof s !== 'object') return s;
  if(!s.stats) s.stats = {knowledge:10, thinking:10, art:10, popularity:5};
  if(!s.aff) s.aff = {shiori:0, ibara:0};
  if(typeof s.aff.shiori !== 'number') s.aff.shiori = 0;
  if(typeof s.aff.ibara !== 'number') s.aff.ibara = 0;
  if(!s.items) s.items = {};
  if(typeof s.bond !== 'number') s.bond = 0;
  if(typeof s.fatigue !== 'number') s.fatigue = 0;
  if(typeof s.coin !== 'number') s.coin = 0;
  if(!s.affEventsSeen) s.affEventsSeen = {};
  if(!Array.isArray(s.affEventQueue)) s.affEventQueue = [];
  if(typeof s.studyPoints !== 'number') s.studyPoints = 0;
  if(typeof s.lessonStreak !== 'number') s.lessonStreak = 0;
  if(typeof s.lessonDoneDay !== 'number') s.lessonDoneDay = 0;
  if(typeof s.quizDoneDay !== 'number') s.quizDoneDay = 0;
  if(!s.inner) s.inner = {pressure:20, loneliness:25};
  if(typeof s.inner.pressure !== 'number') s.inner.pressure = 20;
  if(typeof s.inner.loneliness !== 'number') s.inner.loneliness = 25;
  if(!s.metToday) s.metToday = {shiori:false, ibara:false};
  if(typeof s.dateDoneDay !== 'number') s.dateDoneDay = 0;
  if(typeof s.lastRandomId !== 'string') s.lastRandomId = '';
  if(typeof s.innerEventDay !== 'number') s.innerEventDay = 0;
  if(typeof s.innerEventChar !== 'string') s.innerEventChar = '';
  if(!s.npcAff) s.npcAff = {};
  NEW_CHARACTERS.forEach(function(c){
    if(typeof s.npcAff[c.id] !== 'number') s.npcAff[c.id] = 0;
    s.npcAff[c.id] = clamp(s.npcAff[c.id], 0, 100);
  });
  if(!s.npcMetToday) s.npcMetToday = {};
  NEW_CHARACTERS.forEach(function(c){
    if(typeof s.npcMetToday[c.id] !== 'boolean') s.npcMetToday[c.id] = false;
  });
  return s;
}
function saveMeta(){ try{ localStorage.setItem(META_KEY, JSON.stringify(M)); }catch(e){} }
function saveGame(){ if(S){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} } }
function loadGame(){
  try{
    var raw = localStorage.getItem(SAVE_KEY);
    if(raw){ var s = JSON.parse(raw); if(s && s.day) return normalizeState(s); }
  }catch(e){}
  return null;
}
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }

function loopBonus(){
  var mp = M.memoryPoints || 0;
  return {
    stat: Math.floor(Math.min(mp,60)/2),
    coin: Math.min(mp*5, 500),
    aff: Math.floor(Math.min(mp,50)/5)
  };
}
function newGame(name){
  var b = loopBonus();
  S = {
    name: name || '転入生',
    day: 1,
    stats: {knowledge:10+b.stat, thinking:10+b.stat, art:10+b.stat, popularity:5+b.stat},
    fatigue: 0,
    coin: 100 + b.coin,
    aff: {shiori:b.aff, ibara:b.aff},
    bond: 0,
    items: {},
    route: null,
    affEventsSeen: {},
    affEventQueue: [],
    studyPoints: 0,
    lessonStreak: 0,
    lessonDoneDay: 0,
    quizDoneDay: 0,
    inner: {pressure:20, loneliness:25},
    metToday: {shiori:false, ibara:false},
    dateDoneDay: 0,
    lastRandomId: '',
    innerEventDay: 0,
    innerEventChar: '',
    npcAff: {yukino:Math.floor(b.aff/2), rin:Math.floor(b.aff/2), kohaku:Math.floor(b.aff/2),
             tsubasa:Math.floor(b.aff/2), hotaru:Math.floor(b.aff/2), shizuka:Math.floor(b.aff/2)},
    npcMetToday: {yukino:false, rin:false, kohaku:false, tsubasa:false, hotaru:false, shizuka:false},
    loop: (M.loops||0) + 1,
    finished: false
  };
  saveGame();
}

/* ============ ユーティリティ ============ */
function $(id){ return document.getElementById(id); }
function clamp(v,min,max){ return Math.max(min, Math.min(max, v)); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function dateOfDay(day){
  var d = new Date(2026, 3, day); // 4月1日 = 1日目
  var youbi = ['日','月','火','水','木','金','土'][d.getDay()];
  return {month:d.getMonth()+1, date:d.getDate(), youbi:youbi,
          label:(d.getMonth()+1)+'月'+d.getDate()+'日（'+youbi+'）'};
}
function affStage(v){
  if(v >= 75) return '親友';
  if(v >= 45) return '友人';
  if(v >= 20) return '顔なじみ';
  return '初対面';
}
var toastTimer = null;
function toast(msg){
  var t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.hidden = true; }, 2400);
}
var currentScreen = 'title';
var currentTab = 'home';
function showScreen(id){
  currentScreen = id;
  var screens = document.querySelectorAll('.screen');
  for(var i=0;i<screens.length;i++) screens[i].classList.remove('active');
  $('screen-'+id).classList.add('active');
  if(id === 'home') applyTabPane();
  updateChrome();
  window.scrollTo(0,0);
}
/* 上部バー＋下タブの表示制御（タイトル・名前入力・エンディング・会話中は出さない） */
function updateChrome(){
  var inGame = !!S && !S.finished;
  var normal = inGame && (currentScreen === 'home' || currentScreen === 'shop' || currentScreen === 'status'
    || (currentScreen === 'collection' && collectionReturnTo === 'home'));
  var topBar = $('top-bar'), tabBar = $('tab-bar');
  if(topBar) topBar.hidden = !normal || dialogOpen;
  if(tabBar) tabBar.hidden = !normal || dialogOpen;
  document.body.classList.toggle('has-topbar', !!normal && !dialogOpen);
  document.body.classList.toggle('has-tabbar', !!normal && !dialogOpen);
  var active = currentScreen === 'status' ? 'status'
    : (currentScreen === 'shop' || currentScreen === 'collection') ? 'other' : currentTab;
  document.querySelectorAll('.tab-btn').forEach(function(b){
    var on = b.getAttribute('data-tab') === active;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  if(normal) renderTopBar();
}
function renderTopBar(){
  if(!S) return;
  var dt = dateOfDay(S.day);
  var left = TOTAL_DAYS - S.day;
  $('top-date').textContent = dt.label;
  $('top-daycount').textContent = S.day+'日目／'+(left>0 ? '創立祭まであと'+left+'日' : '今日は創立祭！');
  var w = weatherForDay(S.day);
  $('top-weather').textContent = w.label;
  $('top-coin').textContent = S.coin;
  $('top-fatigue-value').textContent = S.fatigue;
  var fill = $('top-fatigue-fill');
  fill.style.width = S.fatigue + '%';
  fill.className = S.fatigue>=100 ? 'danger' : (S.fatigue>=70 ? 'warn' : '');
}
function applyTabPane(){
  ['home','actions','people','other'].forEach(function(t){
    var pane = $('pane-'+t);
    if(pane){ pane.hidden = t !== currentTab; pane.classList.toggle('active', t === currentTab); }
  });
}
function switchTab(tab){
  if(!S || dialogOpen) return;
  currentTab = tab;
  if(tab === 'status'){
    renderStatus(); $('save-message').textContent = ''; showScreen('status');
    return;
  }
  if(currentScreen !== 'home') renderHome();
  showScreen('home');
}

/* 効果を適用してチップ表示用文字列の配列を返す。tired=true ならプラスの伸びが半減 */
function applyEffects(effects, tired){
  var chips = [];
  if(!effects) return chips;
  for(var key in effects){
    var v = effects[key];
    if(v === 0) continue;
    var applied = v;
    if(tired && v > 0 && key !== 'fatigue') applied = Math.floor(v/2);
    /* 内面パラメータが高いと好感度の伸びが少し鈍る */
    if(applied > 1 && key === 'affS' && S.inner && S.inner.pressure >= 70) applied -= 1;
    if(applied > 1 && key === 'affI' && S.inner && S.inner.loneliness >= 70) applied -= 1;
    if(key === 'fatigue'){ S.fatigue = clamp(S.fatigue + v, 0, 100); }
    else if(key === 'coin'){ S.coin = Math.max(0, S.coin + applied); }
    else if(key === 'affS'){ S.aff.shiori = clamp(S.aff.shiori + applied, 0, 100); }
    else if(key === 'affI'){ S.aff.ibara = clamp(S.aff.ibara + applied, 0, 100); }
    else if(key === 'bond'){ S.bond = clamp(S.bond + applied, 0, 100); }
    else if(key.indexOf('aff_') === 0){
      var npcId = key.slice(4);
      normalizeState(S);
      S.npcAff[npcId] = clamp((S.npcAff[npcId] || 0) + applied, 0, 100);
    }
    else if(key === 'study'){ S.studyPoints = clamp((S.studyPoints||0) + applied, 0, 20); }
    else { S.stats[key] = Math.max(0, S.stats[key] + applied); }
    chips.push({label:EFFECT_LABELS[key] + (applied>=0?'+':'') + applied, minus:applied<0});
  }
  if(effects.affS > 0 || effects.affI > 0 || Object.keys(effects).some(function(k){ return k.indexOf('aff_')===0 && effects[k]>0; })) sfx('affection');
  if(effects.coin > 0) sfx('coin');
  checkAchievements();
  return chips;
}

/* ============ 描画 ============ */
function renderTitle(){
  var saved = loadGame();
  $('btn-continue').hidden = !(saved && !saved.finished);
  var parts = [];
  if(M.loops > 0) parts.push((M.loops+1)+'周目に挑戦中');
  if(M.memoryPoints > 0) parts.push('思い出ポイント '+M.memoryPoints);
  var unlocked = Object.keys(M.collection).length;
  if(unlocked > 0) parts.push('エンディング '+unlocked+'／'+ENDINGS.length+' 解放');
  $('title-meta').textContent = parts.join('　✧　');
}
function renderCalendar(){
  var html = '';
  for(var d=1; d<=TOTAL_DAYS; d++){
    var dt = dateOfDay(d);
    var cls = 'cal-cell';
    if(d < S.day) cls += ' past';
    if(d === S.day) cls += ' today';
    if(EVENT_DAYS[d] || isQuizDay(d)) cls += ' event';
    if(d === TOTAL_DAYS) cls += ' festival';
    var w = weatherForDay(d);
    html += '<div class="'+cls+'" title="'+dt.label+' '+w.label+(EVENT_DAYS[d]?' '+EVENT_DAYS[d]:(isQuizDay(d)?' 小テスト':''))+(isDateDay(d)?' デートの日':'')+'">'
          + '<span class="cal-d">'+dt.date+'</span>'+dt.month+'月<span class="cal-weather">'+w.mark+'</span></div>';
  }
  $('calendar').innerHTML = html;
}
function presenceAt(actionId){
  var loc = charLocations(S.day);
  return {shiori: loc.shiori === actionId, ibara: loc.ibara === actionId, loc: loc,
          npcs: NEW_CHARACTERS.filter(function(c){ return loc[c.id] === actionId; })};
}
function presenceBadgesHtml(pres, bonus){
  var html = '';
  if(pres.shiori) html += '<span class="presence-badge shiori">詩織がいる'+(bonus?'！ 好感度+2ボーナス':'')+'</span>';
  if(pres.ibara) html += '<span class="presence-badge ibara">棘薔薇がいる'+(bonus?'！ 好感度+2ボーナス':'')+'</span>';
  (pres.npcs || []).forEach(function(c){
    html += '<span class="presence-badge npc" style="background:'+c.color+'">'+c.short+'がいる'+(bonus?'！ 好感度+2ボーナス':'')+'</span>';
  });
  return html;
}
function renderMap(){
  var loc = charLocations(S.day);
  var pins = '';
  ACTIONS.forEach(function(a){
    var spot = MAP_SPOTS[a.id];
    var here = [];
    if(loc.shiori === a.id) here.push('詩織');
    if(loc.ibara === a.id) here.push('棘薔薇');
    NEW_CHARACTERS.forEach(function(c){ if(loc[c.id] === a.id) here.push(c.short); });
    pins += '<button class="map-pin'+(selectedPlace===a.id?' selected':'')+'" data-place="'+a.id+'"'
          + ' style="left:'+spot.x+'%;top:'+spot.y+'%"'
          + ' aria-label="'+spot.label+(here.length?'（'+here.join('・')+'がいる）':'')+'">'
          + '<img class="icon map-pin-icon" src="images/icons/'+a.id+'.webp" alt="">'
          + '<span class="map-pin-label">'+spot.label+'</span></button>';
  });
  $('map-pins').innerHTML = pins;
  $('map-pins').querySelectorAll('[data-place]').forEach(function(pin){
    pin.addEventListener('click', function(){ selectPlace(pin.getAttribute('data-place')); });
  });
  var chars = '';
  var slotBySpot = {};
  function nextSlot(spotId){
    slotBySpot[spotId] = (slotBySpot[spotId] || 0) + 1;
    return slotBySpot[spotId] - 1;
  }
  [['shiori','詩織','images/shiori_normal.webp'],['ibara','棘薔薇','images/ibara_normal.webp']].forEach(function(c){
    var spot = MAP_SPOTS[loc[c[0]]];
    var slot = nextSlot(loc[c[0]]);
    var dx = 34 + slot * 30;
    if(spot.x > 72) dx = -34 - slot * 30;
    chars += '<div class="mini-char mini-'+c[0]+'" style="left:calc('+spot.x+'% + '+dx+'px);top:calc('+spot.y+'% + '+(spot.y<22?20:-13)+'px)"'
           + ' title="'+c[1]+'は'+spot.label+'にいる">'
           + '<span class="mini-bob"><img src="'+c[2]+'" alt="'+c[1]+'"></span>'
           + '<span class="mini-name">'+c[1]+'</span></div>';
  });
  NEW_CHARACTERS.forEach(function(c, idx){
    var spot = MAP_SPOTS[loc[c.id]];
    var slot = nextSlot(loc[c.id]);
    var dx = (spot.x > 72 ? -34 : 34) + (spot.x > 72 ? -1 : 1) * slot * 30;
    var dy = (spot.y < 22 ? 20 : -13) + (slot >= 3 ? 34 : 0);
    if(slot >= 3) dx = (spot.x > 72 ? -34 : 34) + (spot.x > 72 ? -1 : 1) * (slot - 3) * 30;
    chars += '<div class="mini-char mini-npc" style="left:calc('+spot.x+'% + '+dx+'px);top:calc('+spot.y+'% + '+dy+'px)"'
           + ' title="'+c.name+'は'+spot.label+'にいる">'
           + '<span class="mini-bob" style="animation-delay:'+(idx*0.18)+'s">'+npcMiniHtml(c)+'</span>'
           + '<span class="mini-name" style="background:'+c.color+'">'+c.short+'</span></div>';
  });
  $('map-chars').innerHTML = chars;
}
function selectPlace(id){
  selectedPlace = id;
  var action = null;
  ACTIONS.forEach(function(a){ if(a.id === id) action = a; });
  if(!action) return;
  var spot = MAP_SPOTS[id];
  var pres = presenceAt(id);
  var presHtml = presenceBadgesHtml(pres, true);
  if(!presHtml) presHtml = '<span class="presence-none">今は誰もいないようだ</span>';
  var cantAfford = action.cost && S.coin < action.cost;
  var detail = $('place-detail');
  detail.hidden = false;
  detail.innerHTML =
      '<img class="icon place-detail-icon" src="images/icons/'+action.id+'.webp" alt="'+spot.label+'">'
    + '<div class="place-detail-main">'
    + '<div class="place-detail-title">'+spot.label
    +   (action.place !== spot.label ? '<span class="place-detail-sub">（'+action.place+'）</span>' : '')+'</div>'
    + '<div class="place-detail-who">'+action.who+'</div>'
    + '<div class="place-detail-effect">'+effectTextFor(action)+(cantAfford?'（コイン不足）':'')+'</div>'
    + '<div class="place-detail-presence">'+presHtml+'</div>'
    + '</div>'
    + '<div class="place-detail-actions">'
    + '<button id="place-go" class="btn btn-crimson"'+(cantAfford?' disabled':'')+'>ここへ行く ▸</button>'
    + '<button id="place-close" class="btn btn-ghost btn-back">閉じる</button>'
    + '</div>';
  renderMap();
  $('place-go').addEventListener('click', function(){ chooseAction(id); });
  $('place-close').addEventListener('click', function(){
    selectedPlace = null;
    detail.hidden = true;
    renderMap();
  });
}
function renderHome(){
  var dt = dateOfDay(S.day);
  renderTopBar();
  $('home-playername').textContent = S.name;
  $('home-loop').textContent = (S.loop > 1 ? S.loop+'周目　' : '') + (S.route ? routeName() : '');
  var ev = $('today-event');
  if(EVENT_DAYS[S.day]){
    ev.hidden = false;
    var evIcon = (S.day===14||S.day===35) ? 'exam' : (S.day===45 ? 'festival' : (S.day===28 ? 'popularity' : 'calendar'));
    ev.innerHTML = '<img class="icon icon-head" src="images/icons/'+evIcon+'.webp" alt="行事">☆ 今日の行事：'+EVENT_DAYS[S.day];
  }else if(isQuizDay(S.day)){
    ev.hidden = false;
    ev.innerHTML = '<img class="icon icon-head" src="images/icons/exam.webp" alt="小テスト">☆ 今日は小テストの日（テスト対策ポイント：'+(S.studyPoints||0)+'）';
  }else{
    var subj = subjectForDay(S.day);
    var nextQuiz = QUIZ_DAYS.filter(function(d){ return d > S.day; })[0];
    ev.hidden = false;
    ev.innerHTML = '<img class="icon icon-head" src="images/icons/'+subj.icon+'.webp" alt="授業">'
      + '今日の授業：'+subj.name
      + (S.lessonDoneDay === S.day ? '（受講済み）' : '')
      + '　✧　テスト対策 '+(S.studyPoints||0)
      + (nextQuiz ? '　✧　小テストまであと'+(nextQuiz-S.day)+'日' : '');
  }
  var todayWeather = weatherForDay(S.day);
  ev.innerHTML += '<span class="weather-note">✧ 今日の天気：'+todayWeather.label+'（'+todayWeather.note+'）</span>';
  renderCalendar();

  var rInfo = routeInfo();
  var recLine = $('home-route-rec');
  if(rInfo){
    recLine.hidden = false;
    recLine.innerHTML = routeRecHtml(S.route);
  }else{
    recLine.hidden = true;
    recLine.innerHTML = '';
  }
  var html = '';
  STAT_DEFS.forEach(function(def){
    var v = S.stats[def.key];
    var isRec = rInfo && rInfo.recStats.indexOf(def.key) >= 0;
    html += '<div class="stat-row'+(isRec?' stat-rec':'')+'"><span class="stat-label"><img class="icon icon-stat" src="images/icons/'+def.key+'.webp" alt="'+def.label+'">'+def.label+'</span>'
          + (isRec ? recBadgeHtml() : '')
          + '<div class="bar"><div class="bar-fill" style="width:'+clamp(v/1.2,0,100)+'%"></div></div>'
          + '<span class="stat-value">'+v+'</span></div>';
  });
  $('stat-bars').innerHTML = html;
  $('rec-fatigue').hidden = !(rInfo && rInfo.recFatigue);
  $('rec-shiori').hidden = !(rInfo && rInfo.recAff.indexOf('shiori') >= 0);
  $('rec-ibara').hidden = !(rInfo && rInfo.recAff.indexOf('ibara') >= 0);
  $('rec-bond').hidden = !(rInfo && rInfo.recBond);

  var ff = $('fatigue-fill');
  ff.style.width = S.fatigue + '%';
  ff.className = 'bar-fill' + (S.fatigue>=100?' danger':(S.fatigue>=70?' warn':''));
  $('fatigue-value').textContent = S.fatigue;
  $('fatigue-note').textContent =
    S.fatigue>=100 ? '疲労が限界！ 明日は強制休養になってしまう…' :
    S.fatigue>=70  ? 'かなり疲れている。行動の効果が半減する。休むか回復アイテムを！' :
    S.fatigue>=45  ? '少し疲れてきた。' : '';

  $('aff-shiori-stage').textContent = affStage(S.aff.shiori);
  $('aff-shiori-fill').style.width = S.aff.shiori + '%';
  $('aff-shiori-value').textContent = S.aff.shiori + '／100';
  $('aff-ibara-stage').textContent = affStage(S.aff.ibara);
  $('aff-ibara-fill').style.width = S.aff.ibara + '%';
  $('aff-ibara-value').textContent = S.aff.ibara + '／100';
  $('bond-value').textContent = S.bond;
  $('bond-fill').style.width = S.bond + '%';

  renderGoalLine();
  renderInner();
  renderNpcAffection();
  renderDateBox();

  selectedPlace = null;
  $('place-detail').hidden = true;
  renderMap();

  var list = '';
  ACTIONS.forEach(function(a){
    var disabled = (a.cost && S.coin < a.cost) ? ' disabled' : '';
    var costNote = (a.cost && S.coin < a.cost) ? '（コイン不足）' : '';
    var pres = presenceAt(a.id);
    var presBadge = presenceBadgesHtml(pres, false);
    list += '<button class="action-card'+(a.wide?' wide':'')+(a.id==='rooftop'?' rooftop':'')
          + '" data-action="'+a.id+'"'+disabled+'>'
          + '<img class="icon icon-action" src="images/icons/'+a.id+'.webp" alt="'+a.place+'">'
          + '<span class="action-main"><span class="action-place">'+a.place+'</span>'
          + '<span class="action-who">'+a.who+costNote+'</span>'
          + (presBadge ? '<span class="action-presence">'+presBadge+'</span>' : '')
          + '<span class="action-effect">'+effectTextFor(a)+'</span></span></button>';
  });
  $('action-list').innerHTML = list;
  var cards = $('action-list').querySelectorAll('[data-action]');
  cards.forEach(function(card){
    card.addEventListener('click', function(){ chooseAction(card.getAttribute('data-action')); });
  });
}
function renderNpcAffection(){
  var el = $('npc-affection-list');
  if(!el || !S) return;
  normalizeState(S);
  var loc = charLocations(S.day);
  el.innerHTML = NEW_CHARACTERS.map(function(c){
    var v = npcAff(c.id);
    var spot = MAP_SPOTS[loc[c.id]];
    return '<div class="npc-card" style="--npc-color:'+c.color+'">'
      + npcPortraitHtml(c, 'npc-card-portrait')
      + '<div class="npc-card-main">'
      + '<div class="npc-card-name">'+c.name+'<span class="npc-card-role">'+c.grade+'・'+c.role+'</span></div>'
      + '<div class="npc-card-meta">'+affStage(v)+' ／ 今日は'+spot.label+' ／ '+c.profile+'</div>'
      + '<div class="bar bar-aff"><div class="bar-fill npc-fill" style="width:'+v+'%;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.20) 0 6px,transparent 6px 12px),linear-gradient(90deg,'+c.color+','+c.color+')"></div></div>'
      + '<div class="affection-value">'+v+'／100</div>'
      + '</div></div>';
  }).join('');
}
function goHome(){ currentTab = 'home'; renderHome(); showScreen('home'); }

/* ============ 会話ダイアログ ============ */
function LS(expr,text,iExpr){ return {who:'shiori', s:expr, i:iExpr||null, text:text}; }
function LI(expr,text,sExpr){ return {who:'ibara', i:expr, s:sExpr||null, text:text}; }
function LN(text,sExpr,iExpr){ return {who:'narr', s:sExpr||null, i:iExpr||null, text:text}; }
function LP(text,sExpr,iExpr){ return {who:'player', s:sExpr||null, i:iExpr||null, text:text}; }
function LCG(cg,text){ return {who:'narr', cg:cg, text:text}; }
function sysLine(chips,text){ return {who:'sys', chips:chips||[], text:text||''}; }

/* ============ 会話背景（場所ごと。後で生成画像に差し替えやすいようデータ管理） ============ */
function bgSvg(inner){
  return '<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+inner+'</svg>';
}
function bgWindows(x,y,w,h,n){
  var s='';
  for(var i=0;i<n;i++){
    var wx = x + i*(w+14);
    s += '<rect x="'+wx+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="#ffffff" fill-opacity=".75" stroke="#e8c87a" stroke-width="3"/>'
       + '<path d="M'+(wx+w/2)+' '+y+'v'+h+'M'+wx+' '+(y+h/2)+'h'+w+'" stroke="#e8c87a" stroke-width="2"/>';
  }
  return s;
}
function bgBooks(x,y,rows){
  var colors=['#c94a5e','#e8c87a','#8e354b','#d98a97','#b07d24','#e8a2b8','#a83242'];
  var s='';
  for(var r=0;r<rows;r++){
    var by=y+r*92;
    s+='<rect x="'+(x-8)+'" y="'+(by+64)+'" width="116" height="8" fill="#b07d24"/>';
    for(var i=0;i<9;i++){
      s+='<rect x="'+(x+i*12)+'" y="'+(by+((i*7+r*3)%10))+'" width="9" height="'+(64-((i*7+r*3)%10))+'" fill="'+colors[(i+r*2)%colors.length]+'" fill-opacity=".8"/>';
    }
  }
  return s;
}
function bgBunting(y){
  var colors=['#c94a5e','#e8c87a','#8e354b','#f3c3cd','#ffffff'];
  var s='<path d="M-10 '+y+'Q180 '+(y+56)+' 370 '+y+'" fill="none" stroke="#b07d24" stroke-width="3"/>';
  for(var i=0;i<9;i++){
    var x=8+i*42, sag=Math.sin(i/8*Math.PI)*30;
    s+='<polygon points="'+x+','+(y+sag)+' '+(x+30)+','+(y+sag+4)+' '+(x+15)+','+(y+sag+36)+'" fill="'+colors[i%colors.length]+'" fill-opacity=".9"/>';
  }
  return s;
}
function bgRoses(y){
  var s='';
  for(var i=0;i<7;i++){
    var x=18+i*54;
    s+='<circle cx="'+x+'" cy="'+y+'" r="30" fill="#cfe0bd" fill-opacity=".85"/>'
      +'<circle cx="'+(x-12)+'" cy="'+(y-10)+'" r="7" fill="#c94a5e"/><circle cx="'+(x+12)+'" cy="'+(y+4)+'" r="6" fill="#e8a2b8"/>'
      +'<circle cx="'+x+'" cy="'+(y+14)+'" r="5" fill="#a83242"/>';
  }
  return s;
}
var BG_SCENES = {
  academy: bgSvg('<rect width="360" height="640" fill="#fff3ec"/>'
    +'<g fill="#eec3ca"><rect x="70" y="150" width="220" height="330"/><polygon points="55,150 180,70 305,150"/><rect x="158" y="30" width="44" height="70"/><polygon points="150,32 180,2 210,32"/></g>'
    + bgWindows(105,200,34,52,3).replace(/x="(\d+)"/g,function(m,v){return 'x="'+v+'"';})
    + '<circle cx="180" cy="320" r="30" fill="#fff6f1"/><path d="M180 302v18l13 9" fill="none" stroke="#a83242" stroke-width="5" stroke-linecap="round"/>'
    + '<rect x="152" y="400" width="56" height="80" fill="#8e354b" fill-opacity=".8"/>'
    + bgRoses(520)),
  council: '',
  library: '',
  theatre: '',
  courtyard: '',
  broadcast: '',
  rooftop: '',
  baito: '',
  rest: '',
  exam: bgSvg('<rect width="360" height="640" fill="#f5f1e8"/>'
    + '<rect x="36" y="56" width="288" height="168" fill="#5d7268" fill-opacity=".9" stroke="#b07d24" stroke-width="6"/>'
    + '<g stroke="#ffffff" stroke-opacity=".65" stroke-width="4" stroke-linecap="round"><path d="M64 102h150M64 138h210M64 174h120"/></g>'
    + '<g fill="#e9d3b8">'+[0,1,2].map(function(r){return [0,1,2].map(function(c){
        var x=36+c*104,y=300+r*104;
        return '<polygon points="'+x+','+(y+42)+' '+(x+84)+','+(y+42)+' '+(x+96)+','+(y+78)+' '+(x-12)+','+(y+78)+'" fill-opacity=".9"/>';
      }).join('');}).join('')+'</g>'),
  popularity: bgSvg('<rect width="360" height="640" fill="#fdf0ec"/>'
    + bgBunting(30)
    + '<rect x="42" y="130" width="276" height="300" fill="#e9d3b8" stroke="#b07d24" stroke-width="5"/>'
    + '<g fill="#ffffff"><rect x="66" y="158" width="96" height="120"/><rect x="186" y="158" width="96" height="120"/><rect x="126" y="300" width="108" height="104"/></g>'
    + '<g fill="#c94a5e"><circle cx="114" cy="158" r="8"/><circle cx="234" cy="158" r="8"/><circle cx="180" cy="300" r="8"/></g>'
    + '<g stroke="#d98a97" stroke-width="5" stroke-linecap="round"><path d="M82 196h64M82 224h64M82 252h42M202 196h64M202 224h64M202 252h42M144 340h72M144 368h72"/></g>'
    + bgRoses(580)),
  festival: bgSvg('<rect width="360" height="640" fill="#fdf3ec"/>'
    + bgBunting(16) + bgBunting(96)
    + '<g fill="#eec3ca"><rect x="92" y="230" width="176" height="240"/><polygon points="80,230 180,160 280,230"/></g>'
    + '<circle cx="180" cy="320" r="34" fill="#fff6f1"/><path d="M180 300v20l14 10" fill="none" stroke="#a83242" stroke-width="5" stroke-linecap="round"/>'
    + '<g><polygon points="0,470 92,470 78,420 14,420" fill="#c94a5e"/><rect x="8" y="470" width="76" height="110" fill="#ffffff" stroke="#e0a7b2"/>'
    + '<polygon points="268,470 360,470 346,420 282,420" fill="#8e354b"/><rect x="276" y="470" width="76" height="110" fill="#ffffff" stroke="#dda3b4"/></g>'
    + bgRoses(606)),
  classroom: bgSvg('<rect width="360" height="640" fill="#fdeadd"/>'
    + bgWindows(22,60,66,190,4)
    + '<circle cx="292" cy="120" r="40" fill="#f6b26e" fill-opacity=".65"/>'
    + '<g fill="#e9c6bd">'+[0,1].map(function(r){return [0,1,2].map(function(c){
        var x=30+c*112,y=380+r*110;
        return '<polygon points="'+x+','+(y+40)+' '+(x+88)+','+(y+40)+' '+(x+100)+','+(y+76)+' '+(x-12)+','+(y+76)+'" fill-opacity=".9"/>';
      }).join('');}).join('')+'</g>')
};
var dialogBg = 'academy';
function applyDialogBg(name){
  if(!BG_SCENES.hasOwnProperty(name)) name = 'academy';
  dialogBg = name;
  var el = $('dialog-bg');
  el.className = 'dialog-bg bg-' + name;
  el.innerHTML = BG_SCENES[name] || '';
}

var dialogIndex = 0;
var dialogLog = [];
var dlgAuto = false, dlgSkip = false, dlgTimer = null;
var dlgSpeedIdx = 1; /* 0:ゆっくり 1:ふつう 2:はやい */
var DLG_SPEEDS = [{label:'ゆっくり', ms:2600},{label:'ふつう', ms:1700},{label:'はやい', ms:950}];
function dlgStopTimers(){
  if(dlgTimer){ clearTimeout(dlgTimer); dlgTimer = null; }
}
function dlgSetAuto(on){
  dlgAuto = on;
  if(on) dlgSetSkip(false, true);
  var b = $('dlg-auto');
  if(b){ b.classList.toggle('on', on); b.setAttribute('aria-pressed', on?'true':'false'); }
  dlgSchedule();
}
function dlgSetSkip(on, keepAuto){
  dlgSkip = on;
  if(on && !keepAuto) dlgSetAuto(false);
  var b = $('dlg-skip');
  if(b){ b.classList.toggle('on', on); b.setAttribute('aria-pressed', on?'true':'false'); }
  dlgSchedule();
}
function dlgSchedule(){
  dlgStopTimers();
  if(!dialogOpen || (!dlgAuto && !dlgSkip)) return;
  if(!$('dialog-log').hidden) return;
  var line = dialogQueue[dialogIndex];
  if(!line || line.choice) return; /* 選択肢では必ず止まる */
  var delay = dlgSkip ? 70 : Math.max(650, DLG_SPEEDS[dlgSpeedIdx].ms + (line.text ? line.text.length * 18 : 0));
  dlgTimer = setTimeout(function(){
    dlgTimer = null;
    if(!dialogOpen || (!dlgAuto && !dlgSkip)) return;
    var cur = dialogQueue[dialogIndex];
    if(!cur || cur.choice) return;
    nextDialog();
  }, delay);
}
function dlgLogPush(name, text){
  if(!text) return;
  dialogLog.push({name:name||'', text:text});
  if(dialogLog.length > 240) dialogLog.splice(0, dialogLog.length - 240);
}
function dlgRenderLog(){
  var body = $('dialog-log-body');
  if(!dialogLog.length){
    body.innerHTML = '<p class="dialog-log-empty">まだ会話ログがないよ。</p>';
    return;
  }
  body.innerHTML = dialogLog.map(function(e){
    return '<div class="dialog-log-item">'
      + (e.name ? '<span class="dialog-log-name">'+escapeHtml(e.name)+'</span>' : '')
      + '<span class="dialog-log-text">'+escapeHtml(e.text)+'</span></div>';
  }).join('');
  body.scrollTop = body.scrollHeight;
}
function playDialog(lines, onDone, bg){
  dialogQueue = lines.slice();
  dialogIndex = 0;
  dialogOnDone = onDone || null;
  dialogOpen = true;
  if(bg) applyDialogBg(bg);
  $('dialog').hidden = false;
  $('dialog').classList.remove('ui-hidden');
  $('dialog-log').hidden = true;
  updateChrome();
  renderDialogLine();
}
function closeDialog(){
  dialogOpen = false;
  dlgStopTimers();
  /* 連鎖する次の会話（ルート選択など）でもスキップを続ける。
     すぐ次の会話が開かなければスキップを解除する */
  if(dlgSkip) setTimeout(function(){ if(!dialogOpen && dlgSkip) dlgSetSkip(false); }, 600);
  $('dialog').hidden = true;
  $('dialog').classList.remove('ui-hidden');
  $('dialog-log').hidden = true;
  var cb = dialogOnDone;
  dialogOnDone = null;
  if(cb) cb();
  updateChrome();
}
function renderDialogLine(){
  if(dialogIndex >= dialogQueue.length){ closeDialog(); return; }
  var line = dialogQueue[dialogIndex];
  if(line.bg) applyDialogBg(line.bg);
  var imgL = $('dialog-img-left'), imgR = $('dialog-img-right'), cg = $('dialog-cg');
  var npcPortrait = $('dialog-npc-portrait');
  var nameEl = $('dialog-name'), textEl = $('dialog-text');
  var choicesEl = $('dialog-choices'), nextBtn = $('dialog-next'), effEl = $('dialog-effects');
  var dialogIcon = $('dialog-icon');
  choicesEl.innerHTML = '';
  effEl.innerHTML = '';
  if(line.icon){
    dialogIcon.src = 'images/icons/'+line.icon+'.webp';
    dialogIcon.alt = line.iconAlt || '';
    dialogIcon.hidden = false;
  }else{
    dialogIcon.hidden = true;
  }

  if(line.choice){
    nameEl.textContent = '';
    nameEl.className = 'dialog-name';
    nameEl.style.color = '';
    textEl.textContent = line.text || 'どうする？';
    imgL.hidden = !line.s; imgR.hidden = !line.i; cg.hidden = true;
    if(line.npc && npcById(line.npc)){
      npcPortrait.hidden = false;
      npcPortrait.innerHTML = npcPortraitHtml(npcById(line.npc), 'dialog-npc-img');
    }else npcPortrait.hidden = true;
    if(line.s) imgL.src = CHAR_IMAGES.shiori[line.s];
    if(line.i) imgR.src = CHAR_IMAGES.ibara[line.i];
    imgL.className = 'dialog-char dialog-char-left';
    imgR.className = 'dialog-char dialog-char-right';
    nextBtn.hidden = true;
    line.choice.forEach(function(opt, idx){
      var b = document.createElement('button');
      b.className = 'btn btn-ghost dialog-choice';
      if(opt.icon || opt.subHtml){
        b.innerHTML = (opt.icon ? '<img class="icon icon-choice" src="images/icons/'+opt.icon+'.webp" alt="">' : '')
                    + '<span class="choice-main"><span class="choice-label"></span>'
                    + (opt.subHtml ? '<span class="choice-sub">'+opt.subHtml+'</span>' : '')
                    + '</span>';
        b.querySelector('.choice-label').textContent = opt.label;
      }else{
        b.textContent = opt.label;
      }
      b.addEventListener('click', function(){ chooseDialogOption(idx); });
      choicesEl.appendChild(b);
    });
    dlgStopTimers(); /* 選択肢ではオート／スキップを止める */
    return;
  }

  nextBtn.hidden = false;
  nextBtn.textContent = (dialogIndex === dialogQueue.length-1) ? 'とじる ▸' : 'つぎへ ▸';

  if(line.cg){
    cg.src = 'images/'+line.cg+'.webp';
    cg.hidden = false; imgL.hidden = true; imgR.hidden = true; npcPortrait.hidden = true;
  }else{
    cg.hidden = true;
    imgL.hidden = !line.s; imgR.hidden = !line.i;
    if(line.npc && npcById(line.npc)){
      npcPortrait.hidden = false;
      npcPortrait.innerHTML = npcPortraitHtml(npcById(line.npc), 'dialog-npc-img');
    }else npcPortrait.hidden = true;
    if(line.s) imgL.src = CHAR_IMAGES.shiori[line.s];
    if(line.i) imgR.src = CHAR_IMAGES.ibara[line.i];
    imgL.className = 'dialog-char dialog-char-left' + (line.who==='ibara' ? ' dim' : '');
    imgR.className = 'dialog-char dialog-char-right' + (line.who==='shiori' ? ' dim' : '');
  }

  nameEl.style.color = '';
  if(line.who === 'shiori'){ nameEl.textContent = '西園寺詩織'; nameEl.className = 'dialog-name shiori'; }
  else if(line.who === 'ibara'){ nameEl.textContent = '華園棘薔薇'; nameEl.className = 'dialog-name ibara'; }
  else if(npcById(line.who)){
    nameEl.textContent = npcById(line.who).name;
    nameEl.className = 'dialog-name npc';
    nameEl.style.color = npcById(line.who).color;
  }
  else if(line.who === 'player'){ nameEl.textContent = S ? S.name : '転入生'; nameEl.className = 'dialog-name'; }
  else { nameEl.textContent = ''; nameEl.className = 'dialog-name'; }

  textEl.textContent = (line.text||'').replace(/\{name\}/g, S ? S.name : '転入生');
  if(!line._logged){ line._logged = true; dlgLogPush(nameEl.textContent, textEl.textContent); }
  if(line.chips && line.chips.length){
    line.chips.forEach(function(c){
      var s = document.createElement('span');
      s.className = 'effect-chip' + (c.minus ? ' minus' : '');
      s.textContent = c.label;
      effEl.appendChild(s);
    });
  }
  dlgSchedule();
}
function nextDialog(){
  if(!dialogOpen) return;
  var line = dialogQueue[dialogIndex];
  if(line && line.choice) return;
  dialogIndex++;
  renderDialogLine();
}
function chooseDialogOption(idx){
  var line = dialogQueue[dialogIndex];
  if(!line || !line.choice) return;
  var opt = line.choice[idx];
  dlgLogPush(S ? S.name : '転入生', '▸ ' + opt.label);
  if(opt.route){ S.route = opt.route; }
  var chips = applyEffects(opt.effects, !!opt.tired);
  if(opt.onChoose) opt.onChoose();
  saveGame();
  var insert = (typeof opt.lines === 'function' ? opt.lines() : (opt.lines||[])).slice();
  if(chips.length) insert.push(sysLine(chips, ''));
  dialogQueue.splice.apply(dialogQueue, [dialogIndex+1, 0].concat(insert));
  dialogIndex++;
  renderDialogLine();
}

/* ============ 行動ごとの会話パターン ============ */
var ACTION_DIALOGUES = {
  council: [
    function(){ return [
      LN('生徒会室。山積みの書類を前に、詩織は一分の乱れもなくペンを走らせている。','normal'),
      LS('normal','あら、{name}。ちょうどいいところに来たわ。この予算案、目を通してくれる？'),
      LP('すごい量だね……これ全部、今日中に？','normal'),
      LS('smile','当然よ。完璧な学園祭は、完璧な準備から生まれるの。……あなた、数字の見方が正確ね。助かるわ。')
    ];},
    function(){ return [
      LS('angry','棘薔薇の演劇部、また予算の申請書が遅れてる……！ あの自由人は本当に……！'),
      LP('まあまあ。代わりに僕が確認してくるよ','angry'),
      LS('surprise','……あなたが？ ……ふふ、そうね。あなたなら、あの子も素直に聞くかもしれないわ。'),
      LS('normal','ありがとう、{name}。あなたがいると、生徒会室の空気が少しだけ柔らかくなるの。')
    ];},
    function(){ return [
      LN('夕方の生徒会室。詩織の完璧な時間割メモには、今日もびっしり予定が書き込まれている。','normal'),
      LS('normal','ねえ、{name}。私の仕事の進め方、どう思う？ 率直な意見が聞きたいの。'),
      LP('無駄がなくてすごい。でも、たまには休んでもいいと思う','surprise'),
      LS('sad','……休む、か。西園寺の名を背負う以上、弱いところは見せられないの。でも……ありがとう。覚えておくわ。')
    ];},
    function(){ return [
      LS('smile','今日の書類処理、予定より一時間も早く終わったわ。あなたの分析、なかなか鋭いじゃない。'),
      LP('詩織の段取りが完璧だったからだよ','smile'),
      LS('surprise','……っ。そういうところ、棘薔薇に似てきたわね。褒め言葉を真正面から投げてくるなんて。'),
      LS('smile','でも、悪くない気分よ。また明日も頼めるかしら、{name}。')
    ];}
  ],
  library: [
    function(){ return [
      LN('静かな図書室。窓から差す夕日の中で、参考書のページをめくる音だけが響く。')
    ];},
    function(){ return [
      LN('図書室の奥の席。集中していると、時間があっという間に過ぎていく。')
    ];},
    function(){ return [
      LN('難しい問題に唸っていると、隣の席からそっとメモが差し出された。解法のヒントが美しい字で書かれている。')
    ];}
  ],
  libraryShiori: [
    function(){ return [
      LN('図書室で自習していると、向かいの席に詩織が静かに腰を下ろした。','normal'),
      LS('normal','あら、{name}も自習？ いい心がけね。……その問題、解き方に無駄があるわ。貸して。'),
      LS('smile','ほら、こうすれば半分の時間で解ける。努力は正しい方向に使うものよ。……ふふ、飲み込みが早いじゃない。')
    ];},
    function(){ return [
      LS('surprise','……あなた、もうこの範囲まで進んでるの？ 中間試験、油断できない相手が増えたわね。'),
      LP('詩織に勝ちたいからね','surprise'),
      LS('smile','いいわ、その意気。西園寺詩織は、挑んでくる相手を決して侮らない。……楽しみにしてるわ、{name}。')
    ];}
  ],
  theatre: [
    function(){ return [
      LI('kime','Oh Beautiful!!!! 今日もボクの舞台は完璧だ！ {name}、見ていたかい？'),
      LP('うん、すごい迫力だった','normal','kime'),
      LI('normal','ふふ、当然さ。でもね、今日の稽古で一番輝いていたのは、照明を直してくれた後輩くんだよ。努力する人は美しい。')
    ];},
    function(){ return [
      LN('演劇部の稽古場。棘薔薇の台詞回しに、部員たちから歓声が上がる。',null,'kime'),
      LI('surprise','おや、{name}。ボクの演技に魅了されに来たのかい？ いいよ、特等席をあげよう。'),
      LI('normal','……ねえ、さっきの場面、正直にどう思った？ ボクは本当の感想が聞きたいんだ。飾らない言葉でね。')
    ];},
    function(){ return [
      LI('serious','……ここは、もっと静かに。観客の心を掴むのは、叫びじゃなくて沈黙なんだ。'),
      LN('真剣な横顔。いつものナルシストな笑顔とは違う、役者としての棘薔薇がそこにいた。',null,'serious'),
      LI('normal','ふふ、見惚れていたね？ ……ありがとう。ボクの本気を見てくれる人がいるのは、嬉しいものだよ。')
    ];},
    function(){ return [
      LI('sad','ああ……リボンがまた緩んでしまった。ボクはどうして、結ぶのがこんなに下手なんだろう……。'),
      LP('直してあげようか？','normal','sad'),
      LI('surprise','え……？ いいのかい？ ……その、ありがとう。母さんの形見なんだ、このリボン。きれいに結んでもらえると、なんだか落ち着くんだ。')
    ];}
  ],
  courtyard: [
    function(){ return [
      LN('中庭の薔薇園。棘薔薇が優雅にティーカップを傾けている。',null,'normal'),
      LI('normal','やあ、{name}。いい天気だね。ボクの美しさが際立つ午後だ。……お菓子、食べるかい？'),
      LI('kime','甘いものは心の栄養さ。ほら、遠慮しないで。君の笑顔もなかなかBeautifulだよ。')
    ];},
    function(){ return [
      LI('normal','ねえ、{name}。詩織はね、本当はすごい努力家なんだ。あの完璧さは、生まれつきじゃない。'),
      LI('serious','だからボクは、あの子にだけは負けたくない。……あ、今のは内緒だよ？ 詩織に聞かれたら、また喧嘩になる。')
    ];},
    function(){ return [
      LN('中庭のベンチ。鳥の声と、紅茶の香り。棘薔薇が珍しく穏やかに目を細めている。',null,'normal'),
      LI('normal','ふふ、こういう時間も悪くないね。誰にも評価されず、ただ風を感じる。……君といると、不思議と素直になれるよ。')
    ];}
  ],
  baito: [
    function(){ return [
      LN('購買部のバイト。放課後のラッシュをさばき切り、店長に感謝された。')
    ];},
    function(){ return [
      LN('購買部で在庫整理。人気商品の売れ行きを覚えて、接客のコツも掴めてきた。')
    ];},
    function(){ return [
      LI('surprise','おや、{name}が購買部に？ ……ふふ、働く姿もなかなか様になってるじゃないか。お菓子をひとつ買っていくよ。'),
      LN('棘薔薇が買ってくれたおかげで、今日の売上は好調だった。',null,'normal')
    ];}
  ],
  broadcast: [
    function(){ return [
      LN('放送室から、創立祭の宣伝アナウンス。校舎中に声が響き渡る。')
    ];},
    function(){ return [
      LS('surprise','今の放送、{name}だったの？ 聞き取りやすくて、構成も完璧だったわ。生徒会として感謝するわ。','normal'),
      LN('詩織に褒められた。校内での知名度も上がったようだ。','smile')
    ];},
    function(){ return [
      LI('kime','Oh Beautiful!!!! {name}の声、学園中に響いていたよ！ ボクの次に美しい放送だった！'),
      LN('棘薔薇のお墨付きで、創立祭への期待が高まっている。',null,'kime')
    ];}
  ],
  rooftop: [
    function(){ return [
      LN('屋上。夕焼けの中で、詩織と棘薔薇が言い争っている。いつもの光景だ。','angry','kime'),
      LS('angry','棘薔薇！ 演劇部の申請書、今日こそ出してちょうだい！','angry'),
      LI('kime','詩織、怒った顔もBeautifulだね。でも書類は明日でいいじゃないか。','angry'),
      LP('はいはい、2人とも。ジュース買ってきたよ','surprise','surprise'),
      LN('2人は顔を見合わせて、やがて小さく笑った。屋上の風が心地いい。','smile','normal')
    ];},
    function(){ return [
      LS('normal','ねえ、{name}。創立祭のメインステージ、生徒会と演劇部のどちらが務めるべきだと思う？','normal'),
      LI('normal','もちろん演劇部さ。観客を魅了するのはボクたちだよ。','normal'),
      LP('2人で一緒にやればいいのに','surprise','surprise'),
      LN('沈黙。2人は互いを見て、同時に目を逸らした。……悪くない提案だったらしい。','sad','sad')
    ];},
    function(){ return [
      LN('屋上のフェンス越しに、学園の全景が見える。薔薇園が夕日に染まっていた。','normal','normal'),
      LI('normal','この景色、Beautifulだろう？ ボクはこの学園が好きなんだ。……詩織も、たぶんね。','normal'),
      LS('sad','……ええ。守りたいと思うわ、この場所を。だからこそ、完璧でいたいの。','sad'),
      LN('ライバル2人の横顔は、どこか似ていた。','normal','normal')
    ];},
    function(){ return [
      LI('sad','ああ、またリボンが……。','normal'),
      LS('normal','まったく、仕方ないわね。ほら、じっとして。……はい、結び直したわ。','surprise'),
      LI('surprise','……ありがとう、詩織。君の結び目は、いつもきれいだ。','smile'),
      LS('smile','当然よ。……{name}、今の見てた？ 記録には残さないでちょうだいね。','normal')
    ];}
  ],
  rest: [
    function(){ return [
      LN('寮の自室でゆっくり休んだ。明日の自分に期待しよう。')
    ];},
    function(){ return [
      LN('昼寝をして、温かいお茶を飲んで、早めに眠った。体が軽い。')
    ];},
    function(){ return [
      LN('休んでいると、ドアの向こうから棘薔薇の声がした。「{name}、お菓子を置いておくよ。無理はしないでね」',null,'normal')
    ];}
  ]
};

/* ============ 好感度イベント（ギャルゲー要素） ============
   データ駆動：新キャラを足すときは AFFECTION_EVENTS に
   キャラIDをキーにして同じ形のイベント配列を追加するだけでよい。
   好感度は S.aff[キャラID]、効果キーは affS / affI（新キャラは EFFECT_LABELS と
   applyEffects にキーを足す）。段階の閾値は affStage() と同じ 20 / 45 / 75。 */
var AFFECTION_STAGES = [
  {id:'acquaintance', label:'顔なじみ', threshold:20},
  {id:'friend',       label:'友人',     threshold:45},
  {id:'best',         label:'親友',     threshold:75}
];
function choiceLine(text, sExpr, iExpr, options){
  return {who:'narr', s:sExpr||null, i:iExpr||null, text:text, choice:options};
}
var AFFECTION_EVENTS = {
  shiori: [
    {id:'shiori_acquaintance', stage:'acquaintance', title:'紅茶の温度', bg:'council',
     build:function(){ return [
      (function(){ var l = LN('放課後の生徒会室。詩織が紅茶を淹れてくれた。湯気の向こうで、彼女が少しだけ得意げに微笑む。','normal');
        l.icon='affection'; l.iconAlt='好感度イベント'; return l; })(),
      LS('smile','{name}、あなたの紅茶は少し熱めが好みだったわね。砂糖は一つ。……どう？ 私の観察眼、侮れないでしょう。'),
      LP('覚えててくれたんだ','surprise'),
      LS('normal','当然よ。生徒会長として、周りの好みを把握するのは基本。……でも、あなたの好みだけは、メモしなくても覚えてしまったの。不思議ね。'),
      choiceLine('詩織が少し照れたように目を逸らした。どう返す？','sad',null,[
        {label:'「覚えてもらえて、嬉しいよ」', effects:{affS:3}, lines:[
          LS('surprise','……っ。そういう率直なところ、反則よ。……でも、悪くないわ。ありがとう、{name}。'),
          LN('詩織の頬がほんのり染まった。紅茶の温度より、少しだけ温かい放課後だった。','smile')]},
        {label:'「詩織の淹れる紅茶は完璧だね」', effects:{affS:2, thinking:2}, lines:[
          LS('smile','ふふ、当然よ。茶葉の量も蒸らし時間も完璧。……でも、褒められるのはやっぱり嬉しいものね。')]},
        {label:'「熱くても平気だけどね」', effects:{affS:1}, lines:[
          LS('angry','もう、そういうことじゃないの。……まあ、あなたらしいわね。次はもっと熱くしてあげる。'),
          LN('怒った顔のまま、詩織は自分のカップにも砂糖を一つ入れた。','normal')]}
      ]),
      LS('smile','ねえ、{name}。これからも生徒会室に来てちょうだい。あなたの席、空けておくから。')
    ];}},
    {id:'shiori_friend', stage:'friend', title:'完璧じゃない放課後', bg:'library',
     build:function(){ return [
      (function(){ var l = LN('図書室の閉館間際。詩織の完璧な時間割メモに、今日も予定がびっしり書き込まれている。けれど、その端に小さな落書きがあった。','normal');
        l.icon='affection'; l.iconAlt='好感度イベント'; return l; })(),
      LP('これ、薔薇の絵？ 詩織が描いたの？','surprise'),
      LS('surprise','……見たのね。誰にも見せたことがないのに。会議の合間に、つい。西園寺の人間が落書きなんて、笑うでしょう？'),
      LS('sad','完璧でいなければ、誰も私を見てくれない気がして。努力をやめたら、私には何も残らない。……そんな弱音、初めて口にしたわ。'),
      choiceLine('詩織がメモを閉じようとしている。どう声をかける？','sad',null,[
        {label:'「努力してる詩織を、僕は見てるよ」', effects:{affS:3, bond:2}, lines:[
          LS('surprise','……{name}。そういう言葉、ずるいわ。……ありがとう。あなたの前では、少しだけ完璧じゃなくてもいいのかもしれない。'),
          LN('詩織はメモの薔薇の絵に、小さく「{name}」と書き添えた。','smile')]},
        {label:'「落書き、上手だね」', effects:{affS:2, art:2}, lines:[
          LS('smile','ふふ、そう？ 実は絵も得意なの。……あなたに褒められると、なんだか誇らしいわ。')]},
        {label:'「たまにはサボろうよ」', effects:{affS:1, fatigue:-10}, lines:[
          LS('angry','サボるなんて……。でも、あなたと一緒なら、五分だけ。五分だけよ？'),
          LN('結局、二人で閉館まで図書室の窓から夕日を眺めた。','smile')]}
      ]),
      LS('smile','ねえ、{name}。私の弱いところ、あなたにだけは見せてもいいと思えたの。これって、友達ってことかしら。')
    ];}},
    {id:'shiori_best', stage:'best', title:'深紅のリボン', bg:'courtyard',
     build:function(){ return [
      (function(){ var l = LN('中庭の薔薇園。風に吹かれて、詩織の胸の深紅のリボンがほどけかけていた。','surprise');
        l.icon='affection'; l.iconAlt='好感度イベント'; return l; })(),
      LS('surprise','あら、リボンが……。直さなきゃ。……{name}、見ないで。身だしなみが乱れたところなんて、恥ずかしいわ。'),
      LP('詩織でも、そういうことあるんだね','surprise'),
      LS('sad','……あなたの前だと、つい気が緩むの。完璧な西園寺詩織でいなくても、あなたは離れていかない。そう思えるから。'),
      choiceLine('詩織がリボンに手をかけたまま、こちらを見ている。どうする？','sad',null,[
        {label:'「任せて、結び直すよ」', effects:{affS:3, bond:3}, lines:[
          LN('そっとリボンを結び直す。指先が触れるたび、詩織の耳が赤くなっていく。','surprise'),
          LS('smile','……ありがとう。あなたに結んでもらったリボン、なんだか特別ね。今日一日、解けないでほしいわ。')]},
        {label:'「緩んだ詩織も可愛いよ」', effects:{affS:2, popularity:2}, lines:[
          LS('surprise','か、可愛い……！？ {name}、あなた棘薔薇に毒されてるわよ。……でも、ありがとう。少しだけ、嬉しい。')]},
        {label:'「棘薔薇に頼めば？」', effects:{affS:1, bond:3}, lines:[
          LS('angry','あの自由人に頼むくらいなら、自分で直すわ！ ……でも、あなたが結んでくれるなら、話は別よ？'),
          LN('結局、詩織は素直に背中を向けてくれた。','smile')]}
      ]),
      LS('smile','ねえ、{name}。創立祭が終わっても、私の隣にいてくれる？ ……約束よ。')
    ];}}
  ],
  ibara: [
    {id:'ibara_acquaintance', stage:'acquaintance', title:'褒め言葉の効き目', bg:'theatre',
     build:function(){ return [
      (function(){ var l = LN('演劇部の稽古終わり。棘薔薇が汗を拭いながら、こちらをちらちら見ている。',null,'normal');
        l.icon='affection'; l.iconAlt='好感度イベント'; return l; })(),
      LI('normal','ねえ、{name}。今日のボクの演技、どうだった？ ……正直に、ね。いつもの「すごい」じゃなくて、具体的に。'),
      LP('最後の沈黙の間が、息を呑むほどだった','surprise','surprise'),
      LI('surprise','……！ わかってくれたんだ。あの間はね、何十回も稽古してやっと掴んだんだよ。'),
      choiceLine('棘薔薇が嬉しそうに身を乗り出してきた。どう返す？',null,'kime',[
        {label:'「努力してる棘薔薇、格好いいよ」', effects:{affI:3}, lines:[
          LI('kime','Oh Beautiful!!!! {name}、君は最高だ！ ボクの努力を見てくれる人がいる。それだけで、もっと輝ける気がするよ！'),
          LN('棘薔薇の笑顔は、舞台の照明より眩しかった。',null,'kime')]},
        {label:'「次も特等席で見せてね」', effects:{affI:2, art:2}, lines:[
          LI('normal','もちろんさ。君の席は最前列の真ん中に決まっているよ、{name}。')]},
        {label:'「まあまあだったかな」', effects:{affI:1}, lines:[
          LI('sad','まあまあ……？ ふふ、手厳しいね。でも、そういう正直なところ、嫌いじゃないよ。次は文句なしにしてみせる。')]}
      ]),
      LI('normal','ねえ、{name}。また稽古を見に来てね。君の感想が、ボクの栄養なんだ。')
    ];}},
    {id:'ibara_friend', stage:'friend', title:'黒リボンの結び目', bg:'courtyard',
     build:function(){ return [
      (function(){ var l = LN('中庭のベンチ。棘薔薇の後頭部の黒リボンが、また緩んでいた。彼は気づいていないふりをしている。',null,'sad');
        l.icon='affection'; l.iconAlt='好感度イベント'; return l; })(),
      LI('sad','……{name}、お願いがあるんだ。リボン、結び直してくれないかな。ボクはどうしても下手でね。'),
      LI('serious','このリボンは、母さんの形見なんだ。母さんは女の子が欲しくて、ボクを女の子みたいに育てた。髪を伸ばして、リボンを結んで。……でもね、ボクはこの姿が好きなんだ。母さんとの約束みたいで。'),
      choiceLine('棘薔薇が静かに背中を向けて座った。どう声をかける？',null,'sad',[
        {label:'「きれいに結ぶね。大切なものだもんね」', effects:{affI:3, bond:2}, lines:[
          LN('丁寧にリボンを結び直す。棘薔薇は目を閉じて、安心したように息をついた。',null,'normal'),
          LI('normal','……ありがとう、{name}。君に結んでもらうと、母さんに結んでもらった頃を思い出すよ。なんだか、落ち着くんだ。')]},
        {label:'「棘薔薇らしい、素敵なリボンだね」', effects:{affI:2, art:2}, lines:[
          LI('surprise','……ふふ、ありがとう。そう言ってくれる人は、君が初めてかもしれない。')]},
        {label:'「結ぶ練習、付き合うよ」', effects:{affI:1, thinking:2}, lines:[
          LI('normal','練習かあ。……うん、君と一緒なら頑張れる気がする。でも、たまには結んでね？')]}
      ]),
      LI('normal','ねえ、{name}。ボクの弱いところを見せられるのは、君と詩織くらいだよ。これって、友達ってことだよね。')
    ];}},
    {id:'ibara_best', stage:'best', title:'甘いものと本音', bg:'courtyard',
     build:function(){ return [
      (function(){ var l = LN('放課後の中庭。棘薔薇が購買部のお菓子を二つ持って待っていた。ひとつを、こちらに差し出す。',null,'normal');
        l.icon='affection'; l.iconAlt='好感度イベント'; return l; })(),
      LI('normal','はい、{name}の分。ボクの一番好きなお菓子だよ。……ねえ、聞いてくれるかい。'),
      LI('serious','ボクはね、見た目ばかり褒められてきたんだ。「美しいね」って。でも、本当のボクを見てくれる人は少なかった。……君は違う。努力も、弱さも、全部見てくれた。'),
      choiceLine('棘薔薇が真っ直ぐにこちらを見ている。どう返す？',null,'serious',[
        {label:'「これからも、ずっと見てるよ」', effects:{affI:3, bond:3}, lines:[
          LI('surprise','……{name}。Oh Beautiful!!!! じゃなくて……ありがとう。本当に、ありがとう。'),
          LN('棘薔薇は照れたようにお菓子を頬張った。その横顔は、舞台の上よりずっと素直だった。',null,'normal')]},
        {label:'「お菓子、半分こしよう」', effects:{affI:2, fatigue:-10}, lines:[
          LI('kime','半分こ！ いいね、{name}。甘いものは分け合うと、もっと甘くなるんだ。')]},
        {label:'「詩織も見てるよ、棘薔薇のこと」', effects:{affI:1, bond:3}, lines:[
          LI('normal','……ふふ、そうだね。詩織はボクのライバルで、理解者だ。でも、君はまた別なんだよ、{name}。')]}
      ]),
      LI('kime','ねえ、{name}。創立祭の舞台、特等席で見ていてね。ボクの最高の演技を、君に届けるから。')
    ];}}
  ]
};
buildNpcAffectionEvents();
function allAffectionEvents(){
  var list = [];
  Object.keys(AFFECTION_EVENTS).forEach(function(charId){
    AFFECTION_EVENTS[charId].forEach(function(ev){
      list.push({id:ev.id, char:charId, stage:ev.stage, title:ev.title, bg:ev.bg, build:ev.build, joint:!!ev.joint});
    });
  });
  return list;
}
function affectionEventById(id){
  var found = null;
  allAffectionEvents().forEach(function(ev){ if(ev.id === id) found = ev; });
  return found;
}
function stageDef(stageId){
  var found = null;
  AFFECTION_STAGES.forEach(function(s){ if(s.id === stageId) found = s; });
  return found;
}
/* 段階に到達した未発生イベントをキューに積む */
function queueAffectionEvents(){
  if(!S) return;
  normalizeState(S);
  allAffectionEvents().forEach(function(ev){
    var threshold = stageDef(ev.stage).threshold;
    if(((ev.char==='shiori'||ev.char==='ibara') ? (S.aff[ev.char]||0) : npcAff(ev.char)) >= threshold && !S.affEventsSeen[ev.id]
       && S.affEventQueue.indexOf(ev.id) < 0){
      S.affEventQueue.push(ev.id);
    }
  });
  saveGame();
}
/* キュー内の好感度イベントを順に再生する（budget 件まで。残りは次回へ） */
function runAffectionEvents(done, budget){
  done = done || function(){};
  if(!S){ done(); return; }
  queueAffectionEvents();
  if(!S.affEventQueue.length || budget === 0){ done(); return; }
  var id = S.affEventQueue.shift();
  var ev = affectionEventById(id);
  if(!ev){ runAffectionEvents(done, budget); return; }
  S.affEventsSeen[ev.id] = true;
  M.affEventsSeen[ev.id] = true;
  markMet(ev.char, 18);
  saveGame(); saveMeta();
  sfx('event');
  var evLines = ev.build();
  addMemory('affection', ev.title,
    (ev.char==='shiori'?'西園寺詩織':ev.char==='ibara'?'華園棘薔薇':(npcById(ev.char)?npcById(ev.char).name:ev.char))
      +'との'+(ev.joint?'合同イベント':'好感度イベント')+'「'+ev.title+'」',
    linesToText(evLines));
  playDialog(evLines, function(){
    runAffectionEvents(done, (budget == null ? null : budget - 1));
  }, ev.bg);
}

/* ============ 日常会話の選択肢 ============ */
var DAILY_CHOICES = {
  council: [
    function(){ return choiceLine('書類の山を前に、詩織がこちらを見た。どう声をかける？','normal',null,[
      {label:'「この予算案、僕も確認するよ」', effects:{affS:3, thinking:2}, lines:[
        LS('smile','助かるわ、{name}。あなたの目が入ると、計画が一段と緻密になるの。')]},
      {label:'「詩織、少し休憩しない？」', effects:{affS:2, fatigue:-5}, lines:[
        LS('surprise','休憩……。そうね、五分だけ。あなたと紅茶を飲む時間なら、悪くないわ。')]},
      {label:'「棘薔薇の申請書、僕が取りに行く」', effects:{affS:1, bond:2}, lines:[
        LS('normal','本当に？ あの自由人の相手は骨が折れるわよ。……ありがとう、{name}。')]}
    ]);},
    function(){ return choiceLine('詩織がペンを止めて、少しだけ肩を回した。どうする？','sad',null,[
      {label:'「肩、凝ってない？ 無理しないで」', effects:{affS:3}, lines:[
        LS('surprise','……心配してくれるのね。ありがとう、{name}。あなたの前では、少しだけ肩の力を抜けるわ。')]},
      {label:'「この資料、分類しておいたよ」', effects:{affS:2, knowledge:2}, lines:[
        LS('smile','まあ、完璧な分類ね。さすが{name}、私の右腕にふさわしいわ。')]},
      {label:'「今日の詩織も完璧だね」', effects:{affS:1}, lines:[
        LS('smile','当然よ。……でも、あなたに言われると少し照れるわね。')]}
    ]);}
  ],
  libraryShiori: [
    function(){ return choiceLine('向かいの席の詩織が、こちらのノートを覗き込んだ。どうする？','normal',null,[
      {label:'「この解法、教えてくれる？」', effects:{affS:3, knowledge:3}, lines:[
        LS('smile','いいわよ。ほら、ここがポイント。……ふふ、飲み込みが早いじゃない、{name}。')]},
      {label:'「詩織に勝つために勉強してるんだ」', effects:{affS:2, thinking:2}, lines:[
        LS('smile','いい意気ね。西園寺詩織は挑んでくる相手を侮らないわ。楽しみにしてる。')]},
      {label:'「静かで落ち着くね」', effects:{affS:1, fatigue:-5}, lines:[
        LS('normal','ええ。あなたと並んで勉強する時間、嫌いじゃないわ。')]}
    ]);}
  ],
  librarySolo: [
    function(){ return choiceLine('難しい問題で手が止まった。どうする？',null,null,[
      {label:'参考書の別の章から攻める', effects:{knowledge:3}, lines:[
        LN('視点を変えたら、するすると解けた。知識が身についた気がする。')]},
      {label:'メモに図を描いて整理する', effects:{thinking:3}, lines:[
        LN('図に描くと、問題の構造が見えてきた。思考が冴えている。')]},
      {label:'少し目を閉じて休む', effects:{fatigue:-8}, lines:[
        LN('短い休息で、頭がすっきりした。無理は禁物だ。')]}
    ]);}
  ],
  theatre: [
    function(){ return choiceLine('稽古の合間、棘薔薇が汗を拭いながら近づいてきた。どう声をかける？',null,'normal',[
      {label:'「さっきの台詞、心に響いたよ」', effects:{affI:3, art:2}, lines:[
        LI('kime','Oh Beautiful!!!! {name}、君の感想はボクの栄養だよ！ もっと輝いてみせる！')]},
      {label:'「水、持ってきたよ」', effects:{affI:2, fatigue:-5}, lines:[
        LI('surprise','ありがとう。君の気遣い、いつも温かいね。')]},
      {label:'「詩織にも見せたい演技だね」', effects:{affI:1, bond:2}, lines:[
        LI('normal','ふふ、詩織が見たら何て言うかな。……きっと悔しがるよ。それも楽しみだ。')]}
    ]);},
    function(){ return choiceLine('棘薔薇のリボンが少し緩んでいる。どうする？',null,'sad',[
      {label:'「結び直してあげる」', effects:{affI:3}, lines:[
        LI('surprise','え、いいのかい？ ……ありがとう、{name}。君に結んでもらうと落ち着くんだ。')]},
      {label:'「リボン、緩んでるよ」', effects:{affI:2}, lines:[
        LI('sad','ああ、また……。教えてくれてありがとう。自分で直すのは下手でね。')]},
      {label:'「緩んだ姿も様になってる」', effects:{affI:1, popularity:2}, lines:[
        LI('kime','ふふ、そうかい？ ボクは何をしてもBeautifulだからね。……でも、直した方がいいかな。')]}
    ]);}
  ],
  courtyard: [
    function(){ return choiceLine('紅茶の香りの中、棘薔薇がお菓子を差し出してきた。どう返す？',null,'normal',[
      {label:'「ありがとう。一緒に食べよう」', effects:{affI:3, fatigue:-5}, lines:[
        LI('kime','Oh Beautiful!!!! 甘いものは分け合うと、もっと甘くなるんだよ、{name}。')]},
      {label:'「棘薔薇の淹れる紅茶、好きだよ」', effects:{affI:2}, lines:[
        LI('surprise','……ふふ、嬉しいな。君のためなら、何杯でも淹れるよ。')]},
      {label:'「詩織も誘えばよかったね」', effects:{affI:1, bond:2}, lines:[
        LI('normal','詩織は忙しいからね。……でも、たまには3人でお茶も悪くないかも。')]}
    ]);},
    function(){ return choiceLine('薔薇園の風が心地いい。棘薔薇が空を見上げている。何を話す？',null,'normal',[
      {label:'「創立祭の舞台、楽しみにしてる」', effects:{affI:3, art:2}, lines:[
        LI('kime','任せて、{name}。君のために最高の舞台を作るよ。Oh Beautiful!!!!')]},
      {label:'「たまには何もしない時間もいいね」', effects:{affI:2, fatigue:-8}, lines:[
        LI('normal','うん。君といると、不思議と素直になれるんだ。')]},
      {label:'「詩織のこと、どう思ってる？」', effects:{affI:1, bond:2}, lines:[
        LI('serious','詩織はね、ボクのライバルで理解者だよ。……内緒だよ、{name}。')]}
    ]);}
  ],
  baito: [
    function(){ return choiceLine('購買部の棚の前で、お客さんが迷っている。どう対応する？',null,null,[
      {label:'人気商品をおすすめする', effects:{popularity:3, coin:30}, lines:[
        LN('おすすめが当たって、売上が伸びた。店長も喜んでいる。')]},
      {label:'創立祭の宣伝も添える', effects:{popularity:4}, lines:[
        LN('購買部の宣伝が学園中に広まった。創立祭への期待が高まっている。')]},
      {label:'丁寧に在庫を確認する', effects:{thinking:2, coin:20}, lines:[
        LN('正確な対応に、お客さんが笑顔で帰っていった。')]}
    ]);}
  ],
  broadcast: [
    function(){ return choiceLine('放送の原稿を前に、どう読み上げる？',null,null,[
      {label:'明るく元気な声で', effects:{popularity:4}, lines:[
        LN('校舎中に明るい声が響き、生徒たちの笑顔が増えた。')]},
      {label:'落ち着いた丁寧な声で', effects:{popularity:2, thinking:2}, lines:[
        LN('聞き取りやすい放送に、先生方からも好評だった。')]},
      {label:'詩織と棘薔薇の見どころを推す', effects:{popularity:3, bond:2}, lines:[
        LN('生徒会と演劇部、両方の見どころを伝えた。2人の評判も上がったようだ。')]}
    ]);}
  ],
  rooftop: [
    function(){ return choiceLine('夕焼けの屋上。2人がこちらを見ている。何を言う？','normal','normal',[
      {label:'「創立祭、3人で成功させよう」', effects:{bond:4, affS:2, affI:2}, lines:[
        LS('smile','ええ、約束よ、{name}。','normal'),
        LI('kime','Oh Beautiful!!!! 最高の創立祭にしようね！','smile')]},
      {label:'「2人の喧嘩、実は仲良しの証だよね」', effects:{bond:3, affS:1, affI:1}, lines:[
        LS('angry','な、仲良しなんかじゃ……！','surprise'),
        LI('surprise','ふふ、{name}には敵わないね。','angry')]},
      {label:'「ジュース、おかわり買ってくる」', effects:{affS:1, affI:1, fatigue:-5}, lines:[
        LS('normal','ありがとう。……あなたがいると、屋上の時間が穏やかになるわ。','normal'),
        LI('normal','ボクは甘いのがいいな、{name}。','smile')]}
    ]);},
    function(){ return choiceLine('屋上のフェンス越しに学園が見える。どう声をかける？','normal','normal',[
      {label:'「この景色、守りたいね」', effects:{bond:4, affS:2}, lines:[
        LS('smile','ええ。そのために、私は完璧でいたいの。……あなたも一緒にね、{name}。','normal')]},
      {label:'「棘薔薇の舞台、ここから見たいな」', effects:{bond:3, affI:2}, lines:[
        LI('kime','ふふ、特等席は最前列だよ、{name}。でも屋上から見る夕日もBeautifulだね。','smile')]},
      {label:'「たまには3人で昼寝しよう」', effects:{fatigue:-10, bond:2}, lines:[
        LS('surprise','昼寝……？ まあ、たまにはいいかもしれないわね。','normal'),
        LI('normal','賛成！ 風が気持ちいいよ。','smile')]}
    ]);}
  ],
  rest: [
    function(){ return choiceLine('寮の自室。休み方を選ぼう。',null,null,[
      {label:'ぐっすり眠る', effects:{fatigue:-15}, lines:[
        LN('深い眠りで、体が芯から回復した。')]},
      {label:'温かいお茶でほっとする', effects:{fatigue:-8, thinking:2}, lines:[
        LN('お茶の香りに包まれて、頭の中が整理されていく。')]},
      {label:'明日の計画を立てる', effects:{thinking:3, fatigue:-3}, lines:[
        LN('明日の予定をメモした。詩織の時間割メモには及ばないけれど。')]}
    ]);}
  ]
};
/* 日常選択肢を出すかどうかと、どのプールを使うか */
function dailyChoiceFor(actionId, pres, shioriEncounter){
  var inherent = {council:'shiori', theatre:'ibara', courtyard:'ibara', rooftop:'both'};
  if(actionId === 'library'){
    if(shioriEncounter) return pick(DAILY_CHOICES.libraryShiori)();
    if(Math.random() < 0.35) return pick(DAILY_CHOICES.librarySolo)();
    return null;
  }
  if(inherent[actionId] || pres.shiori || pres.ibara){
    return pick(DAILY_CHOICES[actionId])();
  }
  if(Math.random() < 0.45) return pick(DAILY_CHOICES[actionId])();
  return null;
}
/* プレゼントへの一言選択肢 */
function giftChoiceLine(item, target){
  var npc = npcById(target);
  if(npc){
    var e1 = {}; e1['aff_' + npc.id] = 2;
    var e2 = {}; e2['aff_' + npc.id] = 1;
    return npcChoiceLine(npc, npc.short+'が嬉しそうにこちらを見ている。どう声をかける？', [
      {label:'「'+npc.short+'に似合うと思って選んだよ」', effects:e1,
       lines:[LC(npc.id, '……{name}。その言葉まで含めて、最高の贈り物だね。')]},
      {label:'「喜んでもらえてよかった」', effects:e2,
       lines:[LC(npc.id, 'うん、とっても嬉しいよ。ありがとう、{name}。')]}
    ]);
  }
  if(item.id === 'sweets') return choiceLine('棘薔薇がお菓子を抱えて嬉しそうだ。どう声をかける？',null,'kime',[
    {label:'「一緒に食べよう」', effects:{affI:2, fatigue:-5}, lines:[
      LI('kime','Oh Beautiful!!!! 甘いものは分け合うと、もっと甘くなるんだよ、{name}。')]},
    {label:'「甘いもの、好きだもんね」', effects:{affI:2}, lines:[
      LI('normal','ふふ、よくわかってるね。君の気遣いが一番の甘さだよ。')]},
    {label:'「余ってたから」', effects:{affI:1}, lines:[
      LI('surprise','余ってた、ね。……ふふ、素直じゃないな、{name}。でも嬉しいよ。')]}
  ]);
  if(item.id === 'tea') return choiceLine('詩織が紅茶の缶を大切そうに受け取った。どう声をかける？','smile',null,[
    {label:'「今度、一緒に飲もう」', effects:{affS:2}, lines:[
      LS('smile','ええ、約束よ。私が淹れてあげる。あなたの好みの温度でね。')]},
    {label:'「詩織に似合う香りだと思って」', effects:{affS:2, popularity:1}, lines:[
      LS('surprise','……っ。そういう言葉、棘薔薇に似てきたわね。でも、ありがとう。')]},
    {label:'「セールだったから」', effects:{affS:1}, lines:[
      LS('normal','あら、そう。……でも、選んでくれたことが嬉しいのよ、{name}。')]}
  ]);
  if(item.id === 'rose' && target === 'shiori') return choiceLine('薔薇の花束を抱えた詩織が、少し照れている。どう声をかける？','smile',null,[
    {label:'「詩織に一番似合う花だと思って」', effects:{affS:2, bond:1}, lines:[
      LS('smile','……参ったわ。西園寺詩織を照れさせるなんて、あなたくらいよ。')]},
    {label:'「創立祭の成功を願って」', effects:{affS:2, thinking:1}, lines:[
      LS('normal','ありがとう。あなたの応援があれば、完璧な創立祭になるわ。')]},
    {label:'「棘薔薇にも内緒だよ」', effects:{affS:1, bond:2}, lines:[
      LS('smile','ふふ、秘密ね。……たまには、そういうのも悪くないわ。')]}
  ]);
  if(item.id === 'rose') return choiceLine('薔薇の花束を抱えた棘薔薇が輝いている。どう声をかける？',null,'kime',[
    {label:'「棘薔薇に一番似合う花だと思って」', effects:{affI:2, bond:1}, lines:[
      LI('kime','Oh Beautiful!!!! 花もボクも美しい。でも一番は、贈ってくれた君の心だよ。')]},
    {label:'「舞台の成功を願って」', effects:{affI:2, art:1}, lines:[
      LI('normal','ありがとう、{name}。君の応援が、ボクの力になるんだ。')]},
    {label:'「詩織にも内緒だよ」', effects:{affI:1, bond:2}, lines:[
      LI('surprise','ふふ、秘密だね。詩織が知ったら、また喧嘩になっちゃう。')]}
  ]);
  var newGiftChoices = {
    giftbox:{shiori:['中身は開けてのお楽しみだよ','詩織を思い浮かべて選んだんだ'],
             ibara:['中身は開けてのお楽しみだよ','棘薔薇の喜ぶ顔が見たくて']},
    letter:{shiori:['最初の一枚は僕への手紙に使ってね','字の綺麗な詩織に似合うと思って'],
            ibara:['今度、手紙を書いて送るよ','棘薔薇の字、見てみたいな']},
    perfume:{shiori:['創立祭の日につけてきてね','詩織の香りだと思って選んだよ'],
             ibara:['舞台で香らせてね','棘薔薇に似合う香りだよ']},
    plush:{shiori:['たまには甘えてもいいんだよ','詩織の部屋に似合うと思って'],
           ibara:['リボンとお揃いだね','抱き枕にしてもいいよ']},
    pen:{shiori:['書類仕事のお供にしてね','詩織の字がもっと綺麗になるよ'],
         ibara:['台本の書き込みに使ってね','棘薔薇のサインに似合うよ']}
  };
  if(newGiftChoices[item.id]){
    var labels = newGiftChoices[item.id][target] || newGiftChoices[item.id].shiori;
    var affKey = target === 'shiori' ? 'affS' : 'affI';
    var react = target === 'shiori'
      ? LS('smile','ふふ、{name}。そういう言葉を添えてくれると、贈り物がもっと特別になるわ。')
      : LI('kime','Oh Beautiful!!!! {name}、君の言葉まで含めて最高のプレゼントだよ！');
    var e1 = {}; e1[affKey] = 2;
    var e2 = {}; e2[affKey] = 1;
    return choiceLine('どう声をかける？',
      target === 'shiori' ? 'smile' : null, target === 'ibara' ? 'kime' : null, [
      {label:'「'+labels[0]+'」', effects:e1, lines:[react]},
      {label:'「'+labels[1]+'」', effects:e2, lines:[react]}
    ]);
  }
  return null;
}

/* ============ 授業と小テスト ============
   1日の流れ：授業（朝）→ 放課後（マップで行き先選択）。
   授業で日付は進まない。固定行事の日と疲労100の強制休養日は授業なし。
   小テストは QUIZ_DAYS の朝に授業の代わりに行う。 */
var QUIZ_DAYS = [10, 24, 38];
function isQuizDay(day){ return QUIZ_DAYS.indexOf(day) >= 0; }

var SUBJECTS = [
  {id:'japanese', name:'国語', icon:'knowledge', serious:{knowledge:2},
   topics:['古文の読解','漢詩の世界','小説の読み解き'],
   seriousLabel:'朗読に耳を澄まし、言葉の響きを味わう',
   seriousLine:'先生の解説がすっと頭に入ってきた。詩織が隣で小さく頷いている。',
   noteLabel:'重要語句と文法をノートにまとめる',
   noteLine:'色ペンで要点を整理した。テスト前に見返せば、きっと役に立つ。',
   sleepLabel:'教科書の陰でうたた寝する',
   sleepLine:'古文の朗読が子守唄みたいで……はっ、寝てた。ノートは真っ白だ。'},
  {id:'math', name:'数学', icon:'thinking', serious:{thinking:2},
   topics:['二次方程式','図形の証明','確率の考え方'],
   seriousLabel:'黒板の問題に真っ向から挑む',
   seriousLine:'解法が閃いた瞬間、頭の中がぱっと晴れた。数学って、やっぱり面白い。',
   noteLabel:'公式と解法のパターンをノートに写す',
   noteLine:'解き方の型を整理した。似た問題が出ても、もう怖くない。',
   sleepLabel:'計算ドリルの途中で舟を漕ぐ',
   sleepLine:'数字が羊に見えてきた……。気づけばチャイムが鳴っていた。'},
  {id:'english', name:'英語', icon:'knowledge', serious:{knowledge:2},
   topics:['長文読解','英作文の基礎','リスニング演習'],
   seriousLabel:'音読に声を合わせて発音を磨く',
   seriousLine:'英文が少しずつ「言葉」として聞こえてきた。詩織の発音はやっぱり完璧だ。',
   noteLabel:'知らない単語を単語帳に書き留める',
   noteLine:'単語帳がまた少し厚くなった。積み重ねは裏切らない。',
   sleepLabel:'英単語を数えながら眠りに落ちる',
   sleepLine:'one, two, three……羊より効く。先生の声で目が覚めた。'},
  {id:'science', name:'理科', icon:'thinking', serious:{knowledge:2, thinking:1},
   topics:['化学反応の仕組み','天体の動き','植物の光合成'],
   seriousLabel:'実験の結果から法則を見抜こうとする',
   seriousLine:'「なぜ？」を追いかけるうちに、世界の仕組みが少し見えた気がした。',
   noteLabel:'実験の手順と結果を図で記録する',
   noteLine:'図入りのノートは後で見返しやすい。テスト対策もばっちりだ。',
   sleepLabel:'実験器具の音を聞きながらまどろむ',
   sleepLine:'ビーカーの泡の音が心地よくて……実験結果は聞き逃した。'},
  {id:'social', name:'社会', icon:'knowledge', serious:{knowledge:2},
   topics:['近代史の転換点','世界の地理','憲法と政治の仕組み'],
   seriousLabel:'歴史の流れを年表と結びつけて聞く',
   seriousLine:'出来事同士が線でつながった。歴史は暗記じゃなく、物語なんだ。',
   noteLabel:'年表と地図をノートに写して整理する',
   noteLine:'地図に色を塗りながら整理した。頭の中にも地図ができた。',
   sleepLabel:'年号を唱えながらうたた寝する',
   sleepLine:'1192、いい国……気づけば授業が終わっていた。'},
  {id:'art', name:'芸術', icon:'art', serious:{art:2},
   topics:['デッサンの基礎','色彩の組み合わせ','音楽の鑑賞'],
   seriousLabel:'感性を全開にして作品と向き合う',
   seriousLine:'棘薔薇が「今日の君、いい目をしているね」と笑った。感性が磨かれた気がする。',
   noteLabel:'先生の講評をスケッチブックにメモする',
   noteLine:'講評の言葉を書き留めた。次の作品に活かせそうだ。',
   sleepLabel:'鑑賞の時間に心地よくまどろむ',
   sleepLine:'名曲が子守唄に……。でも、いい夢の中で新しい旋律が聞こえた気がする。'}
];
function subjectForDay(day){
  return SUBJECTS[(day - 1 + ((S && S.loop) ? S.loop - 1 : 0)) % SUBJECTS.length];
}
function streakMilestoneLines(streak){
  if(streak === 5) return {effects:{popularity:3}, lines:[
    LS('smile','{name}、最近の授業態度、見直したわ。五日連続で真面目に受けるなんて、なかなかできないことよ。')]};
  if(streak === 10) return {effects:{coin:80}, lines:[
    LN('先生から「皆勤のご褒美」として薔薇コインを渡された。真面目さが認められたようだ。','smile')]};
  if(streak === 15) return {effects:{affS:2, affI:2}, lines:[
    LS('normal','十五日連続……。あなたの努力、私はちゃんと見ているわよ、{name}。','normal'),
    LI('kime','Oh Beautiful!!!! 努力する君は輝いているよ！ ボクも負けていられないね。','smile')]};
  if(streak === 20) return {effects:{popularity:5, coin:100}, lines:[
    LN('学級通信に「模範的な授業態度」として名前が載った。クラス中から一目置かれている。','smile','kime')]};
  return null;
}
function lessonLines(){
  var subj = subjectForDay(S.day);
  var topic = subj.topics[Math.floor(seededRand(S.day, 31) * subj.topics.length) % subj.topics.length];
  var tired = S.fatigue >= 70;
  var intro = LN('朝の授業。今日は'+subj.name+'「'+topic+'」。'
    + (tired ? '疲れが溜まっていて、集中力が続かない……。' : 'チャイムが鳴り、教室が静かになった。'),
    'normal', 'normal');
  intro.icon = subj.icon; intro.iconAlt = subj.name+'の授業';
  function attended(kind){
    return function(){
      S.lessonDoneDay = S.day;
      S.lessonStreak = (S.lessonStreak || 0) + 1;
      saveGame();
    };
  }
  function milestoneAware(baseLines){
    return function(){
      var lines = baseLines.slice();
      var ms = streakMilestoneLines(S.lessonStreak);
      if(ms){
        lines = lines.concat(ms.lines);
        lines.push(sysLine(applyEffects(ms.effects, false),
          '授業'+S.lessonStreak+'日連続の集中ボーナス'));
      }
      return lines;
    };
  }
  var seriousEff = {};
  for(var k in subj.serious) seriousEff[k] = subj.serious[k];
  seriousEff.fatigue = 4; seriousEff.study = 1 + (npcAff('yukino') >= 45 ? 1 : 0);
  var noteEff = {knowledge:1, thinking:1, fatigue:3, study:2 + (npcAff('yukino') >= 45 ? 1 : 0)};
  var sleepEff = {fatigue:-8};
  if((S.studyPoints || 0) > 0) sleepEff.study = -1;
  var sleepLines = [LN(subj.sleepLine)];
  if(seededRand(S.day, 47) < 0.4){
    sleepLines.push(LI('normal','ねえ、{name}。寝顔もなかなかBeautifulだけど、先生が見てるよ。……ほら、起きて。'));
  }
  var seriousLines = [LN(subj.seriousLine, 'normal', 'normal')];
  if(seededRand(S.day, 53) < 0.3){
    seriousLines.push(LS('smile','今の質問、鋭かったわね、{name}。授業に真剣なあなた、嫌いじゃないわ。'));
  }
  return [
    intro,
    choiceLine(subj.name+'の授業、どう受ける？（テスト対策ポイント：'+(S.studyPoints||0)+'）',
      'normal', 'normal', [
      {label:'真面目に聞く ― '+subj.seriousLabel, icon:subj.icon,
       effects:seriousEff, tired:tired, onChoose:attended('serious'),
       lines:milestoneAware(seriousLines)},
      {label:'ノートを取る ― '+subj.noteLabel, icon:'knowledge',
       effects:noteEff, tired:tired, onChoose:attended('note'),
       lines:milestoneAware([LN(subj.noteLine)])},
      {label:'居眠りする ― '+subj.sleepLabel, icon:'rest',
       effects:sleepEff,
       onChoose:function(){
         S.lessonDoneDay = S.day;
         S.lessonStreak = 0;
         M.counters.sleepLessons++;
         saveGame(); saveMeta();
         checkAchievements();
       },
       lines:sleepLines}
    ])
  ];
}
function runLesson(){
  playDialog(lessonLines(), function(){
    runAffectionEvents(afterMorning, 2);
  }, 'classroom');
}

/* 小テスト問題プール（高校生レベルの一般教養） */
var QUIZ_POOL = [
  {subject:'国語', q:'『走れメロス』の作者は誰？', choices:['太宰治','夏目漱石','芥川龍之介'], answer:0,
   why:'『走れメロス』は太宰治の短編小説。'},
  {subject:'国語', q:'『枕草子』の作者は誰？', choices:['紫式部','清少納言','小野小町'], answer:1,
   why:'『枕草子』は清少納言の随筆。「春はあけぼの」で始まる。'},
  {subject:'国語', q:'「おっしゃる」は何の敬語？', choices:['謙譲語','丁寧語','尊敬語'], answer:2,
   why:'「おっしゃる」は「言う」の尊敬語。'},
  {subject:'国語', q:'「矛盾」という言葉の由来は？', choices:['武器を売る商人の話','将棋の対局の話','弓の名人の話'], answer:0,
   why:'どんな盾も貫く矛と、どんな矛も防ぐ盾を売る商人の故事から。'},
  {subject:'数学', q:'2の5乗はいくつ？', choices:['10','32','64'], answer:1,
   why:'2×2×2×2×2＝32。'},
  {subject:'数学', q:'三角形の内角の和は？', choices:['90度','180度','360度'], answer:1,
   why:'三角形の内角の和は180度。'},
  {subject:'数学', q:'方程式 x²−5x＋6＝0 の解は？', choices:['x＝1, 6','x＝−2, −3','x＝2, 3'], answer:2,
   why:'(x−2)(x−3)＝0 なので x＝2, 3。'},
  {subject:'数学', q:'200の15％はいくつ？', choices:['15','30','45'], answer:1,
   why:'200×0.15＝30。'},
  {subject:'英語', q:'「図書館」を英語で言うと？', choices:['library','hospital','station'], answer:0,
   why:'図書館は library。'},
  {subject:'英語', q:'She ___ to school every day. 空欄に入るのは？', choices:['go','goes','going'], answer:1,
   why:'主語が三人称単数なので goes。'},
  {subject:'英語', q:'「しかし」を表す英語は？', choices:['because','however','therefore'], answer:1,
   why:'however が「しかし」。therefore は「それゆえ」。'},
  {subject:'英語', q:'go の過去形は？', choices:['goed','gone','went'], answer:2,
   why:'go の過去形は went、過去分詞は gone。'},
  {subject:'理科', q:'水の化学式は？', choices:['CO₂','H₂O','O₂'], answer:1,
   why:'水は H₂O（水素2つと酸素1つ）。'},
  {subject:'理科', q:'光合成で植物が出す気体は？', choices:['二酸化炭素','窒素','酸素'], answer:2,
   why:'光合成では酸素が発生する。'},
  {subject:'理科', q:'地球の衛星はどれ？', choices:['月','火星','金星'], answer:0,
   why:'月は地球の唯一の自然衛星。'},
  {subject:'理科', q:'氷が水になる変化を何という？', choices:['凝固','融解','蒸発'], answer:1,
   why:'固体が液体になるのは融解。'},
  {subject:'社会', q:'江戸幕府を開いたのは誰？', choices:['織田信長','豊臣秀吉','徳川家康'], answer:2,
   why:'1603年、徳川家康が江戸幕府を開いた。'},
  {subject:'社会', q:'世界で一番広い海洋は？', choices:['大西洋','太平洋','インド洋'], answer:1,
   why:'太平洋が世界最大の海洋。'},
  {subject:'社会', q:'日本国憲法が施行されたのは何年？', choices:['1945年','1947年','1951年'], answer:1,
   why:'日本国憲法は1947年5月3日に施行された。'},
  {subject:'社会', q:'EU（欧州連合）の本部がある都市は？', choices:['パリ','ベルリン','ブリュッセル'], answer:2,
   why:'EUの本部はベルギーのブリュッセル。'},
  {subject:'国語', q:'「春はあけぼの」で始まる作品は？', choices:['源氏物語','枕草子','徒然草'], answer:1,
   why:'「春はあけぼの」は『枕草子』の冒頭。'},
  {subject:'数学', q:'円周率に最も近い値は？', choices:['3.14','3.41','3.04'], answer:0,
   why:'円周率は約3.14159…。'},
  {subject:'英語', q:'「美しい」を表す英語の綴りは？', choices:['beautifull','beautiful','beautyful'], answer:1,
   why:'beautiful が正しい綴り。'},
  {subject:'理科', q:'力の大きさを表す単位は？', choices:['ジュール','ワット','ニュートン'], answer:2,
   why:'力の単位はニュートン（N）。'}
];
function quizQuestionsForDay(day){
  var scored = QUIZ_POOL.map(function(q, i){
    return {q:q, key:seededRand(day * 7 + i, 77 + ((S && S.loop) ? S.loop : 1))};
  }).sort(function(a, b){ return a.key - b.key; });
  var picked = [], subjects = {};
  scored.forEach(function(s){
    if(picked.length < 3 && !subjects[s.q.subject]){
      picked.push(s.q); subjects[s.q.subject] = true;
    }
  });
  scored.forEach(function(s){
    if(picked.length < 3 && picked.indexOf(s.q) < 0) picked.push(s.q);
  });
  return picked;
}
var quizRun = null;
function quizResultLines(){
  var correct = quizRun ? quizRun.correct : 0;
  var statBonus = Math.min(15, Math.floor((S.stats.knowledge + S.stats.thinking) / 20));
  var studyBonus = Math.min(10, S.studyPoints || 0);
  var score = correct * 25 + statBonus + studyBonus;
  var shioriScore = 88 + Math.floor(seededRand(S.day, 99) * 10);
  S.quizDoneDay = S.day;
  S.studyPoints = Math.max(0, (S.studyPoints || 0) - 6);
  var lines = [];
  var effects, rankLabel;
  if(score > shioriScore){
    rankLabel = '学年1位';
    effects = {popularity:12, coin:120, affS:5};
    lines.push(LN('結果発表。{name}の名前が、順位表の一番上にあった。','surprise'));
    lines.push(LS('surprise','……私の'+shioriScore+'点を超えたのね。悔しいけど、認めるわ。あなたの努力は本物よ、{name}。'));
    lines.push(LI('kime','Oh Beautiful!!!! 詩織超えだなんて、{name}は最高だね！','smile'));
  }else if(score >= 85){
    rankLabel = '学年上位';
    effects = {popularity:8, coin:80, affS:3};
    lines.push(LN('結果は学年上位。順位表の上の方に{name}の名前がある。','smile'));
    lines.push(LS('smile','私が'+shioriScore+'点で、あなたが'+score+'点。……油断できない相手ね。次も楽しみにしてるわ。'));
  }else if(score >= 65){
    rankLabel = '平均以上';
    effects = {popularity:5, coin:40, affS:2};
    lines.push(LN('結果は平均以上。悪くない手応えだ。','normal'));
    lines.push(LS('normal','詩織は'+shioriScore+'点よ。あなたもこの調子で頑張れば、もっと上に行けるわ。'));
  }else if(score >= 40){
    rankLabel = '平均くらい';
    effects = {popularity:2, affS:2};
    lines.push(LN('結果は平均くらい。まだ伸びしろは大きい。','normal'));
    lines.push(LS('normal','私の'+shioriScore+'点には及ばなかったけど、授業のノートを見直せば次は上がるわ。一緒に頑張りましょう。'));
  }else{
    rankLabel = '赤点';
    effects = {knowledge:4, thinking:2, fatigue:10, affS:3};
    S.pendingAdvance = true;
    lines.push(LN('結果は赤点……。答案用紙を見つめてため息が出る。','sad','sad'));
    lines.push(LS('sad','{name}、放課後は補習よ。私が付き合ってあげるから、今日は一緒に復習しましょう。','sad'));
    lines.push(LI('sad','ボクもお菓子を持って応援に行くよ。補習が終わったら、甘いもので癒やされようね。','normal'));
    lines.push(LN('放課後は詩織の補習で終わった。でも、苦手なところはしっかり潰せた。','smile'));
  }
  if(score > shioriScore){ M.counters.quizWins++; saveMeta(); }
  addMemory('quiz', '小テスト（'+rankLabel+'）',
    '小テストで'+score+'点（'+rankLabel+'）。詩織は'+shioriScore+'点だった。',
    linesToText(lines));
  var chips = applyEffects(effects, false);
  lines.push(sysLine(chips,
    '小テスト結果：'+correct+'／3問正解・'+score+'点（'+rankLabel+'）'
    +'／詩織 '+shioriScore+'点'
    +'（内訳：正解'+(correct*25)+'＋学力'+statBonus+'＋テスト対策'+studyBonus+'）'));
  saveGame();
  return lines;
}
function quizLines(){
  var questions = quizQuestionsForDay(S.day);
  quizRun = {correct:0, total:questions.length};
  var intro = LN('今日は小テストの日。朝の授業の代わりに、3問のテストを受ける。'
    +'（テスト対策ポイント：'+(S.studyPoints||0)+'）','normal');
  intro.icon = 'exam'; intro.iconAlt = '小テスト';
  var lines = [intro,
    LS('normal','{name}、準備はいい？ 私はもちろん満点を狙うわ。あなたの実力、見せてもらうわよ。')];
  questions.forEach(function(q, qi){
    var options = q.choices.map(function(label, ci){
      return {
        label:['A','B','C'][ci]+'．'+label,
        lines:function(){
          var correct = ci === q.answer;
          if(correct) quizRun.correct++;
          sfx(correct ? 'correct' : 'wrong');
          var out = [LN((correct ? '正解！ ' : '残念、不正解……。')+q.why)];
          if(qi === questions.length - 1){
            out.push(LN('テスト終了。採点が終わり、結果が発表された。','normal','normal'));
            out = out.concat(quizResultLines());
          }
          return out;
        }
      };
    });
    lines.push(choiceLine('【第'+(qi+1)+'問／'+q.subject+'】'+q.q, 'normal', null, options));
  });
  return lines;
}
function runQuiz(){
  playDialog(quizLines(), function(){
    runAffectionEvents(function(){
      if(S.pendingAdvance) advanceDay();
      else afterMorning();
    }, 2);
  }, 'exam');
}

/* ============ ゲーム進行 ============ */
function morning(){
  if(S.day > TOTAL_DAYS) S.day = TOTAL_DAYS;
  renderHome();
  if(S.day === TOTAL_DAYS){ runAffectionEvents(festivalAndEnding, 30); return; }
  var ev = fixedEvent(S.day);
  if(ev){
    markMet('shiori', 8); markMet('ibara', 8);
    addMemory('event', EVENT_DAYS[S.day] || '行事',
      (EVENT_DAYS[S.day]||'行事')+'の日。', linesToText(ev.lines));
    if(ev.consume) { S.pendingAdvance = true; saveGame(); }
    playDialog(ev.lines, function(){
      runAffectionEvents(function(){
        if(ev.consume) advanceDay();
        else afterMorning();
      }, 2);
    }, ev.bg || 'academy');
  }else if(S.fatigue >= 100){
    afterMorning(); /* 強制休養日は授業も休む */
  }else if(isQuizDay(S.day) && S.quizDoneDay !== S.day){
    runQuiz();
  }else if(!isQuizDay(S.day) && S.lessonDoneDay !== S.day){
    runLesson();
  }else{
    afterMorning();
  }
}
function routeSelectionLines(){
  return [
    LN('放課後。詩織と棘薔薇が、同時に{name}の前に立った。どうやら勧誘合戦が始まるらしい。','normal','kime'),
    LS('normal','{name}、生徒会に入りなさい。あなたの分析力は生徒会でこそ活きるわ。創立祭を完璧に仕切りましょう。','kime'),
    LI('kime','いやいや、演劇部だよ{name}！ ボクと一緒に舞台に立てば、学園中が君に夢中になる。Oh Beautiful!!!!','angry'),
    LS('angry','棘薔薇、横取りしないでちょうだい。{name}は生徒会向きよ。','serious'),
    LI('serious','詩織こそ、{name}の輝きを書類の山に埋もれさせる気かい？','angry'),
    LN('生徒会ルート：生徒会室の効果アップ、詩織と仲良くなりやすい（演劇部は少し下がる）。\n演劇部ルート：演劇部の効果アップ、棘薔薇と仲良くなりやすい（生徒会室は少し下がる）。\n両立ルート：両方に所属。疲労が溜まりやすく難易度は高いが、2人と一緒に明日へ進む道が開ける。','normal','normal'),
    {who:'narr', s:'normal', i:'normal', text:'どこに所属する？', choice:[
      {label:'生徒会に所属する（詩織ルート）', icon:'route_shiori', route:'council', subHtml:routeRecHtml('council'), effects:{affS:3}, lines:[
        LS('smile','ふふ、正しい選択よ、{name}。一緒に完璧な創立祭を作りましょう。','sad'),
        LI('sad','むう、詩織に取られた……。でも、たまには演劇部にも遊びに来てね、{name}。','smile')]},
      {label:'演劇部に所属する（棘薔薇ルート）', icon:'route_ibara', route:'theatre', subHtml:routeRecHtml('theatre'), effects:{affI:3}, lines:[
        LI('kime','Oh Beautiful!!!! ようこそ演劇部へ、{name}！ 最高の舞台を作ろうね！','angry'),
        LS('angry','……っ。まあ、あなたの選択を尊重するわ。でも生徒会の仕事も、たまには手伝ってちょうだいね。','kime')]},
      {label:'両方に所属する（両立ルート／難易度：高）', icon:'route_both', route:'both', subHtml:routeRecHtml('both'), effects:{bond:4, affS:2, affI:2}, lines:[
        LS('surprise','両方……！？ {name}、本気なの？ 生徒会と演劇部、両立なんて前例がないわよ！','surprise'),
        LI('surprise','Oh……Beautiful？ いや、驚いたよ{name}。詩織とボク、両方とやっていく気かい？','surprise'),
        LS('angry','棘薔薇の稽古は夜までかかるのよ。疲れて倒れても知らないから！','serious'),
        LI('serious','詩織の書類仕事だって山ほどある。……でも、{name}が決めたなら、ボクは応援するよ。','angry'),
        LS('sad','……仕方ないわね。倒れそうになったら、ちゃんと休むこと。約束よ、{name}。','normal'),
        LI('normal','ふふ、詩織も心配してる。無理だけはしないでね。2人で支えるから。','smile')]}
    ]}
  ];
}
function afterMorning(){
  if(!S.route && S.day < TOTAL_DAYS){
    playDialog(routeSelectionLines(), function(){
      saveGame();
      runAffectionEvents(afterMorning, 2);
    }, 'courtyard');
    return;
  }
  S.morningDoneDay = S.day;
  saveGame();
  if(S.fatigue >= 100 && S.day < TOTAL_DAYS){
    S.pendingAdvance = true; saveGame();
    playDialog([
      LN('朝、目覚ましを止めたまま起き上がれない。疲労が限界に達していた。'),
      LS('angry','{name}！ 顔色が悪いわよ。今日は強制休養。反論は認めないわ。','sad'),
      LI('sad','ボクも賛成だよ。美しい人は、休むことも上手なんだ。今日はゆっくり眠って。','normal'),
      sysLine(applyEffects({fatigue:-70}, false), '2人に心配されながら、一日休んだ。')
    ], function(){ runAffectionEvents(advanceDay, 2); }, 'rest');
    return;
  }
  var innerEv = innerEventLines();
  if(innerEv){
    playDialog(innerEv.lines, function(){
      runAffectionEvents(goHome, 2);
    }, innerEv.bg);
    return;
  }
  goHome();
}
function advanceDay(){
  updateInnerForDay();
  S.pendingAdvance = false;
  S.day++;
  saveGame();
  morning();
}
function chooseAction(id){
  if(dialogOpen || !S || S.finished) return;
  var action = null;
  ACTIONS.forEach(function(a){ if(a.id === id) action = a; });
  if(!action) return;
  if(action.cost && S.coin < action.cost){ toast('薔薇コインが足りない！'); return; }
  var tired = S.fatigue >= 70;
  var chips = applyEffects(modifiedEffects(action), tired);
  var pres = presenceAt(id);
  var lines = pick(ACTION_DIALOGUES[id])();
  var shioriEncounter = false;
  if(id === 'library' && pres.shiori){
    /* 詩織が図書室にいる日は必ず遭遇（ボーナスは下の在席ボーナスで付く） */
    lines = pick(ACTION_DIALOGUES.libraryShiori)();
    shioriEncounter = true;
  }else if(id === 'library' && Math.random() < 0.3){
    lines = pick(ACTION_DIALOGUES.libraryShiori)();
    shioriEncounter = true;
    chips = chips.concat(applyEffects({affS:2}, tired));
  }
  /* ミニキャラがいる場所での好感度ボーナス */
  if(pres.shiori){
    lines.push(LS('smile','あら、{name}もここに来たのね。……ふふ、偶然かしら？ それとも、私に会いに来てくれたのかしら。'));
    chips = chips.concat(applyEffects({affS:2}, tired));
  }
  if(pres.ibara){
    lines.push(LI('kime','おや、{name}！ ボクに会いに来てくれたのかい？ Oh Beautiful!!!! 嬉しいよ。'));
    chips = chips.concat(applyEffects({affI:2}, tired));
  }
  if(id === 'council' || pres.shiori || shioriEncounter) markMet('shiori', 12);
  if(id === 'theatre' || id === 'courtyard' || pres.ibara) markMet('ibara', 12);
  if(id === 'rooftop'){ markMet('shiori', 10); markMet('ibara', 10); }
  (pres.npcs || []).forEach(function(c, idx){
    var bonus = {}; bonus['aff_' + c.id] = 2;
    var extra = npcEffectFor(c);
    for(var ek in extra) bonus[ek] = (bonus[ek] || 0) + extra[ek];
    chips = chips.concat(applyEffects(bonus, tired));
    markMet(c.id, 10);
    M.counters.npcEncounters++;
    if(idx < 2) lines = lines.concat(npcEncounterLines(c));
    else lines.push(LC(c.id, 'あ、{name}。今日も会えたね。少しだけ話せて嬉しいよ。'));
  });
  if((pres.npcs || []).length) saveMeta();
  var dailyChoice = dailyChoiceFor(id, pres, shioriEncounter);
  if(dailyChoice) lines.push(dailyChoice);
  var randomEv = maybeRandomEvent(id);
  if(randomEv) lines.push(randomEv);
  if(tired) lines.push(LN('疲れが溜まっていて、いつもの半分しか身が入らなかった……。休んだ方がよさそうだ。'));
  lines.push(sysLine(chips, '今日の成果'));
  S.pendingAdvance = true;
  saveGame();
  playDialog(lines, function(){ runAffectionEvents(advanceDay, 2); }, id);
}

/* ============ 固定行事 ============ */
function fixedEvent(day){
  if(day === 1) return {consume:false, bg:'academy', lines:[
    LCG('cg_rooftop','4月1日。薔薇の香る名門学園に、転入生の{name}がやって来た。'),
    LN('校門をくぐると、深紅のリボンの令嬢と、金髪に大きな黒リボンの美少年が言い争っていた。','angry','kime'),
    LS('angry','棘薔薇！ 創立祭のメインステージは生徒会が務めるの。演劇部は去年も務めたでしょう！','kime'),
    LI('kime','Oh Beautiful!!!! 詩織、観客を魅了できるのはボクの舞台だけだよ。今年も演劇部が頂くさ。','angry'),
    LP('あの……転入生の{name}です。よろしくお願いします','surprise','surprise'),
    LS('normal','あら、転入生。私は西園寺詩織。困ったことがあれば何でも聞いてちょうだい。……ただし、この自由人には気をつけて。','normal'),
    LI('normal','ボクは華園棘薔薇。よろしくね、{name}。詩織の言うことは半分だけ聞くといいよ。','angry'),
    LN('ライバル2人の火花が散る。創立祭まで45日。毎日どこで誰と過ごすかで、あなたの学園生活は変わっていく。','normal','normal'),
    LN('ステータスと好感度を育てて、試験と人気投票を乗り越え、最高の創立祭を迎えよう。まずは所属ルートを決めることになる。','smile','kime')
  ]};
  if(day === 7) return {consume:false, bg:'courtyard', lines:[
    LN('放課後。創立祭ポスターの掲示場所を巡って、2人がまた言い争っている。','angry','serious'),
    LS('angry','ポスターは正門の掲示板に整然と貼るべきよ！','serious'),
    LI('serious','いや、薔薇園の入口に大きく貼る方が目立つ。美しさは大胆さから生まれるんだ。','angry'),
    {who:'narr', s:'normal', i:'normal', text:'2人が同時にこちらを見た。どう仲裁する？', choice:[
      {label:'詩織の案を推す（整然と貼る）', effects:{affS:4, popularity:4}, lines:[
        LS('smile','ふふ、わかってるじゃない、{name}。整然とした美しさこそ学園の品格よ。','sad'),
        LI('sad','むう……まあ、詩織の案も悪くはないけどね。','smile')]},
      {label:'棘薔薇の案を推す（大胆に貼る）', effects:{affI:4, art:4}, lines:[
        LI('kime','Oh Beautiful!!!! さすが{name}、美の心がわかっている！','angry'),
        LS('angry','……っ。まあ、目立つのは事実ね。認めるわ、今回だけ。','kime')]},
      {label:'2人の案を合わせる', effects:{bond:6, affS:2, affI:2}, lines:[
        LP('正門に整然と、薔薇園には特大版を。両方やろう','surprise','surprise'),
        LS('surprise','……両方？ 予算と手間は増えるけど、効果は最大ね。悪くないわ。','normal'),
        LI('normal','ふふ、詩織とボクの合作か。面白いじゃないか、{name}。','smile')]}
    ]}
  ]};
  if(day === 14) return examEvent('中間試験', 186, 120, 70);
  if(day === 21) return {consume:false, bg:'academy', lines:[
    LN('創立祭まであと24日。学園中が準備で慌ただしくなってきた。','normal','normal'),
    LS('normal','{name}、生徒会の準備を手伝ってくれない？ あなたの分析力が必要なの。','normal'),
    LI('normal','いやいや、演劇部の舞台作りを手伝ってよ。ボクと一緒に美しい舞台を作ろう。','normal'),
    {who:'narr', s:'normal', i:'normal', text:'今日の放課後、どちらを手伝う？（この後の行動も選べます）', choice:[
      {label:'生徒会の準備を手伝う', effects:{affS:4, thinking:5}, lines:[
        LS('smile','ありがとう。あなたがいると、計画が一段と緻密になるわ。','normal')]},
      {label:'演劇部の舞台作りを手伝う', effects:{affI:4, art:5}, lines:[
        LI('kime','Oh Beautiful!!!! 君のセンス、なかなかだね。一緒に最高の舞台を作ろう！','normal')]},
      {label:'2人の橋渡し役を買って出る', effects:{bond:7, popularity:5}, lines:[
        LP('生徒会と演劇部の連携役は僕がやる。2人とも、よろしくね','surprise','surprise'),
        LS('surprise','……あなたが間に入るなら、話は早いわね。','normal'),
        LI('normal','ふふ、詩織と喧嘩せずに済むのは助かるよ。頼んだよ、{name}。','smile')]}
    ]}
  ]};
  if(day === 28) return popularityEvent();
  if(day === 35) return examEvent('期末試験', 420, 280, 160);
  if(day === 42) return {consume:false, bg:'classroom', lines:[
    LCG('cg_ribbon','創立祭前夜。夕日の教室で、棘薔薇のリボンがほどけていた。'),
    LI('sad','ああ……明日の本番前に、またリボンが緩んでしまった。ボクは本当に結ぶのが下手で……。','normal'),
    LS('normal','まったく。ほら、{name}も手伝って。棘薔薇、じっとしてなさい。','surprise'),
    {who:'narr', s:'normal', i:'sad', text:'前夜のひととき、どう過ごす？', choice:[
      {label:'リボンを結び直す手伝いをする', effects:{affI:5, bond:5}, lines:[
        LI('surprise','……きれいに結べた。ありがとう、2人とも。母さんのリボンも喜んでいるよ。','smile'),
        LS('smile','当然よ。明日は完璧な姿で舞台に立ちなさい、棘薔薇。','normal')]},
      {label:'詩織の開会原稿を一緒に確認する', effects:{affS:5, thinking:5}, lines:[
        LS('smile','原稿の推敲まで付き合ってくれるなんて。……あなた、本当に頼りになるわね。','normal'),
        LI('normal','詩織の原稿は完璧だよ。ボクが保証する。','smile')]},
      {label:'3人で屋上から星を見る', effects:{bond:8, affS:3, affI:3}, lines:[
        LN('屋上の夜風。明日への緊張と期待が、静かに胸を満たしていく。','smile','normal'),
        LS('smile','ねえ、2人とも。明日は最高の創立祭にしましょう。約束よ。','normal'),
        LI('kime','Oh Beautiful!!!! もちろんだよ、詩織。{name}、見届けてね。','smile')]}
    ]}
  ]};
  return null;
}
function examEvent(title, topScore, goodScore, midScore){
  var baseScore = S.stats.knowledge + S.stats.thinking;
  var studyBonus = Math.min(30, (S.studyPoints || 0) * 3);
  var score = baseScore + studyBonus;
  S.studyPoints = Math.floor((S.studyPoints || 0) / 2);
  var firstLine = LN(title+'の日。静まり返った教室に、鉛筆の音だけが響く。');
  firstLine.icon = 'exam'; firstLine.iconAlt = title;
  var lines = [firstLine];
  var effects;
  if(score >= topScore){
    effects = {affS:8, popularity:15};
    lines.push(LN('結果発表。{name}の名前が、学年順位表の一番上にあった。','surprise'));
    lines.push(LS('surprise','……私を超えたのね。西園寺詩織を、真正面から。'));
    lines.push(LS('smile','悔しいけど、認めるわ。あなたは本物よ、{name}。次は負けないから。'));
  }else if(score >= goodScore){
    effects = {affS:4, popularity:8};
    lines.push(LN('結果は学年10位以内。転入生としては快挙だ。','smile'));
    lines.push(LS('smile','なかなかやるじゃない。あなたの努力、私はちゃんと見ていたわよ。'));
  }else if(score >= midScore){
    effects = {affS:2, popularity:3};
    lines.push(LN('結果は平均点あたり。まだ伸びしろは大きい。','normal'));
    lines.push(LS('normal','悪くはないわ。でも、あなたならもっと上に行ける。勉強法、教えてあげる。'));
  }else{
    effects = {affS:3, fatigue:5};
    lines.push(LN('結果は振るわなかった。答案用紙を見つめてため息が出る。','sad'));
    lines.push(LS('sad','……落ち込んでる？ 大丈夫、努力は裏切らないわ。私が保証する。次、一緒に頑張りましょう。'));
  }
  var chips = applyEffects(effects, false);
  lines.push(sysLine(chips, title+'の結果（知識＋思考＝'+baseScore
    + (studyBonus ? '＋テスト対策'+studyBonus : '') + '＝'+score+'）'));
  return {consume:true, bg:'exam', lines:lines};
}
function popularityEvent(){
  var score = S.stats.popularity + S.stats.art;
  var popLine = LN('創立祭の人気投票・中間発表。掲示板の前に生徒たちが群がっている。','normal','normal');
  popLine.icon = 'popularity'; popLine.iconAlt = '人気投票';
  var lines = [popLine];
  var effects;
  if(score >= 300){
    effects = {popularity:20, affI:5};
    lines.push(LI('kime','Oh Beautiful!!!! {name}が1位だ！ ボクの目に狂いはなかった！','surprise'));
    lines.push(LS('surprise','転入生が1位なんて、前代未聞よ。……でも、あなたなら納得ね。','normal'));
  }else if(score >= 200){
    effects = {popularity:12, affI:3};
    lines.push(LI('normal','3位以内だね、{name}。君の輝き、学園中に届いているよ。','normal'));
  }else if(score >= 120){
    effects = {popularity:6};
    lines.push(LS('normal','10位以内に入ったわね。この調子で創立祭まで駆け抜けなさい。','normal'));
  }else{
    effects = {popularity:3, affI:3};
    lines.push(LI('normal','順位なんて気にしないで。ボクは君の努力を知っている。創立祭で巻き返そう。','normal'));
  }
  var chips = applyEffects(effects, false);
  lines.push(sysLine(chips, '人気投票・中間発表（人気＋芸術＝'+score+'）'));
  return {consume:false, bg:'popularity', lines:lines};
}

/* ============ エンディング ============ */
var ENDINGS = [
  {id:'both', title:'2人と一緒に、明日へ', img:'images/cg_rooftop.webp', mp:20,
   hint:'両立ルートで、詩織・棘薔薇の好感度を両方90以上、2人の絆を70以上に',
   cond:function(){ return S.route==='both' && S.aff.shiori>=90 && S.aff.ibara>=90 && S.bond>=70; },
   text:'創立祭のメインステージは、生徒会と演劇部の合同公演になった。\n詩織の完璧な進行と、棘薔薇の輝く舞台。そして、その中心にいたのは{name}だった。\n「あなたがいたから、私たちは一緒に立てたの」\n「Oh Beautiful!!!! 最高の創立祭だったね、{name}」\nライバル2人と転入生。3人の放課後は、卒業まで続いていく。'},
  {id:'shiori', title:'寄り添いエンド：詩織と歩く道', img:'images/shiori.webp', mp:12,
   hint:'詩織の好感度を90以上に（他の条件を満たさないこと）',
   cond:function(){ return S.aff.shiori>=90; },
   text:'創立祭の閉会後、詩織が{name}を薔薇園へ誘った。\n「西園寺の名を背負って、弱いところを見せられないと思っていた。でも、あなたの前では……素直になれるの」\n完璧な令嬢の、完璧ではない笑顔。それは{name}だけが知る宝物になった。'},
  {id:'ibara', title:'寄り添いエンド：棘薔薇と自由な旅路', img:'images/ibara.webp', mp:12,
   hint:'棘薔薇の好感度を90以上に（他の条件を満たさないこと）',
   cond:function(){ return S.aff.ibara>=90; },
   text:'創立祭の舞台が終わり、棘薔薇が{name}のリボン……ではなく、自分のリボンを結び直してほしいと頭を下げた。\n「ボクの本気も、弱いところも、全部見てくれたのは君だけだよ」\nOh Beautiful!!!! 2人の自由な放課後は、まだ始まったばかりだ。'},
  {id:'idol', title:'隠しエンド：学園のアイドル', img:'images/cg_key.webp', mp:12,
   hint:'人気を250以上に',
   cond:function(){ return S.stats.popularity>=250; },
   text:'創立祭の人気投票、1位は転入生の{name}だった。\n放送の声、購買部の笑顔、舞台の輝き。学園中が{name}に夢中だ。\n詩織は悔しそうに、棘薔薇は誇らしそうに拍手を送った。\n学園のアイドルとして、{name}の伝説が始まる。'},
  {id:'scholar', title:'学界の権威者', img:'images/shiori_normal.webp', mp:12,
   hint:'知識240以上・思考190以上に',
   cond:function(){ return S.stats.knowledge>=240 && S.stats.thinking>=190; },
   text:'期末試験の成績は学園史に残るものだった。\n{name}の論文は学会誌に掲載され、将来を嘱望される研究者として名を馳せる。\n「あなたの努力、私が一番知っているわ」と詩織は微笑んだ。\n知の頂を目指す旅は、ここから始まる。'},
  {id:'tycoon', title:'薔薇の大富豪', img:'images/ibara_kime.webp', mp:12,
   hint:'薔薇コインを3600枚以上持って創立祭を迎える',
   cond:function(){ return S.coin>=3600; },
   text:'購買部バイトで築いた薔薇コインの山。その額、学園を買い取れる勢いだった。\n「{name}、あなた……いつの間にそんなに」と詩織が絶句し、棘薔薇が大笑いする。\n大富豪の転入生として、{name}は学園の新しい伝説になった。'},
  {id:'teacher', title:'みんなの先生', img:'images/cg_ribbon.webp', mp:12,
   hint:'知識・思考・芸術・人気をすべて100以上に',
   cond:function(){ return S.stats.knowledge>=100 && S.stats.thinking>=100 && S.stats.art>=100 && S.stats.popularity>=100; },
   text:'勉強も、舞台も、宣伝も。何でもできる{name}は、いつしか後輩たちから「先生」と呼ばれるようになった。\n詩織も棘薔薇も、困ったときは{name}を頼る。\nバランスの取れた万能さこそ、最高の才能だった。'},
  {id:'yukino', title:'雪解けの記録', img:'images/bg/council.webp', mp:12, npc:'yukino',
   hint:'氷室雪乃の好感度85以上・知識120以上・思考90以上に',
   cond:function(){ return npcAff('yukino')>=85 && S.stats.knowledge>=120 && S.stats.thinking>=90; },
   text:'創立祭の記録帳が完成した。最後のページには、雪乃と{name}の名前が並んで記されている。\n「記録に残らない思い出も、たくさんありましたね」\n雪乃の微笑みは、春の雪解けのように静かで温かかった。'},
  {id:'rin', title:'最後のカーテンコール', img:'images/bg/theatre.webp', mp:12, npc:'rin',
   hint:'朱雀院燐の好感度85以上・芸術110以上・人気90以上に',
   cond:function(){ return npcAff('rin')>=85 && S.stats.art>=110 && S.stats.popularity>=90; },
   text:'創立祭の舞台は大成功だった。卒業を控えた燐先輩が、{name}の手を取って深く一礼する。\n「私の最後の舞台を、一緒に作ってくれてありがとう」\nカーテンコールの拍手は、いつまでも鳴り止まなかった。'},
  {id:'kohaku', title:'蜂蜜色の模擬店', img:'images/bg/shop.webp', mp:12, npc:'kohaku',
   hint:'小鳥遊琥珀の好感度85以上・薔薇コイン800枚以上に',
   cond:function(){ return npcAff('kohaku')>=85 && S.coin>=800; },
   text:'創立祭の模擬店は大行列だった。琥珀の蜂蜜パンと{name}の接客で、笑顔が次々に生まれていく。\n「{name}と一緒なら、どんなお店も繁盛しちゃうね」\n蜂蜜色の夕日が、二人の未来を照らしていた。'},
  {id:'tsubasa', title:'翼の届く放送', img:'images/bg/broadcast.webp', mp:12, npc:'tsubasa',
   hint:'響野つばさの好感度85以上・人気130以上に',
   cond:function(){ return npcAff('tsubasa')>=85 && S.stats.popularity>=130; },
   text:'創立祭の実況は、つばさと{name}の名コンビで学園中を沸かせた。\n特集記事の見出しは「転入生と、翼の放送部」。\n「私の声が届く場所まで、一緒に飛んでいこうね、{name}」'},
  {id:'hotaru', title:'蛍の朗読会', img:'images/bg/library.webp', mp:12, npc:'hotaru',
   hint:'月城蛍の好感度85以上・知識130以上に',
   cond:function(){ return npcAff('hotaru')>=85 && S.stats.knowledge>=130; },
   text:'創立祭の図書室朗読会。蛍の静かな声が、夕日の書架に優しく響いた。\n「物語の続きは、{name}先輩と一緒に読みたいです」\n小さな蛍の光は、確かに{name}の心を照らしていた。'},
  {id:'shizuka', title:'静かな約束', img:'images/bg/infirmary.webp', mp:12, npc:'shizuka',
   hint:'楠木静の好感度80以上・詩織と棘薔薇の内面を落ち着かせて創立祭を迎える',
   cond:function(){ return npcAff('shizuka')>=80 && S.inner && S.inner.pressure<=55 && S.inner.loneliness<=55; },
   text:'創立祭の保健室は、穏やかな笑顔で溢れていた。静先生が{name}にハーブティーを差し出す。\n「無理をしたら、保健室に来ること。先生との約束よ」\n先生と生徒の距離を守りながら、二人の信頼は静かに育っていく。'},
  {id:'normal', title:'題なき放課後', img:'images/cg_rooftop.webp', mp:6,
   hint:'特別な条件を満たさずに創立祭を迎える',
   cond:function(){ return true; },
   text:'創立祭は無事に終わった。\n大きな栄光はなかったけれど、詩織と棘薔薇と過ごした45日間は、{name}にとってかけがえのない思い出だ。\n題名のない放課後は、まだまだ続いていく。\n次の周回では、もっと輝けるはずだ。'}
];
function determineEnding(){
  var npcOrder = NEW_CHARACTERS.slice().sort(function(a,b){ return npcAff(b.id) - npcAff(a.id); })
    .map(function(c){ return c.id; });
  var order = ['both','shiori','ibara','idol','scholar','tycoon','teacher'].concat(npcOrder, ['normal']);
  if(S.route === 'theatre') order = ['both','ibara','shiori','idol','scholar','tycoon','teacher'].concat(npcOrder, ['normal']);
  for(var i=0;i<order.length;i++){
    for(var j=0;j<ENDINGS.length;j++){
      if(ENDINGS[j].id === order[i] && ENDINGS[j].cond()) return ENDINGS[j];
    }
  }
  return ENDINGS[ENDINGS.length-1];
}
function festivalAndEnding(){
  playDialog([
    (function(){ var l = LCG('cg_key','5月15日。ついに創立祭当日を迎えた。薔薇の香りと歓声が学園を包む。'); l.icon='festival'; l.iconAlt='創立祭'; return l; })(),
    LS('smile','{name}、45日間ありがとう。今日は最高の一日にしましょう。','normal'),
    LI('kime','Oh Beautiful!!!! さあ、幕が上がるよ、{name}！','smile'),
    LN('転入生の45日間の集大成が、今ここに幕を開ける――。','normal','normal')
  ], showEnding, 'festival');
}
function showEnding(){
  var ending = determineEnding();
  var firstTime = !M.collection[ending.id];
  if(!S.finished){
    S.finished = true;
    M.collection[ending.id] = true;
    M.loops = (M.loops||0) + 1;
    M.memoryPoints = (M.memoryPoints||0) + ending.mp;
    addMemory('ending', ending.title,
      '創立祭を迎え、「'+ending.title+'」に到達した。',
      ending.text.replace(/\{name\}/g, S.name));
    saveMeta();
    checkAchievements();
    clearSave();
  }
  $('ending-img').src = ending.img;
  $('ending-title').textContent = ending.title;
  $('ending-text').textContent = ending.text.replace(/\{name\}/g, S.name);
  $('ending-result').innerHTML =
    '<b>'+S.name+'</b>（'+S.loop+'周目）の記録<br>'
    + '知識 '+S.stats.knowledge+' ／ 思考 '+S.stats.thinking+' ／ 芸術 '+S.stats.art+' ／ 人気 '+S.stats.popularity+'<br>'
    + '詩織の好感度 '+S.aff.shiori+'（'+affStage(S.aff.shiori)+'） ／ 棘薔薇の好感度 '+S.aff.ibara+'（'+affStage(S.aff.ibara)+'） ／ 絆 '+S.bond+'<br>'
    + '薔薇コイン '+S.coin+'枚<br>'
    + NEW_CHARACTERS.map(function(c){ return c.short+' '+npcAff(c.id); }).join(' ／ ')+'<br>'
    + (firstTime ? '<b>新しいエンディングを解放！</b><br>' : '')
    + '思い出ポイント +'+ending.mp+'（合計 '+M.memoryPoints+'）― 次の周回の初期ステータスにボーナスが付きます。<br>'
    + 'エンディングコレクション '+Object.keys(M.collection).length+'／'+ENDINGS.length;
  showScreen('ending');
}

/* ============ ショップ・アイテム ============ */
function itemPrice(item){
  var tier = npcStageTier('kohaku');
  var rate = tier >= 3 ? 0.85 : tier === 2 ? 0.90 : tier === 1 ? 0.95 : 1;
  return Math.max(10, Math.round(item.price * rate / 10) * 10);
}
function renderShop(){
  $('shop-coin').textContent = S.coin;
  var html = '';
  ITEMS.forEach(function(item){
    var owned = S.items[item.id] || 0;
    var price = itemPrice(item);
    html += '<div class="shop-item">'
          + '<img class="icon icon-item" src="images/icons/'+(item.icon||(item.type==='gift'?'present':'shop'))+'.webp" alt="'+item.name+'">'
          + '<div class="shop-item-main">'
          + '<div class="shop-item-name">'+item.name+(owned?' <span class="inv-count">×'+owned+'</span>':'')+'</div>'
          + '<div class="shop-item-desc">'+item.desc+'</div></div>'
          + '<div><div class="shop-price"><img class="icon icon-price" src="images/icons/coin.webp" alt="薔薇コイン">'
          + (price < item.price ? '<s>'+item.price+'</s> ' : '')+price+'コイン'
          + (price < item.price ? '<span class="shop-discount">琥珀割引</span>' : '')+'</div>'
          + '<button class="btn btn-gold btn-buy" data-buy="'+item.id+'"'+(S.coin<price?' disabled':'')+'>買う</button></div></div>';
  });
  $('shop-list').innerHTML = html;
  $('shop-list').querySelectorAll('[data-buy]').forEach(function(b){
    b.addEventListener('click', function(){ buyItem(b.getAttribute('data-buy')); });
  });
}
function buyItem(id){
  var item = null;
  ITEMS.forEach(function(it){ if(it.id===id) item = it; });
  if(!item || S.coin < itemPrice(item)) return;
  S.coin -= itemPrice(item);
  S.items[id] = (S.items[id]||0) + 1;
  sfx('coin');
  saveGame();
  checkAchievements();
  renderShop();
  toast(item.name+'を買った！「状態」から使えるよ');
}
function renderStatus(){
  renderQuestions();
  var dt = dateOfDay(S.day);
  var rows = [
    ['名前', S.name], ['日付', dt.label+'（'+S.day+'日目／創立祭まであと'+(TOTAL_DAYS-S.day)+'日）'],
    ['周回', S.loop+'周目'], ['所属ルート', routeName()],
    ['知識', S.stats.knowledge], ['思考', S.stats.thinking],
    ['芸術', S.stats.art], ['人気', S.stats.popularity], ['疲労', S.fatigue+'／100'],
    ['薔薇コイン', S.coin+'枚'],
    ['詩織の好感度', S.aff.shiori+'（'+affStage(S.aff.shiori)+'）'],
    ['棘薔薇の好感度', S.aff.ibara+'（'+affStage(S.aff.ibara)+'）'],
    ['2人の絆', S.bond],
    ['詩織のプレッシャー', (S.inner?S.inner.pressure:0)+'（'+innerStageLabel('shiori')+'）'],
    ['棘薔薇のさみしさ', (S.inner?S.inner.loneliness:0)+'（'+innerStageLabel('ibara')+'）'],
    ['テスト対策ポイント', (S.studyPoints||0)+'（授業のノートで貯まる）'],
    ['授業の集中ストリーク', (S.lessonStreak||0)+'日連続'],
    ['次の小テスト', (function(){ var n = QUIZ_DAYS.filter(function(d){ return d >= S.day; })[0];
        return n ? n+'日目（あと'+(n-S.day)+'日）' : 'なし（中間・期末のみ）'; })()],
    ['思い出ポイント', (M.memoryPoints||0)+'（次周ボーナス）'],
    ['エンディング', Object.keys(M.collection).length+'／'+ENDINGS.length+' 解放']
  ];
  NEW_CHARACTERS.forEach(function(c){
    var loc = charLocations(S.day);
    rows.splice(rows.length - 2, 0,
      [c.name+'の好感度', npcAff(c.id)+'（'+affStage(npcAff(c.id))+'）／ '+c.grade+'・'+c.role+' ／ 今日は'+MAP_SPOTS[loc[c.id]].label]);
  });
  var rowIcons = {'日付':'calendar','所属ルート':(S.route==='council'?'route_shiori':(S.route==='theatre'?'route_ibara':(S.route==='both'?'route_both':'status'))),
    '知識':'knowledge','思考':'thinking','芸術':'art','人気':'popularity','疲労':'fatigue','薔薇コイン':'coin',
    '詩織の好感度':'affection','棘薔薇の好感度':'affection','2人の絆':'bond','エンディング':'ending',
    'テスト対策ポイント':'exam','授業の集中ストリーク':'knowledge','次の小テスト':'exam'};
  var rInfo = routeInfo();
  var recLabels = {};
  if(rInfo){
    rInfo.recStats.forEach(function(k){ recLabels[statLabelOf(k)] = 'おすすめ'; });
    if(rInfo.recAff.indexOf('shiori') >= 0) recLabels['詩織の好感度'] = 'おすすめ';
    if(rInfo.recAff.indexOf('ibara') >= 0) recLabels['棘薔薇の好感度'] = 'おすすめ';
    if(rInfo.recBond) recLabels['2人の絆'] = 'おすすめ';
    if(rInfo.recFatigue) recLabels['疲労'] = '疲労管理';
  }
  var goalHtml;
  if(rInfo){
    goalHtml = '<div class="route-goal">'
      + '<div class="route-goal-title">☆ このルートの目標（'+rInfo.name+'）</div>'
      + '<div class="route-goal-rec">'+routeRecHtml(S.route)+'</div>'
      + '<p class="route-goal-text">'+rInfo.goalText+'</p>'
      + '<p class="route-goal-ending">'+rInfo.endingHint+'</p>'
      + goalProgressHtml()
      + '</div>';
  }else{
    goalHtml = '<div class="route-goal">'
      + '<div class="route-goal-title">☆ このルートの目標</div>'
      + '<p class="route-goal-text">まだ所属ルートが決まっていない。ルートを選ぶと、伸ばすとよいステータスと目指せる結末のヒントがここに表示されるよ。</p>'
      + '</div>';
  }
  $('status-detail').innerHTML = goalHtml + '<table>' + rows.map(function(r){
    var ic = rowIcons[r[0]] ? '<img class="icon icon-row" src="images/icons/'+rowIcons[r[0]]+'.webp" alt="'+r[0]+'">' : '';
    var badge = recLabels[r[0]] ? ' '+recBadgeHtml(recLabels[r[0]]) : '';
    return '<tr><td>'+ic+r[0]+badge+'</td><td>'+r[1]+'</td></tr>';
  }).join('') + '</table>';

  var owned = ITEMS.filter(function(it){ return (S.items[it.id]||0) > 0; });
  if(!owned.length){
    $('inventory-list').innerHTML = '<p class="empty-note">アイテムを持っていない。購買部で買ってみよう。</p>';
    return;
  }
  var html = '';
  owned.forEach(function(item){
    html += '<div class="inv-item">'
          + '<img class="icon icon-item" src="images/icons/'+(item.icon||(item.type==='gift'?'present':'status'))+'.webp" alt="'+item.name+'">'
          + '<div class="inv-item-main">'
          + '<div class="inv-item-name">'+item.name+' <span class="inv-count">×'+S.items[item.id]+'</span></div>'
          + '<div class="inv-item-desc">'+item.desc+'</div></div><div>';
    if(item.type === 'gift' && item.target === 'either'){
      html += '<span class="gift-targets">'
        + '<button class="btn btn-crimson btn-buy" data-use="'+item.id+'" data-target="shiori">詩織へ</button>'
        + '<button class="btn btn-crimson btn-buy" data-use="'+item.id+'" data-target="ibara">棘薔薇へ</button>'
        + NEW_CHARACTERS.map(function(c){
            return '<button class="btn btn-crimson btn-buy gift-npc-btn" style="background:'+c.color+'" data-use="'+item.id+'" data-target="'+c.id+'">'+c.short+'へ</button>';
          }).join('')
        + '</span>';
    }else if(item.type === 'gift'){
      html += '<button class="btn btn-crimson btn-buy" data-use="'+item.id+'"><img class="icon icon-btn-sm" src="images/icons/'+(item.icon||'present')+'.webp" alt="プレゼント">プレゼントする</button>';
    }else{
      html += '<button class="btn btn-gold btn-buy" data-use="'+item.id+'">使う</button>';
    }
    html += '</div></div>';
  });
  $('inventory-list').innerHTML = html;
  $('inventory-list').querySelectorAll('[data-use]').forEach(function(b){
    b.addEventListener('click', function(){
      useItem(b.getAttribute('data-use'), b.getAttribute('data-target'));
    });
  });
}
function giftLines(item, target){
  var npc = npcById(target);
  if(npc){
    var fav = npc.favorites.indexOf(item.id) >= 0;
    return [LC(npc.id, item.name+'……？ {name}、私にくれるの？'),
            LC(npc.id, fav ? npc.giftFavLine : npc.giftLine)];
  }
  if(item.id === 'sweets') return [
    LI('surprise','えっ、お菓子の詰め合わせ……？ ボクに？'),
    LI('kime','Oh Beautiful!!!! {name}、君はボクの心をよくわかっているね！ ありがとう、大切に食べるよ。')];
  if(item.id === 'tea') return [
    LS('surprise','高級紅茶……。私の好み、よく覚えていたわね。'),
    LS('smile','ありがとう、{name}。今度、一緒に飲みましょう。私が淹れてあげる。')];
  if(item.id === 'rose' && target === 'shiori') return [
    LS('surprise','薔薇の花束……？ {name}、あなたって人は……。'),
    LS('smile','ふふ、参ったわ。西園寺詩織を照れさせるなんて、あなたくらいよ。ありがとう。')];
  if(item.id === 'rose') return [
    LI('surprise','薔薇の花束！ ボクに贈ってくれるのかい、{name}？'),
    LI('kime','Oh Beautiful!!!! 花もボクも美しい。でも一番美しいのは、贈ってくれた君の心だよ。')];
  if(item.id === 'giftbox' && target === 'shiori') return [
    LS('surprise','プレゼントボックス……？ 中身は秘密、ですって。'),
    LS('smile','ふふ、開ける楽しみまで贈ってくれるのね。ありがとう、{name}。大切に開けるわ。')];
  if(item.id === 'giftbox') return [
    LI('surprise','わあ、大きなプレゼントボックス！ 中身は秘密なんだね、{name}？'),
    LI('kime','Oh Beautiful!!!! 開ける前からワクワクするよ！ 君のサプライズ、最高だね。')];
  if(item.id === 'letter' && target === 'shiori') return [
    LS('surprise','封蝋付きの手紙セット……。私の好み、よくわかっているわね。'),
    LS('smile','ありがとう、{name}。最初の一枚は、あなたへの手紙に使うわ。楽しみにしていて。')];
  if(item.id === 'letter') return [
    LI('surprise','手紙セット？ ボクに手紙を書いてくれるのかい、{name}？'),
    LI('normal','ふふ、字で気持ちを伝えるのも素敵だね。ボクも返事を書くよ。')];
  if(item.id === 'perfume' && target === 'shiori') return [
    LS('surprise','薔薇の香水……。この香り、薔薇園の朝みたい。'),
    LS('smile','ありがとう、{name}。創立祭の日につけていくわ。あなたに気づいてもらえるようにね。')];
  if(item.id === 'perfume') return [
    LI('surprise','薔薇の香水！ ボクに似合う香りだね、{name}。'),
    LI('kime','Oh Beautiful!!!! 舞台に立つとき、この香りがボクを輝かせてくれるよ。')];
  if(item.id === 'plush' && target === 'shiori') return [
    LS('surprise','白うさぎのぬいぐるみ……？ 私に、ですか。'),
    LS('sad','……ふふ、実はこういうの、嫌いじゃないの。部屋に飾るわ。内緒よ、{name}。')];
  if(item.id === 'plush') return [
    LI('surprise','白うさぎのぬいぐるみ！！ {name}、ボクにくれるのかい？'),
    LI('kime','Oh Beautiful!!!! ふわふわで可愛い！ 母さんのリボンとお揃いの色だね。大切にするよ。')];
  if(item.id === 'pen' && target === 'shiori') return [
    LS('surprise','万年筆……。深紅の軸に、金のペン先。私の好みをよく知っているわね。'),
    LS('smile','ありがとう、{name}。生徒会の書類は、これで書くわ。あなたのことを思い出しながらね。')];
  if(item.id === 'pen') return [
    LI('surprise','万年筆？ ボクは字を書くより舞台に立つ方が得意だけど……。'),
    LI('normal','でも、君が選んでくれたものは大切だよ。台本の書き込みに使うね、{name}。')];
  return [LN(item.name+'を渡した。')];
}
function useItem(id, target){
  var item = null;
  ITEMS.forEach(function(it){ if(it.id===id) item = it; });
  if(!item || (S.items[id]||0) <= 0) return;
  S.items[id]--;
  var effects = {};
  for(var k in item.effects) effects[k] = item.effects[k];
  var lines;
  if(item.type === 'gift'){
    var t = target || item.target;
    M.counters.gifts++;
    if(npcById(t)) M.counters.npcGifts++;
    markMet(t, 15);
    saveMeta();
    if(item.target === 'either'){
      if(npcById(t)){
        var baseGift = {sweets:9, tea:9, rose:14, giftbox:10, letter:9, perfume:11, plush:10, pen:10}[item.id] || 8;
        var favGift = npcById(t).favorites.indexOf(item.id) >= 0;
        effects['aff_' + t] = favGift ? baseGift + 4 : Math.max(5, baseGift - 2);
        if(item.id === 'rose') effects.bond = 2;
      }else{
        effects[t === 'shiori' ? 'affS' : 'affI'] =
          item.giftAmounts ? item.giftAmounts[t] : item.giftAmount;
      }
    }
    lines = giftLines(item, t);
    var giftChoice = giftChoiceLine(item, t);
    if(giftChoice) lines.push(giftChoice);
  }else if(id === 'drink'){
    if(npcAff('kohaku') >= 45) effects.fatigue = (effects.fatigue || 0) - (npcAff('kohaku') >= 75 ? 20 : 10);
    lines = [LN('疲労回復ドリンクを飲んだ。体に力が戻ってくる！'
      + (npcAff('kohaku') >= 45 ? '琥珀のおすすめの飲み方で、回復量が増えた気がする。' : ''))];
  }else if(id === 'reference'){
    lines = [LN('難関参考書を読み込んだ。知識がぐんぐん吸収されていく。')];
  }else if(id === 'score'){
    lines = [LN('舞台の楽譜を読み込んだ。旋律が頭の中で踊り出す。')];
  }else if(id === 'poster'){
    lines = [LN('宣伝ポスターを学園中に貼った。創立祭への期待が高まっている！')];
  }else{
    lines = [LN(item.name+'を使った。')];
  }
  if(item.icon && lines[0]){ lines[0].icon = item.icon; lines[0].iconAlt = item.name; }
  var chips = applyEffects(effects, false);
  lines.push(sysLine(chips, ''));
  saveGame();
  var itemBg = {sweets:'courtyard', tea:'council', rose:'courtyard', drink:'rest',
                reference:'library', score:'theatre', poster:'broadcast',
                giftbox:'courtyard', letter:'library', perfume:'courtyard',
                plush:'courtyard', pen:'council'}[id] || 'academy';
  playDialog(lines, function(){
    runAffectionEvents(function(){ renderStatus(); showScreen('status'); }, 2);
  }, itemBg);
}

/* ============ コレクション ============ */
function renderCollection(){
  $('collection-count').textContent = Object.keys(M.collection).length + '／' + ENDINGS.length;
  var html = '';
  ENDINGS.forEach(function(e){
    var unlocked = !!M.collection[e.id];
    html += '<div class="collection-item'+(unlocked?'':' locked')+'">'
          + (e.npc && npcById(e.npc) && !NPC_IMAGE_OK[e.npc]
              ? npcPortraitHtml(npcById(e.npc), 'collection-npc-portrait')
              : '<img src="'+e.img+'" alt="">')
          + '<div><div class="collection-badge"><img class="icon icon-row" src="images/icons/ending.webp" alt="エンディング">'+(unlocked?'☆ 解放済み':'？？？ 未解放')+'</div>'
          + '<div class="collection-name">'+(unlocked?e.title:'？？？？？')+'</div>'
          + '<div class="collection-hint">条件ヒント：'+e.hint+'</div></div></div>';
  });
  $('collection-list').innerHTML = html;

  var seenMeta = (M && M.affEventsSeen) || {};
  var seenSave = (S && S.affEventsSeen) || {};
  var charNames = {shiori:'西園寺詩織', ibara:'華園棘薔薇'};
  NEW_CHARACTERS.forEach(function(c){ charNames[c.id] = c.name; });
  var events = allAffectionEvents();
  var seenCount = 0;
  var evHtml = '';
  events.forEach(function(ev){
    var seen = !!(seenMeta[ev.id] || seenSave[ev.id]);
    if(seen) seenCount++;
    var stage = stageDef(ev.stage);
    evHtml += '<div class="collection-item aff-event-item'+(seen?'':' locked')+'">'
          + '<img class="aff-event-icon" src="images/icons/affection.webp" alt="好感度イベント">'
          + '<div><div class="collection-badge">'+(seen?'☆ 解放済み':'？？？ 未解放')+'</div>'
          + '<div class="collection-name">'+ev.title+'</div>'
          + '<div class="collection-hint">'+(charNames[ev.char]||ev.char)+'の好感度が'+stage.threshold+'（'+stage.label+'）に到達すると発生'+(ev.joint?'（合同イベント）':'')+'</div></div></div>';
  });
  $('aff-event-list').innerHTML = evHtml;
  $('aff-event-count').textContent = '（'+seenCount+'／'+events.length+' 解放）';
  renderMemories();
  renderAchievements();
}

/* ============ セーブ書き出し／読み込み ============ */
function exportSaveText(){
  var payload = {v:1, save:S, meta:M};
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}
function importSaveText(text){
  try{
    var payload = JSON.parse(decodeURIComponent(escape(atob(text.trim()))));
    if(!payload || !payload.save || !payload.save.day) return false;
    S = normalizeState(payload.save);
    if(payload.meta && payload.meta.collection){ M = normalizeMeta(payload.meta); saveMeta(); }
    saveGame();
    return true;
  }catch(e){ return false; }
}


/* ============ v9 追加機能（デート・天気・内面・思い出・質問・目標・音・実績） ============ */

/* --- 天気 --- */
var WEATHERS = [
  {id:'sunny', label:'晴れ', mark:'晴', note:'中庭と屋上が気持ちいい'},
  {id:'cloudy', label:'曇り', mark:'曇', note:'穏やかな一日'},
  {id:'rain', label:'雨', mark:'雨', note:'中庭は控えめ、図書室が捗る'},
  {id:'wind', label:'風', mark:'風', note:'放送の声が遠くまで届く'}
];
function weatherForDay(day){
  var r = seededRand(day, 201 + ((S && S.loop) ? S.loop * 13 : 0));
  if(r < 0.45) return WEATHERS[0];
  if(r < 0.70) return WEATHERS[1];
  if(r < 0.90) return WEATHERS[2];
  return WEATHERS[3];
}

/* --- 内面パラメータ --- */
function innerStageLabel(charId){
  if(!S || !S.inner) return '';
  var v = charId === 'shiori' ? S.inner.pressure : S.inner.loneliness;
  if(charId === 'shiori'){
    return v >= 80 ? '限界が近い' : v >= 60 ? '張り詰めている' : v >= 35 ? '少し疲れている' : '落ち着いている';
  }
  return v >= 80 ? 'とても寂しそう' : v >= 60 ? '寂しそう' : v >= 35 ? '少し寂しそう' : '満たされている';
}
function markMet(charId, relief){
  if(!S) return;
  normalizeState(S);
  if(npcById(charId)){
    S.npcMetToday[charId] = true;
    if(charId === 'shizuka'){
      S.inner.pressure = clamp(S.inner.pressure - 6, 0, 100);
      S.inner.loneliness = clamp(S.inner.loneliness - 6, 0, 100);
    }
    return;
  }
  S.metToday[charId] = true;
  if(charId === 'shiori') S.inner.pressure = clamp(S.inner.pressure - (relief || 10), 0, 100);
  else S.inner.loneliness = clamp(S.inner.loneliness - (relief || 10), 0, 100);
}
function updateInnerForDay(){
  if(!S) return;
  normalizeState(S);
  if(S.metToday.shiori) S.inner.pressure = clamp(S.inner.pressure - 4, 0, 100);
  else S.inner.pressure = clamp(S.inner.pressure + 7, 0, 100);
  if(S.metToday.ibara) S.inner.loneliness = clamp(S.inner.loneliness - 4, 0, 100);
  else S.inner.loneliness = clamp(S.inner.loneliness + 8, 0, 100);
  if(npcAff('shizuka') >= 45){
    var relief = npcAff('shizuka') >= 75 ? 4 : 2;
    S.inner.pressure = clamp(S.inner.pressure - relief, 0, 100);
    S.inner.loneliness = clamp(S.inner.loneliness - relief, 0, 100);
  }
  S.metToday = {shiori:false, ibara:false};
  NEW_CHARACTERS.forEach(function(c){ S.npcMetToday[c.id] = false; });
}
function renderInner(){
  if(!S) return;
  normalizeState(S);
  $('inner-shiori-label').textContent = innerStageLabel('shiori') + '（' + S.inner.pressure + '）';
  $('inner-shiori-fill').style.width = S.inner.pressure + '%';
  $('inner-ibara-label').textContent = innerStageLabel('ibara') + '（' + S.inner.loneliness + '）';
  $('inner-ibara-fill').style.width = S.inner.loneliness + '%';
}
function innerEventLines(){
  if(!S || S.day < 3) return null;
  normalizeState(S);
  var charId = null;
  if(S.inner.pressure >= 80) charId = 'shiori';
  else if(S.inner.loneliness >= 80) charId = 'ibara';
  if(!charId) return null;
  if(S.innerEventChar === charId && S.day - S.innerEventDay < 5) return null;
  S.innerEventDay = S.day;
  S.innerEventChar = charId;
  saveGame();
  sfx('event');
  if(charId === 'shiori'){
    addMemory('inner', '張り詰めた詩織', 'プレッシャーが限界に近い詩織を気遣った。', '');
    return {bg:'council', lines:[
      LN('朝の廊下。詩織の手元が、ほんの少し震えている。完璧な笑顔の裏で、限界が近づいているようだ。','sad'),
      LS('sad','……{name}。大丈夫よ、私は平気。西園寺詩織が弱音を吐くわけには……。'),
      choiceLine('詩織が無理に笑っている。どうする？','sad',null,[
        {label:'「今日は僕が代わりにやる。詩織は休んで」', effects:{affS:3, fatigue:6},
         onChoose:function(){ markMet('shiori', 35); saveGame(); },
         lines:[LS('surprise','……あなたって人は。……ありがとう、{name}。少しだけ、甘えさせてもらうわ。'),
                LN('詩織は深く息をついて、肩の力を抜いた。','smile')]},
        {label:'「一緒に紅茶を飲もう」', effects:{affS:2, fatigue:-5},
         onChoose:function(){ markMet('shiori', 28); saveGame(); },
         lines:[LS('smile','……そうね。あなたの淹れる紅茶なら、少し落ち着ける気がするわ。')]},
        {label:'「無理しないでね」と声だけかける', effects:{affS:1},
         onChoose:function(){ markMet('shiori', 12); saveGame(); },
         lines:[LS('normal','……ええ、ありがとう。心配してくれる人がいるだけで、少し楽になるのね。')]}
      ])
    ]};
  }
  addMemory('inner', '寂しそうな棘薔薇', 'さみしさが限界に近い棘薔薇に寄り添った。', '');
  return {bg:'courtyard', lines:[
    LN('朝の中庭。棘薔薇がベンチに座って、ぼんやり薔薇を眺めている。いつもの輝きが、少しだけ曇っていた。',null,'sad'),
    LI('sad','あ、{name}。……ふふ、ボクとしたことが。なんだか今日は、誰かに会いたくてね。'),
    choiceLine('棘薔薇が寂しそうに笑っている。どうする？',null,'sad',[
      {label:'隣に座って、しばらく一緒にいる', effects:{affI:3, fatigue:-5},
       onChoose:function(){ markMet('ibara', 35); saveGame(); },
       lines:[LI('surprise','……{name}。ありがとう。君が隣にいるだけで、心が温かくなるよ。'),
              LN('棘薔薇は安心したように目を閉じた。風が薔薇の香りを運んでくる。',null,'normal')]},
      {label:'「放課後、お菓子を食べに行こう」', effects:{affI:2, coin:-60},
       onChoose:function(){ markMet('ibara', 28); saveGame(); },
       lines:[LI('kime','Oh Beautiful!!!! 甘いものと{name}、最高の組み合わせだね！ 約束だよ！')]},
      {label:'「リボン、結び直そうか」', effects:{affI:2, bond:2},
       onChoose:function(){ markMet('ibara', 30); saveGame(); },
       lines:[LI('normal','……お願い。君に結んでもらうと、落ち着くんだ。ありがとう、{name}。')]}
    ])
  ]};
}

/* --- 思い出ログ --- */
function escapeHtml(t){
  return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function linesToText(lines){
  if(!lines) return '';
  return lines.map(function(l){
    var who = l.who === 'shiori' ? '西園寺詩織：' : l.who === 'ibara' ? '華園棘薔薇：'
            : npcById(l.who) ? npcById(l.who).name + '：'
            : l.who === 'player' ? (S ? S.name : '転入生') + '：' : '';
    return who + (l.text || '');
  }).filter(function(t){ return t.trim(); }).join('\n')
    .replace(/\{name\}/g, S ? S.name : '転入生');
}
function addMemory(type, title, summary, body){
  if(!M) return;
  normalizeMeta(M);
  var loop = S ? (S.loop || 1) : (M.loops + 1);
  var day = S ? S.day : 0;
  var id = type + '-' + loop + '-' + day + '-' + title;
  for(var i=0;i<M.memories.length;i++) if(M.memories[i].id === id) return;
  M.memories.push({id:id, loop:loop, day:day,
    date: day ? dateOfDay(day).label : '', type:type, title:title,
    summary:summary || '', body:body || ''});
  while(M.memories.length > 150) M.memories.shift();
  saveMeta();
}
function renderMemories(){
  var list = (M && M.memories) ? M.memories.slice().reverse() : [];
  $('memory-count').textContent = '（' + list.length + '件）';
  if(!list.length){
    $('memory-list').innerHTML = '<p class="empty-note">まだ思い出がない。学園生活を進めると、ここに記録されていくよ。</p>';
    return;
  }
  $('memory-list').innerHTML = list.map(function(m){
    return '<details class="memory-item"><summary>'
      + '<span class="memory-date">' + escapeHtml(m.loop + '周目 ' + (m.date || '')) + '</span>'
      + '<span class="memory-title">' + escapeHtml(m.title) + '</span></summary>'
      + '<p class="memory-summary">' + escapeHtml(m.summary) + '</p>'
      + (m.body ? '<p class="memory-body">' + escapeHtml(m.body).replace(/\n/g,'<br>') + '</p>' : '')
      + '</details>';
  }).join('');
}

/* --- 実績・称号 --- */
var ACHIEVEMENTS = [
  {id:'first_date', title:'初めてのデート', hint:'デートに1回行く',
   check:function(){ return M.counters.dates >= 1; }},
  {id:'date_master', title:'デートマスター', hint:'デートに4回行く',
   check:function(){ return M.counters.dates >= 4; }},
  {id:'quiz_win', title:'詩織超え', hint:'小テストで詩織の点数を超える',
   check:function(){ return M.counters.quizWins >= 1; }},
  {id:'sleep10', title:'居眠りの達人', hint:'授業で居眠りを10回する',
   check:function(){ return M.counters.sleepLessons >= 10; }},
  {id:'streak15', title:'真面目な転入生', hint:'授業の集中ストリーク15日',
   check:function(){ return S && (S.lessonStreak || 0) >= 15; }},
  {id:'aff_all', title:'心の扉を開く者', hint:'好感度イベントを全6本見る',
   check:function(){ return Object.keys(M.affEventsSeen || {}).length >= 6; }},
  {id:'gift10', title:'贈り物の達人', hint:'プレゼントを10回渡す',
   check:function(){ return M.counters.gifts >= 10; }},
  {id:'true_ending', title:'2人と一緒に、明日へ', hint:'真エンディングに到達する',
   check:function(){ return !!M.collection.both; }},
  {id:'ending4', title:'物語の収集家', hint:'エンディングを4種解放する',
   check:function(){ return Object.keys(M.collection || {}).length >= 4; }},
  {id:'rich', title:'薔薇コイン長者', hint:'薔薇コインを2000枚持つ',
   check:function(){ return S && S.coin >= 2000; }},
  {id:'popular', title:'学園の人気者', hint:'人気を150以上にする',
   check:function(){ return S && S.stats.popularity >= 150; }},
  {id:'scholar150', title:'努力の天才', hint:'知識を180以上にする',
   check:function(){ return S && S.stats.knowledge >= 180; }},
  {id:'bond70', title:'ライバルの架け橋', hint:'2人の絆を70以上にする',
   check:function(){ return S && S.bond >= 70; }},
  {id:'random10', title:'学園の日常通', hint:'ランダムイベントを10回経験する',
   check:function(){ return M.counters.randomEvents >= 10; }},
  {id:'question_all', title:'2人の理解者', hint:'質問コーナーの質問を全12問聞く',
   check:function(){ return Object.keys(M.questionsSeen || {}).length >= 12; }},
  {id:'best_friends', title:'親友の証', hint:'詩織と棘薔薇、両方の好感度を75以上にする',
   check:function(){ return S && S.aff.shiori >= 75 && S.aff.ibara >= 75; }},
  {id:'npc_friend', title:'新しい出会い', hint:'新キャラの誰かと友人（好感度45）になる',
   check:function(){ return S && NEW_CHARACTERS.some(function(c){ return npcAff(c.id) >= 45; }); }},
  {id:'npc_all_friends', title:'学園の顔なじみ', hint:'新キャラ6人全員と友人（好感度45）になる',
   check:function(){ return S && NEW_CHARACTERS.every(function(c){ return npcAff(c.id) >= 45; }); }},
  {id:'npc_best', title:'特別な絆', hint:'新キャラの誰かと親友（好感度75）になる',
   check:function(){ return S && NEW_CHARACTERS.some(function(c){ return npcAff(c.id) >= 75; }); }},
  {id:'npc_events', title:'みんなの物語', hint:'好感度イベントと合同イベントを合計24本見る',
   check:function(){ return Object.keys(M.affEventsSeen || {}).length >= 24; }},
  {id:'npc_questions', title:'学園の理解者', hint:'質問コーナーの質問を全48問聞く',
   check:function(){ return Object.keys(M.questionsSeen || {}).length >= 48; }},
  {id:'npc_ending', title:'新しい結末', hint:'新キャラの専用エンディングに到達する',
   check:function(){ return NEW_CHARACTERS.some(function(c){ return !!(M.collection && M.collection[c.id]); }); }}
];
var checkingAchievements = false;
function checkAchievements(){
  if(!M || checkingAchievements) return;
  normalizeMeta(M);
  checkingAchievements = true;
  var newly = [];
  ACHIEVEMENTS.forEach(function(a){
    if(M.achievements[a.id]) return;
    var ok = false;
    try{ ok = !!a.check(); }catch(e){ ok = false; }
    if(ok){ M.achievements[a.id] = true; newly.push(a); }
  });
  checkingAchievements = false;
  if(newly.length){
    saveMeta();
    sfx('achievement');
    toast('☆ 実績解放：「' + newly[0].title + '」' + (newly.length > 1 ? ' ほか' + (newly.length - 1) + '件' : ''));
  }
}
function renderAchievements(){
  var unlocked = 0;
  var html = ACHIEVEMENTS.map(function(a){
    var got = !!(M && M.achievements && M.achievements[a.id]);
    if(got) unlocked++;
    return '<div class="collection-item aff-event-item' + (got ? '' : ' locked') + '">'
      + '<img class="aff-event-icon" src="images/icons/ending.webp" alt="実績">'
      + '<div><div class="collection-badge">' + (got ? '☆ 解放済み' : '？？？ 未解放') + '</div>'
      + '<div class="collection-name">' + (got ? escapeHtml(a.title) : '？？？？？') + '</div>'
      + '<div class="collection-hint">条件：' + escapeHtml(a.hint) + '</div></div></div>';
  }).join('');
  $('achievement-list').innerHTML = html;
  $('achievement-count').textContent = '（' + unlocked + '／' + ACHIEVEMENTS.length + ' 解放）';
}

/* --- 目標表示 --- */
function goalItems(){
  if(!S || !S.route) return [];
  if(S.route === 'both') return [
    {label:'詩織の好感度', current:S.aff.shiori, target:90},
    {label:'棘薔薇の好感度', current:S.aff.ibara, target:90},
    {label:'2人の絆', current:S.bond, target:70}];
  if(S.route === 'council') return [
    {label:'知識（学界の権威者）', current:S.stats.knowledge, target:240},
    {label:'思考（学界の権威者）', current:S.stats.thinking, target:190},
    {label:'詩織の好感度（寄り添い）', current:S.aff.shiori, target:90}];
  return [
    {label:'人気（学園のアイドル）', current:S.stats.popularity, target:250},
    {label:'棘薔薇の好感度（寄り添い）', current:S.aff.ibara, target:90}];
}
function goalProgressHtml(){
  var items = goalItems();
  if(!items.length) return '';
  var title = S.route === 'both' ? '真エンディング「2人と一緒に、明日へ」まで'
            : S.route === 'council' ? '目標の結末まで' : '目標の結末まで';
  return '<div class="goal-progress"><div class="goal-progress-title">✧ ' + title + '</div>'
    + items.map(function(g){
        var left = Math.max(0, g.target - g.current);
        return '<div class="goal-row"><span>' + escapeHtml(g.label) + '</span>'
          + '<span>' + g.current + '／' + g.target + '　'
          + (left > 0 ? '<b>あと' + left + '</b>' : '<b class="goal-done">☆達成</b>')
          + '</span></div>';
      }).join('')
    + '</div>';
}
function renderGoalLine(){
  var el = $('home-goal');
  var items = goalItems();
  if(!items.length){ el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  var head = S.route === 'both' ? '真エンディングまで：' : '目標まで：';
  el.innerHTML = '✧ ' + head + items.map(function(g){
    var left = Math.max(0, g.target - g.current);
    return escapeHtml(g.label.replace(/（.*?）/,'')) + (left > 0 ? 'あと' + left : '☆達成');
  }).join(' ／ ');
}

/* --- 休日デート --- */
var DATE_DAYS = [6, 13, 20, 27, 34, 41];
function isDateDay(day){ return DATE_DAYS.indexOf(day) >= 0; }
function renderDateBox(){
  var box = $('date-box');
  if(!S || !isDateDay(S.day)){ box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  if(S.dateDoneDay === S.day){
    box.innerHTML = '<div class="date-box-title">✧ 今日はデートの日（済み）</div>'
      + '<p class="date-box-text">今日の放課後は、もう予定が終わった。あとはゆっくり過ごそう。</p>';
    return;
  }
  box.innerHTML = '<div class="date-box-title">✧ 今日はデートの日 ✧</div>'
    + '<p class="date-box-text">放課後、詩織か棘薔薇を誘って出かけられるよ（今日の行動の代わりになる）。'
    + '誘わずに休むこともできる。</p>'
    + '<button id="btn-date" class="btn btn-crimson btn-big">デートに誘う ▸</button>';
  $('btn-date').addEventListener('click', startDate);
}
function dateSweetLine(charId){
  var aff = S.aff[charId];
  if(charId === 'shiori'){
    if(aff >= 75) return LS('smile','{name}と2人で出かけるなんて……。ふふ、今日は完璧な予定表を忘れて、あなたとの時間を楽しむわ。');
    if(aff >= 45) return LS('smile','誘ってくれてありがとう、{name}。あなたとの時間は、私の息抜きなの。');
    if(aff >= 20) return LS('normal','デート……ですか。まあ、あなたの誘いなら、付き合ってあげるわ。');
    return LS('surprise','え、私を誘うの？ ……仕方ないわね。少しだけ付き合ってあげる。');
  }
  if(aff >= 75) return LI('kime','Oh Beautiful!!!! {name}とデートだなんて、最高の一日になる予感しかしないよ！');
  if(aff >= 45) return LI('normal','誘ってくれて嬉しいよ、{name}。今日はボクを独占していいからね。');
  if(aff >= 20) return LI('normal','デートのお誘いかい？ ふふ、いいよ。{name}と出かけるの、楽しみだな。');
  return LI('surprise','ボクを誘ってくれるのかい？ Oh Beautiful!!!! 喜んで付き合うよ、{name}。');
}
function dateDestinations(charId){
  function dest(label, bg, effects, introLines, replyLabel, replyLine){
    var affKey = charId === 'shiori' ? 'affS' : 'affI';
    var e1 = {}; e1[affKey] = 2;
    var e2 = {}; e2[affKey] = 1;
    return {label:label, effects:effects,
      onChoose:function(){
        S.dateDoneDay = S.day;
        S.pendingAdvance = true;
        M.counters.dates++;
        markMet(charId, 25);
        addMemory('date', (charId==='shiori'?'詩織':'棘薔薇') + 'とデート',
          (charId==='shiori'?'西園寺詩織':'華園棘薔薇') + 'と「' + label + '」へ出かけた。',
          linesToText(introLines));
        saveGame(); saveMeta();
        checkAchievements();
      },
      lines:function(){
        var lines = introLines.slice();
        if(lines[0]) lines[0].bg = bg;
        lines.push(choiceLine('どう声をかける？',
          charId === 'shiori' ? 'smile' : null,
          charId === 'ibara' ? 'kime' : null, [
          {label:'「' + replyLabel + '」', effects:e1, lines:[replyLine]},
          {label:'「今日は誘ってよかった」', effects:e2, lines:[
            charId === 'shiori'
              ? LS('smile','ふふ、私もよ、{name}。また誘ってちょうだいね。')
              : LI('kime','Oh Beautiful!!!! ボクもだよ、{name}。また誘ってね。')]}
        ]));
        lines.push(LN('夕焼けの帰り道。今日の思い出が、胸の中で静かに輝いている。',
          charId === 'shiori' ? 'smile' : null,
          charId === 'ibara' ? 'normal' : null));
        return lines;
      }};
  }
  if(charId === 'shiori') return [
    dest('本屋で一緒に本を選ぶ（コイン-80）', 'library',
      {knowledge:6, thinking:4, affS:6, coin:-80, fatigue:6},
      [LN('駅前の大きな本屋。詩織は新刊コーナーで目を輝かせている。','smile'),
       LS('smile','この本、ずっと読みたかったの。{name}はどんな本が好き？ 教えてちょうだい。')],
      '詩織の好きな本、僕も読んでみたい',
      LS('surprise','……本当？ じゃあ、貸してあげる。感想を聞かせてね、{name}。')),
    dest('カフェで紅茶とケーキ（コイン-120）', 'courtyard',
      {affS:8, bond:2, coin:-120, fatigue:-10},
      [LN('薔薇の香るカフェ。詩織が紅茶の温度を確かめて、満足そうに頷いた。','smile'),
       LS('smile','ここの紅茶は完璧ね。……{name}と飲むから、余計に美味しいのかしら。')],
      '詩織と飲む紅茶は特別だよ',
      LS('surprise','……っ。そういうこと、さらっと言うのね。……ありがとう、{name}。')),
    dest('美術館で名画を巡る（コイン-100）', 'library',
      {art:6, thinking:2, affS:7, coin:-100, fatigue:4},
      [LN('静かな美術館。詩織は一枚の絵の前で、長く立ち止まっていた。','normal'),
       LS('normal','この絵の構図、完璧なのにどこか寂しいの。……あなたはどう感じる、{name}？')],
      '寂しさも含めて、美しいと思う',
      LS('smile','……ふふ、あなたらしい答えね。私も、そう思うわ。'))
  ];
  return [
    dest('スイーツ店で甘いもの巡り（コイン-100）', 'courtyard',
      {affI:8, coin:-100, fatigue:-8},
      [LN('人気のスイーツ店。棘薔薇はショーケースの前で子供みたいに目を輝かせている。',null,'kime'),
       LI('kime','見て、{name}！ 季節限定の薔薇パフェだよ。半分こしよう！')],
      '棘薔薇の笑顔が一番甘いよ',
      LI('surprise','……{name}。Oh Beautiful!!!! 君の言葉の方が、ずっと甘いよ。')),
    dest('劇場で舞台を観る（コイン-150）', 'theatre',
      {art:7, popularity:4, affI:7, coin:-150, fatigue:6},
      [LN('本物の劇場。幕が上がると、棘薔薇は身を乗り出して舞台を見つめた。',null,'serious'),
       LI('serious','あの役者の間……すごい。ボクも、あんな演技がしたい。{name}、見ていてね。')],
      '棘薔薇の舞台も負けてないよ',
      LI('kime','Oh Beautiful!!!! {name}にそう言われると、自信が湧いてくるよ！')),
    dest('商店街をぶらぶら歩く（コイン-80）', 'baito',
      {popularity:6, affI:7, coin:-80, fatigue:4},
      [LN('賑やかな商店街。棘薔薇は屋台や雑貨屋を次々に覗いて回っている。',null,'normal'),
       LI('normal','{name}、あの店の薔薇の髪飾り、ボクに似合うと思う？ 正直に言ってね。')],
      '絶対に似合う。プレゼントするよ',
      LI('surprise','え、本当に？ ……ありがとう、{name}。大切にするよ。'))
  ];
}
function startDate(){
  if(dialogOpen || !S || S.finished) return;
  if(S.dateDoneDay === S.day) return;
  sfx('event');
  var w = weatherForDay(S.day);
  var lines = [
    LN('放課後。今日は' + w.label + '。誰を誘って出かけようか。','normal','normal'),
    choiceLine('誰をデートに誘う？（今日の行動の代わりになるよ）','normal','normal',[
      {label:'西園寺詩織を誘う', icon:'route_shiori', lines:function(){
        return [dateSweetLine('shiori'),
          choiceLine('詩織とどこへ行く？','smile',null, dateDestinations('shiori'))];
      }},
      {label:'華園棘薔薇を誘う', icon:'route_ibara', lines:function(){
        return [dateSweetLine('ibara'),
          choiceLine('棘薔薇とどこへ行く？',null,'kime', dateDestinations('ibara'))];
      }},
      {label:'今日は誘わず、ゆっくり休む', icon:'rest', effects:{fatigue:-40},
       onChoose:function(){
         S.dateDoneDay = S.day;
         S.pendingAdvance = true;
         saveGame();
       },
       lines:[LN('今日は寮でゆっくり休んだ。明日の自分に、少しだけ余裕をプレゼント。')]}
    ])
  ];
  playDialog(lines, function(){ runAffectionEvents(advanceDay, 2); }, 'courtyard');
}

/* --- ランダムイベント --- */
var RANDOM_EVENTS = [
  {id:'umbrella', title:'相合傘', cond:function(a,w){ return w === 'rain'; },
   build:function(){ return {summary:'雨の帰り道、相合傘をした。', line:choiceLine(
     '帰り道、急な雨。傘を忘れた詩織と棘薔薇が、軒下で困っている。どうする？','sad','sad',[
     {label:'3人で相合傘をして帰る', effects:{affS:2, affI:2, bond:3}, lines:[
       LS('surprise','3人で一つの傘なんて……。でも、なんだか温かいわね。','normal'),
       LI('normal','ふふ、肩が濡れるのも悪くないね、{name}。','smile')]},
     {label:'傘を貸して、自分は走って帰る', effects:{affS:2, affI:2, fatigue:6}, lines:[
       LS('surprise','{name}……！ 風邪を引かないでちょうだいね。','surprise'),
       LI('surprise','Oh Beautiful!!!! 君は本当に優しいね。','surprise')]}
   ])}; }},
  {id:'ribbon_wind', title:'風に飛ぶリボン', cond:function(a,w){ return w === 'wind'; },
   build:function(){ return {summary:'風で飛んだ棘薔薇のリボンを追いかけた。', line:choiceLine(
     '強い風が吹いて、棘薔薇の黒リボンが緩んで飛びそうになった！',null,'surprise',[
     {label:'咄嗟にリボンを掴む', effects:{affI:3, popularity:2}, lines:[
       LI('surprise','助かったよ、{name}！ 大切なリボンなんだ。本当にありがとう。')]},
     {label:'結び直してあげる', effects:{affI:3, bond:2}, lines:[
       LI('normal','……君に結んでもらうと、落ち着くんだ。ありがとう、{name}。')]}
   ])}; }},
  {id:'shop_new', title:'購買部の新商品', cond:function(a){ return a === 'baito' || a === 'courtyard'; },
   build:function(){ return {summary:'購買部の新商品を試食した。', line:choiceLine(
     '購買部で新商品の薔薇ジャムパンの試食を配っていた。どうする？',null,'normal',[
     {label:'棘薔薇の分も買っていく', effects:{affI:2, coin:-50, fatigue:-5}, lines:[
       LI('kime','Oh Beautiful!!!! 新商品だ！ {name}、君はボクの好みをよくわかってるね。')]},
     {label:'自分で味わって感想を伝える', effects:{popularity:3, fatigue:-5}, lines:[
       LN('甘酸っぱい薔薇ジャムが絶品だった。感想を伝えると、店員さんが嬉しそうに笑った。')]}
   ])}; }},
  {id:'lost_item', title:'落とし物', cond:function(){ return true; },
   build:function(){ return {summary:'落とし物を届けて感謝された。', line:choiceLine(
     '廊下に可愛いハンカチが落ちている。どうする？','normal',null,[
     {label:'生徒会室に届ける', effects:{affS:2, popularity:3}, lines:[
       LS('smile','落とし物の管理まで完璧ね、{name}。持ち主も喜ぶわ。')]},
     {label:'持ち主を探して回る', effects:{popularity:4, fatigue:4}, lines:[
       LN('後輩の女の子が「ありがとうございます！」と深く頭を下げた。いいことをした気分だ。')]}
   ])}; }},
  {id:'cat', title:'中庭の猫', cond:function(a){ return a === 'courtyard' || a === 'rooftop'; },
   build:function(){ return {summary:'中庭で猫と戯れた。', line:choiceLine(
     '薔薇の茂みから、白い猫がひょっこり顔を出した。',null,'normal',[
     {label:'そっと手を伸ばして撫でる', effects:{fatigue:-10, affI:1}, lines:[
       LI('normal','ふふ、猫にも好かれるんだね、{name}。ボクも撫でたいな。'),
       LN('猫は喉を鳴らして、しばらく離れなかった。')]},
     {label:'棘薔薇を呼んで一緒に見る', effects:{affI:2, bond:1}, lines:[
       LI('kime','Oh Beautiful!!!! 白い猫と薔薇、絵になるね。{name}、呼んでくれてありがとう。')]}
   ])}; }},
  {id:'evening_shower', title:'夕立', cond:function(a,w){ return w === 'rain' || w === 'cloudy'; },
   build:function(){ return {summary:'夕立を雨宿りして眺めた。', line:choiceLine(
     '突然の夕立。校舎の軒下で雨宿りをすることになった。','normal','normal',[
     {label:'雨音を聞きながら、ぼんやりする', effects:{fatigue:-12, thinking:2}, lines:[
       LN('雨の匂いと、遠くの雷。たまには何もしない時間も悪くない。')]},
     {label:'雨が上がるまで勉強する', effects:{knowledge:4, fatigue:3}, lines:[
       LS('smile','雨宿りの時間まで勉強なんて、見直したわ、{name}。')]}
   ])}; }},
  {id:'broadcast_call', title:'放送の呼び出し', cond:function(a){ return a === 'broadcast' || a === 'council'; },
   build:function(){ return {summary:'校内放送で名前を呼ばれた。', line:choiceLine(
     '校内放送で「転入生の{name}さん、放送室まで」と呼ばれた。','surprise','surprise',[
     {label:'急いで放送室へ行く', effects:{popularity:4, fatigue:3}, lines:[
       LN('創立祭の宣伝原稿の相談だった。頼りにされているらしい。')]},
     {label:'詩織と棘薔薇に相談してから行く', effects:{bond:3, popularity:2}, lines:[
       LS('normal','放送の原稿なら、私が添削してあげる。','normal'),
       LI('normal','ボクは声の出し方を教えるよ。3人で作ろう、{name}。','smile')]}
   ])}; }},
  {id:'bookmark', title:'古い栞', cond:function(a){ return a === 'library'; },
   build:function(){ return {summary:'図書室で古い栞を見つけた。', line:choiceLine(
     '借りた本の間から、薔薇の押し花の栞が出てきた。','normal',null,[
     {label:'詩織に見せる', effects:{affS:2, knowledge:2}, lines:[
       LS('surprise','まあ、素敵な栞。昔の生徒の忘れ物かしら。……大切に保管しましょう。')]},
     {label:'そっと本に戻しておく', effects:{thinking:3}, lines:[
       LN('誰かの思い出は、そのまま本の中に。少しだけ、物語の続きを想像した。')]}
   ])}; }},
  {id:'prop', title:'舞台の小道具', cond:function(a){ return a === 'theatre'; },
   build:function(){ return {summary:'演劇部の小道具作りを手伝った。', line:choiceLine(
     '演劇部の小道具の薔薇が壊れてしまった。棘薔薇が困っている。',null,'sad',[
     {label:'一緒に修理する', effects:{affI:2, art:3}, lines:[
       LI('kime','Oh Beautiful!!!! 直ったよ、{name}！ 君の手先の器用さ、舞台でも活きるね。')]},
     {label:'もっと綺麗に作り直す提案をする', effects:{art:4, popularity:2}, lines:[
       LI('surprise','作り直す……？ ふふ、いいね。ボクの舞台は、常に最高を目指すんだ。')]}
   ])}; }},
  {id:'document', title:'書類の山', cond:function(a){ return a === 'council'; },
   build:function(){ return {summary:'生徒会の書類の山を片付けた。', line:choiceLine(
     '生徒会室の書類が山積みになっている。詩織は会議で不在だ。','normal',null,[
     {label:'勝手に分類して片付けておく', effects:{affS:3, thinking:3, fatigue:5}, lines:[
       LS('surprise','……書類が全部片付いてる。{name}、あなたがやってくれたのね。ありがとう。')]},
     {label:'詩織の帰りを待って一緒にやる', effects:{affS:2, knowledge:2}, lines:[
       LS('smile','待っていてくれたのね。一緒にやれば、半分の時間で終わるわ。')]}
   ])}; }},
  {id:'sunset', title:'屋上の夕日', cond:function(a){ return a === 'rooftop'; },
   build:function(){ return {summary:'屋上で夕日を眺めた。', line:choiceLine(
     '屋上から見る夕日が、学園全体を薔薇色に染めている。','smile','normal',[
     {label:'3人で静かに眺める', effects:{bond:4, fatigue:-8}, lines:[
       LS('smile','……綺麗ね。こんな時間、大切にしたいわ。','normal'),
       LI('normal','Oh Beautiful!!!! 今日の夕日は、君たちと見るから特別だね。','smile')]},
     {label:'写真に撮って2人に送る', effects:{popularity:3, bond:2}, lines:[
       LN('夕日の写真は、2人のスマホの待ち受けになったらしい。','smile','kime')]}
   ])}; }},
  {id:'herb_tea', title:'保健室のハーブティー', cond:function(a){ return a === 'rest'; },
   build:function(){ return {summary:'保健室でハーブティーをご馳走になった。', line:choiceLine(
     '保健室の前を通ると、甘いハーブの香りがした。',null,null,[
     {label:'一杯ご馳走になる', effects:{fatigue:-15}, lines:[
       LN('温かいハーブティーで、心までほぐれていく。先生の優しさが染みた。')]},
     {label:'詩織と棘薔薇の分ももらう', effects:{affS:1, affI:1, bond:2, fatigue:-8}, lines:[
       LS('smile','あら、ハーブティー？ ……ありがとう、{name}。気が利くわね。','normal'),
       LI('normal','ボクの分まで！ Oh Beautiful!!!! 君は本当に優しいね。','smile')]}
   ])}; }},
  {id:'found_coin', title:'薔薇コイン発見', cond:function(){ return true; },
   build:function(){ return {summary:'道端で薔薇コインを見つけた。', line:choiceLine(
     '道端でキラリと光るものを見つけた。薔薇コインだ。',null,null,[
     {label:'落とし物として届ける', effects:{popularity:3, coin:30}, lines:[
       LN('届け出たら、持ち主が見つからず謝礼として一部をもらった。正直者は報われる。')]},
     {label:'購買部の募金箱に入れる', effects:{popularity:4}, lines:[
       LN('創立祭の募金箱にコインを入れた。誰かの笑顔につながりますように。')]}
   ])}; }},
  {id:'poster_peel', title:'剥がれたポスター', cond:function(a){ return a === 'broadcast' || a === 'baito'; },
   build:function(){ return {summary:'剥がれかけたポスターを直した。', line:choiceLine(
     '創立祭のポスターが剥がれかけている。',null,'normal',[
     {label:'きれいに貼り直す', effects:{popularity:3, art:2}, lines:[
       LI('normal','ふふ、貼り直してくれたんだね。ポスターも喜んでいるよ、{name}。')]},
     {label:'もっと目立つ場所に貼り替える', effects:{popularity:5, fatigue:3}, lines:[
       LN('正門の横に貼り替えたら、登校する生徒みんなの目に留まるようになった。')]}
   ])}; }}
];
function maybeRandomEvent(actionId){
  if(!S || S.day <= 1) return null;
  if(seededRand(S.day, 301) >= 0.38) return null;
  var w = weatherForDay(S.day).id;
  var pool = RANDOM_EVENTS.filter(function(ev){ return ev.cond(actionId, w); });
  if(!pool.length) return null;
  var idx = Math.floor(seededRand(S.day, 307) * pool.length) % pool.length;
  var ev = pool[idx];
  if(ev.id === S.lastRandomId && pool.length > 1) ev = pool[(idx + 1) % pool.length];
  var built = ev.build();
  var line = built.line;
  sfx('event');
  line.choice.forEach(function(opt){
    var orig = opt.onChoose;
    opt.onChoose = function(){
      if(orig) orig();
      S.lastRandomId = ev.id;
      M.counters.randomEvents++;
      addMemory('random', ev.title, built.summary, '');
      saveGame(); saveMeta();
      checkAchievements();
    };
  });
  return line;
}

/* --- 質問コーナー --- */
var QUESTIONS = {
  shiori: [
    {id:'q_shiori_1', threshold:0, q:'好きなものは？',
     lines:function(){ return [LS('normal','紅茶と、整った書類と、薔薇の香り。……あと、努力する人の姿かしら。あなたのことも、悪くないと思っているわよ。')]; }},
    {id:'q_shiori_2', threshold:20, q:'得意なことは？',
     lines:function(){ return [LS('smile','分析と計画よ。人の癖や変化を見抜くのも得意。……あなたの好みも、もう把握済みよ、{name}。')]; }},
    {id:'q_shiori_3', threshold:20, q:'苦手なものは？',
     lines:function(){ return [LS('sad','……予定外の出来事かしら。完璧な計画が崩れると、少し動揺してしまうの。でも最近は、あなたのおかげで柔らかくなった気がするわ。')]; }},
    {id:'q_shiori_4', threshold:45, q:'棘薔薇のことはどう思ってる？',
     lines:function(){ return [LS('angry','あの自由人は本当に……！ でも、実力は認めているわ。私のライバルは、あの子しかいないもの。……内緒よ、{name}。')]; }},
    {id:'q_shiori_5', threshold:45, q:'将来の夢は？',
     lines:function(){ return [LS('normal','西園寺家の名に恥じない人間になること。……でも最近は、自分のために生きたいとも思うの。あなたと話すと、そんな気持ちになるわ。')]; }},
    {id:'q_shiori_6', threshold:75, q:'秘密を教えて',
     lines:function(){ return [LS('sad','……メモの端に薔薇の絵を描くのが、私の秘密の楽しみ。知っているのは、あなただけよ、{name}。だから、ずっと隣にいてちょうだいね。')]; }}
  ],
  ibara: [
    {id:'q_ibara_1', threshold:0, q:'好きなものは？',
     lines:function(){ return [LI('kime','甘いものと、舞台の照明と、美しいもの全部！ もちろん、{name}のことも大好きだよ。')]; }},
    {id:'q_ibara_2', threshold:20, q:'得意なことは？',
     lines:function(){ return [LI('normal','演技と、人を笑顔にすることかな。あと、美しいものを見分ける目。{name}の輝きも、最初から見えていたよ。')]; }},
    {id:'q_ibara_3', threshold:20, q:'苦手なものは？',
     lines:function(){ return [LI('sad','リボンを結ぶことと、書類仕事。……あと、寂しい夜かな。だから、君がいてくれると嬉しいんだ。')]; }},
    {id:'q_ibara_4', threshold:45, q:'詩織のことはどう思ってる？',
     lines:function(){ return [LI('serious','詩織はボクのライバルで、理解者だよ。あの完璧さの裏の努力を、ボクは知っている。……でも、これは内緒だよ、{name}。')]; }},
    {id:'q_ibara_5', threshold:45, q:'将来の夢は？',
     lines:function(){ return [LI('kime','世界中の舞台に立つこと！ そして、母さんに「見ててね」って言える役者になることだよ。{name}は特等席で見ていてね。')]; }},
    {id:'q_ibara_6', threshold:75, q:'秘密を教えて',
     lines:function(){ return [LI('serious','……本当はね、見た目ばかり褒められるのが少し寂しかったんだ。でも、{name}は本当のボクを見てくれた。だから、君は特別なんだよ。')]; }}
  ]
};
NEW_CHARACTERS.forEach(function(c){
  var thresholds = [0,20,20,45,45,75];
  QUESTIONS[c.id] = c.questions.map(function(q, i){
    return {id:'q_' + c.id + '_' + (i + 1), threshold:thresholds[i], q:q[0],
      lines:function(){ return [LC(c.id, q[1])]; }};
  });
});
function renderQuestions(){
  var el = $('question-list');
  if(!el) return;
  if(!S){ el.innerHTML = '<p class="empty-note">ゲームを始めると質問できるよ。</p>'; return; }
  var html = '';
  var questionChars = [['shiori','西園寺詩織'],['ibara','華園棘薔薇']]
    .concat(NEW_CHARACTERS.map(function(c){ return [c.id, c.name]; }));
  questionChars.forEach(function(c){
    var affValue = (c[0] === 'shiori' || c[0] === 'ibara') ? S.aff[c[0]] : npcAff(c[0]);
    html += '<details class="question-group"><summary class="question-group-title">'
      + '<img class="icon icon-row" src="images/icons/affection.webp" alt="好感度">'
      + c[1] + 'への質問（好感度 ' + affValue + '）<span class="question-open-mark">開く ▸</span></summary>';
    QUESTIONS[c[0]].forEach(function(q){
      var unlocked = affValue >= q.threshold;
      var seen = !!(M.questionsSeen && M.questionsSeen[q.id]);
      html += '<button class="btn btn-ghost question-btn" data-question="' + q.id + '"'
        + (unlocked ? '' : ' disabled') + '>'
        + (unlocked ? escapeHtml(q.q) + (seen ? ' <span class="question-seen">☆聞いた</span>' : '')
                    : '？？？（好感度' + q.threshold + 'で解放）')
        + '</button>';
    });
    html += '</details>';
  });
  el.innerHTML = html;
  el.querySelectorAll('[data-question]').forEach(function(b){
    b.addEventListener('click', function(){ askQuestion(b.getAttribute('data-question')); });
  });
}
function askQuestion(id){
  if(dialogOpen || !S) return;
  var found = null, charId = null;
  Object.keys(QUESTIONS).forEach(function(c){
    QUESTIONS[c].forEach(function(q){ if(q.id === id){ found = q; charId = c; } });
  });
  var affValue = (charId === 'shiori' || charId === 'ibara') ? S.aff[charId] : npcAff(charId);
  if(!found || affValue < found.threshold) return;
  M.questionsSeen[found.id] = true;
  saveMeta();
  markMet(charId, 6);
  saveGame();
  checkAchievements();
  var lines = [LP(found.q,
    charId === 'shiori' ? 'normal' : null,
    charId === 'ibara' ? 'normal' : null)].concat(found.lines());
  playDialog(lines, function(){
    runAffectionEvents(function(){ renderStatus(); showScreen('status'); }, 2);
  }, charId === 'shiori' ? 'council' : charId === 'ibara' ? 'theatre'
     : (npcById(charId) ? npcById(charId).home : 'academy'));
}

/* --- 効果音とBGM（WebAudio合成） --- */
var audioCtx = null;
var bgmTimer = null;
var bgmStep = 0;
function ensureAudio(){
  if(!M || !M.soundOn) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  if(!AC) return;
  if(!audioCtx){
    try{ audioCtx = new AC(); }catch(e){ return; }
  }
  if(audioCtx.state === 'suspended') audioCtx.resume();
  startBgm();
}
function tone(freq, delay, dur, type, vol){
  if(!audioCtx || !M.soundOn) return;
  var t = audioCtx.currentTime + (delay || 0);
  var osc = audioCtx.createOscillator();
  var gain = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol || 0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}
function sfx(name){
  if(!audioCtx || !M || !M.soundOn) return;
  if(name === 'button'){ tone(880, 0, 0.08, 'sine', 0.04); }
  else if(name === 'affection'){ tone(1046.5, 0, 0.18, 'sine', 0.07); tone(1318.5, 0.09, 0.22, 'sine', 0.07); }
  else if(name === 'coin'){ tone(1568, 0, 0.10, 'square', 0.03); tone(2093, 0.07, 0.16, 'square', 0.03); }
  else if(name === 'correct'){ tone(784, 0, 0.14, 'sine', 0.08); tone(1046.5, 0.11, 0.22, 'sine', 0.08); }
  else if(name === 'wrong'){ tone(311, 0, 0.22, 'sine', 0.07); tone(233, 0.14, 0.28, 'sine', 0.07); }
  else if(name === 'event'){ tone(659.25, 0, 0.2, 'triangle', 0.08); tone(880, 0.13, 0.2, 'triangle', 0.08); tone(1174.7, 0.26, 0.32, 'triangle', 0.08); }
  else if(name === 'achievement'){ [523.25,659.25,784,1046.5].forEach(function(f,i){ tone(f, i*0.11, 0.3, 'triangle', 0.09); }); }
}
var BGM_MELODY = [523.25,587.33,659.25,783.99,659.25,587.33,523.25,440,
                  523.25,587.33,659.25,880,783.99,659.25,587.33,523.25];
var BGM_BASS = [261.63,220,174.61,196];
function startBgm(){
  if(!audioCtx || bgmTimer || !M.soundOn) return;
  bgmTimer = setInterval(function(){
    if(!M.soundOn) return;
    var f = BGM_MELODY[bgmStep % BGM_MELODY.length];
    tone(f, 0, 0.55, 'triangle', 0.035);
    if(bgmStep % 4 === 0){
      tone(BGM_BASS[Math.floor(bgmStep / 4) % BGM_BASS.length], 0, 1.6, 'sine', 0.045);
    }
    bgmStep++;
  }, 520);
}
function stopBgm(){
  if(bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; }
}
function updateSoundButton(){
  var dlgBtn = document.getElementById('dlg-sound');
  if(dlgBtn && M) dlgBtn.textContent = M.soundOn ? '音 ON' : '音 OFF';
  var b = $('btn-sound');
  if(!b) return;
  var on = !M || M.soundOn;
  b.textContent = on ? '音 ON' : '音 OFF';
  b.classList.toggle('muted', !on);
}
function toggleSound(){
  M.soundOn = !M.soundOn;
  saveMeta();
  updateSoundButton();
  if(M.soundOn){ ensureAudio(); sfx('button'); }
  else stopBgm();
}


/* ============ 画面遷移・初期化 ============ */
function showNameScreen(){
  var b = loopBonus();
  $('name-bonus').textContent = (b.stat>0 || b.coin>0)
    ? '思い出ポイントボーナス：初期ステータス全+'+b.stat+' ／ 薔薇コイン+'+b.coin+' ／ 好感度+'+b.aff
    : '';
  if(S && S.name) $('input-name').value = S.name === '転入生' ? '' : S.name;
  showScreen('name');
}
function continueGame(){
  S = loadGame();
  if(!S || S.finished){ renderTitle(); showScreen('title'); return; }
  if(S.pendingAdvance){ advanceDay(); return; }
  if(S.morningDoneDay === S.day){ goHome(); return; }
  morning();
}
function init(){
  probeNpcImages();
  renderTitle();
  updateSoundButton();
  $('btn-sound').addEventListener('click', toggleSound);
  document.addEventListener('click', function(e){
    ensureAudio();
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if(b && b.id !== 'btn-sound') sfx('button');
  });
  $('btn-newgame').addEventListener('click', showNameScreen);
  $('btn-continue').addEventListener('click', continueGame);
  $('btn-name-back').addEventListener('click', function(){ renderTitle(); showScreen('title'); });
  $('btn-start').addEventListener('click', function(){
    var name = $('input-name').value.trim() || '転入生';
    newGame(name);
    morning();
  });
  $('dialog-next').addEventListener('click', nextDialog);
  $('btn-shop').addEventListener('click', function(){ renderShop(); showScreen('shop'); });
  $('btn-save-entry').addEventListener('click', function(){
    switchTab('status');
    var sec = $('save-section');
    if(sec) setTimeout(function(){ sec.scrollIntoView({behavior:'smooth', block:'start'}); }, 60);
  });
  document.querySelectorAll('.tab-btn').forEach(function(b){
    b.addEventListener('click', function(){ switchTab(b.getAttribute('data-tab')); });
  });
  $('btn-calendar-toggle').addEventListener('click', function(){
    var wrap = $('calendar-wrap');
    var open = wrap.hidden;
    wrap.hidden = !open;
    $('btn-calendar-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
    $('calendar-toggle-mark').textContent = open ? '閉じる ▾' : '開く ▸';
  });
  /* 会話用操作バー */
  $('dlg-auto').addEventListener('click', function(){ dlgSetAuto(!dlgAuto); });
  $('dlg-skip').addEventListener('click', function(){ dlgSetSkip(!dlgSkip); });
  $('dlg-speed').addEventListener('click', function(){
    dlgSpeedIdx = (dlgSpeedIdx + 1) % DLG_SPEEDS.length;
    $('dlg-speed').textContent = '速度：' + DLG_SPEEDS[dlgSpeedIdx].label;
    dlgSchedule();
  });
  $('dlg-log').addEventListener('click', function(){
    dlgRenderLog();
    $('dialog-log').hidden = false;
    dlgStopTimers();
  });
  $('dlg-log-close').addEventListener('click', function(){
    $('dialog-log').hidden = true;
    dlgSchedule();
  });
  $('dlg-hide').addEventListener('click', function(){
    $('dialog').classList.add('ui-hidden');
  });
  $('dialog').addEventListener('click', function(e){
    if($('dialog').classList.contains('ui-hidden')){
      e.stopPropagation();
      $('dialog').classList.remove('ui-hidden');
    }
  }, true);
  $('dlg-sound').addEventListener('click', function(){ toggleSound(); });
  $('btn-collection').addEventListener('click', function(){
    collectionReturnTo = 'home'; renderCollection(); showScreen('collection');
  });
  $('btn-title-collection').addEventListener('click', function(){
    collectionReturnTo = 'title'; renderCollection(); showScreen('collection');
  });
  $('btn-ending-collection').addEventListener('click', function(){
    collectionReturnTo = 'ending'; renderCollection(); showScreen('collection');
  });
  $('btn-collection-back').addEventListener('click', function(){
    if(collectionReturnTo === 'home'){ currentTab = 'other'; renderHome(); showScreen('home'); }
    else if(collectionReturnTo === 'ending') showScreen('ending');
    else { renderTitle(); showScreen('title'); }
  });
  document.querySelectorAll('[data-back="home"]').forEach(function(b){
    b.addEventListener('click', function(){
      currentTab = b.getAttribute('data-back-tab') || 'home';
      renderHome(); showScreen('home');
    });
  });
  $('btn-next-loop').addEventListener('click', showNameScreen);
  $('btn-ending-title').addEventListener('click', function(){ renderTitle(); showScreen('title'); });
  $('btn-export').addEventListener('click', function(){
    $('save-text').value = exportSaveText();
    $('save-text').select();
    $('save-message').textContent = '書き出したよ。このテキストをメモしておいてね。';
    if(navigator.clipboard) navigator.clipboard.writeText($('save-text').value).catch(function(){});
  });
  $('btn-import').addEventListener('click', function(){
    if(importSaveText($('save-text').value)){
      $('save-message').textContent = '読み込んだよ。続きから再開します。';
      setTimeout(continueGame, 600);
    }else{
      $('save-message').textContent = '読み込めなかった。テキストが全部貼れているか確認してね。';
    }
  });
  $('btn-reset').addEventListener('click', function(){
    if(confirm('現在の周回を最初からやり直しますか？\n（エンディングコレクションと思い出ポイントは残ります）')){
      clearSave();
      S = null;
      renderTitle();
      showScreen('title');
      toast('最初からやり直せるようになったよ');
    }
  });
}
document.addEventListener('DOMContentLoaded', init);

/* デバッグ用（?debug=1 のときだけ有効。通常プレイには影響しない） */
if(/[?&]debug=1/.test(location.search)){
  window.__AD = {
    getState:function(){ return S; },
    getMeta:function(){ return M; },
    isDialogOpen:function(){ return dialogOpen; },
    newGame:function(name){ newGame(name||'テスト'); morning(); },
    chooseAction:chooseAction,
    nextDialog:nextDialog,
    chooseChoice:chooseDialogOption,
    buyItem:buyItem,
    useItem:useItem,
    exportSaveText:exportSaveText,
    importSaveText:importSaveText,
    determineEnding:function(){ return determineEnding().id; },
    charLocations:charLocations,
    selectPlace:selectPlace,
    presenceAt:presenceAt,
    dialogBg:function(){ return dialogBg; },
    affectionEvents:allAffectionEvents().map(function(e){ return e.id; }),
    queueAffectionEvents:queueAffectionEvents,
    runAffectionEvents:function(cb){ runAffectionEvents(cb||function(){}, 6); },
    dialogText:function(){ return document.getElementById('dialog-text').textContent; },
    subjectForDay:function(day){ return subjectForDay(day).name; },
    quizDays:QUIZ_DAYS.slice(),
    quizQuestions:function(day){ return quizQuestionsForDay(day).map(function(q){ return {q:q.q, answer:q.choices[q.answer]}; }); },
    quizPoolSize:QUIZ_POOL.length,
    endings:ENDINGS.map(function(e){ return e.id; }),
    weatherForDay:function(day){ return weatherForDay(day).id; },
    isDateDay:isDateDay,
    dateDays:DATE_DAYS.slice(),
    startDate:startDate,
    achievements:ACHIEVEMENTS.map(function(a){ return a.id; }),
    checkAchievements:checkAchievements,
    questions:function(){
      var out = {shiori:QUESTIONS.shiori.length, ibara:QUESTIONS.ibara.length};
      NEW_CHARACTERS.forEach(function(c){ out[c.id] = QUESTIONS[c.id].length; });
      return out;
    },
    newCharacters:NEW_CHARACTERS.map(function(c){ return c.id; }),
    npcAff:npcAff,
    npcLocations:npcLocations,
    renderNpcAffection:renderNpcAffection,
    randomEvents:RANDOM_EVENTS.map(function(e){ return e.id; }),
    goalItems:goalItems,
    renderCollection:renderCollection,
    renderStatus:renderStatus,
    goHome:goHome,
    switchTab:switchTab,
    currentTab:function(){ return currentTab; },
    dlgSetAuto:dlgSetAuto,
    dlgSetSkip:dlgSetSkip,
    dialogLog:function(){ return dialogLog.slice(); },
    morning:morning,
    afterMorning:afterMorning,
    askQuestion:askQuestion,
    addMemory:addMemory
  };
}
