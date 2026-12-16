import assert from "node:assert/strict";
import {models,stepSequential,gate} from "./digital-engine.mjs";
import {demo,boardRun,boardCompile,displayState} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const num=r=>["QA","QB","QC","QD"].reduce((s,k,i)=>s+(r[k]<<i),0);
for(const suffix of [192,193]){const u=models["74LS"+suffix].units[0],mod=u.mod;let a={CLR:1,"/LOAD":1,UP:1,DOWN:1,A:0,B:0,C:0,D:0},r=stepSequential(u,a);eq(num(r),0);a.CLR=0;r=stepSequential(u,a,r);
for(let i=1;i<=2*mod;i++){r=stepSequential(u,{...a,UP:0},r);eq(r["/CO"],+(i%mod!==0));r=stepSequential(u,a,r);eq(num(r),i%mod)}
for(let i=1;i<=2*mod;i++){r=stepSequential(u,{...a,DOWN:0},r);eq(r["/BO"],+(i%mod!==1));r=stepSequential(u,a,r);eq(num(r),(mod-i%mod)%mod)}
r=stepSequential(u,{...a,"/LOAD":0,A:1,C:1},r);eq(num(r),5);r=stepSequential(u,{...a,CLR:1,"/LOAD":0,A:1,C:1},r);eq(num(r),0)}
const u=models["74LS194"].units[0];for(let word=0;word<16;word++)for(let mode=0;mode<4;mode++)for(let serial=0;serial<2;serial++){let a={"/CLR":1,CLK:0,S0:mode&1,S1:mode>>1,SR:serial,SL:serial,A:1,B:0,C:1,D:0};let old={powered:true,clk:0,word:Array.from({length:4},(_,i)=>(word>>i)&1)};const r=stepSequential(u,{...a,CLK:1},old);eq(num(r),[word,((word<<1)|serial)&15,(word>>1)|(serial<<3),5][mode]);eq(num(stepSequential(u,{...a,"/CLR":0},r)),0)}
const pattern=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","cdefg","abc","abcdefg","abcfg","deg","cdg","bfg","adfg","defg",""];
const s=models["74LS47"];for(let i=0;i<16;i++)for(let ctrl=0;ctrl<8;ctrl++){const a=[...Array.from({length:4},(_,k)=>(i>>k)&1),ctrl&1,(ctrl>>1)&1,(ctrl>>2)&1];const lit=!a[5]?"":!a[4]?"abcdefg":!a[6]&&!i?"":pattern[i];s.groups.forEach((g,j)=>eq(gate("MSI",a,g),lit.includes("abcdefg"[j])?0:"Z"))}
function readDisplay(b,prev={},clk=0){const c=boardCompile(b),r=boardRun(b,prev,{clocks:{CLK1:clk}});return {r,segments:displayState(r.values[c.find("DISPCOM")]??"Z",[..."abcdefg"].map(k=>r.values[c.find("DISP"+k)]??"Z"))}}
let b=demo("DISPLAY47");for(let i=0;i<16;i++){b.inputs=Object.fromEntries(Array.from({length:4},(_,k)=>["S"+(k+1),(i>>k)&1]));eq(readDisplay(b).segments.join(""),[..."abcdefg"].map(k=>+pattern[i].includes(k)).join(""))}
b=demo("COUNTDISPLAY");let r=readDisplay(b);eq(r.segments.join(""),"1111110");b.inputs.S1=1;r=readDisplay(b,r.r.outputs,0);
for(let i=1;i<=20;i++){r=readDisplay(b,r.r.outputs,1);eq(r.segments.join(""),[..."abcdefg"].map(k=>+pattern[i%10].includes(k)).join(""));r=readDisplay(b,r.r.outputs,0)}
console.log("Reversibles, registro universal y display: "+n+" comprobaciones.");
