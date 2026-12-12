// Sahte Web Audio: oyunun kullandığı AudioContext API'sini Node içinde taklit eder. Ses çıkmaz; amaç,
// gerçek tarayıcıda hata fırlatacak kullanımı test sırasında yakalamak. Tarayıcının fırlattığı yerde bu da
// fırlatır (TypeError / RangeError / DOMException); fırlatmadan önce hatayı kayda da yazar, böylece oyunun
// try/catch ile yuttuğu hatalar da görünür. Tarayıcının fırlatmadığı ama sesi bozan kullanım (üstel rampa
// için negatif hedef, geçersiz tür adı) "uyarı" olarak kaydedilir.
// Kapsam: oyunun kullandığı create* düğümleri (Gain, BiquadFilter, Oscillator, BufferSource, Convolver,
// WaveShaper, DynamicsCompressor), createBuffer, decodeAudioData, AudioParam zamanlama yöntemleri,
// connect/disconnect, start/stop, currentTime, state, resume/suspend, destination, sampleRate, Audio öğesi.
// Kullanılmayan düğümler (StereoPanner, Delay, MediaElementSource...) yok; oyun bunları kullanmaya başlarsa
// "is not a function" hatası verir ve buraya eklenmeleri gerekir.

const ORNEK_HIZI = 48000;
// oyun vm bağlamında çalışır; onun Float32Array/ArrayBuffer'ı bu dosyanınkiyle aynı sınıf değil, adla denetlenir
const turu = v => Object.prototype.toString.call(v).slice(8, -1);
const kisa = v => (v && typeof v === 'object' ? turu(v) : String(v)).slice(0, 60);

// ilk index.html çerçevesini bul (hatanın oyundaki yeri)
function yer() {
  const s = new Error().stack.split('\n').find(l => l.includes('index.html'));
  return s ? s.trim().replace(/^at /, '') : '?';
}

