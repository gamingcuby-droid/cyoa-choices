// CYOA Choices (backend). Change the wording in rules() to change what kind of choices you get.
const PATHS = {
  heart: 'acts on feeling, such as care, trust, fear, loyalty or desire the character already has',
  wits: 'notices, plans, tricks or investigates',
  force: 'does something physical and direct',
  voice: 'says something out loud; write the actual words',
  wild: 'a surprising move nobody would see coming, that still makes sense here',
}
const VOICES = {
  heart: 'Heart is sincere to a fault', wits: 'wits is smug', force: 'force is blunt',
  voice: 'voice is overconfident', wild: 'wild is completely calm about something unhinged',
}
const POV = {
  match: 'in the same point of view they write in',
  first: 'in first person ("I")',
  second: 'in second person ("You")',
  third: "in third person, using the character's name or pronouns",
}
// How the choices lean. Every mood reads your last message first; the others add a tilt.
const MOODS = {
  adaptive: 'Let that decide the mood: flirty gets flirty, jokes get jokes, careful gets careful, short and casual stays short and casual. If the newest reply changed the mood, answer the change.',
  romance: 'Then lean romantic: attraction, closeness, teasing, longing, a confession, a touch, or pulling away because it matters. Keep the pace the story has earned, and vary it from shy to bold. If nobody here fits, use warmth instead.',
  comedy: 'Then lean funny: awkward timing, bad ideas said with confidence, playing along. The joke comes from this scene.',
  action: 'Then lean toward action: chases, fights, risks, quick decisions with something at stake.',
  horror: 'Then lean uneasy: dread, things that are slightly wrong, choices that are all a little bad.',
}
const adapt = (mood) => `First read the latest message the user wrote: what they are going for, its mood and energy, and how they write (tense, wording, how actions and speech are marked, such as *asterisks* or "quotes"). The moves should read like that same person wrote them next, and follow up on what they were trying to do. ${MOODS[mood]} If they have not written anything yet, follow the story.`
// Used when a model leaves the danger number off a line, so every card gets dots.
const USUAL_DANGER = { heart: 1, wits: 1, force: 2, voice: 2, wild: 3 }
// One finished line to copy the shape of.
const EXAMPLES = {
  wits: (I, s) => [`${I} ask${s} how long she has been standing there.`, `${I} keep${s} one hand on the latch while she decides whether to lie.`, 'Long enough, judging by the tea.', 1],
  heart: (I, s) => [`${I} take${s} his hand before he can pull it away.`, `${I} hold${s} on, even when it shakes.`, 'He would have done the same. Probably.', 1],
  force: (I, s) => [`${I} put${s} a shoulder to the door.`, `${I} back${s} up and hit${s} it again.`, 'The door had its chance.', 2],
  voice: () => ['"You were never going to open it for me, were you?"', '"Fine. Then I will tell you what I think is behind it."', 'Nobody has ever interrupted me and enjoyed it.', 1],
  wild: (I, s) => [`${I} knock${s} on the wall beside the door instead.`, `${I} wait${s} politely, as if walls answer all the time.`, 'Doors expect it. Walls do not.', 2],
}

