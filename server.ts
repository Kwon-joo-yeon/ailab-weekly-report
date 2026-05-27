import { readFileSync } from 'fs'
import { resolve } from 'path'
import express from 'express'
import cors from 'cors'
import Anthropic from '@anthropic-ai/sdk'

// .env.local 수동 파싱 (dotenv / --env-file이 환경에 따라 동작 안 할 때 대비)
try {
  const envPath = resolve(process.cwd(), '.env.local')
  const envContent = readFileSync(envPath, 'utf8')
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const val = trimmed.slice(eqIndex + 1).trim()
    if (key && !process.env[key]) process.env[key] = val
  }
} catch {
  // .env.local 없으면 무시
}

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

app.post('/api/chat', async (req, res) => {
  const { message } = req.body as { message: string }

  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: '메시지가 필요합니다.' })
    return
  }

  try {
    const response = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 1024,
      system: '당신은 친절한 AI 어시스턴트입니다. 항상 한국어로 대답하세요.',
      messages: [{ role: 'user', content: message }],
    })

    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('')

    res.json({ reply: text })
  } catch (error) {
    console.error('Claude API 오류:', error)
    res.status(500).json({ error: 'AI 응답 생성 중 오류가 발생했습니다.' })
  }
})

app.listen(PORT, () => {
  console.log(`API 서버 실행 중: http://localhost:${PORT}`)
})
