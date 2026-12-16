import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun,pinHole} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const input=(word,size)=>Object.fromEntries(Array.from({length:size},(_,i)=>["D"+(i+1),(word>>i)&1]));
for(const name of ["74LS377","74LS378","74LS379"]){
 const s=models[name],u=s.units[0],size=Object.keys(u.out).filter(k=>!k.startsWith("/")).length;
 function check(r,word){for(let j=1;j<=size;j++){const v=(word>>(j-1))&1;eq(r["Q"+j],v);if("/Q"+j in u.out)eq(r["/Q"+j],1-v)}}
 let a={CLK:0,"/G":0,...input(0,size)},r=stepSequential(u,a);eq(r.Q1,"X");
 for(let word=0;word<2**size;word++){
  a={CLK:0,"/G":0,...input(word,size)};r=stepSequential(u,a,r);r=stepSequential(u,{...a,CLK:1},r);check(r,word);
  const changed={...a,...input(word^(2**size-1),size),CLK:1};r=stepSequential(u,changed,r);check(r,word);
  const disabled={...changed,"/G":1,CLK:0};r=stepSequential(u,disabled,r);r=stepSequential(u,{...disabled,CLK:1},r);check(r,word);
 }
 eq(stepSequential(u,a,r,false).Q1,"Z");eq(boardRun(demo("SEQ:"+name)).pins[0].values.length,s.size);
}
for(const name of ["74LS75","7477"]){
 const s=models[name],u=s.units[0];let r=stepSequential(u,{G12:0,G34:0,...input(0,4)});eq(r.Q1,"X");
 for(let first=0;first<16;first++)for(let second=0;second<16;second++)for(let g=0;g<4;g++){
  r=stepSequential(u,{G12:1,G34:1,...input(first,4)},r);
  r=stepSequential(u,{G12:g&1,G34:g>>1,...input(second,4)},r);
  for(let j=1;j<=4;j++){let v=((g&(j<=2?1:2)?second:first)>>(j-1))&1;eq(r["Q"+j],v);if("/Q"+j in u.out)eq(r["/Q"+j],1-v)}
 }
 const b=demo("SEQ:"+name);b.inputs={S1:1,S2:0,S3:1};let res=boardRun(b);eq(res.leds.LED1,1);eq(res.leds.LED3,"X");eq(res.pins[0].values.length,s.size);
}
console.log("Registros habilitados y latches: "+n+" comprobaciones.");
