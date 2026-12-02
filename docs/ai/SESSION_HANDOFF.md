# Session Handoff

- **Project:** phanmemxuatformiso (Next.js 14.2.35, MySQL, Bootstrap 5)
- **Branch / git commit:** `main` (`73be2ab` + uncommitted changes)
- **Active task ID:** none (`BUGFIX-003` DONE; next pending in UI roadmap: `REDESIGN-005`)
- **Current status:** Đã hoàn thành sửa lỗi ánh xạ Dữ liệu Excel Dùng Chung (`KCS MIX`) cho template `FQC-012-01` (7RP) — bao gồm cả phần Thông tin chung và bảng Chứng dương/Chứng âm Mix 1 & Mix 2.

## Verified completed work

### BUGFIX-003 — Ánh xạ Excel KCS MIX cho template FQC-012-01 (7RP)
- `lib/excel-kcs-mix.js`: thêm `KCS_MIX_GENERAL_COLUMNS`, `KCS_MIX_FQC012_POSITIVE_COLUMNS`, `KCS_MIX_FQC012_NEGATIVE_COLUMNS`, lưu `rawByHeader` trong `parseKcsMixExcel()`, và thêm `extractKcsMixValuesForKeys()` (tự suy `phieu_lay_mau` từ `SỐ PHIẾU LM` khi không có cột riêng, điền `'No'` cho các dòng `No Ct` cố định).
- `components/FqcTestingForm.js`: `getFqcSupportedFieldKeys('FQC-012-01')` trả về thêm các trường Thông tin chung.
- `components/KcsMixExcelImporter.js` & `app/templates/excel/page.js`: hỗ trợ đọc/lọc/hiển thị đầy đủ các cột mở rộng từ `rawByHeader`.
- `scripts/test-excel-kcs-mix.js`: bổ sung regression test cho toàn bộ mapping của `FQC-012-01`.

## Tests actually executed
- `npm run test:excel-kcs` → **14 PASS, 0 FAIL**
- `npm run build` (`next build`) → **exit 0**, Compiled successfully
- `graphify update .` → đã cập nhật graph cho 5 file thay đổi

## Blockers / uncertainties
- Live browser QA cho `/templates/excel` và `/fill` với file Excel thực tế chưa chạy.

## Next concrete action
- Mở `/templates/excel` nạp file Excel thực tế, sau đó chọn template `FQC-012-01` tại `/fill` để kiểm tra điền tự động.
