import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun,boardCompile} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
for(const name of ["74LS109","74LS113","74LS114"]){
 const s=models[name];
 for(const u of s.units)for(const q of [0,1])for(const j of [0,1])for(const k of [0,1]){
  const a={CLK:1-u.edge,J:j,...("/K" in u.in?{"/K":1-k}:{K:k}),"/PRE":1,"/CLR":1};
  let r=stepSequential(u,a,{powered:true,q,clk:1-u.edge});eq(r.Q,q);
  r=stepSequential(u,{...a,CLK:u.edge},r);eq(r.Q,j?(k?1-q:1):(k?0:q));eq(r["/Q"],1-r.Q);
  eq(stepSequential(u,{...a,"/PRE":0},r).Q,1);
  if("/CLR" in u.in){eq(stepSequential(u,{...a,"/CLR":0},r).Q,0);eq(stepSequential(u,{...a,"/PRE":0,"/CLR":0},r).invalid,true)}
  eq(stepSequential(u,a,r,false).Q,"Z");
 }
 const b=demo("SEQ:"+name);eq(boardRun(b).pins[0].values.length,s.size);
}
const b=demo("SEQ:74LS114"),c=boardCompile(b);eq(c.sequential[0].inputs.CLK,c.sequential[1].inputs.CLK);eq(c.sequential[0].inputs["/CLR"],c.sequential[1].inputs["/CLR"]);
eq(c.clocks.length,1);eq(c.inputs.length,7);
// S1 CLR, S2 K1, S3 J1, S4 PRE1, S5 K2, S6 J2, S7 PRE2.
b.inputs={S1:0,S2:1,S3:1,S4:1,S5:1,S6:1,S7:1};
let prev={},r;const tick=clk=>{r=boardRun(b,prev,{clocks:{CLK1:clk}});prev=r.outputs};
tick(1);eq(r.leds.LED1,0);eq(r.leds.LED3,0);b.inputs.S1=1;tick(1);
for(let i=1;i<=16;i++){tick(0);eq(r.leds.LED1,i%2);eq(r.leds.LED3,i%2);tick(1)}
console.log("JK 109/113/114: "+n+" comprobaciones.");
