// Funciones de los cuatro ASIC contrastadas con las transiciones x86 originales.
const asicDay={"100001":"010001","010001":"001100","001100":"001010","001010":"100001","001001":"100001"};
const asicNight={"001001":"000001","000001":"010000","010000":"000001"};
const asicSegments=["0000001","1001111","0010010","0000110","1001100","0100100","0100000","0001111","0000000","0000100"];
const asicBits=(n,k)=>Array.from({length:k},(_,i)=>(n>>i)&1);
export function initialAsic(kind){return {latch:1,count:0,lights:kind==="ASIC801"?"100001":kind==="ASIC804"?"00000":"",ready:kind!=="ASIC802"}}
export function asicOutputs(kind,s){
 if(kind==="ASIC801")return [...s.lights].map(Number);
 if(kind==="ASIC802")return s.ready?[...asicBits(s.count,4),...[...asicSegments[s.count]].map(Number)]:Array(11).fill(0);
 if(kind==="ASIC803")return Array.from({length:8},(_,i)=>+(i>=8-s.count));
 if(kind==="ASIC804")return [...[...s.lights].map(Number),...asicBits(s.count,4)];
 throw Error("ASIC no reconocido");
}
export function advanceAsic(kind,s,a){
 const clk=a.CLK;let {count,lights}=s;
 if(s.latch===0&&clk===1){
  if(kind==="ASIC801")lights=(a.DAY?asicDay:asicNight)[lights]??"001001";
  else if(kind==="ASIC802")count=(count+1)%10;
  else if(kind==="ASIC803")count=(count+1)%9;
  else if(kind==="ASIC804"){
   if(lights==="00000")lights="10010";
   else if(lights==="10010")lights="00110";
   else if(lights==="00110"){if(a.SENSOR1||a.SENSOR2){lights="01010";count=0}}
   else if(lights==="01010"){if(count<=2)count++;else{lights="10001";count=0}}
   else if(lights==="10001"){if(count<=3)count++;else{lights="00110";count=0}}
   else lights="10010";
  }
 }
 return {latch:clk,count,lights,ready:true};
}
export function stepOriginalAsic(u,a,old={},powered=true){
 const keys=Object.keys(u.out),inputs=Object.keys(u.in),out=values=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
 if(!powered)return {asicStates:[],signature:"",clk:"X",powered:false,invalid:false,...out(keys.map(()=>"Z"))};
 // X/Z son una extensión web. Un mismo vector no representa nuevos flancos
 // durante las iteraciones de asentamiento del motor.
 const signature=inputs.map(k=>a[k]===0?"0":a[k]===1?"1":"?").join("");
 if(old.powered&&old.signature===signature&&Array.isArray(old.asicStates)&&old.asicStates.length)return old;
 const candidates=old.powered&&old.asicStates?.length?old.asicStates:[initialAsic(u.kind)],next=new Map();
 for(let mask=0;mask<2**inputs.length;mask++){
  const vector=Object.fromEntries(inputs.map((k,i)=>[k,(mask>>i)&1]));
  if(inputs.some(k=>(a[k]===0||a[k]===1)&&a[k]!==vector[k]))continue;
  for(const s of candidates){const n=advanceAsic(u.kind,s,vector);next.set(JSON.stringify(n),n)}
 }
 const states=[...next.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,s])=>s),values=states.map(s=>asicOutputs(u.kind,s));
 const merged=keys.map((_,i)=>values.every(v=>v[i]===values[0][i])?values[0][i]:"X");
 return {asicStates:states,signature,clk:a.CLK===0||a.CLK===1?a.CLK:"X",powered:true,invalid:false,...out(merged)};
}
