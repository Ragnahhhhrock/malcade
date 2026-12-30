// The name on the title screen, in two parts (white, then amber). Change it here only.
export const NAME=['FLY KAI TAK','ARCADE'];
export const W=1120,H=750; // the page the cabinet lays the game out on
export const SAVE='kaitak-',TABLE=[['MAL',250000],['VHH',160000],['R13',100000],['747',60000],['IGS',30000]];
export const LINE='Through the rings, right at the checkerboard, down onto Runway 13.';
// the radio, from flykaitak.com's own recordings
export const RADIO={hello:'APP-18bca76cdde6.mp3',board:'TWR-836f06a9d353.mp3',land:'TWR-e626b8827a60.mp3',ok:'YOU-d74e2c82bdb7.mp3',low:'TWR-b71153dad873.mp3',high:'TWR-18bca76cdde6.mp3',off:'TWR-aa2ac30797c5.mp3',round:'TWR-d05fe5b2fe2e.mp3'};
export const FILES=Object.values(RADIO);
// ---- the flights. wind: how hard the gusts push. haze: how far you can see, in metres
export const FLIGHTS=[
  {name:'MORNING ARRIVAL',jet:'b744',type:'747-400',line:'Clear skies. Follow the rings.',wind:.15,rain:0,haze:5200,night:0,top:0x2f7fd0,low:0xcfe3ee,sun:0xfff2d0,sunAt:[.5,.55,.6],gA:0x1f6d84,gB:0x3a93a6},
  {name:'GOLDEN HOUR',jet:'a333',type:'A330',line:'The sun is low and the wind is up.',wind:.4,rain:0,haze:4400,night:.12,top:0x4a5aa8,low:0xf7b77e,sun:0xffa050,sunAt:[-.8,.16,.3],gA:0x35506e,gB:0xb47d62},
  {name:'NEON NIGHT',jet:'b772',type:'777',line:'Kowloon lights up. So does the runway.',wind:.5,rain:0,haze:4200,night:1,top:0x060a20,low:0x2a2348,sun:0x7f8fd0,sunAt:[.4,.5,-.6],gA:0x070d20,gB:0x1b2347},
  {name:'BLACK RAIN',jet:'a343',type:'A340',line:'Low cloud, wet runway. Brake early.',wind:.75,rain:.6,haze:2300,night:.35,top:0x4c5a68,low:0x8b98a3,sun:0x9aa6b0,sunAt:[.2,.9,.2],gA:0x3d5560,gB:0x5f7a84},
  {name:'SIGNAL NO. 8',jet:'b744',type:'747-400',line:'Typhoon. One last flight before they close.',wind:1.25,rain:1,haze:1900,night:.6,top:0x1f2a38,low:0x515e69,sun:0x7a8790,sunAt:[.2,.9,.2],gA:0x22343e,gB:0x465a64}];
