
import React, { useState, useRef, useEffect } from 'react';
import { useSpeechToText } from '../../hooks/useSpeechToText';
import { SendIcon, MicrophoneIcon, PaperclipIcon } from './icons';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onSendFile: (file: File) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, onSendFile, isLoading }) => {
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTranscriptFinalized = (transcript: string) => {
    onSendMessage(transcript);
  };

  const { 
    isRecording, 
    isTranscribing,
    toggleRecording,
    hasRecognitionSupport 
  } = useSpeechToText({
    onTranscriptFinalized: handleTranscriptFinalized,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSendMessage(text);
      setText('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onSendFile(e.target.files[0]);
    }
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };
  
  const getPlaceholderText = () => {
    if (isRecording) return 'Recording...';
    if (isTranscribing) return 'Transcribing...';
    return 'Type a message';
  }

  const isInputDisabled = isLoading || isRecording || isTranscribing;

  return (
    <div className="p-3 bg-gray-100 dark:bg-[#1a2329] flex items-center border-t border-gray-200 dark:border-gray-700">
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isInputDisabled}
        className="p-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-50"
        aria-label="Attach file"
      >
        <PaperclipIcon className="w-6 h-6" />
      </button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp, application/pdf, .doc, .docx, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      />
      <form onSubmit={handleSubmit} className="flex-1 mx-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={getPlaceholderText()}
          className="w-full py-3 px-4 rounded-full border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#2a3942] text-gray-800 dark:text-gray-200 transition"
          disabled={isInputDisabled}
        />
      </form>
      {text && !isRecording && !isTranscribing ? (
        <button
          onClick={handleSubmit}
          disabled={isLoading || !text.trim()}
          className="p-3 rounded-full bg-blue-600 text-white disabled:opacity-50 flex items-center justify-center transition-transform duration-200 ease-in-out hover:scale-110"
          aria-label="Send message"
        >
          <SendIcon className="w-6 h-6" />
        </button>
      ) : (
        <button
          onClick={toggleRecording}
          disabled={isLoading || !hasRecognitionSupport || isTranscribing}
          className={`p-3 rounded-full text-white disabled:opacity-50 flex items-center justify-center transition-colors ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-blue-600'}`}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        >
          <MicrophoneIcon className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};

export default ChatInput;
