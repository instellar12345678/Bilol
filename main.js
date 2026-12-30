import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8799aa);
scene.fog = new THREE.Fog(0x8799aa, 55, 230);

const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, .1, 500);
camera.position.set(0, 1.5, 0);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdceaff, 0x283323, 2.0));
const sun = new THREE.DirectionalLight(0xffe4c2, 3.1);
sun.position.set(-35, 65, -25); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;
scene.add(sun);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const asphalt=mat(0x252a30), grass=mat(0x34483b), lineMat=mat(0xe6e5d9), curbRed=mat(0xb7352c), curbWhite=mat(0xd8d9d4);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);

// A long closed-feeling practice circuit, assembled from broad road sections.
const roadPoints=[new THREE.Vector3(-13,0,-115),new THREE.Vector3(13,0,-115),new THREE.Vector3(31,0,-92),new THREE.Vector3(31,0,-45),new THREE.Vector3(15,0,-15),new THREE.Vector3(-18,0,5),new THREE.Vector3(-30,0,38),new THREE.Vector3(-20,0,78),new THREE.Vector3(8,0,105),new THREE.Vector3(27,0,125)];
const curve=new THREE.CatmullRomCurve3(roadPoints,false,'catmullrom',.2);
const pts=curve.getPoints(240), roadGeo=new THREE.BufferGeometry(), verts=[], indices=[];
for(let i=0;i<pts.length;i++){const tangent=curve.getTangent(i/(pts.length-1)).normalize();const side=new THREE.Vector3(-tangent.z,0,tangent.x);for(const s of [-1,1]){const p=pts[i].clone().addScaledVector(side,s*8);verts.push(p.x,.015,p.z);}if(i<pts.length-1){let a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}}
roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roadGeo.setIndex(indices);roadGeo.computeVertexNormals();
const road=new THREE.Mesh(roadGeo,asphalt);road.receiveShadow=true;scene.add(road);
// edge strips and dashed centre markings
function strip(offset,width,material,y=.04){const positions=[];for(let i=0;i<pts.length;i++){const t=curve.getTangent(i/(pts.length-1)).normalize(),side=new THREE.Vector3(-t.z,0,t.x);for(const s of [-1,1]){const p=pts[i].clone().addScaledVector(side,offset+s*width/2);positions.push(p.x,y,p.z);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const id=[];for(let i=0;i<pts.length-1;i++){let a=i*2;id.push(a,a+1,a+2,a+1,a+3,a+2);}g.setIndex(id);g.computeVertexNormals();const m=new THREE.Mesh(g,material);scene.add(m);}
strip(-7.65,.25,curbWhite);strip(7.65,.25,curbWhite);
for(let i=0;i<pts.length-1;i+=5){const a=pts[i],b=pts[Math.min(i+2,pts.length-1)],d=b.clone().sub(a),side=new THREE.Vector3(-d.z,0,d.x).normalize();const c=a.clone().add(b).multiplyScalar(.5);const dash=new THREE.Mesh(new THREE.BoxGeometry(.13,.035,d.length*.65),lineMat);dash.position.set(c.x,.07,c.z);dash.rotation.y=Math.atan2(d.x,d.z);scene.add(dash);}

// Trees, barriers and distant scenery.
const trunkMat=mat(0x49372a),leafMat=mat(0x263e34),barrierMat=mat(0x777f87,.65,.2);
for(let i=0;i<95;i++){const x=(Math.random()-.5)*210,z=(Math.random()-.5)*260;if(Math.abs(x)<17)continue;const h=2.5+Math.random()*4;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.25,h*.55,7),trunkMat);trunk.position.set(x,h*.275,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.3+Math.random(),h,7),leafMat);crown.position.set(x,h*.75,z);crown.castShadow=true;scene.add(crown);}
for(let i=0;i<pts.length-1;i+=2){const p=pts[i],t=curve.getTangent(i/(pts.length-1)).normalize(),side=new THREE.Vector3(-t.z,0,t.x);for(const s of [-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.45,.65,2.2),barrierMat);const q=p.clone().addScaledVector(side,s*9);b.position.set(q.x,.34,q.z);b.castShadow=true;scene.add(b);}}

// Cockpit interior: dashboard, hood, windshield frame and steering wheel.
const cabin=new THREE.Group();scene.add(cabin);
const black=mat(0x10151b,.45), soft=mat(0x252b31,.7), red=mat(0xb92e25,.35,.35), glass=new THREE.MeshStandardMaterial({color:0x8db4c8,transparent:true,opacity:.12,roughness:.08,metalness:.2});
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
box(cabin,2.25,.28,.95,soft,0,.78,-1.1); // dashboard
box(cabin,2.1,.12,1.8,black,0,.65,-.2); // hood
// hood highlights
box(cabin,1.95,.025,.75,mat(0x343b42,.3,.35),0,.73,-.55);
const pillarL=box(cabin,.12,1.25,.16,black,-1.05,1.55,-1.1);pillarL.rotation.x=-.18;
const pillarR=box(cabin,.12,1.25,.16,black,1.05,1.55,-1.1);pillarR.rotation.x=-.18;
box(cabin,2.2,.1,.14,black,0,2.15,-1.05);
box(cabin,2.2,.1,.14,black,0,.98,-1.08);
// steering wheel
const wheel=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,12,48),black);wheel.position.set(-.52,1.12,-.52);wheel.rotation.x=.28;cabin.add(wheel);
const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.07,16),red);hub.rotation.x=Math.PI/2;hub.position.set(-.52,1.12,-.52);cabin.add(hub);
for(let a=0;a<3;a++){const spoke=box(cabin,.035,.34,.045,black,-.52,1.12,-.52);spoke.rotation.z=a*Math.PI/3;}
const dashPanel=box(cabin,.65,.24,.04,black,.38,.94,-.63);dashPanel.rotation.x=-.1;
// gauge circles
for(let i=0;i<2;i++){const g=new THREE.Mesh(new THREE.TorusGeometry(.075,.012,8,24),mat(0x9baab8,.4,.4));g.position.set(.2+i*.18,1.0,-.6);cabin.add(g);}
camera.position.set(0,1.38,.12);camera.rotation.order='YXZ';

