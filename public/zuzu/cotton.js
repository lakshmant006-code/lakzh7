// Plucked cotton falls to the floor and piles up. Zuzu puts up with it, then trembles, then loses his temper.
window.cotton=(()=>{
  const LIMIT=8,R=14,c='translate(-50%,-50%) ';
  let balls=[],plucks=0,frame=0,then=0,shiver=null,raging=false,calmer=0;
  const floor=()=>screen.clientHeight-R-5;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  function head(){
    const a=jelly.getBoundingClientRect(),b=screen.getBoundingClientRect(),k=screen.offsetWidth/b.width;
    return {x:(a.left+a.width/2-b.left)*k,y:(a.top+a.height/2-b.top)*k,s:a.width/jelly.offsetWidth*k};
  }
  const paint=b=>{b.el.style.transform=`translate(${b.x}px,${b.y}px) rotate(${b.turn}deg) scale(${1+b.flat},${1-b.flat})`};
  function step(now){
    const dt=Math.min(.024,(now-then)/1000||.016);then=now;
    let moving=false;
    for(const b of balls){
      if(b.rest||b.taken)continue;
      // Light as fluff: it drifts from side to side and never falls very fast.
      b.age+=dt;
      b.vy+=(1500-b.vy*2.5)*dt;
      b.vx+=(Math.sin(b.age*5+b.seed)*130-b.vx*1.5)*dt;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.turn+=b.vx*dt*2.6;b.flat*=Math.exp(-9*dt);
      const w=screen.clientWidth;
      if(b.x<44||b.x>w-44){b.x=Math.max(44,Math.min(w-44,b.x));b.vx*=-.5}
      for(const o of balls){
        if(o===b||o.taken)continue;
        const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy)||.01,gap=R*1.75-d;
        if(gap<=0)continue;
        b.x+=dx/d*gap;b.y+=dy/d*gap;
        const hit=(b.vx*dx+b.vy*dy)/d;
        if(hit<0){b.vx-=dx/d*hit*1.25;b.vy-=dy/d*hit*1.25}
        if(o.rest&&Math.abs(hit)>140){o.rest=false;o.vx-=dx/d*60}
      }
      if(b.y>floor()){
        b.y=floor();
        if(b.vy>90)b.flat=Math.min(.26,b.vy/2100);
        b.vy=b.vy>90?b.vy*-.34:0;b.vx*=.72;
      }
      b.still=Math.hypot(b.vx,b.vy)<34?b.still+dt:0;
      if(b.still>.45){b.rest=true;b.flat=0}else moving=true;
      paint(b);
    }
    frame=moving?requestAnimationFrame(step):0;
  }
  function run(){if(!frame){then=performance.now();frame=requestAnimationFrame(step)}}

  function say(text,loud){
    screen.querySelector('.grumble')?.remove();
    const h=head(),p=document.createElement('p');
    p.className='grumble'+(loud?' loud':'');p.setAttribute('role','status');p.textContent=text;
    p.style.left=h.x+42*h.s+'px';p.style.top=h.y-34*h.s+'px';
    screen.append(p);
    p.animate([{opacity:0,transform:'translate(-14px,12px) scale(.5)'},{opacity:1,transform:'none'}],{duration:420,easing:glass.ease.pop});
    setTimeout(()=>p.animate({opacity:[1,0],transform:['none','translateY(-10px)']},{duration:260,fill:'forwards'}).finished.then(()=>p.remove()),loud?2300:1500);
  }
  // The more he has lost, the thinner he gets and the harder he shakes.
  function mood(){
    canvas.style.scale=1-plucks*.017;
    shiver?.cancel();shiver=null;
    if(plucks<3||raging)return;
    const a=(plucks-2)*.62;
    shiver=canvas.animate({translate:['0 0',`${a}px ${-a*.4}px`,`${-a}px ${a*.3}px`,`${a*.7}px ${a*.4}px`,`${-a*.8}px 0`,'0 0']},{duration:300-plucks*20,iterations:Infinity});
  }
  function settle(){
    clearTimeout(calmer);
    calmer=setTimeout(()=>{if(raging||!plucks)return;plucks--;mood();settle()},plucks>4?7000:4500);
  }
  function giveBack(b,delay=0){
    b.taken=true;
    const h=head(),up=Math.min(b.y,h.y)-20;
    return b.el.animate([{transform:b.el.style.transform},{transform:`translate(${b.x+(h.x-b.x)*.35}px,${b.y+(up-b.y)*.55}px) rotate(${b.turn+160}deg) scale(1.1)`,offset:.5,easing:'ease-in'},{transform:`translate(${h.x}px,${h.y}px) rotate(${b.turn+320}deg) scale(.3)`}],{duration:560,delay,easing:'ease-out',fill:'forwards'}).finished.then(()=>{
      b.el.remove();balls=balls.filter(x=>x!==b);
      canvas.animate([{transform:c+'scale(1)'},{transform:c+'scale(1.09,.92)',offset:.3},{transform:c+'scale(1)'}],{duration:260});
    });
  }
  function steam(){
    const h=head();
    for(let i=0;i<12;i++){
      const p=document.createElement('i'),side=i%2?1:-1;p.className='steam';p.setAttribute('aria-hidden','true');
      p.style.left=h.x+side*30*h.s+'px';p.style.top=h.y-22*h.s+'px';
      screen.append(p);
      p.animate([{transform:'scale(.3)',opacity:0},{opacity:.9,offset:.2},{transform:`translate(${side*(34+Math.random()*34)}px,${-22-Math.random()*36}px) scale(1.7)`,opacity:0}],{duration:760,delay:180+(i>>1)*170,easing:'ease-out',fill:'backwards'}).finished.then(()=>p.remove());
    }
  }
  async function rage(){
    raging=true;clearTimeout(calmer);shiver?.cancel();shiver=null;
    // A held breath first.
    express('Squint');
    canvas.animate({translate:['0 0','3px 0','-3px 0','3px 0','-3px 0','0 0']},{duration:110,iterations:5});
    canvas.style.scale=.8;
    await pause(560);
    express('Angry');say('That’s MY fur!',true);steam();
    canvas.style.scale=1.2;
    const red=canvas.animate({filter:['none','hue-rotate(78deg) saturate(1.9)','hue-rotate(78deg) saturate(1.9)','none']},{duration:2500,easing:'ease-in-out'});
    // Three stomps. Everything on the floor jumps.
    for(let i=0;i<3;i++){
      canvas.animate([{transform:c+'scale(1)'},{transform:c+'translateY(-17px) scale(.92,1.12)',offset:.45,easing:'ease-in'},{transform:c+'translateY(3px) scale(1.18,.8)',offset:.72},{transform:c+'scale(1)'}],{duration:400,easing:'ease-out'});
      await pause(285);
      screen.animate({translate:['0 0','0 4px','0 -3px','0 1px','0 0']},{duration:210});
      for(const b of balls){b.rest=false;b.still=0;b.vy=-330-Math.random()*200;b.vx=(Math.random()-.5)*260}
      run();
      await pause(170);
      if(i===1)express('Angry');
    }
    await pause(420);
    // He takes every bit of it back.
    canvas.style.scale=1.08;
    await Promise.all(balls.filter(b=>!b.taken).map((b,i)=>giveBack(b,i*75)));
    await red.finished.catch(()=>{});
    plucks=0;raging=false;mood();
    express('Happy');
  }
  function drop(pull){
    if(raging||!pull.puff)return false;
    const el=pull.puff;
    el.getAnimations().forEach(a=>a.cancel());
    el.style.left=el.style.top='0';el.style.zIndex=8;el.style.pointerEvents='auto';el.style.cursor='pointer';el.classList.add('fluff');
    const cap=v=>Math.max(-900,Math.min(900,v||0));
    const b={el,x:pull.x,y:Math.min(pull.y,floor()),vx:cap(pull.vx)*.5,vy:cap(pull.vy)*.5,turn:0,flat:0,age:0,still:0,seed:Math.random()*6};
    el.onclick=()=>{if(raging||b.taken)return;plucks=Math.max(0,plucks-1);giveBack(b).then(()=>{mood();express('Happy')})};
    balls.push(b);paint(b);run();
    plucks++;
    if(plucks>=LIMIT){rage();return true}
    mood();settle();
    if(plucks===3)express('Surprise');
    else if(plucks===4)express('Shake');
    else if(plucks===5){express('Shake');say('Easy…')}
    else if(plucks===6)express('Squint');
    else if(plucks===7){express('Angry');say('Last warning.')}
    else express('Squint');
    return true;
  }
  return {drop};
})();
