(() => {
  'use strict'
  document.documentElement.classList.add("js")
  const articles = [...document.querySelectorAll('main > article')]
  const select = document.querySelector('select')
  const link = document.querySelector('.cross')
  const brand = document.querySelector('.brand')
  const home = document.body.classList.contains('home')
  const key = 'mori-language'
  let saved
  try { saved = localStorage.getItem(key) } catch {}
  const pick = () => {
    const options = [location.hash.slice(1), saved, ...(navigator.languages || [navigator.language]), 'en']
    for (const option of options) {
      if (!option) continue
      const code = option.toLowerCase().split(/[-_]/)[0]
      const page = articles.find(item => item.id === (code === 'in' ? 'id' : code))
      if (page) return page
    }
  }
  const display = () => {
    const active = pick()
    for (const article of articles) article.hidden = article !== active
    document.documentElement.lang = active.lang
    document.title = active.dataset.title
    select.value = active.id
    select.setAttribute('aria-label', active.dataset.label)
    select.parentElement.hidden = false
    link.textContent = active.dataset.nav
    link.href = active.dataset.link
    brand.href = (home ? './#' : './app/#') + active.id
    window.scrollTo(0, 0)
  }
  select.addEventListener('change', () => {
    saved = select.value
    try { localStorage.setItem(key, saved) } catch {}
    history.replaceState(null, '', '#' + saved)
    display()
  })
  window.addEventListener('hashchange', display)
  document.addEventListener('click', event => {
    if (event.target.closest('.top, .home .brand')) {
      event.preventDefault()
      window.scrollTo(0, 0)
      brand.focus({preventScroll: true})
    }
  })
  display()
  if (!home) return
  for (const article of articles) {
    const tiles = [...article.querySelectorAll('.tile')]
    const modal = article.querySelector('dialog')
    const image = modal.querySelector('.image')
    const time = modal.querySelector('time')
    const dateFormat = new Intl.DateTimeFormat(article.lang, {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
    })
    const controls = modal.querySelectorAll('.pager button')
    let current = 1
    const show = n => {
      current = (n + tiles.length) % tiles.length
      const entry = tiles[current].dataset
      image.className = 'image p' + entry.photo
      time.dateTime = '2026-05-' + entry.day.padStart(2, '0')
      time.textContent = dateFormat.format(new Date(time.dateTime))
      modal.querySelector('h2').textContent = entry.title
      modal.querySelector('p').textContent = entry.note
      modal.querySelector('.pager span').textContent = (current + 1) + ' / ' + tiles.length
      if (!modal.open) modal.showModal()
    }
    tiles.forEach((tile,i) => tile.addEventListener('click', () => show(i)))
    article.querySelector('.sample').addEventListener('click', () => show(1))
    controls.forEach((button,i) => button.addEventListener('click', () => show(current + (i ? 1 : -1))))
    modal.querySelector('.close').addEventListener('click', () => modal.close())
    modal.addEventListener('click', event => {
      if (event.target === modal) modal.close()
    })
    modal.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') show(current - 1)
      if (event.key === 'ArrowRight') show(current + 1)
    })
    const preview = article.querySelector('.preview img')
    const choices = [...article.querySelectorAll('.option')]
    for (const button of choices) {
      button.addEventListener('click', () => {
        for (const choice of choices) choice.setAttribute('aria-pressed', String(button === choice))
        preview.src = '../img/' + button.dataset.screen + '.webp'
        preview.alt = button.querySelector('b').textContent
        if (matchMedia('(max-width:740px)').matches) {
          const rect = preview.getBoundingClientRect()
          const end = button.getBoundingClientRect().bottom
          if (rect.top < 0 || end > window.innerHeight) {
            window.scrollBy({top: Math.max(rect.top - 18, end - window.innerHeight + 14),
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
          }
        }
      })
    }
  }
})()
