const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/wiki-core.js');

function loadPureExports() {
    delete require.cache[MODULE_PATH];
    return require(MODULE_PATH);
}

test('scoreSearchItem ranks exact title above prefix/substring, keywords, faqs, and summary', () => {
    const { scoreSearchItem } = loadPureExports();

    const exact = { title: '八字', keywords: [], faqs: [], summary: '' };
    const prefix = { title: '八字排盘入门', keywords: [], faqs: [], summary: '' };
    const substring = { title: '什么是八字命理', keywords: [], faqs: [], summary: '' };
    const keywordMatch = { title: '四柱推演', keywords: ['八字', '干支'], faqs: [], summary: '' };
    const faqStringMatch = { title: '命理学', keywords: [], faqs: ['八字怎么看？'], summary: '' };
    const faqObjMatch = { title: '命理学', keywords: [], faqs: [{ q: '八字如何排盘', a: '使用公历转换' }], summary: '' };
    const summaryMatch = { title: '干支历法', keywords: [], faqs: [], summary: '讲解八字基础概念。' };
    const comboNonTitle = {
        title: '四柱推演',
        keywords: ['八字'],
        faqs: [{ question: '八字问题', answer: '解答' }],
        summary: '八字总览'
    };
    const unmatched = { title: '紫微斗数', keywords: ['星曜'], faqs: ['十二宫'], summary: '星盘解析' };

    assert.equal(scoreSearchItem(unmatched, '八字'), 0);
    assert.equal(scoreSearchItem(exact, ''), 0);
    assert.equal(scoreSearchItem(null, '八字'), 0);

    const exactScore = scoreSearchItem(exact, '八字');
    const prefixScore = scoreSearchItem(prefix, '八字');
    const substringScore = scoreSearchItem(substring, '八字');
    const kwScore = scoreSearchItem(keywordMatch, '八字');
    const faqStrScore = scoreSearchItem(faqStringMatch, '八字');
    const faqObjScore = scoreSearchItem(faqObjMatch, '八字');
    const summaryScore = scoreSearchItem(summaryMatch, '八字');
    const comboScore = scoreSearchItem(comboNonTitle, '八字');

    assert.ok(exactScore > prefixScore, `exact (${exactScore}) should outrank prefix (${prefixScore})`);
    assert.ok(exactScore > comboScore, `exact (${exactScore}) should outrank non-title combo (${comboScore})`);
    assert.ok(prefixScore > substringScore, `prefix (${prefixScore}) should outrank substring (${substringScore})`);
    assert.ok(substringScore >= 10, `substring title score (${substringScore}) should be at least 10`);
    assert.ok(substringScore > kwScore, `substring (${substringScore}) should outrank keyword (${kwScore})`);
    assert.equal(kwScore, 6);
    assert.equal(faqStrScore, 4);
    assert.equal(faqObjScore, 4);
    assert.equal(summaryScore, 2);
});

