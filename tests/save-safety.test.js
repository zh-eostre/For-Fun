// A save is never lost quietly: starting over asks first, an unreadable save is kept, a failed autosave says so.
require('./harness').run(`
const btn=()=>({dataset:{},textContent:'',innerHTML:'',isConnected:true}),start=String(TEAMS.findIndex(t=>t.div===DIVS.length-1));
const openStart=()=>{S=null;UI={tab:'home',view:'main',mf:{...MF0}};render();return els.app.innerHTML};
newGame(+start,teamNames());S.season=9;save();
{openStart();const b=btn();ACT.start(start,b);ok(JSON.parse(store[KEY]).season===9,'one click on a club keeps the old save');
  ACT.start(start,b);ok(JSON.parse(store[KEY]).season===1,'the second click starts over')}
const good=store[KEY],broken=JSON.parse(good);broken.v=3;broken.teams.forEach(t=>delete t.players);
for(const [what,text] of [['cut short',good.slice(0,500)],['from a newer version',good.replace('"v":'+SAVE_V,'"v":'+(SAVE_V+1))],['without our club',good.replace(/"my":\\d+/,'"my":999')],['failing halfway through its upgrade',JSON.stringify(broken)]]){
  store[KEY]=text;const h=openStart();
  ok(S===null&&/存档读不了/.test(h)&&/data-act="badSave"/.test(h)&&store[BAD_KEY]===text,'a save '+what+': reported and copied');
  const b=btn();ACT.start(start,b);ok(store[KEY]===text,'  and not replaced by one click');
}
{const b=btn();ACT.start(start,b);ACT.start(start,b);const kept=store[BAD_KEY];ok(kept&&JSON.parse(store[KEY]).season===1&&store[BAD_KEY]===kept,'a new game leaves the copy alone');
  ok(/data-act="badSave"/.test(openStart()),'the copy can still be downloaded afterwards');S=load()}
const set=localStorage.setItem;localStorage.setItem=()=>{throw new Error('quota')};
save();render();ok(/自动保存失败/.test(els.app.innerHTML),'a failed autosave shows a warning');
localStorage.setItem=set;save();render();ok(!/自动保存失败/.test(els.app.innerHTML),'and it goes once saving works');
const dir={name:'saves',queryPermission:async()=>'granted',getFileHandle:async()=>({createWritable:async()=>({write:async()=>{},close:async()=>{}})})};
window.showDirectoryPicker=async()=>dir;UI.saveFiles=[{name:'old',time:1}];
exportSave(false).then(()=>ok(UI.saveFiles===null,'an export clears the outdated file list'));
`);
