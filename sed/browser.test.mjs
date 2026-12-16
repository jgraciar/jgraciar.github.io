import assert from "node:assert/strict";
import {chromium,firefox} from "playwright";
import {readFile} from "node:fs/promises";
const base=process.env.KARNAUGHT_URL??"http://127.0.0.1:8767/sed/";
const engine=process.env.KARNAUGHT_BROWSER??"chromium";
assert(["chromium","firefox"].includes(engine));
const browser=await ({chromium,firefox})[engine].launch({headless:true});
const errors=[];
async function waitText(page,selector,pattern){await page.waitForFunction(({selector,pattern})=>new RegExp(pattern).test(document.querySelector(selector)?.textContent??""),{selector,pattern},{timeout:15000});}
try{
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});
  page.on("pageerror",err=>errors.push(err.message));
  const open=async path=>{
   const url=new URL(path,base).href,response=await page.goto(url);
   // Firefox can expose a genuine 304 for a successfully revalidated cached document.
   // Accept it only with a loaded document at the intended URL and its expected controls.
   assert(response&&(response.ok()||response.status()===304),path+" HTTP "+response?.status());
   assert.equal(page.url(),url);
   const expected=path.endsWith("board.html")?"#demo":path.endsWith("schematic.html")?"#send-board":path==="trainer/"?"#audit":"#solve";
   await page.locator(expected).waitFor({state:"visible",timeout:15000});
  };
  await open("");
  await page.locator("#example").evaluate(b=>b.click());
  await page.locator("#solve").click();
  await waitText(page,"#solution","X =");
  await page.locator("#send-schematic").click();
  await page.waitForURL("**/trainer/schematic.html");
  await waitText(page,"#compareinfo","Equivalencia verificada");
  await page.locator("#canonical").click();
  await page.locator("#simplified").click();
  await page.locator("#style").selectOption("ANSI");
  await page.locator("#example").selectOption("XOR");
  await page.getByRole("button",{name:"A = 0",exact:true}).click();
  await waitText(page,"#out","Q = 1");
  // Truth-table row drives inputs; direct connection controls and SVG export.
  await page.locator("#truth tbody tr").nth(3).click();
  await waitText(page,"#out","Q = 0");
  assert.equal(await page.locator("#truth tbody tr.active-truth").count(),1);
  await page.locator("#schema-zoom").selectOption("fit");
  assert(await page.locator("#stage").evaluate(e=>e.scrollWidth<=e.clientWidth+2));
  await page.locator("#schema-zoom").selectOption("1");
  await page.locator("#from-node").selectOption("A");
  await page.locator("#to-node").selectOption("g1");
  await page.locator("#to-port").selectOption("0");
  await page.locator("#disconnect-node").click();
  await waitText(page,"#out","Q = X");
  await page.locator("#connect-nodes").click();
  await waitText(page,"#out","Q = 0");
  await page.locator("#locate-node").click();
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.node),"g1");
  const svgDownload=page.waitForEvent("download");
  await page.locator("#export-svg").click();
  const file=await svgDownload,markup=await readFile(await file.path(),"utf8");
  assert.match(markup,/<svg[^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(markup,/<path/);
  assert(await page.evaluate(x=>!new DOMParser().parseFromString(x,"image/svg+xml").querySelector("parsererror"),markup));
  await page.locator("#back").click();
  await page.waitForURL("**/sed/");
  await waitText(page,"#status","Tabla importada");
  await open("trainer/schematic.html");
  await page.locator("#example").selectOption("XOR");
  await page.getByRole("button",{name:"A = 0",exact:true}).click();
  await page.locator("#send-board").click();
  await page.waitForURL("**/board.html");
  await waitText(page,"#leds","LED1 1");
  await page.locator("#switches").getByRole("button",{name:"S2 = 0",exact:true}).click();
  await waitText(page,"#leds","LED1 0");
  await open("trainer/");
  await waitText(page,"#total","152 montajes");
  await page.locator("#query").fill("Test7408_Directo");
  await page.locator("#list button").first().click();
  await page.waitForFunction(()=>!document.querySelector("#editboard").disabled);
  await page.locator("#editboard").click();
  await page.waitForURL("**/board.html");
  await waitText(page,"#status","Copia editable");
  await page.locator("#demo").selectOption("AND");
  await page.locator("#switches").getByRole("button",{name:"S1 = 0",exact:true}).click();
  await page.locator("#switches").getByRole("button",{name:"S2 = 0",exact:true}).click();
  await waitText(page,"#leds","LED1 1");
  // Los cambios de señal no deben recrear los orificios, los interruptores ni el listado de cables.
  const stable=await page.evaluateHandle(()=>({hole:document.querySelector('[data-terminal="S1"]'),sw:document.querySelector("#switches button"),wire:document.querySelector("#wires .list-row")}));
  await page.locator("#switches").getByRole("button",{name:"S1 = 1",exact:true}).click();
  await waitText(page,"#leds","LED1 0");
  assert(await page.evaluate(ref=>ref.hole===document.querySelector('[data-terminal="S1"]')&&ref.sw===document.querySelector("#switches button")&&ref.wire===document.querySelector("#wires .list-row"),stable));await stable.dispose();
  // Zoom, búsqueda directa, resaltado de red y desplazamiento por teclado.
  await page.locator("#board-zoom").selectOption("fit");
  assert(await page.locator("#stage").evaluate(e=>e.scrollWidth<=e.clientWidth+2));
  await page.locator("#board-zoom").selectOption("1.5");
  assert(await page.locator("#stage svg").evaluate(e=>Math.abs(e.getBoundingClientRect().width-1950)<2));
  await page.locator("#terminal-search").fill("A11");
  await page.locator("#terminal-go").click();
  assert.equal(await page.locator('[data-terminal="U10.0"]').getAttribute("data-highlight"),"true");
  assert.equal(await page.locator('[data-terminal="U10.4"]').getAttribute("data-highlight"),"true");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute("data-terminal")),"U11.0");
  assert.equal(await page.locator("#stage .hole[tabindex='0']").count(),1);
  await page.locator("#clear-highlight").click();
  assert.equal(await page.locator('#stage .hole[data-highlight="true"]').count(),0);
  await page.locator("#wires .list-row").first().getByRole("button",{name:"Localizar"}).click();
  assert.equal(await page.locator("#stage .wire-highlight").count(),1);
  await page.locator("#board-zoom").selectOption("1");
  await page.locator("#demo").selectOption("COUNTDISPLAY");
  await page.locator("#switches").getByRole("button",{name:"S1 = 0",exact:true}).click();
  await page.locator("#source-CLK1").click();
  await page.waitForFunction(()=>document.querySelector("#sevenseg [data-digit='1'] svg")?.getAttribute("aria-label")==="Display: 0,1,1,0,0,0,0");
  await page.locator("#demo").selectOption("COUNTDISPLAY3");
  assert.equal(await page.locator("#sevenseg svg").count(),3);
  await page.locator("#switches").getByRole("button",{name:"S1 = 0",exact:true}).click();
  for(let i=0;i<10;i++){await page.locator("#source-CLK1").click();await page.locator("#source-CLK1").click();}
  await page.waitForFunction(()=>[1,2,3].map(d=>document.querySelector('#sevenseg [data-digit="'+d+'"] svg').getAttribute("aria-label")).join("|")==="Display: 1,1,1,1,1,1,0|Display: 0,1,1,0,0,0,0|Display: 1,1,1,1,1,1,0");
  assert(await page.locator("#analyzer svg").count(),"Falta cronograma");
  const perf=await page.evaluate(()=>{const clk=document.querySelector("#source-CLK1"),hole=document.querySelector('[data-terminal="U0.0"]'),start=performance.now();for(let i=0;i<100;i++)clk.click();return {ms:performance.now()-start,stable:hole===document.querySelector('[data-terminal="U0.0"]')}});assert(perf.stable);console.log(engine+" "+viewport.width+"px: 100 cambios de reloj en "+Math.round(perf.ms)+" ms; SVG conservado.");
  // Catálogo completo y filtro de limitaciones.
  await open("trainer/");
  await waitText(page,"#total","152 montajes");
  await page.locator("#category").selectOption("");
  await page.locator("#audit").click();
  await waitText(page,"#audit-status","152 revisados · 152 editables · 0 simulables · 0 parciales · 0 solo visor");
  await page.locator("#compatibility-filter").selectOption("partial");
  assert.equal(await page.locator("#list button").count(),0);
  await page.locator("#compatibility-filter").selectOption("");
  await page.locator("#query").fill("74803");
  await page.locator("#list button").first().click();
  await waitText(page,"#compatibility-detail","original recuperada.*74803");
  await page.locator("#query").fill("");
  await page.locator("#compatibility-filter").selectOption("");
  await page.locator("#version-filter").selectOption("0.9.7");
  assert.equal(await page.locator("#list button").count(),3);
  await page.locator("#reset-filters").click();
  assert.equal(await page.locator("#list button").count(),152);
  await page.locator("#query").fill("74LS181");
  assert(await page.locator("#list button").count()>=2);
  await page.locator("#reset-filters").click();
  await page.locator("#query").fill("Test7408_Directo");
  await page.locator("#list button").first().click();
  await waitText(page,"#chip-summary","74LS08");
  assert.equal(await page.locator("#stage [data-layer=board] circle").count(),875);
  await page.locator("#board-guide").uncheck();
  assert.equal(await page.locator("#stage [data-layer=board]").count(),0);
  await page.locator("#board-guide").check();
  await page.locator("#viewer-zoom").selectOption("2");
  assert(await page.locator("#stage svg").evaluate(e=>Math.abs(e.getBoundingClientRect().width-2*Number(e.dataset.originalWidth))<2));
  await page.locator("#viewer-zoom").selectOption("fit");
  // Importación y simulación 0.9.7 en el navegador.
  await page.locator("#query").fill("mux2a1ConNAND");
  await page.locator("#list button").first().click();
  await waitText(page,"#meta","0.9.7");
  await waitText(page,"#compatibility-detail","Editable");
  await page.locator("#editboard").click();
  await page.waitForURL("**/board.html");
  await page.locator("#switches").getByRole("button",{name:"S1 = 0",exact:true}).click();
  await waitText(page,"#leds","LED8 1");
  // Guardar montaje, abrirlo de nuevo y conservar las entradas.
  const download=page.waitForEvent("download");
  await page.locator("#save").click();
  const saved=await download;
  const json=JSON.parse(await readFile(await saved.path(),"utf8"));
  assert.equal(json.format,"karnaught-board-1");
  assert.equal(json.inputs.S1,1);
  await page.locator("#new").click();
  await page.locator("#file").setInputFiles({name:"guardado.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(json))});
  await waitText(page,"#status","Montaje abierto");
  await waitText(page,"#leds","LED8 1");
  // Descarga del analizador.
  const csvDownload=page.waitForEvent("download");
  await page.locator("#analyzer").getByRole("button",{name:"Exportar CSV"}).click();
  const csv=await csvDownload;
  assert.match(await readFile(await csv.path(),"utf8"),/^Paso;/);
  // Pulsador momentáneo, polarización y retorno al reposo.
  await page.locator("#demo").selectOption("PULL");
  await waitText(page,"#leds","LED1 0");
  const pulse=page.locator("#source-P1");
  await pulse.focus();await page.keyboard.down("Space");
  await waitText(page,"#leds","LED1 1");
  await page.keyboard.up("Space");await waitText(page,"#leds","LED1 0");
  // Depósito: escenario seleccionado automáticamente desde el original.
  await open("trainer/");await waitText(page,"#total","152 montajes");
  await page.locator("#category").selectOption("");
  await page.locator("#query").fill("TanqueDeAgua_JK");
  await page.locator("#list button").first().click();
  await page.waitForFunction(()=>!document.querySelector("#editboard").disabled);
  await page.locator("#editboard").click();await page.waitForURL("**/board.html");
  assert.equal(await page.locator("#scene-select").inputValue(),"tank");
  assert(await page.locator('#external select[aria-label="Entrada externa EXP11"]').isDisabled());
  await page.locator("#scene").getByRole("button",{name:"Avanzar un ciclo"}).click();
  await waitText(page,"#scene","Ciclos del escenario: 1");
  await page.locator("#scene").getByRole("button",{name:"Cerrar válvula"}).click();
  await page.locator("#scene").getByRole("button",{name:"Reiniciar escenario"}).click();
  await waitText(page,"#scene","Ciclos del escenario: 0");
  // Escenario de tráfico y advertencia de modelo provisional.
  await open("trainer/");await waitText(page,"#total","152 montajes");
  await page.locator("#category").selectOption("");
  await page.locator("#query").fill("74804conEscenario");
  await page.locator("#list button").first().click();
  await waitText(page,"#compatibility-detail","original recuperada.*74804");
  await page.locator("#editboard").click();await page.waitForURL("**/board.html");
  assert.equal(await page.locator("#scene-select").inputValue(),"traffic");
  await page.locator("#scene").getByRole("button",{name:"Añadir vehículo"}).click();
  await waitText(page,"#scene","Vehículos en espera: 1");
  await page.locator("#scene").getByRole("button",{name:"Avanzar un ciclo"}).click();
  await waitText(page,"#scene","Ciclos del escenario: 1");
  // Bancos de prueba combinacional, ALU y memoria.
  await open("trainer/");await waitText(page,"#total","152 montajes");
  const chip=page.locator("#chip-bench select").first();
  await chip.selectOption("74LS181");await waitText(page,"#chip-bench","DIP-24");
  await chip.selectOption("74LS170");assert.equal(await page.locator("#chip-bench table tr").count(),5);
  if(viewport.width===1280){
   const names=await chip.locator("option").evaluateAll(opts=>opts.map(o=>o.value));
   assert.equal(names.length,109);
   for(const name of names){
    await chip.selectOption(name);
    assert.equal(await chip.inputValue(),name);
    assert(await page.locator("#chip-bench button").count(),name+" sin controles");
   }
   // Abrir cada original con el visor real, sin sustituir el DOM por datos de prueba.
   await page.locator("#reset-filters").click();
   const originals=await page.locator("#list button").evaluateAll(nodes=>nodes.map(b=>({key:b.dataset.catalogKey,caption:b.textContent})));
   assert.equal(originals.length,152);
   let provisional=0;
   for(const item of originals){
    const selector='#list button[data-catalog-key="'+item.key+'"]';
    await page.locator(selector).click();
    await page.waitForFunction(({selector})=>document.querySelector(selector)?.getAttribute("aria-current")==="true"&&!document.querySelector("#editboard").disabled&&!document.querySelector("#download").disabled,{selector},{timeout:15000});
    assert(await page.locator("#stage svg").count(),item.caption+" sin visor");
    const state=await page.locator("#compatibility-detail").getAttribute("data-status");
    assert(["editable","partial"].includes(state),item.caption+" · "+state);
    if(state==="partial")provisional++;
    assert((await page.locator("#chip-summary").textContent()).startsWith("Integrados:"));
    // Comprobar la transferencia real, no solo el estado del botón de edición.
    const expectedTitle=(await page.locator("#name").textContent()).slice(0,200);
    await page.locator("#editboard").click();
    await page.waitForURL("**/board.html");
    await waitText(page,"#status","Copia editable del montaje cargada");
    assert.equal(await page.locator("#title").inputValue(),expectedTitle,item.caption+" · título de la copia");
    assert.equal(await page.locator("#status").evaluate(e=>e.classList.contains("error")),false,item.caption+" · error al editar");
    assert.equal(await page.locator('#stage svg[aria-label="Protoboard de 64 columnas"]').count(),1,item.caption+" · protoboard no dibujada");
    assert.equal(await page.evaluate(()=>sessionStorage.getItem("karnaught.board.transfer")),null,item.caption+" · transferencia no consumida");
    await page.goBack({waitUntil:"domcontentloaded"});
    await page.waitForURL("**/trainer/");
    await waitText(page,"#total","152 montajes");
    await page.locator("#reset-filters").click();
    // Restaurar el montaje seleccionado, también cuando el navegador no usa BFCache.
    await page.locator(selector).click();
    await page.waitForFunction(({selector})=>document.querySelector(selector)?.getAttribute("aria-current")==="true"&&!document.querySelector("#editboard").disabled&&!document.querySelector("#download").disabled,{selector},{timeout:15000});
   }
   assert.equal(provisional,0);
   console.log(engine+": los 152 originales se abren en el visor, se transfieren y se dibujan en el editor de protoboard; ninguno requiere modelo ASIC provisional.");
   // Original descargado y reimportado desde el selector de archivos.
   const rawName=await page.locator("#download").getAttribute("data-name");
   const originalDownload=page.waitForEvent("download");await page.locator("#download").click();
   const originalFile=await originalDownload,bytes=await readFile(await originalFile.path());
   assert(bytes.length>0);await page.locator("#file").setInputFiles({name:rawName,mimeType:"text/plain",buffer:bytes});
   await waitText(page,"#meta","Archivo local");assert(await page.locator("#editboard").isEnabled());
   const repeatDownload=page.waitForEvent("download");await page.locator("#download").click();
   const repeatFile=await repeatDownload;assert.deepEqual(await readFile(await repeatFile.path()),bytes,"La reimportación debe conservar los bytes");
   await open("trainer/board.html");
   const values=await page.locator("#demo option").evaluateAll(opts=>opts.map(o=>o.value).filter(Boolean));
   for(const kind of values){await page.locator("#demo").selectOption(kind);await waitText(page,"#status","Ejemplo cargado");assert.equal(await page.locator("#demo").inputValue(),"",kind+" no cargado");}
   console.log(engine+": "+names.length+" modelos de banco y "+values.length+" montajes de protoboard comprobados.");
  }
  // Los enlaces antiguos conservan parámetros y fragmentos.
  for(const [oldPath,newPath] of [["",""],["index.html",""],["trainer/","trainer/"],["trainer/index.html","trainer/"],["trainer/board.html","trainer/board.html"],["trainer/schematic.html","trainer/schematic.html"]]){
   const legacy=new URL("../karnaught/"+oldPath+"?migration=1#test",base);
   await page.goto(legacy.href);
   await page.waitForURL(new URL(newPath+"?migration=1#test",base).href);
   assert.equal(new URL(page.url()).search,"?migration=1");
   assert.equal(new URL(page.url()).hash,"#test");
  }
  await page.close();
 }
 assert.deepEqual(errors,[]);
 console.log(engine+" · SED: navegación, IEC/ANSI, catálogo, importación 0.9.7, JSON, CSV, pulsadores, escenarios, bancos de prueba y contador/display verificados en escritorio y móvil.");
}finally{await browser.close()}
