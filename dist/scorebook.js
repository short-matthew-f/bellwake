function notation(code){
  return `<span class="notation">${seq(3,i=>{
    const k='RBG'.indexOf(code[i])
    return k<0?'<i class="rest">·</i>':`<i style="color:${tones[k]}">${marks[k]}</i>`
  })}</span>`
}
function songbook(back){
  const v=g?.v,h=p.isle
  let html=`<p>Each chime plays a note. Land on three to cast a melody and call your spirit. The order matters. Take your time or finish in 3 seconds for a stronger spirit.</p>
  <div class="center">${notation('RBG')} Red · Blue · Gold</div>`
  for(const [code,[name,k,desc]] of Object.entries(tunes)){
    const n=(h.songs[code]||0)+(v?.casts.filter(c=>c===code).length||0)
    html+=`<div class="box stack"><div class="between">${notation(code)}<strong>${n?name+' ×'+n:'Unheard'}</strong></div>
      <p>${n?desc:'Play this order to discover its effect.'}</p>${action('listen:'+Object.keys(tunes).indexOf(code),icon(k,19)+' Play notes','secondary')}</div>`
  }
  html+=h.secrets||v?.secret?box('Starfall','Swiftly reverse your previous melody through a gold shield to call down stars.','spark'):box('A lost refrain','A golden shield. A swift reflection of the last song.','moon')
  panel('Songbook','Three notes, six melodies',html,back,'songbook')
}
function stageName(){
  return g.v.depth?'Beyond '+g.v.depth:g.v.land>=0?outposts[g.v.land]:waters[g.zone][0]
}
function specialScreen(){
  const v=g.v
  if(g.choice==='chart'){showMap(true);return true}
  if(g.choice==='stop'){stopScreen();return true}
  if(g.choice==='deal'){
    const i=g.picks[0],[name,k,gift,cost]=bargains[i]
    sheet(name,'A bargain at sea',`<div class="oracle">${icon(k,56)}</div>
      <p class="letter">“${gift}”</p><div class="box stack">${small('The price')}<strong>${cost}</strong><p>Lasts until you return to port.</p></div>
      ${action('pick:'+i,'Strike a bargain','primary')}${action('pick:-1','Sail on','secondary')}`)
    return true
  }
  if(g.choice==='power'){
    sheet('Rare powers','Keep one for this voyage',g.picks.map(i=>{
      const [name,k,desc]=powers[i]
      return choiceCard(i,name,k,'#ffcf76',desc,'Rare power',legendHint('p'+i))
    }).join('')+action('build','View build','secondary'))
    return true
  }
  if(g.choice==='horizon'){
    const n=v.depth
    sheet(n?'Crossing '+n+' clear':'The last light','Victory secured',`<div class="oracle">${icon('moon',53)}</div>
      <p class="letter">The chart ends here. Somewhere in the dark, another bell is ringing.</p>
      <div class="center">${coin(g.shells)} ${small('On board')}</div>
      <p>Your win and the first ${num(v.secured)} shells are safe. Return now to keep everything. Defeat or leaving midway costs half the extra shells.</p>
      ${n>=3?'<p class="gold">The undertow shortens protection and weakens healing with every crossing from here.</p>':''}
      ${action('pick:0','Return home','primary')}
      ${choiceCard(1,'Sail beyond the map','wave','#e0b5ff','Keep your build. Gain a power or charm, raise the charm limit and face '+((n+1)%3===0?'two guardians.':'a new guardian.'),'Crossing '+(n+1)+' · '+mutations[n%4])}`)
    return true
  }
  return false
}
function melodyGuide(guide){
  const v=g.v,m=g.music,b=aimChime()
  const prefix=v.order+(b?.note||'')
  if(v.show>0&&!g.bossing)return v.title+' · '+spirits[m.id].name+(m.harmony?' ×2':'')
  if(g.bossing&&g.tipTime>0)return g.tip
  if(b?.note||v.order.length===2){
    const code=Object.keys(tunes).find(c=>c.startsWith(prefix))
    if(code&&prefix.length>=2)return tunes[code][0]+' · '+(prefix.length===3?'Lift to play':'One note left')
  }
  if(!v.mentor||v.casts.length>2)return guide
  if(!v.order.length&&readyBell())return 'Tap a chime · Try red, blue, then gold'
  if(m.wait>0&&m.wait<4)return 'Change the note order for a new spell'
  if(readyBell()&&v.order==='R')return 'Tap blue, then gold for High tide'
  return guide
}
function scorePanels(){
  const v=g.v
  return v.powers.map(i=>{const [n,k,d]=powers[i];return box(n,d,k)}).join('')+
    v.deals.map(i=>{const [n,k,d,c]=bargains[i];return box(n,d+' '+c,k,'#ff9778')}).join('')
}
function recordsForVoyage(){
  const v=g.v
  if(!v.depth)return ''
  return '<p class="gold">Beyond the map · '+v.cleared+' cleared · '+mutations[v.mutation]+'</p>'
}
