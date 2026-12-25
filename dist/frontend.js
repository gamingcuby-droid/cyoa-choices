// CYOA Choices (frontend): deals the Five Paths under the latest reply.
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

    .cyoa-badge { display: flex; flex: 0 0 44px; flex-direction: column; align-items: center; gap: 4px; color: var(--path); }
    .cyoa-icon { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%;
      font-size: 16px; line-height: 1; border: 1px solid currentColor; }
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
    .cyoa-enter > :nth-child(6) { animation-delay: .29s; }
    .cyoa-enter .cyoa-hidden::after { animation: cyoa-shine 1s ease .7s 2; }
    .cyoa-btn.cyoa-flip { animation: cyoa-flip .42s ease; }
    .cyoa-picked .cyoa-icon { animation: cyoa-pop .36s ease; }

    @keyframes cyoa-deal { from { opacity: 0; transform: translateY(14px) scale(.97); } }
    @keyframes cyoa-flip { from { opacity: .2; transform: perspective(600px) rotateX(-90deg); } }
    @keyframes cyoa-pop { 50% { transform: scale(1.22); } }
    @keyframes cyoa-spin { to { transform: rotate(360deg); } }
    @keyframes cyoa-shine { from { opacity: 1; transform: translateX(-110%); } to { opacity: 1; transform: translateX(330%); } }
    @media (prefers-reduced-motion: reduce) {
      .cyoa-box *, .cyoa-box *::after { animation: none !important; transition: none !important; }
    }
  `)

  const ICONS = { heart: '♥', wits: '◆', force: '▲', voice: '❝', wild: '★' }
  const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  let shown = null // { key, el }
  let dealt = '' // the set that already played its entrance
  let revealed = '' // remembers a flipped Wild card if the buttons are redrawn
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

  const card = ({ path, action, whisper, danger }, key) => {
    const button = make('button', path ? `cyoa-btn cyoa-${path}` : 'cyoa-btn')
    button.type = 'button'
    const badge = make('span', 'cyoa-badge')
    badge.append(make('span', 'cyoa-icon', ICONS[path] || '•'), make('span', 'cyoa-name', path))
    const body = make('span', 'cyoa-body')
    button.append(badge, body)

    const face = () => {
      button.classList.remove('cyoa-hidden')
      body.replaceChildren(make('span', 'cyoa-action', action))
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
      button.classList.add('cyoa-hidden')
      body.append(make('span', 'cyoa-action', 'Face down'), make('span', 'cyoa-whisper', 'Tap to flip. Dare you?'))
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
  const roll = (cards, fate) => {
    const target = Math.floor(Math.random() * cards.length)
    if (calm()) return cards[target].use()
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
      cards[target].use()
    }, time + 160)
  }

  const show = ({ chatId, messageId, choices }) => {
    if (chatId !== ctx.getActiveChat().chatId) return
    if (!messageId || !choices.length) return clear()
    const key = JSON.stringify([messageId, choices])
    if (shown && shown.key === key && shown.el.isConnected) return
    clear()
    const bubble = ctx.dom.findMessageElement(messageId)
    if (!bubble) return // scrolled out of view; the next check tries again
    const el = ctx.dom.inject(bubble, '<div class="cyoa-box"></div>', 'beforeend')
    const box = el.querySelector('.cyoa-box')
    const cards = choices.map((choice) => card(choice, key))
    const head = make('div', 'cyoa-head')
    const fate = make('button', 'cyoa-fate')
    fate.type = 'button'
    fate.append(make('span', 'cyoa-die', '⚄'), make('span', 'cyoa-fate-label', 'Let fate decide'))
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
    box.append(head, ...cards.map((c) => c.button))
    // Deal the cards in once; redraws of the same set stay still.
    if (dealt !== key) {
      dealt = key
      box.classList.add('cyoa-enter')
      setTimeout(() => box.classList.remove('cyoa-enter'), 3000)
    }
    shown = { key, el }
  }

  const refresh = () => {
    if (document.hidden) return // nothing to draw while the app is in the background
    const { chatId } = ctx.getActiveChat()
    if (!chatId) return clear()
    ctx.sendToBackend({ type: 'get', chatId })
  }

  const offMessage = ctx.onBackendMessage((payload) => { if (payload?.type === 'choices') show(payload) })
  // Hide the raw <cyoa> text inside the reply.
  const offTag = ctx.messages.registerTagInterceptor({ tagName: 'cyoa', removeFromMessage: true }, () => setTimeout(refresh, 300))
  // Re-check as soon as a reply finishes or you swipe, edit, delete or switch chats.
  const offEvents = ['GENERATION_ENDED', 'MESSAGE_SENT', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'CHAT_SWITCHED']
    .map((name) => ctx.events.on(name, () => setTimeout(refresh, 200)))
  // A slow regular check catches anything else, such as scrolling back to the reply.
  const timer = setInterval(refresh, 3000)
  document.addEventListener('visibilitychange', refresh)
  refresh()

  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', refresh)
    offMessage()
    offTag()
    offEvents.forEach((off) => off())
    clear()
    removeStyle()
    ctx.dom.cleanup()
  }
}
