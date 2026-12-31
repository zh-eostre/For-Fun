/* the page: day screens are redrawn whole; the night's elements stay put and only their contents change,
   so a tap is never lost to a redraw */
const app=document.getElementById('app'),$=s=>app.querySelector(s),$$=s=>[...app.querySelectorAll(s)];
const yuan=n=>(n<0?'−':'')+'¥'+Math.abs(n);
let home=true,started=false;  // on the front page; whether there's a week to go back to
let paused=false,raf=0,lastT=0,unsaved=false;
const keep=()=>{started=true;unsaved=!save()};
const announce=t=>{document.getElementById('sr').textContent=t};

function lanterns(){return `<div class="lanterns" aria-hidden="true">${'<i></i>'.repeat(9)}</div>`}
function head(right){return `<header><h1>夜市摊主</h1>${right}<span class="tools"><button class="icon" data-act="settings" aria-label="设置" title="设置">${GEAR}</button><button class="icon" data-act="home" aria-label="回主页" title="回主页">${HOME}</button></span></header>${unsaved?'<p class="alert">进度没能存下来，关掉页面就会丢失。</p>':''}`}
const soundBtn=()=>`<button class="icon sound" data-act="sound" aria-label="音效" aria-pressed="${soundOn}" title="音效开关（${esc(SET.binds.mute)}）">${speaker(soundOn)}</button>`;
const nightText=n=>`${G.week>1?`第 ${G.week} 周，`:''}第 ${n}/${NIGHTS} 晚`;
const sec=x=>+x.toFixed(1);
const repText=()=>`口碑 ${S().rep}`;

/* ---------- daytime ---------- */
function render(){
  cancelAnimationFrame(raf);
  const f=document.activeElement&&app.contains(document.activeElement)?document.activeElement.dataset:null,act=f&&f.act,arg=f&&f.arg;
  document.body.className=home?'home':G.phase;
  app.innerHTML=lanterns()+(home?vHome():G.phase==='prep'?vPrep():vResult());
  // the page was redrawn: put keyboard focus back on the same button
  if(act){const b=$$('[data-act]').find(b=>b.dataset.act===act&&b.dataset.arg===arg);if(b)b.focus({preventScroll:true})}
}
function vHome(){
  const at=G.phase==='end'?`第 ${G.week} 周结束，可以接着摆`:G.phase==='result'?`${nightText(G.night)}已收摊`:nightText(G.night);
  return `<main class="front"><h1>夜市摊主</h1><p>${G.best?`最高纪录：第 ${G.best.week} 周赚了 ${yuan(G.best.total)}`:'七个晚上，一个小摊，看你能赚多少。'}</p>
  <div class="scene" aria-hidden="true"><div class="awning"></div><div class="folk">${['student','tourist','elder','blogger'].map((t,i)=>guest(t,0,i)).join('')}</div><div class="goods">${Object.keys(DISHES).map(food).join('')}</div></div>
  <div class="choices">${started?`<button class="go" data-act="play">继续<small>${at}，${yuan(G.money)}</small></button><button class="second" data-act="fresh">重新开始</button>`
    :'<button class="go" data-act="play">开始摆摊</button>'}<button class="second" data-act="settings">设置</button></div></main>`;
}
const face=p=>guest(p.face,0,1);
const stat=p=>`手脚 ${p.hand}，细心 ${p.care}`;
const seg=(act,opts)=>`<div class="seg">${opts.map(([arg,label,on])=>`<button data-act="${act}" data-arg="${arg}" aria-pressed="${on}">${label}</button>`).join('')}</div>`;
let tab='stock',spot='';  // the page of the day screen that's open; the place picked on the map
const TABS={place:'地点',stock:'备料',team:'员工',shop:'升级'};
const stallName=()=>G.stalls.length>1?STALLS[cur].name:'小摊';
const buy=(act,arg,cost,label=yuan(cost))=>`<button class="buy" data-act="${act}" data-arg="${arg}" ${G.money<cost?'disabled':''}>${label}</button>`;
const crowdOf=()=>{const m=Object.entries(tonight().mix),n=m.reduce((s,[,k])=>s+k,0);return m.sort((a,b)=>b[1]-a[1]).slice(0,3).map(([t,k])=>[t,Math.round(k/n*100)])};
// f as if this stall stood at p
function peek(p,f){const s=S(),was=[s.place,s.rep];if(p!==s.place){s.rep=fameAt(p);s.place=p}try{return f()}finally{[s.place,s.rep]=was}}

