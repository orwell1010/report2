export interface RawDataRow {
  id: string; // Unique ID
  dateStr: string; // Original date string
  monthLabel: string; // YYYY-MM
  department: string;
  actual: number;
  target: number;
  achievementRate: number | 'N/A';
  difference: number;
  remark: string;
}

export interface FilterState {
  startMonth: string;
  endMonth: string;
  departments: string[];
  remarks: string[];
}

export interface AggregatedData {
  totalRecords: number;
  totalDepartments: number;
  totalActual: number;
  totalTarget: number;
  averageAchievementRate: number;
  successCount: number; // 초과달성
  normalCount: number; // 정상
  failCount: number; // 미달
  avgMonthsPerDept: number;
}
