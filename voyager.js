// One lightweight overlay travels between the pinned stage and the footer.
const voyager=(()=>{
 const el=document.createElement('canvas'),ctx=el.getContext('2d')
 el.width=580;el.height=1024;el.id='traveler';el.hidden=true
 el.setAttribute('aria-hidden','true');document.body.append(el)
 const contact=$('#contact'),title=$('#contact>a'),eyes=$('.eyes')
 const shadow=document.createElement('div');shadow.className='footing';contact.append(shadow)
 const art=new Image;art.src=wardrobe
 const cuts=[
 [[0,0],[570,0],[570,456],[512,475],[512,1024],[0,1024]],
 [[570,0],[1055,0],[1055,1024],[512,1024],[512,475],[570,456]],
 [[1056,0],[1536,0],[1536,1024],[1056,1024]]]
 const origin=[0,502,1012]
 let rig,pose=-1,dock,last=-1,following=false
 function paint(id){
  if(id===pose)return
  pose=id
  el.style.filter=id===1?'drop-shadow(0 0 8px #83ceffbf)':'none'
  ctx.clearRect(0,0,580,1024)
  ctx.save();ctx.translate(-origin[id],0);ctx.beginPath()
  for(const pt of cuts[id])ctx.lineTo(...pt)
  ctx.closePath();ctx.clip();ctx.drawImage(art,0,0);ctx.restore()
 }
 function measure(){
  let r=title.getBoundingClientRect(),f=contact.getBoundingClientRect(),s=getComputedStyle(title)
  const test=document.createElement('canvas').getContext('2d')
  test.font=s.fontWeight+' '+s.fontSize+' Inter, Arial'
  let m=test.measureText('L'),size=Math.min(w*(mobile?.366:.295),h*.59)
  const range=document.createRange()
  range.setStart(title.firstChild,0);range.setEnd(title.firstChild,1)
  let ex=range.getBoundingClientRect().left+parseFloat(s.fontSize)*.116
  let ey=r.top-f.top+(r.height-m.actualBoundingBoxAscent)/2
  let x=ex-size*(478-290)/1024,y=ey+size*(512-327)/1024
  shadow.style.cssText='width:'+size*.43+'px;height:'+size*.048+'px;left:'+(x-size*.24)+'px;top:'+(y+size*.46)+'px'
  dock={x,y,size,eyes:eyes.getBoundingClientRect().top-f.top+eyes.offsetHeight/2}
 }
 const mix=(a,b,v)=>a+(b-a)*v
 // Position and apparent height beats follow the existing shader timeline.
 const keys=[[0,.32,.48,.59,-.26],[.09,.24,.51,.48,.21],[.17,.29,.61,.4,.94],
 [.245,.45,.55,.21,1.03],[.31,.5,.50,.219,.12],[.42,.61,.42,.38,-2.1],
 [.55,.4,.54,.37,-4.97],[.65,.57,.59,.38,-6.61],[.775,.46,.45,.29,-6.86],
 [.84,.5,.5,.22,-6.47],[.892,.50,.51,.145,-6.283],[.912,.506,.495,.182,-6.25],[.943,.55,.413,.48,-6.63],[.976,.56,.351,.562,-6.47],[1,.525,.344,.55,-6.32]]
 function gaze(x,y){
  eyes.style.setProperty('--x',x+'%');eyes.style.setProperty('--y',y+'%')
 }
 function frame(p,d,t,reduced){
  if(d<=-h){if(rig)rig.layer.hidden=true;el.hidden=true;last=-1;return}
  if(!art.complete||!art.naturalWidth)return
  if(!dock)measure()
  const top=contact.getBoundingClientRect().top
  const u=Math.max(0,Math.min(1,1-top/h))
  const landing=reduced?Number(u>.45):smooth(0,.796,u)
  if(u===1&&last===1&&pose===2&&!el.hidden&&dock.settled)return
  dock.settled=u===1
  if(u!==last){following=true;last=u}
  const k=Math.max(1,keys.findIndex(q=>q[0]>=p)),a=keys[k-1],b=keys[k]
  let q=(p-a[0])/(b[0]-a[0]);q=mix(q,q*q*(3-2*q),.65)
  const val=i=>mix(a[i],b[i],q)
  const s=Math.min(h,w*1.4),float=reduced?0:sin(t*1.33+p*30)*.014
  let x=val(1)*w,y=val(2)*h+float*h+Math.max(0,-d)
  let size=val(3)*s,angle=reduced?0:val(4)+float*3
  if(!reduced&&p>=.335&&p<.42)angle=mix(-.14,-2.1,smooth(.335,.42,p))+float*3
  if(reduced){x=.39*w;y=.49*h;size=.38*s}
  if(p<.335&&screenBox){
   const {cx,cy,width,height}=screenBox
   const push=reduce?0:smooth(.123,.171,p),pull=reduce?0:smooth(.196,.302,p)
   x=cx+width*.071*sin(PI*push)*(1-pull)
   y=cy+height*(reduce&&p>.121?.246:(float+.019+.26*push)*(1-pull))+Math.max(0,-d)
   size=Math.min(height,width*1.35)*(reduce?(p>.121?.31:.45):.74+.23*push-.79*pull+.07*smooth(.32,.335,p))
   if(!reduce)angle=-.21+.39*push-6.54*smooth(.229,.319,p)+float*3
  }
  if(u>0){
   // Follow the ground in footer coordinates. End with downward velocity
   // and very little sideways travel, then lock the planted foot to its shadow.
   const k=reduced?landing:Math.min(1,u/.805)
   const reach=1-(1-k)**2.3
   const apex=.31*k*(1-k)
   x=mix(x,dock.x,reach)-(reduced?0:size*.053*smooth(.53,.804,u)*(1-smooth(.825,.949,u)))
   y=mix(y,dock.y+.195*h,k*k)-apex*h+Math.min(0,top-.195*h)
   size=mix(size,dock.size,smooth(0,.96,k))
   angle=mix(angle+(reduced?0:2*PI),0,k)-.29*sin(PI*k)
   if(following){
    const dx=x-w/2,dy=y-size*.35-(top+dock.eyes),r=Math.max(1,Math.hypot(dx,dy))
    gaze(dx/r*42,dy/r*53)
   }
  }
  shadow.style.opacity=reduced?landing:smooth(.68,.81,u)
  if(!reduced){
   const down=smooth(.69,.805,u)
   shadow.style.transform='translateX('+(x-dock.x)+'px) scale('+(1.64-.64*down)+')'
  }else shadow.style.transform=''
  const end=reduced?landing:smooth(.966,.982,u)
  if(!reduced&&renderer&&end<1&&rig===undefined){
   try{rig=makeRig(art)}catch(error){console.warn(error);rig=null}
  }
  if(rig)rig.layer.hidden=reduced||end===1
  if(rig&&!rig.layer.hidden){
   const action=u<.805?u*.6/.805:.6+(u-.805)*.4/.195
   rig.animate(p,t,action,x,y,size,angle)
   rig.layer.style.opacity=end<.97?1:0
   if(end===0){el.hidden=true;pose=-1;return}
  }
  const id=end>.01?2:p>.335&&p<.551?1:0
  paint(id)
  el.style.opacity=rig&&!reduced?end:1
  const z=size/1024
  el.style.width='580px';el.style.height='1024px'
  el.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'rad) scale('+z+') translate(-290px,-512px)'
  el.hidden=false
 }
 addEventListener('resize',()=>dock=null);document.fonts.ready.then(()=>dock=null)
 return {frame,look(){if(last>.84){following=false;gaze(pointer.x*42,-pointer.y*46)}}}
})()
