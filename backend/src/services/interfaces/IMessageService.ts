import { PaginatedResult } from './IFlatService';

export interface SendMessageDTO {
  content: string;
}

export interface ThreadSummary {
  threadId: string;
  flatTitle: string;
  flatId: string;
  interlocutor: {
    id: string;
    name: string;
    // image: string; // Futuramente
  };
  lastMessage: string | null;
  lastMessageAt: Date;
  unreadCount: number;
}

export interface MessageDTO {
  id: string;
  content: string;
  senderId: string;
  createdAt: Date;
}

export interface IMessageService {
  initiateThread(userId: string, flatId: string, content: string): Promise<MessageDTO>;
  replyToThread(userId: string, threadId: string, content: string): Promise<MessageDTO>;
  getThreads(userId: string, isAdmin: boolean, page: number): Promise<PaginatedResult<ThreadSummary>>;
  getMessages(userId: string, threadId: string, page: number): Promise<PaginatedResult<MessageDTO>>;
}