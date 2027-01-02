// Everything drawn in 3D: aircraft, ground, sky, buildings, clouds, smoke and fire.
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import MODELS from 'game/models.json';import {W,H} from 'game/config.js';import {suit} from './phone.js';
T.ColorManagement.enabled=false;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const solid=new T.MeshLambertMaterial({vertexColors:true});
export const models={};
for(const[n,m]of Object.entries(MODELS)){const q=new Int16Array(bytes(m.p).buffer),c=bytes(m.c),g=new T.BufferGeometry;
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(q,v=>v/32767*m.s),3));g.setAttribute('color',new T.BufferAttribute(Float32Array.from(c,v=>v/255),3));g.computeVertexNormals();models[n]={geo:g,flames:m.f,size:m.s}}
// a small kit for the scenery built here
export class Kit{
  constructor(){this.g=[]}
  put(geo,c,p=[0,0,0],r=[0,0,0]){const g=geo.index?geo.toNonIndexed():geo;g.deleteAttribute('uv');g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)).setPosition(...p));g.computeVertexNormals();const k=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3)a.set([k.r,k.g,k.b],i);g.setAttribute('color',new T.BufferAttribute(a,3));this.g.push(g);return this}
  box(c,w,h,d,x,y,z,r){return this.put(new T.BoxGeometry(w,h,d),c,[x,y,z],r)}
  bar(c,a,b,t){const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),m=u.clone().add(v).multiplyScalar(.5),g=new T.BoxGeometry(t,d.length(),t);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));return this.put(g,c,m.toArray())}
  mesh(){return new T.Mesh(mergeGeometries(this.g),solid)}
}
export function bridge(){const k=new Kit,O=0xd1492e,D=0x9d3524,X=175,top=235,deck=78;
  k.box(D,900,7,27,0,deck,0).box(0x4a4f58,900,.8,22,0,deck+3.7,0);
  for(const s of[-1,1]){for(const z of[-13,13]){k.box(O,12,top,9,s*X,top/2,z);
      const y=x=>{const u=Math.abs(x)/X;return u<=1?deck+10+(top-deck-14)*u*u:top-4-(top-deck-8)*Math.min(1,(u-1)/1.35)};
      for(let i=0;i<14;i++){const a=s*i*30,b=s*(i+1)*30;k.bar(O,[a,y(a),z],[b,y(b),z],2.4);k.bar(D,[b,y(b),z],[b,deck,z],.9)}}
    for(const y of[deck+38,deck+82,deck+122,top-8])k.box(O,10,12,26,s*X,y,0);k.box(0x8b8f94,34,14,52,s*X,5,0)}
  return k.mesh()}
export function carrier(){const k=new Kit,G=0x6c7480,s=new T.Shape([[-34,-165],[20,-165],[34,-60],[34,150],[24,165],[-22,165],[-40,60],[-40,-110]].map(p=>new T.Vector2(...p)));
  k.put(new T.ExtrudeGeometry(s,{depth:3,bevelEnabled:false}),0x4b525d,[0,20,0],[-Math.PI/2,0,0]);
  const h=new T.Shape([[-15,-160],[0,-172],[15,-160],[17,150],[-17,150]].map(p=>new T.Vector2(p[0],-p[1])));k.put(new T.ExtrudeGeometry(h,{depth:17,bevelEnabled:false}),G,[0,3,0],[-Math.PI/2,0,0]);
  k.box(0xe8e8e8,.8,.2,300,-7,23.1,-4).box(0xe8e8e8,.8,.2,300,7,23.1,-4).box(0xffc23a,1,.2,260,0,23.15,-20);
  for(let i=0;i<9;i++)k.box(0xe8e8e8,1.4,.2,14,-28,23.1,110-i*28);
  k.box(G,13,22,34,27,34,20).box(0x7f8894,15,6,20,27,48,18).box(0x1b2430,15.4,2.4,20.4,27,49,18).box(G,3,20,3,27,60,22).box(0x3a4250,16,2,3,27,66,22).box(0x3a4250,10,6,1.5,27,60,18);
  for(const[x,z]of[[22,90],[23,112],[22,134],[24,-30]]){k.box(0x8d97a4,3,3,16,x,25.5,z).box(0x8d97a4,13,.7,5,x,25.6,z+2).box(0x7a8491,1,4,4,x-1.6,28,z+7).box(0x7a8491,1,4,4,x+1.6,28,z+7)}
  return k.mesh()}
