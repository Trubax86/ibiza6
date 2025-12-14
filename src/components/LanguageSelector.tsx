import { useState } from 'react';
import { X, Check, Globe } from 'lucide-react';
import { useLanguage } from '../i18n';
import { languages, Language } from '../i18n/translations';

interface LanguageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LanguageSelector({ isOpen, onClose }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(language);

  if (!isOpen) return null;

  const handleSave = () => {
    setLanguage(selectedLanguage);
    onClose();
  };

  const handleCancel = () => {
    setSelectedLanguage(language);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">{t.common.selectLanguage}</h2>
          </div>
          <button
            onClick={handleCancel}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Language Cards */}
        <div className="p-6 space-y-3">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLanguage(lang.code)}
              className={`w-full p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 ${
                selectedLanguage === lang.code
                  ? 'border-orange-500 bg-orange-50 shadow-md'
                  : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
              }`}
            >
              {/* Flag */}
              <div className="text-4xl">{lang.flag}</div>
              
              {/* Language Info */}
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900">{lang.nativeName}</div>
                <div className="text-sm text-gray-500">{lang.name}</div>
              </div>

              {/* Check Icon */}
              {selectedLanguage === lang.code && (
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Footer Buttons */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={handleCancel}
            className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
          >
            {t.common.cancel}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/30"
          >
            {t.common.save}
          </button>
        </div>
      </div>
    </div>
  );
}

// Compact version for inline use
export function LanguageButton({ onClick }: { onClick: () => void }) {
  const { language } = useLanguage();
  const currentLang = languages.find(l => l.code === language);

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
    >
      <span className="text-xl">{currentLang?.flag}</span>
      <span className="font-medium text-gray-700">{currentLang?.nativeName}</span>
      <Globe className="w-4 h-4 text-gray-500" />
    </button>
  );
}

// Settings row version
export function LanguageSettingsRow({ onClick }: { onClick: () => void }) {
  const { language, t } = useLanguage();
  const currentLang = languages.find(l => l.code === language);

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
          <Globe className="w-5 h-5 text-orange-600" />
        </div>
        <div className="text-left">
          <div className="font-medium text-gray-900">{t.settings.language}</div>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <span>{currentLang?.flag}</span>
            <span>{currentLang?.nativeName}</span>
          </div>
        </div>
      </div>
      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}
