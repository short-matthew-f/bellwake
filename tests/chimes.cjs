// Run with node --test tests/chimes.cjs. Use the same classic scripts as the PWA.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const source=['art','data','game','chimes','voyage','guardians','legends','routes','flourish'].map(name=>
  fs.readFileSync(path.join(__dirname,'../dist',name+'.js'),'utf8')
).join('\n')
function voyage(check){
  vm.runInNewContext(source+'\n'+`
    let p=blank()
    startGame(p,false,840)
    mode='play'
    function frames(n){for(let k=0;k<n;k++)step(1/60)}
    ;(${check})()
  `,{assert,sfx(){},matchMedia:()=>({matches:false})})
}
test('a queued tap survives saving in midair and awards one shield break',()=>voyage(()=>{
  ring(g.music.bells[0])
  ring(g.music.bells[0])
  frames(3)
  g=JSON.parse(JSON.stringify(g))
  setupChimes(p)
  frames(36)
  assert.equal(g.music.skips,2)
  assert.equal(g.music.gold,true)
  assert.equal(g.charge,1)
  ring(g.music.bells[0])
  frames(20)
  assert.equal(g.music.swift,1)
  assert.equal(g.music.calls,1)
  assert.ok(g.music.spirit.time>7)
  assert.equal(g.music.bells.length,0)
  assert.ok(g.charge<1)
}))
test('ordinary bell parries the volley in place and leaves the trio intact',()=>voyage(()=>{
  pellet({x:g.x+30,y:g.y},PI)
  pellet({x:g.x+85,y:g.y},PI)
  ring()
  assert.equal(g.perfect,1)
  assert.equal(g.music.reflect,2)
  assert.equal(g.shots.filter(b=>b.crit&&b.seek).length,2)
  assert.equal(g.music.bells.length,3)
  assert.equal(g.music.dash,null)
}))
test('returning player keeps progress and can dash to the pearl without using a note',()=>voyage(()=>{
  delete g.music
  g.caught=37;g.hp=72;g.enemies=[]
  trialStart(2)
  setupChimes(p)
  assert.equal(g.caught,37)
  assert.equal(g.hp,72)
  ring(g.trial)
  frames(21)
  assert.equal(g.music.bells.length,3)
  assert.equal(g.wishes[2],1)
  assert.equal(g.charge,1)
}))
test('only a mastered spirit can accompany another and dailies stay solo',()=>voyage(()=>{
  p.songs={calls:3,masters:[]}
  p.spirit=1;p.partner=0
  startGame(p,false,840)
  assert.equal(g.music.partner,null)
  p.songs.masters.push(0)
  startGame(p,false,840)
  assert.equal(g.music.partner,0)
  startGame(p,true,840)
  assert.equal(g.music.partner,null)
}))

