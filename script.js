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
  fatigue:'疲労', coin:'薔薇コイン', affS:'詩織の好感度', affI:'棘薔薇の好感度', bond:'2人の絆'
};
var CHAR_IMAGES = {
  shiori:{normal:'images/shiori_normal.webp',angry:'images/shiori_angry.webp',
          surprise:'images/shiori_surprise.webp',sad:'images/shiori_sad.webp',smile:'images/shiori_smile.webp'},
  ibara:{normal:'images/ibara_normal.webp',kime:'images/ibara_kime.webp',
         surprise:'images/ibara_surprise.webp',serious:'images/ibara_serious.webp',sad:'images/ibara_sad.webp'}
};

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

var ROUTES = {
  council:{name:'生徒会ルート', short:'生徒会'},
  theatre:{name:'演劇部ルート', short:'演劇部'},
  both:{name:'両立ルート（難易度：高）', short:'両立'}
};
function routeName(){ return (S && S.route && ROUTES[S.route]) ? ROUTES[S.route].name : '未所属'; }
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
  {id:'sweets', name:'甘いお菓子詰め合わせ', price:120, desc:'棘薔薇へのプレゼントに。好感度+9',
   type:'gift', target:'ibara', effects:{affI:9}},
  {id:'tea', name:'高級紅茶', price:120, desc:'詩織へのプレゼントに。好感度+9',
   type:'gift', target:'shiori', effects:{affS:9}},
  {id:'rose', name:'薔薇の花束', price:500, desc:'どちらかへプレゼント。好感度+14 ／ 絆+4',
   type:'gift', target:'either', effects:{bond:4}, giftAmount:14},
  {id:'drink', name:'疲労回復ドリンク', price:150, desc:'飲むと疲労-45',
   type:'use', effects:{fatigue:-45}},
  {id:'reference', name:'難関参考書', price:300, desc:'読むと知識+16 ／ 思考+10',
   type:'use', effects:{knowledge:16,thinking:10}},
  {id:'score', name:'舞台の楽譜', price:300, desc:'読むと芸術+16 ／ 人気+10',
   type:'use', effects:{art:16,popularity:10}},
  {id:'poster', name:'宣伝ポスター一式', price:250, desc:'貼ると人気+22',
   type:'use', effects:{popularity:22}}
];

/* ============ 状態 ============ */
var S = null;   // 現在の周回の状態
var M = loadMeta(); // コレクション・周回・思い出ポイント
var dialogQueue = [];
var dialogOnDone = null;
var dialogOpen = false;
var collectionReturnTo = 'title';

