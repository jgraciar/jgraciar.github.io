import {models} from "./digital-engine.mjs";
import {empty,validate,boardCompile,boardRun,addChip,addWire,demo,pinHole,terminal} from "./board-model.mjs";
const $=id=>document.getElementById(id);
let b=empty(),history=[],selected=null,first=null,previous={},result=null,network=null;
function note(t,bad=false){$("status").textContent=t;$("status").classList.toggle("error",bad)}
function change(next,msg){validate(next);history.push(b);if(history.length>60)history.shift();b=next;previous={};first=null;paint();note(msg)}
function attempt(fn){try{fn()}catch(e){note(e.message,true)}}
function button(text,fn){const x=document.createElement("button");x.type="button";x.textContent=text;x.onclick=()=>attempt(fn);return x}
function svg(tag,attrs={},parent){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
function text(s,x,y,t,a={}){const e=svg("text",{x,y,"font-family":"Arial","font-size":11,fill:"#28323d",...a},s);e.textContent=t;return e}
const W=1300,H=405,X=68,DX=19;
const positions=new Map();
for(let c=0;c<64;c++)for(let r=0;r<5;r++){positions.set("U"+c+"."+r,[X+DX*c,115+r*16]);positions.set("L"+c+"."+r,[X+DX*c,221+r*16])}
for(let r=0;r<4;r++)for(let c=0;c<60;c++)positions.set("R"+r+"."+c,[X+38+DX*c,[76,92,309,325][r]]);
positions.set("VCC",[26,76]);positions.set("GND",[26,92]);
for(let i=1;i<=16;i++)positions.set("S"+i,[X+(i-1)*76,365]);
for(let i=1;i<=18;i++)positions.set("LED"+i,[X+(i-1)*69,36]);
function state(id){const net=terminal(id);if(net==="VCC")return b.power?1:"Z";if(net==="GND")return b.power?0:"Z";return result?.values[network?.find(net)]??"Z"}
function stateColor(v){return v===1?"#22954a":v===0?"#334e7d":v==="X"?"#d18a1c":"#a1a8b0"}
function choose(id){attempt(()=>{if(!first){first=id;draw();note("Origen: "+label(id)+". Selecciona el destino.");return}if(first===id){first=null;draw();note("Conexión cancelada.");return}const origin=first;change(addWire(b,origin,id,$("color").value),"Cable conectado: "+label(origin)+" ↔ "+label(id))})}
function label(id){const m=/^([UL])(\d+)\.(\d)$/.exec(id);if(m)return (m[1]==="U"?"ABCDE":"FGHIJ")[+m[3]]+(+m[2]+1);const r=/^R(\d)\.(\d+)$/.exec(id);return r?"Raíl "+(+r[1]+1)+" · "+(+r[2]+1):id}
function access(e,fn,label){e.setAttribute("tabindex","0");e.setAttribute("role","button");e.setAttribute("aria-label",label);e.onclick=fn;e.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();fn()}}}
function draw(){
 const stage=$("stage");stage.replaceChildren();const s=svg("svg",{viewBox:"0 0 "+W+" "+H,role:"group","aria-label":"Protoboard de 64 columnas"},stage);
 svg("rect",{x:5,y:52,width:1290,height:292,rx:10,fill:"#e9e7df",stroke:"#b1b2ac"},s);
 svg("rect",{x:49,y:188,width:1230,height:30,fill:"#c9c7bc",rx:3},s);
 for(let c=0;c<64;c++){const x=X+c*DX;svg("line",{x1:x,y1:115,x2:x,y2:179,stroke:"#d6d4ca","stroke-width":8},s);svg("line",{x1:x,y1:221,x2:x,y2:285,stroke:"#d6d4ca","stroke-width":8},s);if(c===0||(c+1)%5===0||c===63){text(s,x,106,c+1,{"text-anchor":"middle","font-size":9});text(s,x,300,c+1,{"text-anchor":"middle","font-size":9})}}
 for(let r=0;r<4;r++){const y=[76,92,309,325][r];svg("line",{x1:106,y1:y,x2:1227,y2:y,stroke:r%2?"#637a9e":"#c26c6a","stroke-opacity":.55,"stroke-width":8},s);text(s,51,y+3,"R"+(r+1),{"text-anchor":"end","font-size":9})}
 for(let r=0;r<5;r++){text(s,48,119+r*16,"ABCDE"[r],{"text-anchor":"end"});text(s,48,225+r*16,"FGHIJ"[r],{"text-anchor":"end"})}
 text(s,26,63,"+5 V",{"text-anchor":"middle","font-size":9});text(s,26,106,"GND",{"text-anchor":"middle","font-size":9});
 const wires=svg("g",{"pointer-events":"none"},s);b.wires.forEach((w,i)=>{let [x,y]=positions.get(w.a),[xx,yy]=positions.get(w.b);let mid=(y+yy)/2+(i%5-2)*4;svg("polyline",{points:[[x,y],[x,mid],[xx,mid],[xx,yy]].map(a=>a.join(",")).join(" "),fill:"none",stroke:w.color,"stroke-width":3,"stroke-linecap":"round","stroke-linejoin":"round",opacity:.8},wires)});
 b.chips.forEach((c,i)=>{
  const spec=models[c.name],left=X+c.col*DX-8,width=(spec.vcc/2-1)*DX+16;
  const g=svg("g",{},s);
  for(let p=1;p<=spec.vcc;p++){const id=pinHole(c,p),[x,y]=positions.get(id);const upper=id.startsWith("U");svg("line",{x1:x,y1:y,x2:x,y2:upper?191:215,stroke:"#737c83","stroke-width":5},g)}
  const body=svg("rect",{x:left,y:187,width,height:33,rx:3,fill:"#26323d",stroke:i===selected?"#f3a629":"#101b25","stroke-width":i===selected?3:1,class:"part"},g);
  access(body,()=>{selected=i;$("column").value=c.col+1;$("chip").value=c.name;paint(false);note("Seleccionado U"+(i+1)+" · "+c.name)},"Seleccionar U"+(i+1)+" "+c.name);
  svg("path",{d:"M"+left+" 198 q 10 5 0 11",fill:"none",stroke:"#ced6df","stroke-width":1.5,"pointer-events":"none"},g);
  text(g,left+width/2,207,c.name,{"text-anchor":"middle",fill:"#fff","font-weight":"bold","pointer-events":"none","font-size":12});
  if($("labels").checked)for(let p=1;p<=spec.vcc;p++){const id=pinHole(c,p),[x,y]=positions.get(id);text(g,x,id.startsWith("U")?183:232,p,{"text-anchor":"middle","font-size":8,fill:stateColor(state(id)),"pointer-events":"none"})}
 });
 for(const [id,[x,y]] of positions){
  const peripheral=/^(S|LED|VCC|GND)/.test(id),v=state(id);
  const c=svg("circle",{cx:x,cy:y,r:peripheral?7:4.5,fill:id.startsWith("LED")?stateColor(v):id.startsWith("S")?(b.inputs[id]?"#159344":"#3d4c61"):id==="VCC"?"#d14538":id==="GND"?"#303944":v==="Z"?"#5c6268":stateColor(v),stroke:first===id?"#f4af12":"#ffffff","stroke-width":first===id?3:1,class:"hole"},s);
  access(c,()=>choose(id),label(id)+" · "+v);const title=svg("title",{},c);title.textContent=label(id)+" · "+v;
  if(id.startsWith("S"))text(s,x,y+17,id,{"text-anchor":"middle","font-size":10,"pointer-events":"none"});
  if(id.startsWith("LED"))text(s,x,y-12,id,{"text-anchor":"middle","font-size":10,"pointer-events":"none"});
 }
}
function paint(recalc=true){
 if(recalc){network=boardCompile(b);result=boardRun(b,previous);previous=result.outputs}
 $("title").value=b.title;$("power").textContent="Alimentación: "+(b.power?"ON":"OFF");$("power").setAttribute("aria-pressed",String(b.power));$("undo").disabled=!history.length;$("move").disabled=selected===null;$("remove").disabled=selected===null;
 draw();const sw=$("switches");sw.replaceChildren();for(let i=1;i<=16;i++){const k="S"+i;const bt=button(k+" = "+(b.inputs[k]||0),()=>{b={...b,inputs:{...b.inputs,[k]:1-(b.inputs[k]||0)}};paint()});bt.setAttribute("aria-pressed",String(!!b.inputs[k]));sw.append(bt)}
 const leds=$("leds");leds.replaceChildren();for(let i=1;i<=18;i++){const k="LED"+i,v=result.leds[k]??"Z";const span=document.createElement("span");span.style.cssText="padding:5px 8px;border:1px solid #b1bac6;border-radius:14px";const dot=document.createElement("span");dot.className="swatch";dot.style.background=stateColor(v);span.append(dot,k+" "+v);leds.append(span)}
 const wires=$("wires");wires.replaceChildren();b.wires.forEach((w,i)=>{const row=document.createElement("div");row.className="list-row";const title=document.createElement("span"),swatch=document.createElement("span");swatch.className="swatch";swatch.style.background=w.color;title.append(swatch,label(w.a)+" ↔ "+label(w.b));row.append(title,button("Eliminar",()=>change({...b,wires:b.wires.filter((_,j)=>j!==i)},"Cable eliminado")));wires.append(row)});if(!b.wires.length)wires.textContent="Sin cables.";
 const warnings=$("warnings");warnings.replaceChildren();if(result.warnings.length){const ul=document.createElement("ul");for(const w of result.warnings){const li=document.createElement("li");li.textContent=w;ul.append(li)}warnings.append(ul)}else warnings.textContent="Sin avisos de red detectados.";
 const pins=$("pins");pins.replaceChildren();if(selected!==null&&b.chips[selected]){const c=b.chips[selected];result.pins[selected].values.forEach((v,i)=>{const p=document.createElement("div");p.className="pin";p.style.borderLeft="4px solid "+stateColor(v);p.textContent="Pin "+(i+1)+" · "+v;pins.append(p)})}else pins.textContent="Selecciona un integrado para consultar sus pines.";
}
for(const n of Object.keys(models))$("chip").add(new Option(n,n));$("chip").value="74LS08";
$("title").onchange=()=>attempt(()=>change({...b,title:$("title").value},"Nombre actualizado"));
$("demo").onchange=()=>attempt(()=>{if(!$("demo").value)return;selected=null;change(demo($("demo").value),"Ejemplo cargado; modifica las entradas para comprobarlo.");$("demo").value=""});
$("new").onclick=()=>attempt(()=>{selected=null;change(empty(),"Montaje nuevo")});
$("undo").onclick=()=>attempt(()=>{if(!history.length)return;b=history.pop();previous={};selected=null;first=null;paint();note("Operación deshecha.")});
$("addchip").onclick=()=>attempt(()=>{const next=addChip(b,$("chip").value,Number($("column").value)-1);selected=next.chips.length-1;change(next,"Integrado colocado.")});
$("move").onclick=()=>attempt(()=>{if(selected===null)return;const next={...b,chips:b.chips.map((c,i)=>i===selected?{...c,col:Number($("column").value)-1}:c)};change(next,"Integrado movido. Los cables permanecen en sus orificios.")});
$("remove").onclick=()=>attempt(()=>{if(selected===null)return;const next={...b,chips:b.chips.filter((_,i)=>i!==selected)};selected=null;change(next,"Integrado retirado.")});
$("cancel").onclick=()=>{first=null;draw();note("Conexión cancelada.")};$("labels").onchange=draw;
$("power").onclick=()=>attempt(()=>{b={...b,power:!b.power};previous={};paint()});$("reset").onclick=()=>{b={...b,inputs:{}};previous={};paint();note("Entradas a 0 y estados internos reiniciados.")};
$("save").onclick=()=>attempt(()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(b,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=(b.title.replace(/[^a-z0-9áéíóúñ_-]+/gi,"_")||"montaje")+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$("open").onclick=()=>$("file").click();$("file").onchange=async()=>{try{const f=$("file").files[0];if(!f)return;if(f.size>1000000)throw Error("Archivo demasiado grande");const next=validate(JSON.parse(await f.text()));selected=null;change(next,"Montaje abierto.")}catch(e){note(e.message,true)}finally{$("file").value=""}};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){first=null;draw();note("Conexión cancelada.")}});
try{const transfer=sessionStorage.getItem("karnaught.board.transfer");if(transfer){sessionStorage.removeItem("karnaught.board.transfer");b=validate(JSON.parse(transfer));note("Copia editable del montaje original cargada.")}else b=demo("AND")}catch(e){b=empty();note(e.message,true)}paint();
