import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {inspectOriginal} from "./compatibility.mjs";
const cat=JSON.parse(readFileSync(new URL("./catalog.json",import.meta.url),"utf8"));
const counts={editable:0,partial:0,simulation:0,viewer:0},missing={},unknown={};
for(const g of cat){const entries=JSON.parse(readFileSync(new URL("./examples/"+g.key+".json",import.meta.url),"utf8"));const subtotal={editable:0,partial:0,simulation:0,viewer:0};
 for(const e of entries){const bytes=typeof e.text==="string"?Buffer.from(e.text):Buffer.from(e.data,"base64"),m=parse((e.method===8?inflateRawSync(bytes):bytes).toString("latin1"));
 const r=inspectOriginal(m,e.name);counts[r.status]++;subtotal[r.status]++;for(const id of r.missing)missing[id]=(missing[id]||0)+1;for(const id of r.unknown)unknown[id]=(unknown[id]||0)+1;
 if(r.status!=="editable")console.log("Pendiente "+e.name+": "+r.reason);
 if(["Test74107_Libre.txt","Test74175_Libre.txt"].includes(e.name))assert.notEqual(r.status,"viewer",e.name);
 }
 console.log(g.label+": "+JSON.stringify(subtotal));
}
assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),152);assert.equal(counts.viewer,0);assert.equal(counts.simulation,0);assert.equal(counts.editable,150);assert.equal(counts.partial,2);assert.deepEqual(missing,{});assert.deepEqual(unknown,{});console.log("Compatibilidad global: "+JSON.stringify(counts));console.log("Modelos pendientes: "+JSON.stringify(missing));console.log("Terminales pendientes: "+JSON.stringify(unknown));
