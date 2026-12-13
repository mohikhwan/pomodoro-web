import type { AmbientSoundId, ChimeId, TimerMode } from "@/types/pomodoro";

interface ActiveAmbientNodes {
  id: Exclude<AmbientSoundId, "none">;
  source: AudioBufferSourceNode;
  gain: GainNode;
  lfo?: OscillatorNode;
  extraNodes: AudioNode[];
}

/**
 * 100% offline Web Audio API synthesizer for completion chimes
 * and ambient focus soundscapes (zero external audio files).
 */
class OfflineAudioEngine {
  private ctx: AudioContext | null = null;
  private ambient: ActiveAmbientNodes | null = null;
  private noiseBuffers = new Map<string, AudioBuffer>();

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.getContext();
  }

  public playChime(chimeId: ChimeId, volume = 0.7): void {
    const ctx = this.getContext();
    if (!ctx || volume <= 0.001) return;

    const now = ctx.currentTime + 0.02;
    const master = ctx.createGain();
    master.gain.setValueAtTime(Math.min(1, Math.max(0, volume)), now);
    master.connect(ctx.destination);

    switch (chimeId) {
      case "glass": {
        // Crystalline harmonic liquid shimmer
        const notes = [1046.5, 1318.51, 1567.98, 1975.53];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = now + idx * 0.085;
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, start);
          osc.detune.setValueAtTime(idx % 2 === 0 ? 3 : -3, start);

          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(0.18 / (1 + idx * 0.12), start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.85);

          osc.connect(gain);
          gain.connect(master);
          osc.start(start);
          osc.stop(start + 1.9);
        });
        break;
      }

      case "bell": {
        // Pure resonant singing bell with subtle harmonic overtone
        const partials: Array<[number, number, number]> = [
          [587.33, 0.34, 2.4],
          [1174.66, 0.14, 1.8],
          [1619.2, 0.07, 1.35],
        ];
        partials.forEach(([freq, amp, dur]) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(amp, now + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          osc.connect(gain);
          gain.connect(master);
          osc.start(now);
          osc.stop(now + dur + 0.05);
        });
        break;
      }

      case "marimba": {
        // Gentle warm ascending wooden triad
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const start = now + idx * 0.16;
          const osc = ctx.createOscillator();
          const harmonic = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, start);

          harmonic.type = "sine";
          harmonic.frequency.setValueAtTime(freq * 4, start);

          const harmonicGain = ctx.createGain();
          harmonicGain.gain.setValueAtTime(0.06, start);
          harmonicGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);

          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(0.28, start + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.62);

          osc.connect(gain);
          harmonic.connect(harmonicGain);
          harmonicGain.connect(gain);
          gain.connect(master);

          osc.start(start);
          harmonic.start(start);
          osc.stop(start + 0.65);
          harmonic.stop(start + 0.15);
        });
        break;
      }

      case "gong": {
        // Deep calm meditation bowl
        const partials: Array<[number, number, number]> = [
          [220, 0.32, 3.2],
          [330.6, 0.15, 2.7],
          [441.5, 0.08, 2.1],
        ];
        partials.forEach(([freq, amp, dur]) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(amp, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          osc.connect(gain);
          gain.connect(master);
          osc.start(now);
          osc.stop(now + dur + 0.06);
        });
        break;
      }
    }
  }

  /**
   * Soft, non-fatiguing mechanical timepiece pulse with subtle tick/tock timbre.
   */
  public playTick(volume = 0.35, isAccent = false): void {
    const ctx = this.getContext();
    if (!ctx || volume <= 0.001) return;

    const now = ctx.currentTime + 0.005;
    const safeVolume = Math.min(1, Math.max(0, volume));

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    const startFreq = isAccent ? 940 : 760;
    const endFreq = isAccent ? 360 : 290;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.024);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(isAccent ? 1200 : 960, now);
    filter.Q.setValueAtTime(2.4, now);

    const peak = Math.max(0.0002, safeVolume * (isAccent ? 0.24 : 0.19));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.042);
  }

  /**
   * Understated tactile micro-tap for primary timer buttons.
   */
  public playClick(volume = 0.45): void {
    const ctx = this.getContext();
    if (!ctx || volume <= 0.001) return;

    const now = ctx.currentTime + 0.004;
    const safeVolume = Math.min(1, Math.max(0, volume));

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.026);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, now);

    const peak = Math.max(0.0002, safeVolume * 0.26);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.045);
  }

  /**
   * Gentle, mode-distinct Liquid Glass harmonic cue on mode switch.
   */
  public playModeSwitch(mode: TimerMode, volume = 0.45): void {
    const ctx = this.getContext();
    if (!ctx || volume <= 0.001) return;

    const now = ctx.currentTime + 0.006;
    const safeVolume = Math.min(1, Math.max(0, volume));

    const intervals: Record<TimerMode, [number, number]> = {
      focus: [523.25, 659.25], // C5 -> E5 (grounded focus lift)
      shortBreak: [587.33, 783.99], // D5 -> G5 (airy refresh)
      longBreak: [493.88, 392.0], // B4 -> G4 (calm unwind)
    };

    const [firstFreq, secondFreq] = intervals[mode];
    const master = ctx.createGain();
    master.gain.setValueAtTime(safeVolume * 0.22, now);
    master.connect(ctx.destination);

    [firstFreq, secondFreq].forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.85 : 1, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

      osc.connect(gain);
      gain.connect(master);

      osc.start(start);
      osc.stop(start + 0.16);
    });
  }

  private getOrCreateNoiseBuffer(
    ctx: AudioContext,
    type: "brown" | "pink" | "rain"
  ): AudioBuffer {
    const cached = this.noiseBuffers.get(type);
    if (cached && cached.sampleRate === ctx.sampleRate) {
      return cached;
    }

    const durationSeconds = 4;
    const length = ctx.sampleRate * durationSeconds;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);

      if (type === "brown") {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 3.1;
        }
      } else {
        // Paul Kellet pink noise generator (also serves as base for rain)
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
          b6 = white * 0.115926;

          if (type === "rain") {
            // Subtle high-frequency droplet sparkle mixed into pink noise
            const drop = Math.random() < 0.0018 ? (Math.random() * 2 - 1) * 0.35 : 0;
            data[i] = pink * 0.9 + drop;
          } else {
            data[i] = pink;
          }
        }
      }

      // Crossfade edges so the 4-second buffer loops seamlessly with zero clicks
      const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
      }
    }

    this.noiseBuffers.set(type, buffer);
    return buffer;
  }

  public setAmbient(soundId: AmbientSoundId, volume: number): void {
    const safeVolume = Math.min(1, Math.max(0, volume));

    if (soundId === "none") {
      this.stopAmbient();
      return;
    }

    const ctx = this.getContext();
    if (!ctx) return;

    // If same ambient is already active, just smoothly ramp gain
    if (this.ambient && this.ambient.id === soundId) {
      const now = ctx.currentTime;
      this.ambient.gain.gain.cancelScheduledValues(now);
      this.ambient.gain.gain.setTargetAtTime(safeVolume * 0.45, now, 0.12);
      return;
    }

    this.stopAmbient();

    const buffer = this.getOrCreateNoiseBuffer(ctx, soundId);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, safeVolume * 0.45), now + 0.45);

    const extraNodes: AudioNode[] = [];
    let lfo: OscillatorNode | undefined;

    if (soundId === "brown") {
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(340, now);
      lowpass.Q.setValueAtTime(0.7, now);
      source.connect(lowpass);
      lowpass.connect(gain);
      extraNodes.push(lowpass);
    } else if (soundId === "pink") {
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(2200, now);
      source.connect(lowpass);
      lowpass.connect(gain);
      extraNodes.push(lowpass);
    } else if (soundId === "rain") {
      const highpass = ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.setValueAtTime(320, now);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(4200, now);

      // Slow gentle modulation to emulate rain breeze swells
      const modGain = ctx.createGain();
      modGain.gain.setValueAtTime(0.88, now);

      lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.14, now);
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(0.12, now);
      lfo.connect(lfoDepth);
      lfoDepth.connect(modGain.gain);
      lfo.start(now);

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(modGain);
      modGain.connect(gain);
      extraNodes.push(highpass, lowpass, modGain, lfoDepth);
    }

    gain.connect(ctx.destination);
    source.start(now);

    this.ambient = {
      id: soundId,
      source,
      gain,
      lfo,
      extraNodes,
    };
  }

  public stopAmbient(): void {
    const active = this.ambient;
    if (!active || !this.ctx) {
      this.ambient = null;
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.ambient = null;

    try {
      active.gain.gain.cancelScheduledValues(now);
      active.gain.gain.setValueAtTime(Math.max(0.0001, active.gain.gain.value), now);
      active.gain.gain.linearRampToValueAtTime(0.0001, now + 0.25);

      window.setTimeout(() => {
        try {
          active.source.stop();
          active.source.disconnect();
          active.lfo?.stop();
          active.lfo?.disconnect();
          active.extraNodes.forEach((node) => node.disconnect());
          active.gain.disconnect();
        } catch {
          // Already stopped
        }
      }, 300);
    } catch {
      // Ignore cleanup errors
    }
  }
}

export const audioEngine = new OfflineAudioEngine();
