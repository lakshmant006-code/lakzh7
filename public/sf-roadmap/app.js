// Data: C companies, G/NM neighbourhoods, M shared mailbox point, R walking routes, RD roads, LAB street labels (data.js); ICONS (icons.js)
const $=i=>document.getElementById(i),m=$('m');
let kind='all',grad=false,only=false,cafe=true,q='',sel=null,v;
const COL={ok:'var(--ok)',check:'var(--check)',mail:'var(--mail)'};
const ST={ok:'Address',check:'Address · check before visiting',mail:'Mailbox, not an office',none:'No map pin'};
const PARK=/Golden Gate Park|Presidio$|McLaren|Lincoln Park/;
// Logos with a transparent background sit on a padded white tile, like an iOS app icon.
const PAD=new Set(['Greptile','Prelim','Complete','Pave','cmux','Nori','Circleback','Corgi','Tasklet','Vanta','VoiceOps']);
const by=n=>C.find(c=>c.n==n)||COFFEE.find(c=>c.n==n),src=n=>'/sf-roadmap/icons/'+ICONS[n].f;
const shown=()=>C.filter(c=>(kind=='all'||kind=='coffee'||c.t.includes(kind))&&(!grad||c.g)&&(!only||!c.t.includes('other'))&&(kind=='coffee'||(c.n+' '+c.w+' '+c.r.join(' ')).toLowerCase().includes(q)));
const cafes=()=>COFFEE.filter(c=>kind!='coffee'||(c.n+' '+c.h+' '+c.w+' '+c.a).toLowerCase().includes(q));
// Straight-line metres between two map points; walking routes only exist between offices.
const dist=(a,b)=>Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])*11.12;
const box=()=>{const r=m.getBoundingClientRect();return[r.width||700,r.height||600]};
const phone=()=>innerWidth<=760;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,A=calm?null:window.anime;
const key=(a,b)=>R[a+'|'+b]?a+'|'+b:b+'|'+a,route=(a,b)=>R[key(a,b)];
const mi=m=>m<305?Math.round(m*3.281/10)*10+' ft':(m/1609.34).toFixed(1)+' mi',mins=m=>Math.max(1,Math.round(m/80))+' min walk';
const offices=()=>shown().filter(c=>c.p&&c.s!='mail').map(c=>c.n);
const use=(i,c='')=>`<svg class="${c}" aria-hidden="true"><use href="#i-${i}"/></svg>`;
const ico=(n,dot)=>{if(by(n).s=='cafe')return`<span class="ico cup">${use('cup')}</span>`;const k=dot&&COL[by(n).s];return`<span class="ico${PAD.has(n)?' pad':''}"><img src="${src(n)}" alt="" draggable="false">${k?`<i style="--k:${k}"></i>`:''}</span>`};

/* ---------- Map ---------- */
let edgeKey,edgeList;// the link network only changes with the filter or selection, not while the map moves
function edges(){const N=offices(),id=N.join()+'|'+sel;if(id!=edgeKey){edgeKey=id;edgeList=findEdges(N)}return edgeList}
function findEdges(N){const E=new Set();if(N.length<2)return[];
 for(const a of N)N.filter(b=>b!=a).sort((x,y)=>route(a,x).m-route(a,y).m).slice(0,3).forEach(b=>E.add(key(a,b)));
 const T=new Set([N[0]]);while(T.size<N.length){let best;for(const a of T)for(const b of N)if(!T.has(b)&&(!best||route(a,b).m<route(...best).m))best=[a,b];T.add(best[1]);E.add(key(...best))}
 if(sel&&N.includes(sel))for(const b of N)if(b!=sel)E.add(key(sel,b));return[...E]}
function base(){$('base').innerHTML=G.map((d,i)=>{const f=PARK.test(NM[i][0])?'var(--park)':'var(--land)';return`<path d="${d}" fill="${f}" stroke="${f}"/>`}).join('')+
 `<path id="rp" class="rd" d="${RD.path}" style="opacity:.55"/><path id="c1" class="cs" d="${RD.st}"/><path id="c2" class="cs" d="${RD.maj}"/><path id="r1" class="rd" d="${RD.st}"/><path id="r2" class="rd" d="${RD.maj}"/>`}
