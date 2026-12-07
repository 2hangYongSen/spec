---
id: formatting
version: 1
---

# 双端格式化

待确认。首批契约覆盖房源卡片使用的金额、面积区间和户型格式化。执行逻辑见[参考实现](reference.mjs)，预期结果见[共享用例](fixtures/cases.json)。调用方根据场景决定占位文案和展示位置。

| 能力 | 输入与输出 | 验收 |
| --- | --- | --- |
| `formatAmount(amount, unit = '元/月', empty = '价格待定')` | 接收有限的非负数，按参考实现保留最多两位小数并去掉末尾补零。有效金额追加 `unit`，传 `null` 或空字符串可省略单位。`0` 是有效金额。空值或无效输入返回 `empty` | A-01 |
| `formatAreaRange(min, max, unit = '㎡', empty = '--')` | 接收已按序排列的面积上下限，输入以平方米计。两端都无有效正数时返回 `empty`。只有一端有效或两端相等时返回单值，其余输出区间。各端截去小数，末尾追加 `unit` 一次。传空字符串可省略单位 | A-02 |
| `formatRoomLayout(counts, empty = '--')` | `counts` 包含可选的 `bedroom`、`hall`、`washroom`、`kitchen`。依次拼接大于零的整数及「室、厅、卫、厨」。没有有效数量时返回 `empty` | A-03 |

省略 `empty` 使用表中的默认文案，显式传入字符串或 `null` 时原样返回该占位。占位文案直接返回，单位只追加在有效结果末尾。默认单位和文案沿用小程序 `src/utils/format.ts` 及 `src/constants/app.ts`。

推荐卡片用 `formatAmount(amount, null)` 取纯金额，零值租金按卡片规则显示「租金暂未确认」。面积和户型通过 `empty` 参数传入卡片自己的缺失文案。 [房源推荐卡片 Spec](../../features/chat-messages/assistant-reply/property-recommendations/README.md#数据转换)

## 客户端接入

- Taro 的 `src/utils/format.ts` 可复用 `formatPrice` 和 `formatAreaRange` 的数值格式化，户型可复用 `src/utils/unit-display.ts` 的 `formatRoomLayout`。调用时按共享用例核对单位和空值的适配。
- Flutter 可从 `lib/utils/display/format.dart` 的金额和面积格式化入口核对。户型实现按共享用例验收。
- 两端在各自项目的公共工具中实现或适配这些契约。组件直接调用本端公共入口，按同一组 JSON 输入与预期输出验收。

本地从 Spec 仓库根目录运行 `npm run check:shared`。用例的 `input` 数组按函数签名顺序传参。
