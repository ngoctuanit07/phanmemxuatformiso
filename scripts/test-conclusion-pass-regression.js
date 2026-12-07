/**
 * Regression test for BUGFIX-019:
 * Verify that all 10 FQC templates default Conclusion / Kết luận (kl_*) fields to 'Pass/Đạt'
 * on new forms, expose a 'Chọn tất cả Đạt' action, and render ☑ / ☐ checkboxes in .print.html.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const root = path.resolve(__dirname, '..');
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    const result = fn();
    if (result && typeof result.then === 'function') {
      return result.then(
        () => {
          console.log(`PASS: ${name}`);
          passed++;
        },
        (err) => {
          console.error(`FAIL: ${name}\n  ${err.message}`);
          failed++;
        }
      );
    }
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}\n  ${err.message}`);
    failed++;
  }
  return Promise.resolve();
}

const TEMPLATES = [
  { code: 'FQC-002-02', html: 'public/uploads/templates/fqc_002_02.print.html' },
  { code: 'FQC-003-02', html: 'public/uploads/templates/fqc_003_02.print.html' },
  { code: 'FQC-004-02', html: 'public/uploads/templates/fqc_004_02.print.html' },
  { code: 'FQC-005-02', html: 'public/uploads/templates/fqc_005_02.print.html' },
  { code: 'FQC-012-01', html: 'public/uploads/templates/fqc_012_01_7rp.print.html' },
  { code: 'FQC-005-02-14STD', html: 'public/uploads/templates/fqc_005_02_14std.print.html' },
  { code: 'FQC-005-V2-ASFV', html: 'public/uploads/templates/fqc_005_v2_asfv.print.html' },
  { code: 'FQC-013-01', html: 'public/uploads/templates/fqc_013_01_wssv.print.html' },
  { code: 'FQC-005-STR-GRB-1', html: 'public/uploads/templates/fqc_005_str_grb_1.print.html' },
  { code: 'FQC-005-STR-GRB-2', html: 'public/uploads/templates/fqc_005_str_grb_2.print.html' }
];

(async () => {
  const docxEngine = await import(pathToFileURL(path.join(root, 'lib/docx-engine.js')).href);
  const fqcFormSrc = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  const fillPageSrc = fs.readFileSync(path.join(root, 'app/fill/page.js'), 'utf8');
  const seedFqcSrc = fs.readFileSync(path.join(root, 'scripts/seed-fqc-forms.js'), 'utf8');

  await test('FqcTestingForm exports getFqcConclusionFieldKeys and has Chọn tất cả Đạt button', () => {
    assert(fqcFormSrc.includes('export function getFqcConclusionFieldKeys(templateCode)'), 'Missing getFqcConclusionFieldKeys');
    assert(fqcFormSrc.includes('const checkAllConclusionPass = () =>'), 'Missing checkAllConclusionPass');
    assert(fqcFormSrc.includes('Chọn tất cả Đạt'), 'Missing Chọn tất cả Đạt button');
  });

  await test('app/fill/page.js defaults all FQC conclusion keys to Pass/Đạt on new template load', () => {
    assert(fillPageSrc.includes('getFqcConclusionFieldKeys'), 'app/fill/page.js must import getFqcConclusionFieldKeys');
    assert(
      fillPageSrc.includes("for (const klKey of getFqcConclusionFieldKeys(tpl.code))") &&
        fillPageSrc.includes("initialValues[klKey] = 'Pass/Đạt';"),
      'app/fill/page.js must initialize all kl_* keys to Pass/Đạt'
    );
  });

  await test('scripts/seed-fqc-forms.js sets klField default_value to Pass/Đạt', () => {
    assert(
      /const klField[\s\S]*?default_value:\s*'Pass\/Đạt'/.test(seedFqcSrc),
      'klField must default to Pass/Đạt'
    );
  });

  for (const tpl of TEMPLATES) {
    await test(`${tpl.code}: all {{kl_*_p}} placeholders render ☑ when all kl_* = Pass/Đạt`, async () => {
      const htmlPath = path.join(root, tpl.html);
      const html = fs.readFileSync(htmlPath, 'utf8');
      const tags = [...new Set([...html.matchAll(/\{\{(kl_[a-zA-Z0-9_]+)_[pf]\}\}/g)].map((m) => m[1]))];
      assert(tags.length > 0, `No kl_* tags found in ${tpl.html}`);
      assert(tags.includes('kl_1'), `Missing kl_1 in ${tpl.html}`);

      const rawData = {};
      for (const k of tags) {
        rawData[k] = 'Pass/Đạt';
      }

      const prepared = docxEngine.prepareFormDataForTemplate(tpl.code, rawData);
      for (const k of tags) {
        assert.strictEqual(prepared[`${k}_p`], '☑', `${tpl.code} ${k}_p should be ☑`);
        assert.strictEqual(prepared[`${k}_f`], '☐', `${tpl.code} ${k}_f should be ☐`);
      }

      const dummyDocxPath = htmlPath.replace(/\.print\.html$/, '.docx');
      const rendered = await docxEngine.renderRecordHtml(dummyDocxPath, Buffer.alloc(0), rawData, tpl.code);
      assert(!rendered.includes('{{kl_'), `${tpl.code} rendered HTML still has unreplaced {{kl_*}}`);
      for (const k of tags) {
        const pCount = (rendered.match(/☑/g) || []).length;
        assert.strictEqual(pCount, tags.length, `${tpl.code} expected ${tags.length} ☑ in rendered HTML, got ${pCount}`);
      }
    });
  }

  await test('Negative case: Fail/K.Đạt sets _f=☑ and _p=☐; empty sets both to ☐', () => {
    const prepared = docxEngine.prepareFormDataForTemplate('FQC-002-02', {
      kl_1: 'Fail/K.Đạt',
      kl_2_1_fam: ''
    });
    assert.strictEqual(prepared.kl_1_p, '☐');
    assert.strictEqual(prepared.kl_1_f, '☑');
    assert.strictEqual(prepared.kl_2_1_fam_p, '☐');
    assert.strictEqual(prepared.kl_2_1_fam_f, '☐');
  });

  console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
  process.exit(failed > 0 ? 1 : 0);
})();
