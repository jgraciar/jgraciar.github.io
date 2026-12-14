import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {models,stepSequential} from "./digital-engine.mjs";
import {initialAsic,advanceAsic,asicOutputs} from "./asic-original.mjs";
import {createScene,sceneTick,trafficPermission} from "./scenario-model.mjs";
const fixture=JSON.parse(readFileSync(new URL("./asic-oracle.json",import.meta.url),"utf8"));
let states=0,transitions=0,checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
for(const [name,ref] of Object.entries(fixture.models)){
 const spec=models[name],u=spec.units[0],kind=u.kind,keys=Object.keys(u.out),inputNames=Object.keys(u.in);
 eq(Object.values(u.in),ref.inputs);eq(Object.values(u.out),ref.outputs);eq(spec.originalValidated,true);
 const derived=new Map([[0,initialAsic(kind)]]),queue=[0];
 for(let k=0;k<queue.length;k++){
  const i=queue[k],s=derived.get(i);eq(asicOutputs(kind,s).join(""),ref.values[i]);eq(s.latch,ref.latches[i]);states++;
  for(let mask=0;mask<ref.transitions[i].length;mask++){
   const a=Object.fromEntries(inputNames.map((name,j)=>[name,(mask>>j)&1])),next=advanceAsic(kind,s,a),j=ref.transitions[i][mask];
   eq(asicOutputs(kind,next).join(""),ref.values[j]);eq(next.latch,ref.latches[j]);
   if(derived.has(j))eq(next,derived.get(j));else{derived.set(j,next);queue.push(j)}
   const actual=stepSequential(u,a,{powered:true,asicStates:[s]});
   eq(keys.map(k=>actual[k]).join(""),ref.values[j]);eq(actual.asicStates,[next]);eq(stepSequential(u,a,actual),actual);
   transitions++;
  }
 }
 eq(queue.length,ref.values.length);
 const off=stepSequential(u,{},undefined,false);eq(keys.map(k=>off[k]),keys.map(()=>"Z"));
 for(let mask=0;mask<2**inputNames.length;mask++){const a=Object.fromEntries(inputNames.map((k,j)=>[k,(mask>>j)&1]));eq(keys.map(k=>stepSequential(u,a,off)[k]).join(""),ref.values[ref.transitions[0][mask]])}
}
eq(states,77);eq(transitions,326);
const u=models["74804"].units[0],pulse=(r,a)=>stepSequential(u,{...a,CLK:1},stepSequential(u,{...a,CLK:0},r));
let r=stepSequential(u,{CLK:0,SENSOR1:0,SENSOR2:0});r=pulse(r,{SENSOR1:0,SENSOR2:0});r=pulse(r,{SENSOR1:0,SENSOR2:0});
eq([r.RA,r.YA,r.GA,r.RB,r.GB],[0,0,1,1,0]);
r=pulse(r,{SENSOR1:"X",SENSOR2:0});eq([r.YA,r.GA,r.GB],["X","X",0]);
for(let mask=0;mask<32;mask++){
 const levels=Object.fromEntries(["EXP8","EXP9","EXP12","EXP13","EXP14"].map((k,i)=>[k,(mask>>i)&1]));
 const read=k=>levels[k]??"Z",expected=mask===6;
 eq(trafficPermission(read),expected);const s=sceneTick({...createScene("traffic"),queue:1},read);eq(s.crossing>0,expected);eq(s.queue,expected?0:1);
}
console.log("ASIC originales 0.9.5: "+states+" estados, "+transitions+" transiciones, "+checks+" comprobaciones contra el oráculo x86.");
