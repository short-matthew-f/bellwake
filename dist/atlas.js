function compassRose(x,y,size){
  return `<g transform="translate(${x} ${y}) scale(${size})" fill="none" stroke="#ffdb90">
  <circle r="37" stroke-dasharray="1 3"/><circle r="33"/>
  ${seq(8,j=>`<g transform="rotate(${45*j}) scale(${j%2?.65:1})"><path d="M-6 0L0 -45 6 0" fill="#0a3850"/><path d="M0 0V-45L6 0" fill="#ffce74"/></g>`)}
  <circle r="6" fill="#132334"/></g>`
}
function islandGlyph(x,y,k){
  return `<g transform="translate(${x} ${y+6})">
    <ellipse rx="41" ry="12" fill="none" stroke="#8bddd0" opacity=".6"/>
    <path d="M-36 2L-24 -8 -3 -11 25 -8 36 2 23 9 -17 10Z" fill="#65434a" stroke="#142236" stroke-width="2"/>
    <path d="M-36 0L-24 -12 0 -13 24 -12 36 0 23 6 -17 6Z" fill="${k%2?'#539883':'#3f847f'}" stroke="#f6cd86" stroke-width="2"/>
    ${[-1,1].map(d=>`<g transform="scale(${d} 1) translate(23 -5)">
      <path d="M-10 3L-1 -${k%2?23:18} 4 -10 7 -12 12 3Z" fill="#183f55"/>
      <path d="M-10 3L-1 -${k%2?23:18} 0 -8 -2 -10 -5 3" fill="#8cc7ae"/></g>`).join('')}</g>`
}
function oceanMap(c,choose){
  const row=choose?c.row:c.path.length,here=c.path[row-1],focus=choose?c.focus:-1
  const spot=(r,i)=>[64+i*120+(r%2?9:-3),380-82*r]
  let paths='',isles='',nodes=''
  for(let r=0;r<5;r++)for(let i=0;i<3;i++){
    const [x,y]=spot(r,i),[name,sign,color]=ports[c.rows[r][i]]
    const done=i===c.path[r],can=r===row&&lanes(r).includes(i),picked=can&&focus===i
    const ahead=r===row+1&&focus>=0&&Math.abs(i-focus)<2
    if(r>0)for(const j of [0,1,2])if(Math.abs(i-j)<=1){
      const [a,b]=spot(r-1,j)
      const traveled=done&&c.path[r-1]===j,live=can&&here===j||ahead&&j===focus
      paths+=`<path d="M${a} ${b}C${a+10} ${b-45} ${x-10} ${y+38} ${x} ${y}" fill="none" stroke="${traveled?'#8ef3e1':live?'#ffda8b':'#86b7be'}" stroke-width="${live||traveled?3:1.5}" opacity="${live||traveled?1:.53}" stroke-linecap="round" stroke-dasharray="${traveled?'none':'2 6'}"/>`
    }
    isles+=`<g opacity="${done||can||ahead?1:r<row?.18:.52}">${islandGlyph(x,y,r+i)}</g>`
    nodes+=`<button data-act="course:${i}" aria-label="${name}, sea ${r+1}" class="portNode ${done?'sailed':can?'open':ahead?'ahead':r<row?'past':''} ${picked?'focus':''}" style="left:${x/3.75}%;top:${y/4.56}%;--port:${color}" ${choose&&can?'':'disabled'}>
      <b>${icon(done?'check':sign,21)}</b><span>${name}</span></button>`
  }
  const rand=dice(534)
  const [bx,by]=row===0?[183,436]:here>=0&&here<=2?spot(row-1,here):[185,380-82*(row-1)]
  const vessel=boats[g.ship]
  return `<div class="ocean"><svg viewBox="0 0 375 456" preserveAspectRatio="none">
    <defs><linearGradient id="tideInk" x2=".3" y2="1"><stop stop-color="#0b203c"/><stop offset=".54" stop-color="#175469"/><stop offset="1" stop-color="#0b3448"/></linearGradient></defs>
    <rect width="375" height="456" fill="url(#tideInk)"/>
    ${seq(96,i=>`<path d="M${rand()*375} ${rand()*456}q5 4 10 0t10 0t10 0" stroke="#a4dfd8" stroke-width="1" opacity=".16" fill="none"/>`)}
    ${[-1,1].map(d=>`<g transform="translate(${d===1?0:375} 0) scale(${d} 1)">
    ${seq(5,i=>`<g transform="translate(-2 ${55+i*91+22*d})"><path d="M0 -36Q29 -4 7 33" fill="none" stroke="#71b9ae"/><path d="M0 -34L16 -3 11 12 4 27 0 26" fill="#112b3f" stroke="#4c888c"/></g>`)}</g>`).join('')}
    <g opacity=".68">${compassRose(318,419,.65)}</g>
    ${paths}${isles}
    <g transform="translate(${bx} ${by-(row===0?0:27)}) scale(.37)"><g class="bob">${boat(vessel[3],vessel[4])}</g></g>
    <rect x="5" y="5" width="365" height="446" fill="none" stroke="#ffd99d" opacity=".3" rx="12"/>
    </svg>${nodes}</div>`
}
function showMap(choose){
  const c=g.v.chart,r=c.row,i=c.focus
  const type=choose?(i===3?'beacon':c.rows[r][i]):null
  const descr=choose?ports[type]:null
  const head=choose?'Sea '+(r+1)+' · '+waters[r][0]:'Your voyage'
  const beacon=choose&&g.picks.includes(3)
  const desc=i===3?['Heal up to 35 extra life.','Gain a rare power.','Gain two charms.'][g.v.route]+' Fight the Eclipse Moth. Foes gain 24% life.':descr?.[4]
  const html=`<div class="between routeStats"><span>${icon('heart',19)} ${Math.ceil(g.hp)}/${g.max}</span>
  <span>${icon('shell',18)} ${g.shells}</span>${action(choose?'build':'pause',choose?'View build':'Back','mini')}</div>
  ${oceanMap(c,choose)}
  ${choose?`<div class="routeText">
  ${beacon?action('course:3',icon('spark',18)+' Beacon','mini beacon'+(i===3?'':' off')):''}
  <h3>${i===3?outposts[g.v.route]:descr[3]}</h3>
  <p>${desc}</p></div>
  ${action('pick:'+i,'Sail to '+descr[0],'primary')}`:'<p>Read the chart from the bottom. Follow the dotted lines to your next stop. The bright islands are within reach.</p>'}`
  screenEl.hidden=false;screenEl.className='panel course'
  screenEl.innerHTML=`<div class="atlas"><div class="centerTitle">${small(head)}<h2>${choose?'Choose a passage':'Sea chart'}</h2>
  ${choose?'<div class="micro">Tap a bright island to preview its route.</div>':''}</div>${html}</div>`
}
function stopScreen(){
  const c=g.v.chart,t=c.stop
  let title=t==='treasure'?'Regent’s hoard':ports[t][3],sub=stageName(),content=''
  if(t==='treasure')content=g.picks.map(i=>choiceCard(i,relics[i][0],relics[i][1],'#ffcc71',relics[i][2],'Treasure')).join('')
  if(t==='loot')content=choiceCard(0,'Pearl chest','shell','#ffd477','Gain 65 shells.','Treasure')+
    choiceCard(1,'Wreck timber','yard','#a2f3d6','Bring home 14 driftwood.','Village')+
    choiceCard(2,cards[c.gift][0],'spark','#ccafff',cards[c.gift][1],'Charm',legendHint('c'+c.gift))
  if(t==='shop'||t==='forge'||t==='shrine'){
    content=`<div class="center gold">${coin(g.shells)} ${t==='shop'?'Spend voyage shells':t==='forge'?'Improve one charm':'Trade one rank for a rare power'}</div>`
    if(t==='shrine')content+='<p>Active transformations stay with you. Losing a school point can end a duet.</p>'
    for(const i of g.picks)if(i!==-1){
      const [name,d,k]=cards[i],[s,sign,col]=schools[Math.floor(i/5)]
      const cost=t==='shop'?priceAtSea(i)+' shells':t==='forge'?'Upgrade':'Sacrifice'
      content+=choiceCard(i,name+' · '+stat(k)+' → '+(stat(k)+(t==='shrine'?-1:1)),sign,col,d,s+' · '+cost,t==='shrine'?'':legendHint('c'+i)).replace('<button',canTake(i)?'<button':'<button disabled')
    }
    content+=action('pick:-1',t==='shop'?'Leave with a free redraw':'Take 20 shells','secondary')
  }
  if(t==='rest')content=`<div class="oracle">${icon('heart',56)}</div><div class="center">${Math.ceil(g.hp)} / ${g.max} life</div>${action('pick:0',pact(0)?'Healing sealed':'Heal 40 life','secondary',!canTake(0))}${action('pick:1','Gain 18 max life','secondary')}`
  if(t==='veil'){
    const [name,text,a,b]=visitors[c.event];title=name
    content=`<div class="oracle">${icon(['yard','moon','spark'][c.event],56)}</div><p class="letter">${text}</p><div class="center">${Math.ceil(g.hp)} life · ${g.shells} shells</div>${action('pick:0',a,'secondary',!canTake(0))}${action('pick:1',b,'secondary')}`
  }
  sheet(title,sub,content)
}
function legendHint(part){
  const match=discoveries(part)
  if(!match.length)return ''
  return '✦ Transform · '+match.map(l=>l[1]).join(' + ')
}
function knownLegends(){
  return legends.filter(([k])=>p.legends?.includes(k)||legendary(k))
}
function collection(back){
  const ordered=[...legends].sort(([a],[b])=>Number(legendary(b))-Number(legendary(a)))
  const list=ordered.map(([key,name,sign,col,clue,desc,parts])=>{
    const live=legendary(key),found=live||p.legends?.includes(key)
    const missing=g?parts.filter(q=>!recipePart(q)):[]
    const hint=missing.length===1&&missing[0][0]!=='s'?'<div class="gold">Seek '+ingredient(missing[0])+'</div>':''
    const recipe=parts.map(q=>`<span class="${g&&recipePart(q)?'gold':''}">${ingredient(q)}</span>`).join(' + ')
    return `<div class="box stack ${live?'selected':''}"><div class="row">${token(found?sign:'lock',col)}
      <div class="grow">${small(live?'Active':found?'Discovered':'Clue '+String(legends.indexOf(legendByKey[key])+1).padStart(2,'0'))}
      <strong>${found?name:clue}</strong></div></div>
      ${found?'<div>'+recipe+'</div><p>'+desc+'</p>':g?hint+meter(1-missing.length/parts.length,col):''}</div>`
  }).join('')
  panel('Legends',knownLegends().length+' / 25 discovered','<p>Gather the right combination in one voyage. Look for ✦ Transform when choosing a power or charm. Discoveries stay in your Logbook.</p>'+list,back,'legends')
}
