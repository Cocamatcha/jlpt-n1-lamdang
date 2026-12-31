/* ============================================================================
 * CHẠM & BÔI ĐEN TRA TỪ TẠI CHỖ v2 (TAP-TO-LOOKUP READER — ĐA CẤP ĐỘ N5–N1 & BJT)
 * - Hỗ trợ CẢ chạm 1 điểm (Tap) LẪN bôi đen cụm từ (Text Selection) trên mọi thiết bị
 * - Tự động nạp từ điển đa cấp độ (N5/N4/N3/N2/N1 & BJT) + Phân rã Hán Việt từng chữ Kanji!
 * - Popup nổi kiểu Todaii / Satori Reader: Kanji • Hiragana • Hán Việt • Phân rã chữ Hán • Nghĩa
 *   + Nút 1 chạm: 🔊 Nghe | ⭐ Ghim | ✍️ Viết | +✍ Chờ viết | 🔍 Tra sâu (⌘K)
 * - Tự động khóa khi đang thi thật trong 4.7 Phòng Thi (chỉ mở lại sau khi nộp bài)
 * ============================================================================ */
(function () {
  'use strict';

  const ENABLED_KEY = 'jlpt_tap_lookup_enabled_v2';
  let enabled = true;
  try {
    const saved = localStorage.getItem(ENABLED_KEY);
    if (saved === '0') enabled = false;
  } catch (_) {}

  let dictMap = null;
  let kanjiCharMap = null;
  let maxWordLen = 8;
  let popupEl = null;
  let styleInjected = false;

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function injectCss() {
    if (styleInjected) return;
    styleInjected = true;
    const el = document.createElement('style');
    el.id = 'tap-lookup-reader-css';
    el.textContent = `
      .tlr-popup {
        position: fixed; z-index: 1250;
        width: min(360px, calc(100vw - 20px));
        border-radius: 18px;
        background: #FFFFFF; color: #1F261A;
        border: 1.5px solid rgba(68, 94, 39, 0.34);
        box-shadow: 0 18px 44px rgba(15, 25, 12, 0.28);
        padding: 13px 15px;
        animation: tlrPopIn 0.14s ease-out;
      }
      html.dark .tlr-popup, body.dark-mode .tlr-popup {
        background: #162217; color: #F1F5EC;
        border-color: rgba(203, 227, 174, 0.34);
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.58);
      }
      @keyframes tlrPopIn {
        from { opacity: 0; transform: translateY(6px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
    `;
    document.head.appendChild(el);
  }

  function buildDictionary() {
    if (dictMap && dictMap.size > 0) return dictMap;
    const map = new Map();
    const kMap = new Map();

    const put = (rawJp, entry) => {
      const jp = String(rawJp || '')
        .replace(/[（(][^）)]*[）)]/g, '')
        .replace(/[〜～・•\s]/g, '')
        .trim();
      if (!jp || jp.length > 12 || !/[\u4e00-\u9faf\u30a0-\u30ff]/.test(jp)) return;
      if (!map.has(jp)) {
        map.set(jp, {
          id: entry.id || `tlr_${jp}`,
          jp,
          reading: (entry.reading && entry.reading !== '-') ? String(entry.reading).trim() : '',
          hv: (entry.hv && entry.hv !== '-') ? String(entry.hv).trim() : '',
          meaning: String(entry.meaning || entry.vi || '').trim(),
          source: entry.source || 'Từ điển'
        });
        if (jp.length > maxWordLen) maxWordLen = Math.min(12, jp.length);
      }
    };

    const putKanji = (k, srcLabel) => {
      const ch = String(k.kanji || k.jp || '').trim();
      if (!ch) return;
      const entry = {
        id: k.id || `tlr_k_${ch}`,
        jp: ch,
        reading: [k.onyomi || k.on, k.kunyomi || k.kun].filter(Boolean).join(' / ') || k.reading || '',
        hv: (k.hv && k.hv !== '-') ? String(k.hv).trim() : '',
        meaning: String(k.meaning || k.vi || '').trim(),
        source: srcLabel
      };
      if (ch.length === 1 && !kMap.has(ch)) kMap.set(ch, entry);
      put(ch, entry);
    };

    if (typeof store !== 'undefined') {
      // JLPT N5-N1 vocab31 / kanji31 (object keyed by lesson)
      if (store.vocab31 && typeof store.vocab31 === 'object') {
        Object.keys(store.vocab31).forEach((b) => {
          (store.vocab31[b] || []).forEach((v) => put(v.jp || v.word, { ...v, source: `Từ vựng B${b}` }));
        });
      }
      if (Array.isArray(store.vocab)) {
        store.vocab.forEach((v) => put(v.jp || v.word, { ...v, source: 'Từ vựng' }));
      }
      if (Array.isArray(store.tuJlpt)) {
        store.tuJlpt.forEach((v) => put(v.jp || v.word, { ...v, source: 'Tủ JLPT' }));
      }
      // BJT datasets (j3, ext, keigo, cushions)
      if (Array.isArray(store.j3)) store.j3.forEach((v) => put(v.jp, { ...v, source: 'BJT J3' }));
      if (Array.isArray(store.ext)) store.ext.forEach((v) => put(v.jp, { ...v, source: 'BJT Mở rộng' }));
      if (Array.isArray(store.keigo)) store.keigo.forEach((v) => put(v.jp || v.keigo, { ...v, source: 'BJT Kính ngữ' }));

      if (store.kanji31 && typeof store.kanji31 === 'object') {
        Object.keys(store.kanji31).forEach((b) => {
          (store.kanji31[b] || []).forEach((k) => putKanji(k, `Chữ Hán B${b}`));
        });
      }
      if (Array.isArray(store.kanji)) {
        store.kanji.forEach((k) => putKanji(k, 'Chữ Hán'));
      }
    }

    if (window.sec2ClassCache && window.sec2ClassCache.junbi_vocab && Array.isArray(window.sec2ClassCache.junbi_vocab.items)) {
      window.sec2ClassCache.junbi_vocab.items.forEach((v) => put(v.jp, { ...v, source: `2.1 Junbi B${v.lesson || ''}` }));
    }
    if (typeof getN3ReviewListData === 'function') {
      const n3 = getN3ReviewListData();
      (n3?.vocab || []).forEach((v) => put(v.jp, { ...v, source: 'Tổng ôn N3' }));
      (n3?.kanji || []).forEach((k) => putKanji(k, 'Kanji N3'));
    }

    if (map.size > 0) {
      dictMap = map;
      kanjiCharMap = kMap;
    }
    return map;
  }

  function closePopup() {
    if (popupEl) {
      popupEl.remove();
      popupEl = null;
    }
  }

  function getKanjiBreakdown(jpWord) {
    if (!kanjiCharMap || !jpWord || jpWord.length < 2) return [];
    const chars = Array.from(new Set(jpWord.match(/[\u4e00-\u9faf]/g) || []));
    const out = [];
    chars.forEach((ch) => {
      const info = kanjiCharMap.get(ch);
      if (info) out.push({ ch, hv: info.hv, meaning: info.meaning });
    });
    return out;
  }

  function lookupExactOrSub(rawText) {
    const dict = buildDictionary();
    const clean = String(rawText || '').replace(/[（(][^）)]*[）)]/g, '').replace(/[「」『』【】\s・•。、！？]/g, '').trim();
    if (!clean || !/[\u4e00-\u9faf\u30a0-\u30ff]/.test(clean)) return null;
    if (dict.has(clean)) return dict.get(clean);
    // Tìm từ con dài nhất chứa trong chuỗi bôi đen
    for (let len = Math.min(maxWordLen, clean.length); len >= 1; len--) {
      for (let s = 0; s + len <= clean.length; s++) {
        const sub = clean.slice(s, s + len);
        if (dict.has(sub)) return dict.get(sub);
      }
    }
    // Fallback: trả về chính chuỗi để người dùng nghe / luyện viết / tra sâu ⌘K
    if (clean.length <= 10) {
      return { id: `tlr_raw_${clean}`, jp: clean, reading: '', hv: '', meaning: '', source: 'Chạm tra nhanh', isFallback: true };
    }
    return null;
  }

  function lookupAtTextOffset(fullText, offset) {
    const dict = buildDictionary();
    if (!fullText || offset < 0 || offset >= fullText.length) return null;

    let best = null;
    const startMin = Math.max(0, offset - 5);
    const startMax = Math.min(fullText.length - 1, offset);

    for (let s = startMin; s <= startMax; s++) {
      const maxL = Math.min(maxWordLen, fullText.length - s);
      for (let len = maxL; len >= 1; len--) {
        const end = s + len;
        if (offset < s || offset >= end) continue;
        const sub = fullText.slice(s, end);
        if (!/[\u4e00-\u9faf\u30a0-\u30ff]/.test(sub)) continue;
        if (dict.has(sub)) {
          const hit = dict.get(sub);
          if (!best || sub.length > best.jp.length) best = hit;
          break;
        }
      }
    }
    return best;
  }

  function getCaretTextAndOffset(clientX, clientY) {
    let range = null;
    if (document.caretRangeFromPoint) {
      range = document.caretRangeFromPoint(clientX, clientY);
    } else if (document.caretPositionFromPoint) {
      const pos = document.caretPositionFromPoint(clientX, clientY);
      if (pos) range = { startContainer: pos.offsetNode, startOffset: pos.offset };
    }
    if (!range || !range.startContainer || range.startContainer.nodeType !== 3) return null;
    return { text: range.startContainer.nodeValue || '', offset: range.startOffset || 0 };
  }

  function isInActiveExamLock() {
    return !!(document.getElementById('exam-room-clock'));
  }

  function showPopup(hit, clientX, clientY) {
    injectCss();
    closePopup();

    const canWrite = typeof isKanjiWritingAdminAllowed === 'function' && isKanjiWritingAdminAllowed();
    const inQueue = canWrite && typeof isInWritingQueue === 'function' && isInWritingQueue(hit.id);
    const isStarred = typeof store !== 'undefined' && store.bookmarks && !!store.bookmarks[hit.id];
    const breakdown = getKanjiBreakdown(hit.jp);

    popupEl = document.createElement('div');
    popupEl.className = 'tlr-popup';
    popupEl.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xl font-black jp-font">${esc(hit.jp)}</span>
            ${hit.reading ? `<span class="text-xs font-bold text-[#445E27] dark:text-emerald-300 jp-font">${esc(hit.reading)}</span>` : ''}
          </div>
          <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
            ${hit.hv ? `<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black">${esc(hit.hv)}</span>` : ''}
            <span class="text-[10px] font-bold opacity-65">${esc(hit.source)}</span>
          </div>
        </div>
        <button type="button" onclick="window.TapLookupReader.close()" class="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 text-xs font-black shrink-0">✕</button>
      </div>

      ${hit.meaning
        ? `<div class="mt-2 text-sm font-bold leading-snug text-[#283A18] dark:text-amber-200">${esc(hit.meaning)}</div>`
        : `<div class="mt-2 text-xs opacity-75 italic">Chưa có trong từ điển nhanh — bấm 🔍 Tra sâu bên dưới để tìm toàn hệ thống.</div>`}

      ${breakdown.length ? `
        <div class="mt-2 pt-2 border-t border-[#445E27]/12 space-y-1">
          <div class="text-[10px] font-black uppercase opacity-65">Phân rã chữ Hán:</div>
          <div class="flex flex-wrap gap-1.5">
            ${breakdown.map((b) => `
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F9FAF2] dark:bg-white/10 border border-[#445E27]/15 text-[11px]">
                <b class="jp-font">${esc(b.ch)}</b>
                ${b.hv ? `<span class="font-black text-amber-700 dark:text-amber-300">${esc(b.hv)}</span>` : ''}
                ${b.meaning ? `<span class="opacity-80">(${esc(b.meaning.split(/[,;]/)[0])})</span>` : ''}
              </span>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="mt-2.5 pt-2 border-t border-[#445E27]/15 flex flex-wrap items-center gap-1.5">
        <button type="button" onclick="if(typeof speakJapanese==='function') speakJapanese('${esc(hit.reading || hit.jp)}')" class="px-2.5 py-1 rounded-full bg-[#354B1D] text-white text-[11px] font-extrabold">🔊 Nghe</button>
        ${typeof toggleBookmarkItem === 'function' && !hit.isFallback ? `
          <button type="button" onclick="toggleBookmarkItem('${esc(hit.id)}','${esc(hit.jp)}','${esc(hit.reading)}','${esc(hit.meaning)}','${esc(hit.source)}'); window.TapLookupReader.close();" class="px-2.5 py-1 rounded-full border text-[11px] font-extrabold ${isStarred ? 'bg-amber-300 border-amber-500 text-amber-950' : 'bg-white dark:bg-white/10 border-[#445E27]/20'}">${isStarred ? '⭐ Đã ghim' : '☆ Ghim'}</button>
        ` : ''}
        ${canWrite && typeof openWritingForItem === 'function' ? `
          <button type="button" onclick="window.TapLookupReader.close(); openWritingForItem('${esc(hit.id)}','${esc(hit.jp)}','${esc(hit.reading)}','${esc(hit.meaning)}','${esc(hit.source)}')" class="px-2.5 py-1 rounded-full bg-purple-50 text-purple-900 border border-purple-200 text-[11px] font-extrabold">✍️ Viết</button>
          <button type="button" onclick="toggleWritingQueueItem('${esc(hit.id)}','${esc(hit.jp)}','${esc(hit.reading)}','${esc(hit.meaning)}','${esc(hit.source)}'); window.TapLookupReader.close();" class="px-2.5 py-1 rounded-full border text-[11px] font-extrabold ${inQueue ? 'bg-purple-700 text-white border-purple-800' : 'bg-white dark:bg-white/10 border-purple-200 text-purple-800'}">${inQueue ? '📌✓' : '+✍'}</button>
        ` : ''}
        ${typeof openSmartSearchModal === 'function' ? `
          <button type="button" onclick="window.TapLookupReader.close(); openSmartSearchModal('${esc(hit.jp)}')" class="px-2.5 py-1 rounded-full bg-[#EEF1DC] text-[#283A18] border border-[#445E27]/20 text-[11px] font-extrabold">🔍 Tra sâu</button>
        ` : ''}
      </div>
    `;

    document.body.appendChild(popupEl);
    const rect = popupEl.getBoundingClientRect();
    let left = Math.max(10, Math.min(window.innerWidth - rect.width - 10, clientX - rect.width / 2));
    let top = clientY + 18;
    if (top + rect.height > window.innerHeight - 16) {
      top = Math.max(12, clientY - rect.height - 14);
    }
    popupEl.style.left = `${left}px`;
    popupEl.style.top = `${top}px`;
  }

  function onDocClick(e) {
    if (popupEl && popupEl.contains(e.target)) return;
    closePopup();
    if (!enabled || isInActiveExamLock()) return;
    if (e.target.closest('button, a, input, select, textarea, summary, canvas, [role="button"], [onclick]')) return;

    // Ưu tiên 1: Nếu người học vừa bôi đen 1 cụm từ tiếng Nhật
    const sel = window.getSelection ? String(window.getSelection().toString() || '').trim() : '';
    if (sel && sel.length <= 14 && /[\u4e00-\u9faf\u30a0-\u30ff]/.test(sel)) {
      const hitSel = lookupExactOrSub(sel);
      if (hitSel) {
        showPopup(hitSel, e.clientX, e.clientY);
        return;
      }
    }

    // Ưu tiên 2: Chạm 1 điểm trực tiếp vào chữ Kanji trong văn bản .jp-font
    const jpEl = e.target.closest('.jp-font, .reading-passage, [data-tap-lookup]');
    if (!jpEl) return;

    const caret = getCaretTextAndOffset(e.clientX, e.clientY);
    if (!caret) return;
    const hit = lookupAtTextOffset(caret.text, caret.offset);
    if (hit) showPopup(hit, e.clientX, e.clientY);
  }

  document.addEventListener('click', onDocClick, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopup(); });

  window.TapLookupReader = {
    isEnabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem(ENABLED_KEY, enabled ? '1' : '0'); } catch (_) {}
      closePopup();
      if (typeof showToast === 'function') {
        showToast(enabled ? '👆 Đã BẬT Chạm/Bôi đen tra từ tại chỗ!' : 'Đã tắt Chạm tra từ tại chỗ.', 'info');
      }
      return enabled;
    },
    close: closePopup,
    refreshDict() { dictMap = null; kanjiCharMap = null; }
  };
})();
