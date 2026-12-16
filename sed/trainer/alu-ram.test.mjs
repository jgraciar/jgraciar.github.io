import assert from "node:assert/strict";
import {models,gate,stepSequential} from "./digital-engine.mjs";
import {demo,boardRun} from "./board-model.mjs";
let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const s=models["74LS181"];
const bitvec=(n,k)=>Array.from({length:k},(_,i)=>(n>>i)&1);
for(let A=0;A<16;A++)for(let B=0;B<16;B++)for(let S=0;S<16;S++)for(const M of [0,1])for(const cin of [0,1]){
 const nb=15^B;
 // Directamente de la tabla funcional 2, sin utilizar la descomposición x+y del motor.
 const logical=[~A,~(A|B),~A&B,0,~(A&B),~B,A^B,A&nb,~A|B,~(A^B),B,A&B,15,A|nb,A|B,A][S]&15;
 const arithmetic=[A,A|B,A|nb,15,A+(A&nb),(A|B)+(A&nb),A+nb,(A&nb)+15,A+(A&B),A+B,(A|nb)+(A&B),(A&B)+15,A+A,(A|B)+A,(A|nb)+A,A+15][S]+1-cin;
 // En S=7,11,15 el término -1 tiene representación modular 15; el acarreo sigue la tabla de 4 bits.
 const f=M?logical:arithmetic&15;
 const a=[...bitvec(A,4),...bitvec(B,4),...bitvec(S,4),M,cin];
 for(let j=0;j<4;j++)eq(gate("MSI",a,s.groups[j]),(f>>j)&1);
 eq(gate("MSI",a,s.groups[4]),f===15?"Z":0);
 eq(gate("MSI",a,s.groups[7]),+(arithmetic<16));
 // Reconstrucción independiente del árbol de puertas SDLS136, p. 5.
 // Cada etapa produce dos términos NOR internos (datos activos a nivel bajo).
 const g=[],p=[];
 for(let j=0;j<4;j++){
  const a=(A>>j)&1,b=(B>>j)&1;
  g.push(+( !(a||((S&1)&&b)||((S&2)&&!b)) ));
  p.push(+( !((a&&!b&&(S&4))||(a&&b&&(S&8))) ));
 }
 const X=+( !p.every(Boolean) );
 const Y=+( !(g[3]||(p[3]&&g[2])||(p[3]&&p[2]&&g[1])||(p[3]&&p[2]&&p[1]&&g[0])) );
 const carry=+(!Y||(p.every(Boolean)&&cin));
 eq(gate("MSI",a,s.groups[5]),X);eq(gate("MSI",a,s.groups[6]),Y);eq(gate("MSI",a,s.groups[7]),carry);
}
for(const name of ["74LS170","74LS670"]){
 const spec=models[name],u=spec.units[0],oc=name.endsWith("170");
 let a={WA:0,WB:0,RA:0,RB:0,"/GW":1,"/GR":0,D1:0,D2:0,D3:0,D4:0},r=stepSequential(u,a);
 eq(r.Q1,"X");
 for(let word=0;word<16;word++){
  for(let address=0;address<4;address++){
   const data=bitvec((word+3*address)&15,4);
   a={...a,WA:address&1,WB:address>>1,"/GW":0,...Object.fromEntries(data.map((v,j)=>["D"+(j+1),v]))};
   r=stepSequential(u,a,r);a["/GW"]=1;r=stepSequential(u,a,r);
  }
  for(let address=0;address<4;address++){
   r=stepSequential(u,{...a,RA:address&1,RB:address>>1},r);
   for(let j=0;j<4;j++){const v=((word+3*address)>>j)&1;eq(r["Q"+(j+1)],v&&oc?"Z":v)}
  }
  r=stepSequential(u,{...a,"/GR":1},r);eq(r.Q1,"Z");
 }
 r=stepSequential(u,a,r,false);eq(r.Q1,"Z");eq(stepSequential(u,a,r,true).Q1,"X");
 const b=demo("SEQ:"+name);b.inputs.S9=0;b.inputs.S10=0;b.inputs.S1=1;let sim=boardRun(b);eq(sim.leds.LED1,1);eq(sim.leds.LED2,0);
}
console.log("ALU y memorias: "+n+" comprobaciones.");
