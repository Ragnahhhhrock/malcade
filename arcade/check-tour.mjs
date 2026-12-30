// The views behind the home screen: is every flight clear of the machines, how far round each machine does its orbit go, and what do they look like?
// Usage: node arcade/check-tour.mjs [desk|phone] [port] [slug or flight number]...
import {chromium} from 'playwright-core';import {serve,route,launch} from './local.mjs';import {paths,FLIGHTS,ABOUT} from './tour.js';import {GAMES} from './games.js';
const [,,kind='desk',port='8300',...want]=process.argv,phone=kind==='phone',s=await serve(+port),b=await chromium.launch(launch),p=await b.newPage(phone?{viewport:{width:390,height:780},hasTouch:true,isMobile:true}:{viewport:{width:+process.env.W||1280,height:+process.env.H||720}});p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,300)));await route(p);
console.log('no words for',GAMES.filter(g=>!ABOUT[g.slug]).map(g=>g.slug).join()||'none');
await p.goto(`http://localhost:${port}/`+(process.env.HI?'':'?low'));await p.waitForFunction(()=>window.__t?.ready&&__t.tr.on,null,{timeout:60000});await p.evaluate(()=>{__t.tr.held=true});
for(const[i,[a]]of paths.entries()){const pts=a.getPoints(120).map(v=>[v.x,v.y,v.z]);const bad=await p.evaluate(q=>q.filter(([x,y,z])=>y<3.6&&!__t.free(x,z)).length,pts);console.log('flight',i,FLIGHTS[i].name,bad?'BLOCKED at '+bad+' of 121 points':'clear')}
console.log('orbits',(await p.evaluate(()=>__t.items.map(o=>{__t.tr.show(o);const k=__t.tr.shot.k;return o.slug+' '+Math.round(Math.min(1.9,k.a+k.b)*57.3)+'° at '+k.r.toFixed(1)}))).join(', '));
for(const w of want)for(const t of[1,7.5,14]){await p.evaluate(([w,t])=>{const T=__t.tr;isNaN(w)?T.show(__t.by[w]):T.fly(+w);T.seek(t)},[w,t]);await p.waitForTimeout(t===1?2600:700);await p.screenshot({path:`/tmp/malcade/t-${kind}-${w}-${t}.jpg`,type:'jpeg',quality:86,timeout:60000})}
await b.close();s.close();process.exit();
