// Karnaught: motor lógico propio; la correspondencia Tourdigital 0.9.5 es inferida de los montajes.
const quad=[[1,2,3],[4,5,6],[9,10,8],[12,13,11]],nor=[[2,3,1],[5,6,4],[8,9,10],[11,12,13]],inv=[[1,2],[3,4],[5,6],[9,8],[11,10],[13,12]],cdor=[[1,2,3],[5,6,4],[8,9,10],[12,13,11]];
export const models={};
for(const [suffix,op,pins] of [["00","NAND",quad],["02","NOR",nor],["04","NOT",inv],["08","AND",quad],["32","OR",quad],["86","XOR",quad]])for(const family of ["LS","HC"])models["74"+family+suffix]={family,op,pins,vcc:14,gnd:7};
models.CD4071B={family:"CMOS",op:"OR",pins:cdor,vcc:14,gnd:7};
// CMOS serie 4000: TI SCHS015C, SCHS021D, SCHS055E y SCHS057C.
export const cmosNames=["CD4071B"];
const cmosTriple=[[1,2,8,9],[3,4,5,6],[11,12,13,10]],cmosDual=[[2,3,4,5,1],[9,10,11,12,13]];
for(const [suffix,op,pins] of [["4001","NOR",cdor],["4002","NOR",cmosDual],["4025","NOR",cmosTriple],["4011","NAND",cdor],["4012","NAND",cmosDual],["4023","NAND",cmosTriple],["4070","XOR",cdor],["4077","XNOR",cdor],["4081","AND",cdor],["4082","AND",cmosDual],["4073","AND",cmosTriple]]){
 const name="CD"+suffix+"B";models[name]={family:"CMOS",op,pins,vcc:14,gnd:7,description:op+" de "+(pins[0].length-1)+" entradas · "+pins.length+" puertas"};cmosNames.push(name);
}

const triple=[[1,2,13,12],[3,4,5,6],[9,10,11,8]],dual4=[[1,2,4,5,6],[9,10,12,13,8]];
for(const [suffix,op,pins] of [["10","NAND",triple],["11","AND",triple],["20","NAND",dual4],["21","AND",dual4],["27","NOR",triple],["30","NAND",[[1,2,3,4,5,6,11,12,8]]]])models["74LS"+suffix]={family:"LS",op,pins,vcc:14,gnd:7};
models["74LS133"]={family:"LS",op:"NAND",pins:[[1,2,3,4,5,6,7,10,11,12,13,14,15,9]],vcc:16,gnd:8};
models["74LS51"]={family:"LS",op:"AOI",pins:[[1,13,12,11,10,9,8],[2,3,4,5,6]],groups:[[3,3],[2,2]],vcc:14,gnd:7};
models["74LS54"]={family:"LS",op:"AOI",pins:[[1,2,3,4,5,9,10,11,12,13,6]],groups:[[2,3,3,2]],vcc:14,gnd:7};
// TI, The TTL Data Book (1976), p. 5-19: 74LS55 no ampliable, a diferencia del 74H55.
// Se conserva la clave 7455 para abrir los archivos anteriores de Tourdigital.
models["7455"]={family:"LS",op:"AOI",pins:[[1,2,3,4,10,11,12,13,8]],groups:[[4,4]],vcc:14,gnd:7,description:"74LS55: dos AND de cuatro entradas seguidas de NOR; pines 5, 6 y 9 NC.",labels:{1:"A",2:"B",3:"C",4:"D",5:"NC",6:"NC",7:"GND",8:"Y",9:"NC",10:"E",11:"F",12:"G",13:"H",14:"VCC"}};
// Modelos combinacionales MSI. Orden de bits: primero el menos significativo.
// Referencias: TI SDLS054, SDLS055A, SDLS058, SDLS014, SDLS013, SDLS109,
// SDLS053B, SDLS095A, SDLS123. Tablas propias, derivadas de la función lógica.
export const msiNames=[];
const bits=(v)=>v.reduce((sum,b,i)=>sum+(b<<i),0);
const bitList=(n,k)=>Array.from({length:k},(_,i)=>(n>>i)&1);
function msi(suffix,category,description,ip,op,fn,size=16){
 const name="74LS"+suffix,inputs=ip.map(p=>p[0]),outputs=op.map(p=>p[0]),labels=Object.fromEntries([...ip,...op,[size/2,"GND"],[size,"VCC"]]);
 if(new Set([...inputs,...outputs,size/2,size]).size!==inputs.length+outputs.length+2||[...inputs,...outputs].some(p=>p<1||p>size))throw Error("Pinout inválido: "+name);
 const table=Uint16Array.from({length:2**inputs.length},(_,k)=>bits(fn(bitList(k,inputs.length))));
 models[name]={family:"LS",op:"MSI",pins:outputs.map(p=>[...inputs,p]),groups:outputs.map((_,bit)=>({table,bit})),inputs,outputs,labels,category,description,size,vcc:size,gnd:size/2};
 msiNames.push(name);
}
const numbered=(p,l)=>p.map((x,i)=>[x,l+i]);
msi("151","Multiplexores","8:1, salidas complementarias",
 [...numbered([4,3,2,1,15,14,13,12],"D"),[11,"A"],[10,"B"],[9,"C"],[7,"/G"]],[[5,"Y"],[6,"W"]],
 a=>{const y=a[11]?0:a[bits(a.slice(8,11))];return[y,1-y]});
msi("153","Multiplexores","Doble 4:1",
 [...numbered([6,5,4,3],"1C"),...numbered([10,11,12,13],"2C"),[14,"A"],[2,"B"],[1,"/1G"],[15,"/2G"]],[[7,"1Y"],[9,"2Y"]],
 a=>{const k=bits(a.slice(8,10));return[a[10]?0:a[k],a[11]?0:a[4+k]]});
for(const suffix of ["157","158"])msi(suffix,"Multiplexores",suffix==="157"?"Cuádruple 2:1":"Cuádruple 2:1 inversor",
 [[2,"1A"],[3,"1B"],[5,"2A"],[6,"2B"],[11,"3A"],[10,"3B"],[14,"4A"],[13,"4B"],[1,"S"],[15,"/G"]],[[4,"1Y"],[7,"2Y"],[9,"3Y"],[12,"4Y"]],
 a=>Array.from({length:4},(_,i)=>(a[9]?0:a[2*i+a[8]])^(suffix==="158"?1:0)));
msi("138","Decodificadores","3:8, salidas activas a 0",
 [[1,"A"],[2,"B"],[3,"C"],[4,"/G2A"],[5,"/G2B"],[6,"G1"]],numbered([15,14,13,12,11,10,9,7],"/Y"),
 a=>Array.from({length:8},(_,i)=>+(a[3]||a[4]||!a[5]||bits(a.slice(0,3))!==i)));
msi("139","Decodificadores","Doble 2:4, salidas activas a 0",
 [[2,"1A"],[3,"1B"],[1,"/1G"],[14,"2A"],[13,"2B"],[15,"/2G"]],[...numbered([4,5,6,7],"/1Y"),...numbered([12,11,10,9],"/2Y")],
 a=>Array.from({length:8},(_,i)=>{const j=i<4?0:3;return +(a[j+2]||bits(a.slice(j,j+2))!==i%4)}));
msi("42","Decodificadores","BCD a decimal, salidas activas a 0",
 [[15,"A"],[14,"B"],[13,"C"],[12,"D"]],numbered([1,2,3,4,5,6,7,9,10,11],"/Y"),
 a=>Array.from({length:10},(_,i)=>+(bits(a)!==i)));
msi("147","Codificadores","Prioridad decimal a BCD, entradas y salidas activas a 0",
 [11,12,13,1,2,3,4,5,10].map((p,i)=>[p,"/I"+(i+1)]),[[9,"/A"],[7,"/B"],[6,"/C"],[14,"/D"]],
 a=>bitList(15^(a.lastIndexOf(0)+1),4));
msi("148","Codificadores","Prioridad 8:3, habilitación y cascada",
 [...numbered([10,11,12,13,1,2,3,4],"/I"),[5,"/EI"]],[[9,"/A0"],[7,"/A1"],[6,"/A2"],[14,"/GS"],[15,"/EO"]],
 a=>{const i=a.slice(0,8).lastIndexOf(0);if(a[8])return[1,1,1,1,1];if(i<0)return[1,1,1,1,0];return[...bitList(7^i,3),0,1]});
msi("283","Sumadores","Sumador binario completo de 4 bits",
 [...[5,3,14,12].map((p,i)=>[p,"A"+(i+1)]),...[6,2,15,11].map((p,i)=>[p,"B"+(i+1)]),[7,"C0"]],
 [[4,"Σ1"],[1,"Σ2"],[13,"Σ3"],[10,"Σ4"],[9,"C4"]],a=>bitList(bits(a.slice(0,4))+bits(a.slice(4,8))+a[8],5));
msi("85","Comparadores","Comparador de magnitud de 4 bits, encadenable",
 [...numbered([10,12,13,15],"A"),...numbered([9,11,14,1],"B"),[4,"I A>B"],[2,"I A<B"],[3,"I A=B"]],
 [[5,"A>B"],[7,"A<B"],[6,"A=B"]],a=>{const A=bits(a.slice(0,4)),B=bits(a.slice(4,8));if(A!==B)return[+(A>B),+(A<B),0];return a[10]?[0,0,1]:[1-a[9],1-a[8],0]});

// TI SDLS057: demultiplexores 155A/156; el 156 tiene colector abierto.
for(const suffix of ["155","156"]){
 msi(suffix,"Decodificadores", "Doble demultiplexor 1:4"+(suffix==="156"?", colector abierto":""),[[13,"A"],[3,"B"],[1,"1C"],[2,"/1G"],[15,"/2C"],[14,"/2G"]],[...numbered([7,6,5,4],"/1Y"),...numbered([9,10,11,12],"/2Y")],a=>Array.from({length:8},(_,i)=>+((a[0]+2*a[1])!==i%4||(i<4?!a[2]||a[3]:a[4]||a[5]))));
 if(suffix==="156")models["74LS156"].groups.forEach(g=>g.openCollector=true);
}
msi("280","Paridad","Generador y comprobador de paridad par/impar de 9 bits",
 [8,9,10,11,12,13,1,2,4].map((p,i)=>[p,"ABCDEFGHI"[i]]),[[5,"Σ par"],[6,"Σ impar"]],
 a=>{const odd=a.reduce((s,v)=>s^v,0);return[1-odd,odd]},14);

