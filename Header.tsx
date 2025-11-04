
import React from 'react';
import { formatUpdateTime } from '../utils/dateUtils';
import { RefreshCw } from './Icons';

interface HeaderProps {
  weekInfo: {
    weekNumber: number;
    year: number;
    startDate: string;
    endDate: string;
  };
  lastUpdated: Date | null;
  onForceRefresh: () => void;
  isPolling?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ weekInfo, lastUpdated, onForceRefresh, isPolling = false }) => {
  return (
    <header className="mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Jídelna SUDOP</h1>
          <p className="text-lg text-gray-600">
            Menu {weekInfo.startDate}–{weekInfo.endDate} (týden {weekInfo.weekNumber}/{weekInfo.year})
          </p>
        </div>
        <div className="text-right w-full sm:w-auto">
           <button
            onClick={onForceRefresh}
            className="mb-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            aria-label="Vynutit obnovu"
            disabled={isPolling}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isPolling ? 'animate-spin' : ''}`} />
            {isPolling ? 'Hledám nové menu...' : 'Vynutit obnovu'}
          </button>
          <p className="text-xs text-gray-400">
            Naposledy aktualizováno: {formatUpdateTime(lastUpdated)}
          </p>
        </div>
      </div>
    </header>
  );
};
