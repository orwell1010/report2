import React, { useMemo } from 'react';
import { RawDataRow } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LabelList, PieChart, Pie, Cell } from 'recharts';
import { formatNumber } from '../../lib/utils';

interface DeptStatusTabProps {
  data: RawDataRow[];
}

const COLORS = ['#1e3a5f', '#3182ce', '#63b3ed', '#90cdf4', '#cbd5e0', '#a0aec0', '#718096', '#4a5568'];

export function DeptStatusTab({ data }: DeptStatusTabProps) {
  const { deptStats } = useMemo(() => {
    const deptMap = new Map<string, { department: string; totalActual: number; totalTarget: number; success: number; normal: number; fail: number }>();
    
    data.forEach(row => {
      const d = deptMap.get(row.department) || { department: row.department, totalActual: 0, totalTarget: 0, success: 0, normal: 0, fail: 0 };
      d.totalActual += row.actual;
      d.totalTarget += row.target;
      if (row.remark === '초과달성') d.success += 1;
      else if (row.remark === '정상') d.normal += 1;
      else if (row.remark === '미달') d.fail += 1;
      deptMap.set(row.department, d);
    });

    const deptStats = Array.from(deptMap.values()).map(d => ({
      ...d,
      avgRate: d.totalTarget > 0 ? Math.round((d.totalActual / d.totalTarget) * 1000) / 10 : 0
    })).sort((a, b) => b.totalActual - a.totalActual); // Sort by actual descending

    return { deptStats };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>부서별 평균 달성률 랭킹</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full overflow-y-auto pr-2 custom-scrollbar">
              <ResponsiveContainer width="100%" height={Math.max(400, deptStats.length * 40)}>
                <BarChart data={[...deptStats].sort((a, b) => b.avgRate - a.avgRate)} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <YAxis type="category" dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontSize: 12 }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="avgRate" name="달성률(%)" fill="#3182ce" radius={[0, 4, 4, 0]} barSize={20}>
                    <LabelList dataKey="avgRate" position="right" formatter={(val: number) => `${val}%`} fill="#4b5563" fontSize={11} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>부서별 누적 실적 점유율</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deptStats.slice(0, 8)} // Top 8 for visual clarity
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="totalActual"
                    nameKey="department"
                    label={({ department, percent }) => `${department} ${(percent * 100).toFixed(1)}%`}
                    labelLine={false}
                  >
                    {deptStats.slice(0, 8).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatNumber(value)} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>부서별 실적 vs 목표 비교</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] w-full overflow-x-auto custom-scrollbar">
            <div style={{ minWidth: `${Math.max(100, deptStats.length * 8)}%`, height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptStats} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} angle={-45} textAnchor="end" />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} tickFormatter={(val) => formatNumber(val)} />
                  <Tooltip formatter={(value: number) => formatNumber(value)} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="totalActual" name="실적 합계" fill="#3182ce" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="totalTarget" name="목표 합계" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