function widths(u){const z=Math.max(0,Math.min(1,(1.6-u)/1.3)),w=(i,n)=>{$(i).style.strokeWidth=n+'px'};
 w('rp',.6+z);w('r1',.7+z*5);w('c1',1.4+z*6.6);w('r2',2.2+z*8);w('c2',3.6+z*9.4)}
let tw=null;function go(t){if(tw)tw.pause();if(!A||!v){v=t;return draw()}const o={x:v[0],y:v[1],w:v[2],h:v[3]};
 tw=anime({targets:o,x:t[0],y:t[1],w:t[2],h:t[3],duration:750,easing:'easeInOutCubic',update:()=>{v=[o.x,o.y,o.w,o.h];draw()}})}
// The part of the map not covered by the panel: [left, top, width, height] in px.
function clear(){const[W,H]=box();if(phone()){const h=Math.min(sheetPx()+(pinned?$('card').offsetHeight+12:0),H*.6);return[0,24,W-56,H-h-40]}const p=$('panel').getBoundingClientRect(),wide=open||sel,r=pinned?276:56;return wide?[p.right,0,W-p.right-r,H-20]:[0,92,W-r,H-112]}
function centre(x,y,u){const[W,H]=box(),[l,t,w,h]=clear();return[x-(l+w/2)*u,y-(t+h/2)*u,W*u,H*u]}
function frame(P,pad){const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),[,,w,h]=clear(),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
 return centre((x0+x1)/2,(y0+y1)/2,Math.max((x1-x0)/(w-Math.min(pad,w*.4)),(y1-y0)/(h-Math.min(pad,h*.4)),.22))}
const spots=()=>(kind=='coffee'?cafes():shown()).map(c=>c.s=='mail'?M:c.p).filter(Boolean);
function fit(){const P=spots();P.length?go(frame(P,190)):city()}
function downtown(){go(frame(C.filter(c=>c.p&&c.s!='mail'&&c.p[0]>870&&c.p[1]<320).map(c=>c.p),260))}
function city(){const[,,w,h]=clear();go(centre(560,540,Math.max(1150/w,1100/h)))}

const STREETS=[...LAB].sort((a,b)=>b[1]-a[1]);
let POS={},hov=null,pinned=null;const PINS=new Map();
const straight=(a,b)=>`M${POS[a].join(' ')}L${POS[b].join(' ')}`;
// Pin elements are kept between draws so the logos never flicker while the map moves.
function pinEl(p,count){const id=p.s=='mail'&&!p.on?'#mail':p.n;let g=PINS.get(id);
 if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','pin');
  const pad=PAD.has(p.n)?3.5:0;
  if(p.s=='cafe')g.innerHTML='<title></title><g class="t"><path d="M-4-5 0 0 4-5Z" fill="#fff"/><circle cy="-17" r="13" fill="#fff"/></g><circle cy="-17" r="11.200" fill="var(--cafe)"/><use href="#i-cup" x="-7" y="-24.500" width="14" height="14" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>';
  else g.innerHTML='<title></title><g class="t"><path d="M-5-7 0 0 5-7Z" fill="#fff"/><rect x="-16" y="-38" width="32" height="32" rx="8.5" fill="#fff"/></g>'+(id=='#mail'
   ?`<rect x="-14" y="-36" width="28" height="28" rx="6.5" fill="${COL.mail}"/><path d="M-8-28h16v11h-16zM-8-27l8 6 8-6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="-36" r="8" fill="#ff3b30" stroke="#fff" stroke-width="1.5"/><text class="ct" x="14" y="-32.500" text-anchor="middle" font-size="10" font-weight="700" fill="#fff"></text>`
   :`<g clip-path="url(#squircle)"><image href="${src(p.n)}" x="${-14+pad}" y="${-36+pad}" width="${28-2*pad}" height="${28-2*pad}"/></g><circle cx="13" cy="-9" r="5" fill="${COL[p.s]}" stroke="#fff" stroke-width="1.800"/>`);
  PINS.set(id,g)}
 g.dataset.n=p.n;g.querySelector('title').textContent=p.t;const ct=g.querySelector('.ct');if(ct)ct.textContent=count;return g}

