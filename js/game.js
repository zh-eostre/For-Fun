/* 金牌经纪人: numbers and rules. No page code here, so the tests can play it (ui.js draws it).
   Money is in 万 (wages: 万 a week). */
const KEY='football-agent-v2',WEEKS=28,LEAGUE_FROM=5,ROUNDS=22,ENERGY=3,BROKE=-10;
const WINDOWS=[[1,4,'夏季转会窗'],[14,16,'冬季转会窗']];
const POS={GK:'门将',DF:'后卫',MF:'中场',FW:'前锋'},ROLES=['替补','轮换','主力','核心'];
// what moves a player: weights for money, playing time, the club's standing; likes / hates: what to talk about when signing him
const TRAITS={
  star:{name:'有野心',w:{money:.8,play:1,stage:1.6},likes:['stage','play'],hates:'plan',hints:['房间墙上贴满冠军杯决赛的海报。','记者问他偶像是谁，他说：「以后别人会说是我。」','手机桌面是一座八万人的球场。']},
  home:{name:'顾家',w:{money:1.2,play:.9,stage:.5},likes:['family','money'],hates:'stage',hints:['每场比赛完，第一件事是打电话给妈妈。','家里三个弟妹，学费都等着他。','放假从不去旅行，只回家帮爸爸看店。']},
  cash:{name:'现实',w:{money:1.8,play:.6,stage:.8},likes:['money','stage'],hates:'family',hints:['上一份合同被人坑过，现在每个数字都要问清楚。','队友聊战术，他在问大家的薪水。','他说踢球是工作，工作就要算清楚。']},
  ball:{name:'球痴',w:{money:.6,play:1.8,stage:.8},likes:['play','plan'],hates:'money',hints:['下雨天也一个人加练到关灯。','坐板凳那个月，他瘦了五公斤。','半夜还在看自己上一场的录像。']},
  loyal:{name:'念旧',w:{money:.9,play:1,stage:.4},likes:['family','plan'],hates:'stage',move:-10,hints:['从八岁起就在这家球会，连看门的大叔都认识他。','还穿着第一任教练送的旧球鞋训练。','换过一次队，哭了整个晚上。']}
};
const PITCH={play:'保证你有球踢',money:'薪水我来帮你谈上去',stage:'带你去更大的舞台',family:'你的家人我也会照顾',plan:'一步一步来，不急'};
// a promise made to win him over, and how many weeks there are to keep it
const PLEDGES={raise:{name:'帮你涨薪',weeks:12},move:{name:'帮你转会',weeks:14},starter:{name:'让你踢上主力',weeks:10}};
const RATES=[5,8,12];
// what each kind of boss minds more (above 1) or less: wage, agent's fee, a role above the player's level, contract years, a release clause, games he must start, a bonus for each win, our cut of his next transfer
const BOSSES={
  rich:{name:'爱面子的富豪',a:{wage:.65,fee:.8,role:1.5,years:1,clause:1.5,starts:1.2,bonus:.7,sell:.8}},
  tight:{name:'精打细算',a:{wage:1.5,fee:1.3,role:.5,years:.8,clause:.7,starts:.7,bonus:.6,sell:1.2}},
  youth:{name:'长远打算',a:{wage:1,fee:1,role:.7,years:1.8,clause:1.5,starts:.7,bonus:1,sell:1.6}},
  blunt:{name:'讨厌经纪人',a:{wage:.9,fee:2,role:1,years:1,clause:1,starts:1,bonus:.9,sell:2}}
};
const ITEM={wage:'周薪',fee:'代理费',role:'球队地位',years:'合同年数',clause:'解约金',starts:'保证首发',bonus:'赢球奖金',sell:'转会佣金'};
// every term of a contract: its name, how its value reads, and the steps it comes in
const none=f=>v=>v?f(v):'没有';
const TERMS={wage:['周薪',v=>v+' 万'],fee:['代理费',v=>v+' 万'],role:['地位',v=>ROLES[v]],years:['合同',v=>v+' 年'],clause:['解约金',none(v=>['','高','低'][v]),[0,1,2]],exit:['降级可走',none(()=>'要'),[0,1]],
  starts:['保证首发',none(v=>v+' 场'),[0,8,14]],bonus:['赢球奖金',none(v=>`周薪 ${v*100}%`),[0,.25,.5]],sell:['转会佣金',none(v=>v+'%'),[0,2,4]]};
const phrase=(k,v)=>k==='years'?`签 ${v} 年`:k==='role'?`地位先当${ROLES[v]}`:!v?`不写${TERMS[k][0]}`:`${TERMS[k][0]} ${TERMS[k][1](v)}`;
// ovr is counted from the league's own level (base in find)
const SCOUTS={
  youth:{name:'青年赛',cost:0,age:[16,18],ovr:[-2,7],room:[6,24],blur:7},
  lower:{name:'联赛现场',cost:1,age:[19,23],ovr:[5,13],room:[1,12],blur:4},
  camp:{name:'精英训练营',cost:4,age:[17,20],ovr:[2,10],room:[8,20],blur:4},
  vet:{name:'成名球员',cost:3,age:[25,33],ovr:[8,15],room:[1,4],blur:3}
};
const RIVALS=['鼎星体育','环球经纪','黄金脚公司','远航体育','九号经纪','蓝鲸体育','北斗经纪','银河球员','新星代理'];
const NICK=['流星','铁骑','海鹰','石狮','南风','浪潮','猛虎','黑豹','雷霆','飞马','巨鳄','金鹰','烈火','白鲨','野牛','红隼','战象','疾风','银狼','火凤','苍龙','赤狐','冰熊','夜枭'];
const COLORS=['#B23A2E','#1F5F99','#C9822B','#2C6E49','#7A5C2E','#4B4B8F','#8C2F5A','#1E7F86','#5E7D2B','#3E5C76','#6B3F7A','#B5527A'];

