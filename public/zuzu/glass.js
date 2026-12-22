// Liquid glass for Zuzu.
// Chromium can bend the backdrop through an SVG lens. Everything else gets the same rim, depth and light
// from glass.css with a plain blur, because Safari and Firefox ignore url() inside backdrop-filter.
const glass=(()=>{
  const bends=!!(window.chrome||navigator.userAgentData?.brands?.some(b=>b.brand==='Chromium'))&&CSS.supports('backdrop-filter','url(#a)');
  const NS='http://www.w3.org/2000/svg';
  const defs=document.createElementNS(NS,'svg');
  defs.setAttribute('width',0);defs.setAttribute('height',0);defs.setAttribute('aria-hidden','true');
  defs.style.cssText='position:absolute;pointer-events:none';
  // Metaballs: droplets stay joined until they are far enough apart.
  defs.innerHTML='<filter id="goo" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="8"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 24 -10" result="g"/><feGaussianBlur stdDeviation="5" result="s"/><feComposite in="g" in2="s" operator="arithmetic" k2="1" k3="-1"/><feColorMatrix values="0 0 0 0 .27 0 0 0 0 .2 0 0 0 0 .44 0 0 0 .5 0" result="rim"/><feOffset in="s" dy="7"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .14 0 0 0 0 .34 0 0 0 .2 0" result="shade"/><feMerge><feMergeNode in="shade"/><feMergeNode in="g"/><feMergeNode in="rim"/></feMerge></filter>';
  document.body.append(defs);
  let count=0;
  const lenses=new Map();

  // Red and green hold how far each pixel looks sideways: nothing in the middle, steep at the bevel.
  function map(w,h,bezel){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d'),img=g.createImageData(w,h),r=Math.min(w,h)/2;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const px=x+.5-w/2,py=y+.5-h/2;
      const qx=Math.abs(px)-(w/2-r),qy=Math.abs(py)-(h/2-r);
      const ox=Math.max(qx,0),oy=Math.max(qy,0),len=Math.hypot(ox,oy);
      const depth=r-len-Math.min(Math.max(qx,qy),0);
      const t=Math.max(0,Math.min(1,1-depth/bezel)),bend=t*t*(1.6-.6*t);
      const nx=len?Math.sign(px)*ox/len:0,ny=len?Math.sign(py)*oy/len:0,i=4*(y*w+x);
      img.data[i]=128-nx*bend*127;img.data[i+1]=128-ny*bend*127;img.data[i+2]=128;img.data[i+3]=255;
    }
    g.putImageData(img,0,0);
    return c.toDataURL();
  }
  function shape(el,o){
    const w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);
    if(w<8||h<8||(o.w===w&&o.h===h))return;
    o.w=w;o.h=h;
    const only=(ch,i)=>`<feDisplacementMap in="soft" in2="map" scale="${(o.bend*(1+i*.13)).toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values="${[0,1,2].map(k=>k===ch?[0,1,2,3,4].map(j=>+(j===k)).join(' '):'0 0 0 0 0').join(' ')} 0 0 0 1 0" result="c${ch}"/>`;
    // Each colour bends a little differently, which leaves the thin prismatic fringe.
    o.filter.innerHTML=`<feGaussianBlur in="SourceGraphic" stdDeviation="${o.blur}" result="soft"/><feImage href="${map(w,h,Math.min(o.bezel,h/2))}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>${only(0,0)}${only(1,1)}${only(2,2)}<feBlend in="c0" in2="c1" mode="screen" result="rg"/><feBlend in="rg" in2="c2" mode="screen"/>`;
    for(const [k,v] of Object.entries({x:0,y:0,width:w,height:h}))o.filter.setAttribute(k,v);
    el.style.setProperty('--lens',`url(#${o.filter.id})`);
  }
  const watch=new ResizeObserver(list=>{
    for(const {target} of list){
      const o=lenses.get(target);
      if(!o)continue;
      clearTimeout(o.timer);
      // Rebuild once a morph has settled, not on every frame of it.
      o.timer=setTimeout(()=>shape(target,o),o.w?140:0);
    }
  });
  function add(el,{bend=46,bezel=20,blur=1.2}={}){
    el.classList.add('lg');
    if(!bends||lenses.has(el))return el;
    const filter=document.createElementNS(NS,'filter');
    filter.id='lens'+count++;
    filter.setAttribute('filterUnits','userSpaceOnUse');
    filter.setAttribute('primitiveUnits','userSpaceOnUse');
    filter.setAttribute('color-interpolation-filters','sRGB');
    defs.append(filter);
    lenses.set(el,{filter,bend,bezel,blur});
    el.classList.add('bends');
    watch.observe(el);
    return el;
  }
  function drop(el){
    const o=lenses.get(el);
    if(!o)return;
    clearTimeout(o.timer);watch.unobserve(el);o.filter.remove();lenses.delete(el);
  }
  // The rim light leans with the pointer, and a press glows where the finger is.
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  addEventListener('pointermove',e=>{
    if(!still.matches)document.documentElement.style.setProperty('--light',(-42+70*(e.clientX/innerWidth-.5)).toFixed(1)+'deg');
  },{passive:true});
  addEventListener('pointerdown',e=>{
    const el=e.target.closest?.('.lg');
    if(!el)return;
    const b=el.getBoundingClientRect();
    el.style.setProperty('--px',(100*(e.clientX-b.left)/b.width).toFixed(1)+'%');
    el.style.setProperty('--py',(100*(e.clientY-b.top)/b.height).toFixed(1)+'%');
  },{passive:true});
  // A real damped spring, sampled into a CSS easing so transitions and animations share one feel.
  function spring(bounce=.25,steps=36){
    const z=1-bounce,wn=7.4/z,wd=wn*Math.sqrt(1-z*z)||1e-3;
    const points=Array.from({length:steps+1},(_,i)=>{
      const t=i/steps;
      return i===steps?1:+(1-Math.exp(-z*wn*t)*(Math.cos(wd*t)+z*wn/wd*Math.sin(wd*t))).toFixed(4);
    });
    return CSS.supports('transition-timing-function','linear(0,1)')?`linear(${points})`:`cubic-bezier(.3,${(1+bounce*1.6).toFixed(2)},.5,1)`;
  }
  const ease={soft:spring(.12),pop:spring(.38)};
  document.documentElement.style.setProperty('--spring',ease.soft);
  document.documentElement.style.setProperty('--spring-pop',ease.pop);
  return {add,drop,ease,bends};
})();
