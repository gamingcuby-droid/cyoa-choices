// CYOA Choices (frontend): shows the choices as buttons under the latest reply.
export function setup(ctx) {
  const removeStyle = ctx.dom.addStyle(`
    .cyoa-box { display: flex; flex-direction: column; gap: 6px; margin: 10px 0 4px; }
    .cyoa-head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 0 2px; }
    .cyoa-title { font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--lumiverse-text-muted); }
    .cyoa-fate { font: inherit; font-size: 12px; color: var(--lumiverse-text); background: none; cursor: pointer;
      border: 1px dashed var(--lumiverse-border); border-radius: 999px; padding: 4px 12px; }
    .cyoa-btn { --path: var(--lumiverse-accent); display: flex; align-items: stretch; gap: 10px; width: 100%; text-align: left;
      padding: 8px 10px 8px 8px; font: inherit; color: var(--lumiverse-text); cursor: pointer;
      background: var(--lumiverse-fill-subtle); border: 1px solid var(--lumiverse-border);
      border-radius: var(--lumiverse-radius, 8px); white-space: normal; overflow-wrap: anywhere; }
    .cyoa-btn:hover, .cyoa-btn:focus-visible, .cyoa-btn.cyoa-picked { border-color: var(--path); }
    .cyoa-heart { --path: #e86f91; } .cyoa-wits { --path: #5fb3d9; } .cyoa-force { --path: #e8915a; }
    .cyoa-voice { --path: #8fc46b; } .cyoa-wild { --path: #b58cf0; }
    .cyoa-badge { display: flex; flex: 0 0 46px; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
      color: var(--path); border-right: 1px solid var(--lumiverse-border); padding-right: 8px; }
    .cyoa-icon { font-size: 18px; line-height: 1; }
    .cyoa-name { font-size: 9px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    .cyoa-body { display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 3px; min-width: 0; }
    .cyoa-action { font-size: 14px; line-height: 1.35; }
    .cyoa-whisper { font-size: 12px; font-style: italic; color: var(--lumiverse-text-muted); }
    .cyoa-danger { align-self: center; font-size: 9px; letter-spacing: 2px; color: var(--path); white-space: nowrap; }
    .cyoa-hidden { border-style: dashed; }
  `)

  let shown = null // { key, el }

  const clear = () => {
    if (shown) ctx.dom.uninject(shown.el)
    shown = null
  }

  const pick = (text) => {
    const composer = ctx.composer
    if (!composer || !composer.getState().mounted) return
    composer.setText(text) // fills your message box; you press Send
    composer.focus()
  }

  const ICONS = { heart: '♥', wits: '◆', force: '▲', voice: '❝', wild: '★' }
  let revealed = '' // remembers a flipped Wild card if the buttons are redrawn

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
    const dots = make('span', 'cyoa-danger', danger ? '●'.repeat(danger) + '○'.repeat(3 - danger) : '')
    if (danger) dots.title = `Danger ${danger} of 3`
    button.append(badge, body, dots)

    const reveal = () => {
      button.classList.remove('cyoa-hidden')
      body.replaceChildren(make('span', 'cyoa-action', action))
      if (whisper) body.append(make('span', 'cyoa-whisper', whisper))
      dots.hidden = false
      if (path === 'wild') revealed = key
    }
    // The Wild card starts face down: first tap flips it, second tap uses it.
    if (path === 'wild' && revealed !== key) {
      button.classList.add('cyoa-hidden')
      body.append(make('span', 'cyoa-action', 'Face down'), make('span', 'cyoa-whisper', 'Tap to flip. Dare you?'))
      dots.hidden = true
    } else reveal()

    const use = () => {
      reveal()
      button.parentElement.querySelectorAll('.cyoa-picked').forEach((el) => el.classList.remove('cyoa-picked'))
      button.classList.add('cyoa-picked')
      pick(action)
    }
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      if (button.classList.contains('cyoa-hidden')) reveal()
      else use()
    })
    return { button, use }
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
    const fate = make('button', 'cyoa-fate', '⚄ Let fate decide')
    fate.type = 'button'
    fate.addEventListener('click', (event) => {
      event.stopPropagation()
      cards[Math.floor(Math.random() * cards.length)].use()
    })
    head.append(make('span', 'cyoa-title', 'Choose your path'), fate)
    box.append(head, ...cards.map((c) => c.button))
    shown = { key, el }
  }

  const refresh = () => {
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
  const timer = setInterval(refresh, 1500)
  refresh()

  return () => {
    clearInterval(timer)
    offMessage()
    offTag()
    offEvents.forEach((off) => off())
    clear()
    removeStyle()
    ctx.dom.cleanup()
  }
}
