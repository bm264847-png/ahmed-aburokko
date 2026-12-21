// One travelling pressure wave drives the light, grain and suspended stone.
const current=(t,h)=>1.8*t-4.6*h+.42*Math.sin(.91*t+h)
function drawField(x,feet,height,t,amount,front){
 if(amount<=0)return
 const g=ctx,{sin,cos,PI}=Math,turn=PI*2
 const size=Math.min(height,W*.215)
 const rise=(feet-H*.38)/size
 g.save();g.translate(x,feet);g.scale(size,size)
 const pulse=.5+.5*sin(current(t,0))
 function glow(cx,cy,rx,ry,strength){
  g.save();g.translate(cx,cy);g.scale(rx,ry)
  let grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'rgba(204,239,255,'+strength+')')
  grad.addColorStop(.42,'rgba(101,180,255,'+strength*.38+')');grad.addColorStop(1,'rgba(48,124,235,0)')
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 }
 function flow(u,a,band,drift){
  let wave=current(t,u)
  let r=band*(1+.15*cos(6*u+t)+.04*sin(3*a+t))
  return [r*cos(a)+.18*sin(wave)*sin(PI*u),-rise*u+r*.20*sin(a)+drift]
 }
 g.globalCompositeOperation='lighter'
 g.globalAlpha=amount
 if(!front){
  glow(0,-.55,.97,1.28,.38+.19*pulse)
  glow(0,-.02,2.55,.21,.45)
  for(let j=0;j<18;j++){
   let u=j/18
   glow(.18*sin(current(t,u))*sin(PI*u),-rise*u,.52+u*.43,.36,.055+.045*sin(current(t,u)))
  }
 }
 // Broken, layered filaments. Open paths keep the sky visible between them.
 for(let j=0;j<11;j++){
  let base=j*2.4+.92*t,band=.65+(j%4)*.34
  let start=(j*.161+t*.071)%1
  for(let k=0;k<4;k++){
   g.beginPath();let active=false
   for(let i=0;i<=76;i++){
    let q=i/76,u=start+q*.52-.26
    let a=base+3.7*q+sin(4*u+t)*.25
    if(u<.018||u>1||(front!==(sin(a)>0))){active=false;continue}
    const v=flow(u,a,band+k*.021,.018*k+.033*sin(a*3+k*.4+t))
    if(!active)g.moveTo(...v);else g.lineTo(...v)
    active=true
   }
   let intensity=sin(PI*start)**.65*(.66+.29*sin(base+t))
   g.globalAlpha=amount*intensity*(k===0?.58:.26)
   const grad=g.createLinearGradient(0,-rise*(start-.26),0,-rise*(start+.26))
   grad.addColorStop(0,'rgba(147,198,255,0)')
   grad.addColorStop(.5,k===0?'#e5f8ff':'#8accff')
   grad.addColorStop(1,'rgba(188,230,255,0)')
   g.strokeStyle=grad;g.lineWidth=(k===0?1.12:.52)/size;g.stroke()
   if(k===0){g.globalAlpha*=.15;g.lineWidth=6/size;g.stroke()}
  }
 }
 for(let i=0;i<590;i++){
  const [b,r,y,k,l]=dots[i]
  let u=(k+t*(.091+.044*l))%1,a=b+4.5*u+.74*t
  if(front!==(sin(a)>0))continue
  let [dx,dy]=flow(u,a,.45+1.57*r,y*.1)
  g.globalAlpha=amount*Math.sin(u*PI)**.5*(.38+.35*sin(t*3+b+u*11))
  let d=(.36+l*l*.99)/size
  g.fillStyle='#c8e8ff';g.beginPath();g.arc(dx,dy,d,0,turn);g.fill()
 }
 // Stones travel in depth, lift as the wave arrives and settle under gravity.
 g.globalCompositeOperation='source-over'
 for(let i=0;i<94;i++){
  const [b,r,y,k,l]=dots[i+910]
  let a=b+t*(.30+.52*(1-r)),z=sin(a)
  if(front!==(z>0))continue
  let d=.56+r*2.34,wave=current(t,d*.26)+y
  let loft=(.5+.5*sin(wave))**1.4*(.09+k*k*1.18)+.015
  let rx=d*cos(a)+.09*sin(wave),ground=d*.17*z-.03
  let rad=(.012+.046*l*l)*(1+.23*z)
  const clarity=1-(1-ease(.25,.51,Math.abs(rx)))*ease(.05,.18,loft)
  g.save()
  g.fillStyle='#111a2c';g.globalAlpha=amount*.48/(1+loft*8)
  g.beginPath();g.ellipse(rx,ground,rad*1.7,rad*.45,0,0,turn);g.fill()
  g.globalAlpha=amount*clarity*(.84+.13*z)
  g.translate(rx,ground-loft);g.rotate(b+t*y*1.7);g.scale(rad,rad)
  g.beginPath();g.moveTo(-1,.11);g.lineTo(-.41,-.87);g.lineTo(.61,-.64);g.lineTo(1,.29);g.lineTo(.18,.88);g.lineTo(-.75,.59);g.closePath()
  g.fillStyle='#111723';g.fill()
  g.beginPath();g.moveTo(-1,.11);g.lineTo(-.41,-.87);g.lineTo(.61,-.64);g.lineTo(.13,-.1);g.closePath()
  g.fillStyle='rgb('+[107,140,174].map(n=>Math.round(n*(.87+.45*sin(a+t)))).join(',')+')';g.fill()
  g.restore()
 }
 g.restore()
}