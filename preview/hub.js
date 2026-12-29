(function(){
'use strict';
const A=Arena,T=TA_TEXTS,$=(s,r)=>(r||document).querySelector(s);
const ONE='typearena.v1',SEL='typearena.sel';
const LV={easy:'쉬움',normal:'보통',hard:'어려움'};
const GAMES=[
  {id:'typerace',k:'race',n:'레이스',d:'문장을 치면 차가 달려요. 차 세 대와 내 최고 기록을 따라잡아 보세요.',lower:1},
  {id:'typetaxi',k:'taxi',n:'택시',d:'손님을 태우고 달려요. 빨간불에는 손을 멈추고, 빨리 도착하면 팁이 많아요.'},
  {id:'typedefense',k:'defense',n:'디펜스',d:'떨어지는 단어를 쳐서 막아요. 웨이브마다 강화를 하나 골라요.'},
  {id:'memory',k:'memory',n:'기억',d:'잠깐 보여 주고 사라진 말을 기억해서 쳐요. 갈수록 길어져요.',nopack:1}
];
const G=id=>GAMES.find(g=>g.id===id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const read=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}},write=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const nf=n=>Math.round(n).toLocaleString('ko-KR');
const today=A.day();
A.minePack();A.weakPack();A.theme();

/* ── 최고 기록: 예전과 같은 자리에 ── */
function collect(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('appverse.typing.')===0&&k.indexOf('.best.')>0)o[k]=localStorage.getItem(k);}}catch(e){}return o;}
let recs={};
(function(){let s=null;try{s=JSON.parse(read(ONE)||'null');}catch(e){}s=s&&s.records?s:{v:1,records:{},createdAt:Date.now()};
  Object.keys(s.records).forEach(k=>{if(!read(k))write(k,s.records[k]);});
  recs=s.records=collect();s.updatedAt=Date.now();write(ONE,JSON.stringify(s));})();
function parts(k){const m=/^appverse\.typing\.(race|taxi|defense|memory)\.best\.v2\.(.*)$/.exec(k);if(!m)return null;const r=m[2].split('.');return {g:GAMES.find(x=>x.k===m[1]),level:r[r.length-1],pack:r.slice(0,-1).join('.')};}
const val=(g,v)=>{v=Number(v);if(!g.lower)return nf(v)+'점';return v<60?v.toFixed(1)+'초':Math.floor(v/60)+'분 '+Math.round(v%60)+'초';};
function bestOf(g){let b=null;Object.keys(recs).forEach(k=>{const p=parts(k),n=Number(recs[k]);if(!p||p.g!==g||!(n>0))return;if(!b||(g.lower?n<b.v:n>b.v))b={v:n,p};});return b;}
const bestAt=(g,pack,lv)=>Number(recs['appverse.typing.'+g.k+'.best.v2.'+(g.nopack?'':pack+'.')+lv]||0);

let sel={mode:'typerace',pack:'daily',level:'easy'};
try{sel=Object.assign(sel,JSON.parse(read(SEL)||'{}'));}catch(e){}
function fixSel(){if(!G(sel.mode))sel.mode='typerace';if(!TA_PACK_META.some(p=>p.id===sel.pack))sel.pack='daily';if(!LV[sel.level])sel.level='easy';}
fixSel();const keep=()=>write(SEL,JSON.stringify(sel));

