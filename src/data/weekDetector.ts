import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek.js';
import weekOfYear from 'dayjs/plugin/weekOfYear.js';

dayjs.extend(isoWeek);
dayjs.extend(weekOfYear);

// 주어진 날짜가 속한 주의 월요일 반환 (YYYY-MM-DD)
export const getMondayOf = (date: string | Date): string => {
  const d = dayjs(date);
  return d.isoWeekday(1).format('YYYY-MM-DD');
};

// 현재 주의 weekKey (이번 주 월요일)
export const getCurrentWeekKey = (): string => getMondayOf(new Date());

// weekKey로 해당 주의 월~일 범위 반환
export const getWeekRange = (weekKey: string): { from: string; to: string } => {
  const monday = dayjs(weekKey).isoWeekday(1);
  return {
    from: monday.format('YYYY-MM-DD'),
    to: monday.isoWeekday(7).format('YYYY-MM-DD'),
  };
};

// weekKey를 한국어 표기로 변환 (예: "2026년 22주차 (05/25 ~ 05/31)")
export const formatWeekLabel = (weekKey: string): string => {
  const monday = dayjs(weekKey).isoWeekday(1);
  const sunday = monday.isoWeekday(7);
  const year = monday.year();
  const week = monday.isoWeek();
  return `${year}년 ${week}주차 (${monday.format('MM/DD')} ~ ${sunday.format('MM/DD')})`;
};

// DateRange를 한국어 표기로 변환
export const formatDateRangeLabel = (from: string, to: string): string => {
  const f = dayjs(from);
  const t = dayjs(to);
  if (f.format('YYYY-MM-DD') === t.format('YYYY-MM-DD')) {
    return f.format('YYYY년 MM월 DD일');
  }
  if (f.year() === t.year()) {
    return `${f.year()}년 ${f.format('MM/DD')} ~ ${t.format('MM/DD')}`;
  }
  return `${f.format('YYYY.MM.DD')} ~ ${t.format('YYYY.MM.DD')}`;
};

// 날짜가 7일 이상 지났는지 확인
export const isOlderThan7Days = (dateStr: string): boolean => {
  if (!dateStr) return false;
  return dayjs().diff(dayjs(dateStr), 'day') >= 7;
};

// 목표일이 지났는지 확인
export const isOverdue = (targetDate: string): boolean => {
  if (!targetDate) return false;
  return dayjs(targetDate).isBefore(dayjs(), 'day');
};
