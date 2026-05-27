import type { useTaskData } from '../hooks/useTaskData';
import { FollowUpAlert } from '../components/FollowUpAlert';

type TaskDataReturn = ReturnType<typeof useTaskData>;

interface Props {
  data: TaskDataReturn;
}

export const FollowUpPage = ({ data }: Props) => {
  const { loading, rolledOverTasks, overdueTasks, notUpdatedTasks, noActualTasks } = data;

  const totalIssues = rolledOverTasks.length + overdueTasks.length + notUpdatedTasks.length + noActualTasks.length;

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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">팔로업 필요 업무</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            이월·기한초과·미업데이트·실적미입력 업무를 한눈에 확인하세요.
          </p>
        </div>
        {totalIssues > 0 && (
          <div className="bg-red-100 text-red-700 text-sm font-bold px-4 py-2 rounded-xl">
            총 {totalIssues}건 주의 필요
          </div>
        )}
      </div>

      <FollowUpAlert
        rolledOver={rolledOverTasks}
        overdue={overdueTasks}
        notUpdated={notUpdatedTasks}
        noActual={noActualTasks}
      />
    </div>
  );
};