let rng=Math.random,G=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[Math.floor(rng()*a.length)];
const shuffle=a=>a.map(x=>[rng(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const namesIn=g=>new Set([...g.clients,...g.prospects,...g.scouts||[],...g.pool||[]].map(p=>p.name));
function genName(home,used=namesIn(G)){
  let n;
  const L=LEAGUES[home],cn=()=>CN_SUR[Math.floor(CN_SUR.length*rng()**1.6)]+(rng()<.3?pick(CN_GIV1):pick(CN_GIV2));
  do n=home==='jpn'?pick(JP_SUR)+pick(JP_GIV):home==='chn'||home==='mys'&&rng()<.5?cn():pick(L.first.split(' '))+'·'+pick(L.last.split(' '));while(used.has(n));
  return n;
}

/* ---------- values ---------- */
// young players are judged partly on what they may become
const level=p=>p.age<=22?p.ovr*.8+p.pot*.2:p.ovr;
const value=p=>Math.max(5,Math.round((level(p)-35)**2/6*(p.age<=23?1.3:p.age<=30?1:.7)*(1+(p.form-6.5)*.12)));
// a country's second division: weaker and poorer, but the young get their chance. tier is a club's division, 1 or 2
const TIER2=Object.fromEntries(Object.entries(LEAGUES).map(([k,L])=>[k,{...L,str:[L.str[1]+2,L.str[1]-9],pay:r2(L.pay*.65),buy:r2(L.buy-.05),young:r1(Math.min(.7,L.young+.3)),fame:(L.fame||0)-4,boss:['tight','tight','blunt','youth']}]));
const league=c=>(c.tier===2?TIER2:LEAGUES)[c.lg],divOf=c=>LEAGUES[c.lg].div[c.tier-1];
// what a player like him earns at a club (his own, unless another is given), and the agent's usual fee there
// lift: how many points a league has gained or lost since the first season; its wages follow
const PER_POINT=.04,lift=l=>G.lift&&G.lift[l]||0,payOf=c=>league(c).pay*(1+PER_POINT*lift(c.lg));
const fairWage=(p,c=club(p))=>r2(.25*Math.exp((level(p)-55)/9)*payOf(c)),fairFee=(w,c)=>Math.max(2,r1(w*10*league(c).fee));
// where he'd stand in a club's squad on ability alone, against the men who play his position: 0 bench .. 3 key man
const lineOf=(c,pos)=>c.str+c.line[pos];
// how well a club's way of playing suits him, -1 to 1
const fit=(p,c)=>clamp(STYLES[c.style].needs.reduce((s,k)=>s+(p.skill[k]||0),0)/10,-1,1);
const skillOf=(p,k)=>clamp(Math.round(p.ovr+(SKILL_BASE[p.pos][k]||0)+(p.skill[k]||0)),15,99);
// two things he does well and one he doesn't
function rollSkill(){const [a,b,c]=shuffle(Object.keys(SKILLS));return {[a]:ri(5,9),[b]:ri(4,7),[c]:-ri(5,9)}}
// the position a club must fill at once, after an injury: it listens more and pays more for two weeks
const urgent=c=>c.hot&&c.hot.by>=G.week&&c.needs.includes(c.hot.pos)?c.hot.pos:'';
const standing=(p,c)=>{const d=p.ovr-lineOf(c,p.pos);return d>=4?3:d>=-2?2:d>=-7?1:0};
const club=p=>G.clubs[p.club];
// the window open now in a league; without one, the longest any league has open (沙特's)
const LATE=Math.max(...Object.values(LEAGUES).map(l=>l.late||0));
const windowNow=l=>WINDOWS.find(([a,b])=>G.week>=a&&G.week<=b+(l?LEAGUES[l].late||0:LATE))||null;
// why a club can't take him at all, whatever the terms
const barred=(p,c)=>!windowNow(c.lg)?`${league(c).name}的转会窗关着`:p.home!==c.lg&&p.ovr<(league(c).permit||0)?`他的能力还不到 ${league(c).permit}，拿不到${league(c).name}的劳工证`:'';
const client=id=>G.clients.find(p=>p.id===id),prospect=id=>G.prospects.find(p=>p.id===id);
// topic: mine (our players), biz (the agency), scout, world (everyone else)
const news=(t,kind='',topic='mine')=>{G.news.unshift({w:G.week,t,kind,topic});G.news.length=Math.min(G.news.length,90)};
const addRep=n=>{G.rep=clamp(r1(G.rep+n),0,100);openUp()},addTrust=(p,n)=>{p.trust=clamp(Math.round(p.trust+n),0,100)},addRel=(c,n)=>{c.rel=clamp(Math.round(c.rel+n),0,100)};
const isOpen=l=>G.open.includes(l);
// having a client in a league gets you through the door a little sooner
const openAt=l=>OPEN_AT[l]-(G.clients.some(p=>club(p).lg===l)?5:0),locked=l=>`名气到 ${openAt(l)} 才能在${LEAGUES[l].name}做生意`;
function openUp(){for(const l in LEAGUES)if(!isOpen(l)&&G.rep>=openAt(l)){G.open.push(l);news(`${LEAGUES[l].name}的业务开通了：可以去那里找球员，也可以向那里的球会推销。`,'good','biz')}}
const office=()=>LEAGUES[G.home].office;
const spend=n=>{if(G.energy<n)return false;G.energy-=n;return true};
const TIRED='这周没精力了，先进入下一周';

/* ---------- a new agency ---------- */
function makePlayer(age,ovr,pot,clubs=G.clubs,pos=''){
  const trait=pick(Object.keys(TRAITS)),near=clubs.filter(c=>c.str-ovr<14&&c.str-ovr>-5),at=near.length?pick(near):clubs[clubs.length-1];
  const p={id:G.pid++,name:genName(at.lg),home:at.lg,pos:pos||pick(['GK','DF','DF','MF','MF','MF','FW','FW']),age,ovr,pot:Math.max(ovr,pot),trait,hint:pick(TRAITS[trait].hints),club:at.id,
    trust:50,form:6.5,apps:0,goals:0,years:ri(1,3),clause:0,inj:0,skill:rollSkill(),suitors:[],log:[]};
  p.role=standing(p,club(p));p.wage=r2(fairWage(p)*(.55+rng()*.4));
  return p;
}
function makeClubs(tier){return Object.entries(tier===2?TIER2:LEAGUES).flatMap(([lg,L])=>{const n=shuffle(NICK),[a,b]=L.str;return shuffle((tier===2?L.city2:L.city).split(' ')).map((x,i)=>({name:x+n[i],lg,tier,color:COLORS[i],str:Math.round(a-(a-b)*i/11),boss:pick(L.boss),rel:ri(25,50),known:false,needs:[],pts:0,gf:0,ga:0,pl:0}))})}
function newGame(home='mys'){
  G={v:2,home,open:[home],week:1,money:20,rep:20,energy:ENERGY,pid:1,clients:[],prospects:[],inbox:[],news:[],seen:{},later:[],deal:null,talk:null,over:'',income:{fee:0,cut:0,deal:0,cup:0},
    clubs:[...makeClubs(1),...makeClubs(2)].map((c,id)=>({id,...c}))};
  dress(G);rollNeeds();G.fix=allFixtures();
  // a stronger league starts you with a better player, but not one of its stars
  const ovr=60+Math.round((LEAGUES[home].str[1]-50)*.35)+ri(0,2),near=G.clubs.filter(c=>c.lg===home&&c.str>=ovr-2&&c.str<=ovr+7);
  const p=makePlayer(19,ovr,ovr+ri(14,18),near);
  // he starts somewhere he gets to play
  const seat=c=>{p.club=c.id;p.role=standing(p,c);return chance(p)},good=near.filter(c=>seat(c)>=.5);
  seat(good.length?pick(good):near.map(c=>[seat(c),c]).sort((a,b)=>b[0]-a[0])[0][1]);
  Object.assign(p,{rate:8,trust:65,years:1,quiet:QUIET,ties:[],wage:r2(fairWage(p)*.55),start:0,ovr0:p.ovr,est:[p.pot-4,p.pot+3]});p.start=value(p);G.clients.push(p);
  // someone asks about him in the very first week: move him now, or get him a better deal where he is
  const fits=d=>G.clubs.filter(c=>c.lg!==home&&standing(p,c)>=1&&c.str>club(p).str-d&&!barred(p,c)),first=pick(fits(0).length?fits(0):fits(6));
  if(first){if(!first.needs.includes(p.pos))first.needs.push(p.pos);p.suitors.push(first.id)}
  for(const k of ['youth','lower'])find(k,1);
  news(`你的公司在${LEAGUES[home].name}开张了。第一位球员是${p.name}，合同只剩这个赛季，薪水也偏低。`,'','biz');
  if(first)news(`${divOf(first)}的${first.name}来问${p.name}的情况。`,'good');
}
// what an older save lacks: how clubs play, their coaches, each player's skills, the leagues you work in, rooms and scouts
function dress(g){
  g.seed=g.seed||ri(1,1e9);g.season=g.season||1;g.base=g.base??20;g.income.cup=g.income.cup||0;g.past=g.past||[];
  // from before the second divisions: they join in, with the rounds already gone played out
  const late=g.clubs[0].tier?[]:makeClubs(2).map((c,i)=>({id:g.clubs.length+i,...c}));
  for(const c of g.clubs)c.tier=c.tier||1;
  g.clubs.push(...late);
  for(const c of g.clubs)if(!c.style){
    c.style=rng()<.5?HABIT[c.lg]:pick(Object.keys(STYLES));c.coach=pick(Object.keys(COACHES));c.cname=genName(c.lg,new Set());
    c.line=Object.fromEntries(Object.keys(POS).map(k=>[k,ri(-4,4)]));
  }
  if(late.length){late.forEach(needy);const more=allFixtures(g).slice(g.fix.length);g.fix.push(...more);for(const f of more)for(const r of f.slice(0,Math.max(0,g.week-LEAGUE_FROM+(g.over==='season'?1:0))))for(const [h,a] of r)match(g.clubs[h],g.clubs[a])}
  for(const p of [...g.clients,...g.prospects])if(!p.skill)p.skill=rollSkill();
  // from before the bonds: the seasons already spent together count
  for(const p of g.clients)if(!p.ties){const j=p.log.find(x=>x[1]==='签约加入公司'),n=g.season-(j?j[2]||g.season:1);p.ties=n?[[g.season,g.week,`一起过了 ${n} 季`,n*3]]:[]}
  if(!g.open){g.home='mys';g.open=Object.keys(LEAGUES).filter(l=>l==='mys'||g.rep>=OPEN_AT[l]||g.clients.some(p=>g.clubs[p.club].lg===l))}
  if(!g.fac){g.fac={};g.spent=0;g.scouts=[makeScout(g,1,g.home)];fillPool(g)}
  // from before the cups: the rounds already gone are played out, and so are the play-offs of a season that is over
  for(const e of g.inbox)if(e.k==='poach')for(const p of g.clients)if(p.id===e.id&&!p.rival)p.rival={by:RIVALS[0],rate:5,n:LURE};  // from before rivals took their time
  if(g.deal&&g.deal.end==='broken')g.deal=null;  // talks no longer break down
  g.lift=g.lift||{};g.swing=g.swing||{};
  const was=G,over=g.over==='season',gone=w=>w<g.week||over;G=g;
  if(!g.firms){g.firms=makeFirms();g.place=g.place0=place()}
  if(!g.cups){
    g.cups=makeCups();for(const w of CUP_WEEKS)if(gone(w))for(const l in g.cups)advance(g.cups[l]);
    if(over&&!g.play){startPlay();for(const l in g.play){advance(g.play[l]);advance(g.play[l])}}
  }
  // from before the groups: a European Cup past its first round is played on without them
  if(g.euro&&!g.euro.days&&g.euro.played.length){g.euro.played.shift();Object.assign(g.euro,{groups:null,days:[]})}
  for(const k in CONT)if(!g[k]||!g[k].days){g[k]=makeCont(k,g[k]?g[k].teams:contTeams(k,(a,b)=>b.str-a.str));for(const w of [...GROUP_WEEKS,...CONT_WEEKS])if(gone(w))advance(g[k])}
  G=was;
  return g;
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(G));return true}catch(e){return false}}
function load(){try{const g=JSON.parse(localStorage.getItem(KEY));return g&&g.v===2&&g.clubs&&g.clients?dress(g):null}catch(e){return null}}
// clubs look for what they're weakest at
const needy=c=>{c.needs=Object.keys(POS).map(k=>[c.line[k]+rng()*4,k]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1])};
function rollNeeds(){G.clubs.forEach(needy)}
const allFixtures=(g=G)=>[1,2].flatMap(t=>Object.keys(LEAGUES).map(l=>fixtures(g.clubs.filter(c=>c.lg===l&&c.tier===t).map(c=>c.id))));
// the first eleven, made up from the save's seed each time it's looked at, so it needs no room in the save. your own men take the weakest place in their position
const SHAPES={ball:[4,3,3],counter:[4,4,2],press:[4,3,3],wall:[5,3,2],cross:[4,4,2]};
function squad(c){
  const was=rng,from=x=>{let s=(G.seed+c.id*7907+x)%2147483646+1;return ()=>(s=(s*16807)%2147483647)/2147483647};rng=from(0);
  const names=new Set(),out=[['GK',1],...['DF','MF','FW'].map((k,i)=>[k,SHAPES[c.style][i]])].flatMap(([pos,n])=>shuffle(Array.from({length:n},(_,i)=>i)).map(i=>{
    const name=genName(rng()<.7?c.lg:pick(Object.keys(LEAGUES)),names);names.add(name);return {name,pos,age:ri(19,33),ovr:Math.round(lineOf(c,pos)+(i-(n-1)/2)*2)}}));
  // they get older with the seasons, and a young man takes the place of one past 34
  out.forEach((x,i)=>{x.age+=G.season-1;for(let g=1;x.age>34;g++){x.age-=15;rng=from(i*101+g*13007);x.name=genName(c.lg,names);names.add(x.name)}});
  rng=was;
  for(const p of G.clients.filter(p=>p.club===c.id)){
    const low=out.filter(x=>x.pos===p.pos&&!x.mine).sort((a,b)=>a.ovr-b.ovr)[0];
    if(low&&chance(p)>=.6)out[out.indexOf(low)]={...p,mine:p.id};
  }
  return out;
}
function fixtures(ids){
  const a=[...ids],n=a.length,half=[];
  for(let r=0;r<n-1;r++){half.push(Array.from({length:n/2},(_,i)=>r%2?[a[n-1-i],a[i]]:[a[i],a[n-1-i]]));a.splice(1,0,a.pop())}
  return [...half,...half.map(r=>r.map(([h,w])=>[w,h]))];
}
const table=(l,t=1)=>G.clubs.filter(c=>c.lg===l&&c.tier===t).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
// every season two go down from the first division and two come up: the second division's winner, and whoever wins the play-offs between the next four.
// as things stand now, which way is a club going?
const MOVERS=2;
function going(c){
  if(!c.pl)return '';
  const i=table(c.lg,c.tier).indexOf(c),P=G.play&&G.play[c.lg];
  if(c.tier===1)return i>=12-MOVERS?'down':'';
  return !i||P&&P.won===c.id?'up':(P?P.next.flat().includes(c.id):i<=4)?'play':'';
}
// in danger of going down: the last four, by the table once it says something, by strength before that
const risky=c=>c.tier===1&&(c.pl>=6?table(c.lg):table(c.lg).sort((a,b)=>b.str-a.str)).indexOf(c)>=8;

