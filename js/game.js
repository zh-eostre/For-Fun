/* 金牌经纪人: numbers and rules. No page code here, so the tests can play it (ui.js draws it).
   Money is in 万 (wages: 万 a week). */
const KEY='football-agent-v1',WEEKS=26,LEAGUE_FROM=5,ENERGY=3,OFFICE=.8,MAX_CLIENTS=6,BROKE=-10;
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
// what each kind of boss minds more (above 1) or less: wage, agent's fee, a role above the player's level, contract years, a release clause
const BOSSES={
  rich:{name:'爱面子的富豪',a:{wage:.65,fee:.8,role:1.5,years:1,clause:1.5},tip:'钱好说，但最恨别人指挥他用谁，也不喜欢解约金。'},
  tight:{name:'精打细算',a:{wage:1.5,fee:1.3,role:.5,years:.8,clause:.7},tip:'每分钱都要算，但主力位置和解约金好商量。'},
  youth:{name:'长远打算',a:{wage:1,fee:1,role:.7,years:1.8,clause:1.5},tip:'想把人长期留住：年数要长，别提解约金。'},
  blunt:{name:'讨厌经纪人',a:{wage:.9,fee:2,role:1,years:1,clause:1},tip:'薪水可以谈，代理费拿多了马上翻脸。'}
};
const ITEM={wage:'周薪',fee:'代理费',role:'球队地位',years:'合同年数',clause:'解约金'};
const CLAUSES=['没有','高（身价两倍）','低（身价一点二倍）'];
const SCOUTS={
  youth:{name:'青年锦标赛',note:'16 到 18 岁，能力低，潜力看不准。',cost:0,age:[16,18],ovr:[48,57],room:[6,24],blur:7},
  lower:{name:'乙级联赛',note:'19 到 23 岁，马上能踢。',cost:1,age:[19,23],ovr:[57,67],room:[1,12],blur:4},
  camp:{name:'名校训练营',note:'17 到 20 岁，水平高，门票也贵。',cost:4,age:[17,20],ovr:[56,65],room:[8,20],blur:4}
};
const RIVALS=['鼎星体育','环球经纪','黄金脚公司'];
const CITY=['青岚','赤崖','白沙湾','雾港','星原','苍木','金穗','碧潭','风鸣','霜城','云岭','落日湾','铁砧','翠谷','银滩','月牙泉','黑石','红树林','晨曦','雷鸣谷','琥珀城','松涛','蓝鲸湾','紫霞'];
const NICK=['流星','铁骑','海鹰','石狮','南风','浪潮','猛虎','黑豹','雷霆','飞马','巨鳄','金鹰','烈火','白鲨','野牛','红隼','战象','疾风','银狼','火凤','苍龙','赤狐','冰熊','夜枭'];
const COLORS=['#B23A2E','#1F5F99','#C9822B','#2C6E49','#7A5C2E','#4B4B8F','#8C2F5A','#1E7F86','#5E7D2B','#3E5C76','#6B3F7A','#B5527A'];

