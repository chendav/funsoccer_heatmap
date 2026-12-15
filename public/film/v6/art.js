// Dynamic print layers for the stage, in the same logical units as the original edit.
function surface(w,h){
 const c=document.createElement('canvas'); c.width=w;c.height=h;
 const ctx=c.getContext('2d');ctx.lineCap='round';ctx.lineJoin='round';return ctx
}
const ice='#48f6de',frost='#f5f9ff';
function dot(c,x,y,r,col,w=0,a=1){
 c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,2*Math.PI);
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function glow(c,x,y,r,col){
 if(r<=0)return;
 const g=c.createRadialGradient(x,y,0,x,y,r);
 for(const s of [0,.06,.16,.3,.5,.7,1])g.addColorStop(s,col+Math.round(Math.exp(-5*s)*(1-s)*255).toString(16).padStart(2,'0'));
 c.globalAlpha=1;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function marks(c,x,y,w,h,a,s){
 const q=w*.109,col='#bbdedc';
 c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=s;c.strokeRect(x,y,w,h);
 c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.stroke();
 dot(c,x+w/2,y+h/2,q,col,s,a);dot(c,x+w/2,y+h/2,s*1.45,col,0,a);
 for(let i=0;i<2;i++){
  c.strokeRect(x+w*.855*i,y+h*.25,w*.145,h*.5);
  c.strokeRect(x+w*.939*i,y+h*.375,w*.061,h*.25);
  dot(c,x+w*(.102+i*.796),y+h/2,s*1.22,col,0,a)
 }
 c.globalAlpha=1
}
function buildHeat(cells){
 // The 20 fps demo cell stream is one-based. Zero is a missing observation.
 const size=6800,buf=new Float32Array(size),tmp=new Float32Array(size);
 const k=Array.from({length:7},(_,i)=>Math.exp(-((i-3)**2)/4.5));
 const weights=k.map(v=>v/k.reduce((a,b)=>a+b,0));
 function pass(input,output,stride,len){
  for(let i=0;i<size;i++){
   const p=Math.floor(i/stride)%len;
   let sum=0;
   for(let j=Math.max(-3,-p);j<=Math.min(3,len-1-p);j++)sum+=input[i+j*stride]*weights[j+3];
   output[i]=sum
  }
 }
 function blur(dst){pass(buf,tmp,1,100);pass(tmp,dst,100,68)}
 const norm=new Float32Array(size);buf.fill(1);blur(norm);
 const c=surface(100,68),img=c.createImageData(100,68),rgba=img.data;
 return f=>{
  buf.fill(0);
  const end=Math.max(1,Math.round(cells.length*f));
  for(let j=0;j<end;j++)if(cells[j])buf[cells[j]-1]++;
  for(let i=0;i<size;i++)buf[i]/=norm[i];
  blur(buf);let mx=.000001;
  for(let i=0;i<size;i++)mx=Math.max(mx,buf[i]);
  for(let i=0;i<size;i++){
   const d=buf[i]/mx,A=Math.min(1,2*d),B=Math.max(0,2*d-1),a=Math.min(1,4*d);
   rgba[4*i]=(45+210*A)*a+15*(1-a);
   rgba[4*i+1]=(210+20*A-150*B)*a+55*(1-a);
   rgba[4*i+2]=(220*(1-A)+35*B)*a+52*(1-a);rgba[4*i+3]=255
  }
  c.putImageData(img,0,0);return c.canvas
 }
}
function layers(meta,images,cells){
 const heat=buildHeat(cells),phone=surface(920,1958),run=surface(1600,1000);
 phone.scale(2,2);
 const path=meta.path.map(seg=>seg.map(([a,b])=>[56+1.488*a,42+.916*b]));
 const steps=path.reduce((n,seg)=>n+seg.length,0);
 const bg=surface(1600,1000);bg.fillStyle='#092129';bg.fillRect(0,0,1600,1000);
 bg.fillStyle='#0a292b';for(let i=1;i<12;i+=2)bg.fillRect(0,1000*i/12,1600,1000/12);
 bg.strokeStyle=ice;bg.globalAlpha=.09;bg.beginPath();
 for(let j=0;j<=20;j++){bg.moveTo(j*80,0);bg.lineTo(j*80,1000)}
 for(let j=0;j<=12;j++){bg.moveTo(0,1000*j/12);bg.lineTo(1600,1000*j/12)}
 bg.stroke();marks(bg,56,42,1488,916,.64,3);
 function trace(f){
  const c=run;c.globalAlpha=1;c.drawImage(bg.canvas,0,0);
  let left=Math.round(f*steps);
  function plot(pts,start,end,col,w,a){
   c.globalAlpha=a;c.lineWidth=w;c.strokeStyle=col;
   c.beginPath();c.moveTo(...pts[start]);for(let j=start+1;j<end;j++)c.lineTo(...pts[j]);c.stroke()
  }
  for(const pts of path){
   if(left<=0)break;
   const n=Math.min(left,pts.length);
   if(n>1)plot(pts,0,n,ice,2.1,.58);else if(n)dot(c,...pts[0],1.5,ice);
   if(n===left&&f<1){
    plot(pts,Math.max(0,n-20),n,frost,4,1);
    glow(c,...pts[n-1],86,ice);dot(c,...pts[n-1],7,frost)
   }
   left-=n
  }
  return c.canvas
 }
 function claim(t){
  const c=phone;c.globalAlpha=1;c.drawImage(images[meta.claim[+(t>=32)]],0,0,460,979);
  if(t>32&&t<32.84){
   const p=(t-32)/.84,r=p*p*(3-2*p);
   dot(c,301.07,525.34,(9+55*r)*1.05,ice,2.9,1-r)
  }
  for(const [at,x,y] of [[32,301,525],[35,230,827]]){
   const d=Math.abs(t-at);if(d<.57)dot(c,x,y,16+48*d,frost,4,1-d/.57)
  }
  return c.canvas
 }
 function replay(f){
  const c=phone;c.globalAlpha=1;c.drawImage(images[meta.replay],0,0,460,979);
  c.fillStyle='#091114';c.fillRect(19,444,422,291);c.fillRect(14,761,433,50);c.fillRect(18,816,180,44);
  c.drawImage(heat(f),26,454,408,270);marks(c,26,454,408,270,.66,1.306);
  c.lineWidth=6;
  for(const [end,col] of [[429,'#294047'],[31+398*f,ice]]){
   c.strokeStyle=col;c.beginPath();c.moveTo(31,787);c.lineTo(end,787);c.stroke()
  }
  dot(c,31+398*f,787,11,ice);c.fillStyle=ice;c.font='600 29px Inter,sans-serif';
  c.fillText(stamp((116+Math.round(f*(cells.length-1)))/20),26,849);
  return c.canvas
 }
 let turf;
 function field(list,width){
  if(!turf||turf.canvas.width!==width){
   turf=surface(width,width*9/16);turf.scale(width/1920,width/1920)
  }
  const c=turf;c.clearRect(0,0,1920,1080);
  for(const op of list){
   const [kind,col,a,b,d]=op;
   if(kind===0){
    c.globalAlpha=b;c.strokeStyle='#'+col;c.lineWidth=a;c.beginPath();c.moveTo(d,op[5]);
    for(let j=6;j<op.length;j+=2)c.lineTo(op[j],op[j+1]);
    c.stroke()
   }else if(kind===1)glow(c,a,b,d,'#'+col);
   else if(kind===2){
    c.fillStyle='#010712';c.globalAlpha=.135;c.beginPath();c.ellipse(col,a,b,d,0,0,2*Math.PI);c.fill()
   }else if(kind===4){
    c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=.93;
    c.lineWidth=op[5];c.strokeStyle='#000';c.lineCap='round';c.beginPath();
    c.moveTo(col,a);c.lineTo(b,d);c.stroke();c.restore()
   }else dot(c,a,b,d,'#'+col)
  }
  return c.canvas
 }
 return {path:trace,claim,replay,field}
}