function draw(){const[W,H]=box(),u=v[2]/W;v[3]=H*u;m.setAttribute('viewBox',v.join(' '));widths(u);
 const boxes=[],hit=b=>boxes.some(o=>b[0]<o[0]+o[2]&&o[0]<b[0]+b[2]&&b[1]<o[1]+o[3]&&o[1]<b[1]+b[3]);
 const L=shown(),pins=L.filter(c=>c.p&&c.s!='mail').map(c=>({n:c.n,s:c.s,t:c.n,a:c.p,x:c.p[0]/u,y:c.p[1]/u}));
 const mail=L.filter(c=>c.s=='mail');if(mail.length){const on=mail.find(c=>c.n==sel);pins.push({n:(on||mail[0]).n,s:'mail',t:on?on.n:'2261 Market',a:M,x:M[0]/u,y:M[1]/u,on:!!on})}
 if(cafe||kind=='coffee'||by(sel)?.s=='cafe')for(const c of cafes())if(cafe||kind=='coffee'||c.n==sel)pins.push({n:c.n,s:'cafe',t:c.n,a:c.p,x:c.p[0]/u,y:c.p[1]/u});
 for(let k=0;k<120;k++)for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){const a=pins[i],b=pins[j];let dx=b.x-a.x||.1,dy=b.y-a.y,d=Math.hypot(dx,dy);const D=a.s=='cafe'||b.s=='cafe'?32:39;if(d<D*.8){const f=(D*.8-d)/2/d;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}
 POS={};for(const p of pins){p.on=p.on||p.n==sel;POS[p.n]=[p.x*u,p.y*u];boxes.push([p.x-14,p.y-32,29,34])}
 let links='',hits='',lead='',labs='';
 for(const k of edges()){const[a,b]=k.split('|'),d=straight(a,b),on=k==hov||k==pinned,mine=sel&&(a==sel||b==sel),op=on?0:(hov||pinned)?.14:sel?(mine?.85:.12):.5;
  links+=`<path class="ln lk" d="${d}" style="stroke-width:${mine?2:1.5}px;opacity:${op}"/>`;
  hits+=`<path class="hit" data-e="${k}" d="${d}"/>`}
 const S=sel&&by(sel);if(S?.s=='cafe')for(const n of nearOffices(S))links+=`<path class="ln" d="${straight(sel,n.n)}" style="stroke:var(--cafe);stroke-width:2.2px"/>`;
 const k=hov||pinned;if(k){const[a,b]=k.split('|');if(POS[a]&&POS[b])links+=`<path class="ln" d="${R[k].d}" style="stroke:#fff;stroke-width:8px;stroke-linecap:round;stroke-linejoin:round"/><path class="ln rt" d="${R[k].d}" style="stroke-width:5px;stroke-linecap:round;stroke-linejoin:round"/>`}
 for(const p of [...pins].sort((a,b)=>b.on-a.on||(kind=='coffee'?-1:1)*((a.s=='cafe')-(b.s=='cafe')))){const w=p.t.length*6.3+4;const o=p.on?25:17;for(const[lx,ly]of[[o,-25],[-o-w,-25],[-w/2,3],[-w/2,-46]]){const b=[p.x+lx,p.y+ly,w,14];if((!hit(b)&&b[0]>v[0]/u+4&&b[0]+w<v[0]/u+W-4)||(p.on&&lx==o)){boxes.push(b);labs+=`<text x="${b[0]*u}" y="${(b[1]+10.5)*u}" font-size="${11*u}" font-weight="600" fill="var(--fg)" stroke="var(--land)" stroke-width="${3*u}" stroke-linejoin="round" paint-order="stroke">${p.t}</text>`;break}}}
 const keep=pins.sort((a,b)=>a.on-b.on).map(p=>{const x=p.x*u,y=p.y*u,g=pinEl(p,mail.length);
  if(Math.hypot(x-p.a[0],y-p.a[1])>5*u)lead+=`<line x1="${p.a[0]}" y1="${p.a[1]}" x2="${x}" y2="${y}" stroke="var(--mu)" stroke-width="${u}"/><circle cx="${p.a[0]}" cy="${p.a[1]}" r="${3*u}" fill="var(--fg)"/>`;
  g.setAttribute('transform',`translate(${x} ${y}) scale(${(p.on?1.15:.8)*u})`);return g});
 const P=$('pins');if(keep.length!=P.children.length||keep.some((g,i)=>P.children[i]!=g))P.replaceChildren(...keep);
 const nb=u>.9&&u<1.9?NM.map(([n,x,y])=>{const t=n.toUpperCase(),w=t.length*8,b=[x/u-w/2,y/u-7,w,14];if(hit(b))return'';boxes.push(b);return`<text x="${x}" y="${y}" text-anchor="middle" font-size="${10.5*u}" font-weight="600" letter-spacing="${.9*u}" fill="var(--lab)" style="pointer-events:none">${t.replace(/&/g,'&amp;')}</text>`}).join(''):'';
 let st='',count=0;if(u<1.1)for(const[n,maj,segs]of STREETS){if(count>45||(!maj&&u>.55))break;const cx=v[0]+v[2]/2,cy=v[1]+v[3]/2,w=n.length*6.2;
  const c=segs.filter(([x,y])=>x>v[0]+40*u&&x<v[0]+v[2]-60*u&&y>v[1]+20*u&&y<v[1]+v[3]-20*u).sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy));
  for(const[x,y,g]of c.slice(0,8)){const r=g*Math.PI/180,bw=Math.abs(Math.cos(r))*w+Math.abs(Math.sin(r))*12,bh=Math.abs(Math.sin(r))*w+Math.abs(Math.cos(r))*12,b=[x/u-bw/2,y/u-bh/2,bw,bh];if(hit(b))continue;boxes.push(b);count++;
   st+=`<text transform="translate(${x} ${y}) rotate(${g})" y="${3.5*u}" text-anchor="middle" font-size="${10.5*u}" font-weight="500" fill="var(--lab)" stroke="var(--road)" stroke-width="${3*u}" paint-order="stroke" style="pointer-events:none">${n}</text>`;break}}
 $('top').innerHTML=st+nb+links+hits+lead;$('labs').innerHTML=`<g style="pointer-events:none">${labs}</g>`}

