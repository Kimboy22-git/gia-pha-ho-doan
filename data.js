/* =====================================================================
 *  DỮ LIỆU DÒNG HỌ ĐOẠN  –  chỉ cần sửa file này để cập nhật trang web
 * ---------------------------------------------------------------------
 *  Hiện tại toàn bộ tên, ngày tháng dưới đây là DỮ LIỆU MẪU.
 *  Hãy thay bằng thông tin thật của dòng họ.
 *
 *  Cách ghi một người trong "thanhVien":
 *    id        : mã riêng, không trùng (vd "d1", "d2-1" ...)
 *    ten       : họ tên đầy đủ
 *    gioiTinh  : "nam" hoặc "nu"
 *    doi       : đời thứ mấy (cụ Tổ là đời 1)
 *    cha       : id của cha (hoặc mẹ) trong họ; cụ Tổ để null
 *    thuTu     : con thứ mấy (để sắp xếp anh em)
 *    voChong   : danh sách vợ/chồng, vd ["Nguyễn Thị A", "Lê Thị B"]
 *    namSinh   : năm sinh (có thể bỏ trống "")
 *    namMat    : năm mất (để "" nếu còn sống)
 *    ngayGio   : ngày giỗ theo ÂM LỊCH { ngay, thang } (bỏ trống nếu còn sống)
 *    tenHuy    : tên húy / tên tự (không bắt buộc)
 *    moPhan    : nơi an táng (không bắt buộc)
 *    ghiChu    : ghi chú thêm
 * ===================================================================== */

const DONG_HO = {
  ten: "Họ Đoạn",
  tieuDe: "Gia phả Họ Đoạn",
  khauHieu: "Uống nước nhớ nguồn – Ăn quả nhớ kẻ trồng cây",
  queQuan: "Thôn ..., xã ..., huyện ..., tỉnh ... (điền sau)",
  nhaTho: "Nhà thờ họ Đoạn – địa chỉ điền sau",
  gioiThieu: [
    "Đây là trang thông tin chung của dòng họ Đoạn, nơi con cháu khắp nơi cùng tra cứu gia phả, ngày giỗ và tin tức của họ.",
    "Theo lời các cụ truyền lại, cụ Thủy Tổ họ Đoạn đã đến lập nghiệp tại quê hương từ nhiều đời trước. Trải qua bao thế hệ, con cháu ngày càng đông đúc, luôn giữ gìn truyền thống hiếu học, cần cù và đoàn kết.",
    "(Đoạn giới thiệu này là mẫu, sẽ được thay bằng lịch sử thật của dòng họ.)"
  ],
  truongHo: "Ông Đoạn Văn ... (Trưởng họ)",
  lienHe: [
    { vaiTro: "Trưởng họ", ten: "Ông Đoạn Văn ...", dienThoai: "09xx xxx xxx" },
    { vaiTro: "Thủ quỹ", ten: "Ông Đoạn Văn ...", dienThoai: "09xx xxx xxx" },
    { vaiTro: "Thư ký gia phả", ten: "Anh Đoạn Văn ...", dienThoai: "09xx xxx xxx" }
  ]
};

