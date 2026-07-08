// SIGNO Particle System
// Developed by Fahad Mohamed

import type { Particle, LevelData, Camera } from '../engine/Types';

export class ParticleSystem {
  particles: Particle[] = [];
  maxParticles: number = 500;

  setupForLevel(level: LevelData): void {
    this.particles = [];
    // Pre-populate with some ambient dust
    for (let i = 0; i < 50; i++) {
      this.emitAmbientDust(level);
    }
  }

  private emitAmbientDust(level: LevelData): void {
    this.emit({
      x: Math.random() * level.width,
      y: Math.random() * level.height,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      life: 5 + Math.random() * 10,
      maxLife: 15,
      size: 0.5 + Math.random() * 1.5,
      color: 'rgba(255, 255, 255, 0.2)',
      alpha: 0.1,
      type: 'dust'
    });
  }

  emit(particle: Particle): void {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    this.particles.push(particle);
  }

  emitBurst(x: number, y: number, count: number, type: Particle['type'], color: string): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 50 + Math.random() * 150;
      this.emit({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 50,
        life: 0.5 + Math.random() * 1.5,
        maxLife: 2,
        size: 1 + Math.random() * 3,
        color,
        alpha: 0.5 + Math.random() * 0.5,
        type
      });
    }
  }

  update(dt: number, level?: LevelData): void {
    // Occasionally emit ambient dust
    if (level && Math.random() < 0.2) {
      this.emitAmbientDust(level);
    }

    // Add Rain (LIMBO Style)
    if (level && (level.theme === 'forest' || level.theme === 'void')) {
      for (let i = 0; i < 3; i++) {
        this.emit({
          x: Math.random() * level.width,
          y: -100,
          vx: -30 - Math.random() * 20,
          vy: 600 + Math.random() * 200,
          life: 2,
          maxLife: 2,
          size: 1,
          color: 'rgba(255, 255, 255, 0.15)',
          alpha: 0.1,
          type: 'rain'
        });
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      // Update position
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Type-specific physics
      switch (p.type) {
        case 'dust':
          p.vx *= 0.95;
          p.vy *= 0.95;
          p.alpha = (p.life / p.maxLife) * 0.5;
          break;

        case 'fog':
          p.vx *= 0.98;
          p.vy *= 0.98;
          p.alpha = (p.life / p.maxLife) * 0.15;
          p.size += dt * 5;
          break;

        case 'spark':
          p.vy += 200 * dt; // Gravity
          p.alpha = p.life / p.maxLife;
          p.size *= 0.99;
          break;

        case 'water':
          p.vy += 300 * dt;
          p.vx *= 0.95;
          p.alpha = (p.life / p.maxLife) * 0.6;
          break;

        case 'firefly':
          p.vx += (Math.random() - 0.5) * 50 * dt;
          p.vy += (Math.random() - 0.5) * 50 * dt;
          p.vx *= 0.95;
          p.vy *= 0.95;
          p.alpha = 0.3 + Math.sin(performance.now() / 200 + p.x) * 0.3;
          break;

        case 'death':
          p.vy += 100 * dt;
          p.vx *= 0.98;
          p.alpha = (p.life / p.maxLife) * 0.8;
          p.size *= 0.995;
          break;

        case 'leaf':
          p.vx += Math.sin(performance.now() / 500 + p.y * 0.01) * 20 * dt;
          p.vy += 50 * dt;
          p.vx *= 0.95;
          p.alpha = (p.life / p.maxLife) * 0.6;
          break;
        case 'rain':
          // Rain falls fast and straight
          break;
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  render(ctx: CanvasRenderingContext2D, _camera: Camera): void {
    ctx.save();

    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;

      switch (p.type) {
        case 'dust':
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'fog':
          const fogGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          fogGrad.addColorStop(0, p.color);
          fogGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = fogGrad;
          ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
          break;

        case 'spark':
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
          ctx.shadowBlur = 0;
          break;

        case 'water':
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'firefly':
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          break;

        case 'death':
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'leaf':
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 0.5, p.vx * 0.1, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 'rain':
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 0.02, p.y + p.vy * 0.02);
          ctx.stroke();
          break;

        default:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
      }
    }

    ctx.restore();
  }
}