test('every note order creates its own effect and the swift golden reverse unlocks Starfall',()=>voyage(()=>{
  for(const code of Object.keys(tunes)){
    startGame(p,false,840);g.hp=45
    for(const note of code){
      ring(g.music.bells.find(b=>b.note===note))
      frames(20)
    }
    assert.equal(g.v.casts[0],code)
    assert.equal(g.music.calls,1)
    if(code==='RBG')assert.ok(g.v.waves.length)
    if(code==='BGR')assert.ok(g.enemies.some(e=>e.crack>0))
    if(code==='GRB')assert.ok(g.v.sun>5)
    if(code==='RGB')assert.ok(g.shots.some(b=>b.seek))
    if(code==='BRG')assert.ok(g.hp>=51)
    if(code==='GBR')assert.equal(g.charge,1)
    g.v.order=code.split('').reverse().join('')
    g.music.gold=true;completeTune()
    assert.equal(g.v.secret,1)
  }
}))
test('emperor pact stores two rings but prevents healing, including at a passage',()=>voyage(()=>{
  acceptDeal(0);g.hp=19
  ring();assert.ok(readyBell())
  ring();assert.ok(!readyBell())
  restore(50);gain(15);assert.equal(g.hp,19)
  g.picks=[0,1,2];g.choice='route'
  globalThis.play=()=>{}
  choose(0)
  assert.equal(g.hp,19)
}))
test('Encore overlaps two spirits and a new sea clears the harmony',()=>voyage(()=>{
  addPower(3)
  g.v.order='GRB';summon(2)
  g.v.order='RBG';summon(2)
  assert.ok(g.music.harmony)
  startPassage()
  assert.equal(g.music.harmony,null)
  assert.equal(g.music.spirit,null)
}))
test('guardian counters expose the target and the angler returns the stolen chime',()=>voyage(()=>{
  for(let role=0;role<6;role++){
    startGame(p,false,840)
    g.time=120;waves(1/60)
    const e=g.enemies[0]
    armGuardian(e,role);e.open=0
    if(role===0){pellet({x:g.x+30,y:g.y},0);ring()}
    if(role===1)guardianDash(e,e.tail[2],{},28)
    if(role===2){e.beat=.1;ring()}
    if(role===3){e.recover=.8;e.x=g.x;e.y=g.y;ring()}
    if(role===4){
      bossAttack(e,1,0)
      assert.equal(destinations().length,2)
      e.x=g.x;e.y=g.y;ring()
      assert.equal(destinations().length,3)
    }
    if(role===5){guardianStep(e,.01);guardianDash(e,e.moon,{},28)}
    assert.ok(e.open>0,'role '+role)
  }
}))
test('the fifth guardian secures a win, every third crossing needs both guardians',()=>voyage(()=>{
  globalThis.chooseScreen=()=>{mode='choose'}
  globalThis.play=()=>{mode='play'}
  g.zone=4;g.boss=4;g.time=120;waves(1/60)
  g.enemies[0].dead=true;harvest()
  assert.equal(g.choice,'horizon')
  const bank=g.v.secured
  for(let n=1;n<=3;n++){
    choose(1)
    g.time=passageTime();waves(1/60)
    assert.equal(g.enemies.length,n===3?2:1)
    g.enemies[0].dead=true;harvest()
    if(n===3){
      assert.equal(g.choice,'')
      g.enemies[0].dead=true;harvest()
    }
    assert.equal(g.choice,'horizon')
    assert.equal(g.v.cleared,n)
    assert.equal(g.v.secured,bank)
  }
}))
test('daily challenge ignores village upgrades and leaves purchased pact untouched',()=>voyage(()=>{
  p.isle.levels.fill(5);p.isle.core=1;p.isle.trade=3
  startGame(p,true,840)
  assert.equal(g.v.core,0);assert.equal(g.v.levels[0],0);assert.equal(g.v.deals.length,0)
  assert.equal(p.isle.trade,3)
  startGame(p,false,840)
  assert.equal(g.v.core,1);assert.ok(pact(3));assert.equal(p.isle.trade,-1)
}))
test('all 25 recipes can be drafted, previewed and resumed without a second unlock',()=>voyage(()=>{
  assert.equal(new Set(legends.map(l=>l[0])).size,25)
  for(const [key,,,,,,parts] of legends){
    startGame(p,false,840)
    const picks=[]
    for(const part of parts){
      assert.ok(ingredient(part))
      const id=+part.slice(1)
      if(part[0]==='s')g.music.id=id
      if(part[0]==='p')picks.push(part)
      if(part[0]==='r')picks.push('c'+id,'c'+id)
      if(part[0]==='c')picks.push(part)
    }
    for(const part of parts)if(part[0]==='g'){
      const suit=+part[1],have=picks.filter(q=>q[0]==='c'&&Math.floor(+q.slice(1)/5)===suit).length
      for(let j=have;j<+part[2];j++){
        const id=cards.findIndex((_,i)=>Math.floor(i/5)===suit&&picks.filter(q=>q==='c'+i).length<3)
        assert.ok(id>=0);picks.push('c'+id)
      }
    }
    const draft=part=>part[0]==='p'?addPower(+part.slice(1)):gain(+part.slice(1))
    const last=picks.pop()
    picks.forEach(draft)
    assert.equal(legendary(key),false,key)
    assert.ok(discoveries(last).some(l=>l[0]===key),key)
    draft(last)
    g=JSON.parse(JSON.stringify(g));setupChimes(p)
    assert.ok(legendary(key),key)
    assert.equal(g.v.aura.queue.filter(k=>k===key).length,1)
  }
}))
test('the koi needs twelve meals, a broken shield and a weakened guardian',()=>voyage(()=>{
  addPower(4)
  const boss={boss:true,max:1000,hp:199,shield:0}
  for(let i=0;i<11;i++)spiritFeast(g,{dead:true})
  spiritFeast(g,boss);assert.ok(!boss.dead)
  spiritFeast(g,{dead:true})
  boss.shield=1;spiritFeast(g,boss);assert.ok(!boss.dead)
  boss.shield=0;boss.hp=201;spiritFeast(g,boss);assert.ok(!boss.dead)
  boss.hp=199;spiritFeast(g,boss);assert.ok(boss.dead)
}))
test('the fleet doubles up to eight, rolling thunder chains, excess healing blooms',()=>voyage(()=>{
  g.music.id=2;addPower(1);g.music.spirit={time:1}
  for(const n of [2,4,8,8]){
    legendVolley(g.enemies[0]);assert.equal(g.v.aura.ships,n)
  }
  g.music.spirit=null;legendStep(.1);assert.equal(g.v.aura.ships,0)
  startGame(p,false,840);g.music.id=1;addPower(0)
  g.enemies=[]
  for(let i=0;i<8;i++)spawn(0,false,50+i*40,360)
  g.v.order='GRB';summon(2);g.music.spirit.cd=0;spiritStep(.01)
  assert.ok(g.enemies.every(e=>e.dead))
  startGame(p,false,840);g.music.id=3
  for(const i of [15,16,17,18,19,16])gain(i)
  g.hp-=10;restore(4);assert.equal(g.v.aura.fields.length,0)
  restore(4);assert.ok(g.v.aura.fields[0].flower)
  spawn(0,false,g.x,g.y);legendStep(.1)
  assert.ok(g.enemies.at(-1).dead)
}))
test('chart preserves a chosen lane and keeps daily navigation independent of progress',()=>voyage(()=>{
  globalThis.chooseScreen=()=>{mode='choose'}
  globalThis.play=()=>{mode='play'}
  g.time=34.9;assert.ok(!mapEvent())
  g.time=35;assert.ok(mapEvent());assert.equal(g.choice,'chart')
  g.v.chart.rows[0][0]='loot';choose(0);choose(0)
  const snapshot=JSON.stringify(g.v.chart)
  g=JSON.parse(JSON.stringify(g));setupChimes(p)
  assert.equal(JSON.stringify(g.v.chart),snapshot)
  assert.equal(lanes(1).join(','),'0,1')
  openFork(1);choose(2);assert.equal(g.zone,0)
  assert.equal(g.choice,'chart')
  startGame(p,true,840)
  const seed=g.seed,rows=JSON.stringify(g.v.chart.rows)
  delete g.v.chart;plotVoyage();assert.equal(g.seed,seed)
  p.legends=legends.map(l=>l[0]);p.isle.levels[2]=2
  startGame(p,true,840)
  assert.equal(JSON.stringify(g.v.chart.rows),rows)
  assert.equal(g.v.known.length,0)
  assert.equal(lanes(1).length,3)
}))
test('market charges once, altar removes one rank, curse lasts one sea',()=>voyage(()=>{
  globalThis.chooseScreen=()=>{mode='choose'}
  globalThis.play=()=>{mode='play'}
  function visit(type,row){
    g.v.chart.rows[row][1]=type;openFork(row);choose(1)
  }
  visit('shop',0)
  const i=g.picks[0]
  choose(i);assert.equal(g.choice,'stop')
  g.shells=priceAtSea(i);choose(i);choose(i)
  assert.equal(g.shells,0);assert.equal(stat(cards[i][2]),1)
  visit('forge',1);choose(i);assert.equal(stat(cards[i][2]),2)
  visit('shrine',2);choose(i);assert.equal(stat(cards[i][2]),1)
  assert.equal(g.choice,'power');choose(g.picks[0])
  visit('curse',3);choose(g.picks[0]);islandStep(7.1)
  assert.equal(g.danger,2);assert.equal(g.hazards.length,1)
  visit('rest',4);choose(1);assert.equal(g.danger,0);assert.ok(!g.v.chart.cursed)
}))
test('raids and hunts award their prize only after the last opponent falls',()=>voyage(()=>{
  globalThis.chooseScreen=()=>{mode='choose'}
  globalThis.play=()=>{mode='play'}
  for(const type of ['elite','hunt']){
    startGame(p,false,840);g.v.chart.rows[0][1]=type;openFork(0);choose(1)
    islandStep(3)
    const party=g.enemies.filter(e=>e.expedition)
    assert.equal(party.length,type==='hunt'?1:3)
    const last=party.pop()
    for(const e of party)e.dead=true
    harvest();assert.ok(!mapEvent())
    if(type==='hunt'){
      assert.ok(last.regent&&last.wind>0&&last.ward)
      breakWard(last,false);hit(last,last.max)
      assert.ok(last.cracked&&last.ward&&!last.dead)
      assert.equal(last.hp,last.max/2)
      assert.equal(g.charge,1)
    }
    last.dead=true;harvest()
    assert.ok(mapEvent())
    if(type==='hunt'){assert.equal(g.v.chart.stop,'treasure');assert.ok(g.shells>=55)}
    else assert.equal(g.choice,'power')
    choose(g.picks[0]);assert.ok(!mapEvent())
  }
}))
test('a level earned on a guardian transition cannot replace its treasure',()=>voyage(()=>{
  globalThis.chooseScreen=()=>{mode='choose'}
  globalThis.presentVictory=e=>guardianShow(e,true)
  g.time=120;g.xp=g.need
  frames(1);assert.equal(mode,'play')
  spectacle=null;g.enemies[0].dead=true;frames(1)
  assert.equal(g.choice,'relic')
  assert.ok(spectacle.ending)
  showFrame(1.2);assert.equal(mode,'choose')
}))
