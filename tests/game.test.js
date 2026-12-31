// Plays whole weeks with bots and checks the rules. Usage: node tests/game.test.js
const fs=require('fs'),vm=require('vm'),path=require('path');
const store={},ctx={console,Math,JSON,Object,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/game.js'),'utf8')+fs.readFileSync(path.join(__dirname,'../js/settings.js'),'utf8').replace(/^applySet\(\);$/m,'')+`
let failed=0;const ok=(c,m)=>{if(!c)failed++;console.log((c?'PASS ':'FAIL ')+m)};
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const run=(s,step=.1)=>{for(let i=0;i<s/step;i++)tick(step)};

/* rules */
rng=seeded(5);G=newGame();
S().plan={cha:0,chuan:5,fen:0};openStall();N.next=1e9;
cook('chuan');ok(take(0)==='还没熟'&&N.stock.chuan===4,'cooking uses one portion and cannot be picked up raw');
run(5.2);take(0);ok(N.hand&&N.hand.d==='chuan','ready food is picked up');
N.q[0]={id:1,type:'student',d:'chuan',chili:true,wait:30,max:30};chili();serve(0);
ok(N.got===13+3&&S().rep===31&&!N.hand,'the right order pays the price and a tip, and spreads the word');
cook('chuan');run(5.2);take(0);N.q[0]={id:2,type:'student',d:'chuan',chili:true,wait:30,max:30};const g0=N.got;serve(0);
ok(N.got-g0===7&&N.wrong===1&&S().rep===30,'the wrong spice pays half and costs reputation');
cook('chuan');run(5.2);take(0);N.q[0]={id:3,type:'student',d:'fen',chili:false,wait:30,max:30};ok(/要的是炒粉/.test(serve(0))&&N.hand,'the wrong dish is refused and stays in hand');
trash();N.q[0]=null;cook('chuan');run(12.5);ok(panState(N.pans[0])==='burnt'&&N.burnt===1,'food left too long burns');take(0);ok(!N.pans[0],'a burnt pan is scraped out');
N.q[1]={id:4,type:'office',d:'chuan',chili:false,wait:.5,max:20};run(1);ok(!N.q[1]&&N.lost===1&&S().rep===27,'a guest kept too long leaves angry');
N.q[1]={id:5,type:'office',d:'chuan',chili:false,wait:20,max:20};cook('chuan');run(13);ok(N.done&&N.lost===1&&G.phase==='result','the last portion burnt: the guest leaves without a grudge and the stall closes');
G.money=3;nextDay();ok(G.money===40&&G.lent&&planCost()<=G.money,'nearly broke: lent enough to open again');
G=newGame();ok(setPlan('wan',2)!==''&&setPlan('fen',40)!==''&&planCost()<=G.money,'no unknown dishes, no overspending');
G.money=500;learn('tofu');ok(setPlan('tofu',3)!=='','a fourth dish needs the longer board');upgrade('board');ok(setPlan('tofu',3)===''&&!upgrade('board'),'and fits with it; the board is bought once');
G.money=95;S().plan={chuan:20};upgrade('stove');ok(planCost()<=G.money&&G.money===5,'buying an upgrade trims the shopping list to what is left');
save();const copy=JSON.stringify(G);ok(JSON.stringify(load())===copy,'a save loads back the same');
localStorage.setItem(KEY,'{broken');ok(load()===null,'a broken save is ignored');

G=newGame();openStall();rep(9);leaveNight();ok(S().rep===30&&G.phase==='prep'&&!N,'leaving a night undoes its reputation');
rng=seeded(5);openStall();arrive();const w1=N.q[0].max;patience=1.4;rng=seeded(5);openStall();arrive();ok(Math.abs(N.q[0].max-w1*1.4)<1e-9,'the easy pace makes guests wait longer');patience=1;N=null;

G=newGame();S().plan={chuan:30};G.money=500;openStall();N.next=1e9;
const feed=(chili=false)=>{N.hand={d:'chuan',chili};N.q[0]={id:9,type:'elder',d:'chuan',chili:false,wait:32,max:32};serve(0)};
for(let i=0;i<5;i++)feed();ok(N.combo===5&&!N.rush,'five right in a row: nearly there');feed(true);ok(N.combo===0&&N.charge===0&&N.best===5,'a mistake ends the streak');
for(let i=0;i<6;i++)feed();ok(N.rush===RUSH.sec&&N.rushes===1&&goalState().done,'six in a row start a rush, and meet the first goal');
{const a=N.tips;feed();ok(N.tips-a===Math.round(13*.25*2),'tips are doubled in a rush')}
cook('chuan');run(3.4);ok(panState(N.pans[0])==='ready','and cooking is half as fast again');run(6.5);ok(panState(N.pans[0])==='ready','but food keeps as long as ever');run(3);ok(!N.rush,'the rush ends');
G.goal={k:'nolost',n:0,pay:40};ok(goalState().done,'a clean night so far');N.lost=1;ok(goalState().lost&&!goalState().done,'one guest lost breaks that goal');
N.lost=0;{const m=G.money,p=N.got-N.cost;closeStall();ok(G.money===m+p+40&&G.last.reports[0].goal.ok,'the reward is paid at closing')}
{const seen=new Set();rng=seeded(3);for(let i=0;i<200;i++){G.night=1+i%7;const was=G.goal.k;newGoal();if(G.goal.k===was||!(G.goal.pay>0)||/undefined|NaN/.test(goalText())||!GOALS[G.goal.k].clean&&!(G.goal.n>0))throw new Error('bad goal '+JSON.stringify(G.goal));seen.add(G.goal.k)}ok(seen.size===7,'every goal comes up, never the same twice running')}
{const old=newGame();Object.assign(old,old.stalls[0]);for(const k of ['stalls','at','staff','jobs','permits'])delete old[k];delete old.goal;localStorage.setItem(KEY,JSON.stringify(old));ok(goalText(load().goal),'a save from before goals gets one')}
G=newGame();G.money=1000;ok(levelUp('chuan')&&priceOf('chuan')===15&&cookOf('chuan')<5&&G.money===800,'a level costs money and makes a dish dearer and faster');G.money=1e4;while(levelUp('chuan'));ok(levelOf('chuan')===LEVEL.max&&levelCost('chuan')===undefined,'up to the top and no further');G=newGame();G.money=1000;
{const m=G.money;ok(toggleBoost('music')===''&&G.money===m&&nightCost()===planCost()+30,'a boost is only paid for on opening');toggleBoost('snack');toggleBoost('helper');openStall();ok(N.extra===90&&N.cost===planCost()+90,'and counted in the night')}
rng=seeded(5);arrive();ok(Math.abs(N.q[0].max-GUESTS[N.q[0].type].wait*1.25)<1e-9,'snacks make guests wait longer');N.q[0]=null;N.next=1e9;cook('chuan');run(20);ok(panState(N.pans[0])==='ready'&&!N.burnt,'the helper keeps food from burning');take(0);for(let i=0;i<3;i++){N.hand={d:'chuan',chili:false};N.q[0]={id:9,type:'elder',d:'chuan',chili:false,wait:9,max:32};serve(0)}ok(N.rush>0,'with music three in a row start a rush');
G.phase='result';G.money=60;nextDay();ok(!Object.keys(S().boost).length,'boosts are gone the next day');
G.money=90;S().plan={chuan:5};toggleBoost('music');upgrade('stool');ok(!S().boost.music&&nightCost()<=G.money,'buying something else drops boosts that no longer fit');
G=newGame({total:900,week:2});G.night=7;G.total=1000;G.lv.fen=2;S().up.stove=1;openStall();N.got=200;closeStall();{const m=G.money,t=G.total;ok(G.phase==='end'&&G.last.record&&G.best.total===t,'a better week is a new record');nextDay();ok(G.week===2&&G.night===1&&G.total===0&&G.money===m&&G.lv.fen===2&&S().up.stove===1&&weekWait()<1,'the stall goes on into week 2 with everything kept')}
{const old=newGame();Object.assign(old,old.stalls[0]);for(const k of ['stalls','at','staff','jobs','permits'])delete old[k];for(const k of ['week','best','lv','boost'])delete old[k];old.phase='end';old.night=7;old.total=2000;localStorage.setItem(KEY,JSON.stringify(old));G=load();nextDay();ok(G.week===2&&G.best.total===2000&&expected()>0,'a finished week from before this version can go on')}
/* staff and stalls */
rng=seeded(5);G=newGame();G.money=5000;ok(!openStall(true)===false&&N.auto,'a stall can open without you');N=null;
newJobs(G);ok(G.jobs.length===2,'two people look for work');{const [a,b]=G.jobs.map(p=>p.name),m=G.money,fee=feeOf(G.jobs[0]);hire(a);ok(G.staff[0].at===0&&G.money===m-fee&&G.jobs.length===1,'hiring costs a fee and puts them at this stall');hire(b);
ok(buyStall()&&!buyStall()&&!opening()[1],'the second stall is bought once and stays shut without staff');ok(assign(b,1)===''&&opening()[1]&&S()===G.stalls[0],'and opens with someone there');
newJobs(G);hire(G.jobs[0].name);newJobs(G);hire(G.jobs[0].name);ok(G.staff.length===4&&G.staff.every(p=>p.at===0||p.at===1)||G.staff.some(p=>p.at===-1),'no more than two to a stall');newJobs(G);ok(hire(G.jobs[0].name)!=='','and four in all');
for(const p of G.staff)p.at=-1;assign(b,1);attend(-1);const m2=G.money,r1=G.stalls[0].rep;ok(openNight()&&G.phase==='result'&&G.last.reports.length===1&&G.last.reports[0].i===1&&G.last.reports[0].served>0,'you can stay away: only the staffed stall opens');
const r=G.last.reports[0];ok(G.money===m2+r.got-r.cost-r.extra-r.wages-r.rent&&r.rent>0&&r.profit===G.last.profit&&r.wages===wageOf({...G.staff.find(p=>p.name===b)}),'its takings, costs and wages all reach the till');ok(G.stalls[0].rep===r1&&G.staff.find(p=>p.name===b).xp===1&&G.staff[0].xp===0,'the closed stall is untouched, and only those who worked learn');
nextDay();attend(1);G.stalls[1].plan={cha:1};attend(-1);ok(G.stalls[1].plan.cha!==1&&per(i=>i===1&&planCost())[1]>10,'staff shop for a stall handed over to them');G.staff.find(p=>p.name===b).xp=99;const sum=()=>G.staff.reduce((s,p)=>s+p.hand+p.care,0),was=sum();openNight();ok(sum()===was+1&&G.last.grew[0][0]===b,'enough nights of work make them better');
save();ok(JSON.stringify(load())===JSON.stringify(G),'staff and stalls are saved');nextDay();attend(0);fire(b);openNight();ok(cur===0&&!N.auto&&!N.done,'going back to your own stall plays the night live');rep(9);leaveNight();ok(G.stalls[0].rep===r1,'and it can still be left')}
{rng=seeded(9);G=newGame();G.money=900;newJobs(G);const p=G.jobs[0];p.care=5;hire(p.name);G.staff[0].job='serve';openStall();N.next=1e9;N.q[0]={id:1,type:'elder',d:'chuan',chili:true,wait:30,max:32};run(8);ok(N.pans.every(p=>!p)&&N.served===0,'someone serving does not cook');cook('chuan');run(16);ok(N.served===1&&!N.hand&&!N.wrong,'but brings out what you cooked, seasoned right');
N=null;G.staff[0].job='cook';openStall();N.next=1e9;N.q[0]={id:1,type:'elder',d:'chuan',chili:true,wait:30,max:32};run(9);ok(panState(N.pans[0])==='ready'&&!N.served,'someone cooking leaves the serving to you');N=null}
{const old=newGame();Object.assign(old,old.stalls[0],{rep:77,phase:'result',last:{night:1,got:9,tips:0,cost:1,profit:8,served:1,lost:0,wrong:0,burnt:0,rep:0,left:[]}});old.up.stove=2;for(const k of ['stalls','at','staff','jobs','permits'])delete old[k];localStorage.setItem(KEY,JSON.stringify(old));G=load();ok(S().rep===77&&S().up.stove===2&&G.last.reports[0].got===9&&G.jobs.length===2&&G.rep===undefined,'a save from before staff keeps its stall');nextDay();ok(openNight(),'and plays on')}
/* the map, prices and the market */
{rng=seeded(4);G=newGame();G.money=3000;S().rep=80;const e0=expected();ok(moveTo('river')!==''&&getPermit('river')&&!getPermit('river')&&moveTo('river')===''&&S().rep===48,'a place needs a permit, bought once; some of our name comes along');
rep(-10);moveTo('street');ok(S().rep===80&&(moveTo('river'),S().rep===38),'each place keeps its own opinion of us');
ok(tonight().mix.tourist>tonight().mix.student&&expected()!==e0,'and has its own crowd');G.night=6;const w=tonight().busy;G.night=3;ok(w>tonight().busy*1.3,'busier at the weekend by the river');
buyStall();cur=1;ok(S().place==='street'&&moveTo('river')!=='','two stalls never share a place');cur=0}
{G=newGame();const p=priceOf('fen'),e=expected();setTag(3);ok(priceOf('fen')===Math.round(p*1.3)&&expected()<e*.7,'high prices turn away those who mind');setTag(0);ok(expected()>e,'low ones draw more');
setTag(3);openStall();N.next=1e9;const r=S().rep,s=t=>{N.hand={d:'fen',chili:false};N.q[0]={id:1,type:t,d:'fen',chili:false,wait:9,max:18};serve(0)};s('student');ok(S().rep===r&&N.served===1,'a guest who finds it dear spreads no good word');N=null}
{rng=seeded(8);G=newGame();G.money=1000;G.market={cha:.5,chuan:2};ok(costOf('chuan')===8&&costOf('cha')===2&&planCost()===8+48+20,'ingredients follow the market');
ok(stockUp('cha',5)!==''&&buyFridge()&&stockUp('cha',20)===''&&G.cold.cha===15&&G.total===-30&&coldRoom()===0,'the fridge holds so much, and what goes in is paid for today');
ok(planCost()===48+20&&useCold('cha')===4,'the shopping list uses the fridge first');G.cold={cha:15};G.money=2000;
buyStall();cur=1;S().plan={cha:14};ok(useCold('cha')===11,'stalls share it, first come first served');cur=0;G.stalls.pop();
openStall();N.next=1e9;N.stock={cha:1,chuan:2,fen:0};G.cold={cha:12};N.t=NIGHT_SEC;const paid=N.cost;tick(.1);ok(G.phase==='result'&&G.cold.cha===9&&G.cold.chuan===2&&G.last.kept.cha===1&&!G.last.reports[0].left.length&&paid===68,'at closing the used portions leave the fridge and leftovers go in');
G.fridge=0;G.cold={};nextDay();G.soon.fen=1.23;G.phase='result';nextDay();ok(G.market.fen===1.23,'tomorrow comes as forecast')}
applySet=()=>{};
ok(bind('chili','C')===''&&SET.binds.chili==='C','a free key is simply taken');
ok(bind('pan0','A')==='seat0'&&SET.binds.seat0==='Q'&&new Set(Object.values(SET.binds)).size===16,'a key in use changes places, so no key does two things');
ok(keyOf({key:'q',code:'KeyQ'})==='Q'&&keyOf({key:'Process',code:'KeyQ'})==='Q'&&keyOf({key:'ArrowUp'})==='↑'&&!keyOf({key:' ',code:'Space'})&&!keyOf({key:'Enter',code:'Enter'}),'letters (with an input method on too) and arrows can be used, Space and Enter not');

/* bots: one action every 'pace' seconds; careful = seasons properly. WEEKS weeks in a row, spending as they go */
const WEEKS=4;
function play(seed,pace,careful){
  rng=seeded(seed);G=newGame();const weeks=[];let nights=[];
  while(true){
    const spare=c=>c!=null&&G.money>=c+90+25*Math.min(dayNo(),12);
    for(const k of ['tofu','oyster','wan'])if(!G.own.includes(k)&&spare(DISHES[k].unlock))learn(k);
    for(const k of ['stove','board','sign','stool','warmer'])if(spare(upCost(k)))upgrade(k);
    if(Object.keys(UPGRADES).every(k=>upCost(k)==null))for(const d of ['wan','oyster','tofu','fen','chuan','cha'])while(G.own.includes(d)&&spare(levelCost(d)))levelUp(d);
    // the map: a permit when there's money to spare, then the best place and price for tonight
    if(TOWNIE){
      for(const p of Object.keys(PLACES))if(!G.permits.includes(p)&&spare(PLACES[p].permit*1.3))getPermit(p);
      if(spare(FRIDGE.cost[G.fridge]))buyFridge();
    }
    const settle=cap=>{let top=null;for(const p of G.permits){if(p!==S().place&&moveTo(p))continue;for(const k of [0,1,2,3]){S().tag=k;const m=Object.entries(tonight().mix),n=m.reduce((s,[t,w])=>s+w*stays(t),0),tip=m.reduce((s,[t,w])=>s+w*stays(t)/n*GUESTS[t].tip,0),v=Math.min(expected(),cap)*20*(1+.12*G.week)*priceF()*(1+tip)-rentOf(p)+(S().rep<70&&priceF()<=1?40:0);if(!top||v>top.v)top={v,p,k}}}
      if(top.p!==S().place)moveTo(top.p);S().tag=top.k;spots[top.p]=(spots[top.p]||0)+1;tags[top.k]=(tags[top.k]||0)+1};
    if(TOWNIE)settle(40/Math.max(1,pace));
    if(HIRING&&G.week>=1){
      if(G.stalls.length<2&&G.money>=STALLS[1].cost+500)buyStall();
      while(G.staff.length<(G.stalls.length>1?3:1)&&G.jobs.length){const p=[...G.jobs].sort((a,b)=>b.hand+b.care-a.hand-a.care)[0];if(!spare(feeOf(p)))break;hire(p.name)}
      G.staff.forEach((p,i)=>assign(p.name,i===0||G.stalls.length<2?0:1));
      if(G.stalls[1]){cur=1;for(const k of ['stove','board','sign','stool','warmer'])if(spare(upCost(k)))upgrade(k);if(TOWNIE)settle(24);autoPlan();cur=0}
    }
    for(const k of BOOSTING)if(G.money>=300+boostCost(k))toggleBoost(k);
    G.at=0;autoPlan();if(AWAY&&G.staff.length)attend(-1);
    if(!openNight())throw new Error('cannot open: '+JSON.stringify(G));
    let wait=0,guard=0;
    while(G.at===0&&!N.done&&guard++<5000){
      tick(.1);wait-=.1;if(wait>0||N.done)continue;
      const q=N.q.map((c,i)=>c&&{...c,i}).filter(Boolean).sort((a,b)=>a.wait-b.wait);let did=true;
      const burnt=N.pans.findIndex(p=>panState(p)==='burnt'),ready=N.pans.findIndex(p=>panState(p)==='ready'&&q.some(c=>c.d===p.d));
      const want=q.find(c=>inWork(c.d)<q.filter(x=>x.d===c.d).length&&N.stock[c.d]>0);
      if(N.hand){const c=q.find(c=>c.d===N.hand.d);if(!c)trash();else if(careful&&c.chili!==N.hand.chili)chili();else serve(c.i)}
      else if(burnt>=0)take(burnt);else if(ready>=0)take(ready);else if(want&&N.pans.includes(null))cook(want.d);else did=false;
      if(did)wait=pace;
      if([G.money,S().rep,N.got].some(x=>!isFinite(x)))throw new Error('NaN');
    }
    if(G.at===0&&!N.done)throw new Error('the night never ends');
    nights.push({...G.last.reports[0],profit:G.last.profit,auto:G.last.reports.filter(r=>r.auto).reduce((s,r)=>s+r.profit,0),wages:G.last.reports.reduce((s,r)=>s+r.wages,0),rent:G.last.reports.reduce((s,r)=>s+r.rent,0),k:G.goal.k});
    if(G.phase==='end'){weeks.push({total:G.total,money:G.money,rank:rank(G.total),nights});nights=[];if(G.week>=WEEKS)return weeks}
    nextDay();
  }
}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
let BOOSTING=['fine','snack'],HIRING=false,AWAY=false,TOWNIE=false,spots={},tags={};
function bot(pace,c){
  spots={};tags={};
  const g=Array.from({length:12},(_,i)=>play(i*97+11,pace,c));
  console.log('  pace '+pace+(c?'':' careless')+', boosts: '+(BOOSTING.join(' ')||'none')+(HIRING?', hiring':'')+(AWAY?', never there':'')+(TOWNIE?', using the map':''));
  for(let w=0;w<WEEKS;w++){const x=g.map(r=>r[w]),n=x.flatMap(r=>r.nights),sum=k=>avg(n.map(r=>r[k])),ranks={};x.forEach(r=>ranks[r.rank]=(ranks[r.rank]||0)+1);
    console.log('    week '+(w+1)+': profit '+avg(x.map(r=>r.total))+', money left '+avg(x.map(r=>r.money))+', a night: served '+sum('served')+' lost '+sum('lost')+' rushes '+sum('rushes')+' boosts ¥'+sum('extra')+' wages ¥'+sum('wages')+' rent ¥'+sum('rent')+' food ¥'+sum('cost')+' other stall ¥'+sum('auto')+', goals '+avg(n.map(r=>r.goal&&r.goal.ok?100:0))+'%, '+JSON.stringify(ranks))}
  if(TOWNIE)console.log('    places '+JSON.stringify(spots)+' prices '+JSON.stringify(tags));
  return avg(g.map(r=>r.reduce((s,x)=>s+x.total,0)));
}
const fast=bot(.5,true),normal=bot(1,true),slow=bot(2,true),sloppy=bot(1,false);BOOSTING=[];const plain=bot(1,true);
HIRING=true;const boss=bot(1,true);BOOSTING=['fine','snack'];const boss2=bot(2,true);AWAY=true;const away=bot(1,true);AWAY=false;
TOWNIE=true;const town=bot(1,true),town2=bot(2,true);HIRING=false;const roam=bot(1,true);TOWNIE=false;
ok(town>boss&&roam>normal&&town2>boss2,'choosing where to stand and what to charge pays');
ok(boss>plain&&boss2>slow,'hiring and a second stall are worth it');ok(away>0&&away<boss,'staying away makes money too, but less than being there');
ok(fast>normal&&normal>slow&&normal>sloppy,'being quick and careful pays');
ok(slow>0,'a slow player still makes a profit');
ok(normal>plain,'boosts are worth buying');
if(failed)throw new Error(failed+' failed');
`,ctx);
