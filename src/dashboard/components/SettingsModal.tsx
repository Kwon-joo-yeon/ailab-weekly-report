import { useState } from 'react';
import { saveScriptUrl } from '@/api/sheetsApi';

interface Props {
  onClose: () => void;
  onSave: () => void;
}

export const SettingsModal = ({ onClose, onSave }: Props) => {
  const [url, setUrl] = useState(localStorage.getItem('appsScriptUrl') || '');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    saveScriptUrl(url);
    setSaved(true);
    setTimeout(() => { onSave(); onClose(); }, 800);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">연결 설정</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Apps Script URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Google Apps Script Web App URL
            </label>
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-400 mt-1.5">
              Google Sheets → 확장 프로그램 → Apps Script → 배포 후 URL을 입력하세요.
            </p>
          </div>

          {/* 설치 가이드 */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800 space-y-1.5">
            <p className="font-semibold">📋 Apps Script 설치 방법</p>
            <ol className="list-decimal list-inside space-y-1 text-xs text-blue-700">
              <li>Google Sheets 메뉴 → 확장 프로그램 → Apps Script</li>
              <li>프로젝트의 <code className="bg-blue-100 px-1 rounded">apps-script/Code.gs</code> 내용 전체 붙여넣기</li>
              <li>배포 → 새 배포 → 유형: 웹 앱 선택</li>
              <li>실행 계정: 나 / 액세스 권한: 모든 사용자</li>
              <li>배포 → 생성된 URL 복사 후 위에 입력</li>
            </ol>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-700">
            <strong>시트 이름 확인:</strong> Tasks, Projects, Users 시트가 존재해야 합니다.
            이름이 다를 경우 Code.gs의 SHEET_NAMES 상수를 수정하세요.
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-5">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-300 text-gray-600 rounded-xl text-sm hover:bg-gray-50">
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={!url || saved}
            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
          >
            {saved ? '✓ 저장됨' : '저장 및 새로고침'}
          </button>
        </div>
      </div>
    </div>
  );
};
