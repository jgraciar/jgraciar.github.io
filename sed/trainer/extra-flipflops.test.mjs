import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
for(const u of models["74LS107"].units)for(let q=0;q<2;q++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){
 const a={"/CLR":1,J:j,K:k,CLK:1};let r=stepSequential(u,a,{powered:true,q,clk:0});eq(r.Q,q);r=stepSequential(u,{...a,CLK:0},r);eq(r.Q,j?(k?1-q:1):(k?0:q));eq(r["/Q"],1-r.Q);eq(stepSequential(u,{...a,"/CLR":0},r).Q,0);
}
const u=models["74LS175"].units[0];for(let word=0;word<16;word++){
 const a={"/CLR":0,CLK:0,...Object.fromEntries(Array.from({length:4},(_,i)=>["D"+(i+1),(word>>i)&1]))};let r=stepSequential(u,a);for(let i=1;i<=4;i++){eq(r["Q"+i],0);eq(r["/Q"+i],1)}a["/CLR"]=1;r=stepSequential(u,a,r);r=stepSequential(u,{...a,CLK:1},r);for(let i=1;i<=4;i++){eq(r["Q"+i],(word>>(i-1))&1);eq(r["/Q"+i],1-r["Q"+i])}
}
for(const name of ["74LS107","74LS175"]){const b=demo("SEQ:"+name);eq(boardRun(b).pins[0].values.length,models[name].vcc)}
console.log("Biestables adicionales: "+n+" comprobaciones.");
