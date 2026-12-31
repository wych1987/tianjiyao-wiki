const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const glob = require('glob');

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');

test('tools/audit-seo-ctr.js exports expected API without running CLI on require', () => {
  const originalLog = console.log;
  const logged = [];
  console.log = (...args) => logged.push(args.join(' '));

  let auditMod;
  try {
    delete require.cache[require.resolve('../tools/audit-seo-ctr.js')];
    auditMod = require('../tools/audit-seo-ctr.js');
  } finally {
    console.log = originalLog;
  }

  assert.equal(logged.length, 0, 'Requiring tools/audit-seo-ctr.js must not print CLI output');
  assert.equal(typeof auditMod.auditDoc, 'function');
  assert.equal(typeof auditMod.isHealthYmyl, 'function');
  assert.equal(typeof auditMod.countBodyNonWsChars, 'function');
  assert.ok(Array.isArray(auditMod.FORBIDDEN_WORDS) && auditMod.FORBIDDEN_WORDS.length === 8);
  assert.ok(Array.isArray(auditMod.PRIORITY_DOCS) && auditMod.PRIORITY_DOCS.length === 10);

  const priorityResult = auditMod.auditDoc(path.join(DOCS_DIR, 'bazi/luck-cycles.md'));
  assert.equal(priorityResult.score, 100);
  assert.equal(priorityResult.relPath, 'bazi/luck-cycles.md');
  assert.equal(priorityResult.module, 'bazi');
  assert.equal(typeof priorityResult.hasLevel, 'boolean');
  assert.equal(typeof priorityResult.hasReadTime, 'boolean');
  assert.equal(typeof priorityResult.bodyCharCount, 'number');
  assert.ok(priorityResult.bodyCharCount > 0);
  assert.equal(priorityResult.isYmyl, false);
  assert.equal(priorityResult.ymylBodyClean, true);
  assert.ok(
    typeof priorityResult.resolvedCtaUrl === 'string' &&
      priorityResult.resolvedCtaUrl.startsWith('https://tianjiyao.com/')
  );

  const aboutResult = auditMod.auditDoc(path.join(DOCS_DIR, 'about.md'));
  assert.equal(aboutResult.resolvedCtaUrl, null);
});

test('analyze-docs.js heading parser ignores # inside ``` and ~~~ fenced code blocks', () => {
  const DocumentAnalyzer = require('../analyze-docs.js');
  const analyzer = new DocumentAnalyzer(DOCS_DIR);

  const nlpContent = fs.readFileSync(path.join(DOCS_DIR, 'ai/nlp-analysis.md'), 'utf8');
  const nlpParsed = analyzer.parseDocument(nlpContent);
  const nlpH1s = nlpParsed.headings.filter((h) => h.level === 1);
  assert.equal(nlpH1s.length, 1, 'docs/ai/nlp-analysis.md must count exactly 1 real H1, not 4');

  const synthetic = [
    '---',
    '# YAML comment should not be H1',
    'title: Test',
    '---',
    '',
    '# Real Title',
    '',
    '```python',
    '# Python comment H1',
    '## Python comment H2',
    '```',
    '',
    '~~~markdown',
    '# Tilde fence H1',
    '## Tilde fence H2',
    '~~~',
    '',
    '## Real Section',
  ].join('\n');

  const parsed = analyzer.parseDocument(synthetic);
  assert.deepEqual(parsed.headings, [
    { level: 1, text: 'Real Title' },
    { level: 2, text: 'Real Section' },
  ]);
});

test('analyze-docs.js internal link checker resolves .md, .html, /dir/, and detects broken targets cleanly', async () => {
  const DocumentAnalyzer = require('../analyze-docs.js');
  const analyzer = new DocumentAnalyzer(DOCS_DIR);

  assert.equal(
    analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '../about.md').exists,
    true
  );
  assert.equal(
    analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '/about.html').exists,
    true
  );
  assert.equal(
    analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '/bazi/').exists,
    true
  );
  assert.equal(
    analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '../about.md#disclaimer?utm=1').exists,
    true
  );

  assert.equal(
    analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '../does-not-exist.md').exists,
    false
  );
  assert.equal(
    analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '/missing-page.html').exists,
    false
  );
  assert.equal(
    analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '/missing-root-section/').exists,
    false
  );

  const extRes = analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', 'https://tianjiyao.com/zh/bazi');
  assert.equal(extRes.ignored, true);
  const anchorRes = analyzer.resolveInternalLinkTarget('bazi/luck-cycles.md', '#section');
  assert.equal(anchorRes.ignored, true);

  const originalLog = console.log;
  console.log = () => {};
  try {
    const analyses = await analyzer.generateReport();
    const structure = analyzer.generateStructureReport(analyses);
    assert.equal(
      structure.brokenLinks.length,
      0,
      `Expected 0 broken links across docs/, found: ${JSON.stringify(structure.brokenLinks)}`
    );
  } finally {
    console.log = originalLog;
  }
});

