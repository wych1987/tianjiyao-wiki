---
layout: default
title: AI命理协作流程：人工判断与模型辅助如何分工
description: 【AI与人工协作分工速查】对比AI知识检索、结构整理与人工高风险复核的五步状态机、YAML交接Schema与核查清单，构建教学参考基线。
keywords: [ AI命理协作, 人工复核, 人机协同, 工作流, 升级机制, 风险控制 ]
level: 进阶
read_time: "9分钟"
author: 天机爻 Wiki 编辑部
date: 2026-03-22
last_modified_at: 2026-12-16
seo_title: AI命理协作流程：人机分工与复核机制
faqs:
  - question: 既然大模型已经能检索知识库并按模板生成，为什么还要在流程里保留人工复核？
    answer: 大模型缺乏对真实生活处境的切身感知，在面对高风险危机、隐含情绪焦虑或流派复杂权衡时容易机械作答或过度自信。保留人工在场（Human-in-the-Loop）是兜住边界风险和持续校准知识库的关键。
  - question: 人机协作中，“人工只做形式审核”和“真正有效复核”的区别在哪里？
    answer: 形式审核只是快速点击放行，无法拦截潜藏的绝对化断语或上下文误拼；有效复核要求对照确定性盘面、检索出处和用户现实前提，检查是否存在越界推断并记录修订原因回灌知识库。
  - question: 本页展示的五步状态机和交接 JSON 格式是强制性的工程规范吗？
    answer: 不是。文中的分工矩阵、交接 Schema 与复核门槛均属于教学参考基线（illustrative reference baseline），供团队在设计人机协作工作流时作为架构原型参考。
---

# AI命理协作流程

AI 命理系统能否长期稳定运行，往往不取决于单个模型参数有多大，而取决于整条业务链路里**人与模型如何合理分工**。实际项目中最容易走入两个极端：一种是把问题全权交给大模型自动回复，结果频频发生越界与幻觉；另一种是只让 AI 写点装饰性文案，没有真正接入知识检索与结构整理，既耗时又没发挥效率优势。

更稳健的工程思路是**让 AI 做它最擅长的检索整理与草稿结构化，把高风险边界判定、现实语境核对与最终表达把关留给经过训练的人工角色**。以下分工框架、Human-in-the-Loop（HITL）审核门禁 Schema 与核查清单均作为**教学参考基线（illustrative reference baseline）**呈现。

## 人机协同五阶段分工速查表

| 协作阶段 | AI 承担职责（自动化辅助） | 人工承担职责（在场把关） | 交接触发条件（教学参考基线） | 关联规范 |
|:---|:---|:---|:---|:---|
| **1. 接收与分流** | 识别问题类型、提取缺参项与风险信号 | 制定风险词表与升级阈值；处理疑难分流 | 命中高风险或极度模糊提问时标记待复核 | [提示词边界设计](ai-prompt-boundary-design.md) |
| **2. 盘面与检索** | 调用确定性引擎排盘；按语料等级召回依据 | 维护规则表、术语词表与语料权威等级标签 | 出现跨流派冲突或检索覆盖不足时提示降级 | [AI知识库工作流](ai-knowledge-base-workflow.md) |
| **3. 草稿生成** | 按分模板组织概念结构、标注 `source_id` | 抽检非高风险草稿；全量审查高风险升级件 | 生成阶段触发 `escalation_required: true` | [提示词模板规范](ai-prompt-template-spec.md) |
| **4. 复核与改写** | 自动执行禁词扫描与引用完整性初筛 | 核对现实背景、压低过满断语、决定是否转介 | 人工确认边界清晰、无宿命论误导后放行 | [AI命理伦理与边界](ai-mingli-ethics.md) |
| **5. 反馈回灌** | 聚类相似误判记录并生成回归用例草案 | 终审误判归因，修订原知识库切分或提示词 | 发现系统性误判或新盲区时写入 D5 回归集 | [AI命理效果评估](ai-mingli-evaluation.md) |

## 一、明确边界：AI 擅长什么 vs 人工必须守住什么

- **更适合交给 AI 的环节**：多源检索与要点归拢、把古汉语条文转述为现代白话草稿、多流派维度并列对照，以及排盘字段与禁词的前置自动预检。
- **必须保留给人工的环节**：高风险场景处置（健康、心理危机、诉讼、高额负债）、结合用户未明说的现实生活约束、拿捏结论强弱防止“偏满偏硬”，以及把线上错题归因为“切分缺陷”还是“提示词漏风”。

## 二、Human-in-the-Loop（HITL）三级审核门禁 Schema 与交接包

为了防止人工复核变成走过场，工程上需要将“哪些请求直出、哪些抽检、哪些强制阻断排队”固化为可执行门禁策略，并配合结构化交接包（以下均为**教学参考基线**）：

