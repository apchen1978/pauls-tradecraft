// src/zhPhrase.js rewrites the rendered Chinese text so lines break between words: it puts a zero-width space between
// words and a no-break space after some figures. The page source and the data files are unchanged, so a test that
// compares visible text has to tolerate those two characters.
const ZERO_WIDTH = "​";
const SPECIAL = new Set(["\\", "^", "$", ".", "*", "+", "?", "(", ")", "[", "]", "{", "}", "|", "/"]);
const escapeChar = (char) => (SPECIAL.has(char) ? "\\" + char : char);

/** A RegExp that matches `text` even when zero-width spaces or no-break spaces sit between its characters. */
export function loose(text, { exact = false } = {}) {
  const body = [...String(text)]
    .map((char) => (/\s/.test(char) ? "[\\s\\u00a0\\u200b]*" : escapeChar(char)))
    .join("[" + ZERO_WIDTH + "]?");
  return new RegExp(exact ? "^\\s*" + body + "\\s*$" : body);
}

/** `text` with zero-width spaces removed and no-break spaces turned into ordinary spaces. */
export function plain(text) {
  return String(text).replace(/​/g, "").replace(/ /g, " ");
}
