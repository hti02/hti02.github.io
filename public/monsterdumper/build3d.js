/* Scroll-driven assembly: the real CNC sheet (39 nested pieces) lifts apart and becomes the real CAD truck (111 parts). */
(function(){
const realImg=document.getElementById('realTruck'), glow=document.getElementById('realGlow');
const stage=document.querySelector('#build .stage'), cv=document.getElementById('cv'), build=document.getElementById('build');
const steps=[...document.querySelectorAll('.step')], ticks=[...document.querySelectorAll('.meter i')], pct=document.getElementById('pct');
const CUT=[0,.13,.33,.56,.80];
const MAP={B1:['B1'],B2:['B2'],B3:['B3'],B4:['B4'],C1:['C1 tray'],C14:['C14 deck tab L','C14 deck tab R'],D1:['P16a middle deck'],D3:['P16c front deck'],D7:['P16d upper deck'],
 P13:['P13 actuator base'],P30:['P30 bull bar'],P4:['P4 rear plate'],P5:['P5 front plate'],P6:['P6 skid'],P7L:['P7 tower L','P7 tower L'],P7R:['P7 tower R','P7 tower R'],
 P8L:['P8 shock tower L','P8 shock tower L'],P8R:['P8 shock tower R','P8 shock tower R'],W1:['LR arm','LR arm','RR arm','RR arm'],W2:['LF arm','LF arm','RF arm','RF arm'],
 W3:['LF pod disc','LF pod disc','LR pod disc','LR pod disc','RF pod disc','RF pod disc','RR pod disc','RR pod disc']};
const SQUASH={C1:['x',.42],P30:['x',.46]};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, out=t=>1-Math.pow(1-t,3);
const seg=(p,a,b)=>clamp((p-a)/(b-a));
function progress(){const r=build.getBoundingClientRect(); return clamp(-r.top/(r.height-innerHeight))}
function hud(p){let s=0; CUT.forEach((c,i)=>{if(p>=c) s=i}); steps.forEach((e,i)=>e.classList.toggle('on',i===s)); ticks.forEach((e,i)=>e.classList.toggle('on',i<=s)); pct.textContent=Math.round(p*100)+'% built'}
function fallback(){cv.style.display='none'; stage.style.background='#0a0908 url(img/plan.webp) center/contain no-repeat'; addEventListener('scroll',()=>hud(progress()),{passive:true}); hud(progress())}
if(!window.THREE){fallback(); return}
let renderer; try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false})}catch(e){fallback(); return}
renderer.setClearColor(0x0a0908,1); renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene(); scene.fog=new THREE.Fog(0x0a0908,1500,3200);
const cam=new THREE.PerspectiveCamera(32,1,10,6000);
scene.add(new THREE.HemisphereLight(0xffffff,0x3a2a1c,.55));
const key=new THREE.DirectionalLight(0xffffff,1.5); key.position.set(500,700,800); scene.add(key);
const rim=new THREE.DirectionalLight(0xff7a22,1.4); rim.position.set(-700,250,-600); scene.add(rim);
// studio environment for reflections
const ec=document.createElement('canvas'); ec.width=1024; ec.height=512; const eg=ec.getContext('2d');
let g0=eg.createLinearGradient(0,0,0,512); g0.addColorStop(0,'#3b3d42'); g0.addColorStop(.42,'#101012'); g0.addColorStop(.5,'#050505'); g0.addColorStop(1,'#1a140f'); eg.fillStyle=g0; eg.fillRect(0,0,1024,512);
function box(x,y,w,h,c,b){eg.save(); eg.filter='blur('+b+'px)'; eg.fillStyle=c; eg.fillRect(x,y,w,h); eg.restore()}
box(0,0,1024,70,'#ffffff',18); box(120,150,150,90,'#ffffff',14); box(560,120,240,120,'#eef2ff',16); box(860,170,110,80,'#ffb070',14); box(340,190,90,60,'#ff7a22',12);
const pm=new THREE.PMREMGenerator(renderer), et=new THREE.CanvasTexture(ec); et.mapping=THREE.EquirectangularReflectionMapping; scene.environment=pm.fromEquirectangular(et).texture;
// brushed-steel grain
const bc=document.createElement('canvas'); bc.width=bc.height=512; const bg2=bc.getContext('2d'); bg2.fillStyle='#8a8a8a'; bg2.fillRect(0,0,512,512);
for(let i=0;i<5200;i++){const y=Math.random()*512, x=Math.random()*512, w=30+Math.random()*260, v=90+Math.random()*90|0; bg2.fillStyle='rgba('+v+','+v+','+v+','+(.10+Math.random()*.22)+')'; bg2.fillRect(x,y,w,1); if(x+w>512) bg2.fillRect(x-512,y,w,1)}
for(let i=0;i<60;i++){const x=Math.random()*512,y=Math.random()*512,r=6+Math.random()*26, gg=bg2.createRadialGradient(x,y,0,x,y,r); gg.addColorStop(0,'rgba(60,60,60,.25)'); gg.addColorStop(1,'rgba(60,60,60,0)'); bg2.fillStyle=gg; bg2.fillRect(x-r,y-r,2*r,2*r)}
const grain=new THREE.CanvasTexture(bc); grain.wrapS=grain.wrapT=THREE.RepeatWrapping; grain.repeat.set(1/110,1/110); grain.anisotropy=8;
const TX=-215, SY=-58;                          // truck centre offset, sheet height
const truck=new THREE.Group(); truck.position.set(TX,0,0); scene.add(truck);
// soft contact shadow
const sc=document.createElement('canvas'); sc.width=sc.height=256; const sg=sc.getContext('2d'), gr=sg.createRadialGradient(128,128,10,128,128,128);
gr.addColorStop(0,'rgba(0,0,0,.85)'); gr.addColorStop(1,'rgba(0,0,0,0)'); sg.fillStyle=gr; sg.fillRect(0,0,256,256);
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(760,520),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,opacity:0,depthWrite:false}));
shadow.rotation.x=-Math.PI/2; shadow.position.y=-61; scene.add(shadow);
const floor=new THREE.GridHelper(2400,48,0x3a2a1a,0x1c1814); floor.position.y=-62; floor.material.transparent=true; floor.material.opacity=0; scene.add(floor);

