// Talks to any AI service that uses the OpenAI-style API (Groq, Mistral, OpenRouter...).
// The service, key and model all come from .env, so changing provider
// only means changing .env, not the code.

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// One request to one model
async function askOnce(model, messages, maxTokens) {
  const body = {
    model: model,
    messages: messages,
    temperature: 0.2,
    max_tokens: maxTokens,
  }

  // Optional: makes reasoning models (like gpt-oss) answer faster and use fewer tokens
  if (process.env.LLM_REASONING_EFFORT) {
    body.reasoning_effort = process.env.LLM_REASONING_EFFORT
  }

  const response = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.LLM_API_KEY,
    },
    body: JSON.stringify(body),
  })

  // 429 means "too many requests", the free limit was reached for a moment
  if (response.status === 429) {
    const err = new Error('The AI service is busy')
    err.code = 'RATE_LIMIT'
    err.retryAfter = Number(response.headers.get('retry-after')) || 0
    throw err
  }

  if (!response.ok) {
    const text = await response.text()
    throw new Error('AI error ' + response.status + ': ' + text.slice(0, 200))
  }

  const data = await response.json()
  const content =
    data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content

  if (!content) {
    throw new Error('The AI returned an empty answer')
  }

  return content
}

// Tries one model up to 3 times if it is rate limited
async function askModel(model, messages, maxTokens) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await askOnce(model, messages, maxTokens)
    } catch (err) {
      if (err.code === 'RATE_LIMIT' && attempt < 3) {
        const waitSeconds = Math.min(err.retryAfter || 4, 15)
        await sleep(waitSeconds * 1000)
      } else {
        throw err
      }
    }
  }
}

// Tries the main model first, then the backup model if the main one is rate limited
async function askAI(messages, options) {
  const opts = options || {}

  if (!process.env.LLM_API_KEY || !process.env.LLM_BASE_URL) {
    const err = new Error('AI is not set up. Add LLM_API_KEY and LLM_BASE_URL in the server .env file')
    err.code = 'NO_KEY'
    throw err
  }

  const models = [opts.model || process.env.LLM_MODEL, process.env.LLM_FALLBACK_MODEL].filter(Boolean)
  const maxTokens = opts.maxTokens || 1500

  let lastError = null
  for (const model of models) {
    try {
      return await askModel(model, messages, maxTokens)
    } catch (err) {
      lastError = err
      if (err.code !== 'RATE_LIMIT') {
        throw err
      }
    }
  }
  throw lastError
}

// Pulls a JSON object out of the AI's text (it may add ```json fences or extra words)
function extractJSON(text) {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1) {
    throw new Error('The AI did not return JSON')
  }
  return JSON.parse(text.slice(start, end + 1))
}

// Asks the AI for JSON, checks it with the validate function, retries once if it is wrong
async function askJSON(messages, options, validate) {
  let lastError = null

  for (let attempt = 1; attempt <= 2; attempt++) {
    const text = await askAI(messages, options)
    try {
      const data = extractJSON(text)
      return validate(data)
    } catch (err) {
      lastError = err
      messages = messages.concat([
        { role: 'assistant', content: text },
        { role: 'user', content: 'That was not valid. Reply again with ONLY the JSON object in the exact format requested.' },
      ])
    }
  }

  throw new Error('The AI gave an unusable answer: ' + lastError.message)
}

module.exports = { askAI, askJSON, extractJSON }
