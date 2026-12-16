// Traducción de un grafo combinacional a puertas físicas 74HC de 5 V.
import {validate as validateGraph,truth} from "./schematic-model.mjs";
import {models} from "./digital-engine.mjs";
import {empty,validate,pinHole,boardRun,COLS,palette} from "./board-model.mjs";
const names={AND:"74HC08",OR:"74HC32",NOT:"74HC04",NAND:"74HC00",NOR:"74HC02",XOR:"74HC86"};
export function toBoard(g,inputs={}){
 const {map,inputs:vars}=validateGraph(g),b=empty(),slots=[],cache=new Map();
 b.title="Esquema lógico · "+vars.map(k=>k+"=S"+(k.charCodeAt(0)-64)).join(", ")+" · Q=LED1";
 const wire=(a,z,color=palette[0])=>{if(a===z)throw Error("Conexión física duplicada");if(!b.wires.some(w=>w.a===a&&w.b===z||w.a===z&&w.b===a))b.wires.push({a,b:z,color})};
 const put=(op,ports)=>{
  const name=names[op],spec=models[name];let slot=slots.find(s=>s.chip.name===name&&s.used<spec.pins.length);
  if(!slot){const col=b.chips.length*7;if(col+7>COLS||b.chips.length>=9)throw Error("El esquema supera la capacidad de la protoboard (9 integrados). Simplifica la expresión.");const chip={name,col};b.chips.push(chip);slot={chip,used:0};slots.push(slot);wire("VCC",pinHole(chip,spec.vcc),palette[1]);wire("GND",pinHole(chip,spec.gnd),palette[5])}
  const pins=spec.pins[slot.used++];ports.forEach((v,i)=>wire(v,pinHole(slot.chip,pins[i]),palette[2]));return pinHole(slot.chip,pins.at(-1));
 };
 function reduce(op,ports){while(ports.length>1){const next=[];for(let i=0;i<ports.length;i+=2)next.push(i+1<ports.length?put(op,[ports[i],ports[i+1]]):ports[i]);ports=next}return ports[0]}
 function visit(id){
  if(id===null)throw Error("Completa las conexiones que alimentan Q antes de convertir el esquema.");
  if(cache.has(id))return cache.get(id);
  const n=map.get(id);let out;
  if(n.type==="INPUT")out="S"+(n.name.charCodeAt(0)-64);
  else if(n.type==="CONST")out=n.value?"VCC":"GND";
  else{const a=n.ins.map(visit);if(n.type==="OUTPUT")out=a[0];else if(n.type==="XNOR")out=put("NOT",[put("XOR",a)]);else if(n.type==="NOT"||a.length===2)out=put(n.type,a);else if(n.type==="NAND"||n.type==="NOR")out=put("NOT",[reduce(n.type==="NAND"?"AND":"OR",a)]);else out=reduce(n.type,a)}
  cache.set(id,out);return out;
 }
 wire(visit(g.nodes.find(n=>n.type==="OUTPUT").id),"LED1");
 for(const slot of slots)for(const pins of models[slot.chip.name].pins.slice(slot.used))for(const pin of pins.slice(0,-1))wire("GND",pinHole(slot.chip,pin),palette[5]);
 for(const k of vars)b.inputs["S"+(k.charCodeAt(0)-64)]=inputs[k]===1?1:0;
 validate(b);
 // Verificación exhaustiva previa a la transferencia, independiente del valor actual.
 const t=truth(g);
 for(let i=0;i<t.rows.length;i++){const test={...b,inputs:Object.fromEntries(t.inputs.map((k,j)=>["S"+(k.charCodeAt(0)-64),(i>>(t.inputs.length-j-1))&1]))};if(boardRun(test).leds.LED1!==t.rows[i])throw Error("La traducción física no coincide con la tabla de verdad.");}
 return b;
}
