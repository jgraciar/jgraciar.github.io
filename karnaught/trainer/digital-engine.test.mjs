import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {compile,simulate,gate,resolve,models,originalModels} from "./digital-engine.mjs";
const entries=JSON.parse(readFileSync(new URL("./examples/PuertasBasicas.json",import.meta.url),"utf8"));
let count=0,checks=0;
function get(e){const b=Buffer.from(e.data,"base64");return parse((e.method===8?inflateRawSync(b):b).toString("latin1"))}
for(const e of entries){const m=get(e);if(!m.chips.every(c=>originalModels[c.id]))continue;const c=compile(m);const r=simulate(c);assert.equal(r.pins.length,m.chips.length);count++}
assert.equal(count,24);
const direct={"Test7408_Directo.txt":"AND","Test7432_Directo.txt":"OR","Test7486_Directo.txt":"XOR"};
for(const [name,op] of Object.entries(direct)){const c=compile(get(entries.find(e=>e.name===name)));assert.deepEqual(c.inputs,["S5","S6","S7","S8","S9","S10","S11","S12"]);for(let i=0;i<256;i++){const inputs=Object.fromEntries(c.inputs.map((k,j)=>[k,(i>>j)&1]));const r=simulate(c,{inputs});for(let j=0;j<4;j++){assert.equal(r.leds["LED"+(9+j)],gate(op,[(i>>(2*j))&1,(i>>(2*j+1))&1]));checks++}}}
const majority=compile(get(entries.find(e=>e.name==="Test7408_7432_Mayoria3bits.txt")));for(let i=0;i<8;i++){const inputs=Object.fromEntries(majority.inputs.map((k,j)=>[k,(i>>j)&1]));assert.equal(simulate(majority,{inputs}).leds.LED18,i.toString(2).replace(/0/g,"").length>=2?1:0);checks++}
const noPower=compile(get(entries.find(e=>e.name==="Test7408_And_de4entradas.txt")));assert(simulate(noPower).warnings.some(x=>x.includes("alimentación")));
assert.equal(resolve([0,1]),"X");assert.equal(resolve(["Z"]),"Z");assert.equal(gate("AND",[0,"X"]),0);assert.equal(gate("OR",[1,"Z"]),1);
assert.equal(Object.keys(models).length,109);
console.log("Motor digital: "+count+" montajes interpretados; "+checks+" comprobaciones sobre LED de circuitos originales.");

const newDirect={
 "Test7410_Directo.txt":[[10,["S4","S5","S6"],"NAND"],[11,["S7","S8","S9"],"NAND"],[12,["S10","S11","S12"],"NAND"]],
 "Test7411_Directo.txt":[[10,["S4","S5","S6"],"AND"],[11,["S7","S8","S9"],"AND"],[12,["S10","S11","S12"],"AND"]],
 "Test7420_Directo.txt":[[9,["S1","S2","S3","S4"],"NAND"],[12,["S5","S6","S7","S8"],"NAND"]],
 "Test7421_Directo.txt":[[9,["S1","S2","S3","S4"],"AND"],[10,["S5","S6","S7","S8"],"AND"]],
 "Test7430_Directo.txt":[[12,["S5","S6","S7","S8","S9","S10","S11","S12"],"NAND"]],
 "Test74133_Directo.txt":[[11,["S1","S2","S3","S4","S5","S6","S7","S8","S9","S10","S11","S12"],"NAND"]],
 "Test7451_Directo.txt":[[9,["S1","S2","S3","S4"],"AOI",[2,2]],[8,["S5","S6","S7","S10","S11","S12"],"AOI",[3,3]]],
 "Test7454_Directo.txt":[[12,["S3","S4","S5","S6","S7","S8","S9","S10","S2","S1"],"AOI",[2,3,3,2]]],
 "Test7455_Directo.txt":[[9,["S1","S2","S3","S4","S5","S6","S7","S8"],"AOI",[4,4]]]
};
function expected(op,a,groups){if(op==="AOI"){let i=0;return +!groups.some(n=>{const y=a.slice(i,i+n).every(Boolean);i+=n;return y})}return op==="AND"?+a.every(Boolean):+!a.every(Boolean)}
let extended=0;
for(const [name,outputs] of Object.entries(newDirect)){const c=compile(get(entries.find(e=>e.name===name)));for(let i=0;i<2**c.inputs.length;i++){const inputs=Object.fromEntries(c.inputs.map((k,j)=>[k,(i>>j)&1]));const r=simulate(c,{inputs});for(const [led,keys,op,groups] of outputs){assert.equal(r.leds["LED"+led],expected(op,keys.map(k=>inputs[k]),groups),name+" "+i+" LED"+led);extended++}}}
const nor3=compile(get(entries.find(e=>e.name==="Test7427_Directo.txt")));for(let i=0;i<8;i++){const inputs=Object.fromEntries(nor3.inputs.map(k=>[k,0]));["S5","S6","S7"].forEach((k,j)=>inputs[k]=(i>>j)&1);assert.equal(simulate(nor3,{inputs}).leds.LED11,+(i===0));extended++}
for(let i=0;i<8192;i++)assert.equal(gate("NAND",Array.from({length:13},(_,j)=>(i>>j)&1)),+(i!==8191));
console.log("Ampliación: "+extended+" comprobaciones sobre LED y 8192 combinaciones NAND de 13 entradas.");
