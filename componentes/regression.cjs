/* Pruebas de regresión sin DOM; ejecutar: node componentes/regression.cjs */
const fs=require('node:fs');
const path=require('node:path');
function regression(html){
 const s=html.match(/<script>([\s\S]+)<\/script>/)[1];new Function(s);
 const engine=(name,...args)=>{let a=s.indexOf("(function "+name+"("),b=s.indexOf("\n})",a);if(a<0||b<0)throw Error("Motor no encontrado: "+name);return new Function("return "+s.slice(a,b+3))()(...args)};
 let tests=0;const ck=(ok,label)=>{if(!ok)throw Error(label);tests++},near=(a,b,label)=>ck(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b)),label),reject=(fn,label)=>{let fail=false;try{fn()}catch{fail=true}ck(fail,label)};
 const E=engine("engine"),L=engine("inductors"),C=engine("circuits"),V=engine("vectorEngine"),D=engine("dividerEngine"),LED=engine("ledEngine"),P=engine("capacitorExtra"),A=engine("advancedPassive"),M=engine("magneticEngine"),S=engine("sensorEngine"),N=engine("networkEngine"),R=engine("variableEngine",E),X=engine("extraEngine",E),Atlas=engine("visualAtlas"),groups={};let begin=tests;
 for(let [kind,fn] of [["r",E.decodeR],["c",E.decodeC]])for(let mant of [1,1.2,2.2,3.3,4.7,6.8,8.2,9.1])for(let n=-3;n<=9;n++){let v=mant*10**n;for(let q of E.encodeNumeric(v,kind))near(fn(q.code,q.mode).v,v,"Marcado inverso "+q.code)}
 for(let v of [.001,.01,.1,1,4.7,10,47,100,1000,4700,1e6])for(let code of L.encode(v,10).codes)near(L.code(code).v,v,"Inductancia "+code);
 for(const [letter,m] of Object.entries(Object.assign(Object.fromEntries([... 'ABCDEFGHJKLMNPQRSTUVWXYZ'].map((l,i)=>[l,[1,1.1,1.2,1.3,1.5,1.6,1.8,2,2.2,2.4,2.7,3,3.3,3.6,3.9,4.3,4.7,5.1,5.6,6.2,6.8,7.5,8.2,9.1][i]])),{a:2.5,b:3.5,d:4,e:4.5,f:5,m:6,n:7,t:8,y:9})))for(let e=0;e<=9;e++){let code=letter+e;if(e===8||e===7&&!['A','B','C','D','E'].includes(letter)){reject(()=>E.decodeC(code,'compact'),'Tabla compacta excluida '+code);reject(()=>E.decodeC('V'+code,'vitramonM'),'Tabla M excluida '+code)}else{let v=m*10**(e===9?-1:e);near(E.decodeC(code,'compact').v,v,'Tabla compacta '+code);near(E.decodeC('V'+code,'vitramonM').v,v,'Tabla M '+code)}}
 for(let i=0;i<52;i++){let c=String.fromCharCode(i<26?97+i:65+i-26),q=E.decodeC('V4'+c,'vitramonB');ck(q.v===undefined&&q.calc.endsWith('semana '+(i+1)),'Fecha '+c);}
 for(let code of ['VC','VT','VD','VU','VA','VM','VB','VN'])ck(E.decodeC(code,'vitramonS').v===undefined,'Seguridad sin capacidad '+code);
 for(let [code,v,t,u] of [['VG 301',300,2,'%'],['VB 8R2',8.2,.1,'pF'],['VV 1R0',1,.05,'pF']]){let q=E.decodeC(code,'vitramonQ');near(q.v,v,code);near(q.ct[0],t,code+' tol');ck(q.ct[2]===u,code+' unidad');}
 for(let code of ['VA8','VF7','XA9','VAA','V4a'])reject(()=>E.decodeC(code,'vitramonM'),'M inválido '+code);
 reject(()=>E.decodeR('000','e96'),'E96 no puente');reject(()=>E.decodeR('0','rkm'),'RKM no puente');near(E.decodeR('000','num3').v,0,'Puente num3');
 for(const [key,p] of Object.entries(E.profiles)){let sample=p.roles.map(r=>+Object.keys(r.map)[0]);if(!p.n){ck(E.encodeBands(key,0,sample)[0]===0,'Puente inverso');continue;}for(const m of Object.keys(p.roles[p.n].map))for(let digit=1;digit<=9;digit++){let b=[...sample];b[0]=digit;b[p.n]=+m;let q=E.decodeBands(key,b),encoded=E.encodeBands(key,q.v,b),again=E.decodeBands(key,encoded);near(again.v,q.v,'Bandas inversas '+key);ck(encoded.slice(p.n+1).join()===b.slice(p.n+1).join(),'Bandas auxiliares '+key);} }
 groups.marcados=tests-begin;begin=tests;
 for(let r of [1,10,100,1000])for(let l of [null,.001,.1])for(let c of [null,1e-6,1e-3])for(let f of [50,1000,100000])for(let mode of ["series","parallel"]){let q=C.ac({mode,u:230,f,r,l,c});near(q.i*q.z,230,"Ley de Ohm AC");near(q.p*q.p+q.q*q.q,q.s*q.s,"Triángulo");near(q.p,q.s*q.pf,"Potencia activa");for(let ref of ["natural","voltage","current"]){let v=V.phasors(q,mode,ref).vectors,t=v.at(-1),p=v.slice(0,-1);near(p.reduce((a,b)=>a+b.x,0),t.x,"Fasor x");near(p.reduce((a,b)=>a+b.y,0),t.y,"Fasor y")}}
 for(let k of ["r","c","l"])for(let mode of ["series","parallel"]){let q=C.equivalent(k,mode,[{v:100,t:5},{v:100,t:10}]);near(q.nominal,(mode==="series")===(k!=="c")?200:50,"Equivalencia");ck(q.min<=q.nominal&&q.nominal<=q.max,"Tolerancias")}
 for(let kind of ["rc","rl"])for(let mode of ["low","high"]){let r=100,x=kind==="rc"?1e-6:.01,fc=1/(2*Math.PI*(kind==="rc"?r*x:x/r)),q=C.filter({kind,mode,r,x,f:fc,u:10});near(q.gain,Math.SQRT1_2,"Corte -3 dB");near(q.phase,mode==="low"?-45:45,"Fase de corte")}
 groups.alterna=tests-begin;begin=tests;
 for(let r1 of [10,100,1000])for(let r2 of [10,470,1000])for(let load of [null,10,1000]){let q=D.solve({mode:"voltage",source:12,r1,r2,load});near(q.u1+q.u2,12,"KVL divisor");near(q.i,q.i2+(q.il??0),"KCL divisor");near(q.p1+q.p2+(q.pl??0),12*q.i,"Balance potencia");let b=D.solve({mode:"current",source:.02,r1,r2});near(b.i1+b.i2,.02,"KCL corriente")}
 for(let v of [5,12,24])for(let vf of [1.8,2.2,3.3])for(let i of [5,10,20])for(let series of ["E12","E24","E96"]){let q=LED.calculate(v,1,vf,i,series,5);ck(q.worstI<=i/1000+1e-12,"Límite LED");near(q.worstP,q.drop*q.worstI,"Potencia LED")}
 groups.divisoresLED=tests-begin;begin=tests;
 for(let r of [1,10,100])for(let c of [1e-6,1e-3])for(let n of [0,.5,1,5,20]){let q=P.rc(r,c,2,12,n,8);near(q.u+r*q.i,12,"KVL RC");near(q.energy,.5*c*q.u*q.u,"E RC");near(q.time,n*r*c,"Tiempo RC")}
 for(let r of [1,10,100])for(let l of [.001,.1])for(let n of [0,.5,1,5,20]){let q=A.rl(r,l,.1,12,n,.2);near(q.vr+q.vl,12,"KVL RL");near(q.energy,.5*l*q.i*q.i,"E RL")}
 for(let l of [.001,.1])for(let c of [1e-6,1e-3])for(let m of [.1,1,10])for(let t of [0,.001,.1,1]){let r=m*2*Math.sqrt(l/c),q=M.rlc(r,l,c,2,.1,12,t);near(q.uc+q.vr+q.vl,12,"KVL RLC");near(q.energy,.5*c*q.uc*q.uc+.5*l*q.i*q.i,"E RLC");if(t===0){near(q.uc,2,"Condición inicial C");near(q.i,.1,"Condición inicial L")}}
 for(let [n1,n2] of [[100,10],[10,100],[100,100]]){let q=M.transformer("tr",n1,n2,12,24,50,100,.8);near(q.u2,12*n2/n1,"Relación espiras");near(q.u2*q.i2,24,"Potencia ideal")}
 for(let k of [0,.5,1]){let q=M.coupled(10,20,k);near(q.m,k*Math.sqrt(200),"Mutua");near(q.a+q.o,60,"Serie acoplada")}
 groups.transitorios=tests-begin;begin=tests;
 for(let n=4;n<=14;n++)for(let type of [1,2,4]){if(type===2&&n%2)continue;let q=N.parse(n+"X-"+type+"-103"+(type===4?"/472":""));for(let a=1;a<=n;a++)for(let b=1;b<=n;b++){let x=N.eq(q,a,b),y=N.eq(q,b,a);ck(x===y,"Simetría red");ck(a===b?x===0:x>0,"Resistencia red")}}
 for(let lux of [10,25,50,100]){let q=S.ldr(lux);ck(Number.isFinite(q)&&q>0,"LDR");near(q,24500*(lux/10)**(-.75),"Modelo LDR")}
 reject(()=>S.ldr(1),"LDR fuera del modelo");reject(()=>S.ldr(1000),"LDR fuera del modelo");
 for(let x of [0,.25,.5,.75,1]){let q=R.pot({r:10000,x,law:"lin",mid:.1,u:10,load:null,i:.001});near(q.out,10*x,"Potenciómetro ideal")}
 groups.redesSensores=tests-begin;begin=tests;
 for(let q of X.data)ck(X.search(q.part,q.pkg,q.maker,q.type,"","exact").some(d=>d.part===q.part),"Referencia "+q.part);
 for(let q of Atlas.entries){let real=Atlas.render(q[0],q[1]),flat=Atlas.render(q[0],q[1],false);ck(!/undefined|NaN/.test(real),"Atlas "+q[0]);ck(!/undefined|NaN/.test(flat)&&flat.includes("dibujo esquemático"),"Atlas plano "+q[0]);ck(real.includes("role=\"img\"")&&flat.includes("role=\"img\""),"Atlas accesibilidad "+q[0]);}ck(new Set(Atlas.entries.map(q=>q[0])).size===Atlas.entries.length,"Identificadores de atlas únicos");
 for(const [id,d] of Object.entries(Atlas.dimensions)){ck(Atlas.entries.some(q=>q[0]===id),"Dimensión sin ilustración "+id);ck(d.slice(0,3).every(x=>Number.isFinite(x)&&x>0),"Dimensión válida "+id);ck([2,3,4,6,16].includes(d[3]),"Contactos "+id);ck(/^[A-Z0-9-]+$/.test(d[4]),"Fuente "+id);}
 for(const id of ["axial","diode","led","rgb","bicolor","can","pot","sipnet","ptc","to92","to220","to247","transformer","autotr","disc","film","power","vdr","pptc","tvsax","milcap"]){const art=Atlas.render(id,id);ck(art.includes("data-wire="),"Terminales visibles "+id);ck(!/<path d="M[\d. -]+L[\d. -]+" stroke="url\(#atlas/.test(art),"Sin degradado degenerado "+id);}
 ck((Atlas.render("disp10","Display").match(/data-display-segment=/g)||[]).length===7,"Siete segmentos");
 for(const m of X.data){const id=Atlas.forPart(m);ck(id&&Atlas.entries.some(q=>q[0]===id),"Atlas para "+m.part+" "+m.pkg);}for(const id of Object.keys(Atlas.dimensions)){const di=Atlas.dimensionInfo(id);ck(di.url.startsWith("https://")&&di.text.includes(" mm")&&!!di.maker,"Fuente dimensional "+id);}
 for(const id of ["tvsdfn","retleadless"]){let v=Atlas.bottom(id),n=Atlas.dimensions[id][3];let c=[...v.matchAll(/data-contact="(\d+)"/g)].map(m=>+m[1]);ck(c.length===n,"Contactos inferiores "+id);ck(c.sort((a,b)=>a-b).every((x,i)=>x===i+1),"Numeración inferior "+id);ck(v.includes("Vista inferior"),"Orientación "+id);}
 reject(()=>C.ac({mode:"series",u:230,f:0,r:10,l:null,c:null}),"Rechazar f=0");reject(()=>D.solve({mode:"voltage",source:12,r1:0,r2:10}),"Rechazar R=0");reject(()=>LED.calculate(2,2,2,20,"E12",5),"Rechazar fuente insuficiente");reject(()=>M.rlc(0,1,1,0,0,1,0),"Rechazar R=0 RLC");
 groups.integridad=tests-begin;return {tests,groups};
}
console.log(JSON.stringify(regression(fs.readFileSync(path.join(__dirname,'index.html'),'utf8')),null,2));
