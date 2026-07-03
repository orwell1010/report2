import React, { useState, useMemo } from 'react';
import { RawDataRow } from '../../types';
import { Card } from '../ui/Card';
import { Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowUpDown } from 'lucide-react';
import { formatNumber, cn } from '../../lib/utils';

interface DeptSummaryTableTabProps {
  data: RawDataRow[];
}

type SortField = 'department' | 'totalActual' | 'totalTarget' | 'avgRate' | 'monthsCount';
type SortOrder = 'asc' | 'desc';

export function DeptSummaryTableTab({ data }: DeptSummaryTableTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('totalActual');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const deptStats = useMemo(() => {
    const deptMap = new Map<string, { department: string; monthsCount: number; totalActual: number; totalTarget: number; success: number; normal: number; fail: number; lastMonthActual: number; lastMonth: string }>();
    
    data.forEach(row => {
      const d = deptMap.get(row.department) || { department: row.department, monthsCount: 0, totalActual: 0, totalTarget: 0, success: 0, normal: 0, fail: 0, lastMonthActual: 0, lastMonth: '' };
      
      d.monthsCount += 1;
      d.totalActual += row.actual;
      d.totalTarget += row.target;
      
      if (row.remark === '초과달성') d.success += 1;
      else if (row.remark === '정상') d.normal += 1;
      else if (row.remark === '미달') d.fail += 1;

      if (row.monthLabel > d.lastMonth) {
        d.lastMonth = row.monthLabel;
        d.lastMonthActual = row.actual;
      }

      deptMap.set(row.department, d);
    });

    return Array.from(deptMap.values()).map(d => ({
      ...d,
      avgRate: d.totalTarget > 0 ? Math.round((d.totalActual / d.totalTarget) * 1000) / 10 : 0
    }));
  }, [data]);

  const filteredAndSortedData = useMemo(() => {
    let result = deptStats.filter(d => d.department.toLowerCase().includes(searchTerm.toLowerCase()));

    result.sort((a, b) => {
      let aVal: any = a[sortField];
      let bVal: any = b[sortField];
      
      if (sortField === 'department') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });

    return result;
  }, [deptStats, searchTerm, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedData.length / itemsPerPage));
  const currentData = filteredAndSortedData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc'); // Default to desc for new field
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 ml-1 text-gray-400 inline" />;
    return <span className="ml-1 text-accent">{sortOrder === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <Card className="min-h-[600px] flex flex-col">
      <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <h3 className="text-sm font-bold text-slate-700">부서 요약 테이블</h3>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="부서명 검색" 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white"
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
            <tr className="text-[11px] uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 font-semibold cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('department')}>
                부서명 <SortIcon field="department" />
              </th>
              <th className="px-5 py-3 font-semibold text-center cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('monthsCount')}>
                보유 월 수 <SortIcon field="monthsCount" />
              </th>
              <th className="px-5 py-3 font-semibold text-right cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('totalActual')}>
                실적 합계 <SortIcon field="totalActual" />
              </th>
              <th className="px-5 py-3 font-semibold text-right cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('totalTarget')}>
                목표 합계 <SortIcon field="totalTarget" />
              </th>
              <th className="px-5 py-3 font-semibold text-right cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => handleSort('avgRate')}>
                평균 달성률(%) <SortIcon field="avgRate" />
              </th>
              <th className="px-5 py-3 font-semibold text-center">정상/미달/초과달성</th>
              <th className="px-5 py-3 font-semibold text-right">최근월 실적</th>
            </tr>
          </thead>
          <tbody className="text-[12px] divide-y divide-slate-100">
            {currentData.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-500">데이터가 없습니다.</td>
              </tr>
            ) : (
              currentData.map((row) => (
                <tr key={row.department} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-bold text-slate-700">{row.department}</td>
                  <td className="px-5 py-3 text-center text-slate-500">{row.monthsCount}개월</td>
                  <td className="px-5 py-3 text-right font-mono font-bold text-blue-600">{formatNumber(row.totalActual)}</td>
                  <td className="px-5 py-3 text-right font-mono text-slate-400">{formatNumber(row.totalTarget)}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={cn(
                      "px-2 py-0.5 rounded font-bold text-[11px]",
                      row.avgRate >= 100 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    )}>
                      {row.avgRate}%
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-2 text-[11px] font-medium">
                      <span className="text-blue-600" title="정상">{row.normal}</span>/
                      <span className="text-red-500" title="미달">{row.fail}</span>/
                      <span className="text-green-600" title="초과달성">{row.success}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-blue-600">
                    {formatNumber(row.lastMonthActual)} <span className="text-[10px] text-slate-400 font-normal">({row.lastMonth})</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-2 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-400 font-medium">
        <div>
          표시 중: {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredAndSortedData.length)} / 총 {filteredAndSortedData.length}개 부서
        </div>
        <div className="flex space-x-1">
          <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-1 px-2 border border-slate-200 rounded bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-500">
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1 px-2 border border-slate-200 rounded bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-500">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="p-1 px-3 border border-slate-200 rounded bg-blue-600 text-white font-bold">{currentPage}</span>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1 px-2 border border-slate-200 rounded bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-500">
            <ChevronRight className="w-4 h-4" />
          </button>
          <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-1 px-2 border border-slate-200 rounded bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-500">
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Card>
  );
}
