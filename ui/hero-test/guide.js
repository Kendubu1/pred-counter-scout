
const {lanes,art,skills,heroes,cost}=snapshot.DATABASE,main=document.querySelector('main'),d=document.querySelector('dialog')
let h=+(location.hash==='#shinbi'),a=0,enemy=h?'Grux':'Shinbi',swap=false
const names=['Grux','Shinbi'],slug=n=>n.toLowerCase().replaceAll("'","").replaceAll(' ','-'),img=n=>'<img alt="" src="'+art[slug(n)]+'">'
const link=(t,k)=>'<button class="link" onclick="show(\''+k+'\')">'+t+' ›</button>'
const tips=[
['Red Mist rewards long fights with faster attacks.','Keep hitting heroes to build power and armor with Doom.','Red Mist speeds up your basics around marked enemies. Keep landing hits to refresh Doom and gain power and armor every three seconds.','From the Abyss','Regenerate health during hero combat or while out of enemy vision.','Adaptive Plating','Gain armor matching incoming damage as you take hits, up to ten stacks.'],
['Heal once you reach full Bloodlust stacks.','Mark one target to deal more damage and take less in return.','Stick to the same hero to reach full Bloodlust. Your basics refresh the Thraex mark, giving you an advantage while you trade.','Savage Strikes','Repeated attacks against a hero build bonus damage and heal you.','Ferocity','Gain attack speed each second you stay in hero combat.'],
['Choose Blink when you need to reposition more often.','Extra health gives you room to survive a deep engage.','Blink helps you close the gap. Krix increases maximum health as you level, giving you time to fight after committing. This is a situational pairing.','Voracity','Last hits restore health and give extra gold.','Feeding Frenzy','Gain attack speed for each nearby enemy hero.'],
['Finish your basic attack chain for bonus magic damage.','Cast between attack chains to regenerate mana for the next trade.','Crescendo rewards the last basic hit. Use a spell to start a trade, finish the chain, then back off. Aion stacks mana regeneration on casts and pays gold for spell damage to heroes.','Sacrifice','Ability hits on heroes restore missing mana. Kills restore more.','Arcane Resonance','Mana regeneration speeds up basic ability cooldowns.'],
['All Kill resets if its target dies during the ultimate.','Aion supplies mana for follow-up spells after a takedown.','Encore resets All Kill on a successful finish. Aion supports repeated spell casts, and Sacrifice restores mana after a kill so you can chase the next target.','Sacrifice','Kills restore missing mana over five seconds. Ability hits also restore mana.','Arcane Resonance','Mana regeneration helps your basic abilities return sooner between kills.'],
['Rushing Beat comes back sooner for repeated dashes.','Frequent dashes stack mana regeneration and help refresh basic abilities.','Allegro shortens the wait between dashes. Each cast adds Aion mana regeneration, which Arcane Resonance converts into faster basic ability cooldowns.','Sacrifice','Hit a hero with a dash or another ability to recover missing mana.','Arcane Resonance','Higher mana regeneration speeds up basic cooldowns, including Rushing Beat.']]
const early=[['Sky Splitter','Basilisk','Rapture'],['Orb Of Growth','Tainted Scepter','Magnify']]
const why={'Sky Splitter':'Fast basic attacks repeatedly deal a share of current health.',Basilisk:'Repeated hits lower physical armor and speed you up.',Rapture:'Stay close to trigger the extra damage.','Void Helm':'A defensive option into Shinbi’s magic damage. Slot three is a suggested timing.','Orb Of Growth':'Buy early so farming minions gives you time to evolve it.','Tainted Scepter':'Use ability damage to reduce enemy healing.',Magnify:'Repeated ability hits help your team deal magic damage.',Megacosm:'Punish enemies stacking bonus health with repeated ability hits.',Draconum:'If physical damage is wearing you down, use takedowns to sustain through fights.',Salvation:'Survive low-health melee fights when you need time to finish a target.',Overlord:'Add health and area damage when you need to clear waves or hit grouped enemies.','Oblivion Crown':'Add raw magical power when you can safely focus on damage.','Wraith Leggings':'Finish low-health enemies with your spells.',Overseer:'Choose this when All Kill carries the fight and you need healing from your ultimate.',Prophecy:'Add damage to basic attacks if you can keep swinging between spells.',Mutilator:'Mix attacks and abilities against high-health enemies to sustain.','Tainted Blade':'Reduce healing with physical ability damage.'}
const late=[['Draconum','Salvation','Overlord'],['Megacosm','Oblivion Crown','Wraith Leggings']]
let lane=0,level=1
const role=()=>lanes[h][lane-1],options=()=>role()?.opts||heroes[h],laneName=()=>role()?.name||'Offlane'
function changeLane(i){lane=i;swap=false;a=0;enemy=role()?.enemies[0]||names[1-h];draw()}
function tipsFor(z){
let t=tips[h*3+heroes[h].findIndex(q=>q.id===z.id)]
if(!lane)return t
let e=z.eternals.rows[0].name
let text={Weald:['Finish low-health targets with extra true damage.',z.id==='170'?'Red Mist adds attack speed, which can give Weald extra projectiles.':z.id==='54'?'Use Bloodlust healing to stay in the fight until Weald triggers below 30% health.':'Blink into range to land the hit that triggers Weald below 30% health.'],Idrisil:['Gain armor and a shield when your health drops.','The shield buys time to stack Bloodlust and recover health.'],Lotus:['Takedowns grant permanent random stat bonuses.',z.id==='172'?'Successful All Kill resets can earn additional Lotus bonuses in a teamfight.':'Finish the basic attack chain during ganks. Takedowns add Lotus bonuses alongside its timed gains.']}[e]||t.slice(1,3)
return [t[0],...(z.missing?['Lane fallback from '+options()[0].name+'.',text[1]]:text),...z.minors]
}
function lv(n){level=n;document.querySelector('#guide').innerHTML=guide()}
function guide(){let s=skills[h],key=s.sequence[level-1],name=s.maxOrder.find(z=>z.key===key)?.name||(h?'All-Kill!':"Warlord’s Challenge")
return `<div class=cap>Max first → last</div><div class=priority>${s.maxOrder.map(z=>`<div>${img(h+z.key)}<b>${z.key}</b><small>${z.name}</small></div>`).join('<i>→</i>')}</div><hr><div class=bar><b>Choose your level</b><small style="color:#ffce84">Ult · 6 / 11 / 16</small></div><div class=current><button aria-label="Previous level" onclick="lv(${level-1})" ${level===1?'disabled':''}>‹</button>${img(h+key)}<span><small>Level ${level} · ${key}</small><b>${name}</b></span><button aria-label="Next level" onclick="lv(${level+1})" ${level===18?'disabled':''}>›</button></div><div class=timeline>${s.sequence.map((v,j)=>`<button aria-label="Level ${j+1}, ${v}" aria-pressed="${j+1===level}" class="${v==='R'?'gold':''}" onclick="lv(${j+1})"><small>${j+1}</small>${img(h+v)}${v}</button>`).join('')}</div><small style="margin-top:10px">In-game recommendation · All ${names[h]} roles</small>`}
function laneMatch(){
if(!enemy)return '<button class="cta section" onclick="show(&quot;enemy&quot;)">Choose opponent</button>'
let rec=role().records[role().enemies.indexOf(enemy)]
return `<div class=adjust><b>Vs ${enemy} · ${laneName()}</b><p>${(100*rec.w/rec.n).toFixed(1)}% win · ${rec.n} games · All ranks</p>${!h&&enemy==='Khaimera'?'Tainted Blade appears in 32% of early builds here, up from 18%. Consider it against healing.':'No clear early item change in this matchup.'}</div>`
}

