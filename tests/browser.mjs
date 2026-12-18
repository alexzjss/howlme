import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1152, height: 700 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (e) => {
  if (e.type() === "error") errors.push(e.text());
});
page.setDefaultTimeout(5000);
try {
  await page.goto(process.env.URL || "http://localhost:5173");
  await page.waitForTimeout(1700);
  await page.screenshot({ path: "/tmp/view.png" });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Nova fazenda");
  await page.getByLabel("Nome").fill("Céu");
  await click("Cabelo 2");
  await click("Girar à direita");
  await click("Andar");
  await click("Roupas");
  await click("Calça 5");
  await click("Acessórios");
  await click("Acessórios 3");
  await page.getByLabel("Cabeça").selectOption({ label: "Boné" });
  await click("Continuar");
  await click("Começar");
  await click("Ajustes");
  await page.getByLabel("Luz").selectOption({ label: "Dia" });
  await page.getByLabel("Clima").selectOption({ label: "Sol" });
  await click("Fechar");
  await page.waitForTimeout(600);
  await page.screenshot({ path: "/tmp/day.png" });
  const measure = async (label) => {
    const fps = await page.evaluate(async () => {
      const gl = WebGL2RenderingContext.prototype;
      const clear = gl.clear;
      let count = 0;
      gl.clear = function (mask) {
        if (mask & this.COLOR_BUFFER_BIT) count++;
        return clear.call(this, mask);
      };
      const start = performance.now();
      await new Promise((resolve) => setTimeout(resolve, 2500));
      gl.clear = clear;
      return Math.round((count * 1000) / (performance.now() - start));
    });
    console.log(label, fps, "FPS");
    assert(fps > 0);
  };
  await measure("Desktop");
  await click("Diário");
  await click("Feliz");
  await page.locator("textarea").fill("Primeiro dia na floresta");
  await click("Guardar registro");
  await page
    .locator("article")
    .getByText(/Primeiro dia/)
    .waitFor();
  await click("Fechar");
  await click("Hábitos");
  await page.getByPlaceholder("Novo hábito diário").fill("Caminhar");
  await click("Adicionar");
  await page.getByRole("checkbox").check();
  await page.getByText("1 dia registrado").waitFor();
  await click("Fechar");
  await click("Pomodoro");
  await click("Iniciar");
  await page.waitForTimeout(1600);
  await page.locator("h1").getByText(/24:5/).waitFor();
  await click("Reiniciar");
  await click("Fechar");
  await page.keyboard.down("d");
  await page.waitForTimeout(450);
  await page.keyboard.up("d");
  await click("Construir");
  await click("Lampião");
  await page.mouse.click(480, 480);
  await click("Concluir");
  await click("Ajustes");
  const download = page.waitForEvent("download");
  await click("Exportar");
  const path = await (await download).path();
  const fs = await import("node:fs/promises");
  const data = JSON.parse(await fs.readFile(path, "utf-8"));
  assert.equal(data.name, "Céu");
  assert.equal(data.hair, 1);
  assert.equal(data.pants, 4);
  assert.equal(data.accent, 2);
  assert.equal(data.hat, 1);
  assert(data.x > 0);
  assert.equal(data.objects[0].type, 1);
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("input[type=file]").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...data, hearts: 123 })),
  });
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await click("Companhia");
  await page.getByText(/123 carinhos/).waitFor();
  await click("Fechar");
  await click("Tarefas");
  await page.getByPlaceholder("Nova tarefa").fill("Tomar água");
  await click("Adicionar");
  await page.getByRole("checkbox").check();
  await page.waitForTimeout(750);
  await page.reload();
  await page.waitForSelector(".fx");
  await click("Tarefas");
  assert(await page.getByRole("checkbox").isChecked());
  await click("Fechar");
  await click("Tocar");
  await page.waitForTimeout(2200);
  await click("Pausar");
  await page.setViewportSize({ width: 390, height: 844 });
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await page.waitForTimeout(350);
  assert(await page.evaluate(() => matchMedia("(pointer: coarse)").matches));
  await measure("Celular emulado");
  await page.screenshot({ path: "/tmp/mobile.png" });
  await click("Minha casa");
  await click("Horta");
  await page.getByText("Plantar").first().click();
  await page
    .getByText(/1[78]\d s/)
    .first()
    .waitFor();
  await page.waitForTimeout(650);
  if (process.env.OFFLINE) {
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForSelector(".fx");
    await click("Minha casa");
    await click("Horta");
    assert.equal(await page.getByText("Plantar").count(), 7);
  }
  assert.deepEqual(errors, []);
} finally {
  console.log(errors);
  await browser.close();
}