test('searchItems filters by section_slug across all 6 modules, sorts descending, and detects intentToolBanner', () => {
    const { searchItems } = loadPureExports();

    const items = [
        { title: '紫微排盘基础', section: '紫微斗数', section_slug: 'ziwei', keywords: ['排盘'], summary: '紫微命盘', url: '/ziwei/pan/' },
        { title: '八字基础总览', section: '八字命理', section_slug: 'bazi', keywords: ['排盘'], summary: '算八字先学干支', url: '/bazi/intro/' },
        { title: '排盘', section: '八字命理', section_slug: 'bazi', keywords: ['四柱'], summary: '四柱八字排盘', url: '/bazi/paipan/' },
        { title: '周易起卦指南', section: '周易', section_slug: 'yijing', keywords: ['起卦', '核心'], summary: '铜钱占卜核心', url: '/yijing/qigua/' },
        { title: '五行生克核心理论', section: '核心理论', section_slug: 'theory', keywords: ['核心'], summary: '阴阳五行基础', url: '/theory/wuxing/' },
        { title: '命理实战案例核心', section: '实战应用', section_slug: 'practice', keywords: ['核心'], summary: '流年断事实践', url: '/practice/case/' },
        { title: 'AI 辅助核心方法', section: 'AI占卜', section_slug: 'ai', keywords: ['核心'], summary: 'AI 排盘与起卦', url: '/ai/prompt/' }
    ];

    const filteredBazi = searchItems(items, '排盘', 'bazi');
    assert.equal(filteredBazi.intentToolBanner, 'bazi');
    assert.equal(filteredBazi.results.length, 2);
    assert.equal(filteredBazi.results[0].url, '/bazi/paipan/');
    assert.equal(filteredBazi.results[1].url, '/bazi/intro/');

    assert.deepEqual(searchItems(items, '排盘', 'ziwei').results.map((r) => r.section_slug), ['ziwei']);
    assert.deepEqual(searchItems(items, '核心', 'yijing').results.map((r) => r.section_slug), ['yijing']);
    assert.deepEqual(searchItems(items, '核心', 'theory').results.map((r) => r.section_slug), ['theory']);
    assert.deepEqual(searchItems(items, '核心', 'practice').results.map((r) => r.section_slug), ['practice']);
    assert.deepEqual(searchItems(items, '核心', 'ai').results.map((r) => r.section_slug), ['ai']);

    const allSections = searchItems(items, '排盘', 'all');
    assert.equal(allSections.results.length, 4);

    const noFilter = searchItems(items, '排盘');
    assert.equal(noFilter.results.length, 4);

    assert.equal(searchItems(items, '算八字', 'all').intentToolBanner, 'bazi');
    assert.equal(searchItems(items, '四柱', 'all').intentToolBanner, 'bazi');
    assert.equal(searchItems(items, '八字排盘', 'all').intentToolBanner, 'bazi');

    assert.equal(searchItems(items, '紫微排盘', 'all').intentToolBanner, 'ziwei');
    assert.equal(searchItems(items, '星盘怎么看', 'all').intentToolBanner, 'ziwei');
    assert.equal(searchItems(items, '紫微斗数', 'all').intentToolBanner, 'ziwei');

    assert.equal(searchItems(items, '起卦', 'all').intentToolBanner, 'liuyao');
    assert.equal(searchItems(items, '六爻', 'all').intentToolBanner, 'liuyao');
    assert.equal(searchItems(items, '算卦', 'all').intentToolBanner, 'liuyao');
    assert.equal(searchItems(items, '占卜', 'all').intentToolBanner, 'liuyao');
    assert.equal(searchItems(items, '占断', 'all').intentToolBanner, 'liuyao');

    assert.equal(searchItems(items, '合婚', 'all').intentToolBanner, 'hepan');
    assert.equal(searchItems(items, '合盘', 'all').intentToolBanner, 'hepan');
    assert.equal(searchItems(items, '双人匹配', 'all').intentToolBanner, 'hepan');

    assert.equal(searchItems(items, '天干地支', 'all').intentToolBanner, null);
    assert.equal(searchItems(items, '', 'all').intentToolBanner, null);
    assert.deepEqual(searchItems(items, '', 'all').results, []);
});

test('slugifyHeading normalizes CJK/ASCII text and disambiguates duplicates deterministically', () => {
    const { slugifyHeading } = loadPureExports();

    const seenMap = new Map();
    assert.equal(slugifyHeading('核心规则', seenMap), '核心规则');
    assert.equal(slugifyHeading('核心规则', seenMap), '核心规则-2');
    assert.equal(slugifyHeading('核心规则', seenMap), '核心规则-3');

    const seenObj = {};
    assert.equal(slugifyHeading('Step 1: 八字 / 四柱？', seenObj), 'step-1-八字-四柱');
    assert.equal(slugifyHeading('核心规则 2', seenObj), '核心规则-2');
    assert.equal(slugifyHeading('核心规则', seenObj), '核心规则');
    assert.equal(slugifyHeading('核心规则', seenObj), '核心规则-3');
    assert.equal(slugifyHeading('???', seenObj), 'section');
});

test('buildMainSiteUrl decorates tianjiyao.com URLs and leaves others or already-tagged URLs unchanged', () => {
    const { buildMainSiteUrl } = loadPureExports();

    const pageMeta = {
        path: '/bazi/shishen/',
        type: 'article',
        topic: '十神'
    };

    const decorated = buildMainSiteUrl('https://tianjiyao.com/bazi?ref=wiki#top', pageMeta, 'toc');
    const parsed = new URL(decorated);
    assert.equal(parsed.origin, 'https://tianjiyao.com');
    assert.equal(parsed.pathname, '/bazi');
    assert.equal(parsed.hash, '#top');
    assert.equal(parsed.searchParams.get('ref'), 'wiki');
    assert.equal(parsed.searchParams.get('utm_source'), 'wiki');
    assert.equal(parsed.searchParams.get('utm_medium'), 'internal-referral');
    assert.equal(parsed.searchParams.get('utm_campaign'), 'article');
    assert.equal(parsed.searchParams.get('utm_content'), 'toc');
    assert.equal(parsed.searchParams.get('utm_term'), '十神');
    assert.equal(parsed.searchParams.get('wiki_page'), '/bazi/shishen/');

    const defaultMetaUrl = new URL(buildMainSiteUrl('https://tianjiyao.com/', {}, ''));
    assert.equal(defaultMetaUrl.searchParams.get('utm_campaign'), 'content');
    assert.equal(defaultMetaUrl.searchParams.get('utm_content'), 'content');
    assert.equal(defaultMetaUrl.searchParams.get('utm_term'), '');
    assert.equal(defaultMetaUrl.searchParams.get('wiki_page'), '/');

    const alreadyTagged = 'https://tianjiyao.com/bazi?utm_source=partner&foo=1';
    assert.equal(buildMainSiteUrl(alreadyTagged, pageMeta, 'header'), alreadyTagged);

    assert.equal(buildMainSiteUrl('https://wiki.tianjiyao.com/bazi/', pageMeta, 'nav'), 'https://wiki.tianjiyao.com/bazi/');
    assert.equal(buildMainSiteUrl('/bazi/shishen/', pageMeta, 'nav'), '/bazi/shishen/');
    assert.equal(buildMainSiteUrl('https://example.com/test', pageMeta, 'nav'), 'https://example.com/test');
    assert.equal(buildMainSiteUrl('not a valid url', pageMeta, 'nav'), 'not a valid url');
    assert.equal(buildMainSiteUrl('javascript:void(0)', pageMeta, 'nav'), 'javascript:void(0)');
});

