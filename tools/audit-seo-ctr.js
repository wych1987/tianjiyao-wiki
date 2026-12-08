#!/usr/bin/env node

/**
 * 全站 SEO CTR 健康度与通用模版规范审计工具
 * 用于排查全站页面是否存在"高曝光低点击"的典型通病：
 * 1. 缺少 seo_title 或标题过于学术化（劝退用户）
 * 2. 缺少 FAQPage 结构化问答（错失 Google SERP 展开卡片）
 * 3. 首屏无结构化速查表格（错失 Position 0 精选摘要）
 * 4. Description 过于假大空（无点击勾子）
 * 5. 是否残留内部运营用语（合规检查）
 * 6. 模块维度统计、level/read_time 覆盖率、薄弱文档 (<1,800 字) 与 YMYL 正文外链合规性
 */

const fs = require('fs');
const path = require('path');
const glob = require('glob');
const yaml = require('yaml');

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const CTA_ROUTES_PATH = path.join(DOCS_DIR, '_data', 'cta_routes.yml');

const MODULE_SLUGS = ['bazi', 'ziwei', 'yijing', 'theory', 'practice', 'ai'];
const ACADEMIC_WORDS = ['理论研究', '完整理论', '的奥秘', '体系研究', '哲学基础', '源流考'];
const FORBIDDEN_WORDS = ['承接', '分层', '页面职责', '搜索意图', '主词', '导流', '流量承接', '覆盖意图'];

// GSC 重点监控页面（高曝光清单）
const PRIORITY_DOCS = [
  'docs/theory/earthly-branches.md',
  'docs/theory/sixty-jiazi.md',
  'docs/bazi/luck-cycles.md',
  'docs/bazi/pattern-analysis.md',
  'docs/bazi/four-pillars.md',
  'docs/ziwei/index.md',
  'docs/ziwei/four-transformations.md',
  'docs/yijing/divination-methods.md',
  'docs/yijing/liuyao.md',
  'docs/yijing/hexagrams.md'
];

let cachedCtaRoutes = null;

function loadCtaRoutes() {
  if (cachedCtaRoutes !== null) return cachedCtaRoutes;
  if (!fs.existsSync(CTA_ROUTES_PATH)) {
    cachedCtaRoutes = {};
    return cachedCtaRoutes;
  }
  cachedCtaRoutes = yaml.parse(fs.readFileSync(CTA_ROUTES_PATH, 'utf8')) || {};
  return cachedCtaRoutes;
}

function hasClearValueHook(desc) {
  const d = typeof desc === 'string' ? desc : '';
  return d.startsWith('【') || d.includes('速查') || d.includes('对照表') || d.includes('口诀');
}

function isHealthYmyl(relPath, fm = {}) {
  const p = String(relPath || '');
  return (
    p.includes('health') ||
    p.includes('medical') ||
    p.includes('recovery') ||
    p.includes('burnout') ||
    p.includes('stress') ||
    p.includes('return-to-work') ||
    fm.cta_topic === 'health' ||
    fm.cta_topic === 'medical-boundary'
  );
}

function countBodyNonWsChars(rawContent) {
  let text = String(rawContent || '');
  const fmMatch = text.match(/^---\r?\n(?:[\s\S]*?\r?\n)?---\r?\n?([\s\S]*)$/);
  if (fmMatch) {
    text = fmMatch[1];
  }
  text = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\{%-?\s*include\b[\s\S]*?-?%\}/g, '')
    .replace(/\s+/g, '');
  return text.length;
}

function resolveCtaUrl(relPath, fm = {}, moduleName = 'root', isYmyl = false, ctaRoutes = loadCtaRoutes()) {
  const isNoindex =
    fm.noindex === true ||
    (typeof fm.robots === 'string' && /\bnoindex\b/i.test(fm.robots));

  if (isYmyl || relPath === 'about.md' || isNoindex) {
    return null;
  }

  if (fm.cta_primary_url && String(fm.cta_primary_url).trim()) {
    return String(fm.cta_primary_url).trim();
  }

  const exact = ctaRoutes.exact || {};
  if (exact[relPath] && exact[relPath].cta_primary_url) {
    return exact[relPath].cta_primary_url;
  }

  const prefixes = ctaRoutes.prefixes || {};
  const matchingPrefixes = Object.keys(prefixes)
    .filter((prefix) => relPath.startsWith(prefix))
    .sort((a, b) => b.length - a.length);
  if (matchingPrefixes.length > 0 && prefixes[matchingPrefixes[0]].cta_primary_url) {
    return prefixes[matchingPrefixes[0]].cta_primary_url;
  }

  const topics = ctaRoutes.topics || {};
  if (fm.cta_topic && topics[fm.cta_topic] && topics[fm.cta_topic].cta_primary_url) {
    return topics[fm.cta_topic].cta_primary_url;
  }

  const sections = ctaRoutes.sections || {};
  if (sections[moduleName] && sections[moduleName].cta_primary_url) {
    return sections[moduleName].cta_primary_url;
  }

  const defaults = ctaRoutes.defaults || {};
  if (defaults[moduleName] && defaults[moduleName].cta_primary_url) {
    return defaults[moduleName].cta_primary_url;
  }
  if (defaults._default && defaults._default.cta_primary_url) {
    return defaults._default.cta_primary_url;
  }

  return null;
}

