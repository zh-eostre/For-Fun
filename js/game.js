/* 夜市摊主: numbers and rules. No page code here, so the tests can play it (ui.js draws it). */
const KEY='night-market-v1',NIGHTS=7,NIGHT_SEC=120,SEATS=4;
// cook: seconds on the stove; keep: seconds it stays good in the pan before it burns; plain: never takes chili
const DISHES={
  cha:{name:'珍珠奶茶',cost:3,price:10,cook:3,keep:9,plain:true,unlock:0},
  chuan:{name:'烤肉串',cost:4,price:13,cook:5,keep:7,unlock:0},
  fen:{name:'炒粉',cost:5,price:17,cook:7,keep:7,unlock:0},
  tofu:{name:'臭豆腐',cost:5,price:20,cook:6,keep:6,unlock:90},
  oyster:{name:'蚵仔煎',cost:8,price:28,cook:8,keep:6,unlock:170},
  wan:{name:'章鱼小丸子',cost:9,price:34,cook:9,keep:5,unlock:260}
};
// likes: dishes they order three times as often; wait: seconds of patience; hot: share who want chili
const GUESTS={
  student:{name:'学生',likes:['cha','chuan'],wait:27,hot:.6,tip:.2,word:1,purse:1},
  office:{name:'上班族',likes:['fen','oyster'],wait:18,hot:.45,tip:.5,word:1,purse:1.2},
  elder:{name:'街坊大爷',likes:['tofu','fen'],wait:32,hot:.15,tip:.25,word:1,purse:1},
  tourist:{name:'游客',likes:['wan','oyster','tofu'],wait:23,hot:.35,tip:.7,word:1,purse:1.25},
  blogger:{name:'美食博主',likes:['wan','tofu'],wait:19,hot:.5,tip:.4,word:4,purse:1.1}  // word: how much their opinion counts; purse: the price level (1 = normal) they go along with
};
const WEEK=[
  {day:'周一',title:'平常的一晚',note:'什么客人都有一点，先练练手。',mix:{student:4,office:3,elder:3}},
  {day:'周二',title:'学生夜',note:'附近学校刚考完试，学生特别多。',mix:{student:8,office:2,elder:2,tourist:1}},
  {day:'周三',title:'加班夜',note:'写字楼灯火通明，上班族赶时间，但小费大方。',mix:{student:2,office:8,elder:2,blogger:1}},
  {day:'周四',title:'老街坊聚会',note:'大爷们来下棋，不着急，也不太吃辣。',mix:{student:2,office:2,elder:8,tourist:1}},
  {day:'周五',title:'周末前夜',note:'人开始多了，听说有美食博主要来。',mix:{student:4,office:4,elder:1,tourist:3,blogger:2}},
  {day:'周六',title:'旅行团来了',note:'游客成群，舍得花钱，想吃点特别的。',mix:{student:2,office:2,elder:1,tourist:8,blogger:1}},
  {day:'周日',title:'庙会',note:'整条街挤满了人，最后一晚，拼了！',mix:{student:4,office:3,elder:3,tourist:5,blogger:2},busy:1.2}
];
// where a stall can stand. mix: guests on top of the night's own; crowd / weekend: how busy; at: where on the map (%)
const PLACES={
  street:{name:'老街口',note:'街坊的老位子，不收租金，什么客人都有。',rent:0,permit:0,crowd:1,weekend:1,mix:{},at:[18,70]},
  school:{name:'学校后门',note:'学生多，看重价钱，卖贵了就走。周末放假，人少一些。',rent:40,permit:200,crowd:1.25,weekend:.8,mix:{student:14},at:[25,24]},
  temple:{name:'老庙广场',note:'大爷大妈不着急，但也不爱花钱。周末有庙会，很热闹。',rent:50,permit:300,crowd:1.05,weekend:1.4,mix:{elder:12,tourist:2},at:[48,48]},
  office:{name:'办公楼下',note:'上班族赶时间，贵一点也买，小费大方。周末几乎没人。',rent:90,permit:600,crowd:1.2,weekend:.55,mix:{office:16},at:[62,17]},
  river:{name:'河边夜景',note:'游客和美食博主，舍得花钱。租金最贵，周末挤满人。',rent:140,permit:1200,crowd:1.15,weekend:1.45,mix:{tourist:13,blogger:3},at:[80,66]}
};
const PRICES=[{name:'薄利',f:.85},{name:'平价',f:1},{name:'略贵',f:1.15},{name:'高价',f:1.3}];
// shared by all stalls: keeps leftovers, and what's bought ahead on a cheap day
const FRIDGE={room:[0,15,30,60],cost:[150,400,900]};
const UPGRADES={
  stove:{name:'加一个炉头',note:l=>`同时煮 ${l+2} 份 → ${l+3} 份`,cost:[90,190]},
  sign:{name:'霓虹招牌',note:()=>'客人多来约 12%',cost:[60,130]},
  stool:{name:'塑料凳',note:()=>'客人多等约 15%',cost:[50,110]},
  warmer:{name:'保温盖',note:()=>'熟了以后多放 4 秒才焦',cost:[60]},
  board:{name:'加长菜单板',note:()=>'一晚能卖 3 种 → 4 种',cost:[80]}
};
// a dish can be raised to level 5: each level sells for more and cooks faster, but takes dearer ingredients
const LEVEL={max:5,price:.15,cook:.08,food:.25,cost:[15,40,80,150]};
// bought for one night at a time; the price goes up a little every night
const BOOSTS={
  helper:{name:'请人看火',note:'熟了也不会焦',cost:25},
  snack:{name:'送小菜',note:'客人多等 25%',cost:35},
  music:{name:'暖场音乐',note:'连续上对 3 单就进热潮',cost:30},
  fine:{name:'上等食材',note:'每份多卖 20%',cost:60}
};
// right orders in a row fill the charge; full, the stall is on a roll: faster cooking and double tips for a while
const RUSH={need:6,sec:12,speed:1.5,tips:2};
// one goal a night, shown by day. need: how much, by night and expected guests; now: how far along; clean: none allowed,
// so it's only settled at closing (with enough guests served that hiding doesn't count)
const CLEAN_MIN=8;
const GOALS={
  rush:{text:n=>`进入 ${n} 次热潮`,need:n=>1+Math.floor(n/3),now:()=>N.rushes},
  combo:{text:n=>`连击到 ${n}`,need:n=>6+n,now:()=>N.best},
  sell:{text:(n,d)=>`卖出 ${n} 份${DISHES[d].name}`,need:(n,e)=>Math.round(e*.2),now:d=>N.sold[d]||0},
  tips:{text:n=>`赚到 ¥${n} 小费`,need:(n,e)=>Math.round(e*(2+n*.4)/5)*5,now:()=>N.tips},
  noburn:{text:()=>'一份都不煮焦',clean:true,now:()=>N.burnt},
  nolost:{text:()=>'不气走一位客人',clean:true,now:()=>N.lost},
  exact:{text:()=>'辣度全部弄对',clean:true,now:()=>N.wrong}
};
const rushNeed=()=>S().boost.music?3:RUSH.need;
const RANKS=[[5000,'夜市传奇'],[3000,'人气名摊'],[1600,'街坊最爱'],[600,'小有名气'],[-1e9,'新手摊主']];

