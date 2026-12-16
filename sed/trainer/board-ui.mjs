import {models,msiNames,seqNames,cmosNames,simulate} from "./digital-engine.mjs";
import {mountAnalyzer} from "./analyzer-ui.mjs";
import {createScene,sceneInputs,sceneTick,sceneClock,sceneChange,sceneNames} from "./scenario-model.mjs";
import {renderScene} from "./scenario-ui.mjs";
import {empty,validate,boardCompile,addChip,addWire,addResistor,demo,pinHole,terminal,displayState,displayTerminal} from "./board-model.mjs";
const $=id=>document.getElementById(id);
let b=empty(),history=[],selected=null,first=null,previous={},result=null,network=null;
let scene=createScene(),sceneTimer=null;
function stopScene(){if(sceneTimer!==null){clearInterval(sceneTimer);sceneTimer=null}}
function resetScene(){stopScene();scene=createScene(b.scenario??"none")}
function advanceScene(){if(scene.kind==="none"||!b.power)return;const clock=sceneClock(scene);if(timers[clock]){clearInterval(timers[clock]);delete timers[clock]};clocks[clock]=0;paint();clocks[clock]=1;paint();clocks[clock]=0;paint();scene=sceneTick(scene,state,b.power);paint()}
function toggleScene(){if(!b.power){note("Activa la alimentación antes de ejecutar el escenario.",true);return}if(sceneTimer!==null){stopScene();paint(false);return}stopClocks();sceneTimer=setInterval(advanceScene,scene.kind==="tank"?500:1000);paint(false)}
const analyzer=mountAnalyzer(document.getElementById("analyzer"));
const pressed={},clocks={CLK1:0,CLK2:0},timers={},rates={CLK1:1,CLK2:1};
function stopClocks(){for(const k of Object.keys(timers)){clearInterval(timers[k]);delete timers[k]}clocks.CLK1=clocks.CLK2=0;updateSourceControls()}
function note(t,bad=false){$("status").textContent=t;$("status").classList.toggle("error",bad)}
function change(next,msg){validate(next);highlight=null;stopScene();stopClocks();for(const k of Object.keys(pressed))delete pressed[k];history.push(b);if(history.length>60)history.shift();b=next;resetScene();previous={};first=null;analyzer.clear();paint();note(msg)}
function attempt(fn){try{fn()}catch(e){note(e.message,true)}}
function button(text,fn){const x=document.createElement("button");x.type="button";x.textContent=text;x.onclick=()=>attempt(fn);return x}
function svg(tag,attrs={},parent){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
function text(s,x,y,t,a={}){const e=svg("text",{x,y,"font-family":"Arial","font-size":11,fill:"#28323d",...a},s);e.textContent=t;return e}
const W=1300,H=655,X=68,DX=19;
const positions=new Map();
for(let c=0;c<64;c++)for(let r=0;r<5;r++){positions.set("U"+c+"."+r,[X+DX*c,115+r*16]);positions.set("L"+c+"."+r,[X+DX*c,221+r*16])}
for(let r=0;r<4;r++)for(let c=0;c<60;c++)positions.set("R"+r+"."+c,[X+38+DX*c,[76,92,309,325][r]]);
positions.set("VCC",[26,76]);positions.set("GND",[26,92]);
for(let i=1;i<=16;i++)positions.set("S"+i,[X+(i-1)*76,365]);
for(let i=1;i<=18;i++)positions.set("LED"+i,[X+(i-1)*69,36]);
for(let i=1;i<=4;i++){positions.set("P"+i+"A",[90+(i-1)*150,425]);positions.set("P"+i+"B",[125+(i-1)*150,425])}
positions.set("CLK1",[800,425]);positions.set("CLK2",[960,425]);
for(let d=1;d<=3;d++)for(const [i,k] of [..."abcdefgp","COM"].entries())positions.set(displayTerminal(d,k),[90+i*120,490+(d-1)*40]);
for(let i=1;i<=18;i++)positions.set("EXP"+i,[68+(i-1)*69,620]);
let topology=null,rendered=null,wireList=null,resistorList=Symbol();
const holeViews=new Map(),pinViews=[],contactViews=new Map(),wireViews=[];
let activeTerminal="U0.0",highlight=null;
function applyZoom(){const stage=$("stage"),s=stage.querySelector("svg");if(!s)return;const value=$("board-zoom").value;s.style.width=(value==="fit"?Math.max(1,stage.clientWidth-2):W*Number(value))+"px";s.style.height="auto"}
function focusTerminal(id){const h=holeViews.get(id);if(!h)return;activeTerminal=id;for(const [k,v] of holeViews)v.c.setAttribute("tabindex",k===id?"0":"-1");h.c.focus({preventScroll:true});const stage=$("stage"),scale=stage.querySelector("svg").getBoundingClientRect().width/W;stage.scrollLeft=Math.max(0,positions.get(id)[0]*scale-stage.clientWidth/2)}
function findTerminal(value){const q=value.trim().toUpperCase();return [...positions.keys()].find(k=>k.toUpperCase()===q||label(k).toUpperCase()===q)}
function searchTerminal(connect=false){const id=findTerminal($("terminal-search").value);if(!id)throw Error("Terminal no reconocido. Usa A11, S1, LED1 o EXP11.");if(connect){choose(id);focusTerminal(id)}else{highlight={net:terminal(id)};refreshBoard();focusTerminal(id);note("Red localizada: "+label(id))}}
function moveFocus(id,key){const [x,y]=positions.get(id),horizontal=key==="ArrowLeft"||key==="ArrowRight",sign=key==="ArrowLeft"||key==="ArrowUp"?-1:1;let best=null,score=Infinity;for(const [k,[a,z]] of positions){const forward=sign*(horizontal?a-x:z-y),cross=Math.abs(horizontal?z-y:a-x);if(forward<=0||cross>8)continue;const cost=forward+cross*10;if(cost<score){score=cost;best=k}}if(best)focusTerminal(best)}
function state(id){const net=terminal(id);return result?.values[network?.find(net)]??"Z"}
function stateColor(v){return v===1?"#22954a":v===0?"#334e7d":v==="X"?"#d18a1c":"#a1a8b0"}
function choose(id){attempt(()=>{if(!first){first=id;draw();note("Origen: "+label(id)+". Selecciona el destino.");return}if(first===id){first=null;draw();note("Conexión cancelada.");return}const origin=first;if($("tool").value==="resistor")change(addResistor(b,origin,id,Number($("ohms").value)),"Resistencia conectada: "+label(origin)+" ↔ "+label(id));else change(addWire(b,origin,id,$("color").value),"Cable conectado: "+label(origin)+" ↔ "+label(id))})}
function label(id){const m=/^([UL])(\d+)\.(\d)$/.exec(id);if(m)return (m[1]==="U"?"ABCDE":"FGHIJ")[+m[3]]+(+m[2]+1);const r=/^R(\d)\.(\d+)$/.exec(id);return r?"Raíl "+(+r[1]+1)+" · "+(+r[2]+1):id}
function access(e,fn,label){e.setAttribute("tabindex","0");e.setAttribute("role","button");e.setAttribute("aria-label",label);e.onclick=fn;e.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();fn()}}}
function draw(){
 const stage=$("stage"),key=[b.chips,b.wires,b.resistors,selected,$("labels").checked];
 if(rendered&&key.every((v,i)=>v===rendered[i])){refreshBoard();return}
 rendered=key;holeViews.clear();pinViews.length=0;contactViews.clear();wireViews.length=0;stage.replaceChildren();const s=svg("svg",{viewBox:"0 0 "+W+" "+H,role:"group","aria-label":"Protoboard de 64 columnas"},stage);
 svg("rect",{x:5,y:52,width:1290,height:292,rx:10,fill:"#e9e7df",stroke:"#b1b2ac"},s);
 svg("rect",{x:49,y:188,width:1230,height:30,fill:"#c9c7bc",rx:3},s);
 for(let c=0;c<64;c++){const x=X+c*DX;svg("line",{x1:x,y1:115,x2:x,y2:179,stroke:"#d6d4ca","stroke-width":8},s);svg("line",{x1:x,y1:221,x2:x,y2:285,stroke:"#d6d4ca","stroke-width":8},s);if(c===0||(c+1)%5===0||c===63){text(s,x,106,c+1,{"text-anchor":"middle","font-size":9});text(s,x,300,c+1,{"text-anchor":"middle","font-size":9})}}
 for(let r=0;r<4;r++){const y=[76,92,309,325][r];svg("line",{x1:106,y1:y,x2:1227,y2:y,stroke:r%2?"#637a9e":"#c26c6a","stroke-opacity":.55,"stroke-width":8},s);text(s,51,y+3,"R"+(r+1),{"text-anchor":"end","font-size":9})}
 for(let r=0;r<5;r++){text(s,48,119+r*16,"ABCDE"[r],{"text-anchor":"end"});text(s,48,225+r*16,"FGHIJ"[r],{"text-anchor":"end"})}
 text(s,26,63,"+5 V",{"text-anchor":"middle","font-size":9});text(s,26,106,"GND",{"text-anchor":"middle","font-size":9});
 const wires=svg("g",{"pointer-events":"none"},s);b.wires.forEach((w,i)=>{let [x,y]=positions.get(w.a),[xx,yy]=positions.get(w.b);let mid=(y+yy)/2+(i%5-2)*4;wireViews.push(svg("polyline",{points:[[x,y],[x,mid],[xx,mid],[xx,yy]].map(a=>a.join(",")).join(" "),fill:"none",stroke:w.color,"stroke-width":3,"stroke-linecap":"round","stroke-linejoin":"round",opacity:.8},wires))});
 for(const r of b.resistors??[]){
  const [x,y]=positions.get(r.a),[xx,yy]=positions.get(r.b),mx=(x+xx)/2,my=(y+yy)/2,len=Math.hypot(xx-x,yy-y),angle=Math.atan2(yy-y,xx-x)*180/Math.PI;
  const g=svg("g",{"pointer-events":"none",transform:"translate("+mx+" "+my+") rotate("+angle+")"},s),body=Math.min(38,len*.65);
  svg("line",{x1:-len/2,y1:0,x2:len/2,y2:0,stroke:"#88734d","stroke-width":2.5},g);svg("rect",{x:-body/2,y:-5,width:body,height:10,rx:2,fill:"#f1d29a",stroke:"#886a37"},g);
  text(s,mx,my-9,r.ohms>=1000?(r.ohms/1000)+"kΩ":r.ohms+"Ω",{"text-anchor":"middle","font-size":10,"pointer-events":"none"});
 }
 for(let i=1;i<=4;i++){const a=positions.get("P"+i+"A"),z=positions.get("P"+i+"B");contactViews.set("P"+i,svg("line",{x1:a[0],y1:a[1],x2:z[0],y2:z[1]-(pressed["P"+i]?0:12),stroke:"#576675","stroke-width":2.5},s));text(s,(a[0]+z[0])/2,447,"P"+i+" A/B",{"text-anchor":"middle","font-size":10})}
 for(const k of ["CLK1","CLK2"]){const [x,y]=positions.get(k);text(s,x,y+22,k,{"text-anchor":"middle","font-size":10});svg("path",{d:"M"+(x-22)+" 408 h8 v-8 h8 v8 h8",fill:"none",stroke:"#576675","stroke-width":1.5},s)}
 b.chips.forEach((c,i)=>{
  const spec=models[c.name],left=X+c.col*DX-8,width=((spec.size??spec.vcc)/2-1)*DX+16;
  const g=svg("g",{},s);
  for(let p=1;p<=(spec.size??spec.vcc);p++){const id=pinHole(c,p),[x,y]=positions.get(id);const upper=id.startsWith("U");svg("line",{x1:x,y1:y,x2:x,y2:upper?191:215,stroke:"#737c83","stroke-width":5},g)}
  const body=svg("rect",{x:left,y:187,width,height:33,rx:3,fill:"#26323d",stroke:i===selected?"#f3a629":"#101b25","stroke-width":i===selected?3:1,class:"part"},g);
  access(body,()=>{selected=i;$("column").value=c.col+1;$("chip").value=c.name;paint(false);note("Seleccionado U"+(i+1)+" · "+c.name)},"Seleccionar U"+(i+1)+" "+c.name);
  svg("path",{d:"M"+left+" 198 q 10 5 0 11",fill:"none",stroke:"#ced6df","stroke-width":1.5,"pointer-events":"none"},g);
  text(g,left+width/2,207,c.name,{"text-anchor":"middle",fill:"#fff","font-weight":"bold","pointer-events":"none","font-size":12});
  if($("labels").checked)for(let p=1;p<=(spec.size??spec.vcc);p++){const id=pinHole(c,p),[x,y]=positions.get(id);pinViews.push([id,text(g,x,id.startsWith("U")?183:232,p,{"text-anchor":"middle","font-size":8,fill:stateColor(state(id)),"pointer-events":"none"})])}
 });
 for(const [id,[x,y]] of positions){
  const peripheral=/^(S|LED|VCC|GND|P|CLK|DISP|EXP)/.test(id),v=state(id);
  const c=svg("circle",{cx:x,cy:y,r:peripheral?7:4.5,fill:id.startsWith("LED")?stateColor(v):id.startsWith("S")?(b.inputs[id]?"#159344":"#3d4c61"):id==="VCC"?"#d14538":id==="GND"?"#303944":v==="Z"?"#5c6268":stateColor(v),stroke:first===id?"#f4af12":"#ffffff","stroke-width":first===id?3:1,class:"hole","data-terminal":id},s);
  access(c,()=>choose(id),label(id)+" · "+v);c.setAttribute("tabindex",id===activeTerminal?"0":"-1");c.addEventListener("focus",()=>{const old=holeViews.get(activeTerminal);if(old&&activeTerminal!==id)old.c.setAttribute("tabindex","-1");activeTerminal=id;c.setAttribute("tabindex","0")});c.addEventListener("keydown",ev=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(ev.key)){ev.preventDefault();moveFocus(id,ev.key)}});const title=svg("title",{},c);title.textContent=label(id)+" · "+v;holeViews.set(id,{c,title,v,selected:first===id});
  if(id.startsWith("S"))text(s,x,y+17,id,{"text-anchor":"middle","font-size":10,"pointer-events":"none"});
  if(id.startsWith("DISP"))text(s,x,y+19,"D"+(id[4]==="2"||id[4]==="3"?id[4]:"1")+" "+id.replace(/^DISP[23]?/,""),{"text-anchor":"middle","font-size":10,"pointer-events":"none"});
  if(id.startsWith("EXP"))text(s,x,y+18,id,{"text-anchor":"middle","font-size":10,"pointer-events":"none"});
  if(id.startsWith("LED"))text(s,x,y-12,id,{"text-anchor":"middle","font-size":10,"pointer-events":"none"});
 }
 applyZoom();refreshBoard();
}
function refreshBoard(){
 const net=highlight?.net===undefined?null:network.find(highlight.net),ends=highlight?.wire===undefined?[]:[b.wires[highlight.wire]?.a,b.wires[highlight.wire]?.b];
 for(const [id,h] of holeViews){const v=state(id),sel=first===id,marked=ends.includes(id)||net!==null&&network.find(terminal(id))===net;if(marked!==h.marked){h.marked=marked;h.c.setAttribute("data-highlight",String(marked))}if(v!==h.v||id.startsWith("S")){h.v=v;h.c.setAttribute("fill",id.startsWith("LED")?stateColor(v):id.startsWith("S")?(b.inputs[id]?"#159344":"#3d4c61"):id==="VCC"?"#d14538":id==="GND"?"#303944":v==="Z"?"#5c6268":stateColor(v));const name=label(id)+" · "+v;h.c.setAttribute("aria-label",name);h.title.textContent=name}if(sel!==h.selected){h.selected=sel;h.c.setAttribute("stroke",sel?"#f4af12":"#ffffff");h.c.setAttribute("stroke-width",sel?3:1)}}
 wireViews.forEach((v,i)=>{const w=b.wires[i],marked=highlight?.wire===i||net!==null&&network.find(terminal(w.a))===net;v.classList.toggle("wire-highlight",marked)});
 for(const [id,node] of pinViews){const color=stateColor(state(id));if(node.getAttribute("fill")!==color)node.setAttribute("fill",color)}
 for(const [k,node] of contactViews)node.setAttribute("y2",positions.get(k+"B")[1]-(pressed[k]?0:12));
}
function paint(recalc=true){
 if(recalc){const key=[b.chips,b.wires,b.resistors,[1,2,3,4].map(i=>+!!pressed["P"+i]).join("")];if(!topology||!key.every((v,i)=>v===topology[i])){network=boardCompile(b,pressed);topology=key}result=simulate(network,{power:b.power,inputs:b.inputs,previous,clocks,external:{...b.external,...sceneInputs(scene)},ttlFloatingHigh:!!b.ttlFloatingHigh});previous=result.outputs;const signals={};for(const k of [...network.inputs,...network.clocks,...network.leds,...network.externalPorts,...[...network.used].filter(k=>k.startsWith("DISP"))])signals[k]=result.values[network.find(k)]??"Z";result.pins.forEach((c,i)=>c.values.forEach((v,j)=>{signals["U"+(i+1)+"."+ (j+1)]=v}));analyzer.capture(signals)}updateSourceControls();
 if(document.activeElement!==$("title"))$("title").value=b.title;$("power").textContent="Alimentación: "+(b.power?"ON":"OFF");$("power").setAttribute("aria-pressed",String(b.power));$("undo").disabled=!history.length;$("move").disabled=selected===null;$("remove").disabled=selected===null;
 draw();const sw=$("switches");for(let i=1;i<=16;i++){const k="S"+i;let bt=sw.children[i-1];if(!bt){bt=button("",()=>{b={...b,inputs:{...b.inputs,[k]:1-(b.inputs[k]||0)}};paint()});sw.append(bt)}const caption=k+" = "+(b.inputs[k]||0);if(bt.textContent!==caption)bt.textContent=caption;bt.setAttribute("aria-pressed",String(!!b.inputs[k]))}
 const ports=$("external");ports.replaceChildren();for(const k of network.externalPorts){const sel=document.createElement("select");sel.setAttribute("aria-label","Entrada externa "+k);for(const q of ["Z","0","1"])sel.add(new Option(k+" · "+q,q));sel.value=String(sceneInputs(scene)[k]??b.external?.[k]??"Z");sel.disabled=Object.hasOwn(sceneInputs(scene),k);sel.title=k+" · Red: "+state(k);sel.onchange=()=>{b={...b,external:{...b.external,[k]:sel.value==="Z"?"Z":Number(sel.value)}};paint()};ports.append(sel)}if(!network.externalPorts.length)ports.textContent="Sin conexiones al expansor.";$("ttl-floating").checked=!!b.ttlFloatingHigh;$("scene-select").value=scene.kind;renderScene($("scene"),scene,state,{power:b.power,playing:sceneTimer!==null,change:(action,value)=>{scene=sceneChange(scene,action,value);paint()},tick:advanceScene,reset:()=>{resetScene();previous={};paint()},toggle:toggleScene});
 const leds=$("leds");leds.replaceChildren();for(let i=1;i<=18;i++){const k="LED"+i,v=result.leds[k]??"Z";const span=document.createElement("span");span.style.cssText="padding:5px 8px;border:1px solid #b1bac6;border-radius:14px";const dot=document.createElement("span");dot.className="swatch";dot.style.background=stateColor(v);span.append(dot,k+" "+v);leds.append(span)}
 const wires=$("wires");if(wireList!==b.wires){wireList=b.wires;wires.replaceChildren();b.wires.forEach((w,i)=>{const row=document.createElement("div");row.className="list-row";const title=document.createElement("span"),swatch=document.createElement("span");swatch.className="swatch";swatch.style.background=w.color;title.append(swatch,label(w.a)+" ↔ "+label(w.b));row.append(title,button("Localizar",()=>{highlight={wire:i};refreshBoard();focusTerminal(w.a);note("Cable "+(i+1)+": "+label(w.a)+" ↔ "+label(w.b))}),button("Eliminar",()=>change({...b,wires:b.wires.filter((_,j)=>j!==i)},"Cable eliminado")));wires.append(row)});if(!b.wires.length)wires.textContent="Sin cables."; }
 const resistors=$("resistors");if(resistorList!==b.resistors){resistorList=b.resistors;resistors.replaceChildren();(b.resistors??[]).forEach((r,i)=>{const row=document.createElement("div");row.className="list-row";const title=document.createElement("span");title.textContent="R"+(i+1)+" · "+r.ohms+" Ω · "+label(r.a)+" ↔ "+label(r.b);row.append(title,button("Eliminar",()=>change({...b,resistors:b.resistors.filter((_,j)=>j!==i)},"Resistencia eliminada")));resistors.append(row)});if(!resistors.children.length)resistors.textContent="Sin resistencias."; }
 const seg=$("sevenseg");seg.replaceChildren();
 const strokes=[[24,19,66,19],[70,23,70,65],[70,75,70,117],[24,121,66,121],[20,75,20,117],[20,23,20,65],[24,70,66,70]];
 // Orden de lectura: centenas, decenas, unidades. D1 conserva el identificador original.
 for(const d of [3,2,1]){
  const panel=document.createElement("div");panel.style.cssText="display:flex;flex-direction:column;align-items:center;gap:4px;min-width:100px";
  panel.dataset.digit=String(d);seg.append(panel);
  const common=state(displayTerminal(d,"COM")),levels=displayState(common,[..."abcdefg"].map(k=>state(displayTerminal(d,k))));
  const digit=svg("svg",{viewBox:"0 0 90 140",width:90,height:140,role:"img","aria-label":"Display: "+levels.join(",")},panel);
  svg("rect",{x:5,y:5,width:80,height:130,rx:7,fill:"#242b32"},digit);
  strokes.forEach(([x1,y1,x2,y2],i)=>svg("line",{x1,y1,x2,y2,stroke:levels[i]===1?"#ff4141":levels[i]==="X"?"#d6a53c":"#50373b","stroke-width":9,"stroke-linecap":"round"},digit));
  const dot=displayState(common,[state(displayTerminal(d,"p"))])[0];svg("circle",{cx:82,cy:124,r:3.5,fill:dot===1?"#ff4141":dot==="X"?"#d6a53c":"#50373b"},digit);
  const desc=document.createElement("span");desc.textContent="D"+d+" · "+(common===1?"Ánodo común":common===0?"Cátodo común":"Sin conectar");panel.append(desc);
 }
 const warnings=$("warnings");warnings.replaceChildren();if(result.warnings.length){const ul=document.createElement("ul");for(const w of result.warnings){const li=document.createElement("li");li.textContent=w;ul.append(li)}warnings.append(ul)}else warnings.textContent="Sin avisos de red detectados.";
 const pins=$("pins");pins.replaceChildren();if(selected!==null&&b.chips[selected]){const c=b.chips[selected];result.pins[selected].values.forEach((v,i)=>{const p=document.createElement("div");p.className="pin";p.style.borderLeft="4px solid "+stateColor(v);p.textContent="Pin "+(i+1)+(models[c.name].labels?.[i+1]?" "+models[c.name].labels[i+1]:"")+" · "+v;pins.append(p)})}else pins.textContent="Selecciona un integrado para consultar sus pines.";
}
for(const n of Object.keys(models))$("chip").add(new Option(n,n));
const gateGroup=document.createElement("optgroup");gateGroup.label="Puertas TTL y 74HC · todos los pines";for(const [n,s] of Object.entries(models))if(s.op!=="MSI"&&s.op!=="SEQ"&&!cmosNames.includes(n))gateGroup.append(new Option(n+" · "+s.op,"GATE:"+n));$("demo").append(gateGroup);
const cmosGroup=document.createElement("optgroup");cmosGroup.label="Puertas CMOS serie 4000";for(const n of cmosNames)cmosGroup.append(new Option(n+" · "+models[n].op,"CMOS:"+n));$("demo").append(cmosGroup);
for(const category of [...new Set(msiNames.map(n=>models[n].category))]){const group=document.createElement("optgroup");group.label=category;for(const n of msiNames.filter(n=>models[n].category===category))group.append(new Option(n+" · "+models[n].description,"MSI:"+n));$("demo").append(group)}const seqGroup=document.createElement("optgroup");seqGroup.label="Biestables y montajes secuenciales";for(const n of seqNames.filter(n=>models[n].category==="Biestables"))seqGroup.append(new Option(n+" · "+models[n].description,"SEQ:"+n));for(const cat of ["Contadores","Registros","Memorias","ASIC Tourdigital"]){const group=document.createElement("optgroup");group.label=cat;for(const n of seqNames.filter(n=>models[n].category===cat))group.append(new Option(n+" · "+models[n].description,"SEQ:"+n));$("demo").append(group)}for(const [k,l] of [["T","Biestable T (JK)"],["DIV2","Divisor por 2 (D)"],["SHIFT2","Registro de 2 bits"],["COUNT2","Contador asíncrono de 2 bits"]])seqGroup.append(new Option(l,k));$("demo").append(seqGroup);$("chip").value="74LS08";
for(const id of positions.keys()){const opt=document.createElement("option");opt.value=label(id);$("terminal-options").append(opt)}
$("board-zoom").onchange=applyZoom;window.addEventListener("resize",()=>{if($("board-zoom").value==="fit")applyZoom()});
$("terminal-go").onclick=()=>attempt(()=>searchTerminal());$("terminal-connect").onclick=()=>attempt(()=>searchTerminal(true));$("terminal-search").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();attempt(()=>searchTerminal())}};
$("clear-highlight").onclick=()=>{highlight=null;refreshBoard()};
$("scene-select").onchange=()=>attempt(()=>change({...b,scenario:$("scene-select").value},"Escenario cambiado"));
$("ttl-floating").onchange=()=>{b={...b,ttlFloatingHigh:$("ttl-floating").checked};previous={};paint()};
$("title").onchange=()=>attempt(()=>change({...b,title:$("title").value},"Nombre actualizado"));
$("demo").onchange=()=>attempt(()=>{if(!$("demo").value)return;selected=null;change(demo($("demo").value),"Ejemplo cargado; modifica las entradas para comprobarlo.");$("demo").value=""});
$("new").onclick=()=>attempt(()=>{selected=null;change(empty(),"Montaje nuevo")});
$("undo").onclick=()=>attempt(()=>{if(!history.length)return;stopClocks();for(const k of Object.keys(pressed))delete pressed[k];b=history.pop();highlight=null;resetScene();previous={};selected=null;first=null;analyzer.clear();paint();note("Operación deshecha.")});
$("addchip").onclick=()=>attempt(()=>{const next=addChip(b,$("chip").value,Number($("column").value)-1);selected=next.chips.length-1;change(next,"Integrado colocado.")});
$("move").onclick=()=>attempt(()=>{if(selected===null)return;const next={...b,chips:b.chips.map((c,i)=>i===selected?{...c,col:Number($("column").value)-1}:c)};change(next,"Integrado movido. Los cables permanecen en sus orificios.")});
$("remove").onclick=()=>attempt(()=>{if(selected===null)return;const next={...b,chips:b.chips.filter((_,i)=>i!==selected)};selected=null;change(next,"Integrado retirado.")});
$("tool").onchange=()=>{first=null;draw();note("Herramienta: "+($("tool").value==="resistor"?"resistencia":"cable"))};
$("cancel").onclick=()=>{first=null;draw();note("Conexión cancelada.")};$("labels").onchange=draw;
$("power").onclick=()=>attempt(()=>{b={...b,power:!b.power};if(!b.power){stopScene();stopClocks()}previous={};paint()});$("reset").onclick=()=>{stopScene();resetScene();stopClocks();for(const k of Object.keys(pressed))delete pressed[k];b={...b,inputs:{},external:{}};previous={};paint();note("Entradas a 0, expansor liberado y estados internos reiniciados.")};
$("save").onclick=()=>attempt(()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(b,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=(b.title.replace(/[^a-z0-9áéíóúñ_-]+/gi,"_")||"montaje")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$("open").onclick=()=>$("file").click();$("file").onchange=async()=>{try{const f=$("file").files[0];if(!f)return;if(f.size>1000000)throw Error("Archivo demasiado grande");const next=validate(JSON.parse(await f.text()));selected=null;change(next,"Montaje abierto.")}catch(e){note(e.message,true)}finally{$("file").value=""}};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){first=null;draw();note("Conexión cancelada.")}});
function updateSourceControls(){
 for(let i=1;i<=4;i++){const k="P"+i,x=$("source-"+k);if(x){x.setAttribute("aria-pressed",String(!!pressed[k]));x.textContent=k+(pressed[k]?" cerrado":" abierto")}}
 for(const k of ["CLK1","CLK2"]){const x=$("source-"+k),y=$("run-"+k);if(x){x.textContent=k+" = "+clocks[k];x.disabled=!!timers[k]||sceneTimer!==null||!b.power;y.disabled=!b.power;y.textContent=timers[k]?"Detener":"Arrancar";y.setAttribute("aria-pressed",String(!!timers[k]))}}
}
function release(k){if(pressed[k]){delete pressed[k];paint()}}
function press(k){if(!pressed[k]){pressed[k]=true;paint()}}
for(let i=1;i<=4;i++){const k="P"+i,bt=button(k+" abierto",()=>{});bt.id="source-"+k;
 bt.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();bt.setPointerCapture(e.pointerId);press(k)};bt.onpointerup=()=>release(k);bt.onpointercancel=()=>release(k);bt.onlostpointercapture=()=>release(k);
 bt.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();press(k)}};bt.onkeyup=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();release(k)}};bt.onblur=()=>release(k);$("buttons").append(bt)
}
function startClock(k){if(!b.power){note("Activa la alimentación para usar el reloj.",true);return}stopScene();timers[k]=setInterval(()=>{clocks[k]^=1;paint()},500/rates[k]);updateSourceControls()}
for(const k of ["CLK1","CLK2"]){const group=document.createElement("div");group.className="tools";const step=button(k+" = 0",()=>{clocks[k]^=1;paint()});step.id="source-"+k;const run=button("Arrancar",()=>{if(timers[k]){clearInterval(timers[k]);delete timers[k];updateSourceControls()}else startClock(k)});run.id="run-"+k;
 const hz=document.createElement("select");hz.setAttribute("aria-label","Frecuencia "+k);for(const v of [.25,.5,1,2,5,10])hz.add(new Option(v+" Hz",v));hz.value="1";hz.onchange=()=>{rates[k]=Number(hz.value);if(timers[k]){clearInterval(timers[k]);startClock(k)}};group.append(step,hz,run);$("clocks").append(group)}
window.addEventListener("blur",()=>{for(const k of Object.keys(pressed))release(k)});
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopScene();stopClocks();for(const k of Object.keys(pressed))delete pressed[k];paint()}});
try{const transfer=sessionStorage.getItem("karnaught.board.transfer");if(transfer){sessionStorage.removeItem("karnaught.board.transfer");b=validate(JSON.parse(transfer));note("Copia editable del montaje cargada.")}else b=demo("AND")}catch(e){b=empty();note(e.message,true)}resetScene();paint();