/* ---------- Walking routes ---------- */
function info(k){const[a,b]=k.split('|'),r=R[k];return{a,b,h:`<b>${mi(r.m)} · ${mins(r.m)}</b><span class="mu">${mi(r.s)} in a straight line${r.v.length?'<br>via '+r.v.join(', '):''}</span>`}}
function card(){const c=$('card');if(!pinned){c.style.display='none';return}const{a,b,h}=info(pinned),ad=n=>encodeURIComponent(by(n).a+', San Francisco, CA');
 c.innerHTML=`<div class="ends">${ico(a)}<span>${a}</span>${use('chev','chev')}${ico(b)}<span>${b}</span></div>${h}<a class="go pri" href="https://www.google.com/maps/dir/?api=1&origin=${ad(a)}&destination=${ad(b)}&travelmode=walking" target="_blank" rel="noopener">${use('walk')}Walking directions</a><button class="x" aria-label="Close route">${use('x')}</button>`;c.style.display='block';
 c.querySelector('.x').onclick=()=>{pinned=null;card();draw()}}
function link(k){pinned=k;if(phone())snap('low');card();draw();go(frame(R[k].d.slice(1).split('L').map(s=>s.split(' ').map(Number)),260))}

/* ---------- Panel ---------- */
const nearest=(c,L)=>L.filter(x=>x.p&&x.s!='mail'&&x!=c).sort((a,b)=>dist(c,a)-dist(c,b));
const nearOffices=c=>nearest(c,shown()).slice(0,5);
const spot=(c,x)=>`<button class="cell tap" data-n="${x.n}">${ico(x.n)}<span>${x.n}</span><span class="m">${mi(dist(c,x))}</span>${use('chev','chev')}</button>`;
const CAFENOTE='Well-known spots close to these offices. Nobody has confirmed which ones their teams use.';
const row=c=>`<button class="row" data-n="${c.n}">${ico(c.n,1)}<span class="tx"><span><span class="nm">${c.n}</span><span class="ds">${c.w}</span></span><span class="bt">${c.b}</span>${use('chev','chev')}</span></button>`;
function list(){if(kind=='coffee'){const L=cafes();$('list').innerHTML=L.length?`<div class="hd">${L.length} coffee ${L.length==1?'spot':'spots'}</div><div class="g">${L.map(c=>`<button class="row" data-n="${c.n}">${ico(c.n)}<span class="tx"><span><span class="nm">${c.n}</span><span class="ds">${c.h} · ${c.a}</span></span>${use('chev','chev')}</span></button>`).join('')}</div><p class="ft">${CAFENOTE}</p><p class="ft">Good times to meet people: Tuesday to Thursday, 8–10 AM, 11:30 AM–1:30 PM or 2–4 PM.</p>`:'<div class="empty"><b>No Results</b>Try another search.</div>';return}
 const L=shown();$('list').innerHTML=L.length?`<div class="hd">${L.length} ${L.length==1?'company':'companies'}</div><div class="g">${L.map(row).join('')}</div><p class="ft">From your list of Dec 23, 2026, including 26 with non-senior design roles.</p>`:'<div class="empty"><b>No Results</b>Try another search or turn off a filter.</div>'}
