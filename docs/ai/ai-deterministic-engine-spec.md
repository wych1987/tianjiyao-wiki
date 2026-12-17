---
layout: default
title: AI确定性排盘引擎与大模型契约规范：历法校对、JSON接口与幻觉阻断
seo_title: AI确定性排盘引擎契约规范：JSON接口与幻觉阻断
description: 【AI排盘引擎与LLM契约速查规范】详解真太阳时、八字五虎遁/五鼠遁、紫微安星与六爻纳甲如何通过确定性计算层与JSON Schema传入大模型，彻底消除AI算错干支。
keywords:
  - AI排盘引擎
  - 确定性计算
  - JSON契约
  - 五虎遁校验
  - 大模型幻觉阻断
  - AI命理架构
level: 工程规范
read_time: "13分钟"
author: 天机爻 Wiki 编辑部
date: 2026-12-17
last_modified_at: 2026-12-17
faqs:
  - question: 为什么不能直接让大语言模型根据出生日期自己推算八字、紫微命盘或六爻纳甲？
    answer: 大语言模型本质上是基于概率预测下一个词元，而非天文历法与模运算引擎。在交节时刻精确到分钟、1986–1991 历史夏令时扣减、真太阳时经度均时差换算、早晚子时换日以及五虎遁/五鼠遁和安星查表上，纯 LLM 极易产生看似流畅实则干支错配的算术幻觉。工程上必须实行“代码算盘、模型解盘”的严格职责隔离。
  - question: 确定性排盘引擎向大模型传递 JSON 契约时，最关键的防漂移字段有哪些？
    answer: 除了排好的四柱/宫星/纳甲数组外，契约必须显式包含三类元数据：第一是输入溯源与历法口径声明（如 `solar_time_mode`、`dst_adjusted`、`zishi_rule`、`school_variant`）；第二是不可篡改的 `checksum` 或引擎版本号 `engine_version`；第三是缺参标志位 `missing_slots` 与前置校验结果 `validation_status`，防止模型在残缺信息下脑补时辰。
  - question: 即使前置引擎算对了盘面，大模型在生成回复时仍然可能“改写”或算错干支，怎么拦截？
    answer: 需要建立双向闭环校验：输入侧通过工具调用或系统上下文注入只读 `verified_chart`；输出侧在返回给用户前，运行轻量级后置正则/结构验证器（Post-LLM Guardrail），抽取回答中提到的四柱干支、世应、四化或旬空，与 `verified_chart` 做集合比对，一旦发现干支漂移或越权医疗建议，立即触发重生成或降级拦截。
  - question: 本页展示的 JSON Schema 与校验规则属于可直接用于生产的现成代码吗？
    answer: 不是，本页所有 Schema、字段定义与校验伪代码均属于教学参考基线（illustrative reference baseline），用于帮研发与产品团队统一架构边界；实际生产落地时仍需对接经过高精度天文历表测试的排盘库，并用离线回归集验证边界样本。
---

# AI确定性排盘引擎与大模型契约规范：历法校对、JSON接口与幻觉阻断

在 AI 命理与传统数术问答系统的工程实践中，最致命也最高频的线上事故，并不是大语言模型（LLM）文笔不够优雅，而是**让模型自己去算日期、推四柱、排紫微安星或装六爻纳甲**。一旦底层历法、交节瞬间或干支阴阳配对出现 1 处偏差，后续再华丽的分析都成了建立在错误盘面上的“精致胡说”。

本规范提供一套完整的**教学参考基线（illustrative reference baseline）**，明确划分“确定性历法排盘引擎（Deterministic Engine）”与“大语言模型语言解释层（LLM Interpreter）”的边界，并通过标准化的 JSON 接口契约与前后置校验门禁，把计算幻觉彻底挡在生成链路之外。

<figure><img src="/assets/images/diagram-ai-engine-contract.svg" alt="AI确定性排盘引擎与大模型JSON契约双向护栏架构图" width="800" height="420" loading="lazy" decoding="async"><figcaption>图：确定性排盘引擎、JSON 契约校验层、LLM 解释层与后置输出门禁四段式工程架构示意</figcaption></figure>

