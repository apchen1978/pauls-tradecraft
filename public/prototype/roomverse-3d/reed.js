// Real clarinet for Room 04's "The Bund Swing" (十里洋場) reed lead.
// Samples: VS Chamber Orchestra: Community Edition (VSCO 2 CE), Woodwinds/Clarinet/susLong (v2), CC0 1.0 (see audio/reed/LICENSE.txt).
// Four notes (D5, F5, Bb5, D6), each 2.4 s mono 64 kbps MP3 (~76.9 KB total), covering Bund Swing's reed line (C5..Eb6) within +/-2 semitones.
// Returns false if not loaded so the caller falls back to synth.
const SAMPLES = [["D5", 74], ["F5", 77], ["Bb5", 82], ["D6", 86]];
const SAMPLE_SECONDS = 2.4;

let shared = null;
export function createReed() {
  if (shared) return shared;
  let buffers = null, loading = null;
  const decode = (ctx, data) => new Promise((resolve, reject) => {
    const result = ctx.decodeAudioData(data, resolve, reject);
    if (result && typeof result.then === "function") result.then(resolve, reject);
  });
  return (shared = {
    load(ctx) {
      loading ??= Promise.all(SAMPLES.map(async ([name, midi]) => {
        const response = await fetch(new URL(`./audio/reed/${name}.mp3`, import.meta.url));
        if (!response.ok) throw new Error(`reed sample ${name}: ${response.status}`);
        return [midi, await decode(ctx, await response.arrayBuffer())];
      })).then((list) => { buffers = list; return true; }, () => false);
      return loading;
    },
    ready: () => Boolean(buffers),
    play(ctx, destination, time, midi, gain, length, dyn = 1) {
      if (!buffers) return false;
      const t = Math.max(0, time);
      let best = buffers[0];
      for (const item of buffers) if (Math.abs(item[0] - midi) < Math.abs(best[0] - midi)) best = item;
      const rate = Math.pow(2, (midi - best[0]) / 12);
      const held = Math.min(length, Math.max(0.08, (SAMPLE_SECONDS - 0.15) / rate));
      const source = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), out = ctx.createGain();
      source.buffer = best[1];
      source.playbackRate.value = rate;
      lp.type = "lowpass"; lp.Q.value = 0.65;
      lp.frequency.setValueAtTime(2200 + dyn * 900, t);
      lp.frequency.exponentialRampToValueAtTime(3200 + dyn * 1100, t + Math.min(0.05, held * 0.5));
      lp.frequency.exponentialRampToValueAtTime(2000 + dyn * 700, t + held);
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(gain, t + 0.012);
      out.gain.setValueAtTime(gain, t + Math.max(0.02, held - 0.025));
      out.gain.exponentialRampToValueAtTime(0.0001, t + held + 0.07);
      source.connect(lp); lp.connect(out); out.connect(destination);
      source.start(t); source.stop(t + held + 0.11);
      return true;
    },
  });
}
