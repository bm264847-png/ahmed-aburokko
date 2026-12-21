const profiles=[
 ['Web designer','Before you choose a layout, tell me what visitors come for. A course, a table, a first lesson? I design the page around that decision.'],
 ['Software team manager','I manage the software team at Istanbul Consulting Group (ICG) and study software engineering. If your team is stuck on a technical decision, I can help you weigh the options and plan the next build.'],
 ['English teacher & communication coach','Bring a conversation you want to handle better. I draw on five to six years of teaching English and my experience in sales to help you practice it.'],
 ['Photographer','I’m also a photographer. Before someone reads your introduction, they’ve probably seen your picture. What do you want that first impression to say?']
]
const skills=[
 ['Web design','Page structure','Visual design','Interaction design','Development'],
 ['Technology','Software engineering','Team management','AI workflows','AI training'],
 ['Coaching','English conversation','Business English','Communication skills','Sales conversations'],
 ['Photography','Portraits','Light','Composition','Visual storytelling']
]
let slide=0,changed=-2000,prev=0,p=0,drag=null
const profile=$('#profile'),header=$('header')
function change(n){
 slide=(slide+n+profiles.length)%profiles.length;changed=performance.now()
 $('#initial').textContent=profiles[slide][0][0]
 $('#role').textContent=profiles[slide][0];$('#bio').textContent=profiles[slide][1]
 $('#number').textContent='[[ 00'+(slide+1)+' / 004 ]]'
 if(!quiet)$('.caption').animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:420})
}
change(0)
profile.onpointerdown=e=>{if(!e.target.closest('.switch')){drag=[e.clientX,e.clientY];profile.setPointerCapture(e.pointerId)}}
profile.onpointerup=e=>{if(!drag)return;let dx=e.clientX-drag[0];if(Math.abs(e.clientY-drag[1])<60)change(Math.abs(dx)>25?-Math.sign(dx):e.clientX<W/2?-1:1);drag=null}
profile.onpointercancel=()=>drag=null


