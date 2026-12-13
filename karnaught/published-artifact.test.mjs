import assert from "node:assert/strict";
import {publishedArtifact} from "./published-artifact.mjs";
const ts="2026-12-13T17:38:09Z";
const run=(id,sha,path=".github/workflows/karnaught-pages.yml")=>({id,head_sha:sha,head_branch:"main",conclusion:"success",status:"completed",path});
const old=run(11,"old"),current=run(22,"current"),unrelated=run(33,"later");
function mock({deployments,statuses,runs=[old,current,unrelated],expired=false}){
 return {rest:{repos:{listDeployments:async()=>({data:deployments}),listDeploymentStatuses:async({deployment_id})=>({data:statuses[deployment_id]??[]})},
 actions:{getWorkflowRun:async({run_id})=>({data:runs.find(r=>r.id===run_id)}),listWorkflowRuns:async({head_sha,workflow_id})=>({data:{workflow_runs:runs.filter(r=>r.head_sha===head_sha&&r.path.endsWith("/"+workflow_id))}}),listWorkflowRunArtifacts:async()=>({data:{artifacts:[{name:"github-pages",expired}]}})}}};
}
const success=(id,created_at=ts,log_url)=>({id,state:"success",created_at,log_url});
const inactive={id:99,state:"inactive",created_at:"2026-12-13T17:40:00Z"};
const ds=[{id:3,sha:"new"},{id:2,sha:"current"},{id:1,sha:"old"}];
const statuses={3:[{state:"in_progress"}],2:[inactive,success(22)],1:[success(11,"2026-12-13T16:00:00Z")]};
const pick=(github)=>publishedArtifact({github,owner:"x",repo:"y"});
assert.equal(await pick(mock({deployments:ds,statuses})),22);
assert.equal(await pick(mock({deployments:ds,statuses:{...statuses,2:[success(22,ts,"https://github.com/x/y/actions/runs/22/job/123")]}})),22);
await assert.rejects(pick(mock({deployments:ds,statuses,expired:true})),/no está disponible/);
await assert.rejects(pick(mock({deployments:ds,statuses,runs:[old,unrelated]})),/0 ejecuciones/);
await assert.rejects(pick(mock({deployments:ds,statuses,runs:[old,current,run(23,"current")]})),/2 ejecuciones/);
await assert.rejects(pick(mock({deployments:ds,statuses:{}})),/Ningún despliegue|ningún despliegue/);
// Incidencia real: Componentes publicó después de Karnaught.
const components=run(49141374018,"d6539dc69486136c5fcded2f908b0eaf173f7d6f",".github/workflows/componentes-tests.yml");
const componentsDeployment={id:8516559037,sha:components.head_sha};
const componentStatuses={[componentsDeployment.id]:[success(42,"2026-12-13T17:40:17Z","https://github.com/x/y/actions/runs/49141374018/job/151167495915")]};
assert.equal(await pick(mock({deployments:[componentsDeployment],statuses:componentStatuses,runs:[components]})),components.id);
assert.equal(await pick(mock({deployments:[componentsDeployment],statuses:{[componentsDeployment.id]:[success(42)]},runs:[components]})),components.id);
const future={...components,path:".github/workflows/otro-proyecto.yml"};
assert.equal(await pick(mock({deployments:[componentsDeployment],statuses:componentStatuses,runs:[future]})),components.id);
await assert.rejects(pick(mock({deployments:[componentsDeployment],statuses:componentStatuses,runs:[{...components,head_sha:"wrong"}]})),/no coincide/);
await assert.rejects(pick(mock({deployments:[componentsDeployment],statuses:componentStatuses,runs:[{...components,status:"in_progress"}]})),/no coincide/);
assert.equal(await pick(mock({deployments:[componentsDeployment],statuses:componentStatuses,runs:[{...components,conclusion:"failure"}]})),components.id);
console.log("Publicación aislada: doce pruebas de selección de artefacto superadas.");
