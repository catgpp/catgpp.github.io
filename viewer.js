/* Lakeside Study — routing and a small WebGL viewer. The plain document
 * stays readable without scripting, WebGL or any third-party services. */
'use strict';
(() => {
 const $=selector=>document.querySelector(selector), all=selector=>[...document.querySelectorAll(selector)];
 const root=document.documentElement, ui=root.classList, area=$('#lake');
 const sections=all('section'), pins=all('.pin'), menu=$('#menu'), intro=$('#intro');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const portrait=matchMedia('(max-aspect-ratio: 21/20)');
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 function tick(){$('time').textContent=clock.format(new Date())}
 tick();setInterval(tick,10000);

 let reading=false, detail='', wide=false, paused=reduce.matches, world=null, loading=false, source=null;
 const pressed=(id,on,title)=>{
   const el=$(id);el.title=title;el.setAttribute('aria-label',title);el.setAttribute('aria-pressed',String(on))
 };
 function setMenu(on){
   $('header').classList.toggle('open',on);
   menu.setAttribute('aria-expanded',String(on))
 }
 menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))setMenu(false)});
 function setWide(value){
   wide=value;ui.toggle('wide',value);pressed('#wide',wide,wide?'Show navigation and labels':'Hide labels and text');
   world?.refresh()
 }
 $('#wide').onclick=()=>setWide(!wide);
 const reset=()=>world?.reset();
 $('#reset').onclick=()=>detail?go('#home'):reset();
 function setPaused(value){
   paused=value;pressed('#motion',paused,paused?'Play animation':'Pause animation');
   world?.refresh()
 }
 setPaused(paused);
 reduce.addEventListener('change',()=>setPaused(reduce.matches));
 $('#motion').onclick=()=>setPaused(!paused);
 const bib=$('#btn-bibtex'), box=$('#bibtex-box');
 bib.onclick=()=>{
   const show=box.classList.toggle('shown');
   bib.setAttribute('aria-expanded',String(show));
   if(show)box.scrollIntoView({block:'nearest'})
 };

 // A quiet, unpitched wind and wash of water. Nothing is played by default.
 let sound=null, listening=false;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)$('#audio').hidden=true;
 function shore(){
   const ctx=new Audio(), out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
   const buf=ctx.createBuffer(2,ctx.sampleRate*8,ctx.sampleRate);
   for(let k=0;k<2;k++){
     const d=buf.getChannelData(k);
     for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   }
   function band(type,hz,level,speed){
     const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
     src.buffer=buf;src.loop=true;filter.type=type;filter.frequency.value=hz;filter.Q.value=.44;
     src.connect(filter).connect(gain).connect(out);src.start(0,hz/1000);
     gain.gain.value=level;
     const breath=ctx.createOscillator(), depth=ctx.createGain();
     breath.frequency.value=speed;depth.gain.value=level*.8;
     breath.connect(depth).connect(gain.gain);breath.start()
   }
   band('lowpass',340,.45,.072);band('bandpass',930,.037,.18);band('bandpass',2750,.011,.23);
   return {ctx,out}
 }
 async function setSound(on){
   if(on&&!sound)sound=shore();
   listening=on;
   pressed('#audio',on,on?'Mute lake sounds':'Turn on lake sounds');
   if(!sound)return;
   const {ctx,out}=sound;
   if(on)await ctx.resume();
   out.gain.setTargetAtTime(listening ? .55 : 0,ctx.currentTime,.14);
   if(!on)setTimeout(()=>{if(!listening)ctx.suspend()},780)
 }
 $('#audio').onclick=()=>setSound(!listening).catch(()=>{$('#audio').hidden=true});
 function route(initial=false){
   const id=location.hash.slice(1), previous=detail, wasReading=reading;
   reading=id==='read'||id.startsWith('read-');
   const key=reading?id.slice(5):id;
   const topic=sections.find(s=>s.id===key);
   detail=reading?'':topic?.id||'';
   setMenu(false);
   if(wide)setWide(false);
   ui.toggle('reader',reading);ui.toggle('scene',!reading);ui.toggle('detail',!!detail);
   for(const section of sections)section.classList.toggle('current',section.id===detail);
   for(const a of all('a[data-id]:not(.pin)')){
     a.href='#'+(reading?'read-':'')+a.dataset.id;
     if(a.dataset.id===detail)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
   }
   $('#mode').href=reading?'#'+(topic?.id||'home'):'#read'+(detail?'-'+detail:'');
   $('.brand').href=reading?'#read':'#home';
   if(reading&&listening)setSound(false);
   if(!reading)posterPins();
   if(!reading&&!world&&!loading)load();
   world?.route(wasReading);
   if(!topic&&!reading&&!initial&&!previous)reset();
   $('#pages').scrollTop=0;
   if(reading&&topic)topic.scrollIntoView({block:'start'});
   else window.scrollTo(0,0);
   if(topic)topic.querySelector('h2').focus({preventScroll:true});
   else if(previous&&!reading&&source?.offsetWidth)source.focus({preventScroll:true});
   else if(!initial)$('h1').focus({preventScroll:true});
 }
 function go(hash){
   if(hash!==location.hash)history.pushState(null,'',hash);
   route()
 }
 document.addEventListener('click',e=>{
   const link=e.target.closest('a[href^="#"]');
   if(!link||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(!detail&&link.dataset.id)source=link;
   go(link.hash)
 });
 history.scrollRestoration='manual';
 window.addEventListener('popstate',()=>route());
 document.addEventListener('keydown',e=>{
   if(reading||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='Escape'){
     if(menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
     else if(detail)go('#home');
     else if(wide)setWide(false);else reset();
   }else if(!detail&&world?.key(e.key))e.preventDefault()
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&listening)setSound(false);
   world?.refresh()
 });
 // Match the two stills to the live camera while the renderer loads, and
 // keep links available even when the device cannot create a context.
 function posterPins(){
   if(reading||detail||ui.contains('ready'))return;
   const w=innerWidth,h=innerHeight,portraitView=portrait.matches;
   const width=portraitView?w:Math.max(w,h*5/3);
   const height=portraitView?w*1688/780:width*.6;
   const points=portraitView?[[.478,.642],[.709,.651],[.134,.696],[.53,.677]]:
     [[.629,.582],[.817,.604],[.346,.736],[.669,.682]];
   pins.forEach((el,i)=>{
     const x=(w-width)*.5+points[i][0]*width;
     const y=(h-height)*(portraitView ? .615 : .5)+points[i][1]*height;
     const pad=i===1?78:60;
     el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
     el.style.setProperty('--push',Math.round(Math.min(w-pad,Math.max(pad,x))-x)+'px');
     el.classList.toggle('below',i===2||(portraitView&&i===1));
     el.hidden=x<15||x>w-15||y>h-50||y<90
   })
 }
 window.addEventListener('resize',posterPins);
 function fallback(){
   ui.remove('ready');ui.add('still');
   area.replaceChildren();
   if(wide)setWide(false);
   $('#mode span+span').lastChild.nodeValue='Lake view'
 }
 async function load(){
   loading=true;
   try{
     const canvas=document.createElement('canvas');
     const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
     if(!context||context.getParameter(context.MAX_TEXTURE_SIZE)<4096)return fallback();
     // Ordered classic scripts can download concurrently. Text-only visitors skip all five.
     await Promise.all(['three.min','craft','lake','study','garden'].map(name=>new Promise((resolve,reject)=>{
       const script=document.createElement('script');script.async=false;script.src=name+'.js';
       script.onload=resolve;script.onerror=reject;document.head.append(script)
     })));
     await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
     world=build(canvas,context);
     world.route(true)
   }catch(err){console.warn('Showing a still view of the lake.',err);fallback()}
 }

 function build(canvas,context){
   const {sin,cos,exp,atan,PI,min,max}=Math;
   const clamp=(v,a,b)=>max(a,min(v,b));
   const renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});
   renderer.setClearColor(0x060e24);
   area.appendChild(canvas);
   const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(40,1,.075,112);
   const lake=makeLake(scene,renderer), house=buildStudy(scene);
   buildGarden(scene,house);
   const {boat,lamps,cat}=house;
   const lights=lamps.map(l=>l.material.opacity);
   const breeze=makeBreeze(scene);
   const target=new THREE.Vector3();
   // A viewpoint contains a look-at position, orbital radius, azimuth, elevation,
   // two film offsets and the tangent of the vertical half angle.
   const home=[0,2.45,0,15.13,.4075,.176];
   const views={
     research:[-.13,1.91,-.24,5.95,.064,.146],
     'open-problems':[3.12,1.87,1.51,4.45,.305,.185],
     workflow:[-3.41,.69,4.64,7.4,.218,.40],
     about:[1.1,1.245,2.39,3.66,.34,.175]
   };
   const objects=[
     [-.49,1.655,.70,1.37,.57],[3.09,1.938,1.456,.95,.79],
     [-3.35,.79,4.64,1.62,.79],[1.099,1.25,2.39,.39,.58]
   ].map(([x,y,z,w,h],i)=>({p:new THREE.Vector3(x,y,z),w,h,el:pins[i],id:pins[i].dataset.id}));
   let W,H,A,small,focus,pose,wanted,orbit=[...home],hover=null;
   let raf=0, dirty=true, t=1, last=0, lastReflection=-1, tilted=0, lost=false;
   function refresh(){dirty=true;if(!raf&&!lost&&!reading&&!document.hidden)raf=requestAnimationFrame(frame)}
   function plan(snap=false){
     focus=views[detail];
     const fovTangent=small?max(.42,(focus ? .519 : .495)/A):max(.364,(focus ? .57 : .545)/A);
     const x=small?(focus?0:-.057):focus?-.41:-.339;
     const y=small?(focus?-.46:.23):0;
     wanted=[...(focus||orbit),x,y,fovTangent];
     if(!pose||snap)pose=wanted.slice();
     refresh()
   }
   function size(snap=true){
     W=max(1,area.clientWidth);H=max(1,area.clientHeight);A=W/H;small=portrait.matches;
     const dpr=min(1.65,devicePixelRatio,Math.sqrt(2570000/(W*H)));
     renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);
     lake.resize(W*dpr,H*dpr);
     plan(snap)
   }
   function route(resize){
     highlight(null);
     if(reading){cancelAnimationFrame(raf);raf=0;last=0;return}
     if(resize||!pose||area.clientHeight!==H||area.clientWidth!==W)size();else plan()
   }
   window.addEventListener('resize',()=>{if(!reading)size()});
   canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;ui.add('still');ui.remove('ready');setWide(false);posterPins()
   });
   canvas.addEventListener('webglcontextrestored',()=>{lost=false;ui.remove('still');route(true)});
   function project(){
     const projected=new THREE.Vector3(), cards=[];
     const rect=intro.getBoundingClientRect();
     for(const o of objects){
       const v=projected.copy(o.p).project(camera);
       o.x=(v.x+1)*W/2;o.y=(1-v.y)*H/2;
       const scale=H/(2*pose[8]*camera.position.distanceTo(o.p));
       o.rx=max(24,o.w*scale);o.ry=max(24,o.h*scale);
       const w=(o.id==='open-problems'?78:58)*(W<590||H<480 ? .81 : 1);
       // Label the boat over the water, and stagger the scope on narrow displays.
       const lower=(o.id==='workflow'||((small||H<435)&&o.id==='open-problems'))&&o.y<H-(H<=615?112:135);
       const cx=clamp(o.x,w+10,W-w-10), cy=o.y+(lower?1:-1)*(H<=615?39:small?48:62);
       o.el.classList.toggle('below',lower);
       o.el.style.setProperty('--push',Math.round(cx-o.x)+'px');
       o.el.style.transform='translate3d('+Math.round(o.x)+'px,'+Math.round(o.y)+'px,0)';
       const blocked=small?cy<rect.bottom+20:cx-w<rect.right&&cy>rect.top-12&&cy<rect.bottom+14;
       const overlaps=cards.some(p=>Math.abs(p.x-cx)<w+p.w-10&&Math.abs(p.y-cy)<44);
       o.el.hidden=o.x<15||o.x>W-15||cy<76||o.y>H-42||blocked||overlaps;
       if(!o.el.hidden)cards.push({x:cx,y:cy,w})
     }
   }
   function frame(now){
     raf=0;
     if(document.hidden||reading||lost){last=0;return}
     const moving=pose.some((v,i)=>Math.abs(wanted[i]-v)>.00005);
     if(!dirty&&!moving&&now-last<32){raf=requestAnimationFrame(frame);return}
     const dt=last?min(.13,(now-last)/1000):.016;last=now;
     if(!paused)t+=dt;
     if(moving){
       const k=reduce.matches||paused?1:1-exp(-dt*(pointers.size?20:7.4));
       pose=pose.map((v,i)=>Math.abs(v-wanted[i])<.00006?wanted[i]:v+(wanted[i]-v)*k);
     }
     const [x,y,z,r,a,e,dx,dy,lens]=pose;
     if(dirty||moving){
       target.set(x,y,z);camera.aspect=A;camera.fov=360/PI*atan(lens);camera.updateProjectionMatrix();
       camera.projectionMatrix.elements[8]=dx;camera.projectionMatrix.elements[9]=dy;
       camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
       camera.position.set(x+r*cos(e)*sin(a),y+r*sin(e),z+r*cos(e)*cos(a));
       camera.lookAt(target);camera.updateMatrixWorld();
       if(!detail&&!wide)project()
     }
     boat.position.y=.032*sin(t*1.32);
     boat.rotation.z=.011*sin(t*.96);boat.rotation.x=.022*sin(t*1.1);
     Craft.boatLamp.value.y=boat.position.y+1.15;
     lamps.forEach((m,i)=>m.material.opacity=lights[i]*(1+.087*sin(t*1.88+i)+.045*sin(t*5.88-i)));
     tilted+=((hover?.id==='about'||detail==='about'?1:0)-tilted)*(reduce.matches||paused?1:1-exp(-dt*6));
     cat.head.rotation.z=-tilted*.195+.025*sin(.877*t);
     cat.head.rotation.y=sin(.59*t)*.095;cat.tail.rotation.y=.35*sin(1.73*t);
     breeze(t,renderer.getPixelRatio());
     const mirror=dirty||moving||t-lastReflection>.13;
     lake.render(camera,target,t,boat.position,mirror);
     if(mirror)lastReflection=t;
     if(!ui.contains('ready'))ui.add('ready');
     dirty=false;
     if(!paused||(moving&&!reduce.matches))raf=requestAnimationFrame(frame)
   }
   const pointers=new Map();
   let tap=null, dragged=false;
   function hit(x,y){
     if(detail||wide)return null;
     let best=null, distance=1;
     for(const o of objects){
       const d=((o.x-x)/o.rx)**2+((o.y-y)/o.ry)**2;
       if(d<distance){distance=d;best=o}
     }
     return best
   }
   function highlight(o){
     if(hover===o)return;
     hover?.el.classList.remove('hover');hover=o;hover?.el.classList.add('hover');
     area.classList.toggle('hit',!!hover);refresh()
   }
   for(const o of objects){
     o.el.addEventListener('pointerenter',()=>highlight(o));
     o.el.addEventListener('pointerleave',()=>highlight(null))
   }
   function turn(dx,dy,scale=1){
     orbit[4]=clamp(orbit[4]+dx,-.52,1.30);
     orbit[5]=clamp(orbit[5]+dy,.071,.515);
     orbit[3]=clamp(orbit[3]*scale,9.8,19.4);
     plan()
   }
   function reset(){orbit=home.slice();plan()}
   function span(){
     const [a,b]=pointers.values();
     return max(2,Math.hypot(a.x-b.x,a.y-b.y))
   }
   area.addEventListener('pointerdown',e=>{
     if(e.button!==0)return;
     area.setPointerCapture(e.pointerId);
     const p={x:e.clientX,y:e.clientY};
     pointers.set(e.pointerId,p);
     if(pointers.size===1){tap=p;dragged=false}
     else dragged=true;
     area.classList.add('dragging')
   });
   area.addEventListener('pointermove',e=>{
     const prev=pointers.get(e.pointerId), x=e.clientX, y=e.clientY;
     if(!prev){if(e.pointerType==='mouse')highlight(hit(x,y));return}
     if(!dragged&&Math.hypot(x-tap.x,y-tap.y)<6)return;
     dragged=true;highlight(null);
     const before=pointers.size===2?span():0;
     pointers.set(e.pointerId,{x,y});
     if(detail)return;
     if(before)turn(0,0,before/span());
     else turn((prev.x-x)*2/max(W,510),(y-prev.y)*.96/max(H,450))
   });
   function release(e){
     if(!pointers.has(e.pointerId))return;
     pointers.delete(e.pointerId);
     if(pointers.size)return;
     area.classList.remove('dragging');
     if(!dragged&&e.type==='pointerup'){
       const o=hit(e.clientX,e.clientY);
       if(detail)go('#home');
       else if(o){source=o.el;go('#'+o.id)}
     }
   }
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(ev,release);
   area.addEventListener('pointerleave',()=>highlight(null));
   area.addEventListener('wheel',e=>{
     if(detail||e.ctrlKey)return;
     e.preventDefault();
     turn(0,0,exp(clamp(e.deltaY*(e.deltaMode?13:1)*.001,-.27,.27)))
   },{passive:false});
   area.addEventListener('dblclick',()=>{if(!detail)reset()});
   function key(k){
     const arrows={ArrowLeft:[-.084,0],ArrowRight:[.084,0],ArrowDown:[0,-.05],ArrowUp:[0,.05],'+':[0,0,.9],'=':[0,0,.9],'-':[0,0,1.11]};
     if(!Object.hasOwn(arrows,k))return false;
     turn(...arrows[k]);return true
   }
   return {route,refresh,reset,key}
 }

 // A single draw call for drifting petals and warm fireflies.
 function makeBreeze(scene){
   const {range}=Craft;
   const p=[], seed=[];
   for(let i=0;i<78;i++){
     p.push(range(-5.3,7.7),range(.33,2.4),range(-1.2,6.6));
     seed.push(range(0,6.28),range(.51,1.24),i<18?1:0)
   }
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));
   g.setAttribute('seed',new THREE.BufferAttribute(new Float32Array(seed),3));
   const uniforms={t:{value:0},dpi:{value:1}};
   const motes=new THREE.Points(g,new THREE.ShaderMaterial({
     uniforms,transparent:true,depthWrite:false,
     vertexShader:`
       uniform float t,dpi;
       attribute vec3 seed;
       varying vec3 v;
       void main(){
          float a=t*seed.y*.57+seed.x;
          vec3 p=position;
          if(seed.z>.5){
             float f=fract(t*.073*seed.y+seed.x);
             p=vec3(4.75+position.x*.46-3.2*f+sin(a*1.34)*.79,5.92-5.6*f+.21*cos(a),2.2+position.z*.67);
             v=vec3(smoothstep(0.,.12,f)*smoothstep(0.,.09,1.-f),a,1.);
          }else{
             p+=vec3(.48*sin(a),.22*sin(2.*a),.36*cos(a*.77));
             v=vec3(.045+.94*pow(.5+.5*sin(a*1.66+seed.x),3.),a,0.);
          }
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=dpi*clamp((seed.z>.5?113.:168.)*seed.y/gl_Position.w,3.,22.);
       }`,
     fragmentShader:`
       varying vec3 v;
       void main(){
          vec2 uv=gl_PointCoord-.5;
          if(v.z>.5){
             uv=mat2(cos(v.y),sin(v.y),-sin(v.y),cos(v.y))*uv;
             float d=length(uv*vec2(1.,2.3+.6*sin(v.y*2.)));
             gl_FragColor=vec4(1.,.69,.76,v.x*(1.-smoothstep(.26,.46,d))*.87);
          }else{
             float d=length(uv);
             gl_FragColor=vec4(1.,.87,.51,v.x*(.7*exp(-22.*d*d)+.7*exp(-159.*d*d)));
          }
       }`
   }));
   motes.frustumCulled=false;scene.add(motes);
   return (t,dpi)=>{uniforms.t.value=t;uniforms.dpi.value=dpi}
 }
 route(true)
})();
