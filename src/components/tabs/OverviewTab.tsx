import React, { useMemo } from 'react';
import { RawDataRow, AggregatedData } from '../../types';
import { KPICard, Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { formatNumber } from '../../lib/utils';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LabelList } from 'recharts';

interface OverviewTabProps {
  data: RawDataRow[];
  stats: AggregatedData;
}

export function OverviewTab({ data, stats }: OverviewTabProps) {
  const chartData = useMemo(() => {
    const monthlyMap = new Map<string, { monthLabel: string; actual: number; target: number }>();
    
    data.forEach(row => {
      if (row.monthLabel === '알수없음') return;
      
      const existing = monthlyMap.get(row.monthLabel) || { monthLabel: row.monthLabel, actual: 0, target: 0 };
      existing.actual += row.actual;
      existing.target += row.target;
      monthlyMap.set(row.monthLabel, existing);
    });

    return Array.from(monthlyMap.values()).sort((a, b) => a.monthLabel.localeCompare(b.monthLabel));
  }, [data]);

  return (
    <div className="space-y-6">
      {/* KPI Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="총 데이터 건수" value={formatNumber(stats.totalRecords)} subtitle="전체 분석 대상" />
        <KPICard title="분석 대상 부서" value={`${formatNumber(stats.totalDepartments)}개`} subtitle={`부서당 평균 ${stats.avgMonthsPerDept}개월`} />
        <KPICard title="전체 평균 달성률" value={`${stats.averageAchievementRate}%`} colorType={stats.averageAchievementRate >= 100 ? 'success' : 'danger'} />
        <KPICard title="초과달성 건수" value={formatNumber(stats.successCount)} colorType="success" subtitle="비고 기준" />
        <KPICard title="미달 건수" value={formatNumber(stats.failCount)} colorType="danger" subtitle="비고 기준" />
        <KPICard title="총 실적 누계" value={formatNumber(stats.totalActual)} />
        <KPICard title="총 목표 누계" value={formatNumber(stats.totalTarget)} />
        <KPICard title="정상 건수" value={formatNumber(stats.normalCount)} />
      </div>

      {/* Chart Section */}
      <Card className="overflow-hidden border-slate-200">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-700">월별 전체 실적 vs 목표 추이</h3>
        </div>
        <CardContent className="p-5">
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="monthLabel" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} dy={10} />
                <YAxis 
                  yAxisId="left" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} 
                  tickFormatter={(val) => formatNumber(val)}
                />
                <Tooltip 
                  formatter={(value: number) => formatNumber(value)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 500 }} />
                <Bar yAxisId="left" dataKey="actual" name="실적 합계" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={60}>
                  <LabelList dataKey="actual" position="top" formatter={(val: number) => formatNumber(val)} fill="#64748b" fontSize={11} fontWeight={600} />
                </Bar>
                <Line yAxisId="left" type="monotone" dataKey="target" name="목표 합계" stroke="#94a3b8" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} strokeDasharray="5 5" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
