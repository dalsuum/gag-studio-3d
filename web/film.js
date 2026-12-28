'use strict';
function stage(canvas){
const ctx=canvas.getContext('2d',{alpha:false}),{PI,sin,cos,min,max,abs}=Math,rad=PI/180,SS=[-1,1],root=[[0,0,0],[1,0,0],[0,1,0],[0,0,1]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const sat=t=>max(0,min(1,t)),E=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)};
function pt(t,x,y,z){return add(t[0],add(mul(t[1],x),add(mul(t[2],y),mul(t[3],z))))}
function rot(a,b,r){return [add(mul(a,cos(r*rad)),mul(b,sin(r*rad))),add(mul(b,cos(r*rad)),mul(a,-sin(r*rad)))]}
function T(t,x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){
 let [,i,j,k]=t;if(ry)[k,i]=rot(k,i,ry);if(rx)[j,k]=rot(j,k,rx);if(rz)[i,j]=rot(i,j,rz);
 return [pt(t,x,y,z),mul(i,s),mul(j,s),mul(k,s)]
}
let cam,words,depth,im,rgba,W,H;
function view(at,width,yaw,pitch){
 let a=rad*yaw,b=rad*pitch,k=[sin(a)*cos(b),sin(b),cos(a)*cos(b)],i=[cos(a),0,-sin(a)],j=cross(k,i);
 cam=[add(at,mul(k,width*2.1)),i,j,k]
}
function project(p){
 let d=sub(p,cam[0]),w=-dot(d,cam[3]);return [W*(.5+dot(d,cam[1])*2.1/w),H*.5-dot(d,cam[2])*W*2.1/w,1/w]
}
function triangle(a,b,c,col){
 let [ax,ay,az]=a,[bx,by,bz]=b,[cx,cy,cz]=c;
 let start=max(0,Math.ceil(min(ay,by,cy))),end=min(H-1,Math.floor(max(ay,by,cy)));
 if(start>end)return;let det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(abs(det)<.0001)return;
 let ux=((bz-az)*(cy-ay)-(cz-az)*(by-ay))/det,uy=((bx-ax)*(cz-az)-(cx-ax)*(bz-az))/det;
 let ab=(bx-ax)/(by-ay||.00001),bc=(cx-bx)/(cy-by||.00001),ca=(ax-cx)/(ay-cy||.00001);
 for(let y=start;y<=end;y++){
  let l=W,r=-1;
  if((y>=ay&&y<=by)||(y>=by&&y<=ay)){let x=ax+(y-ay)*ab;l=min(l,x);r=max(r,x)}
  if((y>=by&&y<=cy)||(y>=cy&&y<=by)){let x=bx+(y-by)*bc;l=min(l,x);r=max(r,x)}
  if((y>=cy&&y<=ay)||(y>=ay&&y<=cy)){let x=cx+(y-cy)*ca;l=min(l,x);r=max(r,x)}
  let from=max(0,Math.ceil(l-.0001)),to=min(W-1,Math.floor(r+.0001)),i=y*W+from,stop=y*W+to,z=az+(from-ax)*ux+(y-ay)*uy;
  for(;i<=stop;i++,z+=ux)if(z>=depth[i]){depth[i]=z;rgba[i]=col}
 }
}
function poly(p,n,c){
 if(dot(n,sub(cam[0],p[0]))<=0)return;
 let v=p.map(project);
 if(v.some(a=>a[2]<0)||v.every(a=>a[0]<0)||v.every(a=>a[0]>=W))return;
 let f=.797+.119*n[1]+.34*max(0,-.55*n[0]+.74*n[1]+.48*n[2]);
 let color=(0xff000000|min(255,(c>>16&255)*f)|(min(255,(c>>8&255)*f)<<8)|(min(255,(c&255)*(.93*f+.07)+4)<<16))>>>0;
 for(let i=2;i<v.length;i++)triangle(v[0],v[i-1],v[i],color)
}
function B(t,x,y,z,w,h,d,c,bv=0){
 const center=pt(t,x,y,z),u=t.slice(1),q=[w/2,h/2,d/2],b=min(bv,...q)*.991;
 function point(i,j,k,a,g,l){return add(center,add(mul(u[i],a),add(mul(u[j],g),mul(u[k],l))))}
 for(let i=0;i<3;i++){
  let j=(i+1)%3,k=(i+2)%3,s=q[j]-b,h=q[k]-b;
  for(let a of SS){
   let norm=mul(unit(u[i]),a),f=q[i]*a,p=(g,l,r)=>point(i,j,k,g,l,r);
   if(dot(norm,sub(cam[0],center))>0)poly([p(f,s,h),p(f,-s,h),p(f,-s,-h),p(f,s,-h)],norm,c);
   if(b)for(let v of SS)poly([p(f,v*s,h),p(f,v*s,-h),p(f-a*b,v*q[j],-h),p(f-a*b,v*q[j],h)],unit(add(mul(u[i],a),mul(u[j],v))),c)
  }
 }
 if(b)for(let i of SS)for(let j of SS)for(let k of SS){
  const a=(x,y,z)=>point(0,1,2,i*(q[0]-x),j*(q[1]-y),k*(q[2]-z));
  poly([a(0,b,b),a(b,0,b),a(b,b,0)],unit(add(add(mul(u[0],i),mul(u[1],j)),mul(u[2],k))),c)
 }
}
function C(t,x,y,z,r,h,c,n=14,r2=r){
 let a=[],b=[];for(let i=0;i<n;i++){let f=2*PI*i/n;a.push(pt(t,x+r2*cos(f),y+h/2,z+r2*sin(f)));b.push(pt(t,x+r*cos(f),y-h/2,z+r*sin(f)))}
 poly(a,unit(t[2]),c);poly(b,mul(unit(t[2]),-1),c);
 for(let i=0;i<n;i++){let j=(i+1)%n;poly([b[i],b[j],a[j],a[i]],unit(cross(sub(a[i],b[i]),sub(b[j],b[i]))),c)}
}
function rod(t,a,b,w,d,c){
 let u=pt(t,...a),v=pt(t,...b),r=sub(v,u),j=unit(r),i=unit(cross(j,abs(j[2])>.97?root[1]:root[3])),k=cross(i,j),s=Math.hypot(...t[1]);
 B([mul(add(u,v),.5),i,j,k],0,0,0,w*s,Math.hypot(...r),d*s,c,.008)
}
function label(t,x,y,z,txt,size,color){
 if(dot(t[3],sub(cam[0],pt(t,x,y,z)))<=0)return;
 let p=project(pt(t,x,y,z)),q=project(pt(t,x+.1,y,z));
 const widthRatio=min(1,Math.hypot(q[0]-p[0],q[1]-p[1])/(.21*W*Math.hypot(...t[1])*p[2]));
 if(widthRatio<.12)return;
 words.push([p[0]*720/W,p[1]*720/W,txt,size*1512*Math.hypot(...t[1])*p[2],color,Math.atan2(q[1]-p[1],q[0]-p[0]),widthRatio])
}
const ink=0x202238,slate=0x3b4458,paper=0xf5f4e9,white=0xffffff,tan=0xe7a762,wood=0x925332,red=0xe9464c,gold=0xffb325,aqua=0x1bd5bb,teal=0x05888f,purple=0x7854d7,blue=0x4285e4,hair=0x332437,green=0x63b561;
function plant(x,y,z,s){
 let a=T(root,x,y,z,0,0,0,s);C(a,0,.225,0,.183,.45,0xe98455,10,.232);C(a,0,.43,0,.24,.086,0xf49669,10);
 for(let j=0;j<10;j++)C(T(a,0,.41,0,j*137,9+j*4),0,.32,0,.074,.62,j%2?0x359866:0x61b660,5,.013)
}
function rack(a){
 B(a,0,1.63,0,1.23,3.26,.65,slate,.045);
 for(let i=0;i<10;i++){let y=.21+i*.315;B(a,0,y,.35,1.13,.255,.09,0x121c31,.014);
 for(let j=0;j<8;j++)B(a,-.438+j*.122,y,.405,.069,j<4?.061:.14,.027,j<4?((i+j)%4?aqua:gold):slate)}
}
function village(night){
 const sky=night?0x31375c:0x8bd8f8,road=night?0xa58a7b:0xdda464;
 B(root,0,4,-11,44,17,.2,sky);
 for(let i=-3;i<=3;i++)for(let j=-4;j<=3;j++)B(root,i*2,-.075,j*2,2.01,.14,2.01,night?0x467357:0x89b950);
 B(root,0,-.022,.12,24,.042,3.16,road);
 C(T(root,-.96,5.25,-8.5,0,90),0,0,0,.69,.08,night?paper:0xffdd75,32);
 for(let j=-3;j<=3;j++){
  const z=-8.9,x=j*2.88;
  C(root,x,1.14,z,3.7,3.5+(j%3)*.74,j%2?0x509e8d:0x60b7a1,8,.22);
  for(let i=-1;i<=1;i++)B(root,x*1.4+i*.69,5.95+(j%3)*.69+.13*(1-abs(i)),-9,.91,i?.43:.76,.38,night?0x6977aa:paper,.16);
 }
 function hut(x,z,yaw,roof){
  const a=T(root,x,0,z,yaw);
  for(const i of SS)for(const j of SS)B(a,1.04*i,.59,.73*j,.125,1.22,.128,wood);
  B(a,0,.629,0,2.56,.16,1.89,wood,.024);
  B(a,0,1.399,0,2.331,1.41,1.608,tan,.02);
  for(let i=-6;i<=6;i++)B(a,.178*i,1.39,.811,.034,1.379,.024,0xb4723d);
  for(let i of SS){
   B(a,i*.622,1.466,.855,.64,.721,.115,wood);
   B(a,i*.622,1.471,.92,.511,.556,.037,night?gold:0x364457);
   for(let j of SS)B(a,i*.622+j*.33,1.47,.925,.123,.72,.055,teal);
   B(T(a,.696*i,2.46,0,0,0,-i*34),0,0,0,1.77,.176,2.32,roof,.03);
   for(let j=-5;j<=5;j++)B(T(a,.69*i,2.543,.202*j,0,0,-i*34),0,0,0,1.812,.078,.063,roof);
  }
  C(T(a,0,2.136,0,0,90),0,0,0,.889,1.657,tan,3);
  B(a,0,2.947,0,.142,.144,2.44,wood,.031)
 }
 hut(-1.66,-4.21,14,0xad532d);hut(1.59,-5.03,-12,0xc77a28);hut(4.79,-3.61,-14,0x9d4430);hut(-5.22,-5.46,8,0xb36d36);
 for(const x of [-3.61,.16,3.74]){
  const a=T(root,x,0,-4.22-x*.18,0,0,-5);
  C(a,0,1.712,0,.155,3.41,wood,9,.07);
  for(let j=0;j<9;j++){
   const branch=T(a,0,3.38,0,j*137,13+j*4);
   B(branch,0,.16,.43,.385,.118,1.01,j%2?0x238258:0x449946,.054);
   B(T(branch,0,.03,.899,0,28),0,0,.29,.265,.083,.634,j%2?0x238258:0x449946,.035);
  }
 }
 for(let i=-16;i<=16;i++){
  let x=i*.35;
  if(abs(x)>.715){
   B(T(root,x,.364,-1.85,0,0,3*cos(i)),0,0,0,.12,.78+.097*cos(i*4),.11,tan,.017);
   for(let j of SS)B(root,x,.398+j*.174,-1.773,.358,.076,.071,wood);
  }
  for(let j of SS){
   let a=T(root,x,0,j*1.49+.12*sin(i*7));
   for(let k=-1;k<=1;k++)C(T(a,k*.08,.12,0,0,0,-k*29),0,0,0,.068,.26+.09*sin(i),i%3?0x65a738:0x9dc231,5,.005);
   if(i%4===0)B(a,0,.24,0,.09,.104,.114,j===1?red:gold,.016)
  }
  B(root,x,.002,1.22*sin(i*27),.13,.003,.087,i%2?0xc18f59:0xeabc88)
 }
 return road
}
function luggage(b,kind){
 if(kind==='chair'){
  let a=T(b,0,.303,.607,0,0,0,.88);
  B(a,0,0,0,.82,.108,.699,wood,.02);
  for(let i of SS){
   for(let j of SS)B(a,.34*i,-.34,.258*j,.092,.667,.085,tan,.014);
   B(a,.337*i,.33,.289,.084,.738,.09,wood,.014)
  }
  for(let j of [0,1])B(a,0,.42+j*.194,.29,.698,.135,.066,0xb56532,.014);
 }else if(kind==='book'){
  let a=T(b,0,.434,.574,0,21);
  for(let i of SS){
   let side=T(a,i*.202,0,0,-i*17);
   B(side,0,0,0,.432,.51,.067,0x0f747d,.021);
   B(side,0,.04,-.04,.402,.409,.02,paper);
   for(let j=0;j<3;j++)B(side,0,.128-j*.067,.039,.255,.022,.016,white)
  }
 }else{
  B(b,0,.494,.621,.81,.586,.673,0xc58a4b,.021);
  B(b,0,.784,.621,.13,.014,.676,0xeec684);
  B(b,0,.506,.96,.13,.571,.013,0xeec684);
  B(b,-.225,.565,.962,.218,.134,.023,paper);
  for(let i=-2;i<=2;i++)B(b,-.225+i*.032,.57,.978,i%2?.011:.023,.082,.008,ink);
  for(let i of SS)B(b,.408*i,.531,.621,.016,.102,.246,wood,.008)
 }
}
function room(m){
 const w=m.world,n=m.night,t=root;
 if(w==='village')return village(n);
 let floor=({park:0x7dc780,cafe:0xd29767,home:0xebba88,server:0x899ab3,gym:0x95b0bc,kitchen:0xe4bb91})[w]||0xb4c9d6;
 const wall=({park:0x9ae0fe,cafe:0xefbb7d,home:0xbab2e9,server:0x547594,gym:0xf9bc41,school:0xf9d399,kitchen:0x97d6be,bank:0xa1c0e8,hospital:0xaadfd7})[w]||0xb3d4e3;
 // tiled floor extends behind the moving camera
 for(let i=-3;i<=3;i++)for(let j=-2;j<=3;j++)B(t,i*1.4,-.057,j*1.4,1.393,.11,1.393,floor);
 B(t,0,4,-3.2,30,8,.1,n?0x354563:wall);
 if(w==='park'){
 for(let i=-3;i<=3;i++){let x=i*1.56;B(t,x,1,-2.65,.266,2,.28,wood);
 for(let j=0;j<3;j++)C(t,x,1.92+j*.66,-2.63,1-j*.145,1.58,j%2?0x2a966c:0x55ac57,8,.133)}
 C(T(t,.8,4.43,-2.996,0,90),0,0,0,.466,.06,n?paper:0xffd870,32);
 }else if(w==='server'){
 for(let i=-2;i<=2;i++)rack(T(t,i*1.473,0,-2.62));B(t,0,3.76,-3,5.4,.13,.16,0xa2f4fa);
 }else if(w==='school'){
 B(t,0,2.605,-2.95,4.65,2.707,.184,wood,.04);B(t,0,2.605,-2.831,4.44,2.52,.104,0x225855);
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)B(t,-1.55+i*1.44,3.5-j*.28,-2.76,.44+.51*abs(sin(i+j*8)),.028,.026,paper);
 for(let a of SS)rod(t,[a*.54,1.58,-2.742],[0,2.399,-2.742],.036,.024,paper);B(t,0,1.579,-2.749,1.081,.033,.012,paper);B(t,0,1.26,-2.693,4.6,.13,.42,tan)
 }else if(w==='cafe'||w==='kitchen'){
 for(let i=-3;i<=3;i++){B(t,i,.624,-2.35,.979,1.25,1.11,w==='cafe'?0x694537:teal,.026);B(t,i,.947,-1.769,.431,.079,.095,gold)}
 B(t,0,1.29,-2.31,8,.132,1.26,paper,.035);
 for(let y of [2.016,2.768]){B(t,0,y,-2.76,7,.097,.55,tan);
 for(let i=-6;i<=6;i++){C(t,i*.458,y+.219,-2.714,.13,.336,[paper,teal,red][(i+6)%3],10);C(t,i*.458,y+.4,-2.714,.131,.047,wood,10)}}
 for(let j of SS){B(t,j*1.358,4.33,-1.847,.028,1.9,.028,ink);C(t,j*1.358,3.42,-1.85,.394,.375,ink,12,.11);C(t,j*1.358,3.197,-1.85,.15,.121,gold)}
 }else if(w==='gym'){
 for(let i of SS)B(t,i*1.8,1.33,-2.447,.088,2.66,.138,slate);
 for(let j=0;j<3;j++){B(t,0,.63+j*.708,-2.46,4,.125,.267,slate);
 for(let i=-3;i<=3;i++){B(t,i*.523,.91+j*.708,-2.46,.419,.139,.148,ink);for(let a of SS)B(t,i*.523+a*.163,.916+j*.708,-2.46,.11,.373,.333,[purple,red,ink][j],.03)}}
 for(let i=-2;i<=2;i++)B(T(t,i*.691,3.51,-2.95,0,0,-23),0,0,0,.333,1.056,.06,ink)
 }else if(w==='bank'||w==='hospital'){
 B(t,0,3.012,-2.953,4.5,1.392,.135,w==='bank'?0x153658:paper,.07);
 if(w==='hospital'){for(let i=0;i<2;i++)B(t,0,3,-2.848,i?.297:.988,i?.99:.297,.087,red)}
 else{for(let i=-2;i<=2;i++)B(t,i*.272,2.938,-2.812,.166,.534,.05,gold);B(t,0,2.603,-2.813,1.62,.084,.059,gold);for(let s of SS)rod(t,[s*.79,3.23,-2.81],[0,3.534,-2.81],.1,.083,gold)}
 B(t,0,.65,-2.2,6.5,1.28,1.063,teal);B(t,0,1.286,-2.2,6.6,.123,1.119,paper)
 }else{
 let q=T(t,-1.604,2.61,-2.97);B(q,0,0,-.08,2.86,2.58,.12,white);B(q,0,0,0,2.69,2.4,.07,n?0x263265:0x88d9fb);
 C(T(q,.65,.65,.075,0,90),0,0,0,.278,.03,n?paper:0xffdf85,24);
 for(let i=0;i<9;i++){let h=.44+(i*7%11)*.077;B(q,-1.19+i*.296,-1.19+h*.5,.078,.293,h,.049,n?0x172543:i%2?0x79a8cf:0x97c0d9);
 for(let j=0;j<3;j++)B(q,-1.19+i*.296,-1.09+j*.142,.108,.126,.07,.019,n?gold:paper)}
 B(q,0,0,.13,.069,2.47,.085,white);B(q,0,-.16,.13,2.73,.071,.08,white);
 for(let y of [1.759,2.625]){B(t,1.518,y,-2.68,2.1,.085,.48,tan);
 for(let j=0;j<7;j++){let h=.36+(j%3)*.088;B(t,.728+j*.156,y+h/2+.04,-2.68,.132,h,.278,[red,teal,paper,gold][j%4]);B(t,.728+j*.156,y+.21,-2.538,.098,.05,.006,paper)}plant(2.181,y+.035,-2.68,.639)}
 if(w==='home'){B(t,-.8,.723,-2.66,2.72,1.45,.28,wood,.04);B(t,-.8,.44,-1.85,2.61,.615,1.67,paper,.09);B(t,-.8,.74,-1.466,2.67,.29,.98,purple,.08);for(let i of SS)B(t,-.8+i*.62,.866,-2.269,1.02,.328,.556,paper,.102)}
 else{B(t,.809,.883,-2.021,4.5,.16,.829,tan,.034);for(let s of SS)B(t,.8+s*1.862,.431,-2.014,.144,.856,.62,wood)}
 plant(1.891,0,-1.23,1.16)
 }
 if(!['park','server','gym'].includes(w))plant(-1.884,0,-1.31,1.489);
 return floor
}
function mug(t,s=1){
 let a=T(t,0,0,0,0,0,0,s);
 C(a,0,0,0,.136,.304,gold,14,.157);C(a,0,.158,0,.159,.024,0xffeba5);C(a,0,.172,0,.132,.006,0x522a22);
 for(let i of SS)B(a,.19,.082*i,0,.134,.041,.05,gold,.009);B(a,.251,0,0,.042,.178,.05,gold,.01);
 for(let i=-1;i<=1;i++)B(T(a,i*.049,.012,.151,0,0,-12),0,0,0,.021,.09,.018,wood)
}
function actor(a,h){
 let {woman,tech,step,bob,raise,shirt,sip,shock,blink,smile}=h,skin=woman?0xd4865d:tech?0xf6b07e:0xbf764a,jean=0x303e60;
 for(let i of SS){
  let leg=T(a,i*.141,.764,0,0,30*step*i);
  B(leg,0,-.335,0,.225,.683,.272,jean,.034);B(leg,0,-.644,.056,.259,.155,.424,ink,.027);B(leg,0,-.707,.058,.259,.049,.425,paper,.008)
 }
 let b=T(a,0,.776+bob,0,0,h.bend,h.tilt);
 B(b,0,.056,0,.568,.22,.392,jean,.045);B(b,0,.144,0,.56,.085,.398,0x492c34,.01);B(b,0,.149,.206,.123,.051,.034,0xb7c0cc);
 B(b,0,.472,0,.614,.603,.41,shirt,.052);B(b,0,.798,0,.243,.247,.236,skin,.029);
 for(let i of SS){
  B(T(b,i*.097,.729,.181,0,0,36*i),0,0,0,.142,.163,.135,tech?0x055069:paper,.014);
  if(!tech&&!h.casual)rod(b,[i*.144,.775,.229],[0,.43,.24],.03,.026,ink);else B(b,0,.591+i*.055,.214,.032,.032,.018,paper);
  let up=raise*(i===h.inside?1:.34),el=[i*(.441+.073*up),.332+.143*up,.087+.095*up],wr=[i*(.391+.275*up),.056+.639*up,.155+.207*up+.226*i*step];
  if(h.cargo){
   el=[i*.431,.213,.219];wr=[i*.428,.306,.581]
  }
  if(i===1&&tech&&!h.freeHand){el=[.475,.31+.226*sip,.133];wr=[.449-.093*sip,.454+.473*sip,.479+.128*sip];mug(T(b,wr[0]-.213,wr[1],wr[2],0,-26*sip),.914)}
  let sh=[i*.318,.633,0],mid=add(mul(sh,.28),mul(el,.72));
  rod(b,add(sh,mul(sub(sh,el),.3)),mid,.212,.261,shirt);rod(b,mid,el,.168,.18,skin);rod(b,add(el,mul(sub(el,wr),.13)),wr,.162,.166,skin);
  B(b,...wr,.182,.196,.168,skin,.029);for(let j=-1;j<=1;j++)B(b,wr[0],wr[1]+j*.05,wr[2]+.085,.145,.042,.037,skin,.008)
 }
 if(h.cargo)luggage(b,h.cargo);
 if(tech){B(b,-.165,.464,.213,.183,.121,.019,paper,.012);B(b,-.207,.464,.228,.016,.083,.012,ink);B(b,-.137,.464,.228,.017,.086,.012,ink);B(b,-.137,.497,.228,.07,.018,.012,ink);
 for(let s of SS)B(b,.159+s*.032,.51,.214,.037,.134,.022,s===1?gold:red);B(b,.159,.413,.22,.16,.14,.028,0x006779,.018)}
 else if(!h.casual){B(b,0,.367,.23,.166,.21,.034,paper,.012);B(b,0,.382,.256,.088,.078,.016,blue);B(b,0,.315,.256,.115,.018,.012,ink)}
 let f=T(b,0,1.196,0,h.turn,h.nod,h.roll);
 B(f,0,0,0,.818,.78,.697,skin,.082);B(f,0,.192,-.174,.851,.494,.479,hair,.067);B(f,0,.353,-.004,.874,.166,.723,hair,.046);
 if(woman){
  B(f,0,.051,-.208,.915,.873,.433,hair,.1);B(T(f,.08,.518,-.223,0,6,17),0,0,0,.594,.462,.518,hair,.075);B(T(f,.08,.492,-.223,0,6,17),0,0,0,.602,.097,.531,gold,.037);
  for(let i of SS){B(T(f,i*.394,.126,.131,0,0,6*i),0,0,0,.117,.429,.242,hair,.022);B(f,i*.448,-.168,.106,.075,.091,.062,gold,.022)}
  B(T(f,-.114,.339,.347,0,0,11),0,0,0,.605,.146,.124,hair,.029);B(T(f,.292,.318,.344,0,0,-20),0,0,0,.228,.149,.112,hair,.025)
 }else{
  for(let i=0;i<6;i++)B(T(f,(i-2.5)*.139,.41+.014*i,.149,0,-15,-16),0,0,0,.195,.199,.495,i%3===2?0x453048:hair,.03);
  for(let s of SS)B(f,s*.391,.177,.046,.103,.259,.483,hair,.018);
  if(tech){B(f,0,-.304,0,.797,.203,.689,0x5e3441,.055);B(f,0,-.23,.334,.462,.17,.076,skin,.023)}
 }
 for(let s of SS){
  B(f,s*.43,-.044,.052,.097,.17,.133,skin,.029);
  let e=T(f,s*.188,.019,.352);
  if(!blink){let ht=.152+.036*shock-.063*(h.glance||0);B(e,0,0,0,.193,ht,.028,white,.012);B(e,h.eye*.047,0,.024,.097,ht*.96,.026,ink,.005);B(e,h.eye*.047-.017,.036,.046,.026,.024,.009,white);if(woman)B(e,0,ht/2,.03,.221,.025,.037,ink)}
  else B(e,0,0,.014,.182,.027,.028,ink);
  if(tech){for(let k of SS){B(e,0,k*.126,.082,.334,.04,.059,ink,.006);B(e,k*.151,0,.082,.041,.252,.063,ink,.005)}
  B(e,s*.217,.018,-.122,.043,.044,.455,ink);B(T(e,-.091,.054,.099,0,0,-35),0,0,0,.017,.077,.012,white)}
  else B(f,s*.268,-.101,.353,.094,.031,.016,0xea856c);
  B(T(e,0,(tech?.187:.151)+.037*shock,.05,0,0,s*(3+18*h.anger-9*shock)+11*(h.glance||0)),0,0,0,.224,.039,.054,hair,.008)
 }
 if(tech)B(f,0,.031,.429,.121,.045,.07,ink);B(f,0,-.076,.377,.098,.085,.096,skin,.024);
 if(h.talk>.2){B(f,0,-.225,.379,.19,.096*h.talk,.03,0x502438,.012)}
 else if(shock>.58){B(f,0,-.227,.378,.119,.112,.022,0x4e222e,.012);B(f,0,-.256,.393,.077,.03,.022,0xef8181)}
 else{B(f,0,-.225,.377,.112,.028,.021,0x4e2433,.006);for(let i of SS)B(T(f,.087*i,-.225+.019*smile,.379,0,0,i*29*smile),0,0,0,.084,.029,.025,0x4e2433,.005)}
}
function object(a,k,t,ok,age,shake,pose=null){
 const led=ok?aqua:red,b=E(11,11.87,t);
 if(k===0){
  B(a,0,.592,0,1.011,1.053,.756,0xd3e0ef,.035);
  for(let i of SS)B(a,.381*i,.087,0,.12,.161,.61,ink,.03);
  for(let i=0;i<2;i++){B(a,0,.274+i*.249,.394,.918,.221,.044,paper,.015);B(a,0,.301+i*.249,.423,.245,.067,.039,slate,.009)}
  B(a,0,.927,.081,.934,.451,.717,ink,.025);B(a,0,.735,.37,.933,.065,.535,slate,.011);
  B(a,0,1.299,0,1.105,.421,.916,0xf3f7ff,.045);B(a,0,1.319,.468,.898,.299,.064,ink,.026);
  B(a,0,1.319,.51,.843,.251,.027,ok?0x00594e:0x680e23,.012);
  for(let s of SS)B(a,s*.486,1.317,.459,.061,.178,.055,led,.017);
  B(a,0,1.555,0,1.07,.112,.757,slate,.019);B(a,0,1.593,-.017,1.122,.089,.779,paper,.018);
  label(a,0,1.31,.534,ok?'READY':'PAPER JAM',ok?.154:.121,ok?'#7cffdf':'#ffdfce');
  if(ok&&(!pose||pose.pages)){let f=pose?(pose.pages%1||1):E(0,.42,age%1.081);B(a,0,.851,.493,.613,.021,.492,paper);
  let p=T(a,0,.85,.729,0,-22);B(p,0,-.371*f,0,.613,.749*f,.022,paper);
  if(f>.5){for(let i=0;i<4;i++){let v=.088*(1+i%3);B(p,-.175+i*.11,-.336+v/2,.017,.073,v,.006,[teal,gold,red,blue][i])}
  for(let i=0;i<3;i++)if(f>.674+i*.09)B(p,0,-.433-i*.071,.019,.471,.023,.007,slate)}}
 }else if(k===1){
  if(!pose){B(a,0,.617,0,.776,1.229,.526,tan,.024);B(a,0,1.273,0,1.198,.121,.752,wood,.021)}else a=T(a,0,-1.644,0,0,0,0,1.25);B(a,0,1.439,0,.978,.234,.552,0xe8eef7,.043);
  let level=pose?(ok?1:.08):.05+.37*E(4.8,6.26,t)+.57*E(8.2,11.59,t);
  for(let i of SS)B(T(a,i*.404,1.735,-.15,0,0,-i*13),0,0,0,.054,.637,.055,ink,.017);
  for(let j=0;j<5;j++)B(a,-.254+j*.132,1.436,.283,.064,.042,.018,j<1+4*level?aqua:ink);
  if(t<11.45)for(let i=0;i<3;i++)for(let j=-4;j<=4;j++){let q=j*.188,r=.192+.116*i;B(T(a,r*sin(q),1.617+r*cos(q),.207,0,0,-q/rad),0,0,0,.208*r,.046,.07,i<level*3?aqua:0x6c7892,.012)}
 }else if(k===5){
  rack(T(a,0,0,0,0,0,0,.622));B(a,0,1.515,.272,.836,.37,.067,ink,.029);label(a,0,1.517,.321,ok?'18°C':'99°C',.226,ok?'#6bf9e0':'#ff685d');
  if(ok&&!pose){let y=2.238+2.23*(1-E(11.26,11.71,t));B(T(a,0,y,0,0,0,sin(t*8)*3),0,0,0,1.137,.571,.864,0x87e9fc,.091);
  for(let i=0;i<5;i++)C(a,(i-2)*.177,y-.304+.059*(i%2),.338,.011,.348,0xa2f3ff,6,.086)}
  else if(!ok)for(let i=0;i<4;i++){let u=(t*1.2+i*.247)%1;B(T(a,.29*sin(i*9+u*3),2.092+.722*u,0,0,0,40*u),0,0,0,.132*(1-u),.147,.116,i%2?gold:red)}
 }else if(k===6){
  B(a,0,.984,0,1.024,1.882,.568,blue,.047);B(a,0,1.414,.296,.916,.735,.083,ink,.031);B(a,0,.941,.334,.771,.109,.185,slate,.022);B(a,0,.928,.441,.681,.044,.039,ink);B(a,0,.437,.302,.87,.411,.187,slate,.027);
  label(a,0,1.571,.359,'ATM',.146,'#9ec7ff');label(a,0,1.319,.359,t<5?'PAYDAY':t<11.4?'•••000':'$0.00',.163,ok?'#ff7867':'#77fad5');
  if(ok){let p=E(11.43,12.17,t);B(a,0,.918-p*.397,.464,.455,.81*p,.018,paper);for(let j=0;j<5*p;j++)B(a,0,.82-j*.112,.48,.321,.018,.007,ink)}
 }else if(k===7){
  let q=T(a,0,ok?1.265+.177*cos(t*8):.355+.087*abs(sin(6*t)),.015,0,0,5*shake,ok?.292:1);
  B(q,0,0,0,1.306,.092,.098,0xb7c9e0);for(let s of SS)for(let j=0;j<2;j++)C(T(q,s*(.354+j*.131),0,0,0,0,90),0,0,0,j?.27:.351,.124,j?red:ink,12);
 }else if(k===12){
  const gift=(q,s,c)=>{B(q,0,.45,0,.899,.9,.811,c,.019);B(q,0,.45,.414,.13,.9,.033,gold);
  let lid=T(q,0,1.005+s*.442,-.399*s,0,-37*s);B(lid,0,0,0,.979,.222,.911,c,.022);B(lid,0,0,0,.14,.234,.936,gold);
  for(let i of SS)B(T(lid,i*.116,.191,0,0,0,i*28),0,0,0,.242,.12,.19,gold,.026)};
  gift(a,E(7,7.7,t),red);if(t>8)gift(T(a,0,.934+E(8,11,t)*.558,.292,20*sin(4*t),0,0,.57),E(11,11.7,t),teal);
  if(ok)gift(T(a,0,2.5,.472,18,0,0,.295),0,purple)
 }else{
  if(!pose){B(a,0,.513,0,.718,1.026,.556,wood,.025);B(a,0,1.059,0,1.273,.114,.869,tan,.019)}
  else if(k!==9)a=T(a,0,-1.5,0,0,0,0,1.35);
  if(k===2)mug(T(a,0,1.115+.156*(.99+3.45*b),0,13*b,0,0,.99+3.45*b));
  if(k===3){let p=T(a,0,1.555+abs(shake*.07),.012,0,0,shake*9);
   C(T(p,0,0,0,0,90),0,0,0,.374,.25,red,24);C(T(p,0,0,.139,0,90),0,0,0,.317,.044,paper,24);
   for(let i of SS){B(T(p,i*.26,.324,0,0,0,-i*31),0,0,0,.273,.158,.217,gold,.049);B(T(p,i*.179,-.313,0,0,0,i*21),0,0,0,.063,.246,.13,ink)}
   for(let i=0;i<12;i++)B(T(p,.275*sin(i*PI/6),.275*cos(i*PI/6),.171,0,0,-i*30),0,0,0,.028,.043,.019,ink);
   for(let j of [0,150])B(T(p,0,0,.192,0,0,-j),0,.101,0,.032,.215,.023,ink)}
  if(k===4)for(let s of SS){if(s===1&&t<5.3)continue;let p=T(a,pose?0:s*.234,1.537+((s===1)?1-E(5.3,5.99,t):0),0,-s*6,0,s*5);
   B(p,0,0,0,.427,.818,.119,s===1?gold:ink,.041);B(p,0,0,.066,.378,.709,.029,ink,.019);B(p,0,.081,.088,.23,.136,.027,(pose?ok:s===1&&t<11.25)?green:red,.018);
   label(p,0,-.111,.102,pose&&ok?'100%':s===1?(t<11.25?'?':'0%'):'1%',.119,'#fff')}
  if(k===8){C(a,0,1.205,0,.531,.164,tan,24);C(a,0,1.298,0,.486,.045,gold,24);
   let p=T(a,.223*b,1.31+b*.993,.012,0,27*b);C(p,0,0,0,.441,.085,0xffad26,24);
   for(let j=0;j<7;j++)C(p,.302*cos(j*6.28/7),.056,.303*sin(j*6.28/7),.079,.027,red,9)}
  if(k===10){let h=.146+b*1.345;B(a,0,1.122+h/2,0,.782,h,.523,paper,.011);for(let i of SS)B(a,0,1.123+h/2+i*h/2,0,.867,.061,.575,purple,.008);B(a,-.396,1.137+h/2,0,.083,h,.543,purple,.008);
   for(let j=0;j<9;j++)B(a,0,1.116+h*(j+1)/10,.264,.748,.008,.008,0xb49782)}
  if(k===9){let p=1-E(7,7.51,t)+E(9.1,9.4,t)-E(11.53,11.89,t);B(a,0,2.021,0,.044,1.941,.044,slate);
    for(let i=0;i<8;i++){let w=T(a,0,2.97,0,i*45),z=.06+p*1.379;
     let v=pt(w,0,0,0),v2=pt(w,-z*.416,-.4-.581*(1-p),z),v3=pt(w,z*.416,-.4-.581*(1-p),z);
     let N=unit(cross(sub(v3,v),sub(v2,v)));poly([v,v2,v3],N,i%2?red:gold);poly([v,v2,v3],mul(N,-1),i%2?red:gold)}}
  if(k===11){B(a,0,1.249,0,.161,.373,.144,slate);B(a,0,1.732,0,1.183,.832,.153,ink,.039);B(a,0,1.735,.082,1.077,.708,.031,ok?teal:0x324da3);
  label(a,0,1.777,.118,ok?':)':':(',.297,'#fff');label(a,0,1.517,.117,ok?'HELLO':'ERROR',.099,'#fff');B(a,0,1.147,.242,.833,.055,.244,slate,.015)}
 }
}
function caption(text,part){
 if(!text)return;
 let lines=[],size=39;const units=text.match(/[A-Za-z0-9’'!.,?%+-]+|\s+|[\u1000-\u1021](?:[\u1039][\u1000-\u1021])?[\u102b-\u103e\u1056-\u1059]*[၊။]?|./gu)||[];
 for(;size>=20;size--){
  ctx.font='bold '+size+'px Arial, MM, sans-serif';lines=[];let line='';
  for(let v of units){
   if(ctx.measureText(line+v).width>594&&line.trim()){
    let k=line.lastIndexOf(' '),q=line.slice(k+1);if(k>0&&q.length<9){lines.push(line.slice(0,k).trim());line=q+v}
    else{lines.push(line.trim());line=v.trimStart()}
   }else line+=v
  }
  if(line.trim())lines.push(line.trim());if(lines.length<=3&&lines.every(s=>ctx.measureText(s).width<624))break
 }
 let h=size*1.78,base=1126-h*lines.length,w=min(689,max(...lines.map(x=>ctx.measureText(x).width))+53);
 ctx.fillStyle='rgba(12,16,34,.91)';ctx.beginPath();ctx.roundRect(360-w/2,base-5,w,h*lines.length+18,22);ctx.fill();
 ctx.fillStyle=['#fffef9','#a5fff0','#ffe687'][part];ctx.textAlign='center';ctx.textBaseline='middle';
 lines.forEach((s,i)=>ctx.fillText(s,360,base+h*(i+.5)+size*.08,640))
}
 function shade(floor,x,w,z=0){
 for(let j=0;j<3;j++){let a=1-.19*j,q=.72-.064*j,pts=[];for(let i=0;i<18;i++)pts.push([x+w*a*cos(i*PI/9),.01+.003*j,z+.58*w*a*sin(i*PI/9)]);
 poly(pts,root[2],((floor>>16&255)*q<<16)|((floor>>8&255)*q<<8)|(floor&255)*q|0)}}
function companion(a,id,q,t,color){
 const shut=q.sleep>.5||q.blink||t%3.57<.112;
 const cat=id===14,body=color||(cat?0xea8136:teal),light=cat?paper:0xc7e4ff;
 if(cat){
  B(a,0,.54,0,.63,.7,.74,body,.13);
  B(a,0,.491,.336,.424,.488,.096,paper,.044);
  for(const i of SS)for(const j of SS){
   const foot=T(a,i*.23,.44,j*.235,0,q.step*i*j*31);
   B(foot,0,-.221,0,.192,.429,.18,body,.036);
   B(foot,0,-.348,.046,.214,.159,.251,paper,.048);
  }
  let tail=T(a,.248,.4,-.31,0,-28,-47-19*sin(t*4));
  for(let i=0;i<6;i++){
   B(tail,0,.084,0,.13,.183,.13,i===5?paper:i%2?body:wood,.026);
   tail=T(tail,0,.158,0,0,6,15+5*sin(t*4+i))
  }
 }else{
  B(a,0,.817,0,.696,.69,.494,body,.094);
  B(a,0,.87,.25,.418,.235,.038,ink,.016);
  for(let j=-1;j<=1;j++)B(a,.115*j,.87,.273,.082,.163,.038,j?gold:aqua,.01);
  for(const i of SS){
   let leg=T(a,i*.202,.54,0,0,q.step*i*34);
   B(leg,0,-.216,0,.183,.45,.215,slate,.021);B(leg,0,-.427,.051,.283,.188,.386,light,.028);
   let arm=T(a,i*.42,1,0,0,-21*q.step*i,i*(20+q.arm*73));
   B(arm,0,-.24,0,.156,.55,.189,slate,.029);B(arm,0,-.514,0,.249,.261,.231,body,.047)
  }
 }
 let head=T(a,0,(cat?1.087:1.541)+.021*cos(t*5),cat?.16:0,q.turn,q.nod+q.lean*.5);
 B(head,0,0,0,1.035,.75,.76,body,.115);
 if(cat){
  for(let i of SS){
   C(T(head,i*.342,.458,-.063,0,0,-i*13),0,0,0,.202,.412,body,4,.031);
   B(head,.128*i,-.145,.374,.278,.201,.101,paper,.055);
   for(let j of SS)rod(head,[.214*i,-.137,.437],[.603*i,-.125+j*.073,.439],.016,.017,ink)
  }
  B(head,0,-.082,.44,.132,.082,.04,red,.012)
 }else{
  B(head,0,0,.362,.922,.583,.103,ink,.056);
  B(head,0,.491,0,.05,.29,.053,slate);B(head,0,.655,0,.142,.141,.142,gold,.025);
  for(let i of SS)B(head,i*.532,0,0,.146,.314,.293,light,.045)
 }
 for(let i of SS){
  const x=i*.221+.04*q.eye;
  B(head,x,.084,.416,.127,shut?.025:.165+.042*q.shock,.028,cat?ink:aqua,.012);
  if(!shut)B(head,x-.024,.126,.435,.043,.048,.012,white);
  B(T(head,.051*i,-.151,.44,0,0,i*(q.grin*26+13)),0,0,0,.116,.031,.014,cat?ink:aqua)
 }
}
function directed(m,t,cover){
 const {state,beat,target:q,index}=posesAt(m,t);
 if(m.scenes)m={...m,...m.scenes[beat.scene]};
 const u=sat((t-beat.start)/(beat.end-beat.start));
 const height=role=>role==='prop'?[1.65,.99,1.07,1.29,1.32,2.1,1.92,.85,.43,3,.29,1.47,1.32,2.3,1.76][m.id]:2.5;
 const subjectHeight=height(beat.who)*q.size;
 let wide=cover||beat.helper||['grow','shrink','walk','run','arrive','retreat','fall','stand','fly','jump','burst','vanish','appear'].includes(beat.verb);
 const close=['talk','laugh','shock','wave','pose'].includes(beat.verb);
 const yaw=(index%2?1:-1)*(8-13*E(0,1,u));
 if(beat.verb==='pose'&&q.cargo&&!cover){
  view([q.x+.16,1.726,q.z],2.62-.37*E(0,.6,u),14-12*u,5);
 }else if(beat.verb==='carry'){
  const dir=beat.sign||1;
  view([dir*(-.89+.83*E(0,1,u)),1.43,.1],5.24-1.01*E(0,1,u),dir*(9-14*u),7);
 }else if(beat.verb==='glance'&&!cover){
  view([q.x-.12,1.955,q.z],1.97-.37*E(.05,.34,u),-7+9*u,4);
 }else if(wide){
  const visible=Object.values(state).filter(s=>s.visible>.001);
  const xs=visible.map(s=>s.x-sin(s.roll*rad)*s.size*(s.side?1.1:.7));
  const left=min(-.55,...xs),right=max(.55,...xs);
  const span=right-left;
  const width=max(3.28,span+2.52,subjectHeight*.96,
    ['grow','shrink'].includes(beat.verb)?height(beat.who)*1.65:0);
  let x=(left+right)*.5;
  if(beat.verb==='arrive'){x=0}
  if(beat.verb==='burst'||beat.verb==='vanish')x=q.x*.66;
  view([x,1.36+q.y*.35,.14],beat.verb==='arrive'?4.56:width,yaw,11);
 }else{
  const center=q.x-sin(q.roll*rad)*subjectHeight*.42;
  const y=q.y+subjectHeight*(close?.736:.51)*cos(q.roll*rad);
  view([center,y,q.z],(close?2.23:2.79)*max(.84,q.size)-.21*E(0,1,u),yaw,[8,10].includes(m.id)?29:8);
 }
 let floor=room({...m,world:beat.world});
 for(const [role,s] of Object.entries(state)){
  if(s.spark){
   const p=s.spark;
   for(let j=0;j<34;j++){
    const theta=j*2.4,r=(.7+(j%7)*.24)*p;
    B(T(root,s.x+r*cos(theta),max(.02,s.y+.81+(1+j%6*.38)*4*p*(1-p)-p),s.z+r*sin(theta),j*28,790*p,490*p),
      0,0,0,.15*(1-p),.067,.038,[teal,red,gold,purple,paper][j%5])
   }
  }
  if(s.visible<.008)continue;
  const scale=s.size*s.visible;
  shade(floor,s.x-sin(s.roll*rad)*scale*.77,(s.side?.51:.69)*scale/(1+.25*s.y),s.z);
  let f=T(root,s.x,s.y,s.z,s.yaw+(s.side?-s.side*11:0),0,s.roll,scale);
  if(role==='prop'){
   if(m.id>=13)companion(f,m.id,s,t,m.color);
   else if(m.id===2)mug(T(f,0,.495,0),3.25);
   else object(f,m.id,0,s.ok,0,0,s);
  }else{
   const tech=role==='tech',mover=role==='mover';
   const casual=beat.world==='village'||mover||s.cargo;
   if(s.group&&s.cargo){
    const dir=s.yaw<0?-1:1,x=s.x-dir*1.25,z=s.z-.68;
    shade(floor,x,.49,z);
    actor(T(root,x,.055*abs(s.step),z,s.yaw+6,0,0,.96),
     {woman:false,tech:false,casual:true,cargo:m.cargo==='both'?'chair':s.cargo,shirt:0x357fb2,
      inside:1,step:-s.step,bob:.021*cos(t*5),bend:-5,tilt:1,turn:-s.yaw*.64,nod:5*cos(t*5),roll:2,
      eye:dir,blink:(t+.55)%3.13<.108,anger:0,shock:0,smile:.82,raise:0,sip:0,talk:s.talk})
   }
   actor(f,{woman:role==='staff'&&(m.hasWoman||!m.male),tech,freeHand:true,inside:-s.side,casual,
    cargo:s.cargo,glance:s.glance,shirt:tech?teal:mover?0xef703d:m.color||(casual?0x9549a7:0xea5941),
    bob:.022*sin(t*4),bend:s.lean,tilt:sin(t*4)*1.4,turn:s.turn,nod:s.nod+2*sin(t*4),roll:3*cos(t*3),
    step:s.step,blink:s.blink||s.sleep>.51||(t+(tech?.62:.14))%3.3<.112,eye:s.eye,shock:s.shock,anger:0,
    smile:s.grin,raise:.12+s.arm,sip:0,talk:s.talk})
  }
  if(s.sleep>.55)label(f,0,height(role)+.24,.2,'Z z z',.21,'#fff')
 }
 return index;
}
return function(m,t,subtitles=true,cover=false){
 if(W!==canvas.width){W=canvas.width;H=canvas.height;im=ctx.createImageData(W,H);rgba=new Uint32Array(im.data.buffer);depth=new Float32Array(W*H)}
 depth.fill(0);rgba.fill(0xffe4c498);words=[];ctx.setTransform(W/720,0,0,H/1280,0,0);
 const k=m.id,pulse=(a,b,d=.21)=>E(a,a+d,t)-E(b-d,b,t);
 let beatIndex=-1;
 if(m.plan){
  if(m.plan.length)beatIndex=directed(m,t,cover);
  else{view([0,1.52,0],3.6,0,9);room(m)}
 }else{
 const sh=t*2.69,alt=k===0||k===11,present=t<7.04||(t>=8.33&&t<9.502)||(t>=10.42&&t<11.084)||t>=11.65;
 let face=alt?1-pulse(6.59,8.43,.426)-pulse(9.18,10.495,.328)-pulse(10.92,11.732,.219):1;
 let ok=alt?t>=4.93&&present&&!(k===11&&t>=14.46):k===5?t>11.32:t>11.16;
 let age=0;for(let p of [4.93,8.33,10.42,11.65])if(t>=p)age=t-p;
 let arrived=E(3.32,4.87,t),jump=E(11.32,11.75,t)-E(11.75,12.14,t),sit=k===1?E(10.994,12.08,t):0;
 let close=false,who=0;
 if(cover)view([0,1.299,0],3.566,-4,10);
 else if(t<1.63){view([0,k===7?.61:1.33,0],2.348-.479*E(0,1.65,t),-13+9*t/1.63,k===8?29:12);close=true}
 else if(t<3.5){view([-.978,1.79,.102],1.919-.369*E(1.61,2.3,t),12,4);who=1}
 else if(t<5.18)view([.042,1.288,0],4.1-.398*E(3.5,5.2,t),2.8,9);
 else if(t<6.65){view([.97,1.802,.145],1.922-.306*E(5.18,6.51,t),-9,5);who=2}
 else if(t<11.68)view([0,1.37,0],3.93-.377*E(6.65,11.68,t),sin(t*1.35)*3.6,k===8?19:10);
 else if(t<13.76&&![1,3,9].includes(k)){view([0,[2,8,10,12].includes(k)?1.762:1.338,0],2.579-.748*E(11.68,12.456,t),-14+29*(t-11.68)/2.08,k===8?21:8);close=true}
 else view([0,1.362+sit*.444,.061],3.999-.443*E(13.77,15.88,t),-5+9*E(12,16,t),10);
 let floor=room(m),tech=[0,1,5,11].includes(k);
 let xA=-1.046+(k===1?.288*E(5.03,8.4,t)+.756*sit:0),xB=1.045+(cover?0:(1-arrived)*1.812+.156*(1-face));
 let sleep=k===3?E(9.282,10.57,t):0,shake=k===3?sin(t*38):sin(t*38)*(1-E(0,.79,t)+.72*pulse(11.22,11.84,.181)+.43*pulse(6.88,7.29));
 if(!who){shade(floor,0,.797);if(!close){shade(floor,xB,.508);shade(floor,xA,.492)}}
 if(!close&&who!==2){
  let r=cover?.94:E(4.82,5.23,t)-E(6.35,6.65,t)+E(11.45,11.78,t);
  actor(T(root,xA,sit*1.559+jump*(k===1?.744:.073),sit*.232,16+8*sin(sh*.86),0,-6*sleep,.942),
  {woman:!m.male,shirt:m.color||[0xd84a42,0xea643a,0xa34c9f,0xd74767][m.hash%4],tech:false,inside:1,step:0,bob:.023*sin(sh*1.7)+.065*pulse(1.69,2.38),bend:-3+sleep*21+2*sin(sh),tilt:-3*r,turn:7+14*sin(t*3)-31*E(2.16,2.52,t)+36*E(3.54,4.28,t),nod:9-14*r+4*sin(sh*1.46)+sleep*31,roll:5*sin(sh-1)+sleep*22,eye:1-E(2.3,2.7,t)+E(3.4,4.2,t),blink:(t%3.26<.12&&t>.2)||sleep>.41,anger:sat(.95-r),smile:sit>.52?1:-.88,shock:sleep?0:r,raise:.26+.24*sin(t*3)+.5*r+.51*pulse(1.76,3.26)})
 }
 if(!close&&(t>=3.321||cover)&&who!==1){
  let s=sin((t-3.3)*8.95)*(1-E(4.493,4.9,t)),sip=k===0?pulse(14.03,15.71,.42):0;
  let happy=cover?1:E(4.76,5.369,t)-.77*pulse(6.89,11.47);
  actor(T(root,xB,abs(s)*.052,-.105,-16+(1-face)*92),
   {woman:false,tech,shirt:tech?teal:[blue,teal,purple][m.hash%3],inside:-1,step:cover?0:s,bob:.019*cos(t*3.46),bend:7*(1-happy)+sin(sh)*2,tilt:sin(sh)*1.66,turn:-14+30*E(5.39,5.97,t)-25*E(6.36,6.62,t)+25*E(13.51,14.271,t),nod:8+sin(5*t)*4-happy*11,roll:3*sin(sh)+6*happy,eye:-face+E(5.29,5.78,t)-E(6.25,6.685,t)+E(13.91,14.555,t),blink:(t+.92)%3.21<.116||sip>.73,anger:1-happy,smile:happy,shock:k===11&&t>14.46?1:0,raise:.19+.801*pulse(5.34,6.84)+.702*pulse(11.038,13.82)+.16*sin(sh),sip})
 }
 if(!who)object(T(root,0,0,.098,0,0,1.62*shake),k,t,ok,age,shake);
 }
 ctx.putImageData(im,0,0);ctx.textAlign='center';ctx.textBaseline='middle';
 for(let [x,y,txt,s,c,theta,scale] of words){ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.scale(scale,1);ctx.fillStyle=c;ctx.font='900 '+s+'px Arial';ctx.fillText(txt,0,0);ctx.restore()}
 let v=ctx.createRadialGradient(352,560,230,360,610,800);v.addColorStop(0,'rgba(12,16,47,0)');v.addColorStop(1,'rgba(11,13,37,.26)');ctx.fillStyle=v;ctx.fillRect(0,0,720,1280);
 if(!m.plan&&k===9?(t>7.4&&t<9.325||t>11.894):m.rain){ctx.strokeStyle='#caeeffbd';ctx.lineWidth=3.5;ctx.beginPath();for(let i=0;i<70;i++){let x=(i*71-t*269+5120)%806-13,y=((i*i+12)*11+t*1612)%1340;ctx.moveTo(x,y);ctx.lineTo(x-7,y+36)}ctx.stroke()}
 if(!m.plan&&k===3&&t>10.58){ctx.fillStyle='white';ctx.font='900 58px Arial';ctx.fillText('Z z z',162,299+18*sin(t*4))}
 if(m.plan){if(!cover&&subtitles&&beatIndex>=0)caption(m.text[beatIndex],beatIndex%3)}
 else if(!cover&&subtitles){let part=t<4.96?0:t<8.603?1:2;if(t>.1&&t<4.9||t>=5&&t<8.38||t>=11.265&&t<15.92)caption(m.text[part],part)}
 if(m.scenes?.length>1&&beatIndex>=0&&!cover){
  const beat=m.plan[beatIndex],scene=m.scenes[beat.scene];
  const fadeIn=beat.scene>0?1-E(0,.19,t-scene.plan[0].start):0;
  const fadeOut=beat.scene<m.scenes.length-1?1-E(0,.19,scene.plan[scene.plan.length-1].end-t):0;
  ctx.fillStyle='rgba(17,12,39,'+max(fadeIn,fadeOut)+')';ctx.fillRect(0,0,720,1280)
 }
 if(t>15.79&&!cover){ctx.fillStyle='rgba(17,12,39,'+E(15.79,16,t)+')';ctx.fillRect(0,0,720,1280)}
}
}
