import assert from "node:assert/strict";
import {models,gate} from "./digital-engine.mjs";
import {demo,boardRun,boardCompile,empty,addChip,addWire,addResistor,pinHole,displayState,displayTerminal} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
for(const name of ["74LS47","74LS247"]){
 const s=models[name];eq(s.rbo,true);eq(s.labels[4],"/BI/RBO");
 for(let d=0;d<16;d++)for(const lt of [0,1])for(const rbi of [0,1]){
  const bits=Array.from({length:4},(_,j)=>(d>>j)&1);
  eq(gate("RBO",[...bits,lt,rbi]),d===0&&lt===1&&rbi===0?0:"Z");
  const b=demo("MSI:"+name);b.inputs=Object.fromEntries([...bits,lt,1,rbi].map((v,i)=>["S"+(i+1),v]));
  const r=boardRun(b);eq(r.pins[0].values[3],d===0&&lt===1&&rbi===0?0:1);eq(r.warnings.some(w=>w.includes("Conflicto")),false);
  b.inputs.S6=0;const q=boardRun(b);eq(q.pins[0].values[3],0);for(const pin of s.outputs)eq(q.pins[0].values[pin-1],"Z");
 }
}
const b=demo("BLANKDISPLAY"),c=boardCompile(b),glyph=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","cdefg","abc","abcdefg","abcfg"];
for(let value=0;value<1000;value++){
 b.inputs={};for(let d=0;d<3;d++){const v=Math.floor(value/10**d)%10;for(let j=0;j<4;j++)b.inputs["S"+(d*4+j+1)]=(v>>j)&1}
 const r=boardRun(b);eq(r.stable,true);
 for(let d=1;d<=3;d++){const read=k=>r.values[c.find(displayTerminal(d,k))]??"Z",v=Math.floor(value/10**(d-1))%10,lit=d>1&&value<10**(d-1)?"":glyph[v];eq(displayState(read("COM"),[..."abcdefg"].map(read)).join(""),[..."abcdefg"].map(k=>+lit.includes(k)).join(""))}
}
let short=addChip(empty(),"74LS47",5);const p=i=>pinHole(short.chips[0],i);for(const [a,z] of [["VCC",p(16)],["GND",p(8)],["VCC",p(3)],["VCC",p(4)],["GND",p(5)],...[7,1,2,6].map(k=>["GND",p(k)])])short=addWire(short,a,z,"#1671b9");
eq(boardRun(short).pins[0].values[3],"X");eq(boardRun(short).warnings.some(w=>w.includes("Conflicto")),true);
console.log("BI/RBO 47/247 y supresión de ceros: "+n+" comprobaciones.");
