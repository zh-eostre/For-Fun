/* settings, kept on this device apart from the save. sound on/off has its own switch in sound.js */
const SET_KEY=KEY+'-settings';
const MODES={easy:['轻松',1.4,'客人多等四成，适合慢慢玩。'],normal:['普通',1,'标准的节奏。'],hard:['紧张',.8,'客人少等两成，手要快。']};
// which key does what: dish0-3 the menu from the left, pan0-3 the stoves, seat0-3 the guests
const BINDS={dish0:'1',dish1:'2',dish2:'3',dish3:'4',pan0:'Q',pan1:'W',pan2:'E',pan3:'R',seat0:'A',seat1:'S',seat2:'D',seat3:'F',chili:'X',trash:'Z',pause:'P',mute:'M'};
const ARROWS={ARROWUP:'↑',ARROWDOWN:'↓',ARROWLEFT:'←',ARROWRIGHT:'→'};
const SET={vol:50,mode:'normal',keys:true,binds:{...BINDS}};
// the key pressed, as shown on its label; '' for one that can't be used (Enter, Tab and Space work the buttons).
// a Chinese input method can hide the letter, so then it's read from the key's position
function keyOf(e){
  const k=e.key.toUpperCase();if(ARROWS[k])return ARROWS[k];
  if(/^[!-~]$/.test(k))return k;
  const m=/^(?:Key|Digit|Numpad)([A-Z0-9])$/.exec(e.code||'');return m?m[1]:'';
}
// give an action a key; whatever had it gets the old one in exchange
function bind(act,key){
  const b={...SET.binds},other=Object.keys(b).find(a=>b[a]===key);
  if(other)b[other]=b[act];b[act]=key;setOpt('binds',b);return other&&other!==act?other:'';
}
try{
  const s=JSON.parse(localStorage.getItem(SET_KEY))||{};
  if(s.vol>=0&&s.vol<=100)SET.vol=s.vol;if(Object.hasOwn(MODES,s.mode))SET.mode=s.mode;SET.keys=s.keys!==false;
  const b=Object.keys(BINDS).map(a=>s.binds&&s.binds[a]);
  if(b.every(k=>typeof k==='string'&&/^[!-~↑↓←→]$/.test(k))&&new Set(b).size===b.length)Object.keys(BINDS).forEach((a,i)=>SET.binds[a]=b[i]);
}catch(e){}
function applySet(){patience=MODES[SET.mode][1];document.documentElement.classList.toggle('nokeys',!SET.keys)}
function setOpt(k,v){SET[k]=v;applySet();try{localStorage.setItem(SET_KEY,JSON.stringify(SET))}catch(e){}}
applySet();
