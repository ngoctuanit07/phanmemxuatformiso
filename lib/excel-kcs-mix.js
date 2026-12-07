const XLSX = require('xlsx');

const TARGET_SHEET_NAME = 'KCS MIX';
const MAX_EXCEL_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const SUPPORTED_EXCEL_EXTENSIONS = ['.xlsx', '.xlsm', '.xlsb', '.xls', '.xltx', '.xltm', '.xlt', '.ods', '.xml', '.csv'];
const SHARED_EXCEL_STORAGE_KEY = 'kcs_mix_shared_excel_v1';

const KCS_MIX_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_fam_ket_qua', groupId: 2, testNum: 1, channel: 'Fam', label: 'Chứng dương Test 1 - Fam' },
  { header: 'Hex 1+', normalized: 'hex 1+', fieldKey: 'cd_test1_hex_ket_qua', groupId: 2, testNum: 1, channel: 'Hex', label: 'Chứng dương Test 1 - Hex' },
  { header: 'Rox 1+', normalized: 'rox 1+', fieldKey: 'cd_test1_rox_ket_qua', groupId: 2, testNum: 1, channel: 'Rox', label: 'Chứng dương Test 1 - Rox' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test2_fam_ket_qua', groupId: 2, testNum: 2, channel: 'Fam', label: 'Chứng dương Test 2 - Fam' },
  { header: 'Hex 2+', normalized: 'hex 2+', fieldKey: 'cd_test2_hex_ket_qua', groupId: 2, testNum: 2, channel: 'Hex', label: 'Chứng dương Test 2 - Hex' },
  { header: 'Fam 3+', normalized: 'fam 3+', fieldKey: 'cd_test3_fam_ket_qua', groupId: 2, testNum: 3, channel: 'Fam', label: 'Chứng dương Test 3 - Fam' },
  { header: 'Hex 3+', normalized: 'hex 3+', fieldKey: 'cd_test3_hex_ket_qua', groupId: 2, testNum: 3, channel: 'Hex', label: 'Chứng dương Test 3 - Hex' }
];

const KCS_MIX_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_fam_ket_qua', groupId: 3, testNum: 1, channel: 'Fam', label: 'Chứng âm Test 1 - Fam' },
  { header: 'Hex 1-', normalized: 'hex 1-', fieldKey: 'ca_test1_hex_ket_qua', groupId: 3, testNum: 1, channel: 'Hex', label: 'Chứng âm Test 1 - Hex' },
  { header: 'Rox 1-', normalized: 'rox 1-', fieldKey: 'ca_test1_rox_ket_qua', groupId: 3, testNum: 1, channel: 'Rox', label: 'Chứng âm Test 1 - Rox' },
  { header: 'Fam 2-', normalized: 'fam 2-', fieldKey: 'ca_test2_fam_ket_qua', groupId: 3, testNum: 2, channel: 'Fam', label: 'Chứng âm Test 2 - Fam' },
  { header: 'Hex 2-', normalized: 'hex 2-', fieldKey: 'ca_test2_hex_ket_qua', groupId: 3, testNum: 2, channel: 'Hex', label: 'Chứng âm Test 2 - Hex' },
  { header: 'Rox 2-', normalized: 'rox 2-', fieldKey: 'ca_test2_rox_ket_qua', groupId: 3, testNum: 2, channel: 'Rox', label: 'Chứng âm Test 2 - Rox' }
];

const KCS_MIX_GENERAL_COLUMNS = [
  { header: 'NGÀY', normalized: 'ngày', fieldKey: 'ngay_lay_mau_ngay', label: 'Ngày' },
  { header: 'THÁNG', normalized: 'tháng', fieldKey: 'ngay_lay_mau_thang', label: 'Tháng' },
  { header: 'NĂM', normalized: 'năm', fieldKey: 'ngay_lay_mau_nam', label: 'Năm' },
  { header: 'SỐ PHIẾU LM', normalized: 'số phiếu lm', fieldKey: 'so_phieu', label: 'Số phiếu' },
  { header: 'TÊN KIT', normalized: 'tên kit', fieldKey: 'ten_san_pham', label: 'Tên sản phẩm' },
  { header: 'CODE', normalized: 'code', fieldKey: 'ma_code', label: 'Mã code' },
  { header: 'NGÀY SX', normalized: 'ngày sx', fieldKey: 'ngay_san_xuat', label: 'Ngày sản xuất' },
  { header: 'SỐ LÔ', normalized: 'số lô', fieldKey: 'so_lot', label: 'Số Lot' },
  { header: 'HẠN SD', normalized: 'hạn sd', fieldKey: 'han_su_dung', label: 'Hạn sử dụng' },
  { header: 'SL SX', normalized: 'sl sx', fieldKey: 'so_luong_san_xuat', label: 'Số lượng sản xuất' },
  { header: 'SL MẪU LẤY', normalized: 'sl mẫu lấy', fieldKey: 'so_luong_mau_lay', label: 'Số lượng mẫu lấy' },
  { header: 'PHIẾU LẤY MẪU', normalized: 'phiếu lấy mẫu', fieldKey: 'phieu_lay_mau', label: 'Phiếu lấy mẫu' },
  { header: 'NGÀY LẤY MẪU', normalized: 'ngày lấy mẫu', fieldKey: 'ngay_lay_mau', label: 'Ngày lấy mẫu' },
  { header: 'THỂ TÍCH', normalized: 'thể tích', fieldKey: 'the_tich_ket_qua', label: 'Độ đồng đều thể tích 1 test - Kết quả' }
];

const KCS_MIX_FQC012_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_m1_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Fam', label: 'Chứng dương Test 1 Mix 1 - Fam' },
  { header: 'Rox 1+', normalized: 'rox 1+', fieldKey: 'cd_test1_m1_rox_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Rox', label: 'Chứng dương Test 1 Mix 1 - Rox' },
  { header: 'Cy5 1+', normalized: 'cy5 1+', fieldKey: 'cd_test1_m1_cy5_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Cy5', label: 'Chứng dương Test 1 Mix 1 - Cy5' },
  { header: 'Hex 1+', normalized: 'hex 1+', fieldKey: 'cd_test1_m1_hex_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Hex', label: 'Chứng dương Test 1 Mix 1 - Hex' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test1_m2_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Fam', label: 'Chứng dương Test 1 Mix 2 - Fam' },
  { header: 'Hex 2+', normalized: 'hex 2+', fieldKey: 'cd_test1_m2_hex_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Hex', label: 'Chứng dương Test 1 Mix 2 - Hex' },
  { header: 'Rox 2+', normalized: 'rox 2+', fieldKey: 'cd_test1_m2_rox_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Rox', label: 'Chứng dương Test 1 Mix 2 - Rox' },
  { header: 'Cy5 2+', normalized: 'cy5 2+', fieldKey: 'cd_test1_m2_cy5_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Cy5', label: 'Chứng dương Test 1 Mix 2 - Cy5' }
];

