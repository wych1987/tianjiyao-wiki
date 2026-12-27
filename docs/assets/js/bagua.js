(function () {
    'use strict';
    var panel = document.getElementById('bagua-compare');
    var toggle = document.getElementById(panel ? 'bagua-script' : 'gua-script');
    if (!toggle) return;
    var traditional = false;

    // 仅用于方位图和速查表。卦名中的咸、古文中的征和凶保留本字。
    var script = {
        兑: '兌', 离: '離', 东: '東', 后: '後', 点: '點', 对: '對', 属: '屬', 图: '圖', 两: '兩', 张: '張',
        辞: '辭', 宫: '宮', 为: '為', 贞: '貞', 马: '馬', 讼: '訟', 终: '終', 师: '師', 无: '無', 风: '風',
        云: '雲', 泽: '澤', 来: '來', 于: '於', 谦: '謙', 随: '隨', 蛊: '蠱', 临: '臨', 观: '觀', 荐: '薦',
        颙: '顒', 狱: '獄', 贲: '賁', 剥: '剝', 复: '復', 颐: '頤', 实: '實', 过: '過', 栋: '棟', 桡: '橈',
        习: '習', 维: '維', 恒: '恆', 壮: '壯', 晋: '晉', 锡: '錫', 昼: '晝', 艰: '艱', 损: '損', 扬: '揚',
        号: '號', 厉: '厲', 庙: '廟', 见: '見', 丧: '喪', 哑: '啞', 获: '獲', 渐: '漸', 归: '歸', 丰: '豐',
        忧: '憂', 涣: '渙', 节: '節', 鱼: '魚', 济: '濟', 乱: '亂', 与: '與', 变: '變'
    };
    function local(text) {
        return traditional ? Array.from(text).map(function (s) { return script[s] || s; }).join('') : text;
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
    var board = panel.querySelector('.bagua-board');
    var buttons = panel.querySelectorAll('[data-order]');
    var cells = directions.map(function (direction, i) {
        var cell = document.createElement(i === 4 ? 'span' : 'button');
        if (direction) {
            cell.type = 'button';
            cell.addEventListener('click', function () {
                current = layouts[order][i];
                render();
            });
        }
        board.appendChild(cell);
        return cell;
    });
    function render() {
        panel.lang = traditional ? 'zh-TW' : 'zh-CN';
        toggle.textContent = traditional ? '简体' : '繁體';
        toggle.lang = traditional ? 'zh-CN' : 'zh-TW';
        buttons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(order === button.dataset.order));
            button.textContent = local(button.dataset.order === 'early' ? '先天八卦' : '后天八卦');
        });
        cells.forEach(function (cell, i) {
            if (i === 4) {
                cell.textContent = local('上南下北\n点卦对照');
                return;
            }
            var gua = layouts[order][i];
            var dir = local(directions[i]);
            cell.setAttribute('aria-pressed', String(gua === current));
            cell.setAttribute('aria-label', dir + ' ' + local(gua) + '卦');
            var title = document.createElement('strong');
            title.textContent = symbols[names.indexOf(gua)] + ' ' + local(gua);
            cell.replaceChildren(dir, title);
        });
        var early = directions[layouts.early.indexOf(current)];
        var late = directions[layouts.late.indexOf(current)];
        panel.querySelector('.bagua-reading').textContent =
            local(current + '卦 · 五行属' + elements[names.indexOf(current)] + '　先天在' + early + '，后天在' + late);
        panel.querySelector('a').textContent = local('查看两张高清图');
    }
    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            order = button.dataset.order;
            render();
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
