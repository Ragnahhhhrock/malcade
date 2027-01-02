// Second cut. Times are beats of the Shape Rush anthem at 132 BPM; the drop is 2.4 s in.
const hold=(J,code,on)=>J(`m.key({code:'${code}'},${on})`),B=60/132,H=.1;
// orb: a semi orbit. o machine, a angles from its front, r distance, h height, y look height, f field of view, from beat b0 for n beats
const orb=(o,a,r,h,y,f,n,b0=0)=>({orb:o,a,r,h,y,f,t:b0*B,d:n*B});
const both=(o,a,r,h,y,f,n,k=1.1,df=12)=>({wide:[orb(o,a,r,h,y,f,n)],tall:[orb(o,a,r.map(v=>v*k),h,y,f.map(v=>v+df),n)]});
const quick=(o,a,r,h,y,f)=>({len:.5*B+H,cam:both(o,a,r,h,y,f,.6)});
export const SHOTS={
 open:{len:2.4+H,cam:{wide:[{t:0,p:[-.2,1.7,5.4],l:[-2.4,1.6,-10],f:58,lin:1},{t:1.75,p:[-1.0,1.65,2.6],l:[-1.6,2.1,-10],f:58,in:1},{t:2.42,p:[-1.4,2.75,-7.6],l:[-1.4,3.0,-10],f:84}],
   tall:[{t:0,p:[-2.6,1.75,2.4],l:[-8.6,1.05,-5.4],f:62,lin:1},{t:.8,p:[-2.7,1.72,1.8],l:[-7.4,1.1,-6.4],f:63},{t:1.75,p:[-1.5,1.65,.4],l:[-1.4,2.1,-10],f:72,in:1},{t:2.42,p:[-1.4,2.75,-7.2],l:[-1.4,3.0,-10],f:92}]}},
 car:{len:6*B+H,game:'outbackrun',warm:270,cam:{wide:[orb('outbackrun',[1.05,-.6],[4.3,3.5],[1.2,2.2],1.0,[58,50],4),{t:4*B,seat:1}],tall:[orb('outbackrun',[.9,-.55],[4.6,4.0],[1.2,2.3],1.05,[72,64],4),{t:4*B,seat:1}]},
  play:async(i,J)=>{if(i===0)return J('m.start()');await J(`c('gas').stick=1;c('wheel').stick=${(Math.sin(i/30)*.17).toFixed(3)}`)}},
 pinball:{len:4*B+H,game:'jingleflip',warm:270,cam:{wide:[orb('jingleflip',[-.95,.5],[2.9,2.3],[1.5,2.1],1.0,[56,48],2),{t:2*B,p:[-7.7,2.02,-2.1],l:[-7.7,.93,-2.85],f:54,lin:1},{t:4*B,p:[-7.7,1.9,-2.25],l:[-7.7,.93,-2.85],f:48}],tall:[orb('jingleflip',[-.9,.5],[3.1,2.6],[1.6,2.2],1.0,[70,62],2),{t:2*B,seat:1}]},
  play:async(i,J)=>{if(i===0)return J('m.start()');if(i===12)await hold(J,'Space',true);if(i===45)await hold(J,'Space',false);if(i>70){const n=i%18;if(n===0)await hold(J,'ArrowLeft',true);if(n===5)await hold(J,'ArrowLeft',false);if(n===8)await hold(J,'ArrowRight',true);if(n===13)await hold(J,'ArrowRight',false)}}},
 plane:{len:4*B+H,game:'ranairwing',warm:112,cam:{wide:[orb('ranairwing',[-.2,1.15],[4.6,4.0],[1.3,2.3],1.15,[58,50],2),{t:2*B,seat:1}],tall:[orb('ranairwing',[-.1,.95],[4.8,4.2],[1.3,2.4],1.15,[72,64],2),{t:2*B,seat:1}]},
  play:async(i,J)=>{if(i===0)return J('m.start()');if(i===5)await hold(J,'Equal',true);if(i===60)await hold(J,'Equal',false);if(i===97)await hold(J,'KeyZ',true);if(i===103)await hold(J,'KeyZ',false);if(i>132)await J(`c('stick').stick=[${(Math.sin((i-132)/15)*.55).toFixed(3)},.32]`)}},
 draw:{len:2*B+H,cam:both('shaperecall',[-.85,.6],[3.5,2.9],[1.3,1.8],1.15,[60,52],2,1,10)},
 rally:{len:2*B+H,cam:both('tiltrally',[-.75,.4],[3.5,2.9],[1.4,1.9],1.32,[58,50],2)},
 tabla:{len:2*B+H,cam:both('tablahero',[.8,-.6],[2.9,2.2],[1.3,1.9],1.15,[58,50],2)},
 skate:{len:2*B+H,cam:both('kickflipcity',[-.6,.5],[3.5,3.1],[1.4,2.0],1.25,[62,54],2)},
 dance:{len:2*B+H,cam:both('breakdancehero',[.8,-.55],[3.9,3.1],[.9,1.8],1.1,[60,50],2)},
 q1:quick('sausagesizzlehero',[-.5,-.1],[3,2.6],[1.5,1.6],1.1,[56,48]),q2:quick('crossfaderhero',[.5,.1],[2.9,2.5],[1.6,1.7],1.15,[56,48]),
 q3:quick('santaputt',[.6,.2],[4,3.5],[1.7,1.8],.9,[54,46]),q4:quick('lanparty1998',[-.5,-.1],[2.4,2],[1.5,1.5],.95,[56,48]),
 q5:quick('striketris',[.5,.1],[2.5,2.1],[1.5,1.6],1.2,[56,48]),q6:quick('handbrakehero',[-.7,-.3],[4,3.6],[1.7,1.9],1,[54,48]),
 q7:quick('sugarbrickroad',[.5,.1],[3.5,3.0],[1.4,1.5],1.35,[56,48]),q8:quick('baublesmash',[-.55,-.15],[3.0,2.5],[1.7,1.8],1.3,[58,50]),
 fly:{len:4*B+H,cam:{spline:1,wide:[{t:0,p:[14.5,1.9,-1.2],l:[6,1.5,-1],f:80},{t:.7,p:[8.6,1.6,-1],l:[1,1.5,-2.2],f:84},{t:1.3,p:[3.4,1.6,-1.2],l:[-1.6,2,-10],f:76},{t:1.92,p:[-1.2,1.7,-1.3],l:[-1.4,2.1,-10],f:60}],
   tall:[{t:0,p:[14.5,1.9,-1.2],l:[6,1.5,-1],f:88},{t:.7,p:[8.6,1.6,-1],l:[1,1.5,-2.2],f:90},{t:1.3,p:[3.4,1.6,-.9],l:[-1.6,2,-10],f:82},{t:1.92,p:[-1.2,1.7,-.8],l:[-1.4,2.1,-10],f:75}]}},
 end:{len:10*B+.6,cam:{wide:[{t:0,p:[-1.0,1.65,-1.5],l:[-1.4,2.1,-10],f:60},{t:2.4,p:[-2.6,1.8,-1.0],l:[-1.4,2.05,-10],f:56},{t:5.2,p:[-4.3,1.95,-1.3],l:[-1.4,2.05,-10],f:54}],
   tall:[{t:0,p:[-1.0,1.65,-.9],l:[-1.4,2.1,-10],f:75},{t:2.4,p:[-2.3,1.8,-.4],l:[-1.4,2.1,-10],f:73},{t:5.2,p:[-3.8,1.9,-.6],l:[-1.4,2.1,-10],f:73}]}},
 // stills for thumbnails
 t1:{len:.2,cam:{wide:[orb('outbackrun',[.72,.72],[3.0,3.0],[1.0,1.0],1.12,[70,70],2)],tall:[orb('outbackrun',[.62,.62],[4.0,4.0],[1.2,1.2],1.95,[72,72],2)]}},
 t3:{len:.2,cam:{wide:[{t:0,p:[-1.5,1.75,.2],l:[-1.5,1.55,-10],f:56},{t:1,p:[-1.5,1.75,.2],l:[-1.5,1.55,-10],f:56}]}},
 t4:{len:.2,cam:{wide:[{t:0,p:[-4.0,1.75,-2.6],l:[-1.0,1.45,-10],f:66},{t:1,p:[-4.0,1.75,-2.6],l:[-1.0,1.45,-10],f:66}]}},
};
SHOTS.fly.spline=SHOTS.end.spline=1;
