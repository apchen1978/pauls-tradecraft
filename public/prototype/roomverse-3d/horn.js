// Real Harmon muted trumpet for Room 04's "Bund at Night" (夜色外灘) and "The Bund Swing" (十里洋場).
// Samples: VS Chamber Orchestra: Community Edition (VSCO 2 CE), Brass/Trumpet/harmonM-sus (v1), CC0 1.0 (see audio/horn/LICENSE.txt).
// Six notes (C4, Eb4, Bb4, D5, F5, A5), each 2.4 s mono 64 kbps MP3 (~115.4 KB total), covering both Bund at Night (B4..F5) and Bund Swing (C4..Eb6).
// Route C expression: subtle attack scoop + velocity-sensitive low-pass filter; returns false if not loaded so the caller falls back to synth.
const SAMPLES = [["C4", 60], ["Eb4", 63], ["Bb4", 70], ["D5", 74], ["F5", 77], ["A5", 81]];
const SAMPLE_SECONDS = 2.4;

let shared = null;
export function createHorn() {
  if (shared) return shared;
  let buffers = null, loading = null;
  const decode = (ctx, data) => new Promise((resolve, reject) => {
    const result = ctx.decodeAudioData(data, resolve, reject);
    if (result && typeof result.then === "function") result.then(resolve, reject);
  });
  return (shared = {
    // Fetch and decode the samples (once). Resolves true when they are ready, false if anything failed.
    load(ctx) {
      loading ??= Promise.all(SAMPLES.map(async ([name, midi]) => {
        const response = await fetch(new URL(`./audio/horn/${name}.mp3`, import.meta.url));
        if (!response.ok) throw new Error(`horn sample ${name}: ${response.status}`);
        return [midi, await decode(ctx, await response.arrayBuffer())];
      })).then((list) => { buffers = list; return true; }, () => false);
      return loading;
    },
    ready: () => Boolean(buffers),
    // Play one note into `destination` at `time`: `bright` selects the brisker 152 BPM Bund Swing voicing; default keeps Bund at Night's warm voicing.
    play(ctx, destination, time, midi, gain, length, dyn = 1, bright = false) {
      if (!buffers) return false;
      const t = Math.max(0, time);
      let best = buffers[0];
      for (const item of buffers) if (Math.abs(item[0] - midi) < Math.abs(best[0] - midi)) best = item;
      const rate = Math.pow(2, (midi - best[0]) / 12);
      const held = Math.min(length, Math.max(bright ? 0.08 : 0.15, (SAMPLE_SECONDS - 0.15) / rate));
      const source = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), out = ctx.createGain();
      source.buffer = best[1];
      source.playbackRate.value = rate;
      if (source.detune) {
        source.detune.setValueAtTime(bright ? -30 : -40, t);
        source.detune.linearRampToValueAtTime(0, t + (bright ? Math.min(0.04, held * 0.4) : 0.05));
      }
      lp.type = "lowpass"; lp.Q.value = 0.7;
      if (bright) {
        lp.frequency.setValueAtTime(1900 + dyn * 800, t);
        lp.frequency.exponentialRampToValueAtTime(2700 + dyn * 1000, t + Math.min(0.06, held * 0.5));
        lp.frequency.exponentialRampToValueAtTime(1800 + dyn * 600, t + held);
        out.gain.setValueAtTime(0.0001, t);
        out.gain.exponentialRampToValueAtTime(gain, t + 0.012);
        out.gain.setValueAtTime(gain, t + Math.max(0.02, held - 0.025));
        out.gain.exponentialRampToValueAtTime(0.0001, t + held + 0.07);
      } else {
        lp.frequency.setValueAtTime(1600 + dyn * 700, t);
        lp.frequency.exponentialRampToValueAtTime(2200 + dyn * 950, t + 0.07);
        lp.frequency.exponentialRampToValueAtTime(1500 + dyn * 550, t + held);
        out.gain.setValueAtTime(0.0001, t);
        out.gain.exponentialRampToValueAtTime(gain, t + 0.015);
        out.gain.setValueAtTime(gain, t + Math.max(0.03, held - 0.04));
        out.gain.exponentialRampToValueAtTime(0.0001, t + held + 0.1);
      }
      source.connect(lp); lp.connect(out); out.connect(destination);
      source.start(t); source.stop(t + held + (bright ? 0.11 : 0.14));
      return true;
    },
  });
}
