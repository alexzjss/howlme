import { colors, type Appearance } from "./wardrobe";
export const directions = ["Frente", "Direita", "Costas", "Esquerda"];
export function frameIndex(direction: number, time: number, walking: boolean) {
  return (
    direction * 4 +
    (walking
      ? [0, 1, 0, 2][Math.floor(time / 125) % 4]
      : time % 3900 < 125
        ? 3
        : 0)
  );
}
function shade(hex: string, amount: number) {
  const target = amount < 0 ? [34, 21, 57] : [255, 248, 222];
  return (
    "rgb(" +
    target
      .map((end, i) => {
        const base = parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
        return Math.round(base + (end - base) * Math.abs(amount));
      })
      .join(",") +
    ")"
  );
}
// Each pixel pattern is anchored to the same 32 × 44 cell in the world and editor.
export function avatar(
  ctx: CanvasRenderingContext2D,
  s: Appearance,
  frame: number,
) {
  const facing = Math.floor(frame / 4),
    side = facing % 2 === 1,
    back = facing === 2;
  const step = [0, 1, -1, 0][frame % 4];
  const hair = colors.hair[s.hair],
    skin = colors.skin[s.skin],
    coat = colors.coat[s.coat],
    accent = colors.accent[s.accent],
    pants = colors.pants[s.pants];
  const ink = "#211c34";
  const palette: Record<string, string> = {
    k: ink,
    w: "#fff8de",
    n: "#393451",
    g: "#717292",
    l: "#b3c6db",
    e: colors.eyes[s.eyes],
    s: skin,
    d: shade(skin, -0.25),
    r: shade(skin, -0.45),
    p: "#ec876d",
    h: hair,
    H: shade(hair, 0.33),
    j: shade(hair, -0.39),
    J: shade(hair, -0.7),
    c: coat,
    C: shade(coat, 0.42),
    b: shade(coat, -0.38),
    B: shade(coat, -0.67),
    a: accent,
    A: shade(accent, 0.53),
    o: shade(accent, -0.4),
    t: pants,
    T: shade(pants, 0.4),
    u: shade(pants, -0.45),
  };
  function draw(x: number, y: number, rows: string[]) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[row[i]];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x + i, y + j, 1, 1);
        }
      }
    });
  }
  ctx.save();
  ctx.clearRect(0, 0, 32, 44);
  if (facing === 3) {
    ctx.translate(32, 0);
    ctx.scale(-1, 1);
  }
  for (const leg of [-1, 1]) {
    const stride = leg * step;
    const x = side ? 13 + stride * 4 : 12 + leg * 3;
    draw(x, 33 - Math.max(0, stride) * 2, [
      ".kkkkk.",
      ".kTttk.",
      ".kttuk.",
      ".ktuuk.",
      ".kggnk.",
      "knaaank",
      "knnnnnk",
      "kwwwwwk",
      ".kkkkk.",
    ]);
  }
  if (!side && !step) {
    draw(8, 37, [
      "..kggnk..knggk..",
      ".kaAank..knaAak.",
      "kwnnnnk..knnnnwk",
      "kwwwwwk..kwwwwwk",
      ".kkkkk....kkkkk.",
    ]);
  }
  ctx.translate(0, step ? 1 : 0);
  if (s.bag === 0 && side)
    draw(5, 24, [
      "..kkkkk",
      ".kaaaak",
      "koAaaok",
      "koaaook",
      "kkkkkkk",
      "kgnggnk",
      "knnnnnk",
      ".kkkkkk",
    ]);
  if (s.style === 5)
    draw(
      5,
      14,
      Array(14)
        .fill("kJjhhjJkkkkkkkkJjhhjJk")
        .concat([".kjjjk..........kjjjk.", "..kkk............kkk.."]),
    );
  if (s.style === 2)
    for (const x of side ? [1] : [1, 24])
      draw(x, 14, [
        "..kkkk.",
        ".khhhjk",
        "khHHhjk",
        "khhhjjk",
        "khhjjk.",
        "khhjjk.",
        "khhjjk.",
        "khjjk..",
        "kjjjk..",
        ".kjjk..",
        ".kJk...",
        "..k....",
      ]);
  draw(9, 22, [
    "..kkkkkkkkkk..",
    ".kCccccccccbk.",
    "kCcccccbbbbbbk",
    "kCccccccccccbk",
    "kCccccccccccbk",
    "kcccccccccccbk",
    "kcccccccccccbk",
    "kccccccccccbbk",
    "kcccccccccbbbk",
    "kbccccccbbbbbk",
    "kbbbbbbbbbbbBk",
    ".kkkkkkkkkkkk.",
  ]);
  if (s.top === 0)
    draw(9, 23, [
      "kBBbbbbbbbbBBk",
      "kbCCcccccccbbk",
      ".kbbCccccbbBk.",
      "..kkbbbbbbkk..",
      "....w....w....",
      "....w....w....",
      "....a....a....",
      "...bccccccb...",
      "..bccccccccb..",
    ]);
  if (s.top === 1)
    draw(13, 24, [
      "bwwwwb",
      "bwwwwb",
      "bcwwcb",
      "bcwwcb",
      "bcwwcb",
      "bcwwcb",
      "bcwwcb",
      "baaaab",
      "BBBBBB",
    ]);
  if (s.top === 2)
    draw(10, 24, [
      ".tt......tt.",
      ".tt......tt.",
      ".TtttttttTt.",
      ".Tattttttat.",
      ".Tttttttttt.",
      ".Ttggggggtt.",
      ".Tttttttttt.",
      "tttttttttttt",
    ]);
  if (s.top === 3)
    draw(13, 26, ["..ww..", ".wAAw.", "wwaaww", ".waaw.", "..ww.."]);
  if (s.top === 0 && !back && !side) {
    draw(9, 25, [
      "kgCccccccccCgk",
      "knbCCccccCcbnk",
      "knbbwwbbwwbbnk",
      "knCCwcccwccbnk",
      "knccaCCCaccbnk",
      "kgbccccccccbgk",
      "kbccbbbbbbccbk",
      "kbbccccccccbbk",
      ".kbbbbbbbbbbk.",
    ]);
  }
  if (s.bag === 1)
    for (let i = 0; i < 10; i++) draw(10 + i, 24 + i, ["koa", "koo"]);
  if (back && s.bag === 0)
    draw(10, 24, [
      "..kkkkkkkk..",
      ".koAAAAaaok.",
      "koaaaaaaaook",
      "koaaaAaaaook",
      "koaaaaaaaook",
      "kkkkkkkkkkkk",
      "kngggAAgggnk",
      "kgnnnnnnnnnk",
      "knnnnnnnnnnk",
      ".kkkkkkkkkk.",
    ]);
  for (const arm of side ? [0] : [-1, 1]) {
    const x = side ? 12 - step * 3 : 13 + arm * 7;
    draw(x, 25 + (side ? 0 : step * arm), [
      "..kkk.",
      ".kCCck",
      "kCccbk",
      "kCccbk",
      ...(s.top === 3 ? ["ksssdk", "ksssdk"] : ["kccbbk", "kbbBBk"]),
      "koaaok",
      "ksssdk",
      ".kddk.",
      "..kk..",
    ]);
  }
  // Crown, jaw, ears and locks.
  draw(4, 4, [
    "........kkkkkkkk........",
    ".....kkkhhhhhhhhkkk.....",
    "....khhhHHHHHHhhhhhk....",
    "...khhHHhhhhhhhHHhhjk...",
    "..khHHhhhhhhhhhhhhhhjk..",
    ".khHhhhhhhhhhhhhhhhhjjk.",
    ".khhhhhhhhhhhhhhhhhhjjk.",
    "khhhhhhhhhhhhhhhhhhhjjjk",
    "khhhhhhhhhhhhhhhhhhjjjjk",
    "khhhhhhhhhhhhhhhhhjjjjjk",
    "kjhhhhhhhhhhhhhhhhjjjjJk",
    "kjjhhhhhhhhhhhhhhjjjjjJk",
    "kjjjhhhhhhhhhhhhjjjjjjJk",
    ".kjjjhhhhhhhhhhjjjjjjJk.",
    ".kJjjjjhhhhhhjjjjjjjjJk.",
    "..kJjjjjjjjjjjjjjjjjJk..",
    "...kJjjjjjjjjjjjjjjJk...",
    "....kJJjjJJjjjJJjjJk....",
    ".....kkJkJJkkkJkkJk.....",
    ".......k.kk...k..k......",
  ]);
  if (s.style === 1)
    draw(8, 0, [
      "...kkkkkk...",
      "..khHHhhjk..",
      ".khHhhhhjjk.",
      ".khhhhhjjjk.",
      "..kjjjjjjk..",
      "...kaaaak...",
    ]);
  if (s.style === 3)
    for (const x of [4, 23])
      draw(x, 13, [
        "khhhk",
        "khhhk",
        "khhjk",
        "khhjk",
        "khhjk",
        "khhjk",
        "khhjk",
        "khjjk",
        "kjjjk",
        "kJJJk",
        "kkkkk",
      ]);
  if (s.style === 4)
    for (const x of [3, 8, 14, 20])
      draw(x, 6, [
        "..kkkk..",
        ".khHHhk.",
        "khHHhhjk",
        "khhhhhjk",
        ".khhjjk.",
        "..jjj...",
      ]);
  if (!back) {
    ctx.save();
    if (side) {
      ctx.beginPath();
      ctx.rect(13, 10, 16, 16);
      ctx.clip();
      ctx.translate(5, 0);
    }
    draw(6, 12, [
      "...dddddddddddddd...",
      "..dddddddddddddddd..",
      "..dssssssssssssssd..",
      "..dssssssssssssssd..",
      ".kdssssssssssssssdk.",
      "kddssssssssssssssddk",
      "ksdssssssssssssssdsk",
      "kddssssssssssssssddk",
      ".kdssssssssssssssdk.",
      "..kdssssssssssssdk..",
      "...kkdssssssssddk...",
      ".....kkddddddkk.....",
      ".......kkkkkk.......",
    ]);
    for (const x of side ? [17] : [10, 18]) {
      draw(
        x,
        15,
        frame % 4 === 3
          ? ["....", "....", "kkkk"]
          : ["kkkk", "kwkk", "keek", ".ee."],
      );
      draw(x, 19, [".pp."]);
    }
    if (s.detail === 1)
      draw(8, 14, [
        ".kkkkkk..kkkkkk.",
        "kg....kkkk....gk",
        "kg....k..k....gk",
        "kn....k..k....nk",
        ".kkkkk....kkkkk.",
      ]);
    if (s.detail === 2) draw(9, 19, ["r.r......r.r", ".r........r."]);
    if (s.detail === 3) draw(18, 19, [".wwa", "aww."]);
    draw(15, 21, ["rr"]);
    ctx.restore();
    const fringe = [
      [
        "hhhhhHhhhhhhhhhHhhhh",
        "hhhhhHhhhhhhjhhhhhjj",
        "hhjhhhhjhhhjjhhjhhjj",
        "hhjhhjjhhjjj.jjjj.jj",
        "hj.hjj.hjjj...jj..jj",
        "j..jj..jj..........j",
        "...j...j............",
      ],
      [
        "hhhhhHHHhhhhhHHhhhhh",
        "hhhhhhhhhhhjjjjhhhhh",
        "hhhhhjjjjjj....jjhhh",
        "hhjjjj..........jjhh",
        "hjj..............jjh",
        "jj................jj",
      ],
      [
        "hhhhhhhhhhhhhhhhhhhh",
        "hhHhhhhhHhhhhhHhhhhh",
        "jhhhhhjjhhhhhjjhhhjj",
        "jjhhjj.jjjjjj.jjjjjj",
        "jj.jj...jjjj......jj",
        ".j........j.......j.",
      ],
      [
        "hhhhhhhhhhhhhhhhhhhh",
        "hhHHHHhhhhhhhHHHhhhh",
        "hhhhhhhhhhhhhhhhhhhh",
        "jjjjjjjjjjjjjjjjjjjj",
      ],
      [
        "hhhhhHHhhhHHhhhhhhhh",
        "hhhhhhhhhhhhhhhhhhhh",
        "hhjjhhhhhhhhjjhhhhjj",
        "hjj.jjhhhhjj..jjjj.j",
        "jj....jjjjj....jj..j",
        "........jj..........",
      ],
      [
        "hhhhhhhHhhhhhhHhhhhh",
        "hhhhhhhhhhhhhhhhhhhh",
        "hhhhjhhhhhhhjjhhhhhh",
        "hhjj.hhjjhjj..jjhhhh",
        "hjj..jj..jj....jjhhh",
        "jj...j...j......jjhh",
        "jj...............jjj",
      ],
    ];
    draw(side ? 9 : 6, 9, fringe[s.style]);
    if (side)
      draw(8, 11, [
        "hhhhhhj",
        "hhhhhjj",
        "hhhhhjk",
        "hhhhjjk",
        "hhhjjjk",
        "hhjjjjk",
        "hjjjjjk",
        "jjjjjJk",
        "jjjjJk.",
        "jjjJk..",
        "Jkkk...",
      ]);
  }
  if (s.style === 0) {
    draw(5, 4, [
      "....kkk.....k...kkkk..",
      "..kkhhhkkkkkhkkkhjkk..",
      ".khhHHhhhHHhhhhhjjk...",
      "khHHhhhhhhhhhhhjjhjk..",
      "khhhhjhhhjjhhjjjhhhjkk",
      "..hhjjhhjjhhjjhjjjjjk.",
    ]);
    if (!back) {
      draw(side ? 11 : 6, 9, [
        "...HHh....Hhh..hh..",
        "hhhhhHHhhhHhhhhhHh.",
        "hhjhhhhhjjhhjjhhhhj",
        "jhhjhhjjjhhjjjhjjhh",
        "jjhjjhjJhhjjJ.jhjjj",
        "jj.jjj.JjjJ....jjJj",
        ".j.jJ..jJ.......J..",
        "...J...............",
      ]);
    }
  }
  if (s.hat === 0) {
    draw(4, 3, [
      "........kkkkkkkk........",
      ".....kkkggggggggkkk.....",
      "....kgllllllllllllgk....",
      "...kgkkk........kkkgk...",
      "..kgk..............kgk..",
      ".kgk................kgk.",
      ".kgk................kgk.",
      "kgk..................kgk",
      "kgk..................kgk",
    ]);
    for (const x of side ? [8] : [2, 23])
      draw(x, 12, [
        "..kkk..",
        ".kaAak.",
        "kagggok",
        "kagAnok",
        "kagnnok",
        "konnnok",
        ".koook.",
        "..kkk..",
      ]);
  }
  if (s.hat === 1 || s.hat === 2) {
    draw(4, 2, [
      ".........kkkkkk.........",
      "......kkkAAAAAAkkk......",
      "....kkAAaaaaaaaaaakk....",
      "...kAAaaaaaaaaaaaaook...",
      "..kAaaaaaaaaaaaaaaaook..",
      ".kAaaaaaaaaaaaaaaaaoook.",
      ".kaaaaaaaaaaaaaaaaooook.",
      "kaaaaaaaaaaaaaaaaooooook",
      "kooooooooooooooooooooook",
      "kkkkkkkkkkkkkkkkkkkkkkkk",
    ]);
    if (s.hat === 1 && !back)
      draw(side ? 13 : 6, 10, [
        "kkkkkkkkkkkkkkkkkkk",
        "kgggggnnnnnnnnnnnnk",
        ".kkkkkkkkkkkkkkkkk.",
      ]);
    if (s.hat === 2)
      draw(4, 9, [
        "kkkkkkkkkkkkkkkkkkkkkkkk",
        "kAaAaAaAaAaAaAaAaAaooook",
        "kaoaoaoaoaoaoaoaoaooookk",
        "kkkkkkkkkkkkkkkkkkkkkkkk",
      ]);
    if (!back)
      draw(side ? 20 : 14, 5, ["..w..", ".www.", "wwwww", ".wow.", "..w.."]);
  }
  if (s.hat === 3)
    draw(4, 9, [
      "oaaaaaaaaaaaaaaaaaaaaaao",
      "oAAAAAaaaaaaaaaaaaaaaaoo",
      "oooooooooooooooooooooooo",
    ]);
  ctx.restore();
}
