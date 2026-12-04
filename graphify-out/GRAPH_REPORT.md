# Graph Report - phanmemxuatformiso  (2026-12-04)

## Corpus Check
- 86 files · ~101,131 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 429 nodes · 997 edges · 26 communities (22 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a79bfba3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- seed-fqc-forms.js
- docx-engine.js
- next
- react
- mysql2
- templates/route.js
- getCurrentUser
- package.json
- scripts
- fill/page.js
- FqcTestingForm.js
- dependencies
- test-scripts-regression.js
- export/route.js
- test-order.cjs
- login/route.js
- jsconfig.json
- test-no-suffix-regression.js
- test-fill-save-print-regression.js
- next.config.mjs
- create-sample-templates.js
- upload/route.js
- bootstrap
- docxtemplater
- cookie@^1.0.1
- puppeteer-core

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
- `FillFormContent()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  app/fill/page.js → components/LoadingSpinner.js
- `FillFormContent()` --calls--> `PageHeader()`  [EXTRACTED]
  app/fill/page.js → components/PageHeader.js
- `FillFormPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  app/fill/page.js → components/LoadingSpinner.js
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js

## Import Cycles
- None detected.

## Communities (26 total, 4 thin omitted)

### Community 0 - "seed-fqc-forms.js"
Cohesion: 0.23
Nodes (18): buildFqc002Schema(), buildFqc003Schema(), buildFqc004Schema(), buildFqc005Schema(), buildFqc012Schema(), buildFqc013Schema(), buildFqc14StdSchema(), buildFqcAsfvSchema() (+10 more)

### Community 1 - "docx-engine.js"
Cohesion: 0.32
Nodes (11): GET(), convertDocxToHtml(), escapeHtml(), fillDocxTemplate(), formatDisplayDate(), FQC_COMMON_DOTS, FQC_DATE_FIELDS, FQC_TEMPLATE_CODES (+3 more)

### Community 2 - "next"
Cohesion: 0.10
Nodes (13): metadata, RootLayout(), LoginFormContent(), LoginPage(), OrdersContent(), OrdersPage(), AppLayout(), BootstrapClient() (+5 more)

### Community 3 - "react"
Cohesion: 0.14
Nodes (22): FillSpecificTemplatePage(), Dashboard(), PrintLogsPage(), RecordsManagementPage(), RolesPermissionPage(), SettingsPage(), formatFileSize(), ManageTemplatesPage() (+14 more)

### Community 4 - "mysql2"
Cohesion: 0.08
Nodes (11): mysql2@^3.11.3, mysql2, mysql, mysql, mysql, mysql, DEPARTMENT_OPTIONS, mysql (+3 more)

### Community 5 - "templates/route.js"
Cohesion: 0.32
Nodes (7): IsoTemplatesPage(), TemplatesPage(), RegularTemplatesPage(), TemplateList(), isIsoTemplate(), ISO_TEMPLATE_CODES, isRegularTemplate()

### Community 6 - "getCurrentUser"
Cohesion: 0.08
Nodes (67): dynamic, GET(), POST(), dynamic, GET(), DELETE(), dynamic, GET() (+59 more)

### Community 7 - "package.json"
Cohesion: 0.16
Nodes (16): devDependencies, @types/bcryptjs@^2.4.6, @types/jsonwebtoken@^9.0.7, @types/node@^20.17.0, @types/react@^18.3.11, @types/react-dom@^18.3.1, typescript@^5.6.3, name (+8 more)

### Community 8 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+6 more)

### Community 9 - "fill/page.js"
Cohesion: 0.25
Nodes (13): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), buildFqcTableSpec(), buildMixRows() (+5 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.10
Nodes (37): ModuleExcelDataPage(), getKcsMixSupport(), KcsMixExcelImporter(), clearSharedKcsMixData(), extractKcsMixValuesForKeys(), isSupportedExcelFileName(), KCS_MIX_ALL_HEADER_SPECS, KCS_MIX_COLUMN_MAP (+29 more)

### Community 11 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, docx@^9.0.3, jsonwebtoken@^9.0.2, mammoth@^1.8.0, next@^14.2.15, pizzip@^3.1.7, @popperjs/core@^2.11.8, react@^18.3.1 (+9 more)

### Community 12 - "test-scripts-regression.js"
Cohesion: 0.17
Nodes (8): { execSync }, initOrders, migrate, path, ROOT, seedDb, seedFqc, verifyTpl

### Community 13 - "export/route.js"
Cohesion: 0.36
Nodes (5): dynamic, dynamic, GET(), findBrowserExecutable(), generatePdfFromHtml()

### Community 14 - "test-order.cjs"
Cohesion: 0.27
Nodes (7): get(), http, post(), run(), http, request(), verifySecurity()

### Community 15 - "login/route.js"
Cohesion: 0.20
Nodes (9): dynamic, getClientIdentifier(), loginAttempts, POST(), signToken(), bcryptjs@^2.4.3, bcryptjs, bcrypt (+1 more)

### Community 16 - "jsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, exclude, include

### Community 17 - "test-no-suffix-regression.js"
Cohesion: 0.20
Nodes (6): assert, fs, mysql, path, PizZip, root

### Community 18 - "test-fill-save-print-regression.js"
Cohesion: 0.22
Nodes (7): assert, fillDynamicPage, fillPage, fs, path, root, templateList

### Community 20 - "create-sample-templates.js"
Cohesion: 0.29
Nodes (5): { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle }, fs, mysql, path, uploadDir

### Community 21 - "upload/route.js"
Cohesion: 0.60
Nodes (4): dynamic, POST(), validateMagicBytes(), extractPlaceholdersFromDocx()

### Community 22 - "bootstrap"
Cohesion: 0.33
Nodes (4): bootstrap@^5.3.3, bootstrap-icons@^1.11.3, bootstrap, bootstrap-icons

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `react`, `templates/route.js`, `getCurrentUser`, `package.json`, `fill/page.js`, `FqcTestingForm.js`, `dependencies`, `export/route.js`, `login/route.js`, `upload/route.js`?**
  _High betweenness centrality (0.359) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.09659090909090909 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `seed-fqc-forms.js`, `getCurrentUser`, `package.json`, `login/route.js`, `test-no-suffix-regression.js`, `create-sample-templates.js`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.14114114114114115 - nodes in this community are weakly interconnected._
- **Why does `react` connect `next` to `react`, `templates/route.js`, `package.json`, `fill/page.js`, `FqcTestingForm.js`, `dependencies`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Should `getCurrentUser` be split into smaller, more focused modules?**
  _Cohesion score 0.08072707832130446 - nodes in this community are weakly interconnected._