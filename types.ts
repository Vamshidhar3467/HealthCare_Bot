
export enum Sender {
  User = 'user',
  Bot = 'bot',
}

export enum MessageType {
  Text = 'text',
  File = 'file',
}

export interface FileInfo {
  name: string;
  url: string;
  file: File;
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: string;
  type: MessageType;
  fileInfo?: FileInfo;
  read?: boolean;
}

export type ViewMode = 'chat' | 'voice';