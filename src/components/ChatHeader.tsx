import React from 'react';
import { LanguageIcon, SpeakerIcon } from './icons';
import { languageToVoicesMap } from '../../services/aiService';
import { ViewMode } from '../../types';
import ViewModeToggle from './ViewModeToggle';

interface ChatHeaderProps {
    language: string;
    setLanguage: (lang: string) => void;
    availableLanguages: string[];
    voice: string;
    setVoice: (voice: string) => void;
    viewMode: ViewMode;
    setViewMode: (mode: ViewMode) => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ language, setLanguage, availableLanguages, voice, setVoice, viewMode, setViewMode }) => {
  const availableVoices = languageToVoicesMap[language as keyof typeof languageToVoicesMap] || [];
  
  return (
    <div className="flex items-center justify-between p-3 bg-[#1a2329] text-white border-b border-gray-700 z-10">
      <div className="flex items-center">
        <img
          className="w-11 h-11 rounded-full mr-4 border-2 border-gray-600"
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2j2s2z1Y6a-5z3v8bb3C-OQ2H-n-To-K5zA&s"
          alt="Bot Profile"
        />
        <div>
          <h2 className="text-lg font-semibold">AI Medical Assistant</h2>
          <p className="text-sm text-green-400">Ready to help</p>
        </div>
      </div>
      <div className="flex items-center space-x-4">
          <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
          <div className="flex items-center space-x-2">
              <div className="relative">
                  <LanguageIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="appearance-none bg-gray-700 border border-gray-600 rounded-full py-2 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    aria-label="Select language"
                  >
                    {availableLanguages.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
              </div>
              <div className="relative">
                  <SpeakerIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                  <select
                    value={voice}
                    onChange={(e) => setVoice(e.target.value)}
                    className="appearance-none bg-gray-700 border border-gray-600 rounded-full py-2 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    aria-label="Select voice"
                    disabled={availableVoices.length === 0}
                  >
                    {availableVoices.map(v => (
                      <option key={v.name} value={v.name}>{v.displayName}</option>
                    ))}
                  </select>
              </div>
          </div>
      </div>
    </div>
  );
};

export default ChatHeader;