const real={}, drops=[], flats=[], leds=[]; let sheetMesh, lines, ready=false;
const steelMat=()=>new THREE.MeshStandardMaterial({color:new THREE.Color(0xc9cdd2).convertSRGBToLinear(),metalness:1,roughness:.62,roughnessMap:grain,bumpMap:grain,bumpScale:.35,envMapIntensity:1.25,side:THREE.DoubleSide});

Promise.all([fetch('truck.json').then(r=>r.json()),fetch('sheet.json').then(r=>r.json())]).then(([tj,sheet])=>{
  const man=tj.parts, raw=atob(tj.mesh), u8=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) u8[i]=raw.charCodeAt(i); const bin=u8.buffer;
  // --- real CAD parts
  man.forEach((m,i)=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bin,m.vo,m.vn*3),3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin,m.io,m.tn*3),1)); g.computeVertexNormals();
    {const P=g.attributes.position.array, U=new Float32Array(m.vn*2); for(let k=0;k<m.vn;k++){U[2*k]=P[3*k]+P[3*k+2]*.37; U[2*k+1]=P[3*k+1]+P[3*k+2]*.93} g.setAttribute('uv',new THREE.BufferAttribute(U,2))}
    const grp=+m.g[0], steel=(grp===1&&!/standoff/.test(m.n))||/ arm$|pod disc|bull bar/.test(m.n);
    let col=m.c?new THREE.Color(m.c[0],m.c[1],m.c[2]):new THREE.Color(.5,.5,.5);
    const mat=steel?steelMat():new THREE.MeshStandardMaterial({color:col,metalness:/motor|shock|hex|bolt|eye/.test(m.n)?.5:.08,roughness:/tyre/.test(m.n)?.9:.55,side:THREE.DoubleSide,transparent:true});
    if(/Bed/.test(m.n)) mat.color.set(0xff5a08); if(/tyre/.test(m.n)) mat.color.set(0x0e0e0e); if(/cab/.test(m.n)) mat.color.set(0x141416); if(/shock$/.test(m.n)) mat.color.set(0xf2c200); if(/motor$/.test(m.n)) mat.color.set(0xc4c7cb); if(/hex/.test(m.n)) mat.color.set(0x8d9298); if(!steel&&/Bed|tyre|cab|shock$|motor$|hex/.test(m.n)) mat.color.convertSRGBToLinear(); if(!steel){mat.envMapIntensity=.5; if(/motor$|hex|bolt|eye|spacer/.test(m.n)){mat.metalness=.95; mat.roughness=.4}}
    const mesh=new THREE.Mesh(g,mat); mesh.visible=false; truck.add(mesh); m.mesh=mesh; m.steel=steel;
    if(steel){(real[m.n]=real[m.n]||[]).push(m)}
    else{
      const side=m.cen[2]>0?1:-1; let off,a,b;
      if(grp===2){const k=/motor/.test(m.n)?0:/spacer|doubler/.test(m.n)?1:/hex|bolt/.test(m.n)?2:/shock/.test(m.n)?3:4; off=[0,k===3?160:20,side*(200+k*40)]; a=.53+k*.035; b=a+.09}
      else if(grp===5||grp===1){off=[0,260,0]; a=.68+(i%9)*.008; b=a+.08}
      else if(grp===3){off=[-120,300,0]; a=.74; b=.84}
      else if(grp===4){off=[160,280,0]; a=.77; b=.86}
      else {off=[0,0,0]; a=.84+(i%11)*.003; b=a+.02; mat.emissive=col.clone(); mat.emissiveIntensity=0; leds.push(mat)}
      drops.push({mesh,off,a,b,led:grp===6});
    }
  });
  // --- the sheet and its 39 pieces
  const used={}, n=sheet.parts.length, pts=a=>a.map(p=>new THREE.Vector2(p[0],p[1]));
  const skel=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(1000,0),new THREE.Vector2(1000,480),new THREE.Vector2(0,480)]);
  const lp=[];
  sheet.parts.sort((a,b)=>(a.n==='C1'?-1:b.n==='C1'?1:a.c[0]-b.c[0]));
  sheet.parts.forEach((p,i)=>{
    const sh=new THREE.Shape(pts(p.o)); p.h.forEach(h=>sh.holes.push(new THREE.Path(pts(h)))); skel.holes.push(new THREE.Path(pts(p.o)));
    const g=new THREE.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:false,curveSegments:1}); g.translate(-p.c[0],-p.c[1],-.75);
    const mesh=new THREE.Mesh(g,steelMat()); scene.add(mesh);
    const home=new THREE.Vector3(p.c[0]-500,SY,-(p.c[1]-240)), qH=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
    const k=used[p.n]=(used[p.n]||0), names=MAP[p.n]||[]; used[p.n]++;
    const t=(real[names[k%Math.max(1,names.length)]]||[])[0];
    let pos=home.clone(), qT=qH.clone();
    if(t){
      pos=new THREE.Vector3(t.cen[0]+TX,t.cen[1],t.cen[2]);
      let w1=new THREE.Vector3(...t.ax[0]), w2=new THREE.Vector3(...t.ax[1]), w3;
      if(t.ext[2]>6){w3=new THREE.Vector3(0,1,0); w2=new THREE.Vector3().crossVectors(w3,w1).normalize(); w1=new THREE.Vector3().crossVectors(w2,w3)}
      else w3=new THREE.Vector3().crossVectors(w1,w2);
      const W=new THREE.Matrix4().makeBasis(w1,w2,w3), e1=new THREE.Vector3(p.maj[0],p.maj[1],0), e2=new THREE.Vector3(-p.maj[1],p.maj[0],0);
      const L=new THREE.Matrix4().makeBasis(e1,e2,new THREE.Vector3(0,0,1)).transpose(); qT=new THREE.Quaternion().setFromRotationMatrix(W.multiply(L));
      if(k%2===1) pos.add(w3.clone().multiplyScalar(1.5));
    }
    flats.push({mesh,home,qH,pos,qT,t,i,n:p.n,la:.10+.12*i/n,fa:.30+.17*i/n,h:46+(i%5)*16});
    p.o.forEach((q,j)=>{const r=p.o[(j+1)%p.o.length]; lp.push(q[0]-500,SY+.9,-(q[1]-240),r[0]-500,SY+.9,-(r[1]-240))});
    p.h.forEach(h=>h.forEach((q,j)=>{const r=h[(j+1)%h.length]; lp.push(q[0]-500,SY+.9,-(q[1]-240),r[0]-500,SY+.9,-(r[1]-240))}));
  });
  sheetMesh=new THREE.Mesh(new THREE.ExtrudeGeometry(skel,{depth:1.5,bevelEnabled:false,curveSegments:1}),Object.assign(steelMat(),{transparent:true}));
  sheetMesh.rotation.x=-Math.PI/2; sheetMesh.position.set(-500,SY-.75,240); scene.add(sheetMesh);
  const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(lp),3));
  lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xff6a13,transparent:true,depthTest:false})); lines.renderOrder=5; scene.add(lines);
  ready=true; size(); frame();
}).catch(fallback);

