/**
 * Regression test for BUGFIX-005:
 * Verify that "/PQCCPVA" suffix is removed from Số phiếu (No.) across all
 * ISO and Regular templates (UI form, seed script, sanitizer, print HTML, DOCX, and DB).
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');
const mysql = require('mysql2/promise');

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

async function testAsync(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}\n  ${err.message}`);
    failed++;
  }
}

(async () => {
  const fqcForm = fs.readFileSync(path.join(root, 'components/FqcTestingForm.js'), 'utf8');
  const seedForms = fs.readFileSync(path.join(root, 'scripts/seed-fqc-forms.js'), 'utf8');
  const fillPage = fs.readFileSync(path.join(root, 'app/fill/page.js'), 'utf8');
  const docxEngine = fs.readFileSync(path.join(root, 'lib/docx-engine.js'), 'utf8');
  const migrateScript = fs.readFileSync(path.join(root, 'scripts/migrate-department-no.js'), 'utf8');

  test('FqcTestingForm.js has no /PQCCPVA suffix in any template spec', () => {
    assert(!/noSuffix\s*:\s*['"]\/PQCCPVA['"]/i.test(fqcForm), 'Found noSuffix: "/PQCCPVA" in FqcTestingForm.js');
    assert(fqcForm.includes("spec.noSuffix !== '/PQCCPVA'"), 'Guard for /PQCCPVA should be present in FqcTestingForm.js');
  });

  test('seed-fqc-forms.js does not pass /PQCCPVA to makeHeaderFieldsBasic', () => {
    assert(!/makeHeaderFieldsBasic\(['"]\/PQCCPVA['"]\)/i.test(seedForms), 'Found makeHeaderFieldsBasic("/PQCCPVA") in seed-fqc-forms.js');
  });

  test('app/fill/page.js, lib/docx-engine.js, and migrate-department-no.js strip /PQCCPVA', () => {
    assert(/PQCCP\(DT\|VA\)/i.test(fillPage), 'app/fill/page.js should strip both /PQCCPDT and /PQCCPVA');
    assert(/PQCCP\(DT\|VA\)/i.test(docxEngine), 'lib/docx-engine.js should strip both /PQCCPDT and /PQCCPVA');
    assert(/PQCCP\(DT\|VA\)/i.test(migrateScript), 'scripts/migrate-department-no.js should strip both /PQCCPDT and /PQCCPVA');
  });

  test('All .print.html templates have no /PQCCPVA', () => {
    const tplDir = path.join(root, 'public/uploads/templates');
    const htmlFiles = fs.readdirSync(tplDir).filter((f) => f.endsWith('.print.html'));
    assert(htmlFiles.length > 0, 'Expected .print.html template files');
    for (const f of htmlFiles) {
      const content = fs.readFileSync(path.join(tplDir, f), 'utf8');
      assert(!/\/PQCCPVA/i.test(content), `Found /PQCCPVA in ${f}`);
    }
  });

  test('All .docx templates have no /PQCCPVA in XML', () => {
    const tplDir = path.join(root, 'public/uploads/templates');
    const docxFiles = fs.readdirSync(tplDir).filter((f) => f.endsWith('.docx'));
    assert(docxFiles.length > 0, 'Expected .docx template files');
    for (const f of docxFiles) {
      const zip = new PizZip(fs.readFileSync(path.join(tplDir, f)));
      for (const name of Object.keys(zip.files)) {
        if (!name.endsWith('.xml')) continue;
        const xml = zip.files[name].asText();
        assert(!/\/PQCCPVA/i.test(xml), `Found /PQCCPVA in ${f} -> ${name}`);
      }
    }
  });

  await testAsync('Database templates table has no /PQCCPVA in fields_schema', async () => {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'phanmemxuatform',
      port: parseInt(process.env.DB_PORT || '3306', 10)
    });
    try {
      const [rows] = await conn.execute('SELECT id, code, fields_schema FROM templates');
      assert(rows.length > 0, 'Expected templates in DB');
      for (const row of rows) {
        const schemaStr = typeof row.fields_schema === 'string' ? row.fields_schema : JSON.stringify(row.fields_schema);
        assert(!/\/PQCCPVA/i.test(schemaStr), `Found /PQCCPVA in DB template ID ${row.id} (${row.code})`);
      }
    } finally {
      await conn.end();
    }
  });

  console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
  process.exit(failed > 0 ? 1 : 0);
})();
