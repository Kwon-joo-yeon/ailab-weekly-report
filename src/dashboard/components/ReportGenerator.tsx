import { useState } from 'react';
import type { PartSummary, Task, ProjectStat, DateRange } from '@/types';
import { formatDateRangeLabel } from '@/data/weekDetector';
import Anthropic from '@anthropic-ai/sdk';

interface Props {
  partSummaries: PartSummary[];
  projectStats: ProjectStat[];
  rolledOverTasks: Task[];
  notUpdatedTasks: Task[];
  dateRange: DateRange;
}

interface ProjectSummary {
  mainProject: string;
  tasks: Task[];
  summary: string;
  stat: ProjectStat;
}

type Step = 'idle' | 'summarizing' | 'done' | 'error';

const buildProjectPrompt = (projectName: string, tasks: Task[]) => {
  // 업무별로 담당자·진행률·내용을 명시적으로 구조화하여 전달
  const lines = tasks
    .filter(t => t.currentWeekActual?.trim() || t.nextWeekPlan?.trim())
    .map(t => {
      const parts: string[] = [];
      if (t.currentWeekActual?.trim()) parts.push(`  진행내용: ${t.currentWeekActual.trim()}`);
      if (t.nextWeekPlan?.trim()) parts.push(`  예정사항: ${t.nextWeekPlan.trim()}`);
      return `[업무] ${t.taskName} / 담당: ${t.userName} / 진행률: ${t.progress}%\n${parts.join('\n')}`;
    });

  return {
    system: `당신은 업무 현황 문서 정리 담당자입니다.
아래 규칙을 반드시 준수하세요:
1. 입력으로 제공된 텍스트 내용만 사용하세요. 입력에 없는 내용은 절대 추가하지 마세요.
2. 사람 이름, 업무명, 수치는 입력에 있는 것만 그대로 사용하세요. 임의로 추론하거나 변경하지 마세요.
3. 여러 업무의 내용을 통합하되, 없는 사실을 만들거나 추측하지 마세요.
4. 각 항목은 "• "으로 시작하는 개조식으로 3~5개 작성하세요.
5. 진행 중 이슈나 리스크로 보이는 내용은 항목 앞에 ⚠️를 붙이세요.
6. 응답은 bullet 목록만 출력하세요 (제목, 설명 문구 불필요).`,
    user: `아래는 [${projectName}] 프로젝트에 실제 입력된 업무 데이터입니다. 이 내용만 참고하여 전체 진행 현황을 개조식으로 정리해주세요. 입력 외 내용 추가 금지.\n\n${lines.join('\n\n')}`,
  };
};

const summarizeProject = async (
  apiKey: string,
  projectName: string,
  tasks: Task[],
): Promise<string> => {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const { system, user } = buildProjectPrompt(projectName, tasks);
  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    system,
    messages: [{ role: 'user', content: user }],
  });
  const block = msg.content[0];
  return block.type === 'text' ? block.text : '';
};