test('YMYL body check detects inline tianjiyao.com links and confirms all 15 docs/ YMYL files are clean', async (t) => {
  const auditMod = require('../tools/audit-seo-ctr.js');
  const DocumentAnalyzer = require('../analyze-docs.js');
  const analyzer = new DocumentAnalyzer(DOCS_DIR);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tj-ymyl-test-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  const dirtyHealthFile = path.join(tmpDir, 'health-dirty-test.md');
  fs.writeFileSync(
    dirtyHealthFile,
    [
      '---',
      'title: 健康边界测试页',
      'cta_topic: health',
      '---',
      '',
      '# 健康边界测试',
      '',
      '违规外链示例：[立即排盘](https://tianjiyao.com/zh/bazi)',
    ].join('\n'),
    'utf8'
  );

  const dirtyAudit = auditMod.auditDoc(dirtyHealthFile);
  assert.equal(dirtyAudit.isYmyl, true);
  assert.equal(dirtyAudit.ymylBodyClean, false);
  assert.equal(dirtyAudit.resolvedCtaUrl, null);

  const dirtyDocAnalysis = await analyzer.analyzeDocument(dirtyHealthFile);
  assert.equal(dirtyDocAnalysis.isYmyl, true);
  assert.equal(dirtyDocAnalysis.ymylBodyClean, false);

  const noindexFile = path.join(tmpDir, 'noindex-test.md');
  fs.writeFileSync(
    noindexFile,
    [
      '---',
      'title: Noindex 测试页',
      'noindex: true',
      '---',
      '',
      '# Noindex 测试',
    ].join('\n'),
    'utf8'
  );
  assert.equal(auditMod.auditDoc(noindexFile).resolvedCtaUrl, null);

  const allDocs = glob
    .sync('**/*.md', {
      cwd: DOCS_DIR,
      nodir: true,
      ignore: ['**/README.md', '**/SEO_*.md', '_layouts/**', '_includes/**'],
    })
    .sort();

  const ymylAudits = allDocs
    .map((rel) => auditMod.auditDoc(path.join(DOCS_DIR, rel)))
    .filter((r) => r && r.isYmyl);

  assert.equal(ymylAudits.length, 15, 'Expected exactly 15 isHealthYmyl files in docs/');
  for (const item of ymylAudits) {
    assert.equal(item.ymylBodyClean, true, `${item.relPath} must have ymylBodyClean === true`);
    assert.equal(item.resolvedCtaUrl, null, `${item.relPath} must have resolvedCtaUrl === null`);
  }

  const originalLog = console.log;
  console.log = () => {};
  try {
    const analyses = await analyzer.generateReport();
    const structure = analyzer.generateStructureReport(analyses);
    assert.equal(structure.ymylViolations.length, 0);
  } finally {
    console.log = originalLog;
  }
});

