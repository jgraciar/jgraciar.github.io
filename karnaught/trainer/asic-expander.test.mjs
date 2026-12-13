import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {models,stepSequential,socket,compile,simulate} from "./digital-engine.mjs";
import {fromOriginal,boardRun,boardCompile,empty,addWire,demo,originalHole} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
const step=(u,a,old)=>stepSequential(u,{...a,CLK:1},stepSequential(u,{...a,CLK:0},old));
for(const day of [0,1]){
 const u=models["74801"].units[0],a={DAY:day,CLK:0};let r=stepSequential(u,a);
 const seq=day?[[1,0,0,0,0,1],[0,1,0,0,0,1],[0,0,1,1,0,0],[0,0,1,0,1,0]]:[[0,0,1,0,0,0],[0,0,0,0,1,0]];
 for(let i=0;i<20;i++){eq(Object.keys(u.out).map(k=>r[k]),seq[i%seq.length]);r=step(u,a,r)}
}
for(const [name,mod] of [["74802",10],["74803",9]]){
 const u=models[name].units[0];let r=stepSequential(u,{CLK:0});
 for(let i=0;i<mod*3;i++){const word=i%mod;if(mod===9)eq(Object.keys(u.out).map(k=>r[k]),Array.from({length:8},(_,j)=>+(j<word)));else{eq([0,1,2,3].reduce((s,j)=>s+r["Q"+j]*2**j,0),word);eq([..."abcdefg"].map(k=>r[k]).join(""),[..."abcdefg"].map(k=>+"abcdef,bc,abdeg,abcdg,bcfg,acdfg,acdefg,abc,abcdefg,abcdfg".split(",")[word].includes(k)^1).join(""))}r=step(u,{},r)}
}
const u=models["74804"].units[0];let r=stepSequential(u,{CLK:0,SENSOR1:0,SENSOR2:0});let visited=false;
for(let i=0;i<60;i++){r=step(u,{SENSOR1:+(i%12<2),SENSOR2:0},r);eq(r.GA&&r.GB,0);eq(r.RA+r.YA+r.GA,1);eq(r.RB+r.GB,1);if(r.GB)visited=true}eq(visited,true);
eq(socket(979),"CLK2");eq(originalHole(979),"CLK2");for(let i=1;i<=18;i++){eq(socket(981+i),"EXP"+i);eq(originalHole(981+i),"EXP"+i)}
let b=addWire(empty(),"EXP11","LED1","#123456");eq(boardRun(b).leds.LED1,"Z");eq(boardRun(b,{}, {external:{EXP11:1}}).leds.LED1,1);eq(boardRun(b,{}, {external:{EXP11:0}}).leds.LED1,0);
b=addWire(b,"VCC","EXP11","#123456");eq(boardRun(b,{}, {external:{EXP11:0}}).leds.LED1,"X");
const groups=["ASICs","Miscelaneos"];
for(const group of groups){const entries=JSON.parse(readFileSync(new URL("./examples/"+group+".json",import.meta.url),"utf8"));for(const item of entries.filter(x=>group==="ASICs"||x.name==="TanqueDeAgua_JK.txt")){
 const bytes=Buffer.from(item.data,"base64"),m=parse((item.method===8?inflateRawSync(bytes):bytes).toString("latin1")),c=compile(m),b=fromOriginal(m,item.name),bc=boardCompile(b);
 eq(c.unknown,[]);eq(c.externalPorts,bc.externalPorts);eq(c.clocks,bc.clocks);
 for(let k=0;k<8;k++){const external=Object.fromEntries(c.externalPorts.map((p,j)=>[p,(k>>j)&1]));eq(simulate(c,{external}).leds,boardRun(b,{}, {external}).leds)}
}}
for(const name of ["74801","74802","74803","74804"])eq(boardRun(demo("SEQ:"+name)).pins[0].values.length,14);
console.log("ASIC y expansor original: "+n+" comprobaciones.");
