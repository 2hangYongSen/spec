import { resolveCertifications } from '../../../../_shared/certification/reference.mjs'
import { formatAmount, formatAreaRange, formatRoomLayout } from '../../../../_shared/formatting/reference.mjs'

const certificationLabel = '蜗里认证'

// 单价和区间在上游已归一化。原生数字转成字符串时也可能使用科学记数法。
const pricePattern = /^(\d+(?:\.\d+)?(?:e[+-]?\d+)?)(?:-(\d+(?:\.\d+)?(?:e[+-]?\d+)?))?$/i

function titleFor({ source, apartmentName, roomTypeName, roomNumber }) {
  const apartment = apartmentName.trim() || '公寓名称待确认'
  const roomType = roomTypeName.trim() || '房型名称待确认'
  const title = `${apartment} · ${roomType}`
  if (source.trim() === 'unit') {
    return `${title} · ${roomNumber?.trim() || '房间号待确认'}`
  }
  return title
}

function certificationFor(codes, dictionary) {
  const certified = resolveCertifications(codes, dictionary).some(({ label }) => label === certificationLabel)
  return certified ? certificationLabel : null
}

function dictionaryLabels(codes, dictionary) {
  const labels = new Set()
  for (const code of codes) {
    const key = code.trim().toLowerCase()
    if (!key) continue
    const label = dictionary.find(entry => entry.key.toLowerCase() === key)?.label.trim()
    if (label) labels.add(label)
  }
  return [...labels]
}

function tagsFor(recommendation, unitType, orientation) {
  const tags = []
  const { match, source, highlights, areaMin, areaMax } = recommendation
  if (match === 'exact') tags.push({ kind: 'exact', text: '精准匹配' })
  if (match === 'near') tags.push({ kind: 'near', text: '相近推荐' })

  tags.push({ kind: 'fixed', text: formatRoomLayout(recommendation, '房型结构暂未确认') })
  const unitTypes = dictionaryLabels(recommendation.unitType, unitType)
  tags.push({ kind: 'fixed', text: unitTypes.join('/') || '户型暂未确认' })
  tags.push({ kind: 'fixed', text: formatAreaRange(areaMin, areaMax, '㎡', '面积暂未确认') })

  const orientations = dictionaryLabels(recommendation.orientation, orientation)
  const direction = source.trim() === 'roomtype' ? orientations.join('/') : orientations[0]
  tags.push({ kind: 'fixed', text: direction || '朝向暂未确认' })

  for (const highlight of highlights) {
    const text = highlight.trim()
    if (text) tags.push({ kind: 'extra', text })
  }
  return tags
}

function addressFor({ district, address }, districtNames) {
  const code = district.trim()
  const street = address.trim()
  const mapped = code && Object.hasOwn(districtNames, code) ? districtNames[code].trim() : ''
  const districtName = mapped || (/^\d+$/.test(code) ? '' : code)
  if (!districtName || !street || street.includes(districtName)) {
    return street || districtName || '地址待确认'
  }
  return `${districtName} · ${street}`
}

function distanceFor(meters) {
  if (meters === null) return '· 距离待确认'
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`
}

function minutesFor(minutes) {
  return minutes === null ? '待确认' : `约 ${Math.round(minutes)} 分钟`
}

function stopFor({ name, meters, drivingMinutes, transitMinutes }) {
  return {
    destination: name || '目的地待确认',
    distance: distanceFor(meters),
    modes: [
      { kind: 'driving', text: minutesFor(drivingMinutes) },
      { kind: 'transit', text: minutesFor(transitMinutes) },
    ],
  }
}

function displayAmount(price) {
  const match = pricePattern.exec(price)
  if (!match) return null
  const amounts = match.slice(1).map(Number).filter(value => Number.isFinite(value) && value > 0)
  const formattedAmounts = new Set(amounts.map(value => formatAmount(value, null)))
  formattedAmounts.delete('0')
  return [...formattedAmounts].join('-') || null
}

function rentFor(price) {
  const amount = displayAmount(price)
  return amount === null
    ? { amount: null, unit: null, pending: '租金暂未确认' }
    : { amount, unit: '元/月', pending: null }
}

/** 将已归一化的房源与字典快照转成 CardView。 */
export function toCardView(
  recommendation,
  { certification = [], unitType = [], orientation = [], districtNames = {} } = {},
) {
  return {
    coverUrl: recommendation.images[0]?.url ?? null,
    certLabel: certificationFor(recommendation.certificationLevel, certification),
    title: titleFor(recommendation),
    tags: tagsFor(recommendation, unitType, orientation),
    address: addressFor(recommendation, districtNames),
    trip: recommendation.places.slice(0, 2).map(stopFor),
    rent: rentFor(recommendation.price),
  }
}
