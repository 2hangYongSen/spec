# Spec 仓库工作指南

本仓库存放 Flutter App 与 Taro 小程序的共享行为规范。相邻客户端仓库为 `../orion_app` 和 `../miniprogram`。编写时使用[功能模板](templates/feature.md)、[页面模板](templates/page.md)和[组件模板](templates/component.md)，并遵循[共享编写核心规则](_shared/authoring.md#核心规则)。

## 维护仓库 README

- 新增或调整仓库级依赖、入口、常用命令或主要工作流程时，在同一次变更中更新根目录 [README.md](README.md)。
- README 写清该项的用途、何时需要、前置条件、运行目录和命令。详细规则放在对应指南，由 README 提供入口。
- 交付前核对 README 中的常用命令和链接，确保首次打开仓库的人能直接找到并运行。

## Spec 归档

- 起草前先查已有页面、功能及其子目录，按业务归属定位。已有职责的规则写回对应 Spec。
- 页面入口放在 `pages/<id>/README.md`，用相对链接引用参与组合的功能，记录入口、显隐和联动。
- 一级功能入口放在 `features/<id>/README.md`。子功能在所属功能下建目录，由上一级 README 链接。目录名使用 kebab-case。组件专用的展示规则可以作为所属功能 Spec 的小节。
- 接口按业务域归档在 `api/`。新增或修改接口前，先读 [API 编写规范](api/authoring.md)，按规范维护索引、OpenAPI YAML、JSON Schema 和示例。
- 起草、实现或验收界面时，按[跨端视觉尺寸](_shared/authoring.md#跨端视觉尺寸)统一设计标注、原型和两端的单位。
- 验收用例放在所属 Spec 目录内的 `fixtures/cases.json`，沿用该 Spec 的验收编号。交付草稿前核对上级入口、文档链接和用例引用。

### 功能入口

按任务从相关入口往下读。功能行为、平台差异和验收场景随对应 Spec 维护。

- **页面与功能组合**见 [Home](pages/home/README.md)。
- **消息与回复组合**见 [消息区](features/chat-messages/README.md)和 [AI 回复](features/chat-messages/assistant-reply/README.md)。
- **推荐取数和归一化**见 [消息数据](features/chat-messages/message-data/README.md)。**推荐列表与单卡展示**见 [AI 回复的房源推荐列表](features/chat-messages/assistant-reply/README.md#房源推荐列表)和[房源推荐卡片](features/chat-messages/assistant-reply/property-recommendations/README.md)。
- **接口契约与示例**见 [API 索引](api/README.md)。

## 对话与人工确认

- 用户描述新增功能、行为调整或重构时，用 `spec-new` 起草缺少的 Spec，用 `spec-update` 修订已有 Spec。两者均可通过自然语言触发。
- 起草阶段只编辑本仓库此次相关的 Spec 和验收用例。可以读取客户端实现、测试和数据契约来确认现状。
- 用本端实现与测试核实已存在的行为。发现两端不同或资料不足时，将现状和待决问题写入草稿。以确认的 Spec 和已引用的契约为行为依据。
- 用户指定已完成的一端及提交作为参照时，从该修订的生产代码与测试提取目标行为，记录来源和另一端的待同步项。草稿确认后，以确认的 Spec 验收目标端。
- 自检后给出文件、变更摘要、验收范围和待决问题，本轮停在“待确认”。以用户明确答复作为确认记录。
- 用户明确确认的范围是本轮展示的具体草稿及对应 fixtures。仅收到确认时记录结论并结束本轮，等用户明确要求开始实施。一条消息可以同时表达确认与执行授权。如果确认后影响行为或验收范围的内容变了，重新提交给用户确认。跨会话或跨仓库移交时，用已确认的提交 SHA 定位内容。

## 实施和验收

- 实施前核对批准的草稿、执行范围和目标仓库，读取涉及的功能和页面、用例、共享约定与契约。遵守各端仓库的工程规则，使用该端现有实现与测试。生成物从源文件重新生成。
- **按差异增量实施。** 以本次确认的变更范围为界，逐端核对现有实现、未提交改动和测试，在已有代码上修改有差异的部分，并验证受影响的行为。某端已经符合要求时，记录验证结果即可。整版对齐时，用 Spec 和原型逐项核对目标效果，按各端的实际差异修改。确需将重构扩大到本次范围之外时，先说明原因和影响，并与用户确认范围。
- 涉及已定义的公共能力时，组件直接调用本端公共工具，并按共享用例验收。优先复用现有方法，按契约适配差异。首批见[双端格式化](_shared/formatting/README.md)和[房源认证解析](_shared/certification/README.md)。
- 以 Spec 的验收编号记录验证结果。共用数据转换用例检查期望输出，涉及展示或交互的场景记录实际操作及可观察结果。明确列出还需在真机或模拟器验收的场景。涉及实现 PR 时，记录影响的 Spec 版本、覆盖的编号和平台差异。
- 代码合并、发布与真机验收各走团队现有流程。接入 manifest 后，依据本端实现和验证结果更新进度。

## 双端验收状态

- 在各自 Spec 顶部的 YAML 记录 `specStatus` 和 `platforms`。新草稿为 `draft`，用户明确确认本版后记为 `confirmed`。按已确认的 Spec 和用户授权实施。[功能模板](templates/feature.md) · [页面模板](templates/page.md)
- `platforms.taro` 和 `platforms.flutter` 各自记录 `implemented`、`verified` 和 `note`。`implemented` 是已核实的实现版本，`0` 表示尚无已核实版本，此时 `verified` 为 `none`。`verified` 始终对应同一端的 `implemented` 版本。
- 改动已确认的行为、状态、交互或数据转换规则时，升版并把 `specStatus` 改回 `draft`。同一草稿沿用该目标版本，两端保留原有的实现与验收记录。更新状态或备注时沿用当前 `version`，其中 `platforms` 的更新也沿用当前 `specStatus`。
- 指定端完成实现，且适用的端侧测试（含 fixtures）与独立审查（`spec-review`）通过后，Agent 同时回写该端的 `implemented` 和 `verified: coded`，并在 `note` 中记录实现修订和验证依据。两端按同一版 Spec 的 A 编号完成验收后，由人工确认结果，Agent 再一并回写 `accepted` 并记录验收依据。涉及界面的场景在真机对照。
- 产品明确同意某端暂缓时，在该端填 `deferredFor: <version>`，原因记在 `note`。只有它等于当前 Spec 的 `version` 时才表示本版暂缓，该端的实现与验收记录继续反映实际进度。

## 版本与追溯

- 新功能和页面各从版本 1 开始。修改已确认的行为时，从已确认版本递增一次，同一草稿反复修订沿用这个目标版本。
- 用户可见行为保持一致的重构沿用当前版本。若缺少现状 Spec，先起草基线供用户确认，再按该基线验证重构。
- 沿用已有验收编号，废弃条目标注为已废弃。实现进度以对应端的证据为准，起草时保持已有实现记录。
