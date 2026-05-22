# Chord Progression Generator

[![Demo](https://img.shields.io/badge/demo-sen.ltd%2Fportfolio%2Fchord--progression--gen-7cc4ff)](https://sen.ltd/portfolio/chord-progression-gen/)

Pick a key, a scale, and a preset. Hear diatonic chord progressions played live through the Web Audio API. Music-theory logic is decoupled from audio scheduling, so the same `theory.js` you hear in the browser is the one tested by `node --test`.

**Live demo**: https://sen.ltd/portfolio/chord-progression-gen/

![Screenshot](./assets/screenshot.png)

## 特徴

- 12 keys × 2 scales (major / natural minor)
- 7 genre presets: Pop, Ballad, Doo-wop, Jazz turnaround, Pachelbel canon, Sad, Blues
- Optional 7th chords (maj7 / 7 / m7 / m7♭5 / etc., detected from interval analysis)
- Adjustable BPM (50–180), loop toggle
- Live chord display with roman numerals + voiced MIDI tones
- Web Audio synthesis: triangle waves, ADSR envelope, low-pass filter
- Zero dependencies, no build step

## ローカル起動

```sh
npm run serve
# → http://localhost:8080
```

## テスト

```sh
npm test
```

純粋なロジック（`theory.js`）は Node の組み込みテストランナーで 25 件のテストを通している。Web Audio スケジューリングはブラウザで手動検証。

## アーキテクチャ

```
theory.js   ← 音楽理論ロジック（純粋、DOM/Audio 依存ゼロ）
audio.js    ← Web Audio スケジューリング（theory.js から MIDI 番号を受け取る）
app.js      ← UI グルー（DOM イベント → theory → audio）
```

`theory.js` の `chordName()` は構築したコード音の音程関係から品質を逆算する: 長 3 + 完全 5 = メジャー、短 3 + 完全 5 = マイナー、短 3 + 減 5 = ディミニッシュ、など。ハードコードしたテーブルではなく "音程関係から名前を生成" するので、調が変わっても自然に動く。

## ライセンス

MIT. See [LICENSE](./LICENSE).

<!-- sen-publish:links -->
## Links

- 🌐 Demo: https://sen.ltd/portfolio/chord-progression-gen/
- 📝 記事: https://qiita.com/sen-ltd/items/0f6e45eba8d14baedbeb
- 📝 dev.to: https://dev.to/sendotltd/building-a-chord-progression-generator-in-the-browser-music-theory-in-js-sound-via-web-audio-api-519j
<!-- /sen-publish:links -->
