import type { VercelRequest, VercelResponse } from '@vercel/node'
import Anthropic from '@anthropic-ai/sdk'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { message } = req.body as { message: string }

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: '메시지가 필요합니다.' })
  }

  try {
    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    })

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

    return res.json({ reply: text })
  } catch (error) {
    console.error('Claude API 오류:', error)
    return res.status(500).json({ error: 'AI 응답 생성 중 오류가 발생했습니다.' })
  }
}
