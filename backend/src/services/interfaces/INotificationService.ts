export interface INotificationService {
  /**
   * Envia uma notificação em tempo real para um utilizador específico.
   * @param userId O ID do destinatário (User.id)
   * @param type O tipo de evento (ex: 'NEW_MESSAGE')
   * @param payload Os dados (ex: a mensagem, o count de unread)
   */
  notifyUser(userId: string, type: string, payload: any): void;
}