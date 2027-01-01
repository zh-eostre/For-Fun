/* draws the game and takes the clicks. Every button carries data-act (and data-arg); ACT holds what they do */
const $=s=>document.querySelector(s),app=$('#app');
// pages: clubs and players opened on top of the office, with where the page was scrolled to
let lg='mys',tier=1,from='mys',pages=[],tab='mine',open=null,told=null,draft=null,signRate=8,home=true,fx='',want={pos:'',k:'youth',weeks:2},topic='',read=null,source=null,summer=[];
const btn=(act,arg,label,cls='',off='')=>`<button class="${cls}" data-act="${act}" data-arg="${arg}" ${off?'disabled':''}>${label}</button>`;
const link=(k,id,t)=>`<button class="link" data-act="${k}" data-arg="${id}">${t}</button>`;
/* data, not sentences: a fact is [label, value, small print, class]; five() shows how much, in five cells */
const facts=(a,cls='')=>`<dl class="facts ${cls}">${a.filter(Boolean).map(([k,v,t,c])=>`<div><dt>${k}</dt><dd class="${c||''}">${v}${t?`<small>${t}</small>`:''}</dd></div>`).join('')}</dl>`;
const five=n=>`<span class="five" role="img" aria-label="${n===null?'未知':n+'/5'}">${n===null?'?':[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const rows=a=>`<dl class="rows">${a.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const weight=x=>clamp(Math.round(x*2.5),1,5),plus=(n,u='')=>`<span class="${n>0?'good':n<0?'bad':''}">${n>0?'+':n<0?'−':''}${Math.abs(n)}${u}</span>`;
const diff=n=>n?plus(n):'';  // small print: nothing to say when nothing changed
const suit=(p,c)=>Math.round(50+fit(p,c)*50),suitFact=(p,c)=>['契合',suit(p,c),'',suit(p,c)>=75?'good':suit(p,c)<=25?'bad':''];
// past 30 there is nothing left to grow into, only what goes each week
const ahead=(p,note='')=>p.age>=30?['每周能力',plus(-fade(p))]:['潜力',p.est.map(x=>Math.round(Math.max(x,p.ovr))).join('–'),note];
// how good he is now, and where he may end up
const range=p=>{const at=x=>clamp((x-40)/55*100,0,100),[a,b]=(p.est||[p.ovr,p.ovr]).map(x=>Math.round(Math.max(x,p.ovr)));return `<div class="range" role="img" aria-label="能力 ${Math.floor(p.ovr)}，潜力 ${a} 到 ${b}"><i style="width:${at(p.ovr)}%"></i><i class="may" style="left:${at(a)}%;width:${Math.max(2,at(b)-at(a))}%"></i></div>`};
// how fast players get better, 100% being the usual
const pace=x=>{const n=Math.round(x*100);return `<span class="${n>100?'good':n<100?'bad':''}">${n}%</span>`},growth=c=>pace(league(c).coach*(c.coach==='strict'?1.2:1)),youth=(L,k)=>clamp(Math.round(3+(L.young+(k==='young'?.5:k==='old'?-.5:0))*2.5),1,5);
const bossRows=c=>rows(Object.entries(ITEM).map(([k,n])=>[n,five(c.known?weight(BOSSES[c.boss].a[k]):null)]));
const coachRows=c=>rows([['21 岁以下机会',five(youth(league(c),c.coach))],['看重状态',five(c.coach==='form'?5:0)],['成长速度',growth(c)],['每周信任',plus({friend:1,strict:-1}[c.coach]||0)]]);
const caresRows=p=>{const t=TRAITS[p.trait];return rows([['薪水',five(weight(t.w.money))],['上场',five(weight(t.w.play))],['大球会',five(weight(t.w.stage))],['肯换队',five(t.move?1:p.trait==='home'?2:4)]])};
const nextOpen=()=>Object.keys(LEAGUES).filter(l=>!isOpen(l)).sort((a,b)=>openAt(a)-openAt(b))[0];
const vNext=()=>{const l=nextOpen();return l?`<div class="next-up">${flag(l)}<b>${LEAGUES[l].name}</b>${meter(G.rep/openAt(l)*100,'开通进度')}<span>名气 ${Math.floor(G.rep)}/${openAt(l)}</span></div>`:''};
// where a club is going: in the table now, or last summer
const MOVE={up:'升级',down:'降级',play:'附加赛'},zone=c=>c.pl>=11&&going(c)?`<em class="zone ${going(c)}">${MOVE[going(c)]}区</em>`:'',came=c=>c.fate?`<em class="zone ${c.fate}">上季${MOVE[c.fate]}</em>`:'';
// the knock-outs a club may be in: [name, the competition, its rounds, their weeks]
const comps=c=>[[cupName(c.lg),G.cups[c.lg],CUP_ROUNDS,CUP_WEEKS],...inCont(c)?[[CONT[contOf(c.lg)].name,G[contOf(c.lg)],CONT_ROUNDS,CONT_WEEKS]]:[]];
// the rounds it has still to play, from the last eight on
const cupLeft=c=>comps(c).filter(([,K,R])=>K.next.length&&K.next.length<=4&&K.next.flat().includes(c.id)).map(([name,K,R,W])=>['gold',`${name}${R[K.played.length]}，第 ${W[K.played.length]} 周`]);
// how each is going for it, as facts
const cupFacts=c=>comps(c).map(([name,K,R,W])=>{
  const n=K.played.length,tie=K.next.find(x=>x.includes(c.id));
  if(K.won===c.id)return [name,'冠军','','word good'];
  const g=inGroups(K)&&K.groups.find(g=>g.includes(c.id));
  if(tie)return [name,g?`小组第 ${groupTable(K,g).findIndex(r=>r.id===c.id)+1}`:R[n],`第 ${g?GROUP_WEEKS[K.days.length]:W[n]} 周对${G.clubs[tie[0]===c.id?tie[1]:tie[0]].name}`,'word'];
  return K.bye.includes(c.id)?[name,R[1],`第 ${W[1]} 周`,'word']:[name,'出局',R[K.played.findLastIndex(r=>r.some(t=>t[0]===c.id||t[1]===c.id))]||'小组赛','word'];
});
const prizes=(R,P,x=1)=>facts([...R.map((n,i)=>[n,unit(r1(P[i]*x))]),['公司分到','按抽成','','word']],'sm');
// a round of ties, played or still to come; the winner in bold
const vTies=list=>`<ul class="ties page-w">${list.map(([h,a,x,y,w,pens])=>{const side=id=>{const c=G.clubs[id];return `<span class="${w===id?'win':w==null?'':'out'} ${G.clients.some(p=>p.club===id)?'ours':''}">${link('club',id,c.name)}<small>${divOf(c)}</small></span>`};return `<li>${side(h)}<b>${w===undefined?'对':`${x}:${y}`}${pens?'<small>点球</small>':''}</b>${side(a)}</li>`}).join('')}</ul>`;
const vRounds=(K,names,weeks)=>`${K.next.length?`<h3>${names[K.played.length]}<small>第 ${weeks[K.played.length]} 周</small></h3>${vTies(K.next)}`:''}${K.played.map((r,i)=>`<h3>${names[i]}</h3>${vTies(r)}`).reverse().join('')}`;
// a continent's cup: the knock-outs, the groups, the group games
const GROUP_NAMES='ABCD',dayName=i=>`小组赛第 ${i+1} 轮`;
function vCont(k,seg){
  const C=CONT[k],K=G[k],on=inGroups(K);
  return `<h2>${C.name}<small>${Object.keys(C.from).length} 国 16 队，小组前 2 名进八强，之后单场淘汰</small></h2>${seg}${facts([K.won!==null&&['冠军',G.clubs[K.won].name,'','word'],...Object.entries(C.from).map(([l,n])=>[LEAGUES[l].div[0],unit(n,'队')])],'sm')}
    <h3>球员奖金</h3>${prizes(['小组赢一场',...CONT_ROUNDS],C.prize)}${on?'':vRounds(K,CONT_ROUNDS,CONT_WEEKS)}
    ${K.groups?`<h3>小组积分</h3><div class="groups">${K.groups.map((g,i)=>`<div class="page-w"><table><thead><tr><th>${GROUP_NAMES[i]} 组</th><th>场</th><th>净胜球</th><th>积分</th></tr></thead><tbody>${groupTable(K,g).map((r,n)=>{const c=G.clubs[r.id];return `<tr class="${r.pl&&n<2?'up':''} ${G.clients.some(p=>p.club===r.id)?'ours':''}"><th scope="row">${flag(c.lg)}${link('club',r.id,c.name)}</th><td class="n">${r.pl}</td><td class="n">${plus(r.gd)}</td><td class="n">${r.pts}</td></tr>`}).join('')}</tbody></table></div>`).join('')}</div>`:''}
    ${on?`<h3>${dayName(K.days.length)}<small>第 ${GROUP_WEEKS[K.days.length]} 周</small></h3>${vTies(K.next)}`:''}${K.days.map((d,i)=>`<h3>${dayName(i)}</h3>${vTies(d)}`).reverse().join('')}`;
}
// a club in a list: flag, name, division
const named=c=>`${flag(c.lg)}${link('club',c.id,c.name)}<small class="lv">${divOf(c)}</small>`;
const short=n=>n.split('·').at(-1),unit=(n,u='万')=>`${n}<em>${u}</em>`;
// a player as a sticker: silver from 64, gold from 72
const sticker=p=>{const c=club(p);return `<span class="sticker ${p.ovr>=72?'gold':p.ovr>=64?'silver':''}" style="--kit:${c.color}"><span class="pic"><b class="num">${Math.floor(p.ovr)}<small>${POS[p.pos]}</small></b>${pface(p)}${flag(p.home)}</span><span class="plate"><b>${short(p.name)}</b><small>${c.name}</small></span></span>`};
// the name is in the number too, or every new game would open with the same face
const pface=p=>face(p.id+[...p.name].reduce((s,x)=>s+x.charCodeAt(),0),club(p).color,false,p.home);
const meter=(v,label)=>`<span class="meter" role="img" aria-label="${label} ${v}"><i style="width:${clamp(v,0,100)}%" class="${v<35?'low':''}"></i></span>`;
const pips=()=>`<span class="pips" role="img" aria-label="精力 ${G.energy}/${ENERGY}">${Array.from({length:Math.max(ENERGY,G.energy)},(_,i)=>`<i class="${i<G.energy?'on':''}"></i>`).join('')}</span>`;
let toastT,built='';
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toastT);toastT=setTimeout(()=>e.className='',2600)}