const KCS_MIX_FQC012_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_m1_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1', channel: 'Fam', label: 'Chứng âm Test 1 Mix 1 - Fam' },
  { header: 'Rox 1-', normalized: 'rox 1-', fieldKey: 'ca_test1_m1_rox_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1', channel: 'Rox', label: 'Chứng âm Test 1 Mix 1 - Rox' },
  { header: 'No Ct', normalized: null, fixedValue: 'No', fieldKey: 'ca_test1_m1_cy5_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1', channel: 'Cy5', label: 'Chứng âm Test 1 Mix 1 - Cy5' },
  { header: 'Hex 1-', normalized: 'hex 1-', fieldKey: 'ca_test1_m1_hex_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1', channel: 'Hex', label: 'Chứng âm Test 1 Mix 1 - Hex' },
  { header: 'Fam 2-', normalized: 'fam 2-', fieldKey: 'ca_test1_m2_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Fam', label: 'Chứng âm Test 1 Mix 2 - Fam' },
  { header: 'No Ct', normalized: null, fixedValue: 'No', fieldKey: 'ca_test1_m2_hex_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Hex', label: 'Chứng âm Test 1 Mix 2 - Hex' },
  { header: 'Rox 2-', normalized: 'rox 2-', fieldKey: 'ca_test1_m2_rox_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Rox', label: 'Chứng âm Test 1 Mix 2 - Rox' },
  { header: 'Cy5 2-', normalized: 'cy5 2-', fieldKey: 'ca_test1_m2_cy5_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Cy5', label: 'Chứng âm Test 1 Mix 2 - Cy5' },
  { header: 'Fam 5-', normalized: 'fam 5-', fieldKey: 'ca_test2_m1_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1', channel: 'Fam', label: 'Chứng âm Test 2 Mix 1 - Fam' },
  { header: 'Rox 4-', normalized: 'rox 4-', fieldKey: 'ca_test2_m1_rox_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1', channel: 'Rox', label: 'Chứng âm Test 2 Mix 1 - Rox' },
  { header: 'Cy5 5-', normalized: 'cy5 5-', fieldKey: 'ca_test2_m1_cy5_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1', channel: 'Cy5', label: 'Chứng âm Test 2 Mix 1 - Cy5' },
  { header: 'Hex 2-', normalized: 'hex 2-', fieldKey: 'ca_test2_m1_hex_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1', channel: 'Hex', label: 'Chứng âm Test 2 Mix 1 - Hex' },
  { header: 'Fam 6-', normalized: 'fam 6-', fieldKey: 'ca_test2_m2_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Fam', label: 'Chứng âm Test 2 Mix 2 - Fam' },
  { header: 'Hex 3-', normalized: 'hex 3-', fieldKey: 'ca_test2_m2_hex_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Hex', label: 'Chứng âm Test 2 Mix 2 - Hex' },
  { header: 'Rox 5-', normalized: 'rox 5-', fieldKey: 'ca_test2_m2_rox_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Rox', label: 'Chứng âm Test 2 Mix 2 - Rox' },
  { header: 'Cy5 6-', normalized: 'cy5 6-', aliases: ['no cy5 6-'], fieldKey: 'ca_test2_m2_cy5_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Cy5', label: 'Chứng âm Test 2 Mix 2 - Cy5' }
];

const KCS_MIX_FQC005_V2_ASFV_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_fam_ket_qua', groupId: 2, testNum: 1, channel: 'Fam', label: 'Chứng dương Test 1 - Fam' },
  { header: 'Hex 1+', normalized: 'hex 1+', fieldKey: 'cd_test1_hex_ket_qua', groupId: 2, testNum: 1, channel: 'Hex', label: 'Chứng dương Test 1 - Hex' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test2_fam_ket_qua', groupId: 2, testNum: 2, channel: 'Fam', label: 'Chứng dương Test 2 - Fam' },
  { header: 'Hex 3+', normalized: 'hex 3+', fieldKey: 'cd_test2_hex_ket_qua', groupId: 2, testNum: 2, channel: 'Hex', label: 'Chứng dương Test 2 - Hex' },
  { header: 'Fam 3+', normalized: 'fam 3+', fieldKey: 'cd_test3_fam_ket_qua', groupId: 2, testNum: 3, channel: 'Fam', label: 'Chứng dương Test 3 - Fam' },
  { header: 'Hex 3+', normalized: 'hex 3+', fieldKey: 'cd_test3_hex_ket_qua', groupId: 2, testNum: 3, channel: 'Hex', label: 'Chứng dương Test 3 - Hex' }
];

const KCS_MIX_FQC005_V2_ASFV_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_fam_ket_qua', groupId: 3, testNum: 1, channel: 'Fam', label: 'Chứng âm Test 1 - Fam' },
  { header: 'Hex 1-', normalized: 'hex 1-', fieldKey: 'ca_test1_hex_ket_qua', groupId: 3, testNum: 1, channel: 'Hex', label: 'Chứng âm Test 1 - Hex' },
  { header: 'Fam 5-', normalized: 'fam 5-', fieldKey: 'ca_test2_fam_ket_qua', groupId: 3, testNum: 2, channel: 'Fam', label: 'Chứng âm Test 2 - Fam' },
  { header: 'Hex 2-', normalized: 'hex 2-', fieldKey: 'ca_test2_hex_ket_qua', groupId: 3, testNum: 2, channel: 'Hex', label: 'Chứng âm Test 2 - Hex' }
];

const KCS_MIX_FQC013_01_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_fam_ket_qua', groupId: 2, testNum: 1, channel: 'Fam', label: 'Chứng dương Test 1 - Fam' },
  { header: 'Rox 1+', normalized: 'rox 1+', fieldKey: 'cd_test1_rox_ket_qua', groupId: 2, testNum: 1, channel: 'Rox', label: 'Chứng dương Test 1 - Rox' },
  { header: 'Hex 1+', normalized: 'hex 1+', fieldKey: 'cd_test1_hex_ket_qua', groupId: 2, testNum: 1, channel: 'Hex', label: 'Chứng dương Test 1 - Hex' }
];

