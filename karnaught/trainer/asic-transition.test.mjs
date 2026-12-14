import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {createScene,sceneInputs,sceneTick,trafficPermission} from "./scenario-model.mjs";
const u=models["74804"].units[0],init=()=>stepSequential(u,{CLK:0,SENSOR1:0,SENSOR2:0}),step=(r,waiting,occupied)=>{const a={SENSOR1:occupied,SENSOR2:waiting};return stepSequential(u,{...a,CLK:1},stepSequential(u,{...a,CLK:0},r))};
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const key=r=>[r.phase,r.ticks,+r.request].join(",");
const visited=new Map(),queue=[init()];visited.set(key(queue[0]),queue[0]);
for(let i=0;i<queue.length;i++){
 const r=queue[i];for(const waiting of [0,1])for(const occupied of [0,1]){
  const s=step(r,waiting,occupied);eq(s.GA&&s.GB,0);eq(s.RA+s.YA+s.GA,1);eq(s.RB+s.GB,1);eq(s.GB?s.RA:1,1);
  eq(s.phase===r.phase||s.phase===(r.phase+1)%5,true);
  eq([0,1,2,3].reduce((a,j)=>a+s["Q"+j]*2**j,0),s.ticks);
  if(r.phase===4&&occupied)eq(s.phase,4);
  if(!visited.has(key(s))){visited.set(key(s),s);queue.push(s)}
 }
}
let r=init();r=step(r,1,0);for(let i=0;i<20&&r.phase!==3;i++)r=step(r,0,0);
eq(r.phase,3);
for(let i=0;i<4;i++)r=step(r,0,i<2?1:0);
for(let i=0;i<20&&r.phase!==0;i++)r=step(r,0,0);
for(let i=0;i<30;i++){r=step(r,0,0);eq(r.phase,0)}
r=init();for(let i=0;i<30&&r.phase!==4;i++)r=step(r,1,1);
eq(r.phase,4);for(const v of [1,"X","Z",1,1,1]){r=step(r,0,v);eq(r.phase,4)}
r=step(r,0,0);eq(r.phase,0);
for(let mask=0;mask<32;mask++){
 const levels=Object.fromEntries(["EXP8","EXP9","EXP12","EXP13","EXP14"].map((k,i)=>[k,(mask>>i)&1]));
 const read=k=>levels[k]??"Z",expected=mask===6;
 eq(trafficPermission(read),expected);const s=sceneTick({...createScene("traffic"),queue:1},read);eq(s.crossing>0,expected);eq(s.queue,expected?0:1);
}
eq(models["74803"].provisional,true);eq(models["74804"].provisional,true);
console.log("ASIC provisional: "+visited.size+" estados alcanzables, "+n+" comprobaciones de transición y escenario.");
