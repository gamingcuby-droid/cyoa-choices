// CYOA Choices (backend). Change the wording below to change what kind of choices you get.
const PROMPT = `[CYOA Choices]
After your normal reply, add exactly 5 choices for what the user's character could do next, in this exact format, at the very end:
<cyoa>
scene | What is pressing on them right now, in 16 words or fewer
1 | tag | The action or words, one short sentence | One or two sentences on the intent, the mood, and what it could cost
2 | tag | action | detail
3 | tag | action | detail
4 | tag | action | detail
5 | risk | action | detail
</cyoa>
Rules:
- tag is one of: safe, tactical, social, curious, bold, playful, intimate, risk. Choice 5 is always risk, with the most at stake.
- Give five truly different routes, not one idea reworded. Each should lead the scene somewhere else.
- Each action must be possible right now, using only what the user's character knows and has.
- Write each action so it can be sent as the user's next message, in the same point of view the user writes in.
- Describe attempts. Never say whether they succeed, and never decide anything for the user.
- Use playful or intimate only when the scene clearly supports it.
- Keep each detail under 35 words. Put each choice on one line and do not use the | character inside the text.`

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

function parse(content) {
  const result = { scene: '', choices: [] }
  const blocks = [...String(content || '').matchAll(BLOCK)]
  if (!blocks.length) return result
  for (const raw of blocks[blocks.length - 1][1].split('\n')) {
    const line = clean(raw).replace(/^(?:\d+\s*[.):|]|[-*•])\s*/, '')
    if (!line) continue
    let parts = line.split('|').map(clean).filter(Boolean)
    if (parts.length > 1 && /^\d+[.)]?$/.test(parts[0])) parts.shift() // a leftover number
    if (!parts.length) continue
    if (parts[0].toLowerCase() === 'scene') { result.scene = parts.slice(1).join(' '); continue }
    // Forgive a model that skips the tag or the detail.
    let tag = ''
    if (parts.length > 1 && /^[@[]?[a-z]{3,12}\]?$/i.test(parts[0])) tag = parts.shift().replace(/[@[\]]/g, '').toLowerCase()
    const [action, ...rest] = parts
    result.choices.push({ tag, action, detail: rest.join(' ') })
  }
  result.choices = result.choices.slice(0, 5)
  return result
}

spindle.onFrontendMessage(async (payload, userId) => {
  if (payload?.type !== 'get' || !payload.chatId) return
  try {
    const messages = await spindle.chat.getMessages(payload.chatId, { tail: 1, light: true, includeExtra: false })
    const last = messages[messages.length - 1]
    const { scene, choices } = parse(last && last.role === 'assistant' ? last.content : '')
    spindle.sendToFrontend({ type: 'choices', chatId: payload.chatId, messageId: last?.id ?? null, scene, choices }, userId)
  } catch (err) {
    spindle.log.warn(`CYOA Choices: could not read the chat: ${err?.message || err}`)
  }
})

spindle.log.info('CYOA Choices loaded')
