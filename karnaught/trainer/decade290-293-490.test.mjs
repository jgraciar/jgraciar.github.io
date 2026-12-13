import assert from "node:assert/strict";
import {models,stepSequential,originalModels} from "./digital-engine.mjs";
import {demo,boardRun,empty,addChip,addWire,pinHole} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const read=r=>["QA","QB","QC","QD"].reduce((s,k,i)=>s+r[k]*2**i,0);
for(const [name,mod] of [["74LS290",10],["74LS293",16]]){
 const u=models[name].units[0];
 eq(u.in.CKA,10);eq(u.in.CKB,11);eq(u.in.R01,12);eq(u.in.R02,13);eq(u.out.QA,9);
 let a={CKA:1,CKB:1,R01:1,R02:1,...(mod===10?{R91:0,R92:0}:{})},r=stepSequential(u,a);
 eq(read(r),0);a.R01=0;a.R02=0;r=stepSequential(u,a,r);
 for(let i=1;i<=32;i++){r=stepSequential(u,{...a,CKA:0},r);eq(read(r),i%2);r=stepSequential(u,a,r)}
 for(let i=1;i<=32;i++){r=stepSequential(u,{...a,CKB:0},r);eq(read(r),2*(i%(mod/2)));r=stepSequential(u,a,r)}
 if(mod===10)eq(read(stepSequential(u,{...a,R91:1,R92:1},r)),9);
 // Puente QA–CKB; alimentación y reset usando patillaje DIP real.
 let b=addChip(empty(),name,10);const p=i=>pinHole(b.chips[0],i),wire=(a,z)=>{b=addWire(b,a,z,"#1671b9")};
 wire("VCC",p(14));wire("GND",p(7));wire("CLK1",p(10));wire(p(9),p(11));wire("S1",p(12));wire("S1",p(13));
 if(mod===10){wire("GND",p(1));wire("GND",p(3))}
 [9,5,4,8].forEach((pin,i)=>wire(p(pin),"LED"+(i+1)));
 let prev={},s;const tick=clk=>{s=boardRun(b,prev,{clocks:{CLK1:clk}});prev=s.outputs};
 const number=()=>[1,2,3,4].reduce((x,i)=>x+s.leds["LED"+i]*2**(i-1),0);
 b.inputs.S1=1;tick(1);eq(number(),0);b.inputs.S1=0;tick(1);
 for(let i=1;i<=3*mod+2;i++){tick(0);eq(number(),i%mod);tick(1)}
}
for(const u of models["74LS490"].units){
 let a={CLK:1,CLR:1,SET9:0},r=stepSequential(u,a);eq(read(r),0);a.CLR=0;r=stepSequential(u,a,r);
 for(let i=1;i<=35;i++){r=stepSequential(u,{...a,CLK:0},r);eq(read(r),i%10);r=stepSequential(u,a,r)}
 r=stepSequential(u,{...a,SET9:1},r);eq(read(r),9);eq(stepSequential(u,{...a,SET9:1,CLR:1},r).QA,"X");eq(stepSequential(u,a,r,false).QA,"Z");
}
let b=addChip(empty(),"74LS490",10);const p=i=>pinHole(b.chips[0],i),wire=(a,z)=>{b=addWire(b,a,z,"#1671b9")};
wire("VCC",p(16));wire("GND",p(8));wire("CLK1",p(1));wire(p(7),p(15));wire("S1",p(2));wire("S1",p(14));wire("GND",p(4));wire("GND",p(12));[3,5,6,7,13,11,10,9].forEach((pin,i)=>wire(p(pin),"LED"+(i+1)));
let prev={},r;const tick=clk=>{r=boardRun(b,prev,{clocks:{CLK1:clk}});prev=r.outputs};const number=()=>Array.from({length:8},(_,i)=>r.leds["LED"+(i+1)]*2**(i%4)*(i<4?1:10)).reduce((a,b)=>a+b,0);
b.inputs.S1=1;tick(1);eq(number(),0);b.inputs.S1=0;tick(1);
for(let i=1;i<=205;i++){tick(0);eq(number(),i%100);tick(1)}
for(const [id,name] of [[7290,"74LS290"],[7293,"74LS293"],[7490,"74LS490"]]){eq(originalModels[id],name);eq(boardRun(demo("SEQ:"+name)).pins[0].values.length,models[name].size)}
console.log("Contadores 290/293/490: "+n+" comprobaciones.");
