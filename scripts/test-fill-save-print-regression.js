/**
 * Regression test for BUGFIX-004 & BUGFIX-018:
 * Verify that in app/fill/page.js (shared by both ISO and Regular templates):
 * 1. The redundant standalone "Lưu Dữ Liệu Vào Cơ Sở Dữ Liệu" / "Lưu Cập Nhật Vào CSDL" button is removed.
 * 2. The primary button is labeled "LƯU" (or "CẬP NHẬT" when editing) and calls saveFormRecord(false) without triggering local print.
 * 3. handleSaveAndPrint still saves to the database via saveFormRecord(...) before triggering local print when invoked explicitly.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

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

const fillPage = fs.readFileSync(path.join(root, 'app/fill/page.js'), 'utf8');
const fillDynamicPage = fs.readFileSync(path.join(root, 'app/fill/[templateId]/page.js'), 'utf8');
const templateList = fs.readFileSync(path.join(root, 'components/TemplateList.js'), 'utf8');

test('TemplateList routes both ISO and Regular templates to /fill/${id}', () => {
  assert(templateList.includes('/fill/${tpl.id}'), 'TemplateList should link to /fill/${tpl.id}');
  assert(fillDynamicPage.includes('/fill?template_id=${params.templateId}'), 'Dynamic fill route should redirect to /fill?template_id=...');
});

test('Redundant standalone DB-save button is removed from Thao Tác & Kết Nối Máy In Local', () => {
  assert(!fillPage.includes('Lưu Dữ Liệu Vào Cơ Sở Dữ Liệu'), 'Redundant button label "Lưu Dữ Liệu Vào Cơ Sở Dữ Liệu" still exists');
  assert(!fillPage.includes('Lưu Cập Nhật Vào CSDL'), 'Redundant button label "Lưu Cập Nhật Vào CSDL" still exists');
});

test('Primary Save button is labeled LƯU / CẬP NHẬT and wired to saveFormRecord(false) without printing', () => {
  assert(fillPage.includes('Thao Tác & Kết Nối Máy In Local'), 'Action panel header missing');
  assert(!fillPage.includes('LƯU & IN RA MÁY IN LOCAL'), 'Old label "LƯU & IN RA MÁY IN LOCAL" should be removed');
  assert(!fillPage.includes('CẬP NHẬT & IN LẠI RA MÁY IN LOCAL'), 'Old label "CẬP NHẬT & IN LẠI RA MÁY IN LOCAL" should be removed');
  assert(fillPage.includes("<span>{savedRecord ? 'CẬP NHẬT' : 'LƯU'}</span>"), 'Primary button label should be LƯU / CẬP NHẬT');
  assert(fillPage.includes('onClick={() => saveFormRecord(false)}'), 'Primary button must be wired to saveFormRecord(false)');
  assert(!fillPage.includes('onClick={() => handleSaveAndPrint(false)}'), 'Primary button must not call handleSaveAndPrint(false)');
});

test('handleSaveAndPrint saves to DB first, then triggers local print', () => {
  const fnMatch = fillPage.match(/const handleSaveAndPrint = async \(saveAsNew = false\) => \{[\s\S]*?\n  \};/);
  assert(fnMatch, 'handleSaveAndPrint function not found');
  const fnBody = fnMatch[0];

  const saveIdx = fnBody.indexOf('await saveFormRecord(saveAsNew)');
  const guardIdx = fnBody.indexOf('if (!recordId)');
  const printUrlIdx = fnBody.indexOf('/api/records/${recordId}/print');
  const printCallIdx = fnBody.indexOf('contentWindow.print()');

  assert(saveIdx !== -1, 'handleSaveAndPrint must await saveFormRecord(saveAsNew)');
  assert(guardIdx > saveIdx, 'handleSaveAndPrint must abort if saveFormRecord fails');
  assert(printUrlIdx > guardIdx, 'handleSaveAndPrint must build /api/records/${recordId}/print after saving');
  assert(printCallIdx > printUrlIdx, 'handleSaveAndPrint must trigger contentWindow.print() after setting printUrl');
});

test('saveFormRecord persists to /api/records (POST/PUT)', () => {
  assert(fillPage.includes("fetch('/api/records'"), 'saveFormRecord must POST to /api/records');
  assert(fillPage.includes('fetch(`/api/records/${savedRecord.id}`'), 'saveFormRecord must PUT to /api/records/${savedRecord.id}');
});

test('Print preview modal and preview button are disabled in app/fill/page.js', () => {
  assert(!fillPage.includes('showPreviewModal'), 'showPreviewModal state/modal should be removed');
  assert(!fillPage.includes('previewIframe'), 'previewIframe should be removed');
  assert(!fillPage.includes('handlePreview'), 'handlePreview should be removed');
  assert(!fillPage.includes('Xem Trước Bản In (PDF Preview)'), 'Preview button should be removed');
});

test('All forms default Bộ phận (Department) to Phòng KCS', () => {
  assert(fillPage.includes("const DEFAULT_DEPARTMENT = 'Phòng KCS';"), 'app/fill/page.js must define DEFAULT_DEPARTMENT = Phòng KCS');
  assert(fillPage.includes('if (isDepartmentField(field)) {\n                def = DEFAULT_DEPARTMENT;'), 'app/fill/page.js must default department fields to DEFAULT_DEPARTMENT on new form');
  assert(fillPage.includes('if (FQC_TEMPLATE_CODES.has(tpl.code)) {\n            if (!initialValues.bo_phan) {\n              initialValues.bo_phan = DEFAULT_DEPARTMENT;\n            }'), 'app/fill/page.js must ensure bo_phan defaults to Phòng KCS for FQC templates');

  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  assert(fqcForm.includes("formData.bo_phan !== undefined && formData.bo_phan !== null ? formData.bo_phan : 'Phòng KCS'"), 'FqcTestingForm must fallback bo_phan to Phòng KCS');

  const docxEngine = fs.readFileSync(path.join(root, 'lib/docx-engine.js'), 'utf8');
  assert(docxEngine.includes("defaultValue = 'Phòng KCS';"), 'docx-engine.js must default extracted department fields to Phòng KCS');

  const seedFqc = fs.readFileSync(path.join(root, 'scripts/seed-fqc-forms.js'), 'utf8');
  assert(seedFqc.includes("name: 'bo_phan', label: 'Bộ phận (Department)', type: 'select', options: DEPARTMENT_OPTIONS, required: true, default_value: 'Phòng KCS'"), 'seed-fqc-forms.js must default bo_phan to Phòng KCS');

  const sampleTpl = fs.readFileSync(path.join(root, 'scripts/create-sample-templates.js'), 'utf8');
  assert(!sampleTpl.includes("default_value: 'Phòng QA'"), 'create-sample-templates.js must not default department to Phòng QA');
});

console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
process.exit(failed > 0 ? 1 : 0);
