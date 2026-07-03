import React from 'react';
import { FilterState } from '../types';
import { Filter, RotateCcw } from 'lucide-react';

interface FilterPanelProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  uniqueMonths: string[];
  uniqueDepartments: string[];
  uniqueRemarks: string[];
  totalRecords: number;
}

export function FilterPanel({ filters, setFilters, uniqueMonths, uniqueDepartments, uniqueRemarks, totalRecords }: FilterPanelProps) {
  
  const handleReset = () => {
    setFilters({
      startMonth: uniqueMonths.length > 0 ? uniqueMonths[0] : '',
      endMonth: uniqueMonths.length > 0 ? uniqueMonths[uniqueMonths.length - 1] : '',
      departments: [],
      remarks: [],
    });
  };

  const toggleArrayFilter = (key: 'departments' | 'remarks', value: string) => {
    setFilters(prev => {
      const current = prev[key];
      if (current.includes(value)) {
        return { ...prev, [key]: current.filter(item => item !== value) };
      } else {
        return { ...prev, [key]: [...current, value] };
      }
    });
  };

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-4 print:hidden shadow-sm">
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-[#1e3a5f] font-semibold text-sm">
          <Filter className="w-4 h-4" />
          <span>통합 필터</span>
          <span className="ml-2 bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs border border-slate-200">결과: {totalRecords}건</span>
        </div>
        
        <button 
          onClick={handleReset}
          className="flex items-center gap-1 text-[10px] text-blue-600 font-semibold hover:underline"
        >
          <RotateCcw className="w-3 h-3" />
          필터 초기화
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Period Filter */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">조회 기간</label>
          <div className="flex items-center gap-2">
            <select 
              value={filters.startMonth}
              onChange={e => setFilters(prev => ({ ...prev, startMonth: e.target.value }))}
              className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-accent focus:ring-accent py-1.5 px-2 border"
            >
              {uniqueMonths.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <span className="text-gray-400">~</span>
            <select 
              value={filters.endMonth}
              onChange={e => setFilters(prev => ({ ...prev, endMonth: e.target.value }))}
              className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-accent focus:ring-accent py-1.5 px-2 border"
            >
              {uniqueMonths.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Department Filter */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
            부서 <span className="normal-case text-gray-400 font-normal">({filters.departments.length === 0 ? '전체' : `${filters.departments.length}개 선택됨`})</span>
          </label>
          <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-2 custom-scrollbar">
            {uniqueDepartments.map(dept => {
              const isSelected = filters.departments.length === 0 || filters.departments.includes(dept);
              return (
                <button
                  key={dept}
                  onClick={() => {
                    if (filters.departments.length === 0) {
                      setFilters(prev => ({ ...prev, departments: [dept] }));
                    } else {
                      toggleArrayFilter('departments', dept);
                    }
                  }}
                  className={`px-2 py-1 text-xs rounded-md border transition-colors ${
                    isSelected 
                      ? 'bg-primary text-white border-primary' 
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {dept}
                </button>
              )
            })}
          </div>
        </div>

        {/* Remark Filter */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
            비고 상태 <span className="normal-case text-gray-400 font-normal">({filters.remarks.length === 0 ? '전체' : `${filters.remarks.length}개 선택됨`})</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {uniqueRemarks.map(remark => {
              const isSelected = filters.remarks.length === 0 || filters.remarks.includes(remark);
              let colorClasses = 'bg-primary text-white border-primary';
              
              if (isSelected) {
                if (remark === '초과달성') colorClasses = 'bg-success text-white border-success';
                else if (remark === '미달') colorClasses = 'bg-danger text-white border-danger';
                else if (remark === '정상') colorClasses = 'bg-accent text-white border-accent';
              } else {
                colorClasses = 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50';
              }

              return (
                <button
                  key={remark}
                  onClick={() => {
                    if (filters.remarks.length === 0) {
                      setFilters(prev => ({ ...prev, remarks: [remark] }));
                    } else {
                      toggleArrayFilter('remarks', remark);
                    }
                  }}
                  className={`px-2 py-1 text-xs rounded-md border transition-colors ${colorClasses}`}
                >
                  {remark}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
