import type { SheetData, AppsScriptResponse, DateRange } from '@/types';

// Apps Script Web App URL (환경변수 또는 런타임 설정)
const getScriptUrl = (): string => {
  // 브라우저 환경: Vite 환경변수 또는 localStorage 설정값
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('appsScriptUrl');
    if (stored) return stored;
    return import.meta.env.VITE_APPS_SCRIPT_URL || '';
  }
  // Node.js 환경 (CLI)
  return process.env.VITE_APPS_SCRIPT_URL || '';
};

export const saveScriptUrl = (url: string) => {
  localStorage.setItem('appsScriptUrl', url);
};

// 모의 데이터 (Apps Script URL 미설정 시 개발용)
const generateMockData = (): SheetData => {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - today.getDay() + 1);
  const weekKey = monday.toISOString().split('T')[0];

  const prevMonday = new Date(monday);
  prevMonday.setDate(monday.getDate() - 7);
  const prevWeekKey = prevMonday.toISOString().split('T')[0];

  const users = [
    { email: 'kwon.juyeon@company.com', name: '권주연', role: 'DeptLeader' as const, team: '', part: '' },
    { email: 'kwon.sunghee@company.com', name: '권성희', role: 'TeamLeader' as const, team: 'AI콘텐츠 개발팀', part: '' },
    { email: 'kim.ihyeon@company.com', name: '김이현', role: 'PartLeader' as const, team: 'AI콘텐츠 개발팀', part: '기획개발 파트' },
    { email: 'kang.yujin@company.com', name: '강유진', role: 'Member' as const, team: 'AI콘텐츠 개발팀', part: '기획개발 파트' },
    { email: 'jo.jungyeon@company.com', name: '조정연', role: 'Member' as const, team: 'AI콘텐츠 개발팀', part: '기획개발 파트' },
    { email: 'ha.sujin@company.com', name: '하수진', role: 'PartLeader' as const, team: 'AI콘텐츠 개발팀', part: '콘텐츠 제작파트' },
    { email: 'ju.minjung@company.com', name: '주민정', role: 'Member' as const, team: 'AI콘텐츠 개발팀', part: '콘텐츠 제작파트' },
    { email: 'lee.dawon@company.com', name: '이다원', role: 'Member' as const, team: 'AI콘텐츠 개발팀', part: '콘텐츠 제작파트' },
    { email: 'kim.gaeun@company.com', name: '김가은', role: 'Member' as const, team: 'AI콘텐츠 개발팀', part: '콘텐츠 제작파트' },
    { email: 'kang.jihye@company.com', name: '강지혜', role: 'TeamLeader' as const, team: '서비스 운영팀', part: '' },
    { email: 'keum.miyeon@company.com', name: '금미연', role: 'PartLeader' as const, team: '서비스 운영팀', part: '스쿨서비스 파트' },
    { email: 'kim.kangseop@company.com', name: '김강섭', role: 'Member' as const, team: '서비스 운영팀', part: '스쿨서비스 파트' },
    { email: 'im.kyungae@company.com', name: '임경애', role: 'Member' as const, team: '서비스 운영팀', part: '스쿨서비스 파트' },
    { email: 'jin.danbi@company.com', name: '진단비', role: 'Member' as const, team: '서비스 운영팀', part: '스쿨서비스 파트' },
    { email: 'choi.junghun@company.com', name: '최정훈', role: 'Member' as const, team: '서비스 운영팀', part: '스쿨서비스 파트' },
    { email: 'lee.sangjun@company.com', name: '이상준', role: 'PartLeader' as const, team: '서비스 운영팀', part: 'AI교육자료 파트' },
    { email: 'lee.danbi@company.com', name: '이단비', role: 'Member' as const, team: '서비스 운영팀', part: 'AI교육자료 파트' },
    { email: 'jun.jiyoung@company.com', name: '전지영', role: 'Member' as const, team: '서비스 운영팀', part: 'AI교육자료 파트' },
    { email: 'kim.heejin@company.com', name: '김희진', role: 'PartLeader' as const, team: '서비스 운영팀', part: '아카데미 파트' },
    { email: 'do.yeonju@company.com', name: '도연주', role: 'Member' as const, team: '서비스 운영팀', part: '아카데미 파트' },
    { email: 'kim.yujin@company.com', name: '김유진', role: 'Member' as const, team: '서비스 운영팀', part: '아카데미 파트' },
    { email: 'han.jiye@company.com', name: '한지예', role: 'Member' as const, team: '서비스 운영팀', part: '아카데미 파트' },
  ];

  const projects = [
    { id: 'p1', mainProject: 'AIDT', subItem: 'GPTs', team: 'AI콘텐츠 개발팀', part: '기획개발 파트', type: 'Project', status: 'Active' as const },
    { id: 'p2', mainProject: 'AIDT', subItem: 'AI휴먼', team: 'AI콘텐츠 개발팀', part: '기획개발 파트', type: 'Project', status: 'Active' as const },
    { id: 'p3', mainProject: 'Y클라우드', subItem: 'YCC 1단계', team: 'AI콘텐츠 개발팀', part: '콘텐츠 제작파트', type: 'Project', status: 'Active' as const },
    { id: 'p4', mainProject: '에듀테크', subItem: '스쿨서비스', team: '서비스 운영팀', part: '스쿨서비스 파트', type: 'Project', status: 'Active' as const },
    { id: 'p5', mainProject: '에듀테크', subItem: 'AI교육자료', team: '서비스 운영팀', part: 'AI교육자료 파트', type: 'Project', status: 'Active' as const },
    { id: 'p6', mainProject: '아카데미', subItem: '강의운영', team: '서비스 운영팀', part: '아카데미 파트', type: 'Project', status: 'Active' as const },
  ];

  const tasks = [
    { id: 't1', userEmail: 'kim.ihyeon@company.com', projectId: 'p1', mainProject: 'AIDT', subItem: 'GPTs', taskName: 'GPT 기반 학습 시나리오 설계', details: '교사용 GPT 프롬프트 설계 및 테스트', targetDate: '2026-06-30', revisedTargetDate: '', progress: 65, lastWeekProgress: 50, currentWeekActual: 'GPT 학습 시나리오 초안 3종 완성, 교사 피드백 수렴 완료', nextWeekPlan: '피드백 반영 후 최종 시나리오 확정 및 파일럿 테스트 진행', status: 'Active' as const, weekKey, userName: '김이현', userTeam: 'AI콘텐츠 개발팀', userPart: '기획개발 파트', updatedAt: new Date().toISOString() },
    { id: 't2', userEmail: 'kang.yujin@company.com', projectId: 'p2', mainProject: 'AIDT', subItem: 'AI휴먼', taskName: 'AI휴먼 콘텐츠 기획안 작성', details: 'AI 아바타 활용 강의 콘텐츠 기획', targetDate: '2026-06-15', revisedTargetDate: '', progress: 80, lastWeekProgress: 70, currentWeekActual: 'AI휴먼 강의 콘텐츠 3개 파트 기획 완료, 스크립트 초안 작성 시작', nextWeekPlan: '스크립트 초안 검토 및 촬영 일정 수립', status: 'Active' as const, weekKey, userName: '강유진', userTeam: 'AI콘텐츠 개발팀', userPart: '기획개발 파트', updatedAt: new Date().toISOString() },
    { id: 't3', userEmail: 'jo.jungyeon@company.com', projectId: 'p1', mainProject: 'AIDT', subItem: 'GPTs', taskName: 'GPT 활용 교원 연수 자료 개발', details: '교원 대상 GPT 활용 연수 교재 제작', targetDate: '2026-05-31', revisedTargetDate: '2026-06-15', progress: 40, lastWeekProgress: 40, currentWeekActual: '', nextWeekPlan: '연수 자료 2챕터 완성 예정', status: 'RolledOver' as const, weekKey: prevWeekKey, userName: '조정연', userTeam: 'AI콘텐츠 개발팀', userPart: '기획개발 파트', updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 't4', userEmail: 'ha.sujin@company.com', projectId: 'p3', mainProject: 'Y클라우드', subItem: 'YCC 1단계', taskName: 'YCC 1단계 콘텐츠 제작', details: 'YCC 플랫폼 1단계 학습 콘텐츠 영상 촬영 및 편집', targetDate: '2026-07-31', revisedTargetDate: '', progress: 45, lastWeekProgress: 35, currentWeekActual: 'YCC 1단계 영상 콘텐츠 5편 촬영 완료, 편집 진행 중 (3편 완료)', nextWeekPlan: '나머지 2편 편집 완료 및 QA 검수 진행', status: 'Active' as const, weekKey, userName: '하수진', userTeam: 'AI콘텐츠 개발팀', userPart: '콘텐츠 제작파트', updatedAt: new Date().toISOString() },
    { id: 't5', userEmail: 'ju.minjung@company.com', projectId: 'p3', mainProject: 'Y클라우드', subItem: 'YCC 1단계', taskName: '학습 가이드 제작', details: '수강생용 학습 가이드북 디자인 및 제작', targetDate: '2026-06-30', revisedTargetDate: '', progress: 60, lastWeekProgress: 45, currentWeekActual: '학습 가이드 1~3장 디자인 완료, 인쇄 시안 제출', nextWeekPlan: '4~6장 디자인 진행 및 최종 교정 진행', status: 'Active' as const, weekKey, userName: '주민정', userTeam: 'AI콘텐츠 개발팀', userPart: '콘텐츠 제작파트', updatedAt: new Date().toISOString() },
    { id: 't6', userEmail: 'lee.dawon@company.com', projectId: 'p3', mainProject: 'Y클라우드', subItem: 'YCC 1단계', taskName: '썸네일 및 배너 디자인', details: 'YCC 1단계 과목별 썸네일 디자인', targetDate: '2026-06-15', revisedTargetDate: '', progress: 100, lastWeekProgress: 85, currentWeekActual: '전체 과목 썸네일 20종 디자인 완료 및 배포 승인', nextWeekPlan: '2단계 썸네일 작업 착수', status: 'Completed' as const, weekKey, userName: '이다원', userTeam: 'AI콘텐츠 개발팀', userPart: '콘텐츠 제작파트', updatedAt: new Date().toISOString() },
    { id: 't7', userEmail: 'keum.miyeon@company.com', projectId: 'p4', mainProject: '에듀테크', subItem: '스쿨서비스', taskName: '스쿨 서비스 운영 관리', details: '학교 LMS 운영 및 교사/학생 민원 대응', targetDate: '2026-12-31', revisedTargetDate: '', progress: 70, lastWeekProgress: 65, currentWeekActual: '신규 학교 10곳 온보딩 완료, 운영 매뉴얼 업데이트', nextWeekPlan: '2분기 운영 현황 보고서 작성 및 신규 기능 요청 취합', status: 'Active' as const, weekKey, userName: '금미연', userTeam: '서비스 운영팀', userPart: '스쿨서비스 파트', updatedAt: new Date().toISOString() },
    { id: 't8', userEmail: 'kim.kangseop@company.com', projectId: 'p4', mainProject: '에듀테크', subItem: '스쿨서비스', taskName: '교사 연수 콘텐츠 업로드', details: '2분기 교사 연수 콘텐츠 LMS 업로드', targetDate: '2026-06-01', revisedTargetDate: '', progress: 30, lastWeekProgress: 30, currentWeekActual: '', nextWeekPlan: '콘텐츠 업로드 및 링크 검수 완료 예정', status: 'Active' as const, weekKey, userName: '김강섭', userTeam: '서비스 운영팀', userPart: '스쿨서비스 파트', updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 't9', userEmail: 'lee.sangjun@company.com', projectId: 'p5', mainProject: '에듀테크', subItem: 'AI교육자료', taskName: 'AI 교육자료 DB 구축', details: 'AI 활용 수업 자료 수집 및 분류 체계 구축', targetDate: '2026-08-31', revisedTargetDate: '', progress: 55, lastWeekProgress: 45, currentWeekActual: 'AI 교육자료 500건 수집 완료, 분류 체계 2차 검토 중', nextWeekPlan: '분류 체계 확정 및 DB 입력 시작', status: 'Active' as const, weekKey, userName: '이상준', userTeam: '서비스 운영팀', userPart: 'AI교육자료 파트', updatedAt: new Date().toISOString() },
    { id: 't10', userEmail: 'kim.heejin@company.com', projectId: 'p6', mainProject: '아카데미', subItem: '강의운영', taskName: '아카데미 2분기 강의 운영', details: '오프라인/온라인 강의 스케줄 관리 및 강사 섭외', targetDate: '2026-06-30', revisedTargetDate: '', progress: 75, lastWeekProgress: 60, currentWeekActual: '2분기 강의 15강 중 12강 운영 완료, 수강생 만족도 4.6/5.0', nextWeekPlan: '나머지 3강 운영 및 2분기 결과 보고서 초안 작성', status: 'Active' as const, weekKey, userName: '김희진', userTeam: '서비스 운영팀', userPart: '아카데미 파트', updatedAt: new Date().toISOString() },
    { id: 't11', userEmail: 'do.yeonju@company.com', projectId: 'p6', mainProject: '아카데미', subItem: '강의운영', taskName: '수강생 관리 및 수료증 발급', details: '수강생 출결 관리 및 수료증 자동 발급 시스템 운영', targetDate: '2026-06-30', revisedTargetDate: '', progress: 90, lastWeekProgress: 80, currentWeekActual: '수료증 발급 자동화 시스템 구축 완료, 테스트 통과', nextWeekPlan: '정식 운영 전환 및 담당자 교육 진행', status: 'Active' as const, weekKey, userName: '도연주', userTeam: '서비스 운영팀', userPart: '아카데미 파트', updatedAt: new Date().toISOString() },
    // 지난 주 데이터
    { id: 't12', userEmail: 'kim.gaeun@company.com', projectId: 'p3', mainProject: 'Y클라우드', subItem: 'YCC 1단계', taskName: '자막 및 CC 작업', details: '영상 자막 작업', targetDate: '2026-05-20', revisedTargetDate: '', progress: 100, lastWeekProgress: 70, currentWeekActual: '전체 영상 자막 작업 완료', nextWeekPlan: '-', status: 'Completed' as const, weekKey: prevWeekKey, userName: '김가은', userTeam: 'AI콘텐츠 개발팀', userPart: '콘텐츠 제작파트', updatedAt: new Date().toISOString() },
  ];

  return { tasks, projects, users, fetchedAt: new Date().toISOString() };
};

