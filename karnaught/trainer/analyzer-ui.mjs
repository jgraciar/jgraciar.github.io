import {appendSample,traceCSV} from "./analyzer-model.mjs";
export function mountAnalyzer(root){
 let samples=[],latest={},recording=true,channels=[],options=[];
 const el=(tag,t)=>{const e=document.createElement(tag);if(t)e.textContent=t;return e};
 const button=(t,fn)=>{const e=el("button",t);e.type="button";e.onclick=fn;return e};
 const controls=el("div");controls.className="tools";
 const toggle=button("Pausar",()=>{recording=!recording;toggle.textContent=recording?"Pausar":"Grabar";if(recording){samples=appendSample(samples,latest);draw()}});
 const clear=button("Borrar",()=>{samples=[];if(recording)samples=appendSample(samples,latest);draw()});
 const download=button("Exportar CSV",()=>{if(!channels.length)return;const u=URL.createObjectURL(new Blob([traceCSV(samples,channels)],{type:"text/csv;charset=utf-8"})),a=el("a");a.href=u;a.download="karnaught-cronograma.csv";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 const selects=el("div");selects.className="tools";const stage=el("div");stage.className="stage";const info=el("p");info.className="muted";
 controls.append(toggle,clear,download);root.append(el("p","Hasta ocho sondas en interruptores, relojes, LED y pines DIP. Eje horizontal: pasos de cambio de estado estable, no segundos ni retardos eléctricos."),controls,selects,stage,info);
 function rebuild(){
  selects.replaceChildren();for(let i=0;i<8;i++){const sel=el("select");sel.setAttribute("aria-label","Canal "+(i+1));sel.add(new Option("Canal "+(i+1)+" · ninguno",""));for(const k of options)sel.add(new Option(k,k));sel.value=channels[i]??"";sel.onchange=()=>{channels[i]=sel.value;draw()};selects.append(sel)}
 }
 function draw(){
  const active=channels.filter(Boolean),shown=samples.slice(-64),w=Math.max(500,120+shown.length*26),h=Math.max(90,45+active.length*45);
  const old=stage.scrollLeft,atEnd=old+stage.clientWidth>=stage.scrollWidth-8;
  stage.replaceChildren();const svg=(tag,a,parent)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(a))e.setAttribute(k,v);parent.append(e);return e};
  const s=svg("svg",{viewBox:"0 0 "+w+" "+h,role:"img","aria-label":"Cronograma lógico"},stage);s.style.cssText="width:"+w+"px;min-width:"+w+"px;height:auto";
  const label=(x,y,t,a={})=>{const e=svg("text",{x,y,fill:"#28323d","font-size":11,...a},s);e.textContent=t};
  shown.forEach((sample,j)=>{const x=90+26*j;svg("line",{x1:x,x2:x,y1:18,y2:h-10,stroke:"#dce2e7","stroke-dasharray":"3 3"},s);if(j%4===0)label(x,12,sample.step,{"text-anchor":"middle"})});
  active.forEach((k,i)=>{const y=35+45*i;label(6,y+12,k);const py=v=>v===1?y-5:v===0?y+20:y+7;
   shown.forEach((sample,j)=>{const x=90+26*j,v=sample.values[k]??"Z",prev=j?shown[j-1].values[k]??"Z":v,col=v==="X"?"#c78a25":v==="Z"?"#9aa5ae":"#2671a8";
    if(j&&v!==prev)svg("line",{x1:x,x2:x,y1:py(prev),y2:py(v),stroke:col,"stroke-width":1.5},s);
    svg("line",{x1:x,x2:x+26,y1:py(v),y2:py(v),stroke:col,"stroke-width":2,"stroke-dasharray":v==="Z"?"3 3":""},s);if(v==="X"||v==="Z")label(x+13,y+3,v,{"text-anchor":"middle","font-size":9});
   });
  });if(!active.length)label(10,45,"Selecciona las señales que quieres observar.");
  info.textContent=samples.length+" pasos registrados (máximo 128); se muestran los últimos "+shown.length+". X: indeterminado · Z: alta impedancia.";if(atEnd)stage.scrollLeft=stage.scrollWidth;else stage.scrollLeft=old;
 }
 return {clear(){samples=[];latest={};options=[];channels=[];rebuild();draw()},capture(signals){latest={...signals};const next=Object.keys(signals),changed=next.join("|")!==options.join("|");if(changed){options=next;channels=channels.map(k=>options.includes(k)?k:"");if(!channels.some(Boolean))channels=[...options.filter(k=>/^CLK/.test(k)),...options.filter(k=>/^LED/.test(k)),...options.filter(k=>/^S/.test(k))].slice(0,8);rebuild()}const before=samples;if(recording)samples=appendSample(samples,latest);if(before!==samples||changed)draw()}};
}
