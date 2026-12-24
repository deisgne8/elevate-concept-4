const find=s=>document.querySelector(s),list=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
list('.gallery').forEach(section=>{
 const images=[...section.querySelectorAll('.photos img')]
 let i=0
 
 const previews=document.createElement('div')
 previews.className='previews'
 const tabs=images.map((image,n)=>{
  const btn=document.createElement('button')
  btn.setAttribute('aria-label',image.alt)
  btn.setAttribute('aria-pressed',n===0)
  btn.append(image.cloneNode())
  btn.onclick=()=>show(n-i)
  previews.append(btn)
  return btn
 })
 section.append(previews)
 function show(direction){
  i=(i+direction+images.length)%images.length
  images.forEach((el,n)=>el.classList.toggle('active',n===i))
  tabs.forEach((btn,n)=>btn.setAttribute('aria-pressed',n===i))
  section.querySelector('output').textContent='0'+(i+1)
  section.style.setProperty('--pos',i*100+'%')
 }
 section.querySelectorAll('.pager button').forEach((btn,j)=>btn.onclick=()=>show(j?1:-1))
 let x=0,y=0
 section.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 section.addEventListener('touchend',e=>{
  const dx=x-e.changedTouches[0].clientX
  if(Math.abs(dx)>Math.max(50,Math.abs(y-e.changedTouches[0].clientY)))show(Math.sign(dx))
 })
})
find('#menu').onclick=()=>find('#directory').showModal()
list('#directory nav a').forEach((link,i)=>{
 const preview=()=>{find('#directory img').src='assets/'+['walk.jpg','building.webp','flow.jpg','founder.jpg','terrace.jpg','light.webp'][i]}
 link.onmouseenter=link.onfocus=preview
})
list('dialog a,.close').forEach(a=>a.onclick=()=>a.closest('dialog').close())
find('#profile').onclick=()=>find('#bio').showModal()


list('.enquire').forEach(btn=>btn.onclick=()=>{
 find('select').selectedIndex=btn.closest('#development')?1:btn.textContent.startsWith('Buyer')?2:btn.textContent.startsWith('Broker')?3:0
 find('#callback').showModal()
})
list('form').forEach(form=>form.onsubmit=e=>{e.preventDefault();form.querySelector('output').textContent='Preview only. No details were sent.'})
document.body.classList.add('ready')


find('#views').onclick=()=>find('#views-dialog').showModal()
const feature=find('#development'),letters=list('svg.signature path'),picture=find('.feature-photo video'),details=list('.feature-copy>*')
function ease15(v){
 const x=Math.max(0,Math.min(1,v));
 return x*x*(3-2*x);
}
const pillars=find('#philosophy'),pillarPage=find('.pillar-page')
let pillarLift=0, slidePosition=null, slideVelocity=0, slideTime=0
function horizontal(){
 const remaining=pillars.getBoundingClientRect().top
 const travel=Math.max(1,(feature.offsetHeight-stage.offsetHeight)*.36)
 const now=performance.now()
 const dt=Math.min(50,now-slideTime)/1000
 slideTime=now
 // Critically damped response to individual wheel ticks, independent of frame rate.
 const target=Math.max(-travel*.35,Math.min(travel,remaining))
 if(reduced.matches||slidePosition===null||remaining>travel*1.35||remaining< -travel*.35){
  slidePosition=target
  slideVelocity=0
 }else{
  const rate=18, decay=Math.exp(-rate*dt)
  const gap=slidePosition-target
  const term=slideVelocity+rate*gap
  slidePosition=target+(gap+term*dt)*decay
  slideVelocity=(slideVelocity-term*rate*dt)*decay
  if(Math.abs(slidePosition-target)<.15&&Math.abs(slideVelocity)<4){
   slidePosition=target
   slideVelocity=0
  }else queueDraw()
 }
 const amount=reduced.matches?1:ease15(1-slidePosition/travel)
 const moving=amount>0&&amount<1
 // Keep both panels pinned until the horizontal movement finishes.
 const release=Math.min(0,slidePosition)
 const compensate=remaining<0&&remaining> -travel*.35 ?
    (release-remaining)*(1-ease15(-release/(travel*.35))) : 0
 pillarLift=reduced.matches?0:Math.min(travel,Math.max(0,remaining))-compensate
 stage.style.translate=reduced.matches?'':(-amount*100)+'% '+(moving?Math.max(0,-remaining):0)+'px'
 pillarPage.style.translate=reduced.matches?'':((1-amount)*100)+'% '+compensate+'px'
}
function progress15(el){
 const r=el.getBoundingClientRect();
 return reduced.matches?1:-r.top/Math.max(1,(r.height-el.firstElementChild.offsetHeight)*.64);
}

