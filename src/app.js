{
/* ---------- 資料 ---------- */
const SHEET_ID='1UW1SsZ180j8JJzsxM9fa47tXQfOjPU1Q25y4lFfQm8w';
const GIDS={P:'1775509400',Z:'854737221',M:'681321451'};
const NOW=new Date(),CUR_Y=NOW.getFullYear();
const CATN={P:'定焦 AF',Z:'變焦 AF',M:'手動鏡'};
const ZTYPE={1:'超廣角變焦',2:'廣角變焦',3:'標準變焦',4:'大範圍標準',5:'望遠變焦',6:'旅遊鏡'};
const BC={Sony:'#ff5a1f',Sigma:'var(--sigma)',Tamron:'#16a34a',Samyang:'#eab308',Viltrox:'#2563eb',Zeiss:'#7c3aed',Laowa:'#0891b2',Sirui:'#db2777',Meike:'#65a30d','7Artisans':'#b45309',TTArtisan:'#c026d3',Voigtlander:'#0f766e'};
const col=b=>BC[b]||'#94a3b8';
const BANDS=[{k:'uw',n:'超廣角',d:'≤20mm',lo:0,hi:20},{k:'w',n:'廣角',d:'21–35mm',lo:21,hi:35},{k:'std',n:'標準',d:'36–70mm',lo:36,hi:70},{k:'mt',n:'中望遠',d:'71–135mm',lo:71,hi:135},{k:'t',n:'望遠',d:'超過 135mm',lo:136,hi:1e4}];
BANDS.forEach(b=>b.c=`var(--${b.k})`);
const AB=[{n:'f/1.4 以上',s:'≤1.4',lo:0,hi:1.4},{n:'f/1.6–2',s:'1.6–2',lo:1.41,hi:2},{n:'f/2.2–2.8',s:'2.2–2.8',lo:2.01,hi:2.8},{n:'f/3.5–4',s:'3.5–4',lo:2.81,hi:4},{n:'f/4.5 以下',s:'4.5+',lo:4.01,hi:99}];
const PB=[{n:'1 萬以下',lo:0,hi:10000},{n:'1–2 萬',lo:10000,hi:20000},{n:'2–3 萬',lo:20000,hi:30000},{n:'3–5 萬',lo:30000,hi:50000},{n:'5–8 萬',lo:50000,hi:80000},{n:'8 萬以上',lo:80000,hi:1e9}];
const WSTEPS=[200,300,400,500,600,800,1000,1300,1600,2000,3000,Infinity];
const SPECS=[['macro','微距（0.5x 以上）',it=>it.mag!=null&&it.mag>=.5],['ultra','✦ 超大光圈',it=>isUltra(it)]];
const FEATS=[['ois','防手震','震'],['ip','防塵滴','滴'],['ring','光圈環','環'],['btn','自訂鍵','鍵']];
const AGES=[['all','不限'],['12','近 12 個月'],['36','近 3 年']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{v=String(v??'').trim();if(!v||/^(x|—|-|–)$/i.test(v))return null;const m=v.replace(/,/g,'').match(/\d+(\.\d+)?/);return m?+m[0]:null};

function mk(cat,a,id){
  const model=String(a[2]||'').split(/[\r\n]/)[0].replace(/\s+/g,' ').trim();
  const fm=model.match(/^(\d+(?:\.\d+)?)\s*(?:[-–]\s*(\d+(?:\.\d+)?))?\s*mm/i);
  if(!fm)return null;
  const am=model.slice(fm[0].length).match(/\b([FT])\s?(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?/);
  const isM=cat==='M',fl=isM?'0000':String(a[9]||'0000');
  const dm=String(a[isM?9:10]||'').match(/(\d{4})\/(\d{1,2})/);
  const y=dm?+dm[1]:null,mo=dm?+dm[2]:null,fw=+fm[1];
  const it={id,cat,brand:String(a[0]||'').trim(),series:String(a[1]||'').trim(),model,fw,ft:fm[2]?+fm[2]:null,
    kind:am?am[1]:'F',aw:am?+am[2]:null,at:am&&am[3]?+am[3]:null,filter:num(a[3]),L:num(a[4]),D:num(a[5]),w:num(a[6]),close:num(a[7]),mag:num(a[8]),
    ois:fl[0]==='1',ip:fl[1]==='1',ring:fl[2]==='1',btn:fl[3]==='1',y,mo,ym:y?y*12+mo:0,
    age:y?(CUR_Y-y)*12+(NOW.getMonth()+1-mo):null,price:num(a[isM?10:11]),type:cat==='Z'?+a[12]||null:null};
  it.zoom=!!it.ft;it.af=cat!=='M';
  it.band=BANDS.findIndex(b=>fw<=b.hi);
  it.abi=it.aw==null?-1:AB.findIndex(b=>it.aw<=b.hi);
  it.key=it.brand+'|'+model;
  return it;
}
function build(src){const out=[];let i=0;for(const c of ['P','Z','M'])for(const a of src[c]){const r=mk(c,a,i);if(r){out.push(r);i++}}return out}
const pipe=t=>t.trim().split('\n').map(l=>l.split('|'));
let L=build({P:pipe(RAW_P),Z:pipe(RAW_Z),M:pipe(RAW_M)});
let srcLabel='資料快照 '+SNAP_DATE+'，取自原始試算表。';

/* ---------- 格式 ---------- */
const fF=it=>it.zoom?`${it.fw}–${it.ft}mm`:`${it.fw}mm`;
const fA=it=>it.aw==null?'—':(it.kind==='T'?'T':'f/')+it.aw+(it.at&&it.at!==it.aw?'–'+it.at:'');
const fW=v=>v==null?'—':v>=1000?(v/1000).toFixed(2).replace(/\.?0+$/,'')+'kg':v+'g';
const fP=v=>v==null?'—':'$'+v.toLocaleString('en-US');
const fD=it=>it.y?`${it.y}/${String(it.mo).padStart(2,'0')}`:'—';
const isNew=it=>it.age!=null&&it.age<=6;
const overlap=(it,b)=>(it.ft||it.fw)>=b.lo&&it.fw<=b.hi;
const wCol=w=>w<400?'#10b981':w<800?'#84cc16':w<1200?'#f59e0b':'#ef4444';
const apStyle=i=>['background:var(--acc);color:#fff','background:color-mix(in srgb,var(--acc) 62%,var(--card));color:#fff','background:color-mix(in srgb,var(--acc) 26%,var(--card));color:var(--ink)','background:color-mix(in srgb,var(--acc) 11%,var(--card));color:var(--acc)','background:var(--chip);color:var(--mut)'][i<0?4:i];
const bandPill=it=>{const b=BANDS[it.band];return `<span class="pill" style="background:color-mix(in srgb,${b.c} 15%,var(--card));color:${b.c}">${fF(it)}</span>`};
const isUltra=it=>it.aw!=null&&(it.zoom?Math.max(it.aw,it.at||0)<=2:it.aw<=1.2);
const apPill=it=>isUltra(it)?`<span class="pill ultra" title="${it.zoom?'f/2 以下超大光圈變焦':'f/1.2 以下超大光圈'}"><span>✦ ${fA(it)}</span></span>`:`<span class="pill" style="${apStyle(it.abi)}">${fA(it)}</span>`;
const subOf=it=>it.cat==='Z'&&it.type?ZTYPE[it.type]:CATN[it.cat];

/* ---------- 狀態 ---------- */
const S={cat:'all',q:'',band:null,ab:null,pb:null,wmax:11,feat:new Set(),spec:new Set(),age:'all',yr:null,brands:new Set(),sort:'focal',view:null,tsort:null,tdir:1,shown:60,viz:true};
const CMP=new Set();
try{const v=JSON.parse(localStorage.getItem('lensState2')||'{}');if(v.view)S.view=v.view;(v.cmp||[]).forEach(k=>CMP.add(k))}catch(e){}
if(!S.view)S.view=innerWidth<760?'card':'table';
const save=()=>{try{localStorage.setItem('lensState2',JSON.stringify({view:S.view,viz:S.viz,cmp:[...CMP]}))}catch(e){}};
const $=id=>document.getElementById(id);

function match(it){
  if(S.cat!=='all'&&it.cat!==S.cat)return false;
  if(S.q){const h=(it.brand+' '+it.series+' '+it.model+' '+subOf(it)).toLowerCase();if(!S.q.toLowerCase().split(/\s+/).every(t=>h.includes(t)))return false}
  if(S.band!=null&&!overlap(it,BANDS[S.band]))return false;
  if(S.ab!=null&&it.abi!==S.ab)return false;
  if(S.pb!=null){const b=PB[S.pb];if(it.price==null||it.price<=b.lo&&b.lo>0||it.price>b.hi)return false}
  if(S.wmax<11&&(it.w==null||it.w>WSTEPS[S.wmax]))return false;
  for(const f of S.feat)if(!it[f])return false;
  for(const f of S.spec)if(!SPECS.find(x=>x[0]===f)[2](it))return false;
  if(S.age!=='all'&&(it.age==null||it.age>+S.age))return false;
  if(S.yr!=null&&it.y!==S.yr)return false;
  if(S.brands.size&&!S.brands.has(it.brand))return false;
  return true;
}
const SORTS={
  focal:(a,b)=>a.fw-b.fw||(a.ft||a.fw)-(b.ft||b.fw)||(a.aw??99)-(b.aw??99)||a.brand.localeCompare(b.brand),
  new:(a,b)=>b.ym-a.ym,light:(a,b)=>(a.w??1e9)-(b.w??1e9),cheap:(a,b)=>(a.price??1e9)-(b.price??1e9),
  pricey:(a,b)=>(b.price??-1)-(a.price??-1),bright:(a,b)=>(a.aw??99)-(b.aw??99)||a.fw-b.fw,
  brand:(a,b)=>a.brand.localeCompare(b.brand)||a.fw-b.fw
};

/* ---------- 頂部數字 ---------- */
function kp(){
  const c=k=>L.filter(x=>x.cat===k).length;
  $('kp').innerHTML=[[L.length,'顆鏡頭'],[c('P'),'定焦 AF'],[c('Z'),'變焦 AF'],[c('M'),'手動鏡'],[new Set(L.map(x=>x.brand)).size,'個廠牌'],[L.filter(x=>x.y===CUR_Y).length,CUR_Y+' 年新鏡','hot']]
    .map(([v,t,h])=>`<span class="${h||''}"><b>${v}</b>${t}</span>`).join('');
  $('srcnote').textContent=srcLabel;
}

/* ---------- 圖表篩選 ---------- */
function charts(){
  const AF=L.filter(x=>x.af);
  // 年份
  const y0=Math.min(...AF.map(x=>x.y||CUR_Y)),ys=[];for(let y=y0;y<=CUR_Y;y++)ys.push(y);
  const by=ys.map(y=>({y,P:AF.filter(x=>x.y===y&&x.cat==='P').length,Z:AF.filter(x=>x.y===y&&x.cat==='Z').length}));
  const my=Math.max(...by.map(b=>b.P+b.Z));
  $('yearChart').classList.toggle('dim',S.yr!=null);
  $('yearChart').innerHTML=by.map(b=>`<button class="colb" data-y="${b.y}" aria-pressed="${S.yr===b.y}" title="${b.y}：定焦 ${b.P}、變焦 ${b.Z}"><b>${b.P+b.Z||''}</b><div class="st">${b.P?`<i style="height:${b.P/my*74}px;background:var(--acc)"></i>`:''}${b.Z?`<i style="height:${b.Z/my*74}px;background:var(--acc2)"></i>`:''}</div><span>${b.y}</span></button>`).join('');
  // 焦段×光圈
  const cnt=BANDS.map(b=>AB.map((a,j)=>AF.filter(x=>overlap(x,b)&&x.abi===j).length));
  const mh=Math.max(...cnt.flat());
  $('heat').innerHTML=`<span></span>${AB.map(a=>`<span class="h">${a.s}</span>`).join('')}`+BANDS.map((b,i)=>`<span class="r"><i style="background:${b.c}"></i>${b.n}</span>`+AB.map((a,j)=>{const n=cnt[i][j],p=n?14+Math.round(n/mh*76):0;return `<button data-b="${i}" data-a="${j}" aria-pressed="${S.band===i&&S.ab===j}" ${n?'':'disabled'} title="${b.n} ${a.n}：${n} 顆" style="background:${n?`color-mix(in srgb,${b.c} ${p}%,var(--card))`:'var(--chip)'};color:${p>48?'#fff':'var(--ink)'}">${n||''}</button>`}).join('')).join('');
  // 廠牌
  const bc={};AF.forEach(x=>{bc[x.brand]=bc[x.brand]||{P:0,Z:0};bc[x.brand][x.cat]++});
  const bs=Object.entries(bc).map(([b,v])=>[b,v,v.P+v.Z]).sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0])).slice(0,10);
  const mb=bs[0][2];
  $('brandChart').classList.toggle('dim',S.brands.size>0);
  $('brandChart').innerHTML=bs.map(([b,v,t])=>`<button class="hbb" data-v="${esc(b)}" aria-pressed="${S.brands.has(b)}"><span class="bn"><i style="background:${col(b)}"></i>${esc(b)}</span><div class="t" style="width:${Math.max(6,t/mb*100)}%">${v.P?`<i style="width:${v.P/t*100}%;background:${col(b)}"></i>`:''}${v.Z?`<i style="width:${v.Z/t*100}%;background:color-mix(in srgb,${col(b)} 40%,var(--card))"></i>`:''}</div><em>${t}</em></button>`).join('');
  // 價格
  const pc=PB.map(b=>AF.filter(x=>x.price!=null&&(x.price>b.lo||b.lo===0)&&x.price<=b.hi).length);
  const mp=Math.max(...pc);
  $('priceChart').classList.toggle('dim',S.pb!=null);
  $('priceChart').innerHTML=PB.map((b,i)=>`<button class="colb" data-p="${i}" aria-pressed="${S.pb===i}"><b>${pc[i]}</b><div class="st"><i style="height:${pc[i]/mp*74}px;background:linear-gradient(180deg,var(--acc),var(--acc2))"></i></div><span>${b.n}</span></button>`).join('');
}
$('yearChart').onclick=e=>{const b=e.target.closest('[data-y]');if(!b)return;const y=+b.dataset.y;S.yr=S.yr===y?null:y;refresh()};
$('heat').onclick=e=>{const b=e.target.closest('button[data-b]');if(!b)return;const i=+b.dataset.b,j=+b.dataset.a;if(S.band===i&&S.ab===j){S.band=null;S.ab=null}else{S.band=i;S.ab=j}refresh()};
$('brandChart').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;S.brands.has(v)?S.brands.delete(v):S.brands.add(v);refresh()};
$('priceChart').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const i=+b.dataset.p;S.pb=S.pb===i?null:i;refresh()};

