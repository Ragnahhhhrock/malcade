import {attacks} from '../../shooter/attacks.js';
// The five stages: how each looks, what flies in it, and where. Distances are metres flown.
// ground: 0 sea, 1 city, 2 farmland, 3 cloud. scene: what stands on it
export const STAGES=[
{name:'OUTSIDE THE GATE',line:'Fighters over the shipping lane',len:19000,ground:0,scene:'sea',top:0x1f6fd0,low:0xbfe3f5,sun:0xfff1c8,sunAt:[-.5,.42,-1],gA:0x0f4f8c,gB:0x2b86bd,night:0,pool:['head','cross','swirl','tail','ship'],end:'bridge'},
{name:'DOWNTOWN',line:'Low through the towers',len:21000,ground:1,scene:'city',top:0x2e7fd6,low:0xd6e6ee,sun:0xfff4d6,sunAt:[.6,.5,-1],gA:0x8b8f98,gB:0xb7b2a6,night:0,pool:['head','dive','cross','tail','cruise','swirl']},
{name:'VALLEY SUNSET',line:'Flankers in the sun',len:21000,ground:2,scene:'hills',top:0x4a3a86,low:0xff9a5a,sun:0xffc063,sunAt:[.12,.1,-1],gA:0x7d6a34,gB:0x5f7a3a,night:0,pool:['swirl','tail','dive','head','cross','cruise']},
{name:'NIGHT SHIFT',line:'City lights, tracers and cruise missiles',len:22000,ground:1,scene:'city',top:0x060a1e,low:0x2b2350,sun:0xcdd8ff,sunAt:[-.35,.34,-1],gA:0x181a26,gB:0x262637,night:1,pool:['cruise','tail','swirl','dive','cross','head']},
{name:'BEAR HUNT',line:'Bring down the bomber stream',len:26000,ground:3,scene:'cloud',top:0x274f9e,low:0xffd9c0,sun:0xffe0b0,sunAt:[.4,.16,-1],gA:0xb98fa6,gB:0xfff1e6,night:0,pool:['bear','swirl','tail','head','bear','dive'],end:'boss'}];
export const ATTACKS=attacks({a:'mig29',b:'su27',big:'tu95',low:'cruise',ships:['freighter']});
export const FOES={mig29:{hp:3,score:1000,r:17,s:1.9},su27:{hp:4,score:1500,r:18,s:1.95},tu95:{hp:16,score:6000,r:38,s:2},cruise:{trail:1,hp:2,score:800,r:12,s:3},freighter:{hp:12,score:4000,r:34,s:.7}};
