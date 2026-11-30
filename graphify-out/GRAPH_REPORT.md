# Graph Report - phanmemxuatformiso  (2026-11-25)

## Corpus Check
- 84 files · ~88,992 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .7725edbd10a0426693e43de0e20eb7b7 1, .css 1)

## Summary
- 402 nodes · 931 edges · 19 communities (14 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2e9b9032`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- db.js
- next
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
- docx
- test-order.cjs
- puppeteer-core
- jsconfig.json
- react-dom@^18.3.1
- next.config.mjs

## God Nodes (most connected - your core abstractions)
1. `getCurrentUser()` - 68 edges
2. `query()` - 58 edges
3. `hasPermission()` - 53 edges
4. `queryOne()` - 45 edges
5. `next` - 43 edges
6. `react` - 22 edges
7. `PageHeader()` - 21 edges
8. `LoadingSpinner()` - 14 edges
9. `scripts` - 14 edges
10. `mysql2` - 14 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/auth/me/route.js → lib/auth.js
- `POST()` --calls--> `query()`  [EXTRACTED]
  app/api/auth/login/route.js → lib/db.js
- `POST()` --calls--> `queryOne()`  [EXTRACTED]
  app/api/auth/login/route.js → lib/db.js
- `POST()` --calls--> `signToken()`  [EXTRACTED]
  app/api/auth/switch/route.js → lib/auth.js
- `GET()` --calls--> `getCurrentUser()`  [EXTRACTED]
  app/api/records/[id]/export/route.js → lib/auth.js

## Import Cycles
- None detected.

## Communities (19 total, 5 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.16
Nodes (16): devDependencies, @types/bcryptjs@^2.4.6, @types/jsonwebtoken@^9.0.7, @types/node@^20.17.0, @types/react@^18.3.11, @types/react-dom@^18.3.1, typescript@^5.6.3, name (+8 more)

### Community 1 - "db.js"
Cohesion: 0.09
Nodes (28): dynamic, GET(), dynamic, GET(), dynamic, POST(), validateMagicBytes(), convertDocxToHtml() (+20 more)

### Community 2 - "next"
Cohesion: 0.07
Nodes (16): dynamic, GET(), metadata, RootLayout(), LoginFormContent(), LoginPage(), OrdersContent(), OrdersPage() (+8 more)

### Community 3 - "react"
Cohesion: 0.12
Nodes (29): DEPARTMENT_OPTIONS, FillFormContent(), FillFormPage(), getCleanFieldLabel(), isDepartmentField(), isSoPhieuField(), FillSpecificTemplatePage(), Dashboard() (+21 more)

### Community 4 - "mysql2"
Cohesion: 0.06
Nodes (16): mysql2@^3.11.3, mysql2, { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle }, fs, mysql, path, uploadDir, mysql (+8 more)

### Community 5 - "test-no-suffix-regression.js"
Cohesion: 0.07
Nodes (21): pizzip@^3.1.7, pizzip, assert, buildXlsxBuffer(), fs, path, PizZip, root (+13 more)

### Community 6 - "getCurrentUser"
Cohesion: 0.09
Nodes (65): POST(), dynamic, GET(), DELETE(), dynamic, GET(), PUT(), dynamic (+57 more)

### Community 7 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, bootstrap-icons@^1.11.3, docxtemplater@^3.50.0, jsonwebtoken@^9.0.2, mammoth@^1.8.0, next@^14.2.15, @popperjs/core@^2.11.8, react@^18.3.1 (+5 more)

### Community 8 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, build, db:init, db:migrate:dept-no, db:migrate:user-permissions, db:seed, db:seed:fqc, dev (+6 more)

### Community 9 - "seed-fqc-forms.js"
Cohesion: 0.23
Nodes (18): buildFqc002Schema(), buildFqc003Schema(), buildFqc004Schema(), buildFqc005Schema(), buildFqc012Schema(), buildFqc013Schema(), buildFqc14StdSchema(), buildFqcAsfvSchema() (+10 more)

### Community 10 - "FqcTestingForm.js"
Cohesion: 0.13
Nodes (25): IsoTemplatesPage(), TemplatesPage(), RegularTemplatesPage(), buildFqcTableSpec(), buildMixRows(), ConclusionToggle(), DateTextOrPickerInput(), FQC_TEMPLATE_CODES (+17 more)

### Community 11 - "login/route.js"
Cohesion: 0.20
Nodes (9): dynamic, getClientIdentifier(), loginAttempts, POST(), signToken(), bcryptjs@^2.4.3, bcryptjs, bcrypt (+1 more)

### Community 14 - "test-order.cjs"
Cohesion: 0.27
Nodes (7): get(), http, post(), run(), http, request(), verifySecurity()

### Community 16 - "jsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, exclude, include

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `db.js`, `react`, `getCurrentUser`, `dependencies`, `FqcTestingForm.js`, `login/route.js`?**
  _High betweenness centrality (0.328) - this node is a cross-community bridge._
- **Should `db.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0931174089068826 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `package.json`, `test-no-suffix-regression.js`, `getCurrentUser`, `seed-fqc-forms.js`, `login/route.js`?**
  _High betweenness centrality (0.177) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.07357357357357357 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `package.json`, `next`, `FqcTestingForm.js`, `dependencies`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.12424242424242424 - nodes in this community are weakly interconnected._
- **Should `mysql2` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._