let rng=Math.random,G=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[Math.floor(rng()*a.length)];
const shuffle=a=>a.map(x=>[rng(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
function genName(){
  const used=new Set([...G.clients,...G.prospects].map(p=>p.name));let n;
  do n=rng()<.7?CN_SUR[Math.floor(CN_SUR.length*rng()**1.6)]+(rng()<.3?pick(CN_GIV1):pick(CN_GIV2)):rng()<.5?pick(JP_SUR)+pick(JP_GIV):pick(CN_SUR)+pick(CN_GIV1);while(used.has(n));
  return n;
}

/* ---------- values ---------- */
// young players are judged partly on what they may become
const level=p=>p.age<=22?p.ovr*.8+p.pot*.2:p.ovr;
const value=p=>Math.max(5,Math.round((level(p)-35)**2/6*(p.age<=23?1.3:p.age<=30?1:.7)*(1+(p.form-6.5)*.12)));
const fairWage=p=>r2(.25*Math.exp((level(p)-55)/9)),fairFee=w=>Math.max(2,r1(w*10));
// where he'd stand in a club's squad on ability alone: 0 bench .. 3 key man
const standing=(p,c)=>{const d=p.ovr-c.str;return d>=4?3:d>=-2?2:d>=-7?1:0};
const club=p=>G.clubs[p.club],windowNow=()=>WINDOWS.find(([a,b])=>G.week>=a&&G.week<=b)||null;
const client=id=>G.clients.find(p=>p.id===id),prospect=id=>G.prospects.find(p=>p.id===id);
const news=(t,kind='')=>{G.news.unshift({w:G.week,t,kind});G.news.length=Math.min(G.news.length,40)};
const addRep=n=>{G.rep=clamp(r1(G.rep+n),0,100)},addTrust=(p,n)=>{p.trust=clamp(Math.round(p.trust+n),0,100)},addRel=(c,n)=>{c.rel=clamp(Math.round(c.rel+n),0,100)};
const spend=n=>{if(G.energy<n)return false;G.energy-=n;return true};
const TIRED='这周没精力了，先进入下一周';

/* ---------- a new agency ---------- */
function makePlayer(age,ovr,pot,clubs=G.clubs){
  const trait=pick(Object.keys(TRAITS)),near=clubs.filter(c=>c.str-ovr<14&&c.str-ovr>-5);
  const p={id:G.pid++,name:genName(),pos:pick(['GK','DF','DF','MF','MF','MF','FW','FW']),age,ovr,pot:Math.max(ovr,pot),trait,hint:pick(TRAITS[trait].hints),club:(near.length?pick(near):clubs[clubs.length-1]).id,
    trust:50,form:6.5,apps:0,goals:0,years:ri(1,3),clause:0,inj:0,suitors:[],log:[]};
  p.role=standing(p,club(p));p.wage=r2(fairWage(p)*(.55+rng()*.4));
  return p;
}
function newGame(){
  const c=shuffle(CITY),n=shuffle(NICK);
  G={v:1,week:1,money:20,rep:20,energy:ENERGY,pid:1,clients:[],prospects:[],inbox:[],news:[],seen:{},later:[],deal:null,talk:null,over:'',income:{fee:0,cut:0,deal:0},
    clubs:c.map((x,i)=>({id:i,name:x+n[i],div:i<12?0:1,color:COLORS[i%12],str:i<12?84-Math.round(i*1.25):69-Math.round((i-12)*1.1),boss:pick(Object.keys(BOSSES)),rel:ri(25,50),known:false,needs:[],pts:0,gf:0,ga:0,pl:0}))};
  rollNeeds();G.fix=[0,1].map(d=>fixtures(G.clubs.filter(c=>c.div===d).map(c=>c.id)));
  const p=makePlayer(19,ri(60,62),ri(75,79),G.clubs.slice(12,18));
  Object.assign(p,{rate:8,trust:65,years:1,wage:r2(fairWage(p)*.55),start:0});p.start=value(p);G.clients.push(p);
  // someone asks about him in the very first week: move him now, or get him a better deal where he is
  const first=G.clubs.filter(c=>c.id!==p.club&&standing(p,c)>=1&&standing(p,c)<=2&&c.str>club(p).str).sort((a,b)=>b.str-a.str)[0];
  if(first){if(!first.needs.includes(p.pos))first.needs.push(p.pos);p.suitors.push(first.id)}
  for(const k of ['youth','lower'])find(k,1);
  news(`你的公司开张了。第一位球员是${p.name}，合同只剩这个赛季，薪水也偏低。`);
  if(first)news(`${first.name}来问${p.name}的情况。`,'good');
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(G));return true}catch(e){return false}}
function load(){try{const g=JSON.parse(localStorage.getItem(KEY));return g&&g.v===1&&g.clubs&&g.clients?g:null}catch(e){return null}}
function rollNeeds(){for(const c of G.clubs)c.needs=shuffle(['DF','MF','FW',rng()<.5?'GK':'MF']).slice(0,2).filter((x,i,a)=>a.indexOf(x)===i)}
function fixtures(ids){
  const a=[...ids],n=a.length,half=[];
  for(let r=0;r<n-1;r++){half.push(Array.from({length:n/2},(_,i)=>r%2?[a[n-1-i],a[i]]:[a[i],a[n-1-i]]));a.splice(1,0,a.pop())}
  return [...half,...half.map(r=>r.map(([h,w])=>[w,h]))];
}
const table=d=>G.clubs.filter(c=>c.div===d).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);

