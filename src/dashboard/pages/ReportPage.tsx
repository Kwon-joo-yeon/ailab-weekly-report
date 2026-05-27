import type { useTaskData } from '../hooks/useTaskData';
import { ReportGenerator } from '../components/ReportGenerator';

type TaskDataReturn = ReturnType<typeof useTaskData>;

interface Props {
  data: TaskDataReturn;
}

export const ReportPage = ({ data }: Props) => {
  const { loading, partSummaries, projectStats, rolledOverTasks, notUpdatedTasks, dateRange } = data;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-500">데이터 로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">임원 보고서 생성</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          상단 기간 선택기에서 보고 기간을 지정 후 AI 보고서를 생성하세요.
        </p>
      </div>

      {/* 기간 안내 */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 text-sm text-blue-700">
        <p className="font-semibold mb-1">📅 보고 기간 변경 방법</p>
        <p>헤더의 <strong>기간 선택기</strong>에서 주차 또는 직접 날짜 범위를 선택하면 보고서 데이터가 자동으로 업데이트됩니다.</p>
        <p className="mt-1 text-blue-600">현재 기간: <strong>{dateRange.from} ~ {dateRange.to}</strong></p>
      </div>

      <ReportGenerator
        partSummaries={partSummaries}
        projectStats={projectStats}
        rolledOverTasks={rolledOverTasks}
        notUpdatedTasks={notUpdatedTasks}
        dateRange={dateRange}
      />
    </div>
  );
};
