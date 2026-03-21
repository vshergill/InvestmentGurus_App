export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface InversionState {
  messages: ChatMessage[];
  isLoading: boolean;
  error?: string;
}