// which stall you're looking at, and who runs it tonight
function vSpots(){
  if(G.stalls.length<2&&!G.staff.length)return '';
  const on=opening();
  return `<section class="team"><div class="spots" ${G.stalls.length>1?'':'hidden'}>${G.stalls.map((s,i)=>`<button data-act="look" data-arg="${i}" aria-pressed="${i===cur}">${STALLS[i].name}<small>${PLACES[s.place].name}，${i===G.at?'你来顾':on[i]?crewAt(i).map(p=>p.name).join('、')+'看摊':crewAt(i).length?'还没备料':'今晚不开'}</small></button>`).join('')}</div>
  <div class="up"><div class="grow"><b>${G.stalls.length>1?STALLS[cur].name:'今晚'}谁来顾</b><small>${cur===G.at?'你亲自煮菜上菜，才有目标奖金。':crewAt(cur).length?'员工自己顾，收摊后给你看结果。':'没人顾，今晚不开。'}</small></div>${seg('attend',[[cur,'我来顾',cur===G.at],[-1,cur===G.at||crewAt(cur).length?'交给员工':'不开',cur!==G.at]])}</div></section>`;
}
function vMap(){
  const here=S().place,p=PLACES[spot]?spot:here,x=PLACES[p],owner=G.stalls.findIndex(s=>s.place===p),mine=G.permits.includes(p),next=STALLS[G.stalls.length];
  const info=owner>=0&&owner!==cur?null:peek(p,()=>({crowd:crowdOf(),n:expected(),rep:S().rep}));
  return `<section class="map">${TOWN_MAP}${Object.entries(PLACES).map(([k,q])=>{const i=G.stalls.findIndex(s=>s.place===k),ok=G.permits.includes(k);
    return `<button class="pin ${i>=0?'ours':ok?'free':'shut'}" style="left:${q.at[0]}%;top:${q.at[1]}%" data-act="spot" data-arg="${k}" aria-pressed="${k===p}"><b>${q.name}</b><small>${i>=0?STALLS[i].name:ok?'可以摆':`摊位证 ${yuan(q.permit)}`}</small></button>`}).join('')}</section>
  <div class="side"><section class="shop"><h2>${x.name}</h2><p>${x.note}</p>
    <dl class="facts"><div><dt>今晚租金</dt><dd>${rentOf(p)?yuan(rentOf(p)):'不用'}</dd></div>${info?`<div><dt>预计客人</dt><dd>${info.n} 位</dd></div><div><dt>${p===here?'这里的口碑':G.fame[p]==null?'过去时口碑':'上次的口碑'}</dt><dd>${info.rep}</dd></div><div><dt>主要客人</dt><dd>${info.crowd.map(([t,k])=>`${GUESTS[t].name} ${k}%`).join('<br>')}</dd></div>`:''}</dl>
    ${p===here?`<p class="soft">${stallName()}现在就在这里。</p>`:owner>=0?`<p class="soft">${STALLS[owner].name}在这里，两个摊不能摆同一个地方。</p>`
      :mine?`<button class="go" data-act="move" data-arg="${p}">把${stallName()}搬来</button>`:buy('permit',p,x.permit,`办摊位证 ${yuan(x.permit)}`)}
    <p class="soft">搬摊不用钱。每个地方的口碑分开算，回来时还在。</p></section>
  ${next?`<section class="shop"><h2>开${next.name}</h2><p class="soft">升级从头来，菜和冰箱共用。你一晚只能顾一个摊，另一个要靠员工。</p>${buy('stall','',next.cost)}</section>`:''}</div>`;
}
function vTeam(){
  return `<section class="team">${G.staff.length?'<h2>你的员工</h2>':''}
  ${G.staff.map(p=>`<div class="mate">${face(p)}<div class="grow"><b>${p.name}</b><small>${stat(p)}，每晚 ${yuan(wageOf(p))}${p.hand+p.care<CREW.top*2?`，再做 ${Math.max(1,growAt(p)-p.xp)} 晚进步`:''}</small></div>
    ${seg('assign',[...G.stalls.map((_,i)=>[`${p.name}|${i}`,G.stalls.length>1?STALLS[i].name:'上班',p.at===i]),[`${p.name}|-1`,'休息',p.at<0]])}
    ${p.at>=0&&p.at===G.at?seg('job',[[`${p.name}|cook`,'煮菜',p.job==='cook'],[`${p.name}|serve`,'上菜',p.job==='serve'],[`${p.name}|all`,'都做',p.job==='all']]):''}<button class="quiet" data-act="fire" data-arg="${p.name}">辞退</button></div>`).join('')}
  ${G.staff.length<CREW.all?`<h2>来找工作的人</h2>${G.jobs.map(p=>`<div class="mate">${face(p)}<div class="grow"><b>${p.name}</b><small>${stat(p)}，每晚 ${yuan(wageOf(p))}</small></div>${buy('hire',p.name,feeOf(p),`请来 ${yuan(feeOf(p))}`)}</div>`).join('')}`:''}
  <p class="soft">手脚快出菜就快，细心少弄错辣度，满分都是 ${CREW.top}。休息不领薪水，也不会进步。</p></section>`;
}
const vUpgrades=()=>`<section class="shop"><h2>升级${stallName()}</h2>${Object.keys(UPGRADES).every(k=>upCost(k)==null)?'<p class="soft">全部升到顶了。</p>':Object.entries(UPGRADES).map(([k,u])=>{const c=upCost(k);
  return `<div class="up"><div class="grow"><b>${u.name}</b><small>${c==null?'已经升到顶了':u.note(S().up[k])}</small></div>${c==null?'':buy('upgrade',k,c)}</div>`}).join('')}</section>`;
