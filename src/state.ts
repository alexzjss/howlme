import { appearance, validAppearance } from "./wardrobe.ts";
export const day = (t: number) => new Date(t).toLocaleDateString("pt-BR");
export const stage = (planted: number, now: number) =>
  Math.min(3, Math.max(0, Math.floor((now - planted) / 60000)));
export const items = ["Banco", "Lampião", "Flores", "Cerca", "Chalé"];
export const profile = {
  name: "Lua",
  farm: "Bosque",
  ...appearance,
  season: "Auto",
  particles: true,
};
export const initial = () => ({
  version: 1,
  ...profile,
  x: 0,
  y: 10,
  roof: 0,
  weather: "Auto",
  light: "Auto",
  pet: true,
  hearts: 0,
  plants: Array<number>(8).fill(0),
  harvest: 0,
  objects: [] as { x: number; y: number; type: number }[],
  notes: [] as { text: string; mood: string; date: string }[],
  tasks: [] as { text: string; done: boolean }[],
  habits: [] as { text: string; dates: string[] }[],
  volume: 45,
  bpm: 76,
  key: 0,
  instrument: "Piano",
  rain: 0,
  vinyl: 15,
  birds: 25,
  minutes: 25,
  end: 0,
  left: 0,
  break: false,
  sessions: 0,
});
export type Save = ReturnType<typeof initial>;
export function parseSave(json: string): Save {
  const raw = JSON.parse(json);
  const data = { ...profile, ...raw };
  // Older saves encoded the beanie as a haircut.
  if (raw.hat === undefined && raw.style !== undefined) {
    data.hat = raw.style === 3 ? 2 : 4;
    if (raw.style === 3) data.style = 0;
  }
  const check = (sample: any, value: any): boolean => {
    if (Array.isArray(sample))
      return Array.isArray(value) && value.every((v) => check(sample[0], v));
    if (typeof sample === "object")
      return (
        !!value && Object.keys(sample).every((k) => check(sample[k], value[k]))
      );
    return (
      typeof sample === typeof value &&
      (typeof value !== "number" || Number.isFinite(value))
    );
  };
  const template = {
    ...initial(),
    objects: [{ x: 0, y: 0, type: 0 }],
    tasks: [{ text: "", done: false }],
    habits: [{ text: "", dates: [""] }],
    notes: [{ text: "", mood: "", date: "" }],
  };
  if (
    !check(template, data) ||
    !["Bosque", "Pomar", "Prado"].includes(data.farm) ||
    !["Auto", "Primavera", "Verão", "Outono", "Inverno"].includes(
      data.season,
    ) ||
    !validAppearance(data) ||
    !["Auto", "Dia", "Entardecer", "Noite"].includes(data.light) ||
    !["Auto", "Sol", "Chuva", "Neve"].includes(data.weather) ||
    ![0, 2, 4, 5, 7, 9, 11].includes(data.key) ||
    ![1, 15, 25, 45, 60].includes(data.minutes) ||
    data.left < 0 ||
    data.end < 0 ||
    data.version !== 1 ||
    data.plants.length !== 8 ||
    data.objects.length > 100 ||
    data.objects.some(
      (o: any) => !Number.isInteger(o.type) || !items[o.type],
    ) ||
    !["Piano", "Sino", "Flauta"].includes(data.instrument) ||
    data.bpm < 50 ||
    data.bpm > 120 ||
    ![0, 1, 2].includes(data.roof) ||
    Math.abs(data.x) > 400 ||
    Math.abs(data.y) > 230 ||
    ["volume", "vinyl", "rain", "birds"].some(
      (k) => data[k] < 0 || data[k] > 100,
    )
  )
    throw Error("Dados inválidos");
  return data;
}
export function tick(s: Save, now: number) {
  if (!s.end || now < s.end) return false;
  if (!s.break) s.sessions++;
  s.break = !s.break;
  s.left = s.end = 0;
  return true;
}
