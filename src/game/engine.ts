import { Category, getCategoryWords, saveHighScore } from '../data/categories';
import { soundEngine, vibrateDevice } from '../audio/soundEngine';

export const WORD_TIME_MS = 20_000; // 20 seconds per word
export const ROUND_TIME_MS = 120_000; // 2 minutes total round
const COUNTDOWN_SECONDS = 3;
const TIMEOUT_FLASH_MS = 700;
const SWIPE_TRANSITION_MS = 220;

export type GameScreen = 'home' | 'countdown' | 'playing' | 'results';
export type WordOutcome = 'point' | 'skip' | 'timeout';

export interface WordHistoryEntry {
  word: string;
  outcome: WordOutcome;
}

export interface GameSnapshot {
  screen: GameScreen;
  category: Category | null;
  countdownValue: number;
  currentWord: string;
  score: number;
  streak: number;
  skippedCount: number;
  timeoutCount: number;
  wordRemainingMs: number;
  roundRemainingMs: number;
  feedbackState: 'none' | 'point' | 'skip' | 'timeout';
  history: WordHistoryEntry[];
  isNewRecord: boolean;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

function shuffleWords(words: string[], avoidFirst?: string): string[] {
  const arr = [...words];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirst && arr.length > 1 && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

export class GameEngine {
  private screen: GameScreen = 'home';
  private category: Category | null = null;
  private deck: string[] = [];
  private deckIndex = 0;

  private countdownValue = COUNTDOWN_SECONDS;
  private countdownTimerId: number | null = null;

  private currentWord = '';
  private score = 0;
  private streak = 0;
  private skippedCount = 0;
  private timeoutCount = 0;
  private history: WordHistoryEntry[] = [];
  private isNewRecord = false;

  private roundEndAt = 0;
  private wordEndAt = 0;
  private wordRemainingMs = WORD_TIME_MS;
  private roundRemainingMs = ROUND_TIME_MS;
  private lastUrgentSecond = -1;
  private lastRoundUrgentSecond = -1;

  private feedbackState: 'none' | 'point' | 'skip' | 'timeout' = 'none';
  private transitionTimerId: number | null = null;
  private rafId: number | null = null;
  private wakeLock: WakeLockSentinelLike | null = null;

  private onChange: (snapshot: GameSnapshot) => void;
  private onTick: (snapshot: GameSnapshot) => void;

  constructor(
    onChange: (snapshot: GameSnapshot) => void,
    onTick: (snapshot: GameSnapshot) => void
  ) {
    this.onChange = onChange;
    this.onTick = onTick;
  }

  public getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      category: this.category,
      countdownValue: this.countdownValue,
      currentWord: this.currentWord,
      score: this.score,
      streak: this.streak,
      skippedCount: this.skippedCount,
      timeoutCount: this.timeoutCount,
      wordRemainingMs: Math.max(0, Math.min(this.wordRemainingMs, this.roundRemainingMs)),
      roundRemainingMs: Math.max(0, this.roundRemainingMs),
      feedbackState: this.feedbackState,
      history: this.history,
      isNewRecord: this.isNewRecord
    };
  }

  public canSwipe(): boolean {
    return this.screen === 'playing' && this.feedbackState === 'none';
  }

  public startGame(category: Category): void {
    this.cleanupTimers();
    soundEngine.unlock();
    this.acquireWakeLock();

    const pool = getCategoryWords(category.id);
    if (pool.length === 0) return;

    this.category = category;
    this.deck = shuffleWords(pool);
    this.deckIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.skippedCount = 0;
    this.timeoutCount = 0;
    this.history = [];
    this.isNewRecord = false;
    this.feedbackState = 'none';
    this.wordRemainingMs = WORD_TIME_MS;
    this.roundRemainingMs = ROUND_TIME_MS;
    this.lastUrgentSecond = -1;
    this.lastRoundUrgentSecond = -1;

    this.screen = 'countdown';
    this.countdownValue = COUNTDOWN_SECONDS;
    soundEngine.playCountdownTick(false);
    vibrateDevice(35);
    this.onChange(this.getSnapshot());

    this.countdownTimerId = window.setInterval(() => {
      this.countdownValue -= 1;
      if (this.countdownValue > 0) {
        soundEngine.playCountdownTick(false);
        vibrateDevice(35);
        this.onChange(this.getSnapshot());
      } else {
        if (this.countdownTimerId !== null) {
          clearInterval(this.countdownTimerId);
          this.countdownTimerId = null;
        }
        soundEngine.playCountdownTick(true);
        vibrateDevice([40, 30, 60]);
        this.beginRound();
      }
    }, 900);
  }

  private beginRound(): void {
    const now = performance.now();
    this.screen = 'playing';
    this.roundEndAt = now + ROUND_TIME_MS;
    this.roundRemainingMs = ROUND_TIME_MS;
    this.loadNextWord(now);
    this.onChange(this.getSnapshot());
    this.startLoop();
  }

  private drawWord(): string {
    if (this.deckIndex >= this.deck.length && this.category) {
      const pool = getCategoryWords(this.category.id);
      this.deck = shuffleWords(pool, this.currentWord);
      this.deckIndex = 0;
    }
    const next = this.deck[this.deckIndex];
    this.deckIndex += 1;
    return next;
  }

