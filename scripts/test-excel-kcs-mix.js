/**
 * Unit & regression tests for KCS MIX Excel import across all Excel formats
 * and all Regular FQC templates.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const {
  parseKcsMixExcel,
  extractKcsMixValuesForKeys,
  isSupportedExcelFileName,
  SUPPORTED_EXCEL_EXTENSIONS,
  MAX_EXCEL_FILE_BYTES,
  SHARED_EXCEL_STORAGE_KEY,
  saveSharedKcsMixData,
  loadSharedKcsMixData,
  clearSharedKcsMixData
} = require('../lib/excel-kcs-mix');

const root = path.resolve(__dirname, '..');
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}\n  ${err.message}`);
    failed++;
  }
}

function buildWorkbookBuffer(sheets, bookType = 'xlsx') {
  const wb = XLSX.utils.book_new();
  for (const { name, rows } of sheets) {
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  }
  return XLSX.write(wb, { type: 'buffer', bookType });
}

for (const bookType of ['xlsx', 'xlsm', 'xlsb', 'xls', 'ods']) {
  test(`Parses KCS MIX sheet in .${bookType} format (Positive + Negative Control)`, () => {
    const buf = buildWorkbookBuffer(
      [
        { name: 'Summary', rows: [['Other']] },
        {
          name: 'KCS MIX',
          rows: [
            ['Lô SP', 'Fam 1+', 'Hex 1+', 'Rox 1+', 'Fam 2+', 'Hex 2+', 'Fam 3+', 'Hex 3+', 'Fam 1-', 'Hex 1-', 'Rox 1-', 'Fam 2-', 'Hex 2-', 'Rox 2-'],
            ['LOT-001', 25.41, 26.12, 25.95, 25.88, 26.45, 26.02, 'No', 'No', 26.85, 'No', 'No', 27.1, 'No'],
            ['LOT-002', 24.9, 27.01, 25.5, 25.1, 27.15, 25.3, 27.2, 'No', 26.5, 'No', 'No', 26.9, 'No']
          ]
        }
      ],
      bookType
    );

    const result = parseKcsMixExcel(buf);
    assert.strictEqual(result.sheetName, 'KCS MIX');
    assert.strictEqual(result.missingColumns.length, 0);
    assert.strictEqual(result.rows.length, 2);

    assert.strictEqual(result.rows[0].values.cd_test1_fam_ket_qua, '25.41');
    assert.strictEqual(result.rows[0].values.cd_test1_rox_ket_qua, '25.95');
    assert.strictEqual(result.rows[0].values.cd_test3_hex_ket_qua, 'No');
    assert.strictEqual(result.rows[0].values.ca_test1_fam_ket_qua, 'No');
    assert.strictEqual(result.rows[0].values.ca_test1_hex_ket_qua, '26.85');
    assert.strictEqual(result.rows[0].values.ca_test1_rox_ket_qua, 'No');
    assert.strictEqual(result.rows[0].values.ca_test2_fam_ket_qua, 'No');
    assert.strictEqual(result.rows[0].values.ca_test2_rox_ket_qua, 'No');
    assert(result.rows[0].label.includes('LOT-001'), 'Combobox label should include LOT-001');
  });
}

test('Matches headers with extra whitespace/case and sparse columns', () => {
  const buf = buildWorkbookBuffer([
    {
      name: ' kcs mix ',
      rows: [
        [],
        [null, null, '  FAM  1+ ', 'hex 1+', null, null, 'Fam 3+', 'HEX 3+'],
        [],
        [null, null, 25.1, null, null, null, null, 26.9]
      ]
    }
  ]);

  const result = parseKcsMixExcel(buf);
  assert.strictEqual(result.rows.length, 1);
  assert.deepStrictEqual(result.rows[0].values, {
    cd_test1_fam_ket_qua: '25.1',
    cd_test3_hex_ket_qua: '26.9'
  });
  assert.deepStrictEqual(result.missingColumns, ['Rox 1+', 'Fam 2+', 'Hex 2+', 'Fam 1-', 'Hex 1-', 'Rox 1-', 'Fam 2-', 'Hex 2-', 'Rox 2-']);
});

test('Parses Negative Control columns (Fam 1-, Hex 1-, Rox 1-, Fam 2-, Hex 2-, Rox 2-) in KCS MIX', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        ['Mẫu', 'Fam 1-', 'Hex 1-', 'Rox 1-', 'Fam 2-', 'Hex 2-', 'Rox 2-'],
        ['NEG-01', 'No', 26.85, 'No', 'No', 27.1, 'No']
      ]
    }
  ]);

  const result = parseKcsMixExcel(buf);
  assert.strictEqual(result.rows.length, 1);
  assert.strictEqual(result.rows[0].values.ca_test1_fam_ket_qua, 'No');
  assert.strictEqual(result.rows[0].values.ca_test1_hex_ket_qua, '26.85');
  assert.strictEqual(result.rows[0].values.ca_test1_rox_ket_qua, 'No');
  assert.strictEqual(result.rows[0].values.ca_test2_fam_ket_qua, 'No');
  assert.strictEqual(result.rows[0].values.ca_test2_hex_ket_qua, '27.1');
  assert.strictEqual(result.rows[0].values.ca_test2_rox_ket_qua, 'No');
  assert(result.rows[0].label.includes('NEG-01'));
  assert(result.rows[0].label.includes('Fam1-: No'));
});

test('Throws clear error when KCS MIX sheet is missing', () => {
  const buf = buildWorkbookBuffer([{ name: 'Sheet1', rows: [[1]] }]);
  assert.throws(() => parseKcsMixExcel(buf), /Không tìm thấy sheet "KCS MIX"/);
});

test('Throws clear error when required columns are missing in KCS MIX', () => {
  const buf = buildWorkbookBuffer([{ name: 'KCS MIX', rows: [['ColA']] }]);
  assert.throws(() => parseKcsMixExcel(buf), /Không tìm thấy các cột/);
});

test('Validates supported Excel extensions and payload size', () => {
  for (const ext of SUPPORTED_EXCEL_EXTENSIONS) {
    assert.strictEqual(isSupportedExcelFileName(`test${ext}`), true, `Should accept ${ext}`);
    assert.strictEqual(isSupportedExcelFileName(`TEST${ext.toUpperCase()}`), true, `Should accept ${ext.toUpperCase()}`);
  }
  assert.strictEqual(isSupportedExcelFileName('test.pdf'), false);
  assert.strictEqual(isSupportedExcelFileName('test.docx'), false);

  const fakeBig = { byteLength: MAX_EXCEL_FILE_BYTES + 1 };
  assert.throws(() => parseKcsMixExcel(fakeBig), /vượt quá giới hạn 10 MB/);
});

test('KcsMixExcelImporter.js is extracted as a shared component and wired into app/fill/page.js', () => {
  const importer = fs.readFileSync(path.join(root, 'components/KcsMixExcelImporter.js'), 'utf8');
  assert(!importer.includes('isRegularTemplate'), 'Shared importer must not restrict to regular templates');
  assert(importer.includes('export function getKcsMixSupport'), 'Must export getKcsMixSupport');
  assert(importer.includes('SUPPORTED_EXCEL_EXTENSIONS'), 'Must accept all supported Excel extensions');
  assert(importer.includes('isSupportedExcelFileName'), 'Must validate via isSupportedExcelFileName');
  assert(importer.includes('parseKcsMixExcel'), 'Must call parseKcsMixExcel');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes('export function getFqcSupportedFieldKeys'), 'FqcTestingForm must export getFqcSupportedFieldKeys');
  assert(!fqcForm.includes('parseKcsMixExcel'), 'FqcTestingForm must not embed Excel parser directly');

  const fillPage = fs.readFileSync(path.join(root, 'app/fill/page.js'), 'utf8');
  assert(fillPage.includes("import KcsMixExcelImporter"), 'Common form must import KcsMixExcelImporter');
  assert(fillPage.includes('<KcsMixExcelImporter'), 'Common form must render KcsMixExcelImporter');
  assert(fillPage.includes('getFqcSupportedFieldKeys'), 'Common form must pass FQC supported field keys when applicable');
});

test('Shared KCS MIX storage helpers save, load, and clear parsed Excel data', () => {
  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k)
  };

  assert.strictEqual(loadSharedKcsMixData(mockStorage), null);

  const saved = saveSharedKcsMixData(
    {
      fileName: 'kcs-sample.xlsx',
      sheetName: 'KCS MIX',
      matchedColumns: ['Fam 1+', 'Hex 1+'],
      rows: [{ rowNumber: 2, label: 'Dòng 2 — Fam1+: 25.4', values: { cd_test1_fam_ket_qua: '25.4' } }]
    },
    mockStorage
  );
  assert.strictEqual(saved, true);
  assert(store.has(SHARED_EXCEL_STORAGE_KEY), 'Must store under SHARED_EXCEL_STORAGE_KEY');

  const loaded = loadSharedKcsMixData(mockStorage);
  assert(loaded, 'Must load saved shared Excel data');
  assert.strictEqual(loaded.fileName, 'kcs-sample.xlsx');
  assert.strictEqual(loaded.rows.length, 1);
  assert.strictEqual(loaded.rows[0].values.cd_test1_fam_ket_qua, '25.4');

  assert.strictEqual(clearSharedKcsMixData(mockStorage), true);
  assert.strictEqual(loadSharedKcsMixData(mockStorage), null);
});

test('MODULE BIỂU MẪU exposes /templates/excel and KcsMixExcelImporter reads shared Excel data', () => {
  const excelPage = fs.readFileSync(path.join(root, 'app/templates/excel/page.js'), 'utf8');
  assert(excelPage.includes('parseKcsMixExcel'), 'Excel module page must parse Excel');
  assert(excelPage.includes('saveSharedKcsMixData'), 'Excel module page must save shared data');

  const sidebar = fs.readFileSync(path.join(root, 'components/Sidebar.js'), 'utf8');
  assert(sidebar.includes('/templates/excel'), 'Sidebar MODULE BIỂU MẪU must link to /templates/excel');

  const templateList = fs.readFileSync(path.join(root, 'components/TemplateList.js'), 'utf8');
  assert(templateList.includes('/templates/excel'), 'TemplateList must link to /templates/excel');

  const importer = fs.readFileSync(path.join(root, 'components/KcsMixExcelImporter.js'), 'utf8');
  assert(importer.includes('loadSharedKcsMixData'), 'Importer must load shared Excel data for each template');
  assert(importer.includes('saveSharedKcsMixData'), 'Importer must update shared Excel data on upload');
});

test('Maps general info and Mix 1/Mix 2 Positive & Negative Control for FQC-012-01 (7RP)', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Rox 1+', 'Cy5 1+', 'Hex 1+',
          'Fam 2+', 'Hex 2+', 'Rox 2+', 'Cy5 2+',
          'Fam 1-', 'Rox 1-', 'Hex 1-',
          'Fam 2-', 'Rox 2-', 'Cy5 2-',
          'Fam 5-', 'Rox 4-', 'Cy5 5-', 'Hex 2-',
          'Fam 6-', 'Hex 3-', 'Rox 5-', 'Cy5 6-'
        ],
        [
          '071026-02/PQCCPVA', 'Firepower iMB7RP rPCR Kit', 'DTJSC-HD.48H-7RPAR1', '06/10/26', '02061026', '051027', '500 Test', '3 Test', '07/10/26',
          '23.41', '24.97', '24.09', 'No',
          '22.01', '21.99', '22.99', '21.01',
          'No', 'No', '23.32',
          'No', 'No', 'No',
          'No', 'No', 'No', '23.20',
          'No', 'No', 'No', 'No'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  assert.strictEqual(parsed.rows.length, 1);

  const fqc012Keys = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_m1_fam_ket_qua', 'cd_test1_m1_rox_ket_qua', 'cd_test1_m1_cy5_ket_qua', 'cd_test1_m1_hex_ket_qua',
    'cd_test1_m2_fam_ket_qua', 'cd_test1_m2_hex_ket_qua', 'cd_test1_m2_rox_ket_qua', 'cd_test1_m2_cy5_ket_qua',
    'ca_test1_m1_fam_ket_qua', 'ca_test1_m1_rox_ket_qua', 'ca_test1_m1_cy5_ket_qua', 'ca_test1_m1_hex_ket_qua',
    'ca_test1_m2_fam_ket_qua', 'ca_test1_m2_hex_ket_qua', 'ca_test1_m2_rox_ket_qua', 'ca_test1_m2_cy5_ket_qua',
    'ca_test2_m1_fam_ket_qua', 'ca_test2_m1_rox_ket_qua', 'ca_test2_m1_cy5_ket_qua', 'ca_test2_m1_hex_ket_qua',
    'ca_test2_m2_fam_ket_qua', 'ca_test2_m2_hex_ket_qua', 'ca_test2_m2_rox_ket_qua', 'ca_test2_m2_cy5_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], fqc012Keys);
  assert.strictEqual(mapped.so_phieu, '071026-02/PQCCPVA');
  assert.strictEqual(mapped.ten_san_pham, 'Firepower iMB7RP rPCR Kit');
  assert.strictEqual(mapped.ma_code, 'DTJSC-HD.48H-7RPAR1');
  assert.strictEqual(mapped.ngay_san_xuat, '06/10/26');
  assert.strictEqual(mapped.so_lot, '02061026');
  assert.strictEqual(mapped.han_su_dung, '051027');
  assert.strictEqual(mapped.so_luong_san_xuat, '500 Test');
  assert.strictEqual(mapped.so_luong_mau_lay, '3 Test');
  assert.strictEqual(mapped.phieu_lay_mau, '071026-02');
  assert.strictEqual(mapped.ngay_lay_mau, '07/10/26');

  assert.strictEqual(mapped.cd_test1_m1_fam_ket_qua, '23.41');
  assert.strictEqual(mapped.cd_test1_m1_rox_ket_qua, '24.97');
  assert.strictEqual(mapped.cd_test1_m1_cy5_ket_qua, '24.09');
  assert.strictEqual(mapped.cd_test1_m1_hex_ket_qua, 'No');
  assert.strictEqual(mapped.cd_test1_m2_fam_ket_qua, '22.01');
  assert.strictEqual(mapped.cd_test1_m2_hex_ket_qua, '21.99');
  assert.strictEqual(mapped.cd_test1_m2_rox_ket_qua, '22.99');
  assert.strictEqual(mapped.cd_test1_m2_cy5_ket_qua, '21.01');

  assert.strictEqual(mapped.ca_test1_m1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m1_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m1_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m1_hex_ket_qua, '23.32');
  assert.strictEqual(mapped.ca_test1_m2_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m2_hex_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m2_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m2_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m1_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m1_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m1_hex_ket_qua, '23.20');
  assert.strictEqual(mapped.ca_test2_m2_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m2_hex_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m2_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m2_cy5_ket_qua, 'No');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("if (templateCode === 'FQC-012-01'"), 'FqcTestingForm must support FQC-012-01');
});

test('Maps general info and Fam/Hex Positive & Negative Control for FQC-005-V2-ASFV', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Hex 1+', 'Fam 2+', 'Hex 2+', 'Fam 3+', 'Hex 3+',
          'Fam 1-', 'Hex 1-', 'Fam 2-', 'Fam 5-', 'Hex 2-'
        ],
        [
          '041126-02/PQCCPVA', 'LightPower iVAASFV rPCR Kit', 'VA.A42-003D', '03/11/26', '02031126', '021127', '2600 Test', '5 Test', '04/11/26',
          '25.35', '26.88', '25.10', '99.99', '24.78', '27.73',
          'No', '26.55', '88.88', 'No', '26.47'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  assert.strictEqual(parsed.rows.length, 1);

  const asfvKeys = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_fam_ket_qua', 'cd_test1_hex_ket_qua',
    'cd_test2_fam_ket_qua', 'cd_test2_hex_ket_qua',
    'cd_test3_fam_ket_qua', 'cd_test3_hex_ket_qua',
    'ca_test1_fam_ket_qua', 'ca_test1_hex_ket_qua',
    'ca_test2_fam_ket_qua', 'ca_test2_hex_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], asfvKeys, 'FQC-005-V2-ASFV');
  assert.strictEqual(mapped.so_phieu, '041126-02/PQCCPVA');
  assert.strictEqual(mapped.ten_san_pham, 'LightPower iVAASFV rPCR Kit');
  assert.strictEqual(mapped.ma_code, 'VA.A42-003D');
  assert.strictEqual(mapped.ngay_san_xuat, '03/11/26');
  assert.strictEqual(mapped.so_lot, '02031126');
  assert.strictEqual(mapped.han_su_dung, '021127');
  assert.strictEqual(mapped.so_luong_san_xuat, '2600 Test');
  assert.strictEqual(mapped.so_luong_mau_lay, '5 Test');
  assert.strictEqual(mapped.phieu_lay_mau, '041126-02');
  assert.strictEqual(mapped.ngay_lay_mau, '04/11/26');

  assert.strictEqual(mapped.cd_test1_fam_ket_qua, '25.35');
  assert.strictEqual(mapped.cd_test1_hex_ket_qua, '26.88');
  assert.strictEqual(mapped.cd_test2_fam_ket_qua, '25.10');
  assert.strictEqual(mapped.cd_test2_hex_ket_qua, '27.73'); // Hex 3+
  assert.strictEqual(mapped.cd_test3_fam_ket_qua, '24.78');
  assert.strictEqual(mapped.cd_test3_hex_ket_qua, '27.73'); // Hex 3+

  assert.strictEqual(mapped.ca_test1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_hex_ket_qua, '26.55');
  assert.strictEqual(mapped.ca_test2_fam_ket_qua, 'No'); // Fam 5- (not Fam 2- = 88.88)
  assert.strictEqual(mapped.ca_test2_hex_ket_qua, '26.47');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("templateCode === 'FQC-005-V2-ASFV'"), 'FqcTestingForm must include general keys for FQC-005-V2-ASFV');

  const fillPage = fs.readFileSync(path.join(root, 'app/fill/page.js'), 'utf8');
  assert(fillPage.includes('templateCode={currentTemplate.code}'), 'Fill page must pass templateCode to KcsMixExcelImporter');
});

test('Maps general info and Fam/Rox/Hex Positive & Negative Control for FQC-013-01 (WSSV-MBV)', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Rox 1+', 'Hex 1+',
          'Fam 1-', 'Rox 1-', 'Hex 1-',
          'Fam 2-', 'Rox 2-', 'Fam 5-', 'Rox 4-', 'Hex 2-'
        ],
        [
          '180926-08/PQCCPDT', 'Firepower iMBWSSV-MBV rPCR Kit', 'DTJSC.A12-007D', '18/09/26', '08180926', '170927', '150 Test', '5 Test', '18/09/26',
          '26.92', '25.99', 'No',
          'No', 'No', '22.01',
          '88.88', '77.77', 'No', 'No', '21.78'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  assert.strictEqual(parsed.rows.length, 1);

  const fqc013Keys = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_fam_ket_qua', 'cd_test1_rox_ket_qua', 'cd_test1_hex_ket_qua',
    'ca_test1_fam_ket_qua', 'ca_test1_rox_ket_qua', 'ca_test1_hex_ket_qua',
    'ca_test2_fam_ket_qua', 'ca_test2_rox_ket_qua', 'ca_test2_hex_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], fqc013Keys, 'FQC-013-01');
  assert.strictEqual(mapped.so_phieu, '180926-08/PQCCPDT');
  assert.strictEqual(mapped.ten_san_pham, 'Firepower iMBWSSV-MBV rPCR Kit');
  assert.strictEqual(mapped.ma_code, 'DTJSC.A12-007D');
  assert.strictEqual(mapped.ngay_san_xuat, '18/09/26');
  assert.strictEqual(mapped.so_lot, '08180926');
  assert.strictEqual(mapped.han_su_dung, '170927');
  assert.strictEqual(mapped.so_luong_san_xuat, '150 Test');
  assert.strictEqual(mapped.so_luong_mau_lay, '5 Test');
  assert.strictEqual(mapped.phieu_lay_mau, '180926-08');
  assert.strictEqual(mapped.ngay_lay_mau, '18/09/26');

  assert.strictEqual(mapped.cd_test1_fam_ket_qua, '26.92');
  assert.strictEqual(mapped.cd_test1_rox_ket_qua, '25.99');
  assert.strictEqual(mapped.cd_test1_hex_ket_qua, 'No');

  assert.strictEqual(mapped.ca_test1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_hex_ket_qua, '22.01');
  assert.strictEqual(mapped.ca_test2_fam_ket_qua, 'No'); // Fam 5- (not Fam 2- = 88.88)
  assert.strictEqual(mapped.ca_test2_rox_ket_qua, 'No'); // Rox 4- (not Rox 2- = 77.77)
  assert.strictEqual(mapped.ca_test2_hex_ket_qua, '21.78');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("templateCode === 'FQC-013-01'"), 'FqcTestingForm must include general keys for FQC-013-01');

  const importer = fs.readFileSync(path.join(root, 'components/KcsMixExcelImporter.js'), 'utf8');
  assert(importer.includes("templateCode === 'FQC-013-01'"), 'KcsMixExcelImporter must handle FQC-013-01');
});

test('Maps general info and Mix 1..4 Positive & Negative Control for FQC-005-02-14STD', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Cy3 1+', 'Cy5 1+',
          'Fam 2+', 'Hex 2+', 'Rox 2+', 'Cy5 2+',
          'Fam 3+', 'Rox 3+', 'Cy3 3+', 'Cy5 3+',
          'Fam 4+', 'Rox 4+', 'Cy3 4+', 'Cy5 4+',
          'Fam 1-', 'Cy3 1-', 'Cy5 1-',
          'Fam 2-', 'Hex 2-', 'Rox 2-', 'Cy5 2-',
          'Fam 3-', 'Rox 3-', 'Cy3 3-', 'Cy5 3-',
          'Fam 4-', 'Rox 4-', 'Cy3 4-', 'Cy5 4-',
          'Fam 5-', 'Cy5 5-',
          'Fam 6-', 'Rox 5-', 'Cy5 6-',
          'Fam 7', 'Cy3 5-', 'Cy5 7-',
          'Fam 8-', 'Rox 6-', 'Cy3 6-', 'Cy5 8-'
        ],
        [
          '091026-03/PQCCPVA', 'Firepower iMB14STD rPCR Kit', 'DTJSC-HD.48H-14SAR1', '08/10/26', '03081026', '071027', '1500 Test', '3 Test', '09/10/26',
          '29.76', '22.83', 'No',
          '25.03', '26.99', '27.48', '22.52',
          '26.47', '24.90', '21.73', '24.53',
          '26.67', '30.40', '23.36', '25.38',
          'No', 'No', '27.11',
          'No', 'No', 'No', 'No',
          'No', 'No', 'No', 'No',
          'No', 'No', 'No', 'No',
          'No', '27.34',
          'No', 'No', 'No',
          'No', 'No', 'No',
          'No', 'No', 'No', 'No'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  assert.strictEqual(parsed.rows.length, 1);

  const keys14Std = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_m1_fam_ket_qua', 'cd_test1_m1_cy3_ket_qua', 'cd_test1_m1_cy5_ket_qua',
    'cd_test1_m2_fam_ket_qua', 'cd_test1_m2_hex_ket_qua', 'cd_test1_m2_rox_ket_qua', 'cd_test1_m2_cy5_ket_qua',
    'cd_test1_m3_fam_ket_qua', 'cd_test1_m3_rox_ket_qua', 'cd_test1_m3_cy3_ket_qua', 'cd_test1_m3_cy5_ket_qua',
    'cd_test1_m4_fam_ket_qua', 'cd_test1_m4_rox_ket_qua', 'cd_test1_m4_cy3_ket_qua', 'cd_test1_m4_cy5_ket_qua',
    'ca_test1_m1_fam_ket_qua', 'ca_test1_m1_cy3_ket_qua', 'ca_test1_m1_cy5_ket_qua',
    'ca_test1_m2_fam_ket_qua', 'ca_test1_m2_hex_ket_qua', 'ca_test1_m2_rox_ket_qua', 'ca_test1_m2_cy5_ket_qua',
    'ca_test1_m3_fam_ket_qua', 'ca_test1_m3_rox_ket_qua', 'ca_test1_m3_cy3_ket_qua', 'ca_test1_m3_cy5_ket_qua',
    'ca_test1_m4_fam_ket_qua', 'ca_test1_m4_rox_ket_qua', 'ca_test1_m4_cy3_ket_qua', 'ca_test1_m4_cy5_ket_qua',
    'ca_test2_m1_fam_ket_qua', 'ca_test2_m1_cy3_ket_qua', 'ca_test2_m1_cy5_ket_qua',
    'ca_test2_m2_fam_ket_qua', 'ca_test2_m2_hex_ket_qua', 'ca_test2_m2_rox_ket_qua', 'ca_test2_m2_cy5_ket_qua',
    'ca_test2_m3_fam_ket_qua', 'ca_test2_m3_rox_ket_qua', 'ca_test2_m3_cy3_ket_qua', 'ca_test2_m3_cy5_ket_qua',
    'ca_test2_m4_fam_ket_qua', 'ca_test2_m4_rox_ket_qua', 'ca_test2_m4_cy3_ket_qua', 'ca_test2_m4_cy5_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], keys14Std, 'FQC-005-02-14STD');
  assert.strictEqual(mapped.so_phieu, '091026-03/PQCCPVA');
  assert.strictEqual(mapped.ten_san_pham, 'Firepower iMB14STD rPCR Kit');
  assert.strictEqual(mapped.ma_code, 'DTJSC-HD.48H-14SAR1');
  assert.strictEqual(mapped.ngay_san_xuat, '08/10/26');
  assert.strictEqual(mapped.so_lot, '03081026');
  assert.strictEqual(mapped.han_su_dung, '071027');
  assert.strictEqual(mapped.so_luong_san_xuat, '1500 Test');
  assert.strictEqual(mapped.so_luong_mau_lay, '3 Test');
  assert.strictEqual(mapped.phieu_lay_mau, '091026-03');
  assert.strictEqual(mapped.ngay_lay_mau, '09/10/26');

  assert.strictEqual(mapped.cd_test1_m1_fam_ket_qua, '29.76');
  assert.strictEqual(mapped.cd_test1_m1_cy3_ket_qua, '22.83');
  assert.strictEqual(mapped.cd_test1_m1_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.cd_test1_m2_fam_ket_qua, '25.03');
  assert.strictEqual(mapped.cd_test1_m2_hex_ket_qua, '26.99');
  assert.strictEqual(mapped.cd_test1_m2_rox_ket_qua, '27.48');
  assert.strictEqual(mapped.cd_test1_m2_cy5_ket_qua, '22.52');
  assert.strictEqual(mapped.cd_test1_m3_fam_ket_qua, '26.47');
  assert.strictEqual(mapped.cd_test1_m3_rox_ket_qua, '24.90');
  assert.strictEqual(mapped.cd_test1_m3_cy3_ket_qua, '21.73');
  assert.strictEqual(mapped.cd_test1_m3_cy5_ket_qua, '24.53');
  assert.strictEqual(mapped.cd_test1_m4_fam_ket_qua, '26.67');
  assert.strictEqual(mapped.cd_test1_m4_rox_ket_qua, '30.40');
  assert.strictEqual(mapped.cd_test1_m4_cy3_ket_qua, '23.36');
  assert.strictEqual(mapped.cd_test1_m4_cy5_ket_qua, '25.38');

  assert.strictEqual(mapped.ca_test1_m1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m1_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m1_cy5_ket_qua, '27.11');
  assert.strictEqual(mapped.ca_test1_m2_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m2_hex_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m2_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m2_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m3_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m3_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m3_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m3_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m4_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m4_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m4_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m4_cy5_ket_qua, 'No');

  assert.strictEqual(mapped.ca_test2_m1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m1_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m1_cy5_ket_qua, '27.34');
  assert.strictEqual(mapped.ca_test2_m2_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m2_hex_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m2_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m2_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m3_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m3_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m3_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m3_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m4_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m4_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m4_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m4_cy5_ket_qua, 'No');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("templateCode === 'FQC-005-02-14STD'"), 'FqcTestingForm must include general keys for FQC-005-02-14STD');

  const importer = fs.readFileSync(path.join(root, 'components/KcsMixExcelImporter.js'), 'utf8');
  assert(importer.includes("templateCode === 'FQC-005-02-14STD'"), 'KcsMixExcelImporter must handle FQC-005-02-14STD');
});

test('Maps general info and Fam/Hex Positive (Test 1-3) & Negative (Test 1-2) Control for FQC-002-02', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Hex 1+', 'Rox 1+',
          'Fam 2+', 'Hex 2+',
          'Fam 3+', 'Hex 3+',
          'Fam 1-', 'Hex 1-', 'Rox 1-',
          'Fam 2-', 'Hex 2-', 'Rox 2-'
        ],
        [
          '091026-03/PQCCPDT', 'Bán thành phẩm Test Kit', 'DT-002', '08/10/26', 'LOT261001', '08/10/27', '1000', '10', '09/10/26',
          '25.80', '26.10', '99.99',
          '26.05', '26.40',
          '25.95', '26.20',
          'No', '27.15', 'No',
          'No', '27.30', 'No'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  assert.strictEqual(parsed.rows.length, 1);

  const fqc002Keys = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_fam_ket_qua', 'cd_test1_hex_ket_qua',
    'cd_test2_fam_ket_qua', 'cd_test2_hex_ket_qua',
    'cd_test3_fam_ket_qua', 'cd_test3_hex_ket_qua',
    'ca_test1_fam_ket_qua', 'ca_test1_hex_ket_qua',
    'ca_test2_fam_ket_qua', 'ca_test2_hex_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], fqc002Keys, 'FQC-002-02');
  assert.strictEqual(mapped.so_phieu, '091026-03/PQCCPDT');
  assert.strictEqual(mapped.ten_san_pham, 'Bán thành phẩm Test Kit');
  assert.strictEqual(mapped.ma_code, 'DT-002');
  assert.strictEqual(mapped.ngay_san_xuat, '08/10/26');
  assert.strictEqual(mapped.so_lot, 'LOT261001');
  assert.strictEqual(mapped.han_su_dung, '08/10/27');
  assert.strictEqual(mapped.so_luong_san_xuat, '1000');
  assert.strictEqual(mapped.so_luong_mau_lay, '10');
  assert.strictEqual(mapped.phieu_lay_mau, '091026-03');
  assert.strictEqual(mapped.ngay_lay_mau, '09/10/26');

  assert.strictEqual(mapped.cd_test1_fam_ket_qua, '25.80');
  assert.strictEqual(mapped.cd_test1_hex_ket_qua, '26.10');
  assert.strictEqual(mapped.cd_test2_fam_ket_qua, '26.05');
  assert.strictEqual(mapped.cd_test2_hex_ket_qua, '26.40');
  assert.strictEqual(mapped.cd_test3_fam_ket_qua, '25.95');
  assert.strictEqual(mapped.cd_test3_hex_ket_qua, '26.20');

  assert.strictEqual(mapped.ca_test1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_hex_ket_qua, '27.15');
  assert.strictEqual(mapped.ca_test2_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_hex_ket_qua, '27.30');

  assert.strictEqual(mapped.cd_test1_rox_ket_qua, undefined);
  assert.strictEqual(mapped.ca_test1_rox_ket_qua, undefined);
  assert.strictEqual(mapped.ca_test2_rox_ket_qua, undefined);

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("templateCode === 'FQC-002-02'"), 'FqcTestingForm must include general keys for FQC-002-02');
});

test('Maps general info and Mix A/B/C Positive (Test 1-3) & Negative (Test 1-2) Control for FQC-003-02', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Fam 2+', 'Fam 3+', 'Fam 4+',
          'Fam 1-', 'Fam 2-', 'Fam 3-', 'Fam 5-', 'Fam 6-', 'Fam 7-'
        ],
        [
          '101026-01/PQCCPDT', 'HBV GENOTYPE Mix', 'DT-003', '09/10/26', 'LOT261002', '09/10/27', '500', '5', '10/10/26',
          '25.50', '26.10', '25.80', '26.25',
          'No', 'No', 'No', 'No', 'No', 'No'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  assert.strictEqual(parsed.rows.length, 1);

  const fqc003Keys = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_mixa_fam_ket_qua', 'cd_test1_mixb_fam_ket_qua', 'cd_test1_mixc_fam_ket_qua',
    'cd_test2_mixa_fam_ket_qua', 'cd_test2_mixb_fam_ket_qua', 'cd_test2_mixc_fam_ket_qua',
    'cd_test3_mixa_fam_ket_qua', 'cd_test3_mixb_fam_ket_qua', 'cd_test3_mixc_fam_ket_qua',
    'ca_test1_mixa_fam_ket_qua', 'ca_test1_mixb_fam_ket_qua', 'ca_test1_mixc_fam_ket_qua',
    'ca_test2_mixa_fam_ket_qua', 'ca_test2_mixb_fam_ket_qua', 'ca_test2_mixc_fam_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], fqc003Keys, 'FQC-003-02');
  assert.strictEqual(mapped.so_phieu, '101026-01/PQCCPDT');
  assert.strictEqual(mapped.ten_san_pham, 'HBV GENOTYPE Mix');
  assert.strictEqual(mapped.ma_code, 'DT-003');
  assert.strictEqual(mapped.ngay_san_xuat, '09/10/26');
  assert.strictEqual(mapped.so_lot, 'LOT261002');
  assert.strictEqual(mapped.han_su_dung, '09/10/27');
  assert.strictEqual(mapped.so_luong_san_xuat, '500');
  assert.strictEqual(mapped.so_luong_mau_lay, '5');
  assert.strictEqual(mapped.phieu_lay_mau, '101026-01');
  assert.strictEqual(mapped.ngay_lay_mau, '10/10/26');

  assert.strictEqual(mapped.cd_test1_mixa_fam_ket_qua, '25.50');
  assert.strictEqual(mapped.cd_test1_mixb_fam_ket_qua, '26.10');
  assert.strictEqual(mapped.cd_test1_mixc_fam_ket_qua, '25.80');
  assert.strictEqual(mapped.cd_test2_mixa_fam_ket_qua, '26.25');
  assert.strictEqual(mapped.cd_test2_mixb_fam_ket_qua, '26.25');
  assert.strictEqual(mapped.cd_test2_mixc_fam_ket_qua, '26.25');
  assert.strictEqual(mapped.cd_test3_mixa_fam_ket_qua, '26.25');
  assert.strictEqual(mapped.cd_test3_mixb_fam_ket_qua, '26.25');
  assert.strictEqual(mapped.cd_test3_mixc_fam_ket_qua, '26.25');

  assert.strictEqual(mapped.ca_test1_mixa_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_mixb_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_mixc_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_mixa_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_mixb_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_mixc_fam_ket_qua, 'No');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("templateCode === 'FQC-003-02'"), 'FqcTestingForm must include general keys for FQC-003-02');

  const importer = fs.readFileSync(path.join(root, 'components/KcsMixExcelImporter.js'), 'utf8');
  assert(importer.includes("templateCode === 'FQC-003-02'"), 'KcsMixExcelImporter must handle FQC-003-02');
});

test('Maps general info and Mix 1.6 / Mix 2.3 Positive (Test 1-3) & Negative (Test 1-2) Control for FQC-004-02', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Hex 1+', 'Fam 2+', 'Hex 2+', 'Fam 3+', 'Hex 3+', 'Fam 4+', 'Hex 4+',
          'Fam 1-', 'Hex 1-', 'Fam 2-', 'Hex 2-', 'Fam 5-', 'Hex 3-', 'Fam 6-', 'Hex 4-'
        ],
        [
          '111026-02/PQCCPDT', 'HCV GENOTYPE Mix', 'DT-004', '10/10/26', 'LOT261004', '10/10/27', '800', '8', '11/10/26',
          '25.10', '25.20', '25.30', '25.40', '25.50', '25.60', '25.70', '25.80',
          'No', '26.10', 'No', '26.20', 'No', '26.30', 'No', '26.40'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  assert.strictEqual(parsed.rows.length, 1);

  const fqc004Keys = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_m16_fam_ket_qua', 'cd_test1_m16_hex_ket_qua', 'cd_test1_m23_fam_ket_qua', 'cd_test1_m23_hex_ket_qua',
    'cd_test2_m16_fam_ket_qua', 'cd_test2_m16_hex_ket_qua', 'cd_test2_m23_fam_ket_qua', 'cd_test2_m23_hex_ket_qua',
    'cd_test3_m16_fam_ket_qua', 'cd_test3_m16_hex_ket_qua', 'cd_test3_m23_fam_ket_qua', 'cd_test3_m23_hex_ket_qua',
    'ca_test1_m16_fam_ket_qua', 'ca_test1_m16_hex_ket_qua', 'ca_test1_m23_fam_ket_qua', 'ca_test1_m23_hex_ket_qua',
    'ca_test2_m16_fam_ket_qua', 'ca_test2_m16_hex_ket_qua', 'ca_test2_m23_fam_ket_qua', 'ca_test2_m23_hex_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], fqc004Keys, 'FQC-004-02');
  assert.strictEqual(mapped.so_phieu, '111026-02/PQCCPDT');
  assert.strictEqual(mapped.ten_san_pham, 'HCV GENOTYPE Mix');
  assert.strictEqual(mapped.ma_code, 'DT-004');
  assert.strictEqual(mapped.ngay_san_xuat, '10/10/26');
  assert.strictEqual(mapped.so_lot, 'LOT261004');
  assert.strictEqual(mapped.han_su_dung, '10/10/27');
  assert.strictEqual(mapped.so_luong_san_xuat, '800');
  assert.strictEqual(mapped.so_luong_mau_lay, '8');
  assert.strictEqual(mapped.phieu_lay_mau, '111026-02');
  assert.strictEqual(mapped.ngay_lay_mau, '11/10/26');

  assert.strictEqual(mapped.cd_test1_m16_fam_ket_qua, '25.10');
  assert.strictEqual(mapped.cd_test1_m16_hex_ket_qua, '25.20');
  assert.strictEqual(mapped.cd_test1_m23_fam_ket_qua, '25.30');
  assert.strictEqual(mapped.cd_test1_m23_hex_ket_qua, '25.40');
  assert.strictEqual(mapped.cd_test2_m16_fam_ket_qua, '25.50');
  assert.strictEqual(mapped.cd_test2_m16_hex_ket_qua, '25.60');
  assert.strictEqual(mapped.cd_test2_m23_fam_ket_qua, '25.70');
  assert.strictEqual(mapped.cd_test2_m23_hex_ket_qua, '25.80');
  assert.strictEqual(mapped.cd_test3_m16_fam_ket_qua, '25.70');
  assert.strictEqual(mapped.cd_test3_m16_hex_ket_qua, '25.80');
  assert.strictEqual(mapped.cd_test3_m23_fam_ket_qua, '25.70');
  assert.strictEqual(mapped.cd_test3_m23_hex_ket_qua, '25.80');

  assert.strictEqual(mapped.ca_test1_m16_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m16_hex_ket_qua, '26.10');
  assert.strictEqual(mapped.ca_test1_m23_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_m23_hex_ket_qua, '26.20');
  assert.strictEqual(mapped.ca_test2_m16_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m16_hex_ket_qua, '26.30');
  assert.strictEqual(mapped.ca_test2_m23_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_m23_hex_ket_qua, '26.40');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("templateCode === 'FQC-004-02'"), 'FqcTestingForm must include general keys for FQC-004-02');

  const importer = fs.readFileSync(path.join(root, 'components/KcsMixExcelImporter.js'), 'utf8');
  assert(importer.includes("templateCode === 'FQC-004-02'"), 'KcsMixExcelImporter must handle FQC-004-02');
});

test('Maps general info and Mix 1/1.6 & Mix 2/2.3 Positive (Test 1-3) & Negative (Test 1-2) Control for FQC-005-02', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        [
          'SỐ PHIẾU LM', 'TÊN KIT', 'CODE', 'NGÀY SX', 'SỐ LÔ', 'HẠN SD', 'SL SX', 'SL MẪU LẤY', 'NGÀY LẤY MẪU',
          'Fam 1+', 'Rox 1+', 'Hex 1+', 'Cy3 1+', 'Cy5 1+',
          'Fam 2+', 'Rox 2+', 'Hex 2+', 'Cy3 2+', 'Cy5 2+',
          'Fam 3+', 'Rox 3+', 'Hex 3+', 'Cy3 3+', 'Cy5 3+',
          'Fam 1-', 'Rox 1-', 'Hex 1-', 'Cy3 1-', 'Cy5 1-',
          'Fam 5-', 'Rox 4-', 'Hex 4-', 'Cy3 5-', 'Cy5 6-'
        ],
        [
          '121026-01/PQCCPDT', 'NGN/CHT/GV/TV Mix', 'DT-005', '11/10/26', 'LOT261005', '11/10/27', '1200', '12', '12/10/26',
          '22.10', '22.20', '22.30', '22.40', '22.50',
          '22.11', '22.21', '22.31', '22.41', '22.51',
          '22.12', '22.22', '22.32', '22.42', '22.52',
          'No', 'No', '25.10', 'No', 'No',
          'No', 'No', '25.20', 'No', 'No'
        ]
      ]
    }
  ]);

  const parsed = parseKcsMixExcel(buf);
  const fqc005Keys = [
    'so_phieu', 'ten_san_pham', 'ma_code', 'ngay_san_xuat', 'so_lot', 'han_su_dung',
    'so_luong_san_xuat', 'so_luong_mau_lay', 'phieu_lay_mau', 'ngay_lay_mau',
    'cd_test1_fam_ket_qua', 'cd_test1_rox_ket_qua', 'cd_test1_hex_ket_qua', 'cd_test1_cy3_ket_qua', 'cd_test1_cy5_ket_qua',
    'cd_test2_fam_ket_qua', 'cd_test2_rox_ket_qua', 'cd_test2_hex_ket_qua', 'cd_test2_cy3_ket_qua', 'cd_test2_cy5_ket_qua',
    'cd_test3_fam_ket_qua', 'cd_test3_rox_ket_qua', 'cd_test3_hex_ket_qua', 'cd_test3_cy3_ket_qua', 'cd_test3_cy5_ket_qua',
    'ca_test1_fam_ket_qua', 'ca_test1_rox_ket_qua', 'ca_test1_hex_ket_qua', 'ca_test1_cy3_ket_qua', 'ca_test1_cy5_ket_qua',
    'ca_test2_fam_ket_qua', 'ca_test2_rox_ket_qua', 'ca_test2_hex_ket_qua', 'ca_test2_cy3_ket_qua', 'ca_test2_cy5_ket_qua'
  ];

  const mapped = extractKcsMixValuesForKeys(parsed.rows[0], fqc005Keys, 'FQC-005-02');
  assert.strictEqual(mapped.so_phieu, '121026-01/PQCCPDT');
  assert.strictEqual(mapped.ten_san_pham, 'NGN/CHT/GV/TV Mix');
  assert.strictEqual(mapped.ma_code, 'DT-005');
  assert.strictEqual(mapped.ngay_san_xuat, '11/10/26');
  assert.strictEqual(mapped.so_lot, 'LOT261005');
  assert.strictEqual(mapped.han_su_dung, '11/10/27');
  assert.strictEqual(mapped.so_luong_san_xuat, '1200');
  assert.strictEqual(mapped.so_luong_mau_lay, '12');
  assert.strictEqual(mapped.phieu_lay_mau, '121026-01');
  assert.strictEqual(mapped.ngay_lay_mau, '12/10/26');

  assert.strictEqual(mapped.cd_test1_fam_ket_qua, '22.10');
  assert.strictEqual(mapped.cd_test1_rox_ket_qua, '22.20');
  assert.strictEqual(mapped.cd_test1_hex_ket_qua, '22.30');
  assert.strictEqual(mapped.cd_test1_cy3_ket_qua, '22.40');
  assert.strictEqual(mapped.cd_test1_cy5_ket_qua, '22.50');
  assert.strictEqual(mapped.cd_test2_fam_ket_qua, '22.11');
  assert.strictEqual(mapped.cd_test2_rox_ket_qua, '22.21');
  assert.strictEqual(mapped.cd_test2_hex_ket_qua, '22.31');
  assert.strictEqual(mapped.cd_test2_cy3_ket_qua, '22.41');
  assert.strictEqual(mapped.cd_test2_cy5_ket_qua, '22.51');
  assert.strictEqual(mapped.cd_test3_fam_ket_qua, '22.12');
  assert.strictEqual(mapped.cd_test3_rox_ket_qua, '22.22');
  assert.strictEqual(mapped.cd_test3_hex_ket_qua, '22.32');
  assert.strictEqual(mapped.cd_test3_cy3_ket_qua, '22.42');
  assert.strictEqual(mapped.cd_test3_cy5_ket_qua, '22.52');

  assert.strictEqual(mapped.ca_test1_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_hex_ket_qua, '25.10');
  assert.strictEqual(mapped.ca_test1_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test1_cy5_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_fam_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_rox_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_hex_ket_qua, '25.20');
  assert.strictEqual(mapped.ca_test2_cy3_ket_qua, 'No');
  assert.strictEqual(mapped.ca_test2_cy5_ket_qua, 'No');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("templateCode === 'FQC-005-02'"), 'FqcTestingForm must include general keys for FQC-005-02');

  const importer = fs.readFileSync(path.join(root, 'components/KcsMixExcelImporter.js'), 'utf8');
  assert(importer.includes("templateCode === 'FQC-005-02'"), 'KcsMixExcelImporter must handle FQC-005-02');
});

test('Combobox row label uses TÊN KIT instead of Dòng X (context) when TÊN KIT is present, including cached shared data', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        ['NGÀY', 'TÊN KIT', 'Fam 1+', 'Fam 1-', 'Hex 1-'],
        ['03.11', 'WSSV-MBV Kit', 28.36, 'No', 23.8],
        ['04.11', '', 26.34, 'No', 25.47]
      ]
    }
  ]);

  const result = parseKcsMixExcel(buf);
  assert.strictEqual(result.rows.length, 2);
  assert.strictEqual(result.rows[0].label, 'WSSV-MBV Kit — Fam1+: 28.36, Fam1-: No, Hex1-: 23.8');
  assert(!result.rows[0].label.startsWith('Dòng '), 'Row with TÊN KIT must not start with Dòng');
  assert.strictEqual(result.rows[1].label, 'Dòng 3 (04.11) — Fam1+: 26.34, Fam1-: No, Hex1-: 25.47');

  // Verify loadSharedKcsMixData normalizes legacy cached labels that have rawByHeader['tên kit']
  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k)
  };
  saveSharedKcsMixData(
    {
      fileName: 'TK MAU T11 1.xls',
      rows: [
        {
          rowNumber: 6,
          label: 'Dòng 6 (03.11) — Fam1+: 28.36, Fam1-: No, Hex1-: 23.8',
          rawByHeader: { 'tên kit': 'WSSV-MBV Kit' },
          values: { cd_test1_fam_ket_qua: '28.36' }
        }
      ]
    },
    mockStorage
  );
  const loaded = loadSharedKcsMixData(mockStorage);
  assert.strictEqual(loaded.rows[0].label, 'WSSV-MBV Kit — Fam1+: 28.36, Fam1-: No, Hex1-: 23.8');
});

test('Maps THỂ TÍCH column to the_tich_ket_qua across all FQC templates', () => {
  const buf = buildWorkbookBuffer([
    {
      name: 'KCS MIX',
      rows: [
        ['TÊN KIT', 'THỂ TÍCH', 'Fam 1+', 'Fam 1-'],
        ['KIT-VOL', '20.0', 25.1, 'No']
      ]
    }
  ]);

  const result = parseKcsMixExcel(buf);
  assert.strictEqual(result.rows.length, 1);
  assert.strictEqual(result.rows[0].rawByHeader['thể tích'], '20.0');

  const allFqcTemplates = [
    'FQC-002-02',
    'FQC-003-02',
    'FQC-004-02',
    'FQC-005-02',
    'FQC-012-01',
    'FQC-005-02-14STD',
    'FQC-005-V2-ASFV',
    'FQC-013-01',
    'FQC-005-STR-GRB-1',
    'FQC-005-STR-GRB-2'
  ];

  for (const tplCode of allFqcTemplates) {
    const mapped = extractKcsMixValuesForKeys(
      result.rows[0],
      ['ten_san_pham', 'the_tich_ket_qua'],
      tplCode
    );
    assert.strictEqual(mapped.the_tich_ket_qua, '20.0', `Failed to map THỂ TÍCH for ${tplCode}`);
  }

  const mappedAll = extractKcsMixValuesForKeys(result.rows[0], null, null);
  assert.strictEqual(mappedAll.the_tich_ket_qua, '20.0');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("'the_tich_ket_qua'"), 'getFqcSupportedFieldKeys must include the_tich_ket_qua');
});

console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
if (failed > 0) process.exit(1);
