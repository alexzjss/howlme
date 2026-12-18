import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, stage, tick, parseSave } from "../src/state.ts";
test("a plantação madura continua disponível depois de um ano", () => {
  assert.deepEqual(
    [0, 60000, 120000, 180000, 31536000000].map((t) => stage(100, t + 100)),
    [0, 1, 2, 3, 3],
  );
});
test("fim de foco durante ausência conta uma vez e espera a pausa", () => {
  const save = initial();
  save.end = 2000;
  assert.equal(tick(save, 1500), false);
  assert.equal(tick(save, 80000), true);
  assert.equal(tick(save, 90000), false);
  assert.equal(save.sessions, 1);
  assert.equal(save.break, true);
  save.end = 95000;
  tick(save, 95001);
  assert.equal(save.break, false);
  assert.equal(save.sessions, 1);
});
test("restaura o progresso e recusa decoração desconhecida", () => {
  const save = initial();
  save.tasks.push({ text: "Ler", done: true });
  save.objects.push({ x: 22, y: -90, type: 2 });
  assert.deepEqual(parseSave(JSON.stringify(save)), save);
  save.objects[0].type = 55;
  assert.throws(() => parseSave(JSON.stringify(save)));
  assert.throws(() => parseSave("{}"));
});
import { profile } from "../src/state.ts";
import { seasonIndex, atmosphere } from "../src/seasons.ts";
test("quatro partes do mês pelo horário local", () => {
  for (const [year, month, days] of [
    [2024, 1, 29],
    [2025, 1, 28],
    [2025, 3, 30],
    [2025, 6, 31],
  ]) {
    for (let q = 1; q <= 4; q++) {
      const at = new Date(year, month, 1, q * days * 6);
      assert.equal(seasonIndex(at), q % 4);
      assert.equal(seasonIndex(new Date(+at - 1)), q - 1);
    }
  }
});
test("preferências manuais substituem o relógio", () => {
  const at = new Date(2026, 4, 1, 12);
  assert.deepEqual(
    atmosphere(at, { season: "Inverno", weather: "Neve", light: "Noite" }),
    { season: 3, weather: "Neve", night: 1, gold: 0 },
  );
});
test("a versão anterior mantém o diário e recebe preferências padrão", () => {
  const save = initial();
  save.notes.push({ text: "Uma tarde", date: "ontem", mood: "Feliz" });
  const old = Object.fromEntries(
    Object.entries(save).filter(([k]) => !(k in profile)),
  );
  assert.deepEqual(parseSave(JSON.stringify(old)), save);
});
test("gorro de versões anteriores passa para a camada de acessórios", () => {
  const old: Partial<ReturnType<typeof initial>> = { ...initial(), style: 3 };
  delete old.hat;
  const restored = parseSave(JSON.stringify(old));
  assert.equal(restored.hat, 2);
  assert.equal(restored.style, 0);
  assert.throws(() => parseSave(JSON.stringify({ ...restored, eyes: 20 })));
});
