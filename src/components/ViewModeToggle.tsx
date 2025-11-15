import React from 'react';
import { ViewMode } from '../../types';
import { ChatBubbleIcon, MicrophoneIcon } from './icons';

interface ViewModeToggleProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

const ViewModeToggle: React.FC<ViewModeToggleProps> = ({ viewMode, setViewMode }) => {
  const getButtonClass = (mode: ViewMode) => {
    return `p-2 rounded-full transition-colors duration-300 ${
      viewMode === mode ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
    }`;
  };

  return (
    <div className="flex items-center space-x-1 bg-gray-900/50 rounded-full p-1">
      <button onClick={() => setViewMode('chat')} className={getButtonClass('chat')} aria-label="Switch to Chat View">
        <ChatBubbleIcon className="w-5 h-5" />
      </button>
      <button onClick={() => setViewMode('voice')} className={getButtonClass('voice')} aria-label="Switch to Voice View">
        <MicrophoneIcon className="w-5 h-5 stroke-current" />
      </button>
    </div>
  );
};

export default ViewModeToggle;
