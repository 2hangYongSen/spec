---
id: message-data
type: feature
version: 1
specStatus: confirmed
platforms:
  taro:
    implemented: 0
    verified: none
    note: ""
  flutter:
    implemented: 0
    verified: none
    note: ""
---

# 消息数据

本 Spec 定义消息解析层组装 AI 回复数据时使用的房源选源、归一化和断流恢复规则。输出交给 [AI 回复组件接口](../assistant-reply/README.md#组件接口)。列表筛选见 [AI 回复 I-01](../assistant-reply/README.md#房源推荐列表)。

## 房源推荐数据

### 推荐来源

- **[实时回复](../../../api/chat/stream-reply.yaml)**。按收到顺序累加各 `properties` 事件的候选条目。每帧优先使用 `properties` 数组，字段缺失或类型不对时兼容旧 `data` 数组，空 `properties` 数组按本帧无候选处理。`complete` 若额外携带房源，依次合并顶层 `properties` 以及 `toolResults` 或 `tool_results` 中 `tool_type` 为 `rental_recommendations` 或 `ner_recommendations` 的 `properties`。合并完毕后固定到本条助手回复。
- **[历史](../../../api/chat/get-conversation.yaml)与[快照](../../../api/chat/get-session-snapshot.yaml)**。逐条读取助手消息。原始 `rentals` 是非空数组时优先使用。缺省、非数组或为空时读取旧 `metadata.propertyRecommendations`。先选源，再校验主键。选中的 `rentals` 即使筛选后为空，也保持本次选源结果。
- **条目解析失败**。按条目跳过，继续处理同一来源中的其他推荐，保留消息的正文和思考历史。历史或快照的选源结果仍按上一条处理。验收见 A-14、A-19。

### 推荐数据模型

各入口提取的条目按下表转换为 [NormalizedRecommendation](schemas/normalized-recommendation.schema.json)。该 Schema 定义 Flutter 与 Taro 共用的字段、类型、必填项和空值。接口原始字段及别名见 [RecommendationPayload](../../../api/chat/schemas/recommendation-payload.schema.json)。

| 归一化字段 | 转换规则 |
| --- | --- |
| `id`、`apartmentId`、`unitId`、`roomtypeId` | 使用契约中的当前字段，缺省时退到别名，再用空串 |
| `source` | 缺省或 null 时为 `unit` |
| `apartmentName`、`roomTypeName`、`roomNumber`、`address`、`district` | 使用当前字段和契约标明的别名，缺失文本用空串进入展示。区名读取 `district`，详细地址读取 `address` |
| `price` | JSON 数字只接受有限正数。字符串必须完整匹配无符号十进制单值或用一个 ASCII 连字符拼接的双端，允许空白。双端排序并去掉无意义的小数位，零端留给展示转换收敛。缺失、非法值与数字零归为 `"0"`。任一端非法时整段区间失效 |
| `areaMin`、`areaMax` | 优先解析显式上下限。至少一端有效时采用显式结果，否则读 `area`。支持数字、单值文本、区间文本及上下限对象。每段文本可带 `㎡`、`m²`、`平方米`、`平米` 后缀。有效正值排序，只有一端有效时复制成等值上下限。字符串区间允许零作为缺失端，缺段、负数或任一段非法时区间整体失效。无有效值时两端均为 null |
| `bedroom`、`hall`、`washroom`、`kitchen` | 解析房型数量，缺失值保持为空 |
| `unitType`、`orientation`、`certificationLevel` | 单个字符串转成数组，保留去掉空白后的非空字符串。朝向和房型户型编码去重并保持输入顺序 |
| `match`、`highlights` | `match` 去掉空白并转小写，只接受两档。补充标签只读取数组中的非空字符串 |
| `images` | 按输入顺序保留有效 URL，去掉首尾空白与空项 |
| `places` | 跳过非对象条目。保留空名称对象，每个数值独立转为非负有限数，缺失或非法值用 null |

以 [SSE 示例](../../../api/chat/examples/reply.sse)和[历史响应](../../../api/chat/examples/conversation.json)为例，两条入口都得到唯一键 `unit:unit-demo-01`。价格为 `"3500-5000"`，面积为 `59.5` 至 `65`，目的地的距离、开车和公交数值分别为 `800`、`12`、`18`。

## 断流后的回复数据

开始本轮回复时分配 `replyKey`。断流时保留该键、已收到的思考和本轮已有消息 ID 的基线。等待期间交付 `recovering`、本轮思考、空正文和空推荐数组。

轮询只处理当前会话中仍在恢复的这一轮请求的快照。按从新到旧的顺序读取消息，跳过基线中已有的 ID 和非助手消息。候选消息的正文去掉首尾空白后有内容，或归一化后有至少一条符合 [I-01 来源与主键条件](../assistant-reply/README.md#房源推荐列表)的推荐，才结束轮询。只有思考的快照继续等待，即使它已有正式消息 ID。后续快照中同一 ID 可以补上正文或推荐。这项就绪判断只用于断流轮询；打开历史会话时，已完成的纯思考回复照常展示。

就绪时沿用原 `replyKey`，一次交付 `completed`、正式 `messageId`、正文、归一化推荐和选定的思考历史。思考历史按以下顺序取值。

1. 取正式消息顶层 `thinkings` 中的有效条目。有效条目是去掉首尾空白后有内容的字符串，保留其 Markdown 原文和顺序。
2. 顶层没有有效条目时，按同一条件取旧字段 `metadata.thinkingMessages`。
3. 两处均无有效条目时，沿用本轮断流前的思考。服务端一旦提供有效历史，即整体采用该份历史，包括条数更少或条数相同但内容已修订的情况。

快照消息完成房源归一化后的输入与回复输出见[恢复参考函数](recover-reply.mjs)。气泡的展开状态由 [AI 回复 A-20](../assistant-reply/README.md#a-20-回前台恢复的气泡更新)验收。

## 验收

### A-13 实时与历史载荷的展示结果

- **准备**　同一组推荐载荷用于实时完成消息和历史消息。
- **操作**　完成回复后重新打开会话。
- **预期**　卡片数量、顺序、字段、占位和详情入口一致。

### A-14 历史推荐选源与回退

- **准备**　历史消息均带旧推荐字段，顶层 `rentals` 覆盖缺失、空数组、非数组、非空但全部无效，以及坏条目和有效条目混合。
- **操作**　通过历史和快照入口加载同一组消息，核对正文、思考历史和推荐结果。
- **预期**　缺失、空数组和非数组回退到旧字段。选中的 `rentals` 仅保留可展示条目，筛空时收起推荐区。消息正文和思考历史均保留。预期值见[消息入口用例](fixtures/cases.json)。

### A-19 实时推荐字段兼容

- **准备**　实时推荐包含旧 `data` 数组和两种字段同时存在的帧，覆盖缺省与 null 的 `source`，并混入无法解析的推荐条目。
- **操作**　等回复完成后查看推荐结果。
- **预期**　回退、字段优先级、来源默认值和最终顺序符合[消息入口用例](fixtures/cases.json)。坏条目被跳过，正文仍可阅读。

### A-20 恢复期间的思考数据

- **准备**　使用[消息数据用例](fixtures/cases.json)中的本轮键、两条已显示的思考和固定的 `baselineMessages`。基线含已有正文的上一轮助手消息。
- **操作**　每个分支从同一基线开始。依次将每组 `waitingSnapshots` 消息追加到基线构成一次独立快照，每次都比较完整的 `expected.recovering`。最后一次快照由基线加一条正式消息组成，取 `finalMessage` 并用该分支的 `cases[i]` 顶层字段覆盖，比较 `expected.completed[i]`。等待帧与正式帧使用相同的候选消息 ID。
- **预期**　旧正文、本轮只有思考及只有无效推荐的快照均继续等待。正式正文和仅有有效推荐均可结束等待。分别核对更长、更短、等长已修订的历史，顶层空时的旧字段回退，以及无服务端历史时的本地回退。每一步均核对 `replyKey`、正式消息标识的有无、思考、正文和推荐。

### 验收方式

Flutter 和 Taro 共用[消息数据用例](fixtures/cases.json)。A-13、A-14、A-19 核对接口数据组装结果，联调时用组装后的输入核对 [AI 回复推荐列表](../assistant-reply/README.md#房源推荐列表)及[单卡显示](../assistant-reply/property-recommendations/README.md)。A-20 的快照条目保留 `id/role/content/thinkings/metadata`，`propertyRecommendations` 使用本层已归一化的数组，缺省取空数组。在 Spec 根目录运行 `npm run check:spec` 核对参考函数。两端测试用相同快照序列调用各自的恢复逻辑，逐次比较气泡输入。

### 客户端对照

- **小程序**。历史和实时选源见 `src/models/chat.ts` 及 `src/utils/sse/parser.ts`。后台中断时 `src/store/chat.ts` 会清空临时思考，回前台后由 `src/store/stream-recovery.ts` 启动轮询。等待期间的思考数据按 A-20 验收。
- **Flutter**。实时和历史分别由 `ai_chat_api_service.dart` 和 `chat_repository.dart` 映射。现有历史推荐在主键校验后决定是否读旧字段，本版先选源再校验。`lib/features/chat/presentation/bloc/chat_bloc.dart` 在等待对账时保留已收到的思考。

**恢复行为的双端现状。** 小程序 `src/store/stream-recovery.ts` 优先取非空的服务端历史。Flutter 的 `_resolveAssistantThinkingMessages` 在本地有思考时只接受条数更多的服务端历史。按本版规则，若用户已展开两条，正式消息只带一条有效思考，气泡保持展开，最终显示服务端这一条。
