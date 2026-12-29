(function(){
'use strict';
const A=Arena,T=TA_TEXTS,$=s=>document.querySelector(s),q=new URLSearchParams(location.search);
A.minePack();A.weakPack();A.theme();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),nf=n=>Math.round(n).toLocaleString('ko-KR');
const M=['test','line','drill','copy','memo'].includes(q.get('m'))?q.get('m'):'test';
const LV={easy:'쉬움',normal:'보통',hard:'어려움'},level=LV[q.get('level')]?q.get('level'):'normal';
const pack=TA_PACKS[q.get('pack')]?q.get('pack'):'daily',LEN=q.get('len')==='180'?180:60;
const field=$('#typed'),paper=$('#paper');
/* 보이는 높이에 맞추기 (휴대폰 자판) */
(function(){const v=visualViewport;const f=()=>{const h=Math.max(240,Math.round(v?v.height:innerHeight));document.documentElement.style.setProperty('--avh',h+'px');document.body.classList.toggle('compact',h<460);if(v)scrollTo(0,0);center();};if(v){v.addEventListener('resize',f);v.addEventListener('scroll',f);}addEventListener('resize',f);f();})();
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2000);}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);};

/* ── 글 고르기 ── */
let title='',piece=null;
function makeLines(){
  if(M==='line'){title='오늘의 문장';return [T.today[dayNo()%T.today.length]];}
  if(M==='copy'){
    piece=q.get('id')==='mine'?{id:'mine',t:'내 문장',a:'',x:A.mine()}:T.pieces.find(p=>p.id===q.get('id'));
    if(!piece||!piece.x.length)piece=T.pieces[0];title=piece.t;return piece.x.slice();
  }
  if(M==='drill'){
    const d=piece=T.drills.find(x=>x.id===q.get('id'))||T.drills[0];title=d.t;const o=(d.raw||[]).slice();
    if(d.c){const C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',syl=()=>String.fromCharCode(0xAC00+(C.indexOf(pick([...d.c]))*21+V.indexOf(pick([...d.v])))*28);
      for(let i=0;i<4;i++)o.push([0,0,0,0].map(()=>syl()+syl()).join(' '));}
    const w=shuffle(d.w),n=d.id==='d6'?2:d.en?4:3;for(let i=0;i<w.length;i+=n)o.push(w.slice(i,i+n).join(' '));
    return o;
  }
  title=pack==='weak'?'약한 글자 1분':LEN/60+'분 측정';
  const src=TA_PACKS[pack][level],o=[];
  while(o.length<60){const add=pack==='mine'?src:shuffle(src);o.push(...add);}
  if(pack==='short'||(pack==='english'&&level!=='hard')||(pack==='numeric')){const g=[];for(let i=0;i+3<o.length&&g.length<80;i+=4)g.push(o.slice(i,i+4).join(' '));return g;}
  return o.slice(0,200);
}

