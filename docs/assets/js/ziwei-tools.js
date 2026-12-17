(function () {
    'use strict';

    var PALACES = [
        '命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄',
        '迁移', '交友', '官禄', '田宅', '福德', '父母'
    ];

    var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

    var PALACE_META = [
        {
            theme: '人格基调与生命主轴',
            summary: '命宫与对宫迁移、三合财帛及官禄共同组成核心“命财官迁”主轴：命宫定性格底色与统筹力，迁移照见外部环境与际遇回应，财帛与官禄提供资源供给与事业载体。',
            misjudgment: '切忌只凭命宫主星吉凶直接定高下；若命宫亮眼而财帛供血不足、官禄承接薄弱或迁移受冲，仍易陷入“怀才难展、起落反复”的结构失衡。'
        },
        {
            theme: '手足同辈与现金流池',
            summary: '兄弟以交友为对宫，并与疾厄、田宅形成三合（兄友疾田协同线）：兄弟看手足、亲近同侪与短期现金蓄水池，交友看广泛合作网络，疾厄与田宅反映身心承载与固定资产后盾。',
            misjudgment: '切忌把兄弟宫仅狭义理解为亲属人数；若单看兄弟宫星曜而忽略交友宫的合作伙伴成色与田宅宫的实业承托，容易误判合伙经营与资金周转风险。'
        },
        {
            theme: '亲密关系与配偶互动',
            summary: '夫妻以官禄为对宫，并与迁移、福德形成三合（夫官配迁福联动）：夫妻看伴侣特质与亲密沟通，对宫官禄揭示工作节奏对关系的拉扯，迁移与福德决定外在缘分场与内在情绪容纳度。',
            misjudgment: '切忌仅盯夫妻宫一两颗主星或桃花星就下婚恋结论；许多看似波折的关系表现，实则源于官禄高压忙碌或福德宫内心焦灼的投射，必须四宫合参。'
        },
        {
            theme: '子女传承与创造输出',
            summary: '子女以田宅为对宫，并与交友、父母形成三合（子田友父传承轴）：子女主晚辈缘分、下属带教与创意产出，对宫田宅承载居家与不动产根基，交友与父母反映上下协作与家风规范。',
            misjudgment: '切忌将子女宫仅作单点生育指标；若忽略对宫田宅的家庭稳定性及交友、父母宫的代际支持，常会漏判团队培育、合伙投资与创意落地条件。'
        },
        {
            theme: '资源调度与求财模式',
            summary: '财帛以福德为对宫，并与命宫、官禄形成三合（财命官福联动）：财帛看取财路径、现金流调度与收支习惯，对宫福德看消费心境与享福定力，命宫与官禄则支撑赚钱的个人能力与岗位平台。',
            misjudgment: '切忌见财帛宫逢财星或禄星就断富足；若福德宫易焦虑耗散、或官禄与命宫缺乏持续变现结构，往往变成“过手财旺而难留实利”。'
        },
        {
            theme: '体质承压与劳动负荷',
            summary: '疾厄以父母为对宫，并与兄弟、田宅形成三合（疾兄田父健康线）：疾厄呈现实操承压点与体质弱项，对宫父母反映先天禀赋与作息规律，兄弟与田宅体现日常劳逸与居处环境。',
            misjudgment: '切忌见疾厄宫有煞忌便自行恐慌下结论；星盘仅供生活作息自省与参考，无法反映客观医学体征，身体不适不能替代正规医院检查与执业医师诊断。'
        },
        {
            theme: '外部环境与外出发展',
            summary: '迁移以命宫为对宫，并与夫妻、福德形成三合（迁夫福命外拓轴）：迁移看外出际遇、公众表现与空间转换，对宫命宫决定自身底气，夫妻与福德共同决定远行适应力与心境安稳度。',
            misjudgment: '切忌脱离命宫单独夸大迁移宫“出外必发”；若命宫根基单薄或福德宫难以安顿身心，迁移再旺也容易变成“外跑劳碌、难以沉淀”。'
        },
        {
            theme: '人脉协作与受众口碑',
            summary: '交友（仆役）以兄弟为对宫，并与子女、父母形成三合（友子父兄协作网）：交友看客户受众、平辈竞争与下属助力，对宫兄弟衡量核心盟友质量，子女与父母体现带队力与规则边界。',
            misjudgment: '切忌仅凭交友宫吉星多寡就轻信外部人脉；若不对照兄弟宫的核心圈凝聚力与父母宫的契约合规约束，极易高估泛泛之交而疏于筛人。'
        },
        {
            theme: '事业赛道与权责承载',
            summary: '官禄（事业）以夫妻为对宫，并与命宫、财帛形成三合（官命财夫事业轴）：官禄管工作形态、管理跨度与行业定位，对宫夫妻映射亲密后盾或家庭牵绊，命宫与财帛决定执行与变现效率。',
            misjudgment: '切忌孤立解读官禄宫庙旺主星就断事业稳赢；官禄再强，如果财帛无法闭环营收、命宫扛不住压力或对宫夫妻失衡，事业高点往往难以稳固。'
        },
        {
            theme: '家宅安居与资产库位',
            summary: '田宅以子女为对宫，并与兄弟、疾厄形成三合（田兄疾子库位线）：田宅象征固定资产、居住环境与家庭凝聚力，对宫子女反映家居烟火气与传承投入，兄弟与疾厄提供资金蓄水与居家安稳感。',
            misjudgment: '切忌把田宅宫简化为单一买卖房产吉凶；若忽视对宫子女的家庭开支与兄弟宫的流动性支持，容易误判资产净留存与家族后盾强度。'
        },
        {
            theme: '精神滋养与决策心境',
            summary: '福德以财帛为对宫，并与夫妻、迁移形成三合（福夫迁财心性轴）：福德统摄精神世界、审美趣味与情绪韧性，对宫财帛映射物质安全感，夫妻与迁移决定亲密滋养与外境顺逆感受。',
            misjudgment: '切忌把福德宫视为无关紧要的“纯心理虚宫”；福德直接左右对宫财帛的投资定力与夫妻宫的相处耐心，轻忽福德极易误判幸福感与决策耐力。'
        },
        {
            theme: '师长规训与文书契约',
            summary: '父母以疾厄为对宫，并与子女、交友形成三合（父子友疾规范线）：父母看长辈师长缘、文书合约、学业资质与社会规矩，对宫疾厄关联仪态承受，子女与交友呈现上下传承与礼法往来。',
            misjudgment: '切忌将父母宫仅限于亲子关系；在实务中它直接关乎上司审批、考试证照与合同条款，脱离疾厄承载与交友配合单看，易漏判文书与制度风险。'
        }
    ];

    var SIHUA_TABLE = {
        '甲': {
            lu: '廉贞',
            quan: '破军',
            ke: '武曲',
            ji: '太阳',
            mnemonic: '甲廉破武阳',
            hasVariant: false,
            schoolNote: '流派说明：本表采用主流统一口诀，甲干四化在《紫微斗数全书》、中州派与飞星派等主要流派间口径一致，可直接对照生年与飞星落宫。'
        },
        '乙': {
            lu: '天机',
            quan: '天梁',
            ke: '紫微',
            ji: '太阴',
            mnemonic: '乙机梁紫阴',
            hasVariant: false,
            schoolNote: '流派说明：本表采用主流统一口诀，乙干四化在《紫微斗数全书》、中州派与飞星派等主要流派间口径一致，可直接对照生年与飞星落宫。'
        },
        '丙': {
            lu: '天同',
            quan: '天机',
            ke: '文昌',
            ji: '廉贞',
            mnemonic: '丙同机昌廉',
            hasVariant: false,
            schoolNote: '流派说明：本表采用主流统一口诀，丙干四化在《紫微斗数全书》、中州派与飞星派等主要流派间口径一致，可直接对照生年与飞星落宫。'
        },
        '丁': {
            lu: '太阴',
            quan: '天同',
            ke: '天机',
            ji: '巨门',
            mnemonic: '丁阴同机巨',
            hasVariant: false,
            schoolNote: '流派说明：本表采用主流统一口诀，丁干四化在《紫微斗数全书》、中州派与飞星派等主要流派间口径一致，可直接对照生年与飞星落宫。'
        },
        '戊': {
            lu: '贪狼',
            quan: '太阴',
            ke: '右弼',
            ji: '天机',
            mnemonic: '戊贪阴右机',
            hasVariant: true,
            schoolNote: '流派说明：本表采用现代主流统一口诀「戊贪阴右机」（右弼化科）；在《紫微斗数全书》及部分古传三合版本中，戊干化科亦有作「太阳」者（戊贪阴阳机），中州与飞星派实务宜先统一盘面流派口径。'
        },
        '己': {
            lu: '武曲',
            quan: '贪狼',
            ke: '天梁',
            ji: '文曲',
            mnemonic: '己武贪梁曲',
            hasVariant: false,
            schoolNote: '流派说明：本表采用主流统一口诀，己干四化在《紫微斗数全书》、中州派与飞星派等主要流派间口径一致，可直接对照生年与飞星落宫。'
        },
        '庚': {
            lu: '太阳',
            quan: '武曲',
            ke: '太阴',
            ji: '天同',
            mnemonic: '庚阳武阴同',
            hasVariant: true,
            schoolNote: '流派说明：本表采用现代主流统一口诀「庚阳武阴同」（太阴化科、天同化忌）；在《全书》、中州派或部分飞星流派中，庚干另有「天同化科、天相化忌」（庚阳武同相）或「天府化科」等异说，推演前需核对排盘设置。'
        },
        '辛': {
            lu: '巨门',
            quan: '太阳',
            ke: '文曲',
            ji: '文昌',
            mnemonic: '辛巨阳曲昌',
            hasVariant: false,
            schoolNote: '流派说明：本表采用主流统一口诀，辛干四化在《紫微斗数全书》、中州派与飞星派等主要流派间口径一致，可直接对照生年与飞星落宫。'
        },
        '壬': {
            lu: '天梁',
            quan: '紫微',
            ke: '左辅',
            ji: '武曲',
            mnemonic: '壬梁紫左武',
            hasVariant: true,
            schoolNote: '流派说明：本表采用现代主流统一口诀「壬梁紫左武」（左辅化科）；《全书》部分传本及少数传统派别亦见「天府化科」（壬梁紫府武）之说，主流飞星与软件默认多以左辅化科为准。'
        },
        '癸': {
            lu: '破军',
            quan: '巨门',
            ke: '太阴',
            ji: '贪狼',
            mnemonic: '癸破巨阴贪',
            hasVariant: true,
            schoolNote: '流派说明：本表采用现代主流统一口诀「癸破巨阴贪」（太阴化科、贪狼化忌）；部分古传或特定流派可见「太阳化科」（癸破巨阳贪）等差异，实务推演建议统一全盘流派口径。'
        }
    };

    var SIHUA_CARD_SPECS = [
        { key: 'lu', cls: 'lu', label: '化禄 春·机缘财禄', hint: '生发滋养 · 机缘顺遂' },
        { key: 'quan', cls: 'quan', label: '化权 夏·权力掌控', hint: '决断主导 · 实权推进' },
        { key: 'ke', cls: 'ke', label: '化科 秋·名声贵人', hint: '文墨声誉 · 贵人解厄' },
        { key: 'ji', cls: 'ji', label: '化忌 冬·执念波折', hint: '收敛执念 · 磨练转化' }
    ];

    /**
     * Compute the Sanfang-Sizheng structure (self, opposite, and two triad palaces)
     * for a 0-based index in the canonical 12-palace counterclockwise ring.
     *
     * @param {number|string} palaceIndex
     * @returns {object|null}
     */
    function getSanfangSizheng(palaceIndex) {
        var parsed;
        if (typeof palaceIndex === 'number') {
            parsed = palaceIndex;
        } else if (typeof palaceIndex === 'string') {
            var trimmed = palaceIndex.trim();
            parsed = trimmed ? Number(trimmed) : NaN;
        } else {
            parsed = NaN;
        }

        if (!Number.isInteger(parsed) || parsed < 0 || parsed > 11) {
            return null;
        }

        var oppositeIndex = (parsed + 6) % 12;
        var triadA = (parsed + 4) % 12;
        var triadB = (parsed + 8) % 12;
        var triadIndices = triadA < triadB ? [triadA, triadB] : [triadB, triadA];
        var meta = PALACE_META[parsed];

        return {
            index: parsed,
            name: PALACES[parsed],
            oppositeIndex: oppositeIndex,
            oppositeName: PALACES[oppositeIndex],
            triadIndices: triadIndices,
            triadNames: [PALACES[triadIndices[0]], PALACES[triadIndices[1]]],
            summary: meta.summary,
            misjudgment: meta.misjudgment
        };
    }

    /**
     * Lookup the Four Transformations (Sihua) for a Heavenly Stem.
     *
     * @param {string} stem
     * @returns {object|null}
     */
    function getSihuaByStem(stem) {
        if (typeof stem !== 'string') return null;
        var clean = stem.trim();
        if (!Object.prototype.hasOwnProperty.call(SIHUA_TABLE, clean)) {
            return null;
        }
        var entry = SIHUA_TABLE[clean];
        return {
            stem: clean,
            lu: entry.lu,
            quan: entry.quan,
            ke: entry.ke,
            ji: entry.ji,
            mnemonic: entry.mnemonic,
            schoolNote: entry.schoolNote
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

    function setRadioButtonState(btn, active, activeClass) {
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
        btn.tabIndex = active ? 0 : -1;
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (activeClass) {
            if (active) btn.classList.add(activeClass);
            else btn.classList.remove(activeClass);
        }
    }

    function bindRadioKeyNavigation(btn, idx, count, onMoveIndex) {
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
            onMoveIndex(nextIdx);
        });
    }

    function createActionLinks(wikiItems, ctaItems, baseUrl, wikiClass, ctaClass, ctaSlot) {
        var linksRow = document.createElement('div');
        linksRow.className = wikiClass + '-row';
        wikiItems.forEach(function (item) {
            var link = document.createElement('a');
            link.className = wikiClass + ' trigram-btn trigram-secondary-link';
            link.href = resolveWikiUrl(item.url, baseUrl);
            link.textContent = item.title;
            linksRow.appendChild(link);
        });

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

        return [linksRow, actionsRow];
    }

    function createLegendChip(cls, text) {
        var chip = document.createElement('span');
        chip.className = 'ziwei-palaces__legend-chip ' + cls;
        chip.textContent = text;
        return chip;
    }

    function createRolePill(cls, label, palaceName) {
        var pill = document.createElement('span');
        pill.className = 'ziwei-palaces__role-pill ' + cls;
        pill.textContent = label + '：' + palaceName;
        return pill;
    }

    function initZiweiPalacesWidget(widget) {
        if (widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');

        var baseUrl = widget.getAttribute('data-base-url') || '/';
        var selectedIndex = 0;

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '🧭 紫微十二宫位 · 三方四正联动速查盘';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '按传统逆时针十二宫排布，点击任意宫位作为「本宫」，即可联动高亮「对宫」与「三合两宫」并查看结构要点。';

        var legendEl = document.createElement('div');
        legendEl.className = 'ziwei-palaces__legend';
        legendEl.appendChild(createLegendChip('is-self', '本宫（问题正面）'));
        legendEl.appendChild(createLegendChip('is-opposite', '对宫（镜像与外部回应）'));
        legendEl.appendChild(createLegendChip('is-triad', '三合两宫（资源与支撑）'));

        var gridEl = document.createElement('div');
        gridEl.className = 'ziwei-palace-grid';
        gridEl.setAttribute('role', 'radiogroup');
        gridEl.setAttribute('aria-label', '紫微十二宫位三方四正盘面');

        var cellEntries = [];
        PALACES.forEach(function (name, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ziwei-palace-cell ziwei-palace-cell--' + idx;
            btn.setAttribute('role', 'radio');
            btn.setAttribute('data-ziwei-palace', String(idx));
            btn.setAttribute('data-palace-name', name);

            var orderEl = document.createElement('span');
            orderEl.className = 'ziwei-palace-cell__order';
            orderEl.textContent = (idx < 9 ? '0' : '') + (idx + 1);

            var nameEl = document.createElement('span');
            nameEl.className = 'ziwei-palace-cell__name';
            nameEl.textContent = name;

            var roleEl = document.createElement('span');
            roleEl.className = 'ziwei-palace-cell__role';

            btn.appendChild(orderEl);
            btn.appendChild(nameEl);
            btn.appendChild(roleEl);

            btn.addEventListener('click', function () {
                selectPalace(idx, false, true);
            });

            bindRadioKeyNavigation(btn, idx, PALACES.length, function (nextIdx) {
                selectPalace(nextIdx, true, true);
            });

            cellEntries.push({ btn: btn, roleEl: roleEl, idx: idx, name: name });
            gridEl.appendChild(btn);
        });

        var centerEl = document.createElement('div');
        centerEl.className = 'ziwei-palace-grid__center ziwei-palaces__result';
        centerEl.setAttribute('aria-live', 'polite');
        gridEl.appendChild(centerEl);

        function renderCenterPanel(info) {
            var nodes = [];

            var badge = document.createElement('div');
            badge.className = 'ziwei-palaces__badge';
            badge.textContent = '第 ' + (info.index + 1) + ' 宫 · ' + info.name + '（' + PALACE_META[info.index].theme + '）';
            nodes.push(badge);

            var heading = document.createElement('div');
            heading.className = 'ziwei-palaces__headline';
            heading.textContent = info.name + '三方四正结构';
            nodes.push(heading);

            var structureRow = document.createElement('div');
            structureRow.className = 'ziwei-palaces__structure';
            structureRow.appendChild(createRolePill('is-self', '本宫', info.name));
            structureRow.appendChild(createRolePill('is-opposite', '对宫', info.oppositeName));
            structureRow.appendChild(createRolePill('is-triad', '三合', info.triadNames.join(' · ')));
            nodes.push(structureRow);

            var summaryEl = document.createElement('p');
            summaryEl.className = 'ziwei-palaces__summary';
            summaryEl.textContent = info.summary;
            nodes.push(summaryEl);

            var misjudgmentEl = document.createElement('div');
            misjudgmentEl.className = 'ziwei-palaces__misjudgment';
            misjudgmentEl.setAttribute('role', 'note');
            misjudgmentEl.textContent = '单宫误读警示：' + info.misjudgment;
            nodes.push(misjudgmentEl);

            var linkRows = createActionLinks(
                [
                    { title: '十二宫位全解', url: '/ziwei/palaces.html' },
                    { title: '三方四正读盘骨架', url: '/ziwei/sanfang-sizheng.html' },
                    { title: '十天干四化速查', url: '/ziwei/four-transformations.html' }
                ],
                [
                    { label: '免费排紫微命盘', url: 'https://tianjiyao.com/zh/ziwei' },
                    { label: '紫微入门学习引导', url: 'https://tianjiyao.com/zh/ziwei/guide' }
                ],
                baseUrl,
                'ziwei-palaces__wiki-link',
                'ziwei-palaces__cta',
                'widget-ziwei-palaces'
            );
            nodes.push(linkRows[0], linkRows[1]);

            centerEl.replaceChildren.apply(centerEl, nodes);
            decorateWidgetLinks(centerEl);
        }

        function updateGridAndPanel(shouldTrack) {
            var info = getSanfangSizheng(selectedIndex);
            if (!info) return;

            cellEntries.forEach(function (entry) {
                var isSelf = entry.idx === info.index;
                var isOpposite = entry.idx === info.oppositeIndex;
                var isTriad = info.triadIndices.indexOf(entry.idx) !== -1;

                setRadioButtonState(entry.btn, isSelf, 'is-self');
                if (isOpposite) entry.btn.classList.add('is-opposite');
                else entry.btn.classList.remove('is-opposite');
                if (isTriad) entry.btn.classList.add('is-triad');
                else entry.btn.classList.remove('is-triad');

                if (isSelf) {
                    entry.roleEl.textContent = '本宫';
                    entry.roleEl.hidden = false;
                } else if (isOpposite) {
                    entry.roleEl.textContent = '对宫';
                    entry.roleEl.hidden = false;
                } else if (isTriad) {
                    entry.roleEl.textContent = '三合';
                    entry.roleEl.hidden = false;
                } else {
                    entry.roleEl.textContent = '';
                    entry.roleEl.hidden = true;
                }
            });

            renderCenterPanel(info);

            if (shouldTrack) {
                emitInteractEvent('ziwei-palaces', 'palace:' + info.name);
            }
        }

        function selectPalace(nextIdx, shouldFocus, shouldTrack) {
            selectedIndex = nextIdx;
            updateGridAndPanel(shouldTrack);
            if (shouldFocus && cellEntries[nextIdx] && typeof cellEntries[nextIdx].btn.focus === 'function') {
                cellEntries[nextIdx].btn.focus();
            }
        }

        widget.replaceChildren(titleEl, descEl, legendEl, gridEl);
        updateGridAndPanel(false);
    }

    function initZiweiSihuaWidget(widget) {
        if (widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');

        var baseUrl = widget.getAttribute('data-base-url') || '/';
        var selectedStem = '甲';

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '✨ 紫微十天干四化飞星速查器';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '选择出生年干或宫位天干（甲至癸），即刻查看化禄、化权、化科、化忌四星配置、速记口诀与流派差异说明。';

        var controlsEl = document.createElement('div');
        controlsEl.className = 'ziwei-sihua__controls';

        var labelEl = document.createElement('div');
        labelEl.className = 'ziwei-sihua__label';
        labelEl.textContent = '选择天干（生年干 / 飞星宫干）';
        controlsEl.appendChild(labelEl);

        var stemsRow = document.createElement('div');
        stemsRow.className = 'ziwei-sihua__stems';
        stemsRow.setAttribute('role', 'radiogroup');
        stemsRow.setAttribute('aria-label', '十天干四化选择');

        var stemButtons = [];
        STEMS.forEach(function (stem, idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ziwei-sihua__stem-btn';
            btn.setAttribute('role', 'radio');
            btn.setAttribute('data-ziwei-sihua-stem', stem);
            btn.setAttribute('aria-label', stem + '干四化（' + SIHUA_TABLE[stem].mnemonic + '）');
            btn.textContent = stem + '干';

            btn.addEventListener('click', function () {
                selectStem(stem, false, true);
            });

            bindRadioKeyNavigation(btn, idx, STEMS.length, function (nextIdx) {
                selectStem(STEMS[nextIdx], true, true);
            });

            stemButtons.push(btn);
            stemsRow.appendChild(btn);
        });
        controlsEl.appendChild(stemsRow);

        var resultEl = document.createElement('div');
        resultEl.className = 'ziwei-sihua__result trigram-calc-result';
        resultEl.setAttribute('aria-live', 'polite');

        function renderSihuaResult(info) {
            var nodes = [];

            var headerRow = document.createElement('div');
            headerRow.className = 'ziwei-sihua__header';

            var badge = document.createElement('span');
            badge.className = 'ziwei-sihua__badge';
            badge.textContent = '「' + info.stem + '」干四化配置';

            var mnemonic = document.createElement('span');
            mnemonic.className = 'ziwei-sihua__mnemonic';
            mnemonic.textContent = '速记口诀：' + info.mnemonic;

            headerRow.appendChild(badge);
            headerRow.appendChild(mnemonic);
            nodes.push(headerRow);

            var cardsGrid = document.createElement('div');
            cardsGrid.className = 'ziwei-sihua__cards';
            SIHUA_CARD_SPECS.forEach(function (spec) {
                var card = document.createElement('div');
                card.className = 'ziwei-sihua__card ziwei-sihua__card--' + spec.cls;

                var cardLabel = document.createElement('div');
                cardLabel.className = 'ziwei-sihua__card-label';
                cardLabel.textContent = spec.label;

                var cardStar = document.createElement('div');
                cardStar.className = 'ziwei-sihua__card-star';
                cardStar.textContent = info[spec.key];

                var cardHint = document.createElement('div');
                cardHint.className = 'ziwei-sihua__card-hint';
                cardHint.textContent = spec.hint;

                card.appendChild(cardLabel);
                card.appendChild(cardStar);
                card.appendChild(cardHint);
                cardsGrid.appendChild(card);
            });
            nodes.push(cardsGrid);

            var isVariant = SIHUA_TABLE[info.stem].hasVariant;
            var schoolBanner = document.createElement('div');
            schoolBanner.className = 'ziwei-sihua__school-note' + (isVariant ? ' is-variant' : '');
            schoolBanner.setAttribute('role', 'note');
            schoolBanner.textContent = info.schoolNote;
            nodes.push(schoolBanner);

            var linkRows = createActionLinks(
                [
                    { title: '十天干四化速查表', url: '/ziwei/four-transformations.html' },
                    { title: '三方四正读盘骨架', url: '/ziwei/sanfang-sizheng.html' },
                    { title: '十二宫位全解', url: '/ziwei/palaces.html' }
                ],
                [
                    { label: '前往主站四化飞星详解', url: 'https://tianjiyao.com/zh/ziwei/sihua' },
                    { label: '免费排紫微命盘', url: 'https://tianjiyao.com/zh/ziwei' }
                ],
                baseUrl,
                'ziwei-sihua__wiki-link',
                'ziwei-sihua__cta',
                'widget-ziwei-sihua'
            );
            nodes.push(linkRows[0], linkRows[1]);

            resultEl.replaceChildren.apply(resultEl, nodes);
            decorateWidgetLinks(resultEl);
        }

        function syncStemButtons() {
            stemButtons.forEach(function (btn) {
                var active = btn.getAttribute('data-ziwei-sihua-stem') === selectedStem;
                setRadioButtonState(btn, active, 'is-active');
            });
        }

        function selectStem(nextStem, shouldFocus, shouldTrack) {
            var info = getSihuaByStem(nextStem);
            if (!info) return;
            selectedStem = info.stem;
            syncStemButtons();
            renderSihuaResult(info);
            if (shouldFocus) {
                var idx = STEMS.indexOf(selectedStem);
                if (idx !== -1 && stemButtons[idx] && typeof stemButtons[idx].focus === 'function') {
                    stemButtons[idx].focus();
                }
            }
            if (shouldTrack) {
                emitInteractEvent('ziwei-sihua', 'stem:' + selectedStem);
            }
        }

        widget.replaceChildren(titleEl, descEl, controlsEl, resultEl);
        selectStem(selectedStem, false, false);
    }

    // ------------------------------------------------------------------------
    // Ziwei 14 Major Stars + 6 Sha Stars Filter & Inspector
    // ------------------------------------------------------------------------

    var ZIWEI_STARS_DATA = [
        // 紫微星系（6 星）
        {
            name: '紫微',
            group: '紫微星系',
            element: '己土',
            typeTag: '领导型',
            brightnessNote: '午宫入庙气势最盛，寅申巳亥旺地次之；独坐或处弱地最重三方左辅、右弼会照。',
            traits: '北斗帝座主星，象征统筹全局、担当责任、重视体面与秩序威严，擅长协调资源并居于核心决策位。',
            dualCombos: ['紫微天府（寅申同宫·紫府同宫）', '紫微破军（丑未同宫·开拓兼统筹）', '紫微七杀（巳亥同宫·威权果决）', '紫微天相（辰戌同宫·稳重掌印）', '紫微贪狼（卯酉同宫·才艺与欲求并见）'],
            caution: '《紫微斗数全书》强调「紫微帝座，以辅为用」；若孤坐无左辅右弼夹辅且遇重煞，易流于主观固执或孤高难合。',
            detailPath: '/ziwei/ziwei-star-series.html'
        },
        {
            name: '天机',
            group: '紫微星系',
            element: '乙木',
            typeTag: '支援型',
            brightnessNote: '子午辰戌庙旺思维澄澈敏锐，寅申与太阴同宫成机月同梁底盘；巳亥偏奔波多变。',
            traits: '智慧策划之星，善于联想推演、拆解方案与信息流转，反应敏捷、适应力强，适合幕僚策划与专业研发。',
            dualCombos: ['天机太阴（寅申同宫·机月同梁）', '天机巨门（卯酉同宫·口才与思辨）', '天机天梁（辰戌同宫·善荫朝纲策划）'],
            caution: '天机怕化忌或同见空劫火铃，容易思虑过度、方案频繁摇摆或执行断层。',
            detailPath: '/ziwei/ziwei-star-series.html'
        },
        {
            name: '太阳',
            group: '紫微星系',
            element: '丙火',
            typeTag: '支援型',
            brightnessNote: '寅卯辰巳午（白天位）庙旺光热充沛；戌亥子（夜晚位）落陷，较耗心神付出。',
            traits: '博爱外显之星，重原则是非、公共形象与主动担当，富有感染力与号召度，越到公开舞台越能释放能量。',
            dualCombos: ['太阳太阴（丑未同宫·日月同临）', '太阳巨门（寅申同宫·驱暗助口才传播）', '太阳天梁（卯酉同宫·阳梁昌禄基础）'],
            caution: '太阳极看重落宫庙陷与昼夜生时；落陷逢化忌时，易现操劳付出多而回馈吃力之感。',
            detailPath: '/ziwei/ziwei-star-series.html'
        },
        {
            name: '武曲',
            group: '紫微星系',
            element: '辛金',
            typeTag: '领导型',
            brightnessNote: '辰戌丑未四墓库庙旺最利财帛实业；巳亥偏孤刚，宜见禄存、天府或化禄润泽。',
            traits: '财帛执行之星，性格刚毅果决、讲究结果与规则效率，重实干、金融理财与量化落地能力。',
            dualCombos: ['武曲天府（子午同宫·财库稳守）', '武曲贪狼（丑未同宫·先磨砺后成器）', '武曲天相（寅申同宫·稳重掌财）', '武曲七杀（卯酉同宫·刚锐攻坚）', '武曲破军（巳亥同宫·破旧立新）'],
            caution: '武曲属金带孤克性，忌逢化忌与擎羊火星同度，容易因节奏过急引发财务或人际硬碰硬。',
            detailPath: '/ziwei/ziwei-star-series.html'
        },
        {
            name: '天同',
            group: '紫微星系',
            element: '壬水',
            typeTag: '合作型',
            brightnessNote: '卯巳亥入庙温润平和，寅申与天梁同宫多得庇荫；午宫弱势需防拖延或情绪受扰。',
            traits: '福德调和之星，性格温和宽厚、重生活质感与人际融洽度，兼具亲和协调与艺术审美天分。',
            dualCombos: ['天同太阴（子午同宫·水澄桂萼/洞庭秋水）', '天同巨门（丑未同宫·先磨合后舒展）', '天同天梁（寅申同宫·荫福聚格）'],
            caution: '古诀言「天同不畏煞，反怕无动力而安逸」，适当历练或吉化推动更易成事；化忌主心理郁结。',
            detailPath: '/ziwei/ziwei-star-series.html'
        },
        {
            name: '廉贞',
            group: '紫微星系',
            element: '丁火',
            typeTag: '开创型',
            brightnessNote: '寅申旺地利公关统筹与制度推进；卯酉巳亥偏激荡，须细察同度主星与四化流向。',
            traits: '次桃花兼囚星，重原则界限、荣誉自尊与审美张力，兼具公关魅力与严谨法纪秩序意识。',
            dualCombos: ['廉贞天府（辰戌同宫·刚柔兼济）', '廉贞贪狼（巳亥同宫·才艺社交并发）', '廉贞天相（子午同宫·守纪协调）', '廉贞七杀（丑未同宫·果敢拼搏）', '廉贞破军（卯酉同宫·突破变革）'],
            caution: '廉贞最忌化忌或会羊陀火星，易诱发合约纠纷、情感执念或情绪张力过载，宜守规避险。',
            detailPath: '/ziwei/ziwei-star-series.html'
        },
        // 天府星系（8 星）
        {
            name: '天府',
            group: '天府星系',
            element: '戊土',
            typeTag: '领导型',
            brightnessNote: '十二宫多呈庙旺得地（丑未略平），成色关键不在亮度而在「逢禄存化禄」抑或「空露」。',
            traits: '南斗财库之主，重资源沉淀、稳健守成、风控管理与包容气度，擅长搭建长期可持续架构。',
            dualCombos: ['紫微天府（寅申同宫·紫府同宫）', '武曲天府（子午同宫·库星稳守）', '廉贞天府（辰戌同宫·刚毅守库）'],
            caution: '天府不忌常规小煞，却极怕「空露」（无禄星而逢地空地劫），易出现外表体面而现金流偏薄。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        {
            name: '太阴',
            group: '天府星系',
            element: '癸水',
            typeTag: '合作型',
            brightnessNote: '酉戌亥子（夜晚位）庙旺清朗；卯辰巳（白天位）落陷，易劳心奔波且重内在安全感。',
            traits: '母星兼田宅财富星，敏锐细腻、重细节品质与长线资产积累，具备极强共情力与幕后整理能力。',
            dualCombos: ['天同太阴（子午同宫）', '太阳太阴（丑未同宫·日月同临）', '天机太阴（寅申同宫·机月同梁）'],
            caution: '太阴落陷逢化忌、铃星或陀罗时，容易因过度敏感、顾虑过多或家宅琐务产生心理内耗。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        {
            name: '贪狼',
            group: '天府星系',
            element: '甲木',
            typeTag: '开创型',
            brightnessNote: '辰戌丑未四墓库入庙稳固（贪居墓库）；巳亥、寅申偏浮，得化禄或火铃同度变化显著。',
            traits: '正桃花兼才艺欲望之星（木兼癸水），交际面广、多才多艺、敏锐善变，极富商业嗅觉与跨界魅力。',
            dualCombos: ['武曲贪狼（丑未同宫）', '紫微贪狼（卯酉同宫）', '廉贞贪狼（巳亥同宫）', '火贪 / 铃贪格（配火星或铃星主突发机遇）'],
            caution: '贪狼逢化忌或混杂过多桃花煞曜，易流于贪多分散、目标失焦；配科权或自律框架则能化欲为才。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        {
            name: '巨门',
            group: '天府星系',
            element: '癸水',
            typeTag: '支援型',
            brightnessNote: '子午寅申辰旺地口才严密、洞察深邃；戌亥巳弱势易多疑消耗，极喜太阳同照驱暗。',
            traits: '暗星兼口舌思辨之星，善于深挖细节、质疑求真与专业表达，契合研究、教研、法律、咨询与传播。',
            dualCombos: ['太阳巨门（寅申同宫·光照驱暗）', '天机巨门（卯酉同宫·机巨思辨）', '天同巨门（丑未同宫·表达与共情磨合）'],
            caution: '巨门最畏化忌与陀罗，易因言语直锐引发口舌误解或独自钻牛角尖；见化禄反主口才生财。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        {
            name: '天相',
            group: '天府星系',
            element: '壬水',
            typeTag: '领导型',
            brightnessNote: '寅申子午辰戌庙旺得地，高度依赖对宫及相邻两宫的「夹宫」与天府呼应（府相朝垣）。',
            traits: '印星兼协调辅佐之星，重视公平契约、礼法仪态与组织协同，天生适合枢纽统筹与专业幕僚。',
            dualCombos: ['武曲天相（寅申同宫）', '紫微天相（辰戌同宫）', '廉贞天相（子午同宫）'],
            caution: '天相通常不直接涉生年四化（仅部分古派庚干作天相忌），极怕擎羊与化忌形成「刑忌夹印」受掣。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        {
            name: '天梁',
            group: '天府星系',
            element: '戊土',
            typeTag: '合作型',
            brightnessNote: '子午寅卯辰未庙旺端稳清贵，巳亥申多变动风波；极喜化科清名，逢化禄反需慎防琐务缠身。',
            traits: '荫星兼监管督导之星，讲究正义准则、经验传承与逢凶化吉，适合医疗、教育、审计风控与顾问。',
            dualCombos: ['天同天梁（寅申同宫·荫福聚）', '太阳天梁（卯酉同宫·阳梁昌禄基础）', '天机天梁（辰戌同宫·善荫朝纲）'],
            caution: '天梁自带「先经考验后显庇荫」特性，过刚易显挑剔说教；天梁化禄时反而容易多管闲事或招人情波折。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        {
            name: '七杀',
            group: '天府星系',
            element: '庚金',
            typeTag: '开创型',
            brightnessNote: '寅申子午庙旺气势宏阔（七杀朝斗/仰斗），卯酉辰戌偏冲激；绝无四化，重在吉辅制衡。',
            traits: '将星主杀伐决断，魄力十足、独当一面、敢闯高压硬仗，适合拓荒破局、运营攻坚与竞技赛道。',
            dualCombos: ['武曲七杀（卯酉同宫）', '紫微七杀（巳亥同宫）', '廉贞七杀（丑未同宫）'],
            caution: '七杀性格刚烈带孤克，若缺紫微、禄存或吉辅调和而又叠羊陀火铃，易因硬碰硬带来高折损。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        {
            name: '破军',
            group: '天府星系',
            element: '癸水',
            typeTag: '开创型',
            brightnessNote: '子午庙旺最利改革开局（英星入庙）；寅申巳亥与主星同度变动幅度大，喜见紫微或禄存镇守。',
            traits: '耗星主先破后立，颠覆陈规、勇于重构秩序、行动力大开大合，在转型期与创意破冰中最具锐度。',
            dualCombos: ['紫微破军（丑未同宫）', '廉贞破军（卯酉同宫）', '武曲破军（巳亥同宫）'],
            caution: '破军凡事「先耗后成」，若遇化忌或空劫而无稳健资源底座，容易推翻过快、试错成本偏高。',
            detailPath: '/ziwei/tianfu-star-series.html'
        },
        // 六煞星（6 星）
        {
            name: '擎羊',
            group: '六煞星',
            element: '庚金',
            typeTag: '煞星',
            brightnessNote: '辰戌丑未四墓库入庙，主果断抗压、攻坚克难；子午卯酉落陷则锋芒毕露、易伤人和。',
            traits: '刑伤硬阻之煞，主正面冲突、立断行事、竞争锐气与开刀外伤类象，制化得当则为极强突破动力。',
            dualCombos: ['羊陀夹禄 / 羊陀夹忌（永居禄存前后）', '刑忌夹印（与化忌夹天相）', '会七杀/武曲（强化果决执行）'],
            caution: '擎羊发力直接刚硬，宜把锐气投入专业竞赛或运动释放，避免人际沟通与契约条款上正面硬撞。',
            detailPath: '/ziwei/sha-stars-analysis.html'
        },
        {
            name: '陀罗',
            group: '六煞星',
            element: '辛金',
            typeTag: '煞星',
            brightnessNote: '辰戌丑未四墓库入庙能化滞为专精耐力；寅申巳亥落陷易见反复拖延、原地打转。',
            traits: '暗滞磨合之煞，主纠结拖拉、暗中阻滞与反复拉锯，正面则能转化为精工细磨、死磕到底的韧劲。',
            dualCombos: ['羊陀夹制（与擎羊夹禄存或化忌）', '会巨门/太阴（加重内心反刍纠结）', '配天梁/天机（适于慢工深耕）'],
            caution: '陀罗最忌「拖延耗散」，建议借助外在时间节点、清单复盘与客观伙伴提醒来打断内耗循环。',
            detailPath: '/ziwei/sha-stars-analysis.html'
        },
        {
            name: '火星',
            group: '六煞星',
            element: '丙火',
            typeTag: '煞星',
            brightnessNote: '寅午戌庙旺火气明快（配合贪狼常论火贪格）；亥子丑水地或巳酉申易显躁动起伏。',
            traits: '急爆突击之煞，主突发变化、行动力迅疾、脾气来得快去得快，常在关键节点瞬间加速事件兑现。',
            dualCombos: ['火贪格（火星同贪狼，主突发奇谋机遇）', '火铃夹命（与铃星夹宫，节奏紧迫）', '会廉贞/七杀（行动力陡增亦防急躁）'],
            caution: '火星考验情绪刹车与风控习惯，重大财务或关系决定宜先冷静缓冲再拍板，忌冲动加码。',
            detailPath: '/ziwei/sha-stars-analysis.html'
        },
        {
            name: '铃星',
            group: '六煞星',
            element: '丁火',
            typeTag: '煞星',
            brightnessNote: '寅午戌及巳午庙旺较有章法（配贪狼成铃贪格）；亥子卯酉易生闷烧焦虑或暗中记挂。',
            traits: '阴火闷烧之煞，主隐忍张力、持续焦虑、记挂细节与深层危机意识，耐力比火星更长久。',
            dualCombos: ['铃贪格（铃星同贪狼，主深谋爆发）', '火铃夹命（双火夹宫高压节奏）', '会天机/巨门（易思虑紧绷或浅眠）'],
            caution: '铃星重「持续心弦紧绷」，不宜长期把压力闷在心里，需要稳定的作息节律与坦诚沟通出口。',
            detailPath: '/ziwei/sha-stars-analysis.html'
        },
        {
            name: '地空',
            group: '六煞星',
            element: '丁火',
            typeTag: '煞星',
            brightnessNote: '少论传统庙陷（巳午略稳），核心看落宫性质：落命福多灵感超脱，落财田重实利打折。',
            traits: '精神虚耗之煞，主跳脱常规、理想主义、灵光奇想与预期落差，非常契合创意、哲学、设计研发。',
            dualCombos: ['空劫夹命（与地劫夹宫，半空折翅象）', '会天机/贪狼（非标创意极强）', '入财帛天府（防天府空露）'],
            caution: '地空主「构想宏大但落地折损」，适合技术、内容、咨询等轻资产模式，谨慎参与高杠杆重投入。',
            detailPath: '/ziwei/sha-stars-analysis.html'
        },
        {
            name: '地劫',
            group: '六煞星',
            element: '丙火',
            typeTag: '煞星',
            brightnessNote: '重落宫位置与吉辅救应；坐守财帛、官禄或田宅时，易见阶段性收支波动或路线改道。',
            traits: '现实折损之煞，主半途生变、收获打折、物质波动与破惯性重塑，促使人脱离陈旧路径另辟蹊径。',
            dualCombos: ['空劫同宫或夹命（浪里行舟）', '会破军/七杀（旧局出清更彻底）', '见禄存/化禄（可缓和实利折损）'],
            caution: '地劫提醒「为现实波动留安全垫」，重大合作与资金安排需预留备用方案，避免孤注一掷。',
            detailPath: '/ziwei/sha-stars-analysis.html'
        }
    ];

    /**
     * Filter the 14 Ziwei major stars and 6 Sha stars by group, element, typeTag, and keyword query.
     *
     * @param {{group?: string, element?: string, typeTag?: string, query?: string}} [criteria]
     * @returns {Array<object>}
     */
    function filterZiweiStars(criteria) {
        var opts = criteria && typeof criteria === 'object' ? criteria : {};
        var groupFilter = typeof opts.group === 'string' ? opts.group.trim() : 'all';
        var elemFilter = typeof opts.element === 'string' ? opts.element.trim() : 'all';
        var typeFilter = typeof opts.typeTag === 'string' ? opts.typeTag.trim() : 'all';
        var query = typeof opts.query === 'string' ? opts.query.trim().toLowerCase() : '';

        return ZIWEI_STARS_DATA.filter(function (star) {
            if (groupFilter && groupFilter !== 'all' && groupFilter !== '全部') {
                if (star.group !== groupFilter) return false;
            }
            if (elemFilter && elemFilter !== 'all' && elemFilter !== '全部' && elemFilter !== '全部五行') {
                if (star.element !== elemFilter && star.element.indexOf(elemFilter) === -1) return false;
            }
            if (typeFilter && typeFilter !== 'all' && typeFilter !== '全部' && typeFilter !== '全部类型') {
                if (star.typeTag !== typeFilter) return false;
            }
            if (query) {
                var haystack = [
                    star.name,
                    star.group,
                    star.element,
                    star.typeTag,
                    star.brightnessNote,
                    star.traits,
                    star.dualCombos.join(' '),
                    star.caution
                ].join(' ').toLowerCase();
                if (haystack.indexOf(query) === -1) return false;
            }
            return true;
        }).map(function (star) {
            return {
                name: star.name,
                group: star.group,
                element: star.element,
                typeTag: star.typeTag,
                brightnessNote: star.brightnessNote,
                traits: star.traits,
                dualCombos: star.dualCombos.slice(),
                caution: star.caution,
                detailPath: star.detailPath
            };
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

    function createStarMetaBadge(cls, text) {
        var span = document.createElement('span');
        span.className = 'ziwei-stars__meta-chip ' + cls;
        span.textContent = text;
        return span;
    }

    var ziweiStarsWidgetSeq = 0;

    function initZiweiStarsWidget(widget) {
        if (!widget || widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');
        ziweiStarsWidgetSeq += 1;

        var uid = 'ziwei-stars-' + ziweiStarsWidgetSeq;
        var baseUrl = widget.getAttribute('data-base-url') || '/';

        var state = {
            group: 'all',
            element: 'all',
            typeTag: 'all',
            query: '',
            selectedName: ZIWEI_STARS_DATA[0].name
        };

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '🌟 紫微十四主星与六煞星速查器';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '按星系（紫微星系 / 天府星系 / 六煞星）、五行属性、性格类型或关键词筛选，点击星曜卡片即可查看庙旺要点、核心特质、经典双星组合与读盘避坑。';

        var controlsEl = document.createElement('div');
        controlsEl.className = 'ziwei-stars__controls';

        // Search input
        var searchRow = document.createElement('div');
        searchRow.className = 'wiki-filter__search-row';
        var searchLabel = document.createElement('label');
        searchLabel.className = 'wiki-filter__label';
        searchLabel.setAttribute('for', uid + '-query');
        searchLabel.textContent = '关键词搜索（星名、双星组合、性格或象义）';
        var searchInput = document.createElement('input');
        searchInput.type = 'search';
        searchInput.setAttribute('id', uid + '-query');
        searchInput.className = 'wiki-filter__input ziwei-stars__search';
        searchInput.setAttribute('data-ziwei-stars-query', '1');
        searchInput.setAttribute('placeholder', '如：杀破狼、紫府、财库、桃花、空劫...');
        searchRow.appendChild(searchLabel);
        searchRow.appendChild(searchInput);
        controlsEl.appendChild(searchRow);

        var filterSpecs = [
            {
                key: 'group',
                label: '按星系筛选',
                attr: 'data-ziwei-stars-group',
                options: [
                    { value: 'all', label: '全部星系' },
                    { value: '紫微星系', label: '紫微星系' },
                    { value: '天府星系', label: '天府星系' },
                    { value: '六煞星', label: '六煞星' }
                ]
            },
            {
                key: 'element',
                label: '按五行筛选',
                attr: 'data-ziwei-stars-element',
                options: [
                    { value: 'all', label: '全部五行' },
                    { value: '木', label: '木' },
                    { value: '火', label: '火' },
                    { value: '土', label: '土' },
                    { value: '金', label: '金' },
                    { value: '水', label: '水' }
                ]
            },
            {
                key: 'typeTag',
                label: '按类型标签筛选',
                attr: 'data-ziwei-stars-type',
                options: [
                    { value: 'all', label: '全部类型' },
                    { value: '领导型', label: '领导型' },
                    { value: '开创型', label: '开创型' },
                    { value: '支援型', label: '支援型' },
                    { value: '合作型', label: '合作型' },
                    { value: '煞星', label: '煞星' }
                ]
            }
        ];

        var pillGroupRegistry = {};

        filterSpecs.forEach(function (spec) {
            var wrap = document.createElement('div');
            wrap.className = 'ziwei-stars__filter-group';

            var groupLabel = document.createElement('div');
            groupLabel.className = 'ziwei-stars__filter-label';
            groupLabel.textContent = spec.label;
            wrap.appendChild(groupLabel);

            var row = document.createElement('div');
            row.className = 'ziwei-stars__pills';
            row.setAttribute('role', 'radiogroup');
            row.setAttribute('aria-label', spec.label);

            var buttons = [];
            spec.options.forEach(function (opt, idx) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'ziwei-stars__pill';
                btn.setAttribute('role', 'radio');
                btn.setAttribute(spec.attr, opt.value);
                btn.textContent = opt.label;
                setRadioButtonState(btn, opt.value === state[spec.key], 'is-active');

                btn.addEventListener('click', function () {
                    selectFilterOption(spec, opt.value, false, true);
                });

                bindRadioKeyNavigation(btn, idx, spec.options.length, function (nextIdx) {
                    selectFilterOption(spec, spec.options[nextIdx].value, true, true);
                });

                buttons.push(btn);
                row.appendChild(btn);
            });

            pillGroupRegistry[spec.key] = { spec: spec, buttons: buttons };
            wrap.appendChild(row);
            controlsEl.appendChild(wrap);
        });

        var statusBar = document.createElement('div');
        statusBar.className = 'ziwei-stars__status-row';
        var statusEl = document.createElement('div');
        statusEl.className = 'ziwei-stars__status';
        statusEl.setAttribute('aria-live', 'polite');
        statusBar.appendChild(statusEl);
        controlsEl.appendChild(statusBar);

        var gridEl = document.createElement('div');
        gridEl.className = 'ziwei-stars__grid';

        var emptyEl = document.createElement('div');
        emptyEl.className = 'ziwei-stars__empty wiki-filter-empty';
        setElementHidden(emptyEl, true);
        var emptyText = document.createElement('p');
        emptyText.className = 'wiki-filter-empty__text';
        emptyText.textContent = '当前筛选条件暂无匹配星曜，请放宽星系、五行或清空搜索词再试。';
        var resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'wiki-filter-empty__reset ziwei-stars__reset';
        resetBtn.setAttribute('data-ziwei-stars-reset', '1');
        resetBtn.textContent = '重置全部筛选';
        emptyEl.appendChild(emptyText);
        emptyEl.appendChild(resetBtn);

        var detailEl = document.createElement('div');
        detailEl.className = 'ziwei-stars__detail trigram-calc-result';
        detailEl.setAttribute('aria-live', 'polite');

        function syncFilterButtons() {
            Object.keys(pillGroupRegistry).forEach(function (key) {
                var entry = pillGroupRegistry[key];
                entry.buttons.forEach(function (btn) {
                    var active = btn.getAttribute(entry.spec.attr) === state[key];
                    setRadioButtonState(btn, active, 'is-active');
                });
            });
        }

        function renderStarDetail(star) {
            if (!star) {
                detailEl.replaceChildren();
                setElementHidden(detailEl, true);
                return;
            }
            setElementHidden(detailEl, false);
            var nodes = [];

            var header = document.createElement('div');
            header.className = 'ziwei-stars__detail-header';

            var nameEl = document.createElement('div');
            nameEl.className = 'ziwei-stars__detail-name';
            nameEl.textContent = star.name;
            header.appendChild(nameEl);

            var badges = document.createElement('div');
            badges.className = 'ziwei-stars__detail-badges';
            badges.appendChild(createStarMetaBadge('is-group', star.group));
            badges.appendChild(createStarMetaBadge('is-element', '五行：' + star.element));
            badges.appendChild(createStarMetaBadge('is-type', star.typeTag));
            header.appendChild(badges);
            nodes.push(header);

            var brightness = document.createElement('p');
            brightness.className = 'ziwei-stars__detail-row';
            brightness.textContent = '庙旺利陷要点：' + star.brightnessNote;
            nodes.push(brightness);

            var traits = document.createElement('p');
            traits.className = 'ziwei-stars__detail-row';
            traits.textContent = '核心特质与现代映射：' + star.traits;
            nodes.push(traits);

            var combosWrap = document.createElement('div');
            combosWrap.className = 'ziwei-stars__combos';
            var combosLabel = document.createElement('div');
            combosLabel.className = 'ziwei-stars__combos-label';
            combosLabel.textContent = '常见双星与格局组合：';
            combosWrap.appendChild(combosLabel);

            var combosList = document.createElement('ul');
            combosList.className = 'ziwei-stars__combos-list';
            star.dualCombos.forEach(function (comboText) {
                var li = document.createElement('li');
                li.textContent = comboText;
                combosList.appendChild(li);
            });
            combosWrap.appendChild(combosList);
            nodes.push(combosWrap);

            var caution = document.createElement('div');
            caution.className = 'ziwei-stars__caution';
            caution.setAttribute('role', 'note');
            caution.textContent = '读盘避坑与制化提醒：' + star.caution;
            nodes.push(caution);

            var wikiItems = [
                {
                    title: star.group + '专题详解',
                    url: star.detailPath
                }
            ];
            [
                { title: '十四主星解析', url: '/ziwei/stars.html' },
                { title: '紫微星系六主星', url: '/ziwei/ziwei-star-series.html' },
                { title: '天府星系八主星', url: '/ziwei/tianfu-star-series.html' },
                { title: '六煞星与空劫制化', url: '/ziwei/sha-stars-analysis.html' }
            ].forEach(function (item) {
                if (!wikiItems.some(function (existing) { return existing.url === item.url; })) {
                    wikiItems.push(item);
                }
            });

            var linkRows = createActionLinks(
                wikiItems.slice(0, 3),
                [
                    { label: '前往主站看十四主星', url: 'https://tianjiyao.com/zh/ziwei/xingyao' },
                    { label: '免费排紫微命盘', url: 'https://tianjiyao.com/zh/ziwei' }
                ],
                baseUrl,
                'ziwei-stars__wiki-link',
                'ziwei-stars__cta',
                'widget-ziwei-stars'
            );
            nodes.push(linkRows[0], linkRows[1]);

            detailEl.replaceChildren.apply(detailEl, nodes);
            decorateWidgetLinks(detailEl);
        }

        function updateView(shouldTrack, actionName) {
            var matched = filterZiweiStars({
                group: state.group,
                element: state.element,
                typeTag: state.typeTag,
                query: state.query
            });

            statusEl.textContent = '当前显示 ' + matched.length + ' / ' + ZIWEI_STARS_DATA.length + ' 颗星曜';

            if (matched.length === 0) {
                gridEl.replaceChildren();
                setElementHidden(emptyEl, false);
                renderStarDetail(null);
            } else {
                setElementHidden(emptyEl, true);
                var activeStar = null;
                for (var i = 0; i < matched.length; i += 1) {
                    if (matched[i].name === state.selectedName) {
                        activeStar = matched[i];
                        break;
                    }
                }
                if (!activeStar) {
                    activeStar = matched[0];
                    state.selectedName = activeStar.name;
                }

                var cards = matched.map(function (star) {
                    var isActive = star.name === activeStar.name;
                    var btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'ziwei-stars__card' + (star.group === '六煞星' ? ' is-sha' : '') + (isActive ? ' is-active' : '');
                    btn.setAttribute('data-ziwei-star', star.name);
                    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');

                    var nameSpan = document.createElement('span');
                    nameSpan.className = 'ziwei-stars__card-name';
                    nameSpan.textContent = star.name;

                    var metaSpan = document.createElement('span');
                    metaSpan.className = 'ziwei-stars__card-meta';
                    metaSpan.textContent = star.element + ' · ' + star.typeTag;

                    btn.appendChild(nameSpan);
                    btn.appendChild(metaSpan);

                    btn.addEventListener('click', function () {
                        state.selectedName = star.name;
                        updateView(true, 'star:' + star.name);
                    });

                    return btn;
                });

                gridEl.replaceChildren.apply(gridEl, cards);
                renderStarDetail(activeStar);
            }

            if (shouldTrack) {
                emitInteractEvent('ziwei-stars', actionName);
            }
        }

        function selectFilterOption(spec, value, shouldFocus, shouldTrack) {
            state[spec.key] = value;
            syncFilterButtons();
            if (shouldFocus) {
                var reg = pillGroupRegistry[spec.key];
                var idx = -1;
                for (var i = 0; i < spec.options.length; i += 1) {
                    if (spec.options[i].value === value) {
                        idx = i;
                        break;
                    }
                }
                if (idx !== -1 && reg && reg.buttons[idx] && typeof reg.buttons[idx].focus === 'function') {
                    reg.buttons[idx].focus();
                }
            }
            updateView(shouldTrack, spec.key + ':' + value);
        }

        searchInput.addEventListener('input', function () {
            state.query = String(searchInput.value || '');
            updateView(true, 'query:' + state.query.trim());
        });

        resetBtn.addEventListener('click', function () {
            state.group = 'all';
            state.element = 'all';
            state.typeTag = 'all';
            state.query = '';
            searchInput.value = '';
            state.selectedName = ZIWEI_STARS_DATA[0].name;
            syncFilterButtons();
            updateView(true, 'reset');
            if (typeof searchInput.focus === 'function') {
                searchInput.focus();
            }
        });

        widget.replaceChildren(titleEl, descEl, controlsEl, gridEl, emptyEl, detailEl);
        updateView(false, 'init');
    }

    var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    var LUNAR_MONTH_LABELS = [
        '正月（一月）', '二月', '三月', '四月', '五月', '六月',
        '七月', '八月', '九月', '十月', '冬月（十一月）', '腊月（十二月）'
    ];
    var HOUR_LABELS = [
        '子时（23:00–01:00）', '丑时（01:00–03:00）', '寅时（03:00–05:00）', '卯时（05:00–07:00）',
        '辰时（07:00–09:00）', '巳时（09:00–11:00）', '午时（11:00–13:00）', '未时（13:00–15:00）',
        '申时（15:00–17:00）', '酉时（17:00–19:00）', '戌时（19:00–21:00）', '亥时（21:00–23:00）'
    ];
    var NAYIN_30 = [
        ['海中金', '金'], ['炉中火', '火'], ['大林木', '木'], ['路旁土', '土'], ['剑锋金', '金'],
        ['山头火', '火'], ['涧下水', '水'], ['城头土', '土'], ['白蜡金', '金'], ['杨柳木', '木'],
        ['泉中水', '水'], ['屋上土', '土'], ['霹雳火', '火'], ['松柏木', '木'], ['长流水', '水'],
        ['砂中金', '金'], ['山下火', '火'], ['平地木', '木'], ['壁上土', '土'], ['金箔金', '金'],
        ['覆灯火', '火'], ['天河水', '水'], ['大驿土', '土'], ['钗钏金', '金'], ['桑柘木', '木'],
        ['大溪水', '水'], ['砂中土', '土'], ['天上火', '火'], ['石榴木', '木'], ['大海水', '水']
    ];
    var WUXING_JU_MAP = {
        '水': { name: '水二局', num: 2 },
        '木': { name: '木三局', num: 3 },
        '金': { name: '金四局', num: 4 },
        '土': { name: '土五局', num: 5 },
        '火': { name: '火六局', num: 6 }
    };
    var MING_ZHU_MAP = {
        '子': '贪狼', '丑': '巨门', '寅': '禄存', '卯': '文曲',
        '辰': '廉贞', '巳': '武曲', '午': '破军', '未': '武曲',
        '申': '廉贞', '酉': '文曲', '戌': '禄存', '亥': '巨门'
    };
    var SHEN_ZHU_MAP = {
        '子': '火星', '丑': '天相', '寅': '天梁', '卯': '天同',
        '辰': '文昌', '巳': '天机', '午': '火星', '未': '天相',
        '申': '天梁', '酉': '天同', '戌': '文昌', '亥': '天机'
    };
    var SHEN_PALACE_NOTES = {
        '命宫': '身命同宫：先天性格与后天追求高度一致，主见坚定，35 岁后自我意志进一步强化。',
        '福德': '身寄福德：中年后越发看重精神世界、生活质感、审美兴趣与情绪安稳度。',
        '官禄': '身寄官禄：后天高度聚焦事业成就、社会角色、专业荣誉与责任担当。',
        '迁移': '身寄迁移：后天舞台偏重向外拓展、跨城发展、公众展示与市场一线变动。',
        '财帛': '身寄财帛：后天务实度显著提升，对现金流安全垫、资源效率与资产配置敏感。',
        '夫妻': '身寄夫妻：伴侣协作、情感共鸣与家庭氛围对后天情绪稳定及事业后援影响深远。'
    };
    var SELF_PALACES = { '命宫': true, '财帛': true, '疾厄': true, '官禄': true, '田宅': true, '福德': true };

    /**
     * Compute canonical Ziwei Ming/Shen palaces, WuHuDun palace stems, NaYin Wuxing Ju,
     * DaXian direction, Laiyin palace (skipping Zi/Chou per Qintian rule), and Ming/Shen master stars.
     *
     * @param {object} opts
     * @returns {object}
     */
    function calcZiweiMingShen(opts) {
        if (!opts || typeof opts !== 'object') {
            return { ok: false, error: '请提供有效的紫微生辰参数对象' };
        }
        var yearStem = String(opts.yearStem || '').trim();
        var stemIdx = STEMS.indexOf(yearStem);
        if (stemIdx === -1) {
            return { ok: false, error: '请选择有效的生年天干（甲至癸）' };
        }
        var lunarMonth = Number(opts.lunarMonth);
        if (!Number.isInteger(lunarMonth) || lunarMonth < 1 || lunarMonth > 12) {
            return { ok: false, error: '农历出生月须为 1 至 12 的整数' };
        }
        var hourBranch = String(opts.hourBranch || '').trim();
        var hourIdx = BRANCHES.indexOf(hourBranch);
        if (hourIdx === -1) {
            return { ok: false, error: '请选择有效的出生时辰（子至亥）' };
        }
        var gender = opts.gender === 'female' ? 'female' : 'male';
        var yearBranch = String(opts.yearBranch || '').trim();
        if (yearBranch) {
            var ybIdx = BRANCHES.indexOf(yearBranch);
            if (ybIdx === -1 || (ybIdx % 2) !== (stemIdx % 2)) {
                return { ok: false, error: '生年地支与生年天干阴阳奇偶不匹配（须符合六十甲子）' };
            }
        } else {
            yearBranch = BRANCHES[stemIdx % 2 === 0 ? 0 : 1];
        }

        // 1. Ming & Shen branch index (0=子 .. 11=亥)
        var monthBranchIdx = (2 + (lunarMonth - 1)) % 12;
        var mingBranchIdx = (monthBranchIdx - hourIdx + 12) % 12;
        var shenBranchIdx = (monthBranchIdx + hourIdx) % 12;

        // 2. WuHuDun palace stems (寅=yinStemIdx .. 亥; 子同寅干, 丑同卯干)
        var yinStemIdx = ((stemIdx % 5) * 2 + 2) % 10;
        function stemIndexForBranch(bIdx) {
            if (bIdx === 0) return yinStemIdx;
            if (bIdx === 1) return (yinStemIdx + 1) % 10;
            return (yinStemIdx + (bIdx - 2)) % 10;
        }

        var mingStemIdx = stemIndexForBranch(mingBranchIdx);
        var mingStem = STEMS[mingStemIdx];
        var mingBranch = BRANCHES[mingBranchIdx];
        var mingGanzhi = mingStem + mingBranch;

        // 3. NaYin Wuxing Ju from Ming palace stem+branch
        var jiaziIdx = ((6 * mingStemIdx - 5 * mingBranchIdx) % 60 + 60) % 60;
        var nayinPair = NAYIN_30[Math.floor(jiaziIdx / 2)];
        var juInfo = WUXING_JU_MAP[nayinPair[1]];

        // 4. DaXian direction: 阳男阴女顺行, 阴男阳女逆行
        var isYangYear = (stemIdx % 2) === 0;
        var isClockwise = (isYangYear && gender === 'male') || (!isYangYear && gender === 'female');
        var directionLabel = isClockwise ? '顺行大限（顺时针：命→父→福→田…）' : '逆行大限（逆时针：命→兄→夫→子…）';

        // 5. Shen palace & Laiyin palace (skip Zi/Chou; unique match in Yin..Hai)
        var shenPalaceIdx = (mingBranchIdx - shenBranchIdx + 12) % 12;
        var shenPalaceName = PALACES[shenPalaceIdx];
        var shenStem = STEMS[stemIndexForBranch(shenBranchIdx)];
        var shenBranch = BRANCHES[shenBranchIdx];

        var laiyinBranchIdx = 2 + ((stemIdx - yinStemIdx + 10) % 10);
        var laiyinPalaceIdx = (mingBranchIdx - laiyinBranchIdx + 12) % 12;
        var laiyinPalaceName = PALACES[laiyinPalaceIdx];
        var laiyinBranch = BRANCHES[laiyinBranchIdx];
        var laiyinGroup = SELF_PALACES[laiyinPalaceName] ? '我宫（自立格 · 自身主导）' : '他宫（人际/外部联动发源）';
        var duplicateStemRuleNote = null;
        if (yearStem === '壬') {
            duplicateStemRuleNote = '重干取舍：壬年子宫与寅宫同为「壬」干，依钦天四化铁律「舍子丑、取寅卯」，锁定寅宫为唯一来因宫。';
        } else if (yearStem === '辛') {
            duplicateStemRuleNote = '重干取舍：辛年丑宫与卯宫同为「辛」干，依钦天四化铁律「舍子丑、取寅卯」，锁定卯宫为唯一来因宫。';
        }

        // 6. Full 12 palaces counterclockwise from Ming palace
        var palaces = [];
        for (var pIdx = 0; pIdx < 12; pIdx += 1) {
            var bIdx = (mingBranchIdx - pIdx + 12) % 12;
            var pStem = STEMS[stemIndexForBranch(bIdx)];
            var pBranch = BRANCHES[bIdx];
            var tags = [];
            if (pIdx === 0) tags.push('命');
            if (bIdx === shenBranchIdx) tags.push('身');
            if (bIdx === laiyinBranchIdx) tags.push('来因');
            palaces.push({
                palaceIndex: pIdx,
                palaceName: PALACES[pIdx],
                stem: pStem,
                branch: pBranch,
                ganzhi: pStem + pBranch,
                isMing: pIdx === 0,
                isShen: bIdx === shenBranchIdx,
                isLaiyin: bIdx === laiyinBranchIdx,
                tags: tags
            });
        }

        return {
            ok: true,
            yearPillar: yearStem + yearBranch,
            yearStem: yearStem,
            yearBranch: yearBranch,
            gender: gender,
            genderLabel: (isYangYear ? '阳' : '阴') + (gender === 'male' ? '男' : '女'),
            lunarMonth: lunarMonth,
            hourBranch: hourBranch,
            mingPalace: {
                stem: mingStem,
                branch: mingBranch,
                ganzhi: mingGanzhi,
                nayin: nayinPair[0],
                nayinElement: nayinPair[1]
            },
            shenPalace: {
                palaceIndex: shenPalaceIdx,
                palaceName: shenPalaceName,
                stem: shenStem,
                branch: shenBranch,
                ganzhi: shenStem + shenBranch,
                isSameAsMing: shenPalaceIdx === 0,
                note: SHEN_PALACE_NOTES[shenPalaceName] || ''
            },
            laiyinPalace: {
                palaceIndex: laiyinPalaceIdx,
                palaceName: laiyinPalaceName,
                stem: yearStem,
                branch: laiyinBranch,
                ganzhi: yearStem + laiyinBranch,
                group: laiyinGroup,
                duplicateStemRuleNote: duplicateStemRuleNote
            },
            wuxingJu: {
                name: juInfo.name,
                startAge: juInfo.num,
                isClockwise: isClockwise,
                directionLabel: directionLabel
            },
            mingZhu: MING_ZHU_MAP[mingBranch],
            shenZhu: SHEN_ZHU_MAP[yearBranch],
            natalSihua: getSihuaByStem(yearStem),
            palaces: palaces
        };
    }

    function initZiweiMingShenWidget(widget) {
        if (widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');

        var baseUrl = widget.getAttribute('data-base-url') || '/';
        var uid = 'zms-' + Math.random().toString(36).slice(2, 7);

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '🧭 紫微命宫、身宫、来因宫与五行局速排器';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '输入生年干支、性别、农历出生月与真太阳时校准后的出生时辰，即时核对命身宫、五虎遁宫干、五行局起大限岁数与钦天来因宫。';

        var formEl = document.createElement('div');
        formEl.className = 'ziwei-ms__form';

        function makeSelectField(idSuffix, labelText, name, options, defaultVal) {
            var wrap = document.createElement('div');
            wrap.className = 'ziwei-ms__field';
            var label = document.createElement('label');
            label.className = 'ziwei-ms__label';
            label.setAttribute('for', uid + '-' + idSuffix);
            label.textContent = labelText;
            var select = document.createElement('select');
            select.className = 'ziwei-ms__select';
            select.id = uid + '-' + idSuffix;
            select.name = name;
            options.forEach(function (opt) {
                var o = document.createElement('option');
                o.value = String(opt.value);
                o.textContent = opt.label;
                if (String(opt.value) === String(defaultVal)) {
                    o.selected = true;
                }
                select.appendChild(o);
            });
            wrap.appendChild(label);
            wrap.appendChild(select);
            return { wrap: wrap, select: select };
        }

        var stemField = makeSelectField('stem', '生年天干', 'year_stem', STEMS.map(function (s, idx) {
            return { value: s, label: s + '年（' + (idx % 2 === 0 ? '阳干' : '阴干') + '）' };
        }), '己');

        var branchField = makeSelectField('branch', '生年地支（查身主）', 'year_branch', [], '巳');

        function populateBranchesForStem(stem, preferredBranch) {
            var parity = STEMS.indexOf(stem) % 2;
            var valid = BRANCHES.filter(function (_b, idx) { return idx % 2 === parity; });
            var target = valid.indexOf(preferredBranch) !== -1 ? preferredBranch : valid[0];
            var opts = valid.map(function (b) {
                var o = document.createElement('option');
                o.value = b;
                o.textContent = stem + b + '年（' + b + '支）';
                if (b === target) o.selected = true;
                return o;
            });
            branchField.select.replaceChildren.apply(branchField.select, opts);
        }
        populateBranchesForStem('己', '巳');

        var genderField = makeSelectField('gender', '性别（定大限顺逆）', 'gender', [
            { value: 'female', label: '女命' },
            { value: 'male', label: '男命' }
        ], 'female');

        var monthField = makeSelectField('month', '农历出生月', 'lunar_month', LUNAR_MONTH_LABELS.map(function (lbl, idx) {
            return { value: idx + 1, label: lbl };
        }), 3);

        var hourField = makeSelectField('hour', '出生时辰', 'hour_branch', BRANCHES.map(function (b, idx) {
            return { value: b, label: HOUR_LABELS[idx] };
        }), '寅');

        formEl.appendChild(stemField.wrap);
        formEl.appendChild(branchField.wrap);
        formEl.appendChild(genderField.wrap);
        formEl.appendChild(monthField.wrap);
        formEl.appendChild(hourField.wrap);

        var outputEl = document.createElement('div');
        outputEl.className = 'ziwei-ms__output';
        outputEl.setAttribute('role', 'status');
        outputEl.setAttribute('aria-live', 'polite');

        function renderResult(shouldTrack, actionLabel) {
            var res = calcZiweiMingShen({
                yearStem: stemField.select.value,
                yearBranch: branchField.select.value,
                gender: genderField.select.value,
                lunarMonth: Number(monthField.select.value),
                hourBranch: hourField.select.value
            });

            if (!res.ok) {
                var errEl = document.createElement('div');
                errEl.className = 'ziwei-ms__error';
                errEl.textContent = res.error;
                outputEl.replaceChildren(errEl);
                return;
            }

            var nodes = [];

            var summaryGrid = document.createElement('div');
            summaryGrid.className = 'ziwei-ms__summary-grid';

            var cardsData = [
                {
                    label: '命宫与五行局',
                    value: res.mingPalace.ganzhi + ' · ' + res.wuxingJu.name,
                    sub: res.mingPalace.nayin + ' · ' + res.wuxingJu.startAge + ' 岁起大限（' + res.genderLabel + (res.wuxingJu.isClockwise ? '顺行' : '逆行') + '）'
                },
                {
                    label: '身宫寄居宫位',
                    value: res.shenPalace.palaceName + '（' + res.shenPalace.ganzhi + '）',
                    sub: res.shenPalace.isSameAsMing ? '身命同宫 · 先后天高度一致' : '35 岁后后天行为重心落于' + res.shenPalace.palaceName
                },
                {
                    label: '钦天来因宫',
                    value: res.laiyinPalace.palaceName + '（' + res.laiyinPalace.ganzhi + '）',
                    sub: res.laiyinPalace.group
                },
                {
                    label: '命主星 · 身主星',
                    value: '命主' + res.mingZhu + ' · 身主' + res.shenZhu,
                    sub: res.yearPillar + '年 · 生年四化「' + res.natalSihua.mnemonic + '」'
                }
            ];

            cardsData.forEach(function (card) {
                var cardEl = document.createElement('div');
                cardEl.className = 'ziwei-ms__card';
                var lEl = document.createElement('div');
                lEl.className = 'ziwei-ms__card-label';
                lEl.textContent = card.label;
                var vEl = document.createElement('div');
                vEl.className = 'ziwei-ms__card-value';
                vEl.textContent = card.value;
                var sEl = document.createElement('div');
                sEl.className = 'ziwei-ms__card-sub';
                sEl.textContent = card.sub;
                cardEl.appendChild(lEl);
                cardEl.appendChild(vEl);
                cardEl.appendChild(sEl);
                summaryGrid.appendChild(cardEl);
            });
            nodes.push(summaryGrid);

            var detailNote = document.createElement('div');
            detailNote.className = 'ziwei-ms__note';
            var shenLine = document.createElement('p');
            shenLine.textContent = '身宫解读：' + res.shenPalace.note;
            detailNote.appendChild(shenLine);

            var sihuaLine = document.createElement('p');
            sihuaLine.textContent = '来因宫（' + res.laiyinPalace.palaceName + '）发射生年四化：' +
                res.natalSihua.lu + '化禄、' + res.natalSihua.quan + '化权、' +
                res.natalSihua.ke + '化科、' + res.natalSihua.ji + '化忌；大限走势为' + res.wuxingJu.directionLabel + '。';
            detailNote.appendChild(sihuaLine);

            if (res.laiyinPalace.duplicateStemRuleNote) {
                var dupLine = document.createElement('p');
                dupLine.className = 'ziwei-ms__rule-callout';
                dupLine.textContent = res.laiyinPalace.duplicateStemRuleNote;
                detailNote.appendChild(dupLine);
            }
            nodes.push(detailNote);

            var ringTitle = document.createElement('div');
            ringTitle.className = 'ziwei-ms__ring-title';
            ringTitle.textContent = '十二人事宫五虎遁宫干速览（逆时针排布）：';
            nodes.push(ringTitle);

            var ringGrid = document.createElement('div');
            ringGrid.className = 'ziwei-ms__ring-grid';
            res.palaces.forEach(function (p) {
                var cell = document.createElement('div');
                cell.className = 'ziwei-ms__cell' +
                    (p.isMing ? ' is-ming' : '') +
                    (p.isShen ? ' is-shen' : '') +
                    (p.isLaiyin ? ' is-laiyin' : '');
                var top = document.createElement('span');
                top.className = 'ziwei-ms__cell-name';
                top.textContent = p.palaceName;
                var gz = document.createElement('span');
                gz.className = 'ziwei-ms__cell-gz';
                gz.textContent = p.ganzhi;
                cell.appendChild(top);
                cell.appendChild(gz);
                if (p.tags.length > 0) {
                    var badge = document.createElement('span');
                    badge.className = 'ziwei-ms__cell-badge';
                    badge.textContent = p.tags.join('·');
                    cell.appendChild(badge);
                }
                ringGrid.appendChild(cell);
            });
            nodes.push(ringGrid);

            var linkRows = createActionLinks(
                [
                    { title: '身宫与来因宫全解', url: '/ziwei/shen-gong-laiyin.html' },
                    { title: '紫微排盘与安星规则', url: '/ziwei/charting-rules.html' },
                    { title: '真太阳时与早晚子时校准', url: '/bazi/true-solar-time-zishi.html' }
                ],
                [
                    { label: '去主站排出完整十四主星盘', url: 'https://tianjiyao.com/zh/ziwei' },
                    { label: '看紫微命宫精讲', url: 'https://tianjiyao.com/zh/ziwei/minggong' }
                ],
                baseUrl,
                'ziwei-ms__wiki-link',
                'ziwei-ms__cta-link',
                'widget-ziwei-ming-shen'
            );
            nodes.push(linkRows[0]);
            nodes.push(linkRows[1]);

            outputEl.replaceChildren.apply(outputEl, nodes);
            decorateWidgetLinks(outputEl);

            if (shouldTrack) {
                emitInteractEvent('ziwei-ming-shen', actionLabel);
            }
        }

        stemField.select.addEventListener('change', function () {
            populateBranchesForStem(stemField.select.value, branchField.select.value);
            renderResult(true, 'stem:' + stemField.select.value);
        });
        branchField.select.addEventListener('change', function () {
            renderResult(true, 'branch:' + branchField.select.value);
        });
        genderField.select.addEventListener('change', function () {
            renderResult(true, 'gender:' + genderField.select.value);
        });
        monthField.select.addEventListener('change', function () {
            renderResult(true, 'month:' + monthField.select.value);
        });
        hourField.select.addEventListener('change', function () {
            renderResult(true, 'hour:' + hourField.select.value);
        });

        widget.replaceChildren(titleEl, descEl, formEl, outputEl);
        renderResult(false, 'init');
    }

    function initZiweiTools(rootDoc) {
        var doc = rootDoc || (typeof document !== 'undefined' ? document : null);
        if (!doc) return;
        var palaceWidgets = doc.querySelectorAll('[data-widget="ziwei-palaces"]');
        for (var i = 0; i < palaceWidgets.length; i += 1) {
            initZiweiPalacesWidget(palaceWidgets[i]);
        }
        var sihuaWidgets = doc.querySelectorAll('[data-widget="ziwei-sihua"]');
        for (var j = 0; j < sihuaWidgets.length; j += 1) {
            initZiweiSihuaWidget(sihuaWidgets[j]);
        }
        var starWidgets = doc.querySelectorAll('[data-widget="ziwei-stars"]');
        for (var k = 0; k < starWidgets.length; k += 1) {
            initZiweiStarsWidget(starWidgets[k]);
        }
        var msWidgets = doc.querySelectorAll('[data-widget="ziwei-ming-shen"]');
        for (var m = 0; m < msWidgets.length; m += 1) {
            initZiweiMingShenWidget(msWidgets[m]);
        }
    }

    var publicApi = {
        PALACES: PALACES,
        STEMS: STEMS,
        BRANCHES: BRANCHES,
        SIHUA_TABLE: SIHUA_TABLE,
        ZIWEI_STARS_DATA: ZIWEI_STARS_DATA,
        getSanfangSizheng: getSanfangSizheng,
        getSihuaByStem: getSihuaByStem,
        filterZiweiStars: filterZiweiStars,
        calcZiweiMingShen: calcZiweiMingShen,
        initZiweiTools: initZiweiTools
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = publicApi;
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoZiweiTools = publicApi;
        window.ZiweiTools = publicApi;
    }

    if (typeof document !== 'undefined') {
        var bootDoc = document;
        if (bootDoc.readyState === 'loading') {
            bootDoc.addEventListener('DOMContentLoaded', function () {
                initZiweiTools(bootDoc);
            });
        } else {
            initZiweiTools(bootDoc);
        }
    }
})();
