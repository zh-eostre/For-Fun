// The honours room's personal awards: by season (one line a player with his awards, the team of the season as
// one line of names) or by player (what each won and how often), instead of a line for every award and place.
require('./harness').run(`
newGame(TEAMS.findIndex(t=>t.div===2),teamNames());UI.guide=null;UI.tab='honours';render();
ok(/还没有球员拿过个人奖项/.test(els.app.innerHTML),'nothing won yet: a line saying so');
const ps=my().players,w=(p,stat)=>({name:p.name,pos:p.pos,team:my().name,tid:S.my,stat}),A=ps[5],B=ps[0];
S.records.push({season:1,my:S.my,champs:['a','b','c'],cup:'d',div:2,rank:1,awards:[{},{},{mvp:w(A,'7.80'),boot:w(A,'15 球'),ast:w(A,'9 次助攻'),gk:w(B,'6.90')}],xi:[[],[],ps.slice(0,6).map(p=>w(p,''))]},
  {season:2,my:S.my,champs:['a','b','c'],cup:'d',div:2,rank:1,awards:[{},{},{}],xi:[[],[],[w(A,''),w(B,'')]]});
render();let h=els.app.innerHTML;
ok(/4 个奖项 · 最佳阵容 8 人次/.test(h)&&!bad(h),'the count: 4 awards and 8 places in the team of the season');
const s1=h.split('class="awseason"')[2]||'';
ok((h.match(/class="awseason"/g)||[]).length===2&&h.indexOf('第 2 季')<h.indexOf('第 1 季'),'by season: a card a season, newest first');
ok((s1.match(new RegExp('class="awname">'+A.name,'g'))||[]).length===1&&/金靴 <small>15 球/.test(s1)&&/助攻王 <small>9 助/.test(s1),'one line for a player with three awards, the goals and assists shown');
ok((s1.match(/class="awxi"/g)||[]).length===1&&(s1.split('class="awxi"')[1].match(/<span>/g)||[]).length===6,'the team of the season as one line of six names');
ACT.awv('player');h=els.app.innerHTML;
ok((h.match(/class="awrow awp"/g)||[]).length===6&&!bad(h),'by player: one line each');
const first=h.split('class="awrow awp"')[1];ok(first.includes(A.name)&&/最佳阵容 <small>×2/.test(first)&&/第 1、2 季/.test(first)&&/现役/.test(first),'the most decorated first, with how often and when');
my().players=my().players.filter(p=>p!==B);render();ok(new RegExp(B.name+'<small>[^<]*已离队').test(els.app.innerHTML),'one who has left is marked');
`);
