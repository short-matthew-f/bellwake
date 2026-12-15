// World-space marks stay legible under the bullets and the thumb.
function glyph(c,i,x,y,r,col){
  if(i===0)line(c,[x,y-r,x+r,y+r*.8,x-r,y+r*.8,x,y-r],'',0,col)
  if(i===1)disk(c,x,y,r,col)
  if(i===2)line(c,[x,y-r*1.15,x+r,y,x,y+r*1.15,x-r,y],'',0,col)
}
function shadeBoat(c,o,enemy=false){
  const im=playerImage(g.ship)
  c.save();c.translate(o.x,o.y);c.scale(-g.side,1);c.globalAlpha=enemy?1:.72
  disk(c,0,0,26,enemy?'#c12e4977':'#bdacff4a',enemy?'#ff796a':'#c6bcff',1.5)
  if(im.naturalWidth)c.drawImage(im,-27,-20,54,32)
  c.restore()
}
function bossArt(c,e,t){
  const x=e.x,y=e.y
  if(e.role===1)for(let j=e.tail.length-1;j>=0;j--){
    const seg=e.tail[j],r=20-j*1.1
    disk(c,seg.x,seg.y,r,'#172442','#261f39',3)
    disk(c,seg.x,seg.y,r-2,'#8e5329',seg.hot>0?'#ff8363':'#ffd575',2)
    glyph(c,2,seg.x,seg.y,r*.68,seg.hot>0?'#592242':'#ffda7d')
  }
  if(e.role===3){
    shadeBoat(c,e,true)
    for(let j=0;j<stat('orbit');j++){
      const a=t*2.7+TAU*j/stat('orbit')
      star(c,x+61*Math.cos(a),y+61*Math.sin(a),11,'#ff674c')
    }
    return
  }
  c.save();c.translate(x,y)
  if(e.role===5)for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    for(const k of [-1,1]){
      const a=27+8*Math.cos(t*6)
      disk(c,a,k*17,25,'#77286b','#ffbfd6',2,.75)
      disk(c,a+4,k*16,11,'#2c2142','#ffbf67',2)
      star(c,a+4,k*16,7,'#ffb4c3')
    }
    c.restore()
  }
  const d=e.r*2
  c.drawImage(mask(7,e.role===5?4:e.role),-d,-d,d*2,d*2)
  if(e.role===4){
    c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(12,-73,60,-49,49,-16)
    c.strokeStyle='#f0bcff';c.lineWidth=3;c.stroke()
    disk(c,49,-16,15+2*Math.sin(t*4),'#ffefa658')
    disk(c,49,-16,8,e.lure?'#ff5577':'#fff0aa','#ffb16e',2)
    for(let i=-2;i<=2;i++)line(c,[i*9-4,12,i*9,23-Math.abs(i*3),i*9+4,12],'',0,'#fffcd3')
  }
  if(e.role===2){
    line(c,[18,4,48,-16+Math.sin(e.beat*PI)*16],'#fff6d8',3)
    for(const k of [-1,1]){
      disk(c,38*k,16,8,'#bfdcff')
      line(c,[38*k+6,16,38*k+6,-10,38*k+11,-5],'#bfdcff',3)
    }
  }
  if(e.open>0)disk(c,0,0,47,'','#8cffe9',2)
  c.restore()
  if(e.moon){
    line(c,[x,y,e.moon.x,e.moon.y],'#eabbfa',1)
    disk(c,e.moon.x,e.moon.y,16,'#ffcf76','#fffbc6',2)
    disk(c,e.moon.x+5,e.moon.y-3,12,'#312448')
  }
}
function skyWhale(c,s){
  c.save();c.translate(s.x,s.y);c.scale(Math.cos(s.age*1.3)<0?-1:1,1)
  const p=new Path2D('M45 0Q38 -34 -16 -8L-37 -4Q-42 -23 -59 -22L-49 -3L-59 11Q-46 16 -35 3Q29 43 45 0Z')
  c.fillStyle='#8876e6';c.fill(p);c.strokeStyle='#f6e1ff';c.lineWidth=2;c.stroke(p)
  disk(c,14,9,22,'#debeff','',0,.35);disk(c,29,-4,3,'#20142c')
  for(let k=-2;k<=2;k++)star(c,k*10-5,Math.cos(k*4)*5-4,4,'#ffedae')
  c.restore()
}
function drawScore(c,t){
  const v=g.v
  if(v.depth)for(let i=0;i<6;i++){
    const a=t*.2+i*TAU/6
    disk(c,200+140*Math.cos(a),g.H*.5+190*Math.sin(a),115,'#784bc315','#cc88ff44',1)
  }
  if(v.weather)for(let i=0;i<24;i++){
    const x=(i*127+32*Math.sin(i+t*.3))%420,y=(i*63+(p.still?0:t*38))%g.H
    if(v.weather===2)line(c,[x-55,y,x,y-132,x+10,y-310],'#79ffe315',15)
    else if(v.weather===1)disk(c,x,y,4,'#ffe67e80','#ff9d5177',2,1.4)
    else star(c,x,y,4,'#e3bdff99')
  }
  for(const wave of v.waves){
    for(let j=0;j<4;j++){
      const pts=[]
      for(let x=-5;x<=405;x+=5)pts.push(x,wave.y-wave.dy*j*11+Math.sin(x*.048+t*11+j)*9)
      line(c,pts,['#fffadc','#9cffff','#35d8ec','#217db5'][j],6)
    }
  }
  for(const o of v.stars)star(c,o.x,o.y,10,'#fffdbc')
  if(v.sun>0){
    const s=solar()
    disk(c,s.x,s.y,33,'#ff985666')
    disk(c,s.x,s.y,17,'#ffcc54','#fff8b2',2)
    for(let j=0;j<10;j++)star(c,s.x+24*Math.cos(t+j*TAU/10),s.y+24*Math.sin(t+j*TAU/10),4,'#ffde80')
  }
  if(v.mirrorSun>0){
    const s=solar(reflection())
    disk(c,s.x,s.y,26,'#c599ff66')
    disk(c,s.x,s.y,13,'#ae95ff','#fff8f2',2)
    star(c,s.x,s.y,11,'#ffffff')
  }
  if(power(1))shadeBoat(c,reflection())
  for(const e of g.enemies)if(e.role===2){
    const hit=e.beat<.28||e.beat>1.72
    disk(c,g.x,g.y,36,hit?'#ffe78e45':'','#ffdd6e',2)
    disk(c,g.x,g.y,36+e.beat*47,'',hit?'#fffacd':'#97dcff',3)
  }
}
function bottle(c,x,y){
  disk(c,x,y,23,'#91ffdd38','#89ffe4',1.5)
  c.save();c.translate(x,y);c.rotate(.44)
  line(c,[-4,-12,-4,-5,-9,0,-9,14,9,14,9,0,4,-5,4,-12,-4,-12],'#c4fff0',2,'#148888')
  line(c,[-4,-14,4,-14],'#ffa266',5)
  star(c,0,5,6,'#fff18e');c.restore()
}
