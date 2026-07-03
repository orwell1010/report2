import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { RawDataRow } from '../types';

export const parseFile = async (file: File): Promise<RawDataRow[]> => {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'csv') {
    return parseCSV(file);
  } else if (extension === 'xlsx' || extension === 'xls') {
    return parseExcel(file);
  } else {
    throw new Error('지원하지 않는 파일 형식입니다.');
  }
};

const parseCSV = (file: File): Promise<RawDataRow[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const parsedData = processRawData(results.data as any[]);
          resolve(parsedData);
        } catch (err) {
          reject(err);
        }
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

const parseExcel = async (file: File): Promise<RawDataRow[]> => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  
  return processRawData(jsonData);
};

const processRawData = (data: any[]): RawDataRow[] => {
  return data.map((row, index) => {
    // Header Normalization
    const getField = (keys: string[]) => {
      const foundKey = Object.keys(row).find(k => keys.includes(k.trim().toLowerCase()));
      return foundKey ? row[foundKey] : undefined;
    };

    const rawDate = getField(['date', 'month', '날짜', '월']);
    const rawDept = getField(['dept', 'department', '부서', '부서명']);
    const rawActual = getField(['actual', 'result', '실적', '실적수치']);
    const rawTarget = getField(['target', 'goal', '목표', '목표수치']);
    const rawRemark = getField(['remark', 'note', 'status', '비고', '상태', '평가']);

    // Process Date
    let dateStr = '알수없음';
    let monthLabel = '알수없음';
    if (rawDate) {
      const dateObj = new Date(rawDate);
      if (!isNaN(dateObj.getTime())) {
        const yyyy = dateObj.getFullYear();
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dd = String(dateObj.getDate()).padStart(2, '0');
        dateStr = `${yyyy}-${mm}-${dd}`;
        monthLabel = `${yyyy}-${mm}`;
      } else if (typeof rawDate === 'string') {
        dateStr = rawDate.trim();
        // Try to extract YYYY-MM
        const match = dateStr.match(/^(\d{4})[-./](\d{1,2})/);
        if (match) {
          monthLabel = `${match[1]}-${match[2].padStart(2, '0')}`;
        }
      }
    }

    const department = rawDept ? String(rawDept).trim() : '미상';
    const actual = typeof rawActual === 'number' ? rawActual : parseInt(String(rawActual).replace(/,/g, ''), 10) || 0;
    const target = typeof rawTarget === 'number' ? rawTarget : parseInt(String(rawTarget).replace(/,/g, ''), 10) || 0;
    const remark = rawRemark ? String(rawRemark).trim() : '미상';

    let achievementRate: number | 'N/A' = 'N/A';
    if (target !== 0) {
      achievementRate = Math.round((actual / target) * 1000) / 10;
    }
    
    const difference = actual - target;

    return {
      id: `row-${index}-${Date.now()}`,
      dateStr,
      monthLabel,
      department,
      actual,
      target,
      achievementRate,
      difference,
      remark,
    };
  });
};
