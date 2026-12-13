import {compile,simulate,models,gate,stepSequential} from "./digital-engine.mjs";
let state=null,power=true,inputs={},previous={},container=null,ttl=false;
const div=(tag,text,cls)=>{let e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function control(text,click){const b=div("button",text);b.type="button";b.onclick=click;return b}
export function mountSimulation(model){
 if(!container){container=div("section");container.id="physical-sim";container.style.margin="16px 0";container.style.borderColor="#8ca7c4";document.getElementById("model").before(container)}
 state=null;power=true;ttl=false;inputs={};previous={};
 if(!model){container.replaceChildren(div("h2","Simulación del montaje"));return}
 try{state=compile(model);render()}catch(e){container.replaceChildren(div("h2","Simulación del montaje"),div("p",e.message,"muted"),div("p","El visor y la descarga del montaje siguen disponibles.","muted"))}
}
function render(){
 const r=simulate(state,{power,inputs,previous,ttlFloatingHigh:ttl});previous=r.outputs;
 const h=div("h2","Simulación lógica del montaje original (experimental)"),note=div("p","Modelo lógico de 5 V, sin cálculo analógico. La correspondencia de terminales 0.9.5 se ha inferido de los ejemplos; no se ha recuperado el motor C++.","muted"),bar=div("div","","tools");
 const p=control(power?"Alimentación: ON":"Alimentación: OFF",()=>{power=!power;previous={};render()});p.setAttribute("aria-pressed",String(power));bar.append(p,control("Reiniciar",()=>{inputs={};previous={};render()}));
 const label=div("label"," TTL: entradas flotantes ≈ 1 (opcional)");label.style.margin="0";const chk=document.createElement("input");chk.type="checkbox";chk.checked=ttl;chk.onchange=()=>{ttl=chk.checked;previous={};render()};label.prepend(chk);bar.append(label);
 const switches=div("div","","tools");for(const k of state.inputs){const b=control(k+" = "+(inputs[k]||0),()=>{inputs[k]=1-(inputs[k]||0);render()});b.setAttribute("aria-pressed",String(!!inputs[k]));b.style.background=inputs[k]?"#b9ebc8":"#edf3fa";switches.append(b)}if(!state.inputs.length)switches.append(div("span","Sin interruptores reconocidos."));
 const lamps=div("div","","tools");for(const [k,v] of Object.entries(r.leds)){const l=div("span",k+" = "+v);l.style.cssText="padding:8px 10px;border:1px solid #899;border-radius:20px;background:"+(v===1?"#c5edcd":v===0?"#e1e4e6":v==="Z"?"#fafafa":"#ffe1ad");lamps.append(l)}if(!state.leds.length)lamps.append(div("span","Sin LED reconocidos."));
 const warnings=div("div");if(r.warnings.length){warnings.append(div("h3","Diagnóstico"));const ul=div("ul");for(const w of r.warnings)ul.append(div("li",w));warnings.append(ul)}
 const details=div("details");details.append(div("summary","Estados de los pines DIP"));for(let i=0;i<r.pins.length;i++){const c=r.pins[i],t=div("p","U"+(i+1)+" · "+c.name+" — "+c.values.map((v,j)=>(j+1)+": "+v).join(" | "));t.style.overflowWrap="anywhere";details.append(t)}
 container.replaceChildren(h,note,bar,div("h3","Entradas"),switches,div("h3","Salidas"),lamps,warnings,details);
}
export function mountBench(){
 const parent=document.getElementById("model");const box=div("section");box.style.marginTop="14px";parent.append(box);let selected="74LS08",idx=0,bits=Array(13).fill(0),on=true,seqBits={},seqMemory={};
 function paint(){const spec=models[selected];const p=spec.pins[idx];const sel=document.createElement("select");for(const n of Object.keys(models))sel.add(new Option(n,n));sel.value=selected;sel.onchange=()=>{selected=sel.value;idx=0;bits=Array(13).fill(0);seqBits={};seqMemory={};paint()};
 if(spec.op==="SEQ"){const controls=div("div","","tools");controls.append(control(on?"VCC = 5 V":"VCC desconectada",()=>{on=!on;seqMemory={};paint()}));const groups=div("div");spec.units.forEach((u,i)=>{const a=Object.fromEntries(Object.entries(u.in).map(([k,p])=>[k,seqBits[p]??(k.startsWith("/")?1:0)]));const r=stepSequential(u,a,seqMemory[i],on);seqMemory[i]=r;const row=div("div","","tools");for(const [k,p] of Object.entries(u.in))row.append(control(k+" ("+p+") = "+a[k],()=>{seqBits[p]=1-a[k];paint()}));groups.append(div("h3",spec.category==="Biestables"?"Biestable "+(i+1):spec.category),row,div("p",Object.entries(u.out).map(([k,p])=>k+" ("+p+") = "+r[k]).join(" · ")+(r.invalid?" · SET/RESET simultáneos":"")));});box.replaceChildren(div("h2","Banco de prueba secuencial"),div("p",spec.description+" · Estado inicial X hasta un borrado o una carga válida.","muted"),sel,controls,groups);return;}
 if(spec.op==="MSI"){const controls=div("div","","tools");controls.append(control(on?"VCC = 5 V":"VCC desconectada",()=>{on=!on;paint()}));spec.inputs.forEach((p,j)=>controls.append(control(spec.labels[p]+" (pin "+p+") = "+bits[j],()=>{bits[j]^=1;paint()})));const results=div("div","","tools");spec.outputs.forEach((p,j)=>results.append(div("span",spec.labels[p]+" (pin "+p+") = "+(on?gate("MSI",bits.slice(0,spec.inputs.length),spec.groups[j]):"Z"))));box.replaceChildren(div("h2","Banco de prueba de integrados DIP-"+(spec.size??spec.vcc)),div("p",spec.description+" · / indica activo a nivel bajo; Z indica colector abierto sin conducción.","muted"),sel,controls,div("h3","Salidas"),results,div("p","VCC: pin "+spec.vcc+" · GND: pin "+spec.gnd,"muted"));return;}
 const which=document.createElement("select");for(let i=0;i<spec.pins.length;i++)which.add(new Option("Puerta "+(i+1),String(i)));which.value=idx;which.onchange=()=>{idx=Number(which.value);paint()};
 const controls=div("div","","tools");controls.append(control(on?"VCC = 5 V":"VCC desconectada",()=>{on=!on;paint()}));
 for(let j=0;j<p.length-1;j++)controls.append(control("Pin "+p[j]+" = "+bits[j],()=>{bits[j]^=1;paint()}));
 const q=on?gate(spec.op,bits.slice(0,p.length-1),spec.groups?.[idx]):"Z";
 box.replaceChildren(div("h2","Banco de prueba de integrados DIP"),div("p","TTL LS, CMOS HC y CD4071B: prueba funcional de cada puerta y su asignación real de pines. GND común; sin modelo de tensiones umbral ni corriente.","muted"),sel,which,controls,div("p","Pin "+p.at(-1)+" (salida) = "+q),div("p","VCC: pin "+spec.vcc+" · GND: pin "+spec.gnd,"muted"));
 }paint();
}
