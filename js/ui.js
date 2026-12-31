/* the page: day screens are redrawn whole; the night's elements stay put and only their contents change,
   so a tap is never lost to a redraw */
const app=document.getElementById('app'),$=s=>app.querySelector(s),$$=s=>[...app.querySelectorAll(s)];
const yuan=n=>(n<0?'−':'')+'¥'+Math.abs(n);
let paused=false,raf=0,lastT=0,unsaved=false;
const keep=()=>{unsaved=!save()};
const announce=t=>{document.getElementById('sr').textContent=t};

function lanterns(){return `<div class="lanterns" aria-hidden="true">${'<i></i>'.repeat(9)}</div>`}
function head(right){return `<header><h1>夜市摊主</h1>${right}${soundBtn()}</header>${unsaved?'<p class="alert">进度没能存下来，关掉页面就会丢失。</p>':''}`}
const soundBtn=()=>`<button class="sound" data-act="sound" aria-label="音效" aria-pressed="${soundOn}" title="音效开关（M）">${speaker(soundOn)}</button>`;
const repText=()=>`口碑 ${G.rep}`;

/* ---------- daytime ---------- */
function render(){
  cancelAnimationFrame(raf);
  const f=document.activeElement&&app.contains(document.activeElement)?document.activeElement.dataset:null,act=f&&f.act,arg=f&&f.arg;
  document.body.className=G.phase;
  app.innerHTML=lanterns()+(G.phase==='prep'?vPrep():vResult());
  // the page was redrawn: put keyboard focus back on the same button
  if(act){const b=$$('[data-act]').find(b=>b.dataset.act===act&&b.dataset.arg===arg);if(b)b.focus({preventScroll:true})}
}
function vPrep(){
  const w=tonight(),cost=planCost(),m=menu(),n=m.reduce((s,d)=>s+G.plan[d],0),total=Object.values(w.mix).reduce((a,b)=>a+b,0);
  const crowd=Object.entries(w.mix).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return head(`<div class="stats"><span>第 ${G.night}/${NIGHTS} 晚</span><span>${repText()}</span><b>${yuan(G.money)}</b></div>`)+`<main class="prep">
  <section class="tonight"><h2>${w.day}，${w.title}</h2><p>${w.note}${G.lent?' 隔壁老板借了你一点本钱。':''}</p>
    <ul class="crowd">${crowd.map(([t,k])=>`<li>${guest(t,0,1)}<span><b>${GUESTS[t].name}</b> 约 ${Math.round(k/total*100)}%<small>爱点${GUESTS[t].likes.map(d=>DISHES[d].name).join('、')}</small></span></li>`).join('')}</ul></section>
  ${G.night===1?`<section class="how"><h2>怎么玩</h2><ol><li>点菜开火，熟了点锅盛起来，放太久会焦。</li><li>客人要辣，就先撒辣椒；没要就别撒。</li><li>点客人上菜。越快，小费越多。</li></ol></section>`:''}
  <section class="menu"><div class="row"><h2>今晚的菜单</h2><span>${m.length}/${menuMax()} 种，共 ${n} 份，预计 ${expected()} 位客人</span></div>
    <p class="soft">料当天买当天用，剩下的隔夜就坏。</p>
    ${Object.entries(DISHES).map(([d,x])=>{const k=G.plan[d]||0;
      return G.own.includes(d)?`<div class="dish ${k?'on':''}">${food(d)}<div class="grow"><b>${x.name}</b><small>成本 ${yuan(x.cost)}，卖 ${yuan(x.price)}，煮 ${x.cook} 秒</small></div>
        <div class="step"><button data-act="less" data-arg="${d}" aria-label="${x.name}少备 1 份" ${k?'':'disabled'}>−</button><output>${k}</output><button data-act="more" data-arg="${d}" aria-label="${x.name}多备 1 份">+</button></div></div>`
      :`<div class="dish locked">${food(d)}<div class="grow"><b>${x.name}</b><small>成本 ${yuan(x.cost)}，卖 ${yuan(x.price)}，煮 ${x.cook} 秒</small></div><button class="buy" data-act="learn" data-arg="${d}" ${G.money<x.unlock?'disabled':''}>学这道菜 ${yuan(x.unlock)}</button></div>`}).join('')}</section>
  <section class="shop"><h2>升级摊位</h2>${Object.entries(UPGRADES).map(([k,u])=>{const c=upCost(k);
    return `<div class="up"><div class="grow"><b>${u.name}</b><small>${c==null?'已经升到顶了':u.note(G.up[k])}</small></div>${c==null?'':`<button class="buy" data-act="upgrade" data-arg="${k}" ${G.money<c?'disabled':''}>${yuan(c)}</button>`}</div>`}).join('')}
    <button class="quiet" data-act="restart">从头再来</button></section>
  </main><div class="open"><span>备料 <b>${yuan(cost)}</b>，剩 ${yuan(G.money-cost)}</span><button class="go" data-act="open" ${m.length?'':'disabled'}>开摊</button></div><div id="tip" role="status"></div>`;
}
function vResult(){
  const l=G.last,end=G.phase==='end',lines=[['营业额',yuan(l.got)],['其中小费',yuan(l.tips)],['备料',yuan(-l.cost)]];
  const advice=l.lost>=3?'走了不少客人。先煮快见底的那一单，或者加个炉头。':l.wrong>=3?'辣度常常弄错，上菜前看一眼客人头上有没有辣椒。':l.burnt>=3?'焦了好几份，别一次开太多火。':l.early?'料提早卖光了，下次可以多备一点。':l.left.reduce((s,[,n])=>s+n,0)>=6?'剩料有点多，下次少备一些。':'这一晚很顺。';
  return head(`<div class="stats"><span>${end?'七晚结束':`第 ${l.night}/${NIGHTS} 晚`}</span><span>${repText()}</span><b>${yuan(G.money)}</b></div>`)+`<main class="result"><section class="receipt">
  ${end?`<p class="rank">${rank(G.total)}</p><p class="center">七个晚上一共赚了 <b>${yuan(G.total)}</b></p><h2>最后一晚</h2>`:`<h2>${WEEK[l.night-1].day}收摊</h2>`}
  <dl>${lines.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div class="sum"><dt>净赚</dt><dd>${yuan(l.profit)}</dd></div></dl>
  <p>招待了 ${l.served} 位客人，${l.lost?`气走 ${l.lost} 位`:'没有气走任何人'}。口碑 ${l.rep>=0?'+':'−'}${Math.abs(l.rep)}。</p>
  ${l.left.length?`<p>剩料倒掉了：${l.left.map(([d,n])=>`${DISHES[d].name} ${n} 份`).join('、')}。</p>`:''}<p class="advice">${advice}</p>
  <button class="go" data-act="${end?'again':'next'}">${end?'再摆一周':'准备下一晚'}</button></section></main>`;
}

