// Orthographic portrait rig. Coordinates are in the rest camera's pixel space.
let performer
function createPerformer(im){
 const world=new T.Scene(),camera=new T.OrthographicCamera(0,1672,0,941,.1,4000)
 camera.position.z=2000
 const map=new T.Texture(im);map.needsUpdate=true;map.colorSpace=T.SRGBColorSpace
 const skin=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 function surface(rows,depth,material=skin){
  const points=[],uv=[],indices=[],n=100
  for(let j=0;j<rows.length;j++){
   const [y,left,right]=rows[j]
   for(let i=0;i<=n;i++){
    let f=i/n,x=left+(right-left)*f,z=depth(x,y,Math.sqrt(4*f*(1-f)))
    points.push(x,y,z);uv.push(x/1672,1-y/941)
    if(i&&j){const k=j*(n+1)+i;indices.push(k-1,k,k-n-1,k-1,k-n-1,k-n-2)}
   }
  }
  const g=new T.BufferGeometry()
  for(const [key,v,d] of [['position',points,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(v,d))
  g.setIndex(indices)
  const m=new T.Mesh(g,material);world.add(m);m.frustumCulled=false
  return m
 }
 const backdrop=new T.Mesh(new T.PlaneGeometry(1672,941),new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float d=length((v-.5)*vec2(1.7,1.));gl_FragColor=vec4(vec3(.038,.092,.176)*exp(-d*d*5.),1.);}`}))
 backdrop.position.set(836,470,-100);world.add(backdrop)
 // The neckline stays planted while the jaw pivots above it.
 const trunk=surface([[316,607,775],[374,603,791],[412,603,799],[449,604,804],[466,576,834],[515,475,933],[535,440,1016],[558,385,1065],[578,364,1092],[612,321,1120],[636,301,1126],[668,286,1125],[726,270,1125],[807,270,1125],[859,270,1125],[941,270,1125]],(x,y)=>0)
 // Extend the neck from a clean patch below the beard to the shirt.
 const neckUV=trunk.geometry.attributes.uv
 const occlusion=[]
 // Soft contact shadow from the underside of the jaw.
 trunk.material=skin.clone()
 trunk.material.vertexColors=true
 for(let i=0;i<neckUV.count;i++){
  const y=trunk.geometry.attributes.position.getY(i)
  const x=trunk.geometry.attributes.position.getX(i)
  const shade=1-.70*Math.exp(-((x-707)**2/5300+(y-384)**2/1500))
  occlusion.push(shade,shade,shade)
  if(y<449)neckUV.setY(i,1-(420+29*(y-316)/133)/941)
 }
 trunk.geometry.setAttribute('color',new T.Float32BufferAttribute(occlusion,3))
 const armBase=surface([[642,1070,1125],[676,1062,1130],[726,1032,1150],[769,1031,1184],[803,1040,1210],[830,1069,1225],[852,1110,1205],[858,1162,1180]],()=>30)
 const headRows=[[19,625,747],[29,585,780],[53,544,815],[87,512,842],[126,487,855],[167,478,856],[202,474,857],[224,476,848],[247,482,842],[270,488,820],[294,495,816],[315,515,816],[339,531,814],[351,552,810],[365,582,805],[382,603,795],[402,615,789],[419,654,770],[428,692,735]]
 let dense=[]
 for(let j=1;j<headRows.length;j++){
  let a=headRows[j-1],b=headRows[j]
  for(let k=0;k<7;k++)dense.push(b.map((v,i)=>a[i]+(v-a[i])*k/7))
 }
 const head=surface(dense,(x,y,f)=>{
  let nose=6*Math.exp(-((x-728)**2/590+(y-268)**2/820))
  let jaw=1-.36*ease(365,430,y)
  return 66+jaw*(.65+.35*f)*(133+13*Math.cos((y-223)/120))+nose
 })
 const forearm=surface([[250,1080,1154],[255,1059,1162],[264,1050,1166],[281,1049,1170],[297,1051,1174],[302,1040,1175],[311,1033,1176],[330,1033,1178],[344,1044,1181],[360,1056,1185],[379,1067,1191],[395,1081,1198],[406,1104,1203],[417,1119,1206],[440,1126,1213],[470,1130,1224],[512,1130,1239],[566,1131,1261],[604,1128,1275],[640,1125,1283],[677,1123,1287],[721,1123,1286],[757,1129,1284],[784,1138,1282],[812,1149,1274],[832,1161,1258],[847,1177,1227],[853,1190,1208]],(x,y,f)=>140+f*(15+25*ease(435,633,y)))
 const bind=new T.Vector3(1200,766,120)
 forearm.geometry.translate(-bind.x,-bind.y,-bind.z)
 head.geometry.translate(-685,-345,-63)
 const shoulder=trunk.geometry.attributes.position,bindPose=shoulder.array.slice()
 const rest=head.geometry.attributes.position.array.slice(),pos=head.geometry.attributes.position
 const eyeUV=head.geometry.attributes.uv,original=eyeUV.array.slice()
 const armPos=armBase.geometry.attributes.position,armRest=armPos.array.slice()
 const hand=forearm.geometry.attributes.position,handRest=hand.array.slice()
 const pivot=new T.Vector3(1158,412,160).sub(bind)
 const wrist=new T.Quaternion(),local=new T.Vector3()
 function update(p,t){
  // Lead with the eyes and clavicle. The hand follows the elbow and
  // settles a little later, sharing the same transform as the light.
  const wave=(a,b)=>ease(a,b,p)
  const breath=quiet?0:Math.sin(t*1.49-.5)+.17*Math.sin(t*2.98)
  const inhale=wave(.012,.083)-wave(.154,.266)
  const shrug=wave(.039,.172)-wave(.181,.285)
  const start=wave(.008,.054)-wave(.054,.097)
  const reach=wave(.053,.205),settle=wave(.192,.247)
  const lift=wave(.035,.19),bend=1-reach
  const send=wave(.225,.322)-wave(.33,.42)
  const dx=-43*(1-lift)+17*shrug-6*start+7*send
  const dy=63*(1-lift)-26*shrug+11*start-2.7*breath-41*send
  const rise=-9*inhale-2.9*breath
  const swing=quiet?0:Math.sin(1.03*t)*1.8
  for(let i=0;i<shoulder.count;i++){
   const a=bindPose[3*i],b=bindPose[3*i+1]
   const weight=ease(790,1125,a)*ease(438,620,b)
   const chest=ease(300,475,b)*(1-ease(520,920,b))
   shoulder.setX(i,a+weight*dx*.64+swing*chest)
   shoulder.setY(i,b+weight*dy*.67+rise*chest)
  }
  shoulder.needsUpdate=true
  for(let i=0;i<armPos.count;i++){
   const x=armRest[i*3],y=armRest[i*3+1]
   const f=.64+.36*ease(1065,1180,x)
   armPos.setXY(i,x+dx*f,y+dy*f+rise*(1-f))
  }
  armPos.needsUpdate=true
  // Rotate the fist about its own wrist, with a smooth skin transition.
  wrist.setFromEuler(new T.Euler(-.12*bend,.15*bend,
   .17*bend-.082*(wave(.095,.19)-wave(.192,.243))+.006*breath))
  function flex(v){
   const weight=1-ease(380,486,v.y+bind.y)
   local.copy(v).sub(pivot).applyQuaternion(wrist).add(pivot)
   return v.lerp(local,weight)
  }
  const vertex=new T.Vector3()
  for(let i=0;i<hand.count;i++){
   flex(vertex.fromArray(handRest,i*3))
   hand.setXYZ(i,vertex.x,vertex.y,vertex.z)
  }
  hand.needsUpdate=true
  forearm.position.copy(bind)
  forearm.position.x+=dx
  forearm.position.y+=dy
  forearm.rotation.set(-.39*bend-.063*inhale,.09*bend,
   -.67*bend-.041*start+.048*(reach-settle)+.034*send+.005*breath,'ZXY')
  forearm.updateMatrixWorld()
  const look=1-wave(.045,.216),gaze=1-wave(.022,.145)
  const chin=wave(.217,.307)
  head.position.set(685-5*look+swing,339+5*look+rise*.72,63)
  head.rotation.set(-.135*look+.063*chin-.018*start+.004*breath,-.054*look+.017*chin,.032*look-.012*inhale,'YXZ')
  for(let i=0;i<pos.count;i++){
   const x=rest[3*i]+685,y=rest[3*i+1]+345
   const eye=Math.exp(-((y-230)**2/100+Math.min((x-671)**2,(x-767)**2)/218))
   eyeUV.setXY(i,original[2*i]+eye*gaze*3.6/1672,original[2*i+1]+eye*gaze*3.3/941)
  }
  eyeUV.needsUpdate=true
  gpu.render(world,camera)
  return (x,y,z=175)=>{const v=flex(new T.Vector3(x,y,z).sub(bind)).applyMatrix4(forearm.matrixWorld);return [v.x,v.y]}
 }
 return update
}
