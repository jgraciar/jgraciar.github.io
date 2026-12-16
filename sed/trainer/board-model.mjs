// Modelo editable de protoboard. Los identificadores de orificio conservan la fila física;
// cinco orificios verticales de cada columna y cada lado comparten la misma red.
import {models,msiNames,seqNames,cmosNames,originalModels,socket,compile,simulate} from "./digital-engine.mjs";
export const FORMAT="karnaught-board-1";
export const COLS=64;
export const palette=["#1671b9","#d23a3a","#158348","#7843a3","#c27616","#293540","#087d87"];
export const empty=()=>({format:FORMAT,title:"Montaje nuevo",chips:[],wires:[],resistors:[],inputs:{},power:true});
export function terminal(id){
 if(typeof id!=="string")throw Error("Terminal no válido");
 let m=/^([UL])(0|[1-9]\d?)\.([0-4])$/.exec(id);
 if(m&&+m[2]<COLS)return m[1]+Number(m[2]);
 m=/^R([0-3])\.(0|[1-9]\d?)$/.exec(id);
 if(m&&+m[2]<60)return "R"+m[1];
 if(/^(VCC|GND|S(?:[1-9]|1[0-6])|LED(?:[1-9]|1[0-8])|P[1-4][AB]|CLK[12]|EXP(?:[1-9]|1[0-8])|DISP(?:[23])?(?:[a-gp]|COM))$/.test(id))return id;
 throw Error("Terminal no reconocido: "+id);
}
export function pinHole(c,p){
 const s=models[c.name];if(!s||!Number.isInteger(p)||p<1||p>(s.size??s.vcc))throw Error("Pin no válido");
 const size=s.size??s.vcc,half=size/2;return p<=half?"L"+(c.col+p-1)+".0":"U"+(c.col+size-p)+".4";
}
export function validate(b){
 if(!b||b.format!==FORMAT||typeof b.title!=="string"||b.title.length>200||!Array.isArray(b.chips)||!Array.isArray(b.wires)||!b.inputs||Array.isArray(b.inputs)||typeof b.inputs!=="object"||typeof b.power!=="boolean")throw Error("Formato de montaje no válido");
 if(b.chips.length>9||b.wires.length>300)throw Error("Límite de integrados o cables superado");
 const occupied=new Set();
 for(const c of b.chips){
  if(!c||!Object.hasOwn(models,c.name)||!Number.isInteger(c.col)||c.col<0||c.col+(models[c.name].size??models[c.name].vcc)/2>COLS)throw Error("Integrado o posición no válida");
  for(let k=c.col;k<c.col+(models[c.name].size??models[c.name].vcc)/2;k++){if(occupied.has(k))throw Error("Dos integrados ocupan las mismas columnas");occupied.add(k)}
 }
 for(const w of b.wires){if(!w||!/^#[0-9a-f]{6}$/i.test(w.color))throw Error("Color de cable no válido");terminal(w.a);terminal(w.b);if(w.a===w.b)throw Error("Cable con extremos idénticos")}
 if(b.resistors!==undefined&&(!Array.isArray(b.resistors)||b.resistors.length>100))throw Error("Lista de resistencias no válida");
 for(const r of b.resistors??[]){if(!r||!Number.isInteger(r.ohms)||r.ohms<100||r.ohms>1000000||terminal(r.a)===terminal(r.b))throw Error("Resistencia no válida o extremos en la misma red interna");}
 if(b.external!==undefined&&(!b.external||typeof b.external!=="object"||Array.isArray(b.external)||Object.entries(b.external).some(([k,v])=>!/^EXP(?:[1-9]|1[0-8])$/.test(k)||![0,1,"Z"].includes(v))))throw Error("Estado de expansor no válido");
 if(b.scenario!==undefined&&!["none","tank","traffic"].includes(b.scenario))throw Error("Escenario no válido");
 if(b.ttlFloatingHigh!==undefined&&typeof b.ttlFloatingHigh!=="boolean")throw Error("Opción TTL no válida");
 for(const [k,v] of Object.entries(b.inputs))if(!/^S(?:[1-9]|1[0-6])$/.test(k)||![0,1].includes(v))throw Error("Estado de entrada no válido");
 return b;
}
export function boardCompile(b,pressed={}){validate(b);return compile({version:"karnaught-board",chips:b.chips.map(c=>({name:c.name,col:c.col})),wires:b.wires.map(w=>({endpoints:[terminal(w.a),terminal(w.b)]})),resistors:(b.resistors??[]).map(r=>({a:terminal(r.a),b:terminal(r.b),ohms:r.ohms})),closedContacts:[1,2,3,4].filter(i=>pressed["P"+i]).map(i=>["P"+i+"A","P"+i+"B"])})}
export function boardRun(b,previous={},signals={}){return simulate(boardCompile(b,signals.pressed),{power:b.power,inputs:b.inputs,previous,clocks:signals.clocks,external:{...b.external,...signals.external},ttlFloatingHigh:!!b.ttlFloatingHigh})}
export function addResistor(b,a,z,ohms){return validate({...b,resistors:[...(b.resistors??[]),{a,b:z,ohms}]})}
export function addChip(b,name,col){return validate({...b,chips:[...b.chips,{name,col}]})}
export function addWire(b,a,z,color){if(a===z)throw Error("Selecciona dos orificios distintos");if(b.wires.some(w=>w.a===a&&w.b===z||w.a===z&&w.b===a))throw Error("Ya existe ese cable");return validate({...b,wires:[...b.wires,{a,b:z,color}]})}
export function originalHole(n){
 if(n>=344&&n<=663)return "U"+Math.floor((n-344)/5)+"."+((n-344)%5);
 if(n>=664&&n<=978)return "L"+Math.floor((n-664)/5)+"."+((n-664)%5);
 if(n>=99&&n<=338)return "R"+Math.floor((n-99)/60)+"."+((n-99)%60);
 const k=socket(n);terminal(k);return k;
}
// Reconstrucción geométrica del formato 0.9.7 a partir de los tres originales archivados.
// Se admiten únicamente los patrones de terminales observados.
export function fromOriginal097(m,title="Montaje Tourdigital"){
 const b=empty();b.title=title.slice(0,200);
 const boards=m.modules.filter(x=>x.type===0);
 if(boards.length!==1||boards[0].w!==877||boards[0].h!==276)throw Error("0.9.7: protoboard no reconocida");
 const board=boards[0],mods=new Map(m.modules.map(x=>[x.id,x]));
 if(mods.size!==m.modules.length)throw Error("0.9.7: identificadores de módulo duplicados");
 const switches=m.modules.filter(x=>x.type===1),leds=m.modules.filter(x=>x.type===3),displays=m.modules.filter(x=>x.type===6);
 if(switches.length>2||leds.length>2||displays.length>1)throw Error("0.9.7: número de periféricos no compatible");
 const common=new Map(),usedCommon=new Set();
 const requireCommon=(mod,kind,level)=>{const k="@"+mod.id+":"+kind;common.set(k,level);return k};
 const grid=(value,offset,step,count)=>{const i=Math.round((value-offset)/step);return i>=0&&i<count&&Math.abs(value-offset-i*step)<=1?i:-1};
 const near=(a,b)=>Math.abs(a-b)<=1;
 function port(id,x,y){
  const mod=mods.get(id);if(!mod)throw Error("0.9.7: módulo de conexión inexistente "+id);
  x-=mod.x;y-=mod.y;
  if(mod.type===0){
   const col=grid(x,53,13,64);
   for(const [side,start] of [["U",66],["L",170]]){const row=grid(y,start,13,5);if(col>=0&&row>=0)return side+col+"."+row}
   const rcol=grid(x,53,13,60),rail=[14,27,248,261].findIndex(v=>near(y,v));
   if(rcol>=0&&rail>=0)return "R"+rail+"."+rcol;
  }
  if(mod.type===4&&near(x,61)){
   if(grid(y,14,13,4)>=0)return "VCC";
   if(grid(y,74,13,4)>=0)return "GND";
  }
  if(mod.type===1&&mod.w===206&&mod.h===81){
   if(near(x,15)&&near(y,11))return requireCommon(mod,"vcc","VCC");
   if(near(x,15)&&near(y,69))return requireCommon(mod,"gnd","GND");
   const i=grid(x,56,19,8);
   if(i>=0&&(near(y,11)||near(y,24))){requireCommon(mod,"vcc","VCC");requireCommon(mod,"gnd","GND");return "S"+(1+i+8*switches.indexOf(mod))}
  }
  if(mod.type===3&&mod.w===203&&mod.h===58){
   if(near(x,11)&&near(y,37))return requireCommon(mod,"common","GND");
   const i=grid(x,46,20,8);
   if(i>=0&&near(y,44)){requireCommon(mod,"common","GND");return "LED"+(1+i+8*leds.indexOf(mod))}
  }
  if(mod.type===6&&mod.w===449&&mod.h===130){
   if(near(x,16)&&near(y,27))return requireCommon(mod,"common","VCC");
   for(const [digit,start] of [[1,349],[2,245]]){
    const i=grid(x,start,13,8);
    if(i>=0&&near(y,123)){requireCommon(mod,"common","VCC");usedCommon.add(digit);return displayTerminal(digit,"abcdefgp"[i])}
   }
  }
  throw Error("0.9.7: terminal no identificado en módulo "+id+" (tipo "+mod.type+", "+x+", "+y+")");
 }
 b.chips=m.chips.map(c=>{
  const name=originalModels[c.id],spec=models[name],col=grid(c.x+6-board.x,53,13,64);
  if(!spec||c.module!==board.id||c.pins!==(spec.size??spec.vcc)||col<0||!near(c.y-board.y,118))throw Error("0.9.7: integrado o posición no reconocidos "+c.id);
  return {name,col};
 });
 const wires=m.wires.map(w=>{
  if(w.endpoints.length!==4||w.points.length!==12||w.endpoints[0]!==0||w.endpoints[2]!==0)throw Error("0.9.7: formato de extremo no reconocido");
  return {a:port(w.endpoints[1],w.points[0],w.points[1]),b:port(w.endpoints[3],w.points[10],w.points[11]),color:"#"+[w.color&255,(w.color>>8)&255,(w.color>>16)&255].map(n=>n.toString(16).padStart(2,"0")).join("")};
 });
 const parents=new Map();
 function find(k){if(!parents.has(k))parents.set(k,k);let a=k;while(parents.get(a)!==a)a=parents.get(a);return a}
 const net=k=>k.startsWith("@")?k:terminal(k);
 for(const w of wires)parents.set(find(net(w.a)),find(net(w.b)));
 if(find("VCC")===find("GND"))throw Error("0.9.7: conflicto de alimentación");
 for(const [k,level] of common)if(find(k)!==find(level))throw Error("0.9.7: común sin alimentación compatible: "+k);
 const seen=new Set();
 for(const w of wires){
  const a=common.get(w.a)??w.a,z=common.get(w.b)??w.b,key=[a,z].sort().join("|");
  if(a!==z&&!seen.has(key)){seen.add(key);b.wires.push({a,b:z,color:w.color})}
 }
 for(const digit of usedCommon)b.wires.push({a:"VCC",b:displayTerminal(digit,"COM"),color:palette[1]});
 return validate(b);
}

export function fromOriginal(m,title="Montaje Tourdigital"){
 if(m.version==="0.9.7")return fromOriginal097(m,title);
 if(m.version!=="0.9.5")throw Error("Edición de originales 0.9.7 aún no disponible");
 const b=empty();b.title=title.slice(0,200);
 b.chips=m.chips.map(c=>{const name=originalModels[c.id];if(!name||c.y!==306||Math.abs(c.x+6-49-13*Math.round((c.x+6-49)/13))>2)throw Error("Integrado o posición original todavía sin modelo: "+c.id);return{name,col:Math.round((c.x+6-49)/13)}});
 b.wires=m.wires.map(w=>{const [a,z]=w.endpoints.map(originalHole);const color="#"+[w.color&255,(w.color>>8)&255,(w.color>>16)&255].map(n=>n.toString(16).padStart(2,"0")).join("");return{a,b:z,color}});
 const ports=new Set(b.wires.flatMap(w=>[w.a,w.b]));
 if(m.chips.some(c=>c.id===7076)&&m.chips.some(c=>c.id===7004)&&["EXP11","EXP13","EXP15"].every(k=>ports.has(k))){b.scenario="tank";b.ttlFloatingHigh=true;}
 else if(m.chips.some(c=>c.id===7804)&&["EXP6","EXP7","EXP8","EXP9","EXP12","EXP13","EXP14"].every(k=>ports.has(k)))b.scenario="traffic";
 // Completar las referencias de los visualizadores integrados del entrenador original.
 for(const d of [1,2,3]){const prefix="DISP"+(d===1?"":d);if(b.wires.some(w=>[w.a,w.b].some(k=>new RegExp("^"+prefix+"[a-gp]$").test(k))))b.wires.push({a:"VCC",b:prefix+"COM",color:palette[1]})}
 validate(b);return b;
}
// Display virtual: común y siete segmentos accesibles como terminales independientes.
// Sin carga analógica; Z en una salida de colector abierto se interpreta como apagado.
// Se mantiene DISP sin número para abrir todos los montajes anteriores.
export function displayTerminal(digit,segment){
 if(![1,2,3].includes(digit)||!["a","b","c","d","e","f","g","p","COM"].includes(segment))throw Error("Terminal de visualizador no válido");
 return "DISP"+(digit===1?"":digit)+segment;
}
export function displayState(common,segments){return segments.map(v=>common==="X"||v==="X"?"X":common==="Z"||v==="Z"?0:+(v!==common))}
export function demo(kind="AND"){
 if(kind.startsWith("GATE:")){
  const name=kind.slice(5),s=models[name];if(!s||s.op==="MSI"||s.op==="SEQ")throw Error("Puerta no reconocida");
  let b=addChip(empty(),name,10);b.title=name+" · "+s.op+" · todas las puertas";
  const p=n=>pinHole(b.chips[0],n),wire=(a,z,c=palette[0])=>{b=addWire(b,a,z,c)};wire("VCC",p(s.vcc),palette[1]);wire("GND",p(s.gnd),palette[5]);
  let j=0;for(const [i,g] of s.pins.entries()){for(const n of g.slice(0,-1))wire("S"+(++j),p(n));wire(p(g.at(-1)),"LED"+(i+1),palette[2])}return b;
 }
 if(kind.startsWith("CMOS:")){
  const name=kind.slice(5);if(!cmosNames.includes(name))throw Error("Ejemplo CMOS desconocido");
  const s=models[name];let b=addChip(empty(),name,10);b.title=name+" · "+s.op;
  const pin=p=>pinHole(b.chips[0],p);const wire=(a,z,c=palette[0])=>{b=addWire(b,a,z,c)};
  wire("VCC",pin(s.vcc),palette[1]);wire("GND",pin(s.gnd),palette[5]);
  // Conectar todas las entradas, incluidas las puertas no observadas, a niveles definidos.
  const inputs=s.pins[0].length-1;
  s.pins.forEach((g,i)=>{g.slice(0,-1).forEach((p,j)=>wire(i===0?"S"+(j+1):"GND",pin(p)));wire(pin(g.at(-1)),"LED"+(i+1),palette[2])});
  return b;
 }

 if(kind==="COUNTDISPLAY2"||kind==="COUNTDISPLAY3"){
  const digits=kind==="COUNTDISPLAY2"?2:3;
  let b=empty();b.title="Contador decimal de "+digits+" cifras con 74LS160 y 74LS47";
  for(let i=0;i<digits;i++){b=addChip(b,"74LS160",i*10);b=addChip(b,"74LS47",30+i*10)}
  const pin=(i,p)=>pinHole(b.chips[i],p);const wire=(a,z,c=palette[0])=>{b=addWire(b,a,z,c)};
  b.chips.forEach((c,i)=>{wire("VCC",pin(i,16),palette[1]);wire("GND",pin(i,8),palette[5])});
  const dec=models["74LS47"];
  for(let i=0;i<digits;i++){
   const counter=2*i,decoder=counter+1;
   wire("S1",pin(counter,1));wire("CLK1",pin(counter,2));
   for(const p of [3,4,5,6])wire("GND",pin(counter,p));
   for(const p of [7,9])wire("VCC",pin(counter,p));
   wire(i===0?"VCC":pin(counter-2,15),pin(counter,10),palette[3]);
   dec.inputs.slice(0,4).forEach((p,j)=>wire(pin(counter,14-j),pin(decoder,p)));
   for(const p of [3,4,5])wire("VCC",pin(decoder,p),palette[1]);
   wire("VCC",displayTerminal(i+1,"COM"),palette[1]);
   dec.outputs.forEach((p,j)=>wire(pin(decoder,p),displayTerminal(i+1,"abcdefg"[j]),palette[2]));
  }
  return b;
 }

 if(kind==="BLANKDISPLAY"){
  let b=empty();b.title="Supresión de ceros a la izquierda · 74LS47";
  for(let i=0;i<3;i++)b=addChip(b,"74LS47",5+i*14);
  const p=(i,n)=>pinHole(b.chips[i],n),wire=(a,z,c=palette[0])=>{b=addWire(b,a,z,c)};
  const dec=models["74LS47"];
  for(let i=0;i<3;i++){
   wire("VCC",p(i,16),palette[1]);wire("GND",p(i,8),palette[5]);wire("VCC",p(i,3),palette[1]);
   dec.inputs.slice(0,4).forEach((n,j)=>wire("S"+(4*i+j+1),p(i,n)));
   b=addResistor(b,"VCC",p(i,4),4700);
   wire("VCC",displayTerminal(i+1,"COM"),palette[1]);dec.outputs.forEach((n,j)=>wire(p(i,n),displayTerminal(i+1,"abcdefg"[j]),palette[2]));
  }
  wire("GND",p(2,5));wire(p(2,4),p(1,5));wire("VCC",p(0,5));
  // Unidades siempre visibles, incluso para el número 000.
  wire(p(1,4),"LED1");
  return b;
 }
 if(kind==="DISPLAY47"||kind==="COUNTDISPLAY"){
  let b=addChip(empty(),"74LS47",26);b.title="74LS47 · visualizador de ánodo común";
  if(kind==="COUNTDISPLAY"){b=addChip(b,"74LS160",10);b.title="Contador decimal y visualizador";}
  const pin=(i,p)=>pinHole(b.chips[i],p);const wire=(a,z,c=palette[0])=>{b=addWire(b,a,z,c)};
  b.chips.forEach((c,i)=>{wire("VCC",pin(i,16),palette[1]);wire("GND",pin(i,8),palette[5])});
  const dec=models["74LS47"];dec.inputs.slice(0,4).forEach((p,i)=>wire(kind==="COUNTDISPLAY"?pin(1,14-i):"S"+(i+1),pin(0,p)));
  for(const p of [3,4,5])wire("VCC",pin(0,p),palette[1]);
  wire("VCC","DISPCOM",palette[1]);dec.outputs.forEach((p,i)=>wire(pin(0,p),"DISP"+"abcdefg"[i],palette[2]));
  if(kind==="COUNTDISPLAY"){wire("S1",pin(1,1));wire("CLK1",pin(1,2));for(const p of [3,4,5,6])wire("GND",pin(1,p));for(const p of [7,9,10])wire("VCC",pin(1,p));}
  return b;
 }

 if(kind.startsWith("SEQ:")||["T","DIV2","SHIFT2","COUNT2"].includes(kind)){
  const name=kind.startsWith("SEQ:")?kind.slice(4):kind==="T"?"74LS112":"74LS74";if(!seqNames.includes(name))throw Error("Ejemplo desconocido");
  const s=models[name];let b=addChip(empty(),name,10);b.title=({T:"Biestable T con JK",DIV2:"Divisor por dos con D",SHIFT2:"Registro de desplazamiento de 2 bits",COUNT2:"Contador asíncrono de 2 bits"})[kind]??name+" · "+s.description;
  const p=n=>pinHole(b.chips[0],n);const wire=(a,z,c=palette[0])=>{b=addWire(b,a,z,c)};
  wire("VCC",p(s.vcc),palette[1]);wire("GND",p(s.gnd),palette[5]);
  if(kind.startsWith("SEQ:")){let i=0,j=0;const connected=new Set();for(const u of s.units){for(const [k,n] of Object.entries(u.in)){if(connected.has(n))continue;connected.add(n);if(k==="CP1"||k==="CP2"){wire("CLK"+k.slice(-1),p(n));continue}if(k==="CLK"||k==="CKA"){wire("CLK"+(s.units.indexOf(u)+1),p(n));continue}if(k==="CKB"&&u.kind==="RIPPLE"){wire(p(u.out.QA),p(n));continue}const sw="S"+(++i);wire(sw,p(n));if(k.startsWith("/")||k==="ENP"||k==="ENT"||k==="UP"||(k==="DOWN"&&u.kind!=="DIRECTION")||k==="R01"||k==="R02"||k==="CLR")b.inputs[sw]=1}for(const n of Object.values(u.out)){wire(p(n),"LED"+(++j),palette[2]);if(u.kind==="RAM4"&&u.openCollector)b=addResistor(b,"VCC",p(n),4700)}}}
  else {const u=s.units[0],v=s.units[1];wire("S1",p(u.in["/CLR"]));wire("VCC",p(u.in["/PRE"]),palette[1]);wire("CLK1",p(u.in.CLK));wire(p(u.out.Q),"LED1",palette[2]);wire(p(u.out["/Q"]),"LED2",palette[2]);
   if(kind==="T"){wire("VCC",p(u.in.J));wire("VCC",p(u.in.K))}
   else if(kind==="SHIFT2"){wire("S2",p(u.in.D));wire(p(u.out.Q),p(v.in.D));wire("CLK1",p(v.in.CLK))}
   else {wire(p(u.out["/Q"]),p(u.in.D));if(kind==="COUNT2"){wire(p(v.out["/Q"]),p(v.in.D));wire(p(u.out["/Q"]),p(v.in.CLK))}}
   if(kind==="SHIFT2"||kind==="COUNT2"){wire("S1",p(v.in["/CLR"]));wire("VCC",p(v.in["/PRE"]));wire(p(v.out.Q),"LED3",palette[2]);wire(p(v.out["/Q"]),"LED4",palette[2])}
   b.inputs.S1=0;
  }
  return b;
 }
 if(kind.startsWith("MSI:")){const name=kind.slice(4);if(!msiNames.includes(name))throw Error("Ejemplo desconocido");const s=models[name];let b=addChip(empty(),name,10);b.title=name+" · "+s.description;const p=n=>pinHole(b.chips[0],n);b=addWire(b,"VCC",p(s.vcc),palette[1]);b=addWire(b,"GND",p(s.gnd),palette[5]);s.inputs.forEach((n,i)=>{if(s.rbo&&n===4)b=addResistor(b,"S"+(i+1),p(n),4700);else b=addWire(b,"S"+(i+1),p(n),palette[0]);if(s.labels[n]?.startsWith("/I")&&!s.labels[n]?.startsWith("/EI"))b.inputs["S"+(i+1)]=1});s.outputs.forEach((n,i)=>{b=addWire(b,p(n),"LED"+(i+1),palette[2])});if(name==="74LS85")b.inputs.S11=1;if(name==="74LS47"||name==="74LS247")for(const i of [5,6,7])b.inputs["S"+i]=1;return b;}
 let b=empty();const names={AND:"74LS08",NAND:"74LS00",OR:"74LS32",XOR:"74LS86",NOT:"74LS04",CMOS:"CD4071B",NOR:"74LS02",MAJ:"74LS08",PULL:"74HC08",PULLUP:"74HC04",CLOCK:"74HC04"};
 if(!Object.hasOwn(names,kind))throw Error("Ejemplo desconocido");
 b.title=({MAJ:"Mayoría de tres entradas",PULL:"Pulsador con pull-down de 10 kΩ",PULLUP:"Pulsador con pull-up de 10 kΩ",CLOCK:"Inversor con reloj"})[kind]??kind+" · "+names[kind];b=addChip(b,names[kind],10);
 if(kind==="MAJ")b=addChip(b,"74LS32",22);
 const wire=(a,z,c=palette[0])=>{b=addWire(b,a,z,c)};
 const pin=(i,p)=>pinHole(b.chips[i],p);
 b.chips.forEach((c,i)=>{wire("VCC",pin(i,models[c.name].vcc),palette[1]);wire("GND",pin(i,models[c.name].gnd),palette[5])});
 if(kind==="MAJ"){
  wire("S1",pin(0,1));wire("S2",pin(0,2));wire("S1",pin(0,4));wire("S3",pin(0,5));wire("S2",pin(0,9));wire("S3",pin(0,10));wire(pin(0,3),pin(1,1),palette[2]);wire(pin(0,6),pin(1,2),palette[2]);wire(pin(1,3),pin(1,4),palette[3]);wire(pin(0,8),pin(1,5),palette[2]);wire(pin(1,6),"LED1",palette[2]);
 }else if(kind==="PULL"){wire("VCC","P1A",palette[1]);wire("P1B",pin(0,1));b=addResistor(b,pin(0,1),"GND",10000);wire("VCC",pin(0,2),palette[1]);wire(pin(0,3),"LED1",palette[2]);
 }else if(kind==="PULLUP"){wire("GND","P1A",palette[5]);wire("P1B",pin(0,1));b=addResistor(b,pin(0,1),"VCC",10000);wire(pin(0,2),"LED1",palette[2]);
 }else if(kind==="CLOCK"){wire("CLK1",pin(0,1));wire(pin(0,2),"LED1",palette[2]);wire("CLK1","LED2",palette[3]);
 }else{const p=models[b.chips[0].name].pins[0];wire("S1",pin(0,p[0]));if(p.length>2)wire("S2",pin(0,p[1]));wire(pin(0,p.at(-1)),"LED1",palette[2])}
 return b;
}
