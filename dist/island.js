// The harbour is drawn from the player's actual buildings, population and decorations.
const sites=['Foundry','Garden','Beacon','Market','Cottage']
const places=[[84,258],[95,139],[310,126],[309,272],[204,203]]
const paintRoof=['#f26338','#ffc274','#6dd9be','#cf9aff','#ff91bd']
function villageArt(){
  const h=p.isle,l=h.levels,f=h.folk
  function house(x,y,roof,scale=1,on=true){
    return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#162037" stroke-width="2" stroke-linejoin="round">
    <path fill="#35263a" d="M-29 0v-30h57V0Z"/><path fill="#bf6240" d="M-26 -24h42v23h-42z"/>
    <path fill="${on?'#ffdf83':'#263853'}" d="M-23 -20h12v14h-12zm23 0h12v14H0z"/>
    <path d="M-17 -20v14M6 -20v14M-9 0v-18h7V0" fill="#15273d"/>
    <path d="M-36 -22Q-20 -26 -9 -43H13Q26 -26 38 -24Q30 -20 20 -21H-32Z" fill="${roof}"/>
    <path d="M-36 -22Q-29 -19 20 -21L36 -24M-12 -41H13" stroke="#ffc76a" fill="none"/>
    <path d="M-23 -22l16 -18m-4 18 8 -18m1 18 3 -18m8 18-4 -18m14 18-10 -18" stroke="#43253a" opacity=".6"/>
    <path d="M-33 0H32" stroke-width="5"/>
    ${on?'<path d="M-29 -22v7" stroke="#ffc76a"/><ellipse cx="-29" cy="-11" rx="4" ry="6" fill="#ff7138" stroke="#ffbf54"/>':''}</g>`
  }
  const pine=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="#0b2635" d="M-2 1v-9h-16l10 -14h-6l10 -13h-4L0 -51 9 -35H5L15 -22H9L19 -8H2v9Z"/><path d="M0 -48L-9 -31 -2 -34 -13 -18 -4 -21 -16 -8 -2 -14" fill="#31838a"/></g>`
  const base=(i,html)=>l[i]?html:house(...places[i],'#293546',.77,false)
  return `<div class="island"><svg viewBox="0 0 400 360" width="100%" role="img" aria-label="Your village at dusk">
    <defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0c1937"/><stop offset=".36" stop-color="#c76355"/><stop offset=".45" stop-color="#ffb852"/><stop offset=".46" stop-color="#298390"/><stop offset="1" stop-color="#082442"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#ffce66" stop-opacity=".72"/><stop offset="1" stop-color="#ffc457" stop-opacity="0"/></radialGradient></defs>
    <path fill="url(#dusk)" d="M0 0h400v360H0z"/>
    ${seq(44,i=>`<circle cx="${(i*71)%400}" cy="${(i*39)%102}" r="${i%3*.38+.45}" fill="#ffebb8"/>`)}
    <circle cx="186" cy="84" r="85" fill="url(#glow)"/><circle cx="186" cy="84" r="45" fill="#ffe1a1"/>
    <path d="M0 129L42 74 86 114 149 61 206 104 249 69 302 118 367 59 400 95V167H0Z" fill="#583855"/>
    <path d="M102 101L149 61 179 86 152 78 147 84 144 75Z" fill="#fba980"/>
    <path d="M0 81L67 132 148 106 217 125 329 84 400 115V166H0Z" fill="#233552"/>
    ${seq(30,i=>pine(i*14,159,.75+Math.sin(i*5)*.34))}
    ${seq(72,i=>`<path stroke="#80d5ce" stroke-opacity=".4" d="M${(i*139)%400} ${169+i*53%190}h${7+i%18}"/>`)}
    <path d="M27 233Q0 211 46 183Q32 119 112 113Q192 110 218 143Q314 79 355 124L373 166Q402 204 336 212Q313 255 225 250Q124 315 27 259Z" fill="#19213a" stroke="#77e0ce" stroke-width="3"/>
    <path d="M16 224Q43 192 55 158Q65 90 177 122L212 149Q345 51 371 161Q374 192 312 203Q290 248 213 231Q146 284 27 241Z" fill="#246064" stroke="#3b9692" stroke-width="5"/>
    <path d="M93 146Q163 148 204 206M84 243Q160 201 206 206Q309 196 309 123" fill="none" stroke="#d2a25a" stroke-width="9"/>
    ${seq(13,i=>pine(39+i*26,119+Math.sin(i)*18,.68+i%4*.13))}
    ${seq(Math.min(12,Math.floor(f/3)),i=>house(131+i%6*22,129+Math.floor(i/6)*22+Math.sin(i)*7,['#943e30','#ff9151','#296377'][i%3],.36))}
    ${base(1,`<ellipse cx="95" cy="131" rx="43" ry="13" fill="#61dfd4" stroke="#26444e" stroke-width="4"/>
      <path d="M65 127q14 -45 20 -52m-20 43L49 91" stroke="#251e35" stroke-width="6"/>
      ${seq(17,i=>`<circle cx="${63+Math.sin(i*7)*25}" cy="${88+16*Math.cos(i*4)}" r="${7+i%7}" fill="${['#ad4862','#fe8481','#ffbf9b'][i%3]}"/>`)}
      ${spirits.map((s,i)=>unlocked(p,i)?`<g transform="translate(${81+i*11} ${128-6*(i%2)})"><circle class="bob" r="5" fill="${s.color}" stroke="#fffbd3"/></g>`:'').join('')}`)}
    ${base(2,`<path d="M305 56L94 4 83 47Z" fill="#ffe896" opacity=".22"/><circle cx="310" cy="55" r="51" fill="url(#glow)"/>
      <path fill="#f9bb77" stroke="#221d32" stroke-width="3" d="M289 120L300 56H320L331 120Z"/>
      <path fill="#ac4537" d="M298 70H322L325 83H296ZM293 100H328L330 113H290Z"/>
      ${house(310,67,'#dd3c26',.68)}<circle cx="310" cy="56" r="8" fill="#fffbb7"/>`)}
    ${pine(350,181,1.18)+pine(30,211,1.1)+pine(148,210,.89)+pine(240,227,.71)}
    ${base(4,house(204,201,paintRoof[h.decor],1.06+l[4]*.024)+`<g transform="translate(230,162)"><circle r="10" fill="#141c30"/><path d="M-9 -3l-2 -14 10 9 11 -9 -1 14" fill="#141c30"/><path d="M-4 -3v4m8 -4v4" stroke="#ffce65" stroke-width="3"/></g>`)}
    ${base(0,`<path d="M62 240V187H76V240Z" stroke="#111e36" stroke-width="3" fill="#7c3841"/>
    ${seq(5,i=>`<circle cx="${69-4*i}" cy="${184-8*i}" r="${4+i}" fill="#ffcc9a55"/>`)}${house(84,254,'#c34236',1.1)}<circle cx="84" cy="238" r="34" fill="url(#glow)"/>`)}
    <path d="M206 226L207 303H291" stroke="#192137" stroke-width="22" fill="none"/>
    <path d="M206 226L207 303H291" stroke="#bd7842" stroke-width="16" stroke-dasharray="6 2" fill="none"/>
    ${base(3,`<g class="bob"><path d="M254 252Q303 262 361 247L342 269H278Z" fill="#b94135" stroke="#ffc670" stroke-width="3"/><path d="M309 251v-84" stroke="#192137" stroke-width="4"/>
      <path d="M314 177Q345 191 348 232L314 227Z" fill="#ffb94a" stroke="#872f35" stroke-width="2"/>${house(292,253,'#995592',.7)}</g>`)}
    ${seq(Math.min(42,f),i=>`<circle class="ember" cx="${33+(i*71)%333}" cy="${150+(i*127)%138}" r="2.2" fill="#ffdc8e" style="animation-delay:-${i*.17}s"/>`)}
    <g transform="translate(151 311) scale(.62)"><g class="bob">${boat(boats[p.ship][3],boats[p.ship][4])}</g></g>
    </svg>${sites.map((s,i)=>`<button class="pin ${l[i]?'lit':''}" data-act="place:${i}" style="left:${places[i][0]/4}%;top:${places[i][1]/3.6}%"><span>${s} ${l[i]||'+'}</span></button>`).join('')}</div>`
}
const restoration=i=>[4,6,12,9,5][i]+Math.floor(7*p.isle.levels[i]**1.8)
const totalLevel=h=>h.levels.reduce((a,b)=>a+b,0)
function returns(){
  const h=p.isle,v=g.v
  const wood=Math.floor(g.kills/48)+Math.ceil(g.music.calls/2)+g.boss*4+v.wood
  const folk=g.boss+Math.floor(g.kills/100)+Number(g.music.calls>0)
  h.wood+=wood;h.folk+=folk;h.strange+=v.strange
  h.secrets+=v.secret;h.records=Math.max(h.records,v.cleared)
  h.visits=[...new Set([...h.visits,...v.visits])]
  const fresh=v.finds.filter(i=>!h.finds.includes(i))
  h.finds=[...new Set([...h.finds,...v.finds])]
  const old=Object.keys(h.songs).length
  for(const c of v.casts)h.songs[c]=(h.songs[c]||0)+1
  const n=Object.keys(h.songs).length-old
  return [wood+' driftwood',folk+(folk===1?' villager':' villagers'),n?n+' new '+(n===1?'song':'songs'):'',fresh.length?'New keepsake':'',v.secret?'Starfall':''].filter(Boolean).join(' · ')
}
function village(){
  const h=p.isle
  const next=sites.map((_,i)=>i).filter(i=>h.levels[i]<10).sort((a,b)=>restoration(a)-restoration(b))[0]
  panel('Lantern Isle','Village · '+totalLevel(h)+'/50',`<div class="between gold"><strong>${num(h.wood)} driftwood</strong><span>${num(h.folk)} villagers</span></div>
    ${villageArt()}
    <p>${next==null?'Every lamp is lit. The village is home again.':'Tap a building to restore it. Voyages bring back villagers and driftwood, even in defeat.'}</p>
    ${next!=null?action('place:'+next,(h.levels[next]?'Upgrade ':'Restore ')+sites[next]+' · '+restoration(next)+' wood','secondary'):''}
    ${action('scores','Songbook · '+Object.keys(h.songs).length+'/6','secondary')}
    ${small('Keepsakes · '+h.finds.length+'/6')}
    ${curios.map(([a,b],i)=>h.finds.includes(i)?box(a,b,'spark'):box('Missing',i<3?'Look for bottles at sea.':'Follow the beacon to a distant shore.','lock')).join('')}
    ${box('Beyond the map','Best crossing · '+h.records+'   ·   Eclipse Moths defeated · '+h.strange,'moon')}`,'home','isle')
}
const cores=['Brass · Original sound','Bronze · +35% bell damage','Ember · Seven sparks per ring','Jade · Parry to heal 3']
const stamps=['Plain · No engraving','Flame · +50% gold melody damage','Shell · +5 shells per swift trio','Leaf · Gold trios heal 4']
const pets=['Rest · Leave the pond still','Koi · +18% spirit damage','Crane · +18% bell charge']
const benefits=['+7.5% melody damage','+0.15s spirit duration','+5% shells on far shores','+2% shells','+2 starting life']
const works=['Forge a bell from a metal and an engraving.','Give your spirits a home and choose a blessing.','Reveal a far shore at each fork, guarded by the Eclipse Moth.','Strike a pact before your next standard voyage.','Give the cat a roof of its own.']
function place(i){
  const h=p.isle,n=h.levels[i],cost=restoration(i)
  let html=`<div class="between gold"><b>${num(h.wood)} driftwood</b>${small('Level '+n+' / 10')}</div>
  <p>${works[i]} Each level grants ${benefits[i]}.</p>`
  if(n<10)html+=action('raise:'+i,(n?'Upgrade':'Restore')+' · '+cost+' wood','primary',cost>h.wood)
  if(cost>h.wood&&n<10)html+='<p>Bring back '+(cost-h.wood)+' more driftwood from voyages.</p>'
  function options(key,title,items,needs){
    return small(title)+items.map((label,k)=>{
      const locked=n<needs[k],on=k===h[key]
      return action(key+':'+k,label+(locked?' · Lv '+needs[k]:on?' ✓':''),'secondary'+(on?' chosen':''),locked)
    }).join('')
  }
  if(n){
    html+='<p class="micro">Changes apply to your next standard voyage.</p>'
    if(i===0)html+=options('core','Metal',cores,[0,1,2,4])+options('stamp','Engraving',stamps,[0,2,3,5])
    if(i===1)html+=spirits.map((s,k)=>unlocked(p,k)?box(s.name,canPartner(p,k)?'Can sail as a partner.':'Beat a guardian together.',s.icon,s.color):'').join('')+options('pet','Pond blessing',pets,[0,1,3])
    if(i===2)html+=options('land','Aim the beacon',outposts.map((s,j)=>s+(h.visits.includes(j)?' ✦':'')),[1,2,4])
    if(i===3)html+=small('One pact per departure')+bargains.map(([name,k,boon,cost],j)=>box(name,boon+' '+cost,k)+action('trade:'+j,h.trade===j?'Cancel pact':n<=j?'Unlock at level '+(j+1):'Accept for next voyage','secondary'+(h.trade===j?' chosen':''),n<=j)).join('')
    if(i===4)html+=villageArt()+options('decor','Roof glaze',['Vermilion','Honey','Sea glass','Lavender','Cherry blossom'],[0,2,3,5,8])
  }
  panel(sites[i],'Lantern Isle',html,'village','place'+i,activeView==='place'+i)
}
function villageAction(k,i){
  const h=p.isle
  if(k==='village')village()
  else if(k==='place')place(i)
  else if(k==='raise'){
    const cost=restoration(i)
    if(h.wood>=cost&&h.levels[i]<10){
      h.wood-=cost;h.levels[i]++;save();sfx('secret');place(i)
    }
  }else if(['core','stamp','decor','pet','trade','land'].includes(k)){
    h[k]=k==='trade'&&h.trade===i?-1:i;save()
    place({core:0,stamp:0,pet:1,land:2,trade:3,decor:4}[k])
  }
}
