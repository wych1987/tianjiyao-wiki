#!/usr/bin/env node

/**
 * 文档结构分析工具
 */

const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');
const chalk = require('chalk');
const yaml = require('yaml');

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

function stripFencedCodeBlocks(markdown) {
    const lines = String(markdown || '').split(/\r?\n/);
    const kept = [];
    let openFenceChar = null;
    let openFenceLen = 0;

    for (const line of lines) {
        const trimmed = line.trim();
        if (!openFenceChar) {
            const openMatch = trimmed.match(/^(`{3,}|~{3,})/);
            if (openMatch) {
                openFenceChar = openMatch[1][0];
                openFenceLen = openMatch[1].length;
                continue;
            }
            kept.push(line);
        } else {
            const closeRegex = new RegExp(`^\\${openFenceChar}{${openFenceLen},}\\s*$`);
            if (closeRegex.test(trimmed)) {
                openFenceChar = null;
                openFenceLen = 0;
            }
        }
    }

    return kept.join('\n');
}

function isIgnoredOrExternalHref(href) {
    const trimmed = String(href || '').trim();
    return (
        !trimmed ||
        trimmed.startsWith('#') ||
        /^(https?:|mailto:|tel:|javascript:|\/\/)/i.test(trimmed)
    );
}

class DocumentAnalyzer {
    constructor(docsPath = 'docs') {
        this.docsPath = docsPath;
    }

    /**
     * 解析单篇 Markdown 文档（剥离 frontmatter 与 ```/~~~ 围栏代码块）
     */
    parseDocument(content, relPath = '') {
        const raw = String(content || '');
        let hasYamlFrontMatter = false;
        let frontmatter = {};
        let body = raw;

        const fmMatch = raw.match(/^---\r?\n([\s\S]*?\r?\n)?---\r?\n?([\s\S]*)$/);
        if (fmMatch) {
            hasYamlFrontMatter = true;
            body = fmMatch[2] || '';
            try {
                const rawFm = fmMatch[1] || '';
                frontmatter = (rawFm.trim() ? yaml.parse(rawFm) : {}) || {};
            } catch (error) {
                frontmatter = {};
            }
        }

        const cleanBody = stripFencedCodeBlocks(body);

        const headings = [];
        for (const line of cleanBody.split('\n')) {
            const match = line.match(/^(#{1,6})\s+(.+)$/);
            if (match) {
                headings.push({
                    level: match[1].length,
                    text: match[2].trim()
                });
            }
        }

        const bottomLinkHeadings = headings.filter((h) =>
            /^(?:[一二三四五六七八九十\d]+[、.\s]*)?(?:📚\s*)?(?:相关链接|相关阅读)\s*$/.test(h.text)
        );
        const hasDuplicateBottomSections = bottomLinkHeadings.length > 1;

        const links = [];
        const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
        let linkMatch;
        while ((linkMatch = linkRegex.exec(cleanBody)) !== null) {
            if (linkMatch.index > 0 && cleanBody[linkMatch.index - 1] === '!') {
                continue;
            }
            const rawUrl = linkMatch[2].trim().split(/\s+/)[0];
            links.push({
                text: linkMatch[1],
                url: rawUrl,
                isInternal: !isIgnoredOrExternalHref(rawUrl)
            });
        }

        const images = [];
        const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
        let imageMatch;
        while ((imageMatch = imageRegex.exec(cleanBody)) !== null) {
            images.push({
                alt: imageMatch[1],
                src: imageMatch[2].trim().split(/\s+/)[0]
            });
        }

        const bodyCharCount = countBodyNonWsChars(raw);
        const isYmyl = isHealthYmyl(relPath, frontmatter);
        const ymylBodyClean = !isYmyl || !/tianjiyao\.com/i.test(body);

        return {
            hasYamlFrontMatter,
            frontmatter,
            body,
            title: frontmatter.title || null,
            description: frontmatter.description || null,
            keywords: Array.isArray(frontmatter.keywords) ? frontmatter.keywords : [],
            breadcrumbs: Array.isArray(frontmatter.breadcrumbs) ? frontmatter.breadcrumbs : [],
            wordCount: raw.length,
            charCount: raw.replace(/\s/g, '').length,
            bodyCharCount,
            headings,
            links,
            images,
            hasDuplicateBottomSections,
            bottomLinkHeadingsCount: bottomLinkHeadings.length,
            isYmyl,
            ymylBodyClean
        };
    }

    /**
     * 分析文档元数据（兼容原有接口）
     */
    analyzeMetadata(content, relPath = '') {
        const parsed = this.parseDocument(content, relPath);
        return {
            hasYamlFrontMatter: parsed.hasYamlFrontMatter,
            frontmatter: parsed.frontmatter,
            title: parsed.title,
            description: parsed.description,
            keywords: parsed.keywords,
            breadcrumbs: parsed.breadcrumbs,
            wordCount: parsed.wordCount,
            charCount: parsed.charCount,
            bodyCharCount: parsed.bodyCharCount,
            headings: parsed.headings,
            links: parsed.links,
            images: parsed.images,
            hasDuplicateBottomSections: parsed.hasDuplicateBottomSections,
            bottomLinkHeadingsCount: parsed.bottomLinkHeadingsCount,
            isYmyl: parsed.isYmyl,
            ymylBodyClean: parsed.ymylBodyClean
        };
    }

    /**
     * 统一内部链接解析器：
     * - 忽略外链 http(s): / mailto: / #anchor / tel: / javascript:
     * - 剥离 #anchor 与 ?query
     * - 以 / 开头相对于 docsPath 解析，否则相对于源文件所在目录解析
     * - 规范化尾部 / -> /index.md，支持 .html -> .md / /index.md 映射
     * - 确认目标文件存在于 docsPath 内
     */
    resolveInternalLinkTarget(sourceFilePath, href) {
        if (isIgnoredOrExternalHref(href)) {
            return {
                href,
                ignored: true,
                isInternal: false,
                exists: true,
                resolvedPath: null,
                relativePath: null
            };
        }

        const withoutAnchor = String(href).trim().split('#')[0].split('?')[0].trim();
        if (!withoutAnchor) {
            return {
                href,
                ignored: true,
                isInternal: false,
                exists: true,
                resolvedPath: null,
                relativePath: null
            };
        }

        let cleanHref = withoutAnchor;
        try {
            cleanHref = decodeURIComponent(withoutAnchor);
        } catch (_) {
            // keep original if malformed URI sequence
        }

        const docsRoot = path.resolve(this.docsPath);
        let sourceAbs;
        if (path.isAbsolute(sourceFilePath)) {
            sourceAbs = sourceFilePath;
        } else if (fs.existsSync(path.resolve(docsRoot, sourceFilePath))) {
            sourceAbs = path.resolve(docsRoot, sourceFilePath);
        } else if (fs.existsSync(path.resolve(sourceFilePath))) {
            sourceAbs = path.resolve(sourceFilePath);
        } else {
            sourceAbs = path.resolve(docsRoot, sourceFilePath);
        }

        const baseTarget = cleanHref.startsWith('/')
            ? path.resolve(docsRoot, cleanHref.replace(/^\/+/, ''))
            : path.resolve(path.dirname(sourceAbs), cleanHref);

        const insideDocs = baseTarget === docsRoot || baseTarget.startsWith(docsRoot + path.sep);
        if (!insideDocs) {
            return {
                href,
                ignored: false,
                isInternal: true,
                exists: false,
                resolvedPath: null,
                relativePath: null
            };
        }

        const candidates = [];
        if (cleanHref.endsWith('/') || baseTarget === docsRoot) {
            candidates.push(path.join(baseTarget, 'index.md'));
            candidates.push(path.join(baseTarget, 'index.html'));
        } else if (cleanHref.endsWith('.html')) {
            candidates.push(baseTarget);
            candidates.push(baseTarget.replace(/\.html$/, '.md'));
            candidates.push(path.join(baseTarget.replace(/\.html$/, ''), 'index.md'));
        } else if (!path.extname(cleanHref)) {
            candidates.push(baseTarget);
            candidates.push(baseTarget + '.md');
            candidates.push(path.join(baseTarget, 'index.md'));
        } else {
            candidates.push(baseTarget);
        }

        const hit = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
        if (hit) {
            return {
                href,
                ignored: false,
                isInternal: true,
                exists: true,
                resolvedPath: hit,
                relativePath: path.relative(docsRoot, hit).split(path.sep).join('/')
            };
        }

        const fallback = candidates[0] || baseTarget;
        return {
            href,
            ignored: false,
            isInternal: true,
            exists: false,
            resolvedPath: fallback,
            relativePath: path.relative(docsRoot, fallback).split(path.sep).join('/')
        };
    }

    /**
     * 检查 docs/ 下非 assets/ 目录中超过 500KB 的文件
     */
    findOversizedRootAssets(maxBytes = 500 * 1024) {
        const docsRoot = path.resolve(this.docsPath);
        if (!fs.existsSync(docsRoot)) return [];

        const allFiles = glob.sync('**/*', { cwd: docsRoot, nodir: true });
        const oversized = [];
        for (const rel of allFiles) {
            const normalized = rel.split(path.sep).join('/');
            if (normalized.startsWith('assets/') || normalized.startsWith('_site/')) {
                continue;
            }
            const fullPath = path.join(docsRoot, rel);
            const size = fs.statSync(fullPath).size;
            if (size > maxBytes) {
                oversized.push({
                    path: normalized,
                    size,
                    sizeKB: Math.round(size / 1024)
                });
            }
        }
        return oversized;
    }

    /**
     * 分析单个文档
     */
    async analyzeDocument(filePath) {
        const absPath = path.resolve(filePath);
        const docsRoot = path.resolve(this.docsPath);
        const content = await fs.readFile(absPath, 'utf8');
        const rawRel = path.relative(docsRoot, absPath).split(path.sep).join('/');
        const isInsideDocs = Boolean(rawRel) && !rawRel.startsWith('..') && !path.isAbsolute(rawRel);
        const relativePath = isInsideDocs ? rawRel : path.basename(absPath);
        const metadata = this.analyzeMetadata(content, relativePath);

        return {
            path: relativePath,
            fullPath: absPath,
            ...metadata
        };
    }

    /**
     * 生成详细分析报告
     */
    async generateReport() {
        console.log(chalk.blue('📊 天机爻Wiki文档分析报告'));
        console.log('='.repeat(50));

        // 查找所有markdown文件
        const files = glob.sync(path.join(this.docsPath, '**/*.md'), {
            ignore: [
                path.join(this.docsPath, '_layouts/**'),
                path.join(this.docsPath, '_includes/**'),
                path.join(this.docsPath, '_site/**')
            ]
        });
        const excludePatterns = [
            'README.md',
            'SEO_IMPLEMENTATION_GUIDE.md',
            'PROFESSIONAL_DOCS_SYSTEM.md',
            'README_ENHANCE_TOOL.md'
        ];

        const filteredFiles = files.filter(file => {
            const basename = path.basename(file);
            return !excludePatterns.some(pattern => basename.includes(pattern)) &&
                   !basename.startsWith('_') &&
                   !basename.includes('.backup.');
        });

        console.log(chalk.cyan(`📁 总文档数: ${filteredFiles.length}`));

        // 分析每个文档
        const analyses = [];
        for (const file of filteredFiles) {
            const analysis = await this.analyzeDocument(file);
            analyses.push(analysis);
        }

        // 统计信息
        this.generateStatistics(analyses);

        // 质量检查
        this.generateQualityReport(analyses);

        // SEO分析
        this.generateSEOReport(analyses);

        // 结构分析
        this.generateStructureReport(analyses);

        return analyses;
    }

    /**
     * 生成统计信息
     */
    generateStatistics(analyses) {
        console.log(chalk.blue('\n📈 统计信息'));
        console.log('-'.repeat(30));

        // 按目录分类
        const dirStats = {};
        analyses.forEach(doc => {
            const dir = path.dirname(doc.path);
            dirStats[dir] = (dirStats[dir] || 0) + 1;
        });

        console.log(chalk.yellow('按目录分布:'));
        Object.entries(dirStats)
            .sort(([,a], [,b]) => b - a)
            .forEach(([dir, count]) => {
                console.log(`  ${dir}: ${count} 个文档`);
            });

        // 文档大小统计
        const sizes = analyses.map(doc => doc.bodyCharCount);
        const avgSize = sizes.length ? sizes.reduce((sum, size) => sum + size, 0) / sizes.length : 0;
        const maxSize = sizes.length ? Math.max(...sizes) : 0;
        const minSize = sizes.length ? Math.min(...sizes) : 0;

        console.log(chalk.yellow('\n正文非空白字符统计:'));
        console.log(`  平均正文长度: ${Math.round(avgSize)} 字符`);
        console.log(`  最大文档: ${maxSize} 字符`);
        console.log(`  最小文档: ${minSize} 字符`);

        // 标题统计
        const headingCounts = analyses.map(doc => doc.headings.length);
        const avgHeadings = headingCounts.length
            ? headingCounts.reduce((sum, count) => sum + count, 0) / headingCounts.length
            : 0;

        console.log(chalk.yellow('\n标题结构统计:'));
        console.log(`  平均标题数: ${Math.round(avgHeadings)}`);
    }

    /**
     * 生成质量报告
     */
    generateQualityReport(analyses) {
        console.log(chalk.blue('\n🎯 质量分析'));
        console.log('-'.repeat(30));

        let issues = [];

        analyses.forEach(doc => {
            const docIssues = [];

            // 检查YAML front matter
            if (!doc.hasYamlFrontMatter) {
                docIssues.push('缺少YAML front matter');
            }

            // 检查标题
            if (!doc.title) {
                docIssues.push('缺少标题');
            }

            // 检查描述
            if (!doc.description) {
                docIssues.push('缺少描述');
            }

            // 检查关键词
            if (doc.keywords.length === 0) {
                docIssues.push('缺少关键词');
            }

            // 检查内容长度
            if (doc.bodyCharCount < 500) {
                docIssues.push('内容过短');
            }

            // 检查标题结构
            if (doc.headings.length === 0) {
                docIssues.push('缺少标题结构');
            }

            if (docIssues.length > 0) {
                issues.push({
                    path: doc.path,
                    issues: docIssues
                });
            }
        });

        if (issues.length === 0) {
            console.log(chalk.green('✅ 所有文档质量良好！'));
        } else {
            console.log(chalk.red(`❌ 发现 ${issues.length} 个文档存在问题:`));
            issues.forEach(item => {
                console.log(chalk.yellow(`\n📄 ${item.path}:`));
                item.issues.forEach(issue => {
                    console.log(chalk.red(`  - ${issue}`));
                });
            });
        }
    }

    /**
     * 生成SEO报告
     */
    generateSEOReport(analyses) {
        console.log(chalk.blue('\n🔍 SEO分析'));
        console.log('-'.repeat(30));

        const seoIssues = [];

        analyses.forEach(doc => {
            const issues = [];

            // 检查标题长度
            if (doc.title && (doc.title.length < 10 || doc.title.length > 60)) {
                issues.push('标题长度不合适 (建议10-60字符)');
            }

            // 检查描述长度
            if (doc.description && (doc.description.length < 50 || doc.description.length > 160)) {
                issues.push('描述长度不合适 (建议50-160字符)');
            }

            // 检查关键词数量
            if (doc.keywords.length < 3 || doc.keywords.length > 10) {
                issues.push('关键词数量不合适 (建议3-10个)');
            }

            // 检查H1标题
            const h1Count = doc.headings.filter(h => h.level === 1).length;
            if (h1Count !== 1) {
                issues.push('H1标题数量不正确 (应该有且仅有1个)');
            }

            // 检查内部链接
            const internalLinks = doc.links.filter(link => link.isInternal).length;
            if (internalLinks < 2) {
                issues.push('内部链接过少 (建议至少2个)');
            }

            if (issues.length > 0) {
                seoIssues.push({
                    path: doc.path,
                    issues: issues
                });
            }
        });

        if (seoIssues.length === 0) {
            console.log(chalk.green('✅ SEO配置良好！'));
        } else {
            console.log(chalk.yellow(`⚠️  ${seoIssues.length} 个文档需要SEO优化:`));
            seoIssues.slice(0, 5).forEach(item => {
                console.log(chalk.cyan(`\n📄 ${item.path}:`));
                item.issues.forEach(issue => {
                    console.log(chalk.yellow(`  - ${issue}`));
                });
            });

            if (seoIssues.length > 5) {
                console.log(chalk.gray(`\n... 还有 ${seoIssues.length - 5} 个文档存在类似问题`));
            }
        }
    }

    /**
     * 生成结构分析
     */
    generateStructureReport(analyses) {
        console.log(chalk.blue('\n🏗️  结构分析'));
        console.log('-'.repeat(30));

        const allLinks = analyses.flatMap(doc =>
            doc.links.map(link => ({
                source: doc.path,
                ...link
            }))
        );

        const internalLinks = allLinks.filter(link => link.isInternal);
        const externalLinks = allLinks.filter(link => !link.isInternal);

        console.log(chalk.yellow('链接统计:'));
        console.log(`  内部链接: ${internalLinks.length}`);
        console.log(`  外部链接: ${externalLinks.length}`);

        // 检查断链（使用统一链接解析器）
        const brokenLinks = [];
        const linkedDocs = new Set();

        for (const link of internalLinks) {
            const resolved = this.resolveInternalLinkTarget(link.source, link.url);
            if (resolved.ignored) continue;
            if (!resolved.exists) {
                brokenLinks.push({
                    ...link,
                    resolvedTarget: resolved.relativePath
                });
            } else if (resolved.relativePath) {
                linkedDocs.add(resolved.relativePath);
            }
        }

        if (brokenLinks.length > 0) {
            console.log(chalk.red(`\n❌ 发现 ${brokenLinks.length} 个断链:`));
            brokenLinks.slice(0, 10).forEach(link => {
                console.log(chalk.red(`  ${link.source} -> ${link.url}`));
            });
        } else {
            console.log(chalk.green('\n✅ 未发现断链'));
        }

        // 孤立文档检查
        const orphanDocs = analyses.filter(doc => !linkedDocs.has(doc.path) && doc.path !== 'index.md');

        if (orphanDocs.length > 0) {
            console.log(chalk.yellow(`\n⚠️  发现 ${orphanDocs.length} 个孤立文档:`));
            orphanDocs.forEach(doc => {
                console.log(chalk.yellow(`  ${doc.path}`));
            });
        } else {
            console.log(chalk.green('\n✅ 所有文档都有链接关联'));
        }

        // <1800 字符薄弱文档检查（排除 about.md）
        const thinDocs = analyses.filter(doc => doc.path !== 'about.md' && doc.bodyCharCount < 1800);
        if (thinDocs.length > 0) {
            console.log(chalk.yellow(`\n⚠️  正文 < 1,800 字符薄弱文档（不含 about.md）: ${thinDocs.length} 篇`));
        } else {
            console.log(chalk.green('\n✅ 所有知识文档正文均 >= 1,800 字符'));
        }

        // 底部重复链接区块检查
        const duplicateBottomSections = analyses.filter(doc => doc.hasDuplicateBottomSections);
        if (duplicateBottomSections.length > 0) {
            console.log(chalk.yellow(`\n⚠️  发现 ${duplicateBottomSections.length} 个文档含重复底部链接区块:`));
            duplicateBottomSections.forEach(doc => {
                console.log(chalk.yellow(`  ${doc.path}`));
            });
        } else {
            console.log(chalk.green('\n✅ 未发现重复底部链接区块'));
        }

        // YMYL 正文外链合规性检查
        const ymylViolations = analyses.filter(doc => doc.isYmyl && !doc.ymylBodyClean);
        if (ymylViolations.length > 0) {
            console.log(chalk.red(`\n❌ 发现 ${ymylViolations.length} 个 YMYL 健康文档正文含 tianjiyao.com 外链:`));
            ymylViolations.forEach(doc => {
                console.log(chalk.red(`  ${doc.path}`));
            });
        } else {
            console.log(chalk.green('\n✅ YMYL 健康边界文档正文无主站外链'));
        }

        // 非 assets/ 目录超大文件检查 (> 500KB)
        const oversizedRootAssets = this.findOversizedRootAssets();
        if (oversizedRootAssets.length > 0) {
            console.log(chalk.yellow(`\n⚠️  发现 ${oversizedRootAssets.length} 个非 assets/ 超 500KB 文件:`));
            oversizedRootAssets.forEach(file => {
                console.log(chalk.yellow(`  ${file.path} (${file.sizeKB} KB)`));
            });
        } else {
            console.log(chalk.green('\n✅ 未发现非 assets/ 目录超 500KB 文件'));
        }

        return {
            brokenLinks,
            orphanDocs,
            thinDocs,
            duplicateBottomSections,
            ymylViolations,
            oversizedRootAssets
        };
    }
}

DocumentAnalyzer.countBodyNonWsChars = countBodyNonWsChars;
DocumentAnalyzer.isHealthYmyl = isHealthYmyl;
DocumentAnalyzer.stripFencedCodeBlocks = stripFencedCodeBlocks;

// 运行分析
async function runAnalysis() {
    const analyzer = new DocumentAnalyzer('docs');

    try {
        await analyzer.generateReport();
        console.log(chalk.blue('\n✅ 分析完成！'));
    } catch (error) {
        console.error(chalk.red('分析过程出错:'), error);
        process.exit(1);
    }
}

if (require.main === module) {
    runAnalysis();
}

module.exports = DocumentAnalyzer;
