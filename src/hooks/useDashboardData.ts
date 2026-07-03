import { useMemo, useState } from 'react';
import { RawDataRow, FilterState, AggregatedData } from '../types';

export function useDashboardData(rawData: RawDataRow[]) {
  // Extract unique values for filters
  const uniqueMonths = useMemo(() => {
    const months = Array.from(new Set(rawData.map(d => d.monthLabel))).filter(m => m !== '알수없음');
    return months.sort();
  }, [rawData]);

  const uniqueDepartments = useMemo(() => {
    return Array.from(new Set(rawData.map(d => d.department))).sort();
  }, [rawData]);

  const uniqueRemarks = useMemo(() => {
    return Array.from(new Set(rawData.map(d => d.remark))).sort();
  }, [rawData]);

  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    startMonth: uniqueMonths.length > 0 ? uniqueMonths[0] : '',
    endMonth: uniqueMonths.length > 0 ? uniqueMonths[uniqueMonths.length - 1] : '',
    departments: [], // empty means all
    remarks: [], // empty means all
  });

  // Filtered Data
  const filteredData = useMemo(() => {
    return rawData.filter(row => {
      // Month Filter
      if (row.monthLabel !== '알수없음') {
        if (filters.startMonth && row.monthLabel < filters.startMonth) return false;
        if (filters.endMonth && row.monthLabel > filters.endMonth) return false;
      }
      // Department Filter
      if (filters.departments.length > 0 && !filters.departments.includes(row.department)) return false;
      // Remark Filter
      if (filters.remarks.length > 0 && !filters.remarks.includes(row.remark)) return false;

      return true;
    });
  }, [rawData, filters]);

  // Aggregated Data
  const aggregatedStats = useMemo<AggregatedData>(() => {
    const totalRecords = filteredData.length;
    const depts = new Set(filteredData.map(d => d.department));
    const totalDepartments = depts.size;
    
    let totalActual = 0;
    let totalTarget = 0;
    let successCount = 0;
    let normalCount = 0;
    let failCount = 0;

    filteredData.forEach(row => {
      totalActual += row.actual;
      totalTarget += row.target;
      if (row.remark === '초과달성') successCount++;
      else if (row.remark === '미달') failCount++;
      else if (row.remark === '정상') normalCount++;
    });

    const averageAchievementRate = totalTarget > 0 ? Math.round((totalActual / totalTarget) * 1000) / 10 : 0;
    const avgMonthsPerDept = totalDepartments > 0 ? Math.round((totalRecords / totalDepartments) * 10) / 10 : 0;

    return {
      totalRecords,
      totalDepartments,
      totalActual,
      totalTarget,
      averageAchievementRate,
      successCount,
      normalCount,
      failCount,
      avgMonthsPerDept
    };
  }, [filteredData]);

  return {
    uniqueMonths,
    uniqueDepartments,
    uniqueRemarks,
    filters,
    setFilters,
    filteredData,
    aggregatedStats
  };
}
