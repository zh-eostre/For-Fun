// Checks the rules and lets bots run whole seasons. Usage: node tests/game.test.js
const fs=require('fs'),vm=require('vm'),path=require('path'),js=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
const store={},ctx={console,Math,JSON,Object,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v}};
vm.createContext(ctx);ctx.clearTimeout=clearTimeout;ctx.setTimeout=setTimeout;ctx.loadPage=()=>vm.runInContext(js('art.js')+js('ui.js')+';var ui=c=>eval(c);',ctx);
vm.runInContext(js('names.js')+js('leagues.js')+js('game.js')+js('agency.js')+`
let failed=0;const ok=(c,m)=>{if(!c)failed++;console.log((c?'PASS ':'FAIL ')+m)};
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;

/* rules */
rng=seeded(7);newGame();const A=G.clients[0];
ok(G.clubs.length===240&&new Set(G.clubs.map(c=>c.name)).size===240&&A.home==='mys'&&A.suitors.length===1&&club(A).lg!==G.clubs[A.suitors[0]].lg&&G.prospects.length===2&&A.years===1,'a new agency: ten countries with two divisions of 12, one client at home with an offer from abroad, two names to look at');
ok(G.fix.every(f=>f.length===ROUNDS&&f.every(r=>new Set(r.flat()).size===12)),'every club plays once a round, 22 rounds');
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
D.patience=1;D.will=total(cost(D,{...D.terms,fee:2}))-4;const tr=A.trust,rl=club(A).rel;ok(offer({...D.terms,fee:2})==='last'&&D.over&&!D.end&&D.counter&&total(cost(D,D.counter.terms))<=D.will-13.9&&offer(D.terms)==='refused','out of patience he does not walk out, but names his last, harder terms');
leaveDeal();ok(!G.deal&&A.trust===tr&&club(A).rel===rl-2&&A.cool[A.club]===G.week+REST&&/3 周/.test(openDeal(A.id)),'leaving them costs a few weeks, not his trust');closeDeal()}
{G.energy=3;G.open=['mys'];const c=G.clubs.find(c=>c.lg==='ned'&&standing(A,c)>=1&&!A.suitors.includes(c.id));ok(/名气到 31/.test(pitchTo(A.id,c.id))&&/名气到 31/.test(scout('youth','ned'))&&G.energy===3,'no business in Holland before fame 31');
G.rep=30;addRep(1);ok(isOpen('ned')&&isOpen('jpn')&&!isOpen('fra'),'fame opens leagues one after another');c.needs=[A.pos];c.rel=90;const e=pitchTo(A.id,c.id);ok(e===''&&A.suitors.includes(c.id),'a club that needs him listens');const q=price(A,c);ok(q.ask>0&&q.bid>0,'there is a price: asked '+q.ask+', offered '+q.bid);force(A.id);ok(price(A,c).ask<=q.ask&&A.forced,'forcing a move makes him cheaper');
openDeal(A.id,c.id);G.deal.will=999;A.pledge={k:'move',by:10};const t=A.trust;ok(offer({...G.deal.terms,wage:r2(A.wage*1.6)})==='signed'&&A.club===c.id&&!A.pledge&&A.trust>t,'he moves, and a promise to move him is kept');closeDeal();A.suitors=[];ok(/已经转过会/.test(pitchTo(A.id,G.clubs.find(x=>x.lg==='ned'&&x!==c).id)),'one transfer a season')}
ok(A.settle===6,'our man moved abroad and has to settle');
{const at=l=>G.clubs.find(c=>c.lg===l),e=at('eng'),s=at('sau'),d=at('ger'),p=makePlayer(20,65,80);p.home='mys';p.ovr=69;ok(/劳工证/.test(barred(p,e)),'no work permit for England below 70');p.ovr=70;ok(!barred(p,e),'and one from 70');p.ovr=60;p.home='eng';ok(!barred(p,e),'the English do not need one');
ok(fairWage(p,s)>fairWage(p,e)&&fairWage(p,e)>fairWage(p,d)&&fairWage(p,d)>fairWage(p,at('mys')),'wages differ by league');G.week=6;ok(!barred(p,s)&&barred(p,d)&&windowNow()&&!windowNow('ger'),'the Saudi window stays open longer');G.week=1;
p.trait='star';p.club=d.id;G.clients.push(p);const keepStr=d.str;d.str=s.str;ok(weigh({id:p.id,fair:1,fairFee:10,club:s.id},{wage:1,fee:5,role:2,years:3,clause:0}).club<0,'the ambitious do not fancy it');d.str=keepStr;
p.role=1;p.settle=0;const plays=(l,o={})=>{const c=at(l);Object.assign(c,{style:'wall',coach:'strict',line:{GK:0,DF:0,MF:0,FW:0},...o});p.skill={};p.club=c.id;p.ovr=c.str-3;return chance(p)};ok(plays('ned')>plays('ita'),'the young play more in Holland than in Italy');const fresh=plays('ger');p.settle=5;ok(plays('ger')<fresh,'settling in abroad takes time');p.settle=0;
ok(plays('ger',{coach:'young'})>fresh&&plays('ger',{coach:'old'})<fresh,'the coach decides whether the young play');p.age=20;
const g=at('ger');plays('ger');p.skill={pace:8,shot:6,body:-7};g.style='counter';const good=[fit(p,g),chance(p)];g.style='wall';ok(good[0]===1&&fit(p,g)<0&&good[1]>chance(p),'a runner suits counter-attacks, not a wall');
g.line={GK:0,DF:0,MF:0,FW:-4};p.pos='FW';const a=standing(p,g);p.pos='MF';ok(a>=standing(p,g)&&lineOf(g,'FW')===g.str-4,'he competes with the men in his own position');
const q=squad(g);ok(q.length===11&&JSON.stringify(squad(g))===JSON.stringify(q)&&q.filter(x=>x.pos==='GK').length===1,'a line-up of eleven, the same each time');const fw=q.filter(x=>x.pos==='FW');ok(Math.abs(fw.reduce((t,x)=>t+x.ovr,0)/fw.length-lineOf(g,'FW'))<.6,'and it is as good as the club');
p.ovr=90;p.role=3;ok(squad(g).some(x=>x.mine===p.id),'our man is in it once he plays');for(const k in SKILLS)if(!(skillOf(p,k)>=15&&skillOf(p,k)<=99))throw new Error('skill '+k);G.clients.pop();
for(const l in LEAGUES)for(let i=0;i<5;i++)if(!/^[^ ]{2,14}$/.test(genName(l)))throw new Error('name '+l)}
G.week=8;ok(pitchTo(A.id,0)!==''&&openDeal(A.id,1)!=='','no transfers outside the windows');
{A.pledge={k:'raise',by:8};const t=A.trust=70;G.inbox=[];nextWeek();ok(!A.pledge&&A.trust<t-20,'a broken promise costs trust')}
for(const [k,e] of Object.entries(EVENTS))e.o.forEach((o,j)=>{const p=makePlayer(20,62,75);p.rate=8;p.start=0;p.settle=4;p.last={bench:true};p.rival={by:RIVALS[0],rate:5,n:4};G.clients=[p];G.later=[];G.inbox=[{k,id:e.solo?0:p.id,t:e.t(p)}];const r=answer(0,j);p.rival=p.rival||{by:RIVALS[0],rate:5,n:4};if(!r||/undefined|NaN/.test(r+e.t(p)+(typeof o[0]==='function'?o[0](p):o[0]))||!isFinite(G.money))throw new Error('event '+k+' '+j)});ok(true,'every answer to every event works ('+Object.keys(EVENTS).length+' events)');
{rng=seeded(3);newGame();G.inbox=[{k:'parent',id:G.clients[0].id,t:''}];ok(nextWeek()===false,'the week waits for an answer');save();ok(JSON.stringify(load())===JSON.stringify(G),'a save loads back the same');localStorage.setItem(KEY,'{x');ok(load()===null,'a broken save is ignored');
const old=JSON.parse(JSON.stringify(G));delete old.open;delete old.home;delete old.seed;for(const c of old.clubs)for(const k of ['style','coach','cname','line'])delete c[k];for(const p of [...old.clients,...old.prospects])delete p.skill;localStorage.setItem(KEY,JSON.stringify(old));const g=load();ok(g.home==='mys'&&g.open.includes('mys')&&g.clubs.every(c=>c.style&&c.coach&&c.cname&&c.line)&&g.clients[0].skill,'a save from before the club pages still opens')}

{const low=[];for(const h in LEAGUES)for(let i=0;i<30;i++){rng=seeded(i*991+h.length*7+3);newGame(h);const p=G.clients[0];if(G.home!==h||club(p).lg!==h||!p.suitors.length)throw new Error('start '+h);if(chance(p)<.4)low.push(h)}ok(low.length<15,'wherever you start, the first client gets to play and has an offer ('+low.length+' of 300 on the bench)')}

/* rooms, scouts and the paper */
{rng=seeded(11);newGame();G.money=200;G.inbox=[];const s=G.scouts[0];ok(G.scouts.length===1&&G.pool.length===3&&costs()===r2(office()+s.wage),'an agency starts with one scout, and his wage is on the bill');
ok(/名气到/.test(send(s.id,{lg:'eng',pos:'',k:'youth',weeks:2}))&&!s.out,'no scouting in a league you have not opened');
const e=G.energy,had=G.prospects.length;s.lg='jpn';ok(send(s.id,{lg:'mys',pos:'GK',k:'lower',weeks:4})===''&&G.energy===e&&/外面/.test(send(s.id,{lg:'mys',pos:'',k:'youth',weeks:2}))&&/外面/.test(fire(s.id)),'a scout away costs no energy, and can not be sent or sacked');
const ids=new Set(G.prospects.map(p=>p.id));for(let i=0;i<4;i++){if(i===3)save();G.inbox=[];nextWeek()}const got=G.prospects.filter(p=>!ids.has(p.id)&&p.by);ok(!s.out&&got.length===3&&got.every(p=>p.pos==='GK'&&p.home==='mys'&&p.age>=19&&p.by===s.name)&&load().scouts[0].out,'after 4 weeks he is back with three keepers, and a save keeps him on the road');
{const all=[...G.clients,...G.prospects,...G.scouts,...G.pool].map(p=>p.name);ok(new Set(all).size===all.length,'nobody shares a name')}ok(haul({lg:'mys'},'mys',2)===2&&haul({lg:'mys'},'chn',2)===1,'he finds one more at home');G.week=WEEKS-1;ok(/来不及/.test(send(s.id,{lg:'mys',pos:'',k:'youth',weeks:2})),'no trips past the end of the season');G.week=5;
const sharp=eye=>{let pot=0,w=0;for(let i=0;i<200;i++){const [p]=find('youth',1,'mys',{eye});pot+=p.pot;w+=p.est[1]-p.est[0];if(p.est[0]>p.pot||p.est[1]<p.pot)throw new Error('est');G.prospects.pop()}return [pot/200,w/200]},a=sharp(1),b=sharp(3);ok(b[0]>a[0]+2&&b[1]<a[1],'a better eye finds better players and reads them closer: '+a+' / '+b);
const c=G.pool[0];ok(hire(c.id)!==''&&build('scout')===''&&hire(c.id)===''&&G.scouts.length===2,'a second scout needs a desk');const m=G.money;G.money=0;ok(build('gym')!==''&&!lv('gym'),'no money, no room');G.money=m;
const price1=roomCost('gym'),up=upkeep();build('gym');ok(G.money===r1(m-price1)&&roomCost('gym')>price1&&upkeep()>up&&G.spent>0,'each level costs more, and has to be kept up');build('gym');build('gym');ok(build('gym')!==''&&lv('gym')===3,'three levels at most');
const p=G.clients[0],g0=()=>{p.ovr=60;p.pot=80;grow(p,true);return p.ovr},with3=g0();G.fac.gym=0;ok(with3>g0(),'the gym makes the young better faster');{const q=(age,pot,form,on)=>{Object.assign(p,{age,pot,form,ovr:70});grow(p,on);return p.ovr-70},keep=[p.age,p.pot,p.form,p.ovr,p.est];
ok(q(27,73,7,true)>0&&q(27,73,6,true)===0&&q(27,73,7,false)===0&&q(27,70,7,true)===0,'from 25 to 29 only good form on the pitch adds ability, up to his best');
ok(q(30,70,8,true)<0&&q(33,70,8,true)<q(30,70,8,true)&&p.pot===p.ovr,'from 30 it goes, faster every year');
p.ovr=70;p.age=20;const a=hurt(p);ok(p.ovr===70-a&&p.inj===6&&(p.age=31,hurt(p))>a,'a bad injury costs ability, more for the old');p.inj=0;[p.age,p.pot,p.form,p.ovr,p.est]=keep;
const old=find('vet',40,'mys');ok(old.every(x=>x.age>=25&&x.age<=33&&x.est[0]<=x.pot&&x.est[1]>=x.pot&&(x.age<30||x.pot===x.ovr)),'known players can be found, and those past 30 have no room left');G.prospects=G.prospects.filter(x=>!old.includes(x))}build('home');ok(maxClients()===7,'room for one more');build('law');p.signed=0;p.cool={};G.energy=3;G.inbox=[];p.years=1;ok(openDeal(p.id)===''&&G.deal.patience===5,'a lawyer buys patience');closeDeal();
for(const k in ROOMS)for(let n=0;n<=3;n++)if(ROOMS[k].stats.some(([,v])=>v(n)===undefined))throw new Error(k);
const before=JSON.stringify(G.clubs.map(c=>[c.needs,c.coach]));G.week=14;for(let i=0;i<20;i++)world(null);ok(JSON.stringify(G.clubs.map(c=>[c.needs,c.coach]))!==before&&G.news.some(n=>n.topic==='world')&&G.clubs.every(c=>c.needs.length<=4&&new Set(c.needs).size===c.needs.length),'what the paper says about other clubs is true');
{G.week=14;G.leaked=0;G.energy=9;const p=makePlayer(22,62,66);G.clients.push(p);p.form=7;const c=G.clubs.find(c=>c.lg===G.home&&c.id!==p.club);c.needs=[p.pos];c.rel=0;c.line[p.pos]=p.ovr+6-c.str;p.skill={};
c.hot=undefined;const o=odds(p,c),b=price(p,c).bid;c.hot={pos:p.pos,by:15};ok(odds(p,c)>=o&&price(p,c).bid>b&&urgent(c)===p.pos,'a club with a fresh injury pays more and listens more');G.week=16;ok(!urgent(c)&&price(p,c).bid===b,'only for two weeks');G.week=14;
const rel=club(p).rel=60,ask=price(p,c).ask;ok(rumour(p.id,'praise')===''&&p.buzz===18&&price(p,c).bid>b&&G.energy===8&&/本周/.test(rumour(p.id,'leave')),'one word to the press a week');
G.week=15;ok(rumour(p.id,'leave')===''&&p.forced&&club(p).rel===40&&price(p,c).ask<ask,'saying he wants to leave makes him cheaper and costs goodwill');
G.week=8;p.form=5;ok(/4 周/.test(rumourBar(p,'praise'))&&(G.week=12,/6.3/.test(rumourBar(p,'praise')))&&/关着/.test(rumourBar(p,'leave')),'no use when the window is far off or his form is poor');G.clients.pop();G.leaked=0;c.hot=undefined;G.week=14}
{let rated=0,eased=0;for(const s of [3,8,21]){rng=seeded(s);newGame('mys');G.money=300;build('med');while(!G.over&&G.week<24){while(G.inbox.length){const p=client(G.inbox[0].id),f=p&&p.form,n=p&&(p.why||[]).length||0;answer(0,0);if(p&&p.form!==f&&p.why.length!==n+1)throw new Error('event without a reason')}
  const b=new Map(G.clients.map(p=>[p,p.form]));nextWeek();for(const p of G.clients){const d=p.form-b.get(p),w=p.why.reduce((s,x)=>s+x[1],0);if(Math.abs(d-w)>.02)throw new Error('form '+d+' '+w);if(p.last&&p.last.parts){rated++;if(Math.abs(6.4+p.last.parts.reduce((s,x)=>s+x[1],0)-p.last.n)>.04)throw new Error('rating')}if(p.why.some(x=>x[0]==='康复室'))eased++}}}
ok(rated>20&&eased>0,'every change of form and every rating adds up from its reasons')}
{rng=seeded(11);newGame('mys');const [a]=G.clients,mk=(age,years,ovr)=>{const p=makePlayer(age,ovr,ovr+5);Object.assign(p,{years,ovr0:ovr,start:value(p),rate:8,trust:60});G.clients.push(p);return p},end=(w=26)=>{G.week=w;G.over='season'};
const b=mk(34,3,60),d=mk(22,1,52),e=mk(20,3,58);a.years=3;d.club=G.clubs.filter(c=>c.lg==='mys').sort((x,y)=>y.str-x.str)[0].id;club(d).line={GK:4,DF:4,MF:4,FW:4};club(d).str=63;
e.pledge={k:'move',by:30};e.cool={5:29};e.apps=10;e.goals=3;e.moved=true;e.signed=20;e.visited=1;G.seen={photo:22};G.later=[{w:28,n:5,t:'x'}];G.money=90;ok(nextSeason()===null,'no new season before the old one is over');
end();const cash=G.money,was=d.club,says=nextSeason();
ok(G.season===2&&G.week===1&&!G.over&&G.money===cash&&G.past.length===1&&G.clubs.every(c=>c.pts===0&&c.pl===0),'a new season: week 1, clean tables, the money stays');
ok(a.age===20&&a.years===2&&!G.clients.includes(b)&&says.some(x=>x.name===b.name&&!x.wage)&&says.some(x=>x.name===d.name&&x.wage),'everyone is a year older, contracts a year shorter, 35 is the end');
ok(d.years===1&&d.trust<60&&(d.club!==was||standing(d,club(d))>0),'a contract nobody renewed: kept on terms the club sets, or gone to another');
ok(e.pledge.by===4&&e.cool[5]===3&&e.signed===-6&&G.seen.photo===-4&&G.later[0].w===2&&!e.moved&&!e.visited&&e.apps===0&&e.caps===10&&e.total===3,'what counts in weeks carries over, the numbers of a season start again');
ok(verdict().grown===0,'growth is counted from the start of the season');
const c0=club(a),names=()=>squad(c0).filter(x=>!x.mine).map(x=>x.name),s2=squad(c0);ok(s2.every(x=>x.age<=34)&&JSON.stringify(names())===JSON.stringify(names()),'the men at other clubs get older and are replaced');
const n=G.clients.length;release(a.id);ok(G.clients.length===n-1,'a client can be let go')}
/* the cups */
{rng=seeded(5);newGame('mys');const K=G.cups.mys,ids=G.clubs.filter(c=>c.lg==='mys').map(c=>c.id),all=[...K.next.flat(),...K.bye];
ok(K.next.length===8&&K.bye.length===8&&new Set(all).size===24&&all.every(id=>ids.includes(id))&&K.bye.every(id=>G.clubs[id].tier===1),'all 24 clubs are in the cup, the strongest join later');
const p=G.clients[0],fans=new Set();let apps=0;G.money=500;p.trait='ball';p.club=K.bye[0];
while(!G.over){G.inbox=[];p.trust=80;const wk=G.week,before=p.apps,was=JSON.parse(JSON.stringify(K)),rep=G.rep;nextWeek();
if(CUP_WEEKS.includes(wk)){const t=K.played.at(-1);if(t.length!==was.next.length||t.some(([h,a,x,y,w,pens])=>w!==(x>y?h:x<y?a:w)||pens!==+(x===y)||![h,a].includes(w)))throw new Error('tie');if(p.apps-before===2)apps++}
else if(p.apps-before>([...GROUP_WEEKS,...CONT_WEEKS].includes(wk)?2:1))throw new Error('two games in week '+wk)}
ok(K.played.map(r=>r.length).join()==='8,8,4,2,1'&&K.won===K.played[4][0][4]&&Object.values(G.cups).every(c=>c.won!==null&&G.clubs[c.won].lg===Object.keys(G.cups).find(l=>G.cups[l]===c)),'five rounds and one winner in every country');
ok(G.week===WEEKS&&G.clubs.every(c=>c.pl===ROUNDS)&&Object.values(G.play).every(P=>P.won!==null)&&G.clubs.filter(c=>going(c)==='up').length===20&&G.clubs.filter(c=>going(c)==='down').length===20,'cup and play-off games do not count in the table, and two go up and two down everywhere');
ok(apps>0,'our man plays in the cup as well as the league');
// a cup won: everyone there is glad, and it stays on his record
rng=seeded(5);newGame('mys');const q=G.clients[0];for(let i=0;i<4;i++)advance(G.cups.mys);const [h]=G.cups.mys.next[0];q.club=h;q.trait='ball';q.trust=50;G.week=25;G.clubs[h].str=200;const rep=G.rep;playKnockouts();
ok(G.cups.mys.won===h&&q.trust===56&&G.rep===rep+2&&honours(q).join()==='马来西亚杯'&&honours(q,1).length===1&&honours(q,2).length===0&&/赢得马来西亚杯/.test(q.log.at(-1)[1])&&G.news.some(n=>/夺冠/.test(n.t)&&n.kind==='good'),'a cup won: trust, fame and a line on his record');
const old=JSON.parse(JSON.stringify(G));delete old.cups;delete old.play;delete old.euro;delete old.asia;delete old.income.cup;old.week=17;localStorage.setItem(KEY,JSON.stringify(old));let g=load();ok(g.cups.eng.played.length===3&&g.cups.eng.next.length===2&&!g.play&&g.euro.days.length===3&&g.euro.played.length===1&&g.asia.next.length===2&&g.income.cup===0,'an older save joins the cups where they should be by now');
old.week=26;old.over='season';old.clubs.forEach(c=>c.pl=22);localStorage.setItem(KEY,JSON.stringify(old));g=load();G=g;ok(Object.values(g.play).every(P=>P.won!==null)&&g.cups.eng.won!==null&&Array.isArray(nextSeason())&&G.week===1&&!G.play&&G.cups.eng.played.length===0&&G.euro.played.length===0,'and one whose season was over goes straight on to the next')}
/* the continents' cups, and prize money */
{rng=seeded(9);newGame('eng');
for(const k in CONT){const K=G[k];ok(K.teams.length===16&&K.groups.length===4&&new Set(K.groups.flat()).size===16&&Object.entries(CONT[k].from).every(([l,n])=>K.teams.filter(id=>G.clubs[id].lg===l).length===n)&&K.groups.every(g=>new Set(g.map(id=>G.clubs[id].lg)).size===4),k+': sixteen clubs, and no two from one country in a group')}
ok(Object.keys(LEAGUES).every(l=>CONT[contOf(l)].from[l]),'every country plays in one of them');
const all=[...CUP_WEEKS,...GROUP_WEEKS,...CONT_WEEKS];ok(new Set(all).size===all.length&&all.every(w=>w>=LEAGUE_FROM&&w<LEAGUE_FROM+ROUNDS),'never two cups in one week');
ok(LEVELS.flatMap(x=>x[1]).sort().join()===Object.keys(LEAGUES).sort().join()&&LEVELS.every(([,a],i)=>!i||Math.min(...a.map(l=>LEAGUES[l].goal))>Math.max(...LEVELS[i-1][1].map(l=>LEAGUES[l].goal))),'every country is easy, normal or hard, and the harder ones ask for more');
ok(Object.entries(LEAGUES).every(([l,x])=>CUP_PRIZE.at(-1)*x.goal<CONT[contOf(l)].prize.at(-1)),'no country pays more for its cup than its continent does');
// a whole cup, group games checked by hand
const A=G.asia;for(let i=0;i<3;i++)advance(A);
ok(A.days.length===3&&A.days.every(d=>new Set(d.flatMap(t=>[t[0],t[1]])).size===16)&&A.groups.every(g=>new Set(A.days.flat().filter(t=>g.includes(t[0])).map(t=>[t[0],t[1]].sort().join())).size===6)&&A.days.flat().every(([h,a,x,y,w])=>w===(x>y?h:x<y?a:null)),'everyone in a group meets once');
const T=A.groups.map(g=>groupTable(A,g));ok(T.every(t=>t.every(r=>r.pl===3)&&t.reduce((s,r)=>s+r.gd,0)===0&&t[0].pts>=t[1].pts&&t[1].pts>=t[2].pts)&&T.flat().reduce((s,r)=>s+r.pts,0)===A.days.flat().reduce((s,t)=>s+(t[4]===null?2:3),0),'and the group tables add up');
ok(A.next.length===4&&T.every(t=>A.next.flat().includes(t[0].id)&&A.next.flat().includes(t[1].id))&&A.next[0][0]===T[0][0].id&&A.next[0][1]===T[1][1].id&&A.next[1][1]===T[0][1].id,'two of each go on, and winners meet seconds');
for(let i=0;i<3;i++)advance(A);ok(A.won!==null&&A.played.map(r=>r.length).join()==='4,2,1'&&!A.next.length,'then three rounds to a winner');
// prize money all the way
const E=G.euro,p=G.clients[0],c=G.clubs[E.next[0][0]];Object.assign(p,{club:c.id,trait:'ball',trust:50,rate:10,role:3,inj:0});p.ovr=c.str+12;c.str=300;G.fix=G.fix.map(f=>f.map(()=>[]));
let paid=0;for(const w of [...GROUP_WEEKS,...CONT_WEEKS]){G.week=w;const m=G.money;for(let i=0;i<60;i++){const snap=JSON.stringify(E);playRound();if(p.last&&p.last.cup)break;Object.assign(E,JSON.parse(snap));p.log=[];p.trust=50}paid=r1(paid+G.money-m)}
ok(E.won===c.id&&paid===12.5&&G.income.cup===12.5&&honours(p).join()==='欧冠'&&G.news.some(n=>/奖金 60 万，公司分到 6 万/.test(n.t))&&G.news.some(n=>/欧冠小组第 1，晋级八强/.test(n.t)),'each win pays him, and the agency its cut: '+paid);
p.trait='star';const inn=G.clubs[E.teams.find(id=>id!==c.id)],D={id:p.id,fair:1,fairFee:10,club:inn.id},W={wage:1,fee:5,role:2,years:3,clause:0};p.club=table('mys',2)[0].id;const withE=weigh(D,W).club;E.teams=E.teams.filter(id=>id!==inn.id);ok(withE>weigh(D,W).club,'a club in the European Cup draws the ambitious');
// a European Cup saved before there were groups
const old=JSON.parse(JSON.stringify(G));delete old.asia;old.clubs.forEach(c=>c.str=Math.min(c.str,90));const ids=contTeams('euro'),r16=pairs(ids).map(([h,a])=>[h,a,1,0,h,0]),put=o=>{localStorage.setItem(KEY,JSON.stringify(o));return load()};
old.week=12;old.over='';old.euro={teams:ids,bye:[],next:pairs(r16.map(t=>t[4])),played:[r16],won:null};let g=put(old);G=g;playKnockouts();ok(g.euro.played.length===0&&g.euro.next.length===4&&g.asia.days.length===3,'past its first round, it waits for the last eight');G.week=14;playKnockouts();ok(g.euro.played.length===1&&g.euro.next.length===2&&g.asia.played.length===1,'and is played on without groups');
old.week=8;old.euro={teams:ids,bye:[],next:pairs(ids),played:[],won:null};g=put(old);ok(g.euro.days.length===1&&JSON.stringify(g.euro.teams)===JSON.stringify(ids)&&g.asia.days.length===1,'not yet begun, the same clubs go into groups');
G=g;for(const l in LEAGUES)for(const t of [1,2])table(l,t).forEach((c,i)=>{c.pts=i;c.pl=22});startPlay();for(const l in G.play){advance(G.play[l]);advance(G.play[l])}const be=contTeams('euro'),ba=contTeams('asia');G.week=WEEKS;G.over='season';nextSeason();ok(JSON.stringify(G.euro.teams)===JSON.stringify(be)&&JSON.stringify(G.asia.teams)===JSON.stringify(ba)&&G.income.cup===0&&!G.euro.days.length,'next season the best of the last tables are in them')}
/* the boss makes his own offer */
{const own=(boss,ask,short,seed=4)=>{rng=seeded(seed);newGame('mys');const p=G.clients[0];p.ovr=p.pot=62;p.age=22;p.trust=60;p.wage=.3;p.years=1;club(p).boss=boss;G.energy=3;openDeal(p.id);const D=G.deal,t={...D.terms,years:4,role:standing(p,club(p)),...ask(D)};D.will=total(cost(D,t))-short;const r=offer(t);return {D,t,r,p}};
let n=0;for(const boss in BOSSES)for(const short of [2,6,12,20,29])for(const ask of [D=>({wage:r2(D.fair*1.4),fee:r1(D.fairFee*1.3)}),D=>({wage:r2(D.fair*1.1),role:3,years:2}),D=>({clause:2,years:5,fee:D.fairFee}),D=>({fee:r1(D.fairFee*2.5)})]){const {D,t,r}=own(boss,ask,short);if(r!=='no')throw new Error(r);const C=D.counter;if(!C)continue;n++;
  if(total(cost(D,C.terms))>D.will+.05||JSON.stringify(C.terms)===JSON.stringify(t)||C.terms.wage>t.wage||C.terms.fee>t.fee||/undefined|NaN/.test(C.say)||D.lines.at(-1)[1]!==C.say)throw new Error(boss+' '+short+' '+C.say)}
ok(n>50,'his own offer is always one he can live with, and never better than what we asked ('+n+' of 80)');
const a=own('youth',D=>({wage:r2(D.fair*1.3),years:1}),8);ok(a.D.counter.terms.years===4&&a.D.counter.terms.wage===a.t.wage&&/周薪可以照你的，但是签 4 年/.test(a.D.counter.say),'he gives us the wage and wants the years: '+a.D.counter.say);
const g=own('rich',D=>({wage:r2(D.fair*1.2),fee:r1(D.fairFee*2.5)}),10);ok(g.D.counter.terms.fee<g.t.fee,'a greedy fee is what he cuts first');
ok(own('tight',D=>({wage:r2(D.fair*2)}),40).D.counter===null,'too far apart, he offers nothing');
const m=G.money;let b=own('youth',D=>({wage:r2(D.fair*1.3),years:1,fee:3}),8);const C=b.D.counter.terms,before=G.money;ok(accept()==='signed'&&b.p.wage===C.wage&&b.p.years===C.years&&G.money===r1(before+C.fee)&&b.D.end==='signed','taking his offer signs exactly that');closeDeal();
b=own('youth',D=>({wage:r2(D.fair*1.3),years:1}),8);b.D.counter.terms.wage=.01;ok(accept()==='refused'&&!b.D.end,'but not over the head of the player')}
/* two clubs bidding */
{const table2=(seed=6)=>{rng=seeded(seed);newGame('mys');const p=G.clients[0];p.age=22;p.trust=60;p.wage=.2;const cs=G.clubs.filter(c=>c.lg==='mys'&&c.id!==p.club).slice(0,2);for(const c of cs){c.needs=[p.pos];c.rel=90;c.boss='rich'}p.suitors=cs.map(c=>c.id);p.years=1;p.ovr=p.pot=Math.max(50,cs[0].str);G.energy=3;G.week=2;return {p,cs}};
let {p,cs}=table2();ok(ready(p).length===2&&openAuction(p.id)===''&&G.energy===1&&nextWeek()===false,'two clubs that agreed on a price can be put at one table, and the week waits');
let [a,b]=G.auction.sides;ok(a.club!==b.club&&a.terms.years===4&&a.patience===6,'each starts with its own offer and its own patience');
a.will=b.will=999;for(const k in RAISES){const was=a.terms[k],n=a.patience=9;raiseBid(0,k);if(a.terms[k]===was||a.patience!==n-1)throw new Error('ask '+k)}ok(a.terms.starts===8&&a.terms.bonus===.25&&a.terms.sell===2&&a.terms.clause===1&&a.terms.exit===1&&a.terms.years===3,'everything in a contract can be asked for');
raiseBid(0,'exit');ok(a.patience===8,'what can go no higher costs nothing');
// behind, it goes further than it meant to; ahead, it does not
a.terms={...b.terms,wage:r2(b.terms.wage+.3)};b.will=total(cost(b,raised(b,'fee')))-5;raiseBid(1,'fee');ok(!leads(1)&&b.terms.fee>a.terms.fee&&b.patience===5,'the one behind stretches');b.terms.wage=r2(a.terms.wage*3);b.will=total(cost(b,raised(b,'fee')))-5;const f=b.terms.fee;raiseBid(1,'fee');ok(leads(1)&&b.patience===4&&b.terms.fee===f,'the one ahead does not, and it costs patience all the same');
save();ok(JSON.stringify(load().auction)===JSON.stringify(G.auction),'a reload does not undo it');
b.patience=1;raiseBid(1,'wage');const t=JSON.stringify(b.terms);b.will=999;raiseBid(1,'wage');ok(b.patience===0&&JSON.stringify(b.terms)===t&&/就到这里/.test(G.auction.lines.at(-1)[1]),'out of patience its offer stands as it is');
b.terms.wage=r2(b.fair*1.5);const m=G.money;ok(takeBid(1)==='signed'&&p.club===b.club&&p.wage===r2(b.fair*1.5)&&G.money===r1(m+b.terms.fee)&&!G.auction&&G.deal.end==='signed','and can still be signed');closeDeal();
({p,cs}=table2());openAuction(p.id);const tr=p.trust;leaveAuction();ok(!G.auction&&!(p.cool||{})[cs[0].id],'only listening costs nothing');G.energy=3;openAuction(p.id);raiseBid(0,'fee');leaveAuction();ok(p.trust===tr&&p.suitors.length===2&&cs.every(c=>p.cool[c.id]===G.week+REST&&c.rel===88),'signing with neither costs a few weeks');
({p,cs}=table2());p.suitors.pop();ok(openAuction(p.id)!==''&&G.energy===3,'one club is no auction')}
/* his own club bidding to keep him */
{const set=()=>{rng=seeded(6);newGame('mys');const p=G.clients[0],c=G.clubs.find(c=>c.lg==='mys'&&c.id!==p.club);Object.assign(p,{age:22,trust:60,wage:.2,years:1,suitors:[c.id],forced:true});p.ovr=p.pot=c.str;c.needs=[p.pos];c.rel=90;c.boss='rich';G.energy=3;G.week=2;return {p,c,own:club(p)}};
let {p,c,own}=set();p.wage=5;p.years=4;ok(/合同还长/.test(openAuction(p.id,true))&&openAuction(p.id)!==''&&G.energy===3,'a long contract at a fair wage is left alone');p.years=1;ok(openAuction(p.id,true)===''&&G.energy===1,'with a buyer at the door his own club joins in');
let [a,b]=G.auction.sides;ok(a.club===own.id&&!a.move&&b.club===c.id&&b.move&&a.terms.wage===5,'his own club against the buyer, and never below what he earns');
a.will=1e6;raiseBid(0,'bonus');a.terms.wage=7;const m=G.money;ok(takeBid(0)==='signed'&&p.club===own.id&&p.bonus===.25&&p.signed===2&&!p.moved&&!p.suitors.includes(c.id)&&G.money===r1(m+a.terms.fee),'he stays on the new terms, and the buyer gives up');closeDeal();
p.suitors=[c.id];ok(/才刚签/.test(openAuction(p.id,true))&&!G.auction,'but not again for a while');
({p,c,own}=set());openAuction(p.id,true);const r=own.rel;G.auction.sides[1].terms.wage=3;ok(takeBid(1)==='signed'&&p.club===c.id&&p.moved&&own.rel===r-3,'or he goes');closeDeal();
({p,c,own}=set());openAuction(p.id,true);raiseBid(0,'fee');leaveAuction();ok(/3 周/.test(stayBar(p)),'and after no deal his own club needs time too');({p,c,own}=set());p.suitors=[];ok(openAuction(p.id,true)!==''&&G.energy===3,'without a buyer there is nobody to bid against')}
/* other agencies */
{const set=(h='mys',t=40)=>{rng=seeded(4);newGame(h);const p=G.clients[0];Object.assign(p,{trust:t,ovr:70,pot:75,quiet:0,rate:8});G.inbox=[];return p},court=p=>{G.calm=0;for(let i=0;i<300&&!p.rival;i++)lure();return p.rival};
ok([0,1,2].every(g=>safe(g,1)===55+g*5&&safe(g,2)>safe(g,1)&&safe(g,30)===88)&&safe(2,3)-safe(2,2)>safe(0,3)-safe(0,2),'the line of trust rises with the country and the season, up to 88');
let p=set('mys',55);ok(!court(p),'nobody comes for a man on the line');p=set('mys',54);p.quiet=G.week+1;ok(!court(p),'nor for one who has just signed');
p=set();let r=court(p);ok(r&&r.n===1&&r.rate===5&&G.news.some(n=>n.t.includes(r.by)&&n.t.includes(p.name)),'under it another agency comes, and the paper says so');
lure();lure();ok(r.n===3&&!G.inbox.length,'it takes them weeks');p.trust=60;lure();ok(r.n===2,'trust sends them back');p.trust=10;lure();ok(r.n===4&&G.inbox.length===1&&nextWeek()===false,'without it they go faster, and then he wants an answer');
p.trust=40;const o=EVENTS.poach.o[0];G.money=buyOut(p)-.1;ok(o[2](p),'the fee has to be in the bank');G.money=50;ok(!o[2](p),'and then it can be paid');const m=G.money,x=buyOut(p);answer(0,0);ok(!p.rival&&p.rate===5&&p.trust===50&&G.money===r1(m-x)&&!court(p),'a signing fee keeps him, and they stay away for a while');G.week+=QUIET;ok(court(p).rate===3,'the next one has to offer less still');
p=set();court(p).n=3;lure();rng=()=>.99;const rep=G.rep;ok(/走了/.test(answer(0,1))&&!G.clients.length&&G.rep<rep&&G.news[0].t.includes('跟'),'talking can fail');p=set();court(p).n=3;lure();rng=()=>0;answer(0,1);ok(G.clients.length===1&&!p.rival,'or work');
p=set();court(p).n=3;lure();const m2=G.money,y=r1(buyOut(p)/2);answer(0,2);ok(!G.clients.length&&G.money===r1(m2+y),'and letting him go pays something');
p=set();r=court(p);p.trust=90;lure();ok(!p.rival&&p.quiet===G.week+QUIET,'enough trust and they give up');
p=set();court(p);G.inbox=[{k:'poach',id:p.id,t:'x'}];p.rival=undefined;const old=dress(JSON.parse(JSON.stringify(G)));ok(old.clients[0].rival.n===4,'an offer waiting in an older save still works')}
/* the table of agencies */
for(const l in LEAGUES){rng=seeded(7);newGame(l);if(place()!==10||G.place!==10||firms().length!==10||new Set(firms().map(f=>f.name)).size!==10)throw new Error('ranking '+l)}ok(true,'ten agencies in every country, and a new one starts at the bottom');
{const p=G.clients[0],f=G.firms[5],own=f.own,pts=points(f);p.rival={by:f.name,rate:5,n:4};p.trust=5;G.inbox=[{k:'poach',id:p.id,t:'x'}];const v=value(p);answer(0,2);ok(f.own===own+v&&points(f)>pts&&f.got[0]===p.name,'who takes your player climbs with him');
G.prospects=[{...makePlayer(20,60,70),gone:1}];const sum=()=>G.firms.reduce((s,f)=>s+f.own,0),was=sum();nextWeek();ok(sum()>was,'so does who signs the one you let go by');
G.rep=100;G.clients=[{...p,ovr:99,pot:99,rival:null,trust:90}];G.news=[];G.place=10;ranking();ok(place()<10&&G.place===place()&&/升到第/.test(G.news[0].t),'passing others is news');const top=G.place;G.rep=0;G.clients=[];ranking();ok(G.place>top&&/掉到第/.test(G.news[0].t),'so is falling back');G.news=[];ranking();ok(!G.news.length,'standing still is not');
const old=JSON.parse(JSON.stringify(G));delete old.firms;delete old.place;const o=dress(old);ok(o.firms.length===9&&o.place>=1&&o.place0===o.place,'an older save gets its rivals')}
/* leagues rise and fall */
{rng=seeded(11);newGame('mys');ok(Object.keys(LEAGUES).every(l=>lift(l)===0),'every league starts where it always was');
// eight clubs reach the quarter-finals and the first of each pair always wins
for(const [k,first,out] of [['asia','mys',''],['euro','ita','eng']]){const K=G[k],lgOf=id=>G.clubs[id].lg,a=K.teams.filter(id=>lgOf(id)===first),b=K.teams.filter(id=>lgOf(id)!==first&&lgOf(id)!==out),q=[...a,...b].slice(0,8);K.played=[[0,1,2,3].map(n=>[q[n],q[7-n],1,0,q[n],0]),[[q[0],q[3],1,0,q[0],0],[q[1],q[2],1,0,q[1],0]],[[q[0],q[1],1,0,q[0],0]]];K.won=q[0]}
rng=()=>.5;tides();ok(lift('mys')>0&&lift('eng')<0&&G.swing.mys===lift('mys'),'going further than anyone thought lifts a league, '+lift('mys')+', falling short sinks it, '+lift('eng'));
const c=G.clubs.find(c=>c.lg==='mys'),p=makePlayer(25,60,60);G.lift.mys=0;const w=fairWage(p,c),b=baseOf('mys');G.lift.mys=5;ok(Math.abs(fairWage(p,c)/w-1.2)<.05&&baseOf('mys')>b,'its wages and its young players follow');
G.lift.mys=MAX_LIFT;G.lift.eng=-MAX_LIFT;for(let i=0;i<5;i++)tides();ok(Object.values(G.lift).every(x=>Math.abs(x)<=MAX_LIFT),'there is a limit');
const old=JSON.parse(JSON.stringify(G));delete old.lift;delete old.swing;ok(dress(old).lift&&lift('zzz')===0,'an older save starts level')}
{rng=seeded(5);newGame('ger');const was=G.clubs.map(c=>c.str);while(!G.over){G.inbox=[];G.money=500;nextWeek()}G.clients=[];nextSeason();const l=Object.keys(G.swing).find(l=>G.swing[l]),cs=G.clubs.filter(c=>c.lg===l&&!c.fate),mean=cs.reduce((s,c)=>s+c.str-was[c.id],0)/cs.length;ok(l&&Math.sign(mean)===Math.sign(G.swing[l])&&G.news.some(n=>n.t.startsWith('联赛实力')),'the clubs move with their league, and the paper says so')}
/* bonds */
{rng=seeded(4);newGame('eng');const p=G.clients[0];p.trust=60;ok(bond(p)===0&&line(p)===safe(),'a new man is a stranger');const s0=stays(p);
tie(p,'x',3);tie(p,'x',4);ok(bond(p)===2&&line(p)===safe()-8&&stays(p)===s0+12&&/朋友/.test(G.news[0].t),'what you share makes him harder to lure away, and the paper notices');
tie(p,'x',-99);ok(bond(p)===0&&bondSum(p)===0,'it can be lost, but not below nothing');tie(p,'x',3);ok(bondSum(p)===3,'and built again');
p.ties=[];G.energy=3;visit(p.id);ok(!p.ties.length,'a meal alone is only a meal');p.inj=4;p.visited=0;ok(lowDays(p),'the button says when it counts for more');visit(p.id);ok(bondSum(p)===2&&!lowDays(p),'when he is hurt');p.visited=0;visit(p.id);ok(bondSum(p)===2,'once is enough for a while');p.inj=0;
p.ties=[];p.pledge={k:'raise',by:9};keep(p,'raise');ok(bondSum(p)===3,'a promise kept');tie(p,'x',5);p.pledge={k:'raise',by:G.week};nextWeek();ok(bondSum(p)===4,'and one broken');
p.ties=undefined;p.log=[[3,'签约加入公司',1]];G.season=4;const old=dress(JSON.parse(JSON.stringify(G)));ok(bondSum(old.clients[0])===9,'an older save counts the seasons together')}
{rng=seeded(4);newGame('eng');for(let i=0;i<5;i++)G.clients.push({...G.clients[0],id:900+i,ties:[],rival:null});let n=0;for(G.week=1;G.week<=28;G.week++){const was=G.clients.filter(p=>p.rival).length;for(const p of G.clients)Object.assign(p,{trust:30,quiet:0,ovr:75});lure();n+=Math.max(0,G.clients.filter(p=>p.rival).length-was);G.inbox=[];for(const p of G.clients)if(p.rival&&p.rival.n>=LURE)p.rival=null}ok(n>=2&&n<=3,'however unhappy they all are, '+n+' are courted in a season')}
/* what else can be asked for */
{rng=seeded(8);newGame('mys');const p=G.clients[0],c=club(p);Object.assign(p,{age:24,wage:.3,years:1,trust:60});p.ovr=p.pot=c.str-9;G.energy=3;openDeal(p.id);const D=G.deal,T={...D.terms,role:0};
const c0=total(cost(D,T)),l0=liking(D,T);ok([['starts',8,14],['bonus',.25,.5],['sell',2,4]].every(([k,x,y])=>total(cost(D,{...T,[k]:x}))>c0&&total(cost(D,{...T,[k]:y}))>total(cost(D,{...T,[k]:x})))&&liking(D,{...T,starts:14})>l0&&liking(D,{...T,bonus:.5})>l0&&liking(D,{...T,sell:4})<l0,'each has its price; he likes the first two, our cut he does not');
D.will=999;offer({...T,wage:.5,starts:14,bonus:.5,sell:4});ok(p.starts===14&&p.bonus===.5&&p.sell===4&&p.got===0&&p.from===0,'and is in the contract');closeDeal();
ok(chance(p)>=14/22,'a promised start is a chance to play');let sat=0;for(const s of [1,2,3,4,5,6]){rng=seeded(s);Object.assign(p,{got:0,from:0,inj:0,role:0,form:5});G.inbox=[];const keep=JSON.stringify(G);for(G.week=LEAGUE_FROM;G.week<LEAGUE_FROM+ROUNDS;G.week++){p.inj=0;playRound()}if(p.got<14)sat++;G=JSON.parse(keep);break}
ok(!sat,'by the end of the season he has had them ('+p.got+')');Object.assign(p,{from:11,got:0});ok(due(p)===7,'half a season, half the games')}
{rng=seeded(8);newGame('mys');const p=G.clients[0];Object.assign(p,{starts:0,bonus:.5,sell:4,wage:10,rate:10,role:3,inj:0});club(p).str=200;p.ovr=200;G.week=5;const cut=G.income.cut,m=G.money;playRound();ok(p.last.f<=p.last.a||r2(G.income.cut-cut)===.5,'a win pays him half a week more, and us our cut');
const to=G.clubs.find(x=>x.lg==='mys'&&x.id!==p.club);p.ovr=p.pot=60;club(p).str=60;p.trust=90;G.week=2;p.suitors=[to.id];G.energy=3;to.needs=[p.pos];to.rel=100;to.boss='rich';p.forced=true;const bid=price(p,to).bid,was=G.money;if(openDeal(p.id,to.id))throw new Error('sell');G.deal.will=1e6;ok(offer({...G.deal.terms,wage:30,fee:1})==='signed'&&Math.abs(G.money-was-1-r1(bid*.04))<.11&&G.deal.result.sold===r1(bid*.04)&&!p.sell,'when he is sold we get our cut of the fee: '+r1(bid*.04));closeDeal();
Object.assign(p,{starts:14,got:5,from:3,sell:2,years:3,age:22});for(const l in LEAGUES)for(const t of [1,2])table(l,t).forEach(c=>c.pl=22);startPlay();for(const l in G.play){advance(G.play[l]);advance(G.play[l])}G.week=WEEKS;G.over='season';nextSeason();ok(p.starts===14&&p.got===0&&p.from===0&&p.sell===2,'a new season counts the starts again');p.years=1;for(const l in LEAGUES)for(const t of [1,2])table(l,t).forEach(c=>c.pl=22);startPlay();for(const l in G.play){advance(G.play[l]);advance(G.play[l])}G.week=WEEKS;G.over='season';nextSeason();ok(!p.starts&&!p.sell&&!p.bonus,'and a contract that runs out takes them with it')}
/* two divisions */
{rng=seeded(21);newGame('mys');G.open=['mys'];const two=(l,t)=>G.clubs.filter(c=>c.lg===l&&c.tier===t).length,all=()=>Object.keys(LEAGUES).every(l=>two(l,1)===12&&two(l,2)===12);
ok(all()&&G.fix.length===20&&G.clubs.every(c=>divOf(c)&&(c.tier===1||c.str<=LEAGUES[c.lg].str[1]+2)),'every country has a second division of 12, and it is weaker');
const top=table('mys',1),low=table('mys',2);[...top].forEach((c,i)=>{c.pts=60-i;c.pl=22});[...low].forEach((c,i)=>{c.pts=60-i;c.pl=22});
const mk=(c,o)=>{const p=makePlayer(20,c.str,c.str+6);Object.assign(p,{club:c.id,years:3,rate:8,trust:60,wage:1,start:0,ovr0:p.ovr,trait:'ball',...o});G.clients.push(p);return p},a=mk(top[11],{}),b=mk(top[10],{exit:1}),d=mk(low[0],{}),e=mk(top[3],{});
ok(going(top[11])==='down'&&going(top[9])===''&&going(low[0])==='up'&&going(low[1])==='play'&&going(low[4])==='play'&&going(low[5])===''&&risky(top[8])&&!risky(top[7])&&!risky(low[11]),'the last two go down, the first comes up, the next four play off, the last four are in danger');
startPlay();const P=G.play.mys;ok(P.next[0][0]===low[1].id&&P.next[0][1]===low[4].id&&P.next[1][0]===low[2].id,'second plays fifth, third plays fourth');
advance(P);ok(P.next.length===1&&going(low[1])===(P.next.flat().includes(low[1].id)?'play':''),'two are left for the final');advance(P);const won=G.clubs[P.won];ok(low.slice(1,5).includes(won)&&going(won)==='up'&&low.filter(c=>going(c)).length===2,'and the winner goes up with the champion');
for(const l in G.play)if(l!=='mys'){advance(G.play[l]);advance(G.play[l])}for(const c of G.clubs)c.pl=22;
G.week=WEEKS;G.over='season';const says=nextSeason();
ok(all()&&top[11].tier===2&&top[10].tier===2&&low[0].tier===1&&won.tier===1&&!G.play&&top[9].tier===1&&G.fix.every(f=>f[0].flat().every(id=>G.clubs[id].tier===G.clubs[f[0][0][0]].tier)),'four clubs change places, and the new fixtures know it');
ok(a.wage===.75&&b.wage===1&&a.trust===55&&d.trust===65&&e.trust===60&&says.some(x=>x.name===a.name&&/降级/.test(x.what))&&G.news.some(n=>/升上大马超级/.test(n.t)),'going down costs a man a quarter of his wage unless his contract lets him out');
const buyer=top[0],v=value(b);b.role=a.role=2;ok(price(b,buyer).ask===Math.round(v*EXIT)&&price(a,buyer).ask===Math.round(value(a)*1.2*.8),'a club that went down sells for less, half the value with the way out');
G.energy=9;const D0={id:e.id,club:top[9].id,fair:1,fairFee:10,risk:true},t={wage:1,fee:5,role:2,years:3,clause:0};ok(total(cost(D0,{...t,exit:1}))>total(cost(D0,t))&&liking(D0,{...t,exit:1})>liking(D0,t),'the way out costs something at a club in danger, and the player likes it');
// a save from before: it gets its second divisions, with the rounds already gone
newGame('mys');const old=JSON.parse(JSON.stringify(G));old.week=10;old.clubs=old.clubs.slice(0,120);old.clubs.forEach(c=>delete c.tier);old.fix=old.fix.slice(0,10);localStorage.setItem(KEY,JSON.stringify(old));const g=load();
ok(g.clubs.length===240&&g.clubs.every((c,i)=>c.id===i&&c.tier&&c.style&&c.needs.length>=2)&&g.fix.length===20&&g.clubs.slice(120).every(c=>c.pl===5)&&new Set(g.clubs.map(c=>c.name)).size===240,'an older save gets its second divisions, with the rounds already gone played');
G=g;G.inbox=[];ok(nextWeek()&&G.clubs[130].pl===6,'and plays on')}
newGame('mys');
const old=JSON.parse(JSON.stringify(G));for(const k of ['fac','scouts','pool','spent','season','base','past'])delete old[k];localStorage.setItem(KEY,JSON.stringify(old));const g=load();ok(g.scouts.length===1&&g.pool.length===3&&g.spent===0&&g.season===1&&g.base===20&&g.past.length===0,'a save from before the rooms still opens')}

/* bots play whole seasons. think: reads hints and bosses; greedy: double fees and 12%; wild: random choices; idle: nothing */
function deal(kind){
  const D=G.deal,p=client(D.id);
  // is there any offer both would sign? (best fee found)
  let best=-1;for(let w=.5;w<2;w+=.05)for(const role of [0,1,2,3])for(const clause of [0,2])for(const years of [2,3,4]){const t={wage:r2(D.fair*w),role,years,clause,fee:0},room=D.will-total(cost(D,t));if(liking(D,t)>=0)best=Math.max(best,room)}
  const z=stats.zone;z[D.move?'move':'stay'].push(best>=3);
  let t={...D.terms,years:p.age<=23?4:3,role:Math.max(1,standing(p,G.clubs[D.club]))};
  if(kind==='wild'){t={wage:r2(D.fair*(.7+rng())),role:ri(0,3),years:ri(1,5),fee:r1(D.fairFee*rng()*2),clause:ri(0,2)}}
  else if(kind==='greedy'){t.wage=r2(D.fair*1.25);t.fee=r1(D.fairFee*2.2)}
  else{const b=G.clubs[D.club].boss;t.wage=r2(D.fair*{rich:1.35,tight:1.05,youth:1.2,blunt:1.25}[b]);t.fee=r1(D.fairFee*{rich:1.4,tight:1.2,youth:1.4,blunt:.8}[b]);if(b==='tight'&&p.trait==='ball')t.role=Math.min(3,t.role+1)}
  for(let i=0;i<14&&!D.end;i++){
    const r=offer(t);if(D.end)break;if(D.over){accept();break}
    if(r==='refused'){t.wage=r2(t.wage*1.08);if(kind==='greedy')t.fee=r1(t.fee*.9);if(i>10)break;continue}
    if(kind==='wild'){t.wage=r2(t.wage*(.8+rng()*.3));continue}
    // his own offer: take it near the end if the player is happy, until then ask for a little more
    const say=D.lines.at(-1)[1],own=D.counter&&D.counter.terms;
    if(own){stats.counters++;// a thinker works out how much is missing, and sees whether the player can spare it in wages
      const a=BOSSES[G.clubs[D.club].boss].a,alt={...t,wage:r2(t.wage-D.fair*(total(cost(D,t))-total(cost(D,own)))/(a.wage*90)-.005)};
      if(kind==='think'&&!/差一点/.test(say)&&liking(D,alt)>=0){t=alt;continue}
      if(liking(D,own)>=0&&(D.patience<=2||kind==='greedy')){stats.taken++;accept();break}t={...own};if(liking(D,t)<0){t.wage=r2(t.wage*1.06);t.fee=r1(t.fee*.7)}else t.fee=r1(t.fee+D.fairFee*.1)}
    else if(/薪水/.test(say))t.wage=r2(t.wage*.9);else if(/代理费/.test(say))t.fee=r1(t.fee*.7);else if(/年数/.test(say))t.years=p.age<=23?4:p.age<=29?3:2;else if(/教练/.test(say))t.role=Math.max(0,t.role-1);else t.clause=0;
    if(kind==='think'&&D.patience===2&&!D.used.bluff&&rivalsFor(D))play('bluff');if(kind==='think'&&D.patience===2&&G.clubs[D.club].rel>=45)play('favor');
  }
  const won=D.end==='signed';if(won&&D.result.gap<-12)stats.left++;won?closeDeal():leaveDeal();return won;
}
// two clubs at the table: whoever is behind is asked for more, until both have warned us
function bid(){
  const A=G.auction;for(let n=0;n<40;n++){const i=leads(0)?1:0,j=A.sides[i].patience?i:1-i,D=A.sides[j];if(!D.patience)break;raiseBid(j,liking(D,D.terms)<2?'wage':D.terms.fee<D.fairFee*1.3?'fee':bidWant&&canRaise(D,bidWant)?bidWant:'wage')}
  const best=[0,1].filter(i=>liking(A.sides[i],A.sides[i].terms)>=0).sort((a,b)=>A.sides[b].terms.fee-A.sides[a].terms.fee)[0];
  if(best===undefined){leaveAuction();return false}takeBid(best);stats.bidGain.push(G.deal.result.gap);stats.bidFee.push(G.deal.last.fee/G.deal.fairFee);closeDeal();return true;
}
let stats,where={},bidWant='sell';
// plan: rooms to build in order, as money allows, and whether scouts do the looking
function manage(plan){
  if(plan.press&&G.clients.length){const p=[...G.clients].sort((a,b)=>b.form-a.form).find(p=>!p.suitors.length&&!rumourBar(p,'praise'));if(p)rumour(p.id,'praise')}
  for(const k of plan.rooms||[])if(lv(k)<(plan.top||1)&&G.week<=14&&G.money>=roomCost(k)+(plan.keep||6)*scale())build(k);
  if(plan.scouts&&G.clients.length<maxClients()-1&&G.prospects.filter(p=>!p.cold).length<3){const x=[...G.pool].sort((a,b)=>b.eye-a.eye)[0];if(x&&G.scouts.length<maxScouts()&&G.week<15&&G.money>hireFee(x)+8*scale())hire(x.id);for(const s of G.scouts)if(!s.out)send(s.id,{lg:pick(G.open),pos:'',k:G.money>12*scale()?'camp':'lower',weeks:2})}
}
function season(seed,kind,home,plan={}){
  if(seed){rng=seeded(seed);newGame(home)}  // without a seed the same agency plays on
  stats={final:0,wooed:0,lost:0,stays:0,counters:0,taken:0,bids:0,bidGain:[],bidFee:[],deals:0,broken:0,moves:0,signed:0,left:0,zone:{move:[],stay:[]},price:[]};
  while(!G.over){
    while(G.inbox.length){const e=EVENTS[G.inbox[0].k];if(G.inbox[0].k==='poach')stats.final++;answer(0,kind==='idle'?e.o.length-1:G.inbox[0].k==='poach'&&kind==='think'?(G.money>buyOut(client(G.inbox[0].id))+2*scale()?0:1):ri(0,e.o.length-1))}
    if(kind!=='idle')manage(plan);
    if(kind!=='idle')for(let g=0;g<12&&G.energy>0;g++){
      const risk=kind==='think'&&!plan.careless&&G.clients.find(p=>(p.rival||p.trust<safe())&&p.trust<safe()+4&&p.visited!==G.week);if(risk&&!visit(risk.id))continue;
      const p=G.clients.find(p=>(p.years<=1||p.wage<fairWage(p)*.75)&&!renewBar(p)&&!((p.cool||{})[p.club]>G.week)),mv=G.clients.find(p=>p.suitors.length&&!((p.cool||{})[p.suitors[0]]>G.week)&&!(G.week<4&&p.years<1));
      const hot=kind==='think'&&G.energy>=AUCTION_ENERGY&&G.clients.find(p=>ready(p).length>1);const keep=!hot&&kind==='think'&&G.energy>=AUCTION_ENERGY&&G.clients.find(p=>!stayBar(p));if(hot&&!openAuction(hot.id)||keep&&!openAuction(keep.id,true)){stats.bids++;if(bid()){stats.deals++;if(hot||keep.moved)stats.moves++;else stats.stays++}else stats.broken++;continue}
      if(mv){const c=G.clubs[mv.suitors[0]],q=price(mv,c);stats.price.push(q.bid>=q.ask);if(q.bid>=q.ask&&!openDeal(mv.id,c.id)){if(deal(kind)){stats.deals++;stats.moves++}else stats.broken++;continue}mv.suitors.shift();continue}
      if(p&&!openDeal(p.id)){deal(kind)?stats.deals++:stats.broken++;continue}
      const x=G.prospects.filter(p=>!p.cold).sort((a,b)=>b.est[0]+b.est[1]-a.est[0]-a.est[1])[0];
      if(x&&G.clients.length<maxClients()-1&&!startTalk(x.id)){const t=TRAITS[x.trait],say3=kind==='think'||kind==='greedy'?[...t.likes,...Object.keys(PITCH).filter(k=>!t.likes.includes(k)&&k!==t.hates)].slice(0,3):shuffle(Object.keys(PITCH)).slice(0,3);say3.forEach(say);if(kind==='wild'||G.talk.mood<signBar(x,8))pledge('raise');if(askSign(kind==='greedy'?12:8).ok)stats.signed++;continue}
      const w=G.clients.find(p=>!p.moved&&!p.suitors.length&&p.wage<fairWage(p)*1.3);
      if(w){const c=G.clubs.filter(c=>isOpen(c.lg)&&c.id!==w.club&&!barred(w,c)&&c.needs.includes(w.pos)&&standing(w,c)>=1&&!((w.cool||{})[c.id]>G.week)).sort((a,b)=>b.str-a.str)[0];if(c){pitchTo(w.id,c.id);continue}}
      if(G.clients.length<maxClients()-1&&G.prospects.length<(plan.scouts?1:3)&&G.money>3){scout(G.money>12?'camp':'lower',pick(G.open));continue}
      const low=[...G.clients].sort((a,b)=>a.trust-b.trust)[0];if(low&&low.trust<85&&!plan.careless&&!visit(low.id))continue;
      break;
    }
    const had=G.clients.length,was=G.clients.filter(p=>p.rival).length;nextWeek();stats.wooed+=Math.max(0,G.clients.filter(p=>p.rival).length-was);if(!isFinite(G.money)||G.clients.some(p=>!isFinite(p.form+p.wage+p.trust+p.ovr)))throw new Error('NaN');
  }
  for(const p of G.clients)if(p.moved)where[club(p).lg]=(where[club(p).lg]||0)+1;
  return {...verdict(),opened:G.open.length,money:G.money,rep:G.rep,n:G.clients.length,over:G.over,...stats,...G.income};
}
/* every screen draws, in every week of a few seasons */
{const el={addEventListener(){},dataset:{},classList:{},focus(){}},draw=(n,h)=>{if(/undefined|NaN|\\[object/.test(h))throw new Error(n+': '+h.match(/.{60}(undefined|NaN|\\[object).{40}/s))};
globalThis.document={querySelector:s=>s==='#feel'||s==='.chat'?null:el,activeElement:null};globalThis.window={scrollTo(){}};
loadPage();
const see=()=>{ACT.tab('clubs');{const E=G.euro;G.euro={...E,groups:null,days:[]};draw('no groups',vCont('euro',''));G.euro=E}for(const t of ['1','2','cup','euro','asia']){ACT.tier(t);draw('clubs '+t,vMain())}for(const t of ['mine','find','rooms','news','clubs']){ACT.tab(t);for(const p of G.clients){ui('open='+p.id);draw(t,vMain())}}
  for(const p of [...G.clients,...G.prospects.slice(0,2)])draw('player',vPlayer(p));for(const c of [pick(G.clubs),...G.clients.map(club)])draw('club',vClub(c))};
for(let i=0;i<2e6;i+=977)draw('face '+i,face(i,'#2c5f4a',i%2?'coach':false,'mys'));
let deals=0,talks=0,auctions=0,backs=0;draw('home',vHome());draw('pick',vPick());
for(let i=0;i<6;i++){rng=seeded(i*77+5);newGame(Object.keys(LEAGUES)[i]);while(!G.over){see();while(G.inbox.length)ACT.answer('0,0');see();
  const c=pick(G.clients.length?G.clients:[null]);G.energy=9;if(c)for(const to of [undefined,...c.suitors])if(!openDeal(c.id,to)){ui('draft={...G.deal.terms}');draw('deal',vDeal());const t={...G.deal.terms,wage:r2(G.deal.fair*2),role:2};G.deal.will=pick([999,-999,total(cost(G.deal,t))-10]);for(let n=0;n<5&&!G.deal.end;n++){offer(t);if(G.deal.counter)backs++;draw('deal',vDeal())}if(G.deal.end)draw('end',vDeal());leaveDeal();deals++;break}
  const au=G.clients.find(p=>windowNow()&&!p.moved);if(au&&G.week%3===1){const cs=G.clubs.filter(c=>c.id!==au.club&&!barred(au,c)).slice(0,2);au.suitors=cs.map(c=>c.id);cs.forEach(c=>{c.needs=[au.pos];c.rel=100;c.boss='rich'});au.forced=true;G.energy=9;if(!openAuction(au.id,G.week%2&&!stayBar(au))){auctions++;for(let n=0;n<12;n++){draw('auction',vAuction());raiseBid(n%2,pick(Object.keys(RAISES)))}const i=[0,1].find(i=>liking(G.auction.sides[i],G.auction.sides[i].terms)>=0);if(i===undefined)leaveAuction();else{takeBid(i);draw('bought',vDeal());closeDeal()}}}
  const x=G.prospects.find(p=>!p.cold);if(x&&!startTalk(x.id)){draw('talk',vTalk());say('play');pledge('raise');draw('talk',vTalk());askSign(8);talks++}
  nextWeek();if(G.over){draw('over',vOver());if(G.over==='season'&&G.season<3){ACT.next();draw('summer',vMain())}}}}
ok(deals>10&&talks>5&&auctions>3&&backs>3,'every screen draws: '+deals+' deals, '+backs+' offers from a boss, '+auctions+' auctions, '+talks+' talks')}
const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10;
const run=(kind,home='mys',plan)=>{const r=Array.from({length:40},(_,i)=>season(i*131+17,kind,home,plan)),t={};r.forEach(x=>t[x.over==='broke'?'破产':x.title]=(t[x.over==='broke'?'破产':x.title]||0)+1);
  console.log('  '+kind.padEnd(7)+['score','opened','money','deal','cut','rep','trust','grown','n','signed','deals','moves','broken','left'].map(k=>k+' '+avg(r.map(x=>x[k]))).join(', ')+'  '+JSON.stringify(t));for(const k of ['move','stay']){const a=r.flatMap(x=>x.zone[k]);console.log('    '+k+': '+a.length+' talks, could be agreed '+Math.round(a.filter(Boolean).length/a.length*100)+'%')}const q=r.flatMap(x=>x.price);if(q.length)console.log('    clubs agree on the price '+Math.round(q.filter(Boolean).length/q.length*100)+'%, best score '+Math.max(...r.map(x=>x.score)));console.log('    moved to '+JSON.stringify(where));where={};return avg(r.map(x=>x.score))};
const think=run('think'),greedy=run('greedy'),wild=run('wild'),idle=run('idle'),builds=run('think','mys',{scouts:true,rooms:['home','gym'],top:2});
ok(think>greedy+3&&think>wild+3&&Math.min(greedy,wild)>idle+5,'thinking beats greed and guessing, and both beat doing nothing');ok(builds>think+2&&builds<think+20,'scouts and rooms are worth their money, but do not play the game for you');
{const S=[[],[],[],[]];for(let i=0;i<15;i++)for(let y=0;y<4;y++){S[y].push(season(y?0:i*131+17,'think','mys',{scouts:true,rooms:['home','gym'],top:3}).score);if(G.over==='broke')break;nextSeason()}
console.log('  seasons '+S.map(avg).join(', '));ok(S[3].length>=12&&Math.abs(avg(S[3])-avg(S[0]))<25,'the fourth season is neither a walkover nor hopeless')}
if(failed)throw new Error(failed+' failed');
`,ctx);
