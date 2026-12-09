import { loadMuted, saveMuted } from './storage.js';
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.noiseBuffer = null;
        this.masterGain = null;
        this.surfGain = null;
        this.surfRunning = false;
        this.muted = loadMuted();
        this.lastGlintTime = 0;
        this.lastBerryTime = 0;
        this.berryStreak = 0;
    }
    isMuted() {
        return this.muted;
    }
    setMuted(val) {
        this.muted = val;
        saveMuted(val);
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(val ? 0 : 0.42, this.ctx.currentTime, 0.04);
        }
    }
    toggleMute() {
        this.setMuted(!this.muted);
        return this.muted;
    }
    unlock() {
        try {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx)
                    return;
                this.ctx = new AudioCtx();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = this.muted ? 0 : 0.42;
                this.masterGain.connect(this.ctx.destination);
                this.createNoiseBuffer();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => { });
            }
            if (!this.surfRunning) {
                this.startOceanAmbience();
            }
        }
        catch {
            // gracefully ignore audio initialization errors
        }
    }
    createNoiseBuffer() {
        if (!this.ctx)
            return;
        const len = this.ctx.sampleRate * 2;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
    }
    startOceanAmbience() {
        if (!this.ctx || !this.noiseBuffer || !this.masterGain)
            return;
        try {
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            src.loop = true;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 340;
            filter.Q.value = 0.7;
            // Gentle slow surf LFO
            const lfo = this.ctx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.value = 0.16;
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 140;
            lfo.connect(lfoGain);
            lfoGain.connect(filter.frequency);
            lfo.start();
            this.surfGain = this.ctx.createGain();
            this.surfGain.gain.value = 0.045;
            src.connect(filter);
            filter.connect(this.surfGain);
            this.surfGain.connect(this.masterGain);
            src.start();
            this.surfRunning = true;
        }
        catch {
            // ignore
        }
    }
    ready() {
        if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') {
            return false;
        }
        return true;
    }
    playNoise(duration, filterType, freqStart, freqEnd, gainStart, q = 1, delay = 0) {
        if (!this.ctx || !this.noiseBuffer || !this.masterGain)
            return;
        const t = this.ctx.currentTime + delay;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = filterType;
        filter.Q.value = q;
        filter.frequency.setValueAtTime(Math.max(30, freqStart), t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t + duration);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(gainStart, t);
        g.gain.exponentialRampToValueAtTime(0.0008, t + duration);
        src.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        src.start(t);
        src.stop(t + duration + 0.02);
    }
    playTone(type, freqStart, freqEnd, duration, gainStart, delay = 0) {
        if (!this.ctx || !this.masterGain)
            return;
        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freqStart), t);
        if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
        }
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gainStart, t + Math.min(0.008, duration * 0.15));
        g.gain.exponentialRampToValueAtTime(0.0008, t + duration);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + duration + 0.02);
    }
    slash(step) {
        if (!this.ready())
            return;
        const pitch = step === 2 ? 0.82 : 1 + step * 0.16;
        const dur = step === 2 ? 0.18 : 0.11;
        this.playNoise(dur, 'bandpass', 2200 * pitch, 520 * pitch, step === 2 ? 0.34 : 0.24, 1.4);
        this.playTone('triangle', 420 * pitch, 140 * pitch, dur * 0.8, step === 2 ? 0.18 : 0.1);
    }
    hit(heavy = false, combo = 1) {
        if (!this.ready())
            return;
        const boost = Math.min(1.35, 1 + combo * 0.015);
        this.playTone('triangle', (heavy ? 185 : 220) * boost, heavy ? 44 : 62, heavy ? 0.16 : 0.09, heavy ? 0.42 : 0.28);
        this.playNoise(heavy ? 0.13 : 0.075, 'highpass', 1400, 3200, heavy ? 0.28 : 0.18, 0.8);
        if (heavy) {
            this.playTone('sine', 95, 34, 0.22, 0.45);
        }
    }
    armorBreak() {
        if (!this.ready())
            return;
        this.playTone('sawtooth', 320, 88, 0.24, 0.22);
        this.playTone('sine', 1120, 640, 0.22, 0.2);
        this.playTone('sine', 1640, 920, 0.18, 0.14, 0.03);
        this.playNoise(0.18, 'bandpass', 1800, 420, 0.3, 1.1);
    }
    glint() {
        if (!this.ready() || !this.ctx)
            return;
        const now = this.ctx.currentTime;
        if (now - this.lastGlintTime < 0.09)
            return;
        this.lastGlintTime = now;
        this.playTone('sine', 1980, 2650, 0.11, 0.085);
        this.playTone('triangle', 3100, 3950, 0.08, 0.04, 0.01);
    }
    perfectParry() {
        if (!this.ready())
            return;
        // Iconic metallic anime steel CLANG
        this.playTone('sine', 1180, 1140, 0.48, 0.34);
        this.playTone('triangle', 1790, 1740, 0.38, 0.24);
        this.playTone('sine', 2840, 2420, 0.3, 0.16);
        this.playTone('square', 610, 480, 0.12, 0.1);
        // Conqueror's Haki deep sub-bass pulse
        this.playTone('sine', 140, 32, 0.42, 0.6);
        // Electric Haki burst crackle
        this.playNoise(0.24, 'bandpass', 2800, 620, 0.38, 0.9);
        this.playNoise(0.14, 'highpass', 3800, 1400, 0.22, 1.5, 0.04);
    }
    guardBlock() {
        if (!this.ready())
            return;
        this.playTone('triangle', 680, 320, 0.12, 0.22);
        this.playTone('sine', 1020, 740, 0.14, 0.12);
        this.playNoise(0.08, 'bandpass', 1500, 700, 0.18, 1.8);
    }
    parryRaise() {
        if (!this.ready())
            return;
        this.playTone('sine', 520, 820, 0.075, 0.08);
        this.playNoise(0.07, 'highpass', 2400, 4200, 0.08, 1.4);
    }
    dash() {
        if (!this.ready())
            return;
        // Soru flash-step zip
        this.playNoise(0.14, 'bandpass', 900, 3400, 0.26, 1.2);
        this.playTone('sine', 260, 560, 0.08, 0.1);
    }
    shot() {
        if (!this.ready())
            return;
        this.playNoise(0.11, 'bandpass', 1800, 360, 0.22, 0.7);
        this.playTone('triangle', 310, 75, 0.08, 0.18);
    }
    deflect() {
        if (!this.ready())
            return;
        this.playTone('sine', 1550, 2900, 0.16, 0.2);
        this.playTone('triangle', 980, 2100, 0.12, 0.12, 0.015);
    }
    fruitMera(awakened) {
        if (!this.ready())
            return;
        const dur = awakened ? 0.72 : 0.52;
        this.playTone('sine', 160, 36, dur * 0.75, 0.55);
        this.playNoise(dur, 'lowpass', 1800, 240, awakened ? 0.55 : 0.42, 0.9);
        this.playNoise(dur * 0.65, 'bandpass', 3200, 680, 0.26, 1.1, 0.04);
        this.playTone('sawtooth', 190, 70, 0.28, 0.18);
        if (awakened) {
            this.playTone('triangle', 523, 784, 0.35, 0.14, 0.06);
        }
    }
    fruitGoro(awakened) {
        if (!this.ready())
            return;
        // Sharp electric whip + thunder roll
        this.playNoise(0.12, 'highpass', 3600, 1200, 0.44, 0.6);
        this.playTone('sawtooth', 1420, 190, 0.14, 0.22);
        this.playTone('square', 880, 140, 0.12, 0.14, 0.03);
        this.playTone('sine', 130, 28, awakened ? 0.68 : 0.48, 0.58, 0.04);
        this.playNoise(awakened ? 0.72 : 0.5, 'lowpass', 950, 140, 0.42, 0.7, 0.05);
        if (awakened) {
            this.playNoise(0.12, 'highpass', 4200, 1600, 0.3, 0.8, 0.18);
            this.playNoise(0.12, 'highpass', 3800, 1400, 0.26, 0.8, 0.32);
        }
    }
    fruitGura(awakened) {
        if (!this.ready())
            return;
        // Stained-glass sky shatter chimes!
        const freqs = [2240, 2890, 3420, 1760, 4120];
        freqs.forEach((f, idx) => {
            this.playTone('sine', f, f * 0.86, 0.32, 0.14, idx * 0.018);
        });
        this.playNoise(0.18, 'highpass', 2900, 5200, 0.26, 1.2);
        // Monumental seaquake bass drop
        this.playTone('sine', 110, 24, awakened ? 0.85 : 0.62, 0.68, 0.03);
        this.playTone('triangle', 78, 26, awakened ? 0.7 : 0.5, 0.35, 0.04);
        this.playNoise(awakened ? 0.65 : 0.45, 'lowpass', 620, 110, 0.38, 1.0, 0.05);
    }
    explosion() {
        if (!this.ready())
            return;
        this.playTone('sine', 135, 28, 0.42, 0.55);
        this.playNoise(0.42, 'lowpass', 1200, 140, 0.48, 0.7);
        this.playNoise(0.16, 'bandpass', 2400, 620, 0.26, 1.2);
    }
    splashKO() {
        if (!this.ready())
            return;
        this.playNoise(0.38, 'bandpass', 1400, 320, 0.36, 0.8);
        this.playNoise(0.28, 'highpass', 2200, 900, 0.16, 1.0, 0.05);
        // Satisfying bonus chime
        this.playTone('sine', 784, 784, 0.14, 0.14, 0.04);
        this.playTone('sine', 1175, 1175, 0.22, 0.16, 0.1);
    }
    berry() {
        if (!this.ready() || !this.ctx)
            return;
        const now = this.ctx.currentTime;
        if (now - this.lastBerryTime < 0.045)
            return;
        if (now - this.lastBerryTime < 0.45) {
            this.berryStreak = Math.min(8, this.berryStreak + 1);
        }
        else {
            this.berryStreak = 0;
        }
        this.lastBerryTime = now;
        const base = 880 * Math.pow(1.06, this.berryStreak);
        this.playTone('sine', base, base * 1.15, 0.08, 0.09);
    }
    heal() {
        if (!this.ready())
            return;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => {
            this.playTone('triangle', n, n, 0.2, 0.14, i * 0.055);
        });
    }
    fruitSwap() {
        if (!this.ready())
            return;
        const notes = [440, 554.37, 659.25, 880, 1108.73];
        notes.forEach((n, i) => {
            this.playTone('sine', n, n * 1.04, 0.22, 0.15, i * 0.045);
        });
    }
    hurt() {
        if (!this.ready())
            return;
        this.playTone('sawtooth', 160, 52, 0.18, 0.32);
        this.playNoise(0.14, 'lowpass', 900, 180, 0.34, 0.9);
    }
    waveClear() {
        if (!this.ready())
            return;
        const notes = [392, 523.25, 659.25, 784];
        notes.forEach((n, i) => {
            this.playTone('triangle', n, n, 0.28, 0.16, i * 0.07);
        });
    }
    bossSpawn() {
        if (!this.ready())
            return;
        // Deep pirate ship warhorn
        this.playTone('sawtooth', 110, 104, 0.72, 0.18);
        this.playTone('triangle', 164.8, 155.5, 0.72, 0.2);
        this.playTone('sine', 55, 52, 0.78, 0.38);
    }
    gameOver() {
        if (!this.ready())
            return;
        this.playTone('sine', 120, 38, 0.45, 0.45);
        this.playTone('triangle', 293.66, 261.63, 0.35, 0.16, 0.08);
        this.playTone('triangle', 220, 196, 0.55, 0.18, 0.26);
    }
    uiClick() {
        if (!this.ready())
            return;
        this.playTone('triangle', 680, 880, 0.06, 0.09);
    }
}
export const sound = new SoundEngine();
