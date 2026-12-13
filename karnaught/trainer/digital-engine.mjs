// Karnaught: motor lógico propio; la correspondencia Tourdigital 0.9.5 es inferida de los montajes.
const quad=[[1,2,3],[4,5,6],[9,10,8],[12,13,11]],nor=[[2,3,1],[5,6,4],[8,9,10],[11,12,13]],inv=[[1,2],[3,4],[5,6],[9,8],[11,10],[13,12]],cdor=[[1,2,3],[5,6,4],[8,9,10],[12,13,11]];
export const models={};
for(const [suffix,op,pins] of [["00","NAND",quad],["02","NOR",nor],["04","NOT",inv],["08","AND",quad],["32","OR",quad],["86","XOR",quad]])for(const family of ["LS","HC"])models["74"+family+suffix]={family,op,pins,vcc:14,gnd:7};
models.CD4071B={family:"CMOS",op:"OR",pins:cdor,vcc:14,gnd:7};

const triple=[[1,2,13,12],[3,4,5,6],[9,10,11,8]],dual4=[[1,2,4,5,6],[9,10,12,13,8]];
for(const [suffix,op,pins] of [["10","NAND",triple],["11","AND",triple],["20","NAND",dual4],["21","AND",dual4],["27","NOR",triple],["30","NAND",[[1,2,3,4,5,6,11,12,8]]]])models["74LS"+suffix]={family:"LS",op,pins,vcc:14,gnd:7};
models["74LS133"]={family:"LS",op:"NAND",pins:[[1,2,3,4,5,6,7,10,11,12,13,14,15,9]],vcc:16,gnd:8};
models["74LS51"]={family:"LS",op:"AOI",pins:[[1,13,12,11,10,9,8],[2,3,4,5,6]],groups:[[3,3],[2,2]],vcc:14,gnd:7};
models["74LS54"]={family:"LS",op:"AOI",pins:[[1,2,3,4,5,9,10,11,12,13,6]],groups:[[2,3,3,2]],vcc:14,gnd:7};
// 7455: función lógica del dispositivo original, sin modelar terminales de expansión.
models["7455"]={family:"TTL",op:"AOI",pins:[[1,2,3,4,10,11,12,13,8]],groups:[[4,4]],vcc:14,gnd:7};
export const originalModels={7000:"74LS00",7002:"74LS02",7004:"74LS04",7008:"74LS08",7032:"74LS32",7086:"74LS86",7010:"74LS10",7011:"74LS11",7020:"74LS20",7021:"74LS21",7027:"74LS27",7030:"74LS30",7133:"74LS133",7051:"74LS51",7054:"74LS54",7055:"7455"};
export function gate(op,inputs,groups){
 if(op==="AOI"){if(!groups||groups.reduce((a,b)=>a+b,0)!==inputs.length)throw Error("Grupos AOI incorrectos");let i=0;return gate("NOR",groups.map(n=>{const q=gate("AND",inputs.slice(i,i+n));i+=n;return q}));}
 const a=inputs.map(x=>x==="Z"?"X":x);let q;
 switch(op){
 case"NOT":return a[0]==="X"?"X":1-a[0];
 case"AND":case"NAND":q=a.includes(0)?0:a.every(x=>x===1)?1:"X";break;
 case"OR":case"NOR":q=a.includes(1)?1:a.every(x=>x===0)?0:"X";break;
 case"XOR":q=a.includes("X")?"X":a.reduce((s,x)=>s^x,0);break;
 default:throw Error("Operación desconocida: "+op);
 }return (op==="NAND"||op==="NOR")&&q!=="X"?1-q:q;
}
export function resolve(drivers){const a=drivers.filter(x=>x!=="Z");if(!a.length)return"Z";if(a.includes("X")||a.some(x=>x!==a[0]))return"X";return a[0]}
export function socket(n){
 if(!Number.isInteger(n))throw Error("Terminal inválido");
 if(n>=343&&n<=662)return"U"+Math.floor((n-343)/5);
 if(n>=664&&n<=983)return"L"+Math.floor((n-664)/5);
 if(n>=99&&n<=338)return"R"+Math.floor((n-99)/60);
 if(n>=45&&n<=92)return"S"+(Math.floor((n-45)/3)+1);
 if(n>=93&&n<=95)return"GND";
 if(n>=96&&n<=98)return"VCC";
 if(n>=0&&n<=17)return"LED"+(n+1);
 return"N"+n;
}
export function pinSocket(c,p,size=14){const col=Math.round((c.x+6-49)/13);if(c.y!==306||Math.abs(c.x+6-(49+13*col))>2||col<0||col+size/2-1>63||p<1||p>size)throw Error("Posición DIP no reconocida");return p<=size/2?"L"+(col+p-1):"U"+(col+size-p)}
export function compile(m){
 const custom=m.version==="karnaught-board";
 if(!custom&&m.version!=="0.9.5")throw Error("La simulación de montajes 0.9.7 todavía no está disponible.");
 const parent=new Map(),used=new Set();
 function find(k){if(!parent.has(k))parent.set(k,k);let a=k;while(parent.get(a)!==a)a=parent.get(a);while(parent.get(k)!==k){let v=parent.get(k);parent.set(k,a);k=v}return a}
 function join(a,b){parent.set(find(a),find(b))}
 for(const w of m.wires){const [a,b]=w.endpoints.map(custom?(k=>k):socket);used.add(a);used.add(b);join(a,b)}
 if(custom)for(const [a,b] of m.closedContacts??[]){used.add(a);used.add(b);join(a,b)}
 const resistors=custom?(m.resistors??[]).map(r=>{used.add(r.a);used.add(r.b);return {a:find(r.a),b:find(r.b),ohms:r.ohms}}):[];
 const clocks=[...used].filter(k=>/^CLK[12]$/.test(k));
 const chips=m.chips.map((c,i)=>{const name=custom?c.name:originalModels[c.id];if(!name||!models[name])throw Error("Modelo aún no disponible: integrado "+(c.name??c.id));const spec=models[name];const pins=Array.from({length:spec.vcc+1},(_,p)=>p?pinSocket(custom?{x:43+13*c.col,y:306}:c,p,spec.vcc):null);pins.slice(1).forEach(find);return{name,index:i,pins,spec}});
 for(const k of ["VCC","GND"])find(k);
 const inputs=[...used].filter(k=>/^S\d+$/.test(k)).sort((a,b)=>+a.slice(1)-+b.slice(1));
 const leds=[...used].filter(k=>/^LED\d+$/.test(k)).sort((a,b)=>+a.slice(3)-+b.slice(3));
 const unknown=[...used].filter(k=>/^N/.test(k));
 const gates=chips.flatMap(c=>c.spec.pins.map((g,i)=>({chip:c.index,key:c.index+":"+i,op:c.spec.op,groups:c.spec.groups?.[i],family:c.spec.family,inputs:g.slice(0,-1).map(p=>find(c.pins[p])),out:find(c.pins[g.at(-1)]),vcc:find(c.pins[c.spec.vcc]),gnd:find(c.pins[c.spec.gnd])})));
 const nets=[...new Set([...parent.keys()].map(find))];
 return {chips,gates,nets,inputs,leds,unknown,find,used,resistors,clocks};
}
export function weakResolve(nets,strong,resistors){
 const adjacency=new Map(nets.map(k=>[k,new Set()]));
 for(const r of resistors){if(r.a===r.b)continue;adjacency.get(r.a).add(r.b);adjacency.get(r.b).add(r.a)}
 const values={...strong},seen=new Set();
 for(const start of nets){if(strong[start]!=="Z"||seen.has(start))continue;
  const stack=[start],component=[],drivers=[];seen.add(start);
  while(stack.length){const k=stack.pop();component.push(k);for(const n of adjacency.get(k)){if(strong[n]!=="Z"){drivers.push(strong[n]);continue}if(!seen.has(n)){seen.add(n);stack.push(n)}}}
  const v=resolve(drivers);for(const k of component)values[k]=v;
 }
 return values;
}
export function simulate(c,{power=true,inputs={},previous={},ttlFloatingHigh=false,clocks={}}={}){

 const sources=new Map();function push(map,net,v){if(!map.has(net))map.set(net,[]);map.get(net).push(v)}
 for(const k of ["VCC","GND"])push(sources,c.find(k),power?(k==="VCC"?1:0):"Z");
 for(const k of c.inputs)push(sources,c.find(k),power?(inputs[k]===1?1:0):"Z");
 for(const k of c.clocks??[])push(sources,c.find(k),power?(clocks[k]===1?1:0):"Z");
 let out=Object.fromEntries(c.gates.map(g=>[g.key,power?(previous[g.key]===0||previous[g.key]===1?previous[g.key]:"X"):"Z"]));
 function read(out){const d=new Map([...sources].map(([k,a])=>[k,[...a]]));for(const g of c.gates)push(d,g.out,out[g.key]);const strong=Object.fromEntries(c.nets.map(k=>[k,resolve(d.get(k)||[])]));return {d,strong,values:weakResolve(c.nets,strong,c.resistors??[])}}
 const seen=new Set();let stable=false;
 for(let step=0;step<128;step++){
  const {values,strong}=read(out);const next={};
  for(const g of c.gates){const powered=power&&strong[g.vcc]===1&&strong[g.gnd]===0;next[g.key]=powered?gate(g.op,g.inputs.map(n=>ttlFloatingHigh&&["LS","TTL"].includes(g.family)&&values[n]==="Z"?1:values[n]),g.groups):"Z"}
  const key=JSON.stringify(next);if(key===JSON.stringify(out)){stable=true;break}if(seen.has(key))break;seen.add(key);out=next;
 }
 if(!stable)for(const g of c.gates)out[g.key]=power?"X":"Z";
 const {d,values,strong}=read(out),warnings=[];
 if(power)for(const r of c.resistors??[]){if(r.a!==r.b&&values[r.a]!=="Z"&&values[r.b]!=="Z"&&values[r.a]!==values[r.b]&&r.ohms<1000)warnings.push("Resistencia inferior a 1 kΩ entre niveles distintos: comprobar corriente real.");}
 if(power&&c.nets.some(k=>strong[k]==="Z"&&values[k]==="X"))warnings.push("Polarizaciones opuestas o indefinidas: nivel X; no se calcula el divisor de tensión.");
 if(c.unknown.length)warnings.push("Terminales o periféricos aún sin modelo: "+c.unknown.join(", "));
 if(!stable)warnings.push("La red no alcanza un estado estable; posibles oscilaciones o realimentación no resuelta.");
 if(power)for(const ch of c.chips){const v=strong[c.find(ch.pins[ch.spec.vcc])],g=strong[c.find(ch.pins[ch.spec.gnd])];if(v!==1||g!==0)warnings.push("U"+(ch.index+1)+" ("+ch.name+"): alimentación incorrecta o ausente (VCC="+v+", GND="+g+").")}
 if(power)for(const [n,drivers] of d){const a=drivers.filter(x=>x!=="Z");if(a.length>1)warnings.push((resolve(a)==="X"?"Conflicto o indeterminación":"Varios controladores activos")+" en red "+n+".")}
 const floating=c.gates.reduce((s,g)=>s+g.inputs.filter(n=>values[n]==="Z").length,0);
 if(power&&floating)warnings.push(floating+" entradas sin señal definida"+(ttlFloatingHigh?" (aproximadas a 1 en TTL).":"."));
 return {outputs:out,values,leds:Object.fromEntries(c.leds.map(k=>[k,values[c.find(k)]??"Z"])),pins:c.chips.map(ch=>({name:ch.name,values:ch.pins.slice(1).map(k=>values[c.find(k)]??"Z")})),warnings:[...new Set(warnings)],stable};
}
