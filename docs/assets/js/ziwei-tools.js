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

    function initZiweiTools() {
        if (typeof document === 'undefined') return;
        var palaceWidgets = document.querySelectorAll('[data-widget="ziwei-palaces"]');
        for (var i = 0; i < palaceWidgets.length; i += 1) {
            initZiweiPalacesWidget(palaceWidgets[i]);
        }
        var sihuaWidgets = document.querySelectorAll('[data-widget="ziwei-sihua"]');
        for (var j = 0; j < sihuaWidgets.length; j += 1) {
            initZiweiSihuaWidget(sihuaWidgets[j]);
        }
    }

    var publicApi = {
        PALACES: PALACES,
        STEMS: STEMS,
        SIHUA_TABLE: SIHUA_TABLE,
        getSanfangSizheng: getSanfangSizheng,
        getSihuaByStem: getSihuaByStem,
        initZiweiTools: initZiweiTools
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = publicApi;
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoZiweiTools = publicApi;
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initZiweiTools);
        } else {
            initZiweiTools();
        }
    }
})();
