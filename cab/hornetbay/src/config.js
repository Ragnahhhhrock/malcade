// The name on the title screen, in two parts (white, then amber). Change it here only.
export const NAME=['HORNET BAY','ARCADE'];
export const W=1120,H=750; // the page the cabinet lays the game out on

export const SAVE='',TABLE=[['MAL',400000],['BAY',250000],['VFA',150000],['CVN',80000],['ACE',40000]]; // SAVE goes in front of what the browser remembers
export const JET={model:'fa18',tip:6.2},DECK={y:26.4,at:[0,0,-128]},PASS={x:-190,w:70,h:40}; // the ship you leave from and what you pass on the way out (drawn in gfx.js unless a model is named)
export const SAY={line:'Lock them. Launch. Steer clear.',tail:'BANDITS ON YOUR SIX',boss:'BEARS AHEAD',gate:'UNDER THE GATE',won:'THE BAY IS SAFE'};
export const FILES=['boom','gatling','whoosh','gear'];
