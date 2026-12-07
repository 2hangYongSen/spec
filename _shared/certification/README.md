---
id: certification
version: 1
---

# 双端房源认证解析

待确认。[`resolveCertifications(codes, dictionary)`](reference.mjs) 接收认证编码数组和字典条目数组。字典条目包含 `key`、`label` 和可选的 `sortOrder`，返回命中的原字典条目。

| 编号 | 规则 |
| --- | --- |
| A-01 | 编码按首次出现顺序去重，根据 `key` 精确查找。字典同键重复时使用首条。省略未命中、`none`、`uncertified`、文案为空或含「未认证」的条目 |
| A-02 | 按 `sortOrder` 升序排列。缺省值按 `999` 处理，相同排序值保留认证编码原顺序。无有效条目时返回空数组 |

Taro 可复用 `src/utils/certification.ts` 的 `resolveCertifications`。Flutter 可复用 `lib/shared/utils/certification.dart` 的同名方法，字典适配时核对缺省排序行为。两端组件调用本端公共方法，根据场景选择展示哪些结果。推荐卡片只在结果包含「蜗里认证」时显示角标。 [房源推荐卡片 Spec](../../features/chat-messages/assistant-reply/property-recommendations/README.md#数据转换)

两端共用[验收用例](fixtures/cases.json)。本地从 Spec 仓库根目录运行 `npm run check:shared`，`input` 数组按函数签名顺序传参。
