const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const glob = require('glob');
const yaml = require('yaml');

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const NAV_PATH = path.join(DOCS_DIR, '_data', 'nav.yml');
const CTA_ROUTES_PATH = path.join(DOCS_DIR, '_data', 'cta_routes.yml');

const MODULE_SLUGS = ['bazi', 'ziwei', 'yijing', 'theory', 'practice', 'ai'];
const VALID_LEVELS = new Set(['入门', '方法', '专题', '案例', '工程规范', '索引']);

const VERIFIED_MAIN_SITE_URLS = new Set([
  'https://tianjiyao.com/zh',
  'https://tianjiyao.com/zh/bazi',
  'https://tianjiyao.com/zh/bazi/shishen',
  'https://tianjiyao.com/zh/bazi/yongshen',
  'https://tianjiyao.com/zh/bazi/geju',
  'https://tianjiyao.com/zh/bazi/four-pillars-calculator',
  'https://tianjiyao.com/zh/online-bazi-fortune',
  'https://tianjiyao.com/zh/ziwei',
  'https://tianjiyao.com/zh/ziwei/guide',
  'https://tianjiyao.com/zh/ziwei/minggong',
  'https://tianjiyao.com/zh/ziwei/sihua',
  'https://tianjiyao.com/zh/ziwei/xingyao',
  'https://tianjiyao.com/zh/ziwei/zuhe',
  'https://tianjiyao.com/zh/ai-divination',
  'https://tianjiyao.com/zh/liuyao-guide',
  'https://tianjiyao.com/zh/hepan',
  'https://tianjiyao.com/zh/hepan/love/marriage',
  'https://tianjiyao.com/zh/64-gua',
  'https://tianjiyao.com/zh/cases',
]);

// Verified main-site URLs only (cta_routes.yml and frontmatter overrides must NEVER reference /zh/learn).

function parseFrontmatter(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { fm: {}, body: raw };
  return { fm: yaml.parse(match[1]) || {}, body: match[2] };
}

function isHealthYmyl(relPath, fm) {
  return (
    relPath.includes('health') ||
    relPath.includes('medical') ||
    relPath.includes('recovery') ||
    relPath.includes('burnout') ||
    relPath.includes('stress') ||
    relPath.includes('return-to-work') ||
    fm.cta_topic === 'health' ||
    fm.cta_topic === 'medical-boundary'
  );
}

function expectedJekyllUrl(relPath) {
  if (relPath === 'index.md') return '/';
  if (relPath.endsWith('/index.md')) {
    return '/' + relPath.slice(0, -'index.md'.length);
  }
  return '/' + relPath.replace(/\.md$/, '.html');
}

function getModuleDocs() {
  return glob
    .sync('{bazi,ziwei,yijing,theory,practice,ai}/*.md', { cwd: DOCS_DIR, nodir: true })
    .sort();
}

function getPublishableDocs() {
  return glob
    .sync('**/*.md', {
      cwd: DOCS_DIR,
      nodir: true,
      ignore: ['**/README.md', '**/SEO_*.md', '_layouts/**', '_includes/**'],
    })
    .sort();
}

function resolveRouteFromTable(relPath, ctaRoutes) {
  const exact = ctaRoutes.exact || {};
  if (exact[relPath]) return exact[relPath];

  const prefixes = ctaRoutes.prefixes || {};
  const matchingPrefixes = Object.keys(prefixes)
    .filter((prefix) => relPath.startsWith(prefix))
    .sort((a, b) => b.length - a.length);
  if (matchingPrefixes.length > 0) {
    return prefixes[matchingPrefixes[0]];
  }

  const defaults = ctaRoutes.defaults || {};
  const modSlug = relPath.includes('/') ? relPath.split('/')[0] : '_default';
  return defaults[modSlug] || defaults._default || {};
}

function resolveEffectiveCta(relPath, fm, ctaRoutes) {
  const fallback = resolveRouteFromTable(relPath, ctaRoutes);
  return {
    cta_topic: fm.cta_topic || fallback.cta_topic,
    cta_heading: fm.cta_heading || fallback.cta_heading,
    cta_description: fm.cta_description || fallback.cta_description,
    cta_primary_url: fm.cta_primary_url || fallback.cta_primary_url,
    cta_primary_label: fm.cta_primary_label || fallback.cta_primary_label,
    cta_secondary_type: fm.cta_secondary_type || fallback.cta_secondary_type || 'external',
    cta_secondary_url: fm.cta_secondary_url || fallback.cta_secondary_url,
    cta_secondary_label: fm.cta_secondary_label || fallback.cta_secondary_label,
    cta_mode: fm.cta_mode || fallback.cta_mode || 'standard',
  };
}

