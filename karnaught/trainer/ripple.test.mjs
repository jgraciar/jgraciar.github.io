import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,empty,addChip,addWire,boardRun,pinHole,boardCompile} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const value=r=>["QA","QB","QC","QD"].reduce((s,k,i)=>s+(r[k]<<i),0);
for(const suffix of [90,92,93]){
 const name="74LS"+suffix,u=models[name].units[0],mod={90:10,92:12,93:16}[suffix],seq=suffix===92?[0,1,2,4,5,6]:Array.from({length:mod/2},(_,i)=>i);
 let a={CKA:1,CKB:1,R01:1,R02:1,R91:0,R92:0},r=stepSequential(u,a);eq(value(r),0);a={...a,R01:0,R02:0};r=stepSequential(u,a,r);
 for(let i=1;i<=16;i++){r=stepSequential(u,{...a,CKA:0},r);eq(value(r),i%2);r=stepSequential(u,a,r)}
 for(let i=1;i<=2*seq.length;i++){r=stepSequential(u,{...a,CKB:0},r);eq(value(r),2*seq[i%seq.length]);r=stepSequential(u,a,r)}
 if(suffix===90){r=stepSequential(u,{...a,R91:1,R92:1,R01:1,R02:1},r);eq(value(r),9)}
 const b=demo("SEQ:"+name);eq(pinHole(b.chips[0],5),"L14.0");eq(pinHole(b.chips[0],10),"U14.4");eq(boardCompile(b).chips[0].pins.length,15);
 let state={},res;const tick=clk=>{res=boardRun(b,state,{clocks:{CLK1:clk}});state=res.outputs};
 const read=()=>Array.from({length:4},(_,j)=>res.leds["LED"+(j+1)]).reduce((s,v,j)=>s+(v<<j),0);
 tick(1);eq(read(),0);b.inputs.S1=b.inputs.S2=0;tick(1);
 for(let i=1;i<=mod*3;i++){tick(0);eq(read(),2*seq[Math.floor((i%mod)/2)]+(i%2));tick(1)}
 b.power=false;tick(0);eq(res.leds.LED1,"Z");
}
const u=models["74LS393"].units[0];let a={CLR:1,CLK:1},r=stepSequential(u,a);eq(value(r),0);a.CLR=0;r=stepSequential(u,a,r);
for(let i=1;i<=32;i++){r=stepSequential(u,{...a,CLK:0},r);eq(value(r),i%16);r=stepSequential(u,a,r)}
let b=addChip(empty(),"74LS393",10),p=i=>pinHole(b.chips[0],i);
const wire=(a,z)=>{b=addWire(b,a,z,"#1671b9")};
wire("VCC",p(14));wire("GND",p(7));wire("S1",p(2));wire("S1",p(12));wire("CLK1",p(1));wire(p(6),p(13));[3,4,5,6,11,10,9,8].forEach((pin,i)=>wire(p(pin),"LED"+(i+1)));
let prev={},res;const tick=clk=>{res=boardRun(b,prev,{clocks:{CLK1:clk}});prev=res.outputs};
b.inputs.S1=1;tick(1);b.inputs.S1=0;tick(1);
for(let i=1;i<=260;i++){tick(0);eq(Array.from({length:8},(_,j)=>res.leds["LED"+(j+1)]).reduce((s,v,j)=>s+(v<<j),0),i%256);tick(1)}
console.log("Contadores asíncronos: "+n+" comprobaciones.");
