// Original cues. MIDI pitches, seconds per eighth note, and instrument colours.
(()=>{
 const button=document.querySelector('#sound'),journey=document.querySelector('#journey')
 const cues={
  studio:{step:.32,chords:[[41,53,60,64,69],[45,52,59,60,67],[38,53,57,60,64],[43,50,57,60,65]],pattern:[2,-1,4,3,-1,2,-1,1,3,-1,4,-1,2,-1,3,-1]},
  light:{step:.42,chords:[[38,50,57,62,65],[34,53,57,62,69],[41,53,60,64,67],[36,55,60,62,64]],pattern:[3,-1,-1,4,-1,2,-1,-1,1,-1,3,2,-1,4,-1,-1]},
  void:{step:.285,chords:[[26,50,57,60,64],[34,50,53,57,62],[29,48,55,57,64],[24,48,55,62,67],[31,50,53,58,65],[34,53,57,60,65],[33,52,55,60,64],[33,52,57,59,64]],pattern:[1,2,4,-1,3,2,1,-1,2,4,3,2,-1,1,3,-1]}
 }
 let ctx,out,wet,voice,room,clock,beat=0,next=0,active='',enabled=false,muted=false,paused=false
 try{muted=sessionStorage.getItem('music')==='off'}catch{}
 function setup(){
  ctx=new AudioContext()
  out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination)
  wet=ctx.createGain();wet.gain.value=.29;wet.connect(out)
  room=ctx.createConvolver()
  const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*3.6),ctx.sampleRate)
  for(let c=0;c<2;c++){
   const samples=ir.getChannelData(c)
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(1-i/samples.length)**4
  }
  room.buffer=ir;room.connect(wet)
  clock=setInterval(schedule,50)
 }
 function locationCue(){
  if(!journey)return 'light'
  const r=journey.getBoundingClientRect()
  return r.top<=innerHeight*.35&&r.bottom>innerHeight*.28?'void':'studio'
 }
 function note(key,start,duration,amp,attack,type,pan){
  const env=ctx.createGain(),lr=ctx.createStereoPanner()
  lr.pan.value=pan;env.connect(lr);lr.connect(voice)
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(amp,start+attack)
  env.gain.exponentialRampToValueAtTime(.0001,start+duration)
  const tones=type==='pipe'?[[1,1],[2,.43],[3,.16],[4,.095],[6,.045],[1.003,.26]]:
    type==='bell'?[[1,1],[2,.24],[3.008,.085]]:[[1,1],[1.004,.29],[2,.18]]
  for(const [ratio,level] of tones){
   let osc=ctx.createOscillator(),g=ctx.createGain()
   osc.frequency.value=440*2**((key-69)/12)*ratio;g.gain.value=level
   osc.connect(g);g.connect(env);osc.start(start);osc.stop(start+duration+.01)
  }
 }
 function schedule(){
  if(!enabled||document.hidden||ctx.state!=='running')return
  const id=locationCue(),cue=cues[id],now=ctx.currentTime
  if(id!==active){
   if(voice){let old=voice;old.gain.setTargetAtTime(0,now,.42);setTimeout(()=>old.disconnect(),3000)}
   voice=ctx.createGain();voice.connect(out);voice.connect(room)
   voice.gain.value=.001;voice.gain.setTargetAtTime(1,now,.26)
   active=id;next=now+.02;beat=0
  }
  if(next<now)next=now+.01
  const deep=id==='void'
  while(next<now+.18){
   const bar=Math.floor(beat/16),chord=cue.chords[bar%cue.chords.length],i=beat%16
   if(!i){
    chord.forEach((pitch,j)=>note(pitch,next+j*.019,cue.step*29,j===0?.097:.042,.68,deep?'pipe':'pad',(j-2)*.22))
    if(deep)note(chord[0]+12,next,5,.068,.25,'pipe',0)
   }
   const degree=cue.pattern[i]
   if(degree>0)note(chord[degree]+(deep&&bar%4<2?0:12),next,deep?1.85:2.9,i%4?.038:.058,deep?.054:.014,deep?'pipe':'bell',.41*Math.sin(beat*1.9))
   if(deep&&i%4===0)note(chord[0]+24,next,.54,.045,.008,'pad',0)
   beat++;next+=cue.step
  }
 }
 function level(){
  if(!ctx)return
  const video=document.querySelector('dialog[open] video')
  out.gain.setTargetAtTime(enabled&&!paused&&!(video&&!video.muted)?.54:0,ctx.currentTime,.09)
 }
 function start(){
  if(muted||!window.AudioContext||navigator.userActivation?.hasBeenActive===false)return
  if(!ctx)setup()
  enabled=true;paused=false
  ctx.resume().then(()=>{schedule();level()}).catch(()=>{})
  button.setAttribute('aria-pressed','true')
 }
 button.onclick=e=>{
  e.stopPropagation()
  muted=enabled
  if(muted){enabled=false;level();button.setAttribute('aria-pressed','false');setTimeout(()=>{if(!enabled)ctx.suspend()},480)}
  else start()
  try{sessionStorage.setItem('music',muted?'off':'on')}catch{}
 }
 const play=document.querySelector('#auto')||document.querySelector('#explore')
 document.addEventListener('click',e=>{
  if(button.contains(e.target))return
  if(play&&play.contains(e.target)){
   paused=play.textContent.includes('Play')
   if(!paused)start()
   level()
  }else if(!enabled)start()
 })
 for(const type of ['wheel','touchend','keydown','pointerup'])addEventListener(type,e=>{
  if(button.contains(e.target)||play?.contains(e.target))return
  if(!enabled||ctx?.state==='suspended')start()
  if(paused){paused=false;level()}
 },{passive:true})
 document.addEventListener('volumechange',level,true)
 document.addEventListener('close',level,true)
 document.addEventListener('visibilitychange',()=>{
  if(!ctx||!enabled)return
  if(document.hidden)ctx.suspend()
  else ctx.resume()
 })
})()