/* ---------- finding players ---------- */
const scoutCost=(k,lg)=>SCOUTS[k].cost+(lg===G.home?0:1);
const baseOf=lg=>Math.round(50+(LEAGUES[lg].str[1]+lift(lg)-50)*.5);
function find(k,n=2,lg=G.home,{pos='',eye=0}={}){
  const s=SCOUTS[k],L=LEAGUES[lg],base=baseOf(lg),blur=Math.max(2,s.blur-eye),got=[];
  const roll=()=>{const ovr=base+ri(...s.ovr),age=ri(...s.age),room=ri(...s.room)+(age<25?Math.round((L.coach-1)*8):0);return makePlayer(age,ovr,age<30?Math.min(92,ovr+room):ovr,G.clubs.filter(c=>c.lg===lg),pos)};
  for(let i=0;i<n;i++){
    const p=Array.from({length:eye+1},roll).sort((a,b)=>b.pot-a.pot)[0];
    // what the scout believes: a range that holds the truth, not always in the middle
    const off=ri(-blur+1,blur-1);p.est=p.age<30?[p.pot+off-blur,p.pot+off+blur].map(x=>clamp(x,p.ovr,95)):[p.ovr,p.ovr];
    p.gone=G.week+ri(3,7);p.from=k;G.prospects.push(p);got.push(p);
  }
  return got;
}
function scout(k,lg=G.home){
  const cost=scoutCost(k,lg);if(!isOpen(lg))return locked(lg);if(G.money<cost)return '钱不够';
  if(!spend(1))return TIRED;
  G.money=r1(G.money-cost);find(k,2,lg);return '';
}
function watch(id){
  const p=prospect(id);if(p.watched)return '已经看得很清楚了';if(!spend(1))return TIRED;
  if(p.age<30)p.est=[Math.max(p.ovr,p.pot-1-ri(0,1)),Math.min(95,p.pot+1+ri(0,1))];p.watched=true;return '';
}
// signing talk: three things to say, then name a rate. G.talk is saved, so a reload can't undo a bad line
const signBar=(p,rate)=>Math.round(56+(rate-8)*3+Math.max(0,(p.est[0]+p.est[1])/2-70)*1.3);
function startTalk(id){
  const p=prospect(id);if(G.clients.length>=maxClients())return `公司最多带 ${maxClients()} 位球员，球员之家升级后可以多带`;if(p.cold)return '他暂时不想再谈';if(!spend(1))return TIRED;
  G.talk={id,mood:Math.round(34+G.rep*.45),left:3,said:[],pledge:'',lines:[['him',`你好，我是${p.name}。听说你想跟我聊聊？`]]};return '';
}
function say(k){
  const T=G.talk,p=prospect(T.id),t=TRAITS[p.trait];if(!T.left||T.said.includes(k))return;
  const like=t.likes.includes(k),hate=t.hates===k;T.said.push(k);T.left--;T.mood+=like?18:hate?-12:5;
  T.lines.push(['me',PITCH[k]+'。'],['him',like?pick(['对，这就是我想听的。','终于有人懂我了。','你跟别的经纪人不一样。']):hate?pick(['……你根本不了解我。','这种话我听多了。','我不是为了这个踢球的。']):pick(['嗯，还行吧。','听起来不错，不过谁都会这样说。','好，我记下了。'])]);
}
function pledge(k){
  const T=G.talk;if(T.pledge)return;T.pledge=k;T.mood+=15;
  T.lines.push(['me',`${PLEDGES[k].weeks} 周内，我一定${PLEDGES[k].name}。`],['him','好，这句话我会记住。']);
}
function askSign(rate){
  const T=G.talk,p=prospect(T.id);G.talk=null;
  if(T.mood<signBar(p,rate)){p.cold=true;return {ok:false,p,near:signBar(p,rate)-T.mood}}
  G.prospects=G.prospects.filter(x=>x!==p);
  Object.assign(p,{rate,ovr0:Math.floor(p.ovr),trust:clamp(45+Math.round((T.mood-50)/2),40,75),start:value(p),quiet:G.week+QUIET,ties:[]});if(T.pledge)p.pledge={k:T.pledge,by:G.week+PLEDGES[T.pledge].weeks};
  p.log.push([G.week,'签约加入公司']);G.clients.push(p);addRep(1);news(`${p.name}签约加入公司，抽成 ${rate}%。`,'good');
  return {ok:true,p};
}
function leaveTalk(){const p=prospect(G.talk.id);if(G.talk.said.length)p.cold=true;G.talk=null}

/* ---------- deals with clubs ----------
   the boss adds up what each term costs him in points (cost) and signs when that's within what he's willing to give (D.will).
   the player weighs the same terms his own way (liking) and signs when it isn't below zero */
const wantYears=p=>p.age<=23?4:p.age<=29?3:2;
function cost(D,t){
  const p=client(D.id),c=G.clubs[D.club],a=BOSSES[c.boss].a,s=standing(p,c),want=wantYears(p);
  const more=t.starts?Math.max(0,t.starts/ROUNDS-seat(p,c,t.role)):0;
  return {wage:a.wage*90*(t.wage/D.fair-1),fee:a.fee*10*(t.fee/D.fairFee),role:t.role>s?a.role*10*(t.role-s):-3*(s-t.role),years:a.years*4*Math.abs(t.years-want),clause:a.clause*([0,4,11][t.clause]+(t.exit?D.risk?6:3:0)),starts:t.starts?a.starts*(5+40*more):0,bonus:a.bonus*14*(t.bonus||0),sell:a.sell*3*(t.sell||0)};
}
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
function weigh(D,t){
  const p=client(D.id),c=G.clubs[D.club],T=TRAITS[p.trait],w=T.w,now=club(p),s=standing(p,c),ref=Math.max(p.wage*1.05,D.fair*.9);
  const more=t.starts?1.5+20*Math.max(0,t.starts/ROUNDS-seat(p,c,t.role)):0;
  return {money:w.money*(55*Math.log(t.wage/ref)+14*(t.bonus||0)),play:w.play*(8*(t.role-(p.trait==='ball'?Math.max(2,s):s))+more),club:c!==now?w.stage*((c.str-now.str)*.9+(league(c).fame||0)+pull(c)-pull(now))+(T.move||0)-(p.trait==='home'&&c.lg!==now.lg&&c.lg!==p.home?8:0):0,
    exit:t.exit&&D.risk?p.trait==='star'?8:4:0,tied:p.trait==='star'?[0,3,6][t.clause]-3*Math.max(0,t.years-3):0,fee:-6*Math.max(0,t.fee/D.fairFee-1.5)-(t.sell||0),trust:(p.trust-50)/6+2};
}
const liking=(D,t)=>total(weigh(D,t));
// one transfer a season, and a fresh contract is left alone for a while (or the fees would never end)
const renewBar=(p,move)=>move?(p.moved?'他这个赛季已经转过会了':''):p.signed&&G.week-p.signed<12?'合同才刚签，过一阵子再谈':'';
// a club's side of the table: what it will give depends on need, goodwill, form and luck
function sideOf(p,c,move){
  const fair=fairWage(p,c),s=standing(p,c),fee=fairFee(fair,c);
  return {id:p.id,club:c.id,move,risk:risky(c),fair,fairFee:fee,will:8+(move?(c.needs.includes(p.pos)?10:2):4+s*3)+c.rel/8+(p.form-6.5)*4+fit(p,c)*4+rng()*8+lv('law')*3,patience:4+lv('law'),max:4+lv('law'),used:{},last:null,
    terms:{wage:r2(Math.max(fair,p.wage)),role:Math.max(1,s),years:3,fee,clause:0,exit:0,starts:0,bonus:0,sell:0},lines:[]};
}
const settled=p=>p.years>=3&&p.wage>fairWage(p)*.85?'合同还长，薪水也合理':'';
function openDeal(id,to){
  const p=client(id),c=G.clubs[to??p.club],move=c.id!==p.club;
  if((p.cool||{})[c.id]>G.week)return `${c.name}要过 ${p.cool[c.id]-G.week} 周才肯再谈`;
  const again=renewBar(p,move);if(again)return again;
  if(!move&&settled(p))return settled(p);
  if(move&&barred(p,c))return barred(p,c);
  if(move&&!p.suitors.includes(c.id))return '他们还没有兴趣';
  if(move){const q=price(p,c);if(q.bid<q.ask)return '两家球会的转会费还没谈拢'}
  if(!spend(1))return TIRED;
  G.deal={...sideOf(p,c,move),lines:[['him',move?`${p.name}我们有兴趣。说吧，你要什么条件？`:`${p.name}的新合同？可以谈，你先开个价。`]]};
  return '';
}
/* the boss's own offer, when we aren't worlds apart: he lets us have what we ask most for and takes the rest back, and only then touches that too.
   he keeps a little for himself, unless there is just one number between us. last: his final word, once his patience is gone, and a harder one */
