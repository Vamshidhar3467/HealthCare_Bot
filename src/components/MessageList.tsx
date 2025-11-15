import React, { useEffect, useRef } from 'react';
import { Message, Sender } from '../../types';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  voice: string;
  autoPlayMessageId: string | null;
  setAutoPlayMessageId: (id: string | null) => void;
  viewMode: 'chat' | 'voice';
}

// Audio playback is now handled by individual MessageBubble components

const MessageList: React.FC<MessageListProps> = ({ messages, isLoading, voice, autoPlayMessageId, setAutoPlayMessageId, viewMode }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Auto-play functionality is now handled by individual MessageBubble components
  // Each MessageBubble manages its own audio playback using useAudioPlayer hook

  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <MessageBubble 
            key={message.id} 
            message={message} 
            voice={voice}
            autoPlayMessageId={autoPlayMessageId}
            setAutoPlayMessageId={setAutoPlayMessageId}
            viewMode={viewMode}
        />
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
