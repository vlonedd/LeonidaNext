const dialog = document.querySelector('dialog')
const frames = Array.from(document.querySelectorAll('.frame'))
let current = 0
function display(index) {
  current = (index + frames.length) % frames.length
  const frame = frames[current]
  const item = frame.closest('figure')
  const image = dialog.querySelector('img')
  image.src = frame.href
  image.alt = frame.querySelector('img').alt
  dialog.querySelector('.full').href = frame.href
  dialog.querySelector('#caption').textContent = [item.querySelector('small').textContent, item.querySelector('h3').textContent, (current + 1) + ' / ' + frames.length].join(' · ')
}
if (dialog.showModal) {
  frames.forEach((frame, i) => frame.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    display(i)
    dialog.showModal()
  }))
  dialog.querySelector('.prev').onclick = () => display(current - 1)
  dialog.querySelector('.next').onclick = () => display(current + 1)
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') display(current - 1)
    if (e.key === 'ArrowRight') display(current + 1)
  })
}
const filters = document.querySelector('.filters')
filters.hidden = false
const buttons = Array.from(filters.children)
buttons.forEach((button, index) => button.onclick = () => {
  buttons.forEach(b => b.setAttribute('aria-pressed', String(button === b)))
  document.querySelectorAll('#builds details').forEach(entry => {
    entry.hidden = index !== 0 && button.textContent !== entry.querySelector('small').textContent
    if (!entry.hidden) entry.open = index !== 0 || entry.hasAttribute('data-latest')
  })
})
const lang = document.querySelector('.lang')
lang.onclick = () => { lang.hash = location.hash }

// Keyboard and assistive technology use the native range. Pointer drags use
// the full image width, including both endpoints, regardless of thumb width.
function initComparison(section) {
  const panel = section.querySelector('.wipe')
  const slider = panel.querySelector('input')
  const choices = section.querySelector('.choices')
  const presets = choices.querySelectorAll('button')
  const ru = document.documentElement.lang === 'ru'
  function render() {
    const n = slider.valueAsNumber
    panel.style.setProperty('--split', n + '%')
    panel.toggleAttribute('data-edge', n === 0 || n === 100)
    slider.setAttribute('aria-valuetext', ru
      ? 'Сборка 154 — ' + n + '%, сборка 157 — ' + (100 - n) + '%'
      : 'Build 154 at ' + n + '%, build 157 at ' + (100 - n) + '%')
    presets.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.split) === n)))
  }
  function setSplit(value) {
    slider.value = String(value)
    render()
  }
  slider.addEventListener('input', render)
  presets.forEach(b => b.addEventListener('click', () => setSplit(b.dataset.split)))
  let drag = null
  function move(e) {
    const rect = panel.getBoundingClientRect()
    if (rect.width) setSplit(Math.round(100 * (e.clientX - rect.left) / rect.width))
  }
  panel.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag !== null) return
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, active:e.pointerType !== 'touch'}
    panel.setPointerCapture(e.pointerId)
    if (drag.active) {
      slider.focus({preventScroll:true})
      move(e)
    }
  })
  panel.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    if (!drag.active) {
      const dx = Math.abs(e.clientX - drag.x)
      if (dx < 4 || dx < Math.abs(e.clientY - drag.y)) return
      drag.active = true
    }
    move(e)
  })
  function end(e) {
    if (!drag || drag.id !== e.pointerId) return
    if (e.type === 'pointerup') move(e)
    drag = null
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    panel.addEventListener(event, end)
  }
  render()
  slider.hidden = choices.hidden = section.querySelector('.instructions').hidden = false
  panel.classList.add('interactive')
}
const comparison = document.getElementById('compare')
if (comparison) initComparison(comparison)
