import { useState } from 'react';
import type { DateRange } from '@/types';
import { formatWeekLabel, getWeekRange, getMondayOf } from '@/data/weekDetector';

interface Props {
  dateRange: DateRange;
  availableWeeks: string[];
  onApply: (range: DateRange) => void;
}

type Mode = 'week' | 'custom';

export const DateRangePicker = ({ dateRange, availableWeeks, onApply }: Props) => {
  const [mode, setMode] = useState<Mode>('week');
  const [selectedWeek, setSelectedWeek] = useState(getMondayOf(dateRange.from));
  const [customFrom, setCustomFrom] = useState(dateRange.from);
  const [customTo, setCustomTo] = useState(dateRange.to);
  const [open, setOpen] = useState(false);

  const handleApply = () => {
    if (mode === 'week') {
      onApply(getWeekRange(selectedWeek));
    } else {
      onApply({ from: customFrom, to: customTo });
    }
    setOpen(false);
  };

  const displayLabel = `${dateRange.from} ~ ${dateRange.to}`;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
      >
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>{displayLabel}</span>
        <svg className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50 p-4">
          {/* 모드 탭 */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
            <button
              onClick={() => setMode('week')}
              className={`flex-1 py-1.5 text-sm rounded-md font-medium transition-colors ${mode === 'week' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'}`}
            >
              주차 선택
            </button>
            <button
              onClick={() => setMode('custom')}
              className={`flex-1 py-1.5 text-sm rounded-md font-medium transition-colors ${mode === 'custom' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'}`}
            >
              기간 직접 입력
            </button>
          </div>

          {mode === 'week' ? (
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">주차 선택</label>
              <select
                value={selectedWeek}
                onChange={e => setSelectedWeek(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableWeeks.length > 0 ? (
                  availableWeeks.map(wk => (
                    <option key={wk} value={wk}>{formatWeekLabel(wk)}</option>
                  ))
                ) : (
                  <option value={selectedWeek}>{formatWeekLabel(selectedWeek)}</option>
                )}
              </select>
              <p className="text-xs text-gray-400 mt-1.5">
                {getWeekRange(selectedWeek).from} ~ {getWeekRange(selectedWeek).to}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">시작일</label>
                <input
                  type="date"
                  value={customFrom}
                  onChange={e => setCustomFrom(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">종료일</label>
                <input
                  type="date"
                  value={customTo}
                  min={customFrom}
                  onChange={e => setCustomTo(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setOpen(false)}
              className="flex-1 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              취소
            </button>
            <button
              onClick={handleApply}
              className="flex-1 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              적용
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
