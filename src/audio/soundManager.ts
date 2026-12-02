/**
 * Procedural Web Audio Sound Synthesizer for Subway Safar
 * Zero external audio files (100% procedural Web Audio API)
 */

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isMusicPlaying: boolean = false;
  private bgmIntervalId: number | null = null;
  private currentStep: number = 0;
  private coinPitchIndex: number = 0;
  private coinResetTimeout: number | null = null;
  private jetpackOsc: OscillatorNode | null = null;
  private jetpackGain: GainNode | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private duckTimeoutId: number | null = null;

  constructor() {
    // Check saved mute preference
    const saved = localStorage.getItem('subway_safar_muted');
    this.isMuted = saved === 'true';

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    }
  }

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();

      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.gain.setValueAtTime(this.isMuted ? 0 : 0.24, this.ctx.currentTime);
      this.sfxGain.gain.setValueAtTime(this.isMuted ? 0 : 0.45, this.ctx.currentTime);

      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    localStorage.setItem('subway_safar_muted', String(muted));
    if (muted) {
      this.stopSpeech();
    }
    if (this.ctx && this.musicGain && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.setValueAtTime(muted ? 0 : 0.24, now);
      this.sfxGain.gain.setValueAtTime(muted ? 0 : 0.45, now);
    }
  }

  private duckMusic(duck: boolean) {
    if (!this.ctx || !this.musicGain || this.isMuted) return;
    const now = this.ctx.currentTime;
    const targetGain = duck ? 0.06 : 0.24;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  public stopSpeech() {
    if (this.duckTimeoutId) {
      clearTimeout(this.duckTimeoutId);
      this.duckTimeoutId = null;
    }
    this.duckMusic(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public speakDialogue(spokenHindiText: string, speaker: 'MODI' | 'RAHUL') {
    if (this.isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const voices =
        this.cachedVoices.length > 0 ? this.cachedVoices : window.speechSynthesis.getVoices();

      const hiVoices = voices.filter((v) => /hi[-_]?IN/i.test(v.lang));
      const enInVoices = voices.filter((v) => /en[-_]?IN/i.test(v.lang));

      // Prefer natural/male Hindi voices, and pick two different ones if available
      const preferredModiVoice =
        hiVoices.find((v) => /madhur|prabhat|male|google|natural/i.test(v.name)) ||
        hiVoices[0] ||
        enInVoices[0];
      const preferredRahulVoice =
        hiVoices.find((v) => v !== preferredModiVoice && !/female|swara|lekha/i.test(v.name)) ||
        hiVoices[1] ||
        hiVoices[0] ||
        enInVoices[0];

      const utter = new SpeechSynthesisUtterance(spokenHindiText);
      const chosenVoice = speaker === 'MODI' ? preferredModiVoice : preferredRahulVoice;
      if (chosenVoice) {
        utter.voice = chosenVoice;
        utter.lang = chosenVoice.lang;
      } else {
        utter.lang = 'hi-IN';
      }

      if (speaker === 'MODI') {
        utter.pitch = 0.78; // Deeper authoritative tone
        utter.rate = 0.94; // Measured speech cadence
      } else {
        utter.pitch = 1.15; // Higher energetic tone
        utter.rate = 1.08;
      }
      utter.volume = 1.0;

      this.duckMusic(true);
      if (this.duckTimeoutId) clearTimeout(this.duckTimeoutId);

      const restore = () => {
        if (this.duckTimeoutId) {
          clearTimeout(this.duckTimeoutId);
          this.duckTimeoutId = null;
        }
        this.duckMusic(false);
      };

      utter.onend = restore;
      utter.onerror = restore;
      this.duckTimeoutId = window.setTimeout(restore, 4200);

      window.speechSynthesis.speak(utter);
    } catch {
      this.duckMusic(false);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  // --- Sound Effects ---

  public playJump() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.18);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playSlide() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Low whoosh noise using modulated oscillator
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.28);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playCoin() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]; // C, E, G, C, E, G
    const freq = notes[this.coinPitchIndex % notes.length];
    this.coinPitchIndex++;

    if (this.coinResetTimeout) clearTimeout(this.coinResetTimeout);
    this.coinResetTimeout = window.setTimeout(() => {
      this.coinPitchIndex = 0;
    }, 1200);

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playPowerup() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const notes = [440, 554.37, 659.25, 880, 1108.73];
    const now = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0.35, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.26);
    });
  }

  public playHoverboard() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playStumble() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(70, now + 0.22);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playCrash() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    // Impact punch
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.4);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.5);

    // Comic funny caught fanfare
    setTimeout(() => {
      this.playFunnyTataByeBye();
    }, 250);
  }

  private playFunnyTataByeBye() {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const now = this.ctx.currentTime;
    const comicNotes = [440, 415, 392, 330]; // slide down
    comicNotes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.16);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + i * 0.16 + 0.14);

      gain.gain.setValueAtTime(0.3, now + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.18);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + i * 0.16);
      osc.stop(now + i * 0.16 + 0.2);
    });
  }

  public startJetpackLoop() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.isMuted || this.jetpackOsc) return;

    const now = this.ctx.currentTime;
    this.jetpackOsc = this.ctx.createOscillator();
    this.jetpackGain = this.ctx.createGain();

    this.jetpackOsc.type = 'sawtooth';
    this.jetpackOsc.frequency.setValueAtTime(160, now);

    this.jetpackGain.gain.setValueAtTime(0.12, now);

    this.jetpackOsc.connect(this.jetpackGain);
    this.jetpackGain.connect(this.sfxGain);

    this.jetpackOsc.start();
  }

  public stopJetpackLoop() {
    if (this.jetpackOsc) {
      try {
        this.jetpackOsc.stop();
        this.jetpackOsc.disconnect();
      } catch {
        // ignore
      }
      this.jetpackOsc = null;
      this.jetpackGain = null;
    }
  }

  // --- Background Music (Indian Dholak/Bhangra Beat & Melodic Synth) ---

  public startMusic() {
    this.initContext();
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;

    const tempo = 138; // BPM
    const stepDuration = (60 / tempo) / 4; // 16th note

    // Indian melody pattern notes (Bhupali / Pentatonic: Sa, Re, Ga, Pa, Dha)
    // C4, D4, E4, G4, A4, C5, D5, E5
    const melodyScale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
    const bassScale = [65.41, 73.42, 82.41, 98.00, 110.00]; // C2, D2, E2, G2, A2

    const bassPattern = [
      0, -1, 0, -1,  3, -1, 4, -1,
      0, -1, 0, -1,  4, -1, 3, 2,
    ];

    const melodyPattern = [
      4, 5, 4, -1,  3, 4, 3, -1,
      2, 3, 2, -1,  0, 2, 4, 5,
      7, 5, 4, -1,  5, 4, 3, -1,
      4, 3, 2, -1,  0, 3, 2, 0,
    ];

    // Dholak accents (Kick / Dha, Snare / Ta, Hi-hat / Trik)
    this.bgmIntervalId = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.isMuted) {
        this.currentStep = (this.currentStep + 1) % 32;
        return;
      }

      const now = this.ctx.currentTime;
      const step16 = this.currentStep % 16;
      const step32 = this.currentStep % 32;

      // 1. Dholak Bass / Dha (Punchy kick on 0, 3, 6, 8, 11, 14 - syncopated bhangra rhythm)
      if (step16 === 0 || step16 === 6 || step16 === 8 || step16 === 11) {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();

        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(130, now);
        kickOsc.frequency.exponentialRampToValueAtTime(45, now + 0.1);

        kickGain.gain.setValueAtTime(0.5, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        kickOsc.connect(kickGain);
        kickGain.connect(this.musicGain);

        kickOsc.start(now);
        kickOsc.stop(now + 0.15);
      }

      // 2. High snap / Tabla 'Ta' on steps 4, 12
      if (step16 === 4 || step16 === 12) {
        const snareOsc = this.ctx.createOscillator();
        const snareGain = this.ctx.createGain();

        snareOsc.type = 'triangle';
        snareOsc.frequency.setValueAtTime(420, now);
        snareOsc.frequency.exponentialRampToValueAtTime(160, now + 0.08);

        snareGain.gain.setValueAtTime(0.28, now);
        snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        snareOsc.connect(snareGain);
        snareGain.connect(this.musicGain);

        snareOsc.start(now);
        snareOsc.stop(now + 0.11);
      }

      // 3. Shaker / Chimta rhythm on every 2nd step
      if (step16 % 2 === 1) {
        const hatOsc = this.ctx.createOscillator();
        const hatGain = this.ctx.createGain();

        hatOsc.type = 'square';
        hatOsc.frequency.setValueAtTime(3200, now);

        hatGain.gain.setValueAtTime(0.03, now);
        hatGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

        hatOsc.connect(hatGain);
        hatGain.connect(this.musicGain);

        hatOsc.start(now);
        hatOsc.stop(now + 0.05);
      }

      // 4. Bassline
      const bassNote = bassPattern[step16];
      if (bassNote !== -1) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();

        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bassScale[bassNote], now);

        bGain.gain.setValueAtTime(0.35, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 1.5);

        bOsc.connect(bGain);
        bGain.connect(this.musicGain);

        bOsc.start(now);
        bOsc.stop(now + stepDuration * 1.6);
      }

      // 5. Catchy lead melody
      const melNote = melodyPattern[step32];
      if (melNote !== -1) {
        const mOsc = this.ctx.createOscillator();
        const mGain = this.ctx.createGain();

        mOsc.type = 'sawtooth';
        mOsc.frequency.setValueAtTime(melodyScale[melNote], now);

        mGain.gain.setValueAtTime(0.12, now);
        mGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 1.2);

        mOsc.connect(mGain);
        mGain.connect(this.musicGain);

        mOsc.start(now);
        mOsc.stop(now + stepDuration * 1.3);
      }

      this.currentStep = (this.currentStep + 1) % 32;
    }, stepDuration * 1000);
  }

  public stopMusic() {
    if (this.bgmIntervalId !== null) {
      clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
    this.isMusicPlaying = false;
    this.currentStep = 0;
    this.stopJetpackLoop();
  }
}

export const soundManager = new SoundManager();
