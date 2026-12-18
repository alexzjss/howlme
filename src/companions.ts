// Lupi's ears and cream markings stay still while the tail and paws move.
export function drawWolf(ctx: CanvasRenderingContext2D, frame: number) {
  const palette: Record<string, string> = {
    k: "#29243c",
    s: "#53506a",
    m: "#88849a",
    h: "#b7afbb",
    w: "#fff1cc",
    b: "#ddc4af",
    r: "#e95138",
    g: "#ffb63c",
  };
  function stamp(x: number, y: number, rows: string[]) {
    rows.forEach((row, j) =>
      Array.from(row).forEach((pixel, i) => {
        if (pixel === ".") return;
        ctx.fillStyle = palette[pixel];
        ctx.fillRect(x + i, y + j, 1, 1);
      }),
    );
  }
  ctx.clearRect(0, 0, 24, 24);
  stamp(15, frame ? 8 : 11, [
    "....kkk..",
    "...kwwk..",
    "...kbwwk.",
    "..kmmwbk.",
    ".khmmmbk.",
    "khmmmsk..",
    "kmmssk...",
    "ksskk....",
  ]);
  stamp(2, 0, [
    ".kk..........kk.",
    ".khk........khk.",
    ".kmbk......kbmk.",
    ".kswbkkkkkkbwsk.",
    ".ksbmhmmmmhmbsk.",
    ".kmmmhmmmmhmmmk.",
    "khmmmmmhhmmmmmhk",
    "kmmssmmhhmmssmmk",
    "kmswwsmhhmswwsmk",
    "kkwwkkmwwmkkwwkk",
    "kmmwkkwwwwkkwmmk",
    "ksbwwwkkkkwwwbsk",
    ".kbwwwwkkwwwwbk.",
    "..ksbwwwwwwbsk..",
    "...kkbbbbbbkk...",
    "...krrrrrrrkk...",
    "...ksrrggrrmmkk.",
    "...kmwwggwwmmmsk",
    "...kmmwwwwmmmmsk",
    "...kssmwwmssssk.",
    "....kkkkkkkkkk..",
  ]);
  for (const x of [5, 12])
    stamp(x, 19 - (frame && x === 5 ? 1 : 0), ["kmsk", "kmbk", "kwwk", "kkkk"]);
}
