// .venv/bin/python render.py
import fs from 'node:fs'
const W=1920,H=1080,N=W*H,pi=Math.PI,{sin,cos,exp,sqrt,abs,min,max,hypot}=Math
let seed=132675
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const normal=()=>sqrt(-2*Math.log(rnd()))*cos(2*pi*rnd())
const smooth=(a,b,x)=>{let u=max(0,min(1,(x-a)/(b-a)));return u*u*u*(10+u*(-15+6*u))}
const mix=(a,b,f)=>a+(b-a)*f
const buf=new Float32Array(3*N),out=Buffer.alloc(3*N),noise=new Float32Array(N)
for(let i=0;i<N;i++)noise[i]=normal()*.98
const gauss=Float32Array.from({length:65536},(_,i)=>exp(-i/6000))
const ice=[.48,.77,1.18],pearl=[.86,.95,1.12],amber=[1.34,.91,.51],blue=[.29,.61,1.15]
function color(){let c=rnd();return c<.12?amber:c<.45?pearl:c<.86?ice:blue}
function dot(x,y,s,e,c){
 let r=3.25*s,k=3000/(s*s)
 if(x<-r||y<-r||x>=W+r||y>=H+r||e<.0001)return
 let x0=max(0,Math.ceil(x-r)),x1=min(W-1,x+r),y1=min(H-1,y+r)
 for(let j=max(0,Math.ceil(y-r));j<=y1;j++){
 let q=(j-y)*(j-y)*k
 for(let i=x0,p=3*(j*W+i);i<=x1;i++,p+=3){
 let a=e*gauss[(q+(i-x)*(i-x)*k)|0]
 buf[p]+=a*c[0];buf[p+1]+=a*c[1];buf[p+2]+=a*c[2]
 }}
}
// Analytic cross section, integrated subpixel ends. Interpolate extinction in screen space.
function line(a,b,s,e,f,c){
 let x=a[0],y=a[1],u=b[0],v=b[1],flip=abs(u-x)<abs(v-y)
 if(flip){[x,y,u,v]=[y,x,v,u]}
 if(x>u){[x,u]=[u,x];[y,v]=[v,y];[e,f]=[f,e]}
 const w=flip?H:W,h=flip?W:H,step=flip?W*3:3,stride=flip?3:W*3
 if(u<0||x>=w||min(y,v)>h+12||max(y,v)<-12||u-x<.0001)return
 let m=(v-y)/(u-x),k=3000/(s*s*(1+m*m)),r=s*3.19*sqrt(1+m*m),de=(f-e)/(u-x)
 let end=min(w-1,Math.floor(u+.5))
 for(let i=max(0,Math.floor(x+.5));i<=end;i++){
 let z=y+(i-x)*m,l=(e+(i-x)*de)*min(1,u-i+.5,i-x+.5,u-x)
 let j0=max(0,Math.ceil(z-r)),j1=min(h-1,z+r)
 for(let j=j0,p=step*i+stride*j0;j<=j1;j++,p+=stride){
 let t=l*gauss[((j-z)*(j-z)*k)|0]
 buf[p]+=c[0]*t;buf[p+1]+=c[1]*t;buf[p+2]+=c[2]*t
 }}
}
function star(x,y,b,c){
 let s=.73+.58*sqrt(b)
 dot(x,y,s,b*2.5,c)
 dot(x,y,2.2*s,b*.138,c)
 if(b>.14)dot(x,y,6*s,b*.023,c)
 if(b>1.3){
 dot(x,y,12*s,(b-1.3)*.008,c)
 for(let i=0;i<4;i++){
 let l=(b-1.3)*6+4,dx=cos(i*pi/2+.13)*l,dy=sin(i*pi/2+.13)*l
 line([x,y],[x+dx,y+dy],.52,.32*(b-1.3),0,c)
 }}
}
const stars=[],sky=[],faults=[]
// Intersect a fixed position with the swept disk, solving the chord continuously.
const R=14,L2=200*200+32*32
function add(x,y,b,c,hot=false){
 let mid=(200*x+32*y)/L2,d=(200*y-32*x)/sqrt(L2)
 let ranges=[[ -.5,.5 ]]
 function remove(l,r){ranges=ranges.flatMap(([a,z])=>[[a,min(z,l)],[max(a,r),z]]).filter(([a,z])=>z-a>.00001)}
 if(!hot&&abs(d)<R){let h=sqrt((R*R-d*d)/L2);remove(mid-h,mid+h)}
 if(!hot){
 if(rnd()<.71)remove(-.5,-.5+rnd()**2*.58)
 if(rnd()<.69)remove(.5-rnd()**2*.59,.5)
 for(let j=0,n=Math.floor(4*rnd());j<n;j++){let a=rnd()-.5;remove(a,a+.009+.127*rnd()**2)}
 }
 stars.push({x,y,b,c,ranges,hot})
}
for(let i=0;i<1890;i++){
 let x=rnd()*160-80,y=rnd()*90-45,b=.028+1.75*rnd()**6
 if(i<38)b=2+2.8*rnd()
 add(x,y,b,color())
}
for(let i=0;i<26;i++)add(rnd()*160-80,rnd()*90-45,.08+.17*rnd(),i%2?amber:blue,true)
for(let i=0;i<18500;i++){
 let x=rnd()*320-160,y=rnd()*194-97
 if(i<7000)y=-x*.39+sin(x*.055)*8+normal()*(5+15*rnd())
 let ext=abs(x)>80||abs(y)>45
 sky.push([x,y,ext&&rnd()<.21?.08+2.2*rnd()**5:.006+.165*rnd()**5,color(),rnd()])
}
for(let i=0;i<94;i++)faults.push([rnd()*156-78,rnd()*86-43,rnd()-.5,normal()*.47,normal()*.47])
function exposure(frame){
 let t=min(frame/60,22.5)
 if(frame>=1560){out.fill(0);return out}

 const S=(a,b)=>smooth(a,b,t)
 let retreat=S(4,9.6),orbit=S(4.2,13.6),turn=S(14.6,22.5),lock=S(17.1,22.5)
 let yaw=1.04*orbit+.24*S(9,17),pitch=-.414*S(5.9,12.2)+.13*S(11,17)
 yaw=mix(yaw,Math.atan2(200,192),turn)
 pitch=mix(pitch,Math.atan2(32,hypot(200,192)),turn)
 let roll=-.165*S(5,12)+.25*S(11.2,20)
 let cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
 let spread=S(4,8.6),front=-.2+.7*S(4,9.25),back=mix(-.2,-.5,S(4,6.8))
 let scale=11.18-4.98*retreat+1.6*S(10,17)+12.6*S(16,22.5)
 let pivot=(front+back)*.5*192,dist=1100-675*S(5,10)+130*S(11,19)
 function project(x,y,u){
 let z=(192*u-pivot)*spread,a=x*cy-z*sy,b=x*sy+z*cy,h=y*cp-b*sp,d=y*sp+b*cp
 let p=1/(1-(1-lock)*d/dist)
 return [959.5+scale*p*mix(a*cr-h*sr,x-200*u,lock),539.5+scale*p*mix(h*cr+a*sr,y-32*u,lock),exp(d*.009)*p]
 }
 let time=t<4?(-.4+Math.floor(t*6)/120):front
 let skyFade=1-S(12,19.6)
 if(skyFade>0)for(let [x,y,b,c,q] of sky){
 if(abs(x)<80&&abs(y)<45){
 if(t<10.8&&hypot(x-200*time,y-32*time)>=R){
 let [X,Y,k]=project(x,y,front)
 dot(X,Y,.78,1.75*b*k*(1-S(4,10.8)),c)
 }
 continue
 }
 let k=11.18-retreat*(1.4+q*1.7)
 let X=959.5+k*x+orbit*(q-.6)*205,Y=539.5+k*y+orbit*(q-.5)*94
 star(X,Y,b*skyFade*(1-.56*S(4,10)),c)
 }
 let faces=1-S(7,11.8),slices=S(4.35,8.4)*(1-S(9,13.1)),rays=S(6.5,11.9)
 function border(u,e){
 let corners=[[-80,-45],[80,-45],[80,45],[-80,45]].map(([x,y])=>project(x,y,u))
 for(let i=0;i<4;i++){let a=corners[i],b=corners[(i+1)%4];line(a,b,.69,e*a[2],e*b[2],ice)}
 }
 if(faces)border(front,.28*faces)
 if(slices)for(let j=0;j<24;j++){
 let u=j/24-.5
 border(max(back,min(u,front)),.132*slices*smooth(0,.04,min(u-back,front-u)))
 }
 for(let {x,y,b,c,ranges,hot} of stars){
 let atten=hot?1-S(14,19):1
 if(faces&&(hot||hypot(x-200*time,y-32*time)>=R)){
 let [X,Y,k]=project(x,y,front)
 if(hot)dot(X,Y,.61,b*faces,c);else star(X,Y,b*faces*k,c)
 }
 for(let [l,r] of ranges){
 let lo=max(l,back),hi=min(r,front)
 if(lo>=hi)continue
 if(slices)for(let j=Math.ceil((lo+.5)*120);j<=(hi+.5)*120;j++){
 let u=j/120-.5,[X,Y,k]=project(x,y,u)
 dot(X,Y,.77+.28*sqrt(b),slices*b*.32*k*smooth(0,.021,min(u-back,front-u)),c)
 }
 if(!rays||!atten)continue
 let a=project(x,y,lo),z=project(x,y,hi)
 let e=rays*atten*(.013+.19*b**.88)*(.79+.47*turn)
 let w=.59+.19*sqrt(b)
 line(a,z,w,e*a[2],e*z[2],c)
 if(b>.42)line(a,z,w*3.5,e*.061*a[2],e*.061*z[2],c)
 for(let p of [a,z])dot(p[0],p[1],w*1.23,e*1.16*p[2],c)
 }}
 for(let [x,y,u,dx,dy] of faults){
 let e=(abs(u-time)<1/240?faces*.52:0)+(u>=back&&u<=front?.24*slices+.14*rays*(1-S(14,19)):0)
 if(e>0)line(project(x,y,u),project(x+dx,y+dy,u),.61,e,e*.15,pearl)
 }
}
const acc=new Float32Array(3*N)
function render(frame){
 let count=frame<300||frame>=1320?1:frame<408||frame>1240?2:4
 if(count>1)acc.fill(0)
 for(let j=0;j<count;j++){
 buf.fill(0)
 exposure(frame+.38*((j+.5)/count-.5))
 if(count>1)for(let i=0;i<buf.length;i++)acc[i]+=buf[i]
 }
 if(count>1)for(let i=0;i<buf.length;i++)buf[i]=acc[i]/count
 finish(smooth(16,22.5,frame/60))
 return out
}
const lut=Float32Array.from({length:65536},(_,i)=>248*(1-exp(-i/3700)))
// Optical scatter at two scales. Pool light before the display curve.
const gw=240,gh=135,field=new Float32Array(gw*gh),temp=field.slice(),haze=field.slice()
function blur(src,dst,r){
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
 let v=0;for(let k=max(0,i-r);k<=min(gw-1,i+r);k++)v+=src[j*gw+k]
 temp[j*gw+i]=v/(2*r+1)
 }
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
 let v=0;for(let k=max(0,j-r);k<=min(gh-1,j+r);k++)v+=temp[k*gw+i]
 dst[j*gw+i]=v/(2*r+1)
 }}
