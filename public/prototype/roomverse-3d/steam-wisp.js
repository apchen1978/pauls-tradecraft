// One thin, curling veil of steam over a cup (the wisp first made for Rooms 02 and 04, shared from 2027-01-01). Each cup is a single point drawn by a shader,
// so it adds no mesh and no picture. It stands still until update(t) moves it.
export function steamWisp(THREE, name, cups, strength = 0.34) {
  const geometry = new THREE.BufferGeometry(), H = 0.2;
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(cups.flatMap((cup) => [cup.x, cup.y + H / 2 - 0.006, cup.z])), 3)); // y: just under the rim
  geometry.setAttribute("seed", new THREE.BufferAttribute(new Float32Array(cups.map((cup, i) => cup.seed ?? i * 0.37)), 1));
  const uniforms = { time: { value: 0 }, veil: { value: 0 }, scale: { value: 1 } };
  const material = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: `attribute float seed; uniform float scale; varying float vSeed;
      void main() { vSeed = seed; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = scale * ${H.toFixed(3)} * projectionMatrix[1][1] / -mv.z; }`,
    fragmentShader: `uniform float time, veil; varying float vSeed;
      float strand(float x, float w) { return exp(-x * x / (w * w)); }
      void main() {
        float h = 1. - gl_PointCoord.y, x = gl_PointCoord.x - .5, a = time * .5 + vSeed * 17.;
        float bend = (.075 * sin(6.1 * h - a) + .06 * sin(10. * h - 1.5 * a + 2.7) + .016 * sin(16. * h - 2.5 * a)) * (.3 + 1.1 * h);
        float width = .024 + .034 * h, wave = .74 + .19 * sin(13. * h - 2. * a) + .07 * sin(24. * h - 3.5 * a);
        float core = strand(x - bend, width) * wave, curl = strand(x - bend - .07 * sin(7. * h - a + 1.) * (.3 + h), width * 1.3), mist = strand(x - bend, width * 2.8);
        float fade = smoothstep(0., .1, h) * (1. - smoothstep(.3, .97, h));
        gl_FragColor = vec4(.99, .965, .91, veil * fade * (.44 * core + .22 * curl + .11 * mist));
      }` });
  material.opacity = strength;
  const points = new THREE.Points(geometry, material), size = new THREE.Vector2();
  points.name = name; points.raycast = () => {}; points.frustumCulled = false; points.renderOrder = 5;
  points.onBeforeRender = (renderer) => { uniforms.scale.value = renderer.getDrawingBufferSize(size).y / 2; uniforms.veil.value = Math.min(1.15, material.opacity * 2.6); };
  const update = (t) => { uniforms.time.value = t % 5027; }; // whole turns of every curl, so a long visit keeps its precision
  update(7.3);
  return { points, update, time: () => uniforms.time.value };
}