// Vehicle dynamics are deliberately lightweight and arcade-style, tuned for keyboard play.
const state={speed:0,steer:0,yaw:0,slip:0,score:0,driftTime:0};
const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyR')reset();});
addEventListener('keyup',e=>keys[e.code]=false);
let position=new THREE.Vector3(0,0,0), velocity=new THREE.Vector3();
function reset(){position.set(0,0,0);velocity.set(0,0,0);state.speed=0;state.yaw=0;state.score=0;state.slip=0;}
const smoke=[];
const smokeMat=new THREE.MeshBasicMaterial({color:0xcbd0d4,transparent:true,opacity:.25,depthWrite:false});
function puff(x,y,z){const m=new THREE.Mesh(new THREE.SphereGeometry(.22+Math.random()*.22,7,6),smokeMat.clone());m.position.set(x,y,z);scene.add(m);smoke.push({mesh:m,life:1});if(smoke.length>65){scene.remove(smoke.shift().mesh);}}
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035);
 const gas=keys.KeyW||keys.ArrowUp, brake=keys.KeyS||keys.ArrowDown, left=keys.KeyA||keys.ArrowLeft, right=keys.KeyD||keys.ArrowRight, hand=keys.Space;
 state.speed+=(gas?23:0)*dt;state.speed-=(brake?38:0)*dt;state.speed*=Math.pow(.986,dt*60);if(hand)state.speed*=Math.pow(.975,dt*60);state.speed=THREE.MathUtils.clamp(state.speed,0,58);
 const steerInput=(left?1:0)-(right?1:0);state.steer=THREE.MathUtils.damp(state.steer,steerInput,.13,dt);
 const speedFactor=THREE.MathUtils.clamp(state.speed/12,0,1);
 state.yaw+=state.steer*speedFactor*(hand?1.55:1.05)*dt;
 const forward=new THREE.Vector3(Math.sin(state.yaw),0,-Math.cos(state.yaw));
 const side=new THREE.Vector3(Math.cos(state.yaw),0,Math.sin(state.yaw));
 const lateral=velocity.dot(side);const grip=hand?.975:.83;
 velocity.addScaledVector(forward,(state.speed-velocity.dot(forward))*Math.min(1,dt*3.5));
 velocity.addScaledVector(side,-lateral*(1-grip)*dt*5.5);
 if(hand&&Math.abs(state.steer)>.1&&state.speed>7){velocity.addScaledVector(side,state.steer*dt*9);state.slip=THREE.MathUtils.damp(state.slip,1,.8,dt);}else state.slip=THREE.MathUtils.damp(state.slip,0,2.5,dt);
 position.addScaledVector(velocity,dt);
 // Keep the car in the practice area.
 if(Math.abs(position.x)>100||Math.abs(position.z)>145){position.multiplyScalar(.98);velocity.multiplyScalar(.7);}
 const drift=Math.abs(velocity.dot(side));if(drift>3&&state.speed>9){state.score+=Math.round(drift*state.speed*dt*2);state.driftTime+=dt;}else state.driftTime=0;
 // Cabin view follows car heading, with subtle suspension and steering wheel animation.
 const bob=Math.sin(performance.now()*.012)*Math.min(state.speed/100,.025);
 camera.position.set(position.x+Math.sin(state.yaw)*.08,1.38+bob,position.z);
 camera.rotation.set(-.025+state.slip*.018, state.yaw, -state.steer*.035, 'YXZ');
 wheel.rotation.z=-state.steer*.55;
 // road edge and simple skid smoke behind the car
 if(state.slip>.25&&state.speed>10&&Math.random()<.65){const back=position.clone().addScaledVector(forward,-2.4);puff(back.x+side.x*1.1,.45,back.z+side.z*1.1);puff(back.x-side.x*1.1,.45,back.z-side.z*1.1);}
 for(let i=smoke.length-1;i>=0;i--){const s=smoke[i];s.life-=dt*.42;s.mesh.position.y+=dt*.5;s.mesh.scale.multiplyScalar(1+dt*.65);s.mesh.material.opacity=.25*s.life;if(s.life<=0){scene.remove(s.mesh);smoke.splice(i,1);}}
 document.querySelector('#speed').textContent=String(Math.round(state.speed*3.6)).padStart(3,'0');
 document.querySelector('#gear').textContent=state.speed<1?'N':String(Math.min(6,Math.floor(state.speed/9)+1));
 document.querySelector('#score').textContent=String(state.score).padStart(6,'0');
 document.querySelector('#message').textContent=state.speed<1?'НАЖМИ W, ЧТОБЫ ПОЕХАТЬ':(state.slip>.3?'DRIFT! УДЕРЖИВАЙ ЗАНОС':'НАЙДИ СВОЮ ЛИНИЮ');
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
