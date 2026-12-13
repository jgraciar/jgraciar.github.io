// Resolver el artefacto del último despliegue real, no el último workflow finalizado.
const workflows=["pages.yml","pages-calculadora-hotfix.yml","karnaught-pages.yml","componentes-tests.yml"];
const time=s=>Date.parse(s.created_at??s.updated_at??"")||0;
export async function publishedArtifact({github,owner,repo,info=()=>{}}){
 const params={owner,repo};
 const {data:deployments}=await github.rest.repos.listDeployments({...params,environment:"github-pages",per_page:30});
 const successes=[];
 for(const d of deployments){
  const {data:statuses}=await github.rest.repos.listDeploymentStatuses({...params,deployment_id:d.id,per_page:30});
  // Una publicación puede pasar a inactive aunque todavía no haya otra exitosa.
  const s=statuses.filter(s=>s.state==="success").sort((a,b)=>time(b)-time(a)||b.id-a.id)[0];
  if(s)successes.push({d,s});
 }
 successes.sort((a,b)=>time(b.s)-time(a.s)||b.s.id-a.s.id||b.d.id-a.d.id);
 const current=successes[0];
 if(!current)throw Error("No consta ningún despliegue exitoso de github-pages; se conserva el sitio.");
 const {d,s}=current;
 info("Último despliegue exitoso: "+d.id+" · SHA "+d.sha+" · "+s.created_at);
 // El enlace al run es más preciso que una comparación de fechas o de ramas.
 const ids=new Set();
 for(const url of [s.log_url,s.target_url,d.payload?.log_url,d.payload?.workflow_run_url]){
  if(typeof url==="string"){const m=url.match(/\/actions\/runs\/(\d+)/);if(m)ids.add(Number(m[1]))}
 }
 if(ids.size>1)throw Error("El estado del despliegue identifica ejecuciones diferentes; se conserva el sitio.");
 let selected;
 if(ids.size===1){
  const run_id=[...ids][0];
  const {data:run}=await github.rest.actions.getWorkflowRun({...params,run_id});
  // El estado de despliegue acredita la publicación. El enlace, SHA y rama
  // identifican el artefacto aunque lo haya generado un nuevo flujo de otro proyecto.
  // Una prueba posterior al despliegue no cambia qué archivos están publicados.
  if(!run||run.id!==run_id||run.head_sha!==d.sha||run.head_branch!=="main"||run.status!=="completed")throw Error("La ejecución enlazada no coincide con el despliegue terminado: "+run_id);
  selected=run;
 }else{
  const candidates=[];
  for(const workflow_id of workflows){
   const {data}=await github.rest.actions.listWorkflowRuns({...params,workflow_id,status:"success",branch:"main",head_sha:d.sha,per_page:30});
   for(const run of data.workflow_runs??[])if(run.head_sha===d.sha)candidates.push(run);
  }
  if(candidates.length!==1)throw Error("No se puede asociar unívocamente el despliegue "+d.id+" (SHA "+d.sha+") a un artefacto: "+candidates.length+" ejecuciones.");
  selected=candidates[0];
 }
 const {data:artifacts}=await github.rest.actions.listWorkflowRunArtifacts({...params,run_id:selected.id});
 if(!artifacts.artifacts?.some(a=>a.name==="github-pages"&&!a.expired))throw Error("El artefacto del último portal publicado no está disponible. No se usará una versión anterior.");
 info("Se reutiliza el portal publicado: "+selected.html_url+" · ejecución "+selected.id);
 return selected.id;
}
