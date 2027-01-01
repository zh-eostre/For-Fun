/* the agency itself: its rooms, its scouts, and what the papers write about everyone else. Rules only, like game.js */
const lv=k=>G.fac[k]||0,scale=()=>LEAGUES[G.home].goal,MAX_LV=3;
// stats: what a room gives at a level
const ROOMS={
  scout:{name:'球探部',cost:4,stats:[['球探名额',n=>1+n]]},
  gym:{name:'训练室',cost:6,stats:[['24 岁以下成长速度',n=>`+${n*15}%`]]},
  med:{name:'康复室',cost:4,stats:[['伤停时间',n=>n?'50%':'100%'],['低潮每周回升',n=>`+${r1(n*.1)}`]]},
  press:{name:'公关室',cost:5,stats:[['每周名气',n=>`+${r1(n*.3)}`]]},
  law:{name:'法务室',cost:5,stats:[['老板耐心',n=>4+n],['老板让步',n=>`+${n*3}`]]},
  home:{name:'球员之家',cost:10,stats:[['球员名额',n=>6+n],['信任每周 +1，直到',n=>n?50+n*10:'—']]}
};
const maxClients=()=>6+lv('home'),maxScouts=()=>1+lv('scout');
// prices follow what an agency in that country earns
const roomCost=k=>Math.round(ROOMS[k].cost*[1,1.3,1.6][lv(k)]*scale()),upkeep=()=>r2(Object.values(G.fac).reduce((a,b)=>a+b,0)*.04*scale());
const scoutPay=()=>r2(G.scouts.reduce((s,x)=>s+x.wage,0)),costs=()=>r2(office()+upkeep()+scoutPay());
function build(k){
  if(lv(k)>=MAX_LV)return '已经是最高级了';const n=roomCost(k);if(G.money<n)return '钱不够';
  G.money=r1(G.money-n);G.spent=r1(G.spent+n);G.fac[k]=lv(k)+1;
  news(`${ROOMS[k].name}${G.fac[k]>1?`升到 ${G.fac[k]} 级`:'建好'}了：${ROOMS[k].stats.map(([t,v])=>`${t} ${v(G.fac[k])}`).join('，')}。`,'good','biz');return '';
}

/* ---------- scouts ---------- */
// eye: 1 to 3. the better it is, the more players he passes over for each one he brings back, and the closer he reads them
const TRIPS={2:1,4:3};
const makeScout=(g,eye,lg)=>({id:g.pid++,name:genName(lg,namesIn(g)),lg,eye,wage:r2([0,.05,.12,.22][eye]*LEAGUES[g.home].goal),out:null,found:0});
const fillPool=g=>{g.pool=[1,ri(1,2),ri(2,3)].map(e=>makeScout(g,e,rng()<.4?g.home:pick(Object.keys(LEAGUES))))};
const hireFee=s=>Math.round([0,1,2,4][s.eye]*scale());
function hire(id){
  const s=G.pool.find(x=>x.id===id);if(G.scouts.length>=maxScouts())return '球探部坐满了，先升级或辞退一位';if(G.money<hireFee(s))return '钱不够';
  G.money=r1(G.money-hireFee(s));G.pool=G.pool.filter(x=>x!==s);G.scouts.push(s);return '';
}
function fire(id){const s=G.scouts.find(x=>x.id===id);if(s.out)return '他还在外面';G.scouts=G.scouts.filter(x=>x!==s);return ''}
const tripCost=(lg,k)=>Math.round(((lg===G.home?0:1)+Math.max(0,SCOUTS[k].cost-1))*scale()),haul=(s,lg,weeks)=>TRIPS[weeks]+(s.lg===lg?1:0);
function send(id,{lg,pos,k,weeks}){
  const s=G.scouts.find(x=>x.id===id);if(s.out)return '他还在外面';if(!isOpen(lg))return locked(lg);
  if(G.week+weeks>WEEKS)return '赛季快结束了，他来不及回来';if(G.money<tripCost(lg,k))return '钱不够';
  G.money=r1(G.money-tripCost(lg,k));s.out={lg,pos,k,from:G.week,back:G.week+weeks};return '';
}
function scoutsBack(){
  for(const s of G.scouts)if(s.out&&s.out.back<=G.week){
    const {lg,pos,k,from,back}=s.out,n=haul(s,lg,back-from),got=find(k,n,lg,{pos,eye:s.eye});
    for(const p of got)p.by=s.name;s.out=null;s.found+=n;
    news(`球探${s.name}从${LEAGUES[lg].name}回来了，带回 ${n} 个名字：${got.map(p=>p.name).join('、')}。`,'good','scout');
  }
}