  private loadNextWord(now: number): void {
    this.currentWord = this.drawWord();
    this.wordEndAt = now + WORD_TIME_MS;
    this.wordRemainingMs = WORD_TIME_MS;
    this.feedbackState = 'none';
    this.lastUrgentSecond = -1;
  }

  public recordPoint(): void {
    if (!this.canSwipe()) return;
    this.score += 1;
    this.streak += 1;
    this.history.push({ word: this.currentWord, outcome: 'point' });
    this.feedbackState = 'point';
    soundEngine.playPoint();
    vibrateDevice([45, 35, 75]);
    this.onChange(this.getSnapshot());
    this.scheduleNextWord(SWIPE_TRANSITION_MS);
  }

  public recordSkip(): void {
    if (!this.canSwipe()) return;
    this.streak = 0;
    this.skippedCount += 1;
    this.history.push({ word: this.currentWord, outcome: 'skip' });
    this.feedbackState = 'skip';
    soundEngine.playSkip();
    vibrateDevice([80, 45, 55]);
    this.onChange(this.getSnapshot());
    this.scheduleNextWord(SWIPE_TRANSITION_MS);
  }

  private handleWordTimeout(): void {
    this.streak = 0;
    this.timeoutCount += 1;
    this.history.push({ word: this.currentWord, outcome: 'timeout' });
    this.feedbackState = 'timeout';
    this.wordRemainingMs = 0;
    soundEngine.playWordTimeoutAlarm();
    vibrateDevice([180, 70, 180, 70, 220]);
    this.onChange(this.getSnapshot());
    this.scheduleNextWord(TIMEOUT_FLASH_MS);
  }

  private scheduleNextWord(delayMs: number): void {
    if (this.transitionTimerId !== null) {
      clearTimeout(this.transitionTimerId);
    }
    this.transitionTimerId = window.setTimeout(() => {
      this.transitionTimerId = null;
      if (this.screen !== 'playing') return;

      const now = performance.now();
      this.roundRemainingMs = Math.max(0, this.roundEndAt - now);
      if (this.roundRemainingMs <= 0) {
        this.finishRound();
        return;
      }

      this.loadNextWord(now);
      this.onChange(this.getSnapshot());
    }, delayMs);
  }

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.screen !== 'playing') return;

      this.roundRemainingMs = Math.max(0, this.roundEndAt - now);
      if (this.roundRemainingMs <= 0) {
        this.finishRound();
        return;
      }

      // Final 10 seconds of the round: haptic heartbeat every second (+ urgent tick)
      const roundSecCeil = Math.ceil(this.roundRemainingMs / 1000);
      let playedTickThisFrame = false;
      if (roundSecCeil <= 10 && roundSecCeil >= 1 && roundSecCeil !== this.lastRoundUrgentSecond) {
        this.lastRoundUrgentSecond = roundSecCeil;
        vibrateDevice(roundSecCeil <= 3 ? [85, 40, 85] : 65);
        soundEngine.playUrgentTick();
        playedTickThisFrame = true;
      }

      if (this.feedbackState === 'none') {
        this.wordRemainingMs = Math.max(0, this.wordEndAt - now);
        const effectiveWordMs = Math.min(this.wordRemainingMs, this.roundRemainingMs);
        const secCeil = Math.ceil(effectiveWordMs / 1000);

        if (secCeil <= 5 && secCeil >= 1 && secCeil !== this.lastUrgentSecond) {
          this.lastUrgentSecond = secCeil;
          if (!playedTickThisFrame) {
            soundEngine.playUrgentTick();
          }
        }

        if (this.wordRemainingMs <= 0) {
          this.handleWordTimeout();
        }
      }

      this.onTick(this.getSnapshot());
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private finishRound(): void {
    this.cleanupTimers();
    this.releaseWakeLock();
    this.screen = 'results';
    this.roundRemainingMs = 0;
    this.wordRemainingMs = 0;
    this.feedbackState = 'none';

    if (this.category) {
      this.isNewRecord = saveHighScore(this.category.id, this.score);
    }

    soundEngine.playRoundEndAlarm();
    vibrateDevice([120, 60, 120, 60, 320]);
    this.onChange(this.getSnapshot());
  }

  public exitToHome(): void {
    this.cleanupTimers();
    this.releaseWakeLock();
    this.screen = 'home';
    this.feedbackState = 'none';
    this.onChange(this.getSnapshot());
  }

  private cleanupTimers(): void {
    if (this.countdownTimerId !== null) {
      clearInterval(this.countdownTimerId);
      this.countdownTimerId = null;
    }
    if (this.transitionTimerId !== null) {
      clearTimeout(this.transitionTimerId);
      this.transitionTimerId = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private async acquireWakeLock(): Promise<void> {
    try {
      const nav = navigator as unknown as {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      if (nav.wakeLock) {
        this.wakeLock = await nav.wakeLock.request('screen');
      }
    } catch {
      // Optional enhancement; ignore if denied or unsupported
    }
  }

  private releaseWakeLock(): void {
    if (!this.wakeLock) return;
    this.wakeLock.release().catch(() => {});
    this.wakeLock = null;
  }
}
