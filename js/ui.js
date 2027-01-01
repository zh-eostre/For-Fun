/* draws the game and takes the clicks. Every button carries data-act (and data-arg); ACT holds what they do */
const $=s=>document.querySelector(s),app=$('#app');
let tab='mine',open=null,told=null,draft=null,signRate=8,home=true;
const pc=x=>Math.round(x)+'%',btn=(act,arg,label,cls='',off='')=>`<button class="${cls}" data-act="${act}" data-arg="${arg}" ${off?'disabled':''}>${label}</button>`;
const meter=(v,label)=>`<span class="meter" role="img" aria-label="${label} ${v}"><i style="width:${clamp(v,0,100)}%" class="${v<35?'low':v>=70?'high':''}"></i></span>`;
const pips=()=>`<span class="pips" role="img" aria-label="精力 ${G.energy}/${ENERGY}">${Array.from({length:Math.max(ENERGY,G.energy)},(_,i)=>`<i class="${i<G.energy?'on':''}"></i>`).join('')}</span>`;
let toastT;
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toastT);toastT=setTimeout(()=>e.className='',2600)}

/* ---------- the office ---------- */
function vTop(){
  const w=windowNow(),next=WINDOWS.find(([a])=>a>G.week);
  return `<header><h1>金牌经纪人</h1><dl>
    <div><dt>第 ${G.week}/${WEEKS} 周</dt><dd class="${w?'hot':''}">${w?`${w[2]}，还剩 ${w[1]-G.week+1} 周`:next?`离${next[2]} ${next[0]-G.week} 周`:'今年的转会窗都关了'}</dd></div>
    <div><dt>公司资金</dt><dd class="${G.money<0?'bad':''}">${G.money} 万</dd></div><div><dt>名气</dt><dd>${Math.round(G.rep)}</dd></div><div><dt>本周精力</dt><dd>${pips()}</dd></div></dl></header>`;
}
function vInbox(){
  const done=told?`<section class="mail done" role="status"><p>${told}</p>${btn('ack','','知道了','ghost')}</section>`:'';
  return done+G.inbox.map((e,i)=>{const p=client(e.id);
    return `<section class="mail"><div class="who">${p?face(p.id,club(p).color):''}<p>${e.t}</p></div><div class="row">${EVENTS[e.k].o.map((o,j)=>btn('answer',i+','+j,o[0])).join('')}</div></section>`}).join('');
}
function lastLine(p){
  const l=p.last;if(G.week<=LEAGUE_FROM||!l)return G.week<=LEAGUE_FROM?'联赛还没开始':'';
  return l.inj?`受伤，还要休息 ${p.inj} 周`:l.bench?'上一场没有上场':`上一场 <b>${l.n.toFixed(1)}</b> 分${l.g?`，进 ${l.g} 球`:''}，${l.f}:${l.a} ${G.clubs[l.o].name}`;
}
function vClient(p){
  const c=club(p),on=open===p.id,low=p.wage<fairWage(p)*.85;
  return `<article class="card ${on?'open':''}"><button class="sum" data-act="open" data-arg="${p.id}" aria-expanded="${on}">${face(p.id,c.color)}
    <span class="nm"><b>${p.name}</b><small>${POS[p.pos]}，${p.age} 岁，能力 ${Math.floor(p.ovr)}</small><small>${c.name}，${ROLES[p.role]}</small></span>
    <span class="tr"><small>信任 ${p.trust}</small>${meter(p.trust,'信任')}</span></button>
    <p class="tags">${p.years<=1?'<em class="red">合同快到期</em>':''}${low?'<em class="red">薪水偏低</em>':''}${p.suitors.length?`<em class="blue">${p.suitors.length} 家球会在问</em>`:''}${p.pledge?`<em class="gold">答应过${PLEDGES[p.pledge.k].name}，第 ${p.pledge.by} 周前</em>`:''}${p.inj?'<em>受伤</em>':''}</p>
    <p class="last">${lastLine(p)}</p>${on?vDetail(p):''}</article>`;
}
function vDetail(p){
  const w=windowNow();
  const bids=p.suitors.map(id=>{const c=G.clubs[id],q=price(p,c),okay=q.bid>=q.ask;
    return `<li><div><b>${c.name}</b><small>${c.div?'乙级':'甲级'}，实力 ${c.str}，他在那里大概是${ROLES[standing(p,c)]}</small><small>${vBoss(c)}</small><small class="${okay?'good':'bad'}">${okay?`转会费谈得拢（出 ${q.bid} 万，要 ${q.ask} 万）`:`转会费还差 ${q.ask-q.bid} 万（出 ${q.bid} 万，要 ${q.ask} 万）`}</small></div>
      <div class="row">${c.known?'':btn('ask',id,'打听老板','ghost')}${okay?btn('deal',p.id+','+id,'谈转会','main'):p.forced?'':btn('force',p.id,'逼球会放人','ghost')}</div></li>`}).join('');
  const shop=w&&!p.moved?G.clubs.filter(c=>c.id!==p.club&&c.needs.includes(p.pos)&&level(p)>=c.str-9&&!p.suitors.includes(c.id)&&!((p.cool||{})[c.id]>G.week)).sort((a,b)=>b.str-a.str).slice(0,6):[];
  return `<div class="detail"><p class="quote">${p.hint}<b>${TRAITS[p.trait].name}</b></p>
    <dl class="facts"><div><dt>周薪</dt><dd>${p.wage} 万<small>行情 ${fairWage(p)} 万</small></dd></div><div><dt>合同</dt><dd>${p.years} 年${p.clause?`<small>解约金 ${p.clause} 万</small>`:''}</dd></div><div><dt>身价</dt><dd>${value(p)} 万<small>签下时 ${p.start} 万</small></dd></div><div><dt>抽成</dt><dd>${p.rate}%<small>每周 ${r2(p.wage*p.rate/100)} 万</small></dd></div><div><dt>状态</dt><dd>${p.form.toFixed(1)}<small>${p.apps} 场 ${p.goals} 球</small></dd></div></dl>
    <div class="row">${btn('deal',p.id,'跟球会谈新合同')}${btn('visit',p.id,'跟他吃顿饭','ghost')}</div>
    <h3>想要他的球会</h3>${bids?`<ul class="list">${bids}</ul>`:`<p class="dim">${p.moved?'他这个赛季已经转过会了。':w?'还没有人来问。可以主动推销。':'转会窗开了，才会有球会来问。'}</p>`}
    ${shop.length?`<h3>缺${POS[p.pos]}的球会</h3><ul class="list">${shop.map(c=>`<li><div><b>${c.name}</b><small>${c.div?'乙级':'甲级'}，实力 ${c.str}，他在那里大概是${ROLES[standing(p,c)]}，交情 ${c.rel}</small></div>${btn('pitch',p.id+','+c.id,'推销他','ghost')}</li>`).join('')}</ul>`:''}</div>`;
}
const vBoss=c=>c.known?`老板的脾气：${BOSSES[c.boss].name}。${BOSSES[c.boss].tip}`:'还不知道老板是什么脾气';
function vFind(){
  return `<div class="trips">${Object.entries(SCOUTS).map(([k,s])=>`<div><b>${s.name}</b><small>${s.note}</small>${btn('scout',k,s.cost?`去看看，${s.cost} 万`:'去看看')}</div>`).join('')}</div>
  <h2>你的名单</h2>${G.prospects.length?`<div class="cards">${G.prospects.map(p=>{const c=club(p),w=p.gone-G.week;
    return `<article class="card"><div class="sum">${face(p.id,c.color)}<span class="nm"><b>${p.name}</b><small>${POS[p.pos]}，${p.age} 岁，${c.name}</small><small>能力 ${Math.floor(p.ovr)}，潜力 ${Math.round(p.est[0])} 到 ${Math.round(p.est[1])}</small></span></div>
    <p class="quote">${p.hint}</p><p class="last ${w<=1?'bad':''}">${p.cold?'他暂时不想再谈。':w<=1?'下周就要签别人了。':`大概 ${w} 周后会签别人。`}</p>
    <div class="row">${btn('talk',p.id,'找他谈签约','main',p.cold)}${p.watched?'':btn('watch',p.id,'再去看他一场','ghost')}</div></article>`}).join('')}</div>`:'<p class="dim">名单空了，出去看看球吧。</p>'}`;
}
function vClubs(){
  return [0,1].map(d=>`<h2>${d?'乙级':'甲级'}联赛</h2><div class="wide"><table><thead><tr><th>球会</th><th>积分</th><th>实力</th><th>缺</th><th>交情</th><th>老板</th></tr></thead><tbody>${table(d).map(c=>`<tr><th scope="row"><i class="dot" style="background:${c.color}"></i>${c.name}</th><td>${c.pts}</td><td>${c.str}</td><td>${c.needs.map(x=>POS[x]).join('、')||'不缺人'}</td><td>${c.rel}</td><td>${c.known?BOSSES[c.boss].name:btn('ask',c.id,'打听','ghost')}</td></tr>`).join('')}</tbody></table></div>`).join('');
}
function vMain(){
  const T={mine:`我的球员 ${G.clients.length}/${MAX_CLIENTS}`,find:`找新人 ${G.prospects.length}`,clubs:'球会'};
  const how=G.week===1?`<section class="how"><p>每周有 3 点精力，谈合同、看球、吃饭都要用。先点开你的球员：薪水偏低，又有球会来问，第一周就有事做。</p></section>`:'';
  return `${vTop()}<div class="desk"><main>${vInbox()}${how}<nav aria-label="分页">${Object.entries(T).map(([k,n])=>`<button data-act="tab" data-arg="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</nav>
    ${tab==='mine'?G.clients.length?`<div class="cards">${G.clients.map(vClient).join('')}</div>`:'<p class="dim">你还没有球员。去「找新人」看看。</p>':tab==='find'?vFind():vClubs()}</main>
    <aside><h2>最近的消息</h2><ol class="news">${G.news.slice(0,12).map(n=>`<li class="${n.kind}"><small>第 ${n.w} 周</small>${n.t}</li>`).join('')}</ol></aside></div>
    <div class="bar"><p>每周收抽成 <b>${r2(G.clients.reduce((s,p)=>s+p.wage*p.rate/100,0))} 万</b>，付办公室 ${OFFICE} 万</p>${mustAnswer()?btn('none','','先处理信箱','main','off'):btn('week','',G.week===WEEKS?'踢完最后一周':`进入第 ${G.week+1} 周`,'main')}</div>`;
}

/* ---------- talking a player into signing ---------- */
const vLines=(L,him)=>`<ol class="chat" aria-live="polite">${L.map(([w,t])=>`<li class="${w}">${w==='him'?him:''}<p>${t}</p></li>`).join('')}</ol>`;
// on a phone the chat is off the screen while you change the terms, so the last answer is repeated by the buttons
const echo=(L,who)=>`<p class="echo">${who}：「${L.at(-1)[1]}」</p>`;
function vTalk(){
  const T=G.talk,p=prospect(T.id),f=face(p.id,club(p).color),d=T.mood-signBar(p,signRate);
  return `${vTop()}<div class="table"><section class="room"><h2>跟${p.name}谈签约</h2><p class="quote">${p.hint}</p>${vLines(T.lines,f)}</section>
    <section class="side"><h3>${T.left?`想对他说什么？还能说 ${T.left} 句`:'话说完了，开口吧'}</h3><div class="stack">${Object.entries(PITCH).map(([k,t])=>btn('say',k,t,'',!T.left||T.said.includes(k))).join('')}</div>
    <h3>许一个承诺</h3><p class="dim">他会更想签，但做不到会很伤信任。</p><div class="stack">${T.pledge?`<p>你答应了${PLEDGES[T.pledge].name}。</p>`:Object.entries(PLEDGES).map(([k,x])=>btn('pledge',k,`${x.weeks} 周内${x.name}`,'ghost')).join('')}</div>
    <h3>你的抽成</h3><div class="seg">${RATES.map(r=>`<button data-act="rate" data-arg="${r}" aria-pressed="${signRate===r}">${r}%</button>`).join('')}</div>
    <p class="feel ${d>=0?'good':d>-12?'':'bad'}">${d>=12?'他已经想签了。':d>=0?'他看起来愿意。':d>-12?'他还在犹豫。':'他没什么兴趣。'}</p>
    ${echo(T.lines,p.name)}<div class="row">${btn('sign','','请他签约','main')}${btn('leave','','先不谈了','ghost')}</div></section></div>`;
}

/* ---------- the deal ---------- */
const feeling=x=>x<0?['bad','']:x<6?['','他可以接受']:x<14?['good','他满意']:['good','他非常满意'];
function vDeal(){
  const D=G.deal,p=client(D.id),c=G.clubs[D.club],f=face(c.id+50,c.color,true),t=draft;
  const seg=(k,names)=>`<div class="seg" role="group" aria-label="${ITEM[k]}">${names.map(([v,n])=>`<button data-act="term" data-arg="${k},${v}" aria-pressed="${t[k]===v}">${n}</button>`).join('')}</div>`;
  const head=`<section class="room"><h2>${c.name}的老板</h2><p class="dim">${vBoss(c)}</p>${vLines(D.lines,f)}${D.end?'':`<p class="pat">老板的耐心 <span class="pips" role="img" aria-label="${D.patience}/4">${[0,1,2,3].map(i=>`<i class="${i<D.patience?'on':''}"></i>`).join('')}</span></p>
    <div class="plays">${Object.entries(MOVES).map(([k,m])=>btn('play',k,`<b>${m.name}</b><small>${m.note(D)}</small>`,'ghost',D.used[k])).join('')}</div>`}</section>`;
  if(D.end)return `${vTop()}<div class="table">${head}<section class="paper">${vEnd(D,p,c)}</section></div>`;
  return `${vTop()}<div class="table">${head}<section class="paper"><h2>球员合同</h2><p class="who">${face(p.id,c.color)}<span><b>${p.name}</b><small>${POS[p.pos]}，能力 ${Math.floor(p.ovr)}，现在周薪 ${p.wage} 万</small><small>在这里大概是${ROLES[standing(p,c)]}</small></span></p>
    <label class="term"><span>周薪 <output id="o-wage">${t.wage.toFixed(2)}</output> 万</span><input type="range" data-term="wage" min="${r2(D.fair*.6)}" max="${r2(Math.max(D.fair*2,p.wage*1.3))}" step="0.01" value="${t.wage}"><small>行情大约 ${D.fair} 万</small></label>
    <label class="term"><span>你的代理费 <output id="o-fee">${t.fee.toFixed(1)}</output> 万</span><input type="range" data-term="fee" min="0" max="${r1(fairFee(D.fair)*3)}" step="0.1" value="${t.fee}"><small>行情大约 ${fairFee(D.fair)} 万，一次过付给公司</small></label>
    <div class="term"><span>球队地位</span>${seg('role',ROLES.map((n,i)=>[i,n]))}</div><div class="term"><span>合同年数</span>${seg('years',[1,2,3,4,5].map(n=>[n,n+' 年']))}</div><div class="term"><span>解约金</span>${seg('clause',[[0,'没有'],[1,'高'],[2,'低']])}</div>
    <p class="feel" id="feel" aria-live="polite"></p>${echo(D.lines,'老板')}<div class="row">${btn('offer','','开这个条件','main')}${btn('quit','','不谈了','ghost')}</div></section></div>`;
}
function vEnd(D,p,c){
  if(D.end==='broken')return `<h2>没谈成</h2><p>${p.name}有点失望，${c.name}五周内不会再谈。</p><p class="dim">${vBoss(c)}</p>${btn('close','','回办公室','main')}`;
  const r=D.result,t=D.last;
  return `<h2>球员合同</h2><dl class="facts"><div><dt>周薪</dt><dd>${t.wage} 万<small>原来 ${r.was} 万</small></dd></div><div><dt>球队地位</dt><dd>${ROLES[t.role]}</dd></div><div><dt>合同</dt><dd>${t.years} 年</dd></div><div><dt>代理费</dt><dd>${t.fee} 万</dd></div></dl>
    <p>${p.name}${feeling(r.like)[1].slice(1)}。</p><p class="dim">${r.gap<-12?'老板签得很干脆，你本来可以多要一些。':r.gap<-4?'谈得不错，可能还有一点空间。':'几乎谈到了老板的底线，漂亮。'}</p><div class="stamp" aria-hidden="true">已签约</div>${btn('close','','回办公室','main')}`;
}
function feel(){
  const e=$('#feel');if(!e)return;const [k,t]=feeling(liking(G.deal,draft));e.className='feel '+k;e.textContent=k==='bad'?`他不肯签：「${grumble(G.deal,draft)}。」`:t+'。';$('[data-act=offer]').disabled=k==='bad';
}

/* ---------- start and end ---------- */
function vHome(){
  const s=load();
  return `<div class="cover"><div class="faces" aria-hidden="true">${[3,11,20,8,15].map((n,i)=>face(n,COLORS[i*2])).join('')}</div><h1>金牌经纪人</h1><p>你有一间小办公室、20 万，和一个还没出名的球员。一个赛季，看你能走多远。</p>
    <div class="row">${s&&!s.over?btn('resume','',`继续，第 ${s.week} 周`,'main')+btn('new','','重新开始','ghost'):btn('new','','开始','main')}</div></div>`;
}
function vOver(){
  const v=verdict(),b=G.over==='broke';
  return `<div class="cover end"><p>${b?`第 ${G.week} 周，公司没钱了`:'赛季结束'}</p><h1>${b?'公司关门了':v.title}</h1><p>${b?'欠债太多，办公室租约被收回了。':`总分 ${v.score}`}</p>
    <dl class="facts"><div><dt>公司资金</dt><dd>${G.money} 万</dd></div><div><dt>代理费收入</dt><dd>${G.income.deal} 万</dd></div><div><dt>抽成收入</dt><dd>${G.income.cut} 万</dd></div><div><dt>名气</dt><dd>${Math.round(G.rep)}</dd></div><div><dt>球员身价涨了</dt><dd>${v.grown} 万</dd></div></dl>
    ${G.clients.length?`<ul class="list">${G.clients.map(p=>`<li><div class="who">${face(p.id,club(p).color)}<span><b>${p.name}</b><small>${club(p).name}，${p.apps} 场 ${p.goals} 球，信任 ${p.trust}</small><small>身价 ${p.start} 万 → ${value(p)} 万</small></span></div></li>`).join('')}</ul>`:''}
    <div class="row">${btn('new','','再玩一个赛季','main')}</div></div>`;
}
function render(){
  const a=document.activeElement,key=a&&a.dataset&&a.dataset.act?`[data-act="${a.dataset.act}"][data-arg="${a.dataset.arg}"]`:'';
  app.innerHTML=home?vHome():G.over?vOver():G.talk?vTalk():G.deal?vDeal():vMain();
  feel();const c=$('.chat');if(c)c.scrollTop=c.scrollHeight;
  if(key){const e=$(key);if(e)e.focus({preventScroll:true})}
}
const nums=a=>a.split(',').map(Number),top0=()=>window.scrollTo(0,0);
// each returns a message when it could not be done
const ACT={
  resume(){G=load();home=false;if(G.deal)draft={...G.deal.terms}},
  new(){newGame();home=false;tab='mine';open=G.clients[0].id;told=null;top0()},
  tab(a){tab=a},open(a){open=open===+a?null:+a},
  ack(){told=null},answer(a){const [i,j]=nums(a);told=answer(i,j)},
  week(){told=null;nextWeek();if(G.over||G.inbox.length)top0()},
  scout,watch:a=>watch(+a),visit:a=>visit(+a),ask:a=>ask(+a),force:a=>force(+a),
  pitch(a){const [p,c]=nums(a),r=pitchTo(p,c);return r||`${G.clubs[c].name}有兴趣`},
  talk(a){const r=startTalk(+a);signRate=8;if(!r)top0();return r},
  say,pledge,rate(a){signRate=+a},leave(){leaveTalk()},
  sign(){const r=askSign(signRate);if(r.ok){tab='mine';open=r.p.id}top0();return r.ok?`${r.p.name}签约了`:r.near<10?`就差一点，${r.p.name}想再考虑考虑`:`${r.p.name}拒绝了`},
  deal(a){const [p,c]=nums(a),r=openDeal(p,c);if(!r){draft={...G.deal.terms};top0()}return r},
  term(a){const [k,v]=a.split(',');draft[k]=+v},
  offer(){offer(draft)},play,
  quit(){if(G.deal.last)breakOff('那改天吧。');else closeDeal()},
  close(){closeDeal();draft=null;top0()}
};
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled||!ACT[b.dataset.act])return;
  const r=ACT[b.dataset.act](b.dataset.arg);if(!home&&G&&!save())toast('这个浏览器没办法存档');
  render();if(r)toast(r);
});
app.addEventListener('input',e=>{const k=e.target.dataset.term;if(!k)return;draft[k]=+e.target.value;$('#o-'+k).textContent=draft[k].toFixed(k==='wage'?2:1);feel()});
render();
