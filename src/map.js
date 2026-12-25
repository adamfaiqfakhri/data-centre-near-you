// The 3D map. One degree is one unit, x is east, z is south.
function makeMap(el,labels,onPick){
 const T=THREE,D=.24,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const gl=new T.WebGLRenderer({canvas:el,antialias:true});gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene,cam=new T.PerspectiveCamera(30,1,.05,200);scene.background=new T.Color('#0f3f46');
 scene.add(new T.HemisphereLight('#ffffff','#8fb3b0',1.45));
 const sun=new T.DirectionalLight('#fff4d6',1.75);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.02;scene.add(sun,sun.target);
 const mat=(c,o)=>new T.MeshLambertMaterial({color:c,...o}),sea=new T.Mesh(new T.PlaneGeometry(80,80,40,40),mat('#17535b'));sea.rotation.x=-Math.PI/2;sea.position.set(108,0,-3);sea.receiveShadow=true;scene.add(sea);
 const east=new T.Group,west=new T.Group;scene.add(west,east);
 const lands={};
 for(const[k,m]of Object.entries(MAP)){
  const g=new T.Group,top=mat('#f1ecdc'),side=mat('#b9b196'),isEast=m.at[0]>108,pts=[];
  for(const poly of m.polys){
   const ring=r=>r.slice(0,-1).map(p=>new T.Vector2(p[0],p[1])),s=new T.Shape(ring(poly[0]));
   s.holes=poly.slice(1).map(r=>new T.Path(ring(r)));
   const geo=new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false});geo.rotateX(-Math.PI/2);
   const mesh=new T.Mesh(geo,[top,side]);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.k=k;g.add(mesh);
   for(const r of poly)for(let i=1;i<r.length;i++)pts.push(r[i-1][0],D+.004,-r[i-1][1],r[i][0],D+.004,-r[i][1]);
  }
  const lg=new T.BufferGeometry;lg.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:'#5d5844'})));
  (isEast?east:west).add(g);
  const b=document.createElement('button');b.type='button';b.innerHTML=`<span>${k}</span>`;b.addEventListener('click',()=>onPick(k));labels.append(b);
  lands[k]={g,top,side,b,isEast,at:m.at,r:m.r,y:0};
 }
 // Labels are placed in this order, most people first, and skipped where they would overlap. West coast ones sit over the sea.
 const order=['Selangor and KL','Johor','Sabah','Sarawak','Penang','Perak','Kedah','Kelantan','Pahang','Terengganu','Negeri Sembilan','Melaka','Perlis','Labuan'].map(k=>lands[k]);
 for(const k of['Selangor and KL','Penang','Melaka','Perlis','Labuan'])lands[k].out=1;
 // The states rise out of the sea one after another when the page opens.
 if(!calm)[...order].sort((a,b)=>a.at[0]-b.at[0]).forEach((L,i)=>{L.wait=150+i*70;L.y=L.g.position.y=-.4});
 const site=new T.Group;scene.add(site);
 let puffs=[],fans=[],lamps=[],sparks=[],trash=[],kNow=1,kTo=1,now3=null,clock=0,born=0,still=false,picked=null,hover=null,rect=null,W=1,H=1,narrow=false,cur=null,from=null,goal=null,t0=0,grow=1,need=true,thick=1,thin=1,rise=0,seen=true;
 const tilt={far:1.02,near:.72};

 // Finds the camera that fits a ground box into a free part of the screen (in pixels).
 function frame(x0,x1,z0,z1,h,r,ang){
  const c=new T.Vector3((x0+x1)/2,h/3,(z0+z1)/2),dir=new T.Vector3(0,Math.sin(ang),Math.cos(ang)),k=new T.PerspectiveCamera(30,W/H,.1,400),pts=[];
  for(const x of[x0,x1])for(const z of[z0,z1])for(const y of[0,h])pts.push(new T.Vector3(x,y,z));
  let lo=.1,hi=150,o;
  const box=d=>{k.position.copy(c).addScaledVector(dir,d);k.lookAt(c);k.updateMatrixWorld();const q=pts.map(p=>p.clone().project(k));const xs=q.map(p=>(p.x+1)/2*W),ys=q.map(p=>(1-p.y)/2*H);return[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]};
  for(let i=0;i<30;i++){const d=(lo+hi)/2,b=box(d);(b[1]-b[0]>r.w||b[3]-b[2]>r.h||b[0]!==b[0])?lo=d:hi=d}
  o=box(hi);return{x:c.x,y:c.y,z:c.z,d:hi,a:ang,ox:(o[0]+o[1])/2-(r.x+r.w/2),oy:(o[2]+o[3])/2-(r.y+r.h/2)};
 }
 function aim(jump){
  if(!rect)return;
  const g=picked?pickView():frame(99.4,narrow?104.6:119.4+east.position.x,-7,narrow?east.position.z-.3:-.7,D,rect,tilt.far);
  from=jump||calm||!cur?null:{...cur};goal=g;t0=performance.now();if(!from)cur={...g};need=true;
 }
 function pickView(){const{f,x,z}=spot();return frame(x-f*.5,x+f*.5,z-f*.42,z+f*.42,D*thick+f*.36,rect,tilt.near)}
 function resize(free){
  const r=el.getBoundingClientRect();W=r.width;H=r.height;rect=free;narrow=W/H<1;
  gl.setSize(W,H,false);cam.aspect=W/H;
  // Tall screens put Sabah and Sarawak below the Peninsula. Wide ones move them a little closer.
  if(narrow){east.scale.setScalar(.56);east.position.set(102-114.4*.56,0,7.3*.56-.2)}else{east.scale.setScalar(1);east.position.set(-3.4,0,0)}
  if(picked)placeSite();aim(true);
 }
 const wx=(L,x)=>L.isEast?x*east.scale.x+east.position.x:x,wz=(L,y)=>L.isEast?-y*east.scale.x+east.position.z:-y;
 const spot=()=>{const L=lands[picked],f=Math.min(.6,L.r*1.05*(L.isEast?east.scale.x:1))/.26;return{f,x:wx(L,L.at[0]),z:wz(L,L.at[1])}};
 function placeSite(){const{f,x,z}=spot();thick=Math.min(1,f/1.5);rise=Math.min(.22,f*.12);site.position.set(x,(D*thick+rise)*(lands[picked].isEast?east.scale.x:1),z);site.userData.s=f*.26;sun.shadow.normalBias=f*.008;
  sun.target.position.set(x,0,z);}

 const box=(w,h,d,c,x,y,z,p=site)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const look=looks(T,mat,box,m=>{m.castShadow=m.receiveShadow=true;site.add(m);return m});
 function fan(x,y,z,r){
  const f=new T.Mesh(new T.CylinderGeometry(r,r,.03,20),mat('#141410'));f.position.set(x,y+.015,z);site.add(f);
  const g=new T.Group;g.position.set(x,y+.03,z);site.add(g);for(const a of[0,1]){const b=box(r*1.8,.012,r*.4,'#ffffff',0,0,0,g);b.rotation.y=a*Math.PI/2}fans.push(g);
 }
 // One pylon feeds the homes and the data centre. The dots are power, and a bigger site pulls more of them.
 function power(mw,roof){
  const top=new T.Vector3(-.62,.66,-.62),m=new T.Mesh(new T.CylinderGeometry(.012,.06,.72,4),mat('#5d5844'));m.position.set(top.x,.36,top.z);site.add(m);box(.26,.02,.02,'#5d5844',top.x,.65,top.z);box(.18,.02,.02,'#5d5844',top.x,.53,top.z);
  for(const[end,n]of[[roof,Math.max(1,Math.round(mw/50))],[new T.Vector3(-.82,.2,-.42),1]]){
   const mid=top.clone().lerp(end,.5);mid.y-=.12;const c=new T.QuadraticBezierCurve3(top,mid,end);
   site.add(new T.Mesh(new T.TubeGeometry(c,16,.007,5),mat('#141410')));
   for(let i=0;i<n;i++){const p=new T.Mesh(new T.SphereGeometry(.034,10,8),new T.MeshBasicMaterial({color:'#e8401c'}));p.userData={c,ph:i/n};site.add(p);sparks.push(p)}
  }
 }
 function cooler(x,y,z,kind,i){
  if(kind==='tower'){box(.22,.18,.24,'#dedaca',x,y,z);fan(x,y+.18,z,.08);
   for(let j=0;j<3;j++){const p=new T.Mesh(new T.SphereGeometry(.09,14,10),new T.MeshLambertMaterial({color:'#fff',transparent:true,emissive:'#888'}));p.userData={x,z,y:y+.24,ph:j/3+i*.17+x};site.add(p);puffs.push(p)}}
  else if(kind==='air')for(const e of[-.07,.07]){box(.12,.12,.28,'#8f8c7e',x+e,y,z);fan(x+e,y+.12,z-.06,.05);fan(x+e,y+.12,z+.07,.05)}
  else{box(.24,.05,.28,'#2f6f7a',x,y+.03,z);box(.03,.03,.28,'#c8452d',x-.14,y,z);fan(x,y+.08,z,.09)}
 }
 // 10 MW draws at two thirds of the size of 100 MW, and 300 MW a little bigger, or it would not fit the state.
 const sizeK=mw=>.66+.5*Math.log(mw/10)/Math.log(30);
 function build(s){
  trash.push(...site.children);site.clear();puffs=[];fans=[];lamps=[];sparks=[];let roof;
  const k=kNow,L=look[picked];
  box(1.62,.03,1.3,'#4b4d47',.3,0,.02);
  for(const[bx,z,bw,bh,d,wall,trim,up=0]of L.blocks){
   const x=.25+(bx-.25)*k,w=bw*k,h=bh*(.75+k*.25),y=.03+up,n=Math.max(1,Math.round(w/.4));
   box(w,h,d,wall,x,y,z);box(w+.03,.03,d+.03,trim,x,y+h,z);
   for(let i=0,c=Math.max(3,Math.round(w/.13)),rows=Math.max(1,Math.round(h/.36));i<c;i++)for(let j=0;j<rows;j++)lamps.push(box(.055,h/rows*.58,.02,'#141410',x-w/2+.08+i*(w-.16)/(c-1),y+h/rows*(j+.2),z+d/2));
   roof??=new T.Vector3(x-w*.38,y+h+.04,z-d*.3);
   for(let i=0;i<n;i++)cooler(x-w/2+w*(i+.5)/n,y+h+.03,z-.05,s.cool,i);
  }
  L.extra(k);power(s.mw,roof);
  const pn=Math.round(s.renew/100*8);
  for(let i=0;i<pn;i++){const p=box(.15,.015,.11,'#1b4f86',-.4+i*.185,.07,.56);p.rotation.x=.45}
  for(let i=0;i<4;i++){const z=-.42+i*.26,x=-.82;box(.2,.12,.2,i%2?'#f3e3c3':'#fff8e6',x,0,z);const r=new T.Mesh(new T.ConeGeometry(.17,.11,4),mat('#c8452d'));r.rotation.y=Math.PI/4;r.position.set(x,.175,z);r.castShadow=true;site.add(r)}
  site.traverse(o=>{if(o.isMesh&&!puffs.includes(o))o.castShadow=true});need=true;
 }
 function pick(k,s,free){picked=k;rect=free;site.visible=!!k;if(k){now3=s;kNow=kTo=sizeK(s.mw);build(s);placeSite();grow=calm?1:0}else{sun.target.position.set(108,0,-4);sun.shadow.normalBias=.02;thick=1}paint();aim()}
 function paint(){for(const[k,L]of Object.entries(lands)){const on=k===picked,hv=k===hover;L.top.color.set(on?'#ffd23f':picked?'#cfcab8':hv?'#ffe27f':'#f1ecdc');L.side.color.set(on?'#b98f14':'#a39c83');L.to=on?rise:hv&&!picked?.12:0;L.b.classList.toggle('on',hv)}need=true}
 const ray=new T.Raycaster,meshes=[];scene.traverse(o=>o.userData.k&&meshes.push(o));
 const at=e=>{const r=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);return ray.intersectObjects(meshes)[0]?.object.userData.k||null};
 el.addEventListener('click',e=>{const k=at(e);if(k)onPick(k)});
 el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const k=at(e);el.style.cursor=k?'pointer':'';if(k!==hover){hover=k;paint()}});
 el.addEventListener('pointerleave',()=>{if(hover){hover=null;paint()}});
 new IntersectionObserver(e=>{seen=e[0].isIntersecting;need=true}).observe(el);

 const v=new T.Vector3,ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
 function placeLabels(){
  const used=[],show=!picked&&!from&&(calm||last-born>1500);
  for(const L of order){
   if(!show){L.b.hidden=true;continue}
   L.b.hidden=false;const w=L.b.offsetWidth,h=L.b.offsetHeight;
   v.set(wx(L,L.at[0]),D,wz(L,L.at[1])).project(cam);const x=(v.x+1)/2*W-w*(L.out?.95:.5),y=(1-v.y)/2*H-h/2,bx=[x,y,x+w,y+h];
   if(x<4||x+w>W-4||used.some(u=>bx[0]<u[2]-6&&bx[2]>u[0]+6&&bx[1]<u[3]-14&&bx[3]>u[1]+14)){L.b.hidden=true;continue}
   used.push(bx);L.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
 }
 let last=performance.now();
 function tick(now){
  requestAnimationFrame(tick);const dt=Math.min(250,now-last);last=now;if(!seen||!goal)return;
  born||=now;let live=need||!calm&&now-born<1700;need=false;if(!still&&!calm)clock+=dt;
  if(from){const t=Math.min(1,(now-t0)/1000),e=ease(t);for(const k in goal)cur[k]=from[k]+(goal[k]-from[k])*e;if(t===1)from=null;live=true}
  for(const L of order){if(now-born<L.wait)continue;const d=(L.to||0)-L.y;if(Math.abs(d)>.001){L.y=calm?L.to:L.y+d*(1-Math.exp(-dt/90));L.g.position.y=L.y;live=true}}
  if(Math.abs(thick-thin)>.001){thin=calm?thick:thin+(thick-thin)*(1-Math.exp(-dt/160));for(const L of order)L.g.scale.y=thin;live=true}
  if(picked&&grow<1){grow=Math.min(1,grow+dt/900);live=true}
  if(picked&&kNow!==kTo){kNow+=(kTo-kNow)*(1-Math.exp(-dt/110));if(calm||Math.abs(kTo-kNow)<.003)kNow=kTo;build(now3)}
  if(picked&&!calm&&!still)live=true;
  if(!live)return;
  if(picked){const g=Math.max(0,(grow-.35)/.65),b=g===1?1:1+2.2*(g-1)**3+1.2*(g-1)**2,s=site.userData.s;site.scale.set(s,s*Math.max(.001,b),s)}
  for(const p of puffs){const u=p.userData,t=(clock/3200+u.ph)%1;p.position.set(u.x+t*.12,u.y+t*.42,u.z);p.scale.setScalar(.45+t*.9);p.material.opacity=.85*(1-t)}
  for(const f of fans)f.rotation.y=clock/140;
  for(const p of sparks)p.userData.c.getPoint((clock/2600+p.userData.ph)%1,p.position);
  // Lit windows are busy computers. Each one changes about once a second.
  if(picked)lamps.forEach((m,i)=>{const n=Math.sin(i*12.9898+Math.floor(clock/900+i*.37)*78.233)*43758.5453;m.material.color.set(n-Math.floor(n)<now3.full/160?'#ffd23f':'#141410')});
  cam.position.set(cur.x,cur.y+Math.sin(cur.a)*cur.d,cur.z+Math.cos(cur.a)*cur.d);cam.lookAt(cur.x,cur.y,cur.z);cam.setViewOffset(W,H,cur.ox,cur.oy,W,H);cam.updateMatrixWorld();
  const r=picked?site.userData.s*9:13;sun.position.copy(sun.target.position).add(v.set(-r*.7,r*1.3,r*.55));const sc=sun.shadow.camera;if(sc.right!==r){sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.near=.1;sc.far=r*4;sc.updateProjectionMatrix()}
  gl.render(scene,cam);for(const o of trash.splice(0))o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});placeLabels();
 }
 sun.target.position.set(108,0,-4);requestAnimationFrame(tick);
 return{resize,pick,calm,pause:v=>{still=v;need=true},update:s=>{if(!picked)return;now3=s;kTo=sizeK(s.mw);build(s)}};
}