function createFakeDom({ pageMeta = {}, suppressSiteCta = false, searchIndex = [] } = {}) {
    const listeners = new Map();
    const gtagEvents = [];
    const fetchCalls = [];

    class FakeClassList {
        constructor(el) {
            this.el = el;
            this.set = new Set();
        }
        add(...names) {
            names.forEach((n) => this.set.add(n));
        }
        remove(...names) {
            names.forEach((n) => this.set.delete(n));
        }
        toggle(name, force) {
            if (force === true) {
                this.set.add(name);
                return true;
            }
            if (force === false) {
                this.set.delete(name);
                return false;
            }
            if (this.set.has(name)) {
                this.set.delete(name);
                return false;
            }
            this.set.add(name);
            return true;
        }
        contains(name) {
            return this.set.has(name);
        }
    }

    class FakeElement {
        constructor(tagName, attrs = {}) {
            this.tagName = tagName.toUpperCase();
            this.children = [];
            this.parentNode = null;
            this.attributes = {};
            this.dataset = {};
            this.classList = new FakeClassList(this);
            this._listeners = new Map();
            this._textContent = '';
            this._innerHTML = '';
            this.value = '';
            this.style = {};
            this.id = '';
            this.hidden = false;

            Object.entries(attrs).forEach(([k, v]) => {
                if (k === 'id') this.id = v;
                else if (k === 'class') String(v).split(/\s+/).filter(Boolean).forEach((c) => this.classList.add(c));
                else if (k === 'hidden') this.hidden = Boolean(v);
                else if (k === 'textContent') this._textContent = v;
                else if (k.startsWith('data-')) {
                    const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
                    this.dataset[camel] = String(v);
                    this.attributes[k] = String(v);
                } else {
                    this[k] = v;
                    this.attributes[k] = String(v);
                }
            });
        }

        get className() {
            return Array.from(this.classList.set).join(' ');
        }
        set className(val) {
            this.classList.set = new Set(String(val || '').split(/\s+/).filter(Boolean));
        }

        get textContent() {
            if (this.children.length === 0) return this._textContent;
            return this._textContent + this.children.map((c) => c.textContent).join('');
        }
        set textContent(val) {
            this._textContent = String(val ?? '');
            this.children = [];
        }

        get innerHTML() {
            return this._innerHTML;
        }
        set innerHTML(val) {
            this._innerHTML = String(val ?? '');
            if (val === '') {
                this.children = [];
                this._textContent = '';
            }
        }

        get href() {
            return this.attributes.href || '';
        }
        set href(val) {
            this.attributes.href = String(val);
        }

        appendChild(child) {
            child.parentNode = this;
            this.children.push(child);
            return child;
        }

        setAttribute(name, val) {
            this.attributes[name] = String(val);
            if (name === 'id') this.id = String(val);
            if (name === 'hidden') this.hidden = true;
            if (name === 'href') this.attributes.href = String(val);
            if (name.startsWith('data-')) {
                const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
                this.dataset[camel] = String(val);
            }
        }

        removeAttribute(name) {
            delete this.attributes[name];
            if (name === 'hidden') this.hidden = false;
        }

        getAttribute(name) {
            return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
        }

        hasAttribute(name) {
            return name === 'hidden' ? this.hidden : Object.prototype.hasOwnProperty.call(this.attributes, name);
        }

        addEventListener(type, fn) {
            if (!this._listeners.has(type)) this._listeners.set(type, []);
            this._listeners.get(type).push(fn);
        }

        dispatchEvent(event) {
            event.target = event.target || this;
            event.currentTarget = this;
            event.preventDefault = event.preventDefault || (() => { event.defaultPrevented = true; });
            event.stopPropagation = event.stopPropagation || (() => { event._stopped = true; });
            const fns = this._listeners.get(event.type) || [];
            fns.forEach((fn) => fn(event));
            if (event._stopped) return;
            if (this.parentNode) {
                this.parentNode.dispatchEvent(event);
            } else if (doc && typeof doc.dispatchEvent === 'function') {
                doc.dispatchEvent(event);
            }
        }

        click() {
            this.dispatchEvent({ type: 'click', target: this });
        }

        focus() {
            doc.activeElement = this;
        }

        contains(node) {
            let cur = node;
            while (cur) {
                if (cur === this) return true;
                cur = cur.parentNode;
            }
            return false;
        }

        matches(selector) {
            return selector.split(',').some((part) => {
                const s = part.trim();
                if (!s) return false;
                if (s === '*') return true;
                const parts = s.split(/\s+/);
                if (parts.length === 2) {
                    return this.matches(parts[1]) && Boolean(this.parentNode && this.parentNode.closest(parts[0]));
                }
                if (s.startsWith('#')) return this.id === s.slice(1);
                if (s.startsWith('.')) return this.classList.contains(s.slice(1));
                if (s.startsWith('[') && s.endsWith(']')) {
                    const attr = s.slice(1, -1);
                    return this.hasAttribute(attr);
                }
                if (s.includes('[')) {
                    const m = s.match(/^([a-z0-9]+)\[([^\]]+)\]$/i);
                    if (m) return this.tagName === m[1].toUpperCase() && this.hasAttribute(m[2]);
                }
                return this.tagName === s.toUpperCase();
            });
        }

        closest(selector) {
            let cur = this;
            while (cur) {
                if (cur.matches(selector)) return cur;
                cur = cur.parentNode;
            }
            return null;
        }

        querySelectorAll(selector) {
            const out = [];
            const walk = (node) => {
                node.children.forEach((child) => {
                    if (child.matches(selector)) out.push(child);
                    walk(child);
                });
            };
            walk(this);
            return out;
        }

        querySelector(selector) {
            return this.querySelectorAll(selector)[0] || null;
        }

        getBoundingClientRect() {
            return { top: this._top ?? 200 };
        }
    }

    const body = new FakeElement('body');
    const metaEl = new FakeElement('script', {
        id: 'wiki-page-meta',
        type: 'application/json',
        textContent: JSON.stringify({
            path: '/bazi/shishen/',
            type: 'article',
            section: '八字',
            topic: '十神',
            suppressSiteCta,
            ...pageMeta
        })
    });
    body.appendChild(metaEl);

    const header = new FakeElement('header', { class: 'wiki-header' });
    const searchOpenBtn = new FakeElement('button', { id: 'wiki-search-open', 'aria-expanded': 'false' });
    const dropdownBtn = new FakeElement('button', { id: 'wiki-main-dropdown-btn', 'aria-expanded': 'false' });
    const dropdownMenu = new FakeElement('div', { id: 'wiki-main-dropdown-menu', hidden: true });
    const headerMainLink = new FakeElement('a', { href: 'https://tianjiyao.com/bazi', textContent: '八字排盘' });
    dropdownMenu.appendChild(headerMainLink);
    const drawerToggle = new FakeElement('button', { id: 'wiki-drawer-toggle', 'aria-expanded': 'false' });
    header.appendChild(searchOpenBtn);
    header.appendChild(dropdownBtn);
    header.appendChild(dropdownMenu);
    header.appendChild(drawerToggle);
    body.appendChild(header);

    const drawer = new FakeElement('div', { id: 'wiki-drawer', hidden: true });
    const drawerClose = new FakeElement('button', { id: 'wiki-drawer-close' });
    const drawerLink = new FakeElement('a', { href: 'https://tianjiyao.com/ziwei', textContent: '紫微排盘' });
    drawer.appendChild(drawerClose);
    drawer.appendChild(drawerLink);
    body.appendChild(drawer);

    const searchModal = new FakeElement('div', { id: 'wiki-search-modal', class: 'wiki-search-modal', hidden: true, 'data-search-close': '' });
    const searchDialog = new FakeElement('div', { class: 'wiki-search-modal__dialog' });
    const searchCloseBtn = new FakeElement('button', { class: 'wiki-search-modal__close', 'data-search-close': '', textContent: '×' });
    const searchInput = new FakeElement('input', { id: 'wiki-search-input' });
    const searchFilters = new FakeElement('div', { id: 'wiki-search-filters' });
    const filterAll = new FakeElement('button', { class: 'wiki-search-filter-btn is-active', 'data-section': 'all', textContent: '全部' });
    const filterBazi = new FakeElement('button', { class: 'wiki-search-filter-btn', 'data-section': 'bazi', textContent: '八字' });
    searchFilters.appendChild(filterAll);
    searchFilters.appendChild(filterBazi);
    const searchResults = new FakeElement('div', { id: 'wiki-search-results' });
    searchDialog.appendChild(searchCloseBtn);
    searchDialog.appendChild(searchInput);
    searchDialog.appendChild(searchFilters);
    searchDialog.appendChild(searchResults);
    searchModal.appendChild(searchDialog);
    body.appendChild(searchModal);

    const prose = new FakeElement('article', { class: 'wiki-prose' });
    const h2A = new FakeElement('h2', { textContent: '核心规则' });
    const h3A = new FakeElement('h3', { textContent: '核心规则' });
    const aside = new FakeElement('aside');
    const ignoredAsideH2 = new FakeElement('h2', { textContent: '侧边栏标题' });
    aside.appendChild(ignoredAsideH2);
    const navInProse = new FakeElement('nav');
    const ignoredNavH3 = new FakeElement('h3', { textContent: '面包屑标题' });
    navInProse.appendChild(ignoredNavH3);
    const widget = new FakeElement('div', { class: 'trigram-calc-widget' });
    const ignoredWidgetH3 = new FakeElement('h3', { textContent: '卦象计算器' });
    widget.appendChild(ignoredWidgetH3);
    const contentLink = new FakeElement('a', { href: 'https://tianjiyao.com/liuyao', textContent: '六爻工具' });
    const explicitSlotLink = new FakeElement('a', {
        href: 'https://tianjiyao.com/hepan',
        'data-cta-slot': 'inline-banner',
        textContent: '合盘'
    });
    prose.appendChild(h2A);
    prose.appendChild(h3A);
    prose.appendChild(aside);
    prose.appendChild(navInProse);
    prose.appendChild(widget);
    prose.appendChild(contentLink);
    prose.appendChild(explicitSlotLink);
    body.appendChild(prose);

    const tocAside = new FakeElement('aside', { class: 'wiki-toc' });
    const tocList = new FakeElement('ul', { id: 'wiki-toc-list' });
    const tocLink = new FakeElement('a', { href: 'https://tianjiyao.com/bazi', textContent: '去排盘' });
    tocAside.appendChild(tocList);
    tocAside.appendChild(tocLink);
    body.appendChild(tocAside);

    const siteCta = new FakeElement('section', { class: 'site-cta' });
    const siteCtaLink = new FakeElement('a', { href: 'https://tianjiyao.com/bazi', textContent: '全局CTA' });
    siteCta.appendChild(siteCtaLink);
    body.appendChild(siteCta);

    const footer = new FakeElement('footer', { class: 'site-footer' });
    const footerLink = new FakeElement('a', { href: 'https://tianjiyao.com/', textContent: '天机爻主站' });
    footer.appendChild(footerLink);
    body.appendChild(footer);

    const doc = {
        readyState: 'complete',
        body,
        activeElement: body,
        createElement(tag) {
            return new FakeElement(tag);
        },
        getElementById(id) {
            return body.querySelectorAll('*').find((el) => el.id === id) || null;
        },
        querySelector(sel) {
            return body.querySelector(sel);
        },
        querySelectorAll(sel) {
            return body.querySelectorAll(sel);
        },
        addEventListener(type, fn) {
            if (!listeners.has(type)) listeners.set(type, []);
            listeners.get(type).push(fn);
        },
        dispatchEvent(event) {
            event.preventDefault = event.preventDefault || (() => { event.defaultPrevented = true; });
            const fns = listeners.get(event.type) || [];
            fns.forEach((fn) => fn(event));
        }
    };

    const win = {
        location: { origin: 'https://wiki.tianjiyao.com', pathname: '/bazi/shishen/' },
        gtag(cmd, eventName, params) {
            gtagEvents.push({ cmd, eventName, params });
        }
    };

    const fetchFn = async (url) => {
        fetchCalls.push(url);
        return {
            ok: true,
            async json() {
                return searchIndex;
            }
        };
    };

    return {
        doc,
        win,
        fetchFn,
        gtagEvents,
        fetchCalls,
        elements: {
            searchOpenBtn,
            searchModal,
            searchDialog,
            searchCloseBtn,
            searchInput,
            searchFilters,
            filterBazi,
            searchResults,
            dropdownBtn,
            dropdownMenu,
            drawerToggle,
            drawer,
            drawerClose,
            tocList,
            h2A,
            h3A,
            ignoredAsideH2,
            ignoredNavH3,
            ignoredWidgetH3,
            headerMainLink,
            drawerLink,
            contentLink,
            explicitSlotLink,
            tocLink,
            siteCtaLink,
            footerLink
        }
    };
}

