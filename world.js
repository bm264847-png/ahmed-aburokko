const T=THREE,$=s=>document.querySelector(s),home=$('#home'),stage=$('.stage'),journey=$('#journey')
let renderer,canvas=document.createElement('canvas'),fallback
try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 stage.append(canvas)
}catch{
 fallback=document.createElement('video')
 fallback.src='assets/descent.mp4';fallback.muted=true;fallback.playsInline=true;fallback.preload='auto'
 stage.append(fallback)

}
const V=T.Vector3, PI=Math.PI,{sin,cos,pow}=Math
let seed=1929796734,rand=()=> (seed=seed*16807%2147483647)/2147483647
function group(parent,x=0,y=0,z=0){let g=new T.Group;parent.add(g);g.position.set(x,y,z);return g}
function mesh(parent,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);return o}
function camera(){let c=new T.PerspectiveCamera(40,1,.01,120);c.position.z=10;return c}
let cam=camera(),pointer=new T.Vector2(8,8),mouse=new T.Vector2(),mobile,w,h,aspect
const plastic=color=>new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(color)}},vertexShader:`
varying vec3 n,v,p;
void main(){vec4 a=modelViewMatrix*vec4(position,1.);v=-a.xyz;n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*a;}`,fragmentShader:`
varying vec3 n,v,p;uniform vec3 tint;
void main(){
vec3 N=normalize(n),R=reflect(-normalize(v),N);
float light=max(0.,dot(N,normalize(vec3(-.65,.9,.35))));
float edge=pow(1.-abs(dot(N,normalize(v))),3.);
float box=smoothstep(.94,.99,dot(R,normalize(vec3(-.7,1.,.3))));
float strip=smoothstep(.97,.997,abs(R.x+.13*R.y));
float roof=(1.-smoothstep(.0,.03,abs(R.y-.6)))*smoothstep(-.3,.4,R.x);
vec3 c=tint*(.15+light*1.1+.14*N.y)+vec3(.78,.86,1.)*(.035*max(R.y,0.)+.32*edge+box*.78+strip*.55+roof*.42);
c*=.48+.52*smoothstep(.13,.7,length(p));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})
let paints=[0x1238ff,0x061cdb,0x080a12,0xd4d8e1,0x10121a,0x133dff,0xb8becb].map(plastic)
