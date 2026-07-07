// SIGNO LIMBO-style Gesture Controller
// Developed by Manus

import type { InputState } from './Types';

export class GestureController {
  private input: InputState;
  private canvas: HTMLCanvasElement;
  
  private touchStartPos: { x: number, y: number } | null = null;
  private touchCurrentPos: { x: number, y: number } | null = null;
  private lastTouchTime: number = 0;
  private isSwiping: boolean = false;
  private swipeThreshold: number = 30;
  private tapThreshold: number = 200; // ms

  constructor(canvas: HTMLCanvasElement, input: InputState) {
    this.canvas = canvas;
    this.input = input;
    this.setupListeners();
  }

  private setupListeners(): void {
    // Mouse events for desktop testing
    this.canvas.addEventListener('mousedown', this.handleStart.bind(this));
    window.addEventListener('mousemove', this.handleMove.bind(this));
    window.addEventListener('mouseup', this.handleEnd.bind(this));

    // Touch events for mobile
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleStart({ clientX: touch.clientX, clientY: touch.clientY } as MouseEvent);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleMove({ clientX: touch.clientX, clientY: touch.clientY } as MouseEvent);
    }, { passive: false });

    window.addEventListener('touchend', () => {
      this.handleEnd();
    }, { passive: false });

    // Keyboard fallback
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
  }

  private handleStart(e: MouseEvent): void {
    this.touchStartPos = { x: e.clientX, y: e.clientY };
    this.touchCurrentPos = { x: e.clientX, y: e.clientY };
    this.lastTouchTime = performance.now();
    this.isSwiping = false;
  }

  private handleMove(e: MouseEvent): void {
    if (!this.touchStartPos) return;
    this.touchCurrentPos = { x: e.clientX, y: e.clientY };

    const dx = this.touchCurrentPos.x - this.touchStartPos.x;
    const dy = this.touchCurrentPos.y - this.touchStartPos.y;

    // LIMBO Gesture Logic:
    // 1. Horizontal distance determines movement.
    // 2. Upward flick (dy < 0) triggers jump.
    // 3. Staying still while holding triggers 'action' (push/pull).

    if (Math.abs(dx) > this.swipeThreshold) {
      this.isSwiping = true;
      if (dx > 20) {
        this.input.right = true;
        this.input.left = false;
      } else if (dx < -20) {
        this.input.left = true;
        this.input.right = false;
      }
    }

    // Jump logic: Swipe up
    if (dy < -this.swipeThreshold * 2) {
      this.input.jump = true;
    }
  }

  private handleEnd(): void {
    const now = performance.now();
    const duration = now - this.lastTouchTime;

    // If it was a quick tap, trigger jump (alternative LIMBO style)
    if (!this.isSwiping && duration < this.tapThreshold) {
      this.input.jump = true;
      setTimeout(() => { this.input.jump = false; }, 100);
    }

    this.touchStartPos = null;
    this.touchCurrentPos = null;
    this.input.left = false;
    this.input.right = false;
    this.input.jump = false;
    this.input.action = false;
  }

  private handleKeyDown(e: KeyboardEvent): void {
    switch (e.key) {
      case 'ArrowLeft': case 'a': this.input.left = true; break;
      case 'ArrowRight': case 'd': this.input.right = true; break;
      case 'ArrowUp': case 'w': case ' ': this.input.jump = true; break;
      case 'ArrowDown': case 's': this.input.down = true; break;
      case 'e': case 'Control': this.input.action = true; break;
      case 'Escape': case 'p': this.input.pause = !this.input.pause; break;
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    switch (e.key) {
      case 'ArrowLeft': case 'a': this.input.left = false; break;
      case 'ArrowRight': case 'd': this.input.right = false; break;
      case 'ArrowUp': case 'w': case ' ': this.input.jump = false; break;
      case 'ArrowDown': case 's': this.input.down = false; break;
      case 'e': case 'Control': this.input.action = false; break;
    }
  }

  update(): void {
    // Action (push/pull) in LIMBO is often holding near an object
    // For gestures, we can treat a long press without much movement as 'action'
    if (this.touchStartPos && !this.isSwiping) {
      const now = performance.now();
      if (now - this.lastTouchTime > 300) {
        this.input.action = true;
      }
    }
  }
}
