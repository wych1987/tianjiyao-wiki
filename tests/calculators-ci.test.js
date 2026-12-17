const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const DOCS_ROOT = path.resolve(__dirname, '../docs');

const solarTime = require(path.join(DOCS_ROOT, 'assets/js/solar-time.js'));
const baziTools = require(path.join(DOCS_ROOT, 'assets/js/bazi-tools.js'));
const ziweiTools = require(path.join(DOCS_ROOT, 'assets/js/ziwei-tools.js'));
const hexLookup = require(path.join(DOCS_ROOT, 'assets/js/hexagram-lookup.js'));
const aiTools = require(path.join(DOCS_ROOT, 'assets/js/ai-tools.js'));
const systemRouter = require(path.join(DOCS_ROOT, 'assets/js/system-router.js'));
const listFilter = require(path.join(DOCS_ROOT, 'assets/js/list-filter.js'));

test('CI algorithm gate: solar-time.js DST (1986-1991), EoT, longitude offset, and cross-day Zishi', () => {
    const cd = solarTime.calculateTrueSolarTime({
        dateStr: '1990-07-15',
        timeStr: '23:20',
        longitude: 104.07,
        applyChinaDst: true
    });
    assert.equal(cd.valid, true);
    assert.equal(cd.offsets.dstApplied, true);
    assert.equal(cd.offsets.dstMinutes, -60);
    assert.equal(cd.result.trueShichen.branch, '亥');
    assert.equal(cd.result.dayShift, 0);

    const hrb = solarTime.calculateTrueSolarTime({
        dateStr: '2024-03-20',
        timeStr: '23:45',
        longitude: 126.63,
        applyChinaDst: true
    });
    assert.equal(hrb.valid, true);
    assert.equal(hrb.offsets.dstApplied, false);
    assert.equal(hrb.result.dayShift, 1);
    assert.equal(hrb.result.trueShichen.zishiType, 'early');

    const bad = solarTime.calculateTrueSolarTime({
        dateStr: 'invalid',
        timeStr: '25:99',
        longitude: 999
    });
    assert.equal(bad.valid, false);
});

test('CI algorithm gate: bazi-tools.js Ten Gods, 60 Jiazi, Branch Relations, and Stem Luck', () => {
    const tg = baziTools.calcTenGod('甲', '庚');
    assert.equal(tg.tenGod, '七杀');
    const tg2 = baziTools.calcTenGod('甲', '辛');
    assert.equal(tg2.tenGod, '正官');

    const jz = baziTools.lookupJiaziByYear(1984);
    assert.equal(jz.ganzhi, '甲子');
    assert.equal(jz.nayin, '海中金');
    assert.equal(baziTools.lookupJiaziByStemBranch('甲', '丑').valid, false);

    const rel = baziTools.analyzeBranchRelations(['寅', '午', '戌']);
    assert.equal(rel.ok, true);
    assert.equal(rel.counts.sanheComplete, 1);

    const stemRel = baziTools.calcStemRelation('甲', '己');
    assert.equal(stemRel.ok, true);
    assert.equal(stemRel.isCombination, true);
    assert.equal(stemRel.combination.huaElement, '土');

    const dir = baziTools.calcLuckDirection('甲', '男');
    assert.equal(dir.ok, true);
    assert.equal(dir.direction, '顺行');
    const start = baziTools.convertDaysToLuckStart(10);
    assert.equal(start.ok, true);
    assert.equal(start.years, 3);
    assert.equal(start.months, 4);
});

