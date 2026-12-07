# API 编写规范

新增或修改接口前，先找已有的后端契约和业务域索引。已有 OpenAPI 时，记录来源仓库、修订和接口条目。本仓库补充的字段、状态码或行为以对照版本的实现为依据，在定义中注明差异。

## 目录与索引

接口放在 `api/<业务域>/`。用 `openapi.yaml` 汇总该业务域的路径，单个路径用独立 YAML 文件定义。JSON Schema 放在 `schemas/`，示例放在 `examples/`。同一数据结构通过引用复用。

业务域 `README.md` 使用 **API｜请求与响应｜使用场景** 三列，每个接口一行。

- **API** 用完整的 HTTP 方法和路径做链接文字，直接链接对应 YAML。
- **请求与响应** 直接链接各自的 JSON Schema。路径和查询参数用「参数见 YAML」概括，单独的 SSE 数据帧链接事件 Schema。
- **使用场景** 用一句话说明什么时候调用。容易混淆的入口在这里说明用途差异，参数语义在 YAML 中维护。

功能 Spec 直接链接自己用到的接口文件。AI 修改单个接口时，从对应 YAML 和它引用的结构开始阅读，整组接口从 `openapi.yaml` 查看。现有示例见[聊天 API 索引](chat/README.md)。

## 契约与示例

- **OpenAPI YAML** 写调用目的、路径参数与查询参数、鉴权要求、请求体类型、HTTP 状态码和响应类型。参数用 `required` 表示是否必填，用 `schema` 表示类型。分页优先级、调用时序和兼容语义写在相应的 `description`。
- **JSON Schema** 定义请求体、响应体或事件内的数据结构。用 `required` 标明必填字段，用类型表达是否允许 `null`，在 `description` 说明含义、单位和适用条件。区分字段缺省、`null` 和空数组。
- **SSE** 在 OpenAPI 中定义 `text/event-stream` 并说明分帧和结束条件。用 `x-sse-event-schema` 指向每帧 `data` 解码后的 JSON Schema。
- **示例** 使用符合契约的匿名载荷。通过 YAML 链接所用示例，共用响应可引用同一个文件。业务数据转换、回退和界面状态由相应功能 Spec 定义。

## 本地校验

在 Spec 仓库根目录执行，建议使用 Node.js 22.12 或更新版本。

```sh
npm ci
npm run check:api
```

检查会从各业务域的 `openapi.yaml` 校验 OpenAPI 结构和引用，再用 JSON Schema 校验相应的请求、响应示例及 SSE 数据帧。新增示例时，通过接口里的 `examples` 引用，校验命令即可发现它。
