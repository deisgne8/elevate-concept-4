(() => {
  const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const resetTop = () => { if (isReload) window.scrollTo({top:0,left:0,behavior:'instant'}); };
  if (isReload && location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  addEventListener('pageshow', resetTop, {once:true});
  document.addEventListener('DOMContentLoaded', resetTop, {once:true});
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  if(location.hash && !isReload) return;

  root.classList.add('loading-v');
  document.addEventListener('DOMContentLoaded',()=>{
    const stage=document.querySelector('.v-intro');
    const canvas=stage.querySelector('canvas')
    const ctx=canvas.getContext('2d')
    if(!ctx){root.classList.remove('loading-v');return}
    let frame,start,w,h
    const events=['pointerdown','keydown','wheel','touchstart']
    function finish(){
      cancelAnimationFrame(frame)
      root.classList.remove('loading-v','landing','aperture')
      events.forEach(e=>removeEventListener(e,finish))
      reduced.removeEventListener('change',finish)
      removeEventListener('resize',resize)
      canvas.width=canvas.height=0
    }
    function resize(){
      w=innerWidth;h=innerHeight
      const d=Math.min(devicePixelRatio,2)
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
      ctx.setTransform(d,0,0,d,0,0)
    }
    resize()
    addEventListener('resize',resize)
    events.forEach(e=>addEventListener(e,finish,{passive:true}))
    reduced.addEventListener('change',finish)

    // Vertices of the seven supplied wordmark outlines, in reading order.
    // Matching points on the rectangle give each notch a continuous path.
    const E=[0,28.81,142.34,28.81,142.34,51.74,48.35,51.74,48.35,113.9,128.67,113.9,128.67,126.62,48.35,126.62,48.35,213.75,142.35,213.75,142.35,236.84,0,236.84]
    const rectE=[0,0,1,0,1,.15,1,.15,1,.4,1,.4,1,.55,1,.55,1,.85,1,.85,1,1,0,1]
    const offsetE=x=>E.map((n,i)=>i%2?n:n+x)
    const V=[785.03,0,838.31,0,919.41,187.61,999.33,0,1015.05,0,901.49,265.64,901.49,265.64]
    const letters=[
      [E,rectE],
      [[258.36,28.81,306.7,28.81,306.7,213.75,400.38,213.75,400.38,236.84,258.36,236.84],[0,0,1,0,1,.8,1,.8,1,1,0,1]],
      [offsetE(514.67),rectE],
      [V,[0,0,.3,0,.55,0,.85,0,1,0,1,1,0,1]],
      [[1112.68,236.83,1202.38,28.8,1202.38,28.8,1296.22,236.83,1243.1,236.83,1187.17,116.42,1135.15,236.83],[0,1,0,0,1,0,1,1,.8,1,.5,1,.2,1]],
      [[1394.95,28.81,1559.87,28.81,1559.87,51.74,1501.66,51.74,1501.66,236.84,1453.16,236.84,1453.16,51.74,1394.95,51.74],[0,0,1,0,1,.2,1,.2,1,1,0,1,0,.2,0,.2]],
      [offsetE(1658.61),rectE]
    ]
    const mix=(a,b,t)=>a+(b-a)*t
    const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
    const ink='#1e2631',paper='#faf6f0'
    function polygon(points){
      ctx.moveTo(points[0],points[1])
      for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
      ctx.closePath()
    }
    const logoComplete=785+6*19+495
    const mergeStart=logoComplete+650
    const zoomStart=mergeStart+480
    const zoomDuration=1480
    function tick(now){
      start??=now
      const ms=now-start
      if(ms>=zoomStart+zoomDuration){finish();return}
      ctx.clearRect(0,0,w,h)
      const unit=Math.min(w*.88/1800.95,h*.41/266)
      ctx.save()
      ctx.translate(w/2,h/2)
      if(ms<zoomStart){
        ctx.fillStyle=ink
        ctx.scale(unit,unit)
        ctx.translate(-900.475,-132.82)
        // Move each half as a single row. Clip along the strokes of the V.
        if(ms>=mergeStart){
          const shift=940*ease((ms-mergeStart)/(zoomStart-mergeStart))
          for(const left of [true,false]){
            ctx.save()
            ctx.beginPath()
            polygon(left ? [0,0,812,0,901.49,265.64,0,265.64]
                         : [1007,0,1801,0,1801,265.64,901.49,265.64])
            ctx.clip()
            ctx.translate(left?shift:-shift,0)
            for(const i of left?[0,1,2]:[4,5,6]){
              ctx.beginPath();polygon(letters[i][0]);ctx.fill()
            }
            ctx.restore()
          }
          ctx.beginPath();polygon(V);ctx.fill()
        }else letters.forEach(([shape,rect],i)=>{
          const rise=1-Math.pow(1-Math.min(1,Math.max(0,(ms-45-i*61)/415)),3)
          if(!rise)return
          const form=ease((ms-785-i*19)/495)
          const points=shape.map((n,j)=>{
            const y=j%2
            const a=y?236.84-(1-rect[j])*208.03*rise: i*260+rect[j]*241
            return mix(a,n,form)
          })
          ctx.beginPath();polygon(points);ctx.fill()
        })
      }else{
        const t=Math.min(1,(ms-zoomStart)/zoomDuration)
        const maxScale=Math.max(w/61,h/134)*1.24
        const scale=unit*Math.exp(Math.log(maxScale/unit)*ease(Math.pow(t,1.4)))
        const focus=ease(t*2.1)
        ctx.scale(scale,scale)
        ctx.translate(-mix(900.475,918.8,focus),-mix(132.82,74,focus))
        if(t>=.29){
          root.classList.add('aperture')
          if(t>=.49)root.classList.add('landing')
          ctx.fillStyle=paper
          ctx.fillRect(-50000,-50000,100000,100000)
          // Fade the film into the opening while the V accelerates.
          ctx.save()
          ctx.globalCompositeOperation='destination-out'
          ctx.globalAlpha=ease((t-.29)/.36)
          ctx.beginPath()
          polygon([837.8,0,999.8,0,919.41,188.6])
          ctx.fill()
          ctx.restore()
        }
        ctx.beginPath();polygon(V);ctx.fillStyle=ink;ctx.fill()
      }
      ctx.restore()
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  },{once:true})
})()

