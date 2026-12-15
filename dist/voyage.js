// Three pitches, each with its own silhouette. The code is the order of landing.
const tones=['#ff7964','#68deff','#ffcf56'],marks=['▲','●','◆']
const tunes={
  RBG:['High tide','wave','A great wave sweeps foes and shots away.'],
  BGR:['Glass winter','spark','Freeze the sea, then shatter the ice.'],
  GRB:['Daybreak','sun','Carry a small burning sun for 6 seconds.'],
  RGB:['Firefly swarm','bolt','Call a volley of homing fireflies.'],
  BRG:['Safe harbour','heart','Repair 6 life and shelter for 2 seconds.'],
  GBR:['Gold rush','shell','Turn red shots to shells and ring again.']
}
const powers=[
 ['Echo Chamber','bell','Every third ring repeats three times, even while you move.'],
 ['Mirror Lake','moon','A reflection sails opposite you, matching your shots and rings.'],
 ['Thunderhead','bolt','Each reflected shot also strikes lightning. Parry to refill the bell.'],
 ['Encore','fish','Chimes return in 3s. Overlap two summons to keep both until the next sea.'],
 ['Catastrophe','sun','Each explosion has a 20% chance to explode again. Each kill starts a blast.'],
 ['Kite String','yard','Every dash leaves a row of stars. Each star fires a seeking dart, then bursts.'],
 ['Glass Choir','spark','Every third melody plays twice. All melody damage doubles.']
]
const bargains=[
 ['The Drowned Emperor','crown','Carry a second bell. Ring twice before recharging.','All healing stops for the rest of this voyage.'],
 ['The Red Seamstress','heart','Double the damage of all attacks.','Give up half your maximum life.'],
 ['The Pearl Diver','shell','Take 180 shells and an extra rare power.','Foes move 30% faster.'],
 ['The Blind Pilot','eye','Triple the power of your bell, dashes and spirits.','Your cat stops firing automatically.'],
 ['The Lantern Thief','moon','Start every remaining sea with two extra charms.','Each hit costs up to 12 shells.']
]
const curios=[
 ['Porcelain paw','The last thing left of a shop sign. It still beckons.'],
 ['Tin compass','It points to the nearest sleeping cat.'],
 ['Salt rose','Winter flowers, sealed under glass.'],
 ['A tiny oar','A mouse once sailed these seas too.'],
 ['Singing stone','It hums the lowest note in the choir.'],
 ['Empty crown','Too small for a king. Just right for a kitten.']
]
const climate=['Still water','Lantern rain','Aurora','Star squall']
const outposts=['The drowned orchard','The looking glass','The lost observatory']
const power=i=>g.v.powers.includes(i),pact=i=>g.v.deals.includes(i)
const noteIndex=b=>'RBG'.indexOf(b.note)
const readyBell=()=>g.charge>=1||!!g.v.reserve
const passageTime=()=>g.v.depth?Math.max(40,72-g.v.depth*2):120
function preparePort(p){
  p.isle??={wood:0,folk:0,levels:[0,0,0,0,0],songs:{},secrets:0,finds:[],records:0,
    core:0,stamp:0,pet:0,decor:0,trade:-1,land:0,visits:[],strange:0}
  while(p.xp.length<boats.length)p.xp.push(0)
  while(p.seals.length<boats.length)p.seals.push([])
}
function prepareVoyage(profile){
  if(g.v)return
  preparePort(profile)
  const h=profile.isle,solo=!!g.date
  g.v={depth:0,cleared:0,powers:[],deals:[],casts:[],order:'',previous:'',secret:0,
    wood:0,finds:[],visits:[],strange:0,weather:0,land:-1,events:[],waves:[],echo:[],
    sun:0,blasts:[],stars:[],show:0,mentor:profile.help&&!Object.keys(h.songs).length,
    levels:solo?[0,0,0,0,0]:h.levels.slice(),core:solo?0:h.core,stamp:solo?0:h.stamp,
    pet:solo?0:h.pet,route:solo?0:h.land,trade:solo?-1:h.trade}
  const v=g.v
  if(v.trade>=0){acceptDeal(v.trade);h.trade=-1}
  if(!solo&&v.levels[4]){
    const n=v.levels[4]*2
    g.max+=n;g.hp+=n
  }
  if(g.ship===7)gain(22)
  if(g.bossing)for(const e of g.enemies)if(e.boss)armGuardian(e,g.zone)
  if(g.time>26)v.events.push('power')
  if(g.time>71)v.events.push('deal')
  if(g.time>15)v.events.push('weather')
}
function tuneBells(first){
  const v=g.v,m=g.music
  const sequence=first?'RBG':pick(Object.keys(tunes))
  // A suspended pre-melody crossing may have already spent one or two notes.
  v.order=sequence.slice(0,3-m.bells.length)
  m.bells.forEach((b,i)=>b.note=sequence[i+v.order.length])
}
function beginSea(){
  const v=g.v
  Object.assign(v,{events:[],weather:0,replay:null,meteor:0,waves:[],blasts:[],stars:[],sun:0,mirrorSun:0,echo:[],previous:'',show:0})
  Object.assign(g.music,{harmony:null,spirit:null})
  Object.assign(v.aura,{fields:[],traces:[],copy:null,ships:0})
  if(v.land>=0){
    if(v.land===0){restore(35);g.charge=1}
    if(v.land===1)addPower()
    if(v.land===2){gain(randomCard());gain(randomCard())}
  }
  if(pact(4))for(let j=0;j<2&&available().length;j++)gain(randomCard())
}
function acceptDeal(i){
  const v=g.v
  if(pact(i))return
  v.deals.push(i)
  if(i===0)v.reserve=true
  if(i===1){g.max=Math.ceil(g.max/2);g.hp=Math.min(g.max,g.hp)}
  if(i===2){g.shells+=180;addPower()}
}
function addPower(id){
  const pool=powers.map((_,i)=>i).filter(i=>!power(i))
  if(!pool.length){if(available().length)gain(randomCard());return}
  const i=id??pick(pool)
  if(!power(i))g.v.powers.push(i)
  awaken()
  tip(powers[i][0]+' awakened',3)
}
function playTune(code,boost=1,from=g){
  const v=g.v,damage=ringDamage()*boost*(power(6)?2:1)*(1+.075*v.levels[0])
  if(code==='RBG'){
    const up=from.y>g.H/2
    v.waves.push({y:up?g.H:0,dy:up?-1:1,power:damage*1.7,hits:[]})
  }
  if(code==='BGR')for(const e of g.enemies){
    e.chill=4;e.freeze=1.6;e.shatter=(e.crack>0?e.shatter:0)+damage*1.7;e.crack=1.1
  }
  if(code==='GRB'){
    if(from===g){v.sun=6;v.heat=damage;v.flare=0}
    else{v.mirrorSun=6;v.mirrorHeat=damage;v.mirrorFlare=0}
  }
  if(code==='RGB')for(let i=0;i<14;i++)shoot(from,i*TAU/14,damage*.64,false,true)
  if(code==='BRG'){restore(6);g.inv=Math.max(g.inv,2*boost);pulse(from,172,damage,'#aefcdd')}
  if(code==='GBR'){
    g.shells+=6+Math.min(24,g.bullets.filter(b=>!b.gone).length)
    for(const b of g.bullets)burst(b,'#ffdc71',15)
    g.bullets=[];g.charge=1
  }
}
function completeTune(){
  const v=g.v,code=v.order
  if(!tunes[code])return
  v.casts.push(code)
  const reversed=v.previous===code.split('').reverse().join('')
  v.previous=code
  const boost=(g.ship===6?1.4:1)*(v.stamp===1&&g.music.gold?1.5:1)
  playTune(code,boost)
  if(power(6)&&v.casts.length%3===0)v.replay={code,t:.65,boost}
  if(v.stamp===2&&g.music.spirit.fast)g.shells+=5
  if(v.stamp===3&&g.music.gold)restore(4)
  if(reversed&&g.music.gold&&g.music.spirit.fast){
    v.secret++;v.wood+=3;v.meteor=6
    v.title='Hidden refrain · Starfall'
    sfx('secret')
  }else v.title=tunes[code][0]+(g.music.spirit.fast?' · Swift':'')
  v.show=2.45
  if(g.ship===7)lightning(5,4)
}
function reflection(){return {x:W-g.x,y:fieldY(g.H-g.y,20)}}
function extraRing(close){
  const v=g.v
  if(power(0)&&g.rings%3===0)v.echo.push(.22,.44,.66)
  if(power(1))pulse(reflection(),range(),ringDamage(),'#b19dff','bell')
  if(v.core===2)nova(g,7,base()*1.8)
  if(v.core===3&&close){restore(3);g.inv+=.6}
  if(close&&power(2))g.charge=1
  for(const e of g.enemies)if(e.boss)guardianBell(e)
}
function blast(o,r,damage){
  if(g.v.blasts.length>=24)return
  g.v.blasts.push({x:o.x,y:o.y,r,damage,t:.16})
}
function scoreStep(dt){
  const v=g.v
  v.show-=dt
  if(pact(0)&&!v.reserve&&g.charge===1){v.reserve=true;g.charge=0}
  if(v.replay&&(v.replay.t-=dt)<=0){playTune(v.replay.code,v.replay.boost);v.replay=null}
  if(v.echo.length)v.echo=v.echo.filter(t=>t>dt||(pulse(g,range(),ringDamage(),'#ffc66e','bell'),false)).map(t=>t-dt)
  for(const e of g.enemies)if(e.crack>0&&(e.crack-=dt)<=0&&!e.dead){
    hit(e,e.shatter);burst(e,'#bcfbff',70)
    for(let j=0;j<5;j++)shoot(e,j*TAU/5,e.shatter*.12)
  }
  if(v.blasts.length){
    const due=v.blasts.filter(b=>(b.t-=dt)<=0)
    v.blasts=v.blasts.filter(b=>b.t>0)
    for(let b of due)pulse(b,b.r,b.damage,'#ff9362')
  }
  if(v.stars.length)v.stars=v.stars.filter(o=>{
    if((o.t-=dt)>0)return true
    shoot(o,-PI/2,ringDamage()*.6,false,true);pulse(o,48,ringDamage()*.4,'#c8f4ff')
    return false
  })
  for(const wave of v.waves){
    wave.y+=wave.dy*720*dt
    for(const e of g.enemies)if(!e.dead&&Math.abs(e.y-wave.y)<32&&!wave.hits.includes(e.id)){
      wave.hits.push(e.id);hit(e,wave.power);if(!e.boss)e.y=fieldY(e.y+wave.dy*66,enemyMargin(e))
    }
    for(const b of g.bullets)if(Math.abs(b.y-wave.y)<24)b.gone=true
  }
  if(v.waves.length)v.waves=v.waves.filter(w=>w.y>-45&&w.y<g.H+45)
  if(v.sun>0){
    v.sun-=dt
    if((v.flare-=dt)<=0){v.flare=.45;pulse(solar(),105,v.heat*.47,'#ffbd59')}
  }
  if(v.mirrorSun>0){
    v.mirrorSun-=dt
    if((v.mirrorFlare-=dt)<=0){v.mirrorFlare=.45;pulse(solar(reflection()),105,v.mirrorHeat*.47,'#beafff')}
  }
  if(v.meteor>0&&(v.meteor-=dt)<=0)lightning(4,12)
  if(v.meteor>0&&Math.floor(v.meteor*4)!==Math.floor((v.meteor+dt)*4))lightning(2,6)
  if(v.weather===3&&Math.floor(g.time/5)!==Math.floor((g.time-dt)/5)){
    lightning(3,7);mine(g.x,g.y,51,1.65)
  }
  if(v.weather===1&&Math.floor(g.time/12)!==Math.floor((g.time-dt)/12))
    g.drops.push({x:60+rng()*280,y:fieldSample(rng(),40),kind:'chest',n:4,life:8})
}
function solar(from=g){return {x:clamp(from.x+64*Math.cos(g.clock*4),16,384),y:fieldY(from.y+64*Math.sin(g.clock*4),16)}}
function occasion(dt){
  const v=g.v
  if(g.choice||g.bossing||g.music.dash||g.trial)return
  function once(key,t){
    if(g.time<t||v.events.includes(key))return false
    v.events.push(key);return true
  }
  if(once('weather',14)){
    if(v.land>=0||v.depth||rng()<.26){
      v.weather=v.land>=0?v.land+1:1+Math.floor(rng()*3)
      tip(climate[v.weather]+' · '+['','Catch the lanterns','Double bell charge','Dodge the falling stars'][v.weather],4)
    }
  }
  if(once('power',v.depth?9:26)&&g.v.powers.length<powers.length&&(v.depth||g.zone%2===0)){
    g.choice='power';g.picks=legendaryOffer(powers.map((_,i)=>i).filter(i=>!power(i)));chooseScreen();return
  }
  if(once('deal',v.depth?29:71)&&(v.depth||g.zone%2===0)){
    const offers=bargains.map((_,i)=>i).filter(i=>!pact(i))
    if(offers.length){g.choice='deal';g.picks=[pick(offers),-1];chooseScreen();return}
  }
  if(once('wreck',v.depth?20:55)&&(v.land>=0||rng()<.28||v.depth)){
    const i=v.land>=0?3+v.land:Math.floor(rng()*3)
    g.drops.push({x:W-g.x*.65-70,y:fieldSample(.42,36),life:15,kind:'bottle',n:0,curio:i})
    tip('A bottle washed ashore · Sail close',4)
  }
}
