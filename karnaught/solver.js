/* Karnaugh Map Minimizer web, adaptation of Robert Kovacevic's 2005 program.
 * GPL-2.0-or-later. New minimizer: prime implicants and bounded exact cover. */
(function(root){
'use strict';
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
const count=x=>{let c=0;while(x){x&=x-1n;c++}return c};
const gray=x=>x^(x>>1);
function layout(n){const w=2**Math.ceil(n/2),h=2**Math.floor(n/2);return Array.from({length:h},(_,r)=>Array.from({length:w},(_,c)=>n<=2?r*w+c:4*gray(r%4)+gray(c%4)+16*(Math.floor(c/4)+Math.floor(r/4)*(w/4))));}
function solve(n,values,pos=false,limit=1500){
 const size=1<<n, full=size-1, bits=Array.from({length:size},(_,i)=>1n<<BigInt(i));
 let target=0n;const forbidden=values.map(v=>v===(pos?1:0));
 for(let i=0;i<size;i++)if(values[i]===(pos?0:1))target|=bits[i];
 if(!target)return {groups:[],exact:true,constant:pos?1:0};
 const valid=new Map(),key=(base,mask)=>mask*size+base;
 // A mask marks the varying coordinates of a Boolean cube.
 for(let mask=0;mask<size;mask++)for(let base=0;base<size;base++){
  if(base&mask)continue;let cover=0n,ok=true;
  for(let sub=mask;;sub=(sub-1)&mask){const v=base|sub;if(forbidden[v]){ok=false;break}if(target&bits[v])cover|=bits[v];if(!sub)break;}
  if(ok)valid.set(key(base,mask),cover);
 }
 let groups=[];
 for(const [k,cover] of valid){if(!cover)continue;const mask=Math.floor(k/size),base=k%size;let prime=true;
  for(let b=1;b<size;b<<=1)if(!(mask&b)&&valid.has(key(base&~b,mask|b))){prime=false;break}
  if(prime)groups.push({base,mask,cover,lits:n-pop(mask)});
 }
 groups.sort((a,b)=>a.lits-b.lits||a.base-b.base||a.mask-b.mask);
 const by=Array.from({length:size},(_,i)=>groups.map((g,j)=>g.cover&bits[i]?j:-1).filter(j=>j>=0));
 let remaining=target,essential=[];
 for(let i=0;i<size;i++)if((remaining&bits[i])&&by[i].length===1){const j=by[i][0];essential.push(j);remaining&=~groups[j].cover;}
 function greedy(rem){let chosen=[];while(rem){let best=-1,bc=0;for(let j=0;j<groups.length;j++){let c=count(rem&groups[j].cover);if(c>bc){bc=c;best=j}}chosen.push(best);rem&=~groups[best].cover;}return chosen;}
 let best=greedy(remaining),bestL=best.reduce((s,j)=>s+groups[j].lits,0),exact=true, nodes=0;
 const deadline=Date.now()+limit,memo=new Map();
 function dfs(rem,path,cost){
  if((++nodes&127)===0&&Date.now()>deadline){exact=false;return;}
  if(!rem){if(path.length<best.length||(path.length===best.length&&cost<bestL)){best=path.slice();bestL=cost;}return;}
  if(path.length>=best.length||!exact)return;
  const prev=memo.get(rem);if(prev&&(prev[0]<path.length||(prev[0]===path.length&&prev[1]<=cost)))return;
  memo.set(rem,[path.length,cost]);
  let opts=null,max=0,minL=n;
  for(const g of groups){const c=count(rem&g.cover);if(c){max=Math.max(max,c);minL=Math.min(minL,g.lits);}}
  const lb=Math.ceil(count(rem)/max);if(path.length+lb>best.length||(path.length+lb===best.length&&cost+lb*minL>=bestL))return;
  for(let i=0;i<size;i++)if(rem&bits[i]){if(!opts||by[i].length<opts.length)opts=by[i];if(opts.length===1)break;}
  opts=opts.slice().sort((a,b)=>count(rem&groups[b].cover)-count(rem&groups[a].cover)||groups[a].lits-groups[b].lits);
  for(const j of opts){dfs(rem&~groups[j].cover,[...path,j],cost+groups[j].lits);if(!exact)break;}
 }
 if(remaining)dfs(remaining,[],0);
 const result=[...essential,...best].map(j=>{const {base,mask,lits}=groups[j];return {base,mask,lits};}).sort((a,b)=>a.base-b.base||a.mask-b.mask);
 return {groups:result,exact,constant:result.length===1&&result[0].mask===full?(pos?0:1):null};
}
function matches(group,i){return (i&~group.mask)===group.base;}
const api={solve,layout,matches};if(typeof module!=='undefined')module.exports=api;else root.KMapSolver=api;
})(typeof globalThis!=='undefined'?globalThis:this);
