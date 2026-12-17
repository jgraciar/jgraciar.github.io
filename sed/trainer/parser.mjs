function nums(line){if(typeof line!=="string")throw Error("Archivo incompleto");const a=line.trim().split(/\s+/).map(Number);if(a.some(n=>!Number.isSafeInteger(n)))throw Error("Datos no numéricos");return a}
function integer(line){const a=nums(line);if(a.length!==1||a[0]<0||a[0]>100000)throw Error("Contador no válido");return a[0]}
export function parse(text){
 const lines=text.replace(/^\uFEFF/,"").trim().split(/\r?\n/).filter(l=>l.trim());let i=0,version="0.9.5",modules=[],wires=[],chips=[];
 if(/^Version\s+0\.9\.7$/i.test(lines[0]?.trim())){
  version="0.9.7";i++;let n=integer(lines[i++]);for(let k=0;k<n;k++){let a=nums(lines[i++]);if(a.length<7)throw Error("Módulo incompleto");modules.push({nativeRecord:a.slice(),type:a[0],x:a[1],y:a[2],w:a[3],h:a[4],id:a[6]})}
  const section=integer(lines[i++]);if(section!==0)throw Error("Sección adicional 0.9.7 aún no compatible");
  n=integer(lines[i++]);for(let k=0;k<n;k++){let a=nums(lines[i++]);if(a.length!==18)throw Error("Cable 0.9.7 no reconocido");wires.push({nativeRecord:a.slice(),color:a[0],points:a.slice(2,14),endpoints:a.slice(14)})}
  n=integer(lines[i++]);for(let k=0;k<n;k++){let a=nums(lines[i++]);if(a.length<10)throw Error("Integrado 0.9.7 incompleto");chips.push({nativeRecord:a.slice(),id:a[0],pins:a[2],x:a[3],y:a[4],module:a[9]})}
 }else{
  let n=integer(lines[i++]);for(let k=0;k<n;k++){let a=nums(lines[i++]);if(a[0]<0||a.length!==5+2*a[0])throw Error("Cable 0.9.5 no reconocido");wires.push({nativeRecord:a.slice(),color:a[1],points:a.slice(5),endpoints:a.slice(3,5)})}
  let a=nums(lines[i++]);if(a[0]<0||a.length!==1+3*a[0])throw Error("Registro de integrados incorrecto");for(let j=1;j<a.length;j+=3)chips.push({nativeRecord:a.slice(j,j+3),id:a[j],x:a[j+1],y:a[j+2]})
 }
 if(i!==lines.length)throw Error("Datos adicionales no interpretados");return {version,modules,wires,chips};
}
export function evaluate(type,a,b,s){switch(type){case"AND":return a&b;case"OR":return a|b;case"NOT":return 1-a;case"NAND":return 1-(a&b);case"NOR":return 1-(a|b);case"XOR":return a^b;case"XNOR":return 1-(a^b);case"MUX":return s?b:a;default:throw Error("Puerta desconocida")}}