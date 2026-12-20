/* Tạo file lịch ngày giỗ (ngay-gio.ics) từ data.js để điện thoại đăng ký và tự nhắc.
 * Chạy: node scripts/tao-lich.js > ngay-gio.ics  (GitHub Actions tự chạy mỗi khi sửa main) */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const code = ["data.js", "assets/amlich.js"].map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n;\n")
  + "\n;this.__out = { DONG_HO, THANH_VIEN, NGAY_LE_HO, AmLich };";
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code, ctx);
const { DONG_HO, THANH_VIEN, NGAY_LE_HO, AmLich } = ctx.__out;

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const esc = (s) => String(s ?? "").replace(/[\\;,]/g, (c) => "\\" + c).replace(/\r?\n/g, "\\n");
// gấp dòng dài theo chuẩn iCalendar (75 byte)
const fold = (line) => {
  const out = [];
  let cur = "";
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > 73) { out.push(cur); cur = " " + ch; } else cur += ch;
  }
  out.push(cur);
  return out.join("\r\n");
};

const items = [];
THANH_VIEN.filter((p) => p.ngayGio).forEach((p) => items.push({
  key: p.id, ngay: p.ngayGio.ngay, thang: p.ngayGio.thang,
  ten: `Giỗ ${p.gioiTinh === "nu" ? "bà" : "ông"} ${p.ten}`,
  moTa: `Đời thứ ${p.doi}${p.namMat ? ", mất năm " + p.namMat : ""}.${p.ghiChu ? " " + p.ghiChu : ""}`,
}));
NGAY_LE_HO.forEach((l, i) => items.push({ key: "le" + i, ngay: l.ngay, thang: l.thang, ten: l.ten, moTa: l.ghiChu || "" }));

const now = new Date();
const startYear = AmLich.solar2Lunar(now.getDate(), now.getMonth() + 1, now.getFullYear()).nam - 1;
const stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
const L = [
  "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GiaPhaHoDoan//NgayGio//VI", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
  `X-WR-CALNAME:${esc("Ngày giỗ " + DONG_HO.ten)}`, "X-WR-TIMEZONE:Asia/Ho_Chi_Minh",
  `X-WR-CALDESC:${esc("Lịch ngày giỗ và lễ của " + DONG_HO.ten + " (tự cập nhật từ trang gia phả)")}`,
  "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H",
];
for (const it of items) {
  for (let y = startYear; y <= startYear + 11; y++) {
    let d = AmLich.lunar2Solar(it.ngay, it.thang, y);
    if (d && it.ngay === 30 && AmLich.solar2Lunar(d.getDate(), d.getMonth() + 1, d.getFullYear()).ngay !== 30) d = AmLich.lunar2Solar(29, it.thang, y);
    if (!d) continue;
    const end = new Date(d); end.setDate(end.getDate() + 1);
    L.push("BEGIN:VEVENT", `UID:${it.key}-${y}@gia-pha-ho-doan`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(d)}`, `DTEND;VALUE=DATE:${ymd(end)}`,
      `SUMMARY:${esc(`${it.ten} (${it.ngay}/${it.thang} âm lịch)`)}`, `DESCRIPTION:${esc(it.moTa)}`, "TRANSP:TRANSPARENT",
      // nhắc trước 3 ngày và trước 1 ngày, lúc 8 giờ sáng
      "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2DT16H", `DESCRIPTION:${esc("Còn 3 ngày: " + it.ten)}`, "END:VALARM",
      "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT16H", `DESCRIPTION:${esc("Ngày mai: " + it.ten)}`, "END:VALARM",
      "END:VEVENT");
  }
}
L.push("END:VCALENDAR");
process.stdout.write(L.map(fold).join("\r\n") + "\r\n");
