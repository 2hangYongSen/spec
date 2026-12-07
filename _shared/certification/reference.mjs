const uncertifiedKeys = new Set(['none', 'uncertified'])

/** 根据编码解析有效认证，按字典排序，同序保留编码出现顺序。 */
export function resolveCertifications(codes, dictionary) {
  const items = []
  for (const code of new Set(codes)) {
    if (uncertifiedKeys.has(code)) continue
    const entry = dictionary.find(item => item.key === code)
    if (entry?.label && !entry.label.includes('未认证')) items.push(entry)
  }
  return items.sort((left, right) => (left.sortOrder ?? 999) - (right.sortOrder ?? 999))
}
