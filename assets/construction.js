/* Courtyard house assembly study. Both views share one locally generated mesh.
   Geometry is expressed in metres. Stage thresholds follow the construction sequence. */
(() => {
  'use strict';
  const canvases = [...document.querySelectorAll('#construction, #study-canvas')];
  if (!canvases.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse)');
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => {const t=clamp(n); return t*t*(3-2*t)};
  const solids=[], guides=[], surface=[];
  const colors={stone:[.75,.72,.65], concrete:[.72,.74,.70], charcoal:[.17,.21,.21], brass:[.89,.61,.33], wood:[.55,.34,.20], glass:[.30,.49,.52], light:[1,.77,.43], soil:[.20,.23,.17], leaves:[.37,.47,.30], wire:[.53,.69,.68], water:[.20,.46,.47]};
  const color = (key,brightness=1) => colors[key].map(v=>v*brightness);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=v=>v.map(n=>n/(Math.hypot(...v)||1));
  function geometry(target,points,shade,stage,base,material,animation=0){
    const normal=points.length>2 ? norm(cross(sub(points[1],points[0]),sub(points[2],points[0]))) : [0,1,0];
    const order=points.length===4?[0,1,2,0,2,3]:points.map((_,i)=>i);
    for(const i of order) target.push(...points[i],...normal,...shade,stage,base,material,animation);
  }
  function line(a,b,shade=color('wire'),animation=0){geometry(guides,[a,b],shade,-1,0,8,animation)}
  function box(x,y,z,w,h,d,shade,stage,mat=0,blueprint=false){
    const X=x+w,Y=y+h,Z=z+d;
    const v=[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]];
    for(const face of [[3,2,6,7],[1,0,4,5],[0,3,7,4],[2,1,5,6],[7,6,5,4],[0,1,2,3]])
      geometry(solids,face.map(i=>v[i]),shade,stage,y,mat);
    if(blueprint)for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])line(v[a],v[b]);
  }
  function post(x,y,z,h,stage){box(x,y,z,.14,h,.14,color('charcoal'),stage,0,true)}
  function windowWall(x,y,z,length,height,front,stage) {
    const bays=Math.ceil(length/1.15), bay=length/bays;
    for(let i=0;i<bays;i++){
      const offset=i*bay;
      const X=x+(front?offset:0),Z=z+(front?0:offset);
      box(X,y,Z,front?bay:.075,height,front?.075:bay,color('glass',.89+.04*(i%4)),stage+i*.006,1);
      box(X+(front?0:.045),y,Z+(front?.045:0),front?.045:.10,height,front?.10:.045,color('charcoal'),stage+i*.006+.015);
    }
    for(const sy of [y,y+height-.07])box(x,sy,z,front?length:.12,.07,front?.12:length,color('charcoal'),stage+.02);
  }
  function room(x,z,w,d,floor,height,stage,roofStage) {
    box(x-.25,floor-.22,z-.25,w+.5,.22,d+.5,color('stone'),stage,0,true);
    for(const X of [x,x+w/2,x+w-.14])for(const Z of [z,z+d-.14])post(X,floor,Z,height,stage+.09);
    box(x,floor+height-.18,z,w,.18,.16,color('charcoal'),stage+.15,0,true);
    box(x,floor+height-.18,z+d-.16,w,.18,.16,color('charcoal'),stage+.15,0,true);
    box(x,floor+height-.18,z,.16,.18,d,color('charcoal'),stage+.15);
    box(x+w-.16,floor+height-.18,z,.16,.18,d,color('charcoal'),stage+.15);
    windowWall(x+.10,floor,z+d-.24,w-.22,height-.12,true,.61+floor*.022);
    windowWall(x+w-.24,floor,z+.08,d-.26,height-.12,false,.64+floor*.022);
    box(x,floor,z,.17,height,d,color('stone'),.57+floor*.018);
    box(x,floor,z,w,height,.18,color('stone'),.59+floor*.015);
    box(x-.45,floor+height,z-.45,w+.9,.28,d+.9,color('concrete'),roofStage,0,true);
    box(x-.47,floor+height-.06,z+d+.44,w+.94,.055,.045,color('light'),roofStage+.02,4);
    box(x+w+.44,floor+height-.06,z-.47,.045,.055,d+.94,color('light'),roofStage+.02,4);
  }
  // Foundation terrace and individual pad footings precede the first floor slab.
  box(-7.35,-.48,-5.65,14.7,.32,11.3,color('charcoal'),.035,0,true);
  for(let x=-5.8;x<6;x+=2.8)for(let z=-4.3;z<4;z+=2.1)
    box(x,-.16,z,.90,.43,.90,color('concrete'),.075);
  box(-6.9,.04,-5.18,13.8,.18,10.36,color('stone'),.17,0,true);
  // Offset volumes make a courtyard between the double-height west wing and terrace.
  room(-5.85,-2.92,6.05,5.35,.47,2.75,.20,.47);
  room(.36,-3.75,4.62,5.33,.47,2.72,.21,.50);
  room(-5.52,-3.03,6.73,4.62,3.52,2.30,.40,.57);
  // Board-formed stair core rises above the low parapet.
  box(-4.48,.46,-3.34,1.2,6.05,1.65,color('stone',.99),.45,0,true);
  box(-4.50,6.51,-3.36,1.24,.09,1.69,color('charcoal'),.69);
  // Sliding timber screens flank the bedroom glazing.
  for(let i=0;i<17;i++){
    box(-5.56+i*.14,3.53,1.69,.075,2.27,.24,color('wood',.90+(i%3)*.05),.70+i*.002,2);
  }
  for(let i=0;i<12;i++)box(3.13+i*.15,.47,1.63,.075,2.68,.23,color('wood'),.72+i*.002,2);
  // Terrace details: steel-capped glass balustrade and a slatted roof pergola.
  box(-.04,3.26,1.79,5.43,.76,.055,color('glass',1.16),.79,1);
  box(-.04,4.02,1.78,5.43,.045,.076,color('charcoal'),.82);
  for(let x=0;x<5.5;x+=1.04)box(x,3.26,1.78,.035,.76,.075,color('charcoal'),.81);
  for(const x of [1.55,4.95])for(const z of [-3.62,-1.02])post(x,3.47,z,1.58,.77);
  for(let i=0;i<14;i++)box(1.38+i*.30,5.05,-3.93,.13,.14,3.21,color('wood'),.80+i*.003,2);
  // Pool coping, inset water, entry stairs and terrace pavers.
  box(-5.65,.22,3.0,6.14,.10,1.49,color('concrete'),.78);
  box(-5.52,.315,3.13,5.88,.018,1.23,color('water'),.83,3);
  for(let k=0;k<4;k++)box(1.3,.21+k*.06,2.42-k*.25,2.6,.065,.40,color('stone'),.65+k*.015);
  for(let k=0;k<5;k++)box(2.05,.23,3.07+k*.36,1.25,.035,.25,color('concrete'),.82);
  let seed=1926;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function canopy(cx,cy,cz,r,stage) {
    const rows=5,cols=9,points=[];
    for(let j=0;j<=rows;j++){const theta=Math.PI*j/rows;const row=[];
      for(let i=0;i<cols;i++){const phi=2*Math.PI*i/cols+j*.21;
        const radius=r*(.83+random()*.25);
        row.push([cx+radius*Math.sin(theta)*Math.cos(phi),cy+radius*.78*Math.cos(theta),cz+radius*Math.sin(theta)*Math.sin(phi)]);}
      points.push(row);
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=(i+1)%cols;
      geometry(solids,[points[j][i],points[j+1][i],points[j+1][k]],color('leaves',.76+.35*random()),stage,cy-r*.75,5);
      geometry(solids,[points[j][i],points[j+1][k],points[j][k]],color('leaves',.76+.35*random()),stage,cy-r*.75,5);
    }
  }
  for(const [x,z,h,r] of [[5.66,3.37,2.1,1.04],[-6.12,3.05,1.84,.89],[5.69,-3.27,2.5,1.16],[-5.54,-4.38,2.6,.92]]){
    box(x-.41,.22,z-.42,.82,.25,.84,color('soil'),.82);
    box(x-.065,.4,z-.065,.13,h,.13,color('wood'),.85,2);
    canopy(x,h+.48,z,r,.875);canopy(x-.37,h+.25,z+.22,r*.66,.875);
  }
  for(let i=0;i<7;i++)canopy(-6.39+i*.51,.67,-4.52,.40,.88);
  // Lattice crane. The jib and trolley use the crane mast as their rotation pivot.
  const craneX=4.98,craneZ=-4.62,craneH=10.55;
  const copper=color('brass',.91), rail=color('charcoal',1.96);
  const craneLine=(a,b,style=copper,mode=1)=>line(a,b,style,mode);
  for(const dx of [-.18,.18])for(const dz of [-.18,.18])
    craneLine([craneX+dx,.22,craneZ+dz],[craneX+dx,craneH,craneZ+dz]);
  for(let i=0;i<21;i++){
    const y=.22+i*.485;
    for(const [ax,az,bx,bz] of [[-.18,.18,.18,.18],[.18,.18,.18,-.18]]){
      craneLine([craneX+ax,y,craneZ+az],[craneX+bx,y+.485,craneZ+bz],copper);
      craneLine([craneX+bx,y+.485,craneZ+bz],[craneX+ax,y+.485,craneZ+az],rail);
    }
  }
  const jib=(r,y,z=0)=>[craneX-r,y,craneZ+z];
  for(const side of [-.15,.15]) {
    craneLine(jib(-2,craneH,side),jib(11.65,craneH,side),copper,2);
    craneLine(jib(-2,craneH+.32,side),jib(11.65,craneH+.32,side),copper,2);
    for(let r=-2;r<11.42;r+=.58){craneLine(jib(r,craneH,side),jib(r+.28,craneH+.32,side),copper,2);craneLine(jib(r+.28,craneH+.32,side),jib(r+.58,craneH,side),copper,2);}
  }
  craneLine(jib(-1.92,craneH+.32),jib(0,craneH+1.38),copper,2);
  craneLine(jib(0,craneH+1.38),jib(7.9,craneH+.32),copper,2);
  craneLine(jib(7.24,craneH),jib(7.24,7.05),color('wire'),3);
  craneLine(jib(7.24,7.05),jib(8.04,6.50),copper,3);
  craneLine(jib(7.24,7.05),jib(6.44,6.50),copper,3);
  craneLine(jib(8.42,6.50),jib(6.04,6.50),copper,3);
  for(const x of [-7.7,7.7])for(const z of [-6,6]){
    line([x-.33,0,z],[x+.33,0,z]);line([x,0,z-.33],[x,0,z+.33]);
  }
  geometry(surface,[[-110,-.51,110],[110,-.51,110],[110,-.51,-110],[-110,-.51,-110]],[1,1,1],-1,-.51,7);

  const vertex = `
    precision mediump float;
    attribute vec3 position, normal, tint;
    attribute vec4 phase;
    uniform vec4 camera;
    uniform vec4 viewport;
    uniform vec4 state;
    uniform float shadow;
    varying vec3 vNormal,vColor,vWorld;
    varying float vMaterial,vAlpha;
    void main(){
      vec3 p=position;
      float progress=smoothstep(phase.x,phase.x+.085,state.x);
      p.y=mix(phase.y,p.y,progress);
      float kind=phase.z;
      float alpha=phase.x < 0. ? 1. : smoothstep(.01,.27,progress);
      if(kind>7.5){
        if(phase.w<.5)alpha=.08+.76*(1.-smoothstep(.30,.89,state.x));
        else {
          alpha=.8-.61*smoothstep(.88,1.,state.x);
          if(phase.w>1.5){
            vec2 delta=p.xz-vec2(4.98,-4.62);
            if(phase.w>2.5){delta.x+=.55*sin(state.y*.24);p.y+=max(0.,10.55-p.y)*.09*sin(state.y*.42);}
            float swing=.23+.10*sin(state.y*.19);
            p.xz=vec2(4.98,-4.62)+mat2(cos(swing),-sin(swing),sin(swing),cos(swing))*delta;
          }
        }
      }
      if(shadow>.5){p.xz+=vec2(-.40,.50)*(p.y+.51);p.y=-.501;}
      float horizontal=camera.x*p.x-camera.y*p.z;
      float depth=camera.y*p.x+camera.x*p.z;
      float vertical=camera.z*p.y-camera.w*depth;
      float toward=camera.w*p.y+camera.z*depth;
      float w=1.-toward*.014;
      vec2 clip=vec2(horizontal,vertical)*viewport.zw+viewport.xy*w;
      gl_Position=vec4(clip,-toward*.018,w);
      vNormal=normal;vColor=tint;vWorld=p;vMaterial=kind;vAlpha=alpha;
    }
  `;
  const fragment = `
    precision mediump float;
    varying vec3 vNormal,vColor,vWorld;
    varying float vMaterial,vAlpha;
    uniform vec4 state;
    uniform float shadow;
    void main(){
      if(vAlpha<.018)discard;
      if(shadow>.5){gl_FragColor=vec4(.035,.050,.047,1.);return;}
      if(vMaterial>7.5){gl_FragColor=vec4(vColor,vAlpha);return;}
      if(vMaterial>6.5){
        vec2 grid=abs(fract(vWorld.xz*.62+.5)-.5);
        float ink=1.-smoothstep(.004,.031,min(grid.x,grid.y));
        float falloff=1.-smoothstep(5.,32.,length(vWorld.xz));
        vec3 horizon=vec3(.065,.085,.084);
        vec3 field=mix(horizon,vec3(.18,.22,.21),falloff*.60);
        gl_FragColor=vec4(field+ink*.047*falloff,1.);return;
      }
      vec3 n=normalize(vNormal);
      vec3 sun=normalize(vec3(.48,.89,.39));
      float direct=max(dot(n,sun),0.);
      vec3 light=vec3(.51,.57,.60)+direct*vec3(.64,.57,.44);
      float grain=fract(sin(dot(floor(vWorld.xz*38.+vWorld.y*21.),vec2(12.9,75.2)))*497.2);
      vec3 c=vColor*light*(.98+.035*grain);
      if(vMaterial>.5 && vMaterial<1.5){
        float u=vWorld.x*.91+vWorld.z*.47;
        float reflection=smoothstep(.27,.76,fract(u*.16+vWorld.y*.065));
        float blinds=smoothstep(.88,.96,fract(vWorld.y*5.6));
        float warm=smoothstep(.24,.57,sin(u*1.14+floor(vWorld.y/3.)*.62));
        vec3 interior=mix(vec3(.13,.22,.22),vec3(.67,.44,.23),warm*.78);
        vec3 sky=mix(vec3(.31,.43,.44),vec3(.73,.77,.70),reflection*.83);
        c=mix(interior,sky,.33+.19*max(n.x,0.))+blinds*.025;
      }
      if(vMaterial>1.5 && vMaterial<2.5)c*=.91+.14*fract(vWorld.x*38.+sin(vWorld.y*2.2)*.26);
      if(vMaterial>2.5 && vMaterial<3.5)c+=.08*sin(vWorld.x*24.+vWorld.z*11.+state.y*.4);
      if(vMaterial>3.5 && vMaterial<4.5)c=vColor*(.8+.2*smoothstep(.74,1.,state.x));
      if(vMaterial>4.5 && vMaterial<5.5)c*=.85+.16*abs(n.y);
      gl_FragColor=vec4(c,vAlpha);
    }
  `;
  function shader(gl,type,source){
    const handle=gl.createShader(type);gl.shaderSource(handle,source);gl.compileShader(handle);
    if(!gl.getShaderParameter(handle,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(handle));
    return handle;
  }
  function createRenderer(canvas){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]])gl.attachShader(program,shader(gl,type,source));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const bindings=['position','normal','tint','phase'].map(k=>gl.getAttribLocation(program,k));
    const uniforms=Object.fromEntries(['camera','viewport','state','shadow'].map(k=>[k,gl.getUniformLocation(program,k)]));
    const buffers=[surface,solids,guides].map(mesh=>{
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
      return {buffer,count:mesh.length/13};
    });
    function draw(i,mode){
      const {buffer,count}=buffers[i];gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      bindings.forEach((attr,k)=>{gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,k===3?4:3,gl.FLOAT,false,52,12*k);});
      gl.drawArrays(mode,0,count);
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    return ({width,height,originX,originY,scale,angle,elevation,phase,time})=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(.065,.085,.084,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(uniforms.camera,Math.cos(angle),Math.sin(angle),Math.cos(elevation),Math.sin(elevation));
      gl.uniform4f(uniforms.viewport,2*originX/width-1,1-2*originY/height,scale*2/width,scale*2/height);
      gl.uniform4f(uniforms.state,phase,time,0,0);gl.uniform1f(uniforms.shadow,0);draw(0,gl.TRIANGLES);
      gl.uniform1f(uniforms.shadow,1);draw(1,gl.TRIANGLES);
      gl.uniform1f(uniforms.shadow,0);draw(1,gl.TRIANGLES);draw(2,gl.LINES);
    };
  }
  // For blocked GPU contexts use the same geometry with a depth-sorted 2D projector.
  function fallback(canvas){
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    return ({width,height,originX,originY,scale,angle,elevation,phase,time})=>{
      const ratio=canvas.width/width;ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.fillStyle='#162020';ctx.fillRect(0,0,width,height);
      const ca=Math.cos(angle),sa=Math.sin(angle),ce=Math.cos(elevation),se=Math.sin(elevation);
      function project(x,y,z){const d=x*sa+z*ca;const depth=d*ce+y*se;const zoom=scale/(1-depth*.014);
        return [originX+(x*ca-z*sa)*zoom,originY-(y*ce-d*se)*zoom,depth];}
      const faces=[];
      for(let i=0;i<solids.length;i+=39){
        const growth=smooth((phase-solids[i+9])/.085);if(growth<.015)continue;
        const points=[0,13,26].map(k=>{const b=solids[i+k+10];return project(solids[i+k],b+(solids[i+k+1]-b)*growth,solids[i+k+2]);});
        const light=.53+.53*Math.max(0,solids[i+3]*.4+solids[i+4]*.89+solids[i+5]*.3);
        faces.push({points,z:points.reduce((t,p)=>t+p[2],0),c:'rgb('+solids.slice(i+6,i+9).map(c=>Math.round(c*light*255)).join(',')+')'});
      }
      faces.sort((a,b)=>a.z-b.z);
      for(const {points,c} of faces){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
      ctx.lineWidth=.68;
      for(let i=0;i<guides.length;i+=26){const crane=guides[i+12]>0;
        ctx.strokeStyle=crane?'rgba(221,173,109,.68)':'rgba(156,194,189,'+(.04+.65*(1-phase))+')';
        ctx.beginPath();for(const k of [0,13]){
          let x=guides[i+k],y=guides[i+k+1],z=guides[i+k+2];
          if(guides[i+12]>=2){const a=.23+.10*Math.sin(time*.19),dx=x-craneX,dz=z-craneZ;x=craneX+dx*Math.cos(a)+dz*Math.sin(a);z=craneZ-dx*Math.sin(a)+dz*Math.cos(a);}
          const p=project(x,y,z);if(!k)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}ctx.stroke();
      }
    };
  }
  function view(element){
    let canvas=element;
    const study=canvas.id==='study-canvas';
    const hero=canvas.closest('.hero') || canvas.parentElement;
    const control=study?null:document.querySelector('#motion');
    let render;
    try{render=createRenderer(canvas);}catch{render=null;}
    if(!render){
      const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
      render=fallback(canvas);
    }
    if(!render){canvas.hidden=true;if(control)control.hidden=true;return;}
    let visible=true,paused=reduced.matches,frame=0,last=0,time=0,phase=study?Number(canvas.dataset.phase||0):.91;
    let pointerX=0,pointerY=0,dx=0,dy=0;
    function draw(){
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(width<2||height<2)return;
      const mobile=width<=740;
      const dpr=Math.min(window.devicePixelRatio||1,touch.matches?1.35:1.65);
      const w=Math.round(width*dpr),h=Math.round(height*dpr);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      const scale=study?Math.min(width/20.5,height/16.6):mobile?Math.min(width/19.4,height/31.8):Math.min(width/32.2,height/20.6);
      const originX=width*(study?.50:mobile?.51:.737);
      const originY=height*(study?.66:mobile?.36:.64);
      dx+=(pointerX-dx)*.08;dy+=(pointerY-dy)*.08;
      const angle=.54+(study?.11*phase:.045*Math.sin(time*.105))+dx*.068;
      const elevation=.38+dy*.035;
      render({width,height,originX,originY,scale,angle,elevation,phase,time});
    }
    function animate(now){
      frame=0;if(!visible||document.hidden||paused||study)return;
      const dt=now-last;
      if(!last||dt>=1000/(touch.matches?24:30)-.4){
        time+=last?Math.min(dt/1000,.12):0;last=now;
        const position=(time+24)%36;
        phase=position<25?smooth(position/25):position<30?1:1-smooth((position-30)/6);
        draw();
      }
      frame=requestAnimationFrame(animate);
    }
    function sync(){
      cancelAnimationFrame(frame);frame=0;last=0;
      if(!study && visible&&!document.hidden&&!paused)frame=requestAnimationFrame(animate);
      if(control){const label=paused?'Play construction animation':'Pause construction animation';
        control.setAttribute('aria-label',label);control.title=label;control.dataset.paused=String(paused);}
    }
    if(study)canvas.addEventListener('studyphase',e=>{const n=Number(e.detail);if(Number.isFinite(n)){phase=clamp(n);time=phase*26;draw();}});
    if(paused&&!study)phase=1;
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);});
    canvas.addEventListener('webglcontextrestored',()=>{render=createRenderer(canvas);draw();sync();});
    if('ResizeObserver' in window)new ResizeObserver(draw).observe(canvas);
    else addEventListener('resize',draw,{passive:true});
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();sync();}).observe(canvas);
    hero.addEventListener('pointermove',e=>{if(paused||study||touch.matches)return;const r=hero.getBoundingClientRect();
      pointerX=clamp((e.clientX-r.left)/r.width)*2-1;pointerY=clamp((e.clientY-r.top)/r.height)*2-1;},{passive:true});
    hero.addEventListener('pointerleave',()=>{pointerX=pointerY=0;});
    control?.addEventListener('click',()=>{paused=!paused;sync();});
    reduced.addEventListener('change',()=>{paused=reduced.matches;if(paused&&!study)phase=1;draw();sync();});
    document.addEventListener('visibilitychange',sync);draw();sync();
  }
  canvases.forEach(view);
})();
