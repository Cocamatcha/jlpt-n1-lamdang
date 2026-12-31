/* ============================================================================
 * CHẾ ĐỘ NGHE THỤ ĐỘNG & SHADOWING HANDS-FREE — BẢN CHUẨN HÓA NEURAL HD (JLPT N2)
 * - Giọng Neural HD (/api/tts?lang=ja & lang=vi) + Prefetch từ kế tiếp + Cache LRU 80 mục
 * - Reusable Single <audio> Element mở khóa 1 lần cho iOS Safari (chạy mượt liên tục)
 * - Tự động fallback sang giọng hệ thống tốt nhất + Watchdog Timer khi offline/localhost
 * - Chuẩn hóa dữ liệu đầu vào nghiêm ngặt (lọc reading '-', lọc okurigana cụt, làm sạch nghĩa Việt)
 * - Kiểu A mặc định: Đọc tiếng Nhật -> Nghỉ 2s (Active Recall) -> Đọc nghĩa tiếng Việt -> Chuyển từ
 * - Hỗ trợ MediaSession API (tai nghe Bluetooth), Wake Lock, Hẹn giờ tắt & Mini-Player Dock
 * ============================================================================ */
(function () {
  'use strict';

  const CFG_KEY = 'jlpt_n2_passive_audio_cfg_v2';
  const DEFAULT_CFG = {
    source: 'vocab31',     // 'vocab31' | 'junbi' | 'n3' | 'due' | 'mistakes' | 'tuJlpt' | 'custom'
    lesson: 0,             // 0 = tất cả bài (cho vocab31 / junbi)
    voiceEngine: 'auto',   // 'auto' (Ưu tiên Neural HD) | 'system' (Offline)
    jpRepeats: 1,          // 1 | 2
    pauseMs: 2000,         // 1000 | 2000 | 3000 | 4000
    speakVi: true,         // Kiểu A mặc định: BẬT đọc nghĩa tiếng Việt
    speakExample: false,   // Đọc câu ví dụ tiếng Nhật (nếu có)
    rate: 0.95,            // 0.75 | 0.85 | 0.95 | 1.1 | 1.25
    shuffle: false,
    loopMode: 'all',       // 'all' | 'one' | 'off'
    wakeLock: true,
    hideMeaningBeforeReveal: false
  };

  function loadCfg() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (!raw) return { ...DEFAULT_CFG };
      return { ...DEFAULT_CFG, ...JSON.parse(raw) };
    } catch (_) {
      return { ...DEFAULT_CFG };
    }
  }

  function saveCfg(cfg) {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  // Audio cache LRU (max 80 entries) cho Neural HD MP3
  const audioCache = new Map();
  const AUDIO_CACHE_MAX = 80;
  let sharedAudio = null;
  let neuralApiBlocked = false;

  function getSharedAudio() {
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.preload = 'auto';
      sharedAudio.playsInline = true;
    }
    return sharedAudio;
  }

  function canUseNeuralApi() {
    if (state.cfg.voiceEngine === 'system') return false;
    if (neuralApiBlocked) return false;
    return /^https?:$/.test(window.location.protocol) && !/^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  }

  function putAudioCache(key, blobUrl) {
    if (audioCache.has(key)) audioCache.delete(key);
    audioCache.set(key, blobUrl);
    if (audioCache.size > AUDIO_CACHE_MAX) {
      const oldestKey = audioCache.keys().next().value;
      const oldUrl = audioCache.get(oldestKey);
      audioCache.delete(oldestKey);
      try { URL.revokeObjectURL(oldUrl); } catch (_) {}
    }
  }

  async function fetchNeuralBlobUrl(text, langShort) {
    const clean = String(text || '').trim().slice(0, 190);
    if (!clean) return null;
    const key = `${langShort}:${clean}`;
    if (audioCache.has(key)) return audioCache.get(key);
    const res = await fetch(`/api/tts?lang=${encodeURIComponent(langShort)}&text=${encodeURIComponent(clean)}`);
    if (!res.ok) throw new Error('TTS HTTP ' + res.status);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('audio')) throw new Error('TTS non-audio');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    putAudioCache(key, url);
    return url;
  }

  const state = {
    cfg: loadCfg(),
    isOpen: false,
    isMinimized: false,
    isPlaying: false,
    playToken: 0,
    phase: 'idle',         // 'idle' | 'jp' | 'pause' | 'vi' | 'example'
    activeEngineLabel: 'Auto',
    items: [],
    order: [],
    idx: 0,
    customItems: null,
    customTitle: '',
    meaningRevealed: true,
    sleepEndAt: 0,
    sleepInterval: null,
    stepTimer: null,
    watchdogTimer: null,
    wakeLockSentinel: null,
    loadingSource: false,
    hasViVoice: true,
    ratedMap: {}
  };

  let modalRoot = null;
  let dockRoot = null;
  let styleInjected = false;

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function kataToHira(s) {
    return String(s || '').replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  }

  function injectStyles() {
    if (styleInjected) return;
    styleInjected = true;
    const css = `
      .pa-overlay {
        position: fixed; inset: 0; z-index: 1200;
        background: rgba(15, 22, 13, 0.72);
        backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
        padding: 12px;
      }
      .pa-modal {
        width: 100%; max-width: 720px; max-height: 92dvh;
        overflow-y: auto; border-radius: 24px;
        background: var(--v35-surface, #F9FAF2);
        color: var(--v35-ink, #1F261A);
        border: 1px solid rgba(68, 94, 39, 0.22);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.32);
        display: flex; flex-direction: column;
      }
      html.dark .pa-modal {
        background: #141E15; color: #F1F5EC;
        border-color: rgba(203, 227, 174, 0.22);
      }
      .pa-stage {
        background: linear-gradient(135deg, #1A2B18 0%, #263E21 55%, #304D28 100%);
        color: #F9FAF2; border-radius: 20px; padding: 20px 18px;
        border: 1px solid rgba(203, 227, 174, 0.22);
        position: relative; overflow: hidden;
      }
      .pa-wave {
        display: inline-flex; align-items: flex-end; gap: 3px; height: 14px;
      }
      .pa-wave span {
        width: 3px; border-radius: 99px; background: #86EFAC;
        animation: paWaveAnim 0.9s ease-in-out infinite;
      }
      .pa-wave span:nth-child(2) { animation-delay: 0.18s; }
      .pa-wave span:nth-child(3) { animation-delay: 0.36s; }
      .pa-wave span:nth-child(4) { animation-delay: 0.54s; }
      @keyframes paWaveAnim {
        0%, 100% { height: 4px; opacity: 0.55; }
        50% { height: 14px; opacity: 1; }
      }
      .pa-dock {
        position: fixed; left: 50%; transform: translateX(-50%);
        bottom: 16px; z-index: 1150;
        width: calc(100% - 24px); max-width: 560px;
        border-radius: 999px;
        background: linear-gradient(135deg, #172416, #284023);
        color: #F9FAF2;
        border: 1px solid rgba(203, 227, 174, 0.35);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.36);
        padding: 8px 12px;
        display: flex; align-items: center; gap: 10px;
      }
      @media (max-width: 767px) {
        .pa-dock { bottom: 76px; border-radius: 18px; padding: 8px 10px; }
        .pa-overlay { padding: 6px; align-items: flex-end; }
        .pa-modal { max-height: 93dvh; border-radius: 22px 22px 14px 14px; }
      }
      .pa-pill {
        border-radius: 999px; padding: 5px 11px; font-size: 12px; font-weight: 800;
        border: 1px solid rgba(68, 94, 39, 0.22);
        background: rgba(238, 241, 220, 0.72); color: #283A18;
        cursor: pointer; transition: all 0.15s ease;
      }
      html.dark .pa-pill {
        background: rgba(255, 255, 255, 0.08); color: #E2ECD8;
        border-color: rgba(203, 227, 174, 0.22);
      }
      .pa-pill.active {
        background: #354B1D; color: #FFFFFF; border-color: #354B1D;
      }
      html.dark .pa-pill.active {
        background: #65A30D; color: #0E170D; border-color: #84CC16;
      }
      .pa-select {
        border-radius: 12px; padding: 7px 10px; font-size: 12.5px; font-weight: 700;
        border: 1px solid rgba(68, 94, 39, 0.25);
        background: #FFFFFF; color: #1F261A;
      }
      html.dark .pa-select {
        background: #1C291E; color: #F1F5EC; border-color: rgba(203, 227, 174, 0.25);
      }
    `;
    const el = document.createElement('style');
    el.id = 'passive-audio-player-css';
    el.textContent = css;
    document.head.appendChild(el);
  }

  // Chuẩn hóa chuỗi tiếng Nhật để phát âm chính xác 100% (chống đọc sai Kanji, chống reading '-' / cụt okurigana)
  function cleanSpeakJp(item) {
    if (!item) return '';
    const jp = String(item.jp || '')
      .replace(/[（(][^）)]*[）)]/g, '')
      .replace(/[【】「」『』・•〜～]/g, '')
      .trim();

    // Nếu là từ Katakana thuần (vd プレッシャー) -> giữ nguyên Katakana để phát âm đúng trọng âm
    if (/^[\u30a0-\u30ffー\s]+$/.test(jp)) return jp;

    let r = String(item.reading || '')
      .replace(/[（(][^）)]*[）)]/g, '')
      .replace(/[・•\s〜～\-－—\.．]/g, '')
      .trim();

    // Kiểm tra reading có bị cụt okurigana không (vd jp = "打ち合わせ" nhưng reading = "うあ")
    if (r && /[\u3040-\u30ff]/.test(r)) {
      const trailingHira = jp.match(/([\u3041-\u3096]+)$/);
      const rHira = kataToHira(r);
      if (!trailingHira || rHira.endsWith(trailingHira[1])) {
        return r;
      }
    }

    // Fallback: tra từ điển âm đọc chuẩn toàn hệ thống
    try {
      if (typeof getFuriganaLookupData === 'function') {
        const lk = getFuriganaLookupData();
        if (lk && lk.map && lk.map.has(jp)) {
          const found = lk.map.get(jp);
          if (found && found !== '-') return found;
        }
      }
    } catch (_) {}

    return jp;
  }

  // Chuẩn hóa nghĩa tiếng Việt để giọng đọc tự nhiên, không đọc thô ký hiệu /, ;, [N], 1. 2.
  function cleanSpeakVi(text) {
    return String(text || '')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\b\d+\.\s*/g, ', ')
      .replace(/[\/;•・|]+/g, ', ')
      .replace(/\s*,\s*,+/g, ', ')
      .replace(/^[\s,]+|[\s,]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanSpeakExample(text) {
    const firstLine = String(text || '').split('\n').map((s) => s.trim()).find(Boolean) || '';
    return firstLine
      .replace(/^[・•①-⑩\s]+/, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/（[^）]*）/g, '')
      .trim();
  }

  function pickSystemVoice(langPrefix) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const target = langPrefix.toLowerCase();
    const matches = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith(target));
    if (!matches.length) return null;
    if (target === 'ja') {
      return (
        matches.find((v) => /kyoko|o-ren|nanami|google|natural|enhanced/i.test(v.name)) ||
        matches[0]
      );
    }
    if (target === 'vi') {
      return (
        matches.find((v) => /linh|hoaimy|google|natural|enhanced/i.test(v.name)) ||
        matches[0]
      );
    }
    return matches[0];
  }

  async function ensureJunbiLoaded() {
    if (window.sec2ClassCache && window.sec2ClassCache.junbi_vocab && Array.isArray(window.sec2ClassCache.junbi_vocab.items)) {
      return window.sec2ClassCache.junbi_vocab.items;
    }
    try {
      state.loadingSource = true;
      renderUI();
      if (!/JLPT\s*N2/i.test(document.title || '')) return;
      const res = await fetch('./data/n2_junbi_vocab.json');
      if (res.ok) {
        const json = await res.json();
        window.sec2ClassCache = window.sec2ClassCache || {};
        window.sec2ClassCache.junbi_vocab = json;
        return Array.isArray(json.items) ? json.items : [];
      }
    } catch (_) {
    } finally {
      state.loadingSource = false;
    }
    return [];
  }

  function normalizeItem(raw, fallbackId, sourceTag) {
    if (!raw) return null;
    const jp = String(raw.jp || raw.word || raw.kanji || '').trim();
    let reading = String(raw.reading || raw.kana || raw.hira || '').trim();
    if (reading === '-' || reading === '－' || reading === '—') reading = '';
    const meaning = String(raw.meaning || raw.vi || '').trim();
    if ((!jp && !reading) || !meaning || meaning === '-') return null;
    const hv = (raw.hv && raw.hv !== '-') ? String(raw.hv).trim() : '';
    return {
      id: raw.id || fallbackId,
      jp: jp || reading,
      reading: reading || jp,
      hv,
      meaning,
      example: String(raw.example || raw.exJp || '').trim(),
      exampleVi: String(raw.exampleVi || raw.exVi || '').trim(),
      sourceTag: sourceTag || ''
    };
  }

  async function buildPlaylist() {
    const src = state.cfg.source;
    const lesson = Number(state.cfg.lesson) || 0;
    const list = [];

    if (src === 'custom' && Array.isArray(state.customItems) && state.customItems.length) {
      state.customItems.forEach((it, i) => {
        const n = normalizeItem(it, `pa_custom_${i}`, state.customTitle || 'Tùy chọn');
        if (n) list.push(n);
      });
    } else if (src === 'vocab31') {
      if (typeof store !== 'undefined' && store.vocab31) {
        const keys = Object.keys(store.vocab31).map(Number).filter((n) => !isNaN(n)).sort((a, b) => a - b);
        const targetKeys = (lesson > 0 && store.vocab31[lesson]) ? [lesson] : keys;
        targetKeys.forEach((b) => {
          (store.vocab31[b] || []).forEach((v, i) => {
            const n = normalizeItem(v, v.id || `v31_${b}_${i}`, `Bài ${b}`);
            if (n) list.push(n);
          });
        });
      } else if (typeof store !== 'undefined' && Array.isArray(store.j3)) {
        // Hỗ trợ BJT (J3 + Mở rộng + Kính ngữ)
        store.j3.forEach((v, i) => { const n = normalizeItem(v, v.id || `bjt_j3_${i}`, 'BJT J3'); if (n) list.push(n); });
        (store.ext || []).forEach((v, i) => { const n = normalizeItem(v, v.id || `bjt_ext_${i}`, 'BJT Mở rộng'); if (n) list.push(n); });
        (store.keigo || []).forEach((v, i) => { const n = normalizeItem({ ...v, jp: v.jp || v.keigo }, v.id || `bjt_kg_${i}`, 'BJT Kính ngữ'); if (n) list.push(n); });
      } else if (typeof store !== 'undefined' && Array.isArray(store.vocab)) {
        store.vocab.forEach((v, i) => { const n = normalizeItem(v, v.id || `v_${i}`, 'Từ vựng'); if (n) list.push(n); });
      }
    } else if (src === 'junbi') {
      const items = await ensureJunbiLoaded();
      items.forEach((v, i) => {
        if (lesson > 0 && Number(v.lesson) !== lesson) return;
        const n = normalizeItem(v, v.id || `jbv_${i}`, `Junbi Bài ${v.lesson || ''}`);
        if (n) list.push(n);
      });
    } else if (src === 'n3') {
      if (typeof getN3ReviewListData === 'function') {
        const n3 = getN3ReviewListData();
        (n3?.vocab || []).forEach((v, i) => {
          const n = normalizeItem(v, v.id || `n3v_${i}`, 'Tổng ôn N3');
          if (n) list.push(n);
        });
        (n3?.kanji || []).forEach((k, i) => {
          const n = normalizeItem(k, k.id || `n3k_${i}`, 'Kanji N3');
          if (n) list.push(n);
        });
      }
    } else if (src === 'due') {
      if (typeof getDueTodayItems === 'function') {
        const due = getDueTodayItems() || [];
        due.forEach((d, i) => {
          const n = normalizeItem(d, d.id || `due_${i}`, d.source || 'Đến hạn FSRS-6');
          if (n) list.push(n);
        });
      }
    } else if (src === 'mistakes') {
      const mObj = (typeof store !== 'undefined' && store.mistakes) ? store.mistakes : {};
      const lk = typeof getFuriganaLookupData === 'function' ? getFuriganaLookupData() : null;
      Object.values(mObj).forEach((m, i) => {
        const jp = String(m.underlineWord || m.jp || m.prompt || '').replace(/^Chọn ý nghĩa đúng của mục:\s*/i, '').replace(/[「」]/g, '').trim();
        if (!jp || jp.length > 26) return;
        const reading = (lk && lk.map && lk.map.get(jp)) || m.reading || '';
        const ans = Array.isArray(m.options) ? (m.options[m.answerIndex] || '') : '';
        const n = normalizeItem({ id: m.id || `mist_${i}`, jp, reading, meaning: ans || m.vocabNote || m.explanation || '' }, `mist_${i}`, 'Sổ câu sai');
        if (n) list.push(n);
      });
    } else if (src === 'tuJlpt') {
      if (typeof store !== 'undefined' && Array.isArray(store.tuJlpt)) {
        store.tuJlpt.forEach((v, i) => {
          const n = normalizeItem(v, v.id || `tu_${i}`, v.group || 'Tủ JLPT');
          if (n) list.push(n);
        });
      }
    }

    state.items = list;
    state.order = list.map((_, i) => i);
    if (state.cfg.shuffle) shuffleOrder();
    state.idx = 0;
    state.meaningRevealed = !state.cfg.hideMeaningBeforeReveal;
  }

  function shuffleOrder() {
    for (let i = state.order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = state.order[i];
      state.order[i] = state.order[j];
      state.order[j] = tmp;
    }
  }

  function currentItem() {
    if (!state.items.length || !state.order.length) return null;
    return state.items[state.order[state.idx]] || null;
  }

  function prefetchNextItem() {
    if (!canUseNeuralApi() || state.order.length < 2) return;
    const nextIdx = (state.idx + 1) % state.order.length;
    const nextIt = state.items[state.order[nextIdx]];
    if (!nextIt) return;
    const jpText = cleanSpeakJp(nextIt);
    if (jpText) fetchNeuralBlobUrl(jpText, 'ja').catch(() => {});
    if (state.cfg.speakVi && nextIt.meaning) {
      const viText = cleanSpeakVi(nextIt.meaning);
      if (viText) fetchNeuralBlobUrl(viText, 'vi').catch(() => {});
    }
  }

  function clearTimers() {
    if (state.stepTimer) {
      clearTimeout(state.stepTimer);
      state.stepTimer = null;
    }
    if (state.watchdogTimer) {
      clearTimeout(state.watchdogTimer);
      state.watchdogTimer = null;
    }
  }

  function stopAudioHardware() {
    if (sharedAudio) {
      try {
        sharedAudio.onended = null;
        sharedAudio.onerror = null;
        sharedAudio.pause();
        sharedAudio.currentTime = 0;
      } catch (_) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  async function requestWakeLock() {
    if (!state.cfg.wakeLock || !('wakeLock' in navigator)) return;
    try {
      if (!state.wakeLockSentinel) {
        state.wakeLockSentinel = await navigator.wakeLock.request('screen');
        state.wakeLockSentinel.addEventListener('release', () => {
          state.wakeLockSentinel = null;
        });
      }
    } catch (_) {}
  }

  function releaseWakeLock() {
    if (state.wakeLockSentinel) {
      try { state.wakeLockSentinel.release(); } catch (_) {}
      state.wakeLockSentinel = null;
    }
  }

  function updateMediaSession(item) {
    if (!('mediaSession' in navigator) || !item) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: item.jp,
        artist: `${item.reading}${item.meaning ? ' • ' + item.meaning : ''}`,
        album: 'JLPT N2 • Nghe Thụ Động Neural HD'
      });
      navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => play());
      navigator.mediaSession.setActionHandler('pause', () => pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => prev());
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
      navigator.mediaSession.setActionHandler('stop', () => pause());
    } catch (_) {}
  }

  // Phát âm bằng giọng hệ thống (fallback khi offline / localhost) kèm Watchdog chống treo iOS
  function speakWithSystemTts(text, langFull, rate, token, onDone) {
    if (!state.isPlaying || token !== state.playToken) return;
    state.activeEngineLabel = 'Giọng máy';
    const clean = String(text || '').trim();
    if (!clean || !('speechSynthesis' in window)) {
      state.stepTimer = setTimeout(() => {
        if (state.isPlaying && token === state.playToken) onDone();
      }, 350);
      return;
    }

    let finished = false;
    const doneOnce = () => {
      if (finished) return;
      finished = true;
      if (state.watchdogTimer) {
        clearTimeout(state.watchdogTimer);
        state.watchdogTimer = null;
      }
      if (state.isPlaying && token === state.playToken) onDone();
    };

    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = langFull;
      u.rate = rate;
      const v = pickSystemVoice(langFull.slice(0, 2));
      if (v) u.voice = v;
      if (langFull.startsWith('vi') && !v) {
        state.hasViVoice = false;
        state.stepTimer = setTimeout(doneOnce, 1400);
        return;
      }
      u.onend = doneOnce;
      u.onerror = doneOnce;

      const estMs = Math.max(4500, Math.min(22000, Math.round((clean.length * 260) / Math.max(0.6, rate)) + 3500));
      state.watchdogTimer = setTimeout(() => {
        if (!finished) {
          try { window.speechSynthesis.cancel(); } catch (_) {}
          doneOnce();
        }
      }, estMs);

      window.speechSynthesis.speak(u);
    } catch (_) {
      state.stepTimer = setTimeout(doneOnce, 500);
    }
  }

  // Phát âm ưu tiên Neural HD (/api/tts?lang=ja|vi), lỗi mạng tự rơi mượt về giọng hệ thống
  async function speakText(text, langFull, rate, token, onDone) {
    if (!state.isPlaying || token !== state.playToken) return;
    const clean = String(text || '').trim();
    if (!clean) {
      state.stepTimer = setTimeout(() => {
        if (state.isPlaying && token === state.playToken) onDone();
      }, 250);
      return;
    }

    if (canUseNeuralApi()) {
      const langShort = langFull.startsWith('vi') ? 'vi' : 'ja';
      try {
        const blobUrl = await fetchNeuralBlobUrl(clean, langShort);
        if (!state.isPlaying || token !== state.playToken) return;
        if (blobUrl) {
          state.activeEngineLabel = 'Neural HD';
          const audio = getSharedAudio();
          let finished = false;
          const finishOnce = () => {
            if (finished) return;
            finished = true;
            if (state.watchdogTimer) {
              clearTimeout(state.watchdogTimer);
              state.watchdogTimer = null;
            }
            audio.onended = null;
            audio.onerror = null;
            if (state.isPlaying && token === state.playToken) onDone();
          };
          audio.onended = finishOnce;
          audio.onerror = () => {
            if (finished) return;
            finished = true;
            if (state.watchdogTimer) { clearTimeout(state.watchdogTimer); state.watchdogTimer = null; }
            speakWithSystemTts(clean, langFull, rate, token, onDone);
          };
          audio.src = blobUrl;
          audio.playbackRate = Math.max(0.6, Math.min(1.5, rate));
          const estMs = Math.max(5000, Math.min(25000, Math.round((clean.length * 280) / Math.max(0.6, rate)) + 4000));
          state.watchdogTimer = setTimeout(finishOnce, estMs);
          await audio.play();
          return;
        }
      } catch (_) {
        if (!state.isPlaying || token !== state.playToken) return;
        // Chỉ đánh dấu blocked nếu lỗi mạng kéo dài, vẫn fallback ngay sang giọng máy
        speakWithSystemTts(clean, langFull, rate, token, onDone);
        return;
      }
    }

    speakWithSystemTts(clean, langFull, rate, token, onDone);
  }

  function runCurrentCard(token) {
    if (!state.isPlaying || token !== state.playToken) return;
    const item = currentItem();
    if (!item) {
      pause();
      return;
    }

    state.meaningRevealed = !state.cfg.hideMeaningBeforeReveal;
    state.phase = 'jp';
    updateMediaSession(item);
    renderUI();
    prefetchNextItem();

    const jpText = cleanSpeakJp(item);
    const repeats = Number(state.cfg.jpRepeats) || 1;
    const rate = Number(state.cfg.rate) || 0.95;

    const afterJp = () => {
      if (!state.isPlaying || token !== state.playToken) return;
      state.phase = 'pause';
      renderUI();
      const pauseMs = Math.max(500, Number(state.cfg.pauseMs) || 2000);
      state.stepTimer = setTimeout(() => {
        if (!state.isPlaying || token !== state.playToken) return;
        state.meaningRevealed = true;
        const doExampleOrNext = () => {
          if (!state.isPlaying || token !== state.playToken) return;
          const ex = state.cfg.speakExample ? cleanSpeakExample(item.example) : '';
          if (ex) {
            state.phase = 'example';
            renderUI();
            speakText(ex, 'ja-JP', Math.max(0.8, rate * 0.95), token, () => {
              scheduleAdvance(token);
            });
          } else {
            scheduleAdvance(token);
          }
        };

        if (state.cfg.speakVi && item.meaning) {
          state.phase = 'vi';
          renderUI();
          speakText(cleanSpeakVi(item.meaning), 'vi-VN', Math.min(1.15, rate + 0.05), token, doExampleOrNext);
        } else {
          renderUI();
          state.stepTimer = setTimeout(doExampleOrNext, 900);
        }
      }, pauseMs);
    };

    const speakJpRound = (roundLeft) => {
      speakText(jpText, 'ja-JP', rate, token, () => {
        if (roundLeft > 1) {
          state.stepTimer = setTimeout(() => speakJpRound(roundLeft - 1), 650);
        } else {
          afterJp();
        }
      });
    };

    speakJpRound(repeats);
  }

  function scheduleAdvance(token) {
    if (!state.isPlaying || token !== state.playToken) return;
    state.stepTimer = setTimeout(() => {
      if (!state.isPlaying || token !== state.playToken) return;
      if (state.cfg.loopMode === 'one') {
        runCurrentCard(token);
        return;
      }
      if (state.idx + 1 < state.order.length) {
        state.idx++;
        runCurrentCard(token);
      } else if (state.cfg.loopMode === 'all') {
        state.idx = 0;
        if (state.cfg.shuffle) shuffleOrder();
        runCurrentCard(token);
      } else {
        pause();
        if (typeof showToast === 'function') showToast('🎧 Đã nghe hết danh sách từ vựng!', 'success');
      }
    }, 850);
  }

  function play() {
    if (!state.items.length) {
      if (typeof showToast === 'function') showToast('Danh sách này chưa có từ nào để phát.', 'info');
      return;
    }
    if (typeof stopJapaneseSpeech === 'function') {
      try { stopJapaneseSpeech(); } catch (_) {}
    }
    clearTimers();
    stopAudioHardware();
    // Mở khóa phần tử Audio ngay trong user gesture để iOS Safari phát liên tục không bị chặn
    try {
      const a = getSharedAudio();
      if (!a.src) {
        a.muted = true;
        a.play().catch(() => {});
        a.pause();
        a.muted = false;
      }
    } catch (_) {}

    state.isPlaying = true;
    state.playToken++;
    requestWakeLock();
    runCurrentCard(state.playToken);
  }

  function pause() {
    state.isPlaying = false;
    state.playToken++;
    state.phase = 'idle';
    clearTimers();
    stopAudioHardware();
    releaseWakeLock();
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = 'paused'; } catch (_) {}
    }
    renderUI();
  }

  function stop() {
    pause();
    clearSleepTimer();
    state.isOpen = false;
    state.isMinimized = false;
    renderUI();
  }

  function next() {
    if (!state.order.length) return;
    state.idx = (state.idx + 1) % state.order.length;
    if (state.isPlaying) {
      play();
    } else {
      state.meaningRevealed = !state.cfg.hideMeaningBeforeReveal;
      renderUI();
    }
  }

  function prev() {
    if (!state.order.length) return;
    state.idx = (state.idx - 1 + state.order.length) % state.order.length;
    if (state.isPlaying) {
      play();
    } else {
      state.meaningRevealed = !state.cfg.hideMeaningBeforeReveal;
      renderUI();
    }
  }

  function setSleepTimer(mins) {
    clearSleepTimer();
    if (!mins || mins <= 0) {
      renderUI();
      return;
    }
    state.sleepEndAt = Date.now() + mins * 60 * 1000;
    state.sleepInterval = setInterval(() => {
      if (Date.now() >= state.sleepEndAt) {
        clearSleepTimer();
        pause();
        if (typeof showToast === 'function') showToast('🌙 Đã hết giờ hẹn tắt Nghe thụ động.', 'info');
      } else if (state.isOpen || state.isMinimized) {
        const lbl = document.getElementById('pa-sleep-countdown');
        if (lbl) lbl.textContent = formatSleepRemaining();
      }
    }, 1000);
    renderUI();
  }

  function clearSleepTimer() {
    state.sleepEndAt = 0;
    if (state.sleepInterval) {
      clearInterval(state.sleepInterval);
      state.sleepInterval = null;
    }
  }

  function formatSleepRemaining() {
    if (!state.sleepEndAt) return '';
    const sec = Math.max(0, Math.ceil((state.sleepEndAt - Date.now()) / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function rateCurrentItem(isGood) {
    const item = currentItem();
    if (!item || !item.id) return;
    if (typeof recordSrsQuizOutcome === 'function') {
      recordSrsQuizOutcome(item.id, isGood);
    }
    if (typeof recordQuizMetric === 'function') {
      try { recordQuizMetric(isGood, 'vocab'); } catch (_) {}
    }
    state.ratedMap[item.id] = isGood ? 'good' : 'again';
    if (typeof showToast === 'function') {
      showToast(isGood ? `✓ Đã ghi nhớ "${item.jp}" vào FSRS-6!` : `↺ Đã đánh dấu ôn lại "${item.jp}" vào FSRS-6.`, isGood ? 'success' : 'info');
    }
    renderUI();
  }

  function phaseLabel() {
    if (!state.isPlaying) return 'Đang tạm dừng';
    if (state.phase === 'jp') return '🔊 Đang đọc tiếng Nhật...';
    if (state.phase === 'pause') return '🧠 Nghỉ để bạn tự nhẩm nghĩa...';
    if (state.phase === 'vi') return '🇻🇳 Đang đọc nghĩa tiếng Việt...';
    if (state.phase === 'example') return '💬 Đang đọc câu ví dụ...';
    return 'Đang phát';
  }

  function renderModal() {
    if (!state.isOpen || state.isMinimized) {
      if (modalRoot) {
        modalRoot.remove();
        modalRoot = null;
      }
      return;
    }
    if (!modalRoot) {
      modalRoot = document.createElement('div');
      modalRoot.id = 'pa-modal-root';
      document.body.appendChild(modalRoot);
    }

    const item = currentItem();
    const total = state.order.length;
    const pos = total ? state.idx + 1 : 0;
    const pct = total ? Math.round((pos / total) * 100) : 0;
    const rated = item ? state.ratedMap[item.id] : null;
    const lessonMax = state.cfg.source === 'vocab31' ? 31 : (state.cfg.source === 'junbi' ? 20 : 0);
    const engineBadge = canUseNeuralApi() ? '✨ Neural HD (Nhật + Việt)' : '🔊 Giọng hệ thống';

    let lessonOptions = '';
    if (lessonMax > 0) {
      lessonOptions = `<option value="0" ${Number(state.cfg.lesson) === 0 ? 'selected' : ''}>Tất cả (${lessonMax} bài)</option>`;
      for (let i = 1; i <= lessonMax; i++) {
        lessonOptions += `<option value="${i}" ${Number(state.cfg.lesson) === i ? 'selected' : ''}>Bài ${i}</option>`;
      }
    }

    modalRoot.innerHTML = `
      <div class="pa-overlay" onclick="if(event.target===this) window.PassiveAudioPlayer.minimize()">
        <div class="pa-modal" role="dialog" aria-modal="true" aria-label="Nghe thụ động Hands-Free">
          <div class="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-[#445E27]/15">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-9 h-9 rounded-2xl bg-[#354B1D] text-white flex items-center justify-center text-base shrink-0">🎧</span>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-sm sm:text-base font-black truncate">Nghe Thụ Động & Shadowing</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200 shrink-0">${engineBadge}</span>
                </div>
                <div class="text-[11px] opacity-75 truncate">Hands-Free • Kiểu A (Nhật → Nghỉ → Việt) • Tải trước 0ms</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" onclick="window.PassiveAudioPlayer.minimize()" class="pa-pill" title="Thu nhỏ xuống góc để vừa nghe vừa học">⬇ Thu nhỏ</button>
              <button type="button" onclick="window.PassiveAudioPlayer.stop()" class="pa-pill !text-rose-600" title="Tắt hẳn">✕</button>
            </div>
          </div>

          <div class="p-4 sm:p-5 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] font-extrabold uppercase opacity-70 mb-1">Kho từ vựng phát</label>
                <select class="pa-select w-full" onchange="window.PassiveAudioPlayer.setSource(this.value)">
                  ${state.customItems ? `<option value="custom" ${state.cfg.source === 'custom' ? 'selected' : ''}>📌 ${escHtml(state.customTitle || 'Danh sách đang xem')} (${state.customItems.length} từ)</option>` : ''}
                  <option value="vocab31" ${state.cfg.source === 'vocab31' ? 'selected' : ''}>📗 Từ vựng 31 bài N2</option>
                  <option value="junbi" ${state.cfg.source === 'junbi' ? 'selected' : ''}>📘 2.1 Junbi Từ vựng (có ví dụ)</option>
                  <option value="due" ${state.cfg.source === 'due' ? 'selected' : ''}>🔔 Thẻ đến hạn FSRS-6 hôm nay</option>
                  <option value="mistakes" ${state.cfg.source === 'mistakes' ? 'selected' : ''}>❗ Sổ tay Câu Hay Sai</option>
                  <option value="n3" ${state.cfg.source === 'n3' ? 'selected' : ''}>📙 1.1 Tổng ôn N3</option>
                  <option value="tuJlpt" ${state.cfg.source === 'tuJlpt' ? 'selected' : ''}>📚 Tủ từ vựng JLPT N2</option>
                </select>
              </div>
              ${lessonMax > 0 ? `
                <div>
                  <label class="block text-[11px] font-extrabold uppercase opacity-70 mb-1">Chọn bài học</label>
                  <select class="pa-select w-full" onchange="window.PassiveAudioPlayer.setLesson(this.value)">
                    ${lessonOptions}
                  </select>
                </div>
              ` : `
                <div class="flex items-end">
                  <div class="w-full rounded-xl px-3 py-2 text-xs font-bold bg-[#EEF1DC]/60 dark:bg-white/5 border border-[#445E27]/15">
                    Tổng danh sách: <b>${total}</b> từ • Tiến độ: <b>${pos}/${total}</b>
                  </div>
                </div>
              `}
            </div>

            <div class="pa-stage space-y-3">
              <div class="flex items-center justify-between gap-2 text-[11px] font-bold text-emerald-200/90">
                <div class="flex items-center gap-2">
                  ${state.isPlaying ? `<span class="pa-wave"><span></span><span></span><span></span><span></span></span>` : `<span>⏸</span>`}
                  <span>${phaseLabel()}</span>
                </div>
                <div class="flex items-center gap-2">
                  ${item && item.sourceTag ? `<span class="px-2 py-0.5 rounded-full bg-white/10 text-amber-200">${escHtml(item.sourceTag)}</span>` : ''}
                  <span>${pos} / ${total}</span>
                </div>
              </div>

              ${state.loadingSource ? `
                <div class="py-10 text-center text-sm font-bold text-emerald-100">Đang tải kho từ vựng...</div>
              ` : item ? `
                <div class="text-center py-2 space-y-2">
                  <div class="text-xs sm:text-sm font-bold text-emerald-200 tracking-wide">${escHtml(item.reading)}${item.hv ? ` • <span class="text-amber-300">${escHtml(item.hv)}</span>` : ''}</div>
                  <div class="text-3xl sm:text-4xl font-black tracking-tight text-white leading-snug break-words">${escHtml(item.jp)}</div>
                  <div class="min-h-[32px] pt-1">
                    ${state.meaningRevealed
                      ? `<div class="text-base sm:text-lg font-extrabold text-amber-200">${escHtml(item.meaning)}</div>`
                      : `<button type="button" onclick="window.PassiveAudioPlayer.revealMeaning()" class="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-emerald-100">👁 Chạm để hiện nghĩa</button>`}
                  </div>
                  ${item.example ? `
                    <div class="mt-2 pt-2 border-t border-white/10 text-left text-xs text-emerald-100/90 space-y-0.5 max-w-xl mx-auto">
                      <div class="font-bold">💬 ${escHtml(cleanSpeakExample(item.example))}</div>
                      ${item.exampleVi ? `<div class="opacity-75">${escHtml(String(item.exampleVi).split('\n')[0])}</div>` : ''}
                    </div>
                  ` : ''}
                </div>
              ` : `
                <div class="py-8 text-center text-sm text-emerald-100/80">
                  Kho này hiện chưa có từ vựng nào. Hãy chọn kho khác ở phía trên!
                </div>
              `}

              <div class="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div class="h-full bg-emerald-400 transition-all duration-300" style="width:${pct}%"></div>
              </div>

              <div class="flex items-center justify-center gap-3 pt-1">
                <button type="button" onclick="window.PassiveAudioPlayer.prev()" class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white font-black text-lg flex items-center justify-center" title="Từ trước">⏮</button>
                <button type="button" onclick="window.PassiveAudioPlayer.togglePlay()" class="px-7 h-12 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#122011] font-black text-sm sm:text-base shadow-lg flex items-center justify-center gap-2">
                  ${state.isPlaying ? '⏸ Tạm dừng' : '▶ Bắt đầu nghe'}
                </button>
                <button type="button" onclick="window.PassiveAudioPlayer.next()" class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white font-black text-lg flex items-center justify-center" title="Từ tiếp theo">⏭</button>
              </div>

              ${item ? `
                <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button type="button" onclick="window.PassiveAudioPlayer.rate(false)" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${rated === 'again' ? 'bg-rose-500 text-white border-rose-400' : 'bg-white/10 hover:bg-rose-500/30 text-rose-200 border-rose-300/30'}">
                    ↺ Khó / Ôn lại (FSRS-6)
                  </button>
                  <button type="button" onclick="window.PassiveAudioPlayer.rate(true)" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${rated === 'good' ? 'bg-emerald-500 text-white border-emerald-300' : 'bg-white/10 hover:bg-emerald-500/30 text-emerald-200 border-emerald-300/30'}">
                    ✓ Đã thuộc từ này (FSRS-6)
                  </button>
                </div>
              ` : ''}
            </div>

            <div class="rounded-2xl p-3.5 bg-[#EEF1DC]/55 dark:bg-white/5 border border-[#445E27]/15 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-black uppercase tracking-wide opacity-80">⚙ Tùy chỉnh chu trình & chất lượng giọng</span>
                <div class="flex flex-wrap items-center gap-1.5">
                  <button type="button" onclick="window.PassiveAudioPlayer.toggleCfg('speakVi')" class="pa-pill ${state.cfg.speakVi ? 'active' : ''}">🇻🇳 Đọc nghĩa Việt: ${state.cfg.speakVi ? 'BẬT' : 'TẮT'}</button>
                  <button type="button" onclick="window.PassiveAudioPlayer.toggleCfg('speakExample')" class="pa-pill ${state.cfg.speakExample ? 'active' : ''}">💬 Đọc ví dụ: ${state.cfg.speakExample ? 'BẬT' : 'TẮT'}</button>
                  <button type="button" onclick="window.PassiveAudioPlayer.toggleCfg('shuffle')" class="pa-pill ${state.cfg.shuffle ? 'active' : ''}">🔀 Trộn: ${state.cfg.shuffle ? 'BẬT' : 'TẮT'}</button>
                  <button type="button" onclick="window.PassiveAudioPlayer.toggleCfg('hideMeaningBeforeReveal')" class="pa-pill ${state.cfg.hideMeaningBeforeReveal ? 'active' : ''}">🙈 Ẩn nghĩa trước: ${state.cfg.hideMeaningBeforeReveal ? 'BẬT' : 'TẮT'}</button>
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div>
                  <div class="text-[10px] font-extrabold uppercase opacity-65 mb-1">Chất lượng giọng</div>
                  <select class="pa-select w-full" onchange="window.PassiveAudioPlayer.setCfg('voiceEngine', this.value)">
                    <option value="auto" ${state.cfg.voiceEngine === 'auto' ? 'selected' : ''}>✨ Neural HD</option>
                    <option value="system" ${state.cfg.voiceEngine === 'system' ? 'selected' : ''}>🔊 Offline máy</option>
                  </select>
                </div>
                <div>
                  <div class="text-[10px] font-extrabold uppercase opacity-65 mb-1">Lặp tiếng Nhật</div>
                  <select class="pa-select w-full" onchange="window.PassiveAudioPlayer.setCfg('jpRepeats', Number(this.value))">
                    <option value="1" ${state.cfg.jpRepeats === 1 ? 'selected' : ''}>1 lần</option>
                    <option value="2" ${state.cfg.jpRepeats === 2 ? 'selected' : ''}>2 lần (Shadow)</option>
                  </select>
                </div>
                <div>
                  <div class="text-[10px] font-extrabold uppercase opacity-65 mb-1">Khoảng nghỉ nhớ</div>
                  <select class="pa-select w-full" onchange="window.PassiveAudioPlayer.setCfg('pauseMs', Number(this.value))">
                    <option value="1000" ${state.cfg.pauseMs === 1000 ? 'selected' : ''}>1 giây</option>
                    <option value="2000" ${state.cfg.pauseMs === 2000 ? 'selected' : ''}>2 giây (Chuẩn)</option>
                    <option value="3000" ${state.cfg.pauseMs === 3000 ? 'selected' : ''}>3 giây</option>
                    <option value="4000" ${state.cfg.pauseMs === 4000 ? 'selected' : ''}>4 giây</option>
                  </select>
                </div>
                <div>
                  <div class="text-[10px] font-extrabold uppercase opacity-65 mb-1">Tốc độ đọc</div>
                  <select class="pa-select w-full" onchange="window.PassiveAudioPlayer.setCfg('rate', Number(this.value))">
                    <option value="0.75" ${state.cfg.rate === 0.75 ? 'selected' : ''}>0.75x</option>
                    <option value="0.85" ${state.cfg.rate === 0.85 ? 'selected' : ''}>0.85x</option>
                    <option value="0.95" ${state.cfg.rate === 0.95 ? 'selected' : ''}>0.95x (Chuẩn)</option>
                    <option value="1.1" ${state.cfg.rate === 1.1 ? 'selected' : ''}>1.1x</option>
                    <option value="1.25" ${state.cfg.rate === 1.25 ? 'selected' : ''}>1.25x</option>
                  </select>
                </div>
                <div>
                  <div class="text-[10px] font-extrabold uppercase opacity-65 mb-1">Chế độ lặp</div>
                  <select class="pa-select w-full" onchange="window.PassiveAudioPlayer.setCfg('loopMode', this.value)">
                    <option value="all" ${state.cfg.loopMode === 'all' ? 'selected' : ''}>🔁 Cả danh sách</option>
                    <option value="one" ${state.cfg.loopMode === 'one' ? 'selected' : ''}>🔂 Lặp 1 từ</option>
                    <option value="off" ${state.cfg.loopMode === 'off' ? 'selected' : ''}>➡ 1 lượt rồi dừng</option>
                  </select>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#445E27]/12">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="text-[11px] font-extrabold opacity-75">🌙 Hẹn giờ tắt:</span>
                  ${[0, 10, 15, 30].map((m) => `
                    <button type="button" onclick="window.PassiveAudioPlayer.setSleep(${m})" class="pa-pill ${(m === 0 && !state.sleepEndAt) ? 'active' : ''}">${m === 0 ? 'Tắt' : m + 'p'}</button>
                  `).join('')}
                  ${state.sleepEndAt ? `<span id="pa-sleep-countdown" class="text-xs font-black text-amber-600 dark:text-amber-300 ml-1">${formatSleepRemaining()}</span>` : ''}
                </div>
                <button type="button" onclick="window.PassiveAudioPlayer.toggleCfg('wakeLock')" class="pa-pill ${state.cfg.wakeLock ? 'active' : ''}">💡 Giữ sáng màn hình: ${state.cfg.wakeLock ? 'BẬT' : 'TẮT'}</button>
              </div>
              ${!canUseNeuralApi() && !state.hasViVoice && state.cfg.speakVi ? `
                <div class="text-[11px] text-amber-700 dark:text-amber-300 font-bold">
                  ℹ️ Ở chế độ offline máy chưa có sẵn giọng Tiếng Việt (vi-VN) — khi chạy online trên web, app sẽ tự động phát giọng Neural HD Tiếng Việt tự nhiên.
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDock() {
    if (!state.isMinimized || !state.items.length) {
      if (dockRoot) {
        dockRoot.remove();
        dockRoot = null;
      }
      return;
    }
    if (!dockRoot) {
      dockRoot = document.createElement('div');
      dockRoot.id = 'pa-dock-root';
      document.body.appendChild(dockRoot);
    }
    const item = currentItem();
    dockRoot.innerHTML = `
      <div class="pa-dock">
        <button type="button" onclick="window.PassiveAudioPlayer.expand()" class="flex items-center gap-2 min-w-0 flex-1 text-left">
          <span class="w-8 h-8 rounded-full bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0 text-sm">🎧</span>
          <div class="min-w-0 flex-1">
            <div class="text-xs sm:text-sm font-black text-white truncate">${escHtml(item ? item.jp : '')} <span class="text-emerald-200 font-bold text-[11px]">${escHtml(item ? item.reading : '')}</span></div>
            <div class="text-[11px] text-amber-200/90 truncate">${escHtml(item ? item.meaning : '')} (${state.idx + 1}/${state.order.length})</div>
          </div>
        </button>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="window.PassiveAudioPlayer.prev()" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-black">⏮</button>
          <button type="button" onclick="window.PassiveAudioPlayer.togglePlay()" class="w-9 h-9 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#122011] text-sm font-black">${state.isPlaying ? '⏸' : '▶'}</button>
          <button type="button" onclick="window.PassiveAudioPlayer.next()" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-black">⏭</button>
          <button type="button" onclick="window.PassiveAudioPlayer.stop()" class="w-7 h-7 rounded-full bg-white/10 hover:bg-rose-500/70 text-white text-xs font-black" title="Tắt">✕</button>
        </div>
      </div>
    `;
  }

  function renderUI() {
    renderModal();
    renderDock();
  }

  async function open(opts = {}) {
    injectStyles();
    if (opts && Array.isArray(opts.customItems) && opts.customItems.length) {
      state.customItems = opts.customItems;
      state.customTitle = opts.title || 'Danh sách đang học';
      state.cfg.source = 'custom';
    } else if (opts && opts.source) {
      state.cfg.source = opts.source;
      if (typeof opts.lesson !== 'undefined') state.cfg.lesson = Number(opts.lesson) || 0;
    }
    state.isOpen = true;
    state.isMinimized = false;
    await buildPlaylist();
    renderUI();
    if (opts && opts.autoPlay) play();
  }

  window.PassiveAudioPlayer = {
    open,
    play,
    pause,
    stop,
    togglePlay() {
      if (state.isPlaying) pause();
      else play();
    },
    next,
    prev,
    minimize() {
      state.isMinimized = true;
      renderUI();
    },
    expand() {
      state.isOpen = true;
      state.isMinimized = false;
      renderUI();
    },
    isPlaying() {
      return !!state.isPlaying;
    },
    async setSource(src) {
      const wasPlaying = state.isPlaying;
      if (wasPlaying) pause();
      state.cfg.source = src;
      state.cfg.lesson = 0;
      saveCfg(state.cfg);
      await buildPlaylist();
      renderUI();
      if (wasPlaying && state.items.length) play();
    },
    async setLesson(val) {
      const wasPlaying = state.isPlaying;
      if (wasPlaying) pause();
      state.cfg.lesson = Number(val) || 0;
      saveCfg(state.cfg);
      await buildPlaylist();
      renderUI();
      if (wasPlaying && state.items.length) play();
    },
    setCfg(key, val) {
      state.cfg[key] = val;
      saveCfg(state.cfg);
      renderUI();
    },
    toggleCfg(key) {
      state.cfg[key] = !state.cfg[key];
      if (key === 'shuffle') {
        state.order = state.items.map((_, i) => i);
        if (state.cfg.shuffle) shuffleOrder();
        state.idx = 0;
      }
      if (key === 'hideMeaningBeforeReveal') {
        state.meaningRevealed = !state.cfg.hideMeaningBeforeReveal;
      }
      if (key === 'wakeLock' && !state.cfg.wakeLock) {
        releaseWakeLock();
      } else if (key === 'wakeLock' && state.cfg.wakeLock && state.isPlaying) {
        requestWakeLock();
      }
      saveCfg(state.cfg);
      renderUI();
    },
    revealMeaning() {
      state.meaningRevealed = true;
      renderUI();
    },
    setSleep(mins) {
      setSleepTimer(Number(mins) || 0);
    },
    rate(isGood) {
      rateCurrentItem(isGood);
    },
    _debugCleanJp: cleanSpeakJp,
    _debugCleanVi: cleanSpeakVi
  };
})();
