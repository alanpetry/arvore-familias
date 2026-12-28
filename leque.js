'use strict';
const $=id=>document.getElementById(id),{p:P,d:D}=window.dadosFamilia,
 all=Object.values(P).filter(p=>p.l),e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 icons={
  search:'M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0M16 16l5 5',
  book:'M12 6q-5-4-10-2v15q5-2 10 2q5-4 10-2V4q-5-2-10 2v15',
  paper:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
  tree:'M2 10h6v4H2zM16 3h6v5h-6zM16 16h6v5h-6zM8 12h4M16 5.5h-4v13h4',
  close:'M5 5l14 14M5 19L19 5',down:'M6 9l6 6 6-6',back:'M19 12H4M11 5l-7 7 7 7',next:'M9 6l6 6-6 6',ext:'M6 18 18 6M7 6h11v11',
  home:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',plus:'M5 12H19M12 5V19',minus:'M5 12h14',fit:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
  fan:'M2 16a10 10 0 1 1 20 0l-6-1a4 4 0 1 0-8 0zM12 4v6M4.4 7.5l4.5 4M19.6 7.5l-4.5 4M12 14v.1',
  branch:'M3 15a9 9 0 1 1 18 0l-9-2zM12 13V4M5 7l7 6 7-6',
  check:'M22 12a10 10 0 1 1-10-10 10 10 0 0 1 10 10M12 7v6M12 16.6v.1',
  date:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M8 14h1M12 14h1M16 14h1M8 17h1M12 17h1',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  rings:'M14 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M22 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
  focus:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v5M12 18v5M1 12h5M18 12h5M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  people:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20v-1a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v1M17 4q6 4 0 8M19 15q4 2 3 5'
 };