const STALLS=[{name:'一号摊',cost:0},{name:'二号摊',cost:1200}];
// name and face; hand (1-5) is how quick they are, care (1-5) how seldom they get the spice wrong
const PEOPLE=[['阿明','student'],['小玉','blogger'],['陈伯','elder'],['阿杰','office'],['阿珠','blogger'],['小凯','student'],['福叔','elder'],['大伟','tourist'],['阿泰','office'],['小满','tourist']];
const CREW={stall:2,all:4,top:5};

let cur=0;  // the stall the rules below are working on
const S=()=>G.stalls[cur]||G.stalls[0];
let rng=Math.random,G=null,N=null,patience=1;  // G: the week (saved); N: the night being played (not saved); patience: from the settings
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const newStall=(place='street')=>({place,tag:1,rep:30,boost:{},up:Object.fromEntries(Object.keys(UPGRADES).map(k=>[k,0])),plan:{cha:4,chuan:6,fen:4}});
// at: the stall you run yourself tonight, -1 for none
// permits: places we may stand; fame: what a place we've left thought of us; market / soon: today's and tomorrow's
// ingredient prices (1 = normal); cold: portions in the fridge
const TOWN=()=>({permits:['street'],fame:{},market:{},soon:{},fridge:0,cold:{}});
const newGame=best=>({...TOWN(),week:1,best:best||null,lv:{},stalls:[newStall()],at:0,staff:[],jobs:[],goal:{k:'rush',n:1,pay:40},v:1,phase:'prep',night:1,money:80,total:0,own:Object.keys(DISHES).filter(d=>!DISHES[d].unlock),last:null});
function save(){try{localStorage.setItem(KEY,JSON.stringify(G));return true}catch(e){return false}}
function load(){try{
  const g=JSON.parse(localStorage.getItem(KEY));if(!(g&&g.v===1&&g.night>=1&&g.night<=NIGHTS))return null;
  if(!g.goal)g.goal={k:'nolost',n:0,pay:40};
  // from before the stall could go on after a week
  if(!g.week)Object.assign(g,{week:1,lv:{},boost:{},best:g.phase==='end'?{total:g.total,week:1}:null});
  // from before there were staff and a second stall
  if(!g.stalls){
    g.stalls=[{rep:g.rep,boost:g.boost,up:g.up,plan:g.plan}];for(const k of ['rep','boost','up','plan'])delete g[k];
    Object.assign(g,{at:0,staff:[],jobs:[]});newJobs(g);
    if(g.last)g.last={night:g.last.night,record:g.last.record,profit:g.last.profit,reports:[{...g.last,i:0,wages:0}]};
  }
  // from before the map, prices and the market: a second stall gets the place by the school
  if(!g.permits){Object.assign(g,TOWN());g.stalls.forEach((s,i)=>Object.assign(s,{place:['street','school'][i],tag:1}));if(g.stalls[1])g.permits.push('school')}
  return g;
}catch(e){return null}}

