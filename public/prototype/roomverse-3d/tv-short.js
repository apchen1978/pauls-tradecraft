import * as THREE from "./vendor/three.module.min.js";

// Paul Chen, Leave the Light On, director's cut v4 (82.5 s).
// Silent frames at 00:02, 01:05 and 01:16. Keep the room's music and TV tap independent.
const shots = [
  { id: "rain", glow: 0x395074 },
  { id: "home", glow: 0xd09456 },
  { id: "window", glow: 0x896548 },
];

const programs = {
  taipei: { title: ["那盞燈還亮著", "Leave the Light On"], shots, prefix: "leave-light" },
  brooklyn: {
    title: ["末班車之後", "After the Last Train"],
    shots: [{ id: "platform", glow: 0x7594ba }, { id: "headlights", glow: 0xc7ddff }, { id: "arrival", glow: 0xffdba2 }],
    links: [{ id: "YOCgv1o3kgk" }],
  },
  bay: {
    title: ["紫光渡輪", "Violet Ferry"],
    video: "./kitchen/art/violet-ferry-v1.mp4", still: "./kitchen/art/violet-ferry-end-v1.webp",
    links: [{ id: "y3vVFLNDr34", label: ["配樂版", "Music"] }],
  },
  shanghai: {
    title: ["弄堂到晨光", "From Lane to Dawn"],
    shots: [{ id: "lane", glow: 0xc97b45 }, { id: "cat", glow: 0xfcb976 },
      { id: "dawn", glow: 0x9772bf }, { id: "train", glow: 0xef9a67 }],
    links: [
      { id: "YAJyhePzBUk", label: ["那盞燈", "Light"], title: ["那盞燈還亮著", "Leave the Light On"] },
      { id: "4dkKkDzPqUQ", label: ["首班車", "Train"], title: ["雨霽首班車", "First Train After Rain"] },
    ],
  },
};

function mountBar(stage, links) {
  const bar = document.createElement("div");
  bar.id = "tvShort";
  bar.hidden = true;
  bar.innerHTML = '<span class="short-title" aria-hidden="true"></span><button type="button" id="tvShortPlay"></button>';
  links.forEach(({ id }, i) => {
    const link = document.createElement("a");
    link.id = i ? "tvShortLink2" : "tvShortLink";
    link.href = "https://youtu.be/" + id;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    bar.append(link);
  });
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  bar.append(status);
  stage.append(bar);
  return bar;
}

export function createTvShort({ screen, stage, city = "taipei", bounce = new THREE.Color(0), faceTv, render, announce }) {
  const program = programs[city];
  const bar = stage ? mountBar(stage, program.links) : document.getElementById("tvShort");
  const play = bar.querySelector("#tvShortPlay");
  const links = bar.querySelectorAll("a");
  const original = screen.material;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let active = null, english = false;

  function label(phase) {
    bar.dataset.phase = phase;
    const words = english
      ? { idle: reduced.matches ? "Film still" : "Play short", end: "Close", stop: "Stop", retry: "Retry" }
      : { idle: reduced.matches ? "看劇照" : "看短片", end: "收起", stop: "停止", retry: "重試" };
    play.textContent = words[phase] || words.stop;
    const language = english ? 1 : 0;
    const title = program.title[language];
    bar.querySelector(".short-title").textContent = title;
    play.setAttribute("aria-label", play.textContent + (english ? " · " + title : "《" + title + "》"));
    links.forEach((link, i) => {
      const source = program.links?.[i];
      const name = source?.title?.[language] ?? title;
      link.textContent = (source?.label?.[language] ?? (english ? "Full film" : "完整版")) + " ↗";
      link.setAttribute("aria-label", english ? name + " on YouTube" : "在 YouTube 看《" + name + "》");
    });
  }

  function stop() {
    if (!active) return;
    clearTimeout(active.timer);
    cancelAnimationFrame(active.frame);
    if (active.video) {
      const video = active.video;
      video.onerror = video.onended = null;
      if (active.callback != null) video.cancelVideoFrameCallback(active.callback);
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    screen.material = original;
    bounce.copy(active.initialGlow);
    active.material?.dispose();
    active.textures.forEach(texture => texture.dispose());
    active = null;
    label("idle");
    render();
  }

  function failed(run) {
    if (run !== active) return;
    stop();
    label("retry");
    const message = english ? "The short could not load." : "短片暫時無法載入。";
    if (announce) announce(message);
    else bar.querySelector('[role="status"]').textContent = message;
  }

  // Room 03's screen faces the room on the back of its plane. Match the
  // orientation of the film master without changing the original TV material.
  function bayFrame(run, texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.repeat.x = -1;
    texture.offset.x = 1;
    run.material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false });
    screen.material = run.material;
    render();
  }

  async function playFerry(run) {
    if (reduced.matches) {
      const still = await new THREE.TextureLoader().loadAsync(new URL(program.still, import.meta.url).href);
      if (run !== active) return still.dispose();
      run.textures.push(still);
      bayFrame(run, still);
      label("end");
      return;
    }
    const video = run.video = document.createElement("video");
    video.muted = video.playsInline = true;
    video.onerror = () => failed(run);
    video.src = new URL(program.video, import.meta.url).href;
    await video.play();
    if (run !== active) return;
    const texture = new THREE.VideoTexture(video);
    run.textures.push(texture);
    bayFrame(run, texture);
    label("playing");
    const tick = () => {
      if (run !== active || video.ended) return;
      render();
      if (video.requestVideoFrameCallback) run.callback = video.requestVideoFrameCallback(tick);
      else run.frame = requestAnimationFrame(tick);
    };
    video.onended = () => { label("end"); render(); };
    tick();
  }

  async function start() {
    faceTv();
    const run = { textures: [], initialGlow: bounce.clone() };
    active = run;
    if (stage) bar.querySelector('[role="status"]').textContent = "";
    label("loading");
    if (program.video) return playFerry(run).catch(() => failed(run));
    const frames = reduced.matches ? program.shots.slice(-1) : program.shots;
    const loader = new THREE.TextureLoader();
    try {
      await Promise.all(frames.map(({ id }) => new Promise((resolve, reject) => {
        const texture = loader.load(new URL(`./tex/${program.prefix ?? "short"}-${id}-v1.webp`, import.meta.url).href, resolve, undefined, reject);
        texture.colorSpace = THREE.SRGBColorSpace;
        run.textures.push(texture);
      })));
    } catch {
      failed(run);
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
  const motionChanged = () => { stop(); label("idle"); };
  const visibilityChanged = () => { if (document.hidden && bar.dataset.phase !== "end") stop(); };
  reduced.addEventListener("change", motionChanged);
  document.addEventListener("visibilitychange", visibilityChanged);
  return {
    stop,
    dispose() {
      stop();
      reduced.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", visibilityChanged);
      if (stage) bar.remove();
    },
    setLang(lang) { english = lang === "en"; label(bar.dataset.phase || "idle"); },
    sync(visible, lang = document.documentElement.lang) {
      english = lang === "en";
      if (!visible) stop();
      bar.hidden = !visible;
      label(active ? bar.dataset.phase : "idle");
    },
  };
}