const ic=(key,size=17)=>'<svg width="'+size+'" height="'+size+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=ic(i.dataset.i));
const revisar=p=>p.rev||p.tentative;
const flags={'Brasil':'🇧🇷','Alemanha':'🇩🇪','Itália':'🇮🇹','Bélgica':'🇧🇪','Estados Unidos':'🇺🇸','Países Baixos':'🇳🇱','Prússia':'<svg width="21" height="14" viewBox="0 0 30 20"><path fill="#fff" stroke="#ddd" d="M0 0H30V20H0Z"/><path fill="#20242a" d="M0 0H30V3H0ZM0 17H30V20H0ZM14 6L13 5L16 4L17 8L22 5L21 10L18 12L20 14L16 13L15 16L13 13L10 14L12 12L9 10L8 5L14 8Z"/></svg>'};
const nations=p=>[...new Set(p.events.map(x=>x[2]?.split(', ').at(-1)).filter(x=>flags[x]))].map(x=>'<span title="'+e(x)+'" aria-label="'+e(x)+'" role="img">'+flags[x]+'</span>').join('');
const year=x=>x?.match(/\d{4}/)?.[0]||'',years=p=>{
 let a=year(p.birth),b=year(p.death);
 if(a&&/cerca|aprox/i.test(p.birth))a='c. '+a;
 if(b&&/antes/i.test(p.death))b='ant. '+b;
 return a&&b?a+' – '+b:a?'✳ '+a:b?'† '+b:''
};
const role=p=>p.rel;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const uniq=arr=>[...new Set(arr.filter(Boolean))];
const view=$('view'),fan=$('fan'),reader=$('reader'),tip=$('tip');
let root=1,selected=1,limit=6,mode='ramo',historyList=[],nodes=[],ids=new Set(),gap=null;
let zoom=1,dx=0,dy=0,unit=1,originX=0,originY=0,spanX=0,spanY=0;
const color=['#277b71','#6386aa','#d79b48','#bc6250'],ink=['#133e38','#243e5b','#684111','#692e25'];
const DEG=Math.PI/180,wide=112,rad=[79,167,260,358,464,577,695,820];
const xy=(r,t)=>[+(r*Math.sin(t*DEG)).toFixed(3),+(-r*Math.cos(t*DEG)).toFixed(3)];
const arc=(r,a,b)=>'M'+xy(r,a)+'A'+r+','+r+' 0 '+(Math.abs(b-a)>180?1:0)+' '+(b>a?1:0)+' '+xy(r,b);
const wedge=(r,R,a,b)=>arc(R,a,b)+'L'+xy(r,b)+'A'+r+','+r+' 0 0 0 '+xy(r,a)+'Z';
const shade=(hex,k)=>'rgb('+[1,3,5].map(j=>Math.round(255+(parseInt(hex.slice(j,j+2),16)-255)*k)).join(',')+')';
const ctx=document.createElement('canvas').getContext('2d'),serif='Georgia, "Times New Roman", serif';
function measure(s,size){ctx.font=size+'px '+serif;return ctx.measureText(s).width}
function lines(s,w,cap){
 const words=s.split(' ');let best=[s],fit=measure(s,cap);
 if(fit<w*.9||words.length===1)return [best,Math.min(cap,w*cap/fit)];
 for(let j=1;j<words.length;j++){
  const pair=[words.slice(0,j).join(' '),words.slice(j).join(' ')],score=Math.max(...pair.map(t=>measure(t,cap)));
  if(score<fit){best=pair;fit=score}
 }
 return [best,Math.min(cap,w*cap/fit)]
}
function radialText(n){
 let {p,r,R,t,a,b,key}=n,mid=(r+R)/2-(revisar(p)?3:0);
 const w=R-r-(revisar(p)?23:15),h=(r+6)*(b-a)*DEG-8,angle=t<0?t+90:t-90;
 const [text,fs]=lines(p.n,w,Math.min(n.g===3?17.9:16.9,h*.344)),dates=years(p);
 let sz=Math.min(fs,h/(text.length*1.1+(dates?.85:0))),lh=sz*1.08;
 let y=-(text.length-1)*lh/2-(dates?sz*.52:0);
 let out=text.map((txt,i)=>'<text y="'+(y+i*lh)+'" font-size="'+sz+'">'+e(txt)+'</text>').join('');
 if(dates)out+='<text class="dates" font-size="'+Math.min(sz*.82,13.7,w/Math.max(1,measure(dates,1))*.81)+'" y="'+(y+(text.length-1)*lh+1.22*sz)+'">'+e(dates)+'</text>';
 return '<g transform="translate('+xy(mid,t)+') rotate('+angle+')">'+out+'</g>'
}
function curved(n){
 const {p,g,r,R,a,b,t,key}=n,mid=(R+r)/2,h=years(p),cap=g===1?22.5:20.2;
 return [[p.n,h?mid+7:mid-6,cap],[h,mid-19,15]].map(([v,rr,size],i)=>{
  if(!v)return '';
  let id='t'+key+'L'+i,f=Math.min(size,(b-a)*DEG*rr*.87*size/measure(v,size));
  return '<path id="'+id+'" d="'+arc(rr,a,b)+'" fill="none"/><text class="'+(i?'dates':'name')+'" font-size="'+f+'"><textPath href="#'+id+'" startOffset="50%">'+e(v)+'</textPath></text>'
 }).join('')
}
function palette(n){
 if(!n.p)return ['url(#empty)','#817864'];
 const {p,g,branch,ix}=n;
 if(mode==='docs'){
  const count=p.docs.length;
  return count?[shade('#247368',count>3?.72:count>1?.48:.28),'#113b35']:p.hint.length?['#f5e2bf','#644318']:['#ebece8','#646c65']
 }
 if(mode==='review'){
  return revisar(p)?['#f0bf94','#61371b']:p.pa.includes(0)?['#f5e5b7','#644619']:['#e4ece6','#384b42']
 }
 const k=[0,.47,.43,.345,.28,.225,.18,.16][g]+(ix%2?.023:-.023);
 return [shade(g===1?['#3c827c','#ce7750'][ix]:color[branch],k),g===1?['#102f2c','#592b20'][ix]:ink[branch]]
}
function collect(){
 nodes=[];ids=new Set([root]);
 function step(p,g,a,b,key,ix){
  if(g>=limit)return;
  p.pa.forEach((id,k)=>{
   let a0=k?(a+b)/2:a,b0=k?b:(a+b)/2;
   const n={p:P[id],id,child:p.id,k,g,a:a0,b:b0,t:(a0+b0)/2,key:key+k,r:rad[g-1],R:rad[g],ix:ix*2+k,branch:Math.floor((a0+wide)*2/wide+.0001)};
   nodes.push(n);
   if(id){ids.add(id);step(P[id],g+1,a0,b0,n.key,n.ix)}
  })
 }
 step(P[root],1,-wide,wide,'',0)
}
function sector(n){
 const {p,a,b,r,R,g,t,key,id,k,child}=n,[bg,fg]=palette(n);
 let label,content='';
 if(p){
  label=p.n+' · '+years(p);
  content=g<=2?curved(n):radialText(n);
  if(revisar(p)&&mode==='ramo')content+='<circle cx="'+xy(R-6,t)[0]+'" cy="'+xy(R-6,t)[1]+'" r="'+(g>5?1.8:3.1)+'" fill="#9e6429" stroke="#fffdf4" stroke-width=".8"/>';
 }else{
  label=(k?'Mãe':'Pai')+' de '+P[child].n+' a identificar';
  content=g===1?curved({...n,p:{n:k?'Mãe a identificar':'Pai a identificar'}}):'<text class="missing" transform="translate('+xy((r+R)/2,t)+')" font-size="'+Math.min(23,r*(b-a)*DEG*.55)+'">?</text>';
 }
 return '<g class="slice'+(!id?' unknown':'')+'" data-key="'+key+'" data-node="'+id+'" tabindex="0" role="button" aria-label="'+e(label)+'" fill="'+fg+'"><path class="cell" d="'+wedge(r,R,a,b)+'" fill="'+bg+'"/>'+content+'</g>'
}
function center(){
 const p=P[root],[rows,sz]=lines(p.n,116,22.5),dt=years(p);
 const y=-(rows.length-1)*sz*.52+(dt?0:8);
 return '<g class="slice core" tabindex="0" data-key="" role="button" aria-label="'+e(p.n)+'" data-node="'+root+'" fill="#fffcf3"><circle r="76" fill="#163f37" class="cell"/><circle r="69" fill="none" stroke="#c4b58c" stroke-width=".95"/><path d="M-19 -39h13m6-4 4 4-4 4-4-4zM6 -39h13" fill="#e8d6ad" stroke="#e8d6ad" stroke-width=".9"/>'+rows.map((s,i)=>'<text font-size="'+sz+'" y="'+(y+i*sz*1.08-4)+'">'+e(s)+'</text>').join('')+(dt?'<text class="dates" font-size="13.5" y="35">'+e(dt)+'</text>':'')+'</g>'
}
function shown(){return Math.max(2,...nodes.map(n=>n.g))}
function rim(){
 const R=rad[shown()];
 const grandparents=P[root].pa.flatMap(i=>P[i]?P[i].pa:[0,0]),titles=root===1?['Petry','Falk','Dassi','Anselmini']:grandparents.map(i=>i?P[i].n.split(' ').at(-1):'');
 let out='';
 for(let j=0;j<4;j++){
  let a=-wide+j*wide/2+1,b=a+wide/2-2,t=(a+b)/2,rr=R+22,c=mode==='ramo'?ink[j]:'#68786e';
  if(!titles[j])continue;
  let title=titles[j].toLocaleUpperCase('pt-BR'),gap=(measure(title,15.8)+title.length*3.6+28)/(2*DEG*rr);
  out+='<g fill="'+c+'" aria-hidden="true"><path d="'+arc(rr-1,a,t-gap)+arc(rr-1,t+gap,b)+'" fill="none" stroke="'+c+'" opacity=".49" stroke-width="1.15"/><path id="rim'+j+'" d="'+arc(rr-6,a,b)+'" fill="none"/><text class="rim" font-size="14.8"><textPath href="#rim'+j+'" startOffset="50%">'+e(title)+'</textPath></text>'+[a,b].map(z=>'<circle cx="'+xy(rr-1,z)[0]+'" cy="'+xy(rr-1,z)[1]+'" r="2.3"/>').join('')+'</g>'
 }
 return out
}
function draw(){
 collect();
 let guide='';
 for(let g=1;g<=shown();g++)guide+='<path d="'+arc(rad[g],-wide,wide)+'" stroke="#dedbd1" stroke-width="1" stroke-dasharray="2 5" fill="none"/>';
 fan.innerHTML='<defs><pattern id="empty" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(36)"><rect width="8" height="8" fill="#f6f3ea"/><path stroke="#e3ddcd" stroke-width="2" d="M0 0V8"/></pattern></defs><g id="world">'+guide+nodes.map(sector).join('')+rim()+center()+'</g>';
 const legend={ramo:[['dot','Em revisão'],['hat','A identificar']],docs:[['d4','4 ou mais'],['d2','2 a 3'],['d1','1 documento'],['dc','Contexto'],['d0','Sem anexo']],review:[['rev','Revisar'],['lack','Falta pai ou mãe'],['hat','A identificar']]}[mode];
 $('legend').innerHTML=legend.map(([c,s])=>'<span><i class="'+c+'"></i>'+s+'</span>').join('');
 $('depth').value=limit;
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 mark();resize()
}
function mark(key){
 const keys=key===undefined?nodes.filter(n=>n.id===selected||(!n.id&&gap===n.key)).map(n=>n.key):[key];
 fan.querySelectorAll('.slice').forEach(g=>{
  const k=g.dataset.key;
  g.classList.toggle('selected',g.dataset.node==selected&&gap===null||gap!==null&&gap===k);
  g.classList.toggle('route',!!k&&keys.some(v=>v.startsWith(k)&&k!==v));
 })
}
const initials=p=>{const n=p.n.split(' ');return e(n[0][0]+(n.length>1?n.at(-1)[0]:''))};
const who=i=>'<button class="linkname" data-person="'+i+'">'+e(P[i].n)+'</button>';
function family(p){
 const row=i=>'<button class="relation'+(i===p.id?' current':'')+'" data-person="'+i+'"><span>'+e(P[i].n)+'</span><small>'+e(year(P[i].birth))+'</small>'+ic('next',13)+'</button>';
 let html='';
 if(p.pa.some(Boolean)){
  html+='<div class="sub">Pais</div><div class="parents">'+p.pa.map((i,k)=>i?who(i):'<em>'+(k?'Mãe':'Pai')+' a identificar</em>').join('<span class="wedding" aria-label="Casal">'+ic('rings',23)+'</span>')+'</div>';
 }
 if(p.sib.length){
  const sibs=uniq(p.pa.flatMap(id=>P[id]?.ch||[]).concat(p.id,p.sib)).filter(i=>i===p.id||p.sib.includes(i));
  html+='<div class="sub">'+e(p.n.split(' ')[0])+' e '+(p.sib.length===1?(P[p.sib[0]].sx==='F'?'irmã':'irmão'):p.sib.length+' irmãos')+'</div><div class="kin">'+sibs.map(row).join('')+'</div>';
 }
 if(p.sp.length){
  html+='<div class="sub">'+(p.sp.length>1?'Uniões':e(p.unionLabel||'União'))+'</div>'+p.sp.map(i=>'<div class="couple"><span class="wedding">'+ic('rings',22)+'</span>'+who(i)+'</div>').join('')
 }
 if(p.ch.length)html+='<div class="sub">'+(p.ch.length>1?'Filhos · '+p.ch.length:P[p.ch[0]].sx==='F'?'Filha':'Filho')+'</div><div class="kin">'+p.ch.map(row).join('')+'</div>';
 return html?'<section class="block"><h2>Família</h2>'+html+'</section>':''
}
function docRow(j,context=false){
 const [title,,imgs]=D[j];
 return '<button class="docrow" data-doc="'+j+'"><img loading="lazy" alt="" src="Album/recortes/'+encodeURIComponent(imgs[0][0])+'"><span><small>'+(context?'Contexto':'Documento')+' · '+String(j).padStart(3,'0')+'</small>'+e(title)+'</span>'+ic('next',15)+'</button>'
}
function details(){
 const p=P[selected],slot=nodes.find(n=>n.key===gap),siblings=p.sib.length;
 $('prev').hidden=!historyList.length;
 $('gotoAlan').hidden=selected===1&&root===1&&!gap;
 let h='<div class="overline"><span>'+e(role(p))+'</span><div class="flags">'+nations(p)+'</div></div><h1>'+e(p.n)+'</h1>';
 const count=nodes.filter(n=>n.id===selected).length;
 if(count>1)h+='<div class="repeat">A mesma pessoa aparece em '+count+' caminhos neste leque.</div>';
 if(p.id===root&&!p.pa.some(Boolean))h+='<div class="repeat">Os pais ainda não foram identificados.</div>';
 const dates=p.birth||p.death?e(p.birth||'')+(p.death?(p.birth?' &nbsp;–&nbsp; ':'† ')+e(p.death):''):'';
 if(dates)h+='<div class="line">'+ic('date',16)+'<span>'+dates+'</span></div>';
 if(p.city)h+='<div class="line" title="'+e(p.locType)+'">'+ic('pin',16)+'<span>'+e(p.city)+'</span></div>';
 if(slot)h+='<div class="note"><b>'+(slot.k?'Mãe':'Pai')+' de '+e(p.n)+' a identificar</b>Este vínculo ainda está em aberto.</div>';
 if(revisar(p))h+='<div class="status">'+ic('check',14)+(p.tentative?'Hipótese em revisão':'Dados em revisão')+'</div>';
 if(p.photo)h+='<a class="foto" href="Album/retratos/'+p.id+'.jpg"><img src="Album/retratos/'+p.id+'.jpg" alt="'+e(p.n)+'"></a>';
 if(p.autograph)h+='<a class="assinatura" href="Album/originais/'+D[p.autograph[0]][3][0]+'">Assinatura · '+e(p.autograph[1])+'<img src="Album/assinaturas/'+p.id+'.jpg" alt="Assinatura de '+e(p.n)+'"></a>';
 h+='<p class="bio">'+e(p.bio)+'</p>';
 h+='<div class="actions">'+(siblings?'<button class="seeKin" data-act="kin">'+ic("people",16)+siblings+' '+(siblings===1?(P[p.sib[0]].sx==="F"?"irmã":"irmão"):"irmãos")+'</button>':'')+(p.id!==root?'<button class="prime" data-center="'+selected+'">'+ic('focus',15)+'Centralizar</button>':'')+'<a href="Album/pessoas/'+String(selected).padStart(4,'0')+'.html" target="_blank" rel="noopener">Ficha completa '+ic('ext',14)+'</a></div>';
 h+=family(p);
 if(p.q)h+='<section class="block"><h2>Em revisão</h2><div class="note"><b>'+e(p.q[0])+'</b>'+e(p.q[1])+' '+e(p.q[2])+'</div></section>';
 if(p.docs.length||p.hint.length)h+='<section class="block"><h2>Acervo</h2>'+p.docs.map(j=>docRow(j)).join('')+p.hint.filter(j=>!p.docs.includes(j)).map(j=>docRow(j,true)).join('')+'</section>';
 if(p.events.length>1)h+='<section class="block"><h2>Datas e lugares</h2><div class="events">'+p.events.map(([name,date,place,j])=>'<div><b>'+e(name)+'</b>'+[e(date),e(place)].filter(Boolean).join(' · ')+(D[j]?'<button class="ref" data-doc="'+j+'">Ver documento '+e(j)+'</button>':'')+'</div>').join('')+'</div></section>';
 if(p.via.length>1)h+='<section class="block"><h2>Caminho na árvore</h2><div class="trail">'+p.via.map(who).join(ic('next',13))+'</div></section>';
 reader.innerHTML=h;reader.scrollTop=0;
 const slug=({4:'petry',5:'falk',6:'dassi',7:'anselmini'})[root===1?0:P[root].via[2]];
 const query=slug?'?familia='+slug:'';
 document.querySelector('.original').href='index.html'+query+'#arvore/'+selected;
 document.querySelectorAll('[data-area]').forEach(a=>a.href='index.html'+query+'#'+a.dataset.area);
 document.querySelector('[aria-current="page"]').href='leque.html'+query;
}
let activeDoc=0,clipIndex=0;
function showDoc(j,k=0){
 const [title,desc,clips,files]=D[j];activeDoc=j;clipIndex=(k+clips.length)%clips.length;
 const [src,legend]=clips[clipIndex];
 $('doctitle').innerHTML='<small>Acervo · '+String(j).padStart(3,'0')+'</small><h2>'+e(title)+'</h2>';
 $('page').innerHTML='<div class="docbtn">'+(clips.length>1?'<button aria-label="Recorte anterior" data-act="before">'+ic('back')+'</button><span>'+(clipIndex+1)+' / '+clips.length+'</span><button aria-label="Próximo recorte" data-act="after">'+ic('back')+'</button>':'')+'<a target="_blank" rel="noopener" href="Album/originais/'+encodeURIComponent(files[0])+'">Original '+ic('ext',15)+'</a><a target="_blank" rel="noopener" href="Album/transcricoes/'+j+'.html">Transcrição '+ic('ext',15)+'</a></div><div id="photo"><img data-act="big" src="Album/recortes/'+encodeURIComponent(src)+'" alt="'+e(legend)+'"></div><p>'+e(legend||desc)+'</p>';
 if(!$('doc').open)$('doc').showModal()
}
const searchInfo=new Map(all.map(p=>[p.id,norm([p.n,...p.alias,p.city,...p.events.map(v=>v[2]),year(p.birth),year(p.death)].join(' '))]));
let kind='all';
function results(){
 let q=norm($('query').value).trim(),terms=q.split(/\s+/);
 let hits=all.filter(p=>(kind==='all'||kind==='anc'&&p.g!==null||kind==='other'&&p.g===null||kind==='todo'&&(revisar(p)||p.g!==null&&p.pa.includes(0)))&&terms.every(t=>searchInfo.get(p.id).includes(t)));
 const rank=p=>q?(norm(p.n)===q?-2:norm(p.n).startsWith(q)?-1:0):0;
 hits.sort((a,b)=>rank(a)-rank(b)||(a.g??99)-(b.g??99)||a.n.localeCompare(b.n,'pt-BR'));
 $('counter').textContent=hits.length===1?'1 pessoa':hits.length+' pessoas';
 $('results').innerHTML=hits.map(p=>'<button data-person="'+p.id+'"><i>'+initials(p)+'</i><span>'+e(p.n)+'<small>'+[role(p),years(p),p.city].filter(Boolean).map(e).join(' · ')+'</small></span>'+ic('next')+'</button>').join('')||'<p>Nenhuma pessoa encontrada.</p>';
 $('results').scrollTop=0;
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind))
}
function remember(){
 historyList.push({root,selected,gap,limit,zoom,dx,dy});
 if(historyList.length>150)historyList.shift()
}
function navigate(id,centered=false,blank=null){
 if(!P[id])return;
 let was=root;
 if(id!==selected||blank!==gap||centered&&id!==root)remember();
 selected=id;gap=blank;
 if(centered)root=id;
 else if(!ids.has(id)){
  const p=P[id];
  if(p.g!=null){root=p.via[Math.max(0,p.via.length-Math.min(4,limit))];collect();if(!ids.has(id))root=id}
  else root=id
 }
 if(root!==was){gap=null;zoom=1;dx=dy=0;draw()}else mark();
 details();tip.hidden=true
}
function jumpBack(){
 if(!historyList.length)return;
 const h=historyList.pop();({root,selected,gap,limit,zoom,dx,dy}=h);draw();details()
}
function home(){
 if(root!==1||selected!==1||gap)remember();
 root=selected=1;gap=null;zoom=1;dx=dy=0;draw();details()
}
function resize(){
 const R=rad[shown()]+35,w=view.clientWidth,h=view.clientHeight;
 const mobile=matchMedia('(max-width:850px) and (min-height:551px)').matches;
 const top=mobile?40:16,base=mobile?57:73;
 unit=Math.max(.02,Math.min((w-18)/(2*R),(h-top-base)/(R*1.38)));
 spanX=unit*R;spanY=spanX*.38;
 originX=w/2;originY=top+(h-top-base)/2+spanX*.31;
 transform()
}
function transform(){
 dx=Math.max(-originX-spanX*zoom+65,Math.min(view.clientWidth-originX+spanX*zoom-65,dx));
 dy=Math.max(-originY-spanY*zoom+55,Math.min(view.clientHeight-originY+spanX*zoom-55,dy));
 $('world').setAttribute('transform','translate('+(originX+dx)+' '+(originY+dy)+') scale('+(unit*zoom)+')');
 $('percent').textContent=Math.round(zoom*100)+'%';tip.hidden=true;
 $('legend').hidden=zoom>1.06||Math.abs(dx)>25||Math.abs(dy)>25
}
function scale(f,x,y){
 let z=Math.min(10,Math.max(.62,zoom*f));
 x=x??view.clientWidth/2;y=y??view.clientHeight/2;
 dx=x-originX-(x-originX-dx)*z/zoom;dy=y-originY-(y-originY-dy)*z/zoom;zoom=z;transform()
}
function fit(){zoom=1;dx=dy=0;transform()}
function tooltip(el,ev){
 const key=el.dataset.key,n=nodes.find(n=>n.key===key),p=P[el.dataset.node];
 mark(key);
 tip.innerHTML=p?'<b>'+e(p.n)+'</b><small>'+[role(p),years(p),revisar(p)?'Em revisão':''].filter(Boolean).map(e).join(' · ')+'</small>'+(p.city?'<div>'+e(p.city)+'</div>':'')+'<small>'+[p.sib.length===1?'1 '+(P[p.sib[0]].sx==='M'?'irmão':'irmã'):p.sib.length?p.sib.length+' irmãos':'',p.docs.length?p.docs.length+(p.docs.length===1?' documento':' documentos'):''].filter(Boolean).join(' · ')+'</small>':'<b>'+(n.k?'Mãe':'Pai')+' de '+e(P[n.child].n)+'</b>A identificar';
 tip.hidden=false;
 const r=view.getBoundingClientRect(),x=ev.clientX-r.x,y=ev.clientY-r.y;
 tip.style.left=Math.max(5,Math.min(x+16,r.width-tip.offsetWidth-6))+'px';
 tip.style.top=(y+tip.offsetHeight+19>r.height?y-tip.offsetHeight-12:y+16)+'px'
}
function pick(el){
 if(!el)return;
 const n=nodes.find(n=>n.key===el.dataset.key);
 if(n&&!n.id)navigate(n.child,false,n.key);else navigate(+el.dataset.node)
}
let pointers=new Map(),drag=false,dist=0,down=null;
const pinch=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
view.addEventListener('pointerdown',ev=>{
 if(ev.button!==0)return;
 tip.hidden=true;
 if(!pointers.size){drag=false;down={x:ev.clientX,y:ev.clientY,el:ev.target.closest('.slice')}}
 pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
 view.setPointerCapture(ev.pointerId);
 if(pointers.size>1){drag=true;dist=pinch()}
});
view.addEventListener('pointermove',ev=>{
 const x=ev.clientX,y=ev.clientY,pt=pointers.get(ev.pointerId);
 if(!pt){
  if(ev.pointerType!=='mouse')return;
  const el=ev.target.closest('.slice');
  if(el)tooltip(el,ev);else if(!tip.hidden){tip.hidden=true;mark()}return
 }
 const mx=x-pt.x,my=y-pt.y;pt.x=x;pt.y=y;
 if(Math.hypot(x-down.x,y-down.y)>4)drag=true;
 if(!drag)return;
 if(pointers.size===2){
  const [a,b]=[...pointers.values()],d=pinch(),r=view.getBoundingClientRect();
  if(dist>0)scale(d/dist,(a.x+b.x)/2-r.x,(a.y+b.y)/2-r.y);dist=d;
 }else{dx+=mx;dy+=my;transform()}
});
function endPan(ev){
 if(!pointers.delete(ev.pointerId))return;
 if(!pointers.size&&ev.type==='pointerup'&&!drag)pick(down.el)
}
['pointerup','pointercancel','lostpointercapture'].forEach(t=>view.addEventListener(t,endPan));
view.addEventListener('pointerleave',()=>{tip.hidden=true;mark()});
view.addEventListener('wheel',ev=>{ev.preventDefault();const r=view.getBoundingClientRect();scale(Math.exp(-Math.max(-180,Math.min(180,ev.deltaY))*(ev.ctrlKey?.012:.002)),ev.clientX-r.x,ev.clientY-r.y)},{passive:false});
view.addEventListener('keydown',ev=>{
 const el=ev.target.closest('.slice');if(!el)return;
 if(['Enter',' '].includes(ev.key)){ev.preventDefault();pick(el)}
});
$('depth').onchange=ev=>{remember();limit=+ev.target.value;gap=null;zoom=1;dx=dy=0;collect();if(!ids.has(selected))selected=root;draw();details()};
$('query').oninput=results;
function search(){
 if($('doc').open)return;
 $('query').value='';kind='all';results();$('find').showModal();$('query').focus()
}
$('home').onclick=home;$('search').onclick=search;
document.addEventListener('click',ev=>{
 if(ev.target.matches('dialog')){const r=ev.target.getBoundingClientRect();if(ev.clientX<r.x||ev.clientX>r.right||ev.clientY<r.y||ev.clientY>r.bottom)ev.target.close();return}
 const b=ev.target.closest('button,[data-act]');if(!b)return;
 const {act,mode:m,center,person,doc,kind:k}=b.dataset;
 if(m){mode=m;draw()}
 if(k){kind=k;results()}
 if(person){$('find').close();navigate(+person)}
 if(center)navigate(+center,true);
 if(doc)showDoc(+doc);
 if(act==='home')home();
 if(act==='close')b.closest('dialog').close();
 if(act==='back')jumpBack();
 if(act==='kin'){
  const target=reader.querySelector('.kin').parentElement;
  target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 if(act==='fit')fit();
 if(act==='plus'||act==='minus')scale(act==='plus'?1.3:1/1.3);
 if(act==='before'||act==='after')showDoc(activeDoc,clipIndex+(act==='before'?-1:1));
 if(act==='big')$('photo').classList.toggle('big')
});
document.addEventListener('keydown',ev=>{
 if($('doc').open){if(['ArrowLeft','ArrowRight'].includes(ev.key))showDoc(activeDoc,clipIndex+(ev.key==='ArrowLeft'?-1:1));return}
 if($('find').open){
  if(ev.target===$('query')&&ev.key==='Enter'){ev.preventDefault();$('results').querySelector('button')?.click();return}
  if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
   ev.preventDefault();const cur=ev.target.closest('[data-person]');
   if(cur)(ev.key==='ArrowDown'?cur.nextElementSibling:cur.previousElementSibling)?.focus();
   else $('results').querySelector('button')?.focus()
  }return
 }
 if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'||ev.key==='/'){ev.preventDefault();search()}
 if(ev.key==='Escape'){if(zoom!==1||dx||dy)fit();else jumpBack()}
 if(!ev.metaKey&&!ev.ctrlKey&&['+','-','='].includes(ev.key))scale(ev.key==='-'?1/1.25:1.25)
});
if(!/Mac|iPhone|iPad/.test(navigator.platform))document.querySelector('kbd').textContent='Ctrl K';
if(innerWidth<600)limit=4;else if(innerWidth<1150)limit=5;
const at=({petry:4,falk:5,dassi:6,anselmini:7,anselimini:7})[new URLSearchParams(location.search).get('familia')];
if(Number.isInteger(at))root=selected=at;
draw();details();new ResizeObserver(resize).observe(view)