why['Spirit Of Amir']='Combine magical power, health and haste for jungle fights.';function hero(i){level=1;lane=0;h=i;a=0;enemy=names[1-h];swap=false;history.replaceState(null,'','#'+names[h].toLowerCase());d.close();draw();scrollTo(0,0)}
function opponent(n){enemy=n;swap=false;d.close();draw()}
let ci=0,custom=[null,null,null],slot=0,filter='All',prior=null
let broad=false
const themes=[
[['Second life','Keep attacking to stack Basilisk. Rebirth gives you another chance if the enemy focuses you.'],['Close combat','Use faster attacks to trigger Sky Splitter while you stay in Rapture range.'],['Early anti-heal','Cut healing with your second buy, then use fast attacks to stack Basilisk.']],
[['Sustain','Draconum strengthens the healing you rely on once Bloodlust is stacked.'],['Close combat','Stay in melee range to build Bloodlust and keep Rapture active.'],['Early anti-heal','Reduce their healing while you work toward your own full-stack heal.']],
[['Dive & sustain','Blink into melee range for Rapture. Draconum helps sustain the follow-up.'],['Armor shred','Open with Basilisk to reduce armor after you close the gap. Buy anti-heal third.'],['Attack weaving','After you reposition, weave basic attacks between abilities to trigger Augmentation.']],
[['Close combat','Use the extra attack speed to trigger Sky Splitter and stick close for Rapture.'],['Armor penetration','Fast attacks apply anti-heal through Tainted Rounds. Demolisher helps against armor.'],['Chase','Use Gaia Greaves to close the gap so you can keep attacking.']],
[['Camp clear','Manta Scythe speeds up farming. Sky Splitter helps sustain attacks on a single target.'],['Close combat','Stay on a single target to stack Bloodlust in Rapture range.'],['Early anti-heal','Cut healing early when ganking sustain-heavy lanes.']],
[['Chase','Gaia Greaves helps you stay close after the initial Blink.'],['Close combat','Use Blink to reach a target and keep Rapture active.'],['Attack weaving','Use an empowered basic after a cast once you close the gap.']],
[['Engage','Blink and Gaia Greaves help you reach the carry. Dawnstar limits their damage.'],['Shield cycling','Use Blink to engage. Vortex Stone and Forticus add shields that support Transference.'],['Control resistance','Close the gap and absorb crowd control while your team follows.']],
[['Team setup','Use your crowd control to trigger Dynamo and help allies deal damage.'],['Wave clear','Storm Breaker spreads damage through waves while you build toward longer trades.'],['Defensive sustain','Cover physical and magical threats while you build Bloodlust stacks.']],
[],
[['Attack weaving','Follow spells with Oathkeeper basics and complete the attack chain for bonus magic damage.'],['Magic shred','Use repeated ability hits to lower magic armor before finishing your attack chain.'],['Early anti-heal','Cut healing second. Oathkeeper then rewards weaving attacks between spells.']],
[['Early anti-heal','Reduce healing before you commit All-Kill! to secure the reset.'],['Attack weaving','Weave basics after spells and use Magnify to set up the execution.'],['Magic shred','Cut healing and magic armor before committing your ultimate.']],
[['Dash & attack','Weave an Oathkeeper basic between dashes. Allegro brings the next dash back sooner.'],['Magic shred','Use repeated dashes to stack Magnify while applying healing reduction.'],['Ability haste','Timewarp supports frequent casts. Follow with health damage and magic armor reduction.']],
[['Finish kills','Use Oathkeeper between spells and finish low-health targets with Wraith Leggings.'],['Fast attacks','Prophecy rewards the basics that lead to Crescendo’s final hit.'],['Magic shred','Work basic attacks between ability hits to build toward Crescendo.']],
[['Physical defense','Use the extra dashes to disengage before repeated physical hits strip Golem’s Gift.'],['Ability haste','Timewarp and Allegro support repeated dashes to apply Magnify.'],['Finish kills','Use a dash to reach a weakened target, then weave in an empowered attack.']],
[['Catch & slow','Dreambinder slows targets so they are easier to keep in reach for All-Kill!'],['Ultimate damage','Overseer boosts ultimate damage to help you secure a reset.'],['Magic shred','Use abilities to stack Magnify before finishing a target with your ultimate.']],
[['Ultimate damage','Cut healing before committing to an Overseer-boosted ultimate.'],['Burst','Start with ability haste and burst damage to set up an ultimate reset.'],['Finish kills','Weave basic attacks between spells to bring targets into execution range.']],
[['Finish kills','Use the shorter dash cooldown to catch low-health targets.'],['Ability haste','Cycle dashes to repeatedly apply ability damage and reduce magic armor.'],['Dash & attack','Use a basic after each dash to trigger Oathkeeper.']],
[]]

function buildTitle(items){
let key=items.map(slug).join('>'),choices=options()
for(let idx of [a]){
let pos=choices[idx]?.builds?.rows?.findIndex(r=>r.name===key)
let name=themes[h*9+lane*3+idx]?.[pos]?.[0]
if(name)return name
}
let labels={'magnify':'Magic shred','megacosm':'Health burn','tainted-scepter':'Anti-heal','tainted-blade':'Anti-heal','tainted-rounds':'Anti-heal','oathkeeper':'Attack weaving','wraith-leggings':'Finish kills','rapture':'Close combat','sky-splitter':'Health shred','basilisk':'Armor shred','forticus':'Shielding','rebirth':'Second life','draconum':'Sustain','gaia-greaves':'Chase','augmentation':'Attack weaving','prophecy':'Fast attacks','overseer':'Ultimate damage','timewarp':'Ability haste','salvation':'Survival','unbroken-will':'Control resistance','void-helm':'Magic defense','dynamo':'Team setup','demolisher':'Armor penetration','dreambinder':'Catch & slow','oblivion-crown':'Burst','caustica':'Magic penetration','golems-gift':'Physical defense'}
return items.map(slug).reverse().map(k=>labels[k]).find(Boolean)|| (h?'Spell damage':'Close combat')
}
const laneCores=()=>rich.cores[h][roleKey()].map(o=>({...o,title:buildTitle(o.items)}))
const specific=()=>!broad&&!options()[a].missing
const group=()=>!specific()&&roleKey()==='support'?'All roles':!lane&&!h&&(!specific()||a!==2)?'Plat+':'All ranks'

