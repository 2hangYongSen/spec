const cardPreviewBase = new URL('.', document.currentScript.src)
const cardAssetUrl = (path) => new URL(path, cardPreviewBase).href
const fallbackCover = cardAssetUrl('../../../../../assets/placeholders/default-unit.jpg')
const commuteModes = {
  driving: { icon: '../../../../../assets/icons/driving.svg', label: '开车' },
  transit: { icon: '../../../../../assets/icons/public-transit.svg', label: '公共交通' },
}

const cardTemplate = document.createElement('template')
cardTemplate.innerHTML = `
  <article class="card">
    <div class="photo">
      <img class="cover" alt="">
      <span class="verified" hidden>
        <img class="cert-icon" alt="">
        <span class="cert-label"></span>
      </span>
    </div>
    <div class="body">
      <h2 class="title"></h2>
      <div class="tags" hidden></div>
      <p class="location"></p>
      <section class="trip" aria-label="通勤" hidden></section>
      <div class="foot">
        <div class="price">
          <span class="rent-amount"></span>
          <small class="rent-unit"></small>
          <span class="rent-pending" hidden></span>
        </div>
      </div>
    </div>
  </article>`

function renderTag({ kind, text }) {
  const tag = document.createElement('span')
  if (kind === 'exact' || kind === 'near') {
    tag.classList.add('match', kind)
    const icon = document.createElement('img')
    icon.src = cardAssetUrl(`assets/match-${kind}.svg`)
    icon.alt = ''
    tag.append(icon)
  } else if (kind === 'fixed') {
    tag.classList.add('base')
  }
  tag.append(text)
  return tag
}

function renderTripStop({ destination, distance, modes }) {
  const stop = document.createElement('div')
  stop.className = 'trip-stop'
  const line = document.createElement('div')
  line.className = 'trip-line'
  const place = document.createElement('strong')
  place.textContent = destination
  line.append('距离 ', place, ' ', distance)

  const badges = document.createElement('div')
  badges.className = 'modes'
  for (const mode of modes) {
    const { icon, label } = commuteModes[mode.kind]
    const badge = document.createElement('span')
    const image = document.createElement('img')
    image.src = cardAssetUrl(icon)
    image.alt = label
    image.width = 16
    image.height = 16
    badge.append(image, mode.text)
    badges.append(badge)
  }
  stop.append(line, badges)
  return stop
}

function fitTags(tags) {
  const items = Array.from(tags.children)
  items.forEach(item => { item.hidden = false })
  let rows = 0
  let rowTop
  let visibleCount = 0
  const rightEdge = tags.getBoundingClientRect().right
  for (const item of items) {
    const { top, right } = item.getBoundingClientRect()
    if (top !== rowTop) {
      rows += 1
      rowTop = top
    }
    if (rows > 2 || right > rightEdge + 0.5) break
    visibleCount += 1
  }
  items.slice(visibleCount).forEach(item => { item.hidden = true })
}

function renderCard(cardView, container) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true)
  card.setAttribute('aria-label', cardView.title)
  const cover = card.querySelector('.cover')
  cover.addEventListener('error', () => {
    cover.src = fallbackCover
    cover.alt = '默认房源封面'
  }, { once: true })
  cover.src = cardView.coverUrl ? cardAssetUrl(cardView.coverUrl) : fallbackCover
  cover.alt = cardView.coverUrl ? cardView.title : '默认房源封面'

  card.querySelector('.title').textContent = cardView.title
  card.querySelector('.location').textContent = cardView.address
  card.querySelector('.verified').hidden = !cardView.certLabel
  if (cardView.certLabel) {
    card.querySelector('.cert-icon').src = cardAssetUrl('../../../../../assets/brand/certification-shield.svg')
  }
  card.querySelector('.cert-label').textContent = cardView.certLabel

  const tags = card.querySelector('.tags')
  tags.hidden = cardView.tags.length === 0
  tags.replaceChildren(...cardView.tags.map(renderTag))
  const trip = card.querySelector('.trip')
  trip.hidden = cardView.trip.length === 0
  trip.replaceChildren(...cardView.trip.map(renderTripStop))

  const amount = card.querySelector('.rent-amount')
  const unit = card.querySelector('.rent-unit')
  const pending = card.querySelector('.rent-pending')
  amount.textContent = cardView.rent.amount
  unit.textContent = cardView.rent.unit
  pending.textContent = cardView.rent.pending
  pending.hidden = !cardView.rent.pending
  amount.hidden = unit.hidden = !pending.hidden

  container.append(card)
  let measuredWidth
  const resizeObserver = new ResizeObserver(([entry]) => {
    const { width } = entry.contentRect
    if (width === measuredWidth || tags.hidden) return
    measuredWidth = width
    fitTags(tags)
  })
  resizeObserver.observe(tags)
  document.fonts.ready.then(() => fitTags(tags))
}

const standalonePreview = document.querySelector('[data-card-preview]')
if (standalonePreview) {
  const selectedCase = new URLSearchParams(location.search).get('case')
  const cardView = Object.hasOwn(cardViewExamples, selectedCase)
    ? cardViewExamples[selectedCase]
    : cardViewExamples.complete
  renderCard(cardView, standalonePreview)
}
