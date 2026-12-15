// A recipe can ask for a lead, rare power, school rank or specific charm.
// The same predicates drive unlocks, draft previews and the collection.
const legends=[
 ['hunger','The Hungry Sun','fish','#ffad65','A golden mouth waits for the last explosion.','Your koi grows with every kill it makes. After 12, it can swallow a guardian below 20% life.',['s0','p4']],
 ['fleet','Ghost Armada','moon','#dbb2ff','Let the twins look into still water.','Each twin calls a reflection that splits again. Up to eight ghost ships fire with you.',['s2','p1']],
 ['roll','Rolling Thunder','bolt','#98edff','A drum needs a hall that answers.','Your storm races through every foe in reach, striking each once.',['s1','p0']],
 ['spring','Eternal Spring','leaf','#93f9af','Give the flower a full grove.','Excess healing plants an expanding field of damaging flowers.',['s3','g36']],
 ['tide','Star Shepherd','spark','#debaff','The highest swimmer follows a string of lights.','Your whale pulls shots into its wake and hurls a fan of stars at foes.',['s4','p5']],
 ['after','Afterimage','yard','#8efdea','A kite dodges twice into deep dusk.','A ghost repeats each dash half a second later.',['p5','g47','r24']],
 ['kiln','Sun Furnace','sun','#ff9970','Twin red horizons echo at dawn.','Every third ring leaves a furnace at its origin for four seconds.',['p0','g07','r1']],
 ['snow','Snow Lanterns','wave','#8aefff','The choir sings of two snow globes.','Melodies trap nearby shots in ice and launch them back as darts.',['p6','g17','r8']],
 ['shield','Storm Shell','ring','#fbd375','Thunder hides under two lotus shells.','Parry to grow one shell that cancels the next hit.',['p2','g37','r18']],
 ['twin','Double Exposure','moon','#c89aff','A mirror holds a double afterglow.','Your reflection casts a second, smaller copy of every melody.',['p1','g57','r26']],
 ['wild','Wild Chorus','bell','#ffe38b','Two balls of lightning demand an encore.','Each summon charges the next three volleys with lightning.',['p3','g27','r12']],
 ['fire','Fireworks','sun','#ff9d75','Two black mirrors shatter in the blast.','Exploding kills scatter a ring of burning sparks.',['p4','g47','r23']],
 ['pool','Moonwell','heart','#86efce','Two cups of moss tea beside still water.','Each reflected ring draws in pickups and heals you for 3.',['p1','g37','r16']],
 ['frost','Hail Choir','spark','#9aeeff','Ice needles follow a winter star into deep cold.','Your orbiting shards fire freezing needles every second.',['r6','c7','g17']],
 ['comet','Comet Tail','sun','#ffc26e','A meteor falls into an ashen tide at dawn.','Each dash drops a meteor on its landing place.',['r2','c4','g07']],
 ['prism','Prism Fang','moon','#f4b0fc','A velvet fang splits the sky under a dark moon.','Critical shots refract into three piercing rays.',['r21','c10','g47']],
 ['thorn','Briar Crown','leaf','#a8f29f','A lily hides among thorns in the grove.','Taking damage releases eight seeking seeds and restores 5 life.',['r15','c19','g37']],
 ['wind','Gale Force','wave','#86f9ff','A squall carries a song on the wind through the storm.','Moving at full speed builds a shockwave every two seconds.',['r14','c28','g27']],
 ['peal','The Long Note','bell','#ffcd8c','A long chime lingers in the afterglow.','Ring to push foes away and detonate a second, wider blast.',['r25','c26','g57']],
 ['nova','Supernova','sun','#ffaf74','A catastrophe meets a sky full of thunder.','Parrying collapses the volley into a supernova that ignites the sea.',['p4','p2','r0']],
 ['aurora','Aurora','wave','#84f3c2','A frosted ink drawing waits for a second performance.','Summoning slows incoming shots for four seconds and chills all foes.',['p3','r5','g18']],
 ['mint','Goldsmith','shell','#ffdc71','A silk ribbon ties the glass choir to a lucky charm.','Swift trios forge an extra 12 shells and scatter golden darts.',['p6','r17','r24']],
 ['needle','Eye of the Storm','eye','#ffed98','A cat watches lightning flash under a thunderhead.','Reflected shots pierce every foe they touch and strike for triple damage.',['p2','r20','r13']],
 ['chorus','Last Chorus','crown','#ffbff4','When the choir echoes, strike the highest note.','A gold trio immediately calls a fresh set of chimes.',['p6','p0','r29']],
 ['threads','Silk Road','yard','#b4ecff','A kite catches an undertow where two fleets meet.','Dash to send a line of seeking shots back along your path.',['p5','r27','r22']]
]
const legendByKey=Object.fromEntries(legends.map(l=>[l[0],l]))
function legendary(key){return !!g?.v?.aura?.active[key]}
function recipePart(part,extra=''){
  const k=part[0],n=+part.slice(1)
  if(k==='s')return g.music.id===n
  if(k==='p')return power(n)||extra===part
  if(k==='c'||k==='r')return stat(cards[n][2])+Number(extra==='c'+n)>=(k==='r'?2:1)
  const schoolIndex=+part[1]
  return g.suits[schoolIndex]+Number(extra[0]==='c'&&Math.floor(+extra.slice(1)/5)===schoolIndex)>=+part[2]
}
function ingredient(part){
  const n=+part.slice(1)
  switch(part[0]){
    case 's':return spirits[n].name
    case 'p':return powers[n][0]
    case 'c':return cards[n][0]
    case 'r':return cards[n][0]+' ×2'
    case 'g':return schools[+part[1]][0]+' ×'+part[2]
  }
}
function discoveries(extra=''){
  return legends.filter(([key,,,,,,parts])=>!legendary(key)&&parts.every(q=>recipePart(q,extra)))
}
function awaken(){
  if(!g?.music||!g.v)return
  const a=g.v.aura??={active:{},fields:[],traces:[],queue:[],size:0,ships:0,shell:false,
    needle:0,run:0,thunder:0,frost:0,repeat:0,rays:0,fire:0}
  for(const [key] of discoveries()){
    a.active[key]=true
    a.queue.push(key)
  }
}
function legendaryOffer(pool){
  const first=!g.v.powers.length
  const ready=pool.filter(i=>discoveries('p'+i).some(([key])=>!g.v.known.includes(key)))
  const picks=sample(pool,3)
  if(first&&ready.length&&!picks.some(i=>ready.includes(i)))picks[1]=pick(ready)
  return picks
}
function legendField(o,r,power,color,life,flower=false){
  const a=g.v.aura
  if(a.fields.length>=6)a.fields.shift()
  a.fields.push({x:o.x,y:o.y,r,power,color,life,left:life,tick:0,flower})
}
function spiritFeast(s,enemy){
  const a=g.v.aura
  if(!legendary('hunger'))return
  if(enemy.boss&&a.size>=12&&enemy.shield<=0&&enemy.hp<=enemy.max*.2){
    enemy.dead=true;enemy.hp=0
    label(enemy,'Devoured!','#ffdc87');impact(enemy,3)
  }
  if(enemy.dead){
    a.size=Math.min(24,a.size+1)
    burst(s,'#ffcb66',45)
  }
}
function legendDash(d){
  const a=g.v.aura
  if(legendary('after')){
    a.traces.push({x:d.x,y:d.y,sx:d.sx,sy:d.sy,t:.5})
  }
  if(legendary('comet')){
    effect('arc',g.x,g.y,'#ff8a50',225,.27,'',-1.85)
    pulse(g,118,base()*9,'#ff9761')
  }
  if(legendary('threads'))for(let j=0;j<7;j++){
    const k=j/7
    shoot({x:g.x+(d.sx-g.x)*k,y:g.y+(d.sy-g.y)*k},Math.atan2(d.sy-g.y,d.sx-g.x),strength()*2,false,true)
  }
}
function legendRing(close){
  const a=g.v.aura
  if(legendary('shield')&&close)a.shell=true
  if(legendary('pool')){restore(3);for(const d of g.drops)d.pull=true}
  if(legendary('kiln')&&g.rings%3===0)legendField(g,105,base()*3,'#ff9048',4)
  if(legendary('peal')){
    for(const e of g.enemies)if(!e.boss&&dist(e,g)<165){
      const rad=angle(g,e)
      e.x=clamp(e.x+55*Math.cos(rad),12,388)
      e.y=fieldY(e.y+55*Math.sin(rad),18)
    }
    a.traces.push({x:g.x,y:g.y,t:.4})
  }
  if(close&&legendary('nova')){
    pulse(g,1200,ringDamage()*1.2,'#ff9457')
    for(const e of g.enemies)if(!e.dead)ignite(e,ringDamage()*2)
    impact(g,2)
  }
}
function legendSummon(code){
  const a=g.v.aura,m=g.music
  if(legendary('twin'))a.copy={code,t:.36}
  if(legendary('wild'))a.thunder=3
  if(legendary('aurora')){
    a.frost=4
    for(const e of g.enemies)e.chill=4
  }
  if(legendary('snow')){
    for(const b of g.bullets)if(!b.gone&&dist(g,b)<265){
      b.gone=true;shoot(b,b.a+PI,base()*5,false,true)
      burst(b,'#adfaff',15)
    }
  }
  if(legendary('mint')&&m.spirit.fast){
    g.shells+=12
    for(let i=0;i<10;i++)shoot(g,i*TAU/10,base()*1.5,true,true)
  }
  if(legendary('chorus')&&m.gold){m.wait=.4;g.charge=1}
}
function armada(i){
  const a=g.clock*1.22+TAU*i/Math.max(1,g.v.aura.ships)
  return {x:clamp(g.x+88*Math.cos(a),19,381),y:fieldY(g.y+65*Math.sin(a),19)}
}
function legendVolley(target){
  const a=g.v.aura
  if(a.thunder>0){lightning(3,5);a.thunder--}
  if(legendary('fleet')&&g.music.spirit){
    a.ships=Math.min(8,(a.ships||1)*2)
    for(let j=0;j<a.ships;j++){
      const o=armada(j)
      shoot(o,angle(o,target),strength()*.72,false,true)
    }
  }
}
function legendStep(dt){
  const a=g.v.aura
  a.frost-=dt;a.rays-=dt;a.fire-=dt
  if(!g.music.spirit)a.ships=0
  if(a.copy&&(a.copy.t-=dt)<=0){playTune(a.copy.code,.65,reflection());a.copy=null}
  if(a.traces.length)a.traces=a.traces.filter(o=>{
    if((o.t-=dt)>0)return true
    if(o.sx===undefined)pulse(o,range()*1.5,ringDamage()*.75,'#ffb9dc')
    else{
      const from={x:o.sx,y:o.sy}
      effect('slash',from.x,from.y,'#caafff',dist(o,from),.47,'',angle(from,o))
      for(const e of g.enemies)if(lineDistance(e,from,o)<e.r+36)hit(e,dashPower())
    }
    return false
  })
  if(a.fields.length)a.fields=a.fields.filter(f=>{
    f.left-=dt
    if((f.tick-=dt)<=0){
      f.tick=.52
      const radius=f.r*Math.min(1,.32+1-f.left/f.life)
      pulse(f,radius,f.power,f.color)
    }
    return f.left>0
  })
  if(legendary('frost')&&(a.needle-=dt)<=0){
    a.needle=1
    for(let i=0;i<stat('orbit');i++){
      const angle=g.clock*2.7+TAU*i/stat('orbit')
      const shot=shoot({x:g.x+61*Math.cos(angle),y:g.y+61*Math.sin(angle)},angle,base()*3,false,true)
      if(shot)shot.ice=true
    }
  }
  if(legendary('wind')&&len(input.x,input.y)>.86&&(a.run+=dt)>=2){
    a.run=0;pulse(g,195,ringDamage(),'#88fcff')
    for(const b of g.bullets)if(dist(g,b)<195)b.gone=true
  }
}
function prismAttack(o,rad){
  const a=g.v.aura
  if(!legendary('prism')||a.rays>0)return
  a.rays=.21
  for(let i=-1;i<=1;i++){
    const angle=rad+i*.75,to={x:o.x+300*Math.cos(angle),y:o.y+300*Math.sin(angle)}
    effect('slash',o.x,o.y,'#deb6ff',300,.26,'',angle)
    for(const e of g.enemies)if(lineDistance(e,o,to)<e.r+6)hit(e,base()*2.5)
  }
}
