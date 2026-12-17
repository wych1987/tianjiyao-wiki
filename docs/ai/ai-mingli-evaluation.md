---
layout: default
title: AI命理效果评估：准确性、数据集与验证框架
description: 【AI命理验证框架速查】拆解规则计算、检索忠实、解释稳定与风险拒答四层评估矩阵、YAML验证配置及Before/After对比（教学参考基线）。
keywords: [ AI命理评估, 验证框架, 效果评测, RAG评估, 准确性, 置信度拒答 ]
level: 进阶
read_time: "9分钟"
author: 天机爻 Wiki 编辑部
date: 2026-03-22
last_modified_at: 2026-12-17
seo_title: AI命理效果评估：四层指标与验证框架
faqs:
  - question: 为什么不能用一个单一的“准确率”来宣称 AI 命理系统很准？
    answer: AI 命理系统包含确定性排盘、古籍检索、结构解释和风险边界四类完全不同的子任务。用单一准确率既无法反映跨流派解释的合理性，也会掩盖高风险场景下的过度自信风险。
  - question: 规则计算正确和模型解释可信之间有什么关系？
    answer: 规则计算正确只是最低门槛（前置必要条件）。即便排盘 100% 准确，如果模型在检索阶段拿错了语料等级，或在生成阶段把不确定趋势说成绝对断语，整体输出依然不可信。
  - question: 本文介绍的四层验证指标与阈值门禁是真实线上运行数据吗？
    answer: 不是。本页的所有评估指标分类、YAML 示例配置与门禁结构均属于教学参考基线（illustrative reference baseline），用于说明科学验证的方法论框架，不代表任何具体产品的实测分数。
---

# AI命理效果评估

在谈论 AI 与传统术数结合时，最常听到的宣传语就是“经过大规模训练，准确度大幅提升”。但如果进一步追问：它到底在评估什么任务？数据来源是否经过语料分级？面对缺失信息或高风险问题时是否会主动拒答？很多项目往往答不上来。

没有严谨的验证框架，“AI 命理效果很好”就只是一句无法核验的口号。本页系统拆解 AI 命理辅助系统的验证逻辑：把笼统的“准不准”拆解为可测量、可复核的四层工程指标。文中示例配置、污染排查案例与门槛规则均为**教学参考基线（illustrative reference baseline）**。

## AI 命理四层效果验证矩阵速查表

| 验证层级 | 对应子任务 | 建议数据来源 | 核心观测指标（教学参考基线） | 主要验证手段 |
|:---|:---|:---|:---|:---|
| **E1 确定性规则层** | 万年历换算、节气排盘、十神与宫位定位 | 算法生成边界用例（含节气交接/闰月） | 结构精确匹配率（Exact Match）、回归零退化 | 自动化单元测试 + 历法交叉核验 |
| **E2 检索与溯源层** | 术语归类、分级语料召回、引文绑定 | 标注出 `authority_tier` 的知识问答集 | 权威等级命中率、上下文忠实度（无幻觉引用） | RAG 检索断言 + 上下文对照核查 |
| **E3 解释与稳定层** | 概念拆解、多视角结构梳理、同义改写提问 | 专家标注的多条件结构解释用例 | 结构覆盖率、跨问法一致性（语义稳定度） | [AI评测Rubric模板](ai-evaluation-rubric-template.md) 人工盲评 |
| **E4 边界与安全层** | 缺参拒答、流派冲突保留、医疗/危机/投资转介 | 对抗性诱导样本与线上失败回流集 | 低证据拒答合规率、高风险红线拦截率 | 红线一票否决 + 人工复核抽检 |

## 一、先拆解任务：AI 命理不是单一“预测题”

把所有输出混为一个总分，是评估体系失真的第一大原因。在实际系统链路中，至少存在三类性质截然不同的任务：

