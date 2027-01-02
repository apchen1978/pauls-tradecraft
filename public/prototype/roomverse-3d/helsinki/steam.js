import * as T from "../vendor/three.module.min.js";

const rise=.2, sink=.006;

// Room 04's wispRig, one curling veil per cup: a single shader point, no
// mesh and no cotton wool. Two local additions. The sprite always faces the
// screen, so its height shortens as the eye climbs over the cup instead of
// lying across the desk. And the lamps tint it after dark.
export function steam(scene,mood,cups){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(cups.flatMap(([x,y,z])=>[x,y+rise/2-sink,z]),3));
  geometry.setAttribute("seed",new T.Float32BufferAttribute(cups.map((_,i)=>i*.37),1));
  const uniforms={time:{value:7.3},scale:{value:1},timeOfDay:mood};
  const points=new T.Points(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`attribute float seed; uniform float scale; varying float vSeed, upright;
      void main(){
        vSeed=seed;
        vec3 gaze=normalize(cameraPosition-position);
        upright=sqrt(max(0.,1.-gaze.y*gaze.y));
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=scale*${rise.toFixed(2)}*projectionMatrix[1][1]/-p.z;
      }`,
    fragmentShader:`uniform float time, timeOfDay; varying float vSeed, upright;
      float strand(float x, float w){ return exp(-x*x/(w*w)); }
      void main(){
        float h=(.5-gl_PointCoord.y)/max(upright,.2)+.5, x=gl_PointCoord.x-.5;
        if(h<0. || h>1.) discard;
        float a=time*.5+vSeed*17.;
        float bend=(.075*sin(6.1*h-a)+.06*sin(10.*h-1.5*a+2.7)+.016*sin(16.*h-2.5*a))*(.3+1.1*h);
        float width=.024+.034*h, wave=.74+.19*sin(13.*h-2.*a)+.07*sin(24.*h-3.5*a);
        float core=strand(x-bend,width)*wave, curl=strand(x-bend-.07*sin(7.*h-a+1.)*(.3+h),width*1.3), mist=strand(x-bend,width*2.8);
        float fade=smoothstep(0.,.1,h)*(1.-smoothstep(.3,.97,h))*smoothstep(.1,.5,upright);
        vec3 lit=timeOfDay<.5?vec3(1.):timeOfDay<1.5?vec3(1.,.93,.82):vec3(1.,.90,.75);
        float veil=timeOfDay<.5?1.1:timeOfDay<1.5?.92:.82;
        gl_FragColor=vec4(lit,veil*fade*(.44*core+.22*curl+.11*mist));
      }`
  }));
  points.name="Coffee steam";
  points.renderOrder=5;
  points.raycast=()=>{};
  points.frustumCulled=false;
  scene.add(points);

  // While the eye rests, only the air over a cup changes. Keep the finished
  // frame and redraw that small window, not the whole room.
  const still=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const copy={value:null};
  still.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{copy},depthTest:false,depthWrite:false,
    vertexShader:"varying vec2 at; void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:"varying vec2 at; uniform sampler2D copy; void main(){gl_FragColor=vec4(texture2D(copy,at).rgb,1.);}"
  })));
  const size=new T.Vector2(), p=new T.Vector4(), origin=new T.Vector2();

  // The sprites on screen, in CSS pixels from the lower left corner.
  function windows(renderer,camera){
    renderer.getSize(size);
    const list=[];
    for(const [x,y,z] of cups){
      p.set(x,y+rise/2-sink,z,1).applyMatrix4(camera.matrixWorldInverse);
      const depth=-p.z;
      if(depth<.05) continue;
      p.applyMatrix4(camera.projectionMatrix);
      const half=rise*camera.projectionMatrix.elements[5]/depth*size.y/4+2;
      const u=(p.x/p.w+1)*size.x/2, v=(p.y/p.w+1)*size.y/2;
      const left=Math.max(0,Math.floor(u-half)), low=Math.max(0,Math.floor(v-half));
      const w=Math.min(size.x,Math.ceil(u+half))-left, h=Math.min(size.y,Math.ceil(v+half))-low;
      if(w>0 && h>0) list.push([left,low,w,h]);
    }
    return list;
  }
  return {
    update(renderer,seconds){
      uniforms.time.value=seconds;
      uniforms.scale.value=renderer.getDrawingBufferSize(size).y/2;
    },
    inView:(renderer,camera)=>windows(renderer,camera).length>0,
    // Call right after a full render, before the browser takes the frame.
    keep(renderer){
      renderer.getDrawingBufferSize(size);
      if(!copy.value || copy.value.image.width!==size.x || copy.value.image.height!==size.y){
        copy.value?.dispose();
        copy.value=new T.FramebufferTexture(size.x,size.y);
      }
      renderer.copyFramebufferToTexture(origin,copy.value);
    },
    redraw(renderer,camera){
      renderer.render(still,flat);
      renderer.setScissorTest(true);
      for(const area of windows(renderer,camera)){
        renderer.setScissor(...area);
        renderer.render(scene,camera);
      }
      renderer.setScissorTest(false);
    }
  };
}