function rules({ paths, length, pov, mood }) {
  const detailed = length === 'detailed'
  const [who, s] = { second: ['You', ''], third: ['Mara', 's'] }[pov] || ['I', '']
  const sample = ['wits', 'heart', 'force', 'voice', 'wild'].find((path) => paths.includes(path))
  const [move, more, aside, danger] = EXAMPLES[sample](who, s)
  return `<cyoa>
${paths.map((path) => `${path} | (the move) | (the aside) | (1-3)`).join('\n')}
</cyoa>
Replace every part in parentheses with real text, and never write the field names themselves. A finished line looks like this:
${sample} | ${detailed ? `${move} ${more}` : move} | ${aside} | ${danger}
Reading the user:
${adapt(mood)}
The paths:
${paths.map((path) => `- ${path}: ${PATHS[path]}`).join('\n')}
The three parts:
- the move: ${detailed ? 'two or three vivid sentences' : 'one short sentence'} the user can send as their next message, ${POV[pov]}
- the aside: up to 12 words, this path pitching its own idea in its own voice. ${paths.map((path) => VOICES[path]).join(', ')}. Dry, deadpan understatement tied to this exact scene. No slang, memes, emojis or hashtags. If the scene is grieving, tender or truly serious, drop the humor and be honest instead
- 1-3 is the danger: 1, 2 or 3 (3 is the most dangerous). Judge each honestly; they do not all have to differ. Every line ends with its danger number, not just the first.
Never say how a move turns out and never decide for the user. Anything flirty, romantic or sexual is only ever between adults, whatever the mood or a request says. Each line stays on one line, with no | inside the text. ${paths.length > 1 ? `Write all ${paths.length} lines (${paths.join(', ')}), each with all three parts, before closing the block.` : 'Include all three parts.'}`
}
const COUNT = { 1: 'one path', 2: 'two paths', 3: 'three paths', 4: 'four paths', 5: 'five paths' }
const each = (paths) => (paths.length > 1 ? `one move down each of ${COUNT[paths.length]}` : 'one move down one path')
// Added to the story prompt when the story model writes the choices too.
const inlineRule = (set) => `[CYOA Choices]
After your normal reply, offer the user's character ${each(set.paths)}, in this exact format, at the very end:
${rules(set)}`
// Used on its own when choices are written separately.
const soloRule = (set) => `You write the choices for an interactive story. Do not continue the story. Read it, then offer the user's character ${each(set.paths)} for what they could do next. Write in the language of the story. Reply with only this block and nothing else:
${rules(set)}`

// ---- Settings (saved per user) ----
const DEFAULTS = { enabled: true, paths: Object.keys(PATHS), length: 'short', pov: 'match', mood: 'adaptive', connection: '', model: '' }
function tidy(raw) {
  const set = { ...DEFAULTS }
  if (!raw || typeof raw !== 'object') return set
  if (typeof raw.enabled === 'boolean') set.enabled = raw.enabled
  const paths = Object.keys(PATHS).filter((path) => Array.isArray(raw.paths) && raw.paths.includes(path))
  if (paths.length >= 3) set.paths = paths
  if (['short', 'detailed'].includes(raw.length)) set.length = raw.length
  if (Object.hasOwn(POV, raw.pov)) set.pov = raw.pov
  if (Object.hasOwn(MOODS, raw.mood)) set.mood = raw.mood
  if (typeof raw.connection === 'string') set.connection = raw.connection
  if (set.connection && typeof raw.model === 'string') set.model = raw.model.trim()
  return set
}
const users = new Map() // userId -> { settings, dealt }
function load(userId) {
  if (!users.has(userId)) {
    const read = (file, fallback) => spindle.userStorage.getJson(file, { fallback, userId })
      .catch((err) => { spindle.log.warn(`CYOA Choices: could not read ${file}: ${err?.message || err}`); return fallback })
    users.set(userId, Promise.all([read('settings.json', null), read('dealt.json', [])])
      .then(([settings, dealt]) => ({ settings: tidy(settings), dealt: Array.isArray(dealt) ? dealt : [] })))
  }
  return users.get(userId)
}
const canGenerate = () => spindle.permissions.has('generation')
// Choices come from their own request only when a connection is picked and allowed.
const separate = (settings) => Boolean(settings.connection) && canGenerate()

const BLOCK = /<cyoa\b[^>]*>([\s\S]*?)<\/cyoa>/gi
const strip = (text) => text.replace(BLOCK, '').trimEnd()

spindle.frontendCapabilities?.declare('message_tag_interceptor')

