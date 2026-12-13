// Añadir el juego autónomo al sitio generado y a la portada principal.
import assert from "node:assert/strict";
import {cpSync,existsSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";

const [siteArg,repoArg]=process.argv.slice(2);
assert(siteArg&&repoArg,"Uso: publish-wormhoff.mjs <site-root> <repositorio>");
const site=resolve(siteArg),repo=resolve(repoArg);
const source=join(repo,"wormhoff","index.html");
const destination=join(site,"wormhoff","index.html");
const portal=join(site,"index.html");
assert(existsSync(source)&&existsSync(portal),
  "Faltan el juego Wormhoff o la portada del sitio generado");
mkdirSync(join(site,"wormhoff"),{recursive:true});
cpSync(source,destination);
// Copiar el motor eléctrico compartido con el juego.
const engine=join(repo,'wormhoff','mesh-engine.mjs');
assert(existsSync(engine),'Falta el motor eléctrico de Wormhoff');
cpSync(engine,join(site,'wormhoff','mesh-engine.mjs'));
cpSync(join(repo,'wormhoff','mascota-cabecera.webp'),join(site,'wormhoff','mascota-cabecera.webp'));

let index=readFileSync(portal,"utf8");
const href='href="./wormhoff/"';
if(!index.includes(href)){
  const marker='    </nav>';
  assert(index.includes(marker)&&index.includes('href="./calculadora/"'),
    "No se reconoce la navegación de la portada principal");
  const card='      <a href="./wormhoff/"><strong>Wormhoff</strong>\n'+
    '        <span>Juego de circuitos y resolución de ecuaciones mediante las leyes de Kirchhoff.</span></a>\n';
  index=index.replace(marker,card+marker);
  writeFileSync(portal,index);
}
assert(existsSync(destination)&&readFileSync(destination,"utf8").includes("Wormhoff")&&
  readFileSync(portal,"utf8").includes(href),
  "No se ha publicado o enlazado Wormhoff");
assert(!existsSync(join(site,"kirchhoff")),"La ruta antigua no debe publicarse");
console.log("OK: /wormhoff/ incorporado a GitHub Pages y a la portada principal");

// Publicar también Karnaught, aplicación HTML autónoma en una ruta independiente.
const karnaughtSource=join(repo,"karnaught");
const karnaughtDestination=join(site,"karnaught");
const karnaughtFiles=["index.html","solver.js","ui.js","index.template","build.js","README.md","LICENSE.txt","test.js"];
for(const file of karnaughtFiles){
  assert(existsSync(join(karnaughtSource,file)),"Falta karnaught/"+file);
}
mkdirSync(karnaughtDestination,{recursive:true});
for(const file of karnaughtFiles){
  cpSync(join(karnaughtSource,file),join(karnaughtDestination,file));
}
assert(readFileSync(join(karnaughtDestination,"index.html")).equals(
  readFileSync(join(karnaughtSource,"index.html"))),
  "No se ha publicado correctamente Karnaught");
console.log("OK: /karnaught/ incorporado a GitHub Pages");

// Incluir el entrenador digital en el mismo sitio estático.
const trainerSource=join(karnaughtSource,"trainer");
const trainerDest=join(karnaughtDestination,"trainer");
assert(existsSync(join(trainerSource,"index.html"))&&existsSync(join(trainerSource,"catalog.json")),"Falta el entrenador digital");
cpSync(trainerSource,trainerDest,{recursive:true});
assert(existsSync(join(trainerDest,"trainer.mjs"))&&existsSync(join(trainerDest,"examples","PuertasBasicas.json")),"Publicación del entrenador incompleta");
await import(new URL("file://"+join(trainerDest,"test.mjs")));
await import(new URL("file://"+join(trainerDest,"digital-engine.test.mjs")));
assert(existsSync(join(trainerDest,"board.html")),"Falta protoboard editable");
await import(new URL("file://"+join(trainerDest,"board-model.test.mjs")));
await import(new URL("file://"+join(trainerDest,"peripherals.test.mjs")));
await import(new URL("file://"+join(trainerDest,"msi.test.mjs")));
await import(new URL("file://"+join(trainerDest,"sequential.test.mjs")));
await import(new URL("file://"+join(trainerDest,"counter-register.test.mjs")));
await import(new URL("file://"+join(trainerDest,"universal-display.test.mjs")));
assert(existsSync(join(trainerDest,"schematic.html")),"Falta editor lógico");
await import(new URL("file://"+join(trainerDest,"schematic-model.test.mjs")));
console.log("OK: /karnaught/trainer/, protoboard y editor lógico incorporados a GitHub Pages");
