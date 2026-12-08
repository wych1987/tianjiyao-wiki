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
