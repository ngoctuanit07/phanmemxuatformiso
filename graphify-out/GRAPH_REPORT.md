# Graph Report - phanmemxuatformiso  (2026-12-07)

## Corpus Check
- 87 files · ~103,487 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 444 nodes · 1032 edges · 17 communities (13 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2919545a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- seed-fqc-forms.js
- docx-engine.js
- layout.js
- react
- mysql2
- test-footer-date-regression.js
- getCurrentUser
- package.json
- scripts
- fill/page.js
- FqcTestingForm.js
- orders/page.js
- test-order.cjs
- jsconfig.json
- middleware.js
- next.config.mjs

## God Nodes (most connected - your core abstractions)
1. `getCurrentUser()` - 68 edges
2. `query()` - 58 edges
3. `hasPermission()` - 53 edges
4. `queryOne()` - 45 edges
5. `next` - 45 edges
6. `react` - 24 edges
7. `PageHeader()` - 23 edges
8. `AlertBanner()` - 15 edges
9. `scripts` - 15 edges
10. `LoadingSpinner()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js
- `GET()` --calls--> `hasPermission()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js
- `GET()` --calls--> `queryOne()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/db.js
- `ModuleExcelDataPage()` --calls--> `AlertBanner()`  [EXTRACTED]
  app/templates/excel/page.js → components/AlertBanner.js
- `ModuleExcelDataPage()` --calls--> `PageHeader()`  [EXTRACTED]
  app/templates/excel/page.js → components/PageHeader.js

## Import Cycles
- None detected.

## Communities (17 total, 4 thin omitted)

### Community 0 - "seed-fqc-forms.js"
Cohesion: 0.23
Nodes (18): buildFqc002Schema(), buildFqc003Schema(), buildFqc004Schema(), buildFqc005Schema(), buildFqc012Schema(), buildFqc013Schema(), buildFqc14StdSchema(), buildFqcAsfvSchema() (+10 more)

### Community 1 - "docx-engine.js"
Cohesion: 0.09
Nodes (31): dynamic, GET(), dynamic, GET(), dynamic, POST(), validateMagicBytes(), convertDocxToHtml() (+23 more)

### Community 2 - "layout.js"
Cohesion: 0.22
Nodes (8): metadata, RootLayout(), AppLayout(), BootstrapClient(), Navbar(), Sidebar(), bootstrap@^5.3.3, bootstrap

### Community 3 - "react"
Cohesion: 0.08
Nodes (32): FillSpecificTemplatePage(), LoginFormContent(), LoginPage(), Dashboard(), PrintLogsPage(), RecordsManagementPage(), RolesPermissionPage(), SettingsPage() (+24 more)

### Community 4 - "mysql2"
Cohesion: 0.06
Nodes (18): mysql2@^3.11.3, mysql2, { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle }, fs, mysql, path, uploadDir, mysql (+10 more)

### Community 5 - "test-footer-date-regression.js"
Cohesion: 0.06
Nodes (23): pizzip@^3.1.7, pizzip, assert, fillDynamicPage, fillPage, fs, path, root (+15 more)

### Community 6 - "getCurrentUser"
Cohesion: 0.08
Nodes (73): dynamic, getClientIdentifier(), loginAttempts, POST(), dynamic, GET(), POST(), dynamic (+65 more)

### Community 7 - "package.json"
Cohesion: 0.07
Nodes (41): dependencies, bcryptjs@^2.4.3, bootstrap-icons@^1.11.3, cookie@^1.0.1, docx@^9.0.3, docxtemplater@^3.50.0, jsonwebtoken@^9.0.2, mammoth@^1.8.0 (+33 more)

### Community 8 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+7 more)

### Community 9 - "fill/page.js"
Cohesion: 0.29
Nodes (13): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), buildFqcTableSpec(), buildMixRows() (+5 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.10
Nodes (38): ModuleExcelDataPage(), getKcsMixSupport(), KcsMixExcelImporter(), clearSharedKcsMixData(), extractKcsMixValuesForKeys(), isSupportedExcelFileName(), KCS_MIX_ALL_HEADER_SPECS, KCS_MIX_COLUMN_MAP (+30 more)

### Community 14 - "test-order.cjs"
Cohesion: 0.27
Nodes (7): get(), http, post(), run(), http, request(), verifySecurity()

### Community 16 - "jsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, exclude, include

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `getCurrentUser` to `docx-engine.js`, `layout.js`, `react`, `package.json`, `fill/page.js`, `FqcTestingForm.js`, `orders/page.js`, `middleware.js`, `logout/route.js`?**
  _High betweenness centrality (0.341) - this node is a cross-community bridge._
- **Should `docx-engine.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08710801393728224 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `seed-fqc-forms.js`, `test-footer-date-regression.js`, `getCurrentUser`, `package.json`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.08240794856808883 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `layout.js`, `package.json`, `fill/page.js`, `FqcTestingForm.js`, `orders/page.js`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.05555555555555555 - nodes in this community are weakly interconnected._
- **Should `test-footer-date-regression.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._