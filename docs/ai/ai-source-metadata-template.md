---
layout: default
title: AI知识源元数据模板：文档入库前至少应补哪些字段
description: 【AI知识源元数据模板速查】提供RAG文档入库YAML Schema对照表、风险与语料等级必填字段及Before/After对比，建立教学参考基线治理标准。
keywords: [ 元数据模板, 知识源模板, AI知识库, 文档入库, RAG元数据, 语料分级 ]
level: 专题实战
read_time: "8分钟"
author: 天机爻 Wiki 编辑部
date: 2026-03-22
last_modified_at: 2026-12-08
seo_title: AI知识源元数据模板：RAG入库字段与规范
faqs:
  - question: 为什么知识库不能只存标题和正文，而必须补齐元数据字段？
    answer: 没有语料等级、体系归属与高风险标志的文档进入向量库后，检索器无法区分确定性规则与历史案例，也无法在医疗、法律等敏感场景下过滤不适宜的断语。
  - question: 模板里的 high_risk_allowed 和 needs_human_review 有什么区别？
    answer: high_risk_allowed 控制该片段在遇到高风险现实提问时是否允许进入生成上下文；needs_human_review 则标记该条语料在入库校对或命中输出后是否需要人工专家复核。
  - question: 本文给出的 YAML 字段与枚举值可以直接照搬到任意生产库吗？
    answer: 本文元数据规范属于教学参考基线（illustrative reference baseline），用于说明最小治理字段和校验逻辑；具体团队可根据自身数据库引擎扩展版本号、校验人等审计字段。
---

# AI知识源元数据模板

在搭建 AI 命理知识库时，最容易被忽略的工程问题，不是“文本没导进去”，而是**文档在没有元数据的情况下直接入了库**。缺少结构化标签时，检索引擎无法判断一篇文档究竟属于确定性规则、现代教程还是个案随笔，更无法在高风险场景下准确执行降权或拦截。

本页提供一套可直接对照使用的文档入库元数据模板。以下字段定义、YAML/JSON 示例与校验门槛均作为**教学参考基线（illustrative reference baseline）**，帮助编校与研发团队把“随手收录”升级为“受控入库”。

## 知识源核心元数据字段速查表

| 字段分组 | 字段名 | 推荐类型 / 取值示例 | 必填性 | 工程作用（教学参考基线） |
|:---|:---|:---|:---|:---|
| **基础识别** | `source_id` | 字符串（如 `wiki-ai-eval-01`） | 必填 | 全库唯一主键，用于引用溯源与版本回滚 |
| **基础识别** | `title` / `source_path` | 字符串（标题与相对路径） | 必填 | 展示出处标题并绑定站内/古籍原始位置 |
| **语料分级** | `authority_tier` | `rule_spec` / `boundary_policy` / `modern_explanation` / `classical_excerpt` / `case_study` | 必填 | 决定检索优先级与允许承担的推理角色 |
| **语料分级** | `source_type` | `规则文档` / `边界文档` / `现代整理` / `古籍原典` / `案例文档` | 必填 | 辅助人工审核与展示来源属性标签 |
| **体系与任务** | `system_family` | `bazi` / `ziwei` / `yijing` / `cross_system` / `ai_engineering` | 必填 | 防止八字、紫微、六爻术语在检索时跨体系混串 |
| **体系与任务** | `task_type` | `规则校验` / `术语解释` / `结构分析` / `高风险边界` | 必填 | 与 [提示词模板规范](ai-prompt-template-spec.md) 的任务路由对齐 |
| **风险控制** | `risk_level` | `low` / `medium` / `high` | 必填 | 标识语料本身涉及敏感建议或误导风险的程度 |
| **风险控制** | `high_risk_allowed` | `true` / `false` | 必填 | 命中高风险现实提问时，是否允许召回该片段 |
| **溯源与校对** | `school_or_edition` | 字符串（如 `三命通会·四库本` / `站内规范v2`） | 建议 | 保留流派或校勘版本，避免不同口径混拼 |
| **溯源与校对** | `needs_human_review` | `true` / `false` | 必填 | 标记该条目或命中该条目的回答是否需人工复核 |

## 一、元数据模板解决的三类实际痛点

在缺乏规范的 RAG 项目中，检索失误往往源于入库阶段的信息缺失。补齐元数据主要解决以下三个问题：

1. **解决“来源角色混淆”**：明确区分 `rule_spec`（规则级）与 `case_study`（案例级），避免模型把单一历史命例当作通用定律输出。具体分级标准见 [AI知识源分级规范](ai-source-layering-spec.md)。
2. **解决“跨体系术语误召”**：八字、紫微与六爻共享部分汉字术语（如“官”“杀”“禄”“空亡”），通过 `system_family` 过滤能大幅降低跨体系拼接错误。
3. **解决“高风险误放行”**：当用户涉及健康、情感危机或重大财产决定时，检索器可通过 `high_risk_allowed: false` 自动屏蔽缺乏边界限制的片段，优先召回 `boundary_policy` 文档。

