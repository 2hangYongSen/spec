// 样例使用功能 Spec 中定义的 CardView。
const cardViewExamples = {
  complete: {
    coverUrl: 'assets/loft-0.jpg',
    certLabel: '蜗里认证',
    title: '猎户座公寓 · A2 幢 LOFT 带阳台',
    tags: [
      { kind: 'exact', text: '精准匹配' },
      { kind: 'fixed', text: '1室1厅1卫1厨' },
      { kind: 'fixed', text: 'LOFT' },
      { kind: 'fixed', text: '59-65㎡' },
      { kind: 'fixed', text: '北向' },
      { kind: 'extra', text: '可养猫' },
      { kind: 'extra', text: '独厨独卫' },
      { kind: 'extra', text: '带阳台' },
      { kind: 'extra', text: '带健身房' },
    ],
    address: '虹口区 · 大连路1053号',
    trip: [{
      destination: '人民广场',
      distance: '6.8 km',
      modes: [
        { kind: 'driving', text: '约 22 分钟' },
        { kind: 'transit', text: '约 35 分钟' },
      ],
    }],
    rent: { amount: '10092-11200', unit: '元/月', pending: null },
  },
  'missing-details': {
    coverUrl: null,
    certLabel: null,
    title: '公寓名称待确认 · LOFT · 房间号待确认',
    tags: [
      { kind: 'fixed', text: '房型结构暂未确认' },
      { kind: 'fixed', text: '户型暂未确认' },
      { kind: 'fixed', text: '面积暂未确认' },
      { kind: 'fixed', text: '朝向暂未确认' },
    ],
    address: '地址待确认',
    trip: [],
    rent: { amount: '8910-9600', unit: '元/月', pending: null },
  },
  'pending-rent': {
    coverUrl: 'assets/loft-1.jpg',
    certLabel: null,
    title: '猎户座公寓 · B 幢 LOFT 带阳台和独立厨卫 · 1201',
    tags: [
      { kind: 'near', text: '相近推荐' },
      { kind: 'fixed', text: '房型结构暂未确认' },
      { kind: 'fixed', text: 'LOFT' },
      { kind: 'fixed', text: '面积暂未确认' },
      { kind: 'fixed', text: '朝向暂未确认' },
      { kind: 'extra', text: '带阳台' },
    ],
    address: '虹口区 · 大连路1053号',
    trip: [{
      destination: '人民广场',
      distance: '· 距离待确认',
      modes: [
        { kind: 'driving', text: '待确认' },
        { kind: 'transit', text: '待确认' },
      ],
    }],
    rent: { amount: null, unit: null, pending: '租金暂未确认' },
  },
}
