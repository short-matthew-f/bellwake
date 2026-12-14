// Run with node --test tests/chimes.cjs. Use the same classic scripts as the PWA.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const source=['art','data','game','chimes','voyage','guardians'].map(name=>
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
