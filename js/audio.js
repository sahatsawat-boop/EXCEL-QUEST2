/**
 * Web Audio API Sound Synthesizer & Retro 8-Bit Arcade BGM Engine
 * สร้างเสียงเอฟเฟกต์ (SFX) และดนตรีประกอบ (BGM) 8-Bit สไตล์เรโทรแบบ Procedural
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isSfxMuted = false;
    this.isBgmMuted = true; // ค่าเริ่มต้นปิดเพลงไว้ก่อนเพื่อความสงบในห้องเรียน
    this.bgmGain = null;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmVolume = 0.12;

    // ทำนอง 8-Bit Arcade Fantasy Melody (Square wave chiptune)
    this.melodyNotes = [
      261.63, 329.63, 392.00, 523.25, // C4, E4, G4, C5
      293.66, 349.23, 440.00, 587.33, // D4, F4, A4, D5
      329.63, 392.00, 493.88, 659.25, // E4, G4, B4, E5
      392.00, 493.88, 587.33, 783.99, // G4, B4, D5, G5
      440.00, 523.25, 659.25, 880.00, // A4, C5, E5, A5
      349.23, 440.00, 523.25, 698.46, // F4, A4, C5, F5
      392.00, 493.88, 587.33, 783.99, // G4, B4, D5, G5
      523.25, 659.25, 783.99, 1046.50 // C5, E5, G5, C6
    ];

    this.bassNotes = [
      130.81, 130.81, 146.83, 146.83,
      164.81, 164.81, 196.00, 196.00,
      220.00, 220.00, 174.61, 174.61,
      196.00, 196.00, 261.63, 261.63
    ];
  }

  _initContext() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
  }

  _resume() {
    this._initContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * สลับเปิด/ปิดเสียงทั้งหมด (Master Audio) ทั้งเพลงและเอฟเฟกต์
   */
  toggleMasterAudio() {
    this._resume();
    // ถ้าสถานะปัจจุบันปิดอยู่ทั้งคู่ หรือเปิดบางอย่าง -> สลับเปิดทั้งคู่ หรือปิดทั้งคู่
    const currentlyMuted = this.isSfxMuted && this.isBgmMuted;
    if (currentlyMuted) {
      this.isSfxMuted = false;
      this.isBgmMuted = false;
      this.startBgm();
      return true; // เสียงเปิดอยู่
    } else {
      this.isSfxMuted = true;
      this.isBgmMuted = true;
      this.stopBgm();
      return false; // ปิดเสียง
    }
  }

  isMasterMuted() {
    return this.isSfxMuted && this.isBgmMuted;
  }

  toggleSfx() {
    this.isSfxMuted = !this.isSfxMuted;
    return this.isSfxMuted;
  }

  /**
   * สลับเปิด/ปิดเพลงประกอบ 8-Bit BGM
   */
  toggleBgm() {
    this._resume();
    this.isBgmMuted = !this.isBgmMuted;

    if (this.isBgmMuted) {
      this.stopBgm();
    } else {
      this.startBgm();
    }

    return !this.isBgmMuted;
  }

  startBgm() {
    if (this.isBgmMuted) return;
    this._resume();
    if (!this.ctx) return;

    if (this.bgmTimer) clearInterval(this.bgmTimer);

    if (!this.bgmGain) {
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
      this.bgmGain.connect(this.ctx.destination);
    }

    const noteDuration = 180; // 180ms per 8-bit note
    this.bgmStep = 0;

    this.bgmTimer = setInterval(() => {
      if (this.isBgmMuted || !this.ctx) {
        clearInterval(this.bgmTimer);
        return;
      }

      const noteFreq = this.melodyNotes[this.bgmStep % this.melodyNotes.length];
      const bassFreq = this.bassNotes[Math.floor(this.bgmStep / 2) % this.bassNotes.length];

      this._play8BitTone(noteFreq, 0.12, 'square', 0.08);
      if (this.bgmStep % 2 === 0) {
        this._play8BitTone(bassFreq, 0.15, 'triangle', 0.12);
      }

      this.bgmStep++;
    }, noteDuration);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _play8BitTone(freq, dur, type = 'square', vol = 0.08) {
    if (!this.ctx || this.isBgmMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(vol * this.bgmVolume * 10, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);

    osc.connect(gain);
    gain.connect(this.bgmGain || this.ctx.destination);

    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + dur);
  }

  /* ========================================================================
     SFX SOUNDS
     ======================================================================== */

  playClick() {
    if (this.isSfxMuted) return;
    this._resume();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playCorrect() {
    if (this.isSfxMuted) return;
    this._resume();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.06);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + idx * 0.06 + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + idx * 0.06);
      osc.stop(this.ctx.currentTime + idx * 0.06 + 0.25);
    });
  }

  playWrong() {
    if (this.isSfxMuted) return;
    this._resume();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(110, this.ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  playCombo(comboCount = 1) {
    if (this.isSfxMuted) return;
    this._resume();
    if (!this.ctx) return;

    const baseFreq = 440 * Math.pow(1.1, Math.min(comboCount, 10));
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, this.ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playVictory() {
    if (this.isSfxMuted) return;
    this._resume();
    if (!this.ctx) return;

    const melody = [
      { freq: 523.25, time: 0.0, dur: 0.12 },
      { freq: 659.25, time: 0.12, dur: 0.12 },
      { freq: 783.99, time: 0.24, dur: 0.12 },
      { freq: 1046.50, time: 0.36, dur: 0.35 }
    ];

    melody.forEach(m => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(m.freq, this.ctx.currentTime + m.time);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime + m.time);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + m.time + m.dur);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + m.time);
      osc.stop(this.ctx.currentTime + m.time + m.dur);
    });
  }

  playTick() {
    if (this.isSfxMuted) return;
    this._resume();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }
}

window.SoundEngine = new SoundEngine();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SoundEngine;
}
