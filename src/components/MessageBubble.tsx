import React, { useEffect, useCallback } from 'react';
import { Message, Sender, MessageType, FileInfo } from '../../types';
import { DoubleCheckIcon, DocIcon, PdfIcon } from './icons';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';

const FilePreview: React.FC<{ fileInfo: FileInfo }> = ({ fileInfo }) => {
  const isImage = fileInfo.file.type.startsWith('image/');
  const isPdf = fileInfo.file.type === 'application/pdf';
  const isDoc = fileInfo.file.type.startsWith('application/msword') || fileInfo.file.type.startsWith('application/vnd.openxmlformats-officedocument');

  return (
    <div className="mt-2">
      {isImage ? (
        <img src={fileInfo.url} alt={fileInfo.name} className="rounded-lg max-w-xs max-h-48 object-cover border border-gray-200 dark:border-gray-600" />
      ) : (
        <div className="p-3 bg-gray-200/50 dark:bg-gray-700/50 rounded-lg flex items-center space-x-3">
          {isPdf && <PdfIcon className="w-8 h-8 text-red-500" />}
          {isDoc && <DocIcon className="w-8 h-8 text-blue-500" />}
          {!isImage && !isPdf && !isDoc && <DocIcon className="w-8 h-8 text-gray-500" />}
          <p className="font-medium text-sm text-gray-800 dark:text-gray-200 truncate">{fileInfo.name}</p>
        </div>
      )}
    </div>
  );
};

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, voice, autoPlayMessageId, setAutoPlayMessageId, viewMode }) => {
  const isUser = message.sender === Sender.User;
  const isBot = message.sender === Sender.Bot;

  const bubbleClasses = isUser
    ? 'bg-emerald-200 dark:bg-emerald-800/60 self-end text-right'
    : 'bg-white dark:bg-[#202c33] self-start text-left';
  
  const mainTextClasses = 'text-gray-800 dark:text-gray-50 whitespace-pre-wrap';

  // Use the useAudioPlayer hook for Web Speech API
  const { isPlaying, play, pause, stop } = useAudioPlayer(message.text || '', voice);



  // Auto-play when autoPlayMessageId matches this message
  const handleAutoPlay = useCallback(() => {
    if (autoPlayMessageId === message.id && isBot && message.text && !isPlaying) {
      play();
      setAutoPlayMessageId(null); // Reset after starting playback
    }
  }, [autoPlayMessageId, message.id, message.text, isBot, isPlaying, play, setAutoPlayMessageId]);

  useEffect(() => {
    handleAutoPlay();
  }, [autoPlayMessageId, message.id, isBot]);

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
      <div className={`max-w-md md:max-w-lg lg:max-w-xl rounded-xl px-4 py-2 shadow-md ${bubbleClasses}`}>
        <div className={mainTextClasses}>
          {message.text}
          {message.type === MessageType.File && message.fileInfo && <FilePreview fileInfo={message.fileInfo} />}
        </div>



        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-center mt-1`}>
          <span className="text-xs text-gray-500 dark:text-gray-400/80 mr-2">
            {message.timestamp}
          </span>
          {isUser && <DoubleCheckIcon className={`w-4 h-4 ${message.read ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500'}`} />}
        </div>
      </div>
    </div>
  );
};

interface MessageBubbleProps {
  message: Message;
  voice: string;
  autoPlayMessageId: string | null;
  setAutoPlayMessageId: (id: string | null) => void;
  viewMode: 'chat' | 'voice';
}

export default MessageBubble;
