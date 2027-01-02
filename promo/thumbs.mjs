// Thumbnails from the stills t1 and t4 in shots.mjs: node thumbs.mjs [outdir]
import fs from 'fs';import {createRequire} from 'module';const {chromium}=createRequire('/home/user/malcade/')('playwright-core');
const out=process.argv[2]||'thumbs';fs.mkdirSync(out,{recursive:true});const F='/home/user/malcade/public/fonts/',b64=f=>fs.readFileSync(f).toString('base64');
const pac=fs.readdirSync(F).find(f=>/pacifico/i.test(f)),img=n=>`url(data:image/jpeg;base64,${b64(`/tmp/film/f/${n}/0003.jpg`)})`;
const css=`@font-face{font-family:R;src:url(data:font/woff2;base64,${b64(F+'rubik-600.woff2')})}@font-face{font-family:P;src:url(data:font/woff2;base64,${b64(F+pac)})}
*{margin:0;box-sizing:border-box}body{overflow:hidden;position:relative;color:#fff3e2;font-family:R;background-repeat:no-repeat}.a{position:absolute;inset:0}
.s{font:400 1em P;color:#fff0cf;text-shadow:0 0 .05em #ffc46b,0 0 .16em #ff9d2e,0 0 .4em #ff7a1a}.h{line-height:1;letter-spacing:-.02em;text-shadow:0 .05em 0 #ff2f86,0 .08em .35em #07050c,0 0 .5em #07050c}`;
const T={
 youtube:[1280,720,`background-image:${img('wide-t1')};background-size:1640px auto;background-position:-352px -120px`,
  `<div class=a style="background:linear-gradient(90deg,transparent 52%,#07050ca8 78%)"></div><div class=a style="left:760px;right:34px;top:110px;bottom:120px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center"><div class=s style="font-size:112px;line-height:1.35">Malcade</div><div class=h style="font-size:96px;white-space:nowrap;margin-top:14px">Walk-in<br>3D arcade</div></div>`],
 linkedin:[1920,1080,`background-image:${img('wide-t4')};background-size:cover`,
  `<div class=a style="background:linear-gradient(0deg,#07050cb0 0,#07050c60 26%,transparent 44%)"></div><div class="a h" style="top:auto;bottom:110px;text-align:center;font-size:118px">A 3D arcade you<br>can walk around</div>`],
 'youtube-shorts':[1080,1920,`background-image:${img('tall-t1')};background-size:cover`,
  `<div class=a style="background:linear-gradient(180deg,#07050cd0 12%,transparent 42%)"></div><div class=a style="top:230px;text-align:center"><div class=s style="font-size:150px;line-height:1.35">Malcade</div><div class=h style="font-size:142px;margin-top:10px">Walk-in<br>3D arcade</div></div>`]};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const[n,[w,h,bg,html]]of Object.entries(T)){const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent(`<style>${css}body{width:${w}px;height:${h}px;${bg}}</style>${html}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:`${out}/malcade-thumbnail-${n}.jpg`,type:'jpeg',quality:92})}
await b.close();