// One reversible clock. The interval between arrival and expansion is a still frame.
const slideMs=580, revealMs=410, holdMs=320, expandMs=1080
const still=slideMs+revealMs, expandAt=still+holdMs, total=expandAt+expandMs
let clock=0,lastFrame=0,openedAt=-Infinity
function refresh15(){
 const arrival=reduced.matches?1:ease15((clock-slideMs)/revealMs)
 feature.style.setProperty('--arrival',arrival)
 const f=reduced.matches?1:Math.max(0,(clock-expandAt)/expandMs)
 const vars=feature.style;
 vars.setProperty('--drop',ease15((f-.03)/.35));
 vars.setProperty('--fade',ease15((f-.04)/.32));
 vars.setProperty('--open',ease15((f-.22)/.53));
 vars.setProperty('--show',ease15((f-.73)/.17));
 feature.classList.toggle('ready',f>.73);
 const t=f
   letters.forEach((letter,i)=>{
     const n=ease15((t-.045-i*.018)/.185);
     letter.style.opacity=1-n;
     letter.style.transform='translateY('+(-n*110)+'px)';
   });
   picture.style.scale=1+.08*(1-ease15((t-.14)/.7));
   details.forEach((el,i)=>{
     const n=ease15((t-.70-i*.032)/.14);
     el.style.opacity=n;
     el.style.translate='0 '+(18*(1-n))+'px';
   });
}
reduced.addEventListener('change',queueDraw)
const contact=find('#contact'), contactTrack=find('.contact-track')
const contactCopy=list('.contact-copy>*')
let contactProgress=-.32, contactTime=0
function revealContact(){
 const box=contactTrack.getBoundingClientRect()
 const motion=!reduced.matches
 const target=Math.max(-.32,Math.min(1,(72-box.top)/Math.max(1,box.height-contact.offsetHeight)))
 const now=performance.now()
 const elapsed=Math.min(40,now-contactTime)
 contactTime=now
 const delta=target-contactProgress
 if(!motion||box.bottom<=0||box.top>=innerHeight||Math.abs(delta)<.0001){
  contactProgress=motion?target:1
 }else{
  const step=Math.min(elapsed/1150,Math.abs(delta)*(1-Math.exp(-elapsed/68)))
  contactProgress+=Math.sign(delta)*step
  queueDraw()
 }
 const p=contactProgress
 const align=ease15((p+.32)/.38)
 const join=ease15((p-.09)/.17)
 const expand=ease15((p-.30)/.46)
 const pan=ease15((p-.54)/.46)
 const style=contact.style
 style.setProperty('--offset-y',1-align)
 style.setProperty('--split',1-join)
 style.setProperty('--zoom',expand)
 style.setProperty('--pan',pan)
 style.setProperty('--shade',ease15((p-.42)/.29))
 contact.classList.toggle('joined',join===1)
 contactCopy.forEach((el,i)=>{
  const a=ease15((p-.61-i*.055)/.18)
  el.style.opacity=a
  el.style.visibility=a?'visible':'hidden'
  el.style.translate='0 '+(1-a)*38+'px'
 })
}
// Scroll progress uses untransformed layout coordinates, including the footer's final rows.
const entries=list('.reveal:not(.panels)>*,.pillar-card,#founder figure,#partners>small,#partners>h2,.panels figure,.footer-directory>*,.footer-legal')
const heroCopy=find('.heroCopy')
const positions=new Map()
function measureEntries(){
 for(const el of entries){
  let y=0
  for(let node=el;node;node=node.offsetParent)y+=node.offsetTop
  positions.set(el,y+(pillars.contains(el)?-pillarPage.offsetTop-pillars.firstElementChild.offsetTop:0))
 }
}
function revealSections(){
 const bottom=scrollY+innerHeight
 const height=document.documentElement.scrollHeight
 const heroVisible=reduced.matches?1:1-ease15(scrollY/(innerHeight*.68))
 heroCopy.style.setProperty('--hero-visible',heroVisible)
 entries.forEach(el=>{
  const y=positions.get(el)-(pillars.contains(el)?pillarLift:0)
  const stagger=el.parentElement.matches('.panels,.footer-directory')&&innerWidth>760?
    Array.prototype.indexOf.call(el.parentElement.children,el)*.035:0
  const distance=Math.min(innerHeight*.28,Math.max(1,height-y))
  const delay=Math.min(innerHeight*stagger,Math.max(0,height-y-distance))
  const value=reduced.matches?1:ease15((bottom-y-delay)/distance)
  if(el._entryValue!==value){
   el.style.setProperty('--appear',value)
   el._entryValue=value
  }
 })
}
entries.forEach(el=>el.classList.add('scroll-entry'))
measureEntries()
new ResizeObserver(()=>{measureEntries();queueDraw()}).observe(document.body)
addEventListener('resize',measureEntries)
document.fonts.ready.then(()=>{measureEntries();queueDraw()})
let pending=false
function draw(){
 pending=false
 horizontal()
 drawStory()
 revealSections()
 refresh15()
 find('header').classList.toggle('glass',scrollY>24)
 revealContact()
}
function queueDraw(){
 if(!pending){pending=true;requestAnimationFrame(draw)}
}
addEventListener('scroll',queueDraw,{passive:true})
addEventListener('resize',queueDraw)
addEventListener('load',queueDraw)

