# 轻提示

轻提示用于反馈操作结果。提示以浮层显示，短暂出现后自动消失，页面和组件的布局保持原样。

## 客户端接入

- 小程序复用 `miniprogram/src/utils/toast.ts` 的 `showToast`。平台接口已提供反馈时沿用该反馈，例如 `Taro.setClipboardData` 自带复制成功提示。
- Flutter 复用 `orion_app/lib/utils/toast_utils.dart` 的 `ToastUtils.show`。

## HTML 原型接入

引入[共享样式](preview.css)和[共享脚本](preview.js)。将脚本放在原型业务脚本之前，并给两者都加 `defer`。下面的路径以 [AI 回复原型](../../features/chat-messages/assistant-reply/design/preview.html) 的目录为例。

```html
<link rel="stylesheet" href="../../../../_shared/toast/preview.css">
<script src="../../../../_shared/toast/preview.js" defer></script>
<script src="preview.js" defer></script>
```

业务脚本调用 `showPreviewToast('内容已复制')`。原型默认展示 1.5 秒，同一页面复用一个浮层，新提示会替换当前文案并重新计时。