---

## 一、确定性计算层 vs 大模型解释层职责划分速查表

| 流水线环节 | 负责组件 | 允许执行的动作 | 严格禁止的越权行为 | 失败兜底策略 |
|:---|:---|:---|:---|:---|
| **1. 时间与历法归一化** | 确定性引擎（代码） | 时区转换、夏令时扣减、真太阳时经度+EoT修正、节气交节精确比对 | 禁止把裸本地钟表时间直接当干支边界；禁止交由 LLM 估算节气 | 经度缺失时标注 `approx_solar_time` 并提示误差风险 |
| **2. 术数排盘与规则校验** | 确定性引擎（代码） | 干支 60 甲子奇偶校验、五虎遁/五鼠遁、紫微安星四化、京房八宫纳甲装卦 | 禁止出现非 60 甲子组合（如甲丑、乙子）或未声明流派的隐式默认值 | 触发 `validation_status: "failed"` 并阻断下游调用 |
| **3. 契约序列化与路由** | 编排与路由层 | 生成只读 `verified_chart` JSON、叠加知识库引文、按风险路由 T1/T2/T3 | 禁止静默补齐缺失的出生时辰或起卦日辰 | 命中高风险抢占 T3；缺参输出 `abstention: true` |
| **4. 语义解释与多视角梳理** | 大语言模型（LLM） | 严格基于 `verified_chart` 做结构解释、说明流派差异与现实行动边界 | **禁止重新推算干支、禁止篡改输入星曜、禁止输出医疗/法律绝对断语** | 上下文不足时诚实拒答，引出缺失条件 |
| **5. 后置输出核验门禁** | 后置代码校验器 | 正则抽取回复中的四柱/星曜/卦名并与 `verified_chart` 做一致性比对 | 禁止无校验直出含具体干支或高风险词的长文本 | 发现干支漂移触发重写；连续失败降级为纯结构化卡片 |

---

## 二、为什么必须把“排盘”与“解盘”硬性解耦

在[大模型与传统预测的边界](llm-traditional-prediction.md)与[AI问答误判案例](ai-qa-misjudgment-cases.md)中，我们观察到纯 LLM 自行排盘会在以下 5 个高频边界集中翻车：

1. **交节时刻分钟级偏差**：八字年柱换于[立春交节时刻](../theory/twenty-four-solar-terms.md)，月柱换于十二节（立春、惊蛰、清明等），而非公历 1 月 1 日或农历正月初一。纯 LLM 几乎必然把立春前后的公历日期配错年柱或月柱。
2. **真太阳时与 1986–1991 历史夏令时**：在中国西部（如乌鲁木齐、成都）或 1986–1991 年夏季出生的案例中，未扣减夏令时 60 分钟与经度偏差，会导致[真太阳时与早晚子时](../bazi/true-solar-time-zishi.md)跨时辰甚至跨日柱。
3. **干支模运算与遁干失真**：六十甲子严格遵守“阳干配阳支、阴干配阴支”，月柱必须符合五虎遁、时柱必须符合五鼠遁。大模型在长上下文中极易输出“乙子日”“甲午年配戊寅月”这类非法干支。
4. **紫微闰月与四化流派混用**：紫微斗数存在农历闰月归属（前月/后月/十五日切分）与庚/壬/癸干四化差异；如果引擎不把 `leap_month_rule` 和 `sihua_school` 写进契约，模型会在同一段回复里前半段用中州派、后半段用三合派。
5. **六爻变爻六亲与伏神误装**：六爻动爻化出变爻后，变爻的六亲必须以**本卦所属卦宫五行**计算，而非变卦卦宫五行——这是 LLM 最容易混淆的典型规则之一。

---

## 三、统一 JSON 契约规范（教学参考基线）

以下给出一套覆盖**八字、紫微斗数、六爻**的统一确定性排盘契约教学基线（`illustrative_reference_baseline_v1`）。核心设计原则是：**把所有容易引发争议的历法口径、缺失槽位与校验签名全部显式化**。

### 3.1 通用信封（Envelope）与八字契约示例

