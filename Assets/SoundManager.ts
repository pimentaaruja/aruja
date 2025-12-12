/**
 * GoldSignal Pro - Sound Manager
 * Centralized audio playback management with volume control and preloading
 * 
 * Usage:
 * const soundManager = new SoundManager();
 * soundManager.play('tp-hit');
 * soundManager.setVolume(0.5);
 * soundManager.stop();
 */

import { SOUNDS, SOUND_VOLUMES } from './IconResources';

// ============================================================================
// TYPES
// ============================================================================

type SoundKey = keyof typeof SOUNDS;
type VolumeLevel = keyof typeof SOUND_VOLUMES;

interface SoundPlayConfig {
  volume?: number;
  loop?: boolean;
  rate?: number;
  onEnd?: () => void;
}

interface PreloadedSound {
  audio: HTMLAudioElement;
  loaded: boolean;
  error?: Error;
}

// ============================================================================
// SOUND MANAGER CLASS
// ============================================================================

class SoundManager {
  private currentAudio: HTMLAudioElement | null = null;
  private preloadedSounds: Map<SoundKey, PreloadedSound> = new Map();
  private globalVolume: number = SOUND_VOLUMES.NORMAL;
  private enabled: boolean = true;
  private playbackHistory: SoundKey[] = [];

  /**
   * Initialize Sound Manager
   */
  constructor() {
    this.initializeAudioContext();
  }

  /**
   * Initialize Web Audio API context
   */
  private initializeAudioContext(): void {
    if (typeof window === 'undefined') return;

    // Detect user preference for muted audio
    const prefersMuted = localStorage.getItem('goldsignal-audio-muted') === 'true';
    this.enabled = !prefersMuted;

    // Handle user interaction requirement for audio playback
    const enableAudio = () => {
      this.enabled = true;
      document.removeEventListener('click', enableAudio);
      document.removeEventListener('keydown', enableAudio);
    };

    if (!this.enabled) {
      document.addEventListener('click', enableAudio);
      document.addEventListener('keydown', enableAudio);
    }
  }

