// SIGNO Dynamic Lighting Engine
// Developed by Fahad Mohamed

import type { LightSource, LevelData } from '../engine/Types';

export class LightingEngine {
  lights: LightSource[] = [];
  ambientLight: number = 0.4; // Significantly increased for visibility
  fogColor: string = '#080808'; // Slightly lighter fog
  fogDensity: number = 0.25; // Less dense fog
  lightCanvas: HTMLCanvasElement | null = null;
  lightCtx: CanvasRenderingContext2D | null = null;

  setupForLevel(level: LevelData): void {
    this.lights = [];
    this.fogColor = level.fogColor;
    this.fogDensity = level.fogDensity;

    // Create light overlay canvas
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = 800;
    this.lightCanvas.height = 600;
    this.lightCtx = this.lightCanvas.getContext('2d');

    // Add ambient lights based on level theme
    if (level.theme === 'forest') {
      this.ambientLight = 0.15;
      // Moonlight from above
      this.lights.push({
        x: level.width / 2,
        y: -100,
        radius: 600,
        color: '#c0d0e0',
        intensity: 0.4,
        flicker: false,
        flickerSpeed: 0
      });
      // Fireflies scattered
      for (let i = 0; i < 8; i++) {
        this.lights.push({
          x: 200 + Math.random() * (level.width - 400),
          y: 100 + Math.random() * (level.height - 300),
          radius: 60 + Math.random() * 40,
          color: '#aaff88',
          intensity: 0.3 + Math.random() * 0.2,
          flicker: true,
          flickerSpeed: 2 + Math.random() * 3
        });
      }
    } else if (level.theme === 'industrial') {
      this.ambientLight = 0.12;
      // Harsh overhead lights
      for (let i = 0; i < 6; i++) {
        this.lights.push({
          x: 300 + i * 400,
          y: 50,
          radius: 250,
          color: '#ffddaa',
          intensity: 0.5,
          flicker: Math.random() > 0.5,
          flickerSpeed: 5 + Math.random() * 5
        });
      }
      // Red warning lights
      for (let i = 0; i < 4; i++) {
        this.lights.push({
          x: 500 + i * 600,
          y: 150,
          radius: 80,
          color: '#ff4444',
          intensity: 0.4,
          flicker: true,
          flickerSpeed: 3
        });
      }
    } else if (level.theme === 'cave') {
      this.ambientLight = 0.1;
      // Bioluminescent glows
      for (let i = 0; i < 12; i++) {
        this.lights.push({
          x: 100 + Math.random() * (level.width - 200),
          y: 100 + Math.random() * (level.height - 200),
          radius: 50 + Math.random() * 60,
          color: '#66ccff',
          intensity: 0.3 + Math.random() * 0.2,
          flicker: true,
          flickerSpeed: 1 + Math.random() * 2
        });
      }
      // Crystal light beams
      for (let i = 0; i < 4; i++) {
        this.lights.push({
          x: 400 + i * 500,
          y: 100,
          radius: 150,
          color: '#aaddff',
          intensity: 0.35,
          flicker: true,
          flickerSpeed: 1.5
        });
      }
    } else if (level.theme === 'graveyard') {
      this.ambientLight = 0.12;
      // Moonlight
      this.lights.push({
        x: level.width * 0.7,
        y: -50,
        radius: 500,
        color: '#8899bb',
        intensity: 0.3,
        flicker: false,
        flickerSpeed: 0
      });
      // Ghostly lights
      for (let i = 0; i < 6; i++) {
        this.lights.push({
          x: 200 + Math.random() * (level.width - 400),
          y: 200 + Math.random() * (level.height - 300),
          radius: 40 + Math.random() * 30,
          color: '#88aadd',
          intensity: 0.2 + Math.random() * 0.15,
          flicker: true,
          flickerSpeed: 1 + Math.random()
        });
      }
    } else if (level.theme === 'void') {
      this.ambientLight = 0.08;
      // Single harsh light
      this.lights.push({
        x: level.width / 2,
        y: level.height / 2,
        radius: 800,
        color: '#ffffff',
        intensity: 0.2,
        flicker: true,
        flickerSpeed: 8
      });
    }
  }

