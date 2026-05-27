import type { useTaskData } from '../hooks/useTaskData';
import { KpiCards } from '../components/KpiCards';
import { ProjectBarChart, TeamDonutChart } from '../components/ProjectChart';
import { TaskTable } from '../components/TaskTable';

type TaskDataReturn = ReturnType<typeof useTaskData>;

interface Props {
  data: TaskDataReturn;
}

export const DashboardPage = ({ data }: Props) => {
  const { loading, kpi, projectStats, filteredTasks, rangeFiltered, allTasks, filters, setFilters } = data;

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
    <div className="space-y-6">
      {/* KPI 카드 */}
      <KpiCards kpi={kpi} />

      {/* 차트 2개 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProjectBarChart stats={projectStats} />
        </div>
        <div>
          <TeamDonutChart tasks={rangeFiltered} />
        </div>
      </div>

      {/* 업무 테이블 */}
      <div>
        <h2 className="text-base font-bold text-gray-800 mb-3">전체 업무 목록</h2>
        <TaskTable
          tasks={filteredTasks}
          allTasks={allTasks}
          filters={filters}
          onFilterChange={setFilters}
        />
      </div>
    </div>
  );
};
