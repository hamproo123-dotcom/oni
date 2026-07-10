import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, X, Volume2, Palette, Check, ChevronDown, Image as ImageIcon } from 'lucide-react';
import { useTranslation } from './i18n';
import { useTheme } from './ThemeContext';

interface AppearanceSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onThemeChange?: (theme: string) => void;
  onBackgroundChange?: (url: string | null) => void;
}

export default function AppearanceSheet({ isOpen, onClose, onThemeChange, onBackgroundChange }: AppearanceSheetProps) {
  const { t } = useTranslation();
  const { theme, setTheme, chartBackground, setChartBackground } = useTheme();
  // Note: Assuming timeframe state is managed via localStorage/global state; 
  // for now using local state as per example style, but this needs proper integration in App.tsx
  const [activeDropdown, setActiveDropdown] = useState<'sound' | 'theme' | null>(null);
  const [soundPack, setSoundPack] = useState('Default Pack');

  const soundPacks = ['Default Pack', 'Soft Pack', 'Action Pack'];
  const themes = ['Dark', 'Light', 'Classic', 'Purple Haze', 'Inspire', 'Onyx'];

  const backgroundImages = [
    { id: 'none', url: null, label: 'None' },
    { id: 'mountains', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1000', label: 'Mountains' },
    { id: 'city', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&q=80&w=1000', label: 'City' },
    { id: 'car', url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1000', label: 'Car' },
    { id: 'ocean', url: 'https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?auto=format&fit=crop&q=80&w=1000', label: 'Ocean' },
    { id: 'abstract', url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=1000', label: 'Abstract' },
    { id: 'forest', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=1000', label: 'Forest' },
    { id: 'space', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1000', label: 'Space' },
  ];

  const toggleDropdown = (dropdown: 'sound' | 'theme') => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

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
            <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition">
              <ChevronLeft size={28} />
            </button>
            <h1 className="text-[17px] font-bold text-text-primary absolute left-1/2 -translate-x-1/2">{t('settings.appearance')}</h1>
            <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition">
              <X size={28} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-8 space-y-4 no-scrollbar">
            {/* Sound Setting */}
            <div className="space-y-2">
              <div 
                onClick={() => toggleDropdown('sound')}
                className={`bg-bg-secondary rounded-2xl p-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${activeDropdown === 'sound' ? 'ring-1 ring-[var(--color-border-color)]' : ''}`}
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="text-text-secondary shrink-0">
                    <Volume2 size={22} />
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-text-secondary text-[11px] font-bold uppercase tracking-widest leading-none mb-1">Sound</div>
                    <div className="text-text-primary text-[15px] font-medium leading-tight truncate">{soundPack}</div>
                  </div>
                </div>
                <div className={`text-text-secondary/30 transition-transform duration-300 ${activeDropdown === 'sound' ? 'rotate-180' : ''}`}>
                  <ChevronDown size={20} />
                </div>
              </div>
              
              <AnimatePresence>
                {activeDropdown === 'sound' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-bg-secondary border border-border-color rounded-2xl p-1.5 space-y-1">
                      {soundPacks.map((pack) => (
                        <button 
                          key={pack}
                          onClick={() => { setSoundPack(pack); setActiveDropdown(null); }}
                          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all ${soundPack === pack ? 'bg-[var(--color-text-primary)]/5 text-text-primary' : 'text-text-secondary hover:bg-[var(--color-text-primary)]/[0.02] hover:text-text-primary'}`}
                        >
                          <span className="text-[15px] font-medium">{pack}</span>
                          {soundPack === pack && <Check size={18} className="text-[var(--color-success)]" strokeWidth={3} />}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Color Theme Setting */}
            <div className="space-y-2">
              <div 
                onClick={() => toggleDropdown('theme')}
                className={`bg-bg-secondary rounded-2xl p-4 flex items-center justify-between cursor-pointer transition active:scale-[0.99] ${activeDropdown === 'theme' ? 'ring-1 ring-[var(--color-border-color)]' : ''}`}
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="text-text-secondary shrink-0">
                    <ImageIcon size={22} />
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-text-secondary text-[11px] font-bold uppercase tracking-widest leading-none mb-1">Color theme</div>
                    <div className="text-text-primary text-[15px] font-medium leading-tight truncate">{theme}</div>
                  </div>
                </div>
                <div className={`text-text-secondary/30 transition-transform duration-300 ${activeDropdown === 'theme' ? 'rotate-180' : ''}`}>
                  <ChevronDown size={20} />
                </div>
              </div>

              <AnimatePresence>
                {activeDropdown === 'theme' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-bg-secondary border border-border-color rounded-2xl p-1.5 space-y-1">
                      {themes.map((t) => (
                        <button 
                          key={t}
                          onClick={() => { 
                             if (onThemeChange) onThemeChange(t);
                             setTheme(t as any); 
                             setActiveDropdown(null); 
                          }}
                          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all ${theme === t ? 'bg-[var(--color-text-primary)]/5 text-text-primary' : 'text-text-secondary hover:bg-[var(--color-text-primary)]/[0.02] hover:text-text-primary'}`}
                        >
                          <span className="text-[15px] font-medium">{t}</span>
                          {theme === t && <Check size={18} className="text-[var(--color-success)]" strokeWidth={3} />}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Backgroud Image Section */}
            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-2 px-1">
                <ImageIcon size={18} className="text-text-secondary" />
                <h2 className="text-[14px] font-bold text-text-secondary uppercase tracking-widest">{t('settings.background_image')}</h2>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {backgroundImages.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => {
                      setChartBackground(bg.url);
                      if (onBackgroundChange) onBackgroundChange(bg.url);
                    }}
                    className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all active:scale-95 ${
                      chartBackground === bg.url 
                        ? 'border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20' 
                        : 'border-border-color'
                    }`}
                  >
                    {bg.url ? (
                      <img 
                        src={bg.url} 
                        alt={bg.label} 
                        className="w-full h-full object-cover"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-bg-secondary flex items-center justify-center text-text-secondary">
                        <motion.div
                          initial={false}
                          animate={{ opacity: chartBackground === null ? 1 : 0.5 }}
                        >
                          <X size={24} />
                        </motion.div>
                      </div>
                    )}
                    
                    {chartBackground === bg.url && (
                      <div className="absolute top-1 right-1 w-5 h-5 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-white shadow-lg">
                        <Check size={12} strokeWidth={4} />
                      </div>
                    )}
                    
                    <div className="absolute bottom-0 inset-x-0 bg-black/40 backdrop-blur-[2px] py-1 text-[10px] text-white font-medium">
                      {bg.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
