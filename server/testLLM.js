// Checks that your AI key works. Run:  node testLLM.js
require('dotenv').config()
const { askAI } = require('./utils/llm')

askAI([{ role: 'user', content: 'Reply with only the word: working' }], { maxTokens: 200 })
  .then((text) => console.log('AI replied:', text))
  .catch((err) => console.log('AI test failed:', err.message))
