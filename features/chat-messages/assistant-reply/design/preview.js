const defaultThinkingText = '正在思考...'
const refreshPreviewCases = ['four-cards', 'single-card', 'cards-only']

const bubble = document.querySelector('.reply-bubble')
const header = bubble.querySelector('.thinking-header')
const dots = header.querySelector('.thinking-dots')
const label = header.querySelector('[data-field="phase thinkingMessages"]')
const history = bubble.querySelector('[data-field="thinkingMessages"]')
const reply = bubble.querySelector('.reply-copy')
const replyLabel = reply.querySelector('.reply-label')
const replyText = reply.querySelector('[data-field="content"]')
const recommendations = bubble.querySelector('.recommendations')
const rail = recommendations.querySelector('[data-field="propertyRecommendations"]')
const actions = bubble.querySelector('.reply-actions')
const copyButton = actions.querySelector('[aria-label="复制"]')
const refreshButton = actions.querySelector('[aria-label="换一批"]')
let rendering

// 原型用到的段落支持加粗和 Markdown 链接。正文和思考共用此渲染。
function markdownParagraph(markdown) {
  const paragraph = document.createElement('p')
  const syntax = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(((?:https?:\/\/|tel:|mailto:)[^\s)]+)\)/g
  let start = 0
  for (const match of markdown.matchAll(syntax)) {
    paragraph.append(markdown.slice(start, match.index))
    if (match[1] !== undefined) {
      const strong = document.createElement('strong')
      strong.textContent = match[1]
      paragraph.append(strong)
    } else {
      const link = document.createElement('a')
      link.href = match[3]
      link.textContent = match[2]
      paragraph.append(link)
    }
    start = match.index + match[0].length
  }
  paragraph.append(markdown.slice(start))
  return paragraph
}

function setThinkingExpanded(requested) {
  const { loading, showThinking, showBody } = rendering
  const expanded = showThinking && requested
  const offset = rail.scrollLeft
  header.setAttribute('aria-expanded', String(expanded))
  history.hidden = !expanded
  replyLabel.hidden = !showBody || !expanded
  dots.hidden = !loading || expanded
  if (expanded) {
    label.textContent = loading ? '正在思考中......' : `思考过程 (${history.children.length} 条)`
  } else {
    label.textContent = loading ? history.lastElementChild.textContent : '思考完成'
  }
  rail.scrollLeft = offset
}

// input 采用 README 的 AssistantReplyInput，callbacks 采用 AssistantReplyCallbacks。
function renderReply(input, callbacks = {}, { resetExpansion = false } = {}) {
  const { replyKey, messageId, phase, content, thinkingMessages, propertyRecommendations } = input
  const loading = phase !== 'completed'
  const entries = thinkingMessages.filter(text => text.trim())
  const showBody = !loading && Boolean(content.trim())
  const visibleRecommendations = loading ? [] : selectRecommendations(propertyRecommendations)
  const showRecommendations = visibleRecommendations.length > 0
  const showThinking = loading || entries.length > 0
  const showRefresh = showRecommendations && Boolean(callbacks.onRefreshPress)
  const sameReply = !resetExpansion && rendering?.input.replyKey === replyKey
  const keepExpanded = sameReply && (loading || rendering.input.phase !== 'generating')
    && header.getAttribute('aria-expanded') === 'true'
  const cardOffset = sameReply ? rail.scrollLeft : 0
  rendering = { input, callbacks, loading, showThinking, showBody, showRefresh, visibleRecommendations }

  bubble.hidden = !showThinking && !showBody && !showRecommendations
  bubble.dataset.replyKey = replyKey
  bubble.dataset.phase = phase
  if (messageId === undefined) delete bubble.dataset.messageId
  else bubble.dataset.messageId = messageId
  bubble.dataset.loading = String(loading)
  header.hidden = !showThinking
  const thinkingContent = loading && entries.length === 0 ? [defaultThinkingText] : entries
  history.replaceChildren(...thinkingContent.map(markdownParagraph))

  reply.hidden = !showBody
  const paragraphs = showBody ? content.trim().split(/\r?\n[ \t]*\r?\n/) : []
  replyText.replaceChildren(...paragraphs.map(markdownParagraph))

  recommendations.hidden = !showRecommendations
  rail.replaceChildren()
  for (const recommendation of visibleRecommendations) {
    renderCard(replyCardView.toCardView(recommendation, replyPreviewDictionaries), rail)
  }
  rail.scrollLeft = cardOffset
  actions.hidden = !showBody && !showRefresh
  copyButton.hidden = !showBody
  refreshButton.hidden = !showRefresh
  actions.querySelector('.action-divider').hidden = !showBody || !showRefresh
  setThinkingExpanded(Boolean(keepExpanded))
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    showPreviewToast('内容已复制')
  } catch {
    showPreviewToast('复制失败')
  }
}

copyButton.addEventListener('click', () => {
  if (!rendering.showBody) return
  if (rendering.callbacks.onCopyPress) rendering.callbacks.onCopyPress()
  else void copyText(rendering.input.content.trim())
})

bubble.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link || (!history.contains(link) && !replyText.contains(link))) return
  event.preventDefault()
  void copyText(link.href.replace(/^(?:tel|mailto):/, ''))
})

refreshButton.addEventListener('click', () => {
  if (rendering.showRefresh) rendering.callbacks.onRefreshPress()
})

rail.addEventListener('click', event => {
  const card = event.target.closest('.card')
  const { callbacks, input, visibleRecommendations } = rendering
  if (!callbacks.onPropertyPress || !card || card.parentElement !== rail) return
  const cardIndex = [...rail.children].indexOf(card)
  const propertyPressEvent = { recommendation: visibleRecommendations[cardIndex], cardIndex }
  if (input.messageId !== undefined) propertyPressEvent.messageId = input.messageId
  callbacks.onPropertyPress(propertyPressEvent)
})

function previewCallbacks(hasRefreshCallback) {
  const callbacks = {
    onPropertyPress: detail => bubble.dispatchEvent(new CustomEvent('property-press', { bubbles: true, detail })),
  }
  if (hasRefreshCallback) {
    callbacks.onRefreshPress = () => bubble.dispatchEvent(new CustomEvent('refresh-recommendations', { bubbles: true }))
  }
  return callbacks
}

const query = new URLSearchParams(location.search)
const selectedCase = query.get('case')
const previewCase = Object.hasOwn(replyPreviewInputs, selectedCase) ? selectedCase : 'four-cards'
renderReply(replyPreviewInputs[previewCase], previewCallbacks(refreshPreviewCases.includes(previewCase)))
setThinkingExpanded(query.get('expanded') === '1')
header.addEventListener('click', () => setThinkingExpanded(header.getAttribute('aria-expanded') !== 'true'))

// 评审页通过 postMessage 传入完整的 AssistantReplyInput，支持直接打开本地 HTML 文件。
if (window.parent !== window) {
  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.data?.type !== 'assistant-preview:reply') return
    const { input, hasRefreshCallback, resetExpansion } = event.data
    renderReply(input, previewCallbacks(hasRefreshCallback), { resetExpansion })
  })
  window.parent.postMessage({ type: 'assistant-preview:ready' }, '*')
}
