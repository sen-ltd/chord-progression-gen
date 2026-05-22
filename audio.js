// Web Audio engine. Schedules a chord progression as triangle-wave oscillators
// with a simple ADSR envelope, summed through a soft low-pass and a master gain.

import { midiToHz } from "./theory.js";

const ATTACK = 0.02;
const RELEASE = 0.3;

export class ChordPlayer {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.active = []; // sources currently scheduled
    this.timer = null;
    this.onStep = null;
    this.onStop = null;
  }

  ensureContext() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.18;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2400;
    this.master.connect(filter);
    filter.connect(this.ctx.destination);
  }

  // Resume context after a user gesture (Chrome autoplay policy).
  async resume() {
    this.ensureContext();
    if (this.ctx.state === "suspended") await this.ctx.resume();
  }

  // Schedule a single chord at `startTime` lasting `duration` seconds.
  scheduleChord(tones, startTime, duration) {
    const stopTime = startTime + duration;
    const releaseStart = Math.max(startTime, stopTime - RELEASE);
    for (const midi of tones) {
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = midiToHz(midi);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(1 / tones.length, startTime + ATTACK);
      gain.gain.setValueAtTime(1 / tones.length, releaseStart);
      gain.gain.linearRampToValueAtTime(0, stopTime);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(startTime);
      osc.stop(stopTime + 0.05);
      this.active.push(osc);
    }
  }

  // Play the progression at the given BPM (one chord per beat * `beatsPerChord`).
  async play(progression, { bpm = 96, beatsPerChord = 2, loop = false } = {}) {
    await this.resume();
    this.stop();
    const secondsPerChord = (60 / bpm) * beatsPerChord;
    const start = this.ctx.currentTime + 0.05;
    const schedule = () => {
      progression.forEach((chord, i) => {
        const t = start + i * secondsPerChord;
        this.scheduleChord(chord.tones, t, secondsPerChord * 0.95);
        const stepDelay = (t - this.ctx.currentTime) * 1000;
        setTimeout(() => this.onStep && this.onStep(i), Math.max(0, stepDelay));
      });
    };
    schedule();
    const totalMs = progression.length * secondsPerChord * 1000;
    if (loop) {
      this.timer = setInterval(() => {
        const t0 = this.ctx.currentTime + 0.05;
        progression.forEach((chord, i) => {
          const t = t0 + i * secondsPerChord;
          this.scheduleChord(chord.tones, t, secondsPerChord * 0.95);
          setTimeout(() => this.onStep && this.onStep(i),
            Math.max(0, (t - this.ctx.currentTime) * 1000));
        });
      }, totalMs);
    } else {
      this.timer = setTimeout(() => {
        this.timer = null;
        this.onStop && this.onStop();
      }, totalMs + 60);
    }
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      const now = this.ctx.currentTime;
      for (const osc of this.active) {
        try {
          osc.stop(now + 0.05);
        } catch (e) {
          // already stopped
        }
      }
      this.active = [];
    }
    this.onStop && this.onStop();
  }
}
