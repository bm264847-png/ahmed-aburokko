// The header and reveal use the same interwoven vector.
(()=>{
 const brand=document.querySelector('.brand'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const art=brand.innerHTML
 if(reduced)return
 function thread(el){
  const order=[6,7,5,5,3,4,2,4,5,7,6,5,3,2,1,1,0,0,0]
  el.querySelectorAll('path').forEach((line,i)=>{
   line.style.setProperty('--delay',order[i]*68+'ms')
   line.style.setProperty('--angle',(i%2?-1:1)*(order[i]*2+7)+'deg')
   line.style.setProperty('--lift',i<7?'-7%':'7%')
  })
 }
 thread(brand)
 addEventListener('pageshow',()=>document.body.classList.remove('departing'))
 addEventListener('click',e=>{
 let link=e.target.closest('a[href]')
 if(!link||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!link.getAttribute('href').match(/^(about|index)\.html/))return
 e.preventDefault();document.body.classList.add('departing')
 setTimeout(()=>location.assign(link.href+(link.hash?'':'#start')),390)
 })
 let replay=()=>{brand.classList.remove('spin');void brand.offsetWidth;brand.classList.add('spin')}
 brand.onpointerenter=brand.onfocus=replay
 brand.onpointermove=e=>{let r=brand.getBoundingClientRect();brand.style.transform='perspective(130px) rotateY('+((e.clientX-r.left)/r.width-.5)*26+'deg)'}
 brand.onpointerleave=()=>brand.style.transform=''
 if(location.hash||performance.getEntriesByType('navigation')[0]?.type==='back_forward'||document.referrer.endsWith('about.html')||document.referrer.endsWith('index.html'))return
 function reveal(){
 const splash=document.createElement('div')
 splash.className='splash';splash.innerHTML='<div class="lock spin">'+art+'<div class="waves"><i></i><i></i><i></i></div></div><div class="signature">Ahmed Aburokko</div><button>Skip intro ↗</button>'
 document.body.append(splash)
 let lock=splash.querySelector('.lock')
 thread(lock)
 let close=()=>{splash.remove();document.removeEventListener('keydown',keyboard);removeEventListener('wheel',close)}
 function keyboard(e){if(['Escape','Tab','Enter',' '].includes(e.key))close()}
 document.addEventListener('keydown',keyboard);addEventListener('wheel',close,{passive:true});splash.onpointerdown=close;splash.querySelector('button').onclick=close
 setTimeout(()=>{
 if(!splash.isConnected)return
 let r=brand.getBoundingClientRect(),l=lock.getBoundingClientRect()
 let dx=r.x+r.width/2-l.x-l.width/2,dy=r.y+r.height/2-l.y-l.height/2
 splash.classList.add('lift')
 lock.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+r.width/l.width+')',color:getComputedStyle(brand).color}],{duration:810,easing:'cubic-bezier(.76,0,.18,1)',fill:'forwards'}).onfinish=close
 },2300)
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",reveal,{once:true});else reveal()
})()