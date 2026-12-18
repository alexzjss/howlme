<script lang="ts">
  import { onMount } from "svelte";
  import Welcome from "./Welcome.svelte";
  import { atmosphere, seasons } from "./seasons";
  import type { Save } from "./state";
  let rendered = $state(false);
  let ready = $state(false),
    welcome = $state(true),
    editing = $state(false);
  function finish(data: Save) {
    s = data;
    welcome = editing = false;
    show();
    save();
  }
  import Dexie from "dexie";
  import { initial, day, stage, parseSave, tick } from "./state";
  import { world, tools } from "./world";
  import atlas from "./atlas.json";
  import { items } from "./state";
  import "./style.css";
  let s = $state(initial()),
    now = $state(Date.now()),
    panel = $state(""),
    message = $state(""),
    mode = $state(-1),
    input = $state(""),
    mood = $state("Bem"),
    playing = $state(false),
    loading = $state(false);
  let file = $state<HTMLInputElement>();
  let canvas: HTMLCanvasElement;
  let db = new Dexie("howlme");
  db.version(1).stores({ game: "id" });
  let timeout: number;
  function notify(text: string) {
    message = text;
    clearTimeout(timeout);
    timeout = window.setTimeout(() => (message = ""), 2400);
  }
  function show(name = "") {
    panel = name;
    input = "";
    mode = -1;
  }
  let previous = "";
  async function save() {
    if (welcome) return;
    const json = JSON.stringify(s);
    if (json === previous) return;
    previous = json;
    try {
      await db.table("game").put({ id: 1, json });
    } catch {
      previous = "";
      notify("Falha ao salvar. Exporte seus dados.");
    }
  }
  onMount(() => {
    let dispose: (() => void) | undefined;
    let timer: number;
    async function init() {
      try {
        const row = await db.table("game").get(1);
        if (row) {
          s = parseSave(row.json);
          welcome = false;
        }
        ready = true;
      } catch {
        notify("Falha ao abrir os dados locais.");
        return;
      }
      dispose = world(
        canvas,
        () => s,
        show,
        () => !!panel || welcome || editing,
        () => mode,
        notify,
        () => (rendered = true),
      );
      timer = window.setInterval(() => {
        now = Date.now();
        if (tick(s, now))
          notify(
            s.break ? "Foco concluído! Hora da pausa." : "Pausa concluída!",
          );
        save();
      }, 500);
      window.addEventListener("pagehide", save);
    }
    init();
    return () => {
      dispose?.();
      clearInterval(timer);
      window.removeEventListener("pagehide", save);
    };
  });
  async function toggle() {
    if (loading) return;
    loading = true;
    try {
      const audio = await import("./audio");
      if (playing) audio.pause();
      else await audio.play(() => s);
      playing = !playing;
    } catch (err) {
      console.error(err);
      notify("Não foi possível iniciar o áudio.");
    } finally {
      loading = false;
    }
  }
  function backup() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(s)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "howlme.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function restore(file: File) {
    if (!file) return;
    try {
      const data = parseSave(await file.text());
      if (confirm("Substituir o progresso atual pelo arquivo?")) {
        s = data;
        await save();
        show();
      }
    } catch {
      notify("Arquivo inválido");
    }
  }
  const icons = ["book", "list", "leaf", "timer", "hammer", "music"];
  const panels = [...tools, "Horta", "Casa", "Companhia", "Ajustes"];
  const symbols = [...icons, "leaf", "homeIcon", "heart", "gear"];
  const pad = (x: number) => String(x).padStart(2, "0");
  let remaining = $derived(
    s.end
      ? Math.max(0, Math.ceil((s.end - now) / 1000))
      : s.left || (s.break ? 5 : s.minutes) * 60,
  );
  let clock = $derived(
    pad(Math.floor(remaining / 60)) + ":" + pad(remaining % 60),
  );
  let date = $derived(new Date(now));
  let sky = $derived(atmosphere(date, s));
  let rain = $derived(sky.weather === "Chuva");
  let night = $derived(sky.night > 0.5);
  function add() {
    if (!input.trim()) return;
    if (panel === "Tarefas") s.tasks.push({ text: input.trim(), done: false });
    else if (panel === "Hábitos")
      s.habits.push({ text: input.trim(), dates: [] });
    else
      s.notes.unshift({
        text: input.trim(),
        date: new Date().toLocaleString("pt-BR"),
        mood,
      });
    input = "";
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === "Escape") show();
  }}
