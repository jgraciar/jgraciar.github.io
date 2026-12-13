import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun,empty,addChip,addWire,pinHole} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const u=models["74LS166"].units[0];
for(let word=0;word<256;word++){
 const a={CLK:0,INH:0,SER:0,"/LOAD":0,"/CLR":0,...Object.fromEntries([..."ABCDEFGH"].map((k,i)=>[k,(word>>i)&1]))};
 let r=stepSequential(u,a);eq(r.QH,0);
 a["/CLR"]=1;r=stepSequential(u,a,r);eq(r.QH,0);
 r=stepSequential(u,{...a,CLK:1},r);eq(r.QH,(word>>7)&1);
 a["/LOAD"]=1;r=stepSequential(u,a,r);
 for(let i=6;i>=-1;i--){r=stepSequential(u,{...a,CLK:1},r);eq(r.QH,i<0?0:(word>>i)&1);r=stepSequential(u,a,r)}
}
let a={CLK:0,INH:1,SER:1,"/CLR":0,"/LOAD":1},r=stepSequential(u,a);
a["/CLR"]=1;r=stepSequential(u,a,r);
for(let i=0;i<10;i++){r=stepSequential(u,{...a,CLK:1},r);eq(r.QH,0);r=stepSequential(u,a,r)}
eq(stepSequential(u,{...a,"/CLR":0},r).QH,0);eq(stepSequential(u,a,r,false).QH,"Z");
const value=r=>["QA","QB","QC","QD"].reduce((s,k,i)=>s+(r[k]<<i),0);
for(const u of models["74LS390"].units){
 const a={CKA:1,CKB:1,CLR:1};let r=stepSequential(u,a);eq(value(r),0);a.CLR=0;r=stepSequential(u,a,r);
 for(let i=1;i<=20;i++){r=stepSequential(u,{...a,CKA:0},r);eq(value(r),i%2);r=stepSequential(u,a,r)}
 for(let i=1;i<=25;i++){r=stepSequential(u,{...a,CKB:0},r);eq(value(r),2*(i%5));r=stepSequential(u,a,r)}
}
let board=addChip(empty(),"74LS390",10);const pin=p=>pinHole(board.chips[0],p),wire=(a,z)=>{board=addWire(board,a,z,"#1671b9")};
wire("VCC",pin(16));wire("GND",pin(8));wire("S1",pin(2));wire("S1",pin(14));wire("CLK1",pin(1));wire(pin(3),pin(4));wire(pin(7),pin(15));wire(pin(13),pin(12));[3,5,6,7,13,11,10,9].forEach((p,i)=>wire(pin(p),"LED"+(i+1)));
let prev={},result;const tick=clk=>{result=boardRun(board,prev,{clocks:{CLK1:clk}});prev=result.outputs};
const read=()=>Array.from({length:8},(_,i)=>result.leds["LED"+(i+1)]*(1<<(i%4))*(i<4?1:10)).reduce((a,b)=>a+b,0);
board.inputs.S1=1;tick(1);eq(read(),0);board.inputs.S1=0;tick(1);
for(let i=1;i<=205;i++){tick(0);eq(read(),i%100);tick(1)}
for(const name of ["74LS166","74LS390"])eq(boardRun(demo("SEQ:"+name)).pins[0].values.length,16);
console.log("74LS166 y 74LS390: "+n+" comprobaciones.");
