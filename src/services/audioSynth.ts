import type { SFXType } from '../types';

class AudioSynthesizerService {
  private ctx: AudioContext | null = null;
  private bgMusicNode: AudioBufferSourceNode | null = null;
  private bgGainNode: GainNode | null = null;
  private sfxGainNode: GainNode | null = null;
  private voiceGainNode: GainNode | null = null;
  private masterDestination: MediaStreamAudioDestinationNode | null = null;
  private isBgMusicPlaying = false;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master stream destination for MediaRecorder video export
      this.masterDestination = this.ctx.createMediaStreamDestination();

      this.bgGainNode = this.ctx.createGain();
      this.bgGainNode.gain.value = 0.25;

      this.sfxGainNode = this.ctx.createGain();
      this.sfxGainNode.gain.value = 0.6;

      this.voiceGainNode = this.ctx.createGain();
      this.voiceGainNode.gain.value = 0.95;

      // Connect to speakers and export stream
      this.bgGainNode.connect(this.ctx.destination);
      this.bgGainNode.connect(this.masterDestination);

      this.sfxGainNode.connect(this.ctx.destination);
      this.sfxGainNode.connect(this.masterDestination);

      this.voiceGainNode.connect(this.ctx.destination);
      this.voiceGainNode.connect(this.masterDestination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch((e) => console.warn('Audio resume error', e));
    }
  }

  public getExportStream(): MediaStream | null {
    this.initContext();
    return this.masterDestination?.stream || null;
  }

  public setVolumes(bg: number, sfx: number, voice: number) {
    this.initContext();
    if (this.bgGainNode) this.bgGainNode.gain.value = Math.max(0, Math.min(1, bg));
    if (this.sfxGainNode) this.sfxGainNode.gain.value = Math.max(0, Math.min(1, sfx));
    if (this.voiceGainNode) this.voiceGainNode.gain.value = Math.max(0, Math.min(1, voice));
  }

  // --- Storybook SFX Synthesis ---
  public playSFX(type: SFXType) {
    if (type === 'none') return;
    this.initContext();
    if (!this.ctx || !this.sfxGainNode) return;

    const t = this.ctx.currentTime;

    switch (type) {
      case 'sparkle': {
        // Magical ascending harp/bell sparkles
        const freqs = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
        freqs.forEach((freq, i) => {
          if (!this.ctx || !this.sfxGainNode) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + i * 0.08);

          gain.gain.setValueAtTime(0, t + i * 0.08);
          gain.gain.linearRampToValueAtTime(0.3, t + i * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.4);

          osc.connect(gain);
          gain.connect(this.sfxGainNode);

          osc.start(t + i * 0.08);
          osc.stop(t + i * 0.08 + 0.45);
        });
        break;
      }

      case 'chime': {
        // Warm resonant temple/story chime
        const baseFreq = 440;
        const overtones = [1, 2.76, 5.4];
        overtones.forEach((ratio) => {
          if (!this.ctx || !this.sfxGainNode) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq * ratio, t);

          gain.gain.setValueAtTime(0.35 / ratio, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);

          osc.connect(gain);
          gain.connect(this.sfxGainNode);

          osc.start(t);
          osc.stop(t + 1.7);
        });
        break;
      }

      case 'pop': {
        // Cartoon bubble pop
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(700, t);
        osc.frequency.exponentialRampToValueAtTime(200, t + 0.12);

        gain.gain.setValueAtTime(0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

        osc.connect(gain);
        gain.connect(this.sfxGainNode);

        osc.start(t);
        osc.stop(t + 0.14);
        break;
      }

      case 'whoosh': {
        // Soft cinematic transition whoosh using white noise
        const bufferSize = this.ctx.sampleRate * 0.5;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 2;
        filter.frequency.setValueAtTime(250, t);
        filter.frequency.exponentialRampToValueAtTime(1400, t + 0.25);
        filter.frequency.exponentialRampToValueAtTime(200, t + 0.5);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.3, t + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGainNode);

        whiteNoise.start(t);
        whiteNoise.stop(t + 0.55);
        break;
      }

      case 'fanfare': {
        // Joyful discovery fanfare (C - G - C - E)
        const notes = [
          { f: 523.25, time: 0, dur: 0.18 },
          { f: 659.25, time: 0.18, dur: 0.18 },
          { f: 783.99, time: 0.36, dur: 0.25 },
          { f: 1046.50, time: 0.65, dur: 0.8 },
        ];
        notes.forEach(({ f, time, dur }) => {
          if (!this.ctx || !this.sfxGainNode) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, t + time);

          gain.gain.setValueAtTime(0.3, t + time);
          gain.gain.exponentialRampToValueAtTime(0.001, t + time + dur);

          osc.connect(gain);
          gain.connect(this.sfxGainNode);

          osc.start(t + time);
          osc.stop(t + time + dur + 0.05);
        });
        break;
      }

      case 'gentle_breeze': {
        // Soothing nature rustle
        const bufferSize = this.ctx.sampleRate * 1.2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, t);
        filter.frequency.linearRampToValueAtTime(500, t + 0.6);
        filter.frequency.linearRampToValueAtTime(300, t + 1.2);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.4);
        gain.gain.linearRampToValueAtTime(0.001, t + 1.2);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGainNode);

        whiteNoise.start(t);
        whiteNoise.stop(t + 1.25);
        break;
      }
    }
  }

  // --- Procedural Storybook Background Music ---
  // Generates a soft, pleasant, looping music-box melody in Pentatonic Major (C - D - E - G - A)
  public startBackgroundMusic() {
    this.initContext();
    if (!this.ctx || this.isBgMusicPlaying) return;

    try {
      const sampleRate = this.ctx.sampleRate;
      const melodySeconds = 16; // 16 second pleasant loop
      const buffer = this.ctx.createBuffer(2, sampleRate * melodySeconds, sampleRate);
      const left = buffer.getChannelData(0);
      const right = buffer.getChannelData(1);

      // Notes in Hz: C4, D4, E4, G4, A4, C5, D5, E5
      const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
      // Friendly cartoon story motif sequence
      const pattern = [
        0, 2, 4, 2, 3, 4, 5, 4,
        2, 4, 3, 1, 0, 2, 0, 0,
        4, 5, 7, 5, 4, 3, 2, 4,
        1, 3, 2, 0, 2, 1, 0, 0
      ];

      const noteDuration = melodySeconds / pattern.length; // 0.5s per note

      pattern.forEach((noteIdx, step) => {
        const freq = notes[noteIdx];
        const startSample = Math.floor(step * noteDuration * sampleRate);
        const noteSamples = Math.floor(noteDuration * sampleRate * 1.5); // overlapping release

        for (let i = 0; i < noteSamples; i++) {
          const sampleIndex = startSample + i;
          if (sampleIndex >= buffer.length) break;

          const t = i / sampleRate;
          // Music box envelope: fast attack, exponential decay
          const env = Math.exp(-t * 3.5);

          // Fundamental + delicate bell harmonic
          const val = (Math.sin(2 * Math.PI * freq * t) * 0.7 +
                       Math.sin(2 * Math.PI * freq * 2.01 * t) * 0.25 +
                       Math.sin(2 * Math.PI * freq * 3.02 * t) * 0.1) * env * 0.15;

          // Gentle stereo panning
          const pan = Math.sin(step) * 0.25;
          left[sampleIndex] += val * (0.5 - pan);
          right[sampleIndex] += val * (0.5 + pan);
        }
      });

      this.bgMusicNode = this.ctx.createBufferSource();
      this.bgMusicNode.buffer = buffer;
      this.bgMusicNode.loop = true;
      if (this.bgGainNode) {
        this.bgMusicNode.connect(this.bgGainNode);
      }
      this.bgMusicNode.start(0);
      this.isBgMusicPlaying = true;
    } catch (e) {
      console.warn('Failed to start procedural background music', e);
    }
  }

  public stopBackgroundMusic() {
    if (this.bgMusicNode) {
      try {
        this.bgMusicNode.stop();
        this.bgMusicNode.disconnect();
      } catch {
        // ignore already stopped
      }
      this.bgMusicNode = null;
    }
    this.isBgMusicPlaying = false;
  }

  // --- Voiceover Audio Playback & Utilities ---
  public async playVoiceAudio(audioDataUrl: string): Promise<void> {
    this.initContext();
    if (!this.ctx || !this.voiceGainNode) return;

    return new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(audioDataUrl);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.ctx!.decodeAudioData(arrayBuffer);

        const source = this.ctx!.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(this.voiceGainNode!);
        source.onended = () => resolve();
        source.start(0);
      } catch (err) {
        console.warn('Direct AudioBuffer playback failed, falling back to Audio element', err);
        const audio = new Audio(audioDataUrl);
        audio.onended = () => resolve();
        audio.onerror = (e) => reject(e);
        audio.play().catch(reject);
      }
    });
  }

  // Guaranteed Working Arabic Web Speech Synthesis fallback
  public async speakArabicWebSpeech(
    text: string, 
    speakerRole: 'narrator' | 'child' | 'elder' = 'narrator'
  ): Promise<{ durationMs: number }> {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        // If Web Speech is completely unsupported, simulate time
        const words = text.split(' ').length;
        const dur = Math.max(3000, words * 450);
        setTimeout(() => resolve({ durationMs: dur }), dur);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA'; // Modern Standard Arabic

      // Customize pitch/rate by role
      if (speakerRole === 'child') {
        utterance.pitch = 1.35; // slightly higher youthful pitch
        utterance.rate = 0.95;
      } else if (speakerRole === 'elder') {
        utterance.pitch = 0.8; // deep mature pitch
        utterance.rate = 0.85;
      } else {
        utterance.pitch = 1.0;
        utterance.rate = 0.9; // clear story cadence
      }

      // Pick Arabic voice if available
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find(v => v.lang.startsWith('ar') || v.lang.includes('Arab'));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      const startTime = Date.now();

      utterance.onend = () => {
        const elapsed = Date.now() - startTime;
        resolve({ durationMs: Math.max(2500, elapsed) });
      };

      utterance.onerror = () => {
        const words = text.split(' ').length;
        resolve({ durationMs: Math.max(3000, words * 450) });
      };

      window.speechSynthesis.speak(utterance);
    });
  }
}

// Convert raw 16-bit PCM buffer to compliant RIFF WAV Blob for browser playback
export function pcmToWavBlob(pcmData: Uint8Array, sampleRate = 24000, numChannels = 1): Blob {
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmData.length;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // RIFF chunk length
  view.setUint32(4, 36 + dataSize, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // format chunk identifier
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (raw PCM)
  view.setUint16(20, 1, true);
  // channel count
  view.setUint16(22, numChannels, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sample rate * block align)
  view.setUint32(28, byteRate, true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, blockAlign, true);
  // bits per sample
  view.setUint16(34, 16, true);
  // data chunk identifier
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, dataSize, true);

  // copy PCM samples
  const wavBytes = new Uint8Array(buffer, 44);
  wavBytes.set(pcmData);

  return new Blob([buffer], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

export const audioSynth = new AudioSynthesizerService();