function cafeDetail(c){const near=nearOffices(c);$('detail').innerHTML=`<div class="nav"><button id="back" aria-label="Back to ${kind=='coffee'?'coffee':'companies'}">${use('back')}</button>${ico(c.n)}<div><h2 tabindex="-1">${c.n}</h2><p>Coffee · ${c.h}</p></div></div><div class="body">
 <div class="acts"><a class="go pri" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.n.split(',')[0]+', '+c.a.split(',')[0]+', San Francisco, CA')}" target="_blank" rel="noopener">${use('pin')}Open in Maps</a></div>
 <div class="hd">About</div><div class="g"><div class="cell"><span>${c.w}</span></div><div class="cell"><span>${c.a}</span></div></div><p class="ft">${c.x||''} Check opening hours before you go.</p>
 ${near.length?`<div class="hd">Closest offices, in a straight line</div><div class="g">${near.map(x=>spot(c,x)).join('')}</div><p class="ft">${CAFENOTE}</p>`:''}</div>`}
function detail(){if(by(sel).s=='cafe')return cafeDetail(by(sel));const c=by(sel),near=c.p&&c.s!='mail'?offices().filter(n=>n!=c.n).sort((a,b)=>route(c.n,a).m-route(c.n,b).m).slice(0,3):[];
 const peers=c.s=='mail'?shown().filter(x=>x.s=='mail'&&x!=c):[];
 const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.s=='ok'||c.s=='check'?c.n+', '+c.a+', San Francisco, CA':c.n+' San Francisco');
 $('detail').innerHTML=`<div class="nav"><button id="back" aria-label="Back to ${'companies'}">${use('back')}</button>${ico(c.n,1)}<div><h2 tabindex="-1">${c.n}</h2><p>${c.w}${c.b?` · ${c.b}`:''}</p></div></div><div class="body">
 <div class="acts"><a class="go pri" href="${maps}" target="_blank" rel="noopener">${use('pin')}Maps</a><a class="go" href="https://www.ycombinator.com/companies/${ICONS[c.n].slug}" target="_blank" rel="noopener"><span class="yc">Y</span>Profile</a></div>
 <div class="hd">${c.r.length>1?'Roles':'Role'}</div><div class="g">${c.r.map(r=>{const[t,...x]=r.split(' · ');return`<div class="cell"><span>${t}${x.length?`<small>${x.join(' · ')}</small>`:''}</span></div>`}).join('')}</div>
 <div class="hd">${ST[c.s]}</div>${c.a?`<div class="g"><div class="cell"><span>${c.a}</span></div></div>`:''}<p class="ft">${c.x||'No street address found in public sources.'}</p>
 ${near.length?`<div class="hd">Nearest offices on foot</div><div class="g">${near.map(n=>`<button class="cell tap" data-e="${key(c.n,n)}">${ico(n)}<span>${n}</span><span class="m">${mi(route(c.n,n).m)} · ${mins(route(c.n,n).m)}</span>${use('chev','chev')}</button>`).join('')}</div>`:''}
 ${c.p&&c.s!='mail'?`<div class="hd">Coffee nearby, in a straight line</div><div class="g">${nearest(c,COFFEE).slice(0,3).map(x=>spot(c,x)).join('')}</div>`:''}
 ${peers.length?`<div class="hd">Also using this mailbox address</div><div class="g">${peers.map(x=>`<button class="cell tap" data-n="${x.n}">${ico(x.n)}<span>${x.n}</span>${use('chev','chev')}</button>`).join('')}</div>`:''}</div>`}
