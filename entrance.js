// One rectangle anchors the WebGL viewport, the bezel and Ahmed.
const entrance=(()=>{
 const lead=$('#lead'),bezel=$('#tablet'),title=$('#within'),media=fallback||canvas
 const lines=[...title.children]
 document.body.append(title)
 function layout(p){
  const lift=smooth(.004,.068,p),fill=reduce?Number(p>.121):smooth(.068,.166,p)
  const initial=Math.min(w*(mobile?.78:.42),h*.61)
  const width=initial+(w-initial)*fill,height=initial*.695+(h-initial*.695)*fill
  const narrow=mobile&&h>w, cx=w*(.5-(narrow?0:.233)*(1-lift))
  const cy=h*(.5+(narrow?.20:.322)*(1-lift))
  const left=cx-width/2,top=cy-height/2
  const rim=initial*.041,round=initial*.027*(1-fill)
  lead.style.transform='translateY('+((mobile?.165:.215)-.79*lift)*h+'px)'
  stage.classList.toggle('opening',p<.29)
  lead.hidden=bezel.hidden=p>=.166
  bezel.style.cssText='--edge:'+(round+rim)+'px;left:'+(left-rim)+'px;top:'+(top-rim)+'px;width:'+(width+2*rim)+'px;height:'+(height+2*rim)+'px'
  media.style.cssText='left:'+left+'px;top:'+top+'px;width:'+width+'px;height:'+height+'px;border-radius:'+round+'px'
  const visible=p>.161&&p<.316
  title.style.visibility=visible?'visible':'hidden'
  if(visible){
   const zoom=reduce?0:smooth(.212,.295,p)
   const scale=Math.min(19,1/(1-.995*zoom))
   
   title.style.transform='translate(-50%,-'+(50+22*(1-zoom))+'%) scale('+scale+')'
   title.style.opacity=1-smooth(.265,.292,p)
   lines.forEach((line,i)=>{
    const a=smooth(.162+i*.009,.19+i*.009,p)
    line.style.opacity=a
    line.style.wordSpacing=zoom*.81+'em'
    line.style.letterSpacing=(-.045+zoom*.16)+'em'
    line.style.transform='translateY('+(reduce?0:(1-a)*.72+(i-1)*zoom*.72)+'em)'
   })
  }
  return {cx,cy,width,height}
 }
 return {layout}
})()
let screenBox
