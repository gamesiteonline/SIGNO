// SIGNO Main Game Component
// Developed by Fahad Mohamed
// Overhauled with Splash Screen, Intensive Settings, and 20 Stages

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameEngine } from './engine/GameEngine';
import type { GameState } from './engine/Types';
import { LEVELS } from './levels/LevelData';
import { AudioManager } from './audio/AudioManager';
import { 
  Play, Pause, RotateCcw, ChevronRight, 
  Skull, Sparkles, Home, Trophy, Settings, Zap, 
  Eye, Monitor, Sliders, User
} from 'lucide-react';

const Game: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const audioRef = useRef<AudioManager | null>(null);


  const [gameState, setGameState] = useState<GameState>({
    screen: 'splash',
    currentLevel: 0,
    deaths: 0,
    collectiblesFound: 0,
    totalCollectibles: 0,
    timeElapsed: 0,
    secretsFound: 0,
  });


  const [showSettings, setShowSettings] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [_levelStartAnim, setLevelStartAnim] = useState(false);
  const [currentLevelName, setCurrentLevelName] = useState('');
  const [screen, setScreen] = useState<'splash' | 'title' | 'playing' | 'paused' | 'dead' | 'level-complete' | 'credits'>('splash');
  
  // Intensive Settings State
  const [settings, setSettings] = useState({
    bloom: true,
    grain: true,
    motionBlur: true,
    vignette: true,
    chromaticAberration: true,
    highQualityLighting: true,
    screenshake: 1.0,
    gamma: 1.0
  });

  // Splash Screen Logic
  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => {
        setScreen('title');
        setGameState(prev => ({ ...prev, screen: 'title' }));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  // Initialize engine
  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;
    audioRef.current = new AudioManager();

    engine.onStateChange = (state: GameState) => {
      setGameState({ ...state });
      setScreen(state.screen);
      if (state.screen === 'playing') {
        const level = LEVELS.find(l => l.id === state.currentLevel);
        if (level) {
          audioRef.current?.startAmbient(level.theme);
          setCurrentLevelName(level.name);
          setLevelStartAnim(true);
          setTimeout(() => setLevelStartAnim(false), 3000);
        }
      }
    };

    engine.onDeath = () => audioRef.current?.playDeath();
    engine.onCollectible = () => audioRef.current?.playCollect();
    
    // Periodically update audio for random stingers
    const audioInterval = setInterval(() => {
      audioRef.current?.update();
    }, 1000);
    
    // Connect player audio & Screen Shake
    if (engine.player) {
      engine.player.onJump = () => {
        audioRef.current?.playJump();
        engine.camera.shakeIntensity = 2; // Subtle jump shake
      };
      engine.player.onLand = () => {
        audioRef.current?.playLand();
        engine.camera.shakeIntensity = 8; // Heavy landing shake
      };
      engine.player.onFootstep = () => {
        audioRef.current?.playFootstep();
      };
    }

    engine.start();
    engine.loadImage('/assets/title-art.jpg');
    engine.loadImage('/assets/player-idle.png');

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      engine.stop();
      clearInterval(audioInterval);
      audioRef.current?.destroy();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const startGame = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    const levelData = LEVELS[0];
    await engine.loadLevel(levelData);
    engine.setScreen('playing');
    setScreen('playing');
    audioRef.current?.startAmbient(levelData.theme);
  }, []);



  const nextLevel = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    const nextId = gameState.currentLevel + 1;
    const levelData = LEVELS.find(l => l.id === nextId);
    if (!levelData) {
      setScreen('credits');
      return;
    }
    await engine.loadLevel(levelData);
    setScreen('playing');
    audioRef.current?.playLevelComplete();
  }, [gameState.currentLevel]);

  const restartLevel = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    const levelData = LEVELS.find(l => l.id === gameState.currentLevel);
    if (levelData) await engine.loadLevel(levelData);
    setScreen('playing');
  }, [gameState.currentLevel]);

  // Splash Screen Component
  const SplashScreen = () => {
    const company = "GAME SITE ONLINE company";
    return (
      <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-50">
        <div className="flex gap-1 mb-4">
          {company.split("").map((char, i) => (
            <span 
              key={i} 
              className="text-4xl font-bold text-white letter-burn animate-fire"
              style={{ animationDelay: `${i * 0.1}s`, whiteSpace: char === " " ? "pre" : "normal" }}
            >
              {char}
            </span>
          ))}
        </div>
        <div className="text-white/20 tracking-[0.5em] text-xs animate-fade-in mt-8" style={{ animationDelay: '3s' }}>
          PRESENTS
        </div>
      </div>
    );
  };

  return (
    <div className={`relative w-full h-screen bg-black overflow-hidden select-none font-sans ${screen === 'playing' ? 'playing' : ''} ${screen === 'dead' ? 'dead' : ''}`}>
      {/* Cinematic Letterboxing */}
      <div className="letterbox-top" />
      <div className="letterbox-bottom" />

      {/* Orientation Warning */}
      <div className="orientation-warning">
        <RotateCcw className="rotate-icon text-white" />
        <h2 className="text-2xl font-light tracking-widest mb-2 uppercase">Please Rotate Your Device</h2>
        <p className="text-white/40 text-sm tracking-wider">SIGNO is best experienced in Landscape mode</p>
      </div>

      {screen === 'splash' && <SplashScreen />}
      
      <div className="grain-overlay" />
      <div className="fog-layer" />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Title Screen */}
      {screen === 'title' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40">
          <div className="mb-12 text-center animate-slide-up">
            <h1 className="text-8xl font-black text-white tracking-[0.5em] mb-2 opacity-80 animate-flicker">SIGNO</h1>
            <p className="text-white/40 tracking-[0.8em] text-sm">A LIMBO TRIBUTE</p>
          </div>
          
          <div className="flex flex-col gap-4 w-64 animate-fade-in" style={{ animationDelay: '1s' }}>
            <button onClick={startGame} className="group relative overflow-hidden border border-white/20 py-4 text-white tracking-[0.3em] hover:bg-white hover:text-black transition-all">
              <span className="relative z-10 flex items-center justify-center gap-2"><Play size={18}/> START</span>
            </button>
            <div className="flex gap-4">
              <button onClick={() => setShowSettings(true)} className="flex-1 border border-white/10 py-3 text-white/40 hover:text-white hover:border-white/30 transition-all flex items-center justify-center gap-2">
                <Settings size={14}/> SETTINGS
              </button>
              <button onClick={() => setShowCredits(true)} className="flex-1 border border-white/10 py-3 text-white/40 hover:text-white hover:border-white/30 transition-all flex items-center justify-center gap-2">
                <User size={14}/> CREDITS
              </button>
            </div>
          </div>

          <div className="absolute bottom-8 text-white/10 text-[10px] tracking-[0.4em]">
            DEVELOPED BY FAHAD MALIBICHE • FAHAD GAME SITE ONLINE
          </div>
        </div>
      )}

      {/* Intensive Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl border border-white/10 bg-black p-8">
            <div className="flex items-center gap-4 mb-8 border-b border-white/5 pb-4">
              <Sliders className="text-white/60" />
              <h2 className="text-white text-2xl tracking-[0.4em]">INTENSIVE SETTINGS</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-x-12 gap-y-6 mb-12">
              {[
                { label: 'VOLUMETRIC BLOOM', key: 'bloom', icon: <Sparkles size={14}/> },
                { label: 'FILM GRAIN', key: 'grain', icon: <Monitor size={14}/> },
                { label: 'MOTION BLUR', key: 'motionBlur', icon: <Zap size={14}/> },
                { label: 'VIGNETTE', key: 'vignette', icon: <Eye size={14}/> },
                { label: 'CHROMATIC ABERRATION', key: 'chromaticAberration', icon: <Monitor size={14}/> },
                { label: 'HI-QUALITY LIGHTING', key: 'highQualityLighting', icon: <Zap size={14}/> },
              ].map(s => (
                <div key={s.key} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3 text-white/40 group-hover:text-white/80 transition-all">
                    {s.icon}
                    <span className="text-xs tracking-widest">{s.label}</span>
                  </div>
                  <button 
                    onClick={() => setSettings(prev => ({ ...prev, [s.key]: !prev[s.key as keyof typeof prev] }))}
                    className={`w-12 h-6 border transition-all ${settings[s.key as keyof typeof settings] ? 'bg-white border-white' : 'border-white/20'}`}
                  >
                    <div className={`w-4 h-4 m-1 transition-all ${settings[s.key as keyof typeof settings] ? 'bg-black ml-7' : 'bg-white/20'}`} />
                  </button>
                </div>
              ))}
            </div>

            <button onClick={() => setShowSettings(false)} className="w-full py-4 border border-white/20 text-white/60 hover:text-white hover:border-white/40 tracking-[0.3em] text-xs transition-all">
              APPLY & CLOSE
            </button>
          </div>
        </div>
      )}

      {/* Credits Modal - LIMBO Minimalist Style */}
      {showCredits && (
        <div className="absolute inset-0 z-50 bg-black flex items-center justify-center p-4 overflow-y-auto" onClick={() => setShowCredits(false)}>
          <div className="w-full max-w-4xl text-center py-20" onClick={e => e.stopPropagation()}>
            
            <div className="space-y-24 mb-32">
              {/* Game Title */}
              <section className="animate-fade-in">
                <h1 className="text-7xl font-black text-white/90 tracking-[0.6em] mb-4">SIGNO</h1>
                <div className="w-24 h-px bg-white/10 mx-auto" />
              </section>

              {/* Developer Spotlight */}
              <section className="animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <div className="w-32 h-32 mx-auto rounded-full border border-white/5 overflow-hidden mb-8 grayscale contrast-150 brightness-75">
                  <img src="/assets/developer.png" alt="Fahad Malibiche" className="w-full h-full object-cover" />
                </div>
                <p className="text-white/20 text-[10px] tracking-[0.8em] mb-3 uppercase">Lead Developer</p>
                <h2 className="text-white/80 text-2xl tracking-[0.4em] uppercase font-light">Fahad Malibiche</h2>
              </section>

              {/* Core Credits */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-16 animate-fade-in" style={{ animationDelay: '1s' }}>
                <section>
                  <p className="text-white/20 text-[10px] tracking-[0.8em] mb-4 uppercase">Production</p>
                  <p className="text-white/60 text-sm tracking-widest uppercase">Fahad Game Site Online</p>
                </section>
                <section>
                  <p className="text-white/20 text-[10px] tracking-[0.8em] mb-4 uppercase">Art & Design</p>
                  <p className="text-white/60 text-sm tracking-widest uppercase">Monochromatic Obsidian</p>
                </section>
                <section>
                  <p className="text-white/20 text-[10px] tracking-[0.8em] mb-4 uppercase">Publishing</p>
                  <p className="text-white/60 text-sm tracking-widest uppercase">Game Site Online</p>
                </section>
              </div>

              {/* Socials */}
              <section className="animate-fade-in" style={{ animationDelay: '1.5s' }}>
                <p className="text-white/20 text-[10px] tracking-[0.8em] mb-6 uppercase">Connect</p>
                <div className="flex justify-center gap-12">
                  <a href="https://instagram.com/ard.sing" target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-white/90 transition-all text-xs tracking-[0.3em] uppercase border-b border-transparent hover:border-white/20 pb-1">
                    Instagram
                  </a>
                  <a href="https://youtube.com/@gamesiteonline" target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-white/90 transition-all text-xs tracking-[0.3em] uppercase border-b border-transparent hover:border-white/20 pb-1">
                    YouTube
                  </a>
                </div>
              </section>
            </div>

            <button onClick={() => setShowCredits(false)} className="group text-white/20 hover:text-white/80 tracking-[0.6em] text-[10px] transition-all uppercase flex items-center gap-4 mx-auto">
              <div className="w-8 h-px bg-white/10 group-hover:w-12 transition-all" />
              Return
              <div className="w-8 h-px bg-white/10 group-hover:w-12 transition-all" />
            </button>
          </div>
        </div>
      )}

      {/* Playing UI - Professional HUD */}
      {screen === 'playing' && (
        <div className="absolute top-0 left-0 right-0 p-10 flex justify-between items-start z-10 pointer-events-none">
          <div className="flex flex-col gap-2 animate-fade-in">
            <div className="flex items-center gap-4">
              <div className="w-8 h-px bg-white/10" />
              <p className="text-white/20 text-[8px] tracking-[0.6em] uppercase font-light">OBSERVATION {gameState.currentLevel + 1}</p>
            </div>
            <h2 className="text-white/60 text-xl tracking-[0.3em] uppercase font-extralight ml-12">{currentLevelName}</h2>
          </div>
          
          <div className="flex gap-10 items-center pointer-events-auto animate-fade-in">
            <div className="flex flex-col items-end gap-1">
              <p className="text-white/10 text-[7px] tracking-[0.4em] uppercase">CASUALTIES</p>
              <div className="flex items-center gap-2 text-white/30">
                <Skull size={10} className="opacity-40" />
                <span className="text-base font-light tracking-tighter">{gameState.deaths.toString().padStart(2, '0')}</span>
              </div>
            </div>
            <button 
              onClick={() => setScreen('paused')} 
              className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center text-white/20 hover:text-white hover:border-white/20 transition-all group"
            >
              <Pause size={16} className="group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Pause Menu */}
      {screen === 'paused' && (
        <div className="absolute inset-0 z-40 bg-black/80 flex items-center justify-center">
          <div className="w-64 flex flex-col gap-4">
            <h2 className="text-white text-center text-3xl tracking-[0.5em] mb-8">PAUSED</h2>
            <button onClick={() => setScreen('playing')} className="py-4 border border-white/20 text-white tracking-[0.3em] hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2">
              <Play size={16}/> RESUME
            </button>
            <button onClick={restartLevel} className="py-4 border border-white/10 text-white/40 tracking-[0.2em] hover:text-white transition-all flex items-center justify-center gap-2">
              <RotateCcw size={16}/> RESTART
            </button>
            <button onClick={() => setScreen('title')} className="py-4 border border-white/10 text-white/40 tracking-[0.2em] hover:text-white transition-all flex items-center justify-center gap-2">
              <Home size={16}/> QUIT
            </button>
          </div>
        </div>
      )}

      {/* Level Complete */}
      {screen === 'level-complete' && (
        <div className="absolute inset-0 z-40 bg-black flex items-center justify-center">
          <div className="text-center animate-fade-in">
            <Trophy className="mx-auto mb-8 text-white/20" size={48} />
            <h2 className="text-white text-4xl tracking-[0.4em] mb-2">STAGE CLEAR</h2>
            <p className="text-white/30 tracking-[0.2em] mb-12">THE DARKNESS DEEPENS</p>
            <button onClick={nextLevel} className="px-12 py-4 border border-white/30 text-white tracking-[0.3em] hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2 mx-auto">
              CONTINUE <ChevronRight size={18}/>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game;
