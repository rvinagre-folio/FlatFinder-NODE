import { INotificationService } from './interfaces/INotificationService';
import { SocketService } from './SocketService';

class SocketInstanceProxy implements INotificationService {
  private realService: SocketService | null = null;

  public setService(service: SocketService) {
    this.realService = service;
  }

  public notifyUser(userId: string, type: string, payload: any): void {
    if (!this.realService) {
      console.warn('Tentativa de notificação antes do Socket estar pronto.');
      return;
    }
    this.realService.notifyUser(userId, type, payload);
  }
}

export const socketProxy = new SocketInstanceProxy();