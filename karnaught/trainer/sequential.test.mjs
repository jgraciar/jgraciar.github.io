import assert from "node:assert/strict";
import {models,stepSequential,seqNames} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
let checks=0;const eq=(a,b)=>{assert.equal(a,b);checks++};
for(const name of ["74LS74","74LS112"]){const u=models[name].units[0],edge=u.edge,base={"/PRE":1,"/CLR":1,CLK:1-edge,D:0,J:0,K:0};let r=stepSequential(u,{...base,"/CLR":0});eq(r.Q,0);eq(r["/Q"],1);r=stepSequential(u,{...base,"/PRE":0},r);eq(r.Q,1);r=stepSequential(u,{...base,"/PRE":0,"/CLR":0},r);eq(r.Q,1);eq(r["/Q"],1);eq(r.invalid,true);r=stepSequential(u,base,r);eq(r.Q,"X");r=stepSequential(u,base,r,false);eq(r.Q,"Z")}
const d=models["74LS74"].units[0];for(let q=0;q<2;q++)for(let bit=0;bit<2;bit++){let r=stepSequential(d,{"/PRE":1,"/CLR":1,D:bit,CLK:0},{powered:true,q,clk:0});eq(r.Q,q);r=stepSequential(d,{"/PRE":1,"/CLR":1,D:bit,CLK:1},r);eq(r.Q,bit);r=stepSequential(d,{"/PRE":1,"/CLR":1,D:1-bit,CLK:1},r);eq(r.Q,bit)}
const jk=models["74LS112"].units[0];for(let q=0;q<2;q++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){const a={"/PRE":1,"/CLR":1,J:j,K:k,CLK:1};let r=stepSequential(jk,a,{powered:true,q,clk:0});eq(r.Q,q);r=stepSequential(jk,{...a,CLK:0},r);eq(r.Q,j?(k?1-q:1):(k?0:q));}
for(const u of models["74LS279"].units){const a={"/CLR":1,"/S":1,"/S2":1};let r=stepSequential(u,{...a,"/CLR":0});eq(r.Q,0);r=stepSequential(u,{...a,"/S":0},r);eq(r.Q,1);r=stepSequential(u,a,r);eq(r.Q,1);r=stepSequential(u,{...a,"/CLR":0},r);eq(r.Q,0);r=stepSequential(u,{...a,"/S":0,"/CLR":0},r);eq(r.invalid,true)}
for(const kind of ["T","DIV2","COUNT2","SHIFT2"]){let b=demo(kind),prev={},r;const tick=(clk)=>{r=boardRun(b,prev,{clocks:{CLK1:clk}});prev=r.outputs;return r};tick(0);eq(r.leds.LED1,0);b.inputs.S1=1;tick(0);eq(r.leds.LED1,0);
 if(kind==="SHIFT2"){for(const v of [1,0,1,1,0]){const before=r.leds.LED1;b.inputs.S2=v;tick(0);tick(1);eq(r.leds.LED1,v);eq(r.leds.LED3,before);tick(0)}}else for(let i=1;i<=8;i++){tick(1);tick(0);eq(r.leds.LED1,i%2);if(kind==="COUNT2")eq(r.leds.LED3,(i>>1)&1)}
 b.power=false;tick(0);eq(r.leds.LED1,"Z");b.power=true;tick(0);eq(r.leds.LED1,"X");
}
for(const name of seqNames){const b=demo("SEQ:"+name);eq(boardRun(b).pins[0].values.length,models[name].size??models[name].vcc)}
for(const [j,k,expected] of [[0,0,"X"],[0,1,0],[1,0,1],[1,1,"X"]]){const r=stepSequential(jk,{"/PRE":1,"/CLR":1,J:j,K:k,CLK:0},{powered:true,q:"X",clk:1});eq(r.Q,expected)}
console.log("Secuencial: "+checks+" comprobaciones de flancos, memoria, reset, cascada y registro.");