/* ── 자판 그림 ── */
const JA={Q:'ㅂㅃ',W:'ㅈㅉ',E:'ㄷㄸ',R:'ㄱㄲ',T:'ㅅㅆ',Y:'ㅛ',U:'ㅕ',I:'ㅑ',O:'ㅐㅒ',P:'ㅔㅖ',A:'ㅁ',S:'ㄴ',D:'ㅇ',F:'ㄹ',G:'ㅎ',H:'ㅗ',J:'ㅓ',K:'ㅏ',L:'ㅣ',Z:'ㅋ',X:'ㅌ',C:'ㅊ',V:'ㅍ',B:'ㅠ',N:'ㅜ',M:'ㅡ'};
const SYM=[['Digit1','1!'],['Digit2','2@'],['Digit3','3#'],['Digit4','4$'],['Digit5','5%'],['Digit6','6^'],['Digit7','7&'],['Digit8','8*'],['Digit9','9('],['Digit0','0)'],['Minus','-_'],['Equal','=+']];
const map={' ':['Space',0]};
Object.keys(JA).forEach(k=>{const c='Key'+k;map[JA[k][0]]=[c,0];if(JA[k][1])map[JA[k][1]]=[c,1];map[k.toLowerCase()]=[c,0];map[k]=[c,1];});
[...SYM,['Semicolon',';:'],['Quote','\'"'],['Comma',',<'],['Period','.>'],['Slash','/?']].forEach(([c,s])=>{map[s[0]]=[c,0];map[s[1]]=[c,1];});
function drawKbd(){
  const k=c=>{const L=c.slice(3),j=JA[L];return `<span data-c="${c}" class="${L==='F'||L==='J'?'home':''}"><small>${L}</small>${j[1]?`<em>${j[1]}</em>`:''}${j[0]}</span>`;},s=(c,t)=>`<span data-c="${c}"><em>${esc(t[1])}</em>${esc(t[0])}</span>`;
  $('#kbd').innerHTML=`<div>${SYM.map(x=>s(...x)).join('')}<span class="w" data-c="Backspace">지우기</span></div><div>${[...'QWERTYUIOP'].map(x=>k('Key'+x)).join('')}</div><div>${[...'ASDFGHJKL'].map(x=>k('Key'+x)).join('')}${s('Semicolon',';:')}${s('Quote','\'"')}</div><div><span class="w" data-c="ShiftLeft">Shift</span>${[...'ZXCVBNM'].map(x=>k('Key'+x)).join('')}${s('Comma',',<')}${s('Period','.>')}${s('Slash','/?')}<span class="w" data-c="ShiftRight">Shift</span></div><div><span class="sp" data-c="Space"></span></div>`;
}
drawKbd();
const kEl=c=>$('#kbd [data-c="'+c+'"]');
function nextKey(ch,bad){
  document.querySelectorAll('#kbd .nx').forEach(e=>e.classList.remove('nx'));
  const m=bad?['Backspace',0]:map[ch];if(!m)return;const e=kEl(m[0]);if(e)e.classList.add('nx');
  if(m[1]){const right=/^(Key[QWERTASDFGZXCVB]|Digit[1-5])$/.test(m[0]);kEl(right?'ShiftRight':'ShiftLeft').classList.add('nx');}
}
addEventListener('keydown',e=>{const k=kEl(e.code);if(k)k.classList.add('dn');
  if(e.key==='Escape')A.leave();
  else if(e.key==='Enter'&&!e.isComposing&&$('.res')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();start();}
  else if(!$('.res')&&document.activeElement!==field&&e.key.length===1&&!e.metaKey&&!e.ctrlKey)focus();});
addEventListener('keyup',e=>{const k=kEl(e.code);if(k)k.classList.remove('dn');});
addEventListener('blur',()=>document.querySelectorAll('#kbd .dn').forEach(e=>e.classList.remove('dn')));
const focus=()=>{try{field.focus({preventScroll:true});}catch(e){field.focus();}};
paper.addEventListener('pointerup',()=>{if(!$('.res'))focus();});
$('#kbd').addEventListener('pointerdown',e=>{e.preventDefault();focus();});

