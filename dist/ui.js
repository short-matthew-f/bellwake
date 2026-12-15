const $=id=>document.getElementById(id),homeEl=$('home'),screenEl=$('screen'),hud=$('hud')
const fileKey='bellwake-1',clockText=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'),num=n=>n.toLocaleString('en-US')
const action=(a,t,c='',disabled=false)=>`<button class="${c}" data-act="${a}" ${disabled?'disabled':''}>${t}</button>`
const coin=n=>`<span class="coin">${icon('shell',21)} ${num(n)}</span>`
const small=(t)=>`<div class="kicker">${t}</div>`
const token=(k,c='var(--gold)',s=25)=>`<div class="token" style="--t:${c}">${icon(k,s)}</div>`
const meter=(v,c='var(--teal)')=>`<div class="meter"><i style="width:${clamp(v*100,0,100)}%;background:${c}"></i></div>`
const box=(a,b,k='',c)=>`<div class="box row">${k?token(k,c):''}<div class="grow"><strong>${a}</strong><p>${b}</p></div></div>`
const tabs=(arr,id,base)=>`<div class="tabs">${arr.map((t,i)=>action(base+':'+i,t,id===i?'on':'')).join('')}</div>`
const listRules=arr=>arr.map(i=>box(...edicts[i],'flag')).join('')
let p=blank(),toastTimer,saveError=false,pending=null,choiceAt=0,stableDay,activeView='home'
function toast(s){clearTimeout(toastTimer);$('toast').textContent=s;toastTimer=setTimeout(()=>$('toast').textContent='',2600)}
function save(){
try{localStorage.setItem(fileKey,JSON.stringify({p,g}));saveError=false}
catch{if(!saveError)toast('Storage unavailable. Export a backup before closing.');saveError=true}
}
function load(){
try{
let data=JSON.parse(localStorage.getItem(fileKey))
if(data?.p?.v===1){p={...blank(),...data.p};g=data.g||null}
}catch{saveError=true;toast('Could not read this device’s save.')}
}
function closeSheet(){screenEl.hidden=true;screenEl.innerHTML=''}
function home(){
preparePort(p)
if(g)setupChimes(p)
mode='home';activeView='home';closeSheet();sea.hidden=true;hud.innerHTML='';homeEl.hidden=false;document.body.classList.toggle('still',p.still)
const song=spirits[unlocked(p,p.spirit)?p.spirit:0]
let b=boats[g?g.ship:p.ship],t=g?(g.date?'Daily':('Tide '+g.tide))+' · '+waters[g.zone][0]:('Tide '+p.tide+' · '+waters[0][0])
homeEl.innerHTML=cover(b[3],b[4])+`<div class="bar">${action('shrine',coin(p.shells))}${action('spirits',icon(song.icon,22)+song.name,'companion')}<button aria-label="Settings" class="round" data-act="settings">${icon('gear')}</button></div>
<div class="mast"><h1><span>B</span>ellwake</h1><div class="rule">${icon('bell',27)}</div></div>
<div class="playbox">${action(g?'inspect':'map',t,'tide')}${action('start',g?'Continue':'Set sail','primary')}</div>
<nav>${['Shipyard','Shrine','Village','Chart','Logbook'].map((name,i)=>action(['yard','shrine','village','map','book'][i],icon(['yard','shrine','flag','map','book'][i],32)+name,((i===2&&sites.some((_,j)=>p.isle.levels[j]<10&&p.isle.wood>=restoration(j)))||(i===4&&milestones.some((_,j)=>earned(p,j)))||(i===1&&shrine.some((v,n)=>p.up[n]<v[4]&&price(n,p.up[n])<=p.shells)))?'dot':'')).join('')}</nav>`
}
function panel(title,sub,html,back='home',id='',keep=false){
let y=keep?($('scroll')?.scrollTop||0):0
screenEl.hidden=false;screenEl.className='panel'
screenEl.innerHTML=`<div class="head between"><div>${small(sub)}<h2>${title}</h2></div><button class="round" data-act="${back}" aria-label="Close">${icon('x')}</button></div>
<section id="scroll" class="stack">${html}</section>`
$('scroll').scrollTop=y;activeView=id
}
function sheet(title,sub,html){
screenEl.hidden=false;screenEl.className='curtain'
screenEl.innerHTML=`<section class="sheet stack"><div class="centerTitle">${small(sub)}<h2>${title}</h2></div>${html}</section>`
}
function yard(){
panel('Shipyard','Choose a paper boat',tabs(['Boats','Knots'],0,'yard')+`<p>Each boat gains ranks from play, up to 50. Each rank adds 2.8% damage. Every fifth adds 4 life.</p>${boats.map(([name,nick,desc,col,paper,open,lock],i)=>{
if(i>=6&&!open(p))return ''
let ok=open(p),lv=rank(p.xp[i])
return `<div class="box stack ${p.ship===i?'selected':''}"><div class="row"><svg width="76" height="50" viewBox="-74 -54 148 89">${boat(col,paper)}</svg><div class="grow">${small(nick)}<h3>${name}</h3></div>${ok?(p.ship===i?icon('check'):action('equip:'+i,'Equip','mini')):icon('lock')}</div>
<p>${desc}</p>${ok?`<div class="between micro"><span>Rank ${lv} · ${p.seals[i].length}/30 seals</span>${lv<50?num(p.xp[i])+' / '+num(rankXP(lv+1))+' XP':'Mastered'}</div>${meter(lv===50?1:(p.xp[i]-rankXP(lv))/(rankXP(lv+1)-rankXP(lv)),col)}`:`<strong class="gold">${lock}</strong>`}</div>`}).join('')}${g?'<p>Changes apply to your next voyage.</p>':''}`,'home','yard',activeView==='yard')
}
function spiritShelf(){
  let id=unlocked(p,p.spirit)?p.spirit:0
  const cards=spirits.map(({name,icon:k,color,gift,need,goal,partner},i)=>{
    const open=unlocked(p,i),n=spiritProgress(p,i,g),partnered=p.partner===i
    return `<div class="box stack ${i===id||partnered?'selected':''}">
    <div class="row">${token(k,color)}<div class="grow"><h3>${name}</h3></div>
    ${open?(i===id?small('Leading'):action('bind:'+i,'Choose','mini')):icon('lock',22)}</div>
    <p>${gift}</p>
    ${open?(canPartner(p,i)?'<p class="gold">'+(partnered?'Partner':'As partner')+' · '+partner+'</p>'+(i===id?'':action('partner:'+i,partnered?'Remove partner':'Bring as partner','secondary')):'<p class="micro">Beat a guardian as lead to unlock this partner.</p>'):small(n>=need?'Yours at the end of this voyage':goal+' · '+n+'/'+need)+meter(n/need,color)}</div>`
  }).join('')
  panel('Bell spirits','Choose your lead',`${action('songShelf','Open songbook','secondary')}<p>Dash to all three chimes to call your spirit. Finish in 3 seconds for 50% more spirit damage. New spirits join you at port, even after a loss.</p>${p.songs?.masters?.length?'<p class="gold">Dash through a gold shield before you finish a trio. Your spirit stays 2s longer and your partner joins in.</p>':''}${g?'<p class="gold">Your selection applies to your next voyage.</p>':''}${cards}<p>Daily crossings give everyone the same solo spirit.</p>`,'home','spirits',activeView==='spirits')
}
function shrinePage(){
panel('Shrine','Permanent blessings',`<div class="between sticky"><span>Spend shells to grow</span>${coin(p.shells)}</div>
${shrine.map(([name,k,desc,,cap],i)=>{
let n=p.up[i],priceNow=price(i,n),max=n>=cap
return `<div class="box row">${token(k)}<div class="grow"><strong>${name} <span class="micro">${n}/${cap}</span></strong><p>${desc}</p></div>${action('buy:'+i,max?'Max':icon('shell',17)+' '+num(priceNow),'mini cost',max||p.shells<priceNow)}</div>`}).join('')}
<p>Blessings apply at the start of every standard voyage. Bank shells by finishing a voyage, even in defeat.</p>`,'home','shrine',activeView==='shrine')
}
function chart(tab=0){
stableDay=dayKey()
let seed=+stableDay.replaceAll('-',''),b=seed%6,top=maxTide(p)
panel('Sea chart','Thirty tides · Hidden shores',tabs(['Voyage','Daily'],tab,'map')+(tab?`<div class="box stack"><div class="row">${token('sun')}<div>${small(stableDay+' UTC')}<h3>Daily crossing</h3></div></div>
<p>Take the ${boats[b][0]} with a fixed seed, two edicts and no shrine or rank bonuses. Each day’s first win earns 250 extra shells. You still earn boat XP.</p></div>
${listRules(rules(1,seed))}${action('daily',g?'Voyage in progress':p.day===stableDay?'Replay daily':'Sail daily','primary',!!g)}
<p>The crossing changes at midnight UTC. Today’s reward is ${p.day===stableDay?'claimed':'available'}.</p>`:`<div class="box stack">
<div class="between"><h3>Tide ${p.tide}</h3>${small(boats[p.ship][0])}</div><p>Win to unlock the next tide. Earn a seal with each boat on each tide. Higher tides raise enemy life and damage.</p>
<div class="grid">${seq(30,i=>action('tide:'+(i+1),i>=top?icon('lock',17):(i+1)+(p.seals[p.ship].includes(i+1)?' ✦':''),p.tide===i+1?'on':'',i>=top))}</div>
<div class="gold">+${(p.tide-1)*15}% shells · bonus mastery XP</div></div>
${listRules(rules(p.tide))}${action('start',g?'Continue':'Set sail','primary')}
${waters.map(([name,boss,,,color],i)=>box(name,p.story>=i+1?boss:'Uncharted','wave',color)).join('')}`),'home','map',activeView==='map'&&!tab)
}
function book(tab=0){
let body=tabs(['Feats','Charms','Letters','Log'],tab,'book')
if(tab===0||tab===1)body+=action('legends',icon('crown')+' Legends · '+knownLegends().length+'/25','secondary')
if(tab===0)body+=milestones.map(([name,k,unit,levels],i)=>{
let l=p.awards[i],count=goal(p,k),t=levels[l],ok=earned(p,i)
return `<div class="box stack"><div class="between"><div><strong>${name} · ${l}/7</strong><p>${num(count)}${t?' / '+num(t):''} ${unit}</p></div>${!t?icon('check'):action('claim:'+i,icon('shell',18)+' '+reward(p,i),'mini cost',!ok)}</div>${meter(t?count/t:1)}</div>`
}).join('')
if(tab===1)body+=`<p>${p.seen.length}/30 charms · ${p.duets.length}/15 duets. Discoveries are recorded at the end of a voyage.</p>`+schools.map(([name,k,c,a,b],i)=>`<div class="box stack"><div class="row">${token(k,c)}<h3 style="color:${c}">${name}</h3></div><p>3 · ${a}<br>6 · ${b}</p>
${cards.slice(5*i,5*i+5).map(([n,d],j)=>p.seen.includes(i*5+j)?`<div><strong>${n}</strong><p>${d}</p></div>`:'<div class="dim">Undiscovered charm</div>').join('')}</div>`).join('')+small('Duets · Two of each school')+duets.map(([a,b,n,d],i)=>box(schools[a][0]+' + '+schools[b][0],p.duets.includes(i)?n+' · '+d:'Unheard','spark')).join('')
if(tab===2)body+=stories.map((s,i)=>storyAt[i]<=p.story?`<div class="box stack">${small('Letter '+(i+1))}<p class="letter">${s}</p></div>`:box('Sealed letter',i<=6?'Sail farther into the voyage.':'Win at tide '+(storyAt[i]-6)+'.','lock')).join('')
if(tab===3)body+=box(num(p.runs)+' voyages',num(p.wins)+' won · '+num(p.kills)+' spirits freed','yard')+box('Tide seals',num(goal(p,'marks'))+' of 240 · '+num(p.days)+' daily wins','crown')+
(p.songs?.best!=null?box('Fastest trio · '+Number(p.songs.best).toFixed(2)+'s',num(p.songs.swift)+' swift trios · '+num(p.songs.reflect)+' shots reflected · '+(p.songs.masters?.length||0)+'/5 partners','bell'):'')+
small('Last 20 voyages')+(p.history.map(r=>box((r.win?'Home':'Sea '+r.sea)+' · '+boats[r.ship][0],(r.daily?'Daily':'Tide '+r.tide)+' · '+clockText(r.time)+' · '+r.kills+' freed · '+r.shells+' shells',r.win?'crown':'wave')).join('')||'<p>Finish your first voyage to write an entry.</p>')
panel('Logbook','Your crossings',body,'home','book'+tab,activeView==='book'+tab)
}
function how(){
return box('Drag anywhere','Rest your thumb low on the water. Slide in any direction to steer. The cat fires at the nearest spirit.','yard')+
box('Lift to ring','Moving charges faster. Once your circle turns gold, lift or tap to blast nearby foes. Ring just before a red shot hits to reflect the volley for extra damage.','bell')+
box('Dash with the bell','Tap any colored chime while charged, or steer until a gold line appears and lift. You ring and dash safely through the line. The first two chimes recharge your bell. Tap open water to ring in place.','bolt')+
box('Play a melody','Red triangles, blue circles and gold diamonds make six different songs. Try red, blue, gold for a tidal wave. Open the Songbook in Pause to see every order.','bell')+
box('Call your spirit','Link all three chimes to summon your spirit. Do it within 3 seconds for 50% more spirit damage. Choose a different companion in port.','fish')+
box('Break shields','Gold shields block most auto-fire. Ring nearby or cut through them with a dash. A dash that breaks one earns 4 shells and adds 2s to your summon.','ring')+
box('Follow the lights','Teal sparks grant XP. Green lights heal. Gold lanterns refill your bell and grant shells. Approach to collect them. Avoid red shots, red zones and spirits.','spark')+
box('Golden trials','Optional gold tasks last 18 seconds. Complete them for shells, XP and permanent knots to equip in the Shipyard.','fish')+
box('Choose your passage','The first fork opens 35 seconds into Reed Bay. Preview an island to see which passages it opens next. Check your chart from Pause.','map')+
box('Find a legend','Combine charms and powers with your lead spirit. A gold star marks a choice that transforms your build. Find the clues in the Logbook.','crown')+
box('Weave a build','Each level boosts your base damage. Every charm adds a school point. Earn powers at 3 and 6 points. Two points in each of two schools unlock a duet. Duplicates stack up to three times.','moon')+
box('Come home','Survive five seas and defeat their guardians. Your charms reset. Your shells, mastery and discoveries stay. Claim feat rewards in the Logbook.','book')+
'<p>Keyboard controls use WASD or the arrow keys, Space to ring and Escape to pause.</p>'
}
function settings(returnTo='home'){
let back=returnTo==='pause'?'pause':'home'
panel('Settings','Bellwake', ['sound','music','still','help'].map((k,i)=>`<div class="box between">${['Sound effects','Music','Reduce motion','Sailing tips'][i]}${action('toggle:'+i,p[k]?'On':'Off','mini '+(p[k]?'':'off'))}</div>`).join('')+
action('guide','How to play','secondary')+`<div class="box stack"><h3>On your iPhone</h3><p>Open in Safari. Use Share, then Add to Home Screen. Open from the new icon while online once before sailing offline.</p><p>Progress is stored in this browser or app on this device. Install before your first voyage, or transfer a backup below.</p><p id="status" class="gold"></p></div>
${action('copy','Copy save','secondary')}${action('paste','Paste save','secondary')}
${action('export','Export save file','secondary')}<label class="secondary">Import save<input type="file" id="import" hidden accept=".json,application/json"></label>`,back,'settings'+back,activeView==='settings'+back)
$('status').textContent=saveError?'Device storage unavailable':offline?'Offline play ready':'Offline play needs a connection to set up'
$('import').onchange=importSave
}
function exportSave(){
const url=URL.createObjectURL(new Blob([JSON.stringify({p,g})],{type:'application/json'}))
let a=document.createElement('a');a.download='bellwake-'+dayKey()+'.json';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
async function copySave(){
  try{await navigator.clipboard.writeText(JSON.stringify({p,g}));toast('Save copied · Paste it in the new app')}
  catch{toast('Clipboard unavailable · Use Export save file')}
}
function pasteSave(){
  panel('Transfer save','Bellwake',`<p>Paste the save from your other copy of Bellwake. Review it before replacing anything.</p>
  <textarea id="backup" autocapitalize="off" spellcheck="false" placeholder="Paste your save here"></textarea>
  ${action('review','Review save','primary')}`,'settings')
}
async function importSave(e){
try{
let f=e?.target.files[0]
if(e&&(!f||f.size>2e6))throw Error()
let raw=f?await f.text():$('backup').value.trim()
if(raw.length>2e6)throw Error()
let d=JSON.parse(raw),b=blank()
if(d.p?.v!==1||!Object.keys(b).every(k=>Array.isArray(b[k])?Array.isArray(d.p[k]):typeof b[k]===typeof d.p[k])||!boats[d.p.ship]||d.p.up.length!==10||![6,8].includes(d.p.xp.length)||d.p.seals.length!==d.p.xp.length||!d.p.history.every(r=>boats[r.ship])||d.g&&(!boats[d.g.ship]||!waters[d.g.zone]||!d.g.stats||!Array.isArray(d.g.enemies)||!Array.isArray(d.g.picks))||JSON.stringify(d).match(/[<>]|\\u00(?:3c|3e)|__proto__/i))throw Error()
const h=d.p.isle
if(h&&(!Array.isArray(h.levels)||h.levels.length!==5||!h.levels.every(n=>Number.isInteger(n)&&n>=0&&n<=10)||!Array.isArray(h.visits)||!Array.isArray(h.finds)||!h.songs))throw Error()
if(d.g?.v&&(!Array.isArray(d.g.v.casts)||!Array.isArray(d.g.v.events)||!Array.isArray(d.g.v.deals)||!Array.isArray(d.g.v.powers)))throw Error()
preparePort(d.p)
pending=d
sheet('Replace save?',d.p.runs+' voyages · '+d.p.shells+' shells','<p>This replaces all progress and any voyage on this device.</p>'+action('replace','Restore backup','primary')+action('settings','Cancel','secondary'))
}catch{toast('That file isn’t a Bellwake save.')}
}
function clearInput(){input={x:0,y:0};finger=null;keys={}}
const standalone=matchMedia('(display-mode: standalone)')
function fitViewport(){
  const root=document.documentElement
  root.classList.toggle('installed',!!navigator.standalone||standalone.matches)
  // iOS can report a viewport one status bar shorter than the Home Screen.
  // Use the screen only for a full-width portrait iPhone app, never a tab or split view.
  const phone=navigator.standalone && screen.width<600 && screen.height>screen.width &&
    Math.abs(innerWidth-screen.width)<2 && Math.abs(screen.height-innerHeight)<110
  if(phone)root.style.setProperty('--phone-height',screen.height+'px')
  else root.style.removeProperty('--phone-height')
}
fitViewport()
window.addEventListener('resize',fitViewport)
window.addEventListener('pageshow',fitViewport)
window.visualViewport?.addEventListener('resize',fitViewport)
standalone.addEventListener('change',fitViewport)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fitViewport()})