/* ---------- 篩選面板 ---------- */
function chips(el,list,on,click){el.innerHTML=list.map(([v,t])=>`<button class="chip" data-v="${esc(v)}" aria-pressed="${on(v)}">${t}</button>`).join('');el.onclick=e=>{const b=e.target.closest('.chip');if(b)click(b.dataset.v)}}
function buildPanel(){
  chips($('fFocal'),BANDS.map((b,i)=>[i,`<i style="background:${b.c}"></i>${b.n} <em>${b.d}</em>`]),v=>S.band===+v,v=>{S.band=S.band===+v?null:+v;refresh()});
  chips($('fAp'),AB.map((a,i)=>[i,a.n]),v=>S.ab===+v,v=>{S.ab=S.ab===+v?null:+v;refresh()});
  chips($('fPrice'),PB.map((p,i)=>[i,p.n]),v=>S.pb===+v,v=>{S.pb=S.pb===+v?null:+v;refresh()});
  chips($('fFeat'),FEATS.map(f=>[f[0],f[1]]),v=>S.feat.has(v),v=>{S.feat.has(v)?S.feat.delete(v):S.feat.add(v);refresh()});
  chips($('fSpec'),SPECS.map(([k,t,fn])=>[k,`${t} <em>${L.filter(fn).length}</em>`]),v=>S.spec.has(v),v=>{S.spec.has(v)?S.spec.delete(v):S.spec.add(v);refresh()});
  chips($('fAge'),AGES,v=>S.age===v,v=>{S.age=v;refresh()});
  const cnt={};L.forEach(x=>cnt[x.brand]=(cnt[x.brand]||0)+1);
  chips($('fBrand'),Object.entries(cnt).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([b,n])=>[b,`<i style="background:${col(b)}"></i>${esc(b)} <em>${n}</em>`]),v=>S.brands.has(v),v=>{S.brands.has(v)?S.brands.delete(v):S.brands.add(v);refresh()});
}
function sync(){
  const set=(id,fn)=>$(id).querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',fn(b.dataset.v)));
  set('fFocal',v=>S.band===+v);set('fAp',v=>S.ab===+v);set('fPrice',v=>S.pb===+v);set('fFeat',v=>S.feat.has(v));set('fSpec',v=>S.spec.has(v));set('fAge',v=>S.age===v);set('fBrand',v=>S.brands.has(v));
  set('cat',v=>S.cat===v);set('view',v=>S.view===v);
  $('wout').textContent=S.wmax<11?'≤ '+fW(WSTEPS[S.wmax]):'不限';
  const tags=[];
  if(S.band!=null)tags.push([BANDS[S.band].n+' '+BANDS[S.band].d,()=>S.band=null]);
  if(S.ab!=null)tags.push(['光圈 '+AB[S.ab].n,()=>S.ab=null]);
  if(S.pb!=null)tags.push(['上市價 '+PB[S.pb].n,()=>S.pb=null]);
  if(S.yr!=null)tags.push([S.yr+' 年發表',()=>S.yr=null]);
  if(S.wmax<11)tags.push(['重量 ≤ '+fW(WSTEPS[S.wmax]),()=>{S.wmax=11;$('wmax').value=11}]);
  S.spec.forEach(f=>tags.push([SPECS.find(x=>x[0]===f)[1],()=>S.spec.delete(f)]));
  S.feat.forEach(f=>tags.push(['有'+FEATS.find(x=>x[0]===f)[1],()=>S.feat.delete(f)]));
  if(S.age!=='all')tags.push([AGES.find(a=>a[0]===S.age)[1]+'發表',()=>S.age='all']);
  S.brands.forEach(b=>tags.push([b,()=>S.brands.delete(b)]));
  TAGS=tags;
  $('act').innerHTML=`<span>符合 <b>${RES.length}</b> 顆</span>`+tags.map(([t],i)=>`<button class="tag" data-i="${i}" aria-label="移除 ${esc(t)}">${esc(t)}<span>✕</span></button>`).join('')+(tags.length||S.q||S.cat!=='all'?'<button class="linkbtn" id="reset">全部清除</button>':'');
  const n=tags.length;$('fcount').hidden=!n;$('fcount').textContent=n;
  $('viz').hidden=!S.viz;$('vtoggle').setAttribute('aria-expanded',S.viz);
}
let TAGS=[];
$('act').onclick=e=>{
  const t=e.target.closest('.tag');if(t){TAGS[+t.dataset.i][1]();refresh();return}
  if(e.target.id==='reset'){Object.assign(S,{cat:'all',q:'',band:null,ab:null,pb:null,wmax:11,age:'all',yr:null});S.feat.clear();S.spec.clear();S.brands.clear();$('q').value='';$('wmax').value=11;refresh()}
};
function seg(id,fn){$(id).onclick=e=>{const b=e.target.closest('button[data-v]');if(b)fn(b.dataset.v)}}
seg('cat',v=>{S.cat=v;refresh()});
seg('view',v=>{S.view=v;save();refresh(true)});
$('q').addEventListener('input',e=>{S.q=e.target.value.trim();refresh()});
$('sort').onchange=e=>{S.sort=e.target.value;S.tsort=null;refresh(true)};
$('wmax').oninput=e=>{S.wmax=+e.target.value;refresh()};
$('ftoggle').onclick=()=>{const o=$('panel').classList.toggle('open');$('ftoggle').setAttribute('aria-expanded',o)};
$('vtoggle').onclick=()=>{S.viz=!S.viz;save();sync()};

