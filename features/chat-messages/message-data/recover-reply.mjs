// messages 是同一轮轮询的一次快照，按时间从早到晚排列，房源已归一化。
// selectRecommendations 使用 AI 回复 I-01 的列表筛选函数判断是否已有可展示的推荐。
export function recoverReply(context, messages, selectRecommendations) {
  const { replyKey, baselineMessages, streamedThinkingMessages } = context
  const knownIds = new Set(baselineMessages.map(message => message.id))
  const ready = messages.findLast(message =>
    message.role === 'assistant' && !knownIds.has(message.id) &&
    (message.content.trim() !== '' || selectRecommendations(message.propertyRecommendations ?? []).length > 0)
  )
  if (!ready) {
    return {
      replyKey, phase: 'recovering', content: '',
      thinkingMessages: streamedThinkingMessages,
      propertyRecommendations: [],
    }
  }

  let thinkingMessages = streamedThinkingMessages
  for (const history of [ready.thinkings, ready.metadata?.thinkingMessages]) {
    if (!Array.isArray(history)) continue
    const entries = history.filter(entry => typeof entry === 'string' && entry.trim())
    if (entries.length > 0) {
      thinkingMessages = entries
      break
    }
  }
  return {
    replyKey,
    phase: 'completed',
    messageId: ready.id,
    content: ready.content,
    thinkingMessages,
    propertyRecommendations: ready.propertyRecommendations ?? [],
  }
}
