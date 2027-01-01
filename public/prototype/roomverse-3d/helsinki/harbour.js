import * as T from "../vendor/three.module.min.js";
import { randomSequence } from "./workshop.js?v=auto";

// Decode one matched set only after the visitor enters. The three maps
// share projection and crop, so the sky, practicals and snow switch together.
export function loadHarbour(){
  const loader=new T.TextureLoader();
  const variant=matchMedia("(max-width: 800px)").matches?"-mobile":"";
  return Promise.all(["day","blue","night"].map(name=>
    loader.loadAsync(new URL("./harbour-"+name+variant+".webp",import.meta.url).href)
  ));
}

export function harbour(scene,timeOfDay,maps) {
  const sky={value:maps[timeOfDay.value]};
  const landscape=new T.ShaderMaterial({
    uniforms:{sky,timeOfDay},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 at;
      void main(){
        at=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 at;
      uniform sampler2D sky;
      uniform float timeOfDay;
      void main(){
        vec3 ray=normalize(at);
        float azimuth=atan(ray.x,-ray.z);
        float elevation=asin(clamp(ray.y,-1.,1.));
        // Straight verticals on a common distant cylinder. Roll off only
        // beyond the photographed sky/water, never repeat a bay.
        vec2 uv=vec2(.502+azimuth/2.62,.36+elevation/.816);
        vec3 rgb=texture2D(sky,clamp(uv,.002,.998)).rgb;
        vec3 high=timeOfDay<.5?vec3(.72,.79,.86):timeOfDay<1.5?vec3(.088,.247,.51):vec3(.018,.035,.068);
        vec3 low=timeOfDay<.5?vec3(.76,.809,.85):timeOfDay<1.5?vec3(.22,.32,.48):vec3(.051,.083,.129);
        rgb=mix(rgb,high,smoothstep(.92,1.05,uv.y));
        rgb=mix(low,rgb,smoothstep(-.04,.12,uv.y));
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
      void main(){gl_FragColor=vec4(mix(vec3(.82,.885,.976),vec3(1.,.74,.49),timeOfDay*.3),.009+.19*pow(1.-normalize(gaze).z,2.));}`
  }));
  pane.position.set(0,1.785,-2.57);
  scene.add(pane);
  const random=randomSequence(314);
  const flakes=new T.BufferGeometry();
  const xyz=Array.from({length:2400},()=>[random()*26-13,random()*10,-2.78-random()*15]).flat();
  flakes.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  const clock={value:0};
  const snow=new T.Points(flakes,new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,
    vertexShader:`uniform float clock;
      void main(){
        vec3 p=position;
        p.y=mod(p.y-clock*(.19+.075*sin(p.x)),10.)-.52;
        p.x+=.24*sin(clock*.5+position.y);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(25./(-v.z),1.,5.);
      }`,
    fragmentShader:`void main(){gl_FragColor=vec4(.86,.92,1.,.74*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`
  }));
  snow.frustumCulled=false;
  scene.add(snow);
  snow.visible=timeOfDay.value===2;
  return {
    update(seconds){clock.value=seconds;},
    change(mode){
      sky.value=maps[mode];
      snow.visible=mode===2;
    }
  };
}
