# Graph Report - phanmemxuatformiso  (2026-12-01)

## Corpus Check
- 85 files · ~90,727 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 405 nodes · 931 edges · 22 communities (15 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `71f1c0f7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- db.js
- layout.js
- react
- mysql2
- test-no-suffix-regression.js
- getCurrentUser
- dependencies
- scripts
- seed-fqc-forms.js
- FqcTestingForm.js
- login/route.js
- cookie@^1.0.1
- orders/page.js
- test-order.cjs
- login/page.js
- jsconfig.json
- docxtemplater
- middleware.js
- next.config.mjs
- mammoth

## God Nodes (most connected - your core abstractions)
1. `getCurrentUser()` - 68 edges
2. `query()` - 58 edges
3. `hasPermission()` - 53 edges
4. `queryOne()` - 45 edges
5. `next` - 43 edges
6. `react` - 23 edges
7. `PageHeader()` - 20 edges
8. `mysql2` - 14 edges
9. `scripts` - 14 edges
10. `AlertBanner()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `FillFormContent()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  app/fill/page.js → components/LoadingSpinner.js
- `FillFormContent()` --calls--> `PageHeader()`  [EXTRACTED]
  app/fill/page.js → components/PageHeader.js
- `FillFormPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  app/fill/page.js → components/LoadingSpinner.js
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js
- `GET()` --calls--> `hasPermission()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js

## Import Cycles
- None detected.

## Communities (22 total, 7 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.16
Nodes (16): devDependencies, @types/bcryptjs@^2.4.6, @types/jsonwebtoken@^9.0.7, @types/node@^20.17.0, @types/react@^18.3.11, @types/react-dom@^18.3.1, typescript@^5.6.3, name (+8 more)

### Community 1 - "db.js"
Cohesion: 0.09
Nodes (28): dynamic, GET(), dynamic, GET(), dynamic, POST(), validateMagicBytes(), convertDocxToHtml() (+20 more)

### Community 2 - "layout.js"
Cohesion: 0.22
Nodes (8): metadata, RootLayout(), AppLayout(), BootstrapClient(), Navbar(), Sidebar(), bootstrap@^5.3.3, bootstrap

### Community 3 - "react"
Cohesion: 0.09
Nodes (30): FillSpecificTemplatePage(), Dashboard(), PrintLogsPage(), RecordsManagementPage(), RolesPermissionPage(), SettingsPage(), IsoTemplatesPage(), formatFileSize() (+22 more)

### Community 4 - "mysql2"
Cohesion: 0.06
Nodes (16): mysql2@^3.11.3, mysql2, { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle }, fs, mysql, path, uploadDir, mysql (+8 more)

### Community 5 - "test-no-suffix-regression.js"
Cohesion: 0.11
Nodes (13): assert, fillDynamicPage, fillPage, fs, path, root, templateList, assert (+5 more)

### Community 6 - "getCurrentUser"
Cohesion: 0.08
Nodes (68): dynamic, GET(), POST(), dynamic, GET(), DELETE(), dynamic, GET() (+60 more)

### Community 7 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, bootstrap-icons@^1.11.3, docx@^9.0.3, jsonwebtoken@^9.0.2, next@^14.2.15, pizzip@^3.1.7, @popperjs/core@^2.11.8, puppeteer-core@^23.6.0 (+7 more)

### Community 8 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+6 more)

### Community 9 - "seed-fqc-forms.js"
Cohesion: 0.23
Nodes (18): buildFqc002Schema(), buildFqc003Schema(), buildFqc004Schema(), buildFqc005Schema(), buildFqc012Schema(), buildFqc013Schema(), buildFqc14StdSchema(), buildFqcAsfvSchema() (+10 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.10
Nodes (30): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), buildFqcTableSpec(), buildMixRows() (+22 more)

### Community 11 - "login/route.js"
Cohesion: 0.20
Nodes (9): dynamic, getClientIdentifier(), loginAttempts, POST(), signToken(), bcryptjs@^2.4.3, bcryptjs, bcrypt (+1 more)

### Community 14 - "test-order.cjs"
Cohesion: 0.27
Nodes (7): get(), http, post(), run(), http, request(), verifySecurity()

### Community 16 - "jsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, exclude, include

### Community 17 - "docxtemplater"
Cohesion: 0.33
Nodes (4): docxtemplater@^3.50.0, react-dom@^18.3.1, docxtemplater, react-dom

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `getCurrentUser` to `package.json`, `db.js`, `layout.js`, `react`, `dependencies`, `FqcTestingForm.js`, `login/route.js`, `orders/page.js`, `login/page.js`, `middleware.js`, `logout/route.js`?**
  _High betweenness centrality (0.344) - this node is a cross-community bridge._
- **Should `db.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0931174089068826 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `package.json`, `test-no-suffix-regression.js`, `getCurrentUser`, `seed-fqc-forms.js`, `login/route.js`?**
  _High betweenness centrality (0.178) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.08896103896103896 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `package.json`, `layout.js`, `dependencies`, `FqcTestingForm.js`, `orders/page.js`, `login/page.js`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Should `test-no-suffix-regression.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._