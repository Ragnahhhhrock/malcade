// The people of the arcade: how one is modelled, and how one is posed.
// Everybody is drawn in a single mesh. Each person has BONES matrices in one shared skeleton, worked out here from a few
// wishes (where the hips, hands and feet go, and what to look at), so hands land on the real controls wherever they have moved to.
import * as T from 'three';
export const BONES=19;
const HIPS=0,CHEST=1,HEAD=2,MOUTH=3,EYES=4,UA=[5,9],FA=[6,10],HA=[7,11],FI=[8,12],TH=[13,16],SH=[14,17],FT=[15,18];
const PI=Math.PI,Q=PI/2;
// A 1.75 m person standing with arms down, facing -z. s is -1 for the left side, 1 for the right
export const J={hip:[0,.95,0],waist:[0,1.07,0],neck:[0,1.455,.005],sh:[.184,1.378,.005],el:.28,wr:.255,th:[.092,.91,0],kn:.42,an:.4,ankle:.09,head:[0,1.615,-.012],grip:.075};
const SHY=J.sh[1],ELY=SHY-J.el,WRY=ELY-J.wr,KNY=J.th[1]-J.kn;
// ---- modelling
class Skin{
  constructor(low){this.low=low;this.p=[];this.n=[];this.c=[];this.si=[];this.sw=[];this.ix=[];this.k=new T.Color}
  // A sheet of points, rows by cols. at gives a point, bone its [bone, bone, share of the second], col a colour per face (null leaves a hole)
  sheet(rows,cols,at,bone,col,wrap=true,out=-1){const P=[],N=[],C=wrap?cols:cols-1,a=new T.Vector3,b=new T.Vector3;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){P.push(new T.Vector3(...at(i,j)));N.push(new T.Vector3)}
    const F=[];for(let i=0;i<rows-1;i++)for(let j=0;j<C;j++){const v=[i*cols+j,i*cols+(j+1)%cols,(i+1)*cols+j,(i+1)*cols+(j+1)%cols];a.subVectors(P[v[3]],P[v[0]]);b.subVectors(P[v[2]],P[v[1]]);a.cross(b);for(const q of v)N[q].add(a);const c=col(i,j);if(c!==null)F.push([v,c])}
    // which way is out: away from the middle of each ring, or for an open sheet towards the front (out -1), up (2) or down (-2)
    let sg=0;const m=new T.Vector3;for(let i=0;i<rows;i++){m.set(0,0,0);for(let j=0;j<cols;j++)m.addScaledVector(P[i*cols+j],1/cols);for(let j=0;j<cols;j++){const n=N[i*cols+j];sg+=wrap?a.subVectors(P[i*cols+j],m).dot(n):Math.abs(out)>1?n.y*Math.sign(out):n.z*Math.sign(out)}}const flip=sg<0;if(flip)for(const n of N)n.negate();
    // the ends may close to a point: share one normal there
    for(const i of[0,rows-1])if(P[i*cols].distanceToSquared(P[i*cols+(cols>>1)])<1e-8){const s=new T.Vector3;for(let j=0;j<cols;j++)s.add(N[i*cols+j]);for(let j=0;j<cols;j++)N[i*cols+j].copy(s)}
    const made=new Map,put=(v,c)=>{const key=v*16777216+c;let n=made.get(key);if(n===undefined){n=this.p.length/3;made.set(key,n);const p=P[v],m=N[v].normalize(),w=bone(v/cols|0,v%cols,p);this.p.push(p.x,p.y,p.z);this.n.push(m.x,m.y,m.z);this.k.set(c);this.c.push(this.k.r,this.k.g,this.k.b);this.si.push(w[0],w[1]??w[0],0,0);this.sw.push(1-(w[2]||0),w[2]||0,0,0)}return n};
    for(const[v,c]of F){const[x,y,z,w]=v.map(q=>put(q,c));if(P[v[0]].distanceToSquared(P[v[1]])>1e-10)flip?this.ix.push(x,w,y):this.ix.push(x,y,w);if(P[v[2]].distanceToSquared(P[v[3]])>1e-10)flip?this.ix.push(x,z,w):this.ix.push(x,w,z)}return this}
  // Rings stacked along y: [y, half width, half depth, x, z]. sq squares them off a little
  loft(rings,seg,bone,col,sq=1){const cl=typeof col==='function'?col:()=>col,pw=v=>Math.sign(v)*Math.abs(v)**sq;
    return this.sheet(rings.length,seg,(i,j)=>{const[y,rx,rz,x=0,z=0]=rings[i],a=(j+.5)/seg*PI*2;return[x+pw(Math.sin(a))*rx,y,z-pw(Math.cos(a))*rz]},typeof bone==='function'?bone:()=>[bone],(i,j)=>cl(i,(j+1)/seg*PI*2))}
  ball(c,r,bone,col,u=10,v=7,rot){if(this.low){u=Math.max(6,u*.7|0);v=Math.max(4,v*.7|0)}const e=rot&&new T.Euler(...rot),q=new T.Vector3;return this.sheet(v+1,u,(i,j)=>{const a=i/v*PI,b=j/u*PI*2;q.set(Math.sin(a)*Math.sin(b)*r[0],Math.cos(a)*r[1],-Math.sin(a)*Math.cos(b)*r[2]);if(e)q.applyEuler(e);return[c[0]+q.x,c[1]+q.y,c[2]+q.z]},typeof bone==='function'?bone:()=>[bone],()=>col)}
  // a round bar through points, thinner or thicker as it goes
  rope(pts,rs,seg,bone,col){const V=pts.map(p=>new T.Vector3(...p)),X=new T.Vector3,Y=new T.Vector3,d=new T.Vector3;return this.sheet(V.length,seg,(i,j)=>{d.subVectors(V[Math.min(V.length-1,i+1)],V[Math.max(0,i-1)]).normalize();X.set(1,0,0);if(Math.abs(d.x)>.9)X.set(0,0,1);Y.crossVectors(d,X).normalize();X.crossVectors(Y,d);const a=j/seg*PI*2,r=Array.isArray(rs)?rs[i]:rs;return[V[i].x+(X.x*Math.cos(a)+Y.x*Math.sin(a))*r,V[i].y+(X.y*Math.cos(a)+Y.y*Math.sin(a))*r,V[i].z+(X.z*Math.cos(a)+Y.z*Math.sin(a))*r]},typeof bone==='function'?bone:()=>[bone],()=>col)}
}
const shade=(c,k)=>{const t=new T.Color(c);t.multiplyScalar(k);return t.getHex()};
// The head's own shape. u,v go round and down; d pushes the surface out, for hair and hats
const headAt=(hs,a,b,d=0)=>{const sy=Math.cos(a),r=Math.sin(a),x=Math.sin(b)*r,z=-Math.cos(b)*r,low=Math.max(0,-sy),front=Math.max(0,-z);
  const wx=.083*(1-.3*low*low)+d,wy=(sy>0?.118:.128)+d,wz=(z<0?.094:.104)*(1-.16*low)+d;return[x*wx*hs,J.neck[1]+(J.head[1]-J.neck[1])*hs+sy*wy*hs-(front*low*.006)*hs,J.head[2]+(z*wz-low*front*.012)*hs]};
