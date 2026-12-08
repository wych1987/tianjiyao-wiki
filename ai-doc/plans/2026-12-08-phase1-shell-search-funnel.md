# Phase 1: Shell, Navigation, Search & 3-Tier Funnel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the monolithic 1,354-line `docs/_layouts/default.html` shell with a modular Jekyll 3-column reading layout, build-time full-site search (`⌘K`), visual homepage hub, unified root fallback theme, and a non-repetitive 3-tier `tianjiyao.com` funnel with strict YMYL isolation.

**Architecture:** Keep Jekyll 4.3+ in `docs/` (`docs/_config.yml` + `.github/workflows/jekyll.yml`) unchanged at deploy time while decomposing templates into `docs/_data/` + `docs/_includes/` + `docs/assets/css/` + `docs/assets/js/wiki-core.js` and adding `docs/search.json`. All new contracts (navigation completeness, CTA route resolution, search index exclusions, YMYL suppression, and internal link integrity) are verified by Node `node:test` assertions plus `generate-sitemap.js`.

**Tech Stack:** Jekyll 4.3+ / Liquid, Vanilla CSS (Design Tokens + Grid/Flex), Vanilla ES6 JS (`defer`), YAML (`docs/_data/`), Node 22 (`node:test`, `yaml`, `glob`).

