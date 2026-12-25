// CYOA Choices (backend). Change the wording below to change what kind of choices you get.
const PROMPT = `[CYOA Choices: Five Paths]
After your normal reply, offer the user's character one move down each of five paths, in this exact format, at the very end:
<cyoa>
heart | (the move) | (the aside) | (1-3)
wits | (the move) | (the aside) | (1-3)
force | (the move) | (the aside) | (1-3)
voice | (the move) | (the aside) | (1-3)
wild | (the move) | (the aside) | (1-3)
</cyoa>
Replace every part in parentheses with real text, and never write the field names themselves. A finished line looks like this:
wits | I ask how long she has been standing there. | Long enough, judging by the tea. | 1
The paths:
- heart: acts on feeling, such as care, trust, fear, loyalty or desire the character already has
- wits: notices, plans, tricks or investigates
- force: does something physical and direct
- voice: says something out loud; write the actual words
- wild: a surprising move nobody would see coming, that still makes sense here
The three parts:
- the move: one short sentence the user can send as their next message, in the same point of view they write in
- the aside: up to 12 words, this path pitching its own idea in its own voice. Heart is sincere to a fault, wits is smug, force is blunt, voice is overconfident, wild is completely calm about something unhinged. Dry, deadpan understatement tied to this exact scene. No slang, memes, emojis or hashtags. If the scene is grieving, tender or truly serious, drop the humor and be honest instead
- 1-3 is the danger: 1, 2 or 3 (3 is the most dangerous). Judge each honestly; they do not all have to differ.
Never say how a move turns out and never decide for the user. Each line stays on one line, with no | inside the text.`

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

  const rule = { role: 'system', content: PROMPT }
  // Keep a prefill (a trailing assistant message) last if there is one.
  const last = out[out.length - 1]
  const at = last && last.role === 'assistant' && !last.__isChatHistory ? out.length - 1 : out.length
  out.splice(at, 0, rule)
  return { messages: out, breakdown: [{ messageIndex: at, name: 'CYOA Choices' }] }
}

// Lumiverse refuses the interceptor until you allow it, so register when allowed
// (at startup, or the moment you tap Allow).
let remove = null
function register(granted) {
  if (!granted.includes('interceptor')) { remove?.(); remove = null; return }
  if (!remove) remove = spindle.registerInterceptor(addChoiceRule, 200)
}
spindle.permissions.getGranted().then(register).catch((err) => spindle.log.warn(`CYOA Choices: ${err?.message || err}`))
spindle.permissions.onChanged(({ allGranted }) => register(allGranted))

const clean = (text) => text.replace(/\*\*/g, '').trim()
const PATHS = ['heart', 'wits', 'force', 'voice', 'wild']

function parse(content) {
  const blocks = [...String(content || '').matchAll(BLOCK)]
  if (!blocks.length) return []
  const choices = []
  for (const raw of blocks[blocks.length - 1][1].split('\n')) {
    const line = clean(raw).replace(/^(?:\d+\s*[.):|]|[-*•])\s*/, '')
    const parts = line.split('|').map(clean).filter(Boolean)
    if (parts.length > 1 && /^\d+[.)]?$/.test(parts[0])) parts.shift() // a leftover number
    if (!parts.length || parts[0].toLowerCase() === 'scene') continue
    let path = ''
    const first = parts[0].replace(/[@[\]:]/g, '').toLowerCase()
    if (parts.length > 1 && /^[a-z]{3,12}$/.test(first)) { parts.shift(); if (PATHS.includes(first)) path = first }
    // Some models copy the field names into their answer. Drop them.
    const LABEL = /^\W*(?:the\s+)?(?:move|action|whisper|aside|danger)\W*$/i
    parts.splice(0, parts.length, ...parts.filter((part) => !LABEL.test(part))
      .map((part) => part.replace(/^\(?(?:the\s+)?(?:move|action|whisper|aside|danger)\)?\s*:\s*/i, '')))
    if (!parts.length) continue
    let danger = 0
    if (parts.length > 1 && /^[1-3]$/.test(parts[parts.length - 1])) danger = Number(parts.pop())
    const [action, ...rest] = parts
    choices.push({ path, action, whisper: rest.join(' '), danger })
  }
  return choices.slice(0, 5)
}

spindle.onFrontendMessage(async (payload, userId) => {
  if (payload?.type !== 'get' || !payload.chatId) return
  try {
    const messages = await spindle.chat.getMessages(payload.chatId, { tail: 1, light: true, includeExtra: false })
    const last = messages[messages.length - 1]
    const choices = parse(last && last.role === 'assistant' ? last.content : '')
    spindle.sendToFrontend({ type: 'choices', chatId: payload.chatId, messageId: last?.id ?? null, choices }, userId)
  } catch (err) {
    spindle.log.warn(`CYOA Choices: could not read the chat: ${err?.message || err}`)
  }
})

spindle.log.info('CYOA Choices loaded')
