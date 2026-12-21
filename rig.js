// Calibrated relief meshes. Positions and joint pivots are expressed in
// pixels of the original wardrobe atlas. Each view has its own bind pose.
function makeRig(art){
 const view=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-700,700,700,-700,1,4000)
 cam.position.z=2000
 view.setSize(760,760,false)
 const layer=view.domElement
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:fixed;inset:0 auto auto 0;z-index:2;pointer-events:none;transform-origin:0 0;width:760px;height:760px'
 document.body.append(layer)
 const tex=new T.Texture(art);tex.needsUpdate=true
 const skin=Array.from({length:14},()=>new T.Matrix4())
 const params={atlas:{value:tex},bones:{value:skin},phase:{value:0},wind:{value:0},loss:{value:0},origin:{value:0},contact:{value:0},impact:{value:0},yaw:{value:0}}
 const vertex=`
 uniform mat4 bones[14];
 uniform float phase,wind,loss,impact,yaw;
 attribute vec4 weights;
 attribute vec4 joints;
 attribute float hem;
 varying vec2 v;
 varying float fade,light;
 float hash(vec2 p){return fract(sin(dot(p,vec2(13.1,71.3)))*4321.33);}
 void main(){
  v=uv;
  vec4 b=vec4(position,1.);
  vec3 q=(bones[int(joints.x)]*b*weights.x+bones[int(joints.y)]*b*weights.y+
          bones[int(joints.z)]*b*weights.z+bones[int(joints.w)]*b*weights.w).xyz;
  float beat=phase*2.25-position.y*.012+position.x*.009;
  float fold=sin(beat)+.41*sin(beat*1.7+position.x*.029);
  q+=hem*wind*vec3(21.*sin(beat*.85),23.*fold-9.,44.*fold);
  light=1.+hem*.11*wind*fold;
  // Compression is concentrated between hip and ankle. Keep the face rigid.
  float bend=smoothstep(520.,950.,position.y);
  q.y+=impact*76.*(1.-bend);
  q.z+=impact*91.*sin(bend*3.14159);
  q.x-=impact*(28.*(1.-bend)+24.*sin(bend*3.14159));
  q-=vec3(290.,512.,50.);
  q.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*q.xz;
  float seed=hash(floor(uv*vec2(530.,345.)));
  float edge=.13+.64*(1.-position.y/1024.)+.21*seed;
  fade=loss-edge;
  #ifdef GRAINS
   float d=max(0.,fade);
   float angle=seed*52.+phase*1.6+d*4.;
   q+=vec3(cos(angle),sin(angle),sin(3.*angle))*d*(220.+seed*390.);
   q.y-=d*330.;
   gl_PointSize=2.+seed*3.7;
  #endif
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,-q.y,q.z,1.);
 }`
 const fragment=`
 uniform sampler2D atlas;
 uniform float origin,loss,contact;
 varying vec2 v;
 varying float fade,light;
 void main(){
  float x=v.x*1536.,y=(1.-v.y)*1024.;
  float divide=570.-58.*smoothstep(456.,475.,y);
  if((origin<1.&&x>divide)||(origin==502.&&(x<divide||x>1055.))||(origin>900.&&x<1056.))discard;
  vec4 c=texture2D(atlas,v);
  if(c.a<.025)discard;
  if(contact>0.&&contact<1.){
   float grain=fract(sin(dot(floor(v*vec2(384.,256.)),vec2(11.13,74.7)))*2581.);
   float seam=(1.-y/1024.)*.79+.21*grain-contact;
   if(origin>900.)seam=-seam;
   if(seam<0.)discard;
   c.rgb=mix(c.rgb,vec3(.72,.89,1.),.72*(1.-smoothstep(.0,.091,seam)));
  }
  #ifdef GRAINS
   if(fade<-.03||c.a<.38)discard;
   float glow=1.-smoothstep(.12,.52,length(gl_PointCoord-.5));
   gl_FragColor=vec4(.49,.82,1.,glow*.88);
  #else
   if(fade>0.)discard;
   gl_FragColor=vec4(c.rgb*light+vec3(.3,.68,.96)*smoothstep(-.065,0.,fade),c.a);
  #endif
 }`
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:params,transparent:true,side:T.DoubleSide})
 material.forceSinglePass=true
 const spark=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:params,defines:{GRAINS:1},transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const origins=[0,502,1012],cache=[]
 const binds=[
 [[278,421,30],[264,167,57],[176,239,20],[114,339,38],[50,448,60],[364,230,10],[416,324,18],[489,389,30],[270,455,63],[354,512,125],[209,686,129],[321,479,0],[321,679,13],[234,862,45]],
 [[282,423,23],[286,168,39],[207,253,18],[128,373,32],[65,503,58],[380,200,24],[424,140,21],[436,69,5],[252,507,14],[197,695,31],[172,827,81],[351,508,5],[369,656,49],[349,728,124]],
 [[280,453,0],[318,180,56],[179,215,0],[116,338,0],[127,431,14],[394,209,0],[466,297,41],[401,193,78],[233,484,60],[197,666,70],[324,875,76],[308,494,0],[285,684,12],[220,905,13]]]
 function surface(id){
  const geo=new T.PlaneGeometry(580,1024,116,205),attr=geo.attributes
  let weights=[],joints=[],hem=[]
  for(let i=0;i<attr.position.count;i++){
   const x=attr.position.getX(i)+290,y=512-attr.position.getY(i),S=smooth
   let head=1-S(146,202,y),armL,armR,legL,legR,cloth
   if(id===0){
    armL=(1-S(154,207,x+.36*(y-260)))*S(185,253,y)*(1-S(571.6,572.4,y+.94*x))*(1-S(530,532,y))
    armR=S(350,400,x-.25*(y-250))*S(186,266,y)*(1-S(412,445,y-.53*(x-435)))
    const knee=350-.79*Math.max(0,y-505)
    const divide=265-.45*(y-700)
    legL=S(431,515,y)*((1-S(590,670,y))*(1-S(42,85,Math.abs(x-knee)))+S(590,670,y)*(1-S(divide-2,divide+2,x)))*(1-S(817,829,y))
    legR=S(565,707,y)*(1-legL)
    cloth=S(401,633,y)*(1-S(648,712,y))*(1-legL)*(1-legR)
   }else if(id===1){
    head*=1-S(340,375,x)
    armL=(1-S(202,247,x+.54*(y-250)))*S(218,279,y)*(1-S(579,610,y))
    armR=S(343,405,x+.27*(200-y))* (1-S(212,285,y))
    legL=S(544,663,y)*(1-S(226,330,x+.18*(y-847)))
    legR=S(509,632,y)*(1-legL)
    cloth=S(373,567,y)*(1-legL)*(1-legR)
   }else{
    armL=armR=0
    legL=S(566,728,y)*(1-S(72,134,Math.abs(x-204-.65*Math.max(0,y-690))))
    legR=S(607,782,y)*(1-legL)
    cloth=S(462,694,y)*(1-legL)*(1-legR)
   }
   const mask=[1,head]
   function limb(n,w,axis,elbow,wrist){
    let a=S(elbow-42,elbow+42,axis),b=S(wrist-28,wrist+28,axis)
    mask[n]=w*(1-a);mask[n+1]=w*a*(1-b);mask[n+2]=w*b
   }
   limb(2,armL,y,binds[id][3][1],binds[id][4][1])
   limb(5,armR,id===1?-y:y,id===1?-140:324,id===1?-69:389)
   limb(8,legL,y,binds[id][9][1],binds[id][10][1])
   limb(11,legR,y,binds[id][12][1],binds[id][13][1])
   mask[0]=Math.max(0,1-mask.slice(1).reduce((a,b)=>a+b,0))
   const index=mask.map((_,j)=>j).sort((a,b)=>mask[b]-mask[a]).slice(0,4)
   let total=index.reduce((n,j)=>n+mask[j],0),z=0
   for(const j of index){
    const k=mask[j]/total
    joints.push(j);weights.push(k);z+=binds[id][j][2]*k
   }
   const crown=Math.sqrt(Math.max(0,1-((x-binds[id][1][0])/90)**2-((y-100)/100)**2))
   z+=head*65*crown+mask[0]*58*Math.max(0,1-((x-286)/165)**2)-cloth*51
   attr.position.setXYZ(i,x,y,z)
   attr.uv.setXY(i,(x+origins[id])/1536,1-y/1024)
   hem.push(cloth*(1-armL)*(1-armR))
  }
  for(let [key,data,k] of [['weights',weights,4],['joints',joints,4],['hem',hem,1]])geo.setAttribute(key,new T.Float32BufferAttribute(data,k))
  return geo
 }

 const model=new T.Mesh(cache[0]=surface(0),material),dust=new T.Points(model.geometry,spark)
 model.frustumCulled=dust.frustumCulled=false
 scene.add(model,dust)
 // Two complete surfaces meet at a moving edge during the foot plant.
 const outgoing={...params,origin:{value:0},bones:{value:skin.map(()=>new T.Matrix4())}}
 const departing=new T.Mesh(model.geometry,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:outgoing,transparent:true,side:T.DoubleSide}))
 departing.material.forceSinglePass=true;departing.frustumCulled=false;scene.add(departing)
 const shift=new T.Matrix4(),rot=new T.Euler()
 const parents=[-1,0,0,2,3,0,5,6,0,8,9,0,11,12]
 function animate(p,t,u,x,y,size,roll){
  const contact=params.contact.value=smooth(.576,.72,u)
  const id=contact>0?2:p>=.335&&p<.551?1:0
  if(!cache[id])cache[id]=surface(id)
  model.geometry=dust.geometry=cache[id]
  let active=id,pose=skin
  function joint(i,rx,ry,rz){
   const [a,b,c]=binds[active][i]
   pose[i].makeRotationFromEuler(rot.set(rx,ry,rz)).setPosition(a,b,c)
   pose[i].multiply(shift.makeTranslation(-a,-b,-c))
   if(i)pose[i].premultiply(pose[parents[i]])
  }
  const ph=t*1.06+p*24+u*2.3,move=1-smooth(.41,.61,u)
  const impact=smooth(.598,.646,u)-smooth(.646,.805,u)+.065*(smooth(.805,.845,u)-smooth(.845,.915,u))
  const settle=1-smooth(.69,.94,u)
  const pull=smooth(.104,.204,p)*(1-smooth(.227,.30,p))
  const wind=move*(.78+.21*sin(p*24)+pull*.28)+.42*impact
  const sweep=sin(ph*.85),breathe=sin(ph*.65)
  params.origin.value=origins[id];params.wind.value=wind;params.phase.value=ph
  params.impact.value=impact
  params.yaw.value=move*(.17*sin(ph*.67)+.12*cos(p*23))
  const loss=(smooth(.258,.329,p)-smooth(.341,.417,p))+(smooth(.493,.549,p)-smooth(.555,.627,p))
  params.loss.value=loss
  dust.visible=loss>.06
  departing.visible=contact>0&&contact<1
  if(id===2){
   joint(0,.11*impact,0,-.051*settle)
   joint(1,0,.04*settle,.11*impact)
   for(let i=2;i<14;i++)joint(i,0,0,0)
   joint(8,.13*impact,0,.045*settle)
   joint(9,-.31*impact,0,.029*settle)
   joint(10,0,0,-.12*settle)
   joint(11,0,0,.018*settle)
   joint(12,0,0,0);joint(13,0,0,0)
  }
  if(id!==2||departing.visible){
   if(id===2){active=0;pose=outgoing.bones.value}
   joint(0,.056*move*breathe,.076*move*sweep,.04*move*sin(ph*.72))
   joint(1,-.09*move*sin(ph*.71),.068*move*sin(ph*.84),.065*move*cos(ph*.63)+.12*pull)
   joint(2,.16*cos(ph),.08*sweep,(.15*sweep+.18+.19*pull)*move-.195)
   joint(3,.21*sin(ph-.67),0,.16*sin(ph-.64)*move-.22*(1-move))
   joint(4,-.17*cos(ph),.14*sweep,.164*sin(ph-1.1))
   joint(5,-.18*breathe,.08*sweep,.145*sin(ph+2.1)*move-.26*pull+.48*(1-move))
   joint(6,.22*cos(ph-.3),0,.15*cos(ph-.54)*move+.20*(1-move))
   joint(7,.17*sin(ph),-.14*breathe,.14*sin(ph-.89))
   joint(8,.164*sin(ph*.84),.052*breathe,.063*cos(ph*.84)-.082*pull)
   joint(9,-.18*sin(ph*.84-.74),0,.081*sin(ph*.84-.63)*move-.14*(1-move))
   joint(10,.15*cos(ph),.04*sweep,.095*breathe)
   joint(11,-.14*sin(ph*.84),.033*breathe,-.071*breathe-.07*pull)
   joint(12,.24*sin(ph*.84-.84),0,-.06*sin(ph*.84-.41)*move+.04*(1-move))
   joint(13,-.16*cos(ph),.05*sweep,.097*sweep)
  }
  const z=size*1400/(1024*760)
  layer.style.transform='translate('+x+'px,'+y+'px) rotate('+roll+'rad) scale('+z+') translate(-380px,-380px)'
  view.render(scene,cam)
 }
 return {layer,animate}
}
