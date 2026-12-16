import {compile,simulate,models,gate,stepSequential} from "./digital-engine.mjs";
import {displayState,displayTerminal,fromOriginal,boardCompile} from "./board-model.mjs";
let state=null,power=true,inputs={},clocks={},external={},previous={},container=null,ttl=false;
const div=(tag,text,cls)=>{let e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function control(text,click){const b=div("button",text);b.type="button";b.onclick=click;return b}
export function mountSimulation(model){
 if(!container){container=div("section");container.id="physical-sim";container.style.margin="16px 0";container.style.borderColor="#8ca7c4";document.getElementById("model").before(container)}
 state=null;power=true;ttl=false;inputs={};clocks={};external={};previous={};
 if(!model){container.replaceChildren(div("h2","Simulación del montaje"));return}
 try{state=model.version==="0.9.7"?boardCompile(fromOriginal(model)):compile(model);if(model.version==="0.9.7")state.originalDisplays=[1,2,3].filter(d=>state.used.has(displayTerminal(d,"COM")));render()}catch(e){container.replaceChildren(div("h2","Simulación del montaje"),div("p",e.message,"muted"),div("p","El visor y la descarga del montaje siguen disponibles.","muted"))}
}
function render(){
 const r=simulate(state,{power,inputs,clocks,external,previous,ttlFloatingHigh:ttl});previous=r.outputs;
 const h=div("h2","Simulación lógica del montaje original (experimental)"),note=div("p","Modelo lógico de 5 V, sin cálculo analógico. La correspondencia de terminales 0.9.5 y 0.9.7 se ha inferido de los ejemplos; no se ha recuperado el motor C++.","muted"),bar=div("div","","tools");
 const p=control(power?"Alimentación: ON":"Alimentación: OFF",()=>{power=!power;previous={};render()});p.setAttribute("aria-pressed",String(power));bar.append(p,control("Reiniciar",()=>{inputs={};clocks={};previous={};render()}));
 const label=div("label"," TTL: entradas flotantes ≈ 1 (opcional)");label.style.margin="0";const chk=document.createElement("input");chk.type="checkbox";chk.checked=ttl;chk.onchange=()=>{ttl=chk.checked;previous={};render()};label.prepend(chk);bar.append(label);
 const switches=div("div","","tools");for(const k of state.inputs){const b=control(k+" = "+(inputs[k]||0),()=>{inputs[k]=1-(inputs[k]||0);render()});b.setAttribute("aria-pressed",String(!!inputs[k]));b.style.background=inputs[k]?"#b9ebc8":"#edf3fa";switches.append(b)}if(!state.inputs.length)switches.append(div("span","Sin interruptores reconocidos."));
 for(const k of state.clocks??[]){const c=control(k+" = "+(clocks[k]||0),()=>{clocks[k]=1-(clocks[k]||0);render()});c.setAttribute("aria-label",k+" · cambiar nivel de reloj");switches.append(c)}
 for(const k of state.externalPorts??[]){const sel=document.createElement("select");sel.setAttribute("aria-label","Entrada externa "+k);for(const x of ["Z","0","1"])sel.add(new Option(k+" · "+x,x));sel.value=String(external[k]??"Z");sel.onchange=()=>{external[k]=sel.value==="Z"?"Z":Number(sel.value);render()};switches.append(sel)}
 const lamps=div("div","","tools");for(const [k,v] of Object.entries(r.leds)){const l=div("span",k+" = "+v);l.style.cssText="padding:8px 10px;border:1px solid #899;border-radius:20px;background:"+(v===1?"#c5edcd":v===0?"#e1e4e6":v==="Z"?"#fafafa":"#ffe1ad");lamps.append(l)}if(!state.leds.length)lamps.append(div("span","Sin LED reconocidos."));
 const displays=div("div","","tools");
 const value=k=>r.values[state.find(k)]??"Z";
 for(const d of state.originalDisplays??[]){
  const panel=div("div");panel.style.cssText="text-align:center;min-width:100px";
  const common=value(displayTerminal(d,"COM")),levels=displayState(common,[..."abcdefgp"].map(k=>value(displayTerminal(d,k))));
  const svg=(tag,attrs,parent)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e};
  const image=svg("svg",{viewBox:"0 0 90 140",width:90,height:140,role:"img","aria-label":"Display D"+d+": "+levels.join(",")},panel);
  svg("rect",{x:5,y:5,width:80,height:130,rx:7,fill:"#242b32"},image);
  const strokes=[[24,19,66,19],[70,23,70,65],[70,75,70,117],[24,121,66,121],[20,75,20,117],[20,23,20,65],[24,70,66,70]];
  const color=v=>v===1?"#ff4141":v==="X"?"#d6a53c":"#50373b";
  strokes.forEach(([x1,y1,x2,y2],i)=>svg("line",{x1,y1,x2,y2,stroke:color(levels[i]),"stroke-width":9,"stroke-linecap":"round"},image));
  svg("circle",{cx:82,cy:124,r:3.5,fill:color(levels[7])},image);panel.append(div("p","D"+d));displays.append(panel);
 }
 if(displays.children.length)displays.prepend(div("p","Visualizadores originales · ánodo común inferido del 7447.","muted"));
 const warnings=div("div");if(r.warnings.length){warnings.append(div("h3","Diagnóstico"));const ul=div("ul");for(const w of r.warnings)ul.append(div("li",w));warnings.append(ul)}
 const details=div("details");details.append(div("summary","Estados de los pines DIP"));for(let i=0;i<r.pins.length;i++){const c=r.pins[i],t=div("p","U"+(i+1)+" · "+c.name+" — "+c.values.map((v,j)=>(j+1)+": "+v).join(" | "));t.style.overflowWrap="anywhere";details.append(t)}
 container.replaceChildren(h,note,bar,div("h3","Entradas"),switches,div("h3","Salidas"),lamps,displays,warnings,details);
}
export function mountBench(){
 const parent=document.getElementById("model");const box=div("section");box.id="chip-bench";box.style.marginTop="14px";parent.append(box);let selected="74LS08",idx=0,bits=Array(16).fill(0),on=true,seqBits={},seqMemory={};
 function paint(){const spec=models[selected];const p=spec.pins[idx];const sel=document.createElement("select");for(const n of Object.keys(models))sel.add(new Option(n,n));sel.value=selected;sel.onchange=()=>{selected=sel.value;idx=0;bits=Array(16).fill(0);seqBits={};seqMemory={};paint()};
 if(spec.op==="SEQ"){const controls=div("div","","tools");controls.append(control(on?"VCC = 5 V":"VCC desconectada",()=>{on=!on;seqMemory={};paint()}));const groups=div("div");spec.units.forEach((u,i)=>{const a=Object.fromEntries(Object.entries(u.in).map(([k,p])=>[k,seqBits[p]??(k.startsWith("/")?1:0)]));const r=stepSequential(u,a,seqMemory[i],on);seqMemory[i]=r;const row=div("div","","tools");for(const [k,p] of Object.entries(u.in))row.append(control(k+" ("+p+") = "+a[k],()=>{seqBits[p]=1-a[k];paint()}));groups.append(div("h3",spec.category==="Biestables"?"Biestable "+(i+1):spec.category),row,div("p",Object.entries(u.out).map(([k,p])=>k+" ("+p+") = "+r[k]).join(" · ")+(r.invalid?" · SET/RESET simultáneos":"")));if(r.memory){const table=div("table");const head=div("tr");for(const col of ["Dirección","D4","D3","D2","D1"])head.append(div("th",col));table.append(head);r.memory.forEach((w,i)=>{const tr=div("tr");tr.append(div("td",i.toString(2).padStart(2,"0")));for(const val of [...w].reverse())tr.append(div("td",String(val)));table.append(tr)});groups.append(table)}});box.replaceChildren(div("h2","Banco de prueba secuencial"),div("p",spec.description+(spec.family==="ASIC"?" · Función lógica original de Tourdigital recuperada. "+(spec.note??"Inicio supuesto en el estado cero."):" · Estado inicial X hasta un borrado o una carga válida."),"muted"),sel,controls,groups);return;}
 if(spec.op==="MSI"){const controls=div("div","","tools");controls.append(control(on?"VCC = 5 V":"VCC desconectada",()=>{on=!on;paint()}));spec.inputs.forEach((p,j)=>controls.append(control(spec.labels[p]+" (pin "+p+") = "+bits[j],()=>{bits[j]^=1;paint()})));const results=div("div","","tools");spec.outputs.forEach((p,j)=>results.append(div("span",spec.labels[p]+" (pin "+p+") = "+(on?gate("MSI",bits.slice(0,spec.inputs.length),spec.groups[j]):"Z"))));if(spec.rbo){const rbo=on?gate("RBO",[...bits.slice(0,5),bits[6]]):"Z";results.append(div("span","BI/RBO (pin 4) = "+(!on?"Z":bits[5]===0||rbo===0?0:rbo==="X"?"X":1)+" · "+(rbo===0?"Conduce":"Colector abierto")))}box.replaceChildren(div("h2","Banco de prueba de integrados DIP-"+(spec.size??spec.vcc)),div("p",spec.description+" · / indica activo a nivel bajo; Z indica colector abierto sin conducción.","muted"),sel,controls,div("h3","Salidas"),results,div("p","VCC: pin "+spec.vcc+" · GND: pin "+spec.gnd,"muted"));return;}
 const which=document.createElement("select");for(let i=0;i<spec.pins.length;i++)which.add(new Option("Puerta "+(i+1),String(i)));which.value=idx;which.onchange=()=>{idx=Number(which.value);paint()};
 const controls=div("div","","tools");controls.append(control(on?"VCC = 5 V":"VCC desconectada",()=>{on=!on;paint()}));
 for(let j=0;j<p.length-1;j++)controls.append(control("Pin "+p[j]+" = "+bits[j],()=>{bits[j]^=1;paint()}));
 const q=on?gate(spec.op,bits.slice(0,p.length-1),spec.groups?.[idx]):"Z";
 box.replaceChildren(div("h2","Banco de prueba de integrados DIP"),div("p",(spec.description?spec.description+" · ":"")+"Prueba funcional de puertas y pines. GND común; sin modelo de tensiones umbral ni corriente.","muted"),sel,which,controls,div("p","Pin "+p.at(-1)+" (salida) = "+q),div("p","VCC: pin "+spec.vcc+" · GND: pin "+spec.gnd,"muted"));
 }paint();
}
