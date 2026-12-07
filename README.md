# Spec 使用说明

本目录是 Flutter App 与 Taro 小程序两端的**单一事实源**。任何行为变更，必须先改这里，再改代码。

这个独立仓库存放共享规范。Flutter 和 Taro 在各自仓库实现，可通过同一个 Spec 提交 SHA 引用本仓库。

## 本地 API 校验

日常读写 Spec 直接使用 Markdown、YAML 和 JSON 文件。Node.js 用于运行 API 校验和可执行 Spec 验收，建议使用 Node.js 22.12 或更新版本。

以下命令均在 Spec 仓库根目录运行。首次运行或依赖锁文件更新后执行 `npm ci`。

```sh
npm ci
npm run check:api
```

改完接口定义后运行 `npm run check:api`。命令检查 OpenAPI YAML 及其引用，并用 JSON Schema 校验请求、响应示例和 SSE 数据帧。接口入口和编写规则见 [API 索引](api/README.md)。

## Spec 草稿校验

新增或修订 Spec 用例后，在本仓库根目录运行 `npm run check:spec`。首次运行或依赖锁文件更新后先执行 `npm ci`。命令扫描 `features/`、`pages/` 和 `_shared/` 下的 `fixtures/cases.json`，检查每条用例是否包含 `input` 和 `expected`，以及其验收编号是否出现在所属 README 中。Node 测试覆盖归一化房源输入、推荐筛选顺序、断流轮询参考函数的逐帧输出、单卡转换和共享规则。端侧验收入口见各 Spec 及[草稿交付自检](_shared/authoring.md#草稿交付自检)。

## 单卡转换验收

修改房源推荐卡片的转换规则后，从 Spec 仓库根目录运行 `npm run check:card-view`。首次运行或依赖锁文件更新后先执行 `npm ci`。命令校验归一化房源输入并核对生成的 `CardView`。[房源推荐卡片 Spec](features/chat-messages/assistant-reply/property-recommendations/README.md#数据转换)

## 双端公共能力验收

修改金额、面积区间、户型格式化或房源认证解析时，从 Spec 仓库根目录运行 `npm run check:shared`。命令用 Node.js 执行参考实现并核对共享用例的预期结果。Flutter 与 Taro 接入时用同一组用例验证各自的公共工具。 [格式化契约](_shared/formatting/README.md) · [房源认证解析契约](_shared/certification/README.md)

地图等页面的操作结果提示可引用[共享轻提示](_shared/toast/README.md)。其中收录双端现有入口，以及 HTML 原型可直接引用的样式和脚本。

## 先跑通对话到评审

在 Codex 中以本仓库为项目目录开启会话，直接描述需求，或通过技能选择器调用 `spec-new`、`spec-update`。例如：

> 根据小程序的 `620e3f8` 和 `067afe6` 起草 AI 回复房源推荐卡片 Spec。把展示、金额和面积解析、区县缓存更新写进验收，列出 Flutter 待同步项，等我确认。

Codex 会按职责选用功能、页面或组件模板。新建和修订都按[草稿交付自检](_shared/authoring.md#草稿交付自检)核对本次内容，再给出草稿、行为变更、平台差异、验收用例和待决问题。你可以继续提修改意见，或回复“确认这版推荐卡片 Spec”。开始实施时，再明确说“按已确认的推荐卡片 Spec 同步 Flutter”。也可以在一句话里同时确认并明确要求执行。

当前试点覆盖起草、修订和人工确认。从 [Home](pages/home/README.md) 进入消息区。[AI 回复](features/chat-messages/assistant-reply/README.md)定义推荐列表和回复区块联动，[房源推荐卡片](features/chat-messages/assistant-reply/property-recommendations/README.md)定义单卡展示。Flutter 按小程序已完成的行为同步。目录和评审规则见 [CLAUDE.md](CLAUDE.md)。完整流程及后续接入内容见[方案说明](双端同步方案说明.md)。

组件需要独立记录接口、视觉基线和验收时，按[组件 Spec 的职责边界](_shared/authoring.md#组件-spec-的职责边界)使用[组件模板](templates/component.md)，在所属功能目录下编写。房源推荐卡片可作为完整样例。

从对应 Spec 顶部可以查看规范确认状态、双端实现版本和各自的验收结果。Agent 在端侧测试和独立审查通过后记录 `coded`，在同版双端验收经人工确认后记录 `accepted`。字段及更新规则见[双端验收状态](CLAUDE.md#双端验收状态)。

---

## 1. 目标

- 两端对同一功能和页面的实现**行为一致**，差异必须显式登记。
- 能机器生成、机器验证的内容，不依赖人或 AI 去"理解文档"。
- 文档只负责机器无法表达的部分：流程、交互意图、状态、平台差异。

---

## 2. 目录结构

每个功能和页面各用一个目录，入口为 `README.md`。子功能放在所属功能目录下，由上一级 README 链接。页面通过相对链接引用功能，定义入口与页面组合。新增验收数据时放进所属功能或页面的 `fixtures/`。

```
spec/
├── AGENTS.md              # AI 工作入口
├── CLAUDE.md              # 仓库工作指南和人工确认要求
├── .agents/skills/        # spec-new、spec-update
├── README.md              # 本文件
├── package.json           # API 和 Spec 验收命令与依赖
├── api/                   # 共用接口索引及调用、载荷、错误说明
├── assets/                # 视觉参考共用的图标与品牌素材
├── templates/             # 功能、页面和组件模板
├── _shared/               # 通用约定和双端公共能力
│   ├── formatting/        # 金额、面积区间、户型
│   ├── certification/     # 房源认证解析
│   └── toast/             # 轻提示与共享原型资源
├── features/
│   └── chat-messages/
│       ├── README.md
│       ├── message-data/
│       │   ├── README.md # 推荐取数、归一化与恢复数据组装
│       │   ├── fixtures/
│       │   └── schemas/
│       └── assistant-reply/
│           ├── README.md # AI 回复与推荐列表
│           ├── fixtures/ # 气泡和推荐列表的验收用例
│           └── property-recommendations/
│               ├── README.md # 单卡数据与展示
│               ├── design/ # 卡片参考页、预览图及专属素材
│               └── fixtures/
└── pages/
    └── home/
        └── README.md
```

接口契约见 [API 索引](api/README.md)，Taro、Flutter 和 HTML 的尺寸换算见[跨端视觉尺寸](_shared/authoring.md#跨端视觉尺寸)。Design Tokens 和文案资源接入时，分别放在根目录的 `tokens/` 和 `i18n/`。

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
            S2["功能和页面 Spec + Figma<br/>状态 · 交互 · 验收场景"]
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

新增功能、修改行为或重构模块，从 Spec 草稿和人工评审开始。

```mermaid
flowchart TD
    A["对话起草或修订 Spec<br/>补验收场景与适用的 fixtures"] --> B["人工确认 Spec<br/>明确授权开始实施"]
    B -->|"需要修改"| A
    B -->|"已确认并授权"| C1["Flutter 实现<br/>按已确认的 Spec"]
    B -->|"已确认并授权"| C2["Taro 实现<br/>按已确认的 Spec"]
    C1 --> D["独立审查<br/>spec-review 对照编号"]
    C2 --> D
    D --> E["CI 自动测试<br/>单元 · fixtures · 版本"]
    E -->|"通过"| F["双端验收<br/>按 A-xx 逐条，两端对照"]
    E -->|"不通过"| C1
    E -->|"不通过"| C2
    F -->|"通过"| G["合并并发布<br/>灰度观察"]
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
| 起草或修订 Spec | 按模板形成草稿，补验收场景与适用的 fixtures；已确认的行为变更提升版本 | 待确认的 Spec |
| Spec 评审 | 用户确认当前草稿及相关 fixtures，明确授权后方可开始实施 | 对话或 PR 中可定位的确认记录 |
| 两端实现 | 读取已确认的 Spec、共享约定、fixtures、契约和本端代码，以已确认的行为为准 | 两端代码与测试；接入后更新本端 manifest |
| 独立审查 | 在新的上下文中，对照 S / I / A 编号检查遗漏项和多余行为 | 差异清单 |
| CI 自动测试 | 生成物无 diff、lint、单元测试（含 fixtures）、组件测试、版本校验、构建检查 | 通过 / 失败 |
| 双端验收 | 按 Spec 的 A-xx 验收场景在真机或模拟器逐条走查，两端并排对照 | 验收记录 |
| 合并并发布 | 确认各端采用的 Spec 与测试结果，按灰度策略发布并观察 | 上线版本 |

### 回路说明

- **CI 或验收发现实现问题**：回到两端实现，修复后重新走审查与测试。
- **验收发现 Spec 本身有歧义**：回到"修改 Spec"，不能只改代码，否则两端会再次出现偏差。

### 关于分支与发布模型

上图按"PR 先过 CI，再验收，再合并"绘制，前提是每个 PR 都能产出可验收的测试包。

如果团队无法做到，可改为"合并到 develop 分支 → CI → 测试包 → 验收 → 进入发布分支"。无论哪种模型，**Spec 版本校验和 fixtures 测试都应在 PR 阶段运行**，以便最早发现两端不同步。

---

## 5. 约定

### 版本号

从已确认版起草行为变更时递增一次，同一份草稿继续修订沿用目标版本。详见[版本与追溯](CLAUDE.md#版本与追溯)。跨会话交接时，给出包含本次确认文件及其依赖的 Spec 提交 SHA，并列明已确认的 Spec 与 fixtures 范围；同一提交内的其他草稿按各自状态推进。[确认与实施授权](CLAUDE.md#对话与人工确认)

### 编号

| 前缀 | 含义 |
|---|---|
| S-xx | 页面状态 |
| I-xx | 交互规则 |
| A-xx | 验收场景 |
| D-xx | 平台差异 |

编号在每份 Spec 内唯一，已使用的编号不复用；废弃时标注"已废弃"，不删除后重排。

### 平台差异

- 默认两端完全一致。
- 需要不同时，在所属 Spec 的"平台差异"章节说明原因和影响端。
- 定期复查差异清单，争取消除。

### 禁止事项

- 改变约定行为前，先修订 Spec 并重新确认。保持约定行为的重构可沿用已有版本。
- 禁止手改生成物（接口模型、样式变量、文案资源）。
- 禁止在 Spec 中复制接口字段定义和文案原文，应引用契约与文案 key。
