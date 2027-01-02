// One stage: its two deck tracks and what to play along to. To use other music, replace the two files and set bpm, and first (the seconds before the first beat).
// Each bar is [line, deck A, deck B], 16 steps to a bar. Line: L, C or R, where the crossfader goes (two letters change it half way).
// x is a tap, o--- is a scratch for as long as the dashes run. Leave the beat before a change of line empty: that is when the hand is on the fader (test/crossfader.test.js checks).
const _='................';
export const STAGE={name:'Festival',bpm:126,first:0,a:'files/deck-a.mp3',b:'files/deck-b.mp3',bars:[
['C',_,_],
['C','x...x...x...x...',_],
['C',_,'x...x...x...x...'],
['C','o-------........','........o---....'],
['L','x...x...x.x.x...',_],
['L','x...x...o---....',_],
['R',_,'x...x...x.x.x...'],
['R',_,'x..x..x.o---....'],
['C','x.......x.......','....x.......x...'],
['C','x...x.......x...','........x.x.....'],
['C','o-------........','........o-------'],
['C','x.x.x...........','......x.x.x.....'],
['L','x...x.x.x...x.x.',_],
['L','o---x.x.x.......',_],
['R',_,'x...x.x.x...x.x.'],
['R',_,'o---x.x.x.......'],
['C','x.......x.......','x.......x.......'],
['C','x...x...x.x.....','x...x...........'],
['L','x..x..x.x.......',_],
['R',_,'x..x..x.x.......'],
['LR','x.x.............','........x.x.....'],
['LR','x.x.............','........x.x.....'],
['C','o---------------',_],
['C',_,'o-------........'],
['L','x...x...x.x.....',_],
['R',_,'x...x...x.x.....'],
['C','x.x...x...x.....','....x...x...x...'],
['C','x.......x.x.....','....x.x.........'],
['L','x.x.x..x........',_],
['R',_,'x.x.x..x........'],
['C','o-------x...x...','o-------..x...x.'],
['C','x...x...x.......','..x...x.x.......'],
['C','x...............','x...............'],
]};
const POS={L:-1,C:0,R:1};
// Notes and line in seconds
export function chart(s=STAGE){const step=60/s.bpm/4,at=n=>s.first+n*step,notes=[],line=[];
  s.bars.forEach((b,i)=>{const h=16/b[0].length;[...b[0]].forEach((c,k)=>{const x=POS[c];if(!line.length||line.at(-1).x!==x)line.push({x,step:i*16+k*h,t:at(i*16+k*h)})})});
  for(const d of[0,1]){const all=s.bars.map(b=>b[d+1]).join('');for(let i=0;i<all.length;i++){if(all[i]==='x')notes.push({d,step:i,t:at(i),end:at(i),len:0});else if(all[i]==='o'){let n=1;while(all[i+n]==='-')n++;notes.push({d,step:i,t:at(i),end:at(i+n),len:n})}}}
  notes.sort((a,b)=>a.t-b.t);return{notes,line,beat:step*4,length:at(s.bars.length*16)}}
// Where the line is: it moves over in half a beat and arrives half a beat early, so the fader is home when the music changes
export function lineAt(c,t){let x=c.line[0].x;for(const l of c.line){const e=l.t-c.beat*.5,s=e-c.beat*.5;if(t>=e)x=l.x;else{if(t>s){const k=(t-s)/(e-s);x+=(l.x-x)*k*k*(3-2*k)}break}}return x}
