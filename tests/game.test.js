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
G.plan={cha:0,chuan:5,fen:0};openStall();N.next=1e9;
cook('chuan');ok(take(0)==='还没熟'&&N.stock.chuan===4,'cooking uses one portion and cannot be picked up raw');
run(5.2);take(0);ok(N.hand&&N.hand.d==='chuan','ready food is picked up');
N.q[0]={id:1,type:'student',d:'chuan',chili:true,wait:30,max:30};chili();serve(0);
ok(N.got===13+3&&G.rep===31&&!N.hand,'the right order pays the price and a tip, and spreads the word');
cook('chuan');run(5.2);take(0);N.q[0]={id:2,type:'student',d:'chuan',chili:true,wait:30,max:30};const g0=N.got;serve(0);
ok(N.got-g0===7&&N.wrong===1&&G.rep===30,'the wrong spice pays half and costs reputation');
cook('chuan');run(5.2);take(0);N.q[0]={id:3,type:'student',d:'fen',chili:false,wait:30,max:30};ok(/要的是炒粉/.test(serve(0))&&N.hand,'the wrong dish is refused and stays in hand');
trash();N.q[0]=null;cook('chuan');run(12.5);ok(panState(N.pans[0])==='burnt'&&N.burnt===1,'food left too long burns');take(0);ok(!N.pans[0],'a burnt pan is scraped out');
N.q[1]={id:4,type:'office',d:'chuan',chili:false,wait:.5,max:20};run(1);ok(!N.q[1]&&N.lost===1&&G.rep===27,'a guest kept too long leaves angry');
N.q[1]={id:5,type:'office',d:'chuan',chili:false,wait:20,max:20};cook('chuan');run(13);ok(N.done&&N.lost===1&&G.phase==='result','the last portion burnt: the guest leaves without a grudge and the stall closes');
G.money=3;nextDay();ok(G.money===40&&G.lent&&planCost()<=G.money,'nearly broke: lent enough to open again');
G=newGame();ok(setPlan('wan',2)!==''&&setPlan('fen',40)!==''&&planCost()<=G.money,'no unknown dishes, no overspending');
G.money=500;learn('tofu');ok(setPlan('tofu',3)!=='','a fourth dish needs the longer board');upgrade('board');ok(setPlan('tofu',3)===''&&!upgrade('board'),'and fits with it; the board is bought once');
G.money=95;G.plan={chuan:20};upgrade('stove');ok(planCost()<=G.money&&G.money===5,'buying an upgrade trims the shopping list to what is left');
save();const copy=JSON.stringify(G);ok(JSON.stringify(load())===copy,'a save loads back the same');
localStorage.setItem(KEY,'{broken');ok(load()===null,'a broken save is ignored');

G=newGame();openStall();rep(9);leaveNight();ok(G.rep===30&&G.phase==='prep'&&!N,'leaving a night undoes its reputation');
rng=seeded(5);openStall();arrive();const w1=N.q[0].max;patience=1.4;rng=seeded(5);openStall();arrive();ok(Math.abs(N.q[0].max-w1*1.4)<1e-9,'the easy pace makes guests wait longer');patience=1;N=null;

