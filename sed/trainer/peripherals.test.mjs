import assert from "node:assert/strict";
import {demo,empty,addResistor,addWire,boardRun,boardCompile,pinHole,terminal} from "./board-model.mjs";
import {weakResolve} from "./digital-engine.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const color="#000000";
for(const kind of ["PULL","PULLUP"]){let b=demo(kind);eq(boardRun(b).leds.LED1,0);eq(boardRun(b,{}, {pressed:{P1:true}}).leds.LED1,1);eq(boardRun(b).leds.LED1,0);b.power=false;eq(boardRun(b,{}, {pressed:{P1:true}}).leds.LED1,"Z")}
let b=demo("CLOCK");for(const v of [0,1,0,1]){const r=boardRun(b,{}, {clocks:{CLK1:v}});eq(r.leds.LED1,1-v);eq(r.leds.LED2,v)}
b=addWire(empty(),"S1","U1.0",color);b=addWire(b,"U1.3","LED1",color);b=addResistor(b,"U1.4","GND",10000);b.inputs={S1:1};eq(boardRun(b).leds.LED1,1);b.inputs={S1:0};eq(boardRun(b).leds.LED1,0);
b=addResistor(empty(),"U1.0","GND",10000);b=addResistor(b,"U1.1","VCC",10000);b=addWire(b,"U1.2","LED1",color);eq(boardRun(b).leds.LED1,"X");assert(boardRun(b).warnings.some(w=>w.includes("Polarizaciones")));
b=addResistor(empty(),"U1.0","U2.0",10000);b=addResistor(b,"U2.1","VCC",10000);b=addWire(b,"U1.1","LED1",color);eq(boardRun(b).leds.LED1,1);
b=addResistor(empty(),"U1.0","U2.0",10000);b=addWire(b,"U1.1","LED1",color);eq(boardRun(b).leds.LED1,"Z");
b=addWire(empty(),"VCC","P1A",color);b=addWire(b,"P1B","GND",color);assert(!boardRun(b).warnings.some(w=>w.includes("Conflicto")));assert(boardRun(b,{}, {pressed:{P1:true}}).warnings.some(w=>w.includes("Conflicto")));n+=2;
b=demo("AND");const c=b.chips[0];b.wires=b.wires.filter(w=>w.a!=="VCC");b=addResistor(b,"VCC",pinHole(c,14),10000);eq(boardRun(b).leds.LED1,"Z");assert(boardRun(b).warnings.some(w=>w.includes("alimentación")));
assert.throws(()=>addResistor(empty(),"U1.0","U1.4",10000));assert.throws(()=>addResistor(empty(),"GND","VCC",0));n+=2;
const old=demo("AND");delete old.resistors;eq(boardRun(old).leds.LED1,0);
eq(terminal("CLK2"),"CLK2");eq(terminal("P4B"),"P4B");
console.log("Periféricos y polarización: "+n+" comprobaciones.");