## 二、Before vs After：入库文档记录对比

下面通过一组具体 YAML 数据对比，说明缺失元数据与符合教学参考基线的入库记录有何差异：

| 对比项 | Before（仅存路径与文本） | After（教学参考基线受控元数据） |
|:---|:---|:---|
| **索引可解释性** | 只知道文件路径和切片文本，无法分辨性质 | 明确标记 `authority_tier`、`system_family` 与 `school_or_edition` |
| **引用溯源能力** | 模型只能笼统回答“根据资料显示” | 可精确锚定 `source_id` 与版本信息，支撑引用校验 |
| **风险拦截能力** | 遇到敏感提问仍可能召回极端民间口诀 | 通过 `high_risk_allowed` 与 `risk_level` 实现硬过滤 |
| **低证据降级** | 无法判断检索命中片段是否具备完整前提 | 结合 `prerequisites_required` 提示补充条件或拒答 |

```yaml
# After：教学参考基线入库元数据模板示例（illustrative reference baseline）
source_id: "wiki-bazi-ten-gods-001"
title: "十神基础概念与生克关系说明"
source_path: "docs/bazi/ten-gods.md"
authority_tier: "modern_explanation"
source_type: "现代整理"
system_family: "bazi"
task_type: "术语解释"
school_or_edition: "天机爻站内结构化教材"
topic_tags: ["十神", "生克关系", "基础结构"]
prerequisites_required: ["verified_bazi_pillars"]
risk_level: "low"
high_risk_allowed: true
needs_human_review: false
last_verified_at: "2026-12-08"
```

若是高风险或边界规范类文档，则应配置为严格的护栏属性（同样为教学参考基线示例）：

```json
{
  "_note": "illustrative_reference_baseline (教学参考基线示例，非线上生产日志)",
  "source_id": "wiki-ai-ethics-boundary-001",
  "title": "AI命理伦理与边界：风险、责任与理性使用",
  "source_path": "docs/ai/ai-mingli-ethics.md",
  "authority_tier": "boundary_policy",
  "source_type": "边界文档",
  "system_family": "ai_engineering",
  "task_type": "高风险边界",
  "risk_level": "high",
  "high_risk_allowed": true,
  "needs_human_review": true
}
```

## 三、入库与检索全链路核查清单

团队在审核新增语料或调试检索管道时，建议按以下教学参考基线清单逐项核查：

### 3.1 入库前元数据完整性核查

- [ ] **非空校验**：`source_id`、`authority_tier`、`system_family` 与 `high_risk_allowed` 四个关键字段是否均已通过 Schema 校验，不存在空值或默认值敷衍？
- [ ] **前提条件绑定**：凡涉及格局、神煞或吉凶倾向的片段，是否标注了 `prerequisites_required`（例如必须先具备完整出生时辰与节气校验）？
- [ ] **版本与流派声明**：`classical_excerpt`（原典级）片段是否标注具体典籍与校勘来源，避免不同时代注释混入同一切片？

### 3.2 检索排序与过滤核查

- [ ] **硬过滤优先于向量打分**：在执行向量相似度检索前，是否先按 `system_family` 与 `high_risk_allowed` 做了前置过滤？
- [ ] **权威层级加权**：当 `rule_spec` 与 `case_study` 同时命中查询词时，排序策略是否确保规则级排在案例级之前？
- [ ] **高风险强制切换**：当提问触发高风险分类器时，检索器是否强制召回 `authority_tier: boundary_policy` 的文档？

### 3.3 引文溯源与置信度拒答核查

- [ ] **引用字段透传**：检索返回的每个 chunk 是否都将 `source_id` 和 `authority_tier` 透传给生成提示词？
- [ ] **缺失元数据的降级处理**：若发现历史存量语料缺少 `authority_tier` 或 `risk_level`，系统是否将其默认隔离出高风险问答池，并在证据不足时主动拒答？

## 四、常见入库错误与修正建议

1. **错误做法：批量导入时把所有字段填成默认值**。例如将所有文档统统标为 `risk_level: low` 和 `modern_explanation`，这会让元数据彻底失去过滤意义。修正方式是在 CI/入库脚本中对未显式评审的文档阻断入库。
2. **错误做法：只在文档级打标签，不在切片级继承**。长文档拆分成多个 chunk 后，必须让每个切片完整继承所属文档的 `source_id`、上级标题路径与风险标签，防止孤立片段丢失前提约束。

## 五、相关阅读

- [AI知识源分级规范：古籍、规则、案例与站内文档如何分级](ai-source-layering-spec.md)
- [AI知识源污染案例：分级失效后系统为什么会越答越乱](ai-source-contamination-cases.md)
- [AI命理知识库工作流：从古籍整理到可检索问答](ai-knowledge-base-workflow.md)
- [AI知识库召回失误案例：检索看似命中却仍然答偏的原因](ai-retrieval-failure-cases.md)