test('countBodyNonWsChars agrees across tools and analyze-docs detects duplicate bottom links & >500KB non-assets files', async (t) => {
  const auditMod = require('../tools/audit-seo-ctr.js');
  const DocumentAnalyzer = require('../analyze-docs.js');

  const sample = [
    '---',
    'title: Sample',
    'faqs:',
    '  - q: Question?',
    '    a: Answer.',
    '---',
    '',
    '<!-- HTML comment should be stripped -->',
    '{% include cta.html %}',
    '',
    '# Title',
    '',
    '正文 内容\t123',
  ].join('\n');

  const expectedCount = '#Title正文内容123'.length;
  assert.equal(auditMod.countBodyNonWsChars(sample), expectedCount);
  assert.equal(DocumentAnalyzer.countBodyNonWsChars(sample), expectedCount);

  const analyzer = new DocumentAnalyzer(DOCS_DIR);
  assert.equal(analyzer.parseDocument(sample).bodyCharCount, expectedCount);

  // Duplicate bottom link sections detection
  const dupBottomSample = [
    '---',
    'title: Dup Bottom',
    '---',
    '# Heading',
    '',
    '正文',
    '',
    '## 相关链接',
    '- [A](../about.md)',
    '',
    '## 📚 相关阅读',
    '- [B](../about.md)',
  ].join('\n');
  assert.equal(analyzer.parseDocument(dupBottomSample).hasDuplicateBottomSections, true);

  const dupSameSample = [
    '# Heading',
    '## 相关阅读',
    '- [A](../about.md)',
    '## 相关阅读',
    '- [B](../about.md)',
  ].join('\n');
  assert.equal(analyzer.parseDocument(dupSameSample).hasDuplicateBottomSections, true);

  // Oversized non-assets > 500KB detection in isolated temp docs dir
  const tmpDocs = fs.mkdtempSync(path.join(os.tmpdir(), 'tj-docs-size-'));
  t.after(() => fs.rmSync(tmpDocs, { recursive: true, force: true }));

  fs.mkdirSync(path.join(tmpDocs, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(tmpDocs, 'index.md'), '---\ntitle: Home\n---\n# Home\n');
  fs.writeFileSync(path.join(tmpDocs, 'big-root-file.bin'), Buffer.alloc(501 * 1024, 'a'));
  fs.writeFileSync(path.join(tmpDocs, 'assets', 'big-asset.png'), Buffer.alloc(600 * 1024, 'b'));

  const tmpAnalyzer = new DocumentAnalyzer(tmpDocs);
  const oversized = tmpAnalyzer.findOversizedRootAssets();
  assert.equal(oversized.length, 1);
  assert.equal(oversized[0].path, 'big-root-file.bin');

  const realOversized = analyzer.findOversizedRootAssets();
  assert.equal(realOversized.length, 0);
});

test('Phase 3 Wave 1: 22 hubs, complete indexes, practice guides, glossary, case library, tools, and about satisfy contracts', async () => {
  const auditMod = require('../tools/audit-seo-ctr.js');
  const DocumentAnalyzer = require('../analyze-docs.js');
  const analyzer = new DocumentAnalyzer(DOCS_DIR);

  const WAVE1_HUBS = [
    'bazi/index.md',
    'ziwei/index.md',
    'yijing/index.md',
    'theory/index.md',
    'practice/index.md',
    'ai/index.md',
    'bazi/complete-index.md',
    'ziwei/complete-index.md',
    'yijing/complete-index.md',
    'theory/complete-index.md',
    'ai/complete-index.md',
    'practice/learning-map.md',
    'practice/topic-navigation-center.md',
    'practice/case-library.md',
  ];

  const WAVE1_DOCS = [
    ...WAVE1_HUBS,
    'practice/system-selection-guide.md',
    'practice/glossary-index.md',
    'practice/tools-resources.md',
    'practice/scientific-perspective.md',
    'practice/relationship-complete-index.md',
    'practice/wealth-career-complete-index.md',
    'practice/health-recovery-complete-index.md',
    'about.md',
  ];

  assert.equal(WAVE1_DOCS.length, 22, 'Expected 22 Wave 1 target docs');

  for (const relPath of WAVE1_HUBS) {
    const raw = fs.readFileSync(path.join(DOCS_DIR, relPath), 'utf8');
    const parsed = analyzer.parseDocument(raw, relPath);
    assert.equal(parsed.frontmatter.layout_mode, 'hub', `${relPath} must set layout_mode: hub`);
  }

  for (const relPath of WAVE1_DOCS) {
    const absPath = path.join(DOCS_DIR, relPath);
    const raw = fs.readFileSync(absPath, 'utf8');
    const parsed = analyzer.parseDocument(raw, relPath);
    const fm = parsed.frontmatter || {};
    const audit = auditMod.auditDoc(absPath);

    assert.ok(audit && !audit.error, `${relPath} must parse without YAML errors`);
    assert.ok(
      typeof fm.seo_title === 'string' && fm.seo_title.trim().length > 0 && fm.seo_title.trim().length <= 45,
      `${relPath} must have non-empty seo_title <= 45 chars`
    );
    assert.ok(
      typeof fm.description === 'string' && fm.description.trim().length >= 50 && fm.description.trim().length <= 160,
      `${relPath} description must be 50-160 chars`
    );
    assert.ok(Array.isArray(fm.faqs) && fm.faqs.length >= 2, `${relPath} must define >= 2 faqs in frontmatter`);
    assert.equal(audit.hasLevel, true, `${relPath} must define non-empty level`);
    assert.equal(audit.hasReadTime, true, `${relPath} must define non-empty read_time`);
    assert.ok(audit.score >= 85, `${relPath} auditDoc score must be >= 85, got ${audit.score} (${audit.issues.join('; ')})`);
    assert.equal(audit.ymylBodyClean, true, `${relPath} must have ymylBodyClean === true`);
    assert.equal(parsed.hasDuplicateBottomSections, false, `${relPath} must not have duplicate bottom link sections`);

    for (const fw of auditMod.FORBIDDEN_WORDS) {
      assert.equal(raw.includes(fw), false, `${relPath} must not contain forbidden word "${fw}"`);
    }

    if (relPath !== 'about.md') {
      assert.ok(
        audit.bodyCharCount >= 1800,
        `${relPath} bodyCharCount must be >= 1800, got ${audit.bodyCharCount}`
      );
    }
  }

  // Specific priority & YMYL & widget invariants
  assert.equal(
    auditMod.auditDoc(path.join(DOCS_DIR, 'ziwei/index.md')).score,
    100,
    'docs/ziwei/index.md priority doc must keep 100/100 score'
  );
  assert.equal(
    auditMod.auditDoc(path.join(DOCS_DIR, 'practice/health-recovery-complete-index.md')).isYmyl,
    true,
    'docs/practice/health-recovery-complete-index.md must be treated as YMYL'
  );
  assert.ok(
    fs.readFileSync(path.join(DOCS_DIR, 'practice/system-selection-guide.md'), 'utf8').includes('{% include widgets/system-router.html %}'),
    'docs/practice/system-selection-guide.md must keep widgets/system-router.html'
  );
  assert.ok(
    fs.readFileSync(path.join(DOCS_DIR, 'practice/case-library.md'), 'utf8').includes('{% include widgets/list-filter.html %}'),
    'docs/practice/case-library.md must keep widgets/list-filter.html'
  );

  // Glossary >= 60 cards covering bazi, ziwei, yijing, theory, ai
  const glossarySrc = fs.readFileSync(path.join(DOCS_DIR, 'practice/glossary-index.md'), 'utf8');
  assert.ok(glossarySrc.includes('{% include widgets/list-filter.html %}'), 'glossary-index.md must keep widgets/list-filter.html');
  const glossaryCards = glossarySrc.match(/<div\b[^>]*\bdata-filter-item\b[^>]*>/g) || [];
  assert.ok(glossaryCards.length >= 60, `glossary-index.md must have >= 60 data-filter-item cards, got ${glossaryCards.length}`);

  const coveredDomains = new Set();
  for (const tag of glossaryCards) {
    const m = tag.match(/\bdata-system="([^"]+)"/);
    if (m) {
      for (const tok of m[1].split(/[,，\s/|]+/)) {
        if (tok) coveredDomains.add(tok.trim().toLowerCase());
      }
    }
  }
  for (const reqSys of ['bazi', 'ziwei', 'yijing', 'theory', 'ai']) {
    assert.ok(coveredDomains.has(reqSys), `glossary-index.md cards must cover "${reqSys}" in data-system`);
  }

  // About >= 3 valid internal links
  const aboutParsed = analyzer.parseDocument(fs.readFileSync(path.join(DOCS_DIR, 'about.md'), 'utf8'), 'about.md');
  const validAboutInternalLinks = aboutParsed.links.filter((l) => {
    if (!l.isInternal) return false;
    const res = analyzer.resolveInternalLinkTarget('about.md', l.url);
    return !res.ignored && res.exists;
  });
  assert.ok(
    validAboutInternalLinks.length >= 3,
    `docs/about.md must have >= 3 valid internal links, got ${validAboutInternalLinks.length}`
  );
});

