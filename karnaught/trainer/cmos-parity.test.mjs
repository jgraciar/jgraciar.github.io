import assert from "node:assert/strict";
import {models,cmosNames,gate,compile,simulate,originalModels} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const bits=(k,m)=>Array.from({length:m},(_,i)=>(k>>i)&1);
const expect=(op,a)=>({AND:+a.every(Boolean),NAND:+!a.every(Boolean),OR:+a.some(Boolean),NOR:+!a.some(Boolean),XOR:a.reduce((s,v)=>s^v,0),XNOR:1-a.reduce((s,v)=>s^v,0)})[op];
for(const name of cmosNames){const s=models[name],b=demo("CMOS:"+name),len=s.pins[0].length-1;for(let k=0;k<2**len;k++){const a=bits(k,len);eq(gate(s.op,a),expect(s.op,a));b.inputs=Object.fromEntries(a.map((v,i)=>["S"+(i+1),v]));const r=boardRun(b);eq(r.leds.LED1,expect(s.op,a));for(let i=1;i<s.pins.length;i++)eq(r.leds["LED"+(i+1)],expect(s.op,Array(len).fill(0)))}b.power=false;eq(boardRun(b).leds.LED1,"Z")}
for(const name of ["74LS155","74LS156"]){const s=models[name];for(let k=0;k<64;k++){const a=bits(k,6),idx=k&3;for(let i=0;i<8;i++){const low=i%4===idx&&(i<4?!!(k&4)&&!(k&8):!(k&16)&&!(k&32));eq(gate("MSI",a,s.groups[i]),low?0:name==="74LS156"?"Z":1)}}}
const s=models["74LS280"];for(let k=0;k<512;k++){const a=bits(k,9),odd=a.filter(Boolean).length%2;eq(gate("MSI",a,s.groups[0]),1-odd);eq(gate("MSI",a,s.groups[1]),odd)}
eq(gate("XNOR",[0,"Z"]),"X");eq(gate("MSI",[...Array(8).fill(0),"X"],s.groups[0]),"X");
eq(originalModels[7155],"74LS155");eq(originalModels[7280],"74LS280");
console.log("CMOS, demultiplexores y paridad: "+n+" comprobaciones.");
