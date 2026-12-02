# Graph Report - phanmemxuatformiso  (2026-12-02)

## Corpus Check
- 86 files · ~95,346 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 420 nodes · 983 edges · 17 communities (14 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c4d19739`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- seed-fqc-forms.js
- db.js
- layout.js
- react
- mysql2
- templates/route.js
- getCurrentUser
- package.json
- scripts
- fill/page.js
- FqcTestingForm.js
- test-no-suffix-regression.js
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
7. `PageHeader()` - 20 edges
8. `AlertBanner()` - 14 edges
9. `mysql2` - 14 edges
10. `scripts` - 14 edges

## Surprising Connections (you probably didn't know these)
- `FillFormContent()` --calls--> `KcsMixExcelImporter()`  [EXTRACTED]
  app/fill/page.js → components/KcsMixExcelImporter.js
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js
- `GET()` --calls--> `hasPermission()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js
- `GET()` --calls--> `queryOne()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/db.js
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/records/[id]/print/route.js → lib/auth.js

## Import Cycles
- None detected.

## Communities (17 total, 3 thin omitted)

### Community 0 - "seed-fqc-forms.js"
Cohesion: 0.23
Nodes (18): buildFqc002Schema(), buildFqc003Schema(), buildFqc004Schema(), buildFqc005Schema(), buildFqc012Schema(), buildFqc013Schema(), buildFqc14StdSchema(), buildFqcAsfvSchema() (+10 more)

### Community 1 - "db.js"
Cohesion: 0.07
Nodes (33): dynamic, GET(), dynamic, GET(), dynamic, POST(), validateMagicBytes(), convertDocxToHtml() (+25 more)

### Community 2 - "layout.js"
Cohesion: 0.22
Nodes (8): metadata, RootLayout(), AppLayout(), BootstrapClient(), Navbar(), Sidebar(), bootstrap@^5.3.3, bootstrap

### Community 3 - "react"
Cohesion: 0.09
Nodes (27): FillSpecificTemplatePage(), LoginFormContent(), LoginPage(), OrdersContent(), OrdersPage(), Dashboard(), PrintLogsPage(), RecordsManagementPage() (+19 more)

### Community 4 - "mysql2"
Cohesion: 0.07
Nodes (13): mysql2@^3.11.3, mysql2, mysql, mysql, mysql, mysql, DEPARTMENT_OPTIONS, mysql (+5 more)

### Community 5 - "templates/route.js"
Cohesion: 0.32
Nodes (7): IsoTemplatesPage(), TemplatesPage(), RegularTemplatesPage(), TemplateList(), isIsoTemplate(), ISO_TEMPLATE_CODES, isRegularTemplate()

### Community 6 - "getCurrentUser"
Cohesion: 0.08
Nodes (73): dynamic, getClientIdentifier(), loginAttempts, POST(), dynamic, GET(), POST(), dynamic (+65 more)

### Community 7 - "package.json"
Cohesion: 0.07
Nodes (42): dependencies, bcryptjs@^2.4.3, bootstrap-icons@^1.11.3, cookie@^1.0.1, docx@^9.0.3, docxtemplater@^3.50.0, jsonwebtoken@^9.0.2, mammoth@^1.8.0 (+34 more)

### Community 8 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+6 more)

### Community 9 - "fill/page.js"
Cohesion: 0.26
Nodes (14): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), buildFqcTableSpec(), buildMixRows() (+6 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.12
Nodes (29): ModuleExcelDataPage(), getKcsMixSupport(), KcsMixExcelImporter(), clearSharedKcsMixData(), extractKcsMixValuesForKeys(), isSupportedExcelFileName(), KCS_MIX_ALL_HEADER_SPECS, KCS_MIX_FQC005_V2_ASFV_NEGATIVE_COLUMNS (+21 more)

### Community 11 - "test-no-suffix-regression.js"
Cohesion: 0.11
Nodes (13): assert, fillDynamicPage, fillPage, fs, path, root, templateList, assert (+5 more)

### Community 14 - "test-order.cjs"
Cohesion: 0.27
Nodes (7): get(), http, post(), run(), http, request(), verifySecurity()

### Community 16 - "jsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, exclude, include

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `getCurrentUser` to `db.js`, `layout.js`, `react`, `templates/route.js`, `package.json`, `fill/page.js`, `FqcTestingForm.js`, `middleware.js`, `logout/route.js`?**
  _High betweenness centrality (0.356) - this node is a cross-community bridge._
- **Should `db.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07439613526570048 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `seed-fqc-forms.js`, `db.js`, `getCurrentUser`, `package.json`, `test-no-suffix-regression.js`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.09254901960784313 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `layout.js`, `templates/route.js`, `package.json`, `fill/page.js`, `FqcTestingForm.js`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `getCurrentUser` be split into smaller, more focused modules?**
  _Cohesion score 0.07732784259894761 - nodes in this community are weakly interconnected._