test('Phase 3 Wave 2 SVGs: 6 diagrams exist, satisfy SVG contracts, and are embedded in target docs', () => {
  const auditMod = require('../tools/audit-seo-ctr.js');

  const WAVE2_SVG_EMBEDS = [
    { svg: 'diagram-four-transformations.svg', doc: 'ziwei/four-transformations.md' },
    { svg: 'diagram-ganzhi-relations.svg', doc: 'bazi/ganzhi-relations.md' },
    { svg: 'diagram-najia-structure.svg', doc: 'yijing/najia-system.md' },
    { svg: 'diagram-bagua-orders.svg', doc: 'yijing/bagua.md' },
    { svg: 'diagram-system-decision.svg', doc: 'practice/system-selection-guide.md' },
    { svg: 'diagram-ai-rag-pipeline.svg', doc: 'ai/ai-knowledge-base-workflow.md' },
  ];

  for (const { svg, doc } of WAVE2_SVG_EMBEDS) {
    const svgPath = path.join(DOCS_DIR, 'assets', 'images', svg);
    assert.equal(fs.existsSync(svgPath), true, `Missing Wave 2 SVG: ${svg}`);

    const stat = fs.statSync(svgPath);
    assert.ok(stat.size > 0 && stat.size < 15 * 1024, `${svg} must be < 15KB, got ${stat.size} bytes`);

    const svgText = fs.readFileSync(svgPath, 'utf8');
    assert.ok(/\bviewBox="0 0 800 \d+"/.test(svgText), `${svg} must define viewBox="0 0 800 H"`);
    assert.ok(/\brole="img"/.test(svgText), `${svg} must define role="img"`);
    const ariaMatch = svgText.match(/\baria-label="([^"]+)"/);
    assert.ok(ariaMatch && ariaMatch[1].trim().length > 0, `${svg} must define explicit non-empty aria-label`);
    assert.equal(/<script\b/i.test(svgText), false, `${svg} must not contain <script`);

    const strippedNs = svgText.replace(/\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '');
    assert.equal(/https?:\/\//i.test(strippedNs), false, `${svg} must not contain external http references`);

    const docPath = path.join(DOCS_DIR, doc);
    const docRaw = fs.readFileSync(docPath, 'utf8');
    const escapedSvg = svg.replace(/\./g, '\\.');
    const embedRe = new RegExp(
      `<figure>\\s*<img\\b[^>]*\\bsrc="/assets/images/${escapedSvg}"[^>]*\\bloading="lazy"[^>]*>\\s*<figcaption>[\\s\\S]+?</figcaption>\\s*</figure>`
    );
    assert.ok(embedRe.test(docRaw), `${doc} must embed ${svg} via <figure><img ... loading="lazy" ...><figcaption>...</figcaption></figure>`);
  }

  assert.equal(
    auditMod.auditDoc(path.join(DOCS_DIR, 'ziwei/four-transformations.md')).score,
    100,
    'docs/ziwei/four-transformations.md must keep 100/100 score after SVG embed'
  );
  assert.equal(
    auditMod.auditDoc(path.join(DOCS_DIR, 'practice/system-selection-guide.md')).score,
    100,
    'docs/practice/system-selection-guide.md must keep 100/100 score after SVG embed'
  );
});

function assertSvgAndWidgetEmbeds(svgEmbeds, widgetEmbeds, label) {
  for (const { svg, doc } of svgEmbeds) {
    const svgPath = path.join(DOCS_DIR, 'assets', 'images', svg);
    assert.equal(fs.existsSync(svgPath), true, `Missing ${label} SVG: ${svg}`);
    const stat = fs.statSync(svgPath);
    assert.ok(stat.size > 0 && stat.size < 15 * 1024, `${svg} must be < 15KB, got ${stat.size} bytes`);
    const svgText = fs.readFileSync(svgPath, 'utf8');
    assert.ok(/\bviewBox="0 0 800 420"/.test(svgText), `${svg} must define viewBox="0 0 800 420"`);
    assert.ok(/\brole="img"/.test(svgText), `${svg} must define role="img"`);
    const ariaMatch = svgText.match(/\baria-label="([^"]+)"/);
    assert.ok(ariaMatch && ariaMatch[1].trim().length > 0, `${svg} must define explicit non-empty aria-label`);
    assert.equal(/<script\b/i.test(svgText), false, `${svg} must not contain <script`);
    const strippedNs = svgText.replace(/\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '');
    assert.equal(/https?:\/\//i.test(strippedNs), false, `${svg} must not contain external http references`);

    const docRaw = fs.readFileSync(path.join(DOCS_DIR, doc), 'utf8');
    const escapedSvg = svg.replace(/\./g, '\\.');
    const embedRe = new RegExp(
      `<figure>\\s*<img\\b[^>]*\\bsrc="/assets/images/${escapedSvg}"[^>]*\\bloading="lazy"[^>]*>\\s*<figcaption>[\\s\\S]+?</figcaption>\\s*</figure>`
    );
    assert.ok(embedRe.test(docRaw), `${doc} must embed ${svg} via <figure><img ... loading="lazy" ...><figcaption>...</figcaption></figure>`);
  }

  for (const [docRel, partialName] of widgetEmbeds) {
    const docRaw = fs.readFileSync(path.join(DOCS_DIR, docRel), 'utf8');
    assert.ok(docRaw.includes(`{% include ${partialName} %}`), `${docRel} must embed {% include ${partialName} %}`);
  }
}

