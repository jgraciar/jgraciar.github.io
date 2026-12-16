import assert from "node:assert/strict";
import {models,gate,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const vec=(v,k)=>Array.from({length:k},(_,i)=>(v>>i)&1);
const mux=models["74LS352"];
for(let k=0;k<4096;k++){const a=vec(k,12),i=(k>>8)&3;eq(gate("MSI",a,mux.groups[0]),(k&1024)?1:1-((k>>i)&1));eq(gate("MSI",a,mux.groups[1]),(k&2048)?1:1-((k>>(i+4))&1))}
const dec=models["74LS247"],glyphs=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg","deg","cdg","bfg","adfg","defg",""];
for(let n=0;n<16;n++)for(const lt of [0,1])for(const bi of [0,1])for(const rbi of [0,1]){
 const a=[...vec(n,4),lt,bi,rbi];
 for(let i=0;i<7;i++){const lit=bi&&(lt?(n!==0||rbi)&&glyphs[n].includes("abcdefg"[i]):true);eq(gate("MSI",a,dec.groups[i]),lit?0:"Z")}
}
const u=models["74LS298"].units[0];
for(let w1=0;w1<16;w1++)for(let w2=0;w2<16;w2++)for(const WS of [0,1]){
 const a={CLK:1,WS,...Object.fromEntries([..."ABCD"].flatMap((k,i)=>[[k+"1",(w1>>i)&1],[k+"2",(w2>>i)&1]]))};
 let r=stepSequential(u,a);eq(r.QA,"X");r=stepSequential(u,{...a,CLK:0},r);
 const word=WS?w2:w1;for(let i=0;i<4;i++)eq(r["Q"+"ABCD"[i]],(word>>i)&1);
 r=stepSequential(u,{...a,CLK:0,WS:1-WS},r);for(let i=0;i<4;i++)eq(r["Q"+"ABCD"[i]],(word>>i)&1);
 r=stepSequential(u,{...a,CLK:1,WS:1-WS},r);for(let i=0;i<4;i++)eq(r["Q"+"ABCD"[i]],(word>>i)&1);
}
const l=models["74LS259"].units[0];
for(let word=0;word<256;word++)for(let addr=0;addr<8;addr++)for(const D of [0,1])for(const clr of [0,1])for(const g of [0,1]){
 const a={S0:addr&1,S1:(addr>>1)&1,S2:addr>>2,D,"/CLR":clr,"/G":g};
 const r=stepSequential(l,a,{powered:true,word:vec(word,8)});
 for(let j=0;j<8;j++){const v=j===addr&&!g?D:clr?(word>>j)&1:0;eq(r["Q"+j],v)}
}
for(const name of ["74LS298","74LS259"]){const b=demo("SEQ:"+name);eq(boardRun(b).pins[0].values.length,16)}
for(const name of ["74LS352","74LS247"]){const b=demo("MSI:"+name);eq(boardRun(b).pins[0].values.length,16)}
console.log("Multiplexores, latch direccionable y 247: "+n+" comprobaciones.");