export const ReportGenerator = ({
  partSummaries,
  projectStats,
  rolledOverTasks,
  notUpdatedTasks,
  dateRange,
}: Props) => {
  const [apiKey, setApiKey] = useState(localStorage.getItem('anthropicApiKey') || '');
  const [step, setStep] = useState<Step>('idle');
  const [progress, setProgress] = useState('');
  const [reportHtml, setReportHtml] = useState('');
  const [error, setError] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);

  const saveApiKey = () => {
    localStorage.setItem('anthropicApiKey', apiKey);
    setShowKeyInput(false);
  };

  const weekLabel = formatDateRangeLabel(dateRange.from, dateRange.to);

  // partSummaries의 tasks를 프로젝트별로 재그룹핑
  const allTasks = partSummaries.flatMap(ps => ps.tasks);
  const projectMap = new Map<string, Task[]>();
  allTasks.forEach(task => {
    const key = task.mainProject || '미분류';
    if (!projectMap.has(key)) projectMap.set(key, []);
    projectMap.get(key)!.push(task);
  });
  const projectNames = [...projectMap.keys()];

  const generateReport = async () => {
    if (!apiKey) { setShowKeyInput(true); return; }

    setStep('summarizing');
    setError('');
    setProgress('');

    try {
      const projectSummaries: ProjectSummary[] = [];

      for (let i = 0; i < projectNames.length; i++) {
        const name = projectNames[i];
        const tasks = projectMap.get(name)!;
        const stat = projectStats.find(s => s.mainProject === name) ?? {
          mainProject: name,
          total: tasks.length,
          active: tasks.filter(t => t.status === 'Active').length,
          completed: tasks.filter(t => t.status === 'Completed').length,
          rolledOver: tasks.filter(t => t.status === 'RolledOver').length,
          dropped: tasks.filter(t => t.status === 'Dropped').length,
          avgProgress: tasks.length > 0
            ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / tasks.length)
            : 0,
        };

        setProgress(`AI 요약 중... (${i + 1}/${projectNames.length}) ${name}`);

        const hasContent = tasks.some(t => t.currentWeekActual?.trim() || t.nextWeekPlan?.trim());
        const summary = hasContent
          ? await summarizeProject(apiKey, name, tasks)
          : '• 이번 주 업무 내용 미입력';

        projectSummaries.push({ mainProject: name, tasks, summary, stat });
      }

      setProgress('보고서 생성 중...');
      const html = buildReportHtml(projectSummaries, rolledOverTasks, notUpdatedTasks, weekLabel, dateRange);
      setReportHtml(html);
      setStep('done');
    } catch (e) {
      setStep('error');
      setError(e instanceof Error ? e.message : '보고서 생성 실패');
    }
  };

  const downloadHtml = () => {
    const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AILab_주간보고_${dateRange.from}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    const win = window.open('', '_blank');
    if (win) { win.document.write(reportHtml); win.document.close(); win.print(); }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-800">임원 보고서 생성</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            대상 기간: <span className="font-medium text-gray-700">{weekLabel}</span>
          </p>
        </div>
        <button
          onClick={() => setShowKeyInput(!showKeyInput)}
          className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg px-3 py-1.5"
        >
          API 키 설정
        </button>
      </div>

      {showKeyInput && (
        <div className="mb-5 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <label className="block text-xs text-gray-500 mb-1.5">Anthropic API Key</label>
          <div className="flex gap-2">
            <input
              type="password"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={saveApiKey}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
            >
              저장
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1.5">API 키는 브라우저 로컬스토리지에만 저장됩니다.</p>
        </div>
      )}

      {/* 프로젝트 목록 미리보기 */}
      <div className="mb-5 space-y-2">
        <p className="text-xs font-medium text-gray-500">요약 대상 프로젝트 ({projectNames.length}개)</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {projectNames.map(name => {
            const tasks = projectMap.get(name)!;
            const stat = projectStats.find(s => s.mainProject === name);
            return (
              <div key={name} className="text-xs border border-gray-100 rounded-lg px-3 py-2 bg-gray-50 flex items-center justify-between">
                <span className="font-medium text-gray-700 truncate">{name}</span>
                <div className="flex items-center gap-2 ml-2 shrink-0">
                  <span className="text-gray-400">{tasks.length}건</span>
                  {stat && (
                    <span className="text-blue-600 font-semibold">{stat.avgProgress}%</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {step !== 'done' && (
        <button
          onClick={generateReport}
          disabled={step === 'summarizing'}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {step === 'summarizing' ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              {progress || 'Claude AI 요약 중...'}
            </span>
          ) : (
            '보고서 생성하기'
          )}
        </button>
      )}

      {step === 'error' && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {step === 'done' && (
        <div className="space-y-3">
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 text-center">
            ✅ 보고서 생성 완료
          </div>
          <div className="flex gap-2">
            <button
              onClick={downloadHtml}
              className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
            >
              HTML 다운로드
            </button>
            <button
              onClick={printReport}
              className="flex-1 py-2.5 bg-gray-700 text-white rounded-xl text-sm font-medium hover:bg-gray-800"
            >
              인쇄 / PDF 저장
            </button>
            <button
              onClick={() => { setStep('idle'); setReportHtml(''); }}
              className="py-2.5 px-4 border border-gray-300 text-gray-600 rounded-xl text-sm hover:bg-gray-50"
            >
              다시
            </button>
          </div>
          <div className="border border-gray-200 rounded-xl overflow-hidden mt-2">
            <div className="bg-gray-50 px-4 py-2 text-xs font-medium text-gray-500 border-b border-gray-200">
              미리보기
            </div>
            <iframe srcDoc={reportHtml} className="w-full h-[500px]" title="보고서 미리보기" />
          </div>
        </div>
      )}
    </div>
  );
};

// ─── PPT 슬라이드 스타일 HTML 보고서 ───────────────────────────────────────
function buildReportHtml(
  projectSummaries: { mainProject: string; tasks: Task[]; summary: string; stat: ProjectStat }[],
  rolledOverTasks: Task[],
  notUpdatedTasks: Task[],
  weekLabel: string,
  dateRange: DateRange,
): string {
  const totalTasks = projectSummaries.reduce((s, p) => s + p.stat.total, 0);
  const totalCompleted = projectSummaries.reduce((s, p) => s + p.stat.completed, 0);
  const totalActive = projectSummaries.reduce((s, p) => s + p.stat.active, 0);
  const totalRolledOver = projectSummaries.reduce((s, p) => s + p.stat.rolledOver, 0);
  const overallProgress = projectSummaries.length > 0
    ? Math.round(projectSummaries.reduce((s, p) => s + p.stat.avgProgress, 0) / projectSummaries.length)
    : 0;

  const kpiCards = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-value">${projectSummaries.length}</div>
        <div class="kpi-label">전체 프로젝트</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-value">${totalTasks}</div>
        <div class="kpi-label">전체 업무</div>
      </div>
      <div class="kpi-card blue">
        <div class="kpi-value">${totalActive}</div>
        <div class="kpi-label">진행중</div>
      </div>
      <div class="kpi-card green">
        <div class="kpi-value">${totalCompleted}</div>
        <div class="kpi-label">완료</div>
      </div>
      <div class="kpi-card orange">
        <div class="kpi-value">${totalRolledOver}</div>
        <div class="kpi-label">이월</div>
      </div>
      <div class="kpi-card purple">
        <div class="kpi-value">${overallProgress}%</div>
        <div class="kpi-label">평균 진행률</div>
      </div>
    </div>`;

  const projectSlides = projectSummaries.map((p, idx) => {
    const bullets = p.summary
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.startsWith('•') || l.startsWith('-') || l.startsWith('⚠️'));

    const bulletHtml = bullets.length > 0
      ? bullets.map(b => {
          const isWarning = b.includes('⚠️');
          const text = b.replace(/^[•\-]\s*/, '').trim();
          return `<li class="${isWarning ? 'warning' : ''}">${text}</li>`;
        }).join('')
      : `<li>${p.summary.replace(/\n/g, '<br>')}</li>`;

    const progressColor = p.stat.avgProgress >= 80 ? '#16a34a'
      : p.stat.avgProgress >= 50 ? '#2563eb'
      : '#d97706';

    return `
    <div class="slide">
      <div class="slide-header">
        <div class="slide-number">${String(idx + 1).padStart(2, '0')}</div>
        <h2 class="slide-title">${p.mainProject}</h2>
        <div class="slide-progress-badge" style="background:${progressColor}20; color:${progressColor}; border:1px solid ${progressColor}40">
          ${p.stat.avgProgress}%
        </div>
      </div>

      <div class="progress-bar-wrap">
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width:${p.stat.avgProgress}%; background:${progressColor}"></div>
        </div>
      </div>

      <div class="status-row">
        ${p.stat.active > 0 ? `<span class="badge active">진행중 ${p.stat.active}</span>` : ''}
        ${p.stat.completed > 0 ? `<span class="badge completed">완료 ${p.stat.completed}</span>` : ''}
        ${p.stat.rolledOver > 0 ? `<span class="badge rolledover">이월 ${p.stat.rolledOver}</span>` : ''}
        ${p.stat.dropped > 0 ? `<span class="badge dropped">드롭 ${p.stat.dropped}</span>` : ''}
        <span class="badge total">전체 ${p.stat.total}건</span>
      </div>

      <ul class="bullet-list">${bulletHtml}</ul>
    </div>`;
  }).join('');

  const issueHtml = (() => {
    const items: string[] = [];
    if (rolledOverTasks.length > 0) {
      items.push(`<li class="warning"><strong>[이월 ${rolledOverTasks.length}건]</strong> ${rolledOverTasks.map(t => `${t.taskName} (${t.userName})`).join(' / ')}</li>`);
    }
    if (notUpdatedTasks.length > 0) {
      items.push(`<li class="warning"><strong>[7일 이상 미업데이트 ${notUpdatedTasks.length}건]</strong> ${notUpdatedTasks.map(t => `${t.taskName} (${t.userName})`).join(' / ')}</li>`);
    }
    if (items.length === 0) {
      items.push('<li class="none">특이 이슈 없음</li>');
    }
    return `<ul class="bullet-list">${items.join('')}</ul>`;
  })();

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>AILab 주간 업무보고 - ${weekLabel}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Noto Sans KR', sans-serif;
    background: #f1f5f9;
    color: #1e293b;
    font-size: 11pt;
    line-height: 1.7;
  }

  /* ── 커버 슬라이드 ── */
  .cover {
    background: linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 60%, #3b82f6 100%);
    color: #fff;
    padding: 60px 64px 48px;
    min-height: 220px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    margin-bottom: 0;
  }
  .cover-label {
    font-size: 9pt;
    letter-spacing: 3px;
    text-transform: uppercase;
    opacity: 0.7;
    margin-bottom: 12px;
  }
  .cover-title {
    font-size: 26pt;
    font-weight: 700;
    letter-spacing: -0.5px;
    margin-bottom: 10px;
  }
  .cover-period {
    font-size: 11pt;
    opacity: 0.85;
  }

  /* ── KPI 요약 바 ── */
  .kpi-section {
    background: #fff;
    border-bottom: 1px solid #e2e8f0;
    padding: 24px 64px;
    margin-bottom: 32px;
  }
  .kpi-section-title {
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #94a3b8;
    margin-bottom: 16px;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 16px;
  }
  .kpi-card {
    text-align: center;
    padding: 14px 10px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
  }
  .kpi-card.blue { background: #eff6ff; border-color: #bfdbfe; }
  .kpi-card.green { background: #f0fdf4; border-color: #bbf7d0; }
  .kpi-card.orange { background: #fffbeb; border-color: #fde68a; }
  .kpi-card.purple { background: #faf5ff; border-color: #e9d5ff; }
  .kpi-value {
    font-size: 20pt;
    font-weight: 700;
    color: #1e293b;
    line-height: 1;
    margin-bottom: 4px;
  }
  .kpi-label {
    font-size: 8.5pt;
    color: #64748b;
    font-weight: 500;
  }

  /* ── 슬라이드 컨테이너 ── */
  .slides-container {
    max-width: 860px;
    margin: 0 auto;
    padding: 0 32px 48px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  /* ── 섹션 헤더 ── */
  .section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 4px;
    padding: 0 4px;
  }
  .section-header-line {
    flex: 1;
    height: 2px;
    background: #e2e8f0;
    border-radius: 1px;
  }
  .section-header-text {
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #94a3b8;
    white-space: nowrap;
  }

  /* ── 프로젝트 슬라이드 카드 ── */
  .slide {
    background: #fff;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    padding: 28px 32px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    page-break-inside: avoid;
  }
  .slide-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 16px;
  }
  .slide-number {
    font-size: 10pt;
    font-weight: 700;
    color: #94a3b8;
    min-width: 28px;
  }
  .slide-title {
    font-size: 15pt;
    font-weight: 700;
    color: #1e293b;
    flex: 1;
    line-height: 1.3;
  }
  .slide-progress-badge {
    font-size: 12pt;
    font-weight: 700;
    padding: 4px 14px;
    border-radius: 20px;
    white-space: nowrap;
  }

  /* ── 진행률 바 ── */
  .progress-bar-wrap {
    margin-bottom: 14px;
  }
  .progress-bar-track {
    background: #f1f5f9;
    border-radius: 6px;
    height: 8px;
    overflow: hidden;
  }
  .progress-bar-fill {
    height: 100%;
    border-radius: 6px;
    transition: width 0.3s;
  }

  /* ── 상태 뱃지 ── */
  .status-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 8.5pt;
    font-weight: 600;
  }
  .badge.active    { background: #dbeafe; color: #1d4ed8; }
  .badge.completed { background: #dcfce7; color: #15803d; }
  .badge.rolledover{ background: #fef3c7; color: #b45309; }
  .badge.dropped   { background: #f1f5f9; color: #64748b; }
  .badge.total     { background: #f1f5f9; color: #475569; }

  /* ── bullet 목록 ── */
  .bullet-list {
    list-style: none;
    padding: 0;
    border-top: 1px solid #f1f5f9;
    padding-top: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .bullet-list li {
    padding-left: 18px;
    position: relative;
    font-size: 10.5pt;
    color: #334155;
    line-height: 1.6;
  }
  .bullet-list li::before {
    content: "•";
    position: absolute;
    left: 0;
    color: #3b82f6;
    font-weight: 700;
  }
  .bullet-list li.warning { color: #92400e; }
  .bullet-list li.warning::before { content: "⚠️"; font-size: 9pt; top: 1px; }
  .bullet-list li.none { color: #94a3b8; }
  .bullet-list li.none::before { content: "✓"; color: #94a3b8; }

  /* ── 이슈 슬라이드 ── */
  .slide.issue-slide {
    border-color: #fde68a;
    background: #fffbeb;
  }
  .slide.issue-slide .slide-title { color: #92400e; }

  /* ── 푸터 ── */
  .report-footer {
    text-align: center;
    font-size: 8.5pt;
    color: #94a3b8;
    padding: 24px 0 8px;
    border-top: 1px solid #e2e8f0;
    max-width: 860px;
    margin: 0 auto;
    padding-left: 32px;
    padding-right: 32px;
  }

  /* ── 인쇄 ── */
  @media print {
    body { background: #fff; }
    .cover { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kpi-section { padding: 20px 40px; }
    .slides-container { padding: 0 24px 32px; }
    .slide { box-shadow: none; border: 1px solid #e2e8f0; }
  }
</style>
</head>
<body>

<!-- 커버 -->
<div class="cover">
  <div class="cover-label">AI Lab Weekly Report</div>
  <div class="cover-title">주간 업무보고</div>
  <div class="cover-period">보고 기간 &nbsp;|&nbsp; ${weekLabel} &nbsp;(${dateRange.from} ~ ${dateRange.to})</div>
</div>

<!-- KPI 요약 -->
<div class="kpi-section">
  <div class="kpi-section-title">Overall Summary</div>
  ${kpiCards}
</div>

<div class="slides-container">

  <!-- 섹션 헤더 -->
  <div class="section-header">
    <div class="section-header-text">프로젝트별 진행 현황</div>
    <div class="section-header-line"></div>
  </div>

  <!-- 프로젝트 슬라이드 -->
  ${projectSlides}

  <!-- 이슈 & 리스크 -->
  <div class="section-header" style="margin-top:12px">
    <div class="section-header-text">이슈 &amp; 리스크</div>
    <div class="section-header-line"></div>
  </div>
  <div class="slide ${(rolledOverTasks.length + notUpdatedTasks.length) > 0 ? 'issue-slide' : ''}">
    <div class="slide-header">
      <div class="slide-title">이슈 &amp; 리스크</div>
    </div>
    ${issueHtml}
  </div>

</div>

<div class="report-footer">
  AILab 주간 업무보고 시스템 자동 생성 &nbsp;·&nbsp; ${new Date().toLocaleDateString('ko-KR')} &nbsp;·&nbsp; Powered by Claude AI
</div>

</body>
</html>`;
}
