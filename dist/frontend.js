// CYOA Choices (frontend): deals the Five Paths under the latest reply.
export function setup(ctx) {
  // Animations only move and fade things (cheap on phones) and are skipped when
  // your device asks for reduced motion.
  const removeStyle = ctx.dom.addStyle(`
    .cyoa-box { --ink: #1a1420; display: flex; flex-direction: column; gap: 10px; margin: 18px 0 8px; }
    .cyoa-title { font-size: 19px; font-weight: 750; line-height: 1.25; letter-spacing: -.01em; color: var(--lumiverse-text); padding: 0 4px 2px; text-wrap: balance; }

    .cyoa-btn { --path: var(--lumiverse-accent); --look: 0; position: relative; display: block; width: 100%; min-height: 92px;
      text-align: left; padding: 13px 14px 14px 94px; margin: 0; font: inherit; color: var(--lumiverse-text); cursor: pointer;
      background: var(--lumiverse-fill-subtle); border: 1.5px solid var(--lumiverse-border); border-radius: 20px;
      white-space: normal; overflow-wrap: anywhere; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
      clip-path: inset(-30px 0 0 0 round 20px);
      transition: transform .16s ease, background-color .18s ease, border-color .18s ease, color .18s ease; }
    .cyoa-btn.cyoa-plain { padding-left: 16px; min-height: 0; }
    .cyoa-btn:active, .cyoa-fate:active { transform: scale(.98); }
    .cyoa-btn:focus-visible, .cyoa-btn.cyoa-lit { outline: none; border-color: var(--path); }
    .cyoa-heart { --path: #ff7f9f; } .cyoa-wits { --path: #74c0ff; } .cyoa-force { --path: #ff9145; }
    .cyoa-voice { --path: #b4e04f; } .cyoa-wild { --path: #b89aff; }

    .cyoa-guy { position: absolute; left: 10px; bottom: -7px; width: 74px; height: 74px; pointer-events: none; }
    .cyoa-guy svg { display: block; width: 100%; height: 100%; overflow: visible; transform: rotate(var(--tilt, 0deg)); transition: transform .2s ease; }
    .cyoa-heart { --tilt: -7deg; } .cyoa-wits { --tilt: 5deg; } .cyoa-voice { --tilt: -4deg; } .cyoa-wild { --tilt: 9deg; }
    .cyoa-skin { fill: var(--path); stroke: var(--path); transition: fill .18s ease, stroke .18s ease; }
    .cyoa-line { fill: none; stroke: var(--ink); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
    .cyoa-ink { fill: var(--ink); } .cyoa-white { fill: #fff; }
    .cyoa-pupil { transform: translateY(calc(var(--look) * 3.4px)); transition: transform .16s ease; }
    .cyoa-eyes { transform-box: fill-box; transform-origin: center; }

    .cyoa-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 2px 10px; margin-bottom: 4px; font-size: 12px; line-height: 1.3; }
    .cyoa-name { font-weight: 700; }
    .cyoa-danger { display: inline-flex; align-items: center; gap: 6px; color: var(--lumiverse-text-muted); }
    .cyoa-bars { display: inline-flex; gap: 2px; }
    .cyoa-bars i { width: 4px; height: 11px; border-radius: 2px; background: currentColor; opacity: .28; }
    .cyoa-bars i.on { background: var(--path); opacity: 1; }
    .cyoa-action { display: block; font-size: 15px; font-weight: 600; line-height: 1.35; }
    .cyoa-whisper { display: block; margin-top: 4px; font-size: 13px; line-height: 1.35; color: var(--lumiverse-text-muted); }

    .cyoa-btn.cyoa-picked { background: var(--path); border-color: var(--path); color: var(--ink); }
    .cyoa-picked .cyoa-whisper, .cyoa-picked .cyoa-danger { color: var(--ink); opacity: .78; }
    .cyoa-picked .cyoa-bars i.on { background: var(--ink); }
    .cyoa-picked .cyoa-skin { fill: #fff; stroke: #fff; }
    .cyoa-lit .cyoa-guy svg { transform: translateY(-9px) rotate(var(--tilt, 0deg)); }

    .cyoa-btn.cyoa-hidden { background: #241a3a; border-color: #4a3873; color: #fff; }
    .cyoa-hidden .cyoa-whisper { color: #c9b9ee; }
    .cyoa-hidden .cyoa-guy { bottom: -25px; }

    .cyoa-fate { display: flex; align-items: center; justify-content: center; gap: 9px; width: 100%; min-height: 46px; margin: 0; padding: 8px 14px;
      font: inherit; font-size: 14px; font-weight: 600; color: var(--lumiverse-text); cursor: pointer; background: transparent;
      border: 1.5px dashed var(--lumiverse-border); border-radius: 20px; -webkit-tap-highlight-color: transparent; transition: transform .12s ease; }
    .cyoa-fate:focus-visible { outline: none; border-color: var(--lumiverse-text); }
    .cyoa-die { width: 21px; height: 21px; flex: none; }
    @media (hover: hover) { .cyoa-btn:hover { border-color: var(--path); } .cyoa-btn:hover .cyoa-guy svg { transform: translateY(-5px) rotate(var(--tilt, 0deg)); }
      .cyoa-fate:hover { border-color: var(--lumiverse-text); } }

    .cyoa-enter .cyoa-btn { animation: cyoa-in .3s ease-out backwards; animation-delay: calc(var(--i) * 70ms); }
    .cyoa-enter .cyoa-guy { animation: cyoa-rise .5s cubic-bezier(.3,1.5,.5,1) backwards; animation-delay: calc(var(--i) * 70ms + 160ms); }
    .cyoa-picked.cyoa-jump .cyoa-guy { animation: cyoa-jump .5s cubic-bezier(.3,.7,.4,1); }
    .cyoa-btn.cyoa-flip { animation: cyoa-flip .4s ease-out; }
    .cyoa-flip .cyoa-guy { animation: cyoa-rise .5s cubic-bezier(.3,1.6,.5,1) .12s backwards; }
    .cyoa-blink .cyoa-eyes { animation: cyoa-blink .18s ease; }
    .cyoa-rolling .cyoa-die { animation: cyoa-spin .4s linear 4; }
    @keyframes cyoa-in { from { opacity: 0; transform: translateY(12px); } }
    @keyframes cyoa-rise { from { transform: translateY(80px); } }
    @keyframes cyoa-jump { 0% { transform: scale(1.08,.86); } 40% { transform: translateY(-20px) scale(.95,1.07); } 80% { transform: translateY(2px) scale(1.06,.93); } }
    @keyframes cyoa-flip { from { opacity: .3; transform: perspective(700px) rotateX(-80deg); } }
    @keyframes cyoa-blink { 50% { transform: scaleY(.08); } }
    @keyframes cyoa-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .cyoa-box, .cyoa-box * { animation: none !important; transition: none !important; } }
  `)

  // The five little guys. Drawn here so there is nothing to download.
  const eye = (x, y, r, px = 0, py = 0, p = r * 0.52) => `<circle class="cyoa-white" cx="${x}" cy="${y}" r="${r}"/><g class="cyoa-pupil"><circle class="cyoa-ink" cx="${x + px}" cy="${y + py}" r="${p}"/></g>`
  const svg = (body) => `<svg viewBox="0 0 72 72" aria-hidden="true">${body}</svg>`
  const GUYS = {
    // about to cry, has been about to cry since 2009
    heart: svg(`<path class="cyoa-skin" stroke-width="4" stroke-linejoin="round" d="M36 66C16 52 6 40 6 25 6 14 14 8 22 8c7 0 12 4 14 10 2-6 7-10 14-10 8 0 16 6 16 17 0 15-10 27-30 41Z"/>
      <g class="cyoa-eyes"><circle class="cyoa-ink" cx="25" cy="30" r="7.5"/><circle class="cyoa-ink" cx="47" cy="30" r="7.5"/><g class="cyoa-pupil"><circle class="cyoa-white" cx="27.5" cy="27" r="2.8"/><circle class="cyoa-white" cx="49.5" cy="27" r="2.8"/><circle class="cyoa-white" cx="22.5" cy="33" r="1.5"/><circle class="cyoa-white" cx="44.5" cy="33" r="1.5"/></g></g>
      <path class="cyoa-line" d="M17 19l8-3M55 19l-8-3M31 46c2-3 3-3 5 0s3 3 5 0"/>`),
    // knows something you don't, will bring it up later
    wits: svg(`<path class="cyoa-skin" stroke-width="9" stroke-linejoin="round" d="M36 8 64 37 36 66 8 37Z"/>
      <g class="cyoa-eyes">${eye(26, 35, 7.5, 3.2, 0.5)}${eye(47, 35, 7.5, 3.2, 0.5)}<path class="cyoa-skin" stroke="none" d="M17 26h18v8H17zM38 26h18v6H38z"/><path class="cyoa-line" d="M18.5 34h15M39.5 32h15"/></g>
      <path class="cyoa-line" d="M40 23c4-4 9-4 13-1M31 51h11l4-2"/>`),
    // has one solution
    force: svg(`<path class="cyoa-skin" stroke-width="12" stroke-linejoin="round" d="M36 13 63 62H9Z"/>
      <g class="cyoa-eyes">${eye(27, 38, 6, 1.5, 1)}${eye(46, 38, 6, -1.5, 1)}</g>
      <path class="cyoa-line" style="stroke-width:4.5" d="M18 29l14 6M55 29l-14 6"/>
      <rect class="cyoa-white" x="24" y="49" width="25" height="10" rx="3"/><path class="cyoa-line" style="stroke-width:2.5" d="M24 54h25M32 49v10M41 49v10"/><rect class="cyoa-line" style="stroke-width:2.5" x="24" y="49" width="25" height="10" rx="3"/>`),
    // mid-sentence
    voice: svg(`<path class="cyoa-skin" stroke-width="4" stroke-linejoin="round" d="M20 8h32c9 0 14 6 14 14v20c0 9-5 14-14 14H34L18 68l1-12C11 55 6 50 6 42V22C6 14 11 8 20 8Z"/>
      <g class="cyoa-eyes">${eye(24, 23, 6, 0, -1)}${eye(48, 23, 6, 0, -1)}</g>
      <path class="cyoa-ink" d="M20 34h32c1 11-6 17-16 17S19 45 20 34Z"/><path class="cyoa-white" d="M24 34h24v4H24z"/><ellipse cx="37" cy="47" rx="8" ry="4" fill="#ff7f9f"/>`),
    // unsupervised
    wild: svg(`<path class="cyoa-skin" stroke-width="9" stroke-linejoin="round" d="M36 7l8 17 20 1-14 14 6 21-20-10-19 11 4-22L7 26l20-3Z"/>
      <g class="cyoa-eyes">${eye(27, 31, 8.5, -3, -2, 3)}${eye(46, 32, 6, 2.5, 2, 2.4)}</g>
      <path class="cyoa-ink" d="M24 44c8 4 17 4 25-1-1 8-6 12-12 12s-11-4-13-11Z"/><path class="cyoa-white" d="M32 46.5l6 .4-.4 5-5.2-.6z"/>`),
  }
  const DIE = '<svg class="cyoa-die" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><g fill="currentColor"><circle cx="8" cy="9" r="1.8"/><circle cx="16" cy="9" r="1.8"/></g><path d="M8 16.5c2.5-2 5.5-2 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'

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
      const guy = make('span', 'cyoa-guy')
      guy.innerHTML = GUYS[path] // fixed drawings only, never text from the AI
      button.append(guy)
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
        const meter = make('span', 'cyoa-danger')
        const bars = make('span', 'cyoa-bars')
        for (let n = 1; n <= 3; n++) bars.append(make('i', n <= danger ? 'on' : ''))
        mood = make('span', 'cyoa-mood', calmMood)
        meter.title = `Danger ${danger} of 3`
        meter.append(mood, bars)
        top.append(meter)
      }
      body.replaceChildren(top, make('span', 'cyoa-action', action))
      if (whisper) body.append(make('span', 'cyoa-whisper', whisper))
    }
    const reveal = () => {
      if (!button.classList.contains('cyoa-hidden')) return
      face()
      memory.flipped = true
      button.classList.add('cyoa-flip')
      later(() => button.classList.remove('cyoa-flip'), 700)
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

  // Everyone looks at whichever card has the attention.
  const stare = (cards, target) => cards.forEach((c, i) => c.button.style.setProperty('--look', target < 0 ? 0 : Math.sign(target - i)))

  const choose = (cards, index) => {
    const { button, reveal, action } = cards[index]
    reveal()
    cards.forEach((c, i) => { c.mark(i === index); c.button.classList.remove('cyoa-jump') })
    void button.offsetWidth // lets the jump replay
    button.classList.add('cyoa-jump')
    stare(cards, index)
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
    const light = (index) => { cards.forEach((c, i) => c.button.classList.toggle('cyoa-lit', i === index)); stare(cards, index) }
    const hops = cards.length + target
    fate.classList.add('cyoa-rolling')
    cards.forEach((c) => c.mark(false))
    let time = 0
    for (let step = 0; step <= hops; step++) {
      time += 65 + Math.round((step / hops) ** 2 * 110)
      later(() => light(step % cards.length), time)
    }
    later(() => { light(-1); fate.classList.remove('cyoa-rolling'); land() }, time + 200)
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
        cards.forEach((c) => c.button.classList.remove('cyoa-lit', 'cyoa-flip', 'cyoa-blink'))
        if (button.classList.contains('cyoa-hidden')) { reveal(); stare(cards, index) } else choose(cards, index)
      })
    })
    box.append(make('div', 'cyoa-title', from(TITLES, key)), ...cards.map((c) => c.button), fate)
    if (memory.picked != null) { cards.forEach((c, i) => c.mark(i === memory.picked)); stare(cards, memory.picked) }
    // Everyone pops up once; redraws of the same set stay still.
    if (dealt !== key) {
      dealt = key
      box.classList.add('cyoa-enter')
      setTimeout(() => box.classList.remove('cyoa-enter'), 1500)
    }
    shown = { key, el, cards }
  }

  // Now and then one of them blinks. Skipped when off screen.
  const blink = () => {
    if (!shown || document.hidden || calm()) return
    const { button } = shown.cards[Math.floor(Math.random() * shown.cards.length)]
    const spot = button.getBoundingClientRect()
    if (!spot.height || spot.bottom < 0 || spot.top > window.innerHeight) return
    button.classList.add('cyoa-blink')
    setTimeout(() => button.classList.remove('cyoa-blink'), 220)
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
  const blinker = setInterval(blink, 2600)
  document.addEventListener('visibilitychange', refresh)
  refresh()

  return () => {
    clearInterval(timer)
    clearInterval(blinker)
    document.removeEventListener('visibilitychange', refresh)
    offMessage()
    offTag()
    offEvents.forEach((off) => off())
    clear()
    removeStyle()
    ctx.dom.cleanup()
  }
}
