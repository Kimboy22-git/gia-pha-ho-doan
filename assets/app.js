(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

  /* ---------------- Dữ liệu ---------------- */
  const people = THANH_VIEN.map((p) => ({ voChong: [], ...p }));
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  const childrenOf = (id) => people.filter((p) => p.cha === id).sort((a, b) => (a.thuTu || 0) - (b.thuTu || 0));
  const roots = people.filter((p) => !p.cha || !byId[p.cha]);
  const isDead = (p) => Boolean(p.namMat || p.ngayGio);
  const years = (p) => (p.namSinh || p.namMat ? `${p.namSinh || "?"} – ${p.namMat || (isDead(p) ? "?" : "nay")}` : "");
  const lunarText = (g) => (g ? `${g.ngay}/${g.thang} ÂL` : "");
  const fmtDate = (d) => d.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
  const daysBetween = (a, b) => Math.round((b - a) / 86400000);
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };

  /* Danh sách giỗ: từng người đã mất + ngày lễ chung của họ */
  function buildGioList() {
    const items = [];
    people.filter((p) => p.ngayGio).forEach((p) => {
      items.push({ ten: `Giỗ ${p.gioiTinh === "nu" ? "bà" : "ông"} ${p.ten}`, ngay: p.ngayGio.ngay, thang: p.ngayGio.thang, person: p,
        phu: `Đời thứ ${p.doi}${p.namMat ? ` · mất năm ${p.namMat}` : ""}` });
    });
    NGAY_LE_HO.forEach((l) => items.push({ ten: l.ten, ngay: l.ngay, thang: l.thang, phu: l.ghiChu || "", chung: true }));
    items.forEach((it) => {
      const n = AmLich.nextOccurrence(it.ngay, it.thang);
      it.date = n ? n.date : null;
      it.namAm = n ? n.namAm : null;
      it.con = it.date ? daysBetween(today(), it.date) : 9999;
    });
    return items;
  }
  const gioList = buildGioList();

  /* ---------------- Điều hướng ---------------- */
  function showPage() {
    const id = (location.hash || "#trang-chu").slice(1);
    const page = document.getElementById(id) && document.getElementById(id).classList.contains("page") ? id : "trang-chu";
    $$(".page").forEach((p) => p.classList.toggle("active", p.id === page));
    $$(".main-nav a").forEach((a) => a.classList.toggle("active", a.dataset.page === page));
    $(".main-nav").classList.remove("open");
    window.scrollTo(0, 0);
    setTimeout(() => window.scrollTo(0, 0), 30);
    if (page === "gia-pha") {
      const w = $("#tree-wrap");
      requestAnimationFrame(() => (w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2));
    }
  }
  window.addEventListener("hashchange", showPage);
  $(".menu-toggle").addEventListener("click", () => {
    const nav = $(".main-nav");
    nav.classList.toggle("open");
    $(".menu-toggle").setAttribute("aria-expanded", nav.classList.contains("open"));
  });

  /* ---------------- Trang chủ ---------------- */
  function renderHome() {
    document.title = DONG_HO.tieuDe;
    $("#brand-title").textContent = DONG_HO.tieuDe;
    $("#footer-title").textContent = DONG_HO.tieuDe;
    ["#brand-slogan", "#hero-slogan", "#footer-slogan"].forEach((s) => ($(s).textContent = DONG_HO.khauHieu));
    $(".hero-title").textContent = DONG_HO.ten;

    // Hôm nay
    const t = today();
    const al = AmLich.solar2Lunar(t.getDate(), t.getMonth() + 1, t.getFullYear());
    const homNay = gioList.filter((g) => g.con === 0);
    const ganNhat = [...gioList].sort((a, b) => a.con - b.con)[0];
    $("#today-card").innerHTML = `
      <div class="t-label">Hôm nay</div>
      <div class="t-solar">${esc(fmtDate(t))}</div>
      <div class="t-day">${al.ngay}</div>
      <div class="t-lunar">Tháng ${al.thang}${al.nhuan ? " (nhuận)" : ""} âm lịch</div>
      <div class="t-canchi">Ngày ${AmLich.canChiNgay(t.getDate(), t.getMonth() + 1, t.getFullYear())} · Năm ${AmLich.canChiNam(al.nam)}</div>
      ${homNay.length
        ? `<div class="t-alert">🕯️ Hôm nay: ${homNay.map((g) => esc(g.ten)).join(", ")}</div>`
        : ganNhat ? `<div class="t-alert">Sắp tới: ${esc(ganNhat.ten)} – còn ${ganNhat.con} ngày</div>` : ""}`;

    // Thống kê
    const soDoi = Math.max(...people.map((p) => p.doi || 0));
    $("#stats").innerHTML = [
      [people.length, "Thành viên"],
      [soDoi, "Thế hệ (đời)"],
      [people.filter((p) => !isDead(p)).length, "Đang sống"],
      [gioList.length, "Ngày giỗ & lễ"],
    ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");

    $("#gioi-thieu").innerHTML = DONG_HO.gioiThieu.map((p) => `<p>${esc(p)}</p>`).join("");
    $("#info-list").innerHTML = [
      ["Quê quán", DONG_HO.queQuan], ["Nhà thờ họ", DONG_HO.nhaTho], ["Trưởng họ", DONG_HO.truongHo],
    ].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");

    $("#upcoming-home").innerHTML = [...gioList].sort((a, b) => a.con - b.con).slice(0, 5).map(gioRow).join("");
    $("#news-home").innerHTML = TIN_TUC.slice(0, 2).map(newsRow).join("");
    bindPersonLinks($("#upcoming-home"));
  }

  function gioRow(g) {
    const d = g.date;
    const cd = g.con === 0 ? `<span class="countdown today">Hôm nay</span>` : `<span class="countdown">Còn ${g.con} ngày</span>`;
    return `<li class="gio-item" ${g.person ? `data-person="${esc(g.person.id)}" style="cursor:pointer"` : ""}>
      <div class="date-badge">
        <div class="m">${d ? `Th ${d.getMonth() + 1}/${d.getFullYear()}` : ""}</div>
        <div class="d">${d ? d.getDate() : "?"}</div>
        <div class="l">${g.ngay}/${g.thang} ÂL</div>
      </div>
      <div class="gio-info">
        <b>${esc(g.ten)}${g.chung ? '<span class="tag">Cả họ</span>' : ""}</b>
        <small>${d ? esc(fmtDate(d)) : ""}${g.phu ? " · " + esc(g.phu) : ""}</small>
      </div>
      ${cd}
    </li>`;
  }

  function newsRow(n) {
    const d = new Date(n.ngay);
    return `<div class="news-item"><time>${isNaN(d) ? esc(n.ngay) : d.toLocaleDateString("vi-VN")}</time>
      <h3>${esc(n.tieuDe)}</h3><p>${esc(n.noiDung)}</p></div>`;
  }

  /* ---------------- Cây gia phả ---------------- */
  function nodeHtml(p) {
    const kids = childrenOf(p.id);
    const cls = ["node", p.gioiTinh === "nu" ? "nu" : "nam", isDead(p) ? "mat" : ""].join(" ");
    return `<li data-id="${esc(p.id)}">
      <div class="node-box">
        <div class="${cls}" data-person="${esc(p.id)}">
          <div class="gen">Đời ${esc(p.doi)}</div>
          <span class="name">${esc(p.ten)}</span>
          ${years(p) ? `<div class="years">${esc(years(p))}</div>` : ""}
          ${p.voChong.length ? `<div class="spouse">⚭ ${p.voChong.map(esc).join(", ")}</div>` : ""}
        </div>
        ${kids.length ? `<button class="toggle" data-toggle="${esc(p.id)}" title="Thu gọn / mở rộng">–</button>` : ""}
      </div>
      ${kids.length ? `<ul>${kids.map(nodeHtml).join("")}</ul>` : ""}
    </li>`;
  }

  let zoom = 1;
  function renderTree() {
    const tree = $("#tree");
    tree.innerHTML = `<ul>${roots.map(nodeHtml).join("")}</ul>`;
    bindPersonLinks(tree);
    tree.addEventListener("click", (e) => {
      const b = e.target.closest("[data-toggle]");
      if (!b) return;
      e.stopPropagation();
      const li = b.closest("li");
      li.classList.toggle("collapsed");
      b.textContent = li.classList.contains("collapsed") ? "+" : "–";
    });
    const setZoom = (z) => {
      zoom = Math.min(2, Math.max(0.4, z));
      tree.style.transform = `scale(${zoom})`;
      $("#zoom-label").textContent = Math.round(zoom * 100) + "%";
    };
    $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => setZoom(zoom + (b.dataset.zoom === "+" ? 0.1 : -0.1))));
    const setAll = (collapsed) => $$("#tree li").forEach((li) => {
      const t = $(":scope > .node-box > .toggle", li);
      if (!t) return;
      li.classList.toggle("collapsed", collapsed && li.parentElement.parentElement !== tree);
      t.textContent = li.classList.contains("collapsed") ? "+" : "–";
    });
    $("#tree-expand").addEventListener("click", () => setAll(false));
    $("#tree-collapse").addEventListener("click", () => setAll(true));
    $("#tree-print").addEventListener("click", () => window.print());

    // kéo để di chuyển
    const wrap = $("#tree-wrap");
    let drag = null;
    wrap.addEventListener("mousedown", (e) => {
      if (e.target.closest(".node, .toggle")) return;
      drag = { x: e.clientX, y: e.clientY, l: wrap.scrollLeft, t: wrap.scrollTop };
      wrap.classList.add("dragging");
    });
    window.addEventListener("mousemove", (e) => {
      if (!drag) return;
      wrap.scrollLeft = drag.l - (e.clientX - drag.x);
      wrap.scrollTop = drag.t - (e.clientY - drag.y);
    });
    window.addEventListener("mouseup", () => { drag = null; wrap.classList.remove("dragging"); });

    // tìm trong cây
    $("#tree-search").addEventListener("input", (e) => {
      const q = norm(e.target.value.trim());
      $$("#tree .node").forEach((n) => n.classList.remove("highlight"));
      if (!q) return;
      const hit = people.find((p) => norm(p.ten).includes(q));
      if (hit) focusInTree(hit.id);
    });
  }

  function focusInTree(id) {
    // mở các nhánh cha
    let p = byId[id];
    while (p && p.cha) {
      const li = $(`#tree li[data-id="${CSS.escape(p.cha)}"]`);
      if (li && li.classList.contains("collapsed")) {
        li.classList.remove("collapsed");
        const t = $(":scope > .node-box > .toggle", li);
        if (t) t.textContent = "–";
      }
      p = byId[p.cha];
    }
    const node = $(`#tree .node[data-person="${CSS.escape(id)}"]`);
    if (!node) return;
    $$("#tree .node").forEach((n) => n.classList.remove("highlight"));
    node.classList.add("highlight");
    node.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }

  /* ---------------- Thành viên ---------------- */
  function renderMembers() {
    const gens = [...new Set(people.map((p) => p.doi))].sort((a, b) => a - b);
    $("#member-gen").innerHTML += gens.map((g) => `<option value="${g}">Đời ${g}</option>`).join("");
    const draw = () => {
      const q = norm($("#member-search").value.trim());
      const g = $("#member-gen").value;
      const s = $("#member-status").value;
      const list = people
        .filter((p) => !q || norm(p.ten + " " + p.voChong.join(" ")).includes(q))
        .filter((p) => !g || String(p.doi) === g)
        .filter((p) => !s || (s === "mat" ? isDead(p) : !isDead(p)))
        .sort((a, b) => a.doi - b.doi || (a.cha || "").localeCompare(b.cha || "") || (a.thuTu || 0) - (b.thuTu || 0));
      $("#member-body").innerHTML = list.map((p) => `<tr data-person="${esc(p.id)}">
        <td><b>${esc(p.ten)}</b></td>
        <td><span class="badge-gen">${esc(p.doi)}</span></td>
        <td>${p.cha && byId[p.cha] ? esc(byId[p.cha].ten) : "—"}</td>
        <td>${p.voChong.length ? p.voChong.map(esc).join(", ") : "—"}</td>
        <td>${esc(years(p)) || "—"}</td>
        <td>${esc(lunarText(p.ngayGio)) || "—"}</td></tr>`).join("") ||
        `<tr><td colspan="6" class="muted">Không tìm thấy ai.</td></tr>`;
      $("#member-count").textContent = `Hiển thị ${list.length}/${people.length} người.`;
    };
    ["#member-search", "#member-gen", "#member-status"].forEach((s) => $(s).addEventListener("input", draw));
    $("#member-body").addEventListener("click", (e) => {
      const tr = e.target.closest("[data-person]");
      if (tr) openPerson(tr.dataset.person);
    });
    draw();
  }

  /* ---------------- Ngày giỗ ---------------- */
  function renderGio(view = "sap-toi") {
    const box = $("#gio-list");
    if (view === "sap-toi") {
      box.innerHTML = `<article class="card"><ul class="upcoming">${[...gioList].sort((a, b) => a.con - b.con).map(gioRow).join("")}</ul></article>`;
    } else {
      const months = {};
      gioList.forEach((g) => (months[g.thang] = months[g.thang] || []).push(g));
      box.innerHTML = `<article class="card">${Object.keys(months).sort((a, b) => a - b).map((m) => `
        <div class="gio-month"><h3>Tháng ${m} âm lịch</h3>
        <ul class="upcoming">${months[m].sort((a, b) => a.ngay - b.ngay).map(gioRow).join("")}</ul></div>`).join("")}</article>`;
    }
    bindPersonLinks(box);
  }
  $$("[data-gio-view]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-gio-view]").forEach((x) => x.classList.toggle("active", x === b));
    renderGio(b.dataset.gioView);
  }));

  /* Xuất file .ics: mỗi ngày giỗ trong 10 năm tới */
  $("#ics-download").addEventListener("click", () => {
    const pad = (n) => String(n).padStart(2, "0");
    const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const icsEsc = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GiaPhaHoDoan//VI", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${icsEsc(DONG_HO.tieuDe)} - Ngày giỗ`];
    const startYear = AmLich.solar2Lunar(new Date().getDate(), new Date().getMonth() + 1, new Date().getFullYear()).nam;
    const stamp = ymd(new Date()) + "T000000Z";
    gioList.forEach((g, i) => {
      for (let y = startYear; y < startYear + 10; y++) {
        const d = AmLich.lunar2Solar(g.ngay, g.thang, y) || AmLich.lunar2Solar(29, g.thang, y);
        if (!d) continue;
        const end = new Date(d); end.setDate(end.getDate() + 1);
        lines.push("BEGIN:VEVENT", `UID:gio-${i}-${y}@giapha-hodoan`, `DTSTAMP:${stamp}`,
          `DTSTART;VALUE=DATE:${ymd(d)}`, `DTEND;VALUE=DATE:${ymd(end)}`,
          `SUMMARY:${icsEsc(g.ten)} (${g.ngay}/${g.thang} ÂL)`, `DESCRIPTION:${icsEsc(g.phu || "")}`,
          "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc("Ngày mai: " + g.ten)}`, "END:VALARM",
          "END:VEVENT");
      }
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ngay-gio-ho-doan.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  /* Bộ đổi ngày âm dương */
  function initConverter() {
    const t = today();
    const pad = (n) => String(n).padStart(2, "0");
    $("#conv-solar").value = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
    const s2l = () => {
      const v = $("#conv-solar").value;
      if (!v) return ($("#conv-solar-out").textContent = "");
      const [y, m, d] = v.split("-").map(Number);
      const r = AmLich.solar2Lunar(d, m, y);
      $("#conv-solar-out").textContent = `Ngày ${r.ngay} tháng ${r.thang}${r.nhuan ? " (nhuận)" : ""} năm ${AmLich.canChiNam(r.nam)} (${r.nam})`;
    };
    const l2s = () => {
      const d = +$("#conv-ld").value, m = +$("#conv-lm").value, y = +$("#conv-ly").value;
      if (!d || !m || !y) return ($("#conv-lunar-out").textContent = "");
      if (d > 30 || m > 12) return ($("#conv-lunar-out").textContent = "Ngày/tháng không hợp lệ.");
      const r = AmLich.lunar2Solar(d, m, y, $("#conv-leap").checked);
      $("#conv-lunar-out").textContent = r ? fmtDate(r) : "Năm này không có tháng nhuận đó.";
    };
    $("#conv-solar").addEventListener("input", s2l);
    ["#conv-ld", "#conv-lm", "#conv-ly", "#conv-leap"].forEach((s) => $(s).addEventListener("input", l2s));
    $("#conv-ly").value = AmLich.solar2Lunar(t.getDate(), t.getMonth() + 1, t.getFullYear()).nam;
    s2l();
  }

  /* ---------------- Tin tức & liên hệ ---------------- */
  function renderNewsContact() {
    $("#news-list").innerHTML = TIN_TUC.map(newsRow).join("") || `<p class="muted">Chưa có tin.</p>`;
    $("#contact-grid").innerHTML = DONG_HO.lienHe.map((c) => {
      const tel = String(c.dienThoai || "").replace(/[^\d+]/g, "");
      return `<div class="contact"><div class="role">${esc(c.vaiTro)}</div><div class="who">${esc(c.ten)}</div>
        ${tel.length >= 8 ? `<a href="tel:${esc(tel)}">📞 ${esc(c.dienThoai)}</a>` : `<span class="muted">📞 ${esc(c.dienThoai)}</span>`}</div>`;
    }).join("");
    const mau = "Họ tên:\nĐời thứ:\nCon của (cha/mẹ):\nVợ/Chồng:\nNăm sinh:\nNăm mất (nếu có):\nNgày giỗ âm lịch (nếu có):\nGhi chú:";
    $("#copy-template").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(mau); $("#copy-done").textContent = " Đã sao chép!"; }
      catch { $("#copy-done").textContent = " Không sao chép được, vui lòng ghi tay."; }
    });
  }

  /* ---------------- Chi tiết một người ---------------- */
  function bindPersonLinks(root) {
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-toggle]")) return;
      const el = e.target.closest("[data-person]");
      if (el && root.contains(el)) openPerson(el.dataset.person);
    });
  }

  function openPerson(id) {
    const p = byId[id];
    if (!p) return;
    const cha = p.cha && byId[p.cha];
    const kids = childrenOf(p.id);
    const anhEm = cha ? childrenOf(cha.id).filter((x) => x.id !== p.id) : [];
    const gio = p.ngayGio ? gioList.find((g) => g.person === p) : null;
    const chip = (x) => `<button class="chip" data-goto="${esc(x.id)}">${esc(x.ten)}</button>`;
    const rows = [
      ["Giới tính", p.gioiTinh === "nu" ? "Nữ" : "Nam"],
      ["Tên húy / tự", p.tenHuy],
      ["Năm sinh – mất", years(p)],
      ["Vợ / Chồng", p.voChong.join(", ")],
      ["Ngày giỗ", gio ? `${lunarText(p.ngayGio)} – năm nay rơi vào ${fmtDate(gio.date)} (còn ${gio.con} ngày)` : ""],
      ["Nơi an táng", p.moPhan],
      ["Ghi chú", p.ghiChu],
    ].filter(([, v]) => v);
    $("#modal-body").innerHTML = `
      <h2>${esc(p.ten)}</h2>
      <div class="sub">Đời thứ ${esc(p.doi)}${isDead(p) ? " · Đã mất" : ""}</div>
      <dl class="info-list">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      ${cha ? `<p><b>Cha/Mẹ:</b></p><div class="chips">${chip(cha)}</div>` : ""}
      ${anhEm.length ? `<p><b>Anh chị em:</b></p><div class="chips">${anhEm.map(chip).join("")}</div>` : ""}
      ${kids.length ? `<p><b>Con (${kids.length}):</b></p><div class="chips">${kids.map(chip).join("")}</div>` : ""}
      <div class="modal-actions"><button class="btn btn-small btn-primary" data-show-tree="${esc(p.id)}">Xem trên cây gia phả</button></div>`;
    $("#modal").hidden = false;
  }
  const closeModal = () => ($("#modal").hidden = true);
  $("#modal").addEventListener("click", (e) => {
    if (e.target.id === "modal" || e.target.closest(".modal-close")) return closeModal();
    const g = e.target.closest("[data-goto]");
    if (g) return openPerson(g.dataset.goto);
    const s = e.target.closest("[data-show-tree]");
    if (s) {
      closeModal();
      location.hash = "#gia-pha";
      setTimeout(() => focusInTree(s.dataset.showTree), 80);
    }
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeModal());

  /* ---------------- Khởi chạy ---------------- */
  renderHome();
  renderTree();
  renderMembers();
  renderGio();
  initConverter();
  renderNewsContact();
  showPage();
})();
