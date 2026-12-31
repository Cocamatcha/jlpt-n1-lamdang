/* ============================================================================
 * 2.7 NGỮ PHÁP N1 CHUYÊN SÂU (18 BÀI • 126 MẪU • 378 VÍ DỤ • 161 PHÂN BIỆT)
 * Lazy-loaded module for JLPT N1 — Furigana <ruby>, Highlight, TTS, Flashcard, Quiz, FSRS-6
 * ============================================================================ */
(function () {
  'use strict';

  const STATE = {
    host: null,
    data: null,
    flat: [],
    loading: false,
    error: null,
    bai: 'ALL',
    search: '',
    mode: 'list', // 'list' | 'flashcard' | 'quiz'
    showFurigana: true,
    fcIndex: 0,
    fcFlipped: false,
    quizItems: [],
    quizIdx: 0,
    quizAnswered: null,
    quizScore: 0
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderRubyHtml(furiganaStr, plainStr, toDam, showFuri) {
    const raw = showFuri && furiganaStr ? furiganaStr : (plainStr || '');
    // Convert {漢字|かんじ} -> <ruby>漢字<rt>かんじ</rt></ruby>
    let html = esc(raw).replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '<ruby>$1<rt class="text-[10px] text-[#525E48] font-semibold">$2</rt></ruby>');
    if (toDam && toDam.trim()) {
      const target = esc(toDam.trim());
      if (html.includes(target)) {
        html = html.replace(target, '<mark class="px-1 py-0.5 rounded bg-emerald-100 text-emerald-900 font-extrabold">' + target + '</mark>');
      }
    }
    return html;
  }

  function speakText(text) {
    if (!text) return;
    try {
      if (typeof window.speakJapanese === 'function') {
        window.speakJapanese(text);
        return;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ja-JP';
        u.rate = 0.92;
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  function getAppStore() {
    try {
      if (typeof store !== 'undefined' && store) return store;
    } catch (_) {}
    return window.store || {};
  }

  function getSrsState(id) {
    try {
      const st = getAppStore();
      const srs = st?.srs?.[id];
      if (!srs) return 'new';
      if (srs.status === 'mastered' || (Number(srs.stability) >= 14) || (Number(srs.reps) >= 3 && Number(srs.intervalDays || 0) >= 6)) return 'mastered';
      return 'learning';
    } catch (_) {
      return 'new';
    }
  }

  function recordOutcome(item, isCorrect, rating, quizContext) {
    try {
      if (typeof window.recordSrsQuizOutcome === 'function') {
        window.recordSrsQuizOutcome(item.id, isCorrect, rating);
      }
      if (!isCorrect && typeof window.recordMistake === 'function') {
        const opts = (quizContext && Array.isArray(quizContext.options) && quizContext.options.length >= 2)
          ? quizContext.options.map(o => o.mau)
          : [item.mau, '（Đang ôn lại mẫu này）'];
        const ansIdx = (quizContext && Array.isArray(quizContext.options))
          ? Math.max(0, quizContext.options.findIndex(o => o.id === item.id))
          : 0;
        const promptTxt = (quizContext && quizContext.promptCau)
          ? quizContext.promptCau
          : `Mẫu ngữ pháp N1: ${item.mau} — ${(item.chi_tiet?.cau_truc || []).join(' / ')}`;
        window.recordMistake({
          id: item.id,
          prompt: promptTxt,
          options: opts,
          answerIndex: ansIdx,
          explanation: `${item.mau}: ${item.chi_tiet?.y_nghia || ''} (${item.chi_tiet?.sac_thai || ''})`
        }, '2.7 Ngữ pháp N1 (Bài ' + item.bai + ')', 'grammar');
      }
      if (typeof window.updateBadges === 'function') window.updateBadges();
    } catch (_) {}
  }

  function getFiltered() {
    const q = STATE.search.trim().toLowerCase();
    return STATE.flat.filter(it => {
      if (STATE.bai !== 'ALL' && String(it.bai) !== String(STATE.bai)) return false;
      if (!q) return true;
      const ct = it.chi_tiet || {};
      const hay = [
        it.mau,
        it.ghi_chu_ten || '',
        ct.y_nghia || '',
        (ct.cau_truc || []).join(' '),
        (ct.cach_dung || []).join(' '),
        ct.sac_thai || '',
        (ct.phan_biet || []).map(p => p.mau + ' ' + p.khac).join(' '),
        (ct.vi_du || []).map(v => v.cau + ' ' + v.ban_dich).join(' ')
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  function startQuiz() {
    const pool = getFiltered();
    const usable = pool.length >= 4 ? pool : STATE.flat;
    const shuffled = [...usable].sort(() => Math.random() - 0.5).slice(0, Math.min(10, usable.length));
    STATE.quizItems = shuffled.map(item => {
      const vds = item.chi_tiet?.vi_du || [];
      const vd = vds[Math.floor(Math.random() * vds.length)] || { cau: '', furigana: '', to_dam: '', ban_dich: '' };
      let promptCau = vd.cau || '';
      if (vd.to_dam && promptCau.includes(vd.to_dam)) {
        promptCau = promptCau.replace(vd.to_dam, '（　　　）');
      } else {
        promptCau = 'Chọn mẫu ngữ pháp có nghĩa: "' + (item.chi_tiet?.y_nghia || '') + '"';
      }
      const distractors = STATE.flat
        .filter(x => x.id !== item.id && x.mau !== item.mau)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [item, ...distractors].sort(() => Math.random() - 0.5);
      return { item, vd, promptCau, options };
    });
    STATE.quizIdx = 0;
    STATE.quizAnswered = null;
    STATE.quizScore = 0;
    STATE.mode = 'quiz';
    render();
  }

  function renderHeader(filtered) {
    const total = STATE.flat.length;
    const masteredCount = STATE.flat.filter(x => getSrsState(x.id) === 'mastered').length;
    const pct = total ? Math.round((masteredCount / total) * 100) : 0;
    const baiButtons = ['ALL', ...Array.from({ length: 18 }, (_, i) => String(i + 1))].map(b => {
      const active = String(STATE.bai) === b;
      const lbl = b === 'ALL' ? 'Tất cả (126)' : 'Bài ' + b;
      return `<button type="button" data-g18-bai="${b}" class="px-2.5 py-1 rounded-full text-xs font-extrabold transition ${active ? 'bg-[#445E27] text-white shadow-sm' : 'bg-white border border-[#445E27]/20 text-[#2E3A24] hover:bg-[#EEF1DC]'}">${lbl}</button>`;
    }).join('');

    return `
      <div class="bento-card p-5 space-y-4 mb-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold mb-1.5">
              📚 KHO NGỮ PHÁP N1 CHUYÊN SÂU • 18 BÀI • 126 MẪU • 378 VÍ DỤ
            </div>
            <h2 class="text-lg sm:text-xl font-extrabold text-[#1F261A]">2.7 Ngữ pháp N1 Chuyên sâu (Sắc thái &amp; Phân biệt)</h2>
            <p class="text-xs text-[#525E48] mt-0.5">Đầy đủ công thức, 3 câu ví dụ có Furigana + âm thanh, sắc thái văn phong &amp; 161 cặp phân biệt mẫu dễ nhầm.</p>
          </div>
          <div class="flex flex-col items-end gap-1.5">
            <div class="text-xs font-extrabold text-[#445E27]">Đã thuộc FSRS-6: ${masteredCount}/${total} (${pct}%)</div>
            <div class="w-40 h-2 rounded-full bg-[#E5E9D5] overflow-hidden">
              <div class="h-full bg-[#445E27] transition-all" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="flex-1 min-w-[200px]">
            <input id="n1g18-search" type="search" autocomplete="off" value="${esc(STATE.search)}" placeholder="Tìm mẫu ngữ pháp, nghĩa tiếng Việt, mẫu phân biệt..." class="w-full px-3.5 py-2 rounded-xl border border-[#445E27]/25 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#445E27]/30" />
          </div>
          <button type="button" data-g18-action="toggle-furi" class="px-3 py-2 rounded-xl text-xs font-extrabold border ${STATE.showFurigana ? 'bg-[#EEF1DC] border-[#445E27] text-[#2B3D18]' : 'bg-white border-[#445E27]/20 text-[#525E48]'}">
            ${STATE.showFurigana ? 'あ Furigana: BẬT' : 'あ Furigana: TẮT'}
          </button>
          <div class="inline-flex rounded-xl bg-[#EEF1DC] p-1 gap-1">
            <button type="button" data-g18-mode="list" class="px-3 py-1.5 rounded-lg text-xs font-extrabold ${STATE.mode === 'list' ? 'bg-[#445E27] text-white' : 'text-[#2E3A24]'}">📖 Danh sách (${filtered.length})</button>
            <button type="button" data-g18-mode="flashcard" class="px-3 py-1.5 rounded-lg text-xs font-extrabold ${STATE.mode === 'flashcard' ? 'bg-[#445E27] text-white' : 'text-[#2E3A24]'}">🃏 Flashcard</button>
            <button type="button" data-g18-mode="quiz" class="px-3 py-1.5 rounded-lg text-xs font-extrabold ${STATE.mode === 'quiz' ? 'bg-[#445E27] text-white' : 'text-[#2E3A24]'}">🎯 Trắc nghiệm</button>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5 pt-1">${baiButtons}</div>
      </div>
    `;
  }

  function renderList(filtered) {
    if (!filtered.length) {
      return `<div class="bento-card p-8 text-center text-sm font-bold text-[#525E48]">Không tìm thấy mẫu ngữ pháp nào phù hợp.</div>`;
    }
    return `<div class="grid grid-cols-1 gap-4">${filtered.map(item => {
      const ct = item.chi_tiet || {};
      const st = getSrsState(item.id);
      const stBadge = st === 'mastered'
        ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">✓ Đã thuộc</span>'
        : st === 'learning'
          ? '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">● Đang ôn</span>'
          : '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">Mới</span>';
      const cauTrucHtml = (ct.cau_truc || []).map(c => `<span class="inline-block px-2.5 py-1 rounded-lg bg-[#F4F6EA] border border-[#445E27]/20 text-xs font-extrabold text-[#2B3D18]">${esc(c)}</span>`).join(' ');
      const cachDungHtml = (ct.cach_dung || []).map(cd => `<li class="text-xs sm:text-sm text-[#2E3A24] leading-relaxed">${esc(cd)}</li>`).join('');
      const viDuHtml = (ct.vi_du || []).map((vd, idx) => `
        <div class="p-3 rounded-xl bg-[#FAFAF7] border border-[#445E27]/12 flex items-start justify-between gap-2.5">
          <div class="space-y-1 min-w-0">
            <div class="text-sm sm:text-[15px] font-bold text-[#1F261A] leading-loose">${idx + 1}. ${renderRubyHtml(vd.furigana, vd.cau, vd.to_dam, STATE.showFurigana)}</div>
            <div class="text-xs sm:text-[13px] text-[#525E48]">→ ${esc(vd.ban_dich)}</div>
          </div>
          <button type="button" data-g18-speak="${esc(vd.cau)}" class="shrink-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#445E27]/20 hover:bg-[#EEF1DC] text-xs font-extrabold text-[#2B3D18]" title="Nghe câu ví dụ">🔊</button>
        </div>
      `).join('');
      const phanBietHtml = (ct.phan_biet && ct.phan_biet.length) ? `
        <div class="p-3.5 rounded-xl bg-amber-50/80 border border-amber-300/60 space-y-1.5">
          <div class="text-xs font-extrabold text-amber-900">⚖️ Phân biệt mẫu dễ nhầm</div>
          ${ct.phan_biet.map(pb => `
            <div class="text-xs sm:text-[13px] text-amber-950 leading-relaxed">
              <span class="font-extrabold text-amber-900">${esc(pb.mau)}:</span> ${esc(pb.khac)}
            </div>
          `).join('')}
        </div>
      ` : '';

      return `
        <article class="bento-card p-5 space-y-3.5">
          <div class="flex flex-wrap items-start justify-between gap-2 border-b border-[#445E27]/12 pb-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2 py-0.5 rounded-md bg-[#445E27] text-white text-[11px] font-extrabold">Bài ${item.bai} • #${item.stt}</span>
                <h3 class="text-lg sm:text-xl font-black text-[#1F261A]">${esc(item.mau)}</h3>
                ${item.ghi_chu_ten ? `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-extrabold">${esc(item.ghi_chu_ten)}</span>` : ''}
                ${stBadge}
              </div>
              <div class="text-sm sm:text-base font-extrabold text-[#2D6A2E]">${esc(ct.y_nghia || '')}</div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-g18-speak="${esc(item.mau.replace(/[～〜~]/g, ''))}" class="px-2.5 py-1.5 rounded-lg bg-white border border-[#445E27]/20 hover:bg-[#EEF1DC] text-xs font-extrabold">🔊 Đọc mẫu</button>
              <button type="button" data-g18-master="${esc(item.id)}" class="px-2.5 py-1.5 rounded-lg ${st === 'mastered' ? 'bg-emerald-600 text-white' : 'bg-[#EEF1DC] text-[#2B3D18] hover:bg-[#dfe6c2]'} text-xs font-extrabold">${st === 'mastered' ? '✓ Đã thuộc' : '+ Đánh dấu thuộc'}</button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-[#525E48] mr-1">Cấu trúc:</span>
            ${cauTrucHtml}
          </div>

          <div class="space-y-1">
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#525E48]">Cách dùng &amp; Sắc thái</div>
            <ul class="list-disc pl-5 space-y-1">${cachDungHtml}</ul>
            ${ct.sac_thai ? `<div class="inline-flex items-center gap-1.5 mt-1 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900">🎨 Sắc thái: ${esc(ct.sac_thai)}</div>` : ''}
          </div>

          <div class="space-y-2">
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#525E48]">Ví dụ thực tế (${(ct.vi_du || []).length} câu)</div>
            ${viDuHtml}
          </div>

          ${phanBietHtml}
        </article>
      `;
    }).join('')}</div>`;
  }

  function renderFlashcard(filtered) {
    if (!filtered.length) {
      return `<div class="bento-card p-8 text-center text-sm font-bold text-[#525E48]">Không có thẻ nào trong bộ lọc hiện tại.</div>`;
    }
    if (STATE.fcIndex >= filtered.length) STATE.fcIndex = 0;
    const item = filtered[STATE.fcIndex];
    const ct = item.chi_tiet || {};
    const vd0 = (ct.vi_du || [])[0];

    return `
      <div class="bento-card p-6 max-w-2xl mx-auto space-y-4">
        <div class="flex items-center justify-between text-xs font-extrabold text-[#525E48]">
          <span>Thẻ ${STATE.fcIndex + 1} / ${filtered.length} • Bài ${item.bai}</span>
          <button type="button" data-g18-fc="flip" class="px-3 py-1 rounded-full bg-[#EEF1DC] text-[#2B3D18]">🔄 Lật thẻ</button>
        </div>

        <div data-g18-fc="flip" class="cursor-pointer min-h-[240px] rounded-2xl border-2 border-[#445E27]/20 bg-[#FAFAF7] p-6 flex flex-col justify-center items-center text-center space-y-3">
          ${!STATE.fcFlipped ? `
            <div class="text-xs font-extrabold uppercase tracking-wider text-[#525E48]">Mẫu ngữ pháp N1</div>
            <div class="text-2xl sm:text-3xl font-black text-[#1F261A]">${esc(item.mau)}</div>
            ${item.ghi_chu_ten ? `<span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">${esc(item.ghi_chu_ten)}</span>` : ''}
            <div class="flex flex-wrap justify-center gap-1.5 pt-2">
              ${(ct.cau_truc || []).map(c => `<span class="px-2.5 py-1 rounded-lg bg-white border border-[#445E27]/20 text-xs font-bold">${esc(c)}</span>`).join('')}
            </div>
            <div class="text-xs text-[#525E48] pt-3">Chạm vào thẻ để xem nghĩa, ví dụ &amp; phân biệt</div>
          ` : `
            <div class="text-xl font-black text-[#2D6A2E]">${esc(ct.y_nghia || '')}</div>
            <div class="text-xs sm:text-sm text-[#2E3A24] max-w-xl">${esc((ct.cach_dung || []).join(' '))}</div>
            ${ct.sac_thai ? `<div class="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900">🎨 ${esc(ct.sac_thai)}</div>` : ''}
            ${vd0 ? `
              <div class="w-full text-left p-3 rounded-xl bg-white border border-[#445E27]/15 space-y-1">
                <div class="text-sm font-bold leading-loose">${renderRubyHtml(vd0.furigana, vd0.cau, vd0.to_dam, STATE.showFurigana)}</div>
                <div class="text-xs text-[#525E48]">→ ${esc(vd0.ban_dich)}</div>
              </div>
            ` : ''}
            ${(ct.phan_biet && ct.phan_biet.length) ? `
              <div class="w-full text-left p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                <b>Phân biệt:</b> ${ct.phan_biet.map(p => `${esc(p.mau)} (${esc(p.khac)})`).join(' • ')}
              </div>
            ` : ''}
          `}
        </div>

        <div class="grid grid-cols-4 gap-2">
          <button type="button" data-g18-rate="1" class="py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-extrabold">1. Quên</button>
          <button type="button" data-g18-rate="2" class="py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-extrabold">2. Khó</button>
          <button type="button" data-g18-rate="3" class="py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-extrabold">3. Tốt</button>
          <button type="button" data-g18-rate="4" class="py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-extrabold">4. Dễ</button>
        </div>

        <div class="flex justify-between pt-1">
          <button type="button" data-g18-fc="prev" class="px-4 py-2 rounded-xl bg-white border border-[#445E27]/20 text-xs font-extrabold">← Thẻ trước</button>
          <button type="button" data-g18-speak="${esc(vd0 ? vd0.cau : item.mau)}" class="px-4 py-2 rounded-xl bg-[#EEF1DC] text-xs font-extrabold">🔊 Nghe ví dụ</button>
          <button type="button" data-g18-fc="next" class="px-4 py-2 rounded-xl bg-[#445E27] text-white text-xs font-extrabold">Thẻ sau →</button>
        </div>
      </div>
    `;
  }

  function renderQuiz() {
    if (!STATE.quizItems.length) {
      return `<div class="bento-card p-8 text-center"><button type="button" data-g18-action="restart-quiz" class="px-5 py-2.5 rounded-xl bg-[#445E27] text-white font-extrabold text-sm">Bắt đầu bài trắc nghiệm 10 câu</button></div>`;
    }
    if (STATE.quizIdx >= STATE.quizItems.length) {
      return `
        <div class="bento-card p-8 max-w-xl mx-auto text-center space-y-4">
          <div class="text-4xl">🏆</div>
          <h3 class="text-xl font-black text-[#1F261A]">Hoàn thành Trắc nghiệm Ngữ pháp N1!</h3>
          <div class="text-lg font-extrabold text-[#2D6A2E]">Kết quả: ${STATE.quizScore} / ${STATE.quizItems.length} câu đúng</div>
          <p class="text-xs text-[#525E48]">Tất cả kết quả đã được đồng bộ tự động vào FSRS-6 &amp; Sổ tay Câu Hay Sai.</p>
          <div class="flex justify-center gap-2 pt-2">
            <button type="button" data-g18-action="restart-quiz" class="px-5 py-2.5 rounded-xl bg-[#445E27] text-white text-xs font-extrabold">Làm bộ 10 câu mới</button>
            <button type="button" data-g18-mode="list" class="px-5 py-2.5 rounded-xl bg-white border border-[#445E27]/20 text-xs font-extrabold">Về danh sách</button>
          </div>
        </div>
      `;
    }
    const q = STATE.quizItems[STATE.quizIdx];
    const answered = STATE.quizAnswered;

    return `
      <div class="bento-card p-6 max-w-2xl mx-auto space-y-4">
        <div class="flex items-center justify-between text-xs font-extrabold text-[#525E48]">
          <span>Câu ${STATE.quizIdx + 1} / ${STATE.quizItems.length} • Bài ${q.item.bai}</span>
          <span>Điểm: ${STATE.quizScore}</span>
        </div>

        <div class="p-4 rounded-2xl bg-[#F4F6EA] border border-[#445E27]/20 space-y-1.5">
          <div class="text-base sm:text-lg font-extrabold text-[#1F261A] leading-relaxed">${esc(q.promptCau)}</div>
          ${q.vd.ban_dich ? `<div class="text-xs text-[#525E48]">💡 Gợi ý nghĩa: ${esc(q.vd.ban_dich)}</div>` : ''}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${q.options.map((opt, idx) => {
            let cls = 'bg-white border-[#445E27]/20 hover:bg-[#EEF1DC] text-[#1F261A]';
            if (answered !== null) {
              if (opt.id === q.item.id) cls = 'bg-emerald-100 border-emerald-600 text-emerald-950';
              else if (answered === opt.id) cls = 'bg-rose-100 border-rose-500 text-rose-950';
              else cls = 'bg-white/60 border-slate-200 text-slate-400';
            }
            return `
              <button type="button" data-g18-ans="${esc(opt.id)}" ${answered !== null ? 'disabled' : ''} class="p-3.5 rounded-xl border-2 text-left transition ${cls}">
                <div class="text-sm font-black">${idx + 1}. ${esc(opt.mau)}</div>
                ${answered !== null ? `<div class="text-[11px] font-semibold mt-0.5">${esc(opt.chi_tiet?.y_nghia || '')}</div>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        ${answered !== null ? `
          <div class="p-4 rounded-2xl bg-[#FAFAF7] border border-[#445E27]/20 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="text-xs font-extrabold ${answered === q.item.id ? 'text-emerald-700' : 'text-rose-700'}">
                ${answered === q.item.id ? '✓ Chính xác!' : '✕ Chưa đúng — Đáp án là: ' + esc(q.item.mau)}
              </div>
              <button type="button" data-g18-speak="${esc(q.vd.cau)}" class="px-2.5 py-1 rounded-lg bg-white border border-[#445E27]/20 text-xs font-extrabold">🔊 Nghe câu gốc</button>
            </div>
            <div class="text-sm font-bold leading-loose">${renderRubyHtml(q.vd.furigana, q.vd.cau, q.vd.to_dam, true)}</div>
            <div class="text-xs text-[#2E3A24]"><b>Cấu trúc:</b> ${esc((q.item.chi_tiet?.cau_truc || []).join(' / '))} — <b>Nghĩa:</b> ${esc(q.item.chi_tiet?.y_nghia || '')}</div>
            ${q.item.chi_tiet?.sac_thai ? `<div class="text-xs text-sky-900"><b>Sắc thái:</b> ${esc(q.item.chi_tiet.sac_thai)}</div>` : ''}
            <div class="pt-1 text-right">
              <button type="button" data-g18-action="next-quiz" class="px-5 py-2 rounded-xl bg-[#445E27] text-white text-xs font-extrabold">Câu tiếp theo →</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function bindEvents() {
    const host = STATE.host;
    if (!host) return;

    const searchEl = host.querySelector('#n1g18-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        STATE.search = e.target.value;
        STATE.fcIndex = 0;
        render();
        const nextEl = host.querySelector('#n1g18-search');
        if (nextEl) {
          nextEl.focus();
          nextEl.setSelectionRange(nextEl.value.length, nextEl.value.length);
        }
      });
    }

    host.querySelectorAll('[data-g18-bai]').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.bai = btn.getAttribute('data-g18-bai');
        STATE.fcIndex = 0;
        STATE.fcFlipped = false;
        if (STATE.mode === 'quiz') startQuiz();
        else render();
      });
    });

    host.querySelectorAll('[data-g18-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-g18-mode');
        if (m === 'quiz') startQuiz();
        else {
          STATE.mode = m;
          STATE.fcFlipped = false;
          render();
        }
      });
    });

    host.querySelectorAll('[data-g18-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-g18-action');
        if (act === 'toggle-furi') {
          STATE.showFurigana = !STATE.showFurigana;
          render();
        } else if (act === 'restart-quiz') {
          startQuiz();
        } else if (act === 'next-quiz') {
          STATE.quizIdx++;
          STATE.quizAnswered = null;
          render();
        }
      });
    });

    host.querySelectorAll('[data-g18-speak]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakText(btn.getAttribute('data-g18-speak'));
      });
    });

    host.querySelectorAll('[data-g18-master]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-g18-master');
        const item = STATE.flat.find(x => x.id === id);
        if (item) {
          recordOutcome(item, true, 4);
          render();
        }
      });
    });

    host.querySelectorAll('[data-g18-fc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-g18-fc');
        const filtered = getFiltered();
        if (act === 'flip') STATE.fcFlipped = !STATE.fcFlipped;
        else if (act === 'prev') { STATE.fcIndex = (STATE.fcIndex - 1 + filtered.length) % filtered.length; STATE.fcFlipped = false; }
        else if (act === 'next') { STATE.fcIndex = (STATE.fcIndex + 1) % filtered.length; STATE.fcFlipped = false; }
        render();
      });
    });

    host.querySelectorAll('[data-g18-rate]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rating = Number(btn.getAttribute('data-g18-rate'));
        const filtered = getFiltered();
        const item = filtered[STATE.fcIndex];
        if (item) recordOutcome(item, rating >= 3, rating);
        STATE.fcIndex = (STATE.fcIndex + 1) % Math.max(1, filtered.length);
        STATE.fcFlipped = false;
        render();
      });
    });

    host.querySelectorAll('[data-g18-ans]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (STATE.quizAnswered !== null) return;
        const chosenId = btn.getAttribute('data-g18-ans');
        const q = STATE.quizItems[STATE.quizIdx];
        STATE.quizAnswered = chosenId;
        const ok = chosenId === q.item.id;
        if (ok) STATE.quizScore++;
        recordOutcome(q.item, ok, ok ? 3 : 1, q);
        render();
      });
    });
  }

  function render() {
    if (!STATE.host) return;
    if (STATE.loading) {
      STATE.host.innerHTML = `<div class="bento-card p-8 text-center text-sm font-extrabold text-[#445E27]">⏳ Đang tải 18 Bài Ngữ pháp N1 Chuyên sâu (126 mẫu)...</div>`;
      return;
    }
    if (STATE.error) {
      STATE.host.innerHTML = `<div class="bento-card p-6 text-center text-sm font-bold text-rose-700">Lỗi tải dữ liệu Ngữ pháp N1: ${esc(STATE.error)}</div>`;
      return;
    }
    const filtered = getFiltered();
    let body = '';
    if (STATE.mode === 'list') body = renderList(filtered);
    else if (STATE.mode === 'flashcard') body = renderFlashcard(filtered);
    else body = renderQuiz();

    STATE.host.innerHTML = renderHeader(filtered) + body;
    bindEvents();
  }

  function loadData() {
    if (STATE.data) {
      render();
      return;
    }
    STATE.loading = true;
    render();
    fetch('./data/n1_grammar_18_bai.json?v=1')
      .then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(json => {
        STATE.data = json;
        const flat = [];
        (json.bai_hoc || []).forEach(b => {
          (b.mau_ngu_phap || []).forEach(m => {
            flat.push({
              id: 'n1g18_b' + b.bai + '_' + m.stt,
              bai: b.bai,
              stt: m.stt,
              mau: m.mau,
              ghi_chu_ten: m.ghi_chu_ten,
              chi_tiet: m.chi_tiet || {}
            });
          });
        });
        STATE.flat = flat;
        STATE.loading = false;
        render();
      })
      .catch(err => {
        STATE.loading = false;
        STATE.error = err.message || String(err);
        render();
      });
  }

  window.N1Grammar18View = {
    mount(host) {
      STATE.host = host;
      loadData();
    }
  };
})();
