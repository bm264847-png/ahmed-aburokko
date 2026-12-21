// The hero is staged in a 1000 × 830 space. All timing is in seconds.
const crewFrame=(()=>{
 const screen=$('#build'),g=screen.getContext('2d'),toggle=$('#crewToggle')
 const sheets=[0,1,2].map(i=>{const img=new Image;img.src='assets/crew-'+i+'.png';return img})
 const turns=new Image;turns.src='assets/turn.webp'
 const mark=new Path2D
 document.querySelectorAll('.brand path').forEach(p=>mark.addPath(new Path2D(p.getAttribute('d'))))
 const preference=matchMedia('(prefers-reduced-motion:reduce)')
 const blue='#2147ff',ink='#111528',white='#fff',tau=Math.PI*2
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
 const spring=(x,a,d)=>{const u=clamp((x-a)/d);return 1-(1-u)**3*Math.cos(u*7)}
 let clock=0,paused=false,lastWidth=0,rest=false,pan=0,aim=0
 // Motion stays local. Only subscribe after an explicit tap.
 const tilt=document.createElement('button')
 tilt.id='crewTilt';toggle.before(tilt);tilt.textContent='Tilt to play'
 tilt.setAttribute('aria-pressed','false')
 let gravity=null,held=null,timeout,origin=null,hover=null
 const actors=[ [160,520],[855,163],[480,596] ].map(([x,y])=>({x,y,dx:0,dy:0,vx:0,vy:0,spin:0,omega:0}))
 function disable(label='Tilt to play'){
  clearTimeout(timeout);gravity=origin=null
  removeEventListener('deviceorientation',sense)
  tilt.textContent=label;tilt.setAttribute('aria-pressed','false')
 }
 function sense(e){
  if(e.gamma==null||e.beta==null)return
  clearTimeout(timeout)
  let a=(window.screen.orientation?.angle||window.orientation||0)*PI/180
  const b=e.beta*PI/180,r=e.gamma*PI/180
  let x=sin(r)*Math.abs(cos(b)),y=sin(b)
  const X=x*cos(a)+y*sin(a),Y=y*cos(a)-x*sin(a)
  if(!origin)origin=[X,Y]
  const axis=n=>Math.sign(n)*clamp((Math.abs(n)-.045)*2.25)
  gravity={x:axis(X-origin[0]),y:axis(Y-origin[1])}
  tilt.textContent='Tilt on · Stop';tilt.setAttribute('aria-pressed','true')
 }
 tilt.onclick=async()=>{
  if(tilt.getAttribute('aria-pressed')==='true')return disable()
  const D=window.DeviceOrientationEvent
  try{
   if(!D||D.requestPermission&&await D.requestPermission()!=='granted')return disable('Drag instead')
   if(paused)return
   tilt.textContent='Hold steady…';tilt.setAttribute('aria-pressed','true')
   addEventListener('deviceorientation',sense)
   timeout=setTimeout(()=>disable('Drag instead'),2300)
  }catch{disable('Drag instead')}
 }
 const point=e=>{
  const r=screen.getBoundingClientRect()
  return {x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*830/r.height}
 }
 function pick(p){
  return actors.findLast(o=>Math.hypot(p.x-o.x-o.dx,(p.y-o.y-o.dy)*.71)<124)
 }
 screen.onpointerdown=e=>{
  if(paused||e.button!==0||held)return
  let p=point(e),o=pick(p)
  screen.setPointerCapture(e.pointerId)
  if(o)held={o,id:e.pointerId,p,start:p,x:o.x+o.dx-p.x,y:o.y+o.dy-p.y}
  else for(let a of actors){
   const angle=Math.atan2(a.y-p.y,a.x-p.x)
   a.vx+=cos(angle)*600;a.vy+=sin(angle)*500-280;a.omega+=cos(angle)*4
  }
 }
 screen.onpointermove=e=>{
  if(paused)return
  let p=point(e);aim=p.x/1000-.5
  if(held&&held.id===e.pointerId)held.p=p
  hover=e.pointerType==='mouse'?p:null
  screen.style.cursor=held?'grabbing':pick(p)?'grab':'default'
 }
 screen.onpointerleave=()=>{hover=null;aim=0}
 screen.onlostpointercapture=screen.onpointercancel=screen.onpointerup=e=>{
  if(!held||held.id!==e.pointerId)return
  let {o,p,start}=held
  if(Math.hypot(p.x-start.x,p.y-start.y)<10){
   o.vy=o.y<240?850:-1150;o.omega=o.x>500?-6:6
  }
  held=null;screen.style.cursor='grab'
 }
 function simulate(dt){
  const gx=gravity?.x||0,gy=gravity?.y||0
  for(const [i,o] of actors.entries()){
   const drag=held?.o===o
   let x=gx*710,y=gy*640+Math.abs(gx)*[ -132,0,40 ][i],angle=gx*1.36+gy*(i===0?-.64:.64)
   if(drag){
    x=held.p.x+held.x-o.x;y=held.p.y+held.y-o.y;angle=(x-o.dx)*.0045
   }else if(hover){
    const a=o.x-hover.x,b=o.y-hover.y,l=clamp(1-Math.hypot(a,b)/260)
    x+=a*.52*l;y+=b*.4*l;angle+=a*.003*l
   }
   const n=Math.ceil(dt/.012)||1,h=dt/n
   for(let j=0;j<n;j++){
    // Leave space for coworkers when they settle along the same edge.
    if(!drag&&(Math.abs(gx)+Math.abs(gy)>.02||held))for(const other of actors){
     if(other===o)continue
     const dx=o.x+o.dx-other.x-other.dx,dy=o.y+o.dy-other.y-other.dy
     const gap=Math.max(1,Math.hypot(dx,dy)),push=Math.max(0,250-gap)*170*h/gap
     o.vx+=dx*push;o.vy+=dy*push
    }
    const k=drag?370:gravity?30:67,d=drag?31:gravity?5:8
    o.vx+=((x-o.dx)*k-o.vx*d)*h;o.vy+=((y-o.dy)*k-o.vy*d)*h
    o.dx+=o.vx*h;o.dy+=o.vy*h
    o.omega+=((angle-o.spin)*49-o.omega*9)*h;o.spin+=o.omega*h
    if(Math.abs(x)+Math.abs(y)+Math.abs(o.dx)+Math.abs(o.dy)<1)continue
    const half=[157,131,179][i],rx=96+(half-96)*Math.abs(sin(o.spin)),ry=half-(half-96)*Math.abs(sin(o.spin))
    const bounce=(axis,v,center,min,max)=>{
     const value=o[axis]+center
     if(value<min||value>max){
      o[axis]=Math.max(min,Math.min(max,value))-center
      if((value<min)===(o[v]<0))o[v]*=-.46
     }
    }
    bounce('dx','vx',o.x,Math.min(rx,o.x),Math.max(1000-rx,o.x))
    bounce('dy','vy',o.y,Math.min(ry,o.y),Math.max(830-ry,o.y))
   }
  }
 }
 function offset(id,x,y,size){
  const o=actors[id];o.x=x;o.y=y-size*.49
  g.translate(o.x+o.dx,o.y+o.dy);g.rotate(o.spin);g.translate(-o.x,-o.y)
 }
 function sync(){
  held=hover=null;disable();tilt.disabled=false;tilt.hidden=preference.matches
  for(const o of actors)Object.assign(o,{dx:0,dy:0,vx:0,vy:0,spin:0,omega:0})
  pan=aim=0;paused=preference.matches;clock=paused?7.83:0;rest=false
  toggle.hidden=preference.matches;toggle.style.display=preference.matches?'none':'grid'
  toggle.textContent='Ⅱ';toggle.setAttribute('aria-label','Pause animation')
 }
 sync();preference.addEventListener('change',sync)
 toggle.onclick=()=>{paused=!paused;held=hover=null;tilt.disabled=paused;toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',paused?'Play animation':'Pause animation')}
 function box(x,y,w,h,r,color){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()
 }
 function line(x,y,X,Y,width,color){
  g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function ball(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function shadow(x,y,w,h,opacity=.22){
  g.save();g.translate(x,y);g.scale(w,h)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'rgba(12,21,64,'+opacity+')');grad.addColorStop(1,'rgba(22,31,63,0)')
  ball(0,0,1,grad);g.restore()
 }
 function metal(x,y,x2,y2,colors){
  const v=g.createLinearGradient(x,y,x2,y2)
  colors.forEach((color,i)=>v.addColorStop(i/(colors.length-1),color));return v
 }
 function actor(id,frame,x,y,size,rotation=0,stretch=1){
  g.save();offset(id,x,y,size);g.translate(x,y);g.rotate(rotation);g.scale(1/Math.sqrt(stretch),stretch)
  const bottom=[[496,496,495,504,508,507],[499,499,496,506,507,507],[503,503,502,469,505,504]][id][frame]
  g.drawImage(sheets[id],frame%3*512,Math.floor(frame/3)*512,512,512,-size/2,-bottom*size/512,size,size)
  g.restore()
 }
 // Offset each actor's take. The feet stay planted through the head turn.
 function reaction(row,x,y,size,t){
  let u=t-(row?5.78:5.48)
  const starts=[0,.51,1.01,1.51]
  let i=starts.filter(v=>u>=v).length-1
  i=Math.max(0,i)
  const step=u-starts[i],pulse=Math.sin(PI*clamp(step/.27))
  const cw=turns.naturalWidth/4,ch=turns.naturalHeight/2
  const dx=[[.55,.506,.515,.526],[.57,.495,.483,.50]][row][i]
  const tilt=(row?-1:1)*(.061*ease(u,.35,1.65)-.02+.026*pulse)
  g.save();offset(row,x,y,size);g.translate(x,y);g.rotate(tilt)
  g.scale(1,1+.024*pulse+.008*sin(5*t)-.027*ease(u,1.42,1.85))
  g.drawImage(turns,i*cw,row*ch,cw,ch,-size*dx,-size*.986,size,size)
  g.restore()
 }
 function flash(x,y,u,n=8){
  if(u<=0||u>=1)return
  for(let i=0;i<n;i++){
   const a=tau*i/n,r=10+u*41,end=r+21*(1-u)
   line(x+r*cos(a),y+r*sin(a),x+end*cos(a),y+end*sin(a),5*(1-u),i%2?blue:ink)
  }
 }
 function scaffold(x){
  g.save();g.translate(x,0)
  shadow(0,652,140,22)
  for(let k of [-1,1]){
   line(40*k,306,79*k,643,17,'#16296e')
   line(40*k,306,79*k,643,9,'#455fc8')
   box(79*k-15,636,30,15,5,ink)
  }
  for(let i=0;i<6;i++){
   let b=44+i*6.6,y=341+54*i
   box(-b,y,2*b,13,4,metal(0,y,0,y+13,['#e4ebff','#8291bd','#2d3d66']))
  }
  box(-103,297,206,20,6,ink);box(-103,296,206,12,5,'#475270');g.restore()
 }
 function build(t,X,Y){
  g.save();g.translate(X,Y)
  // Extruded browser shell and recessed page.
  shadow(278,383,350,33)
  box(10,13,531,375,33,'#0b1b73')
  box(6,7,531,375,33,'#1436c6')
  box(0,0,531,375,33,metal(55,0,400,380,['#648aff',blue,'#1035ef']))
  box(12,57,507,304,20,metal(80,70,320,360,['#ffffff','#f9faff','#c9d3ee']))
  for(let i=0;i<3;i++)ball(34+i*25,30,7.2,['#fff','#a6bcff','#7892ff'][i])
  box(130,19,310,22,11,'#0b218c99');box(156,27,125,5,2,'#a7c5ff')
  for(let i=0;i<3;i++)line(469,22+8*i,493,22+8*i,3,white)
  g.save();g.translate(40,124);g.scale(.056,.056);g.fillStyle=ink;g.fill(mark,'evenodd');g.restore()
  for(let i=0;i<3;i++)box(311+i*57,86,40,7,4,'#939fbe')
  const done=ease(t,4.05,4.5)
  const title='Ahmed'
  g.font='650 87px Inter, Arial';g.letterSpacing='-8px'
  let x=116
  for(let i=0;i<5;i++){
   let k=spring(t,.32+i*.63,.57),letter=title[i]
   if(k>0){
    g.save();g.translate(x,189-(1-k)*65);g.globalAlpha=clamp(k*1.7)
    g.fillStyle='#acb9dc';g.fillText(letter,0,5)
    g.fillStyle=ink;g.fillText(letter,0,0);g.restore()
   }
   x+=g.measureText(letter).width
  }
  g.letterSpacing='0px'
  if(done>0)ball(x+16,180,11*done,blue)
  for(let i=0;i<2;i++)box(53,271+i*24,(242-i*54)*ease(t,.45+i*.6,2.87+i*.6),11,6,'#b3bfdc')
  let c=spring(t,3.24,.74)
  if(c>0){
   g.save();g.translate(413,292);g.scale(c,c)
   box(-63,-23,126,51,26,'#10218e');box(-63,-26,126,50,26,blue)
   line(-18,0,18,0,4,white);line(7,-11,18,0,4,white);line(7,11,18,0,4,white);g.restore()
  }
  // A pointer jumps onto the button on the final key press.
  const click=ease(t,3.15,4.06)-ease(t,4.55,5.12)
  if(click>0){
   g.save();g.globalAlpha=click;g.translate(460,391-click*100);g.rotate(-.4)
   g.fillStyle=ink;g.strokeStyle=white;g.lineWidth=4
   const cursor=new Path2D('M0 0L30 61L9 53L9 81L-7 81L-7 53L-28 61Z');g.stroke(cursor);g.fill(cursor);g.restore()
   flash(460,296,(t-4.06)/.36)
  }
  g.restore()
 }
 function bubble(t){
  let k=spring(t,5.22,.38)*(1-ease(t,10.45,10.86))
  if(k<=0)return
  g.save();g.translate(Math.max(175,Math.min(825,actors[2].x+actors[2].dx)),Math.max(165,actors[2].y+actors[2].dy-288+76*Math.abs(sin(actors[2].spin))));g.scale(k,k);g.rotate(-.045)
  g.fillStyle='#13216a';g.shadowColor='#06185d4d';g.shadowBlur=20
  box(-165,-141,330,110,54,'#182778');g.shadowBlur=0
  box(-165,-148,330,110,54,blue)
  g.fillStyle=blue;g.fill(new Path2D('M-15 -53L30 0L34 -56Z'))
  g.font='730 61px Inter, Arial';g.textAlign='center';g.letterSpacing='-3px';g.fillStyle=white
  g.fillText('All me.',0,-71);g.restore()
 }
 function draw(t){
  const w=screen.width/1000
  g.setTransform(w,0,0,w,0,0);g.clearRect(0,0,1000,830)
  const reset=ease(t,10.7,11.6)
  const shove=ease(t,.12,1.04)*.47+ease(t,1.22,2.31)*.53-reset
  const hit=[.78,1.91,3.04,4.17].filter(h=>t>=h).pop()
  const since=hit===undefined?99:t-hit
  const recoil=sin(since*38)*Math.exp(-since*10)
  const X=253+32*shove+pan*8,Y=208+recoil*9
  shadow(510,693,495,65,.17)
  scaffold(855+pan*10)
  build(t,X,Y)
  // Left worker pushes, slips, catches himself, then folds his arms.
  const kick=(start,duration)=>sin(PI*clamp((t-start)/duration))
  const slip=kick(.87,.51),step=kick(2.24,.54)
  const straighten=ease(t,4.28,4.83)-ease(t,10.76,11.49)
  const effort=kick(.08,.8)+kick(1.41,.82)+kick(2.93,.65)
  let a=t<.32?1:t<.87?0:t<1.32?2:t<1.68?1:t<2.25?0:t<2.8?2:t<3.42?1:t<4.48?0:t<4.76?3:t<7.42?4:t<10.66?5:t<11.25?4:1
  let left=X-121+17*effort-9*straighten
  shadow(left+actors[0].dx,683,147,21,.32/(1+Math.abs(actors[0].dy)/65))
  if(t>=4.76&&t<7.42)reaction(0,left,681,317,t)
  else actor(0,a,left,681-17*slip-10*step-18*kick(4.47,.36),324,
    -.049*slip+.012*sin(5*t)+recoil*.035+.079*kick(4.36,.49)+.034*kick(7.42,.27),
    1-.053*effort+.02*slip-.052*kick(7.42,.25)-.06*kick(10.64,.42))
  if(a===2&&Math.hypot(actors[0].dx,actors[0].dy)<30)for(let j=0;j<3;j++)line(left-65,597+j*12,left-110-j*9,597+j*12,4,'#8595b8')
  // Anticipation, strike, recoil, then the delayed double take.
  let beat=(t+.35)%1.13
  let b=t<4.52?(beat<.22?2:beat<.37?1:beat<.99?0:1):t<4.75?3:t<9.31?4:t<10.72?5:t<11.3?4:1
  let ledge=855+pan*10
  const swing=t<4.52?sin(beat*tau/1.13):0
  shadow(ledge,298,99,10,.5/(1+Math.hypot(actors[1].dx,actors[1].dy)/35))
  if(t>=4.75&&t<9.31)reaction(1,ledge,297,261,t)
  else actor(1,b,ledge,297,267,-.085*swing+.014*sin(t*6)+recoil*.056-.088*kick(9.31,.35),
    1-.049*swing-.067*kick(9.31,.38)+.012*sin(t*5))
  if(Math.hypot(actors[1].dx,actors[1].dy)<30)flash(X+483,Y+20,since/.32)
  // The coder presses Enter and leaps forward in a ballistic arc.
  const j=clamp((t-4.4)/.76),jump=4*j*(1-j)
  const forward=ease(t,4.4,5.18)-ease(t,10.7,11.36)
  let x=480+24*forward-pan*16,y=754+25*forward
  let coder=t<3.5?0:t<4.06?1:t<4.4?2:t<5.16?3:t<8.47?4:t<10.87?5:0
  shadow(x+actors[2].dx,y+1,155-60*jump,22,(.36-jump*.23)/(1+Math.abs(actors[2].dy)/70))
  const crouch=kick(4.08,.32)+kick(5.16,.24),flinch=kick(8.47,.27)
  const boast=kick(5.39,.38)+kick(5.8,.35)
  actor(2,coder,x,y-jump*184,316+73*forward,
    jump*.16+.013*sin(t*6)+(t<3.5?.024*sin(t*15):0)-flinch*.067+.036*boast,
    1+.011*sin(t*5)-.112*crouch+.043*boast-.048*flinch-.056*kick(10.69,.36))
  if(t<3.5&&Math.abs(actors[2].dx)+Math.abs(actors[2].dy)<45)for(let i=0;i<3;i++){
   let h=(t*2+i/3)%1
   g.globalAlpha=1-h;line(x+114+14*i,618-55*h,x+120+14*i,608-55*h,4,blue)
  }
  g.globalAlpha=1
  if(t>=4.08&&t<5.86)for(let i=0;i<46;i++){
   const q=(t-4.08)/1.78
   let x=538+sin(i*42)*q*472,y=432-(430+180*cos(i*13))*q*2+1570*q*q
   g.save();g.translate(x,y);g.rotate(i+q*14);g.globalAlpha=1-q;box(-5,-8,10,16,2,[blue,'#97acff',ink][i%3]);g.restore()
  }
  bubble(t)
  if(t>7.26&&t<10.47){
   g.fillStyle=ink;g.font='780 54px Inter, Arial';g.fillText('?!',left-28+actors[0].dx,Math.max(56,333+actors[0].dy))
   for(let i=0;i<3;i++)ball(ledge-101+i*21+actors[1].dx,64+actors[1].dy,6*ease(t,7.57+i*.19,7.78+i*.19),ink)
  }
 }
 return (dt,scroll)=>{
  if(!turns.naturalWidth||!sheets.every(i=>i.naturalWidth))return
  let width=Math.round(screen.clientWidth*Math.min(2,devicePixelRatio*1.25))
  if(width!==lastWidth){screen.width=lastWidth=width;screen.height=width*.83;rest=false}
  if(rest&&paused)return
  if(!paused&&!$('.splash')){simulate(dt);clock=(clock+dt)%11.6;pan+=(aim-pan)*Math.min(dt*6,1)}
  screen.style.translate=preference.matches?'none':'0 '+scroll*8+'%'
  draw(clock);rest=paused
 }
})()