export function model(o,low){
  const S=new Skin(low),sg=low?8:12,bs=low?12:18,hs=o.head||1,B=o.bulk||1,f=o.fem?1:0,skin=o.skin,skin2=shade(skin,.84),top=o.c1,under=o.c2??o.c1,leg=o.c3,shoe=o.shoe??0xf4f2ec;
  const hc=[0,J.neck[1]+(J.head[1]-J.neck[1])*hs,J.head[2]];
  // ---- legs
  const bare=o.bottom==='shorts'||o.bottom==='skirt',L=bare?skin:leg,sock=o.sock;
  [-1,1].forEach((s,k)=>{const x=s*J.th[0],lw=(y)=>y>KNY+.05?[HIPS,TH[k],Math.min(1,(J.th[1]+.07-y)/.1)]:[TH[k],SH[k],Math.max(0,Math.min(1,(KNY+.05-y)/.1))],bag=o.bottom==='baggy'?1.18:1,thin=o.bottom==='tights'?.9:1;
    const r=[[.92,.03,.04],[.895,.066,.078],[.83,.083,.092],[.72,.078,.084],[.58,.064,.068],[KNY+.045,.057,.062],[KNY,.055,.06],[KNY-.045,.053,.058],[.38,.053,.06],[.26,.046,.052],[.15,.038,.042],[.085,.037,.042]].map(([y,a,b],i)=>[y,a*(i<6?B:1)*thin*(bare?.9:bag*(i>8?1.16:1.03)),b*(i<6?B:1)*thin*(bare?.9:bag*(i>8?1.2:1.03)),x,i>6&&i<10?.006:0]);
    S.loft(r,sg,(i,j,p)=>lw(p.y),i=>sock&&i>=9?(i===9&&o.warm?shade(sock,.8):sock):L);
    if(o.bottom==='shorts')S.loft([[.92,.035,.045],[.895,.074,.086],[.83,.095,.102],[.7,.092,.1],[.54,.088,.096],[.535,.06,.064]].map(([y,a,b])=>[y,a*B,b*B,x]),sg,(i,j,p)=>lw(p.y),i=>i===3&&o.trim?o.trim:leg);
    // shoes: upper, sole and toe cap
    const fy=[[.1,.041,.048,x,.0],[.075,.045,.075,x,-.02],[.045,.049,.118,x,-.045],[.026,.051,.128,x,-.05]];S.loft(fy,sg,FT[k],i=>i===0?shade(shoe,.8):shoe);S.loft([[.03,.054,.133,x,-.05],[.002,.055,.134,x,-.05],[0,0,0,x,-.05]],sg,FT[k],o.sole??0xf7f4ee);
    if(!low)S.loft([[.072,.047,.05,x,-.055],[.056,.05,.062,x,-.062]],sg,FT[k],o.lace??shade(shoe,.55))});
  // ---- hips and body
  const wb=(i,j,p)=>[HIPS,CHEST,Math.max(0,Math.min(1,(p.y-.99)/.16))],hipw=f?.158:.142,chw=f?.148:.166,wst=f?.116:.132,fat=B>1.1?(B-1.1)*.35:0;
  S.loft([[.845,.02,.03],[.855,.11*B,.1*B],[.9,hipw*B*.98,.112*B],[.97,hipw*B,.113*B],[1.04,(wst+.008)*B,.098*B+fat]],bs,wb,o.bottom==='skirt'||o.top==='dress'?shade(leg,.8):leg,.86);
  if(o.bottom==='skirt'){const sw=(i,j,p)=>{const k=p.x<0?0:1,w=Math.min(1,Math.abs(p.x)/.1)*Math.min(1,(.95-p.y)/.25)*.9;return[HIPS,TH[k],Math.max(0,w)]};S.loft([[1.05,(wst+.014)*B,.108*B],[.96,(hipw+.012)*B,.13*B],[.8,(hipw+.045)*B,.165*B],[.63,(hipw+.08)*B,.195*B],[.628,.1,.1]],bs,sw,i=>i===2&&o.trim?o.trim:leg)}
  const open=o.top==='jacket'||o.top==='open',thick=open||o.top==='hoodie'||o.top==='puffer'?.014:0,hem=o.top==='puffer'||o.crop?.97:.885;
  const torso=[[hem-.004,.1,.08],[hem,(hipw+.022)*B,.132*B+fat],[1.0,(hipw+.01)*B,.124*B+fat*1.4],[1.08,(wst+.014)*B,.112*B+fat*1.6],[1.17,(wst+.022)*B,.113*B+fat],[1.25,chw*B,(f?.125:.117)*B],[1.32,(chw+.008)*B,(f?.122:.116)*B],[1.37,(chw+.01)*B,.1*B],[1.405,(chw-.012)*B,.08*B],[1.435,.112,.066],[1.455,.06,.058]].filter(r=>r[0]<=hem||r[0]>hem+.02).map(([y,a,b],i)=>[y,a+(i>0?thick:0),b+(i>0&&i<9?thick:0),0,y>1.2?.004:0]);
  S.loft(torso,bs,wb,(i,a)=>{const c=Math.cos(a),y=torso[i][0]; // c is 1 at the very front
    if(open&&c>.86&&i>0)return under;if(o.top==='stripes'||o.top==='rugby')return i%2?top:under;if(o.top==='puffer')return i%2?top:shade(top,.82);if(o.top==='colour'&&y>1.2)return under;if(o.top==='tank'&&y>1.37&&Math.abs(Math.sin(a))>.75)return skin;if(o.top==='vest'&&c>.8)return under;if(i>=torso.length-3&&o.collar)return o.collar;return top},.88);
  if(o.badge&&!open)S.sheet(3,3,(i,j)=>[(j-1)*.052,1.3-i*.052,-.1215*B-(f?.006:0)-(1-Math.abs(j-1))*.006-(i===1?.003:0)],()=>[CHEST],(i,j)=>(i+j)%2&&o.badge2?o.badge2:o.badge,false);
  if(o.top==='hoodie')S.ball([0,1.43,.075],[.1,.06,.055],CHEST,shade(top,.85)).ball([0,1.06,-.108*B],[.09,.05,.03],wb,shade(top,.9));
  if(open)for(const s of[-1,1])S.rope([[s*.05,1.44,-.06],[s*.07,1.38,-.108],[s*.05,1.28,-.128]],[.016,.02,.006],6,CHEST,shade(top,1.25));
  if(o.belt)S.loft([[1.005,hipw*B+.018+thick,.131*B+fat*1.4+thick],[.97,hipw*B+.022+thick,.134*B+fat*1.3+thick]],bs,wb,o.belt,.86);
  if(o.bag==='pack'){S.ball([0,1.24,.17],[.13,.17,.085],CHEST,o.bagc,12,8).ball([0,1.17,.235],[.09,.08,.04],CHEST,shade(o.bagc,.75));for(const s of[-1,1])S.rope([[s*.1,1.1,.1],[s*.125,1.3,-.118],[s*.11,1.42,-.03],[s*.1,1.38,.12]],.015,5,CHEST,shade(o.bagc,.7))}
  if(o.bag==='bum')S.ball([.02,1.0,-.135*B],[.085,.045,.04],HIPS,o.bagc);
  // ---- arms
  [-1,1].forEach((s,k)=>{const x=s*(J.sh[0]+(B-1)*.05),aw=y=>y>ELY+.06?[UA[k]]:[UA[k],FA[k],Math.max(0,Math.min(1,(ELY+.05-y)/.1))],long=o.sleeve==='long',sl=o.top==='stripes'&&long;
    const r=[[SHY+.043,0,0],[SHY+.037,.026,.028],[SHY+.014,.045,.049],[SHY-.03,.051,.055],[SHY-.1,.046,.05],[SHY-.2,.039,.043],[ELY+.035,.036,.04],[ELY,.036,.04],[ELY-.035,.036,.04],[ELY-.1,.036,.039],[ELY-.18,.029,.031],[WRY+.012,.025,.028],[WRY-.01,.024,.03]],g=long?1.16+thick*6:1;
    S.loft(r.map(([y,a,b],i)=>[y,a*(i<7?B:1)*g,b*(i<7?B:1)*g,x]),sg,(i,j,p)=>aw(p.y),i=>long&&i<11?(sl&&i%2?under:o.top==='colour'&&i<4?under:i>9&&o.trim?o.trim:o.top==='vest'?under:top):o.sleeve==='none'?skin:i<3?top:skin);
    if(o.sleeve==='short')S.loft([[SHY+.049,0,0],[SHY+.041,.032,.034],[SHY+.013,.053,.058],[SHY-.05,.059,.064],[SHY-.15,.06,.065],[SHY-.152,.04,.044]].map(([y,a,b])=>[y,a*B,b*B,x]),sg,(i,j,p)=>aw(p.y),i=>i===3&&o.trim?o.trim:o.top==='stripes'&&i===2?under:o.top==='colour'?under:top);
    if(long)S.loft([[WRY+.03,.033*g,.036*g,x],[WRY+.005,.033*g,.036*g,x],[WRY+.004,.02,.02,x]],sg,FA[k],o.trim??shade(top,.85));
    if(o.band&&k)S.loft([[WRY+.06,.033,.036,x],[WRY+.02,.032,.035,x]],sg,FA[k],o.band);
    // hands: palm, thumb and a block of fingers that can curl
    S.loft([[WRY+.005,.021,.026],[WRY-.02,.021,.034],[WRY-.06,.022,.043],[WRY-.095,.019,.042],[WRY-.1,.012,.036]].map(([y,a,b])=>[y,a,b,x]),low?6:8,()=>[HA[k]],skin,.85);
    const fy=WRY-.088;if(low)S.loft([[fy,.016,.038],[fy-.05,.015,.036],[fy-.085,.008,.024],[fy-.088,0,0]].map(([y,a,b])=>[y,a,b,x]),6,()=>[FI[k]],skin);else for(let i=0;i<4;i++)S.rope([[x,fy+.01,-.03+i*.02],[x,fy-.04,-.031+i*.0205],[x-s*.004,fy-.075+(i===3?.014:i===0?.006:0),-.03+i*.019],[x-s*.005,fy-.083+(i===3?.014:i===0?.006:0),-.03+i*.019]],[.0115,.0115,.009,.001],6,FI[k],skin);
    S.rope([[x,WRY-.025,-.026],[x-s*.012,WRY-.055,-.052],[x-s*.02,WRY-.088,-.056],[x-s*.021,WRY-.096,-.056]],[.014,.013,.01,.001],6,HA[k],skin)});
  // a cup of something cold, or popcorn, held in the left hand. It stands across the palm
  if(o.cup){const x=-(J.sh[0]+(B-1)*.05)+.052,y=WRY-.07,rows=[[-.075,0],[-.075,.045],[.06,.033],[.065,.033],[.065,0]],z=(t,r,a)=>[x+Math.sin(a)*r,y+Math.cos(a)*r,t];S.sheet(rows.length,10,(i,j)=>z(rows[i][0],rows[i][1],-j/10*PI*2),()=>[HA[0]],(i,j)=>i===0||i===3?o.cup==='corn'?0xfff0b8:0xffffff:o.cup==='corn'?j%2?0xe0263c:0xffffff:o.cup);if(o.cup==='corn')for(let i=0;i<7;i++)S.ball(z(-.085-(i%3)*.008,i?.028:0,i*1.05),[.016,.016,.016],HA[0],i%2?0xffe9a0:0xfff6d8,6,4);else S.rope([z(-.07,.01,0),z(-.14,.022,0)],.004,5,HA[0],0xff3b4e)}
  // ---- neck and head
  S.loft([[1.42,.052,.056,0,.01],[1.47,.047,.051,0,.006],[1.52+(hs-1)*.05,.046,.052,0,-.004],[1.56+(hs-1)*.08,.04,.046,0,-.008]],sg,(i,j,p)=>[CHEST,HEAD,Math.min(1,i/2)],o.hat==='scarf'?o.hatc:skin);
  const hu=low?12:20,hv=low?9:14;S.sheet(hv+1,hu,(i,j)=>headAt(hs,i/hv*PI,j/hu*PI*2),()=>[HEAD],()=>skin);
  const at=(x,y,z)=>[hc[0]+x*hs,hc[1]+y*hs,hc[2]+z*hs],R=a=>a.map(v=>v*hs);
  for(const s of[-1,1]){if(o.hat!=='scarf')S.ball(at(s*.084,-.008,.008),R([.012,.026,.017]),HEAD,skin2,7,5);
    S.ball(at(s*.033,.012,-.079),R([.0185,.0165,.013]),EYES,0xffffff,8,6).ball(at(s*.032,.011,-.0895),R([.0092,.0108,.006]),EYES,o.eye??0x2a1a12,7,5);
    S.rope([at(s*.014,.039,-.0935),at(s*.033,.0455,-.0905),at(s*.053,.038,-.078)],[.003*hs,.0052*hs,.002*hs],5,HEAD,o.brow??shade(o.hairc,.7));
    if(o.fem&&!low)S.rope([at(s*.015,.022,-.0925),at(s*.034,.029,-.0925),at(s*.055,.02,-.079)],[.0012*hs,.0034*hs,.0012*hs],4,EYES,0x1a1014)}
  S.ball(at(0,-.018,-.094),R([.0125,.0135,.0135]),HEAD,skin2,7,5).rope([at(0,.02,-.088),at(0,-.012,-.1)],[.005*hs,.009*hs],5,HEAD,skin);
  // the mouth: a smile that opens when the mouth bone stretches
  {const n=8,lip=o.lip??shade(skin,.5);S.sheet(2,n+1,(i,j)=>{const t=j/n*2-1,x=t*.03;return at(x,-.049+t*t*.006-(i?(1-t*t)*.018:0),-.0955+t*t*.011+(i?.0035:0))},()=>[MOUTH],()=>0x5a1420,false).sheet(2,n+1,(i,j)=>{const t=j/n*2-1,x=t*.026;return at(x,-.0492+t*t*.006-(i?.005:0),-.0968+t*t*.011)},()=>[MOUTH],()=>0xfff6ec,false).rope([...Array(n+1)].map((_,j)=>{const t=j/n*2-1;return at(t*.032,-.048+t*t*.007,-.0955+t*t*.011)}),.0026*hs,4,MOUTH,lip)}
  // ---- hair, as a second skin over part of the head. Each style says how far it stands off there (0 or less: none)
  const H=o.hairc,cap=(fn,col,u=low?14:26,v=low?10:18,bone=HEAD)=>S.sheet(v+1,u,(i,j)=>{const a=i/v*PI,b=j/u*PI*2;return headAt(hs,a,b,Math.max(-.012,fn(Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)*Math.sin(a),i,j)||-.004))},()=>[bone],(i,j)=>{const a=(i+.5)/v*PI,b=(j+.5)/u*PI*2,d=fn(Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)*Math.sin(a),i,j);return d>.0005||d<0&&d>-.0115?typeof col==='function'?col(i,j):col:null});
  const wave=(a,b)=>.5+.5*Math.sin(a*9+b*5)*Math.cos(b*8-a*3),line=(y,z,hi,lo)=>{const e=z>.25?hi:z>-.1?.05-(.25-z)*.6:lo;return Math.min(1,(y-e)*9+.35)}; // y up, z to the front. Below its edge hair sinks under the skin, which leaves a clean line
  const under1=k=>Math.max(-.012,k*.02)-1e-5;
  const fringe=o.fringe??.42,st=o.hair,under2=o.hat==='cap'||o.hat==='back'||o.hat==='beanie'||o.hat==='bucket';
  const tuft=(y,z,x,top=.02,side=.01,lo=-.55)=>{const k=line(y,z,fringe+Math.abs(x)*.12,lo);return k<=0?under1(k):(side+(top-side)*Math.max(0,y))*Math.min(1,k)};
  if(st&&o.hat!=='scarf'){
    const sq=under2?.35:1;
    if(st==='buzz')cap((y,z,x)=>tuft(y,z,x,.005,.004),H);
    else if(st==='short')cap((y,z,x,i,j)=>tuft(y,z,x,.026*sq,.011)*(1+.25*Math.sin(x*14+z*6)),H);
    else if(st==='afro')cap((y,z,x,i,j)=>{const k=line(y,z,.36,-.5);return k<=0?under1(k):(.05+.022*Math.max(0,y)+.007*Math.sin(i*2.3+j*3.1))*Math.min(1,k*.7)},H);
    else if(st==='curly')cap((y,z,x,i,j)=>{const k=line(y,z,.34,-.75);return k<=0?under1(k):(.03+.012*((i+j)%2))*Math.min(1,k)},H);
    else if(st==='spiky'){cap((y,z,x)=>tuft(y,z,x,.012,.008),H);if(!under2)for(let i=0;i<(low?9:15);i++){const a=i*2.4,r=Math.sqrt(i/15)*.07,x=Math.sin(a)*r,z=Math.cos(a)*r*1.1,y=.118-r*r*6;S.rope([at(x,y-.008,z),at(x*1.5,y+.05,z*1.25-.006)],[.022*hs,.001],5,HEAD,i%3?H:shade(H,1.25))}}
    else if(st==='mohawk'){cap((y,z,x)=>tuft(y,z,x,.004,.003),shade(H,.5));for(let i=0;i<8;i++){const a=-.95+i*.36,y=Math.cos(a)*.122,z=Math.sin(a)*.105;S.rope([at(0,y*.95,z),at(0,y*1.55,z*1.5)],[.026*hs,.002],6,HEAD,i%2?H:shade(H,1.3))}}
    else{ // longer styles: a cap of hair, then what hangs from it
      cap((y,z,x,i,j)=>tuft(y,z,x,.022*sq,.016,-.9)*(1+.12*wave(x,z)),H);
      const hang=(w,to,d=.05,x0=0)=>{const n=5,m=low?8:12;S.sheet(n+1,m,(i,j)=>{const t=i/n,b=j/m*PI*2,y=hc[1]+.02*hs+(to-hc[1]-.02*hs)*t,ww=w*hs*(1+.12*Math.sin(t*PI))*(t>.97?.55:1),dd=d*hs*(t>.97?.6:1);return[x0+Math.sin(b)*ww,y,hc[2]+(.062+.02*t)*hs+.018*t-Math.cos(b)*dd]},(i,j,p)=>[HEAD,CHEST,p.y<1.5?Math.min(.75,(1.5-p.y)*4):0],()=>H)};
      const lock=(s,to)=>S.rope([at(s*.083,.06,-.03),at(s*.1,-.01,-.015),at(s*.1,-.08,-.01),[s*.1*hs,to,-.03]],[.02*hs,.026*hs,.027*hs,.008*hs],7,(i)=>[HEAD,CHEST,i===3&&to<1.47?.5:0],H);
      if(st==='mullet')hang(.082,1.39,.036);
      else if(st==='bob'){hang(.098,1.475,.05);lock(-1,1.5);lock(1,1.5)}
      else if(st==='long'){hang(.1,1.24,.046);lock(-1,1.36);lock(1,1.36)}
      else if(st==='pony'){S.ball(at(0,.055,.112),R([.022,.022,.018]),HEAD,o.tie??0xff4fa0,7,5).rope([at(0,.055,.118),at(0,.075,.165),at(0,.0,.195),at(0,-.1,.18),at(0,-.17,.165)],[.02*hs,.034*hs,.036*hs,.026*hs,.003],8,HEAD,H)}
      else if(st==='side')S.ball(at(.088,.075,.05),R([.02,.02,.02]),HEAD,o.tie??0x3fe0d0,7,5).rope([at(.092,.075,.05),at(.135,.095,.055),at(.155,.02,.045),at(.145,-.07,.03)],[.016*hs,.03*hs,.032*hs,.004],8,HEAD,H);
      else if(st==='buns')for(const s of[-1,1])S.ball(at(s*.068,.112,.02),R([.04,.038,.04]),HEAD,H,9,6);
      else if(st==='pigs')for(const s of[-1,1])S.ball(at(s*.09,.0,.035),R([.018,.018,.018]),HEAD,o.tie??0xffd23f,7,5).rope([at(s*.092,.0,.035),at(s*.125,-.03,.035),at(s*.125,-.11,.02),at(s*.115,-.16,.0)],[.014*hs,.027*hs,.024*hs,.002],7,HEAD,H);
      else if(st==='bun')S.ball(at(0,.125,.055),R([.045,.042,.045]),HEAD,H,10,7)}}
  if(o.beard)cap((y,z,x)=>{const edge=-.3+.62*Math.max(0,Math.min(1,(Math.abs(x)-.42)/.4)),k=z>-.1&&!(y>-.52&&Math.abs(x)<.3&&z>.6)?Math.min(1,(edge-y)*6):0;return k<0?under1(k):k*(o.beard==='full'?.016:.005)},shade(H,.9));
  if(o.tache)S.rope([at(-.035,-.04,-.09),at(-.014,-.034,-.103),at(.014,-.034,-.103),at(.035,-.04,-.09)],[.002,.008*hs,.008*hs,.002],6,HEAD,shade(H,.8));
  if(o.specs){for(const s of[-1,1]){const P=[...Array(13)].map((_,i)=>{const a=i/12*PI*2;return at(s*.034+Math.cos(a)*.024,.012+Math.sin(a)*.021,-.1035+(Math.abs(s*.034+Math.cos(a)*.024)>.045?.006:0))});S.rope(P,.0026*hs,4,HEAD,o.specs).rope([at(s*.058,.016,-.096),at(s*.088,.014,.0)],.0026*hs,4,HEAD,o.specs)}S.rope([at(-.011,.016,-.104),at(.011,.016,-.104)],.0026*hs,4,HEAD,o.specs)}
  if(o.hat==='cap'||o.hat==='back'){const d=o.hat==='cap'?-1:1;cap((y,z,x)=>y>.2-(d>0?-1:1)*-z*.06?.02+.008*y:0,(i,j)=>o.hatc2&&Math.abs(Math.sin((j+.5)/(low?14:26)*PI*2))<.5&&Math.cos((j+.5)/(low?14:26)*PI*2)*-d>0?o.hatc2:o.hatc);
    const n=10;for(const u of[0,1])S.sheet(3,n+1,(i,j)=>{const a=(j/n-.5)*2.5,r=[.1,.135,.172][i],w=Math.cos(a*.72);return at(Math.sin(a)*.1*(i?1.0:.98),.045-i*.006-u*.006+(1-w)*-.012,d*(Math.cos(a)*.1+(r-.1)*Math.max(.0,w)))},()=>[HEAD],()=>shade(o.hatc,u?.6:.9),false,u?-2:2);S.ball(at(0,.147,0),R([.01,.006,.01]),HEAD,o.hatc2??o.hatc,6,4)}
  if(o.hat==='beanie'){cap((y,z,x)=>y>.28?.024+.014*y:0,(i,j)=>o.hatc2&&i%3===0?o.hatc2:o.hatc);S.loft([[hc[1]+.06*hs,.108*hs,.123*hs,0,hc[2]],[hc[1]+.03*hs,.11*hs,.126*hs,0,hc[2]],[hc[1]+.029*hs,.085*hs,.095*hs,0,hc[2]]],hu,()=>[HEAD],shade(o.hatc2??o.hatc,.85)).ball(at(0,.165,.005),R([.026,.026,.026]),HEAD,o.hatc2??0xffffff,8,6)}
  if(o.hat==='bucket'){cap((y,z,x)=>y>.3?.022+.01*y:0,o.hatc);S.loft([[hc[1]+.055*hs,.106*hs,.12*hs,0,hc[2]],[hc[1]+.022*hs,.155*hs,.168*hs,0,hc[2]],[hc[1]+.018*hs,.15*hs,.163*hs,0,hc[2]],[hc[1]+.05*hs,.09*hs,.1*hs,0,hc[2]]],hu,()=>[HEAD],i=>i<2?shade(o.hatc,.9):shade(o.hatc,.6))}
  if(o.hat==='band')S.loft([[hc[1]+.066*hs,.088*hs+.016,.102*hs+.014,0,hc[2]-.002],[hc[1]+.038*hs,.09*hs+.016,.104*hs+.014,0,hc[2]-.002]],hu,()=>[HEAD],o.hatc);
  if(o.hat==='phones'){S.rope([...Array(9)].map((_,i)=>{const a=(i/8-.5)*PI;return at(Math.sin(a)*.112,Math.cos(a)*.155,.008)}),.008*hs,6,HEAD,0x1b1824);for(const s of[-1,1])S.ball(at(s*.104,-.005,.008),R([.022,.038,.036]),HEAD,o.hatc,9,7)}
  if(o.hat==='scarf'){cap((y,z,x)=>z>.42&&y<.5&&y>-.86&&Math.abs(x)<.62?0:.017,o.hatc);S.loft([[hc[1]-.085*hs,.075*hs,.085*hs,0,.0],[1.47,.09,.095,0,.0],[1.415,.135,.115,0,.0],[1.36,.13,.126,0,-.004],[1.355,.1,.09,0,0]],bs,(i)=>[CHEST,HEAD,i===0?1:i===1?.5:0],o.hatc)}
  return S}
