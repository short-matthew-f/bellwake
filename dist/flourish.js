// These timers are presentation only. Autosaves always keep the real game
// state, including the pending treasure during a guardian's farewell.
let spectacle=null,hitStop=0,impactDelay=0,crescendo=null
function resetShow(){
  spectacle=null;hitStop=0;impactDelay=0;crescendo=null
}
function impact(o,weight=1){
  if(impactDelay>0&&weight<3)return
  impactDelay=.18
  hitStop=Math.max(hitStop,.02*weight)
  effect('impact',o.x,o.y,weight>=2?'#ffdf78':'#86ffec',36+17*weight,.35)
  if(weight>1)sfx('smash')
}
function guardianShow(e,ending){
  spectacle={x:e.x,y:e.y,role:e.role,ending,time:0,total:ending?1.12:1.26}
  if(ending)sfx('vanish')
}
function showFrame(dt){
  impactDelay-=dt
  if(spectacle){
    const show=spectacle
    show.time+=dt*(p.still?2:1)
    if(show.time>=show.total){
      spectacle=null
      if(show.ending)chooseScreen()
    }
    return false
  }
  if(crescendo){
    crescendo.time+=dt
    if(crescendo.time>3.25)crescendo=null
  }else if(g.v.aura.queue.length){
    const key=g.v.aura.queue.shift()
    crescendo={key,time:0}
    sfx('legend')
    impact(g,2)
  }
  if(p.still)hitStop=0
  if(hitStop>0){hitStop-=dt;return false}
  return true
}
function rays(c,x,y,r,t,col){
  c.save();c.translate(x,y);c.rotate(t*.35)
  for(let i=0;i<16;i++){
    const d=r*(i%2?.68:1)
    line(c,[0,-r*.32,-3,-d*.65,0,-d,3,-d*.65,0,-r*.32],'',0,col)
    c.rotate(TAU/16)
  }
  c.restore()
}
function drawImpact(c,f,k,q){
  if(!p.still)rays(c,f.x,f.y,f.r*(1-q*q)+15,k,f.color)
  disk(c,f.x,f.y,5+f.r*(1-q*q),'',f.color,q*4)
  star(c,f.x,f.y,28*q,'#fffbe4')
}
function sceneText(c,text,y,size,color,face='Outfit'){
  c.font='600 '+size+'px '+face
  c.textAlign='center';c.fillStyle=color
  c.fillText(text,200,y,356)
}
function legendFX(c){
  const a=g.v.aura
  for(const f of a.fields)if(f.flower){
    const rad=f.r*Math.min(1,.32+1-f.left/f.life)
    c.save();c.globalAlpha=Math.min(.87,f.left)
    for(let i=0;i<18;i++){
      const theta=i*TAU/18+f.left*.26
      const x=f.x+Math.cos(theta)*rad,y=f.y+Math.sin(theta)*rad
      for(let j=0;j<5;j++)disk(c,x+4*Math.cos(j*TAU/5),y+4*Math.sin(j*TAU/5),3.4,i%2?'#fffac4':'#ff98ae')
      disk(c,x,y,2.7,'#ed9929')
    }
    c.restore()
  }
  if(a.shell)disk(c,g.x,g.y,33,'#61cffa33','#ffec7b',2.3)
  if(a.frost>0)disk(c,g.x,g.y,104,'#79fcff12','#99f7fc99',1)
  if(a.ships){
    const im=playerImage(3)
    c.save();c.globalAlpha=.7
    if(im.naturalWidth)for(let j=0;j<a.ships;j++){
      const o=armada(j)
      disk(c,o.x,o.y,15,'#af92f75c','#ccb5ff',1)
      c.drawImage(im,o.x-17,o.y-13,34,20)
    }
    c.restore()
  }
  let i=0
  for(const key in a.active){
    const theta=g.clock*.82+i++*2.4
    star(c,g.x+32*Math.cos(theta),g.y+32*Math.sin(theta),4,legendByKey[key][3])
  }
}
function showOverlay(c){
  if(spectacle){
    const s=spectacle,q=s.time/s.total
    const fade=Math.min(1,q*6,(1-q)*5)
    c.save();c.globalAlpha=fade
    disk(c,s.x,s.y,110,'#0b182f55','#ffcd8255',1)
    if(!p.still){
      rays(c,s.x,s.y,s.ending?50+q*280:210-140*q,s.time,'#ffe897b8')
      for(let i=0;i<4;i++)disk(c,s.x,s.y,Math.max(1,(s.ending?q:1-q)*230-23*i),'','#ffda86',2-i*.4)
      for(let i=0;i<36;i++){
        const r=(s.ending?q:1-q)*(75+(i%9)*21),a=TAU*i/36+s.time
        star(c,s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,3+i%5,'#fff3c6')
      }
    }
    const y=clamp(g.H*.48,fieldTop+72,g.H-fieldFoot-72)
    c.fillStyle='#051627ee';c.fillRect(0,y-51,400,104)
    for(const d of [-1,1])line(c,[50,y+48*d,350,y+48*d],'#ffdc85',1.1)
    sceneText(c,s.ending?'GUARDIAN FREED':'GUARDIAN OF THE SEA',y-17,13,'#ffcf7c')
    sceneText(c,bossNames[s.role],y+17,25,'#fff3c9','Title')
    c.restore()
  }else if(crescendo){
    const [,name,,col]=legendByKey[crescendo.key],t=crescendo.time
    c.save();c.globalAlpha=Math.min(1,t*6,(3.25-t)*3)
    const y=fieldTop+24+(p.still?0:Math.min(1,t*4)*9)
    if(t<1.4&&!p.still){
      rays(c,g.x,g.y,130*(1-t/1.4),t*2,col+'9c')
      disk(c,g.x,g.y,45+t*80,'',col,2)
    }
    const back=c.createLinearGradient(0,0,400,0)
    back.addColorStop(0,'#07162b00');back.addColorStop(.18,'#07162bea');back.addColorStop(.82,'#07162bea');back.addColorStop(1,'#07162b00')
    c.fillStyle=back;c.fillRect(0,y-28,400,57)
    sceneText(c,'L E G E N D A R Y',y-9,12,col)
    sceneText(c,name,y+15,20,'#fff2d4','Title')
    for(const x of [64,336])star(c,x,y,9,col)
    c.restore()
  }
}
