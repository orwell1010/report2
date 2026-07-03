import React, { useState } from 'react';
import { RawDataRow } from '../types';
import { useDashboardData } from '../hooks/useDashboardData';
import { Header } from './Header';
import { FilterPanel } from './FilterPanel';

// Placeholder imports for tabs
import { OverviewTab } from './tabs/OverviewTab';
import { MonthlyTrendTab } from './tabs/MonthlyTrendTab';
import { DeptStatusTab } from './tabs/DeptStatusTab';
import { DeptDrilldownTab } from './tabs/DeptDrilldownTab';
import { RemarkAnalysisTab } from './tabs/RemarkAnalysisTab';
import { DeptSummaryTableTab } from './tabs/DeptSummaryTableTab';
import { RawDataTab } from './tabs/RawDataTab';

interface DashboardProps {
  rawData: RawDataRow[];
  fileName: string;
  onReset: () => void;
}

const TABS = [
  { id: 'overview', label: '종합 요약' },
  { id: 'monthly', label: '월별 트렌드' },
  { id: 'dept-status', label: '부서별 현황' },
  { id: 'dept-drilldown', label: '부서 상세' },
  { id: 'remark', label: '비고 분석' },
  { id: 'summary-table', label: '부서 요약표' },
  { id: 'raw-data', label: '데이터 조회' },
];

export function Dashboard({ rawData, fileName, onReset }: DashboardProps) {
  const {
    uniqueMonths,
    uniqueDepartments,
    uniqueRemarks,
    filters,
    setFilters,
    filteredData,
    aggregatedStats
  } = useDashboardData(rawData);

  const [activeTab, setActiveTab] = useState(TABS[0].id);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Header fileName={fileName} onReset={onReset} />
      
      <div className="px-6 py-2 bg-white border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="flex items-center text-xs text-slate-500">
            <span className="font-semibold mr-2">파일:</span> 
            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full border border-green-200 text-[10px]">✅ {fileName} (로드 완료, 총 {rawData.length}건)</span>
          </div>
        </div>
      </div>

      <FilterPanel 
        filters={filters}
        setFilters={setFilters}
        uniqueMonths={uniqueMonths}
        uniqueDepartments={uniqueDepartments}
        uniqueRemarks={uniqueRemarks}
        totalRecords={aggregatedStats.totalRecords}
      />

      <nav className="flex px-6 pt-3 bg-white border-b border-slate-200 overflow-x-auto print:hidden">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 text-sm whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'font-bold border-b-2 border-[#1e3a5f] text-[#1e3a5f]'
                : 'font-medium text-slate-500 hover:text-slate-700 border-b-2 border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="flex-1 p-6 overflow-x-hidden flex flex-col space-y-6">
        {filteredData.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
            <div className="text-4xl mb-4">📭</div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">조건에 맞는 데이터가 없습니다</h3>
            <p className="text-slate-500 font-medium">필터 조건을 변경해보세요.</p>
          </div>
        ) : (
          <div className="animate-in fade-in duration-300">
            {activeTab === 'overview' && <OverviewTab data={filteredData} stats={aggregatedStats} />}
            {activeTab === 'monthly' && <MonthlyTrendTab data={filteredData} />}
            {activeTab === 'dept-status' && <DeptStatusTab data={filteredData} />}
            {activeTab === 'dept-drilldown' && <DeptDrilldownTab data={filteredData} />}
            {activeTab === 'remark' && <RemarkAnalysisTab data={filteredData} />}
            {activeTab === 'summary-table' && <DeptSummaryTableTab data={filteredData} />}
            {activeTab === 'raw-data' && <RawDataTab data={filteredData} />}
          </div>
        )}
      </main>
    </div>
  );
}
