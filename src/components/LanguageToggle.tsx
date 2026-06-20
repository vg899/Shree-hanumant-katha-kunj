import React from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'motion/react';

export function LanguageToggle() {
  const { language, setLanguage } = useStore();

  return (
    <div className="flex items-center bg-saffron-700/50 p-0.5 rounded-full border border-saffron-400/20 shadow-inner">
      <button
        onClick={() => setLanguage('en')}
        className={`relative px-3 py-1 text-xs font-medium rounded-full transition-colors duration-200 cursor-pointer ${
          language === 'en' ? 'text-saffron-900 font-semibold' : 'text-saffron-100 hover:text-white'
        }`}
      >
        {language === 'en' && (
          <motion.span
            layoutId="active-lang"
            className="absolute inset-0 bg-white rounded-full -z-10"
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        )}
        EN
      </button>
      <button
        onClick={() => setLanguage('hi')}
        className={`relative px-3 py-1 text-xs font-medium rounded-full transition-colors duration-200 cursor-pointer ${
          language === 'hi' ? 'text-saffron-900 font-semibold' : 'text-saffron-100 hover:text-white'
        }`}
      >
        {language === 'hi' && (
          <motion.span
            layoutId="active-lang"
            className="absolute inset-0 bg-white rounded-full -z-10"
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        )}
        हिंदी
      </button>
    </div>
  );
}
