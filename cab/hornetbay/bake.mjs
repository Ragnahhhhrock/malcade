// Turns Hornet Bay's own aircraft (its js/models.js) into small vertex-coloured meshes for the arcade game.
// Usage: node cab/hornetbay/bake.mjs <hornet bay folder>. Only needed again if those aircraft change
import fs from 'fs';import path from 'path';import {build} from 'esbuild';
const dir=process.argv[2],here=new URL('.',import.meta.url).pathname,ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):k==='getImageData'||k==='createImageData'?(a,b,w=1,h=1)=>({data:new Uint8ClampedArray(w*h*4)}):t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>ctx,style:{}}),createElementNS:()=>({style:{}})};globalThis.window=globalThis;
await build({entryPoints:[path.join(dir,'js/models.js')],outfile:'/tmp/bake/models.mjs',bundle:true,format:'esm',external:['three'],logLevel:'error'});
fs.copyFileSync('/tmp/bake/models.mjs',here+'.models.tmp.mjs');
const M=await import('./.models.tmp.mjs'),T=await import('three');fs.unlinkSync(here+'.models.tmp.mjs');
const want={fa18:()=>M.buildFA18(),mig29:()=>M.buildMiG29(),su27:()=>M.buildSU27(),tu95:()=>M.buildTu95(),aim9:()=>M.missileMesh('aim9'),cruise:()=>M.buildCruiseMissile(),freighter:()=>M.buildFreighter()};
const out={};
for(const[n,f]of Object.entries(want)){let g=f();g=g.group||g.mesh||g;const u=g.userData||{};g.updateMatrixWorld(true);const pos=[],col=[],flames=[];
  g.traverse(o=>{if(!o.isMesh)return;const m=[].concat(o.material)[0];if(m.blending===T.AdditiveBlending||m.blending===2){const c=new T.Vector3().setFromMatrixPosition(o.matrixWorld);flames.push(c.toArray().map(v=>+v.toFixed(2)));return}for(let p=o;p;p=p.parent)if(!p.visible)return;
    // gear stays up: skip anything under a node the model calls its gear
    for(let p=o;p;p=p.parent)if(p===u.gear||p===u.hook||[].concat(u.gears||[]).includes(p))return;
    const G=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=G.attributes.position,c=m.map?new T.Color(0xb8c0c8):m.color||new T.Color(1,1,1),v=new T.Vector3,flip=o.matrixWorld.determinant()<0,s=c.clone().convertLinearToSRGB();
    for(let i=0;i<P.count;i+=3)for(const j of flip?[0,2,1]:[0,1,2]){v.fromBufferAttribute(P,i+j).applyMatrix4(o.matrixWorld);pos.push(-v.x,v.y,-v.z);col.push(s.r*255|0,s.g*255|0,s.b*255|0)}});
  let mx=0;for(const v of pos)mx=Math.max(mx,Math.abs(v));const q=new Int16Array(pos.map(v=>Math.round(v/mx*32767)));
  out[n]={s:+mx.toFixed(4),n:pos.length/3,p:Buffer.from(q.buffer).toString('base64'),c:Buffer.from(new Uint8Array(col)).toString('base64'),f:flames.filter(q=>q[2]<=Math.min(...flames.map(r=>r[2]))+.2).map(([x,y,z])=>[-x,y,Math.abs(z)])};
  console.log(n,'tris',pos.length/9,'size',mx.toFixed(1),'flames',JSON.stringify(out[n].f),Object.keys(u).join())}
fs.writeFileSync(here+'src/models.json',JSON.stringify(out));console.log(fs.statSync(here+'src/models.json').size)
