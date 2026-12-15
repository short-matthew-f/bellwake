// Fixed-step simulation. Only the voyage object is needed to resume a crossing.
const W=400,PI=Math.PI,TAU=2*PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const len=(x,y)=>Math.hypot(x,y),dist=(a,b)=>len(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
// Playable bounds in sea coordinates, measured independently of the device pixel ratio.
let fieldTop=68,fieldFoot=72
const fieldY=(y,pad)=>clamp(y,fieldTop+pad,g.H-fieldFoot-pad)
const enemyMargin=e=>e.boss?50:e.r+10
const fieldSample=(u,pad)=>fieldTop+pad+u*(g.H-fieldFoot-fieldTop-2*pad)
let g=null,fx=[],input={x:0,y:0},keys={},finger,mode='home'
function rng(){return (g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0)/4294967296}
function pick(a){return a[Math.floor(rng()*a.length)]}
function sample(arr,n){let a=arr.slice(),out=[];while(a.length&&out.length<n)out.push(a.splice(Math.floor(rng()*a.length),1)[0]);return out}
function startGame(p,daily,H){
resetShow()
preparePort(p)
let date=daily?dayKey():'',seed=+date.replaceAll('-',''),tide=daily?1:p.tide,ship=daily?seed%6:p.ship,
up=daily?shrine.map(()=>0):p.up.slice(),lv=daily?0:rank(p.xp[ship]),max=100+[12,-20,0,-25,0,0,0,-10][ship]+5*up[1]+Math.floor(lv/5)*4
g={H,ship,tide,date,seed:seed||Math.floor(Math.random()*4294967296),up,lv,rules:rules(tide,seed),max,hp:max,
x:200,y:H*.58,side:1,tilt:0,inv:0,charge:0,haste:0,repeat:0,orb:0,heal:18,meteor:4,bolt:2,
time:0,clock:0,zone:0,uid:0,spawn:1,interval:0,volley:0,hits:0,crits:0,bossing:false,clean:true,
level:1,xp:0,need:9,redraw:2+up[8],stats:{},suits:schools.map(()=>0),pairs:[],items:[],picks:[],choice:'',danger:0,
enemies:[],bullets:[],drops:[],shots:[],trail:[],hazards:[],bonus:0,revived:false,
kills:0,rings:0,caught:0,boss:0,shells:0,perfect:0,flawless:0,streak:0,top:0,chain:0,
intro:p.help&&p.runs===0&&!daily,taught:[],tip:'',tipTime:0,cache:27,nextElite:42}
fx=[]
g.knots=knots.map((_,i)=>!daily&&p.tied.includes(i)?knotLv(p.wishes[i]):0)
g.wishes=knots.map(()=>0);g.wildfire=0;g.looted=0;g.sailor=8
g.trialOrder=sample([0,1,2,3,4],5).concat(sample([0,1,2,3,4],5))
if(g.intro){let j=g.trialOrder.indexOf(0);g.trialOrder[j]=g.trialOrder[0];g.trialOrder[0]=0}
if(ship===2)gain(7)
for(let i=0;i<up[9];i++)gain(randomCard())
setupChimes(p)
spawn(0,false,200,H*.36)
g.enemies.at(-1).ward=true
spawn(0,false,81,H*.5);spawn(0,false,316,H*.42)
if(g.intro)tip('Drag anywhere to steer · Auto-fire is on',8)
else tip(waters[0][0],2)
}
const has=i=>g.items.includes(i),rule=i=>g.rules.includes(i),duo=i=>g.pairs.includes(i),school=(i,k=3)=>g.suits[i]>=k
const stat=k=>g.stats[k]||0,scale=()=>(1+.21*(g.tide-1))*(1.116**(g.tide-1))
function base(){return (g.v&&pact(1)?26:13)*(1+.073*(g.level-1))*(1+.05*g.up[0])*(1+.028*g.lv)*(has(3)&&g.hp<g.max/2?1.6:1)*(rule(7)?1.25:1)}
function strength(){return base()*(1+stat('power')*.26)*(g.ship===4?.8:1)}
function range(){return (school(5,6)?1200:114*(1+stat('radius')*.25))}
function gain(i){
const key=cards[i][2],s=Math.floor(i/5)
g.stats[key]=stat(key)+1
if(key==='life'){g.max+=24;if(!g.v||!pact(0))g.hp+=24}
g.suits[s]++;awaken()
duets.forEach(([a,b],j)=>{if(!duo(j)&&school(a,2)&&school(b,2))g.pairs.push(j)})
}
function available(){return cards.map((_,i)=>i).filter(i=>stat(cards[i][2])<3+(g.v?.depth?Math.min(7,g.v.depth):0))}
const randomCard=()=>pick(available())
function deal(exclude=[]){
const a=available().filter(i=>!exclude.includes(i)),picks=sample(a,3)
if(picks.length&&g.level>2&&rng()<.55){
let pool=a.filter(i=>g.suits[Math.floor(i/5)]&&!picks.includes(i))
if(pool.length)picks[0]=pick(pool)
}
g.picks=picks
}
function draft(){
g.level++;g.xp-=g.need;g.need=10+Math.floor(g.level*1.9)
deal();g.choice='charm';sfx('level');chooseScreen()
}
function choose(i){
if(!g.picks.includes(i)||specialChoice(i))return
if(g.choice==='charm'){
const pairs=g.pairs.length,s=Math.floor(i/5)
gain(i)
if(g.pairs.length>pairs)tip('Duet · '+duets[g.pairs.at(-1)][2],3)
else if([3,6].includes(g.suits[s]))tip(schools[s][0]+' awakened',2.8)
else tip(cards[i][0]+'  '+['','I','II','III'][stat(cards[i][2])],1.6)
}else if(g.choice==='relic'){
takeRelic(i)
openFork(g.zone+1);return
}else if(g.choice==='route'){
// Legacy saves may already have one of the original passage choices open.
g.v.chart.path[g.zone+1]=-1
enterWater(i,true)
}
resumeSea()
}
function takeRelic(i){
  g.items.push(i)
  if(i===5)reinforce(50)
}
function enterWater(i,legacy){
g.zone++;g.time=0;g.spawn=1.25;g.nextElite=32;g.cache=25;g.revived=false;g.clean=true;g.bossing=false;g.danger=legacy?i:0;g.v.land=i===3?g.v.route:-1
g.x=200;g.y=g.H*.58;g.charge=1;g.inv=1;startPassage()
restore((i===0?40:15)+2*g.up[7])
if(i===2||has(9)){let n=randomCard();gain(n);tip('Gift · '+cards[n][0],3)}
else tip(g.v.land>=0?outposts[g.v.land]:waters[g.zone][0],2)
if(has(9)&&i===2)gain(randomCard())
}
function tip(msg,t=2){g.tip=msg;g.tipTime=t}
function effect(kind,x,y,color,r,d=.38,text='',a=0){if(fx.length<130)fx.push({kind,x,y,color,r,d,t:d,text,a})}
function burst(e,c='#ffcf6f',r=22){effect('pop',e.x,e.y,c,r,.4)}
function label(e,text,c='#ffe09d'){effect('text',e.x,e.y-12,c,15,.75,text)}
function nearest(o,except=[],reach=Infinity){
let winner=null,best=reach
for(let e of g.enemies){if(e.dead||except.includes(e.id)||e.y<54||e.y>g.H-60||e.x<0||e.x>W)continue
let d=dist(e,o);if(d<best){winner=e;best=d}}
return winner
}
function restore(n){
if(g.hp<=0||pact(0))return
if(g.v.depth>3)n/=1+.15*(g.v.depth-3)
const amount=Math.round(n*(school(3,6)?2:1)*(rule(2)?.65:1))
const h=Math.min(g.max-g.hp,amount)
if(legendary('spring')&&amount>h)legendField(g,112+Math.min(95,(amount-h)*7),base()*(2+Math.min(5,(amount-h)*.3)),'#83eaa4',3.2,true)
if(h<=0)return
g.hp+=h;label(g,'+'+h,'#8dffa9')
if(duo(6))for(let e of g.enemies)if(dist(e,g)<110)e.freeze=1
if(duo(9))lightning(1)
}
function hurt(d){
if(g.inv>0||g.hp<=0)return
if(g.v.aura.shell){g.v.aura.shell=false;g.inv=.95;impact(g,1);sfx('parry');return}
if(rng()<Math.min(.45,stat('dodge')*.08)){label(g,'Dodge');g.inv=.75;nova(g,10,base()*3);return}
let n=Math.max(1,Math.round(d*(1+.19*g.zone)*(1+.069*(g.tide-1))*(1-Math.min(.65,stat('armor')*.1))*(1+g.v.depth*.16)*(g.ship===5?1.2:1)*(rule(7)?1.25:1)))
if(pact(4))g.shells=Math.max(g.v.secured||0,g.shells-12)
g.hp-=n;g.inv=1.03;g.streak=0;g.clean=false;label(g,'−'+n,'#ff806e');sfx('hit')
if(legendary('thorn')){restore(5);for(let k=0;k<8;k++)shoot(g,k*TAU/8,base()*4,false,true)}
effect('hit',g.x,g.y,'#fc3a25',65,.32)
if(g.hp<=0&&has(2)&&!g.revived){g.revived=true;g.hp=Math.round(g.max*.35);tip('Turtle · A second life',3);g.inv=3}
if(stat('thorn')&&g.hp>0){pulse(g,108,base()*6*stat('thorn'),'#92efad');restore(3*stat('thorn'))}
}
function ignite(e,v){e.heat=3;e.burn=Math.max(e.burn||0,v/3)}
function hit(e,v,crit=false){
if(e.dead)return
if(e.elite||e.boss)v*=1+.4*stat('hunter')
if(e.heat>0&&school(0))v*=1.3
if(e.chill>0&&school(1))v*=1.35
if(crit)v*=(2+stat('fang')*.9+(g.ship===3?1:0)+(has(7)?1.5:0))*(duo(7)&&e.chill>0?2:1)
if(e.shield>0)return
if(e.boss&&e.open<=0)v*=[.87,.22,.29,.34,.36,.3][e.role]
if(e.ward){
  v=Math.min(v*.1,Math.max(0,e.hp-e.max*.15))
  if(!v)return
}
e.hp-=v
if(e.regent&&!e.cracked&&e.hp<=e.max*.5)breakCrown(e)
if(e.boss&&e.phaseHP>0&&e.hp<=e.max*e.phaseHP/3){
impact(e,3);e.hp=e.max*e.phaseHP/3;e.phaseHP--;e.shield=1.75
spread(e,10+g.zone*2,g.clock,87)
mine(g.x,g.y,64)
}
e.flash=.075
if(crit||v>base()*4)label(e,Math.round(v),crit?'#ffdf68':'#fff6da')
if(e.hp<=0){e.dead=true;if(e.elite||e.boss)impact(e,e.boss?3:2)}
}
function pulse(o,r,v,c,type=''){
if(power(4)&&rng()<.2)blast(o,Math.min(r*1.15,205),v*.88)
effect('ring',o.x,o.y,c,Math.min(500,r),.44)
for(let e of g.enemies)if(!e.dead&&dist(o,e)<r+e.r){
if(type==='bell'||type==='dash'){
  // Leave shields on the dash line for the boat to shatter on contact.
  const d=g.music.dash
  if(e.ward&&d&&lineDistance(e,g,d)<=e.r+26+stat('net')*9)continue
  breakWard(e,false)
}
hit(e,v,type==='bell'&&duo(14))
if(type&&stat('ash'))ignite(e,v*1.2*stat('ash'))
if(type==='bell'&&stat('freeze')){e.freeze=1.5*stat('freeze');e.chill=4}
}
}
function arc(o,power,rolling=false){
let from=o,skip=[o.id]
for(let i=0;i<(rolling?g.enemies.length:school(2)?4:2);i++){
let e=nearest(from,skip,rolling?310:190);if(!e)break
effect('arc',from.x,from.y,'#ffe081',dist(e,from),.2,'',angle(from,e))
hit(e,power*(1+stat('volt')*.35))
if(duo(1))ignite(e,power)
if(duo(5))e.freeze=.9
skip.push(e.id);from=e
}}
function lightning(n,mult=2){
const alive=g.enemies.filter(e=>!e.dead)
if(!alive.length)return
for(let i=0;i<n;i++){
let e=pick(alive)
effect('arc',e.x,e.y,'#ffda58',170,.26,'',-1.58)
hit(e,base()*mult*(1+stat('volt')*.35))
if(duo(1))ignite(e,base()*2)
if(duo(5))e.freeze=1
if(school(2))arc(e,base())
}}
function ringDamage(){return base()*5*(pact(3)?3:1)*(g.v.core===1?1.35:1)*(1+.07*g.up[2])*(1+stat('radius')*.3)*(has(6)?2:1)*(g.ship===0?1.15:1)}
function ring(tap=null){
if(mode!=='play')return
// Remember one intentional tap during the short crossing, even across a save.
const {dash,bells}=g.music
if(dash){
  if(tap&&!dash.pearl&&!dash.queued)dash.queued=bells.indexOf(tappedChime(tap,bells))+1
  return
}
if(!readyBell())return
const target=aimChime(tap)
const close=g.bullets.some(b=>!b.gone&&dist(b,g)<52)
g.rings++;if(g.v.reserve)g.v.reserve=false;else g.charge=has(10)?.15:0;g.inv=Math.max(g.inv,.43+stat('safe')*.32);g.haste=3
if(close){
const caught=g.bullets.filter(b=>!b.gone&&dist(b,g)<range()).slice(0,16)
g.music.reflect+=caught.length
if(power(2))lightning(caught.length,5)
for(let e of g.enemies)if(e.boss&&e.role===0)expose(e,.15)
for(const b of caught){
  const shot=shoot(b,b.a+PI,ringDamage()*(legendary('needle')?2.13:.71),true,true)
  if(shot&&legendary('needle'))shot.pierce=true
}
impact(g,2)
sfx('parry')
if(g.trial?.i===3)success()
if(thread(3)){restore(2*thread(3));g.bullets=[]}
g.perfect++;label(g,'Parry!','#ffee85');g.charge=Math.min(1,g.charge+.25);g.shells+=1}
let r=range()
if(target)startDash(target)
pulse(g,r,ringDamage()*(close?2:1),'#ffdc77','bell')
if(school(5))g.repeat=.5
if(duo(13))restore(2)
if(duo(11)||school(2,6))lightning((duo(11)?5:0)+(school(2,6)?8:0))
if(g.ship===5||duo(4))nova(g,12,base()*2)
for(let b of g.bullets)if(dist(b,g)<r){burst(b,'#ffda7e',11);b.gone=true}
for(let d of g.drops)if(has(10)||dist(d,g)<r*1.4)d.pull=true
extraRing(close);legendRing(close)
if(!target)sfx('bell')
}
function wake(){
const a=g.trail
while(a.length&&a[0].t<g.clock-.55)a.shift()
if(!a.length||dist(g,a.at(-1))>5)a.push({x:g.x,y:g.y,t:g.clock})
}
function shoot(o,a,v,crit=false,seek=false){
if(g.shots.length>=96)return
const shot={x:o.x,y:o.y,a,v,crit,seek,life:1.65,ids:[]}
g.shots.push(shot);return shot
}
function nova(o,n,v){for(let i=0;i<n;i++)shoot(o,TAU*i/n+g.clock,v)}
function volley(){
if(pact(3)){g.interval=.35;return}
const startIndex=g.shots.length
const target=nearest(g,[],g.bossing?Infinity:258)
if(!target)return
g.volley++
let a=angle(g,target),crit=(school(4,6)&&g.volley%3===0)||rng()<.08+.13*stat('crit')+.01*g.up[5]+(g.ship===3?.3:0)
let n=stat('multi')+(g.ship===1?1:0)+(has(11)&&g.volley%3===0?3:0)
shoot(g,a,strength(),crit)
if(g.music.id===2&&g.music.spirit){
  for(let i=0;i<(g.music.harmony?4:2);i++){
    const o=twin(i%2)
    shoot(o,angle(o,target),strength()*(g.music.spirit.fast?2.25:1.5),crit,true)
    if(n)shoot(o,angle(o,target)+.3,strength()*.6*n,crit,true)
  }
}
for(let i=0;i<n;i++)shoot(g,a+(1+Math.floor(i/2))*.45*(i%2?1:-1),strength()*.6,crit,true)
if(has(4)&&g.volley%4===0)nova(g,10,strength())
if(stat('mirror')&&g.volley%5===0)shoot(g,a+.16,strength()*.85*stat('mirror'),crit,true)
g.interval=.55/((1+stat('rate')*.22+.02*g.up[3]+(g.haste>0?stat('haste')*.45:0))*(g.ship===2?.85:1)*(has(0)&&!g.moving?2:1))
if(power(1)){
  const o=reflection()
  for(const b of g.shots.slice(startIndex))shoot(o,angle(o,target)+b.a-a,b.v,b.crit,true)
}
legendVolley(target)
sfx('shot')
}
function shots(dt){
for(let b of g.shots){
b.life-=dt
if(b.seek&&b.life<1.59){let e=nearest(b,b.ids);if(e)b.a=angle(b,e)}
b.x+=Math.cos(b.a)*dt*361;b.y+=Math.sin(b.a)*dt*361
for(let e of g.enemies){
if(e.dead||b.ids.includes(e.id)||dist(b,e)>e.r+5)continue
b.ids.push(e.id);g.hits++
if(stat('ice')){
if(duo(0)&&e.heat>0&&!(e.steam>0)){pulse(e,56,base()*1.8,'#ddffff');e.steam=.62}
e.chill=1.6*stat('ice')
}
if(stat('burn')||(b.crit&&duo(3)))ignite(e,b.v*(.45*stat('burn')+(b.crit&&duo(3)?1.2:0)))
hit(e,b.v,b.crit)
if(b.burn)ignite(e,b.v*2)
if(b.ice){e.chill=3;e.freeze=1.25}
if(b.crit){
g.crits++;prismAttack(b,b.a)
if(school(4))g.charge=Math.min(1,g.charge+.012)
if(duo(10))arc(e,base())
if(duo(12)&&g.crits%12===0)restore(3)
}
if(stat('arc')&&g.hits%3===0)arc(e,b.v*.85*stat('arc'))
if(has(8)&&g.hits%10===0)lightning(3)
if(!b.pierce&&b.ids.length>stat('pierce')){b.life=0;break}
}}
g.shots=g.shots.filter(b=>b.life>0&&b.x>-10&&b.x<410&&b.y>40&&b.y<g.H)
}
function spawn(type,elite=false,x,y){
let boss=type===7,z=g.zone
let r=boss?32:(elite?1.35:1)*[13,14,12,19,9,15,14][type]
let margin=enemyMargin({boss,r})
if(x==null){
let edge=pick([0,0,0,1,2,3])
x=edge===1?-20:edge===2?420:20+rng()*360
y=fieldSample(edge===0?0:edge===3?1:rng(),margin)
if(dist(g,{x,y})<157){x=g.x<200?410:-10;y=fieldSample(g.y>g.H/2?0:1,margin)}
}
let hp=boss?[1380,7260,22800,61000,132000][z]*(rule(3)?1.35:1):[16,56,208,570,1440][z]*[1,1.45,.9,3,.68,1.8,1.2][type]*(elite?3:1)*(1+g.time/230)
hp*=scale()*(g.danger===2?1.3:1)*(g.v.land>=0?1.24:1)*Math.min(1e12,1.46**g.v.depth)
g.enemies.push({id:++g.uid,type,x,y:fieldY(y,margin),hp,max:hp,elite,boss,r,
age:0,phaseHP:2,shield:0,phase:rng()*TAU,speed:(38+z*6+rng()*11)*[1,.74,1.15,.69,1.68,.91,1,1][type]*(rule(0)?1.15:1)*(pact(2)?1.3:1)*(g.v.mutation===1?1.5:1)*(1+Math.min(.23,(g.tide-1)*.013)),cool:boss?1.6:1+rng()*1.4,cycle:0,heat:0,chill:0,freeze:0,orb:0,flash:0,steam:0,dash:0,wind:0})
}
function pellet(e,a,s=92,r=5){
if(g.bullets.length>=120)return
g.bullets.push({x:e.x,y:e.y,a,v:s*(1-Math.min(.75,.12*stat('sleet'))),r})
}
function spread(e,n,a,s,step=TAU/n){for(let i=0;i<n;i++)pellet(e,a+(i-(n-1)/2)*step,s)}
function mine(x,y,r,d=1.35){g.hazards.push({x,y,r,t:d,d})}
function attack(e){
let a=angle(e,g),n=++e.cycle,z=g.zone
e.cool=(e.boss?2.25-z*.16:3.2+rng()*1.2)*(rule(1)?.75:1)
if(e.regent){regentAttack(e,n,a);return}
if(e.boss){
if(e.hp<e.max*.45)e.cool*=.79
bossAttack(e,n,a)
if(n%4===0&&g.enemies.length<12){spawn(z%3);spawn(4)}
}else{
if(e.sentry&&e.ward){
  spread(e,5,a,94+z*7,.25);e.cool=2.75
  if(z>=1)for(let b of g.music.bells)spread(e,3,angle(e,b),125,.16)
  if(z>=2)spread(e,10+z*2,n*.31,72+z*5)
}else if(e.type===1)spread(e,z>1?3:1,a,88,.25)
if(e.type===2){e.wind=.7;e.dir=a}
if(e.type===3&&z>0)spread(e,6,a,66)
if(e.type===5)mine(g.x,g.y,45)
if(e.type===6)spread(e,8,a,76)
if(e.elite)spread(e,8,a+.5,83)
}}
function moveEnemy(e,dt){
e.age+=dt;if(e.age>=(e.wardUntil??8))e.ward=false;e.shield-=dt;e.heat-=dt;e.chill-=dt;e.freeze-=dt;e.orb-=dt;e.flash-=dt;e.steam-=dt
if(e.heat>0&&e.shield<=0){let t=e.flash;hit(e,e.burn*dt);if(!e.dead)e.flash=t}
if(e.dead)return
if(e.boss)guardianStep(e,dt)
let a=angle(e,g),d=dist(e,g),s=e.speed
if(e.freeze>0&&!e.boss&&!e.regent)s=0
else{
if(e.chill>0)s*=.7
if(e.boss&&e.freeze>0){if(e.role===0){s=0;dt=0}else dt*=.72}
if(e.wind>0){e.wind-=dt;s=0;if(e.wind<=0)e.dash=.72}
else if(e.dash>0){e.dash-=dt;a=e.dir;s=335}
else{
e.cool-=dt
if(e.boss){
let t=e.role===3?reflection():{x:200+123*Math.sin(e.age*.71+(e.offset||0)),y:166+(g.H-350)*(.36-.33*Math.cos(e.age*.49+(e.offset||0)))}
a=angle(e,t);s=Math.min(dist(e,t)*2,85)
}else if((e.type===1||e.type===5)&&d<211){a+=1.4+.53*(d<142?1:0);s*=.85}
else if(e.type===0||e.type===4)a+=.42*Math.sin(e.age*3+e.phase)
else if(e.type===6)a+=.8
if(e.cool<=0&&e.x>4&&e.x<396&&e.y>85&&e.y<g.H-86)attack(e)
}}
e.x+=Math.cos(a)*s*dt;e.y+=Math.sin(a)*s*dt
if(e.boss||e.age>2.1)e.x=clamp(e.x,e.r,400-e.r)
e.y=fieldY(e.y,enemyMargin(e))
if(dist(g,e)<e.r+6){
hurt(e.boss?17:e.elite?14:10)
if(!e.boss){e.x-=Math.cos(a)*22;e.y=fieldY(e.y-Math.sin(a)*22,enemyMargin(e));e.freeze=.35}
}
let k=stat('orbit')
if(k&&e.orb<=0)for(let i=0;i<k;i++){
let a=g.clock*2.7+TAU*i/k
if(len(g.x+Math.cos(a)*61-e.x,g.y+Math.sin(a)*61-e.y)<e.r+9){
hit(e,base()*1.75);e.chill=3;e.orb=.28;break}
}
}
function harvest(){
for(let e of g.enemies){
if(!e.dead||e.paid)continue
e.paid=true;g.kills++;g.streak++;g.top=Math.max(g.top,g.streak);g.chain=4
if(g.kills%3===0||e.elite||e.boss)g.shells+=(e.boss?24:e.elite?7:1)
if(g.streak%20===0){label(g,'×'+g.streak+' · +4');g.shells+=4}
burst(e,e.boss?'#ffeb88':e.elite?'#ffba60':'#9ef8ed',e.boss?105:e.r*1.8)
sfx(e.boss?'level':'pop')
if(!e.boss&&!e.shoal)g.drops.push({x:e.x,y:e.y,life:13,n:e.elite?6:e.type===3?2:1,kind:e.elite||rng()<.016?'heal':'xp'})
if(power(4))blast(e,65,base()*4)
if(legendary('fire')&&g.v.aura.fire<=0){
  g.v.aura.fire=.16
  for(let j=0;j<8;j++){const shot=shoot(e,j*TAU/8,base()*1.5);if(shot)shot.burn=true}
}
if(!e.boss&&g.v.mutation===0&&g.enemies.length<50&&e.type!==4){spawn(4,false,e.x,e.y);spawn(4,false,e.x,e.y)}
if(g.ship===2&&g.kills%6===0)restore(1)
if(duo(2)&&e.heat>0&&g.clock>=g.wildfire){restore(1);g.wildfire=g.clock+1.75}
if(school(0,6))pulse(e,71,base()*1.4,'#ff995a')
if(school(1,6)&&e.chill>0)nova(e,6,base()*.7)
if(e.expedition)portReward(e)
if(e.boss&&guardianFell(e))return
}
g.enemies=g.enemies.filter(e=>!e.paid)
}
function drops(dt){
for(let d of g.drops){
d.life-=dt
if(dist(d,g)<(90+stat('pull')*40)*(rule(4)?.8:1)||d.life<2&&d.kind==='xp')d.pull=true
if(d.pull){
let a=angle(d,g)
d.x+=Math.cos(a)*dt*415;d.y+=Math.sin(a)*dt*415
if(dist(d,g)<16){
d.life=0
g.xp+=d.n*(1+.12*stat('pull')+.03*g.up[6])
if(d.kind==='bottle'){g.v.finds.push(d.curio);g.v.wood+=3;tip('Found · '+curios[d.curio][0],3);sfx('secret')}
if(d.kind==='heal')restore(8)
if(thread(0)&&++g.looted%10===0)nova(g,8,base()*(1+thread(0)*.15))
if(d.kind==='chest'){let value=thread(1)?10:8;g.shells+=value;label(g,'+'+value+' shells');g.charge=1;sfx('level')}
else sfx('xp')
}}}
g.drops=g.drops.filter(d=>d.life>0)
}
function waves(dt){
if(g.bossing)return
if(g.time>=passageTime()){
if(g.v.chart.reward||g.enemies.some(e=>e.expedition)){g.time=passageTime();return}
g.bossing=true;g.clean=true;g.enemies=[];g.bullets=[];g.hazards=[];g.shots=[]
for(let d of g.drops)d.pull=true
arrive();return true
}
if(g.time>=g.cache){
g.drops.push({x:50+300*rng(),y:fieldSample(rng(),54),life:10,kind:'chest',n:6});g.cache+=42
if(g.intro&&!g.zone&&g.cache<80)tip('Catch the gold lantern for shells & XP',4)
}
if(g.time>52-g.zone*10&&Math.floor(g.time/(13-2*g.zone))!==Math.floor((g.time-dt)/(13-2*g.zone))){
let left=rng()<.5
for(let i=0;i<9+2*g.zone;i++){
let y=fieldSample(rng(),24)
pellet({x:left?0:400,y},left?0:PI,85+g.zone*6)
}
if(g.zone>=2)mine(g.x,g.y,65)
}
if(g.time>=g.music.pack&&g.enemies.length<35&&g.time<113)pack()
g.spawn-=dt
if(g.spawn<=0&&g.enemies.length<54){
let z=g.zone,t=g.time
let pool=[0,0,0,1,2,3,4,5,6].slice(0,Math.min(9,3+Math.floor(t/21)+z*2))
let elite=t>=g.nextElite
if(elite)g.nextElite+=38/(rule(5)?2:1)
spawn(pick(pool),elite)
if(t>35&&rng()<.105+z*.035){spawn(4);spawn(4)}
g.spawn=(1.25/(1+z*.23+t/165))*(g.danger===1?.79:1)*(t<14&&z===0?1.5:1)
}}
function step(dt){
g.clock+=dt;g.time+=dt;g.inv-=dt*(1+Math.max(0,g.v.depth-3)*.085);g.haste-=dt;g.tipTime-=dt;g.interval-=dt;g.chain-=dt
if(g.chain<=0)g.streak=0
let x=input.x,y=input.y,q=len(x,y),move=clamp(q,0,1)
scoreStep(dt);chimeStep(dt);beyondStep(dt);legendStep(dt);islandStep(dt)
g.moving=move>.1||!!g.music.dash
if(g.music.dash)advanceDash(dt)
else if(g.moving){
let speed=156*(1+stat('speed')*.10+(g.ship===1?.15:0))*dt*move/q
g.x=clamp(g.x+x*speed,15,385);g.y=fieldY(g.y+y*speed,25)
if(Math.abs(x)>.1)g.side=Math.sign(x)
g.tilt=clamp(y*.22,-.28,.28)
}
wake()
if(g.charge<1&&!g.music.dash){
g.charge=Math.min(1,g.charge+dt*(g.v.weather===2?2:1)*(g.v.pet===2?1.18:1)*(1+stat('charge')*.2+move*(.5+.15*stat('speed')))/(6*(rule(6)?1.2:1)))
if(g.charge===1)sfx('ready')
}
if(g.intro&&!g.v.depth){
let tips=[[4.5,'Lift your thumb when gold to ring the bell'],[12,'Rings blast spirits and erase red shots'],[19,'Ring or dash to break gold shields'],[38,'Red shots hurt · Ring just in time to parry'],[62,'Green lights heal · Stay close to collect'],[101,'Guardian ahead · Dodge the red warnings']]
tips.forEach(([t,msg],i)=>{if(g.clock>=t&&!g.taught.includes(i)){tip(msg,5);g.taught.push(i)}})
}
if(waves(dt))return
trials(dt)
if(thread(4)&&(g.sailor-=dt)<=0){let e=nearest(g);if(e){shoot(g,angle(g,e),base()*2*thread(4),false,true);g.sailor=8}}
if(g.interval<=0)volley()
if(g.repeat>0&&(g.repeat-=dt)<=0)pulse(g,range(),ringDamage()*.8,'#ffcd91','bell')
if(stat('regen')&&(g.heal-=dt)<=0){restore(3*stat('regen'));g.heal=18}
if(stat('meteor')&&(g.meteor-=dt)<=0){let e=nearest(g);if(e){pulse(e,75,base()*5*stat('meteor'),'#ff9264');g.meteor=5}}
if(stat('spark')&&(g.bolt-=dt)<=0){lightning(stat('spark'),3);g.bolt=3}
for(let e of g.enemies)moveEnemy(e,dt)
shots(dt)
for(let b of g.bullets){
if(b.gone)continue
const speed=b.v*(g.v.aura.frost>0?.38:1)
b.x+=Math.cos(b.a)*speed*dt;b.y+=Math.sin(b.a)*speed*dt
if(dist(g,b)<b.r+6){hurt(9);b.gone=true}
}
g.bullets=g.bullets.filter(b=>!b.gone&&b.x>-8&&b.x<408&&b.y>48&&b.y<g.H-58)
for(let h of g.hazards)if((h.t-=dt)<=0){
if(dist(g,h)<h.r)hurt(13)
effect('ring',h.x,h.y,'#ff6546',h.r,.24)
}
g.hazards=g.hazards.filter(h=>h.t>0)
drops(dt)
if(g.hp<=0){finish(false);return}
harvest()
if(mode!=='play'||g.choice)return
if(g.xp>=g.need&&!g.music.dash&&available().length)draft()
else if(!mapEvent())occasion(dt)
}
function thread(i){return g.knots[i]}
function trialStart(i){
let x=70+rng()*260,y=fieldSample(rng(),90),t=g.trial={i,x,y,phase:rng()*TAU,life:18,progress:0}
if(i===0)t.stars=[{x:92,y:g.H*.36},{x:302,y:g.H*.48},{x:156,y:g.H*.67}]
if(i===2||i===3){g.charge=1;t.volley=1}
if(i===4)t.x=200
sfx('ready')
}
function success(){
const t=g.trial
if(!t)return
g.wishes[t.i]++;g.shells+=14;g.charge=1;g.xp+=4
burst(t,'#ffe992',64);sfx('level');tip(knots[t.i][0]+' knot · +14 shells',2.4)
g.trial=null
}
function trials(dt){
if(g.bossing||g.v.depth)return
let now=g.time
if((now>=42&&now-dt<42)||(now>=88&&now-dt<88))trialStart(g.trialOrder[g.zone*2+(now>80?1:0)])
let t=g.trial
if(!t)return
if(t.i===2&&g.music.dash?.pearl)return
if((t.life-=dt)<=0){g.trial=null;return}
if(t.i===0){
t.stars=t.stars.filter(o=>{if(dist(o,g)>31)return true;sfx('xp');burst(o);return false})
if(!t.stars.length)success()
}else if(t.i===1){
t.x=200+130*Math.cos(now*1.12+t.phase);t.y=g.H*.5+g.H*.23*Math.sin(now*.81)
if(dist(t,g)<34)success()
}else if(t.i===3){
if((t.volley-=dt)<=0){
let o={x:g.x<200?386:14,y:fieldY(g.y+120*Math.cos(now),24)}
spread(o,3,angle(o,g),119,.18);t.volley=2.3
}
}else if(t.i===4){
t.x=200+87*Math.cos(now*.85+t.phase);t.y=g.H*.5+75*Math.sin(now*.9)
if(dist(g,t)<73)t.progress+=dt
if(t.progress>=4)success()
}
}
function trialLabel(t){
return knots[t.i][2]+(t.i===4?' · '+Math.floor(t.progress*10)/10+'/4':'')+'  ·  '+Math.ceil(t.life)+'s'
}
