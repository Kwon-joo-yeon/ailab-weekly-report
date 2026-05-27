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

app.post('/api/summarize', async (req, res) => {
  const { projectName, tasks } = req.body as {
    projectName: string
    tasks: Array<{
      taskName: string
      userName: string
      progress: number
      currentWeekActual?: string
      nextWeekPlan?: string
    }>
  }

  if (!projectName || !Array.isArray(tasks)) {
    res.status(400).json({ error: '필수 데이터 누락' })
    return
  }

  const lines = tasks
    .filter(t => t.currentWeekActual?.trim() || t.nextWeekPlan?.trim())
    .map(t => {
      const parts: string[] = []
      if (t.currentWeekActual?.trim()) parts.push(`  진행내용: ${t.currentWeekActual.trim()}`)
      if (t.nextWeekPlan?.trim()) parts.push(`  예정사항: ${t.nextWeekPlan.trim()}`)
      return `[업무] ${t.taskName} / 담당: ${t.userName} / 진행률: ${t.progress}%\n${parts.join('\n')}`
    })

  if (lines.length === 0) {
    res.json({ summary: '• 이번 주 업무 내용 미입력' })
    return
  }

  try {
    const response = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 512,
      system: `당신은 업무 현황 문서 정리 담당자입니다.
아래 규칙을 반드시 준수하세요:
1. 입력으로 제공된 텍스트 내용만 사용하세요. 입력에 없는 내용은 절대 추가하지 마세요.
2. 사람 이름, 업무명, 수치는 입력에 있는 것만 그대로 사용하세요. 임의로 추론하거나 변경하지 마세요.
3. 여러 업무의 내용을 통합하되, 없는 사실을 만들거나 추측하지 마세요.
4. 각 항목은 "• "으로 시작하는 개조식으로 3~5개 작성하세요.
5. 진행 중 이슈나 리스크로 보이는 내용은 항목 앞에 ⚠️를 붙이세요.
6. 응답은 bullet 목록만 출력하세요 (제목, 설명 문구 불필요).`,
      messages: [{
        role: 'user',
        content: `아래는 [${projectName}] 프로젝트에 실제 입력된 업무 데이터입니다. 이 내용만 참고하여 전체 진행 현황을 개조식으로 정리해주세요. 입력 외 내용 추가 금지.\n\n${lines.join('\n\n')}`,
      }],
    })
    const block = response.content[0]
    const summary = block.type === 'text' ? block.text : ''
    res.json({ summary })
  } catch (error) {
    console.error('Claude API 오류:', error)
    res.status(500).json({ error: 'AI 요약 생성 실패' })
  }
})

app.listen(PORT, () => {
  console.log(`API 서버 실행 중: http://localhost:${PORT}`)
})
