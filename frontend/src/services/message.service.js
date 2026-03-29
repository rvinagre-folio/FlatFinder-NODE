import { api } from './api';

export const messageService = {
    getThreads: (page = 1) => api.get(`/messages/threads?page=${page}`),
    getMessages: (threadId, page = 1) => api.get(`/messages/${threadId}/messages?page=${page}`),
    initiateThread: (flatId, content) => api.post(`/messages/${flatId}/init`, { content }),
    reply: (threadId, content) => api.post(`/messages/${threadId}/reply`, { content })
};