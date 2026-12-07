# Graph Report - phanmemxuatformiso  (2026-12-07)

## Corpus Check
- 88 files · ~107,986 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 455 nodes · 1053 edges · 20 communities (16 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25f3220a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- docx-engine.js
- layout.js
- react
- mysql2
- test-footer-date-regression.js
- getCurrentUser
- dependencies
- scripts
- fill/page.js
- FqcTestingForm.js
- bcryptjs
- create-sample-templates.js
- test-no-suffix-regression.js
- test-order.cjs
- middleware.js
- jsconfig.json
- cookie@^1.0.1
- next.config.mjs

## God Nodes (most connected - your core abstractions)
1. `getCurrentUser()` - 68 edges
2. `query()` - 58 edges
3. `hasPermission()` - 53 edges
4. `queryOne()` - 45 edges
5. `next` - 45 edges
6. `react` - 24 edges
7. `PageHeader()` - 23 edges
8. `scripts` - 16 edges
9. `AlertBanner()` - 15 edges
10. `LoadingSpinner()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/auth/me/route.js → lib/auth.js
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

## Communities (20 total, 4 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.16
Nodes (16): devDependencies, @types/bcryptjs@^2.4.6, @types/jsonwebtoken@^9.0.7, @types/node@^20.17.0, @types/react@^18.3.11, @types/react-dom@^18.3.1, typescript@^5.6.3, name (+8 more)

### Community 1 - "docx-engine.js"
Cohesion: 0.09
Nodes (31): dynamic, GET(), dynamic, GET(), dynamic, POST(), validateMagicBytes(), convertDocxToHtml() (+23 more)

### Community 2 - "layout.js"
Cohesion: 0.18
Nodes (10): metadata, RootLayout(), AppLayout(), BootstrapClient(), Navbar(), Sidebar(), bootstrap@^5.3.3, bootstrap-icons@^1.11.3 (+2 more)

### Community 3 - "react"
Cohesion: 0.07
Nodes (34): FillSpecificTemplatePage(), LoginFormContent(), LoginPage(), OrdersContent(), OrdersPage(), Dashboard(), PrintLogsPage(), RecordsManagementPage() (+26 more)

### Community 4 - "mysql2"
Cohesion: 0.07
Nodes (30): mysql2@^3.11.3, mysql2, mysql, mysql, mysql, mysql, DEPARTMENT_OPTIONS, mysql (+22 more)

### Community 5 - "test-footer-date-regression.js"
Cohesion: 0.07
Nodes (21): assert, fs, path, { pathToFileURL }, root, TEMPLATES, assert, fillDynamicPage (+13 more)

### Community 6 - "getCurrentUser"
Cohesion: 0.08
Nodes (73): dynamic, getClientIdentifier(), loginAttempts, POST(), dynamic, GET(), POST(), dynamic (+65 more)

### Community 7 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, docxtemplater@^3.50.0, jsonwebtoken@^9.0.2, mammoth@^1.8.0, next@^14.2.15, @popperjs/core@^2.11.8, puppeteer-core@^23.6.0, react@^18.3.1 (+7 more)

### Community 8 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+8 more)

### Community 9 - "fill/page.js"
Cohesion: 0.29
Nodes (14): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), buildFqcTableSpec(), buildMixRows() (+6 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.09
Nodes (40): ModuleExcelDataPage(), getKcsMixSupport(), KcsMixExcelImporter(), clearSharedKcsMixData(), extractKcsMixValuesForKeys(), isSupportedExcelFileName(), KCS_MIX_ALL_HEADER_SPECS, KCS_MIX_COLUMN_MAP (+32 more)

### Community 11 - "bcryptjs"
Cohesion: 0.33
Nodes (4): bcryptjs@^2.4.3, bcryptjs, bcrypt, mysql

### Community 12 - "create-sample-templates.js"
Cohesion: 0.22
Nodes (7): docx@^9.0.3, docx, { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle }, fs, mysql, path, uploadDir

### Community 13 - "test-no-suffix-regression.js"
Cohesion: 0.18
Nodes (8): pizzip@^3.1.7, pizzip, assert, fs, mysql, path, PizZip, root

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

- **Why does `next` connect `getCurrentUser` to `package.json`, `docx-engine.js`, `layout.js`, `react`, `dependencies`, `fill/page.js`, `FqcTestingForm.js`, `middleware.js`, `logout/route.js`?**
  _High betweenness centrality (0.337) - this node is a cross-community bridge._
- **Should `docx-engine.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08710801393728224 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `package.json`, `getCurrentUser`, `bcryptjs`, `create-sample-templates.js`, `test-no-suffix-regression.js`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.07475678443420379 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `package.json`, `layout.js`, `dependencies`, `fill/page.js`, `FqcTestingForm.js`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.06956521739130435 - nodes in this community are weakly interconnected._
- **Should `test-footer-date-regression.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._