import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { FollowUpPage } from './pages/FollowUpPage';
import { ReportPage } from './pages/ReportPage';
import { SettingsModal } from './components/SettingsModal';
import { useTaskData } from './hooks/useTaskData';
import { DateRangePicker } from './components/DateRangePicker';
import { formatDateRangeLabel } from '@/data/weekDetector';

const NAV_ITEMS = [
  { to: '/', label: '대시보드', icon: '📊' },
  { to: '/followup', label: '팔로업', icon: '🔍' },
  { to: '/report', label: '보고서', icon: '📄' },
];

function AppLayout() {
  const [showSettings, setShowSettings] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const taskData = useTaskData();
  void location; // 향후 breadcrumb 등에 활용

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-4">
          {/* 로고 */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">AI</span>
            </div>
            <span className="font-bold text-gray-900 text-sm hidden sm:block">AILab 업무보고</span>
          </div>

          {/* 데스크탑 네비게이션 */}
          <nav className="hidden sm:flex items-center gap-1 ml-2">
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* 우측 영역 */}
          <div className="flex items-center gap-2 ml-auto">
            {/* 기간 선택기 */}
            {!taskData.loading && (
              <DateRangePicker
                dateRange={taskData.dateRange}
                availableWeeks={taskData.availableWeeks}
                onApply={taskData.applyDateRange}
              />
            )}

            {/* 새로고침 */}
            <button
              onClick={taskData.refresh}
              disabled={taskData.loading}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-40"
              title="새로고침"
            >
              <svg className={`w-4 h-4 ${taskData.loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            {/* 설정 */}
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              title="연결 설정"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>

            {/* 모바일 메뉴 버튼 */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="sm:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {menuOpen && (
          <div className="sm:hidden border-t border-gray-100 py-2 px-4">
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'
                  }`
                }
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* 기간 표시 배너 */}
      <div className="bg-blue-600 text-white text-xs text-center py-1.5 font-medium">
        조회 기간: {formatDateRangeLabel(taskData.dateRange.from, taskData.dateRange.to)}
        {taskData.loading && <span className="ml-2 opacity-70">데이터 로딩 중...</span>}
      </div>

      {/* 에러 배너 */}
      {taskData.error && (
        <div className="bg-red-50 border-b border-red-200 text-red-700 text-sm text-center py-2 px-4">
          ⚠️ {taskData.error} — 모의 데이터로 표시 중
        </div>
      )}

      {/* 메인 컨텐츠 */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        <Routes>
          <Route path="/" element={<DashboardPage data={taskData} />} />
          <Route path="/followup" element={<FollowUpPage data={taskData} />} />
          <Route path="/report" element={<ReportPage data={taskData} />} />
        </Routes>
      </main>

      {/* 설정 모달 */}
      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onSave={taskData.refresh}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
