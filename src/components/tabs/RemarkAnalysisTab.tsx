import React, { useMemo } from 'react';
import { RawDataRow } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface RemarkAnalysisTabProps {
  data: RawDataRow[];
}

const REMARK_COLORS: Record<string, string> = {
  '초과달성': '#10b981', // success
  '정상': '#3182ce',     // accent
  '미달': '#ef4444',     // danger
  '미상': '#9ca3af',     // gray
};

export function RemarkAnalysisTab({ data }: RemarkAnalysisTabProps) {
  const { totalDist, deptDist, topFail, topSuccess } = useMemo(() => {
    let successCount = 0, normalCount = 0, failCount = 0, unknownCount = 0;
    const deptMap = new Map<string, { department: string; success: number; normal: number; fail: number; total: number }>();

    data.forEach(row => {
      // Total dist
      if (row.remark === '초과달성') successCount++;
      else if (row.remark === '정상') normalCount++;
      else if (row.remark === '미달') failCount++;
      else unknownCount++;

      // Dept dist
      const d = deptMap.get(row.department) || { department: row.department, success: 0, normal: 0, fail: 0, total: 0 };
      if (row.remark === '초과달성') d.success++;
      else if (row.remark === '정상') d.normal++;
      else if (row.remark === '미달') d.fail++;
      d.total++;
      deptMap.set(row.department, d);
    });

    const totalDist = [
      { name: '초과달성', value: successCount },
      { name: '정상', value: normalCount },
      { name: '미달', value: failCount },
    ].filter(d => d.value > 0);
    if (unknownCount > 0) totalDist.push({ name: '미상', value: unknownCount });

    const deptDist = Array.from(deptMap.values())
      .map(d => ({
        ...d,
        successPct: d.total > 0 ? (d.success / d.total) * 100 : 0,
        normalPct: d.total > 0 ? (d.normal / d.total) * 100 : 0,
        failPct: d.total > 0 ? (d.fail / d.total) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total); // Sort by total months

    const topFail = [...deptDist].sort((a, b) => b.fail - a.fail).filter(d => d.fail > 0).slice(0, 10);
    const topSuccess = [...deptDist].sort((a, b) => b.success - a.success).filter(d => d.success > 0).slice(0, 10);

    return { totalDist, deptDist, topFail, topSuccess };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>전체 평가(비고) 분포</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={totalDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                    labelLine={false}
                  >
                    {totalDist.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={REMARK_COLORS[entry.name] || '#cbd5e0'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>부서별 비고 분포 비율 (100% 누적)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full overflow-x-auto custom-scrollbar">
              <div style={{ minWidth: `${Math.max(100, deptDist.length * 6)}%`, height: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptDist} margin={{ top: 20, right: 30, left: 0, bottom: 20 }} stackOffset="expand">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} angle={-45} textAnchor="end" />
                    <YAxis tickFormatter={(val) => `${Math.round(val * 100)}%`} axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="successPct" name="초과달성" stackId="a" fill={REMARK_COLORS['초과달성']} maxBarSize={40} />
                    <Bar dataKey="normalPct" name="정상" stackId="a" fill={REMARK_COLORS['정상']} maxBarSize={40} />
                    <Bar dataKey="failPct" name="미달" stackId="a" fill={REMARK_COLORS['미달']} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>🚨 미달 발생 상위 부서 (발생 횟수)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topFail} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <YAxis type="category" dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontSize: 12 }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="fail" name="미달 횟수" fill={REMARK_COLORS['미달']} radius={[0, 4, 4, 0]} barSize={20} label={{ position: 'right', fill: '#4b5563', fontSize: 11 }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🏆 초과달성 상위 부서 (발생 횟수)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topSuccess} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <YAxis type="category" dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontSize: 12 }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="success" name="초과달성 횟수" fill={REMARK_COLORS['초과달성']} radius={[0, 4, 4, 0]} barSize={20} label={{ position: 'right', fill: '#4b5563', fontSize: 11 }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