test('nav.yml defines all 6 modules and 5 verified main_site_tools', () => {
  const nav = yaml.parse(fs.readFileSync(NAV_PATH, 'utf8'));
  assert.ok(nav && Array.isArray(nav.modules), 'nav.modules must be an array');

  const slugs = nav.modules.map((m) => m.slug);
  assert.deepEqual(slugs, MODULE_SLUGS, 'nav.modules must define the 6 modules in order');

  for (const mod of nav.modules) {
    assert.ok(mod.title && typeof mod.title === 'string', `${mod.slug} missing title`);
    assert.ok(mod.short_title && typeof mod.short_title === 'string', `${mod.slug} missing short_title`);
    assert.equal(mod.url, `/${mod.slug}/`, `${mod.slug} url must be /${mod.slug}/`);
    assert.ok(mod.summary && typeof mod.summary === 'string', `${mod.slug} missing summary`);
    assert.ok(Array.isArray(mod.groups) && mod.groups.length > 0, `${mod.slug} must have groups`);
  }

  assert.ok(Array.isArray(nav.main_site_tools), 'nav.main_site_tools must be an array');
  assert.equal(nav.main_site_tools.length, 5, 'nav.main_site_tools must list 5 entries');

  const expectedTools = [
    ['生辰八字排盘', 'https://tianjiyao.com/zh/bazi'],
    ['紫微斗数排盘', 'https://tianjiyao.com/zh/ziwei'],
    ['AI 六爻起卦', 'https://tianjiyao.com/zh/ai-divination'],
    ['命理合盘分析', 'https://tianjiyao.com/zh/hepan'],
    ['64 卦全查', 'https://tianjiyao.com/zh/64-gua'],
  ];
  for (const [label, url] of expectedTools) {
    const tool = nav.main_site_tools.find((t) => t.label === label && t.url === url);
    assert.ok(tool, `main_site_tools must include ${label} -> ${url}`);
    assert.ok(tool.id && typeof tool.id === 'string', `${label} missing id`);
    assert.ok(tool.desc && typeof tool.desc === 'string', `${label} missing desc`);
    assert.ok(tool.slot && typeof tool.slot === 'string', `${label} missing slot`);
  }
});

test('nav.yml maps every one of the 198 module pages cleanly with valid metadata', () => {
  const nav = yaml.parse(fs.readFileSync(NAV_PATH, 'utf8'));
  const diskModuleDocs = getModuleDocs();
  assert.equal(diskModuleDocs.length, 198, 'Expected 198 module markdown files under docs/');

  const seenCounts = new Map();
  for (const mod of nav.modules) {
    for (const group of mod.groups) {
      assert.ok(group.label && typeof group.label === 'string', `${mod.slug} group missing label`);
      assert.ok(Array.isArray(group.items) && group.items.length > 0, `${mod.slug}/${group.label} items missing`);

      for (const item of group.items) {
        assert.ok(item.path && item.path.startsWith(`${mod.slug}/`), `Invalid item path ${item.path} in ${mod.slug}`);
        assert.ok(fs.existsSync(path.join(DOCS_DIR, item.path)), `Missing file for nav item: ${item.path}`);
        assert.ok(item.title && typeof item.title === 'string', `${item.path} missing title`);
        assert.equal(item.url, expectedJekyllUrl(item.path), `${item.path} url mismatch`);
        assert.ok(VALID_LEVELS.has(item.level), `${item.path} invalid level: ${item.level}`);
        assert.ok(
          Number.isInteger(item.read_time) && item.read_time > 0,
          `${item.path} read_time must be integer > 0, got ${item.read_time}`
        );

        seenCounts.set(item.path, (seenCounts.get(item.path) || 0) + 1);
      }
    }
  }

  for (const relPath of diskModuleDocs) {
    assert.equal(seenCounts.get(relPath), 1, `${relPath} must appear exactly once in nav.yml`);
  }
});

