import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const checkOffice = process.argv.includes('--office');
const artifacts = resolve('componentes-test-output');
const local = new URL('./index.html', import.meta.url).href;
const deployed = 'https://jgraciar.github.io/componentes/';
const browser = await chromium.launch({ headless: true });
const results = [];
let failures = [];
async function check(url, viewport) {
  const page = await browser.newPage({ viewport, acceptDownloads: true });
  const errors = [];
  const output=join(artifacts,(url.startsWith('https:')?'publicado':'local')+'-'+viewport.width);
  await mkdir(output,{recursive:true});
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  // Photographs are deliberately out of scope; leave the application usable offline.
  await page.route('**/*', route => {
    const u = route.request().url();
    return /^https?:/.test(u) && !u.startsWith(deployed) ? route.abort() : route.continue();
  });
  const record = (name, fn) => (async () => {
    try { await fn(); results.push({ url, viewport, name, ok: true }); }
    catch (e) { failures.push({ url, viewport, name, error: e.message }); }
  })();
  try {
    const response=await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if(url.startsWith('https:')) assert.ok(response?.ok(), 'HTTP '+response?.status()+' · '+page.url());
    await page.locator('#result').waitFor({ state: 'visible' });
    await record('Carga, resultado inicial y sintaxis', async () => {
      assert.ok(await page.locator('#result').innerText());
      assert.equal(errors.length, 0, errors.join('; '));
    });
    await record('Marcados y alternancia de componentes', async () => {
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="code"]').click();
      await page.locator('#mark').fill('472');
      assert.ok((await page.locator('#result').innerText()).trim());
      await page.locator('[data-kind="c"]').click();
      await page.locator('[data-mode="bands"]').click();
      assert.ok(await page.locator('#selectors select').count());
      await page.locator('[data-kind="r"]').click();
    });
    const map = {gotoind:'indSection',gotonetwork:'networkSection',gotoarray:'arraySection',gotosmdcap:'smdcapSection',gotomilcap:'milcapSection',gotohybrids:'hybridSection',gotosafety:'safetySection',gotosemi:'semiSection',gotosmdsize:'smdsizeSection',gotopkg:'pkgSection',gotovisual:'visualSection',gotoled:'ledSection',gotorbg:'rgbSection',gotopixels:'pixelsSection',gotobicolor:'bicolorSection',gotodisplay:'displaySection',gotobcd:'bcdSection',gotoshunt:'shuntSection',gotosensors:'sensorSection',gotopot:'potSection',gotocapextra:'capextraSection',gotorcstep:'rcstepSection',gotorlstep:'rlstepSection',gotomag:'magSection',gotocores:'coresSection',gotorlcstep:'rlcstepSection',gotoelectro:'electroSection',gotostartcap:'startcapSection',gotoprotect:'protectSection',gotoassoc:'assocSection',gotodiv:'dividerSection',gotoac:'acSection',gotofilter:'filterSection',gotoexam:'examSection'};
    for (const [id, section] of Object.entries(map)) {
      await record('Navegación: '+id, async () => {
        await page.locator('#'+id).evaluate(el => { el.closest('details').open = true; });
        await page.locator('#'+id).click({ timeout: 5000 });
        assert.ok(await page.locator('#'+section).evaluate(el=>el.open));
      });
    }
    await record('Atlas: dimensiones y contactos inferiores',async()=>{
      await page.locator('#visFamily').selectOption('s');
      await page.locator('#visSearch').fill('DFN1006-2');
      const card=page.locator('#visGrid .vis-card');
      assert.equal(await card.count(),1);
      assert.match(await card.innerText(),/1 × 0,6 × 0,48 mm/);
      await card.locator('summary').click();
      assert.equal(await card.locator('[data-contact]').count(),2);
      await page.locator('#visSearch').fill('SOT-883');
      assert.equal(await card.count(),1);
      await card.locator('summary').click();
      assert.equal(await card.locator('[data-contact]').count(),3);
      await page.locator('#visSearch').fill('');
      await page.locator('#visFamily').selectOption('');
      assert.equal(await page.locator('#visGrid .vis-card').count(),77);
      await page.locator('#pkgfilter').selectOption('s');
      await page.locator('#pkgView').selectOption('flat');
      assert.ok(await page.locator('#pkgs svg[aria-label*="dibujo esquemático"]').count()>20);
      await page.locator('#pkgView').selectOption('real');
      await page.locator('#pkgfilter').selectOption('');
    });
    await record('Atlas: comprobar píxeles de patillas y segmentos',async()=>{
      const outcome=await page.evaluate(async()=>{
        const A=window.ComponentesAtlas;
        const samples={axial:[[23,79],[217,79]],led:[[101,139],[132,139]],rgb:[[80,139],[103,139],[127,139],[150,139]],to220:[[87,140],[116,140],[145,140]],disc:[[90,139],[140,139]],sipnet:[[47,139],[68,139],[89,139],[110,139],[131,139],[152,139],[173,139],[194,139]],disp10:[[116,49],[146,67],[146,100],[116,118],[86,100],[86,67],[116,83]]};
        const results=[];
        for(const [id,points] of Object.entries(samples)){
          const svg=A.render(id,id);
          const img=new Image();
          img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
          await img.decode();
          const canvas=document.createElement('canvas');canvas.width=240;canvas.height=165;
          const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,240,165);
          for(const [x,y] of points){
            const pix=ctx.getImageData(x,y,1,1).data;
            const ok=id==='disp10'?pix[0]>pix[1]+50&&pix[0]>pix[2]+50:Math.abs(pix[0]-237)+Math.abs(pix[1]-241)+Math.abs(pix[2]-245)>45;
            results.push({id,x,y,ok,pixel:[...pix]});
          }
        }
        return results;
      });
      for(const q of outcome)assert.ok(q.ok,JSON.stringify(q));
    });
    await record('Atlas: revisión de todas las ilustraciones y familias',async()=>{
      await page.locator('#visSearch').fill('');
      const seen=new Set();
      for(const family of ['r','c','l','s','p']){
        await page.locator('#visFamily').selectOption(family);
        const cards=page.locator('#visGrid .vis-card');
        assert.ok(await cards.count()>0);
        const checks=await cards.evaluateAll(nodes=>nodes.map(n=>{const svg=n.querySelector('svg'),v=svg?.viewBox?.baseVal;return {name:n.querySelector('h3')?.textContent,ok:!!v&&v.width>0&&v.height>0&&svg.getBoundingClientRect().width>0&&!!svg.querySelector('g')&&!!svg.getAttribute('aria-label')&&!/undefined|NaN/.test(svg.outerHTML)}}));
        for(const c of checks){assert.ok(c.ok,c.name);assert.ok(!seen.has(c.name),c.name);seen.add(c.name);}
        await page.locator('#visGrid').screenshot({path:join(output,'atlas-'+family+'.png'),timeout:30000});
      }
      assert.equal(seen.size,77);
      await page.locator('#visFamily').selectOption('');
    });
    await record('Marcados Vitramon: capacidad, fecha, seguridad y tolerancia',async()=>{
      await page.locator('[data-kind="c"]').click();
      await page.locator('[data-mode="code"]').click();
      await page.locator('#format').selectOption('vitramonM');
      await page.locator('#mark').fill('VA9');
      assert.match(await page.locator('#result').innerText(),/0,1 pF/);
      await page.locator('#mark').fill('VA8');
      assert.match(await page.locator('#result').innerText(),/no incluida/);
      await page.locator('#format').selectOption('vitramonB');
      await page.locator('#mark').fill('V4Z');
      assert.match(await page.locator('#result').innerText(),/semana 52/);
      await page.locator('#format').selectOption('vitramonS');
      await page.locator('#mark').fill('VC');
      assert.match(await page.locator('#result').innerText(),/X1 \/ Y2/);
      await page.locator('#format').selectOption('vitramonQ');
      await page.locator('#mark').fill('VB 8R2');
      assert.match(await page.locator('#result').innerText(),/8,2 pF/);
      assert.match(await page.locator('#result').innerText(),/0,1 pF/);
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="bands"]').click();
    });
    await record('Marcados Vishay: ambigüedad, WFM, valor y lote',async()=>{
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="code"]').click();
      await page.locator('#mark').fill('015');
      assert.match(await page.locator('#markConflict').innerText(),/Inscripción ambigua/);
      await page.locator('#format').selectOption('wsllegacy');
      assert.match(await page.locator('#result').innerText(),/15 mΩ/);
      await page.locator('#format').selectOption('wfm');
      await page.locator('#mark').fill('6L800');
      assert.match(await page.locator('#result').innerText(),/6,8 mΩ/);
      await page.locator('#format').selectOption('wsrprinted');
      assert.match(await page.locator('#result').innerText(),/33,2 mΩ/);
      assert.match(await page.locator('#result').innerText(),/semana 14/);
      await page.locator('[data-mode="bands"]').click();
    });
    await record('Inductancias: TDK, XAL y ambigüedad de unidades',async()=>{
      await page.locator('#indSection').evaluate(el=>el.open=true);
      await page.locator('#lm').selectOption('xal50');
      await page.locator('#lmark').fill('222');
      assert.match(await page.locator('#lr').innerText(),/2,2 µH/);
      assert.match(await page.locator('#lconflict').innerText(),/Marcado ambiguo/);
      await page.locator('#lmark').fill('XAL5030-562MEC');
      assert.match(await page.locator('#lr').innerText(),/no incluida/);
      await page.locator('#lm').selectOption('tdk');
      assert.match(await page.locator('#lr').innerText(),/470 nH/);
      await page.locator('#lm').selectOption('v');
      await page.locator('#lvalue').fill('2,2 µH');
      assert.match(await page.locator('#lr').innerText(),/Coilcraft XAL50xx: 222/);
      await page.locator('#lm').selectOption('b');
    });
    await record('Inductancias XAL50xx y XAL60xx: datos eléctricos y doble candidato',async()=>{
      await page.locator('#indSection').evaluate(el=>el.open=true);
      await page.locator('#lm').selectOption('xal50');
      await page.locator('#lmark').fill('472');
      let out=await page.locator('#lr').innerText();
      assert.match(out,/Varias referencias con el mismo marcado/);
      assert.match(out,/XAL5030-472/);assert.match(out,/XAL5050-472/);
      assert.match(out,/36 \/ 40 mΩ/);assert.match(out,/21,95 \/ 24,15 mΩ/);
      await page.locator('#lmark').fill('XAL5050-472MEC');
      out=await page.locator('#lr').innerText();
      assert.doesNotMatch(out,/Varias referencias/);assert.match(out,/5,1 mm/);
      assert.match(out,/21,95 \/ 24,15 mΩ/);assert.doesNotMatch(out,/36 \/ 40 mΩ/);
      await page.locator('#lm').selectOption('xal60');
      await page.locator('#lmark').fill('XAL6060-333MEC');
      out=await page.locator('#lr').innerText();assert.match(out,/95,68 \/ 105 mΩ/);assert.match(out,/2,7 \/ 3,6 A/);
      await page.locator('#lm').selectOption('b');
    });
    await record('TDK B82477P2: código, referencia y corrientes con condiciones propias',async()=>{
      await page.locator('#indSection').evaluate(el=>el.open=true);
      await page.locator('#lm').selectOption('tdkp2');
      await page.locator('#lmark').fill('B82477P2472M000');
      let out=await page.locator('#lr').innerText();assert.match(out,/4,7 µH/);assert.match(out,/16 mΩ/);assert.match(out,/5,4 A/);assert.match(out,/5,7 A/);assert.match(out,/10 %/);assert.match(out,/6,5 mm/);
      await page.locator('#lmark').fill('102');
      out=await page.locator('#lr').innerText();assert.match(out,/1 mH/);assert.match(await page.locator('#lconflict').innerText(),/Marcado ambiguo/);
      await page.locator('#lmark').fill('B82477P2472K000');assert.match(await page.locator('#lr').innerText(),/no incluida/);
      await page.locator('#lm').selectOption('v');await page.locator('#lvalue').fill('4,7 µH');
      out=await page.locator('#lr').innerText();assert.match(out,/TDK B82477P2 \(inscripción\): 4R7/);assert.match(out,/B82477P2472M000/);
      await page.locator('#lm').selectOption('b');
    });
    await record('Sumida CDRH74: catálogo, corriente nominal y unidades',async()=>{
      await page.locator('#indSection').evaluate(el=>el.open=true);
      await page.locator('#lm').selectOption('sumida');
      await page.locator('#lmark').fill('100');
      let out=await page.locator('#lr').innerText();
      assert.match(out,/10 µH/);assert.match(out,/38 \/ 49 mΩ/);assert.match(out,/1,84 A/);assert.match(out,/7,5 × 7,5 × 4,5 mm/);assert.doesNotMatch(out,/NaN|undefined|Isat típica|Irms orientativa/);
      await page.locator('#lmark').fill('102');
      out=await page.locator('#lr').innerText();assert.match(out,/1 mH/);assert.match(out,/0,18 A/);assert.match(await page.locator('#lconflict').innerText(),/Marcado ambiguo/);
      await page.locator('#lmark').fill('CDRH74NP-220MC-B');
      out=await page.locator('#lr').innerText();assert.match(out,/22 µH/);assert.match(out,/77 \/ 110 mΩ/);assert.match(out,/1,23 A/);
      await page.locator('#lmark').fill('CDRH74NP-220KC-B');
      assert.match(await page.locator('#lr').innerText(),/no incluido/);
      await page.locator('#lm').selectOption('v');
      await page.locator('#lvalue').fill('22 µH');
      assert.match(await page.locator('#lr').innerText(),/Sumida CDRH74: 220/);
      await page.locator('#lm').selectOption('b');
    });
    await record('Inductancias XAL40xx: catálogo eléctrico y marcados',async()=>{
      await page.locator('#indSection').evaluate(el=>el.open=true);
      await page.locator('#lm').selectOption('xal40');
      assert.match(await page.locator('#lr').innerText(),/220 nH/);
      assert.match(await page.locator('#lr').innerText(),/2,1 mm/);
      assert.match(await page.locator('#lr').innerText(),/5,81 \/ 6,4 mΩ/);
      await page.locator('#lmark').fill('472');
      assert.match(await page.locator('#lr').innerText(),/4,7 µH/);
      assert.match(await page.locator('#lconflict').innerText(),/Marcado ambiguo/);
      await page.locator('#lmark').fill('XAL4040-153MEC');
      assert.match(await page.locator('#lr').innerText(),/4,1 mm/);
      assert.match(await page.locator('#lr').innerText(),/109 \/ 120 mΩ/);
      await page.locator('#lmark').fill('XAL4020-153MEC');
      assert.match(await page.locator('#lr').innerText(),/no incluida/);
      await page.locator('#lm').selectOption('v');
      await page.locator('#lvalue').fill('15 µH');
      assert.match(await page.locator('#lr').innerText(),/Coilcraft XAL40xx: 153/);
      await page.locator('#lm').selectOption('b');
    });
    await record('Inductancias XAL60xx: catálogo, referencia, ambigüedad e inversión',async()=>{
      await page.locator('#indSection').evaluate(el=>el.open=true);
      await page.locator('#lm').selectOption('xal60');
      assert.match(await page.locator('#lr').innerText(),/180 nH/);
      assert.match(await page.locator('#lr').innerText(),/3,1 mm/);
      await page.locator('#lmark').fill('333');
      assert.match(await page.locator('#lr').innerText(),/33 µH/);
      assert.match(await page.locator('#lconflict').innerText(),/Marcado ambiguo/);
      await page.locator('#lmark').fill('XAL6060-333MEC');
      assert.match(await page.locator('#lr').innerText(),/6,1 mm/);
      assert.match(await page.locator('#lr').innerText(),/7 pulgadas/);
      await page.locator('#lmark').fill('XAL6030-333MEC');
      assert.match(await page.locator('#lr').innerText(),/no incluida/);
      await page.locator('#lm').selectOption('v');
      await page.locator('#lvalue').fill('33 µH');
      assert.match(await page.locator('#lr').innerText(),/Coilcraft XAL60xx: 333/);
      await page.locator('#lm').selectOption('b');
    });
    await record('Tántalo TAJ: exponente 8, tensión y referencia',async()=>{
      await page.locator('[data-kind="c"]').click();
      await page.locator('[data-mode="code"]').click();
      await page.locator('#format').selectOption('tajMark');
      await page.locator('#mark').fill('108 G');
      assert.match(await page.locator('#result').innerText(),/1 mF/);
      assert.match(await page.locator('#result').innerText(),/4 V CC/);
      await page.locator('#format').selectOption('tajOrder');
      await page.locator('#mark').fill('TAJV228M002RNJ');
      assert.match(await page.locator('#result').innerText(),/2,2 mF/);
      assert.match(await page.locator('#result').innerText(),/±20 %/);
      await page.locator('#mark').fill('TAJV228K002RNJ');
      assert.match(await page.locator('#result').innerText(),/solo admite tolerancia M/);
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="bands"]').click();
    });
    await record('Cerámicos: puntos térmicos Draloric y código ATC RF',async()=>{
      await page.locator('[data-kind="c"]').click();
      await page.locator('[data-mode="code"]').click();
      await page.locator('#format').selectOption('draloricT');
      assert.match(await page.locator('#result').innerText(),/3 interpretaciones/);
      assert.match(await page.locator('#result').innerText(),/N470/);
      await page.locator('#mark').fill('amarillo/naranja');
      assert.match(await page.locator('#result').innerText(),/-2200 ppm\/K/);
      await page.locator('#format').selectOption('atc600sCode');
      assert.match(await page.locator('#result').innerText(),/6,8 pF/);
      assert.match(await page.locator('#result').innerText(),/250 V CC/);
      await page.locator('#mark').fill('130');
      assert.match(await page.locator('#result').innerText(),/no incluido/);
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="bands"]').click();
    });
    await record('MELF: bandas completas, banda térmica y codificación inversa',async()=>{
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="bands"]').click();
      await page.locator('#profile').selectOption('melf4');
      assert.match(await page.locator('#result').innerText(),/75 Ω/);
      assert.equal(await page.locator('#art [data-melf-band]').count(),4);
      await page.locator('#profile').selectOption('melf5');
      assert.equal(await page.locator('#art [data-melf-band]').count(),5);
      assert.equal(await page.locator('#art [data-thermal-mark]').count(),0);
      await page.locator('#profile').selectOption('melf6');
      assert.equal(await page.locator('#art [data-melf-band]').count(),5);
      assert.equal(await page.locator('#art [data-thermal-mark]').count(),3);
      assert.match(await page.locator('#result').innerText(),/475 kΩ/);
      assert.match(await page.locator('#result').innerText(),/±25 ppm\/K/);
      await page.locator('#selectors select').nth(4).selectOption('3');
      assert.match(await page.locator('#result').innerText(),/±15 ppm\/K/);
      await page.locator('#bandval').fill('22 kΩ');
      await page.locator('#encodeband').click();
      assert.match(await page.locator('#result').innerText(),/22 kΩ/);
      assert.match(await page.locator('#result').innerText(),/±15 ppm\/K/);
      await page.locator('#bandView').selectOption('flat');
      assert.equal(await page.locator('#art [data-thermal-mark]').count(),3);
      await page.locator('#bandView').selectOption('real');
      assert.equal(await page.locator('#melfSource').isVisible(),true);
      await page.locator('#profile').selectOption('r4');
    });
    await record('Panasonic ERJ: referencia, códigos ambiguos y ausencia de inscripción',async()=>{
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="code"]').click();
      await page.locator('#format').selectOption('erjlCode');
      assert.match(await page.locator('#result').innerText(),/100 mΩ/);
      assert.match(await page.locator('#markConflict').innerText(),/Inscripción ambigua/);
      await page.locator('#format').selectOption('erjDoubleOrder');
      assert.match(await page.locator('#result').innerText(),/47 mΩ/);
      assert.match(await page.locator('#result').innerText(),/no lleva marcado/);
      assert.match(await page.locator('#printedArt').innerText(),/no se reproduce como inscripción física/);
      await page.locator('#format').selectOption('erjlOrder');
      assert.match(await page.locator('#result').innerText(),/50 mΩ/);
      assert.match(await page.locator('#result').innerText(),/±5 %/);
      await page.locator('#mark').fill('ERJL14KF51MU');
      assert.match(await page.locator('#result').innerText(),/valores estándar/);
      await page.locator('[data-mode="bands"]').click();
    });
    await record('Marcados: conservación de estado y entrada de unidades',async()=>{
      await page.locator('[data-kind="r"]').click();
      await page.locator('[data-mode="bands"]').click();
      await page.locator('#profile').selectOption('r5');
      await page.locator('#bandval').fill('22 kΩ');
      await page.locator('#encodeband').click();
      assert.match(await page.locator('#result').innerText(),/22 kΩ/);
      await page.locator('[data-mode="code"]').click();
      await page.locator('#format').selectOption('num4');
      await page.locator('#mark').fill('4702');
      assert.match(await page.locator('#result').innerText(),/47 kΩ/);
      await page.locator('[data-mode="value"]').click();
      await page.locator('#val').fill(',47 kΩ');
      assert.match(await page.locator('#result').innerText(),/470 Ω/);
      await page.locator('#val').fill('2,2 µΩ');
      assert.match(await page.locator('#result').innerText(),/2,2 µΩ/);
      await page.locator('[data-kind="c"]').click();
      await page.locator('#val').fill('.1 µF');
      assert.match(await page.locator('#result').innerText(),/100 nF/);
      await page.locator('[data-kind="r"]').click();
      assert.equal(await page.locator('#val').inputValue(),'2,2 µΩ');
      await page.locator('[data-mode="code"]').click();
      assert.equal(await page.locator('#format').inputValue(),'num4');
      assert.equal(await page.locator('#mark').inputValue(),'4702');
      await page.locator('[data-kind="r"]').click();
      assert.equal(await page.locator('#mark').inputValue(),'4702');
      await page.locator('[data-mode="bands"]').click();
      assert.equal(await page.locator('#profile').inputValue(),'r5');
      assert.equal(await page.locator('#bandval').inputValue(),'22 kΩ');
      assert.match(await page.locator('#result').innerText(),/22 kΩ/);
      await page.locator('#profile').selectOption('r4');
    });
    await record('LED: resultado cambia con la tensión', async () => {
      const before = await page.locator('#ledresult').innerText();
      await page.locator('#ledvs').fill('24');
      assert.notEqual(await page.locator('#ledresult').innerText(), before);
      assert.match(await page.locator('#ledresult').innerText(), /22 V/);
      await page.locator('#ledvs').fill('0');
      assert.equal(await page.locator('#ledresult .resultrow').count(),0);
      assert.ok((await page.locator('#ledresult').innerText()).trim());
      await page.locator('#ledvs').fill('12');
    });
    await record('Buscador: ilustración contextual de referencia',async()=>{
      await page.locator('#semicode').fill('1N4007');
      const detail=page.locator('#semiresults details[data-atlas="diodeblack"]').first();
      await detail.locator('summary').click();
      await detail.locator('svg').waitFor();
      assert.match(await detail.innerText(),/Vishay 1N4007/);
      assert.match(await detail.innerText(),/5,2 × 2,7 × 2,7 mm/);
      assert.match(await detail.locator('a').getAttribute('href'),/vishay\.com\/docs\/88503/);
      await detail.locator('summary').click();
    });
    await record('Buscador: referencia y filtro exacto', async () => {
      await page.locator('#semicode').fill('1N4007');
      assert.match(await page.locator('#semiresults').innerText(), /1N4007/);
      await page.locator('#semicode').fill('ZZZ999ZZZ');
      assert.doesNotMatch(await page.locator('#semiresults').innerText(), /1N4007/);
    });
    await record('Examen: cinco preguntas, corrección y descargas', async () => {
      await page.locator('#examcount').selectOption('5');
      await page.locator('#examstart').click();
      assert.equal(await page.locator('.examq').count(), 5);
      for (const id of ['examdocx','examkeydocx']) {
        const [download] = await Promise.all([page.waitForEvent('download', {timeout: 20000}), page.locator('#'+id).click()]);
        assert.match(download.suggestedFilename(), /\.docx$/i);
        const file=join(output,id+'.docx');
        await download.saveAs(file);
        const bytes=await readFile(file);
        assert.equal(bytes.subarray(0,4).toString('hex'),'504b0304');
        if(checkOffice){
          execFileSync('soffice',['-env:UserInstallation=file:///tmp/componentes-office-'+viewport.width,'--headless','--convert-to','pdf','--outdir',output,file],{timeout:45000,stdio:'pipe'});
          const pdf=join(output,id+'.pdf');
          assert.equal((await readFile(pdf)).subarray(0,5).toString(),'%PDF-');
          const content=execFileSync('pdftotext',[pdf,'-'],{encoding:'utf8'});
          assert.match(content,/Componentes/);
          assert.match(content,id==='examdocx'?/Examen/:/Solucionario/);
          assert.match(content,/5 preguntas/);
          if(id==='examkeydocx') assert.match(content,/Solución:/);
        }
      }
      await page.locator('#examsubmit').click();
      assert.match(await page.locator('#examresult').innerText(), /Calificación/);
      const [csv] = await Promise.all([page.waitForEvent('download'), page.locator('#examcsv').click()]);
      assert.match(csv.suggestedFilename(), /\.csv$/i);
      assert.ok((await readFile(await csv.path())).length > 20);
    });
    await record('Impresión: examen y solucionario en PDF A4', async () => {
      // Interceptar únicamente el diálogo nativo de impresión; conservar el documento generado por la aplicación.
      await page.evaluate(()=>{
        const original=window.open.bind(window);
        window.open=(...args)=>{
          const w=original(...args);
          if(w)w.print=()=>{};
          return w;
        };
      });
      for(const [id,title] of [['examprint','Examen'],['examkey','Solucionario']]){
        const [popup]=await Promise.all([page.waitForEvent('popup'),page.locator('#'+id).click()]);
        try{
          await popup.locator('h1').waitFor();
          assert.match(await popup.locator('h1').innerText(),new RegExp(title));
          assert.equal(await popup.locator('section').count(),5);
          const solutions=await popup.locator('section b').filter({hasText:'Solución:'}).count();
          assert.equal(solutions,id==='examkey'?5:0);
          const pdf=await popup.pdf({path:join(output,id+'.pdf'),format:'A4',printBackground:true});
          assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
          if(checkOffice){
            const content=execFileSync('pdftotext',[join(output,id+'.pdf'),'-'],{encoding:'utf8'});
            assert.match(content,/5 preguntas/);
            assert.match(content,new RegExp(title));
          }
        }finally{await popup.close();}
      }
    });
    await record('Adaptación al ancho y errores de ejecución', async () => {
      const dimensions=await page.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>document.documentElement.clientWidth+2&&!e.closest('.table-scroll,.rgb-result-table')).slice(0,20).map(e=>({tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',right:Math.round(e.getBoundingClientRect().right)}))}));
      assert.ok(dimensions.scroll <= dimensions.w + 2, JSON.stringify(dimensions));
      assert.equal(errors.length,0,errors.join('; '));
    });
  } catch (e) { failures.push({url, viewport, name:'Carga', error:e.message}); }
  finally { await page.screenshot({path:join(output,'interfaz.png'),fullPage:false}).catch(()=>{}); await page.close(); }
}
try {
  for (const viewport of [{width:1366,height:768},{width:394,height:853}]) await check(process.argv.includes('--deployed')?deployed:local,viewport);
} finally { await browser.close(); }
console.log(JSON.stringify({passed:results.length,failures,results},null,2));
if (failures.length) process.exitCode = 1;