// TI SDLS136, tabla 2 (datos activos a nivel alto) y diagrama de la página 5.
// X/Y son los terminales físicos 15/17; no confundir con P/G para datos activos bajos.
msi("181","ALU","Unidad aritmético-lógica de 4 bits, 16 funciones por modo",
 [...numbered([2,23,21,19],"A"),...numbered([1,22,20,18],"B"),...numbered([6,5,4,3],"S"),[8,"M"],[7,"/Cn"]],
 [...numbered([9,10,11,13],"F"),[14,"A=B"],[15,"X"],[17,"Y"],[16,"/Cn+4"]],
 a=>{
  const A=bits(a.slice(0,4)),B=bits(a.slice(4,8)),nb=15^B;
  const x=A|(a[8]?B:0)|(a[9]?nb:0),y=A&((a[10]?nb:0)|(a[11]?B:0));
  const sum=x+y+(1-a[13]),F=a[12]?(15^(x^y)):(sum&15);
  return [...bitList(F,4),+(F===15),+(y!==0),+(x+y>=15),+(sum<16)];
 },24);
models["74LS181"].groups[4].openCollector=true;

// 74LS352: Motorola/Fairchild, patillaje DIP y tabla funcional.
msi("352","Multiplexores","Doble 4:1 con salidas inversoras",
 [...numbered([6,5,4,3],"1D"),...numbered([10,11,12,13],"2D"),[14,"S0"],[2,"S1"],[1,"/1G"],[15,"/2G"]],[[7,"/1Y"],[9,"/2Y"]],
 a=>{const k=bits(a.slice(8,10));return [a[10]?1:1-a[k],a[11]?1:1-a[4+k]]});

// SDLS111, tabla T1, p. 3: BI/RBO bidireccional con colector abierto.
const glyphs=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","cdefg","abc","abcdefg","abcfg","deg","cdg","bfg","adfg","defg",""];
msi("47","Decodificadores","BCD a siete segmentos, colector abierto y supresión de ceros en cascada",
 [[7,"A"],[1,"B"],[2,"C"],[6,"D"],[3,"/LT"],[4,"/BI"],[5,"/RBI"]],numbered([13,12,11,10,9,15,14],"/seg"),
 a=>{const n=bits(a.slice(0,4)),lit=!a[5]?"":!a[4]?"abcdefg":!a[6]&&n===0?"":glyphs[n];return [..."abcdefg"].map(k=>+!lit.includes(k))});
models["74LS47"].groups.forEach(g=>{g.openCollector=true;g.pullHigh=[4,5,6]});
models["74LS47"].outputs.forEach((p,i)=>models["74LS47"].labels[p]="/"+ "abcdefg"[i]);
// TI SDLS083, tabla T1. La fuente de 247 incluye los trazos superior del 6 e inferior del 9.
// BI/RBO: el pin 4 recibe BI y conduce a nivel bajo cuando se activa RBO.
const glyphs247=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg","deg","cdg","bfg","adfg","defg",""];
msi("247","Decodificadores","BCD a siete segmentos; 6 y 9 completos; colector abierto",
 [[7,"A"],[1,"B"],[2,"C"],[6,"D"],[3,"/LT"],[4,"/BI"],[5,"/RBI"]],numbered([13,12,11,10,9,15,14],"/seg"),
 a=>{const n=bits(a.slice(0,4)),lit=!a[5]?"":!a[4]?"abcdefg":!a[6]&&n===0?"":glyphs247[n];return [..."abcdefg"].map(k=>+!lit.includes(k))});
models["74LS247"].groups.forEach(g=>{g.openCollector=true;g.pullHigh=[4,5,6]});
models["74LS247"].outputs.forEach((p,i)=>models["74LS247"].labels[p]="/"+ "abcdefg"[i]);
for(const name of ["74LS47","74LS247"]){models[name].rbo=true;models[name].labels[4]="/BI/RBO";}

// Biestables ideales. Pinout y función: TI SDLS119, SDLS011, SDLS093.
// El reloj se evalúa tras estabilizar la lógica combinacional de cada ciclo delta.
export const seqNames=[];
function sequential(name,size,family,description,units,powerPins=[size,size/2]){
 const [vcc,gnd]=powerPins,labels={[vcc]:"VCC",[gnd]:"GND"},inputs=[],outputs=[];
 for(let i=0;i<units.length;i++){const u=units[i];for(const [k,p] of Object.entries(u.in)){if(inputs.includes(p)){if(!units.slice(0,i).some(prev=>prev.in[k]===p))throw Error("Entrada compartida incompatible");labels[p]=k+" común"}else{labels[p]=(i+1)+k;inputs.push(p)}}for(const [k,p] of Object.entries(u.out)){labels[p]=(i+1)+k;outputs.push(p)}}
 if(new Set([...inputs,...outputs,vcc,gnd]).size!==inputs.length+outputs.length+2)throw Error("Pinout secuencial inválido");
 models[name]={family,op:"SEQ",pins:[],units,inputs,outputs,labels,size,vcc,gnd,category:"Biestables",description};seqNames.push(name);
}
const dUnits=[{kind:"D",edge:1,in:{"/CLR":1,D:2,CLK:3,"/PRE":4},out:{Q:5,"/Q":6}},{kind:"D",edge:1,in:{"/CLR":13,D:12,CLK:11,"/PRE":10},out:{Q:9,"/Q":8}}];
sequential("74LS74",14,"LS","Doble D, flanco ascendente",dUnits);
sequential("74LS112",16,"LS","Doble JK, flanco descendente",[
 {kind:"JK",edge:0,in:{CLK:1,K:2,J:3,"/PRE":4,"/CLR":15},out:{Q:5,"/Q":6}},
 {kind:"JK",edge:0,in:{CLK:13,K:12,J:11,"/PRE":10,"/CLR":14},out:{Q:9,"/Q":7}}]);
sequential("74LS279",16,"LS","Cuatro latches SR activos a nivel bajo",[
 {kind:"SR",in:{"/CLR":1,"/S":2,"/S2":3},out:{Q:4}},
 {kind:"SR",in:{"/CLR":5,"/S":6},out:{Q:7}},
 {kind:"SR",in:{"/CLR":10,"/S":11,"/S2":12},out:{Q:9}},
 {kind:"SR",in:{"/CLR":14,"/S":15},out:{Q:13}}]);
// TI SDLS060 y SDLS061: contadores síncronos y registro SIPO.
for(const suffix of [160,161,162,163]){
 const name="74LS"+suffix,mod=suffix%2===0?10:16,async=suffix<162;
 sequential(name,16,"LS","Contador módulo "+mod+", borrado "+(async?"asíncrono":"síncrono"),[
 {kind:"COUNT",edge:1,mod,async,in:{"/CLR":1,CLK:2,A:3,B:4,C:5,D:6,ENP:7,"/LOAD":9,ENT:10},out:{QA:14,QB:13,QC:12,QD:11,RCO:15}}]);
 models[name].category="Contadores";
}
sequential("74LS164",14,"LS","Registro SIPO de 8 bits, borrado asíncrono",[
 {kind:"SHIFT",edge:1,in:{A:1,B:2,CLK:8,"/CLR":9},out:{QA:3,QB:4,QC:5,QD:6,QE:10,QF:11,QG:12,QH:13}}]);
