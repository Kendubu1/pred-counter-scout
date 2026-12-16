'use strict'
const main=document.querySelector('main'),d=document.querySelector('dialog'),wide=matchMedia('(min-width:760px)')
const names={},catalog={},art={},ids={},cost={},why={},rich={},records={},cache=new Map(),data12={matches:{},ids:[],all:{}}
const cap=s=>s[0].toUpperCase()+s.slice(1),norm=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),slug=n=>ids[n]||n,img=n=>'<img alt="" loading="lazy" src="'+art[slug(n)]+'">'
const modes={lane:'Lane opponent',team:'Enemy hero',comp:'Team composition'},message=document.querySelector('.testNotice span')
let patch,totalGames=0,partial=false,heroes,items,perks,ets,skills,coach,reasons,cards,tips,augTips,kit,profile,power
let h,role,info,roleData,aug,et,cores,ci=0,byWins=true,mode='lane',target='',slot=0,custom=[null,null,null],prior=null,filter='All',swap=false,loadId=0
const current=()=>target,roleKey=()=>role,laneName=()=>cap(role),currentCore=()=>cores[ci],rd=()=>roleData
const label=k=>mode==='comp'?rich.idx.compLabels.find(x=>x.key===k)?.label||k:names[k]||k
const list=(xs,key)=>Object.fromEntries(xs.map(x=>[x[key],x]))
const count=rows=>({n:rows.length,w:rows.reduce((n,x)=>n+x.w,0)})
const rate=r=>r.n?pct(r.w/r.n):'—'
const summaryRate=r=>r.n?rate(r)+' · '+r.n+' games':'No games'
const sourcePath='../v6/'
const heroIcon=k=>'<img alt="" loading="lazy" src="../img/heroes/'+k+'.webp">'
const icon=(folder,k)=>'<img alt="" src="../img/'+folder+'/'+k.replace(/\.webp$/,'')+'.webp">'
const grouped=(rows,fn)=>{let m=new Map();for(let row of rows){let k=fn(row);if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(row)}return [...m].map(([key,v])=>({key,...count(v)})).sort((x,y)=>y.n-x.n)}
const ri=(id)=>{let i=data12.ids.indexOf(id);if(i===-1)i=data12.ids.push(id)-1;return i}
async function get(path){let r=await fetch('../../data/'+path+'.json',{cache:'no-cache'});if(!r.ok)throw Error(path+' '+r.status);return r.json()}
function traits(team){
let sums=[0,0,0,0,0,0,0]
for(let [k] of team){
let c=heroes[k]?.classes||[],tank=c.includes('Tank')||c.includes('Warden'),front=tank||c.includes('Fighter'),diver=!tank&&(profile[k]?.dive?profile[k].dive==='high':k==='scarlett'||(!front&&c.includes('Assassin')))
;[tank,front,power[k]?.powerType==='magical',power[k]?.powerType==='physical',kit[k]?.abilities.some(a=>a.heal)||false,kit[k]?.hardCount||0,diver].forEach((v,i)=>sums[i]+=Number(v))}
return ['tanks','frontline','magic','physical','healing','cc','dive'].filter((_,i)=>sums[i]>=[2,3,3,4,3,10,3][i]).map(x=>'comp/'+x)
}
function addGame(g){
totalGames++
g.teams.forEach((team,t)=>{
let enemy=g.teams[1-t],other=[...enemy.map(e=>'team/'+e[0]),...traits(enemy)]
for(let [key,l,,build,,,p] of team){
if(!heroes[key]||!l)continue
let w=Number(t===g.win),who=key+'/'+l,vs=other.concat(enemy.filter(e=>e[1]===l).map(e=>'lane/'+e[0]))
let perksBySlot=list((p||[]).map(k=>perks[k]).filter(Boolean),'slot')
let order=[...new Set((build||[]).filter(k=>items[k]?.rarity==='Epic'&&items[k].slot_type==='Passive'))].slice(0,6)
let minors=[perksBySlot.BLESSING_MINOR_1?.name,perksBySlot.BLESSING_MINOR_2?.name]
let core=order.length>=3?order.slice(0,3).join('>'):''
;(records[who]??=[]).push({w,vs,order,core,aug:perksBySlot.HERO_SPECIFIC_1?.id,et:perksBySlot.ETERNAL_1?.name,pair:minors.every(Boolean)?minors.join('|'):'',crest:(build||[]).find(k=>items[k]?.slot_type==='Crest'&&items[k].rarity==='Legendary'&&!k.endsWith('-crest'))})
if(order.length<4)continue
let bucket=data12.matches[who]??={},totals=data12.all[who]??={}
;(bucket[core]??=[]).push([w,order.slice(3).map(ri),vs.map(ri)])
order.slice(3).forEach((k,i)=>{let v=totals[i+'/'+k]??=[0,0];v[0]++;v[1]+=w})
}})
}
async function historyFeed(){
let path='aggregates/team-comps/'+encodeURIComponent(patch)+'/',coverage=await get(path+'coverage')
let days=new Set(),seen=new Set()
for(let seg of coverage.segments){for(let t=Date.parse(seg.from.slice(0,10));t<=Date.parse(seg.to);t+=86400000)days.add(new Date(t).toISOString().slice(0,10))}
let recent=[...days].sort().reverse()
for(let day of recent.slice(0,7)){
if(totalGames>=10000)break
try{
let resp=await fetch('../../data/'+path+day+'.jsonl.gz',{cache:'no-cache'})
if(!resp.ok)throw Error('Match file unavailable')
let buf=await resp.arrayBuffer(),bytes=new Uint8Array(buf)
let text=bytes[0]===31&&bytes[1]===139?await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(buf)
for(let line of text.trim().split('\n').reverse()){
if(totalGames>=10000)break
let g=JSON.parse(line);if(seen.has(g.id)||g.end<coverage.patchReleasedAt)continue
seen.add(g.id);addGame(g)
}
}catch(err){console.warn(err);partial=true}
}}
async function init(){
let [index,meta,hs,is,pc,eternal,adj,tag,review,sk,ar,er,co,re,ab,ki,pr,cl]=await Promise.all(['artifacts/index','artifacts/meta','catalog/heroes','catalog/items','aggregates/perk-catalog','game-data/eternals','artifacts/adjustments/index','aggregates/item-tags','aggregates/item-reviews','aggregates/skill-orders','aggregates/augment-reviews','aggregates/eternal-cards','aggregates/hero-coach-lines','aggregates/build-reasoning','aggregates/ability-tips','game-data/kit-index','game-data/kit-profiles','aggregates/classifications'].map(get))
patch=adj.patch;heroes=list(hs,'slug');items=list(is,'slug');perks=pc.perks;ets=list(eternal.eternals,'name');skills=sk.heroes;coach=co.heroes;reasons=re.heroes;cards=er.heroes;tips=ab.heroes;augTips=ar.heroes;kit=ki.heroes;profile=pr.heroes;power=list(cl.heroes,'hero')
Object.assign(rich,{idx:adj,tags:tag,reviews:review.items})
for(let x of index.heroes){names[x.slug]=x.name;catalog[x.slug]=x}
for(let [k,v] of Object.entries(tag.items)){if(!items[k])continue;ids[v.name]=k;art[k]='../img/items/'+k+'.webp';cost[k]=items[k].total_price||0}
message.textContent='Hero test · Patch '+patch
main.innerHTML='<p>Loading ranked matches for patch '+patch+'…</p>'
try{await historyFeed()}catch(err){partial=true;console.warn(err)}
for(let [id,c] of Object.entries(catalog)){
let lanes=['offlane','jungle','midlane','carry','support']
c.roles=[...new Set([...c.roles,...heroes[id].roles.map(x=>x.toLowerCase()),...lanes.filter(l=>records[id+'/'+l]?.length>=4)])].filter(x=>lanes.includes(x))
}
let key=location.hash.slice(1)
await hero(Object.hasOwn(catalog,key)?key:'shinbi',true)
}
function failed(err){console.error(err);main.innerHTML='<p>The main site data could not be loaded. <button class=link onclick="location.reload()">Retry</button> or <a href="../v6/">open the live site</a>.</p>'}
async function hero(key,first=false){
let request=++loadId;d.close();main.setAttribute('aria-busy','true')
try{
let data=cache.get(key)||await get('artifacts/'+key)
if(request!==loadId)return
cache.set(key,data);h=key;info=data;history.replaceState(null,'','#'+key)
changeLane(catalog[h].role);window.scrollTo(0,0)
}catch(err){if(request===loadId)failed(err)}finally{if(request===loadId)main.removeAttribute('aria-busy')}
}
function changeLane(l){
role=l;let who=h+'/'+role,rows=records[who]||[],guide=info.roles.find(x=>x.role===role)||info
data12.all[who]??={};data12.matches[who]??={}
let roleItems=guide.build.items.map(x=>x.slug),allAugs=guide.augments.map(v=>({...v,...count(rows.filter(x=>x.aug===v.id))})).sort((x,y)=>y.n-x.n)
let pool=Object.keys(art).filter(k=>items[k].rarity==='Epic'&&items[k].slot_type==='Passive').map(item=>({item,late100:rows.filter(x=>x.order.slice(3).includes(item)).length||0.001}))
let observed=new Set(Object.entries(records).filter(([k])=>k.startsWith(h+'/')).flatMap(([,v])=>v.map(x=>x.aug)))
allAugs.sort((a,b)=>Number(observed.has(b.id))-Number(observed.has(a.id))||b.n-a.n)
roleData={rows,guide,roleItems,pool,augs:allAugs.slice(0,3),borrowed:guide.role!==l}
mode='lane';target=grouped(rows,x=>x.vs.find(y=>y.startsWith('lane/')))[0]?.key.slice(5)||''
if(h==='shinbi'&&role==='offlane')target='grux'
aug=roleData.augs[0];et=null;slot=0;custom=[null,null,null];refreshDraft()
}
function refreshDraft(){
let {rows,guide}=rd(),selected=rows.filter(x=>x.aug===aug.id)
rd().ets=Object.values(ets).map(e=>{let matches=selected.filter(x=>x.et===e.name),broad=rows.filter(x=>x.et===e.name)
return {...e,...count(matches),all:count(broad),matches,broad}}).sort((a,b)=>b.n-a.n||b.all.n-a.all.n||Number(b.name===guide.fieldPick?.eternal?.name)-Number(a.name===guide.fieldPick?.eternal?.name))
et=rd().ets.find(x=>x.name===et?.name)||rd().ets[0]
let exact=selected.filter(x=>x.et===et.name)
let coreRows=[],seen=new Set()
function include(key){
if(!key||seen.has(key))return
let ks=key.split('>');if(ks.length!==3||ks.some(k=>!art[k]))return
seen.add(key)
let base=count(rows.filter(x=>x.core===key)),a=count(selected.filter(x=>x.core===key)),both=count(exact.filter(x=>x.core===key)),v=both.n?both:a.n?a:base
let priorRate=(base.w+50*((count(rows).w+1)/(rows.length+2)))/(base.n+50)
let title=({'oathkeeper':'Attack weaving','magnify':'Magic shred','megacosm':'Health burn','tainted-scepter':'Anti-heal','rapture':'Close combat','basilisk':'Armor shred','gaia-greaves':'Chase'})[ks[2]]||reasonTag(ks[2]).replace(/<[^>]+>/g,'')
coreRows.push({...v,key,items:ks.map(itemName),title,exact:!!both.n,scope:both.n?'Both picks':a.n?'Augment only':base.n?'All drafts':'Site build',adj:(v.w+100*priorRate)/(v.n+100)})
}
for(let group of [exact,selected,rows])for(let v of grouped(group,x=>x.core).slice(0,8))include(v.key)
include(rd().roleItems.slice(0,3).join('>'))
cores=coreRows;ci=0;sortRows();pickCore(0)
}
function sortRows(){cores.sort((x,y)=>Number(y.exact)-Number(x.exact)||Number(y.scope==='Augment only')-Number(x.scope==='Augment only')||(byWins?(Number(y.n>=30)-Number(x.n>=30)||(y.n>=30&&x.n>=30?y.adj-x.adj:0)):0)||y.n-x.n)}
function sortCores(flag){byWins=flag;let o=currentCore();sortRows();ci=cores.indexOf(o);draw()}
function pickCore(i){ci=i;d.close();prior=null;filter='All';expandedItems=false;custom=custom.map(n=>currentCore().items.includes(n)?null:n);lateMode=pathMode=null;draw()}
function selectAug(i){aug=rd().augs[i];et=null;refreshDraft()}
function selectEt(i){et=rd().ets[i];refreshDraft()}
function selectSlot(i){slot=i;draw()}
function state(){let items=currentCore().items;return {items,...nextPlan(items)}}
function needs(){return mode==='comp'?[rich.idx.compLabels.find(x=>x.key===target)?.needs]:(rich.idx.heroNeeds[target]||[]).map(x=>x.answer)}
function rankLate(items,order,j){
let {rows,roleItems}=rd(),used=[...items,...order.filter(Boolean)].map(slug),covered=used.flatMap(k=>rich.tags.items[k].answers)
let primary=rows.filter(x=>x.aug===aug.id&&x.et===et.name&&x.core===items.map(slug).join('>')),vs=target?rows.filter(x=>x.vs.includes(mode+'/'+target)):[]
return rd().pool.filter(v=>!used.includes(v.item)&&(v.late100>=1||roleItems.includes(v.item))).map(v=>{
let k=v.item,t=rich.tags.items[k],hit=t.answers.some(a=>needs().includes(a)),gap=t.answers.some(a=>needs().includes(a)&&!covered.includes(a)),idx=roleItems.indexOf(k),draft=primary.filter(x=>x.order[j+3]===k).length,enemy=vs.filter(x=>x.order.slice(3).includes(k)).length
let score=(gap&&(idx>=0||v.late100>=2)?14:0)+(idx>=0?10-idx:0)+Math.min(8,enemy*2)+Math.min(6,draft*3)+Math.min(7,Math.log2(v.late100+1))
return {...v,score,hit,hint:gap?'Covers a matchup need':draft?'Used after this core with both picks':idx>=0?'Included in the main site build':'Common role purchase'}
}).sort((x,y)=>y.score-x.score)
}

