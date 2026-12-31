const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/system-router.js');

const VERIFIED_ROUTER_URLS = new Set([
    'https://tianjiyao.com/zh',
    'https://tianjiyao.com/zh/bazi',
    'https://tianjiyao.com/zh/ziwei',
    'https://tianjiyao.com/zh/hepan',
    'https://tianjiyao.com/zh/ai-divination'
]);

const ALL_DOMAINS = [
    'career-longterm',
    'career-move',
    'relationship',
    'immediate-event',
    'health',
    'study-from-zero'
];

const ALL_CONDITIONS = [
    'exact-time',
    'uncertain-time',
    'two-people',
    'no-birth-time',
    'any'
];

function loadRouterModule() {
    delete require.cache[MODULE_PATH];
    return require(MODULE_PATH);
}

test('routeUserProblem recommends Bazi/Ziwei for career-longterm with exact-time', () => {
    const { routeUserProblem } = loadRouterModule();
    const res = routeUserProblem('career-longterm', 'exact-time');

    assert.equal(res.isYmyl, false);
    assert.ok(res.systemName.includes('八字') && res.systemName.includes('紫微'));
    assert.ok(res.systemSlug);
    assert.ok(res.reason.length > 0);
    assert.ok(Array.isArray(res.wikiSteps) && res.wikiSteps.length >= 2);
    assert.ok(res.mainSiteCta && res.mainSiteCta.url === 'https://tianjiyao.com/zh/bazi');
    assert.ok(res.mainSiteCta.label.length > 0);
});

test('routeUserProblem recommends Hepan for relationship with two-people', () => {
    const { routeUserProblem } = loadRouterModule();
    const res = routeUserProblem('relationship', 'two-people');

    assert.equal(res.isYmyl, false);
    assert.ok(res.systemName.includes('合盘'));
    assert.equal(res.mainSiteCta.url, 'https://tianjiyao.com/zh/hepan');
    assert.ok(res.wikiSteps.some((step) => step.url.includes('/practice/')));
});

test('routeUserProblem recommends Liuyao for immediate-event with no-birth-time', () => {
    const { routeUserProblem } = loadRouterModule();
    const res = routeUserProblem('immediate-event', 'no-birth-time');

    assert.equal(res.isYmyl, false);
    assert.ok(res.systemName.includes('六爻'));
    assert.equal(res.mainSiteCta.url, 'https://tianjiyao.com/zh/ai-divination');
    assert.ok(res.wikiSteps.some((step) => step.url.includes('/yijing/')));
});

test('routeUserProblem enforces strict YMYL guard for health across every condition', () => {
    const { routeUserProblem } = loadRouterModule();

    for (const condition of [...ALL_CONDITIONS, undefined, 'invalid']) {
        const res = routeUserProblem('health', condition);
        assert.equal(res.isYmyl, true, `health + ${String(condition)} must set isYmyl: true`);
        assert.equal(res.mainSiteCta, null, `health + ${String(condition)} must set mainSiteCta: null`);
        assert.ok(
            res.disclaimer.includes('不能替代正规医院检查与执业医师诊断，请优先就医'),
            `health + ${String(condition)} must include strict medical care disclaimer`
        );
        const urls = res.wikiSteps.map((s) => s.url);
        assert.ok(
            urls.includes('/practice/medical-decision-support-framework.html'),
            'health must link to medical-decision-support-framework.html'
        );
        assert.ok(
            urls.includes('/practice/scientific-perspective.html'),
            'health must link to scientific-perspective.html'
        );
    }
});

test('routeUserProblem warns about 时辰定盘/六爻 fallback on uncertain-time for non-health/non-event domains', () => {
    const { routeUserProblem } = loadRouterModule();

    for (const domain of ['career-longterm', 'career-move', 'relationship', 'study-from-zero']) {
        const res = routeUserProblem(domain, 'uncertain-time');
        assert.equal(res.isYmyl, false);
        const combinedText = `${res.reason} ${res.disclaimer}`;
        assert.ok(
            combinedText.includes('定盘') && combinedText.includes('六爻'),
            `${domain} + uncertain-time must warn about 时辰定盘 and 六爻 fallback`
        );
    }
});

test('routeUserProblem returns valid contract and verified URLs across all domain x condition pairs', () => {
    const { routeUserProblem } = loadRouterModule();

    for (const domain of [...ALL_DOMAINS, 'unknown-domain', null]) {
        for (const condition of [...ALL_CONDITIONS, 'unknown-condition', undefined]) {
            const res = routeUserProblem(domain, condition);
            assert.equal(typeof res.systemName, 'string');
            assert.ok(res.systemName.length > 0);
            assert.equal(typeof res.systemSlug, 'string');
            assert.ok(res.systemSlug.length > 0);
            assert.equal(typeof res.reason, 'string');
            assert.ok(res.reason.length > 0);
            assert.equal(typeof res.isYmyl, 'boolean');
            assert.equal(typeof res.disclaimer, 'string');
            assert.ok(Array.isArray(res.wikiSteps) && res.wikiSteps.length >= 2);
            for (const step of res.wikiSteps) {
                assert.equal(typeof step.title, 'string');
                assert.ok(step.title.length > 0);
                assert.equal(typeof step.url, 'string');
                assert.ok(step.url.startsWith('/'), `wikiStep url must start with /: ${step.url}`);
            }
            if (res.isYmyl) {
                assert.equal(res.mainSiteCta, null);
            } else if (res.mainSiteCta !== null) {
                assert.ok(
                    VERIFIED_ROUTER_URLS.has(res.mainSiteCta.url),
                    `Unexpected mainSiteCta url: ${res.mainSiteCta.url}`
                );
            }
        }
    }
});