/* ---------- finding players ---------- */
function find(k,n=2){
  const s=SCOUTS[k];
  for(let i=0;i<n;i++){
    const ovr=ri(...s.ovr),p=makePlayer(ri(...s.age),ovr,Math.min(90,ovr+ri(...s.room)));
    // what the scout believes: a range that holds the truth, not always in the middle
    const off=ri(-s.blur+1,s.blur-1);p.est=[p.pot+off-s.blur,p.pot+off+s.blur].map(x=>clamp(x,p.ovr,95));
    p.gone=G.week+ri(3,7);p.from=k;G.prospects.push(p);
  }
}
function scout(k){
  const s=SCOUTS[k];if(G.money<s.cost)return '钱不够';
  if(!spend(1))return TIRED;
  G.money=r1(G.money-s.cost);find(k);return '';
}
function watch(id){
  const p=prospect(id);if(p.watched)return '已经看得很清楚了';if(!spend(1))return TIRED;
  p.est=[Math.max(p.ovr,p.pot-1-ri(0,1)),Math.min(95,p.pot+1+ri(0,1))];p.watched=true;return '';
}
// signing talk: three things to say, then name a rate. G.talk is saved, so a reload can't undo a bad line
const signBar=(p,rate)=>Math.round(56+(rate-8)*3+Math.max(0,(p.est[0]+p.est[1])/2-70)*1.3);
function startTalk(id){
  const p=prospect(id);if(G.clients.length>=MAX_CLIENTS)return `公司最多带 ${MAX_CLIENTS} 位球员`;if(p.cold)return '他暂时不想再谈';if(!spend(1))return TIRED;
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
  Object.assign(p,{rate,trust:clamp(45+Math.round((T.mood-50)/2),40,75),start:value(p)});if(T.pledge)p.pledge={k:T.pledge,by:Math.min(WEEKS,G.week+PLEDGES[T.pledge].weeks)};
  G.clients.push(p);addRep(1);news(`${p.name}签约加入公司，抽成 ${rate}%。`,'good');
  return {ok:true,p};
}
function leaveTalk(){const p=prospect(G.talk.id);if(G.talk.said.length)p.cold=true;G.talk=null}

/* ---------- deals with clubs ----------
   the boss adds up what each term costs him in points (cost) and signs when that's within what he's willing to give (D.will).
   the player weighs the same terms his own way (liking) and signs when it isn't below zero */
