export type Status = 'pending' | 'processing' | 'resolved';
export type Urgency = 'normal' | 'critical';

export interface Order {
  id: string;
  title: string;
  store: string;
  type: string;
  status: Status;
  urgency: Urgency;
  createdAt: string;
  description?: string;
  technician?: string;
  timeElapsed?: string;
  location?: string;
}

export type Screen = 'home' | 'new-report' | 'records' | 'details' | 'history' | 'customer-service' | 'chat' | 'faq' | 'messages' | 'engineer-chat';

export interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'bot' | 'technician';
  time: string;
}

export interface Conversation {
  id: string;
  technicianName: string;
  technicianAvatar: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  orderId?: string;
}