function view(cls){const d=$('detail'),h=$('home');d.hidden=!sel;$('panel').classList.toggle('det',!!sel);h.hidden=!!sel;if(sel)detail();const e=sel?d:h;e.classList.remove('push','pop');if(cls){void e.offsetWidth;e.classList.add(cls)}}
let listTop=0,open=false;
function expand(o){open=o;$('panel').classList.toggle('open',o);$('exp').setAttribute('aria-expanded',o);$('exp').ariaLabel=$('exp').title=o?'Hide list':'Show list';if(phone())snap(o?'mid':'low')}
function options(o){$('opts').hidden=!o;$('flt').setAttribute('aria-expanded',o);if(o&&phone()&&detent=='low')expand(true)}
$('exp').onclick=()=>expand(!open);$('flt').onclick=()=>options($('opts').hidden);
$('inf').onclick=()=>{const o=$('leg').hidden;$('leg').hidden=!o;$('inf').setAttribute('aria-expanded',o)};
function pick(n){if(!sel)listTop=$('scroll').scrollTop;sel=n;pinned=null;card();view('push');$('detail').querySelector('h2').focus({preventScroll:true});if(phone()&&detent!='mid')snap('mid');
 const c=by(n),p=c.s=='mail'?M:c.p;if(p){const u=v[2]/box()[0],[l,t,w,h]=clear(),x=(p[0]-v[0])/u,y=(p[1]-v[1])/u;if(x<l+40||x>l+w-70||y<t+60||y>t+h-30)return go(centre(p[0],p[1],u))}draw()}
function back(){const n=sel;sel=null;pinned=null;card();view('pop');if(phone())snap(open?'mid':'low');$('scroll').scrollTop=listTop;$('list').querySelector(`[data-n="${n}"]`)?.focus({preventScroll:true});draw()}
['All','Product','Founding','Engineer','Coffee'].forEach(t=>{const b=document.createElement('button');b.textContent=t;b.dataset.k=t.toLowerCase();b.onclick=()=>{kind=b.dataset.k;sync();fit()};$('f').append(b)});
function sync(){[...$('f').querySelectorAll('button')].forEach((b,i)=>{const on=b.dataset.k==kind;b.setAttribute('aria-pressed',on);if(on)$('f').firstElementChild.style.transform=`translateX(${i*100}%)`});
 $('gb').setAttribute('aria-checked',grad);$('ob').setAttribute('aria-checked',only);$('kb').setAttribute('aria-checked',cafe);$('flt').classList.toggle('on',grad||only||!cafe);
 if(pinned&&!pinned.split('|').every(n=>offices().includes(n))){pinned=null;card()}list();draw()}
$('gb').onclick=()=>{grad=!grad;sync();fit()};$('ob').onclick=()=>{only=!only;sync();fit()};
$('kb').onclick=()=>{cafe=!cafe;sync()};
$('q').oninput=()=>{q=$('q').value.trim().toLowerCase();if(q&&!open){expand(true);if(phone())snap('high')}sync();fit()};$('q').onfocus=()=>{if(phone()){expand(true);snap('high')}};
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='back')back();else if(b.dataset.e)link(b.dataset.e);else if(b.dataset.n)pick(b.dataset.n)});
addEventListener('keydown',e=>{if(e.key!='Escape')return;if(pinned){pinned=null;card();draw()}else if(sel)back();else if(open)expand(false)});

