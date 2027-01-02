// What counts as a hit, the score and the crowd. No picture or sound in here, so it can be tested.
import {chart,lineAt} from './stage.js';
export const PERFECT=.06,GOOD=.135,STRAY=.3;
export function game(c=chart()){
  const notes=c.notes.map(n=>({...n,got:0})),G={c,notes,score:0,streak:0,best:0,crowd:.5,live:[true,true],held:[false,false],moving:[0,0],off:0,hits:0,perfect:0,over:null,ev:[],t:-9};
  const easy=t=>t<c.beat*32?.25:1,cheer=n=>{G.crowd=Math.min(1,G.crowd+n)},boo=n=>{G.crowd=Math.max(0,G.crowd-n*easy(G.t))};
  G.mult=()=>1+Math.min(3,Math.floor(G.streak/10));const worth=()=>G.off>.25?1:G.mult();
  const hit=(n,good)=>{n.done=good?'perfect':'good';G.hits++;if(good)G.perfect++;G.streak++;G.best=Math.max(G.best,G.streak);G.live[n.d]=true;G.score+=(good?100:50)*worth();cheer(good?.016:.012);G.ev.push({k:'hit',d:n.d,good,n,up:G.streak%10===0&&G.streak<=30})};
  const miss=n=>{n.done='miss';G.streak=0;G.live[n.d]=false;boo(.04);G.ev.push({k:'miss',d:n.d,n})};
  G.down=(d,t)=>{G.held[d]=true;G.moving[d]=.3;let b=null;for(const n of notes)if(n.d===d&&!n.done&&!n.grab){const e=n.len?(t>n.t?0:n.t-t):Math.abs(n.t-t);if(e<=GOOD&&t<n.end+GOOD&&(!b||n.t<b.t))b=n}
    if(!b){if(!notes.some(n=>n.d===d&&(n.grab&&!n.done||Math.abs(n.t-t)<STRAY))){if(G.streak)G.ev.push({k:'stray',d});G.streak=0;boo(.012)}return}
    if(b.len){b.grab=true;b.good=Math.abs(b.t-t)<PERFECT;G.live[d]=true;G.ev.push({k:'grab',d,n:b})}else hit(b,Math.abs(b.t-t)<PERFECT)};
  G.up=d=>{G.held[d]=false};
  // vel: how fast the hand turns the record. A scratch only scores while it moves
  G.turn=(d,vel)=>{if(Math.abs(vel)>1.2)G.moving[d]=.3};
  G.busy=d=>notes.find(n=>n.d===d&&n.len&&n.grab&&!n.done&&G.held[d]&&G.t>=n.t-GOOD);
  G.step=(t,fader)=>{const dt=Math.max(0,Math.min(.1,t-G.t));G.t=t;if(G.over)return;
    for(const d of[0,1])G.moving[d]-=dt;
    for(const n of notes){if(n.done)continue;if(n.t>t+1)break;if(!n.len){if(t>n.t+GOOD)miss(n);continue}
      if(n.grab&&G.held[n.d]&&t>=n.t&&t<=n.end&&G.moving[n.d]>0){n.got+=dt;G.score+=dt*260*worth();cheer(dt*.015)}
      if(t>n.end)n.got/(n.end-n.t)>.45?hit(n,n.got/(n.end-n.t)>.8):miss(n)}
    G.score=Math.max(0,G.score);const want=lineAt(c,t),near=Math.abs(fader-want)<.55;G.want=want;G.off=near||t<0?0:G.off+dt;if(G.off>.4)boo(dt*.13);
    if(G.crowd<=0){G.over='lost';G.ev.push({k:'lost'})}else if(t>c.length+.6){G.over='won';G.ev.push({k:'won'})}};
  G.stars=()=>{const k=(G.hits+G.perfect)/2/notes.length;return k>.92?5:k>.8?4:k>.62?3:k>.42?2:1};
  return G}
// Plays by itself: for the title screen and the demo loop
export function robot(G,t){for(const d of[0,1]){const n=G.notes.find(n=>n.d===d&&!n.done);if(!n)continue;if(t>=n.t-.01&&!G.held[d])G.down(d,t);if(G.held[d])G.turn(d,9);if(G.held[d]&&!G.notes.some(n=>n.d===d&&n.grab&&!n.done))G.up(d)}return lineAt(G.c,t)}
