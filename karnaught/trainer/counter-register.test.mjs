import assert from "node:assert/strict";
import {models,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
import {appendSample,traceCSV} from "./analyzer-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const number=r=>["QA","QB","QC","QD"].reduce((v,k,i)=>v+(r[k]<<i),0);
for(const suffix of [160,161,162,163]){
 const u=models["74LS"+suffix].units[0],mod=suffix%2===0?10:16;
 let a={"/CLR":0,CLK:0,A:0,B:0,C:0,D:0,ENP:1,ENT:1,"/LOAD":1},r=stepSequential(u,a);
 if(suffix>=162){r=stepSequential(u,{...a,CLK:1},r)}eq(number(r),0);
 a={...a,"/CLR":1};r=stepSequential(u,a,r);
 for(let i=1;i<=2*mod;i++){r=stepSequential(u,{...a,CLK:1},r);eq(number(r),i%mod);eq(r.RCO,+(i%mod===mod-1));r=stepSequential(u,a,r)}
 a={...a,"/LOAD":0,A:1,B:1,C:0,D:0};r=stepSequential(u,{...a,CLK:1},r);eq(number(r),3);
 r=stepSequential(u,{...a,CLK:0},r);a={...a,"/LOAD":1,ENP:0};r=stepSequential(u,{...a,CLK:1},r);eq(number(r),3);
 r=stepSequential(u,{...a,CLK:0,"/CLR":0},r);eq(number(r),suffix<162?0:3);r=stepSequential(u,{...a,CLK:1,"/CLR":0},r);eq(number(r),0);
 const b=demo("SEQ:74LS"+suffix);eq(boardRun(b).pins[0].values.length,16);
}
const u=models["74LS164"].units[0];let a={A:0,B:1,CLK:0,"/CLR":0},r=stepSequential(u,a);eq(r.QH,0);a={...a,"/CLR":1};r=stepSequential(u,a,r);let expected=0;
for(const v of [1,0,1,1,0,1,0,1,1,0]){a.A=v;r=stepSequential(u,{...a,CLK:1},r);expected=((expected<<1)|v)&255;for(let i=0;i<8;i++)eq(r["Q"+"ABCDEFGH"[i]],(expected>>i)&1);r=stepSequential(u,{...a,CLK:0},r)}
r=stepSequential(u,{...a,B:0,CLK:1},r);eq(r.QA,0);r=stepSequential(u,a,r,false);eq(r.QA,"Z");
let samples=[];for(const v of [0,0,1,1,0])samples=appendSample(samples,{CLK1:v},2);eq(samples.length,2);eq(samples[0].step,1);eq(samples[1].values.CLK1,0);eq(traceCSV(samples,["CLK1"]),"Paso;CLK1\n1;1\n2;0");
console.log("Contadores, registros y analizador: "+n+" comprobaciones.");
