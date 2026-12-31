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
applySet=()=>{};
ok(bind('chili','C')===''&&SET.binds.chili==='C','a free key is simply taken');
ok(bind('pan0','A')==='seat0'&&SET.binds.seat0==='Q'&&new Set(Object.values(SET.binds)).size===16,'a key in use changes places, so no key does two things');
ok(keyOf({key:'q',code:'KeyQ'})==='Q'&&keyOf({key:'Process',code:'KeyQ'})==='Q'&&keyOf({key:'ArrowUp'})==='↑'&&!keyOf({key:' ',code:'Space'})&&!keyOf({key:'Enter',code:'Enter'}),'letters (with an input method on too) and arrows can be used, Space and Enter not');

/* bots: one action every 'pace' seconds; careful = seasons properly */
function week(seed,pace,careful){
  rng=seeded(seed);G=newGame();const nights=[],goals=[];
  while(true){
    for(const [k,min] of [['tofu',0],['oyster',0],['wan',0]])if(!G.own.includes(k)&&G.money>=DISHES[k].unlock+70)learn(k);
    for(const k of ['stove','board','sign','stool','warmer'])if(upCost(k)&&G.money>=upCost(k)+90)upgrade(k);
    const likes=d=>Object.entries(tonight().mix).reduce((s,[t,w])=>s+w*(GUESTS[t].likes.includes(d)?3:1),0),
      pick=[...G.own].sort((a,b)=>likes(b)*DISHES[b].price-likes(a)*DISHES[a].price).sort((a,b)=>(b===G.goal.d)-(a===G.goal.d)).slice(0,menuMax()),sum=pick.reduce((s,d)=>s+likes(d),0);
    G.plan={};for(const d of pick){let n=Math.ceil(expected()*1.1*likes(d)/sum);while(n>0&&setPlan(d,n))n--}
    if(!openStall())throw new Error('cannot open: '+JSON.stringify(G));
    goals.push(G.goal.k);let wait=0,guard=0;
    while(!N.done&&guard++<5000){
      tick(.1);wait-=.1;if(wait>0||N.done)continue;
      const q=N.q.map((c,i)=>c&&{...c,i}).filter(Boolean).sort((a,b)=>a.wait-b.wait);let did=true;
      const burnt=N.pans.findIndex(p=>panState(p)==='burnt'),ready=N.pans.findIndex(p=>panState(p)==='ready'&&q.some(c=>c.d===p.d));
      const want=q.find(c=>c.d&&inWork(c.d)<q.filter(x=>x.d===c.d).length&&N.stock[c.d]>0);
      if(N.hand){const c=q.find(c=>c.d===N.hand.d);if(!c)trash();else if(careful&&c.chili!==N.hand.chili)chili();else serve(c.i)}
      else if(burnt>=0)take(burnt);else if(ready>=0)take(ready);else if(want&&N.pans.includes(null))cook(want.d);else did=false;
      if(did)wait=pace;
      if([G.money,G.rep,N.got].some(x=>!isFinite(x)))throw new Error('NaN');
    }
    if(!N.done)throw new Error('the night never ends');
    nights.push(G.last);if(G.phase==='end')break;nextDay();
  }
  return {total:G.total,nights,goals,rep:G.rep};
}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length),bot=(pace,c)=>{const w=Array.from({length:40},(_,i)=>week(i*97+11,pace,c)),t=w.map(x=>x.total);
  console.log('  pace '+pace+(c?'':' careless')+': total '+Math.min(...t)+' / '+avg(t)+' / '+Math.max(...t)+', nights '+w[0].nights.map((_,n)=>avg(w.map(x=>x.nights[n].profit))).join(' ')+', lost '+w[0].nights.map((_,n)=>avg(w.map(x=>x.nights[n].lost))).join(' ')+', rushes '+w[0].nights.map((_,n)=>avg(w.map(x=>x.nights[n].rushes))).join(' ')+', goals '+Object.keys(GOALS).map(k=>{const r=w.flatMap(x=>x.goals.map((g,n)=>g===k?+x.nights[n].goal.ok:null)).filter(v=>v!=null);return k+' '+Math.round(100*r.reduce((a,b)=>a+b,0)/r.length)+'%'}).join(' ')+', rep '+avg(w.map(x=>x.rep))+', '+rank(avg(t)));return avg(t)};
const fast=bot(.5,true),normal=bot(1,true),slow=bot(2,true),sloppy=bot(1,false);
ok(fast>normal&&normal>slow&&normal>sloppy,'being quick and careful pays');
ok(slow>0,'a slow player still makes a profit');
if(failed)throw new Error(failed+' failed');
`,ctx);
