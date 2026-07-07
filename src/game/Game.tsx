// SIGNO Main Game Component
// Developed by Fahad Mohamed

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameEngine } from './engine/GameEngine';
import type { GameState, InputState } from './engine/Types';
import { LEVELS } from './levels/LevelData';
import { AudioManager } from './audio/AudioManager';
import { Play, Pause, RotateCcw, Volume2, VolumeX, ChevronRight, Skull, Sparkles, Home, Trophy } from 'lucide-react';

const Game: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const audioRef = useRef<AudioManager | null>(null);
  const inputRef = useRef<InputState>({
    left: false, right: false, up: false, down: false,
    jump: false, action: false, pause: false,
  });
  const keysPressed = useRef<Set<string>>(new Set());

  // Touch state refs (not React state - need instant updates)
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);
  const touchStartTime = useRef<number>(0);
  const isTouchingLeft = useRef(false);
  const isTouchingRight = useRef(false);
  const touchSwipeActive = useRef(false);

  const [gameState, setGameState] = useState<GameState>({
    screen: 'title',
    currentLevel: 0,
    deaths: 0,
    collectiblesFound: 0,
    totalCollectibles: 0,
    timeElapsed: 0,
    secretsFound: 0,
  });

  const [muted, setMuted] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [levelStartAnim, setLevelStartAnim] = useState(false);
  const [currentLevelName, setCurrentLevelName] = useState('');
  const [currentLevelSubtitle, setCurrentLevelSubtitle] = useState('');
  const [touchHintVisible, setTouchHintVisible] = useState(false);
  const [touchFeedback, setTouchFeedback] = useState<'left' | 'right' | 'jump' | null>(null);
  const [screen, setScreen] = useState<'title' | 'playing' | 'paused' | 'dead' | 'level-complete' | 'credits'>('title');

  // Send input to engine
  const sendInput = useCallback(() => {
    const input = { ...inputRef.current };
    if (isTouchingLeft.current) {
      input.left = true;
      input.right = false;
    }
    if (isTouchingRight.current) {
      input.right = true;
      input.left = false;
    }
    engineRef.current?.handleInput(input);
  }, []);

  // Toggle pause
  const togglePause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    if (screen === 'playing') {
      engine.setScreen('paused');
      const s = engine.getState();
      setGameState(s);
      setScreen(s.screen);
    } else if (screen === 'paused') {
      engine.setScreen('playing');
      const s = engine.getState();
      setGameState(s);
      setScreen(s.screen);
    }
  }, [screen]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    const newMuted = !muted;
    setMuted(newMuted);
    audioRef.current?.setMuted(newMuted);
  }, [muted]);

  // Return to title
  const returnToTitle = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setScreen('title');
    audioRef.current?.stopAmbient();
    const s = engine.getState();
    setGameState(s);
    setScreen(s.screen);
  }, []);

  // Touch handling - Limbo style
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (screen !== 'playing') return;
    e.preventDefault();

    const touch = e.touches[0];
    if (!touch) return;

    const screenW = window.innerWidth;
    const x = touch.clientX;
    const y = touch.clientY;

    // Two-finger tap = pause
    if (e.touches.length >= 2) {
      togglePause();
      return;
    }

    touchStartPos.current = { x, y };
    touchStartTime.current = Date.now();
    touchSwipeActive.current = false;

    if (x < screenW / 2) {
      isTouchingLeft.current = true;
      isTouchingRight.current = false;
      setTouchFeedback('left');
    } else {
      isTouchingRight.current = true;
      isTouchingLeft.current = false;
      setTouchFeedback('right');
    }

    sendInput();
  }, [screen, sendInput, togglePause]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (screen !== 'playing') return;
    e.preventDefault();

    const touch = e.touches[0];
    if (!touch || !touchStartPos.current) return;

    const screenW = window.innerWidth;
    const x = touch.clientX;
    const y = touch.clientY;
    const dx = x - touchStartPos.current.x;
    const dy = y - touchStartPos.current.y;

    // Swipe up for jump
    if (dy < -50 && Math.abs(dx) < 70 && !touchSwipeActive.current) {
      touchSwipeActive.current = true;
      inputRef.current.jump = true;
      setTouchFeedback('jump');
      sendInput();
      setTimeout(() => {
        inputRef.current.jump = false;
        sendInput();
        touchSwipeActive.current = false;
      }, 150);
      return;
    }

    // Swipe toward object for push
    if (Math.abs(dx) > 40 && Math.abs(dy) < 60) {
      inputRef.current.action = true;
      sendInput();
      setTimeout(() => {
        inputRef.current.action = false;
        sendInput();
      }, 200);
    }

    // Switch sides while holding
    if (x < screenW / 2 && isTouchingRight.current) {
      isTouchingLeft.current = true;
      isTouchingRight.current = false;
      setTouchFeedback('left');
      sendInput();
    } else if (x >= screenW / 2 && isTouchingLeft.current) {
      isTouchingRight.current = true;
      isTouchingLeft.current = false;
      setTouchFeedback('right');
      sendInput();
    }
  }, [screen, sendInput]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();

    if (e.touches.length > 0) {
      const screenW = window.innerWidth;
      const remainingTouch = e.touches[0];
      if (remainingTouch.clientX < screenW / 2) {
        isTouchingLeft.current = true;
        isTouchingRight.current = false;
      } else {
        isTouchingRight.current = true;
        isTouchingLeft.current = false;
      }
      sendInput();
      return;
    }

    isTouchingLeft.current = false;
    isTouchingRight.current = false;
    touchStartPos.current = null;
    setTouchFeedback(null);

    inputRef.current = {
      left: false, right: false, up: false, down: false,
      jump: false, action: false, pause: false,
    };
    sendInput();
  }, [sendInput]);

  // Start game from title
  const startGame = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;

    const levelData = LEVELS[0];
    await engine.loadLevel(levelData);
    engine.setScreen('playing');
    const s = engine.getState();
    setGameState(s);
    setScreen(s.screen);
    audioRef.current?.startAmbient(levelData.theme);
    setCurrentLevelName(levelData.name);
    setCurrentLevelSubtitle(levelData.subtitle);
    setLevelStartAnim(true);
    setTimeout(() => setLevelStartAnim(false), 3000);
    // Show touch hint on mobile for first 5 seconds
    if ('ontouchstart' in window) {
      setTouchHintVisible(true);
      setTimeout(() => {
        setTouchHintVisible(false);
      }, 5000);
    }
  }, []);

  // Load next level
  const nextLevel = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;

    const nextId = gameState.currentLevel + 1;
    const levelData = LEVELS.find(l => l.id === nextId);
    if (!levelData) {
      engine.setScreen('credits');
      const s = engine.getState();
      setGameState(s);
      setScreen(s.screen);
      return;
    }

    await engine.loadLevel(levelData);
    engine.setScreen('playing');
    const s = engine.getState();
    setGameState(s);
    setScreen(s.screen);
    audioRef.current?.playLevelComplete();
    audioRef.current?.startAmbient(levelData.theme);
    setCurrentLevelName(levelData.name);
    setCurrentLevelSubtitle(levelData.subtitle);
    setLevelStartAnim(true);
    setTimeout(() => setLevelStartAnim(false), 3000);
  }, [gameState.currentLevel]);

  // Restart level
  const restartLevel = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;

    const levelData = LEVELS.find(l => l.id === gameState.currentLevel);
    if (!levelData) return;

    await engine.loadLevel(levelData);
    engine.setScreen('playing');
    const s = engine.getState();
    setGameState(s);
    setScreen(s.screen);
  }, [gameState.currentLevel]);

  // Canvas click handler for title screen
  const handleCanvasClick = useCallback(() => {
    if (screen === 'title') {
      startGame();
    }
  }, [screen, startGame]);

  // Current level data for display
  const currentLevelData = LEVELS.find(l => l.id === gameState.currentLevel);

  // Initialize engine
  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;
    audioRef.current = new AudioManager();

    engine.onStateChange = (state) => {
      setGameState({ ...state });
      setScreen(state.screen);
      if (state.screen === 'playing') {
        const level = LEVELS.find(l => l.id === state.currentLevel);
        if (level) {
          audioRef.current?.startAmbient(level.theme);
          setCurrentLevelName(level.name);
          setCurrentLevelSubtitle(level.subtitle);
          setLevelStartAnim(true);
          setTimeout(() => setLevelStartAnim(false), 3000);
          if ('ontouchstart' in window) {
            setTouchHintVisible(true);
            setTimeout(() => setTouchHintVisible(false), 5000);
          }
        }
      }
    };

    engine.onDeath = () => {
      audioRef.current?.playDeath();
    };

    engine.onCollectible = (_type: string) => {
      audioRef.current?.playCollect();
    };

    engine.start();

    // Load title assets
    engine.loadImage('/assets/title-art.jpg');
    engine.loadImage('/assets/player-idle.png');

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      engine.stop();
      audioRef.current?.destroy();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Keyboard input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      keysPressed.current.add(e.code);
      updateKeyboardInput();

      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.code);
      updateKeyboardInput();
    };

    const updateKeyboardInput = () => {
      const keys = keysPressed.current;
      const input: InputState = {
        left: keys.has('ArrowLeft') || keys.has('KeyA'),
        right: keys.has('ArrowRight') || keys.has('KeyD'),
        up: keys.has('ArrowUp') || keys.has('KeyW'),
        down: keys.has('ArrowDown') || keys.has('KeyS'),
        jump: keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW'),
        action: keys.has('KeyE') || keys.has('ShiftLeft'),
        pause: keys.has('Escape') || keys.has('KeyP'),
      };
      inputRef.current = input;
      engineRef.current?.handleInput(input);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
        onClick={handleCanvasClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      />

      {/* Touch Feedback Visuals */}
      {screen === 'playing' && touchFeedback && (
        <div className="absolute inset-0 pointer-events-none z-[5]">
          {touchFeedback === 'left' && (
            <div className="absolute left-0 top-0 bottom-0 w-1/3 bg-gradient-to-r from-white/10 to-transparent animate-pulse" />
          )}
          {touchFeedback === 'right' && (
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-white/10 to-transparent animate-pulse" />
          )}
          {touchFeedback === 'jump' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 border-2 border-white/30 rounded-full animate-ping" />
            </div>
          )}
        </div>
      )}

      {/* Touch Tutorial Hint */}
      {touchHintVisible && (
        <div className="absolute inset-0 pointer-events-none z-[15] flex items-center justify-center animate-fade-in">
          <div className="text-center">
            <div className="flex gap-32 mb-8">
              <div className="text-white/30 text-xs tracking-widest">
                <div className="w-20 h-32 border border-white/20 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <ChevronRight className="rotate-180" size={20} />
                </div>
                TOUCH LEFT
              </div>
              <div className="text-white/30 text-xs tracking-widest">
                <div className="w-20 h-32 border border-white/20 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <ChevronRight size={20} />
                </div>
                TOUCH RIGHT
              </div>
            </div>
            <div className="text-white/30 text-xs tracking-widest">
              <div className="w-32 h-20 border border-white/20 rounded-lg mx-auto mb-2 flex items-center justify-center">
                <span className="text-lg">&#8593;</span>
              </div>
              SWIPE UP TO JUMP
            </div>
          </div>
        </div>
      )}

      {/* Level Start Animation */}
      {levelStartAnim && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
          <div className="text-center animate-fade-in">
            <h2 className="text-white text-4xl font-bold tracking-[0.3em] mb-2 opacity-0 animate-slide-up"
                style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
              {currentLevelName}
            </h2>
            <p className="text-white/50 text-lg tracking-widest opacity-0 animate-slide-up"
               style={{ animationDelay: '0.8s', animationFillMode: 'forwards' }}>
              {currentLevelSubtitle}
            </p>
          </div>
        </div>
      )}

      {/* Title Screen UI */}
      {screen === 'title' && (
        <div className="absolute inset-0 z-10 pointer-events-none">
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 text-center">
            <button
              onClick={startGame}
              className="pointer-events-auto px-8 py-3 border border-white/30 text-white/70 hover:text-white hover:border-white/60 transition-all duration-300 tracking-[0.2em] text-sm mb-4 flex items-center gap-2 mx-auto"
            >
              <Play size={16} />
              BEGIN JOURNEY
            </button>
            <button
              onClick={() => setShowControls(!showControls)}
              className="pointer-events-auto px-8 py-3 border border-white/20 text-white/40 hover:text-white/70 hover:border-white/40 transition-all duration-300 tracking-[0.15em] text-xs flex items-center gap-2 mx-auto"
            >
              <ChevronRight size={14} />
              CONTROLS
            </button>
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/20 text-xs tracking-widest">
            A GAME BY FAHAD MOHAMED
          </div>
        </div>
      )}

      {/* Controls Panel */}
      {showControls && (
        <div className="absolute inset-0 z-30 bg-black/80 flex items-center justify-center" onClick={() => setShowControls(false)}>
          <div className="border border-white/20 p-8 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-white text-xl tracking-[0.3em] mb-6 text-center">CONTROLS</h3>
            <div className="space-y-4 text-white/60 text-sm">
              <div className="border-b border-white/10 pb-3">
                <div className="text-white/40 text-xs tracking-widest mb-2">DESKTOP</div>
                <div className="flex justify-between"><span>Move</span><span className="text-white/40 font-mono">A / D or ARROWS</span></div>
                <div className="flex justify-between"><span>Jump</span><span className="text-white/40 font-mono">SPACE or W or UP</span></div>
                <div className="flex justify-between"><span>Interact</span><span className="text-white/40 font-mono">E or SHIFT</span></div>
                <div className="flex justify-between"><span>Pause</span><span className="text-white/40 font-mono">ESC</span></div>
              </div>
              <div>
                <div className="text-white/40 text-xs tracking-widest mb-2">MOBILE</div>
                <div className="flex justify-between"><span>Move Left</span><span className="text-white/40 font-mono">TOUCH LEFT SIDE</span></div>
                <div className="flex justify-between"><span>Move Right</span><span className="text-white/40 font-mono">TOUCH RIGHT SIDE</span></div>
                <div className="flex justify-between"><span>Jump</span><span className="text-white/40 font-mono">SWIPE UP</span></div>
                <div className="flex justify-between"><span>Push</span><span className="text-white/40 font-mono">SWIPE TOWARD OBJECT</span></div>
                <div className="flex justify-between"><span>Pause</span><span className="text-white/40 font-mono">TWO-FINGER TAP</span></div>
              </div>
            </div>
            <button
              onClick={() => setShowControls(false)}
              className="mt-6 w-full py-2 border border-white/20 text-white/50 hover:text-white hover:border-white/40 transition-all text-xs tracking-widest"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}

      {/* HUD - Playing */}
      {(screen === 'playing' || screen === 'paused') && (
        <div className="absolute top-0 left-0 right-0 z-10 pointer-events-none">
          <div className="flex justify-between items-start p-4">
            <div className="flex items-center gap-2 text-white/40">
              <Skull size={14} />
              <span className="text-xs font-mono tracking-wider">{gameState.deaths}</span>
            </div>
            <div className="text-center">
              <div className="text-white/50 text-xs tracking-[0.2em]">{currentLevelData?.name}</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-white/40">
                <Sparkles size={14} />
                <span className="text-xs font-mono tracking-wider">
                  {gameState.collectiblesFound}/{gameState.totalCollectibles}
                </span>
              </div>
              <button
                onClick={toggleMute}
                className="pointer-events-auto text-white/40 hover:text-white/70 transition-colors"
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <button
                onClick={togglePause}
                className="pointer-events-auto text-white/40 hover:text-white/70 transition-colors"
              >
                <Pause size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause Menu */}
      {screen === 'paused' && (
        <div className="absolute inset-0 z-20 bg-black/70 flex items-center justify-center">
          <div className="border border-white/20 p-8 max-w-sm w-full mx-4 bg-black/50">
            <h3 className="text-white text-2xl tracking-[0.3em] mb-8 text-center">PAUSED</h3>
            <div className="space-y-3">
              <button
                onClick={togglePause}
                className="w-full py-3 border border-white/30 text-white/70 hover:text-white hover:border-white/60 transition-all duration-300 tracking-[0.2em] text-sm flex items-center justify-center gap-2"
              >
                <Play size={16} />
                RESUME
              </button>
              <button
                onClick={restartLevel}
                className="w-full py-3 border border-white/20 text-white/50 hover:text-white/70 hover:border-white/40 transition-all duration-300 tracking-[0.15em] text-sm flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} />
                RESTART LEVEL
              </button>
              <button
                onClick={toggleMute}
                className="w-full py-3 border border-white/20 text-white/50 hover:text-white/70 hover:border-white/40 transition-all duration-300 tracking-[0.15em] text-sm flex items-center justify-center gap-2"
              >
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                {muted ? 'UNMUTE' : 'MUTE'}
              </button>
              <button
                onClick={returnToTitle}
                className="w-full py-3 border border-white/20 text-white/50 hover:text-white/70 hover:border-white/40 transition-all duration-300 tracking-[0.15em] text-sm flex items-center justify-center gap-2"
              >
                <Home size={14} />
                QUIT TO MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Complete Screen */}
      {screen === 'level-complete' && (
        <div className="absolute inset-0 z-20 bg-black/80 flex items-center justify-center">
          <div className="border border-white/20 p-8 max-w-md w-full mx-4 text-center">
            <Trophy className="mx-auto mb-4 text-white/60" size={32} />
            <h3 className="text-white text-2xl tracking-[0.3em] mb-2">LEVEL COMPLETE</h3>
            <p className="text-white/40 text-sm tracking-widest mb-6">{currentLevelData?.name}</p>
            <div className="flex justify-center gap-8 mb-8 text-white/50 text-xs">
              <div className="flex items-center gap-2">
                <Skull size={12} />
                <span>{gameState.deaths} deaths</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles size={12} />
                <span>{gameState.collectiblesFound} runes</span>
              </div>
            </div>
            <button
              onClick={nextLevel}
              className="px-8 py-3 border border-white/30 text-white/70 hover:text-white hover:border-white/60 transition-all duration-300 tracking-[0.2em] text-sm flex items-center gap-2 mx-auto"
            >
              <ChevronRight size={16} />
              CONTINUE
            </button>
          </div>
        </div>
      )}

      {/* Credits / Game Complete */}
      {screen === 'credits' && (
        <div className="absolute inset-0 z-20 bg-black flex items-center justify-center">
          <div className="text-center max-w-lg mx-4">
            <h2 className="text-white text-5xl tracking-[0.4em] mb-4 animate-pulse">SIGNO</h2>
            <p className="text-white/40 text-sm tracking-[0.2em] mb-12">THE JOURNEY ENDS</p>
            <div className="border border-white/10 p-6 mb-8">
              <div className="text-white/60 text-xs tracking-widest mb-4">FINAL STATISTICS</div>
              <div className="grid grid-cols-3 gap-6 text-white/50 text-xs">
                <div>
                  <div className="text-2xl text-white/70 font-mono mb-1">{gameState.deaths}</div>
                  <div className="tracking-wider">DEATHS</div>
                </div>
                <div>
                  <div className="text-2xl text-white/70 font-mono mb-1">{gameState.collectiblesFound}</div>
                  <div className="tracking-wider">RUNES</div>
                </div>
                <div>
                  <div className="text-2xl text-white/70 font-mono mb-1">
                    {Math.floor(gameState.timeElapsed / 60)}:{String(Math.floor(gameState.timeElapsed % 60)).padStart(2, '0')}
                  </div>
                  <div className="tracking-wider">TIME</div>
                </div>
              </div>
            </div>
            <div className="text-white/30 text-xs tracking-[0.3em] mb-8">
              DEVELOPED BY FAHAD MOHAMED
            </div>
            <button
              onClick={returnToTitle}
              className="px-8 py-3 border border-white/30 text-white/70 hover:text-white hover:border-white/60 transition-all duration-300 tracking-[0.2em] text-sm"
            >
              RETURN TO TITLE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game;
