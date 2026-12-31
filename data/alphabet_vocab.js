/* ============================================================================
 * 2.10 HỌC TỪ VỰNG THEO BẢNG CHỮ CÁI TIẾNG NHẬT (GOJŪON ALPHABET VOCAB)
 * - Aggregates unique vocabulary across N2 (31 bài), Tổng ôn N3, Tủ JLPT & 2.1 Junbi
 * - Full Hiragana & Katakana Gojūon charts (incl. dakuten/handakuten rows)
 * - Auto-Play Shadowing ("▶ Tự chạy đọc theo") inspired by @minna.nihongo45:
 *   sequentially highlights each row green, speaks ja-JP, marks ✓, pauses for repeat
 * - Supports List, Flashcard 3D, FSRS-6 Quiz & Typing List modes
 * ============================================================================ */
(function () {
  'use strict';

  const HIRA_ROWS = [
    ['あ', 'い', 'う', 'え', 'お'],
    ['か', 'き', 'く', 'け', 'こ'],
    ['さ', 'し', 'す', 'せ', 'そ'],
    ['た', 'ち', 'つ', 'て', 'と'],
    ['な', 'に', 'ぬ', 'ね', 'の'],
    ['は', 'ひ', 'ふ', 'へ', 'ほ'],
    ['ま', 'み', 'む', 'め', 'も'],
    ['や', '', 'ゆ', '', 'よ'],
    ['ら', 'り', 'る', 'れ', 'ろ'],
    ['わ', '', '', '', ''],
    ['が', 'ぎ', 'ぐ', 'げ', 'ご'],
    ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'],
    ['だ', 'ぢ', 'づ', 'で', 'ど'],
    ['ば', 'び', 'ぶ', 'べ', 'ぼ'],
    ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ']
  ];

  const KATA_ROWS = HIRA_ROWS.map((row) =>
    row.map((ch) => (ch ? String.fromCharCode(ch.charCodeAt(0) + 0x60) : ''))
  );

  const ROMAJI_MAP = {
    あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
    か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
    さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
    た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
    な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
    は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
    ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
    や: 'ya', ゆ: 'yu', よ: 'yo',
    ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
    わ: 'wa',
    が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
    ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
    だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
    ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
    ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po'
  };

  function kataToHira(s) {
    return String(s || '').replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  }

  function hiraToKata(s) {
    return String(s || '').replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  }

  function getRomajiLabel(ch) {
    return ROMAJI_MAP[kataToHira(ch)] || '';
  }

  const state = {
    script: 'hira',      // 'hira' | 'kata'
    selectedChar: 'あ',
    levelFilter: 'ALL',  // 'ALL' | 'N2' | 'N3' | 'JUNBI' | 'TU'
    viewMode: 'list',    // 'list' | 'flashcard' | 'quiz' | 'typing'
    search: '',
    page: 1,
    pageSize: 30,
    mobileGridOpen: false,
    shadowActive: false,
    shadowIdx: -1,
    shadowDoneSet: new Set(),
    shadowTimer: null
  };

  let cachedCorpus = null;

  function buildCorpus() {
    if (cachedCorpus) return cachedCorpus;
    const seen = new Set();
    const out = [];

    const pushWord = (item, levelTag) => {
      const jp = String(item.jp || '').trim();
      let reading = String(item.reading || '').trim();
      if (reading === '-' || reading === '－' || reading === '—') reading = '';
      const meaning = String(item.meaning || '').trim();
      if (!jp || !meaning || meaning === '-') return;
      const key = `${jp}|${reading || jp}`;
      if (seen.has(key)) return;
      seen.add(key);

      const cleanRead = reading.replace(/^[\s〜～・\(\)（）\-－]+/, '');
      const cleanJp = jp.replace(/^[\s〜～・\(\)（）\-－]+/, '');
      const isKataWord = /^[\u30a0-\u30ffー・\s]+$/.test(cleanJp) || /^[\u30a1-\u30f6]/.test(cleanJp);
      const firstHira = !isKataWord ? kataToHira((cleanRead || cleanJp).charAt(0)) : '';
      const firstKata = isKataWord ? cleanJp.charAt(0) : '';

      out.push({
        id: item.id || `alpha_${out.length}`,
        jp,
        reading: cleanRead || jp,
        hv: (item.hv && item.hv !== '-') ? String(item.hv).trim() : '',
        meaning,
        example: item.example || item.exJp || '',
        exampleVi: item.exampleVi || item.exVi || '',
        levelTag,
        firstHira,
        firstKata,
        isKataWord
      });
    };

    if (typeof store !== 'undefined' && store.vocab31) {
      for (let i = 1; i <= 31; i++) {
        (store.vocab31[i] || []).forEach((v) => pushWord(v, 'N2'));
      }
    }
    if (typeof getN3ReviewListData === 'function') {
      const n3 = getN3ReviewListData();
      (n3?.vocab || []).forEach((v) => pushWord(v, 'N3'));
      (n3?.kanji || []).forEach((k) => pushWord(k, 'N3'));
    }
    if (window.sec2ClassCache && window.sec2ClassCache.junbi_vocab && Array.isArray(window.sec2ClassCache.junbi_vocab.items)) {
      window.sec2ClassCache.junbi_vocab.items.forEach((v) => pushWord(v, 'JUNBI'));
    }
    if (typeof store !== 'undefined' && Array.isArray(store.tuJlpt)) {
      store.tuJlpt.forEach((v) => pushWord(v, 'TU'));
    }

    if (out.length > 0) cachedCorpus = out;
    return out;
  }

  function getFilteredByLevel(corpus) {
    if (state.levelFilter === 'ALL') return corpus;
    return corpus.filter((w) => w.levelTag === state.levelFilter);
  }

  function getCharCountMap(list) {
    const counts = {};
    list.forEach((w) => {
      if (state.script === 'kata') {
        if (w.isKataWord && w.firstKata) counts[w.firstKata] = (counts[w.firstKata] || 0) + 1;
      } else {
        if (!w.isKataWord && w.firstHira) counts[w.firstHira] = (counts[w.firstHira] || 0) + 1;
      }
    });
    return counts;
  }

  function getWordsForSelectedChar() {
    const corpus = getFilteredByLevel(buildCorpus());
    const q = state.search.trim().toLowerCase();
    return corpus.filter((w) => {
      const matchChar = state.script === 'kata'
        ? (w.isKataWord && w.firstKata === state.selectedChar)
        : (!w.isKataWord && w.firstHira === state.selectedChar);
      if (!matchChar) return false;
      if (!q) return true;
      return `${w.jp} ${w.reading} ${w.hv} ${w.meaning}`.toLowerCase().includes(q);
    });
  }

  function stopShadowing(rerender = false) {
    if (state.shadowTimer) {
      clearTimeout(state.shadowTimer);
      state.shadowTimer = null;
    }
    state.shadowActive = false;
    state.shadowIdx = -1;
    if (typeof stopJapaneseSpeech === 'function') stopJapaneseSpeech();
    if (rerender) render();
  }

  function runShadowStep(pageItems) {
    if (!state.shadowActive) return;
    if (state.shadowIdx >= pageItems.length) {
      state.shadowActive = false;
      state.shadowIdx = -1;
      if (typeof showToast === 'function') showToast(`✓ Hoàn thành lượt Nghe • Đọc theo (${pageItems.length} từ)!`, 'success');
      render();
      return;
    }
    const cur = pageItems[state.shadowIdx];
    updateShadowRowStyles(state.shadowIdx);
    const rowEl = document.getElementById(`alpha-row-${state.shadowIdx}`);
    if (rowEl) rowEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (cur && typeof speakJapanese === 'function') {
      speakJapanese(cur.reading || cur.jp);
    }
    const rate = (typeof store !== 'undefined' && Number(store.settings?.rate)) || 0.92;
    const pauseMs = Math.max(2000, Math.round((2100 + (cur?.reading?.length || 3) * 150) / rate));
    state.shadowTimer = setTimeout(() => {
      if (!state.shadowActive) return;
      if (cur) state.shadowDoneSet.add(cur.id);
      state.shadowIdx += 1;
      runShadowStep(pageItems);
    }, pauseMs);
  }

  function updateShadowRowStyles(activeIdx) {
    document.querySelectorAll('[data-alpha-row]').forEach((el) => {
      const idx = Number(el.getAttribute('data-alpha-row'));
      const id = el.getAttribute('data-alpha-id');
      const isCur = idx === activeIdx;
      const isDone = state.shadowDoneSet.has(id);
      el.classList.toggle('ring-2', isCur);
      el.classList.toggle('ring-emerald-500', isCur);
      el.classList.toggle('bg-emerald-500/15', isCur);
      const tick = el.querySelector('.alpha-shadow-tick');
      if (tick) {
        tick.textContent = isCur ? '🔊 Đang đọc...' : (isDone ? '✓' : '');
        tick.className = `alpha-shadow-tick text-[11px] font-extrabold ${isCur ? 'text-emerald-700' : 'text-emerald-600'}`;
      }
    });
  }

  function render(hostEl) {
    const container = hostEl || document.getElementById('app-viewport');
    if (!container) return;

    // Lazy-load junbi_vocab in background once if available so corpus is even richer
    if (!window._alphaTriedJunbi && typeof ensureSec2ClassData === 'function') {
      window._alphaTriedJunbi = true;
      ensureSec2ClassData('junbi_vocab').then(() => { cachedCorpus = null; if (uiState.route === 'sec2' && uiState.sec2SubTab === 'alphabet_vocab') render(); }).catch(() => {});
    }

    const levelList = getFilteredByLevel(buildCorpus());
    const countMap = getCharCountMap(levelList);
    const rows = state.script === 'kata' ? KATA_ROWS : HIRA_ROWS;
    const words = getWordsForSelectedChar();
    const totalPages = Math.max(1, Math.ceil(words.length / state.pageSize));
    if (state.page > totalPages) state.page = 1;
    const startIdx = (state.page - 1) * state.pageSize;
    const pageItems = words.slice(startIdx, startIdx + state.pageSize);
    const scopeLabel = `Bảng chữ cái ${state.script === 'kata' ? 'Katakana' : 'Hiragana'} • 「${state.selectedChar}」`;
    const stat = typeof computeGroupSrsStats === 'function' ? computeGroupSrsStats(words) : { mastered: 0, total: words.length, pct: 0, learning: 0 };

    const flatChars = rows.flat().filter(Boolean);
    const activeChars = flatChars.filter((ch) => (countMap[ch] || 0) > 0 || ch === state.selectedChar);

    let bodyHtml = '';
    if (state.viewMode === 'flashcard' && typeof renderUniversalFlashcardDeck === 'function') {
      bodyHtml = renderUniversalFlashcardDeck(words, `alpha_${state.script}_${state.selectedChar}`);
    } else if (state.viewMode === 'quiz' && typeof renderUniversalInlineQuizDeck === 'function') {
      bodyHtml = renderUniversalInlineQuizDeck(words, scopeLabel, 'AlphabetVocab.refresh', 'meaning', 'sec2');
    } else if (state.viewMode === 'typing' && typeof renderUniversalTypingListDeck === 'function') {
      bodyHtml = renderUniversalTypingListDeck(words, `alpha_${state.script}_${state.selectedChar}`, scopeLabel);
    } else {
      bodyHtml = `
        <div class="bento-card p-3.5 sm:p-5 space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#445E27]/15">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#445E27] text-[#F9FAF2] flex flex-col items-center justify-center shadow-xs shrink-0">
                <span class="text-lg sm:text-xl font-black jp-font leading-none">${state.selectedChar}</span>
                <span class="text-[9px] sm:text-[10px] font-bold opacity-85">${getRomajiLabel(state.selectedChar)}</span>
              </div>
              <div class="min-w-0">
                <div class="text-sm sm:text-base font-extrabold text-[#1F261A] truncate">
                  ${state.script === 'kata' ? 'Katakana' : 'Hiragana'} 「${state.selectedChar}」 • ${words.length} từ
                </div>
                <div class="text-[11px] sm:text-xs text-[#525E48]">
                  Đã thuộc FSRS-6: <b class="text-emerald-700">${stat.mastered}/${stat.total} (${stat.pct}%)</b>
                </div>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" onclick="AlphabetVocab.toggleShadowing()" class="pill-btn px-3 py-1.5 text-xs font-extrabold ${state.shadowActive ? 'bg-rose-600 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} shadow-xs">
                ${state.shadowActive ? '⏹ Dừng đọc' : '▶ Đọc theo'}
              </button>
              <button type="button" onclick="AlphabetVocab.openPassive()" class="pill-btn px-2.5 py-1.5 text-xs font-extrabold bg-[#EEF1DC] hover:bg-[#dfe6c2] text-[#283A18] border border-[#445E27]/25">🎧 Nghe thụ động</button>
              ${typeof isKanjiWritingAdminAllowed === 'function' && isKanjiWritingAdminAllowed() ? `<button type="button" onclick="AlphabetVocab.openWriting()" class="pill-btn px-2.5 py-1.5 text-xs font-extrabold bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200">✍️ Luyện viết</button>` : ''}
              <button type="button" onclick="AlphabetVocab.playGame('space')" class="pill-btn px-2.5 py-1.5 text-xs font-extrabold bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border border-cyan-300">🚀 Bắn từ</button>
              <button type="button" onclick="AlphabetVocab.playGame('shinobi')" class="pill-btn px-2.5 py-1.5 text-xs font-extrabold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300">⚔️ Đấu trí</button>
            </div>
          </div>

          ${pageItems.length === 0 ? `
            <div class="p-6 text-center text-xs text-[#525E48]">Không có từ vựng nào bắt đầu bằng chữ <b>「${state.selectedChar}」</b> trong bộ lọc này. Hãy chọn chữ cái khác phía trên.</div>
          ` : `
            <div class="divide-y divide-[#445E27]/10">
              ${pageItems.map((it, idx) => {
                const srsRec = typeof store !== 'undefined' ? store.srs?.[it.id] : null;
                const isMastered = !!(srsRec && (srsRec.reps || 0) >= 2 && (srsRec.intervalDays || 0) >= 3);
                const isShadowCur = state.shadowActive && state.shadowIdx === idx;
                const isShadowDone = state.shadowDoneSet.has(it.id);
                return `
                  <div id="alpha-row-${idx}" data-alpha-row="${idx}" data-alpha-id="${escapeHtml(it.id)}" class="py-3 px-2 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition ${isShadowCur ? 'ring-2 ring-emerald-500 bg-emerald-500/15' : 'hover:bg-[#EEF1DC]/45'}">
                    <div class="flex items-start gap-2.5 min-w-0 flex-1">
                      <span class="w-6 h-6 mt-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[11px] font-extrabold flex items-center justify-center shrink-0">${startIdx + idx + 1}</span>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-baseline gap-1.5 flex-wrap">
                          <span class="text-base font-extrabold jp-font text-[#1F261A]">${escapeHtml(it.jp)}</span>
                          ${it.reading && it.reading !== it.jp ? `<span class="text-xs font-semibold jp-font text-[#445E27]">(${escapeHtml(it.reading)})</span>` : ''}
                          ${it.hv ? `<span class="px-1.5 py-0.5 rounded bg-amber-100/90 text-amber-950 text-[10px] font-extrabold">${escapeHtml(it.hv)}</span>` : ''}
                          <span class="px-1.5 py-0.5 rounded bg-[#EEF1DC] text-[#354B1D] text-[10px] font-bold">${it.levelTag}</span>
                        </div>
                        <div class="text-xs sm:text-sm font-semibold text-[#3F4A37] mt-0.5 leading-snug">${escapeHtml(it.meaning)}</div>
                      </div>
                    </div>
                    <div class="flex items-center justify-end gap-1.5 shrink-0 pl-8 sm:pl-0">
                      <span class="alpha-shadow-tick text-[11px] font-extrabold ${isShadowCur ? 'text-emerald-700' : 'text-emerald-600'}">${isShadowCur ? '🔊 Đang đọc...' : (isShadowDone ? '✓' : '')}</span>
                      <button type="button" onclick="if(typeof speakJapanese==='function') speakJapanese(${jsSingleQuote(it.reading || it.jp)})" class="tts-btn px-2.5 py-1 rounded-full bg-white hover:bg-[#EEF1DC] border border-[#445E27]/20 text-xs font-extrabold">🔊</button>
                      ${typeof isKanjiWritingAdminAllowed === 'function' && isKanjiWritingAdminAllowed() ? `
                        <button type="button" onclick="if(typeof openWritingForItem==='function') openWritingForItem(${jsSingleQuote(it.id)}, ${jsSingleQuote(it.jp)}, ${jsSingleQuote(it.reading)}, ${jsSingleQuote(it.meaning)}, '2.10 Bảng chữ cái')" class="pill-btn px-2 py-1 text-[11px] font-extrabold bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900" title="Luyện viết ngay">✍️</button>
                        <button type="button" onclick="if(typeof toggleWritingQueueItem==='function'){ toggleWritingQueueItem(${jsSingleQuote(it.id)}, ${jsSingleQuote(it.jp)}, ${jsSingleQuote(it.reading)}, ${jsSingleQuote(it.meaning)}, '2.10 Bảng chữ cái'); AlphabetVocab.refresh(); }" class="pill-btn px-2 py-1 text-[11px] font-extrabold ${typeof isInWritingQueue === 'function' && isInWritingQueue(it.id) ? 'bg-purple-700 text-white' : 'bg-white border border-purple-200 text-purple-800'}" title="Thêm vào danh sách chờ luyện viết">${typeof isInWritingQueue === 'function' && isInWritingQueue(it.id) ? '📌✓' : '+✍'}</button>
                      ` : ''}
                      <button type="button" onclick="if(typeof toggleMasteredItem==='function'){ toggleMasteredItem(${jsSingleQuote(it.id)}); AlphabetVocab.refresh(); }" class="pill-btn px-2.5 py-1 text-[11px] font-extrabold ${isMastered ? 'bg-emerald-700 text-white' : 'bg-white border border-[#445E27]/25 text-[#1F261A]'}">${isMastered ? '✓ Thuộc' : '+ Thuộc'}</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${totalPages > 1 ? `
              <div class="flex items-center justify-between gap-2 pt-3 border-t border-[#445E27]/12 text-xs">
                <button type="button" ${state.page <= 1 ? 'disabled' : ''} onclick="AlphabetVocab.setPage(${state.page - 1})" class="pill-btn px-3 py-1.5 font-extrabold bg-white border border-[#445E27]/25 disabled:opacity-40">← Trước</button>
                <span class="font-extrabold text-[#525E48]">Trang ${state.page}/${totalPages} (${words.length} từ)</span>
                <button type="button" ${state.page >= totalPages ? 'disabled' : ''} onclick="AlphabetVocab.setPage(${state.page + 1})" class="pill-btn px-3 py-1.5 font-extrabold bg-white border border-[#445E27]/25 disabled:opacity-40">Sau →</button>
              </div>
            ` : ''}
          `}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="space-y-3.5">
        <div class="bento-card p-3.5 sm:p-5 space-y-3">
          <!-- Row 1: Compact Nav + Script Toggle + Source -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onclick="AlphabetVocab.unmount(); uiState.sec2SubTab=null; renderCurrentRoute(true);" class="pill-btn px-3 py-1.5 text-xs font-extrabold bg-white hover:bg-[#EEF1DC] border border-[#445E27]/25 text-[#1F261A]">← Mục 2</button>
            <div class="flex items-center gap-1.5 flex-wrap">
              <div class="inline-flex p-0.5 rounded-full bg-[#EEF1DC] border border-[#445E27]/15">
                <button type="button" onclick="AlphabetVocab.setScript('hira')" class="px-3 py-1 rounded-full text-xs font-extrabold transition ${state.script === 'hira' ? 'bg-[#445E27] text-white' : 'text-[#354B1D]'}">あ Hira</button>
                <button type="button" onclick="AlphabetVocab.setScript('kata')" class="px-3 py-1 rounded-full text-xs font-extrabold transition ${state.script === 'kata' ? 'bg-[#445E27] text-white' : 'text-[#354B1D]'}">ア Kata</button>
              </div>
              <select onchange="AlphabetVocab.setLevel(this.value)" class="px-2.5 py-1.5 rounded-full bg-white border border-[#445E27]/25 text-xs font-extrabold text-[#1F261A] max-w-[165px]">
                <option value="ALL" ${state.levelFilter === 'ALL' ? 'selected' : ''}>Tất cả (${buildCorpus().length})</option>
                <option value="N2" ${state.levelFilter === 'N2' ? 'selected' : ''}>Từ vựng N2</option>
                <option value="N3" ${state.levelFilter === 'N3' ? 'selected' : ''}>Tổng ôn N3</option>
                <option value="JUNBI" ${state.levelFilter === 'JUNBI' ? 'selected' : ''}>2.1 Junbi</option>
                <option value="TU" ${state.levelFilter === 'TU' ? 'selected' : ''}>Tủ JLPT</option>
              </select>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2">
            <h1 class="text-base sm:text-xl font-extrabold text-[#1F261A]">2.10 Từ vựng theo bảng chữ cái</h1>
            <button type="button" onclick="AlphabetVocab.toggleMobileGrid()" class="sm:hidden pill-btn px-2.5 py-1 text-[11px] font-extrabold bg-[#EEF1DC] text-[#354B1D] border border-[#445E27]/20">
              ${state.mobileGridOpen ? '▲ Thu gọn bảng' : '⌨️ Bảng 46 chữ'}
            </button>
          </div>

          <!-- Mobile Compact Horizontal Strip (Default on phones so list is visible immediately!) -->
          <div class="sm:hidden flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            ${activeChars.map((ch) => {
              const cnt = countMap[ch] || 0;
              const active = state.selectedChar === ch;
              return `
                <button type="button" onclick="AlphabetVocab.selectChar(${jsSingleQuote(ch)})" class="shrink-0 px-2.5 py-1.5 rounded-xl border text-center transition ${active ? 'bg-[#445E27] text-white border-[#354B1D]' : 'bg-white border-[#445E27]/20 text-[#1F261A]'}">
                  <span class="text-sm font-black jp-font">${ch}</span>
                  <span class="text-[10px] font-bold ml-0.5 ${active ? 'text-[#CBE3AE]' : 'text-[#525E48]'}">${cnt}</span>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Full Gojūon Grid: 2 balanced 5-column blocks (Seion + Dakuon/Handakuon) -->
          <div class="${state.mobileGridOpen ? 'grid' : 'hidden sm:grid'} grid-cols-1 lg:grid-cols-2 gap-3">
            <div class="rounded-2xl p-2.5 bg-[#F9FAF2]/70 dark:bg-white/5 border border-[#445E27]/12 space-y-1.5">
              <div class="text-[10px] font-black uppercase tracking-wide text-[#525E48] px-1">Âm cơ bản (${state.script === 'kata' ? 'ア〜ワ' : 'あ〜わ'})</div>
              <div class="grid grid-cols-5 gap-1.5">
                ${rows.slice(0, 10).flat().map((ch) => {
                  if (!ch) return '<div></div>';
                  const cnt = countMap[ch] || 0;
                  const active = state.selectedChar === ch;
                  return `
                    <button type="button" onclick="AlphabetVocab.selectChar(${jsSingleQuote(ch)})" class="py-1.5 px-1 rounded-xl border text-center transition ${active ? 'bg-[#445E27] text-white border-[#354B1D] shadow-sm' : (cnt > 0 ? 'bg-white hover:bg-[#EEF1DC] border-[#445E27]/20 text-[#1F261A]' : 'bg-white/40 border-[#445E27]/10 text-[#525E48]/45')}">
                      <div class="text-sm sm:text-base font-black jp-font leading-tight">${ch}</div>
                      <div class="text-[9px] font-bold ${active ? 'text-[#CBE3AE]' : 'text-[#525E48]'}">${getRomajiLabel(ch)}·${cnt}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
            <div class="rounded-2xl p-2.5 bg-[#F9FAF2]/70 dark:bg-white/5 border border-[#445E27]/12 space-y-1.5">
              <div class="text-[10px] font-black uppercase tracking-wide text-[#525E48] px-1">Âm đục &amp; Bán đục (${state.script === 'kata' ? 'ガ〜ポ' : 'が〜ぽ'})</div>
              <div class="grid grid-cols-5 gap-1.5">
                ${rows.slice(10).flat().map((ch) => {
                  if (!ch) return '<div></div>';
                  const cnt = countMap[ch] || 0;
                  const active = state.selectedChar === ch;
                  return `
                    <button type="button" onclick="AlphabetVocab.selectChar(${jsSingleQuote(ch)})" class="py-1.5 px-1 rounded-xl border text-center transition ${active ? 'bg-[#445E27] text-white border-[#354B1D] shadow-sm' : (cnt > 0 ? 'bg-white hover:bg-[#EEF1DC] border-[#445E27]/20 text-[#1F261A]' : 'bg-white/40 border-[#445E27]/10 text-[#525E48]/45')}">
                      <div class="text-sm sm:text-base font-black jp-font leading-tight">${ch}</div>
                      <div class="text-[9px] font-bold ${active ? 'text-[#CBE3AE]' : 'text-[#525E48]'}">${getRomajiLabel(ch)}·${cnt}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Search + Single-Row Scrollable Study Mode Tabs -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#445E27]/12">
            <input type="text" value="${escapeHtml(state.search)}" oninput="AlphabetVocab.setSearch(this.value)" placeholder="Lọc nhanh trong chữ 「${state.selectedChar}」..." class="w-full sm:max-w-xs px-3.5 py-2 rounded-full bg-white border border-[#445E27]/25 text-xs font-semibold text-[#1F261A]" />
            <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              ${[['list', '📋 Danh sách'], ['flashcard', '🃏 Flashcard'], ['quiz', '🎯 Trắc nghiệm'], ['typing', '⌨️ Luyện gõ']].map(([m, lbl]) => `
                <button type="button" onclick="AlphabetVocab.setMode('${m}')" class="pill-btn shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-extrabold ${state.viewMode === m ? 'forest-pill-btn' : 'bg-white border border-[#445E27]/20 text-[#1F261A]'}">${lbl}</button>
              `).join('')}
            </div>
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  window.AlphabetVocab = {
    mount(el) { render(el); },
    unmount() { stopShadowing(false); },
    refresh() { render(); },
    setScript(sc) {
      stopShadowing(false);
      state.script = sc === 'kata' ? 'kata' : 'hira';
      state.selectedChar = state.script === 'kata' ? 'ア' : 'あ';
      state.page = 1;
      render();
    },
    selectChar(ch) {
      stopShadowing(false);
      state.selectedChar = ch;
      state.page = 1;
      state.shadowDoneSet.clear();
      render();
    },
    setLevel(lv) {
      stopShadowing(false);
      state.levelFilter = lv;
      state.page = 1;
      render();
    },
    setMode(m) {
      stopShadowing(false);
      state.viewMode = m;
      render();
    },
    setSearch(q) {
      stopShadowing(false);
      state.search = q;
      state.page = 1;
      render();
    },
    openPassive() {
      stopShadowing(false);
      const words = getWordsForSelectedChar();
      if (typeof window.openPassiveAudioPlayer === 'function') {
        window.openPassiveAudioPlayer({
          customItems: words,
          title: `2.10 ${state.script === 'kata' ? 'Katakana' : 'Hiragana'} 「${state.selectedChar}」`
        });
      }
    },
    openWriting() {
      stopShadowing(false);
      const words = getWordsForSelectedChar();
      if (typeof window.openWritingForDeck === 'function') {
        window.openWritingForDeck({
          customItems: words,
          title: `2.10 ${state.script === 'kata' ? 'Katakana' : 'Hiragana'} 「${state.selectedChar}」`
        });
      }
    },
    setPage(p) {
      stopShadowing(false);
      state.page = Math.max(1, p);
      render();
    },
    toggleMobileGrid() {
      state.mobileGridOpen = !state.mobileGridOpen;
      render();
    },
    playGame(gameType) {
      stopShadowing(false);
      window._pendingAlphaGameChar = kataToHira(state.selectedChar);
      if (gameType === 'shinobi') {
        if (typeof openShinobiBattleBeta === 'function') openShinobiBattleBeta();
      } else {
        if (typeof openSpaceVocabGameBeta === 'function') openSpaceVocabGameBeta();
      }
    },
    toggleShadowing() {
      if (state.shadowActive) {
        stopShadowing(true);
        return;
      }
      const words = getWordsForSelectedChar();
      const startIdx = (state.page - 1) * state.pageSize;
      const pageItems = words.slice(startIdx, startIdx + state.pageSize);
      if (!pageItems.length) return;
      state.shadowActive = true;
      state.shadowIdx = 0;
      state.shadowDoneSet.clear();
      render();
      runShadowStep(pageItems);
    }
  };
})();
