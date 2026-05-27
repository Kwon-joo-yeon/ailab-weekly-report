import { useState } from 'react';
import type { Task, TaskStatus, FilterState } from '@/types';
import { formatDate, getTeams, getParts, getWeekKeys } from '@/data/transformer';
import { isOlderThan7Days, isOverdue } from '@/data/weekDetector';
import { formatWeekLabel } from '@/data/weekDetector';

const STATUS_BADGE: Record<TaskStatus, string> = {
  Active: 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
  RolledOver: 'bg-amber-100 text-amber-700',
  Dropped: 'bg-gray-100 text-gray-500',
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  Active: '진행중',
  Completed: '완료',
  RolledOver: '이월',
  Dropped: '드롭',
};

interface Props {
  tasks: Task[];
  allTasks: Task[];
  filters: FilterState;
  onFilterChange: (f: FilterState) => void;
}

type SortKey = 'progress' | 'targetDate' | 'updatedAt';

export const TaskTable = ({ tasks, allTasks, filters, onFilterChange }: Props) => {
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;

  const teams = getTeams(allTasks);
  const parts = getParts(allTasks, filters.team || undefined);
  const weekKeys = getWeekKeys(allTasks);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  };

  const setDir = (d: 'asc' | 'desc') => setSortDir(d);

  const sorted = [...tasks].sort((a, b) => {
    let av: string | number = '', bv: string | number = '';
    if (sortKey === 'progress') { av = a.progress; bv = b.progress; }
    else if (sortKey === 'targetDate') { av = a.revisedTargetDate || a.targetDate; bv = b.revisedTargetDate || b.targetDate; }
    else { av = a.updatedAt; bv = b.updatedAt; }
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const total = sorted.length;
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const SortIcon = ({ k }: { k: SortKey }) => (
    <span className="ml-1 text-gray-400">
      {sortKey === k ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );

  const update = (patch: Partial<FilterState>) => {
    onFilterChange({ ...filters, ...patch });
    setPage(1);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      {/* 필터 바 */}
      <div className="p-4 border-b border-gray-100 flex flex-wrap gap-3 items-center">
        <select
          value={filters.team}
          onChange={e => update({ team: e.target.value, part: '' })}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">전체 팀</option>
          {teams.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select
          value={filters.part}
          onChange={e => update({ part: e.target.value })}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">전체 파트</option>
          {parts.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select
          value={filters.status}
          onChange={e => update({ status: e.target.value as TaskStatus | '' })}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">전체 상태</option>
          <option value="Active">진행중</option>
          <option value="Completed">완료</option>
          <option value="RolledOver">이월</option>
          <option value="Dropped">드롭</option>
        </select>
        <select
          value={filters.weekKey}
          onChange={e => update({ weekKey: e.target.value })}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">전체 주차</option>
          {weekKeys.map(wk => <option key={wk} value={wk}>{formatWeekLabel(wk)}</option>)}
        </select>
        <span className="text-xs text-gray-400 ml-auto">{total}건</span>
      </div>

      {/* 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left font-medium">프로젝트</th>
              <th className="px-4 py-3 text-left font-medium hidden md:table-cell">서브</th>
              <th className="px-4 py-3 text-left font-medium">업무명</th>
              <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">팀 / 파트</th>
              <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">담당자</th>
              <th
                className="px-4 py-3 text-left font-medium cursor-pointer hover:text-gray-700"
                onClick={() => handleSort('progress')}
              >
                진행률<SortIcon k="progress" />
              </th>
              <th className="px-4 py-3 text-left font-medium">상태</th>
              <th
                className="px-4 py-3 text-left font-medium cursor-pointer hover:text-gray-700 hidden lg:table-cell"
                onClick={() => handleSort('targetDate')}
              >
                목표일<SortIcon k="targetDate" />
              </th>
              <th
                className="px-4 py-3 text-left font-medium cursor-pointer hover:text-gray-700 hidden xl:table-cell"
                onClick={() => handleSort('updatedAt')}
              >
                최종수정<SortIcon k="updatedAt" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paged.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                  해당 조건의 업무가 없습니다.
                </td>
              </tr>
            ) : (
              paged.map(task => {
                const overdue = isOverdue(task.revisedTargetDate || task.targetDate) && task.status !== 'Completed' && task.status !== 'Dropped';
                const notUpdated = task.status === 'Active' && isOlderThan7Days(task.updatedAt);
                return (
                  <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">
                      {task.mainProject}
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell whitespace-nowrap">
                      {task.subItem}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <div className="flex items-start gap-1.5">
                        {notUpdated && <span title="7일 이상 미업데이트" className="text-red-500 flex-shrink-0">🔴</span>}
                        {task.status === 'RolledOver' && <span title="이월 업무" className="flex-shrink-0">🟠</span>}
                        {task.status === 'Completed' && <span title="완료" className="flex-shrink-0">✅</span>}
                        {overdue && task.status === 'Active' && <span title="기한 초과" className="flex-shrink-0">⚠️</span>}
                        <span className="line-clamp-2">{task.taskName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden lg:table-cell whitespace-nowrap text-xs">
                      <div>{task.userTeam}</div>
                      <div className="text-gray-400">{task.userPart}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700 hidden sm:table-cell whitespace-nowrap">
                      {task.userName}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-100 rounded-full h-1.5 flex-shrink-0">
                          <div
                            className={`h-1.5 rounded-full ${task.progress >= 100 ? 'bg-green-500' : task.progress >= 50 ? 'bg-blue-500' : 'bg-amber-400'}`}
                            style={{ width: `${Math.min(task.progress, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600 whitespace-nowrap">{task.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[task.status]}`}>
                        {STATUS_LABEL[task.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden lg:table-cell whitespace-nowrap text-xs">
                      <span className={overdue ? 'text-red-500 font-medium' : ''}>
                        {formatDate(task.revisedTargetDate || task.targetDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 hidden xl:table-cell whitespace-nowrap text-xs">
                      {formatDate(task.updatedAt)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between text-sm">
          <span className="text-gray-400 text-xs">
            {(page - 1) * PAGE_SIZE + 1} - {Math.min(page * PAGE_SIZE, total)} / {total}건
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              이전
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded-lg border text-sm ${p === page ? 'border-blue-500 bg-blue-50 text-blue-600 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              다음
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