test('cta_routes.yml resolves valid main-site CTAs for all non-YMYL pages and fixes practice/learning-hub gaps', () => {
  const ctaRoutes = yaml.parse(fs.readFileSync(CTA_ROUTES_PATH, 'utf8'));
  assert.ok(ctaRoutes && ctaRoutes.defaults && ctaRoutes.prefixes && ctaRoutes.exact, 'cta_routes.yml missing defaults/prefixes/exact');

  // Verify every URL defined inside cta_routes.yml uses verified HTTP 200 main-site URLs (never /zh/learn)
  const routeGroups = [
    ...Object.entries(ctaRoutes.defaults),
    ...Object.entries(ctaRoutes.prefixes),
    ...Object.entries(ctaRoutes.exact),
  ];
  for (const [key, entry] of routeGroups) {
    assert.ok(
      VERIFIED_MAIN_SITE_URLS.has(entry.cta_primary_url),
      `cta_routes entry "${key}" primary URL must be verified HTTP 200 (not /zh/learn): ${entry.cta_primary_url}`
    );
    if (entry.cta_secondary_type === 'internal') {
      assert.ok(
        entry.cta_secondary_url && entry.cta_secondary_url.startsWith('/'),
        `cta_routes entry "${key}" internal secondary URL must start with /: ${entry.cta_secondary_url}`
      );
      const internalRel = entry.cta_secondary_url.endsWith('/')
        ? `${entry.cta_secondary_url.slice(1)}index.md`
        : `${entry.cta_secondary_url.slice(1).replace(/\.html$/, '')}.md`;
      assert.ok(
        fs.existsSync(path.join(DOCS_DIR, internalRel)),
        `cta_routes entry "${key}" internal secondary URL must resolve to an existing doc (${internalRel})`
      );
    } else if (entry.cta_secondary_url) {
      assert.ok(
        VERIFIED_MAIN_SITE_URLS.has(entry.cta_secondary_url),
        `cta_routes entry "${key}" external secondary URL must be verified HTTP 200 (not /zh/learn): ${entry.cta_secondary_url}`
      );
    }
  }

  // Practice default must NOT force career/wealth pages to ai-divination
  assert.notEqual(
    ctaRoutes.defaults.practice.cta_primary_url,
    'https://tianjiyao.com/zh/ai-divination',
    'defaults.practice must not default to ai-divination'
  );

  // Career/wealth prefixes must route to /zh/bazi
  for (const pfx of [
    'practice/career',
    'practice/wealth',
    'practice/income',
    'practice/offer',
    'practice/entrepreneurship',
    'practice/big-platform',
    'practice/jump-again',
    'practice/side-income',
  ]) {
    assert.equal(
      resolveRouteFromTable(`${pfx}-test.md`, ctaRoutes).cta_primary_url,
      'https://tianjiyao.com/zh/bazi',
      `Prefix ${pfx} must route to /zh/bazi`
    );
  }

  // Relationship prefixes must route to /zh/hepan
  for (const pfx of ['practice/marriage', 'practice/relationship', 'practice/comprehensive-compatibility']) {
    assert.equal(
      resolveRouteFromTable(`${pfx}-test.md`, ctaRoutes).cta_primary_url,
      'https://tianjiyao.com/zh/hepan',
      `Prefix ${pfx} must route to /zh/hepan`
    );
  }

  // Theory sub-topics must route to their matching system (not all forced to /zh/bazi)
  assert.equal(
    resolveRouteFromTable('theory/palace-field-framework.md', ctaRoutes).cta_primary_url,
    'https://tianjiyao.com/zh/ziwei',
    'theory/palace-field-framework.md must route to /zh/ziwei'
  );
  assert.equal(
    resolveRouteFromTable('theory/palace-field-misjudgment-cases.md', ctaRoutes).cta_primary_url,
    'https://tianjiyao.com/zh/ziwei',
    'theory/palace-field-misjudgment-cases.md must route to /zh/ziwei'
  );
  assert.equal(
    resolveRouteFromTable('theory/najia-xiangyi-framework.md', ctaRoutes).cta_primary_url,
    'https://tianjiyao.com/zh/ai-divination',
    'theory/najia-xiangyi-framework.md must route to /zh/ai-divination'
  );
  assert.equal(
    resolveRouteFromTable('theory/najia-xiangyi-misjudgment-cases.md', ctaRoutes).cta_primary_url,
    'https://tianjiyao.com/zh/ai-divination',
    'theory/najia-xiangyi-misjudgment-cases.md route table entry must route to /zh/ai-divination'
  );
  assert.equal(
    resolveRouteFromTable('theory/shishen-xiangyi-framework.md', ctaRoutes).cta_primary_url,
    'https://tianjiyao.com/zh/bazi/shishen',
    'theory/shishen-xiangyi-framework.md must route to /zh/bazi/shishen'
  );
  assert.equal(
    resolveRouteFromTable('theory/climate-tiaohou-framework.md', ctaRoutes).cta_primary_url,
    'https://tianjiyao.com/zh/bazi/yongshen',
    'theory/climate-tiaohou-framework.md must route to /zh/bazi/yongshen'
  );
  for (const crossPath of [
    'theory/yinyang.md',
    'theory/wuxing-correspondences.md',
    'theory/xiangyi-thinking.md',
    'theory/ganzhi-time-space-framework.md',
  ]) {
    assert.equal(
      resolveRouteFromTable(crossPath, ctaRoutes).cta_primary_url,
      'https://tianjiyao.com/zh',
      `${crossPath} must route to cross-system hub /zh`
    );
  }

  // Learning-hub pages must have internal secondary CTAs and never bounce to /zh/learn
  const learningHubs = [
    'bazi/index.md',
    'bazi/complete-index.md',
    'ziwei/index.md',
    'ziwei/complete-index.md',
    'yijing/index.md',
    'yijing/complete-index.md',
    'theory/index.md',
    'theory/complete-index.md',
    'practice/index.md',
    'practice/learning-map.md',
    'practice/glossary-index.md',
    'practice/case-library.md',
    'practice/topic-navigation-center.md',
    'practice/wealth-career-complete-index.md',
    'ai/index.md',
    'ai/complete-index.md',
  ];
  for (const hubPath of learningHubs) {
    const entry = ctaRoutes.exact[hubPath];
    assert.ok(entry, `Learning hub ${hubPath} must have an exact entry in cta_routes.yml`);
    assert.equal(entry.cta_secondary_type, 'internal', `${hubPath} must set cta_secondary_type: internal`);
    assert.ok(
      entry.cta_secondary_url && entry.cta_secondary_url.startsWith('/'),
      `${hubPath} secondary URL must be internal`
    );
  }

  for (const hubPath of ['practice/learning-map.md', 'practice/glossary-index.md', 'practice/case-library.md']) {
    assert.equal(ctaRoutes.exact[hubPath].cta_primary_url, 'https://tianjiyao.com/zh');
  }

  // Resolve all 200 publishable docs
  const allDocs = getPublishableDocs();
  assert.equal(allDocs.length, 200, 'Expected 200 publishable markdown files');

  let unresolvedCount = 0;
  for (const relPath of allDocs) {
    const { fm } = parseFrontmatter(path.join(DOCS_DIR, relPath));
    const healthYmyl = isHealthYmyl(relPath, fm);
    if (healthYmyl || relPath === 'about.md' || fm.noindex) {
      assert.equal(
        ctaRoutes.exact[relPath],
        undefined,
        `YMYL/about/noindex page ${relPath} must not have an exact entry in cta_routes.yml`
      );
      continue;
    }

    const resolved = resolveEffectiveCta(relPath, fm, ctaRoutes);
    const isVerifiedPrimary = VERIFIED_MAIN_SITE_URLS.has(resolved.cta_primary_url);
    if (!isVerifiedPrimary) {
      unresolvedCount += 1;
    }
    assert.ok(
      isVerifiedPrimary,
      `${relPath} resolved unverified cta_primary_url: ${resolved.cta_primary_url}`
    );
    assert.equal(
      String(resolved.cta_primary_url || '').includes('/zh/learn'),
      false,
      `${relPath} resolved cta_primary_url must not use /zh/learn`
    );
    assert.equal(
      String(resolved.cta_secondary_url || '').includes('/zh/learn'),
      false,
      `${relPath} resolved cta_secondary_url must not use /zh/learn`
    );
    assert.ok(resolved.cta_primary_label, `${relPath} missing cta_primary_label`);
    assert.ok(resolved.cta_heading, `${relPath} missing cta_heading`);
    assert.ok(resolved.cta_description, `${relPath} missing cta_description`);
    assert.ok(resolved.cta_topic, `${relPath} missing cta_topic`);

    if (relPath.startsWith('ai/') || relPath.startsWith('theory/')) {
      assert.equal(resolved.cta_mode, 'light', `${relPath} must resolve cta_mode: light`);
    }
  }
  assert.equal(unresolvedCount, 0);

  for (const baziRel of [
    'bazi/broken-pattern-case-studies.md',
    'bazi/ganzhi-relations.md',
    'bazi/special-pattern-case-studies.md',
  ]) {
    const { fm } = parseFrontmatter(path.join(DOCS_DIR, baziRel));
    const resolved = resolveEffectiveCta(baziRel, fm, ctaRoutes);
    assert.equal(fm.cta_secondary_type, 'internal', `${baziRel} must set cta_secondary_type: internal`);
    assert.equal(resolved.cta_secondary_type, 'internal', `${baziRel} resolved cta_secondary_type must be internal`);
    assert.equal(resolved.cta_secondary_url, '/bazi/complete-index.html', `${baziRel} must resolve secondary CTA to /bazi/complete-index.html`);
    assert.ok(fs.existsSync(path.join(DOCS_DIR, 'bazi', 'complete-index.md')), 'docs/bazi/complete-index.md must exist');
  }
});

