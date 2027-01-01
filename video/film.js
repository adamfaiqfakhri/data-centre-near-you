// The launch film. seek(t) draws the frame at t seconds, so every frame can be rendered on its own.
// Buildings, map shapes and every number come from ../src, the same files the page uses.
const T=THREE,C=window.CUES,D=.24,UP=new T.Vector3(0,1,0);
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),seg=(t,a,d)=>cl((t-a)/d),lerp=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-(1-k)**3,eio=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2,back=k=>{k=cl(k);return k===1?1:1+2.4*(k-1)**3+1.4*(k-1)**2};
const rnd=i=>{const n=Math.sin(i*127.1+11.7)*43758.5453;return n-Math.floor(n)};
const gl=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});gl.setPixelRatio(1);gl.setSize(1920,1080,false);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene,cam=new T.PerspectiveCamera(30,16/9,.02,400);scene.fog=new T.Fog('#17535b',20,90);
const hemi=new T.HemisphereLight('#fff','#8fb3b0',1.45),sun=new T.DirectionalLight('#fff4d6',1.75);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);scene.add(hemi,sun,sun.target);
const mats={},mat=(c,o)=>{const k=c+JSON.stringify(o||0);return mats[k]||=new T.MeshLambertMaterial({color:c,...o})};
const basic=(c,o)=>new T.MeshBasicMaterial({color:c,...o});

// sky and sea
const sky=new T.Mesh(new T.SphereGeometry(180,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color},b:{value:new T.Color}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.28,h)),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
const seaM=new T.MeshPhongMaterial({color:'#17535b',flatShading:true,shininess:60,specular:'#3d7f84'}),sea=new T.Mesh(new T.PlaneGeometry(34,22,170,110),seaM);sea.rotation.x=-Math.PI/2;sea.position.set(109,0,-3.5);sea.receiveShadow=true;scene.add(sea);
const far=new T.Mesh(new T.PlaneGeometry(400,400),mat('#17535b').clone());far.rotation.x=-Math.PI/2;far.position.set(109,-.05,-3);scene.add(far);

// land
const east=new T.Group,west=new T.Group;east.position.x=-3.4;scene.add(west,east);
const lands={};
for(const[k,m]of Object.entries(MAP)){
 const g=new T.Group,top=new T.MeshLambertMaterial({color:'#f1ecdc'}),side=new T.MeshLambertMaterial({color:'#b9b196'}),isEast=m.at[0]>108,pts=[];
 for(const poly of m.polys){
  const ring=r=>r.slice(0,-1).map(p=>new T.Vector2(p[0],p[1])),s=new T.Shape(ring(poly[0]));s.holes=poly.slice(1).map(r=>new T.Path(ring(r)));
  const geo=new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false});geo.rotateX(-Math.PI/2);const me=new T.Mesh(geo,[top,side]);me.castShadow=me.receiveShadow=true;g.add(me);
  for(const r of poly)for(let i=1;i<r.length;i++)pts.push(r[i-1][0],D+.004,-r[i-1][1],r[i][0],D+.004,-r[i][1]);
 }
 const lg=new T.BufferGeometry;lg.setAttribute('position',new T.Float32BufferAttribute(pts,3));const ln=new T.LineSegments(lg,new T.LineBasicMaterial({color:'#5d5844'}));g.add(ln);
 (isEast?east:west).add(g);lands[k]={g,top,side,ln,at:m.at,r:m.r,polys:m.polys,x:m.at[0]+(isEast?-3.4:0),z:-m.at[1]};
}
const inside=(x,y,polys)=>polys.some(([o,...holes])=>{const hit=r=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[p,q]=r[j];if(b>y!==q>y&&x<(p-a)*(y-b)/(q-b)+a)c=!c}return c};return hit(o)&&!holes.some(hit)});

