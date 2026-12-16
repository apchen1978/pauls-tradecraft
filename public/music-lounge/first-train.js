// A single recording shared by both turntables and the Lounge. Reuse the
// Lounge's gesture-unlocked context so its pause control also freezes this track.
export function createFirstTrain(onError) {
  let context, source, pending, failed = false;
  function stop() {
    pending?.abort();
    pending = null;
    source?.stop();
    source?.disconnect();
    source = null;
  }
  function start() {
    stop();
    failed = false;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    context ??= new Audio();
    const request = new AbortController();
    pending = request;
    const load = async () => {
      const response = await fetch("/music-lounge/first-train.m4a", { signal: request.signal });
      if (!response.ok) throw new Error("First Train unavailable");
      return context.decodeAudioData(await response.arrayBuffer());
    };
    Promise.all([context.resume(), load()]).then(([, buffer]) => {
      if (pending !== request) return;
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(context.destination);
      source.start();
      pending = null;
    }).catch(() => {
      if (pending !== request) return;
      stop();
      failed = true;
      onError?.();
    });
    return true;
  }
  function state() {
    const sounding = Boolean(source && context.state === "running");
    return { playing: Boolean(source || pending), pending: Boolean(pending), failed,
      title: "雨霽首班車", titleEn: "First Train After Rain", context: context?.state ?? "none",
      notes: sounding ? 1 : 0, bars: 26 };
  }
  return { start, stop, state };
}
