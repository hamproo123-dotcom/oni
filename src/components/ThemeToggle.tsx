import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = async () => {
    // Basic toggle between Dark and Light for simplicity as requested,
    // though the context supports others.
    const newTheme = theme === 'Dark' ? 'Light' : 'Dark';
    setTheme(newTheme);

    if (auth.currentUser) {
      try {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userDocRef, { theme: newTheme });
      } catch (e) {
        console.error("Failed to persist theme", e);
      }
    }
  };

  return (
    <button 
      onClick={toggleTheme} 
      className="p-2 rounded-lg bg-[#20262d] text-white hover:bg-[#2c3540] transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'Dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
};