test('Phase 4 SVGs & Widgets: 6 new diagrams and 2 new widget partials are valid and embedded cleanly', () => {
  assertSvgAndWidgetEmbeds(
    [
      { svg: 'diagram-earthly-branches.svg', doc: 'theory/earthly-branches.md' },
      { svg: 'diagram-luck-cycles.svg', doc: 'bazi/luck-cycles.md' },
      { svg: 'diagram-pattern-judgment.svg', doc: 'bazi/pattern-analysis.md' },
      { svg: 'diagram-ziwei-chart-anatomy.svg', doc: 'ziwei/index.md' },
      { svg: 'diagram-ziwei-chart-anatomy.svg', doc: 'ziwei/stars.md' },
      { svg: 'diagram-divination-methods-tree.svg', doc: 'yijing/divination-methods.md' },
      { svg: 'diagram-hexagram-evolution.svg', doc: 'yijing/hexagrams.md' },
      { svg: 'diagram-hexagram-evolution.svg', doc: 'yijing/eight-palaces-overview.md' },
    ],
    [
      ['theory/earthly-branches.md', 'widgets/branch-relations.html'],
      ['bazi/ganzhi-relations.md', 'widgets/branch-relations.html'],
      ['ziwei/stars.md', 'widgets/ziwei-stars.html'],
      ['ziwei/ziwei-star-series.md', 'widgets/ziwei-stars.html'],
      ['ziwei/empty-palace-guide.md', 'widgets/ziwei-palaces.html'],
      ['yijing/eight-palaces-overview.md', 'widgets/hexagram-calc.html'],
    ],
    'Phase 4'
  );
});

test('Phase 5 SVGs & Widgets: 5 new diagrams and 2 new widget partials are valid and embedded cleanly', () => {
  assertSvgAndWidgetEmbeds(
    [
      { svg: 'diagram-wuxing-xiangyi.svg', doc: 'theory/wuxing-correspondences.md' },
      { svg: 'diagram-tiaohou-seasons.svg', doc: 'theory/climate-tiaohou-framework.md' },
      { svg: 'diagram-stem-combines.svg', doc: 'theory/heavenly-stems.md' },
      { svg: 'diagram-ziwei-flying-sihua.svg', doc: 'ziwei/flying-sihua-self-trans.md' },
      { svg: 'diagram-liuyao-hidden-void.svg', doc: 'yijing/void-monthbreak-hidden.md' },
    ],
    [
      ['theory/heavenly-stems.md', 'widgets/stem-luck.html'],
      ['bazi/luck-cycles.md', 'widgets/stem-luck.html'],
      ['yijing/najia-system.md', 'widgets/najia-chart.html'],
      ['yijing/liuyao.md', 'widgets/najia-chart.html'],
    ],
    'Phase 5'
  );
});

test('Phase 6 SVGs & Widgets: 6 new AI/Practice diagrams and ai-prompt-auditor widget are valid and embedded cleanly', () => {
  assertSvgAndWidgetEmbeds(
    [
      { svg: 'diagram-ai-prompt-boundary.svg', doc: 'ai/ai-prompt-boundary-design.md' },
      { svg: 'diagram-ai-source-layering.svg', doc: 'ai/ai-source-layering-spec.md' },
      { svg: 'diagram-ai-template-routing.svg', doc: 'ai/ai-prompt-template-spec.md' },
      { svg: 'diagram-bazi-ziwei-matrix.svg', doc: 'practice/bazi-ziwei-comparison.md' },
      { svg: 'diagram-cross-compatibility.svg', doc: 'practice/comprehensive-compatibility-analysis.md' },
      { svg: 'diagram-learning-roadmap.svg', doc: 'practice/learning-map.md' },
    ],
    [
      ['ai/ai-prompt-boundary-design.md', 'widgets/ai-prompt-auditor.html'],
      ['ai/ai-prompt-template-spec.md', 'widgets/ai-prompt-auditor.html'],
      ['ai/index.md', 'widgets/ai-prompt-auditor.html'],
    ],
    'Phase 6'
  );
});

test('Phase 7 SVGs & Widgets: 4 new diagrams and solar-time-calc widget are valid and embedded cleanly', () => {
  assertSvgAndWidgetEmbeds(
    [
      { svg: 'diagram-solar-terms-wheel.svg', doc: 'theory/twenty-four-solar-terms.md' },
      { svg: 'diagram-true-solar-time.svg', doc: 'bazi/true-solar-time-zishi.md' },
      { svg: 'diagram-ziwei-shengong-laiyin.svg', doc: 'ziwei/shen-gong-laiyin.md' },
      { svg: 'diagram-ai-engine-contract.svg', doc: 'ai/ai-deterministic-engine-spec.md' },
    ],
    [
      ['bazi/true-solar-time-zishi.md', 'widgets/solar-time-calc.html'],
      ['bazi/four-pillars.md', 'widgets/solar-time-calc.html'],
      ['ziwei/charting-rules.md', 'widgets/solar-time-calc.html'],
      ['ai/ai-deterministic-engine-spec.md', 'widgets/ai-prompt-auditor.html'],
    ],
    'Phase 7'
  );
});

test('Phase 8 SVGs, Widget #14, and A11y/Print contracts are valid and embedded cleanly', () => {
  assertSvgAndWidgetEmbeds(
    [
      { svg: 'diagram-bazi-strength-flow.svg', doc: 'bazi/day-master-strength.md' },
      { svg: 'diagram-bazi-kongwang-fuyin.svg', doc: 'bazi/kongwang-fuyin-fanyin.md' },
      { svg: 'diagram-ziwei-four-layers.svg', doc: 'ziwei/dynamic-fortune.md' },
      { svg: 'diagram-liuyao-judgment-flow.svg', doc: 'yijing/duan-gua-rules.md' },
      { svg: 'diagram-liuyao-response-timing.svg', doc: 'yijing/response-timing.md' },
      { svg: 'diagram-yinyang-wuxing-cycle.svg', doc: 'theory/yinyang.md' },
    ],
    [
      ['ziwei/shen-gong-laiyin.md', 'widgets/ziwei-ming-shen.html'],
      ['ziwei/charting-rules.md', 'widgets/ziwei-ming-shen.html'],
      ['ziwei/palaces.md', 'widgets/ziwei-ming-shen.html'],
    ],
    'Phase 8'
  );

  const defaultLayout = fs.readFileSync(path.join(DOCS_DIR, '_layouts/default.html'), 'utf8');
  assert.ok(defaultLayout.includes('class="wiki-skip-link"'), 'default.html must provide WCAG skip-to-content link');
  assert.ok(defaultLayout.includes('id="wiki-main-content"'), 'default.html main landmark must define #wiki-main-content');

  const layoutCss = fs.readFileSync(path.join(DOCS_DIR, 'assets/css/layout.css'), 'utf8');
  assert.ok(layoutCss.includes('.wiki-skip-link'), 'layout.css must style .wiki-skip-link');
  assert.ok(layoutCss.includes('@media print'), 'layout.css must include clean @media print stylesheet');

  // Verify every wiki.tianjiyao.com URL in docs/llms.txt resolves to a real markdown file
  const llmsRaw = fs.readFileSync(path.join(DOCS_DIR, 'llms.txt'), 'utf8');
  const wikiUrls = [...llmsRaw.matchAll(/https:\/\/wiki\.tianjiyao\.com(\/[^\s)]*)/g)].map((m) => m[1]);
  assert.ok(wikiUrls.length >= 25, `Expected >= 25 wiki URLs in llms.txt, got ${wikiUrls.length}`);
  for (const u of wikiUrls) {
    const rel = u === '/' ? 'index.md' : u.endsWith('/') ? `${u.slice(1)}index.md` : u.slice(1).replace(/\.html$/, '.md');
    assert.equal(fs.existsSync(path.join(DOCS_DIR, rel)), true, `Broken GEO link in docs/llms.txt: ${u} -> ${rel}`);
  }
});

