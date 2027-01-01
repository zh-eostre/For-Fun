// Checks the rules and lets bots run whole seasons. Usage: node tests/game.test.js
const fs=require('fs'),vm=require('vm'),path=require('path'),js=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
const store={},ctx={console,Math,JSON,Object,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v}};
vm.createContext(ctx);
vm.runInContext(js('names.js')+js('game.js')+`
let failed=0;const ok=(c,m)=>{if(!c)failed++;console.log((c?'PASS ':'FAIL ')+m)};
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;

/* rules */
rng=seeded(7);newGame();const A=G.clients[0];
ok(G.clubs.length===24&&new Set(G.clubs.map(c=>c.name)).size===24&&G.prospects.length===2&&A.years===1,'a new agency: 24 clubs, one client whose contract is running out, two names to look at');
ok(G.fix.every(f=>f.length===WEEKS-LEAGUE_FROM+1&&f.every(r=>new Set(r.flat()).size===12)),'every club plays once a round, 22 rounds');
{const p=G.prospects[0];p.trait='ball';p.est=[68,72];p.pot=70;G.energy=3;startTalk(p.id);const m=G.talk.mood;say('play');ok(G.talk.mood===m+18,'saying what he cares about wins him over');say('money');ok(G.talk.mood===m+6,'the wrong thing puts him off');say('money');ok(G.talk.left===1,'the same line twice does nothing');pledge('starter');pledge('raise');ok(G.talk.pledge==='starter','one promise only');
const bar=signBar(p,8);ok(signBar(p,12)>bar&&signBar(p,5)<bar,'a bigger cut is harder to sell');G.talk.mood=bar;const r=askSign(8);ok(r.ok&&p.pledge.by===1+PLEDGES.starter.weeks&&G.clients.length===2&&!G.prospects.includes(p),'he signs, and the promise has a deadline')}
{const p=G.prospects[0];G.energy=3;startTalk(p.id);G.talk.mood=0;ok(!askSign(12).ok&&p.cold&&startTalk(p.id)!=='','a talk that fails can not be tried again')}
G.energy=3;ok(openDeal(A.id)===''&&G.energy===2,'talks with his own club');
{const D=G.deal,c=club(A);c.boss='tight';const t={...D.terms},base=total(cost(D,t)),less=total(cost(D,{...t,wage:r2(t.wage*.8)}));ok(less<base,'a lower wage costs the club less');
const o=cost(D,{...t,wage:D.fair*1.3,fee:2,role:standing(A,c),years:4,clause:0});ok(Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0]==='wage','a tight boss minds the wage');
ok(offer({...t,wage:r2(A.wage*.5)})==='refused'&&D.patience===4,'the player will not take a pay cut, and the boss never hears of it');
D.will=-999;ok(offer({...t,wage:r2(D.fair*1.4)})==='no'&&D.patience===3&&D.lines.at(-1)[0]==='him','the boss says no, and why');
D.will=999;const m=G.money,w=A.wage;ok(offer({...t,wage:r2(D.fair*1.2),fee:6,clause:2})==='signed'&&A.wage>w&&G.money===r1(m+6)&&A.years===3&&A.clause===Math.round(value(A)*1.2),'a deal: new wage, our fee, a release clause in money');closeDeal()}
{A.years=1;G.energy=3;ok(openDeal(A.id)!==''&&G.energy===3,'a contract just signed is not opened again');A.signed=0;A.pledge={k:'raise',by:20};openDeal(A.id);const D=G.deal;D.will=5;D.last={...D.terms,wage:r2(D.fair*1.05)};
// the number a boss names must really be enough
D.last=null;D.will=total(cost(D,{...D.terms,fee:2,years:4}))-6;const r=offer({...D.terms,fee:2,years:4});const say=D.lines.at(-1)[1],n=+(say.match(/降到 ([\\d.]+)/)||[])[1];
if(n){const t={...D.last};if(/周薪/.test(say))t.wage=n;else t.fee=n;ok(total(cost(D,t))<=D.will+.01,'the number the boss names is enough for him')}else ok(r==='no','he says what hurts ('+r+' '+say+' '+liking(D,D.last).toFixed(1)+')');
D.patience=1;D.will=-999;ok(offer({...D.terms,fee:2})==='broken'&&D.end==='broken'&&A.cool[A.club]>G.week,'out of patience: the talks break down');closeDeal()}
{G.energy=3;const c=G.clubs.find(c=>c.id!==A.club&&standing(A,c)===2)||G.clubs[20];c.needs=[A.pos];c.rel=90;const e=pitchTo(A.id,c.id);ok(e===''&&A.suitors.includes(c.id),'a club that needs him listens');const q=price(A,c);ok(q.ask>0&&q.bid>0,'there is a price: asked '+q.ask+', offered '+q.bid);force(A.id);ok(price(A,c).ask<=q.ask&&A.forced,'forcing a move makes him cheaper');
openDeal(A.id,c.id);G.deal.will=999;A.pledge={k:'move',by:10};const t=A.trust;ok(offer({...G.deal.terms,wage:r2(A.wage*1.6)})==='signed'&&A.club===c.id&&!A.pledge&&A.trust>t,'he moves, and a promise to move him is kept');closeDeal();A.suitors=[];ok(pitchTo(A.id,c.id?0:1)!=='','one transfer a season')}
G.week=8;ok(pitchTo(A.id,0)!==''&&openDeal(A.id,1)!=='','no transfers outside the windows');
{A.pledge={k:'raise',by:8};const t=A.trust=70;G.inbox=[];nextWeek();ok(!A.pledge&&A.trust<t-20,'a broken promise costs trust')}
for(const [k,e] of Object.entries(EVENTS))e.o.forEach((o,j)=>{const p=makePlayer(20,62,75);p.rate=8;p.start=0;p.last={bench:true};G.clients=[p];G.later=[];G.inbox=[{k,id:e.solo?0:p.id,t:e.t(p)}];const r=answer(0,j);if(!r||/undefined|NaN/.test(r+e.t(p)+o[0])||!isFinite(G.money))throw new Error('event '+k+' '+j)});ok(true,'every answer to every event works ('+Object.keys(EVENTS).length+' events)');
{rng=seeded(3);newGame();G.inbox=[{k:'parent',id:G.clients[0].id,t:''}];ok(nextWeek()===false,'the week waits for an answer');save();ok(JSON.stringify(load())===JSON.stringify(G),'a save loads back the same');localStorage.setItem(KEY,'{x');ok(load()===null,'a broken save is ignored')}

/* bots play whole seasons. think: reads hints and bosses; greedy: double fees and 12%; wild: random choices; idle: nothing */
function deal(kind){
  const D=G.deal,p=client(D.id);
  // is there any offer both would sign? (best fee found)
  let best=-1;for(let w=.5;w<2;w+=.05)for(const role of [0,1,2,3])for(const clause of [0,2])for(const years of [2,3,4]){const t={wage:r2(D.fair*w),role,years,clause,fee:0},room=D.will-total(cost(D,t));if(liking(D,t)>=0)best=Math.max(best,room)}
  const z=stats.zone;z[D.move?'move':'stay'].push(best>=3);
  let t={...D.terms,years:p.age<=23?4:3,role:Math.max(1,standing(p,G.clubs[D.club]))};
  if(kind==='wild'){t={wage:r2(D.fair*(.7+rng())),role:ri(0,3),years:ri(1,5),fee:r1(fairFee(D.fair)*rng()*2),clause:ri(0,2)}}
  else if(kind==='greedy'){t.wage=r2(D.fair*1.25);t.fee=r1(fairFee(D.fair)*2.2)}
  else{const b=G.clubs[D.club].boss;t.wage=r2(D.fair*{rich:1.35,tight:1.05,youth:1.2,blunt:1.25}[b]);t.fee=r1(fairFee(D.fair)*{rich:1.4,tight:1,youth:1.2,blunt:.5}[b]);if(b==='tight'&&p.trait==='ball')t.role=Math.min(3,t.role+1)}
  for(let i=0;i<14&&!D.end;i++){
    const r=offer(t);if(D.end)break;
    if(r==='refused'){t.wage=r2(t.wage*1.08);if(kind==='greedy')t.fee=r1(t.fee*.9);if(i>10)break;continue}
    if(kind==='wild'){t.wage=r2(t.wage*(.8+rng()*.3));continue}
    const say=D.lines.at(-1)[1],n=+(say.match(/降到 ([\\d.]+)/)||[])[1];
    if(n){if(/周薪/.test(say))t.wage=n;else t.fee=n;if(liking(D,t)<0){t.wage=r2(t.wage*1.06);t.fee=r1(t.fee*.7)}}
    else if(/薪水/.test(say))t.wage=r2(t.wage*.9);else if(/代理费/.test(say))t.fee=r1(t.fee*.7);else if(/年数/.test(say))t.years=p.age<=23?4:p.age<=29?3:2;else if(/教练/.test(say))t.role=Math.max(0,t.role-1);else t.clause=0;
    if(kind==='think'&&D.patience===2&&!D.used.bluff&&rivalsFor(D))play('bluff');if(kind==='think'&&D.patience===2&&G.clubs[D.club].rel>=45)play('favor');
  }
  if(!D.end)breakOff('');const won=D.end==='signed';if(won&&D.result.gap<-12)stats.left++;closeDeal();return won;
}
let stats;
function season(seed,kind){
  rng=seeded(seed);newGame();stats={deals:0,broken:0,moves:0,signed:0,left:0,zone:{move:[],stay:[]},price:[]};
  while(!G.over){
    while(G.inbox.length){const e=EVENTS[G.inbox[0].k];answer(0,kind==='idle'?e.o.length-1:ri(0,e.o.length-1))}
    if(kind!=='idle')for(let g=0;g<12&&G.energy>0;g++){
      const p=G.clients.find(p=>(p.years<=1||p.wage<fairWage(p)*.75)&&!renewBar(p)&&!((p.cool||{})[p.club]>G.week)),mv=windowNow()&&G.clients.find(p=>p.suitors.length&&!((p.cool||{})[p.suitors[0]]>G.week)&&!(G.week<4&&p.years<1));
      if(mv){const c=G.clubs[mv.suitors[0]],q=price(mv,c);stats.price.push(q.bid>=q.ask);if(q.bid>=q.ask&&!openDeal(mv.id,c.id)){if(deal(kind)){stats.deals++;stats.moves++}else stats.broken++;continue}mv.suitors.shift();continue}
      if(p&&!openDeal(p.id)){deal(kind)?stats.deals++:stats.broken++;continue}
      const x=G.prospects.filter(p=>!p.cold).sort((a,b)=>b.est[0]+b.est[1]-a.est[0]-a.est[1])[0];
      if(x&&G.clients.length<5&&!startTalk(x.id)){const t=TRAITS[x.trait],say3=kind==='think'||kind==='greedy'?[...t.likes,...Object.keys(PITCH).filter(k=>!t.likes.includes(k)&&k!==t.hates)].slice(0,3):shuffle(Object.keys(PITCH)).slice(0,3);say3.forEach(say);if(kind==='wild'||G.talk.mood<signBar(x,8))pledge('raise');if(askSign(kind==='greedy'?12:8).ok)stats.signed++;continue}
      const w=windowNow()&&G.clients.find(p=>!p.moved&&!p.suitors.length&&p.wage<fairWage(p)*1.3);
      if(w){const c=G.clubs.filter(c=>c.id!==w.club&&c.needs.includes(w.pos)&&standing(w,c)>=1&&!((w.cool||{})[c.id]>G.week)).sort((a,b)=>b.str-a.str)[0];if(c){pitchTo(w.id,c.id);continue}}
      if(G.clients.length<5&&G.prospects.length<3&&G.money>3){scout(G.money>12?'camp':'lower');continue}
      const low=[...G.clients].sort((a,b)=>a.trust-b.trust)[0];if(low&&low.trust<85&&!visit(low.id))continue;
      break;
    }
    nextWeek();if(!isFinite(G.money)||G.clients.some(p=>!isFinite(p.form+p.wage+p.trust+p.ovr)))throw new Error('NaN');
  }
  return {...verdict(),money:G.money,rep:G.rep,n:G.clients.length,over:G.over,...stats,...G.income};
}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10;
const run=kind=>{const r=Array.from({length:40},(_,i)=>season(i*131+17,kind)),t={};r.forEach(x=>t[x.over==='broke'?'破产':x.title]=(t[x.over==='broke'?'破产':x.title]||0)+1);
  console.log('  '+kind.padEnd(7)+['score','money','deal','cut','rep','trust','grown','n','signed','deals','moves','broken','left'].map(k=>k+' '+avg(r.map(x=>x[k]))).join(', ')+'  '+JSON.stringify(t));for(const k of ['move','stay']){const a=r.flatMap(x=>x.zone[k]);console.log('    '+k+': '+a.length+' talks, could be agreed '+Math.round(a.filter(Boolean).length/a.length*100)+'%')}const q=r.flatMap(x=>x.price);if(q.length)console.log('    clubs agree on the price '+Math.round(q.filter(Boolean).length/q.length*100)+'%, best score '+Math.max(...r.map(x=>x.score)));return avg(r.map(x=>x.score))};
const think=run('think'),greedy=run('greedy'),wild=run('wild'),idle=run('idle');
ok(think>greedy&&greedy>wild&&wild>idle-5&&think>idle+20,'thinking beats greed, greed beats guessing');
if(failed)throw new Error(failed+' failed');
`,ctx);
