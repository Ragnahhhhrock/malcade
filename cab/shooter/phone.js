// The arcade adds #phone to the game's address on a touch screen. Lettering is bigger there, and the picture is drawn a little
// smaller and then smaller again if the phone can't keep up.
export const PHONE=location.hash==='#phone';
export function suit(R,W,H){if(!PHONE)return;let k=.75,last=0,n=0,sum=0,skip=60;const set=()=>{R.setPixelRatio(k);R.setSize(W,H,false)};set();
  const tick=t=>{const d=t-last;last=t;if(skip>0)skip--;else if(d<250&&(sum+=d,++n===60)){if(sum/n>26&&k>.45){k=Math.max(.45,k*.82);set();skip=30}n=sum=0}if(k>.45)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