async function withFakeBrowser(options, fn) {
    const prevWindow = global.window;
    const prevDocument = global.document;
    const prevFetch = global.fetch;
    const prevIO = global.IntersectionObserver;

    const env = createFakeDom(options);
    let ioCallback = null;
    global.window = env.win;
    global.document = env.doc;
    global.fetch = env.fetchFn;
    global.IntersectionObserver = class {
        constructor(cb) {
            ioCallback = cb;
        }
        observe() {}
        disconnect() {}
    };
    env.triggerIntersection = (entries) => {
        if (ioCallback) ioCallback(entries);
    };

    try {
        loadPureExports();
        return await fn(env);
    } finally {
        global.window = prevWindow;
        global.document = prevDocument;
        global.fetch = prevFetch;
        global.IntersectionObserver = prevIO;
    }
}

test('browser runtime exposes globals, decorates tianjiyao.com links with slots, and tracks clicks once', async () => {
    await withFakeBrowser({}, async ({ win, gtagEvents, elements }) => {
        assert.equal(typeof win.TianjiyaoWiki.decorateLinks, 'function');
        assert.equal(typeof win.TianjiyaoWiki.trackEvent, 'function');
        assert.equal(typeof win.TianjiyaoWiki.openSearch, 'function');
        assert.equal(typeof win.TianjiyaoWiki.closeSearch, 'function');
        assert.equal(win.decorateTianjiyaoLinks, win.TianjiyaoWiki.decorateLinks);

        assert.equal(new URL(elements.headerMainLink.href).searchParams.get('utm_content'), 'header');
        assert.equal(new URL(elements.drawerLink.href).searchParams.get('utm_content'), 'drawer');
        assert.equal(new URL(elements.tocLink.href).searchParams.get('utm_content'), 'toc');
        assert.equal(new URL(elements.siteCtaLink.href).searchParams.get('utm_content'), 'global-cta');
        assert.equal(new URL(elements.footerLink.href).searchParams.get('utm_content'), 'footer');
        assert.equal(new URL(elements.contentLink.href).searchParams.get('utm_content'), 'content');
        assert.equal(new URL(elements.explicitSlotLink.href).searchParams.get('utm_content'), 'inline-banner');
        assert.equal(typeof win.TianjiyaoWiki.scoreSearchItem, 'function');
        assert.equal(typeof win.TianjiyaoWiki.searchItems, 'function');
        assert.equal(typeof win.TianjiyaoWiki.slugifyHeading, 'function');
        assert.equal(typeof win.TianjiyaoWiki.buildMainSiteUrl, 'function');

        const standaloneAnchor = envDocCreateLink();
        function envDocCreateLink() {
            const a = global.document.createElement('a');
            a.href = 'https://tianjiyao.com/hepan';
            a.textContent = '合盘测试';
            return a;
        }
        win.TianjiyaoWiki.decorateLinks(standaloneAnchor);
        assert.equal(new URL(standaloneAnchor.href).searchParams.get('utm_content'), 'content');

        assert.equal(elements.contentLink.dataset.wikiTracked, '1');
        elements.contentLink.click();
        win.TianjiyaoWiki.decorateLinks();
        elements.contentLink.click();

        const clicks = gtagEvents.filter((e) => e.eventName === 'wiki_main_site_click');
        assert.equal(clicks.length, 2);
        assert.equal(clicks[0].params.cta_slot, 'content');
        assert.equal(clicks[0].params.page_path, '/bazi/shishen/');
    });
});

