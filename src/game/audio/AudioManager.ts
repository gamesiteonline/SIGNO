// SIGNO Audio Manager
// Developed by Fahad Mohamed

import type { AudioState } from '../engine/Types';

export class AudioManager {
  state: AudioState = {
    masterVolume: 0.7,
    musicVolume: 0.5,
    sfxVolume: 0.6,
    muted: false,
  };

  private audioCtx: AudioContext | null = null;
  private bgmOscillator: OscillatorNode | null = null;
  private bgmGain: GainNode | null = null;
  private isPlaying: boolean = false;
  private currentTheme: string = '';

  private initAudio(): void {
    if (!this.audioCtx) {
      this.audioCtx = new AudioContext();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playJump(): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  }

  playLand(): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  }

  playDeath(): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.8);
    gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  }

  playCollect(): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523, ctx.currentTime);
    osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  }

  playSwitch(): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  }

  playDoorOpen(): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.6);
  }

  playLevelComplete(): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.2, ctx.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.5);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.5);
    });
  }

  startAmbient(theme: string): void {
    if (this.state.muted || this.currentTheme === theme) return;
    this.initAudio();
    this.stopAmbient();
    this.currentTheme = theme;

    const ctx = this.audioCtx!;
    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0, ctx.currentTime);
    this.bgmGain.gain.linearRampToValueAtTime(
      this.state.musicVolume * this.state.masterVolume * 0.08,
      ctx.currentTime + 2
    );
    this.bgmGain.connect(ctx.destination);

    if (theme === 'forest') {
      this.playForestAmbient(ctx);
    } else if (theme === 'industrial') {
      this.playIndustrialAmbient(ctx);
    } else if (theme === 'cave') {
      this.playCaveAmbient(ctx);
    } else if (theme === 'graveyard') {
      this.playGraveyardAmbient(ctx);
    } else if (theme === 'void') {
      this.playVoidAmbient(ctx);
    }

    this.isPlaying = true;
  }

  private playForestAmbient(ctx: AudioContext): void {
    // Drone + wind
    const drone = ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.setValueAtTime(55, ctx.currentTime);
    drone.connect(this.bgmGain!);
    drone.start();
    this.bgmOscillator = drone;

    // Wind noise simulation
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(300, ctx.currentTime);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, ctx.currentTime);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.bgmGain!);
    noise.start();
  }

  private playIndustrialAmbient(ctx: AudioContext): void {
    const drone = ctx.createOscillator();
    drone.type = 'sawtooth';
    drone.frequency.setValueAtTime(40, ctx.currentTime);
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(150, ctx.currentTime);
    drone.connect(droneFilter);
    droneFilter.connect(this.bgmGain!);
    drone.start();
    this.bgmOscillator = drone;
  }

  private playCaveAmbient(ctx: AudioContext): void {
    const drone = ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.setValueAtTime(80, ctx.currentTime);
    drone.connect(this.bgmGain!);
    drone.start();
    this.bgmOscillator = drone;

    // Water droplets
    this.scheduleWaterDrops(ctx);
  }

  private scheduleWaterDrops(ctx: AudioContext): void {
    const scheduleNext = () => {
      if (!this.isPlaying) return;
      const delay = 2 + Math.random() * 4;
      setTimeout(() => {
        if (!this.isPlaying || this.state.muted) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800 + Math.random() * 400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(this.state.musicVolume * this.state.masterVolume * 0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.15);
        scheduleNext();
      }, delay * 1000);
    };
    scheduleNext();
  }

  private playGraveyardAmbient(ctx: AudioContext): void {
    const drone = ctx.createOscillator();
    drone.type = 'triangle';
    drone.frequency.setValueAtTime(45, ctx.currentTime);
    drone.connect(this.bgmGain!);
    drone.start();
    this.bgmOscillator = drone;
  }

  private playVoidAmbient(ctx: AudioContext): void {
    const drone = ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.setValueAtTime(30, ctx.currentTime);
    drone.connect(this.bgmGain!);
    drone.start();
    this.bgmOscillator = drone;
  }

  stopAmbient(): void {
    if (this.bgmOscillator) {
      try {
        this.bgmOscillator.stop();
      } catch (e) {}
      this.bgmOscillator = null;
    }
    if (this.bgmGain) {
      try {
        this.bgmGain.gain.linearRampToValueAtTime(0, this.audioCtx!.currentTime + 0.5);
        setTimeout(() => {
          this.bgmGain?.disconnect();
        }, 600);
      } catch (e) {}
    }
    this.isPlaying = false;
    this.currentTheme = '';
  }

  setMuted(muted: boolean): void {
    this.state.muted = muted;
    if (muted) {
      this.stopAmbient();
    }
  }

  setMasterVolume(vol: number): void {
    this.state.masterVolume = vol;
    if (this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(
        this.state.musicVolume * vol * 0.08,
        this.audioCtx!.currentTime
      );
    }
  }

  destroy(): void {
    this.stopAmbient();
    if (this.audioCtx) {
      this.audioCtx.close();
    }
  }
}