/* ── 그림 ── */
const kart=(c,a,x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-19 5v-7q3-3 10-3H6q11 2 15 8v3h-40z" fill="${c}"/><path d="M-21-9h5v2h-5zM-19.500-8h2v6h-2z" fill="${a}"/><path d="M-19 3h39v2h-39z" fill="${a}"/><circle cx="-2" cy="-9" r="4.800" fill="${a}"/><path d="M-.6-10h4v2.600h-4z" fill="#1d2530"/><circle cx="-11" cy="6" r="4.600" fill="#0a0f18"/><circle cx="12" cy="6" r="4.600" fill="#0a0f18"/><circle cx="-11" cy="6" r="1.700" fill="#aab"/><circle cx="12" cy="6" r="1.700" fill="#aab"/></g>`;
const taxi=(c,a,x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-17" y="-30" width="34" height="60" rx="9" fill="${c}" stroke="${a}" stroke-width="1.500"/><rect x="-12" y="-24" width="24" height="15" rx="4" fill="#101a29"/><rect x="-11" y="11" width="22" height="12" rx="4" fill="#101a29"/><rect x="-5" y="-34" width="10" height="5" rx="2" fill="#fff3c8"/><path d="M-21-19h4v8h-4zM17-19h4v8h-4z" fill="${a}"/><path d="M-13-31h7v3h-7zM6-31h7v3H6z" fill="#fffbe8"/><text x="0" y="4" text-anchor="middle" font-size="8" font-weight="900" fill="${c==='#4a4f5e'?'#e6b84e':'#2b1b06'}">TAXI</text></g>`;
const gun=(c,a,x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><g transform="rotate(24)"><rect x="-3.500" y="-27" width="7" height="22" fill="${c}"/><rect x="-4.500" y="-30" width="9" height="5" fill="#fff"/></g><path d="M-14 2a14 14 0 0 1 28 0z" fill="${a}"/><circle cy="-3" r="4.500" fill="${c}"/></g>`;
const word=(t,x,y,w,on)=>`<rect x="${x}" y="${y}" width="${w}" height="26" rx="7" fill="${on?'#3a2140':'#22375c'}" stroke="${on?'#ff9a7d':'#48638f'}" stroke-width="1.500"/><text x="${x+w/2}" y="${y+18}" text-anchor="middle" font-size="14" font-weight="800" fill="#f3f6ff">${t}</text>`;
const svg=(b,v)=>`<svg viewBox="${v||'0 0 240 120'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${b}</svg>`;
function art(id){
  const s=A.skin(id==='typerace'?'kart':id==='typetaxi'?'taxi':'gun');
  if(id==='typerace')return svg(`<rect width="240" height="62" fill="#e98a5b"/><circle cx="182" cy="42" r="20" fill="#ffe0a3"/><path d="M0 60l40-26 34 20 40-32 48 34 34-18 44 24v10H0z" fill="#8a4a55"/><rect y="60" width="240" height="8" fill="#3f7a55"/><rect y="67" width="240" height="60" fill="#3a3f4e"/><path d="M0 84h240M0 102h240" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="16 14"/><path d="M212 67h7v53h-7z" fill="#fff"/><path d="M212 67h3.500v6.600H212zM215.500 73.600h3.500v6.600h-3.500zM212 80.200h3.500v6.600H212zM215.500 86.800h3.500v6.600h-3.500zM212 93.400h3.500v6.600H212zM215.500 100h3.500v6.600h-3.500zM212 106.600h3.500v6.600H212z" fill="#111"/>${kart('#3f8be0','#a9d4ff',62,74,.95)}${kart(s.c,s.a,142,97,1.45)}`);
  if(id==='typetaxi')return svg(`<rect width="240" height="120" fill="#263044"/><rect width="64" height="120" fill="#1a2233"/><rect x="176" width="64" height="120" fill="#1a2233"/><g fill="#ffc96b" fill-opacity=".85"><path d="M14 14h9v11h-9zM36 14h9v11h-9zM14 44h9v11h-9zM36 74h9v11h-9zM192 22h9v11h-9zM214 52h9v11h-9zM192 82h9v11h-9zM214 82h9v11h-9z"/></g><path d="M120 0v120" stroke="#e9ecf3" stroke-opacity=".5" stroke-width="3" stroke-dasharray="18 14"/><g fill="#eef1f7"><path d="M70 20h10v20H70zM88 20h10v20H88zM106 20h10v20h-10zM124 20h10v20h-10zM142 20h10v20h-10zM160 20h10v20h-10z"/></g><rect x="178" y="6" width="17" height="38" rx="5" fill="#0d1220"/><circle cx="186.500" cy="16" r="5.500" fill="#ff5a5f"/><circle cx="186.500" cy="33" r="5.500" fill="#234032"/>${taxi(s.c,s.a,98,86,.98)}`);
  if(id==='typedefense')return svg(`<rect width="240" height="120" fill="#17223c"/><g fill="#cfe0ff"><circle cx="20" cy="18" r="1.200"/><circle cx="66" cy="50" r="1.500"/><circle cx="212" cy="22" r="1.500"/><circle cx="190" cy="66" r="1.200"/><circle cx="108" cy="12" r="1.200"/><circle cx="34" cy="76" r="1.200"/></g><path d="M0 104h14V92h12v12h10V86h16v18h12V96h14v8h84V90h14v14h12V84h15v20h12V94h13v10h12v16H0z" fill="#0c1428"/><path d="M0 104h240" stroke="#7fe0bd" stroke-width="2.500"/><path d="M128 84L160 40" stroke="#fff0c0" stroke-width="3.500"/>${word('구름',46,18,50)}${word('떡볶이',134,14,62,1)}${word('새벽',72,50,50)}${gun(s.c,s.a,120,102,1.05)}`);
  return svg(`<rect width="240" height="120" fill="#e9c46a"/><g transform="translate(120 61) scale(.88)"><g transform="rotate(-9) translate(-62 2)"><rect x="-25" y="-29" width="50" height="58" rx="8" fill="#c29a3e"/><rect x="-25" y="-33" width="50" height="56" rx="8" fill="#fffaf0"/><text y="6" text-anchor="middle" font-size="27" font-weight="900" fill="#2a2620">기</text></g><g><rect x="-25" y="-29" width="50" height="58" rx="8" fill="#c29a3e"/><rect x="-25" y="-33" width="50" height="56" rx="8" fill="#e4502a"/><path d="M-9-13q0-9 9-9t9 8q0 5-6 8-3 2-3 6M0 9v1" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g><g transform="rotate(8) translate(62 2)"><rect x="-25" y="-29" width="50" height="58" rx="8" fill="#c29a3e"/><rect x="-25" y="-33" width="50" height="56" rx="8" fill="#e4502a"/><path d="M-9-13q0-9 9-9t9 8q0 5-6 8-3 2-3 6M0 9v1" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></g>`);
}
const chev='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',enter='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v7a3 3 0 0 1-3 3H5M9 10.500L4.500 15 9 19.500"/></svg>';

/* ── 화면 ── */
let tab='play';
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);};
const lineToday=()=>T.today[dayNo()%T.today.length];
function vPlay(){
  const m=A.me(),l=A.level(m.xp),g=G(sel.mode),ln=m.lines[today],d=m.daily;
  return `<div class="cols"><section class="stack">
    <button class="key line" type="button" data-go="line"><small><span>오늘의 문장</span>${ln?`<b class="num">${nf(ln.tpm)}타</b>`:''}</small><p>${esc(lineToday())}</p></button>
    <button class="key hot go" type="button" data-a="again"><span><b>${m.plays?'이어서 하기':'바로 시작'}</b><em>${g.n}${g.nopack?'':' · '+esc(A.packName(sel.pack))} · ${LV[sel.level]}</em></span>${enter}</button>
    <div class="games">${GAMES.map(x=>{const b=bestOf(x);return `<button class="key gcard" type="button" data-game="${x.id}"><span class="art">${art(x.id)}</span><span class="tx"><b>${x.n}</b><em>${b?'최고 '+val(x,b.v):'처음 하는 게임'}</em></span></button>`;}).join('')}</div>
  </section><section>
    <h2>레벨</h2><div class="lv"><div class="ring" style="--p:${Math.round(l.p*100)}"><b>${l.l}</b></div><div><b>${A.title(l.l)}</b><span class="num">다음 레벨까지 ${nf(l.to-m.xp)}</span></div></div>
    <h2>오늘 미션 <small>${d.ids.filter(i=>d.done[i]).length} / 3</small></h2><ul class="ms">${d.ids.map(id=>{const q=A.MISSIONS.find(x=>x.id===id);if(!q)return '';const c=Math.min(q.goal,Math.round(d.cur[id]||0)),ok=!!d.done[id];return `<li class="${ok?'ok':''}"><span>${q.name}</span><em>${ok?'끝':nf(c)+' / '+nf(q.goal)}</em><i style="--w:${Math.round((ok?1:c/q.goal)*100)}%"></i></li>`;}).join('')}</ul>
    <h2>차고</h2>${vSkins()}
  </section></div>`;
}
const pick1=k=>k==='kart'?s=>svg(kart(s.c,s.a,30,24,1.25),'0 0 60 44'):k==='taxi'?s=>svg(`<g transform="rotate(90 40 22)">${taxi(s.c,s.a,40,22,.68)}</g>`,'0 0 80 44'):s=>svg(gun(s.c,s.a,30,36,1.05),'0 0 60 44');
function vSkins(){
  const m=A.me(),l=A.level(m.xp).l;
  return A.SKIN_KINDS.map(k=>`<div class="skins">${A.SKINS[k].map(s=>{const ok=s.lv<=l;return `<button class="key${ok?'':' lk'}" type="button" data-skin="${k}.${s.id}" aria-pressed="${A.skin(k).id===s.id}">${pick1(k)(s)}${ok?s.n.split(' ')[0]:'레벨 '+s.lv}</button>`;}).join('')}</div>`).join('');
}
function vTrain(){
  const m=A.me(),bt=n=>{const a=m.tests.filter(t=>t.len===n);return a.length?'최고 '+nf(Math.max(...a.map(t=>t.tpm)))+'타':'처음 재 보기';},mine=A.mine(),wk=A.weakPack(),wc=A.weakChars(m);
  const cp=id=>m.copied[id];
  return `<div class="cols"><section>
    <h2>타자 측정</h2><div class="two"><button class="key hot big" type="button" data-test="60"><b>1분</b><em class="num">${bt(60)}</em></button><button class="key big" type="button" data-test="180"><b>3분</b><em class="num">${bt(180)}</em></button></div>
    <h2>필사</h2><div class="stack">${T.pieces.map(p=>`<button class="key row" type="button" data-copy="${p.id}"><span><b>${esc(p.t)}</b><em>${esc(p.a)} · ${p.x.filter(Boolean).length}줄</em></span>${cp(p.id)?`<u>${nf(cp(p.id).tpm)}타</u>`:''}${chev}</button>`).join('')}</div>
  </section><section>
    <h2>자리 연습</h2><div class="drills">${T.drills.map(d=>`<button class="key" type="button" data-drill="${d.id}"><b>${d.t}</b><em>${esc(d.s)}</em>${cp(d.id)?`<u>정확도 ${cp(d.id).acc}%</u>`:''}</button>`).join('')}</div>
    <h2>내 문장</h2><button class="key row" type="button" data-a="mine"><span><b>${mine.length?mine.length+'줄 넣어 둠':'직접 넣기'}</b><em>${mine.length?esc(mine[0]):'좋아하는 글, 시험 범위, 영어 단어'}</em></span>${chev}</button>
    <h2>약한 글자</h2>${wk?`<button class="key row" type="button" data-weak="1"><span><b>${wc.slice(0,7).join(' ')}</b><em>자주 틀린 글자가 든 문장으로 1분</em></span>${chev}</button>`:`<p class="empty">게임이나 연습에서 틀린 글자가 네 개 넘게 모이면 그 글자만 모아 연습할 수 있어요.</p>`}
  </section></div>`;
}
function chart(m){
  const ds=Object.keys(m.hist).filter(d=>m.hist[d][3]>0).sort().slice(-30);
  if(ds.length<2)return '<p class="empty">이틀 넘게 하면 빨라지는 모습을 그래프로 볼 수 있어요.</p>';
  const v=ds.map(d=>m.hist[d][3]),mx=Math.ceil(Math.max(...v)/50)*50,mn=Math.max(0,Math.floor(Math.min(...v)/50)*50-(Math.min(...v)===mx?50:0)),X=i=>40+i/(ds.length-1)*300,Y=n=>14+(1-(n-mn)/Math.max(1,mx-mn))*112;
  return `<svg class="chart" viewBox="0 0 352 156" role="img" aria-label="날마다 가장 빨랐던 타수">${[mn,(mn+mx)/2,mx].map(n=>`<path class="g" d="M40 ${Y(n)}h304"/><text x="32" y="${Y(n)+4}" text-anchor="end">${Math.round(n)}</text>`).join('')}<path class="l" d="M${v.map((n,i)=>X(i).toFixed(1)+' '+Y(n).toFixed(1)).join('L')}"/>${v.length<16?v.map((n,i)=>`<circle class="d" cx="${X(i)}" cy="${Y(n)}" r="3.500"/>`).join(''):`<circle class="d" cx="${X(v.length-1)}" cy="${Y(v[v.length-1])}" r="4.500"/>`}<text x="40" y="150">${ds[0].slice(5).replace('-','.')}</text><text x="340" y="150" text-anchor="end">${ds[ds.length-1].slice(5).replace('-','.')}</text></svg>`;
}
function calendar(m){
  const n=dayNo(),wd=new Date().getDay(),weeks=innerWidth>=600?18:15,out=[];
  for(let i=weeks*7-1-(6-wd);i>=0;i--){const d=new Date((n-i)*864e5).toISOString().slice(0,10),k=(m.hist[d]||[0])[0];out.push(`<i class="${k>=2500?'n3':k>=800?'n2':k?'n1':''}" title="${d} ${nf(k)}타"></i>`);}
  for(let i=wd;i<6;i++)out.push('<i class="f"></i>');
  return `<div class="cal">${out.join('')}</div>`;
}
const ROWS=['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ','ㅁㄴㅇㄹㅎㅗㅓㅏㅣ','ㅋㅌㅊㅍㅠㅜㅡ'],ALT={'ㅃ':'ㅂ','ㅉ':'ㅈ','ㄸ':'ㄷ','ㄲ':'ㄱ','ㅆ':'ㅅ','ㅒ':'ㅐ','ㅖ':'ㅔ'};
function heat(m){
  const c={};Object.keys(m.keyMiss).forEach(k=>{const q=ALT[k]||k;c[q]=(c[q]||0)+m.keyMiss[k];});
  const mx=Math.max(4,...Object.values(c));if(!Object.keys(c).length)return '<p class="empty">틀린 글쇠가 생기면 여기에 진하게 보여요.</p>';
  return `<div class="kb" aria-label="자주 틀리는 글쇠">${ROWS.map(r=>`<div>${[...r].map(k=>{const p=Math.round((c[k]||0)/mx*100);return `<span style="--m:${p}" class="${p>58?'h':''}" title="${Math.round(c[k]||0)}번">${k}</span>`;}).join('')}</div>`).join('')}</div>`;
}
function vMe(){
  const m=A.me(),avg=m.sec>30?m.keys/m.sec*60:0,hr=m.sec/3600;
  const rows=Object.keys(recs).map(k=>({p:parts(k),v:recs[k]})).filter(r=>r.p&&Number(r.v)>0).sort((a,b)=>GAMES.indexOf(a.p.g)-GAMES.indexOf(b.p.g)||a.p.pack.localeCompare(b.p.pack)||Object.keys(LV).indexOf(a.p.level)-Object.keys(LV).indexOf(b.p.level));
  return `<div class="sum"><div><b>${nf(m.bestTpm)}</b><span>가장 빠른 타수</span></div><div><b>${nf(avg)}</b><span>평균 타수</span></div><div><b>${nf(m.keys)}</b><span>지금까지 친 글쇠</span></div><div><b>${hr<1?Math.round(m.sec/60)+'분':hr.toFixed(1)+'시간'}</b><span>${m.streak>1?m.streak+'일 연속':m.plays+'판'}</span></div></div>
  <div class="cols"><section><h2>빨라진 정도</h2>${chart(m)}<h2>친 날</h2>${calendar(m)}</section><section><h2>자주 틀리는 글쇠</h2>${heat(m)}</section></div>
  <h2>최고 기록</h2>${rows.length?`<div class="recs">${rows.map(r=>`<div><span>${r.p.g.n}${r.p.pack?' · '+esc(A.packName(r.p.pack)):''} · ${LV[r.p.level]||esc(r.p.level)}</span><b>${val(r.p.g,r.v)}</b></div>`).join('')}</div>`:'<p class="empty">아직 기록이 없어요.</p>'}`;
}
function paint(top){
  $('#title').textContent={play:'TYPE ARENA',train:'연습',me:'기록'}[tab];
  document.querySelectorAll('[data-tab]').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#main').innerHTML={play:vPlay,train:vTrain,me:vMe}[tab]();
  if(top)scrollTo(0,0);
}
/* ── 뒤로 가기: 창 → 놀기 → 나가기 ── */
const sheetOpen=()=>!$('#sheet').hidden;
function go(t){
  if(t===tab)return scrollTo({top:0,behavior:'smooth'});
  if(t==='play'){if(history.state&&history.state.tab)return history.back();}
  else if(tab==='play')history.pushState({tab:t},'');else history.replaceState({tab:t},'');
  tab=t;paint(1);
}
let lastFocus=null;
function open(html,fill){
  $('#panel').innerHTML=html;if(fill)fill($('#panel'));
  if(!sheetOpen()){lastFocus=document.activeElement;$('#sheet').hidden=false;document.body.style.overflow='hidden';history.pushState({sheet:1,tab},'');$('#panel').focus({preventScroll:true});}
}
function shut(){if(!sheetOpen())return;$('#sheet').hidden=true;document.body.style.overflow='';if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true});}
const close=()=>{if(sheetOpen())history.back();};
addEventListener('popstate',e=>{
  if(sheetOpen()){shut();if(dirty){dirty=0;paint();}return;}
  const t=(e.state&&e.state.tab)||'play';if(t!==tab){tab=t;paint(1);}
});
let dirty=0;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2000);}
const head=t=>`<div class="ph"><b>${t}</b><button type="button" data-a="close" aria-label="닫기"><svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
const packs=()=>`<h3>글감</h3><div class="pick">${TA_PACK_META.map(p=>`<button type="button" data-pack="${p.id}" aria-pressed="${p.id===sel.pack}">${esc(p.name)}</button>`).join('')}</div>`;
const levels=()=>`<h3>난이도</h3><div class="pick">${Object.keys(LV).map(l=>`<button type="button" data-lv="${l}" aria-pressed="${l===sel.level}">${LV[l]}</button>`).join('')}</div>`;
let cur=null;
function gameSheet(){
  const g=cur.g;
  if(g){const b=bestAt(g,sel.pack,sel.level);
    open(head(g.n)+`<p>${g.d}</p>${g.nopack?'':packs()}${levels()}<p class="best">${b?`최고 <b class="num">${val(g,b)}</b>`:'이 조합은 아직 기록이 없어요'}</p><button class="key hot" type="button" data-a="start">시작</button>`);
  }else{
    const a=A.me().tests.filter(t=>t.len===cur.test),r=a.slice(-5).map(t=>t.tpm);
    open(head(cur.test/60+'분 측정')+`<p>첫 글자를 치는 순간부터 시간이 가요.</p>${packs()}${levels()}<p class="best">${r.length?`최근 <b class="num">${r.map(nf).join(', ')}</b>타`:'첫 측정이에요'}</p><button class="key hot" type="button" data-a="start">시작</button>`);
  }
}
const goto=u=>{const o=sheetOpen();shut();o?location.replace(u):location.assign(u);};
function play(){
  keep();const g=cur&&!cur.g?null:(cur?cur.g:G(sel.mode));
  if(!g)return goto('./games/practice.html?m=test&len='+cur.test+'&pack='+sel.pack+'&level='+sel.level);
  if(g.id==='memory')return goto('./games/practice.html?m=memo&level='+sel.level);
  goto('./games/'+g.id+'.html?'+new URLSearchParams({pack:sel.pack,level:sel.level,auto:'1'}));
}
function setSheet(){
  const m=A.me(),t=A.theme();
  open(head('설정')+`<h3>이름</h3><input class="fld" id="nm" maxlength="10" value="${esc(m.name)}" placeholder="도전장에 쓸 이름" autocomplete="off">
  <h3>화면</h3><div class="pick">${[['auto','기기 따라'],['light','밝게'],['dark','어둡게']].map(x=>`<button type="button" data-th="${x[0]}" aria-pressed="${t===x[0]}">${x[1]}</button>`).join('')}</div>
  <h3>소리</h3><div class="pick"><button type="button" data-snd="1" aria-pressed="${m.snd}">켜기</button><button type="button" data-snd="0" aria-pressed="${!m.snd}">끄기</button></div>
  <h3>기록 옮기기</h3><div class="btns" style="margin-top:0"><button class="key" type="button" data-a="out">파일로 저장</button><button class="key" type="button" data-a="in">파일 불러오기</button></div><input type="file" id="fi" accept="application/json,.json" hidden>`);
  $('#nm').addEventListener('input',e=>{const q=A.me();q.name=e.target.value.replace(/[<>&"]/g,'').trim();A.save(q);});
  $('#fi').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>bring(String(r.result));r.readAsText(f);e.target.value='';});
}
const OURS=k=>/^(typearena\.|appverse\.typing\.)/.test(k);
function dump(){
  const o={app:'typearena',v:1,at:new Date().toISOString(),data:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(OURS(k))o.data[k]=localStorage.getItem(k);}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='type-arena-'+today+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function bring(txt){
  let o=null;try{o=JSON.parse(txt);}catch(e){}
  if(!o||o.app!=='typearena'||!o.data||typeof o.data!=='object')return toast('TYPE ARENA 기록 파일이 아니에요');
  const ks=Object.keys(o.data).filter(k=>OURS(k)&&typeof o.data[k]==='string');
  open(head('기록 바꾸기')+`<p>지금 이 기기의 기록을 지우고, 파일의 기록(${esc(String(o.at||'').slice(0,10))})으로 바꿔요.</p><div class="btns"><button class="key" type="button" data-a="close">그만두기</button><button class="key hot" type="button" id="doit">바꾸기</button></div>`);
  $('#doit').onclick=()=>{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(OURS(k))localStorage.removeItem(k);}ks.forEach(k=>write(k,o.data[k]));location.reload();};
}
function mineSheet(){
  const a=A.mine();
  open(head('내 문장')+`<p>한 줄에 한 문장씩 넣으면 모든 게임과 측정에서 고를 수 있어요. 세 줄부터 돼요.</p><h3>글</h3><textarea class="fld" id="mt" placeholder="여기에 붙여 넣기">${esc(a.join('\n'))}</textarea><div class="btns"><button class="key" type="button" data-a="mclr"${a.length?'':' disabled'}>비우기</button><button class="key hot" type="button" data-a="msave">저장</button></div>${a.length>=3?'<div class="btns" style="grid-template-columns:1fr"><button class="key" type="button" data-a="mplay">이 글 필사하기</button></div>':''}`);
}
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(b=q('[data-tab]'))return go(b.dataset.tab);
  if(b=q('[data-game]')){cur={g:G(b.dataset.game)};sel.mode=cur.g.id;return gameSheet();}
  if(b=q('[data-test]')){cur={test:+b.dataset.test};return gameSheet();}
  if(b=q('[data-pack]')){sel.pack=b.dataset.pack;return gameSheet();}
  if(b=q('[data-lv]')){sel.level=b.dataset.lv;return gameSheet();}
  if(b=q('[data-go]'))return goto('./games/practice.html?m=line');
  if(b=q('[data-copy]'))return goto('./games/practice.html?m=copy&id='+b.dataset.copy);
  if(b=q('[data-drill]'))return goto('./games/practice.html?m=drill&id='+b.dataset.drill);
  if(b=q('[data-weak]'))return goto('./games/practice.html?m=test&len=60&pack=weak&level=normal');
  if(b=q('[data-skin]')){const [k,id]=b.dataset.skin.split('.');if(A.setSkin(k,id)){const x=b.parentElement.scrollLeft,i=[...document.querySelectorAll('.skins')].indexOf(b.parentElement);paint();document.querySelectorAll('.skins')[i].scrollLeft=x;}else toast('레벨 '+A.SKINS[k].find(s=>s.id===id).lv+'에 열려요');return;}
  if(b=q('[data-th]')){A.theme(b.dataset.th);dirty=1;return setSheet();}
  if(b=q('[data-snd]')){if(A.sndOn()!==(b.dataset.snd==='1'))A.soundToggle();return setSheet();}
  if(!(b=q('[data-a]')))return;
  const a=b.dataset.a;
  if(a==='close')close();else if(a==='again'){cur=null;play();}else if(a==='start')play();else if(a==='set')setSheet();else if(a==='mine')mineSheet();
  else if(a==='out'){dump();toast('파일로 저장했어요');}else if(a==='in')$('#fi').click();
  else if(a==='msave'){const n=A.setMine($('#mt').value).length;fixSel();dirty=1;close();toast(n>=3?n+'줄을 넣었어요':n?'세 줄부터 쓸 수 있어요':'비웠어요');}
  else if(a==='mclr'){$('#mt').value='';b.disabled=true;}
  else if(a==='mplay')goto('./games/practice.html?m=copy&id=mine');
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sheetOpen()){e.preventDefault();close();}
  if(e.key==='Enter'&&!e.isComposing&&(document.activeElement===document.body||document.activeElement===$('#panel'))){if(sheetOpen()){const b=$('#panel .key.hot');if(b)b.click();}else if(tab==='play'){cur=null;play();}}
});
matchMedia('(prefers-color-scheme:light)').addEventListener?.('change',()=>A.theme());
let rw=innerWidth>=600;addEventListener('resize',()=>{const w=innerWidth>=600;if(w!==rw&&tab==='me'&&!sheetOpen())paint();rw=w;});
addEventListener('pageshow',e=>{if(e.persisted){shut();recs=collect();A.minePack();A.weakPack();fixSel();paint();}});
/* 바로 가기 주소 */
const h=(location.hash||'').replace(/^#\/?/,'');
const st=history.state;
if(h)history.replaceState(null,'',location.pathname+location.search);
if(h==='train'||h==='me'){history.pushState({tab:h},'');tab=h;}else if(!h&&st&&(st.tab==='train'||st.tab==='me')){tab=st.tab;history.replaceState({tab},'');}
paint();
if(G(h)){cur={g:G(h)};sel.mode=h;gameSheet();}else if(h==='test'){cur={test:60};gameSheet();}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&!location.pathname.includes('/preview/'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