function defaultMeta(){ return {collection:{}, loops:0, memoryPoints:0}; }
function loadMeta(){
  try{
    var raw = localStorage.getItem(META_KEY);
    if(raw){ var m = JSON.parse(raw); if(m && m.collection) return m; }
  }catch(e){}
  return defaultMeta();
}
function saveMeta(){ try{ localStorage.setItem(META_KEY, JSON.stringify(M)); }catch(e){} }
function saveGame(){ if(S){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} } }
function loadGame(){
  try{
    var raw = localStorage.getItem(SAVE_KEY);
    if(raw){ var s = JSON.parse(raw); if(s && s.day) return s; }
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
function showScreen(id){
  var screens = document.querySelectorAll('.screen');
  for(var i=0;i<screens.length;i++) screens[i].classList.remove('active');
  $('screen-'+id).classList.add('active');
  window.scrollTo(0,0);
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
    if(key === 'fatigue'){ S.fatigue = clamp(S.fatigue + v, 0, 100); }
    else if(key === 'coin'){ S.coin = Math.max(0, S.coin + applied); }
    else if(key === 'affS'){ S.aff.shiori = clamp(S.aff.shiori + applied, 0, 100); }
    else if(key === 'affI'){ S.aff.ibara = clamp(S.aff.ibara + applied, 0, 100); }
    else if(key === 'bond'){ S.bond = clamp(S.bond + applied, 0, 100); }
    else { S.stats[key] = Math.max(0, S.stats[key] + applied); }
    chips.push({label:EFFECT_LABELS[key] + (applied>=0?'+':'') + applied, minus:applied<0});
  }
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
  if(unlocked > 0) parts.push('エンディング '+unlocked+'／8 解放');
  $('title-meta').textContent = parts.join('　✧　');
}
function renderCalendar(){
  var html = '';
  for(var d=1; d<=TOTAL_DAYS; d++){
    var dt = dateOfDay(d);
    var cls = 'cal-cell';
    if(d < S.day) cls += ' past';
    if(d === S.day) cls += ' today';
    if(EVENT_DAYS[d]) cls += ' event';
    if(d === TOTAL_DAYS) cls += ' festival';
    html += '<div class="'+cls+'" title="'+dt.label+(EVENT_DAYS[d]?' '+EVENT_DAYS[d]:'')+'">'
          + '<span class="cal-d">'+dt.date+'</span>'+dt.month+'月</div>';
  }
  $('calendar').innerHTML = html;
}
function renderHome(){
  var dt = dateOfDay(S.day);
  $('home-date').textContent = dt.label;
  var left = TOTAL_DAYS - S.day;
  $('home-daycount').textContent = S.day+'日目 ／ '+(left>0 ? '創立祭まであと'+left+'日' : '今日は創立祭！');
  $('home-coin').textContent = S.coin;
  $('home-playername').textContent = S.name;
  $('home-loop').textContent = (S.loop > 1 ? S.loop+'周目　' : '') + (S.route ? routeName() : '');
  var ev = $('today-event');
  if(EVENT_DAYS[S.day]){
    ev.hidden = false;
    var evIcon = (S.day===14||S.day===35) ? 'exam' : (S.day===45 ? 'festival' : (S.day===28 ? 'popularity' : 'calendar'));
    ev.innerHTML = '<img class="icon icon-head" src="images/icons/'+evIcon+'.webp" alt="行事">☆ 今日の行事：'+EVENT_DAYS[S.day];
  }
  else ev.hidden = true;
  renderCalendar();

  var html = '';
  STAT_DEFS.forEach(function(def){
    var v = S.stats[def.key];
    html += '<div class="stat-row"><span class="stat-label"><img class="icon icon-stat" src="images/icons/'+def.key+'.webp" alt="'+def.label+'">'+def.label+'</span>'
          + '<div class="bar"><div class="bar-fill" style="width:'+clamp(v/3,0,100)+'%"></div></div>'
          + '<span class="stat-value">'+v+'</span></div>';
  });
  $('stat-bars').innerHTML = html;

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

  var list = '';
  ACTIONS.forEach(function(a){
    var disabled = (a.cost && S.coin < a.cost) ? ' disabled' : '';
    var costNote = (a.cost && S.coin < a.cost) ? '（コイン不足）' : '';
    list += '<button class="action-card'+(a.wide?' wide':'')+(a.id==='rooftop'?' rooftop':'')
          + '" data-action="'+a.id+'"'+disabled+'>'
          + '<img class="icon icon-action" src="images/icons/'+a.id+'.webp" alt="'+a.place+'">'
          + '<span class="action-main"><span class="action-place">'+a.place+'</span>'
          + '<span class="action-who">'+a.who+costNote+'</span>'
          + '<span class="action-effect">'+effectTextFor(a)+'</span></span></button>';
  });
  $('action-list').innerHTML = list;
  var cards = $('action-list').querySelectorAll('[data-action]');
  cards.forEach(function(card){
    card.addEventListener('click', function(){ chooseAction(card.getAttribute('data-action')); });
  });
}
function goHome(){ renderHome(); showScreen('home'); }

/* ============ 会話ダイアログ ============ */
function LS(expr,text,iExpr){ return {who:'shiori', s:expr, i:iExpr||null, text:text}; }
function LI(expr,text,sExpr){ return {who:'ibara', i:expr, s:sExpr||null, text:text}; }
function LN(text,sExpr,iExpr){ return {who:'narr', s:sExpr||null, i:iExpr||null, text:text}; }
function LP(text,sExpr,iExpr){ return {who:'player', s:sExpr||null, i:iExpr||null, text:text}; }
function LCG(cg,text){ return {who:'narr', cg:cg, text:text}; }
function sysLine(chips,text){ return {who:'sys', chips:chips||[], text:text||''}; }

var dialogIndex = 0;
function playDialog(lines, onDone){
  dialogQueue = lines.slice();
  dialogIndex = 0;
  dialogOnDone = onDone || null;
  dialogOpen = true;
  $('dialog').hidden = false;
  renderDialogLine();
}
function closeDialog(){
  dialogOpen = false;
  $('dialog').hidden = true;
  var cb = dialogOnDone;
  dialogOnDone = null;
  if(cb) cb();
}
function renderDialogLine(){
  if(dialogIndex >= dialogQueue.length){ closeDialog(); return; }
  var line = dialogQueue[dialogIndex];
  var imgL = $('dialog-img-left'), imgR = $('dialog-img-right'), cg = $('dialog-cg');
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
    textEl.textContent = line.text || 'どうする？';
    imgL.hidden = !line.s; imgR.hidden = !line.i; cg.hidden = true;
    if(line.s) imgL.src = CHAR_IMAGES.shiori[line.s];
    if(line.i) imgR.src = CHAR_IMAGES.ibara[line.i];
    imgL.className = 'dialog-char dialog-char-left';
    imgR.className = 'dialog-char dialog-char-right';
    nextBtn.hidden = true;
    line.choice.forEach(function(opt, idx){
      var b = document.createElement('button');
      b.className = 'btn btn-ghost dialog-choice';
      if(opt.icon){
        b.innerHTML = '<img class="icon icon-choice" src="images/icons/'+opt.icon+'.webp" alt="">'
                    + '<span></span>';
        b.querySelector('span').textContent = opt.label;
      }else{
        b.textContent = opt.label;
      }
      b.addEventListener('click', function(){ chooseDialogOption(idx); });
      choicesEl.appendChild(b);
    });
    return;
  }

  nextBtn.hidden = false;
  nextBtn.textContent = (dialogIndex === dialogQueue.length-1) ? 'とじる ▸' : 'つぎへ ▸';

  if(line.cg){
    cg.src = 'images/'+line.cg+'.webp';
    cg.hidden = false; imgL.hidden = true; imgR.hidden = true;
  }else{
    cg.hidden = true;
    imgL.hidden = !line.s; imgR.hidden = !line.i;
    if(line.s) imgL.src = CHAR_IMAGES.shiori[line.s];
    if(line.i) imgR.src = CHAR_IMAGES.ibara[line.i];
    imgL.className = 'dialog-char dialog-char-left' + (line.who==='ibara' ? ' dim' : '');
    imgR.className = 'dialog-char dialog-char-right' + (line.who==='shiori' ? ' dim' : '');
  }

  if(line.who === 'shiori'){ nameEl.textContent = '西園寺詩織'; nameEl.className = 'dialog-name shiori'; }
  else if(line.who === 'ibara'){ nameEl.textContent = '華園棘薔薇'; nameEl.className = 'dialog-name ibara'; }
  else if(line.who === 'player'){ nameEl.textContent = S ? S.name : '転入生'; nameEl.className = 'dialog-name'; }
  else { nameEl.textContent = ''; nameEl.className = 'dialog-name'; }

  textEl.textContent = (line.text||'').replace(/\{name\}/g, S ? S.name : '転入生');
  if(line.chips && line.chips.length){
    line.chips.forEach(function(c){
      var s = document.createElement('span');
      s.className = 'effect-chip' + (c.minus ? ' minus' : '');
      s.textContent = c.label;
      effEl.appendChild(s);
    });
  }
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
  if(opt.route){ S.route = opt.route; }
  var chips = applyEffects(opt.effects, false);
  saveGame();
  var insert = (opt.lines||[]).slice();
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

/* ============ ゲーム進行 ============ */
function morning(){
  if(S.day > TOTAL_DAYS) S.day = TOTAL_DAYS;
  renderHome();
  if(S.day === TOTAL_DAYS){ festivalAndEnding(); return; }
  var ev = fixedEvent(S.day);
  if(ev){
    if(ev.consume) { S.pendingAdvance = true; saveGame(); }
    playDialog(ev.lines, function(){
      if(ev.consume) advanceDay();
      else afterMorning();
    });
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
      {label:'生徒会に所属する（詩織ルート）', icon:'route_shiori', route:'council', effects:{affS:3}, lines:[
        LS('smile','ふふ、正しい選択よ、{name}。一緒に完璧な創立祭を作りましょう。','sad'),
        LI('sad','むう、詩織に取られた……。でも、たまには演劇部にも遊びに来てね、{name}。','smile')]},
      {label:'演劇部に所属する（棘薔薇ルート）', icon:'route_ibara', route:'theatre', effects:{affI:3}, lines:[
        LI('kime','Oh Beautiful!!!! ようこそ演劇部へ、{name}！ 最高の舞台を作ろうね！','angry'),
        LS('angry','……っ。まあ、あなたの選択を尊重するわ。でも生徒会の仕事も、たまには手伝ってちょうだいね。','kime')]},
      {label:'両方に所属する（両立ルート／難易度：高）', icon:'route_both', route:'both', effects:{bond:4, affS:2, affI:2}, lines:[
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
      afterMorning();
    });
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
    ], advanceDay);
    return;
  }
  goHome();
}
function advanceDay(){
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
  var lines = pick(ACTION_DIALOGUES[id])();
  if(id === 'library' && Math.random() < 0.3){
    lines = pick(ACTION_DIALOGUES.libraryShiori)();
    chips = chips.concat(applyEffects({affS:2}, tired));
  }
  if(tired) lines.push(LN('疲れが溜まっていて、いつもの半分しか身が入らなかった……。休んだ方がよさそうだ。'));
  lines.push(sysLine(chips, '今日の成果'));
  S.pendingAdvance = true;
  saveGame();
  playDialog(lines, advanceDay);
}