function auditDoc(filePath) {
  const absFilePath = path.resolve(filePath);
  const content = fs.readFileSync(absFilePath, 'utf8');
  const relativePath = path.relative(ROOT, absFilePath).split(path.sep).join('/');
  const rawRelToDocs = path.relative(DOCS_DIR, absFilePath).split(path.sep).join('/');
  const isInsideDocs =
    Boolean(rawRelToDocs) && !rawRelToDocs.startsWith('..') && !path.isAbsolute(rawRelToDocs);
  const relPath = isInsideDocs ? rawRelToDocs : path.basename(absFilePath);

  const parts = relPath.split('/');
  const mod = parts.length > 1 && MODULE_SLUGS.includes(parts[0]) ? parts[0] : 'root';

  const match = content.match(/^---\r?\n([\s\S]*?\r?\n)?---\r?\n?([\s\S]*)$/);
  if (!match) return null;

  const rawFrontMatter = match[1] || '';
  const body = match[2] || '';
  let data = {};
  try {
    data = (rawFrontMatter.trim() ? yaml.parse(rawFrontMatter) : {}) || {};
  } catch (e) {
    return { relativePath, relPath, module: mod, error: 'YAML parse error' };
  }

  const title = data.title || '';
  const seoTitle = data.seo_title || '';
  const desc = data.description || '';
  const faqs = Array.isArray(data.faqs) ? data.faqs : [];

  // 检查标题是否包含学术泛化词
  const titleHasAcademic = ACADEMIC_WORDS.some((w) => title.includes(w) || seoTitle.includes(w));

  // 检查首屏（前 120 行）是否有 Markdown 表格
  const first120Lines = body.split(/\r?\n/).slice(0, 120).join('\n');
  const hasTopTable = /\|.+\|.+\|/.test(first120Lines);

  // 检查 Description 是否有 Hook
  const descHasHook = hasClearValueHook(desc);

  // 检查违规用语
  const forbiddenFound = FORBIDDEN_WORDS.filter((w) => content.includes(w));

  // 计算 CTR 优化评分 (0 - 100)
  let score = 100;
  const issues = [];

  if (!seoTitle) {
    score -= 25;
    issues.push('缺少专属 seo_title');
  }
  if (titleHasAcademic) {
    score -= 20;
    issues.push('标题含学术劝退词（如理论研究/奥秘）');
  }
  if (faqs.length === 0) {
    score -= 25;
    issues.push('未配置 FAQPage 结构化问答');
  }
  if (!hasTopTable) {
    score -= 15;
    issues.push('首屏前120行缺少速查大表（错失 Position 0）');
  }
  if (!descHasHook) {
    score -= 15;
    issues.push('Description 缺少点击 Hook（偏陈旧叙述）');
  }
  if (forbiddenFound.length > 0) {
    issues.push(`含内部辞令: ${forbiddenFound.join(',')}`);
  }

  const hasLevel = Boolean(data.level && String(data.level).trim());
  const hasReadTime = Boolean(
    data.read_time !== undefined && data.read_time !== null && String(data.read_time).trim()
  );
  const bodyCharCount = countBodyNonWsChars(content);
  const isYmyl = isHealthYmyl(relPath, data);
  const ymylBodyClean = !isYmyl || !/tianjiyao\.com/i.test(body);
  const resolvedCtaUrl = resolveCtaUrl(relPath, data, mod, isYmyl, loadCtaRoutes());

  return {
    relativePath,
    relPath,
    module: mod,
    title,
    seoTitle,
    score: Math.max(0, score),
    issues,
    hasFaqs: faqs.length > 0,
    hasTopTable,
    hasLevel,
    hasReadTime,
    bodyCharCount,
    isYmyl,
    ymylBodyClean,
    resolvedCtaUrl,
    isPriority: PRIORITY_DOCS.includes(relativePath)
  };
}

