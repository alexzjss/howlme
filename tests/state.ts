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
