(function (globalScope) {
    'use strict';

    var STANDARD_MERIDIAN = 120.0;

    var CITY_PRESETS = [
        { id: 'beijing', label: '北京（116.40°E）', longitude: 116.40, region: '华北' },
        { id: 'shanghai', label: '上海（121.47°E）', longitude: 121.47, region: '华东' },
        { id: 'guangzhou', label: '广州（113.26°E）', longitude: 113.26, region: '华南' },
        { id: 'shenzhen', label: '深圳（114.06°E）', longitude: 114.06, region: '华南' },
        { id: 'chengdu', label: '成都（104.07°E）', longitude: 104.07, region: '西南' },
        { id: 'chongqing', label: '重庆（106.55°E）', longitude: 106.55, region: '西南' },
        { id: 'xian', label: '西安（108.94°E）', longitude: 108.94, region: '西北' },
        { id: 'wuhan', label: '武汉（114.31°E）', longitude: 114.31, region: '华中' },
        { id: 'harbin', label: '哈尔滨（126.64°E）', longitude: 126.64, region: '东北' },
        { id: 'urumqi', label: '乌鲁木齐（87.62°E）', longitude: 87.62, region: '西北' },
        { id: 'lhasa', label: '拉萨（91.11°E）', longitude: 91.11, region: '西南' },
        { id: 'taipei', label: '台北（121.56°E）', longitude: 121.56, region: '港澳台' },
        { id: 'hongkong', label: '香港（114.17°E）', longitude: 114.17, region: '港澳台' }
    ];

    // Official PRC Daylight Saving Time ranges (1986-1991), inclusive date boundaries (MM-DD)
    var CHINA_DST_RANGES = {
        1986: { startMonth: 5, startDay: 4, endMonth: 9, endDay: 14 },
        1987: { startMonth: 4, startDay: 12, endMonth: 9, endDay: 13 },
        1988: { startMonth: 4, startDay: 10, endMonth: 9, endDay: 11 },
        1989: { startMonth: 4, startDay: 16, endMonth: 9, endDay: 17 },
        1990: { startMonth: 4, startDay: 15, endMonth: 9, endDay: 16 },
        1991: { startMonth: 4, startDay: 14, endMonth: 9, endDay: 15 }
    };

    var SHICHEN_LIST = [
        { branch: '子', label: '早子时', range: '00:00–00:59' },
        { branch: '丑', label: '丑时', range: '01:00–02:59' },
        { branch: '寅', label: '寅时', range: '03:00–04:59' },
        { branch: '卯', label: '卯时', range: '05:00–06:59' },
        { branch: '辰', label: '辰时', range: '07:00–08:59' },
        { branch: '巳', label: '巳时', range: '09:00–10:59' },
        { branch: '午', label: '午时', range: '11:00–12:59' },
        { branch: '未', label: '未时', range: '13:00–14:59' },
        { branch: '申', label: '申时', range: '15:00–16:59' },
        { branch: '酉', label: '酉时', range: '17:00–18:59' },
        { branch: '戌', label: '戌时', range: '19:00–20:59' },
        { branch: '亥', label: '亥时', range: '21:00–22:59' }
    ];

    function pad2(n) {
        return n < 10 ? '0' + String(n) : String(n);
    }

    function isLeapYear(year) {
        return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    }

    function getDayOfYear(year, month, day) {
        var monthDays = [0, 31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        var doy = day;
        for (var m = 1; m < month; m += 1) {
            doy += monthDays[m];
        }
        return doy;
    }

    function isChinaHistoricalDst(year, month, day, hour) {
        var rule = CHINA_DST_RANGES[year];
        if (!rule) return false;
        var current = month * 100 + day;
        var start = rule.startMonth * 100 + rule.startDay;
        var end = rule.endMonth * 100 + rule.endDay;
        if (current < start || current > end) return false;
        if (current === start && hour < 2) return false;
        if (current === end && hour >= 2) return false;
        return true;
    }

    function calcEquationOfTimeMinutes(dayOfYear) {
        var bRad = (2 * Math.PI * (dayOfYear - 81)) / 365;
        return 9.87 * Math.sin(2 * bRad) - 7.53 * Math.cos(bRad) - 1.5 * Math.sin(bRad);
    }

    function resolveShichen(hour, minute) {
        var totalMin = hour * 60 + minute;
        if (hour === 23) {
            return {
                branch: '子',
                label: '晚子时（夜子）',
                range: '23:00–23:59',
                zishiType: 'late',
                nearBoundary: minute <= 10 || minute >= 50
            };
        }
        if (hour === 0) {
            return {
                branch: '子',
                label: '早子时',
                range: '00:00–00:59',
                zishiType: 'early',
                nearBoundary: minute <= 10 || minute >= 50
            };
        }
        var idx = Math.floor((hour + 1) / 2);
        var info = SHICHEN_LIST[idx];
        var startHour = idx * 2 - 1;
        var offsetInSlot = totalMin - startHour * 60;
        return {
            branch: info.branch,
            label: info.label,
            range: info.range,
            zishiType: null,
            nearBoundary: offsetInSlot <= 10 || offsetInSlot >= 110
        };
    }

    function parseDateParts(dateStr) {
        var match = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!match) return null;
        var year = Number(match[1]);
        var month = Number(match[2]);
        var day = Number(match[3]);
        if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
            return null;
        }
        var dt = new Date(Date.UTC(year, month - 1, day));
        if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) {
            return null;
        }
        return { year: year, month: month, day: day };
    }

    function parseTimeParts(timeStr) {
        var match = String(timeStr || '').trim().match(/^(\d{2}):(\d{2})$/);
        if (!match) return null;
        var hour = Number(match[1]);
        var minute = Number(match[2]);
        if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
        return { hour: hour, minute: minute };
    }

    function calculateTrueSolarTime(input) {
        var opts = input && typeof input === 'object' ? input : {};
        var dateParts = parseDateParts(opts.dateStr || '1990-07-15');
        var timeParts = parseTimeParts(opts.timeStr || '23:20');
        var lon = Number(opts.longitude);

        if (!dateParts) {
            return { valid: false, error: '请输入有效公历日期（格式 YYYY-MM-DD，范围 1900–2100）。' };
        }
        if (!timeParts) {
            return { valid: false, error: '请输入有效钟表时间（格式 HH:MM，24 小时制）。' };
        }
        if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
            return { valid: false, error: '请输入有效出生地经度（东经为正，范围 -180° 至 180°）。' };
        }

        var applyChinaDst = opts.applyChinaDst !== false;
        var standardMeridian = Number.isFinite(Number(opts.standardMeridian))
            ? Number(opts.standardMeridian)
            : STANDARD_MERIDIAN;

        var dstApplied = applyChinaDst && isChinaHistoricalDst(dateParts.year, dateParts.month, dateParts.day, timeParts.hour);
        var dstOffsetMin = dstApplied ? -60 : 0;
        var lonOffsetMin = (lon - standardMeridian) * 4;
        var doy = getDayOfYear(dateParts.year, dateParts.month, dateParts.day);
        var eotMin = calcEquationOfTimeMinutes(doy);
        var totalOffsetMin = Math.round(dstOffsetMin + lonOffsetMin + eotMin);

        var rawTotalMinutes = timeParts.hour * 60 + timeParts.minute;
        var adjustedMinutes = rawTotalMinutes + totalOffsetMin;
        var dayShift = 0;
        while (adjustedMinutes < 0) {
            adjustedMinutes += 1440;
            dayShift -= 1;
        }
        while (adjustedMinutes >= 1440) {
            adjustedMinutes -= 1440;
            dayShift += 1;
        }

        var trueHour = Math.floor(adjustedMinutes / 60);
        var trueMinute = adjustedMinutes % 60;
        var shiftedUtc = new Date(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day + dayShift));
        var trueDateStr =
            shiftedUtc.getUTCFullYear() + '-' +
            pad2(shiftedUtc.getUTCMonth() + 1) + '-' +
            pad2(shiftedUtc.getUTCDate());
        var trueTimeStr = pad2(trueHour) + ':' + pad2(trueMinute);

        var rawShichen = resolveShichen(timeParts.hour, timeParts.minute);
        var trueShichen = resolveShichen(trueHour, trueMinute);
        var shichenChanged = rawShichen.branch !== trueShichen.branch || rawShichen.zishiType !== trueShichen.zishiType;

        var alerts = [];
        if (dstApplied) {
            alerts.push('命中中国历史夏令时窗口（1986–1991 年）：已自动先扣减 60 分钟还原为标准北京时间。');
        }
        if (dayShift !== 0) {
            alerts.push(
                dayShift < 0
                    ? '真太阳时已向前跨越零点进入前一日（' + trueDateStr + '），排八字日柱与紫微农历日务必按校正后日期核对。'
                    : '真太阳时已向后跨越零点进入次日（' + trueDateStr + '），排八字日柱与紫微农历日务必按校正后日期核对。'
            );
        }
        if (shichenChanged) {
            alerts.push('真太阳时已触发跨时辰变化：由钟表「' + rawShichen.label + '」转为真太阳时「' + trueShichen.label + '」，直接影响八字时柱与紫微命宫。');
        }
        if (trueShichen.zishiType === 'late') {
            alerts.push('落入晚子时（23:00–23:59）：现代主流口径日柱仍归当日、时干按次日五鼠遁；部分传统/紫微口径按次日排盘，建议双盘反推既往大事定盘。');
        } else if (trueShichen.zishiType === 'early') {
            alerts.push('落入早子时（00:00–00:59）：日柱与紫微农历日均正式切入当日（新一天），时干按当日五鼠遁起算。');
        }
        if (trueShichen.nearBoundary) {
            alerts.push('真太阳时距相邻时辰交界在 10 分钟以内，属于临界时辰，强烈建议结合过往学历、职业或家庭事件做双向定盘校对。');
        }

        return {
            valid: true,
            input: {
                dateStr: dateParts.year + '-' + pad2(dateParts.month) + '-' + pad2(dateParts.day),
                timeStr: pad2(timeParts.hour) + ':' + pad2(timeParts.minute),
                longitude: Number(lon.toFixed(2)),
                standardMeridian: standardMeridian
            },
            offsets: {
                dstApplied: dstApplied,
                dstMinutes: dstOffsetMin,
                longitudeMinutes: Number(lonOffsetMin.toFixed(1)),
                eotMinutes: Number(eotMin.toFixed(1)),
                totalMinutes: totalOffsetMin
            },
            result: {
                trueDateStr: trueDateStr,
                trueTimeStr: trueTimeStr,
                dayShift: dayShift,
                rawShichen: rawShichen,
                trueShichen: trueShichen,
                shichenChanged: shichenChanged
            },
            alerts: alerts,
            wikiLinks: [
                { title: '真太阳时、早晚子时与夏令时精讲', url: '/bazi/true-solar-time-zishi.html' },
                { title: '四柱八字排盘规则与五虎/五鼠遁', url: '/bazi/four-pillars.html' },
                { title: '紫微排盘与安星定盘规则', url: '/ziwei/charting-rules.html' }
            ]
        };
    }

    function normalizeBaseUrl(base) {
        if (!base) return '/';
        return base.endsWith('/') ? base : base + '/';
    }

    function prefixUrl(baseUrl, relPath) {
        if (!relPath) return baseUrl;
        var clean = relPath.startsWith('/') ? relPath.slice(1) : relPath;
        return normalizeBaseUrl(baseUrl) + clean;
    }

    function formatSignedMinutes(val) {
        var n = Number(val);
        if (n > 0) return '+' + n + ' 分钟';
        return n + ' 分钟';
    }

    function createEl(doc, tag, attrs, text) {
        var el = doc.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                if (attrs[k] !== null && attrs[k] !== undefined) {
                    el.setAttribute(k, String(attrs[k]));
                }
            });
        }
        if (text !== undefined && text !== null) {
            el.textContent = String(text);
        }
        return el;
    }

    function mountSolarTimeWidget(mount, instanceIdx) {
        if (!mount || mount.dataset.solarTimeMounted === 'true') return;
        mount.dataset.solarTimeMounted = 'true';

        var doc = mount.ownerDocument || document;
        var baseUrl = normalizeBaseUrl(mount.getAttribute('data-base-url') || '/');
        var idPrefix = 'tj-solar-' + instanceIdx + '-';

        var state = {
            cityId: 'chengdu',
            longitude: 104.07,
            dateStr: '1990-07-15',
            timeStr: '23:20',
            applyChinaDst: true
        };

        var root = createEl(doc, 'div', { class: 'solar-time__root' });

        var header = createEl(doc, 'div', { class: 'trigram-calc-widget__title' });
        header.appendChild(createEl(doc, 'strong', null, '☀️ 真太阳时、夏令时与早晚子时速算器'));
        header.appendChild(doc.createTextNode('（经度差 · 均时差 · 1986–1991 夏令时）'));
        root.appendChild(header);

        root.appendChild(
            createEl(
                doc,
                'p',
                { class: 'trigram-calc-widget__desc' },
                '选择出生城市（或自定义东经度数）、公历日期与钟表记录时间，即时换算天文真太阳时，自动识别中国 1986–1991 历史夏令时、跨日与早晚子时边界。'
            )
        );

        var fieldset = createEl(doc, 'fieldset', { class: 'solar-time__fieldset' });
        fieldset.appendChild(createEl(doc, 'legend', { class: 'solar-time__legend' }, '输入出生城市、日期与北京时间'));

        var grid = createEl(doc, 'div', { class: 'solar-time__form-grid' });

        // City Select
        var cityField = createEl(doc, 'div', { class: 'solar-time__field' });
        var cityId = idPrefix + 'city';
        cityField.appendChild(createEl(doc, 'label', { class: 'solar-time__label', for: cityId }, '常见城市经度预设'));
        var citySelect = createEl(doc, 'select', { id: cityId, class: 'solar-time__input', name: 'city' });
        CITY_PRESETS.forEach(function (city) {
            var opt = createEl(doc, 'option', { value: city.id }, city.label);
            if (city.id === state.cityId) opt.selected = true;
            citySelect.appendChild(opt);
        });
        citySelect.appendChild(createEl(doc, 'option', { value: 'custom' }, '自定义出生地经度'));
        citySelect.value = state.cityId;
        cityField.appendChild(citySelect);
        grid.appendChild(cityField);

        // Longitude Input
        var lonField = createEl(doc, 'div', { class: 'solar-time__field' });
        var lonId = idPrefix + 'lon';
        lonField.appendChild(createEl(doc, 'label', { class: 'solar-time__label', for: lonId }, '出生地经度（°E，东经为正）'));
        var lonInput = createEl(doc, 'input', {
            id: lonId,
            class: 'solar-time__input',
            type: 'text',
            inputmode: 'decimal',
            name: 'longitude',
            value: String(state.longitude)
        });
        lonField.appendChild(lonInput);
        grid.appendChild(lonField);

        // Date Input
        var dateField = createEl(doc, 'div', { class: 'solar-time__field' });
        var dateId = idPrefix + 'date';
        dateField.appendChild(createEl(doc, 'label', { class: 'solar-time__label', for: dateId }, '公历出生日期（YYYY-MM-DD）'));
        var dateInput = createEl(doc, 'input', {
            id: dateId,
            class: 'solar-time__input',
            type: 'date',
            name: 'birth_date',
            value: state.dateStr
        });
        dateField.appendChild(dateInput);
        grid.appendChild(dateField);

        // Time Input
        var timeField = createEl(doc, 'div', { class: 'solar-time__field' });
        var timeId = idPrefix + 'time';
        timeField.appendChild(createEl(doc, 'label', { class: 'solar-time__label', for: timeId }, '钟表记录时间（北京时间 HH:MM）'));
        var timeInput = createEl(doc, 'input', {
            id: timeId,
            class: 'solar-time__input',
            type: 'time',
            name: 'birth_time',
            value: state.timeStr
        });
        timeField.appendChild(timeInput);
        grid.appendChild(timeField);

        fieldset.appendChild(grid);

        // DST Toggle
        var dstRow = createEl(doc, 'div', { class: 'solar-time__dst-row' });
        var dstId = idPrefix + 'dst';
        var dstCheckbox = createEl(doc, 'input', {
            id: dstId,
            class: 'solar-time__checkbox',
            type: 'checkbox',
            name: 'apply_dst'
        });
        dstCheckbox.checked = true;
        var dstLabel = createEl(doc, 'label', { class: 'solar-time__checkbox-label', for: dstId });
        dstLabel.appendChild(dstCheckbox);
        dstLabel.appendChild(createEl(doc, 'span', null, '自动检测并扣减中国 1986–1991 年历史夏令时（-60 分钟）'));
        dstRow.appendChild(dstLabel);
        fieldset.appendChild(dstRow);

        root.appendChild(fieldset);

        var outputEl = createEl(doc, 'div', {
            class: 'solar-time__output',
            role: 'status',
            'aria-live': 'polite'
        });
        root.appendChild(outputEl);

        function track(action) {
            if (globalScope.window && globalScope.window.TianjiyaoWiki && typeof globalScope.window.TianjiyaoWiki.trackEvent === 'function') {
                globalScope.window.TianjiyaoWiki.trackEvent('wiki_widget_interact', {
                    widget_id: 'true-solar-time',
                    action: action
                });
            }
        }

        function render(shouldTrack, actionTag) {
            var calc = calculateTrueSolarTime({
                dateStr: state.dateStr,
                timeStr: state.timeStr,
                longitude: state.longitude,
                applyChinaDst: state.applyChinaDst
            });

            if (!calc.valid) {
                var errBox = createEl(doc, 'div', { class: 'solar-time__error' }, '⚠️ ' + calc.error);
                outputEl.replaceChildren(errBox);
                return;
            }

            var nodes = [];

            // Primary Hero Summary
            var hero = createEl(doc, 'div', { class: 'solar-time__hero' });
            var primaryVal = createEl(doc, 'div', { class: 'solar-time__primary' });
            primaryVal.appendChild(createEl(doc, 'span', { class: 'solar-time__eyebrow' }, '换算后真太阳时'));
            primaryVal.appendChild(
                createEl(
                    doc,
                    'strong',
                    { class: 'solar-time__clock' },
                    calc.result.trueDateStr + ' ' + calc.result.trueTimeStr
                )
            );
            hero.appendChild(primaryVal);

            var shichenBox = createEl(doc, 'div', { class: 'solar-time__shichen' });
            shichenBox.appendChild(createEl(doc, 'span', { class: 'solar-time__eyebrow' }, '对应排盘时辰'));
            shichenBox.appendChild(
                createEl(
                    doc,
                    'strong',
                    { class: 'solar-time__branch' },
                    calc.result.trueShichen.label + '（' + calc.result.trueShichen.branch + '时）'
                )
            );
            shichenBox.appendChild(
                createEl(
                    doc,
                    'span',
                    { class: 'solar-time__delta-tag' },
                    calc.result.shichenChanged ? '⚠️ 已发生跨时辰偏移' : '✅ 未跨时辰'
                )
            );
            hero.appendChild(shichenBox);
            nodes.push(hero);

            // Offset Breakdown Cards
            var metrics = createEl(doc, 'div', { class: 'solar-time__metrics' });
            var items = [
                { k: '经度平太阳时差', v: formatSignedMinutes(calc.offsets.longitudeMinutes) },
                { k: '当日天文均时差', v: formatSignedMinutes(calc.offsets.eotMinutes) },
                { k: '历史夏令时扣减', v: calc.offsets.dstApplied ? '已扣减 -60 分钟' : '0 分钟（未命中）' },
                { k: '合计总修正量', v: formatSignedMinutes(calc.offsets.totalMinutes) }
            ];
            items.forEach(function (it) {
                var card = createEl(doc, 'div', { class: 'solar-time__metric-card' });
                card.appendChild(createEl(doc, 'span', { class: 'solar-time__metric-label' }, it.k));
                card.appendChild(createEl(doc, 'strong', { class: 'solar-time__metric-value' }, it.v));
                metrics.appendChild(card);
            });
            nodes.push(metrics);

            // Boundary Alerts
            if (calc.alerts.length > 0) {
                var alertBox = createEl(doc, 'div', { class: 'solar-time__alerts' });
                alertBox.appendChild(createEl(doc, 'div', { class: 'solar-time__alerts-title' }, '边界与定盘提醒'));
                var ul = createEl(doc, 'ul', { class: 'solar-time__alerts-list' });
                calc.alerts.forEach(function (msg) {
                    ul.appendChild(createEl(doc, 'li', null, msg));
                });
                alertBox.appendChild(ul);
                nodes.push(alertBox);
            }

            // Internal Wiki Links
            var linkRow = createEl(doc, 'div', { class: 'solar-time__links' });
            calc.wikiLinks.forEach(function (lnk) {
                var a = createEl(
                    doc,
                    'a',
                    { class: 'solar-time__wiki-link', href: prefixUrl(baseUrl, lnk.url) },
                    lnk.title
                );
                linkRow.appendChild(a);
            });
            nodes.push(linkRow);

            outputEl.replaceChildren.apply(outputEl, nodes);

            if (globalScope.window && globalScope.window.TianjiyaoWiki && typeof globalScope.window.TianjiyaoWiki.decorateLinks === 'function') {
                globalScope.window.TianjiyaoWiki.decorateLinks(outputEl);
            }
            if (shouldTrack) {
                track(actionTag || (state.cityId + ':' + calc.result.trueShichen.branch));
            }
        }

        citySelect.addEventListener('change', function () {
            state.cityId = citySelect.value;
            var matched = CITY_PRESETS.find(function (c) { return c.id === state.cityId; });
            if (matched) {
                state.longitude = matched.longitude;
                lonInput.value = String(matched.longitude);
            }
            render(true, 'city:' + state.cityId);
        });

        lonInput.addEventListener('change', function () {
            state.longitude = Number(lonInput.value);
            state.cityId = 'custom';
            citySelect.value = 'custom';
            render(true, 'custom-lon');
        });

        dateInput.addEventListener('change', function () {
            state.dateStr = dateInput.value;
            render(true, 'date');
        });

        timeInput.addEventListener('change', function () {
            state.timeStr = timeInput.value;
            render(true, 'time');
        });

        dstCheckbox.addEventListener('change', function () {
            state.applyChinaDst = Boolean(dstCheckbox.checked);
            render(true, 'dst:' + (state.applyChinaDst ? 'on' : 'off'));
        });

        mount.replaceChildren(root);
        render(false);
    }

    function initSolarTimeWidgets(rootDoc) {
        var doc = rootDoc || (typeof document !== 'undefined' ? document : null);
        if (!doc) return 0;
        var mounts = doc.querySelectorAll('[data-widget="true-solar-time"]');
        for (var i = 0; i < mounts.length; i += 1) {
            mountSolarTimeWidget(mounts[i], i + 1);
        }
        return mounts.length;
    }

    var exported = {
        STANDARD_MERIDIAN: STANDARD_MERIDIAN,
        CITY_PRESETS: CITY_PRESETS,
        CHINA_DST_RANGES: CHINA_DST_RANGES,
        isChinaHistoricalDst: isChinaHistoricalDst,
        calcEquationOfTimeMinutes: calcEquationOfTimeMinutes,
        calculateTrueSolarTime: calculateTrueSolarTime,
        initSolarTimeWidgets: initSolarTimeWidgets
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = exported;
    }

    if (typeof window !== 'undefined') {
        window.TianjiyaoSolarTime = exported;
    }

    if (typeof document !== 'undefined') {
        var bootDoc = document;
        if (bootDoc.readyState === 'loading') {
            bootDoc.addEventListener('DOMContentLoaded', function () {
                initSolarTimeWidgets(bootDoc);
            });
        } else {
            initSolarTimeWidgets(bootDoc);
        }
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