/>
{#snippet icon(name: string, size = 34)}
  {@const [x, y, w] = atlas[name as keyof typeof atlas]}
  {@const scale = size / w}
  <i
    style:width={size + "px"}
    style:height={size + "px"}
    style:background-size={1024 * scale + "px " + 512 * scale + "px"}
    style:background-position={-x * scale + "px " + -y * scale + "px"}
  ></i>
{/snippet}
<canvas bind:this={canvas} aria-label="Floresta de howlme"></canvas>
{#if ready && (welcome || editing)}
  <Welcome value={s} {finish} {editing} cancel={() => (editing = false)} />
{:else if !rendered}
  <div class="loading" role="status">Preparando a fazenda…</div>
{:else if ready}
  <header>
    <button class="date box" onclick={() => show("Ajustes")}>
      {@render icon(rain ? "rain" : night ? "moon" : "sun", 40)}
      <span>
        <strong>{pad(date.getHours())}:{pad(date.getMinutes())}</strong><small>
          {date
            .toLocaleDateString("pt-BR", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })
            .replaceAll(".", "")}
        </small><small>{seasons[sky.season]} · {sky.weather}</small>
      </span>
    </button>
    <div class="row">
      {#if s.end}<button class="box" onclick={() => show("Pomodoro")}>
          {clock}
        </button>{/if}
      <button class="box" aria-label="Minha casa" onclick={() => show("Casa")}>
        {@render icon("homeIcon")}
      </button>
      <button class="box" aria-label="Ajustes" onclick={() => show("Ajustes")}>
        {@render icon("gear")}
      </button>
    </div>
  </header>
  {#if mode >= 0}
    <div class="placing box">
      {[...items, "Remover"][mode]} · Toque no mapa
      <button onclick={() => show()}>Concluir</button>
    </div>
  {:else}
    <div class="player box">
      <button aria-label={playing ? "Pausar" : "Tocar"} onclick={toggle}>
        {@render icon(playing ? "pause" : "play", 22)}
      </button><button onclick={() => show("Música")}>Lo-fi da mata</button>
    </div>
    <nav class="box">
      {#each tools as name, i}
        <button aria-label={name} title={name} onclick={() => show(name)}>
          {@render icon(icons[i], 36)}
        </button>
      {/each}
    </nav>
    <button
      class="pet box"
      aria-label="Companhia"
      onclick={() => show("Companhia")}
    >
      {@render icon("wolf", 37)}
    </button>
  {/if}
  {#if panel}
    <div class="shade">
      <button class="overlay" aria-label="Voltar" onclick={() => show()}
      ></button>
      <div class="box panel" role="dialog" aria-label={panel}>
        <h2>
          {@render icon(symbols[panels.indexOf(panel)])}{panel}<button
            aria-label="Fechar"
            onclick={() => show()}
          >
            ×
          </button>
        </h2>
        {#if panel === "Diário"}
          <p>Como você está se sentindo?</p>
          <div class="row">
            {#each ["Feliz", "Bem", "Ansioso", "Triste", "Cansado"] as m}<button
                class:active={mood === m}
                onclick={() => (mood = m)}
              >
                {m}
              </button>{/each}
          </div>
          <textarea placeholder="Hoje eu..." bind:value={input}></textarea>
          <button
            class="active"
            onclick={() => {
              if (!input.trim()) input = mood;
              add();
            }}
          >
            Guardar registro
          </button>
          {#each s.notes as note, j}<article>
              <button class="remove" onclick={() => s.notes.splice(j, 1)}>
                ×
              </button><small>{note.date} · {note.mood}</small>{note.text}
            </article>{/each}
        {:else if panel === "Hábitos" || panel === "Tarefas"}
          <form
            onsubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <input
              placeholder={panel === "Hábitos"
                ? "Novo hábito diário"
                : "Nova tarefa"}
              bind:value={input}
              required
            /><button class="active">Adicionar</button>
          </form>
          {#if panel === "Tarefas"}
            {#each s.tasks as t, j}<article>
                <button class="remove" onclick={() => s.tasks.splice(j, 1)}>
                  ×
                </button><label class:done={t.done}>
                  <input type="checkbox" bind:checked={t.done} />{t.text}
                </label>
              </article>{/each}
          {:else}
            {#each s.habits as h, j}
              {@const today = h.dates.includes(day(now))}
              <article>
                <button class="remove" onclick={() => s.habits.splice(j, 1)}>
                  ×
                </button><label>
                  <input
                    type="checkbox"
                    checked={today}
                    onchange={() =>
                      (h.dates = today
                        ? h.dates.filter((d) => d !== day(now))
                        : [...h.dates, day(now)])}
                  />{h.text}
                </label><small>
                  {h.dates.length}
                  {h.dates.length === 1 ? "dia registrado" : "dias registrados"}
                </small>
              </article>
            {/each}
          {/if}
        {:else if panel === "Pomodoro"}
          <center>
            {s.break ? "Pausa" : "Foco"} · {s.sessions} sessões concluídas
            <h1>{clock}</h1>
            {#if !s.break && !s.end && !s.left}<select bind:value={s.minutes}>
                {#each [1, 15, 25, 45, 60] as n}<option value={n}>
                    {n} min
                  </option>{/each}
              </select>{/if}
            <button
              class="active"
              onclick={() => {
                if (s.end) {
                  s.left = remaining;
                  s.end = 0;
                } else {
                  s.end = Date.now() + remaining * 1000;
                }
              }}
            >
              {s.end ? "Pausar" : "Iniciar"}
            </button>
            <button
              onclick={() => {
                s.end = s.left = 0;
                s.break = false;
              }}
            >
              Reiniciar
            </button>
          </center>
        {:else if panel === "Música"}
          <button class="active" onclick={toggle}>
            {playing ? "Pausar" : "Tocar"} Lo-fi da mata
          </button>
          <p>
            <select bind:value={s.instrument}>
              <option>Piano</option><option>Sino</option><option>Flauta</option>
            </select>
            <select bind:value={s.key}>
              {#each ["Dó", "Ré", "Mi", "Fá", "Sol", "Lá", "Si"] as k, j}<option
                  value={[0, 2, 4, 5, 7, 9, 11][j]}
                >
                  {k} maior
                </option>{/each}
            </select>
          </p>
          {#each ["volume", "bpm", "vinyl", "rain", "birds"] as key, j}
            {@const k = key as "volume" | "bpm" | "vinyl" | "rain" | "birds"}
            <label class="slider">
              {["Volume", "BPM", "Vinil", "Chuva", "Pássaros"][j]}
              <input
                type="range"
                min={j === 1 ? 50 : 0}
                max={j === 1 ? 120 : 100}
                bind:value={s[k]}
              />{s[k]}
            </label>
          {/each}
        {:else if panel === "Casa"}
          <p>Cor do telhado</p>
          <div class="row">
            {#each ["Terracota", "Turquesa", "Amora"] as roof, j}<button
                class:active={s.roof === j}
                onclick={() => (s.roof = j)}
              >
                {roof}
              </button>{/each}
          </div>
          <p>Cuide da sua clareira</p>
          <div class="row">
            {#each ["Horta", "Construir", "Companhia"] as name}<button
                onclick={() => show(name)}
              >
                {name}
              </button>{/each}
          </div>
        {:else if panel === "Companhia"}
          <center>
            {@render icon("wolf", 86)}
            <p>Lupi · {s.hearts} carinhos</p>
            <button
              onclick={() => {
                s.hearts++;
                notify("Lupi abanou a cauda ♥");
              }}
            >
              Fazer carinho
            </button>
            <button onclick={() => (s.pet = !s.pet)}>
              {s.pet ? "Pedir para ficar" : "Seguir você"}
            </button>
          </center>
        {:else if panel === "Horta"}
          <p>Abóboras colhidas · {s.harvest}</p>
          <div class="garden">
            {#each s.plants as t, j}
              {@const level = stage(t, now)}
              <button
                onclick={() => {
                  if (!t) s.plants[j] = Date.now();
                  else if (level === 3) {
                    s.harvest++;
                    s.plants[j] = 0;
                  }
                }}
              >
                {@render icon(t ? "plant" + level : "leaf", 32)}<small>
                  {!t
                    ? "Plantar"
                    : level === 3
                      ? "Colher"
                      : Math.ceil((t + 180000 - now) / 1000) + " s"}
                </small>
              </button>
            {/each}
          </div>
          <p>As abóboras crescem em três minutos e esperam por você.</p>
        {:else if panel === "Construir"}
          <div class="row">
            {#each [...items, "Remover"] as item, j}<button
                disabled={j === 4 && !s.harvest}
                onclick={() => {
                  show();
                  mode = j;
                }}
              >
                {item}
              </button>{/each}
          </div>
          {#if !s.harvest}<p>
              Colha uma abóbora na horta para liberar o chalé.
            </p>{/if}
        {:else}
          <p>
            Use WASD, as setas ou toque no chão para andar. Toque nos objetos ou
            aproxime-se e pressione E. Esc fecha o painel.
          </p>
          <p>{s.name} · {s.farm}</p>
          <button
            onclick={() => {
              show();
              editing = true;
            }}
          >
            Personalizar
          </button>
          <label>
            Clima <select bind:value={s.weather}>
              <option>Auto</option><option>Sol</option><option>
                Chuva
              </option><option>Neve</option>
            </select>
          </label>
          <label>
            Luz <select bind:value={s.light}>
              <option>Auto</option><option>Dia</option><option>
                Entardecer
              </option><option>Noite</option>
            </select>
          </label>
          <p>O progresso fica salvo neste navegador.</p>
          <div class="row">
            <button onclick={backup}>Exportar</button><button
              onclick={() => file?.click()}
            >
              Importar
            </button>
          </div>
          <input
            hidden
            type="file"
            accept=".json"
            bind:this={file}
            onchange={(e) => {
              if (e.currentTarget.files?.[0]) restore(e.currentTarget.files[0]);
              e.currentTarget.value = "";
            }}
          />
        {/if}
      </div>
    </div>
  {/if}
{/if}
{#if message}<aside class="box">{message}</aside>{/if}