/* ── 글 치기 ── */
let s=null,input=null,raf=0;
const total=()=>s.lines.reduce((a,l)=>a+A.keys(l).length,0);
function start(){
  cancelAnimationFrame(raf);
  if(M==='memo')return memoStart();
  s={lines:makeLines(),i:0,n:0,keys:0,kMax:0,typos:0,t0:0,end:0,done:false,marks:[0],off:0};
  s.total=M==='test'?0:total();
  $('#name').textContent=title;$('#dock').hidden=false;field.disabled=false;input.reset();
  draw();view();focus();
}
function draw(){
  const from=M==='test'?Math.max(0,s.i-1):0,to=M==='test'?s.i+4:s.lines.length;
  paper.innerHTML='<div class="tx">'+s.lines.slice(from,to).map((l,j)=>{j+=from;return !l?'<div class="ln gap"></div>':`<div class="ln ${j<s.i?'ok':j===s.i?'cur':''}">${j===s.i?'':esc(l)}</div>`;}).join('')+'</div>';
  paint();center();
}
function center(){const c=$('.ln.cur');if(c)paper.scrollTop=c.offsetTop-(paper.clientHeight-c.offsetHeight)/(M==='test'?3:2.3);}
function paint(bad,k){
  const c=$('.ln.cur'),l=s.lines[s.i];if(!c)return;
  c.classList.toggle('bad',!!bad);const ch=l[s.n]||'';
  c.innerHTML=`<span class="d">${esc(l.slice(0,s.n))}</span>${ch?`<span class="n${ch===' '?' sp':''}">${ch===' '?'&nbsp;':esc(ch)}</span>`:''}${esc(l.slice(s.n+1))}`;
  nextKey(A.keys(l)[k||0],bad);
}
const sec=()=>s.t0?((s.end||performance.now())-s.t0)/1000:0;
const tpm=()=>{const t=sec();return t>1.5?s.keys/t*60:0;};
const acc=()=>s.keys+s.typos?Math.round(100*s.keys/(s.keys+s.typos*2)):100;
function view(){
  const t=sec(),left=Math.max(0,LEN-t);
  $('#st').innerHTML=`${M==='test'?`<span><b>${Math.ceil(left)}</b>초</span>`:''}<span><b>${nf(tpm())}</b>타</span><span class="acc"><b>${acc()}</b>%</span>`;
  $('#bar').style.width=(M==='test'?t/LEN:s.keys/Math.max(1,s.total))*100+'%';
}
function loop(){
  if(!s||s.done||M==='memo')return;const t=sec();
  if(s.off){s.t0+=performance.now()-s.off;s.off=0;}
  if(M==='test'){while(s.marks.length*5<=t&&s.marks.length*5<=LEN)s.marks.push(s.keys);if(t>=LEN){s.end=s.t0+LEN*1000;return finish();}}
  view();raf=requestAnimationFrame(loop);
}
function onInput(){
  if(M==='memo')return memoInput();
  if(!s||s.done)return;
  const l=s.lines[s.i],m=input.match(l),first=input.mark(m.state);
  if(m.k&&!s.t0){s.t0=performance.now();raf=requestAnimationFrame(loop);}
  if(m.state==='bad'){if(first&&s.t0){s.typos++;A.miss(l[m.n],A.keys(l)[m.k]);A.sound('bad');}s.n=m.n;paint(1);return;}
  if(m.k>s.kMax){s.keys+=m.k-s.kMax;s.kMax=m.k;A.sound('key');}
  s.n=m.n;
  if(m.done){
    s.i++;while(s.i<s.lines.length&&!s.lines[s.i])s.i++;
    s.n=0;s.kMax=0;input.clear();A.sound('word');
    if(s.i>=s.lines.length){s.end=performance.now();return finish();}
    draw();
  }else paint(0,m.k);
  view();
}
const GRADE=[[0,'천천히, 정확하게'],[150,'자판과 친해지는 중'],[250,'편하게 치는 속도'],[350,'빠른 편이에요'],[450,'아주 빨라요'],[600,'손이 안 보여요'],[800,'이 정도면 대회감']];
function finish(){
  s.done=true;cancelAnimationFrame(raf);field.disabled=true;field.blur();
  const T1=Math.max(1,sec()),v=Math.round(s.keys/T1*60),a=acc(),me=A.me(),en=/^[\x20-\x7e]*$/.test(s.lines[0]);
  let cmp='',ev={};
  if(M==='test'){const old=me.tests.filter(t=>t.len===LEN).map(t=>t.tpm);ev={test:1};
    if(old.length){const b=Math.max(...old),rk=1+old.filter(x=>x>v).length;cmp=v>b?`최고 기록보다 ${v-b}타 빨라졌어요`:`지금까지 ${old.length+1}번 가운데 ${rk}번째로 빨라요. 최고는 ${nf(b)}타`;}else cmp='첫 측정이에요. 다음부터 비교해 드려요';}
  else if(M==='line'){const o=me.lines[A.day()];ev={line:1};cmp=o?(v>o.tpm?`아까보다 ${v-o.tpm}타 빨라졌어요`:`오늘 최고는 ${nf(o.tpm)}타`):'내일은 다른 문장이 나와요';}
  else{const o=me.copied[piece.id];ev=M==='copy'?{copy:1}:{};cmp=o?(v>o.tpm?`지난번보다 ${v-o.tpm}타 빨라졌어요`:`가장 빨랐을 때는 ${nf(o.tpm)}타`):M==='copy'?'끝까지 쳤어요':'한 바퀴 돌았어요';}
  const r=A.finish({mode:'practice',keys:s.keys,sec:T1,acc:a,xp:M==='copy'?25:M==='line'?10:0,ev});
  const m2=A.me();
  if(s.keys>=20){
    if(M==='test'){m2.tests.push({t:Date.now(),tpm:v,acc:a,len:LEN,pack});m2.tests=m2.tests.slice(-300);}
    else if(M==='line'){const o=m2.lines[A.day()];m2.lines[A.day()]={tpm:Math.max(v,o?o.tpm:0),acc:Math.max(a,o?o.acc:0)};const ks=Object.keys(m2.lines).sort();while(ks.length>120)delete m2.lines[ks.shift()];}
    else{const o=m2.copied[piece.id]||{n:0,tpm:0,acc:0};m2.copied[piece.id]={n:o.n+1,tpm:Math.max(o.tpm,v),acc:Math.max(o.acc,a)};}
    A.save(m2);
  }
  $('#dock').hidden=true;$('#bar').style.width='100%';$('#st').innerHTML='';
  const sent=M==='line';
  paper.innerHTML=`<div class="res"><div class="hd">${esc(M==='test'?A.packName(pack)+' · '+LV[level]:title)}</div><div class="big">${nf(v)}<small>타/분</small></div><div class="gr">${GRADE.filter(g=>g[0]<=v).pop()[1]}</div><p class="cmp">${cmp}</p>
    ${M==='test'?spark():''}<div class="tri"><div><b>${a}%</b><span>정확도</span></div><div><b>${s.typos}</b><span>오타</span></div><div><b>${M==='test'||en?nf(s.keys):T1<60?T1.toFixed(1)+'초':Math.floor(T1/60)+'분 '+Math.round(T1%60)+'초'}</b><span>${M==='test'||en?'친 글쇠':'걸린 시간'}</span></div></div>${r.html}
    <div class="btns"><button class="key hot" type="button" data-r="re">다시 하기</button><button class="key" type="button" data-r="out">나가기</button><button class="key all" type="button" data-r="share">자랑하기</button></div></div>`;
  s.say=sent?`오늘의 문장 "${s.lines[0]}" ${nf(v)}타, 정확도 ${a}%`:M==='test'?`타자 ${LEN/60}분 측정 ${nf(v)}타, 정확도 ${a}%`:`${title} 필사 ${nf(v)}타, 정확도 ${a}%`;
  paper.scrollTop=0;
}
function spark(){
  const d=[];for(let i=1;i<s.marks.length;i++)d.push((s.marks[i]-s.marks[i-1])*12);if(d.length<3)return '';
  const mx=Math.max(60,...d),X=i=>6+i/(d.length-1)*388,Y=v=>8+(1-v/mx)*70;
  return `<svg class="sp" viewBox="0 0 400 104" role="img" aria-label="5초마다 속도"><path d="M6 78h388" stroke="var(--line)"/><path d="M${d.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')}" fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><text x="6" y="98" font-size="13" font-weight="650" fill="var(--mute)">시작</text><text x="394" y="98" text-anchor="end" font-size="13" font-weight="650" fill="var(--mute)">${LEN}초</text></svg>`;
}

