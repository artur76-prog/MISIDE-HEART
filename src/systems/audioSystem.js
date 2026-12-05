export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.musicPlaying = false;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicVolume = 0.35;
    this.voiceEnabled = true;
    this.voiceLang = 'ru';
    this.musicTimer = null;
    this.noteIndex = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;
      this.musicGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.45;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  startAmbientMusic() {
    this.ensureContext();
    if (this.musicPlaying) return;
    this.musicPlaying = true;

    // Мягкая колыбельно-уютная пастельная мелодия
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];
    this.musicTimer = setInterval(() => {
      if (!this.musicPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[this.noteIndex % notes.length], now);
      this.noteIndex++;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.08, now + 0.12);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 1.4);
    }, 1150);
  }

  playUiClick() {
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.07);
    env.gain.setValueAtTime(0.15, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playFootstep() {
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.06);
    env.gain.setValueAtTime(0.08, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  speak(text, mitaConfig, onStart, onEnd) {
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.35, this.ctx.currentTime, 0.15);
    }

    const finish = () => {
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.25);
      }
      if (onEnd) onEnd();
    };

    if (!this.voiceEnabled || !('speechSynthesis' in window)) {
      if (onStart) onStart();
      setTimeout(finish, Math.max(1400, text.length * 48));
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = this.voiceLang === 'ru' ? 'ru-RU' : 'en-US';
    utter.pitch = mitaConfig.voicePitch || 1.08;
    utter.rate = mitaConfig.voiceRate || 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v =>
      v.lang.toLowerCase().startsWith(this.voiceLang) &&
      /female|irina|milena|zira|google/i.test(v.name)
    ) || voices.find(v => v.lang.toLowerCase().startsWith(this.voiceLang));
    if (preferred) utter.voice = preferred;

    utter.onstart = () => { if (onStart) onStart(); };
    utter.onend = finish;
    utter.onerror = finish;
    window.speechSynthesis.speak(utter);
  }
}
