import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun,empty,addChip,addWire,pinHole} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const vec=(v,k)=>Array.from({length:k},(_,i)=>(v>>i)&1);
const dec=models["74LS137"].units[0];
for(let old=0;old<8;old++)for(let addr=0;addr<8;addr++)for(const GL of [0,1])for(const G2 of [0,1])for(const G1 of [0,1]){
 const a={A:addr&1,B:(addr>>1)&1,C:addr>>2,"/GL":GL,"/G2":G2,G1};
 const r=stepSequential(dec,a,{powered:true,word:vec(old,3)});
 for(let i=0;i<8;i++)eq(r["/Y"+i],G1&&!G2&&i===(GL?old:addr)?0:1);
}
const l=models["74LS256"].units[0];
for(let word=0;word<256;word++)for(let addr=0;addr<4;addr++)for(const D1 of [0,1])for(const D2 of [0,1])for(const clr of [0,1])for(const g of [0,1]){
 const a={S0:addr&1,S1:addr>>1,D1,D2,"/CLR":clr,"/G":g},r=stepSequential(l,a,{powered:true,word:vec(word,8)});
 for(let i=0;i<8;i++)eq(r[(i<4?"1Q":"2Q")+(i%4)],!g&&i%4===addr?(i<4?D1:D2):clr?(word>>i)&1:0);
}
const read=r=>["QA","QB","QC","QD"].reduce((s,k,i)=>s+r[k]*2**i,0);
for(const name of ["74LS168","74LS169"]){
 const u=models[name].units[0],mod=u.mod;
 for(let word=0;word<mod;word++)for(const up of [0,1])for(const cep of [0,1])for(const cet of [0,1]){
  const a={CLK:0,UP:up,"/CEP":cep,"/CET":cet,"/LOAD":0,...Object.fromEntries([..."ABCD"].map((k,i)=>[k,(word>>i)&1]))};
  let r=stepSequential(u,a);eq(r.QA,"X");r=stepSequential(u,{...a,CLK:1},r);eq(read(r),word);eq(r["/TC"],!cet&&word===(up?mod-1:0)?0:1);
  a["/LOAD"]=1;r=stepSequential(u,a,r);eq(read(r),word);r=stepSequential(u,{...a,CLK:1},r);
  eq(read(r),cep||cet?word:(word+(up?1:mod-1))%mod);
  eq(r["/TC"],!cet&&read(r)===(up?mod-1:0)?0:1);
  eq(stepSequential(u,a,r,false).QA,"Z");
 }
 let b=addChip(addChip(empty(),name,5),name,20);
 const p=(i,n)=>pinHole(b.chips[i],n),wire=(a,z)=>{b=addWire(b,a,z,"#1671b9")};
 for(let i=0;i<2;i++){wire("VCC",p(i,16));wire("GND",p(i,8));wire("GND",p(i,7));wire("VCC",p(i,1));wire("S1",p(i,9));wire("CLK1",p(i,2));for(const j of [3,4,5,6])wire("GND",p(i,j));[14,13,12,11].forEach((j,k)=>wire(p(i,j),"LED"+(i*4+k+1)))}
 wire("GND",p(0,10));wire(p(0,15),p(1,10));
 let prev={},r;const tick=clk=>{r=boardRun(b,prev,{clocks:{CLK1:clk}});prev=r.outputs};const number=()=>Array.from({length:8},(_,i)=>r.leds["LED"+(i+1)]*2**(i%4)*(i<4?1:mod)).reduce((a,b)=>a+b,0);
 tick(0);tick(1);eq(number(),0);b.inputs.S1=1;tick(0);
 for(let i=1;i<=mod**2+3;i++){tick(1);eq(number(),i%(mod**2));tick(0)}
}
for(const name of ["74LS137","74LS256","74LS168","74LS169"])eq(boardRun(demo("SEQ:"+name)).pins[0].values.length,16);
console.log("Decodificador con memoria, latch doble y contadores síncronos: "+n+" comprobaciones.");
