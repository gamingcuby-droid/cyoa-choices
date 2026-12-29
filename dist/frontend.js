// CYOA Choices (frontend): deals the Five Paths under the latest reply, plus the settings tab.
export function setup(ctx) {
  // Animations only move and fade things (cheap on phones), run once, and are
  // skipped when your device asks for reduced motion.
  const removeStyle = ctx.dom.addStyle(`
    .cyoa-box { display: flex; flex-direction: column; gap: 8px; margin: 14px 0 6px; }
    .cyoa-head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 0 2px; }
    .cyoa-title { font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--lumiverse-text-muted); }
    .cyoa-title::before { content: '✦ '; color: var(--lumiverse-accent); }
    .cyoa-fate { display: inline-flex; align-items: center; gap: 6px; font: inherit; font-size: 12px; color: var(--lumiverse-text);
      background: var(--lumiverse-fill-subtle); border: 1px solid var(--lumiverse-border); border-radius: 999px;
      padding: 5px 14px; cursor: pointer; transition: transform .12s ease, border-color .2s ease; }
    .cyoa-die { display: inline-block; font-size: 15px; line-height: 1; }
    .cyoa-rolling .cyoa-die { animation: cyoa-spin .35s linear 2; }

    .cyoa-btn { --path: var(--lumiverse-accent); position: relative; display: flex; align-items: center; gap: 12px; width: 100%;
      text-align: left; padding: 11px 12px; font: inherit; color: var(--lumiverse-text); cursor: pointer; overflow: hidden;
      background: var(--lumiverse-fill-subtle);
      background: linear-gradient(100deg, color-mix(in srgb, var(--path) 16%, transparent), transparent 55%), var(--lumiverse-fill-subtle);
      border: 1px solid var(--lumiverse-border);
      border: 1px solid color-mix(in srgb, var(--path) 28%, var(--lumiverse-border));
      border-radius: 14px; white-space: normal; overflow-wrap: anywhere; -webkit-tap-highlight-color: transparent;
      transition: transform .12s ease, border-color .2s ease; }
    .cyoa-btn::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--path); opacity: .8; }
    .cyoa-btn:active, .cyoa-fate:active { transform: scale(.975); }
    .cyoa-btn:focus-visible, .cyoa-btn.cyoa-picked, .cyoa-btn.cyoa-lit { border-color: var(--path); }
    @media (hover: hover) { .cyoa-btn:hover { border-color: var(--path); transform: translateY(-1px); }
      .cyoa-fate:hover { border-color: var(--lumiverse-accent); } }
    .cyoa-btn.cyoa-lit { transform: scale(1.02); }
    .cyoa-heart { --path: #e86f91; } .cyoa-wits { --path: #5fb3d9; } .cyoa-force { --path: #e8915a; }
    .cyoa-voice { --path: #8fc46b; } .cyoa-wild { --path: #b58cf0; }

    .cyoa-badge { display: flex; flex: 0 0 62px; flex-direction: column; align-items: center; gap: 5px; color: var(--path); }
    .cyoa-icon { display: block; width: 58px; height: 58px; }
    .cyoa-icon svg { display: block; width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .cyoa-icon .t { fill: currentColor; fill-opacity: .24; } .cyoa-icon .s { fill: currentColor; stroke: none; }
    .cyoa-icon .k { fill: #14101a; } .cyoa-icon .h { stroke-width: 1.3; opacity: .7; }
    .cyoa-name { font-size: 9px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
    .cyoa-body { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; }
    .cyoa-action { font-size: 14px; line-height: 1.4; }
    .cyoa-whisper { font-size: 12px; line-height: 1.35; font-style: italic; color: var(--lumiverse-text-muted); }
    .cyoa-danger { align-self: flex-start; font-size: 8px; letter-spacing: 2px; color: var(--path); white-space: nowrap; }

    .cyoa-btn.cyoa-hidden { border-style: dashed;
      background: repeating-linear-gradient(45deg, rgba(181,140,240,.11) 0 8px, transparent 8px 16px), var(--lumiverse-fill-subtle); }
    .cyoa-hidden::after { content: ''; position: absolute; top: 0; bottom: 0; left: 0; width: 45%; pointer-events: none; opacity: 0;
      background: linear-gradient(100deg, transparent, rgba(255,255,255,.14), transparent); }

    .cyoa-enter > * { animation: cyoa-deal .34s cubic-bezier(.2,.8,.3,1) backwards; }
    .cyoa-enter > :nth-child(2) { animation-delay: .05s; } .cyoa-enter > :nth-child(3) { animation-delay: .11s; }
    .cyoa-enter > :nth-child(4) { animation-delay: .17s; } .cyoa-enter > :nth-child(5) { animation-delay: .23s; }
    .cyoa-enter > :nth-child(6) { animation-delay: .29s; } .cyoa-enter > :nth-child(7) { animation-delay: .35s; }
    .cyoa-enter .cyoa-hidden::after { animation: cyoa-shine 1s ease .7s 2; }
    .cyoa-btn.cyoa-flip { animation: cyoa-flip .42s ease; }
    .cyoa-picked .cyoa-icon { animation: cyoa-pop .36s ease; }

    @keyframes cyoa-deal { from { opacity: 0; transform: translateY(14px) scale(.97); } }
    @keyframes cyoa-flip { from { opacity: .2; transform: perspective(600px) rotateX(-90deg); } }
    @keyframes cyoa-pop { 50% { transform: scale(1.22); } }
    @keyframes cyoa-spin { to { transform: rotate(360deg); } }
    @keyframes cyoa-shine { from { opacity: 1; transform: translateX(-110%); } to { opacity: 1; transform: translateX(330%); } }

    .cyoa-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 2px 2px 0; }
    .cyoa-foot .cyoa-gear { padding: 5px 9px; color: var(--lumiverse-text-muted); }
    .cyoa-foot svg { display: block; width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .cyoa-foot .cyoa-nudge-open { border-color: var(--lumiverse-accent); }
    .cyoa-nudge { display: flex; flex: 1 0 100%; flex-direction: column; gap: 8px; min-width: 0; } .cyoa-nudge[hidden] { display: none; }
    .cyoa-line, .cyoa-quick { display: flex; gap: 6px; min-width: 0; } .cyoa-quick { flex-wrap: wrap; }
    .cyoa-line input { flex: 1; min-width: 0; padding: 8px 14px; font: inherit; font-size: 16px; color: var(--lumiverse-text);
      background: var(--lumiverse-fill-subtle); border: 1px solid var(--lumiverse-border); border-radius: 999px; outline: none; }
    .cyoa-line input:focus { border-color: var(--lumiverse-accent); }
    .cyoa-line input::placeholder { color: var(--lumiverse-text-muted); opacity: .8; }
    .cyoa-nudge :disabled { opacity: .5; cursor: default; }
    .cyoa-error { flex: 1 0 100%; font-size: 12px; line-height: 1.4; color: var(--lumiverse-danger, #e5707a); overflow-wrap: anywhere; }
    .cyoa-error:empty { display: none; }
    .cyoa-busy .cyoa-btn { opacity: .5; } .cyoa-busy .cyoa-again { cursor: default; }
    .cyoa-busy .cyoa-again svg { animation: cyoa-spin .9s linear infinite; }

    .cyoa-set { display: flex; flex-direction: column; gap: 20px; padding: 14px; color: var(--lumiverse-text); font-size: 14px; }
    .cyoa-set h3 { margin: 0 0 8px; font-size: 13px; font-weight: 600; }
    .cyoa-set p { margin: 6px 0 0; font-size: 12px; line-height: 1.45; color: var(--lumiverse-text-muted); }
    .cyoa-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; } .cyoa-row h3 { margin: 0; }
    .cyoa-chips { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
    .cyoa-segs { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 6px; }
    .cyoa-moods { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } .cyoa-moods > :first-child { grid-column: 1 / -1; }
    .cyoa-opt { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-width: 0; min-height: 40px;
      padding: 7px 4px; font: inherit; font-size: 13px; color: var(--lumiverse-text-muted); cursor: pointer; background: var(--lumiverse-fill-subtle);
      border: 1px solid var(--lumiverse-border); border-radius: 12px; -webkit-tap-highlight-color: transparent; }
    .cyoa-opt[aria-pressed="true"] { color: var(--lumiverse-text); border-color: var(--path, var(--lumiverse-primary)); background: color-mix(in srgb, var(--path, var(--lumiverse-primary)) 16%, transparent); }
    .cyoa-opt .cyoa-icon { width: 38px; height: 38px; color: var(--path); } .cyoa-opt[aria-pressed="false"] .cyoa-icon { opacity: .35; }
    .cyoa-opt:focus-visible { outline: 2px solid var(--path, var(--lumiverse-primary)); outline-offset: 1px; }
    .cyoa-slot + .cyoa-slot { margin-top: 8px; } .cyoa-set [hidden] { display: none; }
    .cyoa-allow { width: 100%; margin-top: 8px; border-color: var(--lumiverse-primary); color: var(--lumiverse-text); }

    @media (prefers-reduced-motion: reduce) {
      .cyoa-box *, .cyoa-box *::after { animation: none !important; transition: none !important; }
    }
  `)

  // Hand-drawn emblems. t = tinted, s = solid, k = dark, h = fine detail.
  const icon = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`
  const SWORD = '<path class="k" d="M28.500 42V11L32 4l3.500 7v31Z"/><path class="s" d="M32 4l3.500 7v31H32Z" opacity=".55"/><path d="M28.500 42V11L32 4l3.500 7v31"/><path stroke-width="3.500" d="M24 43h16"/><path stroke-width="3" d="M32 44v7"/><circle class="s" cx="32" cy="54" r="3"/>'
  const ICONS = {
    // a burning heart with a dagger through it
    heart: icon(`<path class="t" d="M32 22c-5-5-3-9 0-12 0 3 2 4 3 2 1-2 0-5-1-8 7 4 10 11 5 17"/><path class="h" d="M32 20c-1-3 1-4 2-6 2 3 2 4 1 6"/>
      <path d="M6 24l12 6M14.500 23l-4 8"/><path class="s" d="M4 20.500l5 1.300-2.300 4.600-4-3Z"/>
      <path class="k" d="M32 56C18 47 11 39 11 30c0-7 5-11 10.500-11 5 0 8.500 3 10.500 7 2-4 5.500-7 10.500-7C48 19 53 23 53 30c0 9-7 17-21 26Z"/>
      <path class="t" d="M32 56C18 47 11 39 11 30c0-7 5-11 10.500-11 5 0 8.500 3 10.500 7 2-4 5.500-7 10.500-7C48 19 53 23 53 30c0 9-7 17-21 26Z"/>
      <path class="h" d="M17 30c0-3 2-5 5-5M32 26l-3 6 5 4-4 6"/><path class="s" d="M50 42.500l11 7.500-12.500-2.500Z"/><path class="s" d="M44 53c2 3 3 4 3 5.500a3 3 0 0 1-6 0C41 57 42 56 44 53Z"/>`),
    // an all-seeing eye with a keyhole for a pupil
    wits: icon(`<path d="M32 5v8M18 8l3.500 7.500M46 8l-3.500 7.500M7 17l6 5M57 17l-6 5"/>
      <path class="t" d="M4 35c8-11 17-16 28-16s20 5 28 16c-8 11-17 16-28 16S12 46 4 35Z"/><circle class="k" cx="32" cy="35" r="12.500"/>
      <path class="h" d="M32 24.500v3M32 42.500v3M21.500 35h3M39.500 35h3M24.600 27.600l2 2M37.400 40.400l2 2M39.400 27.600l-2 2M26.600 40.400l-2 2"/>
      <path class="s" d="M32 28.500a4 4 0 0 1 2 7.500l1.500 5.500h-7L30 36a4 4 0 0 1 2-7.500Z"/><path class="h" d="M14 52c5 4 11 6 18 6s13-2 18-6"/>`),
    // crossed blades, sparks where they meet
    force: icon(`<g transform="translate(32 34) rotate(45) scale(1.22) translate(-32 -30)">${SWORD}</g><g transform="translate(32 34) rotate(-45) scale(1.22) translate(-32 -30)">${SWORD}</g>
      <path class="s" d="M32 7l1.700 6.300L40 15l-6.300 1.700L32 23l-1.700-6.300L24 15l6.300-1.700Z"/>`),
    // a mouth with fangs that has plenty to say
    voice: icon(`<path class="t" d="M4 31c8-5 13-14 20-14 4 0 5 3 8 3s4-3 8-3c7 0 12 9 20 14-6 13-15 21-28 21S10 44 4 31Z"/>
      <path class="k" d="M11 31c7-1 11-5 21-5s14 4 21 5c-5 8-11 12-21 12S16 39 11 31Z"/>
      <path class="s" d="M18.500 28.700l3 8.300 3.500-9.800ZM39 27.200l3.500 9.800 3-8.300ZM26.500 26.600h5v4.500h-4.500ZM32.500 26.600h5l-.5 4.500h-4.500Z"/>
      <path class="s" d="M23 40.300c2-4 6-3.500 9-2 3-1.500 7-2 9 2-3 1.800-6 2.500-9 2.500s-6-.7-9-2.500Z"/><path class="h" d="M25 47.500c5 1.500 9 1.500 14 0"/>
      <path d="M32 5v6M20 7l2.500 5M44 7l-2.500 5"/>`),
    // a jester's cap, because wild cards are jokers
    wild: icon(`<path class="t" d="M16 45C15 34 12 27 5 25c4-7 15-7 20 1 0-9 3-15 9-19 5 5 7 11 6 19 5-8 15-8 19-1-7 2-10 9-11 20Z"/>
      <path class="h" d="M25 26c1 6 1 12 0 19M40 26c-1 6-1 12 0 19"/><path class="s" d="M25.500 28c4 4 9 4 13.500 0-.8 6-.8 11 0 17H26c.6-6 .4-11-.5-17Z" opacity=".55"/>
      <path class="k" d="M13 45h38v8H13Z"/><path class="s" d="M19 46l3.500 3-3.500 3-3.500-3ZM32 46l3.500 3-3.500 3-3.500-3ZM45 46l3.500 3-3.500 3-3.500-3Z"/>
      <circle class="k" cx="6" cy="28.500" r="4"/><circle class="k" cx="34" cy="6.500" r="4"/><circle class="k" cx="58" cy="28.500" r="4"/><path class="h" d="M6 28.500v3M34 6.500v3M58 28.500v3"/>
      <path class="s" d="M10 10l1.300 3.700L15 15l-3.700 1.300L10 20l-1.300-3.700L5 15l3.700-1.300ZM54 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>`),
  }
  const AGAIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.300 6.200M20 5v6h-6"/></svg>'
  const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>'
  const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19 4 20ZM13.500 7l3.500 3.500"/></svg>'
  // One-tap nudges. Change them to whatever you want.
  const QUICK = ['Flirtier', 'Funnier', 'Bolder', 'Sneakier', 'Softer']
  // Dry one-liners. Change them to whatever you want.
  const FACEDOWN = [["Don't tap this one.", "It's fine. It's just that it's a lot."], ['I have an idea.', 'Nobody asked, but still.'], ['You are not ready.', 'Tap if you think you are.'], ['No context.', 'Tap for slightly more context.']]
  const FATE = ['Let fate decide', 'Ask fate again', 'Asking again. Interesting.', 'We both know which one you want', 'The die is tired']
  const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  let shown = null // { key, el, status }
  const writing = new Map() // chats with a reply being written -> last sign of life
  let dealt = '' // the set that already played its entrance
  let revealed = '' // remembers a flipped Wild card if the buttons are redrawn
  let draft = { key: '', open: false, text: '' } // the nudge box, kept if the buttons are redrawn
  let timers = [] // pending animation steps

  const later = (fn, ms) => timers.push(setTimeout(fn, ms))
  const stopTimers = () => { timers.forEach(clearTimeout); timers = [] }

  const clear = () => {
    stopTimers()
    if (shown) ctx.dom.uninject(shown.el)
    shown = null
  }

  const pick = (text) => {
    const composer = ctx.composer
    if (!composer || !composer.getState().mounted) return
    composer.setText(text) // fills your message box; you press Send
    composer.focus()
  }

  const make = (tag, className, text = '') => {
    const el = ctx.dom.createElement(tag)
    el.className = className
    if (text) el.textContent = text
    return el
  }

  // Shows *actions* in italics on the card. Your message box still gets the asterisks.
  const styled = (text) => {
    const el = make('span', 'cyoa-action')
    text.split(/\*([^*]+)\*/).forEach((part, i) => { if (part) el.append(i % 2 ? make('em', '', part) : part) })
    return el
  }

  const card = ({ path, action, whisper, danger }, key) => {
    const button = make('button', path ? `cyoa-btn cyoa-${path}` : 'cyoa-btn')
    button.type = 'button'
    const badge = make('span', 'cyoa-badge')
    const emblem = make('span', 'cyoa-icon')
    if (path) emblem.innerHTML = ICONS[path] // fixed drawings only, never text from the AI
    badge.append(emblem, make('span', 'cyoa-name', path))
    const body = make('span', 'cyoa-body')
    button.append(...(path ? [badge, body] : [body]))

    const face = () => {
      button.classList.remove('cyoa-hidden')
      body.replaceChildren(styled(action))
      if (whisper) body.append(make('span', 'cyoa-whisper', whisper))
      if (danger) {
        const dots = make('span', 'cyoa-danger', '●'.repeat(danger) + '○'.repeat(3 - danger))
        dots.title = `Danger ${danger} of 3`
        body.append(dots)
      }
    }
    const reveal = () => {
      if (!button.classList.contains('cyoa-hidden')) return
      face()
      revealed = key
      button.classList.add('cyoa-flip')
      later(() => button.classList.remove('cyoa-flip'), 450)
    }
    // The Wild card starts face down: first tap flips it, second tap uses it.
    if (path === 'wild' && revealed !== key) {
      const [line, small] = FACEDOWN[key.length % FACEDOWN.length]
      button.classList.add('cyoa-hidden')
      body.append(make('span', 'cyoa-action', line), make('span', 'cyoa-whisper', small))
    } else face()

    const use = () => {
      reveal()
      button.parentElement.querySelectorAll('.cyoa-picked').forEach((el) => el.classList.remove('cyoa-picked'))
      button.classList.add('cyoa-picked')
      pick(action)
    }
    return { button, use, reveal }
  }

  // "Let fate decide": a quick light hops down the cards, then lands on one.
  let rolls = 0
  const roll = (cards, fate) => {
    const land = (index) => {
      rolls += 1
      fate.querySelector('.cyoa-fate-label').textContent = FATE[Math.min(rolls, FATE.length - 1)]
      cards[index].use()
    }
    const target = Math.floor(Math.random() * cards.length)
    if (calm()) return land(target)
    const light = (index) => cards.forEach((c, i) => c.button.classList.toggle('cyoa-lit', i === index))
    const hops = cards.length + target
    fate.classList.add('cyoa-rolling')
    cards.forEach((c) => c.button.classList.remove('cyoa-picked'))
    let time = 0
    for (let step = 0; step <= hops; step++) {
      time += 55 + Math.round((step / hops) ** 2 * 90) // slows down as it lands
      later(() => light(step % cards.length), time)
    }
    later(() => {
      light(-1)
      fate.classList.remove('cyoa-rolling')
      land(target)
    }, time + 160)
  }

  // Ask for fresh choices. The first time, Lumiverse asks you to allow it.
  const allow = () => ctx.permissions.request(['generation'], { reason: 'To write new choices, or use a separate model for them.' })
    .then((granted) => granted.includes('generation'), () => false)
  const dealAgain = async (chatId, fill, nudge = '') => {
    if (!(await allow())) return
    ctx.sendToBackend({ type: 'deal', chatId, fill, nudge, connection: ctx.connections?.getActive?.()?.activeProfileId || '' })
  }

  // The nudge box: say what you want before asking for a new set.
  const nudgeBox = (chatId, key) => {
    if (draft.key !== key) draft = { key, open: false, text: '' }
    const open = make('button', 'cyoa-fate')
    open.type = 'button'
    open.innerHTML = PEN
    open.append(make('span', '', 'Nudge'))
    const panel = make('div', 'cyoa-nudge')
    const line = make('div', 'cyoa-line')
    const input = make('input', '')
    Object.assign(input, { type: 'text', maxLength: 200, value: draft.text, placeholder: 'let me escape…', enterKeyHint: 'go' })
    input.setAttribute('aria-label', 'What kind of choices do you want?')
    const go = make('button', 'cyoa-fate', 'Deal')
    go.type = 'button'
    const quick = make('div', 'cyoa-quick')
    const ask = (text) => { if (text.trim()) dealAgain(chatId, false, text.trim()) }
    const chips = QUICK.map((word) => {
      const chip = make('button', 'cyoa-fate', word)
      chip.type = 'button'
      chip.addEventListener('click', () => ask(word))
      return chip
    })
    const draw = () => {
      panel.hidden = !draft.open
      open.classList.toggle('cyoa-nudge-open', draft.open)
      open.setAttribute('aria-expanded', String(draft.open))
    }
    open.addEventListener('click', (event) => {
      event.stopPropagation()
      draft.open = !draft.open
      draw()
      // Don't pop the keyboard up over the one-tap nudges on a phone.
      if (draft.open && window.matchMedia?.('(hover: hover)').matches) input.focus()
    })
    let busy = false
    const lock = (now = busy) => { busy = now; input.disabled = busy; chips.forEach((chip) => { chip.disabled = busy }); go.disabled = busy || !input.value.trim() }
    input.addEventListener('input', () => { draft.text = input.value; lock() })
    input.addEventListener('keydown', (event) => {
      event.stopPropagation() // keep typing away from the app's shortcuts
      if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); ask(input.value) }
    })
    go.addEventListener('click', () => ask(input.value))
    panel.addEventListener('click', (event) => event.stopPropagation())
    line.append(input, go)
    quick.append(...chips)
    panel.append(quick, line)
    draw()
    return { open, panel, lock }
  }

  const footer = (chatId, box, some, key) => {
    const foot = make('div', 'cyoa-foot')
    const again = make('button', 'cyoa-fate cyoa-again')
    again.type = 'button'
    again.innerHTML = AGAIN
    const label = make('span', '')
    again.append(label)
    const gear = make('button', 'cyoa-fate cyoa-gear')
    gear.type = 'button'
    gear.innerHTML = GEAR
    gear.title = 'CYOA settings'
    gear.setAttribute('aria-label', 'CYOA settings')
    const error = make('div', 'cyoa-error')
    error.setAttribute('role', 'status')
    const nudge = nudgeBox(chatId, key)
    foot.append(again, nudge.open, gear, nudge.panel, error)
    let missing = 0
    const status = (busy, text, gaps) => {
      missing = gaps
      box.classList.toggle('cyoa-busy', busy)
      again.disabled = busy
      nudge.lock(busy)
      label.textContent = busy ? 'Dealing…' : missing ? `Deal the missing ${missing}` : some ? 'New choices' : 'Deal choices'
      if (error.textContent !== text) error.textContent = text
    }
    again.addEventListener('click', (event) => { event.stopPropagation(); dealAgain(chatId, missing > 0) })
    gear.addEventListener('click', (event) => { event.stopPropagation(); tab.activate() })
    return { foot, status }
  }

  const show = ({ chatId, messageId, choices, missing = 0, busy = false, error = '' }) => {
    if (chatId !== ctx.getActiveChat().chatId) return
    // Phones can miss the "finished" signal, so stop waiting after 45 quiet seconds.
    if (!messageId || Date.now() - (writing.get(chatId) || 0) < 45000) return clear()
    const key = JSON.stringify([messageId, choices])
    if (shown && shown.key === key && shown.el.isConnected) return shown.status(busy, error, missing)
    clear()
    const bubble = ctx.dom.findMessageElement(messageId)
    if (!bubble) return // scrolled out of view; the next check tries again
    const el = ctx.dom.inject(bubble, '<div class="cyoa-box"></div>', 'beforeend')
    const box = el.querySelector('.cyoa-box')
    const { foot, status } = footer(chatId, box, choices.length > 0, key)
    shown = { key, el, status }
    status(busy, error, missing)
    if (!choices.length) return box.append(foot) // nothing yet: just offer to deal some
    const cards = choices.map((choice) => card(choice, key))
    const head = make('div', 'cyoa-head')
    const fate = make('button', 'cyoa-fate')
    fate.type = 'button'
    fate.append(make('span', 'cyoa-die', '⚄'), make('span', 'cyoa-fate-label', FATE[0]))
    rolls = 0
    fate.addEventListener('click', (event) => {
      event.stopPropagation()
      if (!fate.classList.contains('cyoa-rolling')) roll(cards, fate)
    })
    cards.forEach(({ button, use, reveal }) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        // A tap while the dice are rolling cancels the roll.
        stopTimers()
        fate.classList.remove('cyoa-rolling')
        cards.forEach((c) => c.button.classList.remove('cyoa-lit', 'cyoa-flip'))
        if (button.classList.contains('cyoa-hidden')) reveal()
        else use()
      })
    })
    head.append(make('span', 'cyoa-title', 'Choose your path'), fate)
    box.append(head, ...cards.map((c) => c.button), foot)
    // Deal the cards in once; redraws of the same set stay still.
    if (dealt !== key) {
      dealt = key
      box.classList.add('cyoa-enter')
      setTimeout(() => box.classList.remove('cyoa-enter'), 3000)
    }
  }

  // ---- Settings tab ----
  const tab = ctx.ui.registerDrawerTab({
    id: 'settings', title: 'CYOA Choices', shortName: 'CYOA', headerTitle: 'CYOA Choices',
    description: 'Paths, mood, length, point of view and which model writes the choices',
    keywords: ['cyoa', 'choices', 'paths', 'adventure', 'options', 'mood', 'romance'],
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8M12 13 5 6M12 13l7-7M5 11V6h5M14 6h5v5"/></svg>',
  })
  let settings = null
  let mounted = []
  let saves = 0 // so a late answer to an earlier tap can't undo a newer one
  const sendSettings = () => ctx.sendToBackend({ type: 'settings', settings, save: ++saves })
  const save = (change) => {
    settings = { ...settings, ...change }
    sendSettings()
    drawSettings()
  }
  const section = (title, ...rest) => {
    const el = make('section', '')
    el.append(make('h3', '', title), ...rest)
    return el
  }
  const option = (label, on, onTap, className = '') => {
    const el = make('button', `cyoa-opt ${className}`, label)
    el.type = 'button'
    el.setAttribute('aria-pressed', String(on))
    el.addEventListener('click', onTap)
    return el
  }
  const segments = (field, options, className = 'cyoa-segs') => {
    const el = make('div', className)
    el.append(...options.map(([value, label]) => option(label, settings[field] === value, () => save({ [field]: value }))))
    return el
  }

  const MOODS = {
    adaptive: ['Adaptive', 'Reads your last message and matches its mood and the way you write.'],
    romance: ['Romance', 'Matches how you write, but leans into tension, teasing and feelings.'],
    comedy: ['Comedy', 'Matches how you write, but goes for the laugh.'],
    action: ['Action', 'Matches how you write, but with more risk and movement.'],
    horror: ['Horror', 'Matches how you write, but nothing feels quite safe.'],
  }

  async function drawSettings() {
    if (!settings) return
    mounted.forEach((part) => part.destroy())
    mounted = []
    const root = make('div', 'cyoa-set')
    const slot = () => make('div', 'cyoa-slot')

    const power = make('div', 'cyoa-row')
    const powerSlot = slot()
    power.append(make('h3', '', 'Show choices'), powerSlot)

    const chips = make('div', 'cyoa-chips')
    chips.append(...Object.keys(ICONS).map((path) => {
      const on = settings.paths.includes(path)
      const chip = option('', on, () => {
        if (on && settings.paths.length <= 3) return
        save({ paths: on ? settings.paths.filter((p) => p !== path) : [...settings.paths, path] })
      }, `cyoa-${path}`)
      const emblem = make('span', 'cyoa-icon')
      emblem.innerHTML = ICONS[path]
      chip.append(emblem, make('span', 'cyoa-name', path))
      return chip
    }))

    const connectionSlot = slot()
    const modelSlot = slot()
    const allowButton = option('Allow separate requests', false, async () => { if (await allow()) drawSettings() }, 'cyoa-allow')
    allowButton.removeAttribute('aria-pressed')
    allowButton.hidden = true
    const hint = make('p', '', settings.connection
      ? 'After each reply, this model reads the recent story and writes the choices. That is one extra request per reply.'
      : 'The story model adds the choices to its reply. No extra request.')

    root.append(
      power,
      section('Paths', chips, make('p', '', `${settings.paths.length} choices per reply. Keep at least 3.`)),
      section('Mood', segments('mood', Object.entries(MOODS).map(([value, [label]]) => [value, label]), 'cyoa-moods'), make('p', '', MOODS[settings.mood]?.[1] || '')),
      section('Length', segments('length', [['short', 'Short'], ['detailed', 'Detailed']])),
      section('Point of view', segments('pov', [['match', 'Match me'], ['first', 'I'], ['second', 'You'], ['third', 'They']])),
      section('Who writes the choices', connectionSlot, modelSlot, hint, allowButton),
      make('p', '', 'Changes to mood, length, view and model start with the next set. New choices and Nudge under a reply always use one request.'),
    )
    tab.root.replaceChildren(root)

    const connections = ctx.connections?.list?.() || []
    const options = connections.map((c) => ({ value: c.id, label: c.name, sublabel: c.model || c.provider }))
    if (settings.connection && !options.some((o) => o.value === settings.connection)) {
      options.unshift({ value: settings.connection, label: 'Missing connection', sublabel: 'Pick another one' })
    }
    mounted.push(
      ctx.components.mountSwitch(powerSlot, { checked: settings.enabled, ariaLabel: 'Show choices', onChange: (enabled) => save({ enabled }) }),
      ctx.components.mountSelect(connectionSlot, {
        value: settings.connection, options, clearable: true, clearLabel: 'Same as the story', placeholder: 'Same as the story',
        ariaLabel: 'Connection for choices', onChange: (connection) => save({ connection, model: '' }),
      }),
    )
    if (settings.connection) {
      const own = connections.find((c) => c.id === settings.connection)?.model
      mounted.push(ctx.components.mountModelCombobox(modelSlot, {
        value: settings.model, connection: { kind: 'llm', id: settings.connection }, appearance: 'standard',
        placeholder: own ? `Default: ${own}` : 'Model for choices',
        // Typing changes this often, so save quietly without redrawing.
        onChange: (model) => {
          settings = { ...settings, model: model.trim() }
          clearTimeout(modelTimer)
          modelTimer = setTimeout(() => { modelTimer = 0; sendSettings() }, 500)
        },
      }))
      const granted = await ctx.permissions.getGranted().catch(() => [])
      allowButton.hidden = granted.includes('generation')
      if (!allowButton.hidden) hint.textContent = 'Not allowed yet, so the story model still writes the choices.'
    }
  }
  let modelTimer = 0
  const offTab = tab.onActivate(() => ctx.sendToBackend({ type: 'settings', save: saves }))

  const refresh = () => {
    if (document.hidden) return // nothing to draw while the app is in the background
    const { chatId } = ctx.getActiveChat()
    if (!chatId) return clear()
    ctx.sendToBackend({ type: 'get', chatId })
  }

  const offMessage = ctx.onBackendMessage((payload) => {
    if (payload?.type === 'choices') show(payload)
    if (payload?.type === 'settings') {
      // Redraw only for real changes, so an open menu isn't closed under your finger.
      const current = payload.save === undefined || payload.save === saves
      if (current && !modelTimer && JSON.stringify(payload.settings) !== JSON.stringify(settings)) {
        settings = payload.settings
        drawSettings()
      }
      refresh()
    }
  })
  // Hide the raw <cyoa> text inside the reply.
  const offTag = ctx.messages.registerTagInterceptor({ tagName: 'cyoa', removeFromMessage: true }, () => setTimeout(refresh, 300))
  // Re-check as soon as a reply finishes or you swipe, edit, delete or switch chats.
  const offEvents = ['MESSAGE_SENT', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'CHAT_SWITCHED']
    .map((name) => ctx.events.on(name, () => setTimeout(refresh, 200)))
  // Keep out of the way while a reply is still being written.
  offEvents.push(
    ctx.events.on('GENERATION_STARTED', ({ chatId }) => { writing.set(chatId, Date.now()); if (chatId === ctx.getActiveChat().chatId) clear() }),
    ctx.events.on('STREAM_TOKEN_RECEIVED', ({ chatId }) => { if (writing.has(chatId)) writing.set(chatId, Date.now()) }),
    ...['GENERATION_ENDED', 'GENERATION_STOPPED'].map((name) => ctx.events.on(name, ({ chatId }) => { writing.delete(chatId); setTimeout(refresh, 200) })),
  )
  // A slow regular check catches anything else, such as scrolling back to the reply.
  const timer = setInterval(refresh, 3000)
  document.addEventListener('visibilitychange', refresh)
  refresh()
  ctx.sendToBackend({ type: 'settings' })

  return () => {
    clearInterval(timer)
    clearTimeout(modelTimer)
    mounted.forEach((part) => part.destroy())
    offTab()
    tab.destroy()
    document.removeEventListener('visibilitychange', refresh)
    offMessage()
    offTag()
    offEvents.forEach((off) => off())
    clear()
    removeStyle()
    ctx.dom.cleanup()
  }
}
