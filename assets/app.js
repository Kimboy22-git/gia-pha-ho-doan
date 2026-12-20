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
  const fmtShort = (d) => d.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
  const daysBetween = (a, b) => Math.round((b - a) / 86400000);
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const initial = (p) => { const w = p.ten.trim().split(/\s+/); return (w[w.length - 1] || "?")[0].toUpperCase(); };
  const avatar = (p) => `<span class="avatar ${p.gioiTinh === "nu" ? "nu" : ""} ${isDead(p) ? "mat" : ""}">${esc(initial(p))}</span>`;
  const ic = (n) => `<svg class="ic"><use href="#i-${n}"/></svg>`;
  const spouse = (p) => (p.voChong.length ? `${p.gioiTinh === "nu" ? "Chồng" : "Vợ"}: ${p.voChong.map(esc).join(", ")}` : "");
  const meta = (p) => [`Đời ${p.doi}`, years(p)].filter(Boolean).join(" · ");

  /* Danh sách giỗ: từng người đã mất + ngày lễ chung của họ */
  const gioList = [];
  people.filter((p) => p.ngayGio).forEach((p) => {
    gioList.push({ ten: `Giỗ ${p.gioiTinh === "nu" ? "bà" : "ông"} ${p.ten}`, ngay: p.ngayGio.ngay, thang: p.ngayGio.thang, person: p,
      phu: `Đời ${p.doi}${p.namMat ? ` · mất năm ${p.namMat}` : ""}` });
  });
  NGAY_LE_HO.forEach((l) => gioList.push({ ten: l.ten, ngay: l.ngay, thang: l.thang, phu: l.ghiChu || "", chung: true }));
  gioList.forEach((it) => {
    const n = AmLich.nextOccurrence(it.ngay, it.thang);
    it.date = n ? n.date : null;
    it.con = it.date ? daysBetween(today(), it.date) : 9999;
  });
  const gioSorted = () => [...gioList].sort((a, b) => a.con - b.con);

  /* ---------------- Điều hướng ---------------- */
  function showPage() {
    const id = (location.hash || "#trang-chu").slice(1);
    const el = document.getElementById(id);
    const page = el && el.classList.contains("page") ? id : "trang-chu";
    $$(".page").forEach((p) => p.classList.toggle("active", p.id === page));
    $$("[data-page]").forEach((a) => {
      const also = (a.dataset.also || "").split(" ");
      a.classList.toggle("active", a.dataset.page === page || also.includes(page));
    });
    closeModal();
    window.scrollTo(0, 0);
    setTimeout(() => window.scrollTo(0, 0), 30);
    if (page === "gia-pha" && treeView === "chart") centerChart();
  }
  window.addEventListener("hashchange", showPage);

  /* ---------------- Trang chủ ---------------- */
  function renderHome() {
    document.title = DONG_HO.tieuDe;
    $("#brand-title").textContent = DONG_HO.tieuDe;
    $("#footer-title").textContent = DONG_HO.tieuDe;
    ["#brand-slogan", "#hero-slogan", "#footer-slogan"].forEach((s) => ($(s).textContent = DONG_HO.khauHieu));
    $(".hero-title").textContent = DONG_HO.ten;

    const t = today();
    const al = AmLich.solar2Lunar(t.getDate(), t.getMonth() + 1, t.getFullYear());
    const homNay = gioList.filter((g) => g.con === 0);
    const next = gioSorted().find((g) => g.con > 0);
    $("#today-card").innerHTML = `
      <div class="t-day">${al.ngay}<small>ÂM LỊCH</small></div>
      <div class="t-solar">${esc(fmtDate(t))}</div>
      <div class="t-lunar">Ngày ${al.ngay} tháng ${al.thang}${al.nhuan ? " nhuận" : ""} năm ${AmLich.canChiNam(al.nam)}</div>
      <div class="t-canchi">Ngày ${AmLich.canChiNgay(t.getDate(), t.getMonth() + 1, t.getFullYear())}</div>
      ${homNay.length ? `<div class="t-alert">${ic("incense")} Hôm nay: ${homNay.map((g) => esc(g.ten)).join(", ")}</div>`
        : next ? `<div class="t-alert">${ic("incense")} ${esc(next.ten)}: còn ${next.con} ngày</div>` : ""}`;

    const soDoi = Math.max(...people.map((p) => p.doi || 0));
    $("#stats").innerHTML = [
      [people.length, "Thành viên"], [soDoi, "Thế hệ"],
      [people.filter((p) => !isDead(p)).length, "Đang sống"], [gioList.length, "Ngày giỗ & lễ"],
    ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");

    $("#gioi-thieu").innerHTML = DONG_HO.gioiThieu.map((p) => `<p>${esc(p)}</p>`).join("");
    $("#info-list").innerHTML = [["Quê quán", DONG_HO.queQuan], ["Nhà thờ họ", DONG_HO.nhaTho], ["Trưởng họ", DONG_HO.truongHo]]
      .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");

    $("#upcoming-home").innerHTML = gioSorted().slice(0, 4).map(gioRow).join("");
    $("#news-home").innerHTML = TIN_TUC.slice(0, 2).map(newsRow).join("");

    // Tìm nhanh
    const input = $("#home-search"), out = $("#home-results");
    input.addEventListener("input", () => {
      const q = norm(input.value.trim());
      if (!q) { out.hidden = true; return; }
      const hits = people.filter((p) => norm(p.ten + " " + p.voChong.join(" ")).includes(q)).slice(0, 8);
      out.innerHTML = hits.length
        ? hits.map((p) => `<li data-person="${esc(p.id)}">${avatar(p)}<span class="f-text"><span class="f-name">${esc(p.ten)}</span><span class="f-meta">${esc(meta(p))}</span></span></li>`).join("")
        : `<li class="empty">Không tìm thấy “${esc(input.value)}”</li>`;
      out.hidden = false;
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".search-box")) out.hidden = true; });
  }

  function gioRow(g) {
    const d = g.date;
    return `<li class="gio-item ${g.con === 0 ? "is-today" : ""}" ${g.person ? `data-person="${esc(g.person.id)}"` : ""}>
      <div class="date-badge">
        <div class="m">${d ? `Th ${d.getMonth() + 1}` : ""}</div>
        <div class="d">${d ? d.getDate() : "?"}</div>
      </div>
      <div class="gio-info">
        <b>${esc(g.ten)}${g.chung ? '<span class="tag">Cả họ</span>' : ""}</b>
        <span class="lunar">${g.ngay}/${g.thang} âm lịch</span>
        <small>${d ? esc(fmtShort(d)) : ""}${g.phu ? " · " + esc(g.phu) : ""}</small>
        ${g.con === 0 ? `<span class="countdown today">Hôm nay</span>` : `<span class="countdown">Còn ${g.con} ngày</span>`}
      </div>
    </li>`;
  }

  function newsRow(n) {
    const d = new Date(n.ngay);
    return `<div class="news-item"><time>${isNaN(d) ? esc(n.ngay) : d.toLocaleDateString("vi-VN")}</time>
      <h3>${esc(n.tieuDe)}</h3><p>${esc(n.noiDung)}</p></div>`;
  }

  /* ---------------- Gia phả: dạng danh sách ---------------- */
  function familyItem(p) {
    const kids = childrenOf(p.id);
    return `<li data-id="${esc(p.id)}" class="${p.doi < 3 ? "open" : ""}">
      <div class="f-row">
        <button class="f-main" data-person="${esc(p.id)}">
          ${avatar(p)}
          <span class="f-text">
            <span class="f-name">${esc(p.ten)}</span>
            <span class="f-meta">${esc(meta(p))}</span>
            ${p.voChong.length ? `<span class="f-spouse">${spouse(p)}</span>` : ""}
          </span>
        </button>
        ${kids.length ? `<button class="f-toggle" data-ftoggle aria-label="Xem các con">${kids.length} con<span class="chev">${ic("down")}</span></button>` : ""}
      </div>
      ${kids.length ? `<ul>${kids.map(familyItem).join("")}</ul>` : ""}
    </li>`;
  }

  function renderFamilyList() {
    const box = $("#family-list");
    box.innerHTML = `<ul>${roots.map(familyItem).join("")}</ul>`;
    box.addEventListener("click", (e) => {
      const t = e.target.closest("[data-ftoggle]");
      if (t) { t.closest("li").classList.toggle("open"); return; }
      const m = e.target.closest("[data-person]");
      if (m) openPerson(m.dataset.person);
    });
    $("#list-expand").addEventListener("click", () => $$("#family-list li").forEach((li) => li.classList.add("open")));
    $("#list-collapse").addEventListener("click", () => $$("#family-list li").forEach((li) => li.classList.toggle("open", !li.parentElement.parentElement.closest("li"))));
  }

  function focusInList(id) {
    let p = byId[id];
    while (p && p.cha) {
      const li = $(`#family-list li[data-id="${CSS.escape(p.cha)}"]`);
      if (li) li.classList.add("open");
      p = byId[p.cha];
    }
    const row = $(`#family-list li[data-id="${CSS.escape(id)}"] > .f-row`);
    if (!row) return;
    $$("#family-list .f-row").forEach((r) => r.classList.remove("highlight"));
    row.classList.add("highlight");
    row.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------------- Gia phả: dạng sơ đồ ---------------- */
  function nodeHtml(p) {
    const kids = childrenOf(p.id);
    const cls = ["node", p.gioiTinh === "nu" ? "nu" : "nam", isDead(p) ? "mat" : ""].join(" ");
    return `<li data-id="${esc(p.id)}">
      <div class="node-box">
        <div class="${cls}" data-person="${esc(p.id)}">
          <div class="gen">Đời ${esc(p.doi)}</div>
          <span class="name">${esc(p.ten)}</span>
          ${years(p) ? `<div class="years">${esc(years(p))}</div>` : ""}
          ${p.voChong.length ? `<div class="spouse">${spouse(p)}</div>` : ""}
        </div>
        ${kids.length ? `<button class="toggle" data-toggle title="Thu gọn / mở rộng">–</button>` : ""}
      </div>
      ${kids.length ? `<ul>${kids.map(nodeHtml).join("")}</ul>` : ""}
    </li>`;
  }

  let zoom = 1;
  function setZoom(z) {
    zoom = Math.min(1.6, Math.max(0.4, Math.round(z * 10) / 10));
    $("#tree").style.transform = `scale(${zoom})`;
    $("#zoom-label").textContent = Math.round(zoom * 100) + "%";
  }
  function centerChart() {
    const w = $("#tree-wrap");
    requestAnimationFrame(() => (w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2));
  }

  function renderChart() {
    const tree = $("#tree");
    tree.innerHTML = `<ul>${roots.map(nodeHtml).join("")}</ul>`;
    tree.addEventListener("click", (e) => {
      const b = e.target.closest("[data-toggle]");
      if (b) {
        const li = b.closest("li");
        li.classList.toggle("collapsed");
        b.textContent = li.classList.contains("collapsed") ? "+" : "–";
        return;
      }
      const n = e.target.closest("[data-person]");
      if (n) openPerson(n.dataset.person);
    });
    $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => setZoom(zoom + (b.dataset.zoom === "+" ? 0.1 : -0.1))));
    $("#tree-expand").addEventListener("click", () => $$("#tree li").forEach((li) => {
      li.classList.remove("collapsed");
      const t = $(":scope > .node-box > .toggle", li);
      if (t) t.textContent = "–";
    }));
    $("#tree-print").addEventListener("click", () => window.print());

    // kéo bằng chuột (trên điện thoại dùng vuốt tự nhiên)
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

    // Thu phóng bằng hai ngón tay
    let pinch = null;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    wrap.addEventListener("touchstart", (e) => { if (e.touches.length === 2) pinch = { d: dist(e.touches), z: zoom }; }, { passive: true });
    wrap.addEventListener("touchmove", (e) => {
      if (pinch && e.touches.length === 2) { e.preventDefault(); setZoom(pinch.z * dist(e.touches) / pinch.d); }
    }, { passive: false });
    wrap.addEventListener("touchend", () => (pinch = null));

    // Trên điện thoại thu nhỏ sẵn để thấy nhiều hơn
    if (window.innerWidth < 600) setZoom(0.8);
  }

  function focusInChart(id) {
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

  let treeView = "list";
  function setTreeView(v) {
    treeView = v;
    $$("[data-tree-view]").forEach((b) => b.classList.toggle("active", b.dataset.treeView === v));
    $("#tree-list-view").hidden = v !== "list";
    $("#tree-chart-view").hidden = v !== "chart";
    if (v === "chart") centerChart();
  }
  $$("[data-tree-view]").forEach((b) => b.addEventListener("click", () => setTreeView(b.dataset.treeView)));
  const focusInTree = (id) => (treeView === "list" ? focusInList(id) : focusInChart(id));

  $("#tree-search").addEventListener("input", (e) => {
    const q = norm(e.target.value.trim());
    $$("#tree .node").forEach((n) => n.classList.remove("highlight"));
    $$("#family-list .f-row").forEach((r) => r.classList.remove("highlight"));
    if (!q) return;
    const hit = people.find((p) => norm(p.ten).includes(q));
    if (hit) focusInTree(hit.id);
  });

  /* ---------------- Thành viên ---------------- */
  function renderMembers() {
    const gens = [...new Set(people.map((p) => p.doi))].sort((a, b) => a - b);
    const filters = [["all", "Tất cả"], ["song", "Còn sống"], ["mat", "Đã mất"], ...gens.map((g) => [`d${g}`, `Đời ${g}`])];
    let current = "all";
    $("#member-filters").innerHTML = filters.map(([k, l]) => `<button class="fchip ${k === "all" ? "active" : ""}" data-f="${k}">${l}</button>`).join("");
    const draw = () => {
      const q = norm($("#member-search").value.trim());
      const list = people
        .filter((p) => !q || norm(p.ten + " " + p.voChong.join(" ")).includes(q))
        .filter((p) => current === "all" || (current === "song" ? !isDead(p) : current === "mat" ? isDead(p) : `d${p.doi}` === current))
        .sort((a, b) => a.doi - b.doi || (a.cha || "").localeCompare(b.cha || "") || (a.thuTu || 0) - (b.thuTu || 0));
      $("#member-list").innerHTML = list.map((p) => `<li data-person="${esc(p.id)}">
          ${avatar(p)}
          <span class="f-text">
            <span class="f-name">${esc(p.ten)}</span>
            <span class="f-meta">${esc(meta(p))}${p.cha && byId[p.cha] ? ` · con ${esc(byId[p.cha].ten)}` : ""}</span>
            ${p.ngayGio ? `<span class="f-meta gio-meta">${ic("incense")} Giỗ ${esc(lunarText(p.ngayGio))}</span>` : ""}
          </span>
          <span class="chev-r">${ic("right")}</span>
        </li>`).join("") || `<li class="muted">Không tìm thấy ai.</li>`;
      $("#member-count").textContent = `${list.length} người`;
    };
    $("#member-filters").addEventListener("click", (e) => {
      const b = e.target.closest("[data-f]");
      if (!b) return;
      current = b.dataset.f;
      $$(".fchip").forEach((x) => x.classList.toggle("active", x === b));
      draw();
    });
    $("#member-search").addEventListener("input", draw);
    draw();
  }

  /* ---------------- Ngày giỗ ---------------- */
  function renderGio(view = "sap-toi") {
    const box = $("#gio-list");
    if (view === "sap-toi") {
      box.innerHTML = `<ul class="gio-list" style="margin-top:16px">${gioSorted().map(gioRow).join("")}</ul>`;
    } else {
      const months = {};
      gioList.forEach((g) => (months[g.thang] = months[g.thang] || []).push(g));
      box.innerHTML = Object.keys(months).sort((a, b) => a - b).map((m) => `
        <div class="gio-month"><h3>Tháng ${m} âm lịch</h3>
        <ul class="gio-list">${months[m].sort((a, b) => a.ngay - b.ngay).map(gioRow).join("")}</ul></div>`).join("");
    }
  }
  $$("[data-gio-view]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-gio-view]").forEach((x) => x.classList.toggle("active", x === b));
    renderGio(b.dataset.gioView);
  }));

  /* Tải file .ics một lần (dự phòng, không tự cập nhật) */
  function downloadIcs() {
    const pad = (n) => String(n).padStart(2, "0");
    const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const icsEsc = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GiaPhaHoDoan//VI", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${icsEsc("Ngày giỗ " + DONG_HO.ten)}`];
    const n = new Date();
    const startYear = AmLich.solar2Lunar(n.getDate(), n.getMonth() + 1, n.getFullYear()).nam;
    const stamp = ymd(n) + "T000000Z";
    gioList.forEach((g, i) => {
      for (let y = startYear; y < startYear + 10; y++) {
        const d = AmLich.lunar2Solar(g.ngay, g.thang, y) || AmLich.lunar2Solar(29, g.thang, y);
        if (!d) continue;
        const end = new Date(d); end.setDate(end.getDate() + 1);
        lines.push("BEGIN:VEVENT", `UID:${g.person ? g.person.id : "le" + i}-${y}@gia-pha-ho-doan`, `DTSTAMP:${stamp}`,
          `DTSTART;VALUE=DATE:${ymd(d)}`, `DTEND;VALUE=DATE:${ymd(end)}`,
          `SUMMARY:${icsEsc(g.ten)} (${g.ngay}/${g.thang} âm lịch)`, `DESCRIPTION:${icsEsc(g.phu || "")}`,
          "BEGIN:VALARM", "TRIGGER:-P2DT16H", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc("Còn 3 ngày: " + g.ten)}`, "END:VALARM",
          "BEGIN:VALARM", "TRIGGER:-PT16H", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc("Ngày mai: " + g.ten)}`, "END:VALARM",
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
  }

  /* Bảng hướng dẫn đăng ký lịch giỗ để điện thoại tự nhắc */
  function openRemind(os) {
    const ua = navigator.userAgent;
    os = os || (/Android/i.test(ua) ? "android" : "ios");
    const base = new URL(".", location.href);
    const icsUrl = new URL("ngay-gio.ics", base);
    const webcal = icsUrl.href.replace(/^https?:/, "webcal:");
    const gcal = "https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(webcal);
    const tab = (k, l) => `<button class="seg ${os === k ? "active" : ""}" data-os="${k}">${l}</button>`;
    const body = os === "ios" ? `
        <a class="btn btn-primary btn-block" href="${esc(webcal)}">${ic("bell")} Đăng ký lịch giỗ</a>
        <ol class="steps">
          <li>Bấm nút <b>Đăng ký lịch giỗ</b> ở trên.</li>
          <li>Điện thoại hỏi “Đăng ký lịch?”, bấm <b>Đăng ký</b>.</li>
          <li>Tắt mục <b>Xóa cảnh báo</b> (nếu có), rồi bấm <b>Thêm</b>.</li>
        </ol>
        <div class="os-note">Xong! Các ngày giỗ hiện trong ứng dụng <b>Lịch</b>, iPhone sẽ báo trước 3 ngày và 1 ngày. Khi gia phả được cập nhật, lịch trên điện thoại cũng tự đổi theo.</div>`
      : `
        <a class="btn btn-primary btn-block" href="${esc(gcal)}" target="_blank" rel="noopener">${ic("bell")} Thêm vào Google Lịch</a>
        <ol class="steps">
          <li>Bấm nút trên (đăng nhập tài khoản Google nếu được hỏi), rồi bấm <b>Thêm</b>.</li>
          <li>Mở ứng dụng <b>Google Lịch</b>, bấm nút menu ở góc trên bên trái → <b>Cài đặt</b> → chọn <b>Ngày giỗ ${esc(DONG_HO.ten)}</b>.</li>
          <li>Bật <b>Đồng bộ hóa</b>, và ở <b>Thông báo cho sự kiện cả ngày</b> chọn <b>1 ngày trước lúc 8:00</b> (thêm 3 ngày trước nếu muốn).</li>
        </ol>
        <div class="os-note">Google Lịch dùng giờ nhắc theo cài đặt ở bước 3. Lịch tự cập nhật khi gia phả thay đổi (có thể chậm vài giờ).</div>`;
    $("#modal-body").innerHTML = `
      <div class="p-head"><span class="remind-icon">${ic("bell")}</span><div><h2>Nhận thông báo ngày giỗ</h2><div class="sub">Đăng ký một lần, điện thoại tự nhắc</div></div></div>
      <div class="segmented">${tab("ios", ic("mobile") + " iPhone")}${tab("android", ic("mobile") + " Android")}</div>
      ${body}
      <div class="p-section"><h3>Cách khác</h3>
        <button class="btn btn-block" data-ics-download>${ic("download")} Tải file lịch (chỉ thêm một lần, không tự cập nhật)</button>
      </div>`;
    $("#modal").hidden = false;
    $(".modal-box").scrollTop = 0;
    document.body.style.overflow = "hidden";
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-remind]")) openRemind(); });

  /* ---------------- Đổi ngày ---------------- */
  function initConverter() {
    const t = today();
    const pad = (n) => String(n).padStart(2, "0");
    $("#conv-solar").value = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
    const s2l = () => {
      const v = $("#conv-solar").value;
      if (!v) return ($("#conv-solar-out").textContent = "");
      const [y, m, d] = v.split("-").map(Number);
      const r = AmLich.solar2Lunar(d, m, y);
      $("#conv-solar-out").textContent = `Ngày ${r.ngay} tháng ${r.thang}${r.nhuan ? " (nhuận)" : ""} năm ${AmLich.canChiNam(r.nam)}`;
    };
    const l2s = () => {
      const d = +$("#conv-ld").value, m = +$("#conv-lm").value, y = +$("#conv-ly").value;
      if (!d || !m || !y) return ($("#conv-lunar-out").textContent = "");
      if (d > 30 || m > 12) return ($("#conv-lunar-out").textContent = "Ngày hoặc tháng không hợp lệ.");
      const r = AmLich.lunar2Solar(d, m, y, $("#conv-leap").checked);
      $("#conv-lunar-out").textContent = r ? fmtDate(r) : "Năm này không có tháng nhuận đó.";
    };
    $("#conv-solar").addEventListener("input", s2l);
    ["#conv-ld", "#conv-lm", "#conv-ly", "#conv-leap"].forEach((s) => $(s).addEventListener("input", l2s));
    $("#conv-ly").value = AmLich.solar2Lunar(t.getDate(), t.getMonth() + 1, t.getFullYear()).nam;
    s2l();
  }

  /* ---------------- Tin tức, liên hệ, menu ---------------- */
  function renderMisc() {
    $("#news-list").innerHTML = TIN_TUC.map(newsRow).join("") || `<p class="muted">Chưa có tin.</p>`;
    $("#contact-grid").innerHTML = DONG_HO.lienHe.map((c) => {
      const tel = String(c.dienThoai || "").replace(/[^\d+]/g, "");
      const ok = tel.length >= 8;
      return `<div class="contact">
        <div class="c-text"><div class="role">${esc(c.vaiTro)}</div><div class="who">${esc(c.ten)}</div><div class="phone">${esc(c.dienThoai)}</div></div>
        <a class="call-btn ${ok ? "" : "disabled"}" ${ok ? `href="tel:${esc(tel)}"` : ""} aria-label="Gọi ${esc(c.ten)}">${ic("phone")}</a></div>`;
    }).join("");
    const mau = "Họ tên:\nĐời thứ:\nCon của (cha/mẹ):\nVợ/Chồng:\nNăm sinh:\nNăm mất (nếu có):\nNgày giỗ âm lịch (nếu có):\nGhi chú:";
    $("#copy-template").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(mau); $("#copy-done").textContent = "Đã sao chép, hãy dán vào tin nhắn gửi Ban liên lạc."; }
      catch { $("#copy-done").textContent = "Không sao chép được, vui lòng ghi tay."; }
    });
    $("#share-btn").addEventListener("click", async () => {
      const data = { title: DONG_HO.tieuDe, text: DONG_HO.tieuDe, url: location.href.split("#")[0] };
      if (navigator.share) { try { await navigator.share(data); } catch {} return; }
      try { await navigator.clipboard.writeText(data.url); $("#share-btn").lastChild.textContent = "Đã sao chép đường link"; } catch {}
    });
    $("#print-btn").addEventListener("click", () => {
      location.hash = "#gia-pha";
      setTreeView("list");
      $$("#family-list li").forEach((li) => li.classList.add("open"));
      setTimeout(() => window.print(), 300);
    });
  }

  /* ---------------- Chi tiết một người ---------------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("#upcoming-home [data-person], #gio-list [data-person], #member-list [data-person], #home-results [data-person]");
    if (el) { $("#home-results").hidden = true; openPerson(el.dataset.person); }
  });

  function openPerson(id) {
    const p = byId[id];
    if (!p) return;
    const cha = p.cha && byId[p.cha];
    const kids = childrenOf(p.id);
    const anhEm = cha ? childrenOf(cha.id).filter((x) => x.id !== p.id) : [];
    const gio = p.ngayGio ? gioList.find((g) => g.person === p) : null;
    const person = (x) => `<button class="p-person" data-goto="${esc(x.id)}">${avatar(x)}<span class="f-text"><span class="f-name">${esc(x.ten)}</span><span class="f-meta">${esc(meta(x))}</span></span><span class="chev-r">${ic("right")}</span></button>`;
    const rows = [
      ["Tên húy / tự", p.tenHuy], ["Năm sinh – mất", years(p)], ["Vợ / Chồng", p.voChong.join(", ")],
      ["Nơi an táng", p.moPhan], ["Ghi chú", p.ghiChu],
    ].filter(([, v]) => v);
    $("#modal-body").innerHTML = `
      <div class="p-head">${avatar(p)}<div><h2>${esc(p.ten)}</h2><div class="sub">Đời thứ ${esc(p.doi)} · ${p.gioiTinh === "nu" ? "Nữ" : "Nam"}${isDead(p) ? " · Đã mất" : ""}</div></div></div>
      ${gio ? `<div class="p-gio"><b>${ic("incense")} Ngày giỗ: ${esc(p.ngayGio.ngay)} tháng ${esc(p.ngayGio.thang)} âm lịch</b>Năm nay vào ${esc(fmtDate(gio.date))}${gio.con === 0 ? " (hôm nay)" : ` (còn ${gio.con} ngày)`}</div>` : ""}
      ${rows.length ? `<dl class="info-list">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
      ${cha ? `<div class="p-section"><h3>Cha / Mẹ</h3><div class="p-people">${person(cha)}</div></div>` : ""}
      ${anhEm.length ? `<div class="p-section"><h3>Anh chị em</h3><div class="p-people">${anhEm.map(person).join("")}</div></div>` : ""}
      ${kids.length ? `<div class="p-section"><h3>Các con (${kids.length})</h3><div class="p-people">${kids.map(person).join("")}</div></div>` : ""}
      <div class="modal-actions"><button class="btn btn-primary btn-block" data-show-tree="${esc(p.id)}">${ic("tree")} Xem trong gia phả</button></div>`;
    $("#modal").hidden = false;
    $(".modal-box").scrollTop = 0;
    document.body.style.overflow = "hidden";
  }
  function closeModal() { $("#modal").hidden = true; document.body.style.overflow = ""; }
  $("#modal").addEventListener("click", (e) => {
    if (e.target.id === "modal" || e.target.closest(".modal-close")) return closeModal();
    const g = e.target.closest("[data-goto]");
    if (g) return openPerson(g.dataset.goto);
    const os = e.target.closest("[data-os]");
    if (os) return openRemind(os.dataset.os);
    if (e.target.closest("[data-ics-download]")) return downloadIcs();
    const s = e.target.closest("[data-show-tree]");
    if (s) {
      const id = s.dataset.showTree;
      closeModal();
      if (location.hash !== "#gia-pha") location.hash = "#gia-pha";
      setTimeout(() => focusInTree(id), 120);
    }
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeModal());

  /* Vuốt xuống để đóng bảng chi tiết */
  let sy = null;
  $(".modal-box").addEventListener("touchstart", (e) => { sy = $(".modal-box").scrollTop === 0 ? e.touches[0].clientY : null; }, { passive: true });
  $(".modal-box").addEventListener("touchend", (e) => { if (sy !== null && e.changedTouches[0].clientY - sy > 90) closeModal(); sy = null; });

  /* ---------------- Khởi chạy ---------------- */
  renderHome();
  renderFamilyList();
  renderChart();
  renderMembers();
  renderGio();
  initConverter();
  renderMisc();
  showPage();
})();
