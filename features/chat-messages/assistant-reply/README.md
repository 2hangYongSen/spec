---
id: assistant-reply
type: feature
version: 1
specStatus: confirmed
platforms:
  taro:
    implemented: 0
    verified: none
    note: "对照基线 620e3f8 / 067afe6，待按本版验证"
  flutter:
    implemented: 0
    verified: none
    note: "对照修订 c905693，待按本版验证"
---

# AI 回复

## 范围与功能组合

本 Spec 定义[消息区](../README.md)中 AI 回复气泡的组合与交互。气泡组合与横滑交互参考小程序，Markdown 渲染能力参考 Flutter。单卡样式、占位文案和展示转换见[房源推荐卡片](property-recommendations/README.md)。

### 功能组合

气泡按以下顺序组织区块。

1. [思考历史](#思考和正文)在最上方，包含思考标题、生成反馈和可展开的历史。
2. [回复正文](#思考和正文)在思考区之后、推荐列表之前。
3. [房源推荐列表](#房源推荐列表)按消息接收推荐数据、消息标识、思考历史展开状态和详情回调。
4. [操作区域](#操作区域)在已完成回复的最后一个内容区块下方靠右，显示可用操作。

## 组件接口

### 输入

气泡接收一条 AI 回复的渲染数据和对应的 [AssistantReplyCallbacks](#回调事件)。推荐列表接收当前的[卡片字典快照](property-recommendations/README.md#数据转换)。

### 数据结构

`AssistantReplyInput` 是 Flutter 和 Taro 共用的单条 AI 回复渲染契约。以下用 TypeScript 表达字段，两端可使用各自的类型。

```ts
type AssistantReplyInput = {
  /** 当前消息列表内唯一的气泡标识。同一轮回复从生成、对账到正式消息落地使用同一个值。 */
  replyKey: string
  /** 正式消息标识。可用时传入，用于关联点击和曝光。 */
  messageId?: string
  /** 依次对应生成中、恢复中和正式回复。 */
  phase: 'generating' | 'recovering' | 'completed'
  /** 正文的 Markdown 原文。缺失时传空字符串。 */
  content: string
  /** 按显示顺序排列的思考条目，每条为 Markdown 原文。缺失时传空数组。 */
  thinkingMessages: readonly string[]
  /** 当前回复的归一化房源。缺失时传空数组。 */
  propertyRecommendations: readonly NormalizedRecommendation[]
}
```

推荐条目的字段定义见 [NormalizedRecommendation](../message-data/schemas/normalized-recommendation.schema.json)。

### 回调事件

以下用 TypeScript 表达回调签名，两端可沿用各自的类型和命名惯例。调用方通过绑定回调取得当前会话或回复的上下文，并处理自身操作的异步结果。

```ts
type AssistantReplyPropertyPressEvent = {
  /** 本次点按的归一化房源。 */
  recommendation: NormalizedRecommendation
  /** 筛选和去重后的展示序号，为从 0 开始的整数。 */
  cardIndex: number
  /** 当前回复的正式消息标识，可用时随事件传出。 */
  messageId?: string
}

type AssistantReplyCallbacks = {
  /**
   * 有效点按「复制」时无参调用一次。调用方按操作区域的复制规则处理绑定的回复。
   * 省略时由气泡按同一规则执行默认复制。验收见 A-03。
   */
  onCopyPress?: () => void

  /**
   * 有效点按「换一批」时无参调用一次。调用方接管后续处理。
   * 省略时隐藏「换一批」。验收见 A-03。
   */
  onRefreshPress?: () => void

  /**
   * 有效点按房源卡片时调用一次，传入被点按卡片的事件。
   * 省略时卡片正常展示，点按后停留在当前页面。验收见 A-05。
   */
  onPropertyPress?: (event: AssistantReplyPropertyPressEvent) => void
}
```

按钮的显示和复制反馈规则见[操作区域](#操作区域)。

## 状态与交互

### 回复状态与联动

气泡按 [`phase`](#数据结构) 渲染。`generating` 和 `recovering` 共用加载气泡。`completed` 按正式消息展示，包括正常完成、停止后收到正文和打开历史会话中的回复。

```mermaid
flowchart TD
    Message["传入回复状态和内容"] --> Phase{"气泡渲染状态"}
    Phase -->|加载态| Loading["显示可展开的思考区，缺思考项时显示占位<br/>正文、推荐和操作区域收起"]
    Phase -->|正式消息| Ready["按有效内容组合区块"]
    Ready -->|有思考历史| Thinking["显示可展开的思考区"]
    Ready -->|有正文| Text["显示 Markdown 正文"]
    Ready -->|有有效推荐| Recommendations["显示横滑推荐列表"]
    Ready -->|有可用操作| Actions["最后一个内容区块下方靠右显示操作"]
    Ready -->|思考历史、正文和有效推荐均为空| Empty["隐藏气泡内容"]
```

- 有有效推荐但正文为空时，可以单独显示推荐。没有有效推荐时收起推荐区，保留已有正文和思考历史。操作按[操作区域](#操作区域)各自的条件显示。
- 正式回复的正文为取消文案时，气泡按普通 Markdown 正文展示。验收见 A-01。
- 收到 `recovering` 时，按传入的 `thinkingMessages` 展示已有思考。同一个 `replyKey` 进入 `recovering` 及随后切换到 `completed` 时，气泡沿用原来的展开状态。收到 `completed` 时，在同一条气泡一次性更新传入的正文、推荐和思考历史。验收见 A-20。
- 正式消息首次展示时，思考默认收起。展开或折叠同一条消息的思考历史时复用推荐区，滚动位置按 I-02 保留。

### 思考和正文

思考区展开状态由气泡维护。

- **I-05 展开与收起**　点按可展开的思考标题行时，展开或收起思考历史。正文、卡片和操作区域各自响应本区的交互，思考历史的显隐按 I-02 保留推荐区的滚动位置。验收见 A-02、A-15。
- 加载时，折叠标题取最后一条非空思考，首条思考到达前显示「正在思考...」，展开也显示同一条占位。折叠时显示思考点，展开后最新思考条目显示呼吸反馈。正式消息的思考标题折叠时为「思考完成」，展开时显示思考条数。验收见 A-01。
- **I-06 Markdown 和长按**　显示正文或展开思考历史时，两端都以 Markdown 渲染正文和思考历史。正文关闭长按选中文字，复制整段通过[复制操作](#操作区域)。两处的 Markdown 链接均可点按，按 D-03 处理，思考历史保持当前展开状态。验收见 A-03、A-15、A-16。
- **D-03 Markdown 链接策略（Flutter、Taro）**　小程序点网页、电话和邮箱链接时分别复制网址、号码和邮箱地址，`app://` 只跳现有白名单内的页面。Flutter 只在外部打开 `aiolihomes.com` 及其子域的 HTTPS 链接。按 A-16 验收。
- **D-05 思考历史动画（Flutter）**　保留思考历史展开和收起动画。交互触发区与横滑位置按 I-05、I-02 验收。

### 列表状态与交互

- **S-01**　加载时等待正式消息，见[回复状态与联动](#回复状态与联动)。
- **S-02**　回复完成，筛选后有有效推荐时，展示推荐列表。
- **S-03**　回复完成，筛选后无有效推荐时，推荐结果为空，由 [回复状态与联动](#回复状态与联动)处理区块显隐。

#### 房源推荐列表

- **I-01 生成推荐列表**　回复完成后，从 `propertyRecommendations` 中保留来源为 `unit` 且 `unitId` 非空的条目，以及来源为 `roomtype` 且 `roomtypeId` 非空的条目。判断来源、校验主键和去重时使用去掉首尾空格后的值。以 `source + 对应主键` 去重，同键后项覆盖内容，保留第一次出现的位置。同公寓不同房源各自保留。去重后取前四张。验收见 A-06、A-07。
- **I-02 横滑与位置保留**　横滑推荐列表、展开或折叠思考历史时，卡片始终排在同一行，可自由横滑到末尾。按消息维护滚动位置，思考历史变化时保持当前卡片和横向偏移，操作区域联动见[操作区域](#操作区域)。验收见 A-02、A-03。
- **D-01 横向偏移恢复（Taro）**　使用微信横向滚动偏移恢复机制。Flutter 达到相同的滚动位置保留效果即可。

列表将筛选后的每条房源和当前字典快照传给[房源推荐卡片](property-recommendations/README.md)，并分配可用卡宽、摆放位置和卡片间距。单卡展示字段见 [CardView](property-recommendations/README.md#数据结构)，列表布局见[视觉基线](#视觉基线)，卡片点按见[详情跳转](#详情跳转)。

### 操作区域

已完成的回复（含恢复的历史回复）有至少一个可用操作时，在气泡最后一个内容区块下方靠右显示操作区域。验收见 A-03。

- **复制**。正文去掉首尾空白后有内容时显示。点按按[回调约定](#回调事件)选择复制处理方。处理方将去掉首尾空白的 Markdown 原文写入剪贴板，成功后通过[轻提示](../../../_shared/toast/README.md)反馈。
- **换一批**。筛选后有有效推荐且提供对应回调时显示。点按按[回调约定](#回调事件)通知调用方。

### 详情跳转

- **I-03 点按卡片进入详情**　气泡按[回调约定](#回调事件)将卡片点按事件交给调用方。调用方按[点击规则](#点击)上报，单元使用 `unitId`，房型使用 `roomtypeId`，进入对应详情并显式传入 `from=chat_card`。`from` 表示从 AI 推荐卡片进入详情，供详情页归因，房源类型仍由 `source` 表达。Flutter 在此入口使用普通页面转场。验收见 A-05。
- **D-02 聊天入口转场（Flutter）**　旧约定已废弃。原条目允许 AI 推荐卡片沿用详情页 Hero 转场和跳转前的首图预热。本版聊天入口按 I-03 使用普通页面转场。

### 字典更新

- **I-07 字典更新**　收到新的认证、房型户型、朝向或区县字典快照时，列表将快照交给受影响的卡片原地更新，保持卡片标识和横滑位置。地址拼接和缺失回退见[卡片验收](property-recommendations/README.md#验收)中的 A-10、A-12。验收见 A-17。

## 视觉基线

[单态 HTML 基准](design/preview.html)和[气泡样式](design/styles.css)定义气泡布局。气泡以小程序的亮色样式为参考，按 [375 逻辑宽基准](../../../_shared/authoring.md#跨端视觉尺寸)换算。下图记录 375 CSS px 视口下四张推荐的起始位置。卡片内部沿用[单卡视觉基线](property-recommendations/README.md#视觉基线)中的模板和样式。

思考区箭头及操作区按钮引用从小程序气泡图标模板导出的 SVG 文件。[箭头](../../../assets/icons/chevron-down.svg) · [复制](../../../assets/icons/copy.svg) · [换一批](../../../assets/icons/refresh.svg)

[原型样例](design/preview-data.js)采用 [AssistantReplyInput](#数据结构)。HTML 上的 `data-field` 标明字段对应的位置。`phase` 控制区块的显隐，`replyKey` 关联同一条气泡的展开状态，`messageId` 随卡片点按事件传出。`thinkingMessages` 填入思考区，`content` 填入正文并供复制使用，`propertyRecommendations` 经 I-01 筛选和单卡 `toCardView` 转换后填入推荐列表。样例用到的 Markdown 段落、加粗和链接由[气泡渲染器](design/preview.js)处理。

[流转评审页](design/playground.html)每步传入完整的 `AssistantReplyInput` 给同一个渲染器，可以自动播放或逐步查看正常完成、停止后收到正文和回前台恢复。生成期间每步追加一条思考。恢复场景先逐条展示两条思考，进入恢复态时保留它们，收到正式回复后一次性更新气泡。评审页的场景按钮、播放控制和时间间隔用于切换样例。客户端实现和视觉验收以本 Spec、验收用例和单态基准为准。

[原型的卡片转换脚本](design/preview-card-view.js)由单卡 `to-card-view.mjs` 和共享格式化规则生成，供本地 HTML 直接加载。转换规则更新后，在 Spec 根目录执行以下命令重新生成。

```sh
npx --yes esbuild@0.21.5 features/chat-messages/assistant-reply/property-recommendations/to-card-view.mjs \
  --bundle --format=iife --global-name=replyCardView --target=es2022 \
  --banner:js='// 由 to-card-view.mjs 生成。重新生成的命令见 AI 回复 Spec 的视觉基线。' \
  --outfile=features/chat-messages/assistant-reply/design/preview-card-view.js
```

![AI 回复气泡预览，首卡左缘与正文对齐，右侧露出下一张卡片](design/preview.png)

- **容器与文本。** 气泡靠左，左上角为直角，其余三个角的圆角为 16 逻辑像素。思考标题、思考历史、正文与首张卡片共用同一条左对齐线，参考原型中气泡内缩进 16。展开后先显示思考历史，有正文时用与正文同宽的分割线隔开，下方显示回复标识和正文。
- **列表与操作区域。** 横滑到气泡可见区边缘时裁剪后续卡片，起始位置露出下一张的一部分。卡宽按[卡片宽度](#卡片宽度)计算，原型卡面间距为 16 逻辑像素，尾端留白与首卡缩进一致。列表由最高的卡片撑高，租金区底部对齐。操作区域与正文右侧对齐，保持在气泡内，随手势移动的区域是卡片轨道。

| 状态 | 原型里看什么 | 验收 |
| --- | --- | --- |
| [等待首条思考](design/preview.html?case=loading) · [已收到思考](design/preview.html?case=loading-thinking) · [对账中已有思考](design/preview.html?case=recovering) · [对账中尚无思考](design/preview.html?case=recovering-empty) | 折叠时显示三点和占位或最新思考。展开后可查看占位或思考历史，正文、推荐区和操作区域隐藏 | A-01、A-15、A-20 |
| [停止后有思考历史](design/preview.html?case=stopped-reply) · [停止后只有正文](design/preview.html?case=stopped-text) | 示例以普通正文显示「您已取消对话」。传入思考历史时可展开阅读 | A-01 |
| [四张推荐，思考收起](design/preview.html?case=four-cards) | 正文下方是一行推荐，首卡对齐正文，右侧露出下一张。横滑到第四张可完整看到最后一张卡片 | A-02、A-08 |
| [四张推荐，思考展开](design/preview.html?case=four-cards&expanded=1) | 思考历史和分割线出现在正文之前。横滑后点标题，查看当前位置是否保留。点思考历史里的示例链接，查看展开状态是否保留 | A-02、A-15、A-16 |
| [正文和单张推荐](design/preview.html?case=single-card) · [仅推荐](design/preview.html?case=cards-only) · [仅推荐且无回调](design/preview.html?case=cards-without-refresh) | 单张沿用同一宽度和左对齐规则。三个场景分别显示两个操作、仅「换一批」和无操作 | A-01、A-03、A-08 |
| [仅正文](design/preview.html?case=text-only) | 在正文下方靠右显示「复制」。复制成功时，查看短暂的 Toast 提示和气泡尺寸 | A-01、A-03、A-07 |
| [仅思考历史](design/preview.html?case=thinking-only&expanded=1) · [空回复](design/preview.html?case=empty) | 仅有思考历史时只显示思考区。无内容时隐藏气泡内容 | A-01、A-07 |

### 卡片宽度

有推荐卡片的 AI 气泡占满消息区分配的可用宽度，推荐列表占满气泡分配给它的宽度。将列表可见区扣除自身左右内边距后的宽度记作 `W`。每张卡片的正面宽度默认取 `W × 90%`，卡间距和阴影留白另计。同一列表内的卡片等宽，`W` 变化时随布局更新。卡宽比例由列表统一配置，Flutter 和 Taro 采用相同的默认值。Flutter 的纯正文气泡本轮沿用现有宽度。

- **I-04 随可见宽度重新布局**　推荐列表布局或可见宽度变化时，按上述规则重新计算同一列表内的卡宽。验收见 A-08。

## 埋点

### 点击

Taro 和 Flutter 在每次有效点按推荐卡片时上报一次 `chat_property_card_click`。详情跳转按 I-03 执行。验收见 A-05。

- 双端沿用 `unitId`、`roomtypeId`、`source`、`sessionId`、`cardIndex` 和 `messageId`。`source` 对应房源类型，`cardIndex` 是推荐列表从 0 开始的卡片序号。
- Taro 还沿用两个可选字段。`match` 取有效匹配档位（`exact` 或 `near`），`tags` 取去掉首尾空白后的非空补充标签。

### 曝光

- **D-04 Taro 卡片曝光**　保留 `PROPERTY_CARD_EXPOSURE`（`chat_property_card_exposure`）。以完整卡面面积为分母，以横滑列表实际可见区域内露出的卡面面积为分子，比例达到 50% 时触发。阴影留白及被裁剪的卡面均不计入可见面积。单次监听期间最多上报一次，切换历史会话期间暂停监听。
- 曝光沿用点击的关联字段及 `match`、`tags` 取值，另带推荐条目 `id`。无值的 `unitId`、`roomtypeId`、`sessionId` 沿用现有省略行为。Taro 按 A-18 验收。
- Flutter 本轮保留点击上报，曝光留待后续。

## 验收

### A-01 回复区块显隐

- **A-01、A-03 共用的输入组装**　每行渲染一个新气泡，以用例编号和行号作为 `replyKey`，取该行 `phase`、`content` 和 `thinkingMessages`（缺省取空数组）。将 `validRecommendationCount`（缺省取零）展开为实际房源数组：每项复制 A-06 的 `baseRecommendation`，从 1 起逐项覆盖为 `source: "unit"`、`id: "rec-序号"`、`unitId: "unit-序号"`。回调按该行标记绑定，`tap` 和 `expandThinking` 作为操作执行。
- **准备**　按[验收用例](fixtures/cases.json)覆盖等待首条思考、已有思考、对账中、停止后收到正文，以及正式消息的各内容组合。
- **操作**　查看各输入对应的气泡。用[流转评审页](design/playground.html)逐步检查加载态和正式消息切换时的展开状态。
- **预期**　区块顺序符合[功能组合](#功能组合)，显隐符合[回复状态与联动](#回复状态与联动)，布局符合[视觉基线](#视觉基线)。停止文案按普通正文显示。仅有正文时隐藏思考区、回复标识和分割线。

### A-02 横滑与思考展开联动

- **准备**　一条带思考历史和四张推荐的 AI 回复。
- **操作**　从首卡横滑到第四张，点标题展开再收起思考历史，再滑回首卡。
- **预期**　四张卡片始终在同一行，第四张能完整滑进可见区。展开和收起后仍停在原位置，列表可继续自由横滑。

### A-03 操作区域的显隐与响应

- **准备**　用[操作用例](fixtures/cases.json)覆盖生成中、完成和历史恢复，以及正文、有效推荐、空白正文和回调有无的组合。
- **操作**　查看操作位置，分别点按可用按钮，记录回调的参数和次数，检查实际复制的文本及成功反馈。
- **预期**　操作及位置符合[操作区域](#操作区域)和用例。纯正文有「复制」，纯推荐仅在有对应回调时有「换一批」。自定义复制和「换一批」每次有效点按均无参调用对应回调一次。默认复制使用去掉首尾空白的 Markdown 原文。

### A-04 实时回复与历史恢复

- **准备**　实时回复和历史消息包含同一份推荐数据。
- **操作**　完成回复后重新打开会话。
- **预期**　回复区块、推荐卡片结果和详情入口一致。

### A-05 详情跳转与点击上报

- **准备**　按[卡片点按用例](fixtures/cases.json)准备同时展示单元和房型的回复，覆盖正式消息标识及回调有无的场景。
- **操作**　分别点按卡片，记录回调次数和参数。在实际客户端核对详情路由参数及点击事件。
- **预期**　每次有效点按按[回调约定](#回调事件)传出对应的房源和展示序号，消息标识可用时随事件传出。实际客户端用各自的主键进入正确详情，路由包含 `from=chat_card`。Flutter 从聊天进入时使用普通页面转场。每次有效点按上报一次，事件和字段符合[点击规则](#点击)。

### A-06 推荐筛选、去重和数量上限

- **准备**　取[列表用例](fixtures/cases.json) A-06 的 `input.itemOverrides`，将每项按顶层字段覆盖到一份新的 `input.baseRecommendation` 上，按原顺序组成 `propertyRecommendations`。原始字段 `unit_id` 的兼容由[消息数据用例](../message-data/fixtures/cases.json) A-19 验收。
- **操作**　将这组归一化房源传入已完成的回复，核对展示条目的 `id` 和顺序。
- **预期**　收满四个有效主键后，列表末尾仍可更新首卡。最终首位为更新条目的 `id`，其余位置符合用例。单元与同主键房型各自保留。

### A-07 无有效推荐时收起区块

- **准备**　回复完成，只有无效推荐。
- **操作**　查看消息。
- **预期**　推荐区收起。有正文时保留正文和「复制」。无正文时按[回复状态与联动](#回复状态与联动)处理剩余区块。

### A-08 推荐列表的卡宽和对齐

- **准备**　分别准备单张和多张推荐，列表扣除左右内边距后的可见宽度分别为 `335` 和 `400` 个逻辑像素。
- **操作**　在两端切换可用宽度，比较卡片正面与正文。
- **预期**　卡宽分别为 `301.5` 和 `360` 个逻辑像素，单张和多张使用相同比例。首卡与正文起始边对齐，多张时露出下一张的一部分。

### A-15 思考展开与正文交互

- **准备**　正文和思考历史均含 Markdown，回复含推荐卡片。
- **操作**　点标题展开历史，长按正文，再点按正文空白处。
- **预期**　两处均按 Markdown 渲染。正文长按不出现文字选择，点正文不切换思考历史。

### A-16 正文和思考历史的链接处理

- **准备**　按[链接用例](fixtures/cases.json)在正文和思考历史放入同组 Markdown 链接。
- **操作**　在两端展开思考历史，分别点按正文和思考历史中的链接。折叠后再次点按正文链接。
- **预期**　各端按 D-03 处理。处理链接前后，思考历史保持当前展开或折叠状态。

### A-17 字典更新与横滑位置保留

- **准备**　同一条已完成回复含多张推荐。目标单元带有下表各项编码，详细地址为「张江路 88 号」。选择能完整显示待核对标签的卡宽。
- **操作**　每行独立验收。先用缺少该项映射的快照渲染，横滑到目标卡并记录卡片标识和横向偏移。保持回复和房源数据相同，传入仅补齐该项映射的新快照。
- **预期**　目标卡的对应字段按下表原地更新，卡片标识和横向偏移与更新前一致。

| 字典 | 补齐的映射 | 更新前 | 更新后 |
| --- | --- | --- | --- |
| 认证 `certification` | `aioli` → 蜗里认证 | 认证角标隐藏 | 显示「蜗里认证」角标 |
| 户型 `unitType` | `loft` → LOFT | 户型标签为「户型暂未确认」 | 户型标签为「LOFT」 |
| 朝向 `orientation` | `south` → 南 | 朝向标签为「朝向暂未确认」 | 朝向标签为「南」 |
| 区县 `districtNames` | `310115` → 浦东新区 | 地址为「张江路 88 号」 | 地址为「浦东新区 · 张江路 88 号」 |

区县映射在首次渲染时已存在的，直接显示完整地址。已有区县名被修订时，同一张卡的地址前缀随新快照更新。

### A-18 小程序曝光与历史切换

- **准备**　小程序有可横滑的推荐，按[曝光用例](fixtures/cases.json)覆盖含阴影留白、卡面被裁剪、重复进出及历史切换。
- **操作**　横滑使卡面可见比例从不足 50% 到恰好 50%，再重复进出。切换历史会话时让卡面达到阈值，切换完成后重新观察。
- **预期**　卡面可见比例恰好达到 50% 时触发。重复进出在同次监听中只上报一次，历史切换期间暂停。事件字段按 [D-04](#曝光) 核对。

### A-20 回前台恢复的气泡更新

- **准备**　运行[气泡用例](fixtures/cases.json) A-20 的每个分支时，先传入 `generatingReply`。按 `expandThinking` 点标题展开或保持收起。此时有两条思考，折叠标题取第二条，正文、推荐和操作区均隐藏。
- **操作**　在同一消息列表、同一个气泡上依次传入该分支的 `recoveringReply` 和 `completedReply`，每次更新后分别核对 `whileWaiting` 和 `completed`。上游处理旧消息及中间快照见[消息数据 A-20](../message-data/README.md#a-20-恢复期间的思考数据)。
- **预期**　恢复时保留两条思考和当前展开状态，正文、推荐和操作区仍隐藏。正式消息到达时，沿用原 `replyKey` 和展开状态，一次展示传入的正文、思考和推荐。即使展开的两条思考被一条正式思考替换，历史仍展开。
- **实际回复连续验收**　用四卡分支，从空区县字典开始，绑定房源详情回调。正式消息出现时列表停在首卡；滑到第四张，记录卡片标识和非零横向偏移。收起思考，再补齐 A-17 的 `310115` 映射，两次操作后都核对第四张卡及其偏移。地址应从「张江路 88 号」变为「浦东新区 · 张江路 88 号」。最后点第四张，按 A-05 核对一次点击、`cardIndex: 3`、`messageId: "assistant-message-01"` 和带 `from=chat_card` 的 `recovery-unit-4` 详情。

### 验收方式

在 Spec 仓库根目录运行 `npm run check:spec`，按归一化房源 Schema 校验 A-01、A-03、A-05、A-06、A-07、A-20 用例中的房源输入，并用[原型筛选函数](design/select-recommendations.js)核对 A-06、A-07 的展示顺序。两端用相同输入调用各自的列表筛选逻辑，与同一组 `expected.visibleIds` 比较。A-20 每步的显隐和展开状态在端侧组件测试核对，横滑、字典更新和详情在实际消息中核对。

Flutter 和 Taro 共用同一组[验收用例](fixtures/cases.json)。A-01、A-03、A-05、A-06、A-07、A-16、A-18、A-20 的输入和预期见对应的 `input` 和 `expected`。原型用于核对回复区块、恢复期间的思考、换一批事件及链接点按后的展开状态。复制反馈、操作回调和曝光按实际客户端验收。

### 客户端对照基线

- **小程序对照。** `620e3f8b92754f65f410d6513d4a886f85c9ef15` 与 `067afe6d2cc57fd3eabb78cd08ec4d29d40ab595`。气泡和列表见 `src/pages/home/components/MessageBubble/AssistantBubble/`，正文链接见 `src/components/MarkdownRenderer/`。当前思考历史用纯文本，复制按钮随有效推荐显示，现有卡宽为 `566rpx`。本版的 Markdown 思考历史、纯正文复制和卡宽按正文中的规则验收。
- **Flutter 对照。** 历史基线 `c905693`。气泡与 Markdown 见 `lib/features/chat/presentation/widgets/message_feed/`，跳转见 `lib/features/chat/presentation/pages/chat_page.dart`。新版单卡的工作区对照见[房源推荐卡片](property-recommendations/README.md#客户端对照基线)。
- **回前台恢复对照。** 小程序当前恢复等待时会回到思考占位，Flutter 在等待期间继续显示已有思考。正式回复到达时的展开状态待双端按 A-20 验收。
