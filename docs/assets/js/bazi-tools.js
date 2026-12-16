(function () {
    'use strict';

    var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    var ZODIACS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
    var ELEMENTS = ['木', '火', '土', '金', '水'];

    var BRANCH_ELEMENTS = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];

    var LICHUN_NOTE = '干支纪年以每年立春交节（约公历2月3日-5日）为界，立春前出生按上一年干支计算。';

    var NAYIN_PAIRS = [
        '海中金', '炉中火', '大林木', '路旁土', '剑锋金',
        '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
        '泉中水', '屋上土', '霹雳火', '松柏木', '长流水',
        '砂中金', '山下火', '平地木', '壁上土', '金箔金',
        '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木',
        '大溪水', '砂中土', '天上火', '石榴木', '大海水'
    ];

    var XUN_TABLE = [
        { xunShou: '甲子旬', kongWang: '戌亥' },
        { xunShou: '甲戌旬', kongWang: '申酉' },
        { xunShou: '甲申旬', kongWang: '午未' },
        { xunShou: '甲午旬', kongWang: '辰巳' },
        { xunShou: '甲辰旬', kongWang: '寅卯' },
        { xunShou: '甲寅旬', kongWang: '子丑' }
    ];

    var TEN_GOD_RELATIONS = {
        0: { relation: '同我', same: '比肩', diff: '劫财' },
        1: { relation: '我生', same: '食神', diff: '伤官' },
        2: { relation: '我克', same: '偏财', diff: '正财' },
        3: { relation: '克我', same: '七杀', diff: '正官' },
        4: { relation: '生我', same: '偏印', diff: '正印' }
    };

    var TEN_GOD_META = {
        '比肩': {
            alias: '禄神帮身',
            theme: '代表同辈朋友、合作伙伴、独立意志与自我行动力，主自主担当与同气帮扶。',
            caution: '比肩并非单纯帮身或分财：身弱喜比肩助阵担财官，身旺再逢比肩叠出则易争利固执，吉凶需结合日主强弱与格局用神判断。'
        },
        '劫财': {
            alias: '败财 / 夺财',
            theme: '代表竞争意识、社交行动力与资源争夺，既主敢拼敢冲，也主合作分利与开支波动。',
            caution: '劫财常被视为传统“四凶神”之一，但身弱时也能扛压借力；重在看官杀是否制劫、食伤能否化劫，吉凶需结合日主强弱与格局用神判断。'
        },
        '食神': {
            alias: '寿星 / 爵星',
            theme: '代表温和表达、专业技艺、审美感受与口福安泰，主才华从容输出与生财之源。',
            caution: '食神虽称传统“四吉神”之一，但泄气太过或遇偏印夺食也会受制；须观日主根气深浅与财杀配置，吉凶需结合日主强弱与格局用神判断。'
        },
        '伤官': {
            alias: '背禄 / 才华星',
            theme: '代表锐利才思、突破创新、言语表现与非标技能，主变革魄力与不拘常规。',
            caution: '伤官虽列传统“四凶神”，却是才艺与突破之源；若得印星配印或财星通关则能化锐为才，吉凶需结合日主强弱与格局用神判断。'
        },
        '偏财': {
            alias: '外财 / 流动之财',
            theme: '代表流动性财富、商业嗅觉、对外资源整合与慷慨格局，传统六亲中常兼看父缘。',
            caution: '偏财虽多主机遇与经营，但身弱财旺反成担财之累，宜见比劫印星护身方能承接，吉凶需结合日主强弱与格局用神判断。'
        },
        '正财': {
            alias: '俸禄正财 / 妻星',
            theme: '代表主业薪资、勤勉积累、务实信用与稳健资产，男命在传统六亲中常以此看妻星。',
            caution: '正财虽属传统“四吉神”，若日主过弱而财星重压则易操劳受累；需结合月令旺衰与比印扶助综合看，吉凶需结合日主强弱与格局用神判断。'
        },
        '七杀': {
            alias: '偏官',
            theme: '代表外部压力、决断魄力、风险应对与竞争突破，讲究以食伤制化或印星转化。',
            caution: '七杀不可见字即论凶：有“食神制杀”或“杀印相生”往往化压力为权威与执行力，无制化则易承高压，吉凶需结合日主强弱与格局用神判断。'
        },
        '正官': {
            alias: '禄位 / 官星',
            theme: '代表规则秩序、职责担当、声誉位阶与自律约束，女命在传统六亲中常以此看夫星。',
            caution: '正官虽重秩序与名位，但官多反成压力（官多变杀），身弱无印化官亦难安享，吉凶需结合日主强弱与格局用神判断。'
        },
        '偏印': {
            alias: '枭神',
            theme: '代表非常规思维、深度洞察、冷门专精与独立研究能力，思维敏锐而偏好独处。',
            caution: '偏印虽有“枭神夺食”之忌，却主非标专长与敏锐洞察；得财星制枭或护官化杀反成助力，吉凶需结合日主强弱与格局用神判断。'
        },
        '正印': {
            alias: '印绶 / 贵人星',
            theme: '代表学识积累、资质文凭、长辈庇护与精神滋养，主仁厚包容与稳步承托。',
            caution: '正印虽主生助庇护，但印星过重易致依赖倦怠、压抑食伤才华，故需财星损印或食伤泄秀平衡，吉凶需结合日主强弱与格局用神判断。'
        }
    };

    function buildJiaziCycle() {
        var cycle = [];
        for (var idx = 0; idx < 60; idx += 1) {
            var sIdx = idx % 10;
            var bIdx = idx % 12;
            var xun = XUN_TABLE[Math.floor(idx / 10)];
            var yearsExample = [];
            for (var y = 1900; y <= 2100; y += 1) {
                if (((y - 1984) % 60 + 60) % 60 === idx) {
                    yearsExample.push(y);
                }
            }
            cycle.push({
                number: idx + 1,
                ganzhi: STEMS[sIdx] + BRANCHES[bIdx],
                stem: STEMS[sIdx],
                branch: BRANCHES[bIdx],
                zodiac: ZODIACS[bIdx],
                nayin: NAYIN_PAIRS[Math.floor(idx / 2)],
                xunShou: xun.xunShou,
                kongWang: xun.kongWang,
                yearsExample: yearsExample
            });
        }
        return cycle;
    }

    var JIAZI_CYCLE = buildJiaziCycle();

    /**
     * Calculate the Ten-God relationship of targetStem relative to dayStem.
     * Returns null when either stem is invalid or missing.
     *
     * @param {string} dayStem
     * @param {string} targetStem
     * @returns {object|null}
     */
    function calcTenGod(dayStem, targetStem) {
        if (typeof dayStem !== 'string' || typeof targetStem !== 'string') {
            return null;
        }
        var dIdx = STEMS.indexOf(dayStem.trim());
        var tIdx = STEMS.indexOf(targetStem.trim());
        if (dIdx === -1 || tIdx === -1) {
            return null;
        }

        var dayElemIdx = Math.floor(dIdx / 2);
        var targetElemIdx = Math.floor(tIdx / 2);
        var dayPol = dIdx % 2 === 0 ? '阳' : '阴';
        var targetPol = tIdx % 2 === 0 ? '阳' : '阴';
        var polarityMatch = dayPol === targetPol;
        var diff = (targetElemIdx - dayElemIdx + 5) % 5;
        var relSpec = TEN_GOD_RELATIONS[diff];
        var tenGod = polarityMatch ? relSpec.same : relSpec.diff;
        var meta = TEN_GOD_META[tenGod];

        return {
            dayStem: STEMS[dIdx],
            targetStem: STEMS[tIdx],
            dayElement: ELEMENTS[dayElemIdx],
            targetElement: ELEMENTS[targetElemIdx],
            relation: relSpec.relation,
            polarityMatch: polarityMatch,
            tenGod: tenGod,
            alias: meta.alias,
            theme: meta.theme,
            caution: meta.caution
        };
    }

    /**
     * Lookup the 60 Jiazi entry for a Gregorian year (1900-2100 inclusive).
     *
     * @param {number|string} year
     * @returns {object}
     */
    function lookupJiaziByYear(year) {
        var parsed;
        if (typeof year === 'number') {
            parsed = year;
        } else if (typeof year === 'string') {
            var trimmed = year.trim();
            parsed = trimmed ? Number(trimmed) : NaN;
        } else {
            parsed = NaN;
        }

        if (!Number.isInteger(parsed) || parsed < 1900 || parsed > 2100) {
            return {
                valid: false,
                error: '请输入 1900 至 2100 之间的公历整数年份'
            };
        }

        var idx = ((parsed - 1984) % 60 + 60) % 60;
        var entry = JIAZI_CYCLE[idx];

        return {
            valid: true,
            year: parsed,
            number: entry.number,
            ganzhi: entry.ganzhi,
            stem: entry.stem,
            branch: entry.branch,
            zodiac: entry.zodiac,
            nayin: entry.nayin,
            xunShou: entry.xunShou,
            kongWang: entry.kongWang,
            lichunNote: LICHUN_NOTE,
            error: null
        };
    }

    /**
     * Lookup the 60 Jiazi entry by stem and branch, enforcing Yin-Yang parity.
     *
     * @param {string} stem
     * @param {string} branch
     * @returns {object}
     */
    function lookupJiaziByStemBranch(stem, branch) {
        var sIdx = typeof stem === 'string' ? STEMS.indexOf(stem.trim()) : -1;
        var bIdx = typeof branch === 'string' ? BRANCHES.indexOf(branch.trim()) : -1;
        if (sIdx === -1 || bIdx === -1) {
            return {
                valid: false,
                error: '请输入有效的天干与地支'
            };
        }
        if ((sIdx % 2) !== (bIdx % 2)) {
            return {
                valid: false,
                error: '天干与地支阴阳必须同奇同偶'
            };
        }

        var idx = ((6 * sIdx - 5 * bIdx) % 60 + 60) % 60;
        var entry = JIAZI_CYCLE[idx];

        return {
            valid: true,
            number: entry.number,
            ganzhi: entry.ganzhi,
            stem: entry.stem,
            branch: entry.branch,
            zodiac: entry.zodiac,
            nayin: entry.nayin,
            xunShou: entry.xunShou,
            kongWang: entry.kongWang,
            yearsExample: entry.yearsExample.slice(),
            lichunNote: LICHUN_NOTE,
            error: null
        };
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
        } else if (window.WikiCore && typeof window.WikiCore.decorateLinks === 'function') {
            window.WikiCore.decorateLinks(container);
        } else if (typeof window.decorateTianjiyaoLinks === 'function') {
            window.decorateTianjiyaoLinks(container);
        }
    }

    function emitInteractEvent(widgetId, action) {
        if (typeof window === 'undefined') return;
        var payload = {
            widget_id: widgetId,
            action: action
        };
        if (window.TianjiyaoWiki && typeof window.TianjiyaoWiki.trackEvent === 'function') {
            window.TianjiyaoWiki.trackEvent('wiki_widget_interact', payload);
        } else if (window.WikiCore && typeof window.WikiCore.trackEvent === 'function') {
            window.WikiCore.trackEvent('wiki_widget_interact', payload);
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

    function formatElementAction(res) {
        if (res.relation === '同我') return '同属' + res.dayElement + '行';
        if (res.relation === '我生') return res.dayElement + '生' + res.targetElement;
        if (res.relation === '我克') return res.dayElement + '克' + res.targetElement;
        if (res.relation === '克我') return res.targetElement + '克' + res.dayElement;
        return res.targetElement + '生' + res.dayElement;
    }

    function stemSubLabel(stem) {
        var idx = STEMS.indexOf(stem);
        var pol = idx % 2 === 0 ? '阳' : '阴';
        return pol + ELEMENTS[Math.floor(idx / 2)];
    }

    function buildStemRadioGroup(labelText, attrName, selectedStem, onSelect) {
        var groupWrap = document.createElement('div');
        groupWrap.className = 'bazi-tengod__group';

        var label = document.createElement('div');
        label.className = 'bazi-tengod__label';
        label.textContent = labelText;
        groupWrap.appendChild(label);

        var row = document.createElement('div');
        row.className = 'bazi-tengod__pills';
        row.setAttribute('role', 'radiogroup');
        row.setAttribute('aria-label', labelText);

        var buttons = [];
        STEMS.forEach(function (stem, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'bazi-tengod__pill';
            btn.setAttribute('role', 'radio');
            btn.setAttribute(attrName, stem);
            btn.textContent = stem + ' · ' + stemSubLabel(stem);
            setRadioButtonState(btn, stem === selectedStem);

            btn.addEventListener('click', function () {
                onSelect(stem, null);
            });

            btn.addEventListener('keydown', function (event) {
                var key = event && event.key;
                var nextIdx = -1;
                if (key === 'ArrowRight' || key === 'ArrowDown') {
                    nextIdx = (idx + 1) % STEMS.length;
                } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
                    nextIdx = (idx - 1 + STEMS.length) % STEMS.length;
                } else if (key === 'Home') {
                    nextIdx = 0;
                } else if (key === 'End') {
                    nextIdx = STEMS.length - 1;
                } else {
                    return;
                }
                if (typeof event.preventDefault === 'function') {
                    event.preventDefault();
                }
                onSelect(STEMS[nextIdx], buttons[nextIdx]);
            });

            buttons.push(btn);
            row.appendChild(btn);
        });

        groupWrap.appendChild(row);
        return groupWrap;
    }

    function syncStemGroup(groupEl, attrName, selectedStem) {
        var buttons = groupEl.querySelectorAll('[' + attrName + ']');
        for (var i = 0; i < buttons.length; i += 1) {
            var btn = buttons[i];
            setRadioButtonState(btn, btn.getAttribute(attrName) === selectedStem);
        }
    }

    function createActionLinks(wikiItems, ctaItems, baseUrl, wikiClass, ctaClass, ctaSlot) {
        var wrapper = [];

        var linksRow = document.createElement('div');
        linksRow.className = wikiClass + '-row';
        wikiItems.forEach(function (item) {
            var link = document.createElement('a');
            link.className = wikiClass + ' trigram-btn trigram-secondary-link';
            link.href = resolveWikiUrl(item.url, baseUrl);
            link.textContent = item.title;
            linksRow.appendChild(link);
        });
        wrapper.push(linksRow);

        var actionsRow = document.createElement('div');
        actionsRow.className = ctaClass + '-row';
        ctaItems.forEach(function (item) {
            var cta = document.createElement('a');
            cta.className = ctaClass + ' trigram-btn trigram-detail-link';
            cta.href = item.url;
            cta.setAttribute('target', '_blank');
            cta.setAttribute('rel', 'noopener');
            cta.setAttribute('data-cta-slot', ctaSlot);
            cta.textContent = item.label + ' ↗';
            actionsRow.appendChild(cta);
        });
        wrapper.push(actionsRow);

        return wrapper;
    }

    function renderTenGodResult(resultEl, state, baseUrl) {
        var res = calcTenGod(state.dayStem, state.targetStem);
        if (!res) return;

        var nodes = [];

        var badge = document.createElement('div');
        badge.className = 'bazi-tengod__badge';
        badge.textContent = res.relation + '（' + formatElementAction(res) + '）· ' + (res.polarityMatch ? '阴阳同性' : '阴阳异性');
        nodes.push(badge);

        var titleRow = document.createElement('div');
        titleRow.className = 'bazi-tengod__headline';

        var godEl = document.createElement('span');
        godEl.className = 'bazi-tengod__god';
        godEl.textContent = res.tenGod;
        titleRow.appendChild(godEl);

        var aliasEl = document.createElement('span');
        aliasEl.className = 'bazi-tengod__alias';
        aliasEl.textContent = '别名：' + res.alias;
        titleRow.appendChild(aliasEl);
        nodes.push(titleRow);

        var formula = document.createElement('div');
        formula.className = 'bazi-tengod__formula';
        formula.textContent = '日主 ' + res.dayStem + '（' + stemSubLabel(res.dayStem) + '） × 对照 ' + res.targetStem + '（' + stemSubLabel(res.targetStem) + '）';
        nodes.push(formula);

        var theme = document.createElement('p');
        theme.className = 'bazi-tengod__theme';
        theme.textContent = '核心象义：' + res.theme;
        nodes.push(theme);

        var caution = document.createElement('div');
        caution.className = 'bazi-tengod__caution';
        caution.setAttribute('role', 'note');
        caution.textContent = '实践提醒：' + res.caution;
        nodes.push(caution);

        var linkRows = createActionLinks(
            [
                { title: '八字十神详解', url: '/bazi/ten-gods.html' },
                { title: '十天干速查表', url: '/theory/heavenly-stems.html' },
                { title: '十神象意框架', url: '/theory/shishen-xiangyi-framework.html' },
                { title: '日主旺衰判断', url: '/bazi/day-master-strength.html' }
            ],
            [
                { label: '前往主站十神详解页', url: 'https://tianjiyao.com/zh/bazi/shishen' },
                { label: '四柱八字排盘计算器', url: 'https://tianjiyao.com/zh/bazi/four-pillars-calculator' }
            ],
            baseUrl,
            'bazi-tengod__wiki-link',
            'bazi-tengod__cta',
            'widget-bazi-tengod'
        );
        nodes.push(linkRows[0], linkRows[1]);

        resultEl.replaceChildren.apply(resultEl, nodes);
        decorateWidgetLinks(resultEl);
    }

    function initTenGodWidget(widget) {
        if (widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');

        var baseUrl = widget.getAttribute('data-base-url') || '/';
        var state = {
            dayStem: '甲',
            targetStem: '庚'
        };

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '🧮 十神快速推算器（日主天干 × 对照天干）';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '选定出生日天干（日主）与命盘中另一位天干，实时推算五行生克、阴阳异同、十神名称与传统象义。';

        var controlsEl = document.createElement('div');
        controlsEl.className = 'bazi-tengod__controls';

        var resultEl = document.createElement('div');
        resultEl.className = 'bazi-tengod__result trigram-calc-result';
        resultEl.setAttribute('aria-live', 'polite');

        var dayGroup = buildStemRadioGroup('1. 选择日主天干（代表命主本人）', 'data-tengod-day', state.dayStem, function (nextStem, focusBtn) {
            state.dayStem = nextStem;
            syncStemGroup(dayGroup, 'data-tengod-day', state.dayStem);
            if (focusBtn && typeof focusBtn.focus === 'function') {
                focusBtn.focus();
            }
            renderTenGodResult(resultEl, state, baseUrl);
            emitInteractEvent('bazi-tengod', state.dayStem + '_' + state.targetStem);
        });

        var swapRow = document.createElement('div');
        swapRow.className = 'bazi-tengod__toolbar';
        var swapBtn = document.createElement('button');
        swapBtn.type = 'button';
        swapBtn.className = 'bazi-tengod__swap';
        swapBtn.setAttribute('data-tengod-swap', '1');
        swapBtn.textContent = '⇄ 互换日主与对照天干';
        swapRow.appendChild(swapBtn);

        var targetGroup = buildStemRadioGroup('2. 选择对照天干（年 / 月 / 时柱或岁运天干）', 'data-tengod-target', state.targetStem, function (nextStem, focusBtn) {
            state.targetStem = nextStem;
            syncStemGroup(targetGroup, 'data-tengod-target', state.targetStem);
            if (focusBtn && typeof focusBtn.focus === 'function') {
                focusBtn.focus();
            }
            renderTenGodResult(resultEl, state, baseUrl);
            emitInteractEvent('bazi-tengod', state.dayStem + '_' + state.targetStem);
        });

        swapBtn.addEventListener('click', function () {
            var prevDay = state.dayStem;
            state.dayStem = state.targetStem;
            state.targetStem = prevDay;
            syncStemGroup(dayGroup, 'data-tengod-day', state.dayStem);
            syncStemGroup(targetGroup, 'data-tengod-target', state.targetStem);
            renderTenGodResult(resultEl, state, baseUrl);
            emitInteractEvent('bazi-tengod', state.dayStem + '_' + state.targetStem);
        });

        controlsEl.appendChild(dayGroup);
        controlsEl.appendChild(swapRow);
        controlsEl.appendChild(targetGroup);

        widget.replaceChildren(titleEl, descEl, controlsEl, resultEl);
        renderTenGodResult(resultEl, state, baseUrl);
    }

    function findYearsExample(number) {
        var entry = JIAZI_CYCLE[number - 1];
        return entry ? entry.yearsExample : [];
    }

    function createMetaCell(labelText, valueText) {
        var cell = document.createElement('div');
        cell.className = 'jiazi-lookup__meta-item';

        var label = document.createElement('div');
        label.className = 'jiazi-lookup__meta-label';
        label.textContent = labelText;

        var val = document.createElement('div');
        val.className = 'jiazi-lookup__meta-value';
        val.textContent = valueText;

        cell.appendChild(label);
        cell.appendChild(val);
        return cell;
    }

    function renderJiaziResult(resultEl, mode, res, baseUrl) {
        var nodes = [];

        if (!res || !res.valid) {
            var errBox = document.createElement('div');
            errBox.className = 'jiazi-lookup__error';
            errBox.setAttribute('role', 'alert');
            errBox.textContent = (res && res.error) ? res.error : '查询参数无效，请重新输入。';
            nodes.push(errBox);

            var hint = document.createElement('p');
            hint.className = 'jiazi-lookup__error-hint';
            hint.textContent = mode === 'year'
                ? '提示：请输入 1900 至 2100 之间的公历四位整数年份（例如 1984、2000、2024、2026）。'
                : '提示：阳干（甲丙戊庚壬）仅配阳支（子寅辰午申戌），阴干（乙丁己辛癸）仅配阴支（丑卯巳未酉亥）。';
            nodes.push(hint);

            var errLinks = createActionLinks(
                [
                    { title: '六十甲子全表', url: '/theory/sixty-jiazi.html' },
                    { title: '十二地支与藏干', url: '/theory/earthly-branches.html' }
                ],
                [
                    { label: '前往主站八字排盘', url: 'https://tianjiyao.com/zh/bazi' }
                ],
                baseUrl,
                'jiazi-lookup__wiki-link',
                'jiazi-lookup__cta',
                'widget-jiazi-lookup'
            );
            nodes.push(errLinks[0], errLinks[1]);

            resultEl.replaceChildren.apply(resultEl, nodes);
            decorateWidgetLinks(resultEl);
            return;
        }

        var badge = document.createElement('div');
        badge.className = 'jiazi-lookup__badge';
        badge.textContent = '六十甲子第 ' + res.number + ' / 60 位';
        nodes.push(badge);

        var ganzhiHeading = document.createElement('div');
        ganzhiHeading.className = 'jiazi-lookup__ganzhi';
        ganzhiHeading.textContent = mode === 'year'
            ? res.year + ' 年 · ' + res.ganzhi + '（' + res.zodiac + '年）'
            : res.ganzhi + '（生肖属' + res.zodiac + '）';
        nodes.push(ganzhiHeading);

        var yearsList = res.yearsExample || findYearsExample(res.number);
        var metaGrid = document.createElement('div');
        metaGrid.className = 'jiazi-lookup__meta-grid';
        metaGrid.appendChild(createMetaCell('纳音五行', res.nayin));
        metaGrid.appendChild(createMetaCell('所属旬首', res.xunShou));
        metaGrid.appendChild(createMetaCell('旬空地支', res.kongWang));
        metaGrid.appendChild(createMetaCell('对应生肖', res.zodiac));
        metaGrid.appendChild(createMetaCell('干支属性', res.stem + '（' + stemSubLabel(res.stem) + '）· ' + res.branch + '（' + BRANCH_ELEMENTS[BRANCHES.indexOf(res.branch)] + '）'));
        metaGrid.appendChild(createMetaCell('常见公历年份', yearsList.join('、')));
        nodes.push(metaGrid);

        var note = document.createElement('div');
        note.className = 'jiazi-lookup__note';
        note.setAttribute('role', 'note');
        note.textContent = '节气分界提示：' + res.lichunNote;
        nodes.push(note);

        var linkRows = createActionLinks(
            [
                { title: '六十甲子全表', url: '/theory/sixty-jiazi.html' },
                { title: '十二地支与藏干', url: '/theory/earthly-branches.html' },
                { title: '四柱八字排盘法', url: '/bazi/four-pillars.html' }
            ],
            [
                { label: '前往主站八字排盘', url: 'https://tianjiyao.com/zh/bazi' },
                { label: '四柱与真太阳时计算器', url: 'https://tianjiyao.com/zh/bazi/four-pillars-calculator' }
            ],
            baseUrl,
            'jiazi-lookup__wiki-link',
            'jiazi-lookup__cta',
            'widget-jiazi-lookup'
        );
        nodes.push(linkRows[0], linkRows[1]);

        resultEl.replaceChildren.apply(resultEl, nodes);
        decorateWidgetLinks(resultEl);
    }

    var jiaziWidgetSeq = 0;

    function initJiaziLookupWidget(widget) {
        if (widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');
        jiaziWidgetSeq += 1;

        var uid = 'jiazi-' + jiaziWidgetSeq;
        var baseUrl = widget.getAttribute('data-base-url') || '/';

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '🗓️ 六十甲子干支、生肖、纳音与旬空速查器';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '输入公历年份（1900–2100）换算岁次干支与纳音空亡，或直接组合天干地支验证六十甲子阴阳配对。';

        var controlsEl = document.createElement('div');
        controlsEl.className = 'jiazi-lookup__controls';

        // Panel 1: Year lookup
        var yearPanel = document.createElement('div');
        yearPanel.className = 'jiazi-lookup__panel';

        var yearHeading = document.createElement('label');
        yearHeading.className = 'jiazi-lookup__panel-label';
        yearHeading.setAttribute('for', uid + '-year');
        yearHeading.textContent = '方式一：公历年份查干支生肖纳音（1900–2100）';
        yearPanel.appendChild(yearHeading);

        var yearRow = document.createElement('div');
        yearRow.className = 'jiazi-lookup__input-row';

        var yearInput = document.createElement('input');
        yearInput.type = 'number';
        yearInput.id = uid + '-year';
        yearInput.className = 'jiazi-lookup__input';
        yearInput.setAttribute('min', '1900');
        yearInput.setAttribute('max', '2100');
        yearInput.setAttribute('step', '1');
        yearInput.setAttribute('data-jiazi-year', '1');
        yearInput.value = '2026';

        var yearSubmit = document.createElement('button');
        yearSubmit.type = 'button';
        yearSubmit.className = 'jiazi-lookup__submit';
        yearSubmit.setAttribute('data-jiazi-year-submit', '1');
        yearSubmit.textContent = '查询年份';

        yearRow.appendChild(yearInput);
        yearRow.appendChild(yearSubmit);
        yearPanel.appendChild(yearRow);

        var presetsRow = document.createElement('div');
        presetsRow.className = 'jiazi-lookup__presets';
        [
            { year: '1984', label: '1984 甲子' },
            { year: '2000', label: '2000 庚辰' },
            { year: '2024', label: '2024 甲辰' },
            { year: '2026', label: '2026 丙午' }
        ].forEach(function (preset) {
            var pBtn = document.createElement('button');
            pBtn.type = 'button';
            pBtn.className = 'jiazi-lookup__preset';
            pBtn.setAttribute('data-jiazi-preset', preset.year);
            pBtn.textContent = preset.label;
            pBtn.addEventListener('click', function () {
                yearInput.value = preset.year;
                runYearLookup(true);
            });
            presetsRow.appendChild(pBtn);
        });
        yearPanel.appendChild(presetsRow);

        // Panel 2: Stem + Branch lookup
        var sbPanel = document.createElement('div');
        sbPanel.className = 'jiazi-lookup__panel';

        var sbHeading = document.createElement('div');
        sbHeading.className = 'jiazi-lookup__panel-label';
        sbHeading.textContent = '方式二：天干地支直查纳音与旬空';
        sbPanel.appendChild(sbHeading);

        var sbGrid = document.createElement('div');
        sbGrid.className = 'jiazi-lookup__sb-row';

        var stemWrap = document.createElement('div');
        stemWrap.className = 'jiazi-lookup__field';
        var stemLabel = document.createElement('label');
        stemLabel.className = 'jiazi-lookup__field-label';
        stemLabel.setAttribute('for', uid + '-stem');
        stemLabel.textContent = '天干';
        var stemSelect = document.createElement('select');
        stemSelect.id = uid + '-stem';
        stemSelect.className = 'jiazi-lookup__select trigram-calc-select';
        stemSelect.setAttribute('data-jiazi-stem', '1');
        STEMS.forEach(function (s) {
            var opt = document.createElement('option');
            opt.value = s;
            opt.textContent = s + '（' + stemSubLabel(s) + '）';
            stemSelect.appendChild(opt);
        });
        stemSelect.value = '丙';
        stemWrap.appendChild(stemLabel);
        stemWrap.appendChild(stemSelect);

        var branchWrap = document.createElement('div');
        branchWrap.className = 'jiazi-lookup__field';
        var branchLabel = document.createElement('label');
        branchLabel.className = 'jiazi-lookup__field-label';
        branchLabel.setAttribute('for', uid + '-branch');
        branchLabel.textContent = '地支';
        var branchSelect = document.createElement('select');
        branchSelect.id = uid + '-branch';
        branchSelect.className = 'jiazi-lookup__select trigram-calc-select';
        branchSelect.setAttribute('data-jiazi-branch', '1');
        BRANCHES.forEach(function (b, bIdx) {
            var opt = document.createElement('option');
            opt.value = b;
            var pol = bIdx % 2 === 0 ? '阳' : '阴';
            opt.textContent = b + '（' + ZODIACS[bIdx] + ' · ' + pol + BRANCH_ELEMENTS[bIdx] + '）';
            branchSelect.appendChild(opt);
        });
        branchSelect.value = '午';
        branchWrap.appendChild(branchLabel);
        branchWrap.appendChild(branchSelect);

        var sbSubmit = document.createElement('button');
        sbSubmit.type = 'button';
        sbSubmit.className = 'jiazi-lookup__submit jiazi-lookup__submit--sb';
        sbSubmit.setAttribute('data-jiazi-sb-submit', '1');
        sbSubmit.textContent = '查询干支';

        sbGrid.appendChild(stemWrap);
        sbGrid.appendChild(branchWrap);
        sbGrid.appendChild(sbSubmit);
        sbPanel.appendChild(sbGrid);

        controlsEl.appendChild(yearPanel);
        controlsEl.appendChild(sbPanel);

        var resultEl = document.createElement('div');
        resultEl.className = 'jiazi-lookup__result trigram-calc-result';
        resultEl.setAttribute('aria-live', 'polite');

        function runYearLookup(shouldTrack) {
            var res = lookupJiaziByYear(yearInput.value);
            if (res.valid) {
                stemSelect.value = res.stem;
                branchSelect.value = res.branch;
            }
            renderJiaziResult(resultEl, 'year', res, baseUrl);
            if (shouldTrack) {
                emitInteractEvent('jiazi-lookup', 'year:' + String(yearInput.value).trim());
            }
        }

        function runStemBranchLookup(shouldTrack) {
            var stemVal = stemSelect.value;
            var branchVal = branchSelect.value;
            var res = lookupJiaziByStemBranch(stemVal, branchVal);
            renderJiaziResult(resultEl, 'stembranch', res, baseUrl);
            if (shouldTrack) {
                emitInteractEvent('jiazi-lookup', 'stembranch:' + stemVal + branchVal);
            }
        }

        yearInput.addEventListener('input', function () {
            var trimmed = String(yearInput.value || '').trim();
            if (!trimmed) {
                resultEl.replaceChildren();
                return;
            }
            if (trimmed.length < 4) {
                if (resultEl.querySelector('.jiazi-lookup__error')) {
                    resultEl.replaceChildren();
                }
                return;
            }
            runYearLookup(false);
        });
        yearInput.addEventListener('change', function () {
            runYearLookup(true);
        });
        yearInput.addEventListener('keydown', function (event) {
            if (event && event.key === 'Enter') {
                if (typeof event.preventDefault === 'function') {
                    event.preventDefault();
                }
                runYearLookup(true);
            }
        });
        yearSubmit.addEventListener('click', function () {
            runYearLookup(true);
        });

        stemSelect.addEventListener('change', function () {
            runStemBranchLookup(true);
        });
        branchSelect.addEventListener('change', function () {
            runStemBranchLookup(true);
        });
        sbSubmit.addEventListener('click', function () {
            runStemBranchLookup(true);
        });

        widget.replaceChildren(titleEl, descEl, controlsEl, resultEl);
        runYearLookup(false);
    }

    // ------------------------------------------------------------------------
    // Earthly Branch Relations Analyzer (六合 / 三合 / 三会 / 六冲 / 相害 / 相刑 / 藏干)
    // ------------------------------------------------------------------------

    var BRANCH_META = {
        '子': {
            branch: '子',
            zodiac: '鼠',
            element: '水',
            polarity: '阳（体阳用阴）',
            note: '正北坎水，冬至一阳生，纯阴癸水凝聚',
            hiddenStems: [
                { stem: '癸', element: '水', role: '本气' }
            ]
        },
        '丑': {
            branch: '丑',
            zodiac: '牛',
            element: '土',
            polarity: '阴',
            note: '季冬湿土（金库），寒土蓄水兼藏余金',
            hiddenStems: [
                { stem: '己', element: '土', role: '本气' },
                { stem: '癸', element: '水', role: '中气' },
                { stem: '辛', element: '金', role: '余气' }
            ]
        },
        '寅': {
            branch: '寅',
            zodiac: '虎',
            element: '木',
            polarity: '阳',
            note: '孟春阳木（火长生），木生火长生之地',
            hiddenStems: [
                { stem: '甲', element: '木', role: '本气' },
                { stem: '丙', element: '火', role: '中气' },
                { stem: '戊', element: '土', role: '余气' }
            ]
        },
        '卯': {
            branch: '卯',
            zodiac: '兔',
            element: '木',
            polarity: '阴',
            note: '仲春正东纯木，草木繁茂气机专一',
            hiddenStems: [
                { stem: '乙', element: '木', role: '本气' }
            ]
        },
        '辰': {
            branch: '辰',
            zodiac: '龙',
            element: '土',
            polarity: '阳',
            note: '季春湿土（水库），水土交融蓄水养木',
            hiddenStems: [
                { stem: '戊', element: '土', role: '本气' },
                { stem: '乙', element: '木', role: '中气' },
                { stem: '癸', element: '水', role: '余气' }
            ]
        },
        '巳': {
            branch: '巳',
            zodiac: '蛇',
            element: '火',
            polarity: '阴（体阴用阳）',
            note: '孟夏初炎（金长生），阳气升腾兼藏庚金',
            hiddenStems: [
                { stem: '丙', element: '火', role: '本气' },
                { stem: '戊', element: '土', role: '中气' },
                { stem: '庚', element: '金', role: '余气' }
            ]
        },
        '午': {
            branch: '午',
            zodiac: '马',
            element: '火',
            polarity: '阳',
            note: '仲夏正南烈火，火土同宫丁己相依',
            hiddenStems: [
                { stem: '丁', element: '火', role: '本气' },
                { stem: '己', element: '土', role: '中气' }
            ]
        },
        '未': {
            branch: '未',
            zodiac: '羊',
            element: '土',
            polarity: '阴',
            note: '季夏燥土（木库），带火余热而蓄乙木',
            hiddenStems: [
                { stem: '己', element: '土', role: '本气' },
                { stem: '丁', element: '火', role: '中气' },
                { stem: '乙', element: '木', role: '余气' }
            ]
        },
        '申': {
            branch: '申',
            zodiac: '猴',
            element: '金',
            polarity: '阳',
            note: '孟秋刚金（水长生），秋肃锋锐壬水长生',
            hiddenStems: [
                { stem: '庚', element: '金', role: '本气' },
                { stem: '壬', element: '水', role: '中气' },
                { stem: '戊', element: '土', role: '余气' }
            ]
        },
        '酉': {
            branch: '酉',
            zodiac: '鸡',
            element: '金',
            polarity: '阴',
            note: '仲秋正西纯金，温润肃降辛金汇聚',
            hiddenStems: [
                { stem: '辛', element: '金', role: '本气' }
            ]
        },
        '戌': {
            branch: '戌',
            zodiac: '狗',
            element: '土',
            polarity: '阳',
            note: '季秋燥土（火库），金气余存而封藏丁火',
            hiddenStems: [
                { stem: '戊', element: '土', role: '本气' },
                { stem: '辛', element: '金', role: '中气' },
                { stem: '丁', element: '火', role: '余气' }
            ]
        },
        '亥': {
            branch: '亥',
            zodiac: '猪',
            element: '水',
            polarity: '阴（体阴用阳）',
            note: '孟冬寒水（木长生），大水奔流暗涵甲木',
            hiddenStems: [
                { stem: '壬', element: '水', role: '本气' },
                { stem: '甲', element: '木', role: '中气' }
            ]
        }
    };

    var LIUHE_RULES = [
        { branches: ['子', '丑'], element: '土', label: '子丑合土', note: '寒土蓄水，天干透戊己易化土；水势过旺时易论湿泥合拌。' },
        { branches: ['寅', '亥'], element: '木', label: '寅亥合木', note: '水木相生之生合，合化有力；水过旺无火土则防木浮。' },
        { branches: ['卯', '戌'], element: '火', label: '卯戌合火', note: '木火相吸，卯木引动戌中丁火，化火须看夏月或透丙丁。' },
        { branches: ['辰', '酉'], element: '金', label: '辰酉合金', note: '湿土生金，刚柔相济；得秋令或透庚辛金气显明。' },
        { branches: ['巳', '申'], element: '水', label: '巳申合水', note: '刑中带合（亦带克制），关系常先合后变或合作伴随磨合。' },
        { branches: ['午', '未'], element: '土', label: '午未合土', note: '火土同源相吸，午火生未土，化气偏暖燥；化火或化土视透干与月令而定。' }
    ];

    var SANHE_RULES = [
        {
            branches: ['申', '子', '辰'],
            element: '水',
            label: '申子辰三合水局',
            summary: '申（长生）+ 子（帝旺）+ 辰（墓库）三元齐聚，汇聚智慧、流动与远行变通之水势。',
            partials: [
                { pair: ['申', '子'], missing: '辰', kind: '半合', label: '申子半合水', note: '长生配帝旺（生半合），水气生发较强。' },
                { pair: ['子', '辰'], missing: '申', kind: '半合', label: '子辰半合水', note: '帝旺配墓库（墓半合），水归库藏，力度次于生半合。' },
                { pair: ['申', '辰'], missing: '子', kind: '拱合', label: '申辰拱合水', note: '缺中神「子」之拱合，须待大运或流年遇子水引动方能成局。' }
            ]
        },
        {
            branches: ['寅', '午', '戌'],
            element: '火',
            label: '寅午戌三合火局',
            summary: '寅（长生）+ 午（帝旺）+ 戌（墓库）三元齐聚，汇聚热情、文明礼乐与名望升腾之火势。',
            partials: [
                { pair: ['寅', '午'], missing: '戌', kind: '半合', label: '寅午半合火', note: '长生配帝旺（生半合），木生火势明旺。' },
                { pair: ['午', '戌'], missing: '寅', kind: '半合', label: '午戌半合火', note: '帝旺配墓库（墓半合），火归燥库，余热厚实。' },
                { pair: ['寅', '戌'], missing: '午', kind: '拱合', label: '寅戌拱合火', note: '缺中神「午」之拱合，待岁运逢午火填空引化成局。' }
            ]
        },
        {
            branches: ['亥', '卯', '未'],
            element: '木',
            label: '亥卯未三合木局',
            summary: '亥（长生）+ 卯（帝旺）+ 未（墓库）三元齐聚，汇聚生长、仁厚、文教艺术与条达之木势。',
            partials: [
                { pair: ['亥', '卯'], missing: '未', kind: '半合', label: '亥卯半合木', note: '长生配帝旺（生半合），水生木气蓬勃。' },
                { pair: ['卯', '未'], missing: '亥', kind: '半合', label: '卯未半合木', note: '帝旺配墓库（墓半合），木制土气而守局。' },
                { pair: ['亥', '未'], missing: '卯', kind: '拱合', label: '亥未拱合木', note: '缺中神「卯」之拱合，须待卯运或卯年引动成势。' }
            ]
        },
        {
            branches: ['巳', '酉', '丑'],
            element: '金',
            label: '巳酉丑三合金局',
            summary: '巳（长生）+ 酉（帝旺）+ 丑（墓库）三元齐聚，汇聚刚锐、果断、义气与财器成型之金势。',
            partials: [
                { pair: ['巳', '酉'], missing: '丑', kind: '半合', label: '巳酉半合金', note: '长生配帝旺（生半合），火炼金气凝聚。' },
                { pair: ['酉', '丑'], missing: '巳', kind: '半合', label: '酉丑半合金', note: '帝旺配墓库（墓半合），湿土养金稳固。' },
                { pair: ['巳', '丑'], missing: '酉', kind: '拱合', label: '巳丑拱合金', note: '缺中神「酉」之拱合，遇酉运酉年引动方成金局。' }
            ]
        }
    ];

    var SANHUI_RULES = [
        { branches: ['寅', '卯', '辰'], element: '木', direction: '东方', label: '寅卯辰三会东方木', summary: '汇集春季孟仲季三月全气，木气专旺雄厚，强于三合局。' },
        { branches: ['巳', '午', '未'], element: '火', direction: '南方', label: '巳午未三会南方火', summary: '汇集夏季孟仲季三月全气，炎上火势专一，极易改写原局调候与旺衰。' },
        { branches: ['申', '酉', '戌'], element: '金', direction: '西方', label: '申酉戌三会西方金', summary: '汇集秋季孟仲季三月全气，肃杀刚锐金气纯厚，主导裁断与收敛。' },
        { branches: ['亥', '子', '丑'], element: '水', direction: '北方', label: '亥子丑三会北方水', summary: '汇集冬季孟仲季三月全气，寒水汇聚奔流，需看火土调候承托。' }
    ];

    var LIUCHONG_RULES = [
        { branches: ['子', '午'], elementRelation: '水克火', label: '子午冲', mediation: '木', summary: '正北水冲正南火，水火激荡，主心境情绪起伏、居所与工作环境变迁。' },
        { branches: ['丑', '未'], elementRelation: '湿燥土相冲', label: '丑未冲', mediation: '金', summary: '东北金库冲西南木库，兼带丑未相刑，多涉不动产、仓储与人际隐性矛盾。' },
        { branches: ['寅', '申'], elementRelation: '金克木', label: '寅申冲', mediation: '水', summary: '四驿马金木相击，主道路奔波、岗位调动、出行或筋骨手足擦碰。' },
        { branches: ['卯', '酉'], elementRelation: '金克木', label: '卯酉冲', mediation: '水', summary: '正东冲正西（门户桃花相冲），多涉契约分合、人际是非或情感波动。' },
        { branches: ['辰', '戌'], elementRelation: '湿燥土相冲', label: '辰戌冲', mediation: '金', summary: '水库火库相冲开库，多主迁移换岗、房产交割，冲开用神库亦主突破转机。' },
        { branches: ['巳', '亥'], elementRelation: '水克火', label: '巳亥冲', mediation: '木', summary: '驿马水火相冲，心思多虑奔波，易因助人反生口舌纠葛。' }
    ];

    var LIUHAI_RULES = [
        { branches: ['子', '未'], label: '子未害', summary: '未土冲丑破子丑之合，主暗中掣肘、事与愿违或亲近关系误解。' },
        { branches: ['丑', '午'], label: '丑午害', summary: '午火破未并害午未/子丑之气，火土湿燥相碍，主劳碌耐心损耗。' },
        { branches: ['寅', '巳'], label: '寅巳害', summary: '寅木与巳火相生中带刑害，合作易先热后冷，须防利益边界不清。' },
        { branches: ['卯', '辰'], label: '卯辰害', summary: '卯木克辰土并破辰酉合，主内部别扭、计划卡顿或文书琐碎摩擦。' },
        { branches: ['申', '亥'], label: '申亥害', summary: '金水相生中藏穿害，言语沟通易生隔阂，表面客气而实难交心。' },
        { branches: ['酉', '戌'], label: '酉戌害', summary: '燥土脆金且破卯戌合，主情绪敏感挑剔、关系疏离或合作散淡。' }
    ];

    var SELF_XING_META = {
        '辰': '辰见辰为自刑，湿土重叠易思虑压抑、固执不宣或反复纠结。',
        '午': '午见午为自刑，炎火叠炽易急躁上火、过度自责或自我施压。',
        '酉': '酉见酉为自刑，金气过锐易追求完美苛责自己、人际敏感。',
        '亥': '亥见亥为自刑，寒水重叠易多愁善感、犹豫内耗或过度退让。'
    };

    function parseBranchInput(input) {
        var rawTokens = [];
        if (Array.isArray(input)) {
            for (var i = 0; i < input.length; i += 1) {
                if (typeof input[i] !== 'string') {
                    return { ok: false, error: '地支输入仅支持有效中文地支字符（子丑寅卯辰巳午未申酉戌亥）' };
                }
                var tok = input[i].trim();
                if (!tok) {
                    return { ok: false, error: '地支列表中包含空项，请选择 2 至 4 个有效十二地支' };
                }
                if (BRANCHES.indexOf(tok) === -1) {
                    return { ok: false, error: '包含无效地支「' + tok + '」，仅支持十二地支：子丑寅卯辰巳午未申酉戌亥' };
                }
                rawTokens.push(tok);
            }
        } else if (typeof input === 'string') {
            var compact = input.replace(/[\s,，、·/|+\-]+/g, '');
            if (!compact) {
                return { ok: false, error: '请选择或输入 2 至 4 个十二地支（子丑寅卯辰巳午未申酉戌亥）' };
            }
            var chars = Array.from(compact);
            for (var j = 0; j < chars.length; j += 1) {
                var ch = chars[j];
                if (BRANCHES.indexOf(ch) === -1) {
                    return { ok: false, error: '包含无效地支「' + ch + '」，仅支持十二地支：子丑寅卯辰巳午未申酉戌亥' };
                }
                rawTokens.push(ch);
            }
        } else {
            return { ok: false, error: '请选择或输入 2 至 4 个十二地支（子丑寅卯辰巳午未申酉戌亥）' };
        }

        if (rawTokens.length < 2) {
            return { ok: false, error: '地支关系分析至少需要 2 个地支（当前仅 ' + rawTokens.length + ' 个）' };
        }
        if (rawTokens.length > 4) {
            return { ok: false, error: '地支组合最多支持 4 个地支（对应四柱年、月、日、时支）' };
        }

        return { ok: true, branches: rawTokens };
    }

    function hasAllBranches(presentMap, list) {
        for (var i = 0; i < list.length; i += 1) {
            if (!presentMap[list[i]]) return false;
        }
        return true;
    }

    function formatHiddenText(hiddenStems) {
        return hiddenStems.map(function (h) {
            return h.stem + h.element + '（' + h.role + '）';
        }).join(' · ');
    }

    function buildBranchAdvice(relations, branchCount) {
        var items = [];
        var hasCombine = relations.sanhui.length > 0 || relations.sanheComplete.length > 0 || relations.sanhePartial.length > 0 || relations.liuhe.length > 0;
        var hasTension = relations.liuchong.length > 0 || relations.xing.length > 0 || relations.hai.length > 0;

        if (hasCombine) {
            items.push('合化判定边界：见到六合、三合或三会时，「合」与「合化」须分开看。只有合化五行得月令支持且天干透出引化之气（无强力冲破），才论气势真正转化；否则多按「合聚、牵制或合绊」参断。');
        }

        if (relations.liuchong.length > 0) {
            var mediations = [];
            relations.liuchong.forEach(function (chong) {
                if (chong.mediation && mediations.indexOf(chong.mediation) === -1) {
                    mediations.push(chong.mediation);
                }
            });
            var medNote = mediations.length > 0
                ? '若冲克剧烈，原局或岁运常见以「' + mediations.join(' / ') + '」五行通关疏导（如水木火金土顺生），或借旁支六合呈「贪合忘冲」缓解正面碰撞。'
                : '同类墓库相冲重点看库中所藏本气、余气是否冲开为用。';
            items.push('六冲辩证与化解：六冲本质是「动、开、散、转折」，冲去忌神反主破局立新，冲动用神根基才须防波动。' + medNote);
        }

        if (relations.xing.length > 0 || relations.hai.length > 0) {
            items.push('刑害隐性摩擦：相刑主内部别扭、规章压力与自我纠结（自刑重心态调节）；六害主暗中掣肘与沟通误解。实务中宜拉长决策验证周期，减少意气摩擦，并看天干透出十神是否有印星化煞或食伤舒泄。');
        }

        if (hasCombine && hasTension) {
            items.push('合冲刑害并见顺序：当组合内同时出现合局与冲刑（如寅申巳亥、子午卯酉类多气交织），切忌单凭一条口诀下断语，应按「月令三会三合 → 紧贴与隔位力量 → 合冲解救 → 日主用神喜忌」逐层裁定。');
        }

        if (!hasCombine && !hasTension) {
            items.push('气机平稳提示：当前所选 ' + branchCount + ' 个地支之间无直接六合、三合、三会、六冲、相刑或六害，各自按本气与藏干独立发挥作用，可重点观察相邻地支五行生克及天干通根透出。');
        }

        items.push('全局准绳：任何地支合冲刑害均属中性结构触发机制，最终吉凶必须回到整盘日主强弱、月令司令与用神喜忌判断。');

        var summary;
        if (hasCombine && hasTension) {
            summary = '合冲刑害交织：既有会合聚气，又含冲刑害张力，须分清紧贴隔位与喜忌主次。';
        } else if (hasCombine) {
            summary = '以会合聚气为主：需结合月令与透干判断是「真合化」还是「合而不化/合绊」。';
        } else if (hasTension) {
            summary = '以冲刑害引动为主：重点辨别被冲刑之字属用神还是忌神，并用通关或调候缓和。';
        } else {
            summary = '地支关系平稳：无直接刑冲合害，重在考察各自本气通根与邻支生克。';
        }

        return {
            summary: summary,
            items: items
        };
    }

    /**
     * Analyze 2 to 4 Earthly Branches for Six Harmonies, Triad Combinations,
     * Seasonal Assemblies, Six Clashes, Six Harms, Punishments, and Hidden Stems.
     *
     * @param {string|string[]} input
     * @returns {object}
     */
    function analyzeBranchRelations(input) {
        var parsed = parseBranchInput(input);
        if (!parsed.ok) {
            return { ok: false, error: parsed.error };
        }

        var branches = parsed.branches;
        var countMap = {};
        var uniqueBranches = [];
        branches.forEach(function (b) {
            countMap[b] = (countMap[b] || 0) + 1;
            if (uniqueBranches.indexOf(b) === -1) {
                uniqueBranches.push(b);
            }
        });

        var branchDetails = uniqueBranches.map(function (b) {
            var meta = BRANCH_META[b];
            var mainQiObj = meta.hiddenStems[0];
            return {
                branch: meta.branch,
                count: countMap[b],
                zodiac: meta.zodiac,
                element: meta.element,
                polarity: meta.polarity,
                note: meta.note,
                mainQi: mainQiObj.stem + mainQiObj.element,
                hiddenStems: meta.hiddenStems.map(function (h) {
                    return { stem: h.stem, element: h.element, role: h.role };
                }),
                hiddenText: formatHiddenText(meta.hiddenStems)
            };
        });

        var sanhui = [];
        SANHUI_RULES.forEach(function (rule) {
            if (hasAllBranches(countMap, rule.branches)) {
                sanhui.push({
                    branches: rule.branches.slice(),
                    element: rule.element,
                    direction: rule.direction,
                    label: rule.label,
                    summary: rule.summary
                });
            }
        });

        var sanheComplete = [];
        var sanhePartial = [];
        SANHE_RULES.forEach(function (rule) {
            if (hasAllBranches(countMap, rule.branches)) {
                sanheComplete.push({
                    branches: rule.branches.slice(),
                    element: rule.element,
                    label: rule.label,
                    summary: rule.summary
                });
            } else {
                rule.partials.forEach(function (part) {
                    if (hasAllBranches(countMap, part.pair)) {
                        sanhePartial.push({
                            branches: part.pair.slice(),
                            missingBranch: part.missing,
                            element: rule.element,
                            kind: part.kind,
                            label: part.label,
                            summary: part.note
                        });
                    }
                });
            }
        });

        var liuhe = [];
        LIUHE_RULES.forEach(function (rule) {
            if (hasAllBranches(countMap, rule.branches)) {
                liuhe.push({
                    branches: rule.branches.slice(),
                    element: rule.element,
                    label: rule.label,
                    summary: rule.note
                });
            }
        });

        var liuchong = [];
        LIUCHONG_RULES.forEach(function (rule) {
            if (hasAllBranches(countMap, rule.branches)) {
                liuchong.push({
                    branches: rule.branches.slice(),
                    elementRelation: rule.elementRelation,
                    mediation: rule.mediation,
                    label: rule.label,
                    summary: rule.summary
                });
            }
        });

        var xing = [];
        if (hasAllBranches(countMap, ['子', '卯'])) {
            xing.push({
                branches: ['子', '卯'],
                category: '无礼之刑',
                isComplete: true,
                label: '子卯相刑（无礼之刑）',
                summary: '水木相生中失礼越界，多主情感伦常分寸、沟通直率伤和或水多木漂。'
            });
        }

        if (hasAllBranches(countMap, ['寅', '巳', '申'])) {
            xing.push({
                branches: ['寅', '巳', '申'],
                category: '无恩之刑',
                isComplete: true,
                label: '寅巳申三刑（无恩之刑）',
                summary: '三支齐聚成无恩之刑，刚烈交错，易现好心生怨、文书出行与人事争执。'
            });
        } else {
            if (hasAllBranches(countMap, ['寅', '巳'])) {
                xing.push({
                    branches: ['寅', '巳'],
                    category: '无恩之刑',
                    isComplete: false,
                    label: '寅巳相刑（无恩之刑两支相见）',
                    summary: '寅巳相刑兼带寅巳穿害，热心助人反易生嫌隙或合作内耗。'
                });
            }
            if (hasAllBranches(countMap, ['巳', '申'])) {
                xing.push({
                    branches: ['巳', '申'],
                    category: '无恩之刑',
                    isComplete: false,
                    label: '巳申相刑（无恩之刑兼巳申合）',
                    summary: '巳申刑中带合，既相吸引合作又互相制约摩擦，宜明确权责。'
                });
            }
        }

        if (hasAllBranches(countMap, ['丑', '戌', '未'])) {
            xing.push({
                branches: ['丑', '戌', '未'],
                category: '恃势之刑',
                isComplete: true,
                label: '丑戌未三刑（恃势之刑）',
                summary: '三库土全聚成恃势之刑，固执互不相让，多涉房产契约、资金与管理摩擦。'
            });
        } else {
            if (hasAllBranches(countMap, ['丑', '戌'])) {
                xing.push({
                    branches: ['丑', '戌'],
                    category: '恃势之刑',
                    isComplete: false,
                    label: '丑戌相刑（恃势之刑两支相见）',
                    summary: '湿土燥土相刑，固执守旧与细节摩擦较多，注意契约条款核对。'
                });
            }
            if (hasAllBranches(countMap, ['戌', '未'])) {
                xing.push({
                    branches: ['戌', '未'],
                    category: '恃势之刑',
                    isComplete: false,
                    label: '戌未相刑（恃势之刑两支相见）',
                    summary: '火库木库燥土相刑，气机偏燥，易因立场强硬引发僵持。'
                });
            }
            if (hasAllBranches(countMap, ['丑', '未'])) {
                xing.push({
                    branches: ['丑', '未'],
                    category: '恃势之刑',
                    isComplete: false,
                    label: '丑未相刑（恃势之刑兼丑未冲）',
                    summary: '丑未既冲且刑，库气激荡，易因不动产或人际旧事再生波折。'
                });
            }
        }

        ['辰', '午', '酉', '亥'].forEach(function (selfBranch) {
            if (countMap[selfBranch] >= 2) {
                xing.push({
                    branches: [selfBranch, selfBranch],
                    category: '自刑',
                    isComplete: true,
                    count: countMap[selfBranch],
                    label: selfBranch + selfBranch + '自刑',
                    summary: SELF_XING_META[selfBranch]
                });
            }
        });

        var hai = [];
        LIUHAI_RULES.forEach(function (rule) {
            if (hasAllBranches(countMap, rule.branches)) {
                hai.push({
                    branches: rule.branches.slice(),
                    label: rule.label,
                    summary: rule.summary
                });
            }
        });

        var relations = {
            sanhui: sanhui,
            sanheComplete: sanheComplete,
            sanhePartial: sanhePartial,
            liuhe: liuhe,
            liuchong: liuchong,
            xing: xing,
            hai: hai
        };

        var counts = {
            sanhui: sanhui.length,
            sanheComplete: sanheComplete.length,
            sanhePartial: sanhePartial.length,
            liuhe: liuhe.length,
            liuchong: liuchong.length,
            xing: xing.length,
            hai: hai.length,
            total: sanhui.length + sanheComplete.length + sanhePartial.length + liuhe.length + liuchong.length + xing.length + hai.length
        };

        return {
            ok: true,
            branches: branches.slice(),
            uniqueBranches: uniqueBranches,
            branchDetails: branchDetails,
            relations: relations,
            counts: counts,
            advice: buildBranchAdvice(relations, branches.length),
            error: null
        };
    }

    var branchWidgetSeq = 0;

    function createBranchRelationGroup(titleText, toneClass, items) {
        var box = document.createElement('div');
        box.className = 'bazi-branches__group bazi-branches__group--' + toneClass;

        var title = document.createElement('div');
        title.className = 'bazi-branches__group-title';
        title.textContent = titleText;
        box.appendChild(title);

        var list = document.createElement('ul');
        list.className = 'bazi-branches__rel-list';
        items.forEach(function (item) {
            var li = document.createElement('li');
            li.className = 'bazi-branches__rel-item';

            var head = document.createElement('div');
            head.className = 'bazi-branches__rel-label';
            head.textContent = item.label;
            if (item.element) {
                head.textContent += '（合化：' + item.element + '）';
            } else if (item.elementRelation) {
                head.textContent += '（' + item.elementRelation + '）';
            }

            var desc = document.createElement('div');
            desc.className = 'bazi-branches__rel-desc';
            desc.textContent = item.summary;

            li.appendChild(head);
            li.appendChild(desc);
            list.appendChild(li);
        });
        box.appendChild(list);
        return box;
    }

    function renderBranchRelationsResult(resultEl, res, baseUrl) {
        var nodes = [];

        if (!res || !res.ok) {
            var errBox = document.createElement('div');
            errBox.className = 'jiazi-lookup__error bazi-branches__error';
            errBox.setAttribute('role', 'alert');
            errBox.textContent = (res && res.error) ? res.error : '请选择 2 至 4 个有效十二地支。';
            nodes.push(errBox);

            var hint = document.createElement('p');
            hint.className = 'jiazi-lookup__error-hint';
            hint.textContent = '提示：可先点击上方「寅申巳亥」「子午卯酉」「辰戌丑未」等典型预设，或至少在两个下拉框中选择地支（如：子 + 丑、寅 + 午 + 戌）。';
            nodes.push(hint);

            var errLinks = createActionLinks(
                [
                    { title: '十二地支与藏干全解', url: '/theory/earthly-branches.html' },
                    { title: '干支合冲刑害顺序', url: '/bazi/ganzhi-relations.html' }
                ],
                [
                    { label: '免费排八字看四柱地支', url: 'https://tianjiyao.com/zh/bazi' }
                ],
                baseUrl,
                'bazi-branches__wiki-link',
                'bazi-branches__cta',
                'widget-bazi-branches'
            );
            nodes.push(errLinks[0], errLinks[1]);
            resultEl.replaceChildren.apply(resultEl, nodes);
            decorateWidgetLinks(resultEl);
            return;
        }

        var badge = document.createElement('div');
        badge.className = 'bazi-branches__badge';
        badge.textContent = '当前分析组合：' + res.branches.join(' · ') + '（共 ' + res.branches.length + ' 支 · 检出 ' + res.counts.total + ' 项作用）';
        nodes.push(badge);

        var summaryLine = document.createElement('div');
        summaryLine.className = 'bazi-branches__summary';
        summaryLine.textContent = res.advice.summary;
        nodes.push(summaryLine);

        var hiddenSection = document.createElement('div');
        hiddenSection.className = 'bazi-branches__hidden-section';
        var hiddenTitle = document.createElement('div');
        hiddenTitle.className = 'bazi-branches__section-label';
        hiddenTitle.textContent = '所选地支本气与藏干明细';
        hiddenSection.appendChild(hiddenTitle);

        var cardsGrid = document.createElement('div');
        cardsGrid.className = 'bazi-branches__cards';
        res.branchDetails.forEach(function (detail) {
            var card = document.createElement('div');
            card.className = 'bazi-branches__card';

            var cardHead = document.createElement('div');
            cardHead.className = 'bazi-branches__card-head';
            cardHead.textContent = detail.branch + '（' + detail.zodiac + ' · ' + detail.element + '）' + (detail.count > 1 ? ' ×' + detail.count : '');

            var cardMain = document.createElement('div');
            cardMain.className = 'bazi-branches__card-main';
            cardMain.textContent = '本气：' + detail.mainQi + ' · ' + detail.polarity;

            var cardHidden = document.createElement('div');
            cardHidden.className = 'bazi-branches__card-hidden';
            cardHidden.textContent = '藏干：' + detail.hiddenText;

            card.appendChild(cardHead);
            card.appendChild(cardMain);
            card.appendChild(cardHidden);
            cardsGrid.appendChild(card);
        });
        hiddenSection.appendChild(cardsGrid);
        nodes.push(hiddenSection);

        var rels = res.relations;
        var relGrid = document.createElement('div');
        relGrid.className = 'bazi-branches__groups';
        if (rels.sanhui.length > 0) {
            relGrid.appendChild(createBranchRelationGroup('三会方局（季气专旺）', 'harmony', rels.sanhui));
        }
        if (rels.sanheComplete.length > 0) {
            relGrid.appendChild(createBranchRelationGroup('三合局（完整成局）', 'harmony', rels.sanheComplete));
        }
        if (rels.sanhePartial.length > 0) {
            relGrid.appendChild(createBranchRelationGroup('半合 / 拱合', 'harmony', rels.sanhePartial));
        }
        if (rels.liuhe.length > 0) {
            relGrid.appendChild(createBranchRelationGroup('地支六合与合化五行', 'harmony', rels.liuhe));
        }
        if (rels.liuchong.length > 0) {
            relGrid.appendChild(createBranchRelationGroup('地支六冲（变动与对击）', 'clash', rels.liuchong));
        }
        if (rels.xing.length > 0) {
            relGrid.appendChild(createBranchRelationGroup('地支相刑（无礼 / 无恩 / 恃势 / 自刑）', 'clash', rels.xing));
        }
        if (rels.hai.length > 0) {
            relGrid.appendChild(createBranchRelationGroup('地支相害 / 六穿', 'clash', rels.hai));
        }

        if (relGrid.children.length > 0) {
            nodes.push(relGrid);
        } else {
            var calmEl = document.createElement('div');
            calmEl.className = 'bazi-branches__calm';
            calmEl.textContent = '所选地支之间暂未构成直接六合、三合、三会、六冲、相刑或六害，以各自本气藏干与邻位五行生克为主。';
            nodes.push(calmEl);
        }

        var adviceBox = document.createElement('div');
        adviceBox.className = 'bazi-branches__advice';
        adviceBox.setAttribute('role', 'note');
        var adviceTitle = document.createElement('div');
        adviceTitle.className = 'bazi-branches__advice-title';
        adviceTitle.textContent = '实战判断与化解提示';
        adviceBox.appendChild(adviceTitle);

        var adviceList = document.createElement('ul');
        adviceList.className = 'bazi-branches__advice-list';
        res.advice.items.forEach(function (tip) {
            var li = document.createElement('li');
            li.textContent = tip;
            adviceList.appendChild(li);
        });
        adviceBox.appendChild(adviceList);
        nodes.push(adviceBox);

        var linkRows = createActionLinks(
            [
                { title: '十二地支与藏干全解', url: '/theory/earthly-branches.html' },
                { title: '八字干支合冲刑害', url: '/bazi/ganzhi-relations.html' },
                { title: '用神喜忌与调候通关', url: '/bazi/yongshen-tiaohou.html' }
            ],
            [
                { label: '免费排八字看地支作用', url: 'https://tianjiyao.com/zh/bazi' },
                { label: '四柱八字排盘计算器', url: 'https://tianjiyao.com/zh/bazi/four-pillars-calculator' }
            ],
            baseUrl,
            'bazi-branches__wiki-link',
            'bazi-branches__cta',
            'widget-bazi-branches'
        );
        nodes.push(linkRows[0], linkRows[1]);

        resultEl.replaceChildren.apply(resultEl, nodes);
        decorateWidgetLinks(resultEl);
    }

    function initBranchRelationsWidget(widget) {
        if (!widget || widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');
        branchWidgetSeq += 1;

        var uid = 'branches-' + branchWidgetSeq;
        var baseUrl = widget.getAttribute('data-base-url') || '/';

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '🔀 地支刑冲会合速查器（2–4 支组合分析）';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '选择 2 至 4 个十二地支（对应四柱年、月、日、时支或岁运流年引动），实时查清六合、三合、三会、六冲、相刑、六害、藏干与化解建议。';

        var controlsEl = document.createElement('div');
        controlsEl.className = 'bazi-branches__controls';

        var presetsWrap = document.createElement('div');
        presetsWrap.className = 'bazi-branches__presets-wrap';
        var presetsLabel = document.createElement('div');
        presetsLabel.className = 'bazi-branches__label';
        presetsLabel.textContent = '经典地支组合预设';
        presetsWrap.appendChild(presetsLabel);

        var presetsRow = document.createElement('div');
        presetsRow.className = 'bazi-branches__presets';

        var PRESETS = [
            { value: '寅申巳亥', label: '寅申巳亥（四生驿马）' },
            { value: '子午卯酉', label: '子午卯酉（四正桃花）' },
            { value: '辰戌丑未', label: '辰戌丑未（四墓库）' },
            { value: '申子辰', label: '申子辰（三合水局）' },
            { value: '寅卯辰', label: '寅卯辰（三会木方）' },
            { value: '辰辰', label: '辰辰（自刑示例）' }
        ];

        var slotSelects = [];
        var SLOT_LABELS = ['第 1 支（如年支）', '第 2 支（如月支）', '第 3 支（如日支/可选）', '第 4 支（如时支/可选）'];
        var DEFAULT_BRANCHES = ['寅', '申', '巳', '亥'];

        PRESETS.forEach(function (preset) {
            var pBtn = document.createElement('button');
            pBtn.type = 'button';
            pBtn.className = 'bazi-branches__preset';
            pBtn.setAttribute('data-branches-preset', preset.value);
            pBtn.textContent = preset.label;
            pBtn.addEventListener('click', function () {
                var chars = Array.from(preset.value);
                for (var s = 0; s < slotSelects.length; s += 1) {
                    slotSelects[s].value = chars[s] || '';
                }
                runBranchAnalysis(true, 'preset:' + preset.value);
            });
            presetsRow.appendChild(pBtn);
        });
        presetsWrap.appendChild(presetsRow);
        controlsEl.appendChild(presetsWrap);

        var slotsGrid = document.createElement('div');
        slotsGrid.className = 'bazi-branches__slots';

        SLOT_LABELS.forEach(function (slotText, idx) {
            var field = document.createElement('div');
            field.className = 'bazi-branches__slot';

            var label = document.createElement('label');
            label.className = 'bazi-branches__slot-label';
            label.setAttribute('for', uid + '-slot-' + idx);
            label.textContent = slotText;

            var select = document.createElement('select');
            select.setAttribute('id', uid + '-slot-' + idx);
            select.className = 'bazi-branches__select trigram-calc-select';
            select.setAttribute('data-branches-slot', String(idx));

            var emptyOpt = document.createElement('option');
            emptyOpt.value = '';
            emptyOpt.textContent = '— 未选 / 留空 —';
            select.appendChild(emptyOpt);

            BRANCHES.forEach(function (b, bIdx) {
                var opt = document.createElement('option');
                opt.value = b;
                opt.textContent = b + '（' + ZODIACS[bIdx] + ' · ' + BRANCH_ELEMENTS[bIdx] + '）';
                select.appendChild(opt);
            });
            select.value = DEFAULT_BRANCHES[idx] || '';

            select.addEventListener('change', function () {
                var chosen = collectSelectedBranches();
                runBranchAnalysis(true, 'select:' + (chosen.join('') || 'empty'));
            });

            slotSelects.push(select);
            field.appendChild(label);
            field.appendChild(select);
            slotsGrid.appendChild(field);
        });
        controlsEl.appendChild(slotsGrid);

        var toolbar = document.createElement('div');
        toolbar.className = 'bazi-branches__toolbar';
        var clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'bazi-branches__clear';
        clearBtn.setAttribute('data-branches-clear', '1');
        clearBtn.textContent = '清空重选（至少选 2 支）';
        clearBtn.addEventListener('click', function () {
            slotSelects.forEach(function (sel) {
                sel.value = '';
            });
            runBranchAnalysis(true, 'clear');
        });
        toolbar.appendChild(clearBtn);
        controlsEl.appendChild(toolbar);

        var resultEl = document.createElement('div');
        resultEl.className = 'bazi-branches__result trigram-calc-result';
        resultEl.setAttribute('aria-live', 'polite');

        function collectSelectedBranches() {
            var out = [];
            slotSelects.forEach(function (sel) {
                var val = String(sel.value || '').trim();
                if (val) out.push(val);
            });
            return out;
        }

        function runBranchAnalysis(shouldTrack, actionName) {
            var selected = collectSelectedBranches();
            var res = analyzeBranchRelations(selected);
            renderBranchRelationsResult(resultEl, res, baseUrl);
            if (shouldTrack) {
                emitInteractEvent('bazi-branches', actionName || ('branches:' + selected.join('')));
            }
        }

        widget.replaceChildren(titleEl, descEl, controlsEl, resultEl);
        runBranchAnalysis(false);
    }

    // ------------------------------------------------------------------------
    // Heavenly Stems Relations & Bazi Luck-Cycle Direction / Start-Age Calculator
    // ------------------------------------------------------------------------

    var STEM_HE_RULES = [
        {
            stems: ['甲', '己'],
            pairLabel: '甲己合',
            huaElement: '土',
            label: '甲己合化土',
            alias: '中正之合',
            summary: '阳木甲与阴土己阴阳相合，主讲信重诺、务实协调与中正守成之象。'
        },
        {
            stems: ['乙', '庚'],
            pairLabel: '乙庚合',
            huaElement: '金',
            label: '乙庚合化金',
            alias: '仁义之合',
            summary: '阴木乙与阳金庚阴阳相合，刚柔相济，主果决担当、守义重诺与条理裁断。'
        },
        {
            stems: ['丙', '辛'],
            pairLabel: '丙辛合',
            huaElement: '水',
            label: '丙辛合化水',
            alias: '威制之合',
            summary: '阳火丙与阴金辛阴阳相合，威严与精致互吸，主威仪法度、公私分明。'
        },
        {
            stems: ['丁', '壬'],
            pairLabel: '丁壬合',
            huaElement: '木',
            label: '丁壬合化木',
            alias: '淫昵 / 仁寿之合',
            summary: '阴火丁与阳水壬阴阳相合，情感细腻敏锐，兼主审美悟性与人际共情牵引。'
        },
        {
            stems: ['戊', '癸'],
            pairLabel: '戊癸合',
            huaElement: '火',
            label: '戊癸合化火',
            alias: '无情 / 老少之合',
            summary: '阳土戊与阴水癸阴阳相合，多主务实契约、跨龄协作或利益互补结合。'
        }
    ];

    var STEM_CHONG_RULES = [
        {
            stems: ['甲', '庚'],
            pairLabel: '甲庚冲',
            label: '甲庚相冲',
            action: '庚金克甲木（阳金伐阳木）',
            mediation: '水',
            summary: '东方阳木与西方阳金正对相冲，主外部变动、岗位竞争、决断张力或头面筋骨受克；见壬癸亥子水可金水木顺生通关。'
        },
        {
            stems: ['乙', '辛'],
            pairLabel: '乙辛冲',
            label: '乙辛相冲',
            action: '辛金克乙木（阴金剪阴木）',
            mediation: '水',
            summary: '东方阴木与西方阴金正对相冲，主细致筹划遇刚性修剪、文书口舌或肝胆筋脉敏弱；见水星可柔化泄金生木。'
        },
        {
            stems: ['丙', '壬'],
            pairLabel: '丙壬冲',
            label: '丙壬相冲',
            action: '壬水克丙火（阳水激阳火）',
            mediation: '木',
            summary: '南方阳火与北方阳水正对相冲，既主思路激荡与名位起伏，也需防情绪躁急或奔波损耗；见甲乙寅卯木可水木火顺流通关。'
        },
        {
            stems: ['丁', '癸'],
            pairLabel: '丁癸冲',
            label: '丁癸相冲',
            action: '癸水克丁火（阴水熄阴火）',
            mediation: '木',
            summary: '南方阴火与北方阴水正对相冲，主心神细腻而易生暗虑摇摆；得甲乙木印星扶火化水，反能转敏锐为巧思。'
        }
    ];

    function findStemRule(rules, sA, sB) {
        for (var i = 0; i < rules.length; i += 1) {
            var pair = rules[i].stems;
            if ((pair[0] === sA && pair[1] === sB) || (pair[0] === sB && pair[1] === sA)) {
                return rules[i];
            }
        }
        return null;
    }

    /**
     * Analyze two Heavenly Stems for Five Combinations (天干五合), Four Clashes (天干四冲),
     * Five-Element generating/controlling/same-element support, and Yin-Yang contrast.
     *
     * @param {string} stemA
     * @param {string} stemB
     * @returns {object}
     */
    function calcStemRelation(stemA, stemB) {
        var idxA = typeof stemA === 'string' ? STEMS.indexOf(stemA.trim()) : -1;
        var idxB = typeof stemB === 'string' ? STEMS.indexOf(stemB.trim()) : -1;
        if (idxA === -1 || idxB === -1) {
            return {
                ok: false,
                error: '请选择或输入有效的天干（甲乙丙丁戊己庚辛壬癸）'
            };
        }

        var sA = STEMS[idxA];
        var sB = STEMS[idxB];
        var elemIdxA = Math.floor(idxA / 2);
        var elemIdxB = Math.floor(idxB / 2);
        var elementA = ELEMENTS[elemIdxA];
        var elementB = ELEMENTS[elemIdxB];
        var polarityA = idxA % 2 === 0 ? '阳' : '阴';
        var polarityB = idxB % 2 === 0 ? '阳' : '阴';
        var polarityMatch = polarityA === polarityB;

        var diff = (elemIdxB - elemIdxA + 5) % 5;
        var elementRelation;
        var elementAction;
        if (diff === 0) {
            elementRelation = '比和';
            elementAction = sA === sB
                ? sA + '与' + sB + '同干伏吟，纯' + polarityA + elementA + '比肩同气'
                : sA + '、' + sB + '同属' + elementA + '行（阴阳异气比助）';
        } else if (diff === 1) {
            elementRelation = '相生';
            elementAction = sA + elementA + '生' + sB + elementB;
        } else if (diff === 4) {
            elementRelation = '相生';
            elementAction = sB + elementB + '生' + sA + elementA;
        } else if (diff === 2) {
            elementRelation = '相克';
            elementAction = sA + elementA + '克' + sB + elementB;
        } else {
            elementRelation = '相克';
            elementAction = sB + elementB + '克' + sA + elementA;
        }

        var heRule = findStemRule(STEM_HE_RULES, sA, sB);
        var chongRule = findStemRule(STEM_CHONG_RULES, sA, sB);
        var aToBSpec = calcTenGod(sA, sB);
        var bToASpec = calcTenGod(sB, sA);

        var relationType;
        var summary;
        var nonTransformNote = '';
        var advice;

        if (heRule) {
            relationType = '天干五合';
            summary = heRule.label + '（' + heRule.alias + '）：化神为「' + heRule.huaElement + '」。' + heRule.summary;
            nonTransformNote = '合而不化提示：天干「合」与「合化」须严格区分。只有化神「' + heRule.huaElement + '」得月令司令支持、地支见强根引化且无强旺克神破局时，才论真化；若无令无根，则多按「合而不化（合绊或合而有情）」参断，' + sA + elementA + '与' + sB + elementB + '原本五行属性依然存在。';
            advice = nonTransformNote;
        } else if (chongRule) {
            relationType = '天干四冲';
            summary = chongRule.label + '（' + chongRule.action + '）：' + chongRule.summary;
            advice = '天干四冲属显性对冲（戊己居中央故无本气天干冲）。实盘中须先辨被冲天干是用神还是忌神，若需缓和冲战，可观察命局或岁运是否见「' + chongRule.mediation + '」行通关疏导。';
        } else if (elementRelation === '比和') {
            relationType = '同气比和';
            summary = elementAction + '：同类帮扶聚气，亦须留意同类叠重时的竞争分夺与固执倾向。';
            advice = '比和关系重在看原局日主旺衰：身弱得比劫帮身为喜，身旺再见比劫叠透则宜配官杀或食伤疏导。';
        } else if (elementRelation === '相生') {
            relationType = '五行相生';
            summary = elementAction + '：呈顺生流通之势，' + (polarityMatch ? '同性相生偏于直接有力（如偏印/食神之气）。' : '异性相生偏于温润有情（如正印/伤官之气）。');
            advice = '五行相生亦讲过犹不及：印重反压食伤，食伤泄重反耗日主，需结合全局旺衰与用神喜忌取舍。';
        } else {
            relationType = '五行相克';
            summary = elementAction + '：虽非正对四冲，仍具制化约束之力（' + (polarityMatch ? '同性相克偏刚直，类似七杀制衡' : '异性相克偏温和，类似正官约身') + '）。';
            advice = '天干相克并非一律论凶，若克去忌神或成「食神制杀」「财印平衡」反成佳构，须结合月令与地支通根判断。';
        }

        return {
            ok: true,
            stemA: sA,
            stemB: sB,
            elementA: elementA,
            elementB: elementB,
            polarityA: polarityA,
            polarityB: polarityB,
            polarityMatch: polarityMatch,
            polaritySummary: polarityMatch
                ? '阴阳同性（同为' + polarityA + '干，显性直接）'
                : '阴阳异性（一阳一阴，交互调和）',
            relationType: relationType,
            isCombination: Boolean(heRule),
            combination: heRule ? {
                pairLabel: heRule.pairLabel,
                huaElement: heRule.huaElement,
                label: heRule.label,
                alias: heRule.alias,
                summary: heRule.summary,
                nonTransformNote: nonTransformNote
            } : null,
            isClash: Boolean(chongRule),
            clash: chongRule ? {
                pairLabel: chongRule.pairLabel,
                label: chongRule.label,
                action: chongRule.action,
                mediation: chongRule.mediation,
                summary: chongRule.summary
            } : null,
            elementRelation: elementRelation,
            elementAction: elementAction,
            aToB: aToBSpec ? aToBSpec.tenGod : '',
            bToA: bToASpec ? bToASpec.tenGod : '',
            summary: summary,
            nonTransformNote: nonTransformNote,
            advice: advice,
            error: null
        };
    }

    /**
     * Determine Bazi Major Luck-Cycle (大运) forward/reverse direction from birth year stem and gender.
     *
     * @param {string} yearStem
     * @param {string} gender
     * @returns {object}
     */
    function calcLuckDirection(yearStem, gender) {
        var cleanStem = typeof yearStem === 'string' ? yearStem.trim() : '';
        var cleanGender = typeof gender === 'string' ? gender.trim() : '';
        var sIdx = STEMS.indexOf(cleanStem);

        if (sIdx === -1) {
            return {
                ok: false,
                error: '请选择有效的年柱天干（甲乙丙丁戊己庚辛壬癸）'
            };
        }
        if (cleanGender !== '男' && cleanGender !== '女') {
            return {
                ok: false,
                error: '性别仅支持「男」或「女」'
            };
        }

        var polarity = sIdx % 2 === 0 ? '阳' : '阴';
        var stemElement = ELEMENTS[Math.floor(sIdx / 2)];
        var isForward = (polarity === '阳' && cleanGender === '男') || (polarity === '阴' && cleanGender === '女');
        var direction = isForward ? '顺行' : '逆行';
        var category = polarity + cleanGender;

        return {
            ok: true,
            yearStem: cleanStem,
            stemElement: stemElement,
            polarity: polarity,
            gender: cleanGender,
            category: category,
            isForward: isForward,
            direction: direction,
            mnemonic: '阳男阴女顺行，阴男阳女逆行',
            solarTermRule: isForward
                ? '从出生日顺数至下一个「节」（立春、惊蛰、清明、立夏、芒种、小暑、立秋、白露、寒露、立冬、大雪、小寒；非中气）。'
                : '从出生日逆数至上一个「节」（非中气）。',
            pillarRule: isForward
                ? '从月柱干支起，按六十甲子顺序向后顺排十年大运。'
                : '从月柱干支起，按六十甲子顺序向前逆排十年大运。',
            error: null
        };
    }

    /**
     * Convert days to nearest solar term ("节") into luck start age using the classical 3 days = 1 year, 1 day = 4 months rule.
     *
     * @param {number|string} days
     * @returns {object}
     */
    function convertDaysToLuckStart(days) {
        var parsed;
        if (typeof days === 'number') {
            parsed = days;
        } else if (typeof days === 'string') {
            var trimmed = days.trim();
            parsed = trimmed === '' ? NaN : Number(trimmed);
        } else {
            parsed = NaN;
        }

        if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0 || parsed > 365) {
            return {
                ok: false,
                error: '请输入 0 至 365 之间的整数天数（距最近节令天数，常见为 0–32 天）'
            };
        }

        var years = Math.floor(parsed / 3);
        var remainderDays = parsed % 3;
        var months = remainderDays * 4;

        return {
            ok: true,
            days: parsed,
            years: years,
            months: months,
            remainderDays: remainderDays,
            formatted: years + ' 岁 ' + months + ' 个月',
            formula: parsed + ' 天 ÷ 3 = ' + years + ' 岁余 ' + remainderDays + ' 天（' + remainderDays + ' × 4 = ' + months + ' 个月）',
            note: parsed > 32
                ? '提示：相邻两个「节」之间通常间隔 29 至 32 天，请核对是否误跨节气或将「中气」计入。'
                : '按传统「三天折一岁、一天折四个月」换算；若精细到时辰，则 1 个时辰约折 10 天（12 个时辰合 4 个月）。',
            error: null
        };
    }

    var stemsLuckWidgetSeq = 0;

    function createStemsLuckSelect(id, labelText, options, defaultVal, dataAttr) {
        var field = document.createElement('div');
        field.className = 'bazi-stems-luck__field';

        var label = document.createElement('label');
        label.className = 'bazi-stems-luck__field-label';
        label.setAttribute('for', id);
        label.textContent = labelText;

        var select = document.createElement('select');
        select.setAttribute('id', id);
        select.className = 'bazi-stems-luck__select trigram-calc-select';
        if (dataAttr) {
            select.setAttribute(dataAttr, '1');
        }

        options.forEach(function (optMeta) {
            var opt = document.createElement('option');
            opt.value = optMeta.value;
            opt.textContent = optMeta.label;
            if (optMeta.value === defaultVal) {
                opt.selected = true;
            }
            select.appendChild(opt);
        });
        select.value = defaultVal;

        field.appendChild(label);
        field.appendChild(select);
        return { field: field, select: select };
    }

    function renderStemRelationResult(resultEl, res) {
        var nodes = [];
        if (!res || !res.ok) {
            var errBox = document.createElement('div');
            errBox.className = 'bazi-stems-luck__error';
            errBox.setAttribute('role', 'alert');
            errBox.textContent = (res && res.error) ? res.error : '请选择有效天干。';
            nodes.push(errBox);
            resultEl.replaceChildren.apply(resultEl, nodes);
            return;
        }

        var badge = document.createElement('div');
        badge.className = 'bazi-stems-luck__badge';
        if (res.isCombination) {
            badge.classList.add('is-combination');
            badge.textContent = res.relationType + ' · ' + res.combination.label + '（' + res.combination.alias + '）';
        } else if (res.isClash) {
            badge.classList.add('is-clash');
            badge.textContent = res.relationType + ' · ' + res.clash.label;
        } else {
            badge.textContent = res.relationType + ' · ' + res.elementRelation;
        }
        nodes.push(badge);

        var compareRow = document.createElement('div');
        compareRow.className = 'bazi-stems-luck__compare';
        compareRow.textContent =
            res.stemA + '（' + res.polarityA + res.elementA + '） × ' +
            res.stemB + '（' + res.polarityB + res.elementB + '） · ' +
            res.elementAction + ' · ' + res.polaritySummary;
        nodes.push(compareRow);

        var tenGodRow = document.createElement('div');
        tenGodRow.className = 'bazi-stems-luck__tengod-hint';
        tenGodRow.textContent =
            '互为十神视角：以 ' + res.stemA + ' 为日主则 ' + res.stemB + ' 为「' + res.aToB + '」；' +
            '以 ' + res.stemB + ' 为日主则 ' + res.stemA + ' 为「' + res.bToA + '」。';
        nodes.push(tenGodRow);

        var summaryEl = document.createElement('p');
        summaryEl.className = 'bazi-stems-luck__summary';
        summaryEl.textContent = res.summary;
        nodes.push(summaryEl);

        var noteEl = document.createElement('div');
        noteEl.className = 'bazi-stems-luck__note';
        noteEl.setAttribute('role', 'note');
        noteEl.textContent = res.advice;
        nodes.push(noteEl);

        resultEl.replaceChildren.apply(resultEl, nodes);
    }

    function renderLuckDirectionResult(resultEl, dirRes, ageRes) {
        var nodes = [];
        if (!dirRes || !dirRes.ok) {
            var dirErr = document.createElement('div');
            dirErr.className = 'bazi-stems-luck__error';
            dirErr.setAttribute('role', 'alert');
            dirErr.textContent = (dirRes && dirRes.error) ? dirRes.error : '请检查年干与性别输入。';
            nodes.push(dirErr);
            resultEl.replaceChildren.apply(resultEl, nodes);
            return;
        }

        var badge = document.createElement('div');
        badge.className = 'bazi-stems-luck__badge ' + (dirRes.isForward ? 'is-forward' : 'is-reverse');
        badge.textContent = dirRes.yearStem + '年（' + dirRes.polarity + dirRes.stemElement + '）· ' + dirRes.category + ' · 大运' + dirRes.direction;
        nodes.push(badge);

        var ruleLine = document.createElement('div');
        ruleLine.className = 'bazi-stems-luck__compare';
        ruleLine.textContent = '总诀：' + dirRes.mnemonic + ' → ' + dirRes.pillarRule;
        nodes.push(ruleLine);

        var termLine = document.createElement('p');
        termLine.className = 'bazi-stems-luck__summary';
        termLine.textContent = '数节令方法：' + dirRes.solarTermRule;
        nodes.push(termLine);

        if (!ageRes || !ageRes.ok) {
            var ageErr = document.createElement('div');
            ageErr.className = 'bazi-stems-luck__error';
            ageErr.setAttribute('role', 'alert');
            ageErr.textContent = (ageRes && ageRes.error) ? ageRes.error : '请输入有效的距节令天数。';
            nodes.push(ageErr);
        } else {
            var ageCard = document.createElement('div');
            ageCard.className = 'bazi-stems-luck__age-card';

            var ageMain = document.createElement('div');
            ageMain.className = 'bazi-stems-luck__age-main';
            ageMain.textContent = '推算起运岁数：约 ' + ageRes.formatted + '起运';

            var ageFormula = document.createElement('div');
            ageFormula.className = 'bazi-stems-luck__age-formula';
            ageFormula.textContent = '折算公式：' + ageRes.formula;

            var ageNote = document.createElement('div');
            ageNote.className = 'bazi-stems-luck__note';
            ageNote.setAttribute('role', 'note');
            ageNote.textContent = ageRes.note;

            ageCard.appendChild(ageMain);
            ageCard.appendChild(ageFormula);
            ageCard.appendChild(ageNote);
            nodes.push(ageCard);
        }

        resultEl.replaceChildren.apply(resultEl, nodes);
    }

    function initStemsLuckWidget(widget) {
        if (!widget || widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');
        stemsLuckWidgetSeq += 1;

        var uid = 'stems-luck-' + stemsLuckWidgetSeq;
        var baseUrl = widget.getAttribute('data-base-url') || '/';

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '✨ 天干五合四冲与大运起运推演器';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '上栏对照天干五合（化神与合而不化）、四冲及五行阴阳生克；下栏按出生年干、性别与距节令天数推算大运顺逆与三天折一岁起运年龄。';

        var stemOptions = STEMS.map(function (s) {
            return { value: s, label: s + '（' + stemSubLabel(s) + '）' };
        });

        // Section 1: Heavenly Stems Combination / Clash / Five Elements
        var stemSection = document.createElement('section');
        stemSection.className = 'bazi-stems-luck__section';
        var stemHeading = document.createElement('div');
        stemHeading.className = 'bazi-stems-luck__section-title';
        stemHeading.textContent = '一、天干五合 · 四冲 · 生克阴阳对照';
        stemSection.appendChild(stemHeading);

        var presetsRow = document.createElement('div');
        presetsRow.className = 'bazi-stems-luck__presets';
        [
            { a: '甲', b: '己', label: '甲己合土' },
            { a: '乙', b: '庚', label: '乙庚合金' },
            { a: '丙', b: '辛', label: '丙辛合水' },
            { a: '丁', b: '壬', label: '丁壬合木' },
            { a: '戊', b: '癸', label: '戊癸合火' },
            { a: '甲', b: '庚', label: '甲庚相冲' },
            { a: '丙', b: '壬', label: '丙壬相冲' }
        ].forEach(function (preset) {
            var pBtn = document.createElement('button');
            pBtn.type = 'button';
            pBtn.className = 'bazi-stems-luck__preset';
            pBtn.setAttribute('data-stems-preset', preset.a + preset.b);
            pBtn.textContent = preset.label;
            pBtn.addEventListener('click', function () {
                stemACtrl.select.value = preset.a;
                stemBCtrl.select.value = preset.b;
                updateStemResult(true);
            });
            presetsRow.appendChild(pBtn);
        });
        stemSection.appendChild(presetsRow);

        var stemGrid = document.createElement('div');
        stemGrid.className = 'bazi-stems-luck__grid';
        var stemACtrl = createStemsLuckSelect(uid + '-stem-a', '第一位天干', stemOptions, '甲', 'data-stems-a');
        var stemBCtrl = createStemsLuckSelect(uid + '-stem-b', '第二位天干', stemOptions, '己', 'data-stems-b');
        stemGrid.appendChild(stemACtrl.field);
        stemGrid.appendChild(stemBCtrl.field);
        stemSection.appendChild(stemGrid);

        var stemResultEl = document.createElement('div');
        stemResultEl.className = 'bazi-stems-luck__result trigram-calc-result';
        stemResultEl.setAttribute('aria-live', 'polite');
        stemSection.appendChild(stemResultEl);

        // Section 2: Luck Cycle Direction & Start Age
        var luckSection = document.createElement('section');
        luckSection.className = 'bazi-stems-luck__section';
        var luckHeading = document.createElement('div');
        luckHeading.className = 'bazi-stems-luck__section-title';
        luckHeading.textContent = '二、大运顺逆（阳男阴女顺行）与起运岁数折算';
        luckSection.appendChild(luckHeading);

        var luckGrid = document.createElement('div');
        luckGrid.className = 'bazi-stems-luck__grid bazi-stems-luck__grid--luck';

        var yearStemCtrl = createStemsLuckSelect(uid + '-year-stem', '出生年干（年柱天干）', stemOptions, '壬', 'data-luck-year-stem');
        luckGrid.appendChild(yearStemCtrl.field);

        var genderState = '男';
        var genderField = document.createElement('div');
        genderField.className = 'bazi-stems-luck__field';
        var genderLabel = document.createElement('div');
        genderLabel.className = 'bazi-stems-luck__field-label';
        genderLabel.textContent = '命主性别';
        genderField.appendChild(genderLabel);

        var genderGroup = document.createElement('div');
        genderGroup.className = 'bazi-stems-luck__pills';
        genderGroup.setAttribute('role', 'radiogroup');
        genderGroup.setAttribute('aria-label', '命主性别');
        var genderButtons = [];
        ['男', '女'].forEach(function (g, gIdx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'bazi-stems-luck__pill';
            btn.setAttribute('role', 'radio');
            btn.setAttribute('data-luck-gender', g);
            btn.textContent = g + '命';
            setRadioButtonState(btn, g === genderState);

            btn.addEventListener('click', function () {
                selectGender(g, null, true);
            });
            btn.addEventListener('keydown', function (event) {
                var key = event && event.key;
                var nextIdx = -1;
                if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowUp') {
                    nextIdx = gIdx === 0 ? 1 : 0;
                } else if (key === 'Home') {
                    nextIdx = 0;
                } else if (key === 'End') {
                    nextIdx = 1;
                } else {
                    return;
                }
                if (typeof event.preventDefault === 'function') {
                    event.preventDefault();
                }
                var nextGender = nextIdx === 0 ? '男' : '女';
                selectGender(nextGender, genderButtons[nextIdx], true);
            });

            genderButtons.push(btn);
            genderGroup.appendChild(btn);
        });
        genderField.appendChild(genderGroup);
        luckGrid.appendChild(genderField);

        var daysField = document.createElement('div');
        daysField.className = 'bazi-stems-luck__field';
        var daysLabel = document.createElement('label');
        daysLabel.className = 'bazi-stems-luck__field-label';
        daysLabel.setAttribute('for', uid + '-days');
        daysLabel.textContent = '出生日距最近「节」天数（0–32）';
        var daysInput = document.createElement('input');
        daysInput.type = 'number';
        daysInput.setAttribute('id', uid + '-days');
        daysInput.className = 'bazi-stems-luck__input';
        daysInput.setAttribute('min', '0');
        daysInput.setAttribute('max', '365');
        daysInput.setAttribute('step', '1');
        daysInput.setAttribute('data-luck-days', '1');
        daysInput.value = '20';
        daysField.appendChild(daysLabel);
        daysField.appendChild(daysInput);
        luckGrid.appendChild(daysField);

        luckSection.appendChild(luckGrid);

        var luckResultEl = document.createElement('div');
        luckResultEl.className = 'bazi-stems-luck__result trigram-calc-result';
        luckResultEl.setAttribute('aria-live', 'polite');
        luckSection.appendChild(luckResultEl);

        // Shared Wiki & CTA Links
        var linksWrap = document.createElement('div');
        linksWrap.className = 'bazi-stems-luck__links';
        var linkRows = createActionLinks(
            [
                { title: '十天干五行与五合四冲', url: '/theory/heavenly-stems.html' },
                { title: '八字大运流年与起运', url: '/bazi/luck-cycles.html' },
                { title: '干支合冲刑害判断顺序', url: '/bazi/ganzhi-relations.html' }
            ],
            [
                { label: '免费测算我的大运流年', url: 'https://tianjiyao.com/zh/online-bazi-fortune' },
                { label: '前往主站八字排盘', url: 'https://tianjiyao.com/zh/bazi' }
            ],
            baseUrl,
            'bazi-stems-luck__wiki-link',
            'bazi-stems-luck__cta',
            'widget-bazi-stems-luck'
        );
        linksWrap.appendChild(linkRows[0]);
        linksWrap.appendChild(linkRows[1]);

        function selectGender(nextGender, focusBtn, shouldTrack) {
            genderState = nextGender;
            genderButtons.forEach(function (btn) {
                setRadioButtonState(btn, btn.getAttribute('data-luck-gender') === genderState);
            });
            if (focusBtn && typeof focusBtn.focus === 'function') {
                focusBtn.focus();
            }
            updateLuckResult(shouldTrack);
        }

        function updateStemResult(shouldTrack) {
            var res = calcStemRelation(stemACtrl.select.value, stemBCtrl.select.value);
            renderStemRelationResult(stemResultEl, res);
            decorateWidgetLinks(widget);
            if (shouldTrack) {
                emitInteractEvent('bazi-stems-luck', 'stems:' + stemACtrl.select.value + stemBCtrl.select.value);
            }
        }

        function updateLuckResult(shouldTrack) {
            var dirRes = calcLuckDirection(yearStemCtrl.select.value, genderState);
            var ageRes = convertDaysToLuckStart(daysInput.value);
            if (!ageRes.ok) {
                daysInput.setAttribute('aria-invalid', 'true');
            } else {
                daysInput.removeAttribute('aria-invalid');
            }
            renderLuckDirectionResult(luckResultEl, dirRes, ageRes);
            decorateWidgetLinks(widget);
            if (shouldTrack) {
                emitInteractEvent('bazi-stems-luck', 'luck:' + yearStemCtrl.select.value + genderState + ':' + String(daysInput.value).trim());
            }
        }

        stemACtrl.select.addEventListener('change', function () { updateStemResult(true); });
        stemBCtrl.select.addEventListener('change', function () { updateStemResult(true); });
        yearStemCtrl.select.addEventListener('change', function () { updateLuckResult(true); });
        daysInput.addEventListener('input', function () {
            var trimmed = String(daysInput.value || '').trim();
            if (trimmed === '') {
                daysInput.removeAttribute('aria-invalid');
                return;
            }
            updateLuckResult(false);
        });
        daysInput.addEventListener('change', function () { updateLuckResult(true); });

        widget.replaceChildren(titleEl, descEl, stemSection, luckSection, linksWrap);
        updateStemResult(false);
        updateLuckResult(false);
    }

    function initBaziTools() {
        if (typeof document === 'undefined') return;
        var tengodWidgets = document.querySelectorAll('[data-widget="bazi-tengod"]');
        for (var i = 0; i < tengodWidgets.length; i += 1) {
            initTenGodWidget(tengodWidgets[i]);
        }
        var jiaziWidgets = document.querySelectorAll('[data-widget="jiazi-lookup"]');
        for (var j = 0; j < jiaziWidgets.length; j += 1) {
            initJiaziLookupWidget(jiaziWidgets[j]);
        }
        var branchWidgets = document.querySelectorAll('[data-widget="bazi-branches"]');
        for (var k = 0; k < branchWidgets.length; k += 1) {
            initBranchRelationsWidget(branchWidgets[k]);
        }
        var stemsLuckWidgets = document.querySelectorAll('[data-widget="bazi-stems-luck"]');
        for (var m = 0; m < stemsLuckWidgets.length; m += 1) {
            initStemsLuckWidget(stemsLuckWidgets[m]);
        }
    }

    var publicApi = {
        STEMS: STEMS,
        BRANCHES: BRANCHES,
        ZODIACS: ZODIACS,
        ELEMENTS: ELEMENTS,
        JIAZI_CYCLE: JIAZI_CYCLE,
        LICHUN_NOTE: LICHUN_NOTE,
        BRANCH_META: BRANCH_META,
        calcTenGod: calcTenGod,
        lookupJiaziByYear: lookupJiaziByYear,
        lookupJiaziByStemBranch: lookupJiaziByStemBranch,
        analyzeBranchRelations: analyzeBranchRelations,
        calcStemRelation: calcStemRelation,
        calcLuckDirection: calcLuckDirection,
        convertDaysToLuckStart: convertDaysToLuckStart,
        initBaziTools: initBaziTools
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = publicApi;
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoBaziTools = publicApi;
        window.BaziTools = publicApi;
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initBaziTools);
        } else {
            initBaziTools();
        }
    }
})();
