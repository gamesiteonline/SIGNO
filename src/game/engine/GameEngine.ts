// SIGNO Main Game Engine
// Developed by Fahad Mohamed

import type {
  Camera, LevelData, Platform, Hazard, PuzzleElement,
  Collectible, GameState, InputState,
} from './Types';
import { Physics } from './Physics';
import { Player } from '../entities/Player';
import { ParticleSystem } from '../effects/ParticleSystem';
import { LightingEngine } from '../effects/Lighting';

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number = 0;
  height: number = 0;

  camera: Camera = {
    x: 0, y: 0, targetX: 0, targetY: 0,
    zoom: 1, shakeIntensity: 0, shakeDecay: 0.9
  };

  state: GameState = {
    screen: 'title',
    currentLevel: 0,
    deaths: 0,
    collectiblesFound: 0,
    totalCollectibles: 0,
    timeElapsed: 0,
    secretsFound: 0,
  };

  input: InputState = {
    left: false, right: false, up: false, down: false,
    jump: false, action: false, pause: false,
  };

  player!: Player;
  platforms: Platform[] = [];
  hazards: Hazard[] = [];
  puzzles: PuzzleElement[] = [];
  collectibles: Collectible[] = [];
  particles: ParticleSystem;
  lighting: LightingEngine;

  currentLevelData: LevelData | null = null;
  bgImages: Map<string, HTMLImageElement> = new Map();
  playerImage: HTMLImageElement | null = null;

  animFrameId: number = 0;
  lastTime: number = 0;
  running: boolean = false;
  levelTransitionTimer: number = 0;
  deathTimer: number = 0;

  onStateChange?: (state: GameState) => void;
  onDeath?: () => void;
  onCollectible?: (type: string) => void;

  filmGrainCanvas: HTMLCanvasElement | null = null;
  filmGrainCtx: CanvasRenderingContext2D | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.particles = new ParticleSystem();
    this.lighting = new LightingEngine();
    this.resize();
    this.setupFilmGrain();
  }

  setupFilmGrain(): void {
    this.filmGrainCanvas = document.createElement('canvas');
    this.filmGrainCanvas.width = 256;
    this.filmGrainCanvas.height = 256;
    this.filmGrainCtx = this.filmGrainCanvas.getContext('2d');
    this.generateFilmGrain();
  }

  generateFilmGrain(): void {
    if (!this.filmGrainCtx) return;
    const imgData = this.filmGrainCtx.createImageData(256, 256);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = Math.random() * 40;
      imgData.data[i] = v;
      imgData.data[i + 1] = v;
      imgData.data[i + 2] = v;
      imgData.data[i + 3] = 15;
    }
    this.filmGrainCtx.putImageData(imgData, 0, 0);
  }

  resize(): void {
    const parent = this.canvas.parentElement;
    if (parent) {
      this.width = parent.clientWidth;
      this.height = parent.clientHeight;
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }
  }

  async loadLevel(levelData: LevelData): Promise<void> {
    this.currentLevelData = levelData;
    this.state.currentLevel = levelData.id;
    this.state.totalCollectibles = levelData.collectibles.length;

    // Load background
    if (!this.bgImages.has(levelData.background)) {
      await this.loadImage(levelData.background);
    }

    // Load parallax layers
    for (const layer of levelData.parallaxLayers) {
      if (!this.bgImages.has(layer.image)) {
        await this.loadImage(layer.image);
      }
    }

    // Setup player
    this.player = new Player(levelData.playerStart.x, levelData.playerStart.y);
    // For Limbo style, we prefer the procedural silhouette with glowing eyes for better control
    // But we still load the image as a reference if needed
    if (!this.playerImage) {
      this.playerImage = await this.loadImageToElement('/assets/player-idle.png');
    }
    // Commenting out image set to use procedural silhouette which matches the Limbo vibe better
    // this.player.setImage(this.playerImage);

    // Setup entities
    this.platforms = levelData.platforms.map(p => ({ ...p }));
    this.hazards = levelData.hazards.map(h => ({ ...h }));
    this.puzzles = levelData.puzzles.map(p => ({ ...p }));
    this.collectibles = levelData.collectibles.map(c => ({ ...c }));

    // Setup camera
    this.camera.x = levelData.playerStart.x;
    this.camera.y = levelData.playerStart.y;
    this.camera.targetX = levelData.playerStart.x;
    this.camera.targetY = levelData.playerStart.y;

    // Setup effects
    this.lighting.setupForLevel(levelData);
    this.particles.setupForLevel(levelData);

    // Reset timers
    this.deathTimer = 0;
    this.levelTransitionTimer = 0;
  }

  loadImage(src: string): Promise<void> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.bgImages.set(src, img);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = src;
    });
  }

  loadImageToElement(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(img);
      img.src = src;
    });
  }

  start(): void {
    this.running = true;
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  stop(): void {
    this.running = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
  }

  gameLoop = (time: number): void => {
    if (!this.running) return;

    const dt = Math.min((time - this.lastTime) / 1000, 0.05); // Cap delta time
    this.lastTime = time;

    if (this.state.screen === 'playing') {
      this.update(dt);
    }

    this.render();
    this.animFrameId = requestAnimationFrame(this.gameLoop);
  };

  update(dt: number): void {
    this.state.timeElapsed += dt;

    // Update player
    this.player.update(dt, this.input, this.platforms, this.puzzles);

    // Update movable platforms
    this.updateMovablePlatforms(dt);

    // Check hazard collisions
    this.checkHazardCollisions();

    // Check collectible collisions
    this.checkCollectibleCollisions();

    // Check puzzle interactions
    this.updatePuzzles(dt);

    // Check exit
    this.checkExit();

    // Update camera
    this.updateCamera(dt);

    // Update particles
    this.particles.update(dt);

    // Update lighting
    this.lighting.update(dt, this.player.pos);

    // Check death
    if (this.player.isDead) {
      this.deathTimer += dt;
      if (this.deathTimer > 1.5) {
        this.respawn();
      }
    }

    // Spawn ambient particles
    if (Math.random() < 0.05) {
      this.spawnAmbientParticle();
    }
  }

  updateMovablePlatforms(dt: number): void {
    const time = performance.now() / 1000;
    for (const platform of this.platforms) {
      if (platform.type === 'movable' && platform.moveAxis && platform.moveSpeed && platform.moveRange !== undefined) {
        const offset = platform.moveOffset || 0;
        const range = platform.moveRange;
        const speed = platform.moveSpeed;

        if (platform.moveAxis === 'x') {
          platform.x = (platform.originalX || platform.x) + Math.sin(time * speed + offset) * range;
        } else {
          platform.y = (platform.originalY || platform.y) + Math.sin(time * speed + offset) * range;
        }
      }

      if (platform.type === 'crumbling' && platform.crumbling) {
        platform.crumbleTimer = (platform.crumbleTimer || 0) - dt;
        if (platform.crumbleTimer! <= 0) {
          // Reset after some time
          setTimeout(() => {
            platform.crumbling = false;
            platform.crumbleTimer = 0;
          }, 3000);
        }
      }
    }
  }

  checkHazardCollisions(): void {
    if (this.player.isDead) return;

    const playerRect = this.player.getCollisionRect();
    for (const hazard of this.hazards) {
      if (!hazard.active) continue;

      // Check cycle timing for pulsing hazards
      if (hazard.cycleTime) {
        const cycle = (performance.now() / 1000 + (hazard.cycleOffset || 0)) % hazard.cycleTime;
        const active = cycle < hazard.cycleTime * 0.6;
        if (!active) continue;
      }

      const hazardRect = { x: hazard.x, y: hazard.y, w: hazard.w, h: hazard.h };
      if (Physics.checkRectCollision(playerRect, hazardRect)) {
        this.killPlayer();
        return;
      }
    }

    // Check falling out of world
    if (this.currentLevelData && this.player.pos.y > this.currentLevelData.height + 200) {
      this.killPlayer();
    }
  }

  checkCollectibleCollisions(): void {
    for (const collectible of this.collectibles) {
      if (collectible.collected) continue;

      const dist = Physics.distance(this.player.pos, { x: collectible.x, y: collectible.y });
      if (dist < 40) {
        collectible.collected = true;
        this.state.collectiblesFound++;
        this.onCollectible?.(collectible.type);

        // Spawn collection particles
        for (let i = 0; i < 12; i++) {
          const angle = (Math.PI * 2 * i) / 12;
          this.particles.emit({
            x: collectible.x, y: collectible.y,
            vx: Math.cos(angle) * 80, vy: Math.sin(angle) * 80 - 40,
            life: 1.2, maxLife: 1.2,
            size: 3, color: '#ffffff', alpha: 1,
            type: 'spark'
          });
        }
      }
    }
  }

  updatePuzzles(dt: number): void {
    for (const puzzle of this.puzzles) {
      if (puzzle.type === 'box') {
        // Check if player is pushing box
        if (puzzle.beingPushed && puzzle.pushDirection) {
          puzzle.x += puzzle.pushDirection * 100 * dt;

          // Apply gravity to box
          let onGround = false;
          for (const platform of this.platforms) {
            if (Physics.checkRectCollision(
              { x: puzzle.x, y: puzzle.y, w: puzzle.w, h: puzzle.h },
              { x: platform.x, y: platform.y, w: platform.w, h: platform.h }
            )) {
              if (puzzle.y + puzzle.h > platform.y && puzzle.y < platform.y) {
                puzzle.y = platform.y - puzzle.h;
                onGround = true;
              }
            }
          }

          if (!onGround) {
            puzzle.y += 600 * dt;
          }
        }

        // Check if box is on switch
        for (const other of this.puzzles) {
          if (other.type === 'switch' && !other.activated) {
            if (Physics.checkRectCollision(
              { x: puzzle.x, y: puzzle.y, w: puzzle.w, h: puzzle.h },
              { x: other.x, y: other.y, w: other.w, h: other.h }
            )) {
              other.activated = true;
              this.activateTarget(other.targetId);
            }
          }
        }
      }

      if (puzzle.type === 'switch') {
        // Check player standing on switch
        if (!puzzle.activated) {
          if (Physics.checkRectCollision(
            this.player.getCollisionRect(),
            { x: puzzle.x, y: puzzle.y, w: puzzle.w, h: puzzle.h }
          )) {
            puzzle.activated = true;
            this.activateTarget(puzzle.targetId);
          }
        }
      }

      if (puzzle.type === 'lever') {
        // Proximity check for lever interaction
        const dist = Physics.distance(this.player.pos, {
          x: puzzle.x + puzzle.w / 2,
          y: puzzle.y + puzzle.h / 2
        });
        if (dist < 50 && this.input.action && !puzzle.activated) {
          puzzle.activated = true;
          this.activateTarget(puzzle.targetId);
        }
      }
    }
  }

  activateTarget(targetId?: string): void {
    if (!targetId) return;

    // Activate connected doors/platforms
    for (const puzzle of this.puzzles) {
      if (puzzle.id === targetId) {
        if (puzzle.type === 'door') {
          puzzle.activated = true;
          // Open door animation particles
          for (let i = 0; i < 20; i++) {
            this.particles.emit({
              x: puzzle.x + puzzle.w / 2 + (Math.random() - 0.5) * puzzle.w,
              y: puzzle.y + puzzle.h / 2,
              vx: (Math.random() - 0.5) * 60,
              vy: -Math.random() * 80 - 20,
              life: 1.5, maxLife: 1.5,
              size: 2 + Math.random() * 3,
              color: '#aaddff', alpha: 0.8,
              type: 'spark'
            });
          }
        }
        if (puzzle.type === 'platform') {
          puzzle.activated = true;
        }
      }
    }

    // Remove door collision
    this.platforms = this.platforms.filter(p => p.id !== targetId);
  }

  checkExit(): void {
    if (!this.currentLevelData) return;

    const exit = this.currentLevelData.exitDoor;
    const dist = Physics.distance(this.player.pos, exit);
    if (dist < 60) {
      this.state.screen = 'level-complete';
      this.onStateChange?.(this.state);
    }
  }

  killPlayer(): void {
    if (this.player.isDead) return;
    this.player.die();
    this.state.deaths++;
    this.camera.shakeIntensity = 15;

    // Death particles
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 150;
      this.particles.emit({
        x: this.player.pos.x, y: this.player.pos.y - 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 100,
        life: 1.5, maxLife: 1.5,
        size: 2 + Math.random() * 4,
        color: '#ffffff', alpha: 1,
        type: 'death'
      });
    }

    this.onDeath?.();
  }

  respawn(): void {
    if (!this.currentLevelData) return;
    this.player.respawn(this.currentLevelData.playerStart.x, this.currentLevelData.playerStart.y);
    this.deathTimer = 0;
    this.camera.x = this.currentLevelData.playerStart.x;
    this.camera.y = this.currentLevelData.playerStart.y;
    this.camera.targetX = this.currentLevelData.playerStart.x;
    this.camera.targetY = this.currentLevelData.playerStart.y;
  }

  updateCamera(dt: number): void {
    // Camera follows player with smooth lerp
    this.camera.targetX = this.player.pos.x;
    this.camera.targetY = this.player.pos.y - 100;

    // Smooth camera movement
    const lerpFactor = 1 - Math.pow(0.01, dt);
    this.camera.x = Physics.lerp(this.camera.x, this.camera.targetX, lerpFactor);
    this.camera.y = Physics.lerp(this.camera.y, this.camera.targetY, lerpFactor);

    // Apply screen shake
    if (this.camera.shakeIntensity > 0.1) {
      this.camera.x += (Math.random() - 0.5) * this.camera.shakeIntensity * 2;
      this.camera.y += (Math.random() - 0.5) * this.camera.shakeIntensity * 2;
      this.camera.shakeIntensity *= this.camera.shakeDecay;
    }

    // Clamp camera to level bounds
    if (this.currentLevelData) {
      const halfW = this.width / 2;
      const halfH = this.height / 2;
      this.camera.x = Physics.clamp(this.camera.x, halfW, this.currentLevelData.width - halfW);
      this.camera.y = Physics.clamp(this.camera.y, halfH, this.currentLevelData.height - halfH);
    }
  }

  spawnAmbientParticle(): void {
    if (!this.currentLevelData) return;

    const type = this.currentLevelData.ambientParticles;
    const cameraLeft = this.camera.x - this.width / 2;
    const cameraRight = this.camera.x + this.width / 2;
    const cameraTop = this.camera.y - this.height / 2;
    const cameraBottom = this.camera.y + this.height / 2;

    const x = cameraLeft + Math.random() * (cameraRight - cameraLeft);
    const y = cameraTop + Math.random() * (cameraBottom - cameraTop);

    if (type === 'fog') {
      this.particles.emit({
        x, y,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 10,
        life: 4 + Math.random() * 4,
        maxLife: 8,
        size: 20 + Math.random() * 40,
        color: '#888888',
        alpha: 0.1 + Math.random() * 0.1,
        type: 'fog'
      });
    } else if (type === 'dust') {
      this.particles.emit({
        x, y,
        vx: (Math.random() - 0.5) * 15,
        vy: Math.random() * -10,
        life: 2 + Math.random() * 2,
        maxLife: 4,
        size: 1 + Math.random() * 2,
        color: '#aaaaaa',
        alpha: 0.3 + Math.random() * 0.3,
        type: 'dust'
      });
    } else if (type === 'firefly') {
      this.particles.emit({
        x, y,
        vx: (Math.random() - 0.5) * 30,
        vy: (Math.random() - 0.5) * 30,
        life: 3 + Math.random() * 3,
        maxLife: 6,
        size: 2 + Math.random() * 3,
        color: '#aaff88',
        alpha: 0.4 + Math.random() * 0.4,
        type: 'firefly'
      });
    } else if (type === 'spark') {
      this.particles.emit({
        x, y,
        vx: (Math.random() - 0.5) * 20,
        vy: -20 - Math.random() * 30,
        life: 1 + Math.random() * 2,
        maxLife: 3,
        size: 1 + Math.random() * 2,
        color: '#ffaa44',
        alpha: 0.5 + Math.random() * 0.5,
        type: 'spark'
      });
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Clear
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);

    if (this.state.screen === 'title') {
      this.renderTitleScreen();
      return;
    }

    if (!this.currentLevelData) return;

    ctx.save();

    // Apply camera transform
    const camX = this.camera.x;
    const camY = this.camera.y;
    ctx.translate(w / 2 - camX, h / 2 - camY);

    // Render parallax backgrounds
    this.renderParallax(ctx, camX, camY, w, h);

    // Render main background
    this.renderBackground(ctx, camX, camY, w, h);

    // Render platforms
    this.renderPlatforms(ctx);

    // Render puzzles
    this.renderPuzzles(ctx);

    // Render hazards
    this.renderHazards(ctx);

    // Render collectibles
    this.renderCollectibles(ctx);

    // Render exit
    this.renderExit(ctx);

    // Render player
    if (!this.player.isDead || this.deathTimer < 0.5) {
      this.player.render(ctx, this.camera);
    }

    // Render particles
    this.particles.render(ctx, this.camera);

    ctx.restore();

    // Render lighting overlay
    this.lighting.render(ctx, w, h, this.camera);

    // Render vignette
    this.renderVignette(ctx, w, h);

    // Render film grain
    this.renderFilmGrain(ctx, w, h);

    // Render HUD
    this.renderHUD(ctx, w, h);
  }

  renderParallax(ctx: CanvasRenderingContext2D, camX: number, camY: number, w: number, h: number): void {
    if (!this.currentLevelData) return;

    for (const layer of this.currentLevelData.parallaxLayers) {
      const img = this.bgImages.get(layer.image);
      if (!img) continue;

      const parallaxX = camX * layer.speed;
      const parallaxY = camY * layer.speed * 0.3;

      ctx.globalAlpha = layer.opacity;

      // Tile the image to cover the view
      const imgW = img.width || w;
      const imgH = img.height || h;
      const startX = Math.floor((camX - w / 2 - parallaxX) / imgW) * imgW + parallaxX;
      const startY = Math.floor((camY - h / 2 - parallaxY) / imgH) * imgH + parallaxY;

      for (let x = startX; x < camX + w / 2 + imgW; x += imgW) {
        for (let y = startY; y < camY + h / 2 + imgH; y += imgH) {
          ctx.drawImage(img, x - imgW / 2, y - imgH / 2, imgW, imgH);
        }
      }

      ctx.globalAlpha = 1;
    }
  }

  renderBackground(ctx: CanvasRenderingContext2D, camX: number, camY: number, w: number, h: number): void {
    if (!this.currentLevelData) return;

    const img = this.bgImages.get(this.currentLevelData.background);
    if (img) {
      // Calculate which portion of the background to show
      const levelW = this.currentLevelData.width;
      const levelH = this.currentLevelData.height;
      const scrollX = (camX / levelW) * (img.width - w);
      const scrollY = (camY / levelH) * (img.height - h);

      ctx.drawImage(
        img,
        Math.max(0, scrollX), Math.max(0, scrollY),
        Math.min(img.width, w), Math.min(img.height, h),
        camX - w / 2, camY - h / 2,
        w, h
      );
    }
  }

  renderPlatforms(ctx: CanvasRenderingContext2D): void {
    for (const platform of this.platforms) {
      if (platform.crumbling && platform.crumbleTimer! < 0) continue;

      ctx.fillStyle = '#0a0a0a';

      if (platform.type === 'solid') {
        ctx.fillStyle = '#080808';
        // Add subtle edge highlight
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(platform.x, platform.y, platform.w, 2);
        ctx.fillRect(platform.x, platform.y, 2, platform.h);
      } else if (platform.type === 'one-way') {
        ctx.fillStyle = '#0c0c0c';
        ctx.fillRect(platform.x, platform.y, platform.w, 4);
        // Dotted pattern
        ctx.fillStyle = '#222';
        for (let i = 0; i < platform.w; i += 8) {
          ctx.fillRect(platform.x + i, platform.y + 1, 4, 2);
        }
      } else if (platform.type === 'movable') {
        ctx.fillStyle = '#111';
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        // Gear-like pattern
        ctx.fillStyle = '#2a2a2a';
        const gearSize = 8;
        for (let i = 0; i < platform.w; i += gearSize * 2) {
          ctx.fillRect(platform.x + i, platform.y, gearSize, 3);
          ctx.fillRect(platform.x + i, platform.y + platform.h - 3, gearSize, 3);
        }
      } else if (platform.type === 'crumbling') {
        const shake = platform.crumbling ? (Math.random() - 0.5) * 3 : 0;
        ctx.fillStyle = platform.crumbling ? '#1a1510' : '#0e0e0e';
        ctx.fillRect(platform.x + shake, platform.y + shake, platform.w, platform.h);

        // Crack patterns
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(platform.x + platform.w * 0.3, platform.y);
        ctx.lineTo(platform.x + platform.w * 0.5, platform.y + platform.h * 0.6);
        ctx.lineTo(platform.x + platform.w * 0.7, platform.y + platform.h);
        ctx.stroke();
      }
    }
  }

  renderPuzzles(ctx: CanvasRenderingContext2D): void {
    for (const puzzle of this.puzzles) {
      if (puzzle.type === 'box') {
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(puzzle.x, puzzle.y, puzzle.w, puzzle.h);
        // Cross pattern
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(puzzle.x + 4, puzzle.y + 4);
        ctx.lineTo(puzzle.x + puzzle.w - 4, puzzle.y + puzzle.h - 4);
        ctx.moveTo(puzzle.x + puzzle.w - 4, puzzle.y + 4);
        ctx.lineTo(puzzle.x + 4, puzzle.y + puzzle.h - 4);
        ctx.stroke();
      } else if (puzzle.type === 'switch') {
        ctx.fillStyle = puzzle.activated ? '#2a3a2a' : '#1a1a1a';
        ctx.fillRect(puzzle.x, puzzle.y, puzzle.w, puzzle.h);
        // Button
        ctx.fillStyle = puzzle.activated ? '#55aa55' : '#444';
        ctx.fillRect(puzzle.x + puzzle.w * 0.2, puzzle.y + 2, puzzle.w * 0.6, 4);
      } else if (puzzle.type === 'lever') {
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(puzzle.x, puzzle.y, puzzle.w, puzzle.h);
        // Lever arm
        ctx.strokeStyle = puzzle.activated ? '#55aa55' : '#888';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(puzzle.x + puzzle.w / 2, puzzle.y + puzzle.h);
        const angle = puzzle.activated ? -Math.PI * 0.7 : -Math.PI * 0.3;
        ctx.lineTo(
          puzzle.x + puzzle.w / 2 + Math.cos(angle) * 25,
          puzzle.y + puzzle.h + Math.sin(angle) * 25
        );
        ctx.stroke();
      } else if (puzzle.type === 'door') {
        if (!puzzle.activated) {
          ctx.fillStyle = '#0a0a0a';
          ctx.fillRect(puzzle.x, puzzle.y, puzzle.w, puzzle.h);
          // Bars pattern
          ctx.fillStyle = '#222';
          for (let i = 0; i < puzzle.w; i += 12) {
            ctx.fillRect(puzzle.x + i, puzzle.y, 4, puzzle.h);
          }
        }
      }
    }
  }

  renderHazards(ctx: CanvasRenderingContext2D): void {
    const time = performance.now() / 1000;

    for (const hazard of this.hazards) {
      if (!hazard.active) continue;

      // Check cycle timing
      if (hazard.cycleTime) {
        const cycle = (time + (hazard.cycleOffset || 0)) % hazard.cycleTime;
        if (cycle > hazard.cycleTime * 0.6) {
          // Inactive phase - render dimmed
          ctx.globalAlpha = 0.2;
        }
      }

      if (hazard.type === 'spikes') {
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        const spikeCount = Math.floor(hazard.w / 12);
        for (let i = 0; i < spikeCount; i++) {
          const sx = hazard.x + i * 12;
          ctx.moveTo(sx, hazard.y + hazard.h);
          ctx.lineTo(sx + 6, hazard.y);
          ctx.lineTo(sx + 12, hazard.y + hazard.h);
        }
        ctx.fill();
        // Sharp tips highlight
        ctx.fillStyle = '#444';
        for (let i = 0; i < spikeCount; i++) {
          ctx.beginPath();
          ctx.arc(hazard.x + i * 12 + 6, hazard.y + 3, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (hazard.type === 'saw') {
        ctx.save();
        ctx.translate(hazard.x + hazard.w / 2, hazard.y + hazard.h / 2);
        ctx.rotate(time * 5);
        ctx.fillStyle = '#2a2a2a';
        // Saw blade
        const teeth = 8;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const angle = (Math.PI * 2 * i) / (teeth * 2);
          const r = i % 2 === 0 ? hazard.w / 2 : hazard.w / 3;
          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        // Center
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (hazard.type === 'water') {
        ctx.fillStyle = 'rgba(10, 20, 30, 0.7)';
        ctx.fillRect(hazard.x, hazard.y, hazard.w, hazard.h);
        // Surface ripples
        ctx.strokeStyle = 'rgba(40, 60, 80, 0.5)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          const waveY = hazard.y + Math.sin(time * 2 + i) * 3;
          ctx.beginPath();
          ctx.moveTo(hazard.x, waveY);
          for (let x = 0; x < hazard.w; x += 10) {
            ctx.lineTo(hazard.x + x, waveY + Math.sin(x * 0.1 + time * 3) * 2);
          }
          ctx.stroke();
        }
      } else if (hazard.type === 'crusher') {
        const cycle = (time + (hazard.cycleOffset || 0)) % 3;
        const crushY = cycle < 1 ? hazard.y : hazard.y + Math.sin(cycle * Math.PI) * 60;
        ctx.fillStyle = '#151515';
        ctx.fillRect(hazard.x, crushY, hazard.w, hazard.h);
        // Warning stripes
        ctx.fillStyle = '#332';
        for (let i = 0; i < hazard.w; i += 10) {
          ctx.fillRect(hazard.x + i, crushY, 5, 4);
        }
      } else if (hazard.type === 'laser') {
        const cycle = (time + (hazard.cycleOffset || 0)) % 2;
        const active = cycle < 1.2;
        if (active) {
          ctx.fillStyle = 'rgba(200, 50, 50, 0.8)';
          ctx.fillRect(hazard.x, hazard.y, hazard.w, 3);
          // Glow
          ctx.fillStyle = 'rgba(255, 80, 80, 0.3)';
          ctx.fillRect(hazard.x, hazard.y - 3, hazard.w, 9);
        }
        // Emitter
        ctx.fillStyle = active ? '#aa3333' : '#333';
        ctx.fillRect(hazard.x - 4, hazard.y - 6, 8, 12);
        ctx.fillRect(hazard.x + hazard.w - 4, hazard.y - 6, 8, 12);
      } else if (hazard.type === 'electro') {
        ctx.fillStyle = '#0a0a15';
        ctx.fillRect(hazard.x, hazard.y, hazard.w, hazard.h);
        // Electricity arcs
        if (Math.random() > 0.3) {
          ctx.strokeStyle = 'rgba(100, 150, 255, 0.8)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(hazard.x, hazard.y + hazard.h / 2);
          for (let x = 0; x < hazard.w; x += 10) {
            ctx.lineTo(
              hazard.x + x,
              hazard.y + hazard.h / 2 + (Math.random() - 0.5) * 15
            );
          }
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
    }
  }

  renderCollectibles(ctx: CanvasRenderingContext2D): void {
    const time = performance.now() / 1000;

    for (const collectible of this.collectibles) {
      if (collectible.collected) continue;

      const bobY = Math.sin(time * 2 + collectible.x) * 5;

      if (collectible.type === 'firefly') {
        const glow = 0.5 + Math.sin(time * 3) * 0.3;
        ctx.fillStyle = `rgba(180, 255, 120, ${glow})`;
        ctx.beginPath();
        ctx.arc(collectible.x, collectible.y + bobY, 4, 0, Math.PI * 2);
        ctx.fill();
        // Glow halo
        const gradient = ctx.createRadialGradient(
          collectible.x, collectible.y + bobY, 0,
          collectible.x, collectible.y + bobY, 15
        );
        gradient.addColorStop(0, `rgba(180, 255, 120, ${glow * 0.3})`);
        gradient.addColorStop(1, 'rgba(180, 255, 120, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(collectible.x, collectible.y + bobY, 15, 0, Math.PI * 2);
        ctx.fill();
      } else if (collectible.type === 'signo-rune') {
        const glow = 0.6 + Math.sin(time * 2) * 0.2;
        ctx.fillStyle = `rgba(200, 200, 255, ${glow})`;
        // Diamond shape
        ctx.beginPath();
        ctx.moveTo(collectible.x, collectible.y + bobY - 10);
        ctx.lineTo(collectible.x + 7, collectible.y + bobY);
        ctx.lineTo(collectible.x, collectible.y + bobY + 10);
        ctx.lineTo(collectible.x - 7, collectible.y + bobY);
        ctx.closePath();
        ctx.fill();
        // Inner glow
        ctx.fillStyle = `rgba(255, 255, 255, ${glow * 0.8})`;
        ctx.beginPath();
        ctx.arc(collectible.x, collectible.y + bobY, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (collectible.type === 'secret') {
        const glow = 0.3 + Math.sin(time * 4) * 0.2;
        ctx.fillStyle = `rgba(255, 200, 100, ${glow})`;
        ctx.beginPath();
        ctx.arc(collectible.x, collectible.y + bobY, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  renderExit(ctx: CanvasRenderingContext2D): void {
    if (!this.currentLevelData) return;
    const exit = this.currentLevelData.exitDoor;
    const time = performance.now() / 1000;

    // Portal effect
    const pulse = 0.7 + Math.sin(time * 2) * 0.3;
    const gradient = ctx.createRadialGradient(exit.x, exit.y - 30, 0, exit.x, exit.y - 30, 40);
    gradient.addColorStop(0, `rgba(200, 220, 255, ${pulse * 0.5})`);
    gradient.addColorStop(0.5, `rgba(100, 150, 200, ${pulse * 0.2})`);
    gradient.addColorStop(1, 'rgba(100, 150, 200, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(exit.x - 40, exit.y - 70, 80, 80);

    // Door frame
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(exit.x - 20, exit.y - 60, 40, 60);
    // Inner glow
    ctx.fillStyle = `rgba(180, 210, 255, ${pulse * 0.4})`;
    ctx.fillRect(exit.x - 12, exit.y - 52, 24, 44);

    // Particles emanating
    if (Math.random() > 0.7) {
      this.particles.emit({
        x: exit.x + (Math.random() - 0.5) * 20,
        y: exit.y - 30,
        vx: (Math.random() - 0.5) * 20,
        vy: -20 - Math.random() * 30,
        life: 1.5, maxLife: 1.5,
        size: 2, color: '#aaccff', alpha: 0.6,
        type: 'spark'
      });
    }
  }

  renderVignette(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.7);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }

  renderFilmGrain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    if (!this.filmGrainCanvas) return;
    ctx.globalAlpha = 0.03;
    const offsetX = Math.random() * 50;
    const offsetY = Math.random() * 50;
    for (let x = offsetX; x < w; x += 256) {
      for (let y = offsetY; y < h; y += 256) {
        ctx.drawImage(this.filmGrainCanvas, x, y);
      }
    }
    ctx.globalAlpha = 1;
  }

  renderHUD(ctx: CanvasRenderingContext2D, w: number, _h: number): void {
    // Death counter
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Deaths: ${this.state.deaths}`, 20, 30);

    // Level name
    if (this.currentLevelData) {
      ctx.textAlign = 'center';
      ctx.fillText(
        `${this.currentLevelData.name}`,
        w / 2, 30
      );
    }

    // Collectibles
    ctx.textAlign = 'right';
    ctx.fillText(
      `Runes: ${this.state.collectiblesFound}/${this.state.totalCollectibles}`,
      w - 20, 30
    );
  }

  renderTitleScreen(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const time = performance.now() / 1000;

    // Render title art background
    const titleImg = this.bgImages.get('/assets/title-art.jpg');
    if (titleImg) {
      ctx.drawImage(titleImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);
    }

    // Overlay gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, 'rgba(0,0,0,0.3)');
    gradient.addColorStop(0.5, 'rgba(0,0,0,0.1)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.8)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Title text
    const titlePulse = 0.9 + Math.sin(time * 1.5) * 0.1;
    ctx.fillStyle = `rgba(255, 255, 255, ${titlePulse})`;
    ctx.font = `bold 80px 'Courier New', monospace`;
    ctx.textAlign = 'center';
    ctx.letterSpacing = '20px';
    ctx.fillText('SIGNO', w / 2, h / 2 - 40);

    // Subtitle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '16px monospace';
    ctx.fillText('A GAME BY FAHAD MOHAMED', w / 2, h / 2 + 5);

    // Press to start
    const blink = Math.sin(time * 3) > 0 ? 1 : 0.3;
    ctx.fillStyle = `rgba(255, 255, 255, ${blink})`;
    ctx.font = '18px monospace';
    ctx.fillText('Press ENTER or CLICK to Start', w / 2, h / 2 + 80);

    // Controls hint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.font = '12px monospace';
    ctx.fillText('WASD / ARROW KEYS to Move   |   SPACE to Jump   |   E to Interact', w / 2, h - 40);

    this.renderVignette(ctx, w, h);
    this.renderFilmGrain(ctx, w, h);
  }

  handleInput(input: InputState): void {
    this.input = input;

    if (this.state.screen === 'title' && (input.jump || input.action)) {
      this.state.screen = 'playing';
      this.onStateChange?.(this.state);
    }

    if (input.pause && this.state.screen === 'playing') {
      this.state.screen = 'paused';
      this.onStateChange?.(this.state);
    }
  }

  setScreen(screen: GameState['screen']): void {
    this.state.screen = screen;
  }

  getState(): GameState {
    return { ...this.state };
  }
}
