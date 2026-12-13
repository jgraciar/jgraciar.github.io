import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {fromOriginal,boardRun,boardCompile} from "./board-model.mjs";
import {createScene,sceneInputs,sceneTick,sceneChange,sceneClock} from "./scenario-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const items=JSON.parse(readFileSync(new URL("./examples/Miscelaneos.json",import.meta.url),"utf8"));
const read=e=>{const bytes=Buffer.from(e.data,"base64");return parse((e.method===8?inflateRawSync(bytes):bytes).toString("latin1"))};
const b=fromOriginal(read(items.find(e=>e.name==="TanqueDeAgua_JK.txt")),"TanqueDeAgua_JK");
eq(b.scenario,"tank");eq(b.ttlFloatingHigh,true);const c=boardCompile(b);let scene=createScene("tank"),prev={},r,seenOn=false,seenOff=false;
const run=clk=>{r=boardRun(b,prev,{clocks:{CLK2:clk},external:sceneInputs(scene)});prev=r.outputs};
const level=k=>r.values[c.find(k)]??"Z";
for(let i=0;i<140;i++){
 run(0);run(1);run(0);
 if(level("EXP15")===1)seenOn=true;
 if(level("EXP15")===0)seenOff=true;
 eq([0,1].includes(level("EXP15")),true);
 eq(r.warnings.some(w=>w.includes("Conflicto")),false);
 scene=sceneTick(scene,level);eq(scene.level>=0&&scene.level<=100,true);
}
eq(seenOn&&seenOff,true);
scene=sceneChange(scene,"drain");eq(scene.drain,false);eq(sceneChange(scene,"level",125).level,100);
const asics=JSON.parse(readFileSync(new URL("./examples/ASICs.json",import.meta.url),"utf8"));
const t=fromOriginal(read(asics.find(e=>e.name==="74804conEscenario.txt")),"74804conEscenario");eq(t.scenario,"traffic");const tc=boardCompile(t);let car=createScene("traffic"),tp={},tr;
const go=clk=>{tr=boardRun(t,tp,{clocks:{CLK1:clk},external:sceneInputs(car)});tp=tr.outputs};
const tv=k=>tr.values[tc.find(k)]??"Z";
for(let i=0;i<60;i++){
 if(i%10===0)car=sceneChange(car,"car");go(0);go(1);go(0);eq(tv("EXP9")&&tv("EXP14"),0);eq(tr.warnings.some(w=>w.includes("Conflicto")),false);car=sceneTick(car,tv);
}
eq(car.served>0,true);eq(sceneClock(car),"CLK1");eq(sceneClock(scene),"CLK2");
console.log("Escenarios originales: "+n+" comprobaciones de depósito y cruce.");
