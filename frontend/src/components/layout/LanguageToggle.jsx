import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Globe } from 'lucide-react';

const LanguageToggle = ({ className = '', compact = false }) => {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-sm select-none ${className}`}
      title="Switch Language / भाषा बदलें"
    >
      <Globe className="w-3.5 h-3.5 text-teal-600" />
      {compact ? (
        <span>{language === 'en' ? 'EN' : 'हि'}</span>
      ) : (
        <span>{language === 'en' ? 'English (EN)' : 'हिंदी (HI)'}</span>
      )}
    </button>
  );
};

export default LanguageToggle;
