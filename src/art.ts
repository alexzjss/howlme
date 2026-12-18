import type { Save } from "./state";
import * as T from "three";
export const palettes = [
  ["#ffd49c", "#d99764", "#a76546", "#6d3e32"],
  ["#553137", "#cf6939", "#ffcd62", "#514675"],
  ["#35938a", "#da5541", "#5770bf", "#aa68a1"],
];
export function avatar(
  c: CanvasRenderingContext2D,
  s: Save,
  step = 0,
  back = false,
) {
  const [skin, hair, coat] = palettes.map(
    (p, i) => p[[s.skin, s.hair, s.coat][i]],
  );
  const ink = "#302339";
  function box(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function oval(x: number, y: number, w: number, h: number, color: string) {
    for (let j = -h; j <= h; j++) {
      const radius = Math.round(w * Math.sqrt(1 - (j / h) ** 2));
      box(x - radius, y + j, 2 * radius + 1, 1, color);
    }
  }
  c.clearRect(0, 0, 32, 40);
  for (const x of [9, 17]) {
    const lift = (x === 9 ? step : -step) > 0 ? 3 : 0;
    box(x, 30, 6, 10 - lift, ink);
    box(x + 1, 32, 4, 4 - lift, "#616383");
    box(x + 1, 37 - lift, 4, 1, "#ae6644");
  }
  box(7, 22, 18, 12, ink);
  box(9, 23, 14, 9, coat);
  for (const x of [5, 22]) {
    box(x, 24, 5, 9, ink);
    box(x + 1, 25, 3, 5, coat);
    box(x + 1, 30, 3, 2, skin);
  }
  box(10, 24, 12, 3, "#ffd66b");
  box(14, 27, 2, 5, "#fff2b0");
  if (back) {
    box(10, 25, 12, 8, ink);
    box(11, 26, 10, 6, "#c06b3e");
    box(15, 28, 2, 2, "#ffce73");
  }
  if (s.style === 2)
    for (const x of [5, 26]) {
      oval(x, 20, 4, 8, ink);
      oval(x, 20, 3, 7, hair);
    }
  oval(15, 14, 12, 11, ink);
  oval(15, 14, 11, 10, hair);
  if (!back) {
    oval(15, 18, 9, 6, skin);
    for (const x of [10, 19]) {
      box(x, 16, 3, 5, ink);
      box(x, 16, 1, 1, "#fff");
      box(x - 1, 20, 4, 1, "#df8269");
    }
    box(14, 22, 3, 1, "#aa5542");
    for (const x of [6, 9, 12, 16, 20, 23]) box(x, 10, 3, (x % 4) + 4, hair);
  }
  if (s.style === 1) {
    oval(16, 5, 7, 5, ink);
    oval(16, 5, 6, 4, hair);
    box(10, 6, 12, 2, coat);
  }
  if (s.style === 3) {
    oval(15, 9, 11, 8, ink);
    oval(15, 9, 10, 7, coat);
    box(2, 10, 28, 4, ink);
    box(3, 10, 26, 2, "#f9b44e");
  } else {
    box(9, 8, 6, 1, "#ffffff50");
    box(7, 9, 3, 1, "#ffffff50");
  }
}
function sheet(width: number, height: number) {
  const el = document.createElement("canvas");
  el.width = width;
  el.height = height;
  const map = new T.CanvasTexture(el);
  map.magFilter = map.minFilter = T.NearestFilter;
  map.generateMipmaps = false;
  map.colorSpace = T.SRGBColorSpace;
  return { map, c: el.getContext("2d")! };
}
function tint(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  season: number,
  ground = false,
) {
  const pixels = c.getImageData(0, 0, w, h);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    if (g <= r || g <= b || b > g * 0.82) continue;
    const v = g / 255;
    const colors = ground
      ? [
          [g * 0.65, g * 0.93, g * 0.49],
          [g * 0.54, g * 0.85, g * 0.46],
          [g * 1.14, g * 0.77, g * 0.36],
          [g * 0.9 + 40, g * 0.84 + 64, g * 0.72 + 99],
        ]
      : [
          [g * 0.81, g, g * 0.49],
          [r * 0.86, g * 0.94, b],
          [g * 1.43, g * 0.69, g * 0.29],
          [g * 0.98, g * 1.08, g + v * 58],
        ];
    data.set(colors[season], i);
  }
  c.putImageData(pixels, 0, 0);
}
function lantern(c: CanvasRenderingContext2D) {
  c.save();
  c.translate(194, 114);
  c.clearRect(0, 0, 36, 40);
  const rows = [
    "     d     ",
    "    dgd    ",
    "   dgggd   ",
    "  dbbbbdd  ",
    " dbggbbbdd ",
    "ddddddddddd",
    " dbbbbbbbd ",
    " dgoyyyogd ",
    " dgywwwygd ",
    " dgywwwygd ",
    " dgywwwygd ",
    " dgoyyyogd ",
    " dbgggggbd ",
    " ddddddddd ",
    "   dbbbd   ",
    "    dgd    ",
  ];
  const colors: Record<string, string> = {
    d: "#372338",
    b: "#774335",
    g: "#ce8240",
    o: "#ff9a28",
    y: "#ffdf53",
    w: "#fff6bb",
  };
  for (let i = 0; i < 40; i++) {
    const row = rows[i - 1] ?? (i === 0 ? "" : "    dbd    ");
    for (let x = 0; x < row.length; x++)
      if (row[x] !== " ") {
        c.fillStyle = colors[row[x]];
        c.fillRect(7 + x * 2, i, 2, 1);
      }
  }
  c.fillStyle = "#392538";
  c.fillRect(12, 36, 12, 4);
  c.fillStyle = "#ad6540";
  c.fillRect(13, 36, 9, 1);
  c.restore();
}
function meadow(c: CanvasRenderingContext2D, season: number) {
  let seed = 9;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const terrain = c.getImageData(0, 0, 960, 600).data;
  for (let i = 0; i < 1080; i++) {
    const x = Math.floor(rand() * 960),
      y = Math.floor(rand() * 600);
    const index = (y * 960 + x) * 4;
    if (terrain[index + 1] < terrain[index] + 18 || terrain[index + 2] > 125)
      continue;
    for (let j = 0; j < 10; j++) {
      const a = x + Math.floor(rand() * 16),
        b = y + Math.floor(rand() * 9);
      c.fillStyle = ["#4e9b50", "#448849", "#ab5129", "#a9bfd6"][season];
      c.fillRect(a, b, 1, 3);
      c.fillRect(a + 1, b - 1, 1, 2);
      c.fillStyle = ["#e1ed75", "#ade069", "#ffbf36", "#f6fcff"][season];
      c.fillRect(a - 1, b, 1, 2);
      if (i % 4 === 0 && j % 2 === 0) {
        c.fillStyle = ["#ffa2bc", "#fff197", "#ed6930", "#fbffff"][season];
        c.fillRect(a - 1, b - 2, 3, 2);
        c.fillStyle = "#fff4c8";
        c.fillRect(a, b - 3, 1, 2);
      }
    }
  }
}
export function createArt() {
  const tiles = sheet(1024, 512),
    land = sheet(960, 600);
  const images = ["atlas", "forest", "land"].map((name) => {
    const image = new Image();
    image.src = "./" + name + ".png";
    return image;
  });
  let ready = false,
    previous = "";
  Promise.all(images.map((i) => i.decode())).then(() => (ready = true));
  function update(s: Save, season: number) {
    const key = [s.skin, s.hair, s.coat, s.style, season].join();
    if (!ready) return false;
    if (previous === key) return true;
    previous = key;
    const [base, forest, terrain] = images;
    land.c.drawImage(terrain, 0, 0);
    tint(land.c, 960, 600, season, true);
    meadow(land.c, season);
    land.map.needsUpdate = true;
    const c = tiles.c;
    c.clearRect(0, 0, 1024, 512);
    c.drawImage(base, 0, 0);
    lantern(c);
    c.clearRect(0, 0, 634, 112);
    const half = forest.width / 2;
    for (let i = 0; i < 3; i++) {
      c.drawImage(
        forest,
        (i % 2) * half,
        i === 2 ? half : 0,
        half,
        half,
        82 * i,
        0,
        80,
        96,
      );
    }
    tint(c, 246, 96, season);
    for (let i = 0; i < 3; i++) {
      c.filter = ["none", "hue-rotate(155deg)", "hue-rotate(305deg)"][i];
      const x = 246 + 130 * i;
      c.drawImage(forest, half, half, half, half, x, 0, 128, 112);
      c.filter = "none";
      if (i) {
        c.save();
        c.beginPath();
        c.rect(x, 63, 128, 49);
        c.clip();
        c.drawImage(forest, half, half, half, half, x, 0, 128, 112);
        c.restore();
      }
    }
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate(32 * i, 180);
      avatar(c, s, (i % 3) - 1, i >= 3);
      c.restore();
    }
    tiles.map.needsUpdate = true;
    return true;
  }
  return { tiles: tiles.map, land: land.map, update };
}
