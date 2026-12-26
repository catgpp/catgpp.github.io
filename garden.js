/* The plants are made of folded, irregular leaves. Small changes use
 * a fixed seed, so the garden keeps its shape across visits. */
'use strict';
function buildGarden(scene,home) {
 const {Model,rand,range,pick,tint,lit,halo,TAU,mix}=Craft;
 const {sin,cos,PI,pow,abs,max,min,sqrt}=Math;
 const m=new Model(scene);
 const base=[0x172936,0x24363f,0x283948,0x334a56,0x324149];
 const green=[0x145042,0x166957,0x266455,0x104245,0x346b51];
 function blade(o,r,h,w,a,c){
   const v=cos(a),u=sin(a),[x,y,z]=o;
   const tip=[x+v*r,y+h,z+u*r],A=[x+v*r*.37-w*u,y+h*.69,z+u*r*.37+w*v],B=[A[0]+2*w*u,A[1],A[2]-2*w*v];
   m.face(o,tip,A,c);m.face(o,B,tip,tint(c,.83));
 }
 function shrub(x,y,z,r,style=green){
   for(let j=0;j<42;j++){
     let t=rand(),a=j*2.399,h=range(.7,1.17);
     blade([x+cos(a)*r*t*.22,y,z+sin(a)*r*t*.22],t*r*.89,r*h*(1.21-t*t),r*range(.043,.136),a,pick(style));
   }
 }
 function stone(x,y,z,r,h,k=1){
   const a=range(0,TAU),v=pick(base);
   m.oval(x,y,z,r,h,r*k,v,0,.21,a);
   m.oval(x,y+h*.49,z,r*.83,h*.62,r*k*.79,tint(v,1.39),0,.13,a);
   if(rand()<.82){
     m.oval(x,y+h*.887,z,r*.51,h*.283,r*.513,pick(green),0,.18);
     shrub(x,y+h*.94,z,r*range(.41,.81));
   }
 }
 function willowIslet(x,y,z,r){
   for(let i=0;i<24;i++){
     let a=TAU*i/24,b=range(.31,1.18)*r;
     let k=range(.35,.9);
     stone(x+cos(a)*b,y,z+sin(a)*b*.55,k,k*range(.46,1.14),1.26)
   }
 }
 willowIslet(-6.1,0,-3.4,3.13);
 willowIslet(5.64,0,-1.76,2.56);
 for(let i=0;i<14;i++){
   let a=i*TAU/14;
   stone(4.22+cos(a)*1.56,0,3.372+sin(a)*.96,range(.273,.77),range(.286,.842));
 }
 for(let x of [-3.97,3.99])for(let i=0;i<6;i++)stone(x+range(-.29,.32),0,range(1.85,3.74),range(.26,.514),range(.31,.65));
 shrub(-3.94,.723,2.299,.79);shrub(-3.781,.703,2.08,.66);
 // Pots of bamboo, including the tiny pot on the writing desk.
 function plant(x,y,z,k){
   m.cyl(x,y+.19*k,z,.152*k,.373*k,0x274954,13,.244*k);
   m.cyl(x,y+.369*k,z,.258*k,.072*k,0x467a77,14);
   m.cyl(x,y+.412*k,z,.229*k,.035*k,0x291f29,10);
   for(let j=0;j<8;j++){
     let a=j*2.4,dx=cos(a)*range(.08,.378)*k,dz=sin(a)*range(.08,.37)*k,h=range(.32,.89)*k;
     let o=[x,y+.417*k,z],p=[x+dx,y+.41*k+h,z+dz];
     m.rod(o,p,k*.013,0x616634,5);
     for(let i=0;i<6;i++)blade(mix(o,p,range(.38,1)),k*range(.12,.32),k*range(-.096,.18),k*.065,a+i*2.35,pick([0x507a3f,0x5b8c38,0x5c8139,0x1c6042]));
   }
   m.shadow(x,y,z,.89*k,.71*k)
 }
 plant(-2.96,.674,1.876,1.173);plant(2.318,.752,.694,.86);
 plant(-1.87,.748,-1.314,1.31);plant(2.949,.679,-.366,1.19);
 plant(1.73,2.885,-1.886,.42);plant(-1.321,1.557,.798,.331);
 // Ink-dark boughs and cloud-shaped groups of leaves.
 function limb(nodes,rads,c){
   for(let i=1;i<nodes.length;i++){
     m.rod(nodes[i-1],nodes[i],rads[i-1],c,8,rads[i],false);
     let k=rads[i];m.oval(...nodes[i],k*1.08,k*1.21,k*1.08,c,0,.15)
   }
 }
 const blossom=[0x611c38,0x91334d,0xc44858,0xdf5361,0xf57679,0xff9d88,0xffb5aa];
 const pine=[0x0d232d,0x0b343d,0x114943,0x155558,0x24665c,0x387562,0x54835d];
 function cloud(x,y,z,w,h,d,palette,count){
   const a=range(-.45,.45);
   for(let i=0;i<9;i++){
     const s=range(-.61,.61),t=range(-.61,.61);
     m.oval(x+s*w,y+h*range(-.35,.43),z+t*d,w*range(.34,.54),h*range(.49,.81),d*.541,pick(palette.slice(0,4)),0,.163,a)
   }
   for(let i=0;i<count;i++){
     let t=range(0,TAU),v=range(-1,1),u=sqrt(1-v*v),r=range(.81,1.23);
     let X=x+r*u*w*cos(t),Y=y+v*h*r,Z=z+r*u*d*sin(t);
     let k=range(.034,.126)*(palette===pine?1.31:.88);
     const color=palette[Math.max(0,Math.min(6,Math.round(2.69+2.39*v+range(-1.69,1.69)-cos(t)*.69)))];
     const vec=[k*cos(t),k*range(-1.1,1.01),k*sin(t)];
     const p=[X-vec[0],Y-vec[1],Z-vec[2]],q=[X+vec[0],Y+vec[1],Z+vec[2]];
     m.face(p,[X+vec[2],Y+k*.36,Z-vec[0]],q,color);
     m.face(q,[X-vec[2],Y-k*.436,Z+vec[0]],p,tint(color,1.085))
   }
 }
 function twigs(x,y,z,k,dir,palette){
   let o=[x,y,z];
   for(let i=0;i<5;i++){
     const t=i*2.4,spread=(i===0?.1:range(.56,1.43))*k;
     const p=[x+cos(t)*spread+dir*k*.27,y+range(.21,.8)*k,z+sin(t)*spread*.82];
     limb([o,mix(o,p,.54).map((a,j)=>j===1?a-.13:a),p],[.086*k,.052*k,.013],0x361f2c);
     cloud(...p,range(.71,1.08)*k,range(.31,.56)*k,.69*k,palette,205);
   }
 }
 // The cherry tree on the rocky bank, bent over the eaves.
 const bark=0x3d2430;
 limb([[4.84,0,-.77],[4.64,1.35,-.872],[4.97,2.551,-1.1],[4.53,3.461,-1.45],[4.67,4.377,-1.83],[3.98,5.26,-1.87],[3.63,6.59,-2.21]],[.437,.295,.258,.201,.181,.143,.059],bark);
 for(let [p0,p1,p2,p3,k] of [
   [[4.598,3.32,-1.393],[4.059,3.8,-.599],[3.93,4.726,.072],[3.21,5.109,.376],.73],
   [[4.749,4.411,-1.869],[5.088,4.973,-1.149],[5.305,5.66,.013],[5.022,6.303,.39],1.1],
   [[4.125,5.116,-1.723],[3.017,5.57,-1.797],[2.705,6.288,-1.334],[1.549,6.741,-1.03],1.12],
   [[4.97,2.551,-1.1],[5.326,3.209,-.313],[5.505,3.784,.379],[5.522,4.484,.564],.914],
   [[3.9,5.45,-1.92],[3.493,6.434,-2.064],[3.967,7.353,-2.052],[3.971,7.58,-2.347],1.27],
   [[4.775,2.121,-.942],[5.58,2.522,-1.8],[6.44,2.582,-1.83],[6.774,3.141,-1.681],.986]
 ]){
   limb([p0,p1,p2,p3],[.14,.111,.081,.028],bark);
   twigs(...p3,k,-.55,blossom);
 }
 // Smaller azalea tucked behind the western corner, with dark pines further out.
 limb([[-4.83,.04,-2.49],[-4.76,1.03,-2.312],[-4.315,1.729,-2.112],[-4.87,2.42,-2.351]],[.19,.144,.12,.05],bark);
 twigs(-4.87,2.28,-2.351,.78,-.65,pine);
 twigs(-5.406,1.306,-2.14,.67,-.66,pine);
 for(let [x,y,z,k] of [[4.531,.723,3.311,.71],[-4.52,.719,-.535,.584],[-5.32,.142,-.613,.53],[5.872,.454,4.027,.77],[-3.39,.608,-2.869,.569]]){
   cloud(x,y,z,k,.48*k,k*.74,pine,206);
 }
 // Opening petals are formed as pairs of faces, with an upturned tip.
 function lotus(x,z,k){
   const y=range(.134,.283)*k;
   m.rod([x,0,z],[x,y,z],.011,0x2e6439,5);
   for(let j=0;j<14;j++){
     const a=j*TAU/7+(j>6?.468:0);
     const t=j<7?.171:.091,dx=cos(a),dz=sin(a);
     const tip=[x+dx*k*t,y+(j<7?.099:.24)*k,z+dz*k*t];
     const A=[x+k*(dx*t*.66+dz*.054),y+.062*k,z+k*(dz*t*.66-dx*.054)];
     const B=[A[0]-k*dz*.108,A[1],A[2]+k*dx*.108];
     m.face([x,y,z],A,tip,lit(j<7?0xd9507b:0xffadb0));m.face([x,y,z],B,tip,lit(j<7?0xff94af:0xffd1c9))
   }
   m.oval(x,y+.104*k,z,.061*k,.047*k,.061*k,lit(0xffcf6a),1);
 }
 function pads(x,z,k,n){
   for(let i=0;i<n;i++){
     const a=rand()*TAU,r=sqrt(rand())*k,X=x+cos(a)*r,Z=z+sin(a)*r*.76;
     const R=range(.129,.376),Y=range(.007,.043),shade=pick([0x114736,0x235e49,0x3a7965,0x1b5d48]);
     let last;
     for(let j=0;j<=11;j++){
       let u=j*TAU/12+a, P=[X+R*cos(u),Y+R*range(.008,.092),Z+R*sin(u)];
       if(last)m.face([X,Y,Z],last,P,tint(shade,range(.91,1.047)));
       last=P;
     }
     if(i%6===0)lotus(X,Z,range(.61,1.173))
   }
 }
 for(let set of [[-6.48,4.102,1.033,15],[-6.291,6.148,1.521,19],[2.045,5.633,1.096,11],[4.358,5.282,1.14,20],[4.151,7.3,1.207,16],[-4.907,1.328,.97,12],[-1.4,7.593,1.364,17],[6.09,6.173,1.56,22]])pads(...set);
 for(let i=0;i<80;i++){
   let t=range(0,TAU),r=range(.83,3.32);
   let x=4.072+r*cos(t),z=3.11+r*sin(t);
   const k=range(.012,.053);
   const y=x<4.18 && z<3.3?.692:.032;
   m.face([x-k,y,z-k*.72],[x+k,y+.006,z],[x-k*.42,y,z+k*.54],pick([0xf7a1a2,0xf27288,0xe795a7]))
 }
 // A dusting of petals over the bronze eaves.
 for(let i=0;i<123;i++){
   const s=range(.13,.961),v=range(.249,.99),x=s*(1.32+2.14*v),z=-.5+2.66*v;
   const y=3.65+1.69*pow(1-v,1.87)+.54*pow(s,4)*pow(v,2.35)+.08*pow(x/3.46,4);
   const k=range(.012,.041);
   m.face([x-k,y,z-k*.72],[x+k,y+.005,z],[x-k*.42,y,z+k*.51],pick([0xe98e96,0xfca19e,0xeb7794]));
 }
 m.finish();
}
