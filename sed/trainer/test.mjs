import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse,evaluate} from "./parser.mjs";
import {serializeNative} from "./native-serializer.mjs";
let editedChips=0,editedWires=0;
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
let count=0,wires=0;
for(const g of read("./catalog.json")){const examples=read("./examples/"+g.key+".json");assert.equal(examples.length,g.examples.length);for(let i=0;i<examples.length;i++){const e=examples[i];assert.equal(e.name,g.examples[i].name);let t=e.text;if(t===undefined){const b=Buffer.from(e.data,"base64"),o=e.method===8?inflateRawSync(b):b;assert.equal(o.length,e.size);t=o.toString("latin1")}const m=parse(t);assert.equal(m.version,e.version);const records=[...m.modules,...m.wires,...m.chips];for(const record of records)assert.ok(record.nativeRecord.every(Number.isSafeInteger));const lines=t.replace(/^\uFEFF/,"").trim().split(/\r?\n/).filter(l=>l.trim());const expected=[];if(m.version==="0.9.7"){let j=1;for(let k=0,n=Number(lines[j++]);k<n;k++)expected.push(lines[j++].trim().split(/\s+/).map(Number));assert.equal(Number(lines[j++]),0);for(let section=0;section<2;section++)for(let k=0,n=Number(lines[j++]);k<n;k++)expected.push(lines[j++].trim().split(/\s+/).map(Number));}else{const n=Number(lines[0]);for(let j=1;j<=n;j++)expected.push(lines[j].trim().split(/\s+/).map(Number));const a=lines[n+1].trim().split(/\s+/).map(Number);for(let j=1;j<a.length;j+=3)expected.push(a.slice(j,j+3));}assert.deepEqual(records.map(r=>r.nativeRecord),expected);assert.deepEqual(parse(serializeNative(m)),m, e.name+" native roundtrip");
const edited=structuredClone(m);
if(edited.chips.length){edited.chips[0].x+=20;editedChips++;}
if(edited.wires.some(w=>w.points.length)){const w=edited.wires.find(w=>w.points.length);w.points[0]+=5;editedWires++;}
const actual=parse(serializeNative(edited));
for(const key of ["modules","wires","chips"]){assert.equal(actual[key].length,edited[key].length);for(let j=0;j<actual[key].length;j++){const {nativeRecord,...semantic}=actual[key][j];const {nativeRecord:old,...expected}=edited[key][j];assert.deepEqual(semantic,expected,e.name+" "+key+" "+j);const allowed=key==="chips"&&j===0?[m.version==="0.9.7"?3:1]:key==="wires"&&edited.wires[j]===edited.wires.find(w=>w.points.length)?[m.version==="0.9.7"?2:5]:[];assert.equal(nativeRecord.length,old.length);for(let k=0;k<old.length;k++)if(!allowed.includes(k))assert.equal(nativeRecord[k],old[k],e.name+" opaque field");}}
assert.deepEqual(parse(serializeNative(actual)),actual);
count++;wires+=m.wires.length}}
assert.ok(editedChips>0&&editedWires>0);
console.log(`Native corpus: ${count} roundtrips, ${editedChips} chip edits, ${editedWires} wire edits`);
assert.equal(count,152);assert.equal(wires,3433);
const truth={AND:[0,0,0,1],OR:[0,1,1,1],NOT:[1,1,0,0],NAND:[1,1,1,0],NOR:[1,0,0,0],XOR:[0,1,1,0],XNOR:[1,0,0,1]};
for(const [type,values] of Object.entries(truth))for(let i=0;i<4;i++)assert.equal(evaluate(type,i>>1,i&1,0),values[i]);
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let s=0;s<2;s++)assert.equal(evaluate("MUX",a,b,s),s?b:a);
console.log("OK: "+count+" ejemplos, "+wires+" cables, puertas y multiplexor");