models["74LS164"].category="Registros";
// TI SDLS074 / SDLS075.
for(const suffix of [192,193]){
 const name="74LS"+suffix;
 sequential(name,16,"LS","Contador reversible "+(suffix===192?"BCD módulo 10":"binario módulo 16"),[{kind:"UPDOWN",mod:suffix===192?10:16,in:{CLR:14,"/LOAD":11,UP:5,DOWN:4,A:15,B:1,C:10,D:9},out:{QA:3,QB:2,QC:6,QD:7,"/CO":12,"/BO":13}}]);
 models[name].category="Contadores";
}
sequential("74LS194",16,"LS","Registro universal bidireccional de 4 bits",[{kind:"UNIVERSAL",edge:1,async:true,in:{"/CLR":1,SR:2,A:3,B:4,C:5,D:6,SL:7,S0:9,S1:10,CLK:11},out:{QA:15,QB:14,QC:13,QD:12}}]);
models["74LS194"].category="Registros";
// TI SDLS062D, SDLS068A, SDLS090: PISO y PIPO.
sequential("74LS165",16,"LS","Registro PISO de 8 bits con carga paralela asíncrona",[{kind:"PISO",in:{"/LOAD":1,CLK:2,INH:15,SER:10,A:11,B:12,C:13,D:14,E:3,F:4,G:5,H:6},out:{QH:9,"/QH":7}}]);
for(const [name,size,clock,dp,qp] of [
 ["74LS174",16,9,[3,4,6,11,13,14],[2,5,7,10,12,15]],
 ["74LS273",20,11,[3,4,7,8,13,14,17,18],[2,5,6,9,12,15,16,19]]
]){
 sequential(name,size,"LS","Registro PIPO de "+dp.length+" bits, borrado asíncrono",[{kind:"PIPO",edge:1,async:true,in:{"/CLR":1,CLK:clock,...Object.fromEntries(dp.map((p,i)=>["D"+(i+1),p]))},out:Object.fromEntries(qp.map((p,i)=>["Q"+(i+1),p]))}]);
}
for(const name of ["74LS165","74LS174","74LS273"])models[name].category="Registros";
// TI SDLS940A y SDLS107: contadores ripple con alimentación no convencional.
for(const suffix of [90,92,93]){
 const name="74LS"+suffix;
 sequential(name,14,"LS","Contador asíncrono módulo "+({90:10,92:12,93:16})[suffix]+"; dos secciones independientes",[
 {kind:"RIPPLE",suffix,in:{CKA:14,CKB:1,R01:suffix===92?6:2,R02:suffix===92?7:3,...(suffix===90?{R91:6,R92:7}:{})},out:{QA:12,QB:suffix===92?11:9,QC:suffix===92?9:8,QD:suffix===92?8:11}}
 ],[5,10]);models[name].category="Contadores";
}
sequential("74LS393",14,"LS","Doble contador asíncrono binario de 4 bits",[
 {kind:"RIPPLE4",in:{CLK:1,CLR:2},out:{QA:3,QB:4,QC:5,QD:6}},
 {kind:"RIPPLE4",in:{CLK:13,CLR:12},out:{QA:11,QB:10,QC:9,QD:8}}
]);models["74LS393"].category="Contadores";
// TI SDLS036, SDLS068A: biestables con borrado directo, sin PRE.
sequential("74LS107",14,"LS","Doble JK, flanco descendente y borrado",[
 {kind:"JK",edge:0,in:{J:1,K:4,CLK:12,"/CLR":13},out:{Q:3,"/Q":2}},
 {kind:"JK",edge:0,in:{J:8,K:11,CLK:9,"/CLR":10},out:{Q:5,"/Q":6}}
]);
sequential("74LS175",16,"LS","Registro PIPO de 4 bits con salidas complementarias",[
 {kind:"PIPO",edge:1,async:true,in:{"/CLR":1,CLK:9,D1:4,D2:5,D3:12,D4:13},out:{Q1:2,Q2:7,Q3:10,Q4:15,"/Q1":3,"/Q2":6,"/Q3":11,"/Q4":14}}
]);models["74LS175"].category="Registros";
// TI SDLS118, SDLS121, SDLS072. Modelos LS con flanco definido;
// en originales 7473/7476 se aproxima la transferencia master-slave por el flanco descendente.
sequential("74LS73",14,"LS","Doble JK con borrado, flanco descendente",[
 {kind:"JK",edge:0,in:{CLK:1,"/CLR":2,K:3,J:14},out:{Q:12,"/Q":13}},
 {kind:"JK",edge:0,in:{CLK:5,"/CLR":6,J:7,K:10},out:{Q:9,"/Q":8}}
],[4,11]);
sequential("74LS76",16,"LS","Doble JK con PRE/CLR, flanco descendente",[
 {kind:"JK",edge:0,in:{CLK:1,"/PRE":2,"/CLR":3,J:4,K:16},out:{Q:15,"/Q":14}},
 {kind:"JK",edge:0,in:{CLK:6,"/PRE":7,"/CLR":8,J:9,K:12},out:{Q:11,"/Q":10}}
],[5,13]);
for(const suffix of [190,191]){
 const name="74LS"+suffix;
 sequential(name,16,"LS","Contador reversible "+(suffix===190?"BCD módulo 10":"binario módulo 16")+" con un reloj y control de dirección",[
 {kind:"DIRECTION",mod:suffix===190?10:16,in:{A:15,B:1,C:10,D:9,"/CE":4,DOWN:5,"/LOAD":11,CLK:14},out:{QA:3,QB:2,QC:6,QD:7,MAXMIN:12,"/RCO":13}}
 ]);models[name].category="Contadores";
}
// SN74LS166A: TI, ficha de 1988, carga paralela síncrona y borrado directo.
sequential("74LS166",16,"LS","Registro PISO de 8 bits con carga síncrona y borrado asíncrono",[
 {kind:"PISO166",in:{SER:1,A:2,B:3,C:4,D:5,INH:6,CLK:7,"/CLR":9,E:10,F:11,G:12,H:14,"/LOAD":15},out:{QH:13}}
]);models["74LS166"].category="Registros";
// SN74LS390: SDLS107, dos contadores independientes, cada uno con secciones /2 y /5.
sequential("74LS390",16,"LS","Doble contador decimal asíncrono, secciones /2 y /5",[
 {kind:"RIPPLE",suffix:90,in:{CKA:1,CLR:2,CKB:4},out:{QA:3,QB:5,QC:6,QD:7}},
 {kind:"RIPPLE",suffix:90,in:{CKA:15,CLR:14,CKB:12},out:{QA:13,QB:11,QC:10,QD:9}}
]);models["74LS390"].category="Contadores";
// TI SDLS065 y SDLS193: fichero de 4 palabras de 4 bits, escritura transparente.
for(const suffix of [170,670]){
 const name="74LS"+suffix;
 sequential(name,16,"LS","Memoria 4 × 4 bits, lectura/escritura independientes; "+(suffix===170?"colector abierto":"salidas de tres estados"),[
 {kind:"RAM4",openCollector:suffix===170,in:{D1:15,D2:1,D3:2,D4:3,WA:14,WB:13,RA:5,RB:4,"/GW":12,"/GR":11},out:{Q1:10,Q2:9,Q3:7,Q4:6}}
 ]);models[name].category="Memorias";
}
// TI SDLS167, figuras de las páginas 1–2: registros con habilitación común activa baja.
for(const [suffix,size,clock,dp,qp,nqp] of [
 [377,20,11,[3,4,7,8,13,14,17,18],[2,5,6,9,12,15,16,19],[]],
 [378,16,9,[3,4,6,11,13,14],[2,5,7,10,12,15],[]],
 [379,16,9,[4,5,12,13],[2,7,10,15],[3,6,11,14]]
]){
 const name="74LS"+suffix;
 sequential(name,size,"LS","Registro D de "+dp.length+" bits con habilitación síncrona activa baja",[{kind:"ENABLEWORD",in:{"/G":1,CLK:clock,...Object.fromEntries(dp.map((p,i)=>["D"+(i+1),p]))},out:{...Object.fromEntries(qp.map((p,i)=>["Q"+(i+1),p])),...Object.fromEntries(nqp.map((p,i)=>["/Q"+(i+1),p]))}}]);models[name].category="Registros";
}
// TI SDLS120, página 1. Para 7477 se emplea el patillaje de 14 terminales de la ficha 5477.
for(const [name,size,powerPins,dp,qp,nqp,gs] of [
 ["74LS75",16,[5,12],[2,3,6,7],[16,15,10,9],[1,14,11,8],[13,4]],
 ["7477",14,[4,11],[1,2,5,6],[14,13,9,8],[],[12,3]]
]){
 sequential(name,size,name==="7477"?"TTL":"LS","Cuatro latches D transparentes, habilitación por parejas",[{kind:"LATCHWORD",in:{G12:gs[0],G34:gs[1],...Object.fromEntries(dp.map((p,i)=>["D"+(i+1),p]))},out:{...Object.fromEntries(qp.map((p,i)=>["Q"+(i+1),p])),...Object.fromEntries(nqp.map((p,i)=>["/Q"+(i+1),p]))}}],powerPins);models[name].category="Registros";
}
// TI SDLS098: el 298 selecciona palabra y la almacena en el flanco descendente.
sequential("74LS298",16,"LS","Multiplexor de dos palabras de 4 bits con registro",[
 {kind:"MUXWORD",in:{WS:10,CLK:11,A1:3,B1:4,C1:9,D1:7,A2:2,B2:1,C2:5,D2:6},out:{QA:15,QB:14,QC:13,QD:12}}
]);models["74LS298"].category="Registros";
// TI SDLS086: cuatro modos, latch direccionable, memoria, demultiplexor y borrado.
sequential("74LS259",16,"LS","Ocho latches direccionables y demultiplexor 1:8",[
 {kind:"ADDRESSLATCH",in:{S0:1,S1:2,S2:3,D:13,"/G":14,"/CLR":15},out:{Q0:4,Q1:5,Q2:6,Q3:7,Q4:9,Q5:10,Q6:11,Q7:12}}
]);models["74LS259"].category="Registros";
// TI SDLS132, pág. 1: latch de dirección transparente a nivel bajo; habilitación independiente.
sequential("74LS137",16,"LS","Decodificador 3:8 con memoria de dirección",[
 {kind:"DECODERLATCH",in:{A:1,B:2,C:3,"/GL":4,"/G2":5,G1:6},out:{"/Y0":15,"/Y1":14,"/Y2":13,"/Y3":12,"/Y4":11,"/Y5":10,"/Y6":9,"/Y7":7}}
]);models["74LS137"].category="Registros";
// 74256: doble latch direccionable, controles comunes, dos entradas de datos independientes.
sequential("74LS256",16,"LS","Doble latch direccionable de cuatro bits",[
 {kind:"DUALADDRESS",in:{S0:1,S1:2,D1:3,D2:13,"/G":14,"/CLR":15},out:{"1Q0":4,"1Q1":5,"1Q2":6,"1Q3":7,"2Q0":9,"2Q1":10,"2Q2":11,"2Q3":12}}
]);models["74LS256"].category="Registros";
// Motorola FAST AND LS TTL DATA, LS168/169, págs. 5-1 y 5-4.
for(const suffix of [168,169]){
 const name="74LS"+suffix;
 sequential(name,16,"LS","Contador reversible síncrono "+(suffix===168?"BCD":"binario")+", carga síncrona y acarreo activo bajo",[
 {kind:"SYNCDIRECTION",mod:suffix===168?10:16,in:{UP:1,CLK:2,A:3,B:4,C:5,D:6,"/CEP":7,"/LOAD":9,"/CET":10},out:{QA:14,QB:13,QC:12,QD:11,"/TC":15}}
 ]);models[name].category="Contadores";
}
// TI SDLS037; Motorola FAST AND LS TTL DATA, LS113A y LS114A.
sequential("74LS109",16,"LS","Doble J–K complementada, flanco ascendente, PRE y CLR",[
 {kind:"JK",edge:1,in:{"/CLR":1,J:2,"/K":3,CLK:4,"/PRE":5},out:{Q:6,"/Q":7}},
 {kind:"JK",edge:1,in:{"/CLR":15,J:14,"/K":13,CLK:12,"/PRE":11},out:{Q:10,"/Q":9}}
]);
sequential("74LS113",14,"LS","Doble JK, flanco descendente y PRE, sin CLR",[
 {kind:"JK",edge:0,in:{CLK:1,K:2,J:3,"/PRE":4},out:{Q:5,"/Q":6}},
 {kind:"JK",edge:0,in:{CLK:13,K:12,J:11,"/PRE":10},out:{Q:9,"/Q":8}}
]);
sequential("74LS114",14,"LS","Doble JK, flanco descendente, PRE independiente y CLK/CLR comunes",[
 {kind:"JK",edge:0,in:{CLK:13,"/CLR":1,K:2,J:3,"/PRE":4},out:{Q:5,"/Q":6}},
 {kind:"JK",edge:0,in:{CLK:13,"/CLR":1,K:12,J:11,"/PRE":10},out:{Q:9,"/Q":8}}
]);
// TI SDLS097, pp. 1, 3: equivalentes funcionales de 90/93, patillaje normalizado.
for(const suffix of [290,293]){
 const name="74LS"+suffix;
 sequential(name,14,"LS","Contador asíncrono "+(suffix===290?"decimal":"binario")+" con secciones independientes",[
 {kind:"RIPPLE",suffix:suffix-200,in:{CKA:10,CKB:11,R01:12,R02:13,...(suffix===290?{R91:1,R92:3}:{})},out:{QA:9,QB:5,QC:4,QD:8}}
 ]);models[name].category="Contadores";
}
// TI SDLS125A, pp. 1–2: dos décadas completas; CLR y SET9 simultáneos no especificados.
sequential("74LS490",16,"LS","Doble contador decimal completo con borrado y puesta a nueve",[
 {kind:"DECADE490",in:{CLK:1,CLR:2,SET9:4},out:{QA:3,QB:5,QC:6,QD:7}},
 {kind:"DECADE490",in:{CLK:15,CLR:14,SET9:12},out:{QA:13,QB:11,QC:10,QD:9}}
]);models["74LS490"].category="Contadores";
// Motorola SN54/74LS196/197, pp. 5-1 a 5-3: MR precede a PL; dos relojes.
for(const suffix of [196,197]){
 const name="74LS"+suffix;
 sequential(name,14,"LS","Contador asíncrono "+(suffix===196?"decimal":"binario")+" con carga y borrado asíncronos",[
 {kind:"RIPPLE",suffix:suffix===196?90:93,in:{CKA:8,CKB:6,"/CLR":13,"/LOAD":1,A:4,B:10,C:3,D:11},out:{QA:5,QB:9,QC:2,QD:12}}
 ]);models[name].category="Contadores";
}
// Motorola SN54/74LS669, pp. 5-1 a 5-2.
sequential("74LS669",16,"LS","Contador binario reversible síncrono, carga y habilitación en cascada",[
 {kind:"SYNCDIRECTION",mod:16,in:{UP:1,CLK:2,A:3,B:4,C:5,D:6,"/CEP":7,"/LOAD":9,"/CET":10},out:{QA:14,QB:13,QC:12,QD:11,"/TC":15}}
]);models["74LS669"].category="Contadores";
// TI SDLS076, tabla funcional, p. 1: carga síncrona y primera etapa J–K complementada.
sequential("74LS195",16,"LS","Registro de 4 bits, carga paralela y desplazamiento serie J–K",[
 {kind:"SHIFT195",in:{"/CLR":1,J:2,"/K":3,A:4,B:5,C:6,D:7,"/LOAD":9,CLK:10},out:{QA:15,QB:14,QC:13,QD:12,"/QD":11}}
]);models["74LS195"].category="Registros";
// Motorola SN54/74LS95B, pp. 5-171/172, relojes independientes de flanco descendente.
sequential("74LS95",14,"LS","Registro de 4 bits con desplazamiento y carga paralela por relojes separados",[
 {kind:"SHIFT95",in:{DS:1,A:2,B:3,C:4,D:5,S:6,CP1:9,CP2:8},out:{QA:13,QB:12,QC:11,QD:10}}
]);models["74LS95"].category="Registros";
// TI SDLS166, p. 1. Patillaje distinto del LS75.
sequential("74LS375",16,"LS","Cuatro latches D transparentes, habilitación por parejas",[
 {kind:"LATCHWORD",in:{G12:4,G34:12,D1:1,D2:7,D3:9,D4:15},out:{Q1:3,Q2:5,Q3:11,Q4:13,"/Q1":2,"/Q2":6,"/Q3":10,"/Q4":14}}
]);models["74LS375"].category="Registros";
// Motorola SN54/74LS398/399, pp. 5-1/2. Selección de una palabra y captura ascendente.
for(const [suffix,size,clock,a,b,q,nq] of [
 [398,20,11,[4,7,14,17],[5,6,15,16],[2,9,12,19],[3,8,13,18]],
 [399,16,9,[3,6,11,14],[4,5,12,13],[2,7,10,15],[]]
]){
 const name="74LS"+suffix;
 sequential(name,size,"LS","Registro de dos puertos de 4 bits, flanco ascendente"+(nq.length?", salidas complementarias":""),[
 {kind:"MUXWORD",edge:1,in:{WS:1,CLK:clock,...Object.fromEntries([..."ABCD"].flatMap((k,i)=>[[k+"1",a[i]],[k+"2",b[i]]]))},out:{...Object.fromEntries(q.map((p,i)=>["Q"+"ABCD"[i],p])),...Object.fromEntries(nq.map((p,i)=>["/Q"+"ABCD"[i],p]))}}
 ]);models[name].category="Registros";
}
// ASIC de Tourdigital: Guía preliminar 0.9.5, p. 8, y montajes originales.
sequential("74801",14,"ASIC","Semáforo de seis luces: diurno/nocturno",[
 {kind:"ASIC801",in:{CLK:1,DAY:2},out:{GA:8,YA:9,RA:10,GB:11,YB:12,RB:13}}
]);
sequential("74802",14,"ASIC","Contador BCD y visualizador de siete segmentos",[
 {kind:"ASIC802",in:{CLK:1},out:{Q0:5,Q1:4,Q2:3,Q3:2,a:13,b:12,c:11,d:10,e:9,f:8,g:6}}
]);
// En 74803.txt las ocho salidas progresivas están cableadas a los pines 13,12,11,10,9,8,6,5.
// La descripción de salidas BCD del manual parece repetir la de 74802.
sequential("74803",14,"ASIC","Contómetro de 0 a 8; reconstrucción a partir del montaje",[
 {kind:"ASIC803",in:{CLK:1},out:Object.fromEntries([13,12,11,10,9,8,6,5].map((p,i)=>["L"+(i+1),p]))}
]);
// El manual especifica los pines del 74804, pero no la máquina de estados ni sus tiempos.
// La versión provisional siguiente es una actividad didáctica, no el algoritmo recuperado.
sequential("74804",14,"ASIC","Semáforo con sensores de paso (controlador didáctico provisional)",[
 {kind:"ASIC804",in:{CLK:1,SENSOR1:8,SENSOR2:9},out:{RA:2,YA:3,GA:4,RB:5,GB:6,Q0:10,Q1:11,Q2:12,Q3:13}}
]);
for(const name of ["74801","74802","74803","74804"])models[name].category="ASIC Tourdigital";
models["74803"].note="Ocho salidas progresivas comprobadas en el cableado de 74803.txt; flanco positivo, arranque en cero y retorno 8→0 supuestos, no contrastados con el ejecutable.";
models["74803"].provisional=true;
models["74804"].note="Interfaz documentada; controlador didáctico provisional, no apto para control de tráfico real. Duraciones: avenida ≥4, ámbar 2, todo rojo 1, calle 3–8 y despeje hasta que SENSOR1 (pin 8, EXP7)=0.";
models["74801"].note="Secuencias diurna y nocturna documentadas; reinicio al cambiar de modo supuesto.";
models["74802"].note="Patillaje y cuenta BCD documentados; inicio en cero, retorno 9→0 y polaridad de segmentos inferidos.";
models["74804"].provisional=true;
const known=v=>v===0||v===1;
const logicValue=v=>known(v)?v:"X";
const inverse=v=>known(v)?1-v:"X";
function stepWord(u,a,old,powered){
 const keys=Object.keys(u.out).filter(k=>k!=="RCO"&&!k.startsWith("/Q")),size=keys.length,clk=logicValue(a.CLK);
 let word=old.powered&&Array.isArray(old.word)?old.word.slice():Array(size).fill("X");
 const fill=v=>Array(size).fill(v),clr=logicValue(a["/CLR"]);
 const reset=()=>fill(0);
 function capture(){
  if(clr===0)return reset();
  if(clr!==1)return fill("X");
  if(u.kind==="PIPO")return keys.map((_,i)=>logicValue(a["D"+(i+1)]));
  if(u.kind==="SHIFT")return [gate("AND",[a.A,a.B]),...word.slice(0,-1)];
  if(u.kind==="UNIVERSAL"){
   if(!known(a.S0)||!known(a.S1))return fill("X");
   switch(a.S0+2*a.S1){case 0:return word.slice();case 1:return [logicValue(a.SR),...word.slice(0,-1)];case 2:return [...word.slice(1),logicValue(a.SL)];case 3:return ["A","B","C","D"].map(k=>logicValue(a[k]));}
  }
  if(a["/LOAD"]===0)return ["A","B","C","D"].map(k=>logicValue(a[k]));
  if(a["/LOAD"]!==1)return fill("X");
  const en=gate("AND",[a.ENP,a.ENT]);if(en===0)return word.slice();
  if(en!==1||!word.every(known))return fill("X");
  const n=bits(word);
  // Fuera de la secuencia BCD normal, no se presupone recuperación.
  if(n>=u.mod)return fill("X");
  return bitList((n+1)%u.mod,size);
 }
 if(!powered)word=fill("X");
 else if((u.async||u.kind==="SHIFT")&&clr===0)word=reset();
 else if((u.async||u.kind==="SHIFT")&&clr!==1)word=fill("X");
 else if(old.powered&&old.clk===0&&clk===1)word=capture();
 else if(old.powered&&old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1)){
  const next=capture();word=word.map((v,i)=>v===next[i]?v:"X");
 }
 const outputs=Object.fromEntries(keys.map((k,i)=>[k,powered?word[i]:"Z"]));
 for(const k of Object.keys(u.out).filter(k=>k.startsWith("/Q")))outputs[k]=powered?inverse(outputs[k.slice(1)]):"Z";
 if(u.kind==="COUNT")outputs.RCO=powered?gate("AND",[a.ENT,...(u.mod===10?[word[0],word[3]]:word)]):"Z";
 return {word,clk:powered?clk:"X",powered,invalid:false,...outputs};
}
function stepUpDown(u,a,old,powered){
 let word=old.powered&&Array.isArray(old.word)?old.word.slice():Array(4).fill("X");
 const up=logicValue(a.UP),down=logicValue(a.DOWN),unknown=()=>Array(4).fill("X");
 const rise=(before,now)=>before===0&&now===1;
 const uncertain=(before,now)=>before!==now&&(!known(before)||!known(now))&&(before===0||now===1);
 if(!powered)word=unknown();
 else if(a.CLR===1)word=[0,0,0,0];
 else if(a.CLR!==0)word=unknown();
 else if(a["/LOAD"]===0)word=["A","B","C","D"].map(k=>logicValue(a[k]));
 else if(a["/LOAD"]!==1)word=unknown();
 else if(old.powered){
  const ru=rise(old.up,up),rd=rise(old.down,down);
  if(ru&&rd)word=unknown();
  else if((ru&&down===1&&old.down===1)||(rd&&up===1&&old.up===1)){
   const n=word.every(known)?bits(word):-1;word=n<0||n>=u.mod?unknown():bitList((n+(ru?1:u.mod-1))%u.mod,4);
  }else if((ru&&down==="X")||(rd&&up==="X")||uncertain(old.up,up)||uncertain(old.down,down))word=unknown();
 }
 const n=word.every(known)?bits(word):-1;
 const pulse=(clock,limit)=>!powered?"Z":clock===1?1:n>=0&&n!==limit?1:clock===0&&n===limit?0:"X";
 return {word,up:powered?up:"X",down:powered?down:"X",powered,invalid:false,...Object.fromEntries(["QA","QB","QC","QD"].map((k,i)=>[k,powered?word[i]:"Z"])),"/CO":pulse(up,u.mod-1),"/BO":pulse(down,0)};
}
function stepPiso(u,a,old,powered){
 let word=old.powered&&Array.isArray(old.word)?old.word.slice():Array(8).fill("X");
 // CLK e INH forman un reloj efectivo: OR. Subir INH con CLK bajo también produce un flanco.
 const clk=gate("OR",[a.CLK,a.INH]),load=logicValue(a["/LOAD"]);
 if(!powered)word=Array(8).fill("X");
 else if(load===0)word=[..."ABCDEFGH"].map(k=>logicValue(a[k]));
 else if(load!==1)word=Array(8).fill("X");
 else if(old.powered){
  const next=[logicValue(a.SER),...word.slice(0,7)];
  if(old.clk===0&&clk===1)word=next;
  else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1))word=word.map((v,i)=>v===next[i]?v:"X");
 }
 return {word,clk:powered?clk:"X",powered,invalid:false,QH:powered?word[7]:"Z","/QH":powered?inverse(word[7]):"Z"};
}
function stepRipple(u,a,old,powered){
 const keys=Object.keys(u.out),unknown=()=>keys.map(()=>"X");
 let word=old.powered&&Array.isArray(old.word)?old.word.slice():unknown();
 const ca=logicValue(u.kind==="RIPPLE4"?a.CLK:a.CKA),cb=logicValue(a.CKB);
 const fell=(before,now)=>before===1&&now===0;
 const uncertain=(before,now)=>before!==now&&(!known(before)||!known(now))&&(before===1||now===0);
 const reset="/CLR" in u.in?inverse(logicValue(a["/CLR"])):"CLR" in u.in?logicValue(a.CLR):gate("AND",[a.R01,a.R02]);
 const nine="R91" in u.in?gate("AND",[a.R91,a.R92]):0;
 if(!powered)word=unknown();
 else if(nine===1)word=[1,0,0,1]; // preset 9 prevalece sobre reset 0
 else if(nine!==0)word=unknown();
 else if(reset===1)word=[0,0,0,0];
 else if(reset!==0)word=unknown();
 else if("/LOAD" in u.in&&a["/LOAD"]===0)word=["A","B","C","D"].map(k=>logicValue(a[k]));
 else if("/LOAD" in u.in&&a["/LOAD"]!==1)word=unknown();
 else if(old.powered){
  if(u.kind==="RIPPLE4"){
   if(fell(old.ca,ca))word=word.every(known)?bitList((bits(word)+1)%16,4):unknown();
   else if(uncertain(old.ca,ca))word=unknown();
  }else{
   if(fell(old.ca,ca))word[0]=inverse(word[0]);
   else if(uncertain(old.ca,ca))word[0]="X";
   const seq=u.suffix===90?[0,1,2,3,4]:u.suffix===92?[0,1,2,4,5,6]:[0,1,2,3,4,5,6,7];
   if(fell(old.cb,cb)){const w=word.slice(1),i=w.every(known)?seq.indexOf(bits(w)):-1;word.splice(1,3,...(i<0?["X","X","X"]:bitList(seq[(i+1)%seq.length],3)))}
   else if(uncertain(old.cb,cb))word.splice(1,3,"X","X","X");
  }
 }
 return {word,ca:powered?ca:"X",cb:powered?cb:"X",powered,invalid:false,...Object.fromEntries(keys.map((k,i)=>[k,powered?word[i]:"Z"]))};
}
function stepDirection(u,a,old,powered){
 const unknown=()=>Array(4).fill("X");
 let word=old.powered&&Array.isArray(old.word)?old.word.slice():unknown();
 const clk=logicValue(a.CLK),down=logicValue(a.DOWN),ce=logicValue(a["/CE"]);
 const next=()=>{if(ce===1)return word.slice();if(ce!==0||!known(down)||!word.every(known))return unknown();const n=bits(word);return n>=u.mod?unknown():bitList((n+(down?u.mod-1:1))%u.mod,4)};
 if(!powered)word=unknown();
 else if(a["/LOAD"]===0)word=["A","B","C","D"].map(k=>logicValue(a[k]));
 else if(a["/LOAD"]!==1)word=unknown();
 else if(old.powered){
  if(old.clk===0&&clk===1)word=next();
  else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1)){const candidate=next();word=word.map((v,i)=>v===candidate[i]?v:"X")}
 }
 const maxmin=word.every(known)&&known(down)?+(bits(word)===(down?0:u.mod-1)):"X";
 return {word,clk:powered?clk:"X",powered,invalid:false,...Object.fromEntries(["QA","QB","QC","QD"].map((k,i)=>[k,powered?word[i]:"Z"])),MAXMIN:powered?maxmin:"Z","/RCO":powered?gate("NAND",[maxmin,inverse(clk),inverse(ce)]):"Z"};
}
function stepPiso166(u,a,old,powered){
 let word=old.powered&&Array.isArray(old.word)?old.word.slice():Array(8).fill("X");
 const clk=gate("OR",[a.CLK,a.INH]),clr=logicValue(a["/CLR"]),load=logicValue(a["/LOAD"]);
 const capture=()=>{
  const shifted=[logicValue(a.SER),...word.slice(0,7)],parallel=[..."ABCDEFGH"].map(k=>logicValue(a[k]));
  if(load===0)return parallel;
  if(load===1)return shifted;
  return parallel.map((v,i)=>v===shifted[i]?v:"X");
 };
 if(!powered)word=Array(8).fill("X");
 else if(clr===0)word=Array(8).fill(0);
 else if(clr!==1)word=Array(8).fill("X");
 else if(old.powered){
  if(old.clk===0&&clk===1)word=capture();
  else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1)){
   const next=capture();word=word.map((v,i)=>v===next[i]?v:"X");
  }
 }
 return {word,clk:powered?clk:"X",powered,invalid:false,QH:powered?word[7]:"Z"};
}
function stepRam4(u,a,old,powered){
 let memory=powered&&old.powered&&Array.isArray(old.memory)?old.memory.map(w=>w.slice()):Array.from({length:4},()=>Array(4).fill("X"));
 const choices=(lo,hi)=>[0,1,2,3].filter(i=>(!known(lo)||(i&1)===lo)&&(!known(hi)||(i>>1)===hi));
 const merge=(a,b)=>a===b?a:"X";
 if(powered&&a["/GW"]!==1){
  const targets=choices(a.WA,a.WB),data=[1,2,3,4].map(i=>logicValue(a["D"+i]));
  for(const i of targets)memory[i]=a["/GW"]===0&&targets.length===1?data.slice():memory[i].map((v,j)=>merge(v,data[j]));
 }
 const reads=choices(a.RA,a.RB),outputs={};
 for(let j=0;j<4;j++){
  const result=!powered||a["/GR"]===1?"Z":reads.map(i=>memory[i][j]).reduce(merge);
  const driven=u.openCollector&&result===1?"Z":result;
  outputs["Q"+(j+1)]=!powered||a["/GR"]===1?"Z":a["/GR"]===0?driven:merge(driven,"Z");
 }
 return {memory,powered,invalid:false,...outputs};
}
function stepStorage(u,a,old,powered){
 const keys=Object.keys(u.out).filter(k=>!k.startsWith("/Q")),clk=logicValue(a.CLK);
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():keys.map(()=>"X");
 const merge=(a,b)=>a===b?a:"X";
 const data=keys.map((_,i)=>logicValue(a["D"+(i+1)]));
 if(powered&&u.kind==="LATCHWORD"){
  word=word.map((v,i)=>{const enable=logicValue(a[i<2?"G12":"G34"]);return enable===1?data[i]:enable===0?v:merge(v,data[i])});
 }else if(powered&&old.powered){
  const next=()=>word.map((v,i)=>a["/G"]===1?v:a["/G"]===0?data[i]:merge(v,data[i]));
  if(old.clk===0&&clk===1)word=next();
  else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1)){const candidate=next();word=word.map((v,i)=>merge(v,candidate[i]))}
 }
 const outputs=Object.fromEntries(keys.map((k,i)=>[k,powered?word[i]:"Z"]));
 for(const k of Object.keys(u.out).filter(k=>k.startsWith("/Q")))outputs[k]=powered?inverse(outputs[k.slice(1)]):"Z";
 return {word,clk:powered?clk:"X",powered,invalid:false,...outputs};
}
function stepMuxWord(u,a,old,powered){
 const keys=Object.keys(u.out).filter(k=>!k.startsWith("/Q")),clk=logicValue(a.CLK),edge=u.edge??0;
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():keys.map(()=>"X");
 const merge=(a,b)=>a===b?a:"X";
 const capture=()=>[..."ABCD"].map(k=>{const x=logicValue(a[k+"1"]),y=logicValue(a[k+"2"]);return a.WS===0?x:a.WS===1?y:merge(x,y)});
 if(powered&&old.powered){
  if(old.clk===1-edge&&clk===edge)word=capture();
  else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===1-edge||clk===edge)){const next=capture();word=word.map((v,i)=>merge(v,next[i]))}
 }
 const outputs=Object.fromEntries(keys.map((k,i)=>[k,powered?word[i]:"Z"]));
 for(const k of Object.keys(u.out).filter(k=>k.startsWith("/Q")))outputs[k]=powered?inverse(outputs[k.slice(1)]):"Z";
 return {word,clk:powered?clk:"X",powered,invalid:false,...outputs};
}
function stepAddressLatch(u,a,old,powered){
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():Array(8).fill("X");
 const choices=v=>known(v)?[v]:[0,1],merge=(a,b)=>a===b?a:"X";
 if(powered){
  const candidates=[];
  for(const clr of choices(a["/CLR"]))for(const g of choices(a["/G"]))for(const s0 of choices(a.S0))for(const s1 of choices(a.S1))for(const s2 of choices(a.S2)){
   const address=s0+2*s1+4*s2;
   let next=clr?word.slice():Array(8).fill(0);
   if(!g)next[address]=logicValue(a.D);
   candidates.push(next);
  }
  word=word.map((_,i)=>candidates.map(w=>w[i]).reduce(merge));
 }
 return {word,powered,invalid:false,...Object.fromEntries(word.map((v,i)=>["Q"+i,powered?v:"Z"]))};
}
function stepDecoderLatch(u,a,old,powered){
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():Array(3).fill("X");
 const data=[a.A,a.B,a.C].map(logicValue),merge=(a,b)=>a===b?a:"X";
 if(powered)word=word.map((v,i)=>a["/GL"]===0?data[i]:a["/GL"]===1?v:merge(v,data[i]));
 const enabled=gate("AND",[a.G1,inverse(a["/G2"])]);
 const outputs={};for(let i=0;i<8;i++){const selected=gate("AND",word.map((v,j)=>((i>>j)&1)?v:inverse(v)));outputs["/Y"+i]=powered?gate("NAND",[enabled,selected]):"Z";}
 return {word,powered,invalid:false,...outputs};
}
function stepDualAddress(u,a,old,powered){
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():Array(8).fill("X");
 const choices=v=>known(v)?[v]:[0,1],merge=(a,b)=>a===b?a:"X";
 if(powered){
  const candidates=[];
  for(const clr of choices(a["/CLR"]))for(const g of choices(a["/G"]))for(const s0 of choices(a.S0))for(const s1 of choices(a.S1)){
   const address=s0+2*s1,next=clr?word.slice():Array(8).fill(0);
   if(!g){next[address]=logicValue(a.D1);next[4+address]=logicValue(a.D2)}
   candidates.push(next);
  }
  word=word.map((_,i)=>candidates.map(w=>w[i]).reduce(merge));
 }
 return {word,powered,invalid:false,...Object.fromEntries(word.map((v,i)=>[(i<4?"1Q":"2Q")+(i%4),powered?v:"Z"]))};
}
function stepSyncDirection(u,a,old,powered){
 const unknown=()=>Array(4).fill("X"),clk=logicValue(a.CLK);
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():unknown();
 const capture=()=>{
  if(a["/LOAD"]===0)return ["A","B","C","D"].map(k=>logicValue(a[k]));
  if(a["/LOAD"]!==1)return unknown();
  const en=gate("NOR",[a["/CEP"],a["/CET"]]);
  if(en===0)return word.slice();
  if(en!==1||!known(a.UP)||!word.every(known))return unknown();
  const n=bits(word);
  // Secuencia BCD normal; la recuperación desde estados 10–15 no se presupone.
  return n>=u.mod?unknown():bitList((n+(a.UP?1:u.mod-1))%u.mod,4);
 };
 if(powered&&old.powered){
  if(old.clk===0&&clk===1)word=capture();
  else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1)){const next=capture();word=word.map((v,i)=>v===next[i]?v:"X")}
 }
 const terminalUp=u.mod===10?gate("AND",[word[0],word[3]]):gate("AND",word);
 const terminalDown=gate("NOR",word);
 const terminal=a.UP===1?terminalUp:a.UP===0?terminalDown:terminalUp===terminalDown?terminalUp:"X";
 return {word,clk:powered?clk:"X",powered,invalid:false,...Object.fromEntries(["QA","QB","QC","QD"].map((k,i)=>[k,powered?word[i]:"Z"])),"/TC":powered?gate("NAND",[inverse(a["/CET"]),terminal]):"Z"};
}
function stepDecade490(u,a,old,powered){
 const unknown=()=>Array(4).fill("X"),clk=logicValue(a.CLK);
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():unknown();
 if(powered){
  if(a.CLR===1&&a.SET9===0)word=bitList(0,4);
  else if(a.CLR===0&&a.SET9===1)word=bitList(9,4);
  else if(a.CLR!==0||a.SET9!==0)word=unknown();
  else if(old.powered){
   if(old.clk===1&&clk===0)word=word.every(known)&&bits(word)<10?bitList((bits(word)+1)%10,4):unknown();
   else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===1||clk===0))word=unknown();
  }
 }
 return {word,clk:powered?clk:"X",powered,invalid:false,...Object.fromEntries(Object.keys(u.out).map((k,i)=>[k,powered?word[i]:"Z"]))};
}
function stepShift195(u,a,old,powered){
 const keys=["QA","QB","QC","QD"],unknown=()=>Array(4).fill("X"),clk=logicValue(a.CLK);
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():unknown();
 const merge=(a,b)=>a===b?a:"X",choices=v=>known(v)?[v]:[0,1];
 const next=()=>{
  const vals=new Set();
  for(const j of choices(a.J))for(const nk of choices(a["/K"]))for(const q of choices(word[0]))vals.add(j?(nk?1:1-q):(nk?q:0));
  const shift=[vals.size===1?[...vals][0]:"X",...word.slice(0,3)],load=[..."ABCD"].map(k=>logicValue(a[k]));
  return a["/LOAD"]===0?load:a["/LOAD"]===1?shift:load.map((v,i)=>merge(v,shift[i]));
 };
 if(powered){
  if(a["/CLR"]===0)word=Array(4).fill(0);
  else if(a["/CLR"]!==1)word=unknown();
  else if(old.powered){
   if(old.clk===0&&clk===1)word=next();
   else if(old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1)){const candidate=next();word=word.map((v,i)=>merge(v,candidate[i]))}
  }
 }
 return {word,clk:powered?clk:"X",powered,invalid:false,...Object.fromEntries(keys.map((k,i)=>[k,powered?word[i]:"Z"])),"/QD":powered?inverse(word[3]):"Z"};
}
function stepShift95(u,a,old,powered){
 const keys=["QA","QB","QC","QD"],unknown=()=>Array(4).fill("X");
 let word=powered&&old.powered&&Array.isArray(old.word)?old.word.slice():unknown();
 const s=logicValue(a.S),c1=logicValue(a.CP1),c2=logicValue(a.CP2);
 // Con cambios de modo, se conservan los estados expresamente permitidos en la tabla.
 if(powered&&old.powered){
  if(!known(s)||!known(old.s))word=unknown();
  else if(s!==old.s){
   if(!(c1===0&&c2===0||old.s===0&&s===1&&c2===1||old.s===1&&s===0&&c1===1&&c2===0))word=unknown();
  }else{
   const before=s?old.c2:old.c1,now=s?c2:c1,next=s?[..."ABCD"].map(k=>logicValue(a[k])):[logicValue(a.DS),...word.slice(0,3)];
   if(before===1&&now===0)word=next;
   else if(before!==now&&(!known(before)||!known(now))&&(before===1||now===0))word=word.map((v,i)=>v===next[i]?v:"X");
  }
 }
 return {word,s,c1,c2,powered,invalid:false,...Object.fromEntries(keys.map((k,i)=>[k,powered?word[i]:"Z"]))};
}
function stepAsic(u,a,old,powered){
 const keys=Object.keys(u.out),clk=logicValue(a.CLK);
 let phase=powered&&old.powered?old.phase:0,ticks=powered&&old.powered?old.ticks:0,day=logicValue(a.DAY);
 const rise=old.powered&&old.clk===0&&clk===1;
 const uncertain=old.powered&&old.clk!==clk&&(!known(old.clk)||!known(clk))&&(old.clk===0||clk===1);
 let request=powered&&old.powered?old.request:false;
 let values=[];
 if(powered){
  if(u.kind==="ASIC801"){
   if(!known(day))phase="X";
   else if(!old.powered||day!==old.day)phase=0;
   else if(uncertain)phase="X";
   else if(rise&&Number.isInteger(phase))phase=(phase+1)%(day?4:2);
   const sequence=day?[[1,0,0,0,0,1],[0,1,0,0,0,1],[0,0,1,1,0,0],[0,0,1,0,1,0]]:[[0,0,1,0,0,0],[0,0,0,0,1,0]];
   values=Number.isInteger(phase)?sequence[phase]:keys.map(()=>"X");
  }else if(u.kind==="ASIC802"||u.kind==="ASIC803"){
   const mod=u.kind==="ASIC802"?10:9;
   if(uncertain)phase="X";
   else if(rise&&Number.isInteger(phase))phase=(phase+1)%mod;
   if(!Number.isInteger(phase))values=keys.map(()=>"X");
   else if(u.kind==="ASIC803")values=keys.map((_,i)=>+(i<phase));
   else{const glyphs=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg"];values=[...bitList(phase,4),...[..."abcdefg"].map(k=>+!glyphs[phase].includes(k))]}
  }else{
   // Cinco fases didácticas: avenida verde, ámbar, todo rojo, calle verde, despeje.
   // En 74804conEscenario.txt: SENSOR2 (pin 9, EXP6) = espera;
   // SENSOR1 (pin 8, EXP7) = ocupación del cruce.
   if(uncertain)phase="X";
   if(rise&&Number.isInteger(phase)){
    const waiting=a.SENSOR2===1,clear=a.SENSOR1===0;
    if(phase<3&&waiting)request=true;
    if(phase>=3)request=waiting;
    ticks=Math.min(ticks+1,15);
    if(phase===0&&ticks>=4&&request||phase===1&&ticks>=2||phase===2&&ticks>=1||phase===3&&(ticks>=8||ticks>=3&&!waiting&&clear)||phase===4&&ticks>=1&&clear){
     phase=(phase+1)%5;ticks=0;if(phase===3)request=false;
    }
   }
   const lights=[[0,0,1,1,0],[0,1,0,1,0],[1,0,0,1,0],[1,0,0,0,1],[1,0,0,1,0]];
   values=Number.isInteger(phase)?[...lights[phase],...bitList(ticks,4)]:keys.map(()=>"X");
  }
 }
 return {phase,ticks,request,day,clk:powered?clk:"X",powered,invalid:false,...Object.fromEntries(keys.map((k,i)=>[k,powered?values[i]:"Z"]))};
}
export function stepSequential(u,a,old={},powered=true){
 if(/^ASIC80[1-4]$/.test(u.kind))return stepAsic(u,a,old,powered);
 if(u.kind==="SHIFT95")return stepShift95(u,a,old,powered);
 if(u.kind==="SHIFT195")return stepShift195(u,a,old,powered);
 if(u.kind==="DECADE490")return stepDecade490(u,a,old,powered);
 if(u.kind==="DECODERLATCH")return stepDecoderLatch(u,a,old,powered);
 if(u.kind==="DUALADDRESS")return stepDualAddress(u,a,old,powered);
 if(u.kind==="SYNCDIRECTION")return stepSyncDirection(u,a,old,powered);
 if(u.kind==="MUXWORD")return stepMuxWord(u,a,old,powered);
 if(u.kind==="ADDRESSLATCH")return stepAddressLatch(u,a,old,powered);
 if(u.kind==="ENABLEWORD"||u.kind==="LATCHWORD")return stepStorage(u,a,old,powered);
 if(u.kind==="RAM4")return stepRam4(u,a,old,powered);
 if(u.kind==="PISO166")return stepPiso166(u,a,old,powered);
 if(u.kind==="DIRECTION")return stepDirection(u,a,old,powered);
 if(u.kind==="RIPPLE"||u.kind==="RIPPLE4")return stepRipple(u,a,old,powered);
 if(u.kind==="PISO")return stepPiso(u,a,old,powered);
 if(u.kind==="UPDOWN")return stepUpDown(u,a,old,powered);
 if(u.kind==="COUNT"||u.kind==="SHIFT"||u.kind==="UNIVERSAL"||u.kind==="PIPO")return stepWord(u,a,old,powered);
 const clk=logicValue(a.CLK),hold=logicValue(old.q);
 if(!powered)return {q:"X",Q:"Z","/Q":"Z",clk:"X",powered:false,invalid:false};
 const clr="/CLR" in u.in?logicValue(a["/CLR"]):1,pre=u.kind==="SR"?gate("AND",[a["/S"],...("/S2" in u.in?[a["/S2"]]:[])]):("/PRE" in u.in?logicValue(a["/PRE"]):1);
 let q=old.powered?hold:"X",invalid=false;
 if(clr===0&&pre===0){invalid=true;q="X"}
 else if(clr===0&&pre===1)q=0;
 else if(clr===1&&pre===0)q=1;
 else if(clr!==1||pre!==1)q="X";
 else if(u.kind!=="SR"){
  const before=old.clk;
  const capture=()=>{if(u.kind==="D")return logicValue(a.D);const j=logicValue(a.J),k="/K" in u.in?inverse(logicValue(a["/K"])):logicValue(a.K);const choices=v=>known(v)?[v]:[0,1];const possible=new Set();for(const jj of choices(j))for(const kk of choices(k))for(const qq of choices(q))possible.add(jj?(kk?1-qq:1):(kk?0:qq));return possible.size===1?[...possible][0]:"X"};
  if(old.powered&&before===1-u.edge&&clk===u.edge)q=capture();
  else if(old.powered&&before!==clk&&(!known(before)||!known(clk))&&(before===1-u.edge||clk===u.edge)){const candidate=capture();if(candidate!==q)q="X"}
 }
 return {q,Q:invalid?1:q,"/Q":invalid?1:inverse(q),clk,powered:true,invalid};
}

export const originalModels={7000:"74LS00",7002:"74LS02",7004:"74LS04",7008:"74LS08",7032:"74LS32",7086:"74LS86",7010:"74LS10",7011:"74LS11",7020:"74LS20",7021:"74LS21",7027:"74LS27",7030:"74LS30",7133:"74LS133",7051:"74LS51",7054:"74LS54",7055:"7455",7151:"74LS151",7153:"74LS153",7157:"74LS157",7158:"74LS158",7138:"74LS138",7139:"74LS139",7042:"74LS42",7147:"74LS147",7148:"74LS148",7283:"74LS283",7085:"74LS85",7074:"74LS74",7112:"74LS112",7279:"74LS279",7160:"74LS160",7161:"74LS161",7162:"74LS162",7163:"74LS163",7164:"74LS164",7192:"74LS192",7193:"74LS193",7194:"74LS194",7047:"74LS47",7165:"74LS165",7174:"74LS174",7273:"74LS273",7090:"74LS90",7092:"74LS92",7093:"74LS93",7393:"74LS393",7155:"74LS155",7156:"74LS156",7280:"74LS280",7107:"74LS107",7175:"74LS175",7073:"74LS73",7076:"74LS76",7190:"74LS190",7191:"74LS191",7166:"74LS166",7390:"74LS390",7181:"74LS181",7170:"74LS170",7670:"74LS670",7377:"74LS377",7378:"74LS378",7379:"74LS379",7075:"74LS75",7077:"7477",7298:"74LS298",7259:"74LS259",7352:"74LS352",7247:"74LS247",7137:"74LS137",7256:"74LS256",7168:"74LS168",7169:"74LS169",7109:"74LS109",7113:"74LS113",7114:"74LS114",7290:"74LS290",7293:"74LS293",7490:"74LS490",7196:"74LS196",7197:"74LS197",7669:"74LS669",7195:"74LS195",7095:"74LS95",7375:"74LS375",7398:"74LS398",7399:"74LS399",7801:"74801",7802:"74802",7803:"74803",7804:"74804"};
export function gate(op,inputs,groups){
 // RBO no depende de la lectura de su propio pin BI. Así se evita una realimentación ficticia.
 if(op==="RBO"){const a=inputs.map((v,i)=>i>=4&&v==="Z"?1:v),active=gate("AND",[a[4],gate("NOR",[...a.slice(0,4),a[5]])]);return active===1?0:active===0?"Z":"X"}
 if(op==="MSI"){if(groups.pullHigh)inputs=inputs.map((v,i)=>v==="Z"&&groups.pullHigh.includes(i)?1:v);let fixed=0,unknown=0;for(let i=0;i<inputs.length;i++){if(inputs[i]===1)fixed|=1<<i;else if(inputs[i]!==0)unknown|=1<<i}const first=(groups.table[fixed]>>groups.bit)&1;for(let sub=unknown;sub;sub=(sub-1)&unknown)if(((groups.table[fixed|sub]>>groups.bit)&1)!==first)return "X";return groups.openCollector&&first===1?"Z":first;}

 if(op==="AOI"){if(!groups||groups.reduce((a,b)=>a+b,0)!==inputs.length)throw Error("Grupos AOI incorrectos");let i=0;return gate("NOR",groups.map(n=>{const q=gate("AND",inputs.slice(i,i+n));i+=n;return q}));}
 const a=inputs.map(x=>x==="Z"?"X":x);let q;
 switch(op){
 case"NOT":return a[0]==="X"?"X":1-a[0];
 case"AND":case"NAND":q=a.includes(0)?0:a.every(x=>x===1)?1:"X";break;
 case"OR":case"NOR":q=a.includes(1)?1:a.every(x=>x===0)?0:"X";break;
 case"XOR":case"XNOR":q=a.includes("X")?"X":a.reduce((s,x)=>s^x,0);break;
 default:throw Error("Operación desconocida: "+op);
 }return (op==="NAND"||op==="NOR"||op==="XNOR")&&q!=="X"?1-q:q;
}
export function resolve(drivers){const a=drivers.filter(x=>x!=="Z");if(!a.length)return"Z";if(a.includes("X")||a.some(x=>x!==a[0]))return"X";return a[0]}
export function socket(n){
 if(!Number.isInteger(n))throw Error("Terminal inválido");
 // Comprobado contra las coordenadas de los 149 originales 0.9.5.
 if(n>=344&&n<=663)return"U"+Math.floor((n-344)/5);
 // Los archivos que usan 10 Hz conectan 979 a x≈790, y≈490.
 // Los contactos 982–999 corresponden al expansor de 18 pines (fig. 6).
 if(n>=979&&n<=981)return"CLK2";
 if(n>=982&&n<=999)return"EXP"+(n-981);
 if(n>=664&&n<=978)return"L"+Math.floor((n-664)/5);
 if(n>=99&&n<=338)return"R"+Math.floor((n-99)/60);
 if(n>=45&&n<=92)return"S"+(Math.floor((n-45)/3)+1);
 if(n>=93&&n<=95)return"GND";
 if(n>=96&&n<=98)return"VCC";
 if(n>=0&&n<=17)return"LED"+(n+1);
 // Guía 0.9.5, fig. 1, y coordenadas de los ejemplos: D1/D2/D3, a–g y p.
 if(n>=18&&n<=41){const digit=Math.floor((n-18)/8)+1;return "DISP"+(digit===1?"":digit)+"abcdefgp"[(n-18)%8]}
 // 42 y 43 son dos contactos del reloj de 1 Hz (x≈726, y≈490/502).
 // Los restantes contactos no documentados conservan su identificador N.
 if(n===42||n===43)return"CLK1";
 return"N"+n;
}
export function pinSocket(c,p,size=14){const col=Math.round((c.x+6-49)/13);if(c.y!==306||Math.abs(c.x+6-(49+13*col))>2||col<0||col+size/2-1>63||p<1||p>size)throw Error("Posición DIP no reconocida");return p<=size/2?"L"+(col+p-1):"U"+(col+size-p)}
export function compile(m){
 const custom=m.version==="karnaught-board";
 if(!custom&&m.version!=="0.9.5")throw Error("La simulación de montajes 0.9.7 todavía no está disponible.");
 const parent=new Map(),used=new Set();
 function find(k){if(!parent.has(k))parent.set(k,k);let a=k;while(parent.get(a)!==a)a=parent.get(a);while(parent.get(k)!==k){let v=parent.get(k);parent.set(k,a);k=v}return a}
 function join(a,b){parent.set(find(a),find(b))}
 for(const w of m.wires){const [a,b]=w.endpoints.map(custom?(k=>k):socket);used.add(a);used.add(b);join(a,b)}
 if(custom)for(const [a,b] of m.closedContacts??[]){used.add(a);used.add(b);join(a,b)}
 const resistors=custom?(m.resistors??[]).map(r=>{used.add(r.a);used.add(r.b);return {a:find(r.a),b:find(r.b),ohms:r.ohms}}):[];
 const clocks=[...used].filter(k=>/^CLK[12]$/.test(k));
 const externalPorts=[...used].filter(k=>/^EXP(?:[1-9]|1[0-8])$/.test(k)).sort((a,b)=>+a.slice(3)-+b.slice(3));
 // El montaje original tiene visualizadores incorporados; no existe borne COM.
 // Ánodo común inferido del cableado directo con 7447. En el editor sí se cablea COM.
 const originalDisplays=custom?[]:[1,2,3].filter(d=>[...used].some(k=>new RegExp("^DISP"+(d===1?"":d)+"[a-gp]$").test(k)));
 for(const d of originalDisplays){const common="DISP"+(d===1?"":d)+"COM";used.add(common);join(common,"VCC");}
 const chips=m.chips.map((c,i)=>{const name=custom?c.name:originalModels[c.id];if(!name||!models[name])throw Error("Modelo aún no disponible: integrado "+(c.name??c.id));const spec=models[name];const pins=Array.from({length:(spec.size??spec.vcc)+1},(_,p)=>p?pinSocket(custom?{x:43+13*c.col,y:306}:c,p,spec.size??spec.vcc):null);pins.slice(1).forEach(find);return{name,index:i,pins,spec}});
 for(const k of ["VCC","GND"])find(k);
 const inputs=[...used].filter(k=>/^S\d+$/.test(k)).sort((a,b)=>+a.slice(1)-+b.slice(1));
 const leds=[...used].filter(k=>/^LED\d+$/.test(k)).sort((a,b)=>+a.slice(3)-+b.slice(3));
 const unknown=[...used].filter(k=>/^N/.test(k));
 const gates=chips.flatMap(c=>c.spec.pins.map((g,i)=>({chip:c.index,key:c.index+":"+i,op:c.spec.op,groups:c.spec.groups?.[i],family:c.spec.family,inputs:g.slice(0,-1).map(p=>find(c.pins[p])),out:find(c.pins[g.at(-1)]),vcc:find(c.pins[c.spec.vcc]),gnd:find(c.pins[c.spec.gnd])})));
 for(const c of chips.filter(c=>c.spec.rbo))gates.push({chip:c.index,key:c.index+":RBO",op:"RBO",family:c.spec.family,inputs:[7,1,2,6,3,5].map(p=>find(c.pins[p])),out:find(c.pins[4]),vcc:find(c.pins[c.spec.vcc]),gnd:find(c.pins[c.spec.gnd])});
 const sequential=chips.flatMap(c=>(c.spec.units??[]).map((u,i)=>({key:c.index+":"+i,chip:c.index,spec:u,family:c.spec.family,inputs:Object.fromEntries(Object.entries(u.in).map(([k,p])=>[k,find(c.pins[p])])),outputs:Object.fromEntries(Object.entries(u.out).map(([k,p])=>[k,find(c.pins[p])])),vcc:find(c.pins[c.spec.vcc]),gnd:find(c.pins[c.spec.gnd])})));
 const nets=[...new Set([...parent.keys()].map(find))];
 return {chips,gates,nets,inputs,leds,unknown,find,used,resistors,clocks,sequential,originalDisplays,externalPorts};
}
export function weakResolve(nets,strong,resistors){
 const adjacency=new Map(nets.map(k=>[k,new Set()]));
 for(const r of resistors){if(r.a===r.b)continue;adjacency.get(r.a).add(r.b);adjacency.get(r.b).add(r.a)}
 const values={...strong},seen=new Set();
 for(const start of nets){if(strong[start]!=="Z"||seen.has(start))continue;
  const stack=[start],component=[],drivers=[];seen.add(start);
  while(stack.length){const k=stack.pop();component.push(k);for(const n of adjacency.get(k)){if(strong[n]!=="Z"){drivers.push(strong[n]);continue}if(!seen.has(n)){seen.add(n);stack.push(n)}}}
  const v=resolve(drivers);for(const k of component)values[k]=v;
 }
 return values;
}
export function simulate(c,{power=true,inputs={},previous={},ttlFloatingHigh=false,clocks={},external={}}={}){

 const sources=new Map();function push(map,net,v){if(!map.has(net))map.set(net,[]);map.get(net).push(v)}
 for(const k of ["VCC","GND"])push(sources,c.find(k),power?(k==="VCC"?1:0):"Z");
 for(const k of c.inputs)push(sources,c.find(k),power?(inputs[k]===1?1:0):"Z");
 for(const k of c.clocks??[])push(sources,c.find(k),power?(clocks[k]===1?1:0):"Z");
 for(const k of c.externalPorts??[])if(external[k]===0||external[k]===1)push(sources,c.find(k),power?external[k]:"Z");
 let out=Object.fromEntries(c.gates.map(g=>[g.key,power?(previous[g.key]===0||previous[g.key]===1?previous[g.key]:"X"):"Z"]));
 let seqState=Object.fromEntries((c.sequential??[]).map(u=>[u.key,previous.$seq?.[u.key]??{q:"X",clk:"X",powered:false,invalid:false,...Object.fromEntries(Object.keys(u.outputs).map(k=>[k,power?"X":"Z"]))}]));
 function read(out){const d=new Map([...sources].map(([k,a])=>[k,[...a]]));for(const g of c.gates)push(d,g.out,out[g.key]);for(const u of c.sequential??[])for(const [k,n] of Object.entries(u.outputs))push(d,n,seqState[u.key][k]);const strong=Object.fromEntries(c.nets.map(k=>[k,resolve(d.get(k)||[])]));return {d,strong,values:weakResolve(c.nets,strong,c.resistors??[])}}
 // Primero resolver la red combinacional con los estados almacenados.
 // Después muestrear todos los biestables simultáneamente; repetir para los relojes en cascada.
 function settle(){const seen=new Set();for(let step=0;step<128;step++){
  const {values,strong}=read(out),next={};
  for(const g of c.gates){const powered=power&&strong[g.vcc]===1&&strong[g.gnd]===0;next[g.key]=powered?gate(g.op,g.inputs.map(n=>ttlFloatingHigh&&["LS","TTL"].includes(g.family)&&values[n]==="Z"?1:values[n]),g.groups):"Z"}
  const key=JSON.stringify(next);if(key===JSON.stringify(out))return true;if(seen.has(key))break;seen.add(key);out=next;
 }for(const g of c.gates)out[g.key]=power?"X":"Z";return false}
 let stable=true;
 for(let delta=0;delta<128;delta++){
  if(!settle()){stable=false;break}
  const {values,strong}=read(out),next={};
  for(const u of c.sequential??[]){const a=Object.fromEntries(Object.entries(u.inputs).map(([k,n])=>[k,ttlFloatingHigh&&["LS","TTL"].includes(u.family)&&values[n]==="Z"?1:values[n]]));
   next[u.key]=stepSequential(u.spec,a,seqState[u.key],power&&strong[u.vcc]===1&&strong[u.gnd]===0)}
  if(JSON.stringify(next)===JSON.stringify(seqState))break;
  seqState=next;if(delta===127){stable=false;for(const u of c.sequential??[])seqState[u.key]={q:"X",clk:"X",powered:false,invalid:false,...Object.fromEntries(Object.keys(u.outputs).map(k=>[k,power?"X":"Z"]))};settle()}
 }
 const {d,values,strong}=read(out),warnings=[];
 for(const ch of c.chips)if(ch.spec.note)warnings.push(ch.name+": "+ch.spec.note);
 if(power)for(const r of c.resistors??[]){if(r.a!==r.b&&values[r.a]!=="Z"&&values[r.b]!=="Z"&&values[r.a]!==values[r.b]&&r.ohms<1000)warnings.push("Resistencia inferior a 1 kΩ entre niveles distintos: comprobar corriente real.");}
 if(power&&c.nets.some(k=>strong[k]==="Z"&&values[k]==="X"))warnings.push("Polarizaciones opuestas o indefinidas: nivel X; no se calcula el divisor de tensión.");
 for(const u of c.sequential??[])if(seqState[u.key].invalid)warnings.push("U"+(u.chip+1)+" · biestable "+u.key.split(":")[1]+": SET y RESET activos simultáneamente; estado posterior indeterminado.");
 if(c.unknown.length)warnings.push("Terminales o periféricos aún sin modelo: "+c.unknown.join(", "));
 if(!stable)warnings.push("La red no alcanza un estado estable; posibles oscilaciones o realimentación no resuelta.");
 if(power)for(const ch of c.chips){const v=strong[c.find(ch.pins[ch.spec.vcc])],g=strong[c.find(ch.pins[ch.spec.gnd])];if(v!==1||g!==0)warnings.push("U"+(ch.index+1)+" ("+ch.name+"): alimentación incorrecta o ausente (VCC="+v+", GND="+g+").")}
 if(power)for(const [n,drivers] of d){const a=drivers.filter(x=>x!=="Z");if(a.length>1)warnings.push((resolve(a)==="X"?"Conflicto o indeterminación":"Varios controladores activos")+" en red "+n+".")}
 const floating=new Set([...c.gates.flatMap(g=>g.inputs.filter(n=>values[n]==="Z").map(n=>g.chip+":"+n)),...(c.sequential??[]).flatMap(u=>Object.values(u.inputs).filter(n=>values[n]==="Z").map(n=>u.chip+":"+n))]).size;
 if(power&&floating)warnings.push(floating+" entradas sin señal definida"+(ttlFloatingHigh?" (aproximadas a 1 en TTL).":"."));
 return {outputs:{...out,$seq:seqState},values,leds:Object.fromEntries(c.leds.map(k=>[k,values[c.find(k)]??"Z"])),pins:c.chips.map(ch=>({name:ch.name,values:ch.pins.slice(1).map(k=>values[c.find(k)]??"Z")})),warnings:[...new Set(warnings)],stable};
}
