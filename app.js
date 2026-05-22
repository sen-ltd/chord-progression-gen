import {
  NOTE_NAMES,
  SCALES,
  PRESETS,
  tonicMidi,
  buildProgression,
} from "./theory.js";
import { ChordPlayer } from "./audio.js";

const $ = (id) => document.getElementById(id);

const state = {
  key: "C",
  scale: "major",
  preset: "pop",
  bpm: 96,
  seventh: false,
  loop: false,
  progression: [],
};

const player = new ChordPlayer();
player.onStep = (i) => highlightChord(i);
player.onStop = () => {
  highlightChord(-1);
  $("playBtn").textContent = "Play";
  $("playBtn").dataset.state = "stopped";
};

function rebuild() {
  const tonic = tonicMidi(state.key, 4);
  state.progression = buildProgression({
    tonic,
    scaleName: state.scale,
    degrees: PRESETS[state.preset].degrees,
    seventh: state.seventh,
  });
  render();
}

function render() {
  const row = $("chordRow");
  row.innerHTML = "";
  state.progression.forEach((chord, i) => {
    const card = document.createElement("div");
    card.className = "chord-card";
    card.dataset.index = String(i);
    card.innerHTML = `
      <div class="chord-roman">${chord.roman}</div>
      <div class="chord-name">${chord.name}</div>
      <div class="chord-tones">${chord.tones
        .map((m) => NOTE_NAMES[m % 12] + Math.floor(m / 12 - 1))
        .join(" · ")}</div>
    `;
    row.appendChild(card);
  });
}

function highlightChord(index) {
  document.querySelectorAll(".chord-card").forEach((card) => {
    card.classList.toggle("active", Number(card.dataset.index) === index);
  });
}

function populateKeySelect() {
  const sel = $("keySel");
  NOTE_NAMES.forEach((n) => {
    const opt = document.createElement("option");
    opt.value = n;
    opt.textContent = n;
    if (n === state.key) opt.selected = true;
    sel.appendChild(opt);
  });
}

function populateScaleSelect() {
  const sel = $("scaleSel");
  Object.entries(SCALES).forEach(([id, s]) => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = s.label;
    if (id === state.scale) opt.selected = true;
    sel.appendChild(opt);
  });
}

function populatePresetSelect() {
  const sel = $("presetSel");
  Object.entries(PRESETS).forEach(([id, p]) => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = p.label;
    if (id === state.preset) opt.selected = true;
    sel.appendChild(opt);
  });
}

function attachListeners() {
  $("keySel").addEventListener("change", (e) => {
    state.key = e.target.value;
    rebuild();
  });
  $("scaleSel").addEventListener("change", (e) => {
    state.scale = e.target.value;
    rebuild();
  });
  $("presetSel").addEventListener("change", (e) => {
    state.preset = e.target.value;
    rebuild();
  });
  $("bpmSlider").addEventListener("input", (e) => {
    state.bpm = Number(e.target.value);
    $("bpmValue").textContent = String(state.bpm);
  });
  $("seventhChk").addEventListener("change", (e) => {
    state.seventh = e.target.checked;
    rebuild();
  });
  $("loopChk").addEventListener("change", (e) => {
    state.loop = e.target.checked;
  });
  $("playBtn").addEventListener("click", async () => {
    const btn = $("playBtn");
    if (btn.dataset.state === "playing") {
      player.stop();
      return;
    }
    btn.dataset.state = "playing";
    btn.textContent = "Stop";
    await player.play(state.progression, {
      bpm: state.bpm,
      beatsPerChord: 2,
      loop: state.loop,
    });
  });
}

populateKeySelect();
populateScaleSelect();
populatePresetSelect();
attachListeners();
rebuild();
