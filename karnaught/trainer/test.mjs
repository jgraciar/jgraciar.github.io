import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse,evaluate} from "./parser.mjs";
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
let count=0,wires=0;
for(const g of read("./catalog.json")){const examples=read("./examples/"+g.key+".json");assert.equal(examples.length,g.examples.length);for(let i=0;i<examples.length;i++){const e=examples[i];assert.equal(e.name,g.examples[i].name);let t=e.text;if(t===undefined){const b=Buffer.from(e.data,"base64"),o=e.method===8?inflateRawSync(b):b;assert.equal(o.length,e.size);t=o.toString("latin1")}const m=parse(t);assert.equal(m.version,e.version);count++;wires+=m.wires.length}}
assert.equal(count,152);assert.equal(wires,3433);
const truth={AND:[0,0,0,1],OR:[0,1,1,1],NOT:[1,1,0,0],NAND:[1,1,1,0],NOR:[1,0,0,0],XOR:[0,1,1,0],XNOR:[1,0,0,1]};
for(const [type,values] of Object.entries(truth))for(let i=0;i<4;i++)assert.equal(evaluate(type,i>>1,i&1,0),values[i]);
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let s=0;s<2;s++)assert.equal(evaluate("MUX",a,b,s),s?b:a);
console.log("OK: "+count+" ejemplos, "+wires+" cables, puertas y multiplexor");
