import { createRecording } from "./first-train.js?v=auto";

// One on-demand recording for the Lounge and the turntables in Rooms 01–03.
export const lightLeftOn = {
  title: "留燈的人",
  titleEn: "A Light Left On",
  src: "/music-lounge/a-light-left-on.m4a?v=97263762d4",
  cover: "/music-lounge/covers/a-light-left-on.webp",
};

export const createLightLeftOn = (options) => createRecording(lightLeftOn, options);