function glow(){
 field.fill(0)
 for(let y=0,p=1;y<H;y++)for(let x=0;x<W;x++,p+=3)field[(y>>3)*gw+(x>>3)]+=min(buf[p],3)/64
 blur(field,field,1);blur(field,field,1);blur(field,haze,5);blur(haze,haze,5)
 for(let i=0;i<field.length;i++)field[i]=field[i]*.092+haze[i]*.047
}
function finish(end){
 glow()
 let p=0
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let r=((x-960)/1080)**2+((y-540)/780)**2
 let g=4096*(1-.31*r),n=noise[p/3],v=(1-.65*r)*(1-.92*end)
 let a=max(0,min(238.99,(x-3.5)*.125)),b=max(0,min(133.99,(y-3.5)*.125)),j=(b|0)*gw+(a|0)
 let scatter=mix(mix(field[j],field[j+1],a%1),mix(field[j+gw],field[j+gw+1],a%1),b%1)
 out[p]=min(255,max(0,2+n+4*v+lut[min(65535,((buf[p]+0.36*scatter)*g)|0)]));p++
 out[p]=min(255,max(0,3+n+8*v+lut[min(65535,((buf[p]+0.73*scatter)*g)|0)]));p++
 out[p]=min(255,max(0,6+n+15*v+lut[min(65535,((buf[p]+1.33*scatter)*g)|0)]));p++
 }
}
for(let f=+process.argv[2];f<+process.argv[3];f+=+process.argv[4]||1){
 let a=f>=1560?out.fill(0):render(f),i=0
 while(i<a.length)i+=fs.writeSync(1,a,i,a.length-i)
}
