import React, { useState } from 'react';
import { RawDataRow } from '../../types';
import { Card } from '../ui/Card';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { formatNumber, cn } from '../../lib/utils';

interface RawDataTabProps {
  data: RawDataRow[];
}

export function RawDataTab({ data }: RawDataTabProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));
  const currentData = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <Card className="min-h-[600px] flex flex-col">
      <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-700">조회된 데이터 ({formatNumber(data.length)}건)</h3>
      </div>
      
      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead className="bg-slate-50 sticky top-0 border-b border-slate-200">
            <tr className="text-[11px] uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 font-semibold w-16">#</th>
              <th className="px-5 py-3 font-semibold">날짜</th>
              <th className="px-5 py-3 font-semibold">부서</th>
              <th className="px-5 py-3 font-semibold text-right">실적</th>
              <th className="px-5 py-3 font-semibold text-right">목표</th>
              <th className="px-5 py-3 font-semibold text-center">달성률(%)</th>
              <th className="px-5 py-3 font-semibold text-center">비고</th>
            </tr>
          </thead>
          <tbody className="text-[12px] divide-y divide-slate-100">
            {currentData.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-500">데이터가 없습니다.</td>
              </tr>
            ) : (
              currentData.map((row, index) => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                  <td className="px-5 py-3 font-medium text-slate-700">{row.dateStr}</td>
                  <td className="px-5 py-3 font-bold text-slate-700">{row.department}</td>
                  <td className="px-5 py-3 text-right font-mono font-bold text-blue-600">{formatNumber(row.actual)}</td>
                  <td className="px-5 py-3 text-right font-mono text-slate-400">{formatNumber(row.target)}</td>
                  <td className="px-5 py-3 text-center">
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
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-2 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-400 font-medium">
        <div>
          표시 중: {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, data.length)} / 총 {formatNumber(data.length)}건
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