export function pyramid(){const k=new Kit;k.put(new T.ConeGeometry(26,235,4),0xe6e2d6,[0,117,0],[0,Math.PI/4,0]).box(0xd6d1c4,7,110,14,0,120,0).box(0xffffff,1,30,1,0,245,0);return k.mesh()}
export function island(){const k=new Kit;k.put(new T.CylinderGeometry(70,120,22,9),0x6d6a4c,[0,9,0]).put(new T.CylinderGeometry(120,128,4,9),0x8d8466,[0,1,0]).box(0xd8cfb8,70,16,24,0,28,0).box(0xc7bda3,30,12,40,-40,24,10).put(new T.CylinderGeometry(3,4,34,8),0xf4f1e6,[44,36,0]).box(0xd23b2a,7,4,7,44,54,0);return k.mesh()}
// ---- sky and ground, coloured by the stage
const N=`float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
export const U={top:{value:new T.Color},low:{value:new T.Color},sun:{value:new T.Color},sunAt:{value:new T.Vector3(0,.2,-1)},gA:{value:new T.Color},gB:{value:new T.Color},night:{value:0},scroll:{value:0},t:{value:0},kind:{value:0},kind2:{value:0},mixk:{value:0},haze:{value:1500},stars:{value:1}};
export const sky=new T.Mesh(new T.SphereGeometry(3000,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,low,sun,sunAt;uniform float night,stars;varying vec3 d;${N}
  void main(){vec3 v=normalize(d);float h=clamp(v.y*2.6,0.,1.);h=mix(h,floor(h*14.)/14.,.45);vec3 c=mix(low,top,pow(h,.7));float s=dot(v,normalize(sunAt));
  c+=sun*(.35*pow(max(s,0.),18.)+.3*pow(max(s,0.),120.));c=mix(c,min(vec3(1.),sun*1.25+.15),smoothstep(.9968,.9973,s)*(1.-.8*night));
  if(night>.01&&v.y>.0){vec2 q=vec2(atan(v.x,-v.z)*70.,v.y*90.);float r=h2(floor(q));vec2 f=fract(q)-.5;c+=night*stars*step(.965,r)*smoothstep(.22,.0,length(f))*r;}
  gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;sky.frustumCulled=false;
export const ground=new T.Mesh(new T.PlaneGeometry(6000,3400,1,1).rotateX(-Math.PI/2).translate(0,0,-1450),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;varying float dz;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 m=viewMatrix*p;dz=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform vec3 gA,gB,low,sun;uniform float scroll,t,night,kind,kind2,mixk,haze;varying vec3 w;varying float dz;${N}
  vec3 pat(float k,vec2 p,float far){float near=1.-far;
    if(k<.5){float a=vn(p*vec2(.012,.03)+vec2(0.,t*.12)),b=vn(p*vec2(.05,.13)+vec2(t*.4,0.));vec3 c=mix(gA,gB,smoothstep(.25,.8,a*.65+b*.35*near));
      vec2 q=p*vec2(.055,.16),i=floor(q);float r=h2(i),g=step(.9,r)*step(abs(fract(q.y)-.5),.16)*step(abs(fract(q.x)-.5),.34*fract(r*31.));c+=near*g*(.32+.35*fract(sin(t*3.+r*90.)))*mix(vec3(1.),sun,.5);
      float bands=step(.5,fract(p.y/240.));return c*(.93+.09*bands);}
    if(k<1.5){vec2 c=p/vec2(64.,80.),i=floor(c),f=fract(c);float road=max(step(f.x,.2),step(f.y,.17)),r=h2(i);vec3 b=mix(gA,gB,r);if(r>.86)b=mix(b,vec3(.22,.45,.2),.75*(1.-night));vec3 rd=mix(gA*.62,vec3(.09,.1,.14),night);
      float dash=step(.45,fract(f.y*8.))*step(abs(f.x-.1),.012);vec3 o=mix(b,rd,road)+dash*.4*near;
      if(night>.01){float cars=step(f.x,.2)*step(.72,h2(vec2(floor(c.x)*3.+step(.1,f.x),floor(p.y/9.+t*(step(.1,f.x)*10.-5.)))));o+=night*cars*mix(vec3(1.,.85,.5),vec3(1.,.2,.1),step(.1,f.x))*(.25+.6*near);
        vec2 l=fract(p/vec2(64.,20.))-vec2(.1,.5);o+=night*vec3(1.,.62,.22)*exp(-dot(l*vec2(5.,2.),l*vec2(5.,2.))*3.)*.5;}return o;}
    if(k<2.5){vec2 c=p/vec2(150.,190.);c.x+=floor(c.y)*.37;vec2 i=floor(c),f=fract(c);float r=h2(i);vec3 b=mix(gA,gB,r);if(r>.72)b*=vec3(1.18,1.05,.7);float rows=step(.5,fract(f.x*(10.+floor(r*8.))));b*=1.-.13*rows*near;
      float edge=max(step(f.x,.03),step(f.y,.03));b=mix(b,gB*1.25,edge*.6);float road=step(abs(p.x+26.*sin(p.y*.0026)),9.);b=mix(b,vec3(.3,.29,.3),road);b=mix(b,vec3(.95,.8,.3),step(abs(p.x+26.*sin(p.y*.0026)),.6)*step(.5,fract(p.y/28.)));return b;}
    float a=vn(p*.0045),b=vn(p*.013),c=vn(p*.04);return mix(gA,gB,smoothstep(.2,.85,a*.5+b*.35+c*.15*near));}
  void main(){vec2 p=vec2(w.x,w.z-scroll);float far=smoothstep(200.,1900.,dz);vec3 c=pat(kind,p,far);if(mixk>.001)c=mix(c,pat(kind2,p,far),mixk);
    float f=1.-exp(-pow(dz/haze,2.2));gl_FragColor=vec4(mix(c,low,clamp(f,0.,1.)),1.);}`}));ground.frustumCulled=false;
