/* ============================================================================
 * 4.7 PHÒNG THI THỬ CHUẨN JLPT N2 (ÁP LỰC THẬT • OMR • CHẤM ĐIỂM LIỆT 19/60)
 * - 2 Chế độ: Mini JLPT Chuẩn Cấu Trúc (35p / 35 câu) & Full Đọc–Ngữ–Từ (70p / 65 câu)
 * - Tự phân loại chuẩn 3 phần: Mojigoi (Từ vựng–Kanji), Bunpou (Ngữ pháp/★), Dokkai (Đọc hiểu)
 * - Đồng hồ đếm ngược đổi màu cảnh báo, Phiếu tô đáp án OMR, Cắm cờ 🚩, Lưu nháp sessionStorage
 * - Phiếu báo điểm chuẩn JLPT N2 (thang 60/phần, kiểm tra điểm liệt < 19/60, dự báo thang 180)
 * - Đồng bộ tự động câu sai vào Sổ tay Câu Hay Sai + FSRS-6 + Lịch sử thi (store.examHistory)
 * ============================================================================ */
(function () {
  'use strict';

  const DRAFT_KEY = 'jlpt_n2_exam_room_draft_v1';
  const HISTORY_LS_KEY = 'jlpt_n2_exam_history_v1';

  const PRESETS = {
    mini: {
      id: 'mini',
      name: 'Đề Rút Gọn Chuẩn Cấu Trúc (Mini JLPT)',
      minutes: 35,
      counts: { mojigoi: 15, bunpou: 12, dokkai: 8 },
      desc: '35 câu • 35 phút (15 Từ vựng–Kanji • 12 Ngữ pháp • 8 Đọc hiểu). Lý tưởng luyện cuối tuần.'
    },
    full: {
      id: 'full',
      name: 'Đề Full Áp Lực Phòng Thi (Đọc – Ngữ – Từ)',
      minutes: 70,
      counts: { mojigoi: 25, bunpou: 22, dokkai: 18, choukai: 0 },
      desc: '65 câu • 70 phút (25 Từ vựng–Kanji • 22 Ngữ pháp • 18 Đọc hiểu). Mô phỏng áp lực thi thật JLPT N2.'
    },
    full180: {
      id: 'full180',
      name: '🏆 Đề Chuẩn Full 180 Điểm (Đủ 4 Kỹ Năng + Nghe Chōkai)',
      minutes: 85,
      counts: { mojigoi: 22, bunpou: 18, dokkai: 15, choukai: 15 },
      desc: '70 câu • 85 phút (Ngôn ngữ 60đ • Đọc hiểu 60đ • Nghe hiểu Chōkai 60đ = 180/180 điểm thật, kiểm tra điểm liệt cả 3 phần!).'
    }
  };

  const state = {
    view: 'lobby',          // 'lobby' | 'exam' | 'result'
    exam: null,             // { presetId, title, questions, answers, flags, startedAt, endAt, curIdx, activeSection, submitted, result }
    mobileOmrOpen: false,
    reviewFilter: 'wrong',  // 'wrong' | 'all'
    timerId: null
  };

  let mountEl = null;

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function loadHistory() {
    if (typeof store !== 'undefined' && Array.isArray(store.examHistory)) return store.examHistory;
    try {
      const raw = localStorage.getItem(HISTORY_LS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (typeof store !== 'undefined') store.examHistory = Array.isArray(parsed) ? parsed : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistory(list) {
    const trimmed = (list || []).slice(0, 30);
    if (typeof store !== 'undefined') store.examHistory = trimmed;
    try { localStorage.setItem(HISTORY_LS_KEY, JSON.stringify(trimmed)); } catch (_) {}
    if (typeof saveStore === 'function') saveStore();
  }

  function saveDraft() {
    if (!state.exam || state.exam.submitted) {
      try { sessionStorage.removeItem(DRAFT_KEY); } catch (_) {}
      return;
    }
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(state.exam)); } catch (_) {}
  }

  function loadDraft() {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && !parsed.submitted && Array.isArray(parsed.questions) && parsed.questions.length) {
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function classifyQuestion(q) {
    const src = String(q.sourceLabel || '').toLowerCase();
    const prompt = String(q.prompt || '');
    const qType = String(q.qType || '').toLowerCase();
    if (q.passageJp || /đọc hiểu|dokkai|đoạn văn/i.test(src)) return 'dokkai';
    if (prompt.includes('★') || qType === 'star' || /ngữ pháp|bunpou|grammar|dấu ★/i.test(src)) return 'bunpou';
    if (/từ vựng|kanji|chữ hán|mojigoi|đồng nghĩa|cách đọc/i.test(src)) return 'mojigoi';
    // Heuristic theo độ dài câu & khoảng trống
    if (prompt.includes('（') && prompt.includes('）') && prompt.length > 26) return 'bunpou';
    return 'mojigoi';
  }

  function collectDokkaiQuestions() {
    const out = [];
    // Ưu tiên 1: Kho Đọc hiểu Triết học & Bình luận N1 chính gốc
    if (window.N1DokkaiMastery && typeof window.N1DokkaiMastery.getExamPassages === 'function') {
      window.N1DokkaiMastery.getExamPassages().forEach((p) => out.push(p));
    }
    try {
      if (typeof getBonusReadingCurriculum === 'function') {
        const units = getBonusReadingCurriculum() || [];
        units.forEach((u) => {
          const passages = Array.isArray(u.passages) ? u.passages : [];
          const qs = Array.isArray(u.questions) ? u.questions : [];
          qs.forEach((q, idx) => {
            if (!q || !q.prompt || !Array.isArray(q.options) || q.options.length < 2) return;
            const pObj = passages[typeof q.passageIndex === 'number' ? q.passageIndex : idx] || passages[0] || null;
            out.push({
              id: q.id || `dok_${u.id}_${idx + 1}`,
              section: 'dokkai',
              sourceLabel: `Đọc hiểu • ${u.badge || u.title || 'N2'}`,
              passageTitle: pObj ? (pObj.title || '') : '',
              passageJp: pObj ? (pObj.jp || '') : '',
              passageVi: pObj ? (pObj.vi || '') : '',
              prompt: q.prompt,
              questionVi: q.questionVi || '',
              options: [...q.options],
              answerIndex: Number(q.answerIndex) || 0,
              explanation: q.explanation || '',
              quote: q.quote || ''
            });
          });
        });
      }
    } catch (_) {}
    return out;
  }

  function buildExamPaper(presetId) {
    const preset = PRESETS[presetId] || PRESETS.mini;
    const allSec4 = typeof getAllSec4ExamQuestions === 'function' ? (getAllSec4ExamQuestions() || []) : [];

    const mojiPool = [];
    const bunpouPool = [];
    const dokkaiPool = collectDokkaiQuestions();

    allSec4.forEach((q) => {
      const cat = classifyQuestion(q);
      const item = {
        id: q.id,
        section: cat,
        sourceLabel: q.sourceLabel || 'Kho đề N2',
        prompt: q.prompt,
        underlineWord: q.underlineWord || '',
        options: [...q.options],
        answerIndex: Number(q.answerIndex) || 0,
        explanation: q.explanation || '',
        sentenceVi: q.sentenceVi || '',
        passageTitle: q.passageTitle || '',
        passageJp: q.passageJp || '',
        passageVi: q.passageVi || ''
      };
      if (cat === 'dokkai') dokkaiPool.push(item);
      else if (cat === 'bunpou') bunpouPool.push(item);
      else mojiPool.push(item);
    });

    const pickedMoji = shuffle(mojiPool).slice(0, preset.counts.mojigoi).map((x) => ({ ...x, section: 'mojigoi' }));
    const pickedBunpou = shuffle(bunpouPool).slice(0, preset.counts.bunpou).map((x) => ({ ...x, section: 'bunpou' }));
    let pickedDokkai = shuffle(dokkaiPool).slice(0, preset.counts.dokkai).map((x) => ({ ...x, section: 'dokkai' }));

    // Nếu kho dokkai ít hơn số lượng mục tiêu, bổ sung thêm câu đọc/ngữ cảnh dài từ bunpou để luôn đủ đề
    if (pickedDokkai.length < preset.counts.dokkai) {
      const used = new Set([...pickedMoji, ...pickedBunpou, ...pickedDokkai].map((x) => x.id));
      const extras = shuffle(bunpouPool).filter((x) => !used.has(x.id)).slice(0, preset.counts.dokkai - pickedDokkai.length)
        .map((x) => ({ ...x, section: 'dokkai' }));
      pickedDokkai = [...pickedDokkai, ...extras];
    }

    // Phần 4: Nghe hiểu Chōkai (nếu đề có Chōkai)
    let pickedChoukai = [];
    if (preset.counts.choukai > 0 && window.ChoukaiStudio && typeof window.ChoukaiStudio.getExamBank === 'function') {
      const ckPool = shuffle(window.ChoukaiStudio.getExamBank());
      pickedChoukai = ckPool.slice(0, preset.counts.choukai).map((c) => ({
        id: c.id,
        section: 'choukai',
        sourceLabel: c.mondaiLabel || 'Nghe hiểu Chōkai',
        prompt: c.prompt,
        questionVi: c.promptVi || '',
        lines: c.lines || [],
        options: [...c.options],
        answerIndex: Number(c.answerIndex) || 0,
        explanation: c.explanation || ''
      }));
    }

    const questions = [...pickedMoji, ...pickedBunpou, ...pickedDokkai, ...pickedChoukai];
    const now = Date.now();
    return {
      presetId: preset.id,
      title: preset.name,
      durationMins: preset.minutes,
      questions,
      answers: {},
      flags: {},
      startedAt: now,
      endAt: now + preset.minutes * 60 * 1000,
      curIdx: 0,
      submitted: false,
      result: null
    };
  }

  function clearTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer() {
    clearTimer();
    state.timerId = setInterval(() => {
      if (!state.exam || state.exam.submitted) {
        clearTimer();
        return;
      }
      const remSec = Math.max(0, Math.ceil((state.exam.endAt - Date.now()) / 1000));
      const el = document.getElementById('exam-room-clock');
      if (el) {
        el.textContent = formatClock(remSec);
        el.className = clockBadgeClass(remSec);
      }
      if (remSec <= 0) {
        clearTimer();
        if (typeof showToast === 'function') showToast('⏰ Đã hết giờ làm bài! Hệ thống tự động nộp bài & chấm điểm.', 'info');
        submitExam(true);
      }
    }, 1000);
  }

  function formatClock(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function clockBadgeClass(remSec) {
    if (remSec <= 180) return 'px-3 py-1.5 rounded-full bg-rose-600 text-white font-black text-sm animate-pulse';
    if (remSec <= 600) return 'px-3 py-1.5 rounded-full bg-amber-500 text-[#1A2416] font-black text-sm';
    return 'px-3 py-1.5 rounded-full bg-[#354B1D] text-white font-black text-sm';
  }

  function startExam(presetId) {
    if (presetId === 'full180' && !(window.ChoukaiStudio && typeof window.ChoukaiStudio.getExamBank === 'function')) {
      let sc = document.getElementById('choukai-studio-script');
      if (sc) sc.remove();
      sc = document.createElement('script');
      sc.id = 'choukai-studio-script';
      sc.src = './data/choukai_studio.js?v=1';
      sc.onload = function () { startExam('full180'); };
      document.body.appendChild(sc);
      if (typeof showToast === 'function') showToast('🎧 Đang nạp kho đề Nghe hiểu Chōkai N2...', 'info');
      return;
    }
    const paper = buildExamPaper(presetId);
    if (!paper.questions.length) {
      if (typeof showToast === 'function') showToast('Chưa nạp đủ kho câu hỏi Mục 4 để tạo đề thi.', 'error');
      return;
    }
    state.exam = paper;
    state.view = 'exam';
    state.mobileOmrOpen = false;
    document.body.classList.add('zen-auto-quiet');
    saveDraft();
    startTimer();
    render();
  }

  function resumeDraft() {
    const draft = loadDraft();
    if (!draft) return;
    state.exam = draft;
    state.view = 'exam';
    startTimer();
    render();
  }

  function submitExam(force = false) {
    const ex = state.exam;
    if (!ex || ex.submitted) return;
    const total = ex.questions.length;
    const answered = Object.keys(ex.answers).length;
    if (!force && answered < total) {
      const ok = window.confirm(`Bạn mới tô ${answered}/${total} câu (còn ${total - answered} câu chưa chọn). Bạn có chắc chắn muốn nộp bài ngay không?`);
      if (!ok) return;
    }

    clearTimer();
    ex.submitted = true;
    const elapsedSec = Math.max(1, Math.min(ex.durationMins * 60, Math.round((Date.now() - ex.startedAt) / 1000)));

    const stats = {
      mojigoi: { correct: 0, total: 0 },
      bunpou: { correct: 0, total: 0 },
      dokkai: { correct: 0, total: 0 },
      choukai: { correct: 0, total: 0 }
    };

    ex.questions.forEach((q, idx) => {
      const sec = stats[q.section] ? q.section : 'mojigoi';
      stats[sec].total++;
      const picked = ex.answers[idx];
      const isCorrect = picked === q.answerIndex;
      if (isCorrect) {
        stats[sec].correct++;
      } else if (typeof recordMistake === 'function') {
        try {
          recordMistake({
            id: q.id,
            prompt: q.prompt,
            underlineWord: q.underlineWord || '',
            options: q.options,
            answerIndex: q.answerIndex,
            explanation: q.explanation || '',
            sentenceVi: q.sentenceVi || '',
            qType: q.section
          }, `4.7 Phòng thi (${ex.presetId.toUpperCase()})`, 'exam', q.passageJp ? { title: q.passageTitle, jp: q.passageJp } : null);
        } catch (_) {}
      }
      if (q.id && typeof recordSrsQuizOutcome === 'function') {
        try { recordSrsQuizOutcome(q.id, isCorrect); } catch (_) {}
      }
      if (typeof recordQuizMetric === 'function') {
        try { recordQuizMetric(isCorrect, q.section === 'dokkai' ? 'reading' : (q.section === 'bunpou' ? 'grammar' : 'vocab')); } catch (_) {}
      }
    });

    const langCorrect = stats.mojigoi.correct + stats.bunpou.correct;
    const langTotal = Math.max(1, stats.mojigoi.total + stats.bunpou.total);
    const dokCorrect = stats.dokkai.correct;
    const dokTotal = Math.max(1, stats.dokkai.total);
    const hasChoukai = stats.choukai.total > 0;
    const ckCorrect = stats.choukai.correct;
    const ckTotal = Math.max(1, stats.choukai.total);

    // Quy đổi chuẩn JLPT N2 (Ngôn ngữ 60đ, Đọc hiểu 60đ, Nghe hiểu 60đ; điểm liệt mỗi phần < 19/60)
    const scoreLang = Math.round((langCorrect / langTotal) * 60);
    const scoreDok = Math.round((dokCorrect / dokTotal) * 60);
    const scoreChoukai = hasChoukai ? Math.round((ckCorrect / ckTotal) * 60) : Math.round((scoreLang + scoreDok) / 2);
    const total120 = scoreLang + scoreDok;
    const projected180 = total120 + scoreChoukai;
    const failedLang = scoreLang < 19;
    const failedDok = scoreDok < 19;
    const failedChoukai = hasChoukai && scoreChoukai < 19;
    const passed = !failedLang && !failedDok && !failedChoukai && projected180 >= 100;

    document.body.classList.remove('zen-auto-quiet');
    if (window.ChoukaiStudio && typeof window.ChoukaiStudio.stop === 'function') window.ChoukaiStudio.stop();

    ex.result = {
      stats,
      correctAll: langCorrect + dokCorrect + ckCorrect,
      totalAll: total,
      scoreLang,
      scoreDok,
      scoreChoukai,
      hasChoukai,
      total120,
      projected180,
      failedLang,
      failedDok,
      failedChoukai,
      passed,
      elapsedSec,
      date: typeof getTodayStr === 'function' ? getTodayStr() : new Date().toISOString().slice(0, 10)
    };

    try { sessionStorage.removeItem(DRAFT_KEY); } catch (_) {}

    const hist = loadHistory();
    hist.unshift({
      date: ex.result.date,
      presetId: ex.presetId,
      title: ex.title,
      correctAll: ex.result.correctAll,
      totalAll: ex.result.totalAll,
      scoreLang,
      scoreDok,
      projected180,
      passed,
      elapsedSec
    });
    saveHistory(hist);

    state.view = 'result';
    state.reviewFilter = 'wrong';
    render();
  }

  function renderLobby() {
    const draft = loadDraft();
    const hist = loadHistory();

    return `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#445E27]/15">
          <button type="button" onclick="uiState.sec4SubTab=null; renderCurrentRoute(true);" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold bg-white dark:bg-white/10 border border-[#445E27]/20">← Về Mục 4 • Ôn luyện thi</button>
          <span class="px-3 py-1 rounded-full bg-rose-100 text-rose-900 text-[11px] font-black">🎯 CHUẨN ĐỖ JLPT N1: ≥ 100/180 • KHÔNG LIỆT &lt; 19/60</span>
        </div>

        <div class="bento-card p-5 sm:p-6 space-y-2">
          <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[10px] font-black uppercase">4.7 • PHÒNG THI THỬ ÁP LỰC THẬT JLPT N1</span>
          <h1 class="text-2xl font-black text-[#1F261A] dark:text-white">Phòng Thi Chuẩn JLPT N1 (Mốc Đỗ 100/180 &amp; Phiếu Tô OMR)</h1>
          <p class="text-xs sm:text-sm text-[#525E48] dark:text-slate-300">
            Rút đề ngẫu nhiên chuẩn 3 phần (<b>Từ vựng–Kanji • Ngữ pháp–Dấu ★ • Đọc hiểu</b>), bấm giờ đếm ngược liên tục, khóa đáp án khi đang thi và xuất phiếu báo điểm chuẩn quy chế điểm liệt JLPT.
          </p>
        </div>

        ${draft ? `
          <div class="rounded-2xl p-4 bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="text-sm font-black text-amber-950 dark:text-amber-200">📝 Bạn đang có 1 bài thi làm dở (${Object.keys(draft.answers || {}).length}/${draft.questions.length} câu)</div>
              <div class="text-xs text-amber-800 dark:text-amber-300">${esc(draft.title)} — Bấm tiếp tục để không mất kết quả.</div>
            </div>
            <button type="button" onclick="JlptExamRoom.resume()" class="pill-btn px-5 py-2 text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-[#1A2416]">▶ Tiếp tục làm bài</button>
          </div>
        ` : ''}

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${Object.values(PRESETS).map((p) => `
            <article class="bento-card p-5 flex flex-col justify-between gap-4 border-2 hover:border-[#445E27]/50 transition">
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[10px] font-black uppercase">${p.id === 'full' ? '🔥 ÁP LỰC THẬT' : '⚡ GỌN NHẸ'}</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">⏱ ${p.minutes} phút</span>
                </div>
                <h2 class="text-lg font-black text-[#1F261A] dark:text-white">${esc(p.name)}</h2>
                <p class="text-xs text-[#525E48] dark:text-slate-300 leading-relaxed">${esc(p.desc)}</p>
                <div class="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold">
                  <span class="px-2 py-0.5 rounded-lg bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/15">Từ vựng–Kanji: ${p.counts.mojigoi}</span>
                  <span class="px-2 py-0.5 rounded-lg bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/15">Ngữ pháp: ${p.counts.bunpou}</span>
                  <span class="px-2 py-0.5 rounded-lg bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/15">Đọc hiểu: ${p.counts.dokkai}</span>
                </div>
              </div>
              <button type="button" onclick="JlptExamRoom.start('${p.id}')" class="pill-btn w-full py-2.5 text-xs font-extrabold forest-pill-btn">🚀 Vào Phòng Thi Ngay →</button>
            </article>
          `).join('')}
        </div>

        ${hist.length ? `
          <section class="bento-card p-5 space-y-3">
            <div class="text-sm font-black text-[#1F261A] dark:text-white">📊 Lịch sử các lần thi thử gần đây (${hist.length} lượt)</div>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead>
                  <tr class="border-b border-[#445E27]/15 text-[#525E48] dark:text-slate-300">
                    <th class="py-2 pr-2">Ngày</th>
                    <th class="py-2 pr-2">Đề thi</th>
                    <th class="py-2 pr-2">Số câu đúng</th>
                    <th class="py-2 pr-2">Ngôn ngữ</th>
                    <th class="py-2 pr-2">Đọc hiểu</th>
                    <th class="py-2 pr-2">Dự báo /180</th>
                    <th class="py-2">Kết quả</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#445E27]/10">
                  ${hist.slice(0, 10).map((h) => `
                    <tr>
                      <td class="py-2 pr-2 font-bold">${esc(h.date)}</td>
                      <td class="py-2 pr-2 font-bold">${h.presetId === 'full' ? 'Full 65c' : 'Mini 35c'}</td>
                      <td class="py-2 pr-2">${h.correctAll}/${h.totalAll}</td>
                      <td class="py-2 pr-2 font-black ${h.scoreLang < 19 ? 'text-rose-600' : 'text-emerald-700'}">${h.scoreLang}/60</td>
                      <td class="py-2 pr-2 font-black ${h.scoreDok < 19 ? 'text-rose-600' : 'text-emerald-700'}">${h.scoreDok}/60</td>
                      <td class="py-2 pr-2 font-black">${h.projected180}/180</td>
                      <td class="py-2"><span class="px-2 py-0.5 rounded-full text-[10px] font-black ${h.passed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-800'}">${h.passed ? '✓ ĐẠT' : '✗ CHƯA ĐẠT'}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </section>
        ` : ''}
      </div>
    `;
  }

  function renderExamView() {
    const ex = state.exam;
    const total = ex.questions.length;
    const q = ex.questions[ex.curIdx];
    const picked = ex.answers[ex.curIdx];
    const isFlagged = !!ex.flags[ex.curIdx];
    const answeredCount = Object.keys(ex.answers).length;
    const remSec = Math.max(0, Math.ceil((ex.endAt - Date.now()) / 1000));

    const secNames = {
      mojigoi: 'Phần 1 • Từ vựng & Chữ Hán',
      bunpou: 'Phần 2 • Ngữ pháp & Dấu ★',
      dokkai: 'Phần 3 • Đọc hiểu',
      choukai: 'Phần 4 • Nghe hiểu Chōkai'
    };

    const omrGridHtml = `
      <div class="space-y-3">
        <div class="flex items-center justify-between text-xs font-black">
          <span>📋 Phiếu tô OMR</span>
          <span class="text-emerald-700 dark:text-emerald-300">${answeredCount}/${total} câu</span>
        </div>
        <div class="grid grid-cols-5 gap-1.5">
          ${ex.questions.map((item, i) => {
            const ans = typeof ex.answers[i] !== 'undefined';
            const flg = !!ex.flags[i];
            const cur = i === ex.curIdx;
            let cls = 'bg-white dark:bg-white/10 border-[#445E27]/20 text-[#1F261A] dark:text-white';
            if (ans) cls = 'bg-emerald-600 border-emerald-700 text-white';
            if (flg) cls = 'bg-amber-400 border-amber-500 text-[#1A2416]';
            if (cur) cls += ' ring-2 ring-[#354B1D] dark:ring-emerald-300 scale-105';
            return `
              <button type="button" onclick="JlptExamRoom.jump(${i})" class="h-8 rounded-lg border text-xs font-black transition ${cls}">
                ${i + 1}${flg ? '🚩' : ''}
              </button>
            `;
          }).join('')}
        </div>
        <div class="flex flex-wrap gap-2 text-[10px] font-bold opacity-80 pt-1">
          <span>⬜ Chưa tô</span>
          <span>🟩 Đã tô</span>
          <span>🟨 Cắm cờ 🚩</span>
        </div>
        <button type="button" onclick="JlptExamRoom.submit()" class="pill-btn w-full py-2.5 text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white">✓ Nộp bài &amp; Chấm điểm</button>
      </div>
    `;

    return `
      <div class="space-y-4">
        <!-- Sticky Exam Bar -->
        <div class="sticky top-2 z-30 bento-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-md">
          <div class="flex items-center gap-2 min-w-0">
            <span id="exam-room-clock" class="${clockBadgeClass(remSec)}">⏱ ${formatClock(remSec)}</span>
            <span class="text-xs font-black truncate hidden sm:inline">${esc(secNames[q.section] || '')}</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="JlptExamRoom.toggleMobileOmr()" class="lg:hidden pill-btn px-3 py-1.5 text-xs font-extrabold bg-[#EEF1DC] text-[#283A18] border border-[#445E27]/25">📋 Phiếu tô (${answeredCount}/${total})</button>
            <button type="button" onclick="JlptExamRoom.submit()" class="pill-btn px-4 py-1.5 text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white">Nộp bài</button>
          </div>
        </div>

        ${state.mobileOmrOpen ? `<div class="lg:hidden bento-card p-4">${omrGridHtml}</div>` : ''}

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <!-- Main Question Area -->
          <div class="lg:col-span-8 bento-card p-4 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#445E27]/15">
              <div class="flex items-center gap-2">
                <span class="px-3 py-1 rounded-full bg-[#354B1D] text-white text-xs font-black">Câu ${ex.curIdx + 1} / ${total}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-[#EEF1DC] text-[#354B1D] text-[10px] font-extrabold">${esc(secNames[q.section] || '')}</span>
              </div>
              <button type="button" onclick="JlptExamRoom.toggleFlag(${ex.curIdx})" class="pill-btn px-3 py-1 text-xs font-extrabold border ${isFlagged ? 'bg-amber-400 border-amber-500 text-[#1A2416]' : 'bg-white dark:bg-white/10 border-[#445E27]/20'}">
                ${isFlagged ? '🚩 Đã cắm cờ' : '🏳 Cắm cờ phân vân'}
              </button>
            </div>

            ${q.section === 'choukai' && Array.isArray(q.lines) ? `
              <div class="rounded-2xl p-4 bg-gradient-to-r from-[#1A2B18] to-[#2B4624] text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div class="text-xs font-black text-emerald-300 uppercase">🎧 Đề Nghe hiểu Chōkai (Ẩn Script khi đang thi)</div>
                  <div class="text-xs opacity-85">Bấm phát âm thanh hội thoại rồi chọn đáp án bên dưới.</div>
                </div>
                <button type="button" onclick="JlptExamRoom.playChoukai(${ex.curIdx})" class="px-5 py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#122011] text-xs font-black">▶ Nghe đoạn hội thoại</button>
              </div>
            ` : ''}

            ${q.passageJp ? `
              <div class="rounded-2xl p-4 bg-[#F9FAF2] dark:bg-white/5 border border-[#445E27]/20 space-y-2 max-h-72 overflow-y-auto">
                ${q.passageTitle ? `<div class="text-xs font-black text-[#445E27] dark:text-emerald-300">${esc(q.passageTitle)}</div>` : ''}
                <div class="text-sm jp-font leading-relaxed whitespace-pre-line text-[#1F261A] dark:text-slate-100">${esc(q.passageJp)}</div>
              </div>
            ` : ''}

            <div class="rounded-2xl p-4 bg-[#EEF1DC]/60 dark:bg-white/5 border border-[#445E27]/15 text-base sm:text-lg font-extrabold jp-font text-[#1F261A] dark:text-white leading-relaxed">
              ${esc(q.prompt)}
            </div>

            <div class="space-y-2.5">
              ${q.options.map((opt, oi) => {
                const sel = picked === oi;
                return `
                  <button type="button" onclick="JlptExamRoom.pick(${ex.curIdx}, ${oi})" class="w-full text-left p-3.5 rounded-2xl border-2 transition font-bold text-sm sm:text-base flex items-center gap-3 ${sel ? 'bg-[#354B1D] border-[#354B1D] text-white shadow-sm' : 'bg-white dark:bg-white/5 border-[#445E27]/18 hover:border-[#445E27]/55 text-[#1F261A] dark:text-white'}">
                    <span class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${sel ? 'bg-emerald-400 text-[#122011]' : 'bg-black/5 dark:bg-white/10'}">${oi + 1}</span>
                    <span class="jp-font">${esc(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="flex items-center justify-between gap-2 pt-2 border-t border-[#445E27]/12">
              <button type="button" ${ex.curIdx <= 0 ? 'disabled' : ''} onclick="JlptExamRoom.jump(${ex.curIdx - 1})" class="pill-btn px-4 py-2 text-xs font-extrabold bg-white dark:bg-white/10 border border-[#445E27]/20 disabled:opacity-40">← Câu trước</button>
              <button type="button" ${ex.curIdx >= total - 1 ? 'disabled' : ''} onclick="JlptExamRoom.jump(${ex.curIdx + 1})" class="pill-btn px-5 py-2 text-xs font-extrabold forest-pill-btn disabled:opacity-40">Câu tiếp theo →</button>
            </div>
          </div>

          <!-- Desktop OMR Sidebar -->
          <aside class="hidden lg:block lg:col-span-4 bento-card p-4 sticky top-20">
            ${omrGridHtml}
          </aside>
        </div>
      </div>
    `;
  }

  function renderResultView() {
    const ex = state.exam;
    const r = ex.result;
    const minsUsed = Math.floor(r.elapsedSec / 60);
    const secsUsed = r.elapsedSec % 60;
    const reviewItems = ex.questions.map((q, idx) => ({ q, idx, picked: ex.answers[idx], ok: ex.answers[idx] === q.answerIndex }))
      .filter((x) => state.reviewFilter === 'all' || !x.ok);

    return `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onclick="JlptExamRoom.backToLobby()" class="pill-btn px-4 py-2 text-xs font-extrabold bg-white dark:bg-white/10 border border-[#445E27]/20">← Về sảnh Phòng Thi</button>
          <button type="button" onclick="JlptExamRoom.start('${ex.presetId}')" class="pill-btn px-4 py-2 text-xs font-extrabold forest-pill-btn">🔄 Thi đề mới ngay</button>
        </div>

        <!-- Phiếu báo điểm chuẩn JLPT N2 -->
        <div class="bento-card p-6 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#445E27]/15">
            <div>
              <span class="px-3 py-1 rounded-full text-xs font-black ${r.passed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-800'}">
                ${r.passed ? '🎉 ĐẠT CHUẨN ĐỖ JLPT N1 (≥ 100/180)' : (r.failedLang || r.failedDok || r.failedChoukai ? '⚠️ CẢNH BÁO RỚT ĐIỂM LIỆT (< 19/60)' : '📚 CHƯA ĐẠT MỐC ĐỖ N1 (100/180) — CẦN ÔN THÊM')}
              </span>
              <h2 class="text-2xl font-black text-[#1F261A] dark:text-white mt-2">Phiếu Báo Điểm • ${esc(ex.title)}</h2>
              <p class="text-xs text-[#525E48] dark:text-slate-300 mt-0.5">
                Đúng <b>${r.correctAll}/${r.totalAll} câu</b> • Thời gian làm: <b>${minsUsed} phút ${secsUsed} giây</b> • Câu sai đã tự động lưu vào <b>Sổ tay Câu Hay Sai &amp; FSRS-6</b>.
              </p>
            </div>
            <div class="text-left sm:text-right shrink-0">
              <div class="text-4xl font-black ${r.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}">${r.projected180}<span class="text-lg opacity-60">/180</span></div>
              <div class="text-[11px] font-bold opacity-75">Điểm dự báo thang 180 (Đỗ N1 ≥ 100)</div>
            </div>
          </div>

          <!-- 3 Chỉ số kỹ năng -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-2xl p-4 border ${r.failedLang ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400' : 'bg-[#F9FAF2] dark:bg-white/5 border-[#445E27]/15'}">
              <div class="text-[11px] font-black uppercase opacity-75">Kiến thức Ngôn ngữ (60đ)</div>
              <div class="text-2xl font-black mt-1 ${r.failedLang ? 'text-rose-600' : 'text-[#354B1D] dark:text-emerald-400'}">${r.scoreLang} / 60</div>
              <div class="text-[11px] mt-1">Từ vựng–Kanji: <b>${r.stats.mojigoi.correct}/${r.stats.mojigoi.total}</b> • Ngữ pháp: <b>${r.stats.bunpou.correct}/${r.stats.bunpou.total}</b></div>
              ${r.failedLang ? `<div class="text-[11px] font-black text-rose-600 mt-1">⚠ Dưới điểm liệt 19/60!</div>` : ''}
            </div>
            <div class="rounded-2xl p-4 border ${r.failedDok ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400' : 'bg-[#F9FAF2] dark:bg-white/5 border-[#445E27]/15'}">
              <div class="text-[11px] font-black uppercase opacity-75">Đọc hiểu Dokkai (60đ)</div>
              <div class="text-2xl font-black mt-1 ${r.failedDok ? 'text-rose-600' : 'text-[#354B1D] dark:text-emerald-400'}">${r.scoreDok} / 60</div>
              <div class="text-[11px] mt-1">Đúng: <b>${r.stats.dokkai.correct}/${r.stats.dokkai.total} câu</b></div>
              ${r.failedDok ? `<div class="text-[11px] font-black text-rose-600 mt-1">⚠ Dưới điểm liệt 19/60!</div>` : ''}
            </div>
            <div class="rounded-2xl p-4 bg-[#EEF1DC]/60 dark:bg-white/5 border border-[#445E27]/15">
              ${r.hasChoukai ? `
                <div class="text-[11px] font-black uppercase opacity-75">Nghe hiểu Chōkai (60đ thật)</div>
                <div class="text-2xl font-black mt-1 ${r.failedChoukai ? 'text-rose-600' : 'text-[#354B1D] dark:text-emerald-400'}">${r.scoreChoukai} / 60</div>
                <div class="text-[11px] mt-1">Đúng: <b>${r.stats.choukai.correct}/${r.stats.choukai.total} câu</b></div>
                ${r.failedChoukai ? `<div class="text-[11px] font-black text-rose-600 mt-1">⚠ Dưới điểm liệt 19/60!</div>` : ''}
              ` : `
                <div class="text-[11px] font-black uppercase opacity-75">Gợi ý khắc phục ngay</div>
                <div class="text-xs font-bold mt-1.5 leading-relaxed">
                  ${r.scoreDok < r.scoreLang
                    ? '👉 Đọc hiểu đang kéo điểm xuống — ưu tiên mở <b>2.5 Bẻ khóa Đọc hiểu</b> & <b>2.3 Chuyên sâu Đọc hiểu</b>.'
                    : '👉 Kiến thức ngôn ngữ còn bẫy — ưu tiên mở <b>2.11 Từ dễ nhầm</b> & <b>4.4 Sổ tay Câu Hay Sai</b>.'}
                </div>
              `}
            </div>
          </div>
        </div>

        <!-- Review Mode -->
        <section class="bento-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-sm font-black">🔍 Xem lại chi tiết bài thi</div>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="JlptExamRoom.setReviewFilter('wrong')" class="pill-btn px-3 py-1 text-xs font-extrabold ${state.reviewFilter === 'wrong' ? 'forest-pill-btn' : 'bg-white dark:bg-white/10 border border-[#445E27]/20'}">Chỉ câu sai (${r.totalAll - r.correctAll})</button>
              <button type="button" onclick="JlptExamRoom.setReviewFilter('all')" class="pill-btn px-3 py-1 text-xs font-extrabold ${state.reviewFilter === 'all' ? 'forest-pill-btn' : 'bg-white dark:bg-white/10 border border-[#445E27]/20'}">Tất cả (${r.totalAll})</button>
            </div>
          </div>

          ${reviewItems.length === 0 ? `
            <div class="p-6 text-center text-sm font-bold text-emerald-700">🎉 Tuyệt đối! Không có câu sai nào trong bài thi này.</div>
          ` : `
            <div class="space-y-3">
              ${reviewItems.map(({ q, idx, picked, ok }) => `
                <article class="rounded-2xl p-4 border ${ok ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/60' : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-300/70'} space-y-2">
                  <div class="flex items-center justify-between gap-2 text-xs font-black">
                    <span>Câu #${idx + 1} • ${esc(q.sourceLabel)}</span>
                    <span class="${ok ? 'text-emerald-700' : 'text-rose-600'}">${ok ? '✓ Đúng' : (typeof picked === 'number' ? `✗ Chọn (${picked + 1}) • Đúng: (${q.answerIndex + 1})` : `✗ Bỏ trống • Đúng: (${q.answerIndex + 1})`)}</span>
                  </div>
                  <div class="text-sm font-extrabold jp-font">${esc(q.prompt)}</div>
                  ${q.questionVi ? `<div class="text-xs italic text-[#525E48] dark:text-slate-300">❓ ${esc(q.questionVi)}</div>` : ''}
                  <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300">Đáp án đúng: ${q.answerIndex + 1}) ${esc(q.options[q.answerIndex] || '')}</div>
                  ${q.explanation ? `<div class="text-xs text-[#334128] dark:text-slate-200 leading-relaxed">💡 ${esc(q.explanation)}</div>` : ''}
                  ${q.sentenceVi ? `<div class="text-xs italic opacity-80">🇻🇳 ${esc(q.sentenceVi)}</div>` : ''}
                  ${q.passageVi ? `<details class="text-xs pt-1"><summary class="cursor-pointer font-bold text-[#445E27] dark:text-emerald-300">📖 Xem bản dịch đoạn văn Đọc hiểu</summary><div class="mt-1.5 p-2.5 rounded-xl bg-white/80 dark:bg-white/5 whitespace-pre-line leading-relaxed">${esc(q.passageVi)}</div></details>` : ''}
                </article>
              `).join('')}
            </div>
          `}
        </section>
      </div>
    `;
  }

  function render() {
    if (!mountEl) return;
    if (state.view === 'exam' && state.exam) {
      mountEl.innerHTML = renderExamView();
    } else if (state.view === 'result' && state.exam && state.exam.result) {
      mountEl.innerHTML = renderResultView();
    } else {
      mountEl.innerHTML = renderLobby();
    }
  }

  window.JlptExamRoom = {
    mount(container) {
      mountEl = container;
      if (state.view === 'exam' && state.exam && !state.exam.submitted) startTimer();
      render();
    },
    unmount() {
      clearTimer();
      document.body.classList.remove('zen-auto-quiet');
      if (window.ChoukaiStudio && typeof window.ChoukaiStudio.stop === 'function') window.ChoukaiStudio.stop();
      mountEl = null;
    },
    playChoukai(idx) {
      if (!state.exam || !state.exam.questions[idx]) return;
      const q = state.exam.questions[idx];
      if (window.ChoukaiStudio && typeof window.ChoukaiStudio.playQuestionAudio === 'function') {
        window.ChoukaiStudio.playQuestionAudio(q);
      }
    },
    start: startExam,
    resume: resumeDraft,
    jump(idx) {
      if (!state.exam) return;
      state.exam.curIdx = Math.max(0, Math.min(state.exam.questions.length - 1, Number(idx) || 0));
      state.mobileOmrOpen = false;
      saveDraft();
      render();
    },
    pick(qIdx, optIdx) {
      if (!state.exam || state.exam.submitted) return;
      state.exam.answers[qIdx] = optIdx;
      saveDraft();
      render();
    },
    toggleFlag(qIdx) {
      if (!state.exam || state.exam.submitted) return;
      state.exam.flags[qIdx] = !state.exam.flags[qIdx];
      saveDraft();
      render();
    },
    toggleMobileOmr() {
      state.mobileOmrOpen = !state.mobileOmrOpen;
      render();
    },
    submit() {
      submitExam(false);
    },
    setReviewFilter(f) {
      state.reviewFilter = f === 'all' ? 'all' : 'wrong';
      render();
    },
    backToLobby() {
      clearTimer();
      state.view = 'lobby';
      state.exam = null;
      render();
    }
  };
})();