test('browser runtime TOC scroll-spy skips aside/nav/widget headings, deduplicates IDs, and emits wiki_toc_navigate', async () => {
    await withFakeBrowser({}, async ({ gtagEvents, elements, triggerIntersection }) => {
        assert.equal(elements.h2A.id, '核心规则');
        assert.equal(elements.h3A.id, '核心规则-2');
        assert.equal(elements.ignoredAsideH2.id, '');
        assert.equal(elements.ignoredNavH3.id, '');
        assert.equal(elements.ignoredWidgetH3.id, '');

        const tocLinks = elements.tocList.querySelectorAll('a');
        assert.equal(tocLinks.length, 2);
        assert.equal(tocLinks[0].getAttribute('href'), '#核心规则');
        assert.equal(tocLinks[1].getAttribute('href'), '#核心规则-2');
        assert.equal(tocLinks[0].classList.contains('is-active'), true);

        triggerIntersection([
            { target: elements.h2A, isIntersecting: false },
            { target: elements.h3A, isIntersecting: true }
        ]);
        assert.equal(tocLinks[0].classList.contains('is-active'), false);
        assert.equal(tocLinks[1].classList.contains('is-active'), true);

        tocLinks[0].click();
        assert.equal(tocLinks[0].classList.contains('is-active'), true);
        const navEvents = gtagEvents.filter((e) => e.eventName === 'wiki_toc_navigate');
        assert.equal(navEvents.length, 1);
        assert.equal(navEvents[0].params.heading_id, '核心规则');
    });
});

