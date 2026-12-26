/* Small geometry builder for the study. Coordinates are in metres, +Y is up.
 * Batches use one opaque surface for wood, tile, stone and leaves. */
'use strict';
const Craft = (() => {
 const {sin, cos, PI, sqrt, hypot, max, min} = Math;
 const TAU = PI*2;
 const {BufferGeometry, BufferAttribute, Mesh, ShaderMaterial, DoubleSide, Vector3} = THREE;
 let seed = 87351;
 function rand() { seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }
 const range=(a,b)=>a+(b-a)*rand();
 const pick=a=>a[Math.floor(a.length*rand())];
 const lit=c=>c|0x1000000;
 function tint(c,v) {
   return (c&0x1000000) | (min(255,(c>>16&255)*v)<<16) |
     (min(255,(c>>8&255)*v)<<8) | min(255,(c&255)*v);
 }
 const mix=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f);
 const ico=[0,1,2].map(n=>new THREE.IcosahedronGeometry(1,n).attributes.position.array);
 const vert=`
 attribute vec4 paint;
 varying vec3 vP,vN;
 varying vec4 vC;
 void main(){
   vC=paint;
   vP=(modelMatrix*vec4(position,1.)).xyz;
   vN=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
 }`;
 const frag=`
 varying vec3 vP,vN;
 varying vec4 vC;
 uniform vec3 boatLamp;
 float light(vec3 p, vec3 n, float r){
   vec3 v=p-vP;
   float d=dot(v,v);
   return (0.32+0.68*max(0.,dot(n,normalize(v))))*r/(r+d);
 }
 void main(){
   if (vP.y<-.015) discard;
   vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);
   vec3 view=normalize(cameraPosition-vP);
   float sky=clamp(.53+.48*n.y,0.,1.);
   vec3 sun=normalize(vec3(-.76,.72,-.47));
   float rim=max(dot(sun,n),0.);
   float ao=.7+.3*smoothstep(.02,.90,vP.y);
   float lamps=1.9*light(vec3(-2.15,2.69,1.72),n,1.38)
             +1.9*light(vec3(2.15,2.69,1.72),n,1.38)
             +2.05*light(vec3(-.78,1.84,.69),n,.76)
             +1.85*light(vec3(.65,2.05,-1.02),n,2.1)
             +1.7*light(vec3(3.84,1.63,2.69),n,.79)
             +1.9*light(vec3(-3.53,1.54,2.8),n,.92)
             +2.6*light(boatLamp,n,.74);
   lamps*=.71*(1.-smoothstep(3.35,4.65,vP.y));
   vec3 skyLight=mix(vec3(.24,.245,.37),vec3(.50,.63,.89),sky);
   float overhang=(1.-smoothstep(1.52,2.7,abs(vP.z+.4)))*(1.-smoothstep(2.5,3.45,abs(vP.x)));
   skyLight*=1.-.41*overhang*(1.-step(3.6,vP.y));
   vec3 col=vC.rgb*(ao*skyLight+vec3(.38,.39,.54)*rim+vec3(1.,.63,.30)*lamps);
   col+=vec3(.075,.026,.008)*lamps;
   col+=vec3(.12,.18,.22)*pow(1.-abs(dot(view,n)),3.)*rim;
   col+=vec3(.012,.021,.057)*(1.-sky);
   col=mix(col,vC.rgb,vC.a);
   col=mix(col,vec3(.23,.36,.52),smoothstep(18.,52.,length(cameraPosition-vP))*.91);
   gl_FragColor=vec4(col,1.);
 }`;
 const boatLamp={value:new Vector3(-3,1,5)};
 const mat=new ShaderMaterial({vertexShader:vert,fragmentShader:frag,side:DoubleSide,uniforms:{boatLamp}});
 class Model {
   constructor(target) {
     this.target=target;
     this.p=[];this.colors=[];this.norm=[];this.indices=[];
     this.origin=[0,0,0];this.angle=0;this.c=1;this.s=0;
   }
   point(x,y,z){
     const o=this.origin;
     return [o[0]+this.c*x+this.s*z,o[1]+y,o[2]-this.s*x+this.c*z];
   }
   frame(x,y,z,a,build) {
     const o=this.origin,old=this.angle;
     this.origin=this.point(x,y,z);
     this.angle+=a;this.c=cos(this.angle);this.s=sin(this.angle);
     build();
     this.angle=old;this.origin=o;this.c=cos(old);this.s=sin(old);
   }
   face(a,b,c,color,d){
     const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],
       x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2];
     const nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x;
     const s=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);
     const ax=(this.c*nx+this.s*nz)*s,az=(this.c*nz-this.s*nx)*s;
     const o=this.origin,i=this.p.length/3;
     for(const v of d?[a,b,c,d]:[a,b,c]){
       this.p.push(o[0]+this.c*v[0]+this.s*v[2],o[1]+v[1],o[2]-this.s*v[0]+this.c*v[2]);
       this.norm.push(ax,ny*s,az);
       this.colors.push(color>>16&255,color>>8&255,color&255,color&0x1000000?255:0);
     }
     this.indices.push(i,i+1,i+2);if(d)this.indices.push(i,i+2,i+3);
   }
   quad(a,b,c,d,col){this.face(a,b,c,col,d)}
   box(x,y,z,w,h,d,col,angle=0){
     if(angle)return this.frame(x,y,z,angle,()=>this.box(0,0,0,w,h,d,col));
     w/=2;h/=2;d/=2;
     const a=[x-w,y-h,z-d],b=[x+w,y-h,z-d],c=[x+w,y+h,z-d],e=[x-w,y+h,z-d];
     const f=[x-w,y-h,z+d],g=[x+w,y-h,z+d],j=[x+w,y+h,z+d],k=[x-w,y+h,z+d];
     this.quad(f,g,j,k,col);this.quad(b,a,e,c,col);
     this.quad(g,b,c,j,col);this.quad(a,f,k,e,col);
     this.quad(k,j,c,e,col);this.quad(a,b,g,f,col);
   }
   rod(a,b,r,col,n=8,r2=r,cap=true){
     let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=hypot(x,y,z);
     if(l<1e-5)return;
     x/=l;y/=l;z/=l;
     const h=hypot(x,z),ux=h>1e-5?z/h:1,uz=h>1e-5?-x/h:0,
      vx=y*uz,vy=z*ux-x*uz,vz=-y*ux;
     let p,q;
     for(let i=0;i<=n;i++){
       const t=i*TAU/n,dx=ux*cos(t)+vx*sin(t),dy=vy*sin(t),dz=uz*cos(t)+vz*sin(t);
       const A=[a[0]+r*dx,a[1]+r*dy,a[2]+r*dz], B=[b[0]+r2*dx,b[1]+r2*dy,b[2]+r2*dz];
       if(i){
         this.quad(p,A,B,q,col);
         if(cap){this.face(a,A,p,col);this.face(b,q,B,col)}
       }
       p=A;q=B;
     }
   }
   cyl(x,y,z,r,h,col,n=12,r2=r){this.rod([x,y-h/2,z],[x,y+h/2,z],r,col,n,r2)}
   line(pts,r,col,n=6,r2=r){
     for(let i=1;i<pts.length;i++)this.rod(pts[i-1],pts[i],r+(r2-r)*(i-1)/(pts.length-1),col,n,r+(r2-r)*i/(pts.length-1),false)
   }
   oval(x,y,z,w,h,d,col,detail=0,noise=0,a=0){
     const data=ico[detail],cs=cos(a),sn=sin(a);
     const pt=i=>{
       let k=noise?1+noise*sin(data[i]*47+data[i+1]*28+data[i+2]*9+x):1;
       return [x+k*(w*data[i]*cs+d*data[i+2]*sn),y+h*data[i+1]*k,z+k*(d*data[i+2]*cs-w*data[i]*sn)];
     };
     for(let i=0;i<data.length;i+=9)this.face(pt(i),pt(i+3),pt(i+6),col);
   }
   // Lit ink drawings and soft contact shadows on the horizontal and vertical planes.
   plane(x,y,z,w,h,tex,tilt=0,opacity=1){
     const shader=new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,
       uniforms:{art:{value:tex},opacity:{value:opacity}},
       vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
       fragmentShader:'varying vec2 u;uniform sampler2D art;uniform float opacity;void main(){vec4 c=texture2D(art,u);gl_FragColor=vec4(c.rgb,c.a*opacity);}'});
     const m=new Mesh(new THREE.PlaneGeometry(w,h),shader);
     m.rotation.order='YXZ';m.rotation.y=this.angle;m.rotation.x=tilt;
     m.position.set(...this.point(x,y,z));
     this.target.add(m);return m;
   }
   shadow(x,y,z,w,d,k=.82){this.plane(x,y+.004,z,w,d,shadowTex,-PI/2,k)}
   finish(){
     const g=new BufferGeometry();
     g.setAttribute('position',new BufferAttribute(new Float32Array(this.p),3));
     g.setAttribute('normal',new BufferAttribute(new Float32Array(this.norm),3));
     g.setAttribute('paint',new BufferAttribute(new Uint8Array(this.colors),4,true));
     g.setIndex(this.indices);
     const obj=new Mesh(g,mat);
     this.target.add(obj);
     this.p=[];this.colors=[];this.norm=[];this.indices=[];
     return obj;
   }
 }
 function texture(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   draw(c.getContext('2d'),w,h);
   const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
 }
 function radial(stops){
   return texture(128,128,g=>{
     let grad=g.createRadialGradient(64,64,0,64,64,64);
     for(const [k,col] of stops)grad.addColorStop(k,col);
     g.fillStyle=grad;g.fillRect(0,0,128,128);
   })
 }
 const shadowTex=radial([[0,'#0f0a19'],[.36,'#120916b0'],[1,'#0d061800']]);
 const hazeTex=radial([[0,'#fff'],[.12,'#ffffffe0'],[.32,'#ffffff66'],[.62,'#ffffff1f'],[1,'#ffffff00']]);
 function halo(group,p,col,w,h=w,opacity=.34){
   const m=new THREE.Sprite(new THREE.SpriteMaterial({map:hazeTex,color:col,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending}));
   m.position.set(...p);m.scale.set(w,h,1);group.add(m);return m;
 }
 return {Model,lit,rand,range,pick,mix,tint,texture,radial,halo,boatLamp,TAU};
})();
