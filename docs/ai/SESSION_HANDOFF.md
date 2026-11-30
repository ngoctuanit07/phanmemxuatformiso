# Session Handoff

- **Project:** phanmemxuatformiso (Next.js 14.2.35, MySQL, Bootstrap 5)
- **Branch / git commit:** `main` (`384a72e` + uncommitted changes: BUGFIX-001..005, REDESIGN-001..004, FEATURE-001)
- **Active task ID:** none (`FEATURE-001` DONE; next pending in UI roadmap: `REDESIGN-005`)
- **Current status:** Đã thêm tính năng tải file Excel (`.xlsx`/`.xlsm`) đọc sheet `KCS MIX` và combobox chọn dòng dữ liệu để tự động điền `Fam` và `Hex` cho `Test 1`, `Test 2`, `Test 3` tại template thường quy (`FQC-005-V2-ASFV`).

## Verified completed work

### FEATURE-001 — Combobox tải Excel (sheet `KCS MIX`) điền Fam/Hex Test 1–3 tại template thường quy
- `lib/excel-kcs-mix.js`: parser `.xlsx`/`.xlsm` dùng `PizZip` (hỗ trợ `sharedStrings`, `inlineStr`, numeric, sparse columns), đọc sheet `KCS MIX` và ánh xạ `Fam 1+`/`Hex 1+` → `cd_test1_fam_ket_qua`/`cd_test1_hex_ket_qua`, `Fam 2+`/`Hex 2+` → `cd_test2_fam_ket_qua`/`cd_test2_hex_ket_qua`, `Fam 3+`/`Hex 3+` → `cd_test3_fam_ket_qua`/`cd_test3_hex_ket_qua`.
- `components/FqcTestingForm.js`: hiển thị khu vực tải Excel + combobox chọn dòng dữ liệu `KCS MIX` cho template thường quy có đủ Test 1–3 Fam/Hex (`supportsKcsMixExcelImport`); tự động điền dòng đầu tiên khi upload và cập nhật khi đổi dòng trong combobox.
- `scripts/test-excel-kcs-mix.js` & `package.json` (`test:excel-kcs`): unit & regression tests cho parser và wiring UI.

## Tests actually executed
- `npm run test:excel-kcs` → **6 PASS, 0 FAIL**
- `npm run test:no-suffix` → **6 PASS, 0 FAIL**
- `npm run test:fill-print` → **5 PASS, 0 FAIL**
- `npm run build` (`next build`) → **exit 0**, Compiled successfully, 21/21 static pages

## Blockers / uncertainties
- Chưa chạy kiểm thử trình duyệt trực tiếp (live browser UI test với file Excel thực tế).

## Next concrete action
- Kiểm thử thủ công trên trình duyệt với file Excel thật có sheet `KCS MIX`, hoặc triển khai **REDESIGN-005** (`docs/design/UI_ROADMAP.md`).
