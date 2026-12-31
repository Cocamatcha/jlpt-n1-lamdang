/* ============================================================================
 * LÂM ĐẶNG — TRUNG TÂM QUẢN TRỊ & BÁO CÁO ADMIN (SUPABASE ANALYTICS + RBAC)
 * Thống kê hoạt động (Hôm nay / Tuần / Tháng), lượt đăng nhập, tiến độ theo cấp
 * (N5, N4, N3, N2, N1, BJT), phân quyền 1-click, xuất CSV & Nhật ký bảo mật.
 * ============================================================================ */
(function () {
  'use strict';

  const ALL_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1', 'BJT'];
  const ST = {
    sb: null,
    tab: 'overview', // 'overview' | 'members' | 'progress' | 'audit'
    search: '',
    filter: 'all', // 'all' | 'today' | 'week' | 'vip' | 'free' | 'expiring' | 'banned'
    sort: 'active', // 'active' | 'mastered' | 'logins' | 'created'
    auditRange: '7d', // 'today' | '7d' | '30d'
    detailUserId: null,
    rows: [],
    progressRows: [],
    auditRows: [],
    enriched: [],
    hasLoginCol: false
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function startOfTodayMs() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function fmtRelative(ts) {
    if (!ts) return 'Chưa có';
    const diff = Date.now() - ts;
    if (diff < 60000) return 'Vừa xong';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' phút trước';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' giờ trước';
    const days = Math.floor(diff / 86400000);
    if (days <= 30) return days + ' ngày trước';
    return new Date(ts).toLocaleDateString('vi-VN');
  }

  function fmtDateTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN');
  }

  function parseProgressStats(pJson) {
    const p = (pJson && typeof pJson === 'object') ? pJson : {};
    const srs = (p.srs && typeof p.srs === 'object') ? p.srs : {};
    const srsVals = Object.values(srs);
    let mastered = 0;
    let learning = 0;
    for (let i = 0; i < srsVals.length; i++) {
      const v = srsVals[i];
      if (!v) continue;
      if (
        v.status === 'mastered' ||
        (Number(v.stability) >= 14) ||
        (Number(v.reps) >= 3 && Number(v.intervalDays || 0) >= 6)
      ) {
        mastered++;
      } else {
        learning++;
      }
    }
    const mistakes = p.mistakes && typeof p.mistakes === 'object' ? Object.keys(p.mistakes).length : 0;
    const bookmarks = p.bookmarks && typeof p.bookmarks === 'object' ? Object.keys(p.bookmarks).length : 0;
    const streak = Number(p.studyStats?.streak || p.streak || 0);
    const totalAnswered = Number(p.studyStats?.totalAnswered || 0);
    return {
      totalItems: mastered + learning,
      mastered,
      learning,
      mistakes,
      bookmarks,
      streak,
      totalAnswered
    };
  }

  function enrichData() {
    const now = Date.now();
    const today0 = startOfTodayMs();
    const weekAgo = now - 7 * 86400000;
    const monthAgo = now - 30 * 86400000;

    // Group progress by user_id
    const progByUser = {};
    ST.progressRows.forEach(pr => {
      if (!progByUser[pr.user_id]) progByUser[pr.user_id] = {};
      const stats = parseProgressStats(pr.progress_json);
      stats.updatedAt = pr.updated_at ? new Date(pr.updated_at).getTime() : 0;
      progByUser[pr.user_id][pr.course_id || 'N2'] = stats;
    });

    // Group audit logs by user_id
    const auditByUser = {};
    ST.auditRows.forEach(a => {
      if (!a.user_id) return;
      if (!auditByUser[a.user_id]) auditByUser[a.user_id] = [];
      auditByUser[a.user_id].push(a);
    });

    ST.enriched = ST.rows.map(r => {
      const devs = Array.isArray(r.active_devices) ? r.active_devices : [];
      let latestDevMs = 0;
      devs.forEach(d => {
        const t = d && d.last_seen ? new Date(d.last_seen).getTime() : 0;
        if (t > latestDevMs) latestDevMs = t;
      });
      const lastLoginMs = r.last_login_at ? new Date(r.last_login_at).getTime() : 0;
      const updatedMs = r.updated_at ? new Date(r.updated_at).getTime() : 0;

      const userProg = progByUser[r.id] || {};
      let latestProgMs = 0;
      let totalMastered = 0;
      let totalLearning = 0;
      let totalMistakes = 0;
      let maxStreak = 0;
      const activeCourses = [];
      ALL_LEVELS.forEach(lv => {
        const st = userProg[lv];
        if (st) {
          if (st.updatedAt > latestProgMs) latestProgMs = st.updatedAt;
          totalMastered += st.mastered;
          totalLearning += st.learning;
          totalMistakes += st.mistakes;
          if (st.streak > maxStreak) maxStreak = st.streak;
          if (st.totalItems > 0 || st.mistakes > 0) activeCourses.push(lv);
        }
      });

      const logs = auditByUser[r.id] || [];
      const loginLogs = logs.filter(l => l.action === 'login');
      const loginsToday = loginLogs.filter(l => new Date(l.created_at).getTime() >= today0).length;
      const loginsWeek = loginLogs.filter(l => new Date(l.created_at).getTime() >= weekAgo).length;
      const loginsMonth = loginLogs.filter(l => new Date(l.created_at).getTime() >= monthAgo).length;
      const latestLogMs = logs.length ? new Date(logs[0].created_at).getTime() : 0;

      const lastSeenMs = Math.max(latestDevMs, lastLoginMs, latestProgMs, latestLogMs, updatedMs);
      const isOnline = lastSeenMs > 0 && (now - lastSeenMs) <= 15 * 60000;
      const activeToday = lastSeenMs >= today0;
      const activeWeek = lastSeenMs >= weekAgo;
      const activeMonth = lastSeenMs >= monthAgo;

      const totalLoginCount = Math.max(
        Number(r.login_count || 0),
        loginLogs.length,
        devs.length > 0 ? devs.length : (lastSeenMs ? 1 : 0)
      );

      let vipDaysLeft = null;
      if (r.role === 'vip' && r.vip_until) {
        vipDaysLeft = Math.ceil((new Date(r.vip_until).getTime() - now) / 86400000);
      }

      return {
        ...r,
        devs,
        userProg,
        activeCourses,
        totalMastered,
        totalLearning,
        totalLearned: totalMastered + totalLearning,
        totalMistakes,
        maxStreak,
        lastSeenMs,
        isOnline,
        activeToday,
        activeWeek,
        activeMonth,
        totalLoginCount,
        loginsToday: loginsToday || (activeToday ? 1 : 0),
        loginsWeek: loginsWeek || (activeWeek ? 1 : 0),
        loginsMonth: loginsMonth || (activeMonth ? 1 : 0),
        vipDaysLeft
      };
    });
  }

  function formatVipBadge(r) {
    if (r.role === 'admin') return '<span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 border border-amber-400/50 text-[10px] font-black">👑 ADMIN</span>';
    if (r.role !== 'vip') return '<span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">Free</span>';
    if (!r.vip_until) return '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black">★ VIP Trọn đời</span>';
    const dStr = new Date(r.vip_until).toLocaleDateString('vi-VN');
    if (r.vipDaysLeft <= 0) return `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-black">⏰ Hết hạn (${dStr})</span>`;
    return `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black">★ VIP còn ${r.vipDaysLeft}d</span>`;
  }

  function formatActivityBadge(r) {
    if (r.isOnline) return '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>Online</span>';
    if (r.activeToday) return '<span class="px-2 py-0.5 rounded-full bg-lime-100 text-lime-800 text-[10px] font-extrabold">🟡 Hôm nay</span>';
    if (r.activeWeek) return '<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-extrabold">🔵 Tuần này</span>';
    if (r.activeMonth) return '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">⚪ Tháng này</span>';
    return '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[10px] font-bold">Ngủ đông</span>';
  }

  function renderKpiCards() {
    const all = ST.enriched;
    const total = all.length;
    const vipCount = all.filter(x => x.role === 'vip' && (x.vipDaysLeft === null || x.vipDaysLeft > 0)).length;
    const adminCount = all.filter(x => x.role === 'admin').length;
    const bannedCount = all.filter(x => x.is_banned).length;
    const onlineCount = all.filter(x => x.isOnline).length;
    const todayCount = all.filter(x => x.activeToday).length;
    const weekCount = all.filter(x => x.activeWeek).length;
    const monthCount = all.filter(x => x.activeMonth).length;
    const sumLoginsToday = all.reduce((s, x) => s + x.loginsToday, 0);
    const sumLoginsWeek = all.reduce((s, x) => s + x.loginsWeek, 0);
    const sumLoginsMonth = all.reduce((s, x) => s + x.loginsMonth, 0);
    const sumMastered = all.reduce((s, x) => s + x.totalMastered, 0);
    const sumLearned = all.reduce((s, x) => s + x.totalLearned, 0);

    const cards = [
      { icon: '👥', label: 'Tổng tài khoản', val: total, sub: `VIP: ${vipCount} • Admin: ${adminCount} • Khóa: ${bannedCount}`, tone: 'bg-white border-[#445E27]/20' },
      { icon: '🟢', label: 'Hoạt động hôm nay', val: todayCount, sub: `Đang online: ${onlineCount} • Tỉ lệ: ${total ? Math.round(todayCount * 100 / total) : 0}%`, tone: 'bg-emerald-50/80 border-emerald-300/70' },
      { icon: '📅', label: 'Hoạt động 7 ngày', val: weekCount, sub: `Tỉ lệ duy trì tuần: ${total ? Math.round(weekCount * 100 / total) : 0}%`, tone: 'bg-sky-50/80 border-sky-300/70' },
      { icon: '🗓️', label: 'Hoạt động 30 ngày', val: monthCount, sub: `Tỉ lệ duy trì tháng: ${total ? Math.round(monthCount * 100 / total) : 0}%`, tone: 'bg-indigo-50/80 border-indigo-300/70' },
      { icon: '🔑', label: 'Lượt đăng nhập', val: `${sumLoginsToday} / ${sumLoginsWeek}`, sub: `Hôm nay / Tuần • Tháng: ${sumLoginsMonth}`, tone: 'bg-amber-50/80 border-amber-300/70' },
      { icon: '🧠', label: 'Kiến thức đã học', val: sumLearned.toLocaleString('vi-VN'), sub: `Đã thuộc vững FSRS-6: ${sumMastered.toLocaleString('vi-VN')}`, tone: 'bg-lime-50/80 border-lime-400/60' }
    ];

    return `
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        ${cards.map(c => `
          <div class="p-3 rounded-2xl border ${c.tone} space-y-1">
            <div class="text-[11px] font-extrabold text-[#525E48] flex items-center gap-1"><span>${c.icon}</span><span>${c.label}</span></div>
            <div class="text-lg sm:text-xl font-black text-[#1F261A]">${c.val}</div>
            <div class="text-[10px] font-bold text-[#525E48] leading-snug">${c.sub}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderOverviewTab() {
    // 1. 14-day activity chart
    const days = [];
    const today0 = startOfTodayMs();
    for (let i = 13; i >= 0; i--) {
      const dStart = today0 - i * 86400000;
      const dEnd = dStart + 86400000;
      const dObj = new Date(dStart);
      const label = dObj.getDate() + '/' + (dObj.getMonth() + 1);
      // Count logins from audit logs OR active users whose lastSeen falls on that day
      let cnt = ST.auditRows.filter(a => {
        if (a.action !== 'login') return false;
        const t = new Date(a.created_at).getTime();
        return t >= dStart && t < dEnd;
      }).length;
      if (cnt === 0) {
        cnt = ST.enriched.filter(u => u.lastSeenMs >= dStart && u.lastSeenMs < dEnd).length;
      }
      days.push({ label, cnt });
    }
    const maxCnt = Math.max(1, ...days.map(d => d.cnt));

    // 2. Per-level breakdown
    const lvStats = ALL_LEVELS.map(lv => {
      let learners = 0, mastered = 0, learning = 0, mistakes = 0, allowed = 0;
      ST.enriched.forEach(u => {
        if ((u.allowed_levels || []).includes(lv)) allowed++;
        const p = u.userProg[lv];
        if (p && (p.totalItems > 0 || p.mistakes > 0)) {
          learners++;
          mastered += p.mastered;
          learning += p.learning;
          mistakes += p.mistakes;
        }
      });
      return { lv, allowed, learners, mastered, learning, mistakes };
    });

    // 3. Top learners
    const topLearners = [...ST.enriched]
      .sort((a, b) => (b.totalMastered - a.totalMastered) || (b.totalLearned - a.totalLearned))
      .slice(0, 8);

    return `
      <div class="space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div class="lg:col-span-7 p-4 rounded-2xl bg-white border border-[#445E27]/20 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-black text-[#1F261A]">📊 Lượt đăng nhập &amp; hoạt động 14 ngày gần nhất</h3>
              <span class="text-[11px] font-bold text-[#525E48]">Đỉnh: ${maxCnt} lượt/ngày</span>
            </div>
            <div class="h-36 flex items-end gap-1.5 pt-4 px-1">
              ${days.map(d => {
                const hPct = Math.max(6, Math.round((d.cnt / maxCnt) * 100));
                return `
                  <div class="flex-1 flex flex-col items-center gap-1 min-w-0">
                    <div class="text-[10px] font-extrabold text-[#445E27]">${d.cnt || ''}</div>
                    <div class="w-full rounded-t-lg ${d.cnt > 0 ? 'bg-[#445E27]' : 'bg-[#E5E9D5]'} transition-all" style="height:${hPct}%" title="${d.label}: ${d.cnt} lượt"></div>
                    <div class="text-[9px] font-bold text-[#525E48] truncate">${d.label}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="lg:col-span-5 p-4 rounded-2xl bg-white border border-[#445E27]/20 space-y-2.5">
            <h3 class="text-sm font-black text-[#1F261A]">🎯 Tiến độ theo Cấp độ học (6 Kho)</h3>
            <div class="space-y-2">
              ${lvStats.map(s => `
                <div class="p-2.5 rounded-xl bg-[#FAFAF7] border border-[#445E27]/12 flex items-center justify-between gap-2 text-xs">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-lg bg-[#445E27] text-white font-black text-[11px] w-11 text-center">${s.lv}</span>
                    <div>
                      <div class="font-extrabold text-[#1F261A]">${s.learners} HV đang học <span class="text-[#525E48] font-semibold">(${s.allowed} có quyền)</span></div>
                      <div class="text-[11px] text-[#525E48]">Thuộc vững: <b class="text-emerald-700">${s.mastered}</b> • Đang ôn: <b>${s.learning}</b> • Câu sai: <b class="text-rose-600">${s.mistakes}</b></div>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-white border border-[#445E27]/20 space-y-2.5">
          <h3 class="text-sm font-black text-[#1F261A]">🏆 Top Học viên Chăm chỉ nhất (Tổng hợp tất cả cấp độ)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            ${topLearners.map((u, i) => `
              <div class="p-3 rounded-xl bg-[#FAFAF7] border border-[#445E27]/15 space-y-1 text-xs">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-black text-[#1F261A] truncate">#${i + 1} ${esc(u.display_name || u.legacy_name || u.email.split('@')[0])}</span>
                  ${formatActivityBadge(u)}
                </div>
                <div class="text-[11px] text-[#525E48] truncate">${esc(u.email)}</div>
                <div class="pt-1 flex items-center justify-between text-[11px] font-extrabold">
                  <span class="text-emerald-700">✓ ${u.totalMastered} thuộc</span>
                  <span class="text-amber-700">● ${u.totalLearning} ôn</span>
                  <span class="text-[#525E48]">🔑 ${u.totalLoginCount}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function getFilteredMembers() {
    const q = ST.search.trim().toLowerCase();
    let list = ST.enriched.filter(u => {
      if (ST.filter === 'today' && !u.activeToday) return false;
      if (ST.filter === 'week' && !u.activeWeek) return false;
      if (ST.filter === 'vip' && u.role !== 'vip') return false;
      if (ST.filter === 'free' && u.role !== 'free') return false;
      if (ST.filter === 'expiring' && !(u.role === 'vip' && u.vipDaysLeft !== null && u.vipDaysLeft <= 14)) return false;
      if (ST.filter === 'banned' && !u.is_banned) return false;
      if (!q) return true;
      const hay = [u.email, u.display_name, u.legacy_name, (u.allowed_levels || []).join(' ')].join(' ').toLowerCase();
      return hay.includes(q);
    });
    list.sort((a, b) => {
      if (ST.sort === 'mastered') return (b.totalMastered - a.totalMastered) || (b.totalLearned - a.totalLearned);
      if (ST.sort === 'logins') return b.totalLoginCount - a.totalLoginCount;
      if (ST.sort === 'created') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return b.lastSeenMs - a.lastSeenMs;
    });
    return list;
  }

  function renderMembersTab() {
    const list = getFilteredMembers();
    const filterPills = [
      ['all', 'Tất cả'],
      ['today', '🟢 Hôm nay'],
      ['week', '📅 7 ngày'],
      ['vip', '⭐ VIP'],
      ['free', 'Free'],
      ['expiring', '⏰ Sắp hết hạn'],
      ['banned', '🚫 Đã khóa']
    ];
    return `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <input id="ld-adm-search" type="search" autocomplete="off" value="${esc(ST.search)}" placeholder="Tìm theo Gmail, tên học viên, tên lớp cũ..." class="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#445E27]/25 bg-white text-xs sm:text-sm font-semibold" />
          <select id="ld-adm-sort" class="px-3 py-2 rounded-xl border border-[#445E27]/25 bg-white text-xs font-extrabold">
            <option value="active" ${ST.sort === 'active' ? 'selected' : ''}>Sắp xếp: Hoạt động gần nhất</option>
            <option value="mastered" ${ST.sort === 'mastered' ? 'selected' : ''}>Sắp xếp: Kiến thức đã thuộc</option>
            <option value="logins" ${ST.sort === 'logins' ? 'selected' : ''}>Sắp xếp: Số lượt đăng nhập</option>
            <option value="created" ${ST.sort === 'created' ? 'selected' : ''}>Sắp xếp: Mới đăng ký</option>
          </select>
        </div>

        <div class="flex flex-wrap gap-1.5">
          ${filterPills.map(([k, lbl]) => `
            <button type="button" data-adm-filter="${k}" class="px-3 py-1 rounded-full text-xs font-extrabold border ${ST.filter === k ? 'bg-[#445E27] text-white border-[#445E27]' : 'bg-white text-[#2E3A24] border-[#445E27]/20'}">${lbl}</button>
          `).join('')}
          <span class="ml-auto text-xs font-bold text-[#525E48] self-center">Hiển thị ${list.length}/${ST.enriched.length} tài khoản</span>
        </div>

        <div class="space-y-3">
          ${list.map(r => {
            const devCount = r.devs.length;
            const maxDev = Number(r.max_devices) || 2;
            const hasTimedVip = r.role === 'vip' && !!r.vip_until;
            const defaultPlan = r.role === 'admin'
              ? 'admin'
              : (r.role === 'free' ? 'free' : (hasTimedVip ? 'vip_keep' : 'vip_lifetime'));
            const progChips = ALL_LEVELS.map(lv => {
              const p = r.userProg[lv];
              if (!p || (p.totalItems === 0 && p.mistakes === 0)) return '';
              return `<span class="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[10px] font-extrabold text-emerald-900">${lv}: ${p.mastered} thuộc / ${p.totalItems} học</span>`;
            }).filter(Boolean).join(' ');

            return `
              <div class="ld-modal-row p-3.5 sm:p-4 rounded-2xl bg-white border border-[#445E27]/20 space-y-3 text-xs">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div class="space-y-1 min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="font-black text-sm text-[#1F261A] break-all">${esc(r.email)}</span>
                      ${formatActivityBadge(r)}
                      ${formatVipBadge(r)}
                      ${r.is_banned ? '<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black">ĐÃ KHÓA</span>' : ''}
                    </div>
                    <div class="text-[11px] text-[#525E48] flex flex-wrap gap-x-3 gap-y-0.5">
                      <span>Tên: <b class="text-[#1F261A]">${esc(r.display_name || '-')}</b></span>
                      ${r.legacy_name ? `<span>Lớp cũ: <b class="text-emerald-700">${esc(r.legacy_name)}</b></span>` : ''}
                      <span>Lần cuối: <b>${fmtRelative(r.lastSeenMs)}</b></span>
                      <span>Đăng nhập: <b>${r.totalLoginCount} lượt</b> (Tuần: ${r.loginsWeek} • Tháng: ${r.loginsMonth})</span>
                      <span>Thiết bị: <b>${devCount}/${maxDev >= 99 ? '∞' : maxDev}</b></span>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 pt-1">
                      ${progChips || '<span class="text-[11px] text-slate-400 italic">Chưa đồng bộ tiến độ học lên Cloud</span>'}
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="LamDangAdminCenter.saveMemberRole('${r.id}', ${r.is_banned ? 'true' : 'false'})" class="ld-gold-btn px-3 py-1.5 rounded-xl font-black">💾 Lưu</button>
                    <button type="button" onclick="LamDangAdminCenter.saveMemberRole('${r.id}', ${r.is_banned ? 'false' : 'true'})" class="px-2.5 py-1.5 rounded-xl border ${r.is_banned ? 'border-emerald-500 text-emerald-700' : 'border-rose-400 text-rose-600'} font-extrabold">${r.is_banned ? 'Mở khóa' : 'Khóa'}</button>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-[#445E27]/12">
                  <label class="inline-flex items-center gap-1 font-bold">
                    <span class="text-[#525E48] text-[11px]">Gói:</span>
                    <select id="ld-plan-${r.id}" class="px-2 py-1.5 rounded-xl border border-[#445E27]/25 font-bold bg-[#F9FAF2]">
                      <option value="free" ${defaultPlan === 'free' ? 'selected' : ''}>Free (Miễn phí)</option>
                      ${hasTimedVip ? `<option value="vip_keep" selected>VIP — Giữ nguyên (${new Date(r.vip_until).toLocaleDateString('vi-VN')})</option>` : ''}
                      <option value="vip_30">VIP 1 tháng (+30 ngày)</option>
                      <option value="vip_90">VIP 3 tháng (+90 ngày)</option>
                      <option value="vip_180">VIP 6 tháng (+180 ngày)</option>
                      <option value="vip_365">VIP 1 năm (+365 ngày)</option>
                      <option value="vip_lifetime" ${defaultPlan === 'vip_lifetime' ? 'selected' : ''}>VIP Trọn đời</option>
                      <option value="admin" ${defaultPlan === 'admin' ? 'selected' : ''}>Admin (Toàn quyền)</option>
                    </select>
                  </label>
                  <label class="inline-flex items-center gap-1 font-bold">
                    <span class="text-[#525E48] text-[11px]">Thiết bị:</span>
                    <select id="ld-dev-${r.id}" class="px-2 py-1.5 rounded-xl border border-[#445E27]/25 font-bold bg-[#F9FAF2]">
                      <option value="1" ${maxDev === 1 ? 'selected' : ''}>1 TB</option>
                      <option value="2" ${maxDev === 2 ? 'selected' : ''}>2 TB</option>
                      <option value="3" ${maxDev === 3 ? 'selected' : ''}>3 TB</option>
                      <option value="5" ${maxDev === 5 ? 'selected' : ''}>5 TB</option>
                      <option value="99" ${maxDev >= 99 ? 'selected' : ''}>∞ TB</option>
                    </select>
                  </label>
                  <div class="flex flex-wrap items-center gap-1 sm:ml-auto">
                    ${ALL_LEVELS.map(lv => `
                      <label class="px-2 py-1 rounded-lg border border-[#445E27]/20 bg-[#EEF1DC]/70 cursor-pointer inline-flex items-center gap-1 font-bold">
                        <input type="checkbox" class="ld-lv-${r.id}" value="${lv}" ${(r.allowed_levels || []).includes(lv) ? 'checked' : ''} />${lv}
                      </label>
                    `).join('')}
                  </div>
                </div>
              </div>
            `;
          }).join('') || '<div class="p-8 text-center text-xs font-bold text-[#525E48]">Không có tài khoản nào khớp bộ lọc.</div>'}
        </div>
      </div>
    `;
  }

  function renderProgressTab() {
    const sorted = [...ST.enriched].sort((a, b) => b.totalLearned - a.totalLearned);
    return `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-bold text-[#525E48]">Bảng đối chiếu tiến độ học (Đã thuộc / Tổng đang học) theo từng cấp độ của toàn bộ học viên.</div>
          <button type="button" onclick="LamDangAdminCenter.exportCsv()" class="px-3.5 py-2 rounded-xl bg-[#445E27] text-white text-xs font-extrabold">📥 Xuất báo cáo Excel (CSV)</button>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-[#445E27]/20 bg-white">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-[#EEF1DC] text-[#1F261A] font-black">
                <th class="p-2.5 border-b border-[#445E27]/15">Học viên</th>
                <th class="p-2.5 border-b border-[#445E27]/15 text-center">Đăng nhập</th>
                ${ALL_LEVELS.map(lv => `<th class="p-2.5 border-b border-[#445E27]/15 text-center">${lv}</th>`).join('')}
                <th class="p-2.5 border-b border-[#445E27]/15 text-right">Tổng thuộc</th>
              </tr>
            </thead>
            <tbody>
              ${sorted.map(u => `
                <tr class="border-b border-[#445E27]/10 hover:bg-[#FAFAF7]">
                  <td class="p-2.5">
                    <div class="font-extrabold text-[#1F261A]">${esc(u.display_name || u.legacy_name || u.email.split('@')[0])}</div>
                    <div class="text-[10px] text-[#525E48]">${esc(u.email)} • ${fmtRelative(u.lastSeenMs)}</div>
                  </td>
                  <td class="p-2.5 text-center font-bold">${u.totalLoginCount}</td>
                  ${ALL_LEVELS.map(lv => {
                    const p = u.userProg[lv];
                    if (!p || p.totalItems === 0) return '<td class="p-2.5 text-center text-slate-300">—</td>';
                    return `<td class="p-2.5 text-center"><span class="font-extrabold text-emerald-700">${p.mastered}</span><span class="text-[#525E48]">/${p.totalItems}</span></td>`;
                  }).join('')}
                  <td class="p-2.5 text-right font-black text-emerald-700">${u.totalMastered}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAuditTab() {
    const now = Date.now();
    const minMs = ST.auditRange === 'today' ? startOfTodayMs() : (ST.auditRange === '7d' ? now - 7 * 86400000 : now - 30 * 86400000);
    const userMap = {};
    ST.enriched.forEach(u => { userMap[u.id] = u; });
    const logs = ST.auditRows.filter(l => new Date(l.created_at).getTime() >= minMs).slice(0, 150);

    return `
      <div class="space-y-3">
        ${!ST.hasLoginCol ? `
          <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <div>
              <b>💡 Mẹo mở khóa đếm lượt đăng nhập chính xác tuyệt đối:</b> Chạy file <code>supabase/03_admin_login_analytics.sql</code> 1 lần trong Supabase SQL Editor để tự động ghi nhận mọi phiên đăng nhập vào nhật ký.
            </div>
            <button type="button" onclick="LamDangAdminCenter.copyAnalyticsSql()" class="px-3 py-1.5 rounded-xl bg-amber-500 text-white font-extrabold shrink-0">📋 Copy SQL 1-click</button>
          </div>
        ` : ''}
        <div class="flex items-center gap-1.5">
          ${[['today', 'Hôm nay'], ['7d', '7 ngày qua'], ['30d', '30 ngày qua']].map(([k, lbl]) => `
            <button type="button" data-adm-arange="${k}" class="px-3 py-1 rounded-full text-xs font-extrabold border ${ST.auditRange === k ? 'bg-[#445E27] text-white border-[#445E27]' : 'bg-white text-[#2E3A24] border-[#445E27]/20'}">${lbl}</button>
          `).join('')}
          <span class="ml-auto text-xs font-bold text-[#525E48]">${logs.length} bản ghi gần nhất</span>
        </div>
        <div class="space-y-1.5 max-h-[45vh] overflow-y-auto">
          ${logs.map(l => {
            const u = userMap[l.user_id];
            const isAlert = l.action === 'rate_limit_alert';
            return `
              <div class="p-2.5 rounded-xl border ${isAlert ? 'bg-rose-50 border-rose-300' : 'bg-white border-[#445E27]/15'} flex flex-wrap items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 py-0.5 rounded-md font-extrabold text-[10px] ${isAlert ? 'bg-rose-600 text-white' : (l.action === 'login' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700')}">${esc(l.action)}</span>
                  <span class="font-bold text-[#1F261A] truncate">${esc(u ? (u.display_name || u.email) : (l.user_id || 'Hệ thống'))}</span>
                  ${l.meta && l.meta.label ? `<span class="text-[11px] text-[#525E48]">• ${esc(l.meta.label)}</span>` : ''}
                </div>
                <span class="text-[11px] font-bold text-[#525E48]">${fmtDateTime(new Date(l.created_at).getTime())}</span>
              </div>
            `;
          }).join('') || '<div class="p-8 text-center text-xs font-bold text-[#525E48]">Chưa có nhật ký đăng nhập trong khoảng thời gian này.</div>'}
        </div>
      </div>
    `;
  }

  function renderModal() {
    let modal = document.getElementById('ld-admin-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ld-admin-modal';
      modal.className = 'fixed inset-0 z-[98] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4';
      document.body.appendChild(modal);
    }

    const tabs = [
      ['overview', '📊 Tổng quan & Biểu đồ'],
      ['members', `👥 Tài khoản & Phân quyền (${ST.enriched.length})`],
      ['progress', '📈 Tiến độ theo Cấp độ'],
      ['audit', '📝 Nhật ký & Bảo mật']
    ];

    let bodyHtml = '';
    if (ST.tab === 'overview') bodyHtml = renderOverviewTab();
    else if (ST.tab === 'members') bodyHtml = renderMembersTab();
    else if (ST.tab === 'progress') bodyHtml = renderProgressTab();
    else bodyHtml = renderAuditTab();

    modal.innerHTML = `
      <div class="ld-modal-card w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-3xl p-4 sm:p-6 space-y-4 bg-[#F9FAF2] text-[#1F261A]">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#445E27]/15">
          <div>
            <h2 class="text-base sm:text-xl font-black text-[#1F261A]">👑 Trung Tâm Quản Trị &amp; Báo Cáo Admin</h2>
            <p class="text-[11px] sm:text-xs text-[#525E48]">Thống kê hoạt động realtime • Lượt đăng nhập (Ngày/Tuần/Tháng) • Tiến độ 6 cấp độ • Phân quyền 1-click</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="LamDangAdminCenter.reload()" class="px-3 py-1.5 rounded-full bg-white border border-[#445E27]/20 text-xs font-extrabold">🔄 Làm mới</button>
            <button type="button" onclick="document.getElementById('ld-admin-modal')?.remove()" class="w-8 h-8 rounded-full bg-white border border-[#445E27]/20 font-bold text-[#1F261A]">✕</button>
          </div>
        </div>

        ${renderKpiCards()}

        <div class="flex flex-wrap gap-1.5 border-b border-[#445E27]/15 pb-3">
          ${tabs.map(([k, lbl]) => `
            <button type="button" data-adm-tab="${k}" class="px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${ST.tab === k ? 'bg-[#445E27] text-white shadow-sm' : 'bg-white text-[#2E3A24] border border-[#445E27]/20 hover:bg-[#EEF1DC]'}">${lbl}</button>
          `).join('')}
        </div>

        <div>${bodyHtml}</div>
      </div>
    `;

    modal.querySelectorAll('[data-adm-tab]').forEach(b => {
      b.addEventListener('click', () => { ST.tab = b.getAttribute('data-adm-tab'); renderModal(); });
    });
    modal.querySelectorAll('[data-adm-filter]').forEach(b => {
      b.addEventListener('click', () => { ST.filter = b.getAttribute('data-adm-filter'); renderModal(); });
    });
    modal.querySelectorAll('[data-adm-arange]').forEach(b => {
      b.addEventListener('click', () => { ST.auditRange = b.getAttribute('data-adm-arange'); renderModal(); });
    });
    const searchEl = modal.querySelector('#ld-adm-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        ST.search = e.target.value;
        renderModal();
        const nextEl = document.getElementById('ld-adm-search');
        if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(nextEl.value.length, nextEl.value.length); }
      });
    }
    const sortEl = modal.querySelector('#ld-adm-sort');
    if (sortEl) {
      sortEl.addEventListener('change', (e) => { ST.sort = e.target.value; renderModal(); });
    }
  }

  async function fetchAllAndRender() {
    if (!ST.sb) return;
    // Try select with login_count/last_login_at first; fallback gracefully if migration 03 not yet run
    let profRes = await ST.sb
      .from('profiles')
      .select('id, email, display_name, legacy_name, role, allowed_levels, vip_until, max_devices, is_banned, active_devices, created_at, updated_at, login_count, last_login_at')
      .order('created_at', { ascending: false })
      .limit(500);

    if (profRes.error) {
      ST.hasLoginCol = false;
      profRes = await ST.sb
        .from('profiles')
        .select('id, email, display_name, legacy_name, role, allowed_levels, vip_until, max_devices, is_banned, active_devices, created_at, updated_at')
        .order('created_at', { ascending: false })
        .limit(500);
    } else {
      ST.hasLoginCol = true;
    }

    if (profRes.error) {
      alert('Lỗi tải danh sách tài khoản: ' + profRes.error.message);
      return;
    }

    const since30d = new Date(Date.now() - 30 * 86400000).toISOString();
    const [progRes, auditRes] = await Promise.all([
      ST.sb.from('user_progress').select('user_id, course_id, progress_json, updated_at').limit(2000),
      ST.sb.from('access_audit_logs').select('id, user_id, action, meta, created_at').gte('created_at', since30d).order('created_at', { ascending: false }).limit(1500)
    ]);

    ST.rows = profRes.data || [];
    ST.progressRows = (progRes && !progRes.error && progRes.data) ? progRes.data : [];
    ST.auditRows = (auditRes && !auditRes.error && auditRes.data) ? auditRes.data : [];

    window._ldAdminRowsMap = {};
    ST.rows.forEach(r => { window._ldAdminRowsMap[r.id] = r; });

    enrichData();
    renderModal();
  }

  async function saveMemberRole(targetId, banFlag) {
    if (!ST.sb) return;
    const planEl = document.getElementById('ld-plan-' + targetId);
    const devEl = document.getElementById('ld-dev-' + targetId);
    const lvEls = Array.from(document.querySelectorAll('.ld-lv-' + targetId + ':checked'));
    const plan = planEl ? planEl.value : 'free';
    const maxDevices = Math.max(1, parseInt(devEl ? devEl.value : '2', 10) || 2);
    const levels = lvEls.map(el => el.value);
    const prevRow = (window._ldAdminRowsMap && window._ldAdminRowsMap[targetId]) || {};

    let role = 'free';
    let vipUntil = null;
    if (plan === 'admin') { role = 'admin'; vipUntil = null; }
    else if (plan === 'vip_lifetime') { role = 'vip'; vipUntil = null; }
    else if (plan === 'vip_keep') { role = 'vip'; vipUntil = prevRow.vip_until || null; }
    else if (plan.startsWith('vip_')) {
      role = 'vip';
      const days = parseInt(plan.replace('vip_', ''), 10) || 90;
      vipUntil = new Date(Date.now() + days * 86400000).toISOString();
    }

    const { data, error } = await ST.sb.rpc('admin_update_member', {
      p_target_id: targetId,
      p_role: role,
      p_allowed_levels: levels.length ? levels : ['N2'],
      p_vip_until: vipUntil,
      p_is_banned: Boolean(banFlag),
      p_ban_reason: banFlag ? 'Khóa bởi Admin' : ''
    });
    if (error || !data?.ok) {
      alert('Lỗi cập nhật quyền: ' + (error?.message || data?.error || 'unknown'));
      return;
    }
    await ST.sb.from('profiles').update({ max_devices: maxDevices }).eq('id', targetId);
    if (typeof window.showToast === 'function') window.showToast('✅ Đã lưu phân quyền, gói VIP & thiết bị!', 'success');
    fetchAllAndRender();
  }

  function exportCsv() {
    const header = ['Email', 'TenHienThi', 'TenLopCu', 'VaiTro', 'CapDuocMo', 'LuotDangNhap', 'LanCuoiHoatDong', 'N5_Thuoc', 'N4_Thuoc', 'N3_Thuoc', 'N2_Thuoc', 'N1_Thuoc', 'BJT_Thuoc', 'TongThuoc'];
    const lines = [header.join(',')];
    ST.enriched.forEach(u => {
      const row = [
        u.email,
        u.display_name || '',
        u.legacy_name || '',
        u.role,
        (u.allowed_levels || []).join('|'),
        u.totalLoginCount,
        u.lastSeenMs ? new Date(u.lastSeenMs).toISOString() : '',
        ...ALL_LEVELS.map(lv => u.userProg[lv]?.mastered || 0),
        u.totalMastered
      ].map(v => '"' + String(v).replace(/"/g, '""') + '"');
      lines.push(row.join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bao_cao_hoc_vien_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
  }

  function copyAnalyticsSql() {
    const sql = `alter table public.profiles add column if not exists login_count int not null default 0, add column if not exists last_login_at timestamptz default null;`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(sql).then(() => {
        if (typeof window.showToast === 'function') window.showToast('📋 Đã copy SQL nhanh! Hoặc mở file supabase/03_admin_login_analytics.sql để chạy bản đầy đủ.', 'success');
      });
    }
  }

  window.LamDangAdminCenter = {
    async open(sbClient) {
      ST.sb = sbClient;
      let modal = document.getElementById('ld-admin-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'ld-admin-modal';
        modal.className = 'fixed inset-0 z-[98] bg-black/70 backdrop-blur-xs flex items-center justify-center p-3';
        document.body.appendChild(modal);
      }
      modal.innerHTML = `<div class="p-8 rounded-3xl bg-white font-extrabold text-sm text-[#445E27]">⏳ Đang tổng hợp báo cáo hoạt động, lượt đăng nhập &amp; tiến độ 6 cấp độ...</div>`;
      await fetchAllAndRender();
    },
    reload: fetchAllAndRender,
    saveMemberRole,
    exportCsv,
    copyAnalyticsSql
  };
})();
