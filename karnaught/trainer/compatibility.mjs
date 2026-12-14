import {compile,simulate,originalModels,models} from "./digital-engine.mjs";
import {fromOriginal,boardCompile} from "./board-model.mjs";
export const labels={editable:"Editable",partial:"Simulación parcial",simulation:"Simulable",viewer:"Solo visor"};
export function inspectOriginal(m,name="Montaje"){
 const missing=[...new Set(m.chips.filter(c=>!Object.hasOwn(originalModels,c.id)).map(c=>c.id))];
 const result={status:"viewer",missing,unknown:[],reason:"",chips:m.chips.length};
 if(m.version==="0.9.7"){try{const board=fromOriginal(m,name);simulate(boardCompile(board));result.status="editable";result.reason="Conversión geométrica 0.9.7; patrones de terminales recuperados."}catch(e){result.reason=e.message}return result;}
 if(m.version!=="0.9.5"){result.reason="Formato "+m.version+": solo visor";return result;}
 if(missing.length){result.reason="Integrados sin modelo: "+missing.join(", ");return result;}
 let c;
 try{c=compile(m);simulate(c)}catch(e){result.reason=e.message;return result;}
 result.unknown=c.unknown;
 try{fromOriginal(m,name);result.status="editable";result.reason="Conversión a protoboard disponible; no implica que el montaje esté correctamente cableado."}
 catch(e){result.status=c.unknown.length?"partial":"simulation";result.reason=e.message}
 if(c.unknown.length){result.status="partial";result.reason="Terminales sin identificar: "+c.unknown.join(", ");}
 else if(result.status==="editable"&&m.chips.some(ch=>models[originalModels[ch.id]]?.originalValidated)){const notes=[...new Set(m.chips.map(ch=>originalModels[ch.id]).filter(name=>models[name]?.originalValidated))];result.reason="Función ASIC original recuperada: "+notes.map(name=>name+" · "+models[name].note).join("; ");}
 return result;
}
