import {parse,evaluate} from "./parser.mjs";
import {mountSimulation,mountBench} from "./simulation-ui.mjs";
import {fromOriginal} from "./board-model.mjs";
const $=id=>document.getElementById(id);
import {inspectOriginal,labels} from "./compatibility.mjs";
let auditResults=new Map(),auditing=false;
let catalog=[],cache=new Map(),active=null,model=null,raw="",original=null,expanded=false,request=0;
function color(c){return "#"+[c&255,(c>>8)&255,(c>>16)&255].map(n=>n.toString(16).padStart(2,"0")).join("")}
function chipName(id){return id>=7000&&id<8000?"74"+String(id-7000).padStart(2,"0"):"ID "+id}
function el(tag,attrs={},parent){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
function svgText(svg,x,y,t,attrs={}){const e=el("text",{x,y,"font-family":"Arial","font-size":13,...attrs},svg);e.textContent=t;return e}
function draw(){
 if(!model)return;const stage=$("stage");stage.replaceChildren();let loX=Infinity,loY=Infinity,hiX=-Infinity,hiY=-Infinity;function p(x,y){loX=Math.min(loX,x);loY=Math.min(loY,y);hiX=Math.max(hiX,x);hiY=Math.max(hiY,y)}
 for(const w of model.wires)for(let j=0;j<w.points.length;j+=2)p(w.points[j],w.points[j+1]);for(const c of model.chips){p(c.x-8,c.y-35);p(c.x+100,c.y+35)}for(const m of model.modules){p(m.x,m.y);p(m.x+m.w,m.y+m.h)}
 if(!Number.isFinite(loX)){p(0,0);p(500,300)}const x0=loX-30,y0=loY-30,W=Math.max(100,hiX-x0+30),H=Math.max(100,hiY-y0+30);
 const svg=el("svg",{viewBox:[x0,y0,W,H].join(" "),role:"img","aria-label":"Vista geométrica del montaje original"},stage);if(expanded){svg.style.width=Math.max(1000,W*1.6)+"px";svg.style.maxWidth="none"}
 for(const m of model.modules){el("rect",{x:m.x,y:m.y,width:m.w,height:m.h,rx:4,fill:m.type===0?"#edf0e9":"#e2e8f0",stroke:"#8392a2","stroke-dasharray":"4 3"},svg);svgText(svg,m.x+7,m.y+16,"Módulo "+m.id+" · tipo "+m.type,{fill:"#506070","font-size":11})}
 if($("wires").checked)for(const w of model.wires){let p=[];for(let j=0;j<w.points.length;j+=2)p.push(w.points[j]+","+w.points[j+1]);el("polyline",{points:p.join(" "),stroke:color(w.color),"stroke-width":2.4,"stroke-linejoin":"round","stroke-linecap":"round",fill:"none"},svg)}
 if($("chips").checked)for(const c of model.chips){el("rect",{x:c.x-7,y:c.y-18,width:88,height:36,rx:4,fill:"#262c32","fill-opacity":.88,stroke:"#0b1014"},svg);svgText(svg,c.x+37,c.y+4,chipName(c.id),{"text-anchor":"middle",fill:"#fff","font-weight":"bold"});el("circle",{cx:c.x,cy:c.y-10,r:2,fill:"#fff"},svg)}
 $("stats").textContent=model.wires.length+" cables · "+model.chips.length+" integrados · "+model.modules.length+" módulos explícitos";
}
async function unpack(e){if(typeof e.text==="string")return new TextEncoder().encode(e.text);const bytes=Uint8Array.from(atob(e.data),c=>c.charCodeAt(0));let out=bytes;if(e.method===8){if(!("DecompressionStream" in window))throw Error("Actualiza el navegador para descomprimir los ejemplos");const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));out=new Uint8Array(await new Response(stream).arrayBuffer())}else if(e.method!==0)throw Error("Compresión desconocida");if(out.length!==e.size)throw Error("Tamaño descomprimido incorrecto");return out}
async function load(key,index){const seq=++request;try{$("stats").textContent="Cargando montaje…";if(!cache.has(key)){const r=await fetch("examples/"+key+".json");if(!r.ok)throw Error("No se pudo cargar la tipología");cache.set(key,await r.json())}const e=cache.get(key)[index],bytes=await unpack(e);if(seq!==request)return;show(e,bytes);active=key+"/"+index;renderList()}catch(e){if(seq===request)fail(e)}}
function fail(e){model=null;mountSimulation(null);raw="";original=null;active=null;$("stage").replaceChildren();$("raw").textContent="";$("meta").textContent="";$("compatibility-detail").textContent="";$("name").textContent="Montaje no cargado";$("download").disabled=true;$("editboard").disabled=true;$("stats").textContent=e.message;renderList()}
function show(e,bytes){const t=new TextDecoder("windows-1252").decode(bytes);model=parse(t);raw=t;original=bytes;expanded=false;$("name").textContent=e.name.replace(/\.txt$/i,"").replace(/_/g," ");$("meta").textContent="Tourdigital "+model.version+" · "+e.source;$("raw").textContent=t;$("download").disabled=false;$("download").dataset.name=e.name;draw();mountSimulation(model);const compatibility=inspectOriginal(model,e.name);$("compatibility-detail").textContent=labels[compatibility.status]+" · "+compatibility.reason;try{fromOriginal(model,e.name);$("editboard").disabled=false;$("editboard").title="Abrir una copia editable"}catch(err){$("editboard").disabled=true;$("editboard").title=err.message}}
const normalize=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
async function auditCatalog(){
 if(auditing)return;auditing=true;$("audit").disabled=true;
 const status=$("audit-status"),counts={editable:0,partial:0,simulation:0,viewer:0},errors=[];
 auditResults=new Map();let total=0;
 try{
  for(const g of catalog){
   try{
    if(!cache.has(g.key)){const r=await fetch("examples/"+g.key+".json");if(!r.ok)throw Error("HTTP "+r.status);cache.set(g.key,await r.json())}
    const entries=cache.get(g.key);
    for(let i=0;i<entries.length;i++){
     try{const bytes=await unpack(entries[i]),m=parse(new TextDecoder("windows-1252").decode(bytes));const result=inspectOriginal(m,entries[i].name);auditResults.set(g.key+"/"+i,result);counts[result.status]++;total++}
     catch(err){errors.push(entries[i].name+": "+err.message)}
    }
   }catch(err){errors.push(g.label+": "+err.message)}
   status.textContent=total+" revisados · "+counts.editable+" editables · "+counts.simulation+" simulables · "+counts.partial+" parciales · "+counts.viewer+" solo visor";
   renderList();
  }
  if(errors.length)status.textContent+=" · "+errors.length+" errores de lectura: "+errors.join("; ");
 }finally{auditing=false;$("audit").disabled=false;$("compatibility-filter").disabled=false}
}
$("audit").onclick=auditCatalog;$("compatibility-filter").onchange=renderList;
function renderList(){const list=$("list");list.replaceChildren();let q=normalize($("query").value.trim());let selected=$("category").value;const compat=$("compatibility-filter").value;for(const g of catalog){if(selected&&g.key!==selected)continue;g.examples.forEach((e,i)=>{if(!normalize(e.name+" "+g.label).includes(q))return;const result=auditResults.get(g.key+"/"+i);if(compat&&result?.status!==compat)return;const b=document.createElement("button");b.type="button";b.textContent=e.name.replace(/\.txt$/,"")+" · "+e.version+(result?" · "+labels[result.status]:"");if(result)b.title=result.reason;b.setAttribute("aria-current",String(active===g.key+"/"+i));b.onclick=()=>load(g.key,i);list.append(b)})}if(!list.children.length)list.textContent="No hay ejemplos que coincidan."}
$("category").onchange=renderList;$("query").oninput=renderList;$("zoom").onclick=()=>{expanded=!expanded;draw()};$("wires").onchange=draw;$("chips").onchange=draw;
$("file").onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.value="";const seq=++request;try{if(f.size>2e6)throw Error("Archivo demasiado grande");const bytes=new Uint8Array(await f.arrayBuffer());if(seq!==request)return;show({name:f.name,source:"Archivo local"},bytes);active=null;renderList()}catch(err){if(seq===request)fail(err)}};
$("editboard").onclick=()=>{try{const b=fromOriginal(model,$("name").textContent);sessionStorage.setItem("karnaught.board.transfer",JSON.stringify(b));location.href="./board.html"}catch(e){$("stats").textContent=e.message}};
$("download").onclick=()=>{if(!original)return;const u=URL.createObjectURL(new Blob([original],{type:"text/plain"})),a=document.createElement("a");a.href=u;a.download=$("download").dataset.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
const bit=[0,0,0];function logic(){const type=$("gate").value,n=type==="NOT"?1:type==="MUX"?3:2,y=evaluate(type,...bit),box=$("switches");box.replaceChildren();for(let i=0;i<n;i++){const b=document.createElement("button");b.textContent=["A","B","S"][i]+" = "+bit[i];b.setAttribute("aria-pressed",String(!!bit[i]));b.onclick=()=>{bit[i]^=1;logic()};box.append(b)}$("result").textContent="Q = "+y;const svg=$("logic");svg.replaceChildren();const neg=["NOT","NAND","NOR","XNOR"].includes(type);for(let i=0;i<n;i++){let p=50+(i-(n-1)/2)*22;svgText(svg,10,p+4,["A","B","S"][i]+" "+bit[i],{fill:"#172331"});el("line",{x1:45,y1:p,x2:100,y2:p,stroke:bit[i]?"#159343":"#777","stroke-width":2},svg)}el("rect",{x:100,y:18,width:65,height:64,fill:"#fff",stroke:"#222","stroke-width":1.5},svg);svgText(svg,132,54,({AND:"&",NAND:"&",OR:"≥1",NOR:"≥1",NOT:"1",XOR:"=1",XNOR:"=1",MUX:"MUX"})[type],{"text-anchor":"middle","font-size":18});if(neg)el("circle",{cx:170,cy:50,r:5,fill:"white",stroke:"#222"},svg);el("line",{x1:neg?175:165,y1:50,x2:230,y2:50,stroke:y?"#159343":"#777","stroke-width":2},svg);el("circle",{cx:242,cy:50,r:9,fill:y?"#27ad52":"#c3cad0",stroke:"#566"},svg);svgText(svg,258,54,"Q")}
$("gate").onchange=logic;logic();mountBench();
async function init(){try{const r=await fetch("catalog.json");if(!r.ok)throw Error("Catálogo no disponible");catalog=await r.json();$("total").textContent=catalog.reduce((s,g)=>s+g.examples.length,0)+" montajes originales · "+catalog.length+" tipologías";$("category").add(new Option("Todas las tipologías",""));for(const g of catalog)$("category").add(new Option(g.label+" ("+g.examples.length+")",g.key));$("category").value="PuertasBasicas";renderList();await load("PuertasBasicas",0)}catch(e){fail(e)}}init();
