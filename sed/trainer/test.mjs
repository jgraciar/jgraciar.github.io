import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse,evaluate} from "./parser.mjs";
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
let count=0,wires=0;
for(const g of read("./catalog.json")){const examples=read("./examples/"+g.key+".json");assert.equal(examples.length,g.examples.length);for(let i=0;i<examples.length;i++){const e=examples[i];assert.equal(e.name,g.examples[i].name);let t=e.text;if(t===undefined){const b=Buffer.from(e.data,"base64"),o=e.method===8?inflateRawSync(b):b;assert.equal(o.length,e.size);t=o.toString("latin1")}const m=parse(t);assert.equal(m.version,e.version);const records=[...m.modules,...m.wires,...m.chips];for(const record of records)assert.ok(record.nativeRecord.every(Number.isSafeInteger));const lines=t.replace(/^\uFEFF/,"").trim().split(/\r?\n/).filter(l=>l.trim());const expected=[];if(m.version==="0.9.7"){let j=1;for(let k=0,n=Number(lines[j++]);k<n;k++)expected.push(lines[j++].trim().split(/\s+/).map(Number));assert.equal(Number(lines[j++]),0);for(let section=0;section<2;section++)for(let k=0,n=Number(lines[j++]);k<n;k++)expected.push(lines[j++].trim().split(/\s+/).map(Number));}else{const n=Number(lines[0]);for(let j=1;j<=n;j++)expected.push(lines[j].trim().split(/\s+/).map(Number));const a=lines[n+1].trim().split(/\s+/).map(Number);for(let j=1;j<a.length;j+=3)expected.push(a.slice(j,j+3));}assert.deepEqual(records.map(r=>r.nativeRecord),expected);count++;wires+=m.wires.length}}
assert.equal(count,152);assert.equal(wires,3433);
const truth={AND:[0,0,0,1],OR:[0,1,1,1],NOT:[1,1,0,0],NAND:[1,1,1,0],NOR:[1,0,0,0],XOR:[0,1,1,0],XNOR:[1,0,0,1]};
for(const [type,values] of Object.entries(truth))for(let i=0;i<4;i++)assert.equal(evaluate(type,i>>1,i&1,0),values[i]);
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let s=0;s<2;s++)assert.equal(evaluate("MUX",a,b,s),s?b:a);
console.log("OK: "+count+" ejemplos, "+wires+" cables, puertas y multiplexor");