// bildir: her hata ve uyarıda çağrılır (kosum bunu console.error listesine, yani kapıların denetlediği yere yazar)
export function sahteSesKur(bildir = () => {}) {
  const kayit = { hatalar: [], uyarilar: [], dugum: {}, param: {}, baslat: 0, oynat: 0, muzikTampon: 0, zaman: 0 };
  const hata = (Tur, ileti, ad) => {
    const e = Tur === DOMException ? new DOMException(ileti, ad) : new Tur(ileti);
    const m = `${e.name}: ${ileti} @ ${yer()}`; kayit.hatalar.push(m); bildir('hata', m);
    return e;
  };
  const uyari = ileti => { const m = `${ileti} @ ${yer()}`; kayit.uyarilar.push(m); bildir('uyarı', m); };
  const sonlu = (v, ne) => { if (typeof v !== 'number' || !Number.isFinite(v)) throw hata(TypeError, `${ne}: sonlu sayı değil (${v})`); };
  const zamanDenet = (t, ne) => { sonlu(t, ne); if (t < 0) throw hata(RangeError, `${ne}: negatif zaman (${t})`); };

  class AudioParam {
    #v;
    constructor(dugum, ad, v) { this.dugum = dugum; this.ad = ad; this.#v = v; this.olay = 0; }
    #say(y) { kayit.param[y] = (kayit.param[y] || 0) + 1; this.olay++; }
    get value() { return this.#v; }
    set value(v) { sonlu(v, `${this.ad}.value`); this.#v = v; }
    setValueAtTime(v, t) { sonlu(v, `${this.ad}.setValueAtTime değer`); zamanDenet(t, `${this.ad}.setValueAtTime`); this.#say('setValueAtTime'); return this; }
    linearRampToValueAtTime(v, t) { sonlu(v, `${this.ad}.linearRamp değer`); zamanDenet(t, `${this.ad}.linearRamp`); this.#say('linearRampToValueAtTime'); return this; }
    exponentialRampToValueAtTime(v, t) {
      sonlu(v, `${this.ad}.exponentialRamp değer`); zamanDenet(t, `${this.ad}.exponentialRamp`);
      if (v === 0) throw hata(RangeError, `${this.ad}.exponentialRampToValueAtTime: hedef 0`);
      if (v < 0) uyari(`${this.ad}.exponentialRampToValueAtTime: negatif hedef (${v})`);
      this.#say('exponentialRampToValueAtTime'); return this;
    }
    setTargetAtTime(v, t, tc) {
      sonlu(v, `${this.ad}.setTargetAtTime değer`); zamanDenet(t, `${this.ad}.setTargetAtTime`); sonlu(tc, `${this.ad}.setTargetAtTime sabit`);
      if (tc < 0) throw hata(RangeError, `${this.ad}.setTargetAtTime: negatif zaman sabiti (${tc})`);
      this.#say('setTargetAtTime'); return this;
    }
    setValueCurveAtTime(c, t, d) {
      zamanDenet(t, `${this.ad}.setValueCurveAtTime`); sonlu(d, `${this.ad}.setValueCurveAtTime süre`);
      if (!(d > 0)) throw hata(RangeError, `${this.ad}.setValueCurveAtTime: süre pozitif değil`);
      if (!c || c.length < 2) throw hata(DOMException, `${this.ad}.setValueCurveAtTime: eğri 2 noktadan kısa`, 'InvalidStateError');
      this.#say('setValueCurveAtTime'); return this;
    }
    cancelScheduledValues(t) { zamanDenet(t, `${this.ad}.cancelScheduledValues`); this.#say('cancelScheduledValues'); return this; }
    cancelAndHoldAtTime(t) { zamanDenet(t, `${this.ad}.cancelAndHoldAtTime`); this.#say('cancelAndHoldAtTime'); return this; }
  }

  class AudioBuffer {
    #k;
    constructor({ numberOfChannels = 1, length, sampleRate }) {
      if (!Number.isInteger(numberOfChannels) || numberOfChannels < 1 || numberOfChannels > 32) throw hata(DOMException, `AudioBuffer: kanal sayısı geçersiz (${numberOfChannels})`, 'NotSupportedError');
      if (!(length >= 1)) throw hata(DOMException, `AudioBuffer: uzunluk geçersiz (${length})`, 'NotSupportedError');
      if (!(sampleRate >= 3000 && sampleRate <= 768000)) throw hata(DOMException, `AudioBuffer: örnek hızı geçersiz (${sampleRate})`, 'NotSupportedError');
      length = Math.floor(length);
      this.numberOfChannels = numberOfChannels; this.length = length; this.sampleRate = sampleRate; this.duration = length / sampleRate;
      this.#k = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
    }
    getChannelData(c) {
      if (!Number.isInteger(c) || c < 0 || c >= this.numberOfChannels) throw hata(DOMException, `getChannelData: kanal ${c} yok`, 'IndexSizeError');
      return this.#k[c];
    }
  }

  const TURLER = {
    Oscillator: ['sine', 'square', 'sawtooth', 'triangle'],
    BiquadFilter: ['lowpass', 'highpass', 'bandpass', 'lowshelf', 'highshelf', 'peaking', 'notch', 'allpass'],
    WaveShaper: ['none', '2x', '4x'],
  };

  class AudioNode {
    constructor(ctx, tur, { giris = 1, cikis = 1 } = {}) {
      this.context = ctx; this.tur = tur; this.numberOfInputs = giris; this.numberOfOutputs = cikis; this.baglar = new Set();
      kayit.dugum[tur] = (kayit.dugum[tur] || 0) + 1;
    }
    p(ad, v) { this[ad] = new AudioParam(this, `${this.tur}.${ad}`, v); }
    connect(hedef, cikis = 0, giris = 0) {
      const dugum = hedef instanceof AudioNode, param = hedef instanceof AudioParam;
      if (!dugum && !param) throw hata(TypeError, `${this.tur}.connect: hedef AudioNode ya da AudioParam değil (${kisa(hedef)})`);
      const hctx = dugum ? hedef.context : hedef.dugum.context;
      if (hctx !== this.context) throw hata(DOMException, `${this.tur}.connect: hedef başka bir bağlamda`, 'InvalidAccessError');
      if (cikis >= this.numberOfOutputs) throw hata(DOMException, `${this.tur}.connect: çıkış ${cikis} yok`, 'IndexSizeError');
      if (dugum && giris >= hedef.numberOfInputs) throw hata(DOMException, `${this.tur}.connect: ${hedef.tur} girişi ${giris} yok`, 'IndexSizeError');
      this.baglar.add(hedef);
      return dugum ? hedef : undefined;
    }
    disconnect(hedef) {
      if (hedef === undefined || typeof hedef === 'number') { this.baglar.clear(); return; }
      if (!this.baglar.has(hedef)) throw hata(DOMException, `${this.tur}.disconnect: bu hedefe bağlı değil`, 'InvalidAccessError');
      this.baglar.delete(hedef);
    }
  }
  // tür adı (oscillator.type gibi) için: tarayıcı geçersiz değeri sessizce yok sayar; biz uyarı yazarız
  function turAlani(dugum, alan, liste, ilk) {
    let v = ilk;
    Object.defineProperty(dugum, alan, {
      get: () => v,
      set: y => {
        if (dugum.tur === 'Oscillator' && y === 'custom') throw hata(DOMException, 'Oscillator.type = custom (setPeriodicWave kullanılmalı)', 'InvalidStateError');
        if (liste.includes(y)) v = y; else uyari(`${dugum.tur}.${alan}: geçersiz değer yok sayıldı (${y})`);
      },
    });
  }

  class ZamanliKaynak extends AudioNode {
    constructor(ctx, tur) { super(ctx, tur, { giris: 0 }); this.basladi = false; this.durmaZamani = null; this.onended = null; }
    start(t = 0, ofset = 0, sure) {
      if (this.basladi) throw hata(DOMException, `${this.tur}.start: ikinci kez başlatıldı`, 'InvalidStateError');
      zamanDenet(t, `${this.tur}.start`); zamanDenet(ofset, `${this.tur}.start ofset`);
      if (sure !== undefined) zamanDenet(sure, `${this.tur}.start süre`);
      this.basladi = true; kayit.baslat++;
    }
    stop(t = 0) {
      if (!this.basladi) throw hata(DOMException, `${this.tur}.stop: başlatılmadan durduruldu`, 'InvalidStateError');
      zamanDenet(t, `${this.tur}.stop`);
      this.durmaZamani = t;
    }
  }

  class AudioContext {
    #durum = 'running';
    constructor() {
      this.sampleRate = ORNEK_HIZI; this.baseLatency = 0.01;
      this.destination = new AudioNode(this, 'Destination', { cikis: 0 }); this.destination.maxChannelCount = 2;
      this.kaynaklar = [];
    }
    get currentTime() { return kayit.zaman; }
    get state() { return this.#durum; }
    resume() { this.#durum = 'running'; return Promise.resolve(); }
    suspend() { this.#durum = 'suspended'; return Promise.resolve(); }
    close() { this.#durum = 'closed'; return Promise.resolve(); }
    #kapaliMi(ne) { if (this.#durum === 'closed') throw hata(DOMException, `${ne}: bağlam kapalı`, 'InvalidStateError'); }
    createGain() { this.#kapaliMi('createGain'); const d = new AudioNode(this, 'Gain'); d.p('gain', 1); return d; }
    createBiquadFilter() {
      this.#kapaliMi('createBiquadFilter');
      const d = new AudioNode(this, 'BiquadFilter'); d.p('frequency', 350); d.p('Q', 1); d.p('gain', 0); d.p('detune', 0);
      turAlani(d, 'type', TURLER.BiquadFilter, 'lowpass'); return d;
    }
    createOscillator() {
      this.#kapaliMi('createOscillator');
      const d = new ZamanliKaynak(this, 'Oscillator'); d.p('frequency', 440); d.p('detune', 0);
      turAlani(d, 'type', TURLER.Oscillator, 'sine'); this.kaynaklar.push(d); return d;
    }
    createBufferSource() {
      this.#kapaliMi('createBufferSource');
      const d = new ZamanliKaynak(this, 'BufferSource'); d.p('playbackRate', 1); d.p('detune', 0);
      d.loop = false; d.loopStart = 0; d.loopEnd = 0;
      let b = null;
      Object.defineProperty(d, 'buffer', {
        get: () => b,
        set: y => {
          if (y !== null && !(y instanceof AudioBuffer)) throw hata(TypeError, `BufferSource.buffer: AudioBuffer değil (${kisa(y)})`);
          if (y !== null && b !== null) throw hata(DOMException, 'BufferSource.buffer ikinci kez atandı', 'InvalidStateError');
          b = y;
        },
      });
      this.kaynaklar.push(d); return d;
    }
    createConvolver() {
      this.#kapaliMi('createConvolver');
      const d = new AudioNode(this, 'Convolver'); d.normalize = true;
      let b = null;
      Object.defineProperty(d, 'buffer', {
        get: () => b,
        set: y => {
          if (y !== null && !(y instanceof AudioBuffer)) throw hata(TypeError, `Convolver.buffer: AudioBuffer değil (${kisa(y)})`);
          if (y && ![1, 2, 4].includes(y.numberOfChannels)) throw hata(DOMException, `Convolver.buffer: kanal sayısı ${y.numberOfChannels}`, 'NotSupportedError');
          if (y && y.sampleRate !== this.sampleRate) throw hata(DOMException, `Convolver.buffer: örnek hızı ${y.sampleRate}, bağlam ${this.sampleRate}`, 'NotSupportedError');
          b = y;
        },
      });
      return d;
    }
    createWaveShaper() {
      this.#kapaliMi('createWaveShaper');
      const d = new AudioNode(this, 'WaveShaper');
      turAlani(d, 'oversample', TURLER.WaveShaper, 'none');
      let c = null;
      Object.defineProperty(d, 'curve', {
        get: () => c,
        set: y => {
          if (y !== null && turu(y) !== 'Float32Array') throw hata(TypeError, `WaveShaper.curve: Float32Array değil (${kisa(y)})`);
          if (y && y.length < 2) throw hata(DOMException, 'WaveShaper.curve: 2 noktadan kısa', 'InvalidStateError');
          c = y;
        },
      });
      return d;
    }
    createDynamicsCompressor() {
      this.#kapaliMi('createDynamicsCompressor');
      const d = new AudioNode(this, 'DynamicsCompressor');
      d.p('threshold', -24); d.p('knee', 30); d.p('ratio', 12); d.p('attack', 0.003); d.p('release', 0.25); d.reduction = 0; return d;
    }
    createBuffer(k, n, h) { this.#kapaliMi('createBuffer'); kayit.dugum.Buffer = (kayit.dugum.Buffer || 0) + 1; return new AudioBuffer({ numberOfChannels: k, length: n, sampleRate: h }); }
    decodeAudioData(a) {
      if (turu(a) !== 'ArrayBuffer') { const e = hata(TypeError, 'decodeAudioData: ArrayBuffer değil'); return Promise.reject(e); }
      return Promise.resolve(new AudioBuffer({ numberOfChannels: 2, length: ORNEK_HIZI, sampleRate: ORNEK_HIZI }));
    }
  }

  // <audio> öğesi (file:// ile açılınca müzik bununla çalar)
  class Audio {
    #ses = 1;
    constructor(src) { this.src = src; this.loop = false; this.preload = 'auto'; this.currentTime = 0; this.paused = true; }
    get volume() { return this.#ses; }
    set volume(v) {
      sonlu(v, 'Audio.volume');
      if (v < 0 || v > 1) throw hata(DOMException, `Audio.volume: 0..1 dışında (${v})`, 'IndexSizeError');
      this.#ses = v;
    }
    play() { this.paused = false; kayit.oynat++; return Promise.resolve(); }
    pause() { this.paused = true; }
  }

  return { kayit, AudioContext, AudioBuffer, Audio, ilerle: dt => { kayit.zaman += dt; } };
}
