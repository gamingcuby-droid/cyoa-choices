// CYOA Choices (frontend): shows the choices as buttons under the latest reply.
export function setup(ctx) {
  const removeStyle = ctx.dom.addStyle(`
    .cyoa-box { display: flex; flex-direction: column; gap: 6px; margin: 10px 0 4px; }
    .cyoa-btn { width: 100%; text-align: left; padding: 10px 12px; font: inherit; font-size: 14px; line-height: 1.35;
      color: var(--lumiverse-text); background: var(--lumiverse-fill-subtle); border: 1px solid var(--lumiverse-border);
      border-radius: var(--lumiverse-radius, 8px); cursor: pointer; white-space: normal; overflow-wrap: anywhere; }
    .cyoa-btn:hover, .cyoa-btn:focus-visible { border-color: var(--lumiverse-accent); }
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
    choices.forEach((text, i) => {
      const button = ctx.dom.createElement('button', { type: 'button' })
      button.className = 'cyoa-btn'
      button.textContent = `${i + 1}. ${text}`
      button.addEventListener('click', (event) => { event.stopPropagation(); pick(text) })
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