/* ---------- before opening ---------- */
// the night as it is where this stall stands
function tonight(){
  const w=WEEK[G.night-1],p=PLACES[S().place],mix={...w.mix};for(const t in p.mix)mix[t]=(mix[t]||0)+p.mix[t];
  return {...w,mix,busy:(w.busy||1)*p.crowd*(G.night>5?p.weekend:1)};
}
const rentOf=p=>Math.round(PLACES[p].rent*Math.min(2,1+.2*(G.week-1))/5)*5;
const menuMax=()=>3+S().up.board,pansMax=()=>2+S().up.stove;
const menu=()=>Object.keys(DISHES).filter(d=>S().plan[d]>0);
const dayNo=()=>(G.week-1)*NIGHTS+G.night;
const levelOf=d=>G.lv[d]||1;
const priceAt=(d,l)=>Math.round(DISHES[d].price*(1+LEVEL.price*(l-1))),cookAt=(d,l)=>DISHES[d].cook*(1-LEVEL.cook*(l-1));
const priceOf=d=>Math.round(priceAt(d,levelOf(d))*(S().boost.fine?1.2:1)*priceF()),cookOf=d=>cookAt(d,levelOf(d));
const priceF=()=>PRICES[S().tag].f;
// share of these guests who stay once they've seen the prices
const stays=t=>1-clamp((priceF()-GUESTS[t].purse)*2.2,0,.85);
const costAt=(d,l,m=G.market)=>Math.max(1,Math.round(DISHES[d].cost*(1+LEVEL.food*(l-1))*(m[d]||1))),costOf=d=>costAt(d,levelOf(d));
const levelCost=d=>{const m=LEVEL.cost[levelOf(d)-1];return m&&Math.round(DISHES[d].price*m/10)*10};  // undefined: at the top
const boostCost=k=>Math.round(BOOSTS[k].cost*(1+.06*(dayNo()-1))/5)*5;
const extraCost=()=>Object.keys(BOOSTS).reduce((s,k)=>s+(S().boost[k]?boostCost(k):0),0);
// f for every stall in turn
const per=f=>G.stalls.map((_,i)=>{const c=cur;cur=i;try{return f(i)}finally{cur=c}});
const crewAt=i=>G.staff.filter(p=>p.at===i),manned=i=>i===G.at||crewAt(i).length>0;
const opening=()=>per(i=>manned(i)&&menu().length>0);
const nightCost=()=>per(i=>manned(i)?planCost()+extraCost():0).reduce((a,b)=>a+b,0);
// every week draws a bigger, less patient crowd, up to a point
const weekCrowd=()=>Math.min(.6,.15*(G.week-1)),weekWait=()=>Math.max(.65,1-.07*(G.week-1));
// portions this stall takes from the fridge; the stalls before it take theirs first
const useCold=d=>Math.min(S().plan[d]||0,Math.max(0,(G.cold[d]||0)-G.stalls.slice(0,cur).reduce((s,x,j)=>s+(manned(j)?x.plan[d]||0:0),0)));
const planCost=()=>menu().reduce((s,d)=>s+(S().plan[d]-useCold(d))*costOf(d),0);
const coldRoom=()=>FRIDGE.room[G.fridge]-Object.values(G.cold).reduce((a,b)=>a+b,0);
const gap=()=>6.6/((1+.11*(G.night-1)+.12*S().up.sign+weekCrowd()+(S().rep-50)/160+Math.max(0,1-priceF()))*tonight().busy);  // seconds between guests
const expected=()=>{const m=Object.entries(tonight().mix),n=m.reduce((s,[,k])=>s+k,0);return Math.round(NIGHT_SEC/gap()*m.reduce((s,[t,k])=>s+k/n*stays(t),0))};
function setPlan(d,n){
  if(!G.own.includes(d))return '还没学会这道菜';
  n=clamp(n,0,40);const had=S().plan[d]||0;
  if(n>0&&!had&&menu().length>=menuMax())return `菜单只写得下 ${menuMax()} 种，先撤掉一种`;
  S().plan[d]=n;if(n>had&&manned(cur)&&nightCost()>G.money){S().plan[d]=had;return '钱不够备这么多料'}
  return '';
}
function newGoal(){
  const own=G.own,k=weighted(Object.fromEntries(Object.keys(GOALS).filter(k=>k!==G.goal.k).map(k=>[k,1]))),x=GOALS[k];
  G.goal={k,n:x.clean?0:x.need(G.night,expected()),pay:25+15*G.night+40*(G.week-1)};
  if(k==='sell')G.goal.d=own[Math.floor(rng()*own.length)];
}
const goalText=(g=G.goal)=>GOALS[g.k].text(g.n,g.d);
// done: reached, or for a clean goal still clean; lost: a clean goal already broken
function goalState(){
  const g=G.goal,x=GOALS[g.k],now=x.now(g.d);
  return x.clean?{now,done:now===0&&N.served>=CLEAN_MIN,lost:now>0}:{now:Math.min(now,g.n),done:now>=g.n,lost:false};
}
// money spent on a recipe or an upgrade can leave the shopping list too expensive: trim it from the biggest pile
function trimPlan(){
  if(nightCost()>G.money)per(()=>{S().boost={}});
  while(nightCost()>G.money){const x=per(i=>manned(i)?menu().map(d=>({s:S(),d,c:S().plan[d]*costOf(d)})):[]).flat().sort((a,b)=>b.c-a.c)[0];x.s.plan[x.d]--}
}
const likes=d=>Object.entries(tonight().mix).reduce((s,[t,w])=>s+w*stays(t)*(GUESTS[t].likes.includes(d)?3:1),0);
// a sensible shopping list for tonight's crowd, no more than the staff can get through on their own
function autoPlan(){
  const mine=cur===G.at,goal=mine?G.goal.d:null,room=mine?Infinity:crewAt(cur).reduce((s,p)=>s+NIGHT_SEC/(3.4*paceOf(p)),0);
  const pick=[...G.own].sort((a,b)=>(b===goal)-(a===goal)||likes(b)*priceOf(b)-likes(a)*priceOf(a)).slice(0,menuMax()),sum=pick.reduce((s,d)=>s+likes(d),0);
  S().plan={};for(const d of pick){let n=Math.min(40,Math.ceil(Math.min(expected()*1.1,room)*likes(d)/sum));while(n>0&&setPlan(d,n))n--}
}

