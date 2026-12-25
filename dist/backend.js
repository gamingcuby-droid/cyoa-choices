// CYOA Choices (backend). Change the wording below to change what kind of choices you get.
const PROMPT = `[CYOA Choices]
After your normal reply, add exactly 5 choices for what {USER} could do or say next, in this exact format and at the very end:
<cyoa>
1. first choice
2. second choice
3. third choice
4. fourth choice
5. fifth choice
</cyoa>
Rules: one short sentence per choice, written as {USER}'s own action or words. Make the five clearly different (for example: bold, careful, talk, explore, something unexpected). Fit the current scene. Never decide what happens as a result.`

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

  const rule = { role: 'system', content: PROMPT.replaceAll('{USER}', 'the user\'s character') }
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

function parse(content) {
  const blocks = [...String(content || '').matchAll(BLOCK)]
  if (!blocks.length) return []
  return blocks[blocks.length - 1][1]
    .split('\n')
    .map((line) => line.trim().replace(/^(?:\d+\s*[.):]|[-*•])\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 5)
}

spindle.onFrontendMessage(async (payload, userId) => {
  if (payload?.type !== 'get' || !payload.chatId) return
  try {
    const messages = await spindle.chat.getMessages(payload.chatId, { tail: 1, light: true, includeExtra: false })
    const last = messages[messages.length - 1]
    const choices = last && last.role === 'assistant' ? parse(last.content) : []
    spindle.sendToFrontend({ type: 'choices', chatId: payload.chatId, messageId: last?.id ?? null, choices }, userId)
  } catch (err) {
    spindle.log.warn(`CYOA Choices: could not read the chat: ${err?.message || err}`)
  }
})

spindle.log.info('CYOA Choices loaded')
