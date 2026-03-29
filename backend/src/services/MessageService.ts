import { MessageRepository } from '../repositories/MessageRepository';
import { IFlatRepository } from '../repositories/interfaces/IFlatRepository';
import { IMessageService, ThreadSummary, MessageDTO } from './interfaces/IMessageService';
import { AppError } from '../utils/AppError';
import { StatusCodes } from 'http-status-codes';
import { PaginatedResult } from './interfaces/IFlatService';
import { INotificationService } from './interfaces/INotificationService';
import { Message } from '@prisma/client';

export class MessageService implements IMessageService {
  constructor(
    private messageRepo: MessageRepository,
    private flatRepo: IFlatRepository,
    private notificationService: INotificationService
  ) {}

  async initiateThread(userId: string, flatId: string, content: string): Promise<MessageDTO> {
    const flat = await this.flatRepo.findById(flatId);
    if (!flat) throw new AppError('Flat Not Found.', StatusCodes.NOT_FOUND);

    if (flat.ownerId === userId) {
      throw new AppError('You cannot initiate conversation with yourself.', StatusCodes.BAD_REQUEST);
    }

    const pOne = userId; // quem inicia é sempre o arrendatário
    const pTwo = flat.ownerId; // quem recebe a primeira mensagem é sempre o dono

    const thread = await this.messageRepo.getOrCreateThread(flat.id, pOne, pTwo);

    if (!thread) throw new AppError('Error creating Thread', StatusCodes.INTERNAL_SERVER_ERROR);

    const { message, updatedThread } = await this.messageRepo.createMessage(thread.id, userId, content);
    const realUnreadCount = updatedThread.unreadCountTwo;
    
    this.notificationService.notifyUser(pTwo, 'NEW_MESSAGE', {
      message: this.mapMessageToDTO(message),
      threadId: thread.id,
      unreadCount: realUnreadCount,
      sender: userId
    });

    return this.mapMessageToDTO(message);
  }

  async replyToThread(userId: string, threadId: string, content: string): Promise<MessageDTO> {
    const thread = await this.messageRepo.findById(threadId);
    if (!thread) throw new AppError('Thread not Found', StatusCodes.NOT_FOUND);

    if (thread.participantOneId !== userId && thread.participantTwoId !== userId) {
        throw new AppError('Not Allowed', StatusCodes.FORBIDDEN);
    }

    const { message, updatedThread } = await this.messageRepo.createMessage(threadId, userId, content);
    
    const isSenderOne = updatedThread.participantOneId === userId;
    
    const recipientId = isSenderOne 
      ? updatedThread.participantTwoId 
      : updatedThread.participantOneId;

    const newUnreadCount = isSenderOne 
      ? updatedThread.unreadCountTwo 
      : updatedThread.unreadCountOne;

    this.notificationService.notifyUser(recipientId, 'NEW_MESSAGE', {
      message: this.mapMessageToDTO(message),
      threadId: thread.id,
      unreadCount: newUnreadCount
    });
    
    return this.mapMessageToDTO(message);
  }

  async getThreads(userId: string, isAdmin: boolean, page: number): Promise<PaginatedResult<ThreadSummary>> {
    const limit = 10;
    const skip = (page - 1) * limit;

    const { total, threads } = await this.messageRepo.findThreads(userId, isAdmin, skip, limit);

    const data: ThreadSummary[] = threads.map(t => {
      const isMeParticipantOne = t.participantOneId === userId;

      const interlocutorObj = isMeParticipantOne ? t.participantTwo : t.participantOne;
      
      const myUnreadCount = isMeParticipantOne ? t.unreadCountOne : t.unreadCountTwo;

      return {
        threadId: t.id,
        flatId: t.flat.id,
        flatTitle: t.flat.title,
        interlocutor: {
          id: interlocutorObj.id,
          name: `${interlocutorObj.firstName} ${interlocutorObj.lastName}`
        },
        lastMessage: t.lastMessageContent,
        lastMessageAt: t.lastMessageAt,
        unreadCount: myUnreadCount 
      };
    });

    return {
      data,
      meta: { total, page, limit, lastPage: Math.ceil(total / limit) }
    };
  }

  async getMessages(userId: string, threadId: string, page: number): Promise<PaginatedResult<MessageDTO>> {
    const limit = 20;
    const skip = (page - 1) * limit;

    const result = await this.messageRepo.getMessagesAndMarkRead(threadId, userId, skip, limit);
    
    if (!result) {
        throw new AppError('Thread not Found', StatusCodes.NOT_FOUND);
    }

    return {
      data: result.messages.map(this.mapMessageToDTO),
      meta: { total: result.total, page, limit, lastPage: Math.ceil(result.total / limit) }
    };
  }

  private mapMessageToDTO(msg: Message): MessageDTO {
    return {
      id: msg.id,
      content: msg.content,
      senderId: msg.senderId,
      createdAt: msg.createdAt
    };
  }
}