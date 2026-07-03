import React, { useState, useMemo } from 'react';
import { RawDataRow } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import { formatNumber, cn } from '../../lib/utils';
import { Search } from 'lucide-react';

interface DeptDrilldownTabProps {
  data: RawDataRow[];
}

export function DeptDrilldownTab({ data }: DeptDrilldownTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const depts = useMemo(() => {
    const deptSet = new Set(data.map(d => d.department));
    return Array.from(deptSet).sort();
  }, [data]);

  const [selectedDept, setSelectedDept] = useState<string>(depts[0] || '');

  const filteredDepts = useMemo(() => {
    return depts.filter(d => d.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [depts, searchTerm]);

  const deptData = useMemo(() => {
    if (!selectedDept) return [];
    
    // Get records for the selected dept, sorted by month
    const records = data.filter(d => d.department === selectedDept && d.monthLabel !== '알수없음')
                        .sort((a, b) => a.monthLabel.localeCompare(b.monthLabel));
    
    return records;
  }, [data, selectedDept]);

  if (!selectedDept) {
    return <div>부서 데이터가 없습니다.</div>;
  }

  return (
    <div className="flex flex-col md:flex-row gap-6 h-auto md:h-[calc(100vh-250px)] min-h-[600px]">
      {/* Left Sidebar: Dept List */}
      <Card className="w-full md:w-64 shrink-0 flex flex-col h-[300px] md:h-full">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="부서명 검색" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-1 custom-scrollbar">
          {filteredDepts.map(dept => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                selectedDept === dept 
                  ? 'bg-[#1e3a5f] text-white font-medium' 
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              {dept}
            </button>
          ))}
          {filteredDepts.length === 0 && (
            <div className="text-sm text-gray-500 text-center py-4">검색 결과가 없습니다.</div>
          )}
        </div>
      </Card>

      {/* Right Content */}
      <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2">
        <Card className="overflow-hidden border-slate-200">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <span className="text-blue-600">🏢</span> {selectedDept} 상세 추이
            </h3>
          </div>
          <CardContent className="p-5">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={deptData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="monthLabel" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} dy={10} />
                  <YAxis 
                    yAxisId="left" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} 
                    tickFormatter={(val) => formatNumber(val)}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#ef4444', fontSize: 11, fontWeight: 500 }} 
                    domain={[0, 'auto']}
                    tickFormatter={(val) => `${val}%`}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => name === '달성률' ? `${value}%` : formatNumber(value)}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 500 }} />
                  <Bar yAxisId="left" dataKey="actual" name="실적" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar yAxisId="left" dataKey="target" name="목표" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Line yAxisId="right" type="monotone" dataKey="achievementRate" name="달성률" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  <ReferenceLine y={100} yAxisId="right" stroke="#22c55e" strokeDasharray="3 3" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700">월별 데이터 목록 ({deptData.length}개월)</h3>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
                <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-semibold">월 (YYYY-MM)</th>
                  <th className="px-5 py-3 font-semibold text-right">실적</th>
                  <th className="px-5 py-3 font-semibold text-right">목표</th>
                  <th className="px-5 py-3 font-semibold text-right">달성률</th>
                  <th className="px-5 py-3 font-semibold text-center">비고</th>
                </tr>
              </thead>
              <tbody className="text-[12px] divide-y divide-slate-100">
                {deptData.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 font-bold text-slate-700">{row.monthLabel}</td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-blue-600">{formatNumber(row.actual)}</td>
                    <td className="px-5 py-3 text-right font-mono text-slate-400">{formatNumber(row.target)}</td>
                    <td className="px-5 py-3 text-right">
                      <span className={cn(
                        "px-2 py-0.5 rounded font-bold text-[11px]",
                        row.achievementRate !== 'N/A' && row.achievementRate >= 100 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      )}>
                        {row.achievementRate !== 'N/A' ? `${row.achievementRate}%` : 'N/A'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className={cn(
                        "inline-block px-2 py-0.5 rounded text-[11px] font-bold",
                        row.remark === '초과달성' ? 'bg-green-100 text-green-700' :
                        row.remark === '미달' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      )}>
                        {row.remark}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