G=newGame();G.plan={chuan:30};G.money=500;openStall();N.next=1e9;
const feed=(chili=false)=>{N.hand={d:'chuan',chili};N.q[0]={id:9,type:'elder',d:'chuan',chili:false,wait:32,max:32};serve(0)};
for(let i=0;i<5;i++)feed();ok(N.combo===5&&!N.rush,'five right in a row: nearly there');feed(true);ok(N.combo===0&&N.charge===0&&N.best===5,'a mistake ends the streak');
for(let i=0;i<6;i++)feed();ok(N.rush===RUSH.sec&&N.rushes===1&&goalState().done,'six in a row start a rush, and meet the first goal');
{const a=N.tips;feed();ok(N.tips-a===Math.round(13*.25*2),'tips are doubled in a rush')}
cook('chuan');run(3.4);ok(panState(N.pans[0])==='ready','and cooking is half as fast again');run(6.5);ok(panState(N.pans[0])==='ready','but food keeps as long as ever');run(3);ok(!N.rush,'the rush ends');
G.goal={k:'nolost',n:0,pay:40};ok(goalState().done,'a clean night so far');N.lost=1;ok(goalState().lost&&!goalState().done,'one guest lost breaks that goal');
N.lost=0;{const m=G.money,p=N.got-N.cost;closeStall();ok(G.money===m+p+40&&G.last.goal.ok,'the reward is paid at closing')}
{const seen=new Set();rng=seeded(3);for(let i=0;i<200;i++){G.night=1+i%7;const was=G.goal.k;newGoal();if(G.goal.k===was||!(G.goal.pay>0)||/undefined|NaN/.test(goalText())||!GOALS[G.goal.k].clean&&!(G.goal.n>0))throw new Error('bad goal '+JSON.stringify(G.goal));seen.add(G.goal.k)}ok(seen.size===7,'every goal comes up, never the same twice running')}
{const old=newGame();delete old.goal;localStorage.setItem(KEY,JSON.stringify(old));ok(goalText(load().goal),'a save from before goals gets one')}
G=newGame();G.money=1000;ok(levelUp('chuan')&&priceOf('chuan')===15&&cookOf('chuan')<5&&G.money===800,'a level costs money and makes a dish dearer and faster');G.money=1e4;while(levelUp('chuan'));ok(levelOf('chuan')===LEVEL.max&&levelCost('chuan')===undefined,'up to the top and no further');G=newGame();G.money=1000;
{const m=G.money;ok(toggleBoost('music')===''&&G.money===m&&nightCost()===planCost()+30,'a boost is only paid for on opening');toggleBoost('snack');toggleBoost('helper');openStall();ok(N.extra===90&&N.cost===planCost()+90,'and counted in the night')}
rng=seeded(5);arrive();ok(Math.abs(N.q[0].max-GUESTS[N.q[0].type].wait*1.25)<1e-9,'snacks make guests wait longer');N.q[0]=null;N.next=1e9;cook('chuan');run(20);ok(panState(N.pans[0])==='ready'&&!N.burnt,'the helper keeps food from burning');take(0);for(let i=0;i<3;i++){N.hand={d:'chuan',chili:false};N.q[0]={id:9,type:'elder',d:'chuan',chili:false,wait:9,max:32};serve(0)}ok(N.rush>0,'with music three in a row start a rush');
G.phase='result';G.money=60;nextDay();ok(!Object.keys(G.boost).length,'boosts are gone the next day');
G.money=90;G.plan={chuan:5};toggleBoost('music');upgrade('stool');ok(!G.boost.music&&nightCost()<=G.money,'buying something else drops boosts that no longer fit');
G=newGame({total:900,week:2});G.night=7;G.total=1000;G.lv.fen=2;G.up.stove=1;openStall();N.got=200;closeStall();{const m=G.money,t=G.total;ok(G.phase==='end'&&G.last.record&&G.best.total===t,'a better week is a new record');nextDay();ok(G.week===2&&G.night===1&&G.total===0&&G.money===m&&G.lv.fen===2&&G.up.stove===1&&weekWait()<1,'the stall goes on into week 2 with everything kept')}
{const old=newGame();for(const k of ['week','best','lv','boost'])delete old[k];old.phase='end';old.night=7;old.total=2000;localStorage.setItem(KEY,JSON.stringify(old));G=load();nextDay();ok(G.week===2&&G.best.total===2000&&expected()>0,'a finished week from before this version can go on')}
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
    const likes=d=>Object.entries(tonight().mix).reduce((s,[t,w])=>s+w*(GUESTS[t].likes.includes(d)?3:1),0),
      pick=[...G.own].sort((a,b)=>likes(b)*priceOf(b)-likes(a)*priceOf(a)).sort((a,b)=>(b===G.goal.d)-(a===G.goal.d)).slice(0,menuMax()),sum=pick.reduce((s,d)=>s+likes(d),0);
    for(const k of BOOSTING)if(G.money>=300+boostCost(k))toggleBoost(k);
    G.plan={};for(const d of pick){let n=Math.min(40,Math.ceil(expected()*1.1*likes(d)/sum));while(n>0&&setPlan(d,n))n--}
    if(!openStall())throw new Error('cannot open: '+JSON.stringify(G));
    let wait=0,guard=0;
    while(!N.done&&guard++<5000){
      tick(.1);wait-=.1;if(wait>0||N.done)continue;
      const q=N.q.map((c,i)=>c&&{...c,i}).filter(Boolean).sort((a,b)=>a.wait-b.wait);let did=true;
      const burnt=N.pans.findIndex(p=>panState(p)==='burnt'),ready=N.pans.findIndex(p=>panState(p)==='ready'&&q.some(c=>c.d===p.d));
      const want=q.find(c=>inWork(c.d)<q.filter(x=>x.d===c.d).length&&N.stock[c.d]>0);
      if(N.hand){const c=q.find(c=>c.d===N.hand.d);if(!c)trash();else if(careful&&c.chili!==N.hand.chili)chili();else serve(c.i)}
      else if(burnt>=0)take(burnt);else if(ready>=0)take(ready);else if(want&&N.pans.includes(null))cook(want.d);else did=false;
      if(did)wait=pace;
      if([G.money,G.rep,N.got].some(x=>!isFinite(x)))throw new Error('NaN');
    }
    if(!N.done)throw new Error('the night never ends');
    nights.push({...G.last,k:G.goal.k});
    if(G.phase==='end'){weeks.push({total:G.total,money:G.money,rank:rank(G.total),nights});nights=[];if(G.week>=WEEKS)return weeks}
    nextDay();
  }
}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
let BOOSTING=['fine','snack'];
function bot(pace,c){
  const g=Array.from({length:12},(_,i)=>play(i*97+11,pace,c));
  console.log('  pace '+pace+(c?'':' careless')+', boosts: '+(BOOSTING.join(' ')||'none'));
  for(let w=0;w<WEEKS;w++){const x=g.map(r=>r[w]),n=x.flatMap(r=>r.nights),sum=k=>avg(n.map(r=>r[k])),ranks={};x.forEach(r=>ranks[r.rank]=(ranks[r.rank]||0)+1);
    console.log('    week '+(w+1)+': profit '+avg(x.map(r=>r.total))+', money left '+avg(x.map(r=>r.money))+', a night: served '+sum('served')+' lost '+sum('lost')+' rushes '+sum('rushes')+' boosts ¥'+sum('extra')+', goals '+avg(n.map(r=>r.goal.ok*100))+'%, '+JSON.stringify(ranks))}
  return avg(g.map(r=>r.reduce((s,x)=>s+x.total,0)));
}
const fast=bot(.5,true),normal=bot(1,true),slow=bot(2,true),sloppy=bot(1,false);BOOSTING=[];const plain=bot(1,true);
ok(fast>normal&&normal>slow&&normal>sloppy,'being quick and careful pays');
ok(slow>0,'a slow player still makes a profit');
ok(normal>plain,'boosts are worth buying');
if(failed)throw new Error(failed+' failed');
`,ctx);
