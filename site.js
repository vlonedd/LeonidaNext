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
    if (!entry.hidden) entry.open = index !== 0 || entry.querySelector('b').textContent === '139'
  })
})
const lang = document.querySelector('.lang')
lang.onclick = () => { lang.hash = location.hash }
