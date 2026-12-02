# Graph Report - phanmemxuatformiso  (2026-12-01)

## Corpus Check
- 86 files · ~92,221 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 412 nodes · 965 edges · 19 communities (16 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a650b06a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- db.js
- next
- react
- mysql2
- templates/route.js
- getCurrentUser
- dependencies
- scripts
- fill/page.js
- FqcTestingForm.js
- bcryptjs
- test-scripts-regression.js
- bootstrap
- test-order.cjs
- jsonwebtoken
- jsconfig.json
- react-dom@^18.3.1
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
- `IsoTemplatesPage()` --calls--> `TemplateList()`  [EXTRACTED]
  app/templates/iso/page.js → components/TemplateList.js

## Import Cycles
- None detected.

## Communities (19 total, 3 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.16
Nodes (16): devDependencies, @types/bcryptjs@^2.4.6, @types/jsonwebtoken@^9.0.7, @types/node@^20.17.0, @types/react@^18.3.11, @types/react-dom@^18.3.1, typescript@^5.6.3, name (+8 more)

### Community 1 - "db.js"
Cohesion: 0.06
Nodes (38): dynamic, GET(), dynamic, GET(), dynamic, POST(), validateMagicBytes(), convertDocxToHtml() (+30 more)

### Community 2 - "next"
Cohesion: 0.08
Nodes (14): dynamic, GET(), metadata, RootLayout(), LoginFormContent(), LoginPage(), OrdersContent(), OrdersPage() (+6 more)

### Community 3 - "react"
Cohesion: 0.15
Nodes (23): FillSpecificTemplatePage(), Dashboard(), PrintLogsPage(), RecordsManagementPage(), RolesPermissionPage(), SettingsPage(), formatFileSize(), ManageTemplatesPage() (+15 more)

### Community 4 - "mysql2"
Cohesion: 0.07
Nodes (29): mysql2@^3.11.3, mysql2, mysql, mysql, mysql, mysql, DEPARTMENT_OPTIONS, mysql (+21 more)

### Community 5 - "templates/route.js"
Cohesion: 0.22
Nodes (10): dynamic, GET(), POST(), IsoTemplatesPage(), TemplatesPage(), RegularTemplatesPage(), TemplateList(), isIsoTemplate() (+2 more)

### Community 6 - "getCurrentUser"
Cohesion: 0.08
Nodes (67): dynamic, getClientIdentifier(), loginAttempts, POST(), POST(), dynamic, GET(), DELETE() (+59 more)

### Community 7 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, bootstrap-icons@^1.11.3, cookie@^1.0.1, docx@^9.0.3, docxtemplater@^3.50.0, mammoth@^1.8.0, next@^14.2.15, pizzip@^3.1.7 (+11 more)

### Community 8 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+6 more)

### Community 9 - "fill/page.js"
Cohesion: 0.26
Nodes (13): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), buildFqcTableSpec(), buildMixRows() (+5 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.16
Nodes (20): ModuleExcelDataPage(), getKcsMixSupport(), KcsMixExcelImporter(), clearSharedKcsMixData(), isSupportedExcelFileName(), KCS_MIX_COLUMN_MAP, KCS_MIX_NEGATIVE_COLUMNS, KCS_MIX_POSITIVE_COLUMNS (+12 more)

### Community 11 - "bcryptjs"
Cohesion: 0.33
Nodes (4): bcryptjs@^2.4.3, bcryptjs, bcrypt, mysql

### Community 12 - "test-scripts-regression.js"
Cohesion: 0.17
Nodes (8): { execSync }, initOrders, migrate, path, ROOT, seedDb, seedFqc, verifyTpl

### Community 13 - "bootstrap"
Cohesion: 0.33
Nodes (4): bootstrap@^5.3.3, xlsx@^0.18.5, bootstrap, xlsx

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

- **Why does `next` connect `next` to `package.json`, `db.js`, `react`, `templates/route.js`, `getCurrentUser`, `dependencies`, `fill/page.js`, `FqcTestingForm.js`?**
  _High betweenness centrality (0.354) - this node is a cross-community bridge._
- **Should `db.js` be split into smaller, more focused modules?**
  _Cohesion score 0.062409288824383166 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `package.json`, `db.js`, `bcryptjs`, `getCurrentUser`?**
  _High betweenness centrality (0.174) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.0773109243697479 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `package.json`, `next`, `templates/route.js`, `dependencies`, `fill/page.js`, `FqcTestingForm.js`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.1465149359886202 - nodes in this community are weakly interconnected._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.06868686868686869 - nodes in this community are weakly interconnected._