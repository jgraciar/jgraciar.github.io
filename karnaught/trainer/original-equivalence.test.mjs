// Equivalencia de conectividad y simulación entre el archivo original y su copia.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {compile,simulate} from "./digital-engine.mjs";
import {fromOriginal,boardCompile} from "./board-model.mjs";
const cat=JSON.parse(readFileSync(new URL("./catalog.json",import.meta.url),"utf8"));
let files=0,netChecks=0,cycles=0,pinChecks=0;
for(const g of cat){const entries=JSON.parse(readFileSync(new URL("./examples/"+g.key+".json",import.meta.url),"utf8"));
 for(const e of entries.filter(e=>e.version==="0.9.5")){
  const bytes=Buffer.from(e.data,"base64"),m=parse((e.method===8?inflateRawSync(bytes):bytes).toString("latin1"));
  const c=compile(m),b=fromOriginal(m,e.name),d=boardCompile(b),label=e.name;
  assert.deepEqual(c.inputs,d.inputs,label);assert.deepEqual(c.leds,d.leds,label);assert.deepEqual(c.clocks,d.clocks,label);assert.deepEqual(c.externalPorts,d.externalPorts,label);
  // Las etiquetas de red pueden cambiar; sus particiones eléctricas deben ser iguales.
  const ports=[...new Set(["VCC","GND",...c.used,...c.chips.flatMap(ch=>ch.pins.slice(1))])];
  const forward=new Map(),reverse=new Map();
  for(const port of ports){const a=c.find(port),z=d.find(port);if(forward.has(a))assert.equal(forward.get(a),z,label+" red dividida: "+port);if(reverse.has(z))assert.equal(reverse.get(z),a,label+" redes fusionadas: "+port);forward.set(a,z);reverse.set(z,a);netChecks++}
  let prev={},next={};
  const count=Math.min(2**c.inputs.length,64);
  for(const ttlFloatingHigh of [false,true]){
   prev={};next={};
   for(let i=0;i<Math.max(8,count);i++){
    const pattern=c.inputs.length<=6?i:(Math.imul(i+1,0x9e3779b1)>>>0);
    const inputs=Object.fromEntries(c.inputs.map((key,j)=>[key,(pattern>>>j)&1]));
    const external=Object.fromEntries(c.externalPorts.map((key,j)=>[key,((i+j)%3===0?1:0)]));
    const clocks={CLK1:i&1,CLK2:(i>>1)&1};
    const options={inputs,external,clocks,ttlFloatingHigh};
    const a=simulate(c,{...options,previous:prev}),z=simulate(d,{...options,previous:next});
    assert.deepEqual(a.pins,z.pins,label+" pines, paso "+i);assert.deepEqual(a.leds,z.leds,label+" LED, paso "+i);assert.equal(a.stable,z.stable,label+" estabilidad");
    for(const k of [...c.externalPorts,...c.used].filter(k=>k.startsWith("DISP")||k.startsWith("EXP"))){assert.equal(a.values[c.find(k)],z.values[d.find(k)],label+" "+k);pinChecks++}
    pinChecks+=a.pins.reduce((s,p)=>s+p.values.length,0);cycles++;prev=a.outputs;next=z.outputs;
   }
  }
  files++;
 }
}
assert.equal(files,149);
console.log("Equivalencia completa del archivo 0.9.5: "+files+" montajes, "+netChecks+" terminales, "+cycles+" ciclos y "+pinChecks+" estados de pines/periféricos comparados.");