/* ---------- the rest of the football world ---------- */
// most of it changes something: a new coach picks differently, a club that loses a man needs one, a club that buys one doesn't
function world(res){
  const near=G.clubs.filter(c=>isOpen(c.lg)||G.clients.some(p=>p.club===c.id));
  if(res){
    const top=near.map(c=>({c,r:res[c.id]})).filter(x=>x.r&&x.r[0]>x.r[1]).map(({c,r})=>({c,r,o:G.clubs[r[2]],gap:G.clubs[r[2]].str-c.str})).sort((a,b)=>b.gap+b.r[0]*2-a.gap-a.r[0]*2)[0];
    if(top&&(top.gap>=7||top.r[0]-top.r[1]>=4))news(top.gap>=7?`爆冷！${top.c.name} ${top.r[0]}:${top.r[1]} 掀翻${top.o.name}。`:`${top.c.name} ${top.r[0]}:${top.r[1]} 大胜${top.o.name}。`,'','world');
    if(G.week%5===0){const [a,b]=table(G.home);news(`${divOf(a)}：${a.name}以 ${a.pts} 分领先，${b.name}落后 ${a.pts-b.pts} 分。`,'','world')}
  }
  if(G.week>=9&&rng()<.3){
    const c=pick(near.filter(c=>table(c.lg,c.tier).indexOf(c)>=8)),ours=c&&G.clients.find(p=>p.club===c.id);
    if(c){const was=c.cname;c.cname=genName(c.lg,new Set());c.coach=pick(Object.keys(COACHES).filter(k=>k!==c.coach));c.style=pick(Object.keys(STYLES));
      news(`${c.name}解雇了${was}。新教练${c.cname}：${COACHES[c.coach].name}，主打${STYLES[c.style].name}。`,'',ours?'mine':'world')}
  }
  if(windowNow('mys')){
    // only while there is still a week of the window left to act on it, and more often where one of ours could step in
    const us=rng()<.6&&pick(G.clients.filter(p=>!p.moved)),pos=us?us.pos:pick(Object.keys(POS)),hurt=pick(near.filter(c=>!c.needs.includes(pos)&&(!us||c.id!==us.club&&isOpen(c.lg)&&standing(us,c)>=1)));
    if(hurt&&WINDOWS.some(([a,b])=>G.week>=a&&G.week<b)&&rng()<.7){hurt.needs.push(pos);hurt.hot={pos,by:G.week+2};news(`${hurt.name}的主力${POS[pos]}重伤，老板急着补人。`,'','world')}
    const buyer=pick(near.filter(c=>c.needs.length>1&&!G.clients.some(p=>p.suitors.includes(c.id))));
    if(buyer&&rng()<.6){const k=pick(buyer.needs);buyer.needs=buyer.needs.filter(x=>x!==k);buyer.line[k]++;news(`${buyer.name}签下${POS[k]}${genName(pick(Object.keys(LEAGUES)),new Set())}，不再找${POS[k]}了。`,'','world')}
  }
}

/* ---------- talking to the press ---------- */
// a word in the paper, once a week. praise brings clubs asking, with more to spend, for four weeks; saying he wants to leave does too, and makes him cheaper, but his club won't forget it
const RUMOURS={praise:'夸他',leave:'说他想走'},BUZZ_WEEKS=4;
function rumourBar(p,k){
  if(G.leaked===G.week)return '本周已放过消息';if(p.moved)return '本季已转会';
  if(k==='leave')return !windowNow()?'转会窗关着':p.forced?'已经说过了':'';
  return ![1,2,3,4].some(i=>WINDOWS.some(([a,b])=>G.week+i>=a&&G.week+i<=b+LATE))?'离转会窗超过 4 周':p.form<6.3?'状态不到 6.3，没人信':'';
}
function rumour(id,k){
  const p=client(id),bar=rumourBar(p,k);if(bar)return bar;if(!spend(1))return TIRED;
  G.leaked=G.week;p.buzz=G.week+BUZZ_WEEKS;
  if(k==='leave')force(id);else news(`本报独家：${p.name}状态正好，好几家球会都在留意他。`,'good');
  return '';
}
