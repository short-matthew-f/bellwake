const ports={
  elite:['Raid','flag','#ff9671','The Red Fleet','Sink three shielded elites to choose a rare power.'],
  loot:['Cache','shell','#ffda86','Pearl Atoll','Find a chest of shells, timber and a charm. Choose what to take.'],
  shop:['Market','yard','#85f4dc','The Floating Market','Buy one of three charms with this voyage’s shells or collect a free redraw.'],
  curse:['Curse','moon','#e0a1ff','The Black Current','Take a rare power now. Foes gain 30% life for this sea and red whirlpools follow you.'],
  veil:['Mystery','eye','#c1b2ff','Veiled Isle','A stranger is waiting on the pier. Find out what they offer.'],
  hunt:['Hunt','crown','#ff897c','The Coral Regent','Face a roaming miniboss. Win a treasure and 55 shells before facing the guardian.'],
  rest:['Rest','heart','#9cf1aa','Quiet Cove','Heal up to 40 extra life or fortify your hull by 18 life.'],
  forge:['Forge','sun','#ffd779','Star Forge','Choose one of your charms and gain another rank.'],
  shrine:['Offering','shrine','#efb1e4','The Salt Altar','Sacrifice a charm rank for a rare power or leave with 20 shells.'],
  beacon:['Beacon','spark','#b0e7ff','Beacon','Follow the light to a hidden shore.']
}
function plotVoyage(){
  if(g.v.chart)return
  // A private stream keeps the route stable and leaves the combat seed untouched.
  const rand=dice((g.seed^0x2a38fb21)>>>0)
  function shuffle(values){
    const a=[...values],out=[]
    while(a.length)out.push(a.splice(Math.floor(rand()*a.length),1)[0])
    return out
  }
  const rows=[shuffle(['loot','elite','veil'])]
  const pool=shuffle(['shop','curse','hunt','rest','forge','shrine'])
  rows.push(pool.slice(0,3),pool.slice(3))
  rows.push(shuffle(['elite','shop','veil']),shuffle(['rest','hunt',rand()<.5?'forge':'curse']))
  const path=Array(g.zone).fill(-1)
  if(g.zone||g.time>80||g.bossing||g.choice==='route')path.push(-1)
  g.v.chart={rows,path,focus:1}
}
function lanes(row){
  const c=g.v.chart,last=c.path[row-1]
  const a=[0,1,2].filter(i=>!(last>=0&&last<3)||Math.abs(i-last)<=1)
  if(g.v.levels[2]&&row>0&&row<4)a.push(3)
  return a
}
function openFork(row){
  const c=g.v.chart
  c.row=row;c.focus=1
  g.choice='chart';g.picks=lanes(row)
  chooseScreen()
}
function resumeSea(){
  g.choice='';g.picks=[]
  g.inv=Math.max(g.inv,1)
  play()
}
function stopAt(type,options){
  g.choice='stop';g.v.chart.stop=type;g.picks=options;chooseScreen()
}
function rareReward(){
  const availablePowers=powers.map((_,i)=>i).filter(i=>!power(i))
  if(!availablePowers.length){g.shells+=90;tip('All powers learned · +90 shells',3);resumeSea();return}
  g.choice='power';g.picks=legendaryOffer(availablePowers);chooseScreen()
}
function reachPort(i){
  const v=g.v,c=v.chart,row=c.row
  if(!lanes(row).includes(i))return
  const type=i===3?'beacon':c.rows[row][i]
  c.path[row]=i;c.current=type;c.cursed=false;c.tide=7;c.pending=''
  if(row>0)enterWater(type==='beacon'?3:1,false)
  if(type==='beacon'){resumeSea();return}
  if(type==='elite'||type==='hunt'){
    c.pending=type;c.wait=2.5
    tip(ports[type][3]+' approaches',3);resumeSea();return
  }
  if(type==='curse'){
    g.danger=2;c.cursed=true;rareReward();return
  }
  if(type==='loot'){c.gift=randomCard();stopAt(type,[0,1,2]);return}
  if(type==='shop'){stopAt(type,[...sample(available(),3),-1]);return}
  if(type==='veil'){c.event=pick([0,1,2]);stopAt(type,[0,1]);return}
  if(type==='rest'){stopAt(type,[0,1]);return}
  const ranks=cards.map((_,j)=>j).filter(j=>{
    const k=stat(cards[j][2])
    return k>0&&(type==='shrine'||k<3)
  })
  stopAt(type,[...sample(ranks,4),-1])
}
function priceAtSea(i){return 14+g.zone*6+stat(cards[i][2])*4}
const visitors=[
  ['The paper crane','A folded bird holds two tails in its beak. Which one will you pull?','Red · Trade 10 life for a power','White · Gain 2 redraws'],
  ['The sleeping jade cat','Its purr makes the water ripple. A small bell hangs from its collar.','Ring it · Two charms, then an ambush','Let it sleep · Take 10 driftwood'],
  ['The wandering star','It offers to trade the gold in your hold for one last night in the sky.','Pay 30 shells for a treasure','Guide it home · Gain 20 max life']
]
function canTake(i){
  const c=g.v.chart
  if(c.stop==='shop'&&i!==-1)return g.shells>=priceAtSea(i)
  if(c.stop==='veil'&&i===0)return c.event===0?g.hp>10:c.event!==2||g.shells>=30
  if(c.stop==='rest'&&i===0)return !pact(0)&&g.hp<g.max
  return true
}
function extraTreasure(){
  const a=relics.map((_,i)=>i).filter(i=>!has(i))
  if(a.length){stopAt('treasure',sample(a,3));return}
  g.shells+=90;resumeSea()
}
function reinforce(n){g.max+=n;if(!pact(0))g.hp+=n}
function removeCharm(i){
  const k=cards[i][2]
  if(!stat(k))return
  g.stats[k]--;g.suits[Math.floor(i/5)]--
  if(k==='life'){g.max=Math.max(1,g.max-24);g.hp=Math.min(g.max,g.hp)}
  g.pairs=g.pairs.filter(j=>school(duets[j][0],2)&&school(duets[j][1],2))
}
function takeStop(i){
  if(!canTake(i))return
  const v=g.v,c=v.chart
  switch(c.stop){
    case 'treasure':takeRelic(i);break
    case 'rest':if(i===1)reinforce(18);else restore(40);break
    case 'loot':if(!i)g.shells+=65;else if(i===1)v.wood+=14;else gain(c.gift);break
    case 'shop':if(i===-1)g.redraw++;else{g.shells-=priceAtSea(i);gain(i)}break
    case 'forge':if(i===-1)g.shells+=20;else gain(i);break
    case 'shrine':
      if(i===-1)g.shells+=20
      else{removeCharm(i);rareReward();return}
      break
    case 'veil':
      if(c.event===0){
        if(!i){g.hp-=10;rareReward();return}
        g.redraw+=2
      }else if(c.event===1){
        if(!i){gain(randomCard());gain(randomCard());pack()}
        else v.wood+=10
      }else{
        if(!i){g.shells-=30;extraTreasure();return}
        reinforce(20)
      }
      break
  }
  resumeSea()
}
function islandStep(dt){
  const c=g.v.chart
  if(g.v.depth||g.bossing)return
  if(c.cursed&&(c.tide-=dt)<=0){
    c.tide=7;mine(g.x,g.y,70,1.6)
  }
  if(!c.pending||(c.wait-=dt)>0)return
  const hunt=c.pending==='hunt'
  c.pending=''
  for(let i=0;i<(hunt?1:3);i++){
    const x=hunt?200:72+128*i,y=fieldSample(g.y>g.H/2?.1:.9,68)
    spawn(hunt?3:[1,5,6][i],true,x,y)
    const e=g.enemies.at(-1)
    e.expedition=true
    if(hunt){
      e.regent=true;e.r=27;e.speed=60;e.ward=true
      e.hp=e.max=[510,2900,9500,22000,48000][g.zone]*scale()
      attack(e);impact(e,2);sfx('boss')
    }else e.ward=true
  }
  tip(hunt?'Coral Regent · Dash through its shield':'Red Fleet · Break three shields',3.5)
}
function breakCrown(e){
  e.cracked=true;e.hp=e.max*.5;e.shield=1.35
  e.ward=true;e.wardUntil=e.age+8
  e.wind=0;e.dash=0;e.freeze=0;e.cool=1.6
  impact(e,3);spread(e,15,angle(e,g),94)
  mine(g.x,g.y,62,1.8)
  g.charge=1;tip('Crown cracked · Ring to parry',2.2)
}
function regentAttack(e,n,a){
  e.cool=1.9
  if(n%3===1){e.dir=a;e.wind=.93;spread(e,7,a,86,.34)}
  else if(n%3===2){mine(g.x,g.y,69);spread(e,13,e.age,99)}
  else{for(let d of [-1,1])mine(g.x+d*72,g.y,40);spread(e,4,a,130,.29)}
}
function portReward(e){
  if(!e.expedition||g.enemies.some(o=>o.expedition&&!o.paid))return
  g.v.chart.reward=e.regent?'treasure':'power'
}
function mapEvent(){
  const c=g.v.chart
  if(g.v.depth||g.bossing||g.music.dash||g.trial)return false
  if(c.reward){
    const reward=c.reward;c.reward=''
    if(reward==='treasure'){g.shells+=55;extraTreasure()}else rareReward()
    return true
  }
  if(!g.zone&&g.time>=35&&!c.path.length){openFork(0);return true}
  return false
}
