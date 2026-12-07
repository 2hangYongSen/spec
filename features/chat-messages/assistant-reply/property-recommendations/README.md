---
id: property-recommendations
type: component
version: 1
specStatus: confirmed
platforms:
  taro:
    implemented: 0
    verified: none
    note: "对照基线 620e3f8 / 067afe6，待按确认后的 Spec 验证"
  flutter:
    implemented: 0
    verified: none
    note: "历史基线 c905693，工作区已有新版单卡及定向测试，待按确认后的 Spec 验证"
---

# 房源推荐卡片

## 范围

本 Spec 定义 AI 消息回复中单张房源推荐卡片的展示和点按行为。[消息数据](../../message-data/README.md#房源推荐数据)负责取数和归一化。[AI 回复](../README.md#房源推荐列表)筛选、去重并布局推荐，将点按事件交给详情入口。单卡接收归一化房源和字典，生成并渲染 `CardView`，通过 `onTap` 通知调用方。

## 组件接口

### 输入

调用方传入一条[归一化房源](../../message-data/schemas/normalized-recommendation.schema.json)、当前字典快照、卡片可用宽度和点按回调。

### 数据结构

`CardView` 是单卡的渲染输入，由[归一化房源 JSON Schema](../../message-data/schemas/normalized-recommendation.schema.json)描述的单条房源和当前字典生成。以下用 TypeScript 表达字段，Flutter 和 Taro 可使用各自的类型。

```ts
type CardView = {
  /** 首张可用封面的 URL。null 表示没有图源，使用本端默认封面。 */
  coverUrl: string | null
  /** 已解析的认证角标文案。null 时隐藏角标。 */
  certLabel: string | null
  /** 已拼接的房源标题，可直接显示。 */
  title: string
  /** 按渲染顺序排列的候选标签。kind 决定样式，text 是显示文案。 */
  tags: { kind: 'exact' | 'near' | 'fixed' | 'extra'; text: string }[]
  /** 已处理区名、详情地址和缺值占位的显示文案。 */
  address: string
  /** 按输入顺序展示前两处通勤目的地。空数组时隐藏通勤区。 */
  trip: {
    /** 目的地名称或名称缺失时的占位文案。 */
    destination: string
    /** 已格式化的距离，含单位或缺值占位。 */
    distance: string
    /** 依次为开车和公共交通。text 是已格式化的耗时或占位文案。 */
    modes: [
      { kind: 'driving'; text: string },
      { kind: 'transit'; text: string },
    ]
  }[]
  /** 有效租金显示 amount 和 unit。租金待确认时只显示 pending。 */
  rent:
    | { amount: string; unit: string; pending: null }
    | { amount: null; unit: null; pending: string }
}
```

### 回调事件

调用方提供 `onTap`，并在绑定回调时关联当前房源及消息上下文。回调签名为 `() => void`，两端可沿用各自的命名惯例。

| 编号 | 回调    | 触发条件                               | 卡片行为                     | 验收 |
| ---- | ------- | -------------------------------------- | ---------------------------- | ---- |
| I-07 | `onTap` | 用户有效点按卡片，点按区域覆盖整张卡片 | 每次点按调用一次回调，无参数 | A-15 |

卡片接入到 AI 回复后，点按交给调用方已有的[详情回调](../README.md#列表状态与交互)。在实际消息中点按一张有效卡片，验证能进入对应详情。

## 数据转换

单卡数据转换以本版的 [`toCardView(recommendation, dictionaries)`](to-card-view.mjs) 为准。它接收一条 [NormalizedRecommendation](../../message-data/schemas/normalized-recommendation.schema.json) 和字典快照，生成 [`CardView`](#数据结构)。

| 字典字段 | 数据形状 |
| --- | --- |
| `certification` | `{ key: string, label: string, sortOrder?: number }[]` |
| `unitType`、`orientation` | `{ key: string, label: string }[]` |
| `districtNames` | `Record<string, string>` |

Flutter 和 Taro 调用各自项目的[格式化工具](../../../../_shared/formatting/README.md)和[认证解析工具](../../../../_shared/certification/README.md)，用同一组[单卡转换用例](fixtures/card-view.json)核对各自生成的 `CardView`。

### 渲染与更新

- **S-04 字段缺失与缓存恢复**　卡片字段缺失或区县缓存未加载时，按 `CardView` 的空值语义显示占位或隐藏区块。缓存补齐后刷新地址。验收见 A-06、A-10、A-11、A-12。
- **I-04 卡片渲染与封面回退**　收到 `CardView` 后按[视觉基线](#视觉基线)渲染。标签按候选顺序排最多两行，放不下的末尾标签整颗省略。无图或封面加载失败时使用本端默认封面，URL 更新后尝试加载新图。验收见 A-06、A-07、A-11。
- **I-05 租金与面积转换**　收到归一化的租金或面积时，按[参考实现](to-card-view.mjs)生成金额和面积标签。验收见 A-08、A-09。
- **I-06 地址就地更新**　`district`、详细地址或区县字典更新时，重新生成当前卡片的 `address`，并将结果就地显示。验收见 A-10、A-12。

## 视觉基线

双端以确认后的[设计原型](design/preview.html)和本节样式为实现与视觉验收基线。单卡结构源自 `20261201产品需求设计图/index.html`，标题和认证角标尺寸已按小程序实现校准。

卡片按[推荐列表分配的宽度](../README.md#卡片宽度)排版。内部结构、字段位置、字号、行高、间距、颜色和截断见[样式](design/styles.css)及[共享模板和渲染脚本](design/preview.js)。标签整颗取舍见渲染脚本的 `fitTags`。[AI 气泡预览](../design/preview.html)复用同一套卡片模板、样例和样式。从设计稿和小程序提取的尺寸统一按 [375 逻辑宽基准](../../../../_shared/authoring.md#跨端视觉尺寸)表达。独立预览页用窗口提供卡宽，静态截图记录的是 322 CSS px 视口下的完整状态。

![房源推荐卡片原型预览](design/preview.png)

| 单卡状态 | 观察内容 |
| --- | --- |
| [完整](design/preview.html?case=complete)（默认） | 认证角标、精准匹配、标签换行、通勤和租金 |
| [部分资料缺失](design/preview.html?case=missing-details) | 默认封面、标题和标签占位，地址显示「地址待确认」，认证及通勤收起 |
| [租金待确认](design/preview.html?case=pending-rent) | 长标题、相近推荐、通勤和租金占位 |

三个状态共用 [CardView 样例](design/preview-data.js)驱动的同一模板。样例封面和匹配图标位于 `design/assets/`。共享素材包括[默认封面](../../../../assets/placeholders/default-unit.jpg)、[认证盾牌](../../../../assets/brand/certification-shield.svg)、[开车](../../../../assets/icons/driving.svg)和[公共交通](../../../../assets/icons/public-transit.svg)。

## 验收

首轮接入验收在 Flutter 的实际 AI 回复中完成，Taro 用于对照单卡表现。A-06、A-07 用相同归一化房源、字典快照和逻辑卡宽做双端对照，按用例核对 `CardView`，按卡片原型核对截图。Taro 对照前关闭调试补数，并沿用[视觉基线](#视觉基线)中的尺寸换算。

各场景的数据转换预期见[单卡转换用例](fixtures/card-view.json)。

### A-06 封面、标题与认证

- **准备**　封面、标题字段或认证有完整与缺失的组合，覆盖单元和房型推荐，另外准备长标题和不可加载的首图。
- **操作**　核对 `CardView`，再在两端用相同卡宽查看，覆盖长标题截断的临界宽度。
- **预期**　封面地址、标题文案和认证字段符合用例。默认图回退、角标显隐、信息顺序和长标题截断按原型验收。
- **同卡换图**　在组件测试中让首个 URL 加载失败，观察到默认封面后，保持房源主键及已挂载的卡片实例，只把首图 URL 改为可加载的新图。核对组件请求了新 URL，加载完成后卡面显示新图。

### A-07 标签顺序和截断

- **准备**　单元和房型均覆盖四类固定标签有值和缺值的情况，并覆盖匹配和补充标签。
- **操作**　核对候选标签，再在两端用相同卡宽渲染。
- **预期**　候选标签的内容和顺序符合用例。界面最多两行，放不下的末尾标签整颗省略。
- **Taro 对照**　基线 `067afe6` 按固定卡宽和估算字宽预先取舍标签，避免第三行只显示半颗。在微信运行环境覆盖换行临界卡宽，核对最多两行、末尾标签整颗省略。如实际显示与原型有差异，记录卡宽、输入数据和截图，提交评审确认。

### A-08 租金单值、区间和占位

- **准备**　归一化租金为单值或区间，覆盖两端格式化后相同、一端为零和两端为零，包括舍入为零的情况。
- **操作**　核对 `CardView.rent`。
- **预期**　单值、区间及占位的 `CardView.rent` 符合用例。

### A-09 面积标签

- **准备**　归一化面积上下限为有效区间、相等或均缺失。
- **操作**　核对面积标签。
- **预期**　面积标签的文案和单位符合用例。

### A-10 地址拼接和占位

- **准备**　区县分别为地名、未知代码或已出现在详细地址中，覆盖详细地址为空的情况。
- **操作**　核对 `CardView.address` 和卡片显示。
- **预期**　卡片地址显示与用例一致。

### A-11 通勤信息和缺值

- **准备**　`places` 含三个目的地且部分数值缺失，另准备空数组。
- **操作**　核对 `CardView.trip` 和界面显隐。
- **预期**　目的地和缺值文案符合用例。空数组时收起通勤区。

### A-12 区县字典更新

- **准备**　同一条房源有区县代码和详细地址，缓存中起初没有对应区名。
- **操作**　先后传入未命中和命中的字典快照，在两端验证同一张卡片的更新。
- **预期**　两次转换的地址均符合用例，实际卡片就地刷新。
- **同卡改地址**　继续使用已展示的卡片和已命中的字典，仅将详细地址从「张江路 88 号」改为「张江路 90 号」，应就地显示「浦东新区 · 张江路 90 号」。再只将 `district` 清空，应就地显示「张江路 90 号」。两步均保持房源主键和卡片实例。

### A-15 点按回调与详情跳转

- **准备**　为卡片绑定可计数的点按回调，再准备一条带有效推荐的 AI 回复。
- **操作**　分别点按单卡的封面和内容区，再从实际 AI 回复点按卡片。
- **预期**　单卡每次点按触发一次无参回调。实际回复中的点按可进入对应详情。

### 验收方式

在 Spec 仓库根目录安装依赖后，按以下方式验收：

- **公共能力**。运行 `npm run check:shared`，核对金额、面积、户型和认证的默认行为及覆盖参数。两端实现时用同一组共享用例核对各自的公共工具。 [格式化契约](../../../../_shared/formatting/README.md) · [认证解析契约](../../../../_shared/certification/README.md)
- **单卡转换**。运行 `npm run check:card-view`，验证参考脚本的 A-06 至 A-12 数据断言。Dart 和 Taro 测试各自调用本端生产转换函数，读取同一份[单卡转换用例](fixtures/card-view.json)。把 `input.recommendation` 按顶层字段覆盖到 `baseRecommendation`，传入 `input.dictionaries`，逐项比较 `expected` 中声明的完整字段值。
- **单卡界面**。独立 HTML 用于视觉对照。用相同归一化房源、字典快照和卡宽核对完整、资料缺失与租金待确认状态。向单卡传入新字典快照验证地址更新。 [视觉基线](#视觉基线)
- **点按与跳转（A-15）**。在组件测试中分别点按封面和内容区，每次点按都应恰好触发一次无参 `onTap`。在实际 AI 回复中点按卡片，核对进入的详情与被点按的房源一致。
- **原始载荷联调用例**。[联调用例](fixtures/cases.json)从本端消息解析层的单条房源归一化入口开始，每条独立转换，再用单卡转换函数核对预期；A-07 的 `tagTexts` 是布局前的候选文本。通过真实列表验收时，每次传入一个样本，先给原始条目补上与来源对应的有效主键，如单元的 `unitId: "fixture-unit-1"` 或房型的 `roomtypeId: "fixture-roomtype-1"`，再走消息解析入口。字段别名和选源规则见[消息数据](../../message-data/README.md#推荐数据模型)。

### 客户端对照基线

- **Taro**。参考 `620e3f8b92754f65f410d6513d4a886f85c9ef15` 与 `067afe6d2cc57fd3eabb78cd08ec4d29d40ab595` 中 `src/pages/home/components/PropertyCard/` 关闭调试补数后的行为。
- **Flutter 历史基线**。`c905693` 使用旧版卡片，展示入口位于 `lib/features/chat/presentation/widgets/property_recommendation/`。
- **Flutter 工作区进度**。基于 `c905693` 的未提交改动已接入新版单卡及 AppData 字典快照订阅。`test/features/chat/data/property_recommendation_mapping_test.dart` 和 `test/features/chat/presentation/widgets/property_recommendation_test.dart` 的定向测试已通过，覆盖实时与历史单卡映射、缺图占位、字典补齐后的地址刷新及点按的消息上下文。本版完整用例和双端视觉对照待验收。
- **A-06 标题待同步**。Taro 的 `PropertyCard/view.test.ts` 和 Flutter 的 `property_recommendation_test.dart` 仍有「信息待完善」的旧断言。以本版单卡用例中的 `expected.title` 验收缺失字段和房型推荐的标题。

端侧验收后，在文首对应端的 `note` 记录实现修订、验证环境、通过的 A 编号和结果，可附截图或测试记录链接。