const KCS_MIX_FQC013_01_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_fam_ket_qua', groupId: 3, testNum: 1, channel: 'Fam', label: 'Chứng âm Test 1 - Fam' },
  { header: 'Rox 1-', normalized: 'rox 1-', fieldKey: 'ca_test1_rox_ket_qua', groupId: 3, testNum: 1, channel: 'Rox', label: 'Chứng âm Test 1 - Rox' },
  { header: 'Hex 1-', normalized: 'hex 1-', fieldKey: 'ca_test1_hex_ket_qua', groupId: 3, testNum: 1, channel: 'Hex', label: 'Chứng âm Test 1 - Hex' },
  { header: 'Fam 5-', normalized: 'fam 5-', fieldKey: 'ca_test2_fam_ket_qua', groupId: 3, testNum: 2, channel: 'Fam', label: 'Chứng âm Test 2 - Fam' },
  { header: 'Rox 4-', normalized: 'rox 4-', fieldKey: 'ca_test2_rox_ket_qua', groupId: 3, testNum: 2, channel: 'Rox', label: 'Chứng âm Test 2 - Rox' },
  { header: 'Hex 2-', normalized: 'hex 2-', fieldKey: 'ca_test2_hex_ket_qua', groupId: 3, testNum: 2, channel: 'Hex', label: 'Chứng âm Test 2 - Hex' }
];

const KCS_MIX_FQC005_02_14STD_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_m1_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Fam', label: 'Chứng dương Test 1 Mix 1 - Fam' },
  { header: 'Cy3 1+', normalized: 'cy3 1+', fieldKey: 'cd_test1_m1_cy3_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Cy3', label: 'Chứng dương Test 1 Mix 1 - Cy3' },
  { header: 'Cy5 1+', normalized: 'cy5 1+', fieldKey: 'cd_test1_m1_cy5_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Cy5', label: 'Chứng dương Test 1 Mix 1 - Cy5' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test1_m2_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Fam', label: 'Chứng dương Test 1 Mix 2 - Fam' },
  { header: 'Hex 2+', normalized: 'hex 2+', fieldKey: 'cd_test1_m2_hex_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Hex', label: 'Chứng dương Test 1 Mix 2 - Hex' },
  { header: 'Rox 2+', normalized: 'rox 2+', fieldKey: 'cd_test1_m2_rox_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Rox', label: 'Chứng dương Test 1 Mix 2 - Rox' },
  { header: 'Cy5 2+', normalized: 'cy5 2+', fieldKey: 'cd_test1_m2_cy5_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Cy5', label: 'Chứng dương Test 1 Mix 2 - Cy5' },
  { header: 'Fam 3+', normalized: 'fam 3+', fieldKey: 'cd_test1_m3_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 3', channel: 'Fam', label: 'Chứng dương Test 1 Mix 3 - Fam' },
  { header: 'Rox 3+', normalized: 'rox 3+', fieldKey: 'cd_test1_m3_rox_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 3', channel: 'Rox', label: 'Chứng dương Test 1 Mix 3 - Rox' },
  { header: 'Cy3 3+', normalized: 'cy3 3+', fieldKey: 'cd_test1_m3_cy3_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 3', channel: 'Cy3', label: 'Chứng dương Test 1 Mix 3 - Cy3' },
  { header: 'Cy5 3+', normalized: 'cy5 3+', fieldKey: 'cd_test1_m3_cy5_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 3', channel: 'Cy5', label: 'Chứng dương Test 1 Mix 3 - Cy5' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test1_m4_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 4', channel: 'Fam', label: 'Chứng dương Test 1 Mix 4 - Fam' },
  { header: 'Rox 4+', normalized: 'rox 4+', fieldKey: 'cd_test1_m4_rox_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 4', channel: 'Rox', label: 'Chứng dương Test 1 Mix 4 - Rox' },
  { header: 'Cy3 4+', normalized: 'cy3 4+', fieldKey: 'cd_test1_m4_cy3_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 4', channel: 'Cy3', label: 'Chứng dương Test 1 Mix 4 - Cy3' },
  { header: 'Cy5 4+', normalized: 'cy5 4+', fieldKey: 'cd_test1_m4_cy5_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 4', channel: 'Cy5', label: 'Chứng dương Test 1 Mix 4 - Cy5' }
];

const KCS_MIX_FQC005_02_14STD_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_m1_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1', channel: 'Fam', label: 'Chứng âm Test 1 Mix 1 - Fam' },
  { header: 'Cy3 1-', normalized: 'cy3 1-', fieldKey: 'ca_test1_m1_cy3_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1', channel: 'Cy3', label: 'Chứng âm Test 1 Mix 1 - Cy3' },
  { header: 'Cy5 1-', normalized: 'cy5 1-', fieldKey: 'ca_test1_m1_cy5_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1', channel: 'Cy5', label: 'Chứng âm Test 1 Mix 1 - Cy5' },
  { header: 'Fam 2-', normalized: 'fam 2-', fieldKey: 'ca_test1_m2_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Fam', label: 'Chứng âm Test 1 Mix 2 - Fam' },
  { header: 'Hex 2-', normalized: 'hex 2-', fieldKey: 'ca_test1_m2_hex_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Hex', label: 'Chứng âm Test 1 Mix 2 - Hex' },
  { header: 'Rox 2-', normalized: 'rox 2-', fieldKey: 'ca_test1_m2_rox_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Rox', label: 'Chứng âm Test 1 Mix 2 - Rox' },
  { header: 'Cy5 2-', normalized: 'cy5 2-', fieldKey: 'ca_test1_m2_cy5_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2', channel: 'Cy5', label: 'Chứng âm Test 1 Mix 2 - Cy5' },
  { header: 'Fam 3-', normalized: 'fam 3-', fieldKey: 'ca_test1_m3_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 3', channel: 'Fam', label: 'Chứng âm Test 1 Mix 3 - Fam' },
  { header: 'Rox 3-', normalized: 'rox 3-', fieldKey: 'ca_test1_m3_rox_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 3', channel: 'Rox', label: 'Chứng âm Test 1 Mix 3 - Rox' },
  { header: 'Cy3 3-', normalized: 'cy3 3-', fieldKey: 'ca_test1_m3_cy3_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 3', channel: 'Cy3', label: 'Chứng âm Test 1 Mix 3 - Cy3' },
  { header: 'Cy5 3-', normalized: 'cy5 3-', fieldKey: 'ca_test1_m3_cy5_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 3', channel: 'Cy5', label: 'Chứng âm Test 1 Mix 3 - Cy5' },
  { header: 'Fam 4-', normalized: 'fam 4-', fieldKey: 'ca_test1_m4_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 4', channel: 'Fam', label: 'Chứng âm Test 1 Mix 4 - Fam' },
  { header: 'Rox 4-', normalized: 'rox 4-', fieldKey: 'ca_test1_m4_rox_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 4', channel: 'Rox', label: 'Chứng âm Test 1 Mix 4 - Rox' },
  { header: 'Cy3 4-', normalized: 'cy3 4-', fieldKey: 'ca_test1_m4_cy3_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 4', channel: 'Cy3', label: 'Chứng âm Test 1 Mix 4 - Cy3' },
  { header: 'Cy5 4-', normalized: 'cy5 4-', fieldKey: 'ca_test1_m4_cy5_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 4', channel: 'Cy5', label: 'Chứng âm Test 1 Mix 4 - Cy5' },
  { header: 'Fam 5-', normalized: 'fam 5-', fieldKey: 'ca_test2_m1_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1', channel: 'Fam', label: 'Chứng âm Test 2 Mix 1 - Fam' },
  { header: 'Cy3 4-', normalized: 'cy3 4-', fieldKey: 'ca_test2_m1_cy3_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1', channel: 'Cy3', label: 'Chứng âm Test 2 Mix 1 - Cy3' },
  { header: 'Cy5 5-', normalized: 'cy5 5-', fieldKey: 'ca_test2_m1_cy5_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1', channel: 'Cy5', label: 'Chứng âm Test 2 Mix 1 - Cy5' },
  { header: 'Fam 6-', normalized: 'fam 6-', fieldKey: 'ca_test2_m2_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Fam', label: 'Chứng âm Test 2 Mix 2 - Fam' },
  { header: 'Hex 2-', normalized: 'hex 2-', fieldKey: 'ca_test2_m2_hex_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Hex', label: 'Chứng âm Test 2 Mix 2 - Hex' },
  { header: 'Rox 4-', normalized: 'rox 4-', fieldKey: 'ca_test2_m2_rox_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Rox', label: 'Chứng âm Test 2 Mix 2 - Rox' },
  { header: 'Cy5 6-', normalized: 'cy5 6-', aliases: ['no cy5 6-'], fieldKey: 'ca_test2_m2_cy5_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2', channel: 'Cy5', label: 'Chứng âm Test 2 Mix 2 - Cy5' },
  { header: 'Fam 7', normalized: 'fam 7', aliases: ['fam 7-'], fieldKey: 'ca_test2_m3_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 3', channel: 'Fam', label: 'Chứng âm Test 2 Mix 3 - Fam' },
  { header: 'Rox 5-', normalized: 'rox 5-', fieldKey: 'ca_test2_m3_rox_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 3', channel: 'Rox', label: 'Chứng âm Test 2 Mix 3 - Rox' },
  { header: 'Cy3 5-', normalized: 'cy3 5-', fieldKey: 'ca_test2_m3_cy3_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 3', channel: 'Cy3', label: 'Chứng âm Test 2 Mix 3 - Cy3' },
  { header: 'Cy5 7-', normalized: 'cy5 7-', fieldKey: 'ca_test2_m3_cy5_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 3', channel: 'Cy5', label: 'Chứng âm Test 2 Mix 3 - Cy5' },
  { header: 'Fam 8-', normalized: 'fam 8-', fieldKey: 'ca_test2_m4_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 4', channel: 'Fam', label: 'Chứng âm Test 2 Mix 4 - Fam' },
  { header: 'Rox 6-', normalized: 'rox 6-', fieldKey: 'ca_test2_m4_rox_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 4', channel: 'Rox', label: 'Chứng âm Test 2 Mix 4 - Rox' },
  { header: 'Cy3 6-', normalized: 'cy3 6-', fieldKey: 'ca_test2_m4_cy3_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 4', channel: 'Cy3', label: 'Chứng âm Test 2 Mix 4 - Cy3' },
  { header: 'Cy5 8-', normalized: 'cy5 8-', fieldKey: 'ca_test2_m4_cy5_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 4', channel: 'Cy5', label: 'Chứng âm Test 2 Mix 4 - Cy5' }
];

