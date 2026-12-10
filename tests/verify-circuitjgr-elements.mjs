import assert from "node:assert/strict";
import {chromium} from "playwright";

const browser=await chromium.launch({headless:true,
 ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
try{
 const page=await browser.newPage({locale:"es-ES",viewport:{width:1280,height:800}});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>{
  const fillText=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
   if(["FV+","FV−","BAT+","BAT−"].includes(text)){
    const m=this.getTransform(),r=this.canvas.getBoundingClientRect();
    window.pvLabels??={};
    window.pvLabels[text]={
     x:r.left+(m.a*x+m.c*y+m.e)*r.width/this.canvas.width,
     y:r.top+(m.b*x+m.d*y+m.f)*r.height/this.canvas.height
    };
   }
   return fillText.call(this,text,x,y,...rest);
  };
 });
 await page.goto("http://127.0.0.1:8767/circuitjgr-core.html",{waitUntil:"domcontentloaded"});
 await page.locator("#lab-start-modal").waitFor({state:"visible",timeout:30000});
 await page.locator("#lab-start-accept").click();
 await page.waitForFunction(()=>!!window.CircuitJS1?.getElements&&
   window.CircuitJS1?.getTime?.()>0.02,null,{timeout:90000});
 const start=await page.evaluate(()=>{
   const sim=window.CircuitJS1;
   const elms=Array.from(sim.getElements());
   const meters=elms.filter(e=>e.getType()==="WattmeterTrueElm");
   return {types:elms.map(e=>e.getType()),meters:meters.length,
     readings:meters.map(e=>e.getInfo()),time:sim.getTime()};
 });
 assert.equal(start.meters,2,"El circuito didáctico de inicio debe conservar los dos vatímetros de Aron");
 assert(start.readings.every(x=>x.length>3),"Los vatímetros deben ofrecer lecturas");
 console.log("OK: dos vatímetros de Aron y simulación en marcha");

 const head='<cir f="1" ts="0.00001" ic="12" cb="50" pb="50" vr="20" mts="5e-11">';
 const source='<v x="80 304 80 448" f="0" wf="1" fr="50" maxv="14.142135623730951"/>'+
   '<g x="80 448 80 480" f="0"/>';
 const tail='</cir>';
 const bridge=head+source+
  '<w x="80 304 256 304" f="0"/>'+
  '<FilteredBridge x="256 304 352 304" f="0" r="200" c="0.002"/>'+
  '<w x="352 304 352 448" f="0"/>'+
  '<w x="352 448 80 448" f="0"/>'+tail;
 const z=head+source+
  '<w x="80 304 256 304" f="0"/>'+
  '<Impedance x="256 304 352 304" f="0" mode="1" displayMode="1" f0="50" r="8" l="0.0159154943091895" c="0"/>'+
  '<w x="352 304 352 448" f="0"/>'+
  '<w x="352 448 80 448" f="0"/>'+tail;
 const pv=head+source+
  '<w x="80 304 288 304" f="0"/>'+
  '<r x="288 304 288 448" f="0" r="100"/>'+
  '<w x="288 448 80 448" f="0"/>'+
  '<PVInverter x="400 448 400 304" f="0" pvP="0.5" pvQ="0" pvV="10" pvF="50" pvPhase="0"/>'+
  '<w x="400 304 288 304" f="0"/>'+
  '<w x="400 448 288 448" f="0"/>'+tail;

 for(const [label,xml,kind,tagName,posts,checks] of [
  ["Impedancia Z",z,"ImpedanceElm","Impedance",2,{r:"8",f0:"50",mode:"1"}],
  ["Inversor fotovoltaico",pv,"PVInverterElm","PVInverter",6,{pvP:"0.5",pvQ:"0",x:"400 448 400 304"}],
  ["Rectificador filtrado",bridge,"FilteredBridgeElm","FilteredBridge",2,{r:"200",c:"0.002"}]
 ]){
  await page.evaluate(text=>{
    const sim=window.CircuitJS1;
    sim.importCircuit(text,false);
  },xml);
  await page.waitForFunction(expected=>{
    const sim=window.CircuitJS1;
    return sim?.getTime?.()>0.03&&
      Array.from(sim.getElements()).some(e=>e.getType()===expected);
  },kind,{timeout:60000});
  const data=await page.evaluate(({kind,tagName})=>{
    const sim=window.CircuitJS1;
    const elm=Array.from(sim.getElements()).find(e=>e.getType()===kind);
    const xml=sim.exportCircuit();
    const tag=new DOMParser().parseFromString(xml,"application/xml").querySelector(tagName);
    return {count:Array.from(sim.getElements()).filter(e=>e.getType()===kind).length,
      posts:elm?.getPostCount(),current:elm?.getCurrent(),voltage:elm?.getVoltageDiff(),
      info:elm?.getInfo(),attributes:tag?Object.fromEntries([...tag.attributes]
       .map(a=>[a.name,a.value])):null,simTime:sim.getTime(),xml};
  },{kind,tagName});
  assert.equal(data.count,1,label+": elemento no reconocido o duplicado");
  assert.equal(data.posts,posts,label+": número de bornes incorrecto");
  assert(Number.isFinite(data.current)&&Number.isFinite(data.voltage),
    label+": tensión o corriente no finita");
  assert(data.info?.length>0,label+": información del elemento ausente");
  for(const [key,value] of Object.entries(checks))
    assert.equal(data.attributes?.[key],value,label+": atributo XML "+key+" no se conserva");
  const after=await page.evaluate(({xml,kind,tagName})=>{
    const sim=window.CircuitJS1;
    sim.importCircuit(xml,false);
    const elms=Array.from(sim.getElements()).filter(e=>e.getType()===kind);
    const tag=new DOMParser().parseFromString(sim.exportCircuit(),"application/xml").querySelector(tagName);
    return {count:elms.length,posts:elms[0]?.getPostCount(),
      attributes:tag?Object.fromEntries([...tag.attributes]
       .map(a=>[a.name,a.value])):null};
  },{xml:data.xml,kind,tagName});
  assert.equal(after.count,1,label+": importación/exportación pierde el elemento");
  assert.equal(after.posts,posts,label+": importación altera los bornes");
  for(const [key,value] of Object.entries(checks))
    assert.equal(after.attributes?.[key],value,label+": atributo modificado tras reimportar: "+key);
  console.log("OK:",label,"modelo eléctrico, magnitudes finitas y persistencia XML");
 }

 // Los cuatro rótulos del símbolo delimitan su centro en el lienzo.
 await page.evaluate(xml=>{
  window.pvLabels={};
  window.CircuitJS1.importCircuit(xml,false);
 },pv);
 await page.waitForFunction(()=>Object.keys(window.pvLabels??{}).length===4);
 const symbol=await page.evaluate(()=>{
  const points=Object.values(window.pvLabels);
  return {
   x:points.reduce((sum,p)=>sum+p.x,0)/points.length,
   y:points.reduce((sum,p)=>sum+p.y,0)/points.length
  };
 });
 await page.mouse.dblclick(symbol.x,symbol.y);
 const dialog=page.locator("dialog.circuitDialog[open]");
 const inputMode=dialog.locator("select").filter({has:page.locator("option",{
  hasText:/^Elementos conectados$/
 })});
 assert.equal(await inputMode.inputValue(),"Datos introducidos");
 await inputMode.selectOption({label:"Elementos conectados"});
 assert.equal(await inputMode.inputValue(),"Elementos conectados");
 const readInputMode=()=>page.evaluate(()=>{
  const xml=window.CircuitJS1.exportCircuit();
  return new DOMParser().parseFromString(xml,"application/xml")
   .querySelector("PVInverter").getAttribute("pvInput");
 });
 assert.equal(await readInputMode(),"connected");
 await inputMode.selectOption({label:"Datos introducidos"});
 assert.equal(await inputMode.inputValue(),"Datos introducidos");
 assert.notEqual(await readInputMode(),"connected");
 await dialog.getByRole("button",{name:"OK",exact:true}).click();

 const grid='<v x="80 448 80 304" f="0" wf="1" fr="50" maxv="325.2691193458119"/>';
 const ground='<g x="80 448 80 480" f="0"/>';
 const wire=(x1,y1,x2,y2)=>`<w x="${x1} ${y1} ${x2} ${y2}" f="0"/>`;
 const panels=(irradiance)=>
  `<PVGenerator x="320 352 320 384" f="0" pvIrradiance="${irradiance}"/>`+
  wire(320,352,352,352)+wire(320,384,352,384);
 const accumulator=
  '<Battery x="512 352 512 384" f="0" r0="0.1" r1="0.01" c1="1" cap="100" bt="-1">0=42\n100=48\n</Battery>'+
  wire(512,352,448,352)+wire(512,384,448,384);
 const inverterCircuit=({mode="grid",source="",connected=true}={})=>
  head.replace('ic="12"','ic="80"')+(mode==="grid"?grid:"")+ground+
  wire(80,448,288,448)+wire(288,448,400,448)+
  (mode==="grid"?wire(80,304,288,304):"")+wire(288,304,400,304)+
  '<r x="288 304 288 448" f="0" r="100"/>'+
  `<PVInverter x="400 448 400 304" f="0" pvMode="${mode}" ${connected?'pvInput="connected"':""} pvP="120" pvV="230" pvF="50"/>`+
  source+tail;
 async function measureInverter(xml,warmup=0.02){
  await page.evaluate(({xml,warmup})=>{
   const sim=window.CircuitJS1;
   sim.setSimRunning(false);
   sim.importCircuit(xml,false);
   sim.setMaxTimeStep(0.00001);
   const elements=sim.getElements();
   const inverter=elements.find(e=>e.getType()==="PVInverterElm");
   const generator=elements.find(e=>e.getType()==="PVGeneratorElm");
   const battery=elements.find(e=>e.getType()==="BatteryElm");
   const start=sim.getTime()+warmup;
   const stop=start+0.04;
   let samples=0,voltage2=0,acWatts=0,pvWatts=0,batWatts=0;
   let finite=true;
   window.pvMeasurement=null;
   sim.ontimestep=()=>{
    const t=sim.getTime();
    if(t<start)return;
    if(t>=stop){
     sim.setSimRunning(false);
     sim.ontimestep=null;
     window.pvMeasurement={samples,finite,voltageRms:Math.sqrt(voltage2/samples),
      ac:acWatts/samples,pv:pvWatts/samples,bat:batWatts/samples};
     return;
    }
    const v=inverter.getVoltage(1)-inverter.getVoltage(0);
    const i=inverter.getCurrent();
    const pvVoltage=inverter.getVoltage(2)-inverter.getVoltage(3);
    const batVoltage=inverter.getVoltage(4)-inverter.getVoltage(5);
    const pvCurrent=generator?.getCurrent()??0;
    const batCurrent=battery?.getCurrent()??0;
    finite&&=[v,i,pvVoltage,batVoltage,pvCurrent,batCurrent].every(Number.isFinite);
    samples++;
    voltage2+=v*v;
    acWatts+=v*i;
    pvWatts+=pvVoltage*pvCurrent;
    batWatts+=batVoltage*batCurrent;
   };
   sim.setSimRunning(true);
  },{xml,warmup});
  await page.waitForFunction(()=>window.pvMeasurement!==null,null,{timeout:60000});
  const measured=await page.evaluate(()=>window.pvMeasurement);
  assert(measured.finite&&measured.samples>200,JSON.stringify(measured));
  return measured;
 }
 const manual=await measureInverter(inverterCircuit({source:panels(1000),connected:false}));
 assert(Math.abs(manual.ac-120)<0.2,"La consigna manual debe seguir activa con panel cableado");
 assert(Math.abs(manual.pv)<0.01,"El modo manual no debe cargar el panel");
 const disconnected=await measureInverter(inverterCircuit());
 assert(Math.abs(disconnected.ac)<0.01,"Sin entrada CC no debe inyectar la consigna manual");
 const bright=await measureInverter(inverterCircuit({source:panels(1000)}));
 assert(bright.ac>2800&&bright.pv>2800,"El panel debe alimentar la inyección: "+JSON.stringify(bright));
 assert(Math.abs(bright.ac-bright.pv)<10,"El modelo ideal debe conservar la potencia FV");
 const dim=await measureInverter(inverterCircuit({source:panels(500)}));
 assert(dim.ac>1000&&dim.ac<bright.ac*0.8,"La inyección debe seguir la irradiancia");
 const dark=await measureInverter(inverterCircuit({source:panels(0)}));
 assert(Math.abs(dark.ac)<0.01,"Un panel sin irradiancia no debe alimentar la salida");
 const stored=await measureInverter(inverterCircuit({source:accumulator}));
 assert(stored.ac>500&&stored.bat>500,"El acumulador debe alimentar la inyección: "+JSON.stringify(stored));
 const combined=await measureInverter(inverterCircuit({source:panels(500)+accumulator}));
 assert(combined.ac>dim.ac&&combined.pv>1000&&combined.bat>500,
  "Ambas entradas deben poder alimentar el inversor: "+JSON.stringify(combined));

 const saved=await page.evaluate(()=>window.CircuitJS1.exportCircuit());
 assert(saved.includes('pvInput="connected"'),"El origen CC debe exportarse con el circuito");
 const restored=await measureInverter(saved);
 assert(Math.abs(restored.ac-combined.ac)<10,"El origen CC y su cableado deben conservarse al volver a importar");
 const islandOff=await measureInverter(inverterCircuit({mode:"island"}));
 assert(islandOff.voltageRms<0.01,"La salida aislada debe quedar sin tensión si falta CC");
 const islandOn=await measureInverter(inverterCircuit({mode:"island",source:accumulator}),0.3);
 assert(islandOn.voltageRms>220&&islandOn.bat>450,
  "La salida aislada debe alimentar la carga desde el acumulador: "+JSON.stringify(islandOn));
 console.log("OK: símbolo, selector CC, panel, acumulador y salida aislada del inversor FV");
 assert.deepEqual(errors,[],"Errores JavaScript del simulador");
}finally{
 await browser.close();
}
