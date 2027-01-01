/* pictures, all drawn here: faces, flags, crests, shirts, the pitch and the skill chart.
   a face comes from a number, so the same person always looks the same */
const SKIN=['#f6d3b3','#ecbd92','#d79c6b','#ab7047','#7d4c2e'],HAIR=['#1b1716','#2a1f1b','#4b2e1e','#7a4a25','#20242f','#d0a04f'];
const BUZZ='<path opacity=".8" d="M28 37c-1-17 8-26 22-26s23 9 22 26c-2-7-4-11-7-14-9-3-21-3-30 0-3 3-5 7-7 14z"/>';
const HAIRS=[
  '<path d="M27 41c-4-20 6-32 23-32s27 12 23 32l-3-2c0-8-2-13-5-16-9 3-21 3-30 0-3 3-5 8-5 16z"/>',
  '<path d="M27 41C22 22 30 9 43 9c16-7 34 3 30 32l-3-2c0-9-3-14-7-17-10 2-19 1-26-4-1 6-7 9-7 21z"/>',
  BUZZ,
  '<path d="M29 38c-7-4-5-12-1-14-1-8 6-12 11-10 4-7 13-7 17-3 7-3 13 2 13 8 6 2 7 9 3 12 2 4 0 7-2 8-1-7-3-11-6-14-9 3-20 3-29 0-3 3-5 6-6 13z"/>',
  BUZZ+'<path d="M35 22c-3-12 5-18 16-18s17 7 13 18c-9-4-20-4-29 0z"/>',
  '<path d="M24 62c-7-31 1-53 26-53s33 22 26 53c-3 3-6 3-8 1 3-14 1-27-4-37-9 4-20 3-28-2-5 9-7 23-4 39-2 2-6 1-8-1z"/>',
  '<path d="M27 40l-4-15 8 3-2-12 9 5 3-12 9 7 9-7 3 12 9-5-2 12 8-3-4 15-3-1c-1-7-3-11-6-14-9 3-19 3-28 0-3 3-5 7-6 14z"/>',
  '<path d="M27 41c-4-20 6-32 23-32s27 12 23 32l-3-2c0-8-2-13-5-16-9 3-21 3-30 0-3 3-5 8-5 16z"/><path fill="#fff" d="M28 27c9-5 35-5 44 0v6c-9-5-35-5-44 0z"/>'];
