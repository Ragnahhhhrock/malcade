// Renders the Sticky Carpet room to JPEG. Run from the repo root: node design/render.mjs 1200x630 1920x1080
import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';
const ty={html:'text/html',js:'text/javascript',jpg:'image/jpeg',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{const p='.'+new URL(q.url,'http://x').pathname;try{const d=fs.readFileSync(p);r.setHeader('content-type',ty[p.split('.').pop()]||'');r.end(d)}catch{r.statusCode=404;r.end()}}).listen(8123);
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
fs.mkdirSync('design/out',{recursive:true});
for(const size of process.argv.slice(2)){const [w,h]=size.split('x').map(Number);const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log(e.message));await p.goto(`http://localhost:8123/design/room.html?m=carpet&w=${w}&h=${h}`);await p.waitForFunction(()=>document.title==='done',null,{timeout:60000});await p.screenshot({path:`design/out/${size}.jpg`,type:'jpeg',quality:86})}
await b.close();s.close();
