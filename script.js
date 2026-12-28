const $=id=>document.getElementById(id);
const screens=['welcome','menu','wordGame','result'];
let player='',game={round:1,index:0,total:0,words:[],current:'',timer:null,paused:false,position:0,answered:false,lang:'arabic'};
function show(id){screens.forEach(s=>$(s).classList.toggle('active',s===id));window.scrollTo({top:0,behavior:'smooth'});}
function setPlayer(){player=$('playerName').value.trim();if(!player){$('playerName').focus();$('playerName').classList.add('shake');return;} $('helloName').textContent=player;document.querySelectorAll('.player-slot').forEach(e=>e.textContent=player);show('menu');}
$('enterBtn').onclick=setPlayer;
$('playerName').addEventListener('keydown',e=>{if(e.key==='Enter')setPlayer()});
$('changeName').onclick=()=>{show('welcome');$('playerName').value=player};
$('themeBtn').onclick=()=>{let t=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=t;localStorage.setItem('sls-theme',t);$('themeBtn').textContent=t==='light'?'🌙':'☀️'};
let savedTheme=localStorage.getItem('sls-theme')||'dark';document.documentElement.dataset.theme=savedTheme;$('themeBtn').textContent=savedTheme==='light'?'🌙':'☀️';
function imagePath(lang,letter){
  if(lang==='arabic'){
    letter=({'ا':'أ','إ':'أ','آ':'أ','ٱ':'أ','ء':'أ','ؤ':'و','ئ':'ي','ى':'ي'}[letter]||letter);
  }else{letter=letter.toUpperCase();}
  return `${encodeURIComponent(letter)}.png`;
}
function chooseWords(pool){
  let copy=[...(pool||[])];
  for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy.slice(0,28);
}
function startGame(lang){
  clearTimeout(game.timer);
  game.lang=lang;
  const pool=lang==='arabic'?(window.ARABIC_WORDS||[]):(window.ENGLISH_WORDS||[]);
  game.words=chooseWords(pool);
  game.index=0;game.answered=false;
  $('gameHeading').textContent=lang==='arabic'?'تحدّي الكلمات العربية':'English Words Challenge';
  $('wordEyebrow').textContent=lang==='arabic'?'شاهد إشارات الحروف بالترتيب':'Watch the letter signs in order';
  $('wordQuestion').textContent=lang==='arabic'?'إيه الكلمة؟':'What is the word?';
  $('wordInputLabel').textContent=lang==='arabic'?'اكتب الكلمة التي شاهدتها':'Type the word you saw';
  $('wordInput').placeholder=lang==='arabic'?'اكتب الكلمة هنا...':'Type the word here...';
  $('submitWord').textContent=lang==='arabic'?'تأكيد الإجابة':'Submit answer';
  $('roundNo').textContent=game.round;
  $('correctCount').textContent=game.total;
  $('roundProgress').textContent='0';
  $('newRound').classList.add('hidden');
  show('wordGame');
  loadWord();
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>startGame(b.dataset.mode==='arabic-words'?'arabic':'english'));
$('poolInfo').textContent=`${window.ARABIC_WORDS?.length||0} كلمة عربية · ${window.ENGLISH_WORDS?.length||0} كلمة إنجليزية`;
function loadWord(){
  clearTimeout(game.timer);
  game.answered=false;
  game.current=game.words[game.index%game.words.length];
  $('wordIndex').textContent=game.index+1;
  $('roundProgress').textContent=game.index;
  $('wordInput').value='';
  $('wordFeedback').textContent='';
  $('wordFeedback').className='feedback';
  $('lettersStage').innerHTML='';
  game.position=0;game.paused=false;
  $('pauseBtn').textContent='Ⅱ إيقاف مؤقت';
  $('playState').textContent='العرض تلقائي';
  playNextLetter();
}
function playNextLetter(){
  clearTimeout(game.timer);
  if(game.paused||game.answered)return;
  let chars=[...game.current];
  if(game.position>=chars.length){
    $('lettersStage').innerHTML='<div class="stage-hidden-message">اختفت الإشارات الآن 👀<br><small>اكتب الكلمة التي تذكّرتها، أو أعد العرض إذا احتجت.</small></div>';
    $('playState').textContent='انتهى العرض — الصور اختفت';
    return;
  }
  let ch=chars[game.position++];
  $('lettersStage').innerHTML='';
  let card=document.createElement('div');card.className='letter-card';
  let img=document.createElement('img');img.alt='إشارة حرف '+ch;img.src=imagePath(game.lang,ch);
  img.onerror=()=>{card.innerHTML=`<span>${escapeHTML(ch)}</span>`;};
  card.appendChild(img);$('lettersStage').appendChild(card);
  $('playState').textContent=`الحرف ${game.position} من ${chars.length}`;
  let delay=Math.round(2200-(Number($('speedRange').value)-5)*(1900/95));
  game.timer=setTimeout(playNextLetter,delay);
}
function replay(){
  clearTimeout(game.timer);game.position=0;$('lettersStage').innerHTML='';
  game.paused=false;$('pauseBtn').textContent='Ⅱ إيقاف مؤقت';
  $('playState').textContent='إعادة العرض';playNextLetter();
}
$('replayBtn').onclick=replay;
$('pauseBtn').onclick=()=>{
  game.paused=!game.paused;
  if(game.paused){clearTimeout(game.timer);$('pauseBtn').textContent='▶ استكمال';$('playState').textContent='العرض متوقف مؤقتًا';}
  else{$('pauseBtn').textContent='Ⅱ إيقاف مؤقت';playNextLetter();}
};
$('speedRange').oninput=()=>{$('speedValue').textContent=$('speedRange').value};
function normalize(s){
  let value=String(s??'').normalize('NFC').trim();
  if(game.lang==='arabic')return value.replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,'').toLowerCase();
  return value.replace(/[^a-z]/gi,'').toLowerCase();
}
function submitWord(){
  if(game.answered)return;
  let guess=normalize($('wordInput').value),answer=normalize(game.current);
  if(!guess){$('wordInput').focus();return;}
  if(guess===answer){
    game.answered=true;clearTimeout(game.timer);game.total++;
    $('correctCount').textContent=game.total;
    $('wordFeedback').textContent='عاش يا '+player+'! إجابة صحيحة 💚';
    $('wordFeedback').className='feedback good';
    $('encourage').innerHTML=`عاش يا <b>${escapeHTML(player)}</b>! كمل بنفس الحماس 🔥`;
    setTimeout(()=>{if(game.index===27){finishRound();}else{game.index++;loadWord();}},850);
  }else{
    $('wordFeedback').textContent=game.lang==='arabic'?'مش هي دي الكلمة، جرّب تاني أو أعد عرض الإشارات.':'Not quite! Try again or replay the signs.';
    $('wordFeedback').className='feedback bad';
  }
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('submitWord').onclick=submitWord;
$('wordInput').addEventListener('keydown',e=>{if(e.key==='Enter')submitWord()});
$('skipWord').onclick=()=>{if(game.index===27)finishRound();else{game.index++;loadWord();}};
function finishRound(){clearTimeout(game.timer);$('resultName').textContent=player;$('resultScore').textContent=game.total;show('result');}
$('wordsBack').onclick=()=>{clearTimeout(game.timer);show('menu')};
$('nextRound').onclick=()=>{game.round++;startGame(game.lang)};
$('resultMenu').onclick=()=>show('menu');
$('newRound').onclick=()=>{game.round++;startGame(game.lang)};