/* ============ 固定行事 ============ */
function fixedEvent(day){
  if(day === 1) return {consume:false, lines:[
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
  if(day === 7) return {consume:false, lines:[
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
  if(day === 21) return {consume:false, lines:[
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
  if(day === 42) return {consume:false, lines:[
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
  var score = S.stats.knowledge + S.stats.thinking;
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
  lines.push(sysLine(chips, title+'の結果（知識＋思考＝'+score+'）'));
  return {consume:true, lines:lines};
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
  return {consume:false, lines:lines};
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
  {id:'normal', title:'題なき放課後', img:'images/cg_rooftop.webp', mp:6,
   hint:'特別な条件を満たさずに創立祭を迎える',
   cond:function(){ return true; },
   text:'創立祭は無事に終わった。\n大きな栄光はなかったけれど、詩織と棘薔薇と過ごした45日間は、{name}にとってかけがえのない思い出だ。\n題名のない放課後は、まだまだ続いていく。\n次の周回では、もっと輝けるはずだ。'}
];
function determineEnding(){
  var order = ['both','shiori','ibara','idol','scholar','tycoon','teacher','normal'];
  if(S.route === 'theatre') order = ['both','ibara','shiori','idol','scholar','tycoon','teacher','normal'];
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
  ], showEnding);
}
function showEnding(){
  var ending = determineEnding();
  var firstTime = !M.collection[ending.id];
  if(!S.finished){
    S.finished = true;
    M.collection[ending.id] = true;
    M.loops = (M.loops||0) + 1;
    M.memoryPoints = (M.memoryPoints||0) + ending.mp;
    saveMeta();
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
    + (firstTime ? '<b>新しいエンディングを解放！</b><br>' : '')
    + '思い出ポイント +'+ending.mp+'（合計 '+M.memoryPoints+'）― 次の周回の初期ステータスにボーナスが付きます。<br>'
    + 'エンディングコレクション '+Object.keys(M.collection).length+'／8';
  showScreen('ending');
}

/* ============ ショップ・アイテム ============ */
function renderShop(){
  $('shop-coin').textContent = S.coin;
  var html = '';
  ITEMS.forEach(function(item){
    var owned = S.items[item.id] || 0;
    html += '<div class="shop-item">'
          + '<img class="icon icon-item" src="images/icons/'+(item.type==='gift'?'present':'shop')+'.webp" alt="'+(item.type==='gift'?'プレゼント':'購買部')+'">'
          + '<div class="shop-item-main">'
          + '<div class="shop-item-name">'+item.name+(owned?' <span class="inv-count">×'+owned+'</span>':'')+'</div>'
          + '<div class="shop-item-desc">'+item.desc+'</div></div>'
          + '<div><div class="shop-price"><img class="icon icon-price" src="images/icons/coin.webp" alt="薔薇コイン">'+item.price+'コイン</div>'
          + '<button class="btn btn-gold btn-buy" data-buy="'+item.id+'"'+(S.coin<item.price?' disabled':'')+'>買う</button></div></div>';
  });
  $('shop-list').innerHTML = html;
  $('shop-list').querySelectorAll('[data-buy]').forEach(function(b){
    b.addEventListener('click', function(){ buyItem(b.getAttribute('data-buy')); });
  });
}
function buyItem(id){
  var item = null;
  ITEMS.forEach(function(it){ if(it.id===id) item = it; });
  if(!item || S.coin < item.price) return;
  S.coin -= item.price;
  S.items[id] = (S.items[id]||0) + 1;
  saveGame();
  renderShop();
  toast(item.name+'を買った！「状態」から使えるよ');
}
function renderStatus(){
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
    ['思い出ポイント', (M.memoryPoints||0)+'（次周ボーナス）'],
    ['エンディング', Object.keys(M.collection).length+'／8 解放']
  ];
  var rowIcons = {'日付':'calendar','所属ルート':(S.route==='council'?'route_shiori':(S.route==='theatre'?'route_ibara':(S.route==='both'?'route_both':'status'))),
    '知識':'knowledge','思考':'thinking','芸術':'art','人気':'popularity','疲労':'fatigue','薔薇コイン':'coin',
    '詩織の好感度':'affection','棘薔薇の好感度':'affection','2人の絆':'bond','エンディング':'ending'};
  $('status-detail').innerHTML = '<table>' + rows.map(function(r){
    var ic = rowIcons[r[0]] ? '<img class="icon icon-row" src="images/icons/'+rowIcons[r[0]]+'.webp" alt="'+r[0]+'">' : '';
    return '<tr><td>'+ic+r[0]+'</td><td>'+r[1]+'</td></tr>';
  }).join('') + '</table>';

  var owned = ITEMS.filter(function(it){ return (S.items[it.id]||0) > 0; });
  if(!owned.length){
    $('inventory-list').innerHTML = '<p class="empty-note">アイテムを持っていない。購買部で買ってみよう。</p>';
    return;
  }
  var html = '';
  owned.forEach(function(item){
    html += '<div class="inv-item">'
          + '<img class="icon icon-item" src="images/icons/'+(item.type==='gift'?'present':'status')+'.webp" alt="'+(item.type==='gift'?'プレゼント':'アイテム')+'">'
          + '<div class="inv-item-main">'
          + '<div class="inv-item-name">'+item.name+' <span class="inv-count">×'+S.items[item.id]+'</span></div>'
          + '<div class="inv-item-desc">'+item.desc+'</div></div><div>';
    if(item.type === 'gift' && item.target === 'either'){
      html += '<button class="btn btn-crimson btn-buy" data-use="'+item.id+'" data-target="shiori"><img class="icon icon-btn-sm" src="images/icons/present.webp" alt="プレゼント">詩織へ</button> '
            + '<button class="btn btn-crimson btn-buy" data-use="'+item.id+'" data-target="ibara"><img class="icon icon-btn-sm" src="images/icons/present.webp" alt="プレゼント">棘薔薇へ</button>';
    }else if(item.type === 'gift'){
      html += '<button class="btn btn-crimson btn-buy" data-use="'+item.id+'"><img class="icon icon-btn-sm" src="images/icons/present.webp" alt="プレゼント">プレゼントする</button>';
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
    if(item.target === 'either'){
      effects[t === 'shiori' ? 'affS' : 'affI'] = item.giftAmount;
    }
    lines = giftLines(item, t);
  }else if(id === 'drink'){
    lines = [LN('疲労回復ドリンクを飲んだ。体に力が戻ってくる！')];
  }else if(id === 'reference'){
    lines = [LN('難関参考書を読み込んだ。知識がぐんぐん吸収されていく。')];
  }else if(id === 'score'){
    lines = [LN('舞台の楽譜を読み込んだ。旋律が頭の中で踊り出す。')];
  }else if(id === 'poster'){
    lines = [LN('宣伝ポスターを学園中に貼った。創立祭への期待が高まっている！')];
  }else{
    lines = [LN(item.name+'を使った。')];
  }
  var chips = applyEffects(effects, false);
  lines.push(sysLine(chips, ''));
  saveGame();
  playDialog(lines, function(){ renderStatus(); showScreen('status'); });
}

/* ============ コレクション ============ */
function renderCollection(){
  $('collection-count').textContent = Object.keys(M.collection).length + '／8';
  var html = '';
  ENDINGS.forEach(function(e){
    var unlocked = !!M.collection[e.id];
    html += '<div class="collection-item'+(unlocked?'':' locked')+'">'
          + '<img src="'+e.img+'" alt="">'
          + '<div><div class="collection-badge"><img class="icon icon-row" src="images/icons/ending.webp" alt="エンディング">'+(unlocked?'☆ 解放済み':'？？？ 未解放')+'</div>'
          + '<div class="collection-name">'+(unlocked?e.title:'？？？？？')+'</div>'
          + '<div class="collection-hint">条件ヒント：'+e.hint+'</div></div></div>';
  });
  $('collection-list').innerHTML = html;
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
    S = payload.save;
    if(payload.meta && payload.meta.collection){ M = payload.meta; saveMeta(); }
    saveGame();
    return true;
  }catch(e){ return false; }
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
  renderTitle();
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
  $('btn-status').addEventListener('click', function(){
    renderStatus(); $('save-message').textContent = ''; showScreen('status');
  });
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
    if(collectionReturnTo === 'home') goHome();
    else if(collectionReturnTo === 'ending') showScreen('ending');
    else { renderTitle(); showScreen('title'); }
  });
  document.querySelectorAll('[data-back="home"]').forEach(function(b){
    b.addEventListener('click', goHome);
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
    endings:ENDINGS.map(function(e){ return e.id; })
  };
}
