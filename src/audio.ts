import * as T from "tone";
import type { Save } from "./state";
let stop: () => void;
export async function play(read: () => Save) {
  await T.start();
  const output = new T.Gain(0).toDestination();
  const echo = new T.FeedbackDelay(0.32, 0.22).connect(output);
  echo.wet.value = 0.24;
  const keys = new T.PolySynth(T.Synth, {
    envelope: { attack: 0.03, decay: 0.4, sustain: 0.15, release: 1.3 },
    volume: -20,
  }).connect(echo);
  const bass = new T.Synth({
    oscillator: { type: "sine" },
    volume: -14,
  }).connect(output);
  const kick = new T.MembraneSynth({ volume: -18, octaves: 3 }).connect(output);
  const hat = new T.NoiseSynth({
    volume: -38,
    envelope: { attack: 0.001, decay: 0.08, sustain: 0 },
  }).connect(output);
  const bird = new T.Synth({ volume: -30 }).connect(echo);
  const rain = new T.Noise("pink").connect(output);
  const vinyl = new T.Noise("brown").connect(output);
  rain.volume.value = vinyl.volume.value = -Infinity;
  rain.start();
  vinyl.start();
  let i = 0;
  const loop = new T.Loop((time) => {
    const s = read();
    const root = 48 + s.key + [0, 5, -3, -5][Math.floor(i / 8) % 4];
    const hz = (n: number) => T.Frequency(root + n, "midi").toFrequency();
    if (i % 4 === 0) {
      kick.triggerAttackRelease("C1", 0.12, time);
      bass.triggerAttackRelease(hz(-12), 0.7, time);
    }
    if (i % 8 === 0)
      keys.triggerAttackRelease(
        [0, i % 32 === 16 ? 3 : 4, 7, 14].map(hz),
        1.7,
        time,
        0.55,
      );
    if (i % 2) hat.triggerAttackRelease(0.045, time + 0.035);
    if (Math.random() < 0.52)
      keys.triggerAttackRelease(
        hz([12, 14, 19, 24][Math.floor(Math.random() * 4)]),
        0.34,
        time + 0.045,
      );
    if (Math.random() < (0.13 * s.birds) / 50) {
      bird.triggerAttackRelease(2300, 0.06, time, s.birds / 100);
      bird.triggerAttackRelease(3100, 0.08, time + 0.12, s.birds / 100);
    }
    if (Math.random() < 0.4)
      hat.triggerAttackRelease(0.008, time + 0.21, s.vinyl / 100);
    i++;
  }, "8n").start(0);
  let instrument = "";
  function update() {
    const s = read();
    output.gain.rampTo(s.volume / 100, 0.1);
    T.getTransport().bpm.value = s.bpm;
    rain.volume.rampTo(-75 + s.rain * 0.54, 0.15);
    vinyl.volume.rampTo(-78 + s.vinyl * 0.49, 0.15);
    if (instrument !== s.instrument) {
      instrument = s.instrument;
      keys.set({
        oscillator: {
          type:
            instrument === "Piano"
              ? "triangle"
              : instrument === "Sino"
                ? "sine"
                : "sine3",
        },
        envelope: {
          attack: instrument === "Flauta" ? 0.18 : 0.02,
          release: instrument === "Sino" ? 2 : 0.8,
        },
      });
    }
  }
  update();
  const timer = setInterval(update, 250);
  T.getTransport().start();
  stop = () => {
    clearInterval(timer);
    T.getTransport().stop();
    for (const node of [
      loop,
      keys,
      bass,
      kick,
      hat,
      bird,
      rain,
      vinyl,
      echo,
      output,
    ])
      node.dispose();
  };
}
export function pause() {
  stop?.();
}
