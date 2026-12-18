<script lang="ts">
  import { untrack } from "svelte";
  import Creator from "./Creator.svelte";
  import { features } from "./wardrobe";
  import { seasons } from "./seasons";
  import { parseSave, type Save } from "./state";
  let {
    value,
    finish,
    editing = false,
    cancel,
  }: {
    value: Save;
    finish: (s: Save) => void;
    editing: boolean;
    cancel: () => void;
  } = $props();
  let draft = $state(untrack(() => $state.snapshot(value)));
  let step = $state(untrack(() => (editing ? 1 : 0)));

  let upload = $state<HTMLInputElement>();
  let error = $state("");
  async function read(file?: File) {
    if (!file) return;
    try {
      finish(parseSave(await file.text()));
    } catch {
      error = "Arquivo inválido. Selecione um backup JSON do howlme.";
    }
  }
  const layouts = ["Bosque", "Pomar", "Prado"];
  const details = [
    "Trilhas entre pinheiros e chalés iluminados",
    "Fileiras de macieiras ao sul da ponte",
    "Campo aberto para construir e decorar",
  ];
</script>

<div class="welcome" class:editing>
  {#if !step}
    <div class="brand">
      <div class="star">✦</div>
      howlme
    </div>
    <div class="choices">
      <button class="start" onclick={() => (step = 1)}>
        <i class="sprout"></i> Nova fazenda
      </button>
      <button onclick={() => upload?.click()}>
        <i class="journal"></i> Importar histórico
      </button>
      <input
        hidden
        type="file"
        accept=".json"
        bind:this={upload}
        onchange={(e) => {
          read(e.currentTarget.files?.[0]);
          e.currentTarget.value = "";
        }}
      />
      {#if error}<p role="alert">{error}</p>{/if}
    </div>
  {:else}
    <div
      class="box panel"
      class:wide={step === 1}
      role="dialog"
      aria-label="Personalização"
    >
      <h2>{step === 1 ? "Seu personagem" : "Sua fazenda"}</h2>
      {#if step === 1}
        <Creator {draft} />
      {:else}
        {#each layouts as name, j}
          <button
            class="layout"
            class:active={draft.farm === name}
            onclick={() => (draft.farm = name)}
          >
            <i style:background-position={[-41, -82, 0][j] + "px 0"}
            ></i>{name}<small>{details[j]}</small>
          </button>
        {/each}
        <div class="row">
          <label>
            Estação<select bind:value={draft.season}>
              <option value="Auto">
                Automática
              </option>{#each seasons as season}<option>{season}</option>{/each}
            </select>
          </label>
          <label>
            Clima<select bind:value={draft.weather}>
              <option>Auto</option><option>Sol</option><option>
                Chuva
              </option><option>Neve</option>
            </select>
          </label>
          <label>
            Luz<select bind:value={draft.light}>
              <option>Auto</option><option>Dia</option><option>
                Entardecer
              </option><option>Noite</option>
            </select>
          </label>
        </div>
        <p>
          No automático, cada estação dura um quarto do mês. A luz e o clima
          seguem o relógio local.
        </p>
        <label>
          <input type="checkbox" bind:checked={draft.particles} /> Partículas no ar
        </label>
      {/if}
      <footer>
        <button
          onclick={() => {
            if (editing && step === 1) cancel();
            else step--;
          }}
        >
          {editing && step === 1 ? "Cancelar" : "Voltar"}
        </button>
        <button
          class="active"
          disabled={!draft.name.trim()}
          onclick={() => {
            if (step === 1) step++;
            else
              finish({
                ...value,
                ...Object.fromEntries(
                  [
                    "name",
                    "farm",
                    ...features,
                    "season",
                    "particles",
                    "light",
                    "weather",
                  ].map((k) => [k, draft[k as keyof Save]]),
                ),
              });
          }}
        >
          {step === 1 ? "Continuar" : editing ? "Salvar" : "Começar"}
        </button>
      </footer>
    </div>
  {/if}
</div>

<style>
  .welcome {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    background: center/cover url("/bosque.png");
    z-index: 3;
  }
  .editing {
    background: #111934aa;
  }
  .brand {
    position: absolute;
    top: 14%;
    font: 600 min(18vw, 18vh) "Pixelify Sans";
    color: #fff3c6;
    letter-spacing: -0.055em;
    line-height: 1;
    -webkit-text-stroke: 0.065em #39223a;
    paint-order: stroke fill;
    text-shadow:
      0 0.045em #ec994b,
      0 0.085em #48203b,
      0 0.11em #271435;
  }
  .star {
    text-align: center;
    font-size: 0.25em;
    letter-spacing: 0;
    color: #ffda68;
    animation: pulse 3s infinite alternate;
  }
  @keyframes pulse {
    to {
      filter: drop-shadow(0 0 12px #fffab1);
    }
  }
  .choices {
    position: absolute;
    bottom: 12%;
    display: grid;
    gap: 14px;
    width: min(280px, 80vw);
  }
  .choices button {
    border: 3px solid #301c32;
    border-radius: 9px;
    box-shadow:
      inset 0 3px #fff6cd,
      inset 0 -5px #da9455,
      0 4px #361f2a,
      0 8px #100c2755;
    background: #ffe3ac;
    padding: 12px 10px 16px;
    font-size: 19px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .choices .start {
    background: #ffbe55;
    box-shadow:
      inset 0 3px #ffe793,
      inset 0 -5px #dd7136,
      0 4px #361f2a,
      0 8px #100c2755;
  }
  .choices button:hover {
    filter: brightness(1.12);
    transform: translateY(-2px);
  }
  .choices i {
    width: 30px;
    height: 30px;
    background-size: 1280px 640px;
  }
  .sprout {
    background-position: -1045px 0;
  }
  .journal {
    background-position: -980px 0;
  }
  .choices p {
    background: #321e34;
    color: white;
    padding: 10px;
  }
  .wide {
    width: min(640px, 95vw);
    max-height: 94dvh;
  }
  footer {
    margin-top: 22px;
  }
  .layout {
    width: 100%;
    text-align: left;
    margin-bottom: 10px;
  }
  .layout i {
    width: 40px;
    height: 48px;
    float: left;
    background-size: 512px 256px;
    margin-right: 12px;
  }
  .panel p {
    font-size: 14px;
  }
  select {
    display: block;
  }
</style>
