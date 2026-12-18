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
const SPECS=[['macro','微距（1.0x 以上）',it=>it.mag!=null&&it.mag>=.99],['ultra','✦ 超大光圈',it=>isUltra(it)]];
const zBright=it=>it.aw!=null&&Math.max(it.aw,it.at||0)<=2.8,pBright=it=>it.aw!=null&&it.aw<=1.4;
const PRESETS=[
  ['35','35mm','','var(--w)',it=>it.af&&!it.zoom&&pBright(it)&&it.fw>=33&&it.fw<=36],
  ['50','50mm','','var(--std)',it=>it.af&&!it.zoom&&pBright(it)&&it.fw>=45&&it.fw<=58],
  ['85','85mm','','var(--mt)',it=>it.af&&!it.zoom&&pBright(it)&&it.fw>=75&&it.fw<=90],
  ['wz','16-35mm','','var(--w)',it=>it.af&&it.zoom&&zBright(it)&&it.fw>=12&&it.fw<=17&&it.ft>=24&&it.ft<=40],
  ['2470','24-70mm','','var(--std)',it=>it.af&&it.zoom&&zBright(it)&&it.fw>=24&&it.fw<=28&&it.ft>=70&&it.ft<=75],
  ['70200','70-200mm','','var(--t)',it=>it.af&&it.zoom&&zBright(it)&&it.fw===70&&it.ft>=180&&it.ft<=200],
  ['mac','微距','1:1','var(--acc2)',it=>it.af&&it.mag!=null&&it.mag>=.99]];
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
const S={cat:'all',q:'',band:null,ab:null,pb:null,wmax:11,feat:new Set(),spec:new Set(),preset:null,age:'all',yr:null,brands:new Set(),sort:'focal',view:null,tsort:null,tdir:1,shown:60,viz:true};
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
  if(S.preset){const pr=PRESETS.find(x=>x[0]===S.preset);if(pr&&!pr[4](it))return false}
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
function quick(){
  $('quick').innerHTML='<span class="qlab">快速比較<small>定焦 f/1.4、變焦 f/2.8 以上</small></span>'+PRESETS.map(([k,n,d,c,fn])=>(k==='wz'||k==='mac'?'<span class="qsep" aria-hidden="true"></span>':'')+`<button type="button" class="qchip" data-v="${k}" aria-pressed="${S.preset===k}" style="--qc:${c}"><i></i><b>${n}</b>${d?`<small>${d}</small>`:''}<em>${L.filter(fn).length}</em></button>`).join('');
}
$('quick').onclick=e=>{const b=e.target.closest('.qchip');if(!b)return;const k=b.dataset.v;
  if(S.preset===k)S.preset=null;
  else{Object.assign(S,{cat:'all',q:'',band:null,ab:null,pb:null,wmax:11,age:'all',yr:null,tsort:null,preset:k});S.feat.clear();S.spec.clear();S.brands.clear();$('q').value='';$('wmax').value=11;
    document.querySelectorAll('#cat button[data-v]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v==='all'))}
  refresh();if(S.preset){const t=$('act').getBoundingClientRect().top+scrollY-150;scrollTo({top:t,behavior:'smooth'})}};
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
  if(S.preset){const pr=PRESETS.find(x=>x[0]===S.preset);tags.push(['快速：'+pr[1],()=>S.preset=null])}
  S.spec.forEach(f=>tags.push([SPECS.find(x=>x[0]===f)[1],()=>S.spec.delete(f)]));
  S.feat.forEach(f=>tags.push(['有'+FEATS.find(x=>x[0]===f)[1],()=>S.feat.delete(f)]));
  if(S.age!=='all')tags.push([AGES.find(a=>a[0]===S.age)[1]+'發表',()=>S.age='all']);
  S.brands.forEach(b=>tags.push([b,()=>S.brands.delete(b)]));
  TAGS=tags;
  document.querySelectorAll('.qchip').forEach(b=>b.setAttribute('aria-pressed',S.preset===b.dataset.v));
  $('act').innerHTML=`<span>符合 <b>${RES.length}</b> 顆</span>`+tags.map(([t],i)=>`<button class="tag" data-i="${i}" aria-label="移除 ${esc(t)}">${esc(t)}<span>✕</span></button>`).join('')+(tags.length||S.q||S.cat!=='all'?'<button class="linkbtn" id="reset">全部清除</button>':'')+`<button class="sharebtn" id="share" type="button">${ICON.link}分享這組篩選</button>`;
  const n=tags.length;$('fcount').hidden=!n;$('fcount').textContent=n;
  $('viz').hidden=!S.viz;$('vtoggle').setAttribute('aria-expanded',S.viz);
}
let TAGS=[];
$('act').onclick=e=>{
  if(e.target.closest('#share')){shareLink();return}
  const t=e.target.closest('.tag');if(t){TAGS[+t.dataset.i][1]();refresh();return}
  if(e.target.id==='reset'){Object.assign(S,{cat:'all',q:'',band:null,ab:null,pb:null,wmax:11,age:'all',yr:null});S.feat.clear();S.spec.clear();S.brands.clear();S.preset=null;$('q').value='';$('wmax').value=11;refresh()}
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
  <td><div class="mdl"><button type="button" class="mbtn" data-lens="${esc(it.key)}" title="看同級對手">${esc(it.model)}</button>${isNew(it)?'<span class="new">NEW</span>':''}<small>${subOf(it)}</small></div></td>
  <td>${bandPill(it)}</td>
  <td>${apPill(it)}</td>
  <td class="num"><div class="mb"><b>${fW(it.w)}</b>${it.w!=null?bar(Math.sqrt(it.w/4000)*100,wCol(it.w)):''}</div></td>
  <td class="num"><div class="mb"><b>${it.L!=null?it.L+'mm':'—'}</b>${it.L!=null?bar(it.L/300*100,'var(--w)'):''}</div></td>
  <td class="num">${it.filter!=null?it.filter+'mm':'<span class="mut">無</span>'}</td>
  <td class="num">${it.close!=null?it.close+'cm':'—'}</td>
  <td class="num"><div class="mb"><b>${it.mag!=null&&it.mag>=.99?'<button type="button" class="mac" data-spec="macro" title="只看微距鏡">微距</button>':''}${it.mag!=null?it.mag.toFixed(2)+'x':'—'}</b>${it.mag!=null?bar(it.mag/1*100,'var(--acc2)'):''}</div></td>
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
    :`<div class="thint"><span>點任一欄位標題就能排序，再點一次反向。點<b>型號</b>可以看同級對手。</span></div>`;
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
  <div class="mdl"><button type="button" class="mbtn" data-lens="${esc(it.key)}" title="看同級對手">${esc(it.model)}</button></div>
  <div class="c1">${bandPill(it)}${apPill(it)}${it.mag!=null&&it.mag>=.99?'<button type="button" class="mac" data-spec="macro" title="只看微距鏡">微距</button>':''}</div>
  ${cardSil(it)}
  <div class="cg"><div><b>${fW(it.w)}</b>重量${it.w!=null?bar(Math.sqrt(it.w/4000)*100,wCol(it.w)):''}</div><div><b>${it.L!=null?it.L+'mm':'—'}</b>長度${it.L!=null?bar(it.L/300*100,'var(--w)'):''}</div><div><b>${fP(it.price)}</b>上市價</div><div><b>${it.filter!=null?it.filter+'mm':'無'}</b>濾鏡</div><div><b>${it.close!=null?it.close+'cm':'—'}</b>最近對焦</div><div><b>${it.mag!=null?it.mag.toFixed(2)+'x':'—'}</b>倍率${it.mag!=null?bar(it.mag*100,'var(--acc2)'):''}</div></div>
  <div class="cf">${feats(it)}<span class="mut" style="font-size:12px">${fD(it)}</span><button class="add" type="button" data-k="${esc(it.key)}" aria-pressed="${sel}">${sel?'已加入':'＋ 比較'}</button></div></article>`;
}
/* ---------- 卡片用小剪影（所有卡片同一比例尺） ---------- */
const CS=0.45,CSW=262,CSH=76;
function cardSil(x){
  if(x.L==null||x.D==null)return `<div class="csil none"><span>無尺寸資料</span></div>`;
  const MT=5,h=x.D*CS,len=x.L*CS,mt=MT*CS,mh=Math.min(x.D,62)*CS*.92,top=CSH-2-h,x0=2+mt,cy=top+h/2;
  return `<div class="csil" title="側面剪影，所有卡片同一比例"><svg width="${CSW}" height="${CSH}" viewBox="0 0 ${CSW} ${CSH}" aria-hidden="true">
    <rect x="2" y="${cy-mh/2}" width="${mt}" height="${mh}" rx="1" fill="url(#hgm)"/>
    <rect x="${x0}" y="${top}" width="${len}" height="${h}" rx="${Math.min(3,h/5)}" fill="url(#hgb)" stroke="rgba(255,255,255,.14)"/>
    <rect x="${x0+len*.44}" y="${top+.5}" width="${len*.28}" height="${h-1}" fill="url(#hrib)"/>
    <rect x="${x0+len*.15}" y="${top}" width="${Math.max(1.5,1.8*CS)}" height="${h}" fill="${col(x.brand)}"/>
    <ellipse cx="${x0+len}" cy="${cy}" rx="${Math.max(1.5,Math.min(1.4,len*.06))}" ry="${h*.42}" fill="url(#hgg)"/>
  </svg><span>長 ${x.L}<br>徑 ${x.D}<br>mm</span></div>`;
}
function cardsHTML(){
  const n=Math.min(S.shown,RES.length),g=grouped();let h='',pb=-1;
  const bc=BANDS.map((b,i)=>RES.filter(x=>x.band===i).length);
  for(const it of RES.slice(0,n)){if(g&&it.band!==pb){const b=BANDS[it.band];h+=`<div class="gh" style="--band:${b.c}"><b>${b.n}</b>${b.d}・${bc[it.band]} 顆</div>`;pb=it.band}h+=cardHTML(it)}
  return `<div class="grid">${h}</div>`+(n<RES.length?`<button class="more" id="more" type="button">顯示更多（還有 ${RES.length-n} 顆）</button>`:'');
}
function luOrder(){
  const bc={};L.forEach(x=>bc[x.brand]=(bc[x.brand]||0)+1);
  return RES.slice().sort((a,b)=>(a.aw??99)-(b.aw??99)||(a.at||a.aw||99)-(b.at||b.aw||99)||a.fw-b.fw||(a.ft||a.fw)-(b.ft||b.fw)||(bc[b.brand]-bc[a.brand])||a.brand.localeCompare(b.brand)||a.ym-b.ym);
}
function lineupHTML(){
  if(!S.preset||RES.length<2)return '';
  const pr=PRESETS.find(x=>x[0]===S.preset);if(!pr)return '';
  const it=luOrder().slice(0,40),ok=it.filter(x=>x.L!=null&&x.D!=null);
  const VW=140,VH=190,MT=5,base=VH-3;
  const maxL=ok.length?Math.max(...ok.map(x=>x.L))+MT:1,maxD=ok.length?Math.max(...ok.map(x=>x.D)):1;
  const s=Math.min((VH-10)/maxL,(VW-16)/maxD);
  const M=[['重量',x=>x.w,fW,1],['長度',x=>x.L,v=>v+'mm',1],['倍率',x=>x.mag,v=>v.toFixed(2)+'x',0],['上市價',x=>x.price,fP,1]].map(([l,g,f,low])=>{const v=it.map(g).filter(v=>v!=null);return {l,g,f,b:v.length>1?(low?Math.min(...v):Math.max(...v)):null,mx:Math.max(0,...v)}});
  const cols=it.map(x=>{
    let sil='<div class="lus none">無尺寸資料</div>';
    if(x.L!=null&&x.D!=null){const w=x.D*s,h=x.L*s,mt=MT*s,mw=Math.min(x.D,62)*s*.92,c=VW/2,l=c-w/2,top=base-mt-h;
      sil=`<svg class="lus" viewBox="0 0 ${VW} ${VH}" aria-hidden="true"><line x1="0" x2="${VW}" y1="${base}" y2="${base}" stroke="var(--line)" stroke-width="1.5"/>
        <rect x="${c-mw/2}" y="${base-mt}" width="${mw}" height="${mt}" rx="1" fill="url(#vgm)"/>
        <rect x="${l}" y="${top}" width="${w}" height="${h}" rx="${Math.min(5,w/6)}" fill="url(#vgb)" stroke="rgba(255,255,255,.14)"/>
        <rect x="${l+.5}" y="${top+h*.3}" width="${w-1}" height="${h*.26}" fill="url(#vrib)"/>
        <rect x="${l}" y="${top+h*.82}" width="${w}" height="${Math.max(2,1.8*s)}" fill="${col(x.brand)}"/>
        <ellipse cx="${c}" cy="${top}" rx="${w*.42}" ry="${Math.max(2,Math.min(3*s,h*.06))}" fill="url(#vgg)"/></svg>`}
    return `<div class="lu${CMP.has(x.key)?' sel':''}" style="--bc:${col(x.brand)}">
      <div class="lut"><span class="bn"><i style="background:${col(x.brand)}"></i>${esc(x.brand)}</span><label class="lucb" title="加入比較"><input type="checkbox" data-k="${esc(x.key)}" ${CMP.has(x.key)?'checked':''} aria-label="加入比較"></label></div>
      <button type="button" class="mbtn lun" data-lens="${esc(x.key)}" title="看同級對手">${esc(x.model)}</button>
      <div class="lup">${apPill(x)}</div>
      ${sil}<div class="lud">${x.L!=null&&x.D!=null?`${x.L} × ${x.D} mm`:'&nbsp;'}</div>
      ${M.map(m=>{const v=m.g(x),b=v!=null&&v===m.b;return `<div class="lum"><span>${m.l}</span><b class="${b?'best':''}">${v==null?'—':m.f(v)}${b?' ★':''}</b>${v!=null&&m.mx?`<div class="bar"><i style="width:${Math.max(4,v/m.mx*100)}%;background:${col(x.brand)}"></i></div>`:'<div class="bar"></div>'}</div>`}).join('')}
    </div>`}).join('');
  return `<section class="lineup" style="--qc:${pr[3]}"><div class="luh"><h3><i></i>${pr[1]} 對決 <em>${RES.length} 顆</em></h3><span class="mut">同一比例尺，★ 是該項最優。左右滑動看全部，先依光圈、再依焦段排序，勾選 2～4 顆可以並排比較、產生 IG 圖卡。</span><span class="sp"></span><button type="button" class="pbtn ig" id="luig">${ICON.ig}前 4 顆做成 IG 圖卡</button></div><div class="lux">${cols}</div>${RES.length>40?'<p class="mut" style="font-size:12px;margin:6px 0 0">只畫出前 40 顆。</p>':''}</section>`;
}
function render(){
  $('out').innerHTML=!RES.length?'<div class="empty">沒有符合條件的鏡頭，試著放寬篩選。</div>':lineupHTML()+(S.view==='table'?tableHTML():cardsHTML());
}
$('out').addEventListener('click',e=>{
  const a=e.target.closest('.add');if(a){toggleCmp(a.dataset.k);return}
  const lb=e.target.closest('[data-lens]');if(lb){openLens(lb.dataset.lens);return}
  if(e.target.closest('#luig')){CMP.clear();luOrder().slice(0,4).forEach(x=>CMP.add(x.key));save();updCmp();document.querySelectorAll('input[type=checkbox][data-k]').forEach(c=>c.checked=CMP.has(c.dataset.k));openCmp();igCard();return}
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
  sync();charts();render();writeHash();
}

/* ---------- 比較 ---------- */
function toggleCmp(k){
  if(CMP.has(k))CMP.delete(k);else{if(CMP.size>=4)CMP.delete([...CMP][0]);CMP.add(k)}
  save();updCmp();
  document.querySelectorAll('.card[data-k]').forEach(c=>{const s=CMP.has(c.dataset.k);c.classList.toggle('sel',s);const b=c.querySelector('.add');b.textContent=s?'已加入':'＋ 比較';b.setAttribute('aria-pressed',s)});
  document.querySelectorAll('input[type=checkbox][data-k]').forEach(c=>{c.checked=CMP.has(c.dataset.k);const lu=c.closest('.lu');if(lu)lu.classList.toggle('sel',c.checked)});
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
  SHEET={t:'cmp'};
  showSheet('並排比較',row('',it.map(x=>`<div class="v"><span class="bn"><i style="background:${col(x.brand)}"></i>${esc(x.brand)}</span>${esc(x.model)}</div>`).join(''))+silHTML(it)+
    txt('焦段',bandPill)+txt('光圈',apPill)+metric('重量',x=>x.w,fW,'low')+metric('長度',x=>x.L,v=>v+'mm','low')+metric('直徑',x=>x.D,v=>v+'mm','low')+
    txt('濾鏡',x=>x.filter!=null?x.filter+'mm':'無法裝')+metric('最近對焦',x=>x.close,v=>v+'cm','low')+metric('放大倍率',x=>x.mag,v=>v.toFixed(2)+'x','high')+
    FEATS.map(([f,t])=>txt(t,yn(f))).join('')+txt('發表',fD)+metric('上市價',x=>x.price,fP,'low'),
    `<button class="gbtn" id="cmpshare" type="button">${ICON.link}分享比較</button><button class="pbtn ig" id="igmake" type="button">${ICON.ig}產生 IG 圖卡</button>`);
  $('cmpshare').onclick=()=>shareLink('鏡頭比較');$('igmake').onclick=igCard;
}
$('cmpgo').onclick=openCmp;
$('cmpclr').onclick=()=>{CMP.clear();save();updCmp();render()};
$('cmpx').onclick=closeSheet;
$('ov').onclick=e=>{if(e.target.id==='ov')closeSheet()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('ov').classList.contains('on'))closeSheet()});
$('cmp').addEventListener('change',e=>{if(e.target.matches('input[type=checkbox][data-k]'))toggleCmp(e.target.dataset.k)});
$('cmp').addEventListener('click',e=>{const lb=e.target.closest('[data-lens]');if(lb)openLens(lb.dataset.lens)});

/* ---------- 共用：圖示、提示 ---------- */
const ICON={
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
  ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
  dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'
};
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600)}

/* ---------- 分享連結：篩選條件寫進網址 ---------- */
let SHEET=null;
function encHash(){
  const p=new URLSearchParams();
  if(S.cat!=='all')p.set('cat',S.cat);
  if(S.q)p.set('q',S.q);
  if(S.band!=null)p.set('band',S.band);
  if(S.ab!=null)p.set('ap',S.ab);
  if(S.pb!=null)p.set('price',S.pb);
  if(S.wmax<11)p.set('w',S.wmax);
  if(S.feat.size)p.set('feat',[...S.feat].join('~'));
  if(S.preset)p.set('set',S.preset);
  if(S.spec.size)p.set('spec',[...S.spec].join('~'));
  if(S.age!=='all')p.set('age',S.age);
  if(S.yr!=null)p.set('yr',S.yr);
  if(S.brands.size)p.set('brand',[...S.brands].join('~'));
  if(S.sort!=='focal')p.set('sort',S.sort);
  if(S.tsort){p.set('col',S.tsort);p.set('dir',S.tdir)}
  if(SHEET&&SHEET.t==='lens')p.set('lens',SHEET.k);
  if(SHEET&&SHEET.t==='cmp')p.set('cmp',[...CMP].join('~'));
  return p.toString();
}
function writeHash(){const h=encHash();try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch(e){}}
function readHash(){
  const h=location.hash.slice(1);if(!h)return null;
  const p=new URLSearchParams(h),g=k=>p.get(k);
  const n=(k,max)=>{const v=g(k);return v!=null&&/^\d+$/.test(v)&&+v<max?+v:null};
  const list=k=>(g(k)||'').split('~').filter(Boolean);
  if(['P','Z','M'].includes(g('cat'))){S.cat=g('cat');document.querySelectorAll('#cat button[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.cat))}
  if(g('q')){S.q=g('q');$('q').value=S.q}
  S.band=n('band',BANDS.length);S.ab=n('ap',AB.length);S.pb=n('price',PB.length);
  const w=n('w',11);if(w!=null){S.wmax=w;$('wmax').value=w}
  list('feat').forEach(f=>FEATS.some(x=>x[0]===f)&&S.feat.add(f));
  if(PRESETS.some(x=>x[0]===g('set')))S.preset=g('set');
  list('spec').forEach(f=>SPECS.some(x=>x[0]===f)&&S.spec.add(f));
  if(AGES.some(a=>a[0]===g('age')))S.age=g('age');
  if(/^\d{4}$/.test(g('yr')||''))S.yr=+g('yr');
  list('brand').forEach(b=>S.brands.add(b));
  if(SORTS[g('sort')]){S.sort=g('sort');$('sort').value=S.sort}
  if(TLAB[g('col')]){S.tsort=g('col');S.tdir=g('dir')==='-1'?-1:1}
  if(g('lens'))return {t:'lens',k:g('lens')};
  const c=list('cmp');if(c.length>=2){CMP.clear();c.slice(0,4).forEach(k=>CMP.add(k));save();return {t:'cmp'}}
  return null;
}
async function shareLink(title){
  writeHash();const url=location.href;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:(title||'Sony FE 鏡頭資料庫')+'｜月月羊',url});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);toast('已複製連結，貼到 IG、LINE 都能直接打開同樣的結果')}catch(e){prompt('複製這個連結：',url)}
}

/* ---------- 共用彈出視窗 ---------- */
function showSheet(title,html,acts){
  $('cmpTitle').textContent=title;$('sheetAct').innerHTML=acts||'';$('cmp').innerHTML=html;
  $('ov').classList.add('on');$('ov').querySelector('.sheet').scrollTop=0;writeHash();
}
function closeSheet(){$('ov').classList.remove('on');SHEET=null;writeHash()}

/* ---------- 同級對手 ---------- */
const stops=(a,b)=>Math.abs(2*Math.log2(a/b));
const RIV_F=Math.log(1.17),RIV_A=0.67;
function rivals(it){
  if(it.aw==null)return [];
  return L.filter(x=>x!==it&&x.aw!=null&&x.zoom===it.zoom&&(it.af?x.af:true)).map(x=>{
    const fd=it.zoom?Math.max(Math.abs(Math.log(x.fw/it.fw)),Math.abs(Math.log(x.ft/it.ft))):Math.abs(Math.log(x.fw/it.fw));
    const ad=Math.max(stops(x.aw,it.aw),it.zoom?stops(x.at||x.aw,it.at||it.aw):0);
    return {x,fd,ad,s:fd/RIV_F+ad/RIV_A};
  }).filter(r=>r.fd<=RIV_F&&r.ad<=RIV_A).sort((a,b)=>a.s-b.s||b.x.ym-a.x.ym);
}
const dlt=(a,b,fmt,lowGood)=>{if(a==null||b==null)return '<em class="mut">—</em>';const d=a-b;if(Math.abs(d)<1e-9)return '<em class="mut">相同</em>';const good=lowGood?d<0:d>0;return `<em class="${good?'gd':'bd'}">${d>0?'+':'−'}${fmt(Math.abs(d))}</em>`};
const macB=it=>it.mag!=null&&it.mag>=.99?'<span class="mac" style="cursor:default">微距</span>':'';
function openLens(k){
  const it=L.find(x=>x.key===k);if(!it)return;
  const R=rivals(it),top=R.slice(0,12),c=col(it.brand);
  SHEET={t:'lens',k};
  const sp=(lab,v)=>`<div><b>${v}</b><span>${lab}</span></div>`;
  let h=`<div class="lhead" style="--band:${BANDS[it.band].c}">
    <div class="c1"><span class="bn"><i style="background:${c}"></i>${esc(it.brand)}</span>${it.series?`<span class="sr" style="background:color-mix(in srgb,${c} 14%,var(--card));color:${c};margin:0">${esc(it.series)}</span>`:''}${isNew(it)?'<span class="new" style="margin:0">NEW</span>':''}<span class="sp"></span><span class="mut" style="font-size:13px">${subOf(it)}</span></div>
    <div class="lname">${esc(it.model)}</div>
    <div class="c1">${bandPill(it)}${apPill(it)}${macB(it)}</div>
    <div class="lspec">${sp('重量',fW(it.w))}${sp('長度',it.L!=null?it.L+'mm':'—')}${sp('直徑',it.D!=null?it.D+'mm':'—')}${sp('濾鏡',it.filter!=null?it.filter+'mm':'無')}${sp('最近對焦',it.close!=null?it.close+'cm':'—')}${sp('倍率',it.mag!=null?it.mag.toFixed(2)+'x':'—')}${sp('發表',fD(it))}${sp('上市價',fP(it.price))}</div>
    ${it.af?feats(it):''}
  </div>`;
  h+=`<div class="rvh"><h3>同級對手 <em>${R.length}</em></h3><span class="mut">${it.zoom?'兩端焦段':'焦段'}相差 17% 內、光圈相差 2/3 級內${it.af?'，只比自動對焦鏡':''}。綠色代表比這顆好，紅色代表比較差。</span></div>`;
  h+=top.length?'<div class="rvl">'+top.map(({x})=>`<div class="rv" style="--band:${BANDS[x.band].c}">
    <label class="rvcb"><input type="checkbox" data-k="${esc(x.key)}" ${CMP.has(x.key)?'checked':''} aria-label="加入比較"></label>
    <div class="rvm"><span class="bn"><i style="background:${col(x.brand)}"></i>${esc(x.brand)}${isNew(x)?'<span class="new">NEW</span>':''}</span><button type="button" class="mbtn" data-lens="${esc(x.key)}" title="看這顆的同級對手">${esc(x.model)}</button></div>
    <div class="rvp">${bandPill(x)}${apPill(x)}</div>
    <div class="rvds">
      <div class="rvd"><span>重量</span><b>${fW(x.w)}</b>${dlt(x.w,it.w,fW,1)}</div>
      <div class="rvd"><span>長度</span><b>${x.L!=null?x.L+'mm':'—'}</b>${dlt(x.L,it.L,v=>+v.toFixed(1)+'mm',1)}</div>
      <div class="rvd"><span>倍率</span><b>${x.mag!=null?x.mag.toFixed(2)+'x':'—'}</b>${dlt(x.mag,it.mag,v=>v.toFixed(2)+'x',0)}</div>
      <div class="rvd"><span>上市價</span><b>${fP(x.price)}</b>${dlt(x.price,it.price,v=>'$'+Math.round(v).toLocaleString('en-US'),1)}</div>
    </div></div>`).join('')+'</div>'+(R.length>top.length?`<p class="mut" style="font-size:13px">只列出最接近的 ${top.length} 顆。</p>`:'')
    :'<div class="empty">找不到焦段和光圈都接近的對手，這顆目前是獨一無二的。</div>';
  showSheet('鏡頭詳情',h,
    (top.length?`<button class="pbtn" id="rvcmp" type="button">和最接近的 ${Math.min(3,top.length)} 顆一起比較</button>`:'')+`<button class="gbtn" id="lshare" type="button">${ICON.link}分享</button>`);
  $('lshare').onclick=()=>shareLink(it.brand+' '+it.model+' 同級對手');
  if(top.length)$('rvcmp').onclick=()=>{CMP.clear();CMP.add(it.key);top.slice(0,3).forEach(r=>CMP.add(r.x.key));save();updCmp();document.querySelectorAll('input[type=checkbox][data-k]').forEach(c=>c.checked=CMP.has(c.dataset.k));openCmp()};
}

/* ---------- 等比例鏡身剪影（直立，下方是接環） ---------- */
function silHTML(items){
  const ok=items.filter(x=>x.L!=null&&x.D!=null);
  if(!ok.length)return '';
  const VW=200,VH=250,MT=6,base=VH-4,maxL=Math.max(...ok.map(x=>x.L))+MT,maxD=Math.max(...ok.map(x=>x.D));
  const s=Math.min((VH-14)/maxL,(VW-24)/maxD);
  const step=maxL>260?100:maxL>110?50:maxL>45?20:10;
  const ticks=[];for(let m=step;m<=maxL-MT+.1;m+=step)ticks.push(m);
  const defs=`<defs><linearGradient id="sgb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050608"/><stop offset=".28" stop-color="#3b414d"/><stop offset=".55" stop-color="#1b1f27"/><stop offset="1" stop-color="#050608"/></linearGradient>
    <linearGradient id="sgm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b5563"/><stop offset=".4" stop-color="#e5e7eb"/><stop offset="1" stop-color="#4b5563"/></linearGradient>
    <radialGradient id="sgg" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#c7d2fe"/><stop offset=".35" stop-color="#6366f1"/><stop offset=".8" stop-color="#1e1b4b"/><stop offset="1" stop-color="#050608"/></radialGradient>
    <pattern id="srib" width="10" height="4.5" patternUnits="userSpaceOnUse"><rect width="10" height="1.8" fill="#fff" opacity=".2"/></pattern></defs>`;
  const cells=items.map((x,i)=>{
    const grid=ticks.map(m=>`<line x1="0" x2="${VW}" y1="${base-(m+MT)*s}" y2="${base-(m+MT)*s}" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="3 5"/>`).join('')+`<line x1="0" x2="${VW}" y1="${base}" y2="${base}" stroke="var(--line)" stroke-width="1.5"/>`;
    if(x.L==null||x.D==null)return `<div class="silc"><svg viewBox="0 0 ${VW} ${VH}">${i?'':defs}${grid}<text x="${VW/2}" y="${base-20}" text-anchor="middle" font-size="13" fill="var(--mut)">無尺寸資料</text></svg><span class="mut">—</span></div>`;
    const w=x.D*s,h=x.L*s,mt=MT*s,mw=Math.min(x.D,62)*s*.92,c=VW/2,l=c-w/2,top=base-mt-h;
    return `<div class="silc"><svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(x.model)} 長 ${x.L}mm、直徑 ${x.D}mm">${i?'':defs}${grid}
      <rect x="${c-mw/2}" y="${base-mt}" width="${mw}" height="${mt}" rx="${Math.min(2,mt/3)}" fill="url(#sgm)"/>
      <rect x="${l}" y="${top}" width="${w}" height="${h}" rx="${Math.min(6,w/6)}" fill="url(#sgb)" stroke="rgba(255,255,255,.14)"/>
      <rect x="${l+1}" y="${top+h*.3}" width="${w-2}" height="${h*.26}" fill="url(#srib)"/>
      <rect x="${l}" y="${top+h*.82}" width="${w}" height="${Math.max(2.5,1.8*s)}" fill="${col(x.brand)}"/>
      <ellipse cx="${c}" cy="${top}" rx="${w*.42}" ry="${Math.max(2.5,Math.min(3*s,h*.06))}" fill="url(#sgg)"/>
    </svg><span>${x.L} × ${x.D} mm</span></div>`});
  return `<div class="cmprow sil" style="--n:${items.length}"><span>實際尺寸<br>等比例<small>虛線每 ${step}mm</small></span>${cells.join('')}</div>`;
}

/* ---------- IG 圖卡 1080×1350 ---------- */
const LOGO=new Image();LOGO.src='logo.png';
async function igCard(){
  const it=cmpItems();if(it.length<2)return;
  const btn=$('igmake');if(btn){btn.disabled=true;btn.textContent='產生中…'}
  const dark=document.documentElement.dataset.mode==='dark',cs=getComputedStyle(document.documentElement);
  const C={bg:dark?'#0b0f19':'#ffffff',card:dark?'#121826':'#f5f6fa',ink:dark?'#e6e8ee':'#0f172a',mut:dark?'#94a3b8':'#64748b',line:dark?'#232c3f':'#e3e6ee',ok:dark?'#34d399':'#059669',chip:dark?'#1a2233':'#eef0f5'};
  const cv0=v=>{v=String(v);return v.startsWith('var(')?cs.getPropertyValue(v.slice(4,-1)).trim():v};
  const bcol=b=>cv0(col(b));
  const F='Figtree,"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
  try{await Promise.all(['900 58px "Noto Sans TC"','700 24px "Noto Sans TC"','800 28px Figtree','700 24px Figtree'].map(f=>document.fonts.load(f)))}catch(e){}
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const rr=(x,y,w,h,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)};
  const font=(w,sz)=>g.font=`${w} ${sz}px ${F}`;
  const wrap=(t,maxW,maxLines)=>{const out=[];let line='';for(const w of t.split(/(\s+)/)){const tt=line+w;if(g.measureText(tt.trim()).width>maxW&&line.trim()){out.push(line.trim());line=w.trimStart()}else line=tt}if(line.trim())out.push(line.trim());if(out.length>maxLines){out.length=maxLines;out[maxLines-1]+='…'}return out};
  // 背景
  g.fillStyle=C.bg;g.fillRect(0,0,W,H);
  const glow=(x,y,r,c)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)};
  glow(90,40,560,dark?'rgba(129,140,248,.30)':'rgba(79,70,229,.13)');glow(1040,160,500,dark?'rgba(34,211,238,.22)':'rgba(6,182,212,.12)');glow(540,1400,640,dark?'rgba(236,72,153,.14)':'rgba(236,72,153,.07)');
  // 標題
  const kg=g.createLinearGradient(60,0,420,0);kg.addColorStop(0,'#8b5cf6');kg.addColorStop(.5,'#3b82f6');kg.addColorStop(1,'#06b6d4');
  font(800,26);g.fillStyle=kg;g.fillText('SONY FE 鏡頭比較',60,88);
  const allP=it.every(x=>!x.zoom),sameF=allP&&it.every(x=>x.fw===it[0].fw);
  const title=sameF?`${it[0].fw}mm 定焦對決`:`${it.length} 顆鏡頭對決`;
  font(900,60);g.fillStyle=C.ink;g.fillText(title,60,158);
  // 欄位
  const LX=60,LW=150,X0=LX+LW,CW=(W-60-X0)/it.length;
  const cx=i=>X0+i*CW+CW/2;
  let y=212;
  it.forEach((x,i)=>{
    const l=X0+i*CW+10,mw=CW-20;
    g.fillStyle=bcol(x.brand);g.beginPath();g.arc(l+8,y+12,8,0,7);g.fill();
    font(700,22);g.fillStyle=C.mut;g.fillText(x.brand,l+24,y+20);
    font(800,it.length>3?23:26);g.fillStyle=C.ink;
    wrap(x.model,mw,3).forEach((t,j)=>g.fillText(t,l,y+58+j*32));
    // 光圈膠囊
    font(800,22);const at=(isUltra(x)?'✦ ':'')+fA(x),tw=g.measureText(at).width+28;
    rr(l,y+150,tw,38,19);
    if(isUltra(x)){const pg=g.createLinearGradient(l,0,l+tw,0);pg.addColorStop(0,'#f59e0b');pg.addColorStop(.4,'#ec4899');pg.addColorStop(1,'#8b5cf6');g.fillStyle=pg;g.fill();g.fillStyle='#fff'}
    else{g.fillStyle=C.chip;g.fill();g.fillStyle=C.ink}
    g.fillText(at,l+14,y+177);
  });
  // 剪影（直立，下方是接環）
  y=430;const SH=250,base=y+SH;
  font(700,20);g.fillStyle=C.mut;g.fillText('實際尺寸',LX,y+20);g.fillText('等比例',LX,y+46);
  const ok=it.filter(x=>x.L!=null&&x.D!=null);
  if(ok.length){
    const maxL=Math.max(...ok.map(x=>x.L+6)),maxD=Math.max(...ok.map(x=>x.D));
    const s=Math.min(SH/maxL,(CW-40)/maxD);
    g.strokeStyle=C.line;g.lineWidth=2;g.setLineDash([6,8]);g.beginPath();g.moveTo(X0,base+.5);g.lineTo(W-60,base+.5);g.stroke();g.setLineDash([]);
    it.forEach((x,i)=>{
      const c0=cx(i);
      if(x.L==null||x.D==null){font(600,20);g.fillStyle=C.mut;g.textAlign='center';g.fillText('無尺寸資料',c0,base-20);g.textAlign='left';return}
      const w=x.D*s,h=x.L*s,mt=6*s,mw=Math.min(x.D,62)*s*.92,l=c0-w/2,top=base-mt-h;
      let gr=g.createLinearGradient(c0-mw/2,0,c0+mw/2,0);gr.addColorStop(0,'#4b5563');gr.addColorStop(.4,'#e5e7eb');gr.addColorStop(1,'#4b5563');
      g.fillStyle=gr;rr(c0-mw/2,base-mt,mw,mt,3);g.fill();
      gr=g.createLinearGradient(l,0,l+w,0);gr.addColorStop(0,'#050608');gr.addColorStop(.28,'#3b414d');gr.addColorStop(.55,'#1b1f27');gr.addColorStop(1,'#050608');
      g.fillStyle=gr;rr(l,top,w,h,Math.min(10,w/6));g.fill();
      g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=1.5;g.stroke();
      g.fillStyle='rgba(255,255,255,.16)';for(let yy=top+h*.3;yy<top+h*.56;yy+=5)g.fillRect(l+2,yy,w-4,2);
      g.fillStyle=bcol(x.brand);g.fillRect(l,top+h*.82,w,Math.max(3,1.8*s));
      gr=g.createRadialGradient(c0-w*.12,top,1,c0,top,w*.5);gr.addColorStop(0,'#c7d2fe');gr.addColorStop(.35,'#6366f1');gr.addColorStop(.8,'#1e1b4b');gr.addColorStop(1,'#050608');
      g.fillStyle=gr;g.beginPath();g.ellipse(c0,top,w*.42,Math.max(4,Math.min(3*s,h*.06)),0,0,7);g.fill();
    });
    font(600,19);g.fillStyle=C.mut;g.textAlign='center';
    it.forEach((x,i)=>{if(x.L!=null&&x.D!=null)g.fillText(`${x.L} × ${x.D} mm`,cx(i),base+32)});g.textAlign='left';
  }
  // 規格列
  y=base+64;
  const rows=[
    ['重量',x=>x.w,fW,'low'],['長度',x=>x.L,v=>v+'mm','low'],['最近對焦',x=>x.close,v=>v+'cm','low'],['放大倍率',x=>x.mag,v=>v.toFixed(2)+'x','high'],
    ['濾鏡',x=>x.filter,v=>v+'mm',null],['上市價',x=>x.price,fP,'low'],['發表',x=>x.ym||null,(v,x)=>fD(x),null],['功能',null,null,null]];
  const RH=Math.min(58,(H-170-y)/rows.length);
  rows.forEach(([lab,get,fmt,better])=>{
    g.strokeStyle=C.line;g.lineWidth=1.5;g.beginPath();g.moveTo(LX,y+.5);g.lineTo(W-60,y+.5);g.stroke();
    font(700,21);g.fillStyle=C.mut;g.fillText(lab,LX,y+RH/2+8);
    if(!get){
      it.forEach((x,i)=>{const l=X0+i*CW+10;if(!x.af){font(600,19);g.fillStyle=C.mut;g.fillText('手動鏡',l,y+RH/2+7);return}
        FEATS.forEach(([f,,t],j)=>{const bx=l+j*34;rr(bx,y+RH/2-14,28,28,7);g.fillStyle=x[f]?(dark?'rgba(52,211,153,.18)':'rgba(5,150,105,.12)'):C.chip;g.fill();font(800,16);g.fillStyle=x[f]?C.ok:(dark?'#3b4558':'#c3c9d4');g.textAlign='center';g.fillText(t,bx+14,y+RH/2+6);g.textAlign='left'})});
      y+=RH;return}
    const vs=it.map(get),okv=vs.filter(v=>v!=null),mx=Math.max(...okv,0),best=better&&okv.length>1?(better==='low'?Math.min(...okv):Math.max(...okv)):null;
    it.forEach((x,i)=>{const l=X0+i*CW+10,v=vs[i];
      const isB=v!=null&&v===best;font(800,isB?26:24);g.fillStyle=isB?C.ok:C.ink;
      g.fillText(v==null?(lab==='濾鏡'?'無':'—'):fmt(v,x)+(isB?' ★':''),l,y+RH/2+(better?2:8));
      if(better&&v!=null&&mx){rr(l,y+RH/2+12,CW-30,7,4);g.fillStyle=C.chip;g.fill();rr(l,y+RH/2+12,Math.max(7,(CW-30)*v/mx),7,4);g.fillStyle=bcol(x.brand);g.fill()}});
    y+=RH;
  });
  g.strokeStyle=C.line;g.beginPath();g.moveTo(LX,y+.5);g.lineTo(W-60,y+.5);g.stroke();
  font(600,17);g.fillStyle=C.mut;g.fillText('★ 該項最優：最輕、最短、對焦最近、倍率最大、最便宜',LX,y+32);
  // 頁尾
  const fy=H-96;
  const fg=g.createLinearGradient(0,fy-10,W,H);fg.addColorStop(0,dark?'rgba(129,140,248,.14)':'rgba(79,70,229,.07)');fg.addColorStop(1,dark?'rgba(236,72,153,.14)':'rgba(236,72,153,.07)');
  g.fillStyle=fg;g.fillRect(0,fy-16,W,H-fy+16);
  const ax=60+34,ay=fy+40;
  const rg=g.createLinearGradient(ax-34,ay-34,ax+34,ay+34);['#feda75','#fa7e1e','#d62976','#962fbf','#4f5bd5'].forEach((c,j)=>rg.addColorStop(j/4,c));
  g.fillStyle=rg;g.beginPath();g.arc(ax,ay,34,0,7);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(ax,ay,30,0,7);g.fill();
  if(LOGO.complete&&LOGO.naturalWidth){g.save();g.beginPath();g.arc(ax,ay,28,0,7);g.clip();g.drawImage(LOGO,ax-28,ay-28,56,56);g.restore()}
  font(800,30);const ig=g.createLinearGradient(140,0,440,0);ig.addColorStop(0,'#d62976');ig.addColorStop(.5,'#962fbf');ig.addColorStop(1,'#4f5bd5');g.fillStyle=ig;g.fillText('@moon.sheep.studio',140,ay-2);
  font(600,19);g.fillStyle=C.mut;g.fillText('月月羊・Sony FE 鏡頭資料庫',140,ay+26);
  g.textAlign='right';font(600,19);g.fillStyle=C.mut;g.fillText('slowhawkfly.github.io/sony-fe-lens',W-60,ay-2);g.fillText('規格以原廠公布為準・上市價為新台幣',W-60,ay+26);g.textAlign='left';
  // 輸出
  let blob;try{blob=await new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(),'image/png'))}catch(e){if(btn){btn.disabled=false;btn.innerHTML=ICON.ig+'產生 IG 圖卡'}toast('這個瀏覽器無法產生圖片');return}
  const url=URL.createObjectURL(blob),name='lens-compare-'+it.map(x=>x.fw+(x.ft?'-'+x.ft:'')).join('_')+'.png';
  const file=typeof File==='function'?new File([blob],name,{type:'image/png'}):null;
  const canShare=!!(file&&navigator.canShare&&navigator.canShare({files:[file]}));
  showSheet('IG 圖卡',`<div class="igprev"><img src="${url}" alt="IG 比較圖卡預覽" width="540" height="675"><p class="mut">1080 × 1350（IG 直式貼文尺寸），配色跟著目前的亮暗模式。手機也可以長按圖片儲存。</p></div>`,
    `<button class="gbtn" id="igback" type="button">← 回比較</button>${canShare?`<button class="gbtn" id="igshare" type="button">${ICON.ig}分享</button>`:''}<button class="pbtn" id="igdl" type="button">${ICON.dl}下載圖片</button>`);
  $('igdl').onclick=()=>{const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()};
  if(canShare)$('igshare').onclick=async()=>{try{await navigator.share({files:[file],title:'鏡頭比較'})}catch(e){}};
  $('igback').onclick=openCmp;
}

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
function boot(){kp();quick();buildPanel();refresh();updCmp()}
const H0=readHash();
boot();
if(H0){if(H0.t==='lens')openLens(H0.k);else openCmp()}
live();
}
