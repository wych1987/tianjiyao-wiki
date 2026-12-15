(function () {
    'use strict';

    var SYSTEM_ALIASES = {
        'all': 'all',
        '全部': 'all',
        '全部体系': 'all',
        'bazi': 'bazi',
        '八字': 'bazi',
        'ziwei': 'ziwei',
        '紫微': 'ziwei',
        '紫微斗数': 'ziwei',
        'yijing': 'yijing',
        '六爻': 'yijing',
        '周易': 'yijing',
        '易经': 'yijing',
        'cross': 'cross',
        '跨体系': 'cross',
        '综合': 'cross',
        '易混淆': 'cross'
    };

    var SYSTEM_OPTIONS = [
        { value: 'all', label: '全部体系' },
        { value: 'bazi', label: '八字' },
        { value: 'ziwei', label: '紫微' },
        { value: 'yijing', label: '六爻' },
        { value: 'cross', label: '跨体系 / 易混淆' }
    ];

    function splitTokens(val, isSystem) {
        var rawList = [];
        if (Array.isArray(val)) {
            rawList = val;
        } else if (typeof val === 'string') {
            rawList = val.split(isSystem ? /[,，\s/|]+/ : /[,，、/|]+/);
        }
        return rawList
            .map(function (part) { return String(part || '').trim().toLowerCase(); })
            .filter(Boolean);
    }

    function normalizeSystemToken(token) {
        var clean = String(token || '').trim().toLowerCase();
        if (!clean) return '';
        return SYSTEM_ALIASES[clean] || clean;
    }

    function normalizeItemSystems(item) {
        var out = [];
        var raw = item && (item.system !== undefined ? item.system : item.systems);
        splitTokens(raw, true).forEach(function (tok) {
            var norm = normalizeSystemToken(tok);
            if (norm && out.indexOf(norm) === -1) out.push(norm);
        });
        return out;
    }

    function normalizeItemTopics(item) {
        var out = [];
        var raw = [];
        if (item && item.topic !== undefined) raw = raw.concat(splitTokens(item.topic, false));
        if (item && item.topics !== undefined) raw = raw.concat(splitTokens(item.topics, false));
        raw.forEach(function (tok) {
            if (tok && out.indexOf(tok) === -1) out.push(tok);
        });
        return out;
    }

    function buildSearchHaystack(item) {
        var parts = [];
        if (item.title) parts.push(String(item.title));
        if (item.summary) parts.push(String(item.summary));
        if (item.text) parts.push(String(item.text));
        if (Array.isArray(item.keywords)) {
            parts.push(item.keywords.join(' '));
        } else if (item.keywords) {
            parts.push(String(item.keywords));
        }
        if (Array.isArray(item.system)) {
            parts.push(item.system.join(' '));
        } else if (item.system) {
            parts.push(String(item.system));
        }
        if (Array.isArray(item.topic)) {
            parts.push(item.topic.join(' '));
        } else if (item.topic) {
            parts.push(String(item.topic));
        }
        if (Array.isArray(item.topics)) {
            parts.push(item.topics.join(' '));
        }
        return parts.join(' ').toLowerCase();
    }

    /**
     * Filter glossary or case entries by query, system, and topic.
     *
     * @param {Array<object>} items
     * @param {{query?: string, system?: string, topic?: string}} [filters]
     * @returns {Array<object>}
     */
    function filterItems(items, filters) {
        if (!Array.isArray(items)) return [];
        var opts = filters && typeof filters === 'object' ? filters : {};
        var query = typeof opts.query === 'string' ? opts.query.trim().toLowerCase() : '';
        var systemFilter = normalizeSystemToken(opts.system || 'all');
        var topicFilter = typeof opts.topic === 'string' ? opts.topic.trim().toLowerCase() : 'all';

        return items.filter(function (item) {
            if (!item || typeof item !== 'object') return false;

            if (systemFilter && systemFilter !== 'all') {
                var systems = normalizeItemSystems(item);
                if (systems.indexOf(systemFilter) === -1) return false;
            }

            if (topicFilter && topicFilter !== 'all') {
                var topics = normalizeItemTopics(item);
                if (topics.indexOf(topicFilter) === -1) return false;
            }

            if (query) {
                var haystack = buildSearchHaystack(item);
                if (haystack.indexOf(query) === -1) return false;
            }

            return true;
        });
    }

    function emitInteractEvent(action) {
        if (typeof window === 'undefined') return;
        var payload = {
            widget_id: 'list-filter',
            action: action
        };
        if (window.TianjiyaoWiki && typeof window.TianjiyaoWiki.trackEvent === 'function') {
            window.TianjiyaoWiki.trackEvent('wiki_widget_interact', payload);
        } else if (typeof window.gtag === 'function') {
            window.gtag('event', 'wiki_widget_interact', payload);
        }
    }

    function setRadioState(btn, active) {
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
        btn.tabIndex = active ? 0 : -1;
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (active) btn.classList.add('is-active');
        else btn.classList.remove('is-active');
    }

    function bindRadioNavigation(btn, idx, count, onSelectIndex) {
        btn.addEventListener('keydown', function (event) {
            var key = event && event.key;
            var nextIdx = -1;
            if (key === 'ArrowRight' || key === 'ArrowDown') {
                nextIdx = (idx + 1) % count;
            } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
                nextIdx = (idx - 1 + count) % count;
            } else if (key === 'Home') {
                nextIdx = 0;
            } else if (key === 'End') {
                nextIdx = count - 1;
            } else {
                return;
            }
            if (typeof event.preventDefault === 'function') {
                event.preventDefault();
            }
            onSelectIndex(nextIdx, true);
        });
    }

    function setElementHidden(el, shouldHide) {
        el.hidden = !!shouldHide;
        if (shouldHide) {
            el.setAttribute('hidden', '');
            el.classList.add('hidden');
        } else {
            el.removeAttribute('hidden');
            el.classList.remove('hidden');
        }
    }

    function collectUniqueTopics(itemEls) {
        var seen = [];
        itemEls.forEach(function (el) {
            var raw = el.getAttribute('data-topic') || '';
            raw.split(/[,，、/|]+/).forEach(function (part) {
                var clean = part.trim();
                if (clean && seen.indexOf(clean) === -1) {
                    seen.push(clean);
                }
            });
        });
        return seen;
    }

    function initListFilterWidget(widget, instanceIdx) {
        if (!widget || widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');

        var itemNodes = Array.prototype.slice.call(document.querySelectorAll('[data-filter-item]'));
        var groupNodes = Array.prototype.slice.call(document.querySelectorAll('[data-filter-group]'));

        var descriptors = itemNodes.map(function (el) {
            return {
                el: el,
                title: el.getAttribute('data-title') || '',
                keywords: el.getAttribute('data-keywords') || '',
                system: el.getAttribute('data-system') || '',
                topic: el.getAttribute('data-topic') || '',
                summary: el.textContent || ''
            };
        });

        var currentSystem = 'all';
        var currentTopic = 'all';

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '🔎 实时术语与案例筛选';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '支持按关键词、命理体系（八字 / 紫微 / 六爻 / 跨体系）与主题标签即时筛选下方条目。';

        var searchRow = document.createElement('div');
        searchRow.className = 'wiki-filter__search-row';

        var inputId = 'wiki-filter-input-' + instanceIdx;
        var labelEl = document.createElement('label');
        labelEl.className = 'wiki-filter__label';
        labelEl.setAttribute('for', inputId);
        labelEl.textContent = '关键词检索';

        var searchInput = document.createElement('input');
        searchInput.id = inputId;
        searchInput.type = 'search';
        searchInput.className = 'wiki-filter__input';
        searchInput.setAttribute('placeholder', '输入术语、主题或关键词（如：日主、夫妻宫、旬空）...');

        searchRow.appendChild(labelEl);
        searchRow.appendChild(searchInput);

        var sysGroupEl = document.createElement('div');
        sysGroupEl.className = 'wiki-filter__pills';
        sysGroupEl.setAttribute('role', 'radiogroup');
        sysGroupEl.setAttribute('aria-label', '按命理体系筛选');

        var sysButtons = SYSTEM_OPTIONS.map(function (opt, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'wiki-filter__pill';
            btn.setAttribute('role', 'radio');
            btn.setAttribute('data-filter-system', opt.value);
            btn.textContent = opt.label;
            setRadioState(btn, opt.value === currentSystem);

            btn.addEventListener('click', function () {
                selectSystem(idx, false, true);
            });
            bindRadioNavigation(btn, idx, SYSTEM_OPTIONS.length, function (nextIdx, shouldFocus) {
                selectSystem(nextIdx, shouldFocus, true);
            });
            sysGroupEl.appendChild(btn);
            return btn;
        });

        var uniqueTopics = collectUniqueTopics(itemNodes);
        var topicOptions = [{ value: 'all', label: '全部主题' }].concat(
            uniqueTopics.map(function (t) { return { value: t, label: t }; })
        );

        var topicGroupEl = document.createElement('div');
        topicGroupEl.className = 'wiki-filter__pills wiki-filter__pills--topics';
        topicGroupEl.setAttribute('role', 'radiogroup');
        topicGroupEl.setAttribute('aria-label', '按主题筛选');

        var topicButtons = topicOptions.map(function (opt, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'wiki-filter__pill';
            btn.setAttribute('role', 'radio');
            btn.setAttribute('data-filter-topic', opt.value);
            btn.textContent = opt.label;
            setRadioState(btn, opt.value === currentTopic);

            btn.addEventListener('click', function () {
                selectTopic(idx, false, true);
            });
            bindRadioNavigation(btn, idx, topicOptions.length, function (nextIdx, shouldFocus) {
                selectTopic(nextIdx, shouldFocus, true);
            });
            topicGroupEl.appendChild(btn);
            return btn;
        });

        var statusEl = document.createElement('div');
        statusEl.className = 'wiki-filter__status';
        statusEl.setAttribute('aria-live', 'polite');

        var emptyEl = document.createElement('div');
        emptyEl.className = 'wiki-filter-empty';
        setElementHidden(emptyEl, true);

        var emptyText = document.createElement('p');
        emptyText.className = 'wiki-filter-empty__text';
        emptyText.textContent = '没有找到匹配的条目，试试切换命理体系、主题或清空关键词。';

        var emptyResetBtn = document.createElement('button');
        emptyResetBtn.type = 'button';
        emptyResetBtn.className = 'wiki-filter-empty__reset';
        emptyResetBtn.textContent = '重置全部筛选';

        emptyEl.appendChild(emptyText);
        emptyEl.appendChild(emptyResetBtn);

        function syncPills() {
            sysButtons.forEach(function (btn) {
                setRadioState(btn, btn.getAttribute('data-filter-system') === currentSystem);
            });
            topicButtons.forEach(function (btn) {
                setRadioState(btn, btn.getAttribute('data-filter-topic') === currentTopic);
            });
        }

        function applyFilter(shouldTrack, actionName) {
            var matched = filterItems(descriptors, {
                query: searchInput.value,
                system: currentSystem,
                topic: currentTopic
            });
            var matchedEls = matched.map(function (d) { return d.el; });

            descriptors.forEach(function (d) {
                setElementHidden(d.el, matchedEls.indexOf(d.el) === -1);
            });

            groupNodes.forEach(function (group) {
                var children = group.querySelectorAll('[data-filter-item]');
                var anyVisible = false;
                for (var i = 0; i < children.length; i += 1) {
                    if (!children[i].hidden) {
                        anyVisible = true;
                        break;
                    }
                }
                setElementHidden(group, !anyVisible);
            });

            statusEl.textContent = '当前显示 ' + matched.length + ' / ' + descriptors.length + ' 条';
            setElementHidden(emptyEl, matched.length > 0);

            if (shouldTrack) {
                emitInteractEvent(actionName || 'filter');
            }
        }

        function selectSystem(idx, shouldFocus, shouldTrack) {
            if (idx < 0 || idx >= SYSTEM_OPTIONS.length) return;
            currentSystem = SYSTEM_OPTIONS[idx].value;
            syncPills();
            if (shouldFocus && sysButtons[idx] && typeof sysButtons[idx].focus === 'function') {
                sysButtons[idx].focus();
            }
            applyFilter(shouldTrack, 'filter');
        }

        function selectTopic(idx, shouldFocus, shouldTrack) {
            if (idx < 0 || idx >= topicOptions.length) return;
            currentTopic = topicOptions[idx].value;
            syncPills();
            if (shouldFocus && topicButtons[idx] && typeof topicButtons[idx].focus === 'function') {
                topicButtons[idx].focus();
            }
            applyFilter(shouldTrack, 'filter');
        }

        function resetAll() {
            searchInput.value = '';
            currentSystem = 'all';
            currentTopic = 'all';
            syncPills();
            applyFilter(true, 'reset');
            if (searchInput && typeof searchInput.focus === 'function') {
                searchInput.focus();
            }
        }

        searchInput.addEventListener('input', function () {
            applyFilter(true, 'filter');
        });
        emptyResetBtn.addEventListener('click', resetAll);

        var children = [titleEl, descEl, searchRow, sysGroupEl];
        if (topicOptions.length > 1) {
            children.push(topicGroupEl);
        }
        children.push(statusEl, emptyEl);

        widget.replaceChildren.apply(widget, children);
        applyFilter(false);
    }

    function initListFilters() {
        if (typeof document === 'undefined') return;
        var widgets = document.querySelectorAll('[data-widget="list-filter"]');
        for (var i = 0; i < widgets.length; i += 1) {
            initListFilterWidget(widgets[i], i + 1);
        }
    }

    var publicApi = {
        SYSTEM_ALIASES: SYSTEM_ALIASES,
        filterItems: filterItems,
        initListFilters: initListFilters
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = publicApi;
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoListFilter = publicApi;
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initListFilters);
        } else {
            initListFilters();
        }
    }
})();