/* ---------- staff ---------- */
const paceOf=p=>2.5-.28*p.hand,slipOf=p=>.2-.038*p.care;  // seconds for one move; chance of getting the spice wrong
const wageOf=p=>20+18*(p.hand+p.care),feeOf=p=>wageOf(p)*2,growAt=p=>2+p.hand+p.care;  // growAt: nights of work to the next point
function newJobs(g){
  const free=PEOPLE.filter(([n])=>!g.staff.some(p=>p.name===n)).map(x=>[rng(),x]).sort((a,b)=>a[0]-b[0]).slice(0,2),stat=()=>1+Math.floor(rng()*3);
  g.jobs=free.map(([,[name,face]])=>({name,face,hand:stat(),care:stat(),xp:0,at:-1,job:'cook'}));
}
function hire(name){
  const p=G.jobs.find(p=>p.name===name);if(!p)return '这个人已经走了';
  if(G.staff.length>=CREW.all)return `最多请 ${CREW.all} 个人`;
  if(G.money<feeOf(p))return '钱不够';
  G.money-=feeOf(p);G.jobs=G.jobs.filter(x=>x!==p);G.staff.push(p);trimPlan();
  if(crewAt(cur).length<CREW.stall)assign(name,cur);
  return '';
}
function fire(name){G.staff=G.staff.filter(p=>p.name!==name)}
function assign(name,i){
  const p=G.staff.find(p=>p.name===name);if(p.at===i)return '';
  if(i>=0&&crewAt(i).length>=CREW.stall)return `一个摊最多站 ${CREW.stall} 个员工`;
  p.at=i;if(i!==G.at)handOver(i);
  trimPlan();return '';
}
// a stall left to the staff: they do their own shopping for tonight
function handOver(at){per(i=>{if(i===at&&crewAt(i).length)autoPlan()})}
// a place keeps its own opinion of us: leaving and coming back finds it as it was
// word gets around: somewhere new starts from part of the best name we have anywhere
const fameAt=p=>G.fame[p]??Math.max(30,Math.round(.6*Math.max(...G.stalls.map(s=>s.rep),...Object.values(G.fame))));
function moveTo(p){
  if(!G.permits.includes(p))return '还没有这里的摊位证';
  if(G.stalls.some(s=>s.place===p))return '这里已经有你的摊了';
  const rep=fameAt(p);G.fame[S().place]=S().rep;S().place=p;S().rep=rep;
  if(cur!==G.at)handOver(cur);
  return '';
}
function getPermit(p){const c=PLACES[p].permit;if(G.permits.includes(p)||G.money<c)return false;G.money-=c;G.permits.push(p);trimPlan();return true}
function setTag(k){S().tag=k;if(cur!==G.at)handOver(cur);trimPlan()}
function buyFridge(){const c=FRIDGE.cost[G.fridge];if(c==null||G.money<c)return false;G.money-=c;G.fridge++;trimPlan();return true}
// bought today for later nights: an ingredient cost, so it comes off the week's takings too
function stockUp(d,n){
  n=Math.min(n,coldRoom());if(n<=0)return '冰箱满了';
  const c=n*costOf(d);if(G.money<c)return '钱不够';
  G.money-=c;G.total-=c;G.cold[d]=(G.cold[d]||0)+n;trimPlan();return '';
}
const rollMarket=()=>Object.fromEntries(Object.keys(DISHES).map(d=>[d,Math.round((.6+rng()*.9)*100)/100]));
function attend(i){const was=G.at;G.at=i;if(was!==i)handOver(was);trimPlan()}
function buyStall(){
  const x=STALLS[G.stalls.length];if(!x||G.money<x.cost)return false;
  const free=p=>!G.stalls.some(s=>s.place===p),p=G.permits.find(free)||Object.keys(PLACES).find(free);  // no free place yet: a permit comes with it
  if(!G.permits.includes(p))G.permits.push(p);
  G.money-=x.cost;G.stalls.push({...newStall(p),rep:fameAt(p)});trimPlan();return true;
}
function learn(d){const c=DISHES[d].unlock;if(G.own.includes(d)||G.money<c)return false;G.money-=c;G.own.push(d);trimPlan();return true}
const upCost=k=>UPGRADES[k].cost[S().up[k]];  // undefined: nothing left to buy
function upgrade(k){const c=upCost(k);if(c==null||G.money<c)return false;G.money-=c;S().up[k]++;trimPlan();return true}

