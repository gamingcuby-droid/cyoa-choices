// CYOA Choices (frontend): shows the choices as buttons under the latest reply.
export function setup(ctx) {
  const removeStyle = ctx.dom.addStyle(`
    .cyoa-box { display: flex; flex-direction: column; gap: 8px; margin: 10px 0 4px; }
    .cyoa-scene { font-size: 13px; font-style: italic; color: var(--lumiverse-text-muted); padding: 0 2px; }
    .cyoa-btn { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; width: 100%; text-align: left;
      padding: 10px 12px; font: inherit; color: var(--lumiverse-text); background: var(--lumiverse-fill-subtle);
      border: 1px solid var(--lumiverse-border); border-radius: var(--lumiverse-radius, 8px); cursor: pointer;
      white-space: normal; overflow-wrap: anywhere; }
    .cyoa-btn:hover, .cyoa-btn:focus-visible { border-color: var(--lumiverse-accent); }
    .cyoa-tag { font-size: 10px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
      color: var(--lumiverse-accent); border: 1px solid currentColor; border-radius: 999px; padding: 1px 8px; }
    .cyoa-action { font-size: 14px; font-weight: 600; line-height: 1.35; }
    .cyoa-detail { font-size: 12.5px; line-height: 1.4; color: var(--lumiverse-text-muted); }
    .cyoa-risk { border-left: 3px solid #e0676b; }
    .cyoa-risk .cyoa-tag { color: #e0676b; }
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

  const make = (tag, className, text) => {
    const el = ctx.dom.createElement(tag)
    el.className = className
    el.textContent = text
    return el
  }

  const show = ({ chatId, messageId, scene, choices }) => {
    if (chatId !== ctx.getActiveChat().chatId) return
    if (!messageId || !choices.length) return clear()
    const key = JSON.stringify([messageId, scene, choices])
    if (shown && shown.key === key && shown.el.isConnected) return
    clear()
    const bubble = ctx.dom.findMessageElement(messageId)
    if (!bubble) return // scrolled out of view; the next check tries again
    const el = ctx.dom.inject(bubble, '<div class="cyoa-box"></div>', 'beforeend')
    const box = el.querySelector('.cyoa-box')
    if (scene) box.appendChild(make('div', 'cyoa-scene', scene))
    choices.forEach(({ tag, action, detail }) => {
      const button = make('button', tag === 'risk' ? 'cyoa-btn cyoa-risk' : 'cyoa-btn', '')
      button.type = 'button'
      if (tag) button.appendChild(make('span', 'cyoa-tag', tag))
      button.appendChild(make('span', 'cyoa-action', action))
      if (detail) button.appendChild(make('span', 'cyoa-detail', detail))
      // Only the action goes into your message box, not the explanation.
      button.addEventListener('click', (event) => { event.stopPropagation(); pick(action) })
      box.appendChild(button)
    })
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
