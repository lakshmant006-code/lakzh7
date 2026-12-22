// Meeting Zuzu. Each answer turns into a bead that orbits him; at the end you see them all and decide what he keeps.
const learned=new Map();
const meet=(()=>{
  const $=s=>document.querySelector(s);
  const el=$('.meet'),title=el.querySelector('.say'),sub=el.querySelector('.sub'),slot=el.querySelector('.meet-slot');
  const live=el.querySelector('[role=status]');
  const pour=el.querySelector('.pour'),cta=el.querySelector('.pour-cta'),field=pour.querySelector('input'),go=el.querySelector('.pour-send');
  const quiet=el.querySelector('.meet-quiet'),back=el.querySelector('.meet-back'),skip=el.querySelector('.meet-skip');
  const {soft,pop}=glass.ease;
  const art=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const paths={
    cross:'M6 6L18 18M18 6L6 18'
  };
  const topics={
    dinner:['Dinner plans','#e8663f'],remind:['Reminders','#cf8a12'],calls:['Phone calls','#1f9d6d'],gifts:['Gifts','#d94f8a'],texts:['Texts','#2f82e0']
  };
  const faces={dinner:'food',remind:'bell',calls:'call',gifts:'gift',texts:'text'};
  let token=0,step='',name='',tone='Short',picks=[],beads=[],frame=0,then=0,home=0,first=true;
  const z={y:0,s:1,vy:0,vs:0,ty:0,ts:1};
  const calm=()=>reducedMotion.matches;
  const wait=ms=>new Promise(r=>setTimeout(r,calm()?0:ms));
  const act=(node,keys,duration,easing=soft,delay=0)=>calm()?Promise.resolve():node.animate(keys,{duration,easing,delay,fill:'backwards'}).finished.catch(()=>{});
  // Everything is measured in the phone's own pixels, whatever size the phone is drawn at.
  function spot(node){
    const a=node.getBoundingClientRect(),b=screen.getBoundingClientRect(),k=screen.offsetWidth/b.width;
    return {x:(a.left-b.left+a.width/2)*k,y:(a.top-b.top+a.height/2)*k,w:a.width*k,h:a.height*k};
  }

  /* Zuzu and his beads share one loop. */
  function place(y,s){z.ty=screen.clientHeight*y;z.ts=s;if(calm()){z.y=z.ty;z.s=s}}
  function loop(now){
    if(!meeting)return;
    const dt=Math.min(.032,(now-then)/1000||.016);then=now;
    for(const k of ['y','s']){
      z['v'+k]+=((z['t'+k]-z[k])*150-z['v'+k]*17)*dt;
      z[k]+=z['v'+k]*dt;
    }
    const breath=calm()?0:Math.sin(now*.0017);
    jelly.style.transform=`translateY(${z.y-home+breath*2.5}px) scale(${z.s*(1-breath*.006)},${z.s*(1+breath*.008)})`;
    const orbiting=beads.filter(b=>!b.dock);
    orbiting.forEach((b,i)=>{
      const want=i/orbiting.length*Math.PI*2;
      b.phase+=(want-b.phase)*Math.min(1,dt*4);
      const a=b.phase+(calm()?0:now*.00075),front=Math.sin(a),rx=Math.min(screen.clientWidth/2-26,z.s*(step==='cards'?58:94)),ry=z.s*27;
      const ox=Math.cos(a)*rx,oy=front*ry,x=screen.clientWidth/2+ox*.975+oy*.22,y=z.y+4-ox*.22+oy*.975;
      const u=calm()?1:Math.max(0,Math.min(1,(now-b.t0)/b.time)),e=u*u*(3-2*u),lift=Math.sin(Math.PI*u)*-34;
      b.x=b.from.x+(x-b.from.x)*e;b.y=b.from.y+(y-b.from.y)*e+lift;
      const size=b.size=(.84+.16*front)*e+b.start*(1-e);
      b.el.style.zIndex=front>0||u<.8?6:3;
      b.el.style.opacity=Math.min(1,u*6)*(front>0?1:.86);
      b.el.style.transform=`translate(${b.x}px,${b.y}px) scale(${size})`;
    });
    frame=requestAnimationFrame(loop);
  }
  function addBead(key,hue,face,from){
    const node=document.createElement('div');
    node.className='bead';node.style.setProperty('--hue',hue);node.innerHTML=face;node.setAttribute('aria-hidden','true');
    screen.append(node);
    const b={key,el:node,from,start:.5,t0:performance.now(),time:680,phase:beads.length?beads.at(-1).phase+1:0,x:from.x,y:from.y};
    beads.push(b);
    return b;
  }
  function dropBead(key){
    const b=beads.find(x=>x.key===key);
    if(!b)return;
    beads=beads.filter(x=>x!==b);
    act(b.el,[{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(6px)'}],200,'ease-in').then(()=>b.el.remove());
  }
  function gulp(big=1){
    if(calm())return;
    const c='translate(-50%,-50%) ';
    canvas.animate([{transform:c+'scale(1)'},{transform:c+`scale(${1+.09*big},${1-.08*big})`,offset:.22},{transform:c+`scale(${1-.05*big},${1+.08*big})`,offset:.52},{transform:c+'scale(1)'}],{duration:380,easing:'ease-in-out'});
  }

  /* Words bloom in one after another and lift away together. */
  function words(node,text,delay=0){
    node.replaceChildren();
    text.split(' ').forEach((w,i)=>{
      const s=document.createElement('span');
      s.textContent=w;node.append(i?' ':'',s);
      act(s,[{opacity:0,transform:'translateY(16px) scale(.94)',filter:'blur(9px)'},{opacity:1,transform:'none',filter:'blur(0)'}],620,soft,delay+i*44);
    });
  }
  async function hush(all=true){
    const old=[...title.children,...sub.children,...all?slot.children:[]].filter(n=>n.style.opacity!=='0');
    if(!old.length)return;
    await Promise.all(old.map((s,i)=>act(s,[{opacity:1,filter:'blur(0)'},{opacity:0,transform:'translateY(-12px)',filter:'blur(7px)'}],190,'ease-in',Math.min(i*9,70)).then(()=>{s.style.opacity=0})));
  }
  function clearSlot(){screen.querySelector('.fan')?.remove();slot.querySelectorAll('.lg').forEach(glass.drop);slot.replaceChildren()}
  // The same glass flows from button to field and back.
  function shape(mode,{label='',placeholder='',lift=0}={}){
    pour.inert=mode==='none';
    pour.classList.toggle('dark',mode==='cta');
    if(mode==='cta'){
      if(cta.textContent!==label){cta.textContent=label;act(cta,[{opacity:0,filter:'blur(5px)'},{opacity:1,filter:'blur(0)'}],260,'ease-out',90)}
      pour.style.setProperty('--w',Math.max(148,label.length*9.2+62)+'px');
    }else if(mode==='ask'){
      field.placeholder=placeholder;field.setAttribute('aria-label',placeholder);
      pour.style.setProperty('--w',screen.clientWidth-34+'px');
    }
    pour.style.setProperty('--lift',lift+'px');
    const changed=pour.dataset.mode!==mode;
    pour.dataset.mode=mode;
    if(changed&&mode!=='none')ripple(pour);
  }
  const show=(node,on)=>node.toggleAttribute('data-off',!on);
  function hint(text,fn){if(text)quiet.textContent=text;quiet.onclick=fn;show(quiet,!!text)}
  async function enter(next,{y,s,top,head,note=''}){
    const run=++token;
    step=next;
    show(back,next!=='hello');show(skip,true);hint('');
    pour.inert=true;
    await hush();
    if(run!==token)return false;
    clearSlot();
    screen.dataset.step=next;
    el.style.setProperty('--top',top);
    place(y,s);
    live.textContent=head+' '+note;
    words(title,head,60);words(sub,note,60+head.split(' ').length*44);
    pour.inert=false;
    return run;
  }

  async function hello(){
    const run=await enter('hello',{y:.355,s:1.95,top:'56%',head:'Hi, I’m Zuzu.',note:'Tell me what you need. I’ll take it from there.'});
    if(!run)return;
    pour.onsubmit=e=>{e.preventDefault();ask()};
    shape('none');
    await wait(first?620:120);
    if(run!==token)return;
    first=false;
    shape('cta',{label:'Say hi'});
  }

  async function ask(){
    dropBead('name');
    const done=enter('name',{y:.3,s:1.5,top:'48%',head:'What should I call you?'});
    express('Happy');
    field.value=name;go.disabled=!name;
    shape('ask',{placeholder:'Your name'});
    pour.inert=false;
    field.focus({preventScroll:true}); // inside the tap, so phones open the keyboard
    const run=await done;
    if(!run)return;
    pour.onsubmit=async e=>{
      e.preventDefault();
      const typed=field.value.trim().replace(/^(hi|hey|hello)[,!. ]+/i,'').replace(/^(i[’']?m|i am|my name is|my name[’']s|call me|it[’']?s|this is)\s+/i,'').replace(/[.!,]+$/,'').trim();
      if(!typed)return;
      name=typed[0].toUpperCase()+typed.slice(1);
      pour.inert=true;
      field.value=name;
      await swallow(field);
      if(run!==token)return;
      addBead('name','#7a55d4',[...name][0].toUpperCase().replace(/[&<>]/g,''),{x:screen.clientWidth/2,y:z.y});
      parade();
    };
  }
  // The typed letters leave the field one by one and Zuzu eats them.
  async function swallow(input){
    if(calm()){input.value='';return}
    const box=spot(input),text=[...input.value.trim()];
    const pen=document.createElement('canvas').getContext('2d');
    pen.font='17px '+getComputedStyle(input).fontFamily;
    input.value='';input.blur();go.disabled=true;
    let x=box.x-box.w/2;
    await Promise.all(text.map((ch,i)=>{
      const f=document.createElement('span');f.className='flyer';f.textContent=ch;screen.append(f);
      const x0=x,y0=box.y-11,x1=screen.clientWidth/2-4,y1=z.y-8,delay=i*Math.min(38,420/text.length);
      x+=pen.measureText(ch).width-.34;
      const side=(i%2?1:-1)*(22+i*3);
      return act(f,[{transform:`translate(${x0}px,${y0}px)`,opacity:1},
        {transform:`translate(${x0+(x1-x0)*.35+side}px,${y0+(y1-y0)*.42}px) scale(1.35) rotate(${side*.5}deg)`,opacity:1,offset:.5,easing:'ease-in'},
        {transform:`translate(${x1}px,${y1}px) scale(.3)`,opacity:.2}],560,'ease-out',delay).then(()=>{f.remove();if(i%2===0)gulp(.7)});
    }));
    gulp(1.3);
  }

  function chip(label,hue,face,cls=''){
    const node=document.createElement(cls?'div':'button');
    if(!cls)node.type='button';
    node.className='meet-chip '+cls;node.style.setProperty('--hue',hue);
    node.innerHTML=face;node.append(label);
    return glass.add(node,{bend:30,bezel:15,blur:.8});
  }
  /* The things Zuzu handles run a ring around Zuzu, who watches from the middle. Then the ring winds in and they slip behind Zuzu. */
  const deck=[
    ['weather','<b class="big">68°</b><span>At sunset</span>'],['call',app.picture('call')+'<b>On hold</b><span>0:26</span>'],['date','<small>Fri</small><b class="big">12</b><span>Dinner</span>'],
    ['flowers','<b>Pink tulips</b><span>Ready at 6</span>'],['ticket','<small>Table</small><b>Flour + Water</b><span>7:30 PM</span>'],['remind',app.picture('bell')+'<b>Leave at</b><span>7:15 PM</span>'],
    ['route','<b>8 min walk</b><span>To dinner</span>'],['gift',app.picture('cake')+'<b>Lemon cake</b><span>Pick up</span>'],['text',app.picture('text')+'<b>Mom replied</b><span>“Can’t wait”</span>']
  ];
  async function parade(){
    const run=await enter('cards',{y:.44,s:1.5,top:'76%',head:`Nice to meet you, ${name}.`});
    if(!run)return;
    shape('none');
    if(calm()){choose();return}
    const fan=document.createElement('div');fan.className='fan';fan.setAttribute('aria-hidden','true');
    const cards=deck.map(([kind,html],i)=>{
      const n=document.createElement('div');n.className='fan-card '+kind;n.innerHTML=html;
      if(kind==='route'||kind==='flowers'){
        const pic=document.querySelector('.task.'+kind+' svg')?.cloneNode(true);
        if(pic){pic.setAttribute('class','pic');pic.setAttribute('preserveAspectRatio','xMidYMid slice');n.prepend(pic)}
      }
      n.style.opacity=0;fan.append(n);
      return {n,x:0,y:0,top:0,gone:false};
    });
    screen.append(fan);
    const clamp=x=>Math.max(0,Math.min(1,x)),gap=360/cards.length;
    const live=()=>run===token&&fan.isConnected;
    await new Promise(done=>{
      let turn=0,speed=250,before=0,full=0;
      requestAnimationFrame(function tick(now){
        if(!live())return done();
        const dt=before?Math.min(.032,(now-before)/1000):0;before=now;
        // They come in quickly, drift once the ring is whole, then spin up as it winds in.
        if(!full&&turn>=360-gap+80)full=now;
        const held=full?now-full:0,wind=held>1500?(held-1500)/1000:0;
        speed+=((wind?430:full?46:250)-speed)*Math.min(1,dt*(wind?2.6:5));
        turn+=speed*dt;
        const cx=screen.clientWidth/2,R=Math.max(122,Math.min(152,screen.clientHeight*.174));
        let left=0,seen=null;
        cards.forEach((c,i)=>{
          if(c.gone)return;
          left++;
          const ran=turn-gap*i;
          if(ran<0)return;
          // Every card enters from the left on the same line, which curls into the ring.
          const arrive=1-clamp(ran/80),u=clamp((wind-i*.075)/.95),pull=u*u*(3-2*u);
          const a=(ran-90)*Math.PI/180,up=(1+Math.cos(a))/2;
          const rad=(R+200*arrive*arrive)*(1-pull);
          c.x=Math.sin(a)*rad;c.y=-Math.cos(a)*rad;c.top=up;
          const size=(.62+.34*Math.pow(up,1.6))*(1-pull*.74);
          c.n.style.opacity=clamp(ran/14);
          c.n.style.zIndex=Math.round(up*40)+(u?0:40);
          c.n.style.transform=`translate(${cx+c.x}px,${z.y+c.y}px) rotate(${Math.sin(a)*30*(1-pull)}deg) scale(${size})`;
          if(u===1){c.gone=true;c.n.remove();gulp(.7)}
          // Zuzu follows the newest arrival, then whichever card is on top.
          if(!full||!seen||c.top>seen.top)seen=c;
        });
        if(seen)look(seen.x*1.3,seen.y*1.3);
        if(!left)return done();
        requestAnimationFrame(tick);
      });
    });
    if(!live())return;
    fan.remove();gulp(1.8);express('Happy');
    await wait(150);
    if(run===token)choose();
  }
  // Chips drift out from under Zuzu and settle, nearest first.
  function rise(nodes){
    const cx=screen.clientWidth/2,cy=screen.clientHeight*.235;
    nodes.map(n=>[n,spot(n)]).sort((a,b)=>Math.hypot(a[1].x-cx,a[1].y-cy)-Math.hypot(b[1].x-cx,b[1].y-cy)).forEach(([n,p],i)=>
      act(n,[{opacity:0,transform:`translate(${(cx-p.x)*.55}px,${(cy-p.y)*.42}px) scale(.55)`,filter:'blur(8px)'},{opacity:1,filter:'blur(0)',offset:.45},{opacity:1,transform:'none',filter:'blur(0)'}],820,soft,200+i*70));
  }
  // Glass that has just changed shape keeps rippling for a moment.
  function ripple(node,big=1){
    if(calm())return;
    node.animate({scale:['1 1',`${1+.07*big} ${1-.11*big}`,`${1-.04*big} ${1+.08*big}`,`${1+.02*big} ${1-.03*big}`,'1 1']},{duration:640,easing:'ease-in-out'});
  }
  async function choose(){
    const run=await enter('topics',{y:.235,s:1.25,top:'39%',head:'What can I take off your plate?'});
    if(!run)return;
    const row=document.createElement('div');row.className='meet-chips';slot.append(row);
    function add(key,label,hue,face){
      const node=chip(label,hue,face);
      node.setAttribute('aria-pressed',picks.some(p=>p.key===key));
      node.onclick=()=>{
        const on=!picks.some(p=>p.key===key);
        node.setAttribute('aria-pressed',on);
        if(on){
          picks.push({key,label,hue,face});
          const p=spot(node);
          addBead(key,hue,face,{x:p.x-p.w/2+23,y:p.y});
          look(p.x-screen.clientWidth/2,p.y-z.y);gulp(.5);
        }else{picks=picks.filter(p=>p.key!==key);dropBead(key)}
        ripple(node,.9);ripple(pour,.7);
      };
      row.append(node);
      return node;
    }
    const nodes=Object.entries(topics).map(([key,[label,hue]])=>add(key,label,hue,app.picture(faces[key])));
    shape('cta',{label:'That’s it'});
    pour.onsubmit=e=>{e.preventDefault();voice()};
    rise(nodes);
  }
  const samples={Short:'“Booked. 7:30, patio.”',Chatty:'“Good news, the patio’s yours at 7:30. Leave by 7:15 and you’ll be early.”'};
  async function voice(){
    dropBead('tone');
    const run=await enter('tone',{y:.27,s:1.4,top:'45%',head:'How should I talk?'});
    if(!run)return;
    const bar=document.createElement('div');bar.className='tone';bar.setAttribute('role','radiogroup');bar.setAttribute('aria-label','How Zuzu talks');
    const thumb=document.createElement('b'),sample=document.createElement('p');
    sample.className='tone-sample';sample.setAttribute('role','status');
    bar.append(thumb);
    const at=()=>tone==='Short'?0:100;
    const buttons=['Short','Chatty'].map(t=>{
      const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('role','radio');
      b.onclick=()=>pick(t);bar.append(b);return b;
    });
    bar.onkeydown=e=>{
      if(!/^Arrow/.test(e.key))return;
      e.preventDefault();pick(tone==='Short'?'Chatty':'Short');buttons.find(b=>b.tabIndex===0).focus();
    };
    function paint(){buttons.forEach(b=>{const on=b.textContent===tone;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});thumb.style.transform=`translateX(${at()}%)`}
    function pick(t){
      if(t===tone)return;
      const from=at();tone=t;paint();
      // The thumb stretches like a drop while it travels.
      act(thumb,[{transform:`translateX(${from}%) scale(1)`},{transform:`translateX(50%) scale(1.3,.84)`,offset:.32},{transform:`translateX(${at()}%) scale(.95,1.05)`,offset:.68},{transform:`translateX(${at()}%) scale(1)`}],480,'ease-in-out');
      words(sample,samples[t]);
      t==='Chatty'?express('Happy'):gulp(.9);
    }
    slot.append(glass.add(bar,{bend:34,bezel:17,blur:1}),sample);
    paint();words(sample,samples[tone],260);
    act(bar,[{opacity:0,transform:'translateY(24px) scale(.8,.9)'},{opacity:1,transform:'none'}],640,pop,140);
    shape('cta',{label:'Sounds good'});
    pour.onsubmit=e=>{
      e.preventDefault();
      // It waits where the choice was made, then joins the others on their way down.
      const b=addBead('tone','#168a99',app.picture('voice'),spot(thumb));
      b.dock=true;b.size=1;b.el.style.zIndex=6;
      b.el.style.transform=`translate(${b.x}px,${b.y}px)`;
      act(b.el,[{opacity:0,scale:1},{opacity:1,scale:1}],180,'ease-out');
      keep();
    };
  }

  async function keep(){
    const run=await enter('memory',{y:.215,s:1.2,top:'37%',head:'Can I remember this?',note:'You can change or forget anything, anytime.'});
    if(!run)return;
    const row=document.createElement('div');row.className='meet-chips';slot.append(row);
    const facts=[{key:'name',label:name,hue:'#7a55d4',face:'<b style="color:var(--hue)">Aa</b>'},...picks,{key:'tone',label:tone==='Short'?'Keep it short':'Keep it chatty',hue:'#168a99',face:app.picture('voice')}];
    const cards=facts.map(f=>{
      const node=chip(f.label,f.hue,f.face,'known');
      const x=document.createElement('button');x.type='button';x.className='drop';x.innerHTML=art(paths.cross);x.setAttribute('aria-label','Don’t remember '+f.label);
      x.onclick=async()=>{
        facts.splice(facts.indexOf(f),1);
        dropBead(f.key);
        await act(node,[{opacity:1,scale:1,filter:'blur(0)'},{opacity:0,scale:1.25,filter:'blur(8px)'}],220,'ease-out');
        const others=[...row.children].filter(n=>n!==node),was=others.map(spot);
        glass.drop(node);node.remove();
        others.forEach((n,i)=>{const now=spot(n);act(n,[{transform:`translate(${was[i].x-now.x}px,${was[i].y-now.y}px)`},{transform:'none'}],460,soft)});
        if(!facts.length)finish(facts,false,run);
      };
      node.append(x);row.append(node);
      return node;
    });
    // Bead and chip travel as one object: it leaves orbit, and opens into words as it lands.
    cards.forEach((n,i)=>{
      const b=beads.find(x=>x.key===facts[i].key),to=spot(n);
      if(!b)return;
      b.dock=true;b.el.style.zIndex=6;
      if(calm()){b.el.remove();return}
      const x=to.x-to.w/2+23,y=to.y,dx=b.x-x,dy=b.y-y,delay=i*55,time=900,ball='inset(5px calc(100% - 40px) 5px 5px round 30px)',steps=24;
      const path=Array.from({length:steps+1},(_,k)=>{
        const u=k/steps,m=Math.min(1,u/.68),e=m*m*m*(m*(6*m-15)+10),bow=Math.sin(Math.PI*e)*(dx>0?26:-26);
        return {u,x:dx*(1-e)+bow,y:dy*(1-e),e};
      });
      const fade=(u,a,z)=>Math.max(0,Math.min(1,(u-a)/(z-a)));
      act(b.el,path.map(q=>({offset:q.u,transform:`translate(${x+q.x}px,${y+q.y}px) scale(${(b.size||1)+(1.06-(b.size||1))*q.e})`,opacity:1-fade(q.u,.6,.8)})),time,'linear',delay).then(()=>b.el.remove());
      act(n,path.map(q=>({offset:q.u,transform:`translate(${q.x}px,${q.y}px)`,opacity:fade(q.u,.5,.62)})),time,'linear',delay);
      act(n,[{clipPath:ball},{clipPath:ball,offset:.56,easing:'cubic-bezier(.25,.9,.25,1)'},{clipPath:'inset(-14px -14px -30px -14px round 40px)'}],time+160,'linear',delay);
    });
    beads=[];
    shape('cta',{label:'Yes, remember',lift:-46});
    hint('Just for now',()=>finish(facts,false,run));
    pour.onsubmit=e=>{e.preventDefault();finish(facts,true,run)};
  }

  async function finish(facts,kept,run){
    if(run!==token)return;
    const mine=++token;
    pour.inert=true;hint('');show(back,false);show(skip,false);
    learned.clear();nickname='';
    if(kept)for(const f of facts){
      if(f.key==='name')nickname=name;
      else learned.set(f.key,{kind:f.key==='tone'?'How I talk':'Help with',value:f.label});
    }
    const nodes=[...slot.querySelectorAll('.meet-chip')];
    hush(false);
    if(kept){
      await Promise.all(nodes.map((n,i)=>{
        const p=spot(n);
        return act(n,[{transform:'none',opacity:1},{transform:'translateY(8px) scale(1.04)',opacity:1,offset:.25,easing:'cubic-bezier(.6,0,.9,.5)'},{transform:`translate(${screen.clientWidth/2-p.x}px,${z.y-p.y}px) scale(.12)`,opacity:.3}],460,'ease-out',i*70).then(()=>{n.style.opacity=0;gulp(1)});
      }));
      if(mine===token)express('Happy');
    }else await Promise.all(nodes.map((n,i)=>act(n,[{transform:'none',opacity:1,filter:'blur(0)'},{transform:`translate(${i%2?14:-14}px,-70px) scale(1.12)`,opacity:0,filter:'blur(9px)'}],520,'ease-in',i*45).then(()=>{n.style.opacity=0})));
    if(mine===token)handoff(mine);
  }
  async function handoff(mine){
    await hush();
    if(mine!==token)return;
    clearSlot();
    screen.dataset.step='chat';
    field.value='';go.disabled=true;
    shape('ask',{placeholder:'Ask anything'});pour.inert=true;
    beads.forEach(b=>act(b.el,[{opacity:1},{opacity:0}],160,'ease-in').then(()=>b.el.remove()));beads=[];
    gulp(1.6);
    await wait(140);
    if(mine!==token)return;
    z.ty=home;z.ts=1;
    await wait(660);
    if(mine!==token)return;
    stop();
    greet();
    for(const [n,y] of [[identity,-8]])act(n,[{opacity:0,transform:`translateY(${y}px) scale(.94)`},{opacity:1,transform:'none'}],420,pop);
  }
  function greet(){
    clearTimeout(timer);flushReplies();
    phase='idle';booked=false;flower='';keepsake='';
    messages.replaceChildren();chat.scrollTop=0;
    app.begin({name,tone,picks:picks.map(p=>p.key)});
  }

  function start(){
    document.querySelector('dialog[open]')?.close();
    if(closeViewer)closeViewer();
    if(meeting)stop();
    endIntro();
    if(currentTab!==0)navigate(0);
    clearTimeout(timer);flushReplies();
    meeting=true;token++;app.reset();
    name='';tone='Short';picks=[];first=true;
    screen.classList.add('opening','meeting');
    el.hidden=false;
    jelly.style.visibility='visible';
    for(const area of [identity,chat,dock])area.inert=true;
    title.replaceChildren();sub.replaceChildren();clearSlot();
    pour.dataset.mode='none';
    home=jelly.offsetTop+jelly.offsetHeight/2;
    Object.assign(z,{y:screen.clientHeight*.25,s:.5,vy:0,vs:0});
    act(jelly,[{opacity:0},{opacity:1}],260,'ease-out');
    then=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);
    if(!ctx){stop();greet();return}
    hello();
  }
  function stop(){
    token++;meeting=false;cancelAnimationFrame(frame);
    beads.forEach(b=>b.el.remove());beads=[];
    document.querySelectorAll('.flyer').forEach(f=>f.remove());
    clearSlot();title.replaceChildren();sub.replaceChildren();
    el.hidden=true;screen.dataset.step='chat';
    screen.classList.remove('opening','meeting');
    jelly.style.transform='';jelly.style.visibility='';
    for(const area of [jelly,identity,chat,dock])area.inert=false;
  }

  go.innerHTML=art('M12 19V5M6 11l6-6 6 6');back.innerHTML=art('M15 5l-7 7 7 7');
  glass.add(pour,{bend:44,bezel:20,blur:1.6});glass.add(back,{bend:26,bezel:14,blur:1});
  field.oninput=()=>{go.disabled=!field.value.trim();pointerUntil=0;look(Math.min(130,field.value.length*9)-90,190)};
  back.onclick=()=>{field.blur();({name:hello,cards:ask,topics:ask,tone:choose,memory:()=>{addBeads();voice()}})[step]?.()};
  // Stepping back out of the summary puts the answers back in orbit.
  function addBeads(){
    const from={x:screen.clientWidth/2,y:z.y};
    addBead('name','#7a55d4',[...name][0].toUpperCase().replace(/[&<>]/g,''),from);
    for(const p of picks)addBead(p.key,p.hue,p.face,from);
  }
  skip.onclick=()=>{field.blur();learned.clear();nickname='';hint('');show(back,false);show(skip,false);handoff(++token)};
  addEventListener('resize',()=>{
    if(!meeting)return;
    home=jelly.offsetTop+jelly.offsetHeight/2;
    const y={hello:.355,name:.3,cards:.44,topics:.235,tone:.27,memory:.215}[step];
    if(y)z.ty=screen.clientHeight*y;
    if(pour.dataset.mode==='ask')pour.style.setProperty('--w',screen.clientWidth-34+'px');
  });
  window.visualViewport?.addEventListener('resize',()=>{
    const keys=innerWidth<=480?Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop):0;
    el.style.setProperty('--keys',(keys>80?keys-18:0)+'px');
  });
  return {start,stop};
})();

/* The blue "Plan Mom's birthday dinner" bubble is the first card of the montage, so asking for it plays it. */
async function planBirthday(){
  removeActions();
  appendMessage('Plan Mom’s birthday dinner',true);
  if(!motionOK()||!ctx){birthdayStart();return}
  const run=playback;
  await new Promise(r=>setTimeout(r,520));
  if(run!==playback||meeting)return;
  const fades=[chat,dock,identity].map(n=>n.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'}));
  await Promise.all(fades.map(f=>f.finished));
  if(run!==playback||meeting){fades.forEach(f=>f.cancel());return}
  birthdayStart();
  const done=openChat(true);
  fades.forEach(f=>f.cancel());
  done.catch(endIntro);
}
glass.add(document.querySelector('#composer'),{bend:44,bezel:20,blur:4});
glass.add(document.querySelector('#identity'),{bend:26,bezel:13,blur:3});
panel.classList.add('lg');
document.querySelector('#runMotion').onclick=()=>meet.start();
meet.start();