const joint=snapshot.JOINT
const selectedEt=()=>options()[a].eternals.rows[choice]
function sample(){
let x=options()[a];return joint[[names[h].toLowerCase(),roleKey(),!lane&&!h&&x.id!=='53'?'plat':'all',x.id,selectedEt().name].join('|')]}
function selectEternal(i){if(i!==choice||broad){choice=i;broad=false;resetSequence()}draw()}
function connection(items){
let x=options()[a],e=selectedEt().name
let pick=(dict,def)=>{for(let [k,v] of Object.entries(dict))if(items.includes(k))return v;return def}
let action={
170:pick({Basilisk:'Red Mist’s faster attacks stack Basilisk sooner.', 'Sky Splitter':'Red Mist gives you more Sky Splitter hits in a long trade.',Dawnstar:'Red Mist helps you keep landing Dawnstar hits.'},'Use Red Mist’s attack speed to stay aggressive between casts.'),
54:pick({Draconum:'Draconum amplifies your recovery once Bloodlust stacks.', 'Sky Splitter':'Keep attacking to trigger Sky Splitter while building Bloodlust.',Rapture:'Stay in Rapture range while stacking Bloodlust.'},'Use the defensive stats to stay in range until Bloodlust heals you.'),
53:pick({Rapture:'Blink into Rapture range to start the fight.',Basilisk:'Blink onto the target and start stripping armor with Basilisk.', 'Gaia Greaves':'Use Gaia Greaves to close distance and save Blink to reposition.'},'Use Blink to get into melee range or escape after engaging.'),
165:pick({Oathkeeper:'Weave a spell into your attack chain for an empowered Oathkeeper hit before Crescendo’s finisher.',Prophecy:'Prophecy adds damage to every hit leading up to Crescendo.',Orion:'Orion adds attack speed from haste so you can reach Crescendo’s last hit sooner.',Magnify:'Apply Magnify before landing Crescendo’s magic damage.'},'Finish your attack chain between spells to trigger Crescendo.'),
172:pick({Overseer:'Overseer boosts All-Kill! damage to help secure an Encore reset.', 'Tainted Scepter':'Cut healing with Tainted Scepter before committing All-Kill! for a reset.',Magnify:'Stack Magnify to soften your target for an Encore reset.',Dreambinder:'Dreambinder helps you stay on a target long enough to secure an Encore reset.'},'Use spell damage to get a target low enough for an Encore reset.'),
183:pick({Oathkeeper:'Allegro lets you dash more often and follow each cast with an Oathkeeper hit.',Timewarp:'Timewarp and Allegro shorten the wait between dashes.',Magnify:'Use Allegro’s frequent dashes to stack Magnify.'},'Use Allegro to dash back into range between spell casts.')
}[x.id]
let extra={
Nihil:pick({Forticus:'Forticus shields you while repeated hits build Doom’s power and armor.', 'Golem\'s Gift':'Golem’s Gift adds armor while Doom ramps up.'},'Keep dealing damage to build Doom’s power and armor.'),
Thraex:pick({Rebirth:'Focus the marked target for the duel advantage. Rebirth gives you another chance if they turn on you.',Rapture:'Stay close to your marked target to benefit from both Thraex and Rapture.'},'Keep attacking the same hero to maintain the Thraex mark and reduce their damage against you.'),
Knell:'Knell strips both armor types. Use repeated hits to build Rust before your team commits.',
Krix:'Krix’s extra health helps you survive the opening exchange.',
Marrow:'Marrow returns more health as you get low, helping you sustain through the trade.',
Weald:'Bonus attack speed adds projectiles to Weald’s low-health finisher.',
Vermis:'Keep hitting the same target to trigger Vermis every third basic.',
Idrisil:'Armor also increases the shield Idrisil grants at low health.',
Aion:pick({Timewarp:'Aion’s mana regeneration helps sustain those repeated casts.', 'Orb Of Growth':'As Orb of Growth scales, Aion funds more spell casts and rewards hitting heroes with gold.'},'Aion sustains repeated spells with stacking mana regeneration.'),
Vesh:pick({Magnify:'Magnify lowers magic armor while Vesh adds damage over time to your spell hits.',Megacosm:'Your spell hits apply both Vesh and Megacosm damage over time.'},'Start with a damaging spell so Vesh keeps ticking as you follow up.'),
Lotus:'Lotus rewards takedowns with permanent stats, so look for fights when the core comes online.',
Pilow:'Dash close to enemy heroes to reduce their damage with Pilow on each cast.'
}[e]
return action+' '+extra
}
let byWins=true
const pct=v=>(100*Math.max(0,Math.min(1,v))).toFixed(1)+'%'
const enough=o=>o.exact&&o.n>=30
const orderId=o=>o.items.map(slug).join('>')
function cores(){
if(!specific())return laneCores()
let v=sample(),rows=[]
function add(r,exact){
let items=r.order.split('>').map(itemName)
if(items.some(n=>!cost[slug(n)]||!art[slug(n)]))return
rows.push({...r,items,title:buildTitle(items),exact})}
for(let r of v.rows)if(r.n>=2)add(r,true)
for(let r of options()[a].builds.rows){
if(rows.length>=3)break
if(!rows.some(o=>o.order===r.name))add({order:r.name,n:r.n,w:r.w},false)}
return rows.sort((a,b)=>Number(b.exact)-Number(a.exact)||(byWins?(Number(enough(b))-Number(enough(a))||(enough(a)&&enough(b)?b.adj-a.adj:0)):0)||b.n-a.n)
}
function sortCores(wins){
if(byWins===wins)return
let id=orderId(currentCore());byWins=wins;ci=Math.max(0,cores().findIndex(o=>orderId(o)===id));draw()
}
function interval(o){
let p=o.w/o.n,z=1.96,d=1+z*z/o.n,c=(p+z*z/(2*o.n))/d,margin=z*Math.sqrt(p*(1-p)/o.n+z*z/(4*o.n*o.n))/d
return pct(Math.max(0,c-margin))+'–'+pct(Math.min(1,c+margin))
}
function winMethod(){
panel('How to read core results','<h3>Observed win rate</h3><p>Wins divided by games where the hero finished these three items in this order. Both draft picks, role and rank filter must match. Rows marked “Augment only” use that augment across Eternals.</p><h3>Adjusted win rate</h3><p>The estimate blends the observed wins with 100 games of baseline weight. The baseline is this purchase order’s smoothed rate for the same hero, role and rank across draft choices. If that order has fewer than 30 games, the baseline uses all completed cores in that group.</p><p>The baseline includes the selected games. This is a comparison aid, not independent evidence.</p><h3>Rankings</h3><p>At least 30 games with both picks are required to rank by adjusted rate. Smaller samples follow in order of games played. A high rate alone does not establish a winner.</p><h3>Uncertainty</h3><p>Compare shows a 95% Wilson interval for each observed rate. Wider ranges mean more uncertainty. Only games reaching three items are counted. Players already ahead can finish different builds.</p>')
}
const currentCore=()=>cores()[ci]
function resetSequence(){ci=0;swap=false;filter='All';prior=null;custom=custom.map(n=>currentCore().items.includes(n)?null:n)}
function selectAug(j){if(d.open)d.close();if(a!==j||broad){if(a!==j)choice=0;a=j;broad=false;resetSequence()}draw()}
function applyChoice(i,general){broad=general;pickCore(i)}
function planReset(){choice=0;broad=false;custom=[null,null,null];slot=0;resetSequence()}
const buildRecords=snapshot.RECORDS
function evidence(){
if(swap)return null
const list=buildRecords[h][roleKey()]||[],ids=currentCore().items.map(slug)
return list.find(v=>v.ordered&&v.core.join()==ids.join())||list.find(v=>!v.ordered&&v.core.slice().sort().join()==ids.slice().sort().join())||null
}
const badge=k=>`<span class=tinyitem>${img(k)}${itemName(k)}</span>`
const price=k=>cost[k].toLocaleString()+' g'
function rankLate(items,used,j){
let k=current(),rec=k?rd()[mode][k]:null,comp=rich.idx.compLabels.find(x=>x.key===k),needs=k?(mode==='comp'?[comp.needs]:(rich.idx.heroNeeds[k]||[]).map(x=>x.answer)):[],picks=evidence()?.next.find(q=>q.slot===j+4)?.top||[],all=[...items,...used].filter(Boolean).map(slug),covered=new Set(all.flatMap(n=>rich.tags.items[n]?.answers||[]))
let pool=rd().pool.filter(v=>v.late100>0&&!all.includes(v.item))
let result=pool.map(o=>{
let id=o.item,answers=rich.tags.items[id].answers,hit=needs.filter(n=>answers.includes(n)),gap=hit.filter(n=>!covered.has(n)),rise=rec?.late.rises.find(v=>v.item===id),drop=rec?.late.drops.some(v=>v.item===id),share=picks.find(t=>t.item===id)?.pct||0
let pr=rise?4:drop?0:gap.length?3:share?2:1
let hint=rise?'Bought more late · '+rise.per100+'% vs '+rise.usual100+'%':drop?'Bought less in this matchup':gap.length?'Item fit · '+rich.tags.answerLabel[gap[0]]:share?share+'% in slot '+(j+4)+' after this core · All opponents':hit.length?'Threat already covered':'Lane-wide pick'
let scales=rich.tags.items[id].gives.some(v=>v.k===(h?'magical_power':'physical_power'));return {...o,scales:h&&scales?1:0,hit:hit.length,gap:gap.length,priority:gap.length?needs.indexOf(gap[0]):99,pr,share,hint}
})
return result.sort((x,y)=>y.pr-x.pr||(x.pr===3?y.scales-x.scales:0)||y.gap-x.gap||x.priority-y.priority||y.share-x.share||y.late100-x.late100)
}
function scopes(){return current()?['both','enemy','core','role']:['both','role']}
function shortScope(m){return ({both:current()?'Core + matchup':'Same core',enemy:'Same matchup',core:'Same core',role:'Role-wide',fit:'Item fit',manual:'Pinned · Exact'})[m]}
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
if(!order[j]){order[j]=itemName(fit[0].item);auto.push({md:'fit',p:'',trail,hint:fit[0].hint})}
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
function planNote(){
let {auto}=state()
return '<div class=plannote><b>Automatic picks · '+(current()?label(current()):laneName())+'</b>'+auto.map(({md,r},j)=>'<div><span>'+(4+j)+' · '+shortScope(md)+'</span><span>'+(md==='manual'?'Pinned':r?pct(r.adj)+' adjusted':'No sample')+'</span></div>').join('')+'</div>'
}
function explainRank(){
let s=state()
panel('Why these items?', '<p>'+names[h]+' · '+laneName()+' · '+(current()?label(current()):'All opponents')+'</p>'+s.items.map(n=>badge(slug(n))).join(' → ')+s.order.map((n,j)=>'<div class=selectedreason>'+img(n)+'<strong>Slot '+(j+4)+' · '+shortScope(s.auto[j].md)+'</strong>'+miniLate(s.auto[j])+'<div>'+pickReason(s,j)+'</div></div>').join('')+'<h3>How auto picks work</h3><p>We check '+scopes().map(scopeTitle).join(' → ')+'. The first group with an available item played at least 30 times decides the slot. We rank by adjusted win rate, then games played and matchup fit. If every group is too small, we use item fit.</p><p>Each slot excludes the core, pinned items and earlier picks. Results pool all ranks, augments and Eternals. Slot 5 matches slot 4. Slot 6 checks slots 4 and 5 together, then 5 alone, then 4 alone. We repeat the sample checks for each order before allowing any earlier picks. These rates describe separate slots, not the full build.</p>')
}

