const showPreviewToast = (() => {
  const toast = document.createElement('div')
  toast.className = 'preview-toast'
  toast.setAttribute('role', 'status')
  document.body.append(toast)

  let dismissTimer
  return (message) => {
    const text = message.trim()
    if (!text) return

    toast.textContent = text
    clearTimeout(dismissTimer)
    dismissTimer = setTimeout(() => { toast.textContent = '' }, 1500)
  }
})()
