// Version switcher, injected into every build by build-versions.sh, so v1/v2 code stays untouched.
// It sits in the header's empty right-hand slot; on phones (slot hidden) it sits beside the title.
(() => {
  const versions = ['v1', 'v2', 'v3']
  const here = location.pathname.match(/\/(v\d+)\//)?.[1]
  const style = document.createElement('style')
  style.textContent = `
    .vs { justify-self: end; display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: var(--edge, rgba(0,0,0,.08)); font: 600 12px/1 system-ui, sans-serif; }
    .vs a { padding: 5px 10px; border-radius: 999px; color: inherit; opacity: .7; text-decoration: none; }
    .vs a[aria-current] { background: var(--card, #fff); opacity: 1; box-shadow: 0 1px 3px rgba(0,0,0,.15); }
    .vs a:focus-visible { outline: 2px solid #7f85f5; }
    @media (max-width: 1000px) { .nav { grid-template-columns: 1fr auto; } .nav > :nth-child(2) { grid-column: 1 / -1; } .nav > span.vs-slot { display: block; grid-row: 1; grid-column: 2; } .vs a { padding: 5px 8px; } }`
  document.head.append(style)
  const mount = () => {
    const slot = document.querySelector('header.nav > span:last-child')
    if (!slot) return requestAnimationFrame(mount)
    slot.classList.add('vs-slot')
    const nav = document.createElement('nav')
    nav.className = 'vs'
    nav.setAttribute('aria-label', 'App version')
    for (const v of versions) {
      const a = document.createElement('a')
      a.textContent = v
      a.href = `../${v}/`
      if (v === here) a.setAttribute('aria-current', 'page')
      a.addEventListener('click', () => (a.href = `../${v}/${location.search}`)) // carry current settings
      nav.append(a)
    }
    slot.append(nav)
  }
  mount()
})()