const THANH_VIEN = [
  // ---------- Đời 1 ----------
  { id: "d1", ten: "Đoạn Quý Công", gioiTinh: "nam", doi: 1, cha: null, thuTu: 1,
    voChong: ["Cụ bà (chưa rõ tên)"], namSinh: "", namMat: "",
    ngayGio: { ngay: 12, thang: 1 }, tenHuy: "Thủy Tổ", moPhan: "Nghĩa trang dòng họ",
    ghiChu: "Cụ Thủy Tổ dòng họ Đoạn (dữ liệu mẫu)." },

  // ---------- Đời 2 ----------
  { id: "d2-1", ten: "Đoạn Văn Phúc", gioiTinh: "nam", doi: 2, cha: "d1", thuTu: 1,
    voChong: ["Nguyễn Thị Hiền"], namSinh: "1890", namMat: "1955",
    ngayGio: { ngay: 8, thang: 3 }, ghiChu: "Trưởng chi Giáp." },
  { id: "d2-2", ten: "Đoạn Văn Lộc", gioiTinh: "nam", doi: 2, cha: "d1", thuTu: 2,
    voChong: ["Trần Thị Thục"], namSinh: "1895", namMat: "1962",
    ngayGio: { ngay: 20, thang: 7 }, ghiChu: "Trưởng chi Ất." },

  // ---------- Đời 3 ----------
  { id: "d3-1", ten: "Đoạn Văn Thọ", gioiTinh: "nam", doi: 3, cha: "d2-1", thuTu: 1,
    voChong: ["Lê Thị Mai"], namSinh: "1920", namMat: "1988",
    ngayGio: { ngay: 15, thang: 10 } },
  { id: "d3-2", ten: "Đoạn Thị Lan", gioiTinh: "nu", doi: 3, cha: "d2-1", thuTu: 2,
    voChong: ["Phạm Văn Hùng"], namSinh: "1924", namMat: "2001",
    ngayGio: { ngay: 3, thang: 5 } },
  { id: "d3-3", ten: "Đoạn Văn Khang", gioiTinh: "nam", doi: 3, cha: "d2-2", thuTu: 1,
    voChong: ["Vũ Thị Ninh"], namSinh: "1925", namMat: "1995",
    ngayGio: { ngay: 27, thang: 11 } },
  { id: "d3-4", ten: "Đoạn Văn Ninh", gioiTinh: "nam", doi: 3, cha: "d2-2", thuTu: 2,
    voChong: ["Đỗ Thị Hoa"], namSinh: "1930", namMat: "2010",
    ngayGio: { ngay: 9, thang: 9 } },

  // ---------- Đời 4 ----------
  { id: "d4-1", ten: "Đoạn Văn Minh", gioiTinh: "nam", doi: 4, cha: "d3-1", thuTu: 1,
    voChong: ["Hoàng Thị Thu"], namSinh: "1948", namMat: "" },
  { id: "d4-2", ten: "Đoạn Văn Quang", gioiTinh: "nam", doi: 4, cha: "d3-1", thuTu: 2,
    voChong: ["Ngô Thị Hạnh"], namSinh: "1952", namMat: "2020",
    ngayGio: { ngay: 1, thang: 2 } },
  { id: "d4-3", ten: "Đoạn Thị Hương", gioiTinh: "nu", doi: 4, cha: "d3-3", thuTu: 1,
    voChong: ["Bùi Văn Tâm"], namSinh: "1955", namMat: "" },
  { id: "d4-4", ten: "Đoạn Văn Đức", gioiTinh: "nam", doi: 4, cha: "d3-3", thuTu: 2,
    voChong: ["Đặng Thị Yến"], namSinh: "1958", namMat: "" },
  { id: "d4-5", ten: "Đoạn Văn Tài", gioiTinh: "nam", doi: 4, cha: "d3-4", thuTu: 1,
    voChong: ["Lý Thị Nga"], namSinh: "1962", namMat: "" },

  // ---------- Đời 5 ----------
  { id: "d5-1", ten: "Đoạn Văn Hải", gioiTinh: "nam", doi: 5, cha: "d4-1", thuTu: 1,
    voChong: [], namSinh: "1975", namMat: "" },
  { id: "d5-2", ten: "Đoạn Thị Ngọc", gioiTinh: "nu", doi: 5, cha: "d4-1", thuTu: 2,
    voChong: [], namSinh: "1979", namMat: "" },
  { id: "d5-3", ten: "Đoạn Văn Long", gioiTinh: "nam", doi: 5, cha: "d4-2", thuTu: 1,
    voChong: [], namSinh: "1980", namMat: "" },
  { id: "d5-4", ten: "Đoạn Văn Việt", gioiTinh: "nam", doi: 5, cha: "d4-4", thuTu: 1,
    voChong: [], namSinh: "1985", namMat: "" },
  { id: "d5-5", ten: "Đoạn Văn Nam", gioiTinh: "nam", doi: 5, cha: "d4-5", thuTu: 1,
    voChong: [], namSinh: "1990", namMat: "" }
];

/* Các ngày lễ chung của dòng họ (âm lịch) */
const NGAY_LE_HO = [
  { ten: "Giỗ Tổ họ Đoạn", ngay: 12, thang: 1, ghiChu: "Con cháu tập trung về nhà thờ họ dâng hương." },
  { ten: "Tảo mộ / Thanh minh", ngay: 3, thang: 3, ghiChu: "Ngày tảo mộ chung (ngày mẫu, có thể đổi)." },
  { ten: "Họp họ cuối năm", ngay: 15, thang: 12, ghiChu: "Tổng kết năm, khen thưởng con cháu học giỏi." }
];

/* Tin tức / thông báo của họ – thêm tin mới lên đầu danh sách */
const TIN_TUC = [
  { ngay: "2026-12-20", tieuDe: "Ra mắt trang gia phả điện tử họ Đoạn",
    noiDung: "Trang web gia phả chính thức đi vào hoạt động. Con cháu có thông tin bổ sung xin liên hệ Ban liên lạc." },
  { ngay: "2026-12-01", tieuDe: "Thông báo đóng góp quỹ khuyến học (mẫu)",
    noiDung: "Ban liên lạc họ kêu gọi con cháu đóng góp quỹ khuyến học năm nay để khen thưởng các cháu học sinh giỏi." }
];