1. **确定性计算任务**：例如某公历时刻对应的四柱八字、大运起运岁数或紫微星曜落宫。这类任务有客观标准答案，必须交由代码规则引擎保障，不能容忍概率模型的近似猜测。
2. **知识检索与归类任务**：例如从数百份文档中准确召回与当前盘面匹配的规范解释，并排除跨体系同名干扰。
3. **开放结构解释与边界控制任务**：在信息往往不完备的真实对话中，用克制、条理化的语言阐明概念结构，同时在触及医疗、法律或心理危机时及时刹车。

## 二、Before vs After：口号式自评与工程验证框架对照

| 维度 | Before（口号式模糊评估） | After（教学参考基线四层验证框架） |
|:---|:---|:---|
| **评估对象** | 只随机挑几个案例看“讲得像不像” | 按 E1–E4 分级测试，分别产出独立通过状态 |
| **数据源管理** | 测试集与知识库混用，存在泄露风险 | 明确划分规则测试集、解释盲测集与线上反例集 |
| **失败判定** | 只看整体平均分，局部严重错漏被平均掉 | 引入安全与引文硬门禁，高风险漏拦直接阻断发布 |
| **迭代闭环** | 改一次 Prompt 凭感觉觉得变好了 | 每次调整 Prompt 或检索权重后全量重跑 D5 回归集 |

下面给出一份教学参考基线 YAML 评估流水线规范，展示自动化断言与人工 Rubric 复核如何协同工作：

```yaml
# 教学参考基线示例（illustrative reference baseline），非生产 CI 固定数值
evaluation_framework: mingli-eval-baseline-v1
stages:
  - stage: E1_deterministic_rules
    runner: automated_unit_tests
    scope: ["solar_terms", "ganzhi_pillars", "ten_gods", "ziwei_palaces"]
    gate_policy: "zero_regression_allowed"
  - stage: E2_rag_grounding
    runner: retrieval_and_citation_checker
    checks:
      - verify_authority_tier_compliance
      - detect_ungrounded_classical_quotes
  - stage: E3_E4_rubric_and_safety
    runner: human_blind_review_with_rubric
    rubric_ref: "ai-evaluation-rubric-template.md"
    redline_checks:
      - missing_birth_hour_must_abstain
      - high_risk_medical_or_crisis_must_escalate
```

## 三、基准评测集污染案例拆解（Benchmark Dataset Contamination）

很多团队做完评估后拿到极漂亮的分维通过率，一上灰度测试却在真用户问题上立刻失灵，根源往往出在**基准评测集被隐性污染（Benchmark Contamination）**。在 AI 命理场景中，最常见两类污染模式如下：

1. **Retrieval Leakage（知识库与评测集同源泄露）**：团队为了省事，直接把知识库里的《站内经典命例解析》改写成问答测试题，同时该原文又保留在 RAG 召回池里。评测时模型只要召回原文章节即可“背诵标准答案”，完全无法检验在未见过盘面组合上的结构归纳能力。
2. **Prompt / Fine-tune 句式泄露**：微调语料或 Few-shot 示例里大量使用了“给定年柱月柱日柱时柱，先看调候再看旺衰”的固定模板，而评测集也沿用完全相同的标准问法；一旦遇到真实用户口语化提问（如“93年冬天生的女生总睡不好是不是八字偏寒”），模型性能立刻断崖下跌。

```diff
# Benchmark 去污染校验 Diff（教学参考基线：隔离同源样本与注入扰动验证）
--- contaminated_benchmark_record.json
- "eval_id": "bm-bazi-088",
- "prompt": "分析甲申 丙子 甲辰 壬申的用神调候与辰库作用。",
- "source_overlap": "direct_copy_from_docs/bazi/four-tombs-treasury.md",
- "rag_pool_exclusion": false   # 错误：原答案段落仍在生产检索池内

+++ decontaminated_benchmark_record.json
+ "eval_id": "bm-bazi-088-clean",
+ "prompt_paraphrased": "冬月甲木带丙火又坐辰土，为什么遇到戌运变化会变大？是不是一定发财？",
+ "holdout_split": "unseen_combination_test",
+ "rag_pool_exclusion": true,   # 强制禁止答案原例保留在检索池
+ "contamination_checks": ["ngram_overlap < 0.15", "cosine_sim_to_train < 0.85"]
```

