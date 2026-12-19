const melody = [
  [72, 0, 76, 79, 0, 76, 74, 0],
  [72, 0, 76, 0, 81, 79, 76, 0],
  [77, 0, 76, 74, 72, 0, 69, 0],
  [71, 0, 74, 76, 74, 0, 0, 0],
  [76, 0, 79, 81, 0, 79, 76, 0],
  [74, 0, 77, 0, 81, 77, 74, 0],
  [76, 0, 72, 0, 74, 76, 71, 0],
  [72, 0, 0, 67, 72, 0, 0, 0],
];

const chords = [
  [48, 55, 64], // C
  [45, 52, 60], // Am
  [41, 53, 60], // F
  [43, 55, 62], // G
  [48, 55, 64], // C
  [50, 57, 65], // Dm
  [43, 55, 62], // G
  [48, 55, 64], // C
];

export function createBackgroundMusic(ctx: AudioContext): AudioBuffer {
  const sampleRate = 24000;
  const beat = 60 / 92;
  const barLength = 4 * beat;
  const loopLength = Math.round(melody.length * barLength * sampleRate);
  const buffer = ctx.createBuffer(1, loopLength, sampleRate);
  const samples = buffer.getChannelData(0);

  function addNote(note: number, start: number, duration: number, volume: number) {
    const frequency = 440 * 2 ** ((note - 69) / 12);
    const startSample = Math.round(start * sampleRate);
    const noteLength = Math.round(duration * sampleRate);

    for (let i = 0; i < noteLength; i++) {
      const time = i / sampleRate;
      const phase = 2 * Math.PI * frequency * time;
      const attack = Math.min(1, time / 0.008);
      const decay = (1 - i / noteLength) ** 3;
      const tone = Math.sin(phase) + 0.16 * Math.sin(4 * phase) * Math.exp(-15 * time);
      samples[(startSample + i) % loopLength] += volume * attack * decay * tone;
    }
  }

  melody.forEach((bar, barIndex) => {
    const start = barIndex * barLength;
    const [bass, lowerHarmony, upperHarmony] = chords[barIndex];
    addNote(bass, start, 1.25, 0.015);
    addNote(lowerHarmony, start + beat, 0.85, 0.012);
    addNote(upperHarmony, start + 2.5 * beat, 0.85, 0.009);

    bar.forEach((note, step) => {
      if (note === 0) return;
      addNote(note, start + step * beat / 2, 0.7, step % 2 === 0 ? 0.037 : 0.025);
    });
  });

  return buffer;
}
