/** 将有限的非负金额格式化为最多两位小数的文本，缺值时使用指定占位。 */
export function formatAmount(amount, unit = '元/月', empty = '价格待定') {
  if (!Number.isFinite(amount) || amount < 0) return empty
  return `${Number(amount.toFixed(2))}${unit ?? ''}`
}

/** 输入为按序排列的面积上下限，单位为平方米。 */
export function formatAreaRange(min, max, unit = '㎡', empty = '--') {
  const hasMin = Number.isFinite(min) && min > 0
  const hasMax = Number.isFinite(max) && max > 0
  if (!hasMin && !hasMax) return empty
  if (!hasMin) return `${Math.trunc(max)}${unit}`
  if (!hasMax || min === max) return `${Math.trunc(min)}${unit}`
  return `${Math.trunc(min)}-${Math.trunc(max)}${unit}`
}

/** 按室、厅、卫、厨组合正整数数量。 */
export function formatRoomLayout({ bedroom, hall, washroom, kitchen }, empty = '--') {
  const rooms = [[bedroom, '室'], [hall, '厅'], [washroom, '卫'], [kitchen, '厨']]
  return rooms.filter(([count]) => Number.isInteger(count) && count > 0)
    .map(([count, unit]) => `${count}${unit}`).join('') || empty
}
