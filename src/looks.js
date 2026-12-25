// How the data centre looks in each state. Drawings only, not real buildings.
// blocks: [x, z, width, height, depth, wall colour, trim colour]. extra(k) adds the local scenery.
function looks(T,mat,box,add){
 const solid=c=>mat(c,{flatShading:true});
 const hill=(x,z,r,h,c,n=6)=>{const m=add(new T.Mesh(new T.ConeGeometry(r,h,n),solid(c)));m.position.set(x,h/2,z);m.rotation.y=x*3};
 const tree=(x,z,s=1)=>{box(.03,.07*s,.03,'#6b4a2b',x,0,z);const m=add(new T.Mesh(new T.ConeGeometry(.09*s,.22*s,7),solid('#2f7a45')));m.position.set(x,.17*s,z)};
 const palm=(x,z)=>{const t=add(new T.Mesh(new T.CylinderGeometry(.012,.02,.3,6),mat('#8a6a42')));t.position.set(x,.15,z);for(let i=0;i<5;i++){const l=add(new T.Mesh(new T.ConeGeometry(.03,.2,4),solid('#3c8a4c')));const a=i*1.257;l.position.set(x+Math.cos(a)*.08,.3,z+Math.sin(a)*.08);l.rotation.set(Math.sin(a)*1.9,0,-Math.cos(a)*1.9)}};
 const paddy=(x,z,w,d,c)=>{box(w,.02,d,c,x,0,z);for(let i=1;i<4;i++)box(w,.012,.012,'#e8efb0',x,.02,z-d/2+d*i/4)};
 // An upswept roof seen from the front, w wide, for the front edge of a block.
 const sweep=(x,y,z,w,c)=>{const s=new T.Shape();s.moveTo(-w/2-.1,.3);s.quadraticCurveTo(-w/4,.02,0,.06);s.quadraticCurveTo(w/4,.02,w/2+.1,.3);s.quadraticCurveTo(w/4,-.1,0,-.06);s.quadraticCurveTo(-w/4,-.1,-w/2-.1,.3);const m=add(new T.Mesh(new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),mat(c)));m.position.set(x,y,z)};
 const gable=(x,y,z,w,h,d,c)=>{const s=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]),m=add(new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),mat(c)));m.position.set(x,y,z)};
 const spire=(x,z,h)=>{const m=add(new T.Mesh(new T.CylinderGeometry(.075,.1,h,8),solid('#c3ccd0')));m.position.set(x,h/2,z);const p=add(new T.Mesh(new T.ConeGeometry(.05,.3,8),solid('#e4e9eb')));p.position.set(x,h+.15,z)};
 const W='#ffffff',K='#141410';
 return{
  Johor:{blocks:[[-.08,0,.56,.4,.72,W,K],[.6,0,.56,.4,.72,W,K]],extra(){box(.16,.12,.2,'#6db9f2',.26,.18,.05);palm(1.12,.55);palm(1.12,.2)}},
  'Selangor and KL':{blocks:[[-.06,0,.5,.82,.5,'#eef2f3',K],[.58,.03,.7,.34,.6,W,K]],extra(){spire(.62,-.66,1.15);spire(.9,-.66,1.15);box(.2,.04,.05,'#c3ccd0',.76,.62,-.66)}},
  Penang:{blocks:[[.25,0,1,.58,.56,W,'#0f62a8']],extra(){for(const y of[.2,.39])box(1.02,.03,.58,'#0f62a8',.25,.03+y,0);
   box(1.9,.03,.1,'#6b6f70',.15,.08,.92);for(const x of[-.2,.5]){box(.03,.42,.03,'#e9e6da',x,0,.88);box(.03,.42,.03,'#e9e6da',x,0,.96);for(const s of[-1,1]){const c=box(.3,.008,.008,'#e9e6da',x+s*.13,.24,.92);c.rotation.z=-s*.95}}}},
  Kedah:{blocks:[[.25,-.1,1.35,.3,.5,W,'#2f7a45']],extra(){paddy(-.25,.78,.45,.3,'#8fbf4d');paddy(.23,.78,.45,.3,'#a9cf5c');paddy(.71,.78,.45,.3,'#7fb344')}},
  Perlis:{blocks:[[.3,0,.9,.32,.56,W,'#c9a227']],extra(){hill(-.15,-.72,.28,.6,'#8f9a86',5);hill(.2,-.8,.2,.42,'#7d8a74',5);paddy(0,.78,.75,.3,'#a9cf5c')}},
  Perak:{blocks:[[.25,-.1,1.15,.36,.42,W,K],[-.12,.32,.42,.36,.4,W,K]],extra(){hill(-.2,-.75,.24,.85,'#93a08a',7);hill(.2,-.82,.3,1.05,'#7f8e76',7);hill(.68,-.76,.24,.7,'#93a08a',7);tree(.95,.5);tree(.75,.62,.8)}},
  'Negeri Sembilan':{blocks:[[.25,0,1.15,.36,.6,'#f6ead2','#5a2d1a']],extra(k){sweep(.25,.46,.28,1.15*k,'#5a2d1a');for(const x of[-.2,.1,.4,.7])box(.04,.36,.04,'#5a2d1a',.25+(x-.25)*k,.03,.38)}},
  Melaka:{blocks:[[.25,0,1.1,.4,.58,'#b5382a','#f6ead2']],extra(){box(.2,.72,.2,'#b5382a',-.1,.03,.42);gable(-.1,.75,.31,.26,.14,.22,'#7c2219');const c=add(new T.Mesh(new T.CylinderGeometry(.06,.06,.02,18),mat('#ffffff')));c.rotation.x=Math.PI/2;c.position.set(-.1,.62,.53)}},
  Pahang:{blocks:[[.25,.12,1.2,.24,.42,W,'#2f7a45'],[.25,-.24,.8,.46,.34,W,'#2f7a45']],extra(){hill(-.25,-.8,.36,.55,'#3d7d4b',7);hill(.3,-.88,.42,.7,'#2f6b3f',7);hill(.85,-.8,.34,.5,'#3d7d4b',7);for(const x of[-.35,-.15,.85,1.05])tree(x,.7)}},
  Kelantan:{blocks:[[.25,0,1.1,.34,.6,'#f3e3c3','#7a4a24']],extra(){gable(.25,.4,.26,.62,.22,.16,'#a65a2a');gable(.25,.55,.27,.36,.2,.13,'#7a4a24');palm(-.32,.62);palm(1,.62)}},
  Terengganu:{blocks:[[.3,0,1,.36,.56,W,'#1c8a94']],extra(){const m=add(new T.Mesh(new T.CylinderGeometry(.28,.28,.36,24),mat('#cdeef0')));m.position.set(-.18,.21,.02);box(1.9,.015,.3,'#ecd9a0',.15,0,.85);palm(-.4,.72);palm(.3,.8);palm(.9,.72)}},
  Sabah:{blocks:[[.25,0,1.15,.38,.58,W,'#33566b']],extra(){hill(.1,-.85,.5,.95,'#5f6d72',5);hill(.45,-.85,.42,1.2,'#74838a',5);hill(.8,-.82,.36,.8,'#5f6d72',5);tree(-.35,.65);tree(1.05,.65)}},
  Sarawak:{blocks:[[.25,0,1.5,.28,.46,'#c99a5b','#5b3a1c',.14]],extra(k){for(let i=0;i<9;i++)for(const z of[-.18,.18])box(.03,.14,.03,'#5b3a1c',.25+(i/8-.5)*1.4*k,.03,z);for(const[x,z]of[[-.3,-.6],[0,-.7],[.35,-.62],[.7,-.7],[1,-.6]])tree(x,z,1.25)}},
  Labuan:{blocks:[[.25,-.08,1,.36,.54,W,'#0f3f46']],extra(){[['#c8452d',0,0],['#0f62a8',.24,0],['#ffd23f',.48,0],['#2f7a45',.12,1],['#c8452d',.36,1]].forEach(([c,x,y])=>box(.22,.1,.12,c,0+x,.03+y*.1,.68));box(.05,.6,.05,'#e08a1e',.95,0,.6);box(.55,.04,.04,'#e08a1e',.75,.56,.6)}}
 };
}
