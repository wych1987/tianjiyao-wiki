# Phase 3: 3-Wave Content Enrichment, SVG Diagrams & Quality Gates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade all 162 Wiki documents across three waves—eliminating all `<1,800`-character skeleton pages (55 docs), embedding 6 new SVG diagrams, repairing link/description hygiene, adding pedagogical baselines to the `ai/` module, and raising `tools/audit-seo-ctr.js` site-wide average score from 45 to `>= 85/100` with `0` broken links.

**Architecture:** First harden `tools/audit-seo-ctr.js` and `analyze-docs.js` so automated gates track `.md`/`.html` links, fenced-code headings, `level`/`read_time`/`cta_primary_url` coverage, `<1,800`-char thin pages, and YMYL inline-link leaks. Then execute Wave 1 (hubs, hygiene, glossary/cases), Wave 2 (Bazi/Ziwei/Theory depth + 6 SVGs + metadata/FAQ/table pass), and Wave 3 (AI pedagogical specs/replays + Practice decisions/Yijing remaining metadata/FAQ/table pass), finishing with `npm run sitemap`, `npm run analyze`, and `npm run audit:ctr`.

**Tech Stack:** Markdown + YAML Frontmatter (Jekyll 4.3+ / Kramdown), Inline SVG (`#fffdf9` / `#400101` / `#a64141`), Node 22 (`tools/audit-seo-ctr.js`, `analyze-docs.js`, `generate-sitemap.js`, `node:test`).