async function addChoiceRule(messages, context) {
  // Don't add choices to background generations or when the AI writes as you.
  if (['quiet', 'impersonate'].includes(context?.generationType)) return messages

  // Remove old choice lists from history so they don't eat your token limit.
  const out = messages.map((m) => {
    if (m.role !== 'assistant') return m
    if (typeof m.content === 'string') return { ...m, content: strip(m.content) }
    return { ...m, content: m.content.map((p) => (p.type === 'text' ? { ...p, text: strip(p.text) } : p)) }
  })

  const { settings } = await load(context?.userId)
  if (!settings.enabled || separate(settings)) return out

  const rule = { role: 'system', content: inlineRule(settings) }
  // Keep a prefill (a trailing assistant message) last if there is one.
  const last = out[out.length - 1]
  const at = last && last.role === 'assistant' && !last.__isChatHistory ? out.length - 1 : out.length
  out.splice(at, 0, rule)
  return { messages: out, breakdown: [{ messageIndex: at, name: 'CYOA Choices' }] }
}

// Lumiverse refuses these until you allow them, so register when allowed
// (at startup, or the moment you tap Allow).
let removeInterceptor = null
let removeEvents = null
function register(granted) {
  if (!granted.includes('interceptor')) { removeInterceptor?.(); removeInterceptor = null }
  else if (!removeInterceptor) removeInterceptor = spindle.registerInterceptor(addChoiceRule, 200)

  if (!granted.includes('generation')) { removeEvents?.(); removeEvents = null }
  else if (!removeEvents) {
    const offs = [
      // A new reply is on its way, so choices for the old one are pointless.
      spindle.on('GENERATION_STARTED', ({ chatId }) => { jobs.get(chatId)?.stop.abort(); errors.delete(chatId) }),
      spindle.on('GENERATION_ENDED', replyFinished),
    ]
    removeEvents = () => offs.forEach((off) => off?.())
  }
}
spindle.permissions.getGranted().then(register).catch((err) => spindle.log.warn(`CYOA Choices: ${err?.message || err}`))
spindle.permissions.onChanged(({ allGranted }) => register(allGranted))

const clean = (text) => text.replace(/\*\*/g, '').trim()

function parse(content) {
  const blocks = [...String(content || '').matchAll(BLOCK)]
  if (!blocks.length) return []
  return parseLines(blocks[blocks.length - 1][1])
}

function parseLines(text) {
  const choices = []
  // Some models break one choice over several lines. Glue those back together.
  const START = /^\W*(?:\d+\s*[.):|]\s*)?\W*(?:heart|wits|force|voice|wild)\W*(?:[|:]|$)/i
  let lines = text.split('\n')
  if (lines.some((line) => START.test(line))) {
    lines = lines.reduce((out, line) => {
      if (START.test(line) || !out.length) out.push(line)
      else if (line.trim()) out[out.length - 1] += `${/\|\s*$/.test(out[out.length - 1]) || /^\s*\|/.test(line) ? ' ' : ' | '}${line.trim()}`
      return out
    }, []).filter((line) => START.test(line))
  }
  for (const raw of lines) {
    const line = clean(raw).replace(/^(?:\d+\s*[.):|]|[-*•])\s*/, '')
    const parts = line.split('|').map(clean).filter(Boolean)
    if (parts.length > 1 && /^\d+[.)]?$/.test(parts[0])) parts.shift() // a leftover number
    if (!parts.length || parts[0].toLowerCase() === 'scene') continue
    let path = ''
    const first = parts[0].replace(/[@[\]:]/g, '').toLowerCase()
    if (parts.length > 1 && /^[a-z]{3,12}$/.test(first)) { parts.shift(); if (Object.hasOwn(PATHS, first)) path = first }
    // Some models copy the field names into their answer. Drop them.
    const LABEL = /^\W*(?:the\s+)?(?:move|action|whisper|aside|danger)\W*$/i
    parts.splice(0, parts.length, ...parts.filter((part) => !LABEL.test(part))
      .map((part) => part.replace(/^\(?(?:the\s+)?(?:move|action|whisper|aside|danger)\)?\s*:\s*/i, '')))
    if (!parts.length) continue
    let danger = 0
    const end = parts[parts.length - 1]
    const level = end.match(/^\(?(?:danger\s*:?\s*)?([1-3])(?:\s*(?:\/|of)\s*3)?\)?\.?$/i)
    if (parts.length > 1 && level) { danger = Number(level[1]); parts.pop() }
    else if (parts.length > 1 && /^[●○]{1,3}$/.test(end)) danger = parts.pop().replace(/○/g, '').length
    const [action, ...rest] = parts
    choices.push({ path, action, whisper: rest.join(' '), danger })
  }
  return choices.slice(0, 5)
}

