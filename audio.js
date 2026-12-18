// 聲音：全部由程式即時合成，沒有音檔。
// 原則：太空是空的，聲音也大多是空的。背景只有船內的低鳴和很少的音；越遠（頻寬越小、陽光越少）音越少、越暗。
// 音效是「通訊」：送出、收到、對不上。失敗音短、低、軟，這個遊戲會一直失敗。
// 對外：Sound.init(opts)、Sound.unlock()、Sound.music(key)、Sound.duck(on)、Sound.muffle(on)、Sound.sfx(name, arg)、Sound.story(kind)、
//       Sound.setVolume()、Sound.fourier.start/set/end/stop、Sound.beacon.start/stop
const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let C = null, opts = { music:.7, sfx:.7 }, master, mBus, sBus, stBus, revSt, duckG, muffleF, ducked = false, held = 0, revM, revS, noiseBuf, want = null, song = null;
  const NOTE = n => 440 * 2 ** ((n - 69) / 12);
  const now = () => C.currentTime;

  function build() {
    C = new AC({ latencyHint:'interactive' });
    // 壓縮器本身有幾毫秒的預讀延遲，只串一個：整體壓一點、也當限幅，不會爆音
    const lim = C.createDynamicsCompressor();
    lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .15;
    master = C.createGain(); master.gain.value = .8;
    master.connect(lim); lim.connect(C.destination);
    mBus = C.createGain(); sBus = C.createGain(); duckG = C.createGain();
    muffleF = C.createBiquadFilter(); muffleF.type = 'lowpass'; muffleF.frequency.value = 20000;
    mBus.connect(duckG); duckG.connect(muffleF); muffleF.connect(master); sBus.connect(master);
    stBus = C.createGain(); stBus.connect(muffleF);   // 劇情題自己的聲音（2-23 琴聲）：跟音樂音量走，但不被「寫程式時退後」壓小
    // 殘響：自己生成的衰減雜訊，3 秒。音樂和音效各一個，殘響也跟著各自的音量、退後、暫停
    const len = C.sampleRate * 3, ir = C.createBuffer(2, len, C.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    [revM, revS, revSt] = [mBus, sBus, stBus].map(bus => { const r = C.createConvolver(), rg = C.createGain(); r.buffer = ir; rg.gain.value = .45; r.connect(rg); rg.connect(bus); return r; });
    setVolume();
  }
  function setVolume() {
    if (!C) return;
    mBus.gain.setTargetAtTime(opts.music ** 2, now(), .05);   // 平方：滑到一半聽起來是一半
    sBus.gain.setTargetAtTime(opts.sfx ** 2, now(), .05);
    stBus.gain.setTargetAtTime(opts.music ** 2, now(), .05);
  }
  function noise() {
    if (!noiseBuf) { noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = C.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s;
  }
  function env(g, t, a, peak, hold, r) {
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(1e-4, t + a + hold + r);
  }
  function send(g, wet, music) { if (wet) { const w = C.createGain(); w.gain.value = wet; g.connect(w); w.connect(music ? revM : revS); } }
  function tone(f, t, { type = 'sine', a = .005, hold = 0, r = .2, v = .3, to = sBus, wet = 0 } = {}) {
    const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.value = f;
    env(g, t, a, v, hold, r); o.connect(g); g.connect(to); send(g, wet, to !== sBus);
    o.start(t); o.stop(t + a + hold + r + .05);
  }
  function burst(t, { f = 3000, q = 1, d = .01, v = .3, to = sBus, type = 'bandpass' } = {}) {
    const s = noise(), b = C.createBiquadFilter(), g = C.createGain(); b.type = type; b.frequency.value = f; b.Q.value = q;
    env(g, t, .001, v, d, d * 2 + .01); s.connect(b); b.connect(g); g.connect(to);
    s.start(t, Math.random() * 1.5); s.stop(t + d * 3 + .05);
  }
  function bell(f, t, v = .16, wet = .5, to = sBus) {
    tone(f, t, { r: 1.6, v, wet, to }); tone(f * 2.76, t, { r: .5, v: v * .25, wet, to }); tone(f * 5.4, t, { r: .2, v: v * .08, wet, to });
  }
  function chord(t, notes, dur, v, to = sBus) {
    for (const n of notes) {
      const o = C.createOscillator(), o2 = C.createOscillator(), f = C.createBiquadFilter(), g = C.createGain();
      o.type = o2.type = 'sawtooth'; o.frequency.value = NOTE(n); o2.frequency.value = NOTE(n) * 1.004;
      f.type = 'lowpass'; f.frequency.value = 1300;
      env(g, t, dur * .3, v, dur * .2, dur * .5); o.connect(f); o2.connect(f); f.connect(g); g.connect(to); send(g, .6, to !== sBus);
      o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
    }
  }

  // ---------- 音效 ----------
  const SFX = {
    click: t => {   // 低一點的「咚」：短促往下滑的正弦，加一點點悶的雜訊當起音
      const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(260, t + .04);
      g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(1e-4, t + .05); o.connect(g); g.connect(sBus); o.start(t); o.stop(t + .06);
      burst(t, { f: 1400, q: 1, d: .002, v: .12 });
    },
    run: t => { burst(t, { f: 2500, q: 2, d: .006, v: .4 }); tone(1180, t + .012, { a: .004, hold: .06, r: .05, v: .06 }); },   // 繼電器加一聲短的載波：按下發送
    pass: t => { tone(NOTE(81), t, { type: 'triangle', r: .25, v: .14, wet: .3 }); tone(NOTE(88), t + .11, { type: 'triangle', r: .6, v: .16, wet: .4 }); },   // 對方回了「收到」
    stars: (t, n) => { const ns = [76, 81, 88]; for (let i = 0; i < n; i++) bell(NOTE(ns[i]), t + i * .22, .15); if (n === 3) chord(t + .7, [64, 69, 76, 83], 2, .04); },
    wrong: t => { tone(208, t, { a: .008, hold: .04, r: .12, v: .1 }); tone(185, t + .13, { a: .008, hold: .04, r: .12, v: .1 }); },   // 訊號沒對上
    error: t => burst(t, { f: 700, q: .7, d: .08, v: .15, type: 'lowpass' }),   // 悶悶的雜訊
    quindar: t => tone(2525, t, { a: .005, hold: .24, r: .01, v: .035 }),   // 阿波羅任務的通話音：船長要說話了
    quindarEnd: t => tone(2475, t, { a: .005, hold: .24, r: .01, v: .035 }),   // 關麥的那一聲（阿波羅：2525 開、2475 關）
    twinkle: t => [84, 84, 91, 91].forEach((n, i) => bell(NOTE(n), t + i * 1.6, .07, .8)),   // 結局：八歲那張畫浮出來時，〈小星星〉的頭四個音，很慢、很遠
    beat: t => {   // 6-5：每個 N 一下。很低、很短的一下，像接收機鎖住訊號時的滴答，也像心跳
      const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(72, t); o.frequency.exponentialRampToValueAtTime(44, t + .12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .006); g.gain.exponentialRampToValueAtTime(1e-4, t + .22); o.connect(g); g.connect(sBus); o.start(t); o.stop(t + .25);
      burst(t, { f: 1100, q: 2, d: .002, v: .03 });
    },
    rx: t => burst(t, { f: 2200 + Math.random() * 300, q: 3, d: .0015, v: .025 }),   // 節點的字一個一個打出來：很輕的一點
    unlock: t => { [0, .32, .64].forEach(d => tone(1250, t + d, { a: .005, hold: .12, r: .02, v: .035 })); chord(t + .9, [62, 69, 74, 76], 2.5, .04); },
  };
  function sfx(name, arg) {
    if (!C || !opts.sfx || !SFX[name]) return;
    const play = () => { try { SFX[name](now(), arg); } catch {} };   // 現在就響，不往後排
    if (C.state === 'running') return play();
    // 第一下：聲音還在被瀏覽器解鎖（非同步），解鎖好了馬上補響；等太久就不響了，免得晚來的音效亂響
    const t0 = performance.now(); C.resume().then(() => { if (performance.now() - t0 < 300) play(); }).catch(() => {});
  }

  // ---------- 背景音樂 ----------
  // 每章一首，越往後越空：第零章在地上，有風、有一段慢慢的琶音；離家越遠，和聲越暗、音越少，船內的低鳴越清楚。
  // 第三、四章是故事的轉折：第三章底下有一個藏在雜訊裡的長短訊號，第四章幾乎什麼都沒有，只有一個高音會突然被遮住。
  // 第五章只剩低鳴和輻射，偶爾從很遠的地方傳來第零章琶音的幾個音。
  // 底噪：離開地球之後（第二章起）一直有一層很小聲的輻射雜訊（太陽風的嘶聲加零星的劈啪），越遠越明顯，音樂越少它越像唯一的伴。
  // 最後一章已經出了太陽風吹得到的地方：太陽的嘶聲沒了，換成星際空間裡幾乎聽不到的東西：銀河宇宙射線偶爾打一下、
  // 星際電漿很細的一條「嗡」（航海家一號在日球層外量到的那種）、很遠的脈衝星規律地滴答。耳機聽不到也沒關係，它們在那裡。
  // 最後一章的音樂：神聖但虛無。很高、很純的長音慢慢浮出來、停很久、散掉，然後是一大段什麼都沒有。
  // 這一章的重點是 relay，音樂本身就是一問一答：我們送出上半句（第零章琶音、信天翁號四個音、星璃的小星星），它接下半句，形狀像但不一樣；
  // 一開始接成牠的音、節拍不穩，越接越像我們。牠們的流量偶爾經過。全部濾過、放遠，不刺耳。
  const D = [[50, 57, 64, 69], [47, 54, 61, 66], [43, 50, 57, 66], [45, 52, 57, 64]];   // D、Bm、G、A：家
  const BM = [[47, 54, 62, 66], [43, 50, 59, 62], [50, 57, 62, 66], [45, 52, 57, 61]];  // Bm、G、D、A：一樣的音，重心換到小調
  const EF = [[40, 47, 52, 53], [40, 46, 52, 55], [38, 45, 50, 53]];                    // E 上面壓一個 F：暗、懸著
  const PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83];
  const VOID = [[50, 57, 64, 69, 76], [48, 55, 62, 67, 74], [46, 53, 60, 65, 72], [48, 55, 62, 69, 76]];   // 只有五度和二度疊起來，沒有三度：說不出是大調還是小調
  const SONGS = {
    title: { chords: D, pool: PENTA, dens: 4, cut: 800, hum: .5, pad: .7, blips: 1, rad: [20, 60] },   // 深夜的通訊室
    '0': { chords: D, pool: PENTA, dens: 5, cut: 2400, hum: 0, air: 1, pad: .9, arp: 76, rest: .08, rad: 0 },   // 發射場：地上，有風，沒有輻射
    '1': { vol: .88, chords: D, pool: PENTA, dens: 4, cut: 1500, hum: .35, pad: .85, arp: 40, rest: .35, blips: .4, rad: [40, 80] },   // 剛上船：琶音慢了一半，開始缺音
    '2': { vol: .84, floor: .25, chords: BM, pool: [59, 62, 64, 66, 69, 71, 74, 76], dens: 2.5, cut: 1100, hum: .45, pad: .75, gaps: 1, hiss: .3, motif: [71, 69, 66, 64], rad: [25, 50] },   // 限電；有一段四個音一直重複
    '3': { vol: .6, floor: .3, chords: EF, dur: 16, pool: [64, 65, 71, 72, 76, 77], dens: 1.5, cut: 900, hum: .55, pad: .6, hiss: .5, pulse: 1, signal: 1, rad: [30, 60] },   // 望遠鏡：反應爐的脈動，雜訊裡的長短音
    '4': { vol: .4, floor: .4, chords: [[33, 40, 45]], dur: 28, pool: [69, 76, 81], dens: .6, cut: 550, hum: .6, pad: .5, occult: 1, wet: .9, rad: [30, 70] },   // 錄影：只有一個高音，會突然被遮住
    '5': { vol: .3, floor: .5, chords: [[38, 45, 50]], dur: 32, pool: [], dens: 0, cut: 500, hum: .7, pad: .3, echo: 1, wet: .9, rad: [20, 50] },   // 只剩低鳴、輻射，和很遠的回音
    '6': { vol: .3, deep: 1, chords: VOID, dur: 26, rests: [10, 25], choir: 1, pool: [74, 76, 81, 86], dens: .35, cut: 4000, hum: .2, wet: 1, relay: 1, rad: 0 },   // 最後一章：太陽風之外。神聖、空；relay 那頭傳來的東西：牠們的流量、我們自己的舊訊號、把我們的句子接下去
  };
  function startSong(key) {
    const p = SONGS[key] ?? SONGS.title, t = now();
    const out = C.createGain(); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(p.vol ?? 1, t + 3); out.connect(mBus);   // vol：越後面越小聲
    const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = p.cut; lp.Q.value = .5; lp.connect(out);
    send(out, p.wet ?? .6, true);
    // 第五、六章額外的遠方殘響：也照這首的音量淡入、停歌時一起淡掉
    const far = C.createGain(); far.gain.setValueAtTime(0, t); far.gain.linearRampToValueAtTime(p.vol ?? 1, t + 3); far.connect(revM);   // 殘響從這首的總音量後面接出去：停掉這首時殘響也跟著停
    const T = (a, b) => t + a + Math.random() * b;
    const s = { key, p, out, far, lp, nodes: [], hist: [], next: t + .1, ci: Math.floor(Math.random() * p.chords.length), noteT: t + 2, arpT: t + 1.5, ai: 0,
      radT: T(8, 15), crT: t + 1, gcrT: T(2, 4), psrT: T(20, 20), pktT: T(3, 4), voiceT: T(10, 8), callT: T(18, 10), learn: 0, motifT: T(6, 6), pulseT: t + 1, sigT: T(10, 10), occT: T(4, 4), echoT: T(15, 15) };
    const loop = (src, ...chain) => { [src, ...chain].reduce((a, b) => (a.connect(b), b)).connect(out); src.start(); s.nodes.push(src); };
    // 底噪不跟著「越後面越小聲」：音樂退開，它還在
    const fl = C.createGain(); fl.gain.setValueAtTime(0, t); fl.gain.linearRampToValueAtTime(1, t + 4); fl.connect(mBus); s.fl = fl;
    const toFloor = (src, ...chain) => { [src, ...chain].reduce((a, b) => (a.connect(b), b)).connect(fl); src.start(); s.nodes.push(src); };
    if (p.hum) {   // 船內：反應爐的低鳴和維生系統的風扇
      const h1 = C.createOscillator(), h2 = C.createOscillator(), hg = C.createGain(); h1.frequency.value = 55; h2.frequency.value = 110.3;
      hg.gain.value = .045 * p.hum; h1.connect(hg); h2.connect(hg); hg.connect(out); h1.start(); h2.start(); s.nodes.push(h1, h2);
      const fb = C.createBiquadFilter(), fg = C.createGain(); fb.type = 'lowpass'; fb.frequency.value = 380; fg.gain.value = .05 * p.hum;
      loop(noise(), fb, fg);
    }
    if (p.air) {   // 地上：戶外的風，很慢地起伏
      const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'bandpass'; b.frequency.value = 700; b.Q.value = .4; g.gain.value = .035;
      const l1 = C.createOscillator(), l1g = C.createGain(), l2 = C.createOscillator(), l2g = C.createGain();
      l1.frequency.value = .05; l1g.gain.value = 350; l1.connect(l1g); l1g.connect(b.frequency);
      l2.frequency.value = .083; l2g.gain.value = .02; l2.connect(l2g); l2g.connect(g.gain);
      l1.start(); l2.start(); s.nodes.push(l1, l2); loop(noise(), b, g);
    }
    if (p.floor) {   // 太陽風：一層一直在的嘶聲，很慢地起伏
      const b = C.createBiquadFilter(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain();
      b.type = 'bandpass'; b.frequency.value = 2600; b.Q.value = .5; g.gain.value = .006 * p.floor;
      l.frequency.value = .06 + Math.random() * .04; lg.gain.value = .003 * p.floor; l.connect(lg); lg.connect(g.gain); l.start(); s.nodes.push(l);
      toFloor(noise(), b, g);
    }
    if (p.deep) {   // 星際空間：比太陽系裡更安靜的底，加一條極細的電漿嗡聲，頻率很慢地飄
      const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'lowpass'; b.frequency.value = 500; g.gain.value = .005; toFloor(noise(), b, g);
      const o = C.createOscillator(), og = C.createGain(), d = C.createOscillator(), dg = C.createGain(), a = C.createOscillator(), ag = C.createGain();
      o.frequency.value = 2600; d.frequency.value = .013; dg.gain.value = 45; d.connect(dg); dg.connect(o.frequency);
      og.gain.value = .0003; a.frequency.value = .021; ag.gain.value = .00025;   // 很細、很小聲：高頻聽久會刺耳
      a.connect(ag); ag.connect(og.gain);
      d.start(); a.start(); s.nodes.push(d, a); toFloor(o, og);
    }
    if (p.hiss) { const b = C.createBiquadFilter(), b2 = C.createBiquadFilter(), g = C.createGain(); b.type = 'highpass'; b.frequency.value = 3000; b2.type = 'lowpass'; b2.frequency.value = 6000; g.gain.value = .01 * p.hiss; loop(noise(), b, b2, g); }   // 上面切掉，嘶聲才不刺
    s.timer = setInterval(() => tick(s), 200); tick(s);
    return s;
  }
  function farWet(s, g, amt) { const w = C.createGain(); w.gain.value = amt; g.connect(w); w.connect(s.far); }
  function pad(s, t, notes, dur) {
    s.hist.push({ t, notes }); if (s.hist.length > 4) s.hist.shift();
    notes.forEach((n, i) => {
      const o = C.createOscillator(), g = C.createGain(); o.type = i ? 'sawtooth' : 'triangle'; o.frequency.value = NOTE(n); o.detune.value = (Math.random() - .5) * 12;
      const v = (i ? .018 : .045) * s.p.pad;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .4); g.gain.linearRampToValueAtTime(v * .8, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur * 1.15);
      o.connect(g); g.connect(s.lp); o.start(t); o.stop(t + dur * 1.2);
    });
  }
  // 最後一章的和弦：每個音是三個幾乎一樣的正弦，慢慢浮出來，停住，散掉。沒有樂器的顆粒，像很多人在很遠的地方唱同一個音
  function choir(s, t, notes, dur) {
    s.hist.push({ t, notes }); if (s.hist.length > 4) s.hist.shift();
    notes.forEach((n, i) => {
      const g = C.createGain(), v = (i ? .007 : .012) * (1 - i * .08);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .45); g.gain.linearRampToValueAtTime(v * .85, t + dur * .8); g.gain.linearRampToValueAtTime(0, t + dur * 1.15);
      g.connect(s.lp); farWet(s, g, .7);
      [-5, 0, 5].forEach(c => { const o = C.createOscillator(); o.frequency.value = NOTE(n + 12); o.detune.value = c + (Math.random() - .5) * 2; o.connect(g); o.start(t); o.stop(t + dur * 1.2); });
    });
  }
  const chordAt = (s, t) => (s.hist.filter(h => h.t <= t).pop() ?? s.hist[0])?.notes;
  function pluck(f, t, v, to, r = 1.8) {   // 琶音用：像輕輕撥一下的鐘
    tone(f, t, { a: .004, r, v, to }); tone(f * 2, t, { a: .004, r: r * .4, v: v * .2, to });
  }
  // 第六章用：FM 合成的金屬音，聽起來不像任何樂器
  function fm(f, t, { ratio = 1.414, index = 2, a = .005, d = .12, v = .02, to, glide } = {}) {
    const c = C.createOscillator(), m = C.createOscillator(), mg = C.createGain(), g = C.createGain();
    c.frequency.setValueAtTime(f, t); m.frequency.setValueAtTime(f * ratio, t); mg.gain.setValueAtTime(f * index, t);
    if (glide) { c.frequency.exponentialRampToValueAtTime(glide, t + a + d); m.frequency.exponentialRampToValueAtTime(glide * ratio, t + a + d); }
    mg.gain.exponentialRampToValueAtTime(f * index * .1, t + a + d);
    m.connect(mg); mg.connect(c.frequency); env(g, t, a, v, 0, d); c.connect(g); g.connect(to);
    c.start(t); m.start(t); c.stop(t + a + d + .05); m.stop(t + a + d + .05);
  }
  // 牠們的音階：55 Hz 的第 11、13、17、19、23、29 個泛音，每個音都落在鋼琴的兩個鍵中間
  const ALIEN = [11, 13, 17, 19, 23, 29].map(k => 55 * k);
  function tick(s) {
    const p = s.p, n0 = now(), ahead = n0 + .6;
    for (const k of ['next', 'noteT', 'arpT', 'radT', 'motifT', 'pulseT', 'sigT', 'occT', 'echoT', 'pktT', 'voiceT', 'callT', 'crT', 'gcrT', 'psrT']) if (s[k] < n0) s[k] = n0 + .1;   // 分頁在背景時計時器會被放慢：錯過的就跳過
    while (p.floor && s.crT < ahead) {   // 太陽風裡零星的劈啪，大小不一
      burst(s.crT, { f: 2000 + Math.random() * 5000, q: .7, d: .0008 + Math.random() * .002, v: (.004 + Math.random() * .014) * p.floor, to: s.fl });
      s.crT += .05 + Math.random() ** 2 * 1.2 / p.floor;
    }
    while (p.deep && s.gcrT < ahead) {   // 銀河宇宙射線：出了日球層反而更多，但一顆一顆的，很乾、很短
      burst(s.gcrT, { f: 3000, q: .3, d: .0005, v: .006 + Math.random() * .012, to: s.fl });
      s.gcrT += 1 + Math.random() * 5;
    }
    if (p.deep && s.psrT < ahead) {   // 很遠的脈衝星：固定的滴答，慢慢浮出來又沉下去，從頭到尾不會快一點或慢一點
      const per = [.714, 1.337, .253][Math.floor(Math.random() * 3)], len = 14 + Math.random() * 10;
      for (let k = 0; k * per < len; k++) burst(s.psrT + k * per, { f: 1800, q: 5, d: .002, v: .012 * Math.sin(Math.PI * k * per / len) ** 2, to: s.fl });
      s.psrT += len + 40 + Math.random() * 50;
    }
    if (p.rad && s.radT < ahead) { radiation(s.radT, s.out); s.radT += p.rad[0] + Math.random() * (p.rad[1] - p.rad[0]); }   // 突然一陣輻射雜訊
    while (s.next < ahead) {   // 和弦
      const dur = p.dur ?? 12;
      if (p.gaps && Math.random() < .35) burst(s.next + 1, { f: 2200, q: 2, d: .006, v: .15, to: s.out });   // 限電：這個和弦沒來，只聽到繼電器
      else if (p.choir) choir(s, s.next, p.chords[s.ci % p.chords.length], dur);
      else pad(s, s.next, p.chords[s.ci % p.chords.length], dur);
      s.next += dur + (p.rests ? p.rests[0] + Math.random() * (p.rests[1] - p.rests[0]) : 0); s.ci++;
    }
    while (p.dens && s.noteT < ahead) {   // 零星的音：越後面越少
      const n = p.pool[Math.floor(Math.random() * p.pool.length)] + (Math.random() < .25 ? 12 : 0);
      if (p.choir) {   // 最後一章：偶爾一個很高的音，像玻璃，響很久，飄進很遠的殘響
        const g = C.createGain(); g.connect(s.lp); farWet(s, g, .8); tone(NOTE(n), s.noteT, { a: .02, r: 10, v: .03, to: g }); tone(NOTE(n) * 2, s.noteT, { a: .02, r: 3, v: .003, to: g });
      } else tone(NOTE(n), s.noteT, { a: .01, r: 3 + 6 / p.dens, v: .04, to: s.lp });
      if (p.blips && Math.random() < .5 * p.blips) {   // 遠處零星的通訊嗶聲
        const t = s.noteT + 2 + Math.random() * 4, f = 900 + Math.floor(Math.random() * 6) * 150;
        for (let k = 0, m = 1 + Math.floor(Math.random() * 4); k < m; k++) tone(f, t + k * .09, { a: .003, hold: .03, r: .01, v: .01, to: s.out });
      }
      s.noteT += (60 / p.dens) * (.5 + Math.random());
    }
    while (p.arp && s.arpT < ahead) {   // 琶音：和弦的音一上一下，偶爾空一拍
      const c = chordAt(s, s.arpT), step = [0, 1, 2, 3, 2, 1][s.ai % 6], up = (s.ai % 12) >= 6 ? 12 : 0;
      if (c && Math.random() > p.rest) pluck(NOTE(c[step] + 12 + up), s.arpT, .028, s.lp);
      s.arpT += 30 / p.arp; s.ai++;
    }
    if (p.motif && s.motifT < ahead) {   // 第二章：四個音，每隔一陣子又出現一次，一模一樣，像有人一直在說同一句話
      const t = s.motifT, b = C.createBiquadFilter(), g = C.createGain(); b.type = 'bandpass'; b.frequency.value = 1200; b.Q.value = 1.5; g.gain.value = 1; b.connect(g); g.connect(s.out);
      const cut = Math.random() < .3 ? 1 + Math.floor(Math.random() * 3) : 4;   // 有時候被雜訊打斷
      p.motif.slice(0, cut).forEach((n, i) => tone(NOTE(n), t + i * .55, { type: 'square', a: .01, hold: .3, r: .25, v: .012, to: b }));
      if (cut < 4) burst(t + cut * .55, { f: 2500, q: .7, d: .25, v: .05, to: s.out });
      s.motifT += 18 + Math.random() * 14;
    }
    while (p.pulse && s.pulseT < ahead) {   // 第三章：反應爐開了，很低、很慢的脈動
      const t = s.pulseT, o = C.createOscillator(), g = C.createGain();
      o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(42, t + .3);
      env(g, t, .02, .09, 0, .5); o.connect(g); g.connect(s.out); o.start(t); o.stop(t + .6);
      s.pulseT += 2.4;
    }
    if (p.signal && s.sigT < ahead) {   // 第三章：雜訊底下，一串很小聲的長短音
      let t = s.sigT; const f = 1300 + Math.random() * 40;
      for (let i = 0, m = 6 + Math.floor(Math.random() * 6); i < m; i++) { const d = Math.random() < .4 ? .35 : .12; tone(f, t, { a: .004, hold: d, r: .02, v: .006, to: s.out }); t += d + .12; }
      s.sigT += 25 + Math.random() * 30;
    }
    if (p.occult && s.occT < ahead) {   // 第四章：一個很高的音慢慢浮上來，突然被遮住，過幾秒又突然回來，再慢慢散掉
      const t = s.occT, o = C.createOscillator(), g = C.createGain(), lfo = C.createOscillator(), lg = C.createGain(), v = .014;
      o.frequency.value = NOTE(p.pool[Math.floor(Math.random() * p.pool.length)] + 12); lfo.frequency.value = 4.5; lg.gain.value = 3; lfo.connect(lg); lg.connect(o.frequency);
      const a = t + 4, b = a + 3 + Math.random() * 5, c = b + 2 + Math.random() * 3, d = c + 4;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, a); g.gain.setValueAtTime(v, b); g.gain.linearRampToValueAtTime(0, b + .01);
      g.gain.setValueAtTime(0, c); g.gain.linearRampToValueAtTime(v, c + .01); g.gain.setValueAtTime(v, d); g.gain.linearRampToValueAtTime(0, d + 5);
      o.connect(g); g.connect(s.out); o.start(t); lfo.start(t); o.stop(d + 5.1); lfo.stop(d + 5.1);
      s.occT = d + 5 + 12 + Math.random() * 18;
    }
    // 最後一章：relay 傳過來的東西都先經過這個濾波器：悶一點、遠一點，不刺耳
    if (p.relay && !s.rb) { const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'lowpass'; b.frequency.value = 1800; b.Q.value = .4; g.gain.value = .7; b.connect(g); g.connect(s.out); farWet(s, g, .6); s.rb = b; }
    const rOut = s.rb ?? s.out;
    if ((p.alien || p.relay) && s.pktT < ahead) {   // 網路上的流量：一陣一陣的短封包，7 拍和 11 拍兩個週期疊在一起，永遠對不齊
      const t = s.pktT, n = 12 + Math.floor(Math.random() * 20), st = .11, f0 = ALIEN[Math.floor(Math.random() * ALIEN.length)] * (p.relay ? 1 : 2);
      const a7 = Math.floor(Math.random() * 128), a11 = Math.floor(Math.random() * 2048);
      for (let i = 0; i < n; i++) {
        if (a7 >> (i % 7) & 1) fm(f0, t + i * st, { ratio: 1.414, index: 1.5, d: .05, v: .008, to: rOut });
        if (a11 >> (i % 11) & 1) fm(f0 * 1.5, t + i * st + st / 2, { ratio: 2.76, index: 1, d: .03, v: .005, to: rOut });
      }
      s.pktT += n * st + (p.relay ? 40 + Math.random() * 30 : 5 + Math.random() * 10);
    }
    if ((p.alien || p.relay) && s.voiceT < ahead) {   // 牠的聲音：在牠的音階上慢慢滑，帶一點金屬感
      let t = s.voiceT; const m = 3 + Math.floor(Math.random() * 3);
      const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'lowpass'; b.frequency.value = 2500; g.gain.value = 1; b.connect(g); g.connect(rOut); farWet(s, g, .9);
      let f = ALIEN[Math.floor(Math.random() * ALIEN.length)];
      for (let i = 0; i < m; i++) { const nf = ALIEN[Math.floor(Math.random() * ALIEN.length)], d = .8 + Math.random() * 1.2; fm(f, t, { ratio: 1.007, index: .6, a: .3, d, v: .012, to: b, glide: nf }); f = nf; t += d * .8; }
      s.voiceT = t + (p.relay ? 70 + Math.random() * 40 : 15 + Math.random() * 15);
    }
    if (p.relay && s.callT < ahead) {   // 這一章的音樂本身：我們送出上半句，relay 接下半句。形狀像，但不一樣
      // 我們的句子都是舊訊號：第零章的琶音、信天翁號那四個音、星璃練的小星星。它接的是「我們會接的」下半句
      const PH = [
        { q: [62, 69, 76, 81], a: [79, 76, 71, 74], b: .4 },                 // 琶音往上，它往下收回到家
        { q: [71, 69, 66, 64], a: [66, 69, 71, 74], b: .55 },                // 信天翁號那四個音，它反過來往上走
        { q: [62, 62, 69, 69, 71, 71, 69], a: [67, 67, 66, 66, 64, 64, 62], b: .42 },   // 小星星：它知道下一句
      ];
      const ph = PH[s.phI = ((s.phI ?? Math.floor(Math.random() * 3)) + 1 + Math.floor(Math.random() * 2)) % 3];
      const t = s.callT, near = Math.min(1, s.learn / 6), beat = ph.b;
      ph.q.forEach((n, i) => pluck(NOTE(n), t + i * beat, .02, s.out, 2.2));
      // 一開始接成牠的音、節拍也不穩；接越多次越像我們的，也接得越快、越穩
      const back = t + ph.q.length * beat + .5 + 2.5 * (1 - near), bb = beat * (1.35 - .35 * near);
      ph.a.forEach((n, i) => {
        const al = ALIEN[(n + i) % ALIEN.length], theirs = al > 900 ? al / 2 : al;
        const f = Math.random() < .15 + .85 * near ? NOTE(n) : theirs, jit = (1 - near) * (Math.random() - .5) * bb * .6;
        fm(f, back + i * bb + jit, { ratio: near > .7 ? 2 : 1.414, index: 1.1 - .8 * near, a: .015, d: 1.4, v: .014, to: rOut });
      });
      s.learn++; s.callT = back + ph.a.length * bb + 14 + Math.random() * 14;   // 一問一答之後，很長的空
    }
    if (p.alien && s.callT < ahead) {   // 我們送出去第零章的琶音，牠回一段同樣形狀的。一開始用牠的音，回得越多次越像我們的
      const t = s.callT, c = D[Math.floor(Math.random() * 4)], steps = [0, 1, 2, 3, 2, 1], beat = 30 / 76, near = Math.min(1, s.learn / 5);
      steps.forEach((k, i) => pluck(NOTE(c[k] + 12), t + i * beat, .016, s.out));
      const back = t + steps.length * beat + 1.5;
      steps.forEach((k, i) => {
        const ours = NOTE(c[k] + 12), theirs = ALIEN[k % ALIEN.length] * (ALIEN[k % ALIEN.length] > 900 ? .5 : 1);
        const f = Math.random() < near ? ours : theirs;
        fm(f, back + i * beat * (1.3 - .3 * near), { ratio: near > .8 ? 2 : 1.414, index: 1.2 - near, a: .01, d: .9, v: .012, to: s.out });
      });
      s.learn++; s.callT += 35 + Math.random() * 20;
    }
    if (p.echo && s.echoT < ahead) {   // 第五章：很遠的地方，第零章的琶音傳過來幾個音
      const c = D[Math.floor(Math.random() * 4)], m = 3 + Math.floor(Math.random() * 4);
      const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'lowpass'; b.frequency.value = 1200; g.gain.value = 1; b.connect(g); g.connect(s.out); farWet(s, g, 1);
      for (let i = 0; i < m; i++) pluck(NOTE(c[[0, 1, 2, 3, 2, 1][i]] + 12), s.echoT + i * 30 / 76, .016, b, 2.5);
      s.echoT += 45 + Math.random() * 45;
    }
  }
  // 太空裡的輻射雜訊：安靜了很久，突然一陣。三種輪流：劈啪的靜電、往下滑的哨聲（電漿波的 whistler）、一陣湧上來又退掉的嘶聲
  function radiation(t, to) {   // 比原本小 4 dB、嘶聲湧上來更慢：寫程式時不要突然被打斷（Gemini 4 Hydrogen 試聽建議）
    const kind = Math.floor(Math.random() * 3);
    if (kind === 0) {   // 靜電：一串密密麻麻、大小不一的劈啪
      const n = 20 + Math.floor(Math.random() * 40), len = .4 + Math.random() * 1.2;
      for (let i = 0; i < n; i++) burst(t + Math.random() * len, { f: 1500 + Math.random() * 5000, q: .8, d: .001 + Math.random() * .004, v: .013 + Math.random() * .05, to });
    } else if (kind === 1) {   // 哨聲：從高頻往下滑，帶一點雜訊
      const o = C.createOscillator(), g = C.createGain(), f0 = 4000 + Math.random() * 3000, d = 1.2 + Math.random() * 1.5;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(300 + Math.random() * 300, t + d);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.0075, t + .2); g.gain.exponentialRampToValueAtTime(1e-4, t + d);
      o.connect(g); g.connect(to); o.start(t); o.stop(t + d + .05);
      burst(t, { f: f0 * .7, q: 1, d: .3, v: .0095, to });
    } else {   // 嘶聲：一陣雜訊湧上來，抖幾下，又退掉
      const n = noise(), b = C.createBiquadFilter(), g = C.createGain(), d = 1.5 + Math.random() * 2.5;
      b.type = 'bandpass'; b.frequency.setValueAtTime(800 + Math.random() * 2000, t); b.frequency.linearRampToValueAtTime(400 + Math.random() * 3000, t + d); b.Q.value = .6;
      g.gain.setValueAtTime(0, t); for (let k = 1; k <= 8; k++) g.gain.linearRampToValueAtTime(.032 * Math.sin(Math.PI * k / 9) ** 1.5 * (.4 + Math.random() * .6), t + d * k / 9); g.gain.linearRampToValueAtTime(0, t + d);
      n.connect(b); b.connect(g); g.connect(to); n.start(t, Math.random()); n.stop(t + d + .05);
    }
  }
  function stopSong(s, fade = 1.5) {
    clearInterval(s.timer); const t = now();
    for (const g of [s.out, s.far, s.fl]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); }
    setTimeout(() => { s.nodes.forEach(n => { try { n.stop(); } catch {} }); s.out.disconnect(); s.far.disconnect(); s.fl.disconnect(); }, fade * 1000 + 200);
  }
  function music(key) {   // key：'title'、章的 id，null 表示安靜
    want = key;
    if (!C || C.state !== 'running') return;
    if (song?.key === key) return;
    if (song) { stopSong(song); song = null; }
    if (key != null) song = startSong(key);
  }
  // 寫程式的時候音樂退後一點；劇情動畫自己在出聲時（1-12 的圓、2-23 琴聲、2-24 提示音）背景音樂幾乎讓開，結束後回到原本的大小
  function applyDuck() { if (C) duckG.gain.setTargetAtTime(held ? .12 : ducked ? .5 : 1, now(), held ? .3 : 1.2); }
  function duck(on) { ducked = on; applyDuck(); }
  function hold(on) { held = Math.max(0, held + (on ? 1 : -1)); applyDuck(); }
  // 給劇情題用：同一個 AudioContext，接在音樂（或音效）的音量後面，設定頁、靜音、暫停選單都管得到
  function story(kind = 'music') {
    if (!C) return null;
    const out = C.createGain(); out.connect(kind === 'sfx' ? sBus : stBus); hold(true);
    let done = false;
    return { ac: C, out, close() {
      if (done) return; done = true; hold(false);
      out.gain.cancelScheduledValues(now()); out.gain.setValueAtTime(out.gain.value, now()); out.gain.linearRampToValueAtTime(0, now() + .08);
      setTimeout(() => out.disconnect(), 150);
    } };
  }
  function muffle(on) { if (C) muffleF.frequency.setTargetAtTime(on ? 500 : 20000, now(), .15); }   // 暫停選單：像隔了一道門

  // ---------- 1-12：傅立葉的圓變成聲音 ----------
  // 每個圓是一個正弦波：轉得多快就是第幾個泛音，圓多大就多大聲。對焦時圓一個一個加上去，聲音也一個一個長出來
  const fourier = (() => {
    const BASE = 110, MAXK = 24;
    let g = null, gs = [], os = [], amps = [], total = 1;
    return {
      start(byFreq) {
        this.stop(); if (!C || C.state !== 'running' || !opts.music) return;
        amps = byFreq.map(([f, r]) => [Math.abs(f), r]); total = amps.reduce((s, [k, r]) => s + (k && k <= MAXK ? r : 0), 0) || 1;
        g = C.createGain(); g.gain.setValueAtTime(0, now()); g.gain.linearRampToValueAtTime(1, now() + 1); g.connect(stBus); const w = C.createGain(); w.gain.value = .35; g.connect(w); w.connect(revSt);   // 走劇情那條線：背景音樂讓開時它不跟著變小
        os = []; gs = []; hold(true);
        for (let k = 1; k <= MAXK; k++) { const o = C.createOscillator(), gg = C.createGain(); o.frequency.value = BASE * k; gg.gain.value = 0; o.connect(gg); gg.connect(g); o.start(); os.push(o); gs.push(gg); }
      },
      set(m) {   // 用了前 m 個圓（依頻率由低到高）
        if (!g) return; const a = new Array(MAXK + 1).fill(0);
        for (const [k, r] of amps.slice(0, m)) if (k && k <= MAXK) a[k] += r;
        gs.forEach((gg, i) => gg.gain.setTargetAtTime(.25 * a[i + 1] / total, now(), .12));
      },
      end() { this.stop(4); },   // 畫完：慢慢淡掉
      stop(fade = .4) {
        if (!g) return; const gg = g, o = os; g = null; hold(false);
        gg.gain.cancelScheduledValues(now()); gg.gain.setValueAtTime(gg.gain.value, now()); gg.gain.linearRampToValueAtTime(0, now() + fade);
        setTimeout(() => { o.forEach(x => x.stop()); gg.disconnect(); }, fade * 1000 + 200);
      },
    };
  })();

  // ---------- 2-22：信天翁號的信標 ----------
  // 一段固定節奏的嗶聲，節奏就是封包檔頭的 bits（1 長、0 短）。一開始藏在雜訊裡，雜訊褪掉以後只剩它
  const beacon = (() => {
    let cur = null;
    return {
      start(bits, secs, clearAt) {   // clearAt：第幾秒雜訊褪掉
        this.stop(); if (!C || C.state !== 'running' || !opts.music) return;
        const t0 = now() + .2, out = C.createGain(), sig = C.createGain(), nz = C.createGain();
        out.connect(mBus); send(out, .25, true); sig.connect(out); nz.connect(out);   // 殘響接在 out 後面，停的時候一起靜掉
        out.gain.setValueAtTime(1, t0); out.gain.setValueAtTime(1, t0 + secs - 3); out.gain.linearRampToValueAtTime(0, t0 + secs);
        nz.gain.setValueAtTime(0, t0); nz.gain.linearRampToValueAtTime(.12, t0 + 1.5); nz.gain.setValueAtTime(.12, t0 + clearAt - 1); nz.gain.linearRampToValueAtTime(0, t0 + clearAt + .5);
        sig.gain.setValueAtTime(.12, t0); sig.gain.setValueAtTime(.12, t0 + clearAt - 1); sig.gain.linearRampToValueAtTime(1, t0 + clearAt + .5);
        const n = noise(), nb = C.createBiquadFilter(); nb.type = 'bandpass'; nb.frequency.value = 900; nb.Q.value = .4; n.connect(nb); nb.connect(nz); n.start(t0); n.stop(t0 + secs + .1);
        for (let t = t0 + .5; t < t0 + secs - 1;) {
          for (const b of bits) { tone(660, t, { a: .004, hold: b === '1' ? .17 : .05, r: .01, v: .14, to: sig }); t += b === '1' ? .26 : .14; }
          t += 1.2;
        }
        cur = { out, n };
      },
      stop() {
        if (!cur) return; const c = cur; cur = null;
        c.out.gain.cancelScheduledValues(now()); c.out.gain.setValueAtTime(c.out.gain.value, now()); c.out.gain.linearRampToValueAtTime(0, now() + .3);
        setTimeout(() => { try { c.n.stop(); } catch {} c.out.disconnect(); }, 500);   // 已經排好的嗶聲接在 out 後面，一起靜掉
      },
    };
  })();

  return {
    init(o) { opts = o; },
    setVolume,
    unlock() {   // 瀏覽器規定：玩家點第一下之後才能出聲
      if (!AC) return;
      try { if (!C) build(); if (C.state !== 'running') C.resume().then(() => music(want)); else music(want); } catch {}
    },
    music, duck, muffle, sfx, fourier, beacon, story,
  };
})();
