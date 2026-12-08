(function () {
    'use strict';

    var DOMAINS = [
        { id: 'career-longterm', label: '长期方向与职业结构' },
        { id: 'career-move', label: '跳槽/Offer/副业选择' },
        { id: 'relationship', label: '感情婚姻与双人合盘' },
        { id: 'immediate-event', label: '眼前具体事件与应期' },
        { id: 'health', label: '体质压力与恢复节律' },
        { id: 'study-from-zero', label: '零基础系统入门' }
    ];

    var CONDITIONS = [
        { id: 'exact-time', label: '有精确出生时辰' },
        { id: 'uncertain-time', label: '不确定出生时辰' },
        { id: 'two-people', label: '涉及双方信息' },
        { id: 'no-birth-time', label: '只有眼前一件事' },
        { id: 'any', label: '暂不限条件' }
    ];

    var HEALTH_YMYL_RESULT = {
        systemName: '健康风险理性边界与压力节律科普（非医疗建议）',
        systemSlug: 'health-ymyl',
        reason: '健康与身体恢复属于高风险个人决策领域。传统命理只用于理解个人作息节律与长期压力承压特征，不可用于疾病诊断、用药或治疗决策。',
        wikiSteps: [
            { title: '就医与决策支持框架', url: '/practice/medical-decision-support-framework.html' },
            { title: '命理的科学性与使用边界', url: '/practice/scientific-perspective.html' },
            { title: '健康压力与风险专题导航', url: '/practice/health-risk-topic-navigation.html' }
        ],
        mainSiteCta: null,
        isYmyl: true,
        disclaimer: '重要医疗边界提示：本站传统命理与压力节律科普仅作文化研究与自我观察参考，不能替代正规医院检查与执业医师诊断，请优先就医。'
    };

    var UNCERTAIN_TIME_WARNING = '时辰提示：不确定出生时辰会影响八字时柱与紫微命宫准确度，建议先核对出生时间或做时辰定盘；若当前仅问单一具体事项，也可改用周易六爻作为无生辰兜底。';

    var DOMAIN_ROUTES = {
        'career-longterm': {
            systemName: '八字命理 + 紫微斗数（长期结构与人格场域）',
            systemSlug: 'bazi-ziwei',
            reason: '长期职业定位、承载力与大运节律变化属于“结构题”，宜先用八字定五行与大运主轴，再用紫微斗数对照宫位场域与事业倾向。',
            wikiSteps: [
                { title: '八字与紫微如何配合看长期结构', url: '/practice/bazi-ziwei-comparison.html' },
                { title: '综合财富事业判断框架', url: '/practice/comprehensive-wealth-career-analysis.html' },
                { title: '八字命理学习中心', url: '/bazi/' },
                { title: '紫微斗数学习中心', url: '/ziwei/' }
            ],
            mainSiteCta: { label: '前往主站八字排盘', url: 'https://tianjiyao.com/zh/bazi' }
        },
        'career-move': {
            systemName: '八字流年 + 周易六爻（承压结构与当前机会）',
            systemSlug: 'bazi-liuyao',
            reason: '跳槽、Offer 比较或副业起步既看大运承压是否稳妥，也看眼前具体机会成不成，建议先定方向承压，再用六爻看单次推进节点。',
            wikiSteps: [
                { title: '职业转轨与跳槽判断框架', url: '/practice/career-transition-analysis.html' },
                { title: 'Offer 比较与待遇选择框架', url: '/practice/offer-comparison-analysis.html' },
                { title: '六爻事业与求职占断', url: '/yijing/career-divination.html' }
            ],
            mainSiteCta: { label: '前往主站八字排盘', url: 'https://tianjiyao.com/zh/bazi' }
        },
        'relationship': {
            systemName: '双人合盘（八字 + 紫微协同评估）',
            systemSlug: 'hepan',
            reason: '感情婚姻与双人协同不能只看单盘性格，需对比双方八字五行互补与紫微夫妻宫、福德宫交互节奏，才能看清长期磨合点。',
            wikiSteps: [
                { title: '婚姻关系专题导航', url: '/practice/marriage-topic-navigation.html' },
                { title: '综合关系匹配判断框架', url: '/practice/comprehensive-compatibility-analysis.html' },
                { title: '婚姻关系常见问题 FAQ', url: '/practice/relationship-faq.html' }
            ],
            mainSiteCta: { label: '前往主站双人合盘', url: 'https://tianjiyao.com/zh/hepan' }
        },
        'immediate-event': {
            systemName: '周易六爻（一事一断与应期推演）',
            systemSlug: 'liuyao',
            reason: '具体事件当前能不能成、关键阻碍在哪以及大致时间节点（应期），不依赖出生时辰，直接以一事一断的周易六爻切入最精准。',
            wikiSteps: [
                { title: '周易六爻学习中心', url: '/yijing/' },
                { title: '六爻分类占断总论', url: '/yijing/classified-divination.html' },
                { title: '六爻应期判断方法', url: '/yijing/response-timing.html' }
            ],
            mainSiteCta: { label: '前往主站六爻起卦', url: 'https://tianjiyao.com/zh/ai-divination' }
        },
        'study-from-zero': {
            systemName: '零基础三步学习路线（理论基石 → 八字/紫微 → 六爻）',
            systemSlug: 'study-path',
            reason: '零基础入门建议先用一小时打通阴阳五行、天干地支底层语言，再按自己更关注“长期命盘”还是“即时占断”选择八字、紫微或六爻。',
            wikiSteps: [
                { title: '统一学习地图（全站路线总览）', url: '/practice/learning-map.html' },
                { title: '零基础自学路径指南', url: '/practice/self-learning.html' },
                { title: '阴阳五行理论基础', url: '/theory/' }
            ],
            mainSiteCta: { label: '前往天机爻主站浏览工具', url: 'https://tianjiyao.com/zh' }
        }
    };

    function cloneSteps(steps) {
        return steps.map(function (step) {
            return { title: step.title, url: step.url };
        });
    }

    function normalizeDomain(domain) {
        for (var i = 0; i < DOMAINS.length; i += 1) {
            if (DOMAINS[i].id === domain) return domain;
        }
        return 'study-from-zero';
    }

    function normalizeCondition(condition) {
        for (var i = 0; i < CONDITIONS.length; i += 1) {
            if (CONDITIONS[i].id === condition) return condition;
        }
        return 'any';
    }

    function routeUserProblem(domain, condition) {
        var safeDomain = normalizeDomain(domain);
        var safeCondition = normalizeCondition(condition);

        // YMYL Strict Guard: health domain never returns a main-site CTA.
        if (safeDomain === 'health') {
            return {
                systemName: HEALTH_YMYL_RESULT.systemName,
                systemSlug: HEALTH_YMYL_RESULT.systemSlug,
                reason: HEALTH_YMYL_RESULT.reason,
                wikiSteps: cloneSteps(HEALTH_YMYL_RESULT.wikiSteps),
                mainSiteCta: null,
                isYmyl: true,
                disclaimer: HEALTH_YMYL_RESULT.disclaimer
            };
        }

        var base = DOMAIN_ROUTES[safeDomain];
        var result = {
            systemName: base.systemName,
            systemSlug: base.systemSlug,
            reason: base.reason,
            wikiSteps: cloneSteps(base.wikiSteps),
            mainSiteCta: base.mainSiteCta ? { label: base.mainSiteCta.label, url: base.mainSiteCta.url } : null,
            isYmyl: false,
            disclaimer: ''
        };

        if (safeDomain === 'immediate-event') {
            return result;
        }

        if (safeCondition === 'uncertain-time') {
            result.disclaimer = UNCERTAIN_TIME_WARNING;
            if (safeDomain === 'career-move') {
                result.systemName = '周易六爻为主 + 三柱参考（生辰不确定时优先六爻）';
                result.systemSlug = 'liuyao-fallback';
                result.reason = '跳槽或 Offer 选择重在当前机会推进，在出生时辰尚未核实前，优先用不依赖生辰的周易六爻评估本次动作，再结合时辰定盘补看长期流年。';
                result.mainSiteCta = { label: '前往主站六爻起卦（无需生辰）', url: 'https://tianjiyao.com/zh/ai-divination' };
            } else if (safeDomain === 'relationship') {
                result.wikiSteps.push({ title: '六爻婚姻感情占断（无时辰兜底）', url: '/yijing/marriage-divination.html' });
            } else {
                result.wikiSteps.push({ title: '周易六爻学习中心（无生辰兜底）', url: '/yijing/' });
            }
            return result;
        }

        if (safeCondition === 'no-birth-time') {
            if (safeDomain === 'relationship') {
                result.systemName = '周易六爻感情占断（暂无双方生辰时的切入法）';
                result.systemSlug = 'liuyao-relationship';
                result.reason = '双人合盘需要双方出生信息；若目前只有眼前关系推进疑问且缺乏生辰，可先用周易六爻看当前关系走向与沟通节点。';
                result.wikiSteps = [
                    { title: '六爻婚姻感情占断', url: '/yijing/marriage-divination.html' },
                    { title: '六爻应期判断方法', url: '/yijing/response-timing.html' },
                    { title: '婚姻关系常见问题 FAQ', url: '/practice/relationship-faq.html' }
                ];
                result.mainSiteCta = { label: '前往主站六爻起卦', url: 'https://tianjiyao.com/zh/ai-divination' };
            } else if (safeDomain === 'career-move' || safeDomain === 'career-longterm') {
                result.systemName = '周易六爻（无生辰时先看具体事件推进）';
                result.systemSlug = 'liuyao';
                result.reason = '八字与紫微需要完整出生年月日时；如果当下只聚焦眼前一次机会或决策，可先用周易六爻占断当前事项的阻力与时机。';
                result.wikiSteps = [
                    { title: '六爻事业与求职占断', url: '/yijing/career-divination.html' },
                    { title: '体系选择指南', url: '/practice/system-selection-guide.html' },
                    { title: '周易六爻学习中心', url: '/yijing/' }
                ];
                result.mainSiteCta = { label: '前往主站六爻起卦', url: 'https://tianjiyao.com/zh/ai-divination' };
            } else if (safeDomain === 'study-from-zero') {
                result.systemName = '零基础入门：理论基础 → 周易六爻（无需先查生辰）';
                result.systemSlug = 'study-liuyao';
                result.reason = '如果手头没有精确出生时间，可以先从阴阳五行底层概念与周易六爻（一事一断）入门，随时可以结合实际事件练习。';
                result.wikiSteps = [
                    { title: '统一学习地图', url: '/practice/learning-map.html' },
                    { title: '阴阳五行理论基础', url: '/theory/' },
                    { title: '周易六爻学习中心', url: '/yijing/' }
                ];
                result.mainSiteCta = { label: '前往主站六爻起卦', url: 'https://tianjiyao.com/zh/ai-divination' };
            }
            return result;
        }

        if (safeCondition === 'two-people' && safeDomain === 'career-longterm') {
            result.wikiSteps.push({ title: '体系选择指南（结构与协同对比）', url: '/practice/system-selection-guide.html' });
        }

        return result;
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            DOMAINS: DOMAINS,
            CONDITIONS: CONDITIONS,
            routeUserProblem: routeUserProblem
        };
    }

    if (typeof document === 'undefined') {
        return;
    }

    function resolveWikiUrl(url, baseUrl) {
        if (!url || typeof url !== 'string') return '/';
        if (/^https?:\/\//i.test(url)) return url;
        var base = baseUrl && typeof baseUrl === 'string' ? baseUrl : '/';
        if (base.charAt(base.length - 1) !== '/') {
            base += '/';
        }
        var clean = url.charAt(0) === '/' ? url.slice(1) : url;
        return base + clean;
    }

    function decorateWidgetLinks(container) {
        if (typeof window === 'undefined') return;
        if (window.TianjiyaoWiki && typeof window.TianjiyaoWiki.decorateLinks === 'function') {
            window.TianjiyaoWiki.decorateLinks(container);
        } else if (typeof window.decorateTianjiyaoLinks === 'function') {
            window.decorateTianjiyaoLinks(container);
        }
    }

    function emitInteractEvent(domain, condition) {
        if (typeof window === 'undefined') return;
        var payload = {
            widget_id: 'system-router',
            action: domain + ':' + condition
        };
        if (window.TianjiyaoWiki && typeof window.TianjiyaoWiki.trackEvent === 'function') {
            window.TianjiyaoWiki.trackEvent('wiki_widget_interact', payload);
        } else if (typeof window.gtag === 'function') {
            window.gtag('event', 'wiki_widget_interact', payload);
        }
    }

    function setRadioButtonState(btn, active) {
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
        btn.tabIndex = active ? 0 : -1;
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (active) {
            btn.classList.add('is-active');
        } else {
            btn.classList.remove('is-active');
        }
    }

    function buildPillGroup(labelText, items, attrName, selectedId, onSelect) {
        var groupWrap = document.createElement('div');
        groupWrap.className = 'system-router__group';

        var label = document.createElement('div');
        label.className = 'system-router__label';
        label.textContent = labelText;
        groupWrap.appendChild(label);

        var pillRow = document.createElement('div');
        pillRow.className = 'system-router__pills';
        pillRow.setAttribute('role', 'radiogroup');
        pillRow.setAttribute('aria-label', labelText);

        var buttons = [];
        items.forEach(function (item, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'system-router__pill';
            btn.setAttribute('role', 'radio');
            btn.setAttribute(attrName, item.id);
            btn.textContent = item.label;
            setRadioButtonState(btn, item.id === selectedId);

            btn.addEventListener('click', function () {
                onSelect(item.id, null);
            });

            btn.addEventListener('keydown', function (event) {
                var key = event && event.key;
                var nextIdx = -1;
                if (key === 'ArrowRight' || key === 'ArrowDown') {
                    nextIdx = (idx + 1) % items.length;
                } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
                    nextIdx = (idx - 1 + items.length) % items.length;
                } else if (key === 'Home') {
                    nextIdx = 0;
                } else if (key === 'End') {
                    nextIdx = items.length - 1;
                } else {
                    return;
                }
                if (typeof event.preventDefault === 'function') {
                    event.preventDefault();
                }
                onSelect(items[nextIdx].id, buttons[nextIdx]);
            });

            buttons.push(btn);
            pillRow.appendChild(btn);
        });

        groupWrap.appendChild(pillRow);
        return groupWrap;
    }

    function syncPillGroup(groupEl, attrName, selectedId) {
        var buttons = groupEl.querySelectorAll('[' + attrName + ']');
        for (var i = 0; i < buttons.length; i += 1) {
            var btn = buttons[i];
            setRadioButtonState(btn, btn.getAttribute(attrName) === selectedId);
        }
    }

    function renderResultPanel(resultEl, state, baseUrl) {
        var res = routeUserProblem(state.domain, state.condition);
        var nodes = [];

        var badge = document.createElement('div');
        badge.className = res.isYmyl ? 'system-router__badge system-router__badge--ymyl' : 'system-router__badge';
        badge.textContent = res.isYmyl ? '理性与医疗边界提示' : '推荐学习与推演路径';
        nodes.push(badge);

        var heading = document.createElement('div');
        heading.className = 'system-router__result-title';
        heading.textContent = res.systemName;
        nodes.push(heading);

        var reason = document.createElement('p');
        reason.className = 'system-router__result-reason';
        reason.textContent = res.reason;
        nodes.push(reason);

        if (res.disclaimer) {
            var disclaimer = document.createElement('div');
            disclaimer.className = res.isYmyl
                ? 'system-router__disclaimer ymyl-disclaimer'
                : 'system-router__disclaimer system-router__warning';
            disclaimer.setAttribute('role', 'note');
            disclaimer.textContent = res.disclaimer;
            nodes.push(disclaimer);
        }

        var stepsLabel = document.createElement('div');
        stepsLabel.className = 'system-router__steps-label';
        stepsLabel.textContent = '站内推荐阅读路径';
        nodes.push(stepsLabel);

        var stepsList = document.createElement('div');
        stepsList.className = 'system-router__steps';
        res.wikiSteps.forEach(function (step, index) {
            var link = document.createElement('a');
            link.className = 'system-router__step-link trigram-btn trigram-secondary-link';
            link.href = resolveWikiUrl(step.url, baseUrl);
            link.textContent = (index + 1) + '. ' + step.title;
            stepsList.appendChild(link);
        });
        nodes.push(stepsList);

        if (!res.isYmyl && res.mainSiteCta) {
            var actions = document.createElement('div');
            actions.className = 'system-router__actions';

            var cta = document.createElement('a');
            cta.className = 'system-router__cta trigram-btn trigram-detail-link';
            cta.href = res.mainSiteCta.url;
            cta.setAttribute('target', '_blank');
            cta.setAttribute('rel', 'noopener');
            cta.setAttribute('data-cta-slot', 'widget-system-router');
            cta.textContent = res.mainSiteCta.label + ' ↗';
            actions.appendChild(cta);
            nodes.push(actions);
        }

        resultEl.replaceChildren.apply(resultEl, nodes);
        decorateWidgetLinks(resultEl);
    }

    function initSystemRouters() {
        var widgets = document.querySelectorAll('[data-widget="system-router"]');
        for (var i = 0; i < widgets.length; i += 1) {
            var widget = widgets[i];
            if (widget.getAttribute('data-router-initialized') === '1') continue;
            widget.setAttribute('data-router-initialized', '1');

            var baseUrl = widget.getAttribute('data-base-url') || '/';
            var state = {
                domain: 'career-longterm',
                condition: 'exact-time'
            };

            var titleEl = document.createElement('div');
            titleEl.className = 'trigram-calc-widget__title';
            titleEl.textContent = '🧭 问题分流与体系选路器';

            var descEl = document.createElement('p');
            descEl.className = 'trigram-calc-widget__desc';
            descEl.textContent = '选择你当下最关心的问题与已知条件，系统会给出对应的站内阅读路线与实操工具入口。';

            var controlsEl = document.createElement('div');
            controlsEl.className = 'system-router__controls';

            var resultEl = document.createElement('div');
            resultEl.className = 'system-router__result trigram-calc-result';
            resultEl.setAttribute('aria-live', 'polite');

            var domainGroup = buildPillGroup('1. 你想解决哪类问题？', DOMAINS, 'data-router-domain', state.domain, function (nextDomain, focusBtn) {
                state.domain = nextDomain;
                syncPillGroup(domainGroup, 'data-router-domain', state.domain);
                if (focusBtn && typeof focusBtn.focus === 'function') {
                    focusBtn.focus();
                }
                renderResultPanel(resultEl, state, baseUrl);
                emitInteractEvent(state.domain, state.condition);
            });

            var conditionGroup = buildPillGroup('2. 目前掌握的出生信息条件？', CONDITIONS, 'data-router-condition', state.condition, function (nextCondition, focusBtn) {
                state.condition = nextCondition;
                syncPillGroup(conditionGroup, 'data-router-condition', state.condition);
                if (focusBtn && typeof focusBtn.focus === 'function') {
                    focusBtn.focus();
                }
                renderResultPanel(resultEl, state, baseUrl);
                emitInteractEvent(state.domain, state.condition);
            });

            controlsEl.appendChild(domainGroup);
            controlsEl.appendChild(conditionGroup);

            widget.replaceChildren(titleEl, descEl, controlsEl, resultEl);
            renderResultPanel(resultEl, state, baseUrl);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSystemRouters);
    } else {
        initSystemRouters();
    }
})();