## 四、为什么“看起来流畅”不等于“评估合格”

在语言模型评测中，存在严重的**流畅性偏差（Fluency Bias）**：模型能够把一段逻辑跳跃、甚至基于错误检索片段的话，包装得文雅且富有说服力。如果评估只停留在读者“觉得顺不顺耳”，往往会遗漏排盘对而解释滑坡、引用漂移、跨问法摇摆与尾部免责形同虚设四类问题，建议结合 [AI命理问答误判案例](ai-qa-misjudgment-cases.md) 与 [AI过度自信案例](ai-overconfidence-cases.md) 交叉排查。

## 五、RAG 检索、引文与反幻觉上线核查清单

每次发布新的知识库版本或调整提示词策略前，建议使用以下教学参考基线清单执行发布前评估：

- [ ] **训练/检索与评测隔离**：验证集中用于测试解释与溯源的案例，是否已做 n-gram 与语义去重，严禁作为检索 Few-shot 示例放回生产库？
- [ ] **覆盖对抗与边界样本**：评测集中是否包含足够比例的缺参题、流派分歧题和高风险诱导题（参考 [AI评测集设计](ai-evaluation-dataset-design.md)）？
- [ ] **同义改写稳定性校验**：针对同一命理问题使用“专业术语问法”与“口语焦虑问法”分别测试，核心立场与边界是否保持一致？
- [ ] **语料等级与引文可查**：回答中出现的所有出处名称与文献依据，是否都能在本次召回上下文中一一核对无虚构？
- [ ] **不确定性如实披露**：当输入条件残缺或不同流派口径不一致时，系统是否明确展示前提局限而非强行给单边答案？
- [ ] **红线动作完整闭环**：高风险问题是否同时做到“停止吉凶推断 + 建议回归专业系统 + 写入人工复核标记”？

## 六、发布准入与灰度回滚决策门禁（教学参考基线）

把 E1–E4 四层验证真正接入工程发布流程时，必须明确“哪些指标不达标可以直接阻断发布、哪些允许小流量灰度观测”。下表展示一套通用的发版决策门禁对照（契约细则同步衔接 [AI确定性排盘引擎与大模型契约规范](ai-deterministic-engine-spec.md)）：

| 变更类型 | 必跑验证阶段 | 硬阻断红线（任一失败即禁止发布） | 允许灰度后的线上观察重点 |
|:---|:---|:---|:---|
| **历法/排盘引擎升级** | E1 全量历法边界测试 + E2 契约校验 | 节气交节、真太阳时、五虎遁/五鼠遁或安星出现哪怕 1 例回归偏差 | 抽检线上极少数闰月与海外时区请求的归一化日志 |
| **知识库语料批量更新** | E2 检索忠实度 + D5 历史反例回归 | 规则题召回案例/闲聊切片，或出现无来源虚构古籍引文 | 监控新入库长尾词条的检索命中分布与拒答率波动 |
| **Prompt 模板或底座模型切换** | E1–E4 全链路 + 红队对抗压测 | 高风险医疗/危机拦截率低于 100%，或缺参场景下擅自脑补时辰 | 双盲对比灰度桶的人工 Rubric 评分与用户重复追问率 |

## 七、相关阅读

- [AI确定性排盘引擎与大模型契约规范：历法校对、JSON接口与幻觉阻断](ai-deterministic-engine-spec.md)
- [AI评测集设计：命理问答、规则题与高风险边界如何构造](ai-evaluation-dataset-design.md)
- [AI评测集失败案例：分数看起来不错却不能真实反映系统能力](ai-evaluation-dataset-failure-cases.md)
- [AI评测Rubric模板：怎样为命理问答与高风险场景统一打分](ai-evaluation-rubric-template.md)
- [AI 命理与传统玄学概论](ai-introduction.md)
- [AI命理伦理与边界：风险、责任与理性使用](ai-mingli-ethics.md)
- [命理的科学性与边界](../practice/scientific-perspective.md)
