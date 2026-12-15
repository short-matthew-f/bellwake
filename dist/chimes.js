// Chimes are independent of enemy lifetimes. A tap picks one directly, or
// the steering vector soft-locks a target while your thumb stays off the action.
function setupChimes(profile) {
  const legacy=!g.v
  prepareVoyage(profile)
  g.v.known??=g.date?[]:[...(profile.legends||[])]
  plotVoyage()
  if(g.music){
    awaken()
    if(legacy)tuneBells(true)
    return
  }
  const key=g.date?Number(g.date.replaceAll('-',''))%spirits.length:profile.spirit
  g.music={
    id:g.date||unlocked(profile,key)?key:0, calls:0, swift:0, reflect:0, best:null,
    bells:[], dash:null, first:null, wait:0, spirit:null, skips:0,
    lesson:profile.help&&!profile.chimesLearned, pack:8, formation:0
  }
  g.music.partner=!g.date&&profile.partner!==g.music.id&&canPartner(profile,profile.partner)?profile.partner:null
  g.trail=[];g.charge=1
  if(g.trial?.i===2)g.trial.life=18
  newTrio(true);awaken()
}
function newTrio(first=false){
  const m=g.music
  m.first=null;m.wait=0;m.gold=false
  // Alternate a triangle and a diagonal. Keep landings clear of both HUDs.
  let flip=rng()<.5
  const layout=first?[[.5,.16],[.14,.72],[.86,.72]]:
    pick([[[.13,.24],[.84,.12],[.56,.86]],[[.14,.16],[.82,.46],[.16,.84]],[[.25,.83],[.55,.13],[.86,.72]]])
  m.bells=layout.map(([u,v])=>({
    x:W*(flip?1-u:u)+(first?0:(rng()-.5)*26),
    y:fieldSample(v,38)
  }))
  tuneBells(first)
  if(!first&&g.enemies.length<42&&!g.bossing){
    // A shield carrier guards a different edge of each triangle. Choosing
    // which pair to connect is more valuable than tapping the nearest note.
    const k=Math.floor(rng()*3)
    for(let j=k;j<k+3;j++){
      const a=m.bells[j%3],b=m.bells[(j+1)%3]
      const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
      if(dist(g,mid)<=88)continue
      spawn(1,false,mid.x,mid.y)
      const w=g.enemies.at(-1)
      w.ward=true;w.sentry=true;w.speed=14;w.cool=2.25
      if(g.music.calls===1&&m.lesson)tip('Dash through a shield for 2s more spirit time',4)
      break
    }
  }
}

