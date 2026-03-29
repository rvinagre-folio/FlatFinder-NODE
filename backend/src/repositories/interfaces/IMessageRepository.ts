import { Message, MessageThread } from '@prisma/client';

export interface ThreadsResult {
  total: number;
  threads: (MessageThread & {
    flat: { id: string; title: string };
    participantOne: { id: string; firstName: string; lastName: string };
    participantTwo: { id: string; firstName: string; lastName: string };
  })[];
}

export interface CreateMessageResult {
  message: Message;
  updatedThread: MessageThread;
}

export interface MessagesResult {
  total: number;
  messages: Message[];
}

export interface IMessageRepository {
  findThreadByParticipants(flatId: string, participantOneId: string, participantTwoId: string): Promise<MessageThread | null>;
  findById(id: string): Promise<MessageThread | null>;
  createThread(flatId: string, participantOneId: string, participantTwoId: string): Promise<MessageThread>;
  createMessage(threadId: string, senderId: string, content: string): Promise<CreateMessageResult>;
  findThreads(userId: string, isAdmin: boolean, skip: number, take: number): Promise<ThreadsResult>;
  getMessagesAndMarkRead(threadId: string, userId: string, skip: number, take: number): Promise<MessagesResult | null>;
  getOrCreateThread(flatId: string, participantOneId: string, participantTwoId: string): Promise<MessageThread>;
}