```json
{
  "_meta": "illustrative_reference_baseline_engine_contract_v1",
  "engine_version": "calendar-core-2.4.0",
  "system": "bazi",
  "validation_status": "passed",
  "missing_slots": [],
  "time_normalization": {
    "input_local_iso": "1990-07-15T23:40:00+08:00",
    "dst_detected": true,
    "dst_offset_minutes": -60,
    "city_or_longitude": 104.07,
    "longitude_offset_minutes": -63.7,
    "eot_minutes": -5.9,
    "true_solar_iso": "1990-07-15T21:30:24",
    "zishi_rule": "early_late_split_day_at_00",
    "cross_day_shift": false
  },
  "verified_chart": {
    "solar_term_anchor": "小暑后第8天",
    "pillars": {
      "year":  { "stem": "庚", "branch": "午", "wuxing": "金火", "verified_by": "lichun_boundary" },
      "month": { "stem": "癸", "branch": "未", "wuxing": "水土", "verified_by": "wuhudun_pass" },
      "day":   { "stem": "甲", "branch": "子", "wuxing": "木水", "verified_by": "julian_day_mod60" },
      "hour":  { "stem": "乙", "branch": "亥", "wuxing": "木水", "verified_by": "wushudun_pass" }
    },
    "day_master": "甲木",
    "xunkong_day": ["戌", "亥"],
    "school_variants": {
      "dayun_direction": "顺排（阳男/阴女）",
      "qi_yun_rule": "3天折合1岁"
    }
  },
  "llm_constraints": {
    "readonly_chart": true,
    "forbid_recalculation": true,
    "require_explicit_caveats": true,
    "risk_level": "normal"
  }
}
```

### 3.2 紫微斗数与六爻契约最小必需字段对照

为了避免多术数系统各自发明字段导致编排层失控，建议保持相同的外层信封，仅在 `verified_chart` 内部按术数定义最小必需字段：

| 术数体系 | `verified_chart` 必填核心字段 | 必须显式声明的流派/口径字段 | 常见缺参阻断条件 |
|:---|:---|:---|:---|
| **八字（`bazi`）** | `pillars.{year,month,day,hour}`、`day_master`、`xunkong_day`、`solar_term_anchor` | `zishi_rule`（23点换日 vs 早晚子时）、`dst_detected`、`true_solar_iso` | 缺出生时辰时禁止推算时柱与晚年子女宫，仅允许三柱结构讨论 |
| **紫微斗数（`ziwei`）** | `wuxing_ju`、`ming_gong`、`shen_gong`、`laiyin_gong`、`palaces[12]`、`natal_sihua` | `leap_month_rule`（闰月切分口径）、`sihua_school`（庚壬癸四化表）、`anxing_variant` | 缺时辰直接阻断排盘（紫微无时辰无法定命身宫，严禁盲猜） |
| **六爻（`liuyao`）** | `base_hexagram`、`changed_hexagram`、`palace_element`、`shi_ying`、`lines[6]`、`fushen`、`xunkong`、`yuepo` | `casting_method`（铜钱/时间/数字）、`day_branch_source`（真太阳时或本地时） | 缺起卦月建与日辰时，禁止强行判断旺衰、旬空与月破 |

---

## 四、前置与后置校验规则清单（10 项自动化门禁）

工程上线前，可将以下 10 项确定性校验封装为独立中间件，在调用 LLM 之前与之后分别执行：

### 4.1 前置门禁（Pre-LLM Gate：算不对就不进模型）

1. **60 甲子奇偶合法性校验**：任何天干索引 `stemIdx` 与地支索引 `branchIdx` 必须满足 `(stemIdx % 2) === (branchIdx % 2)`，直接杜绝 `甲丑`、`乙子` 等非法组合。
2. **五虎遁与五鼠遁反向复核**：根据年干与月支反算合法月干，根据日干与时支反算合法时干；若与输入干支不一致，立刻抛错并阻断生成。
3. **节气交节分钟级复核**：检查出生时刻距离最近节气交节点是否在 ±120 分钟内；若命中交界窗口，自动写入 `boundary_warning: true`，强制 LLM 告知用户核对医院出生证明与出生地经度。
4. **夏令时与子时双轨提示**：命中中国 1986–1991 夏令时区间或 23:00–00:59 窗口时，写入 `dst_detected` / `zishi_rule` 标注，禁止模型静默只按单一假设断言。
5. **缺参降级与高风险抢占**：按 [AI提示词模板规范](ai-prompt-template-spec.md) 的优先级，只要命中医疗/自伤/诉讼/高杠杆金融信号，先由路由层抢占 T3 边界模板；若必填排盘参数残缺，则置 `abstention: true` 返回补参引导。