function cost(D,t){
  const p=client(D.id),c=G.clubs[D.club],a=BOSSES[c.boss].a,s=standing(p,c),want=p.age<=23?4:p.age<=29?3:2;
  return {wage:a.wage*90*(t.wage/D.fair-1),fee:a.fee*10*(t.fee/fairFee(D.fair)),role:t.role>s?a.role*10*(t.role-s):-3*(s-t.role),years:a.years*4*Math.abs(t.years-want),clause:a.clause*[0,4,11][t.clause]};
}
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
function weigh(D,t){
  const p=client(D.id),c=G.clubs[D.club],T=TRAITS[p.trait],w=T.w,now=club(p),s=standing(p,c),ref=Math.max(p.wage*1.05,D.fair*.9);
  return {money:w.money*55*Math.log(t.wage/ref),play:w.play*8*(t.role-(p.trait==='ball'?Math.max(2,s):s)),club:c!==now?w.stage*(c.str-now.str)*.9+(T.move||0):0,
    tied:p.trait==='star'?[0,3,6][t.clause]-3*Math.max(0,t.years-3):0,fee:-6*Math.max(0,t.fee/fairFee(D.fair)-1.5),trust:(p.trust-50)/6+2};
}
const liking=(D,t)=>total(weigh(D,t));
const GRUMBLE={money:'薪水太低了',play:'这样我没什么机会上场',club:'我不太想去那家球会',tied:'绑太久了，又没有出路',fee:'你自己拿太多了吧',trust:'我还不太信得过你'};
const grumble=(D,t)=>GRUMBLE[Object.entries(weigh(D,t)).sort((a,b)=>a[1]-b[1])[0][0]];
// one transfer a season, and a fresh contract is left alone for a while (or the fees would never end)
const renewBar=(p,move)=>move?(p.moved?'他这个赛季已经转过会了':''):p.signed&&G.week-p.signed<12?'合同才刚签，过一阵子再谈':'';
function openDeal(id,to){
  const p=client(id),c=G.clubs[to??p.club],move=c.id!==p.club;
  if((p.cool||{})[c.id]>G.week)return `${c.name}还在气头上，过几周再谈`;
  const again=renewBar(p,move);if(again)return again;
  if(!move&&p.years>=3&&p.wage>fairWage(p)*.85)return '合同还长，薪水也合理，球会不肯重谈';
  if(move&&!windowNow())return '转会窗关着';
  if(move&&!p.suitors.includes(c.id))return '他们还没有兴趣';
  if(move){const q=price(p,c);if(q.bid<q.ask)return '两家球会的转会费还没谈拢'}
  if(!spend(1))return TIRED;
  const fair=fairWage(p),s=standing(p,c);
  G.deal={id,club:c.id,move,fair,will:8+(move?(c.needs.includes(p.pos)?10:2):4+s*3)+c.rel/8+(p.form-6.5)*4+rng()*8,patience:4,used:{},last:null,
    terms:{wage:r2(Math.max(fair,p.wage)),role:Math.max(1,s),years:3,fee:fairFee(fair),clause:0},lines:[['him',move?`${p.name}我们有兴趣。说吧，你要什么条件？`:`${p.name}的新合同？可以谈，你先开个价。`]]};
  return '';
}
// the boss's answer to an offer: signs, or says what hurts most (and, when it's close, the number that would do)
function offer(t){
  const D=G.deal,p=client(D.id),c=G.clubs[D.club],o=cost(D,t),gap=total(o)-D.will;D.terms={...t};D.last={...t};
  if(liking(D,t)<0)return 'refused';
  D.lines.push(['me',`周薪 ${t.wage} 万，${ROLES[t.role]}，${t.years} 年，代理费 ${t.fee} 万，解约金${CLAUSES[t.clause]}。`]);
  if(gap<=0){D.lines.push(['him',gap<-12?'没问题，现在就签！':'好，成交。']);sign(t,gap);return 'signed'}
  if(--D.patience<=0){breakOff('够了，不谈了。');return 'broken'}
  const worst=Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0],a=BOSSES[c.boss].a,near=gap<14;
  const fix=near&&worst==='wage'?t.wage-D.fair*gap/(a.wage*90):near&&worst==='fee'?t.fee-fairFee(D.fair)*gap/(a.fee*10):0;
  D.lines.push(['him',fix>0&&fix>=(worst==='wage'?D.fair*.6:0)?`差一点。${ITEM[worst]}降到 ${worst==='wage'?Math.floor(fix*100)/100:Math.floor(fix*10)/10} 万，我就签。`
    :{wage:near?'薪水再低一点就差不多了。':'这个薪水？我的队长都没这么多。',fee:near?'你的代理费，再让一点。':'代理费这么高，你是来抢钱的？',role:'谁上场由教练决定，你别替他答应。',years:'这个年数不对，我要的不是这样。',clause:'解约金？那我不是白白帮别人养人。'}[worst]]);
  return 'no';
}
const rivalsFor=D=>client(D.id).suitors.filter(x=>x!==D.club).length;
// each can be used once in a deal
const MOVES={
  bluff:{name:'放风声',note:D=>rivalsFor(D)?'真的有别的球会在问':'其实没人在问，可能被看穿'},
  favor:{name:'讲交情',note:D=>G.clubs[D.club].rel>=45?'对方让一步，用掉一些交情':'交情要 45 以上'},
  final:{name:'最后通牒',note:()=>'照上一个条件，要么签，要么散'}
};
function play(k){
  const D=G.deal,c=G.clubs[D.club];if(D.used[k])return '';
  if(k==='favor'&&c.rel<45)return '交情还不够';if(k==='final'&&!D.last)return '先开一次条件';
  D.used[k]=1;
  if(k==='bluff'){
    D.lines.push(['me','老实说，别家也在问他。']);
    if(rivalsFor(D)){D.will+=9;D.lines.push(['him','我也听说了。好吧，条件可以再谈。'])}
    else if(rng()<.45){D.patience--;addRel(c,-8);D.lines.push(['him','是吗？我刚问过，根本没有。别耍我。']);if(D.patience<=0)breakOff('到此为止。')}
    else{D.will+=7;D.lines.push(['him','……那我再考虑一下。'])}
  }else if(k==='favor'){D.will+=8;addRel(c,-12);D.lines.push(['me','看在我们的交情上，帮个忙。'],['him','就这一次。'])}
  else{
    D.lines.push(['me','这是最后的条件，今天不签就算了。']);const gap=total(cost(D,D.last))-D.will;
    if(gap<=7&&liking(D,D.last)>=0){D.lines.push(['him','……你赢了，签吧。']);addRel(c,-5);sign(D.last,gap)}else breakOff('那就算了，不送。');
  }
  return '';
}
function breakOff(t){
  const D=G.deal,p=client(D.id),c=G.clubs[D.club];D.lines.push(['him',t]);D.end='broken';c.known=true;
  (p.cool||(p.cool={}))[c.id]=G.week+5;p.suitors=p.suitors.filter(x=>x!==c.id);addRel(c,-6);addTrust(p,-8);
  news(`${p.name}和${c.name}谈崩了。`,'bad');
}
function sign(t,gap){
  const D=G.deal,p=client(D.id),c=G.clubs[D.club],like=liking(D,t),was=p.wage;
  D.end='signed';c.known=true;D.result={was,gap,like};
  Object.assign(p,{wage:t.wage,role:t.role,years:t.years,clause:[0,2,1.2][t.clause]&&Math.round(value(p)*[0,2,1.2][t.clause])});
  G.money=r1(G.money+t.fee);G.income.deal=r1(G.income.deal+t.fee);addTrust(p,clamp(like/2,0,12)+2);addRel(c,4);addRep(1+Math.max(0,(c.str-60)/8));
  p.log.push([G.week,D.move?`转会到${c.name}，周薪 ${t.wage} 万`:`和${c.name}续约，周薪 ${t.wage} 万`]);
  news(D.move?`${p.name}转会到${c.name}，周薪 ${t.wage} 万。`:`${p.name}和${c.name}续约 ${t.years} 年，周薪 ${t.wage} 万。`,'good');
  p.signed=G.week;
  if(D.move){p.club=c.id;p.moved=true;p.suitors=[];c.needs=c.needs.filter(x=>x!==p.pos);keep(p,'move')}
  if(t.wage>=was*1.15)keep(p,'raise');
}
const closeDeal=()=>{G.deal=null};
// what his club wants for him, and what the buyer will pay
function price(p,c){
  const v=value(p),ask=Math.round(v*(p.years<=1?.75:1.2)*(p.role===3?1.15:1)*(p.forced?.75:1));
  const taste=((p.id*31+c.id*17)%31-15)/100;  // each club rates each player a little differently, always the same way
  return {ask:p.clause?Math.min(ask,p.clause):ask,bid:Math.round(v*(.85+taste+(c.needs.includes(p.pos)?.25:0)+c.rel/300+(c.boss==='rich'?.25:0)+(c.div?0:.1)))};
}
// offering a client to a club
function pitchTo(id,cid){
  const p=client(id),c=G.clubs[cid];if(!windowNow())return '转会窗关着';if(p.moved)return renewBar(p,true);if(p.suitors.includes(cid))return '他们已经有兴趣了';if((p.cool||{})[cid]>G.week)return '他们暂时不想谈';
  if(!spend(1))return TIRED;
  const s=(c.needs.includes(p.pos)?40:0)+c.rel*.4+(level(p)-c.str+7)*4+(p.form-6.5)*10;
  if(s>40+rng()*20){p.suitors.push(cid);return ''}
  (p.cool||(p.cool={}))[cid]=G.week+4;
  return level(p)<c.str-7?`${c.name}：他的水平还不够。`:c.needs.includes(p.pos)?`${c.name}：我们再看看别人。`:`${c.name}：这个位置我们不缺人。`;
}
// going public to force a sale: cheaper for the buyer, and the club won't forget it
function force(id){const p=client(id);if(p.forced)return;p.forced=true;addRel(club(p),-20);addRep(-2);news(`${p.name}公开要求离队，${club(p).name}很不高兴。`,'bad')}
function ask(cid){const c=G.clubs[cid];if(c.known)return '';if(!spend(1))return TIRED;c.known=true;addRel(c,4);return ''}
function visit(id){const p=client(id);if(p.visited===G.week)return '这周已经见过了';if(!spend(1))return TIRED;p.visited=G.week;addTrust(p,p.trust<60?8:4);return ''}
// a promise kept, or not
function keep(p,k){if(p.pledge&&p.pledge.k===k){p.pledge=null;addTrust(p,12);addRep(2);news(`你兑现了对${p.name}的承诺：${PLEDGES[k].name}。`,'good')}}

