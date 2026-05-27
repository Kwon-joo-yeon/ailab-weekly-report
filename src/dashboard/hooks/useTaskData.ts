import { useState, useEffect, useCallback } from 'react';
import type { SheetData, DateRange, FilterState } from '@/types';
import { fetchSheetData, fetchAvailableWeeks } from '@/api/sheetsApi';
import { joinTaskData, filterByDateRange, applyFilters, calcKpi, calcProjectStats, groupByTeamAndPart, getRolledOverTasks, getOverdueTasks, getNotUpdatedTasks, getNoActualTasks, getTeams, getParts, getWeekKeys } from '@/data/transformer';
import { getCurrentWeekKey, getWeekRange } from '@/data/weekDetector';

const defaultDateRange = (): DateRange => {
  const weekKey = getCurrentWeekKey();
  return getWeekRange(weekKey);
};

export const useTaskData = () => {
  const [rawData, setRawData] = useState<SheetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availableWeeks, setAvailableWeeks] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>(defaultDateRange());
  const [filters, setFilters] = useState<FilterState>({
    team: '',
    part: '',
    status: '',
    weekKey: '',
    dateRange: null,
  });

  const load = useCallback(async (range?: DateRange) => {
    setLoading(true);
    setError(null);
    try {
      const [data, weeks] = await Promise.all([
        fetchSheetData(range),
        fetchAvailableWeeks(),
      ]);
      setRawData(data);
      setAvailableWeeks(weeks);
    } catch (e) {
      setError(e instanceof Error ? e.message : '데이터 로드 실패');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(dateRange);
  }, [load]); // eslint-disable-line react-hooks/exhaustive-deps

  const refresh = () => load(dateRange);

  const applyDateRange = (range: DateRange) => {
    setDateRange(range);
    load(range);
  };

  // 조인된 전체 태스크
  const allTasks = rawData ? joinTaskData(rawData) : [];

  // 날짜 범위 + 필터 적용
  const rangeFiltered = filterByDateRange(allTasks, dateRange);
  const filteredTasks = applyFilters(rangeFiltered, filters);

  const kpi = calcKpi(rangeFiltered);
  const projectStats = calcProjectStats(rangeFiltered);
  const partSummaries = groupByTeamAndPart(rangeFiltered);
  const rolledOverTasks = getRolledOverTasks(allTasks);
  const overdueTasks = getOverdueTasks(allTasks);
  const notUpdatedTasks = getNotUpdatedTasks(allTasks);
  const noActualTasks = getNoActualTasks(rangeFiltered);

  const teams = getTeams(allTasks);
  const parts = getParts(allTasks, filters.team || undefined);
  const weekKeys = getWeekKeys(allTasks);

  return {
    loading,
    error,
    rawData,
    allTasks,
    filteredTasks,
    rangeFiltered,
    kpi,
    projectStats,
    partSummaries,
    rolledOverTasks,
    overdueTasks,
    notUpdatedTasks,
    noActualTasks,
    teams,
    parts,
    weekKeys,
    availableWeeks,
    dateRange,
    filters,
    setFilters,
    applyDateRange,
    refresh,
  };
};
