import assert from "node:assert/strict";
import {demo,boardRun,boardCompile,displayState,displayTerminal,terminal} from "./board-model.mjs";
const patterns=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","cdefg","abc","abcdefg","abcfg"].map(p=>[..."abcdefg"].map(k=>+p.includes(k)).join(""));
let checks=0;const eq=(a,b)=>{assert.equal(a,b);checks++};
for(const kind of ["COUNTDISPLAY2","COUNTDISPLAY3"]){
 const digits=Number(kind.at(-1)),b=demo(kind);eq(b.chips.length,digits*2);
 let prev={},r,c=boardCompile(b);const tick=clk=>{r=boardRun(b,prev,{clocks:{CLK1:clk}});prev=r.outputs};
 const read=d=>displayState(r.values[c.find(displayTerminal(d,"COM"))]??"Z",[..."abcdefg"].map(k=>r.values[c.find(displayTerminal(d,k))]??"Z")).join("");
 const check=i=>{for(let d=1;d<=digits;d++)eq(read(d),patterns[Math.floor(i/10**(d-1))%10]);if(digits===2)eq(read(3),"0000000")};
 tick(0);check(0);b.inputs.S1=1;tick(0);
 for(let i=1;i<=10**digits+5;i++){tick(1);check(i);tick(0)}
 b.inputs.S1=0;tick(0);check(0);
 b.power=false;tick(0);for(let d=1;d<=3;d++)eq(read(d),"0000000");
}
eq(displayTerminal(1,"a"),"DISPa");eq(terminal("DISP2COM"),"DISP2COM");eq(terminal("DISP3g"),"DISP3g");
eq(displayState(0,[0,1,"Z","X",0,1,0]).join(""),"010X010");
console.log("Visualizadores múltiples: "+checks+" comprobaciones, recorrido completo de 00–99 y 000–999.");