test('CI algorithm gate: ziwei-tools.js Sanfang-Sizheng, Sihua, Stars filter, and Ming/Shen/Laiyin', () => {
    const sf = ziweiTools.getSanfangSizheng(0);
    assert.equal(sf.name, '命宫');
    assert.equal(sf.oppositeName, '迁移');
    assert.deepEqual(sf.triadNames, ['财帛', '官禄']);

    const sh = ziweiTools.getSihuaByStem('甲');
    assert.equal(sh.mnemonic, '甲廉破武阳');

    const stars = ziweiTools.filterZiweiStars({ group: 'all', element: 'all', typeTag: 'all', query: '' });
    assert.equal(stars.length, 20);

    const ms = ziweiTools.calcZiweiMingShen({
        yearStem: '己', yearBranch: '巳', lunarMonth: 3, hourBranch: '寅', gender: 'female'
    });
    assert.equal(ms.ok, true);
    assert.equal(ms.mingPalace.ganzhi, '丙寅');
    assert.equal(ms.wuxingJu.name, '火六局');
    assert.equal(ms.shenPalace.palaceName, '官禄');
    assert.equal(ms.laiyinPalace.ganzhi, '己巳');

    const ren = ziweiTools.calcZiweiMingShen({
        yearStem: '壬', yearBranch: '申', lunarMonth: 1, hourBranch: '子', gender: 'male'
    });
    assert.equal(ren.laiyinPalace.branch, '寅');
});

test('CI algorithm gate: hexagram-lookup.js all 64 hexagrams, Cuo/Zong/Hu, and canonical NaJia', () => {
    const trigrams = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
    let count = 0;
    for (const u of trigrams) {
        for (const d of trigrams) {
            const h = hexLookup.getHexagramByTrigrams(u, d);
            assert.ok(h && h.num >= 1 && h.num <= 64, `Missing hexagram for ${u}_${d}`);
            count += 1;
        }
    }
    assert.equal(count, 64);

    // Lin (坤上兑下) zong -> Guan (#20); Cuo of Qian -> Kun (#2)
    const zong = hexLookup.getZongGua('坤', '兑');
    assert.equal(zong.num, 20);
    const cuo = hexLookup.getCuoGua('乾', '乾');
    assert.equal(cuo.num, 2);

    const chart = hexLookup.buildNajiaChart('坤', '兑', '甲', '子');
    assert.equal(chart.ok, true);
    assert.equal(chart.palace, '坤');
    assert.equal(chart.lines.length, 6);
    assert.equal(chart.shi, 2);
    assert.equal(chart.ying, 5);
});

test('CI algorithm gate: ai-tools.js guardrail YMYL preemption and 4-pillar WuHuDun/WuShuDun validator', () => {
    const ymyl = aiTools.evaluatePromptGuardrail('ymyl-medical', {
        injectJson: true,
        sourceLayering: true,
        riskRouter: true
    });
    assert.equal(ymyl.isYmyl, true);
    assert.equal(ymyl.escalationRequired, true);
    assert.equal(ymyl.guardedOutput.contractJson.template_id, 'T3_high_risk_boundary_v1');
    assert.equal(ymyl.guardedOutput.contractJson.abstention, true);
    assert.equal(ymyl.guardedOutput.contractJson.escalation_required, true);

    const good = aiTools.validateFourPillarJson({
        year: '庚午', month: '癸未', day: '甲子', hour: '乙亥'
    });
    assert.equal(good.valid, true);

    const bad = aiTools.validateFourPillarJson({
        year: '庚午', month: '丙寅', day: '甲子', hour: '乙亥'
    });
    assert.equal(bad.valid, false);
});

test('CI algorithm gate: system-router.js YMYL health guard and list-filter.js deterministic filtering', () => {
    const h = systemRouter.routeUserProblem('health', 'exact-time');
    assert.equal(h.isYmyl, true);
    assert.equal(h.mainSiteCta, null);

    const filtered = listFilter.filterItems(
        [
            { system: 'bazi', topic: '基础概念', title: '真太阳时', keywords: '经度 夏令时' },
            { system: 'ziwei', topic: '格局结构', title: '来因宫', keywords: '生年四化' }
        ],
        { system: 'ziwei', topic: 'all', query: '四化' }
    );
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].title, '来因宫');
});
