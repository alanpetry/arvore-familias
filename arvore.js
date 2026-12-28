'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {p:P,d:D,order,families:allFamilies,blank}=window.dadosFamilia;
const esc=a=>String(a??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/anselimini/g,'anselmini');
const sig={search:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',external:'M6 18 18 6 M6 6h12v12',tree:'M2 10h6v5H2zM16 3h6v5h-6zM16 16h6v5h-6zM8 12.5h4M12 5.5v13M12 5.5h4M12 18.5h4',list:'M4 5h3m3 0h10M4 12h3m3 0h10M4 19h3m3 0h10',down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',close:'m6 6 12 12M6 18 18 6',home:'m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10',arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',people:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21v-2a7 5 0 0 1 14 0v2M18 5a4 4 0 0 1 0 7m1 3q3 1 3 6'};
function ico(n,size=16){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="${sig[n]}"/></svg>`}
$$('[data-icon]').forEach(i=>i.innerHTML=ico(i.dataset.icon,i.dataset.icon==='search'?17:13));
const main=$('#main'),side=$('#side'),panel=$('#panel'),reader=$('#reader'),query=$('#search'),results=$('#results');
const all=order.map(k=>P[k]),linked=all.filter(p=>p.l),anc=all.filter(p=>p.g>0),gens=Math.max(...anc.flatMap(p=>p.ways.map(w=>w.length)));
const branch={4:'Petry',5:'Falk',6:'Dassi',7:'Anselmini'};
const tint=p=>p.via[2]||p.via[1]||0;
const year=v=>(v.startsWith('cerca')?'c. ':v.startsWith('antes')?'antes de ':v.startsWith('depois')?'após ':'')+(v.match(/\d{4}/)?.[0]||'');
function years(p){return p.birth?year(p.birth)+(p.death?' – '+year(p.death):''):p.death?'† '+year(p.death):''}
function sub(p){return [years(p),p.city].filter(Boolean).join(' · ')||'Sem datas confirmadas'}
function badge(p){if(p.photo)return `<span class="avatar portraitBadge" aria-hidden="true"><img src="Album/retratos/${p.id}.jpg" alt=""></span>`;let n=p.n.split(' ');return `<span class="avatar t${tint(p)}" aria-hidden="true">${esc(n[0][0]+(n.length>1?n.at(-1)[0]:''))}</span>`}
const dot=p=>p.rev?'<span class="warn" aria-label="Em revisão" title="Em revisão"></span>':'';
const missing=p=>p.pa[0]?'Falta a mãe':p.pa[1]?'Falta o pai':'Faltam pai e mãe';
const personUrl=i=>'Album/pessoas/'+String(i).padStart(4,'0')+'.html';
const gaps=anc.filter(p=>p.pa.includes(0)), revisoes=anc.filter(p=>p.rev),sem=anc.filter(p=>!p.docs.length&&!p.reg);
const searchable=all.map(p=>[p,norm([p.n,...p.alias,...(p.id===27?["Cirlei Nogueira","Shirley Petry"]:[]),p.pid,...p.events.flatMap(e=>e[2].split(', ').map(s=>({SC:'Santa Catarina',RS:'Rio Grande do Sul',PR:'Paraná',SP:'São Paulo'}[s]||s))),...p.events.flatMap(v=>v.slice(1,3))].join(' '))]);
let tab='arvore',root=1,style='diagrama',facet='',ramo=0,expanded=new Set(),prevPanel=[],current,readState,selected=0,hits=[];
const familySlug=n=>norm(branch[n]||'');
const familyFromUrl=()=>Number(Object.keys(branch).find(k=>familySlug(k)===(new URLSearchParams(location.search).get('familia')||'').toLowerCase().replace('anselimini','anselmini'))||0);
ramo=familyFromUrl();
// Um ramo inclui o caminho até sua origem, a ascendência inteira e, quando exibidos, os parentes desse caminho.
const familiesById=new Map();
for(const [key] of Object.entries(branch)){
 const id=+key, family=new Set(P[key].via);
 for(const p of linked){
  if(p.via[2]===id || p.ways.some(path=>path[2]===id))family.add(p.id);
 }
 for(const p of linked){
  if(p.g===null && (p.pa.includes(id)||p.sib.includes(1)||p.sib.includes(P[id].via[1])||p.sib.includes(id)))family.add(p.id);
 }
 familiesById.set(id,family);
}
function inFamily(p){return !ramo || familiesById.get(ramo).has(p.id)}
function syncLinks(){
 const q=ramo?'?familia='+familySlug(ramo):'';
 $('#toFan').href='leque.html'+q;
}
function setFamily(id){
 ramo=id;
 const u=new URL(location.href);
 if(id)u.searchParams.set('familia',familySlug(id));else u.searchParams.delete('familia');
 if(tab==='arvore')u.hash='arvore/1';
 history.replaceState(null,'',u.href);syncLinks();expanded.clear();
}
function filterButtons(){
 return `<div id="jump" role="group" aria-label="Filtrar por família"><span class="branchLabel">Família</span>${Object.entries({0:'Todas',...branch}).map(([id,b])=>`<button class="t${id}" data-family="${id}" aria-pressed="${ramo==id}" title="${id==0?'Exibir todas as famílias':'Filtrar pela família '+b}">${id==0?'':'<i></i>'}${b}</button>`).join('')}</div>`;
}
function compactBranch(){
 const columns=new Map();
 for(const p of points.values()){
  if(!columns.has(p.depth))columns.set(p.depth,[]);
  columns.get(p.depth).push(p);
 }
 for(const [d,col] of columns){
  col.sort((a,b)=>a.y-b.y);
  const central=col.filter(p=>p.g!==null);
  let rows=col;
  if(d<=3 && !direta){
   rows=[];
   for(const p of central){
    const siblings=col.filter(k=>k.g===null && p.sib.includes(k.id) && !rows.includes(k));
    if(p.sx==='M')rows.push(...siblings,p);else rows.push(p,...siblings);
   }
   for(const p of col)if(!rows.includes(p))rows.push(p);
  }
  let last,y=0;
  for(const p of rows){
   if(last)y+=(last.g===null?44:60)+(p.g===null?44:60)+(last.sib.includes(p.id)||last.sp.includes(p.id)?0:20);
   p.y=y;last=p;
  }
  const mid=central.length?(central[0].y+central.at(-1).y)/2:y/2;
  for(const p of rows)p.y-=mid;
 }
}

const role=p=>p.rel;
function routeLinks(ids,focus=true){return ids.map((k,j)=>{let p=P[k],name=ids.length>3&&j<ids.length-1?p.n.split(' ')[0]:p.n;return j===ids.length-1?`<strong>${esc(name)}</strong>`:focus?`<a href="#arvore/${k}" title="${esc(p.n)}">${esc(name)}</a>`:`<button data-person="${k}" title="${esc(p.n)}">${esc(name)}</button>`}).join(' '+ico('next',13)+' ')}
const countryMarks={'Letônia':'🇱🇻','Cabo Verde':'🇨🇻','Estônia':'🇪🇪','Brasil':'🇧🇷','Alemanha':'🇩🇪','Itália':'🇮🇹','Bélgica':'🇧🇪','Estados Unidos':'🇺🇸','Países Baixos':'🇳🇱','Prússia':'Prússia'};
const nation=place=>place?.split(', ').at(-1);
function flags(p){
 const countries=[...new Set(p.events.map(e=>nation(e[2])).filter(c=>countryMarks[c]))];
 if(!countries.length)return '';
 return '<span class="countries">'+countries.map(c=>{
 const label=c+' · '+[...new Set(p.events.filter(e=>nation(e[2])===c).map(e=>e[0]+' em '+e[2]))].join(' • ');
 const glyph=c==='Prússia'?'<svg class="prussia" width="22" height="15" viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><path fill="#20242a" d="M0 0H30V3H0ZM0 17H30V20H0ZM14 6L13 5L16 4L17 8L22 5L21 10L18 12L20 14L16 13L15 16L13 13L10 14L12 12L9 10L8 5L14 8Z"/></svg>':countryMarks[c];
 return `<span class="flag" data-country="${esc(c)}" title="${esc(label)}" role="img" aria-label="${esc(c)}">${glyph}</span>`
 }).join('')+'</span>'
}

const BW=304,BH=102,PITCH=400;
const extraIcons={fit:'M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5',pin:'M12 22C5 14 5 11 5 9a7 7 0 1 1 14 0c0 2 0 5-7 13M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',plus:'M5 12h14M12 5v14',minus:'M5 12h14',center:'M12 2v4M12 18v4M2 12h4M18 12h4M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',hand:'M7 12V5a1.5 1.5 0 0 1 3 0v5V3a1.5 1.5 0 0 1 3 0v7V4.5a1.5 1.5 0 1 1 3 0V11 7a1.5 1.5 0 0 1 3 0v8c0 7-4 7-7 7s-5-2-7-5l-3-4q0-4 5-1',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6 3V5',locate:'M21 3L3 11l7 3 3 7z'};
Object.assign(sig,extraIcons);
if(location.hash==='#arvore/936')history.replaceState(null,'','#arvore/929');
const sangue=new Set([1,...anc.map(p=>p.id)]);
for(const id of sangue)for(const j of [...P[id].ch,...P[id].sib])if(P[j]?.l)sangue.add(j);
let direta=true;
try{direta=localStorage.getItem('petry.mapa.linha10')!=='familia'}catch{}
let points,lim,spanX,spanY,families;
function redrawData(){
 const visibles=linked.filter(p=>inFamily(p)&&(direta?p.g!==null:sangue.has(p.id)));
 points=new Map(visibles.map(p=>[p.id,{...p,x:p.depth*PITCH}]));
 if(!direta){
  for(const p of points.values())if(p.expandedY!==undefined)p.y=p.expandedY;
  for(const depth of (ramo?[]:[2,3])){
   const col=[...points.values()].filter(p=>p.depth===depth).sort((a,b)=>a.y-b.y);
   const main=col.filter(p=>p.g!==null), rows=[];
   for(const p of main){
    const others=col.filter(t=>p.sib.includes(t.id)&&t.g===null&&!rows.includes(t));
    if(p.sx==='M')rows.push(...others,p);else rows.push(p,...others);
   }
   for(const p of col)if(!rows.includes(p))rows.push(p);
   let y=0,pre=null;
   for(const p of rows){
    if(pre)y+=(pre.g===null?44:60)+(p.g===null?44:60)+(!p.sp.includes(pre.id)&&!p.sib.includes(pre.id)?24:0);
    p.y=y;pre=p;
   }
   const anchor=(main[1].y+main[2].y)/2;
   const mid=depth===2?anchor:(main[3].y+main[4].y)/2;
   for(const p of rows)p.y-=mid;
  }
 }
 if(ramo)compactBranch();
 if(!ramo&&direta&&matchMedia('(max-height:500px)').matches){
  for(const id of [2,3])points.get(id).y=id===2?-72:72;
 }
 const has=i=>points.has(i);
 families=allFamilies.map(f=>({...f,lead:has(f.lead)?f.lead:null,pa:f.pa.filter(has),kids:f.kids.filter(has)})).filter(f=>f.kids.length&&f.pa.length);
 const cards=[...points.values()];
 lim={left:-65,top:Math.min(...cards.map(p=>p.y))-110,right:Math.max(...cards.map(p=>p.x))+BW+65,bottom:Math.max(...cards.map(p=>p.y))+110};
 spanX=lim.right-lim.left;spanY=lim.bottom-lim.top
}
function setLine(value){
 direta=value;
 try{localStorage.setItem('petry.mapa.linha10',direta?'direta':'familia')}catch{}
}
const switchLine=()=>`<button type="button" id="directOnly" role="switch" aria-checked="${direta}" aria-label="Só linha direta" title="Alternar entre a linha direta e a família com irmãos"><span class="track10"></span><span>Só linha direta</span></button>`;
function toggleLine(){
 let previous=P[focusId],oldZ=camera?.z;
 setLine(!direta);
 if(direta&&previous?.g===null){
  focusId=[...previous.via].reverse().find(i=>P[i].g!==null)||1;
  history.replaceState(null,'','#arvore/'+focusId)
 }
 showTree();
 if(previous?.id!==focusId&&modeOfView!=='start')stage.focus(focusId);
 else if(modeOfView==='free'&&oldZ>.4&&focusId!==1)stage.mark(focusId);
 $('#directOnly').focus({preventScroll:true});
}
function media10(p){
 return (p.photo?`<a class="portrait10" href="Album/retratos/${p.id}.jpg" target="_blank" title="${esc(p.photo)}"><img alt="Retrato de ${esc(p.n)}" src="Album/retratos/${p.id}.jpg"></a>`:'')
}
function signs10(p){
 if(!p.autograph)return '';
 return `<figure class="autograph10"><figcaption>Assinatura · ${esc(p.autograph[1])}</figcaption><button data-doc="${p.autograph[0]}" data-autograph="${p.id}" title="Abrir documento de origem"><img src="Album/assinaturas/${p.id}.jpg" alt="Assinatura de ${esc(p.n)}"></button><a target="_blank" href="Album/originais/${D[p.autograph[0]][3][0]}">${esc(p.autograph[2])} ${ico('external',13)}</a></figure>`
}
redrawData();
let stage=null,camera=null,focusId=1,miniClosed=matchMedia("(max-width:700px), (max-height:790px)").matches,suppress=false,modeOfView='start';
const labelFor=(p)=>p.locType.startsWith('Nascimento')?p.locType.includes('proposto')?'Hipótese':'':p.locType==='Falecimento'?'Óbito':p.locType.startsWith('Direção de canto')?'Atuação provável':p.locType==='Matrícula na hospedaria'?'Passagem':p.locType;
const compactGeo=p=>p.city?(labelFor(p)?labelFor(p)+' · ':'')+p.city:'';
const segHtml=()=>`<div class="seg">${['diagrama','lista'].map(s=>`<button data-mode="${s}" class="${s===style?'on':''}" aria-pressed="${s===style}">${ico(s==='lista'?'list':'tree')} ${s==='lista'?'Lista':'Diagrama'}</button>`).join('')}</div>`;
function showTree(){
 redrawData();
 stage=null;root=1;
 const map=style==='diagrama';
 document.body.classList.toggle('tree',map);
 const shown=anc.filter(inFamily);
 const counter=`<div class="totals"><span><b>${map?points.size:shown.length+1}</b> no mapa</span><span><b>${shown.length}</b> ascendentes</span><span><b>${1+Math.max(...shown.map(p=>p.g))}</b> gerações</span></div>`;
 if(!map){
 main.innerHTML=`<div class="tool">${filterButtons()}<div class="ctrl"><button class="act" id="expand">Abrir todos</button>${segHtml()}</div></div><div class="wrap"><div class="info">A lista mostra a linha direta de cada geração. No diagrama, desligue “Só linha direta” para incluir irmãos e outros parentes.</div><div class="rows outline" id="out"></div></div>`;
 if(!expanded.size)openLevels(1,0,4,'1');outline();return
 }
 main.innerHTML=`<div class="tool">${switchLine()}${counter}${filterButtons()}${segHtml()}</div>
 <section id="viewport" aria-label="Diagrama completo da família. Arraste ou use dois dedos. Use mais e menos para ampliar ou reduzir." tabindex="0">
 <div id="world"><div id="wires"></div><div id="nodes"></div></div><div id="ruler" aria-hidden="true"></div>
 <div class="mapbar widgets"><button id="toAlan" title="Voltar a Alan" aria-label="Voltar a Alan">${ico('home',18)}<span>Alan</span></button>
 <i></i><button id="less" title="Reduzir (−)" aria-label="Reduzir">${ico('minus',18)}</button><button id="percent" title="Tamanho natural">100%</button><button id="more" title="Ampliar (+)" aria-label="Ampliar">${ico('plus',18)}</button>
 <i></i><button id="fit" title="Enquadrar todas as pessoas (0)" aria-label="Ver tudo">${ico('fit',18)}<span>Ver tudo</span></button></div>
 <div class="widgets minimap"><button id="miniBtn" title="Mostrar ou ocultar minimapa" aria-label="Minimapa">${ico('map',15)}<span>Mapa</span>${ico('down',13)}</button><div id="mini" aria-label="Minimapa interativo"><i id="mapWindow"></i><i id="mapEye"></i></div></div><div id="mapTip" hidden></div>
 <button id="selection" hidden class="widgets"></button>
 </section><div class="legend"><div class="flex how">${ico('hand',16)} Dois dedos para mover · Pinça para ampliar · Arraste para navegar</div>
 <div class="flex"><span><i class="lineSample"></i>Linha direta</span><span><i class="lineSample later"></i>Outros parentes</span><span><svg width="18" height="14" class="wedIcon" viewBox="0 0 23 14" fill="none" stroke="currentColor" stroke-width="1.85"><circle cx="8" cy="7" r="5.3"/><circle cx="15" cy="7" r="5.3"/></svg>Casal</span></div></div>`;
 initMap()
}
function buildGraph(){
 const pt=k=>points.get(k);
 const direct=a=>a.id&&a.g!==null, compact=a=>a.id&&a.g===null;
 const visMain=[...points.values()].filter(direct);
 const inset=a=>compact(a)?32:0;
 const left=a=>a.x+inset(a),right=a=>a.x+BW-inset(a);
 const card=(p,id)=>{
  const loc=compactGeo(p);
  const place=loc||'Local a identificar';
  return `<button class="tile t${tint(p)} ${id===1?'self':''} ${p.g===null?'sideKin':'direct'}" style="left:${left(p)}px;top:${p.y}px" data-person="${id}" data-node="${id}" title="${esc([p.n,years(p),place,role(p)].filter(Boolean).join(' · '))}">
  ${badge(p)}${flags(p)}<span class="content"><b>${esc(p.n)}</b>${years(p)||direct(p)?`<span class="life">${esc(years(p)||'Datas a identificar')}</span>`:''}
  ${loc||direct(p)?`<span class="geo ${loc?'':'empty'}">${ico('pin',13)}<span>${esc(place)}</span></span>`:''}</span></button>`
 };
 const nodes=$('#nodes'),parts=[];
 for(const [id,p]of points){
  if(p.id){parts.push(card(p,id));continue}
  const who=P[p.child];
  parts.push(`<button class="tile pending" style="left:${p.x}px;top:${p.y}px" data-person="${p.child}" data-gap="${id}"><span class="avatar">?</span><span class="content"><b>${p.sex?'Mãe':'Pai'} de ${esc(who.n)}</b><span class="life">A identificar</span></span></button>`)
 }
 nodes.innerHTML=parts.join('');
 fitLabels();
 // One bracket per union. Siblings all enter the same stem, without a fan of duplicate paths.
 const work=[],rails=new Map(),rings=[],junctions=[];
 const byY=(a,b)=>a.y-b.y;
 for(const f of families){
  const pa=f.pa.map(pt).sort(byY),kids=f.kids.map(pt).sort(byY);
  if(!pa.length)continue;
  const gen=f.level,primary=!!f.lead;
  const across=kids.filter(c=>c.depth<gen),same=kids.filter(c=>c.depth===gen);
  const x=gen*PITCH,lo=pa[0].y,hi=pa.at(-1).y,y=(lo+hi)/2;
  const key=primary?pt(f.lead):across[0]||same[0];
  const item={f,pa,kids,across,same,primary,x,lo,hi,y,key,paths:[]};
  work.push(item)
 }
 function slot(i,type,low,high){
  const poolKey=i.x+type;
  let list=rails.get(poolKey)||[];
  const lane=list.findIndex(set=>set.every(([a,b])=>b+9<low||a-9>high));
  const order=lane<0?list.length:lane;
  if(!list[order])list[order]=[];
  list[order].push([low,high]);rails.set(poolKey,list);
  return order
 }
 const route=(from,to,via)=>{
  const [x,y]=from,[a,b]=to,r=Math.min(12,Math.abs(b-y)/2,Math.abs(via-x),Math.abs(a-via)),sy=Math.sign(b-y),sx=Math.sign(via-x),ex=Math.sign(a-via);
  if(Math.abs(b-y)<.01)return `M${x} ${y}H${a}`;
  return `M${x} ${y}H${via-r*sx}Q${via} ${y} ${via} ${y+r*sy}V${b-r*sy}Q${via} ${b} ${via+ex*r} ${b}H${a}`
 };
 work.sort((a,b)=>Number(b.primary)-Number(a.primary)||a.x-b.x||a.lo-b.lo);
 for(const q of work){
  const {f,pa,kids,across,same,primary,x,lo,hi,y,key}=q;
  const isPair=pa.length===2&&pa.every(a=>a.id);
  // Se os cônjuges ficam em grupos de irmãos diferentes, contorne os cartões da linha direta.
  const around=pa.length===2&&pa.every(compact)&&visMain.some(t=>t.depth===q.f.level&&lo<t.y&&t.y<hi);
  const ax=x-(primary?29:around?47:pa.every(compact)?-9:18)-slot(q,'pair',lo,hi)*7;
  const pen=(kind,d,a=key,b=pa[0])=>q.paths.push({kind,d,a:a?.id||0,b:b?.id||0});
  const usual=primary?'primary':'other';
  // The couple's connector never continues to the spouse's own parents.
  if(pa.length===2){
   for(const a of pa){
    const s=a.y<y?1:-1,r=Math.min(11,Math.abs(y-a.y),left(a)-ax);
    pen(!a.id?'missing':primary?'primary':'union',`M${left(a)} ${a.y}H${ax+r}Q${ax} ${a.y} ${ax} ${a.y+s*r}V${y}`,key,a)
   }
   if(isPair){
    const name=pa.map(p=>p.n).join(' e ');
    rings.push(`<span class="wed" data-pair="${pa.map(a=>a.id).join('-')}" title="${esc(name)} · casal" role="img" aria-label="${esc(name)} · casal" style="left:${ax}px;top:${y}px"><svg viewBox="0 0 23 14" width="21" height="14" fill="none" stroke="currentColor" stroke-width="1.85"><circle cx="8" cy="7" r="5.3"/><circle cx="15" cy="7" r="5.3"/></svg></span>`)
   }
  }else pen(usual,`M${ax} ${y}H${left(pa[0])}`)
  if(across.length){
   const low=Math.min(y,across[0].y),high=Math.max(y,across.at(-1).y);
   const lane=slot(q,'children',low,high);
   const bx=x-PITCH+BW+(primary?34:9)+lane*(primary?6:4);
   const dest=Math.min(bx,ax-14);
   // Route all the direct edges first, on the central part of the original horizontal map.
   const lead=across.find(c=>c.id===f.lead)||across[0];
   const miss=pa.every(p=>!p.id);
   if(across.length===1){
    pen(miss?'missing':usual,route([right(lead),lead.y],[ax,y],dest),lead)
   }else{
    const top=across[0].y,bot=across.at(-1).y;
    const pointsY=[...new Set([...across.map(a=>a.y),y])].sort((a,b)=>a-b);
    for(let j=1;j<pointsY.length;j++){
     let first=pointsY[j-1],last=pointsY[j];
     const main=primary&&first>=Math.min(y,lead.y)&&last<=Math.max(y,lead.y);
     pen(main?(miss?'missing':'primary'):'other',`M${dest} ${first}V${last}`,lead)
    }
    pen(miss?'missing':usual,`M${dest} ${y}H${ax}`,lead)
    for(const c of across){
     const style=direct(c)?(miss?'missing':'primary'):'other';
     pen(style,`M${right(c)} ${c.y}H${dest}`,c)
    }
    if(y>top&&y<bot||across.some(c=>c.y===y))junctions.push(`<circle cx="${dest}" cy="${y}" r="3" fill="${primary?'#699986':'#a5b8af'}"/>`)
   }
  }
  // Some generations contain a relative reached through two lines of different lengths.
  for(const child of same){
   const lane=slot(q,'shared',Math.min(y,child.y),Math.max(y,child.y));
   pen('other repeat',route([left(child),child.y],[ax,y],x-41-lane*5),child)
  }
 }
 const layer=work.reverse().map(q=>{
  const path=({kind,d,a,b})=>`<path d="${d}" data-a="${a}" data-b="${b}" data-family="${q.f.id}" class="link ${kind}"/>`;
  return `<g><path class="halo" d="${q.paths.map(p=>p.d).join(' ')}"/>${q.paths.map(path).join('')}</g>`
 });
 $('#wires').innerHTML=`<svg width="${spanX}" height="${spanY}" viewBox="${lim.left} ${lim.top} ${spanX} ${spanY}" style="left:${lim.left}px;top:${lim.top}px" aria-hidden="true">${layer.join('')}${junctions.join('')}<g id="highlights"></g></svg>`;
 nodes.insertAdjacentHTML('beforeend',rings.join(''))
}
function fitLabels(){
 // Keep every frame fixed. Only reflow the typography of the rare long entry.
 let active=$$('#nodes .tile .content');
 for(let j=0;j<=10&&active.length;j++){
  active=active.filter(c=>c.offsetHeight>c.parentElement.clientHeight-8||c.scrollWidth>c.clientWidth+1);
  if(active.length&&j<10)for(const c of active)c.style.setProperty('--label-scale',String(1-.035*(j+1)))
 }
}

function initMap(){
 const v=$('#viewport'),world=$('#world'),mini=$('#mini');
 const head=[];
 const ticks=Array.from({length:gens+1},(_,j)=>`<b>${head[j]||((j+1)+'ª geração')}</b>`);
 $('#ruler').innerHTML=ticks.join('');
 const labels=Array.from($('#ruler').children);
 buildGraph();
 const wires=$$('.link[data-a]'),tiles=new Map($$('.tile[data-node]').map(t=>[+t.dataset.node,t]));
 const quick=$('#selection');let hovered=0,selectedNodes=[],drag=false,raf=0;
 const w=()=>v.clientWidth,h=()=>v.clientHeight,clip=(n,a,b)=>Math.min(b,Math.max(n,a)),fit=()=>Math.min((w()-26)/spanX,(h()-64)/spanY);
 const mm={x:12,y:10,w:296,h:356};let bitmap=document.createElement('canvas');bitmap.width=320;bitmap.height=376;
 const mx=x=>mm.x+(x-lim.left)*mm.w/spanX,my=y=>mm.y+(y-lim.top)*mm.h/spanY;
 const sx=z=>{
  if(z>=.13)return z;
  const base=fit(),target=Math.max(base,Math.min(base*2.7,.108,(w()-35)/spanX));
  if(z<=base)return z*target/base;
  return target+(.13-target)*(z-base)/(.13-base)
 };
 const worldX=x=>(x-camera.x)/sx(camera.z),worldY=y=>(y-camera.y)/camera.z;
 const reset=(home=false)=>{
 const cols=w()<700?2:w()<1024?3:w()>=1240?5:4,wide=(cols-1)*PITCH+BW;
 const z=Math.max(.36,Math.min(w()<700?.84:1.05,(w()-(w()<700?24:60))/wide,Math.max(.615,(h()-70)/((cols===2?4:7)*120+BH))));
 camera={z,x:Math.max(9,(w()-wide*z)*.5),y:h()*.5+(h()<465?-11:24)};
 const first=ramo&&!home&&cols<=3?2:0;
 camera.x-=first*PITCH*z;
 modeOfView='start';focusId=first?ramo:1;mark(focusId,false);draw()
 };
 function fitAll(){
  const z=fit();camera={z,x:w()/2-(lim.left+spanX/2)*sx(z),y:h()/2+5-(lim.top+spanY/2)*z};modeOfView='fit';mark(0,false);draw()
 }
 function makeMini(){
  const k=bitmap.getContext('2d');
  for(let e of wires){
   let a=points.get(+e.dataset.a),b=points.get(+e.dataset.b);if(!a||!b)continue;
   k.lineWidth=.75;k.strokeStyle=a.g===null?'#d8e2dc':'#809e90';
   k.beginPath();k.moveTo(mx(a.x+BW/2),my(a.y));k.lineTo(mx(b.x+BW/2),my(b.y));k.stroke()
  }
  for(const p of points.values()){
   k.fillStyle=!p.id?'#d8b982':p.g===null?'#98b4aa':({4:'#207462',5:'#986535',6:'#4a68ac',7:'#9d5272'}[tint(p)]||'#1b4c43');
   k.fillRect(mx(p.x),my(p.y)-1.45,mm.w*BW/spanX,2.9)
  }
 }
 makeMini();mini.style.backgroundImage="url("+bitmap.toDataURL()+")";
 function updateMini(){
  if(miniClosed)return;
  const x=clip(mx(worldX(0)),2,316),y=clip(my(worldY(0)),2,372),x2=clip(mx(worldX(w())),4,318),y2=clip(my(worldY(h())),4,374);
  const rect=$('#mapWindow'),eye=$('#mapEye'),p=points.get(focusId);
  Object.assign(rect.style,{left:x/3.2+'%',top:y/3.76+'%',width:Math.max(5,x2-x)/3.2+'%',height:Math.max(5,y2-y)/3.76+'%'});
  eye.hidden=!p;
  if(p)Object.assign(eye.style,{left:mx(p.x+BW/2)/3.2+'%',top:my(p.y)/3.76+'%'});
 }
 function draw(){
  raf=0;$('#mapTip').hidden=true;
  const {z}=camera,margin=Math.min(130,140*z);
  camera.x=clip(camera.x,margin-lim.right*sx(z),w()-margin-lim.left*sx(z));
  camera.y=clip(camera.y,margin-lim.bottom*z,h()-margin-lim.top*z);


  const {x,y}=camera;
  world.style.transform=`translate3d(${x}px,${y}px,0) scale(${sx(z)},${z})`;
  v.style.backgroundPosition=`${x%21}px ${y%21}px`;
  v.classList.toggle('far',z<.28);v.classList.toggle('overview',z<.13);
  $('#percent').textContent=(z<.1?(z*100).toFixed(1):Math.round(z*100))+'%';
  for(let j=0;j<labels.length;j++){
   const t=labels[j],cx=x+(j*PITCH+BW/2)*sx(z);
   t.hidden=z<.3||cx<0||cx>w();if(!t.hidden)t.style.left=cx+'px'
  }
  updateMini()
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(()=>{if(v.isConnected)draw()})}
 function zoom(newZoom,x=w()/2,y=h()/2,ox=x,oy=y){
  const z=clip(newZoom,Math.min(.025,fit()),3.4);
  quick.hidden=true;camera={x:x-worldX(ox)*sx(z),y:y-worldY(oy)*z,z};modeOfView='free';schedule()
 }
 function move(dx,dy){quick.hidden=true;modeOfView='free';camera.x+=dx;camera.y+=dy;schedule()}
 function focus(i,select=true){
  const p=points.get(i);if(!p)return;
  modeOfView='free';focusId=i;
  const z=Math.min((w()-24)/BW,Math.max(.92,Math.min(camera?.z||1,1.3)));
  camera={z,x:w()*.5-(p.x+BW/2)*z,y:h()*.5-p.y*z};mark(i,select);draw()
 }
 function mark(i,notice=true){
  tiles.get(focusId)?.classList.remove('chosen');v.querySelector('.chosen')?.classList.remove('chosen');
  quick.hidden=!notice||!i;
  if(i&&notice){
   focusId=i;tiles.get(i).classList.add('chosen');quick.innerHTML=`${ico('locate',15)} ${esc(P[i].n)} ${ico('next',14)}`;quick.dataset.person=i
  }
  highlight(0)
 }
 function highlight(i){
  if(i===hovered&&i)return;hovered=i;
  for(let b of selectedNodes)b.classList.remove('near');
  selectedNodes=[];const layer=$('#highlights');layer.replaceChildren();
  if(!i)return;
  const p=P[i],rows=new Set([i,...p.pa,...p.sp,...p.ch,...p.sib]);
  const ways=p.ways.length?p.ways:[p.via];
  const route=new Set(ways.flat());
  for(let j of [...rows,...route]){
   const t=tiles.get(j);if(t){t.classList.add('near');selectedNodes.push(t)}
  }
  const rel=new Set(families.filter(f=>f.pa.includes(i)||f.kids.includes(i)||route.has(f.lead)).map(f=>f.id));
  for(const line of wires){
   if(!rel.has(+line.dataset.family))continue;
   const g=line.cloneNode();g.removeAttribute('data-a');g.removeAttribute('data-b');g.setAttribute('class','high');layer.append(g)
  }
 }
  const toggler=$('#miniBtn');function toggle(){mini.hidden=miniClosed;toggler.setAttribute('aria-expanded',String(!miniClosed));if(camera)updateMini()}
 toggler.onclick=()=>{miniClosed=!miniClosed;toggle()};toggle();
 const aim=e=>{let r=mini.getBoundingClientRect(),x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*376/r.height;modeOfView='free';camera.x=w()/2-(lim.left+(x-mm.x)*spanX/mm.w)*sx(camera.z);camera.y=h()/2-(lim.top+(y-mm.y)*spanY/mm.h)*camera.z;schedule()};
 mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);aim(e)};mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))aim(e)};
 const zoomBy=f=>zoom(camera.z*f);
 $('#fit').onclick=fitAll;$('#toAlan').onclick=()=>{history.replaceState(null,'','#arvore/1');reset(true)};$('#more').onclick=()=>zoomBy(1.25);$('#less').onclick=()=>zoomBy(.8);$('#percent').onclick=()=>zoom(1);
 const at=e=>{const r=v.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
 let nativePinch=false,initial;
 v.addEventListener('wheel',e=>{
  e.preventDefault();if(nativePinch)return;
  const {x,y}=at(e),mult=e.deltaMode===1?16:e.deltaMode===2?h():1;
  if(e.ctrlKey||e.metaKey)zoom(camera.z*Math.exp(-clip(e.deltaY*mult,-90,90)*.012),x,y);
  else if(e.shiftKey&&!e.deltaX)move(-e.deltaY*mult,0);
  else move(-e.deltaX*mult,-e.deltaY*mult)
 },{passive:false});
 v.addEventListener('gesturestart',e=>{e.preventDefault();nativePinch=true;initial=camera.z},{passive:false});
 v.addEventListener('gesturechange',e=>{e.preventDefault();const {x,y}=at(e);if(initial)zoom(initial*e.scale,Number.isFinite(x)?x:w()/2,Number.isFinite(y)?y:h()/2)},{passive:false});
 v.addEventListener('gestureend',e=>{e.preventDefault();nativePinch=false;initial=0},{passive:false});
 const pointers=new Map();let anchor,previous,dragged=false;
 const sample=()=>{
  let [a,b]=pointers.values();return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.hypot(a.x-b.x,a.y-b.y)}:{...a,dist:0}
 };
 v.onpointerdown=e=>{
  if(e.target.closest('.widgets')||e.button!==0)return;
  suppress=false;pointers.set(e.pointerId,at(e));previous=sample();
  if(pointers.size===1){anchor=previous;dragged=false}else dragged=true;
  drag=true;if(e.pointerType==='touch')e.target.setPointerCapture(e.pointerId)
 };
 v.onpointermove=e=>{
  if(!pointers.has(e.pointerId)){
   const t=e.target.closest('[data-node]'),tip=$('#mapTip');
   if(!drag&&e.pointerType!=='touch'){
    highlight(t?+t.dataset.node:0);
    tip.hidden=!(t&&camera.z<.49);
    if(!tip.hidden){
     const a=P[t.dataset.node],xy=at(e);
     tip.textContent=[a.n,years(a),compactGeo(a)].filter(Boolean).join(' · ');
     tip.style.left=clip(xy.x+14,6,w()-tip.offsetWidth-10)+'px';tip.style.top=(xy.y>tip.offsetHeight+25?xy.y-tip.offsetHeight-13:xy.y+15)+'px';
    }
   }
   return
  }
  pointers.set(e.pointerId,at(e));const now=sample();
  if(!dragged&&Math.hypot(now.x-anchor.x,now.y-anchor.y)<4)return;
  if(!v.hasPointerCapture(e.pointerId))v.setPointerCapture(e.pointerId);
  if(!dragged)highlight(0);dragged=true;suppress=true;v.classList.add('moving');
  if(!nativePinch){
   if(previous.dist&&now.dist)zoom(camera.z*now.dist/previous.dist,now.x,now.y,previous.x,previous.y);
   else move(now.x-previous.x,now.y-previous.y)
  }
  previous=now
 };
 const stop=e=>{
  if(!pointers.delete(e.pointerId))return;
  if(pointers.size)previous=sample();else{drag=false;v.classList.remove('moving');suppress=dragged;setTimeout(()=>suppress=false,120)}
 };
 v.onpointerup=stop;v.onpointercancel=stop;v.onpointerleave=e=>{if(!v.hasPointerCapture(e.pointerId)){stop(e);highlight(0);$('#mapTip').hidden=true}};
 v.addEventListener('click',e=>{if(suppress&&!e.target.closest('.widgets')){e.stopPropagation();e.preventDefault();return}const n=e.target.closest('[data-node]');if(n&&camera.z<.4){e.stopPropagation();locate(+n.dataset.node)}},true);
 v.ondblclick=e=>{if(e.target.closest('button,.widgets'))return;const {x,y}=at(e);zoom(Math.max(.7,camera.z*1.45),x,y)};
 stage={reset,fitAll,focus,zoomBy,move,mark,draw,resize:()=>{if(modeOfView==='start')reset();else if(modeOfView==='fit')fitAll();else draw()}};
 if(!camera)reset();else stage.resize()
}
function locate(i){
 if(!inFamily(P[i])&&sangue.has(i)){setFamily(0);if(stage)showTree()}
 if(!sangue.has(i)){results.hidden=true;person(i);return}
 if(direta&&P[i].g===null){setLine(false);if(tab==='arvore'&&style==='diagrama')showTree()}
 if(reader.open)reader.close();if(side.open)side.close();query.blur();results.hidden=true;
 if(tab!=='arvore'||style!=='diagrama'){style='diagrama';history.pushState(null,'','#arvore/'+i);render();return}
 stage.focus(i);history.replaceState(null,'','#arvore/'+i)
}


function openLevels(i,dep,max,k){if(!i||dep>=max)return;expanded.add(k);P[i].pa.forEach((j,t)=>openLevels(j,dep+1,max,k+t))}
function outline(){
 const walk=(id,key)=>{
  let p=P[id],opened=expanded.has(key),has=p.pa.some(Boolean);
  const children=opened?p.pa.map((j,r)=>j&&!inFamily(P[j])?"":j?walk(j,key+r):`<button class="miss" data-person="${id}">? &nbsp; ${r?'Mãe':'Pai'} de ${esc(p.n.split(' ')[0])} · a identificar</button>`).join(''):'';
  return `<div class="entry"><div class="line">
  <button class="fold" data-fold="${key}" aria-expanded="${opened}" aria-label="${opened?'Recolher':'Abrir'} ramo de ${esc(p.n)}">${ico(opened?'down':'next')}</button>
  <button class="headname" data-person="${id}">${badge(p)}${flags(p)}<b>${esc(p.n)} ${dot(p)}</b> <small>${esc(sub(p))}</small></button>${!has?'<span class="pill t5">Pais a identificar</span>':`<span class="pill t${tint(p)}">${esc(role(p))}</span>`}
  ${has&&id!==root?`<button class="fold" data-focus="${id}" title="Localizar no mapa" aria-label="Localizar no mapa,  ${esc(p.n)}">${ico('tree')}</button>`:''}</div>${opened?`<div class="subtree">${children}</div>`:''}</div>`
 };
 $('#out').innerHTML=walk(root,'1');
 $('#expand').textContent=$$('.line [aria-expanded="false"]').length?'Abrir todos':'Recolher';
 $('#expand').onclick=()=>{const full=$('#expand').textContent==='Recolher';expanded.clear();openLevels(root,0,full?1:40,'1');outline()};
}
const facets={pendencias:{pais:['Pais a identificar',gaps],rever:['Em revisão',revisoes],documento:['Sem documento direto',sem]},pessoas:{todos:['Na árvore',linked],ancestrais:['Ascendentes',anc],outros:['Outros familiares',linked.filter(p=>p.g===null)],pistas:['Pistas separadas',all.filter(p=>!p.l)]}};
function porGeracao(){
 const rows=Array.from({length:gens-1},(_,n)=>{
 const d=n+1,people=anc.filter(p=>p.ways.some(ids=>ids.length===d+1));
 const known=people.reduce((a,p)=>a+p.ways.filter(ids=>ids.length===d+1).length,0);
 const total=2**d,label='';
 return `<tr><th>${d+1}ª ${label?'· '+label:''}</th><td>${people.length}</td><td>${known} / ${total.toLocaleString('pt-BR')}</td><td>${(total-known).toLocaleString('pt-BR')}</td></tr>`
 }).join('');
 return `<details class="coverage"><summary>Ver por geração</summary><table><thead><tr><th>Geração</th><th>Pessoas</th><th>Posições ocupadas</th><th>Em aberto</th></tr></thead><tbody>${rows}</tbody></table><p>A contagem começa em Alan Michel Petry. Uma pessoa pode aparecer em dois ramos. As posições em aberto incluem os ramos que ainda não conseguimos seguir. Os vínculos em revisão contam como ocupados.</p></details>`
}
function directory(){
 const isGap=tab==='pendencias', subsets=facets[tab];if(!(Object.hasOwn(subsets,facet)))facet=Object.keys(subsets)[0];
 const pool=subsets[facet][1].filter(p=>facet==="pistas"||inFamily(p));
 const about={pais:'Cada linha corresponde a uma pessoa da linha direta com um ou dois pais desconhecidos. Os ramos mais próximos vêm primeiro.',rever:'Datas, nomes e vínculos a conferir na linha direta. Abra a ficha para ver o motivo e o registro a procurar.',documento:'Ascendentes sem arquivo próprio na seção de documentos. Alguns já aparecem em perfis, relatos ou documentos de parentes.'};
 main.innerHTML=`<div class="wrap"><h1>${isGap?'O que falta descobrir':'Pessoas da família'}</h1><p class="desc">${isGap?about[facet]:facet==='pistas'?'Estas pessoas ficaram separadas porque a ligação com a árvore ainda precisa de comprovação.':'Escolha uma pessoa para ver parentes próximos, datas, cidades e documentos.'}</p>
 <div class="actions"><div class="tabs">${Object.entries(subsets).map(([t,[label,arr]])=>`<button class="${facet===t?'on':''}" data-page="${tab}/${t}">${label} <b>${t==="pistas"?arr.length:arr.filter(inFamily).length}</b></button>`).join('')}</div>
 ${facet==='pistas'?'':`<select id="ramo" aria-label="Filtrar por família"><option value="0">Todas as famílias</option>${Object.entries(branch).map(([i,b])=>`<option value="${i}" ${ramo==i?'selected':''}>${b} · ${P[i].n.split(' ')[0]}</option>`).join('')}</select>`}</div>
 ${!ramo&&facet==='pais'?porGeracao():''}<div class="info"><span>${pool.length} ${pool.length===1?'pessoa':'pessoas'}${facet==='pais'?' · '+pool.reduce((n,p)=>n+p.pa.filter(v=>!v).length,0)+' vínculos em aberto':''}</span><div class="flex"><a class="diary" href="Diario_da_pesquisa.txt">Diário da pesquisa ${ico('external',13)}</a><a href="Album/descobertas.html">Ler descobertas ${ico('external',13)}</a></div></div>
 <div class="rows">${pool.map(p=>{
 const tag=branch[tint(p)]||'', action=facet==='pais'?missing(p):facet==='rever'?p.q?.[0]||'Conferir a identificação':facet==='documento'?'Procurar registro próprio':sub(p);
 return `<button class="row" data-person="${p.id}">${badge(p)}<span class="who">${flags(p)}<b>${esc(p.n)}</b><small>${esc(role(p))}${isGap&&years(p)?' · '+esc(years(p)):''}</small></span>
 <span class="what">${esc(action)}${isGap?`<small>${esc(p.city||p.events.find(e=>e[2])?.[2]||'Local a confirmar')}</small>`:''}</span><span class="extra">${isGap&&p.via.length>1?'Via '+esc(P[p.via.at(-2)].n):p.l?p.docs.length?p.docs.length+(p.docs.length===1?' item no acervo':' itens no acervo'):'Ver referências':'Sem vínculo'}</span>${tag?`<span class="pill t${tint(p)}">${tag}</span>`:''}${ico('next')}</button>`}).join('')||'<p class="nil">Nenhuma ficha nesta combinação. Selecione outro ramo.</p>'}</div></div>`;
 if($('#ramo'))$('#ramo').onchange=e=>{setFamily(+e.target.value);directory()}
}


const prefer={25:{9:1},84:{227:1},333:{87:10,88:10,97:7,98:7,310:7,311:7,346:7,352:7,353:7,810:10,811:10,807:5,812:5,738:5,739:5,800:4,801:1,802:1,314:6,315:6,653:1,654:1,655:1,803:10,809:7},334:{803:2,808:2},254:{50:1,52:2,336:3,372:5,66:8,57:8,58:6},255:{50:1},259:{6:1}};
for(const [d,alt] of Object.entries({"384": {"914": 1, "915": 1, "927": 1, "928": 1, "930": 1, "929": 1}, "389": {"931": 4, "932": 4, "919": 1, "918": 8}, "254": {"916": 12, "917": 12}, "397": {"941": 2}, "414": {"922": 1, "923": 1, "916": 1}, "417": {"929": 1, "930": 1, "630": 1, "928": 1, "927": 1}, "428": {"959": 3, "960": 3}, "433": {"969": 1, "970": 1, "972": 1, "916": 1}, "436": {"916": 1, "971": 1, "972": 1}, "442": {"916": 2, "971": 1}}))prefer[d]={...prefer[d],...alt};Object.assign(prefer[333],{"653": 11, "654": 11, "655": 11, "890": 11, "891": 11, "892": 11, "807": 12, "812": 12, "314": 16, "315": 16, "804": 16, "805": 16, "806": 16, "310": 17, "311": 17, "97": 17, "98": 17, "346": 17, "352": 17, "353": 17, "87": 18, "88": 18, "810": 18, "811": 18, "803": 19, "903": 20, "904": 20, "905": 20, "897": 21, "898": 21, "899": 21, "901": 21, "647": 22, "648": 22, "895": 22, "896": 22, "738": 23, "902": 23, "808": 19, "911": 24, "906": 25, "907": 25, "908": 25, "909": 25, "910": 25, "912": 26, "913": 26});const which=(j,i)=>P[i]?.clip?.[j]??(j===352||j===361&&[18,16,15,19,21].includes(i)||j===363&&[137,23].includes(i)?1:prefer[j]?.[i]||0);
const printId=i=>String(i).padStart(3,'0');
const closeBtn=label=>`<button class="close" data-close aria-label="${label}">${ico('close',21)}</button>`;
function person(id,back=false){
 const p=P[id];if(!p)return;
 if(!side.open)prevPanel=[];else if(!back&&current!==id)prevPanel.push(current);
 current=id;
 const kin=(k,label)=>k?`<button class="kin" data-person="${k}"><small>${label}</small><b>${esc(P[k].n)} ${dot(P[k])}</b>${ico('next')}</button>`:`<div class="kin"><small>${label}</small><em>A identificar</em></div>`;
 const tracks=p.ways.length?p.ways:p.via.length?[p.via]:[];
 const scanButton=j=>`<button data-doc="${j}" title="${esc(D[j][0])}">Ver ${printId(j)}</button>`;
 const cards=(set,title)=>set.length?`<h3>${title} · ${set.length}</h3>${set.map(j=>{
 const [name,,imgs]=D[j],idx=which(j,id);
 return `<button class="doc" data-doc="${j}"><img loading="lazy" class="photo" src="Album/recortes/${imgs[idx][0]}" alt="${esc(imgs[idx][1])}"><small>${printId(j)} · ${esc(name)} ${ico('external',13)}</small></button><a class="readtxt" target="_blank" rel="noopener" href="Album/transcricoes/${j}.html${imgs[idx][1].match(/^Página (\d+)/)?'#p'+imgs[idx][1].match(/^Página (\d+)/)[1]:''}">Ler transcrição ↗</a>`
 }).join('')}`:'';
 const [q,reason,next,refs]=p.q||[];
 panel.innerHTML=`<div class="phead">${prevPanel.length?`<button data-return>${ico('back')} Voltar</button>`:'<span>Detalhes da pessoa</span>'}${closeBtn('Fechar ficha')}</div>
 <div class="detail"><div class="pills"><span class="pill t${tint(p)}">${esc(role(p))}</span>${p.rev?'<span class="pill t5">Em revisão</span>':''}${p.status==='perfil'?'<span class="pill t0">Perfil a confirmar</span>':p.status==='familia'?'<span class="pill t0">Dados familiares</span>':''}${p.pid?`<span class="pill t0">${esc(p.pid)}</span>`:''}</div>
 ${media10(p)}<h2 id="personTitle">${esc(p.n)} ${flags(p)}</h2>${signs10(p)}<p class="bio">${esc(p.bio)}</p>${(p.passages||[]).map(([j,k,t])=>`<a target="_blank" class="entryref" href="Album/transcricoes/${j}.html#p${k}">${esc(t)} ↗</a>`).join("")}
 ${tracks.filter(path=>path.length>1).map(path=>`<div class="route">${routeLinks(path,false)}</div>`).join('')}
 ${p.alias.length?`<small class="aliases">Também aparece como ${esc(p.alias.join(', '))}</small>`:''}
 <div class="flex commands">${sangue.has(p.id)?`<button class="act main" data-focus="${id}">${ico('locate')} Ver no mapa</button>`:''}<a class="act" href="${personUrl(id)}">Ficha e fontes ${ico('external')}</a></div>
 
 ${q?`<section class="notice"><b>${esc(q)}</b><p>${esc(reason)}</p><p><strong>Próximo passo</strong> · ${esc(next)}</p><div class="flex">${refs.map(scanButton).join('')}</div></section>`:p.rev?'<div class="notice">Há informações a conferir. Veja as notas e as fontes da ficha.</div>':''}
 ${p.events.length?`<h3>Datas e lugares</h3>${p.events.map(([kind,date,place,j])=>`<div class="events"><small>${esc(kind)}${date?' · '+esc(date):''} ${D[j]?scanButton(j):''}</small>${esc(place)}</div>`).join('')}`:''}
 <h3>Família</h3>${id===207?'<small>Luigi consta como filho adotivo no índice da hospedaria. O tipo de vínculo ainda está em estudo.</small>':''}
 ${p.pa.map((j,i)=>kin(j,id===207?'Responsável':i?'Mãe':'Pai')).join('')}
 ${p.sp.map(j=>kin(j,esc(p.unionLabel||'Cônjuge'))).join('')}${p.ch.map(j=>kin(j,j===207?'Filho¹':P[j].sx==='F'?'Filha':'Filho')).join('')}
 ${p.ch.includes(207)?'<small>¹ O índice da hospedaria menciona adoção. Consulte a ficha de Luigi.</small>':''}
 ${p.sib.length?`<details><summary>Irmãos · ${p.sib.length}</summary>${p.sib.map(j=>kin(j,P[j].sx==='F'?'Irmã':'Irmão')).join('')}</details>`:''}
 ${p.notes.length?`<details><summary>Notas de pesquisa</summary>${p.notes.map(s=>`<p>${esc(s)}</p>`).join('')}</details>`:''}
 ${cards(p.docs,'Documentos')}${cards(p.hint,'Pistas a conferir')}${p.cit.length?`<details><summary>Outras fontes · ${p.cit.length}</summary>${p.cit.map(([k,t])=>`<a class="entryref" href="Album/referencias.html#s${k}">${esc(t)}</a>`).join('')}</details>`:''}
 <a class="act" href="${personUrl(id)}">Abrir ficha completa ${ico('external')}</a></div>`;
 if(!side.open)side.showModal();
 side.scrollTop=0
}
function read(j,n=0){
 const [title,note,images,files]=D[j];
 const len=images.length,k=(n+len)%len,[src,desc]=images[k];
 const target=desc.match(/^Página (\d+)/)?.[1];readState=[j,k];
 const originals=files.map((file,m)=>{
 const pdf=file.endsWith('.pdf'),url='Album/originais/'+file;
 const label=pdf?'Abrir PDF':file.endsWith('.html')?'Abrir coleção':'Imagem inteira';
return `<a class="act" href="${url}${pdf&&target?'#page='+target:''}" target="_blank" rel="noopener">${label}${m>1?' '+m:''} ${ico('external',14)}</a>`
 }).join('');
 reader.innerHTML=`<div class="docbar"><b>Acervo ${printId(j)}</b>${len>1?`<button class="act" data-slide="-1" aria-label="Anterior">${ico('prev')}</button>${k+1} / ${len}<button class="act" data-slide="1" aria-label="Próximo">${ico('next')}</button>`:''}${originals}<a class="act transbtn" href="Album/transcricoes/${j}.html${target?'#p'+target:''}" target="_blank" rel="noopener">Transcrição ${ico('external',14)}</a>
${closeBtn('Fechar documento')}</div>
 <div class="scan"><img src="Album/recortes/${src}" alt="${esc(desc)}" title="Ampliar ou reduzir" tabindex="0" role="button" data-zoom></div>
 <div class="caption"><b>${esc(title)}</b><p>${esc(desc)}</p><small>${esc(note)}${[254,255].includes(j)?' Use a busca do navegador no texto automático. Confira os nomes na página impressa.':''}</small></div>`;
 if(!reader.open)reader.showModal();
 reader.scrollTop=0
}
const smallPhone=matchMedia('(max-width: 1080px)');
function hintSearch(){query.placeholder=smallPhone.matches?'Nome ou cidade':'Buscar pessoa ou cidade'}
smallPhone.addEventListener('change',hintSearch);hintSearch();
function search(){
 const q=norm(query.value.trim());if(!q){results.hidden=true;hits=[];return}
 const parts=q.split(/\s+/);selected=0;
 const matches=searchable.filter(([p,str])=>parts.every(t=>str.includes(t))).map(([p])=>p);
 const rank=p=>norm(p.n).startsWith(q)?0:parts.every(t=>norm(p.n).includes(t))?1:p.alias.some(a=>norm(a).includes(q))?2:3;
 hits=matches.sort((a,b)=>rank(a)-rank(b)).slice(0,60);
 results.innerHTML=hits.map((p,i)=>`<button data-person="${p.id}" class="hit ${i?'':'sel'}">${badge(p)}<span><b>${esc(p.n)}</b>${dot(p)}<small>${esc(role(p))} · ${esc(sub(p))}</small></span></button>`).join('')+(matches.length>hits.length?`<div class="nil">${matches.length} resultados. Digite mais letras para filtrar.</div>`:'')||'<p class="nil">Nenhuma pessoa encontrada. Tente um sobrenome ou outra cidade.</p>';
 results.hidden=false;results.scrollTop=0
}
query.oninput=query.onfocus=search;
query.onkeydown=e=>{
 if(e.key==='Escape'){results.hidden=true;query.blur();return}
 if(results.hidden||!hits.length)return;
 if(e.key==='Enter'){e.preventDefault();results.hidden=true;query.blur();locate(hits[selected].id)}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault();selected=(selected+(e.key==='ArrowUp'?-1:1)+hits.length)%hits.length;
 $$('.hit').forEach((b,i)=>b.classList.toggle('sel',i===selected));$('.hit.sel').scrollIntoView({block:'nearest'})
 }
};
function render(){
 const [page,id]=location.hash.slice(1).split('/');
 results.hidden=true;if(reader.open)reader.close();if(side.open)side.close();
 ramo=familyFromUrl();syncLinks();
 tab=Object.hasOwn(facets,page)?page:'arvore';root=P[+id]&&tab==='arvore'?+id:1;facet=id;
 $$('nav [data-tab]').forEach(b=>{const on=tab===b.dataset.tab;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 document.body.classList.remove('tree');
 stage=null;
 if(tab==='arvore'){
  const where=root;root=1;
  if(!inFamily(P[where])){setFamily(0);history.replaceState(null,"","#arvore/"+where)}
  if(where!==1)style='diagrama';if(sangue.has(where)&&P[where].g===null)setLine(false);
  showTree();
  if(where!==1){if(points.has(where))stage.focus(where);else person(where)}
 }else directory();
 window.scrollTo(0,0)
}
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
document.addEventListener('click',e=>{
 if(!e.target.closest('.search')||e.target.closest('.hit'))results.hidden=true;
 if(e.target===reader||e.target===side){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();return}
 const b=e.target.closest('button,[data-zoom]');if(!b)return;
 const a=b.dataset;
 if('close' in a)b.closest('dialog').close();
 if('return' in a)person(prevPanel.pop(),true);
 if('family' in a){
   if(ramo!==+a.family){setFamily(+a.family);focusId=1;camera=null;modeOfView='start';showTree();$('[data-family="'+a.family+'"]').focus({preventScroll:true})}
   return
 }
 if(b.id==='directOnly'){toggleLine();return}
 if(a.person){if(b.matches('.hit'))locate(+a.person);else person(+a.person)}
 if(a.focus||a.locate)locate(+(a.focus||a.locate));
 if(a.mode&&a.mode!==style){style=a.mode;showTree();window.scrollTo(0,0)}
 if(a.fold){expanded.has(a.fold)?expanded.delete(a.fold):expanded.add(a.fold);outline()}
 if(a.page)go(a.page);
 if(a.doc)read(+a.doc,a.autograph?D[+a.doc][2].findIndex(v=>v[0]==="assinatura-"+a.autograph+".jpg"):which(+a.doc,current));
 if(a.slide)read(readState[0],readState[1]+Number(a.slide));
 if('zoom' in a)b.parentElement.classList.toggle('zoom')
});
document.addEventListener('keydown',e=>{
 if(reader.open){
 if(e.target.hasAttribute('data-zoom')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();read(readState[0],readState[1]+(e.key==='ArrowLeft'?-1:1))}
 }else if(!side.open&&e.key==='/'&&e.target!==query&&!e.ctrlKey&&!e.metaKey){e.preventDefault();query.focus();query.select()}
});
const lowHeight=matchMedia('(max-height:500px)');
lowHeight.addEventListener('change',()=>{if(stage){camera=null;showTree()}});
let phone7=matchMedia('(max-width:700px), (max-height:790px)').matches;let pending;
window.onresize=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{const small=matchMedia('(max-width:700px), (max-height:790px)').matches;if(small!==phone7&&stage){phone7=small;miniClosed=small;showTree()}else{phone7=small;stage?.resize()}})};
document.addEventListener('keydown',e=>{
 if(!stage||side.open||reader.open||e.target===query||e.metaKey||e.ctrlKey||e.altKey)return;
 const key=e.key;
 if(key==='+'||key==='=')stage.zoomBy(1.25);
 else if(key==='-')stage.zoomBy(.8);
 else if(key==='0')stage.fitAll();
 else if(key==='Home')stage.reset();
 else if(key.startsWith('Arrow')){const a=key.slice(5);stage.move(a==='Right'?-120:a==='Left'?120:0,a==='Down'?-120:a==='Up'?120:0)}
 else return;e.preventDefault()
});
document.addEventListener('click',e=>{if(e.target.closest('a[href="#arvore/1"]')){e.preventDefault();style='diagrama';history.replaceState(null,'','#arvore/1');if(!stage)render();stage?.reset(true)}});
window.onhashchange=render;
render();
