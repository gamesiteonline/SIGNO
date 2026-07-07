// SIGNO Audio Manager
// Developed by Fahad Mohamed
// Updated to use Limbo Soundtrack

import type { AudioState } from '../engine/Types';

export class AudioManager {
  state: AudioState = {
    masterVolume: 0.7,
    musicVolume: 0.5,
    sfxVolume: 0.6,
    muted: false,
  };

  private audioCtx: AudioContext | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmGain: GainNode | null = null;
  private isPlaying: boolean = false;
  private currentTheme: string = '';
  private audioBuffers: Map<string, AudioBuffer> = new Map();

  constructor() {
    // Don't initialize in constructor to avoid browser blocking
  }

  private initAudio(): void {
    if (!this.audioCtx) {
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  private async loadAudio(url: string): Promise<AudioBuffer> {
    if (this.audioBuffers.has(url)) {
      return this.audioBuffers.get(url)!;
    }
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await this.audioCtx!.decodeAudioData(arrayBuffer);
    this.audioBuffers.set(url, audioBuffer);
    return audioBuffer;
  }

  private async playSound(url: string, volumeScale: number = 1.0): Promise<void> {
    if (this.state.muted) return;
    this.initAudio();
    try {
      const buffer = await this.loadAudio(url);
      const source = this.audioCtx!.createBufferSource();
      source.buffer = buffer;
      const gainNode = this.audioCtx!.createGain();
      gainNode.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * volumeScale, this.audioCtx!.currentTime);
      source.connect(gainNode);
      gainNode.connect(this.audioCtx!.destination);
      source.start();
    } catch (e) {
      console.error('Error playing sound:', e);
    }
  }

  playJump(): void {
    // Keep procedural jump for immediate feedback or use a short clip if available
    // For now, let's keep the procedural SFX as they are snappy, or I could use a Limbo sound
    this.playSoundProcedural('jump');
  }

  playLand(): void {
    this.playSoundProcedural('land');
  }

  playDeath(): void {
    this.playSound('/audio/death.mp3', 0.8);
  }

  playCollect(): void {
    this.playSoundProcedural('collect');
  }

  playSwitch(): void {
    this.playSoundProcedural('switch');
  }

  playDoorOpen(): void {
    this.playSoundProcedural('door');
  }

  playLevelComplete(): void {
    this.playSoundProcedural('complete');
  }

  private playSoundProcedural(type: string): void {
    if (this.state.muted) return;
    this.initAudio();
    const ctx = this.audioCtx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'jump') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'land') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'collect') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } else if (type === 'switch') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'door') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(100, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.6);
    } else if (type === 'complete') {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.setValueAtTime(this.state.sfxVolume * this.state.masterVolume * 0.2, ctx.currentTime + i * 0.15);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.5);
        o.start(ctx.currentTime + i * 0.15);
        o.stop(ctx.currentTime + i * 0.15 + 0.5);
      });
    }
  }

  async startAmbient(theme: string): Promise<void> {
    if (this.state.muted || this.currentTheme === theme) return;
    this.initAudio();
    this.stopAmbient();
    this.currentTheme = theme;
    this.isPlaying = true;

    let audioUrl = '/audio/title.mp3';
    if (theme === 'forest') audioUrl = '/audio/forest.mp3';
    else if (theme === 'cave') audioUrl = '/audio/cave.mp3';
    else if (theme === 'industrial' || theme === 'factory') audioUrl = '/audio/factory.mp3';
    else if (theme === 'graveyard' || theme === 'void') audioUrl = '/audio/forest.mp3';

    try {
      const buffer = await this.loadAudio(audioUrl);
      const ctx = this.audioCtx!;
      this.bgmSource = ctx.createBufferSource();
      this.bgmSource.buffer = buffer;
      this.bgmSource.loop = true;

      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0, ctx.currentTime);
      this.bgmGain.gain.linearRampToValueAtTime(
        this.state.musicVolume * this.state.masterVolume * 0.5,
        ctx.currentTime + 2
      );

      this.bgmSource.connect(this.bgmGain);
      this.bgmGain.connect(ctx.destination);
      this.bgmSource.start();
    } catch (e) {
      console.error('Error playing ambient:', e);
    }
  }

  stopAmbient(): void {
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
        this.bgmSource.disconnect();
      } catch (e) {}
      this.bgmSource = null;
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
        this.state.musicVolume * vol * 0.5,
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