function counter(D,t,o,gap,last){
  if(gap>=30&&!last)return null;
  const p=client(D.id),c=G.clubs[D.club],a=BOSSES[c.boss].a,n={...t},order=Object.keys(o).sort((x,y)=>o[y]-o[x]),worst=order.find(k=>k!=='fee'||t.fee<=D.fairFee*1.5);let keep=last?14:3;
  order.splice(order.indexOf(worst),1);  // a fee well above the usual is never what he gives in on
  const left=()=>total(cost(D,n))-D.will+keep;
  const cut=(k,fair,per,floor,unit)=>{n[k]=Math.min(n[k],Math.floor(Math.max(fair*floor,n[k]-fair*left()/per)*unit)/unit)};
  const down=k=>{const S=TERMS[k][2];while(n[k]&&left()>0)n[k]=S[S.indexOf(n[k])-1]};
  const soften={role(){n.role=Math.min(n.role,standing(p,c))},clause(){down('clause');if(left()>0)n.exit=0},starts(){down('starts')},bonus(){down('bonus')},sell(){down('sell')},years(){n.years=wantYears(p)},fee(){cut('fee',D.fairFee,a.fee*10,.6,10)},wage(){cut('wage',D.fair,a.wage*90,.85,100)}};
  for(const k of order)if(left()>0)soften[k]();
  if(left()>0){if(!last&&Object.keys(n).every(k=>n[k]===t[k]))keep=0;soften[worst]()}
  if(left()>.05&&!last)return null;
  const said=Object.keys(TERMS).filter(k=>n[k]!==t[k]).map(k=>phrase(k,n[k])).join('，'),kept=worst==='clause'?n.clause===t.clause&&n.exit===t.exit:n[worst]===t[worst];
  return {terms:n,say:last?`我最后的条件：${said||'就照这个'}。签不签随你。`:!keep&&(worst==='wage'||worst==='fee')?`差一点。${ITEM[worst]}降到 ${n[worst]} 万，我就签。`:kept?`${ITEM[worst]}可以照你的，但是${said}。`:`${said}，这样我就签。`};
}
// taking him at his word
function accept(){
  const D=G.deal,t=D.counter&&D.counter.terms;if(!t||liking(D,t)<0)return 'refused';
  D.counter=null;D.terms={...t};D.last={...t};D.lines.push(['me','好，就照你说的。'],['him','成交。']);sign(t,total(cost(D,t))-D.will);return 'signed';
}
// the boss's answer to an offer: signs, makes his own offer, or says what hurts most
function offer(t){
  const D=G.deal,p=client(D.id),c=G.clubs[D.club],o=cost(D,t),gap=total(o)-D.will;if(D.over||liking(D,t)<0)return 'refused';
  D.terms={...t};D.last={...t};D.counter=null;
  D.lines.push(['me',`周薪 ${t.wage} 万，${ROLES[t.role]}，${t.years} 年，代理费 ${t.fee} 万${Object.keys(TERMS).slice(4).filter(k=>t[k]).map(k=>k==='exit'?'，降级可走':'，'+phrase(k,t[k])).join('')}。`]);
  if(gap<=0){D.lines.push(['him',gap<-12?'没问题，现在就签！':'好，成交。']);sign(t,gap);return 'signed'}
  if(--D.patience<=0){lastWord();return 'last'}
  const worst=Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0],near=gap<14;D.counter=counter(D,t,o,gap);
  D.lines.push(['him',D.counter?D.counter.say:{wage:near?'薪水再低一点就差不多了。':'这个薪水？我的队长都没这么多。',fee:near?'你的代理费，再让一点。':'代理费这么高，你是来抢钱的？',role:'谁上场由教练决定，你别替他答应。',years:'这个年数不对，我要的不是这样。',clause:'这种条款？那我不是白白帮别人养人。',starts:'谁首发由教练决定，写进合同不行。',bonus:'赢球是应该的，奖金少一点。',sell:'他还没走，你就想着分钱了？'}[worst]]);
  return 'no';
}
// out of patience, he doesn't walk out: he names his last terms, and we take them or leave them
function lastWord(){
  const D=G.deal,t=D.last||D.terms,o=cost(D,t);D.patience=0;D.over=true;D.last={...t};G.clubs[D.club].known=true;
  D.counter=counter(D,t,o,total(o)-D.will,true);D.lines.push(['him',D.counter.say]);
}
const rivalsFor=D=>client(D.id).suitors.filter(x=>x!==D.club).length;
// each can be used once in a deal
const MOVES={
  bluff:{name:'放风声',note:D=>rivalsFor(D)?'成功 100%':'成功 55%，失败耐心 −1'},
  favor:{name:'讲交情',note:D=>`交情 ${G.clubs[D.club].rel}/45，用掉 12`},
  final:{name:'坚持到底',note:()=>'照上一个条件，不行就用光耐心'}
};
function play(k){
  const D=G.deal,c=G.clubs[D.club];if(D.used[k]||D.over)return '';
  if(k==='favor'&&c.rel<45)return '交情还不够';if(k==='final'&&!D.last)return '先开一次条件';
  D.used[k]=1;
  if(k==='bluff'){
    D.lines.push(['me','老实说，别家也在问他。']);
    if(rivalsFor(D)){D.will+=9;D.lines.push(['him','我也听说了。好吧，条件可以再谈。'])}
    else if(rng()<.45){D.patience--;addRel(c,-8);D.lines.push(['him','是吗？我刚问过，根本没有。别耍我。']);if(D.patience<=0)lastWord()}
    else{D.will+=7;D.lines.push(['him','……那我再考虑一下。'])}
  }else if(k==='favor'){D.will+=8;addRel(c,-12);D.lines.push(['me','看在我们的交情上，帮个忙。'],['him','就这一次。'])}
  else{
    D.lines.push(['me','这个条件我不会再让。']);const gap=total(cost(D,D.last))-D.will;
    if(gap<=7&&liking(D,D.last)>=0){D.lines.push(['him','……你赢了，签吧。']);addRel(c,-5);sign(D.last,gap)}else lastWord();
  }
  return '';
}
// no deal: nobody is offended, but it takes a while before they want to talk about him again
const REST=3;
function pause(p,c){(p.cool||(p.cool={}))[c.id]=G.week+REST;addRel(c,-2)}
function leaveDeal(){const D=G.deal;if(D.last)pause(client(D.id),G.clubs[D.club]);G.deal=null;return D.last?`没谈成，${REST} 周后可以再谈`:''}
function sign(t,gap){
  const D=G.deal,p=client(D.id),c=G.clubs[D.club],like=liking(D,t),was=p.wage,greed=Math.max(0,t.fee/D.fairFee-1.4);
  const sold=D.move&&p.sell?r1(price(p,c).bid*p.sell/100):0;
  D.end='signed';c.known=true;D.result={was,gap,like,greed,sold};
  if(sold){pay(-sold);G.income.deal=r1(G.income.deal+sold);news(`${club(p).name}照合同付给公司 ${p.sell}% 转会佣金，${sold} 万。`,'good')}
  Object.assign(p,{wage:t.wage,role:t.role,years:t.years,exit:t.exit&&c.tier===1?1:0,starts:t.starts||0,got:0,from:clamp(G.week-LEAGUE_FROM,0,ROUNDS),bonus:t.bonus||0,sell:t.sell||0,clause:[0,2,1.2][t.clause]&&Math.round(value(p)*[0,2,1.2][t.clause])});
  G.money=r1(G.money+t.fee);G.income.deal=r1(G.income.deal+t.fee);addTrust(p,clamp(like/2,0,12)+2-greed*25);if(greed)addRep(-greed*4),news(`${p.name}听说你拿了 ${t.fee} 万代理费，脸色不太好看，圈子里也有人在说闲话。`,'bad');addRel(c,4);addRep(1+Math.max(0,(c.str-60)/8));
  p.log.push([G.week,D.move?`转会到${c.name}，周薪 ${t.wage} 万`:`和${c.name}续约，周薪 ${t.wage} 万`]);
  news(D.move?`${p.name}转会到${c.name}，周薪 ${t.wage} 万。`:`${p.name}和${c.name}续约 ${t.years} 年，周薪 ${t.wage} 万。`,'good');
  p.signed=G.week;if(greed)tie(p,'代理费拿太多',-2);else if(like>=10)tie(p,'谈到满意的合同',2);
  if(D.move){if(c.lg!==club(p).lg&&c.lg!==p.home)p.settle=6;p.club=c.id;p.moved=true;p.suitors=[];c.needs=c.needs.filter(x=>x!==p.pos);keep(p,'move')}
  if(t.wage>=was*1.15)keep(p,'raise');
}
const closeDeal=()=>{G.deal=null};
/* two clubs at one table. everything we ask of a club costs one of its patience, whether it agrees or not; when that is gone its offer stands as it is.
   a club goes up to what it is willing to give, and further while the player likes the other offer better */
const step=(k,t)=>{const S=TERMS[k][2],v=S[S.indexOf(t[k]||0)+1];if(v)t[k]=v};
const RAISES={wage:(D,t)=>{t.wage=r2(t.wage+D.fair*.08)},fee:(D,t)=>{t.fee=r1(t.fee+Math.max(.1,D.fairFee*.4))},role:(D,t)=>{t.role=Math.min(3,t.role+1)},years:(D,t)=>{t.years=Math.max(1,t.years-1)},
  ...Object.fromEntries(['starts','bonus','sell','clause','exit'].map(k=>[k,(D,t)=>step(k,t)]))},STRETCH=10,AUCTION_ENERGY=2;