/* ---------- the office ---------- */
function vTop(){
  const w=windowNow('mys'),late=!w&&windowNow(),next=WINDOWS.find(([a])=>a>G.week);
  const [k,n]=w?['夏季转会窗'===w[2]?'夏窗剩':'冬窗剩',w[1]-G.week+1]:late?['沙特窗剩',late[1]+LATE-G.week+1]:next?['离冬窗',next[0]-G.week]:['转会窗',0];
  return `<header class="night"><div><h1>金牌经纪人</h1><dl>
    <div><dt>第 ${G.season} 季</dt><dd>${G.week}<small>/${WEEKS}</small></dd></div><div><dt>${k}</dt><dd class="${w||late?'hot':''}">${n?`${n}<small>周</small>`:'关'}</dd></div>
    <div><dt>公司资金</dt><dd class="${G.money<0?'bad':''}">${G.money}<small>万</small></dd></div><div><dt>名气</dt><dd>${Math.floor(G.rep)}</dd></div><div><dt>本周精力</dt><dd>${pips()}</dd></div></dl></div>
    <div class="season" aria-hidden="true">${Array.from({length:WEEKS},(_,i)=>`<i class="${i+1===G.week?'now':i+1<G.week?'past':WINDOWS.some(([a,b])=>i+1>=a&&i+1<=b)?'win':''}"></i>`).join('')}</div></header>`;
}
function vInbox(){
  const done=told?`<section class="mail done night" role="status"><p>${told}</p>${btn('ack','','知道了','ghost')}</section>`:'';
  const gone=summer.length?`<section class="page-w summer"><div class="title"><h2>休赛期</h2>${btn('fine','','知道了','ghost')}</div><div class="wide"><table><thead><tr><th>球员</th><th>变化</th><th>周薪</th><th>信任</th></tr></thead><tbody>${summer.map(x=>`<tr><th scope="row">${x.name}</th><td>${x.what}</td><td class="n">${x.wage||'—'}</td><td class="n">${x.trust?plus(x.trust):'—'}</td></tr>`).join('')}</tbody></table></div></section>`:'';
  return done+gone+G.inbox.map((e,i)=>{const p=client(e.id);
    return `<section class="mail night"><div class="who">${p?pface(p):''}<p>${e.t}</p></div><div class="row">${EVENTS[e.k].o.map((o,j)=>btn('answer',i+','+j,typeof o[0]==='function'?o[0](p):o[0],'',o[2]&&o[2](p))).join('')}</div></section>`}).join('');
}
function lastFact(p){
  const l=p.last;if(!l||G.week<=LEAGUE_FROM)return ['上一场','—'];const cup=l.cup?/^[欧亚]冠/.test(l.cup)?l.cup.slice(0,2)+' ':'杯赛 ':'';
  return l.inj?['上一场','伤',p.inj?`还有 ${p.inj} 周`:'已恢复','bad']:l.bench?['上一场','—','没上场','bad']:['上一场',l.n.toFixed(1),`${cup}${l.f}:${l.a}${l.g?`，${l.g} 球`:''}`,l.n>=7.5?'good':l.n<6?'bad':''];
}
function vSlot(p){
  const c=p.rival?'<i class="call">同行在抢</i>':p.suitors.length?'<i class="call want">有人要</i>':p.years<=1?'<i class="call">快到期</i>':'';
  return `<button class="slot" data-act="open" data-arg="${p.id}" aria-pressed="${open===p.id}" aria-label="${p.name}，能力 ${Math.floor(p.ovr)}">${sticker(p)}${c}</button>`;
}
// the album: one place for each player you can look after, and the open one's page under it
function vAlbum(){
  if(!client(open))open=(G.clients[0]||{}).id??null;
  const p=client(open);
  return `<div class="album">${G.clients.map(vSlot).join('')}${Array.from({length:maxClients()-G.clients.length},()=>'<button class="slot empty" data-act="tab" data-arg="find">空位<small>去找新人</small></button>').join('')}</div>${p?vClient(p):'<p class="dim">你还没有球员。去「找新人」看看。</p>'}`;
}
function vClient(p){
  const c=club(p),tag=[c.pl>=11&&going(c)&&[going(c)==='down'?'red':'gold',`球会在${MOVE[going(c)]}区`],...cupLeft(c),c.fate==='down'&&windowNow(c.lg)&&!p.moved&&['blue',p.exit?`降级可走，要价 ≤${EXIT*100}%`:'球会降级，要价 −20%'],p.years<=1&&['red',`合同剩 ${WEEKS-G.week+1} 周`],p.starts&&['',`保证首发 ${p.got||0}/${due(p)}`],p.bonus&&['',`赢球奖金 ${TERMS.bonus[1](p.bonus)}`],p.sell&&['',`转会佣金 ${p.sell}%`],p.suitors.length&&['blue',`${p.suitors.length} 家求购`],p.pledge&&['gold',`承诺${PLEDGES[p.pledge.k].name.replace('帮你','').replace('让你','')}，剩 ${p.pledge.by-G.week} 周`],p.settle>0&&['',`适应新国家，剩 ${p.settle} 周`],p.buzz>G.week&&['gold',`热度，剩 ${p.buzz-G.week} 周`],p.inj>0&&['red',`伤停 ${p.inj} 周`]].filter(Boolean);
  return `<article class="card page-w"><div class="title"><div><h2>${p.name}</h2><p class="chipline"><span>${POS[p.pos]}</span><span>${p.age} 岁</span><span>${flag(c.lg)} ${c.name}</span><span>${divOf(c)}</span><span>${ROLES[p.role]}</span><span>${TRAITS[p.trait].name}</span></p></div><div class="tr"><small class="${p.trust<line(p)?'bad':''}">信任 ${p.trust}，安全线 ${line(p)}</small>${meter(p.trust,'信任').replace('</i>',`</i><b style="left:${line(p)}%"></b>`)}<small class="bond">羁绊 ${BONDS[bond(p)][1]}${five(bond(p))}</small></div></div>
    <p class="tags">${tag.map(([k,t])=>`<em class="${k}">${t}</em>`).join('')}</p>${vRival(p)}${vDetail(p)}</article>`;
}
// another agency after him: how far it has got, and what would send it away
function vRival(p){
  const r=p.rival;if(!r)return '';const n=lured(p);
  return `<section class="rival"><h3>${r.by}在抢他</h3>${facts([['进度',`<span class="pips" role="img" aria-label="${r.n}/${LURE}">${[1,2,3,4].map(i=>`<i class="${i<=r.n?'on':''}"></i>`).join('')}</span>`],['每周',n>0?'+'+n:'−1',n<0?'到 0 他们就放弃':'满了他就要你答复',n<0?'good':'bad'],['信任还差',Math.max(0,line(p)-p.trust),`安全线 ${line(p)}`],['他们抽成',unit(r.rate,'%'),`你抽 ${p.rate}%`]],'sm')}</section>`;
}
// this week's form, and his last rating, item by item
const moved=p=>r2((p.why||[]).reduce((s,x)=>s+x[1],0)),items=a=>a.map(([k,v])=>`<span>${k} ${plus(v)}</span>`).join('');
const vWhy=p=>(p.why&&p.why.length?`<p class="why"><b>本周状态 ${plus(moved(p))}</b>${items(p.why)}</p>`:'')+(p.last&&p.last.parts?`<p class="why"><b>上一场 ${p.last.n.toFixed(1)}</b><span>基本 6.4</span>${items(p.last.parts)}</p>`:'');
function vDetail(p){
  const w=windowNow();
  const bids=p.suitors.map(id=>{const c=G.clubs[id],q=price(p,c),okay=q.bid>=q.ask;
    return `<li>${crest(c)}<div>${named(c)}${spot(p,c,['出价/要价',`${q.bid}/${q.ask}`,okay?'':`差 ${q.ask-q.bid} 万`,okay?'good':'bad'],['老板',c.known?BOSSES[c.boss].name:'?','','word'])}</div>
      <div class="row">${c.known?'':btn('ask',id,'打听老板','ghost')}${okay?btn('deal',p.id+','+id,'谈转会','main'):p.forced?'':btn('force',p.id,'逼球会放人','ghost')}</div></li>`}).join('');
  // the strongest club in each country that lacks his position and might use him, and one from the second division if he'd play more there
  const best=(l,t)=>table(l,t).filter(c=>c.id!==p.club&&!barred(p,c)&&c.needs.includes(p.pos)&&standing(p,c)>=1&&!p.suitors.includes(c.id)&&!((p.cool||{})[c.id]>G.week)).sort((a,b)=>b.str-a.str)[0];
  const shop=w&&!p.moved?G.open.flatMap(l=>{const a=best(l,1),b=best(l,2);return [a,b&&(!a||standing(p,b)>standing(p,a))&&b]}).filter(Boolean):[];
  return `<div class="detail">${facts([['能力',Math.floor(p.ovr),diff(Math.floor(p.ovr)-Math.floor(p.ovr0))],['周薪',unit(p.wage),`行情 ${fairWage(p)}`,p.wage<fairWage(p)*.85?'bad':''],['合同',unit(p.years,'年'),[p.clause&&`解约金 ${p.clause}`,p.exit&&'降级可走'].filter(Boolean).join('，'),p.years<=1?'bad':''],['身价',unit(value(p)),diff(value(p)-p.start)],['抽成',unit(p.rate,'%'),`每周 ${r2(p.wage*p.rate/100)}`],['状态',p.form.toFixed(1),`${p.apps} 场 ${p.goals} 球`],lastFact(p),suitFact(p,club(p))])}${vWhy(p)}
    <div class="row">${btn('deal',p.id,'跟球会谈新合同')}${btn('visit',p.id,'跟他吃顿饭'+(lowDays(p)?'，羁绊 +2':''),'ghost')}${btn('player',p.id,'详细资料','ghost')}${btn('club',p.club,'看他的球队','ghost')}${btn('release',p.id,'解约','ghost')}</div>
    <h3>想要他的球会${p.suitors.length&&!p.moved?btn('auction',p.id,`让两家竞价<small>${ready(p).length>1?`精力 ${AUCTION_ENERGY}`:`谈拢转会费 ${ready(p).length}/2 家`}</small>`,'bidding',ready(p).length<2)+btn('stay',p.id,`续约竞价<small>${stayBar(p)||`精力 ${AUCTION_ENERGY}`}</small>`,'bidding',stayBar(p)):''}</h3>${bids?`<ul class="list">${bids}</ul>`:`<p class="dim">${p.moved?'本季已转会':w?'0 家':'转会窗关着'}</p>`}
    ${shop.length?`<h3>缺${POS[p.pos]}的球会</h3><ul class="list">${shop.map(c=>`<li>${crest(c)}<div>${named(c)}${spot(p,c,['成功',unit(Math.round(odds(p,c)*100),'%')],['交情',c.rel],['舞台',plus(league(c).fame||0)])}</div>${btn('pitch',p.id+','+c.id,'推销他','ghost')}</li>`).join('')}</ul>${vNext()}`:''}</div>`;
}
const spot=(p,c,...more)=>facts([['实力',c.str],['地位',ROLES[standing(p,c)],'','word'],['周薪行情',fairWage(p,c),diff(r2(fairWage(p,c)-p.wage))],suitFact(p,c),...more],'sm');
const stars=n=>`<span class="stars" role="img" aria-label="眼光 ${n}/3">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">★</i>`).join('')}</span>`;
const sface=s=>face(s.id+[...s.name].reduce((t,x)=>t+x.charCodeAt(),0),'#2c5f4a','coach',s.lg);
const wants=(k,names)=>`<div class="seg" role="group">${names.map(([v,n])=>`<button data-act="want" data-arg="${k},${v}" aria-pressed="${want[k]==v}">${n}</button>`).join('')}</div>`;
function vScout(s){
  const o=s.out,done=o?(G.week-o.from)/(o.back-o.from)*100:0;
  return `<article class="scout page-w"><div class="who">${sface(s)}<p><b>${s.name}</b><small>${flag(s.lg)} ${stars(s.eye)}</small></p></div>
    ${facts([['周薪',s.wage],['找回',unit(s.found,'人')],...o?[['在',LEAGUES[o.lg].name,o.pos?POS[o.pos]:'不限','word'],['剩',unit(o.back-G.week,'周')]]:[['带回',unit(haul(s,from,want.weeks),'人')],['花费',unit(tripCost(from,want.k))]]],'sm')}${o?meter(done,'行程'):`<div class="row">${btn('send',s.id,`派去${LEAGUES[from].name}`,'main',G.week+want.weeks>WEEKS?'off':'')}${btn('fire',s.id,'辞退','ghost')}</div>`}</article>`;
}
function vFind(){
  const room=maxScouts()-G.scouts.length;
  return `<h2>去哪一国找？</h2><div class="chips">${Object.entries(LEAGUES).map(([k,l])=>`<button data-act="from" data-arg="${k}" aria-pressed="${from===k}" ${isOpen(k)?'':'disabled'}>${flag(k)}${l.name}${isOpen(k)?'':`<small>名气 ${openAt(k)}</small>`}</button>`).join('')}</div>
  <h2>派球探去<small>精力 0，去自己的国家 +1 人</small></h2>
  <div class="brief"><div><span>位置</span>${wants('pos',[['','不限'],...Object.entries(POS)])}</div><div><span>年龄</span>${wants('k',[['youth','16–18'],['camp','17–20 尖子'],['lower','19–23'],['vet','25–33']])}</div><div><span>时间</span>${wants('weeks',[[2,'2 周'],[4,'4 周']])}</div></div>
  <div class="scouts">${G.scouts.map(vScout).join('')}${Array.from({length:Math.max(0,room)},()=>`<div class="scout none">空位</div>`).join('')}</div>
  <h2>自己去看<small>精力 1，马上 +2 人</small></h2>
  <div class="trips">${Object.entries(SCOUTS).map(([k,s])=>`<div class="page-w"><b>${s.name}</b>${facts([['年龄',s.age.join('–')],['能力',s.ovr.map(x=>x+baseOf(from)).join('–')],['成长',`+${s.room.join('–')}`],['误差',`±${s.blur}`]],'sm')}${btn('scout',k,`去看看，${scoutCost(k,from)} 万`)}</div>`).join('')}</div>
  <h2>你的名单</h2>${G.prospects.length?`<div class="names">${G.prospects.map(p=>{const c=club(p),w=p.gone-G.week;
    return `<article class="card page-w">${sticker(p)}<div><h3>${p.name}</h3><p class="chipline"><span>${POS[p.pos]}</span><span>${p.age} 岁</span><span>${flag(c.lg)} ${c.name}</span><span>${divOf(c)}</span>${p.by?`<span>球探 ${p.by}</span>`:''}</p>
    ${facts([['能力',Math.floor(p.ovr)],ahead(p,`误差 ±${Math.round((p.est[1]-p.est[0])/2)}`),['周薪',unit(p.wage)],['身价',unit(value(p))],['剩',unit(w,'周'),p.cold?'不想谈':'',w<=1?'bad':'']])}${range(p)}</div>
    <div class="row">${btn('talk',p.id,'找他谈签约','main',p.cold)}${p.watched?'':btn('watch',p.id,'再去看他一场','ghost')}${btn('player',p.id,'详细资料','ghost')}</div></article>`}).join('')}</div>`:'<p class="dim">0 人</p>'}
  <h2>可以请的球探<small>${G.scouts.length}/${maxScouts()} 位，${4-(G.week-1)%4} 周后换人</small></h2>
  <div class="scouts">${G.pool.map(s=>`<article class="scout page-w"><div class="who">${sface(s)}<p><b>${s.name}</b><small>${flag(s.lg)} ${stars(s.eye)}</small></p></div>${facts([['周薪',s.wage],['挑选',unit(s.eye+1,'选 1')],['误差',plus(-s.eye)]],'sm')}<div class="row">${btn('hire',s.id,`请他，${hireFee(s)} 万`,'',room>0?'':'off')}</div></article>`).join('')||'<p class="dim">都请走了。</p>'}</div>`;
}

/* ---------- the rooms ---------- */
function vRank(){
  const a=firms(),me=place(),up=G.place0-me;
  return `<h2>${LEAGUES[G.home].name}经纪公司排名<small>积分 = 名气 + 总身价每 ${r1(full()/100)} 万 1 分</small></h2>${facts([['名次',unit(me,`/${a.length}`),up?`本季 ${plus(up)}`:''],['积分',points(a[me-1]),me>1?`离第 ${me-1} 名 ${points(a[me-2])-points(a[me-1])} 分`:'']])}
  <div class="wide page-w"><table class="firms"><thead><tr><th>公司</th><th>积分</th><th>名气</th><th>球员</th><th>总身价（万）</th></tr></thead><tbody>${a.map((f,i)=>`<tr class="${f.me?'me':''}"><th scope="row"><b>${i+1}</b>${f.name}${f.got&&f.got.length?`<small class="bad">抢走${f.got.join('、')}</small>`:''}</th><td class="n">${points(f)}</td><td class="n">${Math.floor(f.rep)}</td><td class="n">${f.me?G.clients.length:headcount(f)}</td><td class="n">${Math.round(f.own)}</td></tr>`).join('')}</tbody></table></div>`;
}
function vRooms(){
  return `${vRank()}<h2>公司大楼</h2>${facts([['每周开支',unit(costs())],['办公室',office()],['设施',upkeep(),`每级 ${r2(.04*scale())}`],['球探',scoutPay()],['已投资',unit(G.spent),'一半计入总分']])}
  <div class="house"><p class="roof">金牌经纪人</p><div class="rooms">${Object.entries(ROOMS).map(([k,r])=>{const n=lv(k),max=n>=MAX_LV,c=max?0:roomCost(k);
    return `<article class="room-cell ${fx==='built'&&built===k?'new':''}">${room(k,n)}<div><h3>${r.name}<span class="lv" role="img" aria-label="${n}/${MAX_LV} 级">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span></h3>${rows(r.stats.map(([t,v])=>[t,`${v(n)}${max?'':`<span class="to"> → ${v(n+1)}</span>`}`]))}${max?'<p class="dim">最高级</p>':`${btn('build',k,`${n?'升级':'建造'}，${c} 万`,G.money>=c?'main':'',G.money<c?'off':'')}`}</div></article>`}).join('')}</div></div>`;
}

/* ---------- the paper ---------- */
const TOPICS={'':'全部',mine:'我的球员',biz:'公司',scout:'球探',world:'球坛'};
// who a story is about, so it can carry his picture and lead to his page
function about(n){
  const p=G.clients.find(p=>n.t.includes(p.name));if(p)return {pic:pface(p),to:btn('player',p.id,'看他','ghost')};
  const s=n.topic==='scout'&&G.scouts.find(s=>n.t.includes(s.name));if(s)return {pic:sface(s),to:btn('tab','find','看名单','ghost')};
  const c=G.clubs.filter(c=>n.t.includes(c.name)).sort((a,b)=>n.t.indexOf(a.name)-n.t.indexOf(b.name))[0];return c?{pic:crest(c),to:btn('club',c.id,'看球会','ghost')}:{pic:'',to:''};
}
const fresh=()=>{const i=G.news.indexOf(read);return i<0?G.news.filter(n=>n.w>=G.week-1).length:i};
// clubs that lost a starter, each with those of ours who could step in
function vUrgent(){
  const all=G.clubs.filter(c=>urgent(c)&&isOpen(c.lg)&&windowNow(c.lg));if(!all.length)return '';
  return `<section><h3>急着补人<small>出价 +15%，更容易推销</small></h3><ul class="list">${all.map(c=>{
    const ours=G.clients.filter(p=>p.pos===urgent(c)&&p.club!==c.id&&!p.moved&&!barred(p,c)),left=c.hot.by-G.week+1;
    return ours.map(p=>{const q=price(p,c),asked=p.suitors.includes(c.id),okay=q.bid>=q.ask,cold=(p.cool||{})[c.id]>G.week;
      return `<li>${crest(c)}<div>${named(c)} ← ${link('player',p.id,p.name)}${spot(p,c,['出价/要价',`${q.bid}/${q.ask}`,okay?'':`差 ${q.ask-q.bid} 万`,okay?'good':'bad'],['成功',unit(Math.round(odds(p,c)*100),'%')],['剩',unit(left,'周')])}</div>${cold?'<span class="dim">暂时不想谈</span>':asked?btn('deal',p.id+','+c.id,'谈转会','main',okay?'':'off'):btn('pitch',p.id+','+c.id,'推销他，精力 1','main')}</li>`}).join('')
    ||`<li>${crest(c)}<div>${named(c)}${facts([['缺',POS[urgent(c)],'','word'],['实力',c.str],['合适的球员',unit(0,'人')],['剩',unit(left,'周')]],'sm')}</div>${btn('seek',c.lg+','+urgent(c),`找${POS[urgent(c)]}`)}</li>`}).join('')}</ul></section>`;
}
// a word to the reporters about one of ours
function vPress(){
  const p=client(source)||G.clients[0];if(!p)return '';
  const buzz=`${BUZZ_WEEKS} 周内：求购机会 +35%，出价 +10%`,does={praise:buzz,leave:buzz+'。另外要价 −25%，交情 −20，名气 −2'};
  return `<section class="press"><h2>放消息给记者<small>精力 1，每周 1 次</small></h2><div class="chips">${G.clients.map(x=>`<button data-act="source" data-arg="${x.id}" aria-pressed="${x===p}">${x.name}</button>`).join('')}</div>
  ${facts([['状态',p.form.toFixed(1)],['求购',unit(p.suitors.length,'家')],['热度',p.buzz>G.week?unit(p.buzz-G.week,'周'):'—'],['球会交情',club(p).rel]],'sm')}
  <div class="plays">${Object.entries(RUMOURS).map(([k,n])=>{const bar=rumourBar(p,k);return btn('rumour',p.id+','+k,`<b>${n}</b><small>${bar||does[k]}</small>`,'ghost',bar)}).join('')}</div></section>`;
}
function vNews(){
  const all=G.news.filter(n=>!topic||n.topic===topic),rank=n=>(n.w>=G.week-1?10:0)+(n.topic==='mine'?3:n.topic==='world'?2:0)+(n.kind?2:0)+(about(n).to?4:0),top=[...all].sort((a,b)=>rank(b)-rank(a)||b.w-a.w)[0],rest=all.filter(n=>n!==top),weeks=[...new Set(rest.map(n=>n.w))];
  return `${vPress()}<div class="chips">${Object.entries(TOPICS).map(([k,n])=>`<button data-act="topic" data-arg="${k}" aria-pressed="${topic===k}">${n}</button>`).join('')}</div>
  <article class="sheet page-w paper-front"><p class="mast"><b>球市早报</b><span>第 ${G.week} 周</span></p>${top?`<section class="lead">${about(top).pic}<div><small>第 ${top.w} 周</small><h2>${top.t}</h2>${about(top).to}</div></section>`:'<p class="dim">还没有这类新闻。</p>'}${!topic||topic==='world'?vUrgent():''}
  ${weeks.map(w=>`<h3>第 ${w} 周</h3><ul class="stories">${rest.filter(n=>n.w===w).map(n=>{const a=about(n);return `<li class="${n.kind}"><span class="pin">${a.pic}</span><p>${n.t}</p>${a.to}</li>`}).join('')}</ul>`).join('')}</article>`;
}
// every client side by side, once there is something to compare
const vTable=()=>G.clients.length<2?'':`<h2 class="gap">全部球员</h2><div class="wide page-w"><table><thead><tr><th>球员</th><th>能力</th><th>状态</th><th>本季</th><th>周薪</th><th>行情</th><th>合同</th><th>信任</th><th>羁绊</th></tr></thead><tbody>${G.clients.map(p=>`<tr><th scope="row">${flag(p.home)}${link('player',p.id,p.name)}</th><td class="n">${Math.floor(p.ovr)} ${diff(Math.floor(p.ovr)-Math.floor(p.ovr0))}</td><td class="n">${p.form.toFixed(1)} ${diff(moved(p))}</td><td>${p.apps} 场 ${p.goals} 球</td><td class="n ${p.wage<fairWage(p)*.85?'bad':''}">${p.wage}</td><td class="n">${fairWage(p)}</td><td class="${p.years<=1?'bad':''}">${p.years} 年</td><td class="n ${p.trust<line(p)?'bad':''}">${p.trust}</td><td>${BONDS[bond(p)][1]}</td></tr>`).join('')}</tbody></table></div>`;
function vClubs(){
  const seg=`<div class="seg tiers" role="group" aria-label="级别">${[[1,'顶级'],[2,'次级'],['cup','杯赛'],['euro','欧冠'],['asia','亚冠']].map(([n,t])=>`<button data-act="tier" data-arg="${n}" aria-pressed="${tier===n}">${t}</button>`).join('')}</div>`;
  if(CONT[tier])return vCont(tier,seg);
  if(tier==='cup')return `<h2>十国杯赛</h2>${seg}<div class="chips">${Object.entries(LEAGUES).map(([k,l])=>`<button data-act="lg" data-arg="${k}" aria-pressed="${k===lg}">${flag(k)}${l.name}</button>`).join('')}</div>
    <h2>${cupName(lg)}<small>24 队，单场淘汰，最强 8 队从${CUP_ROUNDS[1]}开始踢</small></h2><h3>球员奖金</h3>${prizes(CUP_ROUNDS,CUP_PRIZE,LEAGUES[lg].goal)}${G.cups[lg].won===null?'':facts([['冠军',G.clubs[G.cups[lg].won].name,'','word']])}${vRounds(G.cups[lg],CUP_ROUNDS,CUP_WEEKS)}`;
  const all=tier===2?TIER2:LEAGUES,L=all[lg],bar=(v,top,t)=>`<td class="n">${t}<i class="mini" style="width:${Math.round(v/top*100)}%"></i></td>`;
  return `<h2>十国联赛${Object.values(G.swing).some(Boolean)?'<small>实力后面的 +1 / −1 是比上季的变化，薪水跟着变</small>':''}</h2>${vNext()}${seg}<div class="wide page-w"><table class="lgs"><thead><tr><th>联赛</th><th>实力</th><th>薪水</th><th>代理费</th><th>年轻人</th><th>成长速度</th></tr></thead><tbody>${Object.entries(all).map(([k,l])=>`<tr class="${k===lg?'on':''}"><th scope="row">${flag(k)}<button data-act="lg" data-arg="${k}" aria-pressed="${k===lg}">${l.div[tier-1]}</button>${isOpen(k)?'':`<small>名气 ${openAt(k)}</small>`}</th><td class="n">${l.str[1]+lift(k)}–${l.str[0]+lift(k)} ${diff(G.swing[k]||0)}</td>${bar(l.pay*(1+PER_POINT*lift(k)),2.5,Math.round(l.pay*(1+PER_POINT*lift(k))*100)+'%')}${bar(l.fee,1.4,Math.round(l.fee*100)+'%')}<td>${five(youth(l))}</td><td class="n">${pace(l.coach)}</td></tr>`).join('')}</tbody></table></div>
  ${[lg].map(d=>`<h2>${L.div[tier-1]}<small>${tier===1?`前 ${CONT[contOf(lg)].from[lg]} 名下季踢${CONT[contOf(lg)].name}，最后 ${MOVERS} 名降到${L.div[1]}`:`第 1 名升上${L.div[0]}，第 2–5 名踢附加赛，赢家也升级`}</small></h2>${tier===2&&G.play?vRounds(G.play[lg],PLAY_ROUNDS,[LEAGUE_FROM+ROUNDS,WEEKS]):''}${facts([['劳工证能力',L.permit||'—'],['夏窗',unit(4+(L.late||0),'周')],['冬窗',unit(3+(L.late||0),'周')],['舞台',plus(L.fame||0)],['转会预算',plus(Math.round(L.buy*100),'%')],['开通名气',isOpen(lg)?'已开通':openAt(lg),'',isOpen(lg)?'word':'']])}<div class="wide page-w"><table><thead><tr><th>球会</th><th>积分</th><th>实力</th><th>缺</th><th>交情</th><th>老板</th></tr></thead><tbody>${table(d,tier).map((c,i)=>`<tr class="${going(c)||(tier===1&&c.pl&&i<CONT[contOf(d)].from[d]?'euro':'')}"><th scope="row"><i class="dot" style="background:${c.color}"></i>${link('club',c.id,c.name)}${came(c)}</th><td class="n">${c.pts}</td><td class="n">${c.str}</td><td>${c.needs.map(x=>POS[x]).join('、')||'不缺人'}</td><td class="n">${c.rel}</td><td>${c.known?BOSSES[c.boss].name:btn('ask',c.id,'打听','ghost')}</td></tr>`).join('')}</tbody></table></div>`).join('')}`;
}
function vMain(){
  const news=tab==='news'?0:fresh(),T={mine:['球员',`${G.clients.length}/${maxClients()}`],find:['球探',G.prospects.length||''],rooms:['公司',`第 ${place()}`],news:['新闻',news||''],clubs:['联赛','']};
  const how=G.week===1&&G.season===1?`<section class="how"><p>每周有 3 点精力，谈合同、看球、吃饭都要用。先点开你的球员：薪水偏低，国外又有球会来问。你还有一位球探，在「球探」里派他出去找新人。</p></section>`:'';
  const wide=tab==='news'||tab==='rooms',cut=r2(G.clients.reduce((s,p)=>s+p.wage*p.rate/100,0));
  return `${vTop()}<div class="desk ${wide?'full':''}"><main>${vInbox()}${how}<nav aria-label="板块">${Object.entries(T).map(([k,[n,c]])=>`<button data-act="tab" data-arg="${k}" aria-pressed="${tab===k}">${n}${c?`<small>${c}</small>`:''}</button>`).join('')}</nav>
    ${{mine:()=>vAlbum()+vTable(),find:vFind,rooms:vRooms,news:vNews,clubs:vClubs}[tab]()}</main>
    ${wide?'':`<aside><h2>最近的消息</h2><ol class="news">${G.news.slice(0,8).map(n=>`<li class="${n.kind}"><small>第 ${n.w} 周</small>${n.t}</li>`).join('')}</ol></aside>`}</div>
    <div class="bar night">${facts([['每周抽成',plus(cut)],['开支',plus(-costs())],['合计',plus(r2(cut-costs()))]],'sm')}${mustAnswer()?btn('none','','先处理信箱','main','off'):btn('week','',G.week===WEEKS?'踢完最后一周':`进入第 ${G.week+1} 周`,'main')}</div>`;
}

/* ---------- a club, a player ---------- */
const labels=p=>p.pos==='GK'?SKILLS_GK:SKILLS;
function vClub(c){
  const S=STYLES[c.style],C=COACHES[c.coach],q=squad(c),rank=table(c.lg,c.tier).indexOf(c)+1,avg=k=>Math.round(q.filter(x=>x.pos===k).reduce((s,x,_,a)=>s+x.ovr/a.length,0));
  const others=G.clients.filter(p=>p.club!==c.id);
  return `<article class="sheet page-w"><div class="banner" style="--kit:${c.color}">${crest(c)}<div><h2>${c.name}</h2><p>${flag(c.lg)} ${divOf(c)}${c.pl?`，第 ${rank} 名，${c.pts} 分`:''}${zone(c)||came(c)}</p></div><p class="big">${c.str}<small>实力</small></p></div>
    <div class="in">${facts(cupFacts(c))}<div class="trio"><section><h3><small>打法</small>${S.name}</h3>${rows(Object.keys(SKILLS).map(k=>[SKILLS[k],five(S.needs.includes(k)?5:0)]))}</section>
    <section><h3><small>教练</small>${C.name}</h3><div class="who">${face(c.id+300,c.color,'coach',c.lg)}<p>${c.cname}</p></div>${coachRows(c)}</section>
    <section><h3><small>老板</small>${c.known?BOSSES[c.boss].name:'?'}</h3><small>计较程度</small>${bossRows(c)}${rows([['交情',c.rel]])}${meter(c.rel,'交情')}${c.known?'':btn('ask',c.id,'打听老板，精力 1')}</section></div>
    <h3>现在的主力</h3><div class="pitch">${PITCH_LINES}${['FW','MF','DF','GK'].map(k=>`<div class="rank"><span>${POS[k]}<small>平均 ${avg(k)}</small>${c.needs.includes(k)?'<em class="need">缺人</em>':''}</span><ul>${q.filter(x=>x.pos===k).map(x=>`<li class="${x.mine?'mine':''}">${shirt(c.color,Math.floor(x.ovr))}${x.mine?link('player',x.mine,short(x.name)):short(x.name)}<small>${x.age} 岁</small></li>`).join('')}</ul></div>`).join('')}</div>
    ${others.length?`<h3>你的球员在这里</h3><div class="wide"><table><thead><tr><th>球员</th><th>位置</th><th>能力</th><th>地位</th><th>契合</th><th>周薪行情</th></tr></thead><tbody>${others.map(p=>{const [,v,,k]=suitFact(p,c);return `<tr><th scope="row">${link('player',p.id,p.name)}</th><td>${POS[p.pos]}</td><td class="n">${Math.floor(p.ovr)}</td><td>${ROLES[standing(p,c)]}</td><td class="n ${k}">${v}</td><td class="n">${fairWage(p,c)}</td></tr>`}).join('')}</tbody></table></div>`:''}</div></article>`;
}
function vBond(p){
  const n=bond(p),s=bondSum(p),up=BONDS[n+1];
  return `<h3>羁绊</h3>${facts([['等级',five(n),BONDS[n][1]],['累积',s,up?`再 ${up[0]-s} 到「${up[1]}」`:'最高级'],['安全线',line(p),n?`−${n*4}`:''],['说服他留下',n?`+${n*6}%`:'—']])}
    ${(p.ties||[]).length?`<ol class="news">${[...p.ties].reverse().slice(0,6).map(([y,w,t,v])=>`<li><small>第 ${y} 季第 ${w} 周</small>${t} ${plus(v)}</li>`).join('')}</ol>`:''}`;
}
function vPlayer(p){
  const c=club(p),mine=G.clients.includes(p),seen=mine||p.watched,n=labels(p),h=p.hist||[];
  return `<article class="sheet page-w"><div class="in"><div class="hero">${sticker(p)}<section><h2>${p.name}</h2><p class="chipline"><span>${POS[p.pos]}</span><span>${p.age} 岁</span><span>${flag(p.home)} ${LEAGUES[p.home].name}</span>${mine?`<span>${TRAITS[p.trait].name}</span>`:''}</p>${link('club',c.id,c.name)}
      ${facts([['能力',Math.floor(p.ovr),p.ovr0?diff(Math.floor(p.ovr)-Math.floor(p.ovr0)):''],p.est&&ahead(p),['周薪',unit(p.wage),`行情 ${fairWage(p)}`],['合同',unit(p.years,'年')],['身价',unit(value(p)),mine?diff(value(p)-p.start):''],mine&&['本季',unit(p.apps,'场'),`${p.goals} 球`],mine&&p.caps&&['生涯',unit(p.caps+p.apps,'场'),`${p.total+p.goals} 球`],mine&&honours(p).length&&['冠军',unit(honours(p).length,'次')]])}${range(p)}</section>
    <section>${seen?radar(Object.keys(SKILLS).map(k=>n[k]+(p.skill[k]>0?' ▲':p.skill[k]<0?' ▼':'')),Object.keys(SKILLS).map(k=>skillOf(p,k))):`${rows(Object.keys(SKILLS).map(k=>[n[k],five(null)]))}<div class="row">${btn('watch',p.id,'再去看一场，精力 1','main')}</div>`}</section></div>
    <div class="trio"><section><h3>各种打法的契合</h3>${rows(Object.entries(STYLES).map(([k,x])=>{const v=seen?suit(p,{style:k}):null;return [x.name+(k===c.style?'（现在）':''),v===null?five(null):`${meter(v,'契合')}<b>${v}</b>`]}))}</section>
    <section><h3>在${c.name}</h3>${facts([['上场机会',unit(Math.round(chance(p)*100),'%')],['地位',ROLES[p.role],'','word'],['状态',p.form.toFixed(1)]])}${coachRows(c)}</section>
    <section><h3>他在意</h3>${mine?caresRows(p):`${rows(['薪水','上场','大球会','肯换队'].map(k=>[k,five(null)]))}<p class="dim">线索：${p.hint}</p>`}</section></div>
    ${mine?vBond(p):''}
    ${mine&&vWhy(p)?`<h3>状态和评分的原因</h3>${vWhy(p)}`:''}
    ${h.length?`<h3>每场评分</h3><div class="hist" role="img" aria-label="每场评分：${h.map(x=>x||'没上场').join('，')}">${h.map(x=>`<span><i class="${!x?'':x>=7.5?'high':x<6?'low':'mid'}" style="height:${x?(x-3)*11:3}px"></i><small>${x?x.toFixed(1):''}</small></span>`).join('')}</div>`:''}
    ${p.log.length?`<h3>经历</h3><ol class="news">${p.log.map(([w,t,s=G.season])=>`<li><small>第 ${s} 季第 ${w} 周</small>${t}</li>`).join('')}</ol>`:''}</div></article>`;
}
function vPage(){
  const {k,id}=pages.at(-1),x=k==='club'?G.clubs[id]:client(id)||prospect(id);
  return `${vTop()}<div class="page">${btn('back','','返回','ghost')}${x?k==='club'?vClub(x):vPlayer(x):'<p class="dim">他已经不在你的名单上了。</p>'}</div>`;
}

/* ---------- talking a player into signing ---------- */
const vLines=L=>`<ol class="chat" aria-live="polite">${L.map(([w,t])=>`<li class="${w}"><p>${t}</p></li>`).join('')}</ol>`;
// on a phone the chat is off the screen while you change the terms, so the last answer is repeated by the buttons
const echo=(L,who)=>`<p class="echo">${who}：「${L.at(-1)[1]}」</p>`;
function vTalk(){
  const T=G.talk,p=prospect(T.id),d=T.mood-signBar(p,signRate);
  return `${vTop()}<div class="table"><section class="room"><div class="host">${sticker(p)}<div><h2>${p.name}</h2><p class="dim">线索</p><p class="quote">${p.hint}</p></div></div>${vLines(T.lines)}</section>
    <section class="side page-w"><h3>${T.left?`对他说，剩 ${T.left} 句`:'剩 0 句'}</h3><div class="stack">${Object.entries(PITCH).map(([k,t])=>btn('say',k,t,'',!T.left||T.said.includes(k))).join('')}</div>
    <h3>许一个承诺<small>意愿 +15，做不到信任 −28</small></h3><div class="stack">${T.pledge?`<p>已承诺：${PLEDGES[T.pledge].name}</p>`:Object.entries(PLEDGES).map(([k,x])=>btn('pledge',k,`${x.weeks} 周内${x.name}`,'ghost')).join('')}</div>
    <h3>你的抽成</h3><div class="seg">${RATES.map(r=>`<button data-act="rate" data-arg="${r}" aria-pressed="${signRate===r}">${r}%</button>`).join('')}</div>
    <div class="will ${d>=0?'yes':''}" role="img" aria-label="意愿 ${T.mood}，需要 ${T.mood-d}"><p><span>意愿 <b>${T.mood}</b></span><span>需要 <b>${T.mood-d}</b></span></p><div><i style="width:${clamp(T.mood,0,100)}%"></i><u style="left:${clamp(T.mood-d,0,100)}%"></u></div></div>
    ${echo(T.lines,p.name)}<div class="row">${btn('sign','','请他签约','main')}${btn('leave','','先不谈了','ghost')}</div></section></div>`;
}

/* ---------- the deal ---------- */
const PARTS={money:'薪水',play:'上场',club:'球会',exit:'降级可走',tied:'年数',fee:'代理费',trust:'信任'};
// what he makes of the terms, item by item; below zero he won't sign
function feels(D,t){const w=weigh(D,t),n=Math.round(liking(D,t)*10)/10;return `<b class="${n<0?'bad':'good'}">球员满意 ${plus(n)}</b><span>${Object.entries(w).filter(([,v])=>Math.abs(v)>=.5).map(([k,v])=>`${PARTS[k]} ${plus(Math.round(v))}`).join('</span><span>')}</span>`}
// the boss's own offer: what he changed, and what the player makes of it
function vCounter(D){
  const a=D.counter&&D.counter.terms,b=D.last;if(!a)return '';
  return `<div class="counter"><h3>${D.over?'老板最后的条件':'老板还价'}</h3>${facts(Object.keys(TERMS).filter(k=>a[k]!==b[k]||D.over&&a[k]).map(k=>[TERMS[k][0],TERMS[k][1](a[k]),a[k]!==b[k]?`你要 ${TERMS[k][1](b[k])}`:'','word']),'sm')}<p class="feel">${feels(D,a)}</p><div class="row">${btn('accept','',D.over?'签了':'接受还价','main',liking(D,a)<0)}${D.over?btn('quit','','不签','ghost'):btn('adopt','','照这个再改','ghost')}</div></div>`;
}
const patience=D=>`<p>耐心 <span class="pips" role="img" aria-label="${D.patience}/${D.max}">${Array.from({length:D.max},(_,i)=>`<i class="${i<D.patience?'on':''}"></i>`).join('')}</span></p>`;
// two clubs bidding for one player
function vAuction(){
  const A=G.auction,p=client(A.id);
  return `${vTop()}<div class="auction"><section class="room"><h2>${p.name}，两家竞价</h2>${facts([['现薪',unit(p.wage)],['提一个要求','耐心 −1','','word'],['落后的一家','会多加','','word']],'sm')}${vLines(A.lines)}</section>
    ${A.sides.map((D,i)=>{const c=G.clubs[D.club],t=D.terms,said=A.lines.findLast(l=>l[1].startsWith(c.name+'：'));return `<section class="bidder page-w"><div class="who">${crest(c)}<div><h3>${c.name}</h3><p class="chipline"><span>${flag(c.lg)} ${divOf(c)}</span><span>实力 ${c.str}</span><span>${c.known?BOSSES[c.boss].name:'脾气 ?'}</span>${D.move?'':'<span><b>现在的球会</b></span>'}</p></div></div>
      <div class="mood">${patience(D)}<p class="tags">${leads(i)?'<em class="gold">领先</em>':'<em class="blue">落后</em>'}${D.patience?'':'<em class="red">最后条件</em>'}</p></div>
      ${facts([['周薪',unit(t.wage),`行情 ${D.fair}`],['代理费',unit(t.fee),`行情 ${D.fairFee}`],['地位',ROLES[t.role],'','word'],['合同',unit(t.years,'年')],...Object.keys(TERMS).slice(4).filter(k=>t[k]).map(k=>[TERMS[k][0],TERMS[k][1](t[k]),'','word'])],'sm')}<p class="feel">${feels(D,t)}</p>${said?`<p class="echo">「${said[1].slice(c.name.length+1)}」</p>`:''}
      ${D.patience?`<div class="plays">${Object.keys(RAISES).filter(k=>!(k==='exit'&&c.tier===2)).map(k=>{const ok=canRaise(D,k);return btn('raise',i+','+k,`<b>${TERMS[k][0]}</b><small>${ok?TERMS[k][1](raised(D,k)[k]):'到顶'}</small>`,'ghost',!ok)}).join('')}</div>`:''}${btn('take',i,'跟他们签','main',liking(D,t)<0)}</section>`}).join('')}
    <div class="row">${btn('walk','','都不签','ghost')}</div></div>`;
}
function vDeal(){
  const D=G.deal,p=client(D.id),c=G.clubs[D.club],t=draft;
  const seg=(k,names)=>`<div class="seg" role="group" aria-label="${ITEM[k]||PARTS[k]}">${names.map(([v,n])=>`<button data-act="term" data-arg="${k},${v}" aria-pressed="${(t[k]||0)===v}">${n}</button>`).join('')}</div>`;
  const head=`<section class="room"><div class="host" style="--kit:${c.color}">${face(c.id+50,c.color,true,c.lg)}<div><h2>${c.name}的老板</h2><p class="chipline"><span>${flag(c.lg)} ${divOf(c)}</span><span>实力 ${c.str}</span><span>交情 ${c.rel}</span><span>${c.known?BOSSES[c.boss].name:'脾气 ?'}</span></p></div></div>${c.known?`<div class="mind"><small>计较程度</small>${bossRows(c)}</div>`:''}${vLines(D.lines)}${D.end?'':`${patience(D)}
    <div class="plays">${Object.entries(MOVES).map(([k,m])=>btn('play',k,`<b>${m.name}</b><small>${m.note(D)}</small>`,'ghost',D.used[k]||D.over)).join('')}</div>`}</section>`;
  if(D.end)return `${vTop()}<div class="table">${head}<section class="paper page-w">${vEnd(D,p,c)}</section></div>`;
  if(D.over)return `${vTop()}<div class="table">${head}<section class="paper page-w"><h2>球员合同</h2>${vCounter(D)}</section></div>`;
  return `${vTop()}<div class="table">${head}<section class="paper page-w"><h2>球员合同</h2>${vCounter(D)}<div class="who">${pface(p)}<div><b>${p.name}</b>${facts([['能力',Math.floor(p.ovr)],['现薪',p.wage],['地位',ROLES[standing(p,c)],'','word'],suitFact(p,c)],'sm')}</div></div>
    <label class="term"><span>周薪 <output id="o-wage">${t.wage.toFixed(2)}</output> 万</span><input type="range" data-term="wage" min="${r2(D.fair*.6)}" max="${r2(Math.max(D.fair*2,p.wage*1.3))}" step="0.01" value="${t.wage}"><small>行情 ${D.fair}</small></label>
    <label class="term"><span>你的代理费 <output id="o-fee">${t.fee.toFixed(1)}</output> 万</span><input type="range" data-term="fee" min="0" max="${r1(D.fairFee*3)}" step="0.1" value="${t.fee}"><small>行情 ${D.fairFee}</small></label>
    <div class="term"><span>球队地位</span>${seg('role',ROLES.map((n,i)=>[i,n]))}</div><div class="term"><span>合同年数</span>${seg('years',[1,2,3,4,5].map(n=>[n,n+' 年']))}</div><h3>附加要求</h3>
    ${['starts','bonus','sell','clause','exit'].filter(k=>k!=='exit'||c.tier===1).map(k=>`<div class="term"><span>${TERMS[k][0]}${k==='exit'&&D.risk?'<em class="zone down">有降级危险</em>':''}</span>${seg(k,TERMS[k][2].map(v=>[v,TERMS[k][1](v)]))}</div>`).join('')}
    <p class="feel" id="feel" aria-live="polite"></p>${echo(D.lines,'老板')}<div class="row">${btn('offer','','开这个条件','main')}${btn('quit','','不谈了','ghost')}</div></section></div>`;
}
function vEnd(D,p,c){
  const r=D.result,t=D.last;
  return `<h2>球员合同</h2>${facts([['周薪',unit(t.wage),diff(r2(t.wage-r.was))],['地位',ROLES[t.role],'','word'],['合同',unit(t.years,'年')],...Object.keys(TERMS).slice(4).filter(k=>p[k]).map(k=>[TERMS[k][0],TERMS[k][1](t[k]),'','word']),r.sold&&['收到转会佣金',unit(r.sold)],['代理费',unit(t.fee),`行情 ${D.fairFee}`],['球员满意',plus(Math.round(r.like))],['谈到老板底线',unit(clamp(Math.round(100+r.gap*3),0,100),'%')]])}<div class="stamp" aria-hidden="true">已签约</div>${btn('close','','回办公室','main')}`;
}
function feel(){
  const e=$('#feel');if(!e)return;const bad=liking(G.deal,draft)<0;e.innerHTML=feels(G.deal,draft);$('[data-act=offer]').disabled=bad;
}

/* ---------- start and end ---------- */
function vHome(){
  const s=load(),fan=[['FW',73,'eng'],['DF',61,'jpn'],['MF',78,'esp'],['GK',66,'mys'],['FW',69,'ned']];
  return `<div class="cover"><div><h1>金牌<br>经纪人</h1><p>一间小办公室、20 万，和一个还没出名的球员。先在一个国家站稳，名气够了，再把生意做到别的联赛。</p>
    <div class="row">${s&&s.over!=='broke'?btn('resume','',s.over?`第 ${s.season} 季成绩`:`继续，第 ${s.season} 季第 ${s.week} 周`,'main')+btn('new','','重新开始','ghost'):btn('new','','开始','main')}</div>${!s&&localStorage.getItem('football-agent-v1')?'<p class="dim">联赛全部换过了，上一版的存档不能接着玩。</p>':''}</div>
    <div class="fan" aria-hidden="true">${fan.map(([pos,n,l],i)=>`<span class="sticker ${n>=72?'gold':n>=64?'silver':''}" style="--i:${i-2};--kit:${COLORS[[0,1,5,7,2][i]]};z-index:${[1,2,5,3,1][i]}"><span class="pic"><b class="num">${n}<small>${POS[pos]}</small></b>${face([3,12,42,8,41][i],COLORS[[0,1,5,7,2][i]],false,l)}${flag(l)}</span><span class="plate"><b>下一个球星</b><small>${LEAGUES[l].name}联赛</small></span></span>`).join('')}</div></div>`;
}
const vPick=()=>`<div class="pick"><h1>你想在哪个国家开业？</h1>${LEVELS.map(([name,ls],i)=>`<h2>${name}<small>信任低于 ${safe(i,1)}，同行会来抢人</small></h2><div>${ls.map(k=>[k,LEAGUES[k]]).map(([k,l])=>`<button data-act="start" data-arg="${k}">${flag(k)}<b>${l.name}</b><span class="picks">${[['设施花费',five(Math.ceil(l.goal*.75))],['实力',`${l.str[1]}–${l.str[0]}`],['薪水',Math.round(l.pay*100)+'%'],['年轻人',five(youth(l))],['成长速度',pace(l.coach)],['办公室',`${l.office} 万/周`]].map(([a,b])=>`<span>${a}<b>${b}</b></span>`).join('')}</span></button>`).join('')}</div>`).join('')}${btn('cancel','','返回','ghost')}</div>`;
function vOver(){
  const v=verdict(),b=G.over==='broke';
  return `<div class="end"><p>${b?`第 ${G.season} 季第 ${G.week} 周，公司没钱了`:`第 ${G.season} 季结束`}</p><h1>${b?'公司关门了':v.title}</h1>${b?'<p>欠债太多，办公室租约被收回了。</p>':`<p class="score">总分 ${v.score}</p>`}
    <div class="row">${b?'':btn('next','',`进入第 ${G.season+1} 季`,'main')}${btn('new','','重新开始',b?'main':'ghost')}</div>
    ${G.clients.length?`<div class="album">${G.clients.map(p=>`<div>${sticker(p)}<small>身价 ${p.start} → ${value(p)} 万</small><small>${p.apps} 场 ${p.goals} 球</small><small>信任 ${p.trust}</small>${honours(p,G.season).map(n=>`<small class="good">${n}冠军</small>`).join('')}${!b&&going(club(p))?`<small class="${going(club(p))==='down'?'bad':'good'}">球会${MOVE[going(club(p))]}</small>`:''}${b?'':p.age+1>=RETIRE?`<small class="bad">${p.age+1} 岁，退役</small>`:p.years<=1?'<small class="bad">合同到期</small>':`<small>合同剩 ${p.years-1} 年</small>`}</div>`).join('')}</div>`:''}
    <dl class="facts"><div><dt>公司资金</dt><dd>${unit(G.money)}</dd></div><div><dt>代理费收入</dt><dd>${unit(G.income.deal)}</dd></div><div><dt>抽成收入</dt><dd>${unit(G.income.cut)}</dd></div><div><dt>杯赛奖金</dt><dd>${unit(G.income.cup)}</dd></div><div><dt>设施投资</dt><dd>${unit(G.spent)}</dd></div><div><dt>名气</dt><dd>${Math.floor(G.rep)}</dd></div><div><dt>公司排名</dt><dd>${unit(place(),`/${firms().length}`)}</dd></div><div><dt>球员身价涨了</dt><dd>${unit(v.grown)}</dd></div></dl>
    ${b?'':`<h2>各国联赛</h2>${facts(Object.keys(CONT).map(k=>[CONT[k].name+'冠军',G.clubs[G[k].won].name,'','word']),'sm')}<div class="wide page-w"><table class="result"><thead><tr><th>国家</th><th>冠军</th><th>杯赛</th><th>升级</th><th>降级</th></tr></thead><tbody>${Object.entries(LEAGUES).map(([k,l])=>{const two=a=>a.map(c=>`<span>${c.name}</span>`).join('');return `<tr><th scope="row">${flag(k)}${l.name}</th><td><span>${table(k)[0].name}</span></td><td><span>${G.clubs[G.cups[k].won].name}</span></td><td class="good">${two(table(k,2).filter(c=>going(c)==='up'))}</td><td class="bad">${two(table(k).slice(-MOVERS))}</td></tr>`}).join('')}</tbody></table></div>`}
    ${G.past.length?`<h2>历年成绩</h2><div class="wide page-w"><table><thead><tr><th>赛季</th><th>总分</th><th>称号</th><th>赚了</th><th>名气</th><th>球员</th><th>排名</th></tr></thead><tbody>${G.past.map(x=>`<tr><th scope="row">第 ${x.season} 季</th><td class="n">${x.score}</td><td>${x.title}</td><td class="n">${plus(x.money)}</td><td class="n">${x.rep}</td><td class="n">${x.n}</td><td class="n">${x.place||'—'}</td></tr>`).join('')}</tbody></table></div>`:''}
    </div>`;
}
function render(){
  const a=document.activeElement,key=a&&a.dataset&&a.dataset.act?`[data-act="${a.dataset.act}"][data-arg="${a.dataset.arg}"]`:'';
  app.innerHTML=home==='pick'?vPick():home?vHome():G.over?vOver():G.talk?vTalk():G.auction?vAuction():G.deal?vDeal():pages.length?vPage():vMain();
  app.className=fx;fx='';feel();const c=$('.chat');if(c)c.scrollTop=c.scrollHeight;
  if(key){const e=$(key);if(e)e.focus({preventScroll:true})}
}
const nums=a=>a.split(',').map(Number),top0=()=>window.scrollTo(0,0);
// each returns a message when it could not be done
const ACT={
  resume(){G=load();home=false;lg=from=G.home;if(G.deal)draft={...G.deal.terms}},
  new(){home='pick';top0()},cancel(){home=true},
  start(l){newGame(l);home=false;tab='mine';summer=[];lg=from=l;pages=[];open=G.clients[0].id;told=null;top0()},
  club(a){pages.push({k:'club',id:+a,y:window.scrollY});top0()},player(a){pages.push({k:'player',id:+a,y:window.scrollY});top0()},
  back(){const y=pages.pop().y;setTimeout(()=>window.scrollTo(0,y))},from(a){from=a},
  tab(a){tab=a;if(a==='news')read=G.news[0];if(a==='clubs'&&G.clients[0])({lg,tier}=club(client(open)||G.clients[0]))},tier(a){tier=+a||a},lg(a){lg=a},open(a){open=+a},
  ack(){told=null},fine(){summer=[]},answer(a){const [i,j]=nums(a);told=answer(i,j)},
  week(){told=null;summer=[];nextWeek();fx='week';if(tab==='news')read=G.news[0];const back=G.news.filter(n=>n.w===G.week&&n.topic==='scout');if(back.length&&!G.over)told=back.map(n=>n.t).join('')+'名单在「球探」里。';if(G.over||G.inbox.length)top0()},
  next(){summer=nextSeason();told=null;tab='mine';pages=[];source=null;fx='week';top0()},
  release(a){if(confirm(`跟${client(+a).name}解约？名气 −1，他不会再回来。`))release(+a)},
  want(a){const [k,v]=a.split(',');want[k]=k==='weeks'?+v:v},topic(a){topic=a},source(a){source=+a},
  rumour(a){const [id,k]=a.split(',');return rumour(+id,k)||'见报了'},
  seek(a){const [l,pos]=a.split(',');from=l;want.pos=pos;tab='find';top0()},
  send(a){const s=G.scouts.find(x=>x.id===+a),r=send(+a,{lg:from,...want});return r||`${s.name}出发了，第 ${s.out.back} 周回来`},hire:a=>hire(+a),fire:a=>fire(+a),
  build(a){const r=build(a);if(!r){fx='built';built=a}return r},
  scout:a=>scout(a,from),watch:a=>watch(+a),visit:a=>visit(+a),ask:a=>ask(+a),force:a=>force(+a),
  pitch(a){const [p,c]=nums(a),r=pitchTo(p,c);return r||`${G.clubs[c].name}有兴趣`},
  talk(a){const r=startTalk(+a);signRate=8;if(!r)top0();return r},
  say,pledge,rate(a){signRate=+a},leave(){leaveTalk()},
  sign(){const r=askSign(signRate);if(r.ok){tab='mine';open=r.p.id;fx='signed'}top0();return r.ok?`${r.p.name}签约了`:r.near<10?`就差一点，${r.p.name}想再考虑考虑`:`${r.p.name}拒绝了`},
  deal(a){const [p,c]=nums(a),r=openDeal(p,c);if(!r){draft={...G.deal.terms};top0()}return r},
  term(a){const [k,v]=a.split(',');draft[k]=+v},
  offer(){offer(draft)},play,accept(){accept();top0()},adopt(){draft={...G.deal.counter.terms}},
  auction(a){const r=openAuction(+a);if(!r)top0();return r},stay(a){const r=openAuction(+a,true);if(!r)top0();return r},raise(a){const [i,k]=a.split(',');raiseBid(+i,k)},take(a){takeBid(+a);top0()},walk(){const r=leaveAuction();top0();return r},
  quit(){const r=leaveDeal();top0();return r},
  close(){closeDeal();draft=null;top0()}
};
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||!ACT[b.dataset.act])return;
  const r=ACT[b.dataset.act](b.dataset.arg);if(!home&&G&&!save())toast('这个浏览器没办法存档');
  render();if(r)toast(r);
});
app.addEventListener('input',e=>{const k=e.target.dataset.term;if(!k)return;draft[k]=+e.target.value;$('#o-'+k).textContent=draft[k].toFixed(k==='wage'?2:1);feel()});
render();