const pct=v=>(100*Math.max(0,Math.min(1,v))).toFixed(1)+'%'
function interval(o){
let p=o.w/o.n,z=1.96,d=1+z*z/o.n,c=(p+z*z/(2*o.n))/d,margin=z*Math.sqrt(p*(1-p)/o.n+z*z/(4*o.n*o.n))/d
return pct(Math.max(0,c-margin))+'–'+pct(Math.min(1,c+margin))
}
const badge=k=>`<span class=tinyitem>${img(k)}${itemName(k)}</span>`
const price=k=>cost[k].toLocaleString()+' g'
function scopes(){return current()?['both','enemy','core','role']:['both','role']}
function shortScope(m){return ({both:current()?'Core + matchup':'Same core',enemy:'Same matchup',core:'Same core',role:'Role-wide',fit:'Fit · Role-wide',manual:'Pinned · Exact'})[m]}
function paths(j){return j===2?['45','5','4','']:j?['4','']:['']}
function pathName(p){return p==='45'?'After 4 → 5':p?'After '+p:'Any order'}
function historyData(data,order,j,p){
if(!p)return data
let wanted=[...p].map(i=>[i-4,data12.ids.indexOf(slug(order[i-4]))]),key=j+'|'+JSON.stringify(wanted)
if(data.history.has(key))return data.history.get(key)
let out={}
for(let m of scopes())out[m]={[j]:{n:0,w:0,by:{}}}
for(let [same,vs,w,seq] of data.rows){
if(seq.length<=j||!wanted.every(([pos,num])=>seq[pos]===num))continue
let k=data12.ids[seq[j]]
for(let m in out){
if(m==='both'&&!(same&&vs)||m==='enemy'&&!vs||m==='core'&&!same)continue
let b=out[m][j],r=b.by[k]??={w:0,n:0}
b.n++;b.w+=w;r.n++;r.w+=w
}}
for(let m in out)for(let [k,r] of Object.entries(out[m][j].by)){
let base=data.role[j],item=base.by[k];r.baseline=item.n>=30?item.w/item.n:base.w/base.n;r.adj=(r.w+100*r.baseline)/(r.n+100)
}
data.history.set(key,out);return out
}
function nextPlan(items){
let order=custom.map(n=>items.includes(n)?null:n),data=lateSet(items),auto=[]
for(let j=0;j<3;j++){
let exact=historyData(data,order,j,paths(j)[0]).both[j]
if(order[j]){auto.push({md:'manual',p:paths(j)[0],r:exact.by[slug(order[j])]});continue}
let fit=rankLate(items,order,j),excluded=new Set([...items,...order.filter(Boolean)].map(slug)),trail=[]
search:for(let p of paths(j)){
let group=historyData(data,order,j,p)
for(let md of scopes()){
let available=Object.entries(group[md][j].by).filter(([k])=>!excluded.has(k)&&art[k]&&cost[k]&&rich.tags.items[k])
let eligible=available.filter(([,r])=>r.n>=30).sort(([a,x],[b,y])=>y.adj-x.adj||y.n-x.n||(fit.findIndex(v=>v.item===a)+1||999)-(fit.findIndex(v=>v.item===b)+1||999))
if(!eligible.length){trail.push((j?pathName(p)+' · ':'')+shortScope(md)+' ('+Math.max(0,...available.map(([,r])=>r.n))+')');continue}
let [k,r]=eligible[0]
order[j]=itemName(k);auto.push({md,r,p,trail,count:eligible.length});break search
}
}
if(!order[j]){order[j]=itemName(fit[0].item);auto.push({md:'fit',p:'',r:data.role[j].by[fit[0].item],trail,hint:fit[0].hint})}
}
return {order,auto}
}
function pathLine(s,j){
if(!j)return ''
let {p,md}=s.auto[j],k=slug(s.order[j]),exact=historyData(lateSet(s.items),s.order,j,paths(j)[0]).both[j].by[k]
let line=s.order.slice(0,j+1).map((n,i)=>'<span class="'+(i===j||p.includes(String(i+4))?'activeStep':'')+'">'+(4+i)+' '+badge(slug(n))+'</span>').join(' → ')
let note=md==='manual'?'Pinned item':md==='fit'?'Based on item effects':p===paths(j)[0]?'Matches the highlighted purchases in order':p?'Uses slot '+p+' alone. Too few games with both picks':'Uses general slot results. Too few games with your earlier picks'
return '<div class=sequence>'+line+'</div><div class=seqnote>'+note+'. Exact core'+(current()?' + matchup':'')+' with this order · '+(exact?exact.w+'W / '+(exact.n-exact.w)+'L in '+exact.n+(exact.n===1?' game':' games'):'0 games')+'</div>'
}
function pickReason(s,j){
let n=s.order[j],{md,r,count,trail,hint}=s.auto[j],k=slug(n)
let text=md==='manual'?'You pinned this item. Reset late items to resume automatic picks.':md==='fit'?'No available item reached 30 games. Chosen for fit · '+hint+'.':
(count===1?'Only available item with 30+ games':'Highest adjusted win rate among '+count+' available items with 30+ games')+' · '+pct(r.adj)+' adjusted · '+scopeTitle(md)+'.'
return pathLine(s,j)+'<b>'+n+'</b> · '+(why[n]||rich.reviews[k]||benefits(k))+'<div class=reasondata>'+text+'</div>'+(trail?.length?'<details class=trail><summary>Why broaden the sample?</summary>Each group below fell short of 30 games per available item. The largest item counts were '+trail.join(' · ')+'.</details>':'')
}
function explainRank(){
let s=state()
panel('Why these items?', '<p>'+names[h]+' · '+laneName()+' · '+(current()?label(current()):'All opponents')+'</p>'+s.items.map(n=>badge(slug(n))).join(' → ')+s.order.map((n,j)=>'<div class=selectedreason>'+img(n)+'<strong>Slot '+(j+4)+' · '+shortScope(s.auto[j].md)+'</strong>'+miniLate(s.auto[j])+'<div>'+pickReason(s,j)+'</div></div>').join('')+'<h3>How auto picks work</h3><p>We check '+scopes().map(scopeTitle).join(' → ')+'. The first group with an available item played at least 30 times decides the slot. We rank by adjusted win rate, then games played and matchup fit. If every group is too small, we use item fit.</p><p>Each slot excludes the core, pinned items and earlier picks. Results pool all ranks, augments and Eternals. Slot 5 matches slot 4. Slot 6 checks slots 4 and 5 together, then 5 alone, then 4 alone. We repeat the sample checks for each order before allowing any earlier picks. These rates describe separate slots, not the full build.</p>')
}