const vLevels=()=>`<section class="shop"><h2>升级菜品</h2><p class="soft">等级越高，卖得越贵、煮得越快，用的料也越好。</p>${G.own.map(d=>{const l=levelOf(d),c=levelCost(d);
  return `<div class="up">${food(d)}<div class="grow"><b>${DISHES[d].name} ${l} 级</b><small>${c==null?'已经升到顶了':`卖 ${yuan(priceAt(d,l))} → ${yuan(priceAt(d,l+1))}，进价 ${yuan(costAt(d,l))} → ${yuan(costAt(d,l+1))}，煮 ${sec(cookAt(d,l))} → ${sec(cookAt(d,l+1))} 秒`}</small></div>${c==null?'':buy('level',d,c)}</div>`}).join('')}</section>`;
const trend=d=>{const m=G.market[d]||1;return m>=1.15?'<em class="dear">今天贵</em>':m<=.85?'<em class="cheap">今天便宜</em>':''};
function vMenu(first){
  const m=menu(),n=m.reduce((s,d)=>s+S().plan[d],0);
  return `<section class="menu"><div class="row"><h2>${G.stalls.length>1?STALLS[cur].name+'的菜单':'今晚的菜单'}</h2><span>${m.length}/${menuMax()} 种，共 ${n} 份，预计 ${expected()} 位客人</span></div>
    ${first?'':`<div class="price"><b>价钱</b>${seg('tag',PRICES.map((x,i)=>[i,x.name,i===S().tag]))}<small>${['客人会多一些，每份赚得少。','客人都能接受。','学生和大爷会嫌贵，有些人看了就走。','只有上班族和游客愿意付，嫌贵的客人不会帮你说好话。'][S().tag]}</small></div>`}
    <div class="row"><p class="soft">${G.fridge?'剩料会收进冰箱，冰箱满了才倒掉。':'料当天买当天用，剩下的隔夜就坏。'}</p>${first?'':'<button class="quiet" data-act="auto">按客人配好</button>'}</div>
    ${Object.entries(DISHES).map(([d,x])=>{const k=S().plan[d]||0;
      return G.own.includes(d)?`<div class="dish ${k?'on':''}">${food(d)}<div class="grow"><b>${x.name}</b><small>进价 ${yuan(costOf(d))}${trend(d)}，卖 ${yuan(priceOf(d))}，煮 ${sec(cookOf(d))} 秒</small></div>
        <div class="step"><button data-act="less" data-arg="${d}" aria-label="${x.name}少备 1 份" ${k?'':'disabled'}>−</button><output>${k}</output><button data-act="more" data-arg="${d}" aria-label="${x.name}多备 1 份">+</button></div></div>`
      :`<div class="dish locked">${food(d)}<div class="grow"><b>${x.name}</b><small>进价 ${yuan(costOf(d))}，卖 ${yuan(x.price)}，煮 ${x.cook} 秒</small></div>${buy('learn',d,x.unlock,`学这道菜 ${yuan(x.unlock)}`)}</div>`}).join('')}</section>`;
}
function vFridge(){
  const c=FRIDGE.cost[G.fridge],room=FRIDGE.room[G.fridge];
  return `<section class="shop"><h2>进货和冰箱</h2><p class="soft">${room?`冰箱放了 ${room-coldRoom()}/${room} 份，几个摊共用，开摊时先用冰箱里的。`:'料价每天不同。有了冰箱，剩料能留着，便宜时还能多囤一点。'}</p>
  ${G.own.map(d=>{const a=costOf(d),b=costAt(d,levelOf(d),G.soon);
    return `<div class="up"><div class="grow"><b>${DISHES[d].name}</b><small>今天 ${yuan(a)}，明天 <em class="${b>a?'dear':b<a?'cheap':''}">${yuan(b)}</em>${G.cold[d]?`，冰箱有 ${G.cold[d]} 份`:''}</small></div>${room?`<button class="buy" data-act="stockup" data-arg="${d}" ${coldRoom()>0&&G.money>=a?'':'disabled'}>囤 5 份</button>`:''}</div>`}).join('')}
  ${c==null?'':`<div class="up"><div class="grow"><b>${room?'换大冰箱':'买冰箱'}</b><small>能放 ${FRIDGE.room[G.fridge+1]} 份</small></div>${buy('fridge','',c)}</div>`}</section>`;
}
const vBoosts=()=>`<section class="shop boosts"><h2>${G.stalls.length>1?STALLS[cur].name:'今晚'}加码</h2><p class="soft">只管今晚，开摊时付钱。</p>${Object.entries(BOOSTS).map(([k,b])=>`<div class="up"><div class="grow"><b>${b.name}</b><small>${b.note}</small></div>
    <button class="buy" data-act="boost" data-arg="${k}" aria-pressed="${!!S().boost[k]}" ${S().boost[k]||(manned(cur)?nightCost():0)+boostCost(k)<=G.money?'':'disabled'}>${S().boost[k]?'✓ ':''}${yuan(boostCost(k))}</button></div>`).join('')}</section>`;
