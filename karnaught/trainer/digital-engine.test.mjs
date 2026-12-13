import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {compile,simulate,gate,resolve,models,originalModels} from "./digital-engine.mjs";
const entries=JSON.parse(readFileSync(new URL("./examples/PuertasBasicas.json",import.meta.url),"utf8"));
let count=0,checks=0;
function get(e){const b=Buffer.from(e.data,"base64");return parse((e.method===8?inflateRawSync(b):b).toString("latin1"))}
for(const e of entries){const m=get(e);if(!m.chips.every(c=>originalModels[c.id]))continue;const c=compile(m);const r=simulate(c);assert.equal(r.pins.length,m.chips.length);count++}
assert.equal(count,14);
const direct={"Test7408_Directo.txt":"AND","Test7432_Directo.txt":"OR","Test7486_Directo.txt":"XOR"};
for(const [name,op] of Object.entries(direct)){const c=compile(get(entries.find(e=>e.name===name)));assert.deepEqual(c.inputs,["S5","S6","S7","S8","S9","S10","S11","S12"]);for(let i=0;i<256;i++){const inputs=Object.fromEntries(c.inputs.map((k,j)=>[k,(i>>j)&1]));const r=simulate(c,{inputs});for(let j=0;j<4;j++){assert.equal(r.leds["LED"+(9+j)],gate(op,[(i>>(2*j))&1,(i>>(2*j+1))&1]));checks++}}}
const majority=compile(get(entries.find(e=>e.name==="Test7408_7432_Mayoria3bits.txt")));for(let i=0;i<8;i++){const inputs=Object.fromEntries(majority.inputs.map((k,j)=>[k,(i>>j)&1]));assert.equal(simulate(majority,{inputs}).leds.LED18,i.toString(2).replace(/0/g,"").length>=2?1:0);checks++}
const noPower=compile(get(entries.find(e=>e.name==="Test7408_And_de4entradas.txt")));assert(simulate(noPower).warnings.some(x=>x.includes("alimentación")));
assert.equal(resolve([0,1]),"X");assert.equal(resolve(["Z"]),"Z");assert.equal(gate("AND",[0,"X"]),0);assert.equal(gate("OR",[1,"Z"]),1);
assert.equal(Object.keys(models).length,13);
console.log("Motor digital: "+count+" montajes interpretados; "+checks+" comprobaciones sobre LED de circuitos originales.");
