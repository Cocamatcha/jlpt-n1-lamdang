/* ============================================================================
 * NHẪN GIẢ ĐẤU TRÍ — SHINOBI BATTLE 1-1 (ORIGINAL ENGINE FOR JLPT N2 • LÂM ĐẶNG)
 * Lazy-loaded module: ./data/shinobi_battle.js
 * 100% Original SVG Characters (Naruto-inspired archetypes), 3 Arenas,
 * Chakra & Jutsu system, Web Audio SFX, SRS SM-2 integration, Ghost PvP Code.
 * ============================================================================ */
(function () {
  if (window.ShinobiBattle) return;

  // ---------- 1. PRO ANIME FIGHTING DSP AUDIO ENGINE (10 SIGNATURE SKILLS) ----------
  let _audioCtx = null;
  let _masterOut = null;
  let _muted = false;
  let _noiseBuf = null;
  let _distCurve = null;
  function getCtx() {
    if (_muted) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!_audioCtx) {
        _audioCtx = new AC();
        const comp = _audioCtx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.004;
        comp.release.value = 0.16;
        const masterGain = _audioCtx.createGain();
        masterGain.gain.value = 0.92;
        comp.connect(masterGain);
        masterGain.connect(_audioCtx.destination);
        _masterOut = comp;
      }
      if (_audioCtx.state === 'suspended') _audioCtx.resume();
      return _audioCtx;
    } catch (_) { return null; }
  }
  function getOut(ctx) { return _masterOut || ctx.destination; }
  function getNoiseBuffer(ctx) {
    if (_noiseBuf && _noiseBuf.sampleRate === ctx.sampleRate) return _noiseBuf;
    const len = Math.floor(ctx.sampleRate * 1.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    _noiseBuf = buf;
    return buf;
  }
  function getDistCurve() {
    if (_distCurve) return _distCurve;
    const n = 256, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + 22) * x * 20 * (Math.PI / 180)) / (Math.PI + 22 * Math.abs(x));
    }
    _distCurve = curve;
    return curve;
  }
  function tone(freq, dur, type, vol, slideTo, delaySec, distort) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (delaySec || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(Math.max(24, freq), now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo), now + dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.18, now + Math.min(0.012, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    if (distort) {
      const ws = ctx.createWaveShaper();
      ws.curve = getDistCurve();
      osc.connect(ws);
      ws.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(getOut(ctx));
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }
  function noiseSweep(dur, fStart, fMid, fEnd, filterType, qVal, vol, delaySec) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (delaySec || 0);
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const flt = ctx.createBiquadFilter();
    flt.type = filterType || 'bandpass';
    flt.Q.value = qVal || 2.0;
    flt.frequency.setValueAtTime(Math.max(40, fStart), now);
    if (fMid) flt.frequency.exponentialRampToValueAtTime(Math.max(40, fMid), now + dur * 0.45);
    if (fEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.24, now + Math.min(0.025, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(getOut(ctx));
    src.start(now);
    src.stop(now + dur + 0.03);
  }
  function lfoTone(baseFreq, endFreq, lfoRate, lfoDepth, dur, type, vol, delaySec) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (delaySec || 0);
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = type || 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    lfo.frequency.setValueAtTime(lfoRate, now);
    lfoGain.gain.setValueAtTime(lfoDepth, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(getOut(ctx));
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.03);
    lfo.stop(now + dur + 0.03);
  }
  function noiseBurst(dur, fStart, fEnd, filterType, vol, delaySec) {
    noiseSweep(dur, fStart, null, fEnd, filterType, 1.8, vol, delaySec);
  }
  const SFX = {
    gong() {
      // Taiko double-drum + Japanese Hyoshigi wooden clapper
      tone(130, 0.24, 'sine', 0.34, 46, 0, true);
      tone(142, 0.32, 'sine', 0.36, 42, 0.15, true);
      tone(2150, 0.05, 'square', 0.12, 1600, 0.30);
      tone(2350, 0.06, 'square', 0.14, 1750, 0.39);
    },
    slash() {
      noiseSweep(0.14, 3600, 1400, 620, 'bandpass', 2.4, 0.26, 0);
      tone(165, 0.14, 'sine', 0.30, 40, 0.03, true);
      tone(1620, 0.10, 'triangle', 0.13, 680, 0.03);
    },
    crit() {
      tone(1480, 0.09, 'triangle', 0.14, 2400, 0.05);
      tone(195, 0.18, 'sine', 0.32, 34, 0.04, true);
    },
    jutsu() {
      // Anime Chakra surge riser before character ultimate detonates
      lfoTone(320, 960, 16, 45, 0.22, 'triangle', 0.16, 0);
      tone(120, 0.42, 'sine', 0.34, 30, 0.18, true);
    },
    parry() {
      // Authentic steel-on-steel katana clang!
      tone(2320, 0.22, 'square', 0.15, 2050, 0);
      tone(3490, 0.20, 'triangle', 0.17, 3020, 0.008);
      tone(4620, 0.14, 'sine', 0.11, 4100, 0.015);
      noiseSweep(0.10, 5800, 3400, 2200, 'highpass', 1.4, 0.22, 0);
    },
    enemyHit() {
      noiseSweep(0.15, 2200, 900, 380, 'bandpass', 2.0, 0.24, 0);
      tone(120, 0.20, 'sine', 0.34, 34, 0.03, true);
      tone(260, 0.15, 'sawtooth', 0.14, 95, 0.03);
    },
    miss() {
      noiseSweep(0.16, 950, 420, 200, 'lowpass', 1.6, 0.22, 0);
      tone(220, 0.22, 'sawtooth', 0.16, 82, 0);
      tone(105, 0.22, 'sine', 0.28, 34, 0.03, true);
    },
    skill(charId, isJutsu) {
      const mult = isJutsu ? 1.25 : 1.0;
      if (charId === 'honin') {
        // HỎA NHẪN: Lốc Phong Toàn Cầu + Lửa rực cháy gầm rú + Nổ lửa trầm!
        lfoTone(380, 920, 24, 65, 0.24, 'sawtooth', 0.14 * mult, 0);
        noiseSweep(0.38, 260, 1450, 220, 'bandpass', 3.2, 0.34 * mult, 0.02);
        tone(155, 0.32, 'sine', 0.38 * mult, 30, 0.10, true);
        if (isJutsu) {
          noiseSweep(0.45, 1800, 620, 140, 'lowpass', 2.0, 0.38, 0.18);
          tone(110, 0.48, 'sine', 0.42, 26, 0.20, true);
        }
      } else if (charId === 'rainin') {
        // LÔI NHẪN: Ngàn chim điện cao thế Chidori + Sét đánh xé trời!
        [0, 0.04, 0.08, 0.13, 0.18].forEach((d, i) => {
          tone(2600 + i * 520, 0.05, 'sawtooth', 0.11 * mult, 1100 + i * 240, d, true);
        });
        noiseSweep(0.24, 6200, 2800, 900, 'bandpass', 3.5, 0.30 * mult, 0.03);
        tone(180, 0.22, 'sine', 0.32 * mult, 36, 0.12, true);
        if (isJutsu) {
          noiseSweep(0.48, 4800, 900, 110, 'lowpass', 1.6, 0.40, 0.16);
          tone(95, 0.50, 'sawtooth', 0.24, 28, 0.18, true);
        }
      } else if (charId === 'inin') {
        // Y NHẪN: Cú đấm Anh Hoa Xung vỡ đất + Âm hưởng Koto hoa anh đào thanh khiết!
        tone(185, 0.26, 'sine', 0.40 * mult, 26, 0.02, true);
        noiseSweep(0.26, 1600, 480, 120, 'lowpass', 2.2, 0.32 * mult, 0.03);
        [659, 988, 1318, 1976].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12 * mult, f * 1.02, 0.08 + i * 0.045));
        if (isJutsu) {
          tone(110, 0.44, 'sine', 0.42, 24, 0.16, true);
          tone(2637, 0.32, 'sine', 0.13, 2093, 0.24);
        }
      } else if (charId === 'kagenin') {
        // ẢNH NHẪN: 3 phi tiêu Shuriken rít gió liên hoàn + Nhát chém thép bóng tối!
        [0, 0.07, 0.14].forEach((d) => {
          noiseSweep(0.09, 4600, 2200, 900, 'bandpass', 4.0, 0.24 * mult, d);
          tone(2900, 0.07, 'triangle', 0.11 * mult, 1200, d + 0.01);
        });
        tone(145, 0.22, 'sine', 0.32 * mult, 36, 0.16, true);
        if (isJutsu) {
          tone(3200, 0.18, 'square', 0.13, 1850, 0.20);
          noiseSweep(0.32, 3400, 750, 180, 'bandpass', 2.6, 0.32, 0.20);
        }
      } else if (charId === 'bukinin') {
        // VŨ KHÍ SƯ (Tenten): Xoay trường côn vút gió + Mưa 5 phi tiêu/kunai cắm phập!
        noiseSweep(0.14, 700, 2200, 600, 'bandpass', 3.5, 0.26 * mult, 0);
        [0.06, 0.11, 0.16, 0.21, 0.26].forEach((d, i) => {
          tone(1950 + i * 240, 0.08, 'square', 0.10 * mult, 1100 + i * 110, d);
          noiseSweep(0.07, 4800, 2600, 1200, 'highpass', 1.6, 0.18 * mult, d);
        });
        if (isJutsu) tone(150, 0.30, 'sine', 0.34, 38, 0.24, true);
      } else if (charId === 'hananin') {
        // TÂM HOA NHẪN (Ino): Sóng tâm linh huyền ảo rung LFO + Chuông pha lê!
        lfoTone(660, 1046, 11, 55, 0.34, 'sine', 0.18 * mult, 0);
        lfoTone(990, 1568, 13, 75, 0.34, 'triangle', 0.14 * mult, 0.03);
        noiseSweep(0.26, 2400, 4200, 1800, 'bandpass', 4.5, 0.18 * mult, 0.04);
        tone(1760, 0.22, 'sine', 0.13 * mult, 880, 0.18);
        if (isJutsu) lfoTone(523, 2093, 18, 120, 0.42, 'triangle', 0.18, 0.14);
      } else if (charId === 'kyonin') {
        // CỰ LỰC NHẪN (Choji): Hóa khổng lồ + Đập địa chấn rung trời sập đất!
        tone(68, 0.18, 'sawtooth', 0.24 * mult, 145, 0, true);
        tone(135, 0.42, 'sine', 0.44 * mult, 24, 0.10, true);
        noiseSweep(0.42, 900, 260, 75, 'lowpass', 2.4, 0.38 * mult, 0.10);
        if (isJutsu) {
          tone(92, 0.54, 'sine', 0.46, 22, 0.20, true);
          noiseSweep(0.52, 1200, 180, 60, 'lowpass', 1.8, 0.42, 0.20);
        }
      } else if (charId === 'mushinin') {
        // TRÙNG NHẪN (Shino): Bầy hắc trùng vo ve rợn người + Hút sinh lực xoáy ngược!
        lfoTone(215, 195, 22, 28, 0.36, 'sawtooth', 0.13 * mult, 0);
        lfoTone(232, 210, 27, 32, 0.36, 'sawtooth', 0.12 * mult, 0.02);
        noiseSweep(0.34, 1900, 2900, 1100, 'bandpass', 4.2, 0.22 * mult, 0.01);
        // Life-drain siphon rising hum
        tone(340, 0.24, 'sine', 0.14 * mult, 860, 0.16);
        if (isJutsu) lfoTone(160, 420, 32, 55, 0.44, 'sawtooth', 0.18, 0.14);
      } else if (charId === 'funin') {
        // PHONG ĐAO NHẪN (Asuma): 2 lưỡi gió Phong Độn rít sắc lẹm cắt không khí!
        noiseSweep(0.16, 700, 4800, 950, 'bandpass', 5.0, 0.32 * mult, 0);
        tone(1750, 0.11, 'triangle', 0.15 * mult, 620, 0.02);
        noiseSweep(0.18, 900, 5400, 820, 'bandpass', 5.0, 0.34 * mult, 0.12);
        tone(2200, 0.12, 'triangle', 0.16 * mult, 780, 0.14);
        if (isJutsu) {
          noiseSweep(0.32, 1200, 6000, 650, 'bandpass', 4.2, 0.36, 0.22);
          tone(160, 0.26, 'sine', 0.32, 38, 0.24, true);
        }
      } else if (charId === 'hakunin') {
        // BẠCH NHÃN NHẪN (Neji): Liên hoàn 4 chưởng Nhu Quyền + Vòng xoáy Bát Quái Hồi Thiên!
        [0, 0.065, 0.13].forEach((d, i) => {
          tone(360 + i * 90, 0.08, 'sine', 0.26 * mult, 85, d, true);
          noiseSweep(0.07, 2400, 1200, 500, 'bandpass', 2.6, 0.18 * mult, d);
        });
        lfoTone(440, 1180, 20, 90, 0.30, 'triangle', 0.17 * mult, 0.18);
        tone(165, 0.28, 'sine', 0.36 * mult, 32, 0.20, true);
        if (isJutsu) noiseSweep(0.42, 600, 3200, 480, 'bandpass', 3.8, 0.34, 0.18);
      } else {
        this.slash();
      }
    },
    victory() {
      tone(145, 0.26, 'sine', 0.32, 42, 0, true);
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.26, 'triangle', 0.18, null, i * 0.095));
    },
    defeat() {
      tone(115, 0.38, 'sine', 0.32, 32, 0, true);
      [392, 349, 311, 233].forEach((f, i) => tone(f, 0.30, 'sawtooth', 0.14, null, i * 0.13));
    }
  };

  // ---------- 2. 10 SHINOBI ARCHETYPES & 5 ARENAS ----------
  const CHARACTERS = [
    { id: 'honin', name: 'Hỏa Nhẫn', jp: '火忍', title: 'Phong Toàn Cầu', perk: 'Combo 3+ tăng +20% sát thương', jutsuName: '螺旋風 • PHONG TOÀN CẦU!', jutsuColor: '#f97316' },
    { id: 'rainin', name: 'Lôi Nhẫn', jp: '雷忍', title: 'Lôi Quang Trảm', perk: 'Trả lời <1.5s cộng +3 sát thương', jutsuName: '雷光斬 • LÔI QUANG TRẢM!', jutsuColor: '#38bdf8' },
    { id: 'inin', name: 'Y Nhẫn', jp: '医忍', title: 'Anh Hoa Xung', perk: 'Đúng 3 câu liên tiếp hồi +10 HP', jutsuName: '桜花衝 • ANH HOA XUNG!', jutsuColor: '#f472b6' },
    { id: 'kagenin', name: 'Ảnh Nhẫn', jp: '影忍', title: 'Ảnh Phản Đòn', perk: 'Đỡ đòn (Parry) hồi +12 HP phản công', jutsuName: '影返し • ẢNH PHẢN ĐÒN!', jutsuColor: '#a78bfa' },
    { id: 'bukinin', name: 'Vũ Khí Sư', jp: '器忍', title: 'Song Thăng Long', perk: 'Mọi đòn đánh thường cộng +2 sát thương', jutsuName: '双昇龍 • SONG THĂNG LONG!', jutsuColor: '#f59e0b' },
    { id: 'hananin', name: 'Tâm Hoa Nhẫn', jp: '花忍', title: 'Tâm Hoa Hoàn', perk: 'Tăng tốc tụ Chakra (+30/câu)', jutsuName: '心転身 • TÂM HOA HOÀN!', jutsuColor: '#c084fc' },
    { id: 'kyonin', name: 'Cự Lực Nhẫn', jp: '巨忍', title: 'Bội Hóa Đột Kích', perk: 'Bắt đầu trận với 230 HP (+30 máu)', jutsuName: '肉弾戦車 • BỘI HÓA ĐỘT KÍCH!', jutsuColor: '#ea580c' },
    { id: 'mushinin', name: 'Trùng Nhẫn', jp: '虫忍', title: 'Trùng Ảnh Xoáy', perk: 'Mỗi câu đúng hút +3 HP & giảm 2 dmg địch', jutsuName: '秘術蟲玉 • TRÙNG ẢNH XOÁY!', jutsuColor: '#64748b' },
    { id: 'funin', name: 'Phong Đao Nhẫn', jp: '風忍', title: 'Phi Yến Song Đao', perk: 'Trả lời <2.2s chém song đao +3 sát thương', jutsuName: '飛燕風刃 • PHI YẾN SONG ĐAO!', jutsuColor: '#14b8a6' },
    { id: 'hakunin', name: 'Bạch Nhãn Nhẫn', jp: '白忍', title: 'Bát Quái Hồi Thiên', perk: 'Hồi Thiên giảm 25% sát thương nhận vào', jutsuName: '八卦回天 • BÁT QUÁI HỒI THIÊN!', jutsuColor: '#0ea5e9' }
  ];

  const ARENAS = [
    { id: 'sakura', name: 'Thung Lũng Hoa Anh Đào', tag: 'Nhẹ nhàng • Boss phụ' },
    { id: 'bamboo', name: 'Rừng Trúc Hoàng Hôn', tag: 'Võ đường cổ' },
    { id: 'valley', name: 'Thung Lũng Thác Nước', tag: 'Cầu đá đại chiến' },
    { id: 'moon', name: 'Nóc Đền Đêm Trăng Tròn', tag: 'Ám bộ đối đầu' },
    { id: 'volcano', name: 'Đấu Trường Núi Lửa', tag: 'Thử thách cực khó' }
  ];

  const AI_RANKS = [
    { id: 'genin', label: 'Hạ Nhẫn (Dễ)', name: 'BORU • 下忍', acc: 0.62, minMs: 2400, maxMs: 4600, charId: 'kyonin' },
    { id: 'chunin', label: 'Trung Nhẫn (Vừa)', name: 'SHIKA • 中忍', acc: 0.76, minMs: 1800, maxMs: 3800, charId: 'bukinin' },
    { id: 'jonin', label: 'Thượng Nhẫn (Khó)', name: 'KURO • 上忍', acc: 0.86, minMs: 1300, maxMs: 3000, charId: 'hakunin' },
    { id: 'kage', label: 'Hokage (Cực khó)', name: 'KAGE • 火影', acc: 0.93, minMs: 950, maxMs: 2200, charId: 'kagenin' }
  ];

  const POOLS = [
    { id: 'mixed', label: 'Trộn tổng hợp N2 (Mọi kho)' },
    { id: 'sec1_n3', label: '1.1 Tổng ôn N3 (225 Từ & Kanji)' },
    { id: 'sec1_kanji', label: '1.2 Kanji N2 (31 bài)' },
    { id: 'sec1_vocab', label: '1.3 Từ vựng N2 (31 bài)' },
    { id: 'junbi_vocab', label: '2.1 N2 Junbi (930 từ)' },
    { id: 'alphabet_vocab', label: '2.10 Bảng chữ cái (Gojūon)' },
    { id: 'tu_jlpt', label: '4.1 Tủ JLPT N2 (2,056 mục)' },
    { id: 'weak', label: 'Chỉ đấu từ chưa thuộc / hay sai (SRS)' }
  ];

  function getShinobiRank(pts) {
    if (pts >= 80) return { name: 'Hokage N2', jp: '火影', color: 'text-amber-600' };
    if (pts >= 45) return { name: 'Ám Bộ', jp: '暗部', color: 'text-purple-700' };
    if (pts >= 25) return { name: 'Thượng Nhẫn', jp: '上忍', color: 'text-emerald-700' };
    if (pts >= 10) return { name: 'Trung Nhẫn', jp: '中忍', color: 'text-sky-700' };
    return { name: 'Hạ Nhẫn', jp: '下忍', color: 'text-[#445E27]' };
  }

  const CHAR_IMG = {
    honin: './data/shinobi_assets/honin.png?v=5',
    rainin: './data/shinobi_assets/rainin.png?v=5',
    inin: './data/shinobi_assets/inin.png?v=5',
    kagenin: './data/shinobi_assets/kagenin.png?v=5',
    bukinin: './data/shinobi_assets/bukinin.png?v=5',
    hananin: './data/shinobi_assets/hananin.png?v=5',
    kyonin: './data/shinobi_assets/kyonin.png?v=5',
    mushinin: './data/shinobi_assets/mushinin.png?v=5',
    funin: './data/shinobi_assets/funin.png?v=5',
    hakunin: './data/shinobi_assets/hakunin.png?v=5'
  };

  const ARENA_IMG = {
    sakura: './data/shinobi_assets/arena_sakura.jpg?v=5',
    bamboo: './data/shinobi_assets/arena_bamboo.jpg?v=5',
    valley: './data/shinobi_assets/arena_valley.jpg?v=5',
    moon: './data/shinobi_assets/arena_moon.jpg?v=5',
    volcano: './data/shinobi_assets/arena_volcano.jpg?v=5'
  };

  let _preloaded = false;
  function preloadAssets() {
    if (_preloaded) return;
    _preloaded = true;
    const urls = [...Object.values(CHAR_IMG), ...Object.values(ARENA_IMG)];
    urls.forEach((u) => { const im = new Image(); im.decoding = 'async'; im.src = u; });
  }

  function renderShinobiSvg(charObj, facingLeft, size) {
    const c = charObj || CHARACTERS[0];
    const src = CHAR_IMG[c.id] || CHAR_IMG.honin;
    const w = size || 118;
    const flipStyle = facingLeft ? 'transform:scaleX(-1);' : '';
    return `
      <div class="relative inline-flex flex-col items-center justify-end select-none pointer-events-none" style="width:${w}px;height:${w}px;">
        <div class="absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded-full" style="width:${Math.round(w*0.64)}px;height:${Math.max(8, Math.round(w*0.11))}px;background:radial-gradient(ellipse at center, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 75%);"></div>
        <img src="${src}" alt="${c.name}" draggable="false" class="relative z-10 w-full h-full object-contain" style="${flipStyle} filter:drop-shadow(0 5px 8px rgba(0,0,0,0.38));"/>
      </div>
    `;
  }

  function renderArenaBgSvg(arenaObj) {
    const a = arenaObj || ARENAS[0];
    const src = ARENA_IMG[a.id] || ARENA_IMG.sakura;
    let ambient = '';
    if (a.id === 'sakura') {
      ambient = `<div class="absolute inset-0 pointer-events-none overflow-hidden">
        ${[5,14,23,33,42,51,60,69,78,87,94,18].map((lx, i) => `<span class="sb-petal" style="left:${lx}%;width:${8+(i%3)*3}px;height:${6+(i%2)*2}px;animation-delay:${(i*0.42).toFixed(2)}s;animation-duration:${(3.8+(i%4)*0.7).toFixed(2)}s;"></span>`).join('')}
      </div>`;
    } else if (a.id === 'volcano') {
      ambient = `<div class="absolute inset-0 pointer-events-none overflow-hidden">
        <div class="sb-lava-glow absolute inset-x-0 bottom-0 h-28 pointer-events-none"></div>
        ${[6,15,24,34,43,52,61,70,79,88,94,29].map((lx, i) => `<span class="sb-ember" style="left:${lx}%;width:${5+(i%3)*2}px;height:${5+(i%3)*2}px;animation-delay:${(i*0.30).toFixed(2)}s;animation-duration:${(2.1+(i%4)*0.45).toFixed(2)}s;"></span>`).join('')}
      </div>`;
    } else if (a.id === 'bamboo') {
      ambient = `<div class="absolute inset-0 pointer-events-none overflow-hidden">
        ${[8,19,31,44,56,68,79,90,26,63].map((lx, i) => `<span class="sb-leaf" style="left:${lx}%;animation-delay:${(i*0.52).toFixed(2)}s;animation-duration:${(4.4+(i%3)*0.8).toFixed(2)}s;"></span>`).join('')}
      </div>`;
    } else if (a.id === 'valley') {
      ambient = `<div class="absolute inset-0 pointer-events-none overflow-hidden">
        <div class="sb-water-shimmer absolute inset-x-0 bottom-0 h-20 pointer-events-none"></div>
        ${[10,22,35,48,60,73,85,16,54,78].map((lx, i) => `<span class="sb-mist" style="left:${lx}%;animation-delay:${(i*0.48).toFixed(2)}s;animation-duration:${(3.4+(i%3)*0.7).toFixed(2)}s;"></span>`).join('')}
      </div>`;
    } else if (a.id === 'moon') {
      ambient = `<div class="absolute inset-0 pointer-events-none overflow-hidden">
        ${[9,21,34,46,59,72,84,92,28,66].map((lx, i) => `<span class="sb-firefly" style="left:${lx}%;top:${18+(i%5)*14}%;animation-delay:${(i*0.45).toFixed(2)}s;animation-duration:${(2.8+(i%3)*0.6).toFixed(2)}s;"></span>`).join('')}
      </div>`;
    }
    return `
      <img src="${src}" alt="${a.name}" draggable="false" class="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"/>
      <div class="absolute inset-0 pointer-events-none" style="background:linear-gradient(180deg, rgba(10,15,20,0.22) 0%, rgba(10,15,20,0.03) 42%, rgba(10,15,20,0.18) 82%, rgba(10,15,20,0.44) 100%);"></div>
      ${ambient}
    `;
  }

  // ---------- 3. STATE & STATS PERSISTENCE ----------
  const state = {
    screen: 'lobby', // lobby | battle | result
    poolId: 'mixed',
    charId: 'honin',
    aiId: 'chunin',
    arenaId: 'sakura',
    secPerQ: 5,
    isGhostPvp: false,
    ghostData: null,

    // Live match state
    questions: [],
    qIdx: 0,
    playerHp: 100,
    enemyHp: 100,
    playerChakra: 0,
    enemyChakra: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    wrongItems: [],
    startTime: 0,
    qStartTime: 0,
    qAnswered: false,
    enemyAnsweredThisQ: false,
    qLog: [], // [{tMs, ok}] for Ghost PvP export
    timerRaf: null,
    enemyTimeout: null,
    maxHp: 200,
    vfx: null, // { type, dir, charId, isJutsu, isParry }
    stageShake: '',
    lobbyPreview: false,
    lastFx: '',
    playerAnim: '',
    enemyAnim: '',
    dmgPopupPlayer: '',
    dmgPopupEnemy: '',
    bannerText: '',
    outcome: '' // win | lose | draw
  };

  function getStats() {
    if (!store.shinobiStats) {
      store.shinobiStats = { month: getTodayStr().slice(0, 7), points: 0, wins: 0, matches: 0, streak: 0, lastPlayDate: '' };
    }
    const curMonth = getTodayStr().slice(0, 7);
    if (store.shinobiStats.month !== curMonth) {
      store.shinobiStats.month = curMonth;
      store.shinobiStats.points = 0;
      store.shinobiStats.wins = 0;
      store.shinobiStats.matches = 0;
    }
    return store.shinobiStats;
  }

  const MAX_HP = 200;

  function injectStyles() {
    const old = document.getElementById('shinobi-battle-styles');
    if (old) old.remove();
    const st = document.createElement('style');
    st.id = 'shinobi-battle-styles';
    st.textContent = `
      /* Planted-feet breathing idle (squash & stretch) */
      @keyframes sbIdle {
        0%,100% { transform: scaleX(1) scaleY(1) skewX(0deg); }
        50% { transform: scaleX(0.97) scaleY(1.045) translateY(-2px) skewX(-1.5deg); }
      }
      /* Pro 2D Fighting Attack: Crouch wind-up -> Explosive leap lunge -> Hitstop -> Back-hop landing */
      @keyframes sbDashR {
        0%   { transform: translate(0, 0) scaleX(1) scaleY(1) rotate(0deg); }
        14%  { transform: translate(-14px, 3px) scaleX(1.14) scaleY(0.84) rotate(-6deg); }
        34%  { transform: translate(175px, -22px) scaleX(0.94) scaleY(1.08) rotate(11deg); }
        52%  { transform: translate(182px, -8px) scaleX(1.12) scaleY(0.92) rotate(14deg); }
        74%  { transform: translate(55px, -18px) scaleX(0.96) scaleY(1.05) rotate(-7deg); }
        88%  { transform: translate(-4px, 2px) scaleX(1.08) scaleY(0.90) rotate(0deg); }
        100% { transform: translate(0, 0) scaleX(1) scaleY(1) rotate(0deg); }
      }
      @keyframes sbDashL {
        0%   { transform: translate(0, 0) scaleX(1) scaleY(1) rotate(0deg); }
        14%  { transform: translate(14px, 3px) scaleX(1.14) scaleY(0.84) rotate(6deg); }
        34%  { transform: translate(-175px, -22px) scaleX(0.94) scaleY(1.08) rotate(-11deg); }
        52%  { transform: translate(-182px, -8px) scaleX(1.12) scaleY(0.92) rotate(-14deg); }
        74%  { transform: translate(-55px, -18px) scaleX(0.96) scaleY(1.05) rotate(7deg); }
        88%  { transform: translate(4px, 2px) scaleX(1.08) scaleY(0.90) rotate(0deg); }
        100% { transform: translate(0, 0) scaleX(1) scaleY(1) rotate(0deg); }
      }
      /* Ultimate Jutsu Leap & Aura Surge */
      @keyframes sbJutsuR {
        0%   { transform: translate(0, 0) scale(1); filter: brightness(1); }
        18%  { transform: translate(-18px, 4px) scaleX(1.18) scaleY(0.80); filter: brightness(1.5) drop-shadow(0 0 16px #facc15); }
        42%  { transform: translate(195px, -34px) scale(1.16) rotate(14deg); filter: brightness(1.8) drop-shadow(0 0 22px #38bdf8); }
        62%  { transform: translate(195px, -12px) scale(1.12) rotate(10deg); filter: brightness(1.4); }
        84%  { transform: translate(25px, -14px) scale(0.98) rotate(-5deg); }
        100% { transform: translate(0, 0) scale(1); filter: brightness(1); }
      }
      /* Knockback Recoil + Hit-Flash */
      @keyframes sbHit {
        0%   { transform: translate(0, 0) scale(1) rotate(0deg); filter: brightness(1); }
        16%  { transform: translate(-18px, -10px) scaleX(1.12) scaleY(0.88) rotate(-14deg); filter: brightness(2.5) saturate(1.7) drop-shadow(0 0 14px #ef4444); }
        42%  { transform: translate(-24px, 2px) scaleX(1.06) scaleY(0.94) rotate(-8deg); filter: brightness(1.6); }
        72%  { transform: translate(6px, 0) scaleX(0.97) scaleY(1.03) rotate(3deg); filter: brightness(1.1); }
        100% { transform: translate(0, 0) scale(1) rotate(0deg); filter: brightness(1); }
      }
      @keyframes sbHitR {
        0%   { transform: translate(0, 0) scale(1) rotate(0deg); filter: brightness(1); }
        16%  { transform: translate(18px, -10px) scaleX(1.12) scaleY(0.88) rotate(14deg); filter: brightness(2.5) saturate(1.7) drop-shadow(0 0 14px #ef4444); }
        42%  { transform: translate(24px, 2px) scaleX(1.06) scaleY(0.94) rotate(8deg); filter: brightness(1.6); }
        72%  { transform: translate(-6px, 0) scaleX(0.97) scaleY(1.03) rotate(-3deg); filter: brightness(1.1); }
        100% { transform: translate(0, 0) scale(1) rotate(0deg); filter: brightness(1); }
      }
      /* Speed Afterimage Ghosts (Ảnh Phân Thân) */
      @keyframes sbGhostR { 0%{ opacity:0; transform:translateX(0) scale(0.95); } 25%{ opacity:0.55; transform:translateX(55px) scale(1.02) skewX(-10deg); } 65%{ opacity:0.25; transform:translateX(120px) scale(1.04) skewX(-12deg); } 100%{ opacity:0; transform:translateX(155px) scale(0.96); } }
      @keyframes sbGhostL { 0%{ opacity:0; transform:translateX(0) scale(0.95); } 25%{ opacity:0.55; transform:translateX(-55px) scale(1.02) skewX(10deg); } 65%{ opacity:0.25; transform:translateX(-120px) scale(1.04) skewX(12deg); } 100%{ opacity:0; transform:translateX(-155px) scale(0.96); } }
      /* Foot Dust Puff */
      @keyframes sbDustR { 0%{ opacity:0.85; transform:translate(0,0) scale(0.4); } 100%{ opacity:0; transform:translate(-42px,-12px) scale(1.7); } }
      @keyframes sbDustL { 0%{ opacity:0.85; transform:translate(0,0) scale(0.4); } 100%{ opacity:0; transform:translate(42px,-12px) scale(1.7); } }
      /* Chakra Ready Aura */
      @keyframes sbAura { 0%,100%{ opacity:0.45; transform:scale(0.94); } 50%{ opacity:0.9; transform:scale(1.08); } }
      @keyframes sbPop { 0%{ opacity:0; transform:translate(-50%, 6px) scale(0.6); } 20%{ opacity:1; transform:translate(-50%, -10px) scale(1.25); } 100%{ opacity:0; transform:translate(-50%, -48px) scale(1.05); } }
      @keyframes sbShake { 0%,100%{ transform:translate(0,0); } 20%{ transform:translate(-6px, 3px); } 40%{ transform:translate(6px, -3px); } 60%{ transform:translate(-4px, -2px); } 80%{ transform:translate(4px, 2px); } }
      @keyframes sbShakeHeavy { 0%,100%{ transform:translate(0,0); } 15%{ transform:translate(-11px, 6px); } 30%{ transform:translate(11px, -6px); } 45%{ transform:translate(-9px, -5px); } 60%{ transform:translate(9px, 5px); } 75%{ transform:translate(-5px, 2px); } }
      @keyframes sbProjR { 0%{ left:18%; opacity:0.95; transform:translateY(-50%) scale(0.65) rotate(0deg); } 75%{ left:78%; opacity:1; transform:translateY(-50%) scale(1.25) rotate(540deg); } 100%{ left:84%; opacity:0; transform:translateY(-50%) scale(1.9) rotate(720deg); } }
      @keyframes sbProjL { 0%{ left:82%; opacity:0.95; transform:translateY(-50%) scale(0.65) rotate(0deg); } 75%{ left:22%; opacity:1; transform:translateY(-50%) scale(1.25) rotate(-540deg); } 100%{ left:16%; opacity:0; transform:translateY(-50%) scale(1.9) rotate(-720deg); } }
      @keyframes sbSlashArc { 0%{ opacity:0; transform:scale(0.35) rotate(-20deg); } 30%{ opacity:1; transform:scale(1.22) rotate(5deg); } 100%{ opacity:0; transform:scale(1.5) rotate(12deg); } }
      @keyframes sbBolt { 0%{ opacity:0; } 18%{ opacity:1; filter:drop-shadow(0 0 14px #38bdf8); } 55%{ opacity:0.95; } 100%{ opacity:0; } }
      @keyframes sbShield { 0%{ opacity:0; transform:scale(0.5); } 30%{ opacity:1; transform:scale(1.12); } 100%{ opacity:0; transform:scale(1.32); } }
      @keyframes sbJutsuFlash { 0%{ opacity:0.75; } 100%{ opacity:0; } }
      @keyframes sbPetal { 0%{ transform:translateY(-14px) translateX(0) rotate(0deg); opacity:0; } 15%{ opacity:0.9; } 85%{ opacity:0.85; } 100%{ transform:translateY(290px) translateX(48px) rotate(320deg); opacity:0; } }
      @keyframes sbEmber { 0%{ transform:translateY(280px) translateX(0) scale(0.7); opacity:0; } 20%{ opacity:1; } 85%{ opacity:0.85; } 100%{ transform:translateY(-16px) translateX(-26px) scale(1.25); opacity:0; } }
      .sb-fighter { transform-origin: bottom center; will-change: transform, filter; }
      .sb-idle { animation: sbIdle 1.45s ease-in-out infinite; }
      .sb-dash-r { animation: sbDashR 0.68s cubic-bezier(.22,1,.36,1); }
      .sb-dash-l { animation: sbDashL 0.68s cubic-bezier(.22,1,.36,1); }
      .sb-jutsu-r { animation: sbJutsuR 0.85s cubic-bezier(.22,1,.36,1); }
      .sb-hit { animation: sbHit 0.52s cubic-bezier(.22,1,.36,1); }
      .sb-hit-r { animation: sbHitR 0.52s cubic-bezier(.22,1,.36,1); }
      .sb-ko { transform: rotate(-78deg) translateY(24px); opacity: 0.55; transition: all 0.48s ease; }
      .sb-ghost-r { animation: sbGhostR 0.44s ease-out forwards; }
      .sb-ghost-l { animation: sbGhostL 0.44s ease-out forwards; }
      .sb-dust-r { animation: sbDustR 0.45s ease-out forwards; }
      .sb-dust-l { animation: sbDustL 0.45s ease-out forwards; }
      .sb-aura-pulse { animation: sbAura 1.1s ease-in-out infinite; }
      .sb-dmg-pop { animation: sbPop 0.92s ease-out forwards; }
      .sb-shake { animation: sbShake 0.32s ease; }
      .sb-shake-heavy { animation: sbShakeHeavy 0.50s ease; }
      .sb-proj-r { position:absolute; top:58%; z-index:25; pointer-events-none; animation: sbProjR 0.46s cubic-bezier(.2,.85,.35,1) forwards; }
      .sb-proj-l { position:absolute; top:58%; z-index:25; pointer-events-none; animation: sbProjL 0.46s cubic-bezier(.2,.85,.35,1) forwards; }
      .sb-slash-fx { animation: sbSlashArc 0.44s ease-out forwards; }
      .sb-bolt-fx { animation: sbBolt 0.46s ease-out forwards; }
      .sb-shield-fx { animation: sbShield 0.52s ease-out forwards; }
      .sb-petal { position:absolute; top:-10px; width:10px; height:7px; border-radius:70% 30% 70% 30%; background:linear-gradient(135deg,#fbcfe8,#f472b6); box-shadow:0 0 6px rgba(244,114,182,0.5); animation:sbPetal 5s linear infinite; }
      .sb-ember { position:absolute; top:0; width:6px; height:6px; border-radius:999px; background:radial-gradient(circle,#fef08a 0%,#f97316 65%,rgba(239,68,68,0) 100%); box-shadow:0 0 8px #f97316; animation:sbEmber 2.8s ease-out infinite; }
      @keyframes sbSkyStrike { 0%{ opacity:0; transform:translateY(-80px) scaleY(0.4); } 25%{ opacity:1; transform:translateY(0) scaleY(1.1); } 70%{ opacity:0.95; } 100%{ opacity:0; transform:scaleY(1); } }
      @keyframes sbRainDrop { 0%{ opacity:0; transform:translate(-60px,-90px) rotate(-35deg) scale(0.7); } 30%{ opacity:1; } 100%{ opacity:0; transform:translate(25px,40px) rotate(15deg) scale(1.15); } }
      @keyframes sbRingExpand { 0%{ opacity:0.95; transform:scale(0.25) rotate(0deg); } 70%{ opacity:0.85; transform:scale(1.25) rotate(180deg); } 100%{ opacity:0; transform:scale(1.6) rotate(260deg); } }
      @keyframes sbGiantR { 0%{ transform:translate(0,0) scale(1); } 22%{ transform:translate(-12px,4px) scale(1.38); } 48%{ transform:translate(185px,-16px) scale(1.48) rotate(12deg); } 76%{ transform:translate(45px,-10px) scale(1.12); } 100%{ transform:translate(0,0) scale(1); } }
      @keyframes sbDrainBack { 0%{ left:78%; opacity:0; transform:scale(0.5); } 25%{ opacity:1; } 85%{ left:18%; opacity:0.95; transform:scale(1.1); } 100%{ left:14%; opacity:0; transform:scale(0.3); } }
      .sb-sky-strike { animation: sbSkyStrike 0.52s ease-out forwards; }
      .sb-rain-drop { animation: sbRainDrop 0.48s cubic-bezier(.2,.8,.3,1) forwards; }
      .sb-ring-expand { animation: sbRingExpand 0.62s ease-out forwards; }
      .sb-giant-r { animation: sbGiantR 0.82s cubic-bezier(.22,1,.36,1); }
      .sb-drain-back { position:absolute; top:56%; z-index:26; pointer-events:none; animation: sbDrainBack 0.58s ease-in-out forwards; }
      @keyframes sbLavaGlow { 0%,100%{ opacity:0.45; transform:scaleY(1); } 50%{ opacity:0.88; transform:scaleY(1.12); } }
      @keyframes sbLeaf { 0%{ transform:translateY(-14px) translateX(0) rotate(0deg); opacity:0; } 15%{ opacity:0.85; } 85%{ opacity:0.8; } 100%{ transform:translateY(290px) translateX(-75px) rotate(260deg); opacity:0; } }
      @keyframes sbMist { 0%{ transform:translateY(240px) scale(0.6); opacity:0; } 30%{ opacity:0.75; } 100%{ transform:translateY(30px) translateX(28px) scale(1.6); opacity:0; } }
      @keyframes sbFirefly { 0%,100%{ opacity:0.15; transform:translate(0,0) scale(0.7); } 50%{ opacity:1; transform:translate(14px,-16px) scale(1.3); } }
      .sb-lava-glow { background:linear-gradient(0deg, rgba(239,68,68,0.62) 0%, rgba(249,115,22,0.34) 48%, rgba(249,115,22,0) 100%); mix-blend-mode:screen; animation:sbLavaGlow 2.2s ease-in-out infinite; }
      .sb-water-shimmer { background:linear-gradient(0deg, rgba(125,211,252,0.34) 0%, rgba(56,189,248,0) 100%); animation:sbLavaGlow 3.2s ease-in-out infinite; }
      .sb-leaf { position:absolute; top:-10px; width:14px; height:5px; border-radius:80% 20% 80% 20%; background:linear-gradient(135deg,#bef264,#4d7c0f); animation:sbLeaf 5s linear infinite; }
      .sb-mist { position:absolute; top:0; width:16px; height:16px; border-radius:999px; background:radial-gradient(circle, rgba(224,242,254,0.85) 0%, rgba(186,230,253,0) 75%); animation:sbMist 3.8s ease-out infinite; }
      .sb-firefly { position:absolute; width:7px; height:7px; border-radius:999px; background:radial-gradient(circle, #fef9c3 0%, #7dd3fc 55%, rgba(125,211,252,0) 100%); box-shadow:0 0 10px #bae6fd; animation:sbFirefly 3s ease-in-out infinite; }
      .sb-jutsu-flash { animation: sbJutsuFlash 0.55s ease-out forwards; }
    `;
    document.head.appendChild(st);
  }

  function renderCombatVfxLayer() {
    const fx = state.vfx;
    if (!fx) return '';
    const toRight = fx.dir === 'r';
    const projCls = toRight ? 'sb-proj-r' : 'sb-proj-l';
    const targetPos = toRight ? 'right-6 sm:right-14' : 'left-6 sm:left-14';
    const casterPos = toRight ? 'left-6 sm:left-14' : 'right-6 sm:right-14';
    const cObj = CHARACTERS.find((c) => c.id === fx.charId);
    const slashColor = fx.isJutsu ? '#facc15' : (cObj?.jutsuColor || (toRight ? '#38bdf8' : '#fb7185'));
    let skillHtml = '';

    if (fx.charId === 'honin') {
      // Hỏa Nhẫn: Quả cầu lửa xoáy + đuôi lửa + cột lửa nổ khi Tuyệt Chiêu
      skillHtml = `
        <div class="${projCls}">
          <svg width="78" height="78" viewBox="0 0 80 80"><defs><radialGradient id="sbFireG"><stop offset="0%" stop-color="#fef9c3"/><stop offset="45%" stop-color="#f97316"/><stop offset="85%" stop-color="#dc2626"/><stop offset="100%" stop-color="rgba(220,38,38,0)"/></radialGradient></defs>
            <circle cx="40" cy="40" r="36" fill="url(#sbFireG)"/>
            <path d="M40 12 C56 26 58 46 40 68 C22 46 24 26 40 12Z" fill="#fde047" opacity="0.92"/>
            <circle cx="40" cy="40" r="16" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="10 6"/>
          </svg>
        </div>
        <div class="sb-ring-expand absolute bottom-5 ${targetPos} z-30 pointer-events-none">
          <svg width="130" height="130" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="46" fill="rgba(249,115,22,0.28)" stroke="#fb923c" stroke-width="6"/>
            ${fx.isJutsu ? '<circle cx="60" cy="60" r="32" fill="rgba(56,189,248,0.35)" stroke="#fef08a" stroke-width="5" stroke-dasharray="12 6"/>' : ''}
          </svg>
        </div>`;
    } else if (fx.charId === 'rainin') {
      // Lôi Nhẫn: Tia sét kép xuyên sàn + Sét trời giáng khi Tuyệt Chiêu
      skillHtml = `
        <svg class="sb-bolt-fx absolute inset-x-8 top-[38%] w-[calc(100%-4rem)] h-24 z-25 pointer-events-none" viewBox="0 0 400 80" preserveAspectRatio="none">
          <polyline points="10,42 70,14 118,56 188,10 245,58 318,16 390,40" fill="none" stroke="#38bdf8" stroke-width="13" opacity="0.55" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="10,42 70,14 118,56 188,10 245,58 318,16 390,40" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="18,54 96,28 158,64 236,24 310,60 386,32" fill="none" stroke="#7dd3fc" stroke-width="3" opacity="0.85" stroke-linecap="round"/>
        </svg>
        ${fx.isJutsu ? `<svg class="sb-sky-strike absolute top-0 ${targetPos} w-28 h-full z-30 pointer-events-none" viewBox="0 0 100 240"><polyline points="55,0 35,70 68,110 28,175 58,235" fill="none" stroke="#38bdf8" stroke-width="16" opacity="0.6"/><polyline points="55,0 35,70 68,110 28,175 58,235" fill="none" stroke="#ffffff" stroke-width="6"/></svg>` : ''}`;
    } else if (fx.charId === 'inin') {
      // Y Nhẫn: Bão cánh hoa anh đào + nứt đất xung kích hồng + hào quang hồi máu
      skillHtml = `
        <div class="${projCls}">
          <svg width="74" height="74" viewBox="0 0 74 74">
            <circle cx="37" cy="37" r="28" fill="rgba(244,114,182,0.34)" stroke="#f472b6" stroke-width="3.5"/>
            <path d="M37 10 Q48 24 37 37 Q26 24 37 10 M64 37 Q50 48 37 37 Q50 26 64 37 M37 64 Q26 50 37 37 Q48 50 37 64 M10 37 Q24 26 37 37 Q24 48 10 37" fill="#fbcfe8" stroke="#db2777" stroke-width="1.8"/>
          </svg>
        </div>
        <div class="sb-ring-expand absolute bottom-3 ${targetPos} z-30 pointer-events-none">
          <svg width="132" height="74" viewBox="0 0 132 74">
            <ellipse cx="66" cy="48" rx="56" ry="18" fill="rgba(244,114,182,0.35)" stroke="#ec4899" stroke-width="4"/>
            <path d="M24 50 L44 38 L58 52 L74 36 L94 49 L112 40" fill="none" stroke="#fdf2f8" stroke-width="3.5" stroke-linecap="round"/>
          </svg>
        </div>`;
    } else if (fx.charId === 'bukinin') {
      // Vũ Khí Sư (Tenten): Trường côn xoay + Mưa 4 vũ khí từ trên không xuống!
      skillHtml = `
        <div class="${projCls}">
          <svg width="72" height="72" viewBox="0 0 72 72">
            <line x1="6" y1="66" x2="66" y2="6" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
            <line x1="10" y1="10" x2="62" y2="62" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
            <polygon points="36,4 44,28 68,36 44,44 36,68 28,44 4,36 28,28" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/>
          </svg>
        </div>
        <div class="sb-rain-drop absolute top-6 ${targetPos} z-30 pointer-events-none">
          <svg width="128" height="128" viewBox="0 0 128 128">
            <polygon points="18,12 46,40 34,46" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
            <polygon points="58,6 86,34 74,40" fill="#fde047" stroke="#92400e" stroke-width="2"/>
            <polygon points="86,28 114,56 102,62" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
            ${fx.isJutsu ? '<polygon points="32,52 66,84 52,92" fill="#fb923c" stroke="#7c2d12" stroke-width="2.5"/><polygon points="68,54 102,86 88,94" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.5"/>' : ''}
          </svg>
        </div>`;
    } else if (fx.charId === 'hananin') {
      // Tâm Hoa Nhẫn (Ino): Vòng trận tâm linh hoa tím khóa mục tiêu
      skillHtml = `
        <div class="${projCls}">
          <svg width="72" height="72" viewBox="0 0 72 72">
            <circle cx="36" cy="36" r="30" fill="rgba(192,132,252,0.34)" stroke="#c084fc" stroke-width="4" stroke-dasharray="9 5"/>
            <circle cx="36" cy="36" r="16" fill="rgba(244,114,182,0.55)" stroke="#f5d0fe" stroke-width="3"/>
          </svg>
        </div>
        <div class="sb-ring-expand absolute bottom-4 ${targetPos} z-30 pointer-events-none">
          <svg width="136" height="136" viewBox="0 0 136 136">
            <circle cx="68" cy="68" r="54" fill="none" stroke="#d8b4fe" stroke-width="5" stroke-dasharray="12 7"/>
            <circle cx="68" cy="68" r="36" fill="rgba(192,132,252,0.22)" stroke="#f472b6" stroke-width="4"/>
            <circle cx="68" cy="68" r="18" fill="none" stroke="#ffffff" stroke-width="3"/>
          </svg>
        </div>`;
    } else if (fx.charId === 'kyonin') {
      // Cự Lực Nhẫn (Choji): Sóng địa chấn Bội Hóa cam vàng + đá vỡ
      skillHtml = `
        <div class="${projCls}">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="rgba(234,88,12,0.45)" stroke="#fbbf24" stroke-width="5"/>
            <path d="M16 40 A24 24 0 1 1 64 40" fill="none" stroke="#fef08a" stroke-width="6" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="sb-ring-expand absolute bottom-2 ${targetPos} z-30 pointer-events-none">
          <svg width="148" height="82" viewBox="0 0 148 82">
            <ellipse cx="74" cy="54" rx="64" ry="20" fill="rgba(234,88,12,0.38)" stroke="#fbbf24" stroke-width="5"/>
            <polygon points="24,42 36,24 44,44" fill="#78350f" stroke="#fbbf24" stroke-width="2"/>
            <polygon points="104,40 116,20 126,44" fill="#78350f" stroke="#fbbf24" stroke-width="2"/>
          </svg>
        </div>`;
    } else if (fx.charId === 'mushinin') {
      // Trùng Nhẫn (Shino): Lốc hắc trùng nuốt chửng + hạt hút máu xanh bay ngược về!
      skillHtml = `
        <div class="${projCls}">
          <svg width="76" height="76" viewBox="0 0 76 76">
            <circle cx="38" cy="38" r="30" fill="rgba(15,23,42,0.78)" stroke="#94a3b8" stroke-width="3.5" stroke-dasharray="7 5"/>
            <circle cx="24" cy="26" r="4.5" fill="#020617"/><circle cx="50" cy="28" r="4" fill="#020617"/><circle cx="36" cy="50" r="4.5" fill="#020617"/><circle cx="52" cy="48" r="3.5" fill="#334155"/><circle cx="22" cy="46" r="3.5" fill="#334155"/>
          </svg>
        </div>
        <div class="sb-ring-expand absolute bottom-5 ${targetPos} z-30 pointer-events-none">
          <svg width="130" height="130" viewBox="0 0 130 130"><circle cx="65" cy="65" r="48" fill="rgba(15,23,42,0.52)" stroke="#64748b" stroke-width="5" stroke-dasharray="10 6"/></svg>
        </div>
        ${toRight ? `<div class="sb-drain-back"><svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="11" fill="#4ade80" opacity="0.85"/><circle cx="17" cy="17" r="5" fill="#ffffff"/></svg></div>` : ''}`;
    } else if (fx.charId === 'funin') {
      // Phong Đao Nhẫn (Asuma): 2 lưỡi gió xanh ngọc song song + chém chữ thập Phong Độn!
      skillHtml = `
        <div class="${projCls}">
          <svg width="82" height="82" viewBox="0 0 82 82">
            <path d="M10 20 Q56 18 72 38 Q50 36 14 32 Z" fill="#a5f3fc" stroke="#0d9488" stroke-width="3"/>
            <path d="M10 48 Q56 46 72 66 Q50 64 14 60 Z" fill="#5eead4" stroke="#0f766e" stroke-width="3"/>
          </svg>
        </div>
        <div class="sb-slash-fx absolute bottom-4 ${targetPos} z-30 pointer-events-none">
          <svg width="136" height="136" viewBox="0 0 136 136">
            <path d="M16 112 Q68 54 120 18" fill="none" stroke="#2dd4bf" stroke-width="14" opacity="0.75" stroke-linecap="round"/>
            <path d="M24 24 Q72 68 118 114" fill="none" stroke="#99f6e4" stroke-width="11" opacity="0.85" stroke-linecap="round"/>
          </svg>
        </div>`;
    } else if (fx.charId === 'hakunin') {
      // Bạch Nhãn Nhẫn (Neji): Chưởng khí Nhu Quyền + Trận đồ Bát Quái Hồi Thiên!
      skillHtml = `
        <div class="${projCls}">
          <svg width="78" height="78" viewBox="0 0 78 78">
            <circle cx="39" cy="39" r="31" fill="rgba(14,165,233,0.34)" stroke="#38bdf8" stroke-width="4.5"/>
            <circle cx="39" cy="39" r="18" fill="none" stroke="#e0f2fe" stroke-width="3.5" stroke-dasharray="7 4"/>
            <circle cx="39" cy="39" r="7" fill="#ffffff"/>
          </svg>
        </div>
        <div class="sb-ring-expand absolute bottom-4 ${targetPos} z-30 pointer-events-none">
          <svg width="144" height="144" viewBox="0 0 144 144">
            <polygon points="72,8 117,27 136,72 117,117 72,136 27,117 8,72 27,27" fill="rgba(56,189,248,0.22)" stroke="#7dd3fc" stroke-width="4.5"/>
            <circle cx="72" cy="72" r="38" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-dasharray="10 6"/>
          </svg>
        </div>`;
    } else {
      // Ảnh Nhẫn (kagenin): Phi tiêu Shuriken xoáy tím + Chém chữ X bóng tối
      skillHtml = `
        <div class="${projCls}">
          <svg width="66" height="66" viewBox="0 0 66 66">
            <polygon points="33,4 42,24 62,33 42,42 33,62 24,42 4,33 24,24" fill="#e2e8f0" stroke="#4c1d95" stroke-width="3"/>
            <circle cx="33" cy="33" r="7" fill="#a78bfa"/>
          </svg>
        </div>`;
    }

    const slashHtml = `
      <div class="sb-slash-fx absolute bottom-6 ${targetPos} z-30 pointer-events-none">
        <svg width="122" height="122" viewBox="0 0 120 120">
          <path d="M18 98 Q60 45 105 16" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M18 98 Q60 45 105 16" fill="none" stroke="${slashColor}" stroke-width="12" opacity="0.68" stroke-linecap="round"/>
          ${fx.isJutsu ? '<path d="M20 22 Q62 58 102 98" fill="none" stroke="#fde047" stroke-width="11" opacity="0.88" stroke-linecap="round"/>' : ''}
        </svg>
      </div>`;
    const shieldHtml = fx.isParry ? `
      <div class="sb-shield-fx absolute bottom-4 left-6 sm:left-14 z-30 pointer-events-none">
        <svg width="132" height="132" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="50" fill="rgba(56,189,248,0.22)" stroke="#7dd3fc" stroke-width="4" stroke-dasharray="10 6"/>
        </svg>
      </div>` : '';
    const flashHtml = fx.isJutsu ? `<div class="sb-jutsu-flash absolute inset-0 z-20 pointer-events-none" style="background:radial-gradient(circle at center, rgba(255,255,255,0.75) 0%, ${slashColor}66 65%, transparent 100%);"></div>` : '';
    const ghostSrc = CHAR_IMG[fx.charId] || CHAR_IMG.honin;
    const ghostFlip = toRight ? '' : 'transform:scaleX(-1);';
    const ghostCls = toRight ? 'sb-ghost-r' : 'sb-ghost-l';
    const dustCls = toRight ? 'sb-dust-r' : 'sb-dust-l';
    const ghostHtml = `
      <div class="${ghostCls} absolute bottom-4 ${casterPos} z-15 pointer-events-none" style="width:124px;height:124px;">
        <img src="${ghostSrc}" alt="" class="w-full h-full object-contain" style="${ghostFlip} filter:blur(1.5px) brightness(1.45) drop-shadow(0 0 10px ${slashColor}); opacity:0.55;"/>
      </div>
      <div class="${dustCls} absolute bottom-3 ${casterPos} z-15 pointer-events-none">
        <svg width="56" height="26" viewBox="0 0 60 28"><ellipse cx="18" cy="18" rx="14" ry="8" fill="rgba(255,255,255,0.65)"/><ellipse cx="34" cy="14" rx="16" ry="9" fill="rgba(255,255,255,0.5)"/><ellipse cx="46" cy="20" rx="11" ry="6" fill="rgba(255,255,255,0.45)"/></svg>
      </div>`;
    return flashHtml + ghostHtml + skillHtml + slashHtml + shieldHtml;
  }

  // ---------- 4. POOL BUILDER ----------
  function gatherItems(poolId) {
    const out = [];
    const pushItem = (id, jp, reading, meaning, src) => {
      if (!jp || !meaning || meaning === '-') return;
      out.push({ id: id || ('sb_' + jp), jp: String(jp).trim(), reading: String(reading || '').trim(), meaning: String(meaning).trim(), src });
    };
    const addSec1Vocab = () => Object.values(store.vocab31 || {}).flat().forEach((x) => pushItem(x.id, x.jp, x.reading, x.meaning, '1.3 Từ vựng'));
    const addSec1Kanji = () => Object.values(store.kanji31 || {}).flat().forEach((x) => pushItem(x.id, x.kanji || x.jp, x.reading || x.onyomi || x.kunyomi || '', (x.hv ? x.hv + ' • ' : '') + (x.meaning || ''), '1.2 Kanji'));
    const addSec1N3 = () => {
      if (typeof getN3ReviewListData === 'function') {
        const d = getN3ReviewListData();
        (d?.vocab || []).forEach((x) => pushItem(x.id, x.jp, x.reading, x.meaning, '1.1 Tổng ôn N3'));
        (d?.kanji || []).forEach((x) => pushItem(x.id, x.jp, x.reading, (x.hv ? x.hv + ' • ' : '') + (x.meaning || ''), '1.1 Tổng ôn N3'));
      }
    };
    const addTuJlpt = () => (store.tuJlpt || []).forEach((x) => pushItem(x.id, x.jp, x.reading && x.reading !== '-' ? x.reading : '', x.meaning, '4.1 Tủ JLPT'));
    const addJunbi = () => (window._sec2ClassCache?.junbi_vocab?.items || []).forEach((x) => pushItem(x.id, x.jp, x.reading, x.meaning, '2.1 Junbi'));

    if (poolId === 'sec1_vocab') addSec1Vocab();
    else if (poolId === 'sec1_kanji') addSec1Kanji();
    else if (poolId === 'sec1_n3') addSec1N3();
    else if (poolId === 'tu_jlpt') addTuJlpt();
    else if (poolId === 'junbi_vocab') addJunbi();
    else if (poolId === 'alphabet_vocab') {
      addSec1Vocab(); addSec1N3(); addTuJlpt(); addJunbi();
      const ch = state.alphaChar && state.alphaChar !== 'ALL' ? state.alphaChar : '';
      if (ch) {
        const filtered = out.filter((it) => String(it.reading || it.jp || '').replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/^[\s〜～・]+/, '').startsWith(ch));
        if (filtered.length >= 6) return filtered;
      }
    } else if (poolId === 'weak') {
      addSec1Vocab(); addSec1Kanji(); addSec1N3(); addTuJlpt();
      const weakOnly = out.filter((it) => {
        const rec = store.srs?.[it.id];
        return !rec || (rec.reps || 0) < 2;
      });
      if (weakOnly.length >= 20) return weakOnly;
    } else {
      addSec1Vocab(); addSec1Kanji(); addSec1N3(); addTuJlpt(); addJunbi();
    }
    return out;
  }

  function buildBattleQuestions(items, count) {
    const pool = [...items].sort(() => Math.random() - 0.5);
    const chosen = pool.slice(0, Math.min(count, pool.length));
    const hasKanji = (s) => /[\u4E00-\u9FFF]/.test(s || '');

    return chosen.map((it) => {
      const canRead = hasKanji(it.jp) && it.reading && it.reading !== it.jp && it.reading !== '-';
      const modes = canRead ? ['meaning', 'word', 'reading'] : ['meaning', 'word'];
      const mode = modes[Math.floor(Math.random() * modes.length)];

      let prompt = '', tag = '', correct = '', getter = null;
      if (mode === 'reading') {
        tag = 'Từ → Đọc';
        prompt = it.jp;
        correct = it.reading;
        getter = (x) => (x.reading && x.reading !== '-' && x.reading !== x.jp) ? x.reading : '';
      } else if (mode === 'word') {
        tag = 'Nghĩa → Từ';
        prompt = it.meaning;
        correct = it.jp;
        getter = (x) => x.jp;
      } else {
        tag = 'Từ → Nghĩa';
        prompt = it.jp;
        correct = it.meaning;
        getter = (x) => x.meaning;
      }

      const opts = [correct];
      let guard = 0;
      while (opts.length < 4 && guard < 180) {
        guard++;
        const cand = items[Math.floor(Math.random() * items.length)];
        const val = getter(cand);
        if (val && !opts.includes(val)) opts.push(val);
      }
      while (opts.length < 4) opts.push('---');
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      return {
        id: it.id,
        jp: it.jp,
        reading: it.reading,
        meaning: it.meaning,
        mode,
        tag,
        prompt,
        options: opts,
        answerIndex: opts.indexOf(correct)
      };
    });
  }

  // ---------- 5. BATTLE FLOW ----------
  function stopTimers() {
    if (state.timerRaf) cancelAnimationFrame(state.timerRaf);
    if (state.enemyTimeout) clearTimeout(state.enemyTimeout);
    if (state._nextQTimer) clearTimeout(state._nextQTimer);
    if (state._startTimer) clearTimeout(state._startTimer);
    if (state._previewTimer) clearTimeout(state._previewTimer);
    state.timerRaf = null;
    state.enemyTimeout = null;
    state._nextQTimer = null;
    state._startTimer = null;
    state._previewTimer = null;
  }

  function startMatch(ghostPayload) {
    stopTimers();
    if (state.poolId === 'junbi_vocab' && !window._sec2ClassCache?.junbi_vocab && typeof ensureSec2ClassData === 'function') {
      if (state._loadingPool) return;
      state._loadingPool = true;
      ensureSec2ClassData('junbi_vocab').then(() => { state._loadingPool = false; startMatch(ghostPayload); }).catch(() => { state._loadingPool = false; alert('Không tải được kho 2.5 Junbi. Hãy thử lại!'); });
      return;
    }

    let qs = [];
    if (ghostPayload && Array.isArray(ghostPayload.qs) && ghostPayload.qs.length) {
      state.isGhostPvp = true;
      state.ghostData = ghostPayload;
      qs = ghostPayload.qs;
    } else {
      state.isGhostPvp = false;
      state.ghostData = null;
      const items = gatherItems(state.poolId);
      if (items.length < 10) {
        alert('Kho từ đang chọn chưa đủ 10 mục. Vui lòng chọn kho khác!');
        return;
      }
      qs = buildBattleQuestions(items, 20);
    }

    state.screen = 'battle';
    state.questions = qs;
    state.qIdx = 0;
    state.playerMaxHp = state.charId === 'kyonin' ? 230 : MAX_HP;
    state.playerHp = state.playerMaxHp;
    state.enemyHp = MAX_HP;
    state.vfx = null;
    state.stageShake = '';
    state.playerChakra = 0;
    state.enemyChakra = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctCount = 0;
    state.wrongItems = [];
    state.qLog = [];
    state.startTime = performance.now();
    state.outcome = '';
    state.bannerText = state.isGhostPvp ? `⚔️ Đấu với ${ghostPayload.hostName}!` : '⚔️ BẮT ĐẦU!';
    SFX.gong();
    render();
    state._startTimer = setTimeout(() => { state.bannerText = ''; beginQuestion(); }, 650);
  }

  function beginQuestion() {
    stopTimers();
    if (state.playerHp <= 0 || state.enemyHp <= 0 || state.qIdx >= state.questions.length) {
      finishMatch();
      return;
    }
    state.qAnswered = false;
    state.enemyAnsweredThisQ = false;
    state.qStartTime = performance.now();
    state.playerAnim = 'sb-idle';
    state.enemyAnim = 'sb-idle';
    state.dmgPopupPlayer = '';
    state.dmgPopupEnemy = '';
    state.vfx = null;
    state.stageShake = '';
    if (document.getElementById('sb-arena-stage')) { updateBattleInPlace(null); } else { render(); }

    // Schedule AI or Ghost opponent strike
    const limitMs = state.secPerQ * 1000;
    let enemyDelay = 2600;
    let enemyWillHit = true;

    if (state.isGhostPvp && state.ghostData?.log?.[state.qIdx]) {
      const gRec = state.ghostData.log[state.qIdx];
      enemyDelay = Math.min(limitMs - 150, Math.max(400, gRec.t));
      enemyWillHit = !!gRec.ok;
    } else {
      const ai = AI_RANKS.find((x) => x.id === state.aiId) || AI_RANKS[1];
      enemyDelay = ai.minMs + Math.random() * (ai.maxMs - ai.minMs);
      enemyWillHit = Math.random() < ai.acc;
    }

    state.enemyTimeout = setTimeout(() => {
      if (state.screen !== 'battle' || state.qAnswered) return;
      state.enemyAnsweredThisQ = true;
      if (enemyWillHit) {
        let dmg = Math.round(8 + Math.random() * 5);
        if (state.charId === 'hakunin') dmg = Math.max(2, Math.round(dmg * 0.75));
        if (state.charId === 'mushinin') dmg = Math.max(2, dmg - 2);
        state.playerHp = Math.max(0, state.playerHp - dmg);
        state.enemyAnim = 'sb-dash-l';
        state.playerAnim = 'sb-hit';
        state.dmgPopupPlayer = `-${dmg}`;
        const aiObj = AI_RANKS.find((x) => x.id === state.aiId) || AI_RANKS[1];
        state.vfx = { dir: 'l', charId: aiObj.charId, isJutsu: false, isParry: false };
        state.stageShake = 'sb-shake';
        SFX.enemyHit();
        updateLiveBars();
        if (state.playerHp <= 0) {
          finishMatch();
        }
      }
    }, enemyDelay);

    // Smooth countdown loop
    const tick = () => {
      if (state.screen !== 'battle' || state.qAnswered) return;
      const now = performance.now();
      const elapsed = now - state.qStartTime;
      const pct = Math.max(0, 100 - (elapsed / limitMs) * 100);
      const bar = document.getElementById('sb-q-timer-bar');
      if (bar) {
        bar.style.width = pct.toFixed(1) + '%';
        bar.style.backgroundColor = pct > 45 ? '#2563eb' : (pct > 20 ? '#f59e0b' : '#ef4444');
      }
      const clock = document.getElementById('sb-match-clock');
      if (clock) {
        const totSec = (now - state.startTime) / 1000;
        const mm = Math.floor(totSec / 60);
        const ss = (totSec % 60).toFixed(1).padStart(4, '0');
        clock.textContent = `${mm}:${ss}`;
      }
      if (elapsed >= limitMs) {
        answerQuestion(-1);
        return;
      }
      state.timerRaf = requestAnimationFrame(tick);
    };
    state.timerRaf = requestAnimationFrame(tick);
  }

  function answerQuestion(optIdx) {
    if (state.screen !== 'battle' || state.qAnswered) return;
    state.qAnswered = true;
    stopTimers();

    const q = state.questions[state.qIdx];
    const elapsed = Math.round(performance.now() - state.qStartTime);
    const isCorrect = optIdx === q.answerIndex;
    state.qLog.push({ t: elapsed, ok: isCorrect ? 1 : 0 });

    const playerChar = CHARACTERS.find((c) => c.id === state.charId) || CHARACTERS[0];

    if (isCorrect) {
      state.correctCount++;
      state.combo++;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      // Speed-based damage (balanced for 200 HP so battles span ~15-20 questions)
      let dmg = elapsed < 1500 ? 13 : (elapsed < 3200 ? 10 : 7);
      if (playerChar.id === 'rainin' && elapsed < 1500) dmg += 3;
      if (playerChar.id === 'honin' && state.combo >= 3) dmg = Math.round(dmg * 1.2);
      if (playerChar.id === 'bukinin') dmg += 2;
      if (playerChar.id === 'funin' && elapsed < 2200) dmg += 3;

      // Parry mechanic if enemy struck just before us
      let parried = false;
      if (state.enemyAnsweredThisQ) {
        parried = true;
        const recover = playerChar.id === 'kagenin' ? 12 : 8;
        state.playerHp = Math.min(state.playerMaxHp || MAX_HP, state.playerHp + recover);
        SFX.parry();
      }

      // Chakra & Ultimate Jutsu!
      const chakraGain = playerChar.id === 'hananin' ? 30 : 25;
      state.playerChakra = Math.min(100, state.playerChakra + chakraGain);
      let usedJutsu = false;
      if (state.playerChakra >= 100) {
        usedJutsu = true;
        state.playerChakra = 0;
        dmg += 8;
        state.bannerText = playerChar.jutsuName;
        SFX.skill(playerChar.id, true);
      } else if (!parried) {
        SFX.skill(playerChar.id, false);
        if (elapsed < 1500) SFX.crit();
      }

      const pCap = state.playerMaxHp || MAX_HP;
      if (playerChar.id === 'inin' && state.combo > 0 && state.combo % 3 === 0) {
        state.playerHp = Math.min(pCap, state.playerHp + 10);
        state.dmgPopupPlayer = '💚 +10 HP';
      } else if (playerChar.id === 'mushinin') {
        state.playerHp = Math.min(pCap, state.playerHp + 3);
        if (!parried) state.dmgPopupPlayer = '+3 HP';
      }

      state.enemyHp = Math.max(0, state.enemyHp - dmg);
      state.playerAnim = (playerChar.id === 'kyonin' && usedJutsu) ? 'sb-giant-r' : (usedJutsu ? 'sb-jutsu-r' : 'sb-dash-r');
      state.enemyAnim = 'sb-hit-r';
      state.vfx = { dir: 'r', charId: playerChar.id, isJutsu: usedJutsu, isParry: parried };
      state.stageShake = usedJutsu ? 'sb-shake-heavy' : 'sb-shake';
      state.dmgPopupEnemy = usedJutsu ? `⚡ TUYỆT CHIÊU -${dmg}` : (elapsed < 1500 ? `💥 CRIT -${dmg}` : `-${dmg}`);
      if (parried) state.dmgPopupPlayer = '🛡️ ĐỠ ĐÒN!';

      // Real SRS SM-2 learning progress!
      if (q.id && store.srs) {
        const prev = store.srs[q.id] || { reps: 0, intervalDays: 1, ease: 2.5 };
        store.srs[q.id] = {
          reps: Math.min(5, (prev.reps || 0) + 1),
          intervalDays: Math.min(14, Math.max(3, (prev.intervalDays || 1) * 2)),
          ease: prev.ease || 2.5,
          dueDate: getTodayStr(),
          lastReviewed: getTodayStr()
        };
      }
    } else {
      state.combo = 0;
      state.playerChakra = Math.max(0, state.playerChakra - 20);
      state.wrongItems.push(q);
      let dmg = state.enemyAnsweredThisQ ? 4 : 12;
      if (state.charId === 'hakunin') dmg = Math.max(2, Math.round(dmg * 0.75));
      if (state.charId === 'mushinin') dmg = Math.max(2, dmg - 2);
      state.playerHp = Math.max(0, state.playerHp - dmg);
      state.enemyAnim = 'sb-dash-l';
      state.playerAnim = 'sb-hit';
      const aiObj = AI_RANKS.find((x) => x.id === state.aiId) || AI_RANKS[1];
      state.vfx = { dir: 'l', charId: aiObj.charId, isJutsu: false, isParry: false };
      state.stageShake = 'sb-shake';
      state.dmgPopupPlayer = optIdx < 0 ? `⏰ -${dmg}` : `-${dmg}`;
      SFX.miss();

      if (q.id && typeof markItemLearning === 'function') markItemLearning(q.id);
      if (typeof recordMistake === 'function') {
        recordMistake({
          id: q.id,
          prompt: `(${q.tag}) ${q.prompt}`,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: `${q.jp}${q.reading ? ' (' + q.reading + ')' : ''}: ${q.meaning}`
        }, 'Nhẫn Giả Đấu Trí', 'shinobi');
      }
    }

    // Smooth zero-flicker in-place combat & answer highlight update
    if (document.getElementById('sb-arena-stage')) { updateBattleInPlace(optIdx); } else { render(optIdx); }

    state._nextQTimer = setTimeout(() => {
      state.bannerText = '';
      if (state.playerHp <= 0 || state.enemyHp <= 0 || state.qIdx + 1 >= state.questions.length) {
        finishMatch();
      } else {
        state.qIdx++;
        beginQuestion();
      }
    }, state.bannerText ? 1020 : 820);
  }

  function finishMatch() {
    stopTimers();
    state.screen = 'result';
    const totalSec = ((performance.now() - state.startTime) / 1000).toFixed(1);
    state.totalSec = totalSec;

    if (state.enemyHp <= 0 || state.playerHp > state.enemyHp) state.outcome = 'win';
    else if (state.playerHp <= 0 || state.playerHp < state.enemyHp) state.outcome = 'lose';
    else state.outcome = 'draw';

    const stats = getStats();
    stats.matches++;
    const today = getTodayStr();
    if (stats.lastPlayDate !== today) {
      stats.streak = (stats.lastPlayDate && (new Date(today) - new Date(stats.lastPlayDate)) <= 90000000) ? (stats.streak + 1) : 1;
      stats.lastPlayDate = today;
    }

    let gained = 0;
    if (state.outcome === 'win') {
      gained = state.isGhostPvp ? 3 : 1; // Thoải mái tích điểm với AI (+1) & Thách đấu (+3)
      stats.wins++;
      stats.points += gained;
      SFX.victory();
    } else if (state.outcome === 'lose') {
      SFX.defeat();
    }
    state.gainedPoints = gained;

    if (typeof recordQuizMetric === 'function') {
      recordQuizMetric(state.questions.length, state.correctCount, 'Nhẫn Giả Đấu Trí');
    }
    if (typeof saveStore === 'function') saveStore();
    render();
  }

  function renderQuestionCardInner(q, pickedOptIdx) {
    if (!q) return '';
    const hasPicked = typeof pickedOptIdx === 'number';
    return `
      <div class="flex items-center justify-between text-xs font-extrabold text-[#525E48]">
        <span>Câu ${state.qIdx + 1} / ${state.questions.length}</span>
        <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D]">⇄ ${escapeHtml(q.tag)}</span>
        <span class="text-emerald-700">Đúng: ${state.correctCount}</span>
      </div>
      <div class="text-center py-2">
        <div class="text-2xl sm:text-3xl font-black jp-font text-[#1F261A] leading-snug">${escapeHtml(q.prompt)}</div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        ${q.options.map((opt, idx) => {
          let cls = 'bg-white hover:bg-[#EEF1DC] border-[#445E27]/25 text-[#1F261A]';
          if (hasPicked) {
            if (idx === q.answerIndex) cls = 'bg-emerald-100 border-emerald-600 text-emerald-950 font-black';
            else if (idx === pickedOptIdx) cls = 'bg-rose-100 border-rose-500 text-rose-950';
            else cls = 'bg-white/60 border-[#445E27]/12 opacity-60';
          }
          return `
            <button type="button" ${hasPicked ? 'disabled' : ''} onclick="ShinobiBattle.answer(${idx})" class="p-3 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold jp-font transition flex items-center gap-2 ${cls}">
              <span class="w-6 h-6 rounded-lg bg-[#EEF1DC] text-[#354B1D] text-[11px] font-black flex items-center justify-center shrink-0">${idx + 1}</span>
              <span class="leading-snug break-words">${escapeHtml(opt)}</span>
            </button>
          `;
        }).join('')}
      </div>
      <div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
        <div id="sb-q-timer-bar" class="h-full rounded-full transition-none" style="width:${hasPicked ? '0' : '100'}%; background:#2563eb;"></div>
      </div>
    `;
  }

  function updateLiveBars() {
    const pBar = document.getElementById('sb-player-hp');
    const eBar = document.getElementById('sb-enemy-hp');
    const pTxt = document.getElementById('sb-player-hp-txt');
    const eTxt = document.getElementById('sb-enemy-hp-txt');
    const cBar = document.getElementById('sb-player-chakra');
    const pCap = state.playerMaxHp || MAX_HP;
    if (pBar) pBar.style.width = Math.round((state.playerHp / pCap) * 100) + '%';
    if (eBar) eBar.style.width = Math.round((state.enemyHp / MAX_HP) * 100) + '%';
    if (pTxt) pTxt.textContent = state.playerHp + ' / ' + pCap + ' HP';
    if (eTxt) eTxt.textContent = state.enemyHp + ' / ' + MAX_HP + ' HP';
    if (cBar) cBar.style.width = state.playerChakra + '%';

    const vfxHost = document.getElementById('sb-vfx-layer');
    if (vfxHost) vfxHost.innerHTML = renderCombatVfxLayer();

    const stage = document.getElementById('sb-arena-stage');
    if (stage) {
      stage.classList.remove('sb-shake', 'sb-shake-heavy');
      if (state.stageShake) { void stage.offsetWidth; stage.classList.add(state.stageShake); }
    }

    const bannerHost = document.getElementById('sb-banner-host');
    if (bannerHost) {
      bannerHost.innerHTML = state.bannerText
        ? `<span class="inline-block px-4 py-1.5 rounded-2xl bg-black/75 border-2 border-amber-400 text-amber-300 text-sm sm:text-base font-black tracking-wide shadow-lg animate-bounce">${escapeHtml(state.bannerText)}</span>`
        : '';
    }

    const comboHost = document.getElementById('sb-combo-host');
    if (comboHost) {
      comboHost.innerHTML = state.combo >= 2
        ? `<div class="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[11px] font-black shadow-md animate-pulse">🔥 COMBO x${state.combo}</div>`
        : '';
    }

    const pPop = document.getElementById('sb-player-pop');
    if (pPop) pPop.innerHTML = state.dmgPopupPlayer ? `<div class="sb-dmg-pop absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-lg bg-black/75 text-amber-300 text-xs font-black">${escapeHtml(state.dmgPopupPlayer)}</div>` : '';
    const ePop = document.getElementById('sb-enemy-pop');
    if (ePop) ePop.innerHTML = state.dmgPopupEnemy ? `<div class="sb-dmg-pop absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-lg bg-rose-600 text-white text-xs font-black">${escapeHtml(state.dmgPopupEnemy)}</div>` : '';

    const pAura = document.getElementById('sb-player-aura');
    if (pAura) pAura.style.opacity = state.playerChakra >= 75 ? '1' : '0';

    const pWrap = document.getElementById('sb-player-sprite');
    const eWrap = document.getElementById('sb-enemy-sprite');
    if (pWrap) {
      pWrap.className = 'sb-fighter relative';
      void pWrap.offsetWidth;
      pWrap.className = 'sb-fighter relative ' + (state.playerHp <= 0 ? 'sb-ko' : (state.playerAnim || 'sb-idle'));
    }
    if (eWrap) {
      eWrap.className = 'sb-fighter relative';
      void eWrap.offsetWidth;
      eWrap.className = 'sb-fighter relative ' + (state.enemyHp <= 0 ? 'sb-ko' : (state.enemyAnim || 'sb-idle'));
    }
  }

  function updateBattleInPlace(pickedOptIdx) {
    updateLiveBars();
    const qCard = document.getElementById('sb-question-card');
    const q = state.questions[state.qIdx];
    if (qCard && q) qCard.innerHTML = renderQuestionCardInner(q, pickedOptIdx);
  }

  // ---------- 6. GHOST PVP CHALLENGE CODE ----------
  function exportGhostCode() {
    const payload = {
      v: 1,
      hostName: (typeof getMemberName === 'function' && getMemberName()) ? getMemberName() : 'Nhẫn Giả N2',
      charId: state.charId,
      secPerQ: state.secPerQ,
      qs: state.questions,
      log: state.qLog
    };
    try {
      const json = JSON.stringify(payload);
      const b64 = btoa(unescape(encodeURIComponent(json)));
      const code = 'N2SHINOBI:' + b64;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => alert('Đã copy Mã Cuộn Giấy Thách Đấu! Gửi cho bạn cùng lớp dán vào nút "Đấu với bạn" nhé.'));
      } else {
        prompt('Copy Mã Cuộn Giấy Thách Đấu bên dưới:', code);
      }
    } catch (e) {
      alert('Không tạo được mã thách đấu: ' + e.message);
    }
  }

  function openGhostImport() {
    const raw = prompt('Dán Mã Cuộn Giấy Thách Đấu (bắt đầu bằng N2SHINOBI:...) từ bạn bè:');
    if (!raw || !raw.trim()) return;
    try {
      const clean = raw.trim().replace(/^N2SHINOBI:/, '');
      const json = decodeURIComponent(escape(atob(clean)));
      const data = JSON.parse(json);
      if (!data || !Array.isArray(data.qs) || !data.qs.length) throw new Error('Mã không hợp lệ');
      if (data.secPerQ) state.secPerQ = data.secPerQ;
      startMatch(data);
    } catch (e) {
      alert('Mã thách đấu chưa đúng định dạng. Vui lòng kiểm tra lại!');
    }
  }

  // ---------- 7. KEYBOARD SHORTCUTS (1-2-3-4) ----------
  function onKeyDown(e) {
    if (typeof uiState === 'undefined' || uiState.route !== 'shinobi' || state.screen !== 'battle' || state.qAnswered) return;
    if (['1', '2', '3', '4'].includes(e.key)) {
      e.preventDefault();
      answerQuestion(Number(e.key) - 1);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // ---------- 8. MAIN RENDERER ----------
  function render(pickedOptIdx) {
    injectStyles();
    const container = document.getElementById('app-viewport');
    if (!container) return;

    const stats = getStats();
    const rank = getShinobiRank(stats.points);
    const playerName = (typeof getMemberName === 'function' && getMemberName()) ? getMemberName() : 'Nhẫn Giả N2';
    const playerChar = CHARACTERS.find((c) => c.id === state.charId) || CHARACTERS[0];
    const aiObj = AI_RANKS.find((x) => x.id === state.aiId) || AI_RANKS[1];
    const enemyCharId = state.isGhostPvp ? (state.ghostData?.charId || 'rainin') : aiObj.charId;
    const enemyChar = CHARACTERS.find((c) => c.id === enemyCharId) || CHARACTERS[1];
    const enemyName = state.isGhostPvp ? (state.ghostData?.hostName || 'Đối thủ') : aiObj.name;
    const arenaObj = ARENAS.find((a) => a.id === state.arenaId) || ARENAS[0];

    // ---- SCREEN 1: LOBBY ----
    if (state.screen === 'lobby') {
      container.innerHTML = `
        <div class="w-full space-y-4">
          <div class="bento-card p-5 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#445E27]/15">
              <div>
                <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                  ⚔️ CHẾ ĐỘ THỬ NGHIỆM RIÊNG (BETA)
                </div>
                <h1 class="text-xl sm:text-2xl font-black text-[#1F261A] mt-1">Nhẫn Giả Đấu Trí — Shinobi Battle 1-1</h1>
                <p class="text-xs sm:text-sm text-[#525E48]">Đối kháng 20 câu tốc độ • Tích Chakra tung Nhẫn thuật • Đồng bộ trực tiếp vào SRS SM-2 &amp; Sổ câu sai.</p>
              </div>
              <div class="flex items-center gap-2">
                <button type="button" onclick="ShinobiBattle.toggleMute()" class="pill-btn px-3 py-1.5 text-xs font-extrabold bg-white border border-[#445E27]/20">${_muted ? '🔇 Tắt tiếng' : '🔊 Âm thanh'}</button>
                <div class="px-4 py-1.5 rounded-2xl bg-[#EEF1DC] border border-[#445E27]/20 text-center min-w-[180px]">
                  <div class="text-[10px] font-extrabold text-[#525E48]">CẤP BẬC THÁNG ${stats.month}</div>
                  <div class="text-xs font-black ${rank.color}">${rank.name} (${rank.jp}) • ${stats.points}đ • 🔥${stats.streak}</div>
                </div>
              </div>
            </div>

            <!-- LIVE INTERACTIVE SPOTLIGHT STAGE (Nhân vật + Skill + Sàn đấu động) -->
            <div id="sb-lobby-stage" class="relative rounded-3xl overflow-hidden border-2 border-[#445E27]/30 shadow-md h-[210px] sm:h-[235px] ${state.lobbyPreview ? 'sb-shake' : ''}">
              ${renderArenaBgSvg(arenaObj)}
              <div id="sb-lobby-vfx" class="absolute inset-0 pointer-events-none z-20">${state.lobbyPreview ? renderCombatVfxLayer() : ''}</div>
              <!-- Arena Name Badge -->
              <div class="absolute top-3 left-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 text-white text-[11px] font-extrabold backdrop-blur-xs">
                <span>🗺️ ${arenaObj.name}</span>
                <span class="text-amber-300 font-bold">• ${arenaObj.tag || ''}</span>
              </div>
              <!-- Test Skill Button -->
              <button type="button" onclick="ShinobiBattle.previewSkill()" class="absolute top-3 right-3.5 z-30 px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-[#1F261A] text-[11px] font-black shadow-md transition flex items-center gap-1">
                ✨ Xem thử chiêu thức
              </button>
              <!-- Selected Character + Skill Info Overlay -->
              <div class="relative z-20 h-full flex items-end justify-between gap-3 px-4 sm:px-7 pb-4 pt-11">
                <div id="sb-lobby-fighter" class="sb-fighter relative shrink-0 ${state.lobbyPreview ? (playerChar.id === 'kyonin' ? 'sb-giant-r' : 'sb-jutsu-r') : 'sb-idle'}">
                  <div class="sb-aura-pulse absolute inset-1 rounded-full pointer-events-none" style="background:radial-gradient(circle, ${playerChar.jutsuColor || '#38bdf8'}66 0%, transparent 72%);"></div>
                  ${renderShinobiSvg(playerChar, false, 134)}
                </div>
                <div class="flex-1 max-w-md rounded-2xl bg-black/62 backdrop-blur-sm border border-white/15 p-3 sm:p-3.5 text-white space-y-1.5 shadow-lg">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-base sm:text-lg font-black tracking-tight">${playerChar.name} (${playerChar.jp})</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-black text-[#111827]" style="background:${playerChar.jutsuColor || '#facc15'};">${playerChar.title}</span>
                  </div>
                  <div class="text-[11px] sm:text-xs text-emerald-300 font-extrabold">⚡ Nội tại: <span class="text-white font-bold">${playerChar.perk}</span></div>
                  <div class="text-[11px] sm:text-xs text-amber-300 font-extrabold">🔥 Tuyệt chiêu: <span class="text-white font-bold">${playerChar.jutsuName}</span></div>
                </div>
              </div>
            </div>

            <!-- Chọn nhân vật Nhẫn giả -->
            <div class="space-y-2">
              <div class="text-xs font-extrabold uppercase tracking-wide text-[#354B1D]">1. Chọn Nhẫn giả xuất trận</div>
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                ${CHARACTERS.map((c) => `
                  <button type="button" onclick="ShinobiBattle.setChar('${c.id}')" class="p-3 rounded-2xl text-center transition border-2 ${state.charId === c.id ? 'bg-[#EEF1DC] border-[#445E27] shadow-sm' : 'bg-white/90 border-[#445E27]/15 hover:border-[#445E27]/45'}">
                    <div class="flex justify-center">${renderShinobiSvg(c, false, 84)}</div>
                    <div class="text-xs font-black text-[#1F261A] mt-1">${c.name} (${c.jp})</div>
                    <div class="text-[10px] font-bold text-[#445E27]">${c.title}</div>
                    <div class="text-[10px] text-[#525E48] mt-0.5 leading-tight">${c.perk}</div>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Chọn kho từ + Cấp AI + Sàn đấu -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div class="space-y-1">
                <label class="text-[11px] font-extrabold text-[#354B1D]">2. Kho dữ liệu thi đấu</label>
                <select onchange="ShinobiBattle.setPool(this.value)" class="w-full px-3 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-bold text-[#1F261A]">
                  ${POOLS.map((p) => `<option value="${p.id}" ${state.poolId === p.id ? 'selected' : ''}>${p.label}</option>`).join('')}
                </select>
              </div>
              <div class="space-y-1">
                <label class="text-[11px] font-extrabold text-[#354B1D]">3. Đối thủ AI &amp; Tốc độ</label>
                <div class="flex gap-1.5">
                  <select onchange="ShinobiBattle.setAi(this.value)" class="flex-1 px-2.5 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-bold text-[#1F261A]">
                    ${AI_RANKS.map((a) => `<option value="${a.id}" ${state.aiId === a.id ? 'selected' : ''}>${a.label}</option>`).join('')}
                  </select>
                  <select onchange="ShinobiBattle.setSec(Number(this.value))" class="w-20 px-2 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-bold text-[#1F261A]">
                    <option value="5" ${state.secPerQ === 5 ? 'selected' : ''}>5s/câu</option>
                    <option value="8" ${state.secPerQ === 8 ? 'selected' : ''}>8s/câu</option>
                  </select>
                </div>
              </div>
              <div class="space-y-1">
                <label class="text-[11px] font-extrabold text-[#354B1D]">4. Sàn đấu Nhẫn giả</label>
                <select onchange="ShinobiBattle.setArena(this.value)" class="w-full px-3 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-bold text-[#1F261A]">
                  ${ARENAS.map((a) => `<option value="${a.id}" ${state.arenaId === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <!-- Visual Arena Preview Picker -->
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
              ${ARENAS.map((a) => `
                <button type="button" onclick="ShinobiBattle.setArena('${a.id}')" class="group relative overflow-hidden rounded-xl border-2 transition text-left h-16 sm:h-20 ${state.arenaId === a.id ? 'border-[#445E27] ring-2 ring-[#445E27]/25' : 'border-[#445E27]/15 opacity-80 hover:opacity-100'}">
                  <img src="${ARENA_IMG[a.id]}" alt="${a.name}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-300"/>
                  <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"></div>
                  <div class="absolute bottom-1 left-2 right-2"><div class="text-[10px] font-extrabold text-white drop-shadow truncate">${a.name}</div><div class="text-[9px] font-semibold text-amber-200/95 truncate">${a.tag || ''}</div></div>
                </button>
              `).join('')}
            </div>

            <!-- Action Buttons -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <button type="button" onclick="ShinobiBattle.startAi()" class="py-3 px-4 rounded-2xl forest-pill-btn text-sm font-black shadow-md flex items-center justify-center gap-2">
                ⚔️ Vào Trận Ngay (Đấu AI • +1đ/thắng)
              </button>
              <button type="button" onclick="ShinobiBattle.importGhost()" class="py-3 px-4 rounded-2xl bg-white hover:bg-[#EEF1DC] border-2 border-[#445E27]/30 text-[#1F261A] text-sm font-extrabold flex items-center justify-center gap-2 transition">
                📜 Đấu với bạn (Nhập Mã Cuộn Giấy • +3đ)
              </button>
            </div>

            <!-- Luật chơi gọn -->
            <div class="p-3.5 rounded-2xl bg-[#F9FAF2] border border-[#445E27]/15 text-xs text-[#525E48] space-y-1">
              <div class="font-extrabold text-[#1F261A]">📜 Luật Nhẫn Giả Đấu Trí:</div>
              <div>• <b>20 câu / trận</b> (${state.secPerQ} giây/câu), trộn 3 dạng: <i>Từ → Nghĩa, Nghĩa → Từ, Từ → Cách đọc</i> (hỗ trợ phím <code>1-2-3-4</code>).</div>
              <div>• Trả lời càng nhanh sát thương càng lớn; tích đủ <b>100% Chakra</b> sẽ tự động tung <b>Nhẫn thuật Tuyệt chiêu</b>!</div>
              <div>• Đối thủ vừa ra đòn mà bạn trả lời đúng kịp thời sẽ kích hoạt <b>🛡️ Đỡ đòn (Parry)</b> và phản công.</div>
              <div>• Điểm đấu AI được cộng thoải mái (+1đ/thắng), thắng Mã Thách Đấu bạn bè (+3đ). Câu sai tự lưu vào Sổ tay Câu Hay Sai.</div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // ---- SCREEN 2: LIVE BATTLE ARENA ----
    if (state.screen === 'battle') {
      const q = state.questions[state.qIdx] || state.questions[0];
      const hasPicked = typeof pickedOptIdx === 'number';
      container.innerHTML = `
        <div class="max-w-2xl mx-auto space-y-3">
          <!-- Stage Area -->
          <div class="relative rounded-3xl overflow-hidden border-2 border-[#445E27]/35 shadow-xl h-56 sm:h-64 select-none">
            ${renderArenaBgSvg(arenaObj)}

            <!-- Top overlay controls -->
            <div class="relative z-10 flex items-center justify-between px-3.5 pt-3">
              <button type="button" onclick="ShinobiBattle.backToLobby()" class="px-3 py-1 rounded-full bg-black/45 hover:bg-black/65 text-white text-xs font-extrabold backdrop-blur-xs">← Rời trận</button>
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="ShinobiBattle.toggleMute()" class="w-8 h-8 rounded-full bg-black/45 text-white text-xs font-bold flex items-center justify-center">${_muted ? '🔇' : '🔊'}</button>
              </div>
            </div>

            <!-- Ultimate Jutsu / Match Banner -->
            <div id="sb-banner-host" class="absolute inset-x-4 top-14 z-20 text-center pointer-events-none">
              ${state.bannerText ? `<span class="inline-block px-4 py-1.5 rounded-2xl bg-black/75 border-2 border-amber-400 text-amber-300 text-sm sm:text-base font-black tracking-wide shadow-lg">${escapeHtml(state.bannerText)}</span>` : ''}
            </div>

            <!-- Combat VFX Layer -->
            <div id="sb-vfx-layer" class="absolute inset-0 pointer-events-none z-20">${renderCombatVfxLayer()}</div>
            <div id="sb-combo-host" class="absolute top-12 left-3.5 z-20">${state.combo >= 2 ? `<div class="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[11px] font-black shadow-md animate-pulse">🔥 COMBO x${state.combo}</div>` : ''}</div>
            <!-- 2 Shinobi Fighters -->
            <div class="relative z-10 flex items-end justify-between px-8 sm:px-16 pt-8 sm:pt-12">
              <div id="sb-player-sprite" class="sb-fighter relative ${state.playerHp <= 0 ? 'sb-ko' : (state.playerAnim || 'sb-idle')}">
                <div id="sb-player-aura" class="sb-aura-pulse absolute inset-1 rounded-full pointer-events-none transition-opacity duration-300" style="opacity:${state.playerChakra >= 75 ? '1' : '0'};background:radial-gradient(circle, ${playerChar.jutsuColor || '#38bdf8'}55 0%, transparent 70%);"></div>
                <div id="sb-player-pop">${state.dmgPopupPlayer ? `<div class="sb-dmg-pop absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-lg bg-black/75 text-amber-300 text-xs font-black">${escapeHtml(state.dmgPopupPlayer)}</div>` : ''}</div>
                ${renderShinobiSvg(playerChar, false, 124)}
              </div>
              <div id="sb-enemy-sprite" class="sb-fighter relative ${state.enemyHp <= 0 ? 'sb-ko' : (state.enemyAnim || 'sb-idle')}">
                <div id="sb-enemy-pop">${state.dmgPopupEnemy ? `<div class="sb-dmg-pop absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-lg bg-rose-600 text-white text-xs font-black">${escapeHtml(state.dmgPopupEnemy)}</div>` : ''}</div>
                ${renderShinobiSvg(enemyChar, true, 124)}
              </div>
            </div>
          </div>

          <!-- Question & 2x2 Answer Card -->
          <div id="sb-question-card" class="bento-card p-4 sm:p-5 space-y-3">
            ${renderQuestionCardInner(q, pickedOptIdx)}
          </div>

          <!-- Bottom HP + Chakra HUD -->
          <div class="bento-card p-3.5 grid grid-cols-11 items-center gap-2">
            <div class="col-span-5 space-y-1">
              <div class="flex items-center justify-between text-[11px] font-extrabold text-[#1F261A]">
                <span class="truncate">${escapeHtml(playerName)}</span>
                <span id="sb-player-hp-txt" class="text-amber-700">${state.playerHp} / ${state.playerMaxHp || MAX_HP} HP</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div id="sb-player-hp" class="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300" style="width:${Math.round((state.playerHp / (state.playerMaxHp || MAX_HP)) * 100)}%"></div>
              </div>
              <div class="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden" title="Thanh Chakra">
                <div id="sb-player-chakra" class="h-full bg-sky-500 transition-all duration-300" style="width:${state.playerChakra}%"></div>
              </div>
            </div>

            <div class="col-span-1 text-center">
              <div id="sb-match-clock" class="px-1.5 py-1 rounded-lg bg-[#1F261A] text-white text-[10px] font-mono font-bold">0:00.0</div>
            </div>

            <div class="col-span-5 space-y-1">
              <div class="flex items-center justify-between text-[11px] font-extrabold text-[#1F261A]">
                <span id="sb-enemy-hp-txt" class="text-rose-700">${state.enemyHp} / ${MAX_HP} HP</span>
                <span class="truncate">${escapeHtml(enemyName)}</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div id="sb-enemy-hp" class="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-300 ml-auto" style="width:${Math.round((state.enemyHp / MAX_HP) * 100)}%"></div>
              </div>
              <div class="text-[10px] text-right font-bold text-[#525E48]">${enemyChar.name} (${enemyChar.jp})</div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // ---- SCREEN 3: RESULT & QUICK MISTAKE REVIEW ----
    const isWin = state.outcome === 'win';
    const isLose = state.outcome === 'lose';
    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-4">
        <div class="bento-card p-6 text-center space-y-4">
          <div class="text-3xl sm:text-4xl font-black ${isWin ? 'text-emerald-700' : (isLose ? 'text-rose-600' : 'text-amber-700')}">
            ${isWin ? '🏆 CHIẾN THẮNG!' : (isLose ? '💥 THẤT BẠI' : '🤝 HÒA TRẬN')}
          </div>
          <div class="text-xs font-bold text-[#525E48]">
            ${state.isGhostPvp ? `Đấu Mã Cuộn Giấy với ${escapeHtml(enemyName)}` : `Đấu với AI ${escapeHtml(enemyName)}`}
            ${state.gainedPoints > 0 ? ` • <b class="text-emerald-700">+${state.gainedPoints} điểm BXH tháng</b>` : ' • Không mất điểm'}
          </div>

          <div class="grid grid-cols-3 gap-2.5">
            <div class="p-3 rounded-2xl bg-[#EEF1DC]/80">
              <div class="text-xl font-black text-emerald-700">${state.correctCount}/${state.qLog.length}</div>
              <div class="text-[11px] font-bold text-[#525E48]">${state.qLog.length < state.questions.length ? 'Câu đúng (K.O. sớm!)' : 'Câu đúng / 20 câu'}</div>
            </div>
            <div class="p-3 rounded-2xl bg-[#EEF1DC]/80">
              <div class="text-xl font-black text-[#1F261A]">${state.totalSec || '0.0'}s</div>
              <div class="text-[11px] font-bold text-[#525E48]">Thời gian</div>
            </div>
            <div class="p-3 rounded-2xl bg-[#EEF1DC]/80">
              <div class="text-xl font-black text-amber-700">x${state.maxCombo}</div>
              <div class="text-[11px] font-bold text-[#525E48]">Combo max</div>
            </div>
          </div>

          <div class="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs font-bold text-amber-950">
            🔥 Chuỗi giữ lửa: <b>${stats.streak} ngày</b> • Cấp bậc: <b>${rank.name} (${rank.jp})</b> • Tổng điểm tháng ${stats.month}: <b>${stats.points}đ</b> (${stats.wins} thắng / ${stats.matches} trận)
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button type="button" onclick="ShinobiBattle.startAi()" class="pill-btn px-5 py-2.5 forest-pill-btn text-xs sm:text-sm font-black">⚔️ Đấu trận mới</button>
            <button type="button" onclick="ShinobiBattle.exportGhost()" class="pill-btn px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold">📜 Tạo Mã Thách Đấu bạn bè</button>
            <button type="button" onclick="ShinobiBattle.backToLobby()" class="pill-btn px-4 py-2.5 bg-white border border-[#445E27]/25 text-xs sm:text-sm font-extrabold">Đổi nhân vật / Kho từ</button>
          </div>
        </div>

        ${state.wrongItems.length ? `
          <div class="bento-card p-5 space-y-2.5">
            <div class="text-sm font-extrabold text-rose-700">📌 Ôn nhanh ${state.wrongItems.length} từ vừa sai trong trận (đã lưu vào Sổ câu sai)</div>
            <div class="space-y-2">
              ${state.wrongItems.map((w) => `
                <div class="p-3 rounded-xl bg-[#F9FAF2] border border-[#445E27]/15 flex items-center justify-between gap-2">
                  <div>
                    <div class="text-sm font-extrabold jp-font text-[#1F261A]">${escapeHtml(w.jp)} ${w.reading && w.reading !== w.jp ? `<span class="text-xs font-semibold text-[#525E48]">(${escapeHtml(w.reading)})</span>` : ''}</div>
                    <div class="text-xs font-bold text-[#354B1D]">${escapeHtml(w.meaning)}</div>
                  </div>
                  <button type="button" onclick="speakJapanese(${jsSingleQuote(w.jp)})" class="tts-btn px-2.5 py-1 rounded-full bg-white border border-[#445E27]/20 text-xs font-bold">🔊</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  window.ShinobiBattle = {
    mount() {
      preloadAssets();
      if (window._pendingAlphaGameChar) {
        state.poolId = 'alphabet_vocab';
        state.alphaChar = window._pendingAlphaGameChar;
        window._pendingAlphaGameChar = null;
      }
      state.screen = 'lobby';
      stopTimers();
      state.lobbyPreview = false;
      state.vfx = null;
      render();
    },
    unmount() { stopTimers(); state.lobbyPreview = false; state.vfx = null; },
    setChar(id) {
      state.charId = id;
      state.lobbyPreview = false;
      state.vfx = null;
      render();
      this.previewSkill();
    },
    previewSkill() {
      state.lobbyPreview = true;
      state.vfx = { dir: 'r', charId: state.charId, isJutsu: true, isParry: false };
      SFX.skill(state.charId, true);
      const vfxHost = document.getElementById('sb-lobby-vfx');
      const fighter = document.getElementById('sb-lobby-fighter');
      const stage = document.getElementById('sb-lobby-stage');
      if (vfxHost) vfxHost.innerHTML = renderCombatVfxLayer();
      if (stage) { stage.classList.remove('sb-shake'); void stage.offsetWidth; stage.classList.add('sb-shake'); }
      if (fighter) {
        fighter.className = 'sb-fighter relative shrink-0';
        void fighter.offsetWidth;
        fighter.className = 'sb-fighter relative shrink-0 ' + (state.charId === 'kyonin' ? 'sb-giant-r' : 'sb-jutsu-r');
      }
      clearTimeout(state._previewTimer);
      state._previewTimer = setTimeout(() => {
        state.lobbyPreview = false;
        state.vfx = null;
        const vh = document.getElementById('sb-lobby-vfx');
        const fg = document.getElementById('sb-lobby-fighter');
        const st = document.getElementById('sb-lobby-stage');
        if (vh) vh.innerHTML = '';
        if (st) st.classList.remove('sb-shake');
        if (fg) fg.className = 'sb-fighter relative shrink-0 sb-idle';
      }, 920);
    },
    setPool(id) { state.poolId = id; render(); },
    setAi(id) { state.aiId = id; render(); },
    setArena(id) { state.arenaId = id; state.lobbyPreview = false; state.vfx = null; render(); },
    setSec(n) { state.secPerQ = n; render(); },
    toggleMute() { _muted = !_muted; render(); },
    startAi() { startMatch(null); },
    answer(idx) { answerQuestion(idx); },
    exportGhost() { exportGhostCode(); },
    importGhost() { openGhostImport(); },
    backToLobby() { stopTimers(); state.screen = 'lobby'; state.lobbyPreview = false; state.vfx = null; render(); }
  };
})();
