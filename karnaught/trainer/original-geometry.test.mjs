import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {parse} from "./parser.mjs";
import {socket} from "./digital-engine.mjs";
import {originalHole,terminal} from "./board-model.mjs";
let n=0,upper=0,lower=0,rails=0;
const cat=JSON.parse(readFileSync(new URL("./catalog.json",import.meta.url),"utf8"));
for(const g of cat){const entries=JSON.parse(readFileSync(new URL("./examples/"+g.key+".json",import.meta.url),"utf8"));for(const item of entries.filter(x=>x.version==="0.9.5")){
 const bytes=Buffer.from(item.data,"base64"),m=parse((item.method===8?inflateRawSync(bytes):bytes).toString("latin1"));
 for(const w of m.wires)for(const id of w.endpoints){
  let x,y;
  const hole=originalHole(id);
  if(/^U\d+\.\d+$/.test(hole)){const [col,row]=hole.slice(1).split(".").map(Number);x=49+13*col;y=255+13*row;upper++}
  else if(/^L\d+\.\d+$/.test(hole)){const [col,row]=hole.slice(1).split(".").map(Number);x=49+13*col;y=346+13*row;lower++}
  else if(/^R\d+\.\d+$/.test(hole)){const [rail,col]=hole.slice(1).split(".").map(Number);x=62+13*col;y=[204,217,437,450][rail];rails++}
  else continue;
  const dist=Math.min(Math.hypot(w.points[0]-x,w.points[1]-y),Math.hypot(w.points.at(-2)-x,w.points.at(-1)-y));
  assert(dist<=6,item.name+" terminal "+id+" "+hole+" distancia "+dist);
  assert.equal(terminal(hole),socket(id));n+=2;
 }
}}
assert.equal(upper,1696);assert.equal(lower,2007);assert.equal(rails,862);
console.log("Geometría Tourdigital: "+n+" comprobaciones; "+upper+" superiores, "+lower+" inferiores, "+rails+" raíles.");
