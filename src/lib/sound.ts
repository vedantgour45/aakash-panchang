/**
 * SoundManager — all audio is synthesised with the Web Audio API (no asset
 * files). Provides a soft ambient cosmic drone and short interaction chimes.
 * The AudioContext is created lazily and only produces sound after a user
 * gesture (browser autoplay policy), so call resume() from a click/scroll.
 */
type AudioCtor = typeof AudioContext;

class SoundManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: OscillatorNode[] = [];
  private lfo: OscillatorNode | null = null;
  private ambientOn = false;
  private muted = false;

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const Ctor: AudioCtor | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
    if (!Ctor) return null;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  resume() {
    const ctx = this.ensure();
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  }

  setMuted(m: boolean) {
    this.muted = m;
    const ctx = this.ctx;
    const master = this.master;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.linearRampToValueAtTime(m ? 0 : 1, now + 0.4);
    }
  }

  startAmbient() {
    const ctx = this.ensure();
    const master = this.master;
    if (!ctx || !master || this.ambientOn) return;
    this.ambientOn = true;

    const ambient = ctx.createGain();
    ambient.gain.value = 0.0001;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 650;
    ambient.connect(filter);
    filter.connect(master);
    this.ambientGain = ambient;

    // Open fifths in a low register — calm, spacey, non-melodic.
    const freqs = [55, 82.41, 110, 164.81];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (Math.random() - 0.5) * 8;
      const g = ctx.createGain();
      g.gain.value = 0.12 / (i + 1);
      osc.connect(g);
      g.connect(ambient);
      osc.start();
      this.ambientNodes.push(osc);
    });

    // Slow breathing of the whole pad.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain);
    lfoGain.connect(ambient.gain);
    lfo.start();
    this.lfo = lfo;

    const now = ctx.currentTime;
    ambient.gain.setValueAtTime(0.0001, now);
    ambient.gain.linearRampToValueAtTime(0.07, now + 3);
  }

  stopAmbient() {
    const ctx = this.ctx;
    if (!ctx || !this.ambientOn) return;
    const now = ctx.currentTime;
    this.ambientGain?.gain.cancelScheduledValues(now);
    this.ambientGain?.gain.linearRampToValueAtTime(0.0001, now + 1.0);
    const nodes = this.ambientNodes;
    const lfo = this.lfo;
    setTimeout(() => {
      nodes.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } });
      try { lfo?.stop(); } catch { /* already stopped */ }
    }, 1200);
    this.ambientNodes = [];
    this.lfo = null;
    this.ambientGain = null;
    this.ambientOn = false;
  }

  /** Short descending chime — played when a planet is selected. */
  playSelect() {
    const ctx = this.ensure();
    const master = this.master;
    if (!ctx || !master || this.muted) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.55);
  }
}

export const sound = new SoundManager();
