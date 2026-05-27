import { useState } from 'react';
import type { Task } from '@/types';
import { formatDate } from '@/data/transformer';
import { isOlderThan7Days } from '@/data/weekDetector';
import dayjs from 'dayjs';

interface Props {
  rolledOver: Task[];
  overdue: Task[];
  notUpdated: Task[];
  noActual: Task[];
}

type Tab = 'rolledOver' | 'overdue' | 'notUpdated' | 'noActual';

const TaskCard = ({ task, badge }: { task: Task; badge: React.ReactNode }) => (
  <div className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 hover:shadow-sm transition-all">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1">
          {badge}
          <span className="text-xs text-gray-500">{task.mainProject} · {task.subItem}</span>
        </div>
        <p className="font-medium text-gray-800 text-sm leading-snug">{task.taskName}</p>
        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
          <span>담당: <span className="font-medium text-gray-700">{task.userName}</span></span>
          <span>파트: {task.userPart}</span>
          <span>진행률: <span className="font-medium">{task.progress}%</span></span>
          {(task.revisedTargetDate || task.targetDate) && (
            <span>목표일: <span className={dayjs(task.revisedTargetDate || task.targetDate).isBefore(dayjs(), 'day') ? 'text-red-500 font-medium' : ''}>
              {formatDate(task.revisedTargetDate || task.targetDate)}
            </span></span>
          )}
          {task.updatedAt && (
            <span>최종수정: <span className={isOlderThan7Days(task.updatedAt) ? 'text-red-500' : ''}>
              {formatDate(task.updatedAt)}
            </span></span>
          )}
        </div>
      </div>
      {task.userEmail && (
        <a
          href={`mailto:${task.userEmail}`}
          className="flex-shrink-0 text-xs text-blue-600 hover:text-blue-800 border border-blue-200 rounded-lg px-2 py-1 hover:bg-blue-50 transition-colors whitespace-nowrap"
          title={`${task.userName}에게 메일 보내기`}
        >
          메일 보내기
        </a>
      )}
    </div>
  </div>
);

export const FollowUpAlert = ({ rolledOver, overdue, notUpdated, noActual }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>('rolledOver');

  const tabs: { key: Tab; label: string; count: number; color: string }[] = [
    { key: 'rolledOver', label: '이월 업무', count: rolledOver.length, color: 'text-amber-600 border-amber-500' },
    { key: 'overdue', label: '기한 초과', count: overdue.length, color: 'text-red-600 border-red-500' },
    { key: 'notUpdated', label: '7일 미업데이트', count: notUpdated.length, color: 'text-red-600 border-red-500' },
    { key: 'noActual', label: '이번 주 실적 미입력', count: noActual.length, color: 'text-orange-600 border-orange-500' },
  ];

  const currentTasks: Task[] = {
    rolledOver,
    overdue,
    notUpdated,
    noActual,
  }[activeTab];

  const getBadge = (_task: Task) => {
    if (activeTab === 'rolledOver') return <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium">이월</span>;
    if (activeTab === 'overdue') return <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full font-medium">기한초과</span>;
    if (activeTab === 'notUpdated') return <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full font-medium">미업데이트</span>;
    return <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full font-medium">실적미입력</span>;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      {/* 탭 */}
      <div className="flex border-b border-gray-100 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab.key
                ? `${tab.color} bg-gray-50`
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === tab.key ? 'bg-current text-white opacity-80' : 'bg-gray-100 text-gray-600'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 목록 */}
      <div className="p-4">
        {currentTasks.length === 0 ? (
          <div className="py-12 text-center text-gray-400 text-sm">
            <div className="text-3xl mb-2">✅</div>
            해당 조건의 업무가 없습니다.
          </div>
        ) : (
          <div className="space-y-3">
            {currentTasks.map(task => (
              <TaskCard key={task.id} task={task} badge={getBadge(task)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
