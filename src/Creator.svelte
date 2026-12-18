<script lang="ts">
  import { avatar, frameIndex } from "./avatar";
  import { colors, cuts, features } from "./wardrobe";
  import type { Save } from "./state";
  let { draft }: { draft: Save } = $props();
  let preview: HTMLCanvasElement;
  let direction = $state(0),
    walking = $state(false),
    tab = $state(0);
  const labels = {
    skin: "Pele",
    hair: "Cabelo",
    coat: "Roupa",
    eyes: "Olhos",
    pants: "Calça",
    accent: "Acessórios",
    style: "Penteado",
    detail: "Rosto",
    hat: "Cabeça",
    top: "Roupa",
    bag: "Bolsa",
  };
  const groups = [
    {
      title: "Visual",
      cuts: ["style", "detail"],
      colors: ["skin", "hair", "eyes"],
    },
    { title: "Roupas", cuts: ["top", "bag"], colors: ["coat", "pants"] },
    { title: "Acessórios", cuts: ["hat"], colors: ["accent"] },
  ] as const;
  function randomize() {
    const options = { ...colors, ...cuts };
    for (const key of features)
      draft[key] = Math.floor(Math.random() * options[key].length);
  }
  $effect(() => {
    const current = frameIndex(direction, performance.now(), walking);
    const ctx = preview.getContext("2d")!;
    avatar(ctx, draft, current);
    let last = current;
    const timer = setInterval(() => {
      const index = frameIndex(direction, performance.now(), walking);
      if (last !== index) avatar(ctx, draft, index);
      last = index;
    }, 60);
    return () => clearInterval(timer);
  });
</script>

<div class="creator">
  <div class="stage">
    <div class="scene">
      <button
        aria-label="Girar à esquerda"
        onclick={() => (direction = (direction + 3) % 4)}
      >
        ‹
      </button>
      <canvas
        bind:this={preview}
        width="32"
        height="44"
        aria-label="Prévia do personagem"
      ></canvas>
      <button
        aria-label="Girar à direita"
        onclick={() => (direction = (direction + 1) % 4)}
      >
        ›
      </button>
    </div>
    <div class="tools">
      <button onclick={() => (walking = !walking)}>
        {walking ? "Parar" : "Andar"}
      </button>
      <button onclick={randomize}>Sortear</button>
    </div>
  </div>
  <div class="options">
    <label>Nome<input maxlength="22" bind:value={draft.name} /></label>
    <div class="tabs">
      {#each groups as group, i}
        <button
          class:active={i === tab}
          aria-pressed={i === tab}
          onclick={() => (tab = i)}
        >
          {group.title}
        </button>
      {/each}
    </div>
    {#each groups[tab].cuts as key}
      <label class="line">
        {labels[key]}<select bind:value={draft[key]}>
          {#each cuts[key] as name, j}<option value={j}>{name}</option>{/each}
        </select>
      </label>
    {/each}
    {#each groups[tab].colors as key}
      <div class="palette">
        {labels[key]}
        <div class="swatches">
          {#each colors[key] as color, j}
            <button
              aria-label={labels[key] + " " + (j + 1)}
              aria-pressed={draft[key] === j}
              style:background-color={color}
              onclick={() => (draft[key] = j)}
            ></button>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .creator {
    display: grid;
    grid-template-columns: 42% 1fr;
    gap: 20px;
    font-size: 14px;
  }
  .stage {
    align-self: center;
  }
  .scene {
    position: relative;
    display: flex;
    justify-content: space-around;
    align-items: center;
    border: 3px solid #673c39;
    background:
      linear-gradient(#6d92dc55, #fff4b622),
      url("/bosque.png") 42% 80% / auto 155%;
    border-radius: 12px;
    min-height: 275px;
    isolation: isolate;
  }
  .scene:before {
    content: "";
    position: absolute;
    bottom: 9%;
    width: 66%;
    height: 13%;
    background: #21314799;
    border-radius: 50%;
    z-index: -1;
  }
  canvas {
    position: static;
    width: 144px;
    height: auto;
  }
  .tools,
  .tabs,
  .line,
  .swatches {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
  }
  .tools,
  .line,
  .palette {
    margin-top: 10px;
  }
  .tools button {
    flex: 1;
  }
  .tabs {
    margin: 12px 0;
  }
  .tabs button {
    flex: 1;
  }
  .options {
    min-height: 360px;
  }
  .options input {
    width: 100%;
    margin-top: 3px;
  }
  .line select {
    width: 62%;
    padding: 4px;
  }
  .swatches {
    justify-content: start;
    margin-top: 3px;
  }
  .creator .swatches button {
    width: 29px;
    height: 29px;
    border: 2px solid #673c39;
    padding: 0;
    border-radius: 6px;
    box-shadow: inset 0 -4px #0002;
  }
  .swatches button[aria-pressed="true"] {
    outline: 2px solid #296856;
    outline-offset: 1px;
  }
  .creator .scene button {
    font-size: 25px;
    padding: 0;
    width: 30px;
    line-height: 34px;
  }
  @media (max-width: 620px) {
    .creator {
      grid-template-columns: 1fr;
      gap: 10px;
    }
    .scene {
      min-height: 140px;
    }
    canvas {
      width: 96px;
    }
    .options {
      min-height: 0;
    }
    .creator .tabs button {
      padding: 6px;
    }
    .tools,
    .line,
    .palette,
    .tabs {
      margin-top: 6px;
    }
  }
</style>