const KCS_MIX_FQC003_02_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_mixa_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix A', channel: 'Fam', label: 'Chứng dương Test 1 Mix A - Fam' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test1_mixb_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix B', channel: 'Fam', label: 'Chứng dương Test 1 Mix B - Fam' },
  { header: 'Fam 3+', normalized: 'fam 3+', fieldKey: 'cd_test1_mixc_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix C', channel: 'Fam', label: 'Chứng dương Test 1 Mix C - Fam' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test2_mixa_fam_ket_qua', groupId: 2, testNum: 2, mix: 'Mix A', channel: 'Fam', label: 'Chứng dương Test 2 Mix A - Fam' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test2_mixb_fam_ket_qua', groupId: 2, testNum: 2, mix: 'Mix B', channel: 'Fam', label: 'Chứng dương Test 2 Mix B - Fam' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test2_mixc_fam_ket_qua', groupId: 2, testNum: 2, mix: 'Mix C', channel: 'Fam', label: 'Chứng dương Test 2 Mix C - Fam' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test3_mixa_fam_ket_qua', groupId: 2, testNum: 3, mix: 'Mix A', channel: 'Fam', label: 'Chứng dương Test 3 Mix A - Fam' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test3_mixb_fam_ket_qua', groupId: 2, testNum: 3, mix: 'Mix B', channel: 'Fam', label: 'Chứng dương Test 3 Mix B - Fam' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test3_mixc_fam_ket_qua', groupId: 2, testNum: 3, mix: 'Mix C', channel: 'Fam', label: 'Chứng dương Test 3 Mix C - Fam' }
];

const KCS_MIX_FQC003_02_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_mixa_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix A', channel: 'Fam', label: 'Chứng âm Test 1 Mix A - Fam' },
  { header: 'Fam 2-', normalized: 'fam 2-', fieldKey: 'ca_test1_mixb_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix B', channel: 'Fam', label: 'Chứng âm Test 1 Mix B - Fam' },
  { header: 'Fam 3-', normalized: 'fam 3-', fieldKey: 'ca_test1_mixc_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix C', channel: 'Fam', label: 'Chứng âm Test 1 Mix C - Fam' },
  { header: 'Fam 5-', normalized: 'fam 5-', fieldKey: 'ca_test2_mixa_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix A', channel: 'Fam', label: 'Chứng âm Test 2 Mix A - Fam' },
  { header: 'Fam 6-', normalized: 'fam 6-', fieldKey: 'ca_test2_mixb_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix B', channel: 'Fam', label: 'Chứng âm Test 2 Mix B - Fam' },
  { header: 'Fam 7', normalized: 'fam 7', aliases: ['fam 7-'], fieldKey: 'ca_test2_mixc_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix C', channel: 'Fam', label: 'Chứng âm Test 2 Mix C - Fam' }
];