const KP=[0,.10,.30,.52,.78,.92], KE=[89.5,84,50,24,17,14], KA=[0,0,-26,-40,8,42], KR=[1,1,.86,.74,.76,.72];
function key3(p,K){p=Math.min(p,KP[KP.length-1]); let i=0; while(i<KP.length-2&&p>KP[i+1]) i++; const t=ease(seg(p,KP[i],KP[i+1])); return K[i]+(K[i+1]-K[i])*t}
let R0=1600;
function size(){const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio||1,2); renderer.setPixelRatio(d); renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix();
  const fy=cam.fov*Math.PI/360, fx=Math.atan(Math.tan(fy)*cam.aspect); R0=Math.max(540/Math.tan(fx),300/Math.tan(fy))*1.12}
const tmp=new THREE.Vector3(), q=new THREE.Quaternion();
function frame(){
  const p=progress(); hud(p); if(!ready) return;
  const el=key3(p,KE)*Math.PI/180, az=key3(p,KA)*Math.PI/180, r=key3(p,KR)*R0, ty=40*seg(p,.3,.55);
  cam.position.set(r*Math.cos(el)*Math.sin(az),ty+r*Math.sin(el),r*Math.cos(el)*Math.cos(az)); cam.up.set(0,1,0); if(el>1.5) cam.up.set(0,0,-1); cam.lookAt(0,ty,0);
  lines.material.opacity=1-seg(p,.09,.16); lines.visible=lines.material.opacity>.01;
  const fall=seg(p,.22,.40); sheetMesh.material.opacity=1-fall; sheetMesh.visible=fall<1; sheetMesh.position.y=SY-.75-260*ease(fall);
  flats.forEach(f=>{
    const tl=out(seg(p,f.la,f.la+.07)), tf=ease(seg(p,f.fa,f.fa+.11)), done=tf>=1&&f.t;
    f.mesh.visible=!done; if(f.t) f.t.mesh.visible=f.t.mesh.visible||done;
    tmp.copy(f.home); tmp.y+=f.h*tl; f.mesh.position.lerpVectors(tmp,f.pos,tf); f.mesh.position.y+=Math.sin(tf*Math.PI)*90;
    q.copy(f.qH).slerp(f.qT,tf); f.mesh.quaternion.copy(q);
    const s=SQUASH[f.n]; f.mesh.scale.set(1,1,1); if(s) f.mesh.scale[s[0]]=1-(1-s[1])*seg(tf,.55,1);
  });
  Object.values(real).forEach(a=>a.forEach(m=>{m.mesh.visible=false}));
  flats.forEach(f=>{if(f.t&&ease(seg(p,f.fa,f.fa+.11))>=1) f.t.mesh.visible=true});
  drops.forEach(d=>{const t=seg(p,d.a,d.b), e=out(t); d.mesh.visible=t>0; d.mesh.position.set(d.off[0]*(1-e),d.off[1]*(1-e),d.off[2]*(1-e)); d.mesh.material.opacity=clamp(t*3)});
  const on=seg(p,.86,.89); leds.forEach(m=>m.emissiveIntensity=1.6*on);
  const g=seg(p,.45,.6); shadow.material.opacity=.7*g; floor.material.opacity=.22*g;
  const rf=ease(seg(p,.90,.97)); cv.style.opacity=1-rf; if(realImg){realImg.style.opacity=rf; realImg.style.transform='translate(-50%,-50%) scale('+(1.06-.06*rf+.04*seg(p,.97,1))+')'} if(glow) glow.style.opacity=rf;
  renderer.render(scene,cam);
}
let tk=false; addEventListener('scroll',()=>{if(!tk){tk=true; requestAnimationFrame(()=>{frame(); tk=false})}},{passive:true});
addEventListener('resize',()=>{size(); frame()}); size(); hud(progress());
})();
