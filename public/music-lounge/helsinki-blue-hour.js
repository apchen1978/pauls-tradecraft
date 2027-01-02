export const helsinki = {
  title: "赫爾辛基的藍色時光",
  titleEn: "Helsinki Blue Hour",
  src: new URLSearchParams(globalThis.location?.search).get("take") === "helsinki-v1"
    ? "/music-lounge/helsinki-blue-hour-v1.m4a?v=4d82c56d95"
    : "/music-lounge/helsinki-blue-hour.m4a?v=1313f05c6c",
  cover: "/gallery/assets/sleeve-helsinki-blue-hour.webp",
};
