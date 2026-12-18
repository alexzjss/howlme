import { drawWolf } from "./companions";
import type { Save } from "./state";
import * as T from "three";
import { avatar } from "./avatar";
import { features } from "./wardrobe";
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
    const key = [season, ...features.map((k) => s[k])].join();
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
    for (let i = 0; i < 2; i++) {
      c.save();
      c.translate(670 + i * 24, 0);
      drawWolf(c, i);
      c.restore();
    }
    // Replace the generic tabletops with planked workbenches and brass corners.
    for (const x of [308, 346, 384, 422, 460]) {
      c.fillStyle = "#542f34";
      c.fillRect(x + 1, 24, 34, 7);
      for (const y of [24, 27]) {
        c.fillStyle = "#cc7840";
        c.fillRect(x + 2, y, 32, 2);
        c.fillStyle = "#ffbd64";
        c.fillRect(x + 3, y, 27, 1);
      }
      for (const edge of [3, 30]) {
        c.fillStyle = "#633c34";
        c.fillRect(x + edge, 24, 3, 6);
        c.fillStyle = "#ffc96a";
        c.fillRect(x + edge + 1, 25, 1, 2);
      }
    }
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
    for (let i = 0; i < 16; i++) {
      c.save();
      c.translate(32 * i, 180);
      avatar(c, s, i);
      c.restore();
    }
    tiles.map.needsUpdate = true;
    return true;
  }
  return { tiles: tiles.map, land: land.map, update };
}
