import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parse} from "./parser.mjs";
import {fromOriginal,boardRun,boardCompile,displayState,displayTerminal} from "./board-model.mjs";
import {inspectOriginal} from "./compatibility.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const fixtures=[];
for(const cat of ["Multiplexores","Codificadores","Miscelaneos"]){const entries=JSON.parse(readFileSync(new URL("./examples/"+cat+".json",import.meta.url),"utf8"));fixtures.push(...entries.filter(e=>e.version==="0.9.7"))}
eq(fixtures.length,3);
for(const f of fixtures){
 const m=parse(f.text),b=fromOriginal(m,f.name),c=boardCompile(b);eq(inspectOriginal(m,f.name).status,"editable");eq(c.unknown.length,0);eq(b.chips.length,m.chips.length);
 if(f.name==="mux2a1ConNAND.txt")for(let i=0;i<8;i++){const S1=i&1,S2=(i>>1)&1,S8=i>>2;b.inputs={S1,S2,S8};eq(boardRun(b).leds.LED8,S2?S8:S1)}
 if(f.name==="Ejemplo_1-1-1.txt")for(let i=0;i<8;i++){const S2=i&1,S3=(i>>1)&1,S4=i>>2;b.inputs={S2,S3,S4};const r=boardRun(b);eq(r.leds.LED8,S2|S4);eq(r.leds.LED7,S3|S4)}
 if(f.name.includes("Codificador")){eq(c.used.has("DISPCOM"),true);eq(c.used.has("DISP2COM"),true);for(let i=0;i<2**c.inputs.length;i++){b.inputs=Object.fromEntries(c.inputs.map((k,j)=>[k,(i>>j)&1]));const r=boardRun(b);eq(r.stable,true);eq(r.warnings.some(w=>w.includes("Conflicto")),false)}}
 const bad=structuredClone(m);bad.wires[0].endpoints[1]=999;assert.throws(()=>fromOriginal(bad));n++;
}
console.log("Importación 0.9.7: "+n+" comprobaciones de los tres originales.");