function startPassage(){
  const m=g.music
  g.trail=[];m.echoes=0;m.pack=8;m.formation=0;m.spirit=null;m.dash=null
  beginSea();newTrio()
}
function destinations(){
  const bells=g.music.bells.filter(b=>!b.stolen)
  return g.trial?.i===2?[g.trial,...bells]:bells
}
function tappedChime(tap,bells){
  let picked=null,r=39
  for(const b of bells){
    const d=dist(tap,b)
    if(d<r){picked=b;r=d}
  }
  return picked
}
function aimChime(tap=null){
  if(!g?.music||g.music.dash||!readyBell())return null
  const available=destinations()
  const picked=tap&&tappedChime(tap,available)
  if(picked)return picked
  const mag=len(input.x,input.y)
  if(mag<.22)return null
  let best=null,fit=.81
  for(const b of available){
    const d=dist(g,b)
    const score=(input.x*(b.x-g.x)+input.y*(b.y-g.y))/(mag*Math.max(.01,d))
    if(score>fit){best=b;fit=score}
  }
  return best
}
function dashPower(){
  return ringDamage()*(1.4+stat('net')*.84)*(g.ship===4?2:1)
}
function breakWard(e,direct=true){
  if(!e.ward)return
  e.ward=false
  if(direct&&g.music.dash){
    impact(e,1);g.music.gold=true
    g.shells+=4
    label({x:clamp(e.x+36,47,353),y:e.y+23},'+4 shells','#ffeb86')
    sfx('parry')
  }
}
function startDash(b){
  const m=g.music,pearl=b===g.trial
  if(!pearl){m.bells.splice(m.bells.indexOf(b),1);g.v.order+=b.note}
  if(!pearl&&m.first===null)m.first=g.clock
  const duration=clamp(dist(g,b)/1700,.13,.29)
  m.dash={sx:g.x,sy:g.y,x:b.x,y:b.y,age:0,duration,hits:[],pearl}
  g.inv=Math.max(g.inv,duration+.43+stat('safe')*.32)
  g.side=b.x>=g.x?1:-1
  if(!pearl)sfx('chime'+(noteIndex(b)+1))
}
function lineDistance(o,a,b){
  const x=b.x-a.x,y=b.y-a.y
  const t=clamp(((o.x-a.x)*x+(o.y-a.y)*y)/(x*x+y*y||1),0,1)
  return len(o.x-a.x-x*t,o.y-a.y-y*t)
}
function advanceDash(dt){
  const m=g.music,d=m.dash
  d.age+=dt
  const t=Math.min(1,d.age/d.duration)
  const from={x:g.x,y:g.y}
  g.x=d.sx+(d.x-d.sx)*t;g.y=d.sy+(d.y-d.sy)*t
  const reach=26+stat('net')*9
  for(const e of g.enemies){
    if(e.boss&&!e.dead)guardianDash(e,from,d,reach)
    if(e.dead||d.hits.includes(e.id)||lineDistance(e,from,g)>e.r+reach)continue
    d.hits.push(e.id);breakWard(e)
    hit(e,dashPower());e.freeze=1
    if(stat('ash'))ignite(e,dashPower()*1.2*stat('ash'))
    burst(e,'#fff2ac',27)
  }
  for(const b of g.bullets)if(!b.gone&&lineDistance(b,from,g)<reach+8){
    b.gone=true;burst(b,'#f5c877',13)
  }
  for(const drop of g.drops)if(lineDistance(drop,from,g)<80)drop.pull=true
  if(t<1)return
  if(power(5))for(let i=1;i<=6;i++)g.v.stars.push({x:d.sx+(d.x-d.sx)*i/7,y:d.sy+(d.y-d.sy)*i/7,t:.13*i})
  legendDash(d)
  m.dash=null;m.skips++;g.caught+=d.hits.length
  effect('slash',d.sx,d.sy,'#fff0ae',len(d.x-d.sx,d.y-d.sy),.44,'',Math.atan2(d.y-d.sy,d.x-d.sx))
  pulse(g,64,dashPower()*.56,'#6efff0','dash')
  if(thread(2)){restore(2);g.inv+=.12*thread(2)}
  if(stat('volt'))lightning(stat('volt'))
  if(duo(8))for(const e of g.enemies)if(dist(g,e)<185)e.freeze=1.5
  if(m.id===1)lightning(1,3)
  if(m.id===2)for(let i=-1;i<=1;i++)shoot(g,i*2.1,strength(),false,true)
  if(d.pearl){if(g.trial?.i===2)success();g.charge=1;return}
  if(m.bells.length){
    g.charge=1
    if(d.queued&&!m.bells[d.queued-1]?.stolen){ring(m.bells[d.queued-1]);return}
    if(!m.lesson||m.calls)label(g,(3-m.bells.length)+' / 3','#fff1a6')
  }else{
    if(g.ship===4)g.charge=1
    summon(g.clock-m.first)
  }
}
// Third notes draw a shoal into the arena. The two flanks arrive together,
// giving the spirit a target even after the bell has cleared the field.
function shoal(){
  if(g.bossing||g.enemies.length>=14||g.time>passageTime()-4)return
  const top=g.y>g.H/2
  const count=g.zone<2?5:7
  for(let i=0;i<count;i++){
    const x=200+(i-(count-1)/2)*42
    const row=Math.abs(x-200)*.48
    spawn(4,false,x,fieldSample(top?0:1,40+row))
    const e=g.enemies.at(-1)
    e.shoal=true;e.speed*=1.18
    e.hp=e.max*=.56
  }
}
function accompany(id){
  if(id===0){
    for(let i=0;i<7;i++)shoot(g,TAU*i/7,ringDamage()*.68,false,true)
  }else if(id===4)lightning(12,9)
  else if(id===1)lightning(5,4)
  else if(id===2){g.music.echoes=2;g.music.echoDelay=.45}
  else if(id===3){
    restore(4)
    for(let b of g.bullets)if(!b.gone)burst(b,'#ffb8cc',14)
    g.bullets=[]
  }
}
function summon(seconds){
  const m=g.music,fast=seconds<=3,id=m.id
  m.calls++;if(fast)m.swift++
  m.best=Math.min(m.best??Infinity,seconds)
  m.first=null;m.wait=power(3)?3:10.5
  if(power(3)&&m.spirit&&!m.harmony)m.harmony=m.spirit
  const duration=[6,5,8,7,8][id]+(m.gold?2:0)+.15*g.v.levels[1]
  m.spirit={x:g.x,y:g.y,a:g.x>200?Math.PI:0,time:duration,age:0,cd:0,fast}
  if(m.harmony){m.spirit.time=m.harmony.time=9999;m.harmony.a+=PI}
  shoal()
  completeTune();legendSummon(g.v.order)
  if(m.gold&&m.partner!==null)accompany(m.partner)
  if(school(3))restore(6)
  if(id===3)restore(5)
  for(const d of g.drops)if(d.kind!=='bottle')d.pull=true
  g.shells+=fast?8:3
  effect('ring',g.x,g.y,spirits[id].color,224,.62)
  sfx('summon')
  if(fast)label(g,'Swift!  +8','#ffe18d')
  const name=m.gold&&m.partner!==null?spirits[id].name+' + '+spirits[m.partner].name:(m.gold?'Golden ':'')+spirits[id].name
  tip(name+(fast?' · +50% power':' · Summoned!'),2.4)
}
function twin(i){
  const a=g.clock*1.9+i*Math.PI
  return {x:clamp(g.x+48*Math.cos(a),16,384),y:fieldY(g.y+36*Math.sin(a),18)}
}
function petal(i){
  const a=g.clock*2.7+TAU*i/6,r=78+14*Math.sin(g.clock*3+i)
  return {x:g.x+r*Math.cos(a),y:g.y+r*Math.sin(a)}
}
function spiritStep(dt){
  const m=g.music,s=m.spirit
  if(!s)return
  s.time-=dt;s.cd-=dt;s.age+=dt
  if(s.time<=0){m.spirit=null;return}
  const power=ringDamage()*(s.fast?1.5:1)*.76*(g.v.pet===1?1.18:1)
  if(m.id===4){
    s.x=200+158*Math.sin(s.age*1.3);s.y=fieldSample(.24+.11*Math.cos(s.age*1.5),25)
    if(s.cd<=0){s.cd=.35;for(let i=-1;i<=1;i++)shoot(s,PI/2+.28*i,power*.6,false,true)}
    for(const b of g.bullets)if(!b.gone){
      if(legendary('tide')&&dist(s,b)<175){
        b.x+=(s.x-b.x)*dt*4;b.y+=(s.y-b.y)*dt*4
      }
      if(dist(s,b)<76){
        b.gone=true
        if(legendary('tide'))for(let i=-1;i<=1;i++)shoot(s,PI/2+i*.6,power,false,true)
      }
    }
  }
  if(m.id===0){
    // Smooth pursuit. Sweep past a target before turning back for another bite.
    const enemy=nearest(s)
    const target=enemy||{x:200+138*Math.cos(s.age*2.4),y:fieldSample(.5+.34*Math.sin(s.age*2.4),52)}
    const turn=angle(s,target)-s.a
    s.a+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-dt*9,dt*9)
    s.x=clamp(s.x+Math.cos(s.a)*362*dt,5,395)
    s.y=fieldY(s.y+Math.sin(s.a)*362*dt,10)
    for(const b of g.bullets)if(!b.gone&&dist(s,b)<38){b.gone=true;burst(b,'#ffd870',12)}
    if(s.cd<=0&&enemy&&dist(s,enemy)<enemy.r+37+g.v.aura.size){
      pulse(s,66+g.v.aura.size,power*(1.2+.065*g.v.aura.size),'#ffb560');spiritFeast(s,enemy);s.cd=.38;sfx('bite')
    }
  }else if(m.id===1&&s.cd<=0){
    const enemy=nearest(g)
    if(enemy){
      effect('arc',enemy.x,enemy.y,'#98faff',240,.25,'',-1.57)
      hit(enemy,power);arc(enemy,power*.68,legendary('roll'));sfx('bite')
      s.cd=.38
    }
  }else if(m.id===3){
    for(let i=0;i<6;i++){
      const o=petal(i)
      for(const b of g.bullets)if(!b.gone&&dist(o,b)<22){b.gone=true;burst(b,'#ffc1d3',15)}
      if(s.cd<=0&&nearest(o,[],40)){pulse(o,81,power*1.35,'#ffb0cd');s.cd=.32}
    }
  }
}
function chimeStep(dt){
  const m=g.music
  if(m.wait>0&&(m.wait-=dt)<=0)newTrio()
  if(m.echoes>0&&(m.echoDelay-=dt)<=0){
    m.echoes--;m.echoDelay=.45
    pulse(g,1200,dashPower()*.56,'#dcabff','dash')
  }
  spiritStep(dt)
  if(m.harmony){
    const lead=m.spirit;m.spirit=m.harmony
    spiritStep(dt);m.harmony=m.spirit;m.spirit=lead
  }
}
function pack(){
  // The formation leader carries a shield.
  const m=g.music,k=m.formation++%3
  const count=4+Math.min(3,g.zone),side=rng()<.5?-1:1
  let y=fieldSample(.25+rng()*.5,90)
  for(let i=0;i<count;i++){
    const u=i/(count-1),lead=i===Math.floor(count/2)
    if(k===0)spawn(lead?1:0,false,40+320*u,fieldSample(side<0?0:1,30+Math.abs(u-.5)*86))
    if(k===1)spawn(lead?5:2,false,side<0?12:388,y+(u-.5)*188)
    if(k===2)spawn(lead?6:4,false,i%2?12:388,fieldSample(.12+.76*u,44))
    const e=g.enemies.at(-1)
    if(dist(e,g)<105)e.y=fieldSample(g.y<g.H/2?.91:.09,45)
    if(lead||g.zone>=2&&(i===0||i===count-1)){e.ward=true;e.cool=1.3}
  }
  m.pack+=15+rng()*5
}
