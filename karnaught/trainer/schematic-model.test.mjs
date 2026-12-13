import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {empty,add,connect,disconnect,remove,run,truth,fromGroups,fromKarnaugh,example,layout} from "./schematic-model.mjs";
const K=createRequire(import.meta.url)("../solver.js");let checks=0;
function eq(a,b){assert.equal(a,b);checks++}
for(let n=1;n<=3;n++)for(let f=0;f<2**(2**n);f++){const values=Array.from({length:2**n},(_,i)=>(f>>i)&1);for(const pos of [false,true]){const r=K.solve(n,values,pos);const q=fromKarnaugh({n,values,pos,...r});const t=truth(q.simplified),c=truth(q.canonical);for(let i=0;i<values.length;i++){eq(t.rows[i],values[i]);eq(c.rows[i],values[i])}}}
let seed=123456;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
for(let n=4;n<=8;n++)for(let j=0;j<4;j++){const values=Array.from({length:2**n},()=>Math.floor(rnd()*3));for(const pos of [false,true]){const r=K.solve(n,values,pos,100);const q=fromKarnaugh({n,values,pos,...r});const t=truth(q.simplified),c=truth(q.canonical);for(let i=0;i<values.length;i++){if(values[i]!==2)eq(t.rows[i],values[i]);eq(c.rows[i],t.rows[i])}}}
for(const [name,expected] of Object.entries({AND:[0,0,0,1],NAND:[1,1,1,0],XOR:[0,1,1,0],XNOR:[1,0,0,1],MAJ:[0,0,0,1,0,1,1,1],MUX:[0,0,0,1,1,0,1,1]})){const g=example(name);truth(g).rows.forEach((v,i)=>eq(v,expected[i]));eq(layout(g).positions.size,g.nodes.length)}
let g=add(empty(),"NOT");g=connect(g,"A","g1",0);g=connect(g,"g1","Q",0);eq(run(g,{A:0}).output,1);eq(run(g,{A:1}).output,0);assert.throws(()=>connect(g,"g1","g1",0));eq(run(disconnect(g,"g1",0)).output,"X");eq(run(remove(g,"g1")).output,"Z");
eq(add(empty(),"XOR",4).nodes.at(-1).ins.length,2);eq(add(empty(),"XNOR",4).nodes.at(-1).ins.length,2);
console.log("Esquemas lógicos: "+checks+" comprobaciones.");
