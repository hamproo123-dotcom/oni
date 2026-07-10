import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn, triggerHaptic } from './utils';

interface TimeFrameSheetProps {
  isOpen: boolean;
  onClose: () => void;
  currentTimeFrame: string;
  onTimeFrameChange: (tf: string) => void;
}

export default function TimeFrameSheet({
  isOpen,
  onClose,
  currentTimeFrame,
  onTimeFrameChange,
}: TimeFrameSheetProps) {

  const timeframes = ['5s', '10s', '15s', '30s', '1m', '2m', '5m', '10m', '15m'];

  const formatLabel = (tf: string) => {
    if (tf.endsWith('s')) {
      return tf.replace('s', ' sec');
    }
    if (tf.endsWith('m')) {
      return tf.replace('m', ' min');
    }
    return tf;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop (No backdrop-blur to prevent lagging on mobile screens) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: "linear" }}
            className="fixed inset-0 bg-black/60 z-50"
            onClick={onClose}
            id="timeframe_backdrop"
          />

          {/* Bottom Sheet Modal with custom snappy bezier transition */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#16181e] border-t border-[#2b3139]/60 rounded-t-[28px] pb-8 pt-4 px-4 shadow-2xl flex flex-col max-h-[85vh] select-none"
            id="timeframe_modal"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pb-3">
              <div className="w-10 h-1 bg-[#2b3139] rounded-full" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-2">
              <h2 className="text-[20px] font-bold text-white tracking-wide font-sans">Timeframe</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#1f2229] hover:bg-[#2b303c] flex items-center justify-center text-gray-400 hover:text-white transition-all active:scale-95"
                id="timeframe_close_button"
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>

            {/* Divider */}
            <div className="h-[1px] bg-[#2b3139]/40 w-full mb-5" />

            {/* Horizontal Scroll Layout of options (exactly like the screenshot) */}
            <div 
              className="flex overflow-x-auto gap-3.5 mb-4 py-1.5 px-1 flex-nowrap [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {timeframes.map((tf) => {
                const isActive = currentTimeFrame === tf;
                return (
                  <button
                    key={tf}
                    onClick={() => {
                      triggerHaptic('light');
                      onTimeFrameChange(tf);
                      onClose();
                    }}
                    className={cn(
                      "flex items-center justify-center py-3.5 px-6 rounded-2xl border text-[16px] font-bold tracking-wide font-sans shrink-0 min-w-[95px] transition-all active:scale-95 duration-120 shadow-sm",
                      isActive
                        ? "bg-[#2d313c] border-[#2d313c] text-white"
                        : "bg-[#1b1e25] border-[#2b3139]/60 text-gray-400 hover:text-gray-200 hover:bg-[#1f2229]"
                    )}
                  >
                    {formatLabel(tf)}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
