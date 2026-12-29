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
  {id:'safe',name:'신호 위반 없이 택시 운행 마치기',goal:1,k:'safe'},
  {id:'test',name:'타자 측정 한 번 하기',goal:1,k:'test'},
  {id:'line',name:'오늘의 문장 치기',goal:1,k:'line'},
  {id:'copy',name:'글 하나 끝까지 필사하기',goal:1,k:'copy'},
  {id:'memo',name:'기억에서 7단계 가기',goal:7,k:'memo',max:1}
];
const num=v=>Math.max(0,Number(v)||0);
function me(){
  let m={};try{m=JSON.parse(store.get(ME)||'{}')||{};}catch(e){m={};}
  ['xp','plays','keys','sec','bestTpm','streak'].forEach(k=>{m[k]=num(m[k]);});
  if(!m.miss||typeof m.miss!=='object')m.miss={};
  if(typeof m.snd!=='boolean')m.snd=true;
  ['keyMiss','hist','skin','lines','copied','memo'].forEach(k=>{if(!m[k]||typeof m[k]!=='object')m[k]={};});
  if(!Array.isArray(m.tests))m.tests=[];if(typeof m.name!=='string')m.name='';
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

function miss(ch,key){
  if(!ch||!ch.trim())return;
  const m=me();if(key&&key.trim())m.keyMiss[key]=num(m.keyMiss[key])+1;m.miss[ch]=Math.min(30,num(m.miss[ch])+1);save(m);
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
  {const h=m.hist[day()]||[0,0,0,0,0];h[0]+=r.keys;h[1]+=Math.round(r.sec);h[2]++;if(r.keys>=60)h[3]=Math.max(h[3],tpm);h[4]+=Math.round(r.keys*r.acc/100);m.hist[day()]=h;
    const ds=Object.keys(m.hist).sort();while(ds.length>400)delete m.hist[ds.shift()];}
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
    (up?'<p class="ar-up">레벨이 올랐어요</p>':'')+(up?SKIN_KINDS.map(k=>SKINS[k].find(q=>q.lv>before.l&&q.lv<=a.l)).filter(Boolean).map(q=>'<p class="ar-up">새 색 · '+q.n+'</p>').join(''):'')+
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

/* ── 차고: 레벨이 오르면 열리는 색 ── */
const SKINS={
  kart:[{id:'mint',n:'풀빛 카트',lv:1,c:'#1f9d68',a:'#9dfbc0'},{id:'tangerine',n:'귤색 카트',lv:2,c:'#e8602c',a:'#ffd9a8'},{id:'ink',n:'먹색 카트',lv:4,c:'#5a6173',a:'#ff6a3d'},{id:'cream',n:'크림 카트',lv:7,c:'#e9dfc8',a:'#c2452d'},{id:'plum',n:'자두 카트',lv:11,c:'#7a2f57',a:'#ffc4dc'},{id:'gold',n:'금빛 카트',lv:16,c:'#c8962a',a:'#fff2b8'}],
  taxi:[{id:'yellow',n:'노란 택시',lv:1,c:'#ffce6a',a:'#c79a3f'},{id:'orange',n:'주황 택시',lv:3,c:'#ff8a4a',a:'#b9501c'},{id:'white',n:'하얀 택시',lv:5,c:'#eef0ee',a:'#9aa3a3'},{id:'black',n:'모범 택시',lv:9,c:'#4a4f5e',a:'#e6b84e'},{id:'green',n:'초록 택시',lv:13,c:'#4aa66c',a:'#256b41'}],
  gun:[{id:'mint',n:'풀빛 포탑',lv:1,c:'#76f5ca',a:'#2f7f6b'},{id:'coral',n:'산호 포탑',lv:4,c:'#ff9a7d',a:'#a8432c'},{id:'sky',n:'하늘 포탑',lv:8,c:'#9ad4ff',a:'#2f5f91'},{id:'lemon',n:'레몬 포탑',lv:12,c:'#ffe98a',a:'#8f7414'}]
};
const SKIN_KINDS=['kart','taxi','gun'];
let skinCache={};
function skin(kind){
  if(skinCache[kind])return skinCache[kind];
  const m=me(),l=level(m.xp).l,list=SKINS[kind];
  return skinCache[kind]=list.find(q=>q.id===m.skin[kind]&&q.lv<=l)||list[0];
}
function setSkin(kind,id){const m=me(),q=SKINS[kind].find(x=>x.id===id);if(!q||q.lv>level(m.xp).l)return false;m.skin[kind]=id;save(m);skinCache={};return true;}

/* ── 같은 문장으로 겨루기: 씨앗과 내 주행을 주소에 담는다 ── */
function seeded(n){let s=(n>>>0)||1;return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function packLog(log){let sum=0,o='';log.slice(0,600).forEach(v=>{const d=Math.max(0,Math.min(35,Math.round(v)-sum));sum+=d;o+=d.toString(36);});return o;}
function duelLink(d){return './typerace.html?d='+['1',d.pack,d.level,d.seed.toString(36),Math.round(d.sec*10).toString(36),packLog(d.log)].join('.')+(d.name?'&n='+encodeURIComponent(d.name):'');}
function readDuel(q){
  const m=/^1\.([a-z]{2,10})\.(easy|normal|hard)\.([0-9a-z]{1,7})\.([0-9a-z]{1,5})\.([0-9a-z]{5,600})$/.exec(q.get('d')||'');
  if(!m||!root.TA_PACKS||!root.TA_PACKS[m[1]]||m[1]==='weak'||m[1]==='mine')return null;
  let sum=0;const log=[...m[5]].map(c=>sum+=parseInt(c,36));
  return {pack:m[1],level:m[2],seed:parseInt(m[3],36),sec:parseInt(m[4],36)/10,log,name:(q.get('n')||'').replace(/[<>&"]/g,'').slice(0,10)||'상대'};
}
async function share(o){
  try{if(navigator.share){await navigator.share(o);return 'ok';}}catch(e){if(e&&e.name==='AbortError')return 'cancel';}
  const t=[o.text,o.url].filter(Boolean).join('\n');
  try{await navigator.clipboard.writeText(t);return 'copy';}catch(e){}
  try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();return 'copy';}catch(e){return 'fail';}
}

/* ── 내 문장 ── */
const MINE='typearena.mine.v1';
function mine(){try{const a=JSON.parse(store.get(MINE)||'[]');return Array.isArray(a)?a.filter(s=>typeof s==='string'&&s.trim()):[];}catch(e){return [];}}
function setMine(text){
  const out=[];String(text).normalize('NFC').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u2026/g,'...').replace(/[\u2013\u2014]/g,'-').split(/\n+/).forEach(l=>{
    l=l.replace(/\s+/g,' ').trim();
    while(l.length>70){let c=l.lastIndexOf(' ',70);if(c<20)c=70;out.push(l.slice(0,c).trim());l=l.slice(c).trim();}
    if(l)out.push(l);
  });
  const a=out.slice(0,200);store.set(MINE,JSON.stringify(a));minePack();return a;
}
function minePack(){
  const P=root.TA_PACKS,M=root.TA_PACK_META,a=mine();if(!P)return false;
  const i=M?M.findIndex(x=>x.id==='mine'):-1;
  if(a.length<3){delete P.mine;if(i>=0)M.splice(i,1);return false;}
  P.mine={easy:a,normal:a,hard:a};
  if(M&&i<0)M.push({id:'mine',name:'내 문장',desc:'내가 넣은 문장 '+a.length+'줄'});
  return true;
}
const packName=id=>((root.TA_PACK_META||[]).find(p=>p.id===id)||{}).name||id;

/* ── 화면 색 ── */
function theme(set){
  if(set!==undefined)store.set('typearena.theme',set);
  const t=store.get('typearena.theme'),dark=t==='dark'||(t!=='light'&&!(root.matchMedia&&matchMedia('(prefers-color-scheme:light)').matches));
  document.documentElement.dataset.theme=dark?'dark':'light';
  const m=document.querySelector('meta[name="theme-color"]');if(m&&!document.body?.classList.contains('game'))m.content=dark?'#1b1c1f':'#e9e5dc';
  return t==='light'||t==='dark'?t:'auto';
}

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

/* 게임 화면 공통 */
const IC={
  pause:'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
  on:'<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>',off:'<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>'
};
function leave(){
  const same=document.referrer&&document.referrer.split('#')[0].split('?')[0].replace(/index\.html$/,'')===new URL('../',location.href).href;
  if(same&&history.length>1)history.back();else location.replace('../');
}
let pauseEl=null,pausedNow=false;
function pauseUI(v,force){
  v=!!v;if(!pauseEl||(v===pausedNow&&!force))return;pausedNow=v;const {p,o}=pauseEl;
  p.innerHTML=v?IC.play:IC.pause;p.dataset.s=v?'1':'';p.setAttribute('aria-label',v?'계속하기':'잠깐 멈추기');
  o.hidden=!v;if(v)o.querySelector('button').focus({preventScroll:true});
}
function setup(){
  document.body.classList.add('game');
  const p=document.getElementById('pause'),f=()=>{const t=document.getElementById('typed');if(t&&!t.disabled)t.focus({preventScroll:true});};
  if(p){
    const b=document.createElement('button');b.type='button';b.className='iconbtn ar-snd';
    const paint=()=>{b.innerHTML=sndOn()?IC.on:IC.off;b.setAttribute('aria-label',sndOn()?'소리 끄기':'소리 켜기');};paint();
    b.addEventListener('click',()=>{soundToggle();paint();f();});p.after(b);
    /* 일시정지 창 */
    const o=document.createElement('div');o.className='overlay ar-pause';o.hidden=true;
    o.innerHTML='<div class="card"><h1>잠깐 멈춤</h1><button class="start" type="button" data-a="go">계속하기</button><button class="tomenu" type="button" data-a="re">처음부터</button><button class="tomenu" type="button" data-a="out">나가기</button></div>';
    document.body.appendChild(o);
    pauseEl={p,o};pauseUI(false,true);
    o.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;
      if(a.dataset.a==='go')p.click();
      else if(a.dataset.a==='re'){pauseUI(false);root.__arRestart?root.__arRestart():document.getElementById('again').click();}
      else leave();});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.disabled){e.preventDefault();p.click();}});
  }
  const pick=document.getElementById('pick');
  if(pick){pick.textContent='나가기';pick.addEventListener('click',e=>{e.stopImmediatePropagation();const s=p&&!p.disabled&&!p.dataset.s;if(s)p.click();else leave();},true);}
  minePack();weakPack();
  const row=document.querySelector('.chips [data-pack]');
  if(row&&root.TA_PACK_META){
    const box=row.parentElement;
    root.TA_PACK_META.forEach(m=>{let b=box.querySelector('[data-pack="'+m.id+'"]');
      if(!b){b=document.createElement('button');b.type='button';b.dataset.pack=m.id;b.setAttribute('aria-pressed','false');}
      b.textContent=m.name;box.appendChild(b);});
  }
}
root.Arena={keys,match,Input,me,save,level,title,MISSIONS,miss,weakPack,weakChars,finish,ghost,sound,soundToggle,sndOn,setup,day,SKINS,SKIN_KINDS,skin,setSkin,seeded,duelLink,readDuel,share,mine,setMine,minePack,packName,theme,leave,IC,need,TITLES,pauseUI};
})(typeof window!=='undefined'?window:globalThis);
