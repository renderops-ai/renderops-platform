// Histogram data + time helpers for the Logs page.
// 41 one-minute buckets starting at 12:50 PM (so index 15 = 1:05 PM, index 30 = 1:20 PM).

export type Bar = { info: number; warn: number; error: number };

export const N = 41;
const START_MIN = 12 * 60 + 50; // 12:50 PM

function parts(i: number) {
  const tot = START_MIN + i;
  const h24 = Math.floor(tot / 60);
  const m = tot % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  let hh = h24 % 12;
  if (hh === 0) hh = 12;
  return { hh, m, ampm };
}

export const shortTime = (i: number) => {
  const { hh, m } = parts(i);
  return `${hh}:${String(m).padStart(2, "0")}`;
};
export const fullTime = (i: number) => {
  const { hh, m, ampm } = parts(i);
  return `${hh}:${String(m).padStart(2, "0")}:00 ${ampm}`;
};
export const chipTime = (i: number) => {
  const { hh, m, ampm } = parts(i);
  return `${hh}:${String(m).padStart(2, "0")} ${ampm}`;
};

export const MAX = 1000;

export const BARS: Bar[] = Array.from({ length: N }, (_, i) => {
  const seed = Math.sin(i * 12.9898) * 43758.5453;
  const r = seed - Math.floor(seed);
  return {
    info: 180 + Math.round(r * 470),
    warn: 30 + Math.round(r * 110),
    error: 15 + Math.round((1 - r) * 150),
  };
});
