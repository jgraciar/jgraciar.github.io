import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {socket,compile,simulate} from "./digital-engine.mjs";
import {fromOriginal,boardCompile,boardRun,displayTerminal,displayState} from "./board-model.mjs";
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
for(let i=18;i<=41;i++)eq(socket(i),displayTerminal(Math.floor((i-18)/8)+1,"abcdefgp"[(i-18)%8]));
eq(socket(42),"CLK1");eq(socket(43),"CLK1");eq(socket(44),"N44");
const examples=[["PuertasBasicas","Test7402_CadenaDeInversores.txt"],["Flipflops","Test7474_GeneradorPulsoSincrono.txt"],["Registros","Test74174_Libre.txt"],["Descodificadores","Test7447_Libre.txt"],["Descodificadores","Test74138_con7447.txt"],["Miscelaneos","LetrasEn7segmentos.txt"]];
for(const [group,name] of examples){
 const e=JSON.parse(readFileSync(new URL("./examples/"+group+".json",import.meta.url),"utf8")).find(x=>x.name===name);
 assert(e,name);const bytes=Buffer.from(e.data,"base64"),m=parse((e.method===8?inflateRawSync(bytes):bytes).toString("latin1"));
 const original=compile(m),board=fromOriginal(m,name),converted=boardCompile(board);
 eq(original.unknown,[]);eq(original.clocks,converted.clocks);eq(original.inputs,converted.inputs);
 const ports=[...original.used].filter(k=>k.startsWith("DISP"));
 let p={},q={};for(let k=0;k<32;k++){
  const inputs=Object.fromEntries(original.inputs.map((key,i)=>[key,(k>>i)&1]));
  const clocks={CLK1:k%2};board.inputs=inputs;const r=simulate(original,{inputs,clocks,previous:p}),s=boardRun(board,q,{clocks});p=r.outputs;q=s.outputs;
  eq(r.leds,s.leds);for(const key of ports)eq(r.values[original.find(key)],s.values[converted.find(key)]);
 }
}
console.log("Periféricos Tourdigital: "+checks+" comprobaciones de reloj, terminales y equivalencia.");
