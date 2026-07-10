import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, X, Check } from 'lucide-react';
import { CURRENCIES } from './currencies';

interface CurrencySheetProps {
  isOpen: boolean;
  onClose: () => void;
  currency: typeof CURRENCIES[0];
  setCurrency: (c: typeof CURRENCIES[0]) => void;
}

export default function CurrencySheet({ isOpen, onClose, currency, setCurrency }: CurrencySheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-0 z-[100] bg-bg-primary flex flex-col"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between p-4 border-b border-border-color">
            <button onClick={onClose} className="text-text-secondary/70 hover:text-white transition">
              <ChevronLeft size={28} />
            </button>
            <h1 className="text-[17px] font-bold text-white absolute left-1/2 -translate-x-1/2">Currency</h1>
            <button onClick={onClose} className="text-text-secondary/70 hover:text-white transition">
              <X size={28} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 custom-scrollbar">
            {CURRENCIES.map((c: any) => (
              <button
                key={c.code}
                onClick={() => {
                  setCurrency(c);
                  onClose(); 
                }}
                className={`w-full flex items-center justify-between p-5 rounded-2xl transition-all duration-300 active:scale-[0.98] group relative overflow-hidden ${
                  currency.code === c.code 
                    ? 'bg-emerald-500/10 border border-emerald-500/20' 
                    : 'bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:border-white/10'
                }`}
              >
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform duration-500">
                    {c.flag}
                  </div>
                  <div className="flex flex-col items-start">
                    <span className={`text-[16px] font-bold transition-colors ${
                      currency.code === c.code ? 'text-white' : 'text-text-secondary/80 group-hover:text-white'
                    }`}>
                      {c.name}
                    </span>
                    <span className="text-[11px] font-black text-text-secondary/40 uppercase tracking-widest">
                      {c.code}
                    </span>
                  </div>
                </div>
                
                {currency.code === c.code ? (
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                    <Check size={14} className="text-black" strokeWidth={4} />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-white/10 group-hover:border-white/20 transition-colors" />
                )}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