// one data centre, built from the page's own drawings
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const offM=basic('#141410'),sites={};
function makeSite(key,s){
 const site=new T.Group,body=new T.Group,roofs=new T.Group,L={site,body,roofs,puffs:[],fans:[],lamps:[],sparks:[],towers:new T.Group,dry:new T.Group,glows:[],s};let into=body;
 body.add(roofs);roofs.add(L.towers,L.dry);site.add(body);
 const box=(w,h,d,c,x,y,z,p=into)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 const fan=(x,y,z,r,p)=>{const f=new T.Mesh(new T.CylinderGeometry(r,r,.03,20),mat('#141410'));f.position.set(x,y+.015,z);p.add(f);const g=new T.Group;g.position.set(x,y+.03,z);p.add(g);for(const a of[0,1]){const b=box(r*1.8,.012,r*.4,'#ffffff',0,0,0,g);b.rotation.y=a*Math.PI/2}L.fans.push(g)};
 const lk=looks(T,mat,box,m=>{m.castShadow=m.receiveShadow=true;into.add(m);return m})[key];let roof;
 box(1.62,.03,1.3,'#4b4d47',.3,0,.02,site);
 for(const[x,z,w,h,d,wall,trim,up=0]of lk.blocks){
  const y=.03+up,n=Math.max(1,Math.round(w/.4));
  if(key==='Johor'){for(const[a,b,ww,dd]of[[0,d/2-.01,w,.02],[0,-d/2+.01,w,.02],[w/2-.01,0,.02,d],[-w/2+.01,0,.02,d]])box(ww,h,dd,wall,x+a,y,z+b)}else box(w,h,d,wall,x,y,z);
  box(w+.03,.03,d+.03,trim,x,y+h,z,roofs);
  for(let i=0,c=Math.max(3,Math.round(w/.13)),rows=Math.max(1,Math.round(h/.36));i<c;i++)for(let j=0;j<rows;j++){const m=new T.Mesh(new T.BoxGeometry(.055,h/rows*.58,.02),basic('#141410'));m.position.set(x-w/2+.08+i*(w-.16)/(c-1),y+h/rows*(j+.49),z+d/2);body.add(m);L.lamps.push(m)}
  const gw=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:'#ffb84a',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));gw.userData={w:w*2,h:h*2.6};gw.position.set(x,y+h*.4,z+d/2+.12);body.add(gw);L.glows.push(gw);
  roof??=new T.Vector3(x-w*.38,y+h+.04,z-d*.3);
  for(let i=0;i<n;i++){const cx=x-w/2+w*(i+.5)/n,cy=y+h+.03,cz=z-.05;
   box(.22,.18,.24,'#dedaca',cx,cy,cz,L.towers);fan(cx,cy+.18,cz,.08,L.towers);
   for(let j=0;j<5;j++){const p=new T.Mesh(new T.SphereGeometry(.09,14,10),new T.MeshLambertMaterial({color:'#fff',transparent:true,emissive:'#777',depthWrite:false}));p.userData={x:cx,z:cz,y:cy+.24,ph:j/5+i*.17+x};body.add(p);L.puffs.push(p)}
   box(.24,.05,.28,'#2f6f7a',cx,cy+.03,cz,L.dry);box(.03,.03,.28,'#c8452d',cx-.14,cy,cz,L.dry);fan(cx,cy+.08,cz,.09,L.dry)}
 }
 lk.extra(1);
 for(let i=0;i<2;i++){const p=box(.15,.015,.11,'#1b4f86',-.4+i*.185,.07,.56);p.rotation.x=.45}
 if(key!=='Johor')for(let i=0;i<4;i++){const z=-.42+i*.26,x=-.82;box(.2,.12,.2,i%2?'#f3e3c3':'#fff8e6',x,0,z);const r=new T.Mesh(new T.ConeGeometry(.17,.11,4),mat('#c8452d'));r.rotation.y=Math.PI/4;r.position.set(x,.175,z);r.castShadow=true;body.add(r)}
 const top=new T.Vector3(-.62,.66,-.62),py=new T.Mesh(new T.CylinderGeometry(.012,.06,.72,4),mat('#5d5844'));py.position.set(top.x,.36,top.z);py.castShadow=true;body.add(py);box(.26,.02,.02,'#5d5844',top.x,.65,top.z);box(.18,.02,.02,'#5d5844',top.x,.53,top.z);
 const mid=top.clone().lerp(roof,.5);mid.y-=.12;const c=new T.QuadraticBezierCurve3(top,mid,roof);L.wire=new T.Mesh(new T.TubeGeometry(c,16,.007,5),mat('#141410'));body.add(L.wire);
 for(let i=0;i<3;i++){const p=new T.Mesh(new T.SphereGeometry(.03,10,8),basic('#e8401c'));p.userData={c,ph:i/3};body.add(p);L.sparks.push(p)}
 return L;
}
const S=.36,JH=lands.Johor,J=(x,y,z,up=.2)=>new T.Vector3(JH.x+x*S,D+up+y*S,JH.z+z*S);
for(const k in lands){const l=lands[k],q=sites[k]=makeSite(k,{});const s=k==='Johor'?S:Math.max(.1,Math.min(.5,l.r*.95));q.scale=s;q.site.scale.setScalar(s);q.site.position.set(l.x,D,l.z);scene.add(q.site);q.dry.visible=false}
const jo=sites.Johor;

// inside the Johor halls: racks, then coolant pipes
const racks=new T.Group,pipes=new T.Group,leds=[],flow=[];jo.body.add(racks,pipes);
for(const cx of[-.08,.6])for(let r=0;r<4;r++)for(let i=0;i<5;i++){
 const x=cx-.2+i*.1,z=-.255+r*.17,b=new T.Mesh(new T.BoxGeometry(.085,.26,.07),mat('#23241f'));b.position.set(x,.16,z);b.castShadow=true;racks.add(b);
 for(let j=0;j<5;j++){const l=new T.Mesh(new T.BoxGeometry(.055,.014,.004),basic('#6db9f2'));l.position.set(x,.07+j*.045,z+.037);racks.add(l);leds.push(l)}
 for(const e of[-.02,.02]){const l=new T.Mesh(new T.BoxGeometry(.018,.004,.05),basic('#ffd23f'));l.position.set(x+e,.292,z);racks.add(l);leds.push(l)}
}
for(const cx of[-.08,.6])for(let r=0;r<4;r++)for(const[o,col]of[[-.02,'#2f9be0'],[.025,'#e8401c']]){
 const c=new T.LineCurve3(new T.Vector3(cx-.25,.325,-.255+r*.17+o),new T.Vector3(cx+.25,.325,-.255+r*.17+o)),m=new T.Mesh(new T.TubeGeometry(c,2,.013,8),mat(col,{emissive:col,emissiveIntensity:.35}));m.userData.x0=cx-.25;pipes.add(m);
 for(let i=0;i<4;i++){const p=new T.Mesh(new T.SphereGeometry(.019,8,6),basic('#ffffff'));p.userData={c,ph:i/4,rev:o>0};pipes.add(p);flow.push(p)}
}

// the street in front, seen first
const street=new T.Group;jo.site.add(street);
{const b=(w,h,d,c,x,y,z,p=street)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 b(2.7,.012,.24,'#3f413b',.1,0,1.3);for(let i=0;i<13;i++)b(.09,.003,.012,'#f1ecdc',-1.12+i*.205,.012,1.3);b(2.7,.02,.06,'#cfcab8',.1,0,1.14);
 const tri=new T.Shape([new T.Vector2(-.1,0),new T.Vector2(.1,0),new T.Vector2(0,.055)]),rg=new T.ExtrudeGeometry(tri,{depth:.15,bevelEnabled:false});rg.rotateY(Math.PI/2);
 for(let i=0;i<14;i++){const x=-.95+i*.15,w=['#fff8e6','#f3e3c3','#e9efe6','#fff8e6'][i%4];b(.148,.095,.15,w,x+.075,0,1.0);const r=new T.Mesh(rg,mat(i%2?'#c8452d':'#b83c26'));r.position.set(x,.095,1.0);r.castShadow=true;street.add(r);
  b(.03,.055,.006,'#5a2d1a',x+.045,.002,1.076);b(.09,.008,.05,'#b83c26',x+.075,.066,1.095);const wn=new T.Mesh(new T.BoxGeometry(.04,.03,.006),basic('#ffd97a'));wn.position.set(x+.105,.04,1.076);street.add(wn)}
 for(const x of[-1.15,1.22,1.32]){b(.02,.06,.02,'#6b4a2b',x,0,1.08);const c=new T.Mesh(new T.ConeGeometry(.06,.17,8),mat('#2f7a45',{flatShading:true}));c.position.set(x,.13,1.08);c.castShadow=true;street.add(c)}
 for(const x of[-.7,-.1,.5,1.1]){b(.007,.15,.007,'#3f413b',x,0,1.175);b(.007,.007,.05,'#3f413b',x,.147,1.195)}
}
const cars=[['#0f62a8',.14,1.25,1],['#c8452d',-.8,1.355,-1],['#ffffff',.9,1.25,1]].map(([c,x,z,d])=>{const g=new T.Group;for(const[w,h,y,o]of[[.1,.022,.01,0],[.055,.02,.032,-.004]]){const m=new T.Mesh(new T.BoxGeometry(w,h,.045),mat(y>.02?'#141410':c));m.position.set(o*d,y+h/2,0);m.castShadow=true;g.add(m)}g.position.set(x,.012,z);street.add(g);return{g,x,d}});