test('browser runtime search modal lazy-fetches /search.json once, guards backdrop/URLs, emits /zh/ intent banners, and respects suppressSiteCta', async () => {
    const sampleIndex = [
        { title: '八字排盘', section: '八字命理', section_slug: 'bazi', keywords: ['排盘'], faqs: [], summary: '快速排盘', url: '/bazi/paipan/' },
        { title: '紫微排盘', section: '紫微斗数', section_slug: 'ziwei', keywords: ['排盘'], faqs: [], summary: '星盘排盘', url: '/ziwei/paipan/' },
        { title: '危险链接测试', section: '周易', section_slug: 'yijing', keywords: ['起卦'], faqs: [], summary: 'XSS过滤', url: 'javascript:alert(1)' },
        { title: '合盘测试', section: '实战应用', section_slug: 'practice', keywords: ['合婚'], faqs: [], summary: '双人合盘', url: '//evil.com/phish' }
    ];

    await withFakeBrowser({ suppressSiteCta: false, searchIndex: sampleIndex }, async ({ doc, fetchCalls, gtagEvents, elements }) => {
        elements.searchOpenBtn.click();
        await new Promise((r) => setTimeout(r, 10));
        assert.equal(elements.searchModal.hidden, false);
        assert.deepEqual(fetchCalls, ['/search.json']);

        // Clicking inside dialog/input must NOT close modal even when modal has data-search-close
        elements.searchInput.click();
        elements.searchDialog.click();
        assert.equal(elements.searchModal.hidden, false);

        elements.searchInput.value = '排盘';
        elements.searchInput.dispatchEvent({ type: 'input' });
        const baziBannerLink = elements.searchResults.querySelector('.wiki-search-intent-banner a');
        assert.ok(baziBannerLink);
        assert.ok(baziBannerLink.href.startsWith('https://tianjiyao.com/zh/bazi'));
        assert.equal(elements.searchResults.querySelectorAll('.wiki-search-result').length, 2);

        elements.filterBazi.click();
        assert.equal(elements.searchResults.querySelectorAll('.wiki-search-result').length, 1);
        assert.equal(elements.filterBazi.classList.contains('is-active'), true);

        const searchEvents = gtagEvents.filter((e) => e.eventName === 'wiki_search_query');
        assert.equal(searchEvents.length, 1);
        assert.equal(searchEvents[0].params.search_term, '排盘');
        assert.equal(searchEvents[0].params.section_filter, 'bazi');
        assert.equal(searchEvents[0].params.result_count, 1);
        assert.equal(searchEvents[0].params.intent_tool, 'bazi');

        // Verify remaining intent banner URLs start with https://tianjiyao.com/zh/ and unsafe result URLs sanitize to '#'
        elements.searchFilters.querySelector('.wiki-search-filter-btn').click(); // reset to 'all'
        const intentChecks = [
            { query: '紫微排盘', expectedPrefix: 'https://tianjiyao.com/zh/ziwei' },
            { query: '起卦', expectedPrefix: 'https://tianjiyao.com/zh/ai-divination' },
            { query: '合婚', expectedPrefix: 'https://tianjiyao.com/zh/hepan' }
        ];
        intentChecks.forEach(({ query, expectedPrefix }) => {
            elements.searchInput.value = query;
            elements.searchInput.dispatchEvent({ type: 'input' });
            const bannerLink = elements.searchResults.querySelector('.wiki-search-intent-banner a');
            assert.ok(bannerLink, `expected banner for ${query}`);
            assert.ok(bannerLink.href.startsWith(expectedPrefix), `${bannerLink.href} should start with ${expectedPrefix}`);
        });

        elements.searchInput.value = '起卦';
        elements.searchInput.dispatchEvent({ type: 'input' });
        assert.equal(elements.searchResults.querySelector('.wiki-search-result').getAttribute('href'), '#');

        elements.searchInput.value = '合婚';
        elements.searchInput.dispatchEvent({ type: 'input' });
        assert.equal(elements.searchResults.querySelector('.wiki-search-result').getAttribute('href'), '#');

        doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
        assert.equal(elements.searchModal.hidden, true);

        doc.dispatchEvent({ type: 'keydown', key: 'k', ctrlKey: true });
        await new Promise((r) => setTimeout(r, 10));
        assert.equal(elements.searchModal.hidden, false);
        assert.deepEqual(fetchCalls, ['/search.json']);

        // Clicking backdrop directly (target === searchModal) closes modal
        elements.searchModal.click();
        assert.equal(elements.searchModal.hidden, true);

        doc.dispatchEvent({ type: 'keydown', key: 'k', metaKey: true });
        await new Promise((r) => setTimeout(r, 10));
        assert.equal(elements.searchModal.hidden, false);
        elements.searchCloseBtn.click();
        assert.equal(elements.searchModal.hidden, true);
    });

    await withFakeBrowser({ suppressSiteCta: true, searchIndex: sampleIndex }, async ({ gtagEvents, elements }) => {
        elements.searchOpenBtn.click();
        await new Promise((r) => setTimeout(r, 10));
        elements.searchInput.value = '排盘';
        elements.searchInput.dispatchEvent({ type: 'keydown', key: 'Enter' });
        assert.equal(elements.searchResults.querySelector('.wiki-search-intent-banner'), null);
        assert.equal(elements.searchResults.querySelectorAll('.wiki-search-result').length, 2);
        const suppressedEvents = gtagEvents.filter((e) => e.eventName === 'wiki_search_query');
        assert.equal(suppressedEvents.length, 1);
        assert.equal(suppressedEvents[0].params.intent_tool, 'none');
        elements.searchModal.click();
        assert.equal(elements.searchModal.hidden, true);
    });
});

