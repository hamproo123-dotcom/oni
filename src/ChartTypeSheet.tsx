import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn, triggerHaptic } from './utils';

interface ChartTypeSheetProps {
  isOpen: boolean;
  onClose: () => void;
  currentChartType: string;
  onChartTypeChange: (type: string) => void;
}

export default function ChartTypeSheet({
  isOpen,
  onClose,
  currentChartType,
  onChartTypeChange,
}: ChartTypeSheetProps) {

  const chartTypes = [
    {
      id: 'Area',
      label: 'Mountain',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
          <path d="M3 17 L8 11 L13 15 L21 6 V17 Z" fill="currentColor" fillOpacity="0.1" />
          <path d="M3 17 L8 11 L13 15 L21 6" stroke="currentColor" />
        </svg>
      )
    },
    {
      id: 'Line',
      label: 'Lines',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
          <path d="M3 17 L9 10 L15 15 L21 7" stroke="currentColor" />
          <circle cx="3" cy="17" r="1.5" fill="currentColor" />
          <circle cx="9" cy="10" r="1.5" fill="currentColor" />
          <circle cx="15" cy="15" r="1.5" fill="currentColor" />
          <circle cx="21" cy="7" r="1.5" fill="currentColor" />
        </svg>
      )
    },
    {
      id: 'Candlestick',
      label: 'Candles',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
          <path d="M7 3v18" />
          <rect x="5" y="7" width="4" height="9" rx="1" fill="currentColor" />
          <path d="M17 3v18" />
          <rect x="15" y="5" width="4" height="12" rx="1" fill="none" stroke="currentColor" />
        </svg>
      )
    },
    {
      id: 'Bar',
      label: 'Bars',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
          <path d="M6 4v16" />
          <path d="M4 10h2" />
          <path d="M6 14h2" />
          <path d="M12 2v20" />
          <path d="M10 8h2" />
          <path d="M12 14h2" />
          <path d="M18 5v14" />
          <path d="M16 12h2" />
          <path d="M18 8h2" />
        </svg>
      )
    },
    {
      id: 'Heikin Ashi',
      label: 'Heikin Ashi',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
          <path d="M8 4v16" />
          <rect x="6" y="8" width="4" height="8" rx="1" fill="currentColor" />
          <path d="M16 4v16" />
          <rect x="14" y="6" width="4" height="10" rx="1" fill="currentColor" />
        </svg>
      )
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop (No backdrop blur to prevent mobile lag) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: "linear" }}
            className="fixed inset-0 bg-black/60 z-50"
            onClick={onClose}
            id="chart_type_backdrop"
          />

          {/* Bottom Sheet Modal with snappy bezier transition */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#16181e] border-t border-[#2b3139]/60 rounded-t-[28px] pb-8 pt-4 px-4 shadow-2xl flex flex-col max-h-[85vh] select-none"
            id="chart_type_modal"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pb-3">
              <div className="w-10 h-1 bg-[#2b3139] rounded-full" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-2">
              <h2 className="text-[20px] font-bold text-white tracking-wide font-sans">Chart type</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#1f2229] hover:bg-[#2b303c] flex items-center justify-center text-gray-400 hover:text-white transition-all active:scale-95"
                id="chart_type_close_button"
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>

            {/* Divider */}
            <div className="h-[1px] bg-[#2b3139]/40 w-full mb-5" />

            {/* Grid Layout of options */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {chartTypes.slice(0, 4).map((type) => {
                const isActive = currentChartType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => {
                      triggerHaptic('light');
                      onChartTypeChange(type.id);
                      onClose();
                    }}
                    className={cn(
                      "flex items-center justify-center gap-3 py-3 px-4 rounded-xl border text-[15px] font-semibold transition-all active:scale-95 duration-150 shadow-sm",
                      isActive
                        ? "bg-[#2c303d] border-[#2c303d] text-white"
                        : "bg-[#1b1e25] border-[#2b3139]/60 text-gray-400 hover:text-gray-200 hover:bg-[#1f2229]"
                    )}
                  >
                    <span className={cn("transition-colors", isActive ? "text-white" : "text-gray-400")}>
                      {type.icon}
                    </span>
                    <span>{type.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Full-width Heikin Ashi option at the bottom */}
            {chartTypes.slice(4).map((type) => {
              const isActive = currentChartType === type.id;
              return (
                <button
                  key={type.id}
                  onClick={() => {
                    triggerHaptic('light');
                    onChartTypeChange(type.id);
                    onClose();
                  }}
                  className={cn(
                    "w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border text-[15px] font-semibold transition-all active:scale-95 duration-150 shadow-sm",
                    isActive
                      ? "bg-[#2c303d] border-[#2c303d] text-white"
                      : "bg-[#1b1e25] border-[#2b3139]/60 text-gray-400 hover:text-gray-200 hover:bg-[#1f2229]"
                  )}
                >
                  <span className={cn("transition-colors", isActive ? "text-white" : "text-gray-400")}>
                    {type.icon}
                  </span>
                  <span>{type.label}</span>
                </button>
              );
            })}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
