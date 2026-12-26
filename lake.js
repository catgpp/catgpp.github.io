/* Hand-drawn panorama, wrapped around the lake. The water samples a
 * second camera below the surface, including the study and the boat. */
'use strict';
function makeLake(scene,renderer) {
 const {rand,range,pick,texture,TAU}=Craft;
 const {PI,sin,cos,floor,abs,max,min}=Math;
 const radius=48,W=renderer.capabilities.maxTextureSize>=6144?6144:4096,H=W*3/16,R=W/TAU;
 const horizon=H*.968;
 const painting=texture(W,H,(ctx,w,h)=>{
   const k=w/6144;ctx.scale(k,k);
   const base=horizon/k, width=w/k, unit=width/TAU;
   const moonX=width/2-.9*unit,moonY=base-184;
   function path(pts,col,stroke=0){
     ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
     if(stroke){ctx.strokeStyle=col;ctx.lineWidth=stroke;ctx.stroke()}
     else{ctx.fillStyle=col;ctx.fill()}
   }
   function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
   function glow(x,y,r,col,mid,to){
     let gr=ctx.createRadialGradient(x,y,0,x,y,r);
     gr.addColorStop(0,col);gr.addColorStop(.34,mid);gr.addColorStop(1,to);
     rect(x-r,y-r,r*2,r*2,gr);
   }
   const gradient=ctx.createLinearGradient(0,base-470,0,base);
   for(const [p,c] of [[0,'#060e24'],[.25,'#0c1e46'],[.51,'#183969'],[.73,'#465d92'],[.86,'#b3879a'],[.94,'#f3a387'],[1,'#ffca91']])gradient.addColorStop(p,c);
   rect(0,0,width,h/k,gradient);
   glow(moonX,moonY,307,'#c7d4ff55','#d1e9ff29','#d0c4e700');
   // A faint scatter of stars and a handful of diffraction spikes.
   for(let n=0;n<9200;n++){
     let x=range(0,width),y=range(0,base-84),r=.2+.92*rand()**6;
     let alpha=range(.24,1)*min(1,(base-y-75)/135);
     ctx.globalAlpha=alpha;rect(x,y,r,r,pick(['#e6f4ff','#fff7cd','#b9dcff']));
     if(r>1.058){
       glow(x,y,7,'#fffbf0ce','#a1dcff46','#94bcff00');
       if(n%4===0){
         path([[x-3,y],[x-.65,y-.5],[x,y-4],[x+.65,y-.5],[x+3,y],[x+.65,y+.5],[x,y+4],[x-.65,y+.5]],'#fff2d5');
       }
     }
   }
   ctx.globalAlpha=1;
   // Moon, a little uneven along the rim, with thin translucent markings.
   ctx.save();ctx.translate(moonX,moonY);ctx.scale(1.19,1.19);
   glow(0,0,152,'#fff7bfaf','#ffdbaf34','#ffe5bc00');
   glow(0,0,57,'#ffffd5','#ffdfaa9c','#fff6d800');
   ctx.beginPath();ctx.arc(0,0,35,0,TAU);ctx.fillStyle='#fff1c8';ctx.fill();ctx.clip();
   for(let i=0;i<135;i++){
     const x=range(-35,35),y=range(-35,35);
     ctx.beginPath();ctx.arc(x,y,range(.4,5),0,TAU);
     ctx.fillStyle=pick(['#e3bd7521','#fff9d84d','#fffbeb73']);ctx.fill();
   }
   ctx.restore();
   // Long, sparse clouds with a bright lower edge.
   for(let n=0;n<184;n++){
     const x=range(-140,width),y=base-range(58,244);
     if(abs(x-moonX)<62&&abs(y-moonY)<43)continue;
     let w=range(17,174),h=range(1,9);
     ctx.globalAlpha=range(.035,.16);
     let a=[];
     for(let i=0;i<=16;i++)a.push([x+w*i/16,y-sin(PI*i/16)*h*(.7+rand()*.35+sin(i*.82)*.4)]);
     path([...a,[x+w*.63,y+1],[x+w*.35,y+1.5]],y>base-100?'#ffcab0':'#cdd3fa');
     rect(x-w*.04,y+.25,w*.9,.86,'#ffd4cb');
   }
   ctx.globalAlpha=1;
   function harmonic(x,phase){return sin(x*.012+phase)*.4+sin(x*.037+phase)*.13+cos(x*.069-phase)*.045+sin(x*.175+phase)*.025+sin(x*.74-phase)*.009}
   function ridge(y0,height,phase,top,btm,trees){
     const color=ctx.createLinearGradient(0,base-y0-height*.68,0,base);
     color.addColorStop(0,top);color.addColorStop(1,btm);
     let last=[];
     for(let x=0;x<=width;x++){
       const valley=max(0,1-abs(x-moonX)/200);
       let y=base-(y0+height*(.4*sin(x*.005+phase)+harmonic(x,phase)))*(1-valley*.38);
       y=min(y,base-2);
       if(trees && rand()<.62){
         let ht=range(1,9)*trees;
         path([[x-ht*.38,y+2],[x-ht*.1,y-ht*.53],[x-ht*.24,y-ht*.39],[x,y-ht],[x+ht*.36,y+1]],top)
       }
       last.push([x,y])
     }
     path([[0,base+28],...last,[width,base+28]],color);
   }
   ridge(104,60,1.2,'#776789','#db96a2',0);
   ridge(79,61,4.55,'#525d89','#a583a0',0);
   ridge(55,56,2.82,'#364f76','#8390a6',.36);
   ridge(28,38,.97,'#213d62','#627998',.59);
   ridge(14,17,5.6,'#132f50','#244566',.82);
   const dark='#102341';
   function roof(x,y,w,h,color){
     path([[x-w,y-3],[x-w*.73,y-1],[x-w*.42,y-h*.55],[x,y-h],[x+w*.42,y-h*.55],[x+w*.73,y-1],[x+w,y-3],[x+w*.88,y+1.3],[x,y+2.6],[x-w*.88,y+1.3]],color);
   }
   function pagoda(x,y,scale){
     ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
     for(let i=0;i<6;i++){
       let w=24-i*2.3,t=-12-i*11.8;
       rect(-w*.64,t,w*1.28,13,dark);
       rect(-w*.72,t+7,w*1.44,1.6,dark);
       rect(-w*.80,t+8,w*1.6,.58,'#fdac77');
       for(let x=-4;x<5;x++)rect(x*w*.133-.45,t+2,1,4.7,pick(['#fcb473','#ffcc8a','#9c6560']));
       roof(0,t,w,i===5?10:6,dark);
       for(let s of [-1,1]){
         path([[s*w,t-4],[s*w*.86,t+.55],[0,t+1]],'#ffbc7d',.52);
         path([[s*w,t-5],[s*w*.83,t]],dark,1.5);
       }
     }
     rect(-.66,-102,1.32,24,dark);
     for(let i=0;i<6;i++)rect(-1.5-i*.19,-96+i*2.6,3+i*.38,1,dark);
     ctx.restore()
   }
   for(let x of [moonX+59,moonX+1300,moonX-811,moonX+1710]){
     let y=base-15;
     for(let i=-64;i<64;i++){
       let ht=sin((i+64)*PI/128)*22+rand()*5;
       rect(x+i,base-ht,1.1,ht,dark)
     }
     pagoda(x,y-5,x===moonX+59?1.04:.72)
   }
   for(let i=0;i<244;i++){
     let x=range(0,width),w=range(4,14),y=base-range(3,10);
     rect(x-w*.7,y,w*1.4,base-y+2,dark);
     roof(x,y,w,range(3,7),dark);
     for(let j=-w*.52;j<w*.6;j+=2.5)if(rand()>.34){
       rect(x+j,y+2,1.4,range(1,3),'#ffb374');
       if(rand()<.35)glow(x+j,y+2,6,'#ffb448cf','#ff8c3b51','#f5962b00');
     }
   }
   for(let i=0;i<900;i++){
     let x=range(0,width),y=base-range(0,4);
     if(i%7===0)glow(x,y,6,'#ffdfa8cc','#fba85c51','#ffb55200');
     rect(x,y,.5+rand()*2,.65,pick(['#ffdea8','#ffb364','#ffeece']))
   }
   // Small distant egrets near the moon.
   for(let i=0;i<7;i++){
     const x=moonX+52+i*11,y=moonY+53-sin(i*1.4)*5-i*3;
     const j=range(.55,1.16);
     path([[x-j*6,y-j*2],[x-j*2,y-j*2],[x,y],[x+j*4,y-3*j],[x+j*8,y-3*j],[x+j*4,y-2*j],[x,y+j],[x-j*3,y-j]],'#283654')
   }
 });
 const positions=[],uv=[],idx=[];
 for(let i=0;i<=256;i++){
   let a=TAU*(i/256-.5),x=radius*sin(a),z=-radius*cos(a);
   positions.push(x,-2,z,x,horizon*radius/R,z);
   uv.push(i/256,1-(horizon+2*R/radius)/H,i/256,1);
   if(i)idx.push(2*i-2,2*i,2*i+1,2*i-2,2*i+1,2*i-1)
 }
 let g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(positions),3));
 g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2));g.setIndex(idx);
 let sky=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{art:{value:painting}},
   vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 u;uniform sampler2D art;
   void main(){
     vec3 col=texture2D(art,u).rgb;
     float dust=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))));
     gl_FragColor=vec4(col+(dust-.5)*.013,1.);
   }`}));
 scene.add(sky);
 const noise=texture(256,256,(ctx,w,h)=>{
   const im=ctx.createImageData(w,h);
   for(let i=0;i<w*h*4;i++)im.data[i]=(i%4===3)?255:floor(rand()*256);
   ctx.putImageData(im,0,0)
 });
 noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
 const reflect=new THREE.WebGLRenderTarget(512,384);
 const ghost=new THREE.PerspectiveCamera();
 const uniforms={reflection:{value:reflect.texture},vp:{value:new THREE.Matrix4()},
   t:{value:0},noise:{value:noise},keel:{value:new THREE.Vector2()}};
 const water=new THREE.Mesh(new THREE.PlaneGeometry(110,110),new THREE.ShaderMaterial({
   uniforms,side:THREE.DoubleSide,
   vertexShader:`
     varying vec3 p; uniform mat4 vp; varying vec4 ref;
     void main(){
       p=(modelMatrix*vec4(position,1.)).xyz;
       ref=vp*vec4(p,1.);
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     varying vec3 p; varying vec4 ref;uniform sampler2D reflection,noise;
     uniform float t;uniform vec2 keel;
     vec3 field(vec2 uv){return texture2D(noise,uv*(1./256.)).rgb-.5;}
     float rings(vec2 xy, vec2 origin, float phase){
       float r=length(xy-origin),u=mod(t*.32+phase,2.6);
       float v=r-u;
       return (1.-smoothstep(0.,.14,abs(v)))*(1.-smoothstep(.12,1.65,u))*sin(v*40.);
     }
     void main(){
       vec3 ray=cameraPosition-p;
       float dist=length(ray);
       vec2 along=normalize(ray.xz);
       vec2 q=vec2(dot(p.xz,vec2(along.y,-along.x)),dot(p.xz,along));
       vec2 wind=vec2(t*.47,t*.23);
       vec3 a=field(p.xz*vec2(.58,1.6)+wind*.5);
       vec3 b=field(q*vec2(1.55,5.8)-wind*1.13+a.xy*.81);
       vec3 c=field(q*vec2(4.,17.)+wind*1.7+b.rg);
       vec2 small=(p.xz-keel)*vec2(.86,1.52);
       float edge=max(0.,1.-abs(length(small)-1.57)*1.9);
       float ring=rings(p.xz,vec2(2.75,5.7),0.)+rings(p.xz,vec2(-3.9,3.51),1.03)+rings(p.xz,vec2(4.2,4.25),1.79);
       float fronts=sin(length(small)*33.-t*3.+a.x)*edge;
       float strength=1.-smoothstep(12.,54.,dist)*.81;
       vec2 d=(.3*a.xy+.62*b.yz+.4*c.zx+vec2(.1,.4)*(ring+fronts))*strength;
       vec2 tc=ref.xy/ref.w*.5+.5;
       tc+=vec2(.018,.059)*d;
       vec3 mirror=texture2D(reflection,clamp(tc,.001,.999)).rgb;
       float bright=smoothstep(.28,.84,max(mirror.r,mirror.g));
       float fresnel=pow(1.-clamp(ray.y/dist,0.,1.),3.);
       float distant=smoothstep(13.,48.,dist);
       vec3 base=mix(vec3(.019,.135,.199),vec3(.079,.256,.358),distant);
       base+=vec3(.01,.042,.061)*(a.r+b.g*.6);
       base*=.55+.45*smoothstep(1.,3.9,length(p.xz*vec2(.76,1.)));
       vec3 col=base+mirror*vec3(.82,.84,.88)*(.46+.26*fresnel+.47*bright);
       float shine=smoothstep(.295,.47,b.x+c.r*.35+a.b*.17);
       col+=vec3(.2,.36,.43)*(shine*.38+.35*max(ring,0.)+.11*max(fronts,0.))*strength;
       col+=vec3(1.,.84,.56)*bright*shine*.38;
       gl_FragColor=vec4(col,1.);
     }`}));
 water.rotation.x=-PI/2;scene.add(water);
 return {
   resize(w,h){reflect.setSize(Math.round(w*.67),Math.round(h*.67))},
   render(camera,target,t,boatPos,mirror){
     uniforms.t.value=t;
     uniforms.keel.value.set(boatPos.x,boatPos.z);
     if(mirror){
       ghost.position.copy(camera.position);ghost.position.y*=-1;
       ghost.lookAt(target.x,-target.y,target.z);
       ghost.projectionMatrix.copy(camera.projectionMatrix);
       ghost.updateMatrixWorld(true);
       uniforms.vp.value.multiplyMatrices(ghost.projectionMatrix,ghost.matrixWorldInverse);
       water.visible=false;
       renderer.setRenderTarget(reflect);renderer.render(scene,ghost);
       renderer.setRenderTarget(null);water.visible=true;
     }
     renderer.render(scene,camera)
   }
 };
}
