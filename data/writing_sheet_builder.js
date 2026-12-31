/* ============================================================================
 * LÂM ĐẶNG — TRÌNH TẠO PHIẾU LUYỆN VIẾT KANJI & TỪ VỰNG (PDF / IN GIẤY A4)
 * - Tự do chọn chữ Kanji / Từ vựng từ kho sẵn có (hoặc nhập tay)
 * - 2 lựa chọn: Luyện viết ngay trên máy HOẶC Tạo phiếu PDF A4 in giấy
 * - 3 mẫu in chuẩn Nhật Bản:
 *   1. Luyện viết theo thứ tự nét (KanjiVG SVG — nét mới tô đỏ, hàng mờ tô theo)
 *   2. Ô chữ lớn (8 ô/hàng — hợp in giấy hoặc nhập PDF vào iPad CollaNote/GoodNotes)
 *   3. Phiếu luyện Từ vựng (Từ + Furigana + Nghĩa + Ô chép từ)
 * ============================================================================ */
(function () {
  'use strict';

  const KANJIVG_CDN = 'https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/';
  const SVG_CACHE = {};

  const ST = {
    step: 'picker', // 'picker' | 'preview'
    source: 'kanji31',
    lesson: 'ALL',
    search: '',
    selected: [], // array of { id, jp, reading, hv, meaning, isVocab }
    template: 'stroke', // 'stroke' | 'large' | 'vocab'
    title: '',
    showHeaderLine: true,
    showWatermark: true,
    extraTraceRows: 1, // 0, 1, 2
    traceOpacity: 0.22,
    loadingSvg: false
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCourseLabel() {
    const t = document.title || '';
    const m = t.match(/JLPT\s*N[1-5]|BJT/i);
    return m ? m[0].toUpperCase() : 'TIẾNG NHẬT';
  }

  function getAppStore() {
    try {
      if (typeof store !== 'undefined' && store) return store;
    } catch (_) {}
    return window.store || {};
  }

  function collectItems(source, lesson) {
    const out = [];
    const st = getAppStore();
    const pushItem = (raw, isVocab) => {
      const jp = String(raw.kanji || raw.jp || raw.word || '').trim();
      if (!jp) return;
      out.push({
        id: raw.id || (source + '_' + jp),
        jp,
        reading: raw.reading || [raw.onyomi, raw.kunyomi].filter(Boolean).join(' / ') || '',
        hv: raw.hv || raw.hanViet || '',
        meaning: raw.meaning || raw.vi || '',
        lesson: raw._lesson || '',
        isVocab: Boolean(isVocab || jp.length > 1)
      });
    };

    if (source === 'kanji31' && st.kanji31) {
      Object.keys(st.kanji31).forEach(k => {
        if (lesson !== 'ALL' && String(k) !== String(lesson)) return;
        (st.kanji31[k] || []).forEach(it => pushItem({ ...it, _lesson: k }, false));
      });
    } else if (source === 'vocab31' && st.vocab31) {
      Object.keys(st.vocab31).forEach(k => {
        if (lesson !== 'ALL' && String(k) !== String(lesson)) return;
        (st.vocab31[k] || []).forEach(it => pushItem({ ...it, _lesson: k }, true));
      });
    } else if (source === 'n3review' && st.n3review) {
      (st.n3review.kanji || []).forEach(it => pushItem(it, false));
      (st.n3review.vocab || []).forEach(it => pushItem(it, true));
    } else if (source === 'bjt_j3' && Array.isArray(st.j3)) {
      st.j3.forEach(it => pushItem(it, true));
    } else if (source === 'bjt_ext' && Array.isArray(st.ext)) {
      st.ext.forEach(it => pushItem(it, true));
    } else if (source === 'mistakes' && st.mistakes) {
      Object.values(st.mistakes).forEach(it => {
        if (it && (it.jp || it.kanji)) pushItem(it, String(it.jp || '').length > 1);
      });
    } else if (source === 'srs' && st.srs) {
      const allMap = {};
      if (st.kanji31) Object.values(st.kanji31).forEach(arr => (arr || []).forEach(x => { if (x.id) allMap[x.id] = { ...x, _v: false }; }));
      if (st.vocab31) Object.values(st.vocab31).forEach(arr => (arr || []).forEach(x => { if (x.id) allMap[x.id] = { ...x, _v: true }; }));
      Object.keys(st.srs).forEach(id => {
        if (allMap[id]) pushItem(allMap[id], allMap[id]._v);
      });
    }
    return out;
  }

  function getAvailableSources() {
    const st = getAppStore();
    const list = [];
    if (st.kanji31 && Object.values(st.kanji31).some(a => a && a.length)) list.push({ val: 'kanji31', label: '1. Chữ Hán (31 bài)' });
    if (st.vocab31 && Object.values(st.vocab31).some(a => a && a.length)) list.push({ val: 'vocab31', label: '2. Từ vựng (31 bài)' });
    if (Array.isArray(st.j3) && st.j3.length) list.push({ val: 'bjt_j3', label: '1. Từ vựng BJT J3 (' + st.j3.length + ')' });
    if (Array.isArray(st.ext) && st.ext.length) list.push({ val: 'bjt_ext', label: '2. Kiến thức bổ trợ BJT (' + st.ext.length + ')' });
    if (st.n3review && ((st.n3review.kanji && st.n3review.kanji.length) || (st.n3review.vocab && st.n3review.vocab.length))) list.push({ val: 'n3review', label: '3. Tổng ôn nền tảng' });
    list.push({ val: 'srs', label: '4. Thẻ đang ôn FSRS-6' });
    list.push({ val: 'mistakes', label: '5. Sổ tay Câu Hay Sai' });
    return list;
  }

  function getLessonOptions(source) {
    const st = getAppStore();
    const bag = source === 'kanji31' ? st.kanji31 : (source === 'vocab31' ? st.vocab31 : null);
    if (!bag) return [{ val: 'ALL', label: 'Tất cả' }];
    const keys = Object.keys(bag).filter(k => Array.isArray(bag[k]) && bag[k].length > 0).sort((a, b) => Number(a) - Number(b));
    return [{ val: 'ALL', label: 'Tất cả bài' }, ...keys.map(k => ({ val: String(k), label: 'Bài ' + k }))];
  }

  async function fetchKanjiStrokes(ch) {
    if (!ch) return [];
    const code = ch.codePointAt(0);
    if (!code) return [];
    const hex = code.toString(16).padStart(5, '0');
    if (SVG_CACHE[hex]) return SVG_CACHE[hex];
    try {
      const resp = await fetch(KANJIVG_CDN + hex + '.svg', { mode: 'cors' });
      if (!resp.ok) return [];
      const txt = await resp.text();
      const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
      const paths = Array.from(doc.querySelectorAll('path[d]')).map(p => p.getAttribute('d')).filter(Boolean);
      SVG_CACHE[hex] = paths;
      return paths;
    } catch (_) {
      return [];
    }
  }

  async function ensureStrokesForSelected() {
    const chars = [];
    ST.selected.forEach(it => {
      for (const ch of Array.from(it.jp || '')) {
        if (/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]/.test(ch) && !chars.includes(ch)) chars.push(ch);
      }
    });
    const toFetch = chars.filter(ch => {
      const hex = ch.codePointAt(0).toString(16).padStart(5, '0');
      return !SVG_CACHE[hex];
    });
    if (!toFetch.length) return;
    ST.loadingSvg = true;
    renderModal();
    // Fetch in batches of 8
    for (let i = 0; i < toFetch.length; i += 8) {
      await Promise.all(toFetch.slice(i, i + 8).map(fetchKanjiStrokes));
    }
    ST.loadingSvg = false;
    renderModal();
  }

  function buildCharSvg(ch, mode, stepIndex, opacityVal) {
    const hex = ch.codePointAt(0).toString(16).padStart(5, '0');
    const paths = SVG_CACHE[hex] || [];
    if (!paths.length) {
      const op = mode === 'trace' ? opacityVal : 1;
      return `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP','Hiragino Sans',sans-serif;font-size:28px;font-weight:500;color:#111;opacity:${op};">${esc(ch)}</div>`;
    }
    let pathEls = '';
    if (mode === 'full') {
      pathEls = paths.map(d => `<path d="${d}" fill="none" stroke="#111827" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    } else if (mode === 'trace') {
      pathEls = paths.map(d => `<path d="${d}" fill="none" stroke="#111827" stroke-opacity="${opacityVal}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    } else if (mode === 'step') {
      pathEls = paths.slice(0, stepIndex + 1).map((d, idx) => {
        const isCurrent = idx === stepIndex;
        return `<path d="${d}" fill="none" stroke="${isCurrent ? '#DC2626' : '#475569'}" stroke-width="${isCurrent ? '4.8' : '3.6'}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }).join('');
    }
    return `<svg viewBox="0 0 109 109" style="width:84%;height:84%;display:block;margin:auto;">${pathEls}</svg>`;
  }

  function gridCellHtml(innerHtml, cellSizePx) {
    const sz = cellSizePx || 44;
    return `
      <div class="ws-cell" style="position:relative;width:${sz}px;height:${sz}px;border:1px solid #cbd5e1;display:flex;align-items:center;justify-content:center;background:#fff;box-sizing:border-box;">
        <div style="position:absolute;left:50%;top:0;bottom:0;border-left:1px dashed #e2e8f0;pointer-events:none;"></div>
        <div style="position:absolute;top:50%;left:0;right:0;border-top:1px dashed #e2e8f0;pointer-events:none;"></div>
        <div style="position:relative;z-index:1;width:100%;height:100%;display:flex;align-items:center;justify-content:center;">${innerHtml}</div>
      </div>
    `;
  }

  function renderSheetDocumentHtml() {
    const title = ST.title || ('Phiếu luyện viết ' + (ST.template === 'vocab' ? 'Từ vựng' : 'Kanji') + ' • ' + getCourseLabel());
    const items = ST.selected;
    if (!items.length) {
      return `<div style="padding:40px;text-align:center;color:#64748b;font-weight:700;">Chưa có chữ hoặc từ vựng nào được chọn.</div>`;
    }

    let blocksHtml = '';

    if (ST.template === 'vocab') {
      // Vocab writing sheet
      blocksHtml = items.map((it, idx) => {
        const chars = Array.from(it.jp || '');
        const wordLen = Math.max(2, chars.length);
        const cols = wordLen <= 3 ? 6 : 4;
        const cells = [];
        for (let c = 0; c < cols; c++) {
          const isGuide = c === 0;
          const isTrace = c === 1 || (ST.extraTraceRows >= 1 && c === 2);
          const color = isGuide ? '#111827' : (isTrace ? `rgba(17,24,39,${ST.traceOpacity})` : 'transparent');
          cells.push(`
            <div style="flex:1;min-height:42px;border:1px solid #cbd5e1;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans JP',sans-serif;font-size:17px;font-weight:600;color:${color};background:#fff;position:relative;">
              <div style="position:absolute;top:50%;left:0;right:0;border-top:1px dashed #e2e8f0;"></div>
              <span style="position:relative;z-index:1;">${(isGuide || isTrace) ? esc(it.jp) : ''}</span>
            </div>
          `);
        }
        return `
          <div class="ws-block" style="break-inside:avoid;page-break-inside:avoid;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;font-size:11.5px;">
              <div>
                <b style="color:#1e293b;">${idx + 1}. ${esc(it.jp)}</b>
                ${it.reading ? `<span style="color:#475569;margin-left:6px;">(${esc(it.reading)})</span>` : ''}
                ${it.hv ? `<span style="color:#445E27;font-weight:800;margin-left:6px;text-transform:uppercase;">${esc(it.hv)}</span>` : ''}
              </div>
              <div style="color:#334155;font-weight:600;">${esc(it.meaning || '')}</div>
            </div>
            <div style="display:flex;border-collapse:collapse;">${cells.join('')}</div>
          </div>
        `;
      }).join('');
    } else if (ST.template === 'large') {
      // Large 8-column grid for Kanji (extract individual Kanji/Kana chars)
      const charItems = [];
      const seen = new Set();
      items.forEach(it => {
        for (const ch of Array.from(it.jp || '')) {
          if (!/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]/.test(ch) || seen.has(ch)) continue;
          seen.add(ch);
          charItems.push({ ch, hv: it.hv, reading: it.reading, meaning: it.meaning });
        }
      });
      const cols = 8;
      blocksHtml = charItems.map(ci => {
        const row1 = [
          gridCellHtml(buildCharSvg(ci.ch, 'full', 0, 1), 66),
          gridCellHtml(buildCharSvg(ci.ch, 'trace', 0, ST.traceOpacity), 66),
          gridCellHtml(buildCharSvg(ci.ch, 'trace', 0, ST.traceOpacity), 66),
          gridCellHtml(buildCharSvg(ci.ch, 'trace', 0, ST.traceOpacity), 66),
          ...Array.from({ length: cols - 4 }, () => gridCellHtml('', 66))
        ].join('');
        let extraRows = '';
        for (let r = 0; r < ST.extraTraceRows; r++) {
          const rCells = [
            gridCellHtml(buildCharSvg(ci.ch, 'trace', 0, ST.traceOpacity), 66),
            ...Array.from({ length: cols - 1 }, () => gridCellHtml('', 66))
          ].join('');
          extraRows += `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);">${rCells}</div>`;
        }
        return `
          <div class="ws-block" style="break-inside:avoid;page-break-inside:avoid;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;font-size:12px;">
              <div>
                <b style="color:#111827;text-transform:uppercase;font-size:12.5px;">${esc(ci.hv || ci.ch)}</b>
                ${ci.meaning ? `<span style="color:#334155;margin-left:8px;">${esc(ci.meaning)}</span>` : ''}
              </div>
              <div style="color:#64748b;font-size:11px;">${esc(ci.reading || '')}</div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(${cols},1fr);">${row1}</div>
            ${extraRows}
          </div>
        `;
      }).join('');
    } else {
      // Template 1: Stroke-order sheet (12 cols/row, red active stroke, trace cells)
      const charItems = [];
      const seen = new Set();
      items.forEach(it => {
        for (const ch of Array.from(it.jp || '')) {
          if (!/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]/.test(ch) || seen.has(ch)) continue;
          seen.add(ch);
          charItems.push({ ch, hv: it.hv, reading: it.reading, meaning: it.meaning });
        }
      });
      const cols = 12;
      blocksHtml = charItems.map(ci => {
        const hex = ci.ch.codePointAt(0).toString(16).padStart(5, '0');
        const paths = SVG_CACHE[hex] || [];
        const cells = [];
        // Cell 0: full model
        cells.push(gridCellHtml(buildCharSvg(ci.ch, 'full', 0, 1), 46));
        // Cells 1..N: step by step stroke order
        const maxSteps = Math.min(paths.length, 23);
        for (let s = 0; s < maxSteps; s++) {
          cells.push(gridCellHtml(buildCharSvg(ci.ch, 'step', s, 1), 46));
        }
        // Pad to complete row with trace cells
        while (cells.length % cols !== 0) {
          cells.push(gridCellHtml(buildCharSvg(ci.ch, 'trace', 0, ST.traceOpacity), 46));
        }
        // Add extra trace + blank rows
        for (let r = 0; r < ST.extraTraceRows; r++) {
          for (let c = 0; c < cols; c++) {
            const inner = (r === 0 || c < 4) ? buildCharSvg(ci.ch, 'trace', 0, ST.traceOpacity) : '';
            cells.push(gridCellHtml(inner, 46));
          }
        }
        return `
          <div class="ws-block" style="break-inside:avoid;page-break-inside:avoid;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;font-size:11.5px;">
              <div>
                <b style="color:#111827;text-transform:uppercase;font-size:12px;">${esc(ci.hv || ci.ch)}</b>
                ${ci.meaning ? `<span style="color:#334155;margin-left:8px;">${esc(ci.meaning)}</span>` : ''}
              </div>
              <div style="color:#64748b;font-size:10.5px;">${esc(ci.reading || '')}${paths.length ? ' • ' + paths.length + ' nét' : ''}</div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(${cols},1fr);">${cells.join('')}</div>
          </div>
        `;
      }).join('');
    }

    return `
      <div class="ws-page" style="background:#fff;color:#111827;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans JP',sans-serif;padding:24px 26px;max-width:794px;margin:0 auto;box-sizing:border-box;">
        <div style="text-align:center;margin-bottom:14px;">
          <div style="font-size:18px;font-weight:900;color:#111827;">${esc(title)}</div>
          ${ST.showHeaderLine ? `
            <div style="display:flex;justify-content:center;gap:24px;margin-top:8px;font-size:11.5px;color:#475569;">
              <span>Họ tên: ____________________________</span>
              <span>Ngày: ______ / ______ / 20____</span>
            </div>
          ` : ''}
        </div>
        ${blocksHtml}
        ${ST.showWatermark ? `
          <div style="margin-top:16px;padding-top:8px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:10px;color:#94a3b8;">
            <span>Hệ thống học tiếng Nhật Lâm Đặng (${esc(getCourseLabel())})</span>
            <span>Phiếu luyện viết tự tạo • Chúc bạn học tốt!</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  function printPdf() {
    const sheetHtml = renderSheetDocumentHtml();
    const w = window.open('', '_blank', 'width=900,height=1050');
    if (!w) {
      alert('Trình duyệt đang chặn cửa sổ bật lên (Pop-up). Vui lòng cho phép mở pop-up để in / lưu PDF!');
      return;
    }
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(ST.title || 'Phiếu luyện viết Kanji')}</title>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .ws-page { padding: 0 !important; max-width: 100% !important; }
        .ws-cell { width: 100% !important; aspect-ratio: 1 / 1; height: auto !important; }
        @media screen {
          body { background: #f1f5f9; padding: 20px; }
          .ws-page { box-shadow: 0 8px 30px rgba(0,0,0,0.12); padding: 24px !important; }
        }
      </style>
    </head><body>
      ${sheetHtml}
      <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };<\/script>
    </body></html>`);
    w.document.close();
  }

  function launchWritingStudioWithSelected() {
    if (!ST.selected.length) {
      alert('Hãy chọn ít nhất 1 chữ Kanji hoặc Từ vựng trước nhé!');
      return;
    }
    // Add all selected items to Writing Studio Queue via global WritingQueue API
    ST.selected.forEach(it => {
      if (typeof window.toggleWritingQueueItem === 'function') {
        const already = typeof window.isInWritingQueue === 'function' && window.isInWritingQueue(it.id);
        if (!already) {
          window.toggleWritingQueueItem(it.id, it.jp, it.reading || '', it.meaning || '', 'Danh sách tự chọn');
        }
      }
    });
    if (window.KanjiWritingStudio && typeof window.KanjiWritingStudio.setSource === 'function') {
      window.KanjiWritingStudio.setSource('queue');
    }
    closeModal();
    if (typeof window.showToast === 'function') {
      window.showToast(`✍️ Đã đưa ${ST.selected.length} mục vào Hàng đợi Luyện viết!`, 'success');
    }
  }

  function isSelected(jp) {
    return ST.selected.some(x => x.jp === jp);
  }

  function toggleItem(item) {
    const idx = ST.selected.findIndex(x => x.jp === item.jp);
    if (idx >= 0) ST.selected.splice(idx, 1);
    else ST.selected.push(item);
    renderModal();
  }

  function addManualText(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    if (ST.template === 'vocab' || clean.includes('\n') || clean.includes(',')) {
      clean.split(/[\n,、]+/).map(s => s.trim()).filter(Boolean).forEach(w => {
        if (!isSelected(w)) ST.selected.push({ id: 'manual_' + w, jp: w, reading: '', hv: '', meaning: '', isVocab: w.length > 1 });
      });
    } else {
      for (const ch of Array.from(clean)) {
        if (!/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]/.test(ch)) continue;
        if (!isSelected(ch)) ST.selected.push({ id: 'manual_' + ch, jp: ch, reading: '', hv: '', meaning: '', isVocab: false });
      }
    }
    renderModal();
    if (ST.step === 'preview') ensureStrokesForSelected();
  }

  function closeModal() {
    const m = document.getElementById('ld-writing-sheet-modal');
    if (m) m.remove();
  }

  function renderPickerStep() {
    const sources = getAvailableSources();
    if (!sources.some(s => s.val === ST.source) && sources.length) ST.source = sources[0].val;
    const lessons = getLessonOptions(ST.source);
    const rawItems = collectItems(ST.source, ST.lesson);
    const q = ST.search.trim().toLowerCase();
    const filtered = rawItems.filter(it => {
      if (!q) return true;
      return [it.jp, it.reading, it.hv, it.meaning].join(' ').toLowerCase().includes(q);
    });
    const shown = filtered.slice(0, 240);
    const isVocabMode = ST.source === 'vocab31';

    return `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <select id="ws-src" class="px-3 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-extrabold">
            ${sources.map(s => `<option value="${s.val}" ${ST.source === s.val ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select>
          ${lessons.length > 1 ? `
            <select id="ws-les" class="px-3 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-extrabold">
              ${lessons.map(l => `<option value="${l.val}" ${ST.lesson === l.val ? 'selected' : ''}>${l.label}</option>`).join('')}
            </select>
          ` : ''}
          <input id="ws-search" type="search" autocomplete="off" value="${esc(ST.search)}" placeholder="Tìm Kanji, từ vựng, Hán Việt, nghĩa..." class="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-white border border-[#445E27]/25 text-xs font-semibold" />
        </div>

        <div class="flex flex-wrap items-center gap-2 bg-[#EEF1DC]/70 p-2.5 rounded-2xl">
          <input id="ws-manual-inp" type="text" placeholder="Hoặc gõ/dán trực tiếp chữ Kanji / Từ vựng muốn viết (vd: 穴込片散背 hoặc 能力,解決)..." class="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl bg-white border border-[#445E27]/20 text-xs font-semibold" />
          <button type="button" id="ws-manual-add" class="px-3 py-1.5 rounded-xl bg-[#445E27] text-white text-xs font-extrabold">+ Thêm vào danh sách</button>
        </div>

        <div class="max-h-[46vh] overflow-y-auto p-1">
          ${shown.length ? `
            <div class="grid ${isVocabMode ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4' : 'grid-cols-5 sm:grid-cols-8 md:grid-cols-10'} gap-2">
              ${shown.map((it, idx) => {
                const active = isSelected(it.jp);
                return `
                  <button type="button" data-ws-pick="${idx}" class="p-2 rounded-xl border-2 text-center transition ${active ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-sm' : 'border-[#445E27]/15 bg-white hover:bg-[#EEF1DC]/60 text-[#1F261A]'}">
                    <div class="jp-font ${isVocabMode ? 'text-sm' : 'text-xl'} font-black leading-tight truncate">${esc(it.jp)}</div>
                    ${it.hv ? `<div class="text-[10px] font-extrabold text-[#445E27] truncate mt-0.5">${esc(it.hv)}</div>` : ''}
                    ${isVocabMode && it.meaning ? `<div class="text-[10px] text-[#525E48] truncate mt-0.5">${esc(it.meaning)}</div>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          ` : '<div class="p-8 text-center text-xs font-bold text-[#525E48]">Không có dữ liệu phù hợp trong nguồn này.</div>'}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#445E27]/15">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="font-extrabold text-[#1F261A]">Đã chọn: <b class="text-orange-600">${ST.selected.length}</b> mục</span>
            <button type="button" id="ws-pick-12" class="px-2.5 py-1 rounded-lg bg-white border border-[#445E27]/20 font-bold text-[#2E3A24]">+ Chọn nhanh 12 mục</button>
            <button type="button" id="ws-pick-all" class="px-2.5 py-1 rounded-lg bg-white border border-[#445E27]/20 font-bold text-[#2E3A24]">Chọn cả trang</button>
            ${ST.selected.length ? `<button type="button" id="ws-clear" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold">✕ Xóa chọn</button>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="ws-go-studio" class="px-4 py-2 rounded-xl bg-[#EEF1DC] hover:bg-[#e1e8c5] text-[#2B3D18] text-xs font-extrabold">✍️ Luyện viết trên máy</button>
            <button type="button" id="ws-go-pdf" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold shadow-sm">📄 Tạo phiếu PDF (${ST.selected.length}) →</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPreviewStep() {
    const templates = [
      ['stroke', '✍️ Theo thứ tự nét', 'Nét mới tô đỏ + hàng mờ tô theo'],
      ['large', '⬜ Ô chữ lớn', '8 ô/hàng • Hợp in giấy & iPad'],
      ['vocab', '📖 Phiếu Từ vựng', 'Từ + Furigana + Nghĩa + Ô chép']
    ];
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-8 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <button type="button" id="ws-back-picker" class="px-3 py-1.5 rounded-xl bg-white border border-[#445E27]/20 text-xs font-extrabold">← Chọn lại chữ / từ vựng</button>
            <span class="text-xs font-bold text-[#525E48]">${ST.loadingSvg ? '⏳ Đang tải nét viết KanjiVG chuẩn...' : '✓ Bản xem trước chuẩn khổ giấy A4'}</span>
          </div>
          <div class="rounded-2xl border border-[#445E27]/20 bg-slate-200/70 p-3 max-h-[68vh] overflow-y-auto">
            ${renderSheetDocumentHtml()}
          </div>
        </div>

        <div class="lg:col-span-4 space-y-3 bg-white p-4 rounded-2xl border border-[#445E27]/20">
          <button type="button" id="ws-print-btn" class="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-black shadow-sm">🖨️ In / Lưu File PDF</button>

          <div class="space-y-1.5">
            <div class="text-xs font-black text-[#1F261A]">Mẫu phiếu in (Đổi mẫu không mất chữ)</div>
            <div class="grid grid-cols-1 gap-1.5">
              ${templates.map(([k, name, desc]) => `
                <button type="button" data-ws-tpl="${k}" class="p-2.5 rounded-xl border-2 text-left transition ${ST.template === k ? 'border-sky-600 bg-sky-50' : 'border-[#445E27]/15 bg-[#FAFAF7]'}">
                  <div class="text-xs font-extrabold text-[#1F261A]">${name}</div>
                  <div class="text-[10.5px] text-[#525E48]">${desc}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="space-y-1.5 pt-2 border-t border-[#445E27]/12">
            <label class="text-xs font-extrabold text-[#1F261A] block">Tiêu đề phiếu</label>
            <input id="ws-title-inp" type="text" value="${esc(ST.title)}" placeholder="VD: Luyện viết Kanji N2 - Bài 1" class="w-full px-3 py-1.5 rounded-xl border border-[#445E27]/25 text-xs font-semibold" />
          </div>

          <div class="grid grid-cols-2 gap-2 text-xs">
            <label class="space-y-1 block">
              <span class="font-bold text-[#525E48]">Hàng tô mờ thêm</span>
              <select id="ws-extra-rows" class="w-full px-2.5 py-1.5 rounded-xl border border-[#445E27]/25 font-bold bg-[#F9FAF2]">
                <option value="0" ${ST.extraTraceRows === 0 ? 'selected' : ''}>0 hàng</option>
                <option value="1" ${ST.extraTraceRows === 1 ? 'selected' : ''}>1 hàng (Chuẩn)</option>
                <option value="2" ${ST.extraTraceRows === 2 ? 'selected' : ''}>2 hàng</option>
              </select>
            </label>
            <label class="space-y-1 block">
              <span class="font-bold text-[#525E48]">Độ đậm chữ mờ</span>
              <select id="ws-trace-op" class="w-full px-2.5 py-1.5 rounded-xl border border-[#445E27]/25 font-bold bg-[#F9FAF2]">
                <option value="0.14" ${ST.traceOpacity <= 0.16 ? 'selected' : ''}>Nhạt</option>
                <option value="0.22" ${ST.traceOpacity > 0.16 && ST.traceOpacity < 0.28 ? 'selected' : ''}>Vừa (Chuẩn)</option>
                <option value="0.32" ${ST.traceOpacity >= 0.28 ? 'selected' : ''}>Đậm rõ</option>
              </select>
            </label>
          </div>

          <div class="space-y-1.5 text-xs font-bold text-[#2E3A24]">
            <label class="flex items-center gap-2 cursor-pointer">
              <input id="ws-chk-header" type="checkbox" ${ST.showHeaderLine ? 'checked' : ''} />
              <span>Hiện dòng Họ tên / Ngày</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input id="ws-chk-wm" type="checkbox" ${ST.showWatermark ? 'checked' : ''} />
              <span>Hiện chân trang Lâm Đặng</span>
            </label>
          </div>
        </div>
      </div>
    `;
  }

  function renderModal() {
    let modal = document.getElementById('ld-writing-sheet-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ld-writing-sheet-modal';
      modal.className = 'fixed inset-0 z-[99] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="ld-modal-card w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-3xl p-4 sm:p-6 space-y-4 bg-[#F9FAF2] text-[#1F261A] shadow-2xl">
        <div class="flex items-center justify-between gap-2 pb-3 border-b border-[#445E27]/15">
          <div>
            <h2 class="text-base sm:text-xl font-black text-[#1F261A]">🖨️ Tạo Phiếu Luyện Viết Kanji &amp; Từ Vựng (PDF / In A4)</h2>
            <p class="text-[11px] sm:text-xs text-[#525E48]">Tự do chọn chữ từ kho dữ liệu của bạn • Luyện viết trên máy hoặc xuất PDF thứ tự nét chuẩn Nhật Bản</p>
          </div>
          <button type="button" id="ws-close-btn" class="w-8 h-8 rounded-full bg-white border border-[#445E27]/20 font-bold text-[#1F261A]">✕</button>
        </div>
        ${ST.step === 'picker' ? renderPickerStep() : renderPreviewStep()}
      </div>
    `;

    modal.querySelector('#ws-close-btn')?.addEventListener('click', closeModal);

    if (ST.step === 'picker') {
      const rawItems = collectItems(ST.source, ST.lesson);
      const q = ST.search.trim().toLowerCase();
      const filtered = rawItems.filter(it => !q || [it.jp, it.reading, it.hv, it.meaning].join(' ').toLowerCase().includes(q));
      const shown = filtered.slice(0, 240);

      modal.querySelector('#ws-src')?.addEventListener('change', (e) => { ST.source = e.target.value; ST.lesson = 'ALL'; renderModal(); });
      modal.querySelector('#ws-les')?.addEventListener('change', (e) => { ST.lesson = e.target.value; renderModal(); });
      modal.querySelector('#ws-search')?.addEventListener('input', (e) => {
        ST.search = e.target.value;
        renderModal();
        const el = document.getElementById('ws-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
      modal.querySelector('#ws-manual-add')?.addEventListener('click', () => {
        const inp = document.getElementById('ws-manual-inp');
        if (inp && inp.value.trim()) { addManualText(inp.value); inp.value = ''; }
      });
      modal.querySelectorAll('[data-ws-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = shown[Number(btn.getAttribute('data-ws-pick'))];
          if (item) toggleItem(item);
        });
      });
      modal.querySelector('#ws-pick-12')?.addEventListener('click', () => {
        shown.slice(0, 12).forEach(it => { if (!isSelected(it.jp)) ST.selected.push(it); });
        renderModal();
      });
      modal.querySelector('#ws-pick-all')?.addEventListener('click', () => {
        shown.slice(0, 40).forEach(it => { if (!isSelected(it.jp)) ST.selected.push(it); });
        renderModal();
      });
      modal.querySelector('#ws-clear')?.addEventListener('click', () => { ST.selected = []; renderModal(); });
      modal.querySelector('#ws-go-studio')?.addEventListener('click', launchWritingStudioWithSelected);
      modal.querySelector('#ws-go-pdf')?.addEventListener('click', () => {
        if (!ST.selected.length) { alert('Hãy chọn ít nhất 1 chữ Kanji hoặc Từ vựng!'); return; }
        ST.template = ST.source === 'vocab31' ? 'vocab' : 'stroke';
        ST.step = 'preview';
        renderModal();
        ensureStrokesForSelected();
      });
    } else {
      modal.querySelector('#ws-back-picker')?.addEventListener('click', () => { ST.step = 'picker'; renderModal(); });
      modal.querySelector('#ws-print-btn')?.addEventListener('click', printPdf);
      modal.querySelectorAll('[data-ws-tpl]').forEach(b => {
        b.addEventListener('click', () => {
          ST.template = b.getAttribute('data-ws-tpl');
          renderModal();
          if (ST.template !== 'vocab') ensureStrokesForSelected();
        });
      });
      modal.querySelector('#ws-title-inp')?.addEventListener('input', (e) => { ST.title = e.target.value; });
      modal.querySelector('#ws-title-inp')?.addEventListener('change', () => renderModal());
      modal.querySelector('#ws-extra-rows')?.addEventListener('change', (e) => { ST.extraTraceRows = Number(e.target.value); renderModal(); });
      modal.querySelector('#ws-trace-op')?.addEventListener('change', (e) => { ST.traceOpacity = Number(e.target.value); renderModal(); });
      modal.querySelector('#ws-chk-header')?.addEventListener('change', (e) => { ST.showHeaderLine = e.target.checked; renderModal(); });
      modal.querySelector('#ws-chk-wm')?.addEventListener('change', (e) => { ST.showWatermark = e.target.checked; renderModal(); });
    }
  }

  window.LamDangWritingSheet = {
    open(defaultSource) {
      ST.step = 'picker';
      if (defaultSource) ST.source = defaultSource;
      renderModal();
    }
  };
})();
