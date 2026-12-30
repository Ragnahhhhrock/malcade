// Transparent caption cards, one PNG per caption and format
import fs from 'fs';import {createRequire} from 'module';const {chromium}=createRequire('/home/user/malcade/')('playwright-core');
const b64=f=>fs.readFileSync('/home/user/malcade/public/fonts/'+f).toString('base64');
const CAPS={walk:'A 3D arcade you can walk around',own:'Every game gets its own machine',wheel:'Grab the wheel',flip:'Work the flippers',fly:'Take off',end:null};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});fs.mkdirSync('caps',{recursive:true});
for(const[fmt,w,h]of[['wide',1920,1080],['tall',1080,1920]]){const p=await b.newPage({viewport:{width:w,height:h}}),t=fmt==='tall';
 for(const[k,s]of Object.entries(CAPS)){await p.setContent(`<style>@font-face{font-family:P;src:url(data:font/woff2;base64,${b64('pacifico.woff2')})}@font-face{font-family:R;src:url(data:font/woff2;base64,${b64('rubik-600.woff2')})}
 body{margin:0;width:${w}px;height:${h}px;background:transparent;color:#fff3e2;font:600 ${t?76:68}px/1.18 R;position:relative;overflow:hidden}
 .c{position:absolute;left:${t?80:110}px;right:${t?80:110}px;${t?'bottom:390px;text-align:center':'bottom:84px;text-align:left'};text-wrap:balance;text-shadow:0 3px 22px #07050c,0 2px 5px #07050ccc}
 .s{position:absolute;left:0;right:0;bottom:0;height:${t?900:420}px;background:linear-gradient(#07050c00,#07050c${t?(s?'80 40%,#07050c80':'c0 40%,#07050cc8'):'c0'})}
 .e{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:${t?440:110}px;text-align:center}.u{color:#ffc46b;font-size:${t?74:84}px}.f{font-size:${t?50:48}px;margin-top:14px}</style>
 <div class=s></div>${s?`<div class=c>${s}</div>`:`<div class=e><div class=u>malcade.malgordon.com</div><div class=f>Free to play in your browser</div></div>`}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:`caps/${fmt}-${k}.png`,omitBackground:true})}}
await b.close();