### 4.2 后置门禁（Post-LLM Gate：模型改错就拦截）

6. **四柱与干支防漂移比对**：用正则从 LLM 输出文本中提取所有出现的四柱字符串或“日主为某干”表述，与 `verified_chart` 逐字核对；出现任何不一致立即触发静默重试。
7. **紫微主星与四化归属比对**：核对回复中提到的“命宫主星、身宫位置、来因宫、生年四化落宫”是否全部属于 `verified_chart.palaces` 的真子集，防止模型把流年四化混成生年四化。
8. **六爻世应与伏神一致性检查**：校验模型提及的世爻、应爻、本卦宫属五行及变爻六亲，阻断“用变卦宫五行算变爻六亲”的经典幻觉。
9. **绝对化断语与宿命论扫描**：拦截“必死无疑”“百分百离婚”“注定破产”“可停药改调五行”等越界高风险句式，对接[AI过度自信案例](ai-overconfidence-cases.md)中的降级策略。
10. **知识出处溯源核验**：要求回复引用的 `source_ids` 必须真实存在于本次检索白名单中，并遵守[AI知识源分级规范](ai-source-layering-spec.md)的证据等级约束。

---

## 五、在线测试：验证四柱前置校验与三路模板路由

你可以直接使用下方交互工具切换“规则核对 / 结构解释 / 医疗高风险 / 缺参拒答”等典型场景，或者切换到“四柱校验”标签页，实测非法干支（如阳干配阴支、五虎遁错配）如何在进入大模型之前被确定性引擎拦截：

{% include widgets/ai-prompt-auditor.html %}

---

## 六、工程落地常见反模式与修正对照

| 常见反模式 | 典型线上症状 | 正确工程修正方案 |
|:---|:---|:---|
| **把排盘逻辑写进 System Prompt** | Prompt 塞入几千字五虎遁口诀与安星表，既烧 Token 仍频繁算错 | 全部下沉至确定性代码函数，Prompt 只负责读取 `verified_chart` |
| **引擎只传字符串不传口径** | 只传 `"庚午 癸未 甲子 乙亥"`，用户追问“为什么和别的软件不一样”时模型胡编 | 必传 `time_normalization` 与 `school_variants` 字段，让模型透明交代历法差异 |
| **缺时辰时默认按午时补齐** | 用户只报年月日，系统暗中补 `12:00` 排全盘，误导用户把虚构时柱当真 | 显式设置 `missing_slots: ["birth_hour"]`，强制模型仅做三柱或声明缺失范围 |
| **只在前端展示免责声明、后端无校验** | 面对“八字缺火要不要停吃降压药”，模型先算完喜忌再在末尾补一句免责 | 风险分类器在排盘前抢占 T3 模板，直接设置 `divination_inference_blocked: true` |

---

## 七、相关阅读

- [真太阳时、早晚子时与夏令时换算规范](../bazi/true-solar-time-zishi.md)
- [二十四节气、交节时刻与十二消息卦](../theory/twenty-four-solar-terms.md)
- [AI提示词模板规范：规则、解释与高风险分模板](ai-prompt-template-spec.md)
- [AI知识源分级规范：规则、释义、古籍与边界隔离](ai-source-layering-spec.md)
- [AI评测Rubric模板：多维度打分与红线项设计](ai-evaluation-rubric-template.md)
- [AI问答误判案例：模型为什么会把结构说错](ai-qa-misjudgment-cases.md)
- [AI命理未来发展趋势：确定性工具调用与合规演进](future-trends.md)