/* ---------- Bottom sheet (phones) ---------- */
let detent='low';const DET={low:()=>phone()?108:0,mid:()=>innerHeight*.5,high:()=>innerHeight-56},sheetPx=()=>DET[detent]();
function snap(d){detent=d;if(phone()&&!sel){open=d!='low';$('panel').classList.toggle('open',open)}document.documentElement.style.setProperty('--h',sheetPx()+'px')}
{let s=null;const p=$('panel');
 p.addEventListener('pointerdown',e=>{if(!phone()||!e.target.closest('#grab,header')||e.target.closest('.search,.seg'))return;s={y:e.clientY,h:p.offsetHeight,t:e.timeStamp,mv:false};p.setPointerCapture(e.pointerId)});
 p.addEventListener('pointermove',e=>{if(!s)return;const dy=s.y-e.clientY;if(Math.abs(dy)>4){s.mv=true;p.classList.add('drag')}if(s.mv)document.documentElement.style.setProperty('--h',Math.max(100,Math.min(innerHeight-40,s.h+dy))+'px')});
 const end=e=>{if(!s)return;p.classList.remove('drag');const dy=s.y-e.clientY,vel=dy/Math.max(1,e.timeStamp-s.t),o=['low','mid','high'];
  if(!s.mv)snap(detent=='mid'?'low':'mid');else if(Math.abs(vel)>.5)snap(o[Math.max(0,Math.min(2,o.indexOf(detent)+Math.sign(vel)))]);else snap(o.sort((a,b)=>Math.abs(DET[a]()-p.offsetHeight)-Math.abs(DET[b]()-p.offsetHeight))[0]);s=null};
 p.addEventListener('pointerup',end);p.addEventListener('pointercancel',end);
 $('grab').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();snap(detent=='mid'?'low':'mid')}}}

/* ---------- Map input ---------- */
function zoom(f,x,y){const[W,H]=box(),[l,t,w,h]=clear();x??=l+w/2;y??=t+h/2;const u=v[2]/W,n=Math.max(.08,Math.min(4,u*f)),X=v[0]+x*u,Y=v[1]+y*u;if(tw)tw.pause();v=[X-x*n,Y-y*n,W*n,H*n];draw()}
$('in').onclick=()=>zoom(.7);$('out').onclick=()=>zoom(1.4);$('fit').onclick=fit;$('all').onclick=city;$('dt').onclick=downtown;
m.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004),e.clientX,e.clientY)},{passive:false});
const tip=$('tip'),off=()=>{hov=null;tip.style.display='none'};let d=null;const pts=new Map();let pinch=0;
m.addEventListener('pointerover',e=>{const k=e.target.dataset?.e;if(!k||e.pointerType=='touch'||d||k==hov)return;hov=k;draw()});
m.addEventListener('pointerleave',()=>{if(hov){off();draw()}});
m.onpointerdown=e=>{if(tw)tw.pause();pts.set(e.pointerId,[e.clientX,e.clientY]);m.setPointerCapture(e.pointerId);
 if(pts.size==2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);d=null;return}
 d={x:e.clientX,y:e.clientY,v:v.slice(),n:e.target.closest('[data-n]')?.dataset.n,e:e.target.dataset?.e,mv:false}};
m.onpointermove=e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(pts.size==2){const[a,b]=[...pts.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);if(n>10){zoom(pinch/n,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=n}return}
 if(d){const u=v[2]/box()[0],dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)d.mv=true;if(d.mv){v=[d.v[0]-dx*u,d.v[1]-dy*u,v[2],v[3]];draw()}return}
 if(!hov)return;const k=e.target.dataset?.e;if(k!=hov){off();draw();return}const i=info(k);
 tip.innerHTML=`<span>${i.a} → ${i.b}</span>${i.h}<br><span class="mu">Click to keep</span>`;tip.style.display='block';tip.style.left=Math.min(e.clientX+14,innerWidth-264)+'px';tip.style.top=Math.max(8,e.clientY-110)+'px'};
