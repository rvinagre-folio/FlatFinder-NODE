import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import { messageService } from '../services/message.service';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [unreadCount, setUnreadCount] = useState(0);
    const socket = useSocket();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    useEffect(() => {
        if (user) {
            messageService.getThreads(1)
                .then(res => {
                    const threads = res.data.data || res.data.content?.data || [];
                    const totalUnread = threads.reduce((acc, t) => acc + (t.unreadCount || 0), 0);
                    setUnreadCount(totalUnread);
                })
                .catch(() => {});
        } else {
            setUnreadCount(0);
        }
    }, [user]);

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (payload) => {
            if (payload.sender !== user?.id) {
                setUnreadCount(prev => prev + 1);
                toast('New message received!', { icon: '💬' });
                queryClient.invalidateQueries(['threads']);
                if (payload.threadId) {
                    queryClient.invalidateQueries(['messages', payload.threadId]);
                }
            }
        };

        const handleImageProcessed = () => {
            toast.success('Image processed and published!');
            queryClient.invalidateQueries(['flats']);
            queryClient.invalidateQueries(['flat']);
        };

        socket.on('NEW_MESSAGE', handleNewMessage);
        socket.on('IMAGE_PROCESSED', handleImageProcessed);

        return () => {
            socket.off('NEW_MESSAGE', handleNewMessage);
            socket.off('IMAGE_PROCESSED', handleImageProcessed);
        };
    }, [socket, user, queryClient]);

    const markAsRead = () => setUnreadCount(0);

    return (
        <NotificationContext.Provider value={{ unreadCount, markAsRead }}>
            {children}
        </NotificationContext.Provider>
    );
};