const fan=find('.story-fan')
const photos=list('.story-fan img')
const copy=list('#story small,#story h2,.story-copy p,.story-copy .flow-cta')

const centre=photos[2],destination=find('.interlude .read')
const story=find('#story'),stage=find('.feature-stage')

let previousOffset=0,previousStoryOffset=0
function drawStory(){
 const box=fan.getBoundingClientRect()
 const top=story.getBoundingClientRect().top-previousStoryOffset
 const positions=copy.map(el=>el.offsetTop)
 const end=stage.getBoundingClientRect()
 const stageTop=end.top-previousOffset
 const fanTop=box.top-previousStoryOffset
 const dest=destination.getBoundingClientRect()
 const now=performance.now()
 const open=reduced.matches||fanTop+box.height*.26<=innerHeight
 if(open&&!fan.classList.contains('open'))openedAt=now
 fan.classList.toggle('open',open)
 const elapsed=Math.min(40,now-lastFrame)
 lastFrame=now
 const progress=progress15(feature)
 const span=Math.max(1,innerHeight-72)
 const distance=Math.max(0,Math.min(1,1-stageTop/span))
 const target=progress<=0?distance*slideMs:
   progress<.14?slideMs+progress/.14*revealMs:
   progress<.25?still+(progress-.14)/.11*holdMs:
   expandAt+Math.min(1,(progress-.25)/.69)*expandMs
 if(reduced.matches||progress>=.995||stageTop+end.height<=0||!open)clock=target
 else if(now-openedAt>=1140||target<clock){
   const delta=target-clock
   clock+=Math.sign(delta)*Math.min(Math.abs(delta),elapsed)
 }
 if(clock!==target)queueDraw()
 const t=reduced.matches?0:ease15(clock/slideMs)
 // During a fast return keep the stage in view until its reveal has reversed.
 const shift=Math.max(span,stageTop)*(1-Math.min(clock/slideMs,1))-stageTop
 const offset=reduced.matches||!open||progress>1||clock===0&&target===0?0:shift
 const storyOffset=offset>0 ? offset+Math.max(0,-feature.getBoundingClientRect().top) : offset
 story.style.translate=storyOffset?'0 '+storyOffset+'px':''
 story.style.zIndex=storyOffset?'2':''
 previousStoryOffset=storyOffset
 stage.style.transform=offset?'translateY('+offset+'px)':''
 const landingTop=dest.top-previousOffset+offset
 previousOffset=offset
 copy.forEach((el,i)=>{
  const n=reduced.matches?1:ease15((innerHeight*.96-top-storyOffset-positions[i])/(innerHeight*.26))
  el.style.opacity=n
  el.style.translate='0 '+(1-n)*24+'px'
  el.style.visibility=n?'visible':'hidden'
 })
 const flying=t>0&&t<1
 fan.classList.toggle('flying',flying)
 destination.style.visibility=!reduced.matches&&t<1?'hidden':''
 centre.style.visibility=t===1?'hidden':''
 if(!flying){
  centre.style.cssText=t===1?'visibility:hidden':''
  return t===1
 }
 const mix=(a,b)=>a+(b-a)*t
 centre.style.left=mix(box.width*.37,dest.left-box.left)+'px'
 centre.style.top=mix(box.height*.05,landingTop-fanTop-storyOffset)+'px'
 centre.style.width=mix(box.width*.26,dest.width)+'px'
 centre.style.height=mix(box.height*.86,dest.height)+'px'
 centre.style.transform='rotate('+3*(1-t)+'deg)'
 return false
}
draw()





