// One on-demand recording for the Lounge and all four turntables.
export const firstTrain = {
  title: "雨霽首班車",
  titleEn: "First Train After Rain",
  src: "/music-lounge/first-train.m4a?v=ec76cfb913",
  cover: "/music-lounge/covers/first-train.webp",
};

// Rooms 01–03 mix generated pieces with recorded sides; a-light-left-on.js uses the same player.
// The café uses its existing media-session player and the same recording URL.
export function createRecording(track, { onEnded, onError } = {}) {
  let current;
  function stop() {
    const audio = current;
    if (!audio) return;
    current = null;
    audio.onended = audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }
  function start() {
    stop();
    const audio = current = new Audio();
    audio.loop = !onEnded;
    const fail = () => {
      if (current !== audio) return;
      stop();
      onError?.();
    };
    audio.onerror = fail;
    audio.onended = () => {
      if (current === audio) onEnded?.();
    };
    audio.src = track.src;
    audio.play().catch(fail);
    return true;
  }
  function state() {
    return { title: track.title, titleEn: track.titleEn, backend: "media",
      playing: !!current && !current.paused, pending: !!current && current.readyState < 3,
      currentTime: current?.currentTime ?? 0 };
  }
  return { start, stop, state };
}

export const createFirstTrain = (options) => createRecording(firstTrain, options);
