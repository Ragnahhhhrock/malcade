import {attacks} from '../../shooter/attacks.js';
// A fleet exercise: everything orange is the other side. How each stage looks, what flies in it, and where. Distances are metres flown.
// ground: 0 sea, 1 city, 2 farmland, 3 cloud. scene: what stands on it
export const STAGES=[
{name:'JERVIS BAY',line:'Target drones off the bow',len:19000,ground:0,scene:'sea',top:0x1c78cf,low:0xcfeaf0,sun:0xfff3cf,sunAt:[.5,.45,-1],gA:0x0b6a86,gB:0x36a7ad,night:0,pool:['head','cross','ship','swirl','tail','ship']},
{name:'THE SHOALHAVEN',line:'Low over the ranges to Nowra',len:21000,ground:2,scene:'hills',top:0x3585d2,low:0xe8e3cc,sun:0xfff0c4,sunAt:[-.55,.4,-1],gA:0x7f8f45,gB:0x4f7038,night:0,pool:['dive','head','cruise','cross','tail','swirl']},
{name:'TASMAN DUSK',line:'Orange Skyhawks in the sun',len:21000,ground:0,scene:'sea',top:0x3b3a86,low:0xff9c62,sun:0xffc063,sunAt:[-.1,.1,-1],gA:0x3a2f62,gB:0xb8635c,night:0,pool:['swirl','tail','ship','dive','cross','cruise']},
{name:'NIGHT WATCH',line:'Rockets on the radar',len:22000,ground:0,scene:'sea',top:0x050a1c,low:0x1b2a4c,sun:0xcdd8ff,sunAt:[.35,.34,-1],gA:0x07101f,gB:0x14304a,night:1,pool:['cruise','swirl','tail','ship','dive','head']},
{name:'MONSOON FRONT',line:'Stop the Orange Trackers',len:26000,ground:3,scene:'cloud',top:0x274f9e,low:0xd8dfe8,sun:0xffe9c8,sunAt:[.4,.2,-1],gA:0x8f9bb5,gB:0xf2f4f8,night:0,pool:['bear','swirl','tail','head','bear','dive'],end:'boss'}];
export const ATTACKS=attacks({a:'drone',b:'a4x',big:'s2x',low:'rocket',ships:['raft','sub']});
export const FOES={drone:{hp:3,score:1000,r:17,s:2.1},a4x:{hp:4,score:1500,r:18,s:2.1},s2x:{hp:16,score:6000,r:36,s:2.9},rocket:{trail:1,hp:2,score:800,r:12,s:4.2},raft:{hp:12,score:4000,r:34,s:1.1},sub:{hp:12,score:5000,r:30,s:2}};
