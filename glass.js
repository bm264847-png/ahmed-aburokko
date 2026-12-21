// A shared render pass for the dust cloud, landscape and photographic portraits.
const $=s=>document.querySelector(s),T=THREE,clamp=n=>Math.min(1,Math.max(0,n)),ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const frames=plates.map(src=>{let im=new Image;im.src=src;return im})
const scene=$('#scene'),plate=document.createElement('canvas'),ctx=plate.getContext('2d')
let W,H,scale,px=.5,py=.4,trail=Array.from({length:14},(_,i)=>new T.Vector2(.5-i*.015,.6)),lastMove=-500
let gpu
try{gpu=new T.WebGLRenderer({canvas:scene,alpha:false})}catch{scene.replaceWith(plate)}
const output=new T.Scene,cam=new T.Camera,tex=new T.CanvasTexture(plate)
tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
const uni={pic:{value:tex},path:{value:trail},size:{value:1},age:{value:0},time:{value:0},photo:{value:0},shift:{value:0}}
output.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:uni,vertexShader:`
varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
varying vec2 v;uniform sampler2D pic;uniform vec2 path[14];uniform float age,size,time,photo,shift;
float hash(vec2 p){return fract(sin(dot(p,vec2(17.32,42.71)))*5398.42);}
void main(){
 vec2 ratio=vec2(size,1.),pos=v*ratio;
 // Short, overlapping capillary waves. Old samples spread and lose energy.
 vec2 slope=vec2(0.);
 float glint=0.;
 if(age>.001){
  float width=.059*min(1.,size*1.4);
  for(int i=0;i<14;i+=2){
   float lag=float(i)/13.;
   vec2 d=(pos-path[i]*ratio)/width;
   float r=length(d);
   float wave=r-.24-lag*.58-(1.-age)*.48;
   float envelope=exp(-wave*wave*15.)*(1.-lag)*age;
   vec2 n=d/max(.12,r);
   slope+=n*sin(12.*wave)*envelope;
   glint+=dot(n,vec2(-.6,.8))*cos(12.*wave)*envelope;
  }
 }
 vec2 uv=v+slope*min(1.,size*1.4)*.00125/ratio;
 float grain=hash(floor(gl_FragCoord.xy)+floor(time*15.));
 float scan=hash(vec2(floor(uv.y*61.),floor(time*9.)));
 uv.x+=shift*(scan-.5)*.21;
 if(photo>.01){
  uv+=photo*vec2(.002*sin(time+uv.y*16.),.003*cos(time+uv.x*13.));
  uv.y+=shift*.16*(hash(floor(uv*148.))-.5);
 }
 vec3 c=texture2D(pic,uv).rgb;
 if(photo>.001){
 float l=dot(c,vec3(.299,.587,.114));
 // Pulsing lidar scan, with the same UV displacement as the glass trail.
 vec2 grid=uv*ratio*210.;
 grid.x+=.5*mod(floor(grid.y),2.);
 vec2 cell=fract(grid)-.5;
 float dotLight=1.-smoothstep(.12+.2*l,.47+.11*l,length(cell));
 float scatter=hash(floor(grid));
 float streak=sin(uv.y*21.-time*1.6+sin(uv.x*12.+time));
 float sheen=pow(.5+.5*streak,8.);
 float halftone=l*(.32+dotLight*1.24+grain*.14)+dotLight*scatter*sheen*.29*smoothstep(.01,.17,l);
 vec2 h=(uv-vec2(.5,.20))*vec2(size,2.8);
 float radius=length(h);
 float angle=atan(h.y,h.x);
 float ripple=radius+.018*sin(angle*7.+time)+.013*cos(angle*15.-time*1.7)+.012*sin(h.x*31.+time*2.);
 float phase=ripple*85.-time*3.7;
 float waves=pow(max(0.,cos(phase)),19.)+.24*pow(max(0.,sin(phase*2.6)),6.);
 float arcs=smoothstep(.10,.35,radius)*(1.-smoothstep(.45,.93,radius))*(.6+.4*cos(angle*3.+time));
 float field=arcs*(.17+waves)*(.13+.87*pow(.5+.5*sin(phase*.14+angle*4.+time),3.));
 float col=floor(uv.x*size*97.);
 float rain=fract(uv.y*.6+time*(.06+.12*hash(vec2(col,6.)))+hash(vec2(col,1.)));
 float spark=step(.81,hash(vec2(col,3.)))*step(.76,fract(uv.x*size*97.))*pow(1.-rain,5.);
 spark*=hash(vec2(col,floor(uv.y*164.+time*3.)))*smoothstep(.16,.52,abs(h.x));
 vec3 toned=vec3(.72,.85,1.)*(halftone+field+spark+.27*shift*scan);
 c=mix(c,toned,photo);
 }

 c+=vec3(.019,.025,.032)*glint+.012*(grain-.5);
 gl_FragColor=vec4(c,1.);
}`})))
const dots=Array.from({length:6600},(_,i)=>{
 let a=Math.random()*6.283,r=Math.pow(Math.random(),.59),y=Math.random()*2-1
 return [a,r,y,Math.random(),Math.random()]
})
function fit(){tex.dispose();W=innerWidth;H=$('.pin').offsetHeight;scale=Math.min(1.5,devicePixelRatio,1780/W)
 plate.width=W*scale;plate.height=H*scale;ctx.setTransform(scale,0,0,scale,0,0)
 if(gpu)gpu.setSize(plate.width,plate.height,false)
 uni.size.value=W/H
}
fit();addEventListener('resize',fit)
addEventListener('pointermove',e=>{px=e.clientX/W;py=e.clientY/H
 const now=performance.now()
 if(now-lastMove>470)for(const point of trail)point.set(px,1-py)
 lastMove=now})