m.onpointerup=e=>{pts.delete(e.pointerId);if(d&&!d.mv&&d.n)pick(d.n);else if(d&&!d.mv&&d.e){off();link(d.e)}else if(d&&!d.mv){if(pinned){pinned=null;card();draw()}else if(sel)back();else if(open)expand(false)}d=null};
m.onpointercancel=e=>{pts.delete(e.pointerId);d=null};
addEventListener('resize',()=>{snap(detent);draw()});

/* ---------- Start ---------- */
// On claude.ai a new version reloads open pages; this hands the viewer's place over to it.
const hot=window.claude?.hot;
function start(s){s=s||{};kind=s.kind||'all';grad=!!s.grad;only=!!s.only;cafe=s.cafe!==false;q=s.q||'';$('q').value=q;snap('low');if(s.open)expand(true);base();v=[0,0,1100,1100];
 if(s.sel&&by(s.sel)){sel=s.sel;view()}sync();v=s.v||frame(spots().length?spots():COFFEE.map(c=>c.p),190);draw()}
hot?.snapshot?.(()=>({kind,grad,only,cafe,open,q,sel,v}));if(hot?.ready)hot.ready(start);else start(hot?.data);

/* ---------- Liquid Glass edges ---------- */
// Bends the map near each glass edge, like a lens. Chromium only; other browsers keep the plain CSS blur.
if(window.chrome&&!matchMedia('(prefers-reduced-transparency: reduce)').matches){
 const BEZEL=18,PULL=46,timers=new Map();
 const lens=(el,i)=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),r=Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,w/2,h/2);
  for(let Y=0,o=0;Y<h;Y++)for(let X=0;X<w;X++,o+=4){const px=X+.5-w/2,py=Y+.5-h/2,qx=Math.abs(px)-w/2+r,qy=Math.abs(py)-h/2+r;
   const ox=Math.max(qx,0),oy=Math.max(qy,0),len=Math.hypot(ox,oy),depth=r-len-Math.min(Math.max(qx,qy),0);
   let nx=0,ny=0;if(len){nx=ox/len;ny=oy/len}else if(qx>qy)nx=1;else ny=1;
   const k=depth<BEZEL?(1-Math.max(depth,0)/BEZEL)**2:0;
   im.data[o]=128-Math.sign(px)*nx*k*127;im.data[o+1]=128-Math.sign(py)*ny*k*127;im.data[o+2]=128;im.data[o+3]=255}
  x.putImageData(im,0,0);const id='lens'+i;$(id)?.remove();
  $('lens').insertAdjacentHTML('beforeend',`<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="${phone()?(el.id=='panel'&&!open&&!sel?2:7):el.id=='panel'||el.id=='card'?6:3}" result="b"/><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="d"/><feDisplacementMap in="b" in2="d" scale="${PULL}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  el.style.backdropFilter=`url(#${id}) saturate(185%)`};
 const all=[...document.querySelectorAll('.gl')].filter(e=>e.id!='tip');
 const ro=new ResizeObserver(L=>L.forEach(({target:e})=>{e.style.backdropFilter='';clearTimeout(timers.get(e));timers.set(e,setTimeout(()=>lens(e,all.indexOf(e)),140))}));
 all.forEach(e=>ro.observe(e));
}

/* ---------- Light / dark ---------- */
// Follows the device until the button is used; after that the choice is remembered.
{const root=document.documentElement,mq=matchMedia('(prefers-color-scheme: dark)');let mine=null;
 try{mine=localStorage.getItem('theme')}catch{}
 const dark=()=>(root.dataset.theme||(mq.matches?'dark':'light'))=='dark';
 const paint=()=>{if(mine&&root.dataset.theme!=mine)root.dataset.theme=mine;const d=dark(),b=$('thm');b.querySelector('use').setAttribute('href',d?'#i-sun':'#i-moon');b.title=b.ariaLabel=d?'Switch to light':'Switch to dark'};
 $('thm').onclick=()=>{mine=dark()?'light':'dark';try{localStorage.setItem('theme',mine)}catch{}paint()};
 mq.addEventListener('change',paint);new MutationObserver(paint).observe(root,{attributes:true,attributeFilter:['data-theme']});paint()}
