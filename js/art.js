/* faces, drawn from a number so the same person always looks the same */
const SKIN=['#f3cfae','#e8b98f','#d49a6a','#a96f45','#7a4a2c'],HAIR=['#1d1a1a','#2b2320','#4a2f20','#6b4226','#1f2430'];
const HAIRS=[
  '<path d="M21 31c-2-15 6-21 19-21s21 6 19 21c-3-8-7-11-9-12-7 4-16 4-21 2-4 2-6 5-8 10z"/>',
  '<path d="M22 30c-3-12 4-20 18-20 15 0 21 8 18 20-2-6-4-9-6-10-9 1-16-1-20-4 0 4-7 7-10 14z"/>',
  '<path d="M23 26c0-10 7-14 17-14s17 4 17 14c-4-5-10-7-17-7s-13 2-17 7z"/>',
  '<path d="M21 32c-4-8 0-14 4-17 1-4 7-6 10-4 4-3 11-2 13 1 6 0 9 5 8 9 4 3 4 7 3 11-2-5-4-8-6-9-5 2-20 2-26 0-3 2-5 5-6 9z"/>',
  '<path d="M33 20c0-8 3-13 7-13s8 5 7 13c-4-2-10-2-14 0z"/>',
  '<path d="M21 42c-4-20 3-32 19-32s23 12 19 32c-2-3-3-10-4-17-5-2-9-4-12-7-4 4-11 7-18 8-1 6-2 13-4 16z"/>'];
function face(seed,shirt,boss){
  const n=seed*7919+13,s=SKIN[n%5],h=HAIR[(n>>3)%5],hair=boss?(n%3?HAIRS[2]:''):HAIRS[(n>>2)%6],brow=n%3-1;
  return `<svg class="face" viewBox="0 0 80 80" aria-hidden="true"><path d="M8 80c1-17 13-23 32-23s31 6 32 23z" fill="${boss?'#27324a':shirt}"/>${boss?'<path d="M31 58l9 12 9-12z" fill="#fff"/><path d="M38 62h4l2 16h-8z" fill="#b8321f"/>':'<path d="M31 58c2 6 16 6 18 0z" fill="#fff" opacity=".85"/>'}<path d="M34 46h12v12c-3 4-9 4-12 0z" fill="${s}"/><path d="M34 51c4 4 9 4 12 0v4c-4 3-8 3-12 0z" opacity=".15"/><ellipse cx="40" cy="34" rx="17" ry="20" fill="${s}"/><g fill="${boss&&n%2?'#8b8f98':h}">${hair}</g><g fill="#1d1a1a"><circle cx="33" cy="35" r="1.9"/><circle cx="47" cy="35" r="1.9"/></g><g fill="none" stroke="#1d1a1a" stroke-width="1.8" stroke-linecap="round"><path d="M29.500 ${30-brow}l6 ${brow}M50.500 ${30-brow}l-6 ${brow}"/><path d="M35 45c3 ${n%2?2:1} 7 ${n%2?2:1} 10 0"/>${boss&&n%4<2?'<circle cx="33" cy="35" r="5"/><circle cx="47" cy="35" r="5"/><path d="M38 35h4"/>':''}</g></svg>`;
}
