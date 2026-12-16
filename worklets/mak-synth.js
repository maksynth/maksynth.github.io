// MAK SYNTH sound engine (AudioWorklet), from the friend's play.html, with hearing protection
// added: higher notes play quieter, the filter's resonance is capped, a high-frequency limiter
// holds back the 2 kHz and up band, and a fixed low-pass removes the harshest top end.
const CEIL_DB=-15; // hard output ceiling in dBFS: the output never exceeds this
const HF_DB=-30;   // peak ceiling in dBFS for the band above 2 kHz, where hearing is most sensitive
const RQ_MIN=.1;   // most resonance the filter allows (Q of 10)
const TAU=Math.PI*2,K4=1-Math.exp(-4);
const cv=p=>(1-Math.exp(-4*p))/K4;
// 2nd-order Butterworth biquad coefficients (RBJ cookbook), normalized
function bq(type,f,sr){const w=TAU*f/sr,c=Math.cos(w),al=Math.sin(w)/(2*Math.SQRT1_2),a0=1+al;
 const b0=type==='lp'?(1-c)/2:(1+c)/2,b1=type==='lp'?1-c:-(1+c);
 return[b0/a0,b1/a0,b0/a0,-2*c/a0,(1-al)/a0]}
function run(k,st,x){const y=k[0]*x+k[1]*st[0]+k[2]*st[1]-k[3]*st[2]-k[4]*st[3];st[1]=st[0];st[0]=x;st[3]=st[2];st[2]=y;return y}
function pb(t,dt){if(t<dt){t/=dt;return t+t-t*t-1}if(t>1-dt){t=(t-1)/dt;return t*t+t+t+1}return 0}
class Synth extends AudioWorkletProcessor{
 constructor(){super();const sr=sampleRate;
  this.v=[];for(let i=0;i<32;i++)this.v.push({act:false,seq:0});
  this.cu=[6500,6500,6500];this.rs=[.45,.45,.45];this.tc=6500;this.tr=.45;
  this.lk=Math.exp(Math.log(.001)/(.15*sr));this.amp=.25;this.seq=0;this.ack=false;this.fc=0;this.had=false;
  const N=Math.max(16,Math.round(.004*sr));this.N=N;this.cl=Math.pow(10,CEIL_DB/20);
  this.dl=new Float64Array(N);this.di=0;this.k=0;this.n=0;
  this.dqv=new Float64Array(N+1);this.dqi=new Float64Array(N+1);this.qh=0;this.qn=0;
  this.mq=new Float64Array(N).fill(1);this.ms=N;this.gs=1;this.re=Math.exp(-1/(.1*sr));
  // high-frequency limiter: a Linkwitz-Riley crossover at 2 kHz splits the sound into a low and
  // a high band that add back up to the original; the high band's peak is followed and that band
  // is turned down whenever it passes HF_DB
  this.xl=bq('lp',2000,sr);this.xh=bq('hp',2000,sr);this.xs=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
  this.he=0;this.hg=1;this.hth=Math.pow(10,HF_DB/20);
  this.hr=Math.exp(-1/(.12*sr));
  // fixed 9 kHz low-pass on the output: nothing the synth needs lives above it
  this.lp=bq('lp',9000,sr);this.ls=[0,0,0,0];
  this.port.onmessage=e=>this.msg(e.data)}
 relV(v){v.gate=false;v.st=3;v.pos=0;v.rl=v.lvl;v.nr=Math.max(1,v.r*sampleRate)}
 count(){let c=0;for(const v of this.v)if(v.act&&v.gate)c++;this.amp=.25/Math.sqrt(Math.max(1,c))}
 msg(m){
  if(m.t==='filt'){this.tc=m.cutoff;this.tr=m.res;return}
  if(m.t==='all'){for(const v of this.v)if(v.act&&v.gate)this.relV(v);this.count();return}
  if(m.t==='off'){for(const v of this.v)if(v.act&&v.gate&&v.id===m.id)this.relV(v);this.count();return}
  if(m.t==='on'){
   for(const v of this.v)if(v.act&&v.gate&&v.id===m.id)this.relV(v);
   let v=this.v.find(x=>!x.act);
   if(!v){v=this.v[0];for(const x of this.v)if(x.seq<v.seq)v=x}
   const sr=sampleRate;
   Object.assign(v,{act:true,gate:true,id:m.id,dt:m.freq/sr,ph:0,wave:m.wave,s:m.s,r:m.r,
    na:Math.max(1,m.a*sr),nd:Math.max(1,m.d*sr),st:0,pos:0,lvl:0,rl:0,nr:1,y1:0,y2:0,seq:++this.seq,
    // notes above middle C get quieter as they rise (about 7.6 dB down at the top key), because
    // ears hear high notes as louder than low ones at the same level; noise is left alone
    pg:m.wave===4?1:Math.min(1,Math.pow(262/m.freq,.8))});
   this.count();this.ack=true}}
 process(_,outs){
  const o=outs[0],L=o[0],R=o[1],n=L.length,sr=sampleRate;
  for(let i=0;i<n;i++){let x=this.tc,y=this.tr;
   for(let k=0;k<3;k++){this.cu[k]=x+this.lk*(this.cu[k]-x);x=this.cu[k];this.rs[k]=y+this.lk*(this.rs[k]-y);y=this.rs[k]}}
  const fc=Math.min(15000,Math.max(40,this.cu[2])),q=Math.min(.85,Math.max(RQ_MIN,this.rs[2]));
  const pf=fc*TAU/sr,D=Math.tan(pf*Math.max(.001,q)*.5),C=(1-D)/(1+D),b1=(1+C)*Math.cos(pf),b2=-C,a0=(1+C-b1)*.25;
  const mix=new Float32Array(n);
  for(const v of this.v){if(!v.act)continue;
   for(let i=0;i<n;i++){
    let s,p=v.ph;
    switch(v.wave){
     case 0:s=Math.sin(TAU*p);break;
     case 1:s=2*p-1-pb(p,v.dt);break;
     case 2:s=p<.5?4*p-1:3-4*p;break;
     case 3:s=(p<.5?1:-1)+pb(p,v.dt)-pb((p+.5)%1,v.dt);break;
     default:s=(Math.random()*2-1)*.05}
    v.ph=p+v.dt;if(v.ph>=1)v.ph-=1;
    const y0=a0*s+b1*v.y1+b2*v.y2;s=y0+2*v.y1+v.y2;v.y2=v.y1;v.y1=y0;
    let e;
    switch(v.st){
     case 0:e=cv(v.pos/v.na);if(++v.pos>=v.na){v.st=1;v.pos=0}break;
     case 1:e=1+(v.s-1)*cv(v.pos/v.nd);if(++v.pos>=v.nd){v.st=2;v.pos=0}break;
     case 2:e=v.s;v.pos++;break;
     default:e=v.rl*(1-cv(v.pos/v.nr));if(++v.pos>=v.nr){v.act=false;e=0}}
    v.lvl=e;mix[i]+=s*e*v.pg;
    if(!v.act)break}}
  // resonance level compensation: unchanged at default resonance (rq .45) or gentler, quieter as it rises
  const comp=Math.pow(Math.min(q,.45)/.45,.3);
  // brickwall lookahead limiter (4 ms): gain falls before a peak arrives, so output never passes the ceiling
  const N=this.N,QC=N+1,cl=this.cl,mg=.35;
  for(let i=0;i<n;i++){
   let x=mix[i]*this.amp*mg*comp;
   // high band: follow its peak and pull it down to HF_DB, then add the bands back together
   const lo=run(this.xl,this.xs[1],run(this.xl,this.xs[0],x)),h=run(this.xh,this.xs[3],run(this.xh,this.xs[2],x)),ah=Math.abs(h);
   // instant attack, so no peak in the band gets past the ceiling; slow release, so it sounds smooth
   this.he=ah>this.he?ah:ah+this.hr*(this.he-ah);
   const tg=this.he>this.hth?this.hth/this.he:1;this.hg=tg<this.hg?tg:this.hg+(tg-this.hg)*(1-this.hr);
   x=run(this.lp,this.ls,lo+this.hg*h);
   const pk=Math.abs(x),need=pk>cl?cl/pk:1,idx=this.n++;
   while(this.qn>0&&this.dqv[(this.qh+this.qn-1)%QC]>=need)this.qn--;
   const w=(this.qh+this.qn)%QC;this.dqv[w]=need;this.dqi[w]=idx;this.qn++;
   while(this.dqi[this.qh]<=idx-N){this.qh=(this.qh+1)%QC;this.qn--}
   const m=this.dqv[this.qh],old=this.mq[this.k];this.mq[this.k]=m;this.k=(this.k+1)%N;this.ms+=m-old;
   const g=this.ms/N;this.gs=g<this.gs?g:this.gs+(g-this.gs)*(1-this.re);
   this.dl[this.di]=x;const d=this.dl[(this.di+1)%N];this.di=(this.di+1)%N;
   const out=Math.max(-cl,Math.min(cl,d*this.gs));L[i]=out;if(R)R[i]=out}
  {let s=0;for(let j=0;j<N;j++)s+=this.mq[j];this.ms=s}
  if((++this.fc&3)===0){
   const l=[];
   for(const v of this.v)if(v.act){
    const p=v.st===0?v.pos/v.na:v.st===1?v.pos/v.nd:v.st===2?v.pos/(.5*sr):v.pos/v.nr;
    l.push([v.id,v.st,Math.min(1,p),v.lvl])}
   if(l.length||this.had)this.port.postMessage({t:'env',v:l});
   this.had=l.length>0}
  if(this.ack){this.ack=false;this.port.postMessage({t:'ack'})}
  return true}}
registerProcessor('mak-synth',Synth);
