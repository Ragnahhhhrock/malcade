const rnd=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
const lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
// Each kind of attack: who comes, and where one of them is at t seconds. Return null once it has gone
// k names the aircraft of one game: a and b fighters, big, low (comes in at sea level), ships
export const attacks=k=>({
head(d){const n=3+Math.min(3,d>>1),cx=rnd(-50,50),y=rnd(35,80),w=rnd(.9,1.6),s=rnd(-1,1)>0?1:-1;return Array.from({length:n},(_,i)=>({type:d>2&&i%3===1?k.b:k.a,wait:i*.18,shots:1,at:t=>({x:cx+(i-(n-1)/2)*36+Math.sin(t*w+i*.6)*38*s,y:y+Math.cos(t*w*1.2+i)*16,z:-1500+t*(230+d*8)}),nose:1}))},
cross(d){const n=4+(d>3),s=Math.random()<.5?-1:1,y=rnd(40,85);return Array.from({length:n},(_,i)=>({type:k.a,wait:i*.42,shots:d>1?1:i%2,at:t=>t>7?null:({x:s*(-360+t*118),y:y+Math.sin(t*1.3)*20+i*4,z:-560+Math.sin(t*.55)*230-ease((t-5)/2)*300})}))},
swirl(d){const n=5+Math.min(2,d>>2),cx=rnd(-35,35),cy=rnd(58,72),s=Math.random()<.5?-1:1;return Array.from({length:n},(_,i)=>({type:d>1?k.b:k.a,wait:0,shots:1,at:t=>{if(t>10)return null;const a=s*t*1.25+i*TAU/n,o=ease((t-7.4)/2.4),r=lerp(150,58,ease(t/3))+o*320;return{x:cx+Math.cos(a)*r,y:Math.max(16,cy+Math.sin(a)*r*.62+o*90),z:lerp(-1500,-330,ease(t/3.2))-o*350}}}))},
tail(d,p){const n=2+(d>2),x=Math.max(-70,Math.min(70,p.x));return Array.from({length:n},(_,i)=>({type:k.a,wait:i*.5,shots:1,six:1,at:t=>t>9?null:({x:x+(i-(n-1)/2)*52+Math.sin(t*1.1+i*2)*42,y:p.y+16+i*7+Math.cos(t*.9+i)*18,z:lerp(70,-290-i*40,ease(t/2.4))-ease((t-7)/2)*900})}))},
dive(d){const n=3+(d>3),cx=rnd(-60,60);return Array.from({length:n},(_,i)=>({type:k.a,wait:i*.55,shots:1,at:t=>({x:cx+Math.sin(t*1.4+i*2.1)*60,y:lerp(330,42+i*9,ease(t/2.8)),z:-900+t*105+ease((t-3.4)/1.6)*560}),nose:1}))},
cruise(d){const n=3+(d>3);return Array.from({length:n},(_,i)=>({type:k.low,wait:i*.7,shots:0,at:((x,y)=>t=>({x:x+Math.sin(t*2+i)*8,y,z:-1700+t*330}))(rnd(-90,90),rnd(24,60)),nose:1}))},
bear(d){const s=Math.random()<.5?-1:1,y=rnd(75,95);return Array.from({length:2},(_,i)=>({type:k.big,wait:i*1.2,shots:3,at:t=>t>15?null:({x:s*(i?70:-70)+Math.sin(t*.4+i)*26,y:y+i*12+Math.sin(t*.6+i*2)*6,z:lerp(-1700,-400-i*70,ease(t/4))-ease((t-12)/3)*1300})}))},
ship(){return[{type:k.ships[Math.random()*k.ships.length|0],wait:0,shots:2,ground:1,x:rnd(-95,95)}]},
boss(){return[-1,0,1].map(i=>({type:k.big,boss:1,wait:Math.abs(i)*.8,shots:99,at:t=>({x:i*105+Math.sin(t*.35+i)*24,y:88-Math.abs(i)*16+Math.sin(t*.5+i*2)*8,z:lerp(-1900,-430+Math.abs(i)*50,ease(t/5))})}))}});
