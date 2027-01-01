const $=i=>document.getElementById(i);
const sizeWord=mw=>mw<30?'Small':mw<80?'Medium':mw<200?'Large':'Very large';
let s={mw:100,full:70,state:'',...BASIC},map=null;
const nf=n=>n.toLocaleString('en-MY');
const about=n=>{if(n<=0)return'0';n=+n.toPrecision(2);return n>=1e6?+(n/1e6).toFixed(1)+' million':nf(n)};
const rm=n=>n>=1e9?'RM'+(n/1e9).toFixed(1)+' billion':n>=1e6?'RM'+nf(+(n/1e6).toPrecision(2))+' million':'RM'+nf(+n.toPrecision(2));
const litres=m=>m>=1?m.toFixed(1)+' million litres':nf(+(m*1e6).toPrecision(2))+' litres';
const pct=(a,b)=>{const d=Math.round((a/b-1)*100);return d===0?'0%':(d>0?'+':'−')+Math.abs(d)+'%'};
const bar=(n,v,max,t,w)=>`<div class="bar"><span>${n}</span><i class="${w?'w':''}"><u style="width:${Math.max(v>0?.6:0,Math.min(100,v/max*100))}%"></u></i><b>${t}</b></div>`;
const HOUSE='M12 2L1 12h3v10h16V12h3z',DROP='M12 1C8 8 4 11 4 15.500a8 7.500 0 0 0 16 0C20 11 16 8 12 1z';
// n small pictures in rows. fill() colours in the first `on` of them, parts included.
const icons=(path,n,cols,color)=>`<svg class="ic" viewBox="0 0 ${cols*26} ${Math.ceil(n/cols)*26}" role="img">${Array.from({length:n},(_,i)=>`<g transform="translate(${i%cols*26+1} ${Math.floor(i/cols)*26+1})"><g class="i"><path d="${path}" class="off"/><svg width="0" height="24"><path d="${path}" fill="${color}"/></svg></g></g>`).join('')}</svg>`;
const fill=e=>on=>e.querySelectorAll('.i').forEach((g,i)=>{const f=Math.max(0,Math.min(1,on-i));g.lastChild.setAttribute('width',f?(4+f*20).toFixed(2):0);g.classList.toggle('on',f===1)});
const pools=n=>`<svg class="ic" viewBox="0 0 ${n*50} 26" role="img">${Array.from({length:n},(_,i)=>`<svg x="${i*50+1}" y="2" width="46" height="22"><rect width="46" height="22" class="off"/><g class="lvl"><path class="wave" d="M0 1.500q5.750-3 11.500 0t11.500 0t11.500 0t11.500 0t11.500 0t11.500 0V30H0z" fill="var(--water)"/></g></svg>`).join('')}</svg>`;
const flood=e=>on=>e.querySelectorAll('.lvl').forEach((g,i)=>{const f=on>i?Math.max(.1,Math.min(1,on-i)):0;g.setAttribute('transform',`translate(0 ${(f?22-22*f:30).toFixed(2)})`)});
// Moves a number on screen from where it is now to its new value.
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,moving=new Map;
function to(key,v,paint){
 const m=moving.get(key)||{v:0};moving.set(key,m);cancelAnimationFrame(m.id);
 if(calm||m.v===v){m.v=v;paint(v);return}
 const from=m.v,t0=performance.now();
 const step=now=>{const t=Math.max(0,Math.min(1,(now-t0)/650));m.v=t===1?v:from+(v-from)*(1-(1-t)**3);paint(m.v);if(t<1)m.id=requestAnimationFrame(step)};
 m.id=requestAnimationFrame(step);
}
// Replaces the bars in a block and slides each one from its old length to the new one.
const grow=(us,from)=>{if(calm)return;const w=us.map(u=>u.style.width);us.forEach((u,i)=>{u.style.transition='none';u.style.width=from(i)});us[0]?.offsetWidth;us.forEach((u,i)=>{u.style.transition='';u.style.width=w[i]})};
const swap=(id,html)=>{const e=$(id),all=()=>[...e.querySelectorAll('.bar u')],old=all().map(u=>u.offsetWidth/(u.parentNode.offsetWidth||1)*100+'%');e.innerHTML=html;if(e.offsetWidth)grow(all(),i=>old[i]||0)};
const list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0];
const share=x=>x>=1.005?(+x.toPrecision(2))+' times':x>=.01?Math.round(x*100)+'%':x<=0?'0%':(x*100).toFixed(x<.0005?2:1)+'%';
const item=(h,big,p,x='')=>`<div class="item"><h3>${h}</h3><p class="big">${big}</p>${x}<p>${p}</p></div>`;
$('facts').innerHTML='<li><b id="nH"></b><div id="gH"></div><span id="tH"></span></li><li><b id="nP"></b><div id="gP"></div><span id="tP"></span></li><li><b id="nJ"></b><span>permanent jobs, by the government estimate.</span></li>';
$('gH').innerHTML=icons(HOUSE,10,10,'#c8452d');$('pGrid').innerHTML=icons(HOUSE,100,20,'#c8452d');$('wGrid').innerHTML=icons(DROP,100,20,'var(--water)');
const alt=(id,text)=>$(id).firstChild.setAttribute('aria-label',text);
let bigNow=null,bigSeen=false,poolN=0,sayId;
$('cools').innerHTML=Object.entries(COOL).map(([k,c])=>`<label><input type="radio" name="cool" id="cool-${k}" value="${k}">${c.name}</label>`).join('');
$('state').innerHTML+=Object.keys(STATES).sort().map(k=>`<option>${k}</option>`).join('');
const isBetter=()=>Object.entries(BETTER).every(([k,v])=>s[k]===v);

