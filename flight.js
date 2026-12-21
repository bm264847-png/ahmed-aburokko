const loader=new T.TextureLoader(),earth=loader.load(maps[0])
const sky=new T.Scene,space=new T.Scene
let uniforms={globe:{value:earth},time:{value:0},p:{value:0},ratio:{value:1},pan:{value:new T.Vector2}}
const backdrop=mesh(sky,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthWrite:false,vertexShader:`
varying vec2 q;void main(){q=position.xy;gl_Position=vec4(q,0.,1.);}`,fragmentShader:`
varying vec2 q;
uniform float time,p,ratio;uniform vec2 pan;uniform sampler2D globe;
#define S smoothstep
#define PI 3.14159265
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 a){vec3 b=fract(a.xyx*vec3(.1031,.11369,.13787));b+=dot(b,b.yzx+19.19);return fract((b.x+b.y)*b.z);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 a){return .52*noise(a)+.27*noise(a*2.1)+.14*noise(a*4.3)+.07*noise(a*8.5);}
float stars(vec2 uv,float scale){
 vec2 a=uv*scale;float h=hash(floor(a));
 return S(.956,1.,h)*exp(-length(fract(a)-.5)*17.)*2.;
}
vec3 orbit(vec2 uv){
 vec2 c=rot(.25+.35*p)*uv-vec2(.35,-3.53-6.*S(.136,.239,p));
 float d=length(c)-3.2;
 vec3 col=vec3(.009,.017,.04)+vec3(.11,.34,.98)*exp(-abs(d)*13.);
 if(d<0.){
 vec3 n=vec3(c/3.2,sqrt(max(0.,1.-dot(c,c)/10.24)));
 vec2 uvE=vec2(.55+.16*atan(n.x,n.z)+time*.001,.5+asin(n.y)/PI);
 vec3 land=texture2D(globe,uvE).rgb;
 col+=land*vec3(.62,.83,1.1)*(.11+.85*max(0.,dot(n,vec3(.55,.86,-.92))))+vec3(.5,.78,1.)*exp(80.*d);
 }
 float glide=S(.145,.296,p);
 vec2 st=uv*exp(-glide*1.8);
 col+=(stars(st,48.)+.43*stars(st,117.))*S(-.01,.01,d);
 float mist=fb(rot(.57)*st*2.+vec2(time*.02,0.));
 col+=vec3(.12,.17,.27)*mist*mist;
 float edge=length(uv)-(.89+.32*glide+.87*S(.289,.37,p))*min(1.,ratio*1.5);
 vec3 halo=mix(vec3(.115,.081,.056),vec3(.056,.102,.166),S(-.1,.09,edge));
 return col*(1.-S(.128,.22,p))+S(.13,.223,p)*halo*exp(-abs(edge)*9.)*(.28+mist);
}
// View down a moving stack of mirror frames. Successive layers have
// their own perspective and depth fade, with inset ribs behind each pane.
vec3 archive(vec2 ray,float travel){
 vec3 col=vec3(.002,.006,.017);
 vec2 center=vec2(.18*sin(travel*.27),.23*cos(travel*.18));
 for(int j=0;j<10;j++){
  float depth=float(j)+1.-fract(travel);
  vec2 xy=ray*(.68*depth)+center;
  vec2 d=abs(xy);
  float r=max(d.x,d.y),edge=abs(r-1.);
  float id=floor(travel)+float(j);
  float aa=.002+.0017*depth;
  float fade=smoothstep(.0,.63,depth)*exp(-depth*.16);
  float tile=d.x>d.y?xy.y:xy.x;
  vec2 grid=vec2(tile*6.,id);
  float glint=hash(floor(grid));
  float bar=abs(fract(tile*6.)-.5);
  float spine=abs(fract(tile*38.)-.5);
  float frame=1.-S(.012,.015+aa,edge);
  float reflection=exp(-edge*10.)*(.13+.42*glint);
  float metal=.54+.46*sin(82.*r+travel*1.2+tile*4.);
  float pins=(1.-S(.02,.04+aa,bar))*exp(-edge*4.);
  float shelf=(1.-S(.025,.06+aa,edge))*(.24+.76*step(.13,spine))*glint;
  vec3 light=mix(vec3(.19,.45,.86),vec3(.81,.91,1.),glint);
  float shine=.012/(edge+.009)*(.23+.77*metal);
  col+=light*fade*(frame*(.2+metal)+shine*.54+pins*.47+shelf*.44+reflection*.37);
  col+=vec3(.9,.69,.46)*fade*pow(glint,9.)*exp(-edge*17.)*step(.2,spine);
 }
 return col;
}
vec3 shaft(vec2 uv){
 float spin=20.*p+.13*time;
 float travel=(p-.3)*57.+time*.24;
 float gridWeight=(1.-S(.395,.48,p))+.54*S(.49,.56,p);
 vec2 look=uv+gridWeight*vec2(.16*sin(travel*.49),.11*cos(travel*.48));
 vec2 xy=rot(spin)*look;
 float r=max(abs(xy.x),abs(xy.y))+.0001;
 float z=.67/r;
 float side=abs(xy.x)>abs(xy.y)?xy.y:xy.x;
 vec2 a=vec2(side/r*.5+.5,z-30.*p-time*.37);
 vec2 tile=fract(a);
 vec2 f=abs(tile-.5)*2.;
 vec2 coord=vec2(tile.x,abs(fract(a.y*.5)*2.-1.));

 float line=max(f.x,f.y),stripe=fract(a.x*16.);
 float bits=hash(floor(a*vec2(32.,7.)));
 vec3 c=vec3(.05,.095,.17)+vec3(.54,.68,.95)*(.5+.5*sin(a.y*4.+cos(a.x*6.)))*(.3+bits*.33);
 c+=vec3(.34,.75,1.)*(S(.97,.995,line)+S(.994,1.,stripe)*.55+step(.946,bits)*.58);

 c*=1.-.68*S(.992,1.,line);
 c+=vec3(.02,.48,.98)*exp(-18.*(1.-f.x));
 float shimmer=pow(max(0.,cos(a.x*12.566+travel*.7+a.y*.85)),14.);
 c+=vec3(.085,.18,.34)*shimmer*bits*bits;
 vec3 room=c*S(0.,.39,r);
 if(gridWeight<.001)return room;
 vec3 frameLight=archive(xy,travel);
 return mix(room,room*.065+mix(frameLight,vec3(dot(frameLight,vec3(.27,.55,.18))),.74)*.71,gridWeight);
}
// Billowing layers of blue mist recede into an unlit vanishing point.
vec3 tunnel(vec2 uv){
 float travel=12.*p+.075*time;
 vec2 a=rot(.87*travel)*uv;
 float r=max(.0001,length(a));
 float z=log(r);
 vec2 dir=a/r;
 float folds=fb(dir*2.4+z*1.8-travel);
 vec2 flow=rot(.78*z+folds*1.36)*dir;
 float clouds=fb(flow*4.+vec2(z*2.-travel,folds*2.));
 float silk=fb(flow*11.+vec2(z*5.-travel*2.,clouds*4.));
 float density=pow(clouds*.66+folds*.34,3.)*(.62+silk);
 vec3 fog=mix(vec3(.05,.26,.93),vec3(.61,.85,1.),smoothstep(.14,.64,density));
 return vec3(.003,.012,.033)+S(.02,.8,r)*(fog*density*2.6+stars(a,76.)*.46);
}
void main(){
 vec2 uv=q*vec2(ratio,1.)+pan*.05;
 vec3 col=vec3(0.);
 if(p<.38)col=orbit(uv);
 if(p>.303&&p<.694){
 float iris=1.-S(.0,.22,length(uv)-S(.303,.38,p)*max(2.8,ratio+.5));
 col=mix(col,shaft(uv),iris*S(.303,.347,p));
 }
 // Pull the far end of the shaft into the same rotating blue flow.
 if(p>.535){
  float aperture=S(.535,.694,p);
  float dist=length(uv)/max(1.,length(vec2(ratio,1.)));
  float water=S(-.14,.13,aperture*1.32-.16-dist);
  col=mix(col,tunnel(uv),water);
 }
 col+=.033*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
}`}))
function makePane(){
 const surface=document.createElement('canvas'),ink=surface.getContext('2d')
 stage.append(surface)
 surface.style.cssText='inset:0;width:100%;height:100%;pointer-events:none'
 surface.hidden=true
 let cracks=[],chips=[],dim=0
 function fracture(){
  let seed=3937
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  // Coordinates are relative to the short edge of the monitor.
  function branch(x,y,angle,length,weight,delay){
   let step=weight>.6?.023:.014
   for(let d=0;d<length;d+=step){
    angle+=(rnd()-.5)*.27
    const a=angle+(rnd()-.5)*.5,L=step*(.55+rnd())
    const u=x+L*cos(a),v=y+L*sin(a)
    cracks.push({x,y,u,v,at:delay+d*.011,strength:weight*(.42+.58*rnd())*(1-.58*d/length)})
    if(weight>.6&&rnd()<.116)branch(u,v,angle+(rnd()<.5?1:-1)*(.3+rnd()*.75),.033+.16*rnd(),.45,delay+d*.011)
    x=u;y=v
   }
  }
  for(let i=0;i<17;i++){
   const a=(i+rnd()*.79)*2*PI/17
   branch(.018*cos(a),.022*sin(a),a,.12+Math.pow(rnd(),1.5)*.94,.68+.32*rnd(),.902+rnd()*.003)
  }
  for(let i=0;i<41;i++)branch(.18*(rnd()-.5),.22*(rnd()-.5),rnd()*6.28,.02+.08*rnd(),.54,.904+rnd()*.006)
  for(let i=0;i<105;i++){
   const a=rnd()*2*PI,r=.025+rnd()*.109
   const length=.006+.103*rnd()**3,width=length*(.14+.43*rnd())
   const shape=new Path2D()
   shape.moveTo(-length*.53,-width*.18);shape.lineTo(length*.09,-width*.52)
   shape.lineTo(length*.54,width*.06);shape.lineTo(-length*rnd()*.39,width*.58);shape.closePath()
   chips.push({shape,a,r,length,width,spin:18*rnd()-9,flip:6+rnd()*13,
    speed:.54+1.57*rnd(),depth:rnd(),delay:.907+r*.025+rnd()*.006})
  }
 }
 fracture()
 return function(p,wide,factor,reduced){
  if(p<.902||reduced){surface.hidden=true;surface.style.display='none';return}
  surface.hidden=false;surface.style.display='block'
  const scale=Math.min(1.65,devicePixelRatio,1840/w)
  const W=w*wide,H=h*factor,D=Math.min(W,H),unit=D*scale
  if(dim!==w+h*1e5){dim=w+h*1e5;surface.width=w*scale;surface.height=h*scale}
  ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,surface.width,surface.height)
  ink.setTransform(unit,0,0,unit,w*scale/2,(h*.5-.047*D)*scale)
  ink.save()
  ink.beginPath();ink.rect(-W/2/D,-H/2/D+.047,W/D,H/D);ink.clip()
  const pulse=smooth(.902,.91,p)*(1-smooth(.911,.927,p))
  const bloom=ink.createRadialGradient(0,0,0,0,0,.4)
  bloom.addColorStop(0,'rgba(216,240,255,'+pulse*.62+')')
  bloom.addColorStop(1,'rgba(121,196,255,0)')
  ink.fillStyle=bloom;ink.fillRect(-.4,-.4,.8,.8)
  ink.lineCap='round'
  for(const {x,y,u,v,at,strength} of cracks){
   if(p<at)continue
   const k=smooth(at,at+.0006,p)
   ink.globalAlpha=strength*(.62+.38*pulse)*k
   ink.beginPath();ink.moveTo(x,y);ink.lineTo(u,v)
   ink.strokeStyle='#091323';ink.lineWidth=1.55/D;ink.stroke()
   ink.save();ink.translate(.43/D,-.5/D);ink.strokeStyle='#e2f5ff';ink.lineWidth=.84/D;ink.stroke();ink.restore()
  }
  ink.restore()
  // Gravity, axial rotation and foreshortening follow scroll in either direction.
  for(const part of chips){
   const {a,r,shape,spin,flip,speed,depth,delay,length,width}=part
   const t=(p-delay)/.093
   if(t<=0||t>=1)continue
   const z=1+depth*t*1.55,turn=flip*t+a
   const x=(r+speed*t)*cos(a)*z
   const y=(r+speed*t*.76)*sin(a)*z+t*(2.35*t-.57)
   const sheen=Math.pow(Math.abs(cos(turn+.6)),14)
   ink.save()
   ink.translate(x,y);ink.rotate(a+spin*t)
   ink.scale(z,z*sin(turn))
   ink.globalAlpha=smooth(0,.046,t)*(1-smooth(.52,.95,t))
   const glass=ink.createLinearGradient(-length*.5,0,length*.5,width)
   glass.addColorStop(0,'rgba(15,42,84,.62)')
   glass.addColorStop(.52,'rgba(118,183,236,.12)')
   glass.addColorStop(1,'rgba(222,246,255,.57)')
   ink.fillStyle=glass;ink.fill(shape)
   ink.strokeStyle='rgba(33,60,95,.45)';ink.lineWidth=.58/D;ink.stroke(shape)
   ink.fillStyle='rgba(245,253,255,'+sheen*.92+')';ink.fill(shape)
   ink.beginPath();ink.moveTo(-length*.53,-width*.18);ink.lineTo(length*.09,-width*.52)
   ink.lineWidth=(.54+sheen)/D;ink.strokeStyle='#ecfbff';ink.stroke()
   ink.restore()
  }
 }
}
const pane=renderer&&makePane()
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
if(renderer)renderer.autoClear=false
function drawFlight(p,t){
 screenBox=entrance.layout(p)
 stage.style.background=p<.166?'var(--paper)':'black'
 if(fallback){
 if(fallback.readyState>=1&&!fallback.seeking)fallback.currentTime=p*(fallback.duration-.04)
 updateHud(p);return
 }
 let exit=smooth(.81,.91,p)

 let factor=1-exit*.57,wide=factor+exit*Math.max(0,.84-aspect)*.94,mon=$('#monitor')
 mon.style.cssText='width:'+wide*104+'%;height:'+factor*108+'%;opacity:'+exit
 if(p>=.166)stage.style.background='rgb('+[238,240,245].map(c=>Math.round(exit*c)).join(',')+')'
 renderer.setClearColor(0,0);renderer.clear()
 renderer.setViewport(w*(1-wide)/2,h*(1-factor)/2,w*wide,h*factor)
 uniforms.p.value=p;uniforms.time.value=t;uniforms.ratio.value=screenBox.width/screenBox.height*wide/factor
 uniforms.pan.value.set(T.MathUtils.clamp(mouse.x,-1,1),T.MathUtils.clamp(mouse.y,-1,1))
 renderer.render(sky,cam);renderer.setViewport(0,0,w,h)
 pane(p,wide,factor,reduce)
 updateHud(p)
}
function updateHud(p){
 $('progress').value=p
 $('#phase').textContent=['The screen','Step inside','The void','Blue drift','Return'][[.16,.31,.61,.84].filter(k=>p>k).length]
}