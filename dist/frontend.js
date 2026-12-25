// CYOA Choices (frontend): deals the Five Paths under the latest reply.
export function setup(ctx) {
  // Animations only move and fade things (cheap on phones) and are skipped when
  // your device asks for reduced motion.
  const removeStyle = ctx.dom.addStyle(`
    .cyoa-box { --ink: #0e0a12; --foil: linear-gradient(115deg, #ff8fcf, #ffd96b 22%, #8dffc4 42%, #74cbff 62%, #c08dff 80%, #ff8fcf);
      display: flex; flex-direction: column; gap: 7px; margin: 18px 0 8px; }
    .cyoa-title { font-size: 21px; font-weight: 800; line-height: 1.2; letter-spacing: -.02em; color: var(--lumiverse-text); padding: 0 4px 5px; text-wrap: balance; }

    .cyoa-btn { --path: #fff; position: relative; display: flex; align-items: center; width: 100%; min-height: 118px; overflow: hidden;
      text-align: left; padding: 13px 130px 14px 16px; margin: 0; font: inherit; color: var(--ink); cursor: pointer;
      background: var(--path); border: 0; border-radius: 16px; white-space: normal; overflow-wrap: anywhere;
      -webkit-tap-highlight-color: transparent; touch-action: manipulation; transition: transform .18s ease, opacity .25s ease; }
    .cyoa-heart { --path: #ff4f79; } .cyoa-wits { --path: #4f8dff; } .cyoa-force { --path: #ff7b1c; } .cyoa-voice { --path: #d2f53a; }
    .cyoa-btn.cyoa-wild { background: var(--foil); background-size: 220% 100%; }
    .cyoa-btn.cyoa-plain { padding-right: 16px; min-height: 0; color: var(--lumiverse-text); background: var(--lumiverse-fill-subtle); }
    .cyoa-btn:active, .cyoa-fate:active { transform: scale(.975); }

    .cyoa-art { position: absolute; top: 0; right: 0; bottom: 0; width: 122px; pointer-events: none; clip-path: polygon(0 0, 100% 0, 100% 100%, 26% 100%); }
    .cyoa-voice .cyoa-art { clip-path: none; }
    .cyoa-art svg { display: block; width: 100%; height: 100%; }
    .cyoa-art g { transform-box: view-box; transform-origin: 72px 60px; }
    .cyoa-solid { fill: var(--ink); } .cyoa-stroke { fill: none; stroke: var(--ink); stroke-linejoin: round; }

    .cyoa-body { position: relative; flex: 1; min-width: 0; }
    .cyoa-top { display: flex; flex-wrap: wrap; align-items: center; gap: 3px 9px; margin-bottom: 6px; }
    .cyoa-name { font-size: 25px; font-weight: 900; line-height: 1; letter-spacing: -.045em; }
    .cyoa-danger { font-size: 11px; font-weight: 700; line-height: 1.2; color: #fff; background: var(--ink); border-radius: 5px; padding: 3px 7px; }
    .cyoa-action { display: block; font-size: 15px; font-weight: 650; line-height: 1.32; }
    .cyoa-whisper { display: block; margin-top: 4px; font-size: 12.5px; font-weight: 500; line-height: 1.32; opacity: .8; }

    /* pick one and the rest step back */
    .cyoa-chosen .cyoa-btn { opacity: .38; }
    .cyoa-chosen .cyoa-btn.cyoa-picked { opacity: 1; box-shadow: inset 0 0 0 3px var(--ink), 0 0 0 2px var(--lumiverse-text); }
    .cyoa-plain.cyoa-picked { box-shadow: 0 0 0 2px var(--lumiverse-text) !important; }
    .cyoa-dark .cyoa-btn { opacity: .3; }
    .cyoa-dark .cyoa-btn.cyoa-lit { opacity: 1; }
    .cyoa-btn:focus-visible, .cyoa-fate:focus-visible { outline: 2px solid var(--lumiverse-text); outline-offset: 2px; }

    .cyoa-btn.cyoa-hidden { color: #fff; background: var(--ink); box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.2); }
    .cyoa-hidden .cyoa-action { font-size: 21px; font-weight: 850; line-height: 1.12; letter-spacing: -.03em; color: #d9c4ff;
      background: var(--foil); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
    .cyoa-hidden .cyoa-art { background: var(--foil); background-size: 220% 100%; }

    .cyoa-fate { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 50px; margin: 0; padding: 8px 14px;
      font: inherit; font-size: 15px; font-weight: 700; color: var(--lumiverse-text); cursor: pointer; background: var(--lumiverse-fill-subtle);
      border: 1.5px solid var(--lumiverse-border); border-radius: 16px; -webkit-tap-highlight-color: transparent; transition: transform .12s ease; }
    .cyoa-die { width: 22px; height: 22px; flex: none; }
    @media (hover: hover) { .cyoa-btn:hover { filter: brightness(1.07); } .cyoa-fate:hover { border-color: var(--lumiverse-text); } }
    @media (max-width: 350px) { .cyoa-btn { padding-right: 94px; } .cyoa-art { width: 86px; } }

    /* cards slam in, the art comes alive once, then everything holds still */
    .cyoa-enter .cyoa-btn { animation: cyoa-in .42s cubic-bezier(.16,1,.3,1) backwards; animation-delay: calc(var(--i) * 65ms); }
    .cyoa-enter .cyoa-art g, .cyoa-play .cyoa-art g { animation: var(--move) 1.1s cubic-bezier(.16,1,.3,1) backwards; animation-delay: calc(var(--n, 0) * 60ms); }
    .cyoa-heart { --move: cyoa-ripple; } .cyoa-wits { --move: cyoa-twist; } .cyoa-force { --move: cyoa-burst; }
    .cyoa-voice { --move: cyoa-bar; } .cyoa-wild { --move: cyoa-twist; }
    .cyoa-voice .cyoa-art g { transform-origin: center 60px; }
    .cyoa-play.cyoa-wild { animation: cyoa-foil 1.1s ease-out; }
    .cyoa-btn.cyoa-flip { animation: cyoa-flip .5s cubic-bezier(.16,1,.3,1); }
    .cyoa-rolling .cyoa-die { animation: cyoa-spin .4s linear 5; }
    @keyframes cyoa-in { from { opacity: 0; transform: translateX(60px); } }
    @keyframes cyoa-ripple { from { transform: scale(.2); opacity: 0; } }
    @keyframes cyoa-twist { from { transform: rotate(-120deg) scale(.6); } }
    @keyframes cyoa-burst { from { transform: scale(.1); } }
    @keyframes cyoa-bar { 0% { transform: scaleY(.08); } 35% { transform: scaleY(1.15); } 60% { transform: scaleY(.6); } }
    @keyframes cyoa-foil { from { background-position: 100% 0; } }
    @keyframes cyoa-flip { from { opacity: .2; transform: perspective(700px) rotateX(-85deg); } }
    @keyframes cyoa-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .cyoa-box, .cyoa-box * { animation: none !important; transition: none !important; } }
  `)

  // The poster art. Plain shapes made here, so there is nothing to download.
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const art = (body) => `<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`
  const layer = (n, body) => `<g style="--n:${n}">${body}</g>`
  const HEART = 'M0 9C-6 3-10-1-10-6-10-10-7-12-4.500-12-2.500-12-.800-11 0-9 .800-11 2.500-12 4.500-12 7-12 10-10 10-6 10-1 6 3 0 9Z'
  const star = (r, spin) => range(10, (i) => {
    const angle = (i * 36 + spin - 90) * Math.PI / 180, size = i % 2 ? r * 0.52 : r
    return `${(72 + Math.cos(angle) * size).toFixed(1)},${(60 + Math.sin(angle) * size).toFixed(1)} `
  })
  const ART = {
    // a heartbeat spreading outward
    heart: art([1.3, 2.7, 4.2, 5.9, 7.8].map((size, i) => layer(i, `<path class="${i ? 'cyoa-stroke' : 'cyoa-solid'}" stroke-width="${(7.5 / size).toFixed(2)}" transform="translate(72 61) scale(${size})" d="${HEART}"/>`)).join('')),
    // a tunnel you fall into
    wits: art(layer(0, range(7, (i) => `<circle class="cyoa-stroke" stroke-width="7" cx="${72 - i * 1.9}" cy="${60 + i * 2.4}" r="${9 + i * 13}"/>`) + '<circle class="cyoa-solid" cx="73" cy="59" r="3"/>')),
    // an impact
    force: art(layer(0, `<path class="cyoa-solid" d="${range(15, (i) => {
      const at = (deg, r) => { const t = deg * Math.PI / 180; return `${(72 + Math.cos(t) * r).toFixed(1)} ${(60 + Math.sin(t) * r).toFixed(1)}` }
      return `M${at(i * 24 + 5, 15 + (i * 7) % 11)}L${at(i * 24 - 1, 110)}L${at(i * 24 + 11, 110)}Z`
    })}"/>`)),
    // someone not using their inside voice
    voice: art([26, 58, 38, 92, 70, 104, 48].map((h, i) => layer(i, `<rect class="cyoa-solid" x="${8 + i * 16}" y="${60 - h / 2}" width="9" height="${h}" rx="4.5"/>`)).join('')),
    // a star folding in on itself
    wild: art(layer(0, range(6, (i) => `<polygon class="cyoa-stroke" stroke-width="6" points="${star(12 + i * 17, i * 13)}"/>`))),
  }
  const DIE = '<svg class="cyoa-die" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor"/><g fill="#8d8794"><circle cx="7.500" cy="7.500" r="1.900"/><circle cx="16.500" cy="7.500" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="7.500" cy="16.500" r="1.900"/><circle cx="16.500" cy="16.500" r="1.900"/></g></svg>'

  // All the jokes live here. Change them to whatever you want.
  const TITLES = ['Okay. Options.', 'The committee has notes.', 'Five ideas. Some of them good.', "So what's the move?", 'Everyone has an opinion.', 'We talked. Nobody agreed.']
  const DANGER = {
    1: ['probably fine', 'survivable', 'low stakes', 'suspiciously safe'],
    2: ['questionable', 'could go either way', 'hm.', 'legally a maybe'],
    3: ['terrible idea', 'famous last words', 'bold of you', 'we advised against it'],
  }
  const FACEDOWN = [["Don't tap this one.", "It's fine. It's just that it's a lot."], ['I have an idea.', 'Nobody asked, but still.'], ['You are not ready.', 'Tap if you think you are.'], ['No context.', 'Tap for slightly more context.']]
  const FATE = ["I can't decide, you do it", 'Fate has spoken. Ask again?', 'Asking again. Interesting.', "We both know which one you want", 'At this point just pick', 'The die is tired']

  // Same reply, same jokes: they don't reshuffle while you read.
  const hash = (text) => { let h = 7; for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
  const from = (list, seed) => list[hash(seed) % list.length]

  const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  let shown = null // { key, el }
  let dealt = '' // the set that already played its entrance
  let memory = { key: '' } // what you flipped and picked, in case the cards are redrawn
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

  const LABELS = { heart: 'Heart', wits: 'Wits', force: 'Force', voice: 'Voice', wild: 'Wild' }

  const card = ({ path, action, whisper, danger }, index, key) => {
    const button = make('button', path ? `cyoa-btn cyoa-${path}` : 'cyoa-btn cyoa-plain')
    button.type = 'button'
    button.style.setProperty('--i', index)
    if (path) {
      const poster = make('span', 'cyoa-art')
      poster.innerHTML = ART[path] // fixed shapes only, never text from the AI
      button.append(poster)
    }
    const body = make('span', 'cyoa-body')
    button.append(body)
    let mood = null
    const calmMood = danger ? from(DANGER[danger], key + index) : ''

    const face = () => {
      button.classList.remove('cyoa-hidden')
      const top = make('span', 'cyoa-top')
      if (path) top.append(make('span', 'cyoa-name', LABELS[path]))
      if (danger) {
        mood = make('span', 'cyoa-danger', calmMood)
        mood.title = `Danger ${danger} of 3`
        top.append(mood)
      }
      body.replaceChildren(top, make('span', 'cyoa-action', action))
      if (whisper) body.append(make('span', 'cyoa-whisper', whisper))
    }
    const reveal = () => {
      if (!button.classList.contains('cyoa-hidden')) return
      face()
      memory.flipped = true
      button.classList.add('cyoa-flip')
      button.classList.add('cyoa-play')
      later(() => button.classList.remove('cyoa-flip', 'cyoa-play'), 1200)
    }
    const mark = (on) => {
      button.classList.toggle('cyoa-picked', on)
      button.setAttribute('aria-pressed', String(on))
      if (mood) mood.textContent = on ? 'locked in' : calmMood
    }
    // Wild starts face down: first tap flips it, second tap uses it.
    if (path === 'wild' && !memory.flipped) {
      const [line, small] = from(FACEDOWN, key)
      button.classList.add('cyoa-hidden')
      body.append(make('span', 'cyoa-top'), make('span', 'cyoa-action', line), make('span', 'cyoa-whisper', small))
    } else face()
    return { button, reveal, mark, action }
  }

  const choose = (cards, index) => {
    const { button, reveal, action } = cards[index]
    reveal()
    cards.forEach((c, i) => { c.mark(i === index); c.button.classList.remove('cyoa-play') })
    button.parentElement.classList.add('cyoa-chosen')
    void button.offsetWidth // lets the art replay
    button.classList.add('cyoa-play')
    memory.picked = index
    pick(action)
  }

  // Hand it to fate: attention hops down the cards, slows, and lands on one.
  const roll = (cards, fate, label) => {
    const target = Math.floor(Math.random() * cards.length)
    const land = () => {
      memory.rolls = (memory.rolls || 0) + 1
      label.textContent = FATE[Math.min(memory.rolls, FATE.length - 1)]
      choose(cards, target)
    }
    if (calm()) return land()
    const box = fate.parentElement
    const light = (index) => cards.forEach((c, i) => c.button.classList.toggle('cyoa-lit', i === index))
    box.classList.remove('cyoa-chosen')
    box.classList.add('cyoa-dark')
    const hops = cards.length + target
    fate.classList.add('cyoa-rolling')
    cards.forEach((c) => c.mark(false))
    let time = 0
    for (let step = 0; step <= hops; step++) {
      time += 65 + Math.round((step / hops) ** 2 * 110)
      later(() => light(step % cards.length), time)
    }
    later(() => { light(-1); box.classList.remove('cyoa-dark'); fate.classList.remove('cyoa-rolling'); land() }, time + 200)
  }

  const show = ({ chatId, messageId, choices }) => {
    if (chatId !== ctx.getActiveChat().chatId) return
    if (!messageId || !choices.length) return clear()
    const key = JSON.stringify([messageId, choices])
    if (shown && shown.key === key && shown.el.isConnected) return
    clear()
    const bubble = ctx.dom.findMessageElement(messageId)
    if (!bubble) return // scrolled out of view; the next check tries again
    if (memory.key !== key) memory = { key }
    const el = ctx.dom.inject(bubble, '<div class="cyoa-box"></div>', 'beforeend')
    const box = el.querySelector('.cyoa-box')
    const cards = choices.map((choice, index) => card(choice, index, key))
    const fate = make('button', 'cyoa-fate')
    fate.type = 'button'
    fate.innerHTML = DIE
    const label = make('span', 'cyoa-fate-label', FATE[Math.min(memory.rolls || 0, FATE.length - 1)])
    fate.append(label)
    fate.addEventListener('click', (event) => {
      event.stopPropagation()
      if (!fate.classList.contains('cyoa-rolling')) roll(cards, fate, label)
    })
    cards.forEach(({ button, reveal }, index) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        // A tap while the die is rolling cancels the roll.
        stopTimers()
        fate.classList.remove('cyoa-rolling')
        box.classList.remove('cyoa-dark')
        cards.forEach((c) => c.button.classList.remove('cyoa-lit', 'cyoa-flip'))
        if (button.classList.contains('cyoa-hidden')) { reveal(); box.classList.toggle('cyoa-chosen', memory.picked != null) } else choose(cards, index)
      })
    })
    box.append(make('div', 'cyoa-title', from(TITLES, key)), ...cards.map((c) => c.button), fate)
    if (memory.picked != null) { cards.forEach((c, i) => c.mark(i === memory.picked)); box.classList.add('cyoa-chosen') }
    // The entrance plays once; redraws of the same set stay still.
    if (dealt !== key) {
      dealt = key
      box.classList.add('cyoa-enter')
      setTimeout(() => box.classList.remove('cyoa-enter'), 2000)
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
