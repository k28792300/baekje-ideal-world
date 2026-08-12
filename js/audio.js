/* ==========================================
   Web Audio API Sound Engine Module
   - 백제 이상세계 앰비언트 음향 및 5악사 악기 음색 합성기
   ========================================== */

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ambientGain = null;
    this.isMuted = true;
    this.isPlayingAmbient = false;
    this.ambientNodes = [];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (!this.isMuted) {
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
    return !this.isMuted;
  }

  startAmbient() {
    if (this.isPlayingAmbient || !this.ctx) return;
    this.isPlayingAmbient = true;

    // Ambient Drone (G Pentatonic drone)
    const freqs = [108, 162, 216, 324]; // Low G, D, G, D
    this.ambientNodes = [];

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    this.ambientGain.connect(this.ctx.destination);

    freqs.forEach(f => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.03, this.ctx.currentTime);

      // Lowpass filter for smooth warmth
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, this.ctx.currentTime);

      osc.connect(filter);
      filter.connect(this.ambientGain);

      osc.start();
      this.ambientNodes.push(osc);
    });
  }

  stopAmbient() {
    if (this.ambientNodes.length > 0) {
      this.ambientNodes.forEach(node => {
        try { node.stop(); } catch (e) {}
      });
      this.ambientNodes = [];
    }
    this.isPlayingAmbient = false;
  }

  // Play ancient instrument note synth
  playInstrumentNote(noteName) {
    this.init();

    const noteFreqs = {
      'C3': 130.81,
      'G3': 196.00,
      'C4': 261.63,
      'E4': 329.63,
      'G4': 392.00
    };

    const freq = noteFreqs[noteName] || 261.63;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    // Korean traditional instrument timbre (warm plucked/flute wave mix)
    osc.type = noteName.startsWith('E') || noteName.startsWith('G4') ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);

    // Envelope (Attack - Decay - Release)
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.25, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 2.5);
  }
}