export const fetchSheetData = async (dateRange?: DateRange): Promise<SheetData> => {
  const scriptUrl = getScriptUrl();

  // Apps Script URL이 없으면 모의 데이터 반환
  if (!scriptUrl || scriptUrl.includes('YOUR_SCRIPT_ID')) {
    console.warn('[sheetsApi] Apps Script URL 미설정 → 모의 데이터 사용');
    return generateMockData();
  }

  const url = new URL(scriptUrl);
  url.searchParams.set('action', 'all');
  if (dateRange) {
    url.searchParams.set('from', dateRange.from);
    url.searchParams.set('to', dateRange.to);
  }

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API 오류: ${res.status}`);

  const json: AppsScriptResponse = await res.json();
  if (!json.success || !json.data) throw new Error(json.error || '데이터 로드 실패');

  return json.data;
};

export const fetchAvailableWeeks = async (): Promise<string[]> => {
  const scriptUrl = getScriptUrl();
  if (!scriptUrl || scriptUrl.includes('YOUR_SCRIPT_ID')) {
    // 모의 주차 목록 생성
    const weeks: string[] = [];
    const today = new Date();
    for (let i = 0; i < 8; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - today.getDay() + 1 - i * 7);
      weeks.push(d.toISOString().split('T')[0]);
    }
    return weeks;
  }

  const url = new URL(scriptUrl);
  url.searchParams.set('action', 'weeks');
  const res = await fetch(url.toString());
  const json: AppsScriptResponse = await res.json();
  return json.availableWeeks || [];
};
