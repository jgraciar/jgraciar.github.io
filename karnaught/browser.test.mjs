import assert from "node:assert/strict";
import {chromium} from "playwright";
const base=process.env.KARNAUGHT_URL??"http://127.0.0.1:8767/karnaught/";
const browser=await chromium.launch({headless:true});
const errors=[];
async function waitText(page,selector,pattern){await page.waitForFunction(({selector,pattern})=>new RegExp(pattern).test(document.querySelector(selector)?.textContent??""),{selector,pattern},{timeout:15000});}
try{
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});
  page.on("pageerror",err=>errors.push(err.message));
  const open=async path=>{const response=await page.goto(new URL(path,base).href);assert(response?.ok(),path+" HTTP "+response?.status());};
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
  await page.locator("#back").click();
  await page.waitForURL("**/karnaught/");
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
  await page.close();
 }
 assert.deepEqual(errors,[]);
 console.log("Karnaught: navegación, editor IEC/ANSI, importación, protoboard, contador/display y analizador verificados en escritorio y móvil.");
}finally{await browser.close()}
