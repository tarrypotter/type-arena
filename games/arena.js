/* TYPE ARENA 공용 — 한글 자모 판정, 소리, 레벨·미션·약한 글자·내 기록 고스트 */
(function(root){
'use strict';
const ME='typearena.me.v1';
const store={get(k){try{return localStorage.getItem(k)||''}catch(e){return ''}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ── 자모: 실제로 누르는 키 순서로 푼다 ── */
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG=['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅗㅏ','ㅗㅐ','ㅗㅣ','ㅛ','ㅜ','ㅜㅓ','ㅜㅔ','ㅜㅣ','ㅠ','ㅡ','ㅡㅣ','ㅣ'];
const JONG=['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const SPLIT={'ㅘ':'ㅗㅏ','ㅙ':'ㅗㅐ','ㅚ':'ㅗㅣ','ㅝ':'ㅜㅓ','ㅞ':'ㅜㅔ','ㅟ':'ㅜㅣ','ㅢ':'ㅡㅣ','ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'};
function charKeys(c){
  const n=c.charCodeAt(0)-0xAC00;
  if(n>=0&&n<11172) return CHO[Math.floor(n/588)]+JUNG[Math.floor(n%588/28)]+JONG[n%28];
  return SPLIT[c]||c;
}
const cache={};
function keys(s){
  if(cache[s]) return cache[s];
  let out='';for(const c of s) out+=charKeys(c);
  if(s.length<60) cache[s]=out;
  return out;
}
const isHangul=c=>/[\u3131-\u318E\uAC00-\uD7A3\u1100-\u11FF\u00B7\u2022\u119E\u11A2]/.test(c);
/* typed: 입력칸 글자, 앞쪽 skip 키는 이미 끝난 낱말 몫 */
function match(typed,target,skip){
  const tk=keys(typed).slice(skip||0), gk=keys(target);
  let k=0;while(k<tk.length&&k<gk.length&&tk[k]===gk[k])k++;
  let n=0,acc=0;
  for(const c of target){const l=charKeys(c).length;if(acc+l>k)break;acc+=l;n++;}
  let state='ok';
  if(k<tk.length){
    if(k>=gk.length) state='ok';
    else{
      const last=typed[typed.length-1]||'';
      state=isHangul(last)&&tk.length-k<=charKeys(last).length?'near':'bad';
    }
  }
  return {k,n,total:gk.length,state,done:k>=gk.length&&gk.length>0,typed:tk.length};
}

/* ── 입력칸: 조합 중이어도 다 치면 바로 끝난다 ── */
function Input(field,onInput){
  let composing=false,spent='',bad=false;
  const api={
    match(target){
      const v=field.value.normalize('NFC').replace(/^\s+/,'');
      let skip=0;
      if(spent){
        const vk=keys(v);
        if(vk.startsWith(spent)) skip=spent.length;
        else if(!vk||!spent.startsWith(vk)) spent='';
        else return {k:0,n:0,total:keys(target).length,state:'ok',done:false,typed:0};
      }
      return match(v,target,skip);
    },
    /* 낱말 하나를 끝냈을 때 */
    clear(){
      const v=field.value.normalize('NFC').replace(/^\s+/,'');
      if(composing) spent=keys(v); else{field.value='';spent='';}
      api.mark('ok');
    },
    reset(){spent='';composing=false;field.value='';api.mark('ok');},
    mark(st){
      field.classList.toggle('bad',st==='bad');field.classList.toggle('near',st==='near');
      const first=st==='bad'&&!bad;bad=st==='bad';return first;
    },
    get composing(){return composing}
  };
  field.addEventListener('compositionstart',()=>{composing=true;});
  field.addEventListener('compositionend',()=>{
    composing=false;
    if(spent){const vk=keys(field.value.normalize('NFC').trim());if(vk===spent){field.value='';spent='';}}
    onInput();
  });
  field.addEventListener('input',e=>{composing=!!(e&&e.isComposing)&&composing;onInput();});
  field.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
  return api;
}

/* ── 나의 기록 ── */
const day=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const MISSIONS=[
  {id:'keys',name:'오늘 1,000타 치기',goal:1000,k:'keys'},
  {id:'plays',name:'세 판 하기',goal:3,k:'plays'},
  {id:'race',name:'레이스에서 1등 하기',goal:1,k:'race1'},
  {id:'taxi',name:'택시 손님 8명 태우기',goal:8,k:'rides'},
  {id:'wave',name:'디펜스 웨이브 5까지 가기',goal:5,k:'wave',max:1},
  {id:'acc',name:'정확도 97% 넘기기',goal:97,k:'acc',max:1},
  {id:'combo',name:'레이스에서 콤보 50 넘기기',goal:50,k:'combo',max:1},
  {id:'kill',name:'단어 40개 격추하기',goal:40,k:'kills'},
  {id:'safe',name:'신호 위반 없이 택시 운행 마치기',goal:1,k:'safe'}
];
const num=v=>Math.max(0,Number(v)||0);
function me(){
  let m={};try{m=JSON.parse(store.get(ME)||'{}')||{};}catch(e){m={};}
  ['xp','plays','keys','sec','bestTpm','streak'].forEach(k=>{m[k]=num(m[k]);});
  if(!m.miss||typeof m.miss!=='object')m.miss={};
  if(typeof m.snd!=='boolean')m.snd=true;
  if(!m.daily||m.daily.date!==day()) m.daily=newDaily();
  return m;
}
function newDaily(){
  const d=day();let h=7;for(const c of d)h=(h*31+c.charCodeAt(0))%100003;
  const pool=MISSIONS.map(x=>x.id),ids=[];
  while(ids.length<3){h=(h*1103+12345)%100003;ids.push(pool.splice(h%pool.length,1)[0]);}
  return {date:d,ids,cur:{},done:{},all:false};
}
const save=m=>store.set(ME,JSON.stringify(m));
/* 레벨 L에 필요한 누적 경험치 */
const need=l=>150*(l-1)*l/2+150*(l-1);
function level(xp){let l=1;while(xp>=need(l+1)&&l<999)l++;return {l,from:need(l),to:need(l+1),p:(xp-need(l))/(need(l+1)-need(l))};}
const TITLES=[[1,'첫 손'],[3,'손풀기'],[6,'가벼운 손'],[10,'빠른 손'],[15,'날랜 손'],[20,'번개 손'],[30,'타자 고수'],[40,'타자 명인'],[60,'전설의 손']];
const title=l=>TITLES.filter(t=>t[0]<=l).pop()[1];

function miss(ch){
  if(!ch||!ch.trim())return;
  const m=me();m.miss[ch]=Math.min(30,num(m.miss[ch])+1);save(m);
}
function weakChars(m){
  return Object.keys((m||me()).miss).map(c=>[c,m?num(m.miss[c]):0]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,12).map(x=>x[0]);
}
/* 자주 틀리는 글자가 들어간 문장만 모은 팩 */
function weakPack(){
  const P=root.TA_PACKS;if(!P||!P.daily)return false;
  const cs=weakChars(me());if(cs.length<4)return false;
  const out={};
  ['easy','normal','hard'].forEach(lv=>{
    const all=[].concat(P.daily[lv]||[],P.short[lv]||[],P.long[lv]||[],P.english[lv]||[]);
    out[lv]=all.map(s=>[s,cs.reduce((a,c)=>a+(s.includes(c)?1:0),0)/Math.sqrt(s.length)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,60).map(x=>x[0]);
  });
  if(['easy','normal','hard'].some(l=>out[l].length<8))return false;
  P.weak=out;
  if(root.TA_PACK_META&&!root.TA_PACK_META.some(p=>p.id==='weak')) root.TA_PACK_META.push({id:'weak',name:'약한 글자',desc:'자주 틀린 글자 '+cs.slice(0,6).join(' ')});
  return true;
}

/* 한 판이 끝났을 때. r={mode,keys,sec,acc,xp,ev:{키:값}} */
function finish(r){
  const m=me(),before=level(m.xp),d=m.daily,got=[];
  const tpm=r.sec>3?Math.round(r.keys/r.sec*60):0;
  let xp=Math.round(r.keys*.25*(r.acc>=95?1.2:r.acc>=85?1:.8))+num(r.xp);
  if(r.keys<20){return {xp:0,tpm,html:'',up:false};}
  m.plays++;m.keys+=r.keys;m.sec+=r.sec;
  const newBest=r.keys>=80&&tpm>m.bestTpm;if(newBest)m.bestTpm=tpm;
  if(m.last!==day()){m.streak=m.last===yesterday()?m.streak+1:1;m.last=day();xp+=Math.min(100,m.streak*20);}
  Object.keys(m.miss).forEach(c=>{m.miss[c]=+(m.miss[c]*.93).toFixed(2);if(m.miss[c]<.4)delete m.miss[c];});
  const ev=Object.assign({keys:r.keys,plays:1,acc:r.keys>=80?r.acc:0},r.ev||{});
  d.ids.forEach(id=>{
    const q=MISSIONS.find(x=>x.id===id);if(!q||d.done[id])return;
    const v=num(ev[q.k]);d.cur[id]=q.max?Math.max(num(d.cur[id]),v):num(d.cur[id])+v;
    if(d.cur[id]>=q.goal){d.done[id]=1;xp+=120;got.push(q.name);}
  });
  if(!d.all&&d.ids.every(i=>d.done[i])){d.all=true;xp+=200;got.push('오늘 미션 모두 끝');}
  m.xp+=xp;save(m);
  const a=level(m.xp),up=a.l>before.l;
  const html='<div class="ar-xp"><div class="ar-row"><b>Lv.'+a.l+' '+title(a.l)+'</b><em>+'+xp.toLocaleString('ko-KR')+' XP</em></div>'+
    '<div class="ar-bar"><i style="width:'+Math.round(a.p*100)+'%"></i></div>'+
    (up?'<p class="ar-up">레벨이 올랐어요</p>':'')+
    (newBest?'<p>가장 빠른 타수 '+tpm+'타/분</p>':'')+
    got.map(g=>'<p>미션 완료 · '+g+'</p>').join('')+'</div>';
  setTimeout(()=>sound(up?'level':got.length?'mission':'end'),250);
  return {xp,tpm,html,up};
}

/* ── 고스트: 가장 빨랐던 레이스의 0.5초 간격 거리 ── */
const ghostKey=(p,l)=>'typearena.ghost.race.'+p+'.'+l;
const ghost={
  load(p,l){try{const g=JSON.parse(store.get(ghostKey(p,l))||'null');return Array.isArray(g)&&g.length>4?g:null;}catch(e){return null;}},
  save(p,l,a){store.set(ghostKey(p,l),JSON.stringify(a.map(v=>Math.round(v))));},
  at(g,sec){const i=sec/.5,a=Math.floor(i);if(a>=g.length-1)return g[g.length-1];return g[a]+(g[a+1]-g[a])*(i-a);}
};

/* ── 소리 ── */
let ac=null,on=null;
const sndOn=()=>{if(on===null)on=me().snd;return on;};
function tone(f,t,d,v,type,f2){
  const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;
  o.type=type||'sine';o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);
  g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.006);g.gain.exponentialRampToValueAtTime(.0001,s+d);
  o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+d+.03);
}
function sound(k){
  if(!sndOn())return;
  try{
    const C=root.AudioContext||root.webkitAudioContext;if(!C)return;
    if(!ac)ac=new C();if(ac.state==='suspended')ac.resume();
    if(k==='key')tone(1500+Math.random()*300,0,.025,.018,'square');
    else if(k==='word'){tone(660,0,.08,.05,'triangle');tone(990,.06,.1,.05,'triangle');}
    else if(k==='bad')tone(170,0,.12,.07,'sawtooth',110);
    else if(k==='count')tone(520,0,.12,.07,'triangle');
    else if(k==='go')tone(1040,0,.35,.08,'triangle');
    else if(k==='boost')tone(180,0,.55,.09,'sawtooth',900);
    else if(k==='hit'){tone(900,0,.1,.05,'square',240);tone(140,.02,.16,.1,'sine',60);}
    else if(k==='boom')tone(120,0,.5,.18,'sawtooth',35);
    else if(k==='hurt')tone(260,0,.35,.1,'sawtooth',70);
    else if(k==='red')tone(330,0,.22,.07,'square');
    else if(k==='green'){tone(660,0,.1,.05,'square');}
    else if(k==='horn'){tone(392,0,.28,.06,'square');tone(494,0,.28,.06,'square');}
    else if(k==='end')[523,659,784].forEach((f,i)=>tone(f,i*.1,.25,.05,'triangle'));
    else if(k==='mission')[659,784,988].forEach((f,i)=>tone(f,i*.1,.28,.06,'triangle'));
    else if(k==='level')[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.09,.34,.06,'triangle'));
  }catch(e){}
}
function soundToggle(){on=!sndOn();const m=me();m.snd=on;save(m);if(on)sound('word');return on;}

/* 게임 화면 공통: 소리 단추, 약한 글자 칩, 결과 스타일 */
function setup(){
  const css=document.createElement('style');
  css.textContent='.ar-xp{margin:0 0 12px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);text-align:left}'+
    '.ar-row{display:flex;justify-content:space-between;align-items:center;font-size:12.5px}.ar-row em{font-style:normal;font-weight:900;color:#9dfbc0}'+
    '.ar-bar{height:6px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:7px}.ar-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#62d7ff,#9dfbc0)}'+
    '.card .ar-xp p{margin:6px 0 0;font-size:11.5px;color:#cfe0f5}.card .ar-xp p.ar-up{color:#ffcb66;font-weight:900}'+
    'input.txt.near{border-color:#ffcb66}.card .chips{flex-wrap:wrap}.ar-snd{flex:none}';
  document.head.appendChild(css);
  const p=document.getElementById('pause');
  if(p){
    const b=document.createElement('button');b.type='button';b.className='iconbtn ar-snd';b.setAttribute('aria-label','소리');
    const paint=()=>{b.textContent=sndOn()?'🔊':'🔇';};paint();
    b.addEventListener('click',()=>{soundToggle();paint();const f=document.getElementById('typed');if(f&&!f.disabled)f.focus({preventScroll:true});});
    p.after(b);
  }
  const wk=weakPack(),row=document.querySelector('[data-pack="english"]');
  if(wk&&row){const b=document.createElement('button');b.type='button';b.dataset.pack='weak';b.setAttribute('aria-pressed','false');b.textContent='약한 글자';row.after(b);}
}
root.Arena={keys,match,Input,me,save,level,title,MISSIONS,miss,weakPack,weakChars,finish,ghost,sound,soundToggle,sndOn,setup,day};
})(typeof window!=='undefined'?window:globalThis);