/* ---------- things that come up ---------- */
// if: who it can happen to; each answer returns what came of it
const pay=n=>{G.money=r1(G.money-n)};
const EVENTS={
  boots:{if:p=>p.form>=6.6,t:p=>`两家球鞋品牌都想找${p.name}代言。`,o:[['大品牌，钱多但活动排满',p=>{const n=r1(2+value(p)*.02);pay(-n);p.form-=.5;return `公司分到 ${n} 万，但他跑活动跑得很累，状态下滑。`}],['小品牌，不影响训练',p=>{const n=r1(1+value(p)*.006);pay(-n);addTrust(p,4);return `公司分到 ${n} 万，他谢谢你没把他当摇钱树。`}]]},
  photo:{if:p=>p.age>=18,t:p=>`记者拍到${p.name}赛前一晚在夜店，明天就要登报。`,o:[['花 3 万买下照片',p=>{pay(3);addTrust(p,8);return '照片没有登出来。他发誓不会再犯。'}],['让他公开道歉',p=>{addTrust(p,-4);addRel(club(p),5);addRep(1);return '他很尴尬，不过球会欣赏你的处理。'}],['不管',p=>{addRel(club(p),-10);addRep(-2);p.form-=.4;return '报纸闹了三天，教练把他骂了一顿。'}]]},
  lonely:{if:p=>p.age<=21,t:p=>`${p.name}半夜打来，说一个人住很难受，想回家。`,o:[['出 2 万，接他妈妈过来住',p=>{pay(2);addTrust(p,p.trait==='home'||p.trait==='loyal'?16:9);p.form+=.3;return '妈妈煮的饭比什么都有用，他训练时又有笑容了。'}],['陪他聊到天亮',p=>{G.energy=Math.max(0,G.energy-1);addTrust(p,9);return '你这周少了 1 点精力，但他说，有你真好。'}],['告诉他职业球员都这样',p=>{addTrust(p,p.trait==='star'?2:-8);return p.trait==='star'?'他沉默了一会儿：「你说得对。」':'电话那头安静了很久，然后挂断了。'}]]},
  coach:{if:p=>p.last&&p.last.bench,t:p=>`${p.name}周末又坐板凳，他怀疑教练针对他。`,o:[['私下找教练谈',p=>{addRel(club(p),-5);if(rng()<.6){p.push=4;addTrust(p,6);return '教练答应接下来几场给他机会。'}addTrust(p,-2);return '教练说：「训练场上见。」没有改变。'}],['劝他用训练说话',p=>{const g=p.trait==='ball';addTrust(p,g?4:-3);p.form+=.2;return g?'他点点头，第二天最早到球场。':'他听了，但看得出来不服气。'}],['在媒体上施压',p=>{addRel(club(p),-15);addTrust(p,7);p.push=6;return '教练被迫让他上场，但球会记住你了。'}]]},
  parent:{t:p=>`${p.name}的爸爸想开餐馆，问你能不能借 4 万。`,o:[['借给他',p=>{pay(4);addTrust(p,14);if(rng()<.5)G.later.push({w:G.week+6,n:5,t:`${p.name}的爸爸餐馆生意很好，连本带利还了 5 万。`});return '他爸爸握着你的手，说你是自己人。'}],['婉拒，帮他写一份计划书',p=>{addTrust(p,rng()<.5?5:-3);return '他爸爸收下计划书，没有多说什么。'}]]},
  poach:{if:p=>p.trust<55&&p.ovr>=58,t:p=>`${pick(RIVALS)}约${p.name}吃饭，想把他挖走。`,o:[['抽成降到 5%',p=>{p.rate=5;addTrust(p,10);return '他决定留下来。'}],['告诉他你们一起走过的路',p=>{if(rng()*100<p.trust+20){addTrust(p,8);return '他笑了：「我只是去吃顿饭。」'}return drop(p,'他还是走了。「对不起，他们能给我更多。」')}],['收 5 万，放他走',p=>{pay(-5);return drop(p,'对方付了 5 万，他收拾东西离开了。')}]]},
  needle:{if:p=>p.apps>=2,t:p=>`${p.name}脚踝肿了。球会要他打止痛针，踢完周末的大战。`,o:[['听球会的',p=>{addRel(club(p),8);if(rng()<.5){p.inj=6;addTrust(p,-14);return '他倒在第 20 分钟，要休息 6 周。他没有怪你，只是不说话。'}addTrust(p,-2);return '运气不错，他踢完了全场。'}],['坚持让他休息',p=>{addRel(club(p),-6);p.inj=1;addTrust(p,10);return '他休息一周就好了。「你是第一个替我说话的人。」'}]]},
  tip:{solo:true,t:()=>'一位老球探想卖你一条消息：有个孩子，谁都还没发现。开价 3 万。',o:[['买',()=>{pay(3);find('camp',1);const p=G.prospects[G.prospects.length-1];p.est=[p.pot-1,p.pot+1];p.watched=true;return `他递来一张纸条：${p.name}，${p.age} 岁，${POS[p.pos]}。已经加进你的名单。`}],['不买',()=>'他耸耸肩，把纸条放回口袋。']]},
  favor:{if:p=>p.years<=2,t:p=>`${club(p).name}的老板请你喝茶：「劝${p.name}安分一点，别老想着加薪。我会记得的。」`,o:[['答应他',p=>{addRel(club(p),18);addTrust(p,-8);return '老板很满意。不过这件事传到了球员耳里。'}],['说你只替球员说话',p=>{addRel(club(p),-6);addTrust(p,8);return '老板冷笑一声。球员后来知道了，专门请你吃饭。'}]]},
  youth:{if:p=>p.age<=21&&p.form>=6.7,t:p=>`国家青年队想征召${p.name}，但他最近很累。`,o:[['去，机会难得',p=>{p.ovr+=1;p.pot=Math.max(p.pot,p.ovr);p.form-=.3;addRep(2);addTrust(p,p.trait==='star'?8:3);return '他穿上国家队球衣那张照片，上了头版。'}],['留下来休息',p=>{p.form+=.4;addTrust(p,p.trait==='star'?-8:3);return p.trait==='star'?'他看着电视里的比赛，一整晚没跟你说话。':'他好好睡了三天，状态回来了。'}]]},
  charity:{solo:true,t:()=>'一家报社想写你的专访，不过要花一整天。',o:[['接受',()=>{G.energy=Math.max(0,G.energy-1);addRep(4);return '报道登出来了，有人开始认得你的名字。'}],['没空',()=>'记者去找了你的对手。']]}
};
function drop(p,t){G.clients=G.clients.filter(x=>x!==p);addRep(-2);news(`${p.name}离开了公司。`,'bad');return t}
function rollEvent(){
  const all=Object.entries(EVENTS).filter(([k])=>!(G.seen[k]>G.week-9)).flatMap(([k,e])=>e.solo?[[k,0]]:G.clients.filter(p=>!p.inj&&(!e.if||e.if(p))).map(p=>[k,p.id]));
  if(!all.length)return;
  const [k,id]=pick(all);G.seen[k]=G.week;G.inbox.push({k,id,t:EVENTS[k].t(client(id))});
}
function answer(i,j){const e=G.inbox[i],p=client(e.id);G.inbox.splice(i,1);return !EVENTS[e.k].solo&&!p?'事情已经过去了。':EVENTS[e.k].o[j][1](p)}

