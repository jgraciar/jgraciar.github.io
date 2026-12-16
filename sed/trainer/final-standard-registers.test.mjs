import assert from "node:assert/strict";
import {models,stepSequential,originalModels} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const vec=(v,k)=>Array.from({length:k},(_,i)=>(v>>i)&1);
const inputs=w=>Object.fromEntries([..."ABCD"].map((k,i)=>[k,(w>>i)&1]));
const check=(r,w)=>{for(const [i,k] of [..."ABCD"].entries())eq(r["Q"+k],(w>>i)&1)};
const sh=models["74LS95"].units[0];
for(let w=0;w<16;w++)for(const DS of [0,1]){
 let a={S:1,CP1:0,CP2:1,DS,...inputs(w)},r=stepSequential(sh,a);eq(r.QA,"X");
 r=stepSequential(sh,{...a,CP2:0},r);check(r,w);
 r=stepSequential(sh,{...a,CP2:0,CP1:1},r);check(r,w);
 r=stepSequential(sh,{...a,CP2:0,CP1:0},r);check(r,w);
 a={...a,S:0,CP2:0,CP1:0};r=stepSequential(sh,a,r);check(r,w);
 r=stepSequential(sh,{...a,CP1:1},r);r=stepSequential(sh,a,r);check(r,((w<<1)&15)|DS);
}
const l=models["74LS375"].units[0];
for(let w=0;w<16;w++)for(let v=0;v<16;v++)for(let g=0;g<4;g++){
 const inp=w=>Object.fromEntries(vec(w,4).map((v,i)=>["D"+(i+1),v]));
 let r=stepSequential(l,{G12:1,G34:1,...inp(w)});
 r=stepSequential(l,{G12:g&1,G34:g>>1,...inp(v)},r);
 for(let i=0;i<4;i++){const expected=((g&(i<2?1:2)?v:w)>>i)&1;eq(r["Q"+(i+1)],expected);eq(r["/Q"+(i+1)],1-expected)}
}
for(const name of ["74LS398","74LS399"]){
 const u=models[name].units[0];
 for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(const WS of [0,1]){
  const i={WS,CLK:0,...Object.fromEntries([..."ABCD"].flatMap((k,j)=>[[k+"1",(a>>j)&1],[k+"2",(b>>j)&1]]))};
  let r=stepSequential(u,i);eq(r.QA,"X");r=stepSequential(u,{...i,CLK:1},r);check(r,WS?b:a);
  for(const k of [..."ABCD"])if("/Q"+k in u.out)eq(r["/Q"+k],1-r["Q"+k]);
  r=stepSequential(u,{...i,CLK:1,WS:1-WS},r);check(r,WS?b:a);
  r=stepSequential(u,{...i,CLK:0,WS:1-WS},r);check(r,WS?b:a);
 }
}
for(const [id,name] of [[7095,"74LS95"],[7375,"74LS375"],[7398,"74LS398"],[7399,"74LS399"]]){
 eq(originalModels[id],name);eq(boardRun(demo("SEQ:"+name)).pins[0].values.length,models[name].size)
}
console.log("Últimos registros 95/375/398/399: "+n+" comprobaciones.");
