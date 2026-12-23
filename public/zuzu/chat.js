// The conversation itself: understands a request, answers with a working card, and suggests what to say next.
const app=(()=>{
  const {soft,pop}=glass.ease;
  // Emoji images from the design file's icon pack, so they look the same on every device. Only controls stay plain lines.
  const drawn=['bell','call','gift','text','list','cart','pill','bag','car','gym','food','mail','home','money','book','timer','cal','cake','heart','voice','thought','flower'];
  const marks={check:'M5 12.5l4.5 4.5L19 7.5',plus:'M12 5v14M5 12h14',like:'M12 20.500C8 18 3 14 3 9a4.8 4.8 0 0 1 9-2.4A4.8 4.8 0 0 1 21 9c0 5-5 9-9 11.500Z'};
  const hues={bell:'#cf8a12',call:'#1f9d6d',gift:'#d94f8a',text:'#2f82e0',list:'#6a45d8',cart:'#1f9d6d',pill:'#d6503f',bag:'#168a99',car:'#4a6ad8',gym:'#d6503f',food:'#e8663f',mail:'#2f82e0',home:'#168a99',money:'#1f9d6d',book:'#8a5a2b',timer:'#e8663f',cal:'#d6503f',cake:'#d94f8a',heart:'#7a55d4',thought:'#7a55d4',flower:'#d94f8a',check:'#1f9d6d',plus:'#5a5562'};
  // A reminder to call looks like a call, one to pay rent looks like money.
  const about=[[/\b(call|ring|phone)\b/,'call'],[/\b(pills?|vitamins?|medicine|meds|doctor|dentist)\b/,'pill'],[/\b(gifts?|presents?)\b/,'gift'],[/\b(birthday|cake|party)\b/,'cake'],[/\b(buy|shop|shopping|grocer\w*|milk|eggs|store)\b/,'cart'],
    [/\b(pay|rent|bills?|bank|invoice)\b/,'money'],[/\b(text|message|reply)\b/,'text'],[/\b(emails?|mail|post)\b/,'mail'],[/\b(gym|run|workout|walk|stretch|yoga)\b/,'gym'],[/\b(flight|trip|pack|travel|passport)\b/,'bag'],[/\b(leave|drive|car|pick up|pickup)\b/,'car'],
    [/\b(dinner|lunch|breakfast|cook|eat|oven)\b/,'food'],[/\b(clean|laundry|trash|bins?|lock|plants?|water)\b/,'home'],[/\b(read|study|homework|class|exam)\b/,'book'],[/\b(meeting|appointment)\b/,'cal']];
  const pictureFor=(text,other='bell')=>about.find(([re])=>re.test(text.toLowerCase()))?.[1]||other;
  const picture=k=>'<img class="pic-icon" alt="" draggable="false" src="/zuzu/emoji/'+k+'.webp">';
  const svg=k=>drawn.includes(k)?picture(k):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+marks[k]+'"/></svg>';
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
  const calm=()=>reducedMotion.matches;
  const act=(node,keys,duration,easing=soft,delay=0)=>calm()?Promise.resolve():node.animate(keys,{duration,easing,delay,fill:'backwards'}).finished.catch(()=>{});

  function h(tag,cls='',...kids){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(tag==='button')node.type='button';
    node.append(...kids);
    return node;
  }
  function badge(k){const b=h('i','app-icon');b.style.setProperty('--hue',hues[k]);b.innerHTML=svg(k);return b}
  function button(label,fn,cls='app-tool'){const b=h('button',cls,label);b.onclick=()=>fn(b);return b}
  function tick(label,on,fn){
    const b=h('button','app-tick');b.innerHTML=svg('check');
    const paint=v=>{b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',(v?'Done: ':'Mark done: ')+label)};
    paint(on);
    b.onclick=()=>{const v=b.getAttribute('aria-pressed')!=='true';paint(v);if(v)act(b,[{scale:.7},{scale:1.18,offset:.5},{scale:1}],380,'ease-out');fn(v)};
    return b;
  }
  const row=(k,title,detail,...end)=>h('div','app-row',badge(k),h('div','app-text',h('strong','',title),...detail?[h('span','',detail)]:[]),...end);

  let who='',chatty=false,picks=[],agenda=[],lists=new Map(),timers=new Set(),awaiting=null,last=null,used=new Set(),next=null,serial=0;
  const v=(short,long)=>chatty?long:short;

  /* ---- answers ---- */
  function post(text,node,actions=[]){
    const el=showScene('<p></p>');
    if(text)el.firstChild.textContent=text;else el.firstChild.remove();
    said('assistant',text);
    if(node)el.append(node);
    if(actions.length)el.append(h('div','actions',...actions.map(([label,fn,k])=>{
      const b=button(label,typeof fn==='string'?()=>respond(fn):fn,'action');
      if(k)b.insertAdjacentHTML('afterbegin',svg(k));
      return b;
    })));
    return el;
  }
  // Ask one thing and use whatever comes back, typed or tapped.
  function question(text,options,fn){
    awaiting=fn;
    post(text,null,options.map(o=>Array.isArray(o)?o:[o,o]));
    input.focus({preventScroll:true});
  }

  /* ---- time ---- */
  const days=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const numbers={a:1,an:1,one:1,two:2,three:3,five:5,ten:10,fifteen:15,twenty:20,thirty:30,'half an':.5};
  const span='(\\d+(?:\\.\\d+)?|half an|an?|one|two|three|five|ten|fifteen|twenty|thirty)[\\s-]*(seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?)';
  const unit=u=>/^s/i.test(u)?1e3:/^m/i.test(u)?6e4:/^h/i.test(u)?36e5:/^d/i.test(u)?864e5:6048e5;
  const length=x=>(numbers[x[1].toLowerCase()]??+x[1])*unit(x[2]);
  function when(text){
    const now=new Date();
    let rest=text,hit=false;
    const take=re=>{const x=rest.match(re);if(x){rest=rest.replace(x[0],' ');hit=true}return x};
    const inX=take(new RegExp('\\bin\\s+'+span+'\\b','i'));
    if(inX)return {date:new Date(+now+length(inX)),rest};
    let add=null,hour=null,minute=0,half='',part='';
    if(take(/\btomorrow\b/i))add=1;
    else if(take(/\btoday\b/i))add=0;
    else{
      const d=take(/\b(?:(?:on|next|this)\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i);
      if(d)add=(days.indexOf(d[1].toLowerCase())-now.getDay()+7)%7||7;
    }
    if(take(/\btonight\b/i)){part='night';add??=0}
    else{const p=take(/\b(?:(?:this|in the|at)\s+)?(morning|afternoon|evening|night)\b/i);if(p)part=p[1].toLowerCase()}
    const t=take(/\b(?:(?:at|by|for|to)\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b\.?/i)||take(/\b(?:at|by|to)\s+(\d{1,2})(?::(\d{2}))?\b(?!\s*%)/i)||take(/\b()(\d{1,2}:\d{2})\b/);
    if(t){
      if(t[2]?.includes(':')){const [a,b]=t[2].split(':');hour=+a;minute=+b}
      else{hour=+t[1];minute=+(t[2]||0);half=(t[3]||'').toLowerCase()}
    }else if(take(/\b(?:at\s+)?noon\b/i))hour=12;
    else if(take(/\b(?:at\s+)?midnight\b/i)){hour=0;add=(add??0)+1}
    if(!hit||hour>23||minute>59)return null;
    if(hour===null)hour={morning:9,afternoon:15,evening:18,night:19}[part]??9;
    else if(half==='p'&&hour<12)hour+=12;
    else if(half==='a'&&hour===12)hour=0;
    else if(!half&&hour<12&&hour>0&&(/after|eve|night/.test(part)||(part!=='morning'&&hour<7)))hour+=12;
    const date=new Date(now);
    date.setDate(now.getDate()+(add||0));date.setHours(hour,minute,0,0);
    if(date<=now){
      if(t&&!half&&!part&&hour<12&&+date+432e5>+now)date.setHours(hour+12);
      else if(part&&!t)return {date:new Date(Math.ceil((+now+36e5)/9e5)*9e5),rest};
      else date.setDate(date.getDate()+1);
    }
    return {date,rest};
  }
  const clock=d=>d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  function told(d){
    const mid=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate());
    const n=Math.round((mid(d)-mid(new Date()))/864e5);
    const day=n===0?'Today':n===1?'Tomorrow':n>0&&n<7?cap(days[d.getDay()]):d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
    return day+', '+clock(d);
  }
  const spoken=d=>told(d).replace(/^T/,'t').replace(', ',' at ');

  /* ---- reminders: these really go off while the page is open ---- */
  function arm(item){
    clearTimeout(item.timer);
    const wait=item.date-Date.now();
    if(!item.done&&wait<2e9)item.timer=setTimeout(()=>alarm(item),Math.max(0,wait));
  }
  function add(title,date){
    const item={id:++serial,title,date,k:pictureFor(title),done:false,paint:new Set()};
    agenda.push(item);arm(item);last=item;
    return item;
  }
  const repaint=item=>item.paint.forEach(f=>f());
  function move(item,date){item.date=date;item.done=false;arm(item);last=item;repaint(item)}
  function remove(item){clearTimeout(item.timer);agenda=agenda.filter(x=>x!==item);item.gone=true;if(last===item)last=null;repaint(item)}
  function reminderRow(item){
    const box=h('div','app-item');
    function paint(){
      box.replaceChildren(row(item.k,item.title,item.gone?'Deleted':item.done?'Done':told(item.date),...item.gone?[]:[tick(item.title,item.done,on=>{item.done=on;arm(item);repaint(item)})]));
      box.classList.toggle('is-done',item.done||!!item.gone);
    }
    item.paint.add(paint);paint();
    return box;
  }
  function reminderCard(item){
    const tools=h('div','app-tools',
      button('+10 min',()=>move(item,new Date(+item.date+6e5))),
      button('Change time',()=>askTime('When should I move it to?',d=>{move(item,d);post(`Moved to ${spoken(d)}.`,reminderCard(item))})),
      button('Delete',()=>remove(item)));
    const sync=()=>{tools.hidden=item.done||!!item.gone};
    item.paint.add(sync);
    return h('div','app-card',reminderRow(item),tools);
  }
  function askTime(text,fn){
    question(text,['In 10 minutes','Tonight','Tomorrow at 9 AM'],reply=>{
      const w=when(/^\d/.test(reply)?'at '+reply:reply);
      if(!w){askTime('I didn’t catch a time. Try “tonight” or “at 5”.',fn);return}
      fn(w.date);
    });
  }
  const tidy=s=>s.replace(/\s+/g,' ').replace(/[\s,.!?]+$/,'').replace(/\s+(at|on|by|for|in|to)$/i,'').trim();
  function remind(text){
    const body=text.replace(/^(please|can you|could you|zuzu)[, ]+/i,'').replace(/^(set|create|add|make)?\s*(an?|my)?\s*(reminder|alarm)\s*(to|for|about)?\s*/i,'').replace(/^(remind me|don[’']?t let me forget)\s*(to|about|that)?\s*/i,'');
    const w=when(body),title=cap(tidy(w?w.rest:body).replace(/^(to|about|that)\s+/i,''));
    const set=(name,date)=>{
      const item=add(name,date);
      post(v(`I’ll remind you ${spoken(date)}.`,`Got it. I’ll nudge you ${spoken(date)}, so you can stop thinking about it.`),reminderCard(item));
      next=item.k==='call'?[['What should I say?','text',`Write a text about ${name.replace(/^call /i,'')}`],['What’s coming up?','cal']]:[['Make it 10 minutes later','bell'],['What’s coming up?','cal']];
    };
    const time=name=>w?set(name,w.date):askTime('When?',d=>set(name,d));
    if(title)time(title);
    else question('What should I remind you about?',[['Call Mom','Call Mom','call'],['Take my vitamins','Take my vitamins','pill'],['Water the plants','Water the plants','home']],reply=>{
      const x=when(reply),name=cap(tidy((x?x.rest:reply).replace(/^(remind me )?(to|about)\s+/i,'')));
      x?set(name,x.date):time(name);
    });
  }

  /* The nudge itself, dropping out of the island. */
  function toast(k,title,detail,actions){
    screen.querySelector('.app-toast')?.remove();
    const el=h('div','app-toast',row(k,title,detail),h('div','app-tools',...actions.map(([label,fn])=>button(label,()=>{leave();fn()}))));
    el.setAttribute('role','alert');
    const leave=()=>{clearTimeout(gone);act(el,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-40px) scale(.7)'}],240,'ease-in').then(()=>el.remove())};
    const gone=setTimeout(leave,14000);
    screen.append(glass.add(el,{bend:30,bezel:18,blur:8}));
    act(el,[{opacity:0,transform:'translateY(-58px) scale(.34,.4)'},{opacity:1,transform:'none'}],640,pop);
  }
  function alarm(item){
    if(item.done||item.gone)return;
    toast(item.k,item.title,'Now',[['Done',()=>{item.done=true;repaint(item)}],['Snooze 10 min',()=>move(item,new Date(Date.now()+6e5))]]);
    express('Happy');
  }

  /* ---- timers ---- */
  function startTimer(ms,label='Timer'){
    const t={left:ms,total:ms,end:Date.now()+ms,on:true};
    const time=h('strong','app-time'),ring=h('i','app-ring'),pause=button('Pause',()=>{
      t.on?t.left=t.end-Date.now():t.end=Date.now()+t.left;t.on=!t.on;pause.textContent=t.on?'Pause':'Resume';
    });
    const tools=h('div','app-tools',pause,button('+1 min',()=>{t.total+=6e4;t.end+=6e4;t.left+=6e4;paint()}),button('Stop',()=>finish('Stopped')));
    const note=h('span','',label);
    function paint(){
      const left=Math.max(0,t.on?t.end-Date.now():t.left),s=Math.ceil(left/1e3);
      const hr=Math.floor(s/3600),mn=Math.floor(s/60)%60;
      time.textContent=(hr?hr+':'+String(mn).padStart(2,'0'):mn)+':'+String(s%60).padStart(2,'0');
      ring.style.setProperty('--left',left/t.total);
      if(t.on&&!left){finish('Time’s up');toast('timer',label==='Timer'?'Time’s up':label,'Timer finished',[['OK',()=>{}],['+5 min',()=>{startTimer(3e5,label);scrollToLatest()}]]);express('Happy')}
    }
    function finish(text){clearInterval(t.tick);timers.delete(t);note.textContent=text;tools.remove()}
    t.tick=setInterval(paint,250);timers.add(t);paint();
    post(v('Started.','Started. I’ll tell you when it’s up.'),h('div','app-card',h('div','app-row',ring,h('div','app-text',time,note)),tools));
  }

  /* ---- lists ---- */
  const split=s=>s.split(/\s*(?:,|;|\n|&|\band\b)\s*/i).map(x=>cap(tidy(x))).filter(Boolean);
  const listName=s=>/grocer|shop|food/i.test(s)||!s?'Groceries':cap(tidy(s));
  function fill(name,items){
    const list=lists.get(name)||{name,items:[],paint:new Set()};
    lists.set(name,list);
    for(const text of items)if(!list.items.some(x=>x.text.toLowerCase()===text.toLowerCase()))list.items.push({text,done:false});
    list.paint.forEach(f=>f());
    return list;
  }
  function listCard(list,k=list.name==='Groceries'?'cart':pictureFor(list.name,'list')){
    const head=h('div','app-slot'),rows=h('div','app-list'),form=h('form','app-add'),field=h('input'),go=h('button');
    go.type='submit';go.innerHTML=svg('plus');go.setAttribute('aria-label','Add item');
    field.placeholder='Add an item';field.setAttribute('aria-label','Add to '+list.name);field.enterKeyHint='done';
    form.append(field,go);
    form.onsubmit=e=>{e.preventDefault();const items=split(field.value);if(!items.length)return;field.value='';fill(list.name,items);field.focus()};
    const count=()=>{const n=list.items.filter(x=>x.done).length;head.replaceChildren(row(k,list.name,n===list.items.length&&n?'All done':`${n} of ${list.items.length} done`))};
    let seen=0;
    function paint(){
      count();
      rows.replaceChildren(...list.items.map((item,i)=>{
        const line=h('div','app-line'+(item.done?' is-done':''));
        line.append(tick(item.text,item.done,on=>{item.done=on;list.paint.forEach(f=>f())}),h('span','',item.text));
        if(i>=seen)act(line,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],320,soft,(i-seen)*45);
        return line;
      }));
      seen=list.items.length;
    }
    list.paint.add(paint);paint();
    return h('div','app-card',head,rows,form);
  }
  function addTo(name,items){
    if(!items.length){question(`What goes on ${name==='Groceries'?'the grocery list':'“'+name+'”'}?`,name==='Groceries'?['Milk, eggs and bread','Coffee and fruit']:[],reply=>addTo(name,split(reply)));return}
    const known=lists.has(name),list=fill(name,items);
    post(v(known?'Added.':'Here’s your list.',known?'Added. Anything else?':'Here’s your list. Tick things off as you go.'),listCard(list));
    next=[[name==='Groceries'?'Remind me to go shopping at 6 PM':`Remind me about ${name.toLowerCase()} tomorrow`,'bell'],['Add coffee to my grocery list','cart'],['What’s coming up?','cal']];
  }

  /* ---- plans ---- */
  const plans=[
    [/trip|weekend away|holiday|vacation|travel/,'bag',['Book somewhere to stay','Sort out transport','Check the weather','Pack','Share the plan']],
    [/birthday|party/,'cake',['Pick a date','Make the guest list','Send invites','Order a cake','Choose a gift']],
    [/meal|cook|dinner/,'food',['Choose three meals','Check what’s in the fridge','Write the grocery list','Pick a shopping day']],
    [/mov(e|ing)/,'home',['Book movers','Get boxes','Change your address','Transfer utilities','Pack a first-night bag']]
  ];
  function plan(what){
    if(!what){question('What are we planning?',[['A weekend trip','A weekend trip','bag'],['A birthday party','A birthday party','cake'],['My meals','My meals','food']],reply=>plan(reply));return}
    const name=cap(tidy(what.replace(/^(an?|the|my|our)\s+/i,'')));
    if(/^(day|today)$/i.test(name)){question('What has to happen today?',[],reply=>{post('One at a time. Start with the first.',listCard(fill('Today',split(reply)),'cal'))});return}
    const [,k,steps]=plans.find(([re])=>re.test(name.toLowerCase()))||[0,'list',['Pick a date','Decide who’s coming','Set a budget','Book what needs booking','Tell everyone']];
    post(v('Here’s a start. Change anything.','Here’s a start. Tick things off, or add what I’ve missed.'),listCard(fill(name,steps),k));
    next=[[`Remind me about ${name.toLowerCase()} tomorrow at 9 AM`,'bell'],['Write an invite','text'],['Help me find a gift','gift']];
  }

  /* ---- texts ---- */
  function compose(to,body){
    if(!to){question('Who’s it for?',['Mom','A friend','My boss'],reply=>compose(cap(tidy(reply.replace(/^(to|for|my|a)\s+/i,''))),body));return}
    if(!body){question(`What should I tell ${to}?`,['I’m running late','Are you free on Friday?','Thank you for today'],reply=>compose(to,reply));return}
    let line=cap(tidy(body.replace(/^(that|saying|to say)\s+/i,'')).replace(/\bi\b/g,'I').replace(/\bi[’']?m\b/gi,'I’m'));
    line+=/^(are|is|can|could|do|does|did|will|would|what|when|where|how|who)\b/i.test(line)?'?':'.';
    const name=/^(friend|boss)$/i.test(to)?'':' '+to;
    const forms={Simple:`Hey${name}, ${/^I\b|^I’/.test(line)?line:line[0].toLowerCase()+line.slice(1)}`,Warmer:`Hey${name}! Hope your day’s going well. ${line} Talk soon!`,Shorter:line};
    const area=h('textarea','app-draft');area.value=forms.Simple;area.rows=1;area.setAttribute('aria-label','Message to '+to);
    const fit=()=>{area.style.height='auto';area.style.height=area.scrollHeight+'px'};
    area.oninput=fit;
    const tones=h('div','app-seg',...Object.keys(forms).map((t,i)=>{
      const b=button(t,()=>{tones.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));area.value=forms[t];fit();act(area,[{opacity:.2,filter:'blur(4px)'},{opacity:1,filter:'blur(0)'}],300)},'');
      b.setAttribute('aria-pressed',!i);return b;
    }));
    const tools=h('div','app-tools',button('Copy',async b=>{
      try{await navigator.clipboard.writeText(area.value);b.textContent='Copied'}catch{area.focus();area.select();b.textContent='Press copy'}
      setTimeout(()=>b.textContent='Copy',1600);
    }));
    if(matchMedia('(pointer:coarse)').matches){
      const a=h('a','app-tool','Open Messages');a.href='#';a.onclick=()=>{a.href='sms:?&body='+encodeURIComponent(area.value)};tools.append(a);
    }
    post(v('Here’s a draft. You send it.','Here’s a draft. Edit it however you like, then send it yourself.'),h('div','app-card',row('text',to,'Draft'),area,tones,tools));
    new ResizeObserver((_,o)=>{if(area.offsetWidth){fit();o.disconnect()}}).observe(area);
    next=[[`Remind me to text ${to} tonight`,'bell'],['Write another text','text','Write a text'],['What’s coming up?','cal']];
  }

  /* ---- gifts ---- */
  const ideas={
    mom:[['home','A plant for the kitchen','Lasts longer than flowers'],['food','Dinner, just you two','No planning on Mom’s side'],['book','A printed photo book','Your year together']],
    partner:[['bag','A night away','Somewhere under two hours'],['book','A handwritten letter','Costs nothing, kept forever'],['food','Their favourite meal','Cooked by you']],
    kid:[['book','A story starring them','Personalised picture book'],['gym','Something to climb on','Gets them outside'],['gift','An art box','Paint, clay and paper']],
    any:[['food','A good olive oil','They’d never buy it themselves'],['book','A book you loved','With a note inside'],['home','A small plant','Hard to get wrong']]
  };
  function gifts(to){
    if(!to){question('Who’s it for?',[['Mom','Mom','heart'],['My partner','My partner','heart'],['A friend','A friend','heart'],['A kid','A kid','heart']],reply=>gifts(tidy(reply)));return}
    const person=cap(to.replace(/^(for|my|an?|our)\s+/i,'')),kind=/mom|mum|mother/i.test(to)?'mom':/partner|wife|husband|girlfriend|boyfriend/i.test(to)?'partner':/kid|son|daughter|niece|nephew|child/i.test(to)?'kid':'any';
    const name='Gifts for '+(/^(partner|friend|kid)$/i.test(person)?'a '+person.toLowerCase():person);
    post(v('Three ideas. Keep the ones you like.','Three ideas. Tap the ones you like and I’ll keep them in a list.'),h('div','app-card',...ideas[kind].map(([k,title,why])=>{
      const save=h('button','app-save');save.innerHTML=svg('like');save.setAttribute('aria-label','Save '+title);save.setAttribute('aria-pressed',false);
      save.onclick=()=>{
        const on=save.getAttribute('aria-pressed')!=='true';save.setAttribute('aria-pressed',on);
        const list=fill(name,on?[title]:[]);
        if(!on){list.items=list.items.filter(x=>x.text!==title);list.paint.forEach(f=>f());if(!list.items.length)lists.delete(name)}
        act(save,[{scale:.7},{scale:1.25,offset:.5},{scale:1}],380,'ease-out');
      };
      return row(k,title,why,save);
    })));
    next=[[`Show ${name.toLowerCase()}`,'gift'],['Remind me to buy a gift tomorrow','bell'],['Write a text','text']];
  }

  /* ---- calls and dinner ---- */
  function dinner(){
    occasion='Dinner';flower='';phase='restaurant';
    showScene('<p>Flour + Water has a quiet patio. Should I call and ask for a table for two on Friday?</p>'+card(restaurant()+'<div class="title"><h3>Flour + Water</h3></div><div class="info">Italian · Friday at 7:30 PM · 2 guests</div>'),[['Simulate call',callRestaurant,'primary'],['Not now',pauseDinner]]);
  }
  function call(person){
    if(!person){question('Who should we call?',[['A restaurant','Call a restaurant','food'],['The dentist','Call the dentist','pill'],['Mom','Call Mom','call']],reply=>call(tidy(reply.replace(/^call\s+/i,''))));return}
    if(/restaurant|table|flour/i.test(person)){occasion='Dinner';flower='';callRestaurant();return}
    post(`I can’t ring ${person} from this preview, but I can get you ready.`,null,[[`Remind me to call ${person}`,`Remind me to call ${person}`,'bell'],['Text instead',()=>{respond(`Text ${person}`)},'text']]);
  }

  /* ---- what's saved ---- */
  function coming(){
    const open=agenda.filter(x=>!x.done).sort((a,b)=>a.date-b.date),todo=[...lists.values()].filter(l=>l.items.some(x=>!x.done));
    if(!open.length&&!todo.length){post('Nothing yet. Want to add something?',null,[['Set a reminder','Set a reminder','bell'],['Start a list','Start a grocery list','cart']]);return}
    const box=h('div','app-card');
    box.append(...open.map(reminderRow),...todo.map(l=>{
      const b=h('button','app-open',row(l.name==='Groceries'?'cart':pictureFor(l.name,'list'),l.name,`${l.items.filter(x=>!x.done).length} left`));
      b.onclick=()=>respond('Show '+l.name);return b;
    }));
    post(open.length?`${open.length===1?'One thing':open.length+' things'} coming up${open.length?', starting '+spoken(open[0].date):''}.`:'No reminders, but you have a list going.',box);
  }
  function remember(text){
    const fact=cap(tidy(text.replace(/^(please\s+)?remember( that)?\s*/i,'')));
    if(!fact){question('What should I remember?',['I like quiet patios','I’m allergic to nuts'],reply=>remember(reply));return}
    const key='told'+ ++serial;
    learned.set(key,{kind:'You told me',value:fact});
    const box=h('div','app-card',row('heart',fact,'Remembered')),tools=h('div','app-tools',button('Forget',()=>{learned.delete(key);tools.remove();box.querySelector('span').textContent='Forgotten';box.firstChild.classList.add('is-done')}));
    box.append(tools);
    post(v('I’ll keep that in mind.','Good to know. I’ll keep that in mind.'),box);
    next=[['What do you remember?','heart'],['Find somewhere for dinner','food']];
  }
  const facts=()=>[...nickname?[['Your name',nickname]]:[],...keepsake?[['Coming up',keepsake]]:[],...[...learned.values()].map(f=>[f.kind,f.value])];
  function known(){
    const all=facts();
    if(!all.length){post('Nothing yet. Tell me something and I’ll keep it.');return}
    post('Here’s everything.',h('div','app-card',...all.map(([kind,value])=>row('heart',value,kind))),[['Change something',()=>identity.click()]]);
  }

  /* ---- understanding ---- */
  const starts={
    dinner:['find dinner','food','Find somewhere for dinner'],remind:['set a reminder','bell','Set a reminder'],calls:['make a call','call','Call a restaurant'],
    gifts:['pick a gift','gift','Help me find a gift'],texts:['write a text','text','Write a text'],list:['start a list','cart','Start a grocery list'],plan:['plan something','cal','Plan something']
  };
  // Three hand-painted strokes: a loaded start, an uneven belly and dry bristles where the brush lifts.
  const strokes=[
    'M2 8.500C1 5.500 5 4 11 3.800C48 2.200 92 4.600 138 2.600C158 1.800 178 1.600 195 2.400L186 3.900L199 4.600L181 6L192 7.300L170 7.700C126 8.600 84 7.400 44 10.200C30 11.200 16 12.600 8 11.800C4 11.400 2.500 10.200 2 8.500Z',
    'M3 6.200C4 3.200 10 3 18 3.700C62 6.400 104 3 150 4.300C168 4.700 184 5.200 198 4.200L188 6.300L196 7.600L176 8.200L187 9.900L164 10C120 10 78 8.200 36 10.600C24 11.300 12 11.600 6 10.400C3 9.700 2.300 8 3 6.200Z',
    'M2 9.800C2 7 7 6 14 5.500C56 2.400 100 3.200 144 1.800C164 1.200 182 1 197 2.600L183 3.300L194 5L174 5.300L184 7L160 6.700C118 6.700 80 8.600 42 11.200C28 12.200 14 13.200 7 12.600C3.500 12.200 2 11.400 2 9.800Z'];
  // What Zuzu can do, said as one sentence. The things in it are tappable, so there is no menu to read.
  function offer(keys){
    const said=h('p','actions can');let n=0;
    const say=node=>{said.append(node);act(node,[{opacity:0,translate:'0 12px',filter:'blur(5px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],520,soft,200+n++*75);return node};
    say(h('span','','I can'));
    keys.forEach((key,i)=>{
      const [phrase,k,ask]=starts[key],word=h('span','can-word',phrase),b=h('button','can-do',word);
      word.insertAdjacentHTML('beforeend','<svg class="brush" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="'+strokes[i%3]+'"/></svg>');
      b.insertAdjacentHTML('beforeend',svg(k));b.onclick=()=>respond(ask);
      const tail=i===keys.length-1?'.':i===keys.length-2?' or':',';
      said.append(' ');say(h('span','can-bit',b,tail));
      act(b.querySelector('.brush'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],460,'cubic-bezier(.5,.05,.2,1)',620+i*170);
      act(b.querySelector('.pic-icon'),[{scale:.2,rotate:'-24deg'},{scale:1,rotate:'0deg'}],620,pop,320+i*150);
    });
    if(ready!==false){said.append(' ');say(h('span','','Or just ask.'))}
    return said;
  }
  const strong=/^(please |can you |could you )?(remind|don[’']?t let me|text |message |write|draft|remember|call me |what[’']?s|what do|what can|show|set |start a |plan |help me|add .+ list|forget)|\btimer\b|\bremind me\b/i;

  /* ---- anything else goes to Claude, through the site's own server ---- */
  let ready=null,stop=null,talk=[];
  fetch('/api/zuzu').then(r=>r.json()).then(x=>{ready=!!x.ready},()=>{});
  const said=(role,text)=>{if(text)talk=[...talk,{role,text}].slice(-12)};
  const asks=/^(what|why|how|who|whose|where|when|which|is|are|am|was|were|do|does|did|can|could|should|would|will|tell me|explain|describe|give me|recommend|suggest|teach me|i feel|i[’']?m)\b|\?$/;
  const chore=/^(can|could|will|would) you (please )?(find|book|call|ring|text|message|tell (?!me)|add|plan|organi[sz]e|set|start|make a (list|call)|write an invite)\b/;
  function open(text){
    if(talk[talk.length-1]?.role!=='user')said('user',text);
    const el=document.createElement('div'),p=h('p','said'),indicator=h('div','incoming typing');
    el.className='scene incoming pending';el.append(p);el.setAttribute('aria-busy','true');
    indicator.setAttribute('role','status');indicator.append(h('span','sr-only','Zuzu is thinking'));
    removeActions();messages.append(indicator,el);
    const group={indicator,rows:[el]},control=new AbortController();
    pendingReplies.add(group);window.mood.think(indicator);goTo(chat.scrollHeight);
    let full='',shown=0,ended=false,frame=0;
    const close=()=>{ended=true;el.removeAttribute('aria-busy');if(stop===halt)stop=null};
    const halt=()=>{
      control.abort();cancelAnimationFrame(frame);close();
      if(full){p.textContent=full;finishReply(group,false);said('assistant',full)}
      else{pendingReplies.delete(group);indicator.remove();el.remove();window.mood.rest()}
    };
    stop=halt;
    // Words arrive in bursts, so let them out at an even pace and keep the last line in view unless you scrolled away.
    function speak(){
      if(shown<full.length){
        if(pendingReplies.has(group))finishReply(group);
        const follow=chat.scrollHeight-chat.clientHeight-chat.scrollTop<90;
        shown=calm()?full.length:Math.min(full.length,shown+Math.max(2,Math.ceil((full.length-shown)/14)));
        p.textContent=full.slice(0,shown);
        if(follow)chat.scrollTop=chat.scrollHeight;
      }
      if(ended&&shown>=full.length){close();said('assistant',full);prompt();return}
      frame=requestAnimationFrame(speak);
    }
    const now=new Date().toLocaleString('en-US',{weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
    fetch('/api/zuzu',{method:'POST',signal:control.signal,headers:{'content-type':'application/json'},body:JSON.stringify({messages:talk,name:who,chatty,time:now,facts:facts().map(([kind,value])=>kind+': '+value)})}).then(async r=>{
      if(!r.ok||!/^text\/plain/.test(r.headers.get('content-type')||'')){const x=await r.json().catch(()=>({}));throw new Error(x.error||'failed')}
      ready=true;speak();
      const reader=r.body.getReader(),decode=new TextDecoder();
      for(;;){
        const {value,done}=await reader.read();
        if(done)break;
        full+=decode.decode(value,{stream:true}).replace(/\*\*/g,'');
      }
      ended=true;
    }).catch(e=>{
      if(control.signal.aborted)return;
      const begun=!!full;halt();
      if(begun)return;
      if(e.message==='off'){ready=false;cannot(text);return}
      if(e.message==='day'){post('I’ve answered all I can today. Ask me again tomorrow.');return}
      post(e.message==='minute'?'Give me a minute to catch up, then ask again.':'I lost my train of thought. Ask me again?',null,[['Try again',()=>{appendMessage(text,true);open(text);scrollToLatest()}]]);
    });
  }
  function route(text){
    const q=text.toLowerCase().replace(/[.!?]+$/,'').trim();
    let m;
    if(/^(hi|hey|hello|yo)( zuzu)?$/.test(q)){post(`Hey${who?' '+who:''}. What do you need?`);return}
    if(/^(thanks|thank you|ty|great|perfect|ok|okay|cool|nice)\b/.test(q)&&q.length<24){post(v('Anytime.','Anytime. I’m here if anything else comes up.'));return}
    if(/^(never ?mind|cancel|stop|no)$/.test(q)){post('No problem.');return}
    if(/what can you do|^help$/.test(q)){post('',offer(['remind','list','texts','gifts','calls','plan']));return}
    if(last&&(m=q.match(/^(?:make|move|change|push|snooze) (?:it|that)\b(.*)/))){
      const later=m[1].match(new RegExp(span+'\\s+(later|earlier)')),bump=m[1].match(new RegExp('(?:by|for)\\s+'+span));
      const w=when(m[1]),date=later?new Date(+last.date+length(later)*(later[3]==='later'?1:-1)):bump?new Date(+last.date+length(bump)):w?.date;
      if(w&&!later&&!bump&&!/today|tonight|tomorrow|day\b|\bin\b/.test(m[1])){const same=new Date(last.date);same.setHours(date.getHours(),date.getMinutes(),0,0);if(same>new Date())date.setTime(+same)}
      if(date&&date>new Date()){move(last,date);post(`Moved to ${spoken(date)}.`,reminderCard(last))}
      else askTime('When should I move it to?',d=>{move(last,d);post(`Moved to ${spoken(d)}.`,reminderCard(last))});
      return;
    }
    if(last&&/^(delete|cancel|remove) (it|that)$/.test(q)){const t=last.title;remove(last);post(`Deleted “${t}”.`);return}
    if(/\btimer\b/.test(q)){
      const x=q.match(new RegExp(span)),label=q.match(/timer for (?!\d)(?:the )?([a-z ]+)$/)?.[1];
      if(x)startTimer(length(x),label?cap(label):'Timer');
      else question('How long?',['5 minutes','10 minutes','25 minutes'],reply=>{const y=reply.match(new RegExp(span,'i'))||(/^\d+$/.test(reply)&&[0,reply,'min']);y?startTimer(length(y)):post('Try something like “10 minutes”.')});
      return;
    }
    if(/remind me|\b(reminder|alarm)\b|don[’']?t let me forget/.test(q)&&!/^(show|what)/.test(q)){remind(text);return}
    if(/forget (everything|it all|my|about me)/.test(q)){
      question('Forget everything you’ve told me?',['Forget it all','Keep it'],reply=>{
        if(/keep|no/i.test(reply)){post('Kept.');return}
        learned.clear();nickname=preference=keepsake='';who='';post('Done. I’ve forgotten it all.');
      });return;
    }
    if(/what.*(remember|know about me)/.test(q)){known();return}
    if((m=text.match(/^(?:call me|my name is)\s+(.+)/i))){who=nickname=cap(tidy(m[1]));post(`Nice. ${who} it is.`);return}
    if(/^(please )?remember\b|^i[’']?m allergic|^i (like|love|hate|prefer|don[’']?t like)\b/.test(q)){remember(text);return}
    if(/coming up|my (day|reminders|plans|schedule)|what[’']?s (next|on)|agenda/.test(q)&&!/^plan/.test(q)){coming();return}
    if((m=q.match(/^(?:show|open)(?: me)?(?: my| the)?\s+(.+?)(?: list)?$/))){
      const list=[...lists.values()].find(l=>l.name.toLowerCase()===m[1]||l.name===listName(m[1]));
      list?post('Here it is.',listCard(list)):/list/.test(q)||/groc|gift/.test(q)?post('That one’s empty so far.',null,[['Start a list','Start a grocery list','list']]):coming();
      return;
    }
    if((m=text.match(/^(?:please )?(?:add|put)\s+(.+?)\s+(?:to|on)\s+(?:my |the |our )?(.*?)\s*list/i))){addTo(listName(m[2]),split(m[1]));return}
    if((m=text.match(/^(?:buy|get|pick up|we need|i need to buy)\s+(.+)/i))&&!/gift|present/.test(q)){addTo('Groceries',split(m[1]));return}
    if((m=text.match(/(?:start|make|create|new)\s+(?:an?|my)?\s*(.*?)\s*list(?:\s*(?::|with|for)\s*(.+))?/i))){addTo(listName(m[1]),m[2]?split(m[2]):[]);return}
    if(ready!==false&&asks.test(q)&&!chore.test(q)){open(text);return}
    if(/invite/.test(q)&&/write|draft|send/.test(q)){m=text.match(/\b(?:for|to)\s+(?:my\s+)?([a-z]+)/i);compose(m?cap(m[1]):'','Want to come to dinner on Friday at 7:30');return}
    if((m=text.match(/^(?:please )?(?:(?:write|draft|send)\s+(?:an?\s+)?(?:text|message|note)(?:\s+(?:to|for))?|text|message|tell)(?:\s+(?:my\s+)?(?!about\b|to\b)([a-z’'-]+))?\s*(.*)/i))&&(m[1]||!m[2]||/about/i.test(m[2]))){
      const topic=m[2].match(/^about\s+(.+)/i);
      compose(m[1]?cap(m[1]):topic?cap(tidy(topic[1])):'',topic?'':tidy(m[2]));return;
    }
    if(/\b(gifts?|presents?)\b/.test(q)){m=text.match(/\bfor\s+(.+)/i);gifts(m?tidy(m[1]):'');return}
    if((m=text.match(/^(?:please )?(?:call|ring|phone)\s*(.*)/i))){call(tidy(m[1]));return}
    if((m=text.match(/^(?:help me )?(?:plan|organi[sz]e)\s*(.*)/i))){plan(/^something$/i.test(tidy(m[1]))?'':tidy(m[1]));return}
    if(/dinner|restaurant|table|eat out|reservation/.test(q)){dinner();return}
    if(ready!==false){open(text);return}
    cannot(text);
  }
  // Open questions are switched off: say so, and still offer something useful with their own words.
  function cannot(text){
    const short=tidy(text).length>34?'that':'“'+tidy(text)+'”';
    post(`I can’t do ${short} in this preview yet. I can hold on to it for you.`,null,[['Remind me',()=>respond('Remind me about '+tidy(text)),'bell'],['Add to a list',()=>{appendMessage('Add it to a list',true);addTo('To do',[cap(tidy(text))])},'list'],['What can you do?','What can you do?','heart']]);
  }

  const legacy=respond;
  respond=(text,key)=>{
    if(key)return legacy(text,key);
    text=text.trim();
    if(!text)return;
    next=null;used.add(text.toLowerCase());
    stop?.();said('user',text);
    study(text,!!awaiting);
    const direct=strong.test(text),busy=phase!=='idle'&&phase!=='done';
    if((phase==='idle'||!direct)&&!awaiting&&handleBirthday(text)){prompt();return}
    if(busy){clearTimeout(timer);messages.querySelector('[data-call=active]')?.remove()}
    phase='idle';
    const answer=awaiting;awaiting=null;
    removeActions();
    appendMessage(text,true);
    if(answer&&!direct&&!/^(never ?mind|cancel|stop)$/i.test(text))answer(text);
    else route(text);
    scrollToLatest();prompt();
  };

  /* ---- smart prompts: the row above the composer ---- */
  const shelf=h('div','ideas');shelf.setAttribute('aria-label','Suggestions');
  document.querySelector('.write').before(shelf);
  const phrases=[['Remind me to call Mom tonight','call'],['Remind me to pay rent tomorrow at 9 AM','money'],['Remind me to take my vitamins in 10 minutes','pill'],['Set a timer for 10 minutes','timer'],['Add milk, eggs and bread to my grocery list','cart'],
    ['Text Mom I’m running late','text'],['Text a friend are you free on Friday','text'],['Write an invite','text'],['Help me find a gift for Mom','gift'],['Find somewhere for dinner','food'],['Call a restaurant','call'],['Call the dentist','call'],
    ['Plan a weekend trip','bag'],['Plan a birthday party','cake'],['Plan my day','cal'],['Plan Mom’s birthday dinner','cake'],['Remember I like quiet patios','heart'],['What do you remember?','heart'],['What’s coming up?','cal'],['What can you do?','heart']];
  function usual(){
    const hour=new Date().getHours(),set=[];
    if(phase==='done')set.push(['Text Mom about Friday','text','Write an invite for Mom'],['Remind me to pick up the cake on Friday at 6 PM','cake']);
    if(agenda.some(x=>!x.done)||[...lists.values()].some(l=>l.items.some(x=>!x.done)))set.push(['What’s coming up?','cal']);
    set.push(...hour<11?[['Plan my day','cal'],['Remind me to take my vitamins in 10 minutes','pill']]:hour<16?[['Add milk, eggs and bread to my grocery list','cart'],['Remind me to stretch in 20 minutes','gym']]:[['Find somewhere for dinner','food'],['Remind me to lock up tonight','home']]);
    const mine={dinner:['Plan Mom’s birthday dinner','cake'],calls:['Call a restaurant','call'],gifts:['Help me find a gift for Mom','gift'],texts:['Text Mom I’m running late','text'],remind:['Remind me to call Mom tonight','call']};
    for(const p of picks)if(mine[p])set.push(mine[p]);
    set.push(['Set a timer for 10 minutes','timer'],['Plan a weekend trip','bag']);
    return set;
  }
  // While you type, finish the thought: missing times, likely messages, matching requests.
  function finishing(text){
    const q=text.toLowerCase();
    if(/^remind me (to|about) \S{2,}/.test(q)&&!when(text))return [' in 10 minutes',' tonight',' tomorrow at 9 AM'].map(t=>[cap(t.trim()),'bell',text.trim()+t]);
    let m=text.match(/^(?:text|message)\s+([a-z]+)\s+$/i);
    if(m)return ['I’m running late','are you free on Friday','thank you for today'].map(t=>[cap(t),'text',`Text ${m[1]} ${t}`]);
    m=text.match(/^timer$|^(?:set )?(?:a )?timer (?:for ?)?$/i);
    if(m)return ['5 minutes','10 minutes','25 minutes'].map(t=>[t,'timer','Set a timer for '+t]);
    const parts=q.split(/\s+/).filter(Boolean);
    return phrases.filter(([p])=>{const all=p.toLowerCase().split(/\s+/);return parts.every(x=>all.some(y=>y.startsWith(x)))&&p.toLowerCase()!==q});
  }
  let shown='';
  function prompt(){
    const typing=input.value,open=phase==='idle'||phase==='done';
    let set=typing.trim()?finishing(typing):open&&!awaiting?[...next||[],...usual()].filter(([label,,say])=>!used.has((say||label).toLowerCase())):[];
    set=set.filter((x,i)=>set.findIndex(y=>y[0]===x[0])===i).slice(0,typing.trim()?4:5);
    const key=set.map(x=>x[0]+x[2]).join('|');
    if(key===shown)return;
    shown=key;
    shelf.hidden=!set.length;
    shelf.replaceChildren(...set.map(([label,k,say],i)=>{
      const b=h('button','idea',label);b.style.setProperty('--hue',hues[k]);b.insertAdjacentHTML('afterbegin',svg(k));
      b.onclick=()=>{input.value='';syncInput();respond(say||label);prompt()};
      act(b,[{opacity:0,transform:'translateX(18px)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0)'}],typing?200:420,soft,i*(typing?20:45));
      return b;
    }));
    shelf.scrollLeft=0;
  }
  // A mouse can drag the row too, the way a finger swipes it.
  let drag=null;
  shelf.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,from:shelf.scrollLeft,moved:false}});
  window.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>4)drag.moved=true;
    if(drag.moved)shelf.scrollLeft=drag.from-dx;
  });
  window.addEventListener('pointerup',()=>{const was=drag;if(was)setTimeout(()=>{if(drag===was)drag=null})});
  shelf.addEventListener('click',e=>{if(drag?.moved){e.stopPropagation();e.preventDefault()}},true);
  shelf.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){shelf.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
  input.addEventListener('input',prompt);
  // The birthday flow moves on by its own buttons, so watch the thread rather than every button.
  let queued=0;
  new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;prompt();if(busyKind==='call'&&phase!=='calling'&&!pendingReplies.size)halt(false)})}).observe(messages,{childList:true});

  /* ---- Zuzu at work: he kneads the problem while its icon circles him, rings out during calls, hops when done. ---- */
  const kinds=[[/timer/,'timer','Starting the clock'],[/remind|reminder|alarm|make it|move it|let me forget/,'bell','Finding the right time'],[/remember|call me|my name|about me|forget|prefer|i like|allergic/,'heart','Making a note'],[/list|buy |grocer/,'cart','Sorting the list'],
    [/coming up|my day|agenda|^show/,'cal','Checking what’s next'],[/gift|present/,'gift','Thinking of ideas'],[/^plan|help me plan|birthday/,'bag','Working out the steps'],[/invite|text|message|write/,'text','Finding the words'],[/dinner|restaurant|table/,'food','Looking for a table'],[/^call/,'call','Getting ready to call']];
  let kind=['thought','Thinking'],stage=null,busyKind='',body=null,wander=0;
  function study(text,keep){const x=kinds.find(([re])=>re.test(text.toLowerCase()));if(x)kind=[x[1],x[2]];else if(!keep)kind=['thought','Thinking']}
  const middle='translate(-50%,-50%) ';
  function work(mode){
    if(busyKind===mode)return;
    halt(false);busyKind=mode;
    if(calm()||meeting)return;
    stage=h('div','zuzu-work');stage.setAttribute('aria-hidden','true');jelly.append(stage);
    const k=mode==='call'?'call':kind[0];
    stage.style.setProperty('--hue',hues[k]);
    if(mode==='call')for(let i=0;i<3;i++){
      const ring=h('i','zuzu-ring');stage.append(ring);
      ring.animate({transform:['scale(.55)','scale(1.55)'],opacity:[.55,0]},{duration:1900,delay:i*630,iterations:Infinity,easing:'cubic-bezier(.2,.6,.4,1)',fill:'backwards'});
    }else [[5,41,-25],[8.5,49,-33],[30,67,-43]].forEach(([size,x,y],i)=>{
      // A thought rises beside Zuzu: two small drops, then what is being thought about. It floats, unhurried.
      const b=h('i',i<2?'zuzu-drop':'zuzu-lead');b.style.width=b.style.height=size+'px';b.style.margin=-size/2+'px';
      b.style.transform=`translate(${x}px,${y}px)`;
      if(i===2)b.innerHTML=svg(k);
      stage.append(b);
      b.animate({scale:[0,1],opacity:[0,1]},{duration:460,delay:140+i*130,easing:pop,fill:'backwards'});
      b.animate({translate:['0 0',`0 ${-1.2-i*.7}px`,'0 0']},{duration:2600,delay:600+i*160,iterations:Infinity,easing:'ease-in-out'});
    });
    body=canvas.animate(mode==='call'
      ?[{transform:middle+'rotate(0)'},{transform:middle+'rotate(-3deg) scale(1.02,.98)'},{transform:middle+'rotate(3deg) scale(.98,1.03)'},{transform:middle+'rotate(0)'}]
      :[{transform:middle+'rotate(7deg)'},{transform:middle+'rotate(8.5deg) translateY(-1.5px) scale(.99,1.015)'},{transform:middle+'rotate(7deg)'}],
      {duration:mode==='call'?1300:2800,iterations:Infinity,easing:'ease-in-out'});
    if(mode==='call'){
      let side=-1;
      const peer=()=>{side=-side;look(side*80,60)};
      peer();wander=setInterval(peer,620);
    }else{
      // Head tilted, eyes up on the thought. Now and then they wander off and come back.
      canvas.animate({rotate:['-7deg','0deg']},{duration:620,easing:soft});
      let away=false;
      look(70,-62);
      wander=setInterval(()=>{away=!away;look(away?-34:70,away?-92:-62)},1500);
    }
  }
  function halt(proud=true){
    clearInterval(wander);body?.cancel();body=null;
    const old=stage;stage=null;
    if(!busyKind){old?.remove();return}
    busyKind='';look(0,40);
    if(!old)return;
    old.animate({scale:[1,.1],opacity:[1,0]},{duration:260,easing:'cubic-bezier(.6,0,.9,.4)',fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove());
    if(!proud||calm())return;
    // He swallows the thought, hops, and a few drops fly off.
    canvas.animate([{transform:middle+'scale(1)'},{transform:middle+'scale(1.13,.84)',offset:.2},{transform:middle+'translateY(-11px) scale(.92,1.11)',offset:.48},{transform:middle+'scale(1.07,.92)',offset:.74},{transform:middle+'scale(1)'}],{duration:620,delay:170,easing:'ease-in-out'});
    for(let i=0;i<7;i++){
      const s=h('i','zuzu-spark'),a=-Math.PI*(.08+.84*i/6);
      s.style.setProperty('--hue',hues[kind[0]]);jelly.append(s);
      s.animate([{transform:'translate(0,0) scale(.3)',opacity:0},{opacity:1,offset:.25},{transform:`translate(${Math.cos(a)*62}px,${Math.sin(a)*44}px) scale(1)`,opacity:1,offset:.6,easing:'ease-in'},{transform:`translate(${Math.cos(a)*68}px,${Math.sin(a)*40+12}px) scale(.2)`,opacity:0}],{duration:720,delay:300,easing:'cubic-bezier(.15,.8,.3,1)',fill:'backwards'}).finished.then(()=>s.remove(),()=>s.remove());
    }
  }
  window.mood={
    think(note){
      if(phase==='start')kind=['flower','Picking flowers'];
      else if(phase==='restaurant'||phase==='paused')kind=['food','Looking for a table'];
      else if(phase==='done')kind=['check','Pulling it together'];
      const label=h('span','doing-text',kind[1]);
      const box=h('span','doing',label);box.style.setProperty('--hue',hues[kind[0]]);box.insertAdjacentHTML('afterbegin',svg(kind[0]));
      note.querySelectorAll('i').forEach(i=>i.remove());note.classList.add('working');note.append(box);
      if(phase!=='calling')work('think');
    },
    rest(){if(!pendingReplies.size)phase==='calling'?work('call'):halt()}
  };

  function reset(){
    stop?.();talk=[];halt(false);
    agenda.forEach(x=>clearTimeout(x.timer));timers.forEach(t=>clearInterval(t.tick));
    agenda=[];lists=new Map();timers=new Set();used=new Set();awaiting=last=next=null;
    screen.querySelector('.app-toast')?.remove();
  }
  function begin(me){
    reset();
    who=me.name;chatty=me.tone==='Chatty';picks=me.picks;
    const keys=picks.filter(k=>starts[k]);
    for(const k of ['remind','list','dinner','texts'])if(keys.length<4&&!keys.includes(k))keys.push(k);
    post(`Hey${who?' '+who:''}. `+v('What’s first?','Good to have you here. What’s going on?'),offer(keys.slice(0,4)));
    prompt();
  }
  return {begin,reset,add,when,picture};
})();