test('Phase 3 Wave 2: bazi, ziwei, and theory non-hub docs satisfy depth, metadata, CTR, and YMYL contracts', () => {
  const auditMod = require('../tools/audit-seo-ctr.js');
  const DocumentAnalyzer = require('../analyze-docs.js');
  const analyzer = new DocumentAnalyzer(DOCS_DIR);

  const WAVE2_MODULES = ['bazi', 'ziwei', 'theory'];
  const HUB_FILES = new Set(['index.md', 'complete-index.md']);

  for (const mod of WAVE2_MODULES) {
    const modDir = path.join(DOCS_DIR, mod);
    const allMdFiles = glob.sync('*.md', { cwd: modDir, nodir: true }).sort();
    assert.ok(allMdFiles.length > 0, `Expected markdown docs in docs/${mod}/`);

    let scoreSum = 0;
    for (const file of allMdFiles) {
      const relPath = `${mod}/${file}`;
      const absPath = path.join(modDir, file);
      const audit = auditMod.auditDoc(absPath);
      assert.ok(audit && !audit.error, `${relPath} must parse without YAML errors`);
      scoreSum += audit.score;

      if (HUB_FILES.has(file)) continue;

      const raw = fs.readFileSync(absPath, 'utf8');
      const parsed = analyzer.parseDocument(raw, relPath);
      const fm = parsed.frontmatter || {};
      const bodyChars = auditMod.countBodyNonWsChars(raw);

      assert.ok(bodyChars >= 1800, `${relPath} bodyCharCount must be >= 1800, got ${bodyChars}`);
      assert.ok(
        typeof fm.seo_title === 'string' && fm.seo_title.trim().length > 0,
        `${relPath} must define non-empty seo_title`
      );
      assert.ok(Array.isArray(fm.faqs) && fm.faqs.length >= 2, `${relPath} must define >= 2 faqs`);
      assert.equal(audit.hasLevel, true, `${relPath} must define non-empty level`);
      assert.equal(audit.hasReadTime, true, `${relPath} must define non-empty read_time`);
      assert.equal(audit.hasTopTable, true, `${relPath} must have a top-120-line markdown table`);
      assert.equal(audit.ymylBodyClean, true, `${relPath} must have ymylBodyClean === true`);

      for (const fw of auditMod.FORBIDDEN_WORDS) {
        assert.equal(raw.includes(fw), false, `${relPath} must not contain forbidden word "${fw}"`);
      }
    }

    const avgScore = scoreSum / allMdFiles.length;
    assert.ok(
      avgScore >= 90,
      `docs/${mod}/ average auditDoc score must be >= 90, got ${avgScore.toFixed(2)}`
    );
  }

  for (const priRel of auditMod.PRIORITY_DOCS) {
    const absPri = path.join(ROOT, priRel);
    assert.equal(
      auditMod.auditDoc(absPri).score,
      100,
      `PRIORITY_DOC ${priRel} must remain 100/100`
    );
  }

  const tenGodsRaw = fs.readFileSync(path.join(DOCS_DIR, 'bazi/ten-gods.md'), 'utf8');
  const tenGodsParsed = analyzer.parseDocument(tenGodsRaw, 'bazi/ten-gods.md');
  assert.equal(
    tenGodsParsed.hasDuplicateBottomSections,
    false,
    'docs/bazi/ten-gods.md must have no duplicate bottom link block'
  );
});