**Spec:** [wiki-redesign-design-plan.md](file:///Users/yunchen/.gemini/antigravity/brain/1fff2e34-797d-4e9e-8803-6857431fcaff/wiki-redesign-design-plan.md)

## Global Constraints

- Only cite verifiable classical works (e.g., 《周易·系辞》《渊海子平》《三命通会》《子平真诠》《滴天髓》《穷通宝鉴》《增删卜易》《卜筮正宗》《紫微斗数全书》); never invent academic institutions, journals, or empirical percentages.
- AI module specs & failure replays (`docs/ai/*`) are pedagogical reference blueprints (`教学参考基线/示例`), explicitly framed as illustrative methodology rather than claims about proprietary `tianjiyao.com` production telemetry.
- All 15 `is_health_ymyl` documents must keep zero promotional `tianjiyao.com` links in body prose, include a clear medical care boundary section, and trigger `suppress_site_cta`.
- Avoid `tools/audit-seo-ctr.js` forbidden internal-ops terms (`承接`, `分层`, `页面职责`, `搜索意图`, `主词`, `导流`, `流量承接`, `覆盖意图`) and academic click-repellent title words (`理论研究`, `完整理论`, `的奥秘`, `体系研究`, `哲学基础`, `源流考`).
- Remove duplicate bottom link blocks (`## 相关链接` + `## 📚 相关阅读` appearing together, e.g., `docs/bazi/ten-gods.md`) and avoid duplicating manual `## 常见问题` headings when adding YAML `faqs:` unless checked cleanly.
- Update `last_modified_at` in frontmatter whenever substantial body content changes (this drives `generate-sitemap.js` `<lastmod>`).

## Review Focus

- `tools/audit-seo-ctr.js` `>= 85` math constraint: updating only ~100 docs leaves ~62 docs at ~45–60 points, failing the `>= 85` average. Waves 1–3 must roll out `seo_title`, `faqs`, first-120-line summary table, and value-hook `description` across all ~162 docs (while expanding full prose on the 55 `<1,800`-char docs).
- `docs/ai/nlp-analysis.md`, `knowledge-graph.md`, `future-trends.md` containing `# ` lines inside fenced code blocks causing false `H1 != 1` failures in naive line parsers.
- `docs/yijing/bagua.md` and `docs/practice/tools-resources.md` referencing unverified third-party apps or duplicate inline callout blocks.
- New SVG diagrams (`width="800"`, `role="img"`, explicit `aria-label` + `<figcaption>`) missing `loading="lazy" decoding="async"` or overflowing narrow mobile containers.
- `analyze-docs.js` reporting false-positive broken links on relative `.html` links or `/about.html` vs `../about.md`.

---

### Task 1: Upgrade Quality Gate Scripts (`tools/audit-seo-ctr.js` & `analyze-docs.js`)

**Files:**
- Modify: `tools/audit-seo-ctr.js`
- Modify: `analyze-docs.js`
- Create: `tests/quality-gates.test.js`

**Interfaces:**
- Consumes: All 162 `.md` files in `docs/`, `docs/_data/cta_routes.yml`.
- Produces:
  - Updated `auditDoc(filePath)` scoring + extended compliance checks (`hasLevel`, `hasReadTime`, `bodyCharCount`, `ymylBodyClean`, `resolvedCtaUrl`).
  - Updated `DocumentAnalyzer` accurately resolving `.html` -> `.md` and `/root-relative` paths inside `docs/`, flagging `< 1,800` non-whitespace body chars (excluding `about.md`), duplicate bottom link sections, and assets `> 500KB` under `docs/` root.

- [ ] **Step 1: Write failing tests for upgraded audit & analyzer logic**

Create `tests/quality-gates.test.js` testing:
1. Heading parser ignores `# ` inside fenced code blocks (`nlp-analysis.md` has `1` real H1, not `4`).
2. Internal link checker resolves both `[x](../about.md)` and `[x](/about.html)` accurately against `docs/` and fails only on genuinely missing targets.
3. YMYL body check flags inline `https://tianjiyao.com/...` URLs inside health-topic Markdown bodies.
4. `audit-seo-ctr.js` exports `auditDoc` and `FORBIDDEN_WORDS` cleanly for programmatic testing.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/quality-gates.test.js`
Expected: FAIL (`auditDoc is not exported` / fenced-code H1 mismatch)

- [ ] **Step 3: Update `tools/audit-seo-ctr.js` and `analyze-docs.js`**

- Export `auditDoc` in `tools/audit-seo-ctr.js` (guard CLI `run()` with `if (require.main === module)`). Add reporting breakdown by module (`bazi`, `ziwei`, `yijing`, `theory`, `practice`, `ai`), `level`/`read_time` coverage, `<1,800` char count, and YMYL inline-link check, while preserving the 100-point CTR formula (`seo_title`, non-academic title, `faqs`, top 120-line table, clear value hook in `description` recognizing `【` / `速查` / `对照表` / `口诀` / `怎么` / `指南`).
- Fix `analyze-docs.js` `generateStructureReport` to resolve leading `/` against `docs/`, map `.html` -> `.md`, check `bodyCharCount < 1800`, and warn on non-`assets/` files `> 500KB`.

- [ ] **Step 4: Run test and inspect baseline audit output**

Run: `node --test tests/quality-gates.test.js && node tools/audit-seo-ctr.js && node analyze-docs.js`
Expected: `tests/quality-gates.test.js` PASS; baseline report shows exact module-by-module gaps to close in Waves 1–3.

- [ ] **Step 5: Commit**

```bash
git add tools/audit-seo-ctr.js analyze-docs.js tests/quality-gates.test.js
git commit -m "chore(audit): upgrade CTR audit and link/thin-doc analyzer gates"
```

---

### Task 2: Wave 1 — Hubs, Topic Guides, Glossary, Case Library & Link Hygiene (~20 Docs)

**Files:**
- Modify: `docs/{bazi,ziwei,yijing,theory,practice,ai}/index.md` (6 files: set `layout_mode: hub`, stage table in first 120 lines, `level`, `read_time`, `faqs`, `seo_title`, value hook `description`)
- Modify: `docs/{bazi,ziwei,yijing,theory,ai}/complete-index.md` (5 files) + `docs/practice/{learning-map,topic-navigation-center,system-selection-guide,case-library,glossary-index,tools-resources,scientific-perspective,relationship-complete-index,wealth-career-complete-index,health-recovery-complete-index}.md`
- Modify: `docs/about.md` (enrich with editorial workflow checklist + link to `practice/learning-map.md`, `practice/scientific-perspective.md`, `practice/tools-resources.md`, fixing the low internal-link warning)

- [ ] **Step 1: Add failing Wave 1 verification checks to `tests/quality-gates.test.js`**

Assert all 22 Wave 1 hub/guide docs have:
1. `layout_mode: hub` on all module `index.md` and `complete-index.md` + `learning-map.md`, `topic-navigation-center.md`, `case-library.md`.
2. `seo_title`, `faqs` (`>= 2`), `level`, `read_time`, top table in first 120 lines, and `auditDoc(f).score >= 85`.
3. `docs/practice/tools-resources.md` passes `auditDoc` with `>= 85` and contains no stale/unverified app claims; `docs/practice/glossary-index.md` covers `>= 60` terms across Bazi, Ziwei, Yijing, Theory, and AI with filterable `data-system` attributes; `docs/about.md` has `>= 3` valid internal links.

- [ ] **Step 2: Run test to verify Wave 1 docs currently fail**

Run: `node --test tests/quality-gates.test.js`
Expected: FAIL on missing hub `faqs`, top tables, and `seo_title`

- [ ] **Step 3: Upgrade all Wave 1 hub, guide, glossary, case-library, tools-resources, and about docs**

- Author stage overview tables + `faqs` + value-hook `description` + `last_modified_at` across all 22 Wave 1 docs.
- Expand `glossary-index.md` (add AI/RAG/四化/纳甲伏神/调候通关 terms with filterable tags) and `case-library.md` (add system × theme × difficulty lookup matrix).
- Clean `tools-resources.md` to focus on verifiable criteria (真太阳时、节气交接、早晚子时), `tianjiyao.com` tools, `Jade Almanac`, `文墨天机`, and open-source Python/JS calendar libraries (`sxtwl`, `lunar-python`, `iztro`).

- [ ] **Step 4: Run tests & audits**

Run: `node --test tests/quality-gates.test.js && node analyze-docs.js`
Expected: Wave 1 tests PASS; `0` broken links.

- [ ] **Step 5: Commit**

```bash
git add docs/ tests/quality-gates.test.js
git commit -m "content(wave1): upgrade module hubs, glossary, case library, and tools guide"
```

---

### Task 3: Wave 2 — 6 New SVG Diagrams & Bazi/Ziwei/Theory Depth Upgrade (~55 Docs)

**Files:**
- Create: `docs/assets/images/diagram-four-transformations.svg`
- Create: `docs/assets/images/diagram-ganzhi-relations.svg`
- Create: `docs/assets/images/diagram-najia-structure.svg`
- Create: `docs/assets/images/diagram-bagua-orders.svg`
- Create: `docs/assets/images/diagram-system-decision.svg`
- Create: `docs/assets/images/diagram-ai-rag-pipeline.svg`
- Modify: 14 thin `docs/ziwei/*.md` docs (`<1,800` chars) + remaining `ziwei/*.md` (total 30 non-hub Ziwei docs)
- Modify: 4 thin `docs/bazi/*.md` docs (`<1,800` chars) + remaining `bazi/*.md` (total 21 non-hub Bazi docs)
- Modify: 10 thin `docs/theory/*.md` docs + remaining `theory/*.md` (total 14 non-hub Theory docs)

- [ ] **Step 1: Write Wave 2 SVG & module threshold test assertions in `tests/quality-gates.test.js`**

Assert:
1. All 6 new SVG files exist in `docs/assets/images/`, are `< 15KB` each, use `viewBox` + `role="img"` + `aria-label`, and are embedded in their target docs (`four-transformations.md`, `ganzhi-relations.md`, `najia-system.md`, `bagua.md`, `system-selection-guide.md`, `ai-knowledge-base-workflow.md`) with `<figure>`, `loading="lazy"`, and `<figcaption>`.
2. Zero docs in `docs/bazi/`, `docs/ziwei/`, and `docs/theory/` have `< 1,800` non-whitespace body characters.
3. Average `auditDoc` score across `bazi/`, `ziwei/`, and `theory/` is `>= 90/100`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/quality-gates.test.js`
Expected: FAIL (missing 6 SVGs, 28 thin docs `<1,800` chars across Ziwei/Bazi/Theory, missing `faqs`/tables)

- [ ] **Step 3: Author the 6 SVG diagrams and enrich Bazi, Ziwei, and Theory modules**

- Create the 6 clean SVG diagrams matching the parchment/burgundy palette (`#fffdf9`, `#400101`, `#a64141`, `#8e5b2f`, `#d9c9af`).
- Expand all 14 thin Ziwei docs with: top 120-line Sanfang-Sizheng lookup table, primary star × Sihua matrix, full teaching chart walkthrough, common misjudgment table, `faqs`, `level`, `read_time`.
- Expand all 4 thin Bazi docs + remaining Bazi docs: standard four-pillar teaching chart table, Yun/LiuNian trigger rules, `faqs`, top quick-reference tables, deduplicate double bottom link sections (`相关链接` + `相关阅读`).
- Expand all 10 thin Theory docs + remaining Theory docs: cross-system translation tables (Bazi × Ziwei × Liuyao), error-correction case comparisons, `faqs`, top quick-reference tables.

- [ ] **Step 4: Run tests & audits**

Run: `node --test tests/quality-gates.test.js && node tools/audit-seo-ctr.js`
Expected: Wave 2 tests PASS; Bazi/Ziwei/Theory average `>= 90/100`.

- [ ] **Step 5: Commit**

```bash
git add docs/assets/images/ docs/bazi/ docs/ziwei/ docs/theory/ docs/yijing/bagua.md docs/yijing/najia-system.md docs/practice/system-selection-guide.md docs/ai/ai-knowledge-base-workflow.md tests/quality-gates.test.js
git commit -m "content(wave2): add 6 SVG diagrams and enrich Bazi, Ziwei, and Theory modules"
```

---

### Task 4: Wave 3 — AI Engineering Blueprints, Practice Decisions & Yijing Completeness (~85 Docs)

**Files:**
- Modify: 16 thin `docs/ai/*.md` docs + remaining `ai/*.md` (total 22 non-hub AI docs)
- Modify: 10 thin `docs/practice/*.md` docs + remaining `practice/*.md` (total 31 remaining Practice docs)
- Modify: remaining `docs/yijing/*.md` docs (total 22 non-hub Yijing docs)

- [ ] **Step 1: Add final whole-site threshold assertions to `tests/quality-gates.test.js`**

Assert across all 162 docs:
1. Zero knowledge docs (excluding `about.md`) have `< 1,800` non-whitespace body characters.
2. Zero YMYL docs (`15` health/medical/recovery/stress/burnout docs) contain `tianjiyao.com` links in body prose.
3. Site-wide `tools/audit-seo-ctr.js` average score is `>= 85/100` and all 10 `PRIORITY_DOCS` score `100/100`.
4. `node analyze-docs.js` reports `0` broken links and `0` orphan docs.

- [ ] **Step 2: Run test to verify current failures in `ai/`, `practice/`, `yijing/`**

Run: `node --test tests/quality-gates.test.js`
Expected: FAIL on 16 thin `ai/` docs, 10 thin `practice/` docs, and site-wide CTR average `< 85`

- [ ] **Step 3: Enrich AI specs/replays, Practice decisions, and remaining Yijing metadata/tables/FAQs**

- **AI module (22 docs)**: Upgrade every spec (`ai-source-layering-spec.md`, `ai-prompt-template-spec.md`, `ai-evaluation-rubric-template.md`, `ai-source-metadata-template.md`, `ai-evaluation-dataset-design.md`, `ai-prompt-boundary-design.md`, `ai-human-collaboration.md`, etc.) with illustrative JSON/YAML schemas, Before/After prompt tables, RAG retrieval evaluation metric checklists, and explicit "教学参考基线" labeling. Upgrade every failure-case doc (`ai-overconfidence-cases.md`, `ai-retrieval-failure-cases.md`, `ai-qa-misjudgment-cases.md`, `ai-source-contamination-cases.md`, etc.) with full `Input Prompt → Retrieval/Reasoning Failure → Root Cause → Guardrail Fix` tables + `faqs`.
- **Practice module (31 docs)**: Upgrade the 10 thin decision/case docs (`stress-management-personalized`, `big-platform-vs-small-team`, `return-to-work-or-rest`, `side-income-feasibility`, `entrepreneurship-vs-employment`, `jump-again-or-stabilize`, `medical-decision-support-framework`, `prolonged-recovery-case-studies`, `burnout-breakdown-case-studies`, `side-income-failure-cases`) with 3-layer Bazi × Ziwei × Liuyao checklists, red-line medical escalation tables on health docs (with zero `tianjiyao.com` inline links), and top tables + `faqs` across all remaining Practice docs.
- **Yijing module (22 docs)**: Add `seo_title`, top quick-reference tables (用神/喜忌/应期速查), `faqs`, and `level`/`read_time` across all remaining Yijing category-divination & timing docs; verify `health-divination.md` keeps zero commercial inline links.

- [ ] **Step 4: Run complete verification suite & regenerate sitemap**

Run: `npm run sitemap && node --test tests/*.test.js && node tools/audit-seo-ctr.js && node analyze-docs.js`
Expected:
- `npm run sitemap` writes 162 URLs cleanly with updated `lastmod`.
- `node --test tests/*.test.js` exits `0` (all Phase 1, 2, 3 tests pass).
- `node tools/audit-seo-ctr.js` reports site-wide average `>= 85` and `100/100` on all 10 `PRIORITY_DOCS`.
- `node analyze-docs.js` reports `✅ 未发现断链` and `✅ 所有文档都有链接关联`.
- (In CI or environment with Jekyll installed): `npm run build:site` succeeds with 0 Liquid syntax errors and 0 unresolved relative links.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "content(wave3): enrich AI blueprints, Practice decisions, Yijing metadata, and regenerate sitemap"
```
