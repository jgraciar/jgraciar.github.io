import assert from "node:assert/strict";
import {models,msiNames,gate,compile,simulate} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const bits=(k,m)=>Array.from({length:m},(_,i)=>(k>>i)&1);
function check(name,inputs,expected){const spec=models[name];expected.forEach((v,i)=>eq(gate(spec.op,inputs,spec.groups[i]),v))}
for(let k=0;k<4096;k++){const a=bits(k,12),s=(k>>8)&7,y=k&2048?0:(k>>s)&1;check("74LS151",a,[y,1-y]);check("74LS153",a,[k&1024?0:(k>>((k>>8)&3))&1,k&2048?0:(k>>(4+((k>>8)&3)))&1])}
for(let k=0;k<1024;k++){const a=bits(k,10),y=Array.from({length:4},(_,i)=>k&512?0:(k>>(2*i+((k>>8)&1)))&1);check("74LS157",a,y);check("74LS158",a,y.map(v=>1-v))}
for(let k=0;k<64;k++){check("74LS138",bits(k,6),bits((k&56)===32?255^(1<<(k&7)):255,8));check("74LS139",bits(k,6),bits((k&4?15:15^(1<<(k&3)))|((k&32?15:15^(1<<((k>>3)&3)))<<4),8))}
for(let k=0;k<16;k++)check("74LS42",bits(k,4),bits(k>9?1023:1023^(1<<k),10));
for(let k=0;k<512;k++){let p=0;for(let j=1;j<=9;j++)if(!(k&(1<<(j-1))))p=j;check("74LS147",bits(k,9),bits(15-p,4));let h=-1;for(let j=0;j<8;j++)if(!(k&(1<<j)))h=j;check("74LS148",bits(k,9),k&256?[1,1,1,1,1]:h<0?[1,1,1,1,0]:[...bits(7-h,3),0,1]);check("74LS283",bits(k,9),bits((k&15)+((k>>4)&15)+((k>>8)&1),5))}
for(let k=0;k<2048;k++){const a=k&15,b=(k>>4)&15,gt=(k>>8)&1,lt=(k>>9)&1,e=(k>>10)&1;check("74LS85",bits(k,11),a>b?[1,0,0]:a<b?[0,1,0]:e?[0,0,1]:[1-lt,1-gt,0])}
const mux=models["74LS151"];eq(gate("MSI",Array(11).fill("X").concat(1),mux.groups[0]),0);
eq(gate("MSI",Array(8).fill(1).concat(["X","X","X",0]),mux.groups[0]),1);
const dec=models["74LS138"];eq(gate("MSI",["Z","Z","Z",1,"Z","Z"],dec.groups[0]),1);
eq(gate("MSI",[0,0,"Z",0,0,1],dec.groups[0]),"X");
for(const name of msiNames){const s=models[name],b=demo("MSI:"+name);for(const k of [0,(1<<s.inputs.length)-1,37,85]){const a=bits(k,s.inputs.length);b.inputs=Object.fromEntries(a.map((v,i)=>["S"+(i+1),v]));const r=boardRun(b);s.outputs.forEach((p,i)=>eq(r.leds["LED"+(i+1)],gate("MSI",a,s.groups[i])))}b.power=false;eq(boardRun(b).leds.LED1,"Z")}
eq(msiNames.length,11);
console.log("MSI: "+n+" comprobaciones de tablas de verdad, estados X/Z y conexión a protoboard.");
