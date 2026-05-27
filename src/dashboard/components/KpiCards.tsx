import type { KpiData } from '@/types';

interface Props {
  kpi: KpiData;
}

export const KpiCards = ({ kpi }: Props) => {
  const cards = [
    {
      label: '전체 업무',
      value: kpi.total,
      unit: '건',
      color: 'bg-blue-50 border-blue-200',
      textColor: 'text-blue-700',
      icon: (
        <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      sub: null,
    },
    {
      label: '완료',
      value: kpi.completed,
      unit: '건',
      color: 'bg-green-50 border-green-200',
      textColor: 'text-green-700',
      icon: (
        <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      sub: `완료율 ${kpi.completedRate}%`,
    },
    {
      label: '이월',
      value: kpi.rolledOver,
      unit: '건',
      color: kpi.rolledOver > 0 ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200',
      textColor: kpi.rolledOver > 0 ? 'text-amber-700' : 'text-gray-500',
      icon: (
        <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      sub: kpi.rolledOver > 0 ? '주의 필요' : null,
    },
    {
      label: '7일 이상 미업데이트',
      value: kpi.notUpdated,
      unit: '건',
      color: kpi.notUpdated > 0 ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200',
      textColor: kpi.notUpdated > 0 ? 'text-red-700' : 'text-gray-500',
      icon: (
        <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
      sub: kpi.notUpdated > 0 ? '팔로업 필요' : null,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(card => (
        <div key={card.label} className={`border rounded-xl p-5 ${card.color}`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">{card.label}</p>
              <p className={`text-3xl font-bold mt-1 ${card.textColor}`}>
                {card.value}
                <span className="text-base font-normal ml-1">{card.unit}</span>
              </p>
              {card.sub && <p className="text-xs text-gray-500 mt-1">{card.sub}</p>}
            </div>
            <div className="mt-0.5">{card.icon}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
