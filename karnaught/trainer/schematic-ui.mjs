import {toBoard} from "./schematic-board.mjs";
import {empty,validate,run,truth,connect,disconnect,remove,add,fromKarnaugh,example,layout} from "./schematic-model.mjs";
const $=id=>document.getElementById(id);
let g=example("AND"),inputs={},history=[],source=null,selected=null,comparison=null,mode="",emphasis=null,geometry=null;
function applyZoom(){const stage=$("stage"),s=stage.querySelector("svg");if(!s||!geometry)return;const value=$("schema-zoom").value;s.style.width=(value==="fit"?Math.max(1,stage.clientWidth-2):geometry.width*Number(value))+"px";s.style.height="auto"}
function locate(id){const p=geometry?.positions.get(id),stage=$("stage"),s=stage.querySelector("svg");if(!p||!s)return;const scale=s.getBoundingClientRect().width/geometry.width;stage.scrollLeft=Math.max(0,(p.x+p.w/2)*scale-stage.clientWidth/2);stage.scrollTop=Math.max(0,(p.y+p.h/2)*scale-stage.clientHeight/2);const el=[...s.querySelectorAll("[data-node]")].find(e=>e.dataset.node===id);el?.focus({preventScroll:true})}
function optionsFor(select,entries){const old=select.value;select.replaceChildren();for(const [v,caption] of entries)select.add(new Option(caption,v));if(entries.some(([v])=>v===old))select.value=old;}
function updatePorts(){const n=g.nodes.find(n=>n.id===$("to-node").value);optionsFor($("to-port"),(n?.ins??[]).map((id,i)=>[String(i),"Entrada "+(i+1)+(id===null?" · libre":" · "+label(g.nodes.find(x=>x.id===id)))]));$("connect-nodes").disabled=!$("from-node").value||!n||!n.ins.length;$("disconnect-node").disabled=!n||n.ins[Number($("to-port").value)]==null;}
function updateConnectionTools(){optionsFor($("from-node"),g.nodes.filter(n=>n.type!=="OUTPUT").map(n=>[n.id,label(n)]));optionsFor($("to-node"),g.nodes.filter(n=>n.ins.length).map(n=>[n.id,label(n)]));updatePorts();}
function activeTruth(){const table=$("truth").querySelector("tbody");if(!table)return;const keys=validate(g).inputs,index=keys.reduce((i,k)=>i*2+(inputs[k]===1?1:0),0);for(const [i,row] of [...table.rows].entries()){row.classList.toggle("active-truth",i===index);row.setAttribute("aria-selected",String(i===index))}}
function note(t,bad=false){$("status").textContent=t;$("status").classList.toggle("error",bad)}
function attempt(fn){try{fn()}catch(e){note(e.message,true)}}
function change(next,msg){validate(next);history.push({g,comparison,mode});if(history.length>60)history.shift();g=next;comparison=null;mode="";source=null;selected=null;emphasis=null;paint();note(msg)}
function button(t,fn){const b=document.createElement("button");b.type="button";b.textContent=t;b.onclick=()=>attempt(fn);return b}
function svg(tag,attrs={},parent){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
function text(s,x,y,t,a={}){const e=svg("text",{x,y,"font-family":"Arial","font-size":12,fill:"#172331","pointer-events":"none",...a},s);e.textContent=t;return e}
function access(e,fn,t){e.setAttribute("role","button");e.setAttribute("tabindex","0");e.setAttribute("aria-label",t);e.onclick=()=>attempt(fn);e.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();attempt(fn)}}}
function color(v){return v===1?"#208a46":v===0?"#345c98":v==="X"?"#c78a25":"#a1a8b0"}
function label(n){return n.type==="INPUT"?n.name:n.type==="CONST"?String(n.value):n.type==="OUTPUT"?"Q":n.type+" · "+n.id}
function chooseFrom(id){source=source===id?null:id;emphasis=source;draw();note(source?"Origen seleccionado: "+label(g.nodes.find(n=>n.id===id))+". Selecciona una entrada.":"Conexión cancelada.")}
function chooseTo(id,i){if(source){change(connect(g,source,id,i),"Conexión establecida.");return}if(g.nodes.find(n=>n.id===id).ins[i]!==null)change(disconnect(g,id,i),"Conexión retirada.");else note("Selecciona primero una salida.")}
function draw(){
 const stage=$("stage");const left=stage.scrollLeft,top=stage.scrollTop;const focus=document.activeElement?.dataset?.focusKey;stage.replaceChildren();geometry=layout(g);const {positions,width,height}=geometry,r=run(g,inputs);
 const s=svg("svg",{viewBox:"0 0 "+width+" "+height,width,height,role:"group","aria-label":"Esquema de puertas lógicas"},stage);
 const pOut=n=>{const p=positions.get(n.id);return [p.x+p.w+12,p.y+p.h/2]};
 const pIn=(n,i)=>{const p=positions.get(n.id);return [p.x-12,p.y+(i+1)*p.h/(n.ins.length+1)]};
 const map=new Map(g.nodes.map(n=>[n.id,n]));
 // Fan-out branches share one labelled source; wires have no implicit connections at crossings.
 const lines=svg("g",{"pointer-events":"none"},s);for(const n of g.nodes)n.ins.forEach((id,i)=>{if(id===null)return;const [x,y]=pOut(map.get(id)),[xx,yy]=pIn(n,i);const mid=x+(xx-x)/2+(i%5-2)*3;svg("path",{d:"M"+x+" "+y+" H"+mid+" V"+yy+" H"+xx,stroke:color(r.values[id]),"stroke-width":emphasis===id?3.6:1.8,"stroke-linejoin":"round",fill:"none","data-from":id,"data-to":n.id},lines)});
 for(const n of g.nodes){
  const p=positions.get(n.id),{x,y,w,h}=p,mid=y+h/2,v=r.values[n.id],part=svg("g",{},s),iec=$("style").value==="IEC";
  const neg=["NOT","NAND","NOR","XNOR"].includes(n.type);
  const stroke=n.id===selected?"#e0a12a":"#263440";
  const attrs={fill:"#fff",stroke,"stroke-width":n.id===selected?2.8:1.5,class:"part"};
  let body;
  if(n.type==="INPUT"||n.type==="CONST"||n.type==="OUTPUT"){
   body=svg("rect",{x,y,width:w,height:h,rx:5,...attrs},part);text(part,x+w/2,mid+4,n.type==="INPUT"?n.name+" = "+v:n.type==="CONST"?String(n.value):"Q = "+v,{"text-anchor":"middle","font-size":15,"font-weight":"bold"});
  }else if(iec){
   body=svg("rect",{x,y,width:w,height:h,...attrs},part);
   text(part,x+w/2,mid+5,({AND:"&",NAND:"&",OR:"≥1",NOR:"≥1",NOT:"1",XOR:"=1",XNOR:"=1"})[n.type],{"text-anchor":"middle","font-size":19});
  }else{
   const a=x+7,b=x+w-7;
   let d;if(n.type==="NOT")d="M"+a+" "+y+" L"+b+" "+mid+" L"+a+" "+(y+h)+" Z";
   else if(n.type==="AND"||n.type==="NAND")d="M"+a+" "+y+" H"+(x+w/2)+" C"+b+" "+y+" "+b+" "+(y+h)+" "+(x+w/2)+" "+(y+h)+" H"+a+" Z";
   else d="M"+a+" "+y+" Q"+(x+w*.68)+" "+y+" "+b+" "+mid+" Q"+(x+w*.68)+" "+(y+h)+" "+a+" "+(y+h)+" Q"+(x+w*.28)+" "+mid+" "+a+" "+y+" Z";
   body=svg("path",{d,...attrs},part);
   if(n.type==="XOR"||n.type==="XNOR")svg("path",{d:"M"+x+" "+y+" Q"+(x+w*.28-7)+" "+mid+" "+x+" "+(y+h),fill:"none",stroke:"#263440","stroke-width":1.5,"pointer-events":"none"},part);
  }
  body.dataset.node=n.id;body.dataset.focusKey="node:"+n.id;access(body,()=>{selected=n.id;emphasis=n.id;paint(false);note("Seleccionado: "+label(n))},"Seleccionar "+label(n));
  if(!["INPUT","CONST","OUTPUT"].includes(n.type))text(part,x+w/2,y-7,n.type,{"text-anchor":"middle","font-size":10});
  n.ins.forEach((id,i)=>{const [px,py]=pIn(n,i);let end=x;if(!iec&&n.type!=="OUTPUT"){if(["OR","NOR","XOR","XNOR"].includes(n.type)){const t=(i+1)/(n.ins.length+1);end=x+7+(w*.28-7)*2*t*(1-t)}else end=x+7}
   svg("line",{x1:px,y1:py,x2:end,y2:py,stroke:color(id===null?"Z":r.values[id]),"stroke-width":1.7},part);
   const dot=svg("circle",{cx:px,cy:py,r:5,fill:id===null?"#fff":color(r.values[id]),stroke:"#546473","stroke-width":1.5,class:"terminal"},part);dot.dataset.focusKey="in:"+n.id+":"+i;access(dot,()=>chooseTo(n.id,i),label(n)+" entrada "+(i+1)+(id===null?", libre":", desde "+label(map.get(id))));
  });
  if(n.type!=="OUTPUT"){
   const [px,py]=pOut(n);let start=x+w;if(!iec&&!["INPUT","CONST"].includes(n.type))start=x+w-7;
   if(neg){svg("circle",{cx:start+4,cy:py,r:4,fill:"#fff",stroke:"#263440","stroke-width":1.5},part);start+=8}
   svg("line",{x1:start,y1:py,x2:px,y2:py,stroke:color(v),"stroke-width":1.7},part);const dot=svg("circle",{cx:px,cy:py,r:5,fill:color(v),stroke:source===n.id?"#e0a12a":"#546473","stroke-width":source===n.id?3:1.4,class:"terminal"},part);dot.dataset.focusKey="out:"+n.id;access(dot,()=>chooseFrom(n.id),"Salida de "+label(n)+" = "+v);
  }
 }
 applyZoom();stage.scrollLeft=left;stage.scrollTop=top;if(focus){const el=[...s.querySelectorAll("[data-focus-key]")].find(x=>x.dataset.focusKey===focus);el?.focus({preventScroll:true})}
}
function paint(refreshTruth=true){
 draw();const r=run(g,inputs),t=validate(g),sw=$("switches");
 if([...sw.children].map(b=>b.dataset.variable).join("")!==t.inputs.join("")){sw.replaceChildren();for(const k of t.inputs){const b=button("",()=>{inputs[k]=1-(inputs[k]||0);paint(false)});b.dataset.variable=k;sw.append(b)}}
 for(const b of sw.children){const k=b.dataset.variable;b.textContent=k+" = "+(inputs[k]||0);b.setAttribute("aria-pressed",String(!!inputs[k]))}
 $("out").textContent="Q = "+r.output;$("undo").disabled=!history.length;$("delete").disabled=!selected||g.nodes.find(n=>n.id===selected)?.type==="OUTPUT";$("back").disabled=!t.inputs.length;
 $("comparison").hidden=!comparison;if(comparison){$("compareinfo").textContent="Equivalencia verificada en todas las combinaciones ("+2**t.inputs.length+"). "+comparison.unspecified+" indiferentes completados con la solución simplificada. "+(comparison.exact?"Mínimo de Karnaugh demostrado.":"Mínimo no demostrado.");const count=x=>x.nodes.filter(n=>!["INPUT","OUTPUT","CONST"].includes(n.type)).length;$("counts").textContent="Canónico: "+count(comparison.canonical)+" puertas · Simplificado: "+count(comparison.simplified)+" puertas";$("simplified").setAttribute("aria-pressed",String(mode==="simplified"));$("canonical").setAttribute("aria-pressed",String(mode==="canonical"))}
 if(refreshTruth){const data=truth(g),table=document.createElement("table"),head=document.createElement("thead"),tr=document.createElement("tr");for(const v of [...data.inputs,"Q"]){const th=document.createElement("th");th.textContent=v;tr.append(th)}head.append(tr);table.append(head);const tbody=document.createElement("tbody");data.rows.forEach((q,i)=>{const row=document.createElement("tr");row.style.cursor="pointer";row.tabIndex=0;const apply=()=>{inputs=Object.fromEntries(data.inputs.map((k,j)=>[k,(i>>(data.inputs.length-j-1))&1]));paint(false)};row.onclick=apply;row.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();apply()}};for(const v of [...data.inputs.map((_,j)=>(i>>(data.inputs.length-j-1))&1),q]){const td=document.createElement("td");td.textContent=v;row.append(td)}tbody.append(row)});table.append(tbody);$("truth").replaceChildren(table)}
 activeTruth();if(refreshTruth)updateConnectionTools();
 const list=$("nodes");list.replaceChildren();for(const n of g.nodes){const row=document.createElement("div");row.className="node node-list"+(selected===n.id?" selected":"");const title=document.createElement("span");title.textContent=label(n)+(n.ins.length?" ← "+n.ins.map(id=>id===null?"—":label(t.map.get(id))).join(", "):"");row.append(title,button("Seleccionar",()=>{selected=n.id;emphasis=n.id;paint(false);locate(n.id);note("Seleccionado: "+label(n))}));list.append(row)}
}
$("schema-zoom").onchange=applyZoom;window.addEventListener("resize",()=>{if($("schema-zoom").value==="fit")applyZoom()});
$("to-node").onchange=updatePorts;$("to-port").onchange=updatePorts;
$("connect-nodes").onclick=()=>attempt(()=>change(connect(g,$("from-node").value,$("to-node").value,Number($("to-port").value)),"Conexión establecida."));
$("disconnect-node").onclick=()=>attempt(()=>change(disconnect(g,$("to-node").value,Number($("to-port").value)),"Conexión retirada."));
$("locate-node").onclick=()=>{selected=$("to-node").value;emphasis=selected;paint(false);locate(selected)};
$("clear-focus").onclick=()=>{source=null;selected=null;emphasis=null;paint(false)};
$("export-svg").onclick=()=>attempt(()=>{const s=$("stage").querySelector("svg").cloneNode(true);s.setAttribute("width",geometry.width);s.setAttribute("height",geometry.height);s.removeAttribute("style");s.querySelectorAll("[tabindex]").forEach(n=>n.removeAttribute("tabindex"));const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:"image/svg+xml;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="karnaught-esquema.svg";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$("type").onchange=()=>{const t=$("type").value;$("arity").disabled=["NOT","XOR","XNOR","INPUT","C0","C1"].includes(t);};
$("style").onchange=draw;$("new").onclick=()=>attempt(()=>change(empty(),"Esquema nuevo."));$("example").onchange=()=>attempt(()=>{if($("example").value)change(example($("example").value),"Ejemplo cargado.");$("example").value=""});
$("add").onclick=()=>attempt(()=>{const t=$("type").value;change(add(g,t==="C0"||t==="C1"?"CONST":t,t==="C0"?0:t==="C1"?1:Number($("arity").value)),"Componente añadido.")});
$("delete").onclick=()=>attempt(()=>change(remove(g,selected),"Componente retirado."));
$("cancel").onclick=()=>{source=null;emphasis=null;draw();note("Conexión cancelada.")};$("undo").onclick=()=>attempt(()=>{if(!history.length)return;({g,comparison,mode}=history.pop());source=null;selected=null;emphasis=null;paint();note("Operación deshecha.")});
for(const k of ["canonical","simplified"])$(k).onclick=()=>attempt(()=>{if(!comparison)return;g=comparison[k];mode=k;source=null;selected=null;emphasis=null;paint();note(k==="canonical"?"Forma canónica con los indiferentes completados.":"Circuito de la expresión simplificada.")});
$("save").onclick=()=>attempt(()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(g,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="karnaught-esquema.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
$("open").onclick=()=>$("file").click();$("file").onchange=async()=>{try{const f=$("file").files[0];if(!f)return;if(f.size>1000000)throw Error("Archivo demasiado grande");const next=JSON.parse(await f.text());change(next,"Esquema abierto.")}catch(e){note(e.message,true)}finally{$("file").value=""}};
$("send-board").onclick=()=>attempt(()=>{const b=toBoard(g,inputs);sessionStorage.setItem("karnaught.board.transfer",JSON.stringify(b));location.href="./board.html"});
$("back").onclick=()=>attempt(()=>{const t=truth(g);if(!t.inputs.length)throw Error("Se requiere al menos una variable");if(t.rows.some(v=>v!==0&&v!==1))throw Error("Completa las conexiones antes de enviar la tabla");sessionStorage.setItem("karnaught.truth.transfer",JSON.stringify(t));location.href="../"});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){source=null;emphasis=null;draw();note("Conexión cancelada.")}});
try{const raw=sessionStorage.getItem("karnaught.schematic.transfer");if(raw){sessionStorage.removeItem("karnaught.schematic.transfer");comparison=fromKarnaugh(JSON.parse(raw));g=comparison.simplified;mode="simplified";note("Circuito generado desde Karnaugh.")}else note("Ejemplo AND cargado.")}catch(e){note(e.message,true)}paint();
