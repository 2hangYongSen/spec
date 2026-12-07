const replyPreviewThinking = [
  '我先按 **虹口区** 和通勤时间筛选，参考 [蜗里找房](https://aiolihomes.com/)。',
  '再对照租金与户型，优先保留 **LOFT** 房源。',
  '核对每套房源到人民广场的开车和公交时间。',
  '把租金和通勤信息都齐全的房源排在前面。',
]

const replyPreviewDictionaries = {
  certification: [{ key: 'aioli', label: '蜗里认证' }],
  unitType: [{ key: 'loft', label: 'LOFT' }],
  orientation: [{ key: 'north', label: '北向' }, { key: 'south', label: '南向' }],
  districtNames: { 310109: '虹口区' },
}

// 这些条目采用消息数据 Spec 中的 NormalizedRecommendation。
const replyPreviewRecommendation = {
  id: 'preview-roomtype-a2',
  source: 'roomtype',
  apartmentId: 'preview-orion',
  unitId: '',
  roomtypeId: 'preview-roomtype-a2',
  apartmentName: '猎户座公寓',
  roomTypeName: 'A2 幢 LOFT 带阳台',
  address: '大连路1053号',
  district: '310109',
  price: '10092-11200',
  areaMin: 59,
  areaMax: 65,
  bedroom: 1,
  hall: 1,
  washroom: 1,
  kitchen: 1,
  unitType: ['loft'],
  orientation: ['north'],
  certificationLevel: ['aioli'],
  match: 'exact',
  highlights: ['可养猫', '独厨独卫', '带阳台', '带健身房'],
  images: [{ url: 'assets/loft-0.jpg' }],
  places: [{ name: '人民广场', meters: 6800, drivingMinutes: 22, transitMinutes: 35 }],
}

const replyPreviewRecommendations = [
  replyPreviewRecommendation,
  {
    ...replyPreviewRecommendation,
    id: 'preview-unit-1201',
    source: 'unit',
    unitId: 'preview-unit-1201',
    roomtypeId: '',
    roomTypeName: 'B 幢 LOFT 带阳台和独立厨卫',
    roomNumber: '1201',
    price: '0',
    areaMin: null,
    areaMax: null,
    bedroom: null,
    hall: null,
    washroom: null,
    kitchen: null,
    orientation: [],
    certificationLevel: [],
    match: 'near',
    highlights: ['带阳台'],
    images: [{ url: 'assets/loft-1.jpg' }],
    places: [{ name: '人民广场', meters: null, drivingMinutes: null, transitMinutes: null }],
  },
  {
    ...replyPreviewRecommendation,
    id: 'preview-unit-missing-details',
    source: 'unit',
    unitId: 'preview-unit-missing-details',
    apartmentId: '',
    roomtypeId: '',
    apartmentName: '',
    roomTypeName: 'LOFT',
    address: '',
    district: '',
    price: '8910-9600',
    areaMin: null,
    areaMax: null,
    bedroom: null,
    hall: null,
    washroom: null,
    kitchen: null,
    unitType: [],
    orientation: [],
    certificationLevel: [],
    match: null,
    highlights: [],
    images: [],
    places: [],
  },
  {
    ...replyPreviewRecommendation,
    id: 'preview-unit-306',
    source: 'unit',
    unitId: 'preview-unit-306',
    roomtypeId: '',
    roomTypeName: '南向一居',
    roomNumber: '306',
    orientation: ['south'],
  },
]

// 每个样例都是 AI 回复 Spec 定义的 AssistantReplyInput。
const replyPreviewWaiting = {
  replyKey: 'preview-reply',
  phase: 'generating',
  content: '',
  thinkingMessages: [],
  propertyRecommendations: [],
}
const replyPreviewFinished = {
  ...replyPreviewWaiting,
  phase: 'completed',
  messageId: 'preview-message',
}
const replyPreviewContent = '我在**虹口区**找到几套适合你的房源。可以先看通勤时间，再对照租金和户型。'
const replyPreviewSingleCard = { ...replyPreviewFinished, propertyRecommendations: [replyPreviewRecommendation] }
const replyPreviewStopped = { ...replyPreviewFinished, content: '您已取消对话' }

const replyPreviewInputs = {
  loading: replyPreviewWaiting,
  'loading-thinking': {
    ...replyPreviewWaiting,
    content: replyPreviewContent,
    thinkingMessages: replyPreviewThinking,
    propertyRecommendations: [replyPreviewRecommendation],
  },
  recovering: { ...replyPreviewWaiting, phase: 'recovering', thinkingMessages: replyPreviewThinking },
  'recovering-empty': { ...replyPreviewWaiting, phase: 'recovering' },
  'four-cards': {
    ...replyPreviewFinished,
    content: replyPreviewContent,
    thinkingMessages: replyPreviewThinking,
    propertyRecommendations: replyPreviewRecommendations,
  },
  'single-card': { ...replyPreviewSingleCard, content: replyPreviewContent },
  'cards-only': replyPreviewSingleCard,
  'cards-without-refresh': replyPreviewSingleCard,
  'text-only': { ...replyPreviewFinished, content: replyPreviewContent },
  'stopped-reply': { ...replyPreviewStopped, thinkingMessages: replyPreviewThinking },
  'stopped-text': replyPreviewStopped,
  'thinking-only': { ...replyPreviewFinished, thinkingMessages: replyPreviewThinking },
  empty: replyPreviewFinished,
}