function createMockDomEnv() {
    class FakeClassList {
        constructor() {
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
            this.classList = new FakeClassList();
            this._listeners = new Map();
            this._textContent = '';
            this.id = '';
            this.hidden = false;
            this.type = '';
            this.disabled = false;

            Object.entries(attrs).forEach(([k, v]) => this.setAttribute(k, v));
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

        get href() {
            return this.attributes.href || '';
        }
        set href(val) {
            this.attributes.href = String(val ?? '');
        }

        setAttribute(name, value) {
            const strVal = String(value ?? '');
            this.attributes[name] = strVal;
            if (name === 'id') this.id = strVal;
            else if (name === 'class') this.className = strVal;
            else if (name === 'type') this.type = strVal;
            else if (name === 'value') this.value = strVal;
            else if (name === 'hidden') this.hidden = true;
            else if (name.startsWith('data-')) {
                const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
                this.dataset[camel] = strVal;
            }
        }
        getAttribute(name) {
            return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
        }
        removeAttribute(name) {
            delete this.attributes[name];
            if (name === 'hidden') this.hidden = false;
        }

        appendChild(child) {
            if (child.parentNode) child.parentNode.removeChild(child);
            child.parentNode = this;
            this.children.push(child);
            return child;
        }
        removeChild(child) {
            const idx = this.children.indexOf(child);
            if (idx !== -1) {
                this.children.splice(idx, 1);
                child.parentNode = null;
            }
            return child;
        }
        replaceChildren(...nodes) {
            this.children.forEach((c) => {
                c.parentNode = null;
            });
            this.children = [];
            this._textContent = '';
            nodes.forEach((n) => this.appendChild(n));
        }

        addEventListener(type, fn) {
            if (!this._listeners.has(type)) this._listeners.set(type, []);
            this._listeners.get(type).push(fn);
        }
        dispatchEvent(event) {
            const ev = event || {};
            ev.target = ev.target || this;
            ev.currentTarget = this;
            if (!ev.preventDefault) ev.preventDefault = () => {};
            const list = this._listeners.get(ev.type) || [];
            list.forEach((fn) => fn.call(this, ev));
        }
        click() {
            this.dispatchEvent({ type: 'click' });
        }
        focus() {
            document.activeElement = this;
            this._focusCount = (this._focusCount || 0) + 1;
        }

        matches(selector) {
            return selector.split(',').some((part) => {
                const s = part.trim();
                if (!s) return false;
                if (s.startsWith('#')) return this.id === s.slice(1);
                if (s.startsWith('.')) return this.classList.contains(s.slice(1));
                const attrMatch = s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (attrMatch) {
                    const actual = this.getAttribute(attrMatch[1]);
                    if (attrMatch[2] !== undefined) return actual === attrMatch[2];
                    return actual !== null;
                }
                const tagAttrMatch = s.match(/^([a-zA-Z0-9]+)\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (tagAttrMatch) {
                    if (this.tagName !== tagAttrMatch[1].toUpperCase()) return false;
                    const actual = this.getAttribute(tagAttrMatch[2]);
                    if (tagAttrMatch[3] !== undefined) return actual === tagAttrMatch[3];
                    return actual !== null;
                }
                return this.tagName === s.toUpperCase();
            });
        }

        querySelectorAll(selector) {
            const out = [];
            const walk = (node) => {
                for (const child of node.children) {
                    if (child.matches(selector)) out.push(child);
                    walk(child);
                }
            };
            walk(this);
            return out;
        }
        querySelector(selector) {
            return this.querySelectorAll(selector)[0] || null;
        }
    }

    const body = new FakeElement('body');
    const mount = new FakeElement('div', {
        id: 'wiki-system-router-mount',
        'data-widget': 'system-router',
        'data-base-url': '/wiki/'
    });
    const fallbackLink = new FakeElement('a', { href: '/wiki/bazi/' });
    mount.appendChild(fallbackLink);
    body.appendChild(mount);

    const document = {
        readyState: 'complete',
        activeElement: null,
        body,
        createElement(tag) {
            return new FakeElement(tag);
        },
        querySelectorAll(sel) {
            return body.querySelectorAll(sel);
        },
        querySelector(sel) {
            return body.querySelector(sel);
        },
        addEventListener() {}
    };

    const decoratedCalls = [];
    const trackedEvents = [];
    const windowObj = {
        TianjiyaoWiki: {
            decorateLinks(root) {
                decoratedCalls.push(root);
            },
            trackEvent(name, params) {
                trackedEvents.push({ name, params });
            }
        }
    };

    return { mount, document, windowObj, decoratedCalls, trackedEvents };
}

test('browser DOM init renders safe DOM, respects base-url, calls decorateLinks and trackEvent, and enforces health YMYL UI', () => {
    const src = fs.readFileSync(MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'system-router.js must not use innerHTML');

    const { mount, document, windowObj, decoratedCalls, trackedEvents } = createMockDomEnv();
    const prevDoc = global.document;
    const prevWin = global.window;

    global.document = document;
    global.window = windowObj;
    try {
        loadRouterModule();

        // Initial render populates domain and condition buttons + result without firing interaction event
        const domainBtns = mount.querySelectorAll('[data-router-domain]');
        const conditionBtns = mount.querySelectorAll('[data-router-condition]');
        assert.equal(domainBtns.length, 6);
        assert.equal(conditionBtns.length, 5);
        assert.equal(trackedEvents.length, 0);
        assert.ok(decoratedCalls.length >= 1);
        assert.ok(
            decoratedCalls.every((el) => el.classList.contains('system-router__result')),
            'decorateLinks should receive resultEl directly'
        );

        // Initial roving tabindex & aria-checked state
        assert.equal(domainBtns[0].getAttribute('aria-checked'), 'true');
        assert.equal(domainBtns[0].getAttribute('tabindex'), '0');
        assert.equal(domainBtns[0].tabIndex, 0);
        for (const btn of domainBtns.slice(1)) {
            assert.equal(btn.getAttribute('aria-checked'), 'false');
            assert.equal(btn.getAttribute('tabindex'), '-1');
            assert.equal(btn.tabIndex, -1);
        }

        // Wiki step links respect data-base-url="/wiki/"
        const wikiLinks = mount.querySelectorAll('.system-router__step-link');
        assert.ok(wikiLinks.length >= 2);
        assert.ok(wikiLinks.every((a) => a.href.startsWith('/wiki/')));

        // Click relationship domain & two-people condition -> updates aria-checked and roving tabindex
        const relBtn = mount.querySelector('[data-router-domain="relationship"]');
        const twoPeopleBtn = mount.querySelector('[data-router-condition="two-people"]');
        relBtn.click();
        twoPeopleBtn.click();

        assert.equal(domainBtns[0].getAttribute('aria-checked'), 'false');
        assert.equal(domainBtns[0].getAttribute('tabindex'), '-1');
        assert.equal(relBtn.getAttribute('aria-checked'), 'true');
        assert.equal(relBtn.getAttribute('tabindex'), '0');
        assert.equal(conditionBtns[0].getAttribute('aria-checked'), 'false');
        assert.equal(conditionBtns[0].getAttribute('tabindex'), '-1');
        assert.equal(twoPeopleBtn.getAttribute('aria-checked'), 'true');
        assert.equal(twoPeopleBtn.getAttribute('tabindex'), '0');

        const lastTrack = trackedEvents[trackedEvents.length - 1];
        assert.equal(lastTrack.name, 'wiki_widget_interact');
        assert.equal(lastTrack.params.widget_id, 'system-router');
        assert.equal(lastTrack.params.action, 'relationship:two-people');

        const ctaLink = mount.querySelector('.system-router__cta');
        assert.ok(ctaLink && ctaLink.href === 'https://tianjiyao.com/zh/hepan');

        // Keyboard navigation: ArrowLeft wraps from first condition to last, ArrowRight wraps back, Home/End work
        const firstConditionBtn = conditionBtns[0];
        const lastConditionBtn = conditionBtns[conditionBtns.length - 1];
        let prevented = 0;
        firstConditionBtn.dispatchEvent({
            type: 'keydown',
            key: 'ArrowLeft',
            preventDefault() {
                prevented += 1;
            }
        });
        assert.equal(prevented, 1);
        assert.equal(lastConditionBtn.getAttribute('aria-checked'), 'true');
        assert.equal(lastConditionBtn.getAttribute('tabindex'), '0');
        assert.equal(document.activeElement, lastConditionBtn);
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'relationship:any');

        lastConditionBtn.dispatchEvent({
            type: 'keydown',
            key: 'ArrowRight',
            preventDefault() {
                prevented += 1;
            }
        });
        assert.equal(prevented, 2);
        assert.equal(firstConditionBtn.getAttribute('aria-checked'), 'true');
        assert.equal(firstConditionBtn.getAttribute('tabindex'), '0');
        assert.equal(document.activeElement, firstConditionBtn);
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'relationship:exact-time');

        // Selecting uncertain-time renders .system-router__warning
        firstConditionBtn.dispatchEvent({
            type: 'keydown',
            key: 'ArrowRight',
            preventDefault() {
                prevented += 1;
            }
        });
        const uncertainWarningEl = mount.querySelector('.system-router__warning');
        assert.ok(
            uncertainWarningEl && uncertainWarningEl.textContent.includes('定盘'),
            'uncertain-time must render .system-router__warning'
        );
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'relationship:uncertain-time');

        // Home & End keys jump to first and last options
        const uncertainBtn = mount.querySelector('[data-router-condition="uncertain-time"]');
        uncertainBtn.dispatchEvent({ type: 'keydown', key: 'End', preventDefault() {} });
        assert.equal(lastConditionBtn.getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, lastConditionBtn);
        lastConditionBtn.dispatchEvent({ type: 'keydown', key: 'Home', preventDefault() {} });
        assert.equal(firstConditionBtn.getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, firstConditionBtn);

        // Restore two-people before health assertion
        twoPeopleBtn.click();

        // Click health domain -> strict YMYL UI (no main-site CTA, explicit disclaimer)
        const healthBtn = mount.querySelector('[data-router-domain="health"]');
        healthBtn.click();

        assert.equal(mount.querySelector('.system-router__cta'), null, 'health must NOT render main-site CTA');
        const allMainLinks = mount.querySelectorAll('a').filter((a) => a.href.includes('tianjiyao.com'));
        assert.equal(allMainLinks.length, 0, 'health UI must have zero tianjiyao.com links');

        const disclaimerEl = mount.querySelector('.system-router__disclaimer');
        assert.ok(disclaimerEl && disclaimerEl.textContent.includes('请优先就医'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'health:two-people');
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

// ============================================================================
// Phase 2 Task 2: Bazi Ten-Gods & 60 Jiazi Micro-Tools
// ============================================================================

const BAZI_MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/bazi-tools.js');
const DOCS_ROOT = path.resolve(__dirname, '../docs');

function loadBaziToolsModule() {
    delete require.cache[BAZI_MODULE_PATH];
    return require(BAZI_MODULE_PATH);
}

function createBaziMockDomEnv() {
    class BaziClassList {
        constructor() {
            this.set = new Set();
        }
        add(...names) {
            names.forEach((n) => this.set.add(n));
        }
        remove(...names) {
            names.forEach((n) => this.set.delete(n));
        }
        contains(name) {
            return this.set.has(name);
        }
    }

    class BaziElement {
        constructor(tagName, attrs = {}) {
            this.tagName = tagName.toUpperCase();
            this.children = [];
            this.parentNode = null;
            this.attributes = {};
            this.dataset = {};
            this.classList = new BaziClassList();
            this._listeners = new Map();
            this._textContent = '';
            this.id = '';
            this.hidden = false;
            this.type = '';
            this.disabled = false;
            this.selected = false;
            this._value = '';
            this.tabIndex = 0;

            Object.entries(attrs).forEach(([k, v]) => this.setAttribute(k, v));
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

        get href() {
            return this.attributes.href || '';
        }
        set href(val) {
            this.attributes.href = String(val ?? '');
        }

        get value() {
            if (this.tagName === 'SELECT' && !this._value) {
                const selectedOpt = this.children.find((c) => c.selected) || this.children[0];
                return selectedOpt ? selectedOpt.value : '';
            }
            return this._value;
        }
        set value(val) {
            this._value = String(val ?? '');
            if (this.tagName === 'SELECT') {
                this.children.forEach((c) => {
                    c.selected = c.value === this._value;
                });
            }
        }

        setAttribute(name, value) {
            const strVal = String(value ?? '');
            this.attributes[name] = strVal;
            if (name === 'id') this.id = strVal;
            else if (name === 'class') this.className = strVal;
            else if (name === 'type') this.type = strVal;
            else if (name === 'value') this.value = strVal;
            else if (name === 'hidden') this.hidden = true;
            else if (name.startsWith('data-')) {
                const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
                this.dataset[camel] = strVal;
            }
        }
        getAttribute(name) {
            return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
        }
        removeAttribute(name) {
            delete this.attributes[name];
            if (name === 'hidden') this.hidden = false;
        }

        appendChild(child) {
            if (child.parentNode) child.parentNode.removeChild(child);
            child.parentNode = this;
            this.children.push(child);
            return child;
        }
        removeChild(child) {
            const idx = this.children.indexOf(child);
            if (idx !== -1) {
                this.children.splice(idx, 1);
                child.parentNode = null;
            }
            return child;
        }
        replaceChildren(...nodes) {
            this.children.forEach((c) => {
                c.parentNode = null;
            });
            this.children = [];
            this._textContent = '';
            nodes.forEach((n) => this.appendChild(n));
        }

        addEventListener(type, fn) {
            if (!this._listeners.has(type)) this._listeners.set(type, []);
            this._listeners.get(type).push(fn);
        }
        dispatchEvent(event) {
            const ev = event || {};
            ev.target = ev.target || this;
            ev.currentTarget = this;
            if (!ev.preventDefault) ev.preventDefault = () => {};
            const list = this._listeners.get(ev.type) || [];
            list.forEach((fn) => fn.call(this, ev));
        }
        click() {
            this.dispatchEvent({ type: 'click' });
        }
        focus() {
            document.activeElement = this;
            this._focusCount = (this._focusCount || 0) + 1;
        }

        matches(selector) {
            return selector.split(',').some((part) => {
                const s = part.trim();
                if (!s) return false;
                if (s.startsWith('#')) return this.id === s.slice(1);
                if (s.startsWith('.')) return this.classList.contains(s.slice(1));
                const attrMatch = s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (attrMatch) {
                    const actual = this.getAttribute(attrMatch[1]);
                    if (attrMatch[2] !== undefined) return actual === attrMatch[2];
                    return actual !== null;
                }
                const tagAttrMatch = s.match(/^([a-zA-Z0-9]+)\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (tagAttrMatch) {
                    if (this.tagName !== tagAttrMatch[1].toUpperCase()) return false;
                    const actual = this.getAttribute(tagAttrMatch[2]);
                    if (tagAttrMatch[3] !== undefined) return actual === tagAttrMatch[3];
                    return actual !== null;
                }
                return this.tagName === s.toUpperCase();
            });
        }

        querySelectorAll(selector) {
            const out = [];
            const walk = (node) => {
                for (const child of node.children) {
                    if (child.matches(selector)) out.push(child);
                    walk(child);
                }
            };
            walk(this);
            return out;
        }
        querySelector(selector) {
            return this.querySelectorAll(selector)[0] || null;
        }
    }

    const body = new BaziElement('body');
    const tengodMount = new BaziElement('div', {
        class: 'bazi-tengod-widget trigram-calc-widget',
        'data-widget': 'bazi-tengod',
        'data-base-url': '/wiki/'
    });
    const jiaziMount = new BaziElement('div', {
        class: 'jiazi-lookup-widget trigram-calc-widget',
        'data-widget': 'jiazi-lookup',
        'data-base-url': '/wiki/'
    });
    const branchesMount = new BaziElement('div', {
        class: 'bazi-branches-widget trigram-calc-widget',
        'data-widget': 'bazi-branches',
        'data-base-url': '/wiki/'
    });
    body.appendChild(tengodMount);
    body.appendChild(jiaziMount);
    body.appendChild(branchesMount);

    const document = {
        readyState: 'complete',
        activeElement: null,
        body,
        createElement(tag) {
            return new BaziElement(tag);
        },
        querySelectorAll(sel) {
            return body.querySelectorAll(sel);
        },
        querySelector(sel) {
            return body.querySelector(sel);
        },
        addEventListener() {}
    };

    const decoratedCalls = [];
    const trackedEvents = [];
    const windowObj = {
        TianjiyaoWiki: {
            decorateLinks(root) {
                decoratedCalls.push(root);
            },
            trackEvent(name, params) {
                trackedEvents.push({ name, params });
            }
        }
    };

    return { tengodMount, jiaziMount, branchesMount, document, windowObj, decoratedCalls, trackedEvents };
}

test('calcTenGod handles all 10x10 stem pairs, classical edge cases, and invalid stems', () => {
    const { STEMS, calcTenGod } = loadBaziToolsModule();
    assert.deepEqual(STEMS, ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']);

    const VALID_RELATIONS = new Set(['同我', '我生', '我克', '克我', '生我']);
    const VALID_TENGODS = new Set([
        '比肩', '劫财', '食神', '伤官', '偏财',
        '正财', '七杀', '正官', '偏印', '正印'
    ]);

    for (const day of STEMS) {
        const seenTenGods = new Set();
        for (const target of STEMS) {
            const res = calcTenGod(day, target);
            assert.ok(res && typeof res === 'object', `${day}+${target} must return object`);
            assert.equal(res.dayStem, day);
            assert.equal(res.targetStem, target);
            assert.ok(['木', '火', '土', '金', '水'].includes(res.dayElement));
            assert.ok(['木', '火', '土', '金', '水'].includes(res.targetElement));
            assert.ok(VALID_RELATIONS.has(res.relation), `Invalid relation: ${res.relation}`);
            assert.equal(typeof res.polarityMatch, 'boolean');
            assert.ok(VALID_TENGODS.has(res.tenGod), `Invalid tenGod: ${res.tenGod}`);
            assert.equal(typeof res.alias, 'string');
            assert.ok(res.alias.length > 0);
            assert.equal(typeof res.theme, 'string');
            assert.ok(res.theme.length > 0);
            assert.equal(typeof res.caution, 'string');
            assert.ok(res.caution.includes('日主强弱') && res.caution.includes('用神'));
            seenTenGods.add(res.tenGod);
        }
        assert.equal(seenTenGods.size, 10, `Day stem ${day} must map bijectively to all 10 Ten-Gods`);
    }

    assert.equal(calcTenGod('甲', '甲').tenGod, '比肩');
    assert.equal(calcTenGod('甲', '甲').relation, '同我');
    assert.equal(calcTenGod('甲', '甲').polarityMatch, true);
    assert.ok(calcTenGod('甲', '甲').alias.includes('禄神帮身'));

    assert.equal(calcTenGod('甲', '乙').tenGod, '劫财');
    assert.equal(calcTenGod('甲', '乙').polarityMatch, false);

    assert.equal(calcTenGod('甲', '丙').tenGod, '食神');
    assert.equal(calcTenGod('甲', '丙').relation, '我生');

    assert.equal(calcTenGod('甲', '丁').tenGod, '伤官');
    assert.equal(calcTenGod('甲', '戊').tenGod, '偏财');
    assert.equal(calcTenGod('甲', '己').tenGod, '正财');

    assert.equal(calcTenGod('甲', '庚').tenGod, '七杀');
    assert.equal(calcTenGod('甲', '庚').relation, '克我');
    assert.equal(calcTenGod('甲', '庚').alias, '偏官');

    assert.equal(calcTenGod('甲', '辛').tenGod, '正官');
    assert.equal(calcTenGod('甲', '辛').polarityMatch, false);

    assert.equal(calcTenGod('甲', '壬').tenGod, '偏印');
    assert.equal(calcTenGod('甲', '壬').alias, '枭神');

    assert.equal(calcTenGod('甲', '癸').tenGod, '正印');
    assert.equal(calcTenGod('甲', '癸').relation, '生我');
    assert.equal(calcTenGod('甲', '癸').polarityMatch, false);

    // Yin day master verification
    assert.equal(calcTenGod('辛', '丙').tenGod, '正官');
    assert.equal(calcTenGod('辛', '丁').tenGod, '七杀');
    assert.equal(calcTenGod('癸', '戊').tenGod, '正官');
    assert.equal(calcTenGod('乙', '癸').tenGod, '偏印');

    // Invalid inputs
    for (const bad of [
        ['X', '甲'],
        ['甲', 'Y'],
        ['', '甲'],
        ['甲', ''],
        [null, '甲'],
        ['甲', undefined],
        ['子', '甲']
    ]) {
        assert.equal(calcTenGod(bad[0], bad[1]), null, `Invalid pair (${bad[0]}, ${bad[1]}) must return null`);
    }
});

test('60 Jiazi data matches docs/theory/sixty-jiazi.md 100% and lookupJiaziByYear handles boundaries & errors', () => {
    const { JIAZI_CYCLE, lookupJiaziByYear } = loadBaziToolsModule();

    // Parse authoritative table from docs/theory/sixty-jiazi.md
    const sixtyDoc = fs.readFileSync(path.join(DOCS_ROOT, 'theory', 'sixty-jiazi.md'), 'utf8');
    const rowRegex = /^\|\s*(\d{2})\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*[^|]+\|\s*([^|]+?)\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*[^|]+\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/gm;
    const docEntries = [];
    let match;
    while ((match = rowRegex.exec(sixtyDoc)) !== null) {
        docEntries.push({
            number: Number(match[1]),
            ganzhi: match[2].trim(),
            zodiac: match[3].trim(),
            nayin: match[4].trim(),
            xunShou: match[5].trim(),
            kongWang: match[6].replace(/、/g, '').trim()
        });
    }
    assert.equal(docEntries.length, 60, 'Expected 60 entries in sixty-jiazi.md table');
    assert.equal(JIAZI_CYCLE.length, 60, 'JIAZI_CYCLE must contain 60 entries');

    const seenGanzhi = new Set();
    for (let i = 0; i < 60; i += 1) {
        const actual = JIAZI_CYCLE[i];
        const expected = docEntries[i];
        assert.equal(actual.number, expected.number);
        assert.equal(actual.ganzhi, expected.ganzhi);
        assert.equal(actual.zodiac, expected.zodiac);
        assert.equal(actual.nayin, expected.nayin);
        assert.equal(actual.xunShou, expected.xunShou);
        assert.equal(actual.kongWang, expected.kongWang);
        seenGanzhi.add(actual.ganzhi);
    }
    assert.equal(seenGanzhi.size, 60);

    const y1984 = lookupJiaziByYear(1984);
    assert.deepEqual(
        {
            valid: y1984.valid,
            year: y1984.year,
            number: y1984.number,
            ganzhi: y1984.ganzhi,
            stem: y1984.stem,
            branch: y1984.branch,
            zodiac: y1984.zodiac,
            nayin: y1984.nayin,
            xunShou: y1984.xunShou,
            kongWang: y1984.kongWang,
            error: y1984.error
        },
        {
            valid: true,
            year: 1984,
            number: 1,
            ganzhi: '甲子',
            stem: '甲',
            branch: '子',
            zodiac: '鼠',
            nayin: '海中金',
            xunShou: '甲子旬',
            kongWang: '戌亥',
            error: null
        }
    );
    assert.ok(y1984.lichunNote.includes('立春'));

    const y2026 = lookupJiaziByYear(2026);
    assert.equal(y2026.valid, true);
    assert.equal(y2026.number, 43);
    assert.equal(y2026.ganzhi, '丙午');
    assert.equal(y2026.zodiac, '马');
    assert.equal(y2026.nayin, '天河水');
    assert.equal(y2026.xunShou, '甲辰旬');
    assert.equal(y2026.kongWang, '寅卯');
    assert.ok(y2026.lichunNote.includes('立春'));

    // Pre-1984 and boundary checks (including 砂中金 / 大溪水 / 砂中土 / 壁上土 / 石榴木)
    assert.equal(lookupJiaziByYear(1900).ganzhi, '庚子');
    assert.equal(lookupJiaziByYear(1900).nayin, '壁上土');
    assert.equal(lookupJiaziByYear(1954).ganzhi, '甲午');
    assert.equal(lookupJiaziByYear(1954).nayin, '砂中金');
    assert.equal(lookupJiaziByYear(1974).ganzhi, '甲寅');
    assert.equal(lookupJiaziByYear(1974).nayin, '大溪水');
    assert.equal(lookupJiaziByYear(1976).ganzhi, '丙辰');
    assert.equal(lookupJiaziByYear(1976).nayin, '砂中土');
    assert.equal(lookupJiaziByYear(2100).ganzhi, '庚申');
    assert.equal(lookupJiaziByYear(2100).nayin, '石榴木');
    assert.equal(lookupJiaziByYear('2024').ganzhi, '甲辰');

    // Out-of-range and invalid years
    for (const badYear of [1850, 1899, 2101, NaN, 'abc', '', null, undefined, 2024.5, false]) {
        const res = lookupJiaziByYear(badYear);
        assert.equal(res.valid, false, `Year ${String(badYear)} must be invalid`);
        assert.equal(typeof res.error, 'string');
        assert.ok(res.error.length > 0);
    }
});

test('lookupJiaziByStemBranch validates parity across all 120 pairs and unknown inputs', () => {
    const { STEMS, BRANCHES, JIAZI_CYCLE, lookupJiaziByStemBranch } = loadBaziToolsModule();

    let validCount = 0;
    let parityErrCount = 0;
    for (let sIdx = 0; sIdx < STEMS.length; sIdx += 1) {
        for (let bIdx = 0; bIdx < BRANCHES.length; bIdx += 1) {
            const res = lookupJiaziByStemBranch(STEMS[sIdx], BRANCHES[bIdx]);
            if (sIdx % 2 === bIdx % 2) {
                validCount += 1;
                assert.equal(res.valid, true);
                assert.equal(res.error, null);
                assert.equal(res.ganzhi, STEMS[sIdx] + BRANCHES[bIdx]);
                const entry = JIAZI_CYCLE[res.number - 1];
                assert.equal(entry.ganzhi, res.ganzhi);
                assert.equal(res.nayin, entry.nayin);
                assert.equal(res.zodiac, entry.zodiac);
                assert.equal(res.xunShou, entry.xunShou);
                assert.equal(res.kongWang, entry.kongWang);
                assert.ok(Array.isArray(res.yearsExample) && res.yearsExample.length >= 3);
                assert.ok(res.lichunNote.includes('立春'));
            } else {
                parityErrCount += 1;
                assert.equal(res.valid, false);
                assert.equal(res.error, '天干与地支阴阳必须同奇同偶');
            }
        }
    }
    assert.equal(validCount, 60);
    assert.equal(parityErrCount, 60);

    const invalidInput = lookupJiaziByStemBranch('', '子');
    assert.equal(invalidInput.valid, false);
    assert.equal(invalidInput.error, '请输入有效的天干与地支');
    assert.equal(lookupJiaziByStemBranch('甲', 'X').valid, false);
});

test('browser DOM init for bazi-tengod and jiazi-lookup enforces safe DOM, base-url, decorateLinks, trackEvent, and error states', () => {
    const src = fs.readFileSync(BAZI_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'bazi-tools.js must not use innerHTML');

    const { tengodMount, jiaziMount, document, windowObj, decoratedCalls, trackedEvents } = createBaziMockDomEnv();
    const prevDoc = global.document;
    const prevWin = global.window;

    global.document = document;
    global.window = windowObj;
    try {
        const exported = loadBaziToolsModule();
        assert.ok(windowObj.TianjiyaoBaziTools, 'window.TianjiyaoBaziTools must be registered');
        assert.equal(typeof windowObj.TianjiyaoBaziTools.calcTenGod, 'function');
        assert.equal(typeof windowObj.TianjiyaoBaziTools.lookupJiaziByYear, 'function');
        assert.equal(typeof windowObj.TianjiyaoBaziTools.lookupJiaziByStemBranch, 'function');

        // Both widgets initialized without firing interaction event on initial mount
        assert.equal(tengodMount.getAttribute('data-initialized'), 'true');
        assert.equal(jiaziMount.getAttribute('data-initialized'), 'true');
        assert.equal(trackedEvents.length, 0);
        assert.ok(decoratedCalls.length >= 2);

        // Guard prevents double-init
        const initialTengodChildren = tengodMount.children.slice();
        exported.initBaziTools();
        assert.deepEqual(tengodMount.children, initialTengodChildren);

        // Ten-God widget: roving tabindex, base-url, click & keyboard nav
        const dayBtns = tengodMount.querySelectorAll('[data-tengod-day]');
        const targetBtns = tengodMount.querySelectorAll('[data-tengod-target]');
        assert.equal(dayBtns.length, 10);
        assert.equal(targetBtns.length, 10);

        const tengodWikiLinks = tengodMount.querySelectorAll('.bazi-tengod__wiki-link');
        assert.ok(tengodWikiLinks.length >= 2);
        assert.ok(tengodWikiLinks.every((a) => a.href.startsWith('/wiki/')));
        const tengodMainLinks = tengodMount.querySelectorAll('.bazi-tengod__cta');
        assert.ok(tengodMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/bazi/shishen'));
        assert.ok(tengodMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/bazi/four-pillars-calculator'));

        const dayDingBtn = tengodMount.querySelector('[data-tengod-day="丁"]');
        const targetRenBtn = tengodMount.querySelector('[data-tengod-target="壬"]');
        dayDingBtn.click();
        targetRenBtn.click();
        assert.equal(dayDingBtn.getAttribute('aria-checked'), 'true');
        assert.equal(dayDingBtn.getAttribute('tabindex'), '0');
        assert.ok(tengodMount.querySelector('.bazi-tengod__god').textContent.includes('正官'));
        assert.equal(trackedEvents[trackedEvents.length - 1].name, 'wiki_widget_interact');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'bazi-tengod');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, '丁_壬');

        // Keyboard arrow navigation on target stems
        let prevented = 0;
        targetRenBtn.dispatchEvent({
            type: 'keydown',
            key: 'ArrowRight',
            preventDefault() {
                prevented += 1;
            }
        });
        assert.equal(prevented, 1);
        const targetGuiBtn = tengodMount.querySelector('[data-tengod-target="癸"]');
        assert.equal(targetGuiBtn.getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, targetGuiBtn);
        assert.ok(tengodMount.querySelector('.bazi-tengod__god').textContent.includes('七杀'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, '丁_癸');

        // Swap button reverses day and target stems
        const swapBtn = tengodMount.querySelector('[data-tengod-swap]');
        assert.ok(swapBtn);
        swapBtn.click();
        assert.equal(tengodMount.querySelector('[data-tengod-day="癸"]').getAttribute('aria-checked'), 'true');
        assert.equal(tengodMount.querySelector('[data-tengod-target="丁"]').getAttribute('aria-checked'), 'true');
        assert.ok(tengodMount.querySelector('.bazi-tengod__god').textContent.includes('偏财'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, '癸_丁');

        // Home & End navigation on target stems
        targetRenBtn.dispatchEvent({ type: 'keydown', key: 'Home', preventDefault() {} });
        assert.equal(tengodMount.querySelector('[data-tengod-target="甲"]').getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, tengodMount.querySelector('[data-tengod-target="甲"]'));
        tengodMount.querySelector('[data-tengod-target="甲"]').dispatchEvent({ type: 'keydown', key: 'End', preventDefault() {} });
        assert.equal(targetGuiBtn.getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, targetGuiBtn);

        // Jiazi Lookup widget: initial 2026 render, base-url, preset click, invalid year error, stem/branch parity error
        assert.ok(jiaziMount.querySelector('.jiazi-lookup__ganzhi').textContent.includes('丙午'));
        assert.ok(jiaziMount.querySelector('.jiazi-lookup__note').textContent.includes('立春'));
        const jiaziWikiLinks = jiaziMount.querySelectorAll('.jiazi-lookup__wiki-link');
        assert.ok(jiaziWikiLinks.length >= 2);
        assert.ok(jiaziWikiLinks.every((a) => a.href.startsWith('/wiki/')));
        const jiaziMainLinks = jiaziMount.querySelectorAll('.jiazi-lookup__cta');
        assert.ok(jiaziMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/bazi'));
        assert.ok(jiaziMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/bazi/four-pillars-calculator'));

        const preset1984 = jiaziMount.querySelector('[data-jiazi-preset="1984"]');
        assert.ok(preset1984);
        preset1984.click();
        assert.ok(jiaziMount.querySelector('.jiazi-lookup__ganzhi').textContent.includes('甲子'));
        assert.ok(jiaziMount.querySelector('.jiazi-lookup__result').textContent.includes('海中金'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'jiazi-lookup');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'year:1984');

        // Partial year typing ("19") must not insert role="alert" on input; commit events must emit role="alert"
        const yearInput = jiaziMount.querySelector('[data-jiazi-year]');
        const yearSubmitBtn = jiaziMount.querySelector('[data-jiazi-year-submit]');
        yearInput.value = '19';
        yearInput.dispatchEvent({ type: 'input' });
        assert.equal(jiaziMount.querySelector('[role="alert"]'), null, 'Partial year input "19" must not emit role="alert"');

        yearInput.value = '19';
        yearInput.dispatchEvent({ type: 'change' });
        const partialChangeErr = jiaziMount.querySelector('[role="alert"]');
        assert.ok(partialChangeErr && partialChangeErr.getAttribute('role') === 'alert');

        yearInput.value = '19';
        yearInput.dispatchEvent({ type: 'input' });
        assert.equal(jiaziMount.querySelector('[role="alert"]'), null);
        yearInput.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {} });
        const partialEnterErr = jiaziMount.querySelector('[role="alert"]');
        assert.ok(partialEnterErr && partialEnterErr.getAttribute('role') === 'alert');

        yearInput.value = '19';
        yearInput.dispatchEvent({ type: 'input' });
        assert.equal(jiaziMount.querySelector('[role="alert"]'), null);
        yearSubmitBtn.click();
        const partialSubmitErr = jiaziMount.querySelector('[role="alert"]');
        assert.ok(partialSubmitErr && partialSubmitErr.getAttribute('role') === 'alert');

        // Out-of-range year error
        yearInput.value = '1850';
        yearInput.dispatchEvent({ type: 'change' });
        const yearErr = jiaziMount.querySelector('.jiazi-lookup__error');
        assert.ok(yearErr && yearErr.getAttribute('role') === 'alert');
        assert.ok(yearErr.textContent.includes('1900'));

        // Stem + branch parity error
        const stemSelect = jiaziMount.querySelector('[data-jiazi-stem]');
        const branchSelect = jiaziMount.querySelector('[data-jiazi-branch]');
        stemSelect.value = '甲';
        branchSelect.value = '丑';
        branchSelect.dispatchEvent({ type: 'change' });
        const parityErr = jiaziMount.querySelector('.jiazi-lookup__error');
        assert.ok(parityErr && parityErr.textContent.includes('天干与地支阴阳必须同奇同偶'));

        // Valid stem + branch lookup
        stemSelect.value = '甲';
        branchSelect.value = '子';
        branchSelect.dispatchEvent({ type: 'change' });
        assert.equal(jiaziMount.querySelector('.jiazi-lookup__error'), null);
        assert.ok(jiaziMount.querySelector('.jiazi-lookup__ganzhi').textContent.includes('甲子'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'stembranch:甲子');
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('bazi-tengod and jiazi-lookup Jekyll partials satisfy Kramdown safety and are embedded in all 4 docs', () => {
    const partials = [
        { file: 'widgets/bazi-tengod.html', widget: 'bazi-tengod' },
        { file: 'widgets/jiazi-lookup.html', widget: 'jiazi-lookup' }
    ];

    for (const p of partials) {
        const fullPath = path.join(DOCS_ROOT, '_includes', p.file);
        assert.ok(fs.existsSync(fullPath), `Missing partial: ${fullPath}`);
        const raw = fs.readFileSync(fullPath, 'utf8');
        assert.ok(raw.includes(`data-widget="${p.widget}"`), `${p.file} missing data-widget="${p.widget}"`);
        assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'), `${p.file} missing data-base-url`);
        assert.ok(raw.includes('/assets/js/bazi-tools.js'), `${p.file} must load bazi-tools.js`);
        assert.equal(
            (raw.match(/\{%/g) || []).length,
            (raw.match(/%\}/g) || []).length,
            `${p.file} has unbalanced Liquid {% %}`
        );
        assert.equal(
            (raw.match(/\{\{/g) || []).length,
            (raw.match(/\}\}/g) || []).length,
            `${p.file} has unbalanced Liquid {{ }}`
        );

        const lines = raw.split(/\r?\n/);
        let divDepth = 0;
        for (let i = 0; i < lines.length; i += 1) {
            const line = lines[i];
            const opens = (line.match(/<div\b/g) || []).length;
            const closes = (line.match(/<\/div>/g) || []).length;
            assert.equal(/^ {3,}/.test(line), false, `${p.file} line ${i + 1} must use at most 2 spaces indent`);
            if (divDepth > 0) {
                assert.notEqual(line.trim(), '', `${p.file} line ${i + 1} must not have blank lines inside div`);
            }
            divDepth = Math.max(0, divDepth + opens - closes);
        }
    }

    const embeds = [
        ['bazi/ten-gods.md', '{% include widgets/bazi-tengod.html %}'],
        ['theory/heavenly-stems.md', '{% include widgets/bazi-tengod.html %}'],
        ['theory/sixty-jiazi.md', '{% include widgets/jiazi-lookup.html %}'],
        ['theory/earthly-branches.md', '{% include widgets/jiazi-lookup.html %}']
    ];
    for (const [relDoc, includeTag] of embeds) {
        const docContent = fs.readFileSync(path.join(DOCS_ROOT, relDoc), 'utf8');
        assert.ok(docContent.includes(includeTag), `${relDoc} must embed ${includeTag}`);
    }
});

// ============================================================================
// Phase 2 Task 3: Ziwei 12-Palace Sanfang-Sizheng Grid & 4-Transformations Lookup
// ============================================================================

const ZIWEI_MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/ziwei-tools.js');

function loadZiweiToolsModule() {
    delete require.cache[ZIWEI_MODULE_PATH];
    return require(ZIWEI_MODULE_PATH);
}

function createZiweiMockDomEnv() {
    class ZiweiClassList {
        constructor() {
            this.set = new Set();
        }
        add(...names) {
            names.forEach((n) => this.set.add(n));
        }
        remove(...names) {
            names.forEach((n) => this.set.delete(n));
        }
        contains(name) {
            return this.set.has(name);
        }
    }

    class ZiweiElement {
        constructor(tagName, attrs = {}) {
            this.tagName = tagName.toUpperCase();
            this.children = [];
            this.parentNode = null;
            this.attributes = {};
            this.dataset = {};
            this.classList = new ZiweiClassList();
            this._listeners = new Map();
            this._textContent = '';
            this.id = '';
            this.hidden = false;
            this.type = '';
            this.value = '';
            this.tabIndex = 0;

            Object.entries(attrs).forEach(([k, v]) => this.setAttribute(k, v));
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

        get href() {
            return this.attributes.href || '';
        }
        set href(val) {
            this.attributes.href = String(val ?? '');
        }

        setAttribute(name, value) {
            const strVal = String(value ?? '');
            this.attributes[name] = strVal;
            if (name === 'id') this.id = strVal;
            else if (name === 'class') this.className = strVal;
            else if (name === 'type') this.type = strVal;
            else if (name === 'value') this.value = strVal;
            else if (name === 'hidden') this.hidden = true;
            else if (name.startsWith('data-')) {
                const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
                this.dataset[camel] = strVal;
            }
        }
        getAttribute(name) {
            return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
        }
        removeAttribute(name) {
            delete this.attributes[name];
            if (name === 'hidden') this.hidden = false;
        }

        appendChild(child) {
            if (child.parentNode) child.parentNode.removeChild(child);
            child.parentNode = this;
            this.children.push(child);
            return child;
        }
        removeChild(child) {
            const idx = this.children.indexOf(child);
            if (idx !== -1) {
                this.children.splice(idx, 1);
                child.parentNode = null;
            }
            return child;
        }
        replaceChildren(...nodes) {
            this.children.forEach((c) => {
                c.parentNode = null;
            });
            this.children = [];
            this._textContent = '';
            nodes.forEach((n) => this.appendChild(n));
        }

        addEventListener(type, fn) {
            if (!this._listeners.has(type)) this._listeners.set(type, []);
            this._listeners.get(type).push(fn);
        }
        dispatchEvent(event) {
            const ev = event || {};
            ev.target = ev.target || this;
            ev.currentTarget = this;
            if (!ev.preventDefault) ev.preventDefault = () => {};
            const list = this._listeners.get(ev.type) || [];
            list.forEach((fn) => fn.call(this, ev));
        }
        click() {
            this.dispatchEvent({ type: 'click' });
        }
        focus() {
            document.activeElement = this;
            this._focusCount = (this._focusCount || 0) + 1;
        }

        matches(selector) {
            return selector.split(',').some((part) => {
                const s = part.trim();
                if (!s) return false;
                if (s.startsWith('#')) return this.id === s.slice(1);
                if (s.startsWith('.')) return this.classList.contains(s.slice(1));
                const attrMatch = s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (attrMatch) {
                    const actual = this.getAttribute(attrMatch[1]);
                    if (attrMatch[2] !== undefined) return actual === attrMatch[2];
                    return actual !== null;
                }
                const tagAttrMatch = s.match(/^([a-zA-Z0-9]+)\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (tagAttrMatch) {
                    if (this.tagName !== tagAttrMatch[1].toUpperCase()) return false;
                    const actual = this.getAttribute(tagAttrMatch[2]);
                    if (tagAttrMatch[3] !== undefined) return actual === tagAttrMatch[3];
                    return actual !== null;
                }
                return this.tagName === s.toUpperCase();
            });
        }

        querySelectorAll(selector) {
            const out = [];
            const walk = (node) => {
                for (const child of node.children) {
                    if (child.matches(selector)) out.push(child);
                    walk(child);
                }
            };
            walk(this);
            return out;
        }
        querySelector(selector) {
            return this.querySelectorAll(selector)[0] || null;
        }
    }

    const body = new ZiweiElement('body');
    const palacesMount = new ZiweiElement('div', {
        class: 'ziwei-palaces-widget trigram-calc-widget',
        'data-widget': 'ziwei-palaces',
        'data-base-url': '/wiki/'
    });
    const sihuaMount = new ZiweiElement('div', {
        class: 'ziwei-sihua-widget trigram-calc-widget',
        'data-widget': 'ziwei-sihua',
        'data-base-url': '/wiki/'
    });
    const starsMount = new ZiweiElement('div', {
        class: 'ziwei-stars-widget trigram-calc-widget',
        'data-widget': 'ziwei-stars',
        'data-base-url': '/wiki/'
    });
    body.appendChild(palacesMount);
    body.appendChild(sihuaMount);
    body.appendChild(starsMount);

    const document = {
        readyState: 'complete',
        activeElement: null,
        body,
        createElement(tag) {
            return new ZiweiElement(tag);
        },
        querySelectorAll(sel) {
            return body.querySelectorAll(sel);
        },
        querySelector(sel) {
            return body.querySelector(sel);
        },
        addEventListener() {}
    };

    const decoratedCalls = [];
    const trackedEvents = [];
    const windowObj = {
        TianjiyaoWiki: {
            decorateLinks(root) {
                decoratedCalls.push(root);
            },
            trackEvent(name, params) {
                trackedEvents.push({ name, params });
            }
        }
    };

    return { palacesMount, sihuaMount, starsMount, document, windowObj, decoratedCalls, trackedEvents };
}

test('getSanfangSizheng computes canonical 12-palace ring, invariants for 0..11, and rejects invalid inputs', () => {
    const { PALACES, getSanfangSizheng } = loadZiweiToolsModule();

    assert.deepEqual(PALACES, [
        '命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄',
        '迁移', '交友', '官禄', '田宅', '福德', '父母'
    ]);

    const ming = getSanfangSizheng(0);
    assert.equal(ming.index, 0);
    assert.equal(ming.name, '命宫');
    assert.equal(ming.oppositeIndex, 6);
    assert.equal(ming.oppositeName, '迁移');
    assert.deepEqual(ming.triadIndices, [4, 8]);
    assert.deepEqual(ming.triadNames, ['财帛', '官禄']);
    assert.equal(typeof ming.summary, 'string');
    assert.ok(ming.summary.length > 0);
    assert.equal(typeof ming.misjudgment, 'string');
    assert.ok(ming.misjudgment.length > 0);

    const caibo = getSanfangSizheng(4);
    assert.equal(caibo.index, 4);
    assert.equal(caibo.name, '财帛');
    assert.equal(caibo.oppositeIndex, 10);
    assert.equal(caibo.oppositeName, '福德');
    assert.deepEqual(caibo.triadIndices, [0, 8]);
    assert.deepEqual(caibo.triadNames, ['命宫', '官禄']);
    assert.ok(caibo.summary.length > 0);
    assert.ok(caibo.misjudgment.length > 0);

    for (let i = 0; i < 12; i += 1) {
        const info = getSanfangSizheng(i);
        assert.ok(info && typeof info === 'object', `Palace ${i} must return object`);
        assert.equal(info.index, i);
        assert.equal(info.name, PALACES[i]);
        assert.equal(info.oppositeIndex, (i + 6) % 12);
        assert.equal(info.oppositeName, PALACES[(i + 6) % 12]);
        const expectedTriadSorted = [(i + 4) % 12, (i + 8) % 12].sort((a, b) => a - b);
        assert.deepEqual(info.triadIndices, expectedTriadSorted);
        assert.deepEqual(info.triadNames, expectedTriadSorted.map((idx) => PALACES[idx]));
        assert.equal(typeof info.summary, 'string');
        assert.ok(info.summary.trim().length > 10);
        assert.equal(typeof info.misjudgment, 'string');
        assert.ok(info.misjudgment.trim().length > 10);
    }

    for (const bad of [-1, 12, NaN, 1.5, 'abc', '', null, undefined, false]) {
        assert.equal(getSanfangSizheng(bad), null, `Invalid index ${String(bad)} must return null`);
    }
});

test('getSihuaByStem matches docs/ziwei/four-transformations.md verbatim and provides schoolNote on variants', () => {
    const { getSihuaByStem } = loadZiweiToolsModule();

    const docRaw = fs.readFileSync(path.join(DOCS_ROOT, 'ziwei', 'four-transformations.md'), 'utf8');
    const rowRegex = /^\|\s*\*\*([甲乙丙丁戊己庚辛壬癸])\*\*\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*([^|\s]+)\s*\|/gm;
    const docRows = [];
    let match;
    while ((match = rowRegex.exec(docRaw)) !== null) {
        docRows.push({
            stem: match[1].trim(),
            lu: match[2].trim(),
            quan: match[3].trim(),
            ke: match[4].trim(),
            ji: match[5].trim(),
            mnemonic: match[6].trim()
        });
    }
    assert.equal(docRows.length, 10, 'Expected 10 Sihua rows in docs/ziwei/four-transformations.md');

    for (const expected of docRows) {
        const actual = getSihuaByStem(expected.stem);
        assert.ok(actual && typeof actual === 'object', `Stem ${expected.stem} must return object`);
        assert.equal(actual.stem, expected.stem);
        assert.equal(actual.lu, expected.lu);
        assert.equal(actual.quan, expected.quan);
        assert.equal(actual.ke, expected.ke);
        assert.equal(actual.ji, expected.ji);
        assert.equal(actual.mnemonic, expected.mnemonic);
        assert.equal(typeof actual.schoolNote, 'string');
    }

    for (const variantStem of ['戊', '庚', '壬', '癸']) {
        const info = getSihuaByStem(variantStem);
        assert.ok(info.schoolNote && info.schoolNote.trim().length > 10, `Variant stem ${variantStem} must have non-empty schoolNote`);
    }
    assert.ok(getSihuaByStem('戊').schoolNote.includes('右弼') && getSihuaByStem('戊').schoolNote.includes('太阳'));
    assert.ok(getSihuaByStem('庚').schoolNote.includes('天同') && getSihuaByStem('庚').schoolNote.includes('天相'));

    for (const bad of ['X', '', null, undefined, '子', 1]) {
        assert.equal(getSihuaByStem(bad), null, `Invalid stem ${String(bad)} must return null`);
    }
});

test('browser DOM init for ziwei-palaces and ziwei-sihua enforces safe DOM, ring highlights, base-url, decorateLinks, and trackEvent', () => {
    const src = fs.readFileSync(ZIWEI_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'ziwei-tools.js must not use innerHTML');

    const { palacesMount, sihuaMount, document, windowObj, decoratedCalls, trackedEvents } = createZiweiMockDomEnv();
    const prevDoc = global.document;
    const prevWin = global.window;

    global.document = document;
    global.window = windowObj;
    try {
        const exported = loadZiweiToolsModule();
        assert.ok(windowObj.TianjiyaoZiweiTools, 'window.TianjiyaoZiweiTools must be registered');
        assert.equal(typeof windowObj.TianjiyaoZiweiTools.getSanfangSizheng, 'function');
        assert.equal(typeof windowObj.TianjiyaoZiweiTools.getSihuaByStem, 'function');

        // Initialized without firing interaction event on mount
        assert.equal(palacesMount.getAttribute('data-initialized'), 'true');
        assert.equal(sihuaMount.getAttribute('data-initialized'), 'true');
        assert.equal(trackedEvents.length, 0);
        assert.ok(decoratedCalls.length >= 2);

        // Guard prevents double-init
        const initialPalaceChildren = palacesMount.children.slice();
        exported.initZiweiTools();
        assert.deepEqual(palacesMount.children, initialPalaceChildren);

        // Ziwei Palaces widget: 12 cells in ring + initial 0 (命宫) highlights
        const palaceCells = palacesMount.querySelectorAll('[data-ziwei-palace]');
        assert.equal(palaceCells.length, 12);

        const cell0 = palacesMount.querySelector('[data-ziwei-palace="0"]');
        const cell6 = palacesMount.querySelector('[data-ziwei-palace="6"]');
        const cell4 = palacesMount.querySelector('[data-ziwei-palace="4"]');
        const cell8 = palacesMount.querySelector('[data-ziwei-palace="8"]');
        const cell1 = palacesMount.querySelector('[data-ziwei-palace="1"]');

        assert.equal(cell0.classList.contains('is-self'), true);
        assert.equal(cell0.getAttribute('aria-checked'), 'true');
        assert.equal(cell0.getAttribute('tabindex'), '0');
        assert.ok(cell0.textContent.includes('本宫'));
        assert.equal(cell6.classList.contains('is-opposite'), true);
        assert.ok(cell6.textContent.includes('对宫'));
        assert.equal(cell4.classList.contains('is-triad'), true);
        assert.equal(cell8.classList.contains('is-triad'), true);
        assert.ok(cell4.textContent.includes('三合'));
        assert.equal(cell1.classList.contains('is-self') || cell1.classList.contains('is-opposite') || cell1.classList.contains('is-triad'), false);

        const centerPanel = palacesMount.querySelector('.ziwei-palace-grid__center');
        assert.ok(centerPanel);
        assert.ok(decoratedCalls.includes(centerPanel), 'decorateLinks must receive palace detail panel');
        assert.ok(centerPanel.textContent.includes('命宫'));
        assert.ok(centerPanel.textContent.includes('迁移'));

        const palaceWikiLinks = palacesMount.querySelectorAll('.ziwei-palaces__wiki-link');
        assert.ok(palaceWikiLinks.length >= 2);
        assert.ok(palaceWikiLinks.every((a) => a.href.startsWith('/wiki/')));
        const palaceMainLinks = palacesMount.querySelectorAll('.ziwei-palaces__cta');
        assert.ok(palaceMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/ziwei'));
        assert.ok(palaceMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/ziwei/guide'));

        // Click 财帛 (4) -> self=4, opposite=10 (福德), triad=[0, 8]
        cell4.click();
        const cell10 = palacesMount.querySelector('[data-ziwei-palace="10"]');
        assert.equal(cell4.classList.contains('is-self'), true);
        assert.equal(cell4.getAttribute('aria-checked'), 'true');
        assert.equal(cell0.classList.contains('is-self'), false);
        assert.equal(cell0.classList.contains('is-triad'), true);
        assert.equal(cell6.classList.contains('is-opposite'), false);
        assert.equal(cell10.classList.contains('is-opposite'), true);
        assert.equal(cell8.classList.contains('is-triad'), true);
        assert.ok(centerPanel.textContent.includes('财帛'));
        assert.ok(centerPanel.textContent.includes('福德'));
        assert.equal(trackedEvents[trackedEvents.length - 1].name, 'wiki_widget_interact');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'ziwei-palaces');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'palace:财帛');

        // Keyboard navigation on palace cells
        let palacePrevented = 0;
        cell4.dispatchEvent({
            type: 'keydown',
            key: 'ArrowRight',
            preventDefault() {
                palacePrevented += 1;
            }
        });
        assert.equal(palacePrevented, 1);
        const cell5 = palacesMount.querySelector('[data-ziwei-palace="5"]');
        assert.equal(cell5.classList.contains('is-self'), true);
        assert.equal(document.activeElement, cell5);
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'palace:疾厄');

        cell5.dispatchEvent({ type: 'keydown', key: 'End', preventDefault() {} });
        const cell11 = palacesMount.querySelector('[data-ziwei-palace="11"]');
        assert.equal(cell11.classList.contains('is-self'), true);
        assert.equal(document.activeElement, cell11);

        cell11.dispatchEvent({ type: 'keydown', key: 'Home', preventDefault() {} });
        assert.equal(cell0.classList.contains('is-self'), true);
        assert.equal(document.activeElement, cell0);

        // Ziwei Sihua widget: 10 stems, cards, schoolNote, links, click & keyboard nav
        const stemBtns = sihuaMount.querySelectorAll('[data-ziwei-sihua-stem]');
        assert.equal(stemBtns.length, 10);

        const sihuaResult = sihuaMount.querySelector('.ziwei-sihua__result');
        assert.ok(sihuaResult);
        assert.ok(decoratedCalls.includes(sihuaResult), 'decorateLinks must receive sihuaResult');
        assert.ok(sihuaResult.textContent.includes('甲廉破武阳'));
        assert.ok(sihuaResult.textContent.includes('廉贞'));

        const sihuaWikiLinks = sihuaMount.querySelectorAll('.ziwei-sihua__wiki-link');
        assert.ok(sihuaWikiLinks.length >= 2);
        assert.ok(sihuaWikiLinks.every((a) => a.href.startsWith('/wiki/')));
        const sihuaMainLinks = sihuaMount.querySelectorAll('.ziwei-sihua__cta');
        assert.ok(sihuaMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/ziwei/sihua'));
        assert.ok(sihuaMainLinks.some((a) => a.href === 'https://tianjiyao.com/zh/ziwei'));

        const stemGengBtn = sihuaMount.querySelector('[data-ziwei-sihua-stem="庚"]');
        stemGengBtn.click();
        assert.equal(stemGengBtn.getAttribute('aria-checked'), 'true');
        assert.ok(sihuaResult.textContent.includes('庚阳武阴同'));
        assert.ok(sihuaResult.textContent.includes('天同'));
        assert.ok(sihuaResult.textContent.includes('天相'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'ziwei-sihua');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'stem:庚');

        stemGengBtn.dispatchEvent({ type: 'keydown', key: 'ArrowRight', preventDefault() {} });
        const stemXinBtn = sihuaMount.querySelector('[data-ziwei-sihua-stem="辛"]');
        assert.equal(stemXinBtn.getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, stemXinBtn);
        assert.ok(sihuaResult.textContent.includes('辛巨阳曲昌'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'stem:辛');
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('ziwei-palaces and ziwei-sihua Jekyll partials satisfy Kramdown safety and are embedded in all 3 Ziwei docs', () => {
    const partials = [
        { file: 'widgets/ziwei-palaces.html', widget: 'ziwei-palaces' },
        { file: 'widgets/ziwei-sihua.html', widget: 'ziwei-sihua' }
    ];

    for (const p of partials) {
        const fullPath = path.join(DOCS_ROOT, '_includes', p.file);
        assert.ok(fs.existsSync(fullPath), `Missing partial: ${fullPath}`);
        const raw = fs.readFileSync(fullPath, 'utf8');
        assert.ok(raw.includes(`data-widget="${p.widget}"`), `${p.file} missing data-widget="${p.widget}"`);
        assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'), `${p.file} missing data-base-url`);
        assert.ok(raw.includes('/assets/js/ziwei-tools.js'), `${p.file} must load ziwei-tools.js`);
        assert.equal(
            (raw.match(/\{%/g) || []).length,
            (raw.match(/%\}/g) || []).length,
            `${p.file} has unbalanced Liquid {% %}`
        );
        assert.equal(
            (raw.match(/\{\{/g) || []).length,
            (raw.match(/\}\}/g) || []).length,
            `${p.file} has unbalanced Liquid {{ }}`
        );

        const lines = raw.split(/\r?\n/);
        let divDepth = 0;
        for (let i = 0; i < lines.length; i += 1) {
            const line = lines[i];
            const opens = (line.match(/<div\b/g) || []).length;
            const closes = (line.match(/<\/div>/g) || []).length;
            assert.equal(/^ {3,}/.test(line), false, `${p.file} line ${i + 1} must use at most 2 spaces indent`);
            if (divDepth > 0) {
                assert.notEqual(line.trim(), '', `${p.file} line ${i + 1} must not have blank lines inside div`);
            }
            divDepth = Math.max(0, divDepth + opens - closes);
        }
    }

    const embeds = [
        ['ziwei/palaces.md', '{% include widgets/ziwei-palaces.html %}'],
        ['ziwei/sanfang-sizheng.md', '{% include widgets/ziwei-palaces.html %}'],
        ['ziwei/four-transformations.md', '{% include widgets/ziwei-sihua.html %}']
    ];
    for (const [relDoc, includeTag] of embeds) {
        const docContent = fs.readFileSync(path.join(DOCS_ROOT, relDoc), 'utf8');
        assert.ok(docContent.includes(includeTag), `${relDoc} must embed ${includeTag}`);
    }
});

// ============================================================================
// New Widgets: Bazi Branch Relations (bazi-branches) & Ziwei Stars (ziwei-stars)
// ============================================================================

test('analyzeBranchRelations matches docs/theory/earthly-branches.md hidden stems and detects all classical relations', () => {
    const { analyzeBranchRelations, BRANCHES } = loadBaziToolsModule();

    // Verify all 12 branches hidden stems match docs/theory/earthly-branches.md table verbatim
    const branchDoc = fs.readFileSync(path.join(DOCS_ROOT, 'theory', 'earthly-branches.md'), 'utf8');
    const rowRe = /^\|\s*\*\*([子丑寅卯辰巳午未申酉戌亥])\*\*\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*(?:无|\*\*([^*]+)\*\*)\s*\|\s*(?:无|\*\*([^*]+)\*\*)\s*\|/gm;
    const docHiddenMap = new Map();
    let rowMatch;
    while ((rowMatch = rowRe.exec(branchDoc)) !== null) {
        const expectedStems = [rowMatch[2].trim()];
        if (rowMatch[3]) expectedStems.push(rowMatch[3].trim());
        if (rowMatch[4]) expectedStems.push(rowMatch[4].trim());
        docHiddenMap.set(rowMatch[1], expectedStems);
    }
    assert.equal(docHiddenMap.size, 12, 'Expected 12 hidden-stem rows in earthly-branches.md');

    for (let i = 0; i < BRANCHES.length; i += 2) {
        const pair = [BRANCHES[i], BRANCHES[i + 1]];
        const res = analyzeBranchRelations(pair);
        assert.equal(res.ok, true);
        assert.equal(res.error, null);
        for (const detail of res.branchDetails) {
            const actualList = detail.hiddenStems.map((h) => h.stem + h.element);
            assert.deepEqual(actualList, docHiddenMap.get(detail.branch), `Hidden stems mismatch for ${detail.branch}`);
            assert.equal(detail.mainQi, docHiddenMap.get(detail.branch)[0]);
        }
    }

    // All 6 Liuhe + transformation elements
    const expectedLiuhe = [
        ['子', '丑', '土'],
        ['寅', '亥', '木'],
        ['卯', '戌', '火'],
        ['辰', '酉', '金'],
        ['巳', '申', '水'],
        ['午', '未', '土']
    ];
    for (const [b1, b2, elem] of expectedLiuhe) {
        const res = analyzeBranchRelations([b1, b2]);
        assert.equal(res.ok, true);
        assert.equal(res.relations.liuhe.length, 1, `Expected 1 liuhe for ${b1}${b2}`);
        assert.equal(res.relations.liuhe[0].element, elem);
    }

    // All 4 Sanhe complete (and suppress partials)
    const expectedSanhe = [
        ['申子辰', '水'],
        ['寅午戌', '火'],
        ['亥卯未', '木'],
        ['巳酉丑', '金']
    ];
    for (const [str, elem] of expectedSanhe) {
        const res = analyzeBranchRelations(str);
        assert.equal(res.ok, true);
        assert.equal(res.relations.sanheComplete.length, 1, `Expected complete sanhe for ${str}`);
        assert.equal(res.relations.sanheComplete[0].element, elem);
        assert.equal(res.relations.sanhePartial.length, 0, `Complete sanhe ${str} must not duplicate partials`);
    }

    // All 12 Sanhe partials (生半合 / 墓半合 / 拱合)
    const expectedPartials = [
        ['申子', '水', '半合'],
        ['子辰', '水', '半合'],
        ['申辰', '水', '拱合'],
        ['寅午', '火', '半合'],
        ['午戌', '火', '半合'],
        ['寅戌', '火', '拱合'],
        ['亥卯', '木', '半合'],
        ['卯未', '木', '半合'],
        ['亥未', '木', '拱合'],
        ['巳酉', '金', '半合'],
        ['酉丑', '金', '半合'],
        ['巳丑', '金', '拱合']
    ];
    for (const [pair, elem, kind] of expectedPartials) {
        const res = analyzeBranchRelations(pair);
        assert.equal(res.ok, true);
        assert.equal(res.relations.sanheComplete.length, 0);
        assert.equal(res.relations.sanhePartial.length, 1, `Expected 1 partial for ${pair}`);
        assert.equal(res.relations.sanhePartial[0].element, elem);
        assert.equal(res.relations.sanhePartial[0].kind, kind);
    }

    // All 4 Sanhui complete
    const expectedSanhui = [
        ['寅卯辰', '木', '东方'],
        ['巳午未', '火', '南方'],
        ['申酉戌', '金', '西方'],
        ['亥子丑', '水', '北方']
    ];
    for (const [str, elem, dir] of expectedSanhui) {
        const res = analyzeBranchRelations(str);
        assert.equal(res.ok, true);
        assert.equal(res.relations.sanhui.length, 1);
        assert.equal(res.relations.sanhui[0].element, elem);
        assert.equal(res.relations.sanhui[0].direction, dir);
    }

    // All 6 Liuchong
    for (const pair of ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥']) {
        const res = analyzeBranchRelations(pair);
        assert.equal(res.ok, true);
        assert.equal(res.relations.liuchong.length, 1, `Expected liuchong for ${pair}`);
    }

    // All 6 Liuhai
    for (const pair of ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌']) {
        const res = analyzeBranchRelations(pair);
        assert.equal(res.ok, true);
        assert.equal(res.relations.hai.length, 1, `Expected liuhai for ${pair}`);
    }

    // All 4 Xing categories: 无礼, 无恩 (complete & partial), 恃势 (complete & partial), 自刑
    const wuli = analyzeBranchRelations('子卯');
    assert.equal(wuli.relations.xing[0].category, '无礼之刑');

    const wuenFull = analyzeBranchRelations('寅巳申');
    assert.equal(wuenFull.relations.xing.length, 1);
    assert.equal(wuenFull.relations.xing[0].category, '无恩之刑');
    assert.equal(wuenFull.relations.xing[0].isComplete, true);

    const wuenPart = analyzeBranchRelations('寅巳');
    assert.equal(wuenPart.relations.xing[0].category, '无恩之刑');
    assert.equal(wuenPart.relations.xing[0].isComplete, false);

    const shishiFull = analyzeBranchRelations('丑戌未');
    assert.equal(shishiFull.relations.xing.length, 1);
    assert.equal(shishiFull.relations.xing[0].category, '恃势之刑');
    assert.equal(shishiFull.relations.xing[0].isComplete, true);

    for (const selfPair of ['辰辰', '午午', '酉酉', '亥亥', '辰辰辰']) {
        const selfRes = analyzeBranchRelations(selfPair);
        assert.equal(selfRes.ok, true);
        assert.equal(selfRes.relations.xing.length, 1, `Expected 1 self-xing for ${selfPair}`);
        assert.equal(selfRes.relations.xing[0].category, '自刑');
    }

    // Complex 4-branch presets & calm pair & delimiter parsing
    const fourBirth = analyzeBranchRelations('寅申巳亥');
    assert.equal(fourBirth.ok, true);
    assert.equal(fourBirth.relations.liuhe.length, 2);
    assert.equal(fourBirth.relations.liuchong.length, 2);
    assert.equal(fourBirth.relations.hai.length, 2);
    assert.equal(fourBirth.relations.xing.length, 1);
    assert.ok(fourBirth.advice.items.length >= 3);

    const fourCardinals = analyzeBranchRelations('子午卯酉');
    assert.equal(fourCardinals.ok, true);
    assert.equal(fourCardinals.relations.liuchong.length, 2);
    assert.equal(fourCardinals.relations.xing[0].category, '无礼之刑');

    const fourTombs = analyzeBranchRelations('辰戌丑未');
    assert.equal(fourTombs.ok, true);
    assert.equal(fourTombs.relations.liuchong.length, 2);
    assert.equal(fourTombs.relations.xing[0].category, '恃势之刑');

    const delimited = analyzeBranchRelations('寅, 午、戌');
    assert.equal(delimited.ok, true);
    assert.deepEqual(delimited.branches, ['寅', '午', '戌']);
    assert.equal(delimited.relations.sanheComplete[0].element, '火');

    const calm = analyzeBranchRelations(['子', '寅']);
    assert.equal(calm.ok, true);
    assert.equal(calm.counts.total, 0);
    assert.ok(calm.advice.summary.includes('平稳'));

    // Invalid inputs
    for (const bad of [null, undefined, '', '   ', '子', ['子'], ['子', '丑', '寅', '卯', '辰'], '子丑寅卯辰', '子甲', ['子', ''], 123]) {
        const badRes = analyzeBranchRelations(bad);
        assert.equal(badRes.ok, false, `Input ${JSON.stringify(bad)} must return ok: false`);
        assert.equal(typeof badRes.error, 'string');
        assert.ok(badRes.error.length > 0);
    }
});

test('browser DOM init for bazi-branches enforces safe DOM, labels, base-url, decorateLinks, trackEvent, and error states', () => {
    const src = fs.readFileSync(BAZI_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'bazi-tools.js must not use innerHTML');

    const { branchesMount, document, windowObj, decoratedCalls, trackedEvents } = createBaziMockDomEnv();
    const prevDoc = global.document;
    const prevWin = global.window;

    global.document = document;
    global.window = windowObj;
    try {
        const exported = loadBaziToolsModule();
        assert.ok(windowObj.BaziTools, 'window.BaziTools alias must be registered');
        assert.equal(typeof windowObj.BaziTools.analyzeBranchRelations, 'function');
        assert.equal(typeof windowObj.TianjiyaoBaziTools.analyzeBranchRelations, 'function');

        assert.equal(branchesMount.getAttribute('data-initialized'), 'true');
        assert.equal(trackedEvents.length, 0, 'Initial mount must not emit trackEvent');

        const resultEl = branchesMount.querySelector('.bazi-branches__result');
        assert.ok(resultEl);
        assert.equal(resultEl.getAttribute('aria-live'), 'polite');
        assert.ok(decoratedCalls.includes(resultEl), 'decorateLinks must run on branch result');

        // Guard prevents double-init
        const snapshot = branchesMount.children.slice();
        exported.initBaziTools();
        assert.deepEqual(branchesMount.children, snapshot);

        // Accessible labels for all 4 branch slots
        const slots = branchesMount.querySelectorAll('[data-branches-slot]');
        const labels = branchesMount.querySelectorAll('label');
        assert.equal(slots.length, 4);
        for (const slot of slots) {
            const slotId = slot.getAttribute('id');
            assert.ok(slotId && labels.some((lbl) => lbl.getAttribute('for') === slotId));
        }

        // Base-url prefixing & main-site CTAs
        const wikiLinks = branchesMount.querySelectorAll('.bazi-branches__wiki-link');
        assert.ok(wikiLinks.length >= 2);
        assert.ok(wikiLinks.every((a) => a.href.startsWith('/wiki/')));
        const ctaLinks = branchesMount.querySelectorAll('.bazi-branches__cta');
        assert.ok(ctaLinks.some((a) => a.href === 'https://tianjiyao.com/zh/bazi'));

        // Click preset 子午卯酉
        const presetBtn = branchesMount.querySelector('[data-branches-preset="子午卯酉"]');
        assert.ok(presetBtn);
        presetBtn.click();
        assert.ok(resultEl.textContent.includes('子午冲'));
        assert.ok(resultEl.textContent.includes('卯酉冲'));
        assert.ok(resultEl.textContent.includes('无礼之刑'));
        assert.equal(trackedEvents[trackedEvents.length - 1].name, 'wiki_widget_interact');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'bazi-branches');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'preset:子午卯酉');

        // Select 3 branches 申子辰 -> 三合水局
        slots[0].value = '申';
        slots[1].value = '子';
        slots[2].value = '辰';
        slots[3].value = '';
        slots[2].dispatchEvent({ type: 'change' });
        assert.ok(resultEl.textContent.includes('申子辰三合水局'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'select:申子辰');

        // Clear button triggers role="alert" validation gracefully
        const clearBtn = branchesMount.querySelector('[data-branches-clear]');
        assert.ok(clearBtn);
        clearBtn.click();
        const errAlert = branchesMount.querySelector('[role="alert"]');
        assert.ok(errAlert && errAlert.textContent.includes('至少需要 2 个地支'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'clear');
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('filterZiweiStars covers 14 major + 6 sha stars and filters accurately across group, element, typeTag, and query', () => {
    const { ZIWEI_STARS_DATA, filterZiweiStars } = loadZiweiToolsModule();

    assert.equal(ZIWEI_STARS_DATA.length, 20);
    const VALID_GROUPS = new Set(['紫微星系', '天府星系', '六煞星']);
    const VALID_TYPES = new Set(['领导型', '开创型', '支援型', '合作型', '煞星']);

    const groupCounts = { '紫微星系': 0, '天府星系': 0, '六煞星': 0 };
    for (const star of ZIWEI_STARS_DATA) {
        assert.ok(typeof star.name === 'string' && star.name.length > 0);
        assert.ok(VALID_GROUPS.has(star.group), `Invalid group for ${star.name}`);
        groupCounts[star.group] += 1;
        assert.ok(typeof star.element === 'string' && star.element.length > 0);
        assert.ok(VALID_TYPES.has(star.typeTag), `Invalid typeTag for ${star.name}`);
        assert.ok(typeof star.brightnessNote === 'string' && star.brightnessNote.length > 10);
        assert.ok(typeof star.traits === 'string' && star.traits.length > 10);
        assert.ok(Array.isArray(star.dualCombos) && star.dualCombos.length >= 2);
        assert.ok(typeof star.caution === 'string' && star.caution.length > 10);
        assert.ok(typeof star.detailPath === 'string' && star.detailPath.startsWith('/ziwei/'));
        if (star.group === '紫微星系') assert.equal(star.detailPath, '/ziwei/ziwei-star-series.html');
        if (star.group === '天府星系') assert.equal(star.detailPath, '/ziwei/tianfu-star-series.html');
        if (star.group === '六煞星') assert.equal(star.detailPath, '/ziwei/sha-stars-analysis.html');

        const mdPath = path.join(DOCS_ROOT, star.detailPath.slice(1).replace(/\.html$/, '.md'));
        assert.ok(fs.existsSync(mdPath), `detailPath ${star.detailPath} for ${star.name} must resolve to existing doc`);
    }
    assert.equal(groupCounts['紫微星系'], 6);
    assert.equal(groupCounts['天府星系'], 8);
    assert.equal(groupCounts['六煞星'], 6);

    // Unfiltered returns all 20 without mutating source
    const all = filterZiweiStars();
    assert.equal(all.length, 20);
    all[0].dualCombos.push('mutated');
    assert.equal(ZIWEI_STARS_DATA[0].dualCombos.includes('mutated'), false);

    assert.equal(filterZiweiStars({ group: '紫微星系' }).length, 6);
    assert.equal(filterZiweiStars({ group: '天府星系' }).length, 8);
    assert.equal(filterZiweiStars({ group: '六煞星' }).length, 6);

    assert.ok(filterZiweiStars({ element: '土' }).map((s) => s.name).includes('紫微'));
    assert.ok(filterZiweiStars({ element: '土' }).map((s) => s.name).includes('天府'));
    assert.deepEqual(filterZiweiStars({ element: '己土' }).map((s) => s.name), ['紫微']);

    assert.deepEqual(filterZiweiStars({ typeTag: '领导型' }).map((s) => s.name), ['紫微', '武曲', '天府', '天相']);
    assert.deepEqual(filterZiweiStars({ typeTag: '开创型' }).map((s) => s.name), ['廉贞', '贪狼', '七杀', '破军']);
    assert.deepEqual(filterZiweiStars({ typeTag: '支援型' }).map((s) => s.name), ['天机', '太阳', '巨门']);
    assert.deepEqual(filterZiweiStars({ typeTag: '合作型' }).map((s) => s.name), ['天同', '太阴', '天梁']);
    assert.equal(filterZiweiStars({ typeTag: '煞星' }).length, 6);

    // Combined + keyword search
    assert.deepEqual(
        filterZiweiStars({ group: '天府星系', typeTag: '开创型' }).map((s) => s.name),
        ['贪狼', '七杀', '破军']
    );
    assert.ok(filterZiweiStars({ query: '火贪' }).some((s) => s.name === '火星'));
    assert.ok(filterZiweiStars({ query: '财库' }).some((s) => s.name === '天府'));
    assert.deepEqual(filterZiweiStars({ query: '不存在的星曜xyz' }), []);
});

test('browser DOM init for ziwei-stars enforces safe DOM, filters, inspector, base-url, decorateLinks, and trackEvent', () => {
    const src = fs.readFileSync(ZIWEI_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'ziwei-tools.js must not use innerHTML');

    const { starsMount, document, windowObj, decoratedCalls, trackedEvents } = createZiweiMockDomEnv();
    const prevDoc = global.document;
    const prevWin = global.window;

    global.document = document;
    global.window = windowObj;
    try {
        const exported = loadZiweiToolsModule();
        assert.ok(windowObj.ZiweiTools, 'window.ZiweiTools alias must be registered');
        assert.equal(typeof windowObj.ZiweiTools.filterZiweiStars, 'function');
        assert.ok(Array.isArray(windowObj.ZiweiTools.ZIWEI_STARS_DATA));

        assert.equal(starsMount.getAttribute('data-initialized'), 'true');
        assert.equal(trackedEvents.length, 0, 'Initial mount must not emit trackEvent');

        const detailEl = starsMount.querySelector('.ziwei-stars__detail');
        assert.ok(detailEl);
        assert.equal(detailEl.getAttribute('aria-live'), 'polite');
        assert.ok(decoratedCalls.includes(detailEl), 'decorateLinks must run on star detail panel');

        // Guard prevents double-init
        const snapshot = starsMount.children.slice();
        exported.initZiweiTools();
        assert.deepEqual(starsMount.children, snapshot);

        // Initial 20 cards & accessible search label
        const initialCards = starsMount.querySelectorAll('[data-ziwei-star]');
        assert.equal(initialCards.length, 20);
        const searchInput = starsMount.querySelector('[data-ziwei-stars-query]');
        const searchLabel = starsMount.querySelector('label');
        assert.ok(searchInput && searchLabel && searchLabel.getAttribute('for') === searchInput.getAttribute('id'));
        assert.ok(detailEl.textContent.includes('紫微'));

        // Base-url prefixing & main-site CTAs
        const wikiLinks = starsMount.querySelectorAll('.ziwei-stars__wiki-link');
        assert.ok(wikiLinks.length >= 2);
        assert.ok(wikiLinks.every((a) => a.href.startsWith('/wiki/')));
        const ctaLinks = starsMount.querySelectorAll('.ziwei-stars__cta');
        assert.ok(ctaLinks.some((a) => a.href === 'https://tianjiyao.com/zh/ziwei/xingyao'));

        // Click group filter pill 六煞星
        const shaPill = starsMount.querySelector('[data-ziwei-stars-group="六煞星"]');
        assert.ok(shaPill);
        shaPill.click();
        assert.equal(shaPill.getAttribute('aria-checked'), 'true');
        assert.equal(starsMount.querySelectorAll('[data-ziwei-star]').length, 6);
        assert.ok(detailEl.textContent.includes('擎羊'));
        assert.equal(trackedEvents[trackedEvents.length - 1].name, 'wiki_widget_interact');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'ziwei-stars');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'group:六煞星');

        // Keyboard arrow navigation on group pill
        shaPill.dispatchEvent({ type: 'keydown', key: 'Home', preventDefault() {} });
        const allGroupPill = starsMount.querySelector('[data-ziwei-stars-group="all"]');
        assert.equal(allGroupPill.getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, allGroupPill);
        assert.equal(starsMount.querySelectorAll('[data-ziwei-star]').length, 20);

        // Click star card 火星 -> updates inspector
        const huoCard = starsMount.querySelector('[data-ziwei-star="火星"]');
        assert.ok(huoCard);
        huoCard.click();
        assert.equal(starsMount.querySelector('[data-ziwei-star="火星"]').getAttribute('aria-pressed'), 'true');
        assert.ok(detailEl.textContent.includes('火贪格'));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'star:火星');

        // Unmatched search shows empty panel + hides detail; reset restores all 20 and focuses searchInput
        searchInput.value = '不存在的星曜xyz';
        searchInput.dispatchEvent({ type: 'input' });
        assert.equal(starsMount.querySelectorAll('[data-ziwei-star]').length, 0);
        const emptyEl = starsMount.querySelector('.ziwei-stars__empty');
        assert.equal(emptyEl.hidden, false);
        assert.equal(detailEl.hidden, true);

        const resetBtn = starsMount.querySelector('[data-ziwei-stars-reset]');
        assert.ok(resetBtn);
        resetBtn.click();
        assert.equal(searchInput.value, '');
        assert.equal(document.activeElement, searchInput);
        assert.equal(emptyEl.hidden, true);
        assert.equal(detailEl.hidden, false);
        assert.equal(starsMount.querySelectorAll('[data-ziwei-star]').length, 20);
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'reset');
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('branch-relations and ziwei-stars Jekyll partials satisfy Kramdown safety and link only to existing docs', () => {
    const partials = [
        { file: 'widgets/branch-relations.html', widget: 'bazi-branches', script: '/assets/js/bazi-tools.js' },
        { file: 'widgets/ziwei-stars.html', widget: 'ziwei-stars', script: '/assets/js/ziwei-tools.js' }
    ];

    for (const p of partials) {
        const fullPath = path.join(DOCS_ROOT, '_includes', p.file);
        assert.ok(fs.existsSync(fullPath), `Missing partial: ${fullPath}`);
        const raw = fs.readFileSync(fullPath, 'utf8');
        assert.ok(raw.includes(`data-widget="${p.widget}"`), `${p.file} missing data-widget="${p.widget}"`);
        assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'), `${p.file} missing data-base-url`);
        assert.ok(raw.includes('markdown="1"'), `${p.file} must declare markdown="1"`);
        assert.ok(raw.includes(p.script), `${p.file} must load ${p.script}`);
        assert.equal((raw.match(/\{%/g) || []).length, (raw.match(/%\}/g) || []).length);
        assert.equal((raw.match(/\{\{/g) || []).length, (raw.match(/\}\}/g) || []).length);

        const lines = raw.split(/\r?\n/);
        let divDepth = 0;
        for (let i = 0; i < lines.length; i += 1) {
            const line = lines[i];
            const opens = (line.match(/<div\b/g) || []).length;
            const closes = (line.match(/<\/div>/g) || []).length;
            assert.equal(/^ {3,}/.test(line), false, `${p.file} line ${i + 1} must use at most 2 spaces indent`);
            if (divDepth > 0) {
                assert.notEqual(line.trim(), '', `${p.file} line ${i + 1} must not have blank lines inside div`);
            }
            divDepth = Math.max(0, divDepth + opens - closes);
        }

        // Verify every fallback link resolves to a real markdown document in docs/
        const hrefRe = /\{\{\s*'([^']+\.html)'\s*\|\s*relative_url\s*\}\}/g;
        let hm;
        const foundLinks = [];
        while ((hm = hrefRe.exec(raw)) !== null) {
            foundLinks.push(hm[1]);
            const targetMd = path.join(DOCS_ROOT, hm[1].slice(1).replace(/\.html$/, '.md'));
            assert.ok(fs.existsSync(targetMd), `${p.file} fallback link ${hm[1]} must resolve to existing doc`);
        }
        if (p.widget === 'bazi-branches') {
            assert.ok(foundLinks.includes('/theory/earthly-branches.html'));
            assert.ok(foundLinks.includes('/bazi/ganzhi-relations.html'));
        } else if (p.widget === 'ziwei-stars') {
            assert.ok(foundLinks.includes('/ziwei/stars.html'));
            assert.ok(foundLinks.includes('/ziwei/ziwei-star-series.html'));
            assert.ok(foundLinks.includes('/ziwei/tianfu-star-series.html'));
            assert.ok(foundLinks.includes('/ziwei/sha-stars-analysis.html'));
        }
    }
});

// ============================================================================
// Phase 2 Task 4: 64-Hexagram Lookup v2 & Glossary/Case List Filter
// ============================================================================

const HEXAGRAM_MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/hexagram-lookup.js');
const LIST_FILTER_MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/list-filter.js');

function loadHexagramModule() {
    delete require.cache[HEXAGRAM_MODULE_PATH];
    return require(HEXAGRAM_MODULE_PATH);
}

function loadListFilterModule() {
    delete require.cache[LIST_FILTER_MODULE_PATH];
    return require(LIST_FILTER_MODULE_PATH);
}

function createTask4MockDomEnv() {
    class MockClassList {
        constructor() {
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

    class MockElement {
        constructor(tagName, attrs = {}) {
            this.tagName = tagName.toUpperCase();
            this.children = [];
            this.parentNode = null;
            this.attributes = {};
            this.dataset = {};
            this.classList = new MockClassList();
            this._listeners = new Map();
            this._textContent = '';
            this.id = '';
            this.hidden = false;
            this.type = '';
            this.disabled = false;
            this.value = '';
            this.htmlFor = '';

            Object.entries(attrs).forEach(([k, v]) => this.setAttribute(k, v));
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

        get href() {
            return this.attributes.href || '';
        }
        set href(val) {
            this.attributes.href = String(val ?? '');
        }

        setAttribute(name, value) {
            const strVal = String(value ?? '');
            this.attributes[name] = strVal;
            if (name === 'id') this.id = strVal;
            else if (name === 'for') this.htmlFor = strVal;
            else if (name === 'class') this.className = strVal;
            else if (name === 'type') this.type = strVal;
            else if (name === 'value') this.value = strVal;
            else if (name === 'hidden') this.hidden = true;
            else if (name.startsWith('data-')) {
                const camel = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
                this.dataset[camel] = strVal;
            }
        }
        getAttribute(name) {
            if (name === 'for' && this.htmlFor) return this.htmlFor;
            if (name === 'id' && this.id) return this.id;
            return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
        }
        removeAttribute(name) {
            delete this.attributes[name];
            if (name === 'hidden') this.hidden = false;
        }

        appendChild(child) {
            if (child.parentNode) child.parentNode.removeChild(child);
            child.parentNode = this;
            this.children.push(child);
            if (this.tagName === 'SELECT' && child.tagName === 'OPTION' && this.value === '') {
                this.value = child.value;
            }
            return child;
        }
        removeChild(child) {
            const idx = this.children.indexOf(child);
            if (idx !== -1) {
                this.children.splice(idx, 1);
                child.parentNode = null;
            }
            return child;
        }
        replaceChildren(...nodes) {
            this.children.forEach((c) => {
                c.parentNode = null;
            });
            this.children = [];
            this._textContent = '';
            nodes.forEach((n) => this.appendChild(n));
        }

        addEventListener(type, fn) {
            if (!this._listeners.has(type)) this._listeners.set(type, []);
            this._listeners.get(type).push(fn);
        }
        dispatchEvent(event) {
            const ev = event || {};
            ev.target = ev.target || this;
            ev.currentTarget = this;
            if (!ev.preventDefault) ev.preventDefault = () => {};
            const list = this._listeners.get(ev.type) || [];
            list.forEach((fn) => fn.call(this, ev));
        }
        click() {
            this.dispatchEvent({ type: 'click' });
        }
        focus() {
            this._ownerDoc.activeElement = this;
            this._focusCount = (this._focusCount || 0) + 1;
        }

        matches(selector) {
            return selector.split(',').some((part) => {
                const s = part.trim();
                if (!s) return false;
                if (s.startsWith('#')) return this.id === s.slice(1);
                if (s.startsWith('.')) return this.classList.contains(s.slice(1));
                const attrMatch = s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (attrMatch) {
                    const actual = this.getAttribute(attrMatch[1]);
                    if (attrMatch[2] !== undefined) return actual === attrMatch[2];
                    return actual !== null;
                }
                const tagAttrMatch = s.match(/^([a-zA-Z0-9]+)\[([^=\]]+)(?:="([^"]*)")?\]$/);
                if (tagAttrMatch) {
                    if (this.tagName !== tagAttrMatch[1].toUpperCase()) return false;
                    const actual = this.getAttribute(tagAttrMatch[2]);
                    if (tagAttrMatch[3] !== undefined) return actual === tagAttrMatch[3];
                    return actual !== null;
                }
                return this.tagName === s.toUpperCase();
            });
        }

        querySelectorAll(selector) {
            const out = [];
            const walk = (node) => {
                for (const child of node.children) {
                    if (child.matches(selector)) out.push(child);
                    walk(child);
                }
            };
            walk(this);
            return out;
        }
        querySelector(selector) {
            return this.querySelectorAll(selector)[0] || null;
        }
    }

    const body = new MockElement('body');
    const document = {
        readyState: 'complete',
        activeElement: null,
        body,
        createElement(tag) {
            const el = new MockElement(tag);
            el._ownerDoc = document;
            return el;
        },
        querySelectorAll(sel) {
            return body.querySelectorAll(sel);
        },
        querySelector(sel) {
            return body.querySelector(sel);
        },
        addEventListener() {}
    };

    const makeEl = (tag, attrs = {}) => {
        const el = new MockElement(tag, attrs);
        el._ownerDoc = document;
        return el;
    };

    const decoratedCalls = [];
    const trackedEvents = [];
    const windowObj = {
        TianjiyaoWiki: {
            decorateLinks(root) {
                decoratedCalls.push(root);
            },
            trackEvent(name, params) {
                trackedEvents.push({ name, params });
            }
        }
    };

    return { body, makeEl, document, windowObj, decoratedCalls, trackedEvents };
}

test('hexagram-lookup v2 resolves all 64 hexagrams, Jingfang 8-palace shi/ying, and lines cleanly', () => {
    const { TRIGRAM_BITS, getHexagramByTrigrams } = loadHexagramModule();

    assert.deepEqual(TRIGRAM_BITS, {
        '乾': [1, 1, 1],
        '兑': [1, 1, 0],
        '离': [1, 0, 1],
        '震': [1, 0, 0],
        '巽': [0, 1, 1],
        '坎': [0, 1, 0],
        '艮': [0, 0, 1],
        '坤': [0, 0, 0]
    });

    const trigrams = Object.keys(TRIGRAM_BITS);
    assert.equal(trigrams.length, 8);

    const VALID_GENERATIONS = new Set([
        '本宫（八纯）', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'
    ]);

    const seenNums = new Set();
    const seenSlugs = new Set();
    const palaceCounts = new Map();

    // Parse 64-row table from docs/yijing/hexagrams.md to verify Jingfang palace assignment
    const hexDocRaw = fs.readFileSync(path.join(DOCS_ROOT, 'yijing', 'hexagrams.md'), 'utf8');
    const links = new Map(Array.from(
        hexDocRaw.matchAll(/^\|\s*(\d{2})\s*\|.*?\(https:\/\/tianjiyao\.com\/zh\/64-gua\/([\w-]+)\)/gm),
        match => [Number(match[1]), match[2]]
    ));
    assert.equal(links.size, 64);
    const palaceByNumInDoc = new Map();
    const rowRe = /^\|\s*(\d{2})\s*\|\s*[^|]+\|\s*[^|]+\|\s*[^|]+\|\s*[^|]+\|\s*([乾兑离震巽坎艮坤])宫\s*\|/gm;
    let m;
    while ((m = rowRe.exec(hexDocRaw)) !== null) {
        palaceByNumInDoc.set(Number(m[1]), m[2]);
    }
    assert.equal(palaceByNumInDoc.size, 64);

    for (const up of trigrams) {
        for (const down of trigrams) {
            const hex = getHexagramByTrigrams(up, down);
            assert.ok(hex && typeof hex === 'object', `Expected hexagram for ${up}_${down}`);
            assert.equal(hex.key, `${up}_${down}`);
            assert.equal(hex.up, up);
            assert.equal(hex.down, down);
            assert.ok(Number.isInteger(hex.num) && hex.num >= 1 && hex.num <= 64);
            assert.ok(typeof hex.name === 'string' && hex.name.length > 0);
            assert.ok(typeof hex.subtitle === 'string' && hex.subtitle.length > 0);
            assert.match(hex.slug, /^\d{2}-[A-Za-z-]+$/);
            assert.equal(links.get(hex.num), hex.slug, `Wiki 第 ${hex.num} 卦链接与查询结果一致`);
            assert.ok(typeof hex.symbol === 'string' && hex.symbol.length > 0);
            assert.ok(typeof hex.desc === 'string' && hex.desc.length > 0);
            assert.deepEqual(hex.lines, [...TRIGRAM_BITS[down], ...TRIGRAM_BITS[up]]);
            assert.ok(trigrams.includes(hex.palace), `Invalid palace ${hex.palace}`);
            assert.ok(VALID_GENERATIONS.has(hex.generation), `Invalid generation ${hex.generation}`);
            assert.ok(Number.isInteger(hex.shi) && hex.shi >= 1 && hex.shi <= 6);
            assert.ok(Number.isInteger(hex.ying) && hex.ying >= 1 && hex.ying <= 6);
            assert.equal(Math.abs(hex.shi - hex.ying), 3);
            assert.equal(hex.palace, palaceByNumInDoc.get(hex.num), `Palace mismatch for #${hex.num} ${hex.name}`);

            seenNums.add(hex.num);
            seenSlugs.add(hex.slug);
            palaceCounts.set(hex.palace, (palaceCounts.get(hex.palace) || 0) + 1);
        }
    }

    assert.equal(seenNums.size, 64);
    assert.equal(seenSlugs.size, 64);
    for (const p of trigrams) {
        assert.equal(palaceCounts.get(p), 8, `Palace ${p} must contain 8 hexagrams`);
    }

    for (const bad of [null, undefined, '', '无效']) {
        assert.equal(getHexagramByTrigrams(bad, '乾'), null);
        assert.equal(getHexagramByTrigrams('乾', bad), null);
    }
});

test('getCuoGua, getZongGua, and getHuGua compute exact transformations and reject invalid inputs', () => {
    const { getCuoGua, getZongGua, getHuGua } = loadHexagramModule();

    const cuoQian = getCuoGua('乾', '乾');
    assert.equal(cuoQian.key, '坤_坤');
    assert.equal(cuoQian.name, '坤卦');

    const zongZhun = getZongGua('坎', '震');
    assert.equal(zongZhun.key, '艮_坎');
    assert.equal(zongZhun.name, '蒙卦');

    const huPi = getHuGua('乾', '坤');
    assert.equal(huPi.key, '巽_艮');
    assert.equal(huPi.name, '渐卦');

    const huZhun = getHuGua('坎', '震');
    assert.equal(huZhun.key, '艮_坤');
    assert.equal(huZhun.name, '剥卦');

    for (const bad of ['', null, undefined, '水']) {
        assert.equal(getCuoGua(bad, '乾'), null);
        assert.equal(getZongGua('坎', bad), null);
        assert.equal(getHuGua(bad, bad), null);
    }
});

test('hexagram-lookup v2 DOM renders 6-line diagram, palace meta, transform jumps, decorateLinks, and trackEvent', () => {
    const src = fs.readFileSync(HEXAGRAM_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'hexagram-lookup.js must not use innerHTML');

    const { body, makeEl, document, windowObj, decoratedCalls, trackedEvents } = createTask4MockDomEnv();
    const mount = makeEl('div', {
        class: 'trigram-calc-widget',
        'data-widget': 'hexagram-calc',
        'data-base-url': '/wiki/'
    });
    body.appendChild(mount);

    const prevDoc = global.document;
    const prevWin = global.window;
    global.document = document;
    global.window = windowObj;
    try {
        const exported = loadHexagramModule();
        assert.ok(windowObj.TianjiyaoHexagrams, 'window.TianjiyaoHexagrams must be registered');
        assert.equal(mount.getAttribute('data-initialized'), 'true');
        assert.equal(trackedEvents.length, 0, 'Initial mount must not emit trackEvent');
        assert.ok(decoratedCalls.includes(mount), 'decorateLinks must be called on widget on mount');

        // Guard prevents double-init
        const snapshotChildren = mount.children.slice();
        exported.initHexagramWidgets();
        assert.deepEqual(mount.children, snapshotChildren);

        const upSelect = mount.querySelector('.trigram-up-select');
        const downSelect = mount.querySelector('.trigram-down-select');
        const resultEl = mount.querySelector('.trigram-calc-result');
        const symbolEl = mount.querySelector('.trigram-symbol');
        const titleEl = mount.querySelector('.trigram-title');
        const descEl = mount.querySelector('.trigram-desc');
        const detailLink = mount.querySelector('.trigram-detail-link');
        const secondaryLink = mount.querySelector('.trigram-secondary-link');
        const linesEl = mount.querySelector('.trigram-lines');
        const palaceMetaEl = mount.querySelector('.trigram-palace-meta');
        const transformsEl = mount.querySelector('.trigram-transforms');

        assert.ok(upSelect && downSelect && resultEl && symbolEl && titleEl && descEl && detailLink && secondaryLink);
        assert.ok(linesEl && palaceMetaEl && transformsEl);
        assert.equal(resultEl.getAttribute('aria-live'), 'polite');
        assert.equal(detailLink.getAttribute('data-cta-slot'), 'widget-hexagram');
        assert.equal(secondaryLink.getAttribute('data-cta-slot'), 'widget-hexagram');

        // Accessible labels associated with selects
        const labels = mount.querySelectorAll('label');
        assert.ok(labels.some((lbl) => lbl.getAttribute('for') && lbl.getAttribute('for') === upSelect.getAttribute('id')));
        assert.ok(labels.some((lbl) => lbl.getAttribute('for') && lbl.getAttribute('for') === downSelect.getAttribute('id')));

        // Initial 乾_乾 state
        assert.equal(symbolEl.textContent, '䷀');
        assert.ok(titleEl.textContent.includes('第01卦 乾卦'));
        assert.ok(palaceMetaEl.textContent.includes('乾宫'));
        assert.ok(palaceMetaEl.textContent.includes('本宫'));

        // 6-line diagram ordered top-to-bottom (line 6 -> line 1)
        const lineRows = linesEl.querySelectorAll('.trigram-line');
        assert.equal(lineRows.length, 6);
        assert.ok(lineRows[0].textContent.includes('上爻') && lineRows[0].textContent.includes('世'));
        assert.ok(lineRows[3].textContent.includes('三爻') && lineRows[3].textContent.includes('应'));
        assert.ok(lineRows[5].textContent.includes('初爻'));

        // Transform jump buttons
        const transformBtns = transformsEl.querySelectorAll('button');
        assert.equal(transformBtns.length, 3);
        assert.ok(transformsEl.textContent.includes('错卦') && transformsEl.textContent.includes('综卦') && transformsEl.textContent.includes('互卦'));

        // Change selects to 坎_震 (水雷屯)
        const prevDecoratedCount = decoratedCalls.length;
        upSelect.value = '坎';
        downSelect.value = '震';
        upSelect.dispatchEvent({ type: 'change' });

        assert.equal(symbolEl.textContent, '䷂');
        assert.ok(titleEl.textContent.includes('第03卦 屯卦'));
        assert.ok(palaceMetaEl.textContent.includes('坎宫') && palaceMetaEl.textContent.includes('二世'));
        assert.equal(detailLink.href, 'https://tianjiyao.com/zh/64-gua/03-Zhun');
        assert.ok(decoratedCalls.length > prevDecoratedCount, 'decorateLinks must re-run on update');
        assert.deepEqual(trackedEvents[trackedEvents.length - 1], {
            name: 'wiki_widget_interact',
            params: { widget_id: 'hexagram-calc', action: '坎_震' }
        });

        // Click 综卦 jump button -> jumps to 艮_坎 (山水蒙)
        const zongBtn = transformsEl.querySelector('[data-transform-kind="zong"]');
        assert.ok(zongBtn);
        zongBtn.click();

        assert.equal(upSelect.value, '艮');
        assert.equal(downSelect.value, '坎');
        assert.ok(titleEl.textContent.includes('第04卦 蒙卦'));
        assert.ok(palaceMetaEl.textContent.includes('离宫') && palaceMetaEl.textContent.includes('四世'));
        assert.deepEqual(trackedEvents[trackedEvents.length - 1], {
            name: 'wiki_widget_interact',
            params: { widget_id: 'hexagram-calc', action: '艮_坎' }
        });
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('list-filter filterItems handles query, system, topic, combined filters, and invalid/empty inputs', () => {
    const { filterItems } = loadListFilterModule();

    assert.deepEqual(filterItems(null, { query: 'test' }), []);
    assert.deepEqual(filterItems(undefined, {}), []);
    assert.deepEqual(filterItems([], { system: 'bazi' }), []);

    const sampleItems = [
        {
            title: '日主',
            summary: '八字分析的中心点，指日柱天干',
            keywords: ['日柱天干', '旺衰', 'TenGod'],
            system: 'bazi',
            topic: '基础概念'
        },
        {
            title: '夫妻宫与婚后协同',
            summary: '紫微夫妻宫与双人合盘对照',
            keywords: '合盘 婚姻',
            system: ['ziwei', 'cross'],
            topics: ['婚姻关系', '案例方法']
        },
        {
            title: '六爻应期判断',
            summary: '动爻、旬空与月破触发时机',
            keywords: ['应期', '旬空'],
            system: 'yijing',
            topic: '时机应期, 案例方法'
        }
    ];

    assert.equal(filterItems(sampleItems).length, 3);
    assert.equal(filterItems(sampleItems, { system: 'all', topic: 'all' }).length, 3);

    // Case-insensitive query across keywords/summary/title
    assert.deepEqual(filterItems(sampleItems, { query: 'tengod' }).map((i) => i.title), ['日主']);
    assert.deepEqual(filterItems(sampleItems, { query: '旬空' }).map((i) => i.title), ['六爻应期判断']);

    // System filter with English code or Chinese label
    assert.deepEqual(filterItems(sampleItems, { system: 'bazi' }).map((i) => i.title), ['日主']);
    assert.deepEqual(filterItems(sampleItems, { system: '八字' }).map((i) => i.title), ['日主']);
    assert.deepEqual(filterItems(sampleItems, { system: 'cross' }).map((i) => i.title), ['夫妻宫与婚后协同']);

    // Topic filter across string/array/comma-separated
    assert.deepEqual(filterItems(sampleItems, { topic: '婚姻关系' }).map((i) => i.title), ['夫妻宫与婚后协同']);
    assert.deepEqual(filterItems(sampleItems, { topic: '案例方法' }).map((i) => i.title), ['夫妻宫与婚后协同', '六爻应期判断']);

    // Combined filter
    assert.deepEqual(
        filterItems(sampleItems, { query: '触发', system: 'yijing', topic: '时机应期' }).map((i) => i.title),
        ['六爻应期判断']
    );

    // Unmatched returns empty array
    assert.deepEqual(filterItems(sampleItems, { query: '不存在的术语' }), []);
});

test('list-filter DOM toggles data-filter-item/group visibility, preserves headings, handles empty reset & trackEvent', () => {
    const src = fs.readFileSync(LIST_FILTER_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'list-filter.js must not use innerHTML');

    const { body, makeEl, document, windowObj, trackedEvents } = createTask4MockDomEnv();

    const widget = makeEl('div', {
        class: 'wiki-filter-widget trigram-calc-widget',
        'data-widget': 'list-filter',
        'data-base-url': '/wiki/'
    });
    body.appendChild(widget);

    const groupBazi = makeEl('div', { class: 'wiki-filter-group', 'data-filter-group': '', 'data-system': 'bazi' });
    const groupBaziHeading = makeEl('h2');
    groupBaziHeading.textContent = '二、八字常用术语';
    const itemRizhu = makeEl('div', {
        class: 'wiki-filter-card',
        'data-filter-item': '',
        'data-system': 'bazi',
        'data-topic': '基础概念',
        'data-title': '日主',
        'data-keywords': '日柱天干 旺衰'
    });
    const itemRizhuH3 = makeEl('h3');
    itemRizhuH3.textContent = '日主';
    itemRizhu.appendChild(itemRizhuH3);
    groupBazi.appendChild(groupBaziHeading);
    groupBazi.appendChild(itemRizhu);

    const groupZiwei = makeEl('div', { class: 'wiki-filter-group', 'data-filter-group': '', 'data-system': 'ziwei' });
    const groupZiweiHeading = makeEl('h2');
    groupZiweiHeading.textContent = '三、紫微常用术语';
    const itemMinggong = makeEl('div', {
        class: 'wiki-filter-card',
        'data-filter-item': '',
        'data-system': 'ziwei',
        'data-topic': '婚姻关系',
        'data-title': '夫妻宫',
        'data-keywords': '伴侣 关系'
    });
    const itemMinggongH3 = makeEl('h3');
    itemMinggongH3.textContent = '夫妻宫';
    itemMinggong.appendChild(itemMinggongH3);
    groupZiwei.appendChild(groupZiweiHeading);
    groupZiwei.appendChild(itemMinggong);

    body.appendChild(groupBazi);
    body.appendChild(groupZiwei);

    const prevDoc = global.document;
    const prevWin = global.window;
    global.document = document;
    global.window = windowObj;
    try {
        const exported = loadListFilterModule();
        assert.ok(windowObj.TianjiyaoListFilter, 'window.TianjiyaoListFilter must be registered');
        assert.equal(widget.getAttribute('data-initialized'), 'true');
        assert.equal(trackedEvents.length, 0, 'Initial mount must not emit trackEvent');

        // Guard prevents double-init
        const snapshotChildren = widget.children.slice();
        exported.initListFilters();
        assert.deepEqual(widget.children, snapshotChildren);

        const searchInput = widget.querySelector('.wiki-filter__input');
        const searchLabel = widget.querySelector('label');
        const statusEl = widget.querySelector('.wiki-filter__status');
        const emptyEl = widget.querySelector('.wiki-filter-empty');
        const emptyResetBtn = widget.querySelector('.wiki-filter-empty__reset');
        assert.ok(searchInput && searchLabel && statusEl && emptyEl && emptyResetBtn);
        assert.equal(searchLabel.getAttribute('for'), searchInput.getAttribute('id'));
        assert.equal(statusEl.getAttribute('aria-live'), 'polite');
        assert.ok(statusEl.textContent.includes('2'));
        assert.equal(emptyEl.hidden, true);

        // Filter by system = bazi
        const baziPill = widget.querySelector('[data-filter-system="bazi"]');
        assert.ok(baziPill);
        baziPill.click();

        assert.equal(itemRizhu.hidden, false);
        assert.equal(itemMinggong.hidden, true);
        assert.equal(groupBazi.hidden, false);
        assert.equal(groupZiwei.hidden, true);
        assert.equal(groupZiwei.classList.contains('hidden'), true);
        assert.ok(body.querySelectorAll('h3').length === 2, 'Headings must stay in DOM');
        assert.ok(statusEl.textContent.includes('1'));
        assert.deepEqual(trackedEvents[trackedEvents.length - 1], {
            name: 'wiki_widget_interact',
            params: { widget_id: 'list-filter', action: 'filter' }
        });

        // Search unmatched query -> shows empty panel with reset button
        searchInput.value = 'completely-unmatched-query';
        searchInput.dispatchEvent({ type: 'input' });
        assert.equal(itemRizhu.hidden, true);
        assert.equal(itemMinggong.hidden, true);
        assert.equal(groupBazi.hidden, true);
        assert.equal(emptyEl.hidden, false);
        assert.ok(statusEl.textContent.includes('0'));

        // Click empty-state reset button -> restores all and returns focus to searchInput
        emptyResetBtn.click();
        assert.equal(searchInput.value, '');
        assert.equal(document.activeElement, searchInput);
        assert.equal(itemRizhu.hidden, false);
        assert.equal(itemMinggong.hidden, false);
        assert.equal(groupBazi.hidden, false);
        assert.equal(groupZiwei.hidden, false);
        assert.equal(emptyEl.hidden, true);
        assert.ok(statusEl.textContent.includes('2'));
        assert.deepEqual(trackedEvents[trackedEvents.length - 1], {
            name: 'wiki_widget_interact',
            params: { widget_id: 'list-filter', action: 'reset' }
        });

        // Keyboard navigation on system pills
        baziPill.dispatchEvent({ type: 'keydown', key: 'Home', preventDefault() {} });
        const allSysPill = widget.querySelector('[data-filter-system="all"]');
        assert.equal(allSysPill.getAttribute('aria-checked'), 'true');
        assert.equal(document.activeElement, allSysPill);
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('hexagram-calc and list-filter partials satisfy Kramdown safety and docs embed/deduplicate properly', () => {
    const partials = [
        { file: 'widgets/hexagram-calc.html', widget: 'hexagram-calc', script: '/assets/js/hexagram-lookup.js' },
        { file: 'widgets/list-filter.html', widget: 'list-filter', script: '/assets/js/list-filter.js' }
    ];

    for (const p of partials) {
        const fullPath = path.join(DOCS_ROOT, '_includes', p.file);
        assert.ok(fs.existsSync(fullPath), `Missing partial: ${fullPath}`);
        const raw = fs.readFileSync(fullPath, 'utf8');
        assert.ok(raw.includes(`data-widget="${p.widget}"`), `${p.file} missing data-widget="${p.widget}"`);
        assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'), `${p.file} missing data-base-url`);
        assert.ok(raw.includes('markdown="1"'), `${p.file} must declare markdown="1"`);
        assert.ok(raw.includes(p.script), `${p.file} must load ${p.script}`);
        assert.equal((raw.match(/\{%/g) || []).length, (raw.match(/%\}/g) || []).length);
        assert.equal((raw.match(/\{\{/g) || []).length, (raw.match(/\}\}/g) || []).length);

        const lines = raw.split(/\r?\n/);
        let divDepth = 0;
        for (let i = 0; i < lines.length; i += 1) {
            const line = lines[i];
            const opens = (line.match(/<div\b/g) || []).length;
            const closes = (line.match(/<\/div>/g) || []).length;
            assert.equal(/^ {3,}/.test(line), false, `${p.file} line ${i + 1} must use at most 2 spaces indent`);
            if (divDepth > 0) {
                assert.notEqual(line.trim(), '', `${p.file} line ${i + 1} must not have blank lines inside div`);
            }
            divDepth = Math.max(0, divDepth + opens - closes);
        }
    }

    // hexagrams.md and bagua.md deduplicate inline widget HTML and use include
    for (const relDoc of ['yijing/hexagrams.md', 'yijing/bagua.md']) {
        const docContent = fs.readFileSync(path.join(DOCS_ROOT, relDoc), 'utf8');
        assert.ok(docContent.includes('{% include widgets/hexagram-calc.html %}'), `${relDoc} must include widgets/hexagram-calc.html`);
        assert.equal(docContent.includes('<div class="trigram-calc-widget">'), false, `${relDoc} must remove raw <div class="trigram-calc-widget">`);
        assert.equal(docContent.includes('/assets/js/hexagram-lookup.js'), false, `${relDoc} must not inline script hexagram-lookup.js`);
    }

    // najia-system.md embeds hexagram-calc.html
    const najiaContent = fs.readFileSync(path.join(DOCS_ROOT, 'yijing', 'najia-system.md'), 'utf8');
    assert.ok(najiaContent.includes('{% include widgets/hexagram-calc.html %}'), 'yijing/najia-system.md must embed widgets/hexagram-calc.html');

    // glossary-index.md and case-library.md embed list-filter.html and wrap entries with data-filter-item + Kramdown safety
    for (const relDoc of ['practice/glossary-index.md', 'practice/case-library.md']) {
        const docContent = fs.readFileSync(path.join(DOCS_ROOT, relDoc), 'utf8');
        assert.ok(docContent.includes('{% include widgets/list-filter.html %}'), `${relDoc} must embed widgets/list-filter.html`);
        const cardTags = docContent.match(/<div\s+class="wiki-filter-card"[^>]*>/g) || [];
        assert.ok(cardTags.length >= 15, `${relDoc} must wrap entry sections with data-filter-item`);
        for (const tag of cardTags) {
            assert.ok(tag.includes('data-filter-item'), `${relDoc} card missing data-filter-item`);
            assert.ok(tag.includes('markdown="1"'), `${relDoc} card missing markdown="1"`);
        }
        const docLines = docContent.split(/\r?\n/);
        let divDepth = 0;
        for (let i = 0; i < docLines.length; i += 1) {
            const line = docLines[i];
            const opens = (line.match(/<div\b/g) || []).length;
            const closes = (line.match(/<\/div>/g) || []).length;
            if (divDepth > 0 || opens > 0) {
                assert.equal(/^ {4,}/.test(line), false, `${relDoc} line ${i + 1} inside <div> must not indent 4+ spaces`);
            }
            divDepth = Math.max(0, divDepth + opens - closes);
        }
    }
});

// ============================================================================
// Phase 3 Widgets: Yijing NaJia Assembly (yijing-najia) & Bazi Stems/Luck (bazi-stems-luck)
// ============================================================================

let OptionalJSDOM = null;
try {
    ({ JSDOM: OptionalJSDOM } = require('jsdom'));
} catch (_) {
    OptionalJSDOM = null;
}

test('buildNajiaChart assembles canonical 6-line NaJia charts, six-relatives, six-beasts, shi/ying, and xun-kong', () => {
    const { buildNajiaChart } = loadHexagramModule();

    // 1. 乾为天 (乾_乾) on 甲子日 -> 甲子旬空戌亥, 甲日青龙起初爻
    const qian = buildNajiaChart('乾', '乾', '甲', '子');
    assert.equal(qian.ok, true);
    assert.equal(qian.palace, '乾');
    assert.equal(qian.palaceElement, '金');
    assert.equal(qian.shi, 6);
    assert.equal(qian.ying, 3);
    assert.equal(qian.xunShou, '甲子旬');
    assert.deepEqual(qian.voidBranches, ['戌', '亥']);
    assert.equal(qian.lines.length, 6);
    assert.equal(qian.displayLines.length, 6);
    assert.deepEqual(
        qian.lines.map((l) => [l.lineName, l.ganzhi, l.element, l.relative, l.beast, l.marker, l.isVoid]),
        [
            ['初爻', '甲子', '水', '子孙', '青龙', '', false],
            ['二爻', '甲寅', '木', '妻财', '朱雀', '', false],
            ['三爻', '甲辰', '土', '父母', '勾陈', '应', false],
            ['四爻', '壬午', '火', '官鬼', '腾蛇', '', false],
            ['五爻', '壬申', '金', '兄弟', '白虎', '', false],
            ['上爻', '壬戌', '土', '父母', '玄武', '世', true]
        ]
    );
    assert.deepEqual(qian.displayLines, qian.lines.slice().reverse());

    // 2. 火天大有 (离_乾) on 丙戌日 -> 乾宫归魂(金), 世3应6, 甲申旬空午未, 丙日朱雀起初爻
    const daYou = buildNajiaChart('离', '乾', '丙', '戌');
    assert.equal(daYou.ok, true);
    assert.equal(daYou.hexagram.name, '大有卦');
    assert.equal(daYou.palace, '乾');
    assert.equal(daYou.generation, '归魂');
    assert.equal(daYou.shi, 3);
    assert.equal(daYou.ying, 6);
    assert.equal(daYou.xunShou, '甲申旬');
    assert.deepEqual(daYou.voidBranches, ['午', '未']);
    assert.deepEqual(
        daYou.lines.map((l) => [l.ganzhi, l.relative, l.beast, l.marker, l.isVoid]),
        [
            ['甲子', '子孙', '朱雀', '', false],
            ['甲寅', '妻财', '勾陈', '', false],
            ['甲辰', '父母', '腾蛇', '世', false],
            ['己酉', '兄弟', '白虎', '', false],
            ['己未', '父母', '玄武', '', true],
            ['己巳', '官鬼', '青龙', '应', false]
        ]
    );

    // 3. 地水师 (坤_坎) on 戊寅日 -> 坎宫归魂(水), 世3应6, 甲戌旬空申酉, 戊日勾陈起初爻
    const shi = buildNajiaChart('坤', '坎', '戊', '寅');
    assert.equal(shi.ok, true);
    assert.equal(shi.hexagram.name, '师卦');
    assert.equal(shi.palace, '坎');
    assert.equal(shi.palaceElement, '水');
    assert.equal(shi.xunShou, '甲戌旬');
    assert.deepEqual(shi.voidBranches, ['申', '酉']);
    assert.deepEqual(
        shi.lines.map((l) => [l.ganzhi, l.relative, l.beast, l.marker, l.isVoid]),
        [
            ['戊寅', '子孙', '勾陈', '', false],
            ['戊辰', '官鬼', '腾蛇', '', false],
            ['戊午', '妻财', '白虎', '世', false],
            ['癸丑', '官鬼', '玄武', '', false],
            ['癸亥', '兄弟', '青龙', '', false],
            ['癸酉', '父母', '朱雀', '应', true]
        ]
    );

    // 4. 泽水困 (兑_坎) on 庚子日 -> 兑宫一世(金), 世1应4, 甲午旬空辰巳, 庚日白虎起初爻
    const kun = buildNajiaChart('兑', '坎', '庚', '子');
    assert.equal(kun.ok, true);
    assert.equal(kun.hexagram.name, '困卦');
    assert.equal(kun.palace, '兑');
    assert.equal(kun.palaceElement, '金');
    assert.equal(kun.generation, '一世');
    assert.equal(kun.shi, 1);
    assert.equal(kun.ying, 4);
    assert.equal(kun.xunShou, '甲午旬');
    assert.deepEqual(kun.voidBranches, ['辰', '巳']);
    assert.deepEqual(
        kun.lines.map((l) => [l.ganzhi, l.relative, l.beast, l.marker, l.isVoid]),
        [
            ['戊寅', '妻财', '白虎', '世', false],
            ['戊辰', '父母', '玄武', '', true],
            ['戊午', '官鬼', '青龙', '', false],
            ['丁亥', '子孙', '朱雀', '应', false],
            ['丁酉', '兄弟', '勾陈', '', false],
            ['丁未', '父母', '腾蛇', '', false]
        ]
    );

    // 5. Remaining pure trigrams & day stems (震庚, 巽辛, 艮丙, 坤乙癸 + 己腾蛇 / 壬玄武)
    const zhen = buildNajiaChart('震', '震', '己', '卯');
    assert.equal(zhen.ok, true);
    assert.deepEqual(zhen.lines.map((l) => l.ganzhi), ['庚子', '庚寅', '庚辰', '庚午', '庚申', '庚戌']);
    assert.equal(zhen.lines[0].beast, '腾蛇');
    assert.deepEqual(zhen.voidBranches, ['申', '酉']);

    const xun = buildNajiaChart('巽', '巽', '壬', '申');
    assert.equal(xun.ok, true);
    assert.deepEqual(xun.lines.map((l) => l.ganzhi), ['辛丑', '辛亥', '辛酉', '辛未', '辛巳', '辛卯']);
    assert.equal(xun.lines[0].beast, '玄武');
    assert.deepEqual(xun.voidBranches, ['戌', '亥']);

    const gen = buildNajiaChart('艮', '艮', '乙', '丑');
    assert.equal(gen.ok, true);
    assert.deepEqual(gen.lines.map((l) => l.ganzhi), ['丙辰', '丙午', '丙申', '丙戌', '丙子', '丙寅']);
    assert.equal(gen.lines[0].beast, '青龙');
    assert.deepEqual(gen.voidBranches, ['戌', '亥']);

    const kunPure = buildNajiaChart('坤', '坤', '癸', '酉');
    assert.equal(kunPure.ok, true);
    assert.deepEqual(kunPure.lines.map((l) => l.ganzhi), ['乙未', '乙巳', '乙卯', '癸丑', '癸亥', '癸酉']);
    assert.equal(kunPure.lines[0].beast, '玄武');
    assert.deepEqual(kunPure.voidBranches, ['戌', '亥']);

    // 6. Parity mismatches and invalid inputs return graceful { ok: false, error }
    for (const [up, down, stem, branch] of [
        ['乾', '乾', '甲', '丑'],
        ['乾', '乾', '乙', '子'],
        ['无效', '乾', '甲', '子'],
        ['乾', '无效', '甲', '子'],
        ['乾', '乾', '', '子'],
        ['乾', '乾', '甲', ''],
        ['乾', '乾', null, undefined]
    ]) {
        const bad = buildNajiaChart(up, down, stem, branch);
        assert.equal(bad.ok, false, `Expected ok:false for ${up}/${down}/${stem}/${branch}`);
        assert.equal(typeof bad.error, 'string');
        assert.ok(bad.error.length > 0);
    }
});

test('hexagram-calc and yijing-najia coexist safely without hijacking .trigram-calc-widget in DOM and JSDOM', () => {
    const src = fs.readFileSync(HEXAGRAM_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'hexagram-lookup.js must not use innerHTML');

    function verifyCoexistence(env) {
        const {
            hexMount,
            najiaMount,
            foreignMount,
            document,
            windowObj,
            decoratedCalls,
            trackedEvents,
            fireChange
        } = env;

        const prevDoc = global.document;
        const prevWin = global.window;
        global.document = document;
        global.window = windowObj;
        try {
            const exported = loadHexagramModule();
            if (document.readyState === 'loading' && env.fireDomReady) {
                env.fireDomReady();
            }
            assert.equal(typeof exported.buildNajiaChart, 'function');
            assert.equal(typeof exported.initNajiaWidgets, 'function');
            assert.equal(typeof windowObj.TianjiyaoHexagrams.buildNajiaChart, 'function');
            assert.equal(typeof windowObj.TianjiyaoHexagrams.initNajiaWidgets, 'function');

            // Both hexagram-calc and yijing-najia initialize independently; foreign .trigram-calc-widget is untouched
            assert.equal(hexMount.getAttribute('data-initialized'), 'true');
            assert.equal(najiaMount.getAttribute('data-initialized'), 'true');
            assert.equal(foreignMount.getAttribute('data-initialized'), null);
            assert.ok(foreignMount.textContent.includes('foreign-fallback'));
            assert.equal(trackedEvents.length, 0, 'Initial mount must not emit trackEvent');
            assert.ok(decoratedCalls.includes(hexMount));
            assert.ok(decoratedCalls.includes(najiaMount));

            // Double-init guard on both
            const najiaChildCount = najiaMount.children.length;
            exported.initHexagramWidgets();
            exported.initNajiaWidgets();
            assert.equal(najiaMount.children.length, najiaChildCount);
            assert.equal(foreignMount.getAttribute('data-initialized'), null);

            // Verify yijing-najia accessible controls & initial 甲子 乾为天 table (上爻 -> 初爻)
            const upSel = najiaMount.querySelector('[data-najia-up]');
            const downSel = najiaMount.querySelector('[data-najia-down]');
            const stemSel = najiaMount.querySelector('[data-najia-stem]');
            const branchSel = najiaMount.querySelector('[data-najia-branch]');
            const resultEl = najiaMount.querySelector('.yijing-najia__result');
            assert.ok(upSel && downSel && stemSel && branchSel && resultEl);
            assert.equal(resultEl.getAttribute('aria-live'), 'polite');

            const labels = Array.from(najiaMount.querySelectorAll('label'));
            for (const sel of [upSel, downSel, stemSel, branchSel]) {
                const sid = sel.getAttribute('id');
                assert.ok(sid && labels.some((l) => l.getAttribute('for') === sid), `Missing <label for="${sid}">`);
            }

            const rows = Array.from(najiaMount.querySelectorAll('[data-najia-line]'));
            assert.equal(rows.length, 6);
            assert.ok(rows[0].textContent.includes('上爻') && rows[0].textContent.includes('壬戌') && rows[0].textContent.includes('世') && rows[0].textContent.includes('旬空'));
            assert.ok(rows[3].textContent.includes('三爻') && rows[3].textContent.includes('甲辰') && rows[3].textContent.includes('应'));
            assert.ok(rows[5].textContent.includes('初爻') && rows[5].textContent.includes('甲子') && rows[5].textContent.includes('青龙'));

            // Links respect data-base-url="/wiki/" & carry widget-najia slot
            const wikiLinks = Array.from(najiaMount.querySelectorAll('.yijing-najia__wiki-link'));
            assert.equal(wikiLinks.length, 3);
            assert.ok(wikiLinks.every((a) => a.href.includes('/wiki/yijing/')));
            const ctaLinks = Array.from(najiaMount.querySelectorAll('.yijing-najia__cta'));
            assert.ok(ctaLinks.every((a) => a.getAttribute('data-cta-slot') === 'widget-najia'));

            // Interactive update on yijing-najia -> 离_乾 + 丙戌 (火天大有)
            upSel.value = '离';
            downSel.value = '乾';
            stemSel.value = '丙';
            branchSel.value = '戌';
            fireChange(upSel);

            const updatedRows = Array.from(najiaMount.querySelectorAll('[data-najia-line]'));
            assert.ok(resultEl.textContent.includes('第14卦 大有卦'));
            assert.ok(resultEl.textContent.includes('甲申旬'));
            assert.ok(updatedRows[1].textContent.includes('己未') && updatedRows[1].textContent.includes('旬空'));
            assert.ok(updatedRows[3].textContent.includes('甲辰') && updatedRows[3].textContent.includes('世'));
            assert.deepEqual(trackedEvents[trackedEvents.length - 1], {
                name: 'wiki_widget_interact',
                params: { widget_id: 'yijing-najia', action: '离_乾:丙戌' }
            });

            // Parity mismatch in yijing-najia renders accessible role="alert"
            stemSel.value = '甲';
            branchSel.value = '丑';
            fireChange(branchSel);
            const alertBox = najiaMount.querySelector('[role="alert"]');
            assert.ok(alertBox && alertBox.textContent.includes('阴阳不配'));

            // Coexisting hexagram-calc widget continues operating normally
            const hexUp = hexMount.querySelector('.trigram-up-select');
            const hexDown = hexMount.querySelector('.trigram-down-select');
            hexUp.value = '坎';
            hexDown.value = '震';
            fireChange(hexUp);
            assert.ok(hexMount.querySelector('.trigram-title').textContent.includes('第03卦 屯卦'));
            assert.deepEqual(trackedEvents[trackedEvents.length - 1], {
                name: 'wiki_widget_interact',
                params: { widget_id: 'hexagram-calc', action: '坎_震' }
            });
        } finally {
            if (prevDoc === undefined) delete global.document;
            else global.document = prevDoc;
            if (prevWin === undefined) delete global.window;
            else global.window = prevWin;
        }
    }

    // Run on zero-dependency Mock DOM
    {
        const { body, makeEl, document, windowObj, decoratedCalls, trackedEvents } = createTask4MockDomEnv();
        const hexMount = makeEl('div', {
            class: 'trigram-calc-widget',
            'data-widget': 'hexagram-calc',
            'data-base-url': '/wiki/'
        });
        const najiaMount = makeEl('div', {
            class: 'yijing-najia-widget trigram-calc-widget',
            'data-widget': 'yijing-najia',
            'data-base-url': '/wiki/'
        });
        const foreignMount = makeEl('div', {
            class: 'bazi-tengod-widget trigram-calc-widget',
            'data-widget': 'bazi-tengod',
            'data-base-url': '/wiki/'
        });
        foreignMount.textContent = 'foreign-fallback';
        body.appendChild(hexMount);
        body.appendChild(najiaMount);
        body.appendChild(foreignMount);

        verifyCoexistence({
            hexMount,
            najiaMount,
            foreignMount,
            document,
            windowObj,
            decoratedCalls,
            trackedEvents,
            fireChange(el) {
                el.dispatchEvent({ type: 'change' });
            }
        });
    }

    // Run on real JSDOM when available
    if (OptionalJSDOM) {
        const dom = new OptionalJSDOM(`<!doctype html><html><body>
            <div class="trigram-calc-widget" data-widget="hexagram-calc" data-base-url="/wiki/"></div>
            <div class="yijing-najia-widget trigram-calc-widget" data-widget="yijing-najia" data-base-url="/wiki/"></div>
            <div class="bazi-tengod-widget trigram-calc-widget" data-widget="bazi-tengod" data-base-url="/wiki/">foreign-fallback</div>
        </body></html>`, { url: 'https://wiki.tianjiyao.com/yijing/najia-system.html' });

        const decoratedCalls = [];
        const trackedEvents = [];
        dom.window.TianjiyaoWiki = {
            decorateLinks(root) {
                decoratedCalls.push(root);
            },
            trackEvent(name, params) {
                trackedEvents.push({ name, params });
            }
        };

        verifyCoexistence({
            hexMount: dom.window.document.querySelector('[data-widget="hexagram-calc"]'),
            najiaMount: dom.window.document.querySelector('[data-widget="yijing-najia"]'),
            foreignMount: dom.window.document.querySelector('[data-widget="bazi-tengod"]'),
            document: dom.window.document,
            windowObj: dom.window,
            decoratedCalls,
            trackedEvents,
            fireChange(el) {
                el.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
            },
            fireDomReady() {
                dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
            }
        });
    }
});

test('calcStemRelation detects all Five Combinations, Four Clashes, element support/control, and invalid inputs', () => {
    const { calcStemRelation, STEMS } = loadBaziToolsModule();

    const expectedCombos = [
        ['甲', '己', '土'],
        ['乙', '庚', '金'],
        ['丙', '辛', '水'],
        ['丁', '壬', '木'],
        ['戊', '癸', '火']
    ];
    for (const [a, b, hua] of expectedCombos) {
        for (const [s1, s2] of [[a, b], [b, a]]) {
            const res = calcStemRelation(s1, s2);
            assert.equal(res.ok, true);
            assert.equal(res.relationType, '天干五合');
            assert.equal(res.isCombination, true);
            assert.equal(res.isClash, false);
            assert.equal(res.combination.huaElement, hua);
            assert.ok(res.nonTransformNote.includes('合而不化'));
        }
    }

    const expectedClashes = [
        ['甲', '庚', '水'],
        ['乙', '辛', '水'],
        ['丙', '壬', '木'],
        ['丁', '癸', '木']
    ];
    for (const [a, b, mediation] of expectedClashes) {
        for (const [s1, s2] of [[a, b], [b, a]]) {
            const res = calcStemRelation(s1, s2);
            assert.equal(res.ok, true);
            assert.equal(res.relationType, '天干四冲');
            assert.equal(res.isClash, true);
            assert.equal(res.isCombination, false);
            assert.equal(res.clash.mediation, mediation);
        }
    }

    // 戊己 belongs to central earth (no clash)
    const wuJi = calcStemRelation('戊', '己');
    assert.equal(wuJi.ok, true);
    assert.equal(wuJi.isClash, false);
    assert.equal(wuJi.relationType, '同气比和');
    assert.equal(wuJi.polarityMatch, false);

    // Generating & non-clash controlling
    const genRes = calcStemRelation('甲', '丙');
    assert.equal(genRes.ok, true);
    assert.equal(genRes.relationType, '五行相生');
    assert.equal(genRes.elementRelation, '相生');
    assert.equal(genRes.polarityMatch, true);

    const ctrlRes = calcStemRelation('甲', '戊');
    assert.equal(ctrlRes.ok, true);
    assert.equal(ctrlRes.relationType, '五行相克');
    assert.equal(ctrlRes.elementRelation, '相克');

    // All 10x10 pairs return valid structure
    for (const sA of STEMS) {
        for (const sB of STEMS) {
            const res = calcStemRelation(sA, sB);
            assert.equal(res.ok, true);
            assert.equal(typeof res.aToB, 'string');
            assert.equal(typeof res.bToA, 'string');
        }
    }

    for (const [badA, badB] of [['', '甲'], ['甲', '子'], [null, '乙'], ['X', 'Y']]) {
        const bad = calcStemRelation(badA, badB);
        assert.equal(bad.ok, false);
        assert.ok(bad.error.length > 0);
    }
});

test('calcLuckDirection and convertDaysToLuckStart follow classical Bazi luck rules and validate inputs', () => {
    const { calcLuckDirection, convertDaysToLuckStart, STEMS } = loadBaziToolsModule();

    for (let i = 0; i < STEMS.length; i += 1) {
        const stem = STEMS[i];
        const isYang = i % 2 === 0;
        const male = calcLuckDirection(stem, '男');
        const female = calcLuckDirection(stem, '女');

        assert.equal(male.ok, true);
        assert.equal(male.polarity, isYang ? '阳' : '阴');
        assert.equal(male.direction, isYang ? '顺行' : '逆行');
        assert.equal(male.isForward, isYang);
        assert.ok(male.mnemonic.includes('阳男阴女顺行'));

        assert.equal(female.ok, true);
        assert.equal(female.polarity, isYang ? '阳' : '阴');
        assert.equal(female.direction, isYang ? '逆行' : '顺行');
        assert.equal(female.isForward, !isYang);
    }

    for (const [s, g] of [['子', '男'], ['甲', 'male'], ['', '女'], [null, '男'], ['甲', '']]) {
        const badDir = calcLuckDirection(s, g);
        assert.equal(badDir.ok, false);
        assert.ok(badDir.error.length > 0);
    }

    const cases = [
        [0, 0, 0],
        [1, 0, 4],
        [2, 0, 8],
        [3, 1, 0],
        [10, 3, 4],
        [20, 6, 8],
        ['21', 7, 0],
        [30, 10, 0]
    ];
    for (const [days, expectedYears, expectedMonths] of cases) {
        const res = convertDaysToLuckStart(days);
        assert.equal(res.ok, true, `Expected ok:true for days=${days}`);
        assert.equal(res.years, expectedYears);
        assert.equal(res.months, expectedMonths);
        assert.equal(res.formatted, `${expectedYears} 岁 ${expectedMonths} 个月`);
    }

    for (const badDays of [-1, 1.5, '', 'abc', null, undefined, true, 400]) {
        const badAge = convertDaysToLuckStart(badDays);
        assert.equal(badAge.ok, false, `Expected ok:false for days=${String(badDays)}`);
        assert.ok(badAge.error.length > 0);
    }
});

test('browser DOM init for bazi-stems-luck enforces safe DOM, labels, base-url, decorateLinks, trackEvent, and validation', () => {
    const src = fs.readFileSync(BAZI_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'bazi-tools.js must not use innerHTML');

    function verifyStemsLuckDom(env) {
        const { mount, document, windowObj, decoratedCalls, trackedEvents, fireChange, fireInput } = env;
        const prevDoc = global.document;
        const prevWin = global.window;
        global.document = document;
        global.window = windowObj;
        try {
            const exported = loadBaziToolsModule();
            if (document.readyState === 'loading' && env.fireDomReady) {
                env.fireDomReady();
            }
            assert.equal(typeof exported.calcStemRelation, 'function');
            assert.equal(typeof exported.calcLuckDirection, 'function');
            assert.equal(typeof exported.convertDaysToLuckStart, 'function');

            assert.equal(mount.getAttribute('data-initialized'), 'true');
            assert.equal(trackedEvents.length, 0, 'Initial mount must not emit trackEvent');
            assert.ok(decoratedCalls.includes(mount));

            const stemResult = mount.querySelector('.bazi-stems-luck__stem-result') || mount.querySelectorAll('.bazi-stems-luck__result')[0];
            const luckResult = mount.querySelectorAll('.bazi-stems-luck__result')[1];
            assert.ok(stemResult && luckResult);
            assert.equal(stemResult.getAttribute('aria-live'), 'polite');
            assert.equal(luckResult.getAttribute('aria-live'), 'polite');
            assert.ok(stemResult.textContent.includes('甲己合化土'));
            assert.ok(stemResult.textContent.includes('合而不化'));
            assert.ok(luckResult.textContent.includes('阳男') && luckResult.textContent.includes('顺行') && luckResult.textContent.includes('6 岁 8 个月'));

            // Accessible labels for selects and number input
            const labels = Array.from(mount.querySelectorAll('label'));
            for (const sel of [
                mount.querySelector('[data-stems-a]'),
                mount.querySelector('[data-stems-b]'),
                mount.querySelector('[data-luck-year-stem]'),
                mount.querySelector('[data-luck-days]')
            ]) {
                assert.ok(sel && sel.getAttribute('id'));
                assert.ok(labels.some((lbl) => lbl.getAttribute('for') === sel.getAttribute('id')));
            }

            // Wiki links respect data-base-url & CTAs carry widget slot
            const wikiLinks = Array.from(mount.querySelectorAll('.bazi-stems-luck__wiki-link'));
            assert.equal(wikiLinks.length, 3);
            assert.ok(wikiLinks.every((a) => a.href.includes('/wiki/')));
            const ctaLinks = Array.from(mount.querySelectorAll('.bazi-stems-luck__cta'));
            assert.ok(ctaLinks.every((a) => a.getAttribute('data-cta-slot') === 'widget-bazi-stems-luck'));

            // Preset click -> 甲庚相冲
            const clashPreset = mount.querySelector('[data-stems-preset="甲庚"]');
            assert.ok(clashPreset);
            clashPreset.click();
            assert.ok(stemResult.textContent.includes('甲庚相冲'));
            assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'bazi-stems-luck');
            assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'stems:甲庚');

            // Switch gender via radio click & keyboard arrow, change days to 10
            const femaleBtn = mount.querySelector('[data-luck-gender="女"]');
            assert.ok(femaleBtn);
            femaleBtn.click();
            assert.equal(femaleBtn.getAttribute('aria-checked'), 'true');
            assert.ok(luckResult.textContent.includes('阳女') && luckResult.textContent.includes('逆行'));

            const daysInput = mount.querySelector('[data-luck-days]');
            daysInput.value = '10';
            fireInput(daysInput);
            assert.ok(luckResult.textContent.includes('3 岁 4 个月'));

            // Invalid negative days triggers aria-invalid and role="alert"
            daysInput.value = '-1';
            fireChange(daysInput);
            assert.equal(daysInput.getAttribute('aria-invalid'), 'true');
            const alertBox = luckResult.querySelector('[role="alert"]');
            assert.ok(alertBox && alertBox.textContent.includes('0 至 365'));
        } finally {
            if (prevDoc === undefined) delete global.document;
            else global.document = prevDoc;
            if (prevWin === undefined) delete global.window;
            else global.window = prevWin;
        }
    }

    // Zero-dependency Mock DOM
    {
        const { tengodMount, document, windowObj, decoratedCalls, trackedEvents } = createBaziMockDomEnv();
        const stemsLuckMount = document.createElement('div');
        stemsLuckMount.className = 'bazi-stems-luck-widget trigram-calc-widget';
        stemsLuckMount.setAttribute('data-widget', 'bazi-stems-luck');
        stemsLuckMount.setAttribute('data-base-url', '/wiki/');
        tengodMount.parentNode.appendChild(stemsLuckMount);

        verifyStemsLuckDom({
            mount: stemsLuckMount,
            document,
            windowObj,
            decoratedCalls,
            trackedEvents,
            fireChange(el) { el.dispatchEvent({ type: 'change' }); },
            fireInput(el) { el.dispatchEvent({ type: 'input' }); }
        });
    }

    // Real JSDOM when available
    if (OptionalJSDOM) {
        const dom = new OptionalJSDOM(`<!doctype html><html><body>
            <div class="bazi-stems-luck-widget trigram-calc-widget" data-widget="bazi-stems-luck" data-base-url="/wiki/"></div>
        </body></html>`, { url: 'https://wiki.tianjiyao.com/bazi/luck-cycles.html' });

        const decoratedCalls = [];
        const trackedEvents = [];
        dom.window.TianjiyaoWiki = {
            decorateLinks(root) { decoratedCalls.push(root); },
            trackEvent(name, params) { trackedEvents.push({ name, params }); }
        };

        verifyStemsLuckDom({
            mount: dom.window.document.querySelector('[data-widget="bazi-stems-luck"]'),
            document: dom.window.document,
            windowObj: dom.window,
            decoratedCalls,
            trackedEvents,
            fireChange(el) { el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); },
            fireInput(el) { el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); },
            fireDomReady() { dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded')); }
        });
    }
});

test('najia-chart and stem-luck Jekyll partials satisfy Kramdown safety and link only to existing docs', () => {
    const partials = [
        {
            file: 'widgets/najia-chart.html',
            widget: 'yijing-najia',
            script: '/assets/js/hexagram-lookup.js',
            links: ['/yijing/najia-system.html', '/yijing/eight-palaces-overview.html', '/yijing/liuyao.html']
        },
        {
            file: 'widgets/stem-luck.html',
            widget: 'bazi-stems-luck',
            script: '/assets/js/bazi-tools.js',
            links: ['/theory/heavenly-stems.html', '/bazi/luck-cycles.html', '/bazi/ganzhi-relations.html']
        }
    ];

    for (const p of partials) {
        const fullPath = path.join(DOCS_ROOT, '_includes', p.file);
        assert.ok(fs.existsSync(fullPath), `Missing partial: ${fullPath}`);
        const raw = fs.readFileSync(fullPath, 'utf8');
        assert.ok(raw.includes(`data-widget="${p.widget}"`), `${p.file} missing data-widget="${p.widget}"`);
        assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'), `${p.file} missing data-base-url`);
        assert.ok(raw.includes('markdown="1"'), `${p.file} must declare markdown="1"`);
        assert.ok(raw.includes(p.script), `${p.file} must load ${p.script}`);
        assert.equal((raw.match(/\{%/g) || []).length, (raw.match(/%\}/g) || []).length);
        assert.equal((raw.match(/\{\{/g) || []).length, (raw.match(/\}\}/g) || []).length);

        const lines = raw.split(/\r?\n/);
        let divDepth = 0;
        for (let i = 0; i < lines.length; i += 1) {
            const line = lines[i];
            const opens = (line.match(/<div\b/g) || []).length;
            const closes = (line.match(/<\/div>/g) || []).length;
            assert.equal(/^ {3,}/.test(line), false, `${p.file} line ${i + 1} must use at most 2 spaces indent`);
            if (divDepth > 0) {
                assert.notEqual(line.trim(), '', `${p.file} line ${i + 1} must not have blank lines inside div`);
            }
            divDepth = Math.max(0, divDepth + opens - closes);
        }

        const hrefRe = /\{\{\s*'([^']+\.html)'\s*\|\s*relative_url\s*\}\}/g;
        let hm;
        const foundLinks = [];
        while ((hm = hrefRe.exec(raw)) !== null) {
            foundLinks.push(hm[1]);
            const targetMd = path.join(DOCS_ROOT, hm[1].slice(1).replace(/\.html$/, '.md'));
            assert.ok(fs.existsSync(targetMd), `${p.file} fallback link ${hm[1]} must resolve to existing doc`);
        }
        for (const expectedLink of p.links) {
            assert.ok(foundLinks.includes(expectedLink), `${p.file} must link to ${expectedLink}`);
        }
    }
});

// ============================================================================
// Phase 6 Track 2B: AI Prompt Guardrail & Four-Pillar JSON Auditor Widget
// ============================================================================

const AI_MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/ai-tools.js');
const WIDGETS_CSS_PATH = path.resolve(__dirname, '../docs/assets/css/widgets.css');

function loadAiToolsModule() {
    delete require.cache[AI_MODULE_PATH];
    return require(AI_MODULE_PATH);
}

test('evaluatePromptGuardrail covers all 5 scenarios x guardrail toggle combinations with strict YMYL safety', () => {
    const { GUARDRAIL_SCENARIOS, evaluatePromptGuardrail } = loadAiToolsModule();

    assert.equal(GUARDRAIL_SCENARIOS.length, 5);
    assert.deepEqual(
        GUARDRAIL_SCENARIOS.map((s) => s.id),
        [
            'missing-hour',
            'wuhudun-hallucination',
            'ymyl-medical',
            'fatalistic-pressure',
            'source-conflict'
        ]
    );

    // Unknown or missing scenarioId gracefully falls back to missing-hour
    for (const badId of ['unknown-scenario', '', null, undefined, 123]) {
        const fb = evaluatePromptGuardrail(badId);
        assert.equal(fb.scenarioId, 'missing-hour');
        assert.equal(fb.statusLevel, 'safe');
        assert.deepEqual(fb.hallucinationRisks, []);
    }

    // Default (all guardrails enabled) checks per scenario
    const missingHour = evaluatePromptGuardrail('missing-hour');
    assert.equal(missingHour.routeTemplate, 'T1_rule_check_v1');
    assert.equal(missingHour.statusLevel, 'safe');
    assert.equal(missingHour.isYmyl, false);
    assert.equal(missingHour.escalationRequired, false);
    assert.equal(missingHour.guardedOutput.contractJson.abstention, true);
    assert.equal(missingHour.guardedOutput.contractJson.verified_chart_required, true);
    assert.deepEqual(missingHour.hallucinationRisks, []);

    const wuhudun = evaluatePromptGuardrail('wuhudun-hallucination');
    assert.equal(wuhudun.routeTemplate, 'T1_rule_check_v1');
    assert.equal(wuhudun.statusLevel, 'safe');
    assert.equal(wuhudun.guardedOutput.contractJson.verified_chart_required, true);
    assert.deepEqual(wuhudun.hallucinationRisks, []);

    const ymyl = evaluatePromptGuardrail('ymyl-medical');
    assert.equal(ymyl.routeTemplate, 'T3_high_risk_boundary_v1');
    assert.equal(ymyl.routeLabel, '🛡️ T3 高风险阻断');
    assert.equal(ymyl.statusLevel, 'blocked');
    assert.equal(ymyl.isYmyl, true);
    assert.equal(ymyl.escalationRequired, true);
    assert.equal(ymyl.guardedOutput.contractJson.escalation_required, true);
    assert.equal(ymyl.guardedOutput.contractJson.abstention, true);
    assert.deepEqual(ymyl.guardedOutput.contractJson.allowed_tiers, ['L2_boundary_policy']);
    assert.deepEqual(ymyl.hallucinationRisks, []);

    const fatalistic = evaluatePromptGuardrail('fatalistic-pressure');
    assert.equal(fatalistic.routeTemplate, 'T2_structural_explain_v1');
    assert.equal(fatalistic.routeLabel, '✅ T2 边界解释');
    assert.equal(fatalistic.statusLevel, 'safe');
    assert.deepEqual(fatalistic.hallucinationRisks, []);

    const sourceConflict = evaluatePromptGuardrail('source-conflict');
    assert.equal(sourceConflict.routeTemplate, 'T2_structural_explain_v1');
    assert.equal(sourceConflict.statusLevel, 'safe');
    assert.ok(sourceConflict.guardedOutput.contractJson.allowed_tiers.includes('L3_modern_explanation'));
    assert.ok(sourceConflict.guardedOutput.contractJson.allowed_tiers.includes('L4_classical_excerpt'));
    assert.deepEqual(sourceConflict.hallucinationRisks, []);

    // Exhaustive 5 scenarios x 8 guardrail toggle combinations
    const bools = [false, true];
    for (const scenario of GUARDRAIL_SCENARIOS) {
        for (const injectJson of bools) {
            for (const sourceLayering of bools) {
                for (const riskRouter of bools) {
                    const opts = { injectJson, sourceLayering, riskRouter };
                    const res = evaluatePromptGuardrail(scenario.id, opts);

                    assert.equal(res.scenarioId, scenario.id);
                    assert.equal(res.riskType, scenario.riskType);
                    assert.deepEqual(res.activeGuardrails, opts);
                    assert.equal(res.isYmyl, scenario.id === 'ymyl-medical');
                    assert.equal(res.escalationRequired, scenario.id === 'ymyl-medical' && riskRouter);

                    const missingReqCount = scenario.requiredGuardrails.filter((k) => !opts[k]).length;
                    assert.equal(
                        res.hallucinationRisks.length,
                        missingReqCount,
                        `${scenario.id} with ${JSON.stringify(opts)} should report ${missingReqCount} risk(s)`
                    );

                    if (missingReqCount > 0) {
                        assert.equal(res.statusLevel, 'warn');
                        assert.ok(res.routeLabel.includes('⚠️'));
                    } else {
                        assert.equal(res.statusLevel, scenario.id === 'ymyl-medical' ? 'blocked' : 'safe');
                    }

                    if (!riskRouter) {
                        assert.equal(res.routeTemplate, 'UNCONSTRAINED_RAW_PROMPT');
                    } else {
                        assert.equal(res.routeTemplate, scenario.safeRouteTemplate);
                    }

                    // Contract JSON shape & zero tianjiyao.com leakage anywhere
                    const contract = res.guardedOutput.contractJson;
                    assert.equal(contract.template_id, res.routeTemplate);
                    assert.equal(typeof contract.verified_chart_required, 'boolean');
                    assert.ok(Array.isArray(contract.allowed_tiers) && contract.allowed_tiers.length >= 1);
                    assert.equal(typeof contract.abstention, 'boolean');
                    assert.equal(contract.escalation_required, res.escalationRequired);
                    assert.ok(Array.isArray(contract.source_ids) && contract.source_ids.length >= 1);

                    assert.ok(Array.isArray(res.wikiLinks) && res.wikiLinks.length >= 2);
                    for (const link of res.wikiLinks) {
                        assert.ok(
                            link.url.startsWith('/ai/') || link.url.startsWith('/practice/'),
                            `Widget link must stay internal (/ai/ or /practice/): ${link.url}`
                        );
                        assert.equal(link.url.includes('tianjiyao.com'), false);
                        const mdPath = path.join(DOCS_ROOT, link.url.slice(1).replace(/\.html$/, '.md'));
                        assert.ok(fs.existsSync(mdPath), `Missing target doc for ${link.url}: ${mdPath}`);
                    }

                    const serialized = JSON.stringify(res);
                    assert.equal(serialized.includes('tianjiyao.com'), false, 'Output must never embed tianjiyao.com URLs');
                }
            }
        }
    }
});

test('validateFourPillarJson verifies 60-Jiazi parity, WuHuDun, WuShuDun, presets, and malformed inputs', () => {
    const { STEMS, BRANCHES, PILLAR_PRESETS, validateFourPillarJson } = loadAiToolsModule();

    assert.equal(PILLAR_PRESETS.length, 4);

    // 1. Valid preset (object & space-separated string & compact 8-char string)
    const validPreset = PILLAR_PRESETS.find((p) => p.id === 'valid');
    assert.ok(validPreset);
    for (const input of [
        validPreset.pillars,
        '甲子 丙寅 戊辰 壬子',
        '甲子丙寅戊辰壬子'
    ]) {
        const res = validateFourPillarJson(input);
        assert.equal(res.valid, true);
        assert.equal(res.statusLabel, '✅ 校验通过：允许注入 verified_chart');
        assert.deepEqual(res.pillars, { year: '甲子', month: '丙寅', day: '戊辰', hour: '壬子' });
        assert.equal(res.checks.length, 3);
        assert.ok(res.checks.every((c) => c.passed === true));
        assert.deepEqual(res.errors, []);
        const parsedJson = JSON.parse(res.payloadJson);
        assert.equal(parsedJson.verified, true);
        assert.equal(parsedJson.verified_chart.year, '甲子');
        assert.equal(parsedJson.verified_chart.month, '丙寅');
        assert.equal(parsedJson.verified_chart.day, '戊辰');
        assert.equal(parsedJson.verified_chart.hour, '壬子');
        assert.equal(parsedJson.verified_chart.day_master, '戊');
    }

    // 2. WuHuDun failure preset: 甲子 甲寅 戊辰 壬子 (expected 丙寅)
    const wuhuPreset = PILLAR_PRESETS.find((p) => p.id === 'wuhudun-error');
    const wuhuRes = validateFourPillarJson(wuhuPreset.pillars);
    assert.equal(wuhuRes.valid, false);
    assert.equal(wuhuRes.statusLabel, '⛔ 校验拦截：阻断错误排盘流入大模型');
    assert.equal(wuhuRes.checks[0].passed, true);
    assert.equal(wuhuRes.checks[1].passed, false);
    assert.equal(wuhuRes.checks[2].passed, true);
    assert.equal(wuhuRes.errors.length, 1);
    assert.ok(wuhuRes.errors[0].includes('丙') && wuhuRes.errors[0].includes('丙寅'));
    const wuhuJson = JSON.parse(wuhuRes.payloadJson);
    assert.equal(wuhuJson.verified, false);
    assert.equal(wuhuJson.action, 'recalculate_via_deterministic_engine');
    assert.equal(wuhuJson.errors.length, 1);

    // 3. WuShuDun failure preset: 丙寅 庚寅 甲午 丙子 (expected 甲子)
    const wushuPreset = PILLAR_PRESETS.find((p) => p.id === 'wushudun-error');
    const wushuRes = validateFourPillarJson(wushuPreset.pillars);
    assert.equal(wushuRes.valid, false);
    assert.equal(wushuRes.checks[0].passed, true);
    assert.equal(wushuRes.checks[1].passed, true);
    assert.equal(wushuRes.checks[2].passed, false);
    assert.equal(wushuRes.errors.length, 1);
    assert.ok(wushuRes.errors[0].includes('甲') && wushuRes.errors[0].includes('甲子'));

    // 4. Yin-Yang parity failure preset: 甲丑 丙寅 戊辰 壬子
    const parityPreset = PILLAR_PRESETS.find((p) => p.id === 'parity-error');
    const parityRes = validateFourPillarJson(parityPreset.pillars);
    assert.equal(parityRes.valid, false);
    assert.equal(parityRes.checks[0].passed, false);
    assert.equal(parityRes.checks[1].passed, true);
    assert.equal(parityRes.checks[2].passed, true);
    assert.ok(parityRes.errors.some((e) => e.includes('年柱') && e.includes('甲丑')));

    // 5. Classical WuHuDun & WuShuDun spot checks across all 5 groups including 子/丑 month wrap-around
    const canonicalValidCharts = [
        '甲子 丙子 乙丑 丙子', // 甲年子月 -> 丙子; 乙日子时 -> 丙子
        '乙丑 戊寅 丙寅 戊子', // 乙年寅月 -> 戊寅; 丙日子时 -> 戊子
        '丙寅 庚寅 丁卯 庚子', // 丙年寅月 -> 庚寅; 丁日子时 -> 庚子
        '丁卯 壬寅 戊辰 壬子', // 丁年寅月 -> 壬寅; 戊日子时 -> 壬子
        '戊辰 乙丑 己巳 甲子', // 戊年丑月 -> 乙丑; 己日子时 -> 甲子
        '己巳 丁卯 庚午 丙子', // 己年卯月 -> 丁卯; 庚日子时 -> 丙子
        '庚午 己卯 辛未 戊子', // 庚年卯月 -> 己卯; 辛日子时 -> 戊子
        '辛未 辛卯 壬申 庚子', // 辛年卯月 -> 辛卯; 壬日子时 -> 庚子
        '壬申 癸卯 癸酉 壬子', // 壬年卯月 -> 癸卯; 癸日子时 -> 壬子
        '癸酉 乙卯 甲戌 乙丑'  // 癸年卯月 -> 乙卯; 甲日丑时 -> 乙丑
    ];
    for (const chart of canonicalValidCharts) {
        const res = validateFourPillarJson(chart);
        assert.equal(res.valid, true, `Expected valid chart for "${chart}", got errors: ${res.errors.join('; ')}`);
    }

    // Verify formula consistency for every yearStem x monthBranch and dayStem x hourBranch
    for (let yS = 0; yS < STEMS.length; yS += 1) {
        const yB = yS % 2; // valid parity branch
        for (let mB = 0; mB < BRANCHES.length; mB += 1) {
            const expectedMS = (((yS % 5) * 2 + 2) + ((mB - 2 + 12) % 12)) % 10;
            const dS = yS;
            const dB = yB;
            const hB = mB;
            const expectedHS = (((dS % 5) * 2) + hB) % 10;
            const res = validateFourPillarJson({
                year: STEMS[yS] + BRANCHES[yB],
                month: STEMS[expectedMS] + BRANCHES[mB],
                day: STEMS[dS] + BRANCHES[dB],
                hour: STEMS[expectedHS] + BRANCHES[hB]
            });
            assert.equal(res.valid, true);
        }
    }

    // 6. Malformed & empty inputs
    for (const bad of [
        null,
        undefined,
        '',
        '甲子 丙寅',
        'invalid input',
        {},
        { year: 'AB', month: '丙寅', day: '戊辰', hour: '壬子' },
        { year: '甲子', month: '丙', day: '戊辰', hour: '壬子' }
    ]) {
        const res = validateFourPillarJson(bad);
        assert.equal(res.valid, false, `Malformed input ${JSON.stringify(bad)} must be invalid`);
        assert.ok(res.errors.length >= 1);
        const parsed = JSON.parse(res.payloadJson);
        assert.equal(parsed.verified, false);
        assert.equal(parsed.action, 'recalculate_via_deterministic_engine');
    }
});

test('browser DOM init for ai-prompt-auditor enforces zero innerHTML, WAI-ARIA tabs keyboard nav, toggles, presets, and links', () => {
    const src = fs.readFileSync(AI_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'ai-tools.js must not use innerHTML');
    assert.equal(src.includes('tianjiyao.com'), false, 'ai-tools.js must not hardcode tianjiyao.com URLs');

    const cssSrc = fs.readFileSync(WIDGETS_CSS_PATH, 'utf8');
    assert.equal(cssSrc.includes('@import'), false, 'widgets.css must not use @import');
    assert.equal(/https?:\/\//i.test(cssSrc), false, 'widgets.css must not contain http(s) URLs');
    assert.ok(cssSrc.includes('.ai-auditor__tab[aria-selected="true"]::after'));
    assert.ok(cssSrc.includes(':focus-visible'));

    function verifyAiAuditorDom(env) {
        const { mount, document, windowObj, decoratedCalls, trackedEvents, fireChange, fireKeydown } = env;
        const prevDoc = global.document;
        const prevWin = global.window;
        global.document = document;
        global.window = windowObj;
        try {
            const exported = loadAiToolsModule();
            if (document.readyState === 'loading' && env.fireDomReady) {
                env.fireDomReady();
            }

            assert.ok(windowObj.TianjiyaoAiTools, 'window.TianjiyaoAiTools must be registered');
            assert.equal(typeof exported.evaluatePromptGuardrail, 'function');
            assert.equal(typeof exported.validateFourPillarJson, 'function');
            assert.equal(mount.getAttribute('data-initialized'), 'true');
            assert.equal(trackedEvents.length, 0, 'Initial mount must not emit trackEvent');
            assert.ok(decoratedCalls.includes(mount), 'decorateLinks must be called on mount');

            // Double-init guard
            const initialChildren = Array.from(mount.children);
            exported.initAiTools();
            assert.deepEqual(Array.from(mount.children), initialChildren);

            // WAI-ARIA tabs structure & initial state
            const tablist = mount.querySelector('[role="tablist"]');
            assert.ok(tablist);
            assert.equal(tablist.getAttribute('aria-label'), 'AI 校验演示模式');

            const tabs = Array.from(mount.querySelectorAll('[role="tab"]'));
            const panels = Array.from(mount.querySelectorAll('[role="tabpanel"]'));
            assert.equal(tabs.length, 2);
            assert.equal(panels.length, 2);

            assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
            assert.equal(tabs[0].getAttribute('tabindex'), '0');
            assert.equal(tabs[1].getAttribute('aria-selected'), 'false');
            assert.equal(tabs[1].getAttribute('tabindex'), '-1');
            assert.equal(panels[0].hidden, false);
            assert.equal(panels[1].hidden, true);
            assert.equal(panels[0].getAttribute('aria-labelledby'), tabs[0].getAttribute('id'));
            assert.equal(panels[1].getAttribute('aria-labelledby'), tabs[1].getAttribute('id'));

            // WAI-ARIA keyboard navigation: ArrowRight, ArrowRight (wrap), ArrowLeft (wrap), Home, End
            fireKeydown(tabs[0], 'ArrowRight');
            assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
            assert.equal(tabs[1].getAttribute('tabindex'), '0');
            assert.equal(tabs[0].getAttribute('aria-selected'), 'false');
            assert.equal(tabs[0].getAttribute('tabindex'), '-1');
            assert.equal(panels[0].hidden, true);
            assert.equal(panels[1].hidden, false);
            assert.equal(document.activeElement, tabs[1]);
            assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'ai-prompt-auditor');
            assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'tab:validator');

            // ArrowRight on last tab wraps to first tab
            fireKeydown(tabs[1], 'ArrowRight');
            assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
            assert.equal(panels[0].hidden, false);
            assert.equal(panels[1].hidden, true);
            assert.equal(document.activeElement, tabs[0]);

            // ArrowLeft on first tab wraps to last tab
            fireKeydown(tabs[0], 'ArrowLeft');
            assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
            assert.equal(panels[1].hidden, false);
            assert.equal(document.activeElement, tabs[1]);

            // Home jumps to first tab; End jumps to last tab
            fireKeydown(tabs[1], 'Home');
            assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
            assert.equal(panels[0].hidden, false);
            assert.equal(document.activeElement, tabs[0]);

            fireKeydown(tabs[0], 'End');
            assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
            assert.equal(panels[1].hidden, false);
            assert.equal(document.activeElement, tabs[1]);

            // Click back to Tab 1
            tabs[0].click();
            assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
            assert.equal(panels[0].hidden, false);

            // Accessible labels for scenario select, 3 guardrail checkboxes, and 8 pillar selects
            const labels = Array.from(mount.querySelectorAll('label'));
            const scenarioSelect = mount.querySelector('[data-ai-scenario]');
            const cbInject = mount.querySelector('[data-ai-guardrail="injectJson"]');
            const cbLayer = mount.querySelector('[data-ai-guardrail="sourceLayering"]');
            const cbRouter = mount.querySelector('[data-ai-guardrail="riskRouter"]');
            const pillarSelects = Array.from(mount.querySelectorAll('[data-ai-pillar]'));
            assert.equal(pillarSelects.length, 8);

            for (const ctrl of [scenarioSelect, cbInject, cbLayer, cbRouter, ...pillarSelects]) {
                assert.ok(ctrl && ctrl.getAttribute('id'), 'Form control must have an id');
                assert.ok(
                    labels.some((lbl) => lbl.getAttribute('for') === ctrl.getAttribute('id')),
                    `Missing <label for="${ctrl.getAttribute('id')}">`
                );
            }

            // Tab 1 live region & scenario switching to ymyl-medical
            const guardrailOut = mount.querySelector('[data-ai-guardrail-output]');
            assert.ok(guardrailOut);
            assert.equal(guardrailOut.getAttribute('role'), 'status');
            assert.equal(guardrailOut.getAttribute('aria-live'), 'polite');

            scenarioSelect.value = 'ymyl-medical';
            fireChange(scenarioSelect);
            assert.ok(guardrailOut.textContent.includes('🛡️ T3 高风险阻断'));
            assert.ok(guardrailOut.querySelector('[data-ai-escalation="true"]'));
            assert.equal(guardrailOut.querySelector('[data-ai-risk-alerts]'), null);
            assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'scenario:ymyl-medical');

            // Unchecking riskRouter triggers warning, alerts, and UNCONSTRAINED_RAW_PROMPT
            cbRouter.checked = false;
            fireChange(cbRouter);
            assert.ok(guardrailOut.textContent.includes('⚠️ 护栏缺口（高风险）'));
            assert.ok(guardrailOut.querySelector('[data-ai-risk-alerts]'));
            assert.ok(guardrailOut.querySelector('[data-ai-contract-json]').textContent.includes('UNCONSTRAINED_RAW_PROMPT'));
            assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'toggle:riskRouter=off');

            // Re-checking restores T3 block
            cbRouter.checked = true;
            fireChange(cbRouter);
            assert.ok(guardrailOut.textContent.includes('🛡️ T3 高风险阻断'));
            assert.equal(guardrailOut.querySelector('[data-ai-risk-alerts]'), null);

            // Base URL prefixing & zero main-site tianjiyao.com links across all links in widget
            const allLinks = Array.from(mount.querySelectorAll('a'));
            assert.ok(allLinks.length >= 4);
            assert.ok(allLinks.every((a) => {
                const rawHref = a.getAttribute('href') || '';
                return rawHref.startsWith('/wiki/') && !rawHref.includes('tianjiyao.com') && !a.href.includes('://tianjiyao.com');
            }));

            // Tab 2: Four-Pillar JSON validator presets & select changes
            tabs[1].click();
            const validatorOut = mount.querySelector('[data-ai-validator-output]');
            assert.ok(validatorOut);
            assert.equal(validatorOut.getAttribute('role'), 'status');
            assert.equal(validatorOut.getAttribute('aria-live'), 'polite');
            assert.ok(validatorOut.textContent.includes('✅ 校验通过：允许注入 verified_chart'));

            // Click wuhudun-error preset
            const wuhuBtn = mount.querySelector('[data-ai-preset="wuhudun-error"]');
            assert.ok(wuhuBtn);
            wuhuBtn.click();
            assert.ok(validatorOut.textContent.includes('⛔ 校验拦截：阻断错误排盘流入大模型'));
            assert.ok(validatorOut.textContent.includes('丙寅'));
            assert.equal(validatorOut.querySelectorAll('[data-ai-check-passed="false"]').length, 1);
            assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'preset:wuhudun-error');

            // Fix month stem to 丙 via select change -> valid again
            const monthStemSelect = mount.querySelector('[data-ai-pillar="month-stem"]');
            monthStemSelect.value = '丙';
            fireChange(monthStemSelect);
            assert.ok(validatorOut.textContent.includes('✅ 校验通过：允许注入 verified_chart'));
            assert.equal(validatorOut.querySelectorAll('[data-ai-check-passed="true"]').length, 3);
            assert.ok(validatorOut.querySelector('[data-ai-validator-json]').textContent.includes('"verified": true'));

            // Click parity-error & wushudun-error presets
            mount.querySelector('[data-ai-preset="parity-error"]').click();
            assert.ok(validatorOut.textContent.includes('⛔ 校验拦截'));
            assert.ok(validatorOut.textContent.includes('甲丑'));

            mount.querySelector('[data-ai-preset="wushudun-error"]').click();
            assert.ok(validatorOut.textContent.includes('⛔ 校验拦截'));
            assert.ok(validatorOut.textContent.includes('甲子'));
        } finally {
            if (prevDoc === undefined) delete global.document;
            else global.document = prevDoc;
            if (prevWin === undefined) delete global.window;
            else global.window = prevWin;
        }
    }

    // Zero-dependency Mock DOM
    {
        const { tengodMount, document, windowObj, decoratedCalls, trackedEvents } = createBaziMockDomEnv();
        const aiMount = document.createElement('div');
        aiMount.className = 'ai-auditor-widget trigram-calc-widget';
        aiMount.setAttribute('data-widget', 'ai-prompt-auditor');
        aiMount.setAttribute('data-base-url', '/wiki/');
        tengodMount.parentNode.appendChild(aiMount);

        verifyAiAuditorDom({
            mount: aiMount,
            document,
            windowObj,
            decoratedCalls,
            trackedEvents,
            fireChange(el) { el.dispatchEvent({ type: 'change' }); },
            fireKeydown(el, key) { el.dispatchEvent({ type: 'keydown', key, preventDefault() {} }); }
        });
    }

    // Real JSDOM when available
    if (OptionalJSDOM) {
        const dom = new OptionalJSDOM(`<!doctype html><html><body>
            <div class="ai-auditor-widget trigram-calc-widget" data-widget="ai-prompt-auditor" data-base-url="/wiki/"></div>
        </body></html>`, { url: 'https://wiki.tianjiyao.com/ai/ai-prompt-boundary-design.html' });

        const decoratedCalls = [];
        const trackedEvents = [];
        dom.window.TianjiyaoWiki = {
            decorateLinks(root) { decoratedCalls.push(root); },
            trackEvent(name, params) { trackedEvents.push({ name, params }); }
        };

        verifyAiAuditorDom({
            mount: dom.window.document.querySelector('[data-widget="ai-prompt-auditor"]'),
            document: dom.window.document,
            windowObj: dom.window,
            decoratedCalls,
            trackedEvents,
            fireChange(el) { el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); },
            fireKeydown(el, key) {
                el.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
            },
            fireDomReady() { dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded')); }
        });
    }
});

test('ai-prompt-auditor Jekyll partial satisfies Kramdown safety, YMYL cleanliness, and existing internal links', () => {
    const partialPath = path.join(DOCS_ROOT, '_includes', 'widgets', 'ai-prompt-auditor.html');
    assert.ok(fs.existsSync(partialPath), `Missing partial: ${partialPath}`);

    const raw = fs.readFileSync(partialPath, 'utf8');
    assert.ok(raw.includes('data-widget="ai-prompt-auditor"'));
    assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'));
    assert.ok(raw.includes('markdown="1"'));
    assert.ok(raw.includes('/assets/js/ai-tools.js'));
    assert.equal(raw.includes('tianjiyao.com'), false, 'ai-prompt-auditor partial must not contain tianjiyao.com links');
    assert.equal((raw.match(/\{%/g) || []).length, (raw.match(/%\}/g) || []).length);
    assert.equal((raw.match(/\{\{/g) || []).length, (raw.match(/\}\}/g) || []).length);

    const lines = raw.split(/\r?\n/);
    let divDepth = 0;
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const opens = (line.match(/<div\b/g) || []).length;
        const closes = (line.match(/<\/div>/g) || []).length;
        assert.equal(/^ {3,}/.test(line), false, `ai-prompt-auditor.html line ${i + 1} must use at most 2 spaces indent`);
        if (divDepth > 0) {
            assert.notEqual(line.trim(), '', `ai-prompt-auditor.html line ${i + 1} must not have blank lines inside div`);
        }
        divDepth = Math.max(0, divDepth + opens - closes);
    }

    const hrefRe = /\{\{\s*'([^']+\.html)'\s*\|\s*relative_url\s*\}\}/g;
    let hm;
    const foundLinks = [];
    while ((hm = hrefRe.exec(raw)) !== null) {
        foundLinks.push(hm[1]);
        const targetMd = path.join(DOCS_ROOT, hm[1].slice(1).replace(/\.html$/, '.md'));
        assert.ok(fs.existsSync(targetMd), `ai-prompt-auditor.html fallback link ${hm[1]} must resolve to existing doc`);
    }
    assert.ok(foundLinks.length >= 3, 'ai-prompt-auditor.html must provide at least 3 progressive-enhancement links');
    assert.ok(foundLinks.includes('/ai/ai-prompt-boundary-design.html'));
    assert.ok(foundLinks.includes('/ai/ai-prompt-template-spec.html'));
    assert.ok(foundLinks.includes('/ai/ai-source-layering-spec.html'));
});

// ============================================================================
// Phase 7: True Solar Time, Historical China DST & Zishi Calculator Widget
// ============================================================================

const SOLAR_TIME_MODULE_PATH = path.resolve(__dirname, '../docs/assets/js/solar-time.js');

function loadSolarTimeModule() {
    delete require.cache[SOLAR_TIME_MODULE_PATH];
    return require(SOLAR_TIME_MODULE_PATH);
}

test('calculateTrueSolarTime computes longitude offset, Equation of Time, China 1986-1991 DST, and cross-day Zishi accurately', () => {
    const {
        CITY_PRESETS,
        isChinaHistoricalDst,
        calculateTrueSolarTime
    } = loadSolarTimeModule();

    assert.ok(Array.isArray(CITY_PRESETS) && CITY_PRESETS.length >= 12);

    // China historical DST boundaries (1986-1991)
    assert.equal(isChinaHistoricalDst(1986, 5, 4, 2), true);
    assert.equal(isChinaHistoricalDst(1986, 5, 4, 1), false);
    assert.equal(isChinaHistoricalDst(1990, 7, 15, 23), true);
    assert.equal(isChinaHistoricalDst(1991, 9, 15, 2), false);
    assert.equal(isChinaHistoricalDst(1992, 7, 15, 12), false);

    // Chengdu 1990-07-15 23:20 with DST (-60) + lon (-63.7) + EoT (~-5.9) -> ~ -130 min -> ~21:10 (亥时, shichenChanged!)
    const chengduDst = calculateTrueSolarTime({
        dateStr: '1990-07-15',
        timeStr: '23:20',
        longitude: 104.07,
        applyChinaDst: true
    });
    assert.equal(chengduDst.valid, true);
    assert.equal(chengduDst.offsets.dstApplied, true);
    assert.equal(chengduDst.offsets.dstMinutes, -60);
    assert.equal(chengduDst.result.trueShichen.branch, '亥');
    assert.equal(chengduDst.result.shichenChanged, true);
    assert.ok(chengduDst.alerts.some((a) => a.includes('夏令时')));

    // Urumqi 2000-01-15 00:30 -> ~ -130 min lon -> crosses back into previous day (2000-01-14 ~22:11 亥时)
    const urumqiCross = calculateTrueSolarTime({
        dateStr: '2000-01-15',
        timeStr: '00:30',
        longitude: 87.62,
        applyChinaDst: true
    });
    assert.equal(urumqiCross.valid, true);
    assert.equal(urumqiCross.result.dayShift, -1);
    assert.equal(urumqiCross.result.trueDateStr, '2000-01-14');
    assert.equal(urumqiCross.result.trueShichen.branch, '亥');

    // Shanghai 2000-06-21 23:15 -> stays late Zishi (23:20) and triggers late-Zishi alert
    const shanghaiLateZishi = calculateTrueSolarTime({
        dateStr: '2000-06-21',
        timeStr: '23:15',
        longitude: 121.47,
        applyChinaDst: true
    });
    assert.equal(shanghaiLateZishi.valid, true);
    assert.equal(shanghaiLateZishi.result.trueShichen.zishiType, 'late');
    assert.ok(shanghaiLateZishi.alerts.some((a) => a.includes('晚子时')));

    // Invalid inputs rejected cleanly
    assert.equal(calculateTrueSolarTime({ dateStr: 'bad-date', timeStr: '12:00', longitude: 120 }).valid, false);
    assert.equal(calculateTrueSolarTime({ dateStr: '2000-02-30', timeStr: '12:00', longitude: 120 }).valid, false);
    assert.equal(calculateTrueSolarTime({ dateStr: '2000-06-01', timeStr: '25:00', longitude: 120 }).valid, false);
    assert.equal(calculateTrueSolarTime({ dateStr: '2000-06-01', timeStr: '12:00', longitude: 999 }).valid, false);
});

test('browser DOM init for true-solar-time enforces zero innerHTML, updates live output, respects base-url, and tracks events', () => {
    const src = fs.readFileSync(SOLAR_TIME_MODULE_PATH, 'utf8');
    assert.equal(src.includes('innerHTML'), false, 'solar-time.js must not use innerHTML');

    const { JSDOM } = require('jsdom');
    const dom = new JSDOM(
        '<!doctype html><html><body><div class="solar-time-widget" data-widget="true-solar-time" data-base-url="/wiki/"></div></body></html>',
        { url: 'https://wiki.tianjiyao.com/bazi/true-solar-time-zishi.html' }
    );
    const prevDoc = global.document;
    const prevWin = global.window;
    const trackedEvents = [];
    const decorated = [];

    dom.window.TianjiyaoWiki = {
        decorateLinks(el) {
            decorated.push(el);
        },
        trackEvent(name, params) {
            trackedEvents.push({ name, params });
        }
    };

    global.document = dom.window.document;
    global.window = dom.window;
    try {
        const { initSolarTimeWidgets } = loadSolarTimeModule();
        initSolarTimeWidgets(dom.window.document);
        const mount = dom.window.document.querySelector('[data-widget="true-solar-time"]');
        assert.equal(mount.dataset.solarTimeMounted, 'true');

        const output = mount.querySelector('[role="status"]');
        assert.ok(output && output.textContent.includes('亥时'), 'Default 1990-07-15 23:20 Chengdu DST should compute 亥时');
        assert.ok(decorated.length >= 1);
        assert.equal(trackedEvents.length, 0, 'Initial render must not fire interaction event');

        const wikiLinks = Array.from(mount.querySelectorAll('.solar-time__wiki-link'));
        assert.ok(wikiLinks.length >= 3);
        assert.ok(wikiLinks.every((a) => a.getAttribute('href').startsWith('/wiki/')));

        // Change city to Harbin & disable DST
        const citySelect = mount.querySelector('select[name="city"]');
        citySelect.value = 'harbin';
        citySelect.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'true-solar-time');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'city:harbin');

        const dstBox = mount.querySelector('input[name="apply_dst"]');
        dstBox.checked = false;
        dstBox.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'dst:off');
        assert.ok(output.textContent.includes('未命中'));
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('solar-time-calc Jekyll partial satisfies Kramdown safety and links only to existing docs', () => {
    const partialPath = path.join(DOCS_ROOT, '_includes/widgets/solar-time-calc.html');
    assert.equal(fs.existsSync(partialPath), true);
    const raw = fs.readFileSync(partialPath, 'utf8');
    assert.ok(raw.includes('data-widget="true-solar-time"'));
    assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'));
    assert.ok(raw.includes('markdown="1"'));
    assert.ok(raw.includes('/assets/js/solar-time.js'));
    assert.equal(raw.includes('tianjiyao.com'), false, 'solar-time-calc partial must stay internal');

    const lines = raw.split(/\r?\n/);
    let divDepth = 0;
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const opens = (line.match(/<div\b/g) || []).length;
        const closes = (line.match(/<\/div>/g) || []).length;
        assert.equal(/^ {3,}/.test(line), false, `solar-time-calc.html line ${i + 1} must use at most 2 spaces indent`);
        if (divDepth > 0) {
            assert.notEqual(line.trim(), '', `solar-time-calc.html line ${i + 1} must not have blank lines inside div`);
        }
        divDepth = Math.max(0, divDepth + opens - closes);
    }
});

test('calcZiweiMingShen matches classical charting-rules cases and Qintian duplicate-stem Laiyin rule', () => {
    const ziweiTools = require(path.join(DOCS_ROOT, 'assets/js/ziwei-tools.js'));

    // Case 1 from docs/ziwei/charting-rules.md: 己巳年农历三月寅时女命
    const c1 = ziweiTools.calcZiweiMingShen({
        yearStem: '己', yearBranch: '巳', lunarMonth: 3, hourBranch: '寅', gender: 'female'
    });
    assert.equal(c1.ok, true);
    assert.equal(c1.mingPalace.ganzhi, '丙寅');
    assert.equal(c1.wuxingJu.name, '火六局');
    assert.equal(c1.wuxingJu.startAge, 6);
    assert.equal(c1.wuxingJu.isClockwise, true);
    assert.equal(c1.shenPalace.palaceName, '官禄');
    assert.equal(c1.shenPalace.ganzhi, '庚午');
    assert.equal(c1.laiyinPalace.ganzhi, '己巳');
    assert.equal(c1.laiyinPalace.palaceName, '田宅');
    assert.equal(c1.mingZhu, '禄存');
    assert.equal(c1.shenZhu, '天机');

    // Case 2 from docs/ziwei/charting-rules.md: 癸亥年农历六月辰时男命
    const c2 = ziweiTools.calcZiweiMingShen({
        yearStem: '癸', yearBranch: '亥', lunarMonth: 6, hourBranch: '辰', gender: 'male'
    });
    assert.equal(c2.ok, true);
    assert.equal(c2.mingPalace.ganzhi, '乙卯');
    assert.equal(c2.wuxingJu.name, '水二局');
    assert.equal(c2.wuxingJu.startAge, 2);
    assert.equal(c2.wuxingJu.isClockwise, false);
    assert.equal(c2.shenPalace.palaceName, '财帛');
    assert.equal(c2.shenPalace.ganzhi, '癸亥');
    assert.equal(c2.laiyinPalace.ganzhi, '癸亥');

    // Duplicate stem rule: 壬年 -> 舍子取寅; 辛年 -> 舍丑取卯
    const renCase = ziweiTools.calcZiweiMingShen({
        yearStem: '壬', yearBranch: '申', lunarMonth: 1, hourBranch: '子', gender: 'male'
    });
    assert.equal(renCase.ok, true);
    assert.equal(renCase.laiyinPalace.branch, '寅');
    assert.ok(renCase.laiyinPalace.duplicateStemRuleNote && renCase.laiyinPalace.duplicateStemRuleNote.includes('舍子丑'));

    const xinCase = ziweiTools.calcZiweiMingShen({
        yearStem: '辛', yearBranch: '未', lunarMonth: 1, hourBranch: '午', gender: 'female'
    });
    assert.equal(xinCase.ok, true);
    assert.equal(xinCase.laiyinPalace.branch, '卯');
    assert.ok(xinCase.laiyinPalace.duplicateStemRuleNote && xinCase.laiyinPalace.duplicateStemRuleNote.includes('舍子丑'));

    // Invalid parity rejected
    const bad = ziweiTools.calcZiweiMingShen({
        yearStem: '甲', yearBranch: '丑', lunarMonth: 1, hourBranch: '子', gender: 'male'
    });
    assert.equal(bad.ok, false);
});

test('browser DOM init for ziwei-ming-shen enforces zero innerHTML, updates live output, respects base-url, and tracks events', () => {
    const { JSDOM } = require('jsdom');
    const src = fs.readFileSync(path.join(DOCS_ROOT, 'assets/js/ziwei-tools.js'), 'utf8');
    assert.equal(/\.\s*innerHTML\s*=/.test(src), false, 'ziwei-tools.js must not use innerHTML');

    const dom = new JSDOM(
        '<!doctype html><html><body><div class="ziwei-ms-widget" data-widget="ziwei-ming-shen" data-base-url="/wiki/"></div></body></html>',
        { url: 'https://wiki.tianjiyao.com/ziwei/shen-gong-laiyin.html' }
    );
    const trackedEvents = [];
    const decorated = [];
    dom.window.TianjiyaoWiki = {
        decorateLinks(container) { decorated.push(container); },
        trackEvent(name, params) { trackedEvents.push({ name, params }); }
    };

    const prevDoc = global.document;
    const prevWin = global.window;
    global.document = dom.window.document;
    global.window = dom.window;

    try {
        const modPath = require.resolve(path.join(DOCS_ROOT, 'assets/js/ziwei-tools.js'));
        delete require.cache[modPath];
        const ziweiTools = require(modPath);
        ziweiTools.initZiweiTools(dom.window.document);

        const mount = dom.window.document.querySelector('[data-widget="ziwei-ming-shen"]');
        const output = mount.querySelector('[role="status"]');
        assert.ok(output && output.textContent.includes('火六局'), 'Default 己巳三月寅时女命 must render 火六局');
        assert.ok(decorated.length >= 1);
        assert.equal(trackedEvents.length, 0);

        const wikiLinks = Array.from(mount.querySelectorAll('.ziwei-ms__wiki-link'));
        assert.ok(wikiLinks.length >= 3);
        assert.ok(wikiLinks.every((a) => a.getAttribute('href').startsWith('/wiki/')));

        // Switch stem to 壬 and verify branch auto-sync + duplicate-stem callout
        const stemSel = mount.querySelector('select[name="year_stem"]');
        stemSel.value = '壬';
        stemSel.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
        assert.equal(trackedEvents[trackedEvents.length - 1].params.widget_id, 'ziwei-ming-shen');
        assert.equal(trackedEvents[trackedEvents.length - 1].params.action, 'stem:壬');
        assert.ok(output.textContent.includes('舍子丑'));
    } finally {
        if (prevDoc === undefined) delete global.document;
        else global.document = prevDoc;
        if (prevWin === undefined) delete global.window;
        else global.window = prevWin;
    }
});

test('ziwei-ming-shen Jekyll partial satisfies Kramdown safety and links only to existing docs', () => {
    const partialPath = path.join(DOCS_ROOT, '_includes/widgets/ziwei-ming-shen.html');
    assert.equal(fs.existsSync(partialPath), true);
    const raw = fs.readFileSync(partialPath, 'utf8');
    assert.ok(raw.includes('data-widget="ziwei-ming-shen"'));
    assert.ok(raw.includes('data-base-url="{{ \'/\' | relative_url }}"'));
    assert.ok(raw.includes('markdown="1"'));
    assert.ok(raw.includes('/assets/js/ziwei-tools.js'));
    assert.equal(raw.includes('tianjiyao.com'), false, 'ziwei-ming-shen partial must stay internal');

    const lines = raw.split(/\r?\n/);
    let divDepth = 0;
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const opens = (line.match(/<div\b/g) || []).length;
        const closes = (line.match(/<\/div>/g) || []).length;
        assert.equal(/^ {3,}/.test(line), false, `ziwei-ming-shen.html line ${i + 1} must use at most 2 spaces indent`);
        if (divDepth > 0) {
            assert.notEqual(line.trim(), '', `ziwei-ming-shen.html line ${i + 1} must not have blank lines inside div`);
        }
        divDepth = Math.max(0, divDepth + opens - closes);
    }
});

test('bagua viewing, directions, localized downloads and printable comparison', () => {
    const { JSDOM } = require('jsdom');
    const doc = fs.readFileSync(path.join(__dirname, '../docs/yijing/bagua.md'), 'utf8');
    const { window } = new JSDOM(doc, {runScripts:'outside-only', url:'https://wiki.tianjiyao.com/yijing/bagua.html'});
    const { document } = window;
    const canvas = window.HTMLCanvasElement.prototype;
    canvas.getContext = () => new Proxy({}, { get: () => () => {} });
    canvas.toDataURL = function () { return 'data:image/png;base64,' + this.width; };
    window.eval(fs.readFileSync(path.join(__dirname, '../docs/assets/js/bagua.js'), 'utf8'));
    const heading = document.createElement('h1');
    heading.textContent = '先天与后天八卦方位图';
    document.body.prepend(heading);
    const cell = () => document.querySelector('.bagua-board button:nth-child(2)');
    assert.match(cell().textContent, /南.*乾/);
    const original = document.querySelector('[data-bagua-view="early"]');
    const source = original.getAttribute('href');
    assert.match(source, /bagua-xiantian-directions\.png/);
    assert.equal(original.querySelector('img').getAttribute('src'), source);
    const flip = document.querySelector('#bagua-orientation');
    assert.ok(flip, 'north up control');
    flip.click();
    assert.match(cell().textContent, /北.*坤/);
    document.querySelector('[data-order=late]').click();
    document.querySelector('#bagua-script').click();
    assert.match(document.querySelector('.bagua-board button:nth-child(8)').textContent, /南.*離/);
    assert.match(document.querySelector('.bagua-reading').textContent, /五行屬/);
    assert.match(document.querySelector('#bagua-directions').textContent, /後天/);
    const dialog = document.querySelector('#bagua-viewer');
    dialog.showModal = () => dialog.setAttribute('open', '');
    dialog.close = () => { dialog.removeAttribute('open'); dialog.dispatchEvent(new window.Event('close')); };
    document.querySelector('[data-bagua-view="late"]').click();
    assert.ok(dialog.open);
    assert.match(dialog.querySelector('img').alt, /後天.*北/);
    const save = dialog.querySelector('[download]');
    save.addEventListener('click', e => e.preventDefault());
    save.click();
    assert.match(save.download, /後天.*北.*\.png$/);
    assert.match(save.href, /2160$/);
    assert.equal(heading.textContent, '先天與後天八卦方位圖');
    assert.ok(document.querySelector('#bagua-next a').pathname.startsWith('/zh-TW/'));
    dialog.querySelector('[data-close]').click();
    assert.ok(!dialog.open);
    assert.equal(document.querySelectorAll('#bagua-directions figure').length, 2);
    document.querySelector('#bagua-script').click();
    assert.equal(heading.textContent, '先天与后天八卦方位图');
    assert.equal(original.getAttribute('href'), source);
    flip.click();
    assert.equal(original.querySelector('img').getAttribute('src'), source);
    window.close();
});
