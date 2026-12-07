---
id: home
type: page
version: 1
specStatus: draft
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

# Home

小程序入口为 `pages/home/index`，Flutter 对应入口为主壳会话容器承载的 `ChatPage`。

本次试点接入 [消息区](../../features/chat-messages/README.md)。

## 聊天区县字典加载

- **Flutter 聊天入口。** 进入聊天时调用现有 `AppData.ensureRegionsLoaded()`。优先恢复本地缓存。有可用且未过期的缓存时直接使用，缺失或过期时走 AppData 原有更新机制。字典到达后，把新快照传给推荐列表。地址显示按 [AI 回复的字典更新规则](../../features/chat-messages/assistant-reply/README.md#字典更新)处理。
- **Flutter 启动预热。** 后续在启动时异步调用同一个 `AppData.ensureRegionsLoaded()`，聊天入口继续兜底。用户在预热完成前进入聊天时，两处共用同一个加载任务。预热成功且缓存有效时聊天直接使用，预热失败时聊天入口仍可按现有机制重试。
- **小程序入口。** 沿用启动时恢复区县字典的入口。

### A-01 聊天区县字典恢复

- **准备**　Flutter 冷启动后直接进入含区县代码推荐的会话，覆盖有效、过期和无本地缓存。
- **操作**　核对聊天入口恢复缓存、更新字典并交付最新快照的过程。
- **预期**　有效缓存可直接使用。旧缓存可先供显示，更新后提供新快照。无缓存时按现有机制加载。接到快照后的渲染见 [AI 回复 A-17](../../features/chat-messages/assistant-reply/README.md#a-17-字典更新与横滑位置保留)。