function vPrep(){
  const w=tonight(),on=opening(),first=dayNo()===1,all=per(i=>manned(i)?[planCost(),extraCost()]:[0,0]),cost=all.reduce((s,x)=>s+x[0],0),extra=all.reduce((s,x)=>s+x[1],0),
    wages=G.staff.filter(p=>on[p.at]).reduce((s,p)=>s+wageOf(p),0),rent=G.stalls.reduce((s,x,i)=>s+(on[i]?rentOf(x.place):0),0),after=[wages&&`薪水 ${yuan(wages)}`,rent&&`租金 ${yuan(rent)}`].filter(Boolean);
  const page=first?vMenu(true)+`<div class="side">${vUpgrades()}</div>`:{place:vMap,team:vTeam,stock:()=>vMenu()+`<div class="side">${vFridge()}${vBoosts()}</div>`,shop:()=>`<div class="halves">${vUpgrades()}${vLevels()}</div>`}[tab]();
  return head(`<div class="stats"><span>${nightText(G.night)}</span><span>${repText()}</span><b>${yuan(G.money)}</b></div>`)+`<main class="prep">
  <section class="tonight"><h2>${w.day}，${w.title}</h2><p>${dayNo()===2?'摊子站稳了。从今天起，你可以换地点、改价钱、请员工。':G.week>1&&G.night===1?'摊子出了名，这周客人更多，也更没耐心，租金也涨了。':w.note}${G.lent?' 隔壁老板借了你一点本钱。':''}</p>
    <ul class="crowd">${crowdOf().map(([t,k])=>`<li>${guest(t,0,1)}<span><b>${GUESTS[t].name}</b> 约 ${k}%<small>爱点${GUESTS[t].likes.map(d=>DISHES[d].name).join('、')}</small></span></li>`).join('')}</ul>
    ${G.at<0?'':`<p class="goal"><span>今晚目标</span><b>${goalText()}</b>${GOALS[G.goal.k].clean?`<span>至少招待 ${CLEAN_MIN} 位</span>`:''}<span>奖金 ${yuan(G.goal.pay)}</span></p>`}</section>
  ${first?`<section class="how"><h2>怎么玩</h2><ol><li>点菜开火，熟了点锅盛起来，放太久会焦。</li><li>客人要辣，就先撒辣椒；没要就别撒。</li><li>点客人上菜。越快，小费越多。</li><li>连续上对 ${RUSH.need} 单进入热潮：煮得更快，小费翻倍。</li></ol></section>`
    :`${vSpots()}<nav class="tabs" aria-label="白天要做的事">${Object.entries(TABS).map(([k,n])=>`<button data-act="tab" data-arg="${k}" aria-current="${k===tab}">${n}</button>`).join('')}</nav>`}
  ${page}
  </main><div class="open"><span>备料 <b>${yuan(cost)}</b>${extra?`，加码 <b>${yuan(extra)}</b>`:''}，剩 ${yuan(G.money-cost-extra)}${after.length?`<small>收摊后付${after.join('、')}</small>`:''}</span><button class="go" data-act="open" ${G.at<0?on.some(Boolean)?'':'disabled':on[G.at]?'':'disabled'}>${G.at<0&&on.some(Boolean)?'让员工开摊':'开摊'}</button></div><div id="tip" role="status"></div>`;
}
// one stall's night: the bill, how it went, and a word of advice
function bill(l,many){
  const g=l.goal,lines=[['营业额',yuan(l.got)],['其中小费',yuan(l.tips)],['备料',yuan(-l.cost)]];
  if(l.extra)lines.push(['加码',yuan(-l.extra)]);if(l.wages)lines.push([`薪水：${l.crew.join('、')}`,yuan(-l.wages)]);if(l.rent)lines.push([`租金：${PLACES[l.place].name}`,yuan(-l.rent)]);
  if(g)lines.push([`目标：${g.text}`,g.ok?`+${yuan(g.pay)}`:'没达成']);
  const left=l.left.reduce((s,[,n])=>s+n,0),advice=l.dear>=5&&l.served<20&&l.lost<3?`有 ${l.dear} 位客人嫌贵，看了就走。价钱可以降一档，或者换个地方摆。`:l.auto?
    l.lost>=3?'人手跟不上，等不及的客人都走了。多派一个人，或者加个炉头。':l.wrong>=4?'辣度常常弄错，这里需要细心一点的人。':l.early?'料提早卖光了，可以多备一点。':left>=8?'剩料有点多，可以少备一些。':'他们顾得不错。'
    :l.lost>=3?'走了不少客人。先煮快见底的那一单，或者加个炉头。':l.wrong>=3?'辣度常常弄错，上菜前看一眼客人头上有没有辣椒。':l.burnt>=3?'焦了好几份，别一次开太多火。':l.early?'料提早卖光了，下次可以多备一点。':left>=6?'剩料有点多，下次少备一些。':'这一晚很顺。';
  return `${many||l.auto?`<h3>${STALLS[l.i].name}<small>${l.place?PLACES[l.place].name+'，':''}${l.auto?'员工看摊':'你亲自顾'}</small></h3>`:''}
  <dl>${lines.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div class="${many?'part':'sum'}"><dt>净赚</dt><dd>${yuan(l.profit)}</dd></div></dl>
  <p>招待了 ${l.served} 位客人，${l.lost?`气走 ${l.lost} 位`:'没有气走任何人'}。${!l.auto&&l.best>1?`最高连击 ${l.best}${l.rushes?`，进了 ${l.rushes} 次热潮`:''}。`:''}口碑 ${l.rep>=0?'+':'−'}${Math.abs(l.rep)}。</p>
  ${l.left.length?`<p>剩料倒掉了：${l.left.map(([d,n])=>`${DISHES[d].name} ${n} 份`).join('、')}。</p>`:''}<p class="advice">${advice}</p>`;
}
function vResult(){
  const l=G.last,end=G.phase==='end',many=l.reports.length>1;
  return head(`<div class="stats"><span>${end?`第 ${G.week} 周结束`:nightText(l.night)}</span><b>${yuan(G.money)}</b></div>`)+`<main class="result"><section class="receipt">
  ${end?`<p class="rank">${rank(G.total)}</p><p class="center">${G.week>1?'这一周':'七个晚上'}一共赚了 <b>${yuan(G.total)}</b>${l.record?'，新纪录！':G.best&&G.best.total>G.total?`<br>最高纪录 ${yuan(G.best.total)}（第 ${G.best.week} 周）`:''}</p><h2>最后一晚</h2>`:`<h2>${WEEK[l.night-1].day}收摊</h2>`}
  ${l.reports.map(r=>bill(r,many)).join('')}${many?`<dl><div class="sum"><dt>今晚一共</dt><dd>${yuan(l.profit)}</dd></div></dl>`:''}
  ${Object.keys(l.kept||{}).length?`<p>收进冰箱：${Object.entries(l.kept).map(([d,n])=>`${DISHES[d].name} ${n} 份`).join('、')}。</p>`:''}
  ${(l.grew||[]).map(([n,k])=>`<p><b>${n}进步了</b>，${k==='hand'?'手脚更快':'更细心'}，薪水也涨了一点。</p>`).join('')}
  <button class="go" data-act="next">${end?`继续摆第 ${G.week+1} 周`:'准备下一晚'}</button>${end?'<p class="soft center">钱、摊位、员工、升级、菜和口碑都会保留。</p><button class="quiet" data-act="again">从头开始</button>':''}</section></main>`;
}

