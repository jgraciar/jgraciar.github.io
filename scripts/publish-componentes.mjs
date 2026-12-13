import assert from 'node:assert/strict';
import {mkdirSync,cpSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const [siteArg,repoArg]=process.argv.slice(2);
assert(siteArg&&repoArg,'Uso: publish-componentes.mjs <site-root> <repositorio>');
const site=resolve(siteArg),repo=resolve(repoArg),source=join(repo,'componentes','index.html'),target=join(site,'componentes','index.html');
mkdirSync(join(site,'componentes'),{recursive:true});
cpSync(source,target);
assert(readFileSync(source).equals(readFileSync(target)),'Componentes: archivo publicado distinto del original');
const portal=join(site,'index.html'),marker='    </nav>',href='href="./componentes/"';
let html=readFileSync(portal,'utf8');
if(!html.includes(href)){
 assert(html.includes(marker)&&html.includes('href="./wormhoff/"'),'No se reconoce la navegación del portal');
 html=html.replace(marker,'      <a href="./componentes/"><strong>Componentes</strong>\n        <span>Identificación, códigos y calculadores de componentes electrónicos.</span></a>\n'+marker);
 writeFileSync(portal,html);
}
assert(readFileSync(portal,'utf8').includes(href),'Falta enlace a Componentes');
console.log('OK: /componentes/ incluido en el artefacto de GitHub Pages');
