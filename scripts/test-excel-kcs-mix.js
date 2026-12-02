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

console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
if (failed > 0) process.exit(1);