let pathMode=null,lateMode=null,lateSort='win',lastLate='',cache12=null
function lateSet(items){
const who=h+'/'+roleKey(),core=items.map(slug).join('>'),target=current()?mode+'/'+current():'',key=[who,core,target].join('|')
if(lastLate===key)return cache12
lastLate=key;lateMode=pathMode=null
let historyRows=[],result={both:[],core:[],enemy:[],role:[]},id=data12.ids.indexOf(target),base=data12.all[who]
for(let md in result)result[md]=[0,1,2].map(()=>({n:0,w:0,by:{}}))
for(let [seq,rows] of Object.entries(data12.matches[who]))for(let [w,order,opp] of rows){
let same=core===seq,vs=!target||opp.includes(id)
;historyRows.push([same,vs,w,order])
if(!same&&!vs)continue
for(let scope of same&&vs?['both','core','enemy']:same?['core']:['enemy']){
order.forEach((num,j)=>{let k=data12.ids[num],block=result[scope][j],cell=block.by[k]??={n:0,w:0};cell.n++;cell.w+=w;block.n++;block.w+=w})
}}
for(let j=0;j<3;j++){
let total=0,won=0
for(let [key,[n,w]] of Object.entries(base))if(key.startsWith(j+'/')){total+=n;won+=w;result.role[j].by[key.slice(2)]={n,w}}
Object.assign(result.role[j],{n:total,w:won})
for(let md in result)for(let [k,z] of Object.entries(result[md][j].by)){
let [n,w]=base[j+'/'+k],p=md!=='role'&&n>=30?w/n:won/total;z.baseline=p;z.adj=(z.w+100*p)/(z.n+100)
}}
Object.defineProperties(result,{rows:{value:historyRows,enumerable:false},history:{value:new Map()}});return cache12=result
}
function scopeTitle(md){return md==='role'?'All cores · All opponents':md==='enemy'?'Matchup · All cores':md==='core'||!current()?'Core · All opponents':'Core + matchup'}
function lateExplanation(k){
let {items,order}=state(),data=historyData(lateSet(items),order,slot,pathMode),blocks=scopes()
panel(k?itemName(k)+' · Slot '+(slot+4):'Reading late-item results',`<p>${names[h]} · ${laneName()} · All ranks · Patch ${patch}</p>${slot?'<h3>'+pathName(pathMode)+' '+[...pathMode].map(i=>badge(slug(order[i-4]))).join(' → ')+'</h3>':''}${items.map(n=>badge(slug(n))).join(' → ')}<p>${current()?modes[mode]+' · '+label(current()):'All opponents'}</p>${blocks.map(md=>{let b=data[md][slot],r=k?b.by[k]:b
return '<h3>'+scopeTitle(md)+'</h3><p>'+(r?.n?pct(r.w/r.n)+' observed · '+r.w+'W / '+(r.n-r.w)+'L · '+r.n+' games':'No matching games')+'</p>'+(r?.n?'<small>95% Wilson range · '+interval(r)+'</small>':'')+(k&&r?.n>=30?'<p>'+pct(r.adj)+' adjusted · '+pct(r.baseline)+' baseline</p>':'')}).join('')}
<h3>What counts</h3><p>One row per player who reached this slot. The core is the first three completed items in order. The matchup uses your chosen lane opponent, enemy hero or team trait. All augments and Eternals are pooled. Slot 5 checks slot 4 first. Slot 6 checks 4 → 5, then 5 alone, then 4 alone. Any order removes these conditions. For each order we check each available group before widening the order.</p>
<h3>How to compare</h3><p>At least 30 games per item are needed for adjusted ranking. We add 100 games of baseline weight from the same hero, role, item and slot across all cores and opponents. When that baseline has fewer than 30 games we use the hero’s overall rate at the slot. The baseline includes the selected games.</p><p>Smaller samples follow by game count. A high win rate can reflect being ahead, having the gold to finish an item or reaching a longer game. This comparison cannot isolate an item’s effect.</p><p>Shop sorting changes the view only. Auto picks use the first sample with an available item at 30+ games. Role-wide rates without purchase filters use the overall slot average as their baseline. Items in your core are excluded from the shop.</p>`)
}
function miniLate({r,md}){
return '<small class=quickrate>'+(r?pct(r.w/r.n)+' · '+r.n+(r.n===1?' game':' games')+(r.n<30?' · Small sample':''):md==='fit'?'No ranking':'No exact games')+'</small>'
}
function tray(mini=false){let s=state();return `<div class="tray ${mini?'miniTray':''}">${s.order.map((n,i)=>`<button onclick="chooseSlot(${i},${mini})" aria-pressed="${i===slot}"><i class="phoneOnly slotno">${s.auto[i].md==='manual'?'✓':''}${i+4}</i>${img(n)}<span><small>Slot ${i+4}</small><b>${n}</b>${miniLate(s.auto[i])}<small class="slotwhy">${i&&s.auto[i].md!=='manual'&&s.auto[i].md!=='fit'?pathName(s.auto[i].p)+'<br>':''}${shortScope(s.auto[i].md)}</small></span>${mini?'':reasonTag(slug(n))}</button>`).join('')}</div>`}
function pinShop(fn){let el=document.querySelector('#shop'),y=el.getBoundingClientRect().top;fn();draw();scrollBy(0,document.querySelector('#shop').getBoundingClientRect().top-y)}
function chooseSlot(i,go){pinShop(()=>{slot=i;tune=expandedItems=false;filter="All";lateMode=pathMode=null});if(go||mobileAfter())document.querySelector('#shop').scrollIntoView()}
function changeItem(k){tune=expandedItems=false;pinShop(()=>{lateMode=pathMode=null;prior=custom.slice();let before=state().order,idx=before.indexOf(itemName(k));if(idx>=0)custom[idx]=idx>slot&&!custom[idx]?null:before[slot];custom[slot]=itemName(k)});if(mobileAfter())document.querySelector('#shop').scrollIntoView()}
function rollback(){pinShop(()=>{lateMode=pathMode=null;custom=prior||[null,null,null];prior=null})}
function cleanPlan(){pinShop(()=>{lateMode=pathMode=null;custom=[null,null,null];prior=null})}
function setFilter(n){filter=n;expandedItems=tune=false;let top=document.querySelector('#shop').getBoundingClientRect().top;draw();if(top<0)document.querySelector('#shop').scrollIntoView()}
let tune=false,expandedItems=false
function mobileAfter(){return matchMedia('(max-width:759px)').matches}
matchMedia('(max-width:759px)').addEventListener('change',()=>{filter='All';expandedItems=false;draw()})
function latePool(items,order){
let data=lateSet(items)
if(!data.pooled){
let pools={}
for(let m of scopes()){
let b=pools[m]={n:0,by:{},m}
for(let [same,vs,w,seq] of data.rows){
if(m==='both'&&!(same&&vs)||m==='enemy'&&!vs||m==='core'&&!same)continue
b.n++
for(let id of new Set(seq)){let k=data12.ids[id],r=b.by[k]??={n:0,w:0};r.n++;r.w+=w}
}}
Object.defineProperty(data,'pooled',{value:pools})
}
let groups=Object.values(data.pooled)
return groups.find(b=>Object.entries(b.by).filter(([k,r])=>r.n>=30&&![...items,...order].includes(itemName(k))).length>=3)||groups.at(-1)
}
function needResults(){
let {items,order}=state(),b=latePool(items,order)
panel('Common alternatives','<p>'+names[h]+' · '+laneName()+' · '+scopeTitle(b.m)+' · '+b.n+' games</p><p>These items are sorted by how often players bought them in slots 4–6, in any order. Each player counts once per item. Win rates are observed results. Amber marks fewer than 30 games.</p><p>We look for three alternatives with at least 30 games each. We check '+scopes().map(scopeTitle).join(' → ')+', then use role results if needed. Filters narrow this same list by item effects.</p><p>The three suggested purchases above use adjusted win rates and your earlier choices. Tap Why these picks to see their evidence.</p>')
}
function changeNeed(value){expandedItems=false;pinShop(()=>filter=value)}
function pooledCard(k,b){
let z=b.by[k]
return '<div class=priorityReason>'+(z?z.w+'W · '+(z.n-z.w)+'L · Picked in '+pct(z.n/b.n)+' of games reaching slot 4'+(z.n<30?' · Small sample':''):'No purchases in this sample')+'</div>'
}
function toggleStock(el){let open=el.closest('.stock').classList.toggle('openitem');el.setAttribute('aria-expanded',open);el.querySelector('.morearrow').textContent=open?'⌃':'⌄'}
function reasonTag(k,shopping=false){
let t=rich.tags.items[k],enemy=current()
let needs=enemy?(mode==='comp'?[rich.idx.compLabels.find(x=>x.key===enemy)?.needs]:(rich.idx.heroNeeds[enemy]||[]).map(x=>x.answer)):[]
let labels={healing:'Anti-heal',tanks:'Vs. tanks',physical:'Physical defense',magic:'Magic defense',cc:'Vs. control',burst:'Burst defense',crit:'Crit defense',shields:'Shield break'}
let goal=shopping?({'Anti-heal':'healing',Tanks:'tanks','Magic defense':'magic',Armor:'physical','Crowd control':'cc','Burst defense':'burst'})[filter]:null
let preferred=[goal,...needs].find(x=>t.answers.includes(x))
let specific={'world-breaker':'Long fights',magnify:'Magic shred','orb-of-growth':'Scaling',oathkeeper:'Empowered hits','oblivion-crown':'Burst damage',caustica:'Magic penetration','wraith-leggings':'Finish kills',overseer:'Damage + healing',megacosm:'% health damage','sky-splitter':'% health damage',rapture:'Close combat',basilisk:'Armor shred',transference:'Shield sustain',spellbreaker:'Spell block'}
let effects={'Stacks up':'Scaling','Stronger healing on you':'Healing boost','Attack speed slow':'Slow attacks','Damage reduction':'Reduce damage','Magical armor shred':'Magic shred','Physical armor shred':'Armor shred','Move speed burst':'Move speed','Armor ignore':'Penetration','Attack speed burst':'Attack speed','Cooldown cut':'Cooldowns','Damage amp':'Boost damage','Execute':'Finish kills'}
let dmg=shopping&&filter==='Damage'?t.does.find(v=>/damage|On-hit|shred|ignore|execute/i.test(v)):null
let effect=dmg||t.does[0]
let label=dmg?(effects[dmg]||dmg):labels[preferred]||specific[k]||labels[t.answers[0]]||effects[effect]||effect||t.gives[0]?.label||'Utility'
return '<em class=whybadge>'+label+'</em>'
}
function phoneBrief(order,pick,block,alts,needs){
let n=order[slot],k=slug(n),{md,p,r}=pick
let source=md==='manual'?'Pinned':md==='fit'?'Item fit · Role-wide results':shortScope(md)+' · '+pct(r.adj)+' adjusted'


return `<div class="phoneOnly brief"><div class=rowline><button onclick="inspectItem('${k}')">${n} ›</button></div><p>${why[n]||rich.reviews[k]||benefits(k)}</p><div class=source>${source}</div><div class=rowline><button class=link style="color:#c4afff;font-size:13px" onclick="explainRank()">Why these picks? ›</button>${prior?'<button onclick="rollback()">Undo</button>':''}${custom.some(Boolean)?'<button onclick="cleanPlan()">Reset</button>':'<button onclick="show(&quot;build&quot;)">Full build ›</button>'}</div></div>
<div class="phoneOnly rowline toolsline"><b>Replace slot ${slot+4}</b><select aria-label="Find items by need" onchange="changeNeed(this.value)">${needs.map(n=>`<option value="${n}" ${n===filter?'selected':''}>${n==='All'?'All needs':n==='Matchup'?'Matchup fit':n}</option>`).join('')}</select></div>
<div class="phoneOnly poolnote"><button onclick="needResults()">Most played in slots 4–6 · ${shortScope(block.m)} ›</button></div>`
}
function altRow(k,j,b){
let z=b.by[k],n=itemName(k)
return `<div class="phoneOnly altrow"><button class=altopen aria-expanded=false onclick="toggleStock(this)">${img(k)}<span><b>${n} <i class=morearrow>⌄</i></b>${reasonTag(k,true)}</span><span class="altstats ${z&&z.n<30?'warnrate':''}"><b>${z?pct(z.w/z.n):'—'}</b><small>${z?.n||0} ${z?.n===1?'game':'games'}</small></span></button><button class=add aria-label="Use ${n} in slot ${slot+4}" onclick="changeItem('${k}')">${j>=0?'Swap':'Use'}</button></div>`
}
function desktopShop(order,block,results,available,total){
let picks=state().auto
return `<section id=shop class="shop desktopShop">
<div class=bar><div class=actions><h2>After the core</h2><span class=subtitle>${swap?'Custom build':currentCore().title} · ${current()?'vs. '+label(current()):laneName()}</span></div><div class=actions>${prior?'<button onclick="rollback()">Undo</button>':''}${custom.some(Boolean)?'<button onclick="cleanPlan()">Reset items</button>':''}<button onclick="explainRank()">Why these picks? ›</button><button onclick="show('build')">Full build · ${total.toLocaleString()} gold ›</button></div></div>
<div class=recgrid>${order.map((n,i)=>{
let k=slug(n),{md,r,count}=picks[i]
return `<article class="latepick ${slot===i?'active':''}"><button aria-pressed="${slot===i}" onclick="chooseSlot(${i},false)">
<div class=pickedline><span>${slot===i?'✓ ':''}Slot ${4+i}${md==='manual'?' · Pinned':''}</span><span>${shortScope(md)}</span></div>
<div class=itemhead>${img(k)}<span><b>${n}</b>${reasonTag(k)}</span><span class="winbox ${r?.n<30?'warnrate':''}"><b>${r?pct(r.w/r.n):'—'}</b><small>${r?r.n+' games':'No sample'}</small></span></div>
<div class=explain>${why[n]||rich.reviews[k]||benefits(k)}</div></button>
<div class=cardfoot><span>${count?pct(r.adj)+' adjusted'+(count===1?' · Only eligible pick':''):md==='manual'?'Your choice':'Chosen for fit'}</span><button onclick="inspectItem('${k}')">Stats & effects ›</button></div></article>`}).join('')}</div>
<div class=bar><div class=actions><h3>Slot ${slot+4} alternatives</h3><button onclick="needResults()">Most played in slots 4–6 · ${shortScope(block.m)} ›</button></div><button class=link onclick="lateExplanation('${slug(order[slot])}')">${order[slot]} results ›</button></div>
<div class=filters>${available.map(n=>`<button onclick="changeNeed('${n}')" aria-pressed="${filter===n}">${n==='All'?'All needs':n}</button>`).join('')}</div>
<div class="inventory ${expandedItems?'expanded':''}">${results.map(({item:k},idx)=>`<article class="stock ${idx>=6?'morestock':''}">${altRow(k,-1,block)}${pooledCard(k,block)}<p>${rich.reviews[k]||benefits(k)}</p><button class=link onclick="inspectItem('${k}')">Stats & effects ›</button></article>`).join('')}</div>
${results.length>6?`<button class=morebutton onclick="expandedItems=!expandedItems;this.previousElementSibling.classList.toggle('expanded',expandedItems);this.textContent=expandedItems?'Show fewer ↑':'Show all ${results.length} alternatives ↓';if(!expandedItems)document.querySelector('#shop').scrollIntoView()">${expandedItems?'Show fewer ↑':'Show all '+results.length+' alternatives ↓'}</button>`:''}</section>`
}
function shop(){
let {items,order}=state(),all=items.concat(order),total=all.reduce((sum,n)=>sum+cost[slug(n)],0),pool=rd().pool.filter(o=>o.late100>0&&!items.includes(itemName(o.item))).sort((u,v)=>v.late100-u.late100)
let pick=state().auto[slot];pathMode??=pick.p;lateMode??=scopes().includes(pick.md)?pick.md:'both';let data=historyData(lateSet(items),order,slot,pathMode);let block=data[lateMode][slot]
for(let k of Object.keys(block.by))if(!items.includes(itemName(k))&&!pool.some(o=>o.item===k)&&art[k]&&cost[k])pool.push({item:k,late100:0})
for(let n of order)if(!pool.some(o=>o.item===slug(n)))pool.unshift({item:slug(n),late100:0})
let ranked=rankLate(items,order.map((n,j)=>j<slot?n:null),slot),byKey=new Map(ranked.map(v=>[v.item,v]))
pool.sort((a,b)=>(byKey.has(a.item)?ranked.indexOf(byKey.get(a.item)):999)-(byKey.has(b.item)?ranked.indexOf(byKey.get(b.item)):999))
let threats=ranked.filter(v=>v.hit||v.pr===4).map(v=>v.item),filters={'All':()=>true,'Matchup':o=>threats.includes(o.item),'Anti-heal':o=>o.answers.includes('healing'),'Tanks':o=>o.answers.includes('tanks'),'Magic defense':o=>o.answers.includes('magic'),'Armor':o=>o.answers.includes('physical'),'Crowd control':o=>o.answers.includes('cc'),'Burst defense':o=>o.answers.includes('burst'),'Damage':o=>o.does.some(v=>/damage|On-hit|shred|ignore|execute/i.test(v))}
{
block=latePool(items,order)
for(let k of Object.keys(block.by))if(!pool.some(o=>o.item===k)&&art[k]&&cost[k]&&rich.tags.items[k])pool.push({item:k,late100:0})
pool=pool.filter(o=>!all.includes(itemName(o.item))).sort((x,y)=>(block.by[y.item]?.n||0)-(block.by[x.item]?.n||0))
}
let available=Object.keys(filters).filter(k=>pool.some(o=>filters[k]({...rich.tags.items[o.item],item:o.item})))
if(!available.includes(filter))filter='All'
let results=pool.filter(o=>filters[filter]({...rich.tags.items[o.item],item:o.item}))
if(!mobileAfter())return desktopShop(order,block,results,available,total)
let alternatives=results.filter(o=>itemName(o.item)!==order[slot])
return `<section class="shop ${tune?'tuning':''}" id=shop><div class=bar><h2>After the core</h2><span class=total>${total.toLocaleString()} gold · 6 items</span></div><p>Choose a slot to compare results. Slots 5 and 6 follow your earlier picks. Auto picks use adjusted win rate with 30+ games per item.</p>
<div class=rankhead><b>${current()?'Auto picks vs. '+label(current()):'Ranked by core and lane'}</b><button class=link onclick="explainRank()">Why these items? ›</button></div><div class=shoptools>${tray()}<div class=bar><button class=link onclick="show('build')">Full build ›</button><span class=slottext>Editing slot ${slot+4}</span><div>${prior?'<button class=reset onclick="rollback()">Undo　</button>':''}<button class=reset onclick="cleanPlan()">Reset late items</button></div></div></div>
<div class=selectedreason>${pickReason(state(),slot)}</div>${mobileAfter()?phoneBrief(order,pick,block,alternatives,available):lateTools(data)}<div class=filters>${available.map(n=>`<button onclick="setFilter('${n}')" aria-pressed="${filter===n}">${n}${n==='All'?' ('+pool.length+')':''}</button>`).join('')}</div>
${!mobileAfter()&&filter==='Matchup'?'<p>Items that answer '+label(current())+' based on their effects. Rates follow the sample selected above.</p>':''}
<div class="inventory ${expandedItems?'expanded':''}">${results.map(o=>{let k=o.item,t=rich.tags.items[k],j=order.indexOf(t.name)
return `<article class="stock ${j===slot?'chosen':alternatives.indexOf(o)>=4?'moreitem':''}">${altRow(k,j,block)}<button class=identity onclick="inspectItem('${k}')">${img(k)}<span><b>${t.name}</b><small>${block.by[k]?pct(block.by[k].n/block.n)+' picked in slot '+(slot+4):'Slot '+(slot+4)+' · No purchases'}</small></span><span>${price(k)}</span></button>${mobileAfter()?pooledCard(k,block):lateCard(k,block)+'<span class=priorityReason>'+(byKey.get(k)?.hint||'Already in your build')+'</span>'}<div class=chips>${t.answers.map(v=>'<span class=answer>'+rich.tags.answerLabel[v]+'</span>').join('')}${t.does.slice(0,2).map(v=>'<span>'+v+'</span>').join('')}</div><p>${rich.reviews[k]||benefits(k)}</p><div class=bar><button class=link onclick="inspectItem('${k}')">Stats & effects ›</button><button class=add ${j===slot?'disabled':''} onclick="changeItem('${k}')">${j===slot?'✓ Slot '+(j+4):j>=0?'Swap '+(j+4)+' ↔ '+(slot+4):'Use in slot '+(slot+4)}</button></div></article>`}).join('')}</div>${alternatives.length>4?`<button class="phoneOnly showmore" onclick="expandedItems=!expandedItems;this.previousElementSibling.classList.toggle('expanded',expandedItems);this.textContent=expandedItems?'Show fewer ↑':'Show all ${alternatives.length} alternatives ↓';if(!expandedItems)document.querySelector('.toolsline').scrollIntoView()">${expandedItems?'Show fewer ↑':'Show all '+alternatives.length+' alternatives ↓'}</button>`:alternatives.length?'':'<p class=phoneOnly>No other items match this filter.</p>'}<div class="phoneOnly rowline bottomlinks"><button onclick="lateExplanation('${slug(order[slot])}')">Selected item results ›</button><button onclick="needResults()">How results work ›</button></div></section>`
}
function sixBuild(st){
let all=st.items.concat(st.order),gold=all.reduce((sum,n)=>sum+cost[slug(n)],0)
function group(start,title){
return `<div class=sixHalf><div class=sixHead>${title}</div><div class=sixItems>${all.slice(start,start+3).map((n,i)=>{
let k=slug(n),pos=start+i,pinned=pos>=3&&st.auto[pos-3].md==='manual'
return `<button class=sixPick onclick="inspectItem('${k}')" title="Slot ${pos+1} · ${n}${pinned?' · Pinned':''}"><span class="slotIndex ${pinned?'pinned':''}">${pos+1}${pinned?' ✓':''}</span>${img(n)}<span class=sixText><b>${n}</b>${reasonTag(k)}</span></button>`
}).join('')}</div></div>`
}
return `<section class=sixBuild aria-label="Six-item purchase order">${group(0,`<div>Core <span> · ${swap?'Custom build':currentCore().title}</span></div>`)}${group(3,`<div>After the core</div><button onclick="show('build')">Full build · ${gold.toLocaleString()} gold ›</button>`)}</section>`
}
function panel(title,html){d.className='rich';d.innerHTML=`<div class=bar><h2 id=title>${title}</h2><button class=close aria-label="Close" onclick="d.close()">×</button></div>${html}`;if(!d.open)d.showModal();d.scrollTop=0}
function itemName(k){return rich.tags.items[k]?.name||k}
function benefits(k){let t=rich.tags.items[k];return t?[...t.answers.map(a=>rich.tags.answerLabel[a]),...t.does].join(' · '):''}
function facts(k){let t=rich.tags.items[k];return !t?'':`<div class=tags>${t.gives.map(v=>'<span>'+v.v+(v.pct?'%':'')+' '+v.label+'</span>').join('')}</div><p>${benefits(k)}</p>${t.unique.map(v=>'<p>'+v+'</p>').join('')}`}
const btn=(txt,fn)=>`<button class=link onclick="${fn}">${txt} ›</button>`
const head=(title,action='')=>`<div class="${wide.matches?'heading':'bar'}"><h2>${title}</h2>${action}</div>`
const action=(text,k)=>btn(text,"show('"+k+"')")
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const detail=k=>rich.reviews[k]||benefits(k)
function inspectItem(k){panel(itemName(k),'<div class=listitem>'+img(k)+'<span>'+price(k)+'</span></div><p>'+detail(k)+'</p>'+facts(k))}
function explanation(a){return augTips[h]?.[role]?.[a.id]||a.note||'Choose based on your preferred playstyle. No lane tip yet.'}
function eReason(e){let text=cards[h]?.[role]?.[e.name]
if(text&&rd().augs.some(v=>v!==aug&&text.includes(v.name)))text=''
return text||e.major||e.archetype}
function minorInfo(e){
let pairs=grouped(e.matches,x=>x.pair),all=grouped(e.broad,x=>x.pair),pair=pairs[0]||all[0],ms=pair?.key.split('|')||e.recommend?.default||[e.minorSlot1[0].name,e.minorSlot2[0].name]
return {ms,source:pair?(pairs.length?aug.name:'All drafts')+' · '+pair.n+' games':'Suggested pair',html:ms.map((n,i)=>`<span>${icon('blessings',norm(n))}${n}</span>`).join('')}
}
function draft(){
let {augs,ets,guide,rows}=rd(),mi=minorInfo(et),crest=grouped(rows.filter(v=>v.aug===aug.id),v=>v.crest)[0]||grouped(rows,v=>v.crest)[0],crestName=items[crest?.key]?.display_name||guide.fieldPick?.crest?.name
let shown=ets.slice(0,3);if(!shown.includes(et))shown[2]=et
return head('Augment',action('Compare','aug'))+(rd().borrowed?'<small class=laneNote>'+laneName()+' · '+rows.length+' games. Guide fallback uses '+cap(rd().guide.role)+'.</small>':'')+`<div class=grid>${augs.map((v,i)=>`<button class=option onclick="selectAug(${i})" aria-pressed="${v===aug}">${icon('augments',v.id)}<b>${esc(v.name)}</b><small>${v.n?rate(v)+' · '+v.n+' games':'No games'}</small></button>`).join('')}</div><p class="tight aug-note">${esc(explanation(aug))}</p>
<div class=subhead><b>Eternal</b>${action('Compare all','ets')}</div>
<div class=controls>${shown.map(e=>`<button class=etline aria-pressed="${et===e}" onclick="selectEt(${ets.indexOf(e)})">${icon('eternals',e.id)}<span><b>${e.name}</b><small>${e.n?rate(e)+' · '+e.n+' games':'No games'}</small></span></button>`).join('')}</div>
<div class=leadpair><b>${et.name} + ${aug.name}</b><span class=tag>${et.n<30?'Small sample':'All ranks'}</span></div><p class=whyfit>${esc(eReason(et))}</p>
<button class=minorButton onclick="show('ets')"><div class=cap>Minors · ${esc(mi.source)}</div><div class=minor>${mi.html}</div></button>
${crestName?`<button class=crestline onclick="show('crest')">${icon('crests',crest?.key||norm(crestName))}<div><div class=cap>Crest</div><b>${esc(crestName)}</b></div><span class=tag>${crest?crest.n+' games':'Suggested'}</span><i>›</i></button>`:''}`
}
function coreLine(o){
return `<button class="corepick scorepick" onclick="pickCore(${cores.indexOf(o)})" aria-pressed="${o===currentCore()}"><span class=triplet>${o.items.map(img).join('')}</span><span><b class=kind>${o.title}</b><em class=scopeNote>${o.scope}${o.n&&o.n<30?' · Low data':''}</em></span><span><b>${rate(o)}</b><small>${o.n} ${o.n===1?'game':'games'}</small></span></button>`
}
function coreDeck(){
let selected=currentCore(),top=cores.slice(0,3)
if(!top.includes(selected))top.push(selected)
let plan=reasons[h]?.[role]?.optimizer,hasPlan=rd().roleItems.slice(0,3).every(k=>selected.items.includes(itemName(k)))
let note=hasPlan&&plan?.synergy?plan.synergy:([coach[h]?.[role]?.line,rd().borrowed?'Showing '+laneName()+' results. Suggested items use the '+cap(rd().guide.role)+' guide when data is sparse.':'',selected.exact?'Seen with '+aug.name+' and '+et.name+' in '+selected.n+(selected.n===1?' game.':' games.'):''].filter(Boolean).join(' ')||detail(slug(selected.items[2])))
let k=selected.items.map(slug),total=k.reduce((s,x)=>s+cost[x],0)
return head('Choose a core',action('Compare','cores'))+`<div class=coredeck><div class=flowhead><b>${esc(aug.name)} + ${et.name}</b></div>
<div class=scoretools><div class=sorter><button aria-pressed="${byWins}" onclick="sortCores(true)">Adjusted win %</button><button aria-pressed="${!byWins}" onclick="sortCores(false)">Most played</button></div>${action('How it works','about')}</div>
<small class=thin>${cores.some(o=>o.n>=30)&&byWins?'Adjusted ranking within each group at 30+ games.':'Fewer than 30 games are sorted by popularity.'} Both picks first.</small>
${top.map(coreLine).join('')}<div class=corefocus><div><b>${selected.title}</b><strong>${total.toLocaleString()} gold</strong></div><small>${selected.n?selected.w+'W · '+(selected.n-selected.w)+'L · '+rate(selected)+' won · '+(selected.n>=30?pct(selected.adj)+' adjusted':'Small sample'):'Main site suggestion · No exact orders'}</small></div>
<p>${esc(note)}</p>${k.map((v,i)=>`<button class=iteminfo onclick="inspectItem('${v}')"><div class=num>${i+1}</div>${img(v)}<span><b>${itemName(v)}</b>${reasonTag(v)}<small>${esc(detail(v))}</small></span></button>`).join('')}
<div class=corejump>${btn('After the core',"chooseSlot(slot,true)")}${action('Full build','build')}</div></div>`
}
function pickList(kind){
let choices=kind==='comp'?rich.idx.compLabels.map(x=>x.key):Object.keys(names)
let rows=rd().rows
panel(kind==='hero'?'Choose hero':modes[kind],`<input type=search aria-label="Search" placeholder="Search…" oninput="searchList(this.value)">${kind==='hero'?'':btn('Clear matchup',"setTarget('"+kind+"','')")}<div class=heroChoices>${choices.map(k=>{
let stats=count(rows.filter(v=>v.vs.includes(kind+'/'+k)))
let title=kind==='comp'?rich.idx.compLabels.find(x=>x.key===k).label:names[k]
return `<button class=listitem onclick="${kind==='hero'?"hero('"+k+"')":"setTarget('"+kind+"','"+k+"')"}">${kind==='comp'?'':heroIcon(k)}<span><b>${esc(title)}</b><small>${kind==='hero'?catalog[k].roles.map(cap).join(' · '):summaryRate(stats)}</small></span></button>`
}).join('')}</div><small id=noresults hidden>No matching heroes</small>`)
}
function searchList(q){let n=0;d.querySelectorAll('.heroChoices button').forEach(x=>{let yes=x.textContent.toLowerCase().includes(q.toLowerCase());x.style.display=yes?'flex':'none';n+=Number(yes)});d.querySelector('#noresults').hidden=!!n}
function setTarget(m,k){d.close();mode=m;target=k;filter='All';pathMode=lateMode=null;draw()}
function changeMode(m){if(mode===m)return pickList(m);setTarget(m,m==='comp'?'magic':mode==='comp'?'':target)}
function versus(){return rd().rows.filter(x=>x.vs.includes(mode+'/'+target))}
function match(){
let stats=count(versus()),other=count(rd().rows.filter(x=>!x.vs.includes(mode+'/'+target))),model=mode==='lane'&&rd().guide.matchups?.find(x=>x.enemySlug===target)
let text=(!rd().borrowed&&model?.gameplan)||rich.idx.heroTips[target]?.playAgainst||''
let counters=rd().pool.filter(v=>rich.tags.items[v.item].answers.some(a=>needs().includes(a))).sort((a,b)=>b.late100-a.late100).slice(0,3)
return head('Matchup',action('Breakdown','match'))+`<div class=scopebar>${Object.keys(modes).map(m=>`<button aria-pressed="${m===mode}" onclick="changeMode('${m}')">${m==='lane'?'Lane':m==='team'?'Enemy hero':'Team comp'}</button>`).join('')}</div>
<button class=selectscope onclick="pickList(mode)">${target&&mode!=='comp'?heroIcon(target):''}${target?label(target):'Choose opponent'}<i>⌄</i></button>
${target?`<div class=mtop><div><strong>${rate(stats)}</strong><small>${stats.n} games · ${stats.n<30?'Low data':'All ranks'}</small></div><div><b>${rate(other)}</b><small>Other games</small></div></div>
<p>${esc(text||'Look for items that cover the damage and control threats below.')}</p><div class=cap>Items by need</div>${counters.map(({item:k})=>`<button class=counterRow onclick="inspectItem('${k}')">${img(k)}<b>${itemName(k)}</b>${reasonTag(k)}</button>`).join('')}`:''}`
}
function leveling(){
let s=skills[h],abil=heroes[h].abilities
return head('Leveling',action('Levels 1–18','levels'))+(s?`<div class=marks>${s.maxOrder.map(o=>`<span title="${esc(o.name)}">${icon('abilities',abil.find(a=>a.key===o.key)?.image.split('/').pop())}${o.key}</span>`).join('<i>→</i>')}</div><div class=skillbar>Ultimate<b>${s.ultLevels.join(' · ')}</b></div>`:'<small>Level data unavailable</small>')
}
function show(k){
let r=rd(),row=r.rows
if(k==='about')return panel('About these picks',`<p>Patch ${patch} · ${totalGames.toLocaleString()} ranked matches · All ranks. ${partial?'Some match files were unavailable.':''}</p><p>Data refreshes from Pred Scout on page load. We read up to seven recent match days and 10,000 games. Each lane uses its own results. Rates below 30 games can swing sharply.</p><p>Core comparisons use the first three completed epic items in order. Exact augment and Eternal matches come first, then the augment across Eternals, then the lane. With 30 games we blend observed results with 100 games of baseline weight using the same lane and purchase order, smoothed toward the lane average.</p><p>Site builds are suggestions from the main guide. Late items use purchase sequences when available, then item fit. Winning players often finish more items, so comparisons cannot prove that an item caused a win.</p>`)
if(k==='aug')return panel('Choose augment',r.augs.map((a,i)=>`<button class=listitem onclick="selectAug(${i})">${icon('augments',a.id)}<span><b>${esc(a.name)} · ${summaryRate(a)}</b><small>${esc(explanation(a))}</small></span></button>`).join(''))
if(k==='ets')return panel('Eternals · '+esc(aug.name),[et,...r.ets.filter(x=>x!==et)].map(e=>{
let m=minorInfo(e)
return `<button class=etChoice onclick="selectEt(${r.ets.indexOf(e)})"><div class=listitem>${icon('eternals',e.id)}<span><b>${et===e?'✓ ':''}${e.name} · ${summaryRate(e)}</b><small>${esc(eReason(e))}</small></span></div><div class=minor>${m.html}</div><small>${m.source}</small>${m.ms.map((n,i)=>'<p>'+esc(e['minorSlot'+(i+1)].find(v=>v.name===n)?.desc)+'</p>').join('')}</button>`
}).join(''))
if(k==='cores')return panel('Compare cores',cores.map((o,i)=>`<button class="combo flowline" onclick="pickCore(${i})"><b>${o.title} · ${summaryRate(o)}</b><div>${o.items.map(n=>badge(slug(n))).join(' → ')}</div><small>${o.scope} ${o.n?' · '+o.w+'W / '+(o.n-o.w)+'L · 95% range '+interval(o):''}</small></button>`).join(''))
if(k==='build'){let s=state();return panel('Purchase order',[...s.items,...s.order].map(pathItem).join('')+btn('Why these picks?','explainRank()'))}
if(k==='levels')return panel('Leveling order',skills[h].sequence.map((key,i)=>'<div class=listitem><b>'+ (i+1)+' · '+key+'</b><span>'+esc(heroes[h].abilities.find(a=>a.key===key)?.display_name)+'</span></div>').join(''))
if(k==='match')return panel('Matchup breakdown','<p>'+esc(target?label(target):'All opponents')+' · '+summaryRate(count(target?versus():row))+'</p>'+ (mode==='comp'?'':(rich.idx.heroNeeds[target]||[]).map(v=>'<p>'+esc(v.why)+'</p>').join(''))+'<h3>Most common purchases</h3>'+grouped((target?versus():row).flatMap(x=>x.order.map(item=>({item,w:x.w}))),x=>x.item).slice(0,10).map(v=>'<button class=listitem onclick="inspectItem(\''+v.key+'\')">'+img(v.key)+'<b>'+itemName(v.key)+'</b><small>'+summaryRate(v)+'</small></button>').join(''))
if(k==='crest')return panel('Crests · '+laneName(),grouped(row,x=>x.crest).map(x=>'<div class=listitem>'+icon('crests',x.key)+'<span>'+esc(items[x.key]?.display_name)+' · '+summaryRate(x)+'</span></div>').join('')||'No games with a completed crest.')
if(k==='learn')return panel('Learn '+names[h],'<p>'+esc(coach[h]?.[role]?.line)+'</p>'+heroes[h].abilities.map(a=>'<div class=listitem>'+icon('abilities',a.image.split('/').pop())+'<span><b>'+esc(a.display_name)+'</b><small>'+esc(tips[h]?.[a.key])+'</small></span></div>').join(''))
if(k==='explore')return panel('Explore Pred Scout',[['','Pick & Build'],['bans.html','Most banned'],['tanks.html','Tankiest builds'],['coach.html','Game review'],['reports.html','Player reports'],['ban-planner.html','Ban planner'],['climb.html','Ranked guide'],['../learn-eternals.html','Learn Eternals'],['squad.html','5-stack picker'],['livedraft.html','Live draft counter'],['changes.html','What’s new'],['about.html','About']].map(([url,name])=>'<a class=listitem href="../v6/'+url+'">'+name+' ↗</a>').join(''))
}
function pathItem(n,i){return `<button class="pick late" onclick="inspectItem('${slug(n)}')"><div class=num>${i+1}</div>${img(n)}<span><b>${n}</b><small>${esc(detail(slug(n)))}</small></span></button>`}
function draw(){
if(!info)return
let pc=wide.matches,st=state(),list=catalog[h].roles,actions=(pc?btn('After the core ↓','chooseSlot(slot,true)'):'')+action('Learn '+names[h],'learn')+`<a href="../v6/?counter=${h}&lane=${role}">How to beat ↗</a>`+action('Explore','explore')
document.title=names[h]+' · Pred Scout hero test'
let lanes=`<nav class="lanes count${list.length}" aria-label="Choose lane">${list.map(l=>`<button aria-pressed="${role===l}" onclick="changeLane('${l}')">${cap(l)}</button>`).join('')}</nav>`
main.innerHTML=`<header><div class=row>Pred Scout</div>${pc?'<div class=toolnav>'+actions+'</div>':''}<button onclick="show('about')">${totalGames.toLocaleString()} matches · ${patch} ⓘ</button></header>${pc?'':'<div class=mobiletools>'+actions+'</div>'}
<div class="${pc?'roster':'bar duel'}"><button class="row hero" onclick="pickList('hero')">${heroIcon(h)}<div><strong>${names[h]} ⌄</strong><small>${laneName()}</small></div></button>${pc?lanes:'<em>VS</em>'}<button class="${pc?'foe':'row enemy'}" onclick="pickList(mode)">${target&&mode!=='comp'?heroIcon(target):''}<div><div class=cap>${modes[mode]}</div><b>${target?label(target):'Choose'}</b></div><i>⌄</i></button></div>
${pc?sixBuild(st):lanes}
<div class="${pc?'desk':'phoneGuide'}"><section class="pane draft">${draft()}</section><section class=pane>${coreDeck()}</section><div class=side><section class="pane match">${match()}</section><section class="pane skill">${leveling()}</section></div></div>${shop()}<footer>Pred Scout · ${names[h]} · ${laneName()} · Patch ${patch}</footer>`
}
d.onclick=e=>{if(e.target===d&&e.clientY<d.getBoundingClientRect().top)d.close()}
init().catch(failed)
