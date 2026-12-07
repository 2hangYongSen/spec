const waiting = { input: replyPreviewInputs.loading, label: '等待首条思考' }
const completed = {
  input: replyPreviewInputs['four-cards'],
  hasRefreshCallback: true,
  label: '已收到正文和推荐',
}
const stepDurationMs = 1800

const stage = document.querySelector('.bubble-stage')
const status = document.querySelector('.step-status')
const scenarioButtons = [...document.querySelectorAll('[data-scenario]')]
const previous = document.querySelector('#previous-step')
const playback = document.querySelector('#toggle-playback')
const next = document.querySelector('#next-step')

const scenarios = buildScenarios()
let scenario = 'complete'
let stepIndex = 0
let playbackTimer

function buildScenarios() {
  const thinkingSteps = replyPreviewThinking.map((_, index) => ({
    input: { ...waiting.input, thinkingMessages: replyPreviewThinking.slice(0, index + 1) },
    label: `收到第 ${index + 1} 条思考`,
  }))
  const partialThinkingCount = Math.ceil(thinkingSteps.length / 2)
  const partialThinkingSteps = thinkingSteps.slice(0, partialThinkingCount)
  const thinkingMessages = replyPreviewThinking.slice(0, partialThinkingCount)
  const stopped = {
    input: { ...replyPreviewInputs['stopped-reply'], thinkingMessages },
    label: '收到停止后的正文',
  }
  const interrupted = {
    input: { ...replyPreviewInputs.recovering, thinkingMessages },
    label: '切后台后 SSE 中断',
  }
  return {
    complete: [waiting, ...thinkingSteps, completed],
    stop: [waiting, ...partialThinkingSteps, stopped],
    recovery: [
      waiting,
      ...partialThinkingSteps,
      interrupted,
      { ...interrupted, label: '回前台轮询原回复' },
      { ...completed, label: '轮询取得完整回复' },
    ],
  }
}

function isLastStep() {
  return stepIndex === scenarios[scenario].length - 1
}

function updateControls() {
  for (const button of scenarioButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.scenario === scenario))
  }
  previous.disabled = stepIndex === 0
  next.disabled = isLastStep()
  playback.textContent = playbackTimer ? '暂停' : (isLastStep() ? '重播' : '播放')
}

function renderStep(resetExpansion = false) {
  const steps = scenarios[scenario]
  const step = steps[stepIndex]
  status.textContent = `${stepIndex + 1} / ${steps.length} · ${step.label}`
  stage.contentWindow.postMessage({
    type: 'assistant-preview:reply',
    input: step.input,
    hasRefreshCallback: step.hasRefreshCallback,
    resetExpansion,
  }, '*')
  updateControls()
}

function pause() {
  clearTimeout(playbackTimer)
  playbackTimer = undefined
  updateControls()
}

function scheduleNext() {
  if (isLastStep()) return
  playbackTimer = setTimeout(() => {
    playbackTimer = undefined
    stepIndex += 1
    renderStep()
    scheduleNext()
  }, stepDurationMs)
  updateControls()
}

function playScenario(name) {
  pause()
  scenario = name
  stepIndex = 0
  renderStep(true)
  scheduleNext()
}

window.addEventListener('message', event => {
  if (event.source !== stage.contentWindow || event.data?.type !== 'assistant-preview:ready') return
  stepIndex = 0
  pause()
  for (const button of [...scenarioButtons, playback]) button.disabled = false
  renderStep(true)
})

for (const button of scenarioButtons) {
  button.addEventListener('click', () => playScenario(button.dataset.scenario))
}
previous.addEventListener('click', () => {
  pause()
  stepIndex -= 1
  renderStep()
})
next.addEventListener('click', () => {
  pause()
  stepIndex += 1
  renderStep()
})
playback.addEventListener('click', () => {
  if (playbackTimer) pause()
  else if (isLastStep()) playScenario(scenario)
  else scheduleNext()
})

stage.src = 'preview.html?case=loading'
