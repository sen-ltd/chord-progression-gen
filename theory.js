// Pure music-theory module. No DOM, no audio. All inputs/outputs are numbers
// and strings, so the logic can be tested in plain Node.

export const NOTE_NAMES = [
  "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
];

export const SCALES = {
  major: {
    label: "Major",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    romans: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
  },
  minor: {
    label: "Minor",
    intervals: [0, 2, 3, 5, 7, 8, 10],
    romans: ["i", "ii°", "III", "iv", "v", "VI", "VII"],
  },
};

// MIDI note of the tonic for a given key letter (octave 4 by default).
// C4 = 60, C#4 = 61, ..., B4 = 71.
export function tonicMidi(noteName, octave = 4) {
  const pc = NOTE_NAMES.indexOf(noteName);
  if (pc < 0) throw new Error(`unknown note: ${noteName}`);
  return (octave + 1) * 12 + pc;
}

// Equal-temperament frequency for a MIDI note number.
export function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Build a triad (or seventh) on a scale degree.
// Returns an array of MIDI note numbers in ascending order.
export function chordTones(tonic, scaleName, degree, seventh = false) {
  const scale = SCALES[scaleName];
  if (!scale) throw new Error(`unknown scale: ${scaleName}`);
  if (degree < 0 || degree > 6) throw new Error(`degree out of range: ${degree}`);
  const positions = seventh ? [0, 2, 4, 6] : [0, 2, 4];
  return positions.map((p) => {
    const idx = degree + p;
    const octaveShift = Math.floor(idx / 7) * 12;
    return tonic + octaveShift + scale.intervals[idx % 7];
  });
}

// Human-readable chord name derived from interval analysis.
// e.g. "C", "Dm", "F#°", "Gmaj7", "Am7".
export function chordName(tonic, scaleName, degree, seventh = false) {
  const tones = chordTones(tonic, scaleName, degree, seventh);
  const rootPc = ((tones[0] % 12) + 12) % 12;
  const third = tones[1] - tones[0];
  const fifth = tones[2] - tones[0];
  let quality = "";
  if (third === 4 && fifth === 7) quality = "";
  else if (third === 3 && fifth === 7) quality = "m";
  else if (third === 3 && fifth === 6) quality = "°";
  else if (third === 4 && fifth === 8) quality = "+";
  if (seventh) {
    const sev = tones[3] - tones[0];
    if (sev === 11 && quality === "") quality = "maj7";
    else if (sev === 10 && quality === "") quality = "7";
    else if (sev === 10 && quality === "m") quality = "m7";
    else if (sev === 9 && quality === "°") quality = "°7";
    else if (sev === 10 && quality === "°") quality = "m7♭5";
    else quality += "7";
  }
  return NOTE_NAMES[rootPc] + quality;
}

export function romanForDegree(scaleName, degree) {
  return SCALES[scaleName].romans[degree];
}

// Genre presets — each value is an ordered list of scale degrees (0–6).
// All work over either major or minor, though they were chosen with major in mind.
export const PRESETS = {
  pop: { label: "Pop (I–V–vi–IV)", degrees: [0, 4, 5, 3] },
  ballad: { label: "Ballad (vi–IV–I–V)", degrees: [5, 3, 0, 4] },
  doowop: { label: "Doo-wop (I–vi–IV–V)", degrees: [0, 5, 3, 4] },
  jazz: { label: "Jazz turnaround (ii–V–I–vi)", degrees: [1, 4, 0, 5] },
  canon: {
    label: "Pachelbel (I–V–vi–iii–IV–I–IV–V)",
    degrees: [0, 4, 5, 2, 3, 0, 3, 4],
  },
  sad: { label: "Sad (vi–iii–IV–I)", degrees: [5, 2, 3, 0] },
  blues: { label: "Blues (I–IV–I–V)", degrees: [0, 3, 0, 4] },
};

// Build the full progression: each entry contains the tones, name, and roman.
export function buildProgression({ tonic, scaleName, degrees, seventh = false }) {
  return degrees.map((degree) => ({
    degree,
    roman: romanForDegree(scaleName, degree) + (seventh ? "7" : ""),
    name: chordName(tonic, scaleName, degree, seventh),
    tones: chordTones(tonic, scaleName, degree, seventh),
  }));
}
