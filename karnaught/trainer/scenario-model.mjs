// Reconstrucción didáctica de los escenarios Tourdigital. Las magnitudes son unidades de simulación.
// Depósito: conectores 11, 13 y 15 (fig. 6 y archivo TanqueDeAgua_JK.txt).
// Tráfico: sensores en 6/7; calle 8/9; avenida 12/13/14 (74804conEscenario.txt).
export const sceneNames={none:"Sin escenario",tank:"Depósito de agua",traffic:"Cruce con sensores"};
export function createScene(kind="none"){
 if(!Object.hasOwn(sceneNames,kind))throw Error("Escenario desconocido");
 if(kind==="tank")return {kind,level:10,drain:true,steps:0};
 if(kind==="traffic")return {kind,queue:0,crossing:0,served:0,steps:0};
 return {kind};
}
export function sceneInputs(scene){
 if(scene.kind==="tank")return {EXP11:+(scene.level>=80),EXP13:+(scene.level>=20)};
 if(scene.kind==="traffic")return {EXP6:+(scene.queue>0),EXP7:+(scene.crossing>0)};
 return {};
}
export function sceneClock(scene){return scene.kind==="tank"?"CLK2":"CLK1"}
export function trafficPermission(read){return read("EXP9")===1&&read("EXP8")===0&&read("EXP12")===1&&read("EXP13")===0&&read("EXP14")===0}
export function sceneTick(scene,read,power=true){
 if(scene.kind==="tank"){
  const pump=power&&read("EXP15")===1;
  return {...scene,level:Math.max(0,Math.min(100,scene.level+(pump?7:0)-(scene.drain?3:0))),steps:scene.steps+1};
 }
 if(scene.kind==="traffic"){
  let {queue,crossing,served}=scene;
  if(crossing>0){crossing--;if(crossing===0)served++}
  if(power&&trafficPermission(read)&&queue>0&&crossing===0){queue--;crossing=2}
  return {...scene,queue,crossing,served,steps:scene.steps+1};
 }
 return scene;
}
export function sceneChange(scene,action,value){
 if(scene.kind==="tank"&&action==="drain")return {...scene,drain:!scene.drain};
 if(scene.kind==="tank"&&action==="level"&&Number.isFinite(value))return {...scene,level:Math.max(0,Math.min(100,Math.round(value)))};
 if(scene.kind==="traffic"&&action==="car")return {...scene,queue:Math.min(8,scene.queue+1)};
 return scene;
}
