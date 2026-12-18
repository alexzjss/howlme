import { frameIndex } from "./avatar";
import { createArt } from "./art";
import { atmosphere } from "./seasons";
import * as T from "three";
import atlas from "./atlas.json";
import { stage, type Save } from "./state";
export const tools = [
  "Diário",
  "Tarefas",
  "Hábitos",
  "Pomodoro",
  "Construir",
  "Música",
];
const stations: [string, number, number, string][] = [
  ["home", -70, -28, "Casa"],
  ["desk", -151, 2, "Diário"],
  ["mail", -14, -24, "Tarefas"],
  ["radio", 78, 16, "Música"],
  ["clock", -133, 96, "Pomodoro"],
  ["flag", 101, 95, "Hábitos"],
  ["home1", -304, 82, "Casa"],
  ["home2", 315, -62, "Casa"],
];
const decorations = ["bench", "lamp", "flowers", "fence", "home2"];
const unit = Math.SQRT2;
type Rect = [number, number, number, number];
export function river(y: number) {
  return 182 + Math.round(10 * Math.sin((y - 40) / 41));
}
export function blocked(x: number, y: number, rects: Rect[]) {
  return (
    Math.abs(x) > 395 ||
    Math.abs(y) > 228 ||
    (Math.abs(x - river(y)) < 38 && (y < 32 || y > 52)) ||
    rects.some(([a, b, w, h]) => Math.abs(x - a) < w && Math.abs(y - b) < h)
  );
}
export function world(
  canvas: HTMLCanvasElement,
  read: () => Save,
  open: (panel: string) => void,
  busy: () => boolean,
  build: () => number,
  notify: (s: string) => void,
  loaded: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
  });
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2400);
  const scene = new T.Scene();
  const art = createArt();
  const ground = new T.Mesh(
    new T.PlaneGeometry(960, 600 * unit),
    new T.MeshBasicMaterial({ map: art.land }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const plane = new T.PlaneGeometry();
  const geometry = new T.InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.attributes = { ...plane.attributes };
  const capacity = 1800;
  const uv = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
  const positions = new T.InstancedBufferAttribute(
    new Float32Array(capacity * 4),
    4,
  );
  geometry.setAttribute("tile", uv);
  geometry.setAttribute("place", positions);
  const mat = new T.ShaderMaterial({
    uniforms: { atlas: { value: art.tiles } },
    vertexShader: `
 attribute vec4 tile,place;
 varying vec2 coord;
 void main(){
 coord=tile.xy+uv*tile.zw;
 vec4 base=viewMatrix*vec4(place.x,0.8,place.y*1.41421356,1.);
 base.xy+=vec2(position.x*place.z,(position.y+.5)*place.w);
 base.z+=.5;
 gl_Position=projectionMatrix*base;
 }`,
    fragmentShader: `
 uniform sampler2D atlas;
 varying vec2 coord;
 void main(){vec4 c=texture2D(atlas,coord);if(c.a<.5)discard;gl_FragColor=c;
 #include <colorspace_fragment>
 }`,
  });
  const batch = new T.Mesh(geometry, mat);
  batch.frustumCulled = false;
  scene.add(batch);
  const shadow = new T.InstancedMesh(
    new T.CircleGeometry(1, 12),
    new T.MeshBasicMaterial({
      color: 0x183f38,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
    capacity,
  );
  shadow.frustumCulled = false;
  scene.add(shadow);
  const dummy = new T.Object3D();
  const beam = new T.BoxGeometry();
  // Project the facade across both visible faces of each solid house.
  const houseTile = new T.InstancedBufferAttribute(
    new Float32Array(103 * 2),
    2,
  );
  beam.setAttribute("origin", houseTile);
  const timber = new T.ShaderMaterial({
    uniforms: mat.uniforms,
    vertexShader: `
 attribute vec2 origin;
 varying vec2 coord;
 void main(){
 vec4 local=instanceMatrix*vec4(position,1.);
 vec3 offset=mat3(instanceMatrix)*position;
 coord=vec2((origin.x+64.+offset.x)/1024.,1.-(origin.y+69.-(offset.y-offset.z)*.70710678)/512.);
 gl_Position=projectionMatrix*viewMatrix*local;
 }`,
    fragmentShader: mat.fragmentShader,
  });

  const houses = new T.InstancedMesh(beam, timber, 103);
  houses.frustumCulled = false;
  scene.add(houses);
  let count = 0;
  let width = 0,
    height = 0,
    cx = 0,
    cy = 0;
  function visible(x: number, y: number, pad = 116) {
    return (
      Math.abs(x - cx) < width / 2 + pad && Math.abs(y - cy) < height / 2 + pad
    );
  }
  function sprite(name: string, x: number, y: number, size = 1, shade = true) {
    if (!visible(x, y)) return;
    const [a, b, w, h] =
      name === "hero"
        ? [heroFrame * 32, 180, 32, 44]
        : name === "wolf"
          ? [670 + tail * 24, 0, 24, 24]
          : atlas[name as keyof typeof atlas];
    uv.setXYZW(count, a / 1024, 1 - (b + h) / 512, w / 1024, h / 512);
    positions.setXYZW(
      count++,
      Math.round(x),
      Math.round(y),
      w * size,
      h * size,
    );
    if (shade) {
      dummy.position.set(x, 0.25, y * unit);
      dummy.rotation.x = -Math.PI / 2;
      dummy.scale.set(w * size * 0.4, w * size * 0.14, 1);
      dummy.updateMatrix();
      shadow.setMatrixAt(shadow.count++, dummy.matrix);
    }
    if (name.startsWith("home") && size === 1) {
      dummy.position.set(x, 32, (y - 20) * unit);
      dummy.rotation.x = 0;
      dummy.scale.set(96, 64, 38 * unit);
      dummy.updateMatrix();
      houseTile.setXY(houses.count, a, b);
      houses.setMatrixAt(houses.count++, dummy.matrix);
    }
  }
  const trees: [number, number, number][] = [];
  let seed = 123;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let y = -294; y < 350; y += 31)
    for (let x = -480; x < 506; x += 42) {
      const a = x + random() * 26,
        b = y + random() * 15;
      if (
        Math.abs(a - river(b)) < 36 ||
        stations.some(([, x, y]) => Math.abs(a - x) < 46 && b > y && b - y < 96)
      )
        continue;
      if (
        b < -135 ||
        b > 209 ||
        Math.abs(a) > 398 ||
        (Math.abs(a) > 211 &&
          Math.abs(b - 39) > 35 &&
          random() < 0.48 &&
          !(a < 0 && b > 0 && b < 140) &&
          !(a > 0 && b < 0 && b > -170)) ||
        (b > 136 && Math.abs(a + 70) > 60 && random() < 0.6) ||
        (a < -163 && b < -16 && random() < 0.6)
      )
        trees.push([a, b, Math.floor(random() * 3)]);
    }
  trees.push(
    [-180, -39, 0],
    [-224, 22, 1],
    [11, -97, 1],
    [122, -82, 0],
    [-196, 144, 0],
    [165, 172, 1],
  );
  const lamps = [
    [-105, 4],
    [-34, 4],
    [129, 27],
    [230, 27],
    [-182, 65],
    [26, 102],
    [-260, 105],
    [267, -36],
  ];
  const orchard: [number, number, number][] = [];
  for (const x of [-345, -285, -225, 250, 310, 370])
    for (const y of [148, 205]) orchard.push([x, y, 2]);
  const base: Rect[] = stations.map(([name, x, y]) =>
    name.startsWith("home") ? [x, y - 50, 55, 52] : [x, y - 6, 17, 10],
  );
  for (const [x, y] of lamps) base.push([x, y, 5, 5]);
  let fixed: Rect[] = [],
    layout = "",
    heroFrame = 1,
    tail = 0,
    direction = 0;
  let grove = trees;
  function arrange(s: Save) {
    layout = s.farm;
    grove = trees.filter(
      ([x, y]) =>
        y < -135 || Math.abs(x) > 392 || y > 220 || layout === "Bosque",
    );
    if (layout === "Pomar") grove = grove.concat(orchard);
    fixed = base.concat(grove.map(([x, y]) => [x, y, 10, 7] as Rect));
    if (blocked(s.x, s.y, fixed)) {
      s.x = 0;
      s.y = 10;
    }
  }

  base.push([80, -39, 45, 21], [83, -73, 49, 5]);
  let rects: Rect[] = [];
  const keys = new Set<string>();
  let target: number[] | null = null;
  let petX = read().x + 27,
    petY = read().y;
  const fx = document.createElement("canvas");
  fx.className = "fx";
  canvas.after(fx);
  const ctx = fx.getContext("2d")!;
  function resize() {
    const scale = Math.max(
      innerWidth / 860,
      innerHeight / 540,
      Math.min(innerWidth / 550, innerHeight / 305),
    );
    width = Math.round(innerWidth / scale);
    height = Math.round(innerHeight / scale);
    renderer.setSize(width, height, false);
    fx.width = width;
    fx.height = height;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
  }
  resize();
  function interact(x: number, y: number, range = 0) {
    const s = read();
    if (Math.hypot(x - petX, y - petY + 10) < 15 + range) {
      open("Companhia");
      return true;
    }
    if (Math.abs(x - 80) < 47 + range && Math.abs(y + 42) < 27 + range) {
      open("Horta");
      return true;
    }
    for (const [name, a, b, panel] of stations) {
      const home = name.startsWith("home");
      if (
        Math.abs(a - x) < (home ? 55 : 17) + range &&
        y < b + 5 + range &&
        y > b - (home ? 100 : 38) - range
      ) {
        open(panel);
        return true;
      }
    }
    return false;
  }
  function pointer(event: PointerEvent) {
    const x = Math.round(cx + (event.clientX / innerWidth - 0.5) * width);
    const y = Math.round(cy + (event.clientY / innerHeight - 0.5) * height);
    const type = build(),
      s = read();
    if (type !== -1) {
      if (type === 5) {
        const index = s.objects.findLastIndex(
          (o) =>
            Math.abs(x - o.x) < (o.type === 4 ? 34 : 18) &&
            Math.abs(y - o.y + 14) < 26,
        );
        if (index >= 0) s.objects.splice(index, 1);
        else notify("Toque numa decoração sua.");
        return;
      }
      const w = type === 4 ? 34 : 16,
        h = type === 4 ? 25 : 9;
      if (
        s.objects.length >= 100 ||
        Math.abs(x) > 390 - w ||
        Math.abs(y) > 220 - h ||
        Math.abs(x - river(y)) < 42 + w ||
        (Math.abs(x - s.x) < w + 8 && Math.abs(y - s.y) < h + 8) ||
        rects.some(
          ([a, b, r, t]) => Math.abs(a - x) < r + w && Math.abs(b - y) < t + h,
        )
      ) {
        notify("Escolha um espaço livre.");
        return;
      }
      s.objects.push({ x, y, type });
      return;
    }
    if (!interact(x, y)) target = [x, y];
  }
  function down(e: KeyboardEvent) {
    if (busy()) return;
    keys.add(e.key.toLowerCase());
    target = null;
    if (e.key.toLowerCase() === "e" && !interact(read().x, read().y, 23))
      notify("Chegue mais perto de um objeto.");
  }
  function up(e: KeyboardEvent) {
    keys.delete(e.key.toLowerCase());
  }
  function clear() {
    keys.clear();
    target = null;
  }
  window.addEventListener("blur", clear);
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("resize", resize);
  canvas.addEventListener("pointerdown", pointer);
  let firstFrame = true;
  let last = performance.now();
  const mobile = matchMedia("(pointer:coarse)");

  function frame(now: number) {
    if (mobile.matches && now - last < 31) return;
    const s = read(),
      time = Date.now();
    if (layout !== s.farm) arrange(s);
    const { night, gold, weather, season } = atmosphere(new Date(time), s);
    if (!art.update(s, season)) return;
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (busy() || build() !== -1) clear();
    rects = fixed.concat(
      s.objects.map((o) =>
        o.type === 4 ? [o.x, o.y - 12, 32, 18] : [o.x, o.y - 4, 15, 8],
      ),
    );
    let dx =
      Number(keys.has("d") || keys.has("arrowright")) -
      Number(keys.has("a") || keys.has("arrowleft"));
    let dy =
      Number(keys.has("s") || keys.has("arrowdown")) -
      Number(keys.has("w") || keys.has("arrowup"));
    if (target) {
      dx = target[0] - s.x;
      dy = target[1] - s.y;
      if (Math.hypot(dx, dy) < 3) {
        target = null;
        dx = dy = 0;
      }
    }
    const speed = Math.min(1, (delta * 91) / (Math.hypot(dx, dy) || 1));
    const oldX = s.x,
      oldY = s.y;
    if (!blocked(s.x + dx * speed, s.y, rects)) s.x += dx * speed;
    if (!blocked(s.x, s.y + dy * speed, rects)) s.y += dy * speed;
    const moving = oldX !== s.x || oldY !== s.y;
    if (!moving) target = null;
    if (s.pet && Math.hypot(s.x - petX, s.y - petY) > 29) {
      petX += (s.x - petX) * delta * 4;
      petY += (s.y - petY) * delta * 4;
    }
    cx = Math.round(Math.max(width / 2 - 480, Math.min(480 - width / 2, s.x)));
    cy = Math.round(
      Math.max(height / 2 - 300, Math.min(300 - height / 2, s.y - 10)),
    );
    camera.position.set(cx, 700, cy * unit + 700);
    camera.lookAt(cx, 0, cy * unit);
    count = shadow.count = houses.count = 0;
    for (const [x, y, i] of grove)
      if (!(Math.abs(s.x - x) < 31 && y > s.y && y - s.y < 80))
        sprite("tree" + i, x, y);
    for (const [name, x, y] of stations)
      sprite(name === "home" && s.roof ? "home" + s.roof : name, x, y);
    s.plants.forEach((t, i) => {
      if (t)
        sprite(
          "plant" + stage(t, time),
          49 + (i % 4) * 21,
          -46 + Math.floor(i / 4) * 19,
        );
    });
    for (const o of s.objects)
      sprite(decorations[o.type], o.x, o.y, o.type === 4 ? 0.55 : 1);
    for (const [x, y] of lamps) sprite("lamp", x, y);
    if (moving) {
      const horizontal = s.x - oldX,
        vertical = s.y - oldY;
      direction =
        Math.abs(horizontal) > Math.abs(vertical)
          ? horizontal > 0
            ? 1
            : 3
          : vertical > 0
            ? 0
            : 2;
    }
    heroFrame = frameIndex(direction, now, moving);
    sprite("hero", s.x, s.y);
    tail = Math.floor(now / (moving ? 165 : 420)) % 2;
    sprite("wolf", petX, petY + Math.sin(now / 300) * 0.8);
    geometry.instanceCount = count;
    houseTile.needsUpdate =
      uv.needsUpdate =
      positions.needsUpdate =
      shadow.instanceMatrix.needsUpdate =
      houses.instanceMatrix.needsUpdate =
        true;
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      loaded();
    }
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(Math.round(width / 2 - cx), Math.round(height / 2 - cy));
    ctx.fillStyle = "#cbfffc";
    for (let i = 0; i < 110; i++) {
      const y = ((i * 37 + Math.floor(now / 110)) % 600) - 300;
      if (y < 25 || y > 59)
        ctx.fillRect(river(y) + ((i * 19) % 42) - 22, y, 4, 1);
    }
    const waterfall = river(-107);
    ctx.fillStyle = "#43899a";
    ctx.fillRect(waterfall - 32, -144, 64, 43);
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = ["#68dcf4", "#b1ffff", "#82e8ff"][i % 3];
      ctx.fillRect(waterfall - 30 + i * 2, -144, 2, 43);
      ctx.fillStyle = "white";
      ctx.fillRect(
        waterfall - 30 + i * 2,
        -144 + ((i * 23 + Math.floor(now / 19)) % 38),
        1,
        6,
      );
      ctx.fillRect(
        waterfall - 30 + i * 2,
        -105 + Math.round(Math.sin(i + now / 170) * 2),
        3,
        5,
      );
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = "#fffde68c";
      const t = (i * 10 + now / 170) % 50;
      ctx.fillRect(
        28 + Math.round(t * 0.28 + Math.sin(t * 0.3) * 3),
        Math.round(-132 - t),
        5 + i,
        4,
      );
    }
    const rainy = weather === "Chuva";
    const snow = weather === "Neve";
    ctx.fillStyle = "rgba(255,110,24," + gold * 0.29 + ")";
    ctx.fillRect(-480, -300, 960, 600);
    ctx.fillStyle =
      "rgba(16,21,81," + (night * 0.58 + (rainy ? 0.09 : 0)) + ")";
    ctx.fillRect(-480, -300, 960, 600);
    if (night) {
      ctx.globalCompositeOperation = "lighter";
      for (const [name, x, y] of stations) {
        if (!name.startsWith("home")) continue;
        ctx.fillStyle = "rgba(255,168,44," + night * 0.68 + ")";
        for (const offset of [-41, -34, 29, 36]) {
          for (const top of [-41, -34]) ctx.fillRect(x + offset, y + top, 6, 7);
        }
        ctx.fillRect(x - 6, y - 75, 11, 9);
      }
      for (const [x, y] of [
        ...lamps.map(([x, y]) => [x, y - 26]),
        [-70, -61],
        [-304, 49],
        [315, -95],
        ...s.objects.filter((o) => o.type === 1).map((o) => [o.x, o.y - 25]),
      ]) {
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 66);
        glow.addColorStop(
          0,
          "rgba(255,156,40," +
            night * (0.73 + 0.04 * Math.sin(now / 280 + x)) +
            ")",
        );
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillRect(x - 66, y - 66, 132, 132);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.32;
        ctx.fillRect(x - 66, y - 66, 132, 132);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.hypot(width, height) / 2,
    );
    vignette.addColorStop(0.38, "transparent");
    vignette.addColorStop(1, "rgba(13,14,50," + (0.22 + night * 0.34) + ")");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    if (!s.particles) return;
    for (let i = 0; i < (rainy ? 230 : snow ? 135 : 40); i++) {
      const x = Math.floor((i * 137 + now * 0.009) % width),
        y = Math.floor(
          (i * 73 + now * (rainy ? 0.19 : snow ? 0.03 : 0.008)) % height,
        );
      ctx.fillStyle = rainy
        ? "#d8faff90"
        : snow
          ? "white"
          : night > 0.5
            ? "#fff799"
            : ["#ffcee4", "#fffaa9", "#ec7634", "#d7faff"][season];
      ctx.fillRect(x, y, rainy ? 1 : 2, rainy ? 6 : snow ? 2 : 1);
    }
  }
  renderer.setAnimationLoop(frame);
  return () => {
    renderer.setAnimationLoop(null);
    art.tiles.dispose();
    art.land.dispose();
    renderer.dispose();
    fx.remove();
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", clear);
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("pointerdown", pointer);
  };
}
