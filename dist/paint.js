const sea=document.getElementById('sea'),pen=sea.getContext('2d',{alpha:false}),sprites=new Map()
let backdrop,decor=[],backKey,ratio=1
function disk(c,x,y,r,fill,stroke='',w=1,sy=1){
c.beginPath();c.ellipse(x,y,Math.max(.01,r),Math.max(.01,r*sy),0,0,TAU)
if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function line(c,points,color,w=1,fill=''){
c.beginPath()
for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
if(fill){c.fillStyle=fill;c.fill()}
if(color){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
}
function star(c,x,y,r,color){
line(c,[x,y-r*1.25,x+r*.24,y-r*.22,x+r,y,x+r*.24,y+r*.22,x,y+r*1.25,x-r*.24,y+r*.22,x-r,y,x-r*.24,y-r*.22],'',0,color)
}
function tile(w,h,s){let a=document.createElement('canvas');a.width=Math.round(w*s);a.height=Math.round(h*s)
let c=a.getContext('2d');c.scale(s,s);c.lineJoin='round';c.lineCap='round';return c}
function playerImage(k){
if(sprites.has('p'+k))return sprites.get('p'+k)
let b=boats[k],img=new Image()
img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-72 -52 144 84" width="192" height="112">${boat(b[3],b[4])}</svg>`)
sprites.set('p'+k,img);return img
}
function water(){
ratio=Math.min(2,window.devicePixelRatio||1)
sea.width=W*ratio;sea.height=g.H*ratio
pen.setTransform(ratio,0,0,ratio,0,0);pen.lineCap='round';pen.lineJoin='round'
let h=g.H,c=tile(W,h,ratio),r=dice(800+g.zone),[, ,hi,lo,shine]=waters[g.zone]
if(g.v.depth||g.v.land>=0){
  hi=['#306554','#624792','#274986','#94425c'][(g.v.depth?g.v.depth:g.v.land)%4]
  lo='#120f34';shine='#ffd9ef'
}
let grad=c.createRadialGradient(185,215,20,215,350,h*.7)
grad.addColorStop(0,hi);grad.addColorStop(.78,lo);grad.addColorStop(1,'#071827')
c.fillStyle=grad;c.fillRect(0,0,W,h)
c.globalAlpha=.12
for(let i=0;i<130;i++){
let x=r()*W,y=r()*h
for(let j=0;j<3;j++)disk(c,x,y,9+j*5,'',shine,.7,.24)
}
for(let i=0;i<100;i++){
let x=r()*W,y=r()*h
line(c,[x,y,x+5,y-1,x+18,y,x+32,y-1],shine,r()*2)
}
for(let j=0;j<6;j++){
c.save();c.translate(r()*W,r()*h);c.rotate(r()*6)
for(let i=0;i<6;i++){
let x=r()*97,y=r()*54
disk(c,x,y,11,'#041629','',0,.32);line(c,[x-9,y,x-18,y-5,x-16,y,x-18,y+6],'',0,'#041629')
}
c.restore()
}
c.globalAlpha=.42
for(let i=0;i<19;i++){
let x=r()<.5?-28:418,y=r()*h
for(let j=0;j<4;j++){
disk(c,x,y,34+j*4,'',shine,.8,.65)
}
for(let j=0;j<5;j++){
let a=x+r()*31-15,b=y+r()*51-25,z=r()*15+10
disk(c,a,b,z,'#091a2b',lo,2,.9)
line(c,[a-z*.8,b-z*.4,a,b-z*.8,a+z*.6,b-z*.5],hi,2)
}}
c.globalAlpha=.7
for(let i=0;i<180;i++)disk(c,r()*W,r()*h,r()*1.1,shine)
decor=Array.from({length:56},(_,i)=>({x:r()*W,y:r()*h,s:r()*3+1,t:r()*7}))
backdrop=c.canvas;backKey=seaKey()
}
function mask(type,z){
let key=type===7?7+z:type
if(sprites.has(key))return sprites.get(key)
let c=tile(100,100,2),a=['#ef6446','#c977ee','#ff934f','#cc4660','#ff9069','#f54427','#b47bef','#e45457','#e39449','#66a2ff','#f45525','#966adf'][key],
ink='#1a1731',light='#fff1c6',gold='#ffd275',boss=type===7
c.translate(50,50)
function shape(d,b=a,stroke=ink,w=2.4){let path=new Path2D(d);c.fillStyle=b;c.fill(path);c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
if(boss){
disk(c,0,0,36,'#120e2466',gold,1.25)
for(let i=0;i<12;i++){star(c,0,36,3,gold);c.rotate(TAU/12)}
}
for(let i of [-1,1]){
c.save();c.scale(i,1)
if([1,5,9,11].includes(key)){
for(let k=0;k<3;k++){
let x=3+k*6
shape(`M${x} 6q10 14 0 21l-1 -1q5 -12 -5 -19`,k%2?ink:a,ink,1.6)
}}
if([2,4,8,10].includes(key))shape('M14 -6Q27 -6 30 -25Q15 -18 6 -16L0 -25L0 15L11 21Q15 12 30 7L19 4Z')
if([0,3,7].includes(key)){
shape('M9 8Q28 0 26 21L22 15L12 16ZM15 1L23 -11L27 -11L24 3Z')
shape('M20 -7Q12 -15 23 -23L23 -14L31 -22Q36 -9 26 -6Z')
}
if([6,8,11].includes(key))shape('M9 5Q29 0 28 -20Q24 -14 12 -13L6 -25L3 1Z',light)
c.restore()
}
if(key===5){
shape('M-12 -22H12V-16H-12ZM-10 13H10V18H-10Z',gold)
disk(c,0,-2,18,a,ink,3)
for(let j=-1;j<=1;j++)line(c,[-15,j*6,14,j*6],gold,1.4)
}else if(key===1||key===9){
shape('M-23 5C-20 -31 21 -31 23 5L16 10L8 6L0 11L-8 6L-16 10Z')
}else if([2,4,6,8,11].includes(key))shape('M0 -25Q15 -13 18 -4Q22 12 0 22Q-22 13 -18 -4Q-15 -13 0 -25Z')
else disk(c,0,0,19,a,ink,2.6,.91)
shape('M-15 -3Q0 3 15 -3C19 14 -19 14 -15 -3Z',ink,ink,1)
for(let i of [-1,1]){
c.save();c.scale(i,1)
shape('M4 3L12 0Q11 7 5 6Z',light,gold,.75)
line(c,[7,-10,11,-8,15,-9],light,1.8)
c.restore()
}
if(boss||key===3){
shape('M-15 -15L-21 -30L-7 -22L0 -35L8 -22L21 -30L15 -15Q0 -11 -15 -15',gold)
star(c,0,-22,5,ink)
}
star(c,0,-8,5,light)
sprites.set(key,c.canvas);return c.canvas
}
function seaKey(){return [g.zone,g.H,g.v.depth,g.v.land].join('/')}
function drawEnemy(e,t){
const c=pen,r=e.r,x=e.x,y=e.y,d=r*(e.boss?2.07:2.45)
if(e.wind>0){
let a=e.dir
line(c,[x,y,x+Math.cos(a)*250,y+Math.sin(a)*250],'#ff584e77',12)
line(c,[x,y,x+Math.cos(a)*250,y+Math.sin(a)*250],'#ffd1a8',1.5)}
disk(c,x,y+r*.84,r*1.36,'#06142d77','#a3d9dd77',1,.37)
if(e.elite)disk(c,x,y,r+8,'#ef6e4022','#ffe57a',1.6)
if(e.boss)bossArt(c,e,t)
else{c.save();c.translate(x,y+Math.sin(e.age*4+e.phase)*1.65);c.rotate(Math.sin(e.age*3)*.13)
c.drawImage(mask(e.type,g.zone),-d,-d,d*2,d*2);c.restore()}
if(e.regent){
  line(c,[x-21,y-31,x-25,y-52,x-9,y-42,x,y-59,x+9,y-42,x+25,y-52,x+21,y-31,x-21,y-31],'#53223a',2,'#ffdc68')
  if(e.cracked)line(c,[x,y-55,x-4,y-45,x+4,y-42,x,y-32],'#53223a',3)
  else star(c,x,y-41,7,'#e74450')
  disk(c,x,y,40,'','#ffb573',1.6)
}else if(e.expedition)star(c,x,y-30,7,'#ffb477')
if(e.ward){
  disk(c,x,y,r+7,'#ffb53844','#ffc44f',2.3)
  const a=y-r-7
  line(c,[x-6,a-3,x,a-6,x+6,a-3,x+5,a+3,x,a+7,x-5,a+3,x-6,a-3],'#fff3af',1.2,'#a87327')
}
if(e.heat>0)star(c,x-r,y-4,6,'#ffb15d')
if(e.chill>0||e.freeze>0||e.shield>0)disk(c,x,y,r+3,'#74dbff44',e.shield>0?'#ffdf89':'#8eeaff',2)
if(e.flash>0)disk(c,x,y,r,'#fff8d28c')
if(!e.boss&&!e.regent&&e.hp<e.max){line(c,[x-r,y-r-8,x+r,y-r-8],'#0b2035',4);line(c,[x-r,y-r-8,x-r+2*r*e.hp/e.max,y-r-8],'#ff9877',2)}
}
function track(a,close,color,w){
if(a.length<2)return
let c=pen;c.beginPath();for(let p of a)c.lineTo(p.x,p.y)
if(close){c.closePath();c.fillStyle='#76efcc55';c.fill()}
c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function draw(dt){
if(!g)return
if(backKey!==seaKey())water()
let c=pen,t=g.clock,h=g.H,ready=readyBell()
c.drawImage(backdrop,0,0,W,h)
for(let [i,d] of decor.entries()){
let y=(d.y+t*(d.s+3))%h,x=d.x+6*Math.sin(t+d.t)
if(i%5===0){c.save();c.translate(x,y);c.rotate(d.t+t*.56);disk(c,0,0,d.s+1,'#ff916a99','',0,.46);c.restore()}
else {c.globalAlpha=.25+.25*Math.sin(t*2+d.t);star(c,x,y,d.s,'#eee9ae');c.globalAlpha=1}
}
for(let a of g.hazards){
disk(c,a.x,a.y,a.r,'#ff313046','#ff8467',2)
disk(c,a.x,a.y,a.r*(1-a.t/a.d),'#ff462e67','#ffbb80',1)
}
track(g.trail,false,'#61e9e93a',10);track(g.trail,false,'#a1fff5ab',2)
drawScore(c,t)
legendFX(c)
drawChimes(c,t)
if(g.trial)drawTrial(c,g.trial)
for(let d of g.drops){
let x=d.x,y=d.y+2*Math.sin(t*4+d.x)
if(d.kind==='bottle')bottle(c,x,y)
else if(d.kind==='xp'){disk(c,x,y,8,'#67fff92b');star(c,x,y,5,'#98fff1')}
else if(d.kind==='heal'){disk(c,x,y,9,'#12826c','#a6ff93',1.4);line(c,[x-4,y,x+4,y],'#d9ffbe',3);line(c,[x,y-4,x,y+4],'#d9ffbe',3)}
else{disk(c,x,y,20+Math.sin(t*4)*3,'#ffe58433','#ffe07e',1.3)
line(c,[x,y-12,x,y+13],'#ffb542',5);disk(c,x,y,9,'#ff963d','#ffe685',2,1.1);star(c,x,y,6,'#fff1aa')}
}
drawSpirit(c)
for(let e of g.enemies)drawEnemy(e,t)
for(let b of g.shots){
let x=b.x,y=b.y
line(c,[x,y,x-Math.cos(b.a)*12,y-Math.sin(b.a)*12],b.crit?'#ffc03e':'#71ddff',4)
disk(c,x,y,b.crit?5:3.3,'#fffbe2',b.crit?'#fca313':'#8ffdfa',1)
}
let x=g.x,y=g.y
if(g.inv>0)disk(c,x,y,27,'#fce4953b','#fff1b5',2)
if(ready&&!school(5,6)){
c.setLineDash([3,9]);disk(c,x,y,range(),'#ffd97809','#ffdf8e9a',1.5);c.setLineDash([])}
disk(c,x,y+9,21,'#06162687','#a9f4f5',1,.32)
c.save();c.translate(x,y);c.scale(g.side,1);c.rotate(g.tilt*.62+.06*Math.sin(t*5))
let im=playerImage(g.ship);if(im.naturalWidth)c.drawImage(im,-25,-20,50,29)
c.restore()
disk(c,x,y,24,'','#03172966',2)
if(g.v.reserve)disk(c,x,y,28,'','#ffda59',2)
c.beginPath();c.arc(x,y,24,-1.57,g.charge*TAU-1.57);c.strokeStyle=ready?'#ffdc70':'#74fff0';c.lineWidth=2;c.stroke()
for(let i=0;i<stat('orbit');i++){let a=t*2.7+TAU*i/stat('orbit');star(c,x+Math.cos(a)*61,y+Math.sin(a)*61,9,'#a3efff')}
for(let f of fx){
f.t-=dt
let q=clamp(f.t/f.d,0,1),k=1-q
c.globalAlpha=Math.min(1,q*1.8)
if(f.kind==='impact')drawImpact(c,f,k,q)
else if(f.kind==='slash'){
  c.save();c.translate(f.x,f.y);c.rotate(f.a)
  for(const dir of [-1,1]){
    line(c,[0,0,f.r*.2,k*dir*18,f.r*.75,k*dir*13,f.r,0],'#a2fff5',1+q*3)
    for(let i=1;i<12;i++)star(c,i*f.r/12,dir*k*(15+14*Math.sin(i*8)),5*q,f.color)
  }
  line(c,[0,0,f.r,0],f.color,7*q)
  c.restore()
}
else if(f.kind==='ring')disk(c,f.x,f.y,f.r*(1-q*q),f.color+'20',f.color,1+q*5)
else if(f.kind==='pop'){
for(let i=0;i<7;i++)star(c,f.x+Math.cos(i*TAU/7)*f.r*k,f.y+Math.sin(i*TAU/7)*f.r*k,q*5,f.color)
}else if(f.kind==='arc'){
let a=f.a,pts=[]
for(let i=0;i<=8;i++){
let v=i===8||!i?0:i%2?5:-5
pts.push(f.x+Math.cos(a)*f.r*i/8+v,f.y+Math.sin(a)*f.r*i/8-v)}
line(c,pts,f.color,4);line(c,pts,'#fffff1',1.5)
}else if(f.kind==='hit'){c.strokeStyle='#ff5533';c.lineWidth=14*q;c.strokeRect(0,0,W,h)}
else if(f.kind==='text'){
c.textAlign='center';c.font='bold 15px Outfit';c.lineWidth=3;c.strokeStyle='#132138'
c.strokeText(f.text,clamp(f.x,28,372),f.y-33*k);c.fillStyle=f.color;c.fillText(f.text,clamp(f.x,28,372),f.y-33*k)
}
c.globalAlpha=1
}
fx=fx.filter(f=>f.t>0)
for(let b of g.bullets)if(!b.gone){
disk(c,b.x,b.y,b.r+3,'#ff3d3866');disk(c,b.x,b.y,b.r,'#fa2e35','#ffb479',1.5);disk(c,b.x,b.y,b.r*.42,'#fff1c9')}
if(finger){disk(c,finger.x,finger.y,30,'#07162744','#fffada77',1.5);disk(c,finger.x+input.x*26,finger.y+input.y*26,14,'#fff5ce66','#fff1cda8',1)}
showOverlay(c)
syncHud()
}
function drawTrial(c,t){
const x=t.x,y=t.y
if(t.i===3)return
let gold='#ffdb72'
if(t.i===0){
for(let o of t.stars){disk(c,o.x,o.y,21,'#ffd87933',gold,1.5);star(c,o.x,o.y,14,gold);star(c,o.x,o.y,7,'#fff8cf')}
}else if(t.i===1){
let dir=Math.sin(g.time*1.12+t.phase)>0?-1:1
disk(c,x,y,24,'#ffdb7233',gold)
c.save();c.translate(x,y);c.scale(dir,1)
line(c,[-8,0,-21,-10,-19,0,-21,10,-8,0],'#71372e',2,gold)
disk(c,0,0,14,gold,'#794736',2,.7);disk(c,7,-2,2,'#50232a');star(c,-4,0,7,'#fffce0');c.restore()
}else if(t.i===2){
c.setLineDash([6,6]);disk(c,x,y,27,'#ffdb721a',gold,1.6);c.setLineDash([])
disk(c,x,y,14,'#fff6d3',gold,3);star(c,x+4,y-6,7,'#ffb657')
}else{
disk(c,x,y,73,'#ffdb721c',gold,1.5)
c.beginPath();c.arc(x,y,73,-PI/2,TAU*t.progress/4-PI/2);c.lineWidth=6;c.strokeStyle=gold;c.stroke()
star(c,x,y,10,gold)
}
}

// Small hand-painted hanging bells. The sight line is the actual dash segment.
function chimeArt(locked,ready,i){
  const key='chime-'+locked+'-'+ready+i
  if(sprites.has(key))return sprites.get(key)
  const c=tile(72,80,2),ink='#542734',gold=tones[i]
  c.translate(36,38)
  const shape=(d,col,w=1.4)=>{
    const p=new Path2D(d);c.fillStyle=col;c.fill(p)
    if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)}
  }
  disk(c,0,0,24,locked?'#176258':'#0b2542',locked?'#fffde4':gold,locked?2.6:1.35)
  disk(c,0,0,21,'','#ffdf9944')
  disk(c,0,-13,4,'',gold,2)
  shape('M-2 9L1 9L5 25L0 22L-4 27Z','#ed4b2d')
  disk(c,0,11,3,gold,ink,1.2)
  shape('M-14 7Q-10 4 -10 -1C-10 -17 10 -17 10 -1Q10 4 14 7L13 9H-13Z',gold)
  shape('M1 -11Q10 -8 9 -1Q9 4 13 7H1Z','#1d245220',0)
  shape('M-12 4H12V7H-12Z','#f0652d',0)
  glyph(c,i,0,-1.5,5.4,'#091b36')
  disk(c,-5,-6,1.6,'#fff')
  for(let i of [-1,1])star(c,i*19,0,3,gold)
  if(locked)for(let i of [-1,1])star(c,i*23,-15,6,'#fffde4')
  if(!ready)disk(c,0,0,25,'#08253d85')
  sprites.set(key,c.canvas);return c.canvas
}
function drawChimes(c,t){
  const m=g.music,target=aimChime()
  const ready=readyBell()&&!m.dash
  if(target){
    const points=[g.x,g.y,target.x,target.y]
    line(c,points,'#fffbb626',26+stat('net')*9)
    line(c,points,'#12203c',4)
    line(c,points,'#ffda66',2)
    for(let i=0;i<4;i++){
      const k=(t*.67+i/4)%1
      star(c,g.x+(target.x-g.x)*k,g.y+(target.y-g.y)*k,4,'#fffdec')
    }
  }
  for(const b of m.bells){
    if(b.stolen){disk(c,b.x,b.y,18,'#120f32aa','#ca82d8',1);line(c,[b.x-7,b.y-7,b.x+7,b.y+7],'#ca82d8',3);continue}
    const active=b===target
    const rise=p.still?0:Math.sin(t*3+b.x)*1.8
    disk(c,b.x,b.y+23,22,'#0520317a','#bdfcfc77',1,.22)
    if(ready){
      const k=p.still?.4:(t*.78+b.y)%1
      c.globalAlpha=1-k
      disk(c,b.x,b.y,25+9*k,'',active?'#fffec2':tones[noteIndex(b)],active?3:1.3)
      c.globalAlpha=1
    }
    c.drawImage(chimeArt(active,ready,noteIndex(b)),b.x-32,b.y-34+rise,64,71)
    if(ready&&g.v.order.length===1){
      const code=g.v.order+b.note+m.bells.find(o=>o!==b).note
      const known=p.isle.songs[code]||g.v.casts.includes(code)
      if(known||p.help){
        c.save()
        c.textAlign='center';c.lineWidth=4;c.font='600 13px Outfit'
        c.strokeStyle='#071827';c.fillStyle=known?'#fff1c5':'#b5e9ff'
        const x=clamp(b.x,53,347),y=b.y+(b.y<g.H/2?41:-31),title=known?tunes[code][0]:'?'
        c.strokeText(title,x,y);c.fillText(title,x,y);c.restore()
      }
    }
  }
  if(m.dash){
    const d=m.dash
    line(c,[d.sx,d.sy,g.x,g.y],'#ffdf7077',30)
    line(c,[d.sx,d.sy,g.x,g.y],'#ffffd6',7)
  }
}
function spiritKoi(c,s){
  c.save();c.translate(s.x,s.y);c.rotate(s.a)
  if(legendary('hunger')){const scale=1+g.v.aura.size*.044;c.scale(scale,scale);rays(c,-9,0,48,s.age*3,'#ffc245b0')}
  const bend=Math.sin(13*s.age),tail=15*bend
  const draw=(d,col,edge='#ffd477',w=1.3)=>{
    const path=new Path2D(d);c.fillStyle=col;c.fill(path)
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path)}
  }
  disk(c,-12,0,47,'#ffd97821','',0,.57)
  for(const sign of [-1,1]){
    c.save();c.scale(1,sign)
    draw(`M-28 0Q-45 ${tail*sign+9} -67 ${tail*sign+19}Q-54 ${tail*sign-2} -30 -4`,'#f96b3e')
    draw(`M0 7Q-5 ${26+bend*4} -26 20Q-15 15 -14 5`,'#ff8849')
    c.restore()
  }
  draw(`M27 0C24 16 0 21 -20 10Q-37 ${bend*6} -44 ${tail*.6}Q-32 ${bend*6-1} -20 -10C1 -21 24 -16 27 0`,'#fff3c5')
  draw('M10 -12Q23 -6 19 1T7 8Q-1 6 4 0Q10 -5 1 -12Z','#f24e27','')
  draw('M-22 -8Q-10 -16 -6 -9Q-8 -5 -3 1Q0 10 -11 13Q-13 7 -21 6Z','#fa6839','')
  for(const sign of [-1,1]){
    disk(c,16,sign*8,2.8,'#0e2440','#ffbe65',1)
    c.beginPath();c.moveTo(24,sign*3);c.quadraticCurveTo(31,sign*16,11,sign*20+bend*3)
    c.strokeStyle='#ffe69d';c.lineWidth=1.5;c.stroke()
    star(c,-40,sign*(10+s.age*14%13),4,'#ffdf99')
  }
  c.restore()
}
function drawSpirit(c){
  const m=g.music,s=m.spirit
  if(!s)return
  c.save()
  c.globalAlpha=Math.min(1,s.age*5,s.time*3)
  if(m.id===4)skyWhale(c,s)
  if(m.harmony){
    if(m.id===0)spiritKoi(c,m.harmony)
    else if(m.id===4)skyWhale(c,m.harmony)
    else for(let i=0;i<7;i++)star(c,g.x+68*Math.cos(s.age*3+i*.9),g.y+68*Math.sin(s.age*3+i*.9),7,spirits[m.id].color)
  }
  if(m.id===0)spiritKoi(c,s)
  if(m.id===1)for(let i=0;i<5;i++){
    const a=s.age*3+TAU*i/5
    const x=g.x+Math.cos(a)*39,y=g.y+Math.sin(a)*39
    line(c,[x-3,y-5,x+4,y-2,x-4,y+2,x+3,y+5],'#70e6ff',3)
  }
  if(m.id===2)for(let i=0;i<2;i++){
    const o=twin(i),im=playerImage(3)
    disk(c,o.x,o.y,18,'#ba83ff55','#eacfff',1)
    if(im.naturalWidth)c.drawImage(im,o.x-20,o.y-16,40,23)
  }
  if(m.id===3)for(let i=0;i<6;i++){
    const o=petal(i)
    c.save();c.translate(o.x,o.y);c.rotate(i+s.age*2)
    for(let j=0;j<5;j++){disk(c,0,-7,4,'#ffa5c7','#fff0cb',1,1.54);c.rotate(TAU/5)}
    disk(c,0,0,3,'#fff7a9');c.restore()
  }
  c.restore()
}
