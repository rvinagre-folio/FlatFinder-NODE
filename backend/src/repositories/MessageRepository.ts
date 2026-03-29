import { prisma } from '../config/prisma';
import { MessageThread, Prisma } from '@prisma/client';
import { CreateMessageResult, IMessageRepository } from './interfaces/IMessageRepository';

export class MessageRepository implements IMessageRepository {

  async findThreadByParticipants(flatId: string, participantOneId: string, participantTwoId: string): Promise<MessageThread | null> {
    return await prisma.messageThread.findFirst({
      where: {
        flatId,
        participantOneId,
        participantTwoId,
        deletedAt: null
      }
    });
  }

  async createThread(flatId: string, participantOneId: string, participantTwoId: string): Promise<MessageThread> {
    return await prisma.messageThread.create({
      data: {
        flatId,
        participantOneId,
        participantTwoId,
      }
    });
  }

  async createMessage(threadId: string, senderId: string, content: string): Promise<CreateMessageResult> {

    const thread = await prisma.messageThread.findUniqueOrThrow({ 
      where: { id: threadId },
      select: { participantOneId: true } 
    });

    const isSenderOne = thread.participantOneId === senderId;
    
    const [message, updatedThread] = await prisma.$transaction([
      prisma.message.create({
        data: {
          content,
          senderId,
          threadId
        }
      }),
      prisma.messageThread.update({
        where: { id: threadId },
        data: {
          lastMessageContent: content, 
          lastMessageAt: new Date(),   
          updatedAt: new Date(),
          unreadCountTwo: isSenderOne ? { increment: 1 } : undefined,
          unreadCountOne: !isSenderOne ? { increment: 1 } : undefined,
        }
      })
    ]);

    return { message, updatedThread };
  }

  async findThreads(userId: string, isAdmin: boolean, skip: number, take: number) {
    const where: Prisma.MessageThreadWhereInput = {
      deletedAt: null,
      ...(isAdmin ? {} : {
        OR: [
          { participantOneId: userId },
          { participantTwoId: userId }
        ]
      })
    };

    const [total, threads] = await prisma.$transaction([
      prisma.messageThread.count({ where }),
      prisma.messageThread.findMany({
        where,
        skip,
        take,
        orderBy: { lastMessageAt: 'desc' },
        include: {
          flat: { select: { id: true, title: true } }, 
          participantOne: { select: { id: true, firstName: true, lastName: true } },
          participantTwo: { select: { id: true, firstName: true, lastName: true } }
        }
      })
    ]);

    return { total, threads };
  }

async getMessagesAndMarkRead(threadId: string, userId: string, skip: number, take: number) {
    const thread = await prisma.messageThread.findUnique({ 
        where: { id: threadId },
        select: { participantOneId: true, participantTwoId: true }
    });

    if (!thread) return null;

    const isUserOne = thread.participantOneId === userId;
    const isUserTwo = thread.participantTwoId === userId;

    if (!isUserOne && !isUserTwo) {
        return null; 
    }

    const [_, total, messages] = await prisma.$transaction([
      prisma.messageThread.update({
        where: { id: threadId },
        data: {
          unreadCountOne: isUserOne ? 0 : undefined,
          unreadCountTwo: isUserTwo ? 0 : undefined
        }
      }),
      prisma.message.count({ where: { threadId } }),
      prisma.message.findMany({
        where: { threadId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { 
            sender: { select: { id: true, firstName: true, lastName: true } } 
        }
      })
    ]);

    return { total, messages };
  }

  async getOrCreateThread(flatId: string, participantOneId: string, participantTwoId: string): Promise<MessageThread> {
    try {
      return await prisma.messageThread.create({
        data:{
          flatId,
          participantOneId,
          participantTwoId
        }
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const existingThread = await this.findThreadByParticipants(flatId,participantOneId,participantTwoId);
        if (existingThread) return existingThread;
      }
      throw error;
    }
  }
  
  async findById(id: string): Promise<MessageThread | null> {
      return prisma.messageThread.findUnique({ where: { id }});
  }
}