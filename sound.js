// sound.js — Web Audio API によるサウンドエンジン
// 外部ファイル不要、すべてプログラムで生成

export class SoundEngine {
  constructor() {
    this.ctx     = null;
    this.enabled = false;
    this.masterGain = null;
  }

  // AudioContext は必ずユーザー操作後に初期化
  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0; // デフォルト消音
    this.masterGain.connect(this.ctx.destination);
  }

  setEnabled(val) {
    if (!this.ctx) this.init();
    this.enabled = val;
    // スムーズにフェード
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(
      val ? 1.0 : 0.0,
      this.ctx.currentTime + 0.3
    );
  }

  // ================================================================
  // 鳥さん１ — 小鳥の鳴き声（猫が反応する高音チュンチュン）
  // ================================================================
  playBird1() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;

    // チュンチュン：短い上昇音を2回
    const notes = [
      { freq: 3200, dur: 0.06, delay: 0.00 },
      { freq: 4000, freq2: 3400, dur: 0.10, delay: 0.08 },
      { freq: 3200, dur: 0.06, delay: 0.22 },
      { freq: 4000, freq2: 3400, dur: 0.10, delay: 0.30 },
    ];

    notes.forEach(({ freq, freq2, dur, delay }) => {
      const osc  = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + delay);
      if (freq2) osc.frequency.linearRampToValueAtTime(freq2, t + delay + dur);

      gain.gain.setValueAtTime(0, t + delay);
      gain.gain.linearRampToValueAtTime(0.18, t + delay + 0.01);
      gain.gain.linearRampToValueAtTime(0, t + delay + dur);

      osc.start(t + delay);
      osc.stop(t + delay + dur + 0.05);
    });
  }

  // ================================================================
  // 鳥さん２ — ひよこっぽい鳴き声（ピヨピヨ）
  // ================================================================
  playBird2() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;

    // ピヨピヨ：下降する短い音
    const notes = [
      { f0: 4500, f1: 3200, dur: 0.12, delay: 0.00 },
      { f0: 4500, f1: 3200, dur: 0.12, delay: 0.16 },
      { f0: 4800, f1: 3400, dur: 0.08, delay: 0.35 },
    ];

    notes.forEach(({ f0, f1, dur, delay }) => {
      const osc  = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      // ひよこらしさのためにノイズを少し混ぜる
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();

      osc.connect(gain);
      osc2.connect(gain2);
      gain.connect(this.masterGain);
      gain2.connect(this.masterGain);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0, t + delay);
      osc.frequency.linearRampToValueAtTime(f1, t + delay + dur);

      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(f0 * 1.01, t + delay);
      osc2.frequency.linearRampToValueAtTime(f1 * 1.01, t + delay + dur);

      gain.gain.setValueAtTime(0, t + delay);
      gain.gain.linearRampToValueAtTime(0.15, t + delay + 0.01);
      gain.gain.linearRampToValueAtTime(0, t + delay + dur);

      gain2.gain.setValueAtTime(0, t + delay);
      gain2.gain.linearRampToValueAtTime(0.04, t + delay + 0.01);
      gain2.gain.linearRampToValueAtTime(0, t + delay + dur);

      osc.start(t + delay);  osc.stop(t + delay + dur + 0.05);
      osc2.start(t + delay); osc2.stop(t + delay + dur + 0.05);
    });
  }

  // ================================================================
  // クルマ — エンジン音（ドップラー効果付き、スポーツカー）
  // ================================================================
  createCarEngine() {
    if (!this.ctx) return null;

    // ---- 低音ベース（エンジン唸り）----
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55; // 低音

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.value = 110; // 2倍音

    const osc3 = this.ctx.createOscillator();
    osc3.type = 'square';
    osc3.frequency.value = 82; // 中間

    // ---- ノイズ（排気音）----
    const bufSize = this.ctx.sampleRate * 2;
    const buf     = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data    = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noise  = this.ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop   = true;

    // ---- フィルター ----
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'lowpass'; lpf.frequency.value = 600; lpf.Q.value = 3.0;

    const bpf = this.ctx.createBiquadFilter();
    bpf.type = 'bandpass'; bpf.frequency.value = 140; bpf.Q.value = 2.5;

    const hpf = this.ctx.createBiquadFilter();
    hpf.type = 'highpass'; hpf.frequency.value = 40; hpf.Q.value = 1.0;

    // ---- ゲイン ----
    const g1    = this.ctx.createGain(); g1.gain.value    = 0.55;
    const g2    = this.ctx.createGain(); g2.gain.value    = 0.30;
    const g3    = this.ctx.createGain(); g3.gain.value    = 0.20;
    const gNoise= this.ctx.createGain(); gNoise.gain.value= 0.18;
    const gainNode = this.ctx.createGain(); gainNode.gain.value = 0;

    // ---- 接続 ----
    osc1.connect(g1);   g1.connect(hpf);
    osc2.connect(g2);   g2.connect(hpf);
    osc3.connect(g3);   g3.connect(hpf);
    noise.connect(gNoise); gNoise.connect(lpf); lpf.connect(hpf);
    hpf.connect(bpf);
    bpf.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc1.start(); osc2.start(); osc3.start(); noise.start();

    return { osc1, osc2, osc3, noise, gainNode, lpf, bpf, hpf, g1, g2, g3 };
  }

  // エンジン音パラメータ更新
  updateCarEngine(engine, distance, approaching) {
    if (!engine || !this.ctx || !this.enabled) {
      if (engine) engine.gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.1);
      return;
    }
    const t = this.ctx.currentTime;

    // 遠近で音量（近いほど大きく）
    const vol = Math.max(0, (1 - distance) * 1.2);
    engine.gainNode.gain.linearRampToValueAtTime(vol, t + 0.12);

    // ドップラー：近づくと高く、遠ざかると低く
    const doppler   = approaching ? 1.18 : 0.84;
    const baseFreq  = 55 * doppler * (0.7 + (1 - distance) * 0.6);
    engine.osc1.frequency.linearRampToValueAtTime(baseFreq,       t + 0.15);
    engine.osc2.frequency.linearRampToValueAtTime(baseFreq * 2,   t + 0.15);
    engine.osc3.frequency.linearRampToValueAtTime(baseFreq * 1.5, t + 0.15);
    engine.bpf.frequency.linearRampToValueAtTime(120 + (1 - distance) * 200, t + 0.15);
    engine.lpf.frequency.linearRampToValueAtTime(400 + (1 - distance) * 500, t + 0.15);
  }

  stopCarEngine(engine) {
    if (!engine) return;
    try {
      engine.gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3);
      setTimeout(() => {
        try { engine.osc1.stop(); engine.osc2.stop(); engine.osc3.stop(); engine.noise.stop(); } catch(e) {}
      }, 400);
    } catch(e) {}
  }
}

export const soundEngine = new SoundEngine();
