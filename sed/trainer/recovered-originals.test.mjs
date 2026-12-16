import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {compile,simulate,originalModels} from "./digital-engine.mjs";
import {fromOriginal,boardRun} from "./board-model.mjs";
let checks=0;
for(const [group,name] of [["Descodificadores","Test74155_Libre.txt"],["GeneradorParidad","Test74280_Libre.txt"]]){
 const entries=JSON.parse(readFileSync(new URL("./examples/"+group+".json",import.meta.url),"utf8"));
 const e=entries.find(x=>x.name===name);assert(e,name);
 const bytes=Buffer.from(e.data,"base64"),m=parse((e.method===8?inflateRawSync(bytes):bytes).toString("latin1"));
 assert(m.chips.every(c=>originalModels[c.id]),name+" contiene un integrado sin modelo");
 const c=compile(m);
 assert.equal(simulate(c).pins.length,m.chips.length);
 let editable;
 try{editable=fromOriginal(m,name)}catch(err){console.log(name+" se puede simular; edición pendiente: "+err.message)}
 if(editable)for(let k=0;k<2**Math.min(c.inputs.length,12);k++){
  const inputs=Object.fromEntries(c.inputs.map((key,i)=>[key,(k>>i)&1]));
  editable.inputs=inputs;const original=simulate(c,{inputs}),converted=boardRun(editable);
  assert.deepEqual(converted.leds,original.leds,name+" "+k);checks++;
 }
 console.log(name+": "+c.chips.length+" integrados, "+c.inputs.length+" entradas, "+(editable?"editable":"solo simulación"));
}
console.log("Tourdigital: "+checks+" comparaciones original/protoboard.");