const raised=(D,k)=>{const t={...D.terms};RAISES[k](D,t);return t},canRaise=(D,k)=>raised(D,k)[k]!==D.terms[k]&&!(k==='exit'&&G.clubs[D.club].tier===2);
// the clubs that want him now and have agreed on a price for him, strongest first
const ready=p=>p.moved?[]:p.suitors.filter(id=>{const c=G.clubs[id],q=price(p,c);return q.bid>=q.ask&&!barred(p,c)&&!((p.cool||{})[id]>G.week)}).sort((a,b)=>G.clubs[b].str-G.clubs[a].str);
// stay: his own club bids against the strongest of them to keep him
const stayBar=p=>{const wait=(p.cool||{})[p.club]-G.week;return wait>0?`${club(p).name}要过 ${wait} 周才肯再谈`:renewBar(p)||settled(p)||(ready(p).length?'':'要有一家球会谈拢转会费')};
function openAuction(id,stay){
  const p=client(id),bar=stay?stayBar(p):'';if(bar)return bar;
  const two=stay?[p.club,ready(p)[0]]:ready(p).slice(0,2);if(two.length<2)return '要有两家球会谈拢转会费';
  if(!spend(AUCTION_ENERGY))return TIRED;
  G.auction={id,sides:two.map(cid=>{const own=cid===p.club,D=sideOf(p,G.clubs[cid],!own),n=D.max+2;return {...D,patience:n,max:n,terms:{...D.terms,wage:own?Math.max(r2(D.fair*.95),p.wage):r2(D.fair*.95),fee:r1(D.fairFee*.6),years:wantYears(p)}}}),lines:[['him',stay?`${G.clubs[two[1]].name}想买他，${club(p).name}想留他。先听听他们开什么条件。`:`${two.map(x=>G.clubs[x].name).join('和')}都来了，先听听他们开什么条件。`]]};return '';
}
const leads=i=>{const [a,b]=[G.auction.sides[i],G.auction.sides[1-i]];return liking(a,a.terms)>=liking(b,b.terms)};
function raiseBid(i,k){
  const A=G.auction,D=A.sides[i],name=G.clubs[D.club].name;if(D.patience<=0||!canRaise(D,k))return;
  const t=raised(D,k),yes=total(cost(D,t))<=D.will+(leads(i)?0:STRETCH);if(yes)D.terms=t;D.patience--;
  A.lines.push(['me',`${name}，${phrase(k,t[k])}，行吗？`],['him',`${name}：${yes?'好':'这个不行'}。${D.patience?'':'我们的条件就到这里。'}`]);
}
function takeBid(i){
  const A=G.auction,D=A.sides[i],lost=A.sides[1-i].club;if(liking(D,D.terms)<0)return 'refused';
  G.auction=null;G.deal={...D,last:{...D.terms},lines:[...A.lines,['me',`就跟${G.clubs[D.club].name}签。`],['him','成交。']]};addRel(G.clubs[lost],-3);if(!D.move){const p=client(A.id);p.suitors=p.suitors.filter(x=>x!==lost)}  // he stays, and that buyer gives up
 
  sign(D.terms,total(cost(D,D.terms))-D.will);return 'signed';
}
function leaveAuction(){
  const A=G.auction,asked=A.lines.length>1;G.auction=null;if(asked)for(const D of A.sides)pause(client(A.id),G.clubs[D.club]);return asked?`没谈成，${REST} 周后可以再谈`:'';
}
// what his club wants for him, and what the buyer will pay. a club that just went down has to sell, and one with the way out in his contract asks half his value at most
const EXIT=.5;
function price(p,c){
  const v=value(p),fell=club(p).fate==='down',ask=Math.round(v*Math.min(fell&&p.exit?EXIT:9,(p.years<=1?.75:1.2)*(p.role===3?1.15:1)*(p.forced?.75:1)*(fell?.8:1)));
  const taste=((p.id*31+c.id*17)%31-15)/100;  // each club rates each player a little differently, always the same way
  return {ask:p.clause?Math.min(ask,p.clause):ask,bid:Math.round(v*(.85+taste+(c.needs.includes(p.pos)?.25:0)+c.rel/300+(c.boss==='rich'?.25:0)+(urgent(c)===p.pos?.15:0)+(p.buzz>=G.week?.1:0)+(c.fate==='up'?.1:0)+league(c).buy))};
}
// offering a client to a club: odds is the chance they say yes
const odds=(p,c)=>clamp(((c.needs.includes(p.pos)?40:0)+c.rel*.4+fit(p,c)*8+(level(p)-lineOf(c,p.pos)+7)*4+(p.form-6.5)*10+(urgent(c)===p.pos?10:0)-40)/20,0,1);
function pitchTo(id,cid){
  const p=client(id),c=G.clubs[cid];if(!isOpen(c.lg))return locked(c.lg);if(p.moved)return renewBar(p,true);if(barred(p,c))return barred(p,c);if(p.suitors.includes(cid))return '他们已经有兴趣了';if((p.cool||{})[cid]>G.week)return '他们暂时不想谈';
  if(!spend(1))return TIRED;
  if(rng()<odds(p,c)){p.suitors.push(cid);return ''}
  (p.cool||(p.cool={}))[cid]=G.week+4;
  return level(p)<lineOf(c,p.pos)-7?`${c.name}：他的水平还不够。`:c.needs.includes(p.pos)?`${c.name}：我们再看看别人。`:`${c.name}：这个位置我们不缺人。`;
}
// going public to force a sale: cheaper for the buyer, and the club won't forget it
function force(id){const p=client(id);if(p.forced)return;p.forced=true;addRel(club(p),-20);addRep(-2);news(`${p.name}公开要求离队，${club(p).name}很不高兴。`,'bad')}
function ask(cid){const c=G.clubs[cid];if(c.known)return '';if(!spend(1))return TIRED;c.known=true;addRel(c,4);return ''}
// letting a man go makes room for another, but people talk
function release(id){const p=client(id);G.clients=G.clients.filter(x=>x!==p);addRep(-1);news(`你跟${p.name}解约了。`,'bad')}
function visit(id){const p=client(id);if(p.visited===G.week)return '这周已经见过了';if(!spend(1))return TIRED;p.visited=G.week;addTrust(p,p.trust<60?8:4);if(lowDays(p))tie(p,CARE,2);return ''}
// what you have been through together: [season, week, what, how much]. trust is his mood, this lasts. each level makes him harder to lure away
const BONDS=[[0,'刚认识'],[3,'熟悉'],[7,'朋友'],[12,'伙伴'],[18,'知己'],[25,'家人']];
const bondSum=p=>(p.ties||[]).reduce((s,x)=>Math.max(0,s+x[3]),0),bond=p=>BONDS.filter(x=>bondSum(p)>=x[0]).length-1;
function tie(p,what,n){const was=bond(p);(p.ties||(p.ties=[])).push([G.season,G.week,what,n]);const now=bond(p);if(now!==was)news(`你和${p.name}的羁绊${now>was?'升':'降'}到「${BONDS[now][1]}」。`,now>was?'good':'bad')}
// being there when it is hard counts, but not every week of it
const CARE='低潮时陪着他',lowDays=p=>(p.inj>0||p.form<6)&&!(p.ties||[]).some(x=>x[2]===CARE&&x[0]===G.season&&G.week-x[1]<10);
// a promise kept, or not
function keep(p,k){if(p.pledge&&p.pledge.k===k){p.pledge=null;addTrust(p,12);addRep(2);tie(p,'兑现承诺',3);news(`你兑现了对${p.name}的承诺：${PLEDGES[k].name}。`,'good')}}

