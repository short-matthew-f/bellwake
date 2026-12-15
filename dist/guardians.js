const bossNames=[...waters.map(w=>w[1]),'The Eclipse Moth']
const lessons=[
 'Parry the Widow’s fan to stun her',
 'Dash across the golden scales',
 'Ring when the beat reaches the circle',
 'Dodge your double’s dash, then ring',
 'Ring near the Maw to free the chime',
 'Catch the moon by dashing through it'
]
const mutations=['Split shells','Racing tide','Ghost fleet','Red rain']
function armGuardian(e,role){
  e.role=role;e.recover=0;e.cool=1.1;e.beat=2;e.tail=[];e.open=0;e.lure=0
  if(role===1)for(let j=0;j<7;j++)e.tail.push({x:e.x-16*j,y:e.y+15*j,hot:0})
}
function arrive(){
  const v=g.v
  const rare=(v.land>=0&&g.zone<4)||(!g.date&&g.zone>0&&g.zone<4&&!v.depth&&rng()<.075)
  const role=v.depth?(v.depth+1+Math.floor(v.depth/6))%6:rare?5:g.zone
  const duo=v.depth&&v.depth%3===0
  for(let i=0;i<(duo?2:1);i++){
    spawn(7,false,duo?(i?295:105):200,fieldTop+85)
    const e=g.enemies.at(-1)
    armGuardian(e,(role+i*3)%6)
    if(duo){e.hp=e.max*=.68;e.offset=i*PI}
    if(!i)v.guardian=e.role
  }
  if(!g.music.dash&&(!g.music.bells.length||role===1))newTrio(true)
  guardianShow(g.enemies[0],false)
  g.inv=2;g.charge=1;v.show=0
  tip(lessons[role],4.5);sfx('boss')
}
function freeChime(e){
  const b=g.music.bells.find(b=>b.stolen===e.id)
  if(b){
    b.stolen=0;g.charge=1
    burst(b,'#ffe59c',61)
  }
  e.lure=0
}
function expose(e,fraction){
  if(e.dead||e.shield>0)return
  e.open=2.6;e.freeze=1.1
  hit(e,e.max*fraction);label(e,'Break!','#ffe46b');sfx('parry')
}
function guardianBell(e){
  if(e.dead)return
  if(e.role===2&&(e.beat<.28||e.beat>1.72)){
    e.beat=1.65
    g.bullets=[];g.charge=1
    expose(e,.14)
  }
  if(e.role===3&&e.recover>0&&dist(e,g)<range()+e.r){e.recover=0;expose(e,.15)}
  if(e.role===4&&e.lure>0&&dist(e,g)<range()+e.r){
    freeChime(e);expose(e,.16)
  }
}
function guardianDash(e,from,d,reach){
  if(e.shield>0||e.dead)return
  if(e.role===1&&d.serpent!==e.id){
    for(const seg of e.tail)if(seg.hot<=0&&lineDistance(seg,from,g)<=reach+17){
      d.serpent=e.id;seg.hot=3
      g.music.gold=true;expose(e,.15);break
    }
  }
  if(e.role===5&&e.moon&&lineDistance(e.moon,from,g)<reach+18){
    e.moon=null;e.dark=3;g.music.gold=true;expose(e,.17)
  }
}
function guardianStep(e,dt){
  e.open-=dt
  if(e.role===1){
    let follow=e
    for(const seg of e.tail){
      const a=angle(follow,seg),d=23
      seg.x=clamp(follow.x+Math.cos(a)*d,16,384);seg.y=fieldY(follow.y+Math.sin(a)*d,16)
      seg.hot-=dt;follow=seg
    }
  }
  if(e.role===2){
    const t=e.beat
    e.beat-=dt
    if(t>.55&&e.beat<=.55)sfx('ready')
    if(e.beat<=0){e.beat+=2;sfx('beat');spread(e,12,e.age,98)}
  }
  if(e.role===3){
    if(e.dash>0)e.recover=1.25
    else e.recover-=dt
    if(stat('orbit'))for(let i=0;i<stat('orbit');i++){
      const a=g.clock*2.7+i*TAU/stat('orbit')
      if(dist(g,{x:e.x+61*Math.cos(a),y:e.y+61*Math.sin(a)})<14)hurt(9)
    }
  }
  if(e.role===4&&e.lure>0&&(e.lure-=dt)<=0)freeChime(e)
  if(e.role===5){
    e.dark=(e.dark||0)-dt
    if(e.dark<=0)e.moon={x:clamp(e.x+86*Math.sin(e.age),24,376),y:fieldY(e.y+86*Math.cos(e.age),26)}
  }
}
function bossAttack(e,n,a){
  switch(e.role){
    case 0:
      if(n%2)spread(e,7,a,108,.23)
      else{spread(e,11,n*.4,69);mine(g.x,g.y,63)}
      break
    case 1:
      if(n%3){e.wind=.85;e.dir=a;spread(e,8,a,70)}
      else for(let i=0;i<7;i+=2)spread(e.tail[i],3,angle(e.tail[i],g),88,.46)
      break
    case 2:
      if(n%2)mine(g.x,g.y,70,1.8)
      else spread(e,5,a,106,.32)
      break
    case 3:
      e.wind=.88;e.dir=a
      spread(e,3+stat('multi')*2,a,112+stat('rate')*9,.26)
      if(stat('mirror')||power(1))spread({x:400-e.x,y:e.y},5,a,95,.3)
      if(n%2===0)mine(g.x,g.y,55)
      break
    case 4:{
      spread(e,13,n*.24,87)
      const b=g.music.bells.find(o=>!o.stolen)
      if(!g.music.dash&&e.lure<=0&&b){
        b.stolen=e.id;e.lure=5;g.charge=1
        effect('arc',e.x,e.y,'#ec92ff',dist(e,b),.45,'',angle(e,b))
        tip('Ring close to the Maw to free the note',3)
      }else{mine(g.x,g.y,67);spread(e,4,a,135,.28)}
      break}
    case 5:
      if(e.moon)spread(e.moon,9,-e.age,74)
      spread(e,8,e.age,104)
      if(n%2)mine(g.x,g.y,58)
      break
  }
}
function guardianFell(e){
  const v=g.v
  freeChime(e)
  if(e.role===5){v.strange++;v.wood+=8}
  if(g.enemies.some(o=>o.boss&&o!==e&&!o.paid))return false
  g.boss++
  if(g.danger===1)g.shells+=60
  if(g.clean){g.shells+=12;g.flawless++}
  if(v.land>=0&&!v.depth){
    v.finds.push(3+v.land);v.wood+=6;v.visits.push(v.land)
  }
  g.bullets=[];g.drops=[];g.enemies=[];g.shots=[];g.hazards=[];g.trail=[]
  if(g.zone===4||v.depth){
    if(!v.depth)v.secured=g.shells
    else{v.cleared++;g.shells+=100+v.depth*15}
    g.choice='horizon';g.picks=[0,1]
  }else{
    g.choice='relic'
    g.picks=sample(relics.map((_,i)=>i).filter(i=>!has(i)),3)
  }
  if(typeof presentVictory==='function')presentVictory(e)
  else chooseScreen()
  return true
}
function sailBeyond(){
  const v=g.v
  v.depth++;v.land=-1;v.mutation=(v.depth-1)%mutations.length
  g.time=0;g.bossing=false;g.clean=true;g.revived=false;g.danger=0
  g.spawn=.7;g.nextElite=10;g.cache=18;g.x=200;g.y=g.H*.58
  g.inv=2;g.charge=1;g.trial=null
  startPassage()
  restore(24);addPower()
  tip('Beyond '+v.depth+' · '+mutations[v.mutation],4)
}
function specialChoice(i){
  if(g.choice==='chart'){reachPort(i);return true}
  if(g.choice==='stop'){takeStop(i);return true}
  if(g.choice==='horizon'){
    if(i===0){finish(true);return true}
    sailBeyond()
  }else if(g.choice==='power')addPower(i)
  else if(g.choice==='deal'){
    if(i>=0){acceptDeal(i);tip('Pact · '+bargains[i][0],3)}
  }else return false
  g.choice='';g.picks=[];play();return true
}
function beyondStep(dt){
  const v=g.v
  if(!v.depth||g.bossing)return
  if(v.mutation===3&&Math.floor(g.time/2)!==Math.floor((g.time-dt)/2))mine(g.x,g.y,63)
  if(v.mutation===2&&Math.floor(g.time/4)!==Math.floor((g.time-dt)/4)){
    const o=reflection()
    spread(o,6,angle(o,g),89,.35);burst(o,'#c5bfff',35)
  }
}
