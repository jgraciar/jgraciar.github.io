import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun,pinHole} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const u=models["74LS165"].units[0];
for(let word=0;word<256;word++){
 const a={CLK:0,INH:0,SER:0,"/LOAD":0,...Object.fromEntries([..."ABCDEFGH"].map((k,i)=>[k,(word>>i)&1]))};
 let r=stepSequential(u,a);eq(r.QH,(word>>7)&1);eq(r["/QH"],1-r.QH);
 a["/LOAD"]=1;r=stepSequential(u,a,r);
 for(let i=6;i>=-1;i--){r=stepSequential(u,{...a,CLK:1},r);eq(r.QH,i<0?0:(word>>i)&1);eq(r["/QH"],1-r.QH);r=stepSequential(u,a,r)}
}
let a={CLK:1,INH:0,SER:1,"/LOAD":0,A:0,B:0,C:0,D:0,E:0,F:0,G:1,H:0},r=stepSequential(u,a);
a["/LOAD"]=1;r=stepSequential(u,a,r);r=stepSequential(u,{...a,INH:1},r);eq(r.QH,0);r=stepSequential(u,{...a,INH:1,CLK:0},r);eq(r.QH,0);r=stepSequential(u,{...a,INH:1,CLK:1},r);eq(r.QH,0);r=stepSequential(u,{...a,CLK:0},r);r=stepSequential(u,{...a,CLK:0,INH:1},r);eq(r.QH,1);eq(stepSequential(u,a,r,false).QH,"Z");
for(const name of ["74LS174","74LS273"]){
 const s=models[name],u=s.units[0],size=s.outputs.length;
 for(let word=0;word<2**size;word++){
  const a={CLK:0,"/CLR":0,...Object.fromEntries(Array.from({length:size},(_,i)=>["D"+(i+1),(word>>i)&1]))};
  let r=stepSequential(u,a);for(let i=0;i<size;i++)eq(r["Q"+(i+1)],0);
  a["/CLR"]=1;r=stepSequential(u,a,r);r=stepSequential(u,{...a,CLK:1},r);
  for(let i=0;i<size;i++)eq(r["Q"+(i+1)],(word>>i)&1);
  const inverse={...a,CLK:1,...Object.fromEntries(Array.from({length:size},(_,i)=>["D"+(i+1),1-((word>>i)&1)]))};
  r=stepSequential(u,inverse,r);for(let i=0;i<size;i++)eq(r["Q"+(i+1)],(word>>i)&1);
 }
 const b=demo("SEQ:"+name);eq(pinHole(b.chips[0],s.vcc),"U10.4");eq(boardRun(b).pins[0].values.length,s.vcc);
 b.inputs.S1=0;let r=boardRun(b);eq(r.leds.LED1,0);b.inputs.S1=1;b.inputs.S2=1;r=boardRun(b,r.outputs,{clocks:{CLK1:0}});r=boardRun(b,r.outputs,{clocks:{CLK1:1}});eq(r.leds.LED1,1);
}
console.log("Registros PISO y PIPO: "+n+" comprobaciones.");
