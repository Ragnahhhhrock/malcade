// Caption cards for the second cut: transparent PNGs, full frame
import fs from 'fs';import {createRequire} from 'module';const {chromium}=createRequire('/home/user/malcade/')('playwright-core');
const b64=f=>fs.readFileSync('/home/user/malcade/public/fonts/'+f).toString('base64');
export const CAPS={walk:'A 3D arcade you can walk around',wheel:'Grab the wheel',flip:'Work the flippers',draw:'Draw the shape',bend:'Take the bends',fly:'Take off',tabla:'Play the tabla',board:'Ride the board',pads:'Hit the pads',own:'Every game gets its own machine',end:null};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});fs.rmSync('caps',{recursive:true,force:true});fs.mkdirSync('caps');
for(const[fmt,w,h]of[['wide',1920,1080],['tall',1080,1920]]){const p=await b.newPage({viewport:{width:w,height:h}}),t=fmt==='tall';
 for(const[k,s]of Object.entries(CAPS)){const long=s&&s.length>20;await p.setContent(`<style>@font-face{font-family:R;src:url(data:font/woff2;base64,${b64('rubik-600.woff2')})}
 body{margin:0;width:${w}px;height:${h}px;background:transparent;color:#fff3e2;font:600 ${t?(long?96:116):(long?92:120)}px/1.08 R;position:relative;overflow:hidden;letter-spacing:-.01em}
 .c{position:absolute;left:70px;right:70px;${t?'top:1300px':'top:'+(long?860:836)+'px'};text-align:center;text-wrap:balance;text-shadow:0 4px 0 #ff2f86,0 6px 34px #07050c,0 0 60px #07050c,0 2px 10px #07050c}
 .e{position:absolute;left:0;right:0;top:${t?1290:800}px;text-align:center;text-shadow:0 4px 30px #07050c,0 0 60px #07050c,0 2px 8px #07050c}.u{color:#ffc46b;font-size:${t?84:104}px}.f{font-size:${t?54:52}px;margin-top:20px}</style>
 ${s?`<div class=c>${s}</div>`:`<div class=e><div class=u>malcade.malgordon.com</div><div class=f>Free to play in your browser</div></div>`}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:`caps/${fmt}-${k}.png`,omitBackground:true})}}
await b.close();