test('modular CSS files define design tokens, 3-column shell, widget classes, and zero external @import', () => {
  const tokensPath = path.join(DOCS_DIR, 'assets', 'css', 'tokens.css');
  const layoutPath = path.join(DOCS_DIR, 'assets', 'css', 'layout.css');
  const widgetsPath = path.join(DOCS_DIR, 'assets', 'css', 'widgets.css');

  for (const [label, filePath] of [
    ['tokens.css', tokensPath],
    ['layout.css', layoutPath],
    ['widgets.css', widgetsPath],
  ]) {
    assert.ok(fs.existsSync(filePath), `${label} must exist`);
  }

  const tokensCss = fs.readFileSync(tokensPath, 'utf8');
  const layoutCss = fs.readFileSync(layoutPath, 'utf8');
  const widgetsCss = fs.readFileSync(widgetsPath, 'utf8');

  for (const [label, css] of [
    ['tokens.css', tokensCss],
    ['layout.css', layoutCss],
    ['widgets.css', widgetsCss],
  ]) {
    assert.equal(/@import\b/i.test(css), false, `${label} must not contain @import`);
    assert.equal(/https?:\/\//i.test(css), false, `${label} must not reference external URLs`);
  }

  // Required tokens in tokens.css
  for (const tokenPattern of [
    /--wiki-bg:\s*#f4efe2/,
    /--wiki-surface:\s*#fffdf9/,
    /--wiki-text:\s*#400101/,
    /--wiki-muted:\s*#6a5240/,
    /--wiki-accent:\s*#8e5b2f/,
    /--wiki-highlight:\s*#a64141/,
    /--wiki-radius-/,
    /--wiki-shell-max:\s*1380px/,
    /--wiki-prose-max:\s*760px/,
  ]) {
    assert.match(tokensCss, tokenPattern, `tokens.css missing ${tokenPattern}`);
  }

  // Required layout classes, IDs, breakpoints, and overflow guards in layout.css
  for (const selector of [
    '.wiki-header',
    '.wiki-nav',
    '.wiki-main-dropdown',
    '.wiki-drawer',
    '.wiki-shell--home',
    '.wiki-shell--hub',
    '.wiki-shell--article',
    '.wiki-sidebar',
    '.wiki-prose',
    '.wiki-toc',
    '.toc-mini-cta',
    '.wiki-prev-next',
    '.wiki-search-modal',
    '#wiki-search-modal',
    '#wiki-search-open',
    '#wiki-search-input',
    '#wiki-search-results',
    '#wiki-search-filters',
    '#wiki-drawer',
    '#wiki-drawer-toggle',
    '#wiki-drawer-close',
    '#wiki-main-dropdown-btn',
    '#wiki-main-dropdown-menu',
    '#wiki-toc-list',
  ]) {
    assert.ok(layoutCss.includes(selector), `layout.css missing selector ${selector}`);
  }

  assert.match(layoutCss, /max-width:\s*1199px/, 'layout.css must define <= 1199px tablet breakpoint below 1200px desktop');
  assert.match(layoutCss, /260px\s+minmax\(0,\s*760px\)\s+220px/, 'layout.css must define 3-column grid template');
  assert.match(layoutCss, /240px\s+minmax\(0,\s*1fr\)/, 'layout.css must define 2-column tablet grid template');
  assert.match(layoutCss, /max-width:\s*959px/, 'layout.css must define < 960px mobile drawer breakpoint');
  assert.match(layoutCss, /overflow-x:\s*auto/, 'layout.css must guard tables/pre with overflow-x: auto');
  assert.match(layoutCss, /max-width:\s*100%/, 'layout.css must guard figures/images with max-width: 100%');

  // Required widget & preserved compatibility classes in widgets.css
  for (const selector of [
    '.wiki-faq-list',
    '.wiki-faq-item',
    '.wiki-callout-bar',
    '.site-cta',
    '.ymyl-disclaimer',
    '.article-meta-bar',
    '.wiki-module-grid',
    '.wiki-tool-matrix',
    '.wiki-tool-card',
    '.trigram-calc-widget',
  ]) {
    assert.ok(widgetsCss.includes(selector), `widgets.css missing selector ${selector}`);
  }
});

test('docs/search.json uses layout: null, pre-filters site.pages safely, and emits valid Liquid JSON template', () => {
  const searchJsonPath = path.join(DOCS_DIR, 'search.json');
  assert.ok(fs.existsSync(searchJsonPath), 'docs/search.json must exist');

  const raw = fs.readFileSync(searchJsonPath, 'utf8');
  assert.match(raw, /^---\r?\nlayout:\s*null\r?\n---/, 'docs/search.json must start with layout: null frontmatter');

  // Must pre-filter site.pages via chained where_exp BEFORE the for loop so forloop.last never leaves a trailing comma
  assert.match(raw, /site\.pages[\s\S]*where_exp:/, 'docs/search.json must pre-filter site.pages with where_exp');
  assert.match(raw, /p\.path contains '\.md'/, 'docs/search.json must restrict to .md pages');
  assert.match(raw, /p\.noindex != true/, 'docs/search.json must exclude noindex pages');
  assert.match(raw, /p\.path != 'README\.md'/, 'docs/search.json must exclude README.md');
  assert.match(raw, /p\.path != 'SEO_IMPLEMENTATION_GUIDE\.md'/, 'docs/search.json must exclude SEO_IMPLEMENTATION_GUIDE.md');
  assert.match(raw, /p\.title != nil/, 'docs/search.json must require non-nil title');
  assert.match(raw, /\{%-?\s*unless forloop\.last\s*-?%\},\{%-?\s*endunless\s*-?%\}/, 'docs/search.json must guard commas with forloop.last');
  assert.match(raw, /\|\s*jsonify/, 'docs/search.json must serialize values with jsonify');

  // Required output fields & section mappings
  for (const field of ['"title"', '"url"', '"section"', '"section_slug"', '"level"', '"keywords"', '"summary"', '"faqs"']) {
    assert.ok(raw.includes(field), `docs/search.json missing JSON field ${field}`);
  }
  for (const slug of ['bazi', 'ziwei', 'yijing', 'theory', 'practice', 'ai', 'home']) {
    assert.ok(raw.includes(`'${slug}'`), `docs/search.json missing section_slug ${slug}`);
  }

  // Verify Liquid syntax integrity: balanced tags and no unclosed braces
  const openTags = (raw.match(/\{%/g) || []).length;
  const closeTags = (raw.match(/%\}/g) || []).length;
  assert.equal(openTags, closeTags, 'docs/search.json has unbalanced Liquid {% %} tags');

  const openVars = (raw.match(/\{\{/g) || []).length;
  const closeVars = (raw.match(/\}\}/g) || []).length;
  assert.equal(openVars, closeVars, 'docs/search.json has unbalanced Liquid {{ }} tags');

  // Verify _config.yml includes search.json and does not exclude it
  const config = yaml.parse(fs.readFileSync(path.join(DOCS_DIR, '_config.yml'), 'utf8'));
  assert.ok(Array.isArray(config.include) && config.include.includes('search.json'), '_config.yml include must list search.json');
  assert.equal((config.exclude || []).includes('search.json'), false, '_config.yml must not exclude search.json');

  // Verify excluded non-md files on disk would NOT pass the p.path contains '.md' filter
  for (const excludedPath of [
    '404.html',
    'feed.xml',
    'robots.txt',
    'sitemap.xml',
    'bazi/ten-gods-enhanced.html',
    'docs/bazi/introduction.html',
  ]) {
    assert.ok(fs.existsSync(path.join(DOCS_DIR, excludedPath)), `Expected file ${excludedPath} to exist on disk`);
    assert.equal(excludedPath.includes('.md'), false, `${excludedPath} must be filtered out by p.path contains '.md'`);
  }
});

test('modular Jekyll includes and 3-archetype default.html satisfy DOM, SEO, YMYL, and CTA contracts', () => {
  const includesDir = path.join(DOCS_DIR, '_includes');
  const layoutPath = path.join(DOCS_DIR, '_layouts', 'default.html');
  const requiredIncludes = [
    'head.html',
    'header.html',
    'sidebar.html',
    'toc.html',
    'faq-section.html',
    'site-cta.html',
  ];

  for (const name of requiredIncludes) {
    assert.ok(fs.existsSync(path.join(includesDir, name)), `Missing include: docs/_includes/${name}`);
  }
  assert.ok(fs.existsSync(layoutPath), 'Missing docs/_layouts/default.html');

  const layoutSrc = fs.readFileSync(layoutPath, 'utf8');
  const layoutLineCount = layoutSrc.split(/\r?\n/).length;
  assert.ok(layoutLineCount < 250, `default.html must be < 250 lines, got ${layoutLineCount}`);

  // Balanced Liquid tags across layout and all includes
  for (const [label, src] of [
    ['default.html', layoutSrc],
    ...requiredIncludes.map((n) => [n, fs.readFileSync(path.join(includesDir, n), 'utf8')]),
  ]) {
    const openTags = (src.match(/\{%/g) || []).length;
    const closeTags = (src.match(/%\}/g) || []).length;
    assert.equal(openTags, closeTags, `${label} has unbalanced Liquid {% %} tags`);
    const openVars = (src.match(/\{\{/g) || []).length;
    const closeVars = (src.match(/\}\}/g) || []).length;
    assert.equal(openVars, closeVars, `${label} has unbalanced Liquid {{ }} tags`);
  }

  // default.html shell, CTA, nav, YMYL, meta, script, footer contracts
  for (const inc of requiredIncludes) {
    assert.ok(layoutSrc.includes(`{% include ${inc} %}`), `default.html must include ${inc}`);
  }
  assert.equal(layoutSrc.includes('page-header-cta'), false, 'default.html must NOT render .page-header-cta');
  assert.equal(layoutSrc.includes('wiki-inline-tool-card'), false, 'default.html must NOT auto-inject .wiki-inline-tool-card');
  assert.ok(layoutSrc.includes('wiki-shell--home'), 'default.html missing .wiki-shell--home');
  assert.ok(layoutSrc.includes('wiki-shell--hub'), 'default.html missing .wiki-shell--hub');
  assert.ok(layoutSrc.includes('wiki-shell--article'), 'default.html missing .wiki-shell--article');
  assert.ok(layoutSrc.includes('wiki-prev-next'), 'default.html missing .wiki-prev-next');
  assert.ok(layoutSrc.includes('ymyl-disclaimer'), 'default.html missing .ymyl-disclaimer');
  assert.ok(layoutSrc.includes('article-meta-bar'), 'default.html missing .article-meta-bar');
  assert.ok(layoutSrc.includes('site.data.cta_routes'), 'default.html must resolve CTA routes from site.data.cta_routes');
  assert.ok(layoutSrc.includes("contains '/zh/learn'"), 'default.html must handle legacy /zh/learn hub override');
  assert.ok(layoutSrc.includes('site.data.nav.modules'), 'default.html must resolve active_module from site.data.nav.modules');
  assert.ok(layoutSrc.includes('<script id="wiki-page-meta" type="application/json">'), 'default.html missing #wiki-page-meta');
  assert.match(layoutSrc, /<script\s+src="\{\{\s*'\/assets\/js\/wiki-core\.js'\s*\|\s*relative_url\s*\}\}"\s+defer><\/script>/);
  assert.match(layoutSrc, /\{%\s*unless suppress_site_cta\s*%\}[\s\S]*footer-main-site[\s\S]*\{%\s*endunless\s*%\}/, 'Footer external link must be suppressed when suppress_site_cta');

  // head.html contracts
  const headSrc = fs.readFileSync(path.join(includesDir, 'head.html'), 'utf8');
  for (const token of [
    'og:type',
    'twitter:card',
    '"@type": "Organization"',
    '"@type": "WebPage"',
    '"TechArticle"',
    '"@type": "BreadcrumbList"',
    '"@type": "FAQPage"',
    'rel="canonical"',
    'application/rss+xml',
    'apple-touch-icon.png',
    'G-YY5JFZSDNE',
    '/assets/css/base.css',
    '/assets/css/tokens.css',
    '/assets/css/layout.css',
    '/assets/css/widgets.css',
  ]) {
    assert.ok(headSrc.includes(token), `head.html missing ${token}`);
  }

  // header.html contracts
  const headerSrc = fs.readFileSync(path.join(includesDir, 'header.html'), 'utf8');
  for (const token of [
    'wiki-header',
    'wiki-nav',
    'wiki-brand',
    'wiki-nav-links',
    'wiki-nav-link',
    'wiki-nav-actions',
    'wiki-search-open',
    'wiki-drawer-toggle',
    'wiki-main-dropdown',
    'wiki-main-dropdown-btn',
    'wiki-main-dropdown-menu',
    'site.data.nav.main_site_tools',
    'wiki-main-dropdown__item',
    'wiki-main-dropdown__label',
    'wiki-main-dropdown__desc',
    'wiki-search-modal',
    'wiki-search-modal__dialog',
    'wiki-search-modal__head',
    'data-search-close',
    'wiki-search-input',
    'wiki-search-filters',
    'wiki-search-results',
    'wiki-drawer',
    'wiki-drawer__backdrop',
    'wiki-drawer__panel',
    'wiki-drawer__header',
    'wiki-drawer-close',
  ]) {
    assert.ok(headerSrc.includes(token), `header.html missing ${token}`);
  }
  assert.match(headerSrc, /id="wiki-main-dropdown-menu"[^>]*\bhidden\b/);
  assert.match(headerSrc, /id="wiki-search-modal"[^>]*\bhidden\b/);
  assert.match(headerSrc, /id="wiki-drawer"[^>]*\bhidden\b/);
  assert.equal(headerSrc.includes('wiki-sidebar'), false, 'header.html (#wiki-drawer) must never use .wiki-sidebar');
  const dropdownMatches = headerSrc.match(/\{%\s*unless suppress_site_cta\s*%\}[\s\S]*?wiki-main-dropdown[\s\S]*?\{%\s*endunless\s*%\}/);
  assert.ok(dropdownMatches, 'header.html must guard .wiki-main-dropdown with {% unless suppress_site_cta %}');

  // sidebar.html contracts
  const sidebarSrc = fs.readFileSync(path.join(includesDir, 'sidebar.html'), 'utf8');
  for (const token of [
    '<aside class="wiki-sidebar"',
    'wiki-sidebar__title',
    'wiki-sidebar__group',
    'wiki-sidebar__group-label',
    'wiki-sidebar__list',
    'wiki-sidebar__link',
    'is-active',
    'wiki-sidebar__badge',
  ]) {
    assert.ok(sidebarSrc.includes(token), `sidebar.html missing ${token}`);
  }

  // toc.html contracts
  const tocSrc = fs.readFileSync(path.join(includesDir, 'toc.html'), 'utf8');
  for (const token of [
    '<aside class="wiki-toc"',
    'wiki-toc__title',
    '本页大纲',
    'id="wiki-toc-list"',
    'toc-mini-cta',
    'toc-mini-cta__btn',
    'data-cta-slot="toc-mini"',
  ]) {
    assert.ok(tocSrc.includes(token), `toc.html missing ${token}`);
  }
  assert.match(tocSrc, /\{%\s*unless suppress_site_cta\s*%\}[\s\S]*toc-mini-cta[\s\S]*\{%\s*endunless\s*%\}/);

  // faq-section.html contracts
  const faqSrc = fs.readFileSync(path.join(includesDir, 'faq-section.html'), 'utf8');
  for (const token of [
    'wiki-faq-list',
    'wiki-faq-list__heading',
    '常见问题解答',
    'wiki-faq-item',
    'wiki-faq-item__answer',
    'page.faqs',
    '{% unless page.hide_auto_faq %}',
    'faq.question | escape',
    'faq.answer | escape',
  ]) {
    assert.ok(faqSrc.includes(token), `faq-section.html missing ${token}`);
  }
  assert.match(layoutSrc, /wiki-shell--home[\s\S]*?\{%\s*include\s+faq-section\.html\s*%\}/, 'default.html home mode must embed faq-section.html');
  assert.match(layoutSrc, /wiki-shell--hub[\s\S]*?\{%\s*include\s+faq-section\.html\s*%\}/, 'default.html hub mode must embed faq-section.html');
  assert.match(layoutSrc, /wiki-shell--article[\s\S]*?\{%\s*include\s+faq-section\.html\s*%\}/, 'default.html article mode must embed faq-section.html');

  // site-cta.html contracts
  const siteCtaSrc = fs.readFileSync(path.join(includesDir, 'site-cta.html'), 'utf8');
  for (const token of [
    'site-cta',
    'site-cta-card',
    'site-cta-card--light',
    "cta_mode == 'light'",
    "cta_secondary_type == 'internal'",
    "cta_secondary_url contains '://'",
    'cta_secondary_url | relative_url',
  ]) {
    assert.ok(siteCtaSrc.includes(token), `site-cta.html missing ${token}`);
  }
  assert.match(siteCtaSrc, /\{%\s*unless suppress_site_cta\s*%\}[\s\S]*site-cta-card[\s\S]*\{%\s*endunless\s*%\}/);
  assert.match(siteCtaSrc, /cta_secondary_type == 'internal'[\s\S]*?href="\{\{\s*cta_secondary_url\s*\|\s*relative_url\s*\}\}"(?![^>]*target="_blank")/);

  // Fix Round 1 regression assertions
  assert.ok(headerSrc.includes("site.short_title | default: '天机爻 Wiki'"), 'header.html must use site.short_title for brand');
  assert.ok(headerSrc.includes('mod.short_title | default: mod.title'), 'header.html must use mod.short_title for nav links');
  assert.match(headerSrc, /id="wiki-search-open"[^>]*aria-expanded="false"[^>]*aria-controls="wiki-search-modal"/);
  assert.match(headerSrc, /id="wiki-search-filters"[^>]*role="group"/);
  assert.match(headerSrc, /id="wiki-search-modal"[^>]*data-search-url=/);

  assert.ok(layoutSrc.includes("layout_mode == 'hub' or active_module == nil"), 'default.html must route active_module == nil (about/404) out of 3-col article grid');
  assert.ok(layoutSrc.includes('wiki-shell--solo'), 'default.html must add wiki-shell--solo when active_module is nil');
  assert.match(layoutSrc, /wiki-shell--hub[\s\S]*?<main\b[^>]*\bclass="wiki-prose"[^>]*>/, 'hub mode must use <main class="wiki-prose">');
  assert.equal(layoutSrc.includes('<span></span>'), false, 'default.html must not emit empty <span></span> spacer in .wiki-prev-next');
  assert.match(layoutSrc, /elsif page\.cta_secondary_url != blank[\s\S]*?page\.cta_secondary_type \| default: 'external'/);

  assert.ok(tocSrc.includes('<ul id="wiki-toc-list"></ul>'), 'toc.html must use <ul id="wiki-toc-list"></ul> inside <nav>');

  const layoutCss = fs.readFileSync(path.join(DOCS_DIR, 'assets', 'css', 'layout.css'), 'utf8');
  for (const cssToken of [
    '.wiki-drawer__list',
    '.wiki-drawer__link',
    '.wiki-drawer__badge',
    '.wiki-shell > .wiki-sidebar',
    '.wiki-shell--hub.wiki-shell--solo',
    '.wiki-prev-next__link--next:only-child',
  ]) {
    assert.ok(layoutCss.includes(cssToken), `layout.css missing ${cssToken}`);
  }
});

test('Task 5: homepage portal, bagua dedup, YMYL inline scrub, link fixes, root theme, and dead binary cleanup', () => {
  // 1. docs/index.md portal structure & layout_mode + Kramdown safety
  const expandWidgetIncludes = (body) =>
    body.replace(/\{%\s*include\s+(widgets\/[^\s%]+)\s*%\}/g, (_, relInclude) =>
      fs.readFileSync(path.join(DOCS_DIR, '_includes', relInclude), 'utf8')
    );

  const { fm: homeFm, body: rawHomeBody } = parseFrontmatter(path.join(DOCS_DIR, 'index.md'));
  const homeBody = expandWidgetIncludes(rawHomeBody);
  assert.equal(homeFm.layout_mode, 'home', 'docs/index.md must set layout_mode: home');
  assert.ok(rawHomeBody.includes('{% include widgets/system-router.html %}'), 'docs/index.md must include widgets/system-router.html');
  assert.ok(homeBody.includes('wiki-module-grid'), 'docs/index.md body must contain .wiki-module-grid');
  assert.ok(homeBody.includes('wiki-tool-matrix'), 'docs/index.md body must contain .wiki-tool-matrix');
  assert.ok(homeBody.includes('id="wiki-system-router-mount"'), 'docs/index.md body must contain #wiki-system-router-mount');
  assert.match(
    homeBody,
    /<div\s+id="wiki-system-router-mount"[^>]*\bmarkdown="1"/,
    'docs/index.md #wiki-system-router-mount must declare markdown="1"'
  );
  assert.match(
    homeBody,
    /<div\s+class="wiki-module-grid"[^>]*\bmarkdown="1"/,
    'docs/index.md .wiki-module-grid must declare markdown="1"'
  );
  const moduleCardTags = homeBody.match(/<div\s+class="wiki-module-card"[^>]*>/g) || [];
  assert.equal(moduleCardTags.length, 6, 'docs/index.md must have 6 .wiki-module-card elements');
  for (const tag of moduleCardTags) {
    assert.match(tag, /\bmarkdown="1"/, `Every .wiki-module-card must declare markdown="1": ${tag}`);
  }
  if (/\[[^\]]+\]\([^)]+\)/.test((homeBody.match(/<div\s+class="wiki-tool-matrix"[\s\S]*?<\/div>\s*\n##/) || [''])[0])) {
    assert.match(
      homeBody,
      /<div\s+class="wiki-tool-matrix"[^>]*\bmarkdown="1"/,
      'docs/index.md .wiki-tool-matrix with Markdown links must declare markdown="1"'
    );
  }
  const homeDivLines = homeBody.split(/\r?\n/);
  let divDepth = 0;
  for (let i = 0; i < homeDivLines.length; i += 1) {
    const line = homeDivLines[i];
    const opens = (line.match(/<div\b/g) || []).length;
    const closes = (line.match(/<\/div>/g) || []).length;
    if (divDepth > 0 || opens > 0) {
      assert.equal(
        /^ {4,}/.test(line),
        false,
        `docs/index.md line inside <div> must not start with 4+ spaces (Kramdown code-block hazard): line ${i + 1}: ${line}`
      );
    }
    divDepth = Math.max(0, divDepth + opens - closes);
  }

  // 2. docs/yijing/bagua.md removes duplicate .wiki-callout-bar while preserving .trigram-calc-widget
  const baguaSrc = fs.readFileSync(path.join(DOCS_DIR, 'yijing', 'bagua.md'), 'utf8');
  assert.equal(baguaSrc.includes('<div class="wiki-callout-bar">'), false, 'docs/yijing/bagua.md must NOT contain <div class="wiki-callout-bar">');
  assert.ok(expandWidgetIncludes(baguaSrc).includes('trigram-calc-widget'), 'docs/yijing/bagua.md must keep .trigram-calc-widget');

  // 3. None of the 15 is_health_ymyl files contain tianjiyao.com in Markdown body, and health-divination.md clears promotional CTA frontmatter
  const allDocs = getPublishableDocs();
  let ymylCount = 0;
  for (const relPath of allDocs) {
    const { fm, body } = parseFrontmatter(path.join(DOCS_DIR, relPath));
    if (isHealthYmyl(relPath, fm)) {
      ymylCount += 1;
      assert.equal(
        body.includes('tianjiyao.com'),
        false,
        `YMYL doc ${relPath} must NOT contain tianjiyao.com in Markdown body`
      );
    }
  }
  assert.equal(ymylCount, 15, 'Expected exactly 15 is_health_ymyl files');

  const { fm: healthDivFm } = parseFrontmatter(path.join(DOCS_DIR, 'yijing', 'health-divination.md'));
  assert.equal(healthDivFm.hide_site_cta, true, 'docs/yijing/health-divination.md must set hide_site_cta: true');
  for (const promoKey of ['cta_heading', 'cta_description', 'cta_primary_url', 'cta_primary_label', 'cta_secondary_url', 'cta_secondary_label']) {
    assert.equal(healthDivFm[promoKey], undefined, `docs/yijing/health-divination.md must not define promotional ${promoKey}`);
  }

  // 4. docs/about.md and docs/ziwei/stars.md use valid relative .md links
  const aboutSrc = fs.readFileSync(path.join(DOCS_DIR, 'about.md'), 'utf8');
  assert.ok(aboutSrc.includes('practice/scientific-perspective.md'), 'docs/about.md must link practice/scientific-perspective.md');
  assert.equal(aboutSrc.includes('practice/scientific-perspective.html'), false, 'docs/about.md must not link .html');

  const starsSrc = fs.readFileSync(path.join(DOCS_DIR, 'ziwei', 'stars.md'), 'utf8');
  assert.ok(starsSrc.includes('../about.md'), 'docs/ziwei/stars.md must link ../about.md');
  assert.equal(starsSrc.includes('](/about.html)'), false, 'docs/ziwei/stars.md must not link /about.html');

  // 5. Root index.html uses parchment/burgundy tokens and NOT #155799
  const rootIndexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const hex of ['#f4efe2', '#400101', '#a64141', '#8e5b2f']) {
    assert.ok(rootIndexHtml.includes(hex), `index.html missing theme token ${hex}`);
  }
  assert.equal(rootIndexHtml.includes('#155799'), false, 'index.html must NOT contain #155799');

  // 6. No file in docs/ outside assets/ or _site/ exceeds 500KB (512000 bytes)
  const nonAssetFiles = glob.sync('**/*', {
    cwd: DOCS_DIR,
    nodir: true,
    ignore: ['assets/**', '_site/**', 'node_modules/**'],
  });
  for (const relPath of nonAssetFiles) {
    const size = fs.statSync(path.join(DOCS_DIR, relPath)).size;
    assert.ok(size <= 512000, `docs/${relPath} exceeds 500KB (${size} bytes)`);
  }
});