/* ---------- night ---------- */
const esc=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const kbd=a=>`<kbd data-bind="${a}">${esc(SET.binds[a])}</kbd>`;
function renderNight(){
  document.body.className='night';paused=false;
  app.innerHTML=lanterns()+`<div class="hud"><div class="clock"><span id="clock"></span><i><b id="time"></b></i></div><span id="rep"></span><b id="got"></b>${soundBtn()}<button id="pause" data-act="pause">暂停</button></div>
  <div class="streak"><p id="goal"></p><div id="combo"><b></b><i class="pips">${'<i></i>'.repeat(rushNeed())}</i></div></div>
  ${N.crew.length?`<div class="mates">${N.crew.map(w=>`<span>${face(w.p)}<b>${w.p.name}</b><em></em></span>`).join('')}</div>`:''}
  <div class="stall"><div class="awning" aria-hidden="true"></div>
    <div class="street">${N.q.map((_,i)=>`<button class="seat" data-act="serve" data-arg="${i}"><span class="in"></span><span class="wait"><i></i></span></button>`).join('')}</div>
    <div class="counter"><div class="pans">${N.pans.map((_,i)=>`<button class="pan" data-act="take" data-arg="${i}"><span class="in"></span></button>`).join('')}</div>
      <div class="tray"><div id="hand"></div><button data-act="chili" class="shake">${CHILI}<span>撒辣椒 ${kbd('chili')}</span></button><button data-act="trash" class="quiet">倒掉 ${kbd('trash')}</button></div></div>
    <div class="dishes" style="--n:${Object.keys(N.stock).length}">${Object.keys(N.stock).map((d,i)=>`<button data-act="cook" data-arg="${d}">${food(d)}<b>${DISHES[d].name}</b><small></small>${kbd('dish'+i)}</button>`).join('')}</div>
    <div id="cover" hidden><p>暂停中</p><button class="go" data-act="pause">继续</button><button class="second" data-act="settings">设置</button><button class="second" data-act="leave">回主页</button></div></div><div id="tip" role="status"></div>`;
  lastT=performance.now();raf=requestAnimationFrame(frame);paint();
}
// new contents only when they really changed
function put(el,key,html){if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML=html}}
const set=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
function paint(){
  const left=Math.max(0,NIGHT_SEC-N.t);
  $('#clock').textContent=left?`${Math.floor(left/60)}:${String(Math.floor(left%60)).padStart(2,'0')}`:'最后几位';
  $('#time').style.transform=`scaleX(${left/NIGHT_SEC})`;$('#rep').textContent=repText();$('#got').textContent=yuan(N.got);
  const s=goalState(),x=GOALS[G.goal.k],hot=N.rush>0;
  put($('#goal'),`${s.now}${s.done}${x.clean?Math.min(N.served,CLEAN_MIN):''}`,`<span>目标</span> ${goalText()} <b>${x.clean?s.lost?'没做到':s.done?'保持住':`${N.served}/${CLEAN_MIN} 位`:s.done?'完成':`${s.now}/${G.goal.n}`}</b>`);
  $('#goal').className=s.lost?'lost':s.done?'done':'';
  $('#combo b').textContent=hot?`热潮 ${Math.ceil(N.rush)} 秒`:N.combo>1?`连击 ${N.combo}`:'';
  $$('.pips i').forEach((el,i)=>el.classList.toggle('on',hot?i<N.rush/RUSH.sec*rushNeed():i<N.charge));
  $('.stall').classList.toggle('hot',hot);$('.streak').classList.toggle('hot',hot);
  $$('.seat').forEach((el,i)=>{
    const c=N.q[i],f=c?c.wait/c.max:0,mood=f>.5?0:f>.25?1:2;
    put(el.querySelector('.in'),c?`${c.id}${c.d}${c.chili}${mood}`:'',c?`<span class="want">${food(c.d)}${c.chili?CHILI:''}</span>${guest(c.type,mood,c.id)}${kbd('seat'+i)}`:'');
    el.className=`seat ${c?`m${mood}`:'none'} ${c&&N.hand&&N.hand.d===c.d?'match':''}`;el.disabled=!c;
    set(el,'aria-label',c?`${GUESTS[c.type].name}，要${DISHES[c.d].name}${DISHES[c.d].plain?'':c.chili?'，加辣':'，不辣'}`:'空位');
    el.querySelector('.wait i').style.transform=`scaleX(${f})`;
  });
  $$('.pan').forEach((el,i)=>{
    const p=N.pans[i],s=panState(p),x=p&&DISHES[p.d];
    put(el.querySelector('.in'),p?p.d+s:'',p?`${food(p.d)}<em>${{cooking:'',ready:'熟了',burnt:'焦了，铲掉'}[s]}</em>${kbd('pan'+i)}`:'');
    el.className='pan '+s;el.disabled=!p;
    el.style.setProperty('--p',s==='cooking'?p.t/cookOf(p.d):s==='ready'?1-(p.t-cookOf(p.d))/keepOf(p.d):0);
    set(el,'aria-label',`炉头 ${i+1}：${p?x.name+{cooking:'，还在煮',ready:'，熟了',burnt:'，焦了'}[s]:'空着'}`);
  });
  $$('.mates em').forEach((el,i)=>{const w=N.crew[i];put(el,w.hand?w.hand.d:'-',w.hand?`端着${DISHES[w.hand.d].name}`:{cook:'顾着炉头',serve:'等着上菜',all:'两头跑'}[w.job])});
  const h=N.hand;
  put($('#hand'),h?h.d+h.chili:hint(),h?`${food(h.d)}<span>${DISHES[h.d].name}${h.chili?CHILI:''}</span>`:`<span class="soft">${hint()}</span>`);
  $('.shake').disabled=!h||!!DISHES[h.d].plain;$('.tray .quiet').disabled=!h;
  $$('.dishes button').forEach(el=>{const n=N.stock[el.dataset.arg];el.querySelector('small').textContent=n?`剩 ${n} 份`:'卖完了';el.disabled=!n});
}
const hint=()=>N.pans.some(p=>panState(p)==='ready')?'熟了，点锅盛起来':N.pans.every(p=>!p)&&N.q.some(Boolean)?'点下面的菜开火':'手上是空的';
function flush(){
  for(const e of N.events.splice(0)){
    sfx(e.kind);if(!e.text)continue;
    if(e.kind==='rush'){announce(e.text);continue}  // the strip above the stall shows it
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

/* ---------- settings ---------- */
const dlg=document.getElementById('settings');
let waiting='',bindMsg='';  // the action whose new key we're waiting for
const BIND_ROWS=[['煮菜','dish',4,'道菜'],['炉头','pan',4,'个炉头'],['上菜','seat',4,'位客人']],BIND_ONE={chili:'撒辣椒',trash:'倒掉',pause:'暂停',mute:'静音'};
const bindName=a=>BIND_ONE[a]||(r=>`${r[0]}（第 ${+a.slice(-1)+1} ${r[3]}）`)(BIND_ROWS.find(r=>a.startsWith(r[1])));
const keyBtn=a=>`<button class="key" data-set="bind" data-val="${a}" aria-label="${bindName(a)}，现在是 ${esc(SET.binds[a])}">${waiting===a?'…':esc(SET.binds[a])}</button>`;
const focusSet=(k,v)=>dlg.querySelector(`[data-set="${k}"]${v==null?'':`[data-val="${v}"]`}`).focus();
function drawSettings(){
  const pick=(k,v,on,label)=>`<button data-set="${k}" data-val="${v}" aria-pressed="${on}">${label}</button>`;
  dlg.innerHTML=`<div class="sheet"><h2 id="set-title">设置</h2>
  <div class="opt"><b>音效</b><div class="seg">${pick('sound',1,soundOn,'开')}${pick('sound',0,!soundOn,'关')}</div></div>
  <label class="opt"><b>音量</b><input type="range" min="0" max="100" step="5" value="${SET.vol}" ${soundOn?'':'disabled'}><output>${SET.vol}</output></label>
  <div class="opt"><b>节奏</b><div class="seg">${Object.entries(MODES).map(([k,m])=>pick('mode',k,SET.mode===k,m[0])).join('')}</div><small>${MODES[SET.mode][2]}从下一位客人开始算。</small></div>
  <div class="opt"><b>按键提示</b><div class="seg">${pick('keys',1,SET.keys,'显示')}${pick('keys',0,!SET.keys,'隐藏')}</div></div>
  <div class="binds"><h3>改按键</h3><p role="status">${waiting?`${bindName(waiting)}：请按新的键，Esc 取消`:bindMsg||'点一个键，再按你想用的键。'}</p>
    ${BIND_ROWS.map(([n,k,c])=>`<div class="opt"><b>${n}</b><div class="seg">${Array.from({length:c},(_,i)=>keyBtn(k+i)).join('')}</div></div>`).join('')}
    <div class="ones">${Object.entries(BIND_ONE).map(([a,n])=>`<div><span>${n}</span>${keyBtn(a)}</div>`).join('')}</div>
    <button class="quiet" data-set="reset">恢复默认按键</button></div>
  <button class="go" data-set="close">好了</button></div>`;
}
dlg.addEventListener('click',e=>{
  if(e.target===dlg){dlg.close();return}  // the backdrop
  const b=e.target.closest('[data-set]');if(!b)return;const k=b.dataset.set,v=b.dataset.val;
  if(k==='close'){dlg.close();return}
  waiting='';bindMsg='';
  if(k==='bind'){waiting=v;drawSettings();focusSet(k,v);return}
  if(k==='reset'){setOpt('binds',{...BINDS});bindMsg='已恢复默认按键。';sfx('take');drawSettings();focusSet(k);return}
  if(k==='sound')setSound(v==='1');else setOpt(k,k==='keys'?v==='1':v);
  sfx('take');drawSettings();focusSet(k,v);
});
dlg.addEventListener('keydown',e=>{
  if(!waiting||e.key==='Escape')return;  // Escape: see 'cancel'
  e.preventDefault();if(e.repeat||/^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key))return;
  const a=waiting,k=e.metaKey||e.ctrlKey||e.altKey?'':keyOf(e);
  if(!k){sfx('no');dlg.querySelector('.binds p').textContent='这个键不能用，换一个。';return}
  const other=bind(a,k);waiting='';bindMsg=`${bindName(a)}改成 ${k}${other?`，${bindName(other)}换成 ${SET.binds[other]}`:''}。`;
  sfx('take');drawSettings();focusSet('bind',a);
});
dlg.addEventListener('cancel',e=>{if(waiting){e.preventDefault();const a=waiting;waiting='';drawSettings();focusSet('bind',a)}});
dlg.addEventListener('input',e=>{setOpt('vol',+e.target.value);dlg.querySelector('output').textContent=SET.vol});
dlg.addEventListener('change',()=>sfx('ready'));  // the slider let go: hear how loud that is
dlg.addEventListener('close',()=>{waiting=bindMsg='';syncSound();$$('kbd[data-bind]').forEach(k=>k.textContent=SET.binds[k.dataset.bind])});
function syncSound(){const b=$('.sound');if(b)b.outerHTML=soundBtn()}

/* ---------- input ---------- */
const sure=(b,label)=>{if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent=label;return false};
const show=h=>{home=h;render();window.scrollTo(0,0)};
const step=(d,n)=>{const e=setPlan(d,(S().plan[d]||0)+n);keep();sfx(e?'no':'tap');render();tip(e)};
// ok: the sound when it works (serving has its own, by how it went)
const live=(f,ok)=>a=>{if(paused||!N||N.done)return;const e=f(a);sfx(e?'no':ok);tip(e);flush();paint()};
const ACT={
  less:d=>step(d,-1),more:d=>step(d,1),
  learn:d=>{if(learn(d)){keep();sfx('buy');render();tip(`学会了${DISHES[d].name}，记得写进菜单`)}},
  upgrade:k=>{if(upgrade(k)){keep();sfx('buy');render();tip(`${UPGRADES[k].name}，装好了`)}},
  open:()=>{keep();if(!openNight())return;sfx('open');if(G.at<0){keep();render()}else renderNight();window.scrollTo(0,0)},
  look:i=>{cur=+i;sfx('tap');render()},
  attend:i=>{const was=G.at;attend(+i);keep();sfx('tap');render();if(was>=0&&was!==G.at&&crewAt(was).length)tip('员工照今晚的客人重新备了料')},
  tab:k=>{tab=k;spot='';sfx('tap');render()},
  spot:p=>{spot=p;sfx('tap');render()},
  move:p=>{const e=moveTo(p);keep();sfx(e?'no':'open');render();tip(e||`${stallName()}搬到${PLACES[p].name}了`)},
  permit:p=>{if(getPermit(p)){keep();sfx('buy');render();tip(`${PLACES[p].name}的摊位证办好了`)}},
  tag:k=>{setTag(+k);keep();sfx('tap');render()},
  fridge:()=>{if(buyFridge()){keep();sfx('buy');render();tip('冰箱送到了')}},
  stockup:d=>{const e=stockUp(d,5);keep();sfx(e?'no':'buy');render();tip(e)},
  auto:()=>{autoPlan();keep();sfx('tap');render();tip('照今晚的客人配好了')},
  stall:()=>{if(buyStall()){cur=G.stalls.length-1;keep();sfx('buy');render();tip(`${STALLS[cur].name}开张了，派个员工过去吧`)}},
  hire:n=>{const e=hire(n);keep();sfx(e?'no':'buy');render();tip(e||`${n}来上班了`)},
  fire:(n,b)=>{if(sure(b,'再点一次辞退')){fire(n);keep();sfx('tap');render()}},
  assign:a=>{const [n,i]=a.split('|'),e=assign(n,+i);keep();sfx(e?'no':'tap');render();tip(e)},
  job:a=>{const [n,j]=a.split('|');G.staff.find(p=>p.name===n).job=j;keep();sfx('tap');render()},
  next:()=>{nextDay();keep();render();window.scrollTo(0,0)},
  level:d=>{if(levelUp(d)){keep();sfx('buy');render();tip(`${DISHES[d].name}升到 ${levelOf(d)} 级`)}},
  boost:k=>{const e=toggleBoost(k);keep();sfx(e?'no':'take');render();tip(e)},
  again:(a,b)=>{if(!sure(b,'再点一次，清空进度'))return;G=newGame(G.best);N=null;cur=0;tab='stock';keep();render();window.scrollTo(0,0)},
  play:()=>{keep();show(false)},
  fresh:(a,b)=>{if(b.dataset.sure)home=false;ACT.again(a,b)},
  home:()=>show(true),
  leave:(a,b)=>{if(sure(b,'再点一次，这一晚会重来')){leaveNight();show(true)}},
  settings:()=>{drawSettings();dlg.showModal()},
  pause:()=>pause(!paused),
  sound:()=>{setSound(!soundOn);sfx('take');syncSound()},
  cook:live(cook,'cook'),take:live(i=>take(+i),'take'),chili:live(chili,'chili'),trash:live(trash,'trash'),serve:live(i=>serve(+i))
};
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)ACT[b.dataset.act](b.dataset.arg,b)});
document.addEventListener('keydown',e=>{
  if(dlg.open)return;
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const night=document.body.className==='night'&&!N.done;
  if(night&&e.key==='Escape'){pause(!paused);return}
  const k=keyOf(e),a=k&&Object.keys(SET.binds).find(a=>SET.binds[a]===k);if(!a)return;
  if(a==='mute'){ACT.sound();return}
  if(!night)return;
  e.preventDefault();
  if(a==='pause'){pause(!paused);return}
  const i=+a.slice(-1),dish=Object.keys(N.stock)[i];
  if(a==='chili')ACT.chili();else if(a==='trash'){if(N.hand)ACT.trash()}
  else if(a.startsWith('dish')){if(dish)ACT.cook(dish)}
  else if(a.startsWith('pan')){if(N.pans[i])ACT.take(i)}
  else ACT.serve(i);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});

G=load();started=!!G;G=G||newGame();render();
