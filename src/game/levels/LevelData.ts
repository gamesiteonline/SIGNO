// SIGNO Level Definitions
// Developed by Fahad Mohamed

import type { LevelData } from '../engine/Types';

export const LEVELS: LevelData[] = [
  // Level 1: The Dark Forest - Tutorial
  {
    id: 1,
    name: 'The Edge of Darkness',
    subtitle: 'Where the light fades',
    theme: 'forest',
    background: '/assets/bg-forest.jpg',
    fogColor: '#0a0d0a',
    fogDensity: 0.25,
    gravity: 1800,
    playerStart: { x: 100, y: 400 },
    width: 2400,
    height: 800,
    ambientParticles: 'fog',
    exitDoor: { x: 2200, y: 520 },

    parallaxLayers: [
      { image: '/assets/bg-forest.jpg', speed: 0.1, opacity: 0.3 },
    ],

    platforms: [
      // Ground
      { id: 'g1', x: 0, y: 550, w: 400, h: 50, type: 'solid' },
      { id: 'g2', x: 500, y: 550, w: 300, h: 50, type: 'solid' },
      { id: 'g3', x: 900, y: 550, w: 200, h: 50, type: 'solid' },
      { id: 'g4', x: 1200, y: 550, w: 400, h: 50, type: 'solid' },
      { id: 'g5', x: 1700, y: 550, w: 100, h: 50, type: 'solid' },
      { id: 'g6', x: 1900, y: 550, w: 500, h: 50, type: 'solid' },

      // Elevated platforms
      { id: 'p1', x: 350, y: 450, w: 100, h: 15, type: 'one-way' },
      { id: 'p2', x: 550, y: 380, w: 80, h: 15, type: 'one-way' },
      { id: 'p3', x: 700, y: 320, w: 100, h: 15, type: 'one-way' },

      // Higher route
      { id: 'p4', x: 950, y: 400, w: 80, h: 15, type: 'one-way' },
      { id: 'p5', x: 1100, y: 350, w: 60, h: 15, type: 'one-way' },

      // Steps near exit
      { id: 'p6', x: 1650, y: 480, w: 80, h: 15, type: 'one-way' },
    ],

    hazards: [
      // Spike pit
      { id: 'h1', x: 400, y: 540, w: 100, h: 10, type: 'spikes', active: true },
      // Ground spikes
      { id: 'h2', x: 1100, y: 545, w: 100, h: 5, type: 'spikes', active: true },
      // Water pool
      { id: 'h3', x: 1480, y: 560, w: 120, h: 40, type: 'water', active: true },
    ],

    puzzles: [
      { id: 'box1', x: 600, y: 510, w: 40, h: 40, type: 'box', activated: false, mass: 1 },
      { id: 'box2', x: 1300, y: 510, w: 40, h: 40, type: 'box', activated: false, mass: 1 },
    ],

    collectibles: [
      { id: 'c1', x: 380, y: 400, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'c2', x: 730, y: 270, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'c3', x: 1130, y: 300, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'c4', x: 1550, y: 500, type: 'signo-rune', collected: false, glowIntensity: 1 },
      { id: 'c5', x: 2100, y: 480, type: 'secret', collected: false, glowIntensity: 0.6 },
    ]
  },

  // Level 2: The Mechanical Depths
  {
    id: 2,
    name: 'Whispers of Iron',
    subtitle: 'Machines remember',
    theme: 'industrial',
    background: '/assets/bg-industrial.jpg',
    fogColor: '#0d0a08',
    fogDensity: 0.3,
    gravity: 1800,
    playerStart: { x: 80, y: 400 },
    width: 3000,
    height: 800,
    ambientParticles: 'spark',
    exitDoor: { x: 2850, y: 470 },

    parallaxLayers: [
      { image: '/assets/bg-industrial.jpg', speed: 0.08, opacity: 0.25 },
    ],

    platforms: [
      // Starting area
      { id: 'ig1', x: 0, y: 500, w: 250, h: 50, type: 'solid' },

      // Conveyor-style moving platforms section
      { id: 'mp1', x: 300, y: 500, w: 150, h: 30, type: 'movable', moveAxis: 'y', moveRange: 80, moveSpeed: 1.2, moveOffset: 0, originalX: 300, originalY: 500 },
      { id: 'mp2', x: 520, y: 420, w: 120, h: 30, type: 'movable', moveAxis: 'y', moveRange: 60, moveSpeed: 1.5, moveOffset: 1.5, originalX: 520, originalY: 420 },
      { id: 'mp3', x: 720, y: 500, w: 150, h: 30, type: 'movable', moveAxis: 'x', moveRange: 50, moveSpeed: 1, moveOffset: 0, originalX: 720, originalY: 500 },

      // Central platform with puzzle
      { id: 'ig2', x: 950, y: 450, w: 300, h: 50, type: 'solid' },

      // Crusher section
      { id: 'ig3', x: 1350, y: 550, w: 200, h: 50, type: 'solid' },
      { id: 'ig4', x: 1650, y: 500, w: 150, h: 50, type: 'solid' },

      // Moving platform gauntlet
      { id: 'mp4', x: 1900, y: 480, w: 100, h: 25, type: 'movable', moveAxis: 'y', moveRange: 100, moveSpeed: 2, moveOffset: 0, originalX: 1900, originalY: 480 },
      { id: 'mp5', x: 2100, y: 380, w: 100, h: 25, type: 'movable', moveAxis: 'y', moveRange: 120, moveSpeed: 1.8, moveOffset: 2, originalX: 2100, originalY: 380 },
      { id: 'mp6', x: 2300, y: 450, w: 120, h: 25, type: 'movable', moveAxis: 'x', moveRange: 80, moveSpeed: 1.5, moveOffset: 1, originalX: 2300, originalY: 450 },

      // Final platforms
      { id: 'ig5', x: 2500, y: 500, w: 200, h: 50, type: 'solid' },
      { id: 'ig6', x: 2750, y: 500, w: 250, h: 50, type: 'solid' },

      // Upper path platforms
      { id: 'ip1', x: 500, y: 300, w: 80, h: 15, type: 'one-way' },
      { id: 'ip2', x: 700, y: 250, w: 80, h: 15, type: 'one-way' },
      { id: 'ip3', x: 1550, y: 350, w: 100, h: 15, type: 'one-way' },
      { id: 'ip4', x: 1800, y: 300, w: 80, h: 15, type: 'one-way' },
    ],

    hazards: [
      // Saw blades
      { id: 's1', x: 460, y: 470, w: 40, h: 40, type: 'saw', active: true },
      { id: 's2', x: 850, y: 420, w: 40, h: 40, type: 'saw', active: true },
      { id: 's3', x: 1450, y: 510, w: 40, h: 40, type: 'saw', active: true },

      // Crushers
      { id: 'c1', x: 1350, y: 350, w: 60, h: 200, type: 'crusher', active: true, cycleTime: 3, cycleOffset: 0 },
      { id: 'c2', x: 1490, y: 380, w: 60, h: 170, type: 'crusher', active: true, cycleTime: 3, cycleOffset: 1.5 },

      // Lasers
      { id: 'l1', x: 1700, y: 460, w: 100, h: 3, type: 'laser', active: true, cycleTime: 2, cycleOffset: 0 },
      { id: 'l2', x: 1950, y: 400, w: 80, h: 3, type: 'laser', active: true, cycleTime: 2.5, cycleOffset: 0.8 },

      // Spikes
      { id: 'sp1', x: 250, y: 495, w: 50, h: 5, type: 'spikes', active: true },
      { id: 'sp2', x: 1250, y: 445, w: 100, h: 5, type: 'spikes', active: true },
    ],

    puzzles: [
      { id: 'lever1', x: 1050, y: 410, w: 15, h: 40, type: 'lever', activated: false, targetId: 'door1' },
      { id: 'door1', x: 1300, y: 400, w: 15, h: 50, type: 'door', activated: false },
      { id: 'box1', x: 1100, y: 410, w: 40, h: 40, type: 'box', activated: false, mass: 1 },
      { id: 'switch1', x: 2600, y: 490, w: 40, h: 10, type: 'switch', activated: false, targetId: 'door2' },
      { id: 'door2', x: 2720, y: 440, w: 15, h: 60, type: 'door', activated: false },
    ],

    collectibles: [
      { id: 'ic1', x: 540, y: 250, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'ic2', x: 1570, y: 300, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'ic3', x: 2150, y: 300, type: 'signo-rune', collected: false, glowIntensity: 1 },
      { id: 'ic4', x: 1830, y: 250, type: 'secret', collected: false, glowIntensity: 0.6 },
      { id: 'ic5', x: 2420, y: 440, type: 'firefly', collected: false, glowIntensity: 0.8 },
    ]
  },

  // Level 3: The Crystal Caverns
  {
    id: 3,
    name: 'Beneath the Surface',
    subtitle: 'Light finds a way',
    theme: 'cave',
    background: '/assets/bg-cave.jpg',
    fogColor: '#080a12',
    fogDensity: 0.35,
    gravity: 1600,
    playerStart: { x: 100, y: 350 },
    width: 3200,
    height: 900,
    ambientParticles: 'firefly',
    exitDoor: { x: 3050, y: 620 },

    parallaxLayers: [
      { image: '/assets/bg-cave.jpg', speed: 0.05, opacity: 0.2 },
    ],

    platforms: [
      // Starting ledge
      { id: 'cg1', x: 0, y: 450, w: 200, h: 50, type: 'solid' },

      // Stepping stones
      { id: 'cg2', x: 250, y: 480, w: 100, h: 30, type: 'solid' },
      { id: 'cg3', x: 420, y: 520, w: 80, h: 30, type: 'solid' },
      { id: 'cg4', x: 570, y: 500, w: 120, h: 30, type: 'solid' },

      // Main cavern floor
      { id: 'cg5', x: 750, y: 550, w: 400, h: 50, type: 'solid' },

      // Underwater section (lower gravity area)
      { id: 'cg6', x: 1200, y: 600, w: 300, h: 50, type: 'solid' },
      { id: 'cg7', x: 1550, y: 580, w: 150, h: 30, type: 'solid' },

      // Rising platforms
      { id: 'cp1', x: 1750, y: 550, w: 100, h: 20, type: 'movable', moveAxis: 'y', moveRange: 80, moveSpeed: 1, moveOffset: 0, originalX: 1750, originalY: 550 },
      { id: 'cp2', x: 1950, y: 480, w: 100, h: 20, type: 'movable', moveAxis: 'y', moveRange: 100, moveSpeed: 1.2, moveOffset: 1.5, originalX: 1950, originalY: 480 },

      // Upper ledge
      { id: 'cg8', x: 2150, y: 400, w: 200, h: 40, type: 'solid' },

      // Crumbling bridge
      { id: 'cg9', x: 2400, y: 420, w: 80, h: 30, type: 'crumbling' },
      { id: 'cg10', x: 2520, y: 440, w: 80, h: 30, type: 'crumbling' },
      { id: 'cg11', x: 2640, y: 460, w: 80, h: 30, type: 'crumbling' },

      // Final climb
      { id: 'cg12', x: 2800, y: 500, w: 150, h: 50, type: 'solid' },
      { id: 'cg13', x: 2980, y: 650, w: 220, h: 50, type: 'solid' },

      // One-way platforms for verticality
      { id: 'cw1', x: 320, y: 380, w: 70, h: 12, type: 'one-way' },
      { id: 'cw2', x: 480, y: 340, w: 70, h: 12, type: 'one-way' },
      { id: 'cw3', x: 1300, y: 450, w: 80, h: 12, type: 'one-way' },
      { id: 'cw4', x: 1450, y: 400, w: 80, h: 12, type: 'one-way' },
      { id: 'cw5', x: 2250, y: 320, w: 80, h: 12, type: 'one-way' },
      { id: 'cw6', x: 2850, y: 570, w: 80, h: 12, type: 'one-way' },
    ],

    hazards: [
      // Deep water
      { id: 'ch1', x: 200, y: 600, w: 600, h: 100, type: 'water', active: true },
      { id: 'ch2', x: 1150, y: 650, w: 500, h: 100, type: 'water', active: true },

      // Stalactite spikes (ceiling)
      { id: 'ch3', x: 800, y: 300, w: 40, h: 250, type: 'spikes', active: true },
      { id: 'ch4', x: 950, y: 350, w: 30, h: 200, type: 'spikes', active: true },

      // Electro barriers
      { id: 'ch5', x: 1750, y: 450, w: 200, h: 100, type: 'electro', active: true, cycleTime: 3, cycleOffset: 0 },
      { id: 'ch6', x: 2150, y: 350, w: 200, h: 50, type: 'electro', active: true, cycleTime: 2.5, cycleOffset: 1 },

      // Saw in water
      { id: 'ch7', x: 1000, y: 580, w: 30, h: 30, type: 'saw', active: true },

      // Spikes on platforms
      { id: 'ch8', x: 750, y: 540, w: 100, h: 10, type: 'spikes', active: true },
    ],

    puzzles: [
      { id: 'cbox1', x: 850, y: 510, w: 40, h: 40, type: 'box', activated: false, mass: 1 },
      { id: 'cs1', x: 1000, y: 540, w: 40, h: 10, type: 'switch', activated: false, targetId: 'cd1' },
      { id: 'cd1', x: 1180, y: 550, w: 20, h: 50, type: 'door', activated: false },
      { id: 'clever1', x: 2200, y: 360, w: 15, h: 40, type: 'lever', activated: false, targetId: 'cd2' },
      { id: 'cd2', x: 2380, y: 390, w: 20, h: 30, type: 'door', activated: false },
    ],

    collectibles: [
      { id: 'cc1', x: 350, y: 330, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'cc2', x: 950, y: 280, type: 'signo-rune', collected: false, glowIntensity: 1 },
      { id: 'cc3', x: 1470, y: 350, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'cc4', x: 2000, y: 400, type: 'secret', collected: false, glowIntensity: 0.6 },
      { id: 'cc5', x: 2580, y: 400, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'cc6', x: 3100, y: 590, type: 'signo-rune', collected: false, glowIntensity: 1 },
    ]
  },

  // Level 4: The Forgotten Graveyard
  {
    id: 4,
    name: 'Echoes of the Past',
    subtitle: 'They still walk here',
    theme: 'graveyard',
    background: '/assets/bg-graveyard.jpg',
    fogColor: '#0c0a10',
    fogDensity: 0.4,
    gravity: 1800,
    playerStart: { x: 80, y: 450 },
    width: 3500,
    height: 800,
    ambientParticles: 'fog',
    exitDoor: { x: 3350, y: 520 },

    parallaxLayers: [
      { image: '/assets/bg-graveyard.jpg', speed: 0.06, opacity: 0.2 },
    ],

    platforms: [
      // Ground path
      { id: 'gg1', x: 0, y: 550, w: 300, h: 50, type: 'solid' },
      { id: 'gg2', x: 400, y: 550, w: 200, h: 50, type: 'solid' },
      { id: 'gg3', x: 700, y: 550, w: 250, h: 50, type: 'solid' },
      { id: 'gg4', x: 1050, y: 550, w: 200, h: 50, type: 'solid' },
      { id: 'gg5', x: 1350, y: 550, w: 300, h: 50, type: 'solid' },
      { id: 'gg6', x: 1750, y: 550, w: 150, h: 50, type: 'solid' },
      { id: 'gg7', x: 2000, y: 550, w: 400, h: 50, type: 'solid' },
      { id: 'gg8', x: 2500, y: 550, w: 200, h: 50, type: 'solid' },
      { id: 'gg9', x: 2800, y: 550, w: 700, h: 50, type: 'solid' },

      // Tombstones as platforms
      { id: 'gp1', x: 350, y: 450, w: 50, h: 15, type: 'one-way' },
      { id: 'gp2', x: 500, y: 400, w: 60, h: 15, type: 'one-way' },
      { id: 'gp3', x: 650, y: 350, w: 50, h: 15, type: 'one-way' },

      // Ruined wall sections
      { id: 'gp4', x: 1000, y: 420, w: 80, h: 15, type: 'one-way' },
      { id: 'gp5', x: 1150, y: 370, w: 60, h: 15, type: 'one-way' },
      { id: 'gp6', x: 1300, y: 320, w: 80, h: 15, type: 'one-way' },

      // Moving ghost platforms (ethereal)
      { id: 'gmp1', x: 1650, y: 450, w: 100, h: 20, type: 'movable', moveAxis: 'y', moveRange: 60, moveSpeed: 0.8, moveOffset: 0, originalX: 1650, originalY: 450 },
      { id: 'gmp2', x: 1850, y: 400, w: 80, h: 20, type: 'movable', moveAxis: 'x', moveRange: 50, moveSpeed: 1, moveOffset: 1, originalX: 1850, originalY: 400 },

      // Bell tower climb
      { id: 'gp7', x: 2450, y: 450, w: 60, h: 15, type: 'one-way' },
      { id: 'gp8', x: 2550, y: 380, w: 60, h: 15, type: 'one-way' },
      { id: 'gp9', x: 2650, y: 320, w: 60, h: 15, type: 'one-way' },
    ],

    hazards: [
      // Gaps with spikes
      { id: 'gh1', x: 300, y: 545, w: 100, h: 5, type: 'spikes', active: true },
      { id: 'gh2', x: 600, y: 545, w: 100, h: 5, type: 'spikes', active: true },
      { id: 'gh3', x: 1250, y: 545, w: 100, h: 5, type: 'spikes', active: true },
      { id: 'gh4', x: 1900, y: 545, w: 100, h: 5, type: 'spikes', active: true },

      // Spinning saw blades
      { id: 'gh5', x: 900, y: 510, w: 40, h: 40, type: 'saw', active: true },
      { id: 'gh6', x: 1550, y: 500, w: 35, h: 35, type: 'saw', active: true },
      { id: 'gh7', x: 2400, y: 510, w: 40, h: 40, type: 'saw', active: true },

      // Crusher tombstones
      { id: 'gh8', x: 1100, y: 400, w: 50, h: 150, type: 'crusher', active: true, cycleTime: 4, cycleOffset: 0 },
      { id: 'gh9', x: 1450, y: 420, w: 50, h: 130, type: 'crusher', active: true, cycleTime: 4, cycleOffset: 2 },

      // Laser gates
      { id: 'gh10', x: 2100, y: 530, w: 120, h: 3, type: 'laser', active: true, cycleTime: 2, cycleOffset: 0 },
      { id: 'gh11', x: 2700, y: 530, w: 100, h: 3, type: 'laser', active: true, cycleTime: 1.8, cycleOffset: 0.5 },
    ],

    puzzles: [
      { id: 'gbox1', x: 800, y: 510, w: 40, h: 40, type: 'box', activated: false, mass: 1 },
      { id: 'gs1', x: 950, y: 540, w: 40, h: 10, type: 'switch', activated: false, targetId: 'gd1' },
      { id: 'gd1', x: 1020, y: 500, w: 15, h: 50, type: 'door', activated: false },
      { id: 'glever1', x: 1600, y: 510, w: 15, h: 40, type: 'lever', activated: false, targetId: 'gd2' },
      { id: 'gd2', x: 1730, y: 500, w: 20, h: 50, type: 'door', activated: false },
      { id: 'gbox2', x: 2300, y: 510, w: 40, h: 40, type: 'box', activated: false, mass: 1 },
    ],

    collectibles: [
      { id: 'gc1', x: 380, y: 400, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'gc2', x: 670, y: 300, type: 'signo-rune', collected: false, glowIntensity: 1 },
      { id: 'gc3', x: 1180, y: 320, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'gc4', x: 1880, y: 340, type: 'secret', collected: false, glowIntensity: 0.6 },
      { id: 'gc5', x: 2570, y: 330, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'gc6', x: 3200, y: 490, type: 'signo-rune', collected: false, glowIntensity: 1 },
    ]
  },

  // Level 5: The Final Descent (Void)
  {
    id: 5,
    name: 'Signo',
    subtitle: 'The threshold',
    theme: 'void',
    background: '/assets/title-art.jpg',
    fogColor: '#050505',
    fogDensity: 0.5,
    gravity: 2000,
    playerStart: { x: 100, y: 400 },
    width: 2500,
    height: 800,
    ambientParticles: 'dust',
    exitDoor: { x: 2300, y: 500 },

    parallaxLayers: [
      { image: '/assets/title-art.jpg', speed: 0.03, opacity: 0.15 },
    ],

    platforms: [
      // Precise platforming challenge
      { id: 'vg1', x: 0, y: 500, w: 150, h: 50, type: 'solid' },
      { id: 'vg2', x: 250, y: 480, w: 80, h: 30, type: 'solid' },
      { id: 'vg3', x: 420, y: 450, w: 60, h: 30, type: 'solid' },
      { id: 'vg4', x: 570, y: 420, w: 50, h: 30, type: 'solid' },
      { id: 'vg5', x: 700, y: 400, w: 200, h: 40, type: 'solid' },

      // Moving platform nightmare
      { id: 'vmp1', x: 1000, y: 400, w: 80, h: 20, type: 'movable', moveAxis: 'y', moveRange: 100, moveSpeed: 2.5, moveOffset: 0, originalX: 1000, originalY: 400 },
      { id: 'vmp2', x: 1200, y: 350, w: 60, h: 20, type: 'movable', moveAxis: 'x', moveRange: 80, moveSpeed: 3, moveOffset: 1, originalX: 1200, originalY: 350 },
      { id: 'vmp3', x: 1400, y: 300, w: 80, h: 20, type: 'movable', moveAxis: 'y', moveRange: 120, moveSpeed: 2, moveOffset: 2, originalX: 1400, originalY: 300 },

      // Crumbling path
      { id: 'vc1', x: 1600, y: 350, w: 60, h: 25, type: 'crumbling' },
      { id: 'vc2', x: 1720, y: 380, w: 60, h: 25, type: 'crumbling' },
      { id: 'vc3', x: 1840, y: 420, w: 60, h: 25, type: 'crumbling' },

      // Final stretch
      { id: 'vg6', x: 2000, y: 450, w: 150, h: 50, type: 'solid' },
      { id: 'vg7', x: 2200, y: 500, w: 300, h: 50, type: 'solid' },

      // Safety nets (one-way)
      { id: 'vp1', x: 180, y: 420, w: 50, h: 12, type: 'one-way' },
      { id: 'vp2', x: 350, y: 380, w: 50, h: 12, type: 'one-way' },
      { id: 'vp3', x: 950, y: 350, w: 50, h: 12, type: 'one-way' },
    ],

    hazards: [
      // Everywhere
      { id: 'vh1', x: 150, y: 495, w: 100, h: 5, type: 'spikes', active: true },
      { id: 'vh2', x: 480, y: 445, w: 90, h: 5, type: 'spikes', active: true },
      { id: 'vh3', x: 900, y: 520, w: 100, h: 5, type: 'spikes', active: true },
      { id: 'vh4', x: 1550, y: 480, w: 50, h: 5, type: 'spikes', active: true },

      // Saw
      { id: 'vh5', x: 750, y: 360, w: 40, h: 40, type: 'saw', active: true },
      { id: 'vh6', x: 1300, y: 280, w: 35, h: 35, type: 'saw', active: true },

      // Lasers
      { id: 'vh7', x: 650, y: 420, w: 50, h: 3, type: 'laser', active: true, cycleTime: 1.5, cycleOffset: 0 },
      { id: 'vh8', x: 1100, y: 380, w: 80, h: 3, type: 'laser', active: true, cycleTime: 1.2, cycleOffset: 0.5 },
      { id: 'vh9', x: 2100, y: 470, w: 100, h: 3, type: 'laser', active: true, cycleTime: 1.8, cycleOffset: 0 },

      // Crushers
      { id: 'vh10', x: 800, y: 200, w: 60, h: 200, type: 'crusher', active: true, cycleTime: 2.5, cycleOffset: 0 },
      { id: 'vh11', x: 1650, y: 250, w: 50, h: 100, type: 'crusher', active: true, cycleTime: 2, cycleOffset: 0.5 },

      // Electro
      { id: 'vh12', x: 1350, y: 350, w: 200, h: 50, type: 'electro', active: true, cycleTime: 2, cycleOffset: 0 },
    ],

    puzzles: [
      { id: 'vbox1', x: 750, y: 360, w: 40, h: 40, type: 'box', activated: false, mass: 1 },
      { id: 'vlever1', x: 950, y: 330, w: 15, h: 40, type: 'lever', activated: false, targetId: 'vd1' },
      { id: 'vd1', x: 1080, y: 380, w: 15, h: 20, type: 'door', activated: false },
    ],

    collectibles: [
      { id: 'vcc1', x: 280, y: 430, type: 'signo-rune', collected: false, glowIntensity: 1 },
      { id: 'vcc2', x: 440, y: 400, type: 'firefly', collected: false, glowIntensity: 0.8 },
      { id: 'vcc3', x: 1270, y: 280, type: 'signo-rune', collected: false, glowIntensity: 1 },
      { id: 'vcc4', x: 1680, y: 300, type: 'secret', collected: false, glowIntensity: 0.6 },
      { id: 'vcc5', x: 2400, y: 450, type: 'signo-rune', collected: false, glowIntensity: 1 },
    ]
  }
];

export function getLevel(id: number): LevelData | undefined {
  return LEVELS.find(l => l.id === id);
}
