import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const local = new URL('./index.html', import.meta.url).href;
const deployed = 'https://jgraciar.github.io/componentes/';
const browser = await chromium.launch({ headless: true });
const results = [];
let failures = [];
async function check(url, viewport) {
  const page = await browser.newPage({ viewport, acceptDownloads: true });
  const errors = [];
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
        const bytes = await readFile(await download.path());
        assert.equal(bytes.subarray(0,4).toString('hex'), '504b0304');
      }
      await page.locator('#examsubmit').click();
      assert.match(await page.locator('#examresult').innerText(), /Calificación/);
      const [csv] = await Promise.all([page.waitForEvent('download'), page.locator('#examcsv').click()]);
      assert.match(csv.suggestedFilename(), /\.csv$/i);
      assert.ok((await readFile(await csv.path())).length > 20);
    });
    await record('Adaptación al ancho y errores de ejecución', async () => {
      const dimensions=await page.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>document.documentElement.clientWidth+2&&!e.closest('.table-scroll,.rgb-result-table')).slice(0,20).map(e=>({tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',right:Math.round(e.getBoundingClientRect().right)}))}));
      assert.ok(dimensions.scroll <= dimensions.w + 2, JSON.stringify(dimensions));
      assert.equal(errors.length,0,errors.join('; '));
    });
  } catch (e) { failures.push({url, viewport, name:'Carga', error:e.message}); }
  finally { await page.close(); }
}
try {
  for (const viewport of [{width:1366,height:768},{width:394,height:853}]) await check(process.argv.includes('--deployed')?deployed:local,viewport);
} finally { await browser.close(); }
console.log(JSON.stringify({passed:results.length,failures,results},null,2));
if (failures.length) process.exitCode = 1;
