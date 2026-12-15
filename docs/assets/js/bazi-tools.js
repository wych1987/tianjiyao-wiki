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
    }

    var publicApi = {
        STEMS: STEMS,
        BRANCHES: BRANCHES,
        ZODIACS: ZODIACS,
        ELEMENTS: ELEMENTS,
        JIAZI_CYCLE: JIAZI_CYCLE,
        LICHUN_NOTE: LICHUN_NOTE,
        calcTenGod: calcTenGod,
        lookupJiaziByYear: lookupJiaziByYear,
        lookupJiaziByStemBranch: lookupJiaziByStemBranch,
        initBaziTools: initBaziTools
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = publicApi;
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoBaziTools = publicApi;
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initBaziTools);
        } else {
            initBaziTools();
        }
    }
})();
