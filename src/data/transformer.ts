import dayjs from 'dayjs';
import type { Task, SheetData, KpiData, ProjectStat, PartSummary, DateRange, FilterState } from '@/types';
import { isOlderThan7Days, isOverdue } from './weekDetector';

// Tasks에 프로젝트·유저 정보 조인
export const joinTaskData = (data: SheetData): Task[] => {
  const projectMap = new Map(data.projects.map(p => [p.id, p]));
  const userMap = new Map(data.users.map(u => [u.email, u]));

  return data.tasks.map(task => {
    const project = projectMap.get(task.projectId);
    const user = userMap.get(task.userEmail);
    return {
      ...task,
      mainProject: task.mainProject || project?.mainProject || '',
      subItem: task.subItem || project?.subItem || '',
      userName: task.userName || user?.name || '',
      userTeam: task.userTeam || user?.team || '',
      userPart: task.userPart || user?.part || '',
    };
  });
};

// 날짜 범위로 필터링 (weekKey 기준)
export const filterByDateRange = (tasks: Task[], range: DateRange): Task[] => {
  return tasks.filter(t => {
    if (!t.weekKey) return false;
    return t.weekKey >= range.from && t.weekKey <= range.to;
  });
};

// FilterState로 다중 필터 적용
export const applyFilters = (tasks: Task[], filters: FilterState): Task[] => {
  return tasks.filter(task => {
    if (filters.team && task.userTeam !== filters.team) return false;
    if (filters.part && task.userPart !== filters.part) return false;
    if (filters.status && task.status !== filters.status) return false;
    if (filters.weekKey && task.weekKey !== filters.weekKey) return false;
    if (filters.dateRange) {
      if (task.weekKey < filters.dateRange.from || task.weekKey > filters.dateRange.to) return false;
    }
    return true;
  });
};

// KPI 계산
export const calcKpi = (tasks: Task[]): KpiData => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const rolledOver = tasks.filter(t => t.status === 'RolledOver').length;
  const notUpdated = tasks.filter(t => t.status === 'Active' && isOlderThan7Days(t.updatedAt)).length;
  return {
    total,
    completed,
    rolledOver,
    notUpdated,
    completedRate: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
};

// mainProject별 통계
export const calcProjectStats = (tasks: Task[]): ProjectStat[] => {
  const map = new Map<string, ProjectStat>();

  tasks.forEach(task => {
    const key = task.mainProject || '미분류';
    if (!map.has(key)) {
      map.set(key, { mainProject: key, total: 0, active: 0, completed: 0, rolledOver: 0, dropped: 0, avgProgress: 0 });
    }
    const stat = map.get(key)!;
    stat.total++;
    if (task.status === 'Active') stat.active++;
    else if (task.status === 'Completed') stat.completed++;
    else if (task.status === 'RolledOver') stat.rolledOver++;
    else if (task.status === 'Dropped') stat.dropped++;
    stat.avgProgress = Math.round(
      ((stat.avgProgress * (stat.total - 1)) + task.progress) / stat.total
    );
  });

  return Array.from(map.values()).sort((a, b) => b.total - a.total);
};

// 팀 → 파트 → 업무 그룹핑 (보고서용)
export const groupByTeamAndPart = (tasks: Task[]): PartSummary[] => {
  const map = new Map<string, PartSummary>();

  tasks.forEach(task => {
    const key = `${task.userTeam}__${task.userPart}`;
    if (!map.has(key)) {
      map.set(key, { partName: task.userPart, teamName: task.userTeam, tasks: [] });
    }
    map.get(key)!.tasks.push(task);
  });

  // 팀·파트 순서 정렬 (조직도 순)
  const ORDER: Record<string, number> = {
    'AI콘텐츠 개발팀__기획개발 파트': 0,
    'AI콘텐츠 개발팀__콘텐츠 제작파트': 1,
    '서비스 운영팀__스쿨서비스 파트': 2,
    '서비스 운영팀__AI교육자료 파트': 3,
    '서비스 운영팀__아카데미 파트': 4,
  };

  return Array.from(map.values()).sort((a, b) => {
    const ka = `${a.teamName}__${a.partName}`;
    const kb = `${b.teamName}__${b.partName}`;
    return (ORDER[ka] ?? 99) - (ORDER[kb] ?? 99);
  });
};

// 팔로업 필요 업무 추출
export const getRolledOverTasks = (tasks: Task[]): Task[] =>
  tasks.filter(t => t.status === 'RolledOver');

export const getOverdueTasks = (tasks: Task[]): Task[] =>
  tasks.filter(t => {
    const date = t.revisedTargetDate || t.targetDate;
    return date && t.status !== 'Completed' && t.status !== 'Dropped' && isOverdue(date);
  });

export const getNotUpdatedTasks = (tasks: Task[]): Task[] =>
  tasks.filter(t => t.status === 'Active' && isOlderThan7Days(t.updatedAt));

export const getNoActualTasks = (tasks: Task[]): Task[] =>
  tasks.filter(t => t.status === 'Active' && !t.currentWeekActual?.trim());

// 팀 목록 추출 (중복 제거)
export const getTeams = (tasks: Task[]): string[] =>
  [...new Set(tasks.map(t => t.userTeam).filter(Boolean))].sort();

// 파트 목록 추출
export const getParts = (tasks: Task[], team?: string): string[] => {
  const filtered = team ? tasks.filter(t => t.userTeam === team) : tasks;
  return [...new Set(filtered.map(t => t.userPart).filter(Boolean))].sort();
};

// weekKey 목록 추출 (최신순)
export const getWeekKeys = (tasks: Task[]): string[] =>
  [...new Set(tasks.map(t => t.weekKey).filter(Boolean))].sort().reverse();

// 이번 주 주요 데이터 필터링 (currentWeekActual이 있는 Active 업무)
export const getActiveTasksWithActual = (tasks: Task[]): Task[] =>
  tasks.filter(t => t.status === 'Active' && t.currentWeekActual?.trim());

// 날짜 포맷 (테이블 표시용)
export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-';
  return dayjs(dateStr).format('YYYY.MM.DD');
};
