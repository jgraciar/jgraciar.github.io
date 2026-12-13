// Karnaught: motor lógico propio; la correspondencia Tourdigital 0.9.5 es inferida de los montajes.
const quad=[[1,2,3],[4,5,6],[9,10,8],[12,13,11]],nor=[[2,3,1],[5,6,4],[8,9,10],[11,12,13]],inv=[[1,2],[3,4],[5,6],[9,8],[11,10],[13,12]],cdor=[[1,2,3],[5,6,4],[8,9,10],[12,13,11]];
export const models={};
for(const [suffix,op,pins] of [["00","NAND",quad],["02","NOR",nor],["04","NOT",inv],["08","AND",quad],["32","OR",quad],["86","XOR",quad]])for(const family of ["LS","HC"])models["74"+family+suffix]={family,op,pins,vcc:14,gnd:7};
models.CD4071B={family:"CMOS",op:"OR",pins:cdor,vcc:14,gnd:7};
export const originalModels={7000:"74LS00",7002:"74LS02",7004:"74LS04",7008:"74LS08",7032:"74LS32",7086:"74LS86"};
export function gate(op,inputs){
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
export function pinSocket(c,p){const col=Math.round((c.x+6-49)/13);if(c.y!==306||Math.abs(c.x+6-(49+13*col))>2||col<0||col+6>63)throw Error("Posición DIP no reconocida");return p<=7?"L"+(col+p-1):"U"+(col+14-p)}
export function compile(m){
 if(m.version!=="0.9.5")throw Error("La simulación de montajes 0.9.7 todavía no está disponible.");
 const parent=new Map(),used=new Set();
 function find(k){if(!parent.has(k))parent.set(k,k);let a=k;while(parent.get(a)!==a)a=parent.get(a);while(parent.get(k)!==k){let v=parent.get(k);parent.set(k,a);k=v}return a}
 function join(a,b){parent.set(find(a),find(b))}
 for(const w of m.wires){const [a,b]=w.endpoints.map(socket);used.add(a);used.add(b);join(a,b)}
 const chips=m.chips.map((c,i)=>{const name=originalModels[c.id];if(!name)throw Error("Modelo aún no disponible: integrado "+c.id);const spec=models[name];const pins=Array.from({length:15},(_,p)=>p?pinSocket(c,p):null);pins.slice(1).forEach(find);return{name,index:i,pins,spec}});
 for(const k of ["VCC","GND"])find(k);
 const inputs=[...used].filter(k=>/^S\d+$/.test(k)).sort((a,b)=>+a.slice(1)-+b.slice(1));
 const leds=[...used].filter(k=>/^LED\d+$/.test(k)).sort((a,b)=>+a.slice(3)-+b.slice(3));
 const unknown=[...used].filter(k=>/^N/.test(k));
 const gates=chips.flatMap(c=>c.spec.pins.map((g,i)=>({chip:c.index,key:c.index+":"+i,op:c.spec.op,inputs:g.slice(0,-1).map(p=>find(c.pins[p])),out:find(c.pins[g.at(-1)]),vcc:find(c.pins[c.spec.vcc]),gnd:find(c.pins[c.spec.gnd])})));
 const nets=[...new Set([...parent.keys()].map(find))];
 return {chips,gates,nets,inputs,leds,unknown,find,used};
}
export function simulate(c,{power=true,inputs={},previous={},ttlFloatingHigh=false}={}){
 const sources=new Map();function push(map,net,v){if(!map.has(net))map.set(net,[]);map.get(net).push(v)}
 for(const k of ["VCC","GND"])push(sources,c.find(k),power?(k==="VCC"?1:0):"Z");
 for(const k of c.inputs)push(sources,c.find(k),power?(inputs[k]===1?1:0):"Z");
 let out=Object.fromEntries(c.gates.map(g=>[g.key,power?(previous[g.key]===0||previous[g.key]===1?previous[g.key]:"X"):"Z"]));
 function read(out){const d=new Map([...sources].map(([k,a])=>[k,[...a]]));for(const g of c.gates)push(d,g.out,out[g.key]);return {d,values:Object.fromEntries(c.nets.map(k=>[k,resolve(d.get(k)||[])]))}}
 const seen=new Set();let stable=false;
 for(let step=0;step<128;step++){
  const {values}=read(out);const next={};
  for(const g of c.gates){const powered=power&&values[g.vcc]===1&&values[g.gnd]===0;next[g.key]=powered?gate(g.op,g.inputs.map(n=>ttlFloatingHigh&&values[n]==="Z"?1:values[n])):"Z"}
  const key=JSON.stringify(next);if(key===JSON.stringify(out)){stable=true;break}if(seen.has(key))break;seen.add(key);out=next;
 }
 if(!stable)for(const g of c.gates)out[g.key]=power?"X":"Z";
 const {d,values}=read(out),warnings=[];
 if(c.unknown.length)warnings.push("Terminales o periféricos aún sin modelo: "+c.unknown.join(", "));
 if(!stable)warnings.push("La red no alcanza un estado estable; posibles oscilaciones o realimentación no resuelta.");
 if(power)for(const ch of c.chips){const v=values[c.find(ch.pins[ch.spec.vcc])],g=values[c.find(ch.pins[ch.spec.gnd])];if(v!==1||g!==0)warnings.push("U"+(ch.index+1)+" ("+ch.name+"): alimentación incorrecta o ausente (VCC="+v+", GND="+g+").")}
 if(power)for(const [n,drivers] of d){const a=drivers.filter(x=>x!=="Z");if(a.length>1)warnings.push((resolve(a)==="X"?"Conflicto o indeterminación":"Varios controladores activos")+" en red "+n+".")}
 const floating=c.gates.reduce((s,g)=>s+g.inputs.filter(n=>values[n]==="Z").length,0);
 if(power&&floating)warnings.push(floating+" entradas sin señal definida"+(ttlFloatingHigh?" (aproximadas a 1 en TTL).":"."));
 return {outputs:out,values,leds:Object.fromEntries(c.leds.map(k=>[k,values[c.find(k)]??"Z"])),pins:c.chips.map(ch=>({name:ch.name,values:ch.pins.slice(1).map(k=>values[c.find(k)]??"Z")})),warnings:[...new Set(warnings)],stable};
}
