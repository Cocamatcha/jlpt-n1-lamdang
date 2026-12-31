/* ============================================================================
 * LỘ TRÌNH 6 THÁNG (180 NGÀY / 26 TUẦN) CHINH PHỤC JLPT N1 — VIP 6 THÁNG TRỞ LÊN
 * - Thiết kế riêng cho JLPT N1 (mục tiêu Đỗ ≥ 100/180 điểm, không liệt < 19/60):
 *   Chia đều 9 Tập Từ vựng Jlen (7.302 từ) + 31 Bài Kanji/Ngữ pháp N1 + Đọc hiểu Triết học 2.5
 * ============================================================================ */
(function () {
  'use strict';

  const LS_KEY = 'jlpt_n1_roadmap_6m_v1';

  const PHASES = [
    { id: 'p1', name: 'Giai đoạn 1 • Tổng ôn N2→N1 & Phủ Jlen Tập 1–2', weeks: 'Tuần 1 – 5', desc: 'Rà soát lỗ hổng N2, chinh phục Tập 1–2 Jlen (~1.600 từ) và Bài 1–8 Kanji/Ngữ pháp N1.' },
    { id: 'p2', name: 'Giai đoạn 2 • Tăng tốc Jlen Tập 3–6 & Trọn 31 Bài Nền N1', weeks: 'Tuần 6 – 14', desc: 'Hoàn tất 31 bài Chữ Hán & Ngữ pháp N1 song song Tập 3–6 Jlen (~3.200 từ).' },
    { id: 'p3', name: 'Giai đoạn 3 • Chốt Jlen Tập 7–9 & Đọc Hiểu Triết Học N1', weeks: 'Tuần 15 – 21', desc: 'Phủ 100% 7.302 từ Jlen, luyện chuyên sâu 2.5 Bình luận Triết học & 2.6 Cận nghĩa N1.' },
    { id: 'p4', name: 'Giai đoạn 4 • Tổng Lực Phòng Thi N1 (Mốc Đỗ ≥ 100/180)', weeks: 'Tuần 22 – 26', desc: 'Luyện Khóa 14 Ngày, Sách đề, Nghe Chōkai N1 và thi thử bấm giờ 110 phút tại Phòng thi 4.7.' }
  ];

  const WEEKS_PLAN = [
    { w: 1, phase: 'p1', title: 'Tổng ôn N2→N1 + Jlen Tập 1 (Ch.1–5)', focus: '1.1 Tổng ôn N2→N1 + Từ vựng Jlen Ch.1–5 + Kanji N1 Bài 1–2', action: { type: 'sec1_vocab', lesson: 1 } },
    { w: 2, phase: 'p1', title: 'Jlen Tập 1 (Ch.6–10) + Bài 3–4 N1', focus: 'Hoàn thành Tập 1 Jlen + Ngữ pháp N1 Bài 3–4', action: { type: 'sec1_vocab', lesson: 6 } },
    { w: 3, phase: 'p1', title: 'Jlen Tập 2 (Ch.11–15) + Bài 5–6 N1', focus: 'Từ vựng Jlen Ch.11–15 + Kanji/Ngữ pháp Bài 5–6', action: { type: 'sec1_vocab', lesson: 11 } },
    { w: 4, phase: 'p1', title: 'Jlen Tập 2 (Ch.16–20) + Bài 7–8 N1', focus: 'Hoàn thành Tập 2 Jlen + Kanji/Ngữ pháp Bài 7–8', action: { type: 'sec1_vocab', lesson: 16 } },
    { w: 5, phase: 'p1', title: 'Ôn củng cố GĐ1 + 2.6 Từ dễ nhầm N1', focus: 'Rà soát FSRS-6 Tập 1–2 + Luyện 24 cặp cận nghĩa N1', action: { type: 'sec2', tab: 'confusable_n1' } },

    { w: 6, phase: 'p2', title: 'Jlen Tập 3 (Ch.21–25) + Bài 9–11 N1', focus: 'Jlen Ch.21–25 + Kanji/Ngữ pháp Bài 9–11', action: { type: 'sec1_vocab', lesson: 21 } },
    { w: 7, phase: 'p2', title: 'Jlen Tập 3 (Ch.26–30) + Bài 12–14 N1', focus: 'Hoàn thành Tập 3 Jlen + Ngữ pháp Bài 12–14', action: { type: 'sec1_vocab', lesson: 26 } },
    { w: 8, phase: 'p2', title: 'Jlen Tập 4 (Ch.31–35) + Bài 15–17 N1', focus: 'Jlen Ch.31–35 + Kanji/Ngữ pháp Bài 15–17', action: { type: 'sec1_vocab', lesson: 31 } },
    { w: 9, phase: 'p2', title: 'Jlen Tập 4 (Ch.36–40) + Bài 18–20 N1', focus: 'Hoàn thành Tập 4 Jlen + Bài 18–20', action: { type: 'sec1_vocab', lesson: 36 } },
    { w: 10, phase: 'p2', title: 'Jlen Tập 5 (Ch.41–45) + Bài 21–23 N1', focus: 'Jlen Ch.41–45 + Bài 21–23', action: { type: 'sec1_vocab', lesson: 41 } },
    { w: 11, phase: 'p2', title: 'Jlen Tập 5 (Ch.46–50) + Bài 24–26 N1', focus: 'Hoàn thành Tập 5 Jlen + Bài 24–26', action: { type: 'sec1_vocab', lesson: 46 } },
    { w: 12, phase: 'p2', title: 'Jlen Tập 6 (Ch.51–55) + Bài 27–29 N1', focus: 'Jlen Ch.51–55 + Bài 27–29', action: { type: 'sec1_vocab', lesson: 51 } },
    { w: 13, phase: 'p2', title: 'Jlen Tập 6 (Ch.56–60) + Chốt Bài 30–31', focus: 'Phủ 100% 31 bài Kanji & Ngữ pháp N1!', action: { type: 'sec1_grammar', lesson: 30 } },
    { w: 14, phase: 'p2', title: 'Thi thử Mini N1 lần 1 (4.7 Phòng thi)', focus: 'Đo năng lực giữa kỳ tại 4.7 Phòng Thi Chuẩn JLPT N1', action: { type: 'sec4', tab: 'exam_room' } },

    { w: 15, phase: 'p3', title: 'Jlen Tập 7 (Ch.61–65) + 2.5 Đọc hiểu N1', focus: 'Khởi động Bẻ khóa Đọc hiểu Triết học & Nhị nguyên N1', action: { type: 'sec2', tab: 'dokkai_n1' } },
    { w: 16, phase: 'p3', title: 'Jlen Tập 7 (Ch.66–70) + So sánh A/B', focus: 'Hoàn thành Tập 7 + Luyện Mondai 11 So sánh A & B', action: { type: 'sec1_vocab', lesson: 66 } },
    { w: 17, phase: 'p3', title: 'Jlen Tập 8 (Ch.71–80) + 2.3 Kính ngữ N1', focus: 'Hoàn thành Tập 8 Jlen + Kính ngữ & Liên từ học thuật', action: { type: 'sec1_vocab', lesson: 71 } },
    { w: 18, phase: 'p3', title: 'Jlen Tập 9 (Ch.81–86) + 2.6 Kanji gần nét', focus: 'Jlen Ch.81–86 + 25 nhóm Kanji gần nét N1', action: { type: 'sec1_vocab', lesson: 81 } },
    { w: 19, phase: 'p3', title: 'Chốt Jlen Tập 9 (Ch.87–92 + Từ lõi)', focus: 'Hoàn thành trọn bộ 7.302 từ vựng Jlen N1!', action: { type: 'sec1_vocab', lesson: 87 } },
    { w: 20, phase: 'p3', title: '4.8 Phòng Luyện Nghe Chōkai N1', focus: 'Luyện phản xạ 5 Mondai Chōkai & Mini Test 12 phút', action: { type: 'sec4', tab: 'choukai' } },
    { w: 21, phase: 'p3', title: 'Thi thử Full N1 lần 1 (Mốc ≥ 100/180đ)', focus: 'Làm đề Full tại 4.7 Phòng Thi Chuẩn N1 & phân tích lỗi', action: { type: 'sec4', tab: 'exam_room' } },

    { w: 22, phase: 'p4', title: '4.1 Khóa Tốc chiến 14 Ngày (Nửa đầu)', focus: 'Ôn câu bẫy & quy luật ra đề trọng tâm', action: { type: 'sec4', tab: 'trap14' } },
    { w: 23, phase: 'p4', title: '4.1 Khóa Tốc chiến 14 Ngày (Nửa sau)', focus: 'Hoàn tất Khóa 14 ngày & dọn Sổ tay Câu Hay Sai', action: { type: 'sec4', tab: 'mistakes' } },
    { w: 24, phase: 'p4', title: '4.6 Thực chiến Sách Luyện Đề', focus: 'Tăng tốc độ khoanh Mojigoi & Bunpou dưới 35 giây/câu', action: { type: 'sec4', tab: 'drill' } },
    { w: 25, phase: 'p4', title: 'Tổng duyệt 2 Đề Full 180 Điểm (4.7)', focus: 'Đảm bảo tổng ≥ 100/180 và không phần nào dưới 19/60', action: { type: 'sec4', tab: 'exam_room' } },
    { w: 26, phase: 'p4', title: 'Tuần Về Đích • Giữ phong độ đỉnh cao', focus: 'Ôn FSRS-6 đến hạn + 2.6 Từ dễ nhầm + Nghe thụ động nhẹ nhàng', action: { type: 'due' } }
  ];

  let mountEl = null;

  function isVip6mOrAdmin() {
    if (window.LamDangAuthGuard && typeof window.LamDangAuthGuard.canBypassBattlePass === 'function' && window.LamDangAuthGuard.canBypassBattlePass()) return true;
    if (typeof isKanjiWritingAdminAllowed === 'function' && isKanjiWritingAdminAllowed()) return true;
    return false;
  }

  function todayIso() {
    return typeof getTodayStr === 'function' ? getTodayStr() : new Date().toISOString().slice(0, 10);
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return { startDate: todayIso(), dailyMinutes: 60, doneWeeks: {}, dailyChecks: {}, ...JSON.parse(raw) };
    } catch (_) {}
    return { startDate: todayIso(), dailyMinutes: 60, doneWeeks: {}, dailyChecks: {} };
  }

  function saveData(d) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch (_) {}
  }

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function execAction(act) {
    if (!act) return;
    if (act.type === 'due' && typeof openSrsQuickSession === 'function') return openSrsQuickSession();
    if (act.type === 'sec1_vocab' || act.type === 'sec1_grammar') {
      uiState.sec1SubTab = act.type === 'sec1_vocab' ? 'vocab' : 'grammar';
      uiState.sec1Lesson = act.lesson || 1;
      uiState.sec1Page = 1;
      return navigateTo('sec1');
    }
    if (act.type === 'sec2') {
      uiState.sec2Tab = act.tab;
      return navigateTo('sec2');
    }
    if (act.type === 'sec4') {
      uiState.sec4Tab = act.tab;
      return navigateTo('sec4');
    }
  }

  function render() {
    if (!mountEl) return;
    if (!isVip6mOrAdmin()) {
      mountEl.innerHTML = `
        <div class="bento-card p-8 text-center space-y-4 max-w-2xl mx-auto">
          <div class="text-4xl">👑</div>
          <span class="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">ĐẶC QUYỀN VIP 6 THÁNG TRỞ LÊN</span>
          <h2 class="text-2xl font-black">Lộ Trình 6 Tháng Chinh Phục JLPT N1 (7.302 Từ Jlen • 100/180đ)</h2>
          <p class="text-sm opacity-80">Phân bổ khoa học 9 Tập Jlen + 31 Bài Kanji/Ngữ pháp + Đọc hiểu Triết học N1 trong 26 tuần vừa sức.</p>
          <button type="button" onclick="if(typeof openMemberModal==='function') openMemberModal();" class="pill-btn px-6 py-2.5 text-xs font-extrabold forest-pill-btn">Xem tài khoản / Nâng cấp VIP 6 tháng</button>
        </div>`;
      return;
    }

    const d = loadData();
    const diff = Math.floor((new Date(`${todayIso()}T00:00:00`) - new Date(`${d.startDate}T00:00:00`)) / 86400000);
    const dayNum = Math.max(1, Math.min(180, diff + 1));
    const weekNum = Math.max(1, Math.min(26, Math.ceil(dayNum / 7)));
    const doneCnt = Object.values(d.doneWeeks || {}).filter(Boolean).length;
    const pct = Math.round((doneCnt / 26) * 100);

    mountEl.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onclick="navigateTo('home')" class="pill-btn px-4 py-1.5 text-xs font-extrabold bg-white border border-[#445E27]/20">← Về Trang chủ N1</button>
          <button type="button" onclick="StudyRoadmap6M.resetToday()" class="pill-btn px-3.5 py-1.5 text-xs font-extrabold bg-[#EEF1DC] text-[#283A18]">🔄 Cân lịch từ hôm nay</button>
        </div>
        <div class="bento-card p-6 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-black">👑 VIP 6T+ • LỘ TRÌNH JLPT N1 (MỐC ĐỖ ≥ 100/180)</span>
              <h1 class="text-2xl font-black mt-1">Lộ Trình 6 Tháng Chinh Phục JLPT N1 (26 Tuần)</h1>
              <p class="text-xs opacity-80">Đang ở <b>Ngày ${dayNum}/180 • Tuần ${weekNum}/26</b> — Chia nhỏ 9 Tập Jlen (7.302 từ) &amp; Đọc hiểu Triết học N1.</p>
            </div>
            <div class="text-2xl font-black text-[#354B1D] dark:text-emerald-400">${doneCnt}/26 tuần (${pct}%)</div>
          </div>
          <div class="w-full h-2.5 rounded-full bg-slate-200/80 overflow-hidden"><div class="h-full bg-emerald-600" style="width:${pct}%"></div></div>
        </div>
        ${PHASES.map((ph) => `
          <div class="bento-card p-5 space-y-3">
            <div><div class="text-base font-black">${esc(ph.name)}</div><div class="text-xs opacity-75">${esc(ph.weeks)} — ${esc(ph.desc)}</div></div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              ${WEEKS_PLAN.filter((w) => w.phase === ph.id).map((wk) => {
                const done = !!d.doneWeeks[wk.w];
                const cur = wk.w === weekNum;
                return `
                  <div class="rounded-2xl p-3.5 border flex flex-col justify-between gap-2 ${done ? 'bg-emerald-50/70 border-emerald-400' : (cur ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-300/50' : 'bg-[#F9FAF2] dark:bg-white/5 border-[#445E27]/15')}">
                    <div class="space-y-1">
                      <div class="flex justify-between items-center"><span class="text-[11px] font-black text-[#445E27]">Tuần ${wk.w}${cur ? ' • HIỆN TẠI' : ''}</span><button type="button" onclick="StudyRoadmap6M.toggleWeek(${wk.w})" class="px-2 py-0.5 rounded-full text-[10px] font-black border ${done ? 'bg-emerald-600 text-white' : 'bg-white'}">${done ? '✓ Xong' : 'Đánh dấu'}</button></div>
                      <div class="text-xs font-black">${esc(wk.title)}</div>
                      <div class="text-[11px] opacity-80 leading-snug">${esc(wk.focus)}</div>
                    </div>
                    <div><button type="button" onclick='StudyRoadmap6M.go(${JSON.stringify(wk.action)})' class="px-3 py-1 rounded-full bg-[#354B1D] text-white text-[10px] font-extrabold">Vào học →</button></div>
                  </div>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  window.StudyRoadmap6M = {
    mount(el) { mountEl = el; render(); },
    unmount() { mountEl = null; },
    toggleWeek(w) { const d = loadData(); d.doneWeeks[w] = !d.doneWeeks[w]; saveData(d); render(); },
    resetToday() { const d = loadData(); d.startDate = todayIso(); saveData(d); render(); },
    go: execAction
  };
})();
