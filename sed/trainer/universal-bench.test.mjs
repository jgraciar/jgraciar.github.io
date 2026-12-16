import assert from "node:assert/strict";
import {models,gate} from "./digital-engine.mjs";
import {demo,boardCompile,boardRun} from "./board-model.mjs";
let checks=0,devices=0;
for(const [name,s] of Object.entries(models)){
 const kind=s.op==="SEQ"?"SEQ:":s.op==="MSI"?"MSI:":"GATE:";
 const b=demo(kind+name),c=boardCompile(b);assert.equal(c.chips.length,1);assert.equal(b.chips[0].name,name);
 assert.equal(c.unknown.length,0);assert.equal(boardRun(b).warnings.some(x=>x.includes("alimentación incorrecta")),false);
 devices++;
 if(kind!=="GATE:")continue;
 let offset=0;
 for(const [i,g] of s.pins.entries()){
  const n=g.length-1,keys=Array.from({length:n},(_,j)=>"S"+(offset+j+1));offset+=n;
  for(let k=0;k<2**n;k++){
   const a=keys.map((_,j)=>(k>>j)&1),inputs=Object.fromEntries(keys.map((v,j)=>[v,a[j]]));
   const r=boardRun({...b,inputs});assert.equal(r.leds["LED"+(i+1)],gate(s.op,a,s.groups?.[i]),name+" puerta "+(i+1)+" vector "+k);checks++;
  }
 }
}
assert.equal(devices,Object.keys(models).length);
console.log("Banco universal: "+devices+" integrados y "+checks+" combinaciones de puertas en protoboard.");
