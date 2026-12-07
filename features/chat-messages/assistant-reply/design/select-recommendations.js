// 对应 AI 回复 Spec 的 I-01。后项覆盖同键房源，原有展示顺序保留。
function selectRecommendations(propertyRecommendations) {
  const byProperty = new Map()
  for (const recommendation of propertyRecommendations) {
    const source = recommendation.source.trim()
    const id = source === 'unit' ? recommendation.unitId.trim()
      : source === 'roomtype' ? recommendation.roomtypeId.trim() : ''
    if (id) byProperty.set(`${source}:${id}`, recommendation)
  }
  return [...byProperty.values()].slice(0, 4)
}
