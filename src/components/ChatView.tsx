"use client";

import React, { useEffect, useState } from "react";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import { Message, Sender } from "../../types";

interface ChatViewProps {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  voice: string;
  autoPlayMessageId: string | null;
  setAutoPlayMessageId: (id: string | null) => void;
  onSendMessage: (text: string) => void;
  onSendFile: (file: File) => void;
  viewMode: 'chat' | 'voice';
}

// Audio playback is now handled by individual MessageBubble components using useAudioPlayer hook

const ChatView: React.FC<ChatViewProps> = ({
  messages,
  isLoading,
  error,
  voice,
  autoPlayMessageId,
  setAutoPlayMessageId,
  onSendMessage,
  onSendFile,
  viewMode,
}) => {
  // Auto-play functionality is now handled by VoiceView and MessageBubble components



  return (
    <div className="flex flex-col h-full w-full bg-gray-900 overflow-hidden">

      <div className="flex-1 overflow-y-auto p-4">
        <MessageList
          messages={messages}
          isLoading={isLoading}
          voice={voice}
          autoPlayMessageId={autoPlayMessageId}
          setAutoPlayMessageId={setAutoPlayMessageId}
          viewMode={viewMode}
        />
      </div>
      {error && <div className="text-center text-red-500 text-sm p-2 bg-red-900/50">{error}</div>}
      <ChatInput onSendMessage={onSendMessage} onSendFile={onSendFile} isLoading={isLoading} />
    </div>
  );
};

export default ChatView;
