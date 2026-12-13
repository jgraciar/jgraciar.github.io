import assert from "node:assert/strict";
import {example,fromGroups,empty,FORMAT,truth} from "./schematic-model.mjs";
import {toBoard} from "./schematic-board.mjs";
import {boardRun} from "./board-model.mjs";
let checks=0;
for(const g of [...["AND","NAND","XOR","XNOR","MAJ","MUX"].map(example),fromGroups(8,[{base:255,mask:0}]),fromGroups(8,[{base:0,mask:0}],true),fromGroups(1,[],false,0),fromGroups(1,[],false,1)]){
 const b=toBoard(g),t=truth(g);
 for(let i=0;i<t.rows.length;i++){const inputs=Object.fromEntries(t.inputs.map((k,j)=>["S"+(k.charCodeAt(0)-64),(i>>(t.inputs.length-j-1))&1]));assert.equal(boardRun({...b,inputs}).leds.LED1,t.rows[i]);checks++}
}
assert.equal(toBoard(example("AND"),{A:1,B:1}).inputs.S1,1);
assert.throws(()=>toBoard(empty()),/Completa/);
const g={format:FORMAT,nodes:[{id:"A",type:"INPUT",name:"A",ins:[]},{id:"B",type:"INPUT",name:"B",ins:[]}]};
let prior="A";for(let i=0;i<40;i++){const id="g"+i;g.nodes.push({id,type:"AND",ins:[prior,"B"]});prior=id}g.nodes.push({id:"Q",type:"OUTPUT",ins:[prior]});assert.throws(()=>toBoard(g),/capacidad/);
console.log("Conversión esquema a protoboard: "+checks+" combinaciones verificadas; rechazo de montaje incompleto y capacidad excedida.");
