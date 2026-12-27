(function () {
    'use strict';

    var HEXAGRAM_DATA = {
        "乾_乾": { num: 1, name: "乾卦", subtitle: "乾為天", slug: "01-Qian", symbol: "䷀", desc: "元亨利贞。刚健笃实，自强不息，盛极当防亏。" },
        "坤_坤": { num: 2, name: "坤卦", subtitle: "坤為地", slug: "02-Kun", symbol: "䷁", desc: "厚德载物，柔顺包容，静守待机，宜寻合作。" },
        "坎_震": { num: 3, name: "屯卦", subtitle: "水雷屯", slug: "03-Zhun", symbol: "䷂", desc: "万事起头难，萌芽蓄力，初生维艰，宜守正不宜轻举妄动。" },
        "艮_坎": { num: 4, name: "蒙卦", subtitle: "山水蒙", slug: "04-Meng", symbol: "䷃", desc: "启蒙解惑，虚心求教，明辨方向，切忌盲目涉险。" },
        "坎_乾": { num: 5, name: "需卦", subtitle: "水天需", slug: "05-Xu", symbol: "䷄", desc: "守候时机，沉着蓄势，饮食宴乐，静候风云际会。" },
        "乾_坎": { num: 6, name: "讼卦", subtitle: "天水讼", slug: "06-Song", symbol: "䷅", desc: "事有争执，适可而止，止争息讼，求同存异为上。" },
        "坤_坎": { num: 7, name: "师卦", subtitle: "地水师", slug: "07-Shi", symbol: "䷆", desc: "行军用师，纪律严明，众志成城，守正方得安宁。" },
        "坎_坤": { num: 8, name: "比卦", subtitle: "水地比", slug: "08-Bi", symbol: "䷇", desc: "亲附相依，诚信合作，择善而从，速决勿失时机。" },
        "巽_乾": { num: 9, name: "小畜卦", subtitle: "風天小畜", slug: "09-Xiao-Xu", symbol: "䷈", desc: "密云不雨，微小蓄积，量力而行，厚积而后薄发。" },
        "乾_兑": { num: 10, name: "履卦", subtitle: "天澤履", slug: "10-Lv", symbol: "䷉", desc: "履虎尾而不咥人，谨言慎行，循礼而动，化险为夷。" },
        "坤_乾": { num: 11, name: "泰卦", subtitle: "地天泰", slug: "11-Tai", symbol: "䷊", desc: "三阳开泰，天地交泰，上下同心，诸事顺遂吉祥。" },
        "乾_坤": { num: 12, name: "否卦", subtitle: "天地否", slug: "12-Pi", symbol: "䷋", desc: "闭塞不通，上下不交，韬光养晦，静待否极泰来。" },
        "乾_离": { num: 13, name: "同人卦", subtitle: "天火同人", slug: "13-Tong-Ren", symbol: "䷌", desc: "同心同德，广泛结盟，大公无私，破除狭隘成见。" },
        "离_乾": { num: 14, name: "大有卦", subtitle: "火天大有", slug: "14-Da-You", symbol: "䷍", desc: "日丽中天，富足丰盈，顺天应人，遏恶扬善守正。" },
        "坤_艮": { num: 15, name: "谦卦", subtitle: "地山谦", slug: "15-Qian", symbol: "䷎", desc: "谦谦君子，内高外卑，谦冲受益，无往而不利。" },
        "震_坤": { num: 16, name: "豫卦", subtitle: "雷地豫", slug: "16-Yu", symbol: "䷏", desc: "和乐振奋，顺时而动，居安思危，防乐极生悲。" },
        "兑_震": { num: 17, name: "随卦", subtitle: "澤雷隨", slug: "17-Sui", symbol: "䷐", desc: "随机应变，择善相从，顺应潮流，不固执己见。" },
        "艮_巽": { num: 18, name: "蛊卦", subtitle: "山風蠱", slug: "18-Gu", symbol: "䷑", desc: "革除旧弊，拨乱反正，振作图新，挽狂澜于既倒。" },
        "坤_兑": { num: 19, name: "临卦", subtitle: "地澤臨", slug: "19-Lin", symbol: "䷒", desc: "亲临督导，渐次转盛，积极进取，防盛极而衰。" },
        "巽_坤": { num: 20, name: "观卦", subtitle: "風地觀", slug: "20-Guan", symbol: "䷓", desc: "瞻仰省察，风行地上，端正言行，以德化人。" },
        "离_震": { num: 21, name: "噬嗑卦", subtitle: "火雷噬嗑", slug: "21-Shi-He", symbol: "䷔", desc: "咬合去梗，明罚敕法，排除阻碍，雷厉风行。" },
        "艮_离": { num: 22, name: "贲卦", subtitle: "山火賁", slug: "22-Bi", symbol: "䷕", desc: "文饰修饰，返璞归真，适度点缀，不失本真之美。" },
        "艮_坤": { num: 23, name: "剥卦", subtitle: "山地剝", slug: "23-Bo", symbol: "䷖", desc: "阴长阳消，山附于地，顺势而止，防范小人暗耗。" },
        "坤_震": { num: 24, name: "复卦", subtitle: "地雷復", slug: "24-Fu", symbol: "䷗", desc: "一阳来复，冬去春来，生机初萌，循序渐进为宜。" },
        "乾_震": { num: 25, name: "无妄卦", subtitle: "天雷無妄", slug: "25-Wu-Wang", symbol: "䷘", desc: "真实纯正，不存妄念，顺应天道，行所当行。" },
        "艮_乾": { num: 26, name: "大畜卦", subtitle: "山天大畜", slug: "26-Da-Xu", symbol: "䷙", desc: "大有积蓄，止健蓄德，日新其德，待时大展身手。" },
        "艮_震": { num: 27, name: "颐卦", subtitle: "山雷頤", slug: "27-Yi", symbol: "䷚", desc: "颐养身心，慎言节食，自食其力，养正以得吉祥。" },
        "兑_巽": { num: 28, name: "大过卦", subtitle: "澤風大過", slug: "28-Da-Guo", symbol: "䷛", desc: "栋桡非常，负重前行，刚毅自立，非常之时用非常之策。" },
        "坎_坎": { num: 29, name: "坎卦", subtitle: "坎為水", slug: "29-Kan", symbol: "䷜", desc: "险象重重，心存信念，常思危难，行险而不失其信。" },
        "离_离": { num: 30, name: "离卦", subtitle: "離為火", slug: "30-Li", symbol: "䷝", desc: "明照四方，柔顺附丽，择善依附，坚守中正光明。" },
        "兑_艮": { num: 31, name: "咸卦", subtitle: "澤山鹹", slug: "31-Xian", symbol: "䷞", desc: "心灵感应，少男少女，相互吸引，顺畅融洽。" },
        "震_巽": { num: 32, name: "恒卦", subtitle: "雷風恆", slug: "32-Heng", symbol: "䷟", desc: "持之以恒，终始如一，久于其道，立不易方。" },
        "乾_艮": { num: 33, name: "遁卦", subtitle: "天山遯", slug: "33-Dun", symbol: "䷠", desc: "见机退避，收敛锋芒，明哲保身，蓄力避祸。" },
        "震_乾": { num: 34, name: "大壮卦", subtitle: "雷天大壯", slug: "34-Da-Zhuang", symbol: "䷡", desc: "声势壮大，雷鸣天上，戒骄戒躁，非礼勿履。" },
        "离_坤": { num: 35, name: "晋卦", subtitle: "火地晉", slug: "35-Jin", symbol: "䷢", desc: "旭日东升，步步高升，顺应时势，大显身手。" },
        "坤_离": { num: 36, name: "明夷卦", subtitle: "地火明夷", slug: "36-Ming-Yi", symbol: "䷣", desc: "明入地中，光明受损，晦明韬迹，内明而外柔顺。" },
        "巽_离": { num: 37, name: "家人卦", subtitle: "風火家人", slug: "37-Jia-Ren", symbol: "䷤", desc: "修身齐家，各安其位，内外分明，家庭和睦之象。" },
        "离_兑": { num: 38, name: "睽卦", subtitle: "火澤睽", slug: "38-Kui", symbol: "䷥", desc: "乖离相违，求同存异，化解分歧，小事亨通。" },
        "坎_艮": { num: 39, name: "蹇卦", subtitle: "水山蹇", slug: "39-Jian", symbol: "䷦", desc: "山高水险，前进困难，反求诸己，退思补过。" },
        "震_坎": { num: 40, name: "解卦", subtitle: "雷水解", slug: "40-Xie", symbol: "䷧", desc: "解除险难，雨过天晴，赦过宥罪，宜宽不宜急。" },
        "艮_兑": { num: 41, name: "损卦", subtitle: "山澤損", slug: "41-Sun", symbol: "䷨", desc: "减损抑奢，损下益上，塞忿窒欲，由损得益。" },
        "巽_震": { num: 42, name: "益卦", subtitle: "風雷益", slug: "42-Yi", symbol: "䷩", desc: "损上益下，与民同利，见善则迁，有过则改。" },
        "兑_乾": { num: 43, name: "夬卦", subtitle: "澤天夬", slug: "43-Guai", symbol: "䷪", desc: "决断清除，破旧立新，居安思危，防反扑之虞。" },
        "乾_巽": { num: 44, name: "姤卦", subtitle: "天風姤", slug: "44-Gou", symbol: "䷫", desc: "不期而遇，风行天下，戒备防微，防患于未然。" },
        "兑_坤": { num: 45, name: "萃卦", subtitle: "澤地萃", slug: "45-Cui", symbol: "䷬", desc: "聚众荟萃，人心汇聚，修明政令，防范隐患。" },
        "坤_巽": { num: 46, name: "升卦", subtitle: "地風升", slug: "46-Sheng", symbol: "䷭", desc: "柔顺上进，积小成大，步步高升，行所顺也。" },
        "兑_坎": { num: 47, name: "困卦", subtitle: "澤水困", slug: "47-Kun", symbol: "䷮", desc: "穷困坚守，泽无水涸，意志不沉，致命遂志。" },
        "坎_巽": { num: 48, name: "井卦", subtitle: "水風井", slug: "48-Jing", symbol: "䷯", desc: "汲井济人，守正不变，惠泽大众，源远流长。" },
        "兑_离": { num: 49, name: "革卦", subtitle: "澤火革", slug: "49-Ge", symbol: "䷰", desc: "顺天应人，去旧生新，变革更新，顺应时势。" },
        "离_巽": { num: 50, name: "鼎卦", subtitle: "火風鼎", slug: "50-Ding", symbol: "䷱", desc: "定邦立业，稳重端方，去故取新，贤人辅弼。" },
        "震_震": { num: 51, name: "震卦", subtitle: "震為雷", slug: "51-Zhen", symbol: "䷲", desc: "雷鸣惊怖，临危不惧，修省自身，反得安泰。" },
        "艮_艮": { num: 52, name: "艮卦", subtitle: "艮為山", slug: "52-Gen", symbol: "䷳", desc: "止其所止，安守本分，知进知退，动静不失其时。" },
        "巽_艮": { num: 53, name: "渐卦", subtitle: "風山漸", slug: "53-Jian", symbol: "䷴", desc: "循序渐进，进以礼义，积微成著，行止合宜。" },
        "震_兑": { num: 54, name: "归妹卦", subtitle: "雷澤歸妹", slug: "54-Gui-Mei", symbol: "䷵", desc: "以悦而动，轻举妄动，需防有始无终，慎察后果。" },
        "震_离": { num: 55, name: "丰卦", subtitle: "雷火豐", slug: "55-Feng", symbol: "䷶", desc: "丰盛博大，雷电交作，宜日中见光，居盛思衰。" },
        "离_艮": { num: 56, name: "旅卦", subtitle: "火山旅", slug: "56-Lv", symbol: "䷷", desc: "异地作客，处境多变，谨慎安分，柔顺处世。" },
        "巽_巽": { num: 57, name: "巽卦", subtitle: "巽為風", slug: "57-Xun", symbol: "䷸", desc: "谦逊顺随，申命行事，随风潜入，渗透力强。" },
        "兑_兑": { num: 58, name: "兑卦", subtitle: "兌為澤", slug: "58-Dui", symbol: "䷹", desc: "欣悦和顺，朋友讲习，以和待人，忌口舌是非。" },
        "巽_坎": { num: 59, name: "涣卦", subtitle: "風水渙", slug: "59-Huan", symbol: "䷺", desc: "涣散化解，乘木有功，打破隔阂，重聚人心。" },
        "坎_兑": { num: 60, name: "节卦", subtitle: "水澤節", slug: "60-Jie", symbol: "䷻", desc: "节制有度，适可而止，安守节义，过节则苦。" },
        "巽_兑": { num: 61, name: "中孚卦", subtitle: "風澤中孚", slug: "61-Zhong-Fu", symbol: "䷼", desc: "至诚感通，信及豚鱼，心怀坦荡，化解疑难。" },
        "震_艮": { num: 62, name: "小过卦", subtitle: "雷山小過", slug: "62-Xiao-Guo", symbol: "䷽", desc: "小有过越，不宜大事，宜下不宜上，敬慎自守。" },
        "坎_离": { num: 63, name: "既济卦", subtitle: "水火既濟", slug: "63-Ji-Ji", symbol: "䷾", desc: "事已功成，初吉终乱，防微杜渐，防盛极而衰。" },
        "离_坎": { num: 64, name: "未济卦", subtitle: "火水未濟", slug: "64-Wei-Ji", symbol: "䷿", desc: "事未完结，生生不息，重整旗鼓，前程仍有可期。" }
    };

    var TRIGRAM_BITS = {
        '乾': [1, 1, 1],
        '兑': [1, 1, 0],
        '离': [1, 0, 1],
        '震': [1, 0, 0],
        '巽': [0, 1, 1],
        '坎': [0, 1, 0],
        '艮': [0, 0, 1],
        '坤': [0, 0, 0]
    };

    var TRIGRAM_ORDER = ['乾', '坤', '震', '巽', '坎', '离', '艮', '兑'];

    var TRIGRAM_LABELS = {
        '乾': '乾 ☰（天 / 阳金）',
        '坤': '坤 ☷（地 / 阴土）',
        '震': '震 ☳（雷 / 阳木）',
        '巽': '巽 ☴（风 / 阴木）',
        '坎': '坎 ☵（水 / 阳水）',
        '离': '离 ☲（火 / 阴火）',
        '艮': '艮 ☶（山 / 阳土）',
        '兑': '兑 ☱（泽 / 阴金）'
    };

    var LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

    var BITS_TO_TRIGRAM = {};
    TRIGRAM_ORDER.forEach(function (name) {
        BITS_TO_TRIGRAM[TRIGRAM_BITS[name].join(',')] = name;
    });

    function buildJingfangPalaceMap() {
        var map = {};
        var steps = [
            { generation: '本宫（八纯）', shi: 6, ying: 3 },
            { generation: '一世', shi: 1, ying: 4 },
            { generation: '二世', shi: 2, ying: 5 },
            { generation: '三世', shi: 3, ying: 6 },
            { generation: '四世', shi: 4, ying: 1 },
            { generation: '五世', shi: 5, ying: 2 },
            { generation: '游魂', shi: 4, ying: 1 },
            { generation: '归魂', shi: 3, ying: 6 }
        ];

        TRIGRAM_ORDER.forEach(function (palace) {
            var baseBits = TRIGRAM_BITS[palace];
            var lines = baseBits.concat(baseBits);

            for (var s = 0; s < steps.length; s += 1) {
                if (s >= 1 && s <= 5) {
                    lines[s - 1] = lines[s - 1] ? 0 : 1;
                } else if (s === 6) {
                    lines[3] = lines[3] ? 0 : 1;
                } else if (s === 7) {
                    lines[0] = baseBits[0];
                    lines[1] = baseBits[1];
                    lines[2] = baseBits[2];
                }

                var down = BITS_TO_TRIGRAM[lines.slice(0, 3).join(',')];
                var up = BITS_TO_TRIGRAM[lines.slice(3, 6).join(',')];
                map[up + '_' + down] = {
                    palace: palace,
                    generation: steps[s].generation,
                    shi: steps[s].shi,
                    ying: steps[s].ying
                };
            }
        });

        return map;
    }

    var JINGFANG_MAP = buildJingfangPalaceMap();

    function resolveTrigramKey(bits) {
        if (!Array.isArray(bits) || bits.length !== 3) return null;
        return BITS_TO_TRIGRAM[bits.join(',')] || null;
    }

    /**
     * Resolve full hexagram record, 6-line bits (bottom-to-top), and Jingfang 8-palace metadata.
     *
     * @param {string} up
     * @param {string} down
     * @returns {object|null}
     */
    function getHexagramByTrigrams(up, down) {
        if (typeof up !== 'string' || typeof down !== 'string') return null;
        var cleanUp = up.trim();
        var cleanDown = down.trim();
        if (!Object.prototype.hasOwnProperty.call(TRIGRAM_BITS, cleanUp)) return null;
        if (!Object.prototype.hasOwnProperty.call(TRIGRAM_BITS, cleanDown)) return null;

        var key = cleanUp + '_' + cleanDown;
        var entry = HEXAGRAM_DATA[key];
        var palaceMeta = JINGFANG_MAP[key];
        if (!entry || !palaceMeta) return null;

        return {
            key: key,
            up: cleanUp,
            down: cleanDown,
            num: entry.num,
            name: entry.name,
            subtitle: entry.subtitle,
            slug: entry.slug,
            symbol: entry.symbol,
            desc: entry.desc,
            lines: TRIGRAM_BITS[cleanDown].concat(TRIGRAM_BITS[cleanUp]),
            palace: palaceMeta.palace,
            generation: palaceMeta.generation,
            shi: palaceMeta.shi,
            ying: palaceMeta.ying
        };
    }

    /**
     * Compute 错卦 (opposite / inverted polarity of every line).
     *
     * @param {string} up
     * @param {string} down
     * @returns {object|null}
     */
    function getCuoGua(up, down) {
        var base = getHexagramByTrigrams(up, down);
        if (!base) return null;
        var flipped = base.lines.map(function (b) { return b ? 0 : 1; });
        var nextDown = resolveTrigramKey(flipped.slice(0, 3));
        var nextUp = resolveTrigramKey(flipped.slice(3, 6));
        return getHexagramByTrigrams(nextUp, nextDown);
    }

    /**
     * Compute 综卦 (upside-down reversal of the 6 lines).
     *
     * @param {string} up
     * @param {string} down
     * @returns {object|null}
     */
    function getZongGua(up, down) {
        var base = getHexagramByTrigrams(up, down);
        if (!base) return null;
        var reversed = base.lines.slice().reverse();
        var nextDown = resolveTrigramKey(reversed.slice(0, 3));
        var nextUp = resolveTrigramKey(reversed.slice(3, 6));
        return getHexagramByTrigrams(nextUp, nextDown);
    }

    /**
     * Compute 互卦 (nuclear hexagram from lines 2-3-4 as lower and 3-4-5 as upper).
     *
     * @param {string} up
     * @param {string} down
     * @returns {object|null}
     */
    function getHuGua(up, down) {
        var base = getHexagramByTrigrams(up, down);
        if (!base) return null;
        var lines = base.lines;
        var nextDown = resolveTrigramKey([lines[1], lines[2], lines[3]]);
        var nextUp = resolveTrigramKey([lines[2], lines[3], lines[4]]);
        return getHexagramByTrigrams(nextUp, nextDown);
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

    function emitInteractEvent(action, widgetId) {
        if (typeof window === 'undefined') return;
        var payload = {
            widget_id: widgetId || 'hexagram-calc',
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

    function createTrigramSelect(id, labelText) {
        var wrap = document.createElement('div');
        var label = document.createElement('label');
        label.className = 'trigram-calc-label';
        label.setAttribute('for', id);
        label.textContent = labelText;

        var select = document.createElement('select');
        select.id = id;
        select.className = 'trigram-calc-select';

        TRIGRAM_ORDER.forEach(function (name) {
            var opt = document.createElement('option');
            opt.value = name;
            opt.textContent = TRIGRAM_LABELS[name];
            if (name === '乾') {
                opt.selected = true;
            }
            select.appendChild(opt);
        });
        select.value = '乾';

        wrap.appendChild(label);
        wrap.appendChild(select);
        return { wrap: wrap, select: select };
    }

    function renderLineDiagram(container, hex) {
        var rows = [];
        for (var lineNum = 6; lineNum >= 1; lineNum -= 1) {
            var bit = hex.lines[lineNum - 1];
            var isYang = bit === 1;
            var isShi = lineNum === hex.shi;
            var isYing = lineNum === hex.ying;

            var row = document.createElement('div');
            row.className = 'trigram-line ' + (isYang ? 'is-yang' : 'is-yin');
            if (isShi) row.classList.add('is-shi');
            if (isYing) row.classList.add('is-ying');
            row.setAttribute('data-line', String(lineNum));

            var labelEl = document.createElement('span');
            labelEl.className = 'trigram-line__name';
            labelEl.textContent = LINE_NAMES[lineNum - 1];

            var barWrap = document.createElement('span');
            barWrap.className = 'trigram-line__bar';
            barWrap.setAttribute('aria-hidden', 'true');
            if (isYang) {
                var solidSeg = document.createElement('span');
                solidSeg.className = 'trigram-line__seg is-solid';
                barWrap.appendChild(solidSeg);
            } else {
                var leftSeg = document.createElement('span');
                leftSeg.className = 'trigram-line__seg is-broken';
                var gapSeg = document.createElement('span');
                gapSeg.className = 'trigram-line__gap';
                var rightSeg = document.createElement('span');
                rightSeg.className = 'trigram-line__seg is-broken';
                barWrap.appendChild(leftSeg);
                barWrap.appendChild(gapSeg);
                barWrap.appendChild(rightSeg);
            }

            var roleEl = document.createElement('span');
            roleEl.className = 'trigram-line__role';
            if (isShi) {
                roleEl.textContent = '世';
                roleEl.classList.add('is-shi');
            } else if (isYing) {
                roleEl.textContent = '应';
                roleEl.classList.add('is-ying');
            } else {
                roleEl.textContent = isYang ? '阳' : '阴';
            }

            row.appendChild(labelEl);
            row.appendChild(barWrap);
            row.appendChild(roleEl);
            rows.push(row);
        }
        container.replaceChildren.apply(container, rows);
    }

    function initHexagramWidget(widget, instanceIdx) {
        if (!widget || widget.getAttribute('data-initialized') === 'true') return;
        var declaredWidget = widget.getAttribute('data-widget');
        if (declaredWidget && declaredWidget !== 'hexagram-calc') return;

        widget.setAttribute('data-initialized', 'true');
        var baseUrl = widget.getAttribute('data-base-url') || '/';

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '⚡ 易经 64 卦快速配对推演器（京房八宫 · 错综互变）';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '选定上卦（外卦 / 悔）与下卦（内卦 / 贞），即可即时查看六爻卦画、京房八宫世应，并一键跳转错卦、综卦与互卦。';

        var gridEl = document.createElement('div');
        gridEl.className = 'trigram-calc-grid';
        var upControl = createTrigramSelect('hexagram-up-select-' + instanceIdx, '上卦（外卦 / 悔）');
        var downControl = createTrigramSelect('hexagram-down-select-' + instanceIdx, '下卦（内卦 / 贞）');
        var upSelect = upControl.select;
        var downSelect = downControl.select;
        upSelect.classList.add('trigram-up-select');
        downSelect.classList.add('trigram-down-select');
        gridEl.appendChild(upControl.wrap);
        gridEl.appendChild(downControl.wrap);

        var resultEl = document.createElement('div');
        resultEl.className = 'trigram-calc-result';
        if (!resultEl.getAttribute('aria-live')) {
            resultEl.setAttribute('aria-live', 'polite');
        }

        var symbolEl = document.createElement('div');
        symbolEl.className = 'trigram-symbol';

        var hexTitleEl = document.createElement('div');
        hexTitleEl.className = 'trigram-title';

        var palaceMetaEl = document.createElement('div');
        palaceMetaEl.className = 'trigram-palace-meta';

        var linesEl = document.createElement('div');
        linesEl.className = 'trigram-lines';
        linesEl.setAttribute('aria-label', '六爻卦象与世应位置图');

        var hexDescEl = document.createElement('div');
        hexDescEl.className = 'trigram-desc';

        var transformsEl = document.createElement('div');
        transformsEl.className = 'trigram-transforms';

        var transformSpecs = [
            { kind: 'cuo', label: '错卦', compute: getCuoGua },
            { kind: 'zong', label: '综卦', compute: getZongGua },
            { kind: 'hu', label: '互卦', compute: getHuGua }
        ];
        var transformButtons = transformSpecs.map(function (spec) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'trigram-transform-btn';
            btn.setAttribute('data-transform-kind', spec.kind);
            btn.addEventListener('click', function () {
                var targetUp = btn.getAttribute('data-target-up');
                var targetDown = btn.getAttribute('data-target-down');
                if (!targetUp || !targetDown) return;
                upSelect.value = targetUp;
                downSelect.value = targetDown;
                update(true);
            });
            transformsEl.appendChild(btn);
            return { spec: spec, btn: btn };
        });

        var actionsEl = document.createElement('div');
        actionsEl.className = 'trigram-calc-actions';

        var detailLink = document.createElement('a');
        detailLink.className = 'trigram-btn trigram-detail-link';
        detailLink.setAttribute('target', '_blank');
        detailLink.setAttribute('rel', 'noopener noreferrer');
        detailLink.setAttribute('data-cta-slot', 'widget-hexagram');
        detailLink.textContent = '查看该卦白话详解与爻辞 →';

        var secondaryLink = document.createElement('a');
        secondaryLink.className = 'trigram-btn trigram-secondary-link';
        secondaryLink.href = 'https://tianjiyao.com/zh/ai-divination';
        secondaryLink.setAttribute('target', '_blank');
        secondaryLink.setAttribute('rel', 'noopener noreferrer');
        secondaryLink.setAttribute('data-cta-slot', 'widget-hexagram');
        secondaryLink.textContent = '针对眼前问题在线起卦 →';

        actionsEl.appendChild(detailLink);
        actionsEl.appendChild(secondaryLink);

        var wikiRow = document.createElement('div');
        wikiRow.className = 'trigram-wiki-links';
        [
            { label: '八卦取象与方位', url: '/yijing/bagua.html' },
            { label: '纳甲装卦与世应', url: '/yijing/najia-system.html' },
            { label: '六十四卦总表', url: '/yijing/hexagrams.html' }
        ].forEach(function (item) {
            var link = document.createElement('a');
            link.className = 'trigram-wiki-link';
            link.href = resolveWikiUrl(item.url, baseUrl);
            link.textContent = item.label;
            wikiRow.appendChild(link);
        });

        resultEl.appendChild(symbolEl);
        resultEl.appendChild(hexTitleEl);
        resultEl.appendChild(palaceMetaEl);
        resultEl.appendChild(linesEl);
        resultEl.appendChild(hexDescEl);
        resultEl.appendChild(transformsEl);
        resultEl.appendChild(actionsEl);
        resultEl.appendChild(wikiRow);

        function update(shouldTrack) {
            var hex = getHexagramByTrigrams(upSelect.value, downSelect.value);
            if (!hex) return;

            symbolEl.textContent = hex.symbol;
            var numStr = hex.num < 10 ? '0' + hex.num : '' + hex.num;
            hexTitleEl.textContent = '第' + numStr + '卦 ' + hex.name + '（' + hex.subtitle + '）';
            palaceMetaEl.textContent =
                hex.palace + '宫 · ' + hex.generation +
                ' · 世在' + LINE_NAMES[hex.shi - 1] +
                ' · 应在' + LINE_NAMES[hex.ying - 1];

            renderLineDiagram(linesEl, hex);
            hexDescEl.textContent = hex.desc;

            transformButtons.forEach(function (entry) {
                var target = entry.spec.compute(hex.up, hex.down);
                if (!target) return;
                entry.btn.setAttribute('data-target-up', target.up);
                entry.btn.setAttribute('data-target-down', target.down);
                entry.btn.textContent = entry.spec.label + '：' + target.name + '（' + target.subtitle + '）';
            });

            var locale = widget.getAttribute('data-detail-locale') === 'zh-TW' ? 'zh-TW' : 'zh';
            detailLink.href = 'https://tianjiyao.com/' + locale + '/64-gua/' + hex.slug;
            decorateWidgetLinks(widget);

            if (shouldTrack) {
                emitInteractEvent(hex.key);
            }
        }

        upSelect.addEventListener('change', function () { update(true); });
        downSelect.addEventListener('change', function () { update(true); });

        widget.replaceChildren(titleEl, descEl, gridEl, resultEl);
        update(false);
    }

    function initHexagramWidgets() {
        if (typeof document === 'undefined') return;
        var seen = [];
        var instanceCount = 0;
        var candidates = document.querySelectorAll('[data-widget="hexagram-calc"], .trigram-calc-widget');
        for (var i = 0; i < candidates.length; i += 1) {
            var el = candidates[i];
            if (seen.indexOf(el) !== -1) continue;
            var declaredWidget = el.getAttribute('data-widget');
            if (declaredWidget && declaredWidget !== 'hexagram-calc') continue;
            seen.push(el);
            instanceCount += 1;
            initHexagramWidget(el, instanceCount);
        }
    }

    // ------------------------------------------------------------------------
    // Jingfang NaJia Assembly & Six-Line Chart Builder (六爻纳甲装卦)
    // ------------------------------------------------------------------------

    var NAJIA_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    var NAJIA_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    var NAJIA_ZODIACS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
    var NAJIA_ELEMENTS = ['木', '火', '土', '金', '水'];

    var PALACE_ELEMENTS = {
        '乾': '金',
        '兑': '金',
        '离': '火',
        '震': '木',
        '巽': '木',
        '坎': '水',
        '艮': '土',
        '坤': '土'
    };

    var BRANCH_ELEMENTS = {
        '子': '水',
        '丑': '土',
        '寅': '木',
        '卯': '木',
        '辰': '土',
        '巳': '火',
        '午': '火',
        '未': '土',
        '申': '金',
        '酉': '金',
        '戌': '土',
        '亥': '水'
    };

    var NAJIA_RULES = {
        '乾': { innerStem: '甲', outerStem: '壬', innerBranches: ['子', '寅', '辰'], outerBranches: ['午', '申', '戌'] },
        '坤': { innerStem: '乙', outerStem: '癸', innerBranches: ['未', '巳', '卯'], outerBranches: ['丑', '亥', '酉'] },
        '震': { innerStem: '庚', outerStem: '庚', innerBranches: ['子', '寅', '辰'], outerBranches: ['午', '申', '戌'] },
        '巽': { innerStem: '辛', outerStem: '辛', innerBranches: ['丑', '亥', '酉'], outerBranches: ['未', '巳', '卯'] },
        '坎': { innerStem: '戊', outerStem: '戊', innerBranches: ['寅', '辰', '午'], outerBranches: ['申', '戌', '子'] },
        '离': { innerStem: '己', outerStem: '己', innerBranches: ['卯', '丑', '亥'], outerBranches: ['酉', '未', '巳'] },
        '艮': { innerStem: '丙', outerStem: '丙', innerBranches: ['辰', '午', '申'], outerBranches: ['戌', '子', '寅'] },
        '兑': { innerStem: '丁', outerStem: '丁', innerBranches: ['巳', '卯', '丑'], outerBranches: ['亥', '酉', '未'] }
    };

    var RELATIVE_ORDER = ['父母', '兄弟', '子孙', '妻财', '官鬼'];
    var RELATIVE_BY_DIFF = ['兄弟', '子孙', '妻财', '官鬼', '父母'];

    var SIX_BEASTS = ['青龙', '朱雀', '勾陈', '腾蛇', '白虎', '玄武'];
    var DAY_STEM_BEAST_START = {
        '甲': 0, '乙': 0,
        '丙': 1, '丁': 1,
        '戊': 2,
        '己': 3,
        '庚': 4, '辛': 4,
        '壬': 5, '癸': 5
    };

    var XUN_SHOU_NAMES = ['甲子旬', '甲戌旬', '甲申旬', '甲午旬', '甲辰旬', '甲寅旬'];

    function resolveSixRelative(palaceElement, lineElement) {
        var palaceIdx = NAJIA_ELEMENTS.indexOf(palaceElement);
        var lineIdx = NAJIA_ELEMENTS.indexOf(lineElement);
        if (palaceIdx === -1 || lineIdx === -1) return null;
        var diff = (lineIdx - palaceIdx + 5) % 5;
        return RELATIVE_BY_DIFF[diff];
    }

    function resolveXunKong(dayStem, dayBranch) {
        var sIdx = typeof dayStem === 'string' ? NAJIA_STEMS.indexOf(dayStem.trim()) : -1;
        var bIdx = typeof dayBranch === 'string' ? NAJIA_BRANCHES.indexOf(dayBranch.trim()) : -1;
        if (sIdx === -1 || bIdx === -1) {
            return { ok: false, error: '请选择有效的日干（甲至癸）与日支（子至亥）' };
        }
        if ((sIdx % 2) !== (bIdx % 2)) {
            return {
                ok: false,
                error: '日干「' + NAJIA_STEMS[sIdx] + '」与日支「' + NAJIA_BRANCHES[bIdx] + '」阴阳不配（阳干仅配阳支，阴干仅配阴支），无法组成六十甲子日柱'
            };
        }
        var jiaziIdx = ((6 * sIdx - 5 * bIdx) % 60 + 60) % 60;
        var xunIdx = Math.floor(jiaziIdx / 10);
        var startBranchIdx = ((bIdx - sIdx) % 12 + 12) % 12;
        var voidA = NAJIA_BRANCHES[(startBranchIdx + 10) % 12];
        var voidB = NAJIA_BRANCHES[(startBranchIdx + 11) % 12];
        return {
            ok: true,
            dayStem: NAJIA_STEMS[sIdx],
            dayBranch: NAJIA_BRANCHES[bIdx],
            dayPillar: NAJIA_STEMS[sIdx] + NAJIA_BRANCHES[bIdx],
            xunShou: XUN_SHOU_NAMES[xunIdx],
            voidBranches: [voidA, voidB],
            voidText: voidA + voidB
        };
    }

    /**
     * Build complete Jingfang NaJia six-line assembly (bottom-to-top lines 1..6 plus display order).
     *
     * @param {string} up
     * @param {string} down
     * @param {string} dayStem
     * @param {string} dayBranch
     * @returns {object}
     */
    function buildNajiaChart(up, down, dayStem, dayBranch) {
        var hex = getHexagramByTrigrams(up, down);
        if (!hex) {
            return { ok: false, error: '请选择有效的上卦与下卦（乾、坤、震、巽、坎、离、艮、兑）' };
        }

        var xun = resolveXunKong(dayStem, dayBranch);
        if (!xun.ok) {
            return { ok: false, error: xun.error };
        }

        var downRule = NAJIA_RULES[hex.down];
        var upRule = NAJIA_RULES[hex.up];
        var palaceElement = PALACE_ELEMENTS[hex.palace];
        var beastStart = DAY_STEM_BEAST_START[xun.dayStem];

        var lines = [];
        var presentRelatives = {};

        for (var idx = 0; idx < 6; idx += 1) {
            var lineNum = idx + 1;
            var isInner = idx < 3;
            var stem = isInner ? downRule.innerStem : upRule.outerStem;
            var branch = isInner ? downRule.innerBranches[idx] : upRule.outerBranches[idx - 3];
            var lineElement = BRANCH_ELEMENTS[branch];
            var relative = resolveSixRelative(palaceElement, lineElement);
            var beast = SIX_BEASTS[(beastStart + idx) % 6];
            var isShi = lineNum === hex.shi;
            var isYing = lineNum === hex.ying;
            var isVoid = xun.voidBranches.indexOf(branch) !== -1;

            presentRelatives[relative] = true;

            lines.push({
                lineNumber: lineNum,
                lineName: LINE_NAMES[idx],
                position: isInner ? '内卦' : '外卦',
                trigram: isInner ? hex.down : hex.up,
                bit: hex.lines[idx],
                polarity: hex.lines[idx] === 1 ? '阳' : '阴',
                stem: stem,
                branch: branch,
                ganzhi: stem + branch,
                element: lineElement,
                relative: relative,
                beast: beast,
                isShi: isShi,
                isYing: isYing,
                marker: isShi ? '世' : (isYing ? '应' : ''),
                isVoid: isVoid
            });
        }

        var missingRelatives = RELATIVE_ORDER.filter(function (rel) {
            return !presentRelatives[rel];
        });

        return {
            ok: true,
            hexagram: hex,
            palace: hex.palace,
            palaceElement: palaceElement,
            generation: hex.generation,
            shi: hex.shi,
            ying: hex.ying,
            dayStem: xun.dayStem,
            dayBranch: xun.dayBranch,
            dayPillar: xun.dayPillar,
            xunShou: xun.xunShou,
            voidBranches: xun.voidBranches,
            voidText: xun.voidText,
            lines: lines,
            displayLines: lines.slice().reverse(),
            missingRelatives: missingRelatives,
            error: null
        };
    }

    function createNajiaSelect(id, labelText, options, defaultValue, dataAttr) {
        var wrap = document.createElement('div');
        wrap.className = 'yijing-najia__field';

        var label = document.createElement('label');
        label.className = 'trigram-calc-label';
        label.setAttribute('for', id);
        label.textContent = labelText;

        var select = document.createElement('select');
        select.id = id;
        select.className = 'trigram-calc-select yijing-najia__select';
        if (dataAttr) {
            select.setAttribute(dataAttr, '1');
        }

        options.forEach(function (optMeta) {
            var opt = document.createElement('option');
            opt.value = optMeta.value;
            opt.textContent = optMeta.label;
            if (optMeta.value === defaultValue) {
                opt.selected = true;
            }
            select.appendChild(opt);
        });
        select.value = defaultValue;

        wrap.appendChild(label);
        wrap.appendChild(select);
        return { wrap: wrap, select: select };
    }

    function createLineSymbolBar(bit) {
        var barWrap = document.createElement('span');
        barWrap.className = 'trigram-line__bar yijing-najia__bar';
        barWrap.setAttribute('aria-hidden', 'true');
        if (bit === 1) {
            var solidSeg = document.createElement('span');
            solidSeg.className = 'trigram-line__seg is-solid';
            barWrap.appendChild(solidSeg);
        } else {
            var leftSeg = document.createElement('span');
            leftSeg.className = 'trigram-line__seg is-broken';
            var gapSeg = document.createElement('span');
            gapSeg.className = 'trigram-line__gap';
            var rightSeg = document.createElement('span');
            rightSeg.className = 'trigram-line__seg is-broken';
            barWrap.appendChild(leftSeg);
            barWrap.appendChild(gapSeg);
            barWrap.appendChild(rightSeg);
        }
        return barWrap;
    }

    function formatStemOptionLabel(stem, idx) {
        var pol = idx % 2 === 0 ? '阳' : '阴';
        return stem + '（' + pol + NAJIA_ELEMENTS[Math.floor(idx / 2)] + '）';
    }

    function formatBranchOptionLabel(branch, idx) {
        var pol = idx % 2 === 0 ? '阳' : '阴';
        return branch + '（' + NAJIA_ZODIACS[idx] + ' · ' + pol + BRANCH_ELEMENTS[branch] + '）';
    }

    function buildNajiaLinks(baseUrl, hexSlug) {
        var fragNodes = [];

        var actionsEl = document.createElement('div');
        actionsEl.className = 'trigram-calc-actions';

        if (hexSlug) {
            var detailLink = document.createElement('a');
            detailLink.className = 'trigram-btn trigram-detail-link yijing-najia__cta';
            detailLink.href = 'https://tianjiyao.com/zh/64-gua/' + hexSlug;
            detailLink.setAttribute('target', '_blank');
            detailLink.setAttribute('rel', 'noopener noreferrer');
            detailLink.setAttribute('data-cta-slot', 'widget-najia');
            detailLink.textContent = '查看该卦白话详解与爻辞 →';
            actionsEl.appendChild(detailLink);
        }

        var castLink = document.createElement('a');
        castLink.className = 'trigram-btn trigram-secondary-link yijing-najia__cta';
        castLink.href = 'https://tianjiyao.com/zh/ai-divination';
        castLink.setAttribute('target', '_blank');
        castLink.setAttribute('rel', 'noopener noreferrer');
        castLink.setAttribute('data-cta-slot', 'widget-najia');
        castLink.textContent = '前往主站六爻在线起卦 →';
        actionsEl.appendChild(castLink);

        var wikiRow = document.createElement('div');
        wikiRow.className = 'trigram-wiki-links';
        [
            { label: '纳甲装卦与世应', url: '/yijing/najia-system.html' },
            { label: '京房八宫六十四卦', url: '/yijing/eight-palaces-overview.html' },
            { label: '六爻入门速查', url: '/yijing/liuyao.html' }
        ].forEach(function (item) {
            var link = document.createElement('a');
            link.className = 'trigram-wiki-link yijing-najia__wiki-link';
            link.href = resolveWikiUrl(item.url, baseUrl);
            link.textContent = item.label;
            wikiRow.appendChild(link);
        });

        fragNodes.push(actionsEl, wikiRow);
        return fragNodes;
    }

    var najiaWidgetSeq = 0;

    function initNajiaWidget(widget) {
        if (!widget || widget.getAttribute('data-initialized') === 'true') return;
        widget.setAttribute('data-initialized', 'true');
        najiaWidgetSeq += 1;

        var uid = 'yijing-najia-' + najiaWidgetSeq;
        var baseUrl = widget.getAttribute('data-base-url') || '/';

        var titleEl = document.createElement('div');
        titleEl.className = 'trigram-calc-widget__title';
        titleEl.textContent = '📜 六爻纳甲装卦全盘推演器（干支五行 · 六亲 · 六兽 · 世应 · 旬空）';

        var descEl = document.createElement('p');
        descEl.className = 'trigram-calc-widget__desc';
        descEl.textContent = '选定上卦（外卦）、下卦（内卦）与摇卦日干支，自动排出京房八宫五行、各爻纳甲干支、六亲、六兽、世应与旬空状态。';

        var trigramOptions = TRIGRAM_ORDER.map(function (name) {
            return { value: name, label: TRIGRAM_LABELS[name] };
        });
        var stemOptions = NAJIA_STEMS.map(function (stem, idx) {
            return { value: stem, label: formatStemOptionLabel(stem, idx) };
        });
        var branchOptions = NAJIA_BRANCHES.map(function (branch, idx) {
            return { value: branch, label: formatBranchOptionLabel(branch, idx) };
        });

        var upCtrl = createNajiaSelect(uid + '-up', '上卦（外卦）', trigramOptions, '乾', 'data-najia-up');
        var downCtrl = createNajiaSelect(uid + '-down', '下卦（内卦）', trigramOptions, '乾', 'data-najia-down');
        var stemCtrl = createNajiaSelect(uid + '-stem', '摇卦日干（起六兽 / 旬空）', stemOptions, '甲', 'data-najia-stem');
        var branchCtrl = createNajiaSelect(uid + '-branch', '摇卦日支（定旬空）', branchOptions, '子', 'data-najia-branch');

        var controlsEl = document.createElement('div');
        controlsEl.className = 'yijing-najia__controls';
        controlsEl.appendChild(upCtrl.wrap);
        controlsEl.appendChild(downCtrl.wrap);
        controlsEl.appendChild(stemCtrl.wrap);
        controlsEl.appendChild(branchCtrl.wrap);

        var resultEl = document.createElement('div');
        resultEl.className = 'yijing-najia__result trigram-calc-result';
        resultEl.setAttribute('aria-live', 'polite');

        function renderChart(chart) {
            var nodes = [];

            if (!chart || !chart.ok) {
                var errBox = document.createElement('div');
                errBox.className = 'yijing-najia__error';
                errBox.setAttribute('role', 'alert');
                errBox.textContent = (chart && chart.error) ? chart.error : '装卦参数有误，请检查上下卦与日柱干支。';
                nodes.push(errBox);

                var errHint = document.createElement('p');
                errHint.className = 'yijing-najia__error-hint';
                errHint.textContent = '提示：阳干（甲丙戊庚壬）仅能配阳支（子寅辰午申戌），阴干（乙丁己辛癸）仅能配阴支（丑卯巳未酉亥）。';
                nodes.push(errHint);

                var linkPair = buildNajiaLinks(baseUrl, null);
                nodes.push(linkPair[0], linkPair[1]);

                resultEl.replaceChildren.apply(resultEl, nodes);
                decorateWidgetLinks(widget);
                return;
            }

            var hex = chart.hexagram;
            var headerEl = document.createElement('div');
            headerEl.className = 'yijing-najia__header';

            var symbolEl = document.createElement('div');
            symbolEl.className = 'trigram-symbol yijing-najia__symbol';
            symbolEl.textContent = hex.symbol;

            var numStr = hex.num < 10 ? '0' + hex.num : '' + hex.num;
            var hexTitleEl = document.createElement('div');
            hexTitleEl.className = 'trigram-title yijing-najia__title';
            hexTitleEl.textContent = '第' + numStr + '卦 ' + hex.name + '（' + hex.subtitle + '）';

            var metaRow = document.createElement('div');
            metaRow.className = 'yijing-najia__meta-row';

            var palacePill = document.createElement('span');
            palacePill.className = 'yijing-najia__meta-chip';
            palacePill.textContent = chart.palace + '宫（' + chart.palaceElement + '）· ' + chart.generation;

            var shiYingPill = document.createElement('span');
            shiYingPill.className = 'yijing-najia__meta-chip';
            shiYingPill.textContent = '世在' + LINE_NAMES[chart.shi - 1] + ' · 应在' + LINE_NAMES[chart.ying - 1];

            var xunPill = document.createElement('span');
            xunPill.className = 'yijing-najia__meta-chip is-void-summary';
            xunPill.textContent = chart.dayPillar + '日 · ' + chart.xunShou + ' · 旬空：' + chart.voidText;

            metaRow.appendChild(palacePill);
            metaRow.appendChild(shiYingPill);
            metaRow.appendChild(xunPill);

            headerEl.appendChild(symbolEl);
            headerEl.appendChild(hexTitleEl);
            headerEl.appendChild(metaRow);
            nodes.push(headerEl);

            var captionId = uid + '-table-caption';
            var tableWrap = document.createElement('div');
            tableWrap.className = 'yijing-najia__table-wrap';
            tableWrap.setAttribute('tabindex', '0');
            tableWrap.setAttribute('role', 'region');
            tableWrap.setAttribute('aria-labelledby', captionId);

            var table = document.createElement('table');
            table.className = 'yijing-najia__table';

            var caption = document.createElement('caption');
            caption.id = captionId;
            caption.className = 'yijing-najia__caption';
            caption.textContent = hex.name + '六爻纳甲全盘（自上爻至初爻，六亲以' + chart.palace + '宫' + chart.palaceElement + '为我）';
            table.appendChild(caption);

            var thead = document.createElement('thead');
            var headRow = document.createElement('tr');
            ['爻位', '六兽', '六亲', '纳甲干支', '爻象 / 世应', '旬空'].forEach(function (colText) {
                var th = document.createElement('th');
                th.setAttribute('scope', 'col');
                th.textContent = colText;
                headRow.appendChild(th);
            });
            thead.appendChild(headRow);
            table.appendChild(thead);

            var tbody = document.createElement('tbody');
            chart.displayLines.forEach(function (line) {
                var tr = document.createElement('tr');
                tr.className = 'yijing-najia__row ' + (line.bit === 1 ? 'is-yang' : 'is-yin');
                if (line.isShi) tr.classList.add('is-shi');
                if (line.isYing) tr.classList.add('is-ying');
                if (line.isVoid) tr.classList.add('is-void');
                tr.setAttribute('data-najia-line', String(line.lineNumber));

                var posCell = document.createElement('th');
                posCell.setAttribute('scope', 'row');
                posCell.className = 'yijing-najia__cell-pos';
                posCell.textContent = line.lineName;
                tr.appendChild(posCell);

                var beastCell = document.createElement('td');
                beastCell.className = 'yijing-najia__cell-beast';
                beastCell.textContent = line.beast;
                tr.appendChild(beastCell);

                var relCell = document.createElement('td');
                relCell.className = 'yijing-najia__cell-relative';
                relCell.textContent = line.relative;
                tr.appendChild(relCell);

                var gzCell = document.createElement('td');
                gzCell.className = 'yijing-najia__cell-ganzhi';
                gzCell.textContent = line.ganzhi + '（' + line.element + '）';
                tr.appendChild(gzCell);

                var shapeCell = document.createElement('td');
                shapeCell.className = 'yijing-najia__cell-shape';
                var shapeWrap = document.createElement('div');
                shapeWrap.className = 'yijing-najia__shape-wrap';
                shapeWrap.appendChild(createLineSymbolBar(line.bit));
                if (line.isShi || line.isYing) {
                    var markerBadge = document.createElement('span');
                    markerBadge.className = 'yijing-najia__badge ' + (line.isShi ? 'yijing-najia__badge--shi' : 'yijing-najia__badge--ying');
                    markerBadge.textContent = line.marker;
                    shapeWrap.appendChild(markerBadge);
                } else {
                    var polText = document.createElement('span');
                    polText.className = 'yijing-najia__pol-label';
                    polText.textContent = line.polarity;
                    shapeWrap.appendChild(polText);
                }
                shapeCell.appendChild(shapeWrap);
                tr.appendChild(shapeCell);

                var voidCell = document.createElement('td');
                voidCell.className = 'yijing-najia__cell-void';
                if (line.isVoid) {
                    var voidBadge = document.createElement('span');
                    voidBadge.className = 'yijing-najia__badge yijing-najia__badge--void';
                    voidBadge.textContent = '旬空';
                    voidCell.appendChild(voidBadge);
                } else {
                    voidCell.textContent = '—';
                }
                tr.appendChild(voidCell);

                tbody.appendChild(tr);
            });
            table.appendChild(tbody);
            tableWrap.appendChild(table);
            nodes.push(tableWrap);

            var noteEl = document.createElement('div');
            noteEl.className = 'yijing-najia__note';
            noteEl.setAttribute('role', 'note');
            if (chart.missingRelatives.length > 0) {
                noteEl.textContent = '伏神提示：本卦未现「' + chart.missingRelatives.join('、') + '」，实占若以此六亲为用神，须从「' + chart.palace + '宫」首卦同爻位寻伏神。';
            } else {
                noteEl.textContent = '六亲分布提示：父母、兄弟、子孙、妻财、官鬼五类六亲在本卦皆有显现，可直接依用神旺衰与月日生克取断。';
            }
            nodes.push(noteEl);

            var linkPairOk = buildNajiaLinks(baseUrl, hex.slug);
            nodes.push(linkPairOk[0], linkPairOk[1]);

            resultEl.replaceChildren.apply(resultEl, nodes);
            decorateWidgetLinks(widget);
        }

        function update(shouldTrack) {
            var chart = buildNajiaChart(
                upCtrl.select.value,
                downCtrl.select.value,
                stemCtrl.select.value,
                branchCtrl.select.value
            );
            renderChart(chart);
            if (shouldTrack) {
                var action = chart.ok
                    ? (chart.hexagram.key + ':' + chart.dayPillar)
                    : ('invalid:' + stemCtrl.select.value + branchCtrl.select.value);
                emitInteractEvent(action, 'yijing-najia');
            }
        }

        upCtrl.select.addEventListener('change', function () { update(true); });
        downCtrl.select.addEventListener('change', function () { update(true); });
        stemCtrl.select.addEventListener('change', function () { update(true); });
        branchCtrl.select.addEventListener('change', function () { update(true); });

        widget.replaceChildren(titleEl, descEl, controlsEl, resultEl);
        update(false);
    }

    function initNajiaWidgets() {
        if (typeof document === 'undefined') return;
        var candidates = document.querySelectorAll('[data-widget="yijing-najia"]');
        for (var i = 0; i < candidates.length; i += 1) {
            initNajiaWidget(candidates[i]);
        }
    }

    function initAllHexagramWidgets() {
        initHexagramWidgets();
        initNajiaWidgets();
    }

    var publicApi = {
        HEXAGRAM_DATA: HEXAGRAM_DATA,
        TRIGRAM_BITS: TRIGRAM_BITS,
        getHexagramByTrigrams: getHexagramByTrigrams,
        getCuoGua: getCuoGua,
        getZongGua: getZongGua,
        getHuGua: getHuGua,
        buildNajiaChart: buildNajiaChart,
        initHexagramWidgets: initHexagramWidgets,
        initNajiaWidgets: initNajiaWidgets
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = publicApi;
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoHexagrams = publicApi;
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initAllHexagramWidgets);
        } else {
            initAllHexagramWidgets();
        }
    }
})();