function state(){
let x=options()[a],t=tipsFor(x),e=selectedEt().name,c=x.crests.rows[0].name,items=[...currentCore().items]
if(swap)items[2]=h?'Megacosm':'Void Helm'
return {x,t,e,c,items,...nextPlan(items)}}
function pickCore(i){filter='All';ci=i;swap=false;prior=null;custom=custom.map(n=>currentCore().items.includes(n)?null:n);if(d.open)d.close();draw()}
function coreChoices(){
let rows=cores(),most=rows.findIndex(o=>o.exact&&o.n===Math.max(...rows.filter(v=>v.exact).map(v=>v.n))),best=rows.filter(enough).sort((x,y)=>y.adj-x.adj)[0]
let indexes=rows.map((_,i)=>i).slice(0,3)
for(let i of [most,rows.indexOf(best),ci])if(i>=0&&!indexes.includes(i))indexes.push(i)
return indexes.sort((u,v)=>u-v).map(i=>{
let o=rows[i]
return `<button class="corepick scorepick" aria-pressed="${ci===i&&!swap}" onclick="pickCore(${i})"><span class=triplet>${o.items.map(n=>`<img src="${art[slug(n)]}" alt="${n}" title="${n}">`).join('')}</span><span><b class=kind>${o.title}</b>${specific()&&(!o.exact||o.n<30)?'<em class=sampleflag>'+(!o.exact?'Augment only':'Small sample')+'</em>':''}<small>${o.items.join(" → ")}</small></span><span><b>${specific()?pct(o.w/o.n):o.win+'%'}</b><small>${o.n} games</small></span>
${specific()?`<div class=scorefoot><span>${o.w}W · ${o.n-o.w}L</span><span class="${enough(o)?'green':'mutedscore'}">${!o.exact?'Augment only · '+(o.n<30?'Small sample':'All Eternals'):enough(o)?pct(o.adj)+' adjusted':'Small sample'}</span></div>`:''}</button>`
}).join('')
}
function scoresHeader(){
if(!specific())return ''
let n=cores().filter(enough).length
return `<div class=scoretools><div class=sorter><button aria-pressed="${byWins}" onclick="sortCores(true)">Adjusted win %</button><button aria-pressed="${!byWins}" onclick="sortCores(false)">Most played</button></div><button class=link onclick="winMethod()">How it works</button></div><small class=thin>${group()} · ${!n?'No order with both picks reached 30 games. Sorted by games.':n===1?'Only one order reached 30 games. No clear comparison.':byWins?'Ranked by adjusted rate for orders with 30+ games.':'Sorted by games played with both picks.'}</small>`
}
function selectedDetails(items){
let o=currentCore(),costText=items.reduce((v,n)=>v+cost[slug(n)],0).toLocaleString()+' gold'
let stats=swap?'Custom order · No core results':specific()?o.w+'W · '+(o.n-o.w)+'L · '+pct(o.w/o.n)+' won · '+(!o.exact?'Augment only':enough(o)?pct(o.adj)+' adjusted':'Small sample'):o.win+'% adjusted · '+o.n+' games across augments'
return `<div class=corefocus aria-live=polite><div><b>${swap?'Custom build':o.title}</b><strong>${costText}</strong></div><small>${stats}</small></div>`
}
function coreDeck(){
let {items,x,e}=state(),v=sample(),exact=cores().some(o=>o.exact)
return `<div class=coredeck><div class="flowhead ${specific()?'':'generalcore'}"><b>${specific()?x.name+' + '+e:group()==='All roles'?'All roles':'All augments'}</b><small>${items.reduce((v,n)=>v+cost[slug(n)],0).toLocaleString()} gold</small></div>${!specific()?`<p>${x.missing?'Too few games with '+x.name+'. Showing general builds.':'Showing general builds. <button class=link onclick="selectAug(a)">Use both picks ›</button>'}</p>`:scoresHeader()}
${coreChoices()}${selectedDetails(items)}<p>${swap?'Custom swap. ':''}${connection(items)}</p>${items.map((n,i)=>`<button class=iteminfo onclick="inspectItem('${slug(n)}')"><div class=num>${i+1}</div>${img(n)}<span><b>${n}</b>${reasonTag(slug(n))}<small>${why[n]||rich.reviews[slug(n)]}</small></span><div class=goldtxt>${price(slug(n))}</div></button>`).join('')}</div>`
}
function coresPanel(){
let x=options()[a],v=sample(),was=broad;broad=false;let rows=x.missing?[]:cores(),band=group();broad=was
function list(arr,general){return arr.map((o,i)=>`<button class="combo flowline" onclick="applyChoice(${i},${general})"><b class=buildtitle>${o.title}</b><b>${general?o.win+'% adjusted · '+o.n+' games':pct(o.w/o.n)+' win · '+o.w+'W / '+(o.n-o.w)+'L · '+o.n+' games'}</b>
${general?'':`<small class="${enough(o)?'green':'warn'}">${!o.exact?'Augment only · Across Eternals':enough(o)?pct(o.adj)+' adjusted · Both picks':'Both picks · Small sample'} · 95% range ${interval(o)}</small>`}
<div>${o.items.map(n=>badge(slug(n))).join(' → ')}</div><small>${connection(o.items)}</small></button>`).join('')}
panel('Compare cores',`<h3>${x.name} + ${selectedEt().name}</h3>${x.missing?'<p>Too few games for an augment-specific core.</p>':`<small>${band} · ${v.complete} of ${v.n} games with both picks reached three items. Exact orders appear from two games. The range describes uncertainty in the observed win rate.</small>${list(rows.slice(0,4),false)}${rows.length>4?'<details><summary>Show '+(rows.length-4)+' more orders</summary>'+rows.slice(4).map((o,j)=>list([o],false).replace('applyChoice(0,','applyChoice('+(j+4)+',')).join('')+'</details>':''}<h3>First purchases with ${x.name}</h3><p>${x.openers.map(y=>badge(y.item)+' '+y.pct+'%').join(' · ')}</p>`}<h3>Across all augments</h3><small>${roleKey()==='support'?'All roles':laneName()} · ${!h&&!lane?'Plat+':'All ranks'} · Choose a row to switch builds.</small>${list(laneCores(),true)}`)
}
function inspectItem(k){panel(itemName(k),'<div class=listitem>'+img(k)+'<span>'+price(k)+'</span></div><p>'+rich.reviews[k]+'</p>'+facts(k))}
const data12=snapshot.LATE_DATA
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
function changeLate(kind,value){pinShop(()=>{if(kind==='path'){pathMode=value;filter='All'}else if(kind==='scope'){lateMode=value;filter='All'}else lateSort=value});document.querySelector('#lateTools').scrollIntoView({block:'nearest'})}
function lateExplanation(k){
let {items,order}=state(),data=historyData(lateSet(items),order,slot,pathMode),blocks=scopes()
panel(k?itemName(k)+' · Slot '+(slot+4):'Reading late-item results',`<p>${names[h]} · ${laneName()} · All ranks · Patch 1.18</p>${slot?'<h3>'+pathName(pathMode)+' '+[...pathMode].map(i=>badge(slug(order[i-4]))).join(' → ')+'</h3>':''}${items.map(n=>badge(slug(n))).join(' → ')}<p>${current()?modes[mode]+' · '+label(current()):'All opponents'}</p>${blocks.map(md=>{let b=data[md][slot],r=k?b.by[k]:b
return '<h3>'+scopeTitle(md)+'</h3><p>'+(r?.n?pct(r.w/r.n)+' observed · '+r.w+'W / '+(r.n-r.w)+'L · '+r.n+' games':'No matching games')+'</p>'+(r?.n?'<small>95% Wilson range · '+interval(r)+'</small>':'')+(k&&r?.n>=30?'<p>'+pct(r.adj)+' adjusted · '+pct(r.baseline)+' baseline</p>':'')}).join('')}
<h3>What counts</h3><p>One row per player who reached this slot. The core is the first three completed items in order. The matchup uses your chosen lane opponent, enemy hero or team trait. All augments and Eternals are pooled. Slot 5 checks slot 4 first. Slot 6 checks 4 → 5, then 5 alone, then 4 alone. Any order removes these conditions. For each order we check each available group before widening the order.</p>
<h3>How to compare</h3><p>At least 30 games per item are needed for adjusted ranking. We add 100 games of baseline weight from the same hero, role, item and slot across all cores and opponents. When that baseline has fewer than 30 games we use the hero’s overall rate at the slot. The baseline includes the selected games.</p><p>Smaller samples follow by game count. A high win rate can reflect being ahead, having the gold to finish an item or reaching a longer game. This comparison cannot isolate an item’s effect.</p><p>Shop sorting changes the view only. Auto picks use the first sample with an available item at 30+ games. Role-wide rates without purchase filters use the overall slot average as their baseline. Items in your core are excluded from the shop.</p>`)
}
function lateTools(data){
const b=data[lateMode][slot],eligible=Object.values(b.by).filter(r=>r.n>=30).length
const btns=(key,active,pairs)=>'<div class="sorter latesort">'+pairs.map(([v,title])=>`<button aria-pressed="${v===active}" onclick="changeLate('${key}','${v}')">${title}</button>`).join('')+'</div>'
return `<section id=lateTools><div class=bar><b>Slot ${slot+4} results</b><button class=link onclick="lateExplanation()">How it works ›</button></div>
${slot?'<div class=pathfilter>'+btns('path',pathMode,paths(slot).map(p=>[p,pathName(p)]))+'</div>':''}
${btns('scope',lateMode,scopes().map(m=>[m,shortScope(m)]))}
<div class=latecontext>${slot?(pathMode?'After '+[...pathMode].map(i=>badge(slug(state().order[i-4]))).join(' → '):'Any previous late items')+'<br>':''}${['enemy','role'].includes(lateMode)?'All cores':state().items.map(n=>badge(slug(n))).join(' → ')}<br>${['core','role'].includes(lateMode)||!current()?'All opponents':modes[mode]+' · '+label(current())} · All ranks · All draft picks</div>
<div class=lateoverall><strong>${b.n.toLocaleString()} games</strong><span>${b.n?pct(b.w/b.n)+' won across all items':'No results for this selection'}</span></div>
${btns('sort',lateSort,[['win','Adjusted win %'],['popular','Most played'],['fit','Matchup fit']])}
<small>${lateSort==='fit'?'Ordered by threat coverage and usual core follow-ups.':lateSort==='popular'?'Ordered by purchases in this slot and sample.':!eligible?'No item reached 30 games. Showing purchase counts first.':eligible===1?'Only one item reached 30 games. No clear comparison.':'Items with 30+ games ranked by adjusted win rate. Smaller samples follow by games.'} Only players who finished this slot are counted.</small></section>`
}
function lateCard(k,b){
let z=b.by[k]
if(!z)return '<div class="latecard nodata">No matching games for slot '+(slot+4)+'</div>'
return `<button class=latecard onclick="lateExplanation('${k}')"><span><b>${pct(z.w/z.n)} win</b><small>${z.w}W · ${z.n-z.w}L</small></span><span><b>${z.n} game${z.n===1?'':'s'}</b><small class="${z.n>=30?'enough':'limited'}">${z.n>=30?pct(z.adj)+' adjusted':'Small sample'} ›</small></span></button>`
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
let label=dmg?(effects[dmg]||dmg):labels[preferred]||specific[k]||labels[t.answers[0]]||effects[effect]||effect||t.gives[0]?.label
return '<em class=whybadge>'+label+'</em>'
}
function phoneBrief(order,pick,block,alts,needs){
let n=order[slot],k=slug(n),{md,p,r}=pick
let source=md==='manual'?'Pinned':md==='fit'?'Item fit · Too few games':shortScope(md)+' · '+pct(r.adj)+' adjusted'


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
function row(n,body,extra=''){return `<div class=pick>${img(n)}<span><b>${n}</b><small>${body}</small></span>${extra}</div>`}
function path(z,index){return `<button class="pick late" onclick="inspectItem('${slug(z)}')"><div class=num>${index}</div>${img(z)}<span><b>${z}</b><small>${why[z]||rich.reviews[slug(z)]}</small></span><i>›</i></button>`}
const wide=matchMedia('(min-width:760px)')
let choice=0,lastKey=''
wide.onchange=()=>{if(d.open)d.close();draw()}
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
function desktop(st,m){
let {x,t,c,items,order}=st,key=[h,lane,a].join(':')

let z=x.eternals.rows[choice],base=x.missing?options()[0]:x,band=lane||h||a===2?'All ranks':'Plat+',s=skills[h]
const head=(title,act='')=>`<div class=heading><h2>${title}</h2>${act}</div>`
let rec=enemy?(lane?role().records[role().enemies.indexOf(enemy)]:h?(enemy==='Grux'?{n:473,w:249}:{n:910,w:449}):(enemy==='Shinbi'?{n:473,w:224}:{n:1258,w:580})):null
let trend=lane?(!h&&enemy==='Khaimera'?['Tainted Blade',32,18]:null):h?enemy==='Grux'?['Tainted Scepter',76,49]:['Megacosm',43,36]:enemy==='Shinbi'?['Void Helm',13,4]:['Absolution',0,5]
let canSwap=!lane&&enemy===(h?'Greystone':'Shinbi')
const purchase=(n,j)=>`<button class=purch onclick="show('${n}')"><div class=num>${j+1}</div>${img(n)}<span><div class=mtop><b class="${swap&&j===2?'adjusted':''}">${n}</b><span class=goldtxt>${cost[slug(n)].toLocaleString()} g</span></div><small>${why[n]}</small></span></button>`
const meter=(label,v,cls='')=>`<div class=bar>${label}<b>${v}%</b></div><div class="track ${cls}"><div style="width:${v}%"></div></div>`
let score=lane?role().stats:swap?'Adjusted core · No combined win rate':h?'57.7% win · 499 games · All ranks':'59.6% win · 43 games · Small sample'
let summary=score.split(' · ')
main.innerHTML=`<header><div class=row><svg width="23" height="24" viewBox="0 0 24 24" fill="#ae95ff"><path d="M12 0 23 5 19 16 12 24 5 16 1 5Z"/><path fill="#19152d" d="M12 4 19 8 12 19 5 8Z"/><path fill="#fff" d="M12 6 14 11 12 15 10 11Z"/></svg>Pred Scout</div><button onclick="show('source')">${h||lane?'All ranks':'Plat+'}　·　1.18 snapshot　ⓘ</button></header>
<div class=roster><button onclick="show('hero')">${img(names[h])}<div><strong>${names[h]} <i>⌄</i></strong><small>${h?'Magical':'Physical'} · Melee · ${laneName()}</small></div></button>
<nav class=lanes aria-label="Choose lane">${['Offlane',...lanes[h].map(r=>r.name)].map((n,i)=>`<button aria-pressed="${i===lane}" onclick="changeLane(${i})">${n}</button>`).join('')}</nav>
<button class=foe onclick="show('enemy')">${enemy?img(enemy):''}<div><div class=cap>${lane===1?'Enemy jungler':'Lane opponent'}</div><b>${enemy||'Choose hero'}</b></div><i>⌄</i></button></div>
${sixBuild(st)}<div class=desk>
<section class=pane>${head('Augment',link('Compare','aug'))}
<div class=grid>${options().map((z,j)=>`<button class=option aria-pressed="${a===j}" onclick="selectAug(${j})">${img(z.id)}<b>${z.name}</b><small>${z.missing?'Low data':!lane&&!h&&j===2?'All ranks only':z.shrunk+'% win'}</small></button>`).join('')}</div>
<p class=aug-note>${t[0]}</p>
<div class=subhead><b>Eternal</b>${link('Minor details','Eternal')}</div>
${x.missing?'<p>Limited pairing data. Showing '+base.name+' picks.</p>':''}
<div class=controls>${x.eternals.rows.map((q,i)=>`<button class=etline aria-pressed="${choice===i}" onclick="selectEternal(${i})">${img(q.name)}<span><b>${q.name}</b><small>${q.few?'Few games':q.shrunk+'%'}</small></span></button>`).join('')}</div>
<div class=leadpair><b>${z.name} + ${base.name}</b><span class=tag>${choice?'Alternative':x.eternals.label}</span></div>
<p class=whyfit>${fit[base.id][z.name]}</p><small>${z.n.toLocaleString()} games · ${band}</small>
<div class=cap style="margin-top:16px">Minor blessings</div><div class=bless>${z.pair.ms.map(v=>`<button onclick="show('Eternal')">${img(v.name)}${v.name}</button>`).join('')}</div>
<button class=crestline onclick="show('Crest')">${img(c)}<div><div class=cap>Crest</div><b>${c}</b></div><span class=tag>${x.crests.label}</span><i>›</i></button></section>
<section class=pane>${head('Choose a core','<button class=link onclick="coresPanel()">Compare ›</button>')}
${coreDeck()}
</section>
<div class=side><section class="pane match">${head('Matchup',enemy&&!lane?link('Details','match'):'<span>All ranks</span>')}
${rec?`<div class=mtop><div><strong>${(100*rec.w/rec.n).toFixed(1)}%</strong><small>${names[h]} win vs ${enemy}</small></div><div><b>${rec.n.toLocaleString()}</b><small>Games · All ranks</small></div></div>
${trend?`<div class=pick>${img(trend[0])}<span><b class=cap>Early item · ${trend[0]}</b><b>${lane?'Consider anti-heal':swap?trend[0]+' in slot 3':m[0]}</b></span></div>
<p>${lane?'Tainted Blade can reduce Khaimera’s healing.':h?enemy==='Grux'?'Use ability damage to reduce Grux’s healing in long fights.':'Move Megacosm up against bonus health. Buy Magnify fourth.':enemy==='Shinbi'?'Consider magic defense if Shinbi’s spells are forcing you out of lane.':'Absolution is less common here. Consider anti-heal for Greystone’s ultimate.'}</p>
<div class=measure>${meter('Against '+enemy,trend[1])}${meter('Other matchups',trend[2],'base')}</div>
${canSwap?`<button class=cta onclick="swap=!swap;draw()">${swap?'Undo swap':'Swap '+currentCore().items[2]+' for '+m[2]}</button>`:''}
<p class=hint>Share of first-three builds with ${trend[0]}. Purchase frequency alone can’t establish a win advantage.</p>`:'<p>No clear change in early purchases for this lane matchup.</p>'}`:'<button class=cta onclick="show(&quot;enemy&quot;)">Choose opponent</button>'}</section>
<section class="pane skill">${head('Leveling',link('Levels 1–18','levels'))}<div class=marks>${s.maxOrder.map(o=>`<span title="${o.name}">${img(h+o.key)}${o.key}</span>`).join('<i>→</i>')}</div><div class=skillbar>Ultimate<b>6　·　11　·　16</b></div></section></div></div>
${shop()}<footer><span>Pred Scout　/　${names[h]}　/　${laneName()}</span><span>Ranked games · Patch 1.18</span></footer>`
}

const rich=snapshot.RICHDB,rootURL='https://kendubu1.github.io/pred-counter-scout/ui/v6/',modes={lane:'Lane opponent',team:'Enemy on their team',comp:'Team composition'}
let mode='lane',remember={},context=''
function roleKey(){return laneName().toLowerCase()}
function rd(){return rich.adj[h][roleKey()]}
function label(k,md=mode){return md==='comp'?rich.idx.compLabels.find(o=>o.key===k).label:rich.labels[k]||k}
function keys(md){return Object.keys(rd()[md]).sort((u,v)=>rd()[md][v].record.n-rd()[md][u].record.n)}
function current(){let list=keys(mode);return remember[mode]??list[0]}
function changeMode(md){filter='All';mode=md;swap=false;draw()}
function setTarget(md,k){filter='All';remember[md]=k;mode=md;swap=false;d.close();draw()}
function tabs(active,popup=false){return '<div class=scopebar>'+['lane','team','comp'].filter(md=>keys(md).length).map((md,j)=>`<button aria-pressed="${md===active}" onclick="${popup?'chooseTarget':'changeMode'}('${md}')">${['Lane','Enemy hero','Team comp'][j]}</button>`).join('')+'</div>'}
function panel(title,html){d.className='rich';d.innerHTML=`<div class=bar><h2 id=title>${title}</h2><button class=close aria-label="Close" onclick="d.close()">×</button></div>${html}`;if(!d.open)d.showModal();d.scrollTop=0}
function changes(m){return ['core','late'].flatMap(t=>[...m[t].rises,...m[t].drops]).length}
function chooseTarget(md=mode){
let text={lane:'Compare the hero facing you in this role.',team:'Check one enemy anywhere on their team, regardless of lane.',comp:'Choose a team trait. Each view uses a separate set of matches.'}
panel('Counter by',tabs(md,true)+'<p>'+text[md]+'</p>'+(md==='comp'?'':'<input aria-label="Search opponents" placeholder="Search '+keys(md).length+' heroes" oninput="filterList(this.value)">')+keys(md).map(k=>{let m=rd()[md][k],n=changes(m);return `<button class=listitem onclick="setTarget('${md}','${k}')">${md==='comp'?'':img(k)}<span><b>${label(k,md)}</b><small>${m.record.n.toLocaleString()} games · ${n?n+' item change'+(n===1?'':'s'):'No clear change'}</small></span><i>${md===mode&&current()===k?'Selected':'›'}</i></button>`}).join('')+`<button class=listitem onclick="setTarget('${md}','')">Clear selection</button>`+'<small id=noresults hidden>No matching hero in this sample.</small>')
}
function filterList(q){let n=0;d.querySelectorAll('.listitem').forEach(b=>{if(!b.querySelector('b'))return;let yes=b.querySelector('b').textContent.toLowerCase().includes(q.trim().toLowerCase());b.style.display=yes?'flex':'none';if(yes)n++});d.querySelector('#noresults').hidden=!!n}
function itemName(k){return rich.tags.items[k]?.name||k}
function benefits(k){let t=rich.tags.items[k];return t?[...t.answers.map(a=>rich.tags.answerLabel[a]),...t.does].join(' · '):''}
function facts(k){let t=rich.tags.items[k];return !t?'':`<div class=tags>${t.gives.map(v=>'<span>'+v.v+(v.pct?'%':'')+' '+v.label+'</span>').join('')}</div><p>${benefits(k)}</p>${t.unique.map(v=>'<p>'+v+'</p>').join('')}`}
function fits(k){let c=rich.idx.compLabels.find(x=>x.key===k),need=mode==='comp'?[{answer:c.needs,why:c.label}]:rich.idx.heroNeeds[k]||[],seen=new Set()
return need.slice(0,3).map(nd=>{let options=rd().pool.filter(v=>rich.tags.items[v.item]?.answers.includes(nd.answer)&&!seen.has(v.item)).sort((a,b)=>b.late100+b.core100-a.late100-a.core100).slice(0,3);options.forEach(v=>seen.add(v.item));return {...nd,options}}).filter(nd=>nd.options.length)}
function summary(){if(!current())return '<div class=heading><h2>Matchup</h2></div>'+tabs(mode)+'<p>Showing the standard build. Choose a matchup to compare purchases.</p><button class=cta onclick="chooseTarget()">Choose '+modes[mode].toLowerCase()+'</button>';let k=current(),m=rd()[mode][k],r=m.record,tip=rich.idx.heroTips[k],first=m.core.rises[0]||m.core.drops[0],n=label(k),match=currentCore().items[2]===(h?'Magnify':'Rapture')&&!currentCore().items.includes(h?'Megacosm':'Void Helm')&&mode==='lane'&&!lane&&k===(h?'greystone':'shinbi'),suggest=fits(k)[0]
let bars=(name,v,cls='')=>`<div class=bar><small>${name}</small><b>${v}%</b></div><div class="track ${cls}"><div style="width:${v}%"></div></div>`
return `<div class=heading><h2>Matchup</h2><button class=link onclick="detailsMatch()">Full breakdown ›</button></div>${tabs(mode)}
<button class=selectscope onclick="chooseTarget()">${mode==='comp'?'':img(k)}${n}<i>⌄</i></button>
<div class=mtop><div><strong>${(100*r.w/r.n).toFixed(1)}%</strong><small>${names[h]} wins · ${r.n.toLocaleString()} games</small></div><div><b>${(100*r.restW/r.restN).toFixed(1)}%</b><small>Other games</small></div></div>
${first?`<div class=pick>${art[first.item]?img(first.item):''}<span><b class=cap>${first.per100>first.usual100?'Bought more':'Bought less'} · First 3 items</b><b>${itemName(first.item)}${state().items.map(slug).includes(first.item)?' · In core':''}</b></span></div><div class=measure>${bars('This matchup',first.per100)}${bars('Other games',first.usual100,'base')}</div>`: '<p>No clear early buying shift.'+(suggest?' Consider '+badge(suggest.options[0].item)+' '+rich.tags.answerLabel[suggest.answer]+' based on item effects.':'')+'</p>'}
${match?`<button class=cta onclick="swap=!swap;draw()">${swap?'Undo swap':'Swap '+currentCore().items[2]+' for '+(h?'Megacosm':'Void Helm')}</button>`:''}
<p class=hint>All ranks · ${changes(m)} measured changes · Purchase rates don’t prove a win advantage.</p>
${tip?.playAgainst?'<p class=advice>'+tip.playAgainst+'</p>':suggest?'<p class=advice>Item fit · '+suggest.options.map(v=>badge(v.item)).join(' / ')+'</p>':''}`}
function detailsMatch(){
let k=current(),m=rd()[mode][k],r=m.record,tip=rich.idx.heroTips[k],vs=label(k)
let trends=(g,name)=>`<h3>${name} · ${g.n} builds</h3>`+[...g.rises,...g.drops].map(z=>`<details><summary>${badge(z.item)} · ${z.usual100}% → ${z.per100}%</summary><p>${z.has} purchases${z.pos?' · Usually slot '+Math.round(z.pos):''}${z.platAgrees?' · Plat+ agrees':''}</p>${facts(z.item)}</details>`).join('')+(!g.rises.length&&!g.drops.length?'<small>No clear change in these slots.</small>':'')
let info=fits(k).map(nd=>{let tim=(mode==='team'?[]:mode==='comp'?rich.idx.answerTiming.comp[k]:rich.idx.answerTiming.lane[nd.answer])||[]
return '<h3>'+rich.tags.answerLabel[nd.answer]+'</h3><p>'+nd.why+'. '+(rich.tags.roleLanguage[nd.answer]?.[roleKey()]||'')+'</p>'+nd.options.map(o=>`<details><summary>${badge(o.item)} · ${o.late100}% late</summary><small>${o.core100}% early · Across this role’s games</small>${facts(o.item)}</details>`).join('')+(tim.length?'<details><summary>When players answer this threat</summary><p>Across heroes who have not bought an answer yet, this matchup vs other games.</p>'+tim.filter(v=>v.slot>=4).map(v=>'<p>Slot '+v.slot+' · '+v.needy100+'% vs '+v.other100+'%</p>').join('')+'</details>':'')}).join('')
let cells=s=>s?s.top.map(t=>badge(t.item)+' '+t.pct+'%').join('<br>'):'—'
panel(vs,`<small>${modes[mode]} · ${laneName()} · All ranks · 1.18</small><p>${names[h]} won ${r.w} of ${r.n} games (${(100*r.w/r.n).toFixed(1)}%) compared with ${(100*r.restW/r.restN).toFixed(1)}% in other games.</p>
${tip?`<h3>Playing against ${vs}</h3><p class=reference>${tip.playAgainst||''}</p><small>${tip.powerSpike?'Strongest '+tip.powerSpike+' game. ':''}${tip.scaling?'Scaling · '+tip.scaling:''}</small>${(tip.cc||[]).map(v=>'<p>'+v.ability+' · '+v.types.join(', ')+(v.sec?' · '+v.sec+'s':'')+'</p>').join('')}`:''}
${trends(m.core,'First three items')}${trends(m.late,'Items 4–6')}
<details><summary>Common buys by slot</summary><div class=slots><b>#</b><b>This matchup</b><b>Usual</b></div>${rd().slots.map(u=>'<div class=slots><b>'+u.slot+'</b><span>'+cells(m.slots?.find(t=>t.slot===u.slot))+'</span><span>'+cells(u)+'</span></div>').join('')}</details>
<h3>Situational items</h3><small>Based on kit and item effects. The percentages describe usual purchases for this hero and role.</small>${info||'<p>No direct answer in this hero’s usual item pool.</p>'}
<details><summary>How this is counted</summary><p>Patch 1.18 · 53,067 ranked matches, all ranks. The first percentage is the normal purchase rate, the second is the rate for this selection. Only changes passing the site’s statistical checks appear. Games that reach later slots are a smaller sample. A purchase trend is not a measured improvement in win rate.</p></details>`)
}
function learnHero(){
let r=roleKey(),hc=rich.coach[h][r]||{},ab=rich.ab[h],aNames=rich.abilityNames[h]
panel('How to play '+names[h],`<small>${laneName()} · Patch 1.18 guide</small><p>${hc.line||''}</p><p class=reference>${hc.watchout||''}</p><h3>Ability tips</h3>${['Passive','LMB','RMB','Q','E','R'].map(key=>ab[key]?'<div class=listitem>'+(art[h+key.toLowerCase()]?img(h+key):'')+'<span><b>'+aNames[key]+' · '+key+'</b><small>'+ab[key]+'</small></span></div>':'').join('')}<h3>When to choose each augment</h3>${options().map(o=>row(o.name,rich.review[h][r]?.[o.id]||tipsFor(o)[0]).replace(img(o.name),img(o.id))).join('')}<small>Coaching text from the 1.18 guide. Check the live page for newer patch changes.</small><a class=external href="${rootURL}?hero=${names[h].toLowerCase()}&role=${r}" target="_blank" rel="noopener">Live kit, patch history and ranked data ↗</a>`)
}
function explore(){panel('Explore Pred Scout','<small>These links open the live site. Its patch and sample sizes may differ from this mockup.</small>'+rich.routes.map(([url,n])=>`<a class=listitem href="${new URL(url,rootURL)}" target="_blank" rel="noopener">${n} ↗</a>`).join(''))}
function draw(){
document.title=names[h]+" · Hero test · Pred Scout"
if(context!==h+':'+lane){context=h+':'+lane;planReset();mode='lane';remember={lane:slug(enemy)};swap=false}
paint()
let pc=wide.matches,k=current(),foe=main.querySelector(pc?'.foe':'.enemy')
foe.onclick=()=>chooseTarget()
foe.innerHTML=(mode==='comp'||!k?'':img(k))+'<div><div class=cap>'+modes[mode]+'</div><b>'+(k?label(k):'Choose')+'</b></div><i>⌄</i>'
let actions=`${pc?'<button onclick="chooseSlot(slot,true)">After the core ↓</button>':''}<button onclick="learnHero()">Learn ${names[h]}</button><a href="${rootURL}?counter=${names[h].toLowerCase()}&lane=${roleKey()}" target="_blank" rel="noopener">How to beat ↗</a><button onclick="explore()">Explore ☰</button>`
if(pc){main.querySelector('header button').insertAdjacentHTML('beforebegin','<div class=toolnav>'+actions+'</div>');main.querySelector('.match').innerHTML=summary()}
else{main.querySelector('header').insertAdjacentHTML('afterend','<div class=mobiletools>'+actions+'</div>');let target=main.querySelector('.adjust');if(!lane)target.nextElementSibling.remove();target.outerHTML='<div class=match>'+summary()+'</div>'}
let tip=rich.review[h][roleKey()]?.[state().x.id]
if(tip)main.querySelector(pc?'.aug-note':'.tight').textContent=tip
}
function paint(){
let {x,t,e,c,items,order}=state(),s=skills[h],m=h?enemy==='Grux'?['Keep Tainted Scepter second','Grux heals in long fights. Scepter cuts healing and appears in 76% of early builds here, up from 49%.','Tainted Scepter','52.6%']:['Consider Megacosm early','Against Greystone, early Megacosm purchases rise from 36% to 43%. Move Magnify to slot four.','Megacosm','49.3%']:enemy==='Shinbi'?['Consider Void Helm','Grux buys Void Helm early in 13% of games vs Shinbi, up from 4% in other matchups.','Void Helm','47.4%']:['Keep your core build','Look for anti-heal against his ultimate. Absolution drops from 5% to 0% of early builds.','Tainted Blade','46%']
if(wide.matches)return desktop(state(),m);main.innerHTML=`<header><div class=row><svg width="23" height="24" viewBox="0 0 24 24" fill="#ae95ff"><path d="M12 0 23 5 19 16 12 24 5 16 1 5Z"/><path fill="#19152d" d="M12 4 19 8 12 19 5 8Z"/><path fill="#fff" d="M12 6 14 11 12 15 10 11Z"/></svg>Pred Scout</div><button onclick="show('source')">${h||lane?'All ranks':'Plat+'}　·　1.18 snapshot　ⓘ</button></header>
<div class="bar duel"><button class="row hero" onclick="show('hero')">${img(names[h])}<div><strong>${names[h]} <i>⌄</i></strong><small>${laneName()}</small></div></button><em>VS</em><button class="row enemy" onclick="show('enemy')">${enemy?img(enemy):''}<div><b>${enemy||'Add opponent'}</b><small>Lane opponent</small></div><i>⌄</i></button></div>
<nav class=lanes aria-label="Choose lane">${['Offlane',...lanes[h].map(r=>r.name)].map((n,i)=>`<button aria-pressed="${i===lane}" onclick="changeLane(${i})">${n}</button>`).join('')}</nav>
<div class=bar><h2>Augment</h2>${link('Compare','aug')}</div>
<div class=grid>${options().map((z,j)=>`<button class=option aria-pressed="${a===j}" onclick="selectAug(${j})">${img(z.id)}<b>${z.name}</b><small>${z.missing?'Low data':!lane&&!h&&j===2?'All ranks only':z.shrunk+'% win'}</small></button>`).join('')}</div>
<p class=tight>${t[0]}</p>${x.missing?'<p>Too few games for this pairing. Showing the leading lane loadout from '+options()[0].name+'.</p>':''}
<div class=box><button class=et onclick="show('Eternal')"><div class=pick>${img(e)}<span><b class=cap>Eternal · ${!lane&&!h&&a===2?'All ranks':x.missing?'Lane fallback':x.name}</b><b>${e}</b></span><div class=tag>${choice?'Selected':x.eternals.label}</div><i>›</i></div><small>${choice?fit[(x.missing?options()[0]:x).id][e]:t[1]}</small><div class=minor>${selectedEt().pair.ms.map(m=>`<span>${img(m.name)}${m.name}</span>`).join('')}</div></button>
<button class=pick onclick="show('Crest')">${img(c)}<span><b class=cap>Crest${!lane&&!h&&a===2?' · All ranks':''}</b><b>${c}</b></span><div class=tag>${x.crests.label}</div><i>›</i></button></div>
<div class="bar build"><h2>Choose a core</h2><button class=link onclick="coresPanel()">Compare ›</button></div>
<div class=box>${coreDeck()}<div class=bar><button class=link onclick="chooseSlot(slot,true)">After the core ↓</button><button class=link onclick="show('build')">Full build ›</button><button class=jump onclick=jump()>Leveling ›</button></div></div>
${lane?laneMatch():`<div class=adjust>${enemy?`<div class=row>${img(m[2])}<div><b class=cap>Vs ${enemy} · All ranks</b><b>${swap?m[2]+' moved to slot 3':m[0]}</b></div></div><p>${m[1]}</p>${enemy===(h?'Greystone':'Shinbi')?`<button class=cta onclick="swap=!swap;draw()">${swap?'Undo swap':'Swap '+currentCore().items[2]+' for '+m[2]}</button>`:''}`:'<button class=cta onclick="show(\'enemy\')">Choose a lane opponent</button>'}</div>
${enemy?`<div class=bar><small>${m[3]} win vs ${enemy} · All ranks</small>${link('Matchup','match')}</div>`:''}`}
<button id=leveling class="box quick" onclick="show('levels')"><span class=bar><b>Max order</b><span class=chain>${s.maxOrder.map(z=>`<span>${img(h+z.key)}${z.key}</span>`).join('<i>→</i>')}</span></span><span class=bar><span class=ultline>Ultimate at 6 · 11 · 16</span><span class=next>Levels 1–18 ›</span></span></button>${shop()}<footer>${names[h]} ${laneName()} · Ranked games · Patch 1.18</footer>`
}
function jump(){show('levels')}
const fit={
165:{Aion:'Weave spells between basic attack chains. Aion restores mana as you cast and grants gold for spell damage to heroes, helping you afford another trade.',Lotus:'Finish the attack chain when you gank. If you get a takedown, Lotus adds a random permanent stat bonus on top of its timed bonuses.',Nihil:'Keep hitting through the end of your chain to refresh Doom. It builds power and armor every three seconds, so it pays off in longer trades.',Thraex:'Stay on one target through the final hit. Your basics mark that hero, increasing your damage against them and reducing their damage to you.',Vesh:'Open with a damaging spell, then finish your basic chain while Vesh deals damage over time. The spell triggers Vesh, so this works best when you weave in abilities.'},
170:{Knell:'Use Red Mist’s attack speed to stack Rust quickly. Four stacks strip both armor types and give you part of the armor you remove, helping allies hit harder too.',Krix:'The extra maximum health gives you more time to attack while Red Mist is active. Choose it if you need to survive the opening burst.',Marrow:'Red Mist lets you land more hits in a brawl. Marrow heals you for damage dealt to heroes, with stronger healing as your health drops.',Nihil:'Red Mist speeds up attacks around marked enemies. Keep hitting to refresh Doom and build power and armor every three seconds.',Thraex:'Focus your faster attacks on one hero to refresh the mark. You deal more damage to that target and take less from them. Switching targets moves the mark.',Weald:'Red Mist adds attack speed, which can give Weald more projectiles when you hit a hero below 30% health. Pick it to finish fleeing enemies.'},
172:{Aion:'A successful All Kill reset gives you another chance to cast. Aion builds mana regeneration with each spell and grants gold for spell damage to heroes.',Lotus:'Every takedown gives a random permanent stat bonus. A successful All Kill reset lets you chase another takedown in the same fight.',Nihil:'Keep dealing damage to build power and armor with Doom. Takedowns strengthen those bonuses, so a successful reset also improves your next fight.',Vesh:'Ability damage keeps ticking for three seconds. That extra damage can help finish a target while All Kill is active and secure the reset.'},
183:{Aion:'More frequent Rushing Beat casts stack Aion’s mana regeneration. Arcane Resonance turns that regeneration into faster basic cooldowns, including your dash.',Lotus:'Use the shorter dash cooldown to reach more skirmishes. Each takedown adds a random permanent bonus alongside the bonuses Lotus grants over time.',Pilow:'Dash close to an enemy to reduce their damage when you cast. Repeated casts can stack this effect three times, so Pilow rewards staying close.',Vesh:'Each damaging dash applies damage over time. Dash through the target and disengage while Vesh keeps dealing damage.'},
53:{Krix:'Blink into range with more maximum health to absorb the response. This helps most when you expect to stay in the fight after engaging.',Nihil:'Blink helps you reconnect before Doom expires. Keep dealing damage to stack power and armor during the fight.',Thraex:'Blink into basic attack range and mark one priority target. Stay on them to deal more damage and take less from them.',Vermis:'Use Blink to stay in range for three consecutive attacks on the same hero. The third hit deals bonus damage based on their maximum health.',Weald:'Blink into range to hit a fleeing hero below 30% health and trigger Weald’s true-damage projectiles.'},
54:{Idrisil:'Idrisil grants armor and a shield when you drop below 30% health. That buffer gives you time to reach full Bloodlust and start healing.',Krix:'Extra maximum health helps you survive the first hits while you build toward the full Bloodlust stacks required to heal.',Marrow:'Marrow heals from hero damage before Bloodlust reaches full stacks. Its healing rises as your health falls, helping you sustain through long trades.',Nihil:'As you build Bloodlust, keep hitting to refresh Doom. The extra armor and power reward staying in combat long enough to trigger your healing.',Thraex:'Keep attacking the same hero to build Bloodlust and refresh the mark. You deal more damage to them and take less while waiting for your heal.',Vermis:'Stick to one target while stacking Bloodlust. Every third consecutive basic adds damage based on maximum health, especially useful against tanks.',Weald:'Use Bloodlust healing to stay in the fight. Once the enemy drops below 30% health, another hit fires Weald’s true-damage projectiles.'}}
function compareEternal(j){
const {x}=state(),z=x.eternals.rows[j],pair=z.pair,base=x.missing?options()[0]:x
d.querySelectorAll('.echo').forEach((b,i)=>b.setAttribute('aria-pressed',i===j))
d.querySelector('#pair').innerHTML=`<div class="bar"><b>${z.name} + ${base.name}</b><span class=tag>${z.few?'Few games':j?'Alternative':x.eternals.label}</span></div><p>${fit[base.id][z.name]}</p>${rich.etrev[h][roleKey()]?.[z.name]?'<p>'+rich.etrev[h][roleKey()][z.name]+'</p>':''}<div class=record>${z.w} wins in ${z.n} games · ${z.few?'Limited data':z.shrunk+'% adjusted win'}</div><h3>Minor blessings</h3>${pair.ms.map((m,i)=>row(m.name,m.desc,'<i>'+(i+1)+'</i>')).join('')}<small class=proof>${pair.limited?'Small sample · Most played pair':'Minor pair'} · ${pair.n.toLocaleString()} games · ${pair.band}<br>${names[h]} ${laneName()} with ${z.name}, across augments.</small>`
d.querySelector('#pair').insertAdjacentHTML('afterbegin','<button class=cta onclick="d.close();document.querySelector(\' .coredeck\').scrollIntoView({block: \'center\'})">View cores with '+z.name+' ↓</button>')
d.scrollTop=0
}
function picker(x,band){
return `${x.missing?'<p>Too few games for '+x.name+'. Showing '+options()[0].name+' as a lane fallback.</p>':''}<small class=scope>${laneName()} · ${band} · Select an Eternal to update your cores</small><div class=choices>${x.eternals.rows.map((z,j)=>`<button class=echo onclick="selectEternal(${j});compareEternal(${j})" aria-controls=pair>${img(z.name)}<b>${z.name}</b><small>${z.few?'Few games':z.shrunk+'%'}</small></button>`).join('')}</div><section id=pair aria-live=polite></section><small class=proof>A lean is tentative. A toss-up means no clear winner. Rates are adjusted for sample size.</small>`
}
function show(k){d.className='';
let {x,t,e,c,items,order}=state(),title=k,body='',p=s=>'<p>'+s+'</p>',sub=s=>'<h3>'+s+'</h3>',band=h||lane||a===2?'All ranks':'Plat+'
if(k==='hero'||k==='enemy'){let own=k==='hero';title=own?'Your hero':'Lane opponent';body=(own?names:[...(role()?.enemies||[names[1-h],'Greystone']),'']).map((n,j)=>`<button class=pick onclick="${own?'hero('+j+')':"opponent('"+n+"')"}">${n?img(n):''}<span>${n||'No opponent'}</span>${n===(own?names[h]:enemy)?'✓':'›'}</button>`).join('')}
else if(k==='aug'){title='Choose an augment';body=options().map((z,j)=>`<button class=pick onclick="selectAug(${j})">${img(z.id)}<span><b>${z.name} ${a===j?'✓':''}</b><small>${tipsFor(z)[0]}</small><small>${z.missing?'Too few games for a pairing':z.shrunk+'% adjusted win · '+z.n+' games · '+(h||lane||j===2?'All ranks':'Plat+')}</small></span></button>`).join('')+p(lane?'All ranks · '+laneName():h?'All three use the same all-ranks offlane sample.':'Chieftain’s Blink has too few Plat+ games for comparison. Its loadout uses all ranks.')}
else if(k==='Eternal'){title='Eternals · '+(x.missing?'Lane fallback':x.name);body=picker(x,band)}
else if(k==='Crest'){title=c+' · '+(x.missing?'Lane fallback':x.name);body=sub('Crests with '+(x.missing?options()[0].name:x.name))+x.crests.rows.map(z=>row(z.name,z.n+' games · '+z.w+' wins',z.few?'<small>Few games</small>':'<b>'+z.shrunk+'%</b>')).join('')+p(band+' · Adjusted win rates. A lean is tentative. A toss-up means there’s no clear winner.')}
else if(k==='build'){title='Purchase order';body=p((swap?'Adjusted core':currentCore().title)+' · '+group()+' · '+items.concat(order).reduce((v,n)=>v+cost[slug(n)],0).toLocaleString()+' gold')+items.concat(order).map((n,j)=>path(n,j+1)).join('')+p('Core results combine augments. The six-item sequence is a suggested route. No win rate is available for the full sequence.')}
else if(k==='late'){title='Adapt your last three items';body=p(lane?'These are situational suggestions for '+names[h]+'. Choose based on the enemy team.':h?'After the standard core, Megacosm appears fourth 30% of the time and Oblivion Crown fifth 20%. Slot six depends on your fights.':'After the standard core, Draconum appears fourth 51% of the time. Salvation appears fifth 25% or sixth 29%. Buy it once.')+sub('Situational options')+(h?['Overseer','Prophecy','Magnify','Oathkeeper']:['Tainted Blade','Mutilator']).filter(n=>!items.includes(n)&&why[n]).map(n=>row(n,why[n])).join('')+(lane?'':p('These percentages describe purchases after the original core. Adjust the order if a threat needs an earlier answer.'))}
else if(k==='levels'){title='Leveling order';body='<div id=guide>'+guide()+'</div>'}
else if(k==='match'){title=names[h]+' vs '+enemy;body=p(h?enemy==='Grux'?'249 wins in 473 games. In 294 of 387 early builds Shinbi bought Tainted Scepter. Keep it second to limit Grux’s healing.':'449 wins in 910 games. Megacosm appeared in 324 of 747 early builds. Consider buying it before Magnify if Greystone stacks health.':enemy==='Shinbi'?'224 wins in 473 games. Of 374 early builds, 48 included Void Helm. Absolution also rose from 4% to 10%.':'Grux won 46% of 1,258 games. Wait out Stone Forged Soul and step away from the crash before re-engaging.')+p('All ranks. Buying trends describe what players change. They cannot establish whether a swap increases wins.')}
else if(k==='source'){title='About these picks';body=p('Pred Scout · Patch 1.18. Grux offlane uses Plat+ for his standard core and first two augments. Chieftain’s Blink and Shinbi use all ranks. Other lanes and matchups use all ranks. Grux support uses an all-role core.')+p('The core, Eternal and minor pair each use different samples. The win rates describe individual selections, not the complete loadout.')+'<a style="color:#b6a2ff" href="https://kendubu1.github.io/pred-counter-scout/ui/v6/?hero='+names[h].toLowerCase()+'" target="_blank" rel="noopener">Open live hero page ↗</a>'}
else if(rich.tags.items[slug(k)])return panel(k,img(k)+p(why[k]||'')+facts(slug(k))+p(cost[slug(k)]+' gold'));else body=img(k)+p(why[k])+(cost[slug(k)]?p(cost[slug(k)]+' gold'):'')
d.innerHTML='<div class=bar><h2 id=title>'+title+'</h2><button aria-label="Close" onclick="d.close()">×</button></div>'+body;d.showModal();if(k==="Eternal")compareEternal(choice);d.scrollTop=0
}
rich.reviews['lucky-feather']='Earn extra gold from unit kills and deal extra damage to monsters and minions.'
d.onclick=e=>{if(e.target===d&&e.clientY<d.getBoundingClientRect().top)d.close()};draw()
if(!location.hash||location.hash==='#results'||location.hash==='#shop'){hero(1);selectAug(2);selectEternal(1);pickCore(5);slot=2;lateMode=pathMode=null;draw();history.replaceState(null,'','#results')}

