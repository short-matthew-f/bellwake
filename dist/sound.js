// A small pentatonic score, synthesized on-device after the first gesture.
let audio,bus,beat=0,nextBeat=0,lastNote={}
function unlock(){
if(!p.sound&&!p.music)return
try{
if(!audio){
audio=new (window.AudioContext||window.webkitAudioContext)()
bus=audio.createGain();bus.gain.value=.32
let limiter=audio.createDynamicsCompressor()
bus.connect(limiter);limiter.connect(audio.destination)
}
if(audio.state!=='running')audio.resume().catch(()=>{})
}catch{}
}
function note(hz,len,gain,type='sine',offset=0,to=0){
if(!audio||audio.state!=='running')return
let o=audio.createOscillator(),vol=audio.createGain(),t=audio.currentTime+offset
o.type=type;o.frequency.setValueAtTime(hz,t)
if(to)o.frequency.exponentialRampToValueAtTime(to,t+len)
vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(gain,t+.009)
vol.gain.exponentialRampToValueAtTime(.0001,t+len)
o.connect(vol);vol.connect(bus);o.start(t);o.stop(t+len+.02)
}
function sfx(k){
if(!audio||!p.sound)return
let t=audio.currentTime
if(t-(lastNote[k]??-1)<.075)return
lastNote[k]=t
switch(k){
case 'bell':case 'boss':
for(let [i,m] of [1,2.01,3.03,4.21,6.18].entries())note((k==='bell'?440:110)*m,2.1-i*.25,.36/(1+i))
break
case 'chime1':case 'chime2':case 'chime3':{
let frequency=[440,554.37,659.26][Number(k.at(-1))-1]
note(190,.21,.15,'triangle',0,820)
for(const m of [1,2.01,3.04,5.14])note(frequency*m,1.38,.33/m)
break}
case 'secret':
for(let j=0;j<8;j++)note(440*2**(j/5),1,.24,'sine',.065*j)
break
case 'beat':note(660,.24,.28);note(110,.25,.31);break
case 'summon':
note(105,1.3,.41,'sine',0,41)
for(const [i,tone] of [330,440,554,659,880,1108].entries())note(tone,1.75,.18,'sine',i*.052)
break
case 'bite':note(95,.26,.16,'triangle',0,310);break
case 'parry':note(930,.33,.2,'triangle',0,1890);break
case 'level':case 'win':
(k==='win'?[0,4,7,11,12,16,19]:[0,7,12]).forEach((x,i)=>note(440*2**(x/12),.95,.18,'sine',i*.095));break
case 'ready':note(880,.52,.09);note(1320,.55,.06,'sine',.08);break
case 'shot':note(430,.1,.044,'sine',0,150);break
case 'pop':note(180,.13,.12,'sine',0,490);break
case 'xp':note([880,988,1108,1320,1480][g.kills%5],.23,.055);break
case 'hit':note(131,.33,.32,'triangle',0,34);note(73,.18,.28,'sine',0,39);break
case 'end':for(let i=0;i<4;i++)note(440*2**(-[0,2,5,12][i]/12),1.7,.21,'sine',i*.28);break
default:note(660,.22,.097);note(880,.38,.07,'sine',.026)
}}
function music(){
if(!audio||!p.music||audio.state!=='running'||audio.currentTime<nextBeat)return
if(g.enemies.some(e=>e.boss&&e.role===2))return
let tense=g.bossing,bar=Math.floor(beat/8)%8,root=110*2**(([0,-5,-3,-7,0,-5,-3,-2][bar]+[0,2,5,-2,0][g.zone])/12)
if(beat%8===0){note(root,3,.21);note(root*1.5,2.8,.081,'triangle',.04)}
let tune=[[12,19,24,26,27,26,24,19],[12,15,19,22,24,19,15,10],[24,26,31,34,31,26,24,19]][(bar+Math.floor(beat/64))%3]
if(tense||beat%2===0||beat%7===0){
let f=root*2**(tune[beat%8]/12)
note(f,1.55,.102,'triangle');note(f*2.001,.64,.053);note(f,.9,.035,'sine',.32)}
if(beat%4===0||tense&&beat%2===0)note(105,.39,.21,'sine',0,41)
nextBeat=audio.currentTime+(tense?.194:.292);beat++
}
