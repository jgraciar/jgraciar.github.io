import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {chipGeometry,chipReferences,matchesCatalog,legacyBoard} from "./viewer-model.mjs";
const cat=JSON.parse(readFileSync(new URL("./catalog.json",import.meta.url),"utf8"));
let chips=0,files=0;
for(const group of cat){const entries=JSON.parse(readFileSync(new URL("./examples/"+group.key+".json",import.meta.url),"utf8"));for(const item of entries){
 const bytes=typeof item.text==="string"?Buffer.from(item.text):Buffer.from(item.data,"base64"),m=parse((item.method===8?inflateRawSync(bytes):bytes).toString("latin1")),refs=chipReferences(m);
 for(const c of m.chips){const g=chipGeometry(c,m.version);assert(g.pins>0,item.name);assert.equal(g.width,13*(g.pins/2-1)+12);if(c.pins)assert.equal(g.pins,c.pins);if(m.version==="0.9.5"){assert.equal(g.upper,307);assert.equal(g.lower,346);assert.equal((g.x+6-49)%13,0)}else{const module=m.modules.find(x=>x.id===c.module);assert(module);assert.equal(g.upper,module.y+118);assert.equal(g.lower,module.y+170)}assert(matchesCatalog(item,group.label,g.name,refs));chips++}
 files++;
}}
assert.equal(files,152);assert.equal(legacyBoard().length,875);assert(matchesCatalog({name:"Tanque.txt"},"Automatismos","74ls76 tanque",["74LS76"]));
assert(!matchesCatalog({name:"Tanque.txt"},"Automatismos","74ls76 AND",["74LS76"]));
console.log("Visor original: "+files+" archivos, "+chips+" encapsulados y 875 orificios de guía comprobados.");