/* ---------- things that come up ---------- */
// if: who it can happen to; each answer returns what came of it
const pay=n=>{G.money=r1(G.money-n)};
const EVENTS={
  boots:{if:p=>p.form>=6.6,t:p=>`两家球鞋品牌都想找${p.name}代言。`,o:[['大品牌，钱多但活动排满',p=>{const n=r1(2+value(p)*.02);pay(-n);p.form-=.5;return `公司分到 ${n} 万，但他跑活动跑得很累，状态下滑。`}],['小品牌，不影响训练',p=>{const n=r1(1+value(p)*.006);pay(-n);addTrust(p,4);return `公司分到 ${n} 万，他谢谢你没把他当摇钱树。`}]]},
  photo:{if:p=>p.age>=18,t:p=>`记者拍到${p.name}赛前一晚在夜店，明天就要登报。`,o:[['花 3 万买下照片',p=>{pay(3);addTrust(p,8);return '照片没有登出来。他发誓不会再犯。'}],['让他公开道歉',p=>{addTrust(p,-4);addRel(club(p),5);addRep(1);return '他很尴尬，不过球会欣赏你的处理。'}],['不管',p=>{addRel(club(p),-10);addRep(-2);p.form-=.4;return '报纸闹了三天，教练把他骂了一顿。'}]]},
  lonely:{if:p=>p.age<=21,t:p=>`${p.name}半夜打来，说一个人住很难受，想回家。`,o:[['出 2 万，接他妈妈过来住',p=>{pay(2);addTrust(p,p.trait==='home'||p.trait==='loyal'?16:9);p.form+=.3;return '妈妈煮的饭比什么都有用，他训练时又有笑容了。'}],['陪他聊到天亮',p=>{G.energy=Math.max(0,G.energy-1);addTrust(p,9);return '你这周少了 1 点精力，但他说，有你真好。'}],['告诉他职业球员都这样',p=>{addTrust(p,p.trait==='star'?2:-8);return p.trait==='star'?'他沉默了一会儿：「你说得对。」':'电话那头安静了很久，然后挂断了。'}]]},
  coach:{if:p=>p.last&&p.last.bench,t:p=>`${p.name}周末又坐板凳，他怀疑教练针对他。`,o:[['私下找教练谈',p=>{addRel(club(p),-5);if(rng()<.6){p.push=4;addTrust(p,6);return '教练答应接下来几场给他机会。'}addTrust(p,-2);return '教练说：「训练场上见。」没有改变。'}],['劝他用训练说话',p=>{const g=p.trait==='ball';addTrust(p,g?4:-3);p.form+=.2;return g?'他点点头，第二天最早到球场。':'他听了，但看得出来不服气。'}],['在媒体上施压',p=>{addRel(club(p),-15);addTrust(p,7);p.push=6;return '教练被迫让他上场，但球会记住你了。'}]]},
  parent:{t:p=>`${p.name}的爸爸想开餐馆，问你能不能借 4 万。`,o:[['借给他',p=>{pay(4);addTrust(p,14);if(rng()<.5)G.later.push({w:G.week+6,n:5,t:`${p.name}的爸爸餐馆生意很好，连本带利还了 5 万。`});return '他爸爸握着你的手，说你是自己人。'}],['婉拒，帮他写一份计划书',p=>{addTrust(p,rng()<.5?5:-3);return '他爸爸收下计划书，没有多说什么。'}]]},
  poach:{call:true,t:p=>`${p.rival.by}把合同都准备好了。${p.name}等你一句话。`,o:[
    [p=>`给签字费 ${buyOut(p)} 万，抽成降到 ${p.rival.rate}%，成功 100%`,p=>{pay(buyOut(p));p.rate=p.rival.rate;loyal(p);addTrust(p,10);tie(p,'拒绝了同行',2);return '他决定留下来。'},p=>G.money<buyOut(p)],
    [p=>`告诉他你们一起走过的路，成功 ${stays(p)}%`,p=>{const by=p.rival.by;if(rng()*100<stays(p)){loyal(p);addTrust(p,8);tie(p,'拒绝了同行',2);return '他笑了：「我只是去吃顿饭。」'}return drop(p,'他还是走了。「对不起，他们能给我更多。」',by)}],
    [p=>`放他走，收 ${r1(buyOut(p)/2)} 万`,p=>{const x=r1(buyOut(p)/2);pay(-x);return drop(p,`${p.rival.by}付了 ${x} 万，他收拾东西离开了。`,p.rival.by)}]]},
  needle:{if:p=>p.apps>=2,t:p=>`${p.name}脚踝肿了。球会要他打止痛针，踢完周末的大战。`,o:[['听球会的',p=>{addRel(club(p),8);if(rng()<.5){const n=hurt(p);addTrust(p,-14);return `他倒在第 20 分钟，要休息 6 周，能力 −${n}。他没有怪你，只是不说话。`}addTrust(p,-2);return '运气不错，他踢完了全场。'}],['坚持让他休息',p=>{addRel(club(p),-6);p.inj=1;addTrust(p,10);return '他休息一周就好了。「你是第一个替我说话的人。」'}]]},
  tip:{solo:true,t:()=>'一位老球探想卖你一条消息：有个孩子，谁都还没发现。开价 3 万。',o:[['买',()=>{pay(3);find('camp',1,pick(G.open));const p=G.prospects[G.prospects.length-1];p.est=[p.pot-1,p.pot+1];p.watched=true;return `他递来一张纸条：${p.name}，${p.age} 岁，${POS[p.pos]}。已经加进你的名单。`}],['不买',()=>'他耸耸肩，把纸条放回口袋。']]},
  favor:{if:p=>p.years<=2,t:p=>`${club(p).name}的老板请你喝茶：「劝${p.name}安分一点，别老想着加薪。我会记得的。」`,o:[['答应他',p=>{addRel(club(p),18);addTrust(p,-8);return '老板很满意。不过这件事传到了球员耳里。'}],['说你只替球员说话',p=>{addRel(club(p),-6);addTrust(p,8);return '老板冷笑一声。球员后来知道了，专门请你吃饭。'}]]},
  lang:{if:p=>p.settle>0,t:p=>`${p.name}刚到${league(club(p)).name}，听不懂教练在喊什么，训练时总是站错位置。`,o:[['花 2 万请翻译跟着他',p=>{pay(2);p.settle=0;addTrust(p,5);return '有人在旁边，他一下子就放松了。'}],['逼自己学，熬过去就好',p=>{p.settle=Math.ceil(p.settle/2);addTrust(p,p.trait==='ball'||p.trait==='star'?3:-5);return '他每天背二十个单词，慢慢听懂了。'}],['拜托一位老队友带他',p=>{if(rng()<.6){p.settle=1;addTrust(p,4);return '老队友天天载他去训练，两人成了好朋友。'}return '老队友嘴上答应，转头就忘了。'}]]},
  youth:{if:p=>p.age<=21&&p.form>=6.7,t:p=>`国家青年队想征召${p.name}，但他最近很累。`,o:[['去，机会难得',p=>{p.ovr+=1;p.pot=Math.max(p.pot,p.ovr);p.form-=.3;addRep(2);addTrust(p,p.trait==='star'?8:3);return '他穿上国家队球衣那张照片，上了头版。'}],['留下来休息',p=>{p.form+=.4;addTrust(p,p.trait==='star'?-8:3);return p.trait==='star'?'他看着电视里的比赛，一整晚没跟你说话。':'他好好睡了三天，状态回来了。'}]]},
  charity:{solo:true,t:()=>'一家报社想写你的专访，不过要花一整天。',o:[['接受',()=>{G.energy=Math.max(0,G.energy-1);addRep(4);return '报道登出来了，有人开始认得你的名字。'}],['没空',()=>'记者去找了你的对手。']]}
};
function drop(p,t,to){G.clients=G.clients.filter(x=>x!==p);addRep(-2);if(to)take(to,p,true);news(to?`${p.name}跟${to}走了。`:`${p.name}离开了公司。`,'bad');return t}
/* ---------- other agencies ---------- */
// ten agencies in your country: points = fame + what their players are worth, 100 for what a well run agency there has after four seasons.
// size: where a firm belongs, and drifts back to every season
const FIRM_SIZES=[185,165,150,135,120,105,90,70,50];
const full=()=>1650+(LEAGUES[G.home].str[0]-63)*60,headcount=f=>Math.max(1,Math.round(f.own/full()*9));
const makeFirms=()=>{const n=shuffle(RIVALS);return FIRM_SIZES.map((size,i)=>({name:n[i],size,rep:size/2,own:Math.round(size/200*full()),got:[]}))};
const points=f=>Math.round(f.rep+f.own/full()*100);
const firms=()=>[{me:true,name:'你的公司',rep:G.rep,own:G.clients.reduce((s,p)=>s+value(p),0)},...G.firms].sort((a,b)=>points(b)-points(a)),place=()=>firms().findIndex(f=>f.me)+1;
function take(name,p,ours){const f=G.firms.find(f=>f.name===name);if(!f)return;f.own+=value(p);f.rep=Math.min(100,f.rep+1);if(ours)f.got.push(p.name)}
// every four weeks the table comes out
function ranking(){
  for(const f of G.firms){f.rep=clamp(r1(f.rep+(rng()-.5)*2),5,100);f.own=Math.round(f.own*(.98+rng()*.04))}
  const all=firms(),now=place(),was=G.place;G.place=now;
  if(now<was)news(`公司升到第 ${now} 名，超过了${all[now].name}。`,'good','biz');else if(now>was)news(`公司掉到第 ${now} 名，${all[now-2].name}排在前面。`,'bad','biz');
}
// they only go for a man whose trust is under the line, and for one of yours every QUIET weeks at most. it is higher in a harder country, and rises faster there every season
const grade=()=>LEVELS.findIndex(x=>x[1].includes(G.home)),safe=(g=grade(),s=G.season)=>Math.min(88,55+g*5+(s-1)*(4+g*2));
const LURE=4,QUIET=12,lured=p=>p.trust>=line(p)?-1:p.trust<line(p)-20?2:1;
const buyOut=p=>Math.max(2,r1(fairWage(p)*12)),stays=p=>clamp(p.trust+20-grade()*10+bond(p)*6,5,95),loyal=p=>{p.rival=null;p.quiet=G.week+QUIET},line=p=>safe()-bond(p)*4;
function lure(){
  for(const p of G.clients){
    const r=p.rival;
    if(!r){if(!(G.calm>G.week)&&p.trust<line(p)&&level(p)>=58&&p.rate>2&&!(p.quiet>G.week)&&rng()<.08+.05*grade()){G.calm=G.week+QUIET;p.rival={by:pick(RIVALS),rate:clamp(p.rate-2,2,5),n:1};news(`${p.rival.by}在找${p.name}，只抽成 ${p.rival.rate}%。`,'bad')}continue}
    r.n=Math.min(LURE,r.n+lured(p));
    if(r.n<=0){news(`${r.by}放弃了${p.name}。`,'good');loyal(p)}else if(r.n===LURE)G.inbox.push({k:'poach',id:p.id,t:EVENTS.poach.t(p)});
  }
}
function rollEvent(){
  const all=Object.entries(EVENTS).filter(([k,e])=>!e.call&&!(G.seen[k]>G.week-9)).flatMap(([k,e])=>e.solo?[[k,0]]:G.clients.filter(p=>!p.inj&&(!e.if||e.if(p))).map(p=>[k,p.id]));
  if(!all.length)return;
  const [k,id]=pick(all);G.seen[k]=G.week;G.inbox.push({k,id,t:EVENTS[k].t(client(id))});
}
// form, and why it moved: p.why lists this week's changes, [reason, how much]
function shift(p,why,to){const d=to-p.form;p.form=to;if(Math.abs(d)>=.005)(p.why||(p.why=[])).push([why,r2(d)])}
function answer(i,j){
  const e=G.inbox[i],p=client(e.id);G.inbox.splice(i,1);if(!EVENTS[e.k].solo&&!p)return '事情已经过去了。';
  const was=p&&p.form,say=EVENTS[e.k].o[j][1](p);
  if(p&&p.form!==was){const to=p.form;p.form=was;shift(p,'信箱的事',to)}
  return say;
}

/* ---------- the week ---------- */
function goals(x){let n=0,p=Math.exp(-x),s=p,u=rng();while(u>s&&n<8){n++;p*=x/n;s+=p}return n}
const coachPick=(p,k)=>k==='young'&&p.age<=21?.5:k==='old'?p.age<=21?-.5:.2:k==='form'?(p.form-6.5)*.5:0;
// how often he gets on the pitch: his level counts for more than what was promised
const seat=(p,c,role,more=0)=>{const x=clamp(standing(p,c)*.6+role*.4+(p.age<=21?league(c).young:0)+fit(p,c)*.3+coachPick(p,c.coach)+more,0,3),a=[.12,.45,.85,.97],i=Math.min(2,Math.floor(x));return a[i]+(a[i+1]-a[i])*(x-i)};
const chance=p=>Math.max((p.starts||0)/ROUNDS,seat(p,club(p),p.role,(p.push>0?.8:0)-(p.settle>0?.4:0)));
// league games he still has to start under his contract; signed half way through a season, it is that much less
const due=p=>p.starts?Math.ceil(p.starts*(ROUNDS-(p.from||0))/ROUNDS):0,owed=p=>Math.max(0,due(p)-(p.got||0));
function score(H,A,neutral){const d=(H.str-A.str)/16;return [goals((neutral?1.3:1.45)*Math.exp(d)),goals((neutral?1.3:1.15)*Math.exp(-d))]}
function match(H,A){
  const [x,y]=score(H,A);
  H.pl++;A.pl++;H.gf+=x;H.ga+=y;A.gf+=y;A.ga+=x;H.pts+=x>y?3:x===y?1:0;A.pts+=y>x?3:x===y?1:0;return [x,y];
}
/* knock-outs: a cup in every country, and the play-offs for the last place in the first division.
   next: pairs still to play; played: rounds of ties [home, away, goals, goals, winner, 1 after penalties]; bye: clubs that join in the next round */
const CUP_WEEKS=[7,11,16,21,25],CUP_ROUNDS=['第一轮','十六强','八强','半决赛','决赛'],PLAY_ROUNDS=['附加赛半决赛','附加赛决赛'],cupName=l=>LEAGUES[l].name+'杯';
// what a man is paid for each round he plays and wins (in a country's cup, times how much money there is in its football); the agency gets its cut of it
const CUP_PRIZE=[1,2,3,5,8];
/* the best of each continent's leagues: how many clubs each sends, what a man is paid for a group game won and then for each round,
   the fame a win brings us, and how much being in it draws a player */
