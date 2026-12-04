export type SoundKind =
  | 'whistle'
  | 'bayonet_charge'
  | 'bayonet'
  | 'place'
  | 'remove'
  | 'rifle'
  | 'musket'
  | 'pistol'
  | 'mg'
  | 'artillery_fire'
  | 'tank_fire'
  | 'explosion'
  | 'grenade_throw'
  | 'grenade_explode'
  | 'bomb_drop'
  | 'sword'
  | 'victory';

class BattleSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastPlayed: Record<string, number> = {};
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.noiseBuffer && this.ctx) {
        const len = Math.floor(this.ctx.sampleRate * 1.2);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private canPlay(key: string, minGapMs: number): boolean {
    const now = performance.now();
    const prev = this.lastPlayed[key] ?? 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }

  public play(kind: SoundKind) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    switch (kind) {
      case 'place': {
        if (!this.canPlay('place', 35)) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(360, now + 0.055);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'remove': {
        if (!this.canPlay('remove', 40)) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.07);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
        break;
      }

      case 'whistle': {
        // WWI officer brass trench whistle with pea-trill
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(2550, now);
        osc2.frequency.setValueAtTime(2720, now);

        lfo.frequency.setValueAtTime(26, now);
        lfoGain.gain.setValueAtTime(95, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        lfoGain.connect(osc2.frequency);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
        gain.gain.setValueAtTime(0.085, now + 0.36);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        lfo.start(now);
        osc1.stop(now + 0.58);
        osc2.stop(now + 0.58);
        lfo.stop(now + 0.58);
        break;
      }

      case 'bayonet_charge': {
        // Urgent double-blast charge whistle
        if (!this.canPlay('bayonet_charge', 600)) return;
        for (let b = 0; b < 2; b++) {
          const t0 = now + b * 0.2;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(b === 0 ? 2350 : 2750, t0);
          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(0.08, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.17);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.18);
        }
        break;
      }

      case 'bayonet': {
        // Sharp metallic steel bayonet thrust slash
        if (!this.canPlay('bayonet', 80)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2400, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.09);

        const ping = ctx.createOscillator();
        const pGain = ctx.createGain();
        ping.type = 'sine';
        ping.frequency.setValueAtTime(1450 + Math.random() * 250, now);
        ping.frequency.exponentialRampToValueAtTime(620, now + 0.07);
        pGain.gain.setValueAtTime(0.055, now);
        pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        ping.connect(pGain).connect(ctx.destination);
        ping.start(now);
        ping.stop(now + 0.08);
        break;
      }

      case 'sword': {
        if (!this.canPlay('sword', 70)) return;
        // Quick airy blade whoosh + bright steel saber ring
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1900, now);
        filter.frequency.exponentialRampToValueAtTime(3400, now + 0.075);
        filter.Q.setValueAtTime(1.5, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.085, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.095);

        const ring = ctx.createOscillator();
        const rGain = ctx.createGain();
        ring.type = 'triangle';
        ring.frequency.setValueAtTime(1950 + Math.random() * 250, now);
        ring.frequency.exponentialRampToValueAtTime(1180, now + 0.08);
        rGain.gain.setValueAtTime(0.045, now);
        rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        ring.connect(rGain).connect(ctx.destination);
        ring.start(now);
        ring.stop(now + 0.09);
        break;
      }

      case 'pistol': {
        if (!this.canPlay('pistol', 65)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2200 + Math.random() * 500, now);
        filter.Q.setValueAtTime(1.8, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.085, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.07);
        break;
      }

      case 'rifle': {
        if (!this.canPlay('rifle', 75)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1600 + Math.random() * 500, now);
        filter.Q.setValueAtTime(1.4, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.1);
        break;
      }

      case 'musket': {
        if (!this.canPlay('musket', 95)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1450 + Math.random() * 250, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.19);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.22);

        const thump = ctx.createOscillator();
        const tGain = ctx.createGain();
        thump.type = 'triangle';
        thump.frequency.setValueAtTime(165, now);
        thump.frequency.exponentialRampToValueAtTime(48, now + 0.14);
        tGain.gain.setValueAtTime(0.1, now);
        tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        thump.connect(tGain).connect(ctx.destination);
        thump.start(now);
        thump.stop(now + 0.16);
        break;
      }

      case 'mg': {
        if (!this.canPlay('mg', 55)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150 + Math.random() * 250, now);
        filter.Q.setValueAtTime(2.1, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.065);
        break;
      }

      case 'tank_fire': {
        if (!this.canPlay('tank_fire', 140)) return;
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);
        oscGain.gain.setValueAtTime(0.18, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(oscGain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.27);

        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.12, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        src.connect(filter).connect(nGain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.22);
        break;
      }

      case 'artillery_fire': {
        if (!this.canPlay('artillery_fire', 180)) return;
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.36);
        oscGain.gain.setValueAtTime(0.22, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(oscGain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);

        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.15, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        src.connect(filter).connect(nGain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.34);
        break;
      }

      case 'explosion': {
        if (!this.canPlay('explosion', 140)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, now);
        filter.frequency.exponentialRampToValueAtTime(90, now + 0.48);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.52);
        break;
      }

      case 'grenade_throw': {
        if (!this.canPlay('grenade_throw', 90)) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }

      case 'grenade_explode': {
        if (!this.canPlay('grenade_explode', 100)) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(760, now);
        filter.frequency.exponentialRampToValueAtTime(130, now + 0.28);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.32);
        break;
      }

      case 'bomb_drop': {
        if (!this.canPlay('bomb_drop', 180)) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.28);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.31);
        break;
      }

      case 'victory': {
        const notes = [392, 523.25, 659.25, 783.99];
        notes.forEach((freq, i) => {
          const t = now + i * 0.11;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.45);
        });
        break;
      }
    }
  }
}

export const soundEngine = new BattleSoundEngine();