  /**
   * Play a sound by key
   */
  public play(
    soundKey: SoundKey,
    config: SoundPlayConfig = {}
  ): HTMLAudioElement | null {
    if (!this.enabled) {
      console.debug('[SoundManager] Audio disabled');
      return null;
    }

    try {
      const soundPath = SOUNDS[soundKey];
      if (!soundPath) {
        console.warn(`[SoundManager] Sound not found: ${soundKey}`);
        return null;
      }

      // Stop previous audio if still playing
      if (this.currentAudio && !this.currentAudio.paused) {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      }

      // Create or get preloaded audio
      let audio: HTMLAudioElement;
      if (this.preloadedSounds.has(soundKey)) {
        const preloaded = this.preloadedSounds.get(soundKey)!;
        if (preloaded.error) {
          console.error(`[SoundManager] Preloaded sound failed: ${soundKey}`, preloaded.error);
          return null;
        }
        audio = preloaded.audio.cloneNode() as HTMLAudioElement;
      } else {
        audio = new Audio(soundPath);
      }

      // Apply configuration
      const volume = config.volume ?? this.globalVolume;
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.loop = config.loop ?? false;
      audio.playbackRate = config.rate ?? 1;

      // Handle end callback
      if (config.onEnd) {
        audio.addEventListener('ended', config.onEnd, { once: true });
      }

      // Play audio
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(err => {
          console.error(`[SoundManager] Playback failed: ${soundKey}`, err);
        });
      }

      // Track current audio and history
      this.currentAudio = audio;
      this.playbackHistory.push(soundKey);

      return audio;
    } catch (error) {
      console.error(`[SoundManager] Error playing sound: ${soundKey}`, error);
      return null;
    }
  }

  /**
   * Play sound from file path (non-indexed)
   */
  public playFromPath(
    filePath: string,
    config: SoundPlayConfig = {}
  ): HTMLAudioElement | null {
    if (!this.enabled) {
      console.debug('[SoundManager] Audio disabled');
      return null;
    }

    try {
      const audio = new Audio(filePath);

      const volume = config.volume ?? this.globalVolume;
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.loop = config.loop ?? false;
      audio.playbackRate = config.rate ?? 1;

      if (config.onEnd) {
        audio.addEventListener('ended', config.onEnd, { once: true });
      }

      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(err => {
          console.error('[SoundManager] Playback failed', err);
        });
      }

      this.currentAudio = audio;
      return audio;
    } catch (error) {
      console.error('[SoundManager] Error playing sound from path', error);
      return null;
    }
  }

  /**
   * Stop currently playing audio
   */
  public stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  /**
   * Pause currently playing audio
   */
  public pause(): void {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
    }
  }

  /**
   * Resume paused audio
   */
  public resume(): void {
    if (this.currentAudio && this.currentAudio.paused) {
      this.currentAudio.play();
    }
  }

  /**
   * Set global volume level (0-1)
   */
  public setVolume(level: number | VolumeLevel): void {
    if (typeof level === 'string') {
      this.globalVolume = SOUND_VOLUMES[level];
    } else {
      this.globalVolume = Math.max(0, Math.min(1, level));
    }

    // Apply to current audio if playing
    if (this.currentAudio) {
      this.currentAudio.volume = this.globalVolume;
    }
  }

  /**
   * Get current global volume
   */
  public getVolume(): number {
    return this.globalVolume;
  }

  /**
   * Mute all audio
   */
  public mute(): void {
    this.enabled = false;
    localStorage.setItem('goldsignal-audio-muted', 'true');
    this.stop();
  }

  /**
   * Unmute audio
   */
  public unmute(): void {
    this.enabled = true;
    localStorage.removeItem('goldsignal-audio-muted');
  }

  /**
   * Check if audio is enabled
   */
  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Check if audio is currently playing
   */
  public isPlaying(): boolean {
    return this.currentAudio !== null && !this.currentAudio.paused;
  }

  /**
   * Preload a sound for faster playback
   */
  public async preload(soundKey: SoundKey): Promise<boolean> {
    try {
      if (this.preloadedSounds.has(soundKey)) {
        const preloaded = this.preloadedSounds.get(soundKey)!;
        return preloaded.loaded && !preloaded.error;
      }

      const soundPath = SOUNDS[soundKey];
      if (!soundPath) {
        console.warn(`[SoundManager] Sound not found for preload: ${soundKey}`);
        return false;
      }

      const audio = new Audio(soundPath);

      return new Promise(resolve => {
        const handleCanPlay = () => {
          this.preloadedSounds.set(soundKey, {
            audio,
            loaded: true,
            error: undefined,
          });
          cleanup();
          resolve(true);
        };

        const handleError = (error: Event) => {
          const errorObj = new Error(`Failed to preload sound: ${soundKey}`);
          this.preloadedSounds.set(soundKey, {
            audio,
            loaded: false,
            error: errorObj,
          });
          console.error(errorObj);
          cleanup();
          resolve(false);
        };

        const cleanup = () => {
          audio.removeEventListener('canplay', handleCanPlay);
          audio.removeEventListener('error', handleError);
        };

        audio.addEventListener('canplay', handleCanPlay, { once: true });
        audio.addEventListener('error', handleError, { once: true });

        // Trigger loading
        audio.load();
      });
    } catch (error) {
      console.error(`[SoundManager] Preload failed: ${soundKey}`, error);
      return false;
    }
  }

  /**
   * Preload all available sounds
   */
  public async preloadAll(): Promise<Map<SoundKey, boolean>> {
    const results = new Map<SoundKey, boolean>();

    for (const soundKey of Object.keys(SOUNDS) as SoundKey[]) {
      const success = await this.preload(soundKey);
      results.set(soundKey, success);
    }

    return results;
  }

  /**
   * Clear preloaded sounds to free memory
   */
  public clearPreloaded(): void {
    this.preloadedSounds.clear();
  }

  /**
   * Get playback history
   */
  public getHistory(limit?: number): SoundKey[] {
    if (limit === undefined) {
      return [...this.playbackHistory];
    }
    return this.playbackHistory.slice(-limit);
  }

  /**
   * Clear playback history
   */
  public clearHistory(): void {
    this.playbackHistory = [];
  }

  /**
   * Get statistics
   */
  public getStats() {
    const soundCounts = new Map<SoundKey, number>();
    for (const sound of this.playbackHistory) {
      soundCounts.set(sound, (soundCounts.get(sound) || 0) + 1);
    }

    return {
      totalPlayed: this.playbackHistory.length,
      uniqueSounds: soundCounts.size,
      preloadedSounds: this.preloadedSounds.size,
      soundCounts: Object.fromEntries(soundCounts),
    };
  }

  /**
   * Dispose of manager and cleanup resources
   */
  public dispose(): void {
    this.stop();
    this.clearPreloaded();
    this.clearHistory();
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let instance: SoundManager | null = null;

/**
 * Get or create singleton SoundManager instance
 */
export function getSoundManager(): SoundManager {
  if (!instance) {
    instance = new SoundManager();
  }
  return instance;
}

// ============================================================================
// CONVENIENCE FUNCTIONS
// ============================================================================

/**
 * Play a sound effect
 */
export function playSound(
  soundKey: SoundKey,
  config?: SoundPlayConfig
): HTMLAudioElement | null {
  return getSoundManager().play(soundKey, config);
}

/**
 * Play sound from custom path
 */
export function playSoundFromPath(
  filePath: string,
  config?: SoundPlayConfig
): HTMLAudioElement | null {
  return getSoundManager().playFromPath(filePath, config);
}

/**
 * Stop sound playback
 */
export function stopSound(): void {
  getSoundManager().stop();
}

/**
 * Preload a sound for instant playback
 */
export async function preloadSound(soundKey: SoundKey): Promise<boolean> {
  return getSoundManager().preload(soundKey);
}

/**
 * Preload all sounds
 */
export async function preloadAllSounds(): Promise<Map<SoundKey, boolean>> {
  return getSoundManager().preloadAll();
}

/**
 * Set global volume
 */
export function setSoundVolume(level: number | VolumeLevel): void {
  getSoundManager().setVolume(level);
}

/**
 * Mute audio
 */
export function muteAudio(): void {
  getSoundManager().mute();
}

/**
 * Unmute audio
 */
export function unmuteAudio(): void {
  getSoundManager().unmute();
}

/**
 * Check if audio is enabled
 */
export function isAudioEnabled(): boolean {
  return getSoundManager().isEnabled();
}

/**
 * Export Sound Manager for advanced usage
 */
export default SoundManager;
export { SoundManager };
