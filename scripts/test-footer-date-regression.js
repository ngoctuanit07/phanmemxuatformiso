/**
 * Regression test for BUGFIX-016:
 * Verify that all 8 FQC templates (.print.html and .docx) populate the footer date
 * ("Date/ Ngày NGÀY month/ tháng THÁNG year/ năm NĂM") from Excel/form `ngay_lay_mau`.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const PizZip = require('pizzip');
const XLSX = require('xlsx');
const { parseKcsMixExcel, extractKcsMixValuesForKeys } = require('../lib/excel-kcs-mix');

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

const TEMPLATES = [
  { code: 'FQC-002-02', base: 'fqc_002_02' },
  { code: 'FQC-003-02', base: 'fqc_003_02' },
  { code: 'FQC-004-02', base: 'fqc_004_02' },
  { code: 'FQC-005-02', base: 'fqc_005_02' },
  { code: 'FQC-005-02-14STD', base: 'fqc_005_02_14std' },
  { code: 'FQC-005-V2-ASFV', base: 'fqc_005_v2_asfv' },
  { code: 'FQC-012-01', base: 'fqc_012_01_7rp' },
  { code: 'FQC-013-01', base: 'fqc_013_01_wssv' }
];

(async () => {
  const docxEngine = await import(pathToFileURL(path.join(root, 'lib/docx-engine.js')).href);
  const { prepareFormDataForTemplate, renderRecordHtml, fillDocxTemplate } = docxEngine;

  test('prepareFormDataForTemplate extracts day, month, year from dd/mm/yyyy, dd/mm/yy, yyyy-mm-dd, and empty', () => {
    const d1 = prepareFormDataForTemplate('FQC-002-02', { ngay_lay_mau: '12/08/2026' });
    assert.strictEqual(d1.ngay_lay_mau_ngay, '12');
    assert.strictEqual(d1.ngay_lay_mau_thang, '08');
    assert.strictEqual(d1.ngay_lay_mau_nam, '2026');

    const d2 = prepareFormDataForTemplate('FQC-005-V2-ASFV', { ngay_lay_mau: '07/10/26' });
    assert.strictEqual(d2.ngay_lay_mau_ngay, '07');
    assert.strictEqual(d2.ngay_lay_mau_thang, '10');
    assert.strictEqual(d2.ngay_lay_mau_nam, '2026');

    const d3 = prepareFormDataForTemplate('FQC-012-01', { ngay_lay_mau: '2026-08-12' });
    assert.strictEqual(d3.ngay_lay_mau_ngay, '12');
    assert.strictEqual(d3.ngay_lay_mau_thang, '08');
    assert.strictEqual(d3.ngay_lay_mau_nam, '2026');

    const d4 = prepareFormDataForTemplate('FQC-013-01', { ngay_lay_mau: '2/8/2026' });
    assert.strictEqual(d4.ngay_lay_mau_ngay, '02');
    assert.strictEqual(d4.ngay_lay_mau_thang, '08');
    assert.strictEqual(d4.ngay_lay_mau_nam, '2026');

    const dEmpty = prepareFormDataForTemplate('FQC-002-02', { ngay_lay_mau: '' });
    assert.strictEqual(dEmpty.ngay_lay_mau_ngay, '…');
    assert.strictEqual(dEmpty.ngay_lay_mau_thang, '…');
    assert.strictEqual(dEmpty.ngay_lay_mau_nam, '20…');

    const dExplicit = prepareFormDataForTemplate('FQC-002-02', {
      ngay_lay_mau: '01/01/2025',
      ngay_lay_mau_ngay: '5',
      ngay_lay_mau_thang: '8',
      ngay_lay_mau_nam: '26'
    });
    assert.strictEqual(dExplicit.ngay_lay_mau_ngay, '05');
    assert.strictEqual(dExplicit.ngay_lay_mau_thang, '08');
    assert.strictEqual(dExplicit.ngay_lay_mau_nam, '2026');
  });

  test('parseKcsMixExcel + extractKcsMixValuesForKeys extracts NGÀY, THÁNG, NĂM from columns A, B, C', () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['NGÀY', 'THÁNG', 'NĂM', 'SỐ PHIẾU LM', 'TÊN KIT', 'NGÀY LẤY MẪU'],
      [12, 8, 2026, '001/26', 'Kit Test', '01/01/2025']
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'KCS MIX');
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const parsed = parseKcsMixExcel(buf);
    assert.strictEqual(parsed.rows.length, 1);

    const fqcFormSrc = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
    assert(fqcFormSrc.includes("'ngay_lay_mau_ngay'"), 'FqcTestingForm.js must include ngay_lay_mau_ngay in supported keys');
    assert(fqcFormSrc.includes("'ngay_lay_mau_thang'"), 'FqcTestingForm.js must include ngay_lay_mau_thang in supported keys');
    assert(fqcFormSrc.includes("'ngay_lay_mau_nam'"), 'FqcTestingForm.js must include ngay_lay_mau_nam in supported keys');

    const mapped = extractKcsMixValuesForKeys(
      parsed.rows[0],
      ['so_phieu', 'ten_san_pham', 'ngay_lay_mau', 'ngay_lay_mau_ngay', 'ngay_lay_mau_thang', 'ngay_lay_mau_nam'],
      'FQC-002-02'
    );
    assert.strictEqual(mapped.ngay_lay_mau_ngay, '12');
    assert.strictEqual(mapped.ngay_lay_mau_thang, '8');
    assert.strictEqual(mapped.ngay_lay_mau_nam, '2026');

    const prepared = prepareFormDataForTemplate('FQC-002-02', mapped);
    assert.strictEqual(prepared.ngay_lay_mau_ngay, '12');
    assert.strictEqual(prepared.ngay_lay_mau_thang, '08');
    assert.strictEqual(prepared.ngay_lay_mau_nam, '2026');
  });

  for (const tpl of TEMPLATES) {
    const htmlPath = path.join(root, 'public/uploads/templates', `${tpl.base}.print.html`);
    const docxPath = path.join(root, 'public/uploads/templates', `${tpl.base}.docx`);

    test(`${tpl.base}.print.html contains footer date placeholders`, () => {
      const html = fs.readFileSync(htmlPath, 'utf8');
      assert(
        html.includes('Date<em>/ Ngày {{ngay_lay_mau_ngay}} </em>month<em>/ tháng {{ngay_lay_mau_thang}} </em>year<em>/ năm {{ngay_lay_mau_nam}}</em>'),
        `Missing footer date placeholders in ${tpl.base}.print.html`
      );
    });

    test(`${tpl.base}.docx contains footer date placeholders in word/document.xml`, () => {
      const zip = new PizZip(fs.readFileSync(docxPath));
      const text = zip.file('word/document.xml').asText().replace(/<[^>]+>/g, '');
      assert(
        text.includes('Date/ Ngày {ngay_lay_mau_ngay} month/ tháng {ngay_lay_mau_thang} year/ năm {ngay_lay_mau_nam}'),
        `Missing footer date placeholders in ${tpl.base}.docx`
      );
    });
  }

  for (const tpl of TEMPLATES) {
    const docxPath = path.join(root, 'public/uploads/templates', `${tpl.base}.docx`);
    const buf = fs.readFileSync(docxPath);

    try {
      const renderedHtml = await renderRecordHtml(docxPath, buf, { ngay_lay_mau: '12/08/2026' }, tpl.code);
      assert(
        renderedHtml.includes('Date<em>/ Ngày 12 </em>month<em>/ tháng 08 </em>year<em>/ năm 2026</em>'),
        `HTML footer date mismatch for ${tpl.code}`
      );

      const fallbackHtml = await renderRecordHtml(docxPath, buf, {}, tpl.code);
      assert(
        fallbackHtml.includes('Date<em>/ Ngày … </em>month<em>/ tháng … </em>year<em>/ năm 20…</em>'),
        `HTML fallback footer date mismatch for ${tpl.code}`
      );

      const filledDocx = fillDocxTemplate(buf, { ngay_lay_mau: '12/08/2026' }, tpl.code);
      const outZip = new PizZip(filledDocx);
      const outText = outZip.file('word/document.xml').asText().replace(/<[^>]+>/g, '');
      assert(
        outText.includes('Date/ Ngày 12 month/ tháng 08 year/ năm 2026'),
        `DOCX footer date mismatch for ${tpl.code}`
      );

      console.log(`PASS: ${tpl.code} renders footer date in both HTML and DOCX`);
      passed++;
    } catch (err) {
      console.error(`FAIL: ${tpl.code} renders footer date in both HTML and DOCX\n  ${err.message}`);
      failed++;
    }
  }

  console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
  process.exit(failed > 0 ? 1 : 0);
})();
