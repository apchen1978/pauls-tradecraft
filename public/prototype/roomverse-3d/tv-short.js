import * as THREE from "./vendor/three.module.min.js";

// Paul Chen, Leave the Light On, director's cut v4 (82.5 s).
// Silent frames at 00:02, 01:05 and 01:16. Keep the room's music and TV tap independent.
const shots = [
  { id: "rain", glow: 0x395074 },
  { id: "home", glow: 0xd09456 },
  { id: "window", glow: 0x896548 },
];

export function createTvShort({ screen, bounce, faceTv, render, announce }) {
  const bar = document.getElementById("tvShort");
  const play = document.getElementById("tvShortPlay");
  const link = document.getElementById("tvShortLink");
  const original = screen.material;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let active = null, english = false;

  function label(phase) {
    bar.dataset.phase = phase;
    const words = english
      ? { idle: reduced.matches ? "Film still" : "Play short", end: "Close", stop: "Stop", retry: "Retry" }
      : { idle: reduced.matches ? "看劇照" : "看短片", end: "收起", stop: "停止", retry: "重試" };
    play.textContent = words[phase] || words.stop;
    bar.querySelector(".short-title").textContent = english ? "Leave the Light On" : "那盞燈還亮著";
    play.setAttribute("aria-label", play.textContent + (english ? " · Leave the Light On" : "《那盞燈還亮著》"));
    link.textContent = english ? "Full film ↗" : "完整版 ↗";
    link.setAttribute("aria-label", english ? "Leave the Light On on YouTube" : "在 YouTube 看《那盞燈還亮著》完整版");
  }

  function stop() {
    if (!active) return;
    clearTimeout(active.timer);
    cancelAnimationFrame(active.frame);
    screen.material = original;
    bounce.setScalar(0);
    active.material?.dispose();
    active.textures.forEach(texture => texture.dispose());
    active = null;
    label("idle");
    render();
  }

  async function start() {
    faceTv();
    const run = { textures: [] };
    active = run;
    label("loading");
    const frames = reduced.matches ? shots.slice(-1) : shots;
    const loader = new THREE.TextureLoader();
    try {
      await Promise.all(frames.map(({ id }) => new Promise((resolve, reject) => {
        const texture = loader.load(new URL(`./tex/leave-light-${id}-v1.webp`, import.meta.url).href, resolve, undefined, reject);
        texture.colorSpace = THREE.SRGBColorSpace;
        run.textures.push(texture);
      })));
    } catch {
      if (run !== active) return;
      stop();
      label("retry");
      announce(english ? "The short could not load." : "短片暫時無法載入。");
      return;
    }
    if (run !== active) return;

    const uniforms = { current: { value: null }, nextFrame: { value: null }, mixAmount: { value: 0 } };
    run.material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 texCoord;
        void main() {
          texCoord = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `varying vec2 texCoord;
        uniform sampler2D current, nextFrame;
        uniform float mixAmount;
        void main() {
          vec3 a = texture2D(current, texCoord).rgb;
          vec3 b = texture2D(nextFrame, texCoord).rgb;
          gl_FragColor = vec4(mix(a, b, mixAmount) * 1.35, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    screen.material = run.material;
    // Hold each shot without a render loop. Only the two dissolves need frames.
    const hold = i => {
      const last = i === frames.length - 1;
      uniforms.current.value = uniforms.nextFrame.value = run.textures[i];
      uniforms.mixAmount.value = 0;
      bounce.setHex(frames[i].glow);
      label(last ? "end" : frames[i].id);
      render();
      if (last) return;
      run.timer = setTimeout(() => {
        const startTime = performance.now();
        const from = new THREE.Color(frames[i].glow), to = new THREE.Color(frames[i + 1].glow);
        uniforms.nextFrame.value = run.textures[i + 1];
        let lastDraw = 0;
        const fade = now => {
          if (run !== active) return;
          const done = now >= startTime + 1500;
          if (done) return hold(i + 1);
          run.frame = requestAnimationFrame(fade);
          if (now - lastDraw < 1000 / 24) return;
          lastDraw = now;
          const t = THREE.MathUtils.smoothstep(now - startTime, 0, 1500);
          uniforms.mixAmount.value = t;
          bounce.lerpColors(from, to, t);
          render();
        };
        run.frame = requestAnimationFrame(fade);
      }, 3500);
    };
    hold(0);
  }

  play.onclick = () => active ? stop() : start();
  reduced.addEventListener("change", () => { stop(); label("idle"); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && bar.dataset.phase !== "end") stop(); });
  return {
    stop,
    sync(visible, lang) {
      english = lang === "en";
      if (!visible) stop();
      bar.hidden = !visible;
      label(active ? bar.dataset.phase : "idle");
    },
  };
}