function draw(){
 if(!s.state)return;
 const r=calc(s),b=calc({...s,...BASIC}),c=COOL[s.cool],st=STATES[s.state],tower=s.cool==='tower',grid=st.grid||'Peninsular',peak=st.peak||IN.peakMW;
 $('name').textContent=s.state;$('dname').textContent=s.state+' in detail';
 $('size').textContent=sizeWord(s.mw)+' data centre';$('oMw').textContent=s.mw+' MW';$('local').textContent=local(s);
 $('mw').value=s.mw;$('mw').setAttribute('aria-valuetext',s.mw+' megawatts of computers');
 for(const i of document.querySelectorAll('input[type=range]'))i.style.setProperty('--p',(i.id in s?(s[i.id]-i.min)/(i.max-i.min)*100:0)+'%');
 const was=(a,o)=>Math.round((a/o-1)*100)?` It was ${about(o)} for the basic design.`:'';
 const n=Math.ceil(calc({...s,...BASIC,mw:300}).pools);if(n!==poolN){poolN=n;$('gP').innerHTML=pools(n)}
 $('tH').textContent=`homes would use this much power, ${r.homeShare>1?share(r.homeShare)+' every home':share(r.homeShare)+' of all homes'} in ${s.state}.`+was(r.homes,b.homes);
 $('tP').textContent=`people would use this much tap water, ${r.pools<.1?'a sliver of an':r.pools.toFixed(1)} Olympic pool${r.pools>=1.05?'s':''} a day.`+was(r.people,b.people);
 $('nH').className=r.homes<b.homes?'new':'';$('nP').className=r.people<b.people?'new':'';
 alt('gH',share(r.homeShare)+' of the homes in '+s.state);alt('gP',r.pools.toFixed(r.pools<.1?2:1)+' Olympic pools a day');
 to('nH',r.homes,v=>$('nH').textContent=about(Math.round(v)));to('gH',Math.min(10,r.homeShare*10),fill($('gH')));
 to('nP',r.people,v=>$('nP').textContent=about(Math.round(v)));to('gP',r.pools,flood($('gP')));
 to('nJ',r.jobsRun[0],v=>$('nJ').textContent=`${nf(Math.round(v))} to ${nf(Math.round(v*r.jobsRun[1]/r.jobsRun[0]))}`);
 clearTimeout(sayId);sayId=setTimeout(()=>$('say').textContent=s.state&&`${s.state}, ${s.mw} megawatts. Power for ${about(r.homes)} homes and tap water for ${about(r.people)} people.`,700);
 const co=COMPANIES[s.state];
 $('here').innerHTML=co.length?`<a href="#companies">${list([...co.slice(0,3).map(c=>c[0]),...co.length>3?[co.length-3+' more']:[]])}</a> ${co.some(c=>/^Running/.test(c[2]))?'already run or plan sites here.':co.length>1||/ and /.test(co[0][0])?'have plans here.':'has plans here.'}`:'No large data centre was found here.';
 $('cname').textContent=`Who is in ${s.state}?`;
 $('ctable').hidden=!co.length;$('cnone').hidden=!!co.length;
 $('cnone').textContent=s.state==='Terengganu'?'No company with a large data centre was found here. Tasik Kenyir was suggested as a site in 2025, and the investment minister said it needed study first.':'No company with a large data centre was found here.';
 $('ctable').tBodies[0].innerHTML=co.map(c=>`<tr><td data-l="Company"><b>${c[0]}</b></td><td data-l="Where">${c[1]}</td><td data-l="Status">${c[2]}</td><td data-l="Source"><a href="${c[4]}">${c[3]}</a></td></tr>`).join('');
 const big=Math.max(r.homes,st.homes),wmax=st.dom;
 $('pTitle').textContent=r.homeShare>1?`Power for ${share(r.homeShare)} every home in ${s.state}`:`Power for ${share(r.homeShare)} of the homes in ${s.state}`;
 alt('pGrid',share(r.homeShare)+' of 100 homes coloured in');alt('wGrid',share(r.domShare)+' of 100 drops coloured in');
 bigNow=()=>{to('pGrid',Math.min(100,r.homeShare*100),fill($('pGrid')));to('wGrid',Math.min(100,r.domShare*100),fill($('wGrid')))};if(bigSeen)bigNow();
 $('pNote').textContent=`Each house stands for 1% of the ${about(st.homes)} homes in ${s.state}.${r.homeShare>1?' All of them are coloured in, and it still would not be enough.':''}`;
 const other=['Perlis','Melaka'].filter(k=>k!==s.state).map(k=>[k,STATES[k].homes]),m=Math.max(big,...other.map(o=>o[1]));
 swap('pBars',bar('This data centre',r.homes,m,about(r.homes))+[[s.state,st.homes],...other].map(([k,v])=>bar('All homes in '+k,v,m,about(v))).join(''));
 $('wTitle').textContent=`Tap water equal to ${share(r.domShare)} of what homes in ${s.state} use`;
 $('wNote').textContent=`Each drop stands for 1% of the ${nf(st.dom)} million litres homes in ${s.state} use a day. ${r.tap<.5?'This design needs very little.':r.domShare>.05?'That is a large share for one site.':'It looks small next to a whole state, but one site draws it all from one local network.'}`;
 const wm=Math.max(b.tap,2.5);
 swap('wBars',bar('This data centre',r.tap,wm,litres(r.tap).replace(' litres',' L'),1)+(r.tap===b.tap?'':bar('Basic design',b.tap,wm,litres(b.tap).replace(' litres',' L'),1))+bar('One Olympic pool',2.5,wm,'2.5 million L',1));
 $('better').textContent=isBetter()?'Show the basic design':'Show a better design';$('better').setAttribute('aria-pressed',isBetter());
 $('cool-'+s.cool).checked=true;$('state').value=s.state;
 for(const[k,o]of[['recycled','oRec'],['renew','oRen'],['full','oFull']]){$(k).value=s[k];$(o).textContent=s[k]+'%'}
 $('recycled').disabled=!tower;if(!tower)$('oRec').textContent='Not needed';
 $('recNote').textContent=tower?'Treated wastewater in place of tap water.':'This cooling uses almost no water.';
 const sec=8350,peakPct=(r.gridShare*100).toFixed(r.gridShare<.01?2:1);
 swap('costs',item('Electricity',`${nf(Math.round(r.mwh/1000))} GWh a year`,`${Math.round((1-1/c.pue)*100)}% of it goes to cooling and other overheads, not computing. This assumes the computers run at ${s.full}% of capacity.`)+
  item('The grid',`${peakPct}% of peak demand`,`This is what it could draw at full load. ${st.grid?'The grid here is much smaller than the Peninsular one, so one site weighs more.':'The strain comes from many sites together.'} Spare capacity at each substation is not published.`,bar('This site',r.gridMW,peak,nf(Math.round(r.gridMW))+' MW')+(st.grid?'':bar('All secured data centres',sec,peak,nf(sec)+' MW'))+bar(grid+' peak',1,1,nf(peak)+' MW'))+
  item('Tap water',`${litres(r.tap)} a day`,`${st.margin===null?`No reserve margin was found for ${s.state}.`:`Spare water supply in ${s.state} was ${st.margin}% in ${st.yr}. The regulator recommends at least 15%.`} This site would take ${(r.tap/st.use*100).toFixed(r.tap/st.use<.001?3:2)}% of the water the state used in 2024.${r.recycledMLD>5?` The ${litres(r.recycledMLD)} a day of recycled water is more than the largest data centre recycling plant found running in Malaysia, at 5 million.`:''}`,st.margin===null?'':bar('State reserve',st.margin,35,st.margin+'%',1)+bar('Recommended',15,35,'15%',1))+
  item('Carbon',`${about(r.carbon)} tonnes a year`,`Each unit from the ${grid} grid carries about ${st.gef||IN.gef} kg of CO₂. ${s.renew}% of the power is counted as renewable.`));
 swap('gains',item('Investment',rm(r.build),`That is to build it, before the computers go in. Roughly ${rm(r.local)} would stay in the Malaysian economy, using a 30% estimate from AMRO, a regional research body. Most equipment is imported.`)+
  item('Jobs',`${nf(r.jobsBuild[0])} to ${nf(r.jobsBuild[1])}, then ${nf(r.jobsRun[0])} to ${nf(r.jobsRun[1])}`,`Construction work lasts 18 to 36 months, then the permanent team takes over. AMRO says most sites keep only 30 to 50 permanent staff. This is the weakest part of the case for data centres.`,bar('While building',r.jobsBuild[1],r.jobsBuild[1],'up to '+nf(r.jobsBuild[1]))+bar('Once running',r.jobsRun[1],r.jobsBuild[1],'up to '+nf(r.jobsRun[1])))+
  item('Bills it pays',`${rm(r.power)} a year`,`That is for electricity, at an estimated 60 sen a unit${st.grid?', which is the Peninsular rate':''}. ${r.waterBill>1e5?`Tap water adds about ${rm(r.waterBill)}. `:''}This is income for the utilities, not profit, because they must supply the power and water.`)+
  item('Tax','Not known',`New projects can apply to offset 60% or 100% of what they spend against taxable income, for five or ten years. A site with that incentive could pay little income tax early on.`));
 swap('cmp',[['Electricity',r.mwh,b.mwh],['Tap water',r.tap,b.tap,1],['Carbon',r.carbon,b.carbon]].map(([n,a,z,w])=>bar(n,a,z*1.5,a===z?'Same':pct(a,z),w)).join('')+'<small>Two-thirds of the way along each bar is the basic site.</small>');
 const ru=rules(s),miss=ru.filter(x=>x[0]==='fail').length,ask=ru.filter(x=>x[0]==='ask').length;
 $('rules').innerHTML=ru.map(([k,t])=>`<li><span class="${k}">${{pass:'Meets',fail:'Misses',ask:'Unclear'}[k]}</span><span>${t}</span></li>`).join('');
 $('levers').tBodies[0].innerHTML=[['Air-cooled chillers',{cool:'air'}],['Liquid to the chip',{cool:'liquid'}],['100% recycled water',{recycled:100}],['100% renewable power',{renew:100}]].map(([n,d])=>{const q=calc({...s,...BASIC,...d});return`<tr><td>${n}</td><td>${pct(q.mwh,b.mwh)}</td><td>${pct(q.tap,b.tap)}</td><td>${pct(q.carbon,b.carbon)}</td></tr>`}).join('');
 $('s-design').textContent=`${s.mw} MW, ${c.name.toLowerCase()}, ${s.renew}% renewable`;
 $('s-costs').textContent=`${peakPct}% of the ${grid} grid's peak, ${litres(r.tap)} of tap water a day`;
 $('s-gains').textContent=`${rm(r.build)} to build, ${nf(r.jobsRun[0])} to ${nf(r.jobsRun[1])} permanent jobs`;
 $('s-rules').textContent=`Misses ${miss||'none'} of ${ru.length}`+(ask?`, ${ask} unclear`:'');
 $('s-cmp').textContent=r.mwh===b.mwh&&r.tap===b.tap&&r.carbon===b.carbon?'Liquid cooling saves the most water and power':`Tap water ${pct(r.tap,b.tap)}, power ${pct(r.mwh,b.mwh)}, carbon ${pct(r.carbon,b.carbon)}`;
}
// The part of the screen the map can use, around the title, the note and the card.
function free(){
 const W=$('stage').clientWidth,H=$('stage').clientHeight,phone=innerWidth<=820,top=$('head').offsetHeight+16;
 if(!s.state)return{x:16,y:top,w:W-32,h:H-top-$('who').offsetHeight-8};
 return phone?{x:16,y:16,w:W-32,h:Math.max(120,H-$('card').offsetHeight-32)}:{x:32,y:48,w:W-$('card').offsetWidth-120,h:H-96};
}
function pick(k,focus=true){
 if(k)countUse();
 s={...s,...BASIC,state:k};
 $('stage').classList.toggle('picked',!!k);$('card').hidden=$('depth').hidden=!k;$('who').hidden=!!k;$('state').value=k;
 for(const i of['nH','gH','nP','gP','nJ','pGrid','wGrid']){const m=moving.get(i);if(m)m.v=0}
 draw();map?.pick(k||null,s,free());if(focus)(k?$('name'):$('state')).focus({preventScroll:true});
}
// The big pictures fill up when you reach them, not before you can see them.
new IntersectionObserver(e=>{bigSeen=e[0].isIntersecting;if(bigSeen)bigNow?.()},{rootMargin:'-15% 0px'}).observe($('compare'));
for(const d of document.querySelectorAll('details'))d.addEventListener('toggle',()=>{if(d.open)grow([...d.querySelectorAll('.bar u')],()=>0)});
const change=()=>{countUse();draw();map?.update(s)};
@@SOURCES@@
$('cooling').innerHTML=Object.values(COOL).map(c=>`<div class="item"><h3>${c.name}</h3><p>${c.how}</p>${bar('Extra power',c.pue-1,.5,'+'+Math.round((c.pue-1)*100)+'%')}${bar('Water per kWh',c.wue,1.8,c.wue+' L',1)}</div>`).join('')+`<div class="item"><h3>A quick check with physics</h3><p>Evaporating a litre of water removes about 0.68 kWh of heat. Allowing for water drained to stop salts building up, that works out to about ${towerCheck().toFixed(1)} litres for each computer kWh, close to the ${COOL.tower.wue} used here. This is a simple estimate, not a full cooling model.</p></div>`;
$('f').addEventListener('submit',e=>e.preventDefault());
for(const i of['f','mw'])$(i).addEventListener('input',e=>{const t=e.target,k=t.name||t.id;s[k]=k==='cool'?t.value:+t.value;change()});
$('pause').addEventListener('click',()=>{const v=document.documentElement.classList.toggle('still');$('pause').textContent=v?'Play motion':'Pause motion';map?.pause(v)});
$('pause').hidden=calm;
$('state').addEventListener('change',e=>pick(e.target.value,false));
$('back').addEventListener('click',()=>pick(''));
$('better').addEventListener('click',()=>{s={...s,...(isBetter()?BASIC:BETTER)};change()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&s.state)pick('')});
try{map=makeMap($('map'),$('labels'),k=>pick(k));new ResizeObserver(()=>map.resize(free())).observe($('stage'));map.resize(free());document.fonts?.ready.then(()=>map.resize(free()))}
catch{map=null;$('map').hidden=true;$('hint').textContent='The 3D map cannot run on this device. Choose your state from the list.'}