/* ── 기억 ── */
let g=null;
const bKey='appverse.typing.memory.best.v2.'+level,bestM=()=>Number(localStorage.getItem(bKey)||0);
const pool=(()=>{const P=TA_PACKS,a=[...P.short.easy,...P.short.normal,...P.daily.easy,...P.proverb.easy,...P.daily.normal,...P.proverb.normal].filter(w=>/^[가-힣 ]+$/.test(w)&&w.length>=2);return [...new Set(a)];})();
const HEART='<svg viewBox="0 0 24 24"><path d="M12 20.500S3.500 15 3.500 9A4.700 4.700 0 0 1 12 6.300 4.700 4.700 0 0 1 20.500 9c0 6-8.500 11.500-8.500 11.500z"/></svg>';
function memoStart(){
  title='기억';$('#name').textContent='기억 · '+LV[level];$('#dock').hidden=false;field.disabled=false;
  g={stage:0,life:3,score:0,keys:0,typos:0,sec:0,used:[],phase:'',over:false,last:performance.now()};
  input.reset();memoNext();focus();loopM();
}
function memoNext(){
  g.stage++;const want=Math.min(24,2+Math.floor(g.stage*.95));
  let c=pool.filter(w=>Math.abs(w.length-want)<=(want>8?2:0)&&!g.used.includes(w));if(!c.length)c=pool.filter(w=>Math.abs(w.length-want)<=3);
  g.w=pick(c);g.used.push(g.w);g.n=0;g.kMax=0;g.slip=false;
  show(({easy:1.25,normal:.85,hard:.5})[level]*(.75+g.w.length*.13));
}
function show(t){g.phase='show';g.left=g.full=t;field.classList.remove('bad');memoDraw();}
function memoType(){g.phase='type';if(!g.peek)g.tl=g.tf=3+g.w.length*({easy:1.1,normal:.85,hard:.65})[level];g.peek=0;input.reset();g.n=0;g.kMax=0;memoDraw();focus();}
function memoDraw(bad){
  const sh=g.phase==='show';
  $('#st').innerHTML=`<span class="hearts">${[0,1,2].map(i=>HEART.replace('<svg','<svg class="'+(i<g.life?'':'x')+'"')).join('')}</span><span><b>${nf(g.score)}</b>점</span>`;
  paper.innerHTML=`<div class="memo"><div class="hint">${g.stage}단계 · ${sh?'외우세요':bad?'아니에요':'기억나는 대로 치세요'}</div><div class="tiles">${[...g.w].map((c,i)=>c===' '?'<i class="sp"></i>':`<i class="${sh?'':i<g.n?'on':bad&&i===g.n?'no':'q'}">${sh||i<g.n?c:''}</i>`).join('')}</div></div>`;
}
function hurt(msg){g.life--;A.sound('hurt');memoDraw(1);if(navigator.vibrate)try{navigator.vibrate(50);}catch(e){}if(g.life<=0){g.phase='end';setTimeout(memoEnd,900);return true;}toast(msg);return false;}
function loopM(){
  if(!g||g.over)return;const now=performance.now(),dt=Math.min(.1,(now-g.last)/1000);g.last=now;
  if(!document.hidden){
    if(g.phase==='show'){g.left-=dt;$('#bar').style.width=Math.max(0,g.left/g.full*100)+'%';if(g.left<=0)memoType();}
    else if(g.phase==='type'){g.tl-=dt;g.sec+=dt;$('#bar').style.width=Math.max(0,g.tl/g.tf*100)+'%';if(g.tl<=0&&!hurt('시간이 다 됐어요. 답은 '+g.w)){g.phase='wait';setTimeout(()=>{if(!g.over){g.stage--;memoNext();}},1100);}}
  }
  raf=requestAnimationFrame(loopM);
}
function memoInput(){
  if(!g||g.over)return;if(g.phase!=='type'){return;}
  const m=input.match(g.w),first=input.mark(m.state);
  if(m.state==='bad'){if(first){g.typos++;g.n=m.n;A.miss(g.w[m.n],A.keys(g.w)[m.k]);if(!hurt('한 번 더 보여 줄게요')){g.phase='wait';setTimeout(()=>{if(g.over)return;g.peek=1;show(.7+g.w.length*.06);},500);}}return;}
  if(m.k>g.kMax){g.keys+=m.k-g.kMax;g.kMax=m.k;A.sound('key');}
  if(m.n!==g.n){g.n=m.n;memoDraw();}
  if(m.done){
    const p=Math.round(g.w.length*20*(g.stage<5?1:g.stage<10?1.5:2)+g.tl*8);g.score+=p;g.n=g.w.length;g.phase='wait';memoDraw();A.sound('mission');input.clear();toast('+'+nf(p));
    setTimeout(()=>{if(!g.over)memoNext();},650);
  }
}
function memoEnd(){
  g.over=true;cancelAnimationFrame(raf);field.disabled=true;field.blur();$('#dock').hidden=true;
  const old=bestM(),nb=g.score>old;try{if(nb)localStorage.setItem(bKey,String(g.score));}catch(e){}
  const a=g.keys+g.typos?Math.round(100*g.keys/(g.keys+g.typos*2)):100,r=A.finish({mode:'memory',keys:g.keys,sec:Math.max(1,g.sec),acc:a,xp:g.stage*6,ev:{memo:g.stage-1}});
  $('#st').innerHTML='';
  paper.innerHTML=`<div class="res"><div class="hd">마지막 말은 "${esc(g.w)}"</div><div class="big">${nf(g.score)}<small>점</small></div><div class="gr">${nb&&old?'최고 점수예요':nb?'첫 기록이에요':'최고 '+nf(old)+'점'}</div><div class="tri"><div><b>${g.stage}</b><span>단계</span></div><div><b>${a}%</b><span>정확도</span></div><div><b>${g.used.reduce((x,w)=>Math.max(x,w.length),0)}</b><span>가장 긴 글자 수</span></div></div>${r.html}<div class="btns"><button class="key hot" type="button" data-r="re">다시 하기</button><button class="key" type="button" data-r="out">나가기</button><button class="key all" type="button" data-r="share">자랑하기</button></div></div>`;
  s={say:`기억 게임 ${g.stage}단계, ${nf(g.score)}점`};paper.scrollTop=0;
}

/* ── 단추 ── */
$('#back').onclick=()=>A.leave();$('#redo').onclick=()=>start();
paper.addEventListener('click',async e=>{const b=e.target.closest('[data-r]');if(!b)return;
  if(b.dataset.r==='re')start();else if(b.dataset.r==='out')A.leave();
  else{const r=await A.share({title:'TYPE ARENA',text:s.say,url:new URL('../',location.href).href});if(r==='copy')toast('복사했어요');else if(r==='fail')toast('공유할 수 없는 브라우저예요');}});
document.addEventListener('visibilitychange',()=>{if(M==='memo')return;if(document.hidden){if(s&&s.t0&&!s.done){s.off=performance.now();cancelAnimationFrame(raf);}}else if(s&&s.off){loop();}});
document.addEventListener('gesturestart',e=>e.preventDefault());
input=A.Input(field,onInput);
start();
window.__p={get s(){return s},get g(){return g},start};
})();
