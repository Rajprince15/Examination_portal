import React from 'react';
import { AlertCircle } from 'lucide-react';

export const MockDataIndicator = () => {
  const useMock = process.env.REACT_APP_USE_MOCK_DATA === 'true';
  
  if (!useMock) return null;
  
  return (
    <div 
      className="fixed bottom-4 right-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-pulse"
      data-testid="mock-data-indicator"
    >
      <AlertCircle className="h-5 w-5" />
      <span className="font-medium text-sm">Using Mock Data</span>
    </div>
  );
};
