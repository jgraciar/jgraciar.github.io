import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {models,compile,simulate} from "./digital-engine.mjs";
import {demo,empty,validate,addChip,addWire,boardCompile,boardRun,pinHole,terminal,fromOriginal} from "./board-model.mjs";
let checks=0;
function eq(a,b){assert.equal(a,b);checks++}
for(const [name,truth] of Object.entries({AND:[0,0,0,1],NAND:[1,1,1,0],NOR:[1,0,0,0],OR:[0,1,1,1],NOT:[1,1,0,0],XOR:[0,1,1,0],CMOS:[0,1,1,1]}))for(let i=0;i<4;i++){const b=demo(name);b.inputs={S1:i>>1,S2:i&1};eq(boardRun(b).leds.LED1,truth[i])}
for(let i=0;i<8;i++){const b=demo("MAJ");b.inputs={S1:i>>2,S2:(i>>1)&1,S3:i&1};eq(boardRun(b).leds.LED1,+([b.inputs.S1,b.inputs.S2,b.inputs.S3].filter(Boolean).length>=2))}
for(const name of Object.keys(models)){const b=addChip(empty(),name,0);const s=models[name];const size=s.size??s.vcc;for(const p of [s.vcc,s.gnd])eq(pinHole(b.chips[0],p),p<=size/2?"L"+(p-1)+".0":"U"+(size-p)+".4");eq(boardCompile(b).chips[0].pins.length,size+1)}
let b=demo();b.power=false;eq(boardRun(b).leds.LED1,"Z");b.power=true;b.wires=b.wires.filter(w=>w.a!=="VCC");eq(boardRun(b).leds.LED1,"Z");
eq(terminal("U12.0"),terminal("U12.4"));eq(terminal("R2.0"),terminal("R2.59"));assert.notEqual(terminal("U12.0"),terminal("L12.0"));
assert.throws(()=>addChip(demo(),"74LS00",11));assert.throws(()=>addChip(empty(),"74LS133",60));assert.throws(()=>addWire(empty(),"U64.0","GND","#000000"));assert.throws(()=>validate({...empty(),format:"other"}));assert.throws(()=>addWire(empty(),"GND","GND","#000000"));checks+=5;
b=addWire(empty(),"VCC","GND","#000000");assert(boardRun(b).warnings.some(x=>x.includes("Conflicto")));checks++;
const items=JSON.parse(readFileSync(new URL("./examples/PuertasBasicas.json",import.meta.url),"utf8"));
let imported=0,skipped=0;
for(const item of items){const bytes=Buffer.from(item.data,"base64"),m=parse((item.method===8?inflateRawSync(bytes):bytes).toString("latin1"));let board;try{board=fromOriginal(m,item.name)}catch(e){skipped++;continue}
 const c=compile(m),d=boardCompile(board);
 assert.deepEqual(c.inputs,d.inputs);assert.deepEqual(c.leds,d.leds);
 for(const val of [0,1]){const inputs=Object.fromEntries(c.inputs.map(k=>[k,val]));board.inputs=inputs;assert.deepEqual(boardRun(board).leds,simulate(c,{inputs}).leds);checks++}imported++;
}
assert.equal(imported,23);assert.equal(skipped,1);assert.throws(()=>terminal("U01.0"));assert.throws(()=>terminal("R1.01"));console.log("Protoboard: "+checks+" comprobaciones; "+imported+" ejemplos básicos editables; "+skipped+" con terminales o posiciones no compatibles.");