function levelUp(d){const c=levelCost(d);if(!G.own.includes(d)||c==null||G.money<c)return false;G.money-=c;G.lv[d]=levelOf(d)+1;trimPlan();return true}
function toggleBoost(k){
  if(S().boost[k]){delete S().boost[k];return ''}
  if(manned(cur)&&nightCost()+boostCost(k)>G.money)return '钱不够，可以先少备点料';
  S().boost[k]=1;return '';
}

/* ---------- the night ---------- */
function openNight(){
  if(G.phase!=='prep'||nightCost()>G.money||!opening().some(Boolean))return false;
  if(G.at<0){endNight([]);return true}
  cur=G.at;return openStall();
}
function openStall(auto){
  if(G.phase!=='prep'||!menu().length||!auto&&nightCost()>G.money)return false;
  const crew=crewAt(cur).map(p=>({p,job:auto?'all':p.job,hand:null,wait:1}));
  N={t:0,auto,crew,rent:rentOf(S().place),dear:0,wages:crew.reduce((s,w)=>s+wageOf(w.p),0),cost:planCost()+extraCost(),extra:extraCost(),stock:Object.fromEntries(menu().map(d=>[d,S().plan[d]])),pans:Array(pansMax()).fill(null),hand:null,q:Array(SEATS).fill(null),
    next:1.5,id:1,got:0,tips:0,rep0:S().rep,served:0,lost:0,wrong:0,burnt:0,combo:0,best:0,charge:0,rush:0,rushes:0,sold:{},events:[]};
  return true;
}
const say=(kind,text,seat)=>N.events.push({kind,text,seat});  // ui.js empties this list
const keepOf=d=>DISHES[d].keep+S().up.warmer*4;
const panState=p=>!p?'empty':p.t<cookOf(p.d)?'cooking':p.t<cookOf(p.d)+keepOf(p.d)?'ready':'burnt';
const held=d=>[N,...N.crew].filter(w=>w.hand&&w.hand.d===d).length;
const inWork=d=>N.pans.filter(p=>p&&p.d===d&&panState(p)!=='burnt').length+held(d);
const canMake=d=>N.stock[d]+inWork(d)>0;
function weighted(o){let r=rng()*Object.values(o).reduce((a,b)=>a+b,0);for(const k in o){r-=o[k];if(r<0)return k}return Object.keys(o)[0]}
// an order for something that isn't already spoken for by the others waiting
function order(type,skip){
  const w={};
  for(const d in N.stock)if(N.stock[d]+inWork(d)>N.q.filter(c=>c&&c!==skip&&c.d===d).length)w[d]=GUESTS[type].likes.includes(d)?3:1;
  if(!Object.keys(w).length)return null;
  const d=weighted(w);return {d,chili:!DISHES[d].plain&&rng()<GUESTS[type].hot};
}
function arrive(){
  const seat=N.q.indexOf(null);if(seat<0)return;  // a full stall: they walk on by
  const type=weighted(tonight().mix),o=order(type);if(!o)return;
  if(rng()>=stays(type)){N.dear++;say('info','太贵了',seat);return}
  const max=GUESTS[type].wait*(1+.15*S().up.stool)*(S().boost.snack?1.25:1)*weekWait()*patience;
  N.q[seat]={id:N.id++,type,...o,wait:max,max};say('arrive','');
}
const soldOut=()=>Object.keys(N.stock).every(d=>!canMake(d));
function cook(d){
  if(!(N.stock[d]>0))return '这道菜的料用完了';
  const i=N.pans.indexOf(null);if(i<0)return '炉头都占着';
  N.stock[d]--;N.pans[i]={d,t:0};return '';
}
// tap a pan: pick up what's ready, scrape out what's burnt
function take(i,who=N){
  const p=N.pans[i],s=panState(p);
  if(s==='empty')return '';
  if(s==='cooking')return '还没熟';
  if(s==='burnt'){N.pans[i]=null;return ''}
  if(who.hand)return '手上已经端着一份了';
  who.hand={d:p.d,chili:false};N.pans[i]=null;return '';
}
function chili(who=N){
  if(!who.hand)return '先从锅里盛一份';
  if(DISHES[who.hand.d].plain)return '奶茶就别加辣椒了吧';
  who.hand.chili=!who.hand.chili;return '';
}
function trash(){N.hand=null}
const slip=()=>{N.combo=0;N.charge=0};  // a mistake ends the streak (a rush under way goes on)
const rep=n=>{S().rep=clamp(S().rep+n,0,100)};
function serve(i,who=N){
  const c=N.q[i],h=who.hand;if(!c)return '';
  if(!h)return '手上还没有菜';
  if(h.d!==c.d)return `${GUESTS[c.type].name}要的是${DISHES[c.d].name}`;
  const g=GUESTS[c.type],price=priceOf(c.d),right=h.chili===c.chili;
  const tip=right?Math.round(price*g.tip*c.wait/c.max*(N.rush>0?RUSH.tips:1)):0,pay=right?price+tip:Math.round(price/2);
  N.got+=pay;N.tips+=tip;N.served++;N.sold[c.d]=(N.sold[c.d]||0)+1;N.q[i]=null;who.hand=null;
  if(right){
    N.combo++;N.best=Math.max(N.best,N.combo);rep(priceF()>g.purse?0:g.word);say('good',`+${pay}`,i);
    if(!N.rush&&++N.charge>=rushNeed()){N.charge=0;N.rush=RUSH.sec;N.rushes++;say('rush','热潮！煮得更快，小费翻倍')}
  }else{if(who===N)slip();N.wrong++;rep(-g.word);say('bad',`${c.chili?'不够辣':'太辣了'} +${pay}`,i)}
  return '';
}
// one move for a member of the crew, by the same rules as the player; false when there's nothing to do
function work(w){
  const q=N.q.map((c,i)=>c&&{...c,i}).filter(Boolean).sort((a,b)=>a.wait-b.wait),wants=d=>q.filter(c=>c.d===d).length;
  if(w.job!=='cook'){
    const c=w.hand&&q.find(c=>c.d===w.hand.d),i=N.pans.findIndex(p=>panState(p)==='ready'&&wants(p.d)>held(p.d));
    if(c){const hot=!DISHES[c.d].plain&&c.chili!==w.slip;if(w.hand.chili!==hot)chili(w);else serve(c.i,w);return true}
    if(i>=0){if(w.hand)w.hand=null;else{take(i,w);w.slip=rng()<slipOf(w.p)}return true}
  }
  if(w.job!=='serve'){
    const burnt=N.pans.findIndex(p=>panState(p)==='burnt'),c=q.find(c=>N.stock[c.d]>0&&inWork(c.d)<wants(c.d));
    if(burnt>=0){take(burnt,w);return true}
    if(c&&N.pans.includes(null)){cook(c.d);return true}
  }
  return false;
}
function tick(dt){
  if(!N||N.done)return;
  N.t+=dt;const fast=N.rush>0?RUSH.speed:1;N.rush=Math.max(0,N.rush-dt);
  N.pans.forEach(p=>{if(!p)return;const was=panState(p);p.t+=was==='cooking'?dt*fast:S().boost.helper&&was==='ready'?0:dt;if(was==='cooking'&&panState(p)==='ready')say('ready','');if(was!=='burnt'&&panState(p)==='burnt'){N.burnt++;say('burnt',`${DISHES[p.d].name}焦了`);}});
  N.q.forEach((c,i)=>{
    if(!c)return;
    if(!canMake(c.d)){  // the last one burnt or was thrown out: they pick something else, or leave without a grudge
      const o=order(c.type,c);if(o)Object.assign(c,o);else{N.q[i]=null;say('info','卖光了',i);return}
    }
    c.wait-=dt;
    if(c.wait<=0){N.q[i]=null;N.lost++;slip();rep(-3*GUESTS[c.type].word);say('bad','不等了！',i)}
  });
  for(const w of N.crew)if((w.wait-=dt)<=0&&work(w))w.wait=paceOf(w.p)*(.8+rng()*.4);
  if(N.t<NIGHT_SEC){N.next-=dt;if(N.next<=0){arrive();N.next+=gap()*(.6+rng()*.8)}}
  if((N.t>=NIGHT_SEC||soldOut())&&N.q.every(c=>!c))closeStall();
}
function closeStall(){
  N.done=true;
  // the goal is yours: a stall left to the staff has none
  const goal=N.auto?null:{text:goalText(),ok:goalState().done,pay:G.goal.pay},profit=N.got-N.cost-N.wages-N.rent+(goal&&goal.ok?goal.pay:0),left=Object.entries(N.stock).filter(([,n])=>n>0);
  G.money+=profit;G.total+=profit;
  N.report={i:cur,place:S().place,rent:N.rent,dear:N.dear,auto:!!N.auto,goal,best:N.best,rushes:N.rushes,got:N.got,tips:N.tips,cost:N.cost-N.extra,extra:N.extra,wages:N.wages,crew:N.crew.map(w=>w.p.name),profit,served:N.served,lost:N.lost,wrong:N.wrong,burnt:N.burnt,rep:S().rep-N.rep0,left,early:N.t<NIGHT_SEC};
  if(!N.auto)endNight([N.report]);
}
// a stall you're not at: the staff play the whole night at once
function autoNight(i){
  const c=cur,n=N;cur=i;openStall(true);
  while(!N.done)tick(.1);
  const r=N.report;cur=c;N=n;return r;
}
function endNight(reports){
  const open=opening(),used=per(i=>open[i]?menu().map(d=>[d,useCold(d)]):[]).flat();open.forEach((on,i)=>{if(on&&i!==G.at)reports.push(autoNight(i))});
  for(const [d,n] of used)if(n)G.cold[d]-=n;
  // leftovers go in the fridge while there's room, the dearest first
  const all=reports.flatMap(r=>r.left.map(x=>({r,x}))).sort((a,b)=>costOf(b.x[0])-costOf(a.x[0])),kept={};
  for(const {x} of all){const n=Math.min(x[1],Math.max(0,coldRoom()));if(n){G.cold[x[0]]=(G.cold[x[0]]||0)+n;kept[x[0]]=(kept[x[0]]||0)+n;x[1]-=n}}
  for(const r of reports)r.left=r.left.filter(x=>x[1]>0);
  const grew=[];
  for(const p of G.staff)if(open[p.at]&&++p.xp>=growAt(p)){
    const up=['hand','care'].filter(k=>p[k]<CREW.top);if(!up.length)continue;
    const k=up[Math.floor(rng()*up.length)];p[k]++;p.xp=0;grew.push([p.name,k]);
  }
  G.last={night:G.night,reports,grew,kept,profit:reports.reduce((s,r)=>s+r.profit,0)};
  G.phase=G.night>=NIGHTS?'end':'result';
  if(G.phase==='end'){G.last.record=!!G.best&&G.total>G.best.total;if(!G.best||G.last.record)G.best={total:G.total,week:G.week}}
}
// on to the next day, or the next week with everything kept; someone with nearly nothing left is lent enough to open
function nextDay(){
  if(G.phase==='end'){G.week++;G.night=0;G.total=0}else if(G.phase!=='result')return;
  G.night++;G.phase='prep';per(()=>{S().boost={}});G.lent=G.money<40;if(G.lent)G.money=40;
  G.market=G.soon;G.soon=rollMarket();
  trimPlan();newGoal();newJobs(G);per(i=>{if(i!==G.at&&manned(i))autoPlan()});N=null;
}
// walk away from a night under way: it never happened, and starts over next time
function leaveNight(){if(N&&!N.done)S().rep=N.rep0;N=null}
const rank=t=>RANKS.find(([m])=>t>=m*(1+1.2*(G.week-1)/G.week)*(1+.6*(G.stalls.length-1)))[1];  // the bar rises with the weeks and the stalls, as takings do