function run() {
  const files = glob
    .sync('docs/**/*.md', {
      cwd: ROOT,
      nodir: true,
      ignore: ['docs/_layouts/**', 'docs/_includes/**']
    })
    .filter((f) => !f.includes('README') && !f.includes('SEO_'));

  const results = files.map((f) => auditDoc(path.join(ROOT, f))).filter((r) => r && !r.error);

  console.log('====================================================');
  console.log('   📊 天机爻 Wiki 全站高曝光高 CTR 通用规范审计报告');
  console.log('====================================================\n');

  // 先看重点监控页面
  console.log('🔥 【GSC 重点高曝光页面健康度】');
  const priorityResults = results.filter((r) => r.isPriority);
  priorityResults.forEach((r) => {
    const statusIcon = r.score >= 85 ? '✅ 优秀' : r.score >= 60 ? '⚠️ 中等' : '❌ 极差 (0点击高危)';
    console.log(`[${statusIcon}] ${r.score}分 | ${r.relativePath}`);
    if (r.issues.length > 0) {
      console.log(`   ↳ 待优化: ${r.issues.join(' | ')}`);
    }
  });

  console.log('\n----------------------------------------------------');
  const total = results.length;
  const noFaqs = results.filter((r) => !r.hasFaqs).length;
  const noTable = results.filter((r) => !r.hasTopTable).length;
  const noSeoTitle = results.filter((r) => !r.seoTitle).length;
  const avgScore = total > 0 ? Math.round(results.reduce((s, r) => s + r.score, 0) / total) : 0;

  const withLevel = results.filter((r) => r.hasLevel).length;
  const withReadTime = results.filter((r) => r.hasReadTime).length;
  const thinDocs = results.filter((r) => r.relPath !== 'about.md' && r.bodyCharCount < 1800);
  const ymylDocs = results.filter((r) => r.isYmyl);
  const ymylLeaks = ymylDocs.filter((r) => !r.ymylBodyClean);

  console.log(`全站文档总计: ${total} 篇 | 全站平均 CTR 评分: ${avgScore} 分`);
  console.log(`  - 缺失 FAQ 结构化数据: ${noFaqs} 篇 (${Math.round((noFaqs / total) * 100)}%)`);
  console.log(`  - 缺失首屏速查大表: ${noTable} 篇 (${Math.round((noTable / total) * 100)}%)`);
  console.log(`  - 缺失专属 seo_title: ${noSeoTitle} 篇 (${Math.round((noSeoTitle / total) * 100)}%)`);
  console.log(`  - level 覆盖率: ${withLevel}/${total} (${Math.round((withLevel / total) * 100)}%)`);
  console.log(`  - read_time 覆盖率: ${withReadTime}/${total} (${Math.round((withReadTime / total) * 100)}%)`);
  console.log(`  - 正文 < 1,800 字薄弱文档（不含 about.md）: ${thinDocs.length} 篇`);
  console.log(`  - YMYL 健康边界文档: ${ymylDocs.length} 篇 | 正文残留主站外链: ${ymylLeaks.length} 篇`);

  console.log('\n📦 【分模块 CTR 与结构覆盖概览】');
  for (const mod of [...MODULE_SLUGS, 'root']) {
    const modDocs = results.filter((r) => r.module === mod);
    if (modDocs.length === 0) continue;
    const modAvg = Math.round(modDocs.reduce((s, r) => s + r.score, 0) / modDocs.length);
    const modThin = modDocs.filter((r) => r.relPath !== 'about.md' && r.bodyCharCount < 1800).length;
    const modLevel = modDocs.filter((r) => r.hasLevel).length;
    const modReadTime = modDocs.filter((r) => r.hasReadTime).length;
    console.log(
      `  - ${mod.padEnd(8)} : ${String(modDocs.length).padStart(2)} 篇 | 均分 ${String(modAvg).padStart(3)} | <1800字 ${String(modThin).padStart(2)} | level ${modLevel}/${modDocs.length} | read_time ${modReadTime}/${modDocs.length}`
    );
  }
  console.log('====================================================\n');
}

if (require.main === module) {
  run();
}

module.exports = {
  auditDoc,
  FORBIDDEN_WORDS,
  PRIORITY_DOCS,
  isHealthYmyl,
  countBodyNonWsChars,
  hasClearValueHook,
  resolveCtaUrl
};
