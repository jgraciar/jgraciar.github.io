import assert from "node:assert/strict";
import {models,gate} from "./digital-engine.mjs";
import {demo,boardRun,pinHole,addWire} from "./board-model.mjs";
const s=models["7455"],b=demo("GATE:7455");let n=0;
for(const pin of [5,6,9]){assert.equal(s.labels[pin],"NC");assert.equal(s.pins.flat().includes(pin),false);n+=2}
for(let k=0;k<256;k++){
 const input=Array.from({length:8},(_,j)=>(k>>j)&1),expected=+(!((k&15)===15||(k&240)===240));
 const m={...b,inputs:Object.fromEntries(input.map((v,j)=>["S"+(j+1),v]))};
 assert.equal(boardRun(m).leds.LED1,expected);n++;
 for(const pin of [5,6,9]){
  const nc=addWire(m,k&1?"VCC":"GND",pinHole(m.chips[0],pin),"#123456");
  assert.equal(boardRun(nc).leds.LED1,expected);n++;
 }
}
console.log("74LS55 (identificador 7455): "+n+" comprobaciones de función y pines NC.");
