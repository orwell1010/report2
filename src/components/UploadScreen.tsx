import React, { useState, useRef } from 'react';
import { UploadCloud, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { parseFile } from '../utils/parser';
import { RawDataRow } from '../types';

interface UploadScreenProps {
  onDataLoaded: (data: RawDataRow[], fileName: string) => void;
}

export function UploadScreen({ onDataLoaded }: UploadScreenProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'csv' && ext !== 'xlsx' && ext !== 'xls') {
      setError('지원하지 않는 형식입니다. .xlsx 또는 .csv 파일을 업로드해주세요.');
      return;
    }

    setIsLoading(true);
    try {
      const parsedData = await parseFile(file);
      onDataLoaded(parsedData, file.name);
    } catch (err: any) {
      setError(err.message || '파일 처리 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] p-6 bg-slate-50">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight mb-2">부서별 월간실적 분석 대시보드</h1>
        <p className="text-slate-500 font-medium">실적 집계 데이터(Excel/CSV)를 업로드하여 즉시 시각화하세요.</p>
      </div>

      <div
        className={cn(
          "w-full max-w-2xl p-12 border-2 border-dashed rounded-xl bg-white shadow-sm transition-all duration-200 flex flex-col items-center justify-center cursor-pointer",
          isDragging ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50",
          isLoading && "opacity-50 pointer-events-none"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".csv, .xlsx, .xls"
          onChange={handleFileChange}
        />
        
        {isLoading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="text-lg font-medium text-slate-700">파일 로딩 중...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="text-6xl mb-4">
              📂
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              파일을 드래그하거나 클릭하여 업로드
            </h3>
            <p className="text-sm text-slate-500 mb-6 font-medium">
              지원 형식: .xlsx, .csv (부서별 월간실적 집계 데이터)
            </p>
            <button
              className="px-6 py-2.5 bg-[#1e3a5f] text-white font-medium rounded-lg hover:bg-[#2a4d7a] transition-colors shadow-sm"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              파일 선택
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-lg w-full max-w-2xl">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}
    </div>
  );
}
