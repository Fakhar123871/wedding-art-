import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "audio");
fs.mkdirSync(outDir, { recursive: true });

const SR = 22050;
const DURATION = 18;

const note = (name) => {
  const map = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  const m = /^([A-G]#?)(-?\d)$/.exec(name);
  const semitone = map[m[1]] + (parseInt(m[2], 10) + 1) * 12;
  return 440 * Math.pow(2, (semitone - 69) / 12);
};

function adsr(t, dur, attack = 0.05, release = 1.2) {
  if (t < attack) return t / attack;
  if (t > dur - release) return Math.max(0, (dur - t) / release);
  return 1;
}

function writeWav(filename, build) {
  const total = Math.floor(SR * DURATION);
  const data = new Float32Array(total);
  build(data, total);
  // gentle loop fades
  const fade = Math.floor(SR * 0.08);
  for (let i = 0; i < fade; i++) {
    data[i] *= i / fade;
    data[total - 1 - i] *= i / fade;
  }
  const buffer = Buffer.alloc(44 + total * 2);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + total * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(SR * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(total * 2, 40);
  for (let i = 0; i < total; i++) {
    const s = Math.max(-1, Math.min(1, data[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(outDir, filename), buffer);
  console.log(`wrote ${filename} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);
}

function bell(data, start, freq, gain = 0.12, decay = 2.4) {
  const s0 = Math.floor(start * SR);
  const len = Math.floor(decay * 3 * SR);
  for (let i = 0; i < len && s0 + i < data.length; i++) {
    const t = i / SR;
    const env = Math.exp(-t / decay) * Math.min(1, t / 0.008);
    const v =
      Math.sin(2 * Math.PI * freq * t) * 0.62 +
      Math.sin(2 * Math.PI * freq * 2.003 * t) * 0.22 +
      Math.sin(2 * Math.PI * freq * 3.01 * t) * 0.09;
    data[s0 + i] += v * env * gain;
  }
}

function pad(data, start, dur, freq, gain = 0.035) {
  const s0 = Math.floor(start * SR);
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len && s0 + i < data.length; i++) {
    const t = i / SR;
    const env = adsr(t, dur, 1.8, 2.0);
    const drift = 1 + Math.sin(2 * Math.PI * 0.11 * t) * 0.0018;
    const v =
      Math.sin(2 * Math.PI * freq * drift * t) * 0.6 +
      Math.sin(2 * Math.PI * freq * 1.005 * drift * t) * 0.25 +
      Math.sin(2 * Math.PI * (freq / 2) * t) * 0.18;
    data[s0 + i] += v * env * gain;
  }
}

// 1. "Golden Hour" — warm piano and strings
writeWav("golden-hour.wav", (data) => {
  const chords = [
    ["D3", "F#3", "A3", "C#4"],
    ["B2", "D3", "F#3", "A3"],
    ["G2", "B2", "D3", "F#3"],
    ["A2", "C#3", "E3", "G3"],
  ];
  chords.forEach((chord, i) => {
    const t = i * 4.5;
    chord.forEach((n) => pad(data, t, 5.6, note(n), 0.028));
    const melody = [chord[2], chord[3], chord[1], chord[2]];
    melody.forEach((n, j) => bell(data, t + 0.4 + j * 0.95, note(n) * 2, 0.085, 1.7));
  });
  // high shimmering arpeggio
  const high = ["D5", "A5", "F#5", "C#6", "B4", "F#5", "D5", "A5"];
  high.forEach((n, i) => bell(data, 2 + i * 2.05, note(n), 0.04, 2.6));
});

// 2. "Velvet Night" — low cello drone, music-box sparkle
writeWav("velvet-night.wav", (data) => {
  const chords = [
    ["D2", "A2", "D3", "F3"],
    ["B1", "F#2", "B2", "D3"],
    ["G1", "D2", "G2", "B2"],
    ["A1", "E2", "A2", "C#3"],
  ];
  chords.forEach((chord, i) => {
    const t = i * 4.5;
    chord.forEach((n, j) => pad(data, t, 6.2, note(n), j === 0 ? 0.045 : 0.023));
  });
  const motif = ["A4", "D5", "F5", "E5", "D5", "A4", "C#5", "E5", "D5", "F#5", "A5", "F#5"];
  motif.forEach((n, i) => bell(data, 0.8 + i * 1.38, note(n), 0.05, 2.8));
  // low heartbeat
  for (let i = 0; i < 9; i++) {
    bell(data, i * 2, 55, 0.03, 1.4);
  }
});

// 3. "Blush Waltz" — delicate music box
writeWav("blush-waltz.wav", (data) => {
  const chords = [
    ["C3", "E3", "G3", "B3"],
    ["A2", "C3", "E3", "G3"],
    ["F2", "A2", "C3", "E3"],
    ["G2", "B2", "D3", "F3"],
  ];
  chords.forEach((chord, i) => {
    const t = i * 4.5;
    chord.forEach((n, j) => pad(data, t, 5.2, note(n), j === 0 ? 0.03 : 0.018));
  });
  const waltz = [
    ["E5", "G5", "C6"], ["G5", "E5", "C5"], ["A5", "C6", "E6"],
    ["C6", "A5", "E5"], ["F5", "A5", "C6"], ["A5", "F5", "C5"],
    ["G5", "B5", "D6"], ["B5", "G5", "D5"],
  ];
  waltz.forEach((group, i) => {
    group.forEach((n, j) => bell(data, 0.3 + i * 1.13 + j * 0.32, note(n), 0.075, 1.9));
  });
  const high = ["C7", "B6", "A6", "G6", "E6", "G6", "A6", "C7"];
  high.forEach((n, i) => bell(data, 4 + i * 1.7, note(n), 0.022, 2.4));
});
