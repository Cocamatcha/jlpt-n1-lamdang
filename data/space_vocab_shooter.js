/* ============================================================================
 * PHI THUYỀN BẮN TỪ VỰNG — MƯA TỪ (STAR VOCAB SHOOTER)
 * Inspired by "Mưa Từ" (@kitsumi.app) — Original Space UI for JLPT N2 Lâm Đặng
 * - 60fps starry space canvas, laser beams, energy burst explosions, pink heart +1 HP cards
 * - Dual input: (1) Live Romaji-to-Hiragana / Hiragana / Kanji typing on Desktop,
 *   (2) 4-button Tap Laser mode for iPad & Mobile
 * - Syncs results directly with FSRS-6 & Sổ tay Câu Hay Sai
 * ============================================================================ */
(function () {
  'use strict';

  const HIGH_SCORE_KEY = 'lamdang_space_vocab_best_v1';

  // ---------- LIVE ROMAJI -> HIRAGANA CONVERTER ----------
  const ROMA_TABLE = [
    ['ltsu','っ'],['xtsu','っ'],['kya','きゃ'],['kyu','きゅ'],['kyo','きょ'],['sha','しゃ'],['shu','しゅ'],['sho','しょ'],
    ['cha','ちゃ'],['chu','ちゅ'],['cho','ちょ'],['nya','にゃ'],['nyu','にゅ'],['nyo','にょ'],['hya','ひゃ'],['hyu','ひゅ'],['hyo','ひょ'],
    ['mya','みゃ'],['myu','みゅ'],['myo','みょ'],['rya','りゃ'],['ryu','りゅ'],['ryo','りょ'],['gya','ぎゃ'],['gyu','ぎゅ'],['gyo','ぎょ'],
    ['jya','じゃ'],['jyu','じゅ'],['jyo','じょ'],['bya','びゃ'],['byu','びゅ'],['byo','びょ'],['pya','ぴゃ'],['pyu','ぴゅ'],['pyo','ぴょ'],
    ['shi','し'],['chi','ち'],['tsu','つ'],['fu','ふ'],['ja','じゃ'],['ju','じゅ'],['jo','じょ'],['ji','じ'],['di','ぢ'],['du','づ'],
    ['ka','か'],['ki','き'],['ku','く'],['ke','け'],['ko','こ'],['sa','さ'],['si','し'],['su','す'],['se','せ'],['so','そ'],
    ['ta','た'],['ti','ち'],['tu','つ'],['te','て'],['to','と'],['na','な'],['ni','に'],['nu','ぬ'],['ne','ね'],['no','の'],
    ['ha','は'],['hi','ひ'],['hu','ふ'],['he','へ'],['ho','ほ'],['ma','ま'],['mi','み'],['mu','む'],['me','め'],['mo','も'],
    ['ya','や'],['yu','ゆ'],['yo','よ'],['ra','ら'],['ri','り'],['ru','る'],['re','れ'],['ro','ろ'],['wa','わ'],['wo','を'],
    ['ga','が'],['gi','ぎ'],['gu','ぐ'],['ge','げ'],['go','ご'],['za','ざ'],['zi','じ'],['zu','ず'],['ze','ぜ'],['zo','ぞ'],
    ['da','だ'],['de','で'],['do','ど'],['ba','ば'],['bi','び'],['bu','ぶ'],['be','べ'],['bo','ぼ'],
    ['pa','ぱ'],['pi','ぴ'],['pu','ぷ'],['pe','ぺ'],['po','ぽ'],['nn','ん'],['n\'','ん'],
    ['a','あ'],['i','い'],['u','う'],['e','え'],['o','お'],['-','ー']
  ];

  function romajiToHiragana(raw) {
    let s = String(raw || '').toLowerCase();
    // Convert katakana to hiragana for unified matching
    s = s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    let out = '';
    let i = 0;
    while (i < s.length) {
      // Double consonant -> っ (except n)
      if (i + 1 < s.length && s[i] === s[i + 1] && /[bcdfghjklmpqrstvwxyz]/.test(s[i])) {
        out += 'っ';
        i += 1;
        continue;
      }
      // Single n before non-vowel consonant -> ん
      if (s[i] === 'n' && i + 1 < s.length && !/[aiueoyn']/.test(s[i + 1]) && /[a-z]/.test(s[i + 1])) {
        out += 'ん';
        i += 1;
        continue;
      }
      let matched = false;
      for (let k = 0; k < ROMA_TABLE.length; k++) {
        const [rom, hira] = ROMA_TABLE[k];
        if (s.startsWith(rom, i)) {
          out += hira;
          i += rom.length;
          matched = true;
          break;
        }
      }
      if (!matched) {
        out += s[i];
        i += 1;
      }
    }
    return out;
  }

  function kataToHira(s) {
    return String(s || '').replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  }

  // ---------- WEB AUDIO LASER & EXPLOSION SFX ----------
  let actx = null;
  function playSfx(type) {
    if (!cfg.sfx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      const now = actx.currentTime;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      if (type === 'laser') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.08);
        g.gain.setValueAtTime(0.055, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(g); g.connect(actx.destination);
        osc.start(now); osc.stop(now + 0.09);
      } else if (type === 'boom') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
        g.gain.setValueAtTime(0.07, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(g); g.connect(actx.destination);
        osc.start(now); osc.stop(now + 0.16);
      } else if (type === 'miss') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
        osc.connect(g); g.connect(actx.destination);
        osc.start(now); osc.stop(now + 0.24);
      } else if (type === 'heal') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        g.gain.setValueAtTime(0.065, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g); g.connect(actx.destination);
        osc.start(now); osc.stop(now + 0.23);
      }
    } catch (_) {}
  }

  // ---------- CONFIG & GAME STATE ----------
  const cfg = {
    source: 'vocab31',
    lesson: 'ALL',
    alphaChar: 'ALL',
    inputMode: (typeof window !== 'undefined' && window.innerWidth < 768) ? 'tap' : 'type', // 'type' | 'tap'
    hintChars: 2,  // 2, 1, or 0
    speed: 'normal', // 'slow' | 'normal' | 'fast'
    sfx: true,
    speakHit: true
  };
  const ALPHA_CHOICES = ['ALL','あ','い','う','え','お','か','き','く','け','こ','さ','し','す','せ','そ','た','ち','つ','て','と','な','に','ぬ','ね','の','は','ひ','ふ','へ','ほ','ま','み','む','め','も','や','ゆ','よ','ら','り','る','れ','ろ','わ'];

  let screen = 'lobby'; // 'lobby' | 'play' | 'gameover'
  let pool = [];
  let deckQueue = [];
  let activeCards = [];
  let lasers = [];
  let bursts = [];
  let popups = [];
  let stars = [];
  let rafId = null;
  let lastFrameAt = 0;
  let lastSpawnAt = 0;
  let shipAngle = -Math.PI / 2;
  let typedBuffer = '';
  let targetCardId = null;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let hp = 5;
  let destroyedCount = 0;
  let missedList = [];
  let tapChoices = [];
  let nextCardUid = 1;
  let shieldFlash = 0;

  function loadBest() {
    try { return JSON.parse(localStorage.getItem(HIGH_SCORE_KEY) || '{"score":0,"combo":0}'); } catch (_) { return { score: 0, combo: 0 }; }
  }
  function saveBest(sc, cb) {
    const prev = loadBest();
    const next = { score: Math.max(prev.score || 0, sc), combo: Math.max(prev.combo || 0, cb) };
    try { localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  function buildVocabPool() {
    const out = [];
    const push = (it) => {
      const jp = String(it.jp || '').trim();
      const rawRead = String(it.reading || it.jp || '').trim();
      const cleanRead = kataToHira(rawRead.replace(/[\s・\(\)（）〜～]/g, ''));
      const meaning = String(it.meaning || '').trim();
      if (!jp || !meaning || !cleanRead || !/^[\u3040-\u309fー]+$/.test(cleanRead)) return;
      if (cleanRead.length > 10) return;
      out.push({ id: it.id || `sv_${out.length}`, jp, reading: cleanRead, meaning, hv: it.hv || '' });
    };

    if (cfg.source === 'vocab31' && typeof store !== 'undefined' && store.vocab31) {
      const keys = cfg.lesson === 'ALL' ? Object.keys(store.vocab31) : [cfg.lesson];
      keys.forEach((k) => (store.vocab31[k] || []).forEach(push));
    } else if (cfg.source === 'n3rev' && typeof getN3ReviewListData === 'function') {
      const n3 = getN3ReviewListData();
      (n3?.vocab || []).forEach(push);
      (n3?.kanji || []).forEach(push);
    } else if (cfg.source === 'junbi_vocab' && window.sec2ClassCache && window.sec2ClassCache.junbi_vocab) {
      (window.sec2ClassCache.junbi_vocab.items || []).forEach(push);
    } else if (cfg.source === 'tuJlpt' && typeof store !== 'undefined' && Array.isArray(store.tuJlpt)) {
      store.tuJlpt.forEach(push);
    } else if (cfg.source === 'alphabet_vocab') {
      const all = [];
      if (typeof store !== 'undefined' && store.vocab31) Object.values(store.vocab31).forEach((arr) => (arr || []).forEach((v) => all.push(v)));
      if (typeof getN3ReviewListData === 'function') {
        const n3 = getN3ReviewListData();
        (n3?.vocab || []).forEach((v) => all.push(v));
      }
      if (window.sec2ClassCache && window.sec2ClassCache.junbi_vocab) (window.sec2ClassCache.junbi_vocab.items || []).forEach((v) => all.push(v));
      if (typeof store !== 'undefined' && Array.isArray(store.tuJlpt)) store.tuJlpt.forEach((v) => all.push(v));
      const seen = new Set();
      all.forEach((it) => {
        const key = `${it.jp}|${it.reading}`;
        if (seen.has(key)) return;
        seen.add(key);
        const firstH = kataToHira(String(it.reading || it.jp || '').replace(/^[\s〜～・]+/, '')).charAt(0);
        if (cfg.alphaChar === 'ALL' || firstH === cfg.alphaChar) push(it);
      });
    } else if (cfg.source === 'mistakes' && typeof store !== 'undefined' && store.mistakes) {
      const furiMap = (typeof getFuriganaLookupData === 'function' && getFuriganaLookupData()?.map) || null;
      Object.values(store.mistakes).forEach((m) => {
        const w = String(m.underlineWord || (typeof getMistakeSpeakText === 'function' ? getMistakeSpeakText(m) : '') || '').trim();
        if (!w || w.length > 10) return;
        const rd = String(m.reading || (furiMap && furiMap.get(w)) || (/^[\u3040-\u30ffー]+$/.test(w) ? w : '')).trim();
        const mean = (m.options && m.options[m.answerIndex]) ? String(m.options[m.answerIndex]) : (m.explanation || '');
        if (rd && mean) push({ id: m.id || m.key, jp: w, reading: rd, meaning: mean });
      });
    }
    return out;
  }

  function stopLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function getSpeedPxPerSec() {
    if (cfg.speed === 'slow') return 26;
    if (cfg.speed === 'fast') return 56;
    return 39;
  }

  function getSpawnIntervalMs() {
    if (cfg.speed === 'slow') return 3600;
    if (cfg.speed === 'fast') return 2100;
    return 2800;
  }

  function spawnWordCard(canvasW) {
    if (!deckQueue.length) {
      deckQueue = [...pool].sort(() => Math.random() - 0.5);
    }
    const item = deckQueue.pop();
    if (!item) return;
    const cardW = Math.min(240, Math.max(175, canvasW * 0.27));
    const margin = 16;
    // Pick X that doesn't heavily overlap top cards
    let x = margin + Math.random() * Math.max(20, canvasW - cardW - margin * 2);
    for (let tries = 0; tries < 5; tries++) {
      const cand = margin + Math.random() * Math.max(20, canvasW - cardW - margin * 2);
      const clash = activeCards.some((c) => c.y < 110 && Math.abs(c.x - cand) < cardW * 0.85);
      if (!clash) { x = cand; break; }
    }
    const isHeart = hp < 5 && Math.random() < 0.14;
    activeCards.push({
      uid: nextCardUid++,
      item,
      x,
      y: -58,
      w: cardW,
      h: 64,
      matchedLen: 0,
      isHeart
    });
    if (!targetCardId && activeCards.length) {
      targetCardId = activeCards[0].uid;
      refreshTapChoices();
    }
  }

  function getPrimaryTargetCard() {
    if (!activeCards.length) return null;
    const found = activeCards.find((c) => c.uid === targetCardId);
    if (found) return found;
    // Target lowest (most urgent) card
    const lowest = [...activeCards].sort((a, b) => b.y - a.y)[0];
    targetCardId = lowest.uid;
    return lowest;
  }

  function refreshTapChoices() {
    const box = document.getElementById('svs-tap-bar');
    if (!box || cfg.inputMode !== 'tap') return;
    const target = getPrimaryTargetCard();
    if (!target) {
      box.innerHTML = `<div class="text-center text-xs text-sky-200/70 py-2">Đang quét mục tiêu từ vựng...</div>`;
      return;
    }
    const correct = target.item;
    const others = [];
    let guard = 0;
    while (others.length < 3 && guard < 80 && pool.length > 1) {
      guard++;
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (cand && cand.reading !== correct.reading && !others.some((o) => o.reading === cand.reading)) {
        others.push(cand);
      }
    }
    tapChoices = [correct, ...others].sort(() => Math.random() - 0.5);
    box.innerHTML = `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${tapChoices.map((c) => `
          <button type="button" onclick="SpaceVocabShooter.onTapChoice(${jsSingleQuote(c.reading)})" class="px-3 py-2.5 rounded-xl bg-slate-800/90 hover:bg-cyan-500/25 border border-cyan-400/35 text-white text-sm font-extrabold jp-font transition active:scale-95">
            ${escapeHtml(c.reading)}
          </button>
        `).join('')}
      </div>
    `;
  }

  function fireLaserAt(card, shipX, shipY, color) {
    const tx = card.x + card.w / 2;
    const ty = card.y + card.h / 2;
    shipAngle = Math.atan2(ty - shipY, tx - shipX);
    lasers.push({ x1: shipX, y1: shipY - 12, x2: tx, y2: ty, life: 1, color: color || '#38BDF8' });
    playSfx('laser');
  }

  function destroyCard(card, canvasW, canvasH) {
    const cx = card.x + card.w / 2;
    const cy = card.y + card.h / 2;
    fireLaserAt(card, canvasW / 2, canvasH - 46, '#34D399');
    playSfx(card.isHeart ? 'heal' : 'boom');

    // Energy ring + particles (capped for guaranteed 60fps on mobile/iPad)
    if (bursts.length < 75) {
      bursts.push({ x: cx, y: cy, r: 8, maxR: 56, life: 1, color: card.isHeart ? '#FB7185' : '#34D399' });
      for (let k = 0; k < 12; k++) {
        const a = (Math.PI * 2 * k) / 12 + Math.random() * 0.3;
        const spd = 1.8 + Math.random() * 3.0;
        bursts.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 2.4, life: 1, isDot: true, color: k % 2 ? '#FACC15' : '#38BDF8' });
      }
    }

    const label = card.item.jp !== card.item.reading ? `${card.item.jp}・${card.item.reading}` : card.item.reading;
    popups.push({ x: cx, y: cy, text: label, color: '#6EE7B7', life: 1.4 });

    if (card.isHeart && hp < 5) hp += 1;
    combo += 1;
    if (combo > maxCombo) maxCombo = combo;
    destroyedCount += 1;
    score += 100 + Math.min(combo, 20) * 15;

    if (typeof recordSrsQuizOutcome === 'function' && card.item.id) {
      recordSrsQuizOutcome(card.item.id, true);
    }
    if (typeof recordQuizMetric === 'function') {
      recordQuizMetric(1, 1, 'Phi thuyền bắn từ vựng');
    }
    if (cfg.speakHit && typeof speakJapanese === 'function') {
      speakJapanese(card.item.reading);
    }

    activeCards = activeCards.filter((c) => c.uid !== card.uid);
    typedBuffer = '';
    const inp = document.getElementById('svs-type-input');
    if (inp) inp.value = '';
    targetCardId = null;
    updateHudDom();
    refreshTapChoices();
  }

  function handleMissedCard(card, canvasH) {
    const cx = card.x + card.w / 2;
    const label = card.item.jp !== card.item.reading ? `${card.item.jp}・${card.item.reading}` : card.item.reading;
    popups.push({ x: cx, y: canvasH - 64, text: label, color: '#FDA4AF', life: 1.8 });
    playSfx('miss');
    shieldFlash = 1;
    combo = 0;
    hp = Math.max(0, hp - 1);
    missedList.push(card.item);

    if (typeof recordSrsQuizOutcome === 'function' && card.item.id) {
      recordSrsQuizOutcome(card.item.id, false);
    }
    if (typeof recordQuizMetric === 'function') {
      recordQuizMetric(1, 0, 'Phi thuyền bắn từ vựng');
    }
    if (typeof recordMistake === 'function' && typeof itemToQuestion === 'function') {
      try { recordMistake(itemToQuestion(card.item, pool, 'meaning'), 'Phi thuyền bắn từ vựng', 'sec12'); } catch (_) {}
    }

    activeCards = activeCards.filter((c) => c.uid !== card.uid);
    if (targetCardId === card.uid) {
      targetCardId = null;
      typedBuffer = '';
      const inp = document.getElementById('svs-type-input');
      if (inp) inp.value = '';
    }
    updateHudDom();
    refreshTapChoices();

    if (hp <= 0) {
      stopLoop();
      saveBest(score, maxCombo);
      screen = 'gameover';
      render();
    }
  }

  function updateHudDom() {
    const scEl = document.getElementById('svs-hud-score');
    const cbEl = document.getElementById('svs-hud-combo');
    const hpEl = document.getElementById('svs-hud-hp');
    const hitEl = document.getElementById('svs-hud-hits');
    if (scEl) scEl.textContent = score.toLocaleString('vi-VN');
    if (cbEl) cbEl.textContent = `x${combo}`;
    if (hitEl) hitEl.textContent = String(destroyedCount);
    if (hpEl) hpEl.textContent = '❤️'.repeat(hp) + '🖤'.repeat(Math.max(0, 5 - hp));
  }

  function startCanvasLoop() {
    const canvas = document.getElementById('svs-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 600, H = 420;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width));
      H = Math.max(380, Math.round(rect.height));
      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
      }
    };
    syncSize();
    if (!canvas._svsClickBound) {
      canvas._svsClickBound = true;
      canvas.addEventListener('pointerdown', (e) => {
        const r = canvas.getBoundingClientRect();
        const mx = e.clientX - r.left, my = e.clientY - r.top;
        const hit = activeCards.find((c) => mx >= c.x && mx <= c.x + c.w && my >= c.y && my <= c.y + c.h);
        if (hit) {
          targetCardId = hit.uid;
          refreshTapChoices();
        }
        if (cfg.inputMode === 'type') document.getElementById('svs-type-input')?.focus();
      });
    }

    stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.7 + Math.random() * 1.5,
      vy: 14 + Math.random() * 28,
      a: 0.25 + Math.random() * 0.65
    }));

    lastFrameAt = performance.now();
    lastSpawnAt = lastFrameAt - 2200;

    const tick = (now) => {
      if (screen !== 'play') { rafId = null; return; }
      syncSize();
      const dt = Math.min(0.05, (now - lastFrameAt) / 1000);
      lastFrameAt = now;

      // Spawn new falling word
      const maxSimultaneous = cfg.inputMode === 'tap' ? 3 : 5;
      if ((activeCards.length === 0 || now - lastSpawnAt >= getSpawnIntervalMs()) && activeCards.length < maxSimultaneous) {
        spawnWordCard(W);
        lastSpawnAt = now;
      }

      // Update cards
      const speed = getSpeedPxPerSec() + Math.min(26, destroyedCount * 0.65);
      const horizonY = H - 56;
      for (let i = activeCards.length - 1; i >= 0; i--) {
        const c = activeCards[i];
        c.y += speed * dt;
        if (c.y + c.h >= horizonY) {
          handleMissedCard(c, H);
          if (screen !== 'play') return;
        }
      }

      // Draw space background
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#09111E');
      bg.addColorStop(0.65, '#0F1F2E');
      bg.addColorStop(1, '#132A24');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Stars
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        st.y += st.vy * dt;
        if (st.y > H) { st.y = -4; st.x = Math.random() * W; }
        ctx.fillStyle = `rgba(186, 230, 253, ${st.a})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Horizon shield line
      if (shieldFlash > 0) shieldFlash = Math.max(0, shieldFlash - dt * 2.5);
      ctx.strokeStyle = shieldFlash > 0 ? `rgba(251, 113, 133, ${0.5 + shieldFlash * 0.5})` : 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(W, horizonY);
      ctx.stroke();

      // Lasers
      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        l.life -= dt * 5.2;
        if (l.life <= 0) { lasers.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = l.life;
        ctx.strokeStyle = l.color;
        ctx.lineWidth = 3.5;
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Falling word cards
      const primary = getPrimaryTargetCard();
      for (let i = 0; i < activeCards.length; i++) {
        const c = activeCards[i];
        const isTarget = primary && primary.uid === c.uid;
        ctx.save();
        ctx.fillStyle = isTarget ? 'rgba(15, 36, 56, 0.94)' : 'rgba(13, 27, 46, 0.86)';
        ctx.strokeStyle = isTarget ? '#38BDF8' : (c.isHeart ? '#FB7185' : 'rgba(148, 163, 184, 0.35)');
        ctx.lineWidth = isTarget ? 2.2 : 1.2;
        if (isTarget) { ctx.shadowColor = 'rgba(56, 189, 248, 0.45)'; ctx.shadowBlur = 12; }
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(c.x, c.y, c.w, c.h, 12);
        } else {
          ctx.rect(c.x, c.y, c.w, c.h);
        }
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        if (c.isHeart) {
          ctx.font = '13px sans-serif';
          ctx.fillText('💖', c.x + c.w - 22, c.y + 15);
        }

        // Vietnamese meaning
        ctx.fillStyle = '#F1F5F9';
        ctx.font = '700 12.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = 'center';
        const meanShort = c.item.meaning.length > 26 ? c.item.meaning.slice(0, 25) + '…' : c.item.meaning;
        ctx.fillText(meanShort, c.x + c.w / 2, c.y + 24);

        // Hiragana hint + matched progress
        const rd = c.item.reading;
        const hintN = Math.min(cfg.hintChars, Math.max(0, rd.length - 1));
        const chars = Array.from(rd);
        const displayArr = chars.map((ch, idx) => {
          if (idx < c.matchedLen) return { ch, state: 'hit' };
          if (idx < hintN) return { ch, state: 'hint' };
          return { ch: '＿', state: 'blank' };
        });
        ctx.font = '800 15px "Noto Sans JP", sans-serif';
        const totalTxt = displayArr.map((d) => d.ch).join(' ');
        const startX = c.x + c.w / 2 - ctx.measureText(totalTxt).width / 2;
        let curX = startX;
        ctx.textAlign = 'left';
        displayArr.forEach((d) => {
          ctx.fillStyle = d.state === 'hit' ? '#34D399' : (d.state === 'hint' ? '#BAE6FD' : 'rgba(148, 163, 184, 0.55)');
          ctx.fillText(d.ch, curX, c.y + 49);
          curX += ctx.measureText(d.ch + ' ').width;
        });
        ctx.restore();
      }

      // Explosions / bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life -= dt * 2.4;
        if (b.life <= 0) { bursts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        if (b.isDot) {
          b.x += b.vx; b.y += b.vy;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
          ctx.fill();
        } else {
          b.r += (b.maxR - b.r) * 0.16;
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating answer popups (Kanji · Hiragana)
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.life -= dt;
        p.y -= 18 * dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life);
        ctx.font = '800 15px "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = p.color;
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 6;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      // Draw Spaceship at bottom-center
      const sx = W / 2, sy = H - 28;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(shipAngle + Math.PI / 2);
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(13, 12);
      ctx.lineTo(0, 6);
      ctx.lineTo(-13, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function render() {
    const container = document.getElementById('app-viewport');
    if (!container) return;
    const best = loadBest();

    if (screen === 'lobby') {
      const lessonOpts = cfg.source === 'vocab31'
        ? `<select onchange="SpaceVocabShooter.setLesson(this.value)" class="w-full px-3 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-extrabold text-[#1F261A]"><option value="ALL" ${cfg.lesson === 'ALL' ? 'selected' : ''}>Tất cả 31 bài</option>${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${cfg.lesson === String(i + 1) ? 'selected' : ''}>Bài ${i + 1}</option>`).join('')}</select>`
        : (cfg.source === 'alphabet_vocab'
          ? `<select onchange="SpaceVocabShooter.setAlphaChar(this.value)" class="w-full px-3 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-extrabold text-[#1F261A]">${ALPHA_CHOICES.map((ch) => `<option value="${ch}" ${cfg.alphaChar === ch ? 'selected' : ''}>${ch === 'ALL' ? 'Tất cả chữ cái (Gojūon)' : `Chữ cái 「${ch}」`}</option>`).join('')}</select>`
          : '');

      container.innerHTML = `
        <div class="space-y-4">
          <div class="bento-card p-6 bg-gradient-to-br from-[#0F1F2E] via-[#132A24] to-[#1D3520] text-white border border-emerald-400/25 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <button type="button" onclick="navigateTo('arena')" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold bg-white/10 hover:bg-white/20 text-white border border-white/20">← Về Đấu trường Học tập</button>
              <span class="px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/35 text-xs font-black">🏆 Kỷ lục: ${best.score.toLocaleString('vi-VN')} điểm • Combo x${best.combo}</span>
            </div>

            <div class="space-y-2 max-w-2xl">
              <span class="px-2.5 py-1 rounded-full bg-cyan-400/20 text-cyan-200 text-[11px] font-black uppercase">🚀 GAME 2 • MƯA TỪ VŨ TRỤ</span>
              <h1 class="text-2xl sm:text-3xl font-black tracking-tight">Phi Thuyền Bắn Từ Vựng (Mưa Từ)</h1>
              <p class="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                Đọc nghĩa tiếng Việt đang rơi từ vũ trụ, gõ cách đọc tiếng Nhật (<b>hỗ trợ gõ Romaji tự đổi Hiragana</b>) hoặc chạm nhanh 4 nút để bắn tia laser phá hủy mục tiêu trước khi chạm đường chân trời!
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div class="p-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-1.5">
                <div class="text-[11px] font-extrabold text-cyan-200">1. Chọn kho từ vựng</div>
                <select onchange="SpaceVocabShooter.setSource(this.value)" class="w-full px-3 py-2 rounded-xl bg-white text-xs font-extrabold text-[#1F261A]">
                  <option value="vocab31" ${cfg.source === 'vocab31' ? 'selected' : ''}>Từ vựng N2 (31 bài)</option>
                  <option value="n3rev" ${cfg.source === 'n3rev' ? 'selected' : ''}>1.1 Tổng ôn N3 (225 mục Kanji + Từ vựng)</option>
                  <option value="junbi_vocab" ${cfg.source === 'junbi_vocab' ? 'selected' : ''}>2.1 Junbi Từ vựng</option>
                  <option value="tuJlpt" ${cfg.source === 'tuJlpt' ? 'selected' : ''}>4.2 Tủ JLPT Từ loại</option>
                  <option value="alphabet_vocab" ${cfg.source === 'alphabet_vocab' ? 'selected' : ''}>2.10 Bảng chữ cái (Gojūon)</option>
                  <option value="mistakes" ${cfg.source === 'mistakes' ? 'selected' : ''}>4.4 Sổ tay Câu Hay Sai</option>
                </select>
                ${lessonOpts}
              </div>

              <div class="p-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-1.5">
                <div class="text-[11px] font-extrabold text-cyan-200">2. Kiểu điều khiển</div>
                <select onchange="SpaceVocabShooter.setInputMode(this.value)" class="w-full px-3 py-2 rounded-xl bg-white text-xs font-extrabold text-[#1F261A]">
                  <option value="type" ${cfg.inputMode === 'type' ? 'selected' : ''}>⌨️ Gõ bắn (Romaji / Hiragana)</option>
                  <option value="tap" ${cfg.inputMode === 'tap' ? 'selected' : ''}>📱 Chạm chọn 4 đáp án (iPad/Đt)</option>
                </select>
              </div>

              <div class="p-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-1.5">
                <div class="text-[11px] font-extrabold text-cyan-200">3. Gợi ý chữ đầu</div>
                <select onchange="SpaceVocabShooter.setHint(this.value)" class="w-full px-3 py-2 rounded-xl bg-white text-xs font-extrabold text-[#1F261A]">
                  <option value="2" ${cfg.hintChars === 2 ? 'selected' : ''}>Gợi ý 2 chữ đầu (Dễ nhớ)</option>
                  <option value="1" ${cfg.hintChars === 1 ? 'selected' : ''}>Gợi ý 1 chữ đầu (Chuẩn)</option>
                  <option value="0" ${cfg.hintChars === 0 ? 'selected' : ''}>Ẩn toàn bộ gợi ý (Cao thủ)</option>
                </select>
              </div>

              <div class="p-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-1.5">
                <div class="text-[11px] font-extrabold text-cyan-200">4. Tốc độ rơi</div>
                <select onchange="SpaceVocabShooter.setSpeed(this.value)" class="w-full px-3 py-2 rounded-xl bg-white text-xs font-extrabold text-[#1F261A]">
                  <option value="slow" ${cfg.speed === 'slow' ? 'selected' : ''}>Chậm (Thư giãn)</option>
                  <option value="normal" ${cfg.speed === 'normal' ? 'selected' : ''}>Vừa (Chuẩn)</option>
                  <option value="fast" ${cfg.speed === 'fast' ? 'selected' : ''}>Nhanh (Tốc chiến)</option>
                </select>
              </div>
            </div>

            <div class="pt-1 flex flex-wrap items-center gap-3">
              <button type="button" onclick="SpaceVocabShooter.start()" class="pill-btn px-7 py-3 text-sm font-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-[#0B1914] shadow-lg">
                🚀 Phóng Phi Thuyền — Bắt đầu chơi!
              </button>
              <span class="text-xs text-emerald-100/75">Bắn trúng tự cộng FSRS-6 • Bỏ lỡ tự ghi Sổ câu sai • 💖 Tim hồng hồi +1 HP</span>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (screen === 'gameover') {
      container.innerHTML = `
        <div class="bento-card p-6 sm:p-8 space-y-5 text-center">
          <div class="text-4xl">🚀</div>
          <h2 class="text-2xl font-black text-[#1F261A]">Kết thúc chuyến bay!</h2>
          <div class="grid grid-cols-3 gap-3 max-w-lg mx-auto">
            <div class="p-3.5 rounded-2xl bg-[#EEF1DC]"><div class="text-[11px] font-bold text-[#525E48]">Điểm số</div><div class="text-xl font-black text-[#1F261A]">${score.toLocaleString('vi-VN')}</div></div>
            <div class="p-3.5 rounded-2xl bg-emerald-50"><div class="text-[11px] font-bold text-emerald-800">Đã bắn trúng</div><div class="text-xl font-black text-emerald-700">${destroyedCount} từ</div></div>
            <div class="p-3.5 rounded-2xl bg-amber-50"><div class="text-[11px] font-bold text-amber-800">Combo cao nhất</div><div class="text-xl font-black text-amber-700">x${maxCombo}</div></div>
          </div>
          ${missedList.length ? `
            <div class="max-w-xl mx-auto text-left p-4 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-2">
              <div class="text-xs font-extrabold text-rose-800">Các từ bỏ lỡ (đã tự lưu vào Sổ tay Câu Hay Sai &amp; FSRS-6):</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                ${missedList.slice(0, 10).map((m) => `<div class="p-2 rounded-xl bg-white border border-rose-200 flex items-center justify-between gap-2"><span><b class="jp-font">${escapeHtml(m.jp)}</b> (${escapeHtml(m.reading)}) — ${escapeHtml(m.meaning)}</span><button type="button" onclick="if(typeof speakJapanese==='function') speakJapanese(${jsSingleQuote(m.reading)})" class="shrink-0">🔊</button></div>`).join('')}
              </div>
            </div>
          ` : ''}
          <div class="flex flex-wrap justify-center gap-2 pt-2">
            <button type="button" onclick="SpaceVocabShooter.start()" class="pill-btn px-6 py-2.5 text-xs font-extrabold forest-pill-btn">🔄 Chơi lại ngay</button>
            <button type="button" onclick="SpaceVocabShooter.backToLobby()" class="pill-btn px-5 py-2.5 text-xs font-extrabold bg-white border border-[#445E27]/25 text-[#1F261A]">⚙️ Đổi kho từ / Cài đặt</button>
            <button type="button" onclick="navigateTo('arena')" class="pill-btn px-5 py-2.5 text-xs font-extrabold bg-white border border-[#445E27]/25 text-[#1F261A]">← Về Đấu trường</button>
          </div>
        </div>
      `;
      return;
    }

    // Active gameplay screen
    container.innerHTML = `
      <div class="space-y-3">
        <!-- HUD Bar -->
        <div class="p-3 rounded-2xl bg-[#0D1B2A] text-white border border-cyan-400/25 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-3">
            <button type="button" onclick="SpaceVocabShooter.backToLobby()" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-bold">✕ Dừng</button>
            <span id="svs-hud-hp" class="text-sm tracking-wider">${'❤️'.repeat(hp)}${'🖤'.repeat(Math.max(0, 5 - hp))}</span>
          </div>
          <div class="flex items-center gap-3 font-extrabold">
            <button type="button" onclick="SpaceVocabShooter.toggleSfx()" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px]" title="Bật/Tắt âm thanh">${cfg.sfx ? '🔊' : '🔇'}</button>
            <span>Điểm: <b id="svs-hud-score" class="text-amber-300">${score}</b></span>
            <span>Combo: <b id="svs-hud-combo" class="text-cyan-300">x${combo}</b></span>
            <span>Bắn trúng: <b id="svs-hud-hits" class="text-emerald-300">${destroyedCount}</b></span>
          </div>
        </div>

        <!-- Space Battlefield Canvas -->
        <div class="relative rounded-3xl overflow-hidden border-2 border-cyan-400/30 shadow-xl bg-[#09111E]">
          <canvas id="svs-canvas" class="w-full block" style="height: min(60vh, 470px);"></canvas>
        </div>

        <!-- Input Bar (Type Mode vs Tap Mode) -->
        ${cfg.inputMode === 'type' ? `
          <div class="p-3 rounded-2xl bg-[#0D1B2A] border border-cyan-400/30 flex items-center gap-2">
            <span class="text-cyan-300 text-xs font-extrabold shrink-0">⌨️ Gõ đọc:</span>
            <input id="svs-type-input" type="text" autocomplete="one-time-code" autocorrect="off" autocapitalize="off" spellcheck="false" oninput="SpaceVocabShooter.onTypeInput(this.value)" placeholder="Gõ Romaji (vd: fujiyuu) hoặc Hiragana (ふじゆう) để bắn..." class="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 text-white border border-cyan-400/40 text-sm sm:text-base font-bold jp-font focus:outline-none focus:border-emerald-400" />
            <span id="svs-hira-preview" class="px-3 py-2 rounded-xl bg-cyan-500/20 text-cyan-200 text-sm font-black jp-font min-w-[84px] text-center">...</span>
          </div>
        ` : `
          <div id="svs-tap-bar" class="p-3 rounded-2xl bg-[#0D1B2A] border border-cyan-400/30"></div>
        `}
      </div>
    `;

    startCanvasLoop();
    if (cfg.inputMode === 'type') {
      setTimeout(() => document.getElementById('svs-type-input')?.focus(), 60);
    } else {
      refreshTapChoices();
    }
  }

  window.SpaceVocabShooter = {
    mount() {
      stopLoop();
      if (window._pendingAlphaGameChar) {
        cfg.source = 'alphabet_vocab';
        cfg.alphaChar = window._pendingAlphaGameChar;
        window._pendingAlphaGameChar = null;
      }
      screen = 'lobby';
      render();
    },
    unmount() {
      stopLoop();
    },
    setSource(s) {
      cfg.source = s;
      cfg.lesson = 'ALL';
      if (s === 'junbi_vocab' && !(window.sec2ClassCache && window.sec2ClassCache.junbi_vocab) && typeof ensureSec2ClassData === 'function') {
        ensureSec2ClassData('junbi_vocab').then(() => render()).catch(() => {});
      }
      render();
    },
    setLesson(l) { cfg.lesson = l; render(); },
    setAlphaChar(ch) { cfg.alphaChar = ch || 'ALL'; render(); },
    setInputMode(m) { cfg.inputMode = m; render(); },
    setHint(h) { cfg.hintChars = Number(h); render(); },
    setSpeed(sp) { cfg.speed = sp; render(); },
    toggleSfx() { cfg.sfx = !cfg.sfx; cfg.speakHit = cfg.sfx; render(); },
    backToLobby() { stopLoop(); screen = 'lobby'; render(); },
    start() {
      stopLoop();
      if (cfg.source === 'junbi_vocab' && !(window.sec2ClassCache && window.sec2ClassCache.junbi_vocab) && typeof ensureSec2ClassData === 'function') {
        ensureSec2ClassData('junbi_vocab').then(() => SpaceVocabShooter.start()).catch(() => {});
        return;
      }
      pool = buildVocabPool();
      if (pool.length < 4) {
        if (typeof showToast === 'function') showToast('Kho từ này đang có ít hơn 4 từ có phiên âm Hiragana. Hãy chọn kho khác (vd: Từ vựng N2 hoặc Tổng ôn N3)!', 'info');
        return;
      }
      deckQueue = [...pool].sort(() => Math.random() - 0.5);
      activeCards = [];
      lasers = [];
      bursts = [];
      popups = [];
      typedBuffer = '';
      targetCardId = null;
      score = 0;
      combo = 0;
      maxCombo = 0;
      hp = 5;
      destroyedCount = 0;
      missedList = [];
      screen = 'play';
      render();
    },
    onTypeInput(raw) {
      if (screen !== 'play') return;
      const hira = romajiToHiragana(raw).trim();
      // Support trailing single 'n' as 'ん' so typing "zatsudan" destroys "ざつだん" immediately without needing "nn"
      const hiraFinalN = hira.replace(/n$/, 'ん');
      const prevEl = document.getElementById('svs-hira-preview');
      if (prevEl) prevEl.textContent = hira || '...';
      if (!hira) {
        activeCards.forEach((c) => { c.matchedLen = 0; });
        return;
      }
      const canvas = document.getElementById('svs-canvas');
      const W = canvas ? canvas.getBoundingClientRect().width : 600;
      const H = canvas ? canvas.getBoundingClientRect().height : 440;

      // Exact Kanji or Hiragana match (including trailing single n -> ん) -> destroy immediately!
      const rawClean = String(raw || '').trim();
      const exactCard = activeCards.find((c) => c.item.reading === hira || c.item.reading === hiraFinalN || c.item.jp === rawClean);
      if (exactCard) {
        destroyCard(exactCard, W, H);
        if (prevEl) prevEl.textContent = '💥';
        return;
      }

      // Prefix match -> highlight & lock target + fire small laser pulse
      let bestCard = null;
      activeCards.forEach((c) => {
        const matchStr = c.item.reading.startsWith(hira) ? hira : (c.item.reading.startsWith(hiraFinalN) ? hiraFinalN : '');
        if (matchStr) {
          if (matchStr.length > c.matchedLen) {
            fireLaserAt(c, W / 2, H - 28, '#38BDF8');
          }
          c.matchedLen = matchStr.length;
          if (!bestCard || c.y > bestCard.y) bestCard = c;
        } else {
          c.matchedLen = 0;
        }
      });
      if (bestCard) targetCardId = bestCard.uid;
    },
    onTapChoice(chosenReading) {
      if (screen !== 'play') return;
      const target = getPrimaryTargetCard();
      if (!target) return;
      const canvas = document.getElementById('svs-canvas');
      const W = canvas ? canvas.getBoundingClientRect().width : 600;
      const H = canvas ? canvas.getBoundingClientRect().height : 440;
      if (chosenReading === target.item.reading) {
        destroyCard(target, W, H);
      } else {
        playSfx('miss');
        combo = 0;
        shieldFlash = 0.7;
        updateHudDom();
      }
    }
  };
})();
