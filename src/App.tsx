/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RawDataRow } from './types';
import { UploadScreen } from './components/UploadScreen';
import { Dashboard } from './components/Dashboard';

export default function App() {
  const [rawData, setRawData] = useState<RawDataRow[] | null>(null);
  const [fileName, setFileName] = useState<string>('');

  const handleDataLoaded = (data: RawDataRow[], name: string) => {
    setRawData(data);
    setFileName(name);
  };

  const handleReset = () => {
    setRawData(null);
    setFileName('');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {!rawData ? (
        <UploadScreen onDataLoaded={handleDataLoaded} />
      ) : (
        <Dashboard rawData={rawData} fileName={fileName} onReset={handleReset} />
      )}
    </div>
  );
}

