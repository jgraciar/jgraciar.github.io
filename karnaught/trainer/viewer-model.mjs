// Geometría comprobada del entrenador 0.9.5 y módulos observados de 0.9.7.
import {models,originalModels} from "./digital-engine.mjs";
export const moduleLabels={0:"Protoboard",1:"Interruptores",3:"LED",4:"Alimentación",6:"Visualizadores"};
export const modelName=id=>originalModels[id]??(id>=7000&&id<8000?"74"+String(id-7000).padStart(2,"0"):"ID "+id);
export function chipGeometry(c){
 const name=modelName(c.id),spec=models[name],pins=spec?(spec.size??spec.vcc):c.pins??null;
 const size=Number.isInteger(pins)&&pins>=4&&pins<=64&&pins%2===0?pins:14;
 const x=c.x,y=c.y,width=13*(size/2-1)+12;
 return {name,pins,size,x,y,width,left:x-1,top:y-18};
}
export function legacyBoard(){
 const holes=[];
 for(let col=0;col<64;col++)for(let row=0;row<5;row++){
  holes.push({x:49+13*col,y:255+13*row,label:"ABCDE"[row]+(col+1)});
  if(col<63)holes.push({x:49+13*col,y:346+13*row,label:"FGHIJ"[row]+(col+1)});
 }
 for(let rail=0;rail<4;rail++)for(let col=0;col<60;col++)holes.push({x:62+13*col,y:[204,217,437,450][rail],label:"R"+(rail+1)+"."+(col+1)});
 return holes;
}
export function chipReferences(model){return [...new Set(model.chips.map(c=>modelName(c.id)))].sort()}
export function matchesCatalog(entry,label,query,references=[]){
 const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ");
 const hay=norm([entry.name,label,...references,...references.map(x=>x.replace(/^74(?:LS|HC)/,"74"))].join(" "));
 return norm(query).trim().split(/\s+/).every(word=>hay.includes(word));
}
