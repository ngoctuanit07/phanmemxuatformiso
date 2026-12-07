# Session Handoff

- **Project:** phanmemxuatformiso (Next.js 14.2.35, MySQL, Bootstrap 5)
- **Branch / git commit:** `main` (`2919545` + uncommitted changes)
- **Active task ID:** none (`BUGFIX-016` DONE; next pending in UI roadmap: `REDESIGN-005`)
- **Current status:** Đã sửa phần ngày tháng năm cuối trang (`Date/ Ngày NGÀY month/ tháng THÁNG year/ năm NĂM`) cho tất cả 8 template FQC (cả bản in HTML và bản xuất DOCX), lấy trực tiếp từ 3 cột A, B, C (`NGÀY`, `THÁNG`, `NĂM`) trong Excel KCS MIX (có fallback về `ngay_lay_mau` nếu thiếu).

## Verified completed work

### BUGFIX-016 — Điền ngày tháng năm cuối trang từ cột NGÀY, THÁNG, NĂM (A, B, C) trong Excel KCS MIX
- [lib/excel-kcs-mix.js](file:///d:/nodejs/phanmemxuatformiso/lib/excel-kcs-mix.js): thêm mapping `NGÀY` → `ngay_lay_mau_ngay`, `THÁNG` → `ngay_lay_mau_thang`, `NĂM` → `ngay_lay_mau_nam` vào `KCS_MIX_GENERAL_COLUMNS` và giữ fallback `rawByHeader['ngày']` cho nhãn dòng combobox.
- [components/FqcTestingForm.js](file:///d:/nodejs/phanmemxuatformiso/components/FqcTestingForm.js): thêm 3 key trên vào `getFqcSupportedFieldKeys()` để `KcsMixExcelImporter` nạp vào `formData`.
- [lib/docx-engine.js](file:///d:/nodejs/phanmemxuatformiso/lib/docx-engine.js): ưu tiên chuẩn hóa `ngay_lay_mau_ngay`, `ngay_lay_mau_thang`, `ngay_lay_mau_nam`, fallback về `ngay_lay_mau` hoặc `…` / `…` / `20…`.
- 8 file `public/uploads/templates/fqc_*.print.html` & 8 file `public/uploads/templates/fqc_*.docx`: cập nhật placeholder ngày/tháng/năm cuối trang.
- [scripts/test-footer-date-regression.js](file:///d:/nodejs/phanmemxuatformiso/scripts/test-footer-date-regression.js) & [package.json](file:///d:/nodejs/phanmemxuatformiso/package.json): kiểm tra parse Excel A/B/C và render HTML/DOCX cho cả 8 template.

## Tests actually executed
- `npm run test:footer-date` → **26 PASS, 0 FAIL**
- `npm run test:no-suffix` → **6 PASS, 0 FAIL**
- `npm run test:fill-print` → **7 PASS, 0 FAIL**
- `npm run test:excel-kcs` → **22 PASS, 0 FAIL**

## Blockers / uncertainties
- Live browser QA trên `/fill` chưa chạy.

## Next concrete action
- Mở form FQC bất kỳ tại `/fill`, nạp dòng dữ liệu từ Excel KCS MIX có các cột A, B, C (`NGÀY`, `THÁNG`, `NĂM`), sau đó in hoặc xuất DOCX để xác nhận dòng `Date/ Ngày ... month/ tháng ... year/ năm ...` ở cuối trang.
