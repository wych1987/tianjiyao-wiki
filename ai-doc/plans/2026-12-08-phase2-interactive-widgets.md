# Phase 2: Interactive Micro-Tools & Dynamic Funnel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and embed 6 zero-dependency vanilla-JS interactive micro-tools across the Wiki's core pillar pages (Problem Router, Bazi Ten-Gods, 60 Jiazi/NaYin, Ziwei 12-Palaces, Ziwei 4-Transformations, 64-Hexagram v2, and Glossary/Case Filter), each paired with unit-tested classical calculation logic and contextual UTM-decorated `tianjiyao.com` handoffs.

**Architecture:** Each widget splits pure deterministic calculation functions (testable directly in Node 22 via CommonJS `module.exports` guard) from progressive DOM bindings wrapped in `docs/_includes/widgets/*.html`. Every main-site link generated or mutated by a widget calls `window.TianjiyaoWiki.decorateLinks(container)` and emits `wiki_widget_interact` telemetry via `window.TianjiyaoWiki.trackEvent(...)`.

**Tech Stack:** Vanilla ES6 JS (`defer`), Jekyll `_includes/widgets/`, Semantic HTML5 (`<select>`, `<button>`, `<details>`, `aria-live="polite"`), Node 22 (`node:test`, `node:assert/strict`).

