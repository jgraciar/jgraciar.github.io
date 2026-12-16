import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun,pinHole,empty,addChip,addWire} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
for(const name of ["74LS73","74LS76"]){const s=models[name];for(const u of s.units)for(let q=0;q<2;q++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){
 const a={"/PRE":1,"/CLR":1,J:j,K:k,CLK:1};let r=stepSequential(u,a,{powered:true,q,clk:0});eq(r.Q,q);
 r=stepSequential(u,{...a,CLK:0},r);eq(r.Q,j?(k?1-q:1):(k?0:q));eq(r["/Q"],1-r.Q);eq(stepSequential(u,{...a,"/CLR":0},r).Q,0);
 if("/PRE" in u.in){eq(stepSequential(u,{...a,"/PRE":0},r).Q,1);eq(stepSequential(u,{...a,"/PRE":0,"/CLR":0},r).invalid,true)}
}
const b=demo("SEQ:"+name);eq(boardRun(b).pins[0].values.length,s.size);eq(s.vcc,name==="74LS73"?4:5);eq(s.gnd,name==="74LS73"?11:13)}
const val=r=>["QA","QB","QC","QD"].reduce((s,k,i)=>s+(r[k]<<i),0);
for(const name of ["74LS190","74LS191"]){const u=models[name].units[0],mod=u.mod;
 for(const down of [0,1])for(let word=0;word<mod;word++){
 const a={CLK:0,DOWN:down,"/CE":0,"/LOAD":0,...Object.fromEntries([..."ABCD"].map((k,i)=>[k,(word>>i)&1]))};
 let r=stepSequential(u,a);eq(val(r),word);eq(r.MAXMIN,+(word===(down?0:mod-1)));eq(r["/RCO"],1-r.MAXMIN);
 a["/LOAD"]=1;r=stepSequential(u,a,r);r=stepSequential(u,{...a,CLK:1},r);eq(val(r),(word+(down?mod-1:1))%mod);eq(r["/RCO"],1);
 r=stepSequential(u,{...a,"/CE":1,CLK:0},r);eq(r["/RCO"],1);const before=val(r);r=stepSequential(u,{...a,"/CE":1,CLK:1},r);eq(val(r),before);
 eq(stepSequential(u,a,r,false).QA,"Z")
 }
 const b=demo("SEQ:"+name);eq(boardRun(b).pins[0].values.length,16);
}
// Two counters in series using /RCO as the next clock, enable held low.
for(const mod of [10,16]){
 let b=addChip(addChip(empty(),mod===10?"74LS190":"74LS191",5),mod===10?"74LS190":"74LS191",20);
 const p=(i,n)=>pinHole(b.chips[i],n),wire=(a,z)=>{b=addWire(b,a,z,"#1671b9")};
 for(let i=0;i<2;i++){wire("VCC",p(i,16));wire("GND",p(i,8));wire("GND",p(i,4));wire("S1",p(i,11));wire("S2",p(i,5));for(const j of [15,1,10,9])wire("GND",p(i,j));[3,2,6,7].forEach((j,k)=>wire(p(i,j),"LED"+(i*4+k+1)))}
 wire("CLK1",p(0,14));wire(p(0,13),p(1,14));
 let prev={},r;const tick=clk=>{r=boardRun(b,prev,{clocks:{CLK1:clk}});prev=r.outputs};const read=()=>{let x=0;for(let i=0;i<2;i++)for(let j=0;j<4;j++)x+=r.leds["LED"+(4*i+j+1)]*(1<<j)*mod**i;return x};
 tick(0);eq(read(),0);b.inputs.S1=1;tick(0);
 for(let i=1;i<=mod**2+3;i++){tick(1);eq(read(),i%(mod**2));tick(0)}
}
console.log("JK y contadores de dirección: "+n+" comprobaciones.");
