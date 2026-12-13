// Grafo de lógica combinacional, compartiendo las funciones del motor del entrenador.
import {gate} from "./digital-engine.mjs";
export const FORMAT="karnaught-schematic-1";
export const OPS=["AND","OR","NOT","NAND","NOR","XOR","XNOR"];
export const empty=()=>({format:FORMAT,nodes:[{id:"A",type:"INPUT",name:"A",ins:[]},{id:"B",type:"INPUT",name:"B",ins:[]},{id:"Q",type:"OUTPUT",name:"Q",ins:[null]}]});
export function validate(g){
 if(!g||g.format!==FORMAT||!Array.isArray(g.nodes)||g.nodes.length>1500)throw Error("Formato de esquema no válido");
 const map=new Map(),names=new Set();let outputs=0;
 for(const n of g.nodes){
  if(!n||typeof n.id!=="string"||!/^[a-zA-Z0-9_-]{1,40}$/.test(n.id)||map.has(n.id)||!Array.isArray(n.ins))throw Error("Identificador o entradas incorrectos");
  if(n.type==="INPUT"){if(!/^[A-H]$/.test(n.name)||names.has(n.name)||n.ins.length)throw Error("Variable de entrada incorrecta");names.add(n.name)}
  else if(n.type==="CONST"){if(![0,1].includes(n.value)||n.ins.length)throw Error("Constante incorrecta")}
  else if(n.type==="OUTPUT"){if(++outputs>1||n.ins.length!==1)throw Error("Solo se admite una salida Q")}
  else if(!OPS.includes(n.type)||n.ins.length<(n.type==="NOT"?1:2)||n.ins.length>(n.type==="NOT"?1:["XOR","XNOR"].includes(n.type)?2:256))throw Error("Puerta o número de entradas incorrectos");
  map.set(n.id,n);
 }
 if(outputs!==1||names.size>8)throw Error("Se requiere una salida y hasta ocho entradas");
 const marks=new Map(),ordered=[];
 function visit(n){if(marks.get(n.id)===1)throw Error("Realimentación no admitida en el editor combinacional");if(marks.get(n.id)===2)return;marks.set(n.id,1);
 for(const id of n.ins){if(id===null)continue;const p=map.get(id);if(!p||p.type==="OUTPUT")throw Error("Origen de conexión no válido");visit(p)}
 marks.set(n.id,2);ordered.push(n)}
 for(const n of g.nodes)visit(n);
 return {ordered,map,inputs:[...names].sort()};
}
export function run(g,inputs={}){
 const {ordered}=validate(g),values=Object.create(null);let output="X";
 for(const n of ordered){
  const a=n.ins.map(id=>id===null?"Z":values[id]);
  let q;if(n.type==="INPUT")q=inputs[n.name]===1?1:0;else if(n.type==="CONST")q=n.value;else if(n.type==="OUTPUT"){q=a[0];output=q}else if(n.type==="XNOR"){const x=gate("XOR",a);q=x==="X"?"X":1-x}else q=gate(n.type,a);
  values[n.id]=q;
 }return {values,output};
}
export function truth(g){const {inputs}=validate(g);const rows=[];for(let i=0;i<2**inputs.length;i++){const bits=inputs.map((_,j)=>(i>>(inputs.length-j-1))&1);rows.push(run(g,Object.fromEntries(inputs.map((k,j)=>[k,bits[j]]))).output)}return {inputs,rows}}
export function connect(g,from,to,port){const {map}=validate(g);if(!map.has(from)||map.get(from).type==="OUTPUT"||!map.has(to)||!Number.isInteger(port)||port<0||port>=map.get(to).ins.length)throw Error("Conexión no válida");const next={...g,nodes:g.nodes.map(n=>n.id===to?{...n,ins:n.ins.map((v,i)=>i===port?from:v)}:n)};validate(next);return next}
export function disconnect(g,to,port){const {map}=validate(g);if(!map.has(to)||!Number.isInteger(port)||port<0||port>=map.get(to).ins.length)throw Error("Terminal no válido");return {...g,nodes:g.nodes.map(n=>n.id===to?{...n,ins:n.ins.map((v,i)=>i===port?null:v)}:n)}}
export function remove(g,id){const {map}=validate(g);if(!map.has(id)||map.get(id).type==="OUTPUT")throw Error("No se puede eliminar la salida Q");const next={...g,nodes:g.nodes.filter(n=>n.id!==id).map(n=>({...n,ins:n.ins.map(v=>v===id?null:v)}))};validate(next);return next}
export function add(g,type,count=2){const {map,inputs}=validate(g);let id=1;while(map.has("g"+id))id++;let node={id:"g"+id,type,ins:[]};if(type==="INPUT"){const name="ABCDEFGH".split("").find(k=>!inputs.includes(k));if(!name)throw Error("Máximo de ocho variables");node.name=name}else if(type==="CONST"){node.value=count===1?1:0}else if(OPS.includes(type)){if(type==="NOT")count=1;else if(["XOR","XNOR"].includes(type))count=2;else if(!Number.isInteger(count)||count<2||count>16)throw Error("Entre 2 y 16 entradas para diseño manual");node.ins=Array(count).fill(null)}else throw Error("Tipo de componente no válido");const next={...g,nodes:[...g.nodes,node]};validate(next);return next}
export function fromGroups(n,groups,pos=false,constant=null){
 if(!Number.isInteger(n)||n<1||n>8||!Array.isArray(groups)||groups.length>256||typeof pos!=="boolean"||![null,0,1].includes(constant))throw Error("Función de Karnaugh no válida");
 const nodes=Array.from({length:n},(_,i)=>({id:String.fromCharCode(65+i),type:"INPUT",name:String.fromCharCode(65+i),ins:[]}));let count=0;const limit=(1<<n)-1;
 function make(type,ins,value){const id="g"+(++count);nodes.push({id,type,ins,...(type==="CONST"?{value}:{})});return id}
 const inversions=new Map();
 function literal(j,neg){const id=nodes[j].id;if(!neg)return id;if(!inversions.has(id))inversions.set(id,make("NOT",[id]));return inversions.get(id)}
 function combine(type,ins,identity){return !ins.length?make("CONST",[],identity):ins.length===1?ins[0]:make(type,ins)}
 let q;if(constant!==null)q=make("CONST",[],constant);else{
 const terms=groups.map(g=>{if(!g||!Number.isInteger(g.base)||!Number.isInteger(g.mask)||g.base<0||g.mask<0||g.base>limit||g.mask>limit||(g.base&g.mask))throw Error("Agrupación inválida");const a=[];for(let j=0;j<n;j++){const bit=1<<(n-j-1);if(!(g.mask&bit))a.push(literal(j,pos?!!(g.base&bit):!(g.base&bit)))}return combine(pos?"OR":"AND",a,pos?0:1)});
 q=combine(pos?"AND":"OR",terms,pos?1:0);
 }
 nodes.push({id:"Q",type:"OUTPUT",name:"Q",ins:[q]});const g={format:FORMAT,nodes};validate(g);return g;
}
export function fromKarnaugh(data){
 if(!data||!Number.isInteger(data.n)||data.n<1||data.n>8||!Array.isArray(data.values)||data.values.length!==2**data.n||data.values.some(v=>![0,1,2].includes(v))||typeof data.pos!=="boolean")throw Error("Tabla de Karnaugh no válida");
 const simplified=fromGroups(data.n,data.groups,data.pos,data.constant),t=truth(simplified);
 const completed=data.values.map((v,i)=>v===2?t.rows[i]:v);
 const groups=completed.flatMap((v,i)=>v===(data.pos?0:1)?[{base:i,mask:0}]:[]);
 const canonical=fromGroups(data.n,groups,data.pos);
 const errors=data.values.reduce((s,v,i)=>s+(v!==2&&t.rows[i]!==v?1:0),0);
 if(errors)throw Error("La solución no coincide con la tabla de verdad");
 return {simplified,canonical,completed,unspecified:data.values.filter(v=>v===2).length,pos:data.pos,exact:data.exact===true};
}
export function example(kind){const g=empty();let a=g;if(kind==="AND"||kind==="NAND"||kind==="XOR"||kind==="XNOR"){a=add(a,kind);a=connect(a,"A","g1",0);a=connect(a,"B","g1",1);return connect(a,"g1","Q",0)}if(kind==="MAJ")return fromGroups(3,[{base:3,mask:4},{base:5,mask:2},{base:6,mask:1}]);if(kind==="MUX")return fromGroups(3,[{base:0b100,mask:2},{base:0b011,mask:4}]);throw Error("Ejemplo desconocido")}
export function layout(g){
 const {ordered}=validate(g),depth=new Map(),levels=[];
 for(const n of ordered){const d=n.type==="OUTPUT"?Math.max(1,...[...depth.values()].map(v=>v+1)):n.ins.some(x=>x!==null)?1+Math.max(...n.ins.filter(x=>x!==null).map(x=>depth.get(x))):n.type==="INPUT"||n.type==="CONST"?0:1;depth.set(n.id,d)}
 // Place Q after every other component, even when some components are disconnected.
 const output=ordered.find(n=>n.type==="OUTPUT");depth.set(output.id,1+Math.max(0,...ordered.filter(n=>n.type!=="OUTPUT").map(n=>depth.get(n.id))));
 for(const n of ordered)(levels[depth.get(n.id)]??=[]).push(n);
 const positions=new Map();let height=220;
 for(let d=0;d<levels.length;d++){let y=35;for(const n of levels[d]??[]){const h=Math.max(48,18*n.ins.length+16);positions.set(n.id,{x:40+d*185,y,w:88,h});y+=h+28}height=Math.max(height,y+15)}
 return {positions,width:Math.max(400,levels.length*185+35),height};
}