// 1,000 small houses stand for every home in Johor
const N=1000,homesI=[],hb=new T.InstancedMesh(new T.BoxGeometry(1,.6,1),new T.MeshLambertMaterial,N),hr=new T.InstancedMesh(new T.ConeGeometry(.85,.6,4).rotateY(Math.PI/4),new T.MeshLambertMaterial,N);
{const p=[];const step=.0252;for(let a=102.4;a<104.4;a+=step)for(let b=1.2;b<2.9;b+=step){const x=a+(rnd(a*91+b*37)-.5)*step*.5,y=b+(rnd(a*17+b*71)-.5)*step*.5,lx=(x-JH.x)/S,lz=(-y-JH.z)/S;
  if(lx>-1.32&&lx<1.5&&lz>-.98&&lz<1.5||![[.018,0],[-.018,0],[0,.018],[0,-.018]].every(([i,j])=>inside(x+i,y+j,JH.polys)))continue;p.push([x,-y,Math.hypot(lx,lz)])}
 p.sort((a,b)=>rnd(a[0]*999+a[1])-rnd(b[0]*999+b[1]));window.HOUSES=p.length;if(p.length<N)throw Error('too few houses');homesI.push(...p.slice(0,N).sort((a,b)=>a[2]-b[2]));hb.castShadow=hr.castShadow=true;hb.count=hr.count=homesI.length;scene.add(hb,hr);hb.frustumCulled=hr.frustumCulled=false}