const CONT={
  euro:{name:'欧冠',from:{eng:3,esp:3,ger:3,ita:3,fra:2,ned:2},prize:[5,20,30,60],fame:6,pull:4},
  asia:{name:'亚冠',from:{sau:4,jpn:4,chn:4,mys:4},prize:[2,8,12,24],fame:4,pull:2},
};
const GROUP_WEEKS=[6,9,12],CONT_WEEKS=[14,19,24],CONT_ROUNDS=CUP_ROUNDS.slice(2),GROUP_DAYS=[[[0,1],[3,2]],[[2,0],[1,3]],[[0,3],[2,1]]];
const contOf=l=>CONT.euro.from[l]?'euro':'asia',inCont=c=>G[contOf(c.lg)].teams.includes(c.id),pull=c=>inCont(c)?CONT[contOf(c.lg)].pull:0;
const contTeams=(k,by)=>Object.entries(CONT[k].from).flatMap(([l,n])=>(by?table(l).sort(by):table(l)).slice(0,n).map(c=>c.id));
// four groups of four; dealt out country by country, so two clubs from one country are never in the same group. days: group games, like ties, with no winner after a draw
function makeCont(k,teams){
  const deal=shuffle(Object.keys(CONT[k].from)).flatMap(l=>shuffle(teams.filter(id=>G.clubs[id].lg===l))),K={teams,groups:[0,1,2,3].map(n=>deal.filter((_,i)=>i%4===n)),days:[],bye:[],next:[],played:[],won:null};
  K.next=groupDay(K);return K;
}
const inGroups=K=>!!K.groups&&K.days.length<GROUP_DAYS.length,groupDay=K=>K.groups.flatMap(g=>GROUP_DAYS[K.days.length].map(([h,a])=>[g[h],g[a]]));
// a group as it stands: points, then goal difference, then goals
const groupTable=(K,g)=>g.map(id=>{const r={id,pl:0,pts:0,gd:0,f:0};for(const [h,a,x,y] of K.days.flat())if(h===id||a===id){const d=h===id?x-y:y-x;r.pl++;r.gd+=d;r.f+=h===id?x:y;r.pts+=d>0?3:d?0:1}return r}).sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.f-a.f);
const pairs=ids=>ids.filter((_,i)=>i%2===0).map((h,i)=>[h,ids[i*2+1]]);
// all 24 clubs are in the cup, and the eight strongest skip the first round
function makeCups(){return Object.fromEntries(Object.keys(LEAGUES).map(l=>{const ids=G.clubs.filter(c=>c.lg===l).sort((a,b)=>b.str-a.str).map(c=>c.id);return [l,{bye:ids.slice(0,8),next:pairs(shuffle(ids.slice(8))),played:[],won:null}]}))}
// second against fifth and third against fourth, then a final
function startPlay(){G.play=Object.fromEntries(Object.keys(LEAGUES).map(l=>{const t=table(l,2).map(c=>c.id);return [l,{bye:[],next:[[t[1],t[4]],[t[2],t[3]]],played:[],won:null}]}))}
// plays the next round and draws the one after it. out of the groups, each winner meets the second of the group next to it
function advance(K){
  if(inGroups(K)){
    const day=K.next.map(([h,a])=>{const [x,y]=score(G.clubs[h],G.clubs[a]);return [h,a,x,y,x>y?h:x<y?a:null,0]});K.days.push(day);
    if(inGroups(K))K.next=groupDay(K);
    else{const t=K.groups.map(g=>groupTable(K,g).map(r=>r.id));K.next=t.map((g,i)=>[g[0],t[i^1][1]])}
    return day;
  }
  const ties=K.next.map(([h,a])=>{const [x,y]=score(G.clubs[h],G.clubs[a],K.next.length===1);return [h,a,x,y,x===y?pick([h,a]):x>y?h:a,x===y?1:0]}),through=ties.map(t=>t[4]);
  K.played.push(ties);
  if(through.length===1){K.won=through[0];K.next=[]}else{K.next=pairs(shuffle([...through,...K.bye]));K.bye=[]}
  return ties;
}
// what he has won, all told or in one season: it is written in his record
const honours=(p,s)=>p.log.filter(([,t,k=G.season])=>/赢得/.test(t)&&(!s||k===s)).map(x=>x[1].split('赢得')[1]);
// this week's knock-out games: each club's [goals for, against, opponent, round, prize], with the news and what a cup does for our men
function playKnockouts(){
  const cup=CUP_WEEKS.includes(G.week),groups=GROUP_WEEKS.includes(G.week),cont=groups||CONT_WEEKS.includes(G.week),out={},shocks=[],
    all=cont?{euro:G.euro,asia:G.asia}:cup?G.cups:G.play&&G.week>=LEAGUE_FROM+ROUNDS?G.play:{};
  for(const l in all){
    const K=all[l],C=cont&&CONT[l],n=K.played.length;if(!K.next.length||C&&inGroups(K)!==groups)continue;
    const name=C?C.name:cup?cupName(l):'',round=groups?`${name}小组赛第 ${K.days.length+1} 轮`:name?name+(C?CONT_ROUNDS:CUP_ROUNDS)[n]:LEAGUES[l].div[1]+PLAY_ROUNDS[n],prize=C?C.prize[groups?0:n+1]:cup?r1(CUP_PRIZE[n]*LEAGUES[l].goal):0,ties=advance(K),known=C||isOpen(l);
    for(const [h,a,x,y,w,pens] of ties){
      out[h]=[x,y,a,round,w===h?prize:0];out[a]=[y,x,h,round,w===a?prize:0];
      const H=G.clubs[h],A=G.clubs[a],W=G.clubs[w],ours=G.clients.filter(p=>p.club===h||p.club===a),t=`${round}：${H.name} ${x}:${y} ${A.name}${groups?'':`${pens?'，点球大战后':'，'}${W.name}${K.won===null?'晋级':name?'夺冠':'升级'}`}。`;
      if(ours.length)news(t,w===null?'':ours.some(p=>p.club===w)?'good':'bad');
      else if(K.won!==null&&known)news(t,'','world');
      else if(known&&W&&W.tier===2&&G.clubs[w===h?a:h].tier===1)shocks.push(t);
      if(name&&K.won!==null)for(const p of ours.filter(p=>p.club===w)){addTrust(p,(p.trait==='star'?10:6)+(C?6:0));addRep(C?C.fame:2);p.log.push([G.week,`随${W.name}赢得${name}`]);tie(p,'一起拿到冠军',2)}
    }
    if(groups&&!inGroups(K))for(const g of K.groups)groupTable(K,g).forEach((r,i)=>{if(G.clients.some(p=>p.club===r.id))news(`${G.clubs[r.id].name}${name}小组第 ${i+1}，${i<2?'晋级八强':'出局'}。`,i<2?'good':'bad')});
  }
  if(shocks.length)news('爆冷！'+pick(shocks),'','world');
  return out;
}
function playRound(){
  const r=G.week-LEAGUE_FROM,res=r<ROUNDS?{}:null;
  if(res)for(const f of G.fix)for(const [h,a] of f[r]){const [x,y]=match(G.clubs[h],G.clubs[a]);res[h]=[x,y,a];res[a]=[y,x,h]}
  const ko=playKnockouts();if(r===ROUNDS-1)startPlay();
  for(const p of G.clients){
    const c=club(p),hist=p.hist||(p.hist=[]),games=[res&&res[p.club],ko[p.club]].filter(Boolean);p.last=null;
    if(p.inj>0){p.inj=Math.max(0,p.inj-(lv('med')?2:1));p.last={inj:true};if(games.length)hist.push(0);continue}
    if(p.push>0)p.push--;if(p.settle>0)p.settle--;
    for(const [f,a,o,cup,prize] of games){
      // a knock-out game is a chance for those who sit out in the league, and sitting it out costs nobody anything
      // and a promised start has to be given while there are still games to give it in
      const on=rng()<(cup&&p.role<=1?Math.min(.9,chance(p)+.25):chance(p))||!cup&&owed(p)>=ROUNDS-r;
      if(on&&!cup)p.got=(p.got||0)+1;
      if(cup&&!on)continue;
      if(!cup||p.age<30)grow(p,on);hist.push(0);
      if(!on){p.last={bench:true};shift(p,'坐板凳',p.form+(6.3-p.form)*.15);if(p.role>=2)addTrust(p,p.trait==='ball'?-3:-2);continue}
      const g=Math.min(f,goals({GK:0,DF:.04,MF:.13,FW:.38}[p.pos]*Math.exp((p.ovr-c.str)/12)*Math.max(.4,f/1.3))),parts=[['实力差',(p.ovr-c.str)*.05],[f>a?'赢球':'输球',f>a?.4:f<a?-.3:0],['进球',g*.9],['状态',(p.form-6.5)*.25],['适应新国家',p.settle>0?-.4:0],['打法契合',fit(p,c)*.3]],
        sum=6.4+parts.reduce((s,x)=>s+x[1],0),n=clamp(r1(sum+(rng()-.5)*1.4),4,10);
      parts.push(['临场发挥',n-sum]);  // luck, and whatever the rounding took
      p.apps++;p.goals+=g;shift(p,`评分 ${n.toFixed(1)}`,clamp(p.form*.75+n*.25,5,9));p.last={n,g,f,a,o,cup,parts:parts.map(([k,v])=>[k,r2(v)]).filter(x=>x[1])};hist[hist.length-1]=n;if(n>=7.5)addTrust(p,1);
      if(f>a&&p.bonus){const x=r2(p.wage*p.bonus*p.rate/100);G.money=r2(G.money+x);G.income.cut=r2(G.income.cut+x)}
      if(prize){const x=Math.max(.1,r1(prize*p.rate/100));pay(-x);G.income.cup=r1(G.income.cup+x);news(`${p.name}拿到${cup}奖金 ${prize} 万，公司分到 ${x} 万。`,'good')}
      if(g<2&&n>=8.5)news(`${p.name}拿到 ${n} 分，是${c.name}全场最好的球员。`,'good');
      if(g>=2)news(`${p.name}梅开二度，${c.name} ${f}:${a} ${G.clubs[o].name}。`,'good');
    }
  }
  return res;
}
// ability: up to 24 he grows towards his best, and playing is what does it; from 25 to 29 only good form adds a little; from 30 it goes, faster every year
const fade=p=>p.age<30?0:r2(.05+.03*(p.age-30));
function grow(p,on){
  const good=league(club(p)).coach*(club(p).coach==='strict'?1.2:1);
  if(p.age>=30){p.ovr=p.pot=r2(p.ovr-fade(p));p.est=[p.ovr,p.ovr];return}
  p.ovr=Math.min(p.pot,r2(p.ovr+(p.age<=24?(p.pot-p.ovr)*(on?.017:.005)*clamp(p.form/6.5,.7,1.3)*(1+fit(p,club(p))*.15)*(1+lv('gym')*.15)*good:on&&p.form>=6.6?.15*good:0)));
}
// a bad injury takes some of it away; the young can win it back
function hurt(p){const n=p.age>=30?2:1;p.inj=6;p.ovr=r2(p.ovr-n);return n}
const mustAnswer=()=>G.inbox.length>0;
function nextWeek(){
  if(G.over||G.deal||G.auction||G.talk||mustAnswer())return false;
  for(const p of G.clients)p.why=[];
  const res=G.week>=LEAGUE_FROM?playRound():null;
  const cut=r2(G.clients.reduce((s,p)=>s+p.wage*p.rate/100,0));G.income.cut=r2(G.income.cut+cut);G.money=r1(G.money+cut-costs());
  for(const p of [...G.clients]){
    if(p.pledge&&p.pledge.k==='starter'&&p.last&&p.last.n&&chance(p)>=.8)keep(p,'starter');
    if(p.pledge&&G.week>=p.pledge.by){const k=p.pledge.k;p.pledge=null;addTrust(p,-28);addRep(-4);tie(p,'没有兑现承诺',-4);news(`你答应${p.name}「${PLEDGES[k].name}」，但没有做到。`,'bad')}
    // what wears on him week after week: a big cut, a thin wage, or simply not hearing from you
    addTrust(p,(p.rate>=12?-1.5:0)+(p.wage<fairWage(p)*.75?-1:0)+(p.trust>60?-1:0)+(club(p).coach==='friend'?1:club(p).coach==='strict'&&p.trait!=='ball'?-1:0)+(lv('home')&&p.trust<50+lv('home')*10?1:0));
    if(p.form<6.5)shift(p,'康复室',Math.min(6.5,p.form+lv('med')*.1));
    if(p.trust<12)drop(p,'');
  }
  if(G.money<BROKE){G.over='broke';return true}
  if(G.week>=WEEKS){G.over='season';return true}
  if(lv('press'))addRep(lv('press')*.3);openUp();world(res);G.week++;G.energy=ENERGY;if(G.week%4===1)fillPool(G);
  for(const x of G.later.filter(x=>x.w<=G.week)){pay(-x.n);news(x.t,'good')}G.later=G.later.filter(x=>x.w>G.week);
  for(const p of G.prospects.filter(p=>p.gone<=G.week)){const by=pick(RIVALS);take(by,p);news(`${p.name}跟${by}签约了。`,'','world')}
  G.prospects=G.prospects.filter(p=>p.gone>G.week);scoutsBack();
  const w=windowNow();
  if(w&&w[0]===G.week){rollNeeds();news(`${w[2]}开了，到第 ${w[1]} 周为止，沙特多开 ${LATE} 周。`,'','world')}
  for(const p of G.clients){p.suitors=p.suitors.filter(id=>windowNow(G.clubs[id].lg));if(!w)p.forced=false}
  if(w)askAround();
  lure();if(rng()<.5)rollEvent();if(G.week%4===1)ranking();
  return true;
}
// clubs come asking, more often for a man in form
function askAround(){
  for(const p of G.clients)if(!p.moved&&rng()<.3+(p.form-6.5)*.2+(p.buzz>=G.week?.35:0)+(club(p).fate==='down'?.25:0)){
    const c=pick(G.clubs.filter(c=>c.id!==p.club&&!barred(p,c)&&c.needs.includes(p.pos)&&standing(p,c)>=(isOpen(c.lg)?1:2)&&c.str>=club(p).str-4&&!p.suitors.includes(c.id)));
    if(c){p.suitors.push(c.id);news(`${divOf(c)}的${c.name}来问${p.name}的情况。`,'good')}
  }
}