// ---- posing. Everything here is in the person's own space: feet at 0, facing -z, 1.75 m tall
const M=()=>new T.Matrix4,V=()=>new T.Vector3,mh=M(),mc=M(),mt=M(),m1=M(),e=new T.Euler,v0=V(),v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),X=V(),Y=V(),Z=V(),ONE=new T.Vector3(1,1,1);
// a matrix that takes the joint at rest `from` to `to`, with the limb's rest direction (down) along dir and its back (+z) towards hint
function limb(out,from,to,dir,hint,sc=1){Y.copy(dir).multiplyScalar(-1);Z.copy(hint).addScaledVector(Y,-hint.dot(Y));if(Z.lengthSq()<1e-6)Z.set(0,0,1).addScaledVector(Y,-Y.z);Z.normalize();X.crossVectors(Y,Z);const E=out.elements;E[0]=X.x;E[1]=X.y;E[2]=X.z;E[4]=Y.x*sc;E[5]=Y.y*sc;E[6]=Y.z*sc;E[8]=Z.x;E[9]=Z.y;E[10]=Z.z;E[3]=E[7]=E[11]=0;E[15]=1;
  E[12]=to.x-(E[0]*from[0]+E[4]*from[1]+E[8]*from[2]);E[13]=to.y-(E[1]*from[0]+E[5]*from[1]+E[9]*from[2]);E[14]=to.z-(E[2]*from[0]+E[6]*from[1]+E[10]*from[2]);return out}
