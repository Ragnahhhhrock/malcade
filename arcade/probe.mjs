import {chromium} from 'playwright-core';import {serve,route,launch,missing} from './local.mjs';
const [,,port,...gs]=process.argv,s=await serve(+port),b=await chromium.launch(launch);
await Promise.all(gs.map(async a=>{const[g,w,h,sel,wait]=a.split(',');const p=await b.newPage({viewport:{width:+w,height:+h}});const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,140)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|404|405/.test(m.text()))er.push('c '+m.text().slice(0,160))});await route(p);
 await p.goto(`http://localhost:${port}/g/${g}/`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(+(wait||5000));
 if(sel){for(const x of sel.split('>')){await p.click(x,{timeout:4000}).catch(e=>er.push('click '+x));await p.waitForTimeout(3000)}}
 const v=await p.evaluate(()=>[...document.querySelectorAll('button,[role=button],a.btn,input[type=submit]')].filter(e=>e.getClientRects().length&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})).map(e=>`${e.id?'#'+e.id:'.'+e.className}|${(e.textContent||'').trim().slice(0,18)}`).slice(0,18)).catch(e=>e.message);
 await p.screenshot({path:`/tmp/malcade/p-${g}${sel?'-2':''}.jpg`,type:'jpeg',quality:80,timeout:30000}).catch(()=>er.push('noshot'));console.log(g,JSON.stringify(v),'ERR',[...new Set(er)].slice(0,4).join(' // '))}));
console.log('missing',[...missing].join(' ').slice(0,900));await b.close();s.close();
