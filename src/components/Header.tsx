import React from 'react';
import { Info, Printer, Download, LogOut } from 'lucide-react';

interface HeaderProps {
  fileName: string;
  onReset: () => void;
}

export function Header({ fileName, onReset }: HeaderProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-[#1e3a5f] text-white shadow-md sticky top-0 z-50 print:hidden">
      <div className="flex items-center space-x-3">
        <span className="text-2xl">📊</span>
        <h1 className="text-lg font-bold tracking-tight">부서별 실적 대시보드</h1>
      </div>
      
      <div className="flex items-center space-x-2">
        <button className="px-3 py-1.5 text-xs bg-[#ffffff20] hover:bg-[#ffffff30] rounded border border-[#ffffff40] flex items-center transition-colors">
          <Info className="w-4 h-4 mr-1.5" />
          <span className="hidden sm:inline">데이터 정보</span>
        </button>
        <button 
          onClick={handlePrint}
          className="px-3 py-1.5 text-xs bg-[#ffffff20] hover:bg-[#ffffff30] rounded border border-[#ffffff40] flex items-center transition-colors"
        >
          <Printer className="w-4 h-4 mr-1.5" />
          <span className="hidden sm:inline">인쇄</span>
        </button>
        <button onClick={onReset} className="px-3 py-1.5 text-xs bg-[#3182ce] hover:bg-[#2c5282] rounded border border-blue-400 flex items-center font-semibold transition-colors">
          <LogOut className="w-4 h-4 mr-1.5" />
          <span className="hidden sm:inline">다른 파일 업로드</span>
        </button>
      </div>
    </header>
  );
}