// two bones from S to target t, bending towards pole. Leaves the joint in `mid` and the end in `end`
function reach(S,t,a,b,pole,mid,end){v4.subVectors(t,S);let d=v4.length();const mx=a+b-.002;if(d<1e-4){v4.set(0,-1,0);d=1e-4}else v4.divideScalar(d);d=Math.max(Math.abs(a-b)+.01,Math.min(mx,d));const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));v5.copy(pole).addScaledVector(v4,-pole.dot(v4));if(v5.lengthSq()<1e-6)v5.set(0,0,1);v5.normalize();mid.copy(S).addScaledVector(v4,x).addScaledVector(v5,h);end.copy(S).addScaledVector(v4,d)}
export const rest=()=>({hip:[0,0,0],turn:[0,0,0],chest:[0,0,0],head:[0,0,0],hand:[[-.245,.8,-.03],[.245,.8,-.03]],palm:[0,0],curl:[.35,.35],aim:[null,null],elbow:[[-.3,-.5,.9],[.3,-.5,.9]],foot:[[-.1,.09,0,0,-.14],[.1,.09,0,0,.14]],knee:[.12,.12],mouth:.25,eyes:1});
// p as from rest(): hand is where the middle of each palm goes, foot each ankle [x, y, z, toe down, toe out]. Writes BONES matrices at `at`
export function pose(p,root,out,at,hs=1,wide=0){
  const put=(i,m)=>m1.multiplyMatrices(root,m).toArray(out,(at+i)*16),about=(m,parent,j,r,q)=>{m.makeRotationFromEuler(e.set(r[0],r[1],r[2],'YXZ'));v0.set(...j).applyMatrix4(m);m.setPosition(j[0]-v0.x+(q?q[0]:0),j[1]-v0.y+(q?q[1]:0),j[2]-v0.z+(q?q[2]:0));if(parent)m.premultiply(parent);return m};
  about(mh,null,J.hip,p.turn,p.hip);put(HIPS,mh);about(mc,mh,J.waist,p.chest);put(CHEST,mc);about(mt,mc,J.neck,p.head);put(HEAD,mt);
  const hy=J.neck[1]+(J.head[1]-J.neck[1])*hs,sc=(i,y,k)=>{const E=m1.makeScale(1,k,1).elements;E[13]=y*(1-k);m1.premultiply(mt).premultiply(root).toArray(out,(at+i)*16)};sc(MOUTH,hy-.046*hs,.12+p.mouth*1.5);sc(EYES,hy+.012*hs,Math.max(.08,p.eyes));
  for(let k=0;k<2;k++){const s=k?1:-1,sx=s*(J.sh[0]+wide);
    v1.set(sx,SHY,J.sh[2]).applyMatrix4(mc);v2.set(...p.hand[k]);const pole=v3.set(...p.elbow[k]).clone().normalize();
    // the hand carries on from the forearm, unless it has somewhere to point
    const el=V(),wr=V(),dir=V();if(p.aim[k])dir.set(...p.aim[k]).normalize();else{reach(v1,v2,J.el,J.wr+J.grip,pole,el,wr);dir.subVectors(wr,el).normalize()}
    const t=V().copy(v2).addScaledVector(dir,-J.grip);reach(v1,t,J.el,J.wr,pole,el,wr);const up=V().subVectors(el,v1).normalize(),fo=V().subVectors(wr,el).normalize();if(!p.aim[k])dir.copy(fo);
    put(UA[k],limb(mt2,[sx,SHY,J.sh[2]],v1,up,pole));put(FA[k],limb(mt2,[sx,ELY,J.sh[2]],el,fo,pole));
    // palm 0: thumb up, as on a stick. 1: palm down, as on a button
    const a=p.palm[k]*Q,hint=V().copy(pole).addScaledVector(dir,-pole.dot(dir));const down=V().set(0,-1,0).addScaledVector(dir,dir.y),side=V().set(s,0,0).addScaledVector(dir,-s*dir.x);if(down.lengthSq()<.05)down.set(0,0,1);hint.copy(down.normalize().multiplyScalar(Math.cos(a))).addScaledVector(side.normalize(),Math.sin(a));
    limb(mt2,[sx,WRY,J.sh[2]],wr,dir,hint);put(HA[k],mt2);
    // fingers bend towards the palm, which faces the body at rest
    const c=p.curl[k]*1.9,m=mt3.makeRotationZ(-s*c),fy=WRY-.082;v0.set(sx,fy,0).applyMatrix4(m);m.setPosition(sx-v0.x,fy-v0.y,-v0.z);put(FI[k],m.premultiply(mt2));
    // legs
    const f=p.foot[k];v1.set(s*J.th[0],J.th[1],0).applyMatrix4(mh);v2.set(f[0],f[1],f[2]);const kp=V().set(s*p.knee[k]+Math.sin(f[4]||0)*.5,.05,-1).applyAxisAngle(UP,p.turn[1]*.5).normalize();reach(v1,v2,J.kn,J.an,kp,el,wr);up.subVectors(el,v1).normalize();fo.subVectors(wr,el).normalize();kp.multiplyScalar(-1);
    put(TH[k],limb(mt2,[s*J.th[0],J.th[1],0],v1,up,kp));put(SH[k],limb(mt2,[s*J.th[0],KNY,0],el,fo,kp));
    mt2.makeRotationFromEuler(e.set(-(f[3]||0),-(f[4]||0),0,'YXZ'));v0.set(s*J.th[0],J.ankle,0).applyMatrix4(mt2);mt2.setPosition(wr.x-v0.x,wr.y-v0.y,wr.z-v0.z);put(FT[k],mt2)}}
const mt2=M(),mt3=M(),UP=new T.Vector3(0,1,0);
