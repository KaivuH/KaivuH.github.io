// The HTML includes the complete lists. Only add filters when JavaScript is available.
function enableFilters(section) {
  const controls = section.querySelector('.filters')
  const buttons = [...controls.querySelectorAll('button[data-view]')]
  const list = document.getElementById(buttons[0].getAttribute('aria-controls'))
  const entries = [...list.children]
  const crossLinks = section.querySelectorAll('.more-links a')
  const matches = (item, view) => item.dataset.views.split(' ').includes(view)
  function show(view) {
    const selected = view.endsWith('-all') ? entries : entries.filter((item) => matches(item, view))
    if (view === 'writing') selected.sort((a, b) => Number(a.dataset.rank) - Number(b.dataset.rank))
    list.replaceChildren(...selected)
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view))
    }
    for (const link of crossLinks) link.hidden = !matches(link, view)
  }
  function fromHash() {
    const view = location.hash.slice(1)
    if (!buttons.some((button) => button.dataset.view === view)) return
    show(view)
    section.scrollIntoView({ block: 'start' })
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const view = button.dataset.view
      show(view)
      history.replaceState(null, '', '#' + view)
    })
  }
  controls.hidden = false
  show(section.id)
  window.addEventListener('hashchange', fromHash)
  fromHash()
}
document.querySelectorAll('.shelf').forEach(enableFilters)

function enableGallery(dialog) {
  const figures = [...dialog.querySelectorAll('figure')]
  let current = 0
  function select(index) {
    current = (index + figures.length) % figures.length
    const selected = figures[current]
    for (const figure of figures) figure.hidden = figure !== selected
    const image = selected.querySelector('img')
    if (!image.hasAttribute('src')) image.src = image.dataset.src
    dialog.setAttribute('aria-labelledby', selected.querySelector('h2').id)
    dialog.setAttribute('aria-describedby', selected.querySelector('blockquote').id)
  }
  function turn(direction) {
    select(current + direction)
    figures[current].querySelector(direction === 1 ? '.next-animal' : '.prev-animal').focus()
  }
  for (const link of document.querySelectorAll('[data-animal]')) {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      select(figures.findIndex((figure) => figure.dataset.id === link.dataset.animal))
      dialog.showModal()
    })
  }
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      turn(event.key === 'ArrowRight' ? 1 : -1)
    }
  })
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('.exit')) dialog.close()
    if (event.target.closest('.prev-animal')) turn(-1)
    if (event.target.closest('.next-animal')) turn(1)
    if (event.target === dialog) {
      const { left, right, top, bottom } = dialog.getBoundingClientRect()
      if (
        event.clientX < left ||
        event.clientX > right ||
        event.clientY < top ||
        event.clientY > bottom
      )
        dialog.close()
    }
  })
}
const dialog = document.querySelector('#animals')
if (dialog?.showModal) enableGallery(dialog)
