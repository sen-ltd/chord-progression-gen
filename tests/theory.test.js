import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  NOTE_NAMES,
  SCALES,
  PRESETS,
  tonicMidi,
  midiToHz,
  chordTones,
  chordName,
  romanForDegree,
  buildProgression,
} from "../theory.js";

describe("note encoding", () => {
  test("C4 = MIDI 60", () => {
    assert.equal(tonicMidi("C", 4), 60);
  });

  test("A4 = MIDI 69 → 440 Hz", () => {
    assert.equal(tonicMidi("A", 4), 69);
    assert.equal(midiToHz(69), 440);
  });

  test("A5 = 880 Hz", () => {
    assert.equal(midiToHz(81), 880);
  });

  test("unknown note throws", () => {
    assert.throws(() => tonicMidi("H", 4));
  });
});

describe("diatonic triads in C major", () => {
  const tonic = tonicMidi("C", 4);

  test("I = C major (C E G)", () => {
    assert.deepEqual(chordTones(tonic, "major", 0), [60, 64, 67]);
    assert.equal(chordName(tonic, "major", 0), "C");
  });

  test("ii = D minor", () => {
    assert.deepEqual(chordTones(tonic, "major", 1), [62, 65, 69]);
    assert.equal(chordName(tonic, "major", 1), "Dm");
  });

  test("V = G major", () => {
    assert.deepEqual(chordTones(tonic, "major", 4), [67, 71, 74]);
    assert.equal(chordName(tonic, "major", 4), "G");
  });

  test("vi = A minor", () => {
    assert.equal(chordName(tonic, "major", 5), "Am");
  });

  test("vii° = B diminished", () => {
    assert.equal(chordName(tonic, "major", 6), "B°");
  });
});

describe("diatonic triads in A minor", () => {
  const tonic = tonicMidi("A", 4);

  test("i = A minor", () => {
    assert.equal(chordName(tonic, "minor", 0), "Am");
  });

  test("III = C major", () => {
    assert.equal(chordName(tonic, "minor", 2), "C");
  });

  test("v (natural) = E minor", () => {
    assert.equal(chordName(tonic, "minor", 4), "Em");
  });
});

describe("seventh chords", () => {
  const tonic = tonicMidi("C", 4);

  test("Imaj7 in C major", () => {
    assert.equal(chordName(tonic, "major", 0, true), "Cmaj7");
  });

  test("V7 in C major (G7 dominant)", () => {
    assert.equal(chordName(tonic, "major", 4, true), "G7");
  });

  test("ii7 in C major (Dm7)", () => {
    assert.equal(chordName(tonic, "major", 1, true), "Dm7");
  });

  test("vii ø7 (half-dim) in C major = Bm7♭5", () => {
    // B D F A — diminished triad with minor 7th = m7♭5 / ø7
    assert.equal(chordName(tonic, "major", 6, true), "Bm7♭5");
  });
});

describe("roman numeral labels", () => {
  test("major scale uses uppercase for major chords", () => {
    assert.equal(romanForDegree("major", 0), "I");
    assert.equal(romanForDegree("major", 4), "V");
  });

  test("major scale uses lowercase for minor chords", () => {
    assert.equal(romanForDegree("major", 1), "ii");
    assert.equal(romanForDegree("major", 5), "vi");
  });

  test("minor scale uses lowercase tonic", () => {
    assert.equal(romanForDegree("minor", 0), "i");
    assert.equal(romanForDegree("minor", 2), "III");
  });
});

describe("presets are valid", () => {
  test("every preset references degrees 0-6", () => {
    for (const [id, p] of Object.entries(PRESETS)) {
      for (const d of p.degrees) {
        assert.ok(d >= 0 && d <= 6, `preset ${id} has bad degree ${d}`);
      }
      assert.ok(p.degrees.length >= 4, `preset ${id} too short`);
    }
  });

  test("Pop preset is I-V-vi-IV", () => {
    assert.deepEqual(PRESETS.pop.degrees, [0, 4, 5, 3]);
  });
});

describe("buildProgression", () => {
  test("Pop in C major yields C G Am F", () => {
    const out = buildProgression({
      tonic: tonicMidi("C", 4),
      scaleName: "major",
      degrees: PRESETS.pop.degrees,
    });
    assert.deepEqual(
      out.map((c) => c.name),
      ["C", "G", "Am", "F"],
    );
    assert.deepEqual(
      out.map((c) => c.roman),
      ["I", "V", "vi", "IV"],
    );
  });

  test("each chord has 3 tones for triads, 4 for sevenths", () => {
    const triads = buildProgression({
      tonic: 60,
      scaleName: "major",
      degrees: [0, 1, 2],
    });
    for (const c of triads) assert.equal(c.tones.length, 3);

    const sevenths = buildProgression({
      tonic: 60,
      scaleName: "major",
      degrees: [0, 4],
      seventh: true,
    });
    for (const c of sevenths) assert.equal(c.tones.length, 4);
  });
});

describe("note name table", () => {
  test("twelve unique semitones", () => {
    assert.equal(NOTE_NAMES.length, 12);
    assert.equal(new Set(NOTE_NAMES).size, 12);
  });

  test("two scale modes registered", () => {
    assert.deepEqual(Object.keys(SCALES).sort(), ["major", "minor"]);
  });
});
