# Graph Report - phanmemxuatformiso  (2026-12-02)

## Corpus Check
- 86 files · ~93,663 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 417 nodes · 976 edges · 15 communities (14 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `73be2ab9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- seed-fqc-forms.js
- db.js
- next
- react
- mysql2
- templates/route.js
- getCurrentUser
- package.json
- scripts
- fill/page.js
- FqcTestingForm.js
- test-scripts-regression.js
- test-order.cjs
- jsconfig.json
- next.config.mjs

## God Nodes (most connected - your core abstractions)
1. `getCurrentUser()` - 68 edges
2. `query()` - 58 edges
3. `hasPermission()` - 53 edges
4. `queryOne()` - 45 edges
5. `next` - 45 edges
6. `react` - 24 edges
7. `PageHeader()` - 20 edges
8. `AlertBanner()` - 14 edges
9. `mysql2` - 14 edges
10. `scripts` - 14 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/auth/me/route.js → lib/auth.js
- `ModuleExcelDataPage()` --calls--> `AlertBanner()`  [EXTRACTED]
  app/templates/excel/page.js → components/AlertBanner.js
- `ModuleExcelDataPage()` --calls--> `PageHeader()`  [EXTRACTED]
  app/templates/excel/page.js → components/PageHeader.js
- `FillFormContent()` --calls--> `KcsMixExcelImporter()`  [EXTRACTED]
  app/fill/page.js → components/KcsMixExcelImporter.js
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js

## Import Cycles
- None detected.

## Communities (15 total, 1 thin omitted)

### Community 0 - "seed-fqc-forms.js"
Cohesion: 0.23
Nodes (18): buildFqc002Schema(), buildFqc003Schema(), buildFqc004Schema(), buildFqc005Schema(), buildFqc012Schema(), buildFqc013Schema(), buildFqc14StdSchema(), buildFqcAsfvSchema() (+10 more)

### Community 1 - "db.js"
Cohesion: 0.06
Nodes (38): dynamic, GET(), dynamic, GET(), dynamic, POST(), validateMagicBytes(), convertDocxToHtml() (+30 more)

### Community 2 - "next"
Cohesion: 0.07
Nodes (16): dynamic, GET(), metadata, RootLayout(), LoginFormContent(), LoginPage(), OrdersContent(), OrdersPage() (+8 more)

### Community 3 - "react"
Cohesion: 0.15
Nodes (23): FillSpecificTemplatePage(), Dashboard(), PrintLogsPage(), RecordsManagementPage(), RolesPermissionPage(), SettingsPage(), formatFileSize(), ManageTemplatesPage() (+15 more)

### Community 4 - "mysql2"
Cohesion: 0.07
Nodes (13): mysql2@^3.11.3, mysql2, mysql, mysql, mysql, mysql, DEPARTMENT_OPTIONS, mysql (+5 more)

### Community 5 - "templates/route.js"
Cohesion: 0.32
Nodes (7): IsoTemplatesPage(), TemplatesPage(), RegularTemplatesPage(), TemplateList(), isIsoTemplate(), ISO_TEMPLATE_CODES, isRegularTemplate()

### Community 6 - "getCurrentUser"
Cohesion: 0.08
Nodes (70): dynamic, getClientIdentifier(), loginAttempts, POST(), POST(), dynamic, GET(), DELETE() (+62 more)

### Community 7 - "package.json"
Cohesion: 0.06
Nodes (43): dependencies, bcryptjs@^2.4.3, bootstrap-icons@^1.11.3, cookie@^1.0.1, docx@^9.0.3, docxtemplater@^3.50.0, jsonwebtoken@^9.0.2, mammoth@^1.8.0 (+35 more)

### Community 8 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+6 more)

### Community 9 - "fill/page.js"
Cohesion: 0.26
Nodes (13): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), buildFqcTableSpec(), buildMixRows() (+5 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.14
Nodes (25): ModuleExcelDataPage(), getKcsMixSupport(), KcsMixExcelImporter(), clearSharedKcsMixData(), extractKcsMixValuesForKeys(), isSupportedExcelFileName(), KCS_MIX_ALL_HEADER_SPECS, KCS_MIX_COLUMN_MAP (+17 more)

### Community 12 - "test-scripts-regression.js"
Cohesion: 0.17
Nodes (8): { execSync }, initOrders, migrate, path, ROOT, seedDb, seedFqc, verifyTpl

### Community 14 - "test-order.cjs"
Cohesion: 0.27
Nodes (7): get(), http, post(), run(), http, request(), verifySecurity()

### Community 16 - "jsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, exclude, include

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `db.js`, `react`, `templates/route.js`, `getCurrentUser`, `package.json`, `fill/page.js`, `FqcTestingForm.js`?**
  _High betweenness centrality (0.355) - this node is a cross-community bridge._
- **Should `db.js` be split into smaller, more focused modules?**
  _Cohesion score 0.062409288824383166 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `seed-fqc-forms.js`, `db.js`, `getCurrentUser`, `package.json`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.07357357357357357 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `next`, `templates/route.js`, `package.json`, `fill/page.js`, `FqcTestingForm.js`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.1465149359886202 - nodes in this community are weakly interconnected._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._