function cosmos(p,t){
 const bloom=ease(.377,.479,p)
 if(p<.48)heartSequence(p,t)
 if(!bloom)return
 p=clamp((p-.445)*2.27)
 let zoom=1-ease(.025,.7,p),s=Math.min(W,H),x=W*.5,y=H*(.39+.035*Math.sin(t*.33)),im=frames[0]
 ctx.globalAlpha=bloom;ctx.fillStyle='#08090d';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1
 if(im.naturalWidth){
 let height=Math.min(H*1.26,Math.max(H,W/1.777))*(1+zoom*.77),width=Math.max(W,height*(W<H?.99:1.777))
 ctx.globalAlpha=ease(.01,.35,p);ctx.drawImage(im,x-width*.5,H*.48-height*.48,width,height)
  const man=frames[6],feet=H*.48+height*.259
  if(man.naturalWidth){
   const high=height*.094,wide=high*man.width/man.height
   drawField(x,feet,high,t,ease(.165,.37,p),false)
   ctx.save();ctx.globalAlpha=ease(.14,.36,p)
   ctx.translate(x,feet);ctx.scale(high,high)
   const shadow=ctx.createRadialGradient(0,0,0,0,0,.55)
   shadow.addColorStop(0,'#071122bf');shadow.addColorStop(1,'#040b1300')
   ctx.save();ctx.scale(.8,.12);ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore()
   ctx.drawImage(man,-wide/high*.5,-.995,wide/high,1)
   ctx.restore()
   drawField(x,feet,high,t,ease(.165,.37,p),true)
  }
  ctx.globalAlpha=1
 }
 let energy=ease(.18,.41,p)
 let radius=s*(.095+.47*zoom)*(.07+.93*bloom)*(1+.12*energy*Math.sin(current(t,1))),a=t*.21+energy*(.49*t+.1*Math.sin(t*2))
 let halo=ctx.createRadialGradient(x,y,0,x,y,radius*1.44)
 halo.addColorStop(0,'#c0edff48');halo.addColorStop(1,'#6484ad00')
 ctx.globalAlpha=bloom;ctx.fillStyle=halo;ctx.fillRect(0,0,W,H)
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<dots.length;i++){
 let [angle,r,b,k,l]=dots[i],u=angle+a*(1.5-r)+2.3*b
 let R=(.3+.7*r)*(.54+.25*Math.sin(3*u+3*b+t*.4)+.16*Math.cos(7*b+t*.8))
 let X=R*Math.cos(u),Z=R*Math.sin(u),Y=b*.75*(.4+k*.7)+.13*Math.sin(u*2+t)
 let z=1/(1-Z*.84),ax=x+radius*z*(X*.9+.16*Math.sin(Y*6+t*.45)),ay=y+radius*z*(Y*.92+.13*Math.cos(X*7+t*.4))
 let d=Math.max(.38,radius*.008*z*(.17+l*l*1.44))
 if(i%13===0){ax=x+X*W*1.42;ay=y+Y*H;d*=.5}
 ctx.globalAlpha=bloom*Math.min(.9,(.08+.46*l)*z)*(.55+.45*zoom)
 ctx.fillStyle=i%31?'#b3c8cf':'#ffffff';ctx.beginPath();ctx.arc(ax,ay,d,0,6.284);ctx.fill()
 if(i%53===0){ctx.globalAlpha*=.19;ctx.beginPath();ctx.arc(ax,ay,d*3,0,6.284);ctx.fill()}
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
}
function paint(p,t,dt,now,slide,flash){
 const f=ease(.75,.835,p)
 if(f<1)cosmos(p,t)
 else {ctx.fillStyle='#03080d';ctx.fillRect(0,0,W,H)}
 if(f>0){
 let im=frames[slide+1]
 if(im.naturalWidth){
 const crop=[[.5,.46],[.44,.34],[.58,.27],[.6,.22]][slide],w=(slide===0?Math.max(W,H*1.49):Math.max(W,H*1.02))*(1+.03*Math.sin(t*.5)+.15*flash),h=w*im.height/im.width
 ctx.save();ctx.globalAlpha=f
 ctx.drawImage(im,W*.5-w*crop[0]+(quiet?0:px-.5)*5,H*.39-h*crop[1],w,h)
 let g=ctx.createRadialGradient(W*.5,H*.38,0,W*.5,H*.38,Math.min(W*.55,H*.75))
 g.addColorStop(0,'#01061122');g.addColorStop(.5,'#01061377');g.addColorStop(1,'#01050cfb');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 ctx.restore()
 }}
 if(!gpu)return
 let fade=quiet?0:1-ease(35,460,now-lastMove)
 let k=1-Math.exp(-dt*25)
 trail[0].lerp(new T.Vector2(px,1-py),k)
 for(let i=13;i>0;i--)trail[i].lerp(trail[i-1],Math.min(.96,k*1.65))
 uni.age.value=fade;uni.photo.value=f;uni.shift.value=flash;uni.time.value=t
 tex.needsUpdate=true;gpu.render(output,cam)
}
// Landmarks in the original 1672 × 941 portrait. The camera and the lights
// share one coordinate system so the travelling point stays on the arm.
function heartSequence(p,t){
 const im=frames[5],sky=ease(.265,.425,p),release=ease(.31,.45,p)
 const unit=Math.min(W,H),sin=Math.sin,cos=Math.cos
 const width=Math.min(W*1.72,H*1.68)*(1-.2*sky)
 const height=width*941/1672
 const ox=W*.5-width*(.52+.145*sky),oy=H*(.46+.65*sky*sky)-height*.43
 const pulse=Math.pow(.5+.5*sin(t*5.1),5)+.45*Math.pow(.5+.5*sin(t*5.1-1.3),15)
 const core=unit*.014*(1+.24*pulse)
 const arm=ease(.084,.229,p),lit=ease(.2,.245,p)
 const lift=ease(.254,.41,p)
 const destination=[W*.5,H*(.39+.035*sin(t*.33))]
 const point=(x,y)=>[ox+x*width/1672,oy+y*height/941]
 let joint=(x,y)=>[x,y]
 if(gpu&&im.naturalWidth){
  performer??=createPerformer(im)
  joint=performer(p,t)
 }
 const chest=point(707,636),fist=point(...joint(1116,287))
 function glow(x,y,r,alpha,color='154,207,255'){
  if(alpha<=0||r<=0)return
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  for(const [d,a] of [[0,1],[.09,.81],[.23,.46],[.53,.13],[1,0]])g.addColorStop(d,'rgba('+color+','+clamp(a*alpha)+')')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 const tint='185,222,255'
 ctx.fillStyle='#03060b';ctx.fillRect(0,0,W,H)
 if(im.naturalWidth){
  ctx.globalAlpha=1-release
  ctx.drawImage(gpu?scene:im,ox,oy,width,height)
  ctx.globalAlpha=1
  const edge=ctx.createLinearGradient(0,oy,0,oy+height)
  for(const [u,a] of [[0,1],[.09,0],[.72,0],[1,1]])edge.addColorStop(u,'rgba(3,6,11,'+a+')')
  ctx.fillStyle=edge;ctx.fillRect(0,oy,width,height)
 }
 ctx.globalCompositeOperation='lighter'
 const path=u=>{
  if(u<=0)return chest
  if(u<=1){
   // Round the shoulder and elbow before running up the forearm.
   let v=u*4,i=Math.min(3,Math.floor(v)),z=v-i
   const knots=[[526,668],[707,636],[995,575],joint(1167,725,120),joint(1195,502),joint(1116,287),joint(1090,150)]
   return point(...[0,1].map(j=>{
    const [a,b,c,d]=knots.slice(i,i+4).map(k=>k[j])
    return b+.5*z*((c-a)+z*((2*a-5*b+4*c-d)+z*(3*b-a-3*c+d)))
   }))
  }
  let k=(u-1)/2
  return [fist[0]+(destination[0]-fist[0])*k+sin(k*6.28)*unit*.022,fist[1]+(destination[1]-fist[1])*k-H*.346*sin(k*Math.PI)**2]
 }
 const head=arm+lift*2
 const [x,y]=path(head)
 glow(...chest,unit*.195,(.8+.2*pulse)*(1-arm))
 glow(...fist,unit*.175,lit*(1-release)*(.5+.14*sin(t*6)))
 const tail=.28+lift*1.4
 const strength=1-ease(.395,.466,p)
 for(let j=0;j<18;j++){
  ctx.beginPath()
  for(let i=0;i<=48;i++){
   let q=i/48,[ax,ay]=path(Math.max(0,head-tail*(1-q)))
   let off=unit*.018*(1-q)*sin(j*31+t*2+q*8)
   ctx.lineTo(ax+off,ay+off*sin(j*3+t))
  }
  ctx.lineWidth=(j<3?5:1)*unit/700
  ctx.strokeStyle='rgba('+tint+','+strength*(j<3?.063:.11)*(.22+.78*sin(arm*Math.PI)+lift)+')';ctx.stroke()
 }
 for(let i=0;i<340;i++){
  let [a,r,b,k,l]=dots[i],q=(k+t*.27)%1,[ax,ay]=path(Math.max(0,head-tail*q))
  let spread=unit*(.006+q*.068+release*.19)*r
  ctx.fillStyle='rgba('+tint+','+strength*(1-q)*(.3+.7*l)+')'
  ctx.beginPath();ctx.arc(ax+spread*cos(a+t*.56),ay+spread*sin(a+t*.56)+b*spread,unit*(.0004+.0019*l),0,6.284);ctx.fill()
 }
 const radius=core*(1+.24*lit+release*2)
 glow(x,y,radius*9,strength*.45,tint)
 glow(x,y,radius*4,strength,tint)
 glow(x,y,radius*1.6,strength,'251,254,255')
 ctx.save();ctx.translate(x,y);ctx.scale(1,.021)
 glow(0,0,radius*14,strength*.67,'205,234,255');ctx.restore()
 ctx.globalCompositeOperation='source-over'
}
