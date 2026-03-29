import { Response, NextFunction } from 'express';
import { AuthenticatedRequest as Request } from '../utils/types';
import { MessageService } from '../services/MessageService';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod';

const messageSchema = z.object({
  content: z.string().min(1, "A mensagem não pode estar vazia")
});

export class MessageController {
  constructor(private messageService: MessageService) {}

  // POST /:flatId/message -> Iniciar
  initiateThread = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { content } = messageSchema.parse(req.body);
      const flatId = req.params.flatId as string;
      const msg = await this.messageService.initiateThread(req.user!.id, flatId, content);
      res.status(StatusCodes.CREATED).json({ status: 'success', content: { message: msg } });
    } catch (error) { next(error); }
  };

  // POST /threads/:threadId/reply -> Responder
  reply = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { content } = messageSchema.parse(req.body);
      const threadId = req.params.threadId as string;
      const msg = await this.messageService.replyToThread(req.user!.id, threadId, content);
      res.status(StatusCodes.CREATED).json({ status: 'success', content: { message: msg } });
    } catch (error) { next(error); }
  };

  // GET /threads -> Inbox
  indexThreads = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Number(req.query.page) || 1;
      const isAdmin = req.user!.role === 'ADMIN'; 
      
      const result = await this.messageService.getThreads(req.user!.id, isAdmin, page);
      res.status(StatusCodes.OK).json({ status: 'success', ...result });
    } catch (error) { next(error); }
  };

  // GET /threads/admin -> Ver TUDO
  indexAllThreads = async (req: Request, res: Response, next: NextFunction) => {
      try {
        const page = Number(req.query.page) || 1;
        const result = await this.messageService.getThreads(req.user!.id, true, page);
        res.status(StatusCodes.OK).json({ status: 'success', ...result });
      } catch (error) { next(error); }
  };

  // GET /:threadId/messages
  indexMessages = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Number(req.query.page) || 1;
      const threadId = req.params.threadId as string;
      const result = await this.messageService.getMessages(req.user!.id, threadId, page);
      res.status(StatusCodes.OK).json({ status: 'success', ...result });
    } catch (error) { next(error); }
  };
}