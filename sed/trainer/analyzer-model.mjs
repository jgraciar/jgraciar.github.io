export function appendSample(samples,signals,max=128){
 if(!Number.isInteger(max)||max<1||max>4096)throw Error("Capacidad inválida");
 const values=Object.fromEntries(Object.entries(signals).map(([k,v])=>[k,[0,1,"X","Z"].includes(v)?v:"X"]));
 const last=samples.at(-1);if(last&&JSON.stringify(last.values)===JSON.stringify(values))return samples;
 return [...samples,{step:last?last.step+1:0,values}].slice(-max);
}
export function traceCSV(samples,channels){return ["Paso;"+channels.join(";"),...samples.map(s=>s.step+";"+channels.map(k=>s.values[k]??"Z").join(";"))].join("\n")}
