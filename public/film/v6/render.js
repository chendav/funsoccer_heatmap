// Scene is a set of program inputs, a 3D point model, keyframes and graphic assets.
async function unpack(raw){
 const unzip=async bytes=>new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
 const decode=async bytes=>JSON.parse(new TextDecoder().decode(await unzip(bytes)));
 const length=new DataView(raw.buffer,raw.byteOffset).getUint32(0,true);
 let cursor=4+length;
 const meta=await decode(raw.subarray(4,cursor)),items={};
 for(const [key,n] of Object.entries(meta.sizes)){items[key]=raw.subarray(cursor,cursor+n);cursor+=n}
 if(cursor!==raw.length)throw Error('Incomplete scene');
 const [timeline,mesh,cells]=await Promise.all([decode(items.timeline),unzip(items.mesh),unzip(items.cells)]);
 const images={},n=meta.meshCount,vertices=new Float32Array(n*8);
 let offset=0;
 for(let j=0;j<8;j++){
  const ch=[0,2,3,4].includes(j)?new Uint8Array(mesh,offset,n):new Uint16Array(mesh,offset,n);
  const bias=j===0||j===2?128:0;
  for(let i=0;i<n;i++)vertices[i*8+j]=(ch[i]-bias)/meta.scales[j];
  offset+=ch.byteLength
 }
 await Promise.all(meta.images.map(async key=>{
  const b=new Blob([items[key]],{type:'image/webp'});
  if(window.createImageBitmap)images[key]=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'});
  else{
   const im=new Image();im.src=URL.createObjectURL(b);await im.decode();URL.revokeObjectURL(im.src);images[key]=im
  }
 }));
 return {meta,timeline,vertices,cells:new Uint16Array(cells),images,density:items.density.slice()}
}
function renderer(g,{meta,timeline,vertices,cells,images,density}){
 const screen=g.canvas,T=g.TEXTURE_2D;
 function program(name){
  const p=g.createProgram();
  meta.shaders[name].forEach((s,i)=>{
   const sh=g.createShader(i?g.FRAGMENT_SHADER:g.VERTEX_SHADER);g.shaderSource(sh,s);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(name+' '+g.getShaderInfoLog(sh));
   g.attachShader(p,sh);g.deleteShader(sh)
  });
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(name+' '+g.getProgramInfoLog(p));
  const u={program:p};
  for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){
   const key=g.getActiveUniform(p,i).name.replace('[0]','');u[key]=g.getUniformLocation(p,key)
  }
  return u
 }
 const stage=program('stage'),person=program('part'),terrain=program('terrain');
 g.useProgram(stage.program);g.uniform3fv(stage.panels,meta.panels);
 const body=g.createVertexArray();g.bindVertexArray(body);
 const mesh=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,mesh);g.bufferData(g.ARRAY_BUFFER,vertices,g.STATIC_DRAW);
 for(const [key,dim,off] of [['attr',3,0],['info',3,12],['goal',2,24]]){
  const attr=g.getAttribLocation(person.program,key);
  g.enableVertexAttribArray(attr);g.vertexAttribPointer(attr,dim,g.FLOAT,false,32,off)
 }
 g.bindVertexArray(null);
 const bind=tx=>g.bindTexture(T,tx);
 g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
 g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
 function texture(mip=true){
  const tx=g.createTexture();bind(tx);
  g.texParameteri(T,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);
  g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texParameteri(T,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(T,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  return tx
 }
 function upload(img,mips){
  g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);
  if(mips)g.generateMipmap(T)
 }
 const field=texture(false);
 g.texImage2D(T,0,g.R8,100,68,0,g.RED,g.UNSIGNED_BYTE,density);
 const blank=texture(false);
 g.texImage2D(T,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));
 const tex={},dyn={field:texture(false),claim:texture(),path:texture(),replay:texture()};
 const paint=layers(meta,images,cells);
 for(const key of meta.images){
  if(meta.claim.includes(key)||key===meta.replay)continue;
  tex[key]=texture();upload(images[key],true)
 }
 let w=0,h=0,target,ratio;
 const fb=g.createFramebuffer();
 function resize(width){
  if(w===width)return;
  w=screen.width=width;h=screen.height=width*9/16;ratio=w/1920;
  g.viewport(0,0,w,h);
  if(target)g.deleteTexture(target);
  target=texture();g.texParameteri(T,g.TEXTURE_MAX_LEVEL,6);
  g.texStorage2D(T,7,g.RGBA8,w,h);
  g.bindFramebuffer(g.FRAMEBUFFER,fb);
  g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,T,target,0);
  if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer incomplete');
  g.bindFramebuffer(g.FRAMEBUFFER,null)
 }
 function clipRect(x,y,rx,ry){
  const left=Math.max(0,Math.floor((x-rx)*ratio)-2),top=Math.max(0,Math.floor((y-ry)*ratio)-2);
  const width=Math.min(w,Math.ceil((x+rx)*ratio)+2)-left,height=Math.min(h,Math.ceil((y+ry)*ratio)+2)-top;
  if(width<=0||height<=0)return false;
  g.enable(g.SCISSOR_TEST);g.scissor(left,top,width,height);return true
 }
 function plane(mode,rect,data,rot,alpha,key){
  if(mode===1&&!clipRect(rect[0],rect[1],rect[2]*1.01,rect[2]*1.01))return;
  if(mode===4&&!clipRect(rect[0],rect[1],rect[2]*.5,rect[3]*.5))return;
  if(mode===2&&!clipRect(rect[0],rect[1],rect[3]*.43,rect[3]*.68))return;
  g.uniform1i(stage.mode,mode);g.uniform1f(stage.alpha,alpha);
  if(rect)g.uniform4fv(stage.rect,rect);
  if(data)g.uniform4fv(stage.data,data);
  if(rot)g.uniformMatrix3fv(stage.rot,false,rot);
  if(Array.isArray(key)){
   const [layer,p]=key;bind(dyn[layer]);upload(paint[layer](p,w),layer!=='field')
  }else bind(mode===5?target:key?tex[key]:blank);
  g.drawArrays(g.TRIANGLES,0,3);g.disable(g.SCISSOR_TEST)
 }
 function particles(cmd){
  g.blendFunc(g.SRC_ALPHA,g.ONE);
  if(cmd[0]===7){
   const u=person;
   g.useProgram(u.program);g.bindVertexArray(body);
   g.uniform4fv(u.cfg,cmd[1]);g.uniform4fv(u.settings,cmd[2]);
   g.uniformMatrix3fv(u.camera,false,cmd[3]);g.uniformMatrix4fv(u.bone,false,cmd[4]);
   g.uniform1f(u.moment,cmd[5]);g.uniform1f(u.ratio,ratio);g.uniform1f(u.opacity,1);
   g.drawArrays(g.POINTS,0,meta.meshCount);g.bindVertexArray(null)
  }else{
   const u=terrain;
   g.useProgram(u.program);bind(field);
   g.uniform4fv(u.location,cmd[1]);g.uniformMatrix3fv(u.rot,false,cmd[2]);
   g.uniform1f(u.progress,cmd[3]);g.uniform1f(u.alpha,cmd[4]);g.uniform1f(u.ratio,ratio);
   g.drawArrays(g.POINTS,0,400*272)
  }
  g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.useProgram(stage.program)
 }
 return (n,lang,width)=>{
  const frame=timeline[n+(n>=2580&&lang==='zh'?120:0)];if(!frame.length)return;
  resize(width);
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.useProgram(stage.program);
  g.disable(g.BLEND);g.uniform1i(stage.flip,0);g.uniform1f(stage.time,frame[0]);
  plane(0,frame[1],frame[2],null,1);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
  for(let i=3;i<frame.length-1;i++){
   const cmd=frame[i];if(cmd[0]>=7)particles(cmd);else plane(...cmd)
  }
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.disable(g.BLEND);bind(target);g.generateMipmap(T);
  const [opacity,bloom,flash]=frame[frame.length-1];
  g.uniform1i(stage.flip,1);plane(5,null,[bloom,flash,0,0],null,opacity)
 }
}