/* ---------- night ---------- */
const KEYS={dish:'123456',pan:'QWERT',seat:'ASDF'};
function renderNight(){
  document.body.className='night';paused=false;
  app.innerHTML=lanterns()+`<div class="hud"><div class="clock"><span id="clock"></span><i><b id="time"></b></i></div><span id="rep"></span><b id="got"></b>${soundBtn()}<button id="pause" data-act="pause">暂停</button></div>
  <div class="stall"><div class="awning" aria-hidden="true"></div>
    <div class="street">${N.q.map((_,i)=>`<button class="seat" data-act="serve" data-arg="${i}"><span class="in"></span><span class="wait"><i></i></span></button>`).join('')}</div>
    <div class="counter"><div class="pans">${N.pans.map((_,i)=>`<button class="pan" data-act="take" data-arg="${i}"><span class="in"></span></button>`).join('')}</div>
      <div class="tray"><div id="hand"></div><button data-act="chili" class="shake">${CHILI}<span>撒辣椒 <kbd>X</kbd></span></button><button data-act="trash" class="quiet">倒掉 <kbd>Z</kbd></button></div></div>
    <div class="dishes" style="--n:${Object.keys(N.stock).length}">${Object.keys(N.stock).map((d,i)=>`<button data-act="cook" data-arg="${d}">${food(d)}<b>${DISHES[d].name}</b><small></small><kbd>${i+1}</kbd></button>`).join('')}</div>
    <div id="cover" hidden><p>暂停中</p><button class="go" data-act="pause">继续</button></div></div><div id="tip" role="status"></div>`;
  lastT=performance.now();raf=requestAnimationFrame(frame);paint();
}
// new contents only when they really changed
function put(el,key,html){if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML=html}}
const set=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
function paint(){
  const left=Math.max(0,NIGHT_SEC-N.t);
  $('#clock').textContent=left?`${Math.floor(left/60)}:${String(Math.floor(left%60)).padStart(2,'0')}`:'最后几位';
  $('#time').style.transform=`scaleX(${left/NIGHT_SEC})`;$('#rep').textContent=repText();$('#got').textContent=yuan(N.got);
  $$('.seat').forEach((el,i)=>{
    const c=N.q[i],f=c?c.wait/c.max:0,mood=f>.5?0:f>.25?1:2;
    put(el.querySelector('.in'),c?`${c.id}${c.d}${c.chili}${mood}`:'',c?`<span class="want">${food(c.d)}${c.chili?CHILI:''}</span>${guest(c.type,mood,c.id)}<kbd>${KEYS.seat[i]}</kbd>`:'');
    el.className=`seat ${c?`m${mood}`:'none'} ${c&&N.hand&&N.hand.d===c.d?'match':''}`;el.disabled=!c;
    set(el,'aria-label',c?`${GUESTS[c.type].name}，要${DISHES[c.d].name}${DISHES[c.d].plain?'':c.chili?'，加辣':'，不辣'}`:'空位');
    el.querySelector('.wait i').style.transform=`scaleX(${f})`;
  });
  $$('.pan').forEach((el,i)=>{
    const p=N.pans[i],s=panState(p),x=p&&DISHES[p.d];
    put(el.querySelector('.in'),p?p.d+s:'',p?`${food(p.d)}<em>${{cooking:'',ready:'熟了',burnt:'焦了，铲掉'}[s]}</em><kbd>${KEYS.pan[i]}</kbd>`:'');
    el.className='pan '+s;el.disabled=!p;
    el.style.setProperty('--p',s==='cooking'?p.t/x.cook:s==='ready'?1-(p.t-x.cook)/keepOf(p.d):0);
    set(el,'aria-label',`炉头 ${i+1}：${p?x.name+{cooking:'，还在煮',ready:'，熟了',burnt:'，焦了'}[s]:'空着'}`);
  });
  const h=N.hand;
  put($('#hand'),h?h.d+h.chili:hint(),h?`${food(h.d)}<span>${DISHES[h.d].name}${h.chili?CHILI:''}</span>`:`<span class="soft">${hint()}</span>`);
  $('.shake').disabled=!h||!!DISHES[h.d].plain;$('.tray .quiet').disabled=!h;
  $$('.dishes button').forEach(el=>{const n=N.stock[el.dataset.arg];el.querySelector('small').textContent=n?`剩 ${n} 份`:'卖完了';el.disabled=!n});
}
const hint=()=>N.pans.some(p=>panState(p)==='ready')?'熟了，点锅盛起来':N.pans.every(p=>!p)&&N.q.some(Boolean)?'点下面的菜开火':'手上是空的';
function flush(){
  for(const e of N.events.splice(0)){
    sfx(e.kind);if(!e.text)continue;
    if(e.seat==null){tip(e.text);continue}
    const el=$$('.seat')[e.seat];if(!el)continue;
    const p=document.createElement('span');p.className='pop '+e.kind;p.textContent=e.text;el.after(p);
    p.style.left=el.offsetLeft+el.offsetWidth/2+'px';setTimeout(()=>p.remove(),1100);announce(e.text);
  }
}
function frame(t){
  let dt=Math.min(1.5,Math.max(0,t-lastT)/1000);lastT=t;  // a slow screen catches up in small steps; a long stall doesn't cost the player
  if(!paused){for(;dt>0&&!N.done;dt-=.1)tick(Math.min(.1,dt));flush();paint();if(N.done){keep();sfx('close');render();window.scrollTo(0,0);return}}
  raf=requestAnimationFrame(frame);
}
function pause(on){
  if(!N||N.done||document.body.className!=='night')return;
  paused=on;$('#cover').hidden=!on;$('#pause').textContent=on?'继续':'暂停';if(on)$('#cover .go').focus();
}
function tip(t){const el=$('#tip');if(!el||!t)return;el.textContent=t;el.className='show';clearTimeout(tip.t);tip.t=setTimeout(()=>{el.className=''},1800)}