/* ---------- the week ---------- */
function goals(x){let n=0,p=Math.exp(-x),s=p,u=rng();while(u>s&&n<8){n++;p*=x/n;s+=p}return n}
// how often he gets on the pitch: his level counts for more than what was promised
const chance=p=>{const x=clamp(standing(p,club(p))*.6+p.role*.4+(p.push>0?.8:0),0,3),a=[.12,.45,.85,.97],i=Math.min(2,Math.floor(x));return a[i]+(a[i+1]-a[i])*(x-i)};
function playRound(){
  const r=G.week-LEAGUE_FROM,res={};
  for(const f of G.fix)for(const [h,a] of f[r]){
    const H=G.clubs[h],A=G.clubs[a],d=(H.str-A.str)/16,x=goals(1.45*Math.exp(d)),y=goals(1.15*Math.exp(-d));
    H.pl++;A.pl++;H.gf+=x;H.ga+=y;A.gf+=y;A.ga+=x;H.pts+=x>y?3:x===y?1:0;A.pts+=y>x?3:x===y?1:0;res[h]=[x,y,a];res[a]=[y,x,h];
  }
  for(const p of G.clients){
    const [f,a,o]=res[p.club],c=club(p);p.last=null;
    if(p.inj>0){p.inj--;p.last={inj:true};continue}
    if(p.push>0)p.push--;
    const on=rng()<chance(p);grow(p,on);
    if(!on){p.last={bench:true};p.form+=(6.3-p.form)*.15;if(p.role>=2)addTrust(p,p.trait==='ball'?-3:-2);continue}
    const g=Math.min(f,goals({GK:0,DF:.04,MF:.13,FW:.38}[p.pos]*Math.exp((p.ovr-c.str)/12)*Math.max(.4,f/1.3))),n=clamp(r1(6.4+(p.ovr-c.str)*.05+(f>a?.4:f<a?-.3:0)+g*.9+(rng()-.5)*1.4+(p.form-6.5)*.25),4,10);
    p.apps++;p.goals+=g;p.form=clamp(p.form*.75+n*.25,5,9);p.last={n,g,f,a,o};if(n>=7.5)addTrust(p,1);
    if(g>=2)news(`${p.name}梅开二度，${c.name} ${f}:${a} ${G.clubs[o].name}。`,'good');
  }
}
// playing is what makes the young better
function grow(p,on){if(p.age<=24)p.ovr=Math.min(p.pot,r2(p.ovr+(p.pot-p.ovr)*(on?.017:.005)*clamp(p.form/6.5,.7,1.3)))}
const mustAnswer=()=>G.inbox.length>0;
function nextWeek(){
  if(G.over||G.deal||G.talk||mustAnswer())return false;
  if(G.week>=LEAGUE_FROM)playRound();
  const cut=r2(G.clients.reduce((s,p)=>s+p.wage*p.rate/100,0));G.income.cut=r2(G.income.cut+cut);G.money=r1(G.money+cut-OFFICE);
  for(const p of [...G.clients]){
    if(p.pledge&&p.pledge.k==='starter'&&p.last&&p.last.n&&chance(p)>=.8)keep(p,'starter');
    if(p.pledge&&G.week>=p.pledge.by){const k=p.pledge.k;p.pledge=null;addTrust(p,-28);addRep(-4);news(`你答应${p.name}「${PLEDGES[k].name}」，但没有做到。`,'bad')}
    // what wears on him week after week: a big cut, a thin wage, or simply not hearing from you
    addTrust(p,(p.rate>=12?-1.5:0)+(p.wage<fairWage(p)*.75?-1:0)+(p.trust>60?-1:0));
    if(p.trust<12)drop(p,'');
  }
  if(G.money<BROKE){G.over='broke';return true}
  if(G.week>=WEEKS){G.over='season';return true}
  G.week++;G.energy=ENERGY;
  for(const x of G.later.filter(x=>x.w<=G.week)){pay(-x.n);news(x.t,'good')}G.later=G.later.filter(x=>x.w>G.week);
  for(const p of G.prospects.filter(p=>p.gone<=G.week))news(`${p.name}跟${pick(RIVALS)}签约了。`);
  G.prospects=G.prospects.filter(p=>p.gone>G.week);
  const w=windowNow();
  if(w&&w[0]===G.week){rollNeeds();news(`${w[2]}开了，到第 ${w[1]} 周为止。`)}
  if(w)for(const p of G.clients)if(!p.moved&&rng()<.3+(p.form-6.5)*.2){
    const c=pick(G.clubs.filter(c=>c.id!==p.club&&c.needs.includes(p.pos)&&standing(p,c)>=1&&standing(p,c)<=3&&c.str>=club(p).str-4&&!p.suitors.includes(c.id)));
    if(c){p.suitors.push(c.id);news(`${c.name}来问${p.name}的情况。`,'good')}
  }
  if(!w)for(const p of G.clients){p.suitors=[];p.forced=false}
  if(rng()<.5)rollEvent();
  return true;
}

/* ---------- the end of the season ---------- */
const TITLES=[[85,'金牌经纪人'],[62,'业内红人'],[42,'站稳脚跟'],[22,'刚刚入行'],[-1e9,'还在学习']];
function verdict(){
  const grown=G.clients.reduce((s,p)=>s+value(p)-p.start,0),trust=G.clients.length?Math.round(G.clients.reduce((s,p)=>s+p.trust,0)/G.clients.length):0;
  const score=Math.round(clamp(G.money-20,-20,60)*.6+clamp(grown,-50,400)*.08+G.rep*.35+(G.clients.length?trust*.15:0));
  return {score,title:TITLES.find(([m])=>score>=m)[1],grown,trust};
}