function readInsets(){
  if(!g||sea.hidden||!sea.clientHeight)return
  const top=hud.querySelector('.hudTop'),bottom=hud.querySelector('.hudBottom')
  if(!top||!bottom)return
  const rect=sea.getBoundingClientRect()
  const height=clamp(Math.round(rect.height*W/rect.width),664,966)
  // Preserve relative positions when resuming a voyage saved in the shorter viewport.
  if(g.H!==height){
    const scaleY=height/g.H
    for(const b of g.music.bells)b.y*=scaleY
    const {dash,spirit}=g.music
    if(dash){dash.sy*=scaleY;dash.y*=scaleY}
    if(spirit)spirit.y*=scaleY
    for(const o of [g,...g.enemies,...g.shots,...g.bullets,...g.drops,...g.trail,...g.hazards])o.y*=scaleY
    if(g.trial){
      g.trial.y*=scaleY
      for(const star of g.trial.stars||[])star.y*=scaleY
    }
    if(finger)finger.y*=scaleY
    g.H=height
  }
  const scale=g.H/rect.height
  // Measure the real controls, including a guardian bar or a wrapped tip.
  const topEdge=top.getBoundingClientRect().bottom-parseFloat(getComputedStyle(top).paddingBottom)
  const bottomEdge=bottom.getBoundingClientRect().top+parseFloat(getComputedStyle(bottom).paddingTop)
  fieldTop=Math.ceil((topEdge-rect.top)*scale)+9
  fieldFoot=Math.ceil((rect.bottom-bottomEdge)*scale)+9
  for(const b of g.music.bells)b.y=fieldY(b.y,34)
  if(g.music.dash)g.music.dash.y=fieldY(g.music.dash.y,25)
  if(g.trial?.i===2)g.trial.y=fieldY(g.trial.y,33)
  g.y=fieldY(g.y,25)
  for(const e of g.enemies)e.y=fieldY(e.y,enemyMargin(e))
}
const layoutObserver=new ResizeObserver(readInsets)
function makeHud(){
const companion=spirits[g.music.id]
hud.innerHTML=`<div class="hudTop">
<div class="between"><div class="vitals"><div class="row">${icon('heart',19)}<div class="meter"><i id="hp"></i></div><b id="hpnum"></b></div>
<div class="row xp"><span id="level"></span><div class="meter"><i id="xp"></i></div></div></div>
<div class="place"><b>${stageName()}</b><div id="timer"></div></div>
<button class="round" aria-label="Pause" data-act="pause">${icon('pause',20)}</button></div>
<div id="bossbar"></div></div>
<div class="hudBottom"><div id="tip"></div>
<div class="melody center" style="--song:${companion.color}">${icon(companion.icon,21)}<span id="songName">${companion.name}</span><span id="notes"><i></i><i></i><i></i></span><span id="tempo"></span></div>
<div class="between"><div class="row" id="sh"></div>
<div id="bell" class="center">${icon('bell',23)}<span id="charge"></span></div><div class="row" id="score"></div></div></div>`
syncHud()
layoutObserver.disconnect()
for(const el of [sea,...hud.children])layoutObserver.observe(el,{box:'border-box'})
readInsets()
}
function setText(k,v){let e=$(k);if(e.textContent!==v)e.textContent=v}
function syncHud(){
if(!$('hp'))return
$('hp').style.width=100*g.hp/g.max+'%';$('xp').style.width=Math.min(100,100*g.xp/g.need)+'%'
setText('hpnum',Math.ceil(g.hp)+'/'+g.max);setText('level','Lv '+g.level)
setText('timer',(g.v.depth?'∞':(g.zone+1)+'/5')+' · '+(g.bossing?'Guardian':clockText(passageTime()-g.time+.99)))
let boss=g.enemies.find(e=>e.boss||e.regent)
if(boss){
const bosses=g.enemies.filter(e=>e.boss||e.regent)
if($('bossbar').dataset.n!=bosses.length){
  $('bossbar').dataset.n=bosses.length
  $('bossbar').innerHTML=bosses.map(e=>'<span>'+(e.regent?'The Coral Regent':bossNames[e.role])+'</span><div class="meter"><i id="boss'+e.id+'"></i></div>').join('')
}
for(const e of bosses)$('boss'+e.id).style.width=Math.max(0,100*e.hp/e.max)+'%'
}else if($('bossbar').dataset.n){
  $('bossbar').innerHTML='';delete $('bossbar').dataset.n
}
const m=g.music,n=3-m.bells.length
if(legendary('hunger')){
  const meals=g.v.aura.size
  setText('songName',meals>=12?'Hungry Sun ✦':'Sun Koi · '+meals+'/12')
}

const lesson=m.lesson&&!m.calls&&m.skips<3&&g.charge>=1&&p.help
let guide=lesson?['Tap a chime to dash through foes','Bell refilled! Tap the next chime','One more to call '+spirits[m.id].name][n]:''
if(g.intro&&g.clock<2.5&&!n&&m.calls===0)guide='Drag to steer · Tap a chime to dash'
if(lesson&&aimChime())guide='Lift to dash along the gold line'
if(m.lesson&&m.calls===1&&m.wait>0&&p.help&&m.spirit?.age>2.6&&m.spirit.age<5.8)guide='Next time, aim by steering and lift to dash'
const swift=m.first===null?0:3-(g.clock-m.first)
const code=g.v.order
if($('notes').dataset.code!==code){$('notes').innerHTML=notation(code);$('notes').dataset.code=code}
$('notes').className=m.gold?'charged':''
setText('tempo',m.harmony?'×2':m.spirit?Math.ceil(m.spirit.time)+'s':m.wait>0?'Next in '+Math.ceil(m.wait)+'s':swift>0?swift.toFixed(1)+'s':'')
const notice=g.clock>=m.noticeAt&&g.clock<m.noticeAt+3.5?m.notice:''
const revelation=crescendo&&!spectacle?legendByKey[crescendo.key][5]:''
setText('tip',g.trial?trialLabel(g.trial):revelation||notice||melodyGuide(guide)||(g.tipTime>0?g.tip:''))
if(m.calls)p.chimesLearned=true
if(!m.announced)m.announced=[]
for(let i=1;i<spirits.length;i++){
  if(!unlocked(p,i)&&!m.announced.includes(i)&&spiritProgress(p,i,g)>=spirits[i].need){
    m.announced.push(i)
    m.notice=spirits[i].name+' will join you at port'
    m.noticeAt=g.clock+2.5
  }
}
$('tip').classList.toggle('gold',!!g.trial||!!notice||!!revelation)
setText('charge',m.dash?'Dash':readyBell()?(aimChime()?'Lift to dash':g.v.reserve&&g.charge>=1?'Ring ×2':'Lift to ring'):Math.floor(g.charge*100)+'%')
$('bell').classList.toggle('ready',readyBell())
if($('sh').dataset.n!=g.shells){$('sh').innerHTML=icon('shell',21)+g.shells;$('sh').dataset.n=g.shells}
if($('score').dataset.n!=g.kills){$('score').innerHTML=icon('fish',21)+g.kills;$('score').dataset.n=g.kills}
}
function play(){
if(mode==='pause'||mode==='home')g.inv=Math.max(g.inv,.55)
mode='play';clearInput();homeEl.hidden=true;sea.hidden=false;closeSheet();makeHud();draw(0);save();last=performance.now();acc=0
}
function start(daily=false){
toast('')
if(g?.choice||!g)resetShow()
if(!g)startGame(p,daily,clamp(Math.round(sea.parentNode.clientHeight*400/sea.parentNode.clientWidth),664,966))
setupChimes(p)
if(g.choice){homeEl.hidden=true;sea.hidden=false;makeHud();draw(0);chooseScreen()}else play()
}
function chimeStats(){
  const {skips,calls}=g.music
  return [skips+(skips===1?' dash':' dashes'),g.perfect+(g.perfect===1?' parry':' parries'),calls+(calls===1?' summon':' summons')].join(' · ')
}
function pause(){
if(!g)return
mode='pause';clearInput();save()
let boat=boats[g.ship],html=`<div class="between">${small((g.date?'Daily':('Tide '+g.tide))+' · '+clockText(g.clock))}${coin(g.shells)}</div>
<div class="box stack"><div class="between"><h3>${boat[0]} · Lv ${g.level}</h3>${icon('yard')}</div><p>${boat[2]}</p>
<p>${Math.ceil(g.hp)} / ${g.max} life · ${g.kills} spirits · ${g.rings} rings<br>${chimeStats()}</p></div>
${recordsForVoyage()}${action('resume','Resume','primary')}
<div class="row">${action('songPause','Songbook','secondary')}${action('legendPause','Legends','secondary')}</div>
${action('routePause','View voyage chart','secondary')}
${action('guide','How to play','secondary')}
${action('settings','Settings & backup','secondary')}
${action('home','Save & return to port','secondary')}`
const lead=spirits[g.music.id],ally=spirits[g.music.partner]
html+=box(lead.name,lead.gift,lead.icon,lead.color)
if(ally)html+=box('Partner · '+ally.name,'Dash through a shield during a trio. '+ally.partner,ally.icon,ally.color)
if(spirits.some((_,i)=>!unlocked(p,i)))html+=small('Unlocks at port')
for(let i=1;i<spirits.length;i++){
  const s=spirits[i],n=spiritProgress(p,i,g)
  if(!unlocked(p,i))html+=box(s.name,n>=s.need?'Ready for your next voyage':s.goal+' · '+n+'/'+s.need,s.icon,s.color)

}
if(g.knots.some(Boolean))html+=small('Knots')+g.knots.map((lv,i)=>lv?box(knots[i][0]+' · '+lv,knots[i][3],knots[i][1]):'').join('')
if(g.rules.length)html+=small('Edicts')+listRules(g.rules)
if(g.items.length)html+=small('Treasures')+g.items.map(i=>box(...relicInfo(i))).join('')
html+=buildList()+action('end','End voyage','secondary')
panel('Paused',stageName(),html,'resume','pause')
}
function buildList(){
let body=legends.filter(l=>legendary(l[0])).map(([,n,k,c,,d])=>box(n,d,k,c)).join('')+scorePanels()+g.pairs.map(i=>box(duets[i][2],duets[i][3],'spark')).join('')
for(let [i,[n,k,c,six,twelve]] of schools.entries()){
let a=g.suits[i]
if(!a)continue
body+=`<div class="box stack"><div class="row">${token(k,c)}<h3 style="color:${c}">${n} · ${a}</h3></div>
<p class="${a>=3?'gold':''}">3 · ${six}</p><p class="${a>=6?'gold':''}">6 · ${twelve}</p>
${cards.slice(i*5,i*5+5).map(([n,d,k])=>stat(k)?`<div><strong>${n} ×${stat(k)}</strong><p>${d}</p></div>`:'').join('')}</div>`
}
return body?small('Your build')+body:''
}
function relicInfo(i){let [n,k,d]=relics[i];return [n,d,k]}
function choiceCard(i,n,k,c,d,sub,extra=''){
return action('pick:'+i,`${token(k,c,29)}<div class="grow">${small(sub)}<strong>${n}</strong><p>${d}</p>${extra?`<div class="bonus">${extra}</div>`:''}</div>`,'pick row').replace('<button','<button style="--t:'+c+'"')
}
function presentVictory(e){
  clearInput();guardianShow(e,true);save()
}
function chooseScreen(){
mode='choose';clearInput();choiceAt=performance.now();save()
if(specialScreen())return
let title='',sub='',content=''
if(g.choice==='charm'){
title='Choose a charm';sub='Level '+g.level+' · '+waters[g.zone][0]
content=`<div class="suits">${schools.map(([,k,c],i)=>`<span style="color:${c}">${icon(k,20)} ${g.suits[i]}</span>`).join('')}</div>`
content+=g.picks.map(i=>{
let [n,d,key]=cards[i],[s,k,c,a,b]=schools[Math.floor(i/5)],j=Math.floor(i/5),count=g.suits[j]+1
let bonus=count===3?a:count===6?b:count===2?duets.filter(([u,v])=>u===j&&school(v,2)||v===j&&school(u,2)).map(x=>x[2]+' · '+x[3]).join(' '):''
return choiceCard(i,n+(stat(key)?' ×'+(stat(key)+1):''),k,c,d,s+' · '+g.suits[j]+' + 1',[legendHint('c'+i),bonus].filter(Boolean).join(' · '))
}).join('')
content+=`<div class="center micro">${g.level<=3?'Match 3 or 6 in one school to awaken a power.':'Two of each of two schools unlock a duet.'}</div><div class="row">${action('build','Build','secondary')+action('redraw','Redraw · '+g.redraw,'secondary',!g.redraw)}</div>`
}else if(g.choice==='relic'){
title='Take a treasure';sub=bossNames[g.v.guardian??g.zone]+' · Defeated'
content=g.picks.map(i=>{let [n,k,d]=relics[i];return choiceCard(i,n,k,'#ffd179',d,'Treasure')}).join('')
}else{
title=waters[g.zone+1][0];sub='Sea '+(g.zone+2)+' · Choose a passage'
let heal=(n)=>pact(0)?0:Math.round((n+g.up[7]*2)*(school(3,6)?2:1)*(rule(2)?.65:1))
content=`<div class="center">${icon('heart')} ${Math.ceil(g.hp)} / ${g.max}</div>`+
choiceCard(0,'Quiet cove','leaf','#89efb6','Heal '+heal(40)+' life. Take the sheltered passage.','Rest')+
choiceCard(1,'Trade winds','shell','#ffce78','Heal '+heal(15)+' life. 27% more spawns and 60 bonus shells if you beat the guardian.','Bounty')+
choiceCard(2,'Sunken shrine','shrine','#ff9980','Heal '+heal(15)+' life. Gain a random charm. Next sea’s foes have 30% more life.','Risk')
if(g.picks.includes(3))content+=choiceCard(3,outposts[g.v.route],'moon','#dab6ff',[pact(0)?'Lanterns fall from the sky.':'Heal 35 extra life.','Gain a rare power.','Gain two charms.'][g.v.route]+' Face the Eclipse Moth and earn a keepsake. Foes gain 24% life.','Beacon')
}
sheet(title,sub,content)
}
function finish(win){
const v=g.v,stranded=!win&&v.depth>0
if(stranded){g.shells-=Math.floor(Math.max(0,g.shells-v.secured)/2);win=true}
mode='finish';clearInput();resetShow()
let daily=!!g.date,bonus=daily&&win&&p.day!==g.date
let first=win&&!daily&&!p.seals[g.ship].includes(g.tide)
let factor=1+.15*(g.tide-1),n=g.ship,oldRank=rank(p.xp[n]),oldStory=p.story,locked=boats.map(b=>!b[5](p))
let shells=Math.floor((g.shells+Math.floor(g.kills/9)+g.boss*10)*(1+.04*g.up[4]+thread(1)*.03+(has(1)?.45:0)+(n===5?.25:0)+.02*v.levels[3]+.05*v.levels[2]*Number(v.visits.length>0))*factor)+(bonus?250:0)+(first?100:0)
let xp=Math.floor((g.kills+g.boss*55+g.caught*2)*Math.sqrt(factor))
p.shells+=shells;p.xp[n]+=xp;p.runs++;p.kills+=g.kills;p.boss+=g.boss;p.rings+=g.rings;p.caught+=g.caught;p.clean+=g.flawless
if(win)p.wins++
if(bonus){p.day=g.date;p.days++}
if(first)p.seals[n].push(g.tide)
p.story=Math.max(p.story,Math.min(5,g.boss+1),win&&!daily?6+g.tide:0)
p.seen=[...new Set([...p.seen,...cards.map((c,i)=>stat(c[2])?i:-1).filter(i=>i>=0)])]
p.duets=[...new Set([...p.duets,...g.pairs])]
p.history.unshift({ship:n,tide:g.tide,daily,sea:g.zone+1,time:g.clock,kills:g.kills,shells,win})
p.history.length=Math.min(20,p.history.length)
const before=spirits.map((_,i)=>unlocked(p,i))
const cargo=returns()
p.songs??={}
p.songs.masters??=[]
const mastered=!daily&&g.boss>0&&!p.songs.masters.includes(g.music.id)
if(mastered)p.songs.masters.push(g.music.id)
for(let k of ['calls','swift','reflect'])p.songs[k]=(p.songs[k]||0)+g.music[k]
if(g.music.calls)p.chimesLearned=true
const personalBest=g.music.best!==null&&g.music.best<(p.songs.best??Infinity)
if(personalBest)p.songs.best=g.music.best
const arrivals=spirits.map((s,i)=>!before[i]&&unlocked(p,i)?s.name:null).filter(Boolean)
const next=spirits.find((s,i)=>!unlocked(p,i))
const found=Object.keys(v.aura.active).filter(x=>!p.legends?.includes(x)&&legendByKey[x])
p.legends=[...new Set([...(p.legends||[]),...found])]
let messages=boats.filter((b,i)=>locked[i]&&b[5](p)).map(b=>b[0]+' unlocked')
g.wishes.forEach((v,i)=>{
let prev=knotLv(p.wishes[i]);p.wishes[i]+=v
if(knotLv(p.wishes[i])>prev)messages.push(knots[i][0]+' knot · Rank '+knotLv(p.wishes[i])+' · Shipyard')
})
if(first){messages.push('New seal · +100 shells');if(g.tide===p.tide&&g.tide<30){p.tide++;messages.push('Tide '+p.tide+' selected')}}
if(bonus)messages.push('Daily win · +250 shells')
if(rank(p.xp[n])>oldRank)messages.push(boats[n][0]+' reached rank '+rank(p.xp[n]))
if(oldStory<p.story)messages.push('New letters in your Logbook')
let body=`<div class="center">${coin(shells)} <span class="gold">+${xp} mastery XP</span></div>
<div class="box stack"><div class="between"><strong>${waters[g.zone][0]}</strong><span>${clockText(g.clock)}</span></div>
<p>${g.kills} spirits · ${g.boss} guardian${g.boss===1?'':'s'} · Lv ${g.level}<br>${chimeStats()}</p>
${recordsForVoyage()}${g.music.best!==null?'<div class="gold">'+(personalBest?'New record':'Quickest trio')+' · '+g.music.best.toFixed(2)+'s</div>':''}</div>
${mastered?'<div class="gold center">'+spirits[g.music.id].name+' can now join another spirit.</div>':''}
${arrivals.length||mastered?action('spirits',arrivals.length?'Meet '+arrivals.join(' & '):'Choose spirits','secondary'):next?box('Next · '+next.name,next.goal+' · '+spiritProgress(p,spirits.indexOf(next))+'/'+next.need,next.icon,next.color):''}
${action('village','Lantern Isle · '+cargo,'secondary')}
${found.length?action('legends','New legends · '+found.map(k=>legendByKey[k][1]).join(' · '),'secondary'):''}
${messages.map(m=>`<div class="gold center">${m}</div>`).join('')}
<p>${win?'Your cat is safe at home. Another tide is calling.':'Your charms return to the sea. Spend shells at the Shrine before setting out again.'}</p>
${action('home','Return to port','primary')}${action('shrine','Visit shrine','secondary')}`
sfx(win?'win':'end')
sheet(stranded?'Rescued at sea':win?'Home at last':'Lost at sea',boats[n][0]+' · '+(daily?'Daily':'Tide '+g.tide),body)
g=null;save();hud.innerHTML=''
}
function handle(act){
let [k,v]=act.split(':'),i=Number(v||0)
unlock()
if(k!=='pause')sfx('tap')
switch(k){
case 'start':start();break
case 'daily':if(!g)start(true);break
case 'pause':case 'inspect':pause();break
case 'resume':start();break
case 'home':home();break
case 'settings':settings(mode==='pause'?'pause':'home');break
case 'toggle':{
let key=['sound','music','still','help'][i];p[key]=!p[key];save();unlock();document.body.classList.toggle('still',p.still);settings(mode==='pause'?'pause':'home');break}
case 'copy':copySave();break
case 'paste':pasteSave();break
case 'review':importSave();break
case 'export':exportSave();break
case 'replace':if(pending){
  const old={p,g}
  try{
    p=pending.p;g=pending.g||null;resetShow();home();save()
    if(saveError)throw Error()
    toast('Backup restored')
  }catch{p=old.p;g=old.g;home();toast('Could not restore this save')}
  pending=null
}break
case 'guide':panel('How to play','Ferry school',how(),activeView==='pause'?'pause':'settings');break
case 'spirits':spiritShelf();break
case 'scores':songbook('village');break
case 'songShelf':songbook('spirits');break
case 'songPause':songbook('pause');break
case 'listen':Array.from(Object.keys(tunes)[i]).forEach((n,j)=>setTimeout(()=>sfx('chime'+('RBG'.indexOf(n)+1)),300*j));break
default:villageAction(k,i);break
case 'bind':if(unlocked(p,i)){
  const old=p.spirit??0
  if(p.partner===i||p.partner==null)p.partner=old!==i&&canPartner(p,old)?old:null
  p.spirit=i;save();spiritShelf()
  toast(spirits[i].name+(p.partner!=null?' + '+spirits[p.partner].name:' chosen'))
}break
case 'partner':if(canPartner(p,i)&&i!==(p.spirit??0)){
  p.partner=p.partner===i?null:i;save();spiritShelf()
  toast(p.partner===null?'Partner removed':spirits[i].name+' will join golden summons')
}break
case 'yard':i?knotPanel():yard();break
case 'tie':
if(p.tied.includes(i))p.tied=p.tied.filter(k=>k!==i)
else if(knotLv(p.wishes[i])&&p.tied.length<slots())p.tied.push(i)
save();knotPanel();break
case 'equip':if(boats[i][5](p)){p.ship=i;save();yard();toast(boats[i][0]+' equipped')}break
case 'shrine':shrinePage();break
case 'buy':{
let cost=price(i,p.up[i])
if(p.shells>=cost&&p.up[i]<shrine[i][4]){p.shells-=cost;p.up[i]++;save();shrinePage();sfx('ready')}break}
case 'map':chart(i);break
case 'tide':if(i<=maxTide(p)){p.tide=i;save();chart()}break
case 'legends':collection('book');break
case 'legendPause':collection('pause');break
case 'legendBuild':collection('build');break
case 'routePause':showMap(false);break
case 'course':if(mode==='choose'&&g.choice==='chart'&&g.picks.includes(i)){
  g.v.chart.focus=i;showMap(true);save()
}break
case 'book':book(i);break
case 'claim':if(earned(p,i)){let pay=reward(p,i);p.shells+=pay;p.awards[i]++;save();book();toast('+'+pay+' shells');sfx('level')}break
case 'end':sheet('End voyage?','Keep your earnings','<p>'+(g.v.depth?'Keep the win and half the extra shells. ':'Bank your shells and mastery now. ')+'Your current charms and treasures will be lost.</p>'+action('pause','Go back','primary')+action('bank','End & bank','secondary'));break
case 'bank':finish(false);break
case 'build':panel('Your build','School powers',action('legendBuild','Legend clues','secondary')+buildList()+small('School guide')+schools.map(([n,k,c,a,b])=>box(n,'3 · '+a+'<br>6 · '+b,k,c)).join(''),'picks');break
case 'picks':chooseScreen();break
case 'redraw':if(g.redraw>0){g.redraw--;deal(g.picks);chooseScreen()}break
case 'pick':if(mode==='choose'&&performance.now()-choiceAt>170)choose(i);break
}}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-act]');if(b&&!b.disabled)handle(b.dataset.act)
})
function point(e){let r=sea.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*g.H/r.height}}
sea.addEventListener('pointerdown',e=>{
if(mode!=='play'||finger||spectacle)return
e.preventDefault();unlock()
finger={...point(e),id:e.pointerId,tap:true}
sea.setPointerCapture(e.pointerId)
})
sea.addEventListener('pointermove',e=>{
if(mode!=='play'||finger?.id!==e.pointerId)return
let p=point(e),x=p.x-finger.x,y=p.y-finger.y,d=len(x,y)
if(d>7)finger.tap=false
if(d>34){finger.x=p.x-x*34/d;finger.y=p.y-y*34/d}
let q=Math.max(d,30)
input={x:x/q,y:y/q}
})
for(let event of ['pointerup','pointercancel','lostpointercapture'])sea.addEventListener(event,e=>{
if(mode!=='play'||finger?.id!==e.pointerId)return
if(event==='pointerup'&&!spectacle){
  const tap=finger.tap?point(e):null
  if(tap&&!readyBell()&&!g.music.dash&&destinations().some(b=>dist(b,tap)<39))tip('Wait for the gold ring · Move to charge',1.7)
  ring(tap)
}
clearInput()
})
function onKey(e){
let k=e.key.toLowerCase()
if(k==='escape'&&e.type==='keydown'&&!e.repeat){if(mode==='play')pause();else if(mode==='pause')start();return}
if(mode!=='play'||spectacle&&e.type==='keydown')return
if(k===' '){e.preventDefault();if(e.type==='keydown'&&!e.repeat)ring();return}
keys[k]=e.type==='keydown'
input.x=Number(keys.d||keys.arrowright||0)-Number(keys.a||keys.arrowleft||0)
input.y=Number(keys.s||keys.arrowdown||0)-Number(keys.w||keys.arrowup||0)
}
window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKey)
function background(){if(mode==='play')pause();else save();audio?.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()})
window.addEventListener('pagehide',background)
window.addEventListener('blur',()=>{if(mode==='play')pause()})
let last=0,acc=0,lastSave=0
function frame(now){
if(mode==='play'){
let dt=clamp((now-last)*.001,0,.1)
last=now;if(showFrame(dt))acc+=dt;else acc=0
while(acc>=1/60&&mode==='play'&&!spectacle&&(p.still||hitStop<=0)){step(1/60);acc-=1/60}
if(mode==='play'){draw(dt);music();if(now-lastSave>5000){lastSave=now;save()}}
}
requestAnimationFrame(frame)
}
let offline=false
load();home();requestAnimationFrame(frame)
function knotPanel(){
const available=slots()
panel('Shipyard','Tie your lucky knots',tabs(['Boats','Knots'],1,'yard')+`<p>Golden challenges appear twice per sea. Each success permanently feeds one knot, even in defeat. Tie up to ${available} before sailing.${available===1?' Win Tide 5 for a second slot.':''}</p>`+
knots.map(([name,k,task,desc],i)=>{
let lv=knotLv(p.wishes[i]),on=p.tied.includes(i)
return `<div class="box stack ${on?'selected':''}"><div class="row">${token(k)}<div class="grow"><strong>${name}</strong><div class="micro">${lv?'Rank '+lv+'/10':'Untied'}</div></div>${lv?action('tie:'+i,on?'Untie':'Tie','mini',!on&&p.tied.length>=available):icon('lock')}</div><p>${desc}</p><div class="gold">${task}</div>${lv<10?meter((p.wishes[i]-lv*lv)/(2*lv+1))+'<span class="micro">'+p.wishes[i]+' / '+(lv+1)**2+' trials</span>':''}</div>`
}).join('')+'<p>Changes apply to your next standard voyage.</p>','home','knots',activeView==='knots')
}