**Spec:** [wiki-redesign-design-plan.md](file:///Users/yunchen/.gemini/antigravity/brain/1fff2e34-797d-4e9e-8803-6857431fcaff/wiki-redesign-design-plan.md)

## Global Constraints

- Publishing source is `docs/` via `.github/workflows/jekyll.yml` (pure Jekyll `~> 4.3` with `jekyll-relative-links`, `jekyll-sitemap`, `jekyll-seo-tag`; no external bundler or Node frontend build step). Production deploys `docs/_site` at `/`; `_data/`, `_includes/`, and `search.json` live strictly in `docs/`, while root `index.html` only receives a token sync for fallback safety.
- Preserve all existing `.html` / directory URLs and `permalink:` rules; never break existing canonicals or GA4 `G-YY5JFZSDNE` measurement ID.
- Preserve visual palette tokens (`--wiki-bg: #f4efe2`, `--wiki-surface: #fffdf9`, `--wiki-text: #400101`, `--wiki-muted: #6a5240`, `--wiki-accent: #8e5b2f`, `--wiki-highlight: #a64141`).
- Strict YMYL isolation: the 15 health/medical/recovery/stress/burnout pages (`is_health_ymyl`) plus `about.md` and `404.html` must never render promotional main-site cards (`site-cta`, `inline-tool-card`, `toc-tool-card`, `wiki-callout-bar`, or `page-header-cta`).
- Never fabricate academic citations or unverified external endorsements (per `docs/about.md`).
- Never overwrite manual FAQ sections blindly: auto-rendered `faq-section.html` must suppress itself when the article body already contains a manual FAQ heading (`常见问题` / `FAQ`).

## Review Focus

- `docs/search.json` Liquid loop leaking non-article pages (`404.html`, `feed.xml`, `robots.txt`, `sitemap.xml`, `bazi/ten-gods-enhanced.html`, `docs/bazi/introduction.html`, `noindex: true`) into client search results.
- Duplicate FAQ rendering on the 16 existing pages that define both YAML `faqs:` and a manual `## 常见问题解答` heading in Markdown body.
- Inline promotional main-site links inside `docs/yijing/health-divination.md` bypassing `suppress_site_cta` layout guards.
- Mobile (`< 960px`) header wrapping into multiple sticky rows or drawer failing to lock background scroll / close on `Escape`.
- TOC anchor generation colliding on duplicate Chinese subheadings (e.g. multiple `### 1. 概念` headings across sections) or failing to exclude headings inside `<aside>` / `<nav>`.

---

### Task 1: Navigation & CTA Routing Data Contracts (`docs/_data/`)

**Files:**
- Create: `docs/_data/nav.yml`
- Create: `docs/_data/cta_routes.yml`
- Test: `tests/phase1-contracts.test.js`

**Interfaces:**
- Consumes: All 162 Markdown files under `docs/` (`bazi/`, `ziwei/`, `yijing/`, `theory/`, `practice/`, `ai/`, root).
- Produces:
  - `site.data.nav.modules`: array of `{ slug, title, short_title, url, summary, groups: [{ label, items: [{ path, title, url, level, read_time }] }] }`
  - `site.data.nav.main_site_tools`: array of `{ id, label, desc, url, slot }`
  - `site.data.cta_routes.exact`: map keyed by `page.path` -> `{ cta_topic, cta_heading, cta_description, cta_primary_url, cta_primary_label, cta_secondary_type, cta_secondary_url, cta_secondary_label, cta_mode }`
  - `site.data.cta_routes.prefixes` & `site.data.cta_routes.defaults`: fallback tables keyed by path prefix / module slug.

- [ ] **Step 1: Write the failing contract test for `nav.yml` and `cta_routes.yml`**

Create `tests/phase1-contracts.test.js` asserting:
1. `docs/_data/nav.yml` defines all 6 modules (`bazi`, `ziwei`, `yijing`, `theory`, `practice`, `ai`) and `main_site_tools` (5 entries).
2. Every non-root Knowledge `.md` file under `docs/{bazi,ziwei,yijing,theory,practice,ai}/` appears at least once in `nav.yml` `modules[].groups[].items[].path` with valid `level` (`入门|方法|专题|案例|工程规范|索引`) and numeric `read_time > 0`.
3. `docs/_data/cta_routes.yml` resolves a non-empty `cta_primary_url` on `https://tianjiyao.com/...` for every non-YMYL, non-`about.md` page either via page frontmatter or `cta_routes.yml` `exact`/`prefixes`/`defaults`, and `practice/*` default does NOT force career/wealth pages to `ai-divination`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/phase1-contracts.test.js`
Expected: FAIL (`ENOENT: no such file or directory, open 'docs/_data/nav.yml'`)

- [ ] **Step 3: Author `docs/_data/nav.yml` and `docs/_data/cta_routes.yml`**

- Populate `docs/_data/nav.yml` with the exact ordered curriculum for all 6 modules (aligning item order with each module's `index.md` / `complete-index.md`), plus the 5 verified `main_site_tools` (`/zh/bazi`, `/zh/ziwei`, `/zh/ai-divination`, `/zh/hepan`, `/zh/64-gua`).
- Populate `docs/_data/cta_routes.yml` with deterministic topic/prefix/default mappings covering all 64 pages lacking frontmatter `cta_primary_url` (e.g., `theory/*` matched to Bazi/Ziwei/Yijing by topic, `ai/*` using `cta_mode: light`, `practice/career*|wealth*|income*|offer*|entrepreneurship*|big-platform*|jump-again*|side-income*` -> `/zh/bazi`, `practice/*marriage*|*compatibility*|*relationship*` -> `/zh/hepan`, `practice/learning-map.md|glossary-index.md|case-library.md` -> `/zh`). Note explicitly in comments any deep subpaths pending live HTTP 200 verification.

- [ ] **Step 4: Run contract test to verify it passes**

Run: `node --test tests/phase1-contracts.test.js`
Expected: PASS (all 160 module pages mapped in `nav.yml`; 0 unresolved non-YMYL CTA routes)

- [ ] **Step 5: Commit**

```bash
git add docs/_data/nav.yml docs/_data/cta_routes.yml tests/phase1-contracts.test.js
git commit -m "feat(data): add structured module navigation and CTA routing tables"
```

---

### Task 2: Split Design Tokens, Responsive 3-Column Shell CSS & Search Index (`docs/search.json`)

**Files:**
- Create: `docs/assets/css/tokens.css`
- Create: `docs/assets/css/layout.css`
- Create: `docs/assets/css/widgets.css`
- Create: `docs/search.json`
- Modify: `docs/_config.yml` (add `search.json` to `include:` if needed; verify exclusions)
- Modify: `tests/phase1-contracts.test.js`

**Interfaces:**
- Produces:
  - CSS variables in `tokens.css` (`--wiki-bg`, `--wiki-surface`, `--wiki-text`, `--wiki-muted`, `--wiki-accent`, `--wiki-highlight`, `--wiki-radius-*`, `--wiki-shell-max: 1380px`, `--wiki-prose-max: 760px`).
  - Layout classes in `layout.css`: `.wiki-header`, `.wiki-nav`, `.wiki-main-dropdown`, `.wiki-drawer`, `.wiki-shell--home`, `.wiki-shell--hub`, `.wiki-shell--article` (3-column CSS Grid: `260px minmax(0, 760px) 220px` at `>= 1200px`, 2-column without right TOC at `960px–1199px`, single column with drawer at `< 960px`), `.wiki-sidebar`, `.wiki-prose`, `.wiki-toc`, `.wiki-prev-next`, `.wiki-search-modal`.
  - Component classes in `widgets.css`: `.wiki-faq-list`, `.wiki-callout-bar`, `.site-cta`, `.ymyl-disclaimer`, `.wiki-module-grid`, `.wiki-tool-matrix`, `.trigram-calc-widget` (preserved compatibility), `.wiki-tool-card`.
  - `docs/search.json` Liquid template generating JSON array of `{ title, url, section, section_slug, level, keywords, summary, faqs }`.

- [ ] **Step 1: Add failing tests for `search.json` exclusion rules and CSS modular files**

Append assertions to `tests/phase1-contracts.test.js`:
1. `tokens.css`, `layout.css`, `widgets.css` exist and preserve `#f4efe2` / `#400101` / `#a64141` tokens without any external CDN `@import`.
2. `docs/search.json` starts with Jekyll frontmatter (`layout: null`), iterates `site.pages`, and explicitly excludes `noindex`, `404.html`, `feed.xml`, `sitemap.xml`, `robots.txt`, `ten-gods-enhanced.html`, and `docs/bazi/introduction.html`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/phase1-contracts.test.js`
Expected: FAIL (`docs/search.json` missing)

- [ ] **Step 3: Create `tokens.css`, `layout.css`, `widgets.css`, and `docs/search.json`**

- Migrate & refine styles out of `docs/_layouts/default.html` lines 408–1119 into `tokens.css`, `layout.css`, and `widgets.css`. Ensure `pre`, `table`, `blockquote`, `img`, `figure`, and `<960px` drawer media queries never overflow horizontally (`overflow-x: auto` on tables/code, `max-width: 100%` on figures).
- Implement `docs/search.json` with `layout: null` and strict `where_exp` filters so only indexable `.md` pages (`p.path contains '.md'` and `p.noindex != true` and `p.path != 'README.md'` and `p.path != 'SEO_IMPLEMENTATION_GUIDE.md'`) are serialized using `jsonify`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/phase1-contracts.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add docs/assets/css/tokens.css docs/assets/css/layout.css docs/assets/css/widgets.css docs/search.json docs/_config.yml tests/phase1-contracts.test.js
git commit -m "feat(ui): split modular stylesheets and add Jekyll search index"
```

---

### Task 3: Core Client Runtime (`docs/assets/js/wiki-core.js`)

**Files:**
- Create: `docs/assets/js/wiki-core.js`
- Test: `tests/wiki-core.test.js`

**Interfaces:**
- Produces:
  - Pure testable functions (exported when `typeof module !== 'undefined'`):
    - `scoreSearchItem(item, query)` -> `number` (title weight 10, keyword weight 6, faq weight 4, summary weight 2)
    - `searchItems(items, query, sectionFilter)` -> sorted matching items + `intentToolBanner` (`'bazi' | 'ziwei' | 'liuyao' | 'hepan' | null`)
    - `slugifyHeading(text, seenMap)` -> unique deterministic DOM `id`
    - `buildMainSiteUrl(rawHref, pageMeta, slot)` -> decorated `URL` string with `utm_source=wiki`, `utm_medium=internal-referral`, `utm_campaign`, `utm_content`, `utm_term`, `wiki_page`
  - Browser bootstrap attached on `DOMContentLoaded`:
    - `window.TianjiyaoWiki = { decorateLinks, trackEvent, openSearch, closeSearch }`
    - `window.decorateTianjiyaoLinks = decorateLinks` (backwards compatible with `hexagram-lookup.js`)

- [ ] **Step 1: Write failing unit tests for search scoring, intent detection, TOC ID deduplication, and UTM decoration**

Create `tests/wiki-core.test.js` covering:
1. `scoreSearchItem` ranks exact title matches above keyword/summary matches; `searchItems` filters by `sectionFilter` (`'bazi'`) and returns `intentToolBanner: 'bazi'` when query includes `"排盘"` or `"算八字"`.
2. `slugifyHeading` produces unique IDs when two `<h3>` headings share identical text (`"核心规则"` -> `"核心规则"`, `"核心规则-2"`).
3. `buildMainSiteUrl` preserves existing query params if `utm_source` is already set, otherwise sets all 6 tracking params (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `wiki_page`).

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/wiki-core.test.js`
Expected: FAIL (`Cannot find module '../docs/assets/js/wiki-core.js'`)

- [ ] **Step 3: Implement `docs/assets/js/wiki-core.js`**

- Implement pure search, slugifier, and URL decorator functions first; guard browser DOM init (`initSearchModal`, `initMobileDrawer`, `initMainDropdown`, `initTocScrollSpy`, `decorateLinks`) under `if (typeof document !== 'undefined')`.
- Ensure TOC scanner ONLY queries `.wiki-prose h2, .wiki-prose h3` (never headings inside `<aside>` or `<nav>`), handles `⌘K` / `Ctrl+K` / `Escape`, and fires GA4 events (`wiki_main_site_click`, `wiki_search_query`, `wiki_toc_navigate`) when `typeof window.gtag === 'function'`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/wiki-core.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add docs/assets/js/wiki-core.js tests/wiki-core.test.js
git commit -m "feat(js): implement core search, TOC scroll-spy, drawer, and UTM tracking"
```

---

### Task 4: Modular Jekyll Includes & 3-Archetype Layout (`docs/_includes/*` & `docs/_layouts/default.html`)

**Files:**
- Create: `docs/_includes/head.html`
- Create: `docs/_includes/header.html`
- Create: `docs/_includes/sidebar.html`
- Create: `docs/_includes/toc.html`
- Create: `docs/_includes/faq-section.html`
- Create: `docs/_includes/site-cta.html`
- Modify: `docs/_layouts/default.html` (replace 1,354-line monolith with clean ~140-line layout assembler)
- Modify: `tests/phase1-contracts.test.js`

**Interfaces:**
- Consumes: `site.data.nav`, `site.data.cta_routes`, `assets/css/{base,tokens,layout,widgets}.css`, `assets/js/wiki-core.js`.
- Produces: Three clean layout archetypes (`home`, `hub`, `article`) rendered via `docs/_layouts/default.html` with deduplicated 3-tier funnel & YMYL/FAQ guards.

- [ ] **Step 1: Add failing layout contract assertions to `tests/phase1-contracts.test.js`**

Verify:
1. `docs/_layouts/default.html` is `< 250` lines, delegates to `_includes/*.html`, and does NOT render `page-header-cta` or duplicate `wiki-inline-tool-card` reusing `cta_heading` / `site-cta` copy.
2. `docs/_includes/faq-section.html` checks `page.faqs` size AND guards against duplicating manual `常见问题` / `FAQ` headings already in `content`.
3. `docs/_includes/site-cta.html` and `docs/_includes/toc.html` strictly respect `suppress_site_cta` (`page.hide_site_cta or is_health_ymyl or page.noindex`) and compute `prev_item` / `next_item` cleanly from `site.data.nav`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/phase1-contracts.test.js`
Expected: FAIL (`_includes/head.html` missing; `default.html` exceeds 250 lines)

- [ ] **Step 3: Implement `_includes/*.html` and refactor `docs/_layouts/default.html`**

- `_includes/head.html`: preserve all meta tags, OG/Twitter tags, Organization/WebPage/Article/BreadcrumbList/FAQPage JSON-LD, canonical, RSS, PNG favicons, GA4, and link `base.css`, `tokens.css`, `layout.css`, `widgets.css`.
- `_includes/header.html`: sticky single-row header with 6 module links, `⌘K` search button + modal markup, 「主站工具 ▾」 dropdown (`nav-dropdown`, **suppressed completely when `suppress_site_cta` is true** so health/YMYL pages show purely internal navigation), and `<960px` slide-out drawer.
- `_includes/sidebar.html`: renders active module's groups from `site.data.nav.modules`, highlights current page, and resolves `prev_item` / `next_item` for `.wiki-prev-next`.
- `_includes/toc.html`: sticky right TOC container `#wiki-toc-list` + single compact `.toc-mini-cta` (`data-cta-slot="toc-mini"`, omitted when `suppress_site_cta` is true).
- `_includes/faq-section.html`: renders accessible `<details class="wiki-faq-item">` items from `page.faqs` ONLY when `content` does not already contain manual `常见问题` or `FAQ` headings.
- `_includes/site-cta.html`: resolves effective CTA from `page.cta_*` -> `site.data.cta_routes.exact[page.path]` -> `prefixes` -> `defaults`, rendering Primary Main-Site Tool CTA + Secondary Continuous Wiki Reading CTA (falling back to internal next-lesson/module index when `cta_secondary_type == 'internal'` or `cta_secondary_url` was previously external `/zh/learn`), and suppresses completely when `suppress_site_cta` is true.
- `docs/_layouts/default.html`: computes `layout_mode` (`home` / `hub` / `article`), `is_health_ymyl`, `suppress_site_cta`, injects `window.__WIKI_PAGE_META__` JSON script tag for `wiki-core.js`, and renders clean layout shells + `wiki-core.js` (`defer`).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/phase1-contracts.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add docs/_includes/ docs/_layouts/default.html tests/phase1-contracts.test.js
git commit -m "feat(layout): modularize Jekyll includes and 3-column reading shell"
```

---

### Task 5: Homepage Visual Rebuild, YMYL Inline Scrub, Broken Link & Asset Cleanup

**Files:**
- Modify: `docs/index.md` (`layout_mode: home`, 6-section portal + mount slot `<div id="wiki-system-router-mount" data-widget="system-router"></div>`)
- Modify: `docs/yijing/bagua.md:28-47` (remove hand-coded duplicate `.wiki-callout-bar` so page isn't overloaded with 7 CTAs)
- Modify: `docs/yijing/health-divination.md:1-40` (set `hide_site_cta: true` explicitly and replace inline promotional `ai-divination` / `liuyao-guide` links in intro paragraph with internal boundary link to `repeated-divination-guidelines.md` & `../practice/medical-decision-support-framework.md`)
- Modify: `docs/about.md:44` & `docs/ziwei/stars.md:271` (use relative `.md` links `practice/scientific-perspective.md` and `../about.md` so `analyze-docs.js` & `jekyll-relative-links` pass uniformly)
- Modify: `index.html` (re-theme fallback jump card from `#155799` blue to `#f4efe2` / `#400101` / `#a64141`)
- Remove (after confirming unused): `docs/favicon-bagua.svg`, `docs/favicon-mystic-tech.svg`, `docs/favicon-simple.svg`, `docs/favicon.svg`, `docs/logo.png` (8.6MB unreferenced binaries; check references first!)
- Test: `tests/phase1-contracts.test.js`

- [ ] **Step 1: Add regression tests checking homepage mode, YMYL inline link scrubbing, and asset weight**

Append assertions to `tests/phase1-contracts.test.js`:
1. `docs/index.md` specifies `layout_mode: home` and includes `.wiki-module-grid` + `#wiki-system-router-mount`.
2. `docs/yijing/bagua.md` no longer contains hardcoded `<div class="wiki-callout-bar">`.
3. None of the 15 `is_health_ymyl` files contain `tianjiyao.com` links inside their Markdown body.
4. No unreferenced file in `docs/` (outside `assets/` or `node_modules`) exceeds `500KB`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/phase1-contracts.test.js`
Expected: FAIL on all 4 new assertions

- [ ] **Step 3: Apply homepage, YMYL, link, fallback theme, and asset cleanup updates**

- Rewrite `docs/index.md` cleanly using semantic HTML/Markdown grid cards (Hero, `#wiki-system-router-mount` placeholder with progressive fallback links, 6 Module Cards, 3 Reality Topic Strips, Quick Efficiency Tools, 5 Main-Site Tool Cards, Rationality & Editorial Notice).
- Clean `docs/yijing/bagua.md`, `docs/yijing/health-divination.md`, `docs/about.md`, `docs/ziwei/stars.md`, and `index.html`.
- Verify zero references to `favicon-bagua.svg`, `favicon-mystic-tech.svg`, `favicon-simple.svg`, `favicon.svg`, `logo.png` via `rg`, then `git rm` those 5 redundant large binaries (subject to user confirmation in design review).

- [ ] **Step 4: Run all tests, sitemap, and doc analyzer**

Run: `node --test tests/phase1-contracts.test.js tests/wiki-core.test.js && npm run sitemap && node analyze-docs.js`
Expected: `node --test` PASS; `npm run sitemap` writes 162 pages; `node analyze-docs.js` reports `✅ 未发现断链` (`0` broken links).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(shell): rebuild homepage portal, unify root theme, clean YMYL links & dead assets"
```
