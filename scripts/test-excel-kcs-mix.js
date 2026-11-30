/**
 * Unit & regression tests for KCS MIX Excel import in Regular templates.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');
const { parseKcsMixExcel, MAX_EXCEL_FILE_BYTES } = require('../lib/excel-kcs-mix');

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

function buildXlsxBuffer({ sheets, sharedStrings = [] }) {
  const zip = new PizZip();

  const sheetTags = sheets
    .map((s, idx) => `<sheet name="${s.name}" sheetId="${idx + 1}" r:id="rId${idx + 1}"/>`)
    .join('');
  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>${sheetTags}</sheets>
</workbook>`
  );

  const relTags = sheets
    .map(
      (_, idx) =>
        `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${idx + 1}.xml"/>`
    )
    .join('');
  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relTags}</Relationships>`
  );

  if (sharedStrings.length > 0) {
    const siTags = sharedStrings.map((str) => `<si><t>${str}</t></si>`).join('');
    zip.file(
      'xl/sharedStrings.xml',
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${siTags}</sst>`
    );
  }

  sheets.forEach((s, idx) => {
    zip.file(`xl/worksheets/sheet${idx + 1}.xml`, s.xml);
  });

  return zip.generate({ type: 'nodebuffer' });
}

test('Parses KCS MIX sheet with sharedStrings, inlineStr, and numeric values for Test 1-3', () => {
  const buf = buildXlsxBuffer({
    sharedStrings: ['Lô SP', 'Fam 1+', 'Hex 1+', 'Fam 2+', 'Hex 2+', 'Fam 3+', 'Hex 3+', 'LOT-001', 'No'],
    sheets: [
      {
        name: 'Summary',
        xml: '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Other</t></is></c></row></sheetData></worksheet>'
      },
      {
        name: 'KCS MIX',
        xml: `<worksheet><sheetData>
          <row r="1">
            <c r="A1" t="s"><v>0</v></c>
            <c r="B1" t="s"><v>1</v></c>
            <c r="C1" t="s"><v>2</v></c>
            <c r="D1" t="s"><v>3</v></c>
            <c r="E1" t="s"><v>4</v></c>
            <c r="F1" t="s"><v>5</v></c>
            <c r="G1" t="s"><v>6</v></c>
          </row>
          <row r="2">
            <c r="A2" t="s"><v>7</v></c>
            <c r="B2"><v>25.41</v></c>
            <c r="C2"><v>26.12</v></c>
            <c r="D2"><v>25.88</v></c>
            <c r="E2"><v>26.45</v></c>
            <c r="F2"><v>26.02</v></c>
            <c r="G2" t="s"><v>8</v></c>
          </row>
          <row r="3">
            <c r="A3" t="inlineStr"><is><t>LOT-002</t></is></c>
            <c r="B3"><v>24.90</v></c>
            <c r="C3"><v>27.01</v></c>
            <c r="D3"><v>25.10</v></c>
            <c r="E3"><v>27.15</v></c>
            <c r="F3"><v>25.30</v></c>
            <c r="G3"><v>27.20</v></c>
          </row>
        </sheetData></worksheet>`
      }
    ]
  });

  const result = parseKcsMixExcel(buf);
  assert.strictEqual(result.sheetName, 'KCS MIX');
  assert.strictEqual(result.missingColumns.length, 0);
  assert.strictEqual(result.rows.length, 2);

  assert.deepStrictEqual(result.rows[0].values, {
    cd_test1_fam_ket_qua: '25.41',
    cd_test1_hex_ket_qua: '26.12',
    cd_test2_fam_ket_qua: '25.88',
    cd_test2_hex_ket_qua: '26.45',
    cd_test3_fam_ket_qua: '26.02',
    cd_test3_hex_ket_qua: 'No'
  });
  assert(result.rows[0].label.includes('LOT-001'), 'Combobox label should include context column LOT-001');

  assert.deepStrictEqual(result.rows[1].values, {
    cd_test1_fam_ket_qua: '24.90',
    cd_test1_hex_ket_qua: '27.01',
    cd_test2_fam_ket_qua: '25.10',
    cd_test2_hex_ket_qua: '27.15',
    cd_test3_fam_ket_qua: '25.30',
    cd_test3_hex_ket_qua: '27.20'
  });
});

test('Matches headers with extra whitespace/case and sparse columns', () => {
  const buf = buildXlsxBuffer({
    sheets: [
      {
        name: ' kcs mix ',
        xml: `<worksheet><sheetData>
          <row r="2">
            <c r="C2" t="inlineStr"><is><t>  FAM  1+ </t></is></c>
            <c r="D2" t="inlineStr"><is><t>hex 1+</t></is></c>
            <c r="G2" t="inlineStr"><is><t>Fam 3+</t></is></c>
            <c r="H2" t="inlineStr"><is><t>HEX 3+</t></is></c>
          </row>
          <row r="4">
            <c r="C4"><v>25.1</v></c>
            <c r="H4"><v>26.9</v></c>
          </row>
        </sheetData></worksheet>`
      }
    ]
  });

  const result = parseKcsMixExcel(buf);
  assert.strictEqual(result.rows.length, 1);
  assert.deepStrictEqual(result.rows[0].values, {
    cd_test1_fam_ket_qua: '25.1',
    cd_test3_hex_ket_qua: '26.9'
  });
  assert.deepStrictEqual(result.missingColumns, ['Fam 2+', 'Hex 2+']);
});

test('Throws clear error when KCS MIX sheet is missing', () => {
  const buf = buildXlsxBuffer({
    sheets: [
      {
        name: 'Sheet1',
        xml: '<worksheet><sheetData><row r="1"><c r="A1"><v>1</v></c></row></sheetData></worksheet>'
      }
    ]
  });

  assert.throws(
    () => parseKcsMixExcel(buf),
    /Không tìm thấy sheet "KCS MIX"/
  );
});

test('Throws clear error when required columns are missing in KCS MIX', () => {
  const buf = buildXlsxBuffer({
    sheets: [
      {
        name: 'KCS MIX',
        xml: '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>ColA</t></is></c></row></sheetData></worksheet>'
      }
    ]
  });

  assert.throws(
    () => parseKcsMixExcel(buf),
    /Không tìm thấy các cột/
  );
});

test('Rejects corrupted buffer and oversized payload', () => {
  assert.throws(() => parseKcsMixExcel(Buffer.from('not-a-zip')), /Không thể đọc file Excel/);
  const fakeBig = { byteLength: MAX_EXCEL_FILE_BYTES + 1 };
  assert.throws(() => parseKcsMixExcel(fakeBig), /vượt quá giới hạn 10 MB/);
});

test('FqcTestingForm.js wires KCS MIX upload combobox only for regular templates with Test 1-3 Fam/Hex', () => {
  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes('isRegularTemplate(templateCode)'), 'Must restrict to regular templates');
  assert(fqcForm.includes('supportsKcsMixExcelImport'), 'Must check Test 1-3 Fam/Hex support');
  assert(fqcForm.includes('parseKcsMixExcel'), 'Must call parseKcsMixExcel');
  assert(fqcForm.includes('KCS MIX'), 'Must reference KCS MIX sheet in UI');
});

console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
if (failed > 0) process.exit(1);
