import { useState, useRef, useEffect } from 'react';
import { Settings, AlertCircle, Database, RefreshCw, X } from 'lucide-react';
import { useOrders, useErrorSimulation, useResetMockData } from '../../hooks/useOrders';

export function DebugSandbox() {
  const [isOpen, setIsOpen] = useState(false);
  const { isFetching, refetch } = useOrders();
  const resetMutation = useResetMockData();
  const { isErrorSimulated, toggleErrorSimulation } = useErrorSimulation();
  const panelRef = useRef<HTMLDivElement>(null);

  // Close panel on clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="fixed bottom-6 right-6 z-40 group" ref={panelRef}>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 w-12 rounded-full bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer relative"
      >
        {isOpen ? <X className="w-5 h-5 animate-spin-once" /> : <Settings className="w-5 h-5 animate-spin-slow" />}
        {isErrorSimulated && (
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5 translate-x-1/3 -translate-y-1/3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-450 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500 border-2 border-white"></span>
          </span>
        )}
      </button>

      {/* Floating tooltip */}
      {!isOpen && (
        <span className="absolute bottom-full mb-3 right-0 scale-75 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-150 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap pointer-events-none z-50">
          Developer Sandbox
        </span>
      )}

      {/* Debug Menu Panel */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xl space-y-3.5 animate-slide-up text-xs">
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Developer Sandbox</span>
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-450 mt-0.5">
              Assisgnment debugging utilities
            </p>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
            {/* 1. Error Simulation Toggle */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-slate-600 dark:text-slate-400">Simulate API Error</span>
              <button
                onClick={() => {
                  const wasSimulating = isErrorSimulated;
                  toggleErrorSimulation();
                  if (!wasSimulating) {
                    refetch();
                  }
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold border transition-all flex items-center gap-1 cursor-pointer ${
                  isErrorSimulated
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-250 dark:border-slate-750 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                {isErrorSimulated ? 'Sim active' : 'Sim off'}
              </button>
            </div>

            {/* 2. Reset Mock Storage */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-slate-600 dark:text-slate-400">Reset Seed Data</span>
              <button
                onClick={() => {
                  resetMutation.mutate();
                }}
                disabled={resetMutation.isPending}
                className="px-3 py-1.5 rounded-lg font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-250 dark:border-slate-750 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {resetMutation.isPending ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Database className="w-3.5 h-3.5" />
                )}
                {resetMutation.isPending ? 'Resetting...' : 'Reset'}
              </button>
            </div>

            {/* 3. Sync Data Manual Refetch */}
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-slate-600 dark:text-slate-400">Manual Sync</span>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-3 py-1.5 rounded-lg font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                {isFetching ? 'Syncing...' : 'Sync'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
