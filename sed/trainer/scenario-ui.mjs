import {sceneNames,sceneInputs,trafficPermission} from "./scenario-model.mjs";
const el=(tag,txt,parent)=>{const x=document.createElement(tag);if(txt!==null)x.textContent=txt;if(parent)parent.append(x);return x};
function svg(tag,attrs,parent){const x=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);parent.append(x);return x}
const txt=(s,x,y,t)=>{const a=svg("text",{x,y,"font-family":"Arial","font-size":13,fill:"#273442"},s);a.textContent=t;return a};
const label=(s,name,click)=>{const b=el("button",name,s);b.type="button";b.onclick=click;return b};
export function renderScene(root,scene,read,{change,tick,reset,toggle,playing,power}){
 root.replaceChildren();
 if(scene.kind==="none"){el("p","Elige un escenario para conectar sus sensores y actuadores al expansor.",root).className="muted";return}
 const bar=el("div",null,root);bar.className="tools";
 label(bar,"Avanzar un ciclo",tick);label(bar,playing?"Detener escenario":"Ejecutar escenario",toggle);label(bar,"Reiniciar escenario",reset);
 const desc=el("p",null,root);desc.className="muted";
 desc.textContent=scene.kind==="tank"?"EXP11 nivel alto · EXP13 nivel bajo · EXP15 relé. Umbrales didácticos 80 % y 20 %.":"EXP6 cola de espera · EXP7 ocupación del cruce · EXP8/9 calle · EXP12/13/14 avenida. ASIC 74804 original recuperado; escenario de vehículos aproximado y no utilizable como controlador real.";
 const s=svg("svg",{viewBox:"0 0 640 290",role:"img","aria-label":sceneNames[scene.kind],style:"display:block;width:100%;max-width:640px;border:1px solid #aeb8c3;border-radius:6px;background:#f8fafc"},root);
 const inputs=sceneInputs(scene),state=k=>power?read(k):"Z";
 if(scene.kind==="tank"){
  const pump=state("EXP15")===1;
  svg("rect",{x:170,y:50,width:220,height:200,rx:14,fill:"#fff",stroke:"#40556b","stroke-width":3},s);
  const height=196*scene.level/100;svg("rect",{x:173,y:247-height,width:214,height,rx:4,fill:"#50b7df","fill-opacity":.8},s);
  for(const [y,k] of [[90,"EXP11"],[210,"EXP13"]]){svg("circle",{cx:170,cy:y,r:7,fill:inputs[k]?"#159343":"#acb8c5",stroke:"#40556b"},s);txt(s,28,y+4,k+" = "+inputs[k]);svg("line",{x1:104,y1:y,x2:161,y2:y,stroke:"#40556b"},s)}
  svg("path",{d:"M390 228 H445 V33 H280 V50",fill:"none",stroke:"#768896","stroke-width":9},s);
  if(pump)svg("path",{d:"M390 228 H445 V33 H280 V50",fill:"none",stroke:"#42b8df","stroke-width":4},s);
  svg("circle",{cx:445,cy:228,r:18,fill:pump?"#159343":"#a8b1bb",stroke:"#40556b","stroke-width":2},s);txt(s,472,232,"Bomba "+(pump?"ON":"OFF"));txt(s,472,250,"EXP15 = "+state("EXP15"));
  svg("path",{d:"M170 230 H125 V265 H75",fill:"none",stroke:"#768896","stroke-width":8},s);
  svg("circle",{cx:125,cy:265,r:8,fill:scene.drain?"#42b8df":"#d04a40",stroke:"#40556b"},s);
  txt(s,240,40,"Nivel: "+scene.level+" %");label(bar,scene.drain?"Cerrar válvula":"Abrir válvula",()=>change("drain"));
  const l=el("label","Nivel manual",bar),range=el("input",null,l);range.type="range";range.min="0";range.max="100";range.value=scene.level;range.setAttribute("aria-label","Nivel manual del depósito");range.onchange=()=>change("level",Number(range.value));
 }else{
  svg("rect",{x:0,y:95,width:640,height:100,fill:"#677581"},s);svg("rect",{x:265,y:0,width:110,height:290,fill:"#677581"},s);
  svg("path",{d:"M0 145 H265 M375 145 H640 M320 0 V95 M320 195 V290",stroke:"#f5f0d7","stroke-width":3,"stroke-dasharray":"14 10",fill:"none"},s);
  const lights=(x,y,keys,colors)=>{svg("rect",{x:x-14,y:y-12,width:28,height:keys.length*25+8,rx:5,fill:"#25323b"},s);keys.forEach((k,i)=>svg("circle",{cx:x,cy:y+i*25,r:9,fill:state(k)===1?colors[i]:"#53616b"},s))};
  lights(235,22,["EXP12","EXP13","EXP14"],["#ee3f40","#edb331","#24c265"]);
  lights(400,218,["EXP8","EXP9"],["#ee3f40","#24c265"]);
  for(let i=0;i<Math.min(scene.queue,4);i++)svg("rect",{x:328,y:245+i*10,width:20,height:30,rx:4,fill:"#eeb94d",stroke:"#273442"},s);
  if(scene.crossing)svg("rect",{x:328,y:scene.crossing===2?164:90,width:20,height:32,rx:4,fill:"#eeb94d",stroke:"#273442"},s);
  svg("rect",{x:285,y:200,width:65,height:9,fill:inputs.EXP6?"#62d2ef":"#a5bac6"},s);svg("rect",{x:285,y:78,width:65,height:9,fill:inputs.EXP7?"#62d2ef":"#a5bac6"},s);
  txt(s,15,24,"Avenida: "+["EXP12","EXP13","EXP14"].map(state).join(" / "));txt(s,15,44,"Calle: "+["EXP8","EXP9"].map(state).join(" / "));txt(s,15,260,"Vehículos en espera: "+scene.queue);txt(s,15,280,"Vehículos que han cruzado: "+scene.served);label(bar,"Añadir vehículo",()=>change("car"));el("p",power?(trafficPermission(read)?"Paso permitido en la calle.":"Paso no permitido: se requiere verde en calle y rojo en avenida, sin otras luces activas."):"Circuito sin alimentación.",root).className="muted";
 }
 el("p","Ciclos del escenario: "+scene.steps+(power?"":" · Circuito sin alimentación"),root).className="muted";
}