**Spec:** [wiki-redesign-design-plan.md](file:///Users/yunchen/.gemini/antigravity/brain/1fff2e34-797d-4e9e-8803-6857431fcaff/wiki-redesign-design-plan.md)

## Global Constraints

- Depends on Phase 1 `window.TianjiyaoWiki.decorateLinks(root)` and `window.TianjiyaoWiki.trackEvent(name, params)` defined in `docs/assets/js/wiki-core.js` (with fallback to `window.decorateTianjiyaoLinks`).
- Pure client-side static assets only; zero external CDN libraries or API requests.
- Every widget must work cleanly with keyboard navigation (`Tab` / `Enter` / `Space`) and screen readers (`aria-live="polite"` on dynamic output panels).
- Ziwei Four-Transformations (`ziwei-sihua-widget`) must match `docs/ziwei/four-transformations.md` (`甲廉破武阳` ... `癸破巨阴贪`) AND display an explicit school-difference note (`戊/庚/壬/癸` across 中州/钦天/三合 variations).
- 60 Jiazi year lookup (`jiazi-lookup-widget`) must prominently display the `立春` solar-term year-boundary note for Jan–Feb births.
- Health/recovery selection in `system-router` must NEVER output commercial main-site conversion CTAs; it routes strictly to internal boundary & rational-perspective pages plus medical care guidance.

## Review Focus

- `system-router` returning main-site CTAs when user selects `"health"` domain.
- `jiazi-lookup-widget` silently giving wrong Ganzhi for Jan/early-Feb births without displaying the `立春` boundary warning or handling out-of-range years (`< 1900` / `> 2100` / empty input).
- `ziwei-sihua-widget` contradicting `docs/ziwei/four-transformations.md` on `戊` (`贪阴右机`) or `庚` (`阳武阴同`) or `壬` (`梁紫左武`).
- `hexagram-lookup.js` forgetting to re-run `decorateTianjiyaoLinks(widget)` after dynamically updating `detailLink.href = "https://tianjiyao.com/zh/64-gua/" + item.slug` when toggling 互卦/错卦/综卦.
- `list-filter.js` breaking Markdown `<a href>` anchor navigation or leaving empty states without a clear "重置筛选" button when zero items match.

---

### Task 1: Problem-to-System Router (`docs/assets/js/system-router.js`)

**Files:**
- Create: `docs/assets/js/system-router.js`
- Create: `docs/_includes/widgets/system-router.html`
- Modify: `docs/index.md` (replace mount placeholder with `{% include widgets/system-router.html %}`)
- Modify: `docs/practice/system-selection-guide.md` (embed `{% include widgets/system-router.html %}`)
- Test: `tests/widgets.test.js`

**Interfaces:**
- Consumes: `window.TianjiyaoWiki` (`decorateLinks`, `trackEvent`)
- Produces: `routeUserProblem(domain, condition)` -> `{ systemName, systemSlug, reason, wikiSteps: [{ title, url }], mainSiteCta: { label, url } | null, isYmyl, disclaimer }`

- [ ] **Step 1: Write failing unit tests for `routeUserProblem`**

Create `tests/widgets.test.js` asserting:
1. `routeUserProblem('career-longterm', 'exact-time')` recommends 八字/紫微 (`mainSiteCta.url === 'https://tianjiyao.com/zh/bazi'`, `isYmyl === false`).
2. `routeUserProblem('relationship', 'two-people')` recommends 合盘/双体系 (`mainSiteCta.url === 'https://tianjiyao.com/zh/hepan'`).
3. `routeUserProblem('immediate-event', 'no-birth-time')` recommends 周易六爻 (`mainSiteCta.url === 'https://tianjiyao.com/zh/ai-divination'`).
4. `routeUserProblem('health', 'any')` returns `isYmyl === true`, `mainSiteCta === null`, includes `medical-decision-support-framework.html` & `scientific-perspective.html`, and includes explicit medical care disclaimer.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/widgets.test.js`
Expected: FAIL (`Cannot find module '../docs/assets/js/system-router.js'`)

- [ ] **Step 3: Implement `system-router.js` and `_includes/widgets/system-router.html`, mount on Homepage & System Selection Guide**

- Implement pure `routeUserProblem(domain, condition)` + accessible radio/pill UI binding inside `[data-widget="system-router"]` calling `decorateLinks` and `trackEvent('wiki_widget_interact', { widget_id: 'system-router', action: domain })`.
- Embed `{% include widgets/system-router.html %}` in `docs/index.md` and `docs/practice/system-selection-guide.md`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/widgets.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add docs/assets/js/system-router.js docs/_includes/widgets/system-router.html docs/index.md docs/practice/system-selection-guide.md tests/widgets.test.js
git commit -m "feat(widget): add interactive problem-to-system router with YMYL guard"
```

---

### Task 2: Bazi Ten-Gods & 60 Jiazi Micro-Tools (`docs/assets/js/bazi-tools.js`)

**Files:**
- Create: `docs/assets/js/bazi-tools.js`
- Create: `docs/_includes/widgets/bazi-tengod.html`
- Create: `docs/_includes/widgets/jiazi-lookup.html`
- Modify: `docs/bazi/ten-gods.md`, `docs/theory/heavenly-stems.md` (embed `bazi-tengod.html`)
- Modify: `docs/theory/sixty-jiazi.md`, `docs/theory/earthly-branches.md` (embed `jiazi-lookup.html`)
- Modify: `tests/widgets.test.js`

**Interfaces:**
- Produces:
  - `calcTenGod(dayStem, targetStem)` -> `{ dayStem, targetStem, dayElement, targetElement, relation, polarityMatch, tenGod, alias, theme, caution }`
  - `lookupJiaziByYear(year)` & `lookupJiaziByStemBranch(stem, branch)` -> `{ valid, number, ganzhi, zodiac, nayin, xunShou, kongWang, lichunNote, error }`

- [ ] **Step 1: Add exhaustive failing tests for all 100 Ten-God pairs & all 60 Jiazi combinations**

Append tests to `tests/widgets.test.js`:
1. `calcTenGod('甲', '甲') === '比肩'`, `calcTenGod('甲', '乙') === '劫财'`, `calcTenGod('甲', '丙') === '食神'`, `calcTenGod('甲', '庚') === '七杀'`, `calcTenGod('甲', '辛') === '正官'`, `calcTenGod('甲', '癸') === '正印'`, and verify every one of the `10 × 10 = 100` pairs maps to one of the 10 valid Ten-Gods with non-empty `theme` & `caution`.
2. `lookupJiaziByYear(1984)` -> `{ ganzhi: '甲子', zodiac: '鼠', nayin: '海中金', xunShou: '甲子旬', kongWang: '戌亥' }`; `lookupJiaziByYear(2026)` -> `{ ganzhi: '丙午', ... }`; invalid year (`1850` or `NaN`) returns `{ valid: false, error: ... }`; valid lookup always sets `lichunNote` mentioning `立春`; invalid stem+branch polarity mismatch (e.g. `甲` + `丑`) returns `{ valid: false, error: '天干与地支阴阳必须同奇同偶' }`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/widgets.test.js`
Expected: FAIL (`Cannot find module '../docs/assets/js/bazi-tools.js'`)

- [ ] **Step 3: Implement `bazi-tools.js`, widget partials, and embed in Bazi/Theory docs**

- Code the deterministic Five Elements generation/control ring, 60 Jiazi lookup table (matching `docs/theory/sixty-jiazi.md`), DOM bindings for `[data-widget="bazi-tengod"]` and `[data-widget="jiazi-lookup"]`, and dynamic UTM-decorated links to `/zh/bazi/shishen` and `/zh/bazi/four-pillars-calculator`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/widgets.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add docs/assets/js/bazi-tools.js docs/_includes/widgets/bazi-tengod.html docs/_includes/widgets/jiazi-lookup.html docs/bazi/ten-gods.md docs/theory/heavenly-stems.md docs/theory/sixty-jiazi.md docs/theory/earthly-branches.md tests/widgets.test.js
git commit -m "feat(widget): add Bazi Ten-Gods calculator and 60 Jiazi lookup tools"
```

---

### Task 3: Ziwei 12-Palace Sanfang-Sizheng Grid & 4-Transformations Lookup (`docs/assets/js/ziwei-tools.js`)

**Files:**
- Create: `docs/assets/js/ziwei-tools.js`
- Create: `docs/_includes/widgets/ziwei-palaces.html`
- Create: `docs/_includes/widgets/ziwei-sihua.html`
- Modify: `docs/ziwei/palaces.md`, `docs/ziwei/sanfang-sizheng.md` (embed `ziwei-palaces.html`)
- Modify: `docs/ziwei/four-transformations.md` (embed `ziwei-sihua.html`)
- Modify: `tests/widgets.test.js`

**Interfaces:**
- Produces:
  - `getSanfangSizheng(palaceIndex)` -> `{ index, name, oppositeIndex, oppositeName, triadIndices, triadNames, summary, misjudgment }` (where `palaceIndex` `0..11` maps 命宫, 兄弟, 夫妻, 子女, 财帛, 疾厄, 迁移, 交友, 官禄, 田宅, 福德, 父母 counterclockwise in standard traditional ring!)
  - `getSihuaByStem(stem)` -> `{ stem, lu, quan, ke, ji, mnemonic, schoolNote }`

- [ ] **Step 1: Write failing tests for Sanfang-Sizheng geometry & all 10 Sihua stems**

Append assertions to `tests/widgets.test.js`:
1. `getSanfangSizheng(0)` (`命宫`) returns opposite `迁移` (`6`), triads `财帛` (`4`) and `官禄` (`8`).
2. `getSanfangSizheng(4)` (`财帛宫`) returns opposite `福德` (`10`), triads `命宫` (`0`) and `官禄` (`8`).
3. Verify for all `0..11`: `oppositeIndex === (i + 6) % 12` and `triadIndices` equals `[(i + 4) % 12, (i + 8) % 12]`.
4. Verify all 10 stems in `getSihuaByStem` strictly match the table in `docs/ziwei/four-transformations.md` (especially `戊` -> `贪狼/太阴/右弼/天机`, `庚` -> `太阳/武曲/太阴/天同`, `壬` -> `天梁/紫微/左辅/武曲`, `癸` -> `破军/巨门/太阴/贪狼`) and include non-empty `schoolNote` on variant stems.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/widgets.test.js`
Expected: FAIL (`Cannot find module '../docs/assets/js/ziwei-tools.js'`)

- [ ] **Step 3: Implement `ziwei-tools.js`, interactive 4×4 palace grid CSS/HTML, and embed in Ziwei docs**

- Add responsive 4×4 CSS grid for `.ziwei-palace-grid` in `docs/assets/css/widgets.css` (collapsing cleanly to a 3×4 or interactive selector strip on `<560px` mobile screens), interactive stem selector for Sihua, and dynamic UTM-decorated deep links to `/zh/ziwei` and `/zh/ziwei/sihua`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/widgets.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add docs/assets/js/ziwei-tools.js docs/assets/css/widgets.css docs/_includes/widgets/ziwei-palaces.html docs/_includes/widgets/ziwei-sihua.html docs/ziwei/palaces.md docs/ziwei/sanfang-sizheng.md docs/ziwei/four-transformations.md tests/widgets.test.js
git commit -m "feat(widget): add Ziwei Sanfang-Sizheng palace ring and Sihua lookup"
```

---

### Task 4: Upgrade 64-Hexagram Lookup (`hexagram-lookup.js` v2) & Glossary/Case Filter (`list-filter.js`)

**Files:**
- Modify: `docs/assets/js/hexagram-lookup.js` (add 6-bit trigram binary lines, 八宫归属, 世应爻位, `getCuoGua`/`getZongGua`/`getHuGua`, visual 6-line rendering, and `{% include widgets/hexagram-calc.html %}` unification)
- Create: `docs/_includes/widgets/hexagram-calc.html`
- Modify: `docs/yijing/hexagrams.md`, `docs/yijing/bagua.md` (swap inline `<div class="trigram-calc-widget">...` HTML to `{% include widgets/hexagram-calc.html %}`), `docs/yijing/najia-system.md` (embed `{% include widgets/hexagram-calc.html %}`)
- Create: `docs/assets/js/list-filter.js`
- Create: `docs/_includes/widgets/list-filter.html`
- Modify: `docs/practice/glossary-index.md`, `docs/practice/case-library.md` (add `data-filter-*` markup + include `list-filter.html`)
- Modify: `tests/widgets.test.js`

**Interfaces:**
- Produces:
  - Pure functions in `hexagram-lookup.js`: `getHexagramByTrigrams(up, down)`, `getCuoGua(up, down)`, `getZongGua(up, down)`, `getHuGua(up, down)` (using exact King Wen 6-bit lines bottom-to-top!).
  - `filterItems(items, { query, system, topic })` in `list-filter.js`.

- [ ] **Step 1: Add failing tests for all 64 hexagrams, Cuo/Zong/Hu transformations, and list filtering**

Append tests to `tests/widgets.test.js`:
1. Every `8 × 8 = 64` combination of `['乾','坤','震','巽','坎','离','艮','兑']` resolves to unique `num` (`1..64`), valid `slug`, 6-bit array `lines.length === 6`, `palace` (八宫), and `shi`/`ying` (`1..6` with `Math.abs(shi - ying) === 3`).
2. `getCuoGua('乾', '乾')` -> `坤卦`; `getZongGua('坎', '震')` (`水雷屯`, lines bottom-to-top `[1,0,0,0,1,0]`) -> reversed `[0,1,0,0,0,1]` = `山水蒙` (`艮_坎`); `getHuGua('乾', '坤')` (`天地否`, lines `[0,0,0,1,1,1]`) -> inner `[0,0,1]` (2,3,4) & `[0,1,1]` (3,4,5) = `風山漸` (`巽_艮`).
3. `filterItems` matches query + system + topic cleanly and returns empty array safely when unmatched.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/widgets.test.js`
Expected: FAIL (`getCuoGua is not a function`)

- [ ] **Step 3: Upgrade `hexagram-lookup.js`, implement `list-filter.js`, and wire partials**

- Refactor `docs/yijing/hexagrams.md` & `bagua.md` to share `docs/_includes/widgets/hexagram-calc.html` (no duplicated raw widget HTML!).
- Ensure every widget change re-runs `decorateLinks(widget)` and `trackEvent('wiki_widget_interact', ...)`.
- Annotate `practice/glossary-index.md` & `practice/case-library.md` sections/entries with clean filterable containers so `list-filter.js` toggles visibility without removing semantic headings.

- [ ] **Step 4: Run full widget & Phase 1 test suites**

Run: `node --test tests/*.test.js`
Expected: PASS (all 100 Ten-Gods, 60 Jiazi, 12 Palaces, 10 Sihua, 64 Hexagrams + Cuo/Zong/Hu, System Router YMYL guard, and List Filter tests pass)

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(widget): upgrade 64-hexagram lookup v2 and add glossary/case filtering"
```