// Bend the photograph itself with scroll velocity. Keep the caption stationary.
const prints=list('.pillar-print,.portrait-print')
const inView=new Set()
let velocity=0,bend=0,previousY=scrollY,previousTime=0,paintId=0
function resetPrint(el){
 if(!el.classList.contains('bending'))return
 el.classList.remove('bending')
 if(el.matches('.pillar-print'))el.nextElementSibling.style.translate=''
 el.querySelector('canvas').width=0
}
const printObserver=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.isIntersecting)inView.add(entry.target)
  else{inView.delete(entry.target);resetPrint(entry.target)}
 }
},{rootMargin:'10% 0px'})
prints.forEach(el=>printObserver.observe(el))
function paintBend(now){
 paintId=0
 const dt=Math.max(8,Math.min(50,now-previousTime))
 const speed=slidePosition>0?0:(scrollY-previousY)/dt
 previousTime=now
 previousY=scrollY
 velocity+=(Math.max(-6,Math.min(6,speed))-velocity)*(1-Math.exp(-dt/72))
 const target=.057*Math.tanh(velocity/2.6)
 bend+=(target-bend)*(1-Math.exp(-dt/(speed?88:145)))
 if(reduced.matches||!inView.size||(!speed&&Math.abs(velocity)<.015&&Math.abs(bend)<.0003)){
  velocity=bend=0
  inView.forEach(resetPrint)
  return
 }
 for(const el of inView){
  const img=el.firstElementChild,canvas=el.lastElementChild
  if(!img.naturalWidth)continue
  const w=Math.min(1500,Math.round(el.clientWidth*Math.max(1,devicePixelRatio)))
  if(!w)continue
  const h=w*el.clientHeight/el.clientWidth
  const curve=el.matches(".portrait-print")?bend*.65:bend
  if(canvas.width!==w||canvas.height!==Math.round(h*1.14)){
   canvas.width=w
   canvas.height=Math.round(h*1.14)
  }
  const ctx=canvas.getContext('2d')
  if(!ctx)continue
  const ratio=Math.max(w/img.naturalWidth,h/img.naturalHeight)
  const sx=(img.naturalWidth-w/ratio)/2,sy=(img.naturalHeight-h/ratio)/2
  ctx.clearRect(0,0,w,canvas.height)
  const step=Math.max(1,Math.ceil(w/500))
  for(let x=0;x<w;x+=step){
   const u=(x+step/2)/w
   const y=h*(.07+4*curve*u*(1-u))
   ctx.drawImage(img,sx+x/ratio,sy,step/ratio,h/ratio,x,y,step,h)
  }
  if(el.matches('.pillar-print'))el.nextElementSibling.style.translate='0 '+Math.max(0,bend)*el.clientHeight+'px'
  el.classList.add('bending')
 }
 paintId=requestAnimationFrame(paintBend)
}
addEventListener('scroll',()=>{
 if(!paintId&&!reduced.matches)paintId=requestAnimationFrame(paintBend)
},{passive:true})




