import React, { useMemo } from 'react';
import { RawDataRow } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, ReferenceLine } from 'recharts';

interface MonthlyTrendTabProps {
  data: RawDataRow[];
}

export function MonthlyTrendTab({ data }: MonthlyTrendTabProps) {
  const { monthlyAvgs, remarkTrends } = useMemo(() => {
    const monthlyMap = new Map<string, { monthLabel: string; totalActual: number; totalTarget: number; [key: string]: any }>();
    const remarkMap = new Map<string, { monthLabel: string; success: number; normal: number; fail: number }>();
    
    data.forEach(row => {
      if (row.monthLabel === '알수없음') return;
      
      // Averages
      const mData = monthlyMap.get(row.monthLabel) || { monthLabel: row.monthLabel, totalActual: 0, totalTarget: 0 };
      mData.totalActual += row.actual;
      mData.totalTarget += row.target;
      monthlyMap.set(row.monthLabel, mData);

      // Remarks
      const rData = remarkMap.get(row.monthLabel) || { monthLabel: row.monthLabel, success: 0, normal: 0, fail: 0 };
      if (row.remark === '초과달성') rData.success += 1;
      else if (row.remark === '정상') rData.normal += 1;
      else if (row.remark === '미달') rData.fail += 1;
      remarkMap.set(row.monthLabel, rData);
    });

    const monthlyAvgs = Array.from(monthlyMap.values()).map(d => ({
      ...d,
      avgRate: d.totalTarget > 0 ? Math.round((d.totalActual / d.totalTarget) * 1000) / 10 : 0
    })).sort((a, b) => a.monthLabel.localeCompare(b.monthLabel));

    const remarkTrends = Array.from(remarkMap.values()).sort((a, b) => a.monthLabel.localeCompare(b.monthLabel));

    return { monthlyAvgs, remarkTrends };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>월별 평균 달성률 추이</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyAvgs} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="monthLabel" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} domain={[0, 'auto']} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <ReferenceLine y={100} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: '100% 기준', fill: '#ef4444', fontSize: 11 }} />
                  <Line type="monotone" dataKey="avgRate" name="평균 달성률 (%)" stroke="#3182ce" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>월별 비고(평가) 건수 추이</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={remarkTrends} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="monthLabel" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} />
                  <Bar dataKey="success" name="초과달성" stackId="a" fill="#10b981" maxBarSize={50} />
                  <Bar dataKey="normal" name="정상" stackId="a" fill="#3182ce" maxBarSize={50} />
                  <Bar dataKey="fail" name="미달" stackId="a" fill="#ef4444" maxBarSize={50} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