const KCS_MIX_FQC004_02_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_m16_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng dương Test 1 Mix 1.6 - Fam' },
  { header: 'Hex 1+', normalized: 'hex 1+', fieldKey: 'cd_test1_m16_hex_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng dương Test 1 Mix 1.6 - Hex' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test1_m23_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2.3', channel: 'Fam', label: 'Chứng dương Test 1 Mix 2.3 - Fam' },
  { header: 'Hex 2+', normalized: 'hex 2+', fieldKey: 'cd_test1_m23_hex_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2.3', channel: 'Hex', label: 'Chứng dương Test 1 Mix 2.3 - Hex' },
  { header: 'Fam 3+', normalized: 'fam 3+', fieldKey: 'cd_test2_m16_fam_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng dương Test 2 Mix 1.6 - Fam' },
  { header: 'Hex 3+', normalized: 'hex 3+', fieldKey: 'cd_test2_m16_hex_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng dương Test 2 Mix 1.6 - Hex' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test2_m23_fam_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 2.3', channel: 'Fam', label: 'Chứng dương Test 2 Mix 2.3 - Fam' },
  { header: 'Hex 4+', normalized: 'hex 4+', fieldKey: 'cd_test2_m23_hex_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 2.3', channel: 'Hex', label: 'Chứng dương Test 2 Mix 2.3 - Hex' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test3_m16_fam_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng dương Test 3 Mix 1.6 - Fam' },
  { header: 'Hex 4+', normalized: 'hex 4+', fieldKey: 'cd_test3_m16_hex_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng dương Test 3 Mix 1.6 - Hex' },
  { header: 'Fam 4+', normalized: 'fam 4+', fieldKey: 'cd_test3_m23_fam_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 2.3', channel: 'Fam', label: 'Chứng dương Test 3 Mix 2.3 - Fam' },
  { header: 'Hex 4+', normalized: 'hex 4+', fieldKey: 'cd_test3_m23_hex_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 2.3', channel: 'Hex', label: 'Chứng dương Test 3 Mix 2.3 - Hex' }
];

const KCS_MIX_FQC004_02_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_m16_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng âm Test 1 Mix 1.6 - Fam' },
  { header: 'Hex 1-', normalized: 'hex 1-', fieldKey: 'ca_test1_m16_hex_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng âm Test 1 Mix 1.6 - Hex' },
  { header: 'Fam 2-', normalized: 'fam 2-', fieldKey: 'ca_test1_m23_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2.3', channel: 'Fam', label: 'Chứng âm Test 1 Mix 2.3 - Fam' },
  { header: 'Hex 2-', normalized: 'hex 2-', fieldKey: 'ca_test1_m23_hex_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2.3', channel: 'Hex', label: 'Chứng âm Test 1 Mix 2.3 - Hex' },
  { header: 'Fam 5-', normalized: 'fam 5-', fieldKey: 'ca_test2_m16_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng âm Test 2 Mix 1.6 - Fam' },
  { header: 'Hex 3-', normalized: 'hex 3-', fieldKey: 'ca_test2_m16_hex_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng âm Test 2 Mix 1.6 - Hex' },
  { header: 'Fam 6-', normalized: 'fam 6-', fieldKey: 'ca_test2_m23_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2.3', channel: 'Fam', label: 'Chứng âm Test 2 Mix 2.3 - Fam' },
  { header: 'Hex 4-', normalized: 'hex 4-', fieldKey: 'ca_test2_m23_hex_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2.3', channel: 'Hex', label: 'Chứng âm Test 2 Mix 2.3 - Hex' }
];

const KCS_MIX_FQC005_02_POSITIVE_COLUMNS = [
  { header: 'Fam 1+', normalized: 'fam 1+', fieldKey: 'cd_test1_fam_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Fam', label: 'Chứng dương Test 1 Mix 1 - Fam' },
  { header: 'Rox 1+', normalized: 'rox 1+', fieldKey: 'cd_test1_rox_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Rox', label: 'Chứng dương Test 1 Mix 1 - Rox' },
  { header: 'Hex 1+', normalized: 'hex 1+', fieldKey: 'cd_test1_hex_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 1', channel: 'Hex', label: 'Chứng dương Test 1 Mix 1 - Hex' },
  { header: 'Cy3 1+', normalized: 'cy3 1+', fieldKey: 'cd_test1_cy3_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Cy3', label: 'Chứng dương Test 1 Mix 2 - Cy3' },
  { header: 'Cy5 1+', normalized: 'cy5 1+', fieldKey: 'cd_test1_cy5_ket_qua', groupId: 2, testNum: 1, mix: 'Mix 2', channel: 'Cy5', label: 'Chứng dương Test 1 Mix 2 - Cy5' },
  { header: 'Fam 2+', normalized: 'fam 2+', fieldKey: 'cd_test2_fam_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng dương Test 2 Mix 1.6 - Fam' },
  { header: 'Rox 2+', normalized: 'rox 2+', fieldKey: 'cd_test2_rox_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 1.6', channel: 'Rox', label: 'Chứng dương Test 2 Mix 1.6 - Rox' },
  { header: 'Hex 2+', normalized: 'hex 2+', fieldKey: 'cd_test2_hex_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng dương Test 2 Mix 1.6 - Hex' },
  { header: 'Cy3 2+', normalized: 'cy3 2+', fieldKey: 'cd_test2_cy3_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 2.3', channel: 'Cy3', label: 'Chứng dương Test 2 Mix 2.3 - Cy3' },
  { header: 'Cy5 2+', normalized: 'cy5 2+', fieldKey: 'cd_test2_cy5_ket_qua', groupId: 2, testNum: 2, mix: 'Mix 2.3', channel: 'Cy5', label: 'Chứng dương Test 2 Mix 2.3 - Cy5' },
  { header: 'Fam 3+', normalized: 'fam 3+', fieldKey: 'cd_test3_fam_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng dương Test 3 Mix 1.6 - Fam' },
  { header: 'Rox 3+', normalized: 'rox 3+', fieldKey: 'cd_test3_rox_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 1.6', channel: 'Rox', label: 'Chứng dương Test 3 Mix 1.6 - Rox' },
  { header: 'Hex 3+', normalized: 'hex 3+', fieldKey: 'cd_test3_hex_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng dương Test 3 Mix 1.6 - Hex' },
  { header: 'Cy3 3+', normalized: 'cy3 3+', fieldKey: 'cd_test3_cy3_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 2.3', channel: 'Cy3', label: 'Chứng dương Test 3 Mix 2.3 - Cy3' },
  { header: 'Cy5 3+', normalized: 'cy5 3+', fieldKey: 'cd_test3_cy5_ket_qua', groupId: 2, testNum: 3, mix: 'Mix 2.3', channel: 'Cy5', label: 'Chứng dương Test 3 Mix 2.3 - Cy5' }
];

const KCS_MIX_FQC005_02_NEGATIVE_COLUMNS = [
  { header: 'Fam 1-', normalized: 'fam 1-', fieldKey: 'ca_test1_fam_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng âm Test 1 Mix 1.6 - Fam' },
  { header: 'Rox 1-', normalized: 'rox 1-', fieldKey: 'ca_test1_rox_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1.6', channel: 'Rox', label: 'Chứng âm Test 1 Mix 1.6 - Rox' },
  { header: 'Hex 1-', normalized: 'hex 1-', fieldKey: 'ca_test1_hex_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng âm Test 1 Mix 1.6 - Hex' },
  { header: 'Cy3 1-', normalized: 'cy3 1-', fieldKey: 'ca_test1_cy3_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2.3', channel: 'Cy3', label: 'Chứng âm Test 1 Mix 2.3 - Cy3' },
  { header: 'Cy5 1-', normalized: 'cy5 1-', fieldKey: 'ca_test1_cy5_ket_qua', groupId: 3, testNum: 1, mix: 'Mix 2.3', channel: 'Cy5', label: 'Chứng âm Test 1 Mix 2.3 - Cy5' },
  { header: 'Fam 5-', normalized: 'fam 5-', fieldKey: 'ca_test2_fam_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1.6', channel: 'Fam', label: 'Chứng âm Test 2 Mix 1.6 - Fam' },
  { header: 'Rox 4-', normalized: 'rox 4-', fieldKey: 'ca_test2_rox_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1.6', channel: 'Rox', label: 'Chứng âm Test 2 Mix 1.6 - Rox' },
  { header: 'Hex 4-', normalized: 'hex 4-', fieldKey: 'ca_test2_hex_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 1.6', channel: 'Hex', label: 'Chứng âm Test 2 Mix 1.6 - Hex' },
  { header: 'Cy3 5-', normalized: 'cy3 5-', fieldKey: 'ca_test2_cy3_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2.3', channel: 'Cy3', label: 'Chứng âm Test 2 Mix 2.3 - Cy3' },
  { header: 'Cy5 6-', normalized: 'cy5 6-', aliases: ['no cy5 6-'], fieldKey: 'ca_test2_cy5_ket_qua', groupId: 3, testNum: 2, mix: 'Mix 2.3', channel: 'Cy5', label: 'Chứng âm Test 2 Mix 2.3 - Cy5' }
];

const KCS_MIX_COLUMN_MAP = [
  ...KCS_MIX_POSITIVE_COLUMNS,
  ...KCS_MIX_NEGATIVE_COLUMNS
];

const KCS_MIX_ALL_HEADER_SPECS = (() => {
  const seen = new Map();
  for (const col of [
    ...KCS_MIX_GENERAL_COLUMNS,
    ...KCS_MIX_POSITIVE_COLUMNS,
    ...KCS_MIX_NEGATIVE_COLUMNS,
    ...KCS_MIX_FQC012_POSITIVE_COLUMNS,
    ...KCS_MIX_FQC012_NEGATIVE_COLUMNS,
    ...KCS_MIX_FQC005_02_14STD_POSITIVE_COLUMNS,
    ...KCS_MIX_FQC005_02_14STD_NEGATIVE_COLUMNS,
    ...KCS_MIX_FQC003_02_POSITIVE_COLUMNS,
    ...KCS_MIX_FQC003_02_NEGATIVE_COLUMNS,
    ...KCS_MIX_FQC004_02_POSITIVE_COLUMNS,
    ...KCS_MIX_FQC004_02_NEGATIVE_COLUMNS,
    ...KCS_MIX_FQC005_02_POSITIVE_COLUMNS,
    ...KCS_MIX_FQC005_02_NEGATIVE_COLUMNS
  ]) {
    if (!col.normalized) continue;
    if (!seen.has(col.normalized)) {
      seen.set(col.normalized, { header: col.header, normalized: col.normalized, aliases: col.aliases || [] });
    }
  }
  return Array.from(seen.values());
})();

function normalizeHeaderName(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function isSupportedExcelFileName(fileName) {
  if (!fileName || typeof fileName !== 'string') return false;
  const lower = fileName.trim().toLowerCase();
  return SUPPORTED_EXCEL_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * Parse any Excel workbook (.xlsx, .xlsm, .xlsb, .xls, .ods, .xml, .csv)
 * and extract Fam/Hex columns from sheet "KCS MIX".
 *
 * @param {ArrayBuffer|Uint8Array|Buffer} binaryData
 * @returns {{
 *   sheetName: string,
 *   headerRowNumber: number,
 *   matchedColumns: string[],
 *   missingColumns: string[],
 *   rows: Array<{ rowNumber: number, label: string, values: Record<string, string> }>
 * }}
 */
function parseKcsMixExcel(binaryData) {
  if (!binaryData) {
    throw new Error('Không có dữ liệu file Excel.');
  }

  const byteLength = binaryData.byteLength !== undefined ? binaryData.byteLength : binaryData.length;
  if (!byteLength) {
    throw new Error('File Excel rỗng.');
  }
  if (byteLength > MAX_EXCEL_FILE_BYTES) {
    throw new Error('File Excel vượt quá giới hạn 10 MB.');
  }

  let workbook;
  try {
    const uint8 = binaryData instanceof Uint8Array ? binaryData : new Uint8Array(binaryData);
    workbook = XLSX.read(uint8, { type: 'array', cellDates: false });
  } catch {
    throw new Error('Không thể đọc file Excel. Vui lòng chọn file Excel hợp lệ (.xlsx, .xlsm, .xlsb, .xls, .ods).');
  }

  if (!workbook || !Array.isArray(workbook.SheetNames) || workbook.SheetNames.length === 0) {
    throw new Error('Không tìm thấy sheet nào trong file Excel.');
  }

  const targetUpper = TARGET_SHEET_NAME.trim().toUpperCase();
  const matchedSheetName =
    workbook.SheetNames.find((name) => name === TARGET_SHEET_NAME) ||
    workbook.SheetNames.find((name) => name.trim().toUpperCase() === targetUpper);

  if (!matchedSheetName) {
    const available = workbook.SheetNames.join(', ');
    throw new Error(`Không tìm thấy sheet "${TARGET_SHEET_NAME}" trong file Excel. Các sheet hiện có: ${available}`);
  }

  const worksheet = workbook.Sheets[matchedSheetName];
  const rawMatrix = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, defval: '' });

  const parsedRows = [];
  for (let rIdx = 0; rIdx < rawMatrix.length; rIdx++) {
    const rowArr = rawMatrix[rIdx];
    if (!Array.isArray(rowArr)) continue;
    const cells = {};
    for (let cIdx = 0; cIdx < rowArr.length; cIdx++) {
      const trimmed = String(rowArr[cIdx] ?? '').trim();
      if (trimmed !== '') {
        cells[cIdx] = trimmed;
      }
    }
    if (Object.keys(cells).length > 0) {
      parsedRows.push({ rowNumber: rIdx + 1, cells });
    }
  }

  if (parsedRows.length === 0) {
    throw new Error(`Sheet "${matchedSheetName}" không có dữ liệu.`);
  }

  const headerSpecByNorm = new Map();
  for (const spec of KCS_MIX_ALL_HEADER_SPECS) {
    headerSpecByNorm.set(spec.normalized, spec);
    for (const alias of spec.aliases || []) {
      headerSpecByNorm.set(alias, spec);
    }
  }

  let bestHeaderIdx = -1;
  let bestHeaderMapping = null;
  let bestMatchCount = 0;

  const maxHeaderScan = Math.min(parsedRows.length, 30);
  for (let i = 0; i < maxHeaderScan; i++) {
    const row = parsedRows[i];
    const headerMapping = {};
    let matchCount = 0;

    for (const [colIdxStr, cellVal] of Object.entries(row.cells)) {
      const norm = normalizeHeaderName(cellVal);
      const spec = headerSpecByNorm.get(norm);
      if (spec && headerMapping[spec.normalized] === undefined) {
        headerMapping[spec.normalized] = parseInt(colIdxStr, 10);
        matchCount += 1;
      }
    }

    if (matchCount > bestMatchCount) {
      bestMatchCount = matchCount;
      bestHeaderIdx = i;
      bestHeaderMapping = headerMapping;
      if (matchCount === KCS_MIX_ALL_HEADER_SPECS.length) {
        break;
      }
    }
  }

  if (!bestHeaderMapping || bestMatchCount === 0) {
    const expected = KCS_MIX_COLUMN_MAP.map((c) => c.header).join(', ');
    throw new Error(`Không tìm thấy các cột (${expected}) trong sheet "${matchedSheetName}".`);
  }

  const headerRow = parsedRows[bestHeaderIdx];
  const matchedColIndices = new Set(Object.values(bestHeaderMapping));
  const matchedColumns = KCS_MIX_ALL_HEADER_SPECS
    .filter((c) => bestHeaderMapping[c.normalized] !== undefined)
    .map((c) => c.header);
  const missingColumns = KCS_MIX_COLUMN_MAP
    .filter((c) => bestHeaderMapping[c.normalized] === undefined)
    .map((c) => c.header);

  const contextColCandidates = Object.keys(headerRow.cells)
    .map((k) => parseInt(k, 10))
    .filter((idx) => !matchedColIndices.has(idx))
    .sort((a, b) => a - b);

  const dataRows = [];
  for (let i = bestHeaderIdx + 1; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    const values = {};
    const rawByHeader = {};
    let hasAnyValue = false;

    for (const spec of KCS_MIX_ALL_HEADER_SPECS) {
      const colIdx = bestHeaderMapping[spec.normalized];
      if (colIdx !== undefined && row.cells[colIdx] !== undefined) {
        rawByHeader[spec.normalized] = row.cells[colIdx];
        hasAnyValue = true;
      }
    }

    for (const col of KCS_MIX_COLUMN_MAP) {
      if (rawByHeader[col.normalized] !== undefined) {
        values[col.fieldKey] = rawByHeader[col.normalized];
      }
    }

    if (!hasAnyValue) continue;

    let contextText = '';
    for (const ctxIdx of contextColCandidates) {
      if (row.cells[ctxIdx]) {
        contextText = row.cells[ctxIdx];
        break;
      }
    }

    const fallbackContext = [
      rawByHeader['số phiếu lm'],
      rawByHeader['tên kit'],
      rawByHeader['số lô']
    ].filter(Boolean).join(' - ');

    const previewParts = [];
    if (values.cd_test1_fam_ket_qua !== undefined) previewParts.push(`Fam1+: ${values.cd_test1_fam_ket_qua}`);
    if (values.cd_test1_hex_ket_qua !== undefined) previewParts.push(`Hex1+: ${values.cd_test1_hex_ket_qua}`);
    if (values.cd_test1_rox_ket_qua !== undefined) previewParts.push(`Rox1+: ${values.cd_test1_rox_ket_qua}`);
    if (rawByHeader['cy5 1+'] !== undefined) previewParts.push(`Cy51+: ${rawByHeader['cy5 1+']}`);
    if (values.ca_test1_fam_ket_qua !== undefined) previewParts.push(`Fam1-: ${values.ca_test1_fam_ket_qua}`);
    if (values.ca_test1_hex_ket_qua !== undefined) previewParts.push(`Hex1-: ${values.ca_test1_hex_ket_qua}`);
    if (values.ca_test1_rox_ket_qua !== undefined) previewParts.push(`Rox1-: ${values.ca_test1_rox_ket_qua}`);

    const kitName = typeof rawByHeader['tên kit'] === 'string' ? rawByHeader['tên kit'].trim() : '';
    const displayCtx = contextText || fallbackContext || rawByHeader['ngày'] || '';
    const rowPrefix = kitName || (displayCtx ? `Dòng ${row.rowNumber} (${displayCtx})` : `Dòng ${row.rowNumber}`);
    const label = previewParts.length > 0 ? `${rowPrefix} — ${previewParts.join(', ')}` : rowPrefix;

    dataRows.push({
      rowNumber: row.rowNumber,
      label,
      values,
      rawByHeader
    });
  }

  if (dataRows.length === 0) {
    throw new Error(`Sheet "${matchedSheetName}" không có dòng dữ liệu nào bên dưới hàng tiêu đề (dòng ${headerRow.rowNumber}).`);
  }

  return {
    sheetName: matchedSheetName,
    headerRowNumber: headerRow.rowNumber,
    matchedColumns,
    missingColumns,
    rows: dataRows
  };
}

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function saveSharedKcsMixData(payload, storage) {
  const target = resolveStorage(storage);
  if (!target || !payload || !Array.isArray(payload.rows)) return false;
  try {
    const serialized = JSON.stringify({
      fileName: payload.fileName || '',
      sheetName: payload.sheetName || TARGET_SHEET_NAME,
      headerRowNumber: payload.headerRowNumber || 1,
      matchedColumns: Array.isArray(payload.matchedColumns) ? payload.matchedColumns : [],
      missingColumns: Array.isArray(payload.missingColumns) ? payload.missingColumns : [],
      rows: payload.rows,
      uploadedAt: payload.uploadedAt || new Date().toISOString()
    });
    target.setItem(SHARED_EXCEL_STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

function normalizeKcsMixRowLabel(row) {
  if (!row || typeof row !== 'object') return '';
  const kitName = typeof row.rawByHeader?.['tên kit'] === 'string' ? row.rawByHeader['tên kit'].trim() : '';
  const currentLabel = typeof row.label === 'string' ? row.label : '';
  if (!kitName) return currentLabel;
  const sepIdx = currentLabel.indexOf(' — ');
  return sepIdx !== -1 ? `${kitName}${currentLabel.slice(sepIdx)}` : kitName;
}

function loadSharedKcsMixData(storage) {
  const target = resolveStorage(storage);
  if (!target) return null;
  try {
    const raw = target.getItem(SHARED_EXCEL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rows) || parsed.rows.length === 0) {
      return null;
    }
    return {
      ...parsed,
      rows: parsed.rows.map((row) => ({
        ...row,
        label: normalizeKcsMixRowLabel(row)
      }))
    };
  } catch {
    return null;
  }
}

function clearSharedKcsMixData(storage) {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    target.removeItem(SHARED_EXCEL_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function extractKcsMixValuesForKeys(row, supportedKeys, templateCode = null) {
  if (!row || typeof row !== 'object') return {};
  const keySet =
    supportedKeys instanceof Set
      ? supportedKeys
      : Array.isArray(supportedKeys)
        ? new Set(supportedKeys)
        : null;

  const rawByHeader = row.rawByHeader && typeof row.rawByHeader === 'object' ? row.rawByHeader : null;
  const baseValues = row.values && typeof row.values === 'object' ? row.values : {};
  const candidates = {};

  if (rawByHeader) {
    const columnSpecs =
      templateCode === 'FQC-005-V2-ASFV' ||
      templateCode === 'FQC-005-STR-GRB-1' ||
      templateCode === 'FQC-005-STR-GRB-2'
        ? [
            ...KCS_MIX_GENERAL_COLUMNS,
            ...KCS_MIX_FQC005_V2_ASFV_POSITIVE_COLUMNS,
            ...KCS_MIX_FQC005_V2_ASFV_NEGATIVE_COLUMNS
          ]
        : templateCode === 'FQC-013-01'
          ? [
              ...KCS_MIX_GENERAL_COLUMNS,
              ...KCS_MIX_FQC013_01_POSITIVE_COLUMNS,
              ...KCS_MIX_FQC013_01_NEGATIVE_COLUMNS
            ]
          : templateCode === 'FQC-005-02-14STD'
            ? [
                ...KCS_MIX_GENERAL_COLUMNS,
                ...KCS_MIX_FQC005_02_14STD_POSITIVE_COLUMNS,
                ...KCS_MIX_FQC005_02_14STD_NEGATIVE_COLUMNS
              ]
            : templateCode === 'FQC-003-02'
              ? [
                  ...KCS_MIX_GENERAL_COLUMNS,
                  ...KCS_MIX_FQC003_02_POSITIVE_COLUMNS,
                  ...KCS_MIX_FQC003_02_NEGATIVE_COLUMNS
                ]
              : templateCode === 'FQC-004-02'
                ? [
                    ...KCS_MIX_GENERAL_COLUMNS,
                    ...KCS_MIX_FQC004_02_POSITIVE_COLUMNS,
                    ...KCS_MIX_FQC004_02_NEGATIVE_COLUMNS
                  ]
                : templateCode === 'FQC-005-02'
                  ? [
                      ...KCS_MIX_GENERAL_COLUMNS,
                      ...KCS_MIX_FQC005_02_POSITIVE_COLUMNS,
                      ...KCS_MIX_FQC005_02_NEGATIVE_COLUMNS
                    ]
                  : [
                ...KCS_MIX_GENERAL_COLUMNS,
                ...KCS_MIX_POSITIVE_COLUMNS,
                ...KCS_MIX_NEGATIVE_COLUMNS,
                ...KCS_MIX_FQC012_POSITIVE_COLUMNS,
                ...KCS_MIX_FQC012_NEGATIVE_COLUMNS
              ];

    for (const col of columnSpecs) {
      if (col.fixedValue !== undefined) {
        candidates[col.fieldKey] = col.fixedValue;
      } else if (col.normalized && rawByHeader[col.normalized] !== undefined) {
        candidates[col.fieldKey] = rawByHeader[col.normalized];
      }
    }

    if (candidates.phieu_lay_mau === undefined && candidates.so_phieu) {
      candidates.phieu_lay_mau = String(candidates.so_phieu).replace(/\/PQCCP[A-Z0-9]*$/i, '').trim();
    }
  } else {
    Object.assign(candidates, baseValues);
  }

  if (!keySet || keySet.size === 0) {
    return candidates;
  }

  const filtered = {};
  for (const [k, v] of Object.entries(candidates)) {
    if (keySet.has(k) && v !== undefined) {
      filtered[k] = v;
    }
  }
  return filtered;
}

module.exports = {
  TARGET_SHEET_NAME,
  MAX_EXCEL_FILE_BYTES,
  SUPPORTED_EXCEL_EXTENSIONS,
  SHARED_EXCEL_STORAGE_KEY,
  KCS_MIX_POSITIVE_COLUMNS,
  KCS_MIX_NEGATIVE_COLUMNS,
  KCS_MIX_GENERAL_COLUMNS,
  KCS_MIX_FQC012_POSITIVE_COLUMNS,
  KCS_MIX_FQC012_NEGATIVE_COLUMNS,
  KCS_MIX_FQC005_V2_ASFV_POSITIVE_COLUMNS,
  KCS_MIX_FQC005_V2_ASFV_NEGATIVE_COLUMNS,
  KCS_MIX_FQC013_01_POSITIVE_COLUMNS,
  KCS_MIX_FQC013_01_NEGATIVE_COLUMNS,
  KCS_MIX_FQC005_02_14STD_POSITIVE_COLUMNS,
  KCS_MIX_FQC005_02_14STD_NEGATIVE_COLUMNS,
  KCS_MIX_FQC003_02_POSITIVE_COLUMNS,
  KCS_MIX_FQC003_02_NEGATIVE_COLUMNS,
  KCS_MIX_FQC004_02_POSITIVE_COLUMNS,
  KCS_MIX_FQC004_02_NEGATIVE_COLUMNS,
  KCS_MIX_FQC005_02_POSITIVE_COLUMNS,
  KCS_MIX_FQC005_02_NEGATIVE_COLUMNS,
  KCS_MIX_ALL_HEADER_SPECS,
  KCS_MIX_COLUMN_MAP,
  isSupportedExcelFileName,
  parseKcsMixExcel,
  extractKcsMixValuesForKeys,
  saveSharedKcsMixData,
  loadSharedKcsMixData,
  clearSharedKcsMixData
};
