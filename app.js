const data=[
['Turkey Trainings','Live website','Students can explore study options in Türkiye, browse professional courses and find a route into pilot training. I used a rotating globe and flight-board details to connect those paths.'],
['Manhattan Espresso Cafe','Café concept','A one-page concept for a Midtown espresso bar. The menu, café story and directions share a warm coffee palette and a single scroll. The product visuals are concepts.'],
['Selim Sensei','In progress','A choice between yoga and martial arts sets the direction of the visit. One path opens into light, the other leads down to the dojo. Trainer content is still pending.']]
const dialog=$('dialog'),detail=$('#detail')

data.forEach(([name,status,desc],i)=>{
 let card=document.createElement('button')
 card.className='card'
 let img='<img src="assets/'+i+'.jpg" alt="'+name+' homepage">'
 card.innerHTML='<span class="media">'+img+'</span><strong>'+name+'</strong><small>'+status+'</small>'
 $('.grid').append(card)
 card.onclick=()=>{detail.innerHTML=img+'<article><small>'+status+'</small><h2>'+name+'</h2><p>'+desc+'</p>'+(i?'':'<a class="pill" target="_blank" rel="noopener" href="https://bm264847-png.github.io/">Visit site ↗</a>')+'</article>';dialog.showModal()}
})
$('#show').onclick=()=>{
 detail.className='reel'
 detail.innerHTML='<video playsinline autoplay muted controls loop src="assets/reel.mp4" aria-label="Website showreel"></video><div></div>'
 let video=$('#detail video'), caption=$('#detail div')
 function label(){if(!video.isConnected)return;let k=Math.min(2,Math.floor(video.currentTime/3.75));caption.textContent=data[k][0]+' · '+data[k][1]}
 label();video.ontimeupdate=label;dialog.showModal()
}
$('.close').onclick=()=>dialog.close()
dialog.onclose=()=>{let video=$('#detail video');if(video){video.ontimeupdate=null;video.pause()}detail.replaceChildren();detail.className=''}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const menu=$('nav'),toggle=$('#toggle')
function toggleMenu(){let b=document.body.classList.toggle('open');menu.inert=!b;toggle.setAttribute('aria-expanded',b)}
toggle.onclick=toggleMenu
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.inert)toggleMenu()})
let audio
$('#sound').onclick=function(){
 if(!audio){audio=new AudioContext;for(let f of [55,82.41,110.1,164.81,220.3]){
 let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.value=3/f;o.connect(g).connect(audio.destination);o.start()}}
 else if(this.getAttribute('aria-pressed')==='true')audio.suspend();else audio.resume()
 this.setAttribute('aria-pressed',this.getAttribute('aria-pressed')!=='true')
}
$('#copy').onclick=async function(){let old=this.textContent;try{await navigator.clipboard.writeText('ahmedaburokko@gmail.com');this.textContent='Email copied ✓';setTimeout(()=>this.textContent=old,1600)}catch{location.href='mailto:ahmedaburokko@gmail.com'}}
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{reduce=e.matches;stop()})
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12})
const media=document.querySelectorAll('.media,.portrait')
media.forEach(el=>io.observe(el))
function resize(){
 w=innerWidth;h=stage.offsetHeight;aspect=w/h;mobile=w<=740
 if(!renderer)return
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,1700/w));renderer.setSize(w,h,false)
 cam.aspect=aspect;cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
addEventListener('pointermove',e=>{
 pointer.set(e.clientX/w*2-1,1-e.clientY/h*2)
 voyager.look()
})
let auto=$('#auto'),started=null,progress=0,prev=0
function stop(){started=null;auto.textContent='▶ Play'}
auto.onclick=()=>{if(started!==null)return stop();started=performance.now()-(progress>.995?0:progress)*33000;auto.textContent='Ⅱ Pause'}
for(let evt of ['wheel','touchstart','keydown'])addEventListener(evt,e=>{if(!auto.contains(e.target))stop()},{passive:true})
document.querySelectorAll('a[href^="#"]').forEach(link=>link.onclick=e=>{
 e.preventDefault();stop();if(!menu.inert)toggleMenu()
 $(link.hash).scrollIntoView({behavior:reduce?'instant':'smooth'})
})
function frame(ms){
 requestAnimationFrame(frame)
 let t=reduce?0:ms*.001,dt=Math.min(.06,(ms-prev)/1000);prev=ms
 let length=journey.offsetHeight-h
 if(started!==null){
  const elapsed=ms-started
  // Match scroll velocity at both joins. The shoe reaches the floor
  // before the page slows to a stop, keeping time for the weight shift.
  const a=T.MathUtils.clamp((elapsed-33000)/2400,0,1)
  const b=T.MathUtils.clamp((elapsed-35400)/1400,0,1)
  const descent=.805*a+a*(1-a)*((1-a)*(.07273*length/h-.805)+a*(.805-.72))
  const lift=.195*b+.225*b*(1-b)
  scrollTo(0,journey.offsetTop+Math.min(1,elapsed/33000)*length+(descent+Math.min(.195,lift))*h)
  if(elapsed>=36800)stop()
 }
 let y=scrollY,d=y-journey.offsetTop
 mouse.lerp(pointer,1-Math.exp(-dt*6))
 let dark=y>$('#work').offsetTop-50&&y<$('#about').offsetTop-50||d>=0&&d<length+h-60&&progress>.147&&progress<.86
 document.body.classList.toggle('dark',dark)
 if(y<h){crewFrame(dt,y/h)}
 else if(d>-h&&d<length+h){
 if(renderer&&canvas.parentNode!==stage)stage.append(canvas)
 let target=Math.min(1,Math.max(0,d/length))
 progress+= (target-progress)*(reduce?1:1-Math.exp(-dt*12))
 drawFlight(progress,t)
 const controls=$('.hud'),fade=smooth(.05,.26,(d-length)/h)
 controls.style.opacity=1-fade
 controls.style.visibility=fade===1?'hidden':'visible'
 }else {progress=d<0?0:1;$('#within').style.visibility='hidden'}
 voyager.frame(progress,d,t,reduce)
 if(!reduce)for(let el of media){let r=el.getBoundingClientRect();if(r.bottom>0&&r.top<h)el.style.translate='0 '+((r.top+r.height/2-h/2)/h*2.5)+'%'}
}
requestAnimationFrame(frame)