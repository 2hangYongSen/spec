# 聊天 API

当前收录 AI 回复房源推荐试点使用的三个接口。下列路径已包含网关前缀 `/api`。

| API | 请求与响应 | 使用场景 |
| --- | --- | --- |
| [`POST /api/core/chat`](stream-reply.yaml) | [请求 JSON Schema](schemas/stream-request.schema.json) · [SSE 事件 JSON Schema](schemas/stream-event.schema.json) | 发送消息并接收流式回复 |
| [`GET /api/ai/conversations/session/{sessionId}`](get-session-snapshot.yaml) | 路径参数及查无会话响应见 YAML · [会话详情 JSON Schema](schemas/conversation-detail.schema.json) | 恢复当前会话或查询中断后的结果 |
| [`GET /api/ai/conversations/{id}`](get-conversation.yaml) | 分页参数见 YAML · [会话详情 JSON Schema](schemas/conversation-detail.schema.json) | 打开历史对话或加载更早的消息 |

[查看完整 OpenAPI 定义](openapi.yaml)