test('Phase 3 Wave 3: all 200 docs satisfy whole-site depth, CTR, YMYL, link, and SEO hygiene thresholds', async () => {
  const auditMod = require('../tools/audit-seo-ctr.js');
  const DocumentAnalyzer = require('../analyze-docs.js');
  const analyzer = new DocumentAnalyzer(DOCS_DIR);

  const relFiles = glob
    .sync('**/*.md', {
      cwd: DOCS_DIR,
      nodir: true,
      ignore: ['**/README.md', '**/SEO_*.md', '_layouts/**', '_includes/**', '_site/**'],
    })
    .sort();
  const absFiles = relFiles.map((rel) => path.join(DOCS_DIR, rel));
  assert.equal(absFiles.length, 200, `Expected exactly 200 markdown docs in docs/, got ${absFiles.length}`);

  const failures = [];
  const WAVE3_MODULES = new Set(['ai', 'practice', 'yijing']);
  const ALL_MODULES = ['ai', 'practice', 'yijing', 'bazi', 'ziwei', 'theory'];
  const moduleScores = Object.fromEntries(ALL_MODULES.map((m) => [m, []]));
  const allScores = [];
  const ymylAudits = [];

  const faqPartial = fs.readFileSync(path.join(DOCS_DIR, '_includes/faq-section.html'), 'utf8');
  const defaultLayout = fs.readFileSync(path.join(DOCS_DIR, '_layouts/default.html'), 'utf8');
  if (
    !faqPartial.includes('{% unless page.hide_auto_faq %}') ||
    !faqPartial.includes('<section class="wiki-faq-list"') ||
    !defaultLayout.includes('{% include faq-section.html %}')
  ) {
    failures.push('faq-section.html / default.html does not visibly render <section class="wiki-faq-list"> when hide_auto_faq is unset');
  }

  for (let i = 0; i < relFiles.length; i++) {
    const relPath = relFiles[i];
    const absPath = absFiles[i];
    const raw = fs.readFileSync(absPath, 'utf8');
    const parsed = analyzer.parseDocument(raw, relPath);
    const fm = parsed.frontmatter || {};
    const audit = auditMod.auditDoc(absPath);

    if (!audit || audit.error) {
      failures.push(`${relPath}: auditDoc failed (${audit ? audit.error : 'null'})`);
      continue;
    }

    allScores.push(audit.score);
    if (moduleScores[audit.module]) {
      moduleScores[audit.module].push(audit.score);
    }

    if (relPath !== 'about.md') {
      const bodyChars = auditMod.countBodyNonWsChars(raw);
      if (bodyChars < 1800) {
        failures.push(`thin doc (< 1800 chars): ${relPath} (${bodyChars})`);
      }
    }

    if (raw.includes('/zh/learn')) {
      failures.push(`legacy /zh/learn URL found in ${relPath}`);
    }

    for (const fw of auditMod.FORBIDDEN_WORDS) {
      if (raw.includes(fw)) {
        failures.push(`${relPath}: contains forbidden word "${fw}"`);
      }
    }

    // FAQPage visibility parity: every doc with faqs.length > 0 must either
    // set hide_auto_faq: true on a genuine FAQ/inline-FAQ page OR render <section class="wiki-faq-list">.
    if (Array.isArray(fm.faqs) && fm.faqs.length > 0) {
      const hasGenuineFaqHeading = /^#+\s*.*(?:常见问题|FAQ)/m.test(parsed.body);
      if (fm.hide_auto_faq === true) {
        if (!relPath.endsWith('faq.md') && !hasGenuineFaqHeading) {
          failures.push(`${relPath}: hide_auto_faq: true requires a genuine # ...常见问题 / # ...FAQ heading or *faq.md filename`);
        }
      } else if (fm.layout && fm.layout !== 'default') {
        failures.push(`${relPath}: faqs.length > 0 without hide_auto_faq: true must use default layout to render <section class="wiki-faq-list">`);
      }
    }

    if (audit.isYmyl) {
      ymylAudits.push({ relPath, audit, parsed });
    }

    const topDir = relPath.includes('/') ? relPath.split('/')[0] : '';
    const isWave3Target =
      WAVE3_MODULES.has(topDir) || relPath === 'index.md' || relPath === 'about.md';

    if (isWave3Target) {
      if (!(typeof fm.seo_title === 'string' && fm.seo_title.trim().length > 0)) {
        failures.push(`${relPath}: missing non-empty seo_title`);
      }
      if (!(Array.isArray(fm.faqs) && fm.faqs.length >= 2)) {
        failures.push(`${relPath}: faqs.length < 2 (${Array.isArray(fm.faqs) ? fm.faqs.length : 0})`);
      }
      if (!audit.hasLevel) {
        failures.push(`${relPath}: missing non-empty level`);
      }
      if (!audit.hasReadTime) {
        failures.push(`${relPath}: missing non-empty read_time`);
      }
      if (!audit.hasTopTable) {
        failures.push(`${relPath}: missing top-120-line markdown table (hasTopTable !== true)`);
      }
      if (!audit.ymylBodyClean) {
        failures.push(`${relPath}: ymylBodyClean !== true`);
      }
    }
  }

  // Bazi WuHuDun (年干->月柱) & WuShuDun (日干->时柱) 4-pillar chart validator across docs/bazi/*.md
  const STEMS = '甲乙丙丁戊己庚辛壬癸';
  const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
  const PILLAR_RE = `[${STEMS}][${BRANCHES}]`;
  const CHART_RE = new RegExp(
    `(?<![${STEMS}${BRANCHES}])(${PILLAR_RE})\\s+(${PILLAR_RE})\\s+(${PILLAR_RE})\\s+(${PILLAR_RE})(?![${STEMS}${BRANCHES}])`,
    'g'
  );
  const baziFiles = relFiles.filter((rel) => rel.startsWith('bazi/'));
  for (const relPath of baziFiles) {
    const lines = fs.readFileSync(path.join(DOCS_DIR, relPath), 'utf8').split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx++) {
      CHART_RE.lastIndex = 0;
      let m;
      while ((m = CHART_RE.exec(lines[idx])) !== null) {
        const [, yearP, monthP, dayP, hourP] = m;
        for (const [label, gz] of [['年柱', yearP], ['月柱', monthP], ['日柱', dayP], ['时柱', hourP]]) {
          const sIdx = STEMS.indexOf(gz[0]);
          const bIdx = BRANCHES.indexOf(gz[1]);
          if (sIdx % 2 !== bIdx % 2) {
            failures.push(`${relPath}:${idx + 1} ${label} "${gz}" violates GanZhi yin-yang parity`);
          }
        }
        const yinMonthStemIdx = ((STEMS.indexOf(yearP[0]) % 5) * 2 + 2) % 10;
        const monthOffset = (BRANCHES.indexOf(monthP[1]) - 2 + 12) % 12;
        const expectedMonthStem = STEMS[(yinMonthStemIdx + monthOffset) % 10];
        if (monthP[0] !== expectedMonthStem) {
          failures.push(`${relPath}:${idx + 1} "${m[0]}" violates WuHuDun (expected month stem ${expectedMonthStem}, got ${monthP[0]})`);
        }
        const ziHourStemIdx = ((STEMS.indexOf(dayP[0]) % 5) * 2) % 10;
        const hourOffset = BRANCHES.indexOf(hourP[1]);
        const expectedHourStem = STEMS[(ziHourStemIdx + hourOffset) % 10];
        if (hourP[0] !== expectedHourStem) {
          failures.push(`${relPath}:${idx + 1} "${m[0]}" violates WuShuDun (expected hour stem ${expectedHourStem}, got ${hourP[0]})`);
        }
      }
    }
  }

  // yijing/bagua.md keywords count check (3..10)
  const baguaRaw = fs.readFileSync(path.join(DOCS_DIR, 'yijing/bagua.md'), 'utf8');
  const baguaParsed = analyzer.parseDocument(baguaRaw, 'yijing/bagua.md');
  const baguaKwCount = Array.isArray(baguaParsed.keywords) ? baguaParsed.keywords.length : 0;
  if (baguaKwCount < 3 || baguaKwCount > 10) {
    failures.push(`yijing/bagua.md keywords.length must be 3..10, got ${baguaKwCount}`);
  }

  // Exact 15 isHealthYmyl files with clean body prose
  if (ymylAudits.length !== 15) {
    failures.push(`Expected exactly 15 isHealthYmyl files across docs/, got ${ymylAudits.length}`);
  }
  for (const { relPath, audit, parsed } of ymylAudits) {
    if (!audit.ymylBodyClean || /tianjiyao\.com/i.test(parsed.body)) {
      failures.push(`YMYL doc ${relPath} contains tianjiyao.com URL in body prose`);
    }
  }

  // Module average scores >= 90
  for (const mod of ALL_MODULES) {
    const scores = moduleScores[mod];
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    if (avg < 90) {
      failures.push(`module ${mod}/ average auditDoc score ${avg.toFixed(2)} < 90`);
    }
  }

  // Site-wide average >= 85
  const siteAvg = allScores.length ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
  if (siteAvg < 85) {
    failures.push(`site-wide average auditDoc score ${siteAvg.toFixed(2)} < 85`);
  }

  // All 10 PRIORITY_DOCS score 100/100
  for (const priRel of auditMod.PRIORITY_DOCS) {
    const priScore = auditMod.auditDoc(path.join(ROOT, priRel)).score;
    if (priScore !== 100) {
      failures.push(`PRIORITY_DOC ${priRel} score ${priScore} !== 100`);
    }
  }

  // DocumentAnalyzer structural checks
  const originalLog = console.log;
  console.log = () => {};
  let analyses;
  let structure;
  try {
    analyses = await analyzer.generateReport();
    structure = analyzer.generateStructureReport(analyses);
  } finally {
    console.log = originalLog;
  }

  const duplicateBottomDocs = structure.duplicateBottomSections;
  if (analyses.length !== 200) {
    failures.push(`DocumentAnalyzer analyzed ${analyses.length} docs, expected 200`);
  }
  if (structure.brokenLinks.length !== 0) {
    failures.push(`DocumentAnalyzer brokenLinks.length === ${structure.brokenLinks.length}`);
  }
  if (structure.orphanDocs.length !== 0) {
    failures.push(
      `DocumentAnalyzer orphanDocs.length === ${structure.orphanDocs.length} (${structure.orphanDocs.map((d) => d.path).join(', ')})`
    );
  }
  if (duplicateBottomDocs.length !== 0) {
    failures.push(
      `DocumentAnalyzer duplicateBottomDocs.length === ${duplicateBottomDocs.length} (${duplicateBottomDocs.map((d) => d.path).join(', ')})`
    );
  }
  if (structure.oversizedRootAssets.length !== 0) {
    failures.push(`DocumentAnalyzer oversizedRootAssets.length === ${structure.oversizedRootAssets.length}`);
  }
  if (structure.thinDocs.length !== 0) {
    failures.push(`DocumentAnalyzer thinDocs.length === ${structure.thinDocs.length}`);
  }

  assert.equal(
    failures.length,
    0,
    `Phase 3 Wave 3 quality gate failures (${failures.length}):\n- ${failures.join('\n- ')}`
  );
});

