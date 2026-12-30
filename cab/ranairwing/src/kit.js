export const cl=(n,a,b)=>Math.max(a,Math.min(b,n)),rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>(k=cl(k,0,1))*k*(3-2*k),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
