(function () {
    'use strict';
    var panel = document.getElementById('bagua-compare');
    var toggle = document.getElementById(panel ? 'bagua-script' : 'gua-script');
    if (!toggle) return;
    var traditional = false;

    // 仅用于八卦图文章和速查表。卦名中的咸、古文中的征和凶保留本字。
    var script = {
        兑: '兌', 离: '離', 东: '東', 后: '後', 点: '點', 对: '對', 属: '屬', 图: '圖', 两: '兩', 张: '張',
        辞: '辭', 宫: '宮', 为: '為', 贞: '貞', 马: '馬', 讼: '訟', 终: '終', 师: '師', 无: '無', 风: '風',
        云: '雲', 泽: '澤', 来: '來', 于: '於', 谦: '謙', 随: '隨', 蛊: '蠱', 临: '臨', 观: '觀', 荐: '薦',
        颙: '顒', 狱: '獄', 贲: '賁', 剥: '剝', 复: '復', 颐: '頤', 实: '實', 过: '過', 栋: '棟', 桡: '橈',
        习: '習', 维: '維', 恒: '恆', 壮: '壯', 晋: '晉', 锡: '錫', 昼: '晝', 艰: '艱', 损: '損', 扬: '揚',
        号: '號', 厉: '厲', 庙: '廟', 见: '見', 丧: '喪', 哑: '啞', 获: '獲', 渐: '漸', 归: '歸', 丰: '豐',
        忧: '憂', 涣: '渙', 节: '節', 鱼: '魚', 济: '濟', 乱: '亂', 与: '與', 变: '變',
        诀: '訣', 连: '連', 断: '斷', 虚: '虛', 满: '滿', 换: '換', 载: '載', 关: '關', 闭: '閉',
        双: '雙', 长: '長', 还: '還', 组: '組', 线: '線', 问: '問', 体: '體',
        结: '結', 时: '時', 转: '轉', 开: '開', 论: '論', 这: '這', 间: '間', 记: '記',
        简: '簡', 门: '門', 钟: '鐘', 机: '機', 编: '編', 辑: '輯', 么: '麼', 别: '別', 种: '種', 现: '現',
        区: '區', 讲: '講', 阴: '陰', 阳: '陽', 罗: '羅', 盘: '盤', 应: '應', 数: '數', 员: '員', 万: '萬',
        类: '類', 书: '書', 伦: '倫', 经: '經', 个: '個', 叠: '疊', 称: '稱', 内: '內', 画: '畫', 页: '頁',
        顶: '頂', 选: '選', 话: '話', 详: '詳', 统: '統', 从: '從', 当: '當', 题: '題', 总: '總', 览: '覽',
        传: '傳', 说: '說', 牺: '犧', 则: '則', 鸟: '鳥', 兽: '獸', 诸: '諸', 远: '遠', 产: '產', 认: '認',
        识: '識', 础: '礎', 规: '規', 创: '創', 动: '動', 刚: '剛', 顺: '順', 学: '學', 进: '進', 莱: '萊',
        纪: '紀', 发: '發', 际: '際', 将: '將', 并: '並', 写: '寫', 单: '單', 纯: '純', 贡: '貢', 献: '獻',
        扩: '擴', 会: '會', 联: '聯', 气: '氣', 紧: '緊', 确: '確', 义: '義', 较: '較', 据: '據', 齐: '齊',
        阐: '闡', 导: '導', 践: '踐', 国: '國', 状: '狀', 态: '態', 极: '極', 细: '細', 着: '著', 强: '強',
        调: '調', 质: '質', 头: '頭', 积: '積', 险: '險', 丽: '麗', 静: '靜', 稳: '穩', 悦: '悅', 谈: '談',
        亲: '親', 领: '領', 圆: '圓', 驳: '駁', 势: '勢', 谨: '謹', 逊: '遜', 啬: '嗇', 舆: '輿', 众: '眾',
        惧: '懼', 惊: '驚', 奋: '奮', 冲: '衝', 龙: '龍', 黄: '黃', 涂: '塗', 决: '決', 苍: '蒼', 苇: '葦',
        鸣: '鳴', 颡: '顙', 胆: '膽', 渗: '滲', 绳: '繩', 广: '廣', 润: '潤', 盗: '盜', 贼: '賊', 肾: '腎',
        敛: '斂', 适: '適', 沟: '溝', 渎: '瀆', 隐: '隱', 矫: '矯', 轮: '輪', 继: '繼', 热: '熱', 赖: '賴',
        电: '電', 鳖: '鱉', 龟: '龜', 卫: '衛', 执: '執', 径: '徑', 阙: '闕', 阍: '閽', 坚: '堅', 轻: '輕',
        毁: '毀', 卤: '滷', 帮: '幫', 谐: '諧', 处: '處', 够: '夠', 业: '業', 挥: '揮', 约: '約', 碍: '礙',
        难: '難', 环: '環', 荡: '蕩', 响: '響', 价: '價', 筑: '築', 择: '擇', 划: '劃', 职: '職', 项: '項',
        医: '醫', 养: '養', 疗: '療', 趋: '趨', 滞: '滯', 层: '層', 条: '條', 达: '達', 忆: '憶', 运: '運',
        贵: '貴', 议: '議', 级: '級', 阶: '階', 诵: '誦', 语: '語', 华: '華', 宝: '寶', 仅: '僅', 们: '們',
        灵: '靈', 读: '讀', 参: '參', 资: '資', 况: '況', 验: '驗', 诚: '誠', 装: '裝', 专: '專', 计: '計',
        术: '術', 准: '準', 台: '臺', 阅: '閱', 笃: '篤', 亏: '虧', 寻: '尋', 举: '舉', 启: '啟', 饮: '飲',
        乐: '樂', 争: '爭', 异: '異', 军: '軍', 严: '嚴', 宁: '寧', 礼: '禮', 韬: '韜', 狭: '狹', 恶: '惡',
        旧: '舊', 拨: '撥', 澜: '瀾', 罚: '罰', 饰: '飾', 缀: '綴', 范: '範', 负: '負', 畅: '暢', 锋: '鋒',
        祸: '禍', 声: '聲', 骄: '驕', 显: '顯', 迹: '跡', 违: '違', 补: '補', 宽: '寬', 减: '減', 迁: '遷',
        扑: '撲', 备: '備', 荟: '薈', 汇: '匯', 穷: '窮', 贤: '賢', 辅: '輔', 潜: '潛', 阂: '閡', 怀: '懷',
        游: '遊', 错: '錯', 综: '綜', 键: '鍵', 该: '該', 针: '針', 纳: '納', 鸡: '雞', 猪: '豬', 孙: '孫',
        财: '財', 陈: '陳', 腾: '騰', 请: '請', 摇: '搖', 误: '誤', 检: '檢', 须: '須', 预: '預', 责: '責',
        边: '邊', 压: '壓', 视: '視', 绝: '絕', 构: '構', 诊: '診', 药: '藥', 评: '評', 优: '優', 订: '訂'
    };
    function local(text) {
        if (!traditional) return text;
        var words = text.replace(/象征/g, '象徵').replace(/特征/g, '特徵')
            .replace(/关系/g, '關係').replace(/联系/g, '聯繫');
        return Array.from(words).map(function (s) { return script[s] || s; }).join('');
    }

    // 保留来源参数和当前选中的卦。
    function updateLinks() {
        var locale = traditional ? 'zh-TW' : 'zh';
        var widget = document.querySelector('[data-widget="hexagram-calc"]');
        if (widget) {
            widget.setAttribute('data-detail-locale', locale);
            var detail = widget.querySelector('.trigram-detail-link');
            if (detail) detail.textContent = traditional ? '查看該卦白話詳解與爻辭 →' : '查看该卦白话详解与爻辞 →';
        }
        document.querySelectorAll('.wiki-prose a[href*="tianjiyao.com/zh"][href*="/64-gua"]').forEach(function (link) {
            if (link === toggle) return;
            var url = new URL(link.href);
            url.pathname = url.pathname.replace(/^\/zh(?:-TW)?\/64-gua/, '/' + locale + '/64-gua');
            link.href = url.href;
        });
    }

    if (!panel) {
        var table = document.getElementById('hexagram-table');
        if (!table) return;
        var help = document.getElementById('gua-help');
        var walker = document.createTreeWalker(table, NodeFilter.SHOW_TEXT);
        var entries = [];
        while (walker.nextNode()) {
            var node = walker.currentNode;
            if (node.data.trim()) entries.push({ node: node, text: node.data });
        }
        toggle.addEventListener('click', function (event) {
            event.preventDefault();
            traditional = !traditional;
            toggle.textContent = traditional ? '改用简体读卦' : '用繁體讀卦';
            toggle.lang = traditional ? 'zh-CN' : 'zh-TW';
            table.lang = traditional ? 'zh-TW' : 'zh-CN';
            help.lang = table.lang;
            help.textContent = local('点卦名查看卦辞、爻辞与变卦。');
            entries.forEach(function (entry) { entry.node.data = local(entry.text); });
            updateLinks();
        });
        return;
    }

    // 上南下北，同一卦在两种方位图之间保持选中。
    var directions = ['东南', '南', '西南', '东', '', '西', '东北', '北', '西北'];
    var layouts = { early: '兑乾巽离 坎震坤艮', late: '巽离坤震 兑艮坎乾' };
    var symbols = '☰☱☲☳☴☵☶☷';
    var names = '乾兑离震巽坎艮坤';
    var elements = '金金火木木水土土';
    var order = 'early';
    var current = '坎';
    var northUp = false;
    var features = '天泽火雷风水山地';
    var verses = ['乾三连', '兑上缺', '离中虚', '震仰盂', '巽下断', '坎中满', '艮覆碗', '坤六断'];
    var board = panel.querySelector('.bagua-board');
    var buttons = panel.querySelectorAll('[data-order]');
    var viewer = document.getElementById('bagua-viewer');
    var figures = document.getElementById('bagua-directions');
    var paper = document.getElementById('bagua-paper');
    var orientation = document.getElementById('bagua-orientation');
    var expand = document.getElementById('bagua-expand');
    // 只记录操作种类，不传所选卦象或输入。
    function countAction(action) {
        if (location.origin !== 'https://wiki.tianjiyao.com' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
        try {
            if (typeof window.gtag === 'function') window.gtag('event', action);
        } catch (_) { /* 统计不可用时继续查看和保存。 */ }
    }
    function position(i) { return northUp ? 8 - i : i; }
    function titleFor(which) { return local(which === 'early' ? '先天八卦' : '后天八卦'); }
    function heading() { return local(northUp ? '上北下南、左西右东' : '上南下北、左东右西'); }
    var cells = directions.map(function (direction, i) {
        var cell = document.createElement(i === 4 ? 'span' : 'button');
        if (direction) {
            cell.type = 'button';
            cell.addEventListener('click', function () {
                current = layouts[order][position(i)];
                renderBoard();
            });
        }
        board.appendChild(cell);
        return cell;
    });
    function renderBoard() {
        panel.lang = traditional ? 'zh-TW' : 'zh-CN';
        toggle.textContent = traditional ? '简体' : '繁體';
        toggle.lang = traditional ? 'zh-CN' : 'zh-TW';
        buttons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(order === button.dataset.order));
            button.textContent = local(button.dataset.order === 'early' ? '先天八卦' : '后天八卦');
        });
        cells.forEach(function (cell, i) {
            if (i === 4) {
                cell.textContent = heading().replace('、', '\n');
                return;
            }
            var gua = layouts[order][position(i)];
            var dir = local(directions[position(i)]);
            cell.setAttribute('aria-pressed', String(gua === current));
            cell.setAttribute('aria-label', dir + ' ' + local(gua) + '卦');
            var title = document.createElement('strong');
            title.textContent = symbols[names.indexOf(gua)] + ' ' + local(gua);
            cell.replaceChildren(dir, title);
        });
        var early = directions[layouts.early.indexOf(current)];
        var late = directions[layouts.late.indexOf(current)];
        var index = names.indexOf(current);
        panel.querySelector('.bagua-reading').textContent =
            local(current + '卦 · ' + features[index] + ' · 五行属' + elements[index] + ' · ' + verses[index] + '\n先天在' + early + '，后天在' + late);
    }
    // 画面、下载和打印都按同一套卦序绘制，旋转方位时文字和爻线仍朝上。
    function chart(which, size) {
        var canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        var ctx = canvas.getContext('2d');
        ctx.scale(size / 720, size / 720);
        ctx.textAlign = 'center';
        function rect(x, y, width, height, color) {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, width, height);
        }
        function label(value, x, y, px, color) {
            ctx.fillStyle = color || '#553327';
            ctx.font = 'bold ' + px + 'px "PingFang TC", "Microsoft JhengHei", sans-serif';
            ctx.fillText(local(value), x, y);
        }
        rect(0, 0, 720, 720, '#fbf4e6');
        rect(12, 12, 696, 696, '#c69a6b');
        rect(14, 14, 692, 692, '#fbf4e6');
        directions.forEach(function (_, i) {
            var x = 140 + (i % 3) * 220;
            var y = 140 + Math.floor(i / 3) * 220;
            rect(x - 101, y - 101, 202, 202, i === 4 ? '#efdcc1' : '#fffdf8');
            if (i === 4) {
                label(titleFor(which), x, y - 15, 40, '#923e30');
                label(heading().slice(0, 4), x, y + 27, 27);
                label(heading().slice(5), x, y + 62, 27);
                return;
            }
            var gua = layouts[which][position(i)];
            var index = names.indexOf(gua);
            label(directions[position(i)], x, y - 58, 26, '#966239');
            label(gua, x, y - 6, 48);
            for (var line = 0; line < 3; line++) {
                var top = y + 7 + line * 15;
                // 乾兑离震巽坎艮坤的序号依次用低位表示上爻，1 为阴爻。
                if (index & (1 << line)) {
                    rect(x - 43, top, 34, 9, '#553327');
                    rect(x + 9, top, 34, 9, '#553327');
                } else rect(x - 43, top, 86, 9, '#553327');
            }
            label(features[index] + ' · ' + elements[index], x, y + 82, 24, '#835438');
        });
        return canvas.toDataURL('image/png');
    }

    var pan = viewer.querySelector('.bagua-pan');
    var preview = pan.querySelector('img');
    var zoom = viewer.querySelector('[data-zoom]');
    var swap = viewer.querySelector('[data-swap]');
    var previousFocus;
    function setZoom(on) {
        pan.classList.toggle('is-zoomed', on);
        zoom.textContent = on ? local('还原') : '放大 2 倍';
        pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2;
        pan.scrollTop = (pan.scrollHeight - pan.clientHeight) / 2;
    }
    function download(link, which) {
        link.href = chart(which, 2160);
        link.download = titleFor(which) + local('图-') + heading().slice(0, 4) + '.png';
    }
    function describe(which) {
        return titleFor(which) + local('图，') + heading() + '。' + directions.filter(Boolean).map(function (dir) {
            return local(dir + layouts[which][directions.indexOf(dir)]);
        }).join('、');
    }
    function show(which, trigger) {
        order = which;
        renderBoard();
        viewer.lang = panel.lang;
        viewer.querySelector('strong').textContent = titleFor(which);
        swap.textContent = local(which === 'early' ? '看后天图' : '看先天图');
        viewer.querySelector('[data-close]').textContent = local('关闭');
        var save = viewer.querySelector('[download]');
        save.textContent = local('下载高清图');
        download(save, which);
        preview.src = save.href;
        preview.alt = describe(which);
        if (!viewer.open) {
            previousFocus = trigger;
            viewer.showModal();
            countAction('bagua_fullscreen_opened');
        }
        setZoom(false);
    }
    viewer.querySelector('[data-close]').onclick = function () { viewer.close(); };
    viewer.addEventListener('close', function () {
        preview.removeAttribute('src');
        viewer.querySelector('[download]').removeAttribute('href');
        if (previousFocus) previousFocus.focus({ preventScroll: true });
    });
    swap.onclick = function () { show(order === 'early' ? 'late' : 'early'); };
    zoom.onclick = preview.onclick = function () {
        var enlarge = !pan.classList.contains('is-zoomed');
        setZoom(enlarge);
        if (enlarge) countAction('bagua_zoomed');
    };
    viewer.querySelector('[download]').onclick = function () { countAction('bagua_download_clicked'); };
    expand.onclick = function () { show(order, expand); };
    orientation.onclick = function () { northUp = !northUp; render(); };

    var thumbs = Array.from(figures.querySelectorAll('[data-bagua-view]')).map(function (link) {
        var image = link.querySelector('img');
        var original = image.getAttribute('src');
        var which = link.dataset.baguaView;
        var save = document.createElement('a');
        save.className = 'bagua-save';
        save.href = link.href;
        save.download = '';
        save.setAttribute('data-nosnippet', '');
        save.onclick = function () { download(save, which); countAction('bagua_download_clicked'); };
        link.parentNode.appendChild(save);
        link.onclick = function (event) {
            if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            show(which, link);
        };
        return function () {
            var caption = link.nextElementSibling;
            // 默认保留可抓取、可复制的静态原图。仅在切换方位或字形后绘制预览。
            var source = traditional || northUp ? chart(which, 720) : original;
            if (image.getAttribute('src') !== source) image.setAttribute('src', source);
            image.alt = describe(which);
            link.setAttribute('aria-label', local('放大') + titleFor(which) + local('图'));
            caption.querySelector('strong').textContent = titleFor(which) + local('方位图');
            caption.lastChild.textContent = local(which === 'early' ? '乾在南、坤在北，离在东、坎在西。' : '离在南、坎在北，震在东、兑在西。');
            save.textContent = local('下载') + titleFor(which) + local('图 · 2160 px');
            save.href = link.href;
        };
    });

    var print = paper.querySelector('button');
    print.onclick = function () {
        var oldSheet = document.querySelector('.bagua-print-sheet');
        if (oldSheet) oldSheet.remove();
        var sheet = document.createElement('section');
        sheet.className = 'bagua-print-sheet';
        sheet.lang = panel.lang;
        var title = document.createElement('h1');
        title.textContent = local('先天与后天八卦图');
        sheet.appendChild(title);
        ['early', 'late'].forEach(function (which) {
            var img = document.createElement('img');
            img.width = img.height = 1440;
            img.src = chart(which, 1440);
            img.alt = describe(which);
            sheet.appendChild(img);
        });
        var note = document.createElement('p');
        note.textContent = local('八卦取象口诀\n乾三连，坤六断。震仰盂，艮覆碗。\n离中虚，坎中满。兑上缺，巽下断。');
        sheet.appendChild(note);
        document.body.appendChild(sheet);
        window.addEventListener('afterprint', function () { sheet.remove(); }, { once: true });
        print.disabled = true;
        var images = Array.from(sheet.querySelectorAll('img'));
        Promise.all(images.map(function (img) { return img.decode ? img.decode() : null; }))
            .then(function () { countAction('bagua_print_requested'); window.print(); }, function () { sheet.remove(); })
            .finally(function () { print.disabled = false; });
    };

    // 保留原文节点，切回简体时不倒推字形，配对器更新后只重读该组件。
    var article = document.getElementById('wiki-main-content') || document.body;
    var calculator = article.querySelector('[data-widget="hexagram-calc"]');
    var originals = new WeakMap();
    // 配对器的部分卦名来自繁体原文，只在该组件中反查已有字表。
    var toSimple = { 遯: '遁' };
    Object.keys(script).forEach(function (key) { toSimple[script[key]] = key; });
    function translatePart(part) {
        var nodes = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
        while (nodes.nextNode()) {
            var node = nodes.currentNode;
            if (node.parentElement.closest('script, style, pre, code, #bagua-compare, #bagua-viewer, #bagua-paper, #bagua-directions, #bagua-orientation-note')) continue;
            if (!originals.has(node)) originals.set(node, node.data);
            var translated = local(originals.get(node));
            if (!traditional && calculator && calculator.contains(node)) {
                translated = Array.from(translated).map(function (s) { return toSimple[s] || s; }).join('');
            }
            if (translated !== node.data) node.data = translated;
        }
        part.querySelectorAll('a[href^="https://tianjiyao.com/zh"]').forEach(function (a) {
            a.pathname = a.pathname.replace(/^\/zh(?:-TW)?\//, traditional ? '/zh-TW/' : '/zh/');
        });
    }
    function syncCalculator() {
        calculator.lang = panel.lang;
        translatePart(calculator);
        var lines = calculator.querySelector('.trigram-lines[aria-label]');
        if (lines) lines.setAttribute('aria-label', local('六爻卦象与世应位置图'));
    }
    if (calculator) {
        calculator.addEventListener('change', syncCalculator);
        calculator.addEventListener('click', syncCalculator);
    }
    function render() {
        renderBoard();
        orientation.textContent = local(northUp ? '切换为南在上' : '切换为北在上');
        expand.textContent = traditional ? '全螢幕看圖' : '全屏看图';
        expand.hidden = !viewer.showModal;
        panel.querySelector('a').textContent = traditional ? '下載和列印' : '下载和打印';
        var intro = document.getElementById('bagua-orientation-note');
        intro.textContent = local('正南方，先天为乾，后天为离。两图按') + heading() + local('排列，点图放大。');
        article.lang = panel.lang;
        translatePart(article);
        if (calculator) syncCalculator();
        thumbs.forEach(function (refresh) { refresh(); });
        print.textContent = traditional ? '列印雙圖和口訣' : '打印双图和口诀';
        paper.querySelector('span').textContent = traditional ? '長按大圖也可以儲存' : '长按大图也可以保存';
        paper.hidden = false;
    }

    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            order = button.dataset.order;
            renderBoard();
        });
    });
    toggle.addEventListener('click', function () {
        traditional = !traditional;
        render();
        updateLinks();
    });
    render();
    panel.hidden = false;
})();
