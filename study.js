/* A small timber study on the lake. No models or textures are fetched. */
'use strict';
function buildStudy(scene){
 const {Model,rand,range,pick,tint,lit,halo,texture,TAU,mix}=Craft;
 const {sin,cos,PI,pow,abs,max,min}=Math;
 const m=new Model(scene);
 const box=m.box.bind(m),rod=m.rod.bind(m),cyl=m.cyl.bind(m),orb=m.oval.bind(m),line=m.line.bind(m);
 const wood=0x7d3724,beams=0x562423,dark=0x381e20,brass=0xe5a04e,bronze=0x9d5428;
 const tiles=0x244160,edge=0x385974;
 const deck=.67, gold=lit(0xffc365);
 const lamps=[];
 const block=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c);
 function lantern(model,x,y,z,k=1,small=false){
   const c=small?0xffa141:0xff6524;
   model.frame(x,y,z,0,()=>{
     const lat=[[-.34,.102],[-.28,.205],[-.18,.238],[0,.248],[.18,.238],[.28,.205],[.34,.102]];
     for(let j=0;j<lat.length-1;j++){
       const [a,r]=lat[j],[b,s]=lat[j+1];
       model.cyl(0,k*(a+b)/2,0,k*r,k*(b-a),lit([c,0xff9a39,0xffc358,0xffc358,0xff9a39,c][j]),16,s*k);
     }
     for(const [h,r] of lat.slice(1,-1))model.cyl(0,h*k,0,(r+.003)*k,.013*k,lit(0xe16a2b),18);
     for(let i=0;i<8;i++){
       let a=i*TAU/8;
       model.line(lat.map(([y,r])=>[k*r*cos(a),y*k,k*r*sin(a)]),k*.009,0xa33917,4);
     }
     for(let s of [-1,1]){
       model.cyl(0,s*.334*k,0,.136*k,.064*k,dark);
       model.cyl(0,s*.358*k,0,.114*k,.025*k,brass);
     }
     if(!small){
       model.cyl(0,-.424*k,0,.018*k,.143*k,bronze);
       model.oval(0,-.50*k,0,.052*k,.065*k,.052*k,brass);
       model.cyl(0,-.672*k,0,.048*k,.273*k,0xcd2916,9,.025*k);
     }
   });
   lamps.push(halo(model.target,model.point(x,y,z+.04),0xff7936,2.36*k,2.3*k,.55));
 }
 function roof(){
   const W=3.46,D=2.66,Y=3.6,Z=-.5,A=1.32;
   function point(side,s,v,dy=0){
     let x=side<2?s*(A+(W-A)*v):(side===2?1:-1)*(A+(W-A)*v);
     let z=side<2?(side===0?1:-1)*D*v:s*D*v;
     return [x,Y+dy+1.69*pow(max(0,1-v),1.87)+.54*pow(abs(s),4)*pow(v,2.35)+.08*pow(abs(x/W),4),Z+z];
   }
   for(let side=0;side<4;side++){
     const N=side<2?38:28;
     for(let i=0;i<N;i++){
       const a=i*2/N-1,b=(i+1)*2/N-1,mid=(a+b)/2;
       let tileColor=tint(tiles,range(.87,1.05));
       for(let j=0;j<9;j++){
         const t=j/9,u=(j+1)/9;
         const p=point(side,a,t),q=point(side,b,t),r=point(side,b,u),s=point(side,a,u);
         if(j===0&&side>1)m.face(p,r,s,tileColor);else m.quad(p,q,r,s,tint(tileColor,range(.92,1.04)));
         if(j>0 && i%2===0) m.quad(point(side,a,t,.009),point(side,b,t,.009),point(side,b,t+.009,.009),point(side,a,t+.009,.009),0x152a42);
         const path=(offset,h,v)=>point(side,a+offset,v,h);
         // Half-round ridge tiles and dark cap ends.
         for(let d of [-1,1]){
           m.quad(path(d*.016,.005,t),path(0,.043,t),path(0,.043,u),path(d*.016,.005,u),d===-1?0x41627c:0x21314e)
         }
       }
       const e=point(side,a,1),f=point(side,b,1),g=point(side,a,1,-.183),h=point(side,b,1,-.183);
       m.quad(e,f,h,g,0x203047);
       m.quad(g,h,point(side,b,.83,-.18),point(side,a,.83,-.18),wood);
       rod(point(side,a,1.002,-.155),point(side,b,1.002,-.155),.017,brass,5,.017,false);
       rod(point(side,a,1.01,-.008),point(side,a,1.027,-.008),.054,edge,8);
       rod(point(side,mid,.8,-.22),point(side,mid,.983,-.225),.044,wood,6);
     }
   }
   for(let x of [-1,1])for(let s of [-1,1]){
     let path=[];
     for(let i=0;i<=16;i++)path.push(point(s===1?0:1,x,i/16,.058));
     const [X,y,z]=path.at(-1);path.push([X+x*.136,y+.137,z+s*.18],[X+x*.22,y+.32,z+s*.255]);
     line(path,.088,0x24394f,9,.056);
     line(path.map(([a,b,c])=>[a,b+.066,c]),.026,0xc99b57,6,.01);
     orb(X+x*.229,y+.335,z+s*.25,.058,.098,.056,brass,1);
     cyl(X,y-.32,z,.012,.46,bronze);
     cyl(X,y-.57,z,.09,.123,brass,10,.04);
     cyl(X,y-.7,z,.008,.13,brass);
     box(X,y-.88,z,.068,.25,.016,0xc73b21,.7);
   }
   const ridge=[[-1.88,5.89],[-1.77,5.64],[-1.54,5.47],[-1.21,5.392],[0,5.355],[1.21,5.392],[1.54,5.47],[1.77,5.64],[1.88,5.89]];
   for(let i=0;i<ridge.length-1;i++){
     let [x,y]=ridge[i],[a,b]=ridge[i+1];
     for(let s of [-1,1])m.quad([x,y,Z+s*.1],[a,b,Z+s*.1],[a,b-.18,Z+s*.1],[x,y-.18,Z+s*.1],edge);
     rod([x,y,Z],[a,b,Z],.115,0x304d66,10);
     rod([x,y+.075,Z],[a,b+.075,Z],.05,brass,7);
   }
   for(let s of [-1,1]){
     orb(1.89*s,5.92,Z,.105,.145,.1,0xaf7841,1);
     for(let i=0;i<3;i++)orb((1.68-i*.185)*s,5.39-i*.15,Z+.12,.064,.129,.064,bronze);
   }
   cyl(0,5.54,Z,.176,.18,edge,12,.081);
   orb(0,5.7,Z,.115,.155,.115,brass,1);
   cyl(0,5.89,Z,.047,.24,0xf4c57a,8,.004);
 }
 function frame(){
   // Timber surfaces are split into boards to catch the light individually.
   box(0,.34,.36,8.46,.37,5.96,dark);
   for(let i=0;i<31;i++){
     let x=(i-15)*.273;
     const cut=range(-1,1.7);
     for(let [start,end] of [[-2.62,cut],[cut,3.34]]){
       box(x,.59,(start+end)/2,.265,.16,end-start-.012,tint(0x895039,range(.76,1.06)));
       for(let k=0;k<3;k++){
         box(x+range(-.111,.111),.671,(start+end)/2+range(-.13,.13),.004,.002,(end-start)*range(.2,.7),0x854729)
       }
     }
     for(let z of [3.18,1.18,-.8])cyl(x,.6715,z,.014,.003,dark,6)
   }
   box(0,.45,3.343,8.55,.16,.128,wood);
   for(let s of [-1,1]){
     box(4.245*s,.46,.36,.14,.15,5.99,wood);
     for(let x of [-3.9,-2.73,-1.4,0,1.4,2.73,3.9]){
       let z=s>0?3.32:-2.48;
       cyl(x,.19,z,.125,.99,beams,10);
       for(let y of [.06,.34])cyl(x,y,z,.13,.064,dark,10)
     }
   }
   // Central room and lattice windows.
   box(0,.7,-.43,5.65,.083,4,0x884225);
   box(0,2.18,-2.29,5.23,2.96,.11,wood);
   box(0,3.47,-.47,5.78,.17,4.31,0x632a19);
   function window(x,z,w,a,pattern){
     m.frame(x,0,z,a,()=>{
       box(0,2.118,0,w,2.75,.068,wood);
       box(0,2.018,.041,w-.087,2.04,.022,lit(pattern?0xf8a257:0xffbe6e));
       const n=Math.round(w/.215);
       for(let i=0;i<=n;i++){
         let u=w*(i/n-.5);
         box(u,2.06,.079,i===0||i===n?.07:.027,2.22,.048,beams);
         if(i<n)for(let y of [1.18,2.83])box(u+w/n*.5,y,.08,.026,.29,.043,wood);
       }
       for(let y of [1.01,1.3,1.69,2.04,2.39,2.69,2.98,3.12])box(0,y,.082,w,.032,.05,beams);
       for(let y of [1,3.11])box(0,y,-.065,w,.095,.09,bronze);
       for(let i=0;i<=n;i++)box(w*(i/n-.5),2.04,-.06,.037,2.08,.06,beams);
       // The outer face catches the lantern light through the paper.
       box(0,2.04,-.043,w-.07,2.04,.016,lit(0xf99b51));
       for(let y of [1.22,1.43,1.78,2.06,2.34,2.69,2.92])box(0,y,-.07,w,.034,.042,beams);
     })
   }
   for(let s of [-1,1]){
     window(1.97*s,-2.184,1.22,0,false);
     window(2.578*s,-1.33,1.78,-s*PI/2,true);
     for(let z of [-2.23,-.43,1.37]){
       let x=s*2.58;
       cyl(x,.822,z,.217,.244,0x655d55,10,.193);
       cyl(x,2.23,z,.147,2.8,wood,12,.128);
       for(let y of [.988,1.039,2.98,3.264])cyl(x,y,z,.158,.044,brass,12);
       for(let i=0;i<3;i++){
         box(x,3.08+i*.14,z,.46+i*.24,.124,.38+i*.19,i===1?bronze:wood)
       }
       m.shadow(x,.743,z,.77,.72)
     }
     box(s*2.58,3.28,-.46,.236,.24,4.42,beams);
     box(s*2.58,3.16,-.46,.265,.038,4.28,brass);
     for(let z of [-2.23,1.37]){
       line([[s*2.54,2.6,z],[s*2.35,2.91,z],[s*2.12,3.06,z],[s*1.54,3.25,z]],.093,bronze,8,.068);
     }
     for(let z of [-.3,.2,.72,1.2]){
       box(s*2.58,.968,z,.075,.53,.045,beams);
     }
     for(let y of [.82,1.171])box(s*2.58,y,.47,.077,.069,1.81,wood);
   }
   for(let z of [-2.25,1.38]){
     box(0,3.315,z,6.21,.25,.258,wood);
     for(let y of [3.18,3.39])box(0,y,z,6.32,.035,.298,brass);
     for(let i=-10;i<=10;i++)box(.237*i,3.29,z+.14,.116,.118,.04,beams);
   }
   for(let s of [-1,1]){
     const x=2.15*s;
     cyl(x,3.176,1.74,.012,.402,dark);
     lantern(m,x,2.69,1.74,.94);
   }
 }

 function books(model,x,y,z,k,n,angle=0){
   model.frame(x,y,z,angle,()=>{
     let h=0;
     for(let j=0;j<n;j++){
       let a=range(-.22,.22),c=pick([0x184754,0x24456b,0x7c2817,0x495c37,0x943e2e,0x383649]);
       model.frame(0,h,0,a,()=>{
         const r=range(.36,.54)*k,t=range(.065,.104)*k;
         for(let f of [0,t])model.box(0,f,0,r,.013*k,k*.33,c);
         model.box(0,t*.5,0,r*.963,t*.91,k*.293,0xdcb479);
         model.box(0,t*.5,k*.165,r,t,k*.02,c);
         for(let s of [-1,1])model.box(s*r*.39,t*.5,k*.18,k*.011,t,k*.006,brass);
         h+=t+.014*k
       })
     }
   })
 }
 function interior(){
   // Paper windows and shelves, grouped in three bays along the back wall.
   const darks=[0x844130,0x273450,0x394957,0xb86f39,0x3b5552,0x942f19,0x9a643c,0x595746,0x503450];
   function bookcase(x,y,z,w,rows,ang){
     m.frame(x,y,z,ang,()=>{
       const h=rows*.51;
       box(0,h/2,-.176,w,h,.04,0x251220);
       for(let s of [-1,1])box(w*s*.5,h*.5,0,.056,h,.418,beams);
       for(let i=0;i<=rows;i++){
         const u=i*.51;
         box(0,u,0,w+.083,.052,.436,wood);
         box(0,u+.014,.221,w+.08,.021,.017,bronze);
         if(i===rows)break;
         let l=-w*.5+.07;
         if(i===1||i===3){books(m,l+.21,u+.04,.029,.86,4);l+=.5}
         while(l<w*.5-.13){
           const t=range(.058,.123),H=range(.297,.46),hue=pick(darks),depth=range(.128,.209);
           box(l+t*.5,u+H/2+.026,depth-.133,t-.005,H,.266,hue);
           if(rand()<.58)box(l+t*.5,u+H*.69,depth+.005,t*.55,H*.29,.01,0xe4bb7e);
           for(let j=0;j<2;j++)box(l+t*.5,u+.068+j*.025,depth+.009,t*.92,.008,.009,brass);
           l+=t;
         }
       }
       box(0,h+.05,0,w+.132,.06,.48,bronze);
     })
   }
   bookcase(1.65,.76,-1.89,1.51,4,0);
   bookcase(-2.33,.76,-.45,1.37,2,PI/2);
   // Centred ink panel with the actual four-unit example.
   const slate=texture(834,580,(g,w,h)=>{
     g.fillStyle='#123238';g.fillRect(0,0,w,h);
     const grd=g.createRadialGradient(100,30,5,345,136,520);
     grd.addColorStop(0,'#4e644c');grd.addColorStop(1,'#153437');g.fillStyle=grd;g.fillRect(0,0,w,h);
     g.fillStyle='#fff2b9';g.font='italic 50px Georgia, serif';g.fillText('One bit',52,84);
     g.fillStyle='#f7eccb';g.font='italic 66px Georgia, serif';g.fillText('(S₂ − S₄) / S₄  →',49,193);
     g.textAlign='center';g.font='italic 76px Georgia, serif';g.fillStyle='#ffd386';g.fillText('2',666,127);g.fillText('13',666,221);g.fillRect(613,148,110,4);
     g.textAlign='left';g.fillStyle='#e8e4c8';g.font='38px Georgia, serif';g.fillText('A    B    C    D',64,349);g.fillText('3     3     3     4',65,406);
     g.fillText('E[X] = 3/4',58,518);
     g.strokeStyle='#eee9cf';g.lineWidth=3;
     g.beginPath();g.moveTo(370,269);g.lineTo(370,509);g.lineTo(780,509);g.stroke();
     g.setLineDash([14,10]);g.strokeStyle='#a8d4bd';g.beginPath();g.moveTo(370,445);g.lineTo(770,445);g.stroke();g.setLineDash([]);
     g.strokeStyle='#ffc777';g.lineWidth=5;g.beginPath();
     for(let x=0;x<360;x++){
       let y=445-168/(1+x*.035);g.lineTo(x+392,y+rand()*2)
     }
     g.stroke();
     for(let i=0;i<26000;i++){g.fillStyle=rand()>.5?'#0a232724':'#e4d3a715';g.fillRect(rand()*w,rand()*h,2,2)}
   });
   m.frame(-.26,2.126,-2.036,0,()=>{
     box(0,0,0,2.23,1.61,.09,0x3b201b);
     m.plane(0,0,.055,2.11,1.465,slate);
     for(let s of [-1,1]){
       box(1.08*s,0,.06,.052,1.58,.07,bronze);
       box(0,.764*s,.06,2.225,.05,.07,bronze)
     }
     box(-.19,-.805,.106,1.84,.059,.218,wood);
     for(let i=0;i<4;i++)box(-.73+i*.18,-.754,.154,.117,.026,.027,0xffedc9,range(-.4,.4))
   });
   // Round study rug, its stitched border, a high-backed chair.
   m.frame(0,.75,0,0,()=>{
     cyl(0,0,0,1.42,.01,0x762425,40);
     cyl(0,.006,0,1.36,.012,bronze,40);
     cyl(0,.012,0,1.32,.01,0x842b1e,40);
     for(let j=0;j<24;j++)box(cos(j*TAU/24)*1.25,.021,sin(j*TAU/24)*1.25,.047,.003,.047,brass,j*TAU/24)
   });
   m.frame(.07,.768,-.593,-.09,()=>{
     box(0,.425,0,.57,.093,.518,wood);
     box(0,.491,0,.505,.073,.48,0x345452);
     box(0,.887,-.24,.52,.456,.078,wood);
     box(0,.895,-.197,.41,.32,.019,0x263e40);
     for(let x of [-.226,.226]){
       box(x,.228,.206,.05,.457,.056,beams);
       box(x,.564,-.215,.06,1.12,.063,beams)
     }
   });
   const desk=1.527;
   m.shadow(0,.777,.52,3.72,2,.93);
   for(let s of [-1,1])for(let z of [.05,.846]){
     box(1.36*s,1.07,z,.119,.728,.128,beams);
     box(1.36*s,.828,z,.128,.05,.155,bronze);
     cyl(1.36*s,.796,z,.103,.081,wood)
   }
   box(0,1.468,.44,3.153,.118,1.115,wood);
   box(0,1.528,.44,3.107,.013,1.084,0xbb7b47);
   box(0,1.343,.865,2.865,.211,.117,beams);
   for(let x of [-.914,0,.914]){
     box(x,1.336,.949,.84,.158,.034,wood);
     orb(x,1.334,.989,.046,.044,.028,brass)
   }
   // Laptop screen with a few bars and a small dot grid.
   const code=texture(420,260,(g,w,h)=>{
     g.fillStyle='#0b2334';g.fillRect(0,0,w,h);
     for(let i=0;i<3;i++){g.fillStyle=['#fa7151','#febb45','#55d4ba'][i];g.beginPath();g.arc(20+16*i,15,4,0,TAU);g.fill()}
     g.fillStyle='#234052';g.fillRect(0,29,w,2);
     for(let i=0;i<13;i++){
       let x=16+Math.floor(rand()*3)*10;
       for(let j=0;j<3;j++){let l=range(10,51);g.fillStyle=pick(['#5cd9c6','#b6ebe5','#f9b34e','#ef8e75']);g.fillRect(x,56+i*14,l,4);x+=l+5}
     }
     for(let i=0;i<6;i++)for(let j=0;j<6;j++){
       g.fillStyle=i===j?'#ff9f5e':i+j===5?'#4fc1bf':'#2c5364';g.fillRect(237+i*26,63+j*26,19,19);
     }
   });
   m.frame(.515,desk+.013,.524,.21,()=>{
     box(0,.02,0,.808,.028,.499,0x48556a);
     box(0,.264,-.232,.824,.524,.032,0x222a3e);
     m.plane(0,.273,-.208,.769,.456,code);
     for(let x=-5;x<=5;x++)for(let z=-2;z<2;z++)box(x*.061,.042,z*.05,.054,.009,.041,0x151723);
     box(0,.038,.162,.256,.007,.105,0x90939a)
   });
   m.frame(-.28,desk+.022,.678,.075,()=>{
     box(0,0,0,.787,.03,.415,0x392221);
     for(let s of [-1,1]){
       box(.188*s,.037,0,.364,.066,.39,0xffebc7);
       for(let j=0;j<7;j++)box(.18*s,.073,.041*j-.132,range(.146,.28),.003,.008,0x735039);
     }
     box(.19,.092,.14,.248,.025,.022,dark,.38)
   });
   books(m,1.226,1.549,.325,1.12,4,.026);
   books(m,-1.257,1.549,.256,1.18,3,-.04);
   cyl(-.8,1.574,.623,.155,.062,0x65462e,16);
   rod([-.8,1.59,.62],[-.864,1.96,.567],.026,bronze);
   rod([-.864,1.96,.567],[-.664,2.067,.567],.024,brass);
   cyl(-.67,2.019,.569,.189,.128,0x196961,16,.074);
   cyl(-.67,1.954,.569,.191,.022,gold,16);
   orb(-.67,1.932,.569,.078,.07,.076,lit(0xffed9e),1);
   lamps.push(halo(scene,[-.665,1.919,.704],0xffab45,1.287,1.29,.47));
   // Cup, handle and porcelain rim.
   cyl(1.21,1.655,.796,.082,.198,0xd4e2d3,12,.097);
   cyl(1.21,1.756,.796,.083,.003,0x482419);
   let handle=[];for(let i=0;i<=8;i++)handle.push([1.302+.081*sin(PI*i/8),1.658+.064*cos(PI*i/8),.795]);
   line(handle,.012,0xf8f3d5);
   books(m,-1.92,.757,1.016,1.31,7,-.19);
   books(m,1.919,.757,.27,1.36,4,-.19);
 }
 function telescope(){
   const X=3.046,Z=1.507;
   m.shadow(X,deck,Z,1.67,1.24);
   m.frame(X,deck,Z,.22,()=>{
     for(let i=0;i<3;i++){
       let a=i*TAU/3-.36,L=[.49*cos(a),0,.49*sin(a)],U=[0,.996,0];
       rod(L,U,.03,wood,7,.052);
       rod(L,mix(L,U,.105),.039,bronze);
       rod(mix(L,U,.77),U,.051,brass);
       rod(mix(L,U,.54),[0,.54,0],.013,brass,6);
       orb(...L,.04,.05,.04,dark);
     }
     cyl(0,.99,0,.121,.152,bronze);
     cyl(0,1.126,0,.033,.23,brass);
     let a=[-.63,.883,0],b=[.74,1.56,0],at=t=>mix(a,b,t);
     rod(a,b,.07,0x163442,14,.131);
     rod(at(.216),at(.949),.108,0xbc7638,18,.137);
     for(let u of [.24,.52,.586,.84,.966])rod(at(u-.017),at(u+.017),.121+u*.035,brass,16);
     rod(at(-.063),at(.068),.071,dark,12);
     rod(at(1),at(1.04),.169,0x5c3427,16);
     rod(at(1.04),at(1.048),.135,0x18617e,16);
     rod(at(1.048),at(1.053),.114,0x4e8e96,16);
     rod([0,1.2,-.15],[0,1.2,.15],.089,bronze,10);
     orb(0,1.2,.16,.067,.068,.031,brass,1)
   })
 }
 function rail(x,z,len,a,n){
   m.frame(x,0,z,a,()=>{
     for(let y of [.83,1.18,1.315])box(0,y,0,len,y===1.315?.105:.046,y===1.315?.158:.05,y===1.315?wood:beams);
     for(let j=0;j<=n;j++){
       const p=-len/2+j*len/n;
       box(p,1.086,0,.121,.87,.125,wood);
       box(p,1.43,0,.159,.053,.166,bronze);
       box(p,1.519,0,.191,.081,.196,beams);
       orb(p,1.61,0,.083,.097,.085,brass,1);
       if(j<n)for(let t=1;t<5;t++)box(p+t*len/n/5,1.01,0,.036,.342,.041,wood);
     }
   })
 }
 function walk(){
   for(let x of [-3.52,3.84]){
     const z=x<0?2.8:2.69;
     box(x,.864,z,.28,.51,.28,beams);
     box(x,1.112,z,.45,.081,.45,wood);
     box(x,1.398,z,.301,.51,.301,lit(0xffca6b));
     for(let s of [-1,1])for(let d of [-1,1])box(x+s*.153,1.396,z+d*.152,.041,.51,.041,wood);
     box(x,1.68,z,.505,.071,.503,dark);
     m.frame(x,0,z,PI/4,()=>{cyl(0,1.777,0,.372,.154,0x325066,4,.071)});
     orb(x,1.9,z,.055,.094,.055,brass,1);
     lamps.push(halo(scene,[x,1.41,z+.24],0xff9e38,1.83,1.86,.42))
   }
   rail(-4,0,5.13,PI/2,4);
   rail(0,-2.5,8,0,6);
   rail(4,-1.02,3,PI/2,2);
   rail(3.002,3.12,1.91,0,2);
   for(let i=0;i<4;i++){
     const z=3.47+.295*i,y=.562-.136*i,x=-.894;
     box(x,y,z,2.93,.122,.302,tint(0x83442c,1-i*.055));
     box(x,y-.081,z,2.782,.044,.265,dark);
     for(let s of [-1,1])cyl(x+1.345*s,y*.55-.052,z,.091,y+.24,beams,8);
   }
   // Plank walkway on the east side.
   for(let i=0;i<22;i++){
     let x=4.365+i*.308;
     box(x,.579,1.519,.301,.167,1.97,tint(0x7d462b,range(.78,1.15)));
     if(i%4===0)for(let s of [-1,1])cyl(x,.25,1.5+s*.86,.117,.96,wood);
   }
   for(let z of [.597,2.45])rail(7.666,z,6.79,0,5)
 }
 function makeBoat(){
   const boat=new THREE.Group();scene.add(boat);
   const b=new Model(boat);boat.position.set(-3.42,0,4.64);boat.rotation.order='YXZ';boat.rotation.y=-.125;
   const side=(s,t,o=0)=>[2.212*t,.44+.43*t**4+o,s*(.681-.563*t**2)];
   function cross(s,t,i){
     let [x,y,z]=side(s,t);
     return [x*[.856,.94,.994,1][i],i===0?-.164:y*[0,.34,.825,1][i],z*[.68,.884,.991,1][i]]
   }
   for(let j=0;j<18;j++){
     let a=j/9-1,t=a+1/9;
     for(let s of [-1,1]){
       for(let i=0;i<3;i++)b.quad(cross(s,a,i),cross(s,t,i),cross(s,t,i+1),cross(s,a,i+1),[0x442322,wood,0x184654][i]);
       b.rod(side(s,a),side(s,t),.043,bronze,8,.043,false);
       b.rod(cross(s,a,2),cross(s,t,2),.016,brass,5,.016,false);
       if(j%3===0)b.rod(cross(s,a,1),side(s,a),.035,dark,6)
     }
     b.box(1.85*(a+t)/2,.164,0,.215,.129,max(.083,.978-1.04*((t+a)*.5)**2),0x754022)
   }
   for(let t of [-1,1]){
     for(let i=0;i<3;i++)b.quad(cross(-1,t,i),cross(1,t,i),cross(1,t,i+1),cross(-1,t,i+1),wood);
     b.box(1.064*t,.441,0,.38,.074,1.026,wood);
     b.box(t*2.21,.875,0,.122,.095,.349,wood);
   }
   b.rod([-1.51,.331,0],[-1.51,1.607,0],.033,wood);
   b.rod([-1.647,1.57,0],[-.95,1.57,0],.033,brass);
   b.cyl(-1.09,1.457,0,.009,.222,brass);
   lantern(b,-1.09,1.119,0,.759,true);
   books(b,1.022,.492,0,.981,3,.076);
   b.rod([.217,.712,-.84],[-1.173,.016,1.56],.031,0xb07a45,8);
   b.oval(-1.104,.05,1.459,.109,.066,.483,0x975023,1,.02,-.54);
   b.rod([1.81,.668,-.253],[2.039,.47,-1.33],.019,0xd2ae69,6);
   // Three folded-paper birds for the three parts of the workflow.
   function crane(x,y,z,k,angle){
     b.frame(x,y,z,angle,()=>{
       const v=(x,y,z)=>[x*k,y*k,z*k];
       for(let s of [-1,1]){
         b.face(v(-.37,.19,0),v(.26,.12,s*.25),v(.42,.38,0),0xffedbf);
         b.face(v(.22,.19,0),v(.43,.23,s*.147),v(-.076,.75,s*.688),0xf1d593);
         b.face(v(-.281,.21,0),v(.25,.167,s*.204),v(-.076,.75,s*.688),0xfff8dc);
         b.face(v(.232,.127,.132*s),v(.62,.763,0),v(.408,.28,0),0xfdeacc);
         b.face(v(-.27,.122,.108*s),v(-.883,.612,0),v(.038,.212,0),0xf4d3a8);
         b.face(v(.594,.689,s*.036),v(.62,.762,0),v(.837,.586,0),0xfffbcb);
       }
     })
   }
   crane(-.08,.24,.07,.85,.28);crane(.503,.27,.319,.51,.51);crane(.96,.749,.012,.377,.75);
   b.finish();
   Craft.boatLamp.value.set(-4.444,1.15,4.53);
   return boat;
 }
 function makeCat(){
   const cat=new THREE.Group();
   scene.add(cat);cat.position.set(1.099,.684,2.391);cat.rotation.y=.295;
   const b=new Model(cat),fur=0xffebcf,ginger=0xd66e26;
   m.shadow(1.099,.673,2.39,1.19,.82);
   b.oval(0,.32,-.1,.269,.34,.265,fur,2);
   b.oval(-.154,.232,-.124,.176,.203,.196,ginger,1);
   for(let s of [-1,1]){
     b.oval(.123*s,.114,.111,.085,.143,.114,fur,1);
     b.oval(.116*s,.061,.183,.095,.061,.118,fur,1);
   }
   b.oval(0,.546,.015,.249,.09,.233,0xb72c18,1);
   b.oval(0,.506,.243,.039,.046,.045,brass,1);
   b.finish();
   const head=new THREE.Group();cat.add(head);head.position.set(0,.724,.031);
   const c=new Model(head);
   c.oval(0,0,0,.299,.25,.26,fur,2);
   for(let s of [-1,1]){
     const a=[.059*s,.131,.131],p=[.263*s,.079,.084],q=[.254*s,.364,.004],r=[.156*s,.133,-.16];
     c.face(a,p,q,ginger);c.face(q,p,r,ginger);c.face(a,q,r,ginger);
     c.face([.126*s,.153,.153],[.236*s,.109,.11],[.233*s,.298,.047],0xf39e83);
     c.oval(s*.167,.129,-.011,.133,.112,.19,ginger,1);
     c.oval(s*.123,0,.236,.028,.043,.022,0x201627,1);
     c.oval(s*.117,.022,.253,.009,.009,.009,lit(0xffffff));
     for(let i=0;i<2;i++)c.rod([s*.172,-.082+i*.039,.194],[s*.361,-.092+i*.063,.186],.004,0x693f3e,4);
     c.line([[0,-.063,.265],[s*.032,-.098,.244],[s*.067,-.079,.243]],.007,dark,5)
   }
   c.oval(0,-.063,.256,.023,.018,.015,0x562429);
   c.finish();
   const tail=new THREE.Group();cat.add(tail);
   const d=new Model(tail);
   const pts=[[.107,.162,-.13],[.34,.123,-.122],[.49,.147,-.16],[.571,.24,-.24],[.568,.377,-.256],[.52,.442,-.254]];
   for(let i=1;i<pts.length;i++){
     let col=i%2?ginger:fur;
     d.rod(pts[i-1],pts[i],.065,col,7);d.oval(...pts[i],.07,.07,.07,col)
   }
   d.finish();
   return {head,tail}
 }
 frame();roof();interior();telescope();walk();
 const boat=makeBoat(),cat=makeCat();
 m.finish();
 return {lamps,boat,cat};
}