/* ---------- 列表 ---------- */
let RES=[];
const grouped=()=>!S.tsort&&S.sort==='focal';
const bar=(p,c)=>`<div class="bar"><i style="width:${Math.max(3,Math.min(100,p))}%;background:${c}"></i></div>`;
function feats(it){return it.af?`<div class="ft">${FEATS.map(([f,n,s])=>`<span class="${it[f]?'y':''}" title="${n}：${it[f]?'有':'無'}">${s}</span>`).join('')}</div>`:'<span class="mut">手動鏡</span>'}
function rowHTML(it,sep){
  const b=BANDS[it.band],c=col(it.brand);
  return `<tr class="${sep?'fsep':''}" style="--band:${b.c}">
  <td class="cb"><input type="checkbox" data-k="${esc(it.key)}" ${CMP.has(it.key)?'checked':''} aria-label="加入比較"></td>
  <td><div class="bn"><i style="background:${c}"></i>${esc(it.brand)}</div>${it.series?`<span class="sr" style="background:color-mix(in srgb,${c} 14%,var(--card));color:${c}">${esc(it.series)}</span>`:''}</td>
  <td><div class="mdl">${esc(it.model)}${isNew(it)?'<span class="new">NEW</span>':''}<small>${subOf(it)}</small></div></td>
  <td>${bandPill(it)}</td>
  <td>${apPill(it)}</td>
  <td class="num"><div class="mb"><b>${fW(it.w)}</b>${it.w!=null?bar(Math.sqrt(it.w/4000)*100,wCol(it.w)):''}</div></td>
  <td class="num"><div class="mb"><b>${it.L!=null?it.L+'mm':'—'}</b>${it.L!=null?bar(it.L/300*100,'var(--w)'):''}</div></td>
  <td class="num">${it.filter!=null?it.filter+'mm':'<span class="mut">無</span>'}</td>
  <td class="num">${it.close!=null?it.close+'cm':'—'}</td>
  <td class="num"><div class="mb"><b>${it.mag!=null&&it.mag>=.5?'<button type="button" class="mac" data-spec="macro" title="只看微距鏡">微距</button>':''}${it.mag!=null?it.mag.toFixed(2)+'x':'—'}</b>${it.mag!=null?bar(it.mag/1*100,'var(--acc2)'):''}</div></td>
  <td>${feats(it)}</td>
  <td class="num">${fD(it)}</td>
  <td class="num pr">${fP(it.price)}</td></tr>`;
}
const TLAB={brand:'廠牌',model:'型號',fw:'焦段',aw:'光圈',w:'重量',L:'長度',filter:'濾鏡',close:'最近對焦',mag:'倍率',feat:'功能數',ym:'發表時間',price:'上市價'};
const TDESC={brand:['A→Z','Z→A'],model:['A→Z','Z→A'],fw:['廣→望','望→廣'],aw:['大光圈優先','小光圈優先'],ym:['舊→新','新→舊'],feat:['少→多','多→少']};
const TFIRST={mag:-1,feat:-1,ym:-1};
const tval=(it,k)=>k==='feat'?(it.ois+it.ip+it.ring+it.btn):k==='ym'?(it.ym||null):it[k];
const TCOLS=[['','cb'],['廠牌','brand'],['型號','model'],['焦段','fw'],['光圈','aw'],['重量','w',1],['長度','L',1],['濾鏡','filter',1],['對焦','close',1],['倍率','mag',1],['震/滴/環/鍵','feat'],['發表','ym',1],['上市價','price',1]];
function tableHTML(){
  const th=TCOLS.map(([t,k,n])=>{if(k==='cb')return '<th data-k="cb"></th>';const on=S.tsort===k,lab=TLAB[k]||t;
    return `<th class="${n?'num':''}${on?' on':''}" data-k="${k}"${on?` aria-sort="${S.tdir>0?'ascending':'descending'}"`:''}><button type="button" class="thb" title="依${lab}排序">${t}<span class="si" aria-hidden="true">${on?(S.tdir>0?'▲':'▼'):'⇅'}</span></button></th>`}).join('');
  const k=S.tsort,hint=k?`<div class="thint on"><span>目前依 <b>${TLAB[k]}</b> ${TDESC[k]?TDESC[k][S.tdir>0?0:1]:(S.tdir>0?'由小到大':'由大到小')}排序。再點一次同欄位反向，第三次恢復焦段分組。</span><button type="button" class="linkbtn" id="tsreset">恢復焦段分組</button></div>`
    :`<div class="thint"><span>點任一欄位標題就能排序，再點一次反向。</span></div>`;
  let body='',pb=-1,pf=null;
  const g=grouped(),bc=g?BANDS.map(b=>RES.filter(x=>x.band===BANDS.indexOf(b)).length):null;
  for(const it of RES){
    if(g&&it.band!==pb){const b=BANDS[it.band];body+=`<tr class="grp" style="--band:${b.c}"><td colspan="${TCOLS.length}"><b>${b.n}</b>${b.d}・${bc[it.band]} 顆</td></tr>`;pb=it.band;pf=it.fw;body+=rowHTML(it,false);continue}
    body+=rowHTML(it,g&&it.fw!==pf);pf=it.fw;
  }
  return hint+`<div class="tblwrap"><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
}
function cardHTML(it){
  const b=BANDS[it.band],c=col(it.brand),sel=CMP.has(it.key);
  return `<article class="card${sel?' sel':''}" style="--band:${b.c}" data-k="${esc(it.key)}">
  <div class="c1"><span class="bn"><i style="background:${c}"></i>${esc(it.brand)}</span>${it.series?`<span class="sr" style="background:color-mix(in srgb,${c} 14%,var(--card));color:${c};margin:0">${esc(it.series)}</span>`:''}${isNew(it)?'<span class="new" style="margin:0">NEW</span>':''}<span class="sp"></span><span class="mut" style="font-size:12px">${subOf(it)}</span></div>
  <div class="mdl">${esc(it.model)}</div>
  <div class="c1">${bandPill(it)}${apPill(it)}${it.mag!=null&&it.mag>=.5?'<button type="button" class="mac" data-spec="macro" title="只看微距鏡">微距</button>':''}</div>
  <div class="cg"><div><b>${fW(it.w)}</b>重量${it.w!=null?bar(Math.sqrt(it.w/4000)*100,wCol(it.w)):''}</div><div><b>${it.L!=null?it.L+'mm':'—'}</b>長度${it.L!=null?bar(it.L/300*100,'var(--w)'):''}</div><div><b>${fP(it.price)}</b>上市價</div><div><b>${it.filter!=null?it.filter+'mm':'無'}</b>濾鏡</div><div><b>${it.close!=null?it.close+'cm':'—'}</b>最近對焦</div><div><b>${it.mag!=null?it.mag.toFixed(2)+'x':'—'}</b>倍率${it.mag!=null?bar(it.mag*100,'var(--acc2)'):''}</div></div>
  <div class="cf">${feats(it)}<span class="mut" style="font-size:12px">${fD(it)}</span><button class="add" type="button" data-k="${esc(it.key)}" aria-pressed="${sel}">${sel?'已加入':'＋ 比較'}</button></div></article>`;
}
function cardsHTML(){
  const n=Math.min(S.shown,RES.length),g=grouped();let h='',pb=-1;
  const bc=BANDS.map((b,i)=>RES.filter(x=>x.band===i).length);
  for(const it of RES.slice(0,n)){if(g&&it.band!==pb){const b=BANDS[it.band];h+=`<div class="gh" style="--band:${b.c}"><b>${b.n}</b>${b.d}・${bc[it.band]} 顆</div>`;pb=it.band}h+=cardHTML(it)}
  return `<div class="grid">${h}</div>`+(n<RES.length?`<button class="more" id="more" type="button">顯示更多（還有 ${RES.length-n} 顆）</button>`:'');
}
function render(){
  $('out').innerHTML=!RES.length?'<div class="empty">沒有符合條件的鏡頭，試著放寬篩選。</div>':S.view==='table'?tableHTML():cardsHTML();
}
$('out').addEventListener('click',e=>{
  const a=e.target.closest('.add');if(a){toggleCmp(a.dataset.k);return}
  if(e.target.id==='more'){S.shown+=60;render();return}
  const sp=e.target.closest('[data-spec]');if(sp){const v=sp.dataset.spec;S.spec.has(v)?S.spec.delete(v):S.spec.add(v);refresh();return}
  const th=e.target.closest('th[data-k]');
  if(e.target.id==='tsreset'){S.tsort=null;sortRes();render();return}
  if(th&&th.dataset.k!=='cb'){const k=th.dataset.k,f=TFIRST[k]||1;
    if(S.tsort!==k){S.tsort=k;S.tdir=f}else if(S.tdir===f)S.tdir=-f;else S.tsort=null;
    sortRes();render();const nb=$('out').querySelector(`th[data-k="${k}"] .thb`);if(nb)nb.focus({preventScroll:true})}
});
$('out').addEventListener('change',e=>{if(e.target.matches('input[type=checkbox][data-k]'))toggleCmp(e.target.dataset.k)});
function sortRes(){
  if(S.tsort){const k=S.tsort,d=S.tdir;RES.sort((a,b)=>{const x=tval(a,k),y=tval(b,k);if(x==null&&y==null)return SORTS.focal(a,b);if(x==null)return 1;if(y==null)return -1;return ((typeof x==='string'?x.localeCompare(y):x-y)*d)||SORTS.focal(a,b)})}
  else RES.sort(SORTS[S.sort]);
}
function refresh(keep){
  RES=L.filter(match);sortRes();
  if(!keep)S.shown=60;
  sync();charts();render();
}

/* ---------- 比較 ---------- */
function toggleCmp(k){
  if(CMP.has(k))CMP.delete(k);else{if(CMP.size>=4)CMP.delete([...CMP][0]);CMP.add(k)}
  save();updCmp();
  document.querySelectorAll('.card[data-k]').forEach(c=>{const s=CMP.has(c.dataset.k);c.classList.toggle('sel',s);const b=c.querySelector('.add');b.textContent=s?'已加入':'＋ 比較';b.setAttribute('aria-pressed',s)});
  document.querySelectorAll('#out input[type=checkbox][data-k]').forEach(c=>c.checked=CMP.has(c.dataset.k));
}
const cmpItems=()=>[...CMP].map(k=>L.find(it=>it.key===k)).filter(Boolean);
function updCmp(){
  const it=cmpItems();
  $('cmpbar').classList.toggle('on',it.length>0);
  $('cmpnames').textContent=it.length?`${it.length}/4：`+it.map(x=>x.brand+' '+x.model).join('、'):'';
  $('cmpgo').disabled=it.length<2;$('cmpgo').style.opacity=it.length<2?.5:1;
}
function openCmp(){
  const it=cmpItems();if(it.length<2)return;const n=it.length;
  const row=(lab,cells)=>`<div class="cmprow" style="--n:${n}"><span>${lab}</span>${cells}</div>`;
  const metric=(lab,get,fmt,better)=>{const vs=it.map(get),ok=vs.filter(v=>v!=null),mx=Math.max(...ok,0),best=ok.length>1?(better==='low'?Math.min(...ok):Math.max(...ok)):null;
    return row(lab,it.map((x,i)=>{const v=vs[i];return `<div><span class="v${v!=null&&v===best?' best':''}">${v==null?'—':fmt(v)}</span>${mx&&v!=null?`<div class="bar"><i style="width:${v/mx*100}%;background:${col(x.brand)}"></i></div>`:''}</div>`}).join(''))};
  const txt=(lab,f)=>row(lab,it.map(x=>`<div class="v">${f(x)}</div>`).join(''));
  const yn=f=>x=>x.af?(x[f]?'有':'無'):'—';
  $('cmp').innerHTML=row('',it.map(x=>`<div class="v"><span class="bn"><i style="background:${col(x.brand)}"></i>${esc(x.brand)}</span>${esc(x.model)}</div>`).join(''))+
    txt('焦段',bandPill)+txt('光圈',apPill)+metric('重量',x=>x.w,fW,'low')+metric('長度',x=>x.L,v=>v+'mm','low')+metric('直徑',x=>x.D,v=>v+'mm','low')+
    txt('濾鏡',x=>x.filter!=null?x.filter+'mm':'無法裝')+metric('最近對焦',x=>x.close,v=>v+'cm','low')+metric('放大倍率',x=>x.mag,v=>v.toFixed(2)+'x','high')+
    FEATS.map(([f,t])=>txt(t,yn(f))).join('')+txt('發表',fD)+metric('上市價',x=>x.price,fP,'low');
  $('ov').classList.add('on');$('cmpx').focus();
}
$('cmpgo').onclick=openCmp;
$('cmpclr').onclick=()=>{CMP.clear();save();updCmp();render()};
$('cmpx').onclick=()=>$('ov').classList.remove('on');
$('ov').onclick=e=>{if(e.target.id==='ov')$('ov').classList.remove('on')};
addEventListener('keydown',e=>{if(e.key==='Escape')$('ov').classList.remove('on')});

/* ---------- 匯出、主題 ---------- */
addEventListener('claude:export',e=>e.detail.setRows('#list',RES.map(it=>({廠牌:it.brand,系列:it.series,型號:it.model,類別:subOf(it),焦段:fF(it),光圈:fA(it),重量:fW(it.w),長度:it.L??'',直徑:it.D??'',濾鏡:it.filter??'',最近對焦:it.close??'',倍率:it.mag??'',防手震:it.af?(it.ois?'有':'無'):'',防塵滴:it.af?(it.ip?'有':'無'):'',光圈環:it.af?(it.ring?'有':'無'):'',自訂鍵:it.af?(it.btn?'有':'無'):'',發表:fD(it),上市價:fP(it.price)}))));
$('theme').onclick=()=>{const d=document.documentElement;d.dataset.mode=d.dataset.mode==='dark'?'light':'dark'};

/* ---------- 即時資料（部署在一般網站時才會成功） ---------- */
function csv(t){const R=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){r.push(f);f=''}else if(c==='\n'){r.push(f);R.push(r);r=[];f=''}else if(c!=='\r')f+=c}if(f||r.length){r.push(f);R.push(r)}return R}
const flag=v=>/^(o|v|✓|●)$/i.test(String(v||'').trim())?1:0;
const fromCsv={
  P:r=>[r[0],r[1],r[2],r[5],r[6],r[7],r[8],r[9],r[10],[r[11],r[12],r[13],r[14]].map(flag).join(''),r[15],r[18]],
  Z:r=>[r[0],r[1],r[2],r[7],r[8],r[9],r[10],r[11],r[12],[r[13],r[14],r[15],r[16]].map(flag).join(''),r[17],r[20],parseInt(r[3])],
  M:r=>[r[0],r[1],r[2],r[5],r[6],r[7],r[8],r[9],r[10],r[11],r[14]]
};
async function live(){
  const get=async c=>{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);
    const res=await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=0&gid=${GIDS[c]}&range=B4:V400`,{signal:ctl.signal});clearTimeout(t);
    if(!res.ok)throw 0;return csv(await res.text()).filter(r=>/^\d+(\.\d+)?\s*([-–]\s*\d+(\.\d+)?)?\s*mm/i.test(String(r[2]||'').trim())).map(fromCsv[c])};
  try{const [P,Z,M]=await Promise.all(['P','Z','M'].map(get));if(P.length<50||Z.length<20)return;
    L=build({P,Z,M});srcLabel='即時讀取原始試算表（'+new Date().toLocaleDateString('zh-TW')+'）。';boot()}catch(e){}
}
function boot(){kp();buildPanel();refresh();updCmp()}
boot();live();
}
