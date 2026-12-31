/* sound effects, made on the spot with the Web Audio API. the on/off choice is kept on this device */
const SOUND_KEY=KEY+'-sound';
let audio=null,out=null,soundOn=true;try{soundOn=localStorage.getItem(SOUND_KEY)!=='off'}catch(e){}
function setSound(on){soundOn=on;try{localStorage.setItem(SOUND_KEY,on?'on':'off')}catch(e){}}
// one note: pitch (or [from, to]), start and length in seconds, volume, wave shape
function note(f,at,len,vol=.12,type='sine'){
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+at,[a,b]=[].concat(f,f);
  o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+len);
  o.connect(g).connect(out);o.start(t);o.stop(t+len+.02);
}
// filtered noise around a pitch: sizzling, shaking
function hiss(f,at,len,vol){
  const n=Math.ceil(audio.sampleRate*len),buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=audio.createBufferSource(),q=audio.createBiquadFilter(),g=audio.createGain();
  s.buffer=buf;q.type='bandpass';q.frequency.value=f;q.Q.value=.7;g.gain.value=vol;
  s.connect(q).connect(g).connect(out);s.start(audio.currentTime+at);
}
const SFX={
  tap:()=>note(520,0,.06,.06,'triangle'),
  cook:()=>{hiss(5200,0,.7,.16);hiss(2600,0,.25,.12)},
  ready:()=>{note(1319,0,.35,.13);note(1976,.09,.45,.1)},
  take:()=>{note([300,480],0,.09,.12,'triangle')},
  chili:()=>[0,.08,.16].forEach(t=>hiss(7000,t,.06,.3)),
  trash:()=>{note([260,110],0,.18,.12,'triangle');hiss(900,0,.15,.15)},
  arrive:()=>{note(660,0,.12,.06,'triangle');note(880,.1,.16,.06,'triangle')},
  good:()=>{const up=2**(Math.min(N?N.combo:1,9)/12);note(932*up,0,.09,.1,'square');note(1245*up,.08,.35,.08,'square')},  // higher with every one in a row
  rush:()=>{[523,659,784,1047,1319].forEach((f,i)=>note(f,.1+i*.06,.3,.1,'triangle'));hiss(3000,.1,.8,.12)},
  bad:()=>{note([233,196],0,.18,.09,'sawtooth');note([196,147],.18,.3,.09,'sawtooth')},
  burnt:()=>{hiss(1200,0,.6,.25);note([180,90],0,.4,.12,'sawtooth')},
  buy:()=>[784,988,1319].forEach((f,i)=>note(f,i*.07,.2,.09,'triangle')),
  open:()=>[392,523,659,784].forEach((f,i)=>note(f,i*.1,.3,.1,'triangle')),
  close:()=>[784,659,523,659,1047].forEach((f,i)=>note(f,i*.12,i===4?.8:.25,.1,'triangle')),
  no:()=>note(170,0,.1,.08,'square')
};
function sfx(k){
  const C=window.AudioContext||window.webkitAudioContext;if(!soundOn||!SFX[k]||!C)return;
  try{
    if(!audio){audio=new C();out=audio.createGain();out.connect(audio.destination)}
    out.gain.value=SET.vol/50;  // 50 is the level the sounds were made for
    if(audio.state==='suspended')audio.resume();SFX[k]();
  }catch(e){}  // no sound is never a reason to stop the game
}
