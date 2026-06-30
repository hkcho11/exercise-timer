// Generates warning.wav and complete.wav as PCM sine wave tones
const fs = require('fs');
const path = require('path');

function generateWav(filename, frequency, durationSec) {
  const sampleRate = 44100;
  const numChannels = 1;
  const bitsPerSample = 16;
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * numChannels * (bitsPerSample / 8);
  const fileSize = 44 + dataSize;

  const buf = Buffer.alloc(fileSize);

  // RIFF header
  buf.write('RIFF', 0);
  buf.writeUInt32LE(fileSize - 8, 4);
  buf.write('WAVE', 8);

  // fmt chunk
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);           // chunk size
  buf.writeUInt16LE(1, 20);            // PCM
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28); // byte rate
  buf.writeUInt16LE(numChannels * (bitsPerSample / 8), 32); // block align
  buf.writeUInt16LE(bitsPerSample, 34);

  // data chunk
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  // PCM samples with fade-out envelope
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.max(0, 1 - t / durationSec); // linear fade-out
    const sample = Math.sin(2 * Math.PI * frequency * t) * envelope * 32767;
    buf.writeInt16LE(Math.round(sample), 44 + i * 2);
  }

  fs.writeFileSync(filename, buf);
  console.log(`Created: ${filename} (${frequency}Hz, ${durationSec}s, ${(fileSize / 1024).toFixed(1)}KB)`);
}

const outDir = path.join(__dirname, '..', 'src', 'assets', 'sounds');
fs.mkdirSync(outDir, { recursive: true });

// warning: 1000Hz, 0.4s — short sharp whistle-like tone
generateWav(path.join(outDir, 'warning.wav'), 1000, 0.4);

// complete: 880Hz → 660Hz sweep, 0.8s — pleasant ending tone
// Approximate by writing 880Hz + harmonics for a richer sound
const sampleRate = 44100;
const durationSec = 0.8;
const numSamples = Math.floor(sampleRate * durationSec);
const dataSize = numSamples * 2;
const fileSize = 44 + dataSize;
const buf = Buffer.alloc(fileSize);

buf.write('RIFF', 0);
buf.writeUInt32LE(fileSize - 8, 4);
buf.write('WAVE', 8);
buf.write('fmt ', 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(sampleRate, 24);
buf.writeUInt32LE(sampleRate * 2, 28);
buf.writeUInt16LE(2, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(dataSize, 40);

for (let i = 0; i < numSamples; i++) {
  const t = i / sampleRate;
  const envelope = Math.max(0, 1 - (t / durationSec) ** 0.5);
  // descending pitch: 880Hz → 660Hz
  const freq = 880 - (880 - 660) * (t / durationSec);
  const sample = Math.sin(2 * Math.PI * freq * t) * envelope * 32767;
  buf.writeInt16LE(Math.round(sample), 44 + i * 2);
}

const completePath = path.join(outDir, 'complete.wav');
fs.writeFileSync(completePath, buf);
console.log(`Created: ${completePath} (880→660Hz sweep, ${durationSec}s, ${(fileSize / 1024).toFixed(1)}KB)`);
