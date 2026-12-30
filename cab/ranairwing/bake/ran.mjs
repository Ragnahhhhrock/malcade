import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';
const dir='/home/user/ragnahhhhrock/ranairwing',s=http.createServer((q,r)=>{const f=dir+decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});r.end(f.endsWith('index.html')?fs.readFileSync(f,'utf8').replace('window.__sim={','window.__x=c=>eval(c);window.__sim={'):fs.readFileSync(f))}).listen(8301);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:320,height:240}});
p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
await p.route(u=>u.hostname!=='localhost',r=>/three.js\/r128/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:fs.readFileSync('/tmp/t128/package/build/three.min.js')}):r.abort());
await p.goto('http://localhost:8301/');await p.waitForFunction(()=>window.__sim,null,{timeout:40000});
const out=await p.evaluate(f=>window.__x('('+f+')()'),String(()=>{const res={};
 const bake=(g,skip=()=>false,cut=0)=>{g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),pos=[],col=[],tex=new Map;
  const sample=m=>{if(tex.has(m))return tex.get(m);let r=null;try{const i=m.image,c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data;r=(u,v)=>{u=((u%1)+1)%1;v=((v%1)+1)%1;if(m.flipY)v=1-v;const k=((Math.min(c.height-1,v*c.height|0))*c.width+Math.min(c.width-1,u*c.width|0))*4;return[d[k]/255,d[k+1]/255,d[k+2]/255,d[k+3]/255]}}catch(e){}tex.set(m,r);return r};
  const walk=o=>{if(!o.visible||skip(o))return;if(o.isMesh){const ms=[].concat(o.material),m=ms[0];if(!(m.transparent&&m.opacity<.4)&&m.blending!==THREE.AdditiveBlending){const G=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=G.attributes.position,UV=G.attributes.uv,VC=m.vertexColors&&G.attributes.color,S=m.map&&UV?sample(m.map):null,M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),flip=M.determinant()<0,v=new THREE.Vector3;
    if(cut&&S){const A=[0,1,2].map(()=>new THREE.Vector3);const tri=(a,b,c,ua,ub,uc,d)=>{const l=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));if(l>cut&&d<9){const mab=a.clone().lerp(b,.5),mbc=b.clone().lerp(c,.5),mca=c.clone().lerp(a,.5),h=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],uab=h(ua,ub),ubc=h(ub,uc),uca=h(uc,ua);tri(a,mab,mca,ua,uab,uca,d+1);tri(mab,b,mbc,uab,ub,ubc,d+1);tri(mca,mbc,c,uca,ubc,uc,d+1);tri(mab,mbc,mca,uab,ubc,uca,d+1);return}
      const q=S((ua[0]+ub[0]+uc[0])/3,(ua[1]+ub[1]+uc[1])/3);if(q[3]<.4)return;const e=[m.color.r*q[0],m.color.g*q[1],m.color.b*q[2]].map(x=>Math.min(255,x*255|0));for(const w of flip?[a,c,b]:[a,b,c]){pos.push(w.x,w.y,w.z);col.push(...e)}};
      for(let i=0;i+2<P.count;i+=3){const p=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(P,i+j).applyMatrix4(M)),t=[0,1,2].map(j=>[UV.getX(i+j),UV.getY(i+j)]);tri(...p,...t,0)}return void [].concat(o.children).forEach(walk)}
    for(let i=0;i+2<P.count;i+=3){let c=[m.color.r,m.color.g,m.color.b];if(S){const q=S((UV.getX(i)+UV.getX(i+1)+UV.getX(i+2))/3,(UV.getY(i)+UV.getY(i+1)+UV.getY(i+2))/3);if(q[3]<.4)continue;c=c.map((x,k)=>x*q[k])}
      for(const j of flip?[0,2,1]:[0,1,2]){let d=c;if(VC)d=[c[0]*VC.getX(i+j),c[1]*VC.getY(i+j),c[2]*VC.getZ(i+j)];v.fromBufferAttribute(P,i+j).applyMatrix4(M);pos.push(v.x,v.y,v.z);col.push(...d.map(x=>Math.min(255,x*255|0)))}}}}
   for(const c of o.children)walk(c)};walk(g);return{pos,col}};
 const top=g=>g;
 setType('a4');loadStores(PRESETS.clean.s);const gs=new Set([gearG,hookG]);if(partsA4.legs)partsA4.legs.forEach(l=>gs.add(l.g||l));a4G.visible=true;
 res.a4=bake(a4G,o=>gs.has(o)||o===partsA4.gearG||o===partsA4.hookG,.09);
 res.drone=bake(droneMesh());res.sleeve=bake(sleeveMesh());res.sub=bake(subMesh());res.raft=bake(raftMesh(true));res.aim9=bake(storeMesh('aim9'));
 {const s=life.makeS2(true);const P=s.userData.P||{};res.s2=bake(s,o=>o===P.gearG||o===P.hookG)}
 res.info={escKeys:Object.keys(escorts[0]),s2:Object.keys(s2F.userData.P),shipKids:ship.children.length};
 for(const e of escorts)res['e_'+(e.name||'x').replace(/\W/g,'')]=bake(e.g);
 life.guard.visible=true;res.seaking=bake(life.guard);res.ship=bake(ship,o=>o.userData&&o.userData.mode,2.2);res.deck=DECK_Y;
 return res}));
const {info,...M}=out;console.log(JSON.stringify(info));fs.writeFileSync('ran.json',JSON.stringify(M));for(const[n,m]of Object.entries(M)){if(!m.pos)continue;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<m.pos.length;i+=3)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],m.pos[i+k]);hi[k]=Math.max(hi[k],m.pos[i+k])}console.log(n,m.pos.length/9,'tris',lo.map(v=>v.toFixed(1)).join(),hi.map(v=>v.toFixed(1)).join())}
await b.close();s.close();process.exit()