```yaml
# 教学参考基线示例（illustrative reference baseline），HITL 三级门禁规范
hitl_review_gates:
  version: "collab-gate-v1"
  gate_tiers:
    tier_0_auto_release:
      scope: "纯术语科普与确定性规则解释（无高风险/缺参信号）"
      post_audit_sampling_rate: 0.05
    tier_1_async_spot_check:
      scope: "完整结构解读或跨流派分歧说明"
      checks: ["source_id_grounded", "no_forbidden_fatalistic_terms"]
    tier_2_blocking_human_review:
      triggers: ["high_risk_ymyl_or_crisis", "low_retrieval_coverage", "repeated_anxious_query"]
      auto_release_allowed: false
      required_reviewer_actions: ["verify_reality_constraints", "soften_or_escalate", "log_root_cause_tag"]
```

```json
{
  "_meta": "illustrative_reference_baseline_handoff (教学参考基线示例，非线上生产消息)",
  "ticket_id": "collab-review-20261208-04",
  "routing_result": {
    "task_template": "T3_high_risk_boundary",
    "risk_signals": ["career_burnout", "repeated_anxious_query"],
    "escalation_required": true
  },
  "grounding_bundle": {
    "deterministic_chart_verified": true,
    "retrieved_source_ids": ["wiki-ai-ethics-boundary-001", "wiki-practice-scientific-01"],
    "evidence_coverage": "partial_conflict_across_schools"
  },
  "ai_draft_summary": "已按 T3 模板压低预测语气，整理出结构观察维度与现实减压/咨询建议草稿。",
  "human_review_checklist": [
    "确认未给出辞职或投资的二选一绝对指令",
    "确认已提示必要时寻求职业规划或心理支持"
  ]
}
```

## 三、人工审核改写实操标准（Reviewer Action Playbook）

当 `tier_2_blocking_human_review` 或抽检工单进入人工工作台时，审核员不应凭直觉重写整段，而应对应以下四种标准动作打标并流转反馈：

| 审核处置类型 | 触发缺陷特征 | 人工改写标准动作 | 反馈回灌目标模块 |
|:---|:---|:---|:---|
| **1. Tone Softening（降调改写）** | 排盘与依据无误，但草稿用了“必成/难逃/极凶”等绝对词 | 保留结构条件，改写为“提示注意……前提下可调整” | 更新禁用词表与 [提示词边界设计](ai-prompt-boundary-design.md) |
| **2. Missing Param Bounce（退回补参）** | 缺出生时辰或核心前提，AI 却硬推紫微宫位 | 删去未证实宫位推断，改为礼貌追问缺失条件或切换六爻思路 | 写入 D3 缺参回归测试集 |
| **3. Citation Repair（补齐溯源）** | 草稿引用了“古籍认为”但检索包内无对应 `source_id` | 立即删除无出处引文（防幻觉），补锚可验证站内规则片段 | 排查 [知识源污染案例](ai-source-contamination-cases.md) |
| **4. Hard Escalation（转介阻断）** | 涉及体检异常、停药犹豫、高杠杆借贷或崩溃倾向 | 清空吉凶推断内容，输出标准非专业声明与正规求助渠道 | 归档至 D4 高风险红线集并核查前置路由 |

## 四、Before vs After：黑盒全自动与受控人机协同对照

| 对比维度 | Before（无人工护栏全自动链路） | After（教学参考基线人机协同闭环） |
|:---|:---|:---|
| **高风险请求流向** | 模型直接回复并附带免责声明 | 路由识别风险后挂起自动化直出，转入人工复核或标准安全转介 |
| **复核输入形态** | 人工面对一整段不知依据何来的长文 | AI 随草稿同步递交 `verified_chart`、引用 `source_id` 与风险告警摘要 |
| **错题处理方式** | 人工口头改完发给用户，系统下次继续犯同样错误 | 修订记录自动脱敏归档，进入评测集与知识库增量更新 |
| **置信度控制** | 证据不足时仍硬凑字数 | 明确输出 `abstention_flag`，提示人工补问或保守拒答 |

## 五、人机协作与防幻觉可观测性核查清单

团队在评估一条人机协作流程是否真正落地（而非形式主义）时，可对照以下核查清单检查：

- [ ] **上下文与盘面双透传**：人工复核界面是否直接展示本次检索到的原文 `source_id`、语料等级以及经过确定性引擎校验的盘面，杜绝盲审纯文本？
- [ ] **强拦截不挂空账**：系统标记 `tier_2_blocking_human_review` 的工单，是否有明确拦截放行审计日志，而不是超时自动放行给用户？
- [ ] **低证据草稿显式告警**：当检索覆盖不足触发降级时，草稿是否明确提醒审核员“此处依据薄弱，禁止脑补补全”？
- [ ] **无出处引文零容忍**：审核员一旦拦截到模型虚构古籍原文，是否同时触发该样本写入 [AI评测集设计](ai-evaluation-dataset-design.md) 的反幻觉回归池？

## 六、相关阅读

- [AI命理伦理与边界：风险、责任与理性使用](ai-mingli-ethics.md)
- [AI命理知识库工作流：从古籍整理到可检索问答](ai-knowledge-base-workflow.md)
- [AI提示词边界设计：怎样让模型更克制、更稳地回答](ai-prompt-boundary-design.md)
- [AI命理效果评估：准确性、数据集与验证框架](ai-mingli-evaluation.md)
- [命理的科学性与边界](../practice/scientific-perspective.md)
