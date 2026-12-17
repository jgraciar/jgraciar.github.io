// Serialize the observed native record layouts, preserving opaque fields.
// This operates on parsed native records, not arbitrary SED protoboards.
export function serializeNative(project,{newline="\r\n"}={}){
 if(!["\r\n","\n"].includes(newline))throw Error("Fin de línea no válido");
 const {version,modules,wires,chips}=project;
 if(!["0.9.5","0.9.7"].includes(version))throw Error("Versión no compatible");
 const modern=version==="0.9.7", lines=[];
 function record(item,min,exact=false){
  const a=item.nativeRecord;
  if(!Array.isArray(a)||a.length<min||(exact&&a.length!==min)||!a.every(Number.isSafeInteger))throw Error("Registro nativo ausente o inválido");
  return a.slice();
 }
 function emit(a){if(!a.every(Number.isSafeInteger))throw Error("Campo nativo no entero");lines.push(a.join(" "))}
 function count(a){if(!Array.isArray(a)||a.length>100000)throw Error("Contador no válido");emit([a.length])}
 if(modern){
  lines.push("Version 0.9.7");count(modules);
  for(const m of modules){const a=record(m,7);[a[0],a[1],a[2],a[3],a[4],a[6]]=[m.type,m.x,m.y,m.w,m.h,m.id];emit(a)}
  emit([0]);
 }else if(modules.length)throw Error("Módulos no representables en 0.9.5");
 count(wires);
 for(const w of wires){
  const a=record(w,modern?18:5,modern);
  if(!Array.isArray(w.points)||!Array.isArray(w.endpoints)||w.points.length%2||w.endpoints.length!==(modern?4:2))throw Error("Geometría no representable");
  if(modern){if(w.points.length!==12)throw Error("Cable 0.9.7 requiere seis puntos");a[0]=w.color;a.splice(2,16,...w.points,...w.endpoints);emit(a)}
  else{if(a[0]<0||a.length!==5+2*a[0])throw Error("Registro de cable inválido");emit([w.points.length/2,w.color,a[2],...w.endpoints,...w.points])}
 }
 if(modern){count(chips);for(const c of chips){const a=record(c,10);[a[0],a[2],a[3],a[4],a[9]]=[c.id,c.pins,c.x,c.y,c.module];emit(a)}}
 else{if(chips.length>100000)throw Error("Contador no válido");const row=[chips.length];for(const c of chips){record(c,3,true);row.push(c.id,c.x,c.y)}emit(row)}
 return lines.join(newline)+newline;
}