/* ---------- the end of the season ---------- */
const TITLES=[[95,'金牌经纪人'],[70,'业内红人'],[46,'站稳脚跟'],[24,'刚刚入行'],[-1e9,'还在学习']];
// what the agency is worth: half of what went into the rooms still counts
const worth=()=>G.money+G.spent/2;
function verdict(){
  const grown=G.clients.reduce((s,p)=>s+value(p)-p.start,0),trust=G.clients.length?Math.round(G.clients.reduce((s,p)=>s+p.trust,0)/G.clients.length):0;
  const goal=LEAGUES[G.home].goal,score=Math.round(clamp((worth()-G.base)/goal,-20,70)*.5+clamp(grown/Math.sqrt(goal),-50,400)*.12+G.rep*.35+(G.clients.length?trust*.2:0));
  return {score,title:TITLES.find(([m])=>score>=m)[1],grown,trust};
}

/* ---------- the next season ---------- */
const RETIRE=35;
// a contract nobody talked about: his club keeps him for a year on its own terms, or lets him go and he takes what he can get
function runOut(p){
  const c=club(p),stays=standing(p,c)>0,all=stays?[]:G.clubs.filter(x=>x.id!==c.id&&!barred(p,x)&&standing(p,x)>0).sort((a,b)=>(b.lg===c.lg)-(a.lg===c.lg)||b.str-a.str),to=all[0]||c;
  p.club=to.id;Object.assign(p,{years:1,clause:0,exit:0,starts:0,bonus:0,sell:0,role:standing(p,to),wage:r2(fairWage(p)*.8)});const hurt=stays?-10:-16;addTrust(p,hurt);tie(p,'合同到期没人谈',-2);
  return {name:p.name,what:to===c?'自动续约 1 年':`被放走，去了${to.name}`,wage:p.wage,trust:hurt};
}
// up and down, on the final tables. fate is how last summer went for a club, and counts for the season after it
function upAndDown(){
  const go=G.clubs.map(going),said=[];
  G.clubs.forEach((c,i)=>{c.fate=go[i];if(c.fate){c.tier=c.fate==='up'?1:2;c.str+=c.fate==='up'?2:-2}});
  for(const l in LEAGUES)if(isOpen(l)||G.clients.some(p=>club(p).lg===l)){const [a,b]=LEAGUES[l].div,who=f=>G.clubs.filter(c=>c.lg===l&&c.fate===f).map(c=>c.name).join('、');said.push(`${who('up')}升上${a}，${who('down')}降到${b}。`)}
  return said;
}
// a man at a club that went down takes less, unless his contract lets him out; one that went up is glad he stayed
const DROP_PAY=.75;
function ride(p){
  const c=club(p);if(!c.fate)return null;
  const down=c.fate==='down',hurt=down?p.trait==='star'?-10:-5:5,cut=down&&!p.exit&&p.years>1;addTrust(p,hurt);if(!down)addRep(1);if(cut)p.wage=r2(p.wage*DROP_PAY);
  return {name:p.name,what:`${c.name}${down?'降级':'升级'}${cut?'，降薪 25%':down&&p.exit?'，可低价离队':''}`,wage:p.years>1?p.wage:0,trust:hurt};
}
// a league whose clubs went further in Europe or Asia than their strength promised gets better, and the other way round
// EXPECTED: knock-out rounds reached, strongest club first, as 400 played-out cups averaged
const MAX_LIFT=6,SWAY=1.5,EXPECTED={euro:[1.9,1.7,1.5,1.3,1.2,1.1,1,.9,.9,.8,.7,.7,.5,.4,.3,.1],asia:[2.4,2.1,1.7,1.6,1.5,1.3,1.2,.9,.7,.5,.5,.2,.2,.1,.1,0]};
function tides(){
  G.swing={};
  for(const k in CONT){
    const K=G[k],far=id=>K.played.reduce((n,r)=>n+(r.some(t=>t[4]===id)?1:0),K.played[0]&&K.played[0].some(t=>t[0]===id||t[1]===id)?1:0),order=[...K.teams].sort((a,b)=>G.clubs[b].str-G.clubs[a].str);
    for(const l in CONT[k].from){
      const a=order.map((id,i)=>[id,far(id)-(EXPECTED[k][i]||0)]).filter(([id])=>G.clubs[id].lg===l),x=lift(l),over=a.reduce((s,y)=>s+y[1],0)/(a.length||1);
      const n=clamp(x+clamp(Math.round(over*SWAY-x*.2+rng()*2-1),-2,2),-MAX_LIFT,MAX_LIFT);G.swing[l]=n-x;G.lift[l]=n;
    }
  }
}
// closes the books and opens the next season. returns what happened to your men over the summer
function nextSeason(){
  if(G.over!=='season')return null;
  const v=verdict(),said=[],end=G.week,back=x=>x-end;
  G.past.push({season:G.season,score:v.score,title:v.title,money:r1(worth()-G.base),rep:Math.floor(G.rep),n:G.clients.length,place:place()});
  const euro=contTeams('euro'),asia=contTeams('asia');tides();const moves=upAndDown();
  for(const c of G.clubs){
    const [top,low]=league(c).str;c.str=clamp(c.str+ri(-2,2)+G.swing[c.lg],low-1+lift(c.lg),top+1+lift(c.lg));for(const k in c.line)c.line[k]=clamp(c.line[k]+ri(-2,2),-4,4);
    if(rng()<.25){c.cname=genName(c.lg,new Set());c.coach=pick(Object.keys(COACHES));c.style=pick(Object.keys(STYLES))}
    Object.assign(c,{pts:0,gf:0,ga:0,pl:0,hot:undefined});
  }
  // the week starts again at 1, so everything that counts in weeks moves back with it
  for(const k in G.seen)G.seen[k]=back(G.seen[k]);for(const x of G.later)x.w=back(x.w);
  Object.assign(G,{over:'',week:1,calm:4,energy:ENERGY,leaked:0,news:[],prospects:[],inbox:[],income:{fee:0,cut:0,deal:0,cup:0},rep:r1(G.rep*.8)});
  for(const s of G.scouts)s.out=null;
  for(const p of [...G.clients]){
    p.log=p.log.map(x=>[x[0],x[1],x[2]||G.season]);p.log.push([end,`${p.age} 岁，能力 ${Math.floor(p.ovr)}，身价 ${value(p)} 万，${p.apps} 场 ${p.goals} 球`,G.season]);
    p.age++;
    if(p.age>=RETIRE){G.clients=G.clients.filter(x=>x!==p);said.push({name:p.name,what:`${p.age} 岁，退役`});addRep(1);continue}
    tie(p,'一起过完一季',3);
    for(const k in p.cool||{})p.cool[k]=back(p.cool[k]);if(p.pledge)p.pledge.by=back(p.pledge.by);if(p.signed)p.signed=back(p.signed);if(p.buzz)p.buzz=back(p.buzz);
    Object.assign(p,{caps:(p.caps||0)+p.apps,total:(p.total||0)+p.goals,apps:0,goals:0,hist:[],last:null,why:[],inj:0,settle:0,push:0,visited:0,got:0,from:0,rival:null,quiet:0,moved:false,forced:false,suitors:[]});
    shift(p,'休假',6.5+(p.form-6.5)*.5);
    const r=ride(p);if(r)said.push(r);if(--p.years<=0)said.push(runOut(p));
    p.ovr0=p.ovr;p.start=value(p);
  }
  for(const f of G.firms){f.size=clamp(f.size+ri(-8,8),40,195);f.rep=r1((f.rep+f.size/2)/2);f.own=Math.round((f.own+f.size/200*full())/2);f.got=[]}
  G.place=G.place0=place();
  G.season++;G.base=worth();G.fix=allFixtures();G.cups=makeCups();G.euro=makeCont('euro',euro);G.asia=makeCont('asia',asia);G.play=null;rollNeeds();fillPool(G);for(const k of ['youth','lower'])find(k,1);askAround();
  for(const x of said)news(`${x.name}：${x.what}${x.wage?`，周薪 ${x.wage} 万`:''}。`);
  const swung=Object.entries(G.swing).filter(x=>x[1]);if(swung.length)news(`联赛实力：${swung.map(([l,n])=>`${LEAGUES[l].name} ${n>0?'+':'−'}${Math.abs(n)}`).join('，')}。`,'','world');
  for(const t of moves)news(t,'','world');
  news(`第 ${G.season} 季开始了。夏季转会窗开到第 ${WINDOWS[0][1]} 周。`,'','world');
  return said;
}
