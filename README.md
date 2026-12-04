# Spec 使用说明

本目录是 Flutter App 与 Taro 小程序两端的**单一事实源**。任何行为变更，必须先改这里，再改代码。

> 本文件放置路径：`spec/README.md`。下方图表使用 Mermaid 编写，GitHub、GitLab 等平台可直接渲染。

---

## 1. 目标

- 两端对同一模块的实现**行为一致**，差异必须显式登记。
- 能机器生成、机器验证的内容，不依赖人或 AI 去"理解文档"。
- 文档只负责机器无法表达的部分：流程、交互意图、状态、平台差异。

---

## 2. 目录结构

```
spec/
├── README.md              # 本文件
├── _shared/               # 通用约定（术语、状态、交互）
├── modules/               # 每个模块一份 Spec
├── fixtures/              # 数据转换的输入/输出用例
├── contracts/             # 接口契约（OpenAPI）
├── tokens/                # Design Tokens
├── i18n/                  # 文案源文件
└── platform-diff.md       # 平台差异汇总
```

---

## 3. 整体架构

绿色部分由工具生成，不经过 AI 理解；紫色部分由 AI 按 Spec 实现，再由测试与审查把关。

```mermaid
flowchart TB
    subgraph SPEC["spec/ 单一事实源"]
        direction TB
        subgraph GEN["机器生成，不依赖 AI"]
            direction LR
            C1["接口契约<br/>OpenAPI → Dart / TS"]
            C2["Design Tokens<br/>颜色 字号 间距"]
            C3["文案 i18n<br/>统一生成资源"]
        end
        subgraph AIL["AI 实现 + 测试验证"]
            direction LR
            S1["共享测试向量<br/>fixtures 输入 → 期望输出"]
            S2["模块 Spec + Figma<br/>状态 · 交互 · 验收场景"]
        end
    end

    APP["Flutter App<br/>Dart · 生成物 + 手写实现"]
    MINI["Taro 小程序<br/>TypeScript · 生成物 + 手写实现"]
    CI["CI 校验<br/>生成物无 diff · fixtures 双端通过 · 版本对齐"]

    SPEC -->|"生成 / 引用"| APP
    SPEC -->|"生成 / 引用"| MINI
    APP --> CI
    MINI --> CI

    classDef gen fill:#E1F5EE,stroke:#0F6E56,color:#085041;
    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#3C3489;
    classDef neutral fill:#F1EFE8,stroke:#5F5E5A,color:#444441;
    class C1,C2,C3 gen;
    class S1,S2 ai;
    class APP,MINI,CI neutral;
```

---

## 4. 变更流程

新增功能或修改已有模块，都走同一条流程。

```mermaid
flowchart TD
    A["修改 Spec<br/>version +1，补 fixtures"] --> B["Spec 评审<br/>产品 + 两端开发"]
    B --> C1["Flutter 实现<br/>AI 按 Spec 生成"]
    B --> C2["Taro 实现<br/>AI 按 Spec 生成"]
    C1 --> D["独立审查<br/>spec-review 对照编号"]
    C2 --> D
    D --> E["CI 自动测试<br/>单元 · fixtures · 版本"]
    E -->|"通过"| F["双端验收<br/>按 A-xx 逐条，两端对照"]
    E -->|"不通过"| C1
    E -->|"不通过"| C2
    F -->|"通过"| G["合并并发布<br/>更新 manifest，灰度观察"]
    F -->|"实现问题"| C1
    F -->|"实现问题"| C2
    F -->|"Spec 有歧义"| A

    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#3C3489;
    classDef auto fill:#E1F5EE,stroke:#0F6E56,color:#085041;
    classDef human fill:#F1EFE8,stroke:#5F5E5A,color:#444441;
    class C1,C2,D ai;
    class E auto;
    class A,B,F,G human;
```

图例：紫色 = AI 参与，绿色 = 自动校验，灰色 = 人工把关。

### 各步骤说明

| 步骤 | 内容 | 产出 |
|---|---|---|
| 修改 Spec | 按模板修改对应模块；影响行为则 `version` +1；同步补充 fixtures 与验收场景 | Spec 变更 PR |
| Spec 评审 | 重点检查歧义、状态与边界是否完整、两端是否都能实现、数据映射是否清楚 | 评审结论记录在 PR |
| 两端实现 | AI 只读取对应模块 Spec、`_shared`、fixtures 和契约，不参照另一端代码 | 两端代码 + 更新 manifest |
| 独立审查 | 在新的上下文中，对照 S / I / A 编号检查遗漏项和多余行为 | 差异清单 |
| CI 自动测试 | 生成物无 diff、lint、单元测试（含 fixtures）、组件测试、版本校验、构建检查 | 通过 / 失败 |
| 双端验收 | 按 Spec 的 A-xx 验收场景在真机或模拟器逐条走查，两端并排对照 | 验收记录 |
| 合并并发布 | 合并后更新 `implemented` 版本，按灰度策略发布并观察 | 上线版本 |

### 回路说明

- **CI 或验收发现实现问题**：回到两端实现，修复后重新走审查与测试。
- **验收发现 Spec 本身有歧义**：回到"修改 Spec"，不能只改代码，否则两端会再次出现偏差。

### 关于分支与发布模型

上图按"PR 先过 CI，再验收，再合并"绘制，前提是每个 PR 都能产出可验收的测试包。

如果团队无法做到，可改为"合并到 develop 分支 → CI → 测试包 → 验收 → 进入发布分支"。无论哪种模型，**Spec 版本校验和 fixtures 测试都应在 PR 阶段运行**，以便最早发现两端不同步。

---

## 5. 约定

### 版本号

- 任何影响行为、状态、交互、数据规则的修改：`version` +1。
- 仅修正错别字或补充说明、不影响行为：不升版本。
- 版本号只增不减。

### 编号

| 前缀 | 含义 |
|---|---|
| S-xx | 页面状态 |
| I-xx | 交互规则 |
| A-xx | 验收场景 |
| D-xx | 平台差异 |

编号在模块内唯一，已使用的编号不复用；废弃时标注"已废弃"，不删除后重排。

### 平台差异

- 默认两端完全一致。
- 需要不同时，只能写在模块 Spec 的"平台差异"章节，并说明原因和影响端。
- 定期复查差异清单，争取消除。

### 禁止事项

- 禁止只改代码、不改 Spec。
- 禁止手改生成物（接口模型、样式变量、文案资源）。
- 禁止在 Spec 中复制接口字段定义和文案原文，应引用契约与文案 key。