// trees on the other states
{const p=[];for(const k in lands){if(k==='Johor')continue;const l=lands[k],e=l.at[0]>108?-3.4:0,xs=l.polys[0][0];for(let i=0,n=Math.round(l.r*l.r*330)+6;i<n;i++){const a=l.at[0]+(rnd(i*3.1+l.r*77)-.5)*l.r*5,b=l.at[1]+(rnd(i*7.7+l.r*31)-.5)*l.r*4;if(Math.hypot(a-l.at[0],b-l.at[1])<sites[k].scale*1.35||!inside(a,b,l.polys))continue;p.push([a+e,-b,.6+rnd(i)*.7])}}
 const m=new T.InstancedMesh(new T.ConeGeometry(.045,.13,6),mat('#3d7d4b',{flatShading:true}),p.length),o=new T.Object3D;p.forEach(([x,z,s],i)=>{o.position.set(x,D+.06*s,z);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=true;scene.add(m)}

// two Olympic pools, long side 50 m, short side 25 m
const pools=[0,1].map(i=>{const g=new T.Group;g.position.set(1.56,0,.06+i*.44);g.scale.setScalar(.86);jo.site.add(g);const b=(w,h,d,c,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
 b(.84,.012,.44,'#dcd9cb',0,0,0);for(const z of[-.2,.2])b(.8,.17,.02,'#ffffff',0,0,z);for(const x of[-.39,.39])b(.02,.17,.4,'#ffffff',x,0,0);b(.76,.004,.38,'#bfe0ee',0,.012,0);
 const w=new T.Mesh(new T.BoxGeometry(.76,1,.38,38,1,19),new T.MeshPhongMaterial({color:'#1f86cf',transparent:true,opacity:.93,shininess:90,specular:'#ffffff',flatShading:true}));w.receiveShadow=true;g.add(w);
 const lanes=[];for(let j=1;j<8;j++)lanes.push(b(.76,.004,.006,j%2?'#ffffff':'#c8452d',0,0,-.19+j*.0475));return{g,w,lanes,base:w.geometry.attributes.position.array.slice()}});
const pipeC=new T.CatmullRomCurve3([new T.Vector3(1.24,.05,.06),new T.Vector3(1.16,.05,.05),new T.Vector3(1.1,.05,.02),new T.Vector3(.9,.05,0)]),pipe=new T.Mesh(new T.TubeGeometry(pipeC,30,.022,8),mat('#0f62a8'));jo.body.add(pipe);

// 100 to 200 people
const people=[];{const body=new T.CylinderGeometry(.012,.022,.06,8),head=new T.SphereGeometry(.015,10,8);for(let i=0;i<200;i++){const g=new T.Group,c=i<100?'#141410':'#b9ad84';for(const[a,y]of[[body,.03],[head,.072]]){const m=new T.Mesh(a,mat(c));m.position.y=y;m.castShadow=true;g.add(m)}g.position.set(1.2+(i%10)*.056,0,-.1+Math.floor(i/10)*.058+(i>=100?.09:0));jo.site.add(g);people.push(g)}}

// dust when it breaks through the ground
const dust=Array.from({length:46},(_,i)=>{const m=new T.Mesh(new T.IcosahedronGeometry(.1,1),new T.MeshLambertMaterial({color:'#e8dfc4',transparent:true,flatShading:true,depthWrite:false}));jo.site.add(m);const a=i/46*Math.PI*2;m.userData={x:.3+Math.cos(a)*.75,z:.05+Math.sin(a)*.6,a,s:.6+rnd(i)*.9};return m});

// light through the day
const LOOK={dawn:{a:'#2b7c86',b:'#f6d59a',s:'#ffd092',si:2.1,h:'#fff0d8',g:'#6b8f8c',hi:1.05,w:'#2c7078',n:.25,dir:[-1.1,.75,1.1]},day:{a:'#17535b',b:'#8fc3c2',s:'#fff4d6',si:1.75,h:'#ffffff',g:'#8fb3b0',hi:1.45,w:'#17535b',n:0,dir:[-.7,1.3,.55]},
 grey:{a:'#3e5356',b:'#8d9b99',s:'#e4e7e2',si:1.0,h:'#dfe6e4',g:'#6d7f7e',hi:1.05,w:'#2b4a4e',n:.15,dir:[-.8,1.1,.4]},night:{a:'#07191d',b:'#2a4a4c',s:'#ffd9a8',si:.5,h:'#c4a98a',g:'#12282b',hi:.5,w:'#0f3b44',n:1,dir:[.8,1.0,.3]}};
const cA=new T.Color,cB=new T.Color,mix=(a,b,k)=>cA.set(a).lerp(cB.set(b),k);
const LK=[[0,'dawn'],[C.map-.6,'dawn'],[C.map+1.6,'day'],[C.worry-.6,'day'],[C.worry+1.2,'grey'],[C.design-.2,'grey'],[C.liquid+.6,'day'],[C.states-.4,'day'],[C.states+1.2,'night'],[C.tap-.4,'night'],[C.tap+1.3,'day'],[999,'day']];

// camera: [time, looking at, distance, pitch, yaw, lens]
const at=(k,y=.2)=>new T.Vector3(lands[k].x,D+y*sites[k].scale,lands[k].z),KM=new T.Vector3(109.1,0,-3.55);
const K=[
 [0,J(.02,.36,.9,0),2.35,.05,.16,8.4],[C.q+2.3,J(.08,.4,.8,0),2.3,.055,.08,8.8],[C.q+4.2,J(.15,.43,.6,0),2.5,.075,-.04,11],
 [C.q+5.2,J(.4,.2,.3,0),7,.5,-.05,28],
 [C.map+1.2,KM,21.6,1.0,0,30],[C.johor-1.2,KM.clone().add(new T.Vector3(-.5,0,.1)),20.8,1.0,.03,30],
 [C.johor+.2,J(-.3,0,.3),8,.95,.06,30],
 [C.johor+1.5,J(-.8,0,.35),2.95,.86,.1,30],[C.homes+1.2,J(-.95,0,.35),3.05,.9,-.06,30],[C.water-.6,J(-.9,0,.35),2.9,.84,-.2,30],
 [C.water+1.5,J(1.35,.05,.42),1.35,.72,.24,30],[C.worry-.4,J(1.28,.05,.4),1.25,.68,.12,30],
 [C.worry+1.6,J(.12,.42,0),1.15,.2,-.42,30],[C.design-.3,J(.18,.46,0),1.05,.17,-.28,30],
 [C.liquid+.9,J(.2,.25,.0),.98,.95,.16,30],[C.liquid+2.6,J(.3,.24,.02),.78,.88,-.08,30],[C.still-.5,J(.75,.1,.25),1.7,.74,-.1,30],
 [C.jobs-.6,J(1.05,.1,.3),1.55,.68,.1,30],[C.jobs+.9,J(1.4,.05,.45),1.15,.62,.24,30],[C.states-.5,J(1.3,.1,.35),1.2,.6,.12,30],
 [C.states+.75,new T.Vector3(102.4,.1,-2.7),4.6,.95,0,30],
 [C.selangor+.35,at('Selangor and KL',.7),1.45,.36,-.32,30],[C.selangor+1.05,at('Selangor and KL',.7),1.32,.34,-.12,30],
 [C.melaka+.4,at('Melaka',.35),.8,.5,-.55,30],[C.melaka+1.05,at('Melaka',.35),.72,.46,-.38,30],
 [C.sarawak-.05,new T.Vector3(107.2,0,-2.4),6.5,.62,-.1,30],
 [C.sarawak+.45,at('Sarawak',.2),1.75,.42,-.3,30],[C.sarawak+1.15,at('Sarawak',.2),1.6,.4,-.1,30],
 [C.sabah-.05,new T.Vector3(111.8,.1,-3.6),4.4,.6,0,30],
 [C.sabah+.45,at('Sabah',.45),1.9,.38,.1,30],[C.sabah+1.2,at('Sabah',.45),1.8,.36,.28,30],
 [C.guide+.7,new T.Vector3(112.4,0,-4.6),8,.62,.1,30],
 [C.guide+1.8,KM.clone().add(new T.Vector3(0,0,-.75)),22.5,.86,-.05,30],[C.end,KM.clone().add(new T.Vector3(0,0,-.75)),21.4,.94,.03,30]].map(k=>[k[0],k[1].x,k[1].y,k[1].z,Math.log(k[2]),k[3],k[4],Math.log(k[5])]);
// monotone cubic between keys, so the camera never stops dead or overshoots
const slope=K.map((_,i)=>K[0].map((_,c)=>{if(!c||!i||i===K.length-1)return 0;const a=(K[i][c]-K[i-1][c])/(K[i][0]-K[i-1][0]),b=(K[i+1][c]-K[i][c])/(K[i+1][0]-K[i][0]);return a*b<=0?0:2*a*b/(a+b)}));
function camera(t){let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const h=K[i+1][0]-K[i][0],u=cl((t-K[i][0])/h),u2=u*u,u3=u2*u;return K[0].map((_,c)=>(2*u3-3*u2+1)*K[i][c]+(u3-2*u2+u)*h*slope[i][c]+(-2*u3+3*u2)*K[i+1][c]+(u3-u2)*h*slope[i+1][c])}

const M=mw=>calc({mw,full:70,state:'Johor',...BASIC}),A=M(100),B=calc({mw:100,full:70,state:'Johor',...BETTER});
const BOOM=C.q+2.5,o3=new T.Object3D,col=new T.Color;
const riseAt={Johor:BOOM};
{const w=(k,t)=>riseAt[k]=t;w('Selangor and KL',C.selangor-.15);w('Negeri Sembilan',C.melaka+1.15);w('Melaka',C.melaka-.05);w('Pahang',C.melaka+.7);w('Terengganu',C.melaka+.95);w('Kelantan',C.melaka+1.1);w('Sarawak',C.sarawak+.0);w('Labuan',C.sabah-.35);w('Sabah',C.sabah+.0);w('Perak',C.guide+.1);w('Penang',C.guide+.3);w('Kedah',C.guide+.45);w('Perlis',C.guide+.6)}

function seek(t){
 // light
 let i=0;while(t>=LK[i+1][0])i++;const a=LOOK[LK[i][1]],b=LOOK[LK[i+1][1]],k=eio(seg(t,LK[i][0],LK[i+1][0]-LK[i][0]));
 sky.material.uniforms.a.value.copy(mix(a.a,b.a,k));sky.material.uniforms.b.value.copy(mix(a.b,b.b,k));scene.fog.color.copy(cA);sun.color.copy(mix(a.s,b.s,k));sun.intensity=lerp(a.si,b.si,k);hemi.color.copy(mix(a.h,b.h,k));hemi.groundColor.copy(mix(a.g,b.g,k));hemi.intensity=lerp(a.hi,b.hi,k);seaM.color.copy(mix(a.w,b.w,k));far.material.color.copy(cA);const night=lerp(a.n,b.n,k);
 // camera
 const[,x,y,z,ld,p,yaw,lf]=camera(t),d=Math.exp(ld),sh=t>BOOM?.007*Math.exp(-(t-BOOM)*2.2)*d*.35:0;cam.fov=Math.exp(lf);
 cam.position.set(x+Math.sin(yaw)*Math.cos(p)*d+Math.sin(t*61)*sh,y+Math.sin(p)*d+Math.sin(t*73)*sh,z+Math.cos(yaw)*Math.cos(p)*d);cam.lookAt(x+Math.sin(t*61)*sh,y+Math.sin(t*73)*sh,z);cam.near=Math.max(.02,d*.05);cam.updateProjectionMatrix();scene.fog.near=Math.max(6,d*1.6);scene.fog.far=Math.max(40,d*5);
 const r=cl(d*Math.tan(cam.fov*Math.PI/360)*2.6,.35,13),dir=a.dir.map((v,j)=>lerp(v,b.dir[j],k));sun.target.position.set(x,y,z);sun.position.set(x+dir[0]*r*1.6,y+dir[1]*r*1.6,z+dir[2]*r*1.6);const sc=sun.shadow.camera;sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.near=.01;sc.far=r*5;sc.updateProjectionMatrix();sun.shadow.normalBias=r*.0045;
 // sea
 {const g=sea.geometry.attributes.position,q=g.array;for(let j=0;j<q.length;j+=3){const u=q[j],v=q[j+1];q[j+2]=.018*Math.sin(u*2.1+t*1.3)+.014*Math.sin(v*3.3-t*1.7+u)+.01*Math.sin((u+v)*5.2+t*2.3)-.03}g.needsUpdate=true}
 // states rise, and the picked one turns yellow
 for(const n in lands){const l=lands[n],q=sites[n],on=n==='Johor'?seg(t,C.johor-.1,.6):seg(t,riseAt[n]-.25,.5),wob=n!=='Johor'&&t>C.map-.5&&t<C.johor?.1*Math.sin(Math.PI*seg(t,C.map+.6+(l.x-99.5)*.17,.7)):0;
  l.g.position.y=back(on)*(n==='Johor'?.2-.11*eio(seg(t,C.states+.6,.8)):.09)+wob;l.top.color.copy(mix('#f1ecdc','#ffd23f',on));l.side.color.copy(mix('#b9b196','#b98f14',on));
  const up=n==='Johor'?eo(seg(t,BOOM,1.5)):back(seg(t,riseAt[n],.8));q.site.visible=n==='Johor'||t>riseAt[n]-.05;q.site.position.y=D+l.g.position.y;
  if(!q.site.visible)continue;
  if(n==='Johor'){q.body.position.y=-.95*(1-up);q.site.children[0].visible=t>BOOM-.02}else{q.body.scale.y=Math.max(.001,up);q.site.children[0].scale.setScalar(Math.max(.001,eo(seg(t,riseAt[n]-.1,.4))))}
  for(const f of q.fans)f.rotation.y=t*7;
  for(const s of q.sparks)s.userData.c.getPoint((t/2.2+s.userData.ph)%1,s.position);
  q.lamps.forEach((m,j)=>{const lit=rnd(j+n.length*7+Math.floor(t/.9+j*.37)*13)<lerp(.45,.9,night);m.material.color.copy(lit?mix('#e0b63a','#ffd97a',night):cA.set('#141410'))});
  for(const g of q.glows){g.material.opacity=(.5+.45*cl((d-8)/12))*night*up;g.scale.set(g.userData.w*(1+cl((d-8)/12)*1.3),g.userData.h*(1+cl((d-8)/12)*1.3),1)}
  const steam=n==='Johor'?1-seg(t,C.liquid-.1,.5)+0:1;
  for(const f of q.puffs){const u=f.userData,h=(t/3+u.ph+9)%1;f.visible=steam>0&&up>.9;f.position.set(u.x+h*h*.32,u.y+h*.75,u.z+h*.05);f.scale.setScalar((.4+h*1.7)*steam);f.material.opacity=.8*(1-h)*Math.min(1,h*8)*steam;f.material.emissiveIntensity=1-night*.75}
 }
 // Johor: roof off, liquid in, roof back
 {const open=eio(seg(t,C.liquid-.7,1))-eio(seg(t,C.still-1.6,.9)),swapT=t>C.liquid+1.2;jo.roofs.position.set(0,open*1.15,-open*1.3);jo.roofs.rotation.x=-open*.5;jo.roofs.visible=open<.98;jo.towers.visible=!swapT;jo.dry.visible=swapT;jo.wire.visible=open<.02;for(const s of jo.sparks)s.visible=open<.02;
  racks.visible=pipes.visible=open>.01;leds.forEach((l,j)=>l.material.color.set(rnd(j+Math.floor(t*5+rnd(j)*5)*3)>.35?(j%7>4?'#ffd23f':'#6db9f2'):'#141410'));
  pipes.children.forEach((m,j)=>{if(m.userData.c)return;const g=eo(seg(t,C.liquid+.5+(j%16)*.02,.7));m.scale.x=Math.max(.001,g);m.position.x=m.userData.x0*(1-m.scale.x)});
  for(const f of flow){const u=f.userData;f.visible=t>C.liquid+1.2;const h=(t*.9+u.ph)%1;u.c.getPoint(u.rev?1-h:h,f.position)}}
 for(const c of cars)c.g.position.x=((c.x+1.3+c.d*t*.16+40)%2.6)-1.2;
 // homes
 {const mw=slider(t),n=Math.round(M(mw).homeShare*N),live=t>C.johor+.6&&t<C.water+1.2;hb.visible=hr.visible=live;window.RED=n;
  if(live)homesI.forEach(([hx,hz,dist],j)=>{const g=back(seg(t,C.johor+.9+dist*.28+rnd(j)*.25,.45))*(1-eo(seg(t,C.water-.2+rnd(j)*.3,.4))),red=j<n,q=red?1+.35*Math.exp(-Math.max(0,t-hitAt(j,n))*5):1,s=.0165*g*q;
   o3.scale.set(s,s*q,s);o3.position.set(hx,D+JH.g.position.y+s*q*.3,hz);o3.updateMatrix();hb.setMatrixAt(j,o3.matrix);o3.position.y+=s*q*.6;o3.updateMatrix();hr.setMatrixAt(j,o3.matrix);hb.setColorAt(j,col.set(red?'#ff5a36':'#ffffff'));hr.setColorAt(j,col.set(red?'#c4230a':'#e9dfbd'))});
  if(live)for(const m of[hb,hr]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
 // water
 {const vis=t>C.water-.8&&t<C.jobs+.2,up=back(seg(t,C.water-.5,.8))-eio(seg(t,C.jobs-.8,.8));pools.forEach((q,j)=>{q.g.visible=vis&&up>.01;q.g.position.y=-.2*(1-up);
   const full=eio(seg(t,C.water+.7+j*1.5,1.5+(j?-.6:0)))*cl(A.pools-j),want=cl(B.pools-j),drain=eio(seg(t,C.liquid+3.2,1.5)),lv=Math.max(.0001,lerp(full,want,drain));q.w.visible=lv>.002;q.w.scale.y=lv*.14;q.w.position.y=.014+lv*.07;q.lanes.forEach(l=>{l.position.y=.018+lv*.14;l.visible=lv>.1});
   const g=q.w.geometry.attributes.position,ar=g.array;for(let v=0;v<ar.length;v+=3)if(q.base[v+1]>0)ar[v+1]=q.base[v+1]+(.05*Math.sin(q.base[v]*26+t*4)+.05*Math.sin(q.base[v+2]*31-t*3.1))*.6;g.needsUpdate=true});
  pipe.visible=vis&&up>.6}
 people.forEach((g,j)=>{const k=back(seg(t,C.jobs+.15+(j%100)*.008+(j>=100?.75:0),.35));g.visible=k>.01&&t<C.states+1.5;g.scale.setScalar(Math.max(.001,k)*1.15);g.position.y=.05*Math.max(0,Math.sin(t*6+j*1.7))*Math.exp(-Math.max(0,t-C.jobs-1)*1.4)});
 dust.forEach((m,j)=>{const u=m.userData,h=seg(t,BOOM+rnd(j)*.35,1.7);m.visible=h>0&&h<1;m.position.set(u.x+Math.cos(u.a)*eo(h)*.45,.05+eo(h)*.3*u.s,u.z+Math.sin(u.a)*eo(h)*.35);m.scale.setScalar(u.s*(.4+h*1.8));m.material.opacity=.85*(1-h)});
 street.visible=t<C.johor+.2||true;
 gl.render(scene,cam);cam.updateMatrixWorld();label(t);overlay(t);
}
const names=Object.keys(lands).map(k=>{const e=document.createElement('div');e.className='nm';e.innerHTML=`<span>${k}</span>`;document.getElementById('o').append(e);return{k,e}}),v3=new T.Vector3;
function label(t){for(const{k,e}of names){const l=lands[k],a=C.map+.7+(l.x-99.5)*.06,b=C.guide+1.5+(l.x-99.5)*.05,on=eo(seg(t,a,.3))*(1-seg(t,C.johor-.35,.2))+eo(seg(t,b,.3));e.style.display=on>.01?'block':'none';if(on<=.01)continue;
 v3.set(l.x,D+.05,l.z).project(cam);const west=['Selangor and KL','Penang','Melaka','Perlis','Labuan','Negeri Sembilan'].includes(k);e.style.left=(v3.x+1)*960+'px';e.style.top=(1-v3.y)*540+(t>C.guide?30:0)+'px';e.style.transform=`translate(${{Kelantan:'-60%',Terengganu:'-22%'}[k]||(west?'-96%':'-50%')},${k==='Kelantan'?'-150%':'-50%'})`;e.firstChild.style.clipPath=`inset(0 ${(1-on)*100}% 0 0)`}}
const slider=t=>Math.max(10,lerp(10,100,eio(seg(t,C.homes-.9,2.6))));
function hitAt(j){return C.homes-.9+2.6*cl(j/160)}

// words on screen, in the same white blocks as the map labels
const nf=n=>Math.round(n).toLocaleString('en-MY'),ov=document.getElementById('o'),two=n=>+n.toPrecision(2);
// QR code (level M, 4-module border) for https://adamfaiqfakhri.github.io/data-centre-near-you/?ref=qr (the tag shows scans separately in the visit counts)
const QR='M4 4h7v1h-7zM14 4h3v1h-3zM22 4h3v1h-3zM27 4h1v1h-1zM30 4h7v1h-7zM4 5h1v1h-1zM10 5h1v1h-1zM14 5h4v1h-4zM19 5h1v1h-1zM25 5h2v1h-2zM28 5h1v1h-1zM30 5h1v1h-1zM36 5h1v1h-1zM4 6h1v1h-1zM6 6h3v1h-3zM10 6h1v1h-1zM12 6h4v1h-4zM23 6h1v1h-1zM25 6h3v1h-3zM30 6h1v1h-1zM32 6h3v1h-3zM36 6h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM10 7h1v1h-1zM12 7h1v1h-1zM14 7h3v1h-3zM19 7h4v1h-4zM24 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM30 7h1v1h-1zM32 7h3v1h-3zM36 7h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM10 8h1v1h-1zM12 8h4v1h-4zM17 8h1v1h-1zM20 8h6v1h-6zM27 8h2v1h-2zM30 8h1v1h-1zM32 8h3v1h-3zM36 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM15 9h1v1h-1zM17 9h4v1h-4zM22 9h1v1h-1zM24 9h2v1h-2zM30 9h1v1h-1zM36 9h1v1h-1zM4 10h7v1h-7zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM30 10h7v1h-7zM12 11h2v1h-2zM19 11h1v1h-1zM23 11h4v1h-4zM4 12h1v1h-1zM6 12h5v1h-5zM16 12h4v1h-4zM21 12h4v1h-4zM26 12h1v1h-1zM28 12h1v1h-1zM30 12h5v1h-5zM4 13h1v1h-1zM6 13h4v1h-4zM11 13h1v1h-1zM13 13h1v1h-1zM15 13h1v1h-1zM20 13h5v1h-5zM27 13h1v1h-1zM30 13h2v1h-2zM33 13h2v1h-2zM36 13h1v1h-1zM4 14h1v1h-1zM8 14h1v1h-1zM10 14h1v1h-1zM12 14h1v1h-1zM15 14h2v1h-2zM19 14h3v1h-3zM26 14h1v1h-1zM32 14h1v1h-1zM34 14h2v1h-2zM7 15h1v1h-1zM11 15h2v1h-2zM19 15h2v1h-2zM25 15h1v1h-1zM29 15h2v1h-2zM32 15h5v1h-5zM4 16h1v1h-1zM8 16h4v1h-4zM15 16h2v1h-2zM19 16h5v1h-5zM26 16h4v1h-4zM31 16h3v1h-3zM35 16h2v1h-2zM13 17h1v1h-1zM16 17h2v1h-2zM20 17h2v1h-2zM23 17h2v1h-2zM27 17h1v1h-1zM30 17h1v1h-1zM33 17h4v1h-4zM4 18h1v1h-1zM6 18h1v1h-1zM9 18h3v1h-3zM13 18h4v1h-4zM19 18h3v1h-3zM24 18h2v1h-2zM28 18h3v1h-3zM34 18h2v1h-2zM4 19h1v1h-1zM6 19h4v1h-4zM12 19h2v1h-2zM17 19h1v1h-1zM19 19h2v1h-2zM22 19h1v1h-1zM25 19h6v1h-6zM32 19h3v1h-3zM5 20h1v1h-1zM10 20h1v1h-1zM12 20h2v1h-2zM15 20h1v1h-1zM20 20h2v1h-2zM23 20h1v1h-1zM26 20h1v1h-1zM28 20h2v1h-2zM31 20h2v1h-2zM36 20h1v1h-1zM4 21h2v1h-2zM7 21h1v1h-1zM11 21h3v1h-3zM15 21h3v1h-3zM20 21h8v1h-8zM30 21h2v1h-2zM33 21h2v1h-2zM36 21h1v1h-1zM8 22h1v1h-1zM10 22h4v1h-4zM16 22h2v1h-2zM19 22h1v1h-1zM21 22h1v1h-1zM24 22h3v1h-3zM29 22h1v1h-1zM31 22h2v1h-2zM34 22h1v1h-1zM5 23h1v1h-1zM8 23h2v1h-2zM13 23h1v1h-1zM16 23h4v1h-4zM23 23h1v1h-1zM25 23h2v1h-2zM28 23h2v1h-2zM31 23h6v1h-6zM8 24h3v1h-3zM12 24h1v1h-1zM15 24h1v1h-1zM20 24h2v1h-2zM23 24h2v1h-2zM26 24h1v1h-1zM29 24h1v1h-1zM31 24h3v1h-3zM35 24h2v1h-2zM4 25h1v1h-1zM8 25h2v1h-2zM13 25h2v1h-2zM17 25h2v1h-2zM23 25h3v1h-3zM27 25h1v1h-1zM30 25h2v1h-2zM34 25h1v1h-1zM36 25h1v1h-1zM4 26h1v1h-1zM10 26h1v1h-1zM12 26h3v1h-3zM18 26h2v1h-2zM21 26h1v1h-1zM24 26h2v1h-2zM28 26h1v1h-1zM33 26h3v1h-3zM4 27h1v1h-1zM6 27h1v1h-1zM9 27h1v1h-1zM14 27h2v1h-2zM17 27h2v1h-2zM20 27h1v1h-1zM24 27h3v1h-3zM29 27h1v1h-1zM31 27h1v1h-1zM33 27h3v1h-3zM4 28h1v1h-1zM6 28h1v1h-1zM8 28h1v1h-1zM10 28h2v1h-2zM13 28h2v1h-2zM16 28h1v1h-1zM18 28h2v1h-2zM21 28h1v1h-1zM23 28h1v1h-1zM26 28h1v1h-1zM28 28h6v1h-6zM35 28h2v1h-2zM12 29h2v1h-2zM16 29h2v1h-2zM20 29h1v1h-1zM22 29h4v1h-4zM28 29h1v1h-1zM32 29h1v1h-1zM34 29h1v1h-1zM36 29h1v1h-1zM4 30h7v1h-7zM13 30h3v1h-3zM18 30h2v1h-2zM21 30h2v1h-2zM24 30h2v1h-2zM27 30h2v1h-2zM30 30h1v1h-1zM32 30h1v1h-1zM34 30h2v1h-2zM4 31h1v1h-1zM10 31h1v1h-1zM12 31h2v1h-2zM15 31h2v1h-2zM19 31h2v1h-2zM22 31h1v1h-1zM25 31h4v1h-4zM32 31h4v1h-4zM4 32h1v1h-1zM6 32h3v1h-3zM10 32h1v1h-1zM12 32h2v1h-2zM18 32h2v1h-2zM21 32h1v1h-1zM26 32h1v1h-1zM28 32h6v1h-6zM36 32h1v1h-1zM4 33h1v1h-1zM6 33h3v1h-3zM10 33h1v1h-1zM12 33h4v1h-4zM18 33h1v1h-1zM20 33h4v1h-4zM25 33h2v1h-2zM28 33h2v1h-2zM32 33h5v1h-5zM4 34h1v1h-1zM6 34h3v1h-3zM10 34h1v1h-1zM12 34h2v1h-2zM15 34h2v1h-2zM18 34h3v1h-3zM22 34h1v1h-1zM26 34h3v1h-3zM30 34h2v1h-2zM34 34h1v1h-1zM4 35h1v1h-1zM10 35h1v1h-1zM16 35h5v1h-5zM23 35h1v1h-1zM25 35h1v1h-1zM27 35h1v1h-1zM29 35h2v1h-2zM32 35h3v1h-3zM4 36h7v1h-7zM12 36h2v1h-2zM17 36h5v1h-5zM26 36h3v1h-3zM30 36h2v1h-2zM35 36h1v1h-1z';
const W=[
 {id:'q',a:C.q-.1,b:C.map-.5,x:110,y:110,big:92,l:['What if a data centre','opened near you?']},
 {id:'m',a:C.map+.9,b:C.johor-1.1,x:110,y:90,big:64,l:['Pick your state.']},
 {id:'s',a:C.johor+.8,b:C.water-.5,x:110,y:150,html:`<h2>Johor</h2><div class="row"><span id="sz"></span><b id="mw"></b></div><div class="rail"><i id="fl"></i><u id="th"></u></div><strong id="n1"></strong><p id="p1"></p><small>1,000 houses stand for every home in Johor.<br>Estimate: cooling towers, 70% busy.</small>`},
 {id:'w',a:C.water+.5,b:C.worry-.2,x:110,y:150,html:`<strong id="n2"></strong><p>of tap water a day, or <span id="n3"></span> Olympic pools.</p><small>Estimate for 100 MW with cooling towers.</small>`},
 {id:'j',a:C.worry+2.85,b:C.design-.2,x:110,y:760,big:58,l:['Johor no longer approves new sites','that cool with tap water.']},
 {id:'d',a:C.design+.1,b:C.liquid+2.4,x:110,y:110,big:80,l:['Cool the chips with liquid.']},
 {id:'c',a:C.liquid+2.9,b:C.still-.1,x:110,y:110,html:`<strong id="n4"></strong><p>tap water, against cooling towers.</p>`},
 {id:'e',a:C.still+.1,b:C.jobs-.1,x:110,y:110,html:`<strong>${nf(two(B.homes))} homes</strong><p>is still the power it needs, down from ${nf(two(A.homes))}.</p>`},
 {id:'p',a:C.jobs+.2,b:C.states-.3,x:110,y:110,html:`<strong>100 to 200</strong><p>permanent jobs, by the government estimate.</p>`},
 {id:'k1',a:C.states+.1,b:C.selangor-.05,x:110,y:860,big:64,l:['Every state gets its own.']},
 {id:'k2',a:C.selangor+.05,b:C.melaka-.05,x:110,y:860,big:64,l:['Selangor and KL']},{id:'k3',a:C.melaka+.05,b:C.sarawak-.05,x:110,y:860,big:64,l:['Melaka']},{id:'k4',a:C.sarawak+.05,b:C.sabah-.05,x:110,y:860,big:64,l:['Sarawak']},{id:'k5',a:C.sabah+.05,b:C.guide+.1,x:110,y:860,big:64,l:['Sabah']},
 {id:'z',a:C.guide+1.4,b:999,x:110,y:80,big:88,l:['Data centre near you']},{id:'z2',a:C.tap,b:999,x:110,y:196,big:46,yellow:1,l:['Tap your state. Check the numbers.']},
 {id:'qr',a:C.tap-1.6,b:999,x:1440,y:560,cls:'qr',html:`<svg viewBox="0 0 41 41" shape-rendering="crispEdges"><path d="${QR}"/></svg><p>adamfaiqfakhri.github.io<br>/data-centre-near-you/</p>`},
 {id:'z3',a:C.guide+2,b:999,x:110,y:962,fine:1,l:['Made by @adamfaiqfakhri, who supports data centres when they are built well. Not a neutral guide.','The buildings are drawings, not real sites. Figures are estimates, with sources on the page.']}];
for(const w of W){const e=w.e=document.createElement('div');e.className=w.cls||w.html&&'card'||'t'+(w.yellow?' y':'')+(w.fine?' f':'');e.style.cssText=`left:${w.x}px;top:${w.y}px;${w.big?`font-size:${w.big}px`:''}`;e.innerHTML=w.html||w.l.map(x=>`<div><span>${x}</span></div>`).join('');ov.append(e)}
const $=i=>document.getElementById(i);
function overlay(t){
 for(const w of W){const on=t>=w.a&&t<w.b+.3;w.e.style.display=on?'block':'none';if(!on)continue;const out=eo(seg(t,w.b,.28));
  if(w.html){const k=eo(seg(t,w.a,.5));w.e.style.clipPath=`inset(${out*100}% 0 ${(1-k)*100}% 0)`}
  else[...w.e.children].forEach((c,j)=>{const k=eo(seg(t,w.a+j*.16,.5));c.firstChild.style.clipPath=`inset(0 ${(1-k)*100}% 0 ${out*100}%)`})}
 const mw=slider(t),r=M(mw);$('sz').textContent=(mw<30?'Small':mw<80?'Medium':'Large')+' data centre';$('mw').textContent=Math.round(mw/10)*10+' MW';$('fl').style.width=$('th').style.left=(mw-10)/290*100+'%';$('n1').textContent=nf(two(r.homes))+' homes';$('p1').textContent=`would use this much power, ${Math.round(r.homeShare*100)}% of all homes in Johor.`;
 const f=eo(seg(t,C.water+.7,2.2));$('n2').textContent=(A.tap*f).toFixed(1)+' million litres';$('n3').textContent=(A.pools*f).toFixed(1);$('n4').textContent='−'+Math.round((1-B.tap/A.tap)*100*eo(seg(t,C.liquid+3,1.6)))+'%';
}
window.seek=seek;