// ---- Reading the chat ----
// Only the words of the story: no pictures, trackers, tags or choice lists.
const words = (content) => strip(String(content || ''))
  .replace(/<(swarm-image|figure|think|thinking|style|script)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
  .replace(/```[\s\S]*?```/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<[^>]+>/g, '')
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

async function latest(chatId) {
  const messages = await spindle.chat.getMessages(chatId, { tail: 8, light: true, includeExtra: false })
  for (const message of messages.reverse()) {
    if (message.role !== 'assistant' || message.is_user) return null
    // Skip pictures posted as their own message; the choices belong to the reply above.
    if (words(message.content)) return message
    if (!/<img\b|<figure\b|!\[/i.test(message.content || '')) return null
  }
  return null
}

// Sets are remembered next to the message, never inside it. Other extensions
// may edit a reply later (add a picture or a tracker), so a set is found again
// by message, swipe and mostly unchanged words instead of the exact text.
function hash(text) {
  let value = 5381
  for (let i = 0; i < text.length; i++) value = ((value * 33) ^ text.charCodeAt(i)) >>> 0
  return value.toString(36)
}
const slotOf = (chatId, message) => `${chatId}/${message.id}/${message.swipe_id ?? 0}`
const listOf = (content) => { const blocks = [...String(content || '').matchAll(BLOCK)]; return blocks.length ? hash(blocks.at(-1)[1]) : '' }
const SAMPLE = 1200
function alike(one, two) {
  if (!one || !two) return false
  if (one === two) return true
  const pieces = (text) => { const set = new Set(); for (let i = 0; i <= Math.max(0, text.length - 5); i++) set.add(text.slice(i, i + 5)); return set }
  const share = (part, whole) => { const all = pieces(whole); const some = [...pieces(part)]; return some.filter((piece) => all.has(piece)).length / some.length }
  return Math.max(share(one, two), share(two.slice(0, SAMPLE), one)) >= 0.6
}
function recall(data, chatId, message) {
  const slot = slotOf(chatId, message)
  const text = words(message.content)
  const list = listOf(message.content)
  const found = data.dealt.findLast((entry) => entry.slot === slot && (!list || list === entry.list) && alike(entry.text, text))
  if (found) return found
  // Sets saved by 3.0 used the exact text. Accept them when there is no swipe to mix up.
  const old = `${chatId}/${message.id}/`
  return list || message.swipes?.length > 1 ? undefined : data.dealt.findLast((entry) => entry.key?.startsWith(old))
}

const KEEP = 100 // how many sets to remember
let saving = Promise.resolve()
function remember(userId, data, chatId, message, choices, dealt) {
  const slot = slotOf(chatId, message)
  const entry = { slot, list: listOf(message.content), text: words(message.content).slice(0, SAMPLE), choices, dealt }
  data.dealt = [...data.dealt.filter((other) => other.slot !== slot && !other.key?.startsWith(`${chatId}/${message.id}/`)), entry].slice(-KEEP)
  saving = saving.then(() => spindle.userStorage.setJson('dealt.json', data.dealt, { userId }))
    .catch((err) => spindle.log.warn(`CYOA Choices: could not save choices: ${err?.message || err}`))
}
function findChoices(userId, data, chatId, message) {
  const known = recall(data, chatId, message)
  if (known) return known.choices
  const choices = parse(message.content)
  // Remember lists that came with the reply too, in case an edit removes them.
  if (choices.length) remember(userId, data, chatId, message, choices, false)
  return choices
}

// ---- Writing choices in their own request ----
const jobs = new Map() // chatId -> { slot, stop }
const errors = new Map() // chatId -> { slot, text }

function transcript(messages) {
  const lines = []
  let room = 16000 // characters of recent story to send
  for (const message of messages.filter((m) => !m.hidden && m.role !== 'system').reverse()) {
    const text = strip(String(message.content || '')).replace(/<(swarm-image|figure|think|thinking)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '').trim()
    if (!text) continue
    const name = message.name || (message.role === 'user' ? 'User' : 'Narrator')
    const line = `${name}: ${text.slice(-room)}`
    lines.unshift(line)
    room -= line.length
    if (room < 200) break
  }
  return lines.join('\n\n')
}

function explain(err) {
  const text = String(err?.message || err)
  if (/PERMISSION_DENIED/.test(text)) return 'Allow the generation permission for CYOA Choices first.'
  if (/timed? ?out|TimeoutError/i.test(`${err?.name} ${text}`)) return 'The model took too long. Try again, or pick a faster one.'
  return text.length > 180 ? `${text.slice(0, 180)}…` : text
}

async function deal(chatId, userId, fallbackConnection, { onlyMessageId = '', fill = false, nudge = '' } = {}) {
  const data = await load(userId)
  const { settings } = data
  const message = await latest(chatId)
  if (!settings.enabled || !message || (onlyMessageId && message.id !== onlyMessageId)) return
  const slot = slotOf(chatId, message)
  if (jobs.get(chatId)?.slot === slot) return // already on it
  // This exact reply already has its own set.
  if (onlyMessageId && data.dealt.some((entry) => entry.dealt && entry.slot === slot && entry.text === words(message.content).slice(0, SAMPLE))) return
  jobs.get(chatId)?.stop.abort()
  const job = { slot, stop: new AbortController() }
  jobs.set(chatId, job)
  errors.delete(chatId)
  await send(chatId, userId)
  try {
    let id = settings.connection || fallbackConnection
    if (!id) id = (await spindle.connections.list(userId)).find((c) => c.is_default)?.id
    const connection = id && await spindle.connections.get(id, userId)
    if (!connection) throw new Error('That connection is gone. Pick another one in the CYOA settings.')

    const story = await spindle.chat.getMessages(chatId, { tail: 14, light: true, includeExtra: false })
    const mine = [...story].reverse().find((m) => m.role === 'user' && !m.hidden)
    const player = mine?.name
    const said = mine ? strip(String(mine.content || '')).trim().slice(-2000) : ''
    const before = findChoices(userId, data, chatId, message)
    // "fill" keeps the cards you have and only writes the missing paths.
    let choices = fill ? before.filter((choice) => choice.path) : []
    const missing = () => settings.paths.filter((path) => !choices.some((choice) => choice.path === path))
    const list = (some) => some.map((choice) => `- ${choice.action}`).join('\n')
    // If the model skips some paths, ask once more for just those.
    for (let round = 0; round < 2 && missing().length; round++) {
      const ask = [`<story>\n${transcript(story)}\n</story>`, `Write the choices for ${player || "the user's character"}.`]
      if (said) ask.push(`The latest message they wrote, to match:\n<latest_message>\n${said}\n</latest_message>`)
      if (choices.length) ask.push(`These are already on offer, so write something different:\n${list(choices)}`)
      else if (before.length) ask.push(`These were already offered and turned down, so go somewhere clearly different:\n${list(before)}`)
      // What you typed in the nudge box. It beats the mood setting for this one set.
      if (nudge) ask.push(`The user asked for this set of choices to be: "${nudge}"\nMake every choice clearly follow that, even where it goes against the usual mood. Keep the format and the paths.`)
      let found = []
      try {
        const result = await spindle.generate.raw({
          type: 'raw', userId, connection_id: connection.id, model: settings.model || connection.model,
          messages: [{ role: 'system', content: soloRule({ ...settings, paths: missing() }) }, { role: 'user', content: ask.join('\n\n') }],
          parameters: { max_tokens: 4000 },
          reasoning: { source: 'off' }, // a few short lines don't need a long think
          signal: AbortSignal.any([job.stop.signal, AbortSignal.timeout(90000)]),
        })
        const text = String(result?.content || '').replace(/<(think|thinking)>[\s\S]*?<\/\1>/gi, '')
        // Forgive a missing or cut-off closing tag.
        found = parseLines(text.split(/<cyoa\b[^>]*>/i).pop().split(/<\/cyoa>/i)[0])
      } catch (err) {
        if (round === 0 || job.stop.signal.aborted) throw err // keep a partial set if only the top-up failed
      }
      const wanted = missing()
      const fresh = found.filter((choice, i) => wanted.includes(choice.path) && found.findIndex((c) => c.path === choice.path) === i)
      if (!fresh.length) break
      choices = [...choices, ...fresh]
    }
    const order = Object.keys(PATHS)
    choices.sort((x, y) => order.indexOf(x.path) - order.indexOf(y.path))
    if (!choices.length || (fill && choices.length === before.filter((c) => c.path).length)) throw new Error('The model answered without any choices. Try again, or pick another model.')
    if (jobs.get(chatId) === job) remember(userId, data, chatId, message, choices, true)
  } catch (err) {
    if (!job.stop.signal.aborted) {
      errors.set(chatId, { slot, text: explain(err) })
      spindle.log.warn(`CYOA Choices: could not write choices: ${err?.message || err}`)
    }
  } finally {
    if (jobs.get(chatId) === job) jobs.delete(chatId)
  }
  await send(chatId, userId)
}

// With a separate model picked, write choices as soon as a reply lands.
async function replyFinished({ chatId, messageId, error }, userId) {
  if (error || !chatId || !messageId) return
  const { settings } = await load(userId)
  if (separate(settings)) await deal(chatId, userId, '', { onlyMessageId: messageId })
}

// ---- Talking to the page ----
async function send(chatId, userId) {
  const data = await load(userId)
  const { settings } = data
  const message = settings.enabled ? await latest(chatId) : null
  const slot = message && slotOf(chatId, message)
  const choices = message ? findChoices(userId, data, chatId, message).filter(({ path }) => !path || settings.paths.includes(path))
    .map((choice) => ({ ...choice, danger: choice.danger || USUAL_DANGER[choice.path] || 0 })) : []
  spindle.sendToFrontend({
    type: 'choices', chatId, messageId: message?.id ?? null, choices,
    missing: choices.some((c) => c.path) ? settings.paths.filter((path) => !choices.some((c) => c.path === path)).length : 0,
    busy: Boolean(slot) && jobs.get(chatId)?.slot === slot,
    error: slot && errors.get(chatId)?.slot === slot ? errors.get(chatId).text : '',
  }, userId)
}

spindle.onFrontendMessage(async (payload, userId) => {
  try {
    if (payload?.type === 'get' && payload.chatId) await send(payload.chatId, userId)
    else if (payload?.type === 'deal' && payload.chatId) await deal(payload.chatId, userId, payload.connection, {
      fill: payload.fill === true,
      nudge: typeof payload.nudge === 'string' ? payload.nudge.replace(/\s+/g, ' ').trim().slice(0, 200) : '',
    })
    else if (payload?.type === 'settings') {
      const data = await load(userId)
      if (payload.settings) {
        data.settings = tidy(payload.settings)
        saving = saving.then(() => spindle.userStorage.setJson('settings.json', data.settings, { userId }))
          .catch((err) => spindle.log.warn(`CYOA Choices: could not save settings: ${err?.message || err}`))
      }
      spindle.sendToFrontend({ type: 'settings', settings: data.settings, save: payload.save }, userId)
    }
  } catch (err) {
    spindle.log.warn(`CYOA Choices: ${payload?.type} failed: ${err?.message || err}`)
  }
})

spindle.log.info('CYOA Choices loaded')