// ---- blocks of the city: one instanced box with windows drawn in the shader
export const BN=120;
const bg=new T.BoxGeometry(1,1,1).translate(0,.5,0);
export const city=new T.InstancedMesh(bg,new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 q,n,c;varying float dz;void main(){vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));q=position*s;n=normal;c=instanceColor;vec4 m=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);dz=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform vec3 low,sun;uniform float night,haze;varying vec3 q,n,c;varying float dz;${N}
  void main(){float l=.62+.3*max(0.,n.y)+.22*max(0.,n.x)+.12*max(0.,n.z);vec3 o=c*l;if(n.y<.5){vec2 p=vec2(abs(n.x)>.5?q.z:q.x,q.y)/vec2(5.2,6.4);vec2 f=fract(p);float win=step(.22,f.x)*step(f.x,.82)*step(.28,f.y)*step(f.y,.8),r=h2(floor(p)+c.xy*91.),k=1.-smoothstep(260.,900.,dz);
    vec3 day=mix(o*.62,low,.28),nt=mix(o*.25,vec3(1.,.8,.42),step(.5,r)*(.55+.45*r));o=mix(o,mix(day,nt,night),win*mix(.45,1.,k));}
    o*=mix(1.,.55,night*(1.-step(.5,n.y)*0.));float fg=1.-exp(-pow(dz/haze,2.2));gl_FragColor=vec4(mix(o,low,fg),1.);}`}),BN);
city.instanceColor=new T.InstancedBufferAttribute(new Float32Array(BN*3),3);city.frustumCulled=false;
const hg=new T.ConeGeometry(1,1,7,2).translate(0,.5,0).toNonIndexed();{const p=hg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.sin(p.getX(i)*9+p.getZ(i)*7)*.12*(1-y);p.setX(i,p.getX(i)*(1+a));p.setZ(i,p.getZ(i)*(1-a))}hg.computeVertexNormals()}
export const HN=44;export const hills=new T.InstancedMesh(hg,new T.MeshLambertMaterial({flatShading:true}),HN);hills.instanceColor=new T.InstancedBufferAttribute(new Float32Array(HN*3).fill(1),3);hills.frustumCulled=false;
// ---- smoke, fire, sparks and clouds: one pool of billboards. glow 1 adds light, 0 covers
export class Puffs{
  constructor(n,cut=40){this.n=n;this.cut=cut;this.i=0;this.a=Array.from({length:n},()=>({life:0}));const q=new T.InstancedBufferGeometry;q.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0]),3));
    this.P=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.C=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.G=new T.InstancedBufferAttribute(new Float32Array(n*2),2);for(const[k,b]of[['at',this.P],['col',this.C],['gl',this.G]]){b.setUsage(T.DynamicDrawUsage);q.setAttribute(k,b)}
    this.mesh=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
      vertexShader:'attribute vec4 at,col;attribute vec2 gl;varying vec4 c;varying vec2 u;varying float g;void main(){c=col;u=position.xy;g=gl.x;float a=gl.y;vec4 m=viewMatrix*vec4(at.xyz,1.);m.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*at.w;gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec4 c;varying vec2 u;varying float g;void main(){float r=length(u);if(r>1.)discard;float a=c.a*mix(smoothstep(1.,.15,r)*(.9+.1*sin(u.x*3.+c.r*9.)*sin(u.y*3.5)),pow(1.-r,1.4),g);gl_FragColor=vec4(c.rgb*a,a*(1.-g));}'}));this.mesh.frustumCulled=false;this.mesh.renderOrder=5}
  add(o){const p=this.a[this.i];this.i=(this.i+1)%this.n;Object.assign(p,{vx:0,vy:0,vz:0,size:4,grow:0,life:1,max:o.life||1,r:1,g:1,b:1,a:1,glow:0,rot:Math.random()*6,drag:0,world:1},o)}
  // particles hang in the air, so they come towards you as fast as you fly
  step(dt,speed){let n=0;const P=this.P.array,C=this.C.array,G=this.G.array;for(const p of this.a){if(p.life<=0)continue;p.life-=dt;if(p.life<=0)continue;const k=Math.exp(-p.drag*dt);p.vx*=k;p.vy*=k;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=(p.vz+speed*p.world)*dt;p.size+=p.grow*dt;if(p.z>this.cut){p.life=0;continue}
      const u=p.life/p.max,f=u>.85&&!p.glow?(1-u)/.15:Math.min(1,u*1.6);P.set([p.x,p.y,p.z,p.size],n*4);C.set([p.r,p.g,p.b,p.a*f],n*4);G.set([p.glow,p.rot],n*2);n++}
    this.mesh.geometry.instanceCount=n;this.P.needsUpdate=this.C.needsUpdate=this.G.needsUpdate=true}
  clear(){for(const p of this.a)p.life=0}
}
// boxes that fly: tracers and bits of aircraft
export class Bits{constructor(n,mat){this.m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,n);this.m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);this.m.frustumCulled=false;this.o=new T.Object3D;this.k=0}
  begin(){this.k=0}put(x,y,z,sx,sy,sz,c,look,r){if(this.k>=this.m.instanceMatrix.count)return;const o=this.o;o.position.set(x,y,z);o.scale.set(sx,sy,sz);if(look)o.lookAt(look);else o.rotation.set(...r);o.updateMatrix();this.m.setMatrixAt(this.k,o.matrix);this.m.instanceColor.setXYZ(this.k,...c);this.k++}
  end(){this.m.count=this.k;this.m.instanceMatrix.needsUpdate=this.m.instanceColor.needsUpdate=true}}
export const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;R.setPixelRatio(1);R.setSize(W,H,false);suit(R,W,H);
export const S=new T.Scene,C=new T.PerspectiveCamera(58,W/H,1,6500);S.fog=new T.Fog(0xffffff,500,2300);
export const amb=new T.HemisphereLight(0xffffff,0x445566,2.1),key=new T.DirectionalLight(0xffffff,2);S.add(amb,key,sky,ground,city,hills);
export {T};
