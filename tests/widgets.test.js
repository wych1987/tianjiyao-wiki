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