test('browser runtime search modal without data-search-close still closes on backdrop click and ignores dialog clicks', async () => {
    const prevWindow = global.window;
    const prevDocument = global.document;
    const prevFetch = global.fetch;
    const prevIO = global.IntersectionObserver;

    const env = createFakeDom();
    env.elements.searchModal.removeAttribute('data-search-close');
    env.doc.readyState = 'loading';
    global.window = env.win;
    global.document = env.doc;
    global.fetch = env.fetchFn;
    global.IntersectionObserver = class {
        observe() {}
        disconnect() {}
    };

    try {
        loadPureExports();
        env.doc.dispatchEvent({ type: 'DOMContentLoaded' });
        env.elements.searchOpenBtn.click();
        await new Promise((r) => setTimeout(r, 10));
        assert.equal(env.elements.searchModal.hidden, false);

        env.elements.searchDialog.click();
        assert.equal(env.elements.searchModal.hidden, false);

        env.elements.searchModal.click();
        assert.equal(env.elements.searchModal.hidden, true);
    } finally {
        global.window = prevWindow;
        global.document = prevDocument;
        global.fetch = prevFetch;
        global.IntersectionObserver = prevIO;
    }
});

test('browser runtime defers init until DOMContentLoaded when readyState is loading and populates all 6 module filters', async () => {
    const prevWindow = global.window;
    const prevDocument = global.document;
    const prevFetch = global.fetch;
    const prevIO = global.IntersectionObserver;

    const env = createFakeDom();
    env.doc.readyState = 'loading';
    env.elements.searchFilters.children = [];
    global.window = env.win;
    global.document = env.doc;
    global.fetch = env.fetchFn;
    global.IntersectionObserver = class {
        observe() {}
        disconnect() {}
    };

    try {
        loadPureExports();
        assert.equal(env.elements.h2A.id, '');
        env.doc.dispatchEvent({ type: 'DOMContentLoaded' });
        assert.equal(env.elements.h2A.id, '核心规则');
        const renderedFilterIds = env.elements.searchFilters
            .querySelectorAll('.wiki-search-filter-btn')
            .map((btn) => btn.getAttribute('data-section'));
        assert.deepEqual(renderedFilterIds, ['all', 'bazi', 'ziwei', 'yijing', 'theory', 'practice', 'ai']);
    } finally {
        global.window = prevWindow;
        global.document = prevDocument;
        global.fetch = prevFetch;
        global.IntersectionObserver = prevIO;
    }
});

test('browser runtime drawer and main-site dropdown toggle hidden, aria-expanded, and close on Escape/outside click', async () => {
    await withFakeBrowser({}, async ({ doc, elements }) => {
        elements.drawerToggle.click();
        assert.equal(elements.drawer.hidden, false);
        assert.equal(elements.drawerToggle.getAttribute('aria-expanded'), 'true');
        assert.equal(doc.body.style.overflow, 'hidden');

        doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
        assert.equal(elements.drawer.hidden, true);
        assert.equal(elements.drawerToggle.getAttribute('aria-expanded'), 'false');
        assert.equal(doc.body.style.overflow, '');

        elements.dropdownBtn.click();
        assert.equal(elements.dropdownMenu.hidden, false);
        assert.equal(elements.dropdownBtn.getAttribute('aria-expanded'), 'true');

        doc.body.click();
        assert.equal(elements.dropdownMenu.hidden, true);
        assert.equal(elements.dropdownBtn.getAttribute('aria-expanded'), 'false');
    });
});