test('Wiki icons and direction diagrams match their declared sizes and captions', () => {
  function dimensions(relativePath) {
    const png = fs.readFileSync(path.join(DOCS_DIR, relativePath));
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  }
  const head = fs.readFileSync(path.join(DOCS_DIR, '_includes/head.html'), 'utf8');
  const icons = [...head.matchAll(/<link rel="(?:apple-touch-icon|icon)"[^>]*sizes="(\d+)x(\d+)"[^>]*'\/([^']+\.png)'/g)];
  assert.ok(icons.length >= 3);
  for (const [, width, height, file] of icons) {
    assert.deepEqual(dimensions(file), [Number(width), Number(height)], file);
  }
  const page = fs.readFileSync(path.join(DOCS_DIR, 'yijing/bagua.md'), 'utf8');
  const directions = [...page.matchAll(/<img src="{{ '\/(assets\/images\/bagua-[a-z]+-directions.png)' [^>]*alt="([^"]+)" width="(\d+)" height="(\d+)"/g)];
  assert.equal(directions.length, 2);
  for (const [, file, caption, width, height] of directions) {
    assert.deepEqual(dimensions(file), [Number(width), Number(height)], file);
    assert.match(caption, file.includes('xiantian') ? /先天八卦图.*南乾/ : /后天八卦图.*南离/);
  }
});