$('#left').onclick=()=>change(-1);$('#right').onclick=()=>change(1)
addEventListener('keydown',e=>{if(p>.8&&scrollY<$('#start').offsetHeight-H*.7&&e.key.startsWith('Arrow')&&['Left','Right'].includes(e.key.slice(5)))change(e.key==='ArrowLeft'?-1:1)})
const projects=['Turkey Trainings','Manhattan Espresso Cafe','Selim Sensei']
for(let i=0;i<3;i++){
 let items=projects.map((_,j)=>'<a href="index.html#work">'+projects[(j+i)%3]+'</a>').join('')
 $('#ticker').insertAdjacentHTML('beforeend','<div class="line">'+items.repeat(4)+'</div>')
}
$('.index').onpointermove=e=>{let r=$('#spectral').getBoundingClientRect();$('#spectral').style.cssText='--u:'+(e.clientX-r.left)+'px;--v:'+(e.clientY-r.top)+'px'}
skills.forEach(([name,...list],i)=>{
 let label='<strong>'+name+'<b>'+['✳','✦','✱','◈'][i]+'</b></strong>'
 $('#deck').insertAdjacentHTML('beforeend','<button class="playing" aria-label="'+name+'" aria-pressed="false"><div>'+label+list.map(l=>'<span>'+l+'</span>').join('')+label+'</div><div class="back">'+$('.brand').innerHTML+'</div></button>')
})
const cards=[...document.querySelectorAll('.playing')]
cards.forEach(card=>card.onclick=()=>{card.setAttribute('aria-pressed',card.getAttribute('aria-pressed')!=='true')})
const bits=$('#bits'),c=bits.getContext('2d')
let swarm=Array.from({length:1500},(_,i)=>({u:Math.random(),v:Math.random(),x:0,y:0,dx:0,dy:0}))
function scatter(t){
 if(bits.width!==W||bits.height!==H){bits.width=W;bits.height=H}
 c.clearRect(0,0,W,H);c.fillStyle='white'
 swarm.forEach((b,i)=>{
 let x=b.u*W,y=H*(1-b.v*(.24+.07*Math.sin(7*b.u+t)+.6*Math.pow(2*b.u-1,8)))
 let dx=x+b.x-px*W,dy=y+b.y-py*H,r=Math.hypot(dx,dy)
 b.dx=(b.dx-b.x*.02+(r<100?dx*.071:0))*.91;b.dy=(b.dy-b.y*.02+(r<100?dy*.071:0))*.91
 b.x+=b.dx;b.y+=b.dy
 c.save();c.translate(x+b.x,y+b.y);c.rotate(t+i)
 let s=W/210+1;c.fillRect(-s/2,-s/2,s,s);if(i%3===1){c.fillRect(-s,-1,s*2,2);c.fillRect(-1,-s,2,s*2)}
 c.restore()
 })
}
const menu=$('nav'),toggle=$('#toggle')
function toggleMenu(){let b=document.body.classList.toggle('open');menu.inert=!b;toggle.setAttribute('aria-expanded',b)}
toggle.onclick=toggleMenu
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.inert)toggleMenu()})
function go(y){scrollTo({top:y,behavior:quiet?'instant':'smooth'})}
let playing=null
const play=$('#explore')
function pauseLight(){playing=null;play.textContent='▶ Play the light sequence'}
function scrubLight(now){
 if(playing===null)return
 const at=Math.min(.89,(now-playing)/24000)
 scrollTo(0,at*($('#start').offsetHeight-H))
 if(at>=.89)pauseLight()
}
play.onclick=()=>{
 if(playing!==null)return pauseLight()
 playing=performance.now()-p*24000;play.textContent='Ⅱ Pause'
}
for(const event of ['wheel','touchstart','keydown'])addEventListener(event,e=>{if(!play.contains(e.target))pauseLight()},{passive:true})
document.addEventListener('click',e=>{if(!play.contains(e.target))pauseLight()})
document.querySelectorAll('a[href^="#"]').forEach(el=>el.onclick=e=>{e.preventDefault();if(!menu.inert)toggleMenu();go($(el.hash).offsetTop)})
$('form').onsubmit=e=>{e.preventDefault();location.href='mailto:ahmedaburokko@gmail.com?body='+encodeURIComponent($('#note').value)}
let audio
$('#sound').onclick=function(){
 if(!audio){audio=new AudioContext;for(let f of [55,82.41,110.1,164.81,220.3]){
 let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.value=3/f;o.connect(g).connect(audio.destination);o.start()}}
 else if(this.getAttribute('aria-pressed')==='true')audio.suspend();else audio.resume()
 this.setAttribute('aria-pressed',this.getAttribute('aria-pressed')!=='true')
}
let overscroll=0
addEventListener('wheel',e=>{
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2&&e.deltaY>0&&menu.inert){
 overscroll+=e.deltaY;if(overscroll>550)location.href='index.html#work'
 }else overscroll=0
},{passive:true})
function animate(now){
 requestAnimationFrame(animate)
 let dt=Math.min(.08,(now-prev)/1000);prev=now
 scrubLight(now);let t=quiet?0:now/1000,y=scrollY
 const first=$('#start').offsetHeight
 if(y<first){
 p+=(clamp(y/(first-H))-p)*(quiet?1:1-Math.exp(-dt*11))
 let intro=ease(.012,.078,p),end=ease(.78,.84,p)
 $('h1').style.opacity=1-intro;$('h1').style.translate='0 '+intro*110+'%'
 play.style.opacity=playing!==null?1:1-ease(.73,.80,p);play.inert=playing===null&&p>.80
 $('#statement').style.opacity=ease(.485,.52,p)-ease(.565,.618,p)
 $('#profileIntro').style.opacity=ease(.686,.722,p)-ease(.755,.802,p)
 profile.style.opacity=end;profile.inert=end<.5
 $('.marks').style.opacity=ease(.4,.49,p)-end*.8

 paint(p,t,dt,now,slide,quiet?0:1-ease(0,520,now-changed))
 }
 let deck=$('#skills'),d=clamp((y-deck.offsetTop)/(deck.offsetHeight-H)),spread=ease(.25,.72,d)
 if(y+H>deck.offsetTop&&y<deck.offsetTop+deck.offsetHeight){
 $('#skills h2').style.translate='0 '+(-280*ease(.13,.42,d))+'%';$('#skills h2').style.opacity=1-ease(.17,.37,d)
 $('#skills svg path').style.strokeDashoffset=1-2*ease(.18,1,d)
 cards.forEach((card,i)=>{
 let flip=ease(.25+i*.055,.58+i*.055,d),m=W<741,open=card.getAttribute('aria-pressed')==='true',hover=card.matches(':hover')
 let x=spread*(m?(i%2-.5)*W*.45:(i-1.5)*W*.23),cy=(1-spread)*H*.35+(m?(Math.floor(i/2)-.5)*card.offsetHeight*1.1*spread:0)
 card.style.transform='translate('+x+'px,'+(cy-(hover?10:0))+'px) rotateZ('+((i-1.5)*(1-spread)*5)+'deg) rotateY('+(180*(1-flip)+(open?180:0)+(hover?(px-.5)*22:0))+'deg)'
 })
 }
 if(Math.abs(y-$('#contact').offsetTop)<H)scatter(t)
 let reach=$('#reach').getBoundingClientRect();document.body.classList.toggle('dark',reach.top>50||reach.bottom<50)
}
requestAnimationFrame(animate)
