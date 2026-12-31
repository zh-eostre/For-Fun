/* drawings, as inline SVG */
const svg=(box,body,cls='')=>`<svg class="${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
const ball=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const FOOD={
  cha:`<path d="M27 4l-4 14" stroke="#e8502f" stroke-width="4" stroke-linecap="round"/><path d="M11 15h26l-3 29H14z" fill="#d9a877"/><path d="M11 15h26l-.8 7H11.800z" fill="#f3dcc0"/>${[[18,39],[24,40],[30,39],[21,34],[27,34]].map(p=>ball(...p,2.600,'#3a2018')).join('')}<rect x="9" y="12" width="30" height="5" rx="2.500" fill="#fff6e4"/>`,
  chuan:[0,1].map(i=>`<g transform="translate(${i*11-5} ${i*5-2})"><path d="M9 43L36 7" stroke="#e3bd7c" stroke-width="2.500" stroke-linecap="round"/>${[[17,32],[22,25.500],[27,19],[32,12.500]].map(([x,y],j)=>`<rect x="${x-5}" y="${y-4}" width="10" height="8" rx="3" fill="${j%2?'#8a3d1f':'#b4552a'}" transform="rotate(-53 ${x} ${y})"/>`).join('')}</g>`).join(''),
  fen:`<ellipse cx="24" cy="21" rx="18" ry="10" fill="#e9b04c"/><path d="M9 20q5-9 10 0t10 0 10 0M12 15q6-6 11 1t13-1" stroke="#c98322" stroke-width="2" fill="none"/><path d="M15 14l5 3M30 13l-4 4M24 11l1 5" stroke="#4f9a52" stroke-width="3" stroke-linecap="round"/><path d="M4 22h40q-2 19-20 19T4 22z" fill="#d9e6e2"/><path d="M6 28q3 10 18 10t18-10" stroke="#2f7f8f" stroke-width="2.500" fill="none"/>`,
  tofu:`<path d="M3 27h42l-5 14H8z" fill="#f6ead2"/>${[[7,16],[19,12],[30,17]].map(([x,y])=>`<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="#4a3a2c"/><rect x="${x}" y="${y}" width="13" height="5" rx="2" fill="#6d5741"/>`).join('')}<path d="M10 17q8 5 14-1t15 3" stroke="#e8502f" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  oyster:`<ellipse cx="24" cy="28" rx="21" ry="13" fill="#d9e6e2"/><path d="M8 26q1-11 14-10 17-3 18 8 1 11-15 11T8 26z" fill="#f2c14e"/>${[[17,24],[27,22],[23,30],[33,27]].map(p=>ball(...p,3.600,'#8f9a92')).join('')}<path d="M12 29l5 2M29 32l5-1M21 19l4 1" stroke="#4f9a52" stroke-width="2.500" stroke-linecap="round"/><path d="M13 22q10 7 23-1" stroke="#d8432b" stroke-width="2" fill="none"/>`,
  wan:`<path d="M3 26h42l-6 15H9z" fill="#c9995c"/>${[[13,22],[24,20],[35,22]].map(p=>ball(...p,8,'#c9752c')).join('')}<path d="M7 20q5 5 9-1t9 0 9 0 8 1" stroke="#5b2c14" stroke-width="3" fill="none"/><path d="M9 16l3 1M22 14l4 1M33 17l4-1" stroke="#8fc46b" stroke-width="2.500" stroke-linecap="round"/>`
};
const food=d=>svg('0 0 48 48',FOOD[d],'food');
const CHILI=svg('0 0 24 24','<path d="M15 6q5 1 4 6-2 8-15 9 8-4 7-10 0-4 4-5z" fill="#e5392b"/><path d="M15 6q0-3 4-4" stroke="#4f9a52" stroke-width="2.500" fill="none" stroke-linecap="round"/>','chili');
const speaker=on=>svg('0 0 24 24',`<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="${on?'M16 8q4 4 0 8M18.500 5q7 7 0 14':'M16 9l6 6M22 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`);
const GEAR=svg('0 0 24 24',`<circle cx="12" cy="12" r="5.500" fill="none" stroke="currentColor" stroke-width="4"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M12 1.500v4" stroke="currentColor" stroke-width="4" transform="rotate(${a} 12 12)"/>`).join('')}`);
const HOME=svg('0 0 24 24','<path d="M12 3L2 12h3v9h5v-6h4v6h5v-9h3z" fill="currentColor"/>');
// a guest from the waist up; mood 0 happy, 1 fidgety, 2 fed up
const SHIRT={student:'#4d8fd1',office:'#e9edf0',elder:'#9a8f73',tourist:'#f08a4b',blogger:'#d95c94'};
function guest(type,mood,id){
  const skin=['#f1c9a0','#e0ac7d','#c98d5f'][id%3],hair={student:'#2a2320',office:'#37302c',elder:'#dfe2e0',tourist:'#6b4427',blogger:'#7b3f8c'}[type];
  const top={student:'<path d="M26 42q-2-24 24-24t24 24q-10-9-24-9t-24 9z"/>',
    office:'<path d="M27 43q-3-25 24-25 24 0 22 25-3-10-10-13-14 6-36 13z"/>',
    elder:'<path d="M26 50q-5-12 3-17-2 10 0 17zM74 50q5-12-3-17 2 10 0 17z"/>',
    tourist:'<path d="M27 44q0-16 23-16t23 16l3 12h-8V42H32v14h-8z"/>',
    blogger:'<path d="M26 42q-1-24 24-24t24 24l5 30H67l1-30q-20-2-28-9-3 7-8 9l1 30H21z"/>'}[type];
  const extra={student:'<path d="M30 76v24M70 76v24" stroke="#24405e" stroke-width="7"/>',
    office:'<path d="M50 78l-5 6 5 16 5-16z" fill="#b8352b"/>',
    elder:'<path d="M37 60q6-5 13 0 7-5 13 0" stroke="#dfe2e0" stroke-width="4" fill="none" stroke-linecap="round"/>',
    tourist:'<path d="M20 32h60" stroke="#f4dfa8" stroke-width="7" stroke-linecap="round"/><path d="M33 30q0-17 17-17t17 17z" fill="#f4dfa8"/><rect x="38" y="84" width="24" height="16" rx="3" fill="#222b30"/><circle cx="50" cy="92" r="5" fill="#8fb7c4"/>',
    blogger:'<rect x="70" y="66" width="13" height="22" rx="2" fill="#1c1c22"/><rect x="72" y="69" width="9" height="15" fill="#9fe0ee"/>'}[type];
  const eyes=mood===2?'<path d="M36 44l9 4M64 44l-9 4" stroke="#2a1a14" stroke-width="3" stroke-linecap="round"/><circle cx="41" cy="50" r="2.500"/><circle cx="59" cy="50" r="2.500"/>':'<circle cx="41" cy="48" r="3"/><circle cx="59" cy="48" r="3"/>';
  const mouth=['M41 58q9 9 18 0','M43 62h14','M42 65q8-8 16 0'][mood];
  return svg('0 0 100 100',`<path d="M12 100q2-27 38-27t38 27z" fill="${SHIRT[type]}"/><rect x="42" y="64" width="16" height="15" fill="${skin}"/><path d="M27 42q0-19 23-19t23 19q0 29-23 29T27 42z" fill="${mood===2?'#e58f70':skin}"/><g fill="${hair}">${top}</g><g fill="#2a1a14">${eyes}<path d="${mouth}" fill="none" stroke="#2a1a14" stroke-width="3" stroke-linecap="round"/></g>${extra}`,'who');
}
// the town at night, under the pins (their places are in game.js, PLACES.at, as % of this picture)
const TOWN_MAP=(()=>{
  const block=([x,y,w,h],i)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".6" fill="${['#24464c','#2a4d50','#213f49'][i%3]}"/>${Array.from({length:Math.floor(w/2.4)*Math.floor(h/2.6)},(_,k)=>{const c=Math.floor(w/2.4);return (k*7+i*5)%4?'':`<rect x="${(x+1+k%c*2.4).toFixed(1)}" y="${(y+1+Math.floor(k/c)*2.6).toFixed(1)}" width="1.1" height="1.2" fill="#ffd27a" opacity=".75"/>`}).join('')}`;
  const roads='M18 43L48 30 80 41M25 15L48 30 62 10.500 80 41M18 43L25 15M18 43L8 62M80 41L74 62M62 10.500L60 0M25 15L18 0';
  return svg('0 0 100 62',`<rect width="100" height="62" fill="#17323a"/><path d="M89 0q-5 16 4 27t-3 35h10V0z" fill="#205b78"/><path d="M95 8q-2 8 1 15M97 32q-1 9-3 14" stroke="#4d8fae" stroke-width=".6" fill="none"/>
  <path d="${roads}" stroke="#0f262d" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="${roads}" stroke="#48656a" stroke-width="3.400" fill="none" stroke-linejoin="round"/>
  ${[[3,4,10,9],[3,18,9,10],[3,32,8,8],[31,2,14,7],[27,25,7,6],[68,2,5,11],[75,1,6,13],[50,2,5,8],[57,25,8,6],[35,46,12,11],[52,41,11,8],[56,53,12,7],[14,52,14,8],[80,18,5,8]].map(block).join('')}
  <path d="M38 41l2-3h7l2 3z" fill="#e8502f"/><rect x="40" y="41" width="7" height="3.500" fill="#b8562f"/>${[[22,41],[28,38.500],[34,36],[41,33],[54,32],[61,34.500],[68,37],[74,39]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".8" fill="#ffb347"/>`).join('')}`,'town');
})();
