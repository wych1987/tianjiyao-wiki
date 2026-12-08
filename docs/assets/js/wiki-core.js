(function () {
    'use strict';

    var MAIN_SITE_HOST = 'tianjiyao.com';

    var INTENT_TOOLS = {
        bazi: {
            title: '八字排盘工具',
            desc: '输入出生时间，一键生成四柱八字、十神与大运流年',
            href: 'https://tianjiyao.com/zh/bazi',
            cta: '立即免费排盘 →'
        },
        ziwei: {
            title: '紫微斗数星盘',
            desc: '在线排出十二宫星曜分布、庙旺落陷与四化飞星',
            href: 'https://tianjiyao.com/zh/ziwei',
            cta: '打开紫微星盘 →'
        },
        liuyao: {
            title: '六爻在线起卦',
            desc: '支持铜钱、数字与时间起卦，自动装卦纳甲六亲',
            href: 'https://tianjiyao.com/zh/ai-divination',
            cta: '立即在线起卦 →'
        },
        hepan: {
            title: '双人合盘 / 合婚测算',
            desc: '查看双方命盘五行互补、关系张力与流年互动',
            href: 'https://tianjiyao.com/zh/hepan',
            cta: '前往合盘测算 →'
        }
    };

    var DEFAULT_FILTERS = [
        { id: 'all', label: '全部' },
        { id: 'bazi', label: '八字' },
        { id: 'ziwei', label: '紫微' },
        { id: 'yijing', label: '周易' },
        { id: 'theory', label: '理论' },
        { id: 'practice', label: '实践' },
        { id: 'ai', label: 'AI' }
    ];

    function normalizeFaqText(faq) {
        if (!faq) return '';
        if (typeof faq === 'string') return faq.toLowerCase();
        if (typeof faq === 'object') {
            return [faq.q, faq.a, faq.question, faq.answer, faq.title, faq.text]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
        }
        return '';
    }

    function normalizeKeywords(keywords) {
        if (Array.isArray(keywords)) {
            return keywords.map(function (kw) {
                return String(kw || '').toLowerCase();
            }).filter(Boolean);
        }
        if (typeof keywords === 'string' && keywords.trim()) {
            return [keywords.trim().toLowerCase()];
        }
        return [];
    }

    function scoreTextList(texts, queryLower, tokens, weight) {
        if (!texts.length) return 0;
        var directMatch = texts.some(function (text) {
            return text.indexOf(queryLower) !== -1;
        });
        if (directMatch) return weight;

        if (tokens.length > 1) {
            var matched = tokens.filter(function (token) {
                return texts.some(function (text) {
                    return text.indexOf(token) !== -1;
                });
            }).length;
            if (matched > 0) {
                return Math.floor((weight * matched) / tokens.length);
            }
        }
        return 0;
    }

    function scoreTitle(title, queryLower, tokens) {
        if (!title) return 0;
        if (title === queryLower) return 30;
        if (title.indexOf(queryLower) === 0) return 15;
        if (title.indexOf(queryLower) !== -1) return 10;

        if (tokens.length > 1) {
            var matched = tokens.filter(function (token) {
                return title.indexOf(token) !== -1;
            }).length;
            if (matched > 0) {
                return Math.floor((10 * matched) / tokens.length);
            }
        }
        return 0;
    }

    function scoreSearchItem(item, query) {
        if (!item || typeof item !== 'object') return 0;
        var q = String(query || '').trim().toLowerCase();
        if (!q) return 0;

        var tokens = q.split(/\s+/).filter(Boolean);
        var title = String(item.title || '').trim().toLowerCase();
        var keywords = normalizeKeywords(item.keywords);
        var faqs = Array.isArray(item.faqs) ? item.faqs.map(normalizeFaqText).filter(Boolean) : [];
        var summaryText = String(item.summary || '').trim().toLowerCase();
        var summaries = summaryText ? [summaryText] : [];

        return (
            scoreTitle(title, q, tokens) +
            scoreTextList(keywords, q, tokens, 6) +
            scoreTextList(faqs, q, tokens, 4) +
            scoreTextList(summaries, q, tokens, 2)
        );
    }

    function detectIntentTool(query) {
        var q = String(query || '').trim();
        if (!q) return null;
        if (/紫微排盘|星盘|紫微斗数/.test(q)) return 'ziwei';
        if (!/紫微/.test(q) && /排盘|算八字|四柱|八字排盘/.test(q)) return 'bazi';
        if (/起卦|六爻|算卦|占卜|占断/.test(q)) return 'liuyao';
        if (/合婚|合盘|双人匹配/.test(q)) return 'hepan';
        return null;
    }

    function matchesSectionFilter(item, normalizedFilter) {
        if (!normalizedFilter) return true;
        var candidates = [
            item.section_slug,
            item.sectionSlug,
            item.section,
            item.sectionKey,
            item.section_key,
            item.category
        ];
        return candidates.some(function (val) {
            return val && String(val).trim().toLowerCase() === normalizedFilter;
        });
    }

    function searchItems(items, query, sectionFilter) {
        var q = String(query || '').trim();
        if (!q) {
            return { results: [], intentToolBanner: null };
        }

        var list = Array.isArray(items) ? items : [];
        var normalizedFilter =
            sectionFilter && sectionFilter !== 'all'
                ? String(sectionFilter).trim().toLowerCase()
                : '';

        var results = list
            .filter(function (item) {
                return item && matchesSectionFilter(item, normalizedFilter);
            })
            .map(function (item) {
                return { item: item, score: scoreSearchItem(item, q) };
            })
            .filter(function (entry) {
                return entry.score > 0;
            })
            .sort(function (a, b) {
                return b.score - a.score;
            })
            .map(function (entry) {
                return entry.item;
            });

        return {
            results: results,
            intentToolBanner: detectIntentTool(q)
        };
    }

    function slugifyHeading(text, seenMap) {
        var normalized = String(text || '')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9\u4e00-\u9fff\u3400-\u4dbf-]+/g, '-')
            .replace(/-{2,}/g, '-')
            .replace(/^-+|-+$/g, '');
        var base = normalized || 'section';

        var store = seenMap || Object.create(null);
        var isMap = typeof store.get === 'function' && typeof store.set === 'function';
        var hasKey = function (key) {
            return isMap ? store.has(key) : Object.prototype.hasOwnProperty.call(store, key);
        };
        var getCount = function (key) {
            return (isMap ? store.get(key) : store[key]) || 0;
        };
        var setCount = function (key, val) {
            if (isMap) store.set(key, val);
            else store[key] = val;
        };

        if (!hasKey(base)) {
            setCount(base, 1);
            return base;
        }

        var count = getCount(base) + 1;
        var candidate = base + '-' + count;
        while (hasKey(candidate)) {
            count += 1;
            candidate = base + '-' + count;
        }
        setCount(base, count);
        setCount(candidate, 1);
        return candidate;
    }

    function buildMainSiteUrl(rawHref, pageMeta, slot) {
        if (!rawHref || typeof rawHref !== 'string') {
            return rawHref;
        }

        var baseOrigin =
            typeof window !== 'undefined' && window.location && window.location.origin
                ? window.location.origin
                : 'https://wiki.tianjiyao.com';

        var url;
        try {
            url = new URL(rawHref, baseOrigin);
        } catch (_) {
            return rawHref;
        }

        if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.hostname !== MAIN_SITE_HOST) {
            return rawHref;
        }

        if (url.searchParams.get('utm_source')) {
            return rawHref;
        }

        var meta = pageMeta && typeof pageMeta === 'object' ? pageMeta : {};
        url.searchParams.set('utm_source', 'wiki');
        url.searchParams.set('utm_medium', 'internal-referral');
        url.searchParams.set('utm_campaign', meta.type || 'content');
        url.searchParams.set('utm_content', slot || 'content');
        url.searchParams.set('utm_term', meta.topic || '');
        url.searchParams.set('wiki_page', meta.path || '/');
        return url.toString();
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            scoreSearchItem: scoreSearchItem,
            searchItems: searchItems,
            slugifyHeading: slugifyHeading,
            buildMainSiteUrl: buildMainSiteUrl
        };
    }

    if (typeof document === 'undefined') {
        return;
    }

    function readPageMeta() {
        var fallback = {
            path: typeof window !== 'undefined' && window.location ? window.location.pathname || '/' : '/',
            type: 'content',
            section: '',
            topic: '',
            suppressSiteCta: false
        };
        var el = typeof document !== 'undefined' ? document.getElementById('wiki-page-meta') : null;
        if (!el || !el.textContent) return fallback;
        try {
            var parsed = JSON.parse(el.textContent);
            return parsed && typeof parsed === 'object' ? Object.assign({}, fallback, parsed) : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function trackEvent(eventName, params) {
        if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
            window.gtag('event', eventName, params || {});
        }
    }

    function getOrigin() {
        return typeof window !== 'undefined' && window.location && window.location.origin
            ? window.location.origin
            : 'https://wiki.tianjiyao.com';
    }

    function isMainSiteLink(link) {
        var raw = link.getAttribute('href') || link.href;
        if (!raw) return false;
        try {
            var url = new URL(raw, getOrigin());
            return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname === MAIN_SITE_HOST;
        } catch (_) {
            return false;
        }
    }

    function inferSlot(link) {
        if (link.dataset && link.dataset.ctaSlot) {
            return link.dataset.ctaSlot;
        }
        if (typeof link.closest === 'function') {
            if (link.closest('.wiki-toc, #wiki-toc')) return 'toc';
            if (link.closest('.wiki-header, #wiki-header')) return 'header';
            if (link.closest('.wiki-drawer, #wiki-drawer')) return 'drawer';
            if (link.closest('.main-nav')) return 'nav';
            if (link.closest('.site-cta')) return 'global-cta';
            if (link.closest('.site-footer')) return 'footer';
        }
        return 'content';
    }

    function trackMainSiteClick(link) {
        var meta = readPageMeta();
        try {
            var url = new URL(link.href || link.getAttribute('href'), getOrigin());
            trackEvent('wiki_main_site_click', {
                event_category: 'wiki_to_main_site',
                event_label: (link.textContent || '').trim(),
                link_url: url.toString(),
                cta_slot: inferSlot(link),
                cta_target: url.pathname,
                page_path: meta.path || '/',
                page_type: meta.type || 'content',
                page_section: meta.section || '',
                cta_topic: meta.topic || ''
            });
        } catch (_) {
            // Ignore malformed URLs during analytics tracking
        }
    }

    function decorateLinks(root) {
        var container = root || document;
        if (!container) return;
        var meta = readPageMeta();
        var links = [];

        if (typeof container.matches === 'function' && container.matches('a[href]')) {
            links.push(container);
        }
        if (typeof container.querySelectorAll === 'function') {
            container.querySelectorAll('a[href]').forEach(function (el) {
                links.push(el);
            });
        }

        links.forEach(function (link) {
            if (!isMainSiteLink(link)) return;

            var rawHref = link.getAttribute('href') || link.href;
            var slot = inferSlot(link);
            var decorated = buildMainSiteUrl(rawHref, meta, slot);
            if (decorated && decorated !== rawHref) {
                link.href = decorated;
            }

            var tracked = link.dataset ? link.dataset.wikiTracked : link.getAttribute('data-wiki-tracked');
            if (!tracked) {
                if (link.dataset) {
                    link.dataset.wikiTracked = '1';
                } else {
                    link.setAttribute('data-wiki-tracked', '1');
                }
                link.addEventListener('click', function () {
                    trackMainSiteClick(link);
                });
            }
        });
    }

    function setOverlayVisible(el, visible) {
        if (!el) return;
        if (visible) {
            el.hidden = false;
            el.removeAttribute('hidden');
        } else {
            el.hidden = true;
            el.setAttribute('hidden', '');
        }
    }

    function syncBodyOverflow() {
        if (!document.body || !document.body.style) return;
        var searchModal = document.getElementById('wiki-search-modal');
        var drawer = document.getElementById('wiki-drawer');
        var searchOpen = Boolean(searchModal && !searchModal.hidden);
        var drawerOpen = Boolean(drawer && !drawer.hidden);
        document.body.style.overflow = searchOpen || drawerOpen ? 'hidden' : '';
    }

    var searchState = {
        index: null,
        promise: null,
        activeFilter: 'all',
        trackTimer: null
    };

    function ensureSearchIndex() {
        if (searchState.index) {
            return Promise.resolve(searchState.index);
        }
        if (searchState.promise) {
            return searchState.promise;
        }
        if (typeof fetch !== 'function') {
            searchState.index = [];
            return Promise.resolve(searchState.index);
        }

        var modal = document.getElementById('wiki-search-modal');
        var searchUrl = (modal && modal.dataset && modal.dataset.searchUrl) || '/search.json';

        searchState.promise = fetch(searchUrl)
            .then(function (res) {
                if (!res || !res.ok) throw new Error('Failed to load search index');
                return res.json();
            })
            .then(function (data) {
                searchState.index = Array.isArray(data) ? data : [];
                return searchState.index;
            })
            .catch(function () {
                searchState.promise = null;
                return [];
            });

        return searchState.promise;
    }

    function createIntentBanner(toolKey) {
        var tool = INTENT_TOOLS[toolKey];
        if (!tool) return null;

        var banner = document.createElement('div');
        banner.className = 'wiki-search-intent-banner';

        var info = document.createElement('div');
        var titleEl = document.createElement('div');
        titleEl.className = 'wiki-search-result__title';
        titleEl.textContent = tool.title;
        var descEl = document.createElement('div');
        descEl.className = 'wiki-search-result__summary';
        descEl.textContent = tool.desc;
        info.appendChild(titleEl);
        info.appendChild(descEl);

        var action = document.createElement('a');
        action.className = 'toc-mini-cta__btn';
        action.href = tool.href;
        action.setAttribute('data-cta-slot', 'search-intent');
        action.setAttribute('target', '_blank');
        action.setAttribute('rel', 'noopener noreferrer');
        action.textContent = tool.cta;

        banner.appendChild(info);
        banner.appendChild(action);
        return banner;
    }

    function sanitizeResultUrl(rawUrl) {
        if (!rawUrl || typeof rawUrl !== 'string') return '#';
        var trimmed = rawUrl.trim();
        if (!trimmed) return '#';
        if (trimmed.charAt(0) === '/' && trimmed.charAt(1) !== '/') {
            return trimmed;
        }
        try {
            var parsed = new URL(trimmed);
            if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
                return trimmed;
            }
        } catch (_) {
            return '#';
        }
        return '#';
    }

    function createSearchResultNode(item) {
        var link = document.createElement('a');
        link.className = 'wiki-search-result';
        link.href = sanitizeResultUrl(item.url);

        var titleEl = document.createElement('div');
        titleEl.className = 'wiki-search-result__title';
        titleEl.textContent = item.title || '';
        link.appendChild(titleEl);

        var sectionLabel = item.sectionLabel || item.section_label || item.section || '';
        if (sectionLabel) {
            var metaEl = document.createElement('div');
            metaEl.className = 'wiki-search-result__meta';
            metaEl.textContent = sectionLabel;
            link.appendChild(metaEl);
        }

        if (item.summary) {
            var summaryEl = document.createElement('div');
            summaryEl.className = 'wiki-search-result__summary';
            summaryEl.textContent = item.summary;
            link.appendChild(summaryEl);
        }

        return link;
    }

    function emitSearchQuery(query, resultsCount, intentTool) {
        var q = String(query || '').trim();
        if (!q) return;
        var meta = readPageMeta();
        trackEvent('wiki_search_query', {
            search_term: q,
            section_filter: searchState.activeFilter || 'all',
            result_count: resultsCount,
            intent_tool: intentTool || 'none',
            page_path: meta.path || '/'
        });
    }

    function scheduleSearchTrack(query, resultsCount, intentTool) {
        if (searchState.trackTimer) {
            clearTimeout(searchState.trackTimer);
            searchState.trackTimer = null;
        }
        var q = String(query || '').trim();
        if (!q) return;
        searchState.trackTimer = setTimeout(function () {
            searchState.trackTimer = null;
            if (typeof document === 'undefined') return;
            emitSearchQuery(q, resultsCount, intentTool);
        }, 350);
    }

    function renderSearchResults(shouldTrackImmediate) {
        var resultsEl = document.getElementById('wiki-search-results');
        var inputEl = document.getElementById('wiki-search-input');
        if (!resultsEl || !inputEl) return;

        var query = String(inputEl.value || '').trim();
        resultsEl.innerHTML = '';

        if (!query) {
            var hint = document.createElement('div');
            hint.className = 'wiki-search-empty';
            hint.textContent = '输入关键词搜索天机爻百科词条，如「十神」「紫微」「六爻」或「排盘」。';
            resultsEl.appendChild(hint);
            return;
        }

        var items = searchState.index || [];
        var outcome = searchItems(items, query, searchState.activeFilter);
        var meta = readPageMeta();

        var showIntentBanner = Boolean(outcome.intentToolBanner && meta.suppressSiteCta !== true);
        if (showIntentBanner) {
            var banner = createIntentBanner(outcome.intentToolBanner);
            if (banner) {
                resultsEl.appendChild(banner);
            }
        }

        if (outcome.results.length === 0) {
            var empty = document.createElement('div');
            empty.className = 'wiki-search-empty';
            empty.textContent = '未找到与“' + query + '”相关的百科词条，请尝试更换关键词或切换分类。';
            resultsEl.appendChild(empty);
        } else {
            outcome.results.slice(0, 20).forEach(function (item) {
                resultsEl.appendChild(createSearchResultNode(item));
            });
        }

        decorateLinks(resultsEl);

        var trackedIntentTool = showIntentBanner ? outcome.intentToolBanner : 'none';
        if (shouldTrackImmediate) {
            if (searchState.trackTimer) {
                clearTimeout(searchState.trackTimer);
                searchState.trackTimer = null;
            }
            emitSearchQuery(query, outcome.results.length, trackedIntentTool);
        } else {
            scheduleSearchTrack(query, outcome.results.length, trackedIntentTool);
        }
    }

    function openSearch() {
        var modal = document.getElementById('wiki-search-modal');
        if (!modal) return;
        setOverlayVisible(modal, true);
        modal.setAttribute('aria-hidden', 'false');

        var openBtn = document.getElementById('wiki-search-open');
        if (openBtn) openBtn.setAttribute('aria-expanded', 'true');

        syncBodyOverflow();

        var input = document.getElementById('wiki-search-input');
        if (input && typeof input.focus === 'function') {
            input.focus();
        }

        ensureSearchIndex().then(function () {
            if (!modal.hidden) {
                renderSearchResults(false);
            }
        });
    }

    function closeSearch() {
        var modal = document.getElementById('wiki-search-modal');
        if (!modal) return;
        if (searchState.trackTimer) {
            clearTimeout(searchState.trackTimer);
            searchState.trackTimer = null;
        }
        setOverlayVisible(modal, false);
        modal.setAttribute('aria-hidden', 'true');

        var openBtn = document.getElementById('wiki-search-open');
        if (openBtn) {
            openBtn.setAttribute('aria-expanded', 'false');
            if (document.activeElement && modal.contains(document.activeElement) && typeof openBtn.focus === 'function') {
                openBtn.focus();
            }
        }

        syncBodyOverflow();
    }

    function initSearchModal() {
        var modal = document.getElementById('wiki-search-modal');
        var openBtn = document.getElementById('wiki-search-open');
        var input = document.getElementById('wiki-search-input');
        var filtersEl = document.getElementById('wiki-search-filters');

        if (openBtn) {
            openBtn.addEventListener('click', function () {
                openSearch();
            });
        }

        if (!modal) return;

        document.querySelectorAll('[data-search-close]').forEach(function (closeEl) {
            var isBackdropContainer =
                closeEl === modal ||
                (typeof closeEl.querySelector === 'function' && Boolean(closeEl.querySelector('.wiki-search-modal__dialog')));
            closeEl.addEventListener('click', function (e) {
                if (isBackdropContainer && e && e.target !== closeEl) {
                    return;
                }
                closeSearch();
            });
        });

        if (!modal.hasAttribute('data-search-close')) {
            modal.addEventListener('click', function (e) {
                if (e && e.target === modal) {
                    closeSearch();
                }
            });
        }

        if (filtersEl && filtersEl.children.length === 0) {
            DEFAULT_FILTERS.forEach(function (f) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'wiki-search-filter-btn' + (f.id === 'all' ? ' is-active' : '');
                btn.setAttribute('data-section', f.id);
                btn.setAttribute('aria-pressed', f.id === 'all' ? 'true' : 'false');
                btn.textContent = f.label;
                filtersEl.appendChild(btn);
            });
        }

        if (filtersEl) {
            filtersEl.addEventListener('click', function (e) {
                var target = e.target;
                var btn =
                    target && typeof target.closest === 'function'
                        ? target.closest('.wiki-search-filter-btn, [data-section], [data-filter]')
                        : null;
                if (!btn) return;

                var section = (btn.dataset && (btn.dataset.section || btn.dataset.filter)) || 'all';
                searchState.activeFilter = section;

                filtersEl.querySelectorAll('.wiki-search-filter-btn, [data-section], [data-filter]').forEach(function (itemBtn) {
                    var active = itemBtn === btn;
                    itemBtn.classList.toggle('is-active', active);
                    itemBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
                });

                renderSearchResults(true);
            });
        }

        if (input) {
            input.addEventListener('input', function () {
                if (searchState.index) {
                    renderSearchResults(false);
                } else {
                    ensureSearchIndex().then(function () {
                        renderSearchResults(false);
                    });
                }
            });
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                    if (searchState.index) {
                        renderSearchResults(true);
                    } else {
                        ensureSearchIndex().then(function () {
                            renderSearchResults(true);
                        });
                    }
                }
            });
        }
    }

    function initMobileDrawer() {
        var drawer = document.getElementById('wiki-drawer');
        var toggleBtn = document.getElementById('wiki-drawer-toggle');
        var closeBtn = document.getElementById('wiki-drawer-close');
        if (!drawer || !toggleBtn) return;

        function openDrawer() {
            setOverlayVisible(drawer, true);
            toggleBtn.setAttribute('aria-expanded', 'true');
            syncBodyOverflow();
            if (closeBtn && typeof closeBtn.focus === 'function') {
                closeBtn.focus();
            }
        }

        function closeDrawer() {
            setOverlayVisible(drawer, false);
            toggleBtn.setAttribute('aria-expanded', 'false');
            syncBodyOverflow();
            if (document.activeElement && drawer.contains(document.activeElement) && typeof toggleBtn.focus === 'function') {
                toggleBtn.focus();
            }
        }

        toggleBtn.addEventListener('click', function () {
            if (drawer.hidden) {
                openDrawer();
            } else {
                closeDrawer();
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', closeDrawer);
        }

        drawer.querySelectorAll('[data-drawer-close], .wiki-drawer__backdrop').forEach(function (el) {
            el.addEventListener('click', closeDrawer);
        });

        drawer.querySelectorAll('a[href]').forEach(function (link) {
            link.addEventListener('click', closeDrawer);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !drawer.hidden) {
                closeDrawer();
            }
        });
    }

    function initMainDropdown() {
        var btn = document.getElementById('wiki-main-dropdown-btn');
        var menu = document.getElementById('wiki-main-dropdown-menu');
        if (!btn || !menu) return;

        function setOpen(open) {
            setOverlayVisible(menu, open);
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        btn.addEventListener('click', function (e) {
            if (e && typeof e.stopPropagation === 'function') {
                e.stopPropagation();
            }
            setOpen(menu.hidden);
        });

        document.addEventListener('click', function (e) {
            if (menu.hidden) return;
            var target = e && e.target;
            if (target && (btn.contains(target) || menu.contains(target))) {
                return;
            }
            setOpen(false);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !menu.hidden) {
                setOpen(false);
                if (document.activeElement && menu.contains(document.activeElement) && typeof btn.focus === 'function') {
                    btn.focus();
                }
            }
        });
    }

    function initTocScrollSpy() {
        var tocList = document.getElementById('wiki-toc-list');
        if (!tocList) return;

        var rawHeadings = document.querySelectorAll('.wiki-prose h2, .wiki-prose h3');
        var headings = [];
        var seenMap = new Map();

        rawHeadings.forEach(function (heading) {
            if (typeof heading.closest === 'function' && heading.closest('aside, nav, .trigram-calc-widget')) {
                return;
            }
            var label = (heading.textContent || '').trim();
            if (!label) return;

            var id = slugifyHeading(label, seenMap);
            heading.id = id;
            headings.push({
                el: heading,
                id: id,
                label: label,
                level: heading.tagName === 'H3' ? '3' : '2'
            });
        });

        tocList.innerHTML = '';
        if (!headings.length) return;

        var linkById = new Map();
        var meta = readPageMeta();

        function setActiveHeading(activeId) {
            linkById.forEach(function (link, id) {
                var isActive = id === activeId;
                link.classList.toggle('is-active', isActive);
                if (isActive) {
                    link.setAttribute('aria-current', 'location');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        }

        headings.forEach(function (entry) {
            var li = document.createElement('li');
            li.className = 'toc-level-' + entry.level;

            var link = document.createElement('a');
            link.href = '#' + entry.id;
            link.setAttribute('data-level', entry.level);
            link.textContent = entry.label;

            link.addEventListener('click', function () {
                setActiveHeading(entry.id);
                trackEvent('wiki_toc_navigate', {
                    heading_id: entry.id,
                    heading_text: entry.label,
                    heading_level: entry.level,
                    page_path: meta.path || '/'
                });
            });

            li.appendChild(link);
            tocList.appendChild(li);
            linkById.set(entry.id, link);
        });

        setActiveHeading(headings[0].id);

        if (typeof IntersectionObserver !== 'undefined') {
            var visibleIds = new Set();
            var observer = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (entry) {
                        var id = entry.target && entry.target.id;
                        if (!id) return;
                        if (entry.isIntersecting) {
                            visibleIds.add(id);
                        } else {
                            visibleIds.delete(id);
                        }
                    });

                    var active = headings.find(function (h) {
                        return visibleIds.has(h.id);
                    });

                    if (!active) {
                        for (var i = headings.length - 1; i >= 0; i -= 1) {
                            var rect =
                                typeof headings[i].el.getBoundingClientRect === 'function'
                                    ? headings[i].el.getBoundingClientRect()
                                    : null;
                            if (rect && rect.top <= 140) {
                                active = headings[i];
                                break;
                            }
                        }
                    }

                    if (active) {
                        setActiveHeading(active.id);
                    }
                },
                {
                    rootMargin: '-80px 0px -65% 0px',
                    threshold: [0, 1]
                }
            );

            headings.forEach(function (h) {
                observer.observe(h.el);
            });
        }
    }

    function initKeyboardShortcuts() {
        document.addEventListener('keydown', function (e) {
            if (!e) return;
            var key = typeof e.key === 'string' ? e.key.toLowerCase() : '';
            if ((e.metaKey || e.ctrlKey) && !e.altKey && key === 'k') {
                if (typeof e.preventDefault === 'function') e.preventDefault();
                openSearch();
                return;
            }
            if (e.key === 'Escape') {
                var modal = document.getElementById('wiki-search-modal');
                if (modal && !modal.hidden) {
                    closeSearch();
                }
            }
        });
    }

    function bootstrap() {
        if (document.__wikiCoreInitialized) return;
        document.__wikiCoreInitialized = true;

        decorateLinks(document);
        initSearchModal();
        initMobileDrawer();
        initMainDropdown();
        initTocScrollSpy();
        initKeyboardShortcuts();
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoWiki = {
            decorateLinks: decorateLinks,
            trackEvent: trackEvent,
            openSearch: openSearch,
            closeSearch: closeSearch,
            scoreSearchItem: scoreSearchItem,
            searchItems: searchItems,
            slugifyHeading: slugifyHeading,
            buildMainSiteUrl: buildMainSiteUrl
        };
        window.decorateTianjiyaoLinks = decorateLinks;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();