// skin and hair tones are drawn from a country's own range
const LOOKS={jpn:[2,[0,1,4]],chn:[2,[0,1,4]],mys:[4,[0,1]],sau:[4,[0,1]]};
const KITS=['','<path d="M22 66h9v36h-9zM45 66h10v36H45zM69 66h9v36h-9z"/>','<path d="M4 78h92v9H4zM4 95h92v9H4z"/>','<path d="M20 66l16-2 52 40H66z"/>','<path d="M50 66h50v40H50z"/>'];
let clips=0;
// who: false for a player in his club's shirt, true for an owner in a suit, 'coach' for a tracksuit
// kept under 2^31: past that >> turns negative, and someone with a long name lost his hair colour
function face(seed,shirt,who,home){
  const n=(seed*7919+13)%2147483647,[tones,hairs]=LOOKS[home]||[5,[0,1,2,3,4,5]],s=SKIN[n%tones],old=who&&n%2,h=old?'#9a9fa6':HAIR[hairs[(n>>3)%hairs.length]],id='k'+clips++;
  const hair=who?[HAIRS[0],HAIRS[1],BUZZ,''][(n>>2)%4]:HAIRS[(n>>2)%8],beard=(n>>5)%(who?3:5),look=(n>>4)%3;
  const body='M4 102c0-22 13-29 33-32h26c20 3 33 10 33 32z';
  const top=who===true?`<path d="${body}" fill="#1e2b3c"/><path d="M38 68l12 20 12-20 5 3-12 31h-10L33 71z" fill="#fff"/><path d="M46 78h8l-1.500 5 3.500 19H44l3.500-19z" fill="#c22a1e"/><path d="M36 68l-9 9 8 6-4 5 16 14zM64 68l9 9-8 6 4 5-16 14z" fill="#2c3d52"/>`
    :`<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${shirt}"/><g clip-path="url(#${id})" fill="#fff" opacity=".3">${who?'<path d="M4 84l16-16 5 3L8 102H2zM96 84L80 68l-5 3 17 31h6z"/>':KITS[(parseInt(shirt.slice(1),16)||0)%5]}</g>${who?'<path d="M36 68c2 9 26 9 28 0l4 4c-5 9-31 9-36 0z" fill="#fff" opacity=".9"/><path d="M50 77v25" stroke="#fff" stroke-width="2"/>':'<path d="M36 69c3 12 25 12 28 0l4 1c-3 17-33 17-36 0z" fill="#fff"/>'}`;
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true">${top}<path d="M40 56h20v14c-4 8-16 8-20 0z" fill="${s}"/><path d="M40 62c5 6 15 6 20 0v5c-5 6-15 6-20 0z" opacity=".22"/>
    <g fill="${s}"><ellipse cx="27.500" cy="44" rx="4" ry="6"/><ellipse cx="72.500" cy="44" rx="4" ry="6"/><path d="M28 38c0-17 10-25 22-25s22 8 22 25c0 10-3 18-8 24-4 5-9 7-14 7s-10-2-14-7c-5-6-8-14-8-24z"/></g>
    <path d="M52 13c12 1 20 9 20 25 0 10-3 18-8 24-4 5-9 7-14 7 8-6 12-16 12-29 0-11-4-21-10-27z" opacity=".1"/>
    ${beard===1?`<path d="M29 46c1 10 4 15 7 18 4 4 9 6 14 6s10-2 14-6c3-3 6-8 7-18-3 5-5 8-9 9-7-3-17-3-24 0-4-1-6-4-9-9z" fill="${h}" opacity="${n%2?.9:.35}"/>`:beard===2?`<path d="M42 55c5-3 11-3 16 0-1 2-3 2-8 2s-7 0-8-2z" fill="${h}"/>`:''}
    <g fill="#fff"><ellipse cx="41" cy="43" rx="4" ry="2.700"/><ellipse cx="59" cy="43" rx="4" ry="2.700"/></g><g fill="#191412"><circle cx="41.500" cy="43" r="2"/><circle cx="58.500" cy="43" r="2"/></g>
    <g fill="none" stroke="#191412" stroke-linecap="round"><path d="M36.500 42c2-2.500 7-2.500 9 0M54.500 42c2-2.500 7-2.500 9 0" stroke-width="1.400"/><path d="M35 ${37+look}l10-${look+1}M65 ${37+look}l-10-${look+1}" stroke="${old?'#7d828a':h}" stroke-width="2.600"/><path d="M50 44l-2.500 8c1 1.500 3.500 1.500 5 .5" stroke-width="1.400" opacity=".5"/></g>
    ${look===1?'<path d="M42 59c4 1.500 12 1.500 16 0-2 5-14 5-16 0z" fill="#fff" stroke="#7a2e24" stroke-width="1.300"/>':`<path d="M43 60c4 ${look?0:2.500} 10 ${look?0:2.500} 14 ${look?0:-1}" fill="none" stroke="#7a2e24" stroke-width="1.900" stroke-linecap="round"/>`}
    <g fill="${h}">${hair}</g>${who&&n%5<2?'<g fill="none" stroke="#191412" stroke-width="1.800"><rect x="33.500" y="38" width="14" height="10" rx="4"/><rect x="52.500" y="38" width="14" height="10" rx="4"/><path d="M47.500 42h5"/></g>':''}</svg>`;
}

const bars=(a,down)=>a.map((c,i)=>down?`<path fill="${c}" d="M${i*10} 0h10v20H${i*10}z"/>`:`<path fill="${c}" d="M0 ${i*20/a.length}h30v${20/a.length}H0z"/>`).join('');
const star=(x,y,r,c)=>`<path fill="${c}" d="M${Array.from({length:10},(_,i)=>{const q=i%2?r*.4:r,t=Math.PI*(i/5-.5);return (x+q*Math.cos(t)).toFixed(2)+' '+(y+q*Math.sin(t)).toFixed(2)}).join('L')}z"/>`;
const FLAGS={
  eng:'<path fill="#fff" d="M0 0h30v20H0z"/><path fill="#ce1124" d="M13 0h4v20h-4zM0 8h30v4H0z"/>',
  esp:'<path fill="#aa151b" d="M0 0h30v20H0z"/><path fill="#f1bf00" d="M0 5h30v10H0z"/>',
  ger:bars(['#111','#dd0000','#ffce00']),ita:bars(['#008c45','#f4f5f0','#cd212a'],1),fra:bars(['#002654','#fff','#ce1126'],1),ned:bars(['#ae1c28','#fff','#21468b']),
  sau:'<path fill="#006c35" d="M0 0h30v20H0z"/><path d="M8 14h14M10 13v2" stroke="#fff" stroke-width="1.300"/><path d="M8 6h14M9 9h12" stroke="#fff" stroke-width="1.600" stroke-dasharray="2.500 1"/>',
  jpn:'<path fill="#fff" d="M0 0h30v20H0z"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
  chn:'<path fill="#de2910" d="M0 0h30v20H0z"/>'+star(6,6,3.600,'#ffde00')+[[11.500,2.500],[13.500,5],[13.500,8],[11.500,10.500]].map(([x,y])=>star(x,y,1.300,'#ffde00')).join(''),
  mys:bars(['#cc0001','#fff','#cc0001','#fff','#cc0001','#fff','#cc0001','#fff','#cc0001','#fff','#cc0001','#fff','#cc0001','#fff'])+'<path fill="#010066" d="M0 0h15v11.400H0z"/><path fill="#fc0" d="M8.500 2.200a3.700 3.700 0 100 7 4.400 4.400 0 110-7z"/>'+star(10.500,5.700,2.300,'#fc0')
};
const flag=l=>`<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${FLAGS[l]}</svg>`;
const crest=c=>`<svg class="crest" viewBox="0 0 60 70" aria-hidden="true"><path d="M30 2c9 5 18 6 27 5v32c0 15-12 23-27 29C15 62 3 54 3 39V7c9 1 18 0 27-5z" fill="#fff"/><path d="M30 6c8 4 16 5 24 5v28c0 13-10 20-24 26C16 59 6 52 6 39V11c8 0 16-1 24-5z" fill="${c.color}"/><path d="${['M30 6v59','M6 34h48','M8 14l44 38','M19 9v49M41 9v49'][c.id%4]}" stroke="#fff" stroke-width="8" opacity=".25"/><text x="30" y="44" text-anchor="middle" font-size="27" font-weight="900" fill="#fff">${c.name.at(-2)}</text></svg>`;
const shirt=(color,n)=>`<svg class="shirt" viewBox="0 0 52 46" aria-hidden="true"><path d="M17 3c4 5 14 5 18 0l13 7-6 12-5-2v23H15V20l-5 2-6-12z" fill="${color}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text x="26" y="33" text-anchor="middle" font-size="19" fill="#fff">${n}</text></svg>`;
const PITCH_LINES='<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M2 2h96v96H2zM2 50h96M28 2v14h44V2M28 98V84h44v14M40 2v5h20V2M40 98v-5h20v5"/><ellipse vector-effect="non-scaling-stroke" cx="50" cy="50" rx="13" ry="11"/></svg>';
// six skills on six axes, 20 at the middle and 99 at the edge
function radar(names,vals){
  const at=(i,r)=>{const t=Math.PI*(i/3-.5);return [130+r*Math.cos(t),112+r*Math.sin(t)]},ring=r=>vals.map((_,i)=>at(i,r).map(x=>x.toFixed(1)).join(' ')).join('L');
  return `<svg class="radar" viewBox="0 0 260 226" role="img" aria-label="${names.map((n,i)=>n+' '+vals[i]).join('，')}">${[80,54,27].map(r=>`<path class="ring" d="M${ring(r)}z"/>`).join('')}<path class="area" d="M${vals.map((v,i)=>at(i,Math.max(6,(v-20)/79*80)).map(x=>x.toFixed(1)).join(' ')).join('L')}z"/>${names.map((n,i)=>{const [x,y]=at(i,i%3?104:i?96:99);return `<text x="${x}" y="${y}" text-anchor="middle">${n}</text><text class="v" x="${x}" y="${y+18}" text-anchor="middle">${vals[i]}</text>`}).join('')}</svg>`;
}
// a room of the office, cut open. each level puts more into it; before the first it is bare and dark
const ROOM_ART={
  scout:['#2f6f8f',['<path d="M22 20h74v44H22z" fill="#f3ead2"/><path d="M30 34c6-8 14-7 18-2s0 12-6 12-6 10-10 6-6-10-2-16zM60 30c8-5 22-4 28 2s-4 10-8 9-6 9-10 6-16-10-10-17z" fill="#7fb08a"/><path d="M38 36l30 6 14-8" fill="none" stroke="#c22a1e" stroke-width="1.500" stroke-dasharray="3 2"/><g fill="#c22a1e"><circle cx="38" cy="36" r="3"/><circle cx="68" cy="42" r="3"/><circle cx="82" cy="34" r="3"/></g><path d="M26 88h62v6H26zM32 94h5v20h-5zM77 94h5v20h-5z" fill="#8a5a33"/><path d="M40 82h18v6H40z" fill="#fff"/>',
    '<path d="M110 26h48v32h-48z" fill="#10241b"/><path d="M114 30h40v24h-40z" fill="#3fa06d"/><path d="M134 30v24M114 42h40" stroke="#fff" stroke-width="1"/><path d="M104 92h56v5h-56zM110 97h4v17h-4zM150 97h4v17h-4z" fill="#8a5a33"/><path d="M122 78h20v14h-20z" fill="#dfe6ea"/><path d="M125 81h14v8h-14z" fill="#2c3d52"/>',
    '<path d="M174 22h52v92h-52z" fill="#6f4727"/><path d="M178 26h44v24h-44zM178 54h44v24h-44zM178 82h44v28h-44z" fill="#4c2f18"/><path d="M181 30h6v20h-6zM195 30h6v20h-6zM207 32h5v18h-5z" fill="#ffcf2b"/><path d="M188 32h6v18h-6zM181 60h8v18h-8zM200 58h7v20h-7z" fill="#e8ece9"/><path d="M190 58h9v20h-9zM202 30h4v20h-4zM208 60h9v18h-9z" fill="#c22a1e"/><circle cx="200" cy="98" r="10" fill="#5fa3c4"/><path d="M194 94c4-5 9-3 8 2s-6 6-8-2z" fill="#7fb08a"/>']],
  gym:['#a4512f',['<path d="M20 108h66v6H20z" fill="#2c6fb0"/><path d="M34 98h34" stroke="#dfe6ea" stroke-width="4"/><path d="M28 88h8v20h-8zM66 88h8v20h-8z" fill="#10241b"/><path d="M24 26h56v34H24z" fill="#cfe3ee"/><path d="M28 30l20 0-14 26h-6z" fill="#fff" opacity=".7"/>',
    '<path d="M100 104h56v8h-56z" fill="#10241b"/><path d="M148 104l8-48h-14" fill="none" stroke="#dfe6ea" stroke-width="5"/><path d="M134 50h18v10h-18z" fill="#10241b"/><path d="M137 53h12v4h-12z" fill="#ffcf2b"/>',
    '<path d="M172 48h54v66" fill="none" stroke="#fff" stroke-width="4"/><path d="M172 48v66" stroke="#fff" stroke-width="4"/><path d="M181 50v64M190 50v64M199 50v64M208 50v64M217 50v64M174 60h52M174 72h52M174 84h52M174 96h52" stroke="#fff" stroke-width="1" opacity=".6"/><circle cx="186" cy="107" r="7" fill="#fff"/><path d="M186 103l4 3-2 4h-4l-2-4z" fill="#10241b"/>']],
  med:['#3f9a94',['<path d="M22 88h74v10H22z" fill="#fff"/><path d="M22 80h18v8H22z" fill="#dfe6ea"/><path d="M26 98h5v16h-5zM87 98h5v16h-5z" fill="#5b6a70"/><path d="M48 24h28v28H48z" fill="#fff"/><path d="M59 29h6v18h-6zM53 35h18v6H53z" fill="#c22a1e"/>',
    '<path d="M110 50h42v64h-42z" fill="#eef4f4"/><path d="M130 54v56" stroke="#9fb5b5" stroke-width="2"/><path d="M125 78h3v8h-3zM133 78h3v8h-3z" fill="#5b6a70"/><path d="M114 40h8v10h-8z" fill="#ffcf2b"/><path d="M126 36h7v14h-7z" fill="#2c6fb0"/><path d="M138 42h9v8h-9z" fill="#c22a1e"/>',
    '<path d="M168 82h58v32h-58z" rx="6" fill="#dfe6ea"/><path d="M172 78h50v10h-50z" fill="#7cc6e8"/><g fill="#fff"><path d="M178 72h9v9h-9zM194 74h10v8h-10zM208 71h9v9h-9z"/></g><path d="M176 30v26h44V30z" fill="#10241b"/><path d="M180 44h10l4-9 6 17 4-8h12" fill="none" stroke="#7bea9b" stroke-width="2"/>']],
  press:['#6a3f86',['<path d="M24 84h70v30H24z" fill="#fff"/><path d="M24 84h70v7H24z" fill="#ffcf2b"/><path d="M44 84V70M58 84V66M72 84V70" stroke="#10241b" stroke-width="3"/><g fill="#10241b"><circle cx="44" cy="67" r="5"/><circle cx="58" cy="62" r="5"/><circle cx="72" cy="67" r="5"/></g>',
    '<path d="M128 74l-14 40M128 74l14 40M128 74v40" stroke="#10241b" stroke-width="3"/><path d="M114 54h28v20h-28z" fill="#2c3d52"/><path d="M114 58l-10-4v20l10-4z" fill="#10241b"/><circle cx="136" cy="60" r="3" fill="#c22a1e"/>',
    '<path d="M164 24h62v62h-62z" fill="#08281d"/><g fill="#ffcf2b"><path d="M172 32h12v8h-12zM204 32h12v8h-12zM188 48h12v8h-12zM172 64h12v8h-12zM204 64h12v8h-12z"/></g><path d="M192 114v-20" stroke="#dfe6ea" stroke-width="3"/><path d="M178 94h28v-4h-28z" fill="#dfe6ea"/><path d="M40 0l-18 34h46L50 0z" fill="#fff" opacity=".22"/>']],
  law:['#27506b',['<path d="M22 86h74v8H22z" fill="#8a5a33"/><path d="M28 94h62v20H28z" fill="#6f4727"/><path d="M36 76h24v10H36z" fill="#fff"/><path d="M40 79h16M40 82h12" stroke="#9fb0a6" stroke-width="1.500"/><path d="M76 86V70" stroke="#ffcf2b" stroke-width="3"/><path d="M66 70h20l-5-10H71z" fill="#ffcf2b"/><path d="M30 24h34v28H30z" fill="#f3ead2"/><path d="M35 30h24M35 35h24M35 40h16" stroke="#9a8a66" stroke-width="1.500"/><circle cx="57" cy="45" r="4" fill="#c22a1e"/>',
    '<path d="M108 22h46v92h-46z" fill="#6f4727"/><path d="M112 26h38v25h-38zM112 55h38v25h-38zM112 84h38v26h-38z" fill="#4c2f18"/><g fill="#a63326"><path d="M114 30h6v21h-6zM128 30h6v21h-6zM118 60h6v20h-6zM136 88h6v22h-6z"/></g><g fill="#d7b25a"><path d="M121 30h6v21h-6zM135 32h5v19h-5zM125 60h6v20h-6zM114 88h7v22h-7z"/></g><g fill="#3f8f6b"><path d="M132 58h6v22h-6zM122 88h6v22h-6zM141 30h6v21h-6z"/></g>',
    '<path d="M196 40v60M180 114h32l-6-12h-20z" stroke="#ffcf2b" stroke-width="4" fill="#ffcf2b"/><path d="M172 48l24-6 24 6" fill="none" stroke="#ffcf2b" stroke-width="4"/><path d="M172 48l-9 24h18zM220 48l-9 24h18z" fill="none" stroke="#ffcf2b" stroke-width="2"/><path d="M161 72h22c-2 9-20 9-22 0zM209 72h22c-2 9-20 9-22 0z" fill="#ffcf2b"/>']],
  home:['#b98a2f',['<path d="M22 82h76v20H22z" fill="#c22a1e"/><path d="M16 88h12v22H16zM92 88h12v22H92z" fill="#9c2117"/><path d="M28 70h64v16H28z" fill="#d6402f"/><path d="M34 74h14v12H34z" fill="#fff"/><path d="M40 26h38v26H40z" fill="#fff"/><path d="M43 29h32v20H43z" fill="#2c6e49"/><circle cx="59" cy="39" r="5" fill="none" stroke="#fff"/>',
    '<path d="M116 46h50v32h-50z" fill="#10241b"/><path d="M119 49h44v26h-44z" fill="#4fb07e"/><circle cx="134" cy="64" r="3" fill="#fff"/><path d="M148 54h10v16" fill="none" stroke="#fff" stroke-width="2"/><path d="M110 92h62v22h-62z" fill="#8a5a33"/><path d="M116 97h22v12h-22zM144 97h22v12h-22z" fill="#6f4727"/><path d="M139 78h4v14h-4z" fill="#10241b"/>',
    '<path d="M184 84h46v12h-46z" fill="#2c6e49"/><path d="M188 96h5v18h-5zM221 96h5v18h-5z" fill="#4c2f18"/><path d="M180 88h54M186 80v8M200 80v8M214 80v8M228 80v8" stroke="#dfe6ea" stroke-width="3"/><path d="M196 62h20l-3 16h-14z" fill="#a4512f"/><path d="M206 62c-16-6-16-20-12-26 8 4 12 12 12 26zM206 62c0-16 6-26 16-28 2 10-2 24-16 28zM206 62c-4-14-2-26 2-34 6 8 6 22-2 34z" fill="#3f8f5b"/>']]
};
function room(k,n){
  const [wall,things]=ROOM_ART[k];
  return `<svg class="room-art" viewBox="0 0 240 124" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><path fill="${n?wall:'#1c3029'}" d="M0 0h240v114H0z"/><path fill="${n?'#0003':'#0004'}" d="M0 108h240v16H0z"/>${n?`<path d="M112 0h16v6h-16z" fill="#fff"/><path d="M112 6h16l52 108H60z" fill="#fff" opacity=".1"/>${things.slice(0,n).join('')}`:'<g fill="none" stroke="#ffffff38" stroke-width="2"><path d="M96 112l14-84M122 112l14-84M99 96h26M102 78h26M105 60h26M108 42h26"/><path d="M152 90h34v22h-34zM152 98h34M160 72h24v18h-24z"/></g>'}</svg>`;
}
