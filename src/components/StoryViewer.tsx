import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Story } from '../types';

interface StoryViewerProps {
  stories: Story[];
  initialIndex: number;
  onClose: () => void;
}

export const StoryViewer: React.FC<StoryViewerProps> = ({ stories, initialIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentIndex < stories.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        onClose();
      }
    }, 5000); // 5 seconds per story
    return () => clearTimeout(timer);
  }, [currentIndex, stories.length, onClose]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center"
    >
      <button 
        onClick={onClose} 
        className="absolute top-12 right-6 text-white z-[110] p-2 bg-black/20 hover:bg-black/40 rounded-full backdrop-blur-md transition-all active:scale-95"
      >
        <X size={28} />
      </button>
      
      {/* Progress bar */}
      <div className="absolute top-12 left-6 right-16 flex gap-1.5 z-[110]">
        {stories.map((_, idx) => (
          <div key={idx} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
             {idx === currentIndex ? (
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: '100%' }} 
                  transition={{ duration: 5, ease: 'linear' }} 
                  className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                />
             ) : idx < currentIndex ? (
                <div className="h-full w-full bg-white/60" />
             ) : null}
          </div>
        ))}
      </div>

      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        <motion.img 
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          src={stories[currentIndex].imageUrl} 
          className="w-full h-full object-cover" 
        />
        
        {/* Click zones for navigation */}
        <div className="absolute inset-0 flex">
            <div 
                className="w-1/3 h-full cursor-pointer" 
                onClick={(e) => {
                    e.stopPropagation();
                    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
                }}
            />
            <div 
                className="w-2/3 h-full cursor-pointer" 
                onClick={(e) => {
                    e.stopPropagation();
                    if (currentIndex < stories.length - 1) {
                        setCurrentIndex(currentIndex + 1);
                    } else {
                        onClose();
                    }
                }}
            />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-8 pt-28 bg-gradient-to-t from-black via-black/80 to-transparent">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white font-black text-3xl tracking-tight leading-tight mb-3 drop-shadow-2xl"
          >
            {stories[currentIndex].title}
          </motion.h2>
          
          {stories[currentIndex].message && (
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-white/90 text-sm font-medium leading-relaxed max-w-[95%] drop-shadow-lg"
            >
              {stories[currentIndex].message}
            </motion.p>
          )}

          {stories[currentIndex].link && (
             <motion.button
                whileTap={{ scale: 0.92 }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-8 bg-white hover:bg-gray-100 text-black px-10 py-4 rounded-[20px] font-black text-sm transition-all shadow-2xl shadow-white/10 flex items-center justify-center gap-2 active:scale-95 uppercase tracking-widest"
                onClick={() => window.open(stories[currentIndex].link, '_blank')}
             >
                Learn More
             </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
