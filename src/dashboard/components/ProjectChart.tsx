import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { ProjectStat, Task } from '@/types';

interface ProjectChartProps {
  stats: ProjectStat[];
}

interface TeamChartProps {
  tasks: Task[];
}

const STATUS_COLORS = {
  active: '#3B82F6',
  completed: '#10B981',
  rolledOver: '#F59E0B',
  dropped: '#6B7280',
};

export const ProjectBarChart = ({ stats }: ProjectChartProps) => {
  const data = stats.map(s => ({
    name: s.mainProject,
    진행중: s.active,
    완료: s.completed,
    이월: s.rolledOver,
    드롭: s.dropped,
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 h-full">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">프로젝트별 업무 현황</h3>
      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-400 text-sm">데이터 없음</div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E5E7EB' }}
              cursor={{ fill: '#F9FAFB' }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="진행중" stackId="a" fill={STATUS_COLORS.active} radius={[0, 0, 0, 0]} />
            <Bar dataKey="완료" stackId="a" fill={STATUS_COLORS.completed} />
            <Bar dataKey="이월" stackId="a" fill={STATUS_COLORS.rolledOver} />
            <Bar dataKey="드롭" stackId="a" fill={STATUS_COLORS.dropped} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

const TEAM_COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

export const TeamDonutChart = ({ tasks }: TeamChartProps) => {
  const teamMap = new Map<string, number>();
  tasks.forEach(t => {
    const team = t.userTeam || '미분류';
    teamMap.set(team, (teamMap.get(team) || 0) + 1);
  });

  const data = Array.from(teamMap.entries()).map(([name, value]) => ({ name, value }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 h-full">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">팀별 업무 분포</h3>
      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-400 text-sm">데이터 없음</div>
      ) : (
        <div className="flex flex-col items-center">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={TEAM_COLORS[i % TEAM_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E5E7EB' }}
                formatter={(v: number, name: string) => [`${v}건`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-1">
            {data.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: TEAM_COLORS[i % TEAM_COLORS.length] }} />
                {d.name} ({d.value}건)
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
