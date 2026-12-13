import assert from "node:assert/strict";
import {models,stepSequential,originalModels} from "./digital-engine.mjs";
import {demo,boardRun,empty,addChip,addWire,pinHole} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const vec=(v,k)=>Array.from({length:k},(_,i)=>(v>>i)&1);
const inputs=w=>Object.fromEntries([..."ABCD"].map((k,i)=>[k,(w>>i)&1]));
const read=r=>["QA","QB","QC","QD"].reduce((s,k,i)=>s+r[k]*2**i,0);
for(const [name,mod] of [["74LS196",10],["74LS197",16]]){
 const u=models[name].units[0];
 for(let w=0;w<16;w++){
  let a={CKA:1,CKB:1,"/CLR":1,"/LOAD":0,...inputs(w)},r=stepSequential(u,a);eq(read(r),w);
  r=stepSequential(u,{...a,"/CLR":0},r);eq(read(r),0);
  r=stepSequential(u,{...a,CKA:0},r);eq(read(r),w);
  r=stepSequential(u,{...a,...inputs(w^15)},r);eq(read(r),w^15);
 }
 let b=addChip(empty(),name,10);const p=i=>pinHole(b.chips[0],i),wire=(a,z)=>{b=addWire(b,a,z,"#1671b9")};
 wire("VCC",p(14));wire("GND",p(7));wire("CLK1",p(8));wire(p(5),p(6));wire("S1",p(13));wire("S2",p(1));
 for(const pin of [4,10,3,11])wire("GND",p(pin));
 [5,9,2,12].forEach((pin,i)=>wire(p(pin),"LED"+(i+1)));
 let prev={},r;const tick=clk=>{r=boardRun(b,prev,{clocks:{CLK1:clk}});prev=r.outputs};const number=()=>[1,2,3,4].reduce((x,i)=>x+r.leds["LED"+i]*2**(i-1),0);
 b.inputs={S1:0,S2:1};tick(1);eq(number(),0);b.inputs.S1=1;tick(1);
 for(let i=1;i<=3*mod+2;i++){tick(0);eq(number(),i%mod);tick(1)}
}
const u=models["74LS669"].units[0];
for(let w=0;w<16;w++)for(const UP of [0,1])for(const P of [0,1])for(const T of [0,1]){
 let a={CLK:0,UP,"/CEP":P,"/CET":T,"/LOAD":0,...inputs(w)},r=stepSequential(u,a);eq(r.QA,"X");
 r=stepSequential(u,{...a,CLK:1},r);eq(read(r),w);eq(r["/TC"],!T&&w===(UP?15:0)?0:1);
 a["/LOAD"]=1;r=stepSequential(u,a,r);r=stepSequential(u,{...a,CLK:1},r);
 const expected=P||T?w:(w+(UP?1:15))%16;eq(read(r),expected);eq(r["/TC"],!T&&expected===(UP?15:0)?0:1);
}
const shift=models["74LS195"].units[0];
for(let w=0;w<16;w++)for(const J of [0,1])for(const K of [0,1]){
 let a={CLK:0,"/CLR":1,"/LOAD":0,J,"/K":K,...inputs(w)},r=stepSequential(shift,a);eq(r.QA,"X");
 r=stepSequential(shift,{...a,CLK:1},r);eq(read(r),w);eq(r["/QD"],1-((w>>3)&1));
 a["/LOAD"]=1;r=stepSequential(shift,a,r);r=stepSequential(shift,{...a,CLK:1},r);
 const q=w&1,next=J?(K?1:1-q):(K?q:0),expected=((w<<1)&15)|next;eq(read(r),expected);eq(r["/QD"],1-((expected>>3)&1));
 r=stepSequential(shift,{...a,"/CLR":0},r);eq(read(r),0);eq(r["/QD"],1);
}
for(const [id,name] of [[7196,"74LS196"],[7197,"74LS197"],[7669,"74LS669"],[7195,"74LS195"]]){
 eq(originalModels[id],name);eq(boardRun(demo("SEQ:"+name)).pins[0].values.length,models[name].size)
}
console.log("Contadores 196/197/669 y registro 195: "+n+" comprobaciones.");
