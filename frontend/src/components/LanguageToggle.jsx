export const LanguageToggle = ({ language, onChange }) => (
  <div className="flex items-center bg-sage-100 rounded-lg p-0.5 gap-0.5">
    {['EN', 'SW'].map(lang => (
      <button
        key={lang}
        onClick={() => onChange(lang)}
        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
          language === lang
            ? 'bg-white text-sage-800 shadow-sm'
            : 'text-sage-500 hover:text-sage-700'
        }`}
      >
        {lang}
      </button>
    ))}
  </div>
)