  private lightningTimer: number = 0;
  private lightningIntensity: number = 0;

  update(dt: number, _playerPos: { x: number; y: number }): void {
    // Update flickering lights
    const time = performance.now() / 1000;
    for (const light of this.lights) {
      if (light.flicker) {
        const flicker = Math.sin(time * light.flickerSpeed) * 0.1 +
                       Math.sin(time * light.flickerSpeed * 2.3) * 0.05;
        light.intensity = Math.max(0.05, light.intensity + flicker * dt);
      }
    }

    // Lightning logic
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      if (Math.random() < 0.005) { // Occasional flash
        this.lightningIntensity = 0.6;
        this.lightningTimer = 5 + Math.random() * 10;
      }
    }
    this.lightningIntensity *= 0.9; // Decay
    
    // Add lightning to ambient
    this.ambientLight = Math.max(0.08, Math.min(0.6, this.ambientLight + this.lightningIntensity));
    if (this.lightningIntensity < 0.01) this.lightningIntensity = 0;
  }

  render(
    ctx: CanvasRenderingContext2D,
    screenW: number,
    screenH: number,
    camera: { x: number; y: number }
  ): void {
    if (!this.lightCanvas || !this.lightCtx) return;

    // Resize light canvas if needed
    if (this.lightCanvas.width !== screenW || this.lightCanvas.height !== screenH) {
      this.lightCanvas.width = screenW;
      this.lightCanvas.height = screenH;
    }

    const lctx = this.lightCtx;

    // Clear with ambient darkness
    lctx.fillStyle = `rgba(0, 0, 0, ${1 - this.ambientLight})`;
    lctx.fillRect(0, 0, screenW, screenH);

    // Set blend mode to cut out light
    lctx.globalCompositeOperation = 'destination-out';

    // Render each light
    for (const light of this.lights) {
      const screenX = light.x - camera.x + screenW / 2;
      const screenY = light.y - camera.y + screenH / 2;

      // Check if light is on screen
      if (screenX + light.radius < 0 || screenX - light.radius > screenW ||
          screenY + light.radius < 0 || screenY - light.radius > screenH) {
        continue;
      }

      const gradient = lctx.createRadialGradient(
        screenX, screenY, 0,
        screenX, screenY, light.radius
      );

      const alpha = light.intensity;
      gradient.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
      gradient.addColorStop(0.5, `rgba(0, 0, 0, ${alpha * 0.5})`);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      lctx.fillStyle = gradient;
      lctx.beginPath();
      lctx.arc(screenX, screenY, light.radius, 0, Math.PI * 2);
      lctx.fill();
    }

    // Reset blend mode
    lctx.globalCompositeOperation = 'source-over';

    // Draw the lighting overlay
    ctx.save();
    ctx.globalAlpha = 0.8; // Reduced opacity for better visibility
    ctx.drawImage(this.lightCanvas, 0, 0);
    ctx.restore();

    // Add volumetric fog effect
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.12;
    // Layered blur for volumetric feel
    ctx.filter = 'blur(15px) contrast(120%)';
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.filter = 'blur(40px) brightness(150%)';
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.restore();

    // High-end contrast adjustment
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, screenW, screenH);
    ctx.restore();

    // Render colored light tints
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const light of this.lights) {
      const screenX = light.x - camera.x + screenW / 2;
      const screenY = light.y - camera.y + screenH / 2;

      if (screenX + light.radius < 0 || screenX - light.radius > screenW ||
          screenY + light.radius < 0 || screenY - light.radius > screenH) {
        continue;
      }

      const gradient = ctx.createRadialGradient(
        screenX, screenY, 0,
        screenX, screenY, light.radius
      );

      const alpha = light.intensity * 0.3;
      gradient.addColorStop(0, light.color + Math.floor(alpha * 255).toString(16).padStart(2, '0'));
      gradient.addColorStop(1, light.color + '00');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(screenX, screenY, light.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