/* ---------- input ---------- */
const step=(d,n)=>{const e=setPlan(d,(G.plan[d]||0)+n);keep();sfx(e?'no':'tap');render();tip(e)};
// ok: the sound when it works (serving has its own, by how it went)
const live=(f,ok)=>a=>{if(paused||!N||N.done)return;const e=f(a);sfx(e?'no':ok);tip(e);flush();paint()};
const ACT={
  less:d=>step(d,-1),more:d=>step(d,1),
  learn:d=>{if(learn(d)){keep();sfx('buy');render();tip(`学会了${DISHES[d].name}，记得写进菜单`)}},
  upgrade:k=>{if(upgrade(k)){keep();sfx('buy');render();tip(`${UPGRADES[k].name}，装好了`)}},
  open:()=>{keep();if(openStall()){sfx('open');renderNight();window.scrollTo(0,0)}},
  next:()=>{nextDay();keep();render();window.scrollTo(0,0)},
  again:()=>{G=newGame();N=null;keep();render();window.scrollTo(0,0)},
  restart:(a,b)=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再点一次，清空进度';return}ACT.again()},
  pause:()=>pause(!paused),
  sound:()=>{setSound(!soundOn);sfx('take');$('.sound').outerHTML=soundBtn();$('.sound').focus({preventScroll:true})},
  cook:live(cook,'cook'),take:live(i=>take(+i),'take'),chili:live(chili,'chili'),trash:live(trash,'trash'),serve:live(i=>serve(+i))
};
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)ACT[b.dataset.act](b.dataset.arg,b)});
document.addEventListener('keydown',e=>{
  if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.key.toUpperCase()==='M'){ACT.sound();return}
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||document.body.className!=='night'||N.done)return;
  const k=e.key.toUpperCase();if(k==='P'||k==='ESCAPE'){pause(!paused);return}
  const at=s=>s.indexOf(k),d=k.length===1?at(KEYS.dish):-1,p=k.length===1?at(KEYS.pan):-1,s=k.length===1?at(KEYS.seat):-1;
  if(d>=0&&Object.keys(N.stock)[d])ACT.cook(Object.keys(N.stock)[d]);else if(p>=0&&N.pans[p])ACT.take(p);
  else if(s>=0)ACT.serve(s);else if(k==='X')ACT.chili();else if(k==='Z'&&N.hand)ACT.trash();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});

G=load()||newGame();render();
