import * as T from "../vendor/three.module.min.js";
import { randomSequence } from "./workshop.js?v=auto";

// Decode one matched set only after the visitor enters. The four maps
// share projection and crop, so the sky, practicals and snow switch together.
export function loadHarbour(){
  const loader=new T.TextureLoader();
  const variant=matchMedia("(max-width: 800px)").matches?"-mobile":"";
  return Promise.all(["day","blue","night","aurora"].map(name=>
    loader.loadAsync(new URL("./harbour-"+name+variant+".webp",import.meta.url).href)
  ));
}

export function harbour(scene,timeOfDay,maps) {
  const sky={value:maps[timeOfDay.value]}, auroraPhase={value:-1};
  // The green/violet curtains occupy the left and middle upper window only.
  // A frustum test avoids animating an unseen panorama while the visitor faces away.
  const upperWindow=new T.Box3(new T.Vector3(-2.27,1.50,-2.575),new T.Vector3(.60,2.77,-2.565));
  const frustum=new T.Frustum(), projection=new T.Matrix4();
  let elapsed=0, previous=null;
  const landscape=new T.ShaderMaterial({
    uniforms:{sky,timeOfDay,auroraPhase},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 at;
      void main(){
        at=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 at;
      uniform sampler2D sky;
      uniform float timeOfDay, auroraPhase;
      // Extract only the coloured emission, not the neutral stars, cathedral,
      // harbour or reflections. The UV gate fades before the skyline at .53.
      vec3 auroraEmission(vec2 uv,vec3 c){
        float region=smoothstep(.53,.61,uv.y)*(1.-smoothstep(.90,.96,uv.y))*(1.-smoothstep(.52,.60,uv.x));
        float green=smoothstep(.005,.055,c.g-.82*c.b)*smoothstep(.025,.08,c.g-c.r);
        float violet=smoothstep(.007,.055,c.r-c.g)*smoothstep(.016,.07,c.b-c.g);
        return clamp(c-vec3(.009,.035,.075),0.,.5)*max(green,violet)*region;
      }
      void main(){
        vec3 ray=normalize(at);
        float azimuth=atan(ray.x,-ray.z);
        float elevation=asin(clamp(ray.y,-1.,1.));
        // One spherical projection. Compress the extreme downward rays
        // into the ice foreground instead of exposing a bottom seam.
        float v=elevation<0. ? .36+.35*tanh(elevation/.2856) : .36+elevation/.816;
        vec2 uv=vec2(.502+azimuth/2.62,v);
        vec3 rgb=texture2D(sky,clamp(uv,.002,.998)).rgb;
        if(timeOfDay>2.5 && auroraPhase>=0. && uv.y>.53 && uv.y<.96 && uv.x<.60){
          // A 54-second slow periodic drift in the emission alone. The base
          // sample never moves. The masked chroma gently travels and changes
          // shape, rather than blinking or shifting the whole view.
          float phase=auroraPhase*6.2831853;
          vec2 shift=vec2(.006*sin(phase+uv.x*9.+uv.y*3.),.009*sin(phase+uv.x*12.));
          vec2 nextUV=clamp(uv+shift,.002,.998);
          vec3 held=auroraEmission(uv,rgb), moving=auroraEmission(nextUV,texture2D(sky,nextUV).rgb);
          float breath=1.+.075*sin(phase+uv.x*10.+uv.y*2.);
          rgb=max(vec3(0.),rgb+.48*(moving*breath-held));
        }
        vec3 high=timeOfDay<.5?vec3(.72,.79,.86):timeOfDay<1.5?vec3(.088,.247,.51):vec3(.018,.035,.068);
        rgb=mix(rgb,high,smoothstep(.92,1.05,uv.y));
        gl_FragColor=vec4(rgb,1.);
      }`
  });
  const horizon=new T.Mesh(new T.SphereGeometry(34,48,24),landscape);
  horizon.position.set(0,1.25,-2.66);
  horizon.renderOrder=-1;
  scene.add(horizon);

  // A faint Fresnel tint on actual glazing, separate from the sky.
  const pane=new T.Mesh(new T.PlaneGeometry(4.54,1.962),new T.ShaderMaterial({
    uniforms:{timeOfDay},transparent:true,depthWrite:false,
    vertexShader:`varying vec3 gaze;
      void main(){gaze=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 gaze; uniform float timeOfDay;
      void main(){gl_FragColor=vec4(mix(vec3(.82,.885,.976),vec3(1.,.74,.49),min(timeOfDay,2.)*.3),.009+.19*pow(1.-normalize(gaze).z,2.));}`
  }));
  pane.position.set(0,1.785,-2.57);
  scene.add(pane);
  const random=randomSequence(314);
  const flakes=new T.BufferGeometry();
  const count=2400;
  const xyz=Array.from({length:count},()=>[random()*26-13,random()*10,-2.78-random()*15]).flat();
  const picks=Array.from({length:count},()=>random());
  flakes.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  flakes.setAttribute("pick",new T.Float32BufferAttribute(picks,1));
  const clock={value:0}, daylight={value:timeOfDay.value===0?1:0};
  const snow=new T.Points(flakes,new T.ShaderMaterial({
    uniforms:{clock,daylight},transparent:true,depthWrite:false,
    vertexShader:`attribute float pick; uniform float clock, daylight;
      void main(){
        if(daylight>.5 && pick>.42){
          gl_Position=vec4(2.,2.,2.,1.);
          gl_PointSize=0.;
          return;
        }
        vec3 p=position;
        float speed=mix(.19,.105,daylight);
        p.y=mod(p.y-clock*(speed+.075*sin(p.x)),10.)-.52;
        p.x+=mix(.24,.18,daylight)*sin(clock*(.5-.15*daylight)+position.y);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(mix(25.,19.,daylight)/(-v.z),1.,mix(5.,3.6,daylight));
      }`,
    fragmentShader:`uniform float daylight;
      void main(){
        vec3 tone=mix(vec3(.86,.92,1.),vec3(.96,.96,.94),daylight);
        float alpha=mix(.74,.46,daylight);
        gl_FragColor=vec4(tone,alpha*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));
      }`
  }));
  snow.frustumCulled=false;
  scene.add(snow);
  snow.visible=timeOfDay.value===0 || timeOfDay.value===2;
  return {
    update(seconds,timestamp=null){
      clock.value=seconds;
      if(timestamp===null){previous=null; auroraPhase.value=-1; return;}
      // Freeze the phase while hidden or facing away, rather than jumping on return.
      if(previous!==null) elapsed=(elapsed+Math.min(.25,Math.max(0,(timestamp-previous)/1000)))%54;
      previous=timestamp; auroraPhase.value=elapsed/54;
    },
    auroraInView(camera){
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      return frustum.setFromProjectionMatrix(projection).intersectsBox(upperWindow);
    },
    auroraInfo(){return {active:auroraPhase.value>=0,elapsed};},
    change(mode){
      sky.value=maps[mode];
      daylight.value=mode===0?1:0;
      snow.visible=mode===0 || mode===2;
    